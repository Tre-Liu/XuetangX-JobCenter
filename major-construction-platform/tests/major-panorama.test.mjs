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

test('MajorPanoramaRelations uses 岗位 layer title, domain-colored toggles, live-data guide overview, and floating popover edit dialog', () => {
  const jsSrc = fs.readFileSync(path.join(rootDir, 'src/major-panorama/relations.js'), 'utf8')
  const cssSrc = fs.readFileSync(path.join(rootDir, 'src/major-panorama/relations.css'), 'utf8')
  assert.match(jsSrc, /\{\s*name:\s*'岗位',\s*short:\s*'岗位'/)
  assert.doesNotMatch(jsSrc, /至少保留一个图谱/)
  assert.doesNotMatch(jsSrc, /data-macro-all|mpr-macro-all|mpr-ring-stage|mpr-editor/)
  assert.match(jsSrc, /mpr-guide/)
  assert.match(jsSrc, /mpr-guide-cv/)
  assert.match(jsSrc, /data-p="industry,major"/)
  assert.match(jsSrc, /data-p="major,course"/)
  assert.match(jsSrc, /data-p="industry,course"/)
  assert.match(jsSrc, /data-p="all"/)
  assert.match(jsSrc, /mpr-pop/)
  assert.match(jsSrc, /data-rel=/)
  assert.match(jsSrc, /data-rm=/)
  assert.match(cssSrc, /\.mpr-parts button\[data-m="industry"\]/)
  assert.match(cssSrc, /\.mpr-parts button\[data-m="major"\]/)
  assert.match(cssSrc, /\.mpr-parts button\[data-m="course"\]/)
  assert.match(cssSrc, /\.mpr-parts button\.tip-on/)
  assert.match(cssSrc, /\.mpr-pop \.rc/)
  assert.match(cssSrc, /\.mpr-guide\.on/)

  // Info/source button removed; zoom bar moved into stage as bottom-right vertical stack matching .cx-zoom
  const elSrc = fs.readFileSync(path.join(rootDir, 'src/major-panorama/element.js'), 'utf8')
  assert.doesNotMatch(jsSrc, /mpr-source|编制依据/)
  assert.doesNotMatch(cssSrc, /mpr-source|编制依据/)
  assert.doesNotMatch(elSrc, /\bbasis\b/)

  const barMatch = jsSrc.match(/<header class="mpr-bar">([\s\S]*?)<\/header>/)
  const stageMatch = jsSrc.match(/<div class="mpr-stage">([\s\S]*?)<\/div>\s*<\/section>/)
  assert.ok(barMatch && stageMatch)
  assert.doesNotMatch(barMatch[1], /class="mpr-zoom"/)
  const zoomBlock = stageMatch[1].match(/<div class="mpr-zoom"[\s\S]*?<\/div>/)
  assert.ok(zoomBlock, '.mpr-zoom must live inside .mpr-stage')
  const zoomOrder = [...zoomBlock[0].matchAll(/data-z="([^"]+)"/g)].map(m => m[1])
  assert.deepEqual(zoomOrder, ['in', 'fit', 'out'])

  assert.match(jsSrc, /listen\(stage,\s*'pointerdown'[\s\S]*?\.mpr-zoom/)
  assert.match(jsSrc, /listen\(stage,\s*'pointermove'[\s\S]*?\.mpr-zoom/)
  assert.match(jsSrc, /listen\(stage,\s*'wheel'[\s\S]*?\.mpr-zoom/)

  const zoomCss = cssSrc.match(/\.mpr-zoom\s*\{([\s\S]*?)\}/)
  assert.ok(zoomCss)
  assert.match(zoomCss[1], /position:\s*absolute/)
  assert.match(zoomCss[1], /right:\s*16px/)
  assert.match(zoomCss[1], /bottom:\s*16px/)
  assert.match(zoomCss[1], /flex-direction:\s*column/)
  assert.match(cssSrc, /major-panorama:not\(\[data-presentation="results"\]\)\s*\.mpr-zoom\s*\{\s*bottom:\s*82px;/)
  assert.match(cssSrc, /\.mpr-stage\.is-macro\s+\.mpr-zoom/)
})

test('major-panorama 初始化空态提供「使用课岗关系数据」卡片，点击直接进入岗课对接（industry,course）视图', () => {
  const elSrc = fs.readFileSync(path.join(rootDir, 'src/major-panorama/element.js'), 'utf8')
  const relSrc = fs.readFileSync(path.join(rootDir, 'src/major-panorama/relations.js'), 'utf8')

  assert.match(elSrc, /data-panorama-action="course-job"/)
  assert.match(elSrc, /<strong>使用课岗关系数据<\/strong>/)
  assert.doesNotMatch(elSrc, /演示|Demo|demo|模拟数据|示例数据|测试数据/)
  assert.match(relSrc, /majorEnabled\s*=\s*true/)
  assert.match(relSrc, /hasMajor/)
  assert.match(relSrc, /mpr-zone-empties/)
  assert.match(relSrc, /mpr-zone-empty/)
  assert.match(relSrc, /isPartEmpty/)
  assert.match(relSrc, /isBridgeActive/)
  assert.match(relSrc, /Boolean\(editable && st\.editing\)/)
  assert.match(relSrc, /暂无产业图谱数据/)
  assert.match(relSrc, /暂无专业图谱数据/)
  assert.match(relSrc, /暂无课程图谱数据/)
  assert.match(relSrc, /当前未匹配培养方案数据，暂无培养目标与毕业要求/)
  assert.match(relSrc, /课岗关系/)
  assert.match(relSrc, /直接关联/)
  assert.match(relSrc, /<b>关联\$\{esc\(titleText\)\}<em>\$\{cur\.length \|\| ''\}<\/em><\/b>/)
  assert.doesNotMatch(relSrc, /role === 'up' \? '上游' : '下游'/)
  assert.match(relSrc, /initialMode\s*=\s*'all'/)
  const relCss = fs.readFileSync(path.join(rootDir, 'src/major-panorama/relations.css'), 'utf8')
  assert.match(relCss, /\.mpr-zone-empty\s*\{[\s\S]*?background:\s*transparent/)
  assert.match(relCss, /\.mpr-ze-card\s*\{[\s\S]*?backdrop-filter:\s*blur\(6px\)/)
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
      panoramaModel: {
        nodes: [
          { id: 'c0', layer: 0, label: '上游产业链' },
          { id: 's1', layer: 1, label: '核心环节' },
          { id: 'j1', layer: 2, isGroup: false, label: '工艺工程师' },
          { id: 'g1', layer: 3, label: '培养目标1' },
          { id: 'r1', layer: 4, label: '毕业要求1' },
          { id: 'cr1', layer: 5, module: '专业核心课', label: '核心课程' },
        ],
        edges: [
          { from: 'c0', to: 's1' },
          { from: 's1', to: 'j1' },
          { from: 'j1', to: 'g1' },
          { from: 'g1', to: 'r1' },
          { from: 'r1', to: 'cr1' },
        ],
      },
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
  const cjOpts = mountedOptions.at(-1)
  assert.equal(cjOpts.initialMode, 'industry,course')
  assert.notEqual(cjOpts.majorEnabled, false, '顶栏应保留「专业图谱」勾选项')
  assert.equal(cjOpts.nodes.some(n => n.layer === 3 || n.layer === 4), false, '课岗模式不应包含培养目标或毕业要求节点')
  assert.ok(cjOpts.edges.some(e => e.from === 'j1' && e.to === 'cr1'), '课岗模式应物化岗位→课程直接关联边')
  assert.equal(storage.get('major-panorama:v1:imu-bio'), '{"mode":"industry,course"}')

  // 课岗模式下切换勾选专业图谱/产业/课程/总览，仍保持课岗模式持久态
  cjOpts.onModeChange('industry,major,course')
  assert.equal(storage.get('major-panorama:v1:imu-bio'), '{"mode":"industry,course"}')
  cjOpts.onModeChange('industry')
  assert.equal(storage.get('major-panorama:v1:imu-bio'), '{"mode":"industry,course"}')
  cjOpts.onModeChange('course')
  assert.equal(storage.get('major-panorama:v1:imu-bio'), '{"mode":"industry,course"}')
  cjOpts.onModeChange('none')
  assert.equal(storage.get('major-panorama:v1:imu-bio'), '{"mode":"industry,course"}')

  // 再次初始化 -> 点击「AI智能创建」打开弹窗 -> 点击「开始生成」回到完整八层 all 视图
  el.initializeData()
  assert.equal(el.hasGraphData(), false)
  const aiButton = {
    dataset: { panoramaAction: 'generate' },
    classList: { contains: () => false },
    closest: sel => (sel === 'button' ? aiButton : null),
  }
  el.onClick({ target: aiButton })
  assert.ok(el.dialog, '点击 AI智能创建 应打开创建弹窗')
  assert.equal(el.hasGraphData(), false)
  const aiCreateBtn = {
    dataset: { panoramaAction: 'ai-create' },
    classList: { contains: () => false },
    closest: sel => (sel === 'button' ? aiCreateBtn : null),
  }
  el.onClick({ target: aiCreateBtn })
  assert.equal(el.hasGraphData(), true)
  const fullOpts = mountedOptions.at(-1)
  assert.equal(fullOpts.initialMode, 'all')
  assert.notEqual(fullOpts.majorEnabled, false)
  assert.ok(fullOpts.nodes.some(n => n.layer === 3))
  assert.ok(fullOpts.nodes.some(n => n.layer === 4))
  assert.equal(storage.has('major-panorama:v1:imu-bio'), false)

  // 完整全景模式下临时取消勾选「专业图谱」不会误写入课岗模式持久态
  fullOpts.onModeChange('industry,course')
  assert.equal(storage.has('major-panorama:v1:imu-bio'), false)
})

test('MajorPanoramaModel.buildCourseJobModel 剔除专业图谱层并物化直接课岗边，支持编辑与 AI 增量', async () => {
  const ctx = loadPanoramaModules()
  const M = ctx.MajorPanoramaModel
  const R = ctx.MajorPanoramaRelations
  const bioModel = ctx.FutureLearningCenterData.panoramaModel

  const cjModel = M.buildCourseJobModel(bioModel)
  assert.equal(cjModel.nodes.filter(n => n.layer === 3).length, 0)
  assert.equal(cjModel.nodes.filter(n => n.layer === 4).length, 0)
  const jobs = cjModel.nodes.filter(n => n.layer === 2 && !n.isGroup)
  const courses = cjModel.nodes.filter(n => n.layer === 5)
  assert.equal(jobs.length, 25)
  assert.equal(courses.length, 60)

  const jobIds = new Set(jobs.map(j => String(j.id)))
  const courseIds = new Set(courses.map(c => String(c.id)))
  const directJobIds = new Set(
    cjModel.edges
      .filter(e => jobIds.has(String(e.from)) && courseIds.has(String(e.to)))
      .map(e => String(e.from)),
  )
  assert.equal(directJobIds.size, 25, '全部 25 个岗位均应有直接 2→5 边')

  const built = R.buildGraph(cjModel.nodes, cjModel.edges)
  assert.equal(built.L[3].length, 0)
  assert.equal(built.L[4].length, 0)
  assert.ok(built.L[2].every(j => j.bdown.length > 0))

  // 无专业图谱时 addNode/updateNode 支持直接增改 岗位 → 课程 边
  const firstGroup = cjModel.nodes.find(n => n.layer === 2 && n.isGroup)
  const c0 = courses[0]
  const c1 = courses[1]
  const added = R.addNode(cjModel, {
    layer: 2,
    label: '直连课岗工程师',
    groupId: firstGroup.id,
    downstreamIds: [c0.id],
  })
  assert.ok(added.edges.some(e => e.from === added.node.id && e.to === c0.id))
  const updated = R.updateNode(added, added.node.id, { downstreamIds: [c1.id] })
  assert.equal(updated.edges.some(e => e.from === added.node.id && e.to === c0.id), false)
  assert.ok(updated.edges.some(e => e.from === added.node.id && e.to === c1.id))

  // majorEnabled: false 时 AI 增量生成不得产出 layer 3 或 layer 4 节点
  const diff = await M.generateIncremental(cjModel, {
    major: '生物制造专业',
    scope: 'append',
    majorEnabled: false,
    requirements: '补充智能质检与过程分析',
  })
  assert.ok(diff.items.length >= 3)
  assert.equal(diff.items.some(i => i.layer === 3 || i.layer === 4), false)
})

test('MajorPanoramaRelations supports addNode/updateNode/deleteNode across all 8 layers and rebuilds cleanly', () => {
  const ctx = loadPanoramaModules()
  const R = ctx.MajorPanoramaRelations
  const bioModel = ctx.FutureLearningCenterData.panoramaModel
  let data = R.cloneGraphData(bioModel.nodes, bioModel.edges)

  // Validation: empty label throws
  assert.throws(() => R.addNode(data, { layer: 0, label: '   ' }), /请输入节点名称/)
  // Validation: job requires groupId when explicit groups exist
  assert.throws(() => R.addNode(data, { layer: 2, label: '新岗位' }), /请选择所属岗位群/)
  // Validation: objective / KP requires courseId
  assert.throws(() => R.addNode(data, { layer: 6, label: '新课程目标' }), /请选择所属课程/)
  assert.throws(() => R.addNode(data, { layer: 7, label: '新知识点' }), /请选择所属课程/)

  const firstChain = data.nodes.find(n => n.layer === 0)
  const firstSeg = data.nodes.find(n => n.layer === 1)
  const firstGroup = data.nodes.find(n => n.layer === 2 && n.isGroup)
  const secondGroup = data.nodes.find(n => n.layer === 2 && n.isGroup && n.id !== firstGroup.id)
  const firstGoal = data.nodes.find(n => n.layer === 3)
  const firstReq = data.nodes.find(n => n.layer === 4)
  const firstCourse = data.nodes.find(n => n.layer === 5)

  // L0 add
  const r0 = R.addNode(data, { layer: 0, label: '未来合成制造链', detail: '新增产业链', downstreamIds: [firstSeg.id] })
  data = r0
  assert.equal(data.nodes.filter(n => n.layer === 0).length, 6)
  assert.ok(data.edges.some(e => e.from === r0.node.id && e.to === firstSeg.id))

  // L1 add
  const r1 = R.addNode(data, { layer: 1, label: '细胞铸造环节', upstreamIds: [r0.node.id], downstreamIds: [firstGroup.id] })
  data = r1
  assert.equal(data.nodes.filter(n => n.layer === 1).length, 16)
  assert.ok(data.edges.some(e => e.from === r0.node.id && e.to === r1.node.id))
  assert.ok(data.edges.some(e => e.from === r1.node.id && e.to === firstGroup.id))

  // L2 group add
  const r2g = R.addNode(data, { layer: 2, isGroup: true, label: '未来工厂岗位群', upstreamIds: [r1.node.id] })
  data = r2g
  assert.equal(data.nodes.filter(n => n.layer === 2 && n.isGroup).length, 8)

  // L2 job add + update group reassignment
  const r2 = R.addNode(data, { layer: 2, label: '智能工艺工程师', groupId: firstGroup.id, downstreamIds: [firstGoal.id] })
  data = r2
  assert.equal(data.nodes.filter(n => n.layer === 2 && !n.isGroup).length, 26)
  const u2 = R.updateNode(data, r2.node.id, { label: '数智工艺工程师', groupId: secondGroup.id, downstreamIds: [firstGoal.id] })
  data = u2
  assert.equal(u2.node.label, '数智工艺工程师')
  assert.equal(u2.node.groupId, secondGroup.id)
  assert.ok(!data.edges.some(e => e.from === firstGroup.id && e.to === r2.node.id))
  assert.ok(data.edges.some(e => e.from === secondGroup.id && e.to === r2.node.id))

  // L3 goal auto-numbering
  const r3 = R.addNode(data, { layer: 3, label: '跨学科工程创新', upstreamIds: [r2.node.id], downstreamIds: [firstReq.id] })
  data = r3
  assert.equal(r3.node.num, 21)
  assert.equal(r3.node.code, '目标21')

  // L4 requirement auto-numbering (dot style 4.3 -> 4.4)
  const r4 = R.addNode(data, { layer: 4, label: '智能工厂协同能力', upstreamIds: [r3.node.id], downstreamIds: [firstCourse.id] })
  data = r4
  assert.equal(r4.node.code, '4.4')

  // L5 course add
  const r5 = R.addNode(data, { layer: 5, label: '合成生物自动化实验', module: '实践', semester: '第6学期', upstreamIds: [r4.node.id] })
  data = r5
  assert.equal(r5.node.module, '实践')

  // L6 objective add + custom rename + L4 requirement link
  const r6 = R.addNode(data, { layer: 6, courseId: r5.node.id, label: '自动化平台操作', upstreamIds: [r4.node.id] })
  data = r6
  assert.ok(data.edges.some(e => e.from === r4.node.id && e.to === r6.node.id))
  const u6 = R.updateNode(data, r6.node.id, { label: '掌握自动化实验平台操作' })
  data = u6
  assert.equal(u6.node.label, '掌握自动化实验平台操作')

  // L7 KP add
  const r7 = R.addNode(data, { layer: 7, courseId: r5.node.id, primaryObjectiveId: r6.node.id, label: '液体处理工作站标定' })
  data = r7
  assert.equal(r7.node.level, undefined)
  assert.ok(data.edges.some(e => e.from === r6.node.id && e.to === r7.node.id))

  // Ensure removed fields do not reappear in editor markup
  const relSrc = fs.readFileSync(path.join(rootDir, 'src/major-panorama/relations.js'), 'utf8')
  assert.doesNotMatch(relSrc, /重要层级|name="level"|所属单元|对应教学单元|name="unitName"|name="code"/)

  // Also verify updating chain label keeps existing edges untouched when downstreamIds omitted
  const prevEdgesFromFirstChain = data.edges.filter(e => e.from === firstChain.id).length
  data = R.updateNode(data, firstChain.id, { label: '绿色乳业与食品生物制造链（更新）' })
  assert.equal(data.edges.filter(e => e.from === firstChain.id).length, prevEdgesFromFirstChain)

  // Rebuild graph with updated data
  const built = R.buildGraph(data.nodes, data.edges)
  assert.equal(built.L[0].length, 6)
  assert.equal(built.L[1].length, 16)
  assert.equal(built.G.length, 8)
  assert.equal(built.L[2].length, 26)
  assert.equal(built.L[3].length, 21)
  assert.equal(built.L[4].length, 13)
  assert.equal(built.L[5].length, 61)
  const newCourse = built.L[5].find(c => c.rawId === r5.node.id)
  assert.ok(newCourse)
  assert.equal(newCourse.rowCobjs.length, 1)
  assert.equal(newCourse.rowCobjs[0].name, '掌握自动化实验平台操作')
  assert.equal(newCourse.kpN, 1)
})

test('MajorPanoramaRelations handles cascading deletes, objective KP reassignment, and patch diff/apply roundtrip', () => {
  const ctx = loadPanoramaModules()
  const R = ctx.MajorPanoramaRelations
  const base = R.cloneGraphData(ctx.FutureLearningCenterData.panoramaModel.nodes, ctx.FutureLearningCenterData.panoramaModel.edges)

  // Empty diff returns null
  assert.equal(R.diffGraph(base, R.cloneGraphData(base.nodes, base.edges)), null)

  // Cascade delete job group removes its child jobs
  const grp = base.nodes.find(n => n.layer === 2 && n.isGroup)
  const grpJobs = base.nodes.filter(n => n.layer === 2 && !n.isGroup && n.groupId === grp.id)
  const grpImpact = R.getDeleteImpact(base, grp.id)
  assert.equal(grpImpact.childJobs, grpJobs.length)
  assert.match(grpImpact.summary, /个岗位/)
  const afterGrpDel = R.deleteNode(base, grp.id)
  assert.ok(!afterGrpDel.nodes.some(n => n.id === grp.id))
  assert.ok(grpJobs.every(j => !afterGrpDel.nodes.some(n => n.id === j.id)))
  assert.ok(afterGrpDel.edges.every(e => !afterGrpDel.deletedIds.includes(e.from) && !afterGrpDel.deletedIds.includes(e.to)))

  // Cascade delete course removes its objectives and KPs
  const builtBase = R.buildGraph(base.nodes, base.edges)
  const courseNode = builtBase.L[5].find(c => c.rowCobjs.length >= 6 && c.kpN >= 100)
  const courseImpact = R.getDeleteImpact(base, courseNode.rawId)
  assert.equal(courseImpact.childObjs, courseNode.rowCobjs.length)
  assert.equal(courseImpact.childKps, courseNode.kpN)
  const afterCourseDel = R.deleteNode(base, courseNode.rawId)
  assert.ok(!afterCourseDel.nodes.some(n => n.id === courseNode.rawId))
  assert.equal(afterCourseDel.nodes.filter(n => n.layer === 6 && n.courseId === courseNode.rawId).length, 0)
  assert.equal(afterCourseDel.nodes.filter(n => n.layer === 7 && n.courseId === courseNode.rawId).length, 0)

  // Deleting an L6 objective reassigns primaryObjectiveId of its KPs to a remaining objective in the same course
  const objToDelete = courseNode.rowCobjs[0]
  const ownedKps = base.nodes.filter(n => n.layer === 7 && n.primaryObjectiveId === objToDelete.rawId)
  assert.ok(ownedKps.length > 0)
  const objImpact = R.getDeleteImpact(base, objToDelete.rawId)
  assert.equal(objImpact.reassignedKpCount, ownedKps.length)
  const afterObjDel = R.deleteNode(base, objToDelete.rawId)
  assert.ok(!afterObjDel.nodes.some(n => n.id === objToDelete.rawId))
  for (const kp of ownedKps) {
    const updatedKp = afterObjDel.nodes.find(n => n.id === kp.id)
    assert.ok(updatedKp, 'KP should not be deleted when its objective is deleted')
    assert.ok(updatedKp.primaryObjectiveId && updatedKp.primaryObjectiveId !== objToDelete.rawId)
    assert.ok(afterObjDel.edges.some(e => e.from === updatedKp.primaryObjectiveId && e.to === kp.id))
  }

  // Patch diff/apply roundtrip
  let edited = R.addNode(base, { layer: 0, label: '新增产业链条' })
  edited = R.updateNode(edited, base.nodes[0].id, { label: '已修改产业链名称' })
  edited = R.deleteNode(edited, base.nodes[1].id)
  const patch = R.diffGraph(base, edited)
  assert.ok(patch)
  assert.equal(patch.v, 1)
  assert.equal(patch.added.length, 1)
  assert.equal(patch.updated.length, 1)
  assert.equal(patch.deleted.length, 1)
  const restored = R.applyPatch(base, patch)
  assert.equal(R.diffGraph(edited, restored), null)
})

test('major-panorama 持久化编辑补丁、初始化时清理补丁、只读模式禁用编辑', () => {
  const elSrc = fs.readFileSync(path.join(rootDir, 'src/major-panorama/element.js'), 'utf8')
  const relSrc = fs.readFileSync(path.join(rootDir, 'src/major-panorama/relations.js'), 'utf8')
  assert.doesNotMatch(elSrc, /演示|Demo|demo|模拟数据|示例数据|测试数据/)
  assert.doesNotMatch(relSrc, /演示|Demo|demo|模拟数据|示例数据|测试数据/)

  const storage = new Map()
  const mountedOptions = []
  let customElClass = null
  const makeNode = (tag = 'div') => ({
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
      if (sel === '[data-panorama-action="course-job"]') return makeNode('button')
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
  })

  class FakeHTMLElement {
    constructor() {
      this.isConnected = true
      this.dataset = {}
      this.children = []
    }
    prepend(child) { this.children.unshift(child) }
    append(child) { this.children.push(child) }
    contains() { return true }
    querySelector(sel) { return sel === '.opendesign-graph-frame-shell' ? null : null }
    querySelectorAll() { return [] }
    addEventListener() {}
    removeEventListener() {}
    dispatchEvent() {}
  }

  const baseModel = {
    nodes: [{ id: 'ch-1', layer: 0, label: '原始产业链', detail: '' }],
    edges: [],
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
    FutureLearningCenterData: { panoramaModel: baseModel },
  }
  ctx.globalThis = ctx
  vm.createContext(ctx)
  vm.runInContext(relSrc, ctx, { filename: 'src/major-panorama/relations.js' })
  const realMount = ctx.MajorPanoramaRelations.mount
  ctx.MajorPanoramaRelations.mount = (_host, opts) => {
    mountedOptions.push(opts)
    return { destroy() {}, retheme() {}, setMode() {} }
  }
  assert.equal(typeof realMount, 'function')
  vm.runInContext(elSrc, ctx, { filename: 'src/major-panorama/element.js' })

  // Editable instance saves patch
  const el = new customElClass()
  el.connectedCallback()
  el.context = { catalogAvailable: true, industryEnabled: true, majorName: '生物制造专业', schoolName: '内蒙古大学' }
  const firstOpts = mountedOptions.at(-1)
  assert.equal(firstOpts.editable, true)
  assert.equal(firstOpts.hasCustomEdits, false)

  const added = ctx.MajorPanoramaRelations.addNode(baseModel, { layer: 0, label: '新产业链' })
  firstOpts.onGraphChange(added)
  const editKey = 'major-panorama:edits:v1:imu-bio'
  assert.ok(storage.has(editKey))

  // New instance restores saved patch
  const el2 = new customElClass()
  el2.connectedCallback()
  el2.context = { catalogAvailable: true, industryEnabled: true, majorName: '生物制造专业', schoolName: '内蒙古大学' }
  const restoredOpts = mountedOptions.at(-1)
  assert.equal(restoredOpts.hasCustomEdits, true)
  assert.equal(restoredOpts.nodes.length, 2)
  assert.ok(restoredOpts.nodes.some(n => n.label === '新产业链'))

  // Reset restores baseModel and clears patch
  const resetData = restoredOpts.onResetEdits()
  assert.equal(resetData.nodes.length, 1)
  assert.equal(storage.has(editKey), false)

  // Initialize clears any saved edit patch
  restoredOpts.onGraphChange(added)
  assert.ok(storage.has(editKey))
  el2.initializeData()
  assert.equal(storage.has(editKey), false)

  // Read-only results mode disables editing and ignores saved patches
  storage.set(editKey, JSON.stringify(ctx.MajorPanoramaRelations.diffGraph(baseModel, added)))
  const elRo = new customElClass()
  elRo.dataset.presentation = 'results'
  elRo.connectedCallback()
  elRo.context = { catalogAvailable: true, industryEnabled: true, majorName: '生物制造专业', schoolName: '内蒙古大学' }
  const roOpts = mountedOptions.at(-1)
  assert.equal(roOpts.editable, false)
  assert.equal(roOpts.nodes.length, 1)
})

test('专业全景图谱顶栏在可编辑模式提供导出/模板导入/AI 生成按钮，只读模式不渲染', () => {
  const relSrc = fs.readFileSync(path.join(rootDir, 'src/major-panorama/relations.js'), 'utf8')
  const elSrc = fs.readFileSync(path.join(rootDir, 'src/major-panorama/element.js'), 'utf8')
  const sharedCss = fs.readFileSync(path.join(rootDir, 'src/styles/42-graph-ai-dialog.css'), 'utf8')

  for (const token of [
    'data-mpr-act="toggle-export"',
    'data-mpr-act="export-screenshot"',
    'data-mpr-act="export-template"',
    'data-mpr-act="import"',
    'data-mpr-act="ai"',
    '当前状态导出',
    '数据模板导出',
    '模板导入',
    'AI 生成',
    'AI 创建',
  ]) {
    assert.ok(relSrc.includes(token), `relations.js should include ${token}`)
  }
  // Editable guard wraps authorActionsHtml
  assert.match(relSrc, /const authorActionsHtml = editable\s*\?/)

  // Shared AI dialog stylesheet includes major-panorama
  assert.match(sharedCss, /major-panorama,\s*ability-dimension-graph/)

  // Element contains unified incremental/overwrite AI dialog keywords
  for (const kw of [
    '基于当前图谱修改',
    '全新覆盖生成',
    '仅增补与补全层级（不删改现有节点）',
    '允许调整 / 合并已有节点',
    'confirm-overwrite',
    'diff-apply',
  ]) {
    assert.ok(elSrc.includes(kw), `element.js should include ${kw}`)
  }
})

test('MajorPanoramaModel 支持 Excel 模板导出、三表往返解析、局部导入、旧版兼容及补充/覆盖预览', async () => {
  const { createRequire } = await import('node:module')
  const { execFileSync } = await import('node:child_process')
  const req = createRequire(path.join(rootDir, 'package.json'))
  const XLSX = req('xlsx')
  const ctx = loadPanoramaModules()
  const M = ctx.MajorPanoramaModel

  // 1) Template workbook roundtrip (3 sheets: 产业图谱 / 专业图谱 / 课程图谱)
  const tplBook = M.templateWorkbook(XLSX)
  assert.deepEqual(tplBook.SheetNames, ['产业图谱', '专业图谱', '课程图谱'])
  assert.deepEqual(
    XLSX.utils.sheet_to_json(tplBook.Sheets['专业图谱'], { header: 1 })[1],
    ['培养目标*', '毕业要求', '关联岗位', '节点说明'],
  )
  assert.deepEqual(
    XLSX.utils.sheet_to_json(tplBook.Sheets['课程图谱'], { header: 1 })[1],
    ['课程模块', '课程名称*', '课程目标', '知识点', '关联毕业要求', '节点说明'],
  )
  const parsedTpl = M.parseWorkbook(XLSX, tplBook)
  assert.equal(parsedTpl.nodes.length, 12)
  assert.equal(parsedTpl.edges.length, 13)
  assert.equal(parsedTpl.issues.length, 0)
  assert.equal(parsedTpl.pendingLinks.length, 0)

  // 2) Disk template file exists, matches style specification, and parses cleanly
  const tplPath = path.join(rootDir, 'src/major-panorama/专业全景图谱导入模板.xlsx')
  assert.ok(fs.existsSync(tplPath), '专业全景图谱导入模板.xlsx 应已生成')
  const diskBook = XLSX.readFile(tplPath)
  assert.deepEqual(diskBook.SheetNames, ['产业图谱', '专业图谱', '课程图谱'])
  assert.deepEqual(
    XLSX.utils.sheet_to_json(diskBook.Sheets['专业图谱'], { header: 1 })[1],
    ['培养目标*', '毕业要求', '关联岗位', '节点说明'],
  )
  assert.deepEqual(
    XLSX.utils.sheet_to_json(diskBook.Sheets['课程图谱'], { header: 1 })[1],
    ['课程模块', '课程名称*', '课程目标', '知识点', '关联毕业要求', '节点说明'],
  )
  const parsedDisk = M.parseWorkbook(XLSX, diskBook)
  assert.equal(parsedDisk.nodes.length, 12)
  assert.equal(parsedDisk.edges.length, 13)
  assert.equal(parsedDisk.issues.length, 0)
  assert.equal(parsedDisk.pendingLinks.length, 0)

  // Verify Excel visual styles via openpyxl
  const styleCheck = execFileSync('python3', [
    '-c',
    [
      'import openpyxl, sys',
      'wb = openpyxl.load_workbook(sys.argv[1])',
      'assert wb.sheetnames == ["产业图谱", "专业图谱", "课程图谱"], wb.sheetnames',
      'for name in wb.sheetnames:',
      '    ws = wb[name]',
      '    c1, c2, c3 = ws.cell(1, 1), ws.cell(2, 1), ws.cell(3, 1)',
      '    assert any(str(r).startswith("A1:") for r in ws.merged_cells.ranges), name',
      '    assert c1.font.color.rgb == "FFFF0000", (name, c1.font.color.rgb)',
      '    assert c2.fill.fill_type == "solid" and c2.fill.start_color.rgb == "FF398BFF", (name, c2.fill.start_color.rgb)',
      '    assert c2.font.bold and c2.font.color.rgb == "FFFFFFFF", (name, c2.font.bold, c2.font.color.rgb)',
      '    assert c3.font.name == "宋体" and c3.font.size == 11 and c3.font.color.rgb == "FF000000", (name, c3.font.name, c3.font.size, c3.font.color.rgb)',
      'print("STYLE_OK")',
    ].join('\n'),
    tplPath,
  ], { encoding: 'utf8' })
  assert.match(styleCheck, /STYLE_OK/)

  // 3) Full 8-layer export/import roundtrip including duplicate 课程目标1 across courses & M:N objective->KP & L4->L6
  const sample = {
    nodes: [
      { id: 'c0', layer: 0, label: '绿色制造链', detail: '链说明' },
      { id: 's1', layer: 1, label: '清洁发酵环节', detail: '' },
      { id: 'g1', layer: 2, isGroup: true, label: '工艺研发岗位群', detail: '' },
      { id: 'j1', layer: 2, isGroup: false, groupId: 'g1', label: '发酵工程师', detail: '' },
      { id: 'gl1', layer: 3, label: '工程素养', detail: '目标说明' },
      { id: 'gl2', layer: 3, label: '绿色发展意识', detail: '' },
      { id: 'r1', layer: 4, label: '工程知识', detail: '要求说明' },
      { id: 'cr1', layer: 5, module: '专业核心课', label: '发酵工程', detail: '' },
      { id: 'cr2', layer: 5, module: '专业方向课', label: '酶工程', detail: '' },
      { id: 'ob1', layer: 6, courseId: 'cr1', label: '课程目标1', detail: '发酵目标1' },
      { id: 'ob2', layer: 6, courseId: 'cr1', label: '课程目标2', detail: '发酵目标2' },
      { id: 'ob3', layer: 6, courseId: 'cr2', label: '课程目标1', detail: '酶目标1' },
      { id: 'kp1', layer: 7, courseId: 'cr1', primaryObjectiveId: 'ob2', label: '发酵动力学', detail: '' },
    ],
    edges: [
      { from: 'c0', to: 's1' },
      { from: 's1', to: 'g1' },
      { from: 'g1', to: 'j1' },
      { from: 'j1', to: 'gl1' },
      { from: 'gl1', to: 'r1' },
      { from: 'r1', to: 'ob1' },
      { from: 'r1', to: 'ob2' },
      { from: 'r1', to: 'ob3' },
      { from: 'cr1', to: 'ob1' },
      { from: 'cr1', to: 'ob2' },
      { from: 'cr2', to: 'ob3' },
      { from: 'ob1', to: 'kp1' },
      { from: 'ob2', to: 'kp1' },
    ],
  }
  const exportedBook = M.workbook(XLSX, sample)
  assert.deepEqual(exportedBook.SheetNames, ['产业图谱', '专业图谱', '课程图谱'])
  const parsedBack = M.parseWorkbook(XLSX, exportedBook)
  assert.equal(parsedBack.nodes.length, sample.nodes.length)
  assert.equal(parsedBack.edges.length, sample.edges.length)
  assert.equal(parsedBack.pendingLinks.length, 0)
  const parsedKp = parsedBack.nodes.find(n => n.layer === 7 && n.label === '发酵动力学')
  const parsedOb2 = parsedBack.nodes.find(n => n.layer === 6 && n.label === '课程目标2')
  assert.equal(parsedKp.primaryObjectiveId, parsedOb2.id, 'primaryObjectiveId 应保持在首位并准确还原')
  const parsedObCr1 = parsedBack.nodes.find(n => n.layer === 6 && n.label === '课程目标1' && n.detail === '发酵目标1')
  assert.ok(parsedBack.edges.some(e => e.from === parsedObCr1.id && e.to === parsedKp.id), '同名课程目标应按所属课程无歧义往返')
  assert.ok(parsedBack.edges.some(e => e.from === parsedOb2.id && e.to === parsedKp.id))

  // Validation: 毕业要求不能关联岗位
  const badMajorBook = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(badMajorBook, XLSX.utils.aoa_to_sheet([
    ['说明'],
    ['培养目标*', '毕业要求', '关联岗位', '节点说明'],
    ['工程素养', '工程知识', '发酵工程师', '非法关联'],
  ]), '专业图谱')
  assert.throws(() => M.parseWorkbook(XLSX, badMajorBook), /毕业要求不能关联岗位/)

  // Validation: 只有课程目标可以关联毕业要求（课程行、知识点行填写均报错）
  const badCourseRowBook = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(badCourseRowBook, XLSX.utils.aoa_to_sheet([
    ['说明'],
    ['课程模块', '课程名称*', '课程目标', '知识点', '关联毕业要求', '节点说明'],
    ['专业核心课', '发酵工程', '', '', '工程知识', '课程行非法关联'],
  ]), '课程图谱')
  assert.throws(() => M.parseWorkbook(XLSX, badCourseRowBook), /只有课程目标可以关联毕业要求/)

  const badKpRowBook = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(badKpRowBook, XLSX.utils.aoa_to_sheet([
    ['说明'],
    ['课程模块', '课程名称*', '课程目标', '知识点', '关联毕业要求', '节点说明'],
    ['', '发酵工程', '课程目标1', '发酵动力学', '工程知识', '知识点行非法关联'],
  ]), '课程图谱')
  assert.throws(() => M.parseWorkbook(XLSX, badKpRowBook), /只有课程目标可以关联毕业要求/)

  // 4) Real 生物制造 panorama model (2,632 nodes) lossless roundtrip
  const realModel = ctx.FutureLearningCenterData.panoramaModel
  const realBook = M.workbook(XLSX, realModel)
  const parsedReal = M.parseWorkbook(XLSX, realBook)
  assert.equal(parsedReal.nodes.length, realModel.nodes.length, '真实全景图谱节点数应 100% 往返一致')
  assert.equal(parsedReal.edges.length, realModel.edges.length, '真实全景图谱边数应 100% 往返一致')
  assert.equal(parsedReal.issues.length, 0)
  assert.equal(parsedReal.pendingLinks.length, 0)
  const realDiff = M.previewImport(realModel, parsedReal, 'update')
  assert.equal(realDiff.changed, false, '真实全景图谱导出再导入 update 预览应为无变更')

  // 5) 岗课对接模式 (course-job, without major graph layers) roundtrip
  const cjModel = M.buildCourseJobModel(sample)
  const cjBook = M.workbook(XLSX, cjModel)
  const parsedCj = M.parseWorkbook(XLSX, cjBook)
  assert.equal(parsedCj.nodes.length, cjModel.nodes.length)
  assert.equal(parsedCj.nodes.some(n => n.layer === 3 || n.layer === 4), false)

  // 6) Partial single-sheet import resolves pendingLinks against current graph in update mode
  const majorOnlyBook = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(majorOnlyBook, XLSX.utils.aoa_to_sheet([
    ['说明'],
    ['培养目标*', '毕业要求', '关联岗位', '节点说明'],
    ['过程安全与合规', '', '发酵工程师', '安全培养目标'],
    ['过程安全与合规', '工程伦理', '', '遵循安全规范'],
  ]), '专业图谱')
  const parsedMajorOnly = M.parseWorkbook(XLSX, majorOnlyBook)
  assert.equal(parsedMajorOnly.pendingLinks.length, 1)
  const mergedMajor = M.previewImport(sample, parsedMajorOnly, 'update')
  assert.equal(mergedMajor.issues.length, 0, 'update 模式下待解析跨表引用应自动挂接现有岗位')
  const newGoal = mergedMajor.nodes.find(n => n.layer === 3 && n.label === '过程安全与合规')
  assert.ok(newGoal && mergedMajor.edges.some(e => e.from === 'j1' && e.to === newGoal.id))

  const courseOnlyBook = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(courseOnlyBook, XLSX.utils.aoa_to_sheet([
    ['说明'],
    ['课程模块', '课程名称*', '课程目标', '知识点', '关联毕业要求', '节点说明'],
    ['专业选修课', '生物过程仿真', '', '', '', '数字化建模课程'],
    ['', '生物过程仿真', '课程目标1', '', '工程知识', '掌握仿真建模方法'],
  ]), '课程图谱')
  const parsedCourseOnly = M.parseWorkbook(XLSX, courseOnlyBook)
  assert.equal(parsedCourseOnly.pendingLinks.length, 1)
  const mergedCourse = M.previewImport(sample, parsedCourseOnly, 'update')
  assert.equal(mergedCourse.issues.length, 0, 'update 模式下待解析跨表引用应自动挂接现有毕业要求')
  const newObj = mergedCourse.nodes.find(n => n.layer === 6 && n.detail === '掌握仿真建模方法')
  assert.ok(newObj && mergedCourse.edges.some(e => e.from === 'r1' && e.to === newObj.id))

  // 7) Legacy 2-sheet format compatibility (图谱节点 + 层级关系)
  const legacyBook = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(legacyBook, XLSX.utils.aoa_to_sheet([
    ['旧版说明'],
    ['节点编号', '节点层级*', '节点名称*', '归属上级', '课程模块/编码', '节点说明'],
    ['lc1', '产业链', '旧版产业链', '', '', '旧链'],
    ['ls1', '产业环节', '旧版环节', '', '', ''],
  ]), '图谱节点')
  XLSX.utils.book_append_sheet(legacyBook, XLSX.utils.aoa_to_sheet([
    ['旧版关系说明'],
    ['上游层级', '上游节点*', '下游层级', '下游节点*'],
    ['产业链', '旧版产业链', '产业环节', '旧版环节'],
  ]), '层级关系')
  const parsedLegacy = M.parseWorkbook(XLSX, legacyBook)
  assert.equal(parsedLegacy.nodes.length, 2)
  assert.equal(parsedLegacy.edges.length, 1)
  assert.equal(parsedLegacy.issues.length, 0)

  // 8) previewImport update preserves existing nodes & adds new ones; replace overwrites
  const incoming = {
    nodes: [
      { id: 'c0', layer: 0, label: '绿色制造链', detail: '更新后的链说明' },
      { id: 'c1', layer: 0, label: '数字生物链', detail: '新增链' },
    ],
    edges: [{ from: 'c1', to: 's1' }],
    issues: [],
    pendingLinks: [],
  }
  const upd = M.previewImport(sample, incoming, 'update')
  assert.equal(upd.changed, true)
  assert.equal(upd.stats.addedNodes, 1)
  assert.equal(upd.stats.updatedNodes, 1)
  assert.equal(upd.nodes.length, sample.nodes.length + 1)
  assert.equal(upd.nodes.find(n => n.id === 'c0').detail, '更新后的链说明')

  const rep = M.previewImport(sample, incoming, 'replace')
  assert.equal(rep.nodes.length, 2)
  assert.equal(rep.stats.nodeCount, 2)

  // 9) Mismatched header throws Chinese Error
  const badBook = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(badBook, XLSX.utils.aoa_to_sheet([['错误列1', '错误列2'], ['a', 'b']]), '产业图谱')
  assert.throws(() => M.parseWorkbook(XLSX, badBook), /表头不匹配/)
})

test('major-panorama 支持 Excel 数据模板导出、静态样式模板下载与当前状态 PNG 导出并恢复按钮状态', async () => {
  const elSrc = fs.readFileSync(path.join(rootDir, 'src/major-panorama/element.js'), 'utf8')
  const modelSrc = fs.readFileSync(path.join(rootDir, 'src/major-panorama/model.js'), 'utf8')
  const exportedXlsx = []
  const exportedPng = []
  const downloadedLinks = []
  let customElClass = null
  const mockCanvas = { width: 1200, height: 720, toBlob: cb => cb({}) }

  const makeEl = (tag = 'div') => {
    const attrs = new Map()
    return {
      tagName: tag.toUpperCase(),
      hidden: false,
      dataset: {},
      innerHTML: '',
      textContent: '',
      href: '',
      download: '',
      clientWidth: 1200,
      clientHeight: 720,
      offsetWidth: 1200,
      offsetHeight: 720,
      children: [],
      prepend(c) { this.children.unshift(c) },
      append(c) { this.children.push(c) },
      click() { downloadedLinks.push({ href: this.href, download: this.download }) },
      remove() {},
      contains() { return true },
      addEventListener() {},
      removeEventListener() {},
      setAttribute(k, v) { attrs.set(k, String(v)) },
      getAttribute(k) { return attrs.get(k) ?? null },
      removeAttribute(k) { attrs.delete(k) },
      querySelector() { return null },
      querySelectorAll() { return [] },
      dispatchEvent() {},
    }
  }
  class FakeHTMLElement {
    constructor() { this.isConnected = true; this.dataset = {}; this.children = [] }
    prepend(c) { this.children.unshift(c) }
    append(c) { this.children.push(c) }
    contains() { return true }
    addEventListener() {}
    removeEventListener() {}
    querySelector() { return null }
    querySelectorAll() { return [] }
    dispatchEvent() {}
  }

  const ctx = {
    globalThis: null,
    HTMLElement: FakeHTMLElement,
    URL,
    CustomEvent: class { constructor(type, init) { this.type = type; this.detail = init?.detail } },
    location: { href: 'http://localhost/index.html?tab=chain' },
    document: { createElement: tag => makeEl(tag), body: { appendChild() {} } },
    localStorage: { getItem: () => null, setItem() {}, removeItem() {} },
    customElements: { define: (_name, Cls) => { customElClass = Cls } },
    XLSX: {
      utils: {
        book_new: () => ({ SheetNames: [], Sheets: {} }),
        aoa_to_sheet: rows => ({ rows }),
        book_append_sheet(book, sheet, name) { book.SheetNames.push(name); book.Sheets[name] = sheet },
      },
      writeFile(book, filename) { exportedXlsx.push({ book, filename }) },
    },
    loadKnowledgeDomainScreenshot: async () => async () => mockCanvas,
    PortraitCompetencyMapExport: {
      async downloadCanvasPng(canvas, name) {
        exportedPng.push({ canvas, name })
        return { filename: `${name}.png`, width: canvas.width, height: canvas.height }
      },
    },
    MajorGraphPresentation: { listen: () => () => {}, first: () => false, set() {}, enter() {} },
    KnowledgeDomainContext: { build: (_u, opts) => ({ scope: 'bio', major: opts.majorName || '生物制造专业', ownCatalogue: false }) },
    FutureLearningCenterData: { panoramaModel: { nodes: [{ id: 'ch-1', layer: 0, label: '核心产业链' }], edges: [] } },
    MajorPanoramaRelations: {
      mount: () => ({
        destroy() {},
        retheme() {},
        setMode() {},
        getData: () => ({ nodes: [{ id: 'ch-1', layer: 0, label: '核心产业链' }], edges: [] }),
        getStage: () => makeEl('div'),
        getCanvas: () => mockCanvas,
      }),
    },
  }
  ctx.globalThis = ctx
  vm.createContext(ctx)
  vm.runInContext(modelSrc, ctx)
  vm.runInContext(elSrc, ctx)

  const el = new customElClass()
  el.connectedCallback()
  el.context = { catalogAvailable: true, industryEnabled: true, majorName: '生物制造专业', schoolName: '内蒙古大学' }

  // 静态模板下载应直接指向带 openpyxl 样式的 xlsx 文件
  el.downloadImportTemplate()
  assert.equal(downloadedLinks.length, 1)
  assert.equal(downloadedLinks[0].href, './src/major-panorama/专业全景图谱导入模板.xlsx')
  assert.equal(downloadedLinks[0].download, '专业全景图谱导入模板.xlsx')
  assert.equal(exportedXlsx.length, 0, 'downloadImportTemplate 不应走 XLSX.writeFile 丢样式路径')

  const trigger = makeEl('button')
  const label = makeEl('span')
  trigger.querySelector = s => (s === 'span' ? label : null)
  const statusEl = makeEl('p')

  el.exportTemplateData({ trigger, statusEl })
  assert.equal(exportedXlsx.length, 1)
  assert.equal(exportedXlsx[0].filename, '生物制造专业-专业全景图谱.xlsx')
  assert.deepEqual(exportedXlsx[0].book.SheetNames, ['产业图谱', '专业图谱', '课程图谱'])

  await el.exportCurrentScreenshot({ trigger, statusEl, stage: makeEl('div') })
  assert.equal(exportedPng.length, 1)
  assert.equal(exportedPng[0].name, '生物制造专业-专业全景图谱')
  assert.equal(trigger.getAttribute('aria-busy'), 'false')
  assert.equal(label.textContent, '导出')
})

test('MajorPanoramaModel 增量生成：append 零删改与多文件溯源，adjust 含 rename/merge 且无损迁移子节点', async () => {
  const ctx = loadPanoramaModules()
  const M = ctx.MajorPanoramaModel
  const base = {
    nodes: [
      { id: 'c0', layer: 0, label: '绿色生物产业链', detail: '' },
      { id: 's1', layer: 1, label: '发酵中试环节', detail: '' },
      { id: 's2', layer: 1, label: '纯化制备环节', detail: '' },
      { id: 'g1', layer: 2, isGroup: true, label: '工艺研发岗位群', detail: '' },
      { id: 'j1', layer: 2, isGroup: false, groupId: 'g1', label: '菌株选育工程师', detail: '' },
      { id: 'j2', layer: 2, isGroup: false, groupId: 'g1', label: '发酵工艺工程师', detail: '' },
      { id: 'gl1', layer: 3, code: '目标1', label: '掌握生物工艺基础', detail: '' },
      { id: 'r1', layer: 4, code: '1.1', label: '工程知识', detail: '' },
      { id: 'cr1', layer: 5, module: '专业核心课', label: '发酵工程', detail: '' },
      { id: 'ob1', layer: 6, courseId: 'cr1', label: '课程目标1', detail: '' },
    ],
    edges: [
      { from: 'c0', to: 's1' },
      { from: 'c0', to: 's2' },
      { from: 's1', to: 'g1' },
      { from: 'g1', to: 'j1' },
      { from: 'g1', to: 'j2' },
      { from: 'j1', to: 'gl1' },
      { from: 'j2', to: 'gl1' },
      { from: 'gl1', to: 'r1' },
      { from: 'r1', to: 'cr1' },
      { from: 'cr1', to: 'ob1' },
    ],
  }

  const appendDiff = await M.generateIncremental(base, {
    major: '生物制造专业',
    scope: 'append',
    requirements: '请优化发酵中试环节，补充连续流微反应控制',
    materials: [
      { name: '拉曼在线监控指南.pdf', text: '在线拉曼光谱监控' },
      { name: 'GMP电子批记录规范.docx', text: '电子批记录审计追踪' },
    ],
  })
  assert.equal(appendDiff.scope, 'append')
  assert.equal(appendDiff.counts.optimizeNode, 0)
  assert.ok(appendDiff.counts.addNode >= 9)
  assert.ok(appendDiff.counts.addEdge >= 0)
  assert.ok(appendDiff.items.some(i => i.type === 'add-node'))
  assert.ok(appendDiff.items.some(i => i.fileName === '拉曼在线监控指南.pdf'))
  assert.ok(appendDiff.items.some(i => i.fileName === 'GMP电子批记录规范.docx'))
  assert.equal(appendDiff.items.some(i => i.nodeName === '发酵中试环节'), false, '不应误提取已有节点名')

  const addNodesOnly = appendDiff.items.filter(i => i.type === 'add-node')
  const picked = addNodesOnly.slice(0, 2)
  const skipped = addNodesOnly[addNodesOnly.length - 1]
  const applied = M.applyIncrementalDiff(base, appendDiff, picked.map(i => i.id))
  assert.equal(applied.summary.addedNodes, 2)
  assert.equal(applied.summary.optimizedNodes, 0)
  assert.equal(applied.summary.mergedNodes, 0)
  assert.equal(applied.nodes.length, base.nodes.length + 2)
  assert.equal(applied.nodes.some(n => n.label === skipped.nodeName), false)

  const adjustDiff = await M.generateIncremental(base, {
    major: '生物制造专业',
    scope: 'adjust',
    requirements: '合并相近岗位并细化表述',
  })
  const opts = adjustDiff.items.filter(i => i.type === 'optimize-node')
  assert.ok(opts.filter(i => i.kind === 'merge').length >= 2)
  assert.ok(opts.filter(i => i.kind === 'rename').length >= 2)
  const merged = M.applyIncrementalDiff(base, adjustDiff, adjustDiff.items.map(i => i.id))
  assert.ok(merged.summary.mergedNodes >= 1)
  assert.ok(merged.summary.optimizedNodes >= 1)
  assert.equal(merged.nodes.length, base.nodes.length + merged.summary.addedNodes - merged.summary.mergedNodes)
  assert.ok(merged.edges.some(e => e.to === 'gl1'), '合并后上下游关系应无损迁移')
})

test('MajorPanoramaModel 全类型增量覆盖：覆盖 9 类节点与新增/合并/优化/跨层关联，且兼容 buildGraph 与模块开关', async () => {
  const ctx = loadPanoramaModules()
  const M = ctx.MajorPanoramaModel
  const R = ctx.MajorPanoramaRelations
  const bioModel = ctx.FutureLearningCenterData.panoramaModel
  const allTypeLabels = ['产业链', '产业环节', '岗位群', '岗位', '培养目标', '毕业要求', '课程', '课程目标', '知识点']

  const adjustDiff = await M.generateIncremental(bioModel, {
    major: '生物制造专业',
    scope: 'adjust',
    requirements: '围绕数智生物工厂与连续流工艺补充并归并优化全层级结构',
  })
  const addNodes = adjustDiff.items.filter(i => i.type === 'add-node')
  const optNodes = adjustDiff.items.filter(i => i.type === 'optimize-node')
  const addEdges = adjustDiff.items.filter(i => i.type === 'add-edge')
  const merges = optNodes.filter(i => i.kind === 'merge')
  const renames = optNodes.filter(i => i.kind === 'rename')

  // 9 node types covered in add-node
  const addTypes = new Set(addNodes.map(i => i.layerName))
  for (const label of allTypeLabels) {
    assert.ok(addTypes.has(label), `add-node 应覆盖节点类型：${label}`)
  }

  // Multiple merges & renames, together covering all 9 node types with zero node ID conflicts
  assert.ok(merges.length >= 3, `应生成至少 3 项合并建议，实际 ${merges.length}`)
  assert.ok(renames.length >= 4, `应生成至少 4 项优化建议，实际 ${renames.length}`)
  const optTypes = new Set(optNodes.map(i => i.layerName))
  for (const label of allTypeLabels) {
    assert.ok(optTypes.has(label), `optimize-node 应覆盖节点类型：${label}`)
  }
  const mergeTouchedIds = new Set(merges.flatMap(i => [String(i.sourceId), String(i.targetId)]))
  for (const rn of renames) {
    assert.equal(mergeTouchedIds.has(String(rn.targetId)), false, '优化节点不应与合并节点冲突')
  }

  // Cross-layer edges in both adjust and append modes (all genuinely new)
  const origEdgeKeys = new Set(bioModel.edges.map(e => JSON.stringify([String(e.from), String(e.to)])))
  assert.ok(addEdges.length >= 4, `adjust 模式应生成至少 4 条跨层关联，实际 ${addEdges.length}`)
  for (const edge of addEdges) {
    assert.equal(origEdgeKeys.has(JSON.stringify([String(edge.fromId), String(edge.toId)])), false, '新增关联应尚不存在于原图谱')
  }

  const appendDiff = await M.generateIncremental(bioModel, {
    major: '生物制造专业',
    scope: 'append',
    requirements: '补全跨层衔接',
  })
  assert.equal(appendDiff.counts.optimizeNode, 0)
  assert.ok(appendDiff.counts.addEdge >= 4, `append 模式应生成至少 4 条跨层关联，实际 ${appendDiff.counts.addEdge}`)

  // Applying all items rebuilds cleanly in MajorPanoramaRelations.buildGraph
  const applied = M.applyIncrementalDiff(bioModel, adjustDiff, adjustDiff.items.map(i => i.id))
  const graph = R.buildGraph(applied.nodes, applied.edges)
  assert.ok(graph.nodes.length > 0)
  assert.ok(applied.nodes.some(n => n.layer === 2 && n.isGroup && n.label === addNodes.find(i => i.slotKey === 'job-group').nodeName))
  assert.ok(applied.nodes.some(n => n.layer === 3 && n.label === addNodes.find(i => i.slotKey === 'goal').nodeName))
  assert.ok(applied.nodes.some(n => n.layer === 4 && n.label === addNodes.find(i => i.slotKey === 'requirement').nodeName))
  assert.ok(applied.nodes.some(n => n.layer === 6 && n.courseId && n.label === addNodes.find(i => i.slotKey === 'course-goal').nodeName))
  assert.ok(applied.nodes.some(n => n.layer === 7 && n.courseId && n.label === addNodes.find(i => i.slotKey === 'point').nodeName))

  // Respect majorEnabled: false across add-node, optimize-node, and add-edge
  const noMajorDiff = await M.generateIncremental(bioModel, {
    major: '生物制造专业',
    scope: 'adjust',
    majorEnabled: false,
    requirements: '仅调整产业与课程',
  })
  assert.equal(noMajorDiff.items.some(i => i.type !== 'add-edge' && (i.layer === 3 || i.layer === 4)), false)
  assert.equal(noMajorDiff.items.some(i => i.type === 'add-edge' && (i.fromLayer === 3 || i.fromLayer === 4 || i.toLayer === 3 || i.toLayer === 4)), false)
})

test('MajorPanoramaModel.filterModules 与 element.js 模块数据状态控制器支持三模块独立开关及持久化', () => {
  const ctx = loadPanoramaModules()
  const M = ctx.MajorPanoramaModel
  const bioModel = ctx.FutureLearningCenterData.panoramaModel

  const noInd = M.filterModules(bioModel, { industry: false, major: true, course: true })
  assert.equal(noInd.nodes.some(n => n.layer <= 2), false)
  assert.ok(noInd.nodes.some(n => n.layer === 3 || n.layer === 4))
  assert.ok(noInd.nodes.some(n => n.layer >= 5))

  const noMaj = M.filterModules(bioModel, { industry: true, major: false, course: true })
  assert.equal(noMaj.nodes.some(n => n.layer === 3 || n.layer === 4), false)
  assert.ok(noMaj.edges.some(e => {
    const fn = noMaj.nodes.find(n => n.id === e.from)
    const tn = noMaj.nodes.find(n => n.id === e.to)
    return fn?.layer === 2 && !fn.isGroup && tn?.layer === 5
  }), '仅关闭专业图谱时应物化岗位→课程直接关联边')

  const noCrs = M.filterModules(bioModel, { industry: true, major: true, course: false })
  assert.ok(noCrs.nodes.some(n => n.layer <= 2))
  assert.ok(noCrs.nodes.some(n => n.layer === 3 || n.layer === 4))
  assert.equal(noCrs.nodes.some(n => n.layer >= 5), false)

  const allOff = M.filterModules(bioModel, { industry: false, major: false, course: false })
  assert.equal(allOff.nodes.length, 0)
  assert.equal(allOff.edges.length, 0)

  // Verify Vue, static index.html, and CSS include the controller without demo wording
  const appVue = fs.readFileSync(path.join(rootDir, 'src/App.vue'), 'utf8')
  const indexHtml = fs.readFileSync(path.join(rootDir, 'index.html'), 'utf8')
  const talentCss = fs.readFileSync(path.join(rootDir, 'src/styles/20-talent.css'), 'utf8')
  const forbidden = /演示|Demo|demo|模拟数据|示例数据|测试数据/

  for (const src of [appVue, indexHtml]) {
    assert.match(src, /engine-module-data-card/)
    assert.match(src, /模块数据状态/)
    assert.match(src, /data-panorama-module-toggle/)
    assert.match(src, /setModuleDataState/)
  }
  assert.match(talentCss, /\.engine-module-data-card\s*\{/)
  assert.match(talentCss, /\.engine-module-toggle\.is-on\s+\.engine-module-switch\s*\{/)
  const cardSnippetVue = appVue.match(/class="engine-module-data-card"[\s\S]*?<\/div>\s*<div class="engine-graph-state-bar"/)?.[0] || ''
  const cardSnippetHtml = indexHtml.match(/class="engine-module-data-card"[\s\S]*?<\/div>`\s*:\s*''/)?.[0] || ''
  assert.doesNotMatch(cardSnippetVue, forbidden)
  assert.doesNotMatch(cardSnippetHtml, forbidden)

  // Test element.js getModuleDataState / setModuleDataState / event broadcast / reload persistence
  const elSrc = fs.readFileSync(path.join(rootDir, 'src/major-panorama/element.js'), 'utf8')
  const storage = new Map()
  const events = []
  const mountedOptions = []
  const ensured = []
  const setDataCalls = []
  let customElClass = null
  const makeNode = (tag = 'div') => ({
    tagName: tag.toUpperCase(),
    className: '',
    hidden: false,
    innerHTML: '',
    dataset: {},
    children: [],
    prepend(c) { this.children.unshift(c) },
    append(c) { this.children.push(c) },
    remove() {},
    contains() { return true },
    querySelector() { return makeNode('div') },
    querySelectorAll() { return [] },
    addEventListener() {},
    removeEventListener() {},
    setAttribute() {},
    removeAttribute() {},
    focus() {},
  })
  class FakeHTMLElement {
    constructor() { this.isConnected = true; this.dataset = {}; this.children = [] }
    prepend(c) { this.children.unshift(c) }
    append(c) { this.children.push(c) }
    contains() { return true }
    querySelector() { return null }
    querySelectorAll() { return [] }
    addEventListener() {}
    removeEventListener() {}
    dispatchEvent(ev) { events.push(ev) }
  }
  const elCtx = {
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
    customElements: { define: (_n, Cls) => { customElClass = Cls } },
    MajorGraphPresentation: { listen: () => () => {}, first: () => false, set() {}, enter() {} },
    KnowledgeDomainContext: { build: (_u, opts) => ({ scope: 'bio-mod', major: opts.majorName || '生物制造专业', ownCatalogue: false }) },
    FutureLearningCenterData: {
      panoramaModel: {
        nodes: [
          { id: 'c0', layer: 0, label: '链' },
          { id: 'j1', layer: 2, label: '岗' },
          { id: 'g1', layer: 3, label: '目标' },
          { id: 'r1', layer: 4, label: '要求' },
          { id: 'cr1', layer: 5, label: '课' },
        ],
        edges: [
          { from: 'j1', to: 'g1' },
          { from: 'g1', to: 'r1' },
          { from: 'r1', to: 'cr1' },
        ],
      },
    },
    MajorPanoramaModel: M,
    MajorPanoramaRelations: {
      mount: (_host, opts) => {
        mountedOptions.push(opts)
        let cur = { nodes: opts.nodes, edges: opts.edges }
        return {
          destroy() {},
          retheme() {},
          setMode() {},
          ensurePartVisible: key => ensured.push(key),
          getData: () => cur,
          setData: next => {
            cur = { nodes: next.nodes, edges: next.edges }
            setDataCalls.push(cur)
          },
        }
      },
    },
  }
  elCtx.globalThis = elCtx
  vm.createContext(elCtx)
  vm.runInContext(elSrc, elCtx, { filename: 'src/major-panorama/element.js' })

  const plain = v => JSON.parse(JSON.stringify(v))
  const el = new customElClass()
  el.connectedCallback()
  el.context = { catalogAvailable: true, industryEnabled: true, majorName: '生物制造专业', schoolName: '内蒙古大学' }
  assert.deepEqual(plain(el.getModuleDataState()), { industry: true, major: true, course: true })

  // 关闭产业图谱 -> 仅剔除 0..2，且确保产业模块可见以展示空态
  el.setModuleDataState({ industry: false, major: true, course: true }, 'industry')
  assert.deepEqual(plain(el.getModuleDataState()), { industry: false, major: true, course: true })
  assert.equal(ensured.at(-1), 'industry')
  assert.equal(setDataCalls.at(-1).nodes.some(n => n.layer <= 2), false)
  assert.deepEqual(plain(events.at(-1).detail.moduleState), { industry: false, major: true, course: true })
  assert.equal(storage.get('major-panorama:v1:bio-mod'), '{"modules":{"industry":false,"major":true,"course":true}}')

  // 三模块全关 -> 仍停留在 relations 视图（展示三模块空态）并持久化
  el.setModuleDataState({ industry: false, major: false, course: false }, 'course')
  assert.deepEqual(plain(el.getModuleDataState()), { industry: false, major: false, course: false })
  assert.equal(el.view, 'relations')
  assert.equal(setDataCalls.at(-1).nodes.length, 0)

  // 重新实例化 -> 持久化恢复三模块全空且直接进入 relations 视图
  const elReload = new customElClass()
  elReload.connectedCallback()
  elReload.context = { catalogAvailable: true, industryEnabled: true, majorName: '生物制造专业', schoolName: '内蒙古大学' }
  assert.equal(elReload.view, 'relations')
  assert.deepEqual(plain(elReload.getModuleDataState()), { industry: false, major: false, course: false })
})

test('MajorPanoramaRelations uses distinct dark-mode palette for 产业链 layer cards', () => {
  const jsSrc = fs.readFileSync(path.join(rootDir, 'src/major-panorama/relations.js'), 'utf8')
  const darkMatch = jsSrc.match(/dark:\s*\{([\s\S]*?)\n\s*\},\n\s*\}/)
  assert.ok(darkMatch, 'THS.dark block should exist')
  const darkBlock = darkMatch[1]

  for (const key of [
    'chainFill',
    'chainFillHi',
    'chainFillSel',
    'chainStroke',
    'chainStrokeHi',
    'chainStrokeSel',
    'chainText',
    'chainTextHi',
    'chainTextSel',
  ]) {
    assert.match(darkBlock, new RegExp(`\\b${key}:`), `THS.dark should define ${key}`)
  }

  const drawPillsMatch = jsSrc.match(/function drawPills\(\)\s*\{([\s\S]*?)\n    function drawTeach/)
  assert.ok(drawPillsMatch, 'drawPills function should exist')
  const drawPillsBody = drawPillsMatch[1]

  assert.match(drawPillsBody, /if \(li === 0 && TH\.dk\)/)
  assert.match(drawPillsBody, /TH\.chainFillSel/)
  assert.match(drawPillsBody, /TH\.chainFillHi/)
  assert.match(drawPillsBody, /TH\.chainFill/)
  assert.match(drawPillsBody, /TH\.chainStrokeSel/)
  assert.match(drawPillsBody, /TH\.chainStrokeHi/)
  assert.match(drawPillsBody, /TH\.chainStroke/)
  assert.match(drawPillsBody, /TH\.dk \? \(sel \? TH\.chainTextSel : e === 2 \? TH\.chainTextHi : TH\.chainText\) : '#fff'/)
})

test('专业全景图谱源码与导入模板不含演示身份措辞', async () => {
  const { createRequire } = await import('node:module')
  const req = createRequire(path.join(rootDir, 'package.json'))
  const XLSX = req('xlsx')
  const forbidden = /演示|Demo|demo|模拟数据|示例数据|测试数据/

  for (const rel of [
    'src/major-panorama/model.js',
    'src/major-panorama/relations.js',
    'src/major-panorama/element.js',
  ]) {
    const src = fs.readFileSync(path.join(rootDir, rel), 'utf8')
    assert.doesNotMatch(src, forbidden, `${rel} 不应包含演示身份措辞`)
  }
  const tplBook = XLSX.readFile(path.join(rootDir, 'src/major-panorama/专业全景图谱导入模板.xlsx'))
  for (const name of tplBook.SheetNames) {
    const text = XLSX.utils.sheet_to_csv(tplBook.Sheets[name])
    assert.doesNotMatch(text, forbidden, `模板工作表「${name}」不应包含演示身份措辞`)
  }
})
