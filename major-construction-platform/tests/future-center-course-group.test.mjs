import { readFile } from 'node:fs/promises'
import vm from 'node:vm'
import test from 'node:test'
import assert from 'node:assert/strict'

const dataSrc = await readFile(new URL('../src/results-home/future-center-data.js', import.meta.url), 'utf8')
const elementSrc = await readFile(new URL('../src/results-home/future-center.js', import.meta.url), 'utf8')
const cssSrc = await readFile(new URL('../src/results-home/future-center.css', import.meta.url), 'utf8')

function createHarness() {
  const registered = new Map()
  class FakeHTMLElement {
    constructor() {
      this.attrs = new Map()
      this.innerHTML = ''
    }
    getAttribute(name) { return this.attrs.get(name) ?? null }
    setAttribute(name, value) { this.attrs.set(name, String(value)) }
    addEventListener() {}
    querySelector() { return null }
    querySelectorAll() { return [] }
    closest() { return null }
  }
  const sandbox = {
    HTMLElement: FakeHTMLElement,
    Element: FakeHTMLElement,
    customElements: {
      get: name => registered.get(name),
      define: (name, ctor) => registered.set(name, ctor),
    },
    location: { protocol: 'http:', href: 'http://localhost/' },
    document: {
      addEventListener() {},
      removeEventListener() {},
      createElement: () => ({ addEventListener() {}, querySelector() { return null }, remove() {} }),
    },
    addEventListener() {},
    removeEventListener() {},
    matchMedia: () => ({ matches: true }),
    setTimeout,
    clearTimeout,
    URL,
  }
  sandbox.globalThis = sandbox
  vm.createContext(sandbox)
  vm.runInContext(dataSrc, sandbox)
  vm.runInContext(elementSrc, sandbox)
  const Ctor = registered.get('future-learning-center')
  assert.ok(Ctor, 'future-learning-center custom element should be defined')
  const instance = new Ctor()
  instance.cgLayout = 'cluster'
  instance.cgSearch = ''
  instance.cgSelectedCourse = null
  instance.cgSelectedNode = null
  return { instance, data: sandbox.FutureLearningCenterData }
}

test('共建课程群图谱数据集包含课程、模块、知识点与跨课程关联，不含禁用演示文案', () => {
  const { instance, data } = createHarness()
  assert.ok(data.courseClusterGraph, 'courseClusterGraph dataset should exist')
  const model = instance.buildCourseClusterModel()
  assert.equal(model.courses.length, 8)
  assert.equal(model.knowledgePointCount, 160)
  assert.ok(model.nodes.length === 168, '8 course roots + 160 knowledge points')
  assert.ok(model.edges.length === 160)
  assert.ok(model.crossLinks.length >= 10)
  for (const link of model.crossLinks) {
    assert.ok(model.nodeMap.has(link.from), `missing crossLink.from ${link.from}`)
    assert.ok(model.nodeMap.has(link.to), `missing crossLink.to ${link.to}`)
  }
  assert.doesNotMatch(
    JSON.stringify(data.courseClusterGraph),
    /演示|Demo|demo|模拟数据|示例数据|测试数据|无演示样本/,
  )
})

test('共建课程群图谱为纯图谱视口布局，不含多余文字说明，具备统计检索卡片、布局切换与缩放条', () => {
  const { instance } = createHarness()
  const bodyClasses = []
  const bodyEl = {
    className: '',
    innerHTML: '',
    classList: { add: cls => bodyClasses.push(cls) },
    querySelector() { return null },
  }
  instance.querySelector = selector => (selector === '[data-flc-body]' ? bodyEl : null)
  instance.activeTab = 'learning-course-group'
  instance.renderActivePanel()

  assert.ok(bodyClasses.includes('flc-body-graph'), 'should lock body as graph viewport')
  assert.ok(!bodyClasses.includes('flc-body-scroll'), 'should not use outer scrollable body')
  assert.match(bodyEl.innerHTML, /flc-cg-stage/)

  const model = instance.buildCourseClusterModel()
  const positions = instance.computeCourseClusterPositions(model, 'cluster')
  model.nodes.forEach(n => Object.assign(n, positions.get(n.id)))
  const html = instance.buildCourseClusterGraphMarkup(model)

  // Must match Rain Classroom cluster-graph functional chrome
  assert.match(html, /知识点总量 \(条\)/)
  assert.match(html, />160</)
  assert.match(html, /placeholder="搜索"/)
  assert.match(html, /学科课程 \(<span data-flc-cg-course-count>8<\/span>\)/)
  assert.match(html, /生物化学 B/)
  assert.match(html, /智能基因编辑与合成生物学/)
  assert.match(html, /data-flc-cg-layout-toggle/)
  assert.match(html, /聚落视图/)
  assert.match(html, /放射星网/)
  assert.match(html, /层级图谱/)
  assert.match(html, /data-flc-cg-fit/)
  assert.match(html, /data-flc-cg-zoom-range/)
  assert.match(html, /flc-cg-hull/)

  // Must NOT contain extraneous headers, descriptions, or text panels
  assert.doesNotMatch(html, /flc-cg-header|flc-cg-detail|CO-BUILT COURSE GROUP GRAPH|切换至知识领域星图|课程群负责人/)
  assert.doesNotMatch(html, /演示|Demo|demo|模拟数据|示例数据|测试数据|无演示样本/)
})

test('三种布局算法与光滑凸包路径均能稳定计算有限坐标', () => {
  const { instance } = createHarness()
  const model = instance.buildCourseClusterModel()

  for (const layout of ['cluster', 'radial', 'tree']) {
    const pos = instance.computeCourseClusterPositions(model, layout)
    assert.equal(pos.size, model.nodes.length, `${layout} should position every node`)
    for (const n of model.nodes) {
      const pt = pos.get(n.id)
      assert.ok(Number.isFinite(pt.x) && Number.isFinite(pt.y), `${layout} node ${n.id} finite coords`)
    }
  }

  const clusterPos = instance.computeCourseClusterPositions(model, 'cluster')
  model.nodes.forEach(n => Object.assign(n, clusterPos.get(n.id)))
  const firstCourseNodes = model.nodes.filter(n => n.courseId === model.courses[0].id)
  const hullPath = instance.buildSmoothHullPath(firstCourseNodes)
  assert.match(hullPath, /^M .* Q .* Z$/)
})

test('共建课程群图谱样式满足视口内滚动锁定与浅深主题适配', () => {
  assert.match(cssSrc, /\.flc-cg-stage\s*\{[\s\S]*?overflow:\s*hidden;[\s\S]*?overscroll-behavior:\s*none;/)
  assert.match(cssSrc, /\.flc-cg-canvas-wrap\s*\{[\s\S]*?overflow:\s*hidden;[\s\S]*?overscroll-behavior:\s*none;/)
  assert.match(cssSrc, /\.flc-cg-course-list\s*\{[\s\S]*?overflow-y:\s*auto;[\s\S]*?overscroll-behavior:\s*contain;/)
  assert.match(cssSrc, /\.results-portal-shell\[data-theme="light"\]\s+\.flc-cg-canvas-wrap/)
  assert.match(cssSrc, /@keyframes\s+flc-cg-chrome-in/)
  assert.match(cssSrc, /\.flc-cg-canvas-wrap\.is-bursting/)
})

test('共建课程群图谱包含炸开散开开场动画元素与可中断控制方法', () => {
  const { instance } = createHarness()
  const model = instance.buildCourseClusterModel()
  const positions = instance.computeCourseClusterPositions(model, 'cluster')
  model.nodes.forEach(n => Object.assign(n, positions.get(n.id)))
  const html = instance.buildCourseClusterGraphMarkup(model)

  assert.match(html, /data-flc-cg-burst-glow/)
  assert.match(html, /data-flc-cg-burst-ring/)
  assert.equal(typeof instance.cgPlayBurstIntro, 'function')
  assert.equal(typeof instance.cgFinishBurst, 'function')
})

test('独立 course-group-graph 组件复用成果页课程群图谱渲染与交互逻辑', async () => {
  const courseGroupElementSrc = await readFile(new URL('../src/course-group/element.js', import.meta.url), 'utf8')
  const registered = new Map()
  class FakeHTMLElement {
    constructor() {
      this.attrs = new Map()
      this.innerHTML = ''
    }
    getAttribute(name) { return this.attrs.get(name) ?? null }
    setAttribute(name, value) { this.attrs.set(name, String(value)) }
    addEventListener() {}
    querySelector(sel) {
      if (sel === '[data-flc-cg-stage]') return this._stageEl
      return null
    }
    querySelectorAll() { return [] }
    closest() { return null }
  }
  const sandbox = {
    HTMLElement: FakeHTMLElement,
    Element: FakeHTMLElement,
    customElements: {
      get: name => registered.get(name),
      define: (name, ctor) => registered.set(name, ctor),
    },
    location: { protocol: 'http:', href: 'http://localhost/' },
    document: {
      addEventListener() {},
      removeEventListener() {},
      createElement: () => ({ addEventListener() {}, querySelector() { return null }, remove() {} }),
    },
    addEventListener() {},
    removeEventListener() {},
    matchMedia: () => ({ matches: true }),
    setTimeout,
    clearTimeout,
    URL,
  }
  sandbox.globalThis = sandbox
  vm.createContext(sandbox)
  vm.runInContext(dataSrc, sandbox)
  vm.runInContext(elementSrc, sandbox)
  vm.runInContext(courseGroupElementSrc, sandbox)

  const Ctor = registered.get('course-group-graph')
  assert.ok(Ctor, 'course-group-graph custom element should be defined')
  const el = new Ctor()
  el._stageEl = { innerHTML: '', querySelector: () => null }
  el.connectedCallback()

  assert.match(el.innerHTML, /data-flc-cg-stage/)
  assert.match(el._stageEl.innerHTML, /flc-cg-canvas-wrap/)
  assert.match(el._stageEl.innerHTML, /知识点总量 \(条\)/)
  assert.match(el._stageEl.innerHTML, /生物化学/)
  assert.match(cssSrc, /course-group-graph\s*\{[\s\S]*?overflow:\s*hidden;[\s\S]*?overscroll-behavior:\s*none;/)
})

test('共建课程群开场动画在帧循环中零凸包重算、零叶边路径重写，并支持正常收敛与中途打断', () => {
  const rafQueue = new Map()
  let nextRafId = 1
  const registered = new Map()
  class FakeHTMLElement {
    constructor() {
      this.attrs = new Map()
      this.innerHTML = ''
    }
    getAttribute(name) { return this.attrs.get(name) ?? null }
    setAttribute(name, value) { this.attrs.set(name, String(value)) }
    addEventListener() {}
    querySelector() { return null }
    querySelectorAll() { return [] }
    closest() { return null }
  }
  const sandbox = {
    HTMLElement: FakeHTMLElement,
    Element: FakeHTMLElement,
    customElements: {
      get: name => registered.get(name),
      define: (name, ctor) => registered.set(name, ctor),
    },
    location: { protocol: 'http:', href: 'http://localhost/' },
    document: {
      addEventListener() {},
      removeEventListener() {},
      createElement: () => ({ addEventListener() {}, querySelector() { return null }, remove() {} }),
    },
    addEventListener() {},
    removeEventListener() {},
    matchMedia: () => ({ matches: false }),
    requestAnimationFrame: cb => {
      const id = nextRafId++
      rafQueue.set(id, cb)
      return id
    },
    cancelAnimationFrame: id => rafQueue.delete(id),
    setTimeout,
    clearTimeout,
    URL,
  }
  sandbox.globalThis = sandbox
  vm.createContext(sandbox)
  vm.runInContext(dataSrc, sandbox)
  vm.runInContext(elementSrc, sandbox)

  const Ctor = registered.get('future-learning-center')
  const instance = new Ctor()
  instance.cgLayout = 'cluster'
  const model = instance.buildCourseClusterModel()
  const positions = instance.computeCourseClusterPositions(model, 'cluster')
  model.nodes.forEach(n => Object.assign(n, positions.get(n.id)))

  const makeMockEl = (initialAttrs = {}) => {
    const attrs = new Map(Object.entries(initialAttrs))
    const classes = new Set()
    return {
      style: {},
      dataset: {},
      dWrites: 0,
      getAttribute: k => attrs.get(k) ?? null,
      setAttribute(k, v) {
        if (k === 'd') this.dWrites += 1
        attrs.set(k, String(v))
      },
      removeAttribute: k => attrs.delete(k),
      classList: {
        add: (...cs) => cs.forEach(c => classes.add(c)),
        remove: (...cs) => cs.forEach(c => classes.delete(c)),
        toggle: (c, force) => (force === undefined ? (classes.has(c) ? classes.delete(c) : classes.add(c)) : (force ? classes.add(c) : classes.delete(c))),
        contains: c => classes.has(c),
      },
      getBoundingClientRect: () => ({ width: 1280, height: 760, left: 0, top: 0 }),
    }
  }

  const wrap = makeMockEl()
  const viewport = makeMockEl()
  const hullsGroup = makeMockEl()
  const crossGroup = makeMockEl()
  const edgesGroup = makeMockEl()
  const primaryEdgesGroup = makeMockEl()
  const leafEdgesGroup = makeMockEl()
  const glowEl = makeMockEl()
  const ringEl = makeMockEl()
  const zoomRange = { value: '' }
  const zoomPct = { textContent: '' }

  const nodeEls = new Map()
  model.nodes.forEach(n => nodeEls.set(n.id, makeMockEl()))
  const edgeEls = new Map()
  model.edges.forEach(edge => {
    const a = model.nodeMap.get(edge.from)
    const b = model.nodeMap.get(edge.to)
    edgeEls.set(edge.id, makeMockEl({ d: instance.cgEdgePath(a, b, 'cluster') }))
  })
  const hullEls = new Map()
  model.courses.forEach(c => hullEls.set(c.id, makeMockEl({ d: 'M 0 0 Z' })))

  let hullRecomputeCount = 0
  const origHull = instance.buildSmoothHullPath.bind(instance)
  instance.buildSmoothHullPath = (...args) => {
    hullRecomputeCount += 1
    return origHull(...args)
  }

  instance._cg = {
    stage: { querySelector: () => null },
    wrap,
    svg: { querySelector: () => null, querySelectorAll: () => [] },
    viewport,
    model,
    nodeEls,
    edgeEls,
    hullEls,
    crossEls: [],
    hullsGroup,
    crossGroup,
    edgesGroup,
    primaryEdgesGroup,
    leafEdgesGroup,
    glowEl,
    ringEl,
    zoomRange,
    zoomPct,
    lastZoomFar: null,
    lastZoomClose: null,
    lastZoomPct: null,
    tx: 400,
    ty: 300,
    scale: 0.58,
    rafId: 0,
    burstRafId: 0,
    burstMode: null,
    burstTargets: null,
    burstPrimaryEdges: null,
    burstFit: null,
    labelRevealTimer: 0,
  }

  const flushFrame = now => {
    const entries = [...rafQueue.entries()]
    rafQueue.clear()
    for (const [, cb] of entries) cb(now)
  }

  instance.cgPlayBurstIntro()
  assert.ok(wrap.classList.contains('is-bursting'), 'should enter bursting state before first paint')
  assert.equal(leafEdgesGroup.style.visibility, 'hidden', 'leaf edges hidden during early burst')

  // Warm-up rAF + 60 frames (~960ms)
  flushFrame(1000)
  for (let t = 1016; t <= 2000 && rafQueue.size > 0; t += 16) {
    flushFrame(t)
  }

  assert.equal(hullRecomputeCount, 0, 'burst intro must not recompute convex hulls per frame')
  const leafEdges = model.edges.filter(e => e.kind !== 'primary')
  const totalLeafDWrites = leafEdges.reduce((sum, e) => sum + edgeEls.get(e.id).dWrites, 0)
  assert.equal(totalLeafDWrites, 0, 'burst intro must not rewrite leaf edge paths per frame')
  assert.ok(!wrap.classList.contains('is-bursting'), 'bursting class cleared on completion')
  assert.ok(wrap.classList.contains('is-labels-in'), 'labels smoothly reveal after burst completes')
  for (const c of model.courses) {
    assert.equal(hullEls.get(c.id).getAttribute('transform'), null, 'hull transform cleaned after burst')
  }
  if (instance._cg.labelRevealTimer) clearTimeout(instance._cg.labelRevealTimer)

  // Verify early interruption during warm-up restores final positions immediately
  instance.cgPlayBurstIntro()
  assert.ok(wrap.classList.contains('is-bursting'))
  instance.cgFinishBurst()
  assert.ok(!wrap.classList.contains('is-bursting'))
  assert.ok(!wrap.classList.contains('is-labels-in'))
  for (const n of model.nodes) {
    const pt = positions.get(n.id)
    assert.equal(n.x, pt.x)
    assert.equal(n.y, pt.y)
    assert.equal(nodeEls.get(n.id).style.visibility, '')
  }

  // Verify CSS disables expensive filter/backdrop-filter/stroked labels during burst
  assert.match(cssSrc, /\.flc-cg-canvas-wrap\.is-bursting\s+\.flc-cg-orb\s*\{[\s\S]*?filter:\s*none/)
  assert.match(cssSrc, /\.flc-cg-canvas-wrap\.is-bursting\s+\.flc-cg-mod-label/)
  assert.match(cssSrc, /\.flc-cg-canvas-wrap\.is-bursting\s+\.flc-cg-card/)
  assert.match(cssSrc, /@keyframes\s+flc-cg-label-in/)
})
