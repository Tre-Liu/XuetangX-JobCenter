import assert from 'node:assert/strict'
import {chromium} from 'playwright'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
const browser=await chromium.launch({headless:true,channel:'chrome'})
try {
 for(const entry of ['static','vue']) for(const view of ['results-portal','knowledge-domain-graph']) for(const viewport of [{width:1600,height:1000},{width:1280,height:800},{width:900,height:650}]) {
  const page=await browser.newPage({viewport,reducedMotion:'reduce'})
  const errors=[];page.on('pageerror',e=>errors.push(e.message))
  const base=entry==='static'?pathToFileURL(resolve('index.html')).href:'http://localhost:5175/index.html'
  await page.goto(`${base}?view=${view}`)
  if(view==='results-portal') {
   await page.getByRole('button',{name:'专业引擎',exact:true}).click()
   await page.getByRole('button',{name:'知识领域图谱',exact:true}).click()
  }
  const graph=page.locator('knowledge-domain-graph');await graph.waitFor()
  // Use the existing curriculum and goal plan in page memory only, without saving.
  await graph.evaluate(el=>{if(!el.graph)el.loadCourseGroup();el.graph={...el.graph,mode:'local'};el.renderWorkspace()})
  await page.waitForFunction(()=>document.querySelector('knowledge-domain-graph')?.scene)
  if(view==='results-portal') await page.getByRole('button',{name:/探索图谱/}).click()
  await page.locator('.kdg-ring-goal:visible').first().waitFor()
  assert.doesNotMatch(await graph.innerText(),/演示|demo|模拟数据|示例数据|测试数据/i)
  const freeGoal=await graph.evaluate(el=>[...el.querySelectorAll('.kdg-ring-goal')].find(b=>!b.hidden&&!el.atlas.goals[Number(b.dataset.goal)].domains.length)?.dataset.goal)
  if(freeGoal!==undefined) {
   await page.locator(`.kdg-ring-goal[data-goal="${freeGoal}"]`).click()
   await page.getByText('暂无关联知识领域',{exact:true}).waitFor()
   assert.equal(await page.locator('.kdg-detail [data-act="atlas-domain"]').count(),0)
   await page.getByRole('button',{name:'返回全图',exact:true}).click()
  }
  const goalIndex=await graph.evaluate(el=>[...el.querySelectorAll('.kdg-ring-goal')].find(b=>!b.hidden&&el.atlas.goals[Number(b.dataset.goal)].domains.length)?.dataset.goal)
  assert.ok(goalIndex)
  await page.locator(`.kdg-ring-goal[data-goal="${goalIndex}"]`).click()
  await page.locator('.kdg-detail:visible').waitFor()
  const selected=await graph.evaluate(el=>el.atlasSelection)
  assert.equal(selected.kind,'goal');assert.equal(selected.index,Number(goalIndex))
  assert.ok(await page.locator('.kdg-detail [data-act="atlas-domain"]').count())
  await page.getByRole('button',{name:'卫星',exact:true}).click()
  await page.waitForFunction(()=>document.querySelector('.knowledge-scene')?.dataset.goalView==='satellite')
  assert.deepEqual(await graph.evaluate(el=>el.atlasSelection),selected)
  await page.waitForFunction(()=>![...document.querySelectorAll('.kdg-ring-goal')].some(el=>!el.hidden))
  await page.getByRole('button',{name:'土星环',exact:true}).click()
  await page.locator('.kdg-ring-goal:visible').first().waitFor()
  const clipped=await page.locator('.kdg-ring-goal:visible').evaluateAll(els=>els.filter(el=>el.scrollHeight>el.clientHeight+1).map(el=>el.textContent))
  assert.deepEqual(clipped,[])
  await page.locator('.kdg-detail [data-act="atlas-domain"]').first().click()
  assert.equal(await graph.evaluate(el=>el.atlasSelection.kind),'domain')
  await page.getByRole('button',{name:'返回全图',exact:true}).click()
  for(const amount of [600,-600]) {
   await page.mouse.move(viewport.width*.53,viewport.height*.49);await page.mouse.wheel(0,amount)
   assert.equal(await page.evaluate(()=>scrollY),0)
  }
  const layout=await page.evaluate(()=>({root:document.scrollingElement.scrollHeight,viewport:innerHeight,overflow:getComputedStyle(document.documentElement).overflow,overscroll:getComputedStyle(document.documentElement).overscrollBehavior}))
  assert.equal(layout.overflow,'hidden');assert.equal(layout.overscroll,'none');assert.ok(layout.root<=layout.viewport+1,JSON.stringify(layout))
  await page.locator('[data-act="toggle-cross-course"]').click()
  await page.waitForFunction(()=>![...document.querySelectorAll('.kdg-ring-goal')].some(el=>!el.hidden))
  await page.locator('[data-act="toggle-cross-course"]').click()
  await page.getByRole('button',{name:'返回全图',exact:true}).click()
  const frame=await graph.evaluate(el=>{const c=el.scene.captureFrame();return [c.width,c.height]})
  assert.ok(frame.every(n=>n>0))
  if(entry==='static'&&view==='results-portal'&&viewport.width===1600) {
   await page.screenshot({path:resolve('../outputs/知识领域土星环_20261124/土星环视图.png')})
   await page.getByRole('button',{name:'卫星',exact:true}).click()
   await page.screenshot({path:resolve('../outputs/知识领域土星环_20261124/卫星视图.png')})
  }
  if(view==='knowledge-domain-graph') {
   const original=await graph.getAttribute('data-theme')
   await page.locator('[data-act="toggle-theme"]').click()
   assert.notEqual(await graph.getAttribute('data-theme'),original)
   await page.locator('.kdg-ring-goal:visible').first().waitFor()
   await page.locator('[data-act="toggle-theme"]').click()
   assert.equal(await graph.getAttribute('data-theme'),original)
  }
  const overflow=await page.locator('.kdg-detail-body').count()
  if(overflow) assert.equal(await page.locator('.kdg-detail-body').evaluate(el=>getComputedStyle(el).overscrollBehavior),'contain')
  assert.deepEqual(errors,[])
  console.log('PASS',entry,view,viewport.width,JSON.stringify({frame,layout}))
  await page.close()
 }
} finally {await browser.close()}
