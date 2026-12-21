import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import vm from 'node:vm'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const rootDir = path.resolve(__dirname, '..')

function loadPanoramaModules() {
  const ctx = { globalThis: null }
  ctx.globalThis = ctx
  vm.createContext(ctx)
  for (const rel of [
    'src/talent-plan/data.js',
    'src/knowledge-domain/outlines.js',
    'src/major-panorama/model.js',
    'src/major-panorama/relations.js',
    'src/results-home/future-center-data.js',
  ]) {
    const code = fs.readFileSync(path.join(rootDir, rel), 'utf8')
    vm.runInContext(code, ctx, { filename: rel })
  }
  return ctx
}

test('MajorPanoramaModel builds 8 layers with grouped job groups, individual jobs, and multi-objective courses', () => {
  const ctx = loadPanoramaModules()
  const model = ctx.MajorPanoramaModel.build({
    catalogue: ctx.TalentPlanData,
    outlines: ctx.KnowledgeDomainOutlines || [],
    chains: [{ id: 'ch1', name: '智能建造产业链' }],
    segments: [{ id: 'seg1', name: '数字设计环节' }, { id: 'seg2', name: '智慧施工环节' }],
    jobs: [
      { id: 'j1', name: 'BIM建模工程师', groupName: '数字设计岗位群', industryNodeId: 'seg1' },
      { id: 'j2', name: '参数化设计师', groupName: '数字设计岗位群', industryNodeId: 'seg1' },
      { id: 'j3', name: '智慧工地工程师', groupName: '智能施工岗位群', industryNodeId: 'seg2' },
    ],
    industryLinks: [
      { chainId: 'ch1', industryNodeId: 'seg1' },
      { chainId: 'ch1', industryNodeId: 'seg2' },
    ],
    jobLinks: [],
    industryEnabled: true,
  })

  const byLayer = layer => model.nodes.filter(n => n.layer === layer)
  assert.equal(byLayer(0).length, 1)
  assert.equal(byLayer(1).length, 2)
  assert.equal(byLayer(2).filter(n => n.isGroup).length, 2)
  assert.equal(byLayer(2).filter(n => !n.isGroup).length, 3)
  assert.ok(byLayer(3).length >= 8)
  assert.ok(byLayer(4).length >= 6)
  assert.ok(byLayer(5).length >= 10)
  assert.ok(byLayer(6).length >= byLayer(5).length)
  assert.ok(model.edges.length > 30)

  const built = ctx.MajorPanoramaRelations.buildGraph(model.nodes, model.edges)
  assert.equal(built.hasExplicitGroups, true)
  assert.equal(built.G.length, 2)
  assert.equal(built.L[2].length, 3)
  assert.ok(built.L[5].every(c => c.rowCobjs.length >= 6), 'Every course must have at least 6 objectives')
})

test('MajorPanoramaRelations.buildGraph supports dense 60-course curriculum, 7 job groups / 25 jobs, 20 goals, and many-to-many objective-KP links (生物制造)', () => {
  const ctx = loadPanoramaModules()
  const bioModel = ctx.FutureLearningCenterData?.panoramaModel
  assert.ok(bioModel?.nodes?.length > 2500)

  const built = ctx.MajorPanoramaRelations.buildGraph(bioModel.nodes, bioModel.edges)
  assert.equal(built.hasExplicitGroups, true, 'Biomanufacturing jobs should be grouped by job group')
  assert.equal(built.G.length, 7, '7 job groups')
  assert.equal(built.L[0].length, 5, '5 industry chains')
  assert.equal(built.L[1].length, 15, '15 industry segments')
  assert.equal(built.L[2].length, 25, '25 jobs grouped across 7 job groups')
  assert.ok(built.L[2].every(j => j.group && built.G.includes(j.group)), 'Every job must belong to a job group')
  assert.equal(built.L[3].length, 20, '20 decomposed training goal items')
  assert.equal(built.L[4].length, 12, '12 graduation requirement indicators')
  assert.equal(built.L[5].length, 60, '60 courses across 5 curriculum modules')
  assert.ok(built.L[6].length >= 220, `Expected >= 220 course objectives across 60 courses, got ${built.L[6].length}`)
  assert.ok(built.L[7].length >= 2200, `Expected >= 2200 KPs across 60 courses, got ${built.L[7].length}`)
  assert.deepEqual([...built.modNames], ['通识', '学科基础课', '专业核心课', '专业方向课', '实践'])
  assert.ok(built.L[2].some(j => j.bdown.length > 0), 'Jobs should compute bridge links to courses')

  const deepCourses = built.L[5].filter(c => c.rowCobjs.length >= 6 && c.kpN >= 100)
  assert.equal(deepCourses.length, 16, 'All 16 primary core & direction courses preserve 6 objectives and 100+ KPs')
  for (const c of built.L[5]) {
    assert.ok(c.rowCobjs.length >= 2, `Course ${c.name} must have >= 2 objectives (got ${c.rowCobjs.length})`)
    assert.ok(c.kpN >= 8, `Course ${c.name} must have >= 8 knowledge points (got ${c.kpN})`)
    assert.deepEqual(c.down, c.rowCobjs, `Course ${c.name} downstream links must stay scoped to its own objectives`)
  }
  const multiObjKps = built.L[7].filter(kp => kp.up.filter(u => u.layer === 6).length >= 2)
  assert.ok(multiObjKps.length > 1000, `Expected many-to-many KPs supporting >= 2 objectives (got ${multiObjKps.length})`)
  assert.ok(built.L[6].every(co => co.down.filter(d => d.layer === 7).length >= 3), 'Every objective should link to multiple KPs')
})

test('MajorPanoramaRelations uses 岗位 layer title, domain-colored toggles, and circular zero-selection relation overview', () => {
  const jsSrc = fs.readFileSync(path.join(rootDir, 'src/major-panorama/relations.js'), 'utf8')
  const cssSrc = fs.readFileSync(path.join(rootDir, 'src/major-panorama/relations.css'), 'utf8')
  assert.match(jsSrc, /\{\s*name:\s*'岗位',\s*short:\s*'岗位'/)
  assert.doesNotMatch(jsSrc, /至少保留一个图谱/)
  assert.doesNotMatch(jsSrc, /data-macro-all|mpr-macro-all/)
  assert.match(jsSrc, /mpr-ring-stage/)
  assert.match(jsSrc, /data-macro-pair="industry,course"/)
  assert.match(cssSrc, /\.mpr-parts button\[data-m="industry"\]/)
  assert.match(cssSrc, /\.mpr-parts button\[data-m="major"\]/)
  assert.match(cssSrc, /\.mpr-parts button\[data-m="course"\]/)
})

test('major-panorama 初始化空态提供「使用课岗关系数据」卡片，点击直接进入岗课对接（industry,course）视图', () => {
  const elSrc = fs.readFileSync(path.join(rootDir, 'src/major-panorama/element.js'), 'utf8')
  const relSrc = fs.readFileSync(path.join(rootDir, 'src/major-panorama/relations.js'), 'utf8')

  assert.match(elSrc, /data-panorama-action="course-job"/)
  assert.match(elSrc, /<strong>使用课岗关系数据<\/strong>/)
  assert.doesNotMatch(elSrc, /演示|Demo|demo|模拟数据|示例数据|测试数据/)
  assert.match(relSrc, /initialMode\s*=\s*'all'/)
  assert.match(relSrc, /const m0 = makeMode\(initialMode\)/)
  assert.match(relSrc, /setMode\(m0\.key,\s*false\)/)

  const storage = new Map()
  const mountedOptions = []
  let customElClass = null
  const makeNode = (tag = 'div') => {
    const node = {
      tagName: tag.toUpperCase(),
      className: '',
      hidden: false,
      innerHTML: '',
      dataset: {},
      children: [],
      attrs: new Map(),
      prepend(child) { this.children.unshift(child) },
      append(child) { this.children.push(child) },
      remove() {},
      contains(target) { return target === this || this.children.includes(target) },
      querySelector(sel) {
        if (sel === '.panorama-theme') return makeNode('button')
        if (sel === '.panorama-mode') return makeNode('div')
        if (sel === '[data-panorama-action="course-job"]') return this._courseJobBtn || (this._courseJobBtn = makeNode('button'))
        if (sel === '[data-panorama-action="generate"]') return makeNode('button')
        return null
      },
      querySelectorAll() { return [] },
      addEventListener() {},
      removeEventListener() {},
      setAttribute(k, v) { this.attrs.set(k, String(v)) },
      removeAttribute(k) { this.attrs.delete(k) },
      focus() {},
      dispatchEvent() {},
    }
    return node
  }

  class FakeHTMLElement {
    constructor() {
      this.isConnected = true
      this.dataset = {}
      this.children = []
      this.listeners = new Map()
      this._courseJobBtn = makeNode('button')
    }
    prepend(child) { this.children.unshift(child) }
    append(child) { this.children.push(child) }
    contains() { return true }
    querySelector(sel) {
      if (sel === '.opendesign-graph-frame-shell') return null
      if (sel === '[data-panorama-action="course-job"]') return this._courseJobBtn
      return null
    }
    querySelectorAll() { return [] }
    addEventListener(type, fn) { this.listeners.set(type, fn) }
    removeEventListener(type) { this.listeners.delete(type) }
    dispatchEvent() {}
  }

  const ctx = {
    globalThis: null,
    HTMLElement: FakeHTMLElement,
    URL,
    CustomEvent: class { constructor(type, init) { this.type = type; this.detail = init?.detail } },
    location: { href: 'http://localhost/index.html?tab=chain' },
    document: { createElement: tag => makeNode(tag) },
    localStorage: {
      getItem: k => (storage.has(k) ? storage.get(k) : null),
      setItem: (k, v) => storage.set(k, String(v)),
      removeItem: k => storage.delete(k),
    },
    customElements: { define: (_name, Cls) => { customElClass = Cls } },
    MajorGraphPresentation: {
      listen: () => () => {},
      first: () => false,
      set: () => {},
      enter: () => {},
    },
    KnowledgeDomainContext: {
      build: (_url, opts) => ({ scope: 'imu-bio', major: opts.majorName || '生物制造专业', ownCatalogue: false }),
    },
    FutureLearningCenterData: {
      panoramaModel: { nodes: [{ id: 'n1', layer: 0, label: '上游' }], edges: [] },
    },
    MajorPanoramaRelations: {
      mount: (_host, opts) => {
        mountedOptions.push(opts)
        return { destroy() {}, retheme() {}, setMode() {} }
      },
    },
  }
  ctx.globalThis = ctx
  vm.createContext(ctx)
  vm.runInContext(elSrc, ctx, { filename: 'src/major-panorama/element.js' })

  const el = new customElClass()
  el.connectedCallback()
  el.context = { catalogAvailable: true, industryEnabled: true, majorName: '生物制造专业', schoolName: '内蒙古大学' }
  assert.equal(mountedOptions.at(-1).initialMode, 'all')

  // 初始化 -> 点击「使用课岗关系数据」-> 进入 industry,course 岗课对接视图
  el.initializeData()
  assert.equal(el.hasGraphData(), false)
  assert.equal(el.emptyState.hidden, false)

  const courseJobButton = {
    dataset: { panoramaAction: 'course-job' },
    classList: { contains: () => false },
    closest: sel => (sel === 'button' ? courseJobButton : null),
  }
  el.onClick({ target: courseJobButton })

  assert.equal(el.hasGraphData(), true)
  assert.equal(el.emptyState.hidden, true)
  assert.equal(mountedOptions.at(-1).initialMode, 'industry,course')
  assert.equal(storage.get('major-panorama:v1:imu-bio'), '{"mode":"industry,course"}')

  // 切回全量视图时同步清理 course-job 持久态
  mountedOptions.at(-1).onModeChange('industry,major,course')
  assert.equal(storage.has('major-panorama:v1:imu-bio'), false)

  // 再次初始化 -> 点击「AI智能创建」-> 回到全量 all 视图
  el.initializeData()
  const aiButton = {
    dataset: { panoramaAction: 'generate' },
    classList: { contains: () => false },
    closest: sel => (sel === 'button' ? aiButton : null),
  }
  el.onClick({ target: aiButton })
  assert.equal(mountedOptions.at(-1).initialMode, 'all')
})
