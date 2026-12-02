import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import XLSX from 'xlsx'
import '../src/knowledge-domain/workbook.js'
import '../src/knowledge-domain/atlas.js'

globalThis.XLSX = XLSX
const { read, apply, errorWorkbook } = globalThis.KnowledgeDomainWorkbook
const template = readFileSync(new URL('../src/knowledge-domain/知识领域图谱导入模板.xlsx', import.meta.url))
const atlasOf = graph => globalThis.KnowledgeDomainAtlas.build(graph.major, graph.courses, graph.goalPlan, [], graph.atlasChanges)
const row = (...cells) => ({ at: '第 3 行', cells })
const pathRow = (names, note = '') => row(...Array.from({length: 10}, (_, i) => names[i] || ''), note, '', '', '', '')

test('导出当前三表数据，编辑、多领域、深层路径和同名点关系可重新导入', () => {
  const graph = {major: '当前专业', courses: [
    {name: '编辑课程', source: '课程知识建议稿（待审核）', domain: '领域甲', topics: [{name: '单元甲', points: ['同名点', '深层 › 末级点', '未归属点'],
      manualPointDomains: {0: ['领域甲', '领域乙'], 2: []}, pointNotes: {0: {description: '编辑说明', tags: '重点:核心', civic: '社会责任', design: '案例讨论'}}}]},
    {name: '课程乙', domain: '领域乙', topics: [{name: '单元乙', sections: [{name: '主题乙', points: ['同名点']}]}]},
    {name: '空课程', outsideDomains: true, topics: []}
  ], relations: [{from: [0,0,null,0], to: [1,0,0,0], label: '先修', reason: '课程衔接'}],
  atlasChanges: {domains: {'领域甲': {name: '编辑领域', description: '领域说明'}, '删除领域': {added: true, deleted: true, name: '删除领域'}, '空领域': {added: true, name: '空领域'}},
    goals: {g: {added: true, name: '编辑目标', text: '完整正文', domains: ['领域甲', '领域乙']}, g2: {added: true, name: '独立目标', text: '独立正文', domains: []}}}}
  const before = JSON.stringify(graph)
  const book = globalThis.KnowledgeDomainWorkbook.exportWorkbook(graph, atlasOf(graph))
  assert.deepEqual(book.SheetNames, ['课程群图谱', '知识领域关系', '培养目标'])
  const original = XLSX.read(template)
  for (const name of book.SheetNames) assert.deepEqual(
    XLSX.utils.sheet_to_json(book.Sheets[name], {header: 1})[1], XLSX.utils.sheet_to_json(original.Sheets[name], {header: 1})[1])
  const data = read(XLSX.write(book, {type: 'buffer', bookType: 'xlsx'}))
  assert(data.课程群图谱.some(r => r.cells[10] === '编辑说明' && r.cells[11] === '重点:核心' && r.cells[13] === '社会责任' && r.cells[14] === '案例讨论'))
  assert(data.课程群图谱.some(r => r.cells.slice(0,4).join('/') === '编辑课程/单元甲/深层/末级点'))
  assert(data.课程群图谱.some(r => r.cells[0] === '编辑课程' && r.cells[10].includes('课程知识建议稿（待审核）')))
  assert.equal(data.培养目标.length, 3)
  assert(!data.知识领域关系.some(r => r.cells[0] === '删除领域'))
  const errors = []
  const restored = apply(data, 'replace', graph, atlasOf(graph), graph.major, errors)
  assert.deepEqual(errors, [])
  assert.deepEqual(restored.courses.map(c => c.name), ['编辑课程', '课程乙', '空课程'])
  assert.equal(restored.relations.length, 1)
  assert.equal(restored.relations[0].to[0], 1)
  const atlas = atlasOf(restored)
  assert.deepEqual(globalThis.KnowledgeDomainAtlas.relatedDomains(atlas, [0,0,null,0]).map(i => atlas.domains[i].name), ['编辑领域', '领域乙'])
  const outside = restored.courses[0].topics[0].points.indexOf('未归属点')
  assert(outside >= 0)
  assert.deepEqual(globalThis.KnowledgeDomainAtlas.relatedDomains(atlas, [0,0,null,outside]), [])
  assert.equal(atlas.goals.find(g => g.title === '编辑目标').domains.length, 2)
  assert(atlas.domains.some(d => d.name === '空领域'))
  assert.equal(JSON.stringify(graph), before)
})

test('课程群底图导出不补造领域或培养目标', () => {
  const graph = {major: '当前专业', courses: [{name: '课程', topics: [{name: '课程知识点', importDirectPoints: true, points: ['知识点']}]}]}
  const book = globalThis.KnowledgeDomainWorkbook.exportWorkbook(graph, globalThis.KnowledgeDomainAtlas.build(graph.major, [], null))
  const data = read(XLSX.write(book, {type: 'buffer', bookType: 'xlsx'}))
  assert.deepEqual(data.课程群图谱.map(r => r.cells.slice(0,3)), [['课程','',''], ['课程','知识点','']])
  assert.deepEqual(data.培养目标, [])
  assert(data.知识领域关系.every(r => !r.cells[0]))
})

test('模板往返保留空分支、中间节点领域及每条关联独立说明', () => {
  const graph = {major: '当前专业', courses: [
    {name: '课程甲', domain: '领域甲', topics: [{name: '空单元', points: []}, {name: '单元乙', domain: '领域乙', sections: [{name: '空主题', points: []}, {name: '主题', points: ['知识点甲'], pointNotes: {0: {description: '知识说明'}}}]}]},
    {name: '课程乙', domain: '领域乙', topics: [{name: '单元', points: ['知识点乙', '知识点丙']}]}
  ], relations: [
    {from: [0,1,1,0], to: [1,0,null,0], label: '先修', reason: '第一条关联说明'},
    {from: [0,1,1,0], to: [1,0,null,1], label: '相关', reason: '第二条关联说明'}
  ]}
  const bytes = XLSX.write(globalThis.KnowledgeDomainWorkbook.exportWorkbook(graph, atlasOf(graph)), {type: 'buffer', bookType: 'xlsx'})
  const restored = apply(read(bytes), 'add', null, null, graph.major)
  assert.equal(restored.courses[0].topics[0].name, '空单元')
  assert.deepEqual(restored.courses[0].topics[0].points, [])
  assert.equal(restored.courses[0].topics[1].sections[0].name, '空主题')
  assert.deepEqual(restored.courses[0].topics[1].sections[0].points, [])
  assert.equal(restored.courses[0].topics[1].domain, '领域乙')
  assert.deepEqual(restored.relations.map(e => e.reason), ['第一条关联说明', '第二条关联说明'])
  assert.equal(restored.courses[0].topics[1].sections[1].pointNotes[0].description, '知识说明')
})

test('合法名称中的逗号和冒号不截断导出关联，原空知识说明保持为空', () => {
  const graph = {major: '当前专业', courses: [
    {name: '课程，甲', topics: [{name: '单元', points: ['知识点甲']}]},
    {name: '课程乙', topics: [{name: '单元', points: ['知识点，应用']}]}
  ], relations: [{from: [0,0,null,0], to: [1,0,null,0], label: '关联，类型:甲', reason: '独立说明'}]}
  const book = globalThis.KnowledgeDomainWorkbook.exportWorkbook(graph, atlasOf(graph))
  const restored = apply(read(XLSX.write(book, {type: 'buffer', bookType: 'xlsx'})), 'add', null, null, graph.major)
  assert.equal(restored.relations[0].label, '关联，类型:甲')
  assert.equal(restored.relations[0].reason, '独立说明')
  assert.equal(restored.courses[0].topics[0].pointNotes[0].description, undefined)
})

test('下载模板可导入课程、跨课程关联、跨领域知识点及培养目标', () => {
  const data = read(template)
  assert(data.知识领域关系.length > 0)
  for (const { cells } of data.知识领域关系) {
    assert.equal(cells.length, 4)
    assert(cells.every(Boolean))
  }
  const graph = apply(data, 'add', null, null, '当前专业')
  const atlas = atlasOf(graph)
  assert.equal(graph.major, '当前专业')
  assert.equal(graph.courses.length, 3)
  assert.equal(graph.relations.length, 1)
  assert.equal(atlas.domains.length, 2)
  assert.equal(atlas.memberships.size, 1)
  assert.equal(atlas.goals[0].domains.length, 2)
  assert.equal(atlas.goals.length, 2)
  assert.equal(atlas.goals[0].source, undefined)
  const outside = graph.courses.findIndex(c => c.name === '计算机专业导论')
  assert.deepEqual(globalThis.KnowledgeDomainAtlas.relatedDomains(atlas, [outside, null, null, null]), [])
  assert(atlas.unassigned.has([outside, 0, null, 0].join('/')))
})

test('新增保留已编辑字段，仅更新跳过新节点，覆盖以文件为准', () => {
  const data = read(template)
  const original = apply(data, 'add', null, null, '当前专业')
  const atlas = atlasOf(original)
  const changed = structuredClone(data)
  changed.培养目标[0].cells[1] = '更新后的目标正文'
  changed.课程群图谱.push(pathRow(['新课程', '新增知识点']))
  const added = apply(changed, 'add', original, atlas, original.major)
  assert.equal(added.courses.length, 4)
  assert.equal(atlasOf(added).goals[0].text, atlas.goals[0].text)
  const updated = apply(changed, 'update', original, atlas, original.major)
  assert.equal(updated.courses.length, 3)
  assert.equal(atlasOf(updated).goals[0].text, '更新后的目标正文')
  assert.equal(added.relations.length, 1)
  assert.equal(original.courses.length, 3)
  const replacement = apply({ 课程群图谱: [pathRow(['替换课程', '知识点'])], 知识领域关系: [], 培养目标: [] }, 'replace', original, atlas, original.major)
  assert.deepEqual(replacement.courses.map(c => c.name), ['替换课程'])
  assert.equal(atlasOf(replacement).goals.length, 0)
})

test('错误的关联行不能部分写入，完整路径区分同名知识点', () => {
  const data = read(template)
  const original = apply(data, 'add', null, null, '当前专业')
  const snapshot = JSON.stringify(original)
  data.课程群图谱.push(pathRow(['程序设计基础', '其他单元', '选择结构']))
  data.知识领域关系.push(row('程序设计方法', '', '程序设计基础', '选择结构'))
  const errors = []
  apply(data, 'add', original, atlasOf(original), original.major, errors)
  assert.deepEqual(errors.map(e => e.message), ['同名知识点须填写上级路径。'])
  assert.equal(JSON.stringify(original), snapshot)
  data.知识领域关系.at(-1).cells[3] = '其他单元 › 选择结构'
  errors.length = 0
  apply(data, 'add', original, atlasOf(original), original.major, errors)
  assert.deepEqual(errors, [])
})

test('按本工作簿校验引用，错误工作簿保留原表行号、附加字段及逐行提示', () => {
  const original = apply(read(template), 'add', null, null, '当前专业')
  const book = XLSX.read(template)
  book.Sheets.课程群图谱 = XLSX.utils.aoa_to_sheet([
    [], read(template).课程群图谱[0].header, ['数据结构', '线性表', '顺序表遍历'],
  ])
  book.Sheets.知识领域关系 = XLSX.utils.aoa_to_sheet([
    [], ['课程名称', '知识点', '知识领域*', '领域说明', '备注'],
    ['数据结构', '顺序表遍历', '数据结构与算法'],
    ['数据结构', '选择结构', '无效领域', '', '原备注'],
    [], ['程序设计基础', '', '程序设计方法'],
  ])
  book.Sheets.培养目标 = XLSX.utils.aoa_to_sheet([
    [], ['培养目标*', '目标内容*', '关联知识领域'],
    ['软件设计与实现', '目标正文', '数据结构与算法'],
    ['软件设计与实现', '目标正文', '程序设计方法'],
    ['无效目标', '内容', '无效领域'], ['独立目标', '目标内容', ''],
  ])
  const tables = read(XLSX.write(book, {type: 'buffer', bookType: 'xlsx'}))
  for (const mode of ['add', 'replace', 'update']) {
    const errors = []
    const graph = apply(tables, mode, original, atlasOf(original), original.major, errors)
    const atlas = atlasOf(graph)
    assert(!atlas.domains.some(d => d.name === '无效领域'))
    assert(!atlas.goals.some(g => g.title === '无效目标'))
    assert(atlas.goals.some(g => g.title === '软件设计与实现' && g.domains.length))
    if (mode !== 'update') assert(atlas.goals.some(g => g.title === '独立目标' && !g.domains.length))
    assert.deepEqual(errors.map(e => e.row.number), [4, 6, 4, 5])
    const report = XLSX.read(XLSX.write(errorWorkbook(errors), {type: 'buffer', bookType: 'xlsx'}))
    assert.deepEqual(report.SheetNames, ['知识领域关系', '培养目标'])
    const domain = report.Sheets.知识领域关系, goal = report.Sheets.培养目标
    assert.equal(domain.E4.v, '原备注')
    assert.equal(domain.F2.v, '错误信息')
    assert.equal(domain.F6.v, '该课程/知识点未在「课程群图谱」中存在。')
    assert.equal(domain.F3, undefined)
    assert.equal(goal.D4.v, '该知识点领域未在「知识领域关系」中存在。')
    assert.equal(goal.D5.v, goal.D4.v)
    assert.equal(goal.D3, undefined)
  }
})

test('旧四列表的来源和单元格多领域可以读取，新表每行一个领域', () => {
  const book = XLSX.read(template)
  const goal = book.Sheets.培养目标
  XLSX.utils.sheet_add_aoa(goal, [['程序设计方法\n数据结构与算法']], {origin: 'C3'})
  const load = () => read(XLSX.write(book, {type: 'buffer', bookType: 'xlsx'}))
  const issues = []
  apply(load(), 'add', null, null, '当前专业', issues)
  assert.deepEqual(issues.map(e => e.message), ['每行只能填写一个关联知识领域。'])
  XLSX.utils.sheet_add_aoa(goal, [['目标来源'], ['专业培养方案']], {origin: 'D2'})
  const errors = []
  const atlas = atlasOf(apply(load(), 'add', null, null, '当前专业', errors))
  assert.deepEqual(errors, [])
  assert.equal(atlas.goals[0].source, '专业培养方案')
  assert.equal(atlas.goals[0].domains.length, 2)
})

test('只有无效引用时也保留所有错误行，原图谱不被覆盖', () => {
  const original = apply(read(template), 'add', null, null, '当前专业')
  const snapshot = JSON.stringify(original)
  const errors = []
  assert.throws(() => apply({课程群图谱: [], 知识领域关系: [row('领域', '', '未知课程', '')],
    培养目标: [row('目标', '正文', '领域')]}, 'replace', original, atlasOf(original), original.major, errors), /至少一门课程/)
  assert.equal(errors.length, 2)
  assert.equal(JSON.stringify(original), snapshot)
})

test('更新一个领域外知识点保留课程其他有效归属', () => {
  const data = read(template)
  // 旧格式允许把整门课程关联到领域。
  data.知识领域关系.push(row('程序设计方法', '涵盖程序控制结构、函数及模块化设计。', '程序设计基础', ''))
  const original = apply(data, 'add', null, null, '当前专业')
  data.知识领域关系 = [row('', '', '程序设计基础', '选择结构')]
  data.培养目标 = []
  const atlas = atlasOf(apply(data, 'update', original, atlasOf(original), original.major))
  const related = path => globalThis.KnowledgeDomainAtlas.relatedDomains(atlas, path).map(i => atlas.domains[i].name)
  assert.deepEqual(related([0, 0, null, 0]), [])
  assert.deepEqual(related([0, 0, null, 1]), ['程序设计方法'])
  assert.deepEqual(related([0, null, null, null]), ['程序设计方法'])
})

test('同名目标正文冲突仅跳过冲突行', () => {
  const data = read(template)
  data.培养目标[1].cells[1] = '不同正文'
  const errors = []
  const atlas = atlasOf(apply(data, 'add', null, null, '当前专业', errors))
  assert.deepEqual(errors.map(e => e.message), ['同一培养目标的目标内容须保持一致。'])
  assert.equal(atlas.goals[0].domains.length, 1)
  assert.equal(atlas.goals.length, 2)
})
