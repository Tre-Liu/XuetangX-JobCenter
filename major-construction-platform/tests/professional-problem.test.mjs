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
  const compact = fish.layout(items,false)
  assert.equal(compact.cards.filter(c=>c.kind==='point').length,0)
  assert.equal(compact.toggles.filter(t=>t.core).length,items.length)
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

test('工作簿往返保留多级描述、答案、来源且兼容四列参考模板', () => {
  const book = m.workbook(XLSX,items)
  assert.deepEqual(book.SheetNames,['填写说明','一级问题','二级问题','下级问题'])
  const rows=m.parseWorkbook(XLSX,book)
  assert.deepEqual(m.preview([],rows,'replace','教师上传').items,items)
  for (const title of book.SheetNames.slice(1)) {
    const values=XLSX.utils.sheet_to_json(book.Sheets[title],{header:1})
    book.Sheets[title]=XLSX.utils.aoa_to_sheet(values.map(row=>row.slice(0,4)))
  }
  assert.equal(m.preview([],m.parseWorkbook(XLSX,book),'replace','教师上传').items[0].source,'教师上传')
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
    assert.ok(fish.markup(l,items,ctx.major,'t').includes('data-pp="toggle"'))
  }
})
