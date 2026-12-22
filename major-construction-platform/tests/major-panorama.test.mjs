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

  // L6 objective add + custom rename
  const r6 = R.addNode(data, { layer: 6, courseId: r5.node.id, label: '自动化平台操作', unitName: '平台操作' })
  data = r6
  const u6 = R.updateNode(data, r6.node.id, { label: '掌握自动化实验平台操作' })
  data = u6
  assert.equal(u6.node.label, '掌握自动化实验平台操作')

  // L7 KP add
  const r7 = R.addNode(data, { layer: 7, courseId: r5.node.id, primaryObjectiveId: r6.node.id, label: '液体处理工作站标定' })
  data = r7
  assert.equal(r7.node.level, undefined)
  assert.ok(data.edges.some(e => e.from === r6.node.id && e.to === r7.node.id))

  // Ensure removed 「重要层级」 field does not reappear in editor markup
  const relSrc = fs.readFileSync(path.join(rootDir, 'src/major-panorama/relations.js'), 'utf8')
  assert.doesNotMatch(relSrc, /重要层级|name="level"/)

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
