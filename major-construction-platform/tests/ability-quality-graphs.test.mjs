import assert from 'node:assert/strict'
import test from 'node:test'
import XLSX from 'xlsx'
import '../src/ability-dimension/model.js'
import '../src/quality-goal/model.js'
import {handleQualityGoalRequest} from '../src/server/quality-goal.js'

const ability = globalThis.AbilityDimensionModel
const quality = globalThis.QualityGoalModel

test('能力工作簿采用能力关系与能力信息两表精简结构，支持七级下钻与旧模板兼容', () => {
  const path = ['工程表达', '建模', '轴网定位', '核对', '复验', '记录', '归档']
  const tree = ability.fromSheet([ability.levels, path, ['工程表达', '识图', '图纸定位']])
  tree[0].children[0].course = '建筑信息建模'
  tree[0].children[0].children[0].description = '按轴网定位'

  const book = ability.workbook(XLSX, tree)
  assert.deepEqual(book.SheetNames, ['能力关系', '能力信息'])
  assert.deepEqual(XLSX.utils.sheet_to_json(book.Sheets['能力关系'], { header: 1 })[1], ['能力名称*', '上级能力'])
  assert.deepEqual(XLSX.utils.sheet_to_json(book.Sheets['能力信息'], { header: 1 })[1], ['能力名称*', '能力描述'])

  const result = ability.fromWorkbook(book, XLSX)
  const expected = structuredClone(tree)
  delete expected[0].children[0].course
  assert.deepEqual(result, expected)

  // 支持子节点写在父节点之前，并校验异常场景
  const makeBook = (relationRows, infoRows) => {
    const wb = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet([['能力名称*', '上级能力'], ...relationRows]), '能力关系')
    if (infoRows) XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet([['能力名称*', '能力描述'], ...infoRows]), '能力信息')
    return wb
  }
  const reordered = ability.fromWorkbook(
    makeBook([['子能力', '核心能力'], ['核心能力', '']], [['子能力', '实体说明']]),
    XLSX,
  )
  assert.deepEqual(reordered, [{ name: '核心能力', children: [{ name: '子能力', description: '实体说明', children: [] }] }])
  assert.throws(() => ability.fromWorkbook(makeBook([['子能力', '不存在的上级']]), XLSX), /找不到上级能力/)
  assert.throws(() => ability.fromWorkbook(makeBook([['甲', '乙'], ['乙', '甲']]), XLSX), /循环引用/)
  assert.throws(() => ability.fromWorkbook(makeBook([['核心', ''], ['子项', '核心'], ['子项', '核心']]), XLSX), /重复/)
  assert.throws(() => ability.fromWorkbook(makeBook([['核心', '']], [['不存在', '说明']]), XLSX), /不存在/)

  // 兼容旧版「能力路径 + 节点信息」工作簿导入
  const legacyBook = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(legacyBook, XLSX.utils.aoa_to_sheet([ability.levels, ['核心能力', '支撑能力']]), '能力路径')
  XLSX.utils.book_append_sheet(
    legacyBook,
    XLSX.utils.aoa_to_sheet([[...ability.levels, '所属课程', '节点描述'], ['核心能力', '支撑能力', '', '', '', '', '', '旧课程', '旧描述']]),
    '节点信息',
  )
  const legacyResult = ability.fromWorkbook(legacyBook, XLSX)
  assert.equal(legacyResult[0].children[0].description, '旧描述')
  assert.equal(legacyResult[0].children[0].course, '旧课程')
})

test('素质工作簿往返保留目标与素质点，增量导入保留已有点', () => {
  const goals = [{name:'职业伦理',description:'遵守行业规范',points:[{name:'诚信记录',description:'保留原始记录'}]}]
  assert.deepEqual(quality.fromWorkbook(quality.workbook(XLSX, goals), XLSX), goals)
  const next = quality.merge(goals,[{name:'职业伦理',description:'',points:[{name:'报告偏差',description:''}]}])
  assert.equal(next[0].description,'遵守行业规范')
  assert.deepEqual(next[0].points.map(point => point.name),['诚信记录','报告偏差'])
  assert.equal(goals[0].points.length,1)
})

test('AI 增量编制只增加节点并保留已审核的描述', () => {
  const current = [{name:'职业伦理',description:'教师编制',points:[
    {name:'诚信记录',description:'如实记录原始数据'},
  ]}]
  const incoming = [{name:'职业伦理',description:'生成的描述',points:[
    {name:'诚信记录',description:'生成的描述'},
    {name:'职业规范',description:'按规范提交记录'},
  ]}]
  const [result] = quality.merge(current,incoming,true)
  assert.equal(result.description,'教师编制')
  assert.deepEqual(result.points,[current[0].points[0],incoming[0].points[1]])
})

test('能力与素质标准导入模板采用两行头结构且可直接导入解析', async () => {
  const { readFileSync } = await import('node:fs')
  const abilityBook = XLSX.read(readFileSync(new URL('../src/ability-dimension/能力图谱导入模板.xlsx', import.meta.url)), { type: 'buffer' })
  assert.deepEqual(abilityBook.SheetNames, ['能力关系', '能力信息'])
  assert.deepEqual(XLSX.utils.sheet_to_json(abilityBook.Sheets['能力关系'], { header: 1 })[1], ['能力名称*', '上级能力'])
  assert.deepEqual(XLSX.utils.sheet_to_json(abilityBook.Sheets['能力信息'], { header: 1 })[1], ['能力名称*', '能力描述'])
  const abilityTree = ability.fromWorkbook(abilityBook, XLSX)
  assert.ok(abilityTree.length >= 2)
  assert.ok(ability.metadata(abilityTree).some(item => item.description))
  assert.ok(ability.metadata(abilityTree).every(item => !item.course))

  const qualityBook = XLSX.read(readFileSync(new URL('../src/quality-goal/素质目标图谱导入模板.xlsx', import.meta.url)), { type: 'buffer' })
  assert.deepEqual(qualityBook.SheetNames, ['素质目标', '素质点'])
  assert.deepEqual(XLSX.utils.sheet_to_json(qualityBook.Sheets['素质目标'], { header: 1 })[1], ['素质目标名称*', '素质目标描述*'])
  assert.deepEqual(XLSX.utils.sheet_to_json(qualityBook.Sheets['素质点'], { header: 1 })[1], ['所属素质目标*', '素质点名称*', '上级素质点', '素质点描述*'])
  const qualityGoals = quality.fromWorkbook(qualityBook, XLSX)
  assert.ok(qualityGoals.length >= 2)
  assert.ok(quality.stats(qualityGoals).depth >= 2)
})

test('素质生成将选定资料交给模型并返回标准节点结构', async () => {
  const data = {major:'智能建造工程',focus:'过程追溯',scale:'lite',sources:[{name:'培养方案',text:'如实提交测量记录。'}]}
  const makeRequest = body => new Request('http://localhost/api/quality-goal',{method:'POST',body:JSON.stringify(body)})
  const mock = async (_url,options) => {
    assert.deepEqual(JSON.parse(JSON.parse(options.body).input),data)
    return Response.json({output:[{type:'message',content:[{type:'output_text',text:JSON.stringify({
      goals:[{name:'职业伦理',description:'遵守行业规范',points:[{name:'诚信记录',description:'保留原始数据'}]}],
    })}]}]})
  }
  const env = {OPENAI_API_KEY:'test-only'}
  const response = await handleQualityGoalRequest(makeRequest(data),env,mock)
  assert.equal(response.status,200)
  const [result] = (await response.json()).goals
  assert.equal(result.name,'职业伦理')
  assert.equal(result.points[0].name,'诚信记录')
  assert.equal('source' in result,false)
  assert.equal('source' in result.points[0],false)
  assert.equal((await handleQualityGoalRequest(makeRequest({...data,sources:[]}),env,mock)).status,400)
})
