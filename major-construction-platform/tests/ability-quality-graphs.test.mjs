import assert from 'node:assert/strict'
import test from 'node:test'
import XLSX from 'xlsx'
import '../src/ability-dimension/model.js'
import '../src/quality-goal/model.js'
import {handleQualityGoalRequest} from '../src/server/quality-goal.js'

const ability = globalThis.AbilityDimensionModel
const quality = globalThis.QualityGoalModel

test('能力工作簿采用单表三列精简结构，支持七级下钻与旧模板兼容', () => {
  const path = ['工程表达', '建模', '轴网定位', '核对', '复验', '记录', '归档']
  const tree = ability.fromSheet([ability.levels, path, ['工程表达', '识图', '图纸定位']])
  tree[0].children[0].course = '建筑信息建模'
  tree[0].children[0].children[0].description = '按轴网定位'

  const book = ability.workbook(XLSX, tree)
  assert.deepEqual(book.SheetNames, ['能力图谱'])
  assert.deepEqual(XLSX.utils.sheet_to_json(book.Sheets['能力图谱'], { header: 1 })[1], ['能力名称*', '上级能力', '能力描述'])

  const result = ability.fromWorkbook(book, XLSX)
  const expected = structuredClone(tree)
  delete expected[0].children[0].course
  assert.deepEqual(result, expected)

  // 支持子节点写在父节点之前，并校验异常场景
  const makeSingleBook = rows => {
    const wb = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet([['能力名称*', '上级能力', '能力描述'], ...rows]), '能力图谱')
    return wb
  }
  const reordered = ability.fromWorkbook(
    makeSingleBook([['子能力', '核心能力', '实体说明'], ['核心能力', '', '']]),
    XLSX,
  )
  assert.deepEqual(reordered, [{ name: '核心能力', children: [{ name: '子能力', description: '实体说明', children: [] }] }])
  assert.throws(() => ability.fromWorkbook(makeSingleBook([['子能力', '不存在的上级', '']]), XLSX), /找不到上级能力/)
  assert.throws(() => ability.fromWorkbook(makeSingleBook([['甲', '乙', ''], ['乙', '甲', '']]), XLSX), /循环引用/)
  assert.throws(() => ability.fromWorkbook(makeSingleBook([['核心', '', ''], ['子项', '核心', ''], ['子项', '核心', '']]), XLSX), /重复/)
  assert.throws(() => ability.fromWorkbook(makeSingleBook([['核心', '', '字'.repeat(1201)]]), XLSX), /超过 1200 字/)
  assert.throws(() => ability.fromWorkbook(makeSingleBook([['核心', '', '', '多余列']]), XLSX), /多余列/)

  // 不同范围的能力之间没有重名校验：支持跨分支同名、路径消歧、紧邻同名上级及各自独立描述
  const crossScopeTree = ability.fromWorkbook(
    makeSingleBook([
      ['核心A', '', ''],
      ['数据分析', '核心A', '核心A下的数据分析'],
      ['紧邻子项A', '数据分析', ''],
      ['核心B', '', ''],
      ['数据分析', '核心B', '核心B下的数据分析'],
      ['紧邻子项B', '数据分析', ''],
      ['路径子项A', '核心A > 数据分析', ''],
    ]),
    XLSX,
  )
  assert.equal(crossScopeTree.length, 2)
  assert.equal(crossScopeTree[0].children[0].name, '数据分析')
  assert.equal(crossScopeTree[0].children[0].description, '核心A下的数据分析')
  assert.deepEqual(crossScopeTree[0].children[0].children.map(c => c.name), ['紧邻子项A', '路径子项A'])
  assert.equal(crossScopeTree[1].children[0].name, '数据分析')
  assert.equal(crossScopeTree[1].children[0].description, '核心B下的数据分析')
  assert.deepEqual(crossScopeTree[1].children[0].children.map(c => c.name), ['紧邻子项B'])

  // 含跨分支同名能力及不同描述的树经 workbook() -> fromWorkbook() 往返完全一致
  const roundTripBook = ability.workbook(XLSX, crossScopeTree)
  assert.deepEqual(roundTripBook.SheetNames, ['能力图谱'])
  assert.deepEqual(ability.fromWorkbook(roundTripBook, XLSX), crossScopeTree)
  const rtRows = XLSX.utils.sheet_to_json(roundTripBook.Sheets['能力图谱'], { header: 1 })
  assert.ok(rtRows.some(r => r[0] === '路径子项A' && r[1] === '核心A > 数据分析'))
  assert.ok(rtRows.some(r => r[0] === '数据分析' && r[1] === '核心A' && r[2] === '核心A下的数据分析'))
  assert.ok(rtRows.some(r => r[0] === '数据分析' && r[1] === '核心B' && r[2] === '核心B下的数据分析'))

  // 兼容旧版「能力关系 + 能力信息」双表工作簿导入
  const legacyTwoSheetBook = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(legacyTwoSheetBook, XLSX.utils.aoa_to_sheet([['能力名称*', '上级能力'], ['核心能力', ''], ['支撑能力', '核心能力']]), '能力关系')
  XLSX.utils.book_append_sheet(legacyTwoSheetBook, XLSX.utils.aoa_to_sheet([['能力名称*', '能力描述'], ['支撑能力', '双表旧描述']]), '能力信息')
  const legacyTwoSheetResult = ability.fromWorkbook(legacyTwoSheetBook, XLSX)
  assert.equal(legacyTwoSheetResult[0].children[0].description, '双表旧描述')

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

test('素质工作簿往返保留目标与素质点及总目标底座，增量导入保留已有点', () => {
  const goals = [{name:'职业伦理',description:'遵守行业规范',points:[{name:'诚信记录',description:'保留原始记录'}]}]
  const hub = {title:'培根铸魂',subtitle:'工程素养体系',foundation:'以工匠精神为引领'}
  const bookNoHub = quality.workbook(XLSX, goals)
  assert.deepEqual(bookNoHub.SheetNames, ['素质关系', '素质信息', '总目标与价值底座'])
  assert.deepEqual(quality.parseWorkbook(bookNoHub, XLSX), { goals, hub: null })
  assert.deepEqual(quality.fromWorkbook(bookNoHub, XLSX), goals)

  const bookWithHub = quality.workbook(XLSX, goals, hub)
  assert.deepEqual(quality.parseWorkbook(bookWithHub, XLSX), { goals, hub })
  assert.deepEqual(quality.fromWorkbook(bookWithHub, XLSX), goals)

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
  assert.deepEqual(abilityBook.SheetNames, ['能力图谱'])
  assert.deepEqual(XLSX.utils.sheet_to_json(abilityBook.Sheets['能力图谱'], { header: 1 })[1], ['能力名称*', '上级能力', '能力描述'])
  assert.match(XLSX.utils.sheet_to_json(abilityBook.Sheets['能力图谱'], { header: 1 })[0][0], /不同范围的能力之间没有重名校验/)
  const abilityTree = ability.fromWorkbook(abilityBook, XLSX)
  assert.ok(abilityTree.length >= 2)
  assert.ok(ability.metadata(abilityTree).some(item => item.description))
  assert.ok(ability.metadata(abilityTree).every(item => !item.course))

  const qualityBook = XLSX.read(readFileSync(new URL('../src/quality-goal/素质目标图谱导入模板.xlsx', import.meta.url)), { type: 'buffer' })
  assert.deepEqual(qualityBook.SheetNames, ['素质关系', '素质信息', '总目标与价值底座'])
  assert.deepEqual(XLSX.utils.sheet_to_json(qualityBook.Sheets['素质关系'], { header: 1 })[1], ['素质名称*', '上级素质'])
  assert.deepEqual(XLSX.utils.sheet_to_json(qualityBook.Sheets['素质信息'], { header: 1 })[1], ['素质名称*', '素质描述'])
  assert.deepEqual(XLSX.utils.sheet_to_json(qualityBook.Sheets['总目标与价值底座'], { header: 1 })[1], ['顶檐主标题（总目标）*', '顶檐副标题', '底部价值底座*'])
  const parsedQuality = quality.parseWorkbook(qualityBook, XLSX)
  assert.ok(parsedQuality.goals.length >= 2)
  assert.ok(quality.stats(parsedQuality.goals).depth >= 2)
  assert.ok(parsedQuality.goals.every(goal => goal.description))
  assert.deepEqual(parsedQuality.hub, {
    title: '立德树人',
    subtitle: '生物制造专业 · 素质目标体系',
    foundation: '以社会主义核心价值观为引领',
  })
  const qualityGoals = quality.fromWorkbook(qualityBook, XLSX)
  assert.deepEqual(qualityGoals, parsedQuality.goals)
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
