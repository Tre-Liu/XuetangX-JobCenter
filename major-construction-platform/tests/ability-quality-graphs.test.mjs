import assert from 'node:assert/strict'
import test from 'node:test'
import XLSX from 'xlsx'
import '../src/ability-dimension/model.js'
import '../src/quality-goal/model.js'
import {handleQualityGoalRequest} from '../src/server/quality-goal.js'

const ability = globalThis.AbilityDimensionModel
const quality = globalThis.QualityGoalModel

test('能力工作簿保留六级下钻、同名异父节点和就近继承的课程', () => {
  const path = ['工程表达', '建模', '定位', '核对', '复验', '记录', '归档']
  const tree = ability.fromSheet([ability.levels, path, ['工程表达', '识图', '定位']])
  tree[0].children[0].course = '建筑信息建模'
  tree[0].children[0].children[0].description = '按轴网定位'
  const result = ability.fromWorkbook(ability.workbook(XLSX, tree), XLSX)
  assert.deepEqual(result, tree)
  const scope = ability.courseScope(result, '建筑信息建模')
  assert.ok(scope.matches.has('0.0.0.0.0.0.0'))
  assert.ok(scope.expanded.has('0.0.0.0.0.0'))
  assert.ok(!scope.matches.has('0.1.0'))
})

test('素质工作簿往返保留目标、点、来源，增量导入保留已有点', () => {
  const goals = [{name:'职业伦理',description:'遵守行业规范',source:'培养方案 R3',points:[{name:'诚信记录',description:'保留原始记录',source:'实践建议'}]}]
  assert.deepEqual(quality.fromWorkbook(quality.workbook(XLSX, goals), XLSX), goals)
  const next = quality.merge(goals,[{name:'职业伦理',description:'',source:'',points:[{name:'报告偏差',description:'',source:''}]}])
  assert.equal(next[0].source,'培养方案 R3')
  assert.deepEqual(next[0].points.map(point => point.name),['诚信记录','报告偏差'])
  assert.equal(goals[0].points.length,1)
})

test('AI 增量编制只增加节点并保留已审核的描述和来源', () => {
  const current = [{name:'职业伦理',description:'教师编制',source:'培养方案',points:[
    {name:'诚信记录',description:'如实记录原始数据',source:'教师修订'},
  ]}]
  const incoming = [{name:'职业伦理',description:'生成的描述',source:'待审核',points:[
    {name:'诚信记录',description:'生成的描述',source:'待审核'},
    {name:'职业规范',description:'按规范提交记录',source:'待审核'},
  ]}]
  const [result] = quality.merge(current,incoming,true)
  assert.equal(result.description,'教师编制')
  assert.deepEqual(result.points,[current[0].points[0],incoming[0].points[1]])
})

test('素质生成将选定资料交给模型，并标记结果为待审核', async () => {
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
  assert.equal(result.source,'AI 编制建议 · 待审核')
  assert.equal(result.points[0].source,result.source)
  assert.equal((await handleQualityGoalRequest(makeRequest({...data,sources:[]}),env,mock)).status,400)
})
