import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import vm from 'node:vm'
await import('../src/talent-plan/data.js')
await import('../src/talent-plan/model.js')
await import('../src/talent-plan/richtext.js')
await import('../src/talent-plan/views.js')
const read=path=>readFile(new URL('../'+path,import.meta.url),'utf8')
const [app,html,bridge,files,config]=await Promise.all(['src/App.vue','index.html','src/components/TalentPlanWorkspace.vue','src/talent-plan/files.js','vite.config.ts'].map(read))
test('Vue and file entry use exactly the same workflow scripts and retain workflow navigation without the archive menu item',()=>{
 for(const file of ['data','model','purify','richtext','files','views','element']){
  assert.ok(html.includes(`./src/talent-plan/${file}.js`));assert.ok(bridge.includes(`../talent-plan/${file}.js`))
 }
 for(const entry of [app,html]){assert.match(entry,/人培智能修制定/);assert.doesNotMatch(entry,/方案版本与归档/);assert.match(entry,/建设成果/);assert.match(entry,/ai-talent-plan/)}
 assert.match(config,/document-readers|talentVendorOutput/)
})
test('static entry keeps syntactically valid executable scripts and emits shared workflow markup',()=>{
 for(const [,script] of html.matchAll(/<script>([\s\S]*?)<\/script>/g))new vm.Script(script)
 const sandbox={};const start=html.indexOf("const talentSubsystemBody = (key = 'research') => {"),end=html.indexOf('const talentSubsystemHtml =',start)
 assert.ok(start>0 && end>start)
 vm.runInNewContext(html.slice(start,end)+";result=talentSubsystemBody('ai');archived=talentSubsystemBody('results')",sandbox)
 assert.match(sandbox.result,/<talent-plan-workbench mode="workbench"/);assert.match(sandbox.archived,/mode="results"/)
})
test('template renderers follow their chapter definitions and escape user-entered names',()=>{
 const M=globalThis.TalentPlanModel,V=globalThis.TalentPlanViews
 const ug=M.createDraft('standard');ug.level='普通本科';ug.templateId='undergraduate-school';ug.name='<script>bad</script>';ug.chapters=M.generate(ug)
 const ugState={state:{version:1,draft:ug,results:[]},queries:{},chapter:'requirements',panel:'refs'}
 const ugSetup=V.setup(ugState),ugEditor=V.editor(ugState)
 assert.match(ugSetup,/普通本科模板/);assert.match(ugEditor,/主干学科与核心课程/)
 assert.doesNotMatch(ugEditor,/<script>bad/);assert.match(ugEditor,/&lt;script&gt;bad/)
 assert.doesNotMatch(ugEditor,/>职业面向</);assert.doesNotMatch(ugEditor,/>师资队伍</)

 const vb=M.createDraft('standard');vb.level='职业本科';vb.templateId='vocational-bachelor';vb.chapters=M.generate(vb)
 const vbState={state:{version:1,draft:vb,results:[]},queries:{},chapter:'occupation',panel:'refs'}
 const vbSetup=V.setup(vbState),vbEditor=V.editor(vbState)
 assert.match(vbSetup,/职业本科模板/);assert.match(vbEditor,/职业面向/);assert.match(vbEditor,/师资队伍/);assert.match(vbEditor,/教学条件/);assert.match(vbEditor,/质量保障/)
})
test('new workflow visible copy contains formal business terms without demo identity labels',()=>{
 const M=globalThis.TalentPlanModel,V=globalThis.TalentPlanViews,d=M.createDraft('standard');d.jobIds=['job-bim-deepening'];d.courseIds=['B261315'];d.relations=M.match(d);d.chapters=M.generate(d)
 const s={state:{version:1,draft:d,results:[]},queries:{},chapter:'goals',panel:'refs'}
 for(const render of [V.home,V.setup,V.evidence,V.jobs,V.courses,V.matrix,V.review,V.editor,V.results])assert.doesNotMatch(render(s),/演示|Demo|demo|模拟数据|示例数据|测试数据/)
})
test('document readers use untransformed public assets on HTTP and bundled vendor scripts for file entry',()=>{
 assert.match(files,/document-readers/);assert.match(files,/vendor\/talent-plan/);assert.match(files,/location.protocol==='file:'/)
})

test('opening the talent-plan module defaults to the workbench even with an old results tab',()=>{
 const startup=html.slice(html.indexOf('if (!staticInitialViewRendered) {'),html.indexOf('let regionMapTooltip = null'))
 const vueInit=app.match(/const activeTalentSubsystem = ref\([^\n]+/)[0]
 for(const tab of ['results','policy','']){
  let rendered=''
  vm.runInNewContext(startup,{staticInitialViewRendered:false,staticPageView:'ai-talent-plan',staticUrlParams:new URLSearchParams({tab}),renderTalentSubsystem:key=>{rendered=key}})
  assert.equal(rendered,'ai')
  const context={isTalentComparisonView:false,isAiTalentPlanView:true,currentTabParam:tab,ref:value=>({value})}
  vm.runInNewContext(vueInit+';result=activeTalentSubsystem.value',context)
  assert.equal(context.result,'ai')
 }
})

test('workbench entry and return remove the stale results tab while results remain reachable',()=>{
 const context={URL,window:{location:{href:'https://platform.local/index.html?view=ai-talent-plan&tab=results'},history:{replaceState(_state,_title,url){context.window.location.href=url}}},staticReportGenerationPending:false,talentSubsystemHtml:key=>key}
 let navigate
 const panel={setAttribute(name,value){panel[name]=value}}
 context.app={innerHTML:'',addEventListener(_name,handler){navigate=handler},querySelector:()=>panel,querySelectorAll:()=>[]}
 const urlBuilder=html.slice(html.indexOf("const buildStaticViewUrl = (view = ''"),html.indexOf('const resultsPortalUrl ='))
 const sync=html.slice(html.indexOf("const syncStaticViewUrl = (view = ''"),html.indexOf('const openStaticView ='))
 const renderingStart=html.indexOf("const renderTalentSubsystem = (key = 'research') => {")
 const rendering=html.slice(renderingStart,html.indexOf('renderEngine = (section = staticEngineSection)',renderingStart))
 vm.createContext(context)
 vm.runInContext(urlBuilder+sync+rendering+";renderTalentSubsystem('ai')",context)
 assert.equal(context.app.innerHTML,'ai')
 assert.equal(new URL(context.window.location.href).searchParams.get('tab'),null)
 vm.runInContext("renderTalentSubsystem('results')",context)
 assert.equal(context.app.innerHTML,'results')
 assert.equal(new URL(context.window.location.href).searchParams.get('tab'),'results')
 navigate({detail:{view:'workbench'}})
 assert.equal(panel.mode,'workbench')
 assert.equal(new URL(context.window.location.href).searchParams.get('tab'),null)
 navigate({detail:{view:'results'}})
 assert.equal(panel.mode,'results')
})

test('the main talent navigation opens the workbench instead of restoring the previous subsection',()=>{
 const start=html.indexOf("if (target.closest('[data-module=\"talent\"]')) {",html.indexOf('let regionMapTooltip = null'))
 const end=html.indexOf("if (target.closest('[data-module=\"decision\"]'))",start)
 let rendered=''
 vm.runInNewContext('(()=>{'+html.slice(start,end)+'})()',{
  target:{closest:()=>true},markDecisionStateInactive(){},renderTalent(){rendered='existing'},renderTalentSubsystem(key){rendered=key}
 })
 assert.equal(rendered,'ai')
 const select=app.slice(app.indexOf('const selectModule = (label: string) => {'),app.indexOf('const resultsPortalUrl = computed'))
 const context={courseModelOpen:{value:false},currentModule:{value:'人才方案管理'},activeTalentSubsystem:{value:'results'},selectedJobId:{value:''},closeCourseMemberDialog(){},closePortraitJobDialog(){}}
 vm.runInNewContext(select.replace('(label: string)','(label)')+";selectModule('人才方案管理')",context)
 assert.equal(context.activeTalentSubsystem.value,'ai')
})
