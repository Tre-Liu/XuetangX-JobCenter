import assert from 'node:assert/strict'
import {chromium} from 'playwright'
import {pathToFileURL,fileURLToPath} from 'node:url'
import {mkdir} from 'node:fs/promises'
const root=fileURLToPath(new URL('../../',import.meta.url)).replace(/\/$/,'')
await mkdir(root+'/outputs/知识领域轨道调整_20261125',{recursive:true})
const browser=await chromium.launch({headless:true,channel:'chrome'})
try {
for(const entry of ['static','vue']) for(const width of [1600,1280,900]) {
 const page=await browser.newPage({viewport:{width,height:width===900?650:900},reducedMotion:'reduce'})
 const errors=[];page.on('pageerror',e=>errors.push(e.message))
 await page.goto(`${entry==='static'?pathToFileURL(root+'/major-construction-platform/index.html').href:'http://localhost:5175/index.html'}?view=results-portal`)
 await page.getByRole('button',{name:'专业引擎',exact:true}).click()
 await page.getByRole('button',{name:'知识领域图谱',exact:true}).click()
 const graph=page.locator('knowledge-domain-graph');await graph.waitFor()
 await graph.evaluate(el=>{
  const paint=KnowledgeDomainAtlasPaint.mount
  KnowledgeDomainAtlasPaint.mount=(stage,g,a,s,o)=>{
   el._orbitOptions=o
   const renderer=paint(stage,g,a,s,o),draw=renderer.draw
   renderer.draw=(...args)=>{el._orbitView={...args[0]};return draw(...args)}
   return renderer
  }
  if(!el.graph)el.loadCourseGroup()
  el.graph={...el.graph,mode:'local'};el.renderWorkspace()
 })
 await page.waitForFunction(()=>document.querySelector('knowledge-domain-graph')?._orbitView)
 for(const state of ['intro','workspace']) {
  if(state==='workspace') await page.getByRole('button',{name:/探索图谱/}).click()
  for(const theme of ['light','dark']) {
   await graph.evaluate((el,theme)=>{el.themeHost.dataset.theme=theme;el.applyTheme()},theme)
   await page.waitForTimeout(100)
   const evidence=await graph.evaluate(el=>{
    const v=el._orbitView,eye={x:v.x+Math.sin(v.yaw)*Math.cos(v.pitch)*v.dist,y:v.y+Math.sin(v.pitch)*v.dist,z:v.z+Math.cos(v.yaw)*Math.cos(v.pitch)*v.dist}
    const labels=[...el.querySelectorAll('.kdg-ring-goal')].filter(b=>!b.hidden)
    const gs=el._orbitOptions.ringGoals
    return {orbits:el._orbitOptions.orbitCount,shown:[...new Set(labels.map(b=>+b.dataset.orbit))],rear:labels.filter(b=>!gs.some(s=>s.index===+b.dataset.goal&&s.position.x*eye.x+s.position.y*eye.y+s.position.z*eye.z>0)).map(b=>b.textContent),clipped:labels.filter(b=>{const r=b.getBoundingClientRect();return b.scrollHeight>b.clientHeight+1||r.left<0||r.right>innerWidth+1||r.top<0||r.bottom>innerHeight+1}).map(b=>b.textContent),theme:el.getAttribute('data-theme'),rootHeight:document.scrollingElement.scrollHeight,h:innerHeight,overflow:getComputedStyle(document.documentElement).overflow,overscroll:getComputedStyle(document.documentElement).overscrollBehavior,text:el.innerText}
   })
   assert.equal(evidence.shown.length,evidence.orbits,JSON.stringify({entry,width,state,theme,...evidence}))
   assert.deepEqual(evidence.rear,[]);assert.deepEqual(evidence.clipped,[])
   assert.equal(evidence.theme,theme);assert.equal(evidence.overflow,'hidden');assert.equal(evidence.overscroll,'none');assert.ok(evidence.rootHeight<=evidence.h+1)
   assert.doesNotMatch(evidence.text,/演示|demo|模拟数据|示例数据|测试数据/i)
   if(width===1600) await page.screenshot({path:`${root}/outputs/知识领域轨道调整_20261125/${entry}_${state}_${theme}.png`})
   console.log('PASS',entry,width,state,theme,JSON.stringify({orbits:evidence.orbits,shown:evidence.shown}))
  }
 }
 await page.emulateMedia({reducedMotion:'no-preference'})
 const bounds=await page.locator('.knowledge-scene-points').boundingBox()
 await page.mouse.move(bounds.x+10,bounds.y+10);await page.mouse.down();await page.mouse.move(bounds.x+45,bounds.y+35);await page.mouse.up()
 const before=await graph.evaluate(el=>el._orbitOptions.ringGoals.map(s=>({...s.position})))
 await page.waitForTimeout(1800)
 const delta=await graph.evaluate((el,before)=>Math.max(...el._orbitOptions.ringGoals.map((s,i)=>Math.hypot(s.position.x-before[i].x,s.position.y-before[i].y,s.position.z-before[i].z))),before)
 assert.ok(delta>.01&&delta<10,'卫星缓慢运动: '+delta)
 for(const amount of [600,-600]) {await page.mouse.move(width*.55,300);await page.mouse.wheel(0,amount);assert.equal(await page.evaluate(()=>scrollY),0)}
 assert.deepEqual(errors,[])
 await page.close()
}
} finally {await browser.close()}
