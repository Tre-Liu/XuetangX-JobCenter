import test from 'node:test'
import assert from 'node:assert/strict'
import '../src/talent-plan/data.js'
import '../src/knowledge-domain/context.js'
import '../src/ability-dimension/model.js'
const model = globalThis.AbilityDimensionModel
const levels = ['核心能力','支撑能力','专项技能','操作要点','评价标准']
test('导入合并共享路径，保留同名异父节点和提前结束的分支', () => {
  assert.ok(model)
  const tree = model.fromSheet([levels,['识图','核对','标注'],['识图','核对','定位'],['建模','核对'],['建模'],['识图','核对','标注']])
  assert.deepEqual(model.paths(tree), [['识图','核对','标注'],['识图','核对','定位'],['建模','核对']])
  assert.equal(model.stats(tree).nodes,6)
})
test('导入逐行报告跨层、越界、错表头和空内容', () => {
  assert.ok(model)
  for (const row of [['A','','C'],['','B'],['A','B','C','D','E','F']]) {
    assert.throws(() => model.fromSheet([levels,[],row]), /第 3 行/)
  }
  assert.throws(() => model.fromSheet([['名称'],['A']]), /表头/)
  assert.throws(() => model.fromSheet([levels]), /至少/)
})
test('本地专业资料生成可分支的五层草稿，其他学校和专业不串用', () => {
  assert.ok(model)
  const ctx = model.context(new URL('file:///workspace/index.html'))
  const graph = model.localTree(ctx)
  assert.ok(graph.length >= 3)
  assert.equal(model.stats(graph).depth,5)
  assert.ok(model.paths(graph).some(p=>p.includes('BIM模型创建与校核')))
  for (const query of ['?majorName=护理','?schoolId=another','?workspaceId=another','?majorId=another']) {
    const other = model.context(new URL('file:///workspace/index.html'+query))
    assert.equal(model.localTree(other).length,0)
    assert.notEqual(ctx.scope,other.scope)
  }
})

test('AI 服务校验各层路径，拒绝不完整或越界的模型结果', async () => {
  const {handleAbilityDimensionRequest} = await import('../src/server/ability-dimension.js')
  const request = () => new Request('http://localhost/api/ability-dimension',{method:'POST',body:JSON.stringify({major:'护理',focus:'关注安全',skills:[],courses:[]})})
  const env = {OPENAI_API_KEY:'unit-test'}
  const provider = result => async (_url, config) => {
    assert.match(JSON.parse(config.body).input,/护理/)
    return Response.json({output:[{type:'message',content:[{type:'output_text',text:JSON.stringify({paths:result})}]}]})
  }
  const paths = [['临床护理','病情观察'],['临床护理','护理操作']]
  const response = await handleAbilityDimensionRequest(request(),env,provider(paths))
  assert.equal(response.status,200)
  assert.deepEqual((await response.json()).paths,paths)
  for (const rows of [[],[['A','','B']],[['1','2','3','4','5','6']]]) {
    assert.equal((await handleAbilityDimensionRequest(request(),env,provider(rows))).status,502)
  }
  assert.equal((await handleAbilityDimensionRequest(request(),{})).status,503)
})

test('本机中文模型可用时按编制重点生成，结束后释放会话', async () => {
  const options = []
  let destroyed = false
  const runtime = {
    availability: async config => {options.push(config); return 'available'},
    create: async config => {
      options.push(config)
      return {
        prompt: async (input, settings) => {
          assert.equal(JSON.parse(input).focus,'重点覆盖临床沟通')
          assert.equal(settings.responseConstraint.properties.paths.type,'array')
          return JSON.stringify({paths:[['临床沟通','沟通记录']]})
        },
        destroy() {destroyed = true},
      }
    },
  }
  assert.ok(model.browserAvailable)
  assert.equal(await model.browserAvailable(runtime),true)
  assert.equal(await model.browserAvailable({availability:async()=>'downloadable'}),false)
  const tree = await model.browserTree(runtime,{major:'护理',focus:'重点覆盖临床沟通',courses:[],skills:[]},new AbortController().signal)
  assert.deepEqual(model.paths(tree),[['临床沟通','沟通记录']])
  assert.deepEqual(options[0].expectedOutputs,options[1].expectedOutputs)
  assert.ok(destroyed)
})

test('复用课程能力图谱可读取课程体系 AI 课并按所选课程组合能力维度图谱', () => {
  const bioCtx = model.context(new URL('file:///workspace/index.html'), { majorName: '生物制造专业', schoolName: '内蒙古大学' })
  const bioCourses = model.aiCourses(bioCtx)
  assert.equal(bioCourses.length, 12)
  assert.ok(bioCourses.every(c => c.id && c.name && c.coreAbilities.length > 0 && c.supportingAbilities.length > 0))
  const bioComposed = model.composeFromAiCourses(bioCtx, ['2315250250', '2315260800'])
  assert.equal(bioComposed.courses.length, 2)
  assert.deepEqual(bioComposed.tree.map(node => node.name), ['分子表征与工业菌种创制', '基因工程与重组表达构建'])
  assert.ok(bioComposed.stats.depth >= 5)

  const consCtx = model.context(new URL('file:///workspace/index.html'))
  const consCourses = model.aiCourses(consCtx)
  assert.equal(consCourses.length, 15)
  const consComposed = model.composeFromAiCourses(consCtx, ['B261306', 'B261307'])
  assert.equal(consComposed.courses.length, 2)
  assert.deepEqual(consComposed.tree.map(node => node.name), ['数字建模与设计协同', '现场感知与智能测量'])

  assert.throws(() => model.composeFromAiCourses(bioCtx, []), /至少选择/)
  const otherCtx = model.context(new URL('file:///workspace/index.html?majorName=护理'))
  assert.equal(model.aiCourses(otherCtx).length, 0)
})

test('能力图谱 AI智能创建点击开始生成后直接落盘并渲染，不再停留在弹窗内二次预览确认', async () => {
  const { readFileSync } = await import('node:fs')
  const source = readFileSync(new URL('../src/ability-dimension/element.js', import.meta.url), 'utf8')
  const createAiBlock = source.slice(source.indexOf("if (mode === 'ai')"), source.indexOf("if (mode === 'reuse')"))
  const generateBlock = source.slice(source.indexOf('async generate('), source.indexOf('template(tree = [])'))
  const localBlock = source.slice(source.indexOf("case 'local':"), source.indexOf("case 'download-tpl':"))
  assert.match(createAiBlock, /上传附件/)
  assert.match(createAiBlock, /name="materials"/)
  assert.match(createAiBlock, /补充要求/)
  assert.match(createAiBlock, /name="focus"/)
  assert.doesNotMatch(createAiBlock, /参考数据|平台已有，可多选|class="srcs"|class="chips"|data-ad="ai-chip"|ad-ai-reuse-bar/)
  assert.match(generateBlock, /this\.applyGenerated\(/)
  assert.doesNotMatch(generateBlock, /this\.preview\(/)
  assert.match(localBlock, /this\.applyGenerated\(/)
  assert.doesNotMatch(localBlock, /this\.preview\(/)
})

test('能力图谱顶栏、实体节点与详情编辑卡片均不包含课程字段与下级深度统计', async () => {
  const { readFileSync } = await import('node:fs')
  const vm = await import('node:vm')
  const presentationSource = readFileSync(new URL('../src/app/graph-presentation.js', import.meta.url), 'utf8')
  const modelSource = readFileSync(new URL('../src/ability-dimension/model.js', import.meta.url), 'utf8')
  const honeycombSource = readFileSync(new URL('../src/ability-dimension/honeycomb.js', import.meta.url), 'utf8')
  const elementSource = readFileSync(new URL('../src/ability-dimension/element.js', import.meta.url), 'utf8')

  let Element
  const env = vm.createContext({
    HTMLElement: class { localName = 'ability-dimension-graph'; dataset = {}; clientWidth = 1280; clientHeight = 760; contains() { return true } },
    AbortController,
    customElements: { get() {}, define(_tag, ctor) { Element = ctor } },
    localStorage: { getItem() { return null }, setItem() {}, removeItem() {} },
    matchMedia: () => ({ matches: false, addEventListener() {}, removeEventListener() {} }),
    addEventListener() {}, removeEventListener() {},
    cancelAnimationFrame() {}, requestAnimationFrame() { return 0 },
  })
  vm.runInContext(presentationSource, env)
  vm.runInContext(modelSource, env)
  vm.runInContext(honeycombSource, env)
  vm.runInContext(elementSource, env)

  const panel = new Element()
  panel.input = { major: '生物制造专业', scope: '内蒙古大学::生物制造专业', skills: [], courses: ['生物制造质量控制'] }
  panel.graph = [
    {
      name: '核心能力甲',
      description: '核心描述',
      course: '生物制造质量控制',
      children: [
        {
          name: '纯化合规调研',
          description: '能力点描述',
          course: '生物制造质量控制',
          children: [{ name: '下级能力A', description: '子描述', course: '发酵工程', children: [] }],
        },
      ],
    },
  ]
  panel.level = 4
  panel.zoom = null
  panel.history = []
  panel.emitDataState = () => {}
  panel.bindSearchEvents = () => {}
  panel.bindTouchCanvas = () => {}
  panel.bindHoneyStage = () => {}
  panel.querySelector = () => null

  panel.render()
  assert.match(panel.innerHTML, /1 项核心能力 · 1 个能力点/)
  assert.doesNotMatch(panel.innerHTML, /下级 \d+ 项 · 最深 \d+ 级/)
  assert.doesNotMatch(panel.innerHTML, /全部课程/)
  assert.doesNotMatch(panel.innerHTML, /生物制造质量/)

  panel.selected = [0, 0]
  panel.showDetail = true
  const detailHtml = panel.detailPanel()
  assert.doesNotMatch(detailHtml, /所属课程|涉及课程|生物制造质量控制/)

  panel.edit = true
  panel.editDraft = { path: [0, 0], add: false, confirmDelete: false }
  const editHtml = panel.editCardPanel()
  assert.doesNotMatch(editHtml, /所属课程|name="course"/)

  panel.branchPath = [0, 0]
  const branch = panel.buildTreeSvg(false)
  assert.ok(branch)
  assert.doesNotMatch(branch.svg, /所属课程|生物制造质量控制|发酵工程/)
})

test('点击带下级的能力点从节点侧边贴合弹出层级并联动居中，查看普通详情保持相机原地不动', async () => {
  const { readFileSync } = await import('node:fs')
  const vm = await import('node:vm')
  const presentationSource = readFileSync(new URL('../src/app/graph-presentation.js', import.meta.url), 'utf8')
  const modelSource = readFileSync(new URL('../src/ability-dimension/model.js', import.meta.url), 'utf8')
  const honeycombSource = readFileSync(new URL('../src/ability-dimension/honeycomb.js', import.meta.url), 'utf8')
  const elementSource = readFileSync(new URL('../src/ability-dimension/element.js', import.meta.url), 'utf8')

  let Element
  const env = vm.createContext({
    HTMLElement: class { localName = 'ability-dimension-graph'; dataset = {}; clientWidth = 1280; clientHeight = 760; contains() { return true } },
    AbortController,
    customElements: { get() {}, define(_tag, ctor) { Element = ctor } },
    localStorage: { getItem() { return null }, setItem() {}, removeItem() {} },
    matchMedia: () => ({ matches: false, addEventListener() {}, removeEventListener() {} }),
    addEventListener() {}, removeEventListener() {},
    cancelAnimationFrame() {}, requestAnimationFrame() { return 0 },
  })
  vm.runInContext(presentationSource, env)
  vm.runInContext(modelSource, env)
  vm.runInContext(honeycombSource, env)
  vm.runInContext(elementSource, env)

  const panel = new Element()
  panel.input = { major: '生物制造专业', scope: '内蒙古大学::生物制造专业', skills: [], courses: [] }
  panel.graph = [
    {
      name: '核心能力甲',
      description: '核心描述',
      children: [
        {
          name: '能力点一',
          description: '能力点描述',
          children: [{ name: '二级能力一', description: '', children: [] }],
        },
      ],
    },
  ]
  panel.level = 4
  panel.history = []
  panel.cam = { k: 0.85, tx: 512, ty: 340 }
  panel.fitted = false
  panel.zoom = 0.85
  panel.honey = env.AbilityHoneycomb.honeyLayout(panel.graph, 48)

  const makeClassList = () => {
    const set = new Set()
    return {
      add: (...cs) => cs.forEach(c => set.add(c)),
      remove: (...cs) => cs.forEach(c => set.delete(c)),
      toggle: (c, force) => {
        const next = force === undefined ? !set.has(c) : Boolean(force)
        if (next) set.add(c)
        else set.delete(c)
      },
      contains: c => set.has(c),
    }
  }
  const fakeSvg = { classList: makeClassList(), querySelectorAll: () => [] }
  const fakeCam = { style: {} }
  const fakeTree = { dataset: {}, classList: makeClassList(), innerHTML: '', getBoundingClientRect: () => ({ width: 500, height: 300 }) }
  const fakePop = {
    style: {},
    offsetWidth: 310,
    offsetHeight: 220,
    isConnected: true,
    classList: makeClassList(),
    innerHTML: '',
  }
  const fakeStage = { clientWidth: 1200, clientHeight: 720, getBoundingClientRect: () => ({ left: 0, top: 0, width: 1200, height: 720 }) }
  panel.querySelector = sel => {
    if (sel === 'svg.cx-svg') return fakeSvg
    if (sel === 'svg.cx-svg:not(.wheel) g.cam') return fakeCam
    if (sel === 'svg.cx-svg:not(.wheel) g.cx-tree') return fakeTree
    if (sel === '.cx-pop') return fakePop
    if (sel === '.cx-stage') return fakeStage
    return null
  }
  let renderCalls = 0
  panel.render = () => { renderCalls++ }

  // 1. 点击带下级的能力点：原地更新 SVG 侧展层，面板紧贴节点右侧，并平滑移动画布中心以框选节点与侧展树
  const ptTarget = { dataset: { ad: 'node', path: '0.0' }, closest: sel => (sel === '[data-ad]' ? ptTarget : null) }
  panel.onClick({ target: ptTarget, detail: 1 })
  assert.equal(renderCalls, 0)
  assert.ok(panel.treeData)
  const anchorItem = panel.honey.items.find(it => it.key === '0.0')
  assert.ok(panel.treeData.panel.x > anchorItem.x)
  assert.match(fakeTree.innerHTML, /class="tpanel"/)
  assert.match(fakeTree.innerHTML, /class="cx-tree-pop"/)
  assert.ok(fakeTree.classList.contains('in'))
  assert.ok(fakeSvg.classList.contains('tree-on'))
  assert.notDeepEqual({ ...panel.cam }, { k: 0.85, tx: 512, ty: 340 })
  assert.match(fakeCam.style.transition || '', /transform/)

  // 2. 点击侧展面板内节点查看详情弹窗：原地弹出卡片，不触发整屏重绘且相机不跳动
  const camAfterOpen = { ...panel.cam }
  const treeNodeTarget = { dataset: { ad: 'tree-node', path: '0.0.0' }, closest: sel => (sel === '[data-ad]' ? treeNodeTarget : null) }
  panel.onClick({ target: treeNodeTarget, detail: 1 })
  assert.equal(renderCalls, 0)
  assert.deepEqual({ ...panel.cam }, camAfterOpen)
  assert.ok(fakePop.classList.contains('on'))
  assert.match(fakePop.style.transformOrigin || '', /px .*px/)

  // 3. 收起侧展面板：清空侧展层并平滑恢复总览视角
  const closeTarget = { dataset: { ad: 'close-branch' }, closest: sel => (sel === '[data-ad]' ? closeTarget : null) }
  panel.onClick({ target: closeTarget, detail: 1 })
  assert.equal(renderCalls, 0)
  assert.equal(panel.treeData, null)
  assert.equal(fakeTree.innerHTML, '')
  assert.equal(fakeSvg.classList.contains('tree-on'), false)
  assert.notDeepEqual({ ...panel.cam }, camAfterOpen)

  // 4. 总览态下点击核心能力查看详情：原地展示卡片且相机保持不动
  const camOverview = { ...panel.cam }
  const coreTarget = { dataset: { ad: 'node', path: '0' }, closest: sel => (sel === '[data-ad]' ? coreTarget : null) }
  panel.onClick({ target: coreTarget, detail: 1 })
  assert.equal(renderCalls, 0)
  assert.deepEqual({ ...panel.cam }, camOverview)
  assert.ok(fakePop.classList.contains('on'))
})

test('能力图谱在蜂巢与轮盘间来回切换时，切回蜂巢重新触发入场切换动画', async () => {
  const { readFileSync } = await import('node:fs')
  const vm = await import('node:vm')
  const presentationSource = readFileSync(new URL('../src/app/graph-presentation.js', import.meta.url), 'utf8')
  const modelSource = readFileSync(new URL('../src/ability-dimension/model.js', import.meta.url), 'utf8')
  const honeycombSource = readFileSync(new URL('../src/ability-dimension/honeycomb.js', import.meta.url), 'utf8')
  const elementSource = readFileSync(new URL('../src/ability-dimension/element.js', import.meta.url), 'utf8')
  const presentationCss = readFileSync(new URL('../src/app/graph-presentation.css', import.meta.url), 'utf8')

  let Element
  const env = vm.createContext({
    HTMLElement: class { localName = 'ability-dimension-graph'; dataset = {}; clientWidth = 1280; clientHeight = 760; contains() { return true } },
    AbortController,
    customElements: { get() {}, define(_tag, ctor) { Element = ctor } },
    localStorage: { getItem() { return null }, setItem() {}, removeItem() {} },
    matchMedia: () => ({ matches: false, addEventListener() {}, removeEventListener() {} }),
    addEventListener() {}, removeEventListener() {},
    cancelAnimationFrame() {}, requestAnimationFrame() { return 0 },
  })
  vm.runInContext(presentationSource, env)
  vm.runInContext(modelSource, env)
  vm.runInContext(honeycombSource, env)
  vm.runInContext(elementSource, env)

  const panel = new Element()
  panel.input = { major: '生物制造专业', scope: '内蒙古大学::生物制造专业', skills: [], courses: [] }
  panel.graph = [
    { name: '核心能力甲', description: '', course: '', children: [{ name: '能力点一', description: '', course: '', children: [] }] },
    { name: '核心能力乙', description: '', course: '', children: [{ name: '能力点二', description: '', course: '', children: [] }] },
  ]
  panel.level = 4
  panel.zoom = null
  panel.history = []
  panel.emitDataState = () => {}
  panel.bindSearchEvents = () => {}
  panel.resizeCanvas = () => {}
  panel.bindTouchCanvas = () => {}
  panel.fitWheel = () => {}
  panel.bindWheelStage = () => {}
  const wheelAnimCalls = []
  panel.animateWheel = (prev, duration) => { wheelAnimCalls.push({ count: prev.size, duration }) }

  let honeycombAttrs = new Map()
  const makeNode = (attrs = new Map()) => ({
    offsetWidth: 100,
    setAttribute(k, v) { attrs.set(k, v) },
    removeAttribute(k) { attrs.delete(k) },
    getAttribute(k) { return attrs.get(k) ?? null },
    addEventListener() {},
    focus() {},
  })
  panel.querySelector = selector => {
    if (selector === '.ad-honeycomb') return makeNode(honeycombAttrs)
    if (selector === '.ad-scroll' || selector === '.ad-stage' || selector === '.ad-wheel-stage') return makeNode()
    return null
  }
  const renderAndRead = options => {
    honeycombAttrs = new Map()
    panel.render(options)
    return honeycombAttrs.get('data-graph-enter')
  }

  // 1. 首次进入蜂巢播放入场动画
  assert.equal(renderAndRead({ fresh: false }), '')
  assert.match(panel.innerHTML, /--ad-enter-delay:40ms/)
  assert.match(panel.innerHTML, /--ad-enter-delay:110ms/)

  // 2. 同视图重绘不重复触发蜂巢入场动画
  assert.equal(renderAndRead(), undefined)

  const clickAction = ad => {
    const btn = { dataset: { ad }, closest: sel => (sel === '[data-ad]' ? btn : null) }
    panel.onClick({ target: btn, detail: 1 })
  }

  // 3. 切到轮盘：记录 wheel 视图并播放轮盘展开动画
  clickAction('wheel')
  assert.equal(panel.view, 'wheel')
  assert.equal(wheelAnimCalls.length, 1)
  assert.equal(wheelAnimCalls[0].duration, 900)

  // 4. 再切回蜂巢：重新标记 data-graph-enter 触发蜂巢切换动画
  honeycombAttrs = new Map()
  clickAction('honeycomb')
  assert.equal(panel.view, 'honeycomb')
  assert.equal(honeycombAttrs.get('data-graph-enter'), '')

  // 5. CSS 关键帧保持居中偏移并使用 backwards 避免覆盖悬停/暗化透明度
  assert.match(presentationCss, /@keyframes engine-graph-bloom[\s\S]*translate\(-50%,-50%\) scale\(/)
  assert.match(presentationCss, /\.ad-honeycomb\[data-graph-enter\] \.ad-cell[\s\S]*backwards/)
})

test('能力轮盘中心预览仅显示下级数量数据，不拼接所属课程标记', async () => {
  const { readFileSync } = await import('node:fs')
  const vm = await import('node:vm')
  const presentationSource = readFileSync(new URL('../src/app/graph-presentation.js', import.meta.url), 'utf8')
  const modelSource = readFileSync(new URL('../src/ability-dimension/model.js', import.meta.url), 'utf8')
  const honeycombSource = readFileSync(new URL('../src/ability-dimension/honeycomb.js', import.meta.url), 'utf8')
  const elementSource = readFileSync(new URL('../src/ability-dimension/element.js', import.meta.url), 'utf8')

  let Element
  const env = vm.createContext({
    HTMLElement: class { localName = 'ability-dimension-graph'; dataset = {}; clientWidth = 1280; clientHeight = 760 },
    AbortController,
    customElements: { get() {}, define(_tag, ctor) { Element = ctor } },
    localStorage: { getItem() { return null }, setItem() {}, removeItem() {} },
    matchMedia: () => ({ matches: false, addEventListener() {}, removeEventListener() {} }),
    addEventListener() {}, removeEventListener() {},
    cancelAnimationFrame() {}, requestAnimationFrame() { return 0 },
  })
  vm.runInContext(presentationSource, env)
  vm.runInContext(modelSource, env)
  vm.runInContext(honeycombSource, env)
  vm.runInContext(elementSource, env)

  const panel = new Element()
  panel.graph = [
    {
      name: '零废弃发酵资源化与碳足迹核算',
      description: '',
      course: '发酵工程与绿色制造技术',
      children: [
        { name: '子能力一', description: '', course: '发酵工程与绿色制造技术', children: [] },
        { name: '子能力二', description: '', course: '', children: [] },
      ],
    },
  ]
  panel.filtered = { courses: new Map([['0', '发酵工程与绿色制造技术'], ['0.0', '发酵工程与绿色制造技术']]) }
  panel.wheelFocus = []

  const branchHub = panel.hubLabel([0])
  assert.match(branchHub, />下级 2 项</)
  assert.doesNotMatch(branchHub, /发酵工程/)
  assert.doesNotMatch(branchHub, /·/)

  const leafHub = panel.hubLabel([0, 0])
  assert.match(leafHub, />没有下级</)
  assert.doesNotMatch(leafHub, /发酵工程/)
  assert.doesNotMatch(leafHub, /·/)
})

test('能力分支图谱支持多层级一对多形态并渲染分叉连线与多子节点角标', async () => {
  const { readFileSync } = await import('node:fs')
  const vm = await import('node:vm')
  const bioCurriculumSource = readFileSync(new URL('../src/knowledge-domain/bio-curriculum.js', import.meta.url), 'utf8')
  const contextSource = readFileSync(new URL('../src/knowledge-domain/context.js', import.meta.url), 'utf8')
  const modelSource = readFileSync(new URL('../src/ability-dimension/model.js', import.meta.url), 'utf8')
  const honeycombSource = readFileSync(new URL('../src/ability-dimension/honeycomb.js', import.meta.url), 'utf8')
  const elementSource = readFileSync(new URL('../src/ability-dimension/element.js', import.meta.url), 'utf8')

  let Element
  const env = vm.createContext({
    HTMLElement: class { localName = 'ability-dimension-graph'; dataset = {}; clientWidth = 1280; clientHeight = 760 },
    AbortController,
    customElements: { get() {}, define(_tag, ctor) { Element = ctor } },
    localStorage: { getItem() { return null }, setItem() {}, removeItem() {} },
    matchMedia: () => ({ matches: false, addEventListener() {}, removeEventListener() {} }),
    addEventListener() {}, removeEventListener() {},
    cancelAnimationFrame() {}, requestAnimationFrame() { return 0 },
  })
  vm.runInContext(bioCurriculumSource, env)
  vm.runInContext(contextSource, env)
  vm.runInContext(modelSource, env)
  vm.runInContext(honeycombSource, env)
  vm.runInContext(elementSource, env)

  const bioCtx = env.AbilityDimensionModel.context(new URL('file:///workspace/index.html'), {
    majorName: '生物制造专业',
    schoolName: '内蒙古大学',
  })
  const composed = env.AbilityDimensionModel.composeFromAiCourses(bioCtx, ['2315250270', '2315250250', '2315260800'])
  const microPoint = composed.tree[0].children.find(item => item.name === '特色工业微生物分离鉴定')
  assert.ok(microPoint)
  assert.equal(microPoint.children[0].children.length, 2)
  assert.equal(microPoint.children[0].children[0].children.length, 2)
  assert.equal(microPoint.children[0].children[0].children[0].children[0].children.length, 2)
  assert.equal(microPoint.children[1].children[0].children[0].children.length, 2)

  const panel = new Element()
  panel.input = bioCtx
  panel.graph = composed.tree
  panel.filtered = env.AbilityDimensionModel.courseScope(panel.graph, '')
  panel.map = {
    width: 1000,
    height: 800,
    cells: [{ x: 240, y: 360, add: false, item: { path: [0, 0], item: microPoint } }],
  }
  panel.branchPath = [0, 0]
  const html = panel.drawBranch(false)
  assert.match(html, /class="is-fork"/)
  assert.match(html, /class="ad-branch-junction"/)
  assert.match(html, /class="ad-branch-node-count is-multi">2<\/span>/)
})

test('能力图谱顶栏搜索仅按能力名称跨层级检索定位，不含课程字段', async () => {
  const { readFileSync } = await import('node:fs')
  const vm = await import('node:vm')
  const presentationSource = readFileSync(new URL('../src/app/graph-presentation.js', import.meta.url), 'utf8')
  const modelSource = readFileSync(new URL('../src/ability-dimension/model.js', import.meta.url), 'utf8')
  const honeycombSource = readFileSync(new URL('../src/ability-dimension/honeycomb.js', import.meta.url), 'utf8')
  const elementSource = readFileSync(new URL('../src/ability-dimension/element.js', import.meta.url), 'utf8')

  let Element
  const env = vm.createContext({
    HTMLElement: class { localName = 'ability-dimension-graph'; dataset = {}; clientWidth = 1280; clientHeight = 760; contains() { return true } },
    AbortController,
    customElements: { get() {}, define(_tag, ctor) { Element = ctor } },
    localStorage: { getItem() { return null }, setItem() {}, removeItem() {} },
    matchMedia: () => ({ matches: false, addEventListener() {}, removeEventListener() {} }),
    addEventListener() {}, removeEventListener() {},
    cancelAnimationFrame() {}, requestAnimationFrame() { return 0 },
  })
  vm.runInContext(presentationSource, env)
  vm.runInContext(modelSource, env)
  vm.runInContext(honeycombSource, env)
  vm.runInContext(elementSource, env)

  const makeClassList = () => {
    const set = new Set()
    return {
      add: (...cs) => cs.forEach(c => set.add(c)),
      remove: (...cs) => cs.forEach(c => set.delete(c)),
      toggle: (c, force) => {
        const next = force === undefined ? !set.has(c) : Boolean(force)
        if (next) set.add(c)
        else set.delete(c)
      },
      contains: c => set.has(c),
    }
  }

  const panel = new Element()
  panel.input = { major: '生物制造专业', scope: '内蒙古大学::生物制造专业', skills: [], courses: ['发酵工程', '生物化学'] }
  panel.graph = [
    {
      name: '高密度发酵工艺优化',
      description: '核心描述',
      course: '发酵工程',
      children: [
        {
          name: '补料分批调控',
          description: '能力点描述',
          course: '生物化学',
          children: [
            { name: '溶氧PID参数整定', description: '二级能力描述', course: '过程控制导论', children: [] },
          ],
        },
      ],
    },
    {
      name: '蛋白分离纯化',
      description: '不含关键词',
      course: '特种课程名称',
      children: [
        { name: '层析柱装填', description: '', course: '特种课程名称', children: [] },
      ],
    },
  ]
  panel.level = 1
  panel.zoom = null
  panel.history = []
  panel.emitDataState = () => {}
  panel.bindTouchCanvas = () => {}
  panel.bindHoneyStage = () => {}
  panel.bindWheelStage = () => {}
  panel.fitWheel = () => {}
  panel.animateWheel = () => {}

  const fakeMenu = { hidden: true, innerHTML: '' }
  const fakeInput = { value: '', addEventListener() {} }
  const fakeClear = { hidden: true }
  const fakeCombo = { setAttribute() {} }
  const fakeSvg = { classList: makeClassList(), querySelectorAll: () => [] }
  const fakeCam = { style: {} }
  const fakeTree = { dataset: {}, classList: makeClassList(), innerHTML: '', getBoundingClientRect: () => ({ width: 500, height: 300 }) }
  const fakePop = { style: {}, offsetWidth: 310, offsetHeight: 220, isConnected: true, classList: makeClassList(), innerHTML: '' }
  const fakeStage = { clientWidth: 1200, clientHeight: 720, getBoundingClientRect: () => ({ left: 0, top: 0, width: 1200, height: 720 }) }

  panel.querySelector = sel => {
    if (sel === '.ad-search-menu') return fakeMenu
    if (sel === '.ad-search-input') return fakeInput
    if (sel === '.ad-search-clear') return fakeClear
    if (sel === '.ad-search') return fakeCombo
    if (sel === 'svg.cx-svg') return fakeSvg
    if (sel === 'svg.cx-svg:not(.wheel) g.cam') return fakeCam
    if (sel === 'svg.cx-svg:not(.wheel) g.cx-tree') return fakeTree
    if (sel === '.cx-pop') return fakePop
    if (sel === '.cx-stage') return fakeStage
    return null
  }

  // 1. 建设端有数据时渲染搜索框，无课程文案
  panel.render()
  assert.match(panel.innerHTML, /class="ad-search"/)
  assert.match(panel.innerHTML, /placeholder="搜索能力名称\.\.\."/)
  assert.doesNotMatch(panel.innerHTML, /按课程|所属课程|课程筛选/)

  // 2. 只读成果页同样渲染搜索框，且允许搜索与清空
  panel.dataset.presentation = 'results'
  panel.render()
  assert.match(panel.innerHTML, /class="ad-search"/)
  delete panel.dataset.presentation

  // 3. 空查询仅列出核心能力（不含课程）
  const emptyList = panel.searchItems('')
  assert.deepEqual(emptyList.map(x => x.label), ['高密度发酵工艺优化', '蛋白分离纯化'])
  assert.ok(emptyList.every(x => x.tag === '核心能力'))

  // 4. 严格按能力名称匹配，忽略 node.course 和 input.courses
  assert.equal(panel.searchItems('特种课程名称').length, 0)
  assert.equal(panel.searchItems('生物化学').length, 0)
  const subMatches = panel.searchItems('PID')
  assert.equal(subMatches.length, 1)
  assert.equal(subMatches[0].label, '溶氧PID参数整定')
  assert.equal(subMatches[0].tag, '2 级能力')
  assert.equal(subMatches[0].meta, '高密度发酵工艺优化 › 补料分批调控')

  // 5. 无结果提示不含“课程”
  panel.searchQuery = '不存在的能力'
  panel.searchOpen = true
  panel.renderSearchMenu()
  assert.equal(fakeMenu.hidden, false)
  assert.match(fakeMenu.innerHTML, /未找到匹配的能力/)
  assert.doesNotMatch(fakeMenu.innerHTML, /课程/)

  // 6. 蜂巢视图选中深层能力：自动展开所属分支、高亮匹配路径并弹出详情卡
  panel.pickSearchItem(subMatches[0])
  assert.equal(panel.searchQuery, '溶氧PID参数整定')
  assert.deepEqual([...panel.searchMatchPath], [0, 0, 0])
  assert.deepEqual([...panel.branchPath], [0, 0])
  assert.ok(fakeSvg.classList.contains('cf'))
  assert.ok(panel.showDetail)
  assert.ok(fakePop.classList.contains('on'))
  assert.match(fakeTree.innerHTML, /match/)

  // 7. 清空搜索恢复总览态并移除 .cf 高亮态
  panel.clearSearch()
  assert.equal(panel.searchQuery, '')
  assert.equal(panel.searchMatchPath, null)
  assert.equal(fakeSvg.classList.contains('cf'), false)
  assert.equal(panel.branchPath, null)

  // 8. 轮盘视图选中深层能力：自动展开对应层级并弹出详情卡
  panel.view = 'wheel'
  panel.level = 1
  panel.wheelFocus = []
  panel.pickSearchItem(subMatches[0])
  assert.equal(panel.level, 2)
  assert.match(panel.innerHTML, /class="cx-svg wheel lv ad-wheel cf"/)
  assert.match(panel.innerHTML, /match/)

  // 9. 空图谱不渲染顶栏搜索框
  panel.graph = []
  panel.view = 'honeycomb'
  panel.render()
  assert.doesNotMatch(panel.innerHTML, /class="ad-search"/)
})
