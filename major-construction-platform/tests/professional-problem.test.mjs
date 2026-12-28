import assert from 'node:assert/strict'
import test from 'node:test'
import XLSX from 'xlsx'
import '../src/talent-plan/data.js'
import '../src/knowledge-domain/context.js'
import '../src/ability-dimension/model.js'
import '../src/professional-problem/model.js'
import '../src/professional-problem/fishbone.js'
import '../src/professional-problem/wings.js'
import {handleProfessionalProblemRequest} from '../src/server/professional-problem.js'

const m = globalThis.ProfessionalProblemModel
const fish = globalThis.ProfessionalProblemFishbone
const wings = globalThis.ProfessionalProblemWings
const ctx = globalThis.AbilityDimensionModel.context(new URL('https://platform.local/'))
const items = m.localCases(ctx)

test('预置拟题按专业课程和岗位能力取数，不跨项目复用', () => {
  assert.equal(items.length,8)
  assert.equal(items.reduce((sum,c)=>sum+c.points.length,0),25)
  assert.ok(new Set(items.map(c=>c.dimension)).size>=6)
  assert.ok(new Set(items.map(c=>c.points.length)).size>=3)
  assert.ok(items.every(c=>[c,...c.points].every(p=>p.description && p.answer && p.source.includes('待审核'))))
  assert.ok(items.filter(c=>['产业发展','岗位动态'].includes(c.dimension)).length>=3)
  const remote = globalThis.AbilityDimensionModel.context(new URL('https://platform.local/?schoolId=other'))
  assert.deepEqual(m.localCases(remote),[])
})

test('鱼骨上下交错，完整呈现每个问题，编辑新增占位受一级问题上限约束', () => {
  const cores = new Set(items.map((_,i)=>fish.pathKey(i,[])))
  const defaultOpen = fish.layout(items,false)
  const defaultPoints = defaultOpen.cards.filter(c=>c.kind==='point')
  assert.equal(defaultPoints.length,25)
  assert.ok(defaultPoints.every(c=>c.depth===2))
  for (const bone of defaultOpen.bones) {
    if (bone.rows.length > 1) {
      const first = bone.rows.find(r => r.k === 0)
      const last = bone.rows.find(r => r.k === bone.rows.length - 1)
      assert.ok(Math.abs(first.by) > Math.abs(last.by))
    }
  }
  for (const editing of [true,false]) {
    const {bones,cards,hx}=fish.layout(items,editing,editing?undefined:cores)
    assert.deepEqual(bones.map(b=>Math.sign(b.ey)),[-1,1,-1,1,-1,1,-1,1])
    assert.ok(bones.at(-1).x<hx)
    assert.equal(cards.filter(c=>c.kind==='point').length,25)
    assert.equal(cards.filter(c=>c.kind==='add-point').length,editing?8:0)
    assert.equal(cards.filter(c=>c.kind==='add-core').length,0)
    for (const [index,a] of cards.entries()) {
      for (const b of cards.slice(index+1)) assert.ok(a.x+a.w <= b.x || b.x+b.w <= a.x || a.y+a.h <= b.y || b.y+b.h <= a.y)
    }
  }
  assert.equal(fish.layout(items.slice(0,7),true).cards.filter(c=>c.kind==='add-core').length,1)
})

test('双翼汇聚图按产业与社会分翼对称排布，所有卡片与核心舱互不重叠', () => {
  for (const editing of [true,false]) {
    const {wings:wingList,clusters,cards,hub}=wings.layout(items,editing)
    assert.equal(wingList[0].coreCount,5)
    assert.equal(wingList[1].coreCount,3)
    assert.equal(clusters.filter(c=>c.side<0).length,5)
    assert.equal(clusters.filter(c=>c.side>0).length,3)
    assert.equal(cards.filter(c=>c.kind==='point').length,25)
    assert.equal(cards.filter(c=>c.kind==='add-point').length,editing?8:0)
    assert.equal(cards.filter(c=>c.kind==='add-core').length,0)
    for (const c of cards) {
      if (c.wing==='industry') assert.ok(c.x+c.w <= hub.x)
      if (c.wing==='society') assert.ok(c.x >= hub.x+hub.w)
    }
    const boxes = [...cards, hub]
    for (const [index,a] of boxes.entries()) {
      for (const b of boxes.slice(index+1)) {
        assert.ok(a.x+a.w <= b.x || b.x+b.w <= a.x || a.y+a.h <= b.y || b.y+b.h <= a.y)
      }
    }
  }
  const underLimit = wings.layout(items.slice(0,7),true).cards.filter(c=>c.kind==='add-core')
  assert.deepEqual(underLimit.map(c=>c.defaultDim),['产业发展','社会共性'])
})

test('工作簿采用问题关系与问题信息两表结构，往返保留一至五级数据且仅一级问题带维度，并兼容标准模板与旧五表导入', async () => {
  const { readFileSync } = await import('node:fs')
  const book = m.workbook(XLSX,items)
  assert.deepEqual(book.SheetNames,['问题关系','问题信息'])
  const relRows = XLSX.utils.sheet_to_json(book.Sheets['问题关系'], { header: 1 })
  const infoRows = XLSX.utils.sheet_to_json(book.Sheets['问题信息'], { header: 1 })
  assert.deepEqual(relRows[1], ['问题名称*', '上级问题'])
  assert.deepEqual(infoRows[1], ['问题名称*', '问题维度', '问题描述', '答案描述'])
  assert.ok(!infoRows[1].some(col => String(col).includes('编制依据')))
  const level1Names = new Set(items.map(c => c.name))
  for (const row of infoRows.slice(2)) {
    if (level1Names.has(row[0])) assert.ok(row[1], `一级问题“${row[0]}”应保留问题维度`)
    else assert.equal(row[1] || '', '', `非一级问题“${row[0]}”不应填写问题维度`)
  }
  const rows=m.parseWorkbook(XLSX,book)
  const stripSource = list => list.map(n => {
    const out = { ...n }; delete out.source
    if (out.points) out.points = stripSource(out.points)
    return out
  })
  const imported = m.preview([],rows,'replace','教师上传')
  assert.equal(imported.issues.length, 0)
  assert.deepEqual(stripSource(imported.items), stripSource(items))
  assert.equal(imported.items[0].source, '教师上传')

  // 标准导入模板校验
  const tplBytes = readFileSync(new URL('../src/professional-problem/专业问题图谱导入模板.xlsx', import.meta.url))
  const tplBook = XLSX.read(tplBytes, { type: 'buffer' })
  assert.deepEqual(tplBook.SheetNames, ['问题关系', '问题信息'])
  const tplRelRows = XLSX.utils.sheet_to_json(tplBook.Sheets['问题关系'], { header: 1 })
  const tplInfoRows = XLSX.utils.sheet_to_json(tplBook.Sheets['问题信息'], { header: 1 })
  assert.deepEqual(tplRelRows[1], ['问题名称*', '上级问题'])
  assert.deepEqual(tplInfoRows[1], ['问题名称*', '问题维度', '问题描述', '答案描述'])
  const tplRoots = new Set(tplRelRows.slice(2).filter(r => r[0] && !r[1]).map(r => r[0]))
  for (const row of tplInfoRows.slice(2).filter(r => r[0])) {
    if (tplRoots.has(row[0])) assert.ok(row[1], `模板一级问题“${row[0]}”应填写问题维度`)
    else assert.equal(row[1] || '', '', `模板下级问题“${row[0]}”的问题维度应留空`)
  }
  const tplResult = m.preview([], m.parseWorkbook(XLSX, tplBook), 'replace', '模板导入')
  assert.equal(tplResult.issues.length, 0)
  assert.ok(tplResult.items.length >= 2)
  assert.ok(tplResult.items[0].points[0].points?.length >= 1)

  // 辅助构造两表工作簿
  const makeBook = (relationData, infoData) => {
    const wb = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet([['问题名称*', '上级问题'], ...relationData]), '问题关系')
    if (infoData) XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet([['问题名称*', '问题维度', '问题描述', '答案描述'], ...infoData]), '问题信息')
    return wb
  }

  // 子节点写在父节点之前可正确建树，且非一级问题填写维度会被忽略并提示
  const reorderedBook = makeBook(
    [['二级子问题', '一级根问题'], ['一级根问题', '']],
    [['一级根问题', '产业发展', '根描述', '根答案'], ['二级子问题', '错误维度', '子描述', '子答案']],
  )
  const reorderedRes = m.preview([], m.parseWorkbook(XLSX, reorderedBook), 'replace', '导入')
  assert.equal(reorderedRes.items.length, 1)
  assert.equal(reorderedRes.items[0].dimension, '产业发展')
  assert.equal(reorderedRes.items[0].points[0].name, '二级子问题')
  assert.equal('dimension' in reorderedRes.items[0].points[0], false)
  assert.equal(reorderedRes.issues.length, 1)
  assert.match(reorderedRes.issues[0], /仅对一级问题生效/)

  // 省略问题信息时：replace 模式默认维度为“其他”，update 模式保留原有维度
  const relOnlyBook = makeBook([['一级根问题', ''], ['新增子问题', '一级根问题']])
  const relOnlyReplace = m.preview([], m.parseWorkbook(XLSX, relOnlyBook), 'replace', '仅关系')
  assert.equal(relOnlyReplace.issues.length, 0)
  assert.equal(relOnlyReplace.items[0].dimension, '其他')
  const relOnlyUpdate = m.preview(reorderedRes.items, m.parseWorkbook(XLSX, relOnlyBook), 'update', '仅关系')
  assert.equal(relOnlyUpdate.issues.length, 0)
  assert.equal(relOnlyUpdate.items[0].dimension, '产业发展')
  assert.equal(relOnlyUpdate.items[0].points.length, 2)

  // 异常校验
  assert.throws(() => m.parseWorkbook(XLSX, makeBook([['孤立问题', '不存在的上级']])), /找不到上级问题/)
  assert.throws(() => m.parseWorkbook(XLSX, makeBook([['甲', '乙'], ['乙', '甲']])), /循环引用/)
  assert.throws(() => m.parseWorkbook(XLSX, makeBook([
    ['一', ''], ['二', '一'], ['三', '二'], ['四', '三'], ['五', '四'], ['六', '五'],
  ])), /最多支持 5 级/)
  assert.throws(() => m.parseWorkbook(XLSX, makeBook([['根', ''], ['子', '根'], ['子', '根']])), /重复/)
  assert.throws(() => m.parseWorkbook(XLSX, makeBook([['根', '']], [['不存在', '其他', '', '']])), /不存在/)
  assert.throws(() => m.parseWorkbook(XLSX, makeBook([['根', '']], [['根', '其他', '', ''], ['根', '产业发展', '', '']])), /重复/)

  // 兼容旧版五表工作簿导入
  const legacyBook = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(legacyBook, XLSX.utils.aoa_to_sheet([
    ['一级问题名称*', '问题维度', '问题描述', '答案描述'],
    ['旧版一级问题？', '产业发展', '旧描述1', '旧答案1'],
  ]), '一级问题')
  XLSX.utils.book_append_sheet(legacyBook, XLSX.utils.aoa_to_sheet([
    ['所属一级问题*', '二级问题名称*', '问题描述', '答案描述'],
    ['旧版一级问题？', '旧版二级问题？', '旧描述2', '旧答案2'],
  ]), '二级问题')
  const legacyResult = m.preview([], m.parseWorkbook(XLSX, legacyBook), 'replace', '旧版导入')
  assert.equal(legacyResult.issues.length, 0)
  assert.equal(legacyResult.items[0].dimension, '产业发展')
  assert.equal(legacyResult.items[0].points[0].name, '旧版二级问题？')
})

test('增量导入可只填写二级问题，保留空字段并报告超限和未知上级', () => {
  const c=items[0], p=c.points[0]
  const rows={cores:[{cells:['第九项','其他','新一级问题']}],points:[
    {cells:[c.name,p.name,'','新回应']},{cells:[c.name,'需继续讨论的问题','','补充材料']},{cells:['未知上级','孤立问题']},
  ]}
  const report=m.preview(items,rows,'update','补充文件')
  assert.equal(report.items.length,8)
  assert.equal(report.issues.length,2)
  assert.equal(report.items[0].points[0].answer,'新回应')
  assert.equal(report.items[0].points[0].description,p.description)
  assert.equal(report.items[0].points[0].source,'补充文件')
  assert.equal(report.items[0].points.length,c.points.length+1)
  const add=m.preview(items,rows,'add','补充文件')
  assert.deepEqual(add.items[0].points[0],p)
  assert.equal(add.items[0].points.length,c.points.length+1)
  assert.equal(c.points.length,4)
})

test('生成服务校验输入、资料归属和两个层级的问题答案', async () => {
  const data={major:ctx.major,focus:'施工组织',scale:'standard',sources:[{name:'课程体系',text:'建筑施工组织'}]}
  const req=(value=data)=>new Request('https://platform.local/api/professional-problem',{method:'POST',body:JSON.stringify(value)})
  const invoke=async(_url,options)=>{
    const body=JSON.parse(options.body)
    assert.deepEqual(JSON.parse(body.input),data)
    return Response.json({output:[{type:'message',content:[{type:'output_text',text:JSON.stringify({problems:items.slice(0,1)})}]}]})
  }
  assert.equal((await handleProfessionalProblemRequest(req(),{})).status,503)
  const env={OPENAI_API_KEY:'test-only'}
  assert.equal((await handleProfessionalProblemRequest(req({...data,sources:[]}),env,invoke)).status,400)
  const response=await handleProfessionalProblemRequest(req(),env,invoke)
  assert.equal(response.status,200)
  const [c]=(await response.json()).problems
  assert.equal(c.source,'AI 编制建议 · 待审核')
  assert.equal(c.points[0].source,c.source)
  assert.throws(()=>m.generated({problems:[{...items[0],answer:''}]}))
})

test('鱼骨图逐级展开至五级问题，展开后卡片互不重叠', () => {
  const depth = (node,d=1) => Math.max(d,...(node.points || []).map(p=>depth(p,d+1)))
  assert.equal(Math.max(...items.map(c=>depth(c))),5)
  const all = new Set(items.map((_,i)=>fish.pathKey(i,[])))
  const walk = (i,node,path) => (node.points || []).forEach((p,k) => {
    const next = [...path,k]
    if (p.points?.length) all.add(fish.pathKey(i,next))
    walk(i,p,next)
  })
  items.forEach((c,i)=>walk(i,c,[]))
  const collapsed = fish.layout(items,false,new Set(items.map((_,i)=>fish.pathKey(i,[])))).cards.filter(c=>c.kind==='point')
  assert.ok(collapsed.length && collapsed.every(c=>c.depth===2))
  for (const edit of [false,true]) {
    const l = fish.layout(items,edit,all)
    assert.ok(l.cards.some(c=>c.depth===5))
    assert.ok(l.toggles.length>0)
    for (const [index,a] of l.cards.entries()) {
      for (const b of l.cards.slice(index+1)) {
        assert.ok(a.x+a.w <= b.x || b.x+b.w <= a.x || a.y+a.h <= b.y || b.y+b.h <= a.y, JSON.stringify([a.path,b.path,a.i,b.i]))
      }
    }
    const html = fish.markup(l,items,ctx.major,'t')
    assert.ok(html.includes('data-pp="toggle"'))
    assert.ok(html.includes('<text class="pp-hub-major"'))
    assert.ok(html.includes('class="pp-hub-subtitle"') && html.includes('>要解决的关键问题</text>'))
    assert.ok(!html.includes('面向产业发展与社会需求'))
    assert.ok(html.indexOf('class="pp-hub-major"') < html.indexOf('class="pp-hub-subtitle"'))
  }
})

test('复用课程问题图谱可读取课程体系 AI 课并按所选课程组合专业问题图谱', () => {
  const bioCtx = globalThis.AbilityDimensionModel.context(new URL('file:///workspace/index.html'), { majorName: '生物制造专业', schoolName: '内蒙古大学' })
  const bioCourses = m.aiCourses(bioCtx)
  assert.equal(bioCourses.length, 12)
  assert.ok(bioCourses.every(c => c.id && c.name && c.coreCount > 0 && c.pointCount > 0))
  const bioPartial = m.composeFromAiCourses(bioCtx, ['2515270070', '1915260340'])
  assert.equal(bioPartial.courses.length, 2)
  assert.equal(bioPartial.coreCount, 2)
  assert.ok(bioPartial.pointCount >= 6)
  const bioAll = m.composeFromAiCourses(bioCtx, bioCourses.map(c => c.id))
  assert.equal(bioAll.coreCount, 8)

  const consCourses = m.aiCourses(ctx)
  assert.equal(consCourses.length, 13)
  const consPartial = m.composeFromAiCourses(ctx, ['B261315', 'B261321'])
  assert.equal(consPartial.coreCount, 2)
  assert.ok(consPartial.items[0].points.length >= 3)

  assert.throws(() => m.composeFromAiCourses(bioCtx, []), /至少选择/)
  const otherCtx = globalThis.AbilityDimensionModel.context(new URL('file:///workspace/index.html?majorName=护理'))
  assert.equal(m.aiCourses(otherCtx).length, 0)
})

test('专业问题图谱 AI智能创建支持上传资料并直接生成落盘，不再提示联网受限或停留在草稿预览', async () => {
  const { readFileSync } = await import('node:fs')
  const elSrc = readFileSync(new URL('../src/professional-problem/element.js', import.meta.url), 'utf8')
  const cssSrc = readFileSync(new URL('../src/professional-problem/workspace.css', import.meta.url), 'utf8')
  const authorBlock = elSrc.slice(elSrc.indexOf('author(kind)'), elSrc.indexOf('addMaterials(fileList)'))
  const generateBlock = elSrc.slice(elSrc.indexOf('async generate('), elSrc.indexOf('apply(confirmed=false)'))
  const localBlock = elSrc.slice(elSrc.indexOf("case 'local':"), elSrc.indexOf("case 'template':"))
  assert.doesNotMatch(elSrc, /联网生成可在平台服务页面使用/)
  assert.doesNotMatch(elSrc, /按课程与岗位资料整理/)
  assert.match(authorBlock, /AI智能创建/)
  assert.match(authorBlock, /上传附件/)
  assert.match(authorBlock, /name="materials"/)
  assert.match(authorBlock, /补充要求/)
  assert.match(authorBlock, /name="focus"/)
  assert.doesNotMatch(authorBlock, /参考数据|平台已有，可多选|class="srcs"|class="chips"|data-pp="chip"|pp-ai-reuse-bar|pp-src/)
  assert.match(authorBlock, /开始生成/)
  assert.doesNotMatch(generateBlock, /pp-src|请至少勾选一项参考数据/)
  assert.match(generateBlock, /this\.applyGenerated\(/)
  assert.doesNotMatch(generateBlock, /this\.showPreview\(/)
  assert.match(localBlock, /this\.applyGenerated\(/)
  assert.doesNotMatch(localBlock, /this\.showPreview\(/)
  assert.match(cssSrc, /\.pp-dropzone/)
  assert.match(cssSrc, /\.pp-file-list/)
})

test('专业问题图谱在 file:// 下点击 AI智能创建可添加资料并点击开始生成直接落盘', async () => {
  const { readFileSync } = await import('node:fs')
  const vm = await import('node:vm')
  const modelSrc = readFileSync(new URL('../src/professional-problem/model.js', import.meta.url), 'utf8')
  const fishSrc = readFileSync(new URL('../src/professional-problem/fishbone.js', import.meta.url), 'utf8')
  const elementSrc = readFileSync(new URL('../src/professional-problem/element.js', import.meta.url), 'utf8')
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
    dispatchEvent() {},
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
  vm.runInContext(fishSrc, env)
  vm.runInContext(elementSrc, env)

  const el = new Element()
  el.input = { major: '生物制造专业', scope: 'imu::bio', courses: [], skills: [] }
  el.key = 'professional-problem:v1:imu::bio'
  el.saved = null
  el.original = structuredClone(items.slice(0, 2))
  el.items = []
  el.history = []
  el.expanded = vm.runInContext('new Set()', env)
  let rendered = 0
  let listHtml = ''
  let dropTitle = ''
  el.render = () => { rendered++ }
  el.querySelector = sel => {
    if (sel === 'dialog') return el._dialog || null
    if (sel === '.pp-file-list') return { set innerHTML(v) { listHtml = v } }
    if (sel === '.pp-dropzone strong') return { set textContent(v) { dropTitle = v } }
    if (sel === '.pp-dialog [name="focus"]') return { value: '聚焦发酵工艺放大难题' }
    return null
  }

  el.author('ai')
  assert.ok(el._dialog)
  assert.match(el._dialog.innerHTML, /AI智能创建/)
  assert.match(el._dialog.innerHTML, /上传附件/)
  assert.match(el._dialog.innerHTML, /name="materials"/)
  assert.match(el._dialog.innerHTML, /补充要求/)
  assert.match(el._dialog.innerHTML, /name="focus"/)
  assert.doesNotMatch(el._dialog.innerHTML, /参考数据|平台已有，可多选|class="srcs"|class="chips"|data-pp="chip"|pp-ai-reuse-bar|pp-src/)
  assert.match(el._dialog.innerHTML, /data-pp="local"[^>]*>开始生成</)
  assert.doesNotMatch(el._dialog.innerHTML, /联网生成可在平台服务页面使用/)

  el.addMaterials([{ name: '产业调研报告.docx', size: 4096 }])
  assert.equal(el.draft.files.length, 1)
  assert.match(listHtml, /产业调研报告\.docx/)
  assert.match(dropTitle, /已添加 1 份资料/)

  const genBtn = { dataset: { pp: 'local' }, closest: s => s === 'button[data-pp]' ? genBtn : null }
  el.onClick({ target: genBtn })
  assert.equal(el.items.length, 2)
  assert.ok(el.basis.materials.includes('产业调研报告.docx'))
  assert.equal(el.basis.focus, '聚焦发酵工艺放大难题')
  assert.equal(rendered, 1)
  assert.equal(el.draft, null)
})

test('成果页与工作台展示的专业问题图谱统一采用鱼骨图样式，不显示双翼视图切换', async () => {
  const { readFileSync } = await import('node:fs')
  const vm = await import('node:vm')
  const modelSrc = readFileSync(new URL('../src/professional-problem/model.js', import.meta.url), 'utf8')
  const fishSrc = readFileSync(new URL('../src/professional-problem/fishbone.js', import.meta.url), 'utf8')
  const wingsSrc = readFileSync(new URL('../src/professional-problem/wings.js', import.meta.url), 'utf8')
  const elementSrc = readFileSync(new URL('../src/professional-problem/element.js', import.meta.url), 'utf8')
  let Element
  const session = new Map([['professional-problem:view', 'wings']])
  const noopEl = () => ({
    style: {},
    clientWidth: 1200,
    clientHeight: 700,
    textContent: '',
    setAttribute() {},
    removeAttribute() {},
    addEventListener() {},
    querySelectorAll() { return [] },
    querySelector() { return null },
    insertAdjacentHTML() {},
  })
  const store = new Map([
    ['professional-problem:v1:imu::bio', JSON.stringify({ problems: items.slice(0, 2), basis: null })],
  ])
  const env = vm.createContext({
    HTMLElement: class {
      dataset = {}
      innerHTML = ''
      contains() { return true }
      querySelector(sel) {
        if (sel === '.pp-scene') return this._scene || (this._scene = noopEl())
        if (sel === '.pp-stage') return this._stage || (this._stage = noopEl())
        if (sel === '.pp-tools output') return this._output || (this._output = noopEl())
        return null
      }
      querySelectorAll() { return [] }
    },
    ResizeObserver: class { observe() {}; disconnect() {} },
    CustomEvent: class { constructor(type, init) { this.type = type; this.detail = init?.detail } },
    addEventListener() {},
    removeEventListener() {},
    dispatchEvent() {},
    customElements: { get() {}, define(_tag, ctor) { Element = ctor } },
    location: { protocol: 'file:', href: 'file:///workspace/index.html' },
    localStorage: { getItem: k => store.get(k) ?? null, setItem: (k, v) => store.set(k, v), removeItem: k => store.delete(k) },
    sessionStorage: { getItem: k => session.get(k) ?? null, setItem: (k, v) => session.set(k, v) },
    setTimeout() { return 1 },
    clearTimeout() {},
    structuredClone,
  })
  vm.runInContext(modelSrc, env)
  vm.runInContext(fishSrc, env)
  vm.runInContext(wingsSrc, env)
  vm.runInContext(elementSrc, env)

  const resultsEl = new Element()
  resultsEl.dataset.presentation = 'results'
  resultsEl.input = { major: '生物制造专业', scope: 'imu::bio', courses: [], skills: [] }
  resultsEl.bindCanvas = () => {}
  resultsEl.detail = () => {}
  resultsEl.load()

  assert.equal(resultsEl.viewMode, 'fishbone')
  assert.match(resultsEl.innerHTML, /data-layout="fishbone"/)
  assert.match(resultsEl.innerHTML, /aria-label="专业问题鱼骨图画布"/)
  assert.doesNotMatch(resultsEl.innerHTML, /pp-views|switch-view|双翼汇聚/)

  const switchBtn = { dataset: { pp: 'switch-view', view: 'wings' }, closest: s => s === 'button[data-pp]' ? switchBtn : null }
  resultsEl.onClick({ target: switchBtn })
  assert.equal(resultsEl.viewMode, 'fishbone')
  assert.match(resultsEl.innerHTML, /data-layout="fishbone"/)

  const workspaceEl = new Element()
  workspaceEl.input = { major: '生物制造专业', scope: 'imu::bio', courses: [], skills: [] }
  workspaceEl.bindCanvas = () => {}
  workspaceEl.detail = () => {}
  workspaceEl.load()

  assert.equal(workspaceEl.viewMode, 'fishbone')
  assert.match(workspaceEl.innerHTML, /<b>问题图谱<\/b>/)
  assert.match(workspaceEl.innerHTML, /data-layout="fishbone"/)
  assert.doesNotMatch(workspaceEl.innerHTML, /pp-views|switch-view|双翼汇聚/)
})

test('编辑弹窗移除编制依据与跨级跳转，问题维度支持自定义文字输入，并支持编辑起点与核心节点', async () => {
  const { readFileSync } = await import('node:fs')
  const vm = await import('node:vm')
  const modelSrc = readFileSync(new URL('../src/professional-problem/model.js', import.meta.url), 'utf8')
  const fishSrc = readFileSync(new URL('../src/professional-problem/fishbone.js', import.meta.url), 'utf8')
  const wingsSrc = readFileSync(new URL('../src/professional-problem/wings.js', import.meta.url), 'utf8')
  const elementSrc = readFileSync(new URL('../src/professional-problem/element.js', import.meta.url), 'utf8')

  // 1. Model & Fishbone support custom dimension text
  const customItems = structuredClone(items.slice(0, 2))
  customItems[0].dimension = '产教融合协同'
  const normalized = m.normalize(customItems)
  assert.equal(normalized[0].dimension, '产教融合协同')
  assert.equal(fish.meta('产教融合协同').key, 'custom')
  assert.ok(fish.meta('产教融合协同').color.startsWith('#'))
  const importReport = m.preview([], { cores: [{ cells: ['自定义维度问题？', '绿色低碳转型', '场景描述', '交付方案'] }], points: [] }, 'replace', '导入')
  assert.equal(importReport.issues.length, 0)
  assert.equal(importReport.items[0].dimension, '绿色低碳转型')

  // 2. Fishbone & Wings render custom hub metadata and editable state in edit mode
  const customMeta = { originTitle: '岗位痛点', originSubtitle: '企业 · 产线', hubTitle: '生物制造工程专业', hubSubtitle: '行业核心攻坚议题', hubSummary: '共 2 项核心议题' }
  const lEdit = fish.layout(normalized, true, new Set(), customMeta)
  const htmlEdit = fish.markup(lEdit, normalized, '生物制造专业', 's1', true, customMeta)
  assert.match(htmlEdit, /pp-hub-editable/)
  assert.match(htmlEdit, /生物制造工程专业/)
  assert.match(htmlEdit, /行业核心攻坚议题/)
  assert.match(htmlEdit, /共 2 项核心议题/)
  const htmlView = fish.markup(fish.layout(normalized, false, new Set(), customMeta), normalized, '生物制造专业', 's2', false, customMeta)
  assert.doesNotMatch(htmlView, /pp-hub-editable/)

  const wingsHtml = wings.markup(wings.layout(normalized, true), normalized, '生物制造专业', 'w1', true, customMeta)
  assert.match(wingsHtml, /pp-hub-editable/)
  assert.match(wingsHtml, /生物制造工程专业/)
  assert.match(wingsHtml, /行业核心攻坚议题/)

  // 3. Element modals & interactions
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
      querySelector() { return { focus() {} } },
    }
  }
  const env = vm.createContext({
    HTMLElement: class { dataset = {}; contains() { return true }; append(el) { this._dialog = el } },
    AbortController,
    CustomEvent: class { constructor(type, init) { this.type = type; this.detail = init?.detail } },
    dispatchEvent() {},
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
  vm.runInContext(fishSrc, env)
  vm.runInContext(wingsSrc, env)
  vm.runInContext(elementSrc, env)

  const el = new Element()
  el.input = { major: '生物制造专业', scope: 'imu::bio', courses: [], skills: [] }
  el.key = 'professional-problem:v1:imu::bio'
  el.saved = null
  el.original = structuredClone(items.slice(0, 2))
  el.items = structuredClone(items.slice(0, 2))
  el.basis = null
  el.graphMeta = {}
  el.edit = true
  el.history = []
  el.expanded = vm.runInContext('new Set()', env)
  el.render = () => {}

  const fieldValues = {}
  el.querySelector = sel => {
    if (sel === 'dialog') return el._dialog || null
    const mName = sel.match(/dialog \[name="([^"]+)"\]/)
    if (mName) return { value: fieldValues[mName[1]] ?? '' }
    return null
  }

  // Level-1 editor: custom text input for dimension, no source field, no editor links
  el.editor(0, null, false)
  assert.match(el._dialog.innerHTML, /<input type="text"[^>]*name="dimension"/)
  assert.doesNotMatch(el._dialog.innerHTML, /<select[^>]*name="dimension"/)
  assert.doesNotMatch(el._dialog.innerHTML, /编制依据|name="source"/)
  assert.doesNotMatch(el._dialog.innerHTML, /pp-editor-link|添加二级问题/)

  // Save with custom dimension text
  fieldValues.name = el.items[0].name
  fieldValues.dimension = '智能制造前沿'
  fieldValues.description = el.items[0].description
  fieldValues.answer = el.items[0].answer
  el.save()
  assert.equal(el.items[0].dimension, '智能制造前沿')

  // Level-3 editor: no source field, no 返回二级问题 / 添加四级问题
  el.editor(0, [0, 0], false)
  assert.doesNotMatch(el._dialog.innerHTML, /编制依据|name="source"/)
  assert.doesNotMatch(el._dialog.innerHTML, /返回二级问题|添加四级问题|pp-editor-link/)

  // Origin editor in edit mode
  const originBtn = { dataset: { pp: 'origin' }, closest: s => s === 'button[data-pp]' ? originBtn : null }
  el.onClick({ target: originBtn })
  assert.match(el._dialog.innerHTML, /name="originTitle"/)
  assert.match(el._dialog.innerHTML, /name="originSubtitle"/)
  fieldValues.originTitle = '产业真题'
  fieldValues.originSubtitle = '企业 · 现场'
  el.saveMeta('origin', false)
  assert.equal(el.graphMeta.originTitle, '产业真题')
  assert.equal(el.graphMeta.originSubtitle, '企业 · 现场')

  // Hub editor in edit mode
  const hubBtn = { dataset: { pp: 'hub' }, closest: s => s === 'button[data-pp]' ? hubBtn : null }
  el.onClick({ target: hubBtn })
  assert.match(el._dialog.innerHTML, /name="hubTitle"/)
  assert.match(el._dialog.innerHTML, /name="hubSubtitle"/)
  assert.match(el._dialog.innerHTML, /name="hubSummary"/)
  fieldValues.hubTitle = '合成生物制造专业'
  fieldValues.hubSubtitle = '产教攻关核心问题'
  fieldValues.hubSummary = '8 大议题 · 校企共研'
  el.saveMeta('hub', false)
  assert.equal(el.graphMeta.hubTitle, '合成生物制造专业')
  assert.equal(el.graphMeta.hubSubtitle, '产教攻关核心问题')
  assert.equal(el.graphMeta.hubSummary, '8 大议题 · 校企共研')

  // Undo restores previous graphMeta
  const undoBtn = { dataset: { pp: 'undo' }, closest: s => s === 'button[data-pp]' ? undoBtn : null }
  el.onClick({ target: undoBtn })
  assert.equal(el.graphMeta.hubTitle, undefined)
  assert.equal(el.graphMeta.originTitle, '产业真题')
})

test('专业问题图谱首屏挂载、同步注入 context 与数据填充均能触发鱼骨分阶段入场动画', async () => {
  const { readFileSync } = await import('node:fs')
  const vm = await import('node:vm')
  const modelSrc = readFileSync(new URL('../src/professional-problem/model.js', import.meta.url), 'utf8')
  const fishSrc = readFileSync(new URL('../src/professional-problem/fishbone.js', import.meta.url), 'utf8')
  const wingsSrc = readFileSync(new URL('../src/professional-problem/wings.js', import.meta.url), 'utf8')
  const presentationSrc = readFileSync(new URL('../src/app/graph-presentation.js', import.meta.url), 'utf8')
  const presentationCss = readFileSync(new URL('../src/app/graph-presentation.css', import.meta.url), 'utf8')
  const elementSrc = readFileSync(new URL('../src/professional-problem/element.js', import.meta.url), 'utf8')

  let Element
  const store = new Map()
  const rafQueue = []
  let svgAttrs = new Map()
  let svgClasses = new Set()

  const env = vm.createContext({
    HTMLElement: class {
      localName = 'professional-problem-graph'
      dataset = {}
      isConnected = true
      innerHTML = ''
      addEventListener() {}
      removeEventListener() {}
      dispatchEvent() {}
      querySelector(sel) {
        if (sel === 'svg.cx-svg') {
          return {
            offsetWidth: 960,
            setAttribute(k, v) { svgAttrs.set(k, v) },
            removeAttribute(k) { svgAttrs.delete(k) },
            hasAttribute(k) { return svgAttrs.has(k) },
            classList: {
              add: c => svgClasses.add(c),
              remove: c => svgClasses.delete(c),
              contains: c => svgClasses.has(c),
            },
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
    document: { addEventListener() {}, removeEventListener() {} },
    matchMedia: () => ({ matches: false, addEventListener() {}, removeEventListener() {} }),
    requestAnimationFrame: fn => { rafQueue.push(fn); return rafQueue.length },
    cancelAnimationFrame() {},
    setTimeout() { return 1 },
    clearTimeout() {},
    customElements: { get() {}, define(_tag, ctor) { Element = ctor } },
    location: { protocol: 'file:', href: 'file:///workspace/index.html?view=professional-problem-graph' },
    localStorage: {
      getItem: k => store.get(k) ?? null,
      setItem: (k, v) => store.set(k, v),
      removeItem: k => store.delete(k),
    },
    AbilityDimensionModel: {
      context: () => structuredClone(ctx),
    },
    structuredClone,
  })
  env.globalThis = env
  vm.runInContext(modelSrc, env)
  vm.runInContext(fishSrc, env)
  vm.runInContext(wingsSrc, env)
  vm.runInContext(presentationSrc, env)
  vm.runInContext(elementSrc, env)

  const el = new Element()
  el.bindCanvas = () => {}
  el.fit = () => {}
  el.paint = () => {}
  const origRender = el.render.bind(el)
  el.render = (...args) => {
    svgAttrs = new Map()
    svgClasses = new Set()
    return origRender(...args)
  }

  // 1. 首次挂载并同步更新 context
  el.connectedCallback()
  assert.equal(svgAttrs.get('data-graph-enter'), '')
  assert.equal(svgClasses.has('cx-enter'), true)
  el.context = { ...structuredClone(ctx), scope: ctx.scope + ':sync' }
  assert.equal(svgAttrs.get('data-graph-enter'), '')

  // 验证鱼骨 SVG 包含分阶段入场动画元素和顺序变量
  assert.match(el.innerHTML, /class="pb-spine-bar"/)
  assert.match(el.innerHTML, /class="pb-bone-main" pathLength="1"/)
  assert.match(el.innerHTML, /class="pb-twig" pathLength="1"/)
  assert.match(el.innerHTML, /class="pb-joint"/)
  assert.match(el.innerHTML, /class="cx-node hub"[^>]*><g class="cx-anim">/)
  assert.match(el.innerHTML, /class="cx-node pq1"[^>]*--pp-o:[^>]*><g class="cx-anim">/)
  assert.match(el.innerHTML, /class="cx-node pq2"[^>]*--pp-k:[^>]*><g class="cx-anim">/)

  // 2. 首帧后同视图重绘不重复播放入场动画
  while (rafQueue.length) rafQueue.shift()()
  el.render()
  assert.equal(svgAttrs.has('data-graph-enter'), false)

  // 3. 初始化清空后再次数据填充，重新触发入场动画
  el.initializeData()
  assert.equal(el.hasGraphData(), false)
  el.fillData()
  assert.equal(el.hasGraphData(), true)
  assert.equal(svgAttrs.get('data-graph-enter'), '')

  // 4. 样式规则匹配当前 SVG 鱼骨图并使用 backwards
  assert.match(presentationCss, /svg\.cx-svg\.pb\[data-graph-enter\] \.pb-spine-bar[\s\S]*backwards/)
  assert.match(presentationCss, /svg\.cx-svg\.pb\[data-graph-enter\] \.pbone:not\(\.gh\) \.pb-bone-main[\s\S]*backwards/)
  assert.match(presentationCss, /svg\.cx-svg\.pb\[data-graph-enter\] \.pq1 > \.cx-anim[\s\S]*backwards/)
  assert.match(presentationCss, /svg\.cx-svg\.pb\[data-graph-enter\] \.pq2 > \.cx-anim[\s\S]*backwards/)
})

test('鱼骨图图例第三项显示为问题维度', () => {
  for (const dark of [false, true]) {
    const legend = fish.legendMarkup(dark)
    assert.ok(legend.includes('>维度</text>'))
    assert.ok(legend.includes('问题维度'))
    assert.ok(!legend.includes('产业问题（重点）'))
    assert.ok(!legend.includes('>产业</text>'))
  }
})

test('专业问题图谱顶栏搜索仅按问题名称跨一至五级检索定位，不含课程字段', async () => {
  const { readFileSync } = await import('node:fs')
  const vm = await import('node:vm')
  const modelSrc = readFileSync(new URL('../src/professional-problem/model.js', import.meta.url), 'utf8')
  const fishboneSrc = readFileSync(new URL('../src/professional-problem/fishbone.js', import.meta.url), 'utf8')
  const elementSrc = readFileSync(new URL('../src/professional-problem/element.js', import.meta.url), 'utf8')

  let Element
  const env = vm.createContext({
    HTMLElement: class { localName = 'professional-problem-graph'; dataset = {}; contains() { return true }; getAttribute() { return null } },
    AbortController,
    CustomEvent: class { constructor(type, init) { this.type = type; this.detail = init?.detail } },
    customElements: { get() {}, define(_tag, ctor) { Element = ctor } },
    document: { createElement: () => ({}), addEventListener() {}, removeEventListener() {} },
    location: { protocol: 'http:', href: 'http://localhost/' },
    localStorage: { getItem: () => null, setItem() {}, removeItem() {} },
    matchMedia: () => ({ matches: false, addEventListener() {}, removeEventListener() {} }),
    addEventListener() {}, removeEventListener() {},
    requestAnimationFrame: () => 0, cancelAnimationFrame() {},
    structuredClone,
  })
  vm.runInContext(modelSrc, env)
  vm.runInContext(fishboneSrc, env)
  vm.runInContext(elementSrc, env)

  const fakeMenu = { hidden: true, innerHTML: '' }
  const fakeInput = { value: '', addEventListener() {} }
  const fakeClear = { hidden: true }
  const fakeCombo = { setAttribute() {} }
  const fakeStage = { clientWidth: 1200, clientHeight: 720, getBoundingClientRect: () => ({ width: 1200, height: 720 }) }

  const el = new Element()
  el.input = { major: '生物制造专业', scope: 'bio', courses: ['发酵工程'], skills: [] }
  el.items = [
    {
      name: '如何实现高密度发酵过程精准控制？',
      dimension: '产业发展',
      description: '涉及发酵工程课程内容',
      answer: '建立在线监测闭环',
      points: [
        {
          name: '溶氧与补料耦合延迟如何化解？',
          description: '',
          answer: '',
          points: [
            { name: '指数流加PID参数整定难题', description: '', answer: '', points: [] },
          ],
        },
      ],
    },
    {
      name: '如何降低下游纯化综合能耗？',
      dimension: '技术演进',
      description: '特种描述关键词',
      answer: '膜分离工艺优化',
      points: [],
    },
  ]
  el.expanded = vm.runInContext('new Set()', env)
  el.history = []
  el.edit = false
  el.activeDim = null
  el.emitDataState = () => {}
  el.bindCanvas = () => {}
  el.paint = () => {}
  el.fit = () => {}
  el.renderPop = () => {}
  el.querySelector = sel => {
    if (sel === '.pp-search-menu') return fakeMenu
    if (sel === '.pp-search-input') return fakeInput
    if (sel === '.pp-search-clear') return fakeClear
    if (sel === '.pp-search') return fakeCombo
    if (sel === '.cx-stage') return fakeStage
    return null
  }

  // 1. 建设端有数据时渲染搜索框，无课程文案
  el.render()
  assert.match(el.innerHTML, /class="pp-search"/)
  assert.match(el.innerHTML, /placeholder="搜索问题名称\.\.\."/)
  assert.doesNotMatch(el.innerHTML, /按课程|所属课程|课程筛选/)

  // 2. 只读成果页同样渲染搜索框
  el.dataset.presentation = 'results'
  el.render()
  assert.match(el.innerHTML, /class="pp-search"/)
  delete el.dataset.presentation

  // 3. 空查询列出全部一级问题
  const emptyList = el.searchItems('')
  assert.equal(emptyList.length, 2)
  assert.equal(emptyList[0].tag, '一级问题')
  assert.match(emptyList[0].meta, /产业发展/)

  // 4. 仅匹配问题名称，忽略描述与课程名
  assert.equal(el.searchItems('发酵工程').length, 0)
  assert.equal(el.searchItems('特种描述关键词').length, 0)
  const subHits = el.searchItems('PID')
  assert.equal(subHits.length, 1)
  assert.equal(subHits[0].tag, '三级问题')
  assert.equal(subHits[0].i, 0)
  assert.deepEqual([...subHits[0].path], [0, 0])
  assert.match(subHits[0].meta, /如何实现高密度发酵过程精准控制/)

  // 5. 无结果提示不含课程
  el.searchQuery = '不存在的问题'
  el.searchOpen = true
  el.renderSearchMenu()
  assert.equal(fakeMenu.hidden, false)
  assert.match(fakeMenu.innerHTML, /未找到匹配的问题/)
  assert.doesNotMatch(fakeMenu.innerHTML, /课程/)

  // 6. 选中三级问题自动展开上级分支并高亮目标、弱化其他分支
  el.pickSearchItem(subHits[0])
  assert.equal(el.searchQuery, '指数流加PID参数整定难题')
  assert.equal(el.searchMatch.kind, 'point')
  assert.equal(el.searchMatch.i, 0)
  assert.ok(el.expanded.has('0/'))
  assert.ok(el.expanded.has('0/0'))
  assert.match(el.innerHTML, /is-search-match/)
  assert.match(el.innerHTML, /dim/)

  // 7. 清空搜索恢复总览
  el.clearSearch()
  assert.equal(el.searchQuery, '')
  assert.equal(el.searchMatch, null)
  assert.equal(el.selected, null)

  // 8. 空图谱不渲染搜索框
  el.items = []
  el.render()
  assert.doesNotMatch(el.innerHTML, /class="pp-search"/)
})
