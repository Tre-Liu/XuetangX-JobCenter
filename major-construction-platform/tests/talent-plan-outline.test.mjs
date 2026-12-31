import test from 'node:test'
import assert from 'node:assert/strict'
await import('../src/talent-plan/data.js')
await import('../src/talent-plan/model.js')
await import('../src/talent-plan/views.js')
const M=globalThis.TalentPlanModel,V=globalThis.TalentPlanViews
 test('built-in frameworks provide three standard templates ordered with 普通本科 first',()=>{
 assert.equal(M.templates.length,3)
 assert.deepEqual(M.templates.map(t=>t.id),['undergraduate-school','vocational-bachelor','vocational-2025'])
 assert.deepEqual(M.templates.map(t=>t.name),['普通本科模板','职业本科模板','高职专科模板'])
 const signatures=new Set(M.templates.map(t=>{const d=M.createDraft();d.templateId=t.id;return JSON.stringify(M.chapterDefs(d))}))
 assert.equal(signatures.size,3)

 const ug=M.chapterDefs({...M.createDraft(),templateId:'undergraduate-school'})
 assert.deepEqual(ug.map(c=>c.title),['专业简介与定位','培养目标','毕业要求','学制、毕业学分与学位授予','主干学科与核心课程','课程体系与学分分布','教学进程安排'])
 for(const bad of ['职业面向','师资队伍','教学条件','质量保障'])assert.ok(!ug.some(c=>c.title===bad))

 const vb=M.chapterDefs({...M.createDraft(),templateId:'vocational-bachelor'})
 assert.deepEqual(vb.map(c=>c.title),['专业名称及代码','入学要求','基本修业年限','职业面向','培养目标','培养规格','课程体系与课程设置','教学进程总体安排','师资队伍','教学条件','质量保障','毕业要求与学位授予'])

 const gz=M.chapterDefs({...M.createDraft(),templateId:'vocational-2025'})
 assert.deepEqual(gz.map(c=>c.title),['专业名称及代码','入学要求','修业年限','职业面向','培养目标','培养规格','课程设置及学时安排','教学进程总体安排','师资队伍','教学条件','质量保障','毕业要求'])
 })
test('chapter edits survive reload, regeneration and export without losing removed content',()=>{
 const d=M.createDraft();d.chapters=M.generate(d);const original=d.chapters.goals
 const id=M.addChapter(d,'校企协同机制');d.chapters[id]='校企协同正文';d.editedChapterIds=[id]
 M.renameChapter(d,id,'协同育人');M.moveChapter(d,id,-1);M.removeChapter(d,'goals')
 assert.equal(d.chapters.goals,original)
 const saved=M.sanitize({version:1,draft:d,results:[]}).draft
 assert.ok(!M.chapterDefs(saved).some(c=>c.id==='goals'))
 assert.equal(M.chapterDefs(saved).at(-2).title,'协同育人')
 M.regenerate(saved);assert.equal(saved.chapters[id],'校企协同正文')
 const html=M.exportHtml(saved);assert.match(html,/协同育人/);assert.match(html,/校企协同正文/);assert.doesNotMatch(html,/<h2>\d+\. 培养目标<\/h2>/)
})
test('blank custom template validates, saves as a new reusable tag, persists and can be deleted',async()=>{
 let Workbench
 globalThis.HTMLElement=class{}
 globalThis.customElements={get:()=>false,define:(_name,cls)=>{Workbench=cls}}
 await import('../src/talent-plan/element.js')
 const el=new Workbench()
 const d=M.createDraft();d.templateId='undergraduate-school'
 el.state={draft:d,results:[]};el.contains=()=>true;el.save=()=>true;el.render=()=>{};el.log=()=>{};el.invalidate=()=>{};el.managingChapters=true
 let inputValue=''
 el.querySelector=sel=>sel==='[data-new-chapter]'?{value:inputValue,focus(){}}:null
 const clickTp=(tp,id='')=>el.click({target:{closest:()=>({dataset:{tp,id},disabled:false,matches:()=>false})},stopPropagation(){}})

 // 1. Entering custom template opens empty builder
 clickTp('start-custom-template')
 assert.equal(el.creatingCustomTemplate.chapters.length,0)
 const blankDlg=V.chapterDialog({state:el.state,managingChapters:true,creatingCustomTemplate:el.creatingCustomTemplate})
 assert.match(blankDlg,/暂无章节/)
 assert.match(blankDlg,/data-custom-tpl-name/)
 assert.match(blankDlg,/＋ 自定义模板/)

 // 2. Clicking 完成 with 0 chapters stays open and reports error
 clickTp('close-chapters')
 assert.equal(el.managingChapters,true)
 assert.match(el.creatingCustomTemplate.error,/至少新增 1 个章节/)

 // 3. Add chapters, set name, click 完成 -> saved as a new tag and applied
 el.creatingCustomTemplate.name='校本精简模板'
 inputValue='专业定位';clickTp('add-chapter')
 inputValue='特色课程';clickTp('add-chapter')
 assert.equal(el.creatingCustomTemplate.chapters.length,2)
 clickTp('close-chapters')
 assert.equal(el.managingChapters,false)
 assert.equal(el.creatingCustomTemplate,null)
 assert.equal(el.state.customTemplates.length,1)
 const savedTpl=el.state.customTemplates[0]
 assert.equal(savedTpl.name,'校本精简模板')
 assert.equal(d.templateId,savedTpl.id)
 assert.deepEqual(M.chapterDefs(d,el.state).map(c=>c.title),['专业定位','特色课程'])

 // 4. Persist through sanitize(), verify new tag renders in dialog and info drawer
 const reloaded=M.sanitize({version:1,customTemplates:el.state.customTemplates,draft:d,results:[]})
 assert.equal(reloaded.customTemplates.length,1)
 assert.equal(reloaded.draft.templateId,savedTpl.id)
 const dlgAfter=V.chapterDialog({state:reloaded,managingChapters:true})
 assert.match(dlgAfter,/校本精简模板/)
 assert.match(dlgAfter,new RegExp(`data-id="${savedTpl.id}"`))
 const drawerAfter=V.infoDrawer({state:reloaded,infoDrawer:true})
 assert.match(drawerAfter,new RegExp(`value="${savedTpl.id}"`))

 // 5. Switch to standard template and back to saved custom tag, then delete it
 el.state=reloaded
 clickTp('select-template','vocational-2025')
 assert.equal(el.state.draft.templateId,'vocational-2025')
 assert.equal(M.chapterDefs(el.state.draft,el.state).length,12)
 clickTp('select-template',savedTpl.id)
 assert.equal(el.state.draft.templateId,savedTpl.id)
 assert.deepEqual(M.chapterDefs(el.state.draft,el.state).map(c=>c.title),['专业定位','特色课程'])
 clickTp('delete-custom-template',savedTpl.id)
 assert.equal(el.state.customTemplates.length,0)
 assert.equal(el.state.draft.templateId,'vocational-bachelor')
 delete globalThis.HTMLElement;delete globalThis.customElements
})
test('setup and editable document expose chapter management while archived documents do not',()=>{
 const d=M.createDraft();d.chapters=M.generate(d)
 const s={state:{draft:d,results:[]},queries:{},chapter:'goals',panel:'refs'}
 assert.match(V.setup(s),/data-tp="manage-chapters"/)
 assert.match(V.editor(s),/data-tp="manage-chapters"/)
 assert.doesNotMatch(V.editor({...s,viewResult:d}),/data-tp="manage-chapters"/)
})
test('chapter dialog and info drawer expose built-in templates in order plus custom creation trigger',()=>{
 const d=M.createDraft();d.level='高职专科';d.templateId='vocational-2025'
 const dialog=V.chapterDialog({state:{draft:d,results:[]},managingChapters:true})
 const i1=dialog.indexOf('data-id="undergraduate-school"')
 const i2=dialog.indexOf('data-id="vocational-bachelor"')
 const i3=dialog.indexOf('data-id="vocational-2025"')
 const i4=dialog.indexOf('data-tp="start-custom-template"')
 assert.ok(i1>0 && i1<i2 && i2<i3 && i3<i4)
 assert.match(dialog,/普通本科模板/)
 assert.match(dialog,/职业本科模板/)
 assert.match(dialog,/高职专科模板/)
 assert.match(dialog,/＋ 自定义模板/)
 const drawer=V.infoDrawer({state:{draft:d,results:[]},infoDrawer:true})
 const j1=drawer.indexOf('value="undergraduate-school"')
 const j2=drawer.indexOf('value="vocational-bachelor"')
 const j3=drawer.indexOf('value="vocational-2025"')
 assert.ok(j1>0 && j1<j2 && j2<j3)
})
