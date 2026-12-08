import test from 'node:test'
import assert from 'node:assert/strict'
import XLSX from 'xlsx'
import '../src/quality-goal/model.js'
import '../src/quality-goal/practices.js'

const model = globalThis.QualityGoalModel
const point = (name,children) => ({name,description:'观察 '+name,source:'教师修订',...(children ? {children} : {})})
const target = points => ({name:'安全责任',description:'安全交底',source:'培养方案 R2',points})
const workbook = rows => {
  const book = model.workbook(XLSX,[target([])])
  book.Sheets['素质点'] = XLSX.utils.aoa_to_sheet(rows)
  return book
}
const header = ['所属素质目标*','素质点名称*','上级素质点','素质点描述']
const row = (name,parent) => ['安全责任',name,parent,'描述']

test('同名异父节点在六级工作簿往返中保留内容、来源和顺序',()=>{
  const goals = [target([
    point('交底',[point('核对',[point('复验',[point('点位',[point('现场',[point('签认')])])])])]),
    point('验收',[point('核对',[point('签收')])]),
  ])]
  assert.deepEqual(model.fromWorkbook(model.workbook(XLSX,goals),XLSX),goals)
  assert.deepEqual(model.stats(goals),{count:9,depth:6})
})
test('兼容旧模板和不带来源列的上级名称模板，允许先填写下级',()=>{
  const old = [['所属素质目标','素质点名称','素质点描述','来源'],['安全责任','现场复查','保留问题编号','教师编制']]
  assert.deepEqual(model.fromWorkbook(workbook(old),XLSX)[0].points,[{name:'现场复查',description:'保留问题编号',source:'教师编制'}])
  const reordered = [header,row('签认','复验'),row('复验','巡查'),row('巡查','')]
  assert.equal(model.fromWorkbook(workbook(reordered),XLSX)[0].points[0].children[0].children[0].name,'签认')
})
test('导入定位缺失上级、同名歧义、循环引用及超深层级',()=>{
  for (const [rows,error] of [
    [[row('点位','未知')],/第 2 行找不到上级/],
    [[row('甲',''),row('乙',''),row('核对','甲'),row('核对','乙'),row('复验','核对')],/第 6 行存在同名上级/],
    [[row('甲','乙'),row('乙','甲')],/循环上级/],
    [Array.from({length:7},(_,i)=>row(String(i),i?String(i-1):'')),/超过六级/],
  ]) assert.throws(()=>model.fromWorkbook(workbook([header,...rows]),XLSX),error)
})
test('嵌套的增量建议保留教师的修改，智能建造实践按 R1–R9 记录来源',()=>{
  const current=[target([point('巡查',[point('点位')])])]
  const incoming=model.generated({goals:[target([point('巡查',[{...point('点位'),description:'另一条描述'},point('记录')])])]})
  const merged=model.merge(current,incoming,true)
  assert.deepEqual(merged[0].points[0].children[0],current[0].points[0].children[0])
  assert.equal(merged[0].points[0].children[1].source,'AI 编制建议 · 待审核')
  const goals=Array.from({length:9},(_,i)=>{
    const code='R'+(i+1), points=globalThis.QualityGoalPractices(code)
    model.visit(points,item=>assert.match(item.source,new RegExp(code+' .*待教师审核')))
    return {...target(points),name:code}
  })
  assert.deepEqual(model.stats(model.normalize(goals)),{count:64,depth:6})
})
