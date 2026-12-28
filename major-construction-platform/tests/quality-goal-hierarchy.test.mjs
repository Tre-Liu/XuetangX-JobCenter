import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import XLSX from 'xlsx'
import '../src/quality-goal/model.js'
import '../src/quality-goal/practices.js'

const model = globalThis.QualityGoalModel
const point = (name,children) => ({name,description:'观察 '+name,...(children ? {children} : {})})
const target = points => ({name:'安全责任',description:'安全交底',points})
const makeBook = (relationRows, infoRows, hubRows) => {
  const book = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(book, XLSX.utils.aoa_to_sheet(relationRows), '素质关系')
  if (infoRows !== undefined) XLSX.utils.book_append_sheet(book, XLSX.utils.aoa_to_sheet(infoRows), '素质信息')
  if (hubRows !== undefined) XLSX.utils.book_append_sheet(book, XLSX.utils.aoa_to_sheet(hubRows), '总目标与价值底座')
  return book
}
const relHeader = ['素质名称*','上级素质']
const infoHeader = ['素质名称*','素质描述']
const hubHeader = ['顶檐主标题（总目标）*','顶檐副标题','底部价值底座*']

test('六级层次节点在三表工作簿往返中保留内容与顺序，不包含来源和上级路径列',()=>{
  const goals = [target([
    point('交底',[point('核对',[point('复验',[point('点位',[point('现场',[point('签认')])])])])]),
    point('验收',[point('签收')]),
  ])]
  const hub = {title:'立德树人',subtitle:'智能建造专业 · 素质目标体系',foundation:'以社会主义核心价值观为引领'}
  const exported = model.workbook(XLSX,goals,hub)
  assert.deepEqual(exported.SheetNames,['素质关系','素质信息','总目标与价值底座'])
  assert.deepEqual(XLSX.utils.sheet_to_json(exported.Sheets['素质关系'],{header:1})[1],relHeader)
  assert.deepEqual(XLSX.utils.sheet_to_json(exported.Sheets['素质信息'],{header:1})[1],infoHeader)
  assert.deepEqual(XLSX.utils.sheet_to_json(exported.Sheets['总目标与价值底座'],{header:1})[1],hubHeader)
  for (const name of exported.SheetNames) {
    const headerRow = XLSX.utils.sheet_to_json(exported.Sheets[name],{header:1})[1]
    assert.equal(headerRow.includes('来源'),false)
    assert.equal(headerRow.includes('上级路径'),false)
  }
  assert.deepEqual(model.parseWorkbook(exported,XLSX),{goals,hub})
  assert.deepEqual(model.fromWorkbook(exported,XLSX),goals)
  assert.deepEqual(model.stats(goals),{count:8,depth:6})
})
test('支持关系表先写下级与选填素质信息，并兼容旧版两表模板',()=>{
  const reordered = makeBook(
    [relHeader,['签认','复验'],['复验','巡查'],['巡查','安全责任'],['安全责任','']],
    [infoHeader,['安全责任','安全交底']],
  )
  const parsed = model.parseWorkbook(reordered,XLSX)
  assert.equal(parsed.goals[0].description,'安全交底')
  assert.equal(parsed.goals[0].points[0].children[0].children[0].name,'签认')
  assert.equal(parsed.goals[0].points[0].description,'')
  assert.equal(parsed.hub,null)

  const noInfo = makeBook([relHeader,['安全责任',''],['巡查','安全责任']])
  assert.deepEqual(model.fromWorkbook(noInfo,XLSX),[{name:'安全责任',description:'',points:[{name:'巡查',description:''}]}])

  const legacyBook = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(legacyBook, XLSX.utils.aoa_to_sheet([['素质目标名称','素质目标描述','来源'],['安全责任','安全交底','教师编制']]), '素质目标')
  XLSX.utils.book_append_sheet(legacyBook, XLSX.utils.aoa_to_sheet([['所属素质目标','素质点名称','素质点描述','来源'],['安全责任','现场复查','保留问题编号','教师编制']]), '素质点')
  assert.deepEqual(model.fromWorkbook(legacyBook,XLSX)[0].points,[{name:'现场复查',description:'保留问题编号'}])
})
test('导入定位缺失上级、同名歧义、循环引用、超深层级、实体信息及底座异常',()=>{
  for (const [book,error] of [
    [makeBook([relHeader,['安全责任',''],['点位','未知']]),/找不到上级素质/],
    [makeBook([relHeader,['甲',''],['乙',''],['核对','甲'],['核对','乙'],['复验','核对']]),/存在同名上级素质/],
    [makeBook([relHeader,['甲','乙'],['乙','甲']]),/循环引用/],
    [makeBook([relHeader,...Array.from({length:8},(_,i)=>[String(i),i?String(i-1):''])]),/超过六级素质点限制/],
    [makeBook([relHeader,['安全责任',''],['核对','安全责任'],['核对','安全责任']]),/名称重复/],
    [makeBook([relHeader,['安全责任','']],[infoHeader,['不存在','说明']]),/不存在/],
    [makeBook([relHeader,['安全责任','']],[infoHeader,['安全责任','甲'],['安全责任','乙']]),/重复/],
    [makeBook([relHeader,['甲',''],['乙',''],['核对','甲'],['核对','乙']],[infoHeader,['核对','说明']]),/存在同名素质/],
    [makeBook([relHeader,['安全责任','']],undefined,[hubHeader,['甲','副甲','底座甲'],['乙','副乙','底座乙']]),/仅支持填写 1 行配置/],
    [makeBook([relHeader,['安全责任','']],undefined,[['错误表头','列2','列3'],['甲','乙','丙']]),/总目标与价值底座表头不匹配/],
    [makeBook([relHeader,['安全责任','']],undefined,[hubHeader,['','副标题','底座']]),/请填写顶檐主标题/],
    [makeBook([relHeader,['安全责任','']],undefined,[hubHeader,['标题','副标题','']]),/请填写底部价值底座文案/],
  ]) assert.throws(()=>model.parseWorkbook(book,XLSX),error)
})
test('嵌套的增量建议保留教师的修改，智能建造实践覆盖 R1–R9 六级层次',()=>{
  const current=[target([point('巡查',[point('点位')])])]
  const incoming=model.generated({goals:[target([point('巡查',[{...point('点位'),description:'另一条描述'},point('记录')])])]})
  const merged=model.merge(current,incoming,true)
  assert.deepEqual(merged[0].points[0].children[0],current[0].points[0].children[0])
  assert.equal(merged[0].points[0].children[1].name,'记录')
  assert.equal('source' in merged[0].points[0].children[1],false)
  const goals=Array.from({length:9},(_,i)=>{
    const code='R'+(i+1), points=globalThis.QualityGoalPractices(code)
    model.visit(points,item=>assert.equal('source' in item,false))
    return {...target(points),name:code}
  })
  assert.deepEqual(model.stats(model.normalize(goals)),{count:64,depth:6})
})

test('素质目标图谱采用四梁八柱与全部层级双视图、侧边树展开且编辑表单不包含来源字段',()=>{
  const elSrc = readFileSync(new URL('../src/quality-goal/element.js', import.meta.url), 'utf8')
  const cssSrc = readFileSync(new URL('../src/quality-goal/workspace.css', import.meta.url), 'utf8')
  assert.match(elSrc, /data-qg="pillars"[\s\S]*?四梁八柱/)
  assert.match(elSrc, /data-qg="levels"[\s\S]*?全部层级/)
  assert.doesNotMatch(elSrc, /qg-source|来源 ·|name="source"/)
  assert.doesNotMatch(elSrc, /branchMap|qg-branch/)
  assert.match(elSrc, /cx-pop qg-detail qg-popover/)
  assert.match(elSrc, /placePop\s*\(\)/)
  assert.match(elSrc, /buildTreeSvg\s*\(/)
  assert.match(cssSrc, /quality-goal-graph\s+\.cx-pop/)
  assert.match(cssSrc, /quality-goal-graph\s+\.cx-svg\.tree-on/)
})

test('素质目标图谱 AI智能创建支持上传资料并直接生成落盘，不再提示联网受限或停留在草稿预览', () => {
  const elSrc = readFileSync(new URL('../src/quality-goal/element.js', import.meta.url), 'utf8')
  const cssSrc = readFileSync(new URL('../src/quality-goal/workspace.css', import.meta.url), 'utf8')
  const authorBlock = elSrc.slice(elSrc.indexOf('openAuthor(kind)'), elSrc.indexOf('addMaterials(fileList)'))
  const generateBlock = elSrc.slice(elSrc.indexOf('async generate('), elSrc.indexOf('async onChange('))
  const localBlock = elSrc.slice(elSrc.indexOf("case 'local':"), elSrc.indexOf("case 'template':"))
  assert.doesNotMatch(elSrc, /联网生成可在平台服务页面使用/)
  assert.doesNotMatch(elSrc, /按已有培养要求整理/)
  assert.match(authorBlock, /AI智能创建/)
  assert.match(authorBlock, /上传附件/)
  assert.match(authorBlock, /name="materials"/)
  assert.match(authorBlock, /补充要求/)
  assert.match(authorBlock, /name="focus"/)
  assert.doesNotMatch(authorBlock, /参考数据|平台已有，可多选|class="srcs"|class="chips"|data-qg="ai-chip"/)
  assert.match(authorBlock, /开始生成/)
  assert.match(generateBlock, /this\.applyGenerated\(/)
  assert.doesNotMatch(generateBlock, /this\.preview\(/)
  assert.match(localBlock, /this\.applyGenerated\(/)
  assert.doesNotMatch(localBlock, /this\.preview\(/)
  assert.match(cssSrc, /\.qg-dropzone/)
  assert.match(cssSrc, /\.qg-file-list/)
})

test('素质目标图谱在 file:// 下点击 AI智能创建可添加资料并点击开始生成直接落盘', async () => {
  const vm = await import('node:vm')
  const modelSrc = readFileSync(new URL('../src/quality-goal/model.js', import.meta.url), 'utf8')
  const elementSrc = readFileSync(new URL('../src/quality-goal/element.js', import.meta.url), 'utf8')
  let Element
  const store = new Map()
  const makeDialog = () => {
    const classes = new Set()
    return {
      className: '',
      innerHTML: '',
      classList: { add: c => classes.add(c), contains: c => classes.has(c) },
      setAttribute() {},
      addEventListener() {},
      showModal() {},
      close() {},
      remove() {},
      querySelector() { return null },
    }
  }
  const env = vm.createContext({
    HTMLElement: class { dataset = {}; contains() { return true }; append(el) { this._dialog = el } },
    AbortController,
    CustomEvent: class { constructor(type, init) { this.type = type; this.detail = init?.detail } },
    customElements: { get() {}, define(_tag, ctor) { Element = ctor } },
    document: { createElement: () => makeDialog() },
    location: { protocol: 'file:', href: 'file:///workspace/index.html' },
    localStorage: {
      getItem: k => store.has(k) ? store.get(k) : null,
      setItem: (k, v) => store.set(k, v),
      removeItem: k => store.delete(k),
    },
    structuredClone,
  })
  vm.runInContext(modelSrc, env)
  vm.runInContext(elementSrc, env)

  const el = new Element()
  el._context = { major: '生物制造专业', scope: 'imu::bio', courses: [], ownCatalogue: true }
  el.storageKey = 'quality-goal:v2:imu::bio'
  el.saved = null
  el.original = [target([point('诚信记录')])]
  el.goals = []
  el.history = []
  el.expanded = new Set()
  let rendered = 0
  let listHtml = ''
  let dropTitle = ''
  let focusVal = '突出生物安全与工程伦理'
  el.render = () => { rendered++ }
  el.querySelector = sel => {
    if (sel === 'dialog') return el._dialog || null
    if (sel === '.qg-file-list') return { set innerHTML(v) { listHtml = v } }
    if (sel === '.qg-dropzone strong') return { set textContent(v) { dropTitle = v } }
    if (sel === '.qg-dialog [name="focus"]') return { value: focusVal }
    return null
  }

  el.openAuthor('ai')
  assert.ok(el._dialog)
  assert.match(el._dialog.innerHTML, /AI智能创建/)
  assert.match(el._dialog.innerHTML, /上传附件/)
  assert.match(el._dialog.innerHTML, /name="materials"/)
  assert.match(el._dialog.innerHTML, /补充要求/)
  assert.match(el._dialog.innerHTML, /name="focus"/)
  assert.doesNotMatch(el._dialog.innerHTML, /参考数据|平台已有，可多选|class="srcs"|class="chips"|data-qg="ai-chip"/)
  assert.match(el._dialog.innerHTML, /data-qg="local"[^>]*>开始生成</)
  assert.doesNotMatch(el._dialog.innerHTML, /联网生成可在平台服务页面使用/)

  el.addMaterials([{ name: '培养方案.pdf', size: 2048 }])
  assert.equal(el.draft.files.length, 1)
  assert.match(listHtml, /培养方案\.pdf/)
  assert.match(dropTitle, /已添加 1 份资料/)

  const genBtn = { dataset: { qg: 'local' }, closest: s => s === 'button[data-qg]' ? genBtn : null }
  el.onClick({ target: genBtn })
  assert.equal(el.goals.length, 1)
  assert.equal(el.goals[0].name, '安全责任')
  assert.deepEqual([...el.basis.materials], ['培养方案.pdf'])
  assert.equal(el.basis.focus, '突出生物安全与工程伦理')
  assert.equal(rendered, 1)
  assert.equal(el.draft, null)
})

test('素质目标图谱支持编辑顶檐主副标题与底部价值底座并支持撤销与恢复默认', async () => {
  const vm = await import('node:vm')
  const modelSrc = readFileSync(new URL('../src/quality-goal/model.js', import.meta.url), 'utf8')
  const elementSrc = readFileSync(new URL('../src/quality-goal/element.js', import.meta.url), 'utf8')
  let Element
  const store = new Map()
  const fields = {
    title: { value: '', focus() {}, select() {} },
    subtitle: { value: '', focus() {}, select() {} },
    foundation: { value: '', focus() {}, select() {} },
  }
  const makeDialog = () => {
    const classes = new Set()
    return {
      className: '',
      innerHTML: '',
      classList: { add: c => classes.add(c), contains: c => classes.has(c) },
      setAttribute() {},
      addEventListener() {},
      showModal() {},
      close() {},
      remove() {},
      querySelector(sel) {
        if (sel === '[name="title"]') return fields.title
        if (sel === '[name="subtitle"]') return fields.subtitle
        if (sel === '[name="foundation"]') return fields.foundation
        return null
      },
      querySelectorAll() { return [] },
    }
  }
  const env = vm.createContext({
    HTMLElement: class {
      dataset = {}
      attributes = new Map()
      getAttribute(k) { return this.attributes.get(k) ?? null }
      contains() { return true }
      append(el) { this._dialog = el }
    },
    AbortController,
    CustomEvent: class { constructor(type, init) { this.type = type; this.detail = init?.detail } },
    customElements: { get() {}, define(_tag, ctor) { Element = ctor } },
    document: { createElement: () => makeDialog() },
    location: { protocol: 'file:', href: 'file:///workspace/index.html' },
    localStorage: {
      getItem: k => store.has(k) ? store.get(k) : null,
      setItem: (k, v) => store.set(k, v),
      removeItem: k => store.delete(k),
    },
    structuredClone,
  })
  vm.runInContext(modelSrc, env)
  vm.runInContext(elementSrc, env)

  const el = new Element()
  el._context = { major: '生物制造专业', scope: 'imu::bio', courses: [], ownCatalogue: true }
  el.storageKey = 'quality-goal:v2:imu::bio'
  el.saved = null
  el.original = [target([point('诚信记录')])]
  el.goals = structuredClone(el.original)
  el.basis = null
  el.hub = null
  el.history = []
  el.expanded = new Set()
  el.edit = true
  el.render = () => {}
  el.querySelector = sel => {
    if (sel === 'dialog') return el._dialog || null
    if (sel === '.qg-dialog [name="title"]') return fields.title
    if (sel === '.qg-dialog [name="subtitle"]') return fields.subtitle
    if (sel === '.qg-dialog [name="foundation"]') return fields.foundation
    return null
  }

  // Click foundation in edit mode -> opens hub editor focused on foundation
  const foundationBtn = { dataset: { qg: 'foundation' }, closest: s => s === 'button[data-qg]' ? foundationBtn : null }
  el.onClick({ target: foundationBtn })
  assert.equal(el.draft?.kind, 'hub')
  assert.equal(el.draft?.focusField, 'foundation')
  assert.match(el._dialog.innerHTML, /编辑总目标与价值底座/)

  // Save custom values
  fields.title.value = '培根铸魂'
  fields.subtitle.value = '内蒙古大学 · 生物制造特色素养体系'
  fields.foundation.value = '以北疆生态担当与科学家精神为根基'
  const saveBtn = { dataset: { qg: 'save-hub' }, closest: s => s === 'button[data-qg]' ? saveBtn : null }
  el.onClick({ target: saveBtn })

  assert.deepEqual({ ...el.hub }, {
    title: '培根铸魂',
    subtitle: '内蒙古大学 · 生物制造特色素养体系',
    foundation: '以北疆生态担当与科学家精神为根基',
  })
  const html = el.pillars()
  assert.match(html, /<strong>培根铸魂<\/strong>/)
  assert.match(html, /内蒙古大学 · 生物制造特色素养体系/)
  assert.match(html, /以北疆生态担当与科学家精神为根基/)

  // Detail popover reflects custom hub & exposes edit button in authoring mode
  el.edit = false
  el.selection = { goal: null, point: null, anchor: 'roof' }
  const detailHtml = el.detail()
  assert.match(detailHtml, /<h3>培根铸魂<\/h3>/)
  assert.match(detailHtml, /以北疆生态担当与科学家精神为根基/)
  assert.match(detailHtml, /data-qg="edit-hub"/)

  // Read-only results mode hides edit button while displaying custom hub
  el.dataset.presentation = 'results'
  const readonlyDetail = el.detail()
  assert.match(readonlyDetail, /<h3>培根铸魂<\/h3>/)
  assert.doesNotMatch(readonlyDetail, /edit-hub/)
  delete el.dataset.presentation

  // Undo restores default hub
  el.edit = true
  const undoBtn = { dataset: { qg: 'undo' }, closest: s => s === 'button[data-qg]' ? undoBtn : null }
  el.onClick({ target: undoBtn })
  assert.equal(el.hub, null)
  assert.equal(el.activeHub().title, '立德树人')
  assert.equal(el.activeHub().foundation, '以社会主义核心价值观为引领')

  // Reset button fills defaults in dialog
  el.openHubEditor('title')
  fields.title.value = '自定义'
  const resetBtn = { dataset: { qg: 'reset-hub' }, closest: s => s === 'button[data-qg]' ? resetBtn : null }
  el.onClick({ target: resetBtn })
  assert.equal(fields.title.value, '立德树人')
  assert.equal(fields.foundation.value, '以社会主义核心价值观为引领')
})

test('素质目标图谱采用统一顶栏排布并支持目标与多级素质点检索定位', async () => {
  const vm = await import('node:vm')
  const modelSrc = readFileSync(new URL('../src/quality-goal/model.js', import.meta.url), 'utf8')
  const elementSrc = readFileSync(new URL('../src/quality-goal/element.js', import.meta.url), 'utf8')
  const cssSrc = readFileSync(new URL('../src/quality-goal/workspace.css', import.meta.url), 'utf8')

  assert.doesNotMatch(elementSrc, /qg-viewbar/)
  assert.match(elementSrc, /class="vbar"/)
  assert.match(elementSrc, /class="vseg"/)
  assert.match(elementSrc, /class="cx-lvctl"/)
  assert.match(elementSrc, /class="cx-zoom"/)
  assert.match(cssSrc, /quality-goal-graph\s+\.vbar\s*\{/)
  assert.match(cssSrc, /quality-goal-graph\s+\.cx-lvctl\s*\{/)
  assert.match(cssSrc, /quality-goal-graph\s+\.cx-zoom\s*\{/)

  let Element
  const env = vm.createContext({
    HTMLElement: class { dataset = {}; contains() { return true }; getAttribute() { return null } },
    AbortController,
    CustomEvent: class { constructor(type, init) { this.type = type; this.detail = init?.detail } },
    customElements: { get() {}, define(_tag, ctor) { Element = ctor } },
    document: { createElement: () => ({}) },
    location: { protocol: 'http:', href: 'http://localhost/' },
    localStorage: { getItem: () => null, setItem() {}, removeItem() {} },
    structuredClone,
  })
  vm.runInContext(modelSrc, env)
  vm.runInContext(elementSrc, env)

  const el = new Element()
  el.goals = [
    {
      name: '科学伦理与学术诚信',
      description: '坚守科研底线',
      points: [point('数据诚信', [point('原始记录核验', [point('异常数据如实复核')])])],
    },
    {
      name: '绿色制造与生态担当',
      description: '践行双碳目标',
      points: [point('节能减排实践')],
    },
  ]
  el.layout = 'pillars'
  el.depth = 6
  el.expanded = new Set()
  el.edit = false
  el.selection = null
  const renderCalls = []
  el.render = (focus, opts) => { renderCalls.push({ focus, opts }) }

  // Empty query returns all goals
  const initial = el.searchItems('')
  assert.equal(initial.length, 2)
  assert.equal(initial[0].tag, '素质目标')
  assert.equal(initial[0].meta, '3 个素质点')

  // Nested point query matches 3rd-level point
  const hits = el.searchItems('异常数据')
  assert.equal(hits.length, 1)
  assert.equal(hits[0].tag, '3 级素质点')
  assert.equal(hits[0].goal, 0)
  assert.equal(hits[0].point, '0.0.0')
  assert.equal(hits[0].meta, '科学伦理与学术诚信')

  // Picking nested hit expands ancestors, selects node, highlights & dims other pillars
  el.pickSearchItem(hits[0])
  assert.equal(el.searchQuery, '异常数据如实复核')
  assert.deepEqual({ ...el.searchMatch }, { goal: 0, point: '0.0.0' })
  assert.deepEqual({ ...el.selection }, { goal: 0, point: '0.0.0' })
  assert.equal(el.isExpanded(0, '0'), true)
  assert.equal(el.isExpanded(0, '0.0'), true)
  assert.equal(renderCalls.at(-1)?.opts?.scrollToAnchor, true)

  const pillarsHtml = el.pillars()
  assert.match(pillarsHtml, /qg-pillar-dim/)
  assert.match(pillarsHtml, /is-search-match/)

  // Clearing search resets match, query, selection
  el.clearSearch()
  assert.equal(el.searchQuery, '')
  assert.equal(el.searchMatch, null)
  assert.equal(el.selection, null)

  // Verify top-bar search box markup, read-only results mode, empty state, and name-only matching
  const fakeMenu = { hidden: true, innerHTML: '' }
  const fakeInput = { value: '', addEventListener() {} }
  const fakeClear = { hidden: true }
  const fakeCombo = { setAttribute() {} }
  el.querySelector = sel => {
    if (sel === '.qg-search-menu') return fakeMenu
    if (sel === '.qg-search-input') return fakeInput
    if (sel === '.qg-search-clear') return fakeClear
    if (sel === '.qg-search') return fakeCombo
    return null
  }
  el.history = []
  el.emitDataState = () => {}
  el.bindStage = () => {}
  el.syncPop = () => {}
  el.setCam = () => {}
  el.fit = () => {}
  delete el.render

  el.render()
  assert.match(el.innerHTML, /class="qg-search"/)
  assert.match(el.innerHTML, /placeholder="搜索素质名称\.\.\."/)
  assert.doesNotMatch(el.innerHTML, /所属课程|课程筛选/)

  // Description-only keyword should not match name-only search
  assert.equal(el.searchItems('坚守科研底线').length, 0)
  el.searchQuery = '不存在的素质'
  el.searchOpen = true
  el.renderSearchMenu()
  assert.equal(fakeMenu.hidden, false)
  assert.match(fakeMenu.innerHTML, /未找到匹配的素质/)
  assert.doesNotMatch(fakeMenu.innerHTML, /课程/)

  // Read-only results portal also renders search box
  el.dataset.presentation = 'results'
  el.render()
  assert.match(el.innerHTML, /class="qg-search"/)
  delete el.dataset.presentation

  // Empty graph omits search box
  el.goals = []
  el.render()
  assert.doesNotMatch(el.innerHTML, /class="qg-search"/)
})

test('素质目标图谱首屏挂载（含同步注入 context/requirements）、切换视图与数据填充均能触发入场动画', async () => {
  const { readFileSync } = await import('node:fs')
  const vm = await import('node:vm')
  const modelSrc = readFileSync(new URL('../src/quality-goal/model.js', import.meta.url), 'utf8')
  const practicesSrc = readFileSync(new URL('../src/quality-goal/practices.js', import.meta.url), 'utf8')
  const presentationSrc = readFileSync(new URL('../src/app/graph-presentation.js', import.meta.url), 'utf8')
  const presentationCss = readFileSync(new URL('../src/app/graph-presentation.css', import.meta.url), 'utf8')
  const elementSrc = readFileSync(new URL('../src/quality-goal/element.js', import.meta.url), 'utf8')

  let Element
  const store = new Map()
  const rafQueue = []
  let mapAttrs = new Map()

  const env = vm.createContext({
    HTMLElement: class {
      localName = 'quality-goal-graph'
      dataset = {}
      isConnected = true
      innerHTML = ''
      getAttribute() { return '' }
      addEventListener() {}
      removeEventListener() {}
      dispatchEvent() {}
      querySelector(sel) {
        if (sel === '.qg-map') {
          return {
            offsetWidth: 960,
            setAttribute(k, v) { mapAttrs.set(k, v) },
            removeAttribute(k) { mapAttrs.delete(k) },
            hasAttribute(k) { return mapAttrs.has(k) },
          }
        }
        return null
      }
      querySelectorAll() { return [] }
    },
    URL,
    CustomEvent: class { constructor(type, init) { this.type = type; this.detail = init?.detail } },
    addEventListener() {},
    removeEventListener() {},
    dispatchEvent() {},
    matchMedia: () => ({ matches: false, addEventListener() {}, removeEventListener() {} }),
    requestAnimationFrame: fn => { rafQueue.push(fn); return rafQueue.length },
    cancelAnimationFrame() {},
    setTimeout() { return 1 },
    clearTimeout() {},
    customElements: { get() {}, define(_tag, ctor) { Element = ctor } },
    location: { href: 'file:///workspace/index.html?view=quality-goal-graph' },
    localStorage: {
      getItem: k => store.get(k) ?? null,
      setItem: (k, v) => store.set(k, v),
      removeItem: k => store.delete(k),
    },
    KnowledgeDomainContext: {
      build: () => ({ scope: 'imu::bio', major: '生物制造专业', ownCatalogue: true }),
    },
    structuredClone,
  })
  env.globalThis = env
  vm.runInContext(modelSrc, env)
  vm.runInContext(practicesSrc, env)
  vm.runInContext(presentationSrc, env)
  vm.runInContext(elementSrc, env)

  const el = new Element()
  el.bindStage = () => {}
  el.fit = () => {}
  el.syncPop = () => {}
  const origRender = el.render.bind(el)
  el.render = (...args) => {
    mapAttrs = new Map()
    return origRender(...args)
  }

  // 1. 模拟 index.html 挂载顺序：connectedCallback -> 同步设置 context -> 同步设置 requirements
  el.connectedCallback()
  assert.equal(mapAttrs.get('data-graph-enter'), '')
  el.context = { scope: 'imu::bio', major: '生物制造专业', ownCatalogue: true }
  assert.equal(mapAttrs.get('data-graph-enter'), '')
  el.requirements = [
    { code: 'R1', text: '素质要求：科研诚信与生命伦理', children: ['严谨治学'], points: [{ name: '实验原始数据诚信', description: '规范记录' }] },
  ]
  assert.equal(mapAttrs.get('data-graph-enter'), '')

  // 验证 SVG 包含完整入场动画结构类
  assert.match(el.innerHTML, /class="qg-finial"/)
  assert.match(el.innerHTML, /class="cx-node hub qg-roof"[^>]*><g class="cx-anim">/)
  assert.match(el.innerHTML, /class="qg-beam"/)
  assert.match(el.innerHTML, /class="cx-node cx-pillar"[^>]*--qg-enter-delay:[^>]*><g class="cx-anim">/)
  assert.match(el.innerHTML, /class="cx-node cx-plq"[^>]*--qg-enter-delay:[^>]*><g class="cx-anim">/)
  assert.match(el.innerHTML, /class="cx-node hub qg-foundation"[^>]*><g class="cx-anim">/)
  assert.match(el.innerHTML, /class="qg-foundation-steps"/)

  // 2. 首帧结束后，同视图重绘不重复触发入场动画
  while (rafQueue.length) rafQueue.shift()()
  el.render()
  assert.equal(mapAttrs.has('data-graph-enter'), false)

  // 3. 切换到「全部层级」再切回「四梁八柱」，均重新触发入场动画
  el.layout = 'levels'
  el.render(null, { anim: true })
  assert.equal(mapAttrs.get('data-graph-enter'), '')
  while (rafQueue.length) rafQueue.shift()()
  el.layout = 'pillars'
  el.render(null, { anim: true })
  assert.equal(mapAttrs.get('data-graph-enter'), '')
  while (rafQueue.length) rafQueue.shift()()

  // 4. 初始化清空后再次数据填充，重新触发入场动画
  el.initializeData()
  assert.equal(el.hasGraphData(), false)
  el.fillData()
  assert.equal(el.hasGraphData(), true)
  assert.equal(mapAttrs.get('data-graph-enter'), '')

  // 5. 样式规则使用 backwards 避免锁定最终透明度影响悬浮变暗
  assert.match(presentationCss, /\.qg-map\[data-graph-enter\] \.cx-pillar > \.cx-anim[\s\S]*backwards/)
  assert.match(presentationCss, /\.qg-map\[data-graph-enter\] \.cx-plq > \.cx-anim[\s\S]*backwards/)
})

test('素质目标图谱顶栏统计不包含下级数量与最深层级', async () => {
  const vm = await import('node:vm')
  const modelSrc = readFileSync(new URL('../src/quality-goal/model.js', import.meta.url), 'utf8')
  const elementSrc = readFileSync(new URL('../src/quality-goal/element.js', import.meta.url), 'utf8')

  let Element
  const env = vm.createContext({
    HTMLElement: class {
      localName = 'quality-goal-graph'
      dataset = {}
      innerHTML = ''
      getAttribute() { return '' }
      addEventListener() {}
      removeEventListener() {}
      dispatchEvent() {}
      querySelector() { return null }
      querySelectorAll() { return [] }
    },
    URL,
    CustomEvent: class { constructor(type, init) { this.type = type; this.detail = init?.detail } },
    addEventListener() {},
    removeEventListener() {},
    dispatchEvent() {},
    matchMedia: () => ({ matches: false, addEventListener() {}, removeEventListener() {} }),
    requestAnimationFrame: () => 0,
    cancelAnimationFrame() {},
    setTimeout() { return 1 },
    clearTimeout() {},
    customElements: { get() {}, define(_tag, ctor) { Element = ctor } },
    location: { protocol: 'http:', href: 'http://localhost/' },
    localStorage: { getItem: () => null, setItem() {}, removeItem() {} },
    structuredClone,
  })
  env.globalThis = env
  vm.runInContext(modelSrc, env)
  vm.runInContext(elementSrc, env)

  const el = new Element()
  el.goals = [
    {
      name: '科学伦理与学术诚信',
      description: '坚守科研底线',
      points: [point('数据诚信', [point('原始记录核验', [point('异常数据如实复核')])])],
    },
    {
      name: '绿色制造与生态担当',
      description: '践行双碳目标',
      points: [point('节能减排实践', [point('能耗核算')])],
    },
  ]
  el.layout = 'pillars'
  el.depth = 6
  el.history = []
  el.expanded = new Set()
  el.bindStage = () => {}
  el.fit = () => {}
  el.setCam = () => {}
  el.syncPop = () => {}
  el.emitDataState = () => {}

  el.render()
  const vbar = el.innerHTML.match(/<header class="vbar">[\s\S]*?<\/header>/)?.[0] || ''
  assert.match(vbar, /<span class="sum">2 个素质目标 · 2 个素质点<\/span>/)
  assert.doesNotMatch(el.innerHTML, /下级 \d+ 项 · 最深 \d+ 级/)
  assert.doesNotMatch(vbar, /下级|最深/)
})

test('素质目标图谱导入三表工作簿可更新顶檐与价值底座，导出写回当前配置', async () => {
  const vm = await import('node:vm')
  const modelSrc = readFileSync(new URL('../src/quality-goal/model.js', import.meta.url), 'utf8')
  const elementSrc = readFileSync(new URL('../src/quality-goal/element.js', import.meta.url), 'utf8')
  let Element
  const store = new Map()
  const exported = []
  const env = vm.createContext({
    HTMLElement: class {
      localName = 'quality-goal-graph'
      dataset = {}
      innerHTML = ''
      getAttribute() { return '' }
      addEventListener() {}
      removeEventListener() {}
      dispatchEvent() {}
      contains() { return true }
      querySelector() { return null }
      querySelectorAll() { return [] }
    },
    URL,
    CustomEvent: class { constructor(type, init) { this.type = type; this.detail = init?.detail } },
    addEventListener() {},
    removeEventListener() {},
    dispatchEvent() {},
    matchMedia: () => ({ matches: false, addEventListener() {}, removeEventListener() {} }),
    requestAnimationFrame: () => 0,
    cancelAnimationFrame() {},
    setTimeout() { return 1 },
    clearTimeout() {},
    customElements: { get() {}, define(_tag, ctor) { Element = ctor } },
    location: { protocol: 'http:', href: 'http://localhost/' },
    localStorage: {
      getItem: k => store.get(k) ?? null,
      setItem: (k, v) => store.set(k, v),
      removeItem: k => store.delete(k),
    },
    structuredClone,
    XLSX: {
      ...XLSX,
      writeFile(book, filename) { exported.push({ book, filename }) },
    },
  })
  env.globalThis = env
  vm.runInContext(modelSrc, env)
  vm.runInContext(elementSrc, env)

  const el = new Element()
  el._context = { major: '生物制造专业', scope: 'imu::bio', courses: [], ownCatalogue: true }
  el.storageKey = 'quality-goal:v2:imu::bio'
  el.saved = null
  el.goals = []
  el.basis = null
  el.hub = null
  el.history = []
  el.expanded = new Set()
  el.closeDialog = () => {}
  el.render = () => {}
  el.toast = () => {}

  const importedGoals = [target([point('诚信记录')])]
  const importedHub = { title: '厚德强技', subtitle: '生物制造 · 素质育人', foundation: '以产教融合价值引领为根基' }
  const wb = model.workbook(XLSX, importedGoals, importedHub)
  const buffer = XLSX.write(wb, { type: 'array', bookType: 'xlsx' })
  el.draft = { kind: 'import' }
  await el.readWorkbookFile({
    name: '素质目标图谱导入模板.xlsx',
    size: buffer.byteLength,
    arrayBuffer: async () => buffer,
  })
  assert.deepEqual({ ...el.draft.hub }, importedHub)
  const confirmBtn = { dataset: { qg: 'confirm-import' }, closest: s => s === 'button[data-qg]' ? confirmBtn : null }
  el.onClick({ target: confirmBtn })
  assert.deepEqual({ ...el.hub }, importedHub)
  assert.match(el.pillars(), /<strong>厚德强技<\/strong>/)
  assert.match(el.pillars(), /生物制造 · 素质育人/)
  assert.match(el.pillars(), /以产教融合价值引领为根基/)

  el.exportTemplateData()
  assert.equal(exported.length, 1)
  assert.deepEqual(exported[0].book.SheetNames, ['素质关系', '素质信息', '总目标与价值底座'])
  assert.deepEqual(model.parseWorkbook(exported[0].book, XLSX).hub, importedHub)

  // Case 'export' writes active hub into Sheet 3 as well
  const exportBtn = { dataset: { qg: 'export' }, closest: s => s === 'button[data-qg]' ? exportBtn : null }
  el.onClick({ target: exportBtn })
  assert.equal(exported.length, 2)
  assert.deepEqual(model.parseWorkbook(exported[1].book, XLSX).hub, importedHub)
})
