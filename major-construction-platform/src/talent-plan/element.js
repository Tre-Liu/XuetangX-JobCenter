/** Shared stateful 3-step evidence-driven workflow custom element. */
;(function(root){
 if(typeof customElements==='undefined'||customElements.get('talent-plan-workbench'))return
 const M=root.TalentPlanModel,R=root.TalentPlanRichText,D=root.TalentPlanData,V=root.TalentPlanViews,F=root.TalentPlanFiles
 const HANDOFF_KEY='major-construction.renpei-handoff.v1'

 class TalentPlanWorkbench extends HTMLElement {
  static get observedAttributes(){return ['mode','actor-id','actor-name','actor-role','identity-preview']}
  connectedCallback(){
   if(this.started)return;this.started=true
   try{this.storage=localStorage;this.state=M.load(this.storage)}catch{this.storage=null;this.state=M.blank()}
   this.lastSavedStamp=this.state.draft?.updatedAt
   this.screen=this.getAttribute('mode')==='results'?'results':'home'
   this.queries={};this.panel='assistant';this.chapter='goals';this.editorView='diff';this.step2Panels={courses:true,goals:false,jobs:false}
   this.suggestion=null;this.notice='';this.error='';this.highlightedEvidence='';this.rightPaneCollapsed=false
   this.yearFilter='';this.collapsedYears={}
   this.consumedHandoffIds=new Set();this.diffOverwriteConfirm=null;this.creatingCustomTemplate=null
   const initializedNotes=M.initializeRevisionNotes(this.state)
   const initializedActivity=M.initializeActivityPresets?M.initializeActivityPresets(this.state):false
   if(initializedNotes||initializedActivity){
    try{if(!this.storage)throw new Error('storage unavailable');this.storage.setItem(M.storageKey,JSON.stringify(this.state))}
    catch{this.error='记录数据尚未保存到本机，请检查浏览器存储空间后刷新。'}
   }
   this.addEventListener('click',event=>this.click(event))
   this.addEventListener('change',event=>this.change(event))
   this.addEventListener('input',event=>this.input(event))
   for(const name of ['mouseup','keyup','focusout'])this.addEventListener(name,()=>this.rememberSelection())
   this.addEventListener('mousedown',event=>{if(event.target.closest('.tp-rich-toolbar')){this.rememberSelection();if(event.target.closest('button'))event.preventDefault()}})
   this.addEventListener('paste',event=>this.pasteRich(event))
   this.addEventListener('dragover',event=>{if(event.target.closest('[data-dropzone]')){event.preventDefault();event.dataTransfer.dropEffect='copy'}})
   this.addEventListener('drop',event=>{if(event.target.closest('[data-dropzone]')){event.preventDefault();const file=event.dataTransfer.files[0];if(file)this.upload(file)}})
   this.addEventListener('keydown',event=>this.keydown(event))
   this.storageListener=event=>{if(event.key===M.storageKey && !this.busy){this.notice='另一窗口更新了方案，返回工作台后可读取最新内容。';this.renderNotice()}}
   root.addEventListener('storage',this.storageListener)
   this.handoffListener=event=>{if(event?.detail)this.applyHandoff(event.detail)}
   root.addEventListener('talent-plan-handoff',this.handoffListener)
   this.pagehideListener=()=>{this.flushChapterActivity();if(this.pendingTextSave||this.pendingActivity?.length)this.save()}
   root.addEventListener('pagehide',this.pagehideListener)
   this.levelsListener=()=>{if(this.screen==='home'&&!this.busy&&!this.recordDialog){const top=this.scrollTop||0;this.render();this.scrollTop=top}}
   root.addEventListener('talent-plan-levels-changed',this.levelsListener)
   this.consumeStoredHandoff()
   this.render()
  }
  disconnectedCallback(){
   this.revisionOperation=null;clearTimeout(this.saveTimer);clearTimeout(this.searchTimer);clearTimeout(this.generationTimer);clearTimeout(this.revisionSummaryTimer);clearTimeout(this.pickerSearchTimer)
   if(this.started){this.flushChapterActivity();if(this.pendingTextSave||this.pendingActivity?.length)this.save()}
   root.removeEventListener('storage',this.storageListener)
   root.removeEventListener('talent-plan-handoff',this.handoffListener)
   root.removeEventListener('pagehide',this.pagehideListener)
   root.removeEventListener('talent-plan-levels-changed',this.levelsListener)
  }
  attributeChangedCallback(name,old,value){
   if(this.started&&old!==value){
    this.flushChapterActivity();if(this.pendingActivity?.length)this.save()
    if(name==='mode'){this.revisionOperation=null;this.suggestion=null;this.screen=value==='results'?'results':'home';this.viewResult=null;this.recordDialog=null;this.consumeStoredHandoff()}
    else{this.identityContext=null;this.revisionDraft=null}
    this.render()
   }
  }
  get draft(){return this.state.draft}
  get identity(){const role=this.getAttribute?.('actor-role')||'professional-lead',defaultActor=role==='professional-lead'?{id:'actor-zhangming',name:'张明'}:role==='member'?{id:'actor-chensiyuan',name:'陈思远'}:{id:'local-'+role,name:M.roleLabel(role)};return this.identityContext||{id:this.getAttribute?.('actor-id')||defaultActor.id,name:this.getAttribute?.('actor-name')||defaultActor.name,role}}
  get identityPreview(){return this.getAttribute?.('identity-preview')!=='false'}

  consumeStoredHandoff(){
   try{
    if(!this.storage)return
    const raw=this.storage.getItem(HANDOFF_KEY);if(!raw)return
    this.storage.removeItem(HANDOFF_KEY)
    const payload=JSON.parse(raw)
    if(payload)this.applyHandoff(payload,{skipRender:true})
   }catch{/* ignore */}
  }

  ensureStep1Draft(){
   if(!this.state.draft){
    this.state.draft=M.createPresetDraft('existing')
    this.log('创建新一轮人培修制定','默认预载本校现行方案与三大参考依据',{type:'create'})
   }
   this.state.draft.step=2
   this.state.draft.maxStep=Math.max(this.state.draft.maxStep||1,2)
   this.screen='flow'
   this.viewResult=null
   return this.state.draft
  }

  applyHandoff(payload,options={}){
   if(!payload)return
   const hid=payload.handoffId
   this.consumedHandoffIds=this.consumedHandoffIds||new Set()
   if(hid&&this.consumedHandoffIds.has(hid))return
   if(hid)this.consumedHandoffIds.add(hid)
   try{this.storage?.removeItem(HANDOFF_KEY)}catch{/* ignore */}
   const d=this.ensureStep1Draft()
   if(payload.type==='benchmark' && payload.plan){
    const p=payload.plan
    const catalog=M.benchmarkCatalog(d)
    let id=p.id
    if(!catalog.some(x=>x.id===id)){
     id=id||M.uid('bm')
     d.customBenchmarks=[...(d.customBenchmarks||[]),{id,name:p.name||`${p.school}人才培养方案`,school:p.school||'标杆院校',major:p.major||d.major,year:p.year||'2025',type:p.type||'本科',summary:p.summary||'从方案调研/比对带入的参考方案',custom:true}]
    }
    const cur=d.benchmarkIds||[]
    if(!cur.includes(id)){
     const max=M.MAX_BENCHMARKS||3
     if(cur.length>=max){
      d.benchmarkIds=[...cur.slice(0,max-1),id]
      this.notice=`已将「${p.school||''} · ${p.major||p.name}」替换加入 Step 2「其他人培」（上限 ${max} 份）`
     }else{
      d.benchmarkIds=[...cur,id]
      this.notice=`已将「${p.school||''} · ${p.major||p.name}」加入 Step 2「其他人培」参考依据`
     }
    }else{
     this.notice=`「${p.school||''} · ${p.major||p.name}」已在 Step 2「其他人培」依据列表中`
    }
    this.log('带入他校参考方案',`${p.school||''} · ${p.name||id}`,{type:'associate',module:'确认依据'})
   }else if(payload.type==='industry-jobs'){
    const rawIds=Array.isArray(payload.jobIds)?payload.jobIds:[]
    const rawJobs=Array.isArray(payload.jobs)?payload.jobs:[]
    const rawNames=Array.isArray(payload.jobNames)?payload.jobNames:rawJobs.map(j=>j.name).filter(Boolean)
    const matchedIds=[],injectedNames=[]
    const fuzzyTokens=['BIM','装配','施工','监测','检测','机器人','测量','测绘','工地','运维','造价','安全','物联网','数据','设计','算法','平台']
    const findMatch=name=>{
     if(!name)return null
     const pool=M.allJobs(d)
     const exact=pool.find(j=>j.name===name||j.name.includes(name)||name.includes(j.name))
     if(exact)return exact
     const hitToken=fuzzyTokens.find(t=>name.includes(t))
     if(hitToken){
      const byToken=pool.find(j=>`${j.name} ${j.group||''} ${j.occupation||''}`.includes(hitToken))
      if(byToken)return byToken
     }
     return null
    }
    for(const id of rawIds)if(M.allJobs(d).some(j=>j.id===id))matchedIds.push(id)
    const items=rawJobs.length?rawJobs:rawNames.map(name=>({name}))
    for(const item of items.slice(0,6)){
     const hit=findMatch(item.name)
     if(hit){
      if(!matchedIds.includes(hit.id))matchedIds.push(hit.id)
     }else if(item.name){
      const cid='custom-job-'+item.name.replace(/\s+/g,'').slice(0,16)
      d.customJobs=d.customJobs||[]
      let existingCustom=d.customJobs.find(x=>x.id===cid||x.name===item.name)
      if(!existingCustom){
       const rawAbs=Array.isArray(item.abilities)&&item.abilities.length?item.abilities:[
        {id:`${cid}-ab-1`,name:`${item.name}核心方案设计`,category:'技能',definition:`完成${item.name}关键技术方案设计与评审`},
        {id:`${cid}-ab-2`,name:`${item.name}数据分析与工具应用`,category:'技能',definition:`熟练运用数字工具开展${item.name}实践任务`},
        {id:`${cid}-ab-3`,name:`${item.name}工程实施与协作`,category:'技能',definition:`在多专业团队中协同完成工程交付与优化`},
        {id:`${cid}-ab-4`,name:`${item.name}行业规范与质量标准`,category:'知识',definition:`掌握${item.industrySegment||item.industryChain||'产业'}相关规范与标准`}
       ]
       existingCustom={
        id:cid,
        name:item.name,
        group:item.industryChain||'热门岗位分析带入岗位',
        occupation:item.industrySegment||item.stage||'区域热门岗位',
        occupationCode:'HOT-JOB',
        source:'产教模型 · 热门岗位分析',
        evidence:item.stage||'热门岗位分析推荐',
        tasks:[{name:`${item.name}核心业务实施`,description:`对接${item.industryChain||'区域产业'}热门岗位要求开展专业实践`,abilities:rawAbs.map(a=>a.name)}],
        abilities:rawAbs.map((a,idx)=>({id:a.id||`${cid}-ab-${idx+1}`,name:a.name,category:a.type||a.category||'技能',definition:a.description||a.definition||''})),
        custom:true
       }
       d.customJobs.push(existingCustom)
      }
      if(!matchedIds.includes(existingCustom.id))matchedIds.push(existingCustom.id)
      injectedNames.push(existingCustom.name)
     }
    }
    if(matchedIds.length){
     d.jobIds=[...new Set([...(d.jobIds||[]),...matchedIds])]
     M.syncBlueprintRelations(d)
     const allNames=M.allJobs(d).filter(j=>matchedIds.includes(j.id)).map(j=>j.name)
     this.log('带入热门岗位依据',allNames.join('、'),{type:'associate',module:'确认依据'})
     this.notice=`已将热门岗位「${allNames.slice(0,3).join('、')}${allNames.length>3?` 等 ${allNames.length} 个岗位`:''}」带入 Step 2「产业数据」依据卡${injectedNames.length?'（含动态注入岗位）':''}`
    }
   }
   this.save()
   if(!options.skipRender)this.render()
  }

  log(title,detail='',options={}){
   const planId=options.planId||this.draft?.id;if(!planId)return
   const type=options.type||(/修订记录/.test(title)?'revision':/删除/.test(title)?'delete':/移除|取消/.test(title)?'remove':/新增|新建/.test(title)?'create':/恢复/.test(title)?'restore':/导出/.test(title)?'export':/载入|解析/.test(title)?'import':/归档|建设成果|发布/.test(title)?'archive':/继续修订/.test(title)?'resume':/生成/.test(title)?'generate':/关联|匹配|支撑关系|确认.*关系|带入/.test(title)?'associate':/保存/.test(title)?'save':'edit')
   const module=options.module||(/章节|规范依据|修订建议|精修/.test(title)?'溯源精修':/课程|岗课|蓝图/.test(title)?'诊断与蓝图':/底稿|上传/.test(title)?'选择底稿':/岗位|依据|标准|标杆/.test(title)?'确认依据':'方案管理')
   this.pendingActivity=[...(this.pendingActivity||[]),{planId,actor:M.copy(options.actor||this.identity),fields:{type,action:title,module,object:options.object||this.draft?.name||'',detail,...options}}]
  }

  save(options={}){
   if(!this.storage){this.error='本机存储不可用，操作尚未保存。';this.renderNotice();return false}
   try{
    const latest=M.load(this.storage),oldDraftId=this.draft?.id
    const next=options.recordsOnly?{...latest,...(this.state.revisionNoteSeedVersion===1?{revisionNoteSeedVersion:1}:{}),planRecords:M.mergeRecords(this.state.planRecords,latest.planRecords)}:M.mergeState(this.state,latest,this.lastSavedStamp)
    const included=(this.pendingActivity||[]).filter(item=>!options.recordsOnly||item.fields.recordsOnly===true)
    for(const item of included){const planId=!options.recordsOnly&&oldDraftId===item.planId&&next.draft&&next.draft.id!==oldDraftId?next.draft.id:item.planId;M.appendActivity(next,planId,item.fields,item.actor)}
    if(!options.recordsOnly&&next.draft)next.draft.updatedAt=new Date().toISOString()
    this.storage.setItem(M.storageKey,JSON.stringify(next))
    if(!options.recordsOnly&&oldDraftId&&next.draft&&next.draft.id!==oldDraftId)this.chapterChanges=Object.fromEntries(Object.values(this.chapterChanges||{}).map(change=>{const moved=change.planId===oldDraftId?{...change,planId:next.draft.id}:change;return [moved.planId+':'+moved.chapterId,moved]}))
    if(options.recordsOnly)this.state.planRecords=next.planRecords;else this.state=next
    this.lastSavedStamp=this.draft?.updatedAt;if(!options.recordsOnly)this.pendingTextSave=false;this.pendingActivity=(this.pendingActivity||[]).filter(item=>!included.includes(item));return true
   }
   catch{this.error='本机存储空间不足，当前内容仍在页面中。请导出数据档案后保留。';this.renderNotice();return false}
  }

  renderNotice(){
   const status=this.querySelector('[data-tp-status]');if(!status)return
   const msg=this.error||this.notice
   status.innerHTML=msg?`<span>${M.esc(msg)}</span><button type="button" class="tp-notice-close" data-tp="dismiss-notice" aria-label="关闭提示">×</button>`:''
   status.className='tp-notice '+(this.error?'error':'')
   status.hidden=!msg
  }

  renderFooter(d){
   if(d.step===4)return ''
   const ev=M.evidenceSummary(d)
   const cov=M.computeCoverage(d)
   const blankMode=M.isBlankMode(d)
   if(d.step===1){
    return `<footer class="tp-flow-footer tp-flow-footer-v2">
     <div class="tp-footer-summary">
      <span>${ev.isBlank?`从零新建 · ${M.chapterDefs(d).length} 章框架`:ev.hasDraft?`底稿：${M.esc(d.source?.fileName||'本校现行方案')}`:'待上传旧版培养方案'}</span>
     </div>
     <div class="tp-actions">
      ${V.button('home','保存并返回')}
      ${V.button('next','下一步：确认参考依据 '+V.icon('arrow',15),'primary',this.busy?'disabled':'')}
     </div>
    </footer>`
   }
   if(d.step===2){
    return `<footer class="tp-flow-footer tp-flow-footer-v2">
     <div class="tp-footer-summary">
      <span>${ev.isBlank?'从零新建':'底稿 1 份'}</span><i aria-hidden="true">·</i>
      <span>标准 ${ev.standardsCount} 项</span><i aria-hidden="true">·</i>
      <span>岗位 ${ev.jobsCount} 个</span><i aria-hidden="true">·</i>
      <span>标杆方案 ${ev.benchmarksCount} 份</span>
     </div>
     <div class="tp-actions">
      ${V.button('prev','← 上一步')}
      ${V.button('next','生成修订蓝图 '+V.icon('arrow',15),'primary',this.busy?'disabled':'')}
     </div>
    </footer>`
   }
   return `<footer class="tp-flow-footer tp-flow-footer-v2">
    <div class="tp-footer-summary">
     <strong>${blankMode?'规划蓝图就绪：':'修订蓝图就绪：'}</strong>
     ${cov.total>0
      ? `<span class="tp-sum-chip industry">岗课能力覆盖率 ${cov.baselinePct}% → ${cov.projectedPct}%（${cov.projectedCovered}/${cov.total}）</span><span class="tp-sum-chip">已确认 ${cov.confirmedRelations} 条支撑关系</span>`
      : `<span class="tp-sum-chip standard">按所选标准与标杆体系生成 · 未挂载产业岗位</span>`}
    </div>
    <div class="tp-actions">
     ${V.button('prev','← 返回调整依据')}
     ${V.button('generate-step3',blankMode?'按规划蓝图，生成带溯源初稿 →':'按确认蓝图，生成带溯源修订稿 →','primary',this.busy?'disabled':'')}
    </div>
   </footer>`
  }

  render(){
   this.className='tpw'
   let body=''
   if(this.screen==='home')body=V.home(this)
   else if(this.screen==='results')body=V.results(this)
   else if(this.screen==='result')body=V.editor(this)
   else if(this.draft){
    const d=this.draft
    if((d.step===1||d.step===2)&&!(d.standardIds||[]).length){d.standardIds=M.recommendedStandardIds(d);d.standardId=d.standardIds[0]||''}
    body=`<div class="tp-flow">
     <div class="tp-flow-heading tp-flow-heading-v2">
      <div>${V.button('home','← 返回工作台','link')}</div>
      ${V.stepper(d)}
      <div class="tp-flow-save">${V.icon('check',14)}草稿已自动保存</div>
     </div>
     <div class="tp-flow-content" data-flow-scroll>${d.step===1?V.setup(this):d.step===2?V.evidence(this):d.step===3?V.step2(this):V.editor(this)}</div>
     ${this.renderFooter(d)}
    </div>`
   }else{this.screen='home';body=V.home(this)}
   this.innerHTML=`<div class="tp-notice" data-tp-status role="status" aria-live="polite" hidden></div>${body}${V.infoDrawer(this)}${V.parseAuditDrawer(this)}${V.jobsDrawer(this)}${V.coursesDrawer(this)}${V.matrixModal(this)}${V.regenConfirmModal(this)}${V.diffOverwriteModal(this)}${V.publishModal(this)}${V.drawer(this)}${V.relationDialog(this)}${V.courseDialog(this)}${V.chapterDialog(this)}${V.recordDialog(this)}${this.busy&&this.generating?`<div class="tp-generation-overlay" role="status"><div><i class="tp-spinner"></i><h3>正在生成带溯源修订稿</h3><p>${M.esc(this.progress||'依据三类参考资料逐章生成修订痕迹')}</p><div class="tp-card-progress"><span style="width:${this.generationProgress||15}%"></span></div></div></div>`:''}`
   this.renderNotice()
   if(this.infoDrawer||this.parseAuditDrawer||this.jobsDrawer||this.coursesDrawer||this.matrixModal||this.regenConfirmModal||this.diffOverwriteConfirm||this.publishModal||this.drawer||this.relation||this.newCourse||this.managingChapters||this.recordDialog){
    this.querySelector('[role="dialog"]')?.focus()
   }
  }

  show(text,error=false){this.error=error?text:'';this.notice=error?'':text;this.renderNotice()}
  closeAllOverlays(){
   this.infoDrawer=false;this.parseAuditDrawer=false;this.jobsDrawer=false;this.coursesDrawer=false
   this.matrixModal=false;this.regenConfirmModal=false;this.diffOverwriteConfirm=null;this.publishModal=null
   this.drawer=null;this.relation=null;this.newCourse=null;this.creatingCustomTemplate=null
  }
  closeRecords(){
   clearTimeout(this.revisionSummaryTimer);clearTimeout(this.pickerSearchTimer)
   const target=this.recordReturn;this.recordDialog=null;this.revisionDraft=null;this.recordError='';this.render()
   if(target)[...(this.querySelectorAll?.('[data-tp]')||[])].find(b=>b.dataset.tp===target.action&&b.dataset.id===target.id)?.focus()
  }
  openRevisionComposer(options={}){
   const planId=this.recordDialog?.planId
   const all=planId?M.activityList(this.state,planId,{}):[]
   const hasChanges=all.some(row=>row.type!=='read')
   const note=options.note||null
   this.revisionDraft={
    ...(note?{...M.copy(note),expectedUpdatedAt:note.updatedAt}:{title:'',version:'',content:''}),
    sourceActivityIds:Array.isArray(note?.sourceActivityIds)?M.copy(note.sourceActivityIds):[],
    pickerOpen:options.pickerOpen!==undefined?!!options.pickerOpen:!note,
    pickerKeyword:'',
    pickerModule:'',
    pickerChangesOnly:hasChanges,
    summarizing:false,
    aiMeta:null,
    aiUndo:null
   }
   this.recordError=''
  }
  filteredRevisionActivities(){
   const planId=this.recordDialog?.planId,draft=this.revisionDraft
   if(!planId||!draft)return []
   const all=M.activityList(this.state,planId,{})
   const keyword=String(draft.pickerKeyword||'').trim().toLowerCase()
   const moduleFilter=String(draft.pickerModule||'').trim()
   const changesOnly=!!draft.pickerChangesOnly
   const actorNameOf=row=>{
    const raw=row?.actor?.name
    if(raw==='专业负责人')return '张明'
    if(raw==='专业成员')return '陈思远'
    return raw||'未记录'
   }
   return all.filter(row=>{
    if(changesOnly&&row.type==='read')return false
    if(moduleFilter&&(row.module||'方案操作')!==moduleFilter)return false
    if(keyword){
     const text=[row.action,row.module,row.object,row.detail,actorNameOf(row),M.roleLabel?.(row.actor?.role),JSON.stringify(row.before??''),JSON.stringify(row.after??'')].join(' ').toLowerCase()
     if(!text.includes(keyword))return false
    }
    return true
   })
  }
  renderKeepingPickerScroll(){
   const list=this.querySelector('.tp-rev-picker-list'),top=list?.scrollTop||0
   const docScroll=this.querySelector('.tp-record-scroll'),docTop=docScroll?.scrollTop||0
   this.render()
   const nextList=this.querySelector('.tp-rev-picker-list');if(nextList)nextList.scrollTop=top
   const nextDoc=this.querySelector('.tp-record-scroll');if(nextDoc)nextDoc.scrollTop=docTop
  }
  async summarizeRevisionActivities(mode='replace'){
   if(!this.recordDialog||!this.revisionDraft||!M.canEditRevisions(this.identity)||this.revisionDraft.summarizing)return
   const selectedIds=Array.isArray(this.revisionDraft.sourceActivityIds)?this.revisionDraft.sourceActivityIds:[]
   if(!selectedIds.length){this.recordError='请先勾选至少 1 条操作记录，再进行 AI 总结';this.renderKeepingPickerScroll();return}
   const draftRef=this.revisionDraft,planId=this.recordDialog.planId
   const prevSnapshot={title:draftRef.title||'',version:draftRef.version||'',content:draftRef.content||''}
   draftRef.summarizing=true;this.recordError=''
   this.renderKeepingPickerScroll()
   try{
    const delay=typeof this.aiSummaryDelay==='number'?this.aiSummaryDelay:220
    if(delay>0)await new Promise(resolve=>{this.revisionSummaryTimer=setTimeout(resolve,delay)})
    if(this.started&&this.isConnected===false)return
    if(this.revisionDraft!==draftRef||this.recordDialog?.planId!==planId)return
    const summary=M.summarizeActivities(this.state,planId,selectedIds)
    if(mode==='append'&&String(draftRef.content||'').trim()){
     if(!String(draftRef.title||'').trim())draftRef.title=summary.title
     if(!String(draftRef.version||'').trim())draftRef.version=summary.version
     draftRef.content=`${String(draftRef.content).replace(/\s+$/,'')}\n\n${summary.content}`
    }else{
     draftRef.title=summary.title
     draftRef.version=summary.version||draftRef.version
     draftRef.content=summary.content
    }
    draftRef.aiUndo=prevSnapshot
    draftRef.aiMeta={count:summary.count,modules:summary.modules,mode}
    draftRef.summarizing=false
    this.recordError=''
    this.renderKeepingPickerScroll()
    this.querySelector('[data-revision-field="content"]')?.focus()
   }catch(err){
    if(this.revisionDraft!==draftRef)return
    draftRef.summarizing=false
    this.recordError=err?.message||'AI 总结失败，请重试'
    this.renderKeepingPickerScroll()
   }
  }
  trackChapterChange(){
   const d=this.draft;if(!d)return
   this.chapterChanges=this.chapterChanges||{}
   const key=d.id+':'+this.chapter
   if(!this.chapterChanges[key])this.chapterChanges[key]={planId:d.id,chapterId:this.chapter,actor:M.copy(this.identity),before:{正文:d.chapters[this.chapter]||'',格式:d.chapterHtml?.[this.chapter]||''}}
  }
  flushChapterActivity(){
   for(const change of Object.values(this.chapterChanges||{})){
    const plan=M.planById(this.state,change.planId);if(!plan)continue
    const after={正文:plan.chapters[change.chapterId]||'',格式:plan.chapterHtml?.[change.chapterId]||''}
    if(JSON.stringify(change.before)!==JSON.stringify(after))this.log('保存章节编辑','完成本次正文精修',{planId:plan.id,type:'edit',module:'溯源精修',object:M.chapterDefs(plan).find(c=>c.id===change.chapterId)?.title||change.chapterId,before:change.before,after,actor:change.actor})
   }
   this.chapterChanges={}
  }
  rememberCurrent(){
   if(this.draft&&(this.draft.source||this.draft.jobIds.length||this.draft.generated)){
    this.state.drafts=[...(this.state.drafts||[]).filter(d=>d.id!==this.draft.id),M.copy(this.draft)].slice(-10)
   }
  }
  startRound(sourceMode='existing',options={}){
   this.flushChapterActivity();this.rememberCurrent()
   this.state.draft=M.createPresetDraft(sourceMode)
   if(options.classType)this.state.draft.classType=options.classType
   else if(sourceMode==='existing'&&this.state.existingClassType)this.state.draft.classType=this.state.existingClassType
   this.screen='flow';this.viewResult=null;this.editorView='diff';this.panel='assistant';this.chapter='goals'
   this.step2Panels={courses:true,goals:false,jobs:false}
   this.error='';this.notice=''
   this.queries={}
   this.log('创建培养方案',sourceMode==='blank'?'从空白 / 国标新建':'开始新一轮人培修制定',{type:'create'})
   this.save();this.render()
  }
  start(mode){
   this.flushChapterActivity();this.rememberCurrent()
   this.state.draft=M.createDraft(mode)
   this.screen='flow';this.viewResult=null;this.editorView='diff';this.panel='assistant';this.chapter='goals'
   this.error='';this.notice='';this.queries={}
   this.log('创建培养方案',mode==='standard'?'新制定方案':'修订已有方案',{type:'create'})
   this.save();this.render()
  }
  loadExisting(){this.startRound('existing')}
  invalidate(){if(!this.draft)return;M.syncBlueprintRelations(this.draft);this.suggestion=null}
  navigate(view,extra={}){this.dispatchEvent(new CustomEvent('talent-plan-navigate',{bubbles:true,detail:{view,...extra}}))}

  async click(event){
   const b=event.target.closest('button,[data-overlay]');if(!b||!this.contains(b))return
   if(b.matches('[data-overlay]')&&event.target===b){if(this.recordDialog)this.closeRecords();else{this.closeAllOverlays();this.render()}return}
   const action=b.dataset.tp
   if(!action&&!b.dataset.tpStep&&!b.dataset.chapter&&!b.dataset.panel)return
   event.stopPropagation();if(b.disabled)return
   if(this.busy||this.revisionOperation?.phase==='apply')return
   this.error='';this.notice=''
   const d=this.draft

   if(b.dataset.tpStep){
    const step=Number(b.dataset.tpStep);if(![1,2,3,4].includes(step))return
    if(step>1){
     const err1=M.validateStep(d,1);if(err1){this.show(err1,true);return}
    }
    if(step>2){
     const err2=M.validateStep(d,2);if(err2){this.show(err2,true);return}
    }
    if(step===3)M.syncBlueprintRelations(d)
    if(step===4){
     const err3=M.validateStep(d,3);if(err3){this.show(err3,true);return}
     if(!d.generated){this.show('请先在 Step 3 确认修订蓝图并生成修订稿',true);return}
    }
    this.revisionOperation=null;this.flushChapterActivity();d.step=step;d.maxStep=Math.max(d.maxStep||1,step);this.save();this.render();return
   }
   if(b.dataset.chapter){
    const nav=this.querySelector('.tp-chapter-nav'),top=nav?.scrollTop||0
    this.revisionOperation=null;this.flushChapterActivity();if(this.pendingActivity?.length)this.save()
    this.chapter=b.dataset.chapter;this.suggestion=null;this.render()
    this.querySelector('.tp-chapter-nav')?.scrollTo(0,top)
    this.querySelector('[data-chapter].selected')?.focus({preventScroll:true})
    return
   }
   if(b.dataset.panel){this.panel=b.dataset.panel;this.render();return}

   switch(action){
    case 'dismiss-notice':this.error='';this.notice='';this.renderNotice();return
    case 'filter-year':this.yearFilter=b.dataset.year||'';this.render();return
    case 'toggle-year-group':{
     const key=b.dataset.year;if(!key)return
     const top=this.scrollTop||0
     this.collapsedYears={...(this.collapsedYears||{}),[key]:!this.collapsedYears?.[key]}
     this.render();this.scrollTop=top;return
    }
    case 'start-round':case 'new-upload':case 'load-existing':this.startRound('existing',b.dataset.from==='existing'?{classType:this.state.existingClassType||D.existing.classType||'普通班'}:{});return
    case 'start-blank':case 'new-standard':this.startRound('blank');return
    case 'home':this.revisionOperation=null;this.suggestion=null;this.flushChapterActivity();if(this.screen==='flow')this.log('保存方案草稿');this.screen='home';this.viewResult=null;this.closeAllOverlays();this.save();this.render();this.navigate('workbench');return
    case 'results':this.revisionOperation=null;this.suggestion=null;this.flushChapterActivity();this.screen='results';this.viewResult=null;this.closeAllOverlays();this.save();this.render();this.navigate('results');return
    case 'existing-section':this.navigate('existing',{section:'培养目标'});return
    case 'resume':{
     if(b.dataset.id && this.state.drafts?.some(x=>x.id===b.dataset.id)){const target=this.state.drafts.find(x=>x.id===b.dataset.id);this.rememberCurrent();this.state.draft=M.copy(target);this.state.drafts=this.state.drafts.filter(x=>x.id!==target.id)}
     this.screen='flow';this.viewResult=null;this.log('继续修订培养方案','打开已保存草稿',{type:'resume'});this.save();this.render();return
    }
    case 'source-mode':{
     const nextMode=b.dataset.mode;if(!['existing','upload','blank'].includes(nextMode)||d.sourceMode===nextMode)return
     d.sourceMode=nextMode;d.mode=nextMode==='blank'?'standard':nextMode
     // Invalidate previous generated chapters/diffs so old source never leaks into Step 2/3
     d.generated=false;d.maxStep=1;d.chapters={};d.chapterHtml={};d.baseline={};d.chapterDiffs={};d.editedChapterIds=[];d.lockedChapterIds=[];d.richEditedChapterIds=[]
     if(nextMode==='existing'){
      d.source=M.buildExistingSource()
      d.courseIds=D.courses.map(c=>c.id)
     }else if(nextMode==='blank'){
      d.source=null
      d.courseIds=D.courses.filter(c=>c.type==='公共必修'||c.type==='专业基础必修').slice(0,18).map(c=>c.id)
     }else{
      if(d.source?.isExisting)d.source=null
     }
     M.syncBlueprintRelations(d)
     this.log('切换底稿来源',nextMode==='existing'?'本校现有方案':nextMode==='blank'?'从零新建':'上传本地旧版')
     this.save();this.render();return
    }
    case 'open-info-drawer':this.infoDrawer=true;this.render();return
    case 'open-parse-audit':this.parseAuditDrawer=true;this.render();return
    case 'open-jobs-drawer':this.jobsDrawer=true;this.render();return
    case 'open-courses-drawer':this.coursesDrawer=true;this.render();return
    case 'open-matrix-modal':M.syncBlueprintRelations(d);this.matrixModal=true;this.matrixJobId=d.jobIds[0]||'';this.render();return
    case 'matrix-job-tab':this.matrixJobId=b.dataset.id;this.render();return
    case 'cycle-matrix-cell':{
     const cId=b.dataset.courseId,aId=b.dataset.abilityId
     const cov=M.computeCoverage(d),course=cov.matrixCourses.find(x=>x.id===cId)
     if(!course)return
     const cur=M.getCellStrength(d,course,aId)
     const order=['','H','M','L']
     const next=order[(order.indexOf(cur)+1)%order.length]
     d.matrixCells=d.matrixCells||{}
     d.matrixCells[`${cId}::${aId}`]=next
     M.syncBlueprintRelations(d)
     this.log('微调岗课支撑矩阵',`${course.name} → ${next||'取消支撑'}`)
     const scroll=this.querySelector('.tp-dialog-scroll')?.scrollTop||0
     this.save();this.render()
     const nextScroll=this.querySelector('.tp-dialog-scroll');if(nextScroll)nextScroll.scrollTop=scroll
     return
    }
    case 'refresh-industry-jobs':{
     d.jobIds=M.recommendedJobIds(d)
     M.syncBlueprintRelations(d)
     this.log('从产教模型刷新推荐岗位',M.selectedJobs(d).map(j=>j.name).join('、'))
     this.notice=`已按「${d.region} · ${d.major}」从产教模型刷新推荐 Top ${d.jobIds.length} 核心岗位`
     this.save();this.render();return
    }
    case 'remove-custom-std':{
     d.customStandards=(d.customStandards||[]).filter(x=>x.id!==b.dataset.id)
     d.standardIds=(d.standardIds||[]).filter(id=>id!==b.dataset.id)
     d.standardId=d.standardIds[0]||''
     this.save();this.render();return
    }
    case 'remove-custom-bm':{
     d.customBenchmarks=(d.customBenchmarks||[]).filter(x=>x.id!==b.dataset.id)
     d.benchmarkIds=(d.benchmarkIds||[]).filter(id=>id!==b.dataset.id)
     this.save();this.render();return
    }
    case 'toggle-panel':{
     const k=b.dataset.panelKey
     this.step2Panels={...(this.step2Panels||{courses:true,goals:false,jobs:false}),[k]:!this.step2Panels?.[k]}
     this.render();return
    }
    case 'prev':d.step=Math.max(1,d.step-1);this.save();this.render();return
    case 'next':{
     const err=M.validateStep(d,d.step);if(err){this.show(err,true);return}
     if(d.step===2)M.syncBlueprintRelations(d)
     d.step=Math.min(4,d.step+1);d.maxStep=Math.max(d.maxStep||1,d.step);this.save();this.render();return
    }
    case 'generate-step3':{
     const err=M.validateStep(d,3);if(err){this.show(err,true);return}
     const lockedCount=new Set([...(d.editedChapterIds||[]),...(d.lockedChapterIds||[])]).size
     if(d.generated && lockedCount>0){
      this.regenConfirmModal=true;this.render();return
     }
     await this.generate({preserveLocked:true});return
    }
    case 'confirm-regen-incremental':this.regenConfirmModal=false;await this.generate({preserveLocked:true});return
    case 'confirm-regen-all':this.regenConfirmModal=false;d.editedChapterIds=[];d.lockedChapterIds=[];await this.generate({preserveLocked:false});return
    case 'editor-view':{
     const v=b.dataset.view
     if(v==='compare'&&M.isBlankMode(d))return
     if(this.editorView==='rich')this.saveRich()
     this.editorView=v;this.render();return
    }
    case 'toggle-right-pane':this.rightPaneCollapsed=!this.rightPaneCollapsed;this.render();return
    case 'accept-diff':case 'revert-diff':case 'accept-all-chapter-diffs':{
     const hasRichEdit=(d.richEditedChapterIds||[]).includes(this.chapter)||!!d.chapterHtml?.[this.chapter]
     if(hasRichEdit){
      const chapterTitle=M.chapterDefs(d).find(c=>c.id===this.chapter)?.title||this.chapter
      this.diffOverwriteConfirm={action,diffId:b.dataset.id||'',chapterTitle}
      this.render();return
     }
     this.applyDiffAction(action,b.dataset.id||'');return
    }
    case 'confirm-diff-overwrite':{
     const pendingConfirm=this.diffOverwriteConfirm;this.diffOverwriteConfirm=null
     if(pendingConfirm)this.applyDiffAction(pendingConfirm.action,pendingConfirm.diffId)
     return
    }
    case 'locate-evidence':{
     const key=`${b.dataset.kind}:${b.dataset.refId}`
     const docScroll=this.querySelector('.tp-document-scroll')?.scrollTop||0
     this.rightPaneCollapsed=false;this.panel='refs';this.highlightedEvidence=key
     this.render()
     requestAnimationFrame(()=>{
      const docEl=this.querySelector('.tp-document-scroll')
      if(docEl)docEl.scrollTop=docScroll
      const pane=this.querySelector('.tp-assistant-content')
      const el=this.querySelector(`[data-evidence-id="${CSS.escape(key)}"]`)
      if(pane&&el){
       const targetTop=el.offsetTop-pane.offsetTop-24
       pane.scrollTo({top:Math.max(0,targetTop),behavior:'smooth'})
      }
     })
     return
    }
    case 'quick-prompt':{
     this.prompt=b.dataset.promptText||''
     this.suggest();this.render();return
    }
    case 'dismiss-suggestion':this.suggestion=null;this.render();return
    case 'insert-job-cite':{
     const job=M.allJobs(d).find(j=>j.id===b.dataset.id);if(!job)return
     const note=`【产业数据依据｜${job.name}】典型任务：${(job.tasks||[]).slice(0,2).map(t=>t.name).join('、')||'核心岗位实践'}；核心能力：${M.jobCoreAbilities(job).slice(0,4).map(a=>a.name).join('、')}。`
     d.chapters[this.chapter]=[d.chapters[this.chapter]||'',note].filter(Boolean).join('\n\n')
     d.chapterDiffs[this.chapter]=[...(d.chapterDiffs[this.chapter]||[]),{id:M.uid('diff'),title:`引用产业岗位依据：${job.name}`,before:'',after:note,status:'accepted',isNewOnly:true,sources:[{kind:'industry',label:M.jobShortLabel(job),refId:job.id,excerpt:note}]}]
     this.markEdited();this.notice=`已将「${job.name}」依据引用到本章`;this.save();this.render();return
    }
    case 'insert-bm-cite':{
     const bm=M.benchmarkCatalog(d).find(x=>x.id===b.dataset.id);if(!bm)return
     const note=`【标杆院校借鉴｜${bm.school}（${bm.year||'2025'}）】${bm.summary}`
     d.chapters[this.chapter]=[d.chapters[this.chapter]||'',note].filter(Boolean).join('\n\n')
     d.chapterDiffs[this.chapter]=[...(d.chapterDiffs[this.chapter]||[]),{id:M.uid('diff'),title:`借鉴标杆院校：${bm.school}`,before:'',after:note,status:'accepted',isNewOnly:true,sources:[{kind:'benchmark',label:`${bm.school}${bm.year||''}`,refId:bm.id,excerpt:bm.summary}]}]
     this.markEdited();this.notice=`已将「${bm.school}」借鉴内容引用到本章`;this.save();this.render();return
    }
    case 'open-publish-modal':{
     if(!d.generated){this.show('请先生成修订稿正文',true);return}
     const levelsApi=root.TalentPlanLevels
     const versions=Array.isArray(levelsApi?.getState?.()?.versions)?levelsApi.getState().versions:[]
     const planYr=M.planYear?M.planYear(d):''
     const matchedVer=planYr?versions.find(v=>String(v?.grade||'').includes(planYr)||String(v?.name||'').includes(planYr)||v?.id==='v'+planYr):null
     const curVer=matchedVer||levelsApi?.currentVersion?.()
     const matchedLvl=d.classType?curVer?.levels?.find(l=>l.name===d.classType):null
     const curLvl=matchedLvl||levelsApi?.currentLevel?.()
     this.publishModal={versionName:curVer?.name||`${d.year||'2026'}版本`,levelId:curLvl?.id||curVer?.levels?.[0]?.id||'',saveSnapshot:true,syncResults:true}
     this.render();return
    }
    case 'toggle-edit':{
     this.saveRich()
     this.editing=!this.editing
     this.editorView=this.editing?'rich':'diff'
     if(!this.editing)this.flushChapterActivity()
     this.save();this.render();return
    }
    case 'publish':{
     if(!d.generated){this.show('请先生成方案正文',true);return}
     if(!M.chapterDefs(d).every(c=>(d.chapters[c.id]||'').trim())){this.show('部分章节正文为空，请补充后再保存至建设成果',true);return}
     this.flushChapterActivity();if(!this.save())return
     const current=this.draft,result=M.snapshot(current);result.history=[];this.state.results.push(result)
     Object.assign(M.ensureRecord(this.state,result.id),{sourcePlanId:current.id,relation:'archive'})
     this.log('保存至建设成果','创建独立归档版本',{type:'archive',after:{归档版本:result.id}})
     this.log('创建归档版本','来自培养方案：'+current.name,{planId:result.id,type:'archive',object:result.name,before:{来源方案:current.id},after:{归档版本:result.id}})
     if(!this.save()){this.state.results.pop();delete this.state.planRecords[result.id];this.pendingActivity=(this.pendingActivity||[]).filter(a=>a.planId!==result.id&&a.fields.action!=='保存至建设成果');return}
     this.revisionOperation=null;this.suggestion=null;this.screen='results';this.viewResult=null;this.render();this.show('已保存独立版本，后续修订不会修改本次归档内容');this.navigate('results');return
    }
    case 'confirm-publish':{
     const pm=this.publishModal;if(!pm)return
     this.flushChapterActivity();if(!this.save())return
     const current=this.draft
     const levelsApi=root.TalentPlanLevels
     const versions=Array.isArray(levelsApi?.getState?.()?.versions)?levelsApi.getState().versions:[]
     const ver=versions.find(v=>v.name===pm.versionName)||levelsApi?.currentVersion?.()
     const lvl=ver?.levels?.find(l=>l.id===pm.levelId)||levelsApi?.currentLevel?.()||{id:pm.levelId,name:'普通班'}
     const syncedTarget=`${pm.versionName} › ${lvl.name}`
     if(pm.saveSnapshot){
      const result=M.snapshot(current);result.history=[];result.syncedTarget=pm.syncResults?syncedTarget:''
      this.state.results.push(result)
      Object.assign(M.ensureRecord(this.state,result.id),{sourcePlanId:current.id,relation:'archive'})
      this.log('发布并归档方案版本',`归档快照并同步至「${syncedTarget}」`,{type:'archive',after:{归档版本:result.id,目标班型:syncedTarget}})
      this.log('创建归档版本','来自培养方案：'+current.name,{planId:result.id,type:'archive',object:result.name,before:{来源方案:current.id},after:{归档版本:result.id}})
     }
     if(pm.syncResults){
      const payload=M.buildPublishPayload(current,{versionName:pm.versionName,levelId:lvl.id,levelName:lvl.name})
      root.TalentPlanLevels?.syncPublishedPlan?.(payload)
      this.dispatchEvent(new CustomEvent('talent-plan-sync',{bubbles:true,composed:true,detail:payload}))
     }
     this.publishModal=null
     this.save()
     this.notice=pm.syncResults?`已成功发布并同步至左侧「建设成果 › ${syncedTarget}」（培养目标 / 毕业要求 / 课程管理 / 支撑矩阵已更新）`:'已保存归档文档快照'
     this.render()
     return
    }

    /* ===== Existing Dialogs & Helpers ===== */
    case 'open-revisions':case 'open-activity':{
     if(!M.planById(this.state,b.dataset.id))return
     if(this.storage)this.state.planRecords=M.mergeRecords(this.state.planRecords,M.load(this.storage).planRecords)
     this.recordReturn={action,id:b.dataset.id};this.recordDialog=action==='open-activity'?{kind:'activity',planId:b.dataset.id,page:1,pageSize:10}:{kind:'revisions',planId:b.dataset.id};this.revisionDraft=null;this.recordError='';this.render();return
    }
    case 'activity-page':{
     if(!this.recordDialog||this.recordDialog.kind!=='activity')return
     const page=Number(b.dataset.page)
     if(!Number.isInteger(page)||page<1)return
     this.recordDialog.page=page
     this.render()
     const wrap=this.querySelector('.tp-activity-table-wrap');if(wrap)wrap.scrollTop=0
     const scroll=this.querySelector('.tp-record-scroll');if(scroll)scroll.scrollTop=0
     return
    }
    case 'close-records':this.closeRecords();return
    case 'new-revision':if(!this.recordDialog||!M.canEditRevisions(this.identity))return;this.openRevisionComposer({pickerOpen:true});this.render();this.querySelector('[data-revision-field="title"]')?.focus();return
    case 'new-revision-from-activity':{
     if(!this.recordDialog||!M.canEditRevisions(this.identity))return
     this.openRevisionComposer({pickerOpen:true});this.render()
     const searchEl=this.querySelector('[data-revision-activity-search]')
     if(searchEl)searchEl.focus()
     else this.querySelector('[data-revision-field="title"]')?.focus()
     return
    }
    case 'edit-revision':{
     if(!this.recordDialog||!M.canEditRevisions(this.identity))return
     const note=M.planRecord(this.state,this.recordDialog.planId).revisionNotes.find(n=>n.id===b.dataset.id);if(!note)return
     this.openRevisionComposer({note,pickerOpen:false});this.render();this.querySelector('[data-revision-field="title"]')?.focus();return
    }
    case 'toggle-revision-picker':{
     if(!this.recordDialog||!this.revisionDraft||!M.canEditRevisions(this.identity))return
     this.revisionDraft.pickerOpen=!this.revisionDraft.pickerOpen
     this.recordError=''
     this.render()
     if(this.revisionDraft.pickerOpen)this.querySelector('[data-revision-activity-search]')?.focus()
     return
    }
    case 'select-all-revision-activities':{
     if(!this.recordDialog||!this.revisionDraft||!M.canEditRevisions(this.identity))return
     const visibleIds=this.filteredRevisionActivities().map(row=>row.id)
     this.revisionDraft.sourceActivityIds=[...new Set([...(this.revisionDraft.sourceActivityIds||[]),...visibleIds])]
     this.recordError=''
     this.renderKeepingPickerScroll();return
    }
    case 'clear-revision-activities':{
     if(!this.recordDialog||!this.revisionDraft||!M.canEditRevisions(this.identity))return
     this.revisionDraft.sourceActivityIds=[]
     this.recordError=''
     this.renderKeepingPickerScroll();return
    }
    case 'summarize-revision-activities':await this.summarizeRevisionActivities(b.dataset.mode||'replace');return
    case 'undo-revision-ai':{
     if(!this.recordDialog||!this.revisionDraft?.aiUndo||!M.canEditRevisions(this.identity))return
     const prev=this.revisionDraft.aiUndo
     this.revisionDraft.title=prev.title;this.revisionDraft.version=prev.version;this.revisionDraft.content=prev.content
     this.revisionDraft.aiUndo=null;this.revisionDraft.aiMeta=null;this.recordError=''
     this.renderKeepingPickerScroll()
     this.querySelector('[data-revision-field="content"]')?.focus();return
    }
    case 'cancel-revision':clearTimeout(this.revisionSummaryTimer);clearTimeout(this.pickerSearchTimer);this.revisionDraft=null;this.recordError='';this.render();return
    case 'save-revision':{
     if(!this.recordDialog||!this.revisionDraft)return
     clearTimeout(this.revisionSummaryTimer);clearTimeout(this.pickerSearchTimer)
     const before=M.copy(this.state)
     try{
      if(!M.canEditRevisions(this.identity))throw new Error('仅专业负责人可维护修订记录')
      const latest=this.storage?M.load(this.storage):M.blank(),id=this.recordDialog.planId
      if((latest.deletedPlanIds||[]).includes(id))throw new Error('方案已被删除，请返回工作台刷新')
      this.state.planRecords=M.mergeRecords(this.state.planRecords,latest.planRecords)
      M.saveRevision(this.state,id,this.revisionDraft,this.identity)
      if(!this.save({recordsOnly:true}))throw new Error('修订记录未保存，请检查本机存储后重试')
      this.revisionDraft=null;this.recordError='';this.notice='修订记录已保存';this.render()
     }catch(err){this.state=before;this.recordError=err.message;this.render()}
     return
    }
    case 'manage-chapters':if(this.viewResult)return;this.creatingCustomTemplate=null;this.managingChapters=true;this.render();return
    case 'cancel-chapters':this.creatingCustomTemplate=null;this.managingChapters=false;this.render();this.querySelector('[data-tp="manage-chapters"]')?.focus();return
    case 'close-chapters':{
     if(this.creatingCustomTemplate){
      if(!this.creatingCustomTemplate.chapters.length){
       this.creatingCustomTemplate.error='请至少新增 1 个章节后再保存模板'
       this.render();this.querySelector('[data-new-chapter]')?.focus();return
      }
      const tpl=M.saveCustomTemplate(this.state,d,this.creatingCustomTemplate)
      const defs=M.chapterDefs(d,this.state)
      if(!defs.some(c=>c.id===this.chapter))this.chapter=defs[0]?.id||'goals'
      this.creatingCustomTemplate=null;this.managingChapters=false
      this.notice=`已保存自定义模板「${tpl.name}」（${tpl.chapters.length}章）`
      this.log('保存自定义章节模板',tpl.name,{after:`${tpl.name}（${tpl.chapters.length}章）`})
      this.invalidate();this.save();this.render();this.querySelector('[data-tp="manage-chapters"]')?.focus();return
     }
     this.managingChapters=false;this.render();this.querySelector('[data-tp="manage-chapters"]')?.focus();return
    }
    case 'start-custom-template':{
     if(!this.creatingCustomTemplate)this.creatingCustomTemplate={name:'',chapters:[],error:''}
     this.render();this.querySelector('[data-custom-tpl-name]')?.focus();return
    }
    case 'select-template':{
     const pool=M.allTemplates(d,this.state)
     const tpl=pool.find(t=>t.id===b.dataset.id);if(!tpl)return
     const before=pool.find(t=>t.id===d.templateId)?.name||d.templateId
     this.creatingCustomTemplate=null
     d.templateId=tpl.id
     delete d.chapterOutline
     d.removedChapters=[]
     if(!tpl.custom){
      d.standardIds=M.recommendedStandardIds(d)
      d.standardId=d.standardIds[0]||''
     }
     const defs=M.chapterDefs(d,this.state)
     if(!defs.some(c=>c.id===this.chapter))this.chapter=defs.some(c=>c.id==='goals')?'goals':defs[0]?.id||'goals'
     this.log('切换章节模板',tpl.name,{before,after:tpl.name})
     this.invalidate();this.save();this.render();return
    }
    case 'delete-custom-template':{
     const target=M.allTemplates(d,this.state).find(t=>t.id===b.dataset.id&&t.custom);if(!target)return
     M.deleteCustomTemplate(this.state,d,target.id)
     this.creatingCustomTemplate=null
     const defs=M.chapterDefs(d,this.state)
     if(!defs.some(c=>c.id===this.chapter))this.chapter=defs.some(c=>c.id==='goals')?'goals':defs[0]?.id||'goals'
     this.notice=`已删除自定义模板「${target.name}」`
     this.log('删除自定义模板',target.name)
     this.invalidate();this.save();this.render();return
    }
    case 'add-chapter':{
     const input=this.querySelector('[data-new-chapter]'),title=input?.value.trim()||'';if(!title){input?.focus();return}
     if(this.creatingCustomTemplate){
      this.creatingCustomTemplate.chapters.push({id:M.uid('chapter'),title:title.slice(0,80)})
      this.creatingCustomTemplate.error=''
      this.render();this.querySelector('[data-new-chapter]')?.focus();return
     }
     const id=M.addChapter(d,title);if(!id)return;this.chapter=id;this.log('新增章节',title);this.save();this.render();return
    }
    case 'move-chapter':{
     if(this.creatingCustomTemplate){
      const list=this.creatingCustomTemplate.chapters,i=list.findIndex(c=>c.id===b.dataset.id),j=i+Number(b.dataset.offset)
      if(i>=0&&j>=0&&j<list.length)[list[i],list[j]]=[list[j],list[i]]
      this.render();return
     }
     const before=M.chapterDefs(d,this.state).map(c=>c.title);M.moveChapter(d,b.dataset.id,Number(b.dataset.offset));const after=M.chapterDefs(d,this.state).map(c=>c.title);if(JSON.stringify(before)!==JSON.stringify(after))this.log('调整章节顺序','',{before,after});this.save();this.render();return
    }
    case 'remove-chapter':{
     if(this.creatingCustomTemplate){
      this.creatingCustomTemplate.chapters=this.creatingCustomTemplate.chapters.filter(c=>c.id!==b.dataset.id)
      this.render();return
     }
     const rows=M.chapterDefs(d,this.state),c=rows.find(c=>c.id===b.dataset.id);if(!c||rows.length<=1)return
     d.removedChapters=[...(d.removedChapters||[]).filter(x=>x.id!==c.id),c];M.removeChapter(d,c.id)
     if(this.chapter===c.id)this.chapter=M.chapterDefs(d,this.state)[0].id
     this.log('移除章节',c.title);this.save();this.render();return
    }
    case 'restore-chapter':{
     const c=(d.removedChapters||[]).find(c=>c.id===b.dataset.id);if(!c)return
     d.chapterOutline=M.chapterDefs(d,this.state);d.chapterOutline.push(c);d.removedChapters=d.removedChapters.filter(x=>x.id!==c.id);this.log('恢复章节',c.title);this.save();this.render();return
    }
    case 'rich-format':this.formatRich(b.dataset.command);return
    case 'rich-table':this.insertAdjacentHTML('beforeend',R.tableDialog());this.querySelector('[data-rich-table-overlay] [role="dialog"]')?.focus();return
    case 'close-rich-table':this.querySelector('[data-rich-table-overlay]')?.remove();this.restoreSelection();return
    case 'insert-rich-table':{
     const rows=Number(this.querySelector('[data-table-rows]').value),cols=Number(this.querySelector('[data-table-cols]').value)
     if(!Number.isInteger(rows)||rows<1||rows>30||!Number.isInteger(cols)||cols<1||cols>12){this.querySelector('[data-table-error]').textContent='请输入1至30行、1至12列的整数';return}
     this.querySelector('[data-rich-table-overlay]').remove();this.formatRich('insertHTML',R.blankTable(rows,cols));return
    }
    case 'rich-image':this.querySelector('[data-rich-image]')?.click();return
    case 'delete-plan':{
     const id=b.dataset.id,isExisting=id==='existing'
     const target=isExisting?D.existing:[this.draft,...(this.state.drafts||[]),...this.state.results].find(x=>x?.id===id)
     if(!target)return
     const message=isExisting?`确认从工作台移除“${target.name}”卡片？左侧建设成果内容仍保留。`:`确认删除“${target.name}”？删除后无法恢复。`
     if(!root.confirm(message))return
     const before=M.copy(this.state),stamp=this.lastSavedStamp,pendingBefore=[...(this.pendingActivity||[])]
     if(isExisting)this.state.existingPlanHidden=true
     else{
      this.state.deletedPlanIds=[...new Set([...(this.state.deletedPlanIds||[]),id])]
      if(this.draft?.id===id)this.state.draft=null
      this.state.drafts=(this.state.drafts||[]).filter(x=>x.id!==id)
      this.state.results=this.state.results.filter(x=>x.id!==id)
     }
     this.log(isExisting?'移除现有方案入口':'删除培养方案','保留操作记录以供追溯',{planId:id,type:'delete',object:target.name,before:{name:target.name,status:isExisting?'现有方案':target.status||'草稿'},after:isExisting?'入口已移除':'方案已删除'})
     if(!this.save()){
      this.state=before;this.pendingActivity=pendingBefore;this.lastSavedStamp=stamp;this.show('删除未保存，方案仍保留。请检查本机存储后重试。',true);return
     }
     this.viewResult=null;this.screen='home';this.notice=isExisting?'已移除现有方案入口':'方案已删除';this.render();return
    }
    case 'remove-job':{const job=M.allJobs(d).find(j=>j.id===b.dataset.id);if(!d.jobIds.includes(b.dataset.id))return;d.jobIds=d.jobIds.filter(id=>id!==b.dataset.id);M.syncBlueprintRelations(d);this.log('移除关联岗位',job?.name||b.dataset.id);break}
    case 'job-detail':this.drawer={jobId:b.dataset.id};this.render();return
    case 'course-detail':this.drawer={courseId:b.dataset.id};this.render();return
    case 'close-overlay':this.closeAllOverlays();this.render();this.returnFocus?.focus();return
    case 'new-course':this.returnFocus=b;this.newCourse={code:'',name:'',type:D.courses[0].type,credits:'2',semester:'第4学期',college:'建筑工程学院'};this.render();return
    case 'save-course':{
     if(!this.newCourse)return
     try{const course=M.addCourse(d,this.newCourse);M.syncBlueprintRelations(d);this.log('新建自定义课程',course.code+' '+course.name);this.newCourse=null;this.queries.courses='';this.courseType='';this.notice='自定义课程已保存并纳入覆盖率核算'}
     catch(err){const tip=this.querySelector('[data-course-error]');if(tip)tip.textContent=err.message;return}
     break
    }
    case 'rematch':{d.relations=M.match(d);this.invalidateGeneratedOnly();this.log('重新匹配岗课关系');break}
    case 'confirm-all':{
     this.invalidateGeneratedOnly();let count=0;d.relations.forEach(r=>{if(!r.confirmed){r.confirmed=true;r.confirmedAt=new Date().toISOString();count++}})
     if(count)this.log('批量确认课程能力关系',`${count}条建议关系由用户确认`);break
    }
    case 'insert-reference':{const before=d.chapters[this.chapter]||'',count=d.citations.length;M.insertReference(d,this.chapter,b.dataset.id);this.markEdited();const ref=M.allStandards(d).find(r=>r.id===b.dataset.id);if(ref){d.chapterDiffs[this.chapter]=[...(d.chapterDiffs[this.chapter]||[]),{id:M.uid('diff'),title:`引用标准依据：${ref.title}`,before:'',after:`【参考依据｜${ref.source}】${ref.text}`,status:'accepted',isNewOnly:true,sources:[{kind:'standard',label:ref.shortTag||ref.code||'标准',refId:ref.id,excerpt:ref.text}]}];this.notice=`已将「${ref.title}」引用到本章`}if(d.citations.length>count)this.log('引用规范依据',ref?.title,{object:M.chapterDefs(d).find(c=>c.id===this.chapter)?.title||this.chapter,before,after:d.chapters[this.chapter]});break}
    case 'suggest':return this.runRevision('suggest',()=>this.suggest())
    case 'diagnose':this.diagnose();return
    case 'apply-suggestion':return this.runRevision('apply',()=>this.applyChapterSuggestion())
    case 'view-result':this.viewResult=this.state.results.find(r=>r.id===b.dataset.id);this.screen='result';this.editorView='diff';this.chapter='goals';this.render();return
    case 'revise-result':{const source=this.viewResult;this.rememberCurrent();this.state.draft={...M.copy(source),id:M.uid('plan'),mode:'existing',sourceMode:'existing',workflowSteps:4,step:4,maxStep:4,generated:true,baseline:M.copy(source.chapters),history:[]};Object.assign(M.ensureRecord(this.state,this.state.draft.id),{sourcePlanId:source.id,relation:'revision'});this.viewResult=null;this.screen='flow';this.log('基于归档版本继续修订',source.name,{type:'resume',before:{来源版本:source.id},after:{新草稿:this.draft.id}});this.save();this.render();return}
    case 'export-docx':case 'export-html':case 'export-compare-report':case 'export-archive':{
     try{
      const exportActor=M.copy(this.identity)
      this.flushChapterActivity();if(this.pendingActivity?.length)this.save()
      const item=this.viewResult||this.draft
      const format=action==='export-docx'?'Word 文档':action==='export-compare-report'?'修订对比报告':action==='export-html'?'可打印文档':'数据档案'
      const extension=action==='export-docx'?'.docx':action==='export-compare-report'?'-修订对比报告.html':action==='export-html'?'.html':'-数据档案.json'
      const blob=action==='export-docx'?await F.exportDocx(item):action==='export-compare-report'?new Blob([M.exportComparisonHtml(item)],{type:'text/html;charset=utf-8'}):action==='export-html'?new Blob([M.exportHtml(item)],{type:'text/html;charset=utf-8'}):new Blob([JSON.stringify({plan:item,records:M.planRecord(this.state,item.id),exportedAt:new Date().toISOString()},null,2)],{type:'application/json'})
      F.download(blob,item.name+extension)
      this.log('导出'+format,item.name+extension,{planId:item.id,type:'export',module:'方案导出',object:item.name,recordsOnly:true,actor:exportActor})
      const saved=this.save({recordsOnly:true});this.show(format+'已导出'+(saved?'':'；操作记录尚未保存'),!saved)
     }catch(err){this.show(err.message,true)}return
    }
   }
   this.save();this.render()
  }

  applyDiffAction(action,diffId){
   const d=this.draft;if(!d)return
   const items=d.chapterDiffs?.[this.chapter]||[]
   if(action==='accept-all-chapter-diffs'){
    if(!items.length)return
    items.forEach(item=>{item.status='accepted'})
    d.chapters[this.chapter]=M.composeChapterFromDiffs(d,this.chapter)
    delete d.chapterHtml[this.chapter]
    d.richEditedChapterIds=(d.richEditedChapterIds||[]).filter(id=>id!==this.chapter)
    d.lockedChapterIds=[...new Set([...(d.lockedChapterIds||[]),this.chapter])]
    this.log('全部采纳本章推荐',`共采纳 ${items.length} 处修订`,{object:M.chapterDefs(d).find(c=>c.id===this.chapter)?.title})
    this.notice=`已全部采纳本章 ${items.length} 处推荐修订，并自动锁定本章`
   }else{
    const item=items.find(x=>x.id===diffId);if(!item)return
    item.status=action==='accept-diff'?'accepted':'reverted'
    d.chapters[this.chapter]=M.composeChapterFromDiffs(d,this.chapter)
    delete d.chapterHtml[this.chapter]
    d.richEditedChapterIds=(d.richEditedChapterIds||[]).filter(id=>id!==this.chapter)
    d.lockedChapterIds=[...new Set([...(d.lockedChapterIds||[]),this.chapter])]
    this.log(action==='accept-diff'?'采纳单条修订':'还原单条原稿',item.title,{object:M.chapterDefs(d).find(c=>c.id===this.chapter)?.title})
   }
   this.save();this.render()
  }
  invalidateGeneratedOnly(){if(this.draft?.generated)this.draft.generated=false}
  markEdited(fromRich=false){
   const d=this.draft
   d.editedChapterIds=[...new Set([...(d.editedChapterIds||[]),this.chapter])]
   d.lockedChapterIds=[...new Set([...(d.lockedChapterIds||[]),this.chapter])]
   if(fromRich)d.richEditedChapterIds=[...new Set([...(d.richEditedChapterIds||[]),this.chapter])]
  }

  async uploadEvidenceFile(file,kind){
   if(this.busy)return
   const d=this.draft
   if(kind==='benchmark'&&(d.benchmarkIds||[]).length>=(M.MAX_BENCHMARKS||3)){
    this.show(`其他人培参考已达 ${M.MAX_BENCHMARKS||3} 份上限，请先取消勾选一份后再上传`,true)
    return
   }
   this.busy=true;this.render()
   try{
    const parsed=await F.read(file)
    if(!this.isConnected)return
    if(kind==='standard'){
     const cleanName=file.name.replace(/\.[^.]+$/,'')
     const item={id:M.uid('cstd'),title:cleanName,shortTag:cleanName.slice(0,14),source:file.name,section:'本地上传标准',code:'校标',level:d.level,year:d.year||'2026',kind:'上传标准',text:parsed.text.slice(0,260),custom:true,uploadedAt:new Date().toISOString()}
     d.customStandards=[...(d.customStandards||[]),item]
     d.standardIds=[...new Set([...(d.standardIds||[]),item.id])]
     d.standardId=d.standardIds[0]||''
     this.log('上传校标/教学标准',file.name)
     this.notice=`已上传并挂载标准文件「${item.title}」`
    }else{
     const cleanName=file.name.replace(/\.[^.]+$/,'')
     const item={id:M.uid('cbm'),name:cleanName,school:cleanName.slice(0,24),major:d.major,year:d.year||'2025',type:M.undergraduate(d)?'本科':'高职专科',summary:parsed.text.replace(/\s+/g,' ').slice(0,90),text:parsed.text.slice(0,600),custom:true,uploadedAt:new Date().toISOString()}
     d.customBenchmarks=[...(d.customBenchmarks||[]),item]
     d.benchmarkIds=[...new Set([...(d.benchmarkIds||[]),item.id])].slice(0,M.MAX_BENCHMARKS||3)
     this.log('上传他校人培方案',file.name)
     this.notice=`已上传并挂载他校人培「${item.name}」`
    }
    this.save()
   }catch(err){this.error=err.message||'文件读取失败，请检查文件格式与内容'}
   finally{this.busy=false;if(this.isConnected)this.render()}
  }

  change(event){
   const el=event.target,d=this.draft;if(this.busy)return
   if(el.matches('[data-record-role]')){if(this.identityPreview&&['professional-lead','member'].includes(el.value)){clearTimeout(this.revisionSummaryTimer);clearTimeout(this.pickerSearchTimer);this.flushChapterActivity();if(this.pendingActivity?.length)this.save();this.identityContext=el.value==='professional-lead'?{id:'actor-zhangming',name:'张明',role:'professional-lead'}:{id:'actor-chensiyuan',name:'陈思远',role:'member'};this.revisionDraft=null;this.recordError='';this.render()}return}
   if(el.dataset.revisionActivityId&&this.revisionDraft){
    const id=el.dataset.revisionActivityId,cur=new Set(this.revisionDraft.sourceActivityIds||[])
    if(el.checked)cur.add(id);else cur.delete(id)
    this.revisionDraft.sourceActivityIds=[...cur]
    this.recordError=''
    this.renderKeepingPickerScroll();return
   }
   if(el.matches('[data-revision-activity-module]')&&this.revisionDraft){this.revisionDraft.pickerModule=el.value;this.renderKeepingPickerScroll();return}
   if(el.matches('[data-revision-activity-changes-only]')&&this.revisionDraft){this.revisionDraft.pickerChangesOnly=el.checked;this.renderKeepingPickerScroll();return}
   if(el.dataset.customTplName!==undefined&&this.creatingCustomTemplate){this.creatingCustomTemplate.name=el.value;this.creatingCustomTemplate.error='';return}
   if(el.dataset.customChapterTitle&&this.creatingCustomTemplate){const c=this.creatingCustomTemplate.chapters.find(x=>x.id===el.dataset.customChapterTitle);if(c)c.title=el.value.slice(0,80);return}
   if(el.dataset.revisionField&&this.revisionDraft){this.revisionDraft[el.dataset.revisionField]=el.value;return}
   if(el.dataset.publishField&&this.publishModal){this.publishModal[el.dataset.publishField]=el.value;return}
   if(el.dataset.publishCheck&&this.publishModal){this.publishModal[el.dataset.publishCheck]=el.checked;return}
   if(el.dataset.planClassType){
    const planId=el.dataset.planClassType
    const beforeState=M.copy(this.state),prevStamp=this.lastSavedStamp,pendingBefore=[...(this.pendingActivity||[])]
    const res=M.updatePlanClassType(this.state,planId,el.value)
    if(!res)return
    this.log('修改培养班型','',{planId,type:'edit',module:'方案管理',object:res.plan.name,before:{classType:res.before},after:{classType:res.after}})
    const top=this.scrollTop||0
    if(!this.save()){
     this.state=beforeState;this.pendingActivity=pendingBefore;this.lastSavedStamp=prevStamp
     this.show('培养班型未保存，请检查本机存储后重试。',true);this.render();this.scrollTop=top;return
    }
    this.render();this.scrollTop=top;return
   }
   if(!d)return
   if(el.matches('[data-rich-size]')){this.formatRich('fontSize',el.value);return}
   if(el.matches('[data-rich-image]')){const file=el.files[0];if(file)this.insertRichImage(file);el.value='';return}
   if(el.dataset.newCourse && this.newCourse){this.newCourse[el.dataset.newCourse]=el.value;return}
   if(el.matches('[data-upload]')){const file=el.files[0];if(file)this.upload(file);el.value='';return}
   if(el.matches('[data-upload-standard]')){const file=el.files[0];if(file)this.uploadEvidenceFile(file,'standard');el.value='';return}
   if(el.matches('[data-upload-benchmark]')){const file=el.files[0];if(file)this.uploadEvidenceFile(file,'benchmark');el.value='';return}
   if(el.dataset.stdCheck){
    const id=el.dataset.stdCheck
    d.standardIds=el.checked?[...new Set([...(d.standardIds||[]),id])]:(d.standardIds||[]).filter(x=>x!==id)
    d.standardId=d.standardIds[0]||''
    this.save();this.render();return
   }
   if(el.dataset.bmCheck){
    const id=el.dataset.bmCheck
    const cur=d.benchmarkIds||[]
    if(el.checked&&!cur.includes(id)&&cur.length>=(M.MAX_BENCHMARKS||3)){
     el.checked=false
     this.show(`其他人培参考最多选择 ${M.MAX_BENCHMARKS||3} 份，请先取消一份再换选`,true)
     this.render();return
    }
    d.benchmarkIds=el.checked?[...new Set([...cur,id])]:cur.filter(x=>x!==id)
    this.save();this.render();return
   }
   if(el.dataset.toggleCourseSug){
    const id=el.dataset.toggleCourseSug
    d.blueprintState=d.blueprintState||{courseAccepted:{},goalAccepted:{}}
    d.blueprintState.courseAccepted[id]=el.checked
    M.syncBlueprintRelations(d)
    const scroll=this.querySelector('[data-flow-scroll]')?.scrollTop||0
    this.save();this.render()
    const area=this.querySelector('[data-flow-scroll]');if(area)area.scrollTop=scroll
    return
   }
   if(el.dataset.toggleGoalSug){
    const id=el.dataset.toggleGoalSug
    d.blueprintState=d.blueprintState||{courseAccepted:{},goalAccepted:{}}
    d.blueprintState.goalAccepted[id]=el.checked
    const scroll=this.querySelector('[data-flow-scroll]')?.scrollTop||0
    this.save();this.render()
    const area=this.querySelector('[data-flow-scroll]');if(area)area.scrollTop=scroll
    return
   }
   if(el.dataset.customTplName!==undefined&&this.creatingCustomTemplate){this.creatingCustomTemplate.name=el.value;this.creatingCustomTemplate.error='';return}
   if(el.dataset.customChapterTitle&&this.creatingCustomTemplate){const c=this.creatingCustomTemplate.chapters.find(x=>x.id===el.dataset.customChapterTitle);const t=el.value.trim().slice(0,80);if(c&&t)c.title=t;return}
   if(el.dataset.chapterTitle){const before=M.chapterDefs(d,this.state).find(c=>c.id===el.dataset.chapterTitle)?.title;M.renameChapter(d,el.dataset.chapterTitle,el.value);const after=M.chapterDefs(d,this.state).find(c=>c.id===el.dataset.chapterTitle)?.title;if(before!==after){this.log('修改章节名称','',{object:after,before,after});this.save()}return}
   if(el.dataset.field){
    const key=el.dataset.field
    if(key==='code')return
    const keys=['name','major','code','year','level','classType','years','region','direction','templateId'],snap=()=>Object.fromEntries(keys.map(k=>[k,d[k]])),before=snap()
    if(key==='major'){
     const major=M.majorOptions(d).find(m=>m.code===el.value);if(!major)return
     d.major=major.name;d.code=major.code
    }else if(key==='region'){
     if(!root.TalentPlanStandards?.regions.includes(el.value))return
     d.region=el.value
    }else if(['name','year','level','classType','years','direction','templateId'].includes(key)){
     const nextVal=key==='classType'?String(el.value||'').trim().slice(0,40):el.value
     if(key==='classType'&&!nextVal)return
     if(String(d[key])===nextVal)return
     if(key==='templateId'){
      if(!M.allTemplates(d,this.state).some(t=>t.id===nextVal))return
      d.templateId=nextVal
      delete d.chapterOutline
     }else{
      d[key]=key==='years'?Number(nextVal):nextVal
     }
    }else return
    if(key==='level'){
     const prevMajor=d.major||''
     const options=M.majorOptions(d)
     const exact=options.find(m=>m.code===d.code&&m.name===prevMajor)||options.find(m=>m.name===prevMajor)
     const core=prevMajor.replace(/(?:工程技术|工程|技术|专业)$/,'')
     const similar=!exact&&core.length>=4?options.find(m=>m.name===core||m.name.includes(core)||(m.name.length>=4&&core.includes(m.name))):null
     if(exact){d.major=exact.name;d.code=exact.code}
     else if(similar){d.major=similar.name;d.code=similar.code;this.notice=`已按新学历层次自动匹配相近专业：${similar.name}（${similar.code}）`}
     else{d.major='';d.code='';this.notice='当前学历层次下无同名专业，请在「专业名称」中重新选择'}
     d.templateId=M.defaultTemplateIdForLevel(d.level)
     delete d.chapterOutline
     d.standardIds=M.recommendedStandardIds(d);d.standardId=d.standardIds[0]||''
    }
    if(key==='level'||key==='templateId'){
     d.removedChapters=[]
     const defs=M.chapterDefs(d,this.state)
     if(!defs.some(c=>c.id===this.chapter))this.chapter=defs.some(c=>c.id==='goals')?'goals':defs[0]?.id||'goals'
    }
    if(key==='templateId'){d.standardIds=M.recommendedStandardIds(d);d.standardId=d.standardIds[0]}
    const after=snap();if(JSON.stringify(before)===JSON.stringify(after))return
    const labels={name:'方案名称',major:'专业名称',year:'适用年级',level:'学历层次',classType:'培养班型',years:'基本学制',region:'服务区域',direction:'专业建设方向',templateId:'章节框架'}
    this.log('修改方案信息','',{type:'edit',module:'汇聚依据',object:labels[key]||key,before:before[key],after:after[key]})
    this.invalidate();this.save();this.render();return
   }
   if(el.dataset.job && el.type==='checkbox'){
    const selected=d.jobIds.includes(el.dataset.job);if(selected===el.checked)return
    d.jobIds=el.checked?[...new Set([...d.jobIds,el.dataset.job])]:d.jobIds.filter(id=>id!==el.dataset.job)
    M.syncBlueprintRelations(d)
    this.log(el.checked?'关联产业岗位':'移除关联岗位',M.allJobs(d).find(j=>j.id===el.dataset.job)?.name||el.dataset.job)
   }else if(el.dataset.course && el.type==='checkbox'){
    const selected=d.courseIds.includes(el.dataset.course);if(selected===el.checked)return
    d.courseIds=el.checked?[...new Set([...d.courseIds,el.dataset.course])]:d.courseIds.filter(id=>id!==el.dataset.course)
    M.syncBlueprintRelations(d)
   }else if(el.dataset.filter){this[el.dataset.filter]=el.type==='checkbox'?el.checked:el.value;this.render();return}
   else if(el.dataset.relationAbility){const x=this.relation;x.abilityIds=el.checked?[...new Set([...x.abilityIds,el.dataset.relationAbility])]:x.abilityIds.filter(id=>id!==el.dataset.relationAbility);const count=this.querySelector('[data-relation-count]');if(count)count.textContent=x.abilityIds.length;return}
   else return
   this.save()
   const body=this.querySelector('.tp-drawer-body'),scroll=body?.scrollTop||0
   this.render()
   const nextBody=this.querySelector('.tp-drawer-body');if(nextBody)nextBody.scrollTop=scroll
  }

  input(event){
   const el=event.target
   if(el.dataset.customTplName!==undefined&&this.creatingCustomTemplate){this.creatingCustomTemplate.name=el.value;this.creatingCustomTemplate.error='';return}
   if(el.dataset.customChapterTitle&&this.creatingCustomTemplate){const c=this.creatingCustomTemplate.chapters.find(x=>x.id===el.dataset.customChapterTitle);if(c)c.title=el.value.slice(0,80);return}
   if(el.matches('[data-revision-activity-search]')&&this.revisionDraft){
    this.revisionDraft.pickerKeyword=el.value
    const start=el.selectionStart,end=el.selectionEnd
    clearTimeout(this.pickerSearchTimer)
    this.pickerSearchTimer=setTimeout(()=>{
     if(!this.revisionDraft)return
     this.renderKeepingPickerScroll()
     const input=this.querySelector('[data-revision-activity-search]')
     if(input){input.focus();if(start!=null&&end!=null)try{input.setSelectionRange(start,end)}catch{}}
    },120)
    return
   }
   if(el.dataset.revisionField&&this.revisionDraft){this.revisionDraft[el.dataset.revisionField]=el.value;return}
   if(el.dataset.publishField&&this.publishModal){this.publishModal[el.dataset.publishField]=el.value;return}
   if(el.dataset.newCourse && this.newCourse){this.newCourse[el.dataset.newCourse]=el.value;return}
   if(el.dataset.search){this.queries[el.dataset.search]=el.value;const key=el.dataset.search,pos=el.selectionStart;clearTimeout(this.searchTimer);this.searchTimer=setTimeout(()=>{this.render();const input=this.querySelector(`[data-search="${key}"]`);input?.focus();input?.setSelectionRange(pos,pos)},180);return}
   if(el.matches('[data-editor]')){
    this.trackChapterChange()
    if(el.isContentEditable)R.setChapter(this.draft,this.chapter,el.innerHTML);else this.draft.chapters[this.chapter]=el.value
    this.pendingTextSave=true;this.markEdited(true);clearTimeout(this.saveTimer)
    this.saveTimer=setTimeout(()=>{const ok=this.save();const status=this.querySelector('[data-save-status]');if(status)status.textContent=ok?'已自动保存并锁定本章 · '+V.stamp(new Date().toISOString()):this.error},350);return
   }
   if(el.matches('[data-prompt]'))this.prompt=el.value
  }

  rememberSelection(){
   const editor=this.querySelector('[data-editor]'),selection=root.getSelection?.()
   if(editor && selection?.rangeCount && editor.contains(selection.anchorNode) && editor.contains(selection.focusNode))this.richRange=selection.getRangeAt(0).cloneRange()
  }
  restoreSelection(){
   const editor=this.querySelector('[data-editor]');if(!editor)return
   editor.focus();const selection=root.getSelection();selection.removeAllRanges()
   if(this.richRange && editor.contains(this.richRange.startContainer))selection.addRange(this.richRange)
   else {const range=document.createRange();range.selectNodeContents(editor);range.collapse(false);selection.addRange(range)}
  }
  saveRich(){
   const editor=this.querySelector('[data-editor][contenteditable]');if(!editor||!this.draft)return
   this.trackChapterChange();R.setChapter(this.draft,this.chapter,editor.innerHTML);this.markEdited(true);this.pendingTextSave=true
  }
  formatRich(command,value=null){
   if(this.editorView!=='rich'||this.revisionOperation?.phase==='apply')return
   this.restoreSelection()
   if(command==='fontSize'){
    document.execCommand('fontSize',false,'7')
    this.querySelector('[data-editor]').querySelectorAll('font[size="7"]').forEach(el=>{el.removeAttribute('size');el.style.fontSize=Number(value)+'px'})
   }else document.execCommand(command,false,value)
   this.rememberSelection();this.saveRich();this.save()
  }
  pasteRich(event){
   if(!event.target.closest('[data-editor][contenteditable]'))return
   const html=event.clipboardData?.getData('text/html'),text=event.clipboardData?.getData('text/plain')
   if(html||text){event.preventDefault();this.rememberSelection();this.formatRich('insertHTML',html?R.sanitize(html):R.paragraphs(text));return}
   const file=[...(event.clipboardData?.files||[])].find(f=>/^image\//.test(f.type))
   if(file){event.preventDefault();this.rememberSelection();this.insertRichImage(file)}
  }
  async insertRichImage(file){
   if(!['image/png','image/jpeg','image/gif','image/webp'].includes(file.type)){this.show('请选择 PNG、JPEG、GIF 或 WebP 图片',true);return}
   if(file.size>2*1024*1024){this.show('图片不能超过2 MB，请压缩后插入',true);return}
   const chapter=this.chapter,draftId=this.draft.id
   try{
    const src=await new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.onerror=()=>reject(new Error('图片读取失败'));reader.readAsDataURL(file)})
    const size=await new Promise((resolve,reject)=>{const img=new Image();img.onload=()=>resolve({width:img.naturalWidth,height:img.naturalHeight});img.onerror=()=>reject(new Error('图片内容无法识别'));img.src=src})
    if(!this.isConnected||this.editorView!=='rich'||this.chapter!==chapter||this.draft.id!==draftId)return
    const width=Math.min(560,size.width),height=Math.round(width*size.height/size.width)
    this.formatRich('insertHTML',`<p><img src="${src}" alt="${M.esc(file.name)}" width="${width}" height="${height}"></p><p><br></p>`)
   }catch(err){this.show(err.message,true)}
  }

  async upload(file){
   if(this.busy)return
   this.busy=true;this.progress='正在读取本地旧版方案正文';this.error='';this.render()
   try{
    const source=await F.read(file,message=>{this.progress=message;const label=this.querySelector('.tp-dropzone strong');if(label)label.textContent=message})
    if(!this.isConnected)return
    M.replaceSource(this.draft,source)
    this.draft.sourceMode='upload';this.draft.mode='upload'
    this.draft.courseIds=D.courses.filter(c=>source.text.includes(c.name)||source.text.includes(c.code)).map(c=>c.id)
    if(!this.draft.courseIds.length)this.draft.courseIds=D.courses.slice(0,24).map(c=>c.id)
    M.syncBlueprintRelations(this.draft)
    this.log('解析本地旧版培养方案',`${source.fileName}，识别 ${source.recognized} 章`,{object:source.fileName})
    this.save();this.notice=`已解析「${source.fileName}」，识别 ${source.recognized} 章 · 匹配 ${this.draft.courseIds.length} 门教务课，可点击「校对解析结果」核对`
   }catch(err){this.error=err.message||'文件读取失败，请重试'}
   finally{this.busy=false;if(this.isConnected)this.render()}
  }

  async generate(options={preserveLocked:true}){
   const d=this.draft
   this.busy=true;this.generating=true;this.generationProgress=15;this.progress='正在交叉对标三大参考依据与修订蓝图';this.render()
   const defs=M.chapterDefs(d)
   for(let i=0;i<Math.min(defs.length,6);i++){
    await new Promise(resolve=>{this.generationTimer=setTimeout(resolve,45)})
    if(!this.isConnected)return
    this.progress=`正在生成带溯源章节：${defs[i].title}（${i+1}/${defs.length}）`
    this.generationProgress=Math.round(((i+1)/Math.min(defs.length,6))*100)
    const text=this.querySelector('.tp-generation-overlay p'),bar=this.querySelector('.tp-generation-overlay .tp-card-progress span')
    if(text)text.textContent=this.progress;if(bar)bar.style.width=this.generationProgress+'%'
   }
   d.baseline=M.copy(d.source?.chapters||{})
   M.regenerate(d,{preserveLocked:options.preserveLocked!==false})
   d.generated=true;d.workflowSteps=4;d.step=4;d.maxStep=4
   const lockedCount=new Set([...(d.editedChapterIds||[]),...(d.lockedChapterIds||[])]).size
   this.log('生成带溯源修订稿',options.preserveLocked&&lockedCount?`增量更新未锁定章节，保留 ${lockedCount} 个人工精修章节`:`按修订蓝图生成 ${defs.length} 章带溯源修订稿`)
   this.busy=false;this.generating=false;this.chapter='goals';this.editorView='diff';this.panel='assistant'
   this.notice=options.preserveLocked&&lockedCount?`已按最新蓝图增量更新未锁定章节，完整保留 ${lockedCount} 个已精修章节`:'已生成带三色溯源的修订稿，请逐条采纳或还原'
   this.save();this.render()
  }

  renderRevision(applying){
   const selectors=['.tp-chapter-nav','.tp-document-scroll','.tp-assistant-content']
   const positions=selectors.map(selector=>{const area=this.querySelector(selector);return [area?.scrollTop||0,area?.scrollLeft||0]})
   if(applying)this.render()
   else if(this.panel==='assistant'){
    const phase=this.revisionOperation?.phase,assistant=this.querySelector('.tp-assistant-content')
    if(assistant)assistant.innerHTML=V.revisionAssistant(this,phase)
   }
   selectors.forEach((selector,index)=>this.querySelector(selector)?.scrollTo(positions[index][1],positions[index][0]))
   this.renderNotice()
  }

  async runRevision(phase,work){
   if(this.revisionOperation||this.viewResult||this.screen!=='flow'||this.draft?.step!==4||!this.draft.generated)return
   const applying=phase==='apply'
   if(applying&&(!this.suggestion?.apply||!this.suggestion.text.trim()))return
   const operation={phase,planId:this.draft.id,chapter:this.chapter}
   this.revisionOperation=operation
   if(this.panel==='assistant'&&!applying)this.suggestion=null
   this.renderRevision(applying)
   try{
    await new Promise(resolve=>setTimeout(resolve,220))
    if(!this.isConnected||this.revisionOperation!==operation)return
    work()
   }catch(err){this.error=err.message||'精修建议生成失败'}
   finally{
    if(this.revisionOperation===operation){this.revisionOperation=null;if(this.isConnected)this.render()}
   }
  }

  suggest(){
   const d=this.draft,js=M.selectedJobs(d),stds=M.selectedStandards(d),bms=M.selectedBenchmarks(d)
   const req=this.prompt?.trim()||'强化工程认证可衡量性与区域产教融合特色'
   const chapTitle=M.chapterDefs(d).find(c=>c.id===this.chapter)?.title||'当前章节'
   const lines=[
    `【${chapTitle} · 智能体精修建议】`,
    `针对指令「${req}」，结合${stds[0]?.source||'专业教学标准'}与${js.slice(0,2).map(j=>j.name).join('、')||'核心岗位'}能力要求，建议将本章核心表述优化为：`,
    `围绕${d.region||'区域'}智能建造产业升级，突出理实一体项目化训练、数字化协同能力考核指标与企业导师联合评价机制，确保每项培养要求均有对应课程与可衡量达成证据${bms[0]?`（参考${bms[0].school}${bms[0].year||''}标杆实践）`:''}。`
   ]
   this.suggestion={title:`精修 Diff 建议（${chapTitle}）`,text:lines.join('\n\n'),apply:true,prompt:req}
  }

  applyChapterSuggestion(){
   const d=this.draft,id=this.chapter,sug=this.suggestion
   if(!sug?.text)return
   const stds=M.selectedStandards(d),jobs=M.selectedJobs(d),bms=M.selectedBenchmarks(d)
   const sources=[
    stds[0]?{kind:'standard',label:stds[0].shortTag||stds[0].code||'标准',refId:stds[0].id,excerpt:stds[0].text}:null,
    jobs[0]?{kind:'industry',label:M.jobShortLabel(jobs[0]),refId:jobs[0].id,excerpt:jobs[0].occupation}:null,
    bms[0]?{kind:'benchmark',label:`${bms[0].school}${bms[0].year||''}`,refId:bms[0].id,excerpt:bms[0].summary}:null
   ].filter(Boolean)
   d.chapterDiffs=d.chapterDiffs||{}
   d.chapterDiffs[id]=[...(d.chapterDiffs[id]||[]),{
    id:M.uid('diff'),
    title:`智能体精修：${(sug.prompt||'章节优化').slice(0,22)}`,
    before:d.chapters[id]?(d.chapters[id].split('\n')[0].slice(0,110)+'…'):'',
    after:sug.text,
    status:'pending',
    isNewOnly:M.isBlankMode(d),
    sources
   }]
   d.chapters[id]=M.composeChapterFromDiffs(d,id)
   delete d.chapterHtml[id]
   this.markEdited()
   this.log('插入智能体精修 Diff',sug.title,{object:M.chapterDefs(d).find(c=>c.id===id)?.title||id})
   this.suggestion=null;this.editorView='diff';this.notice='已作为修订痕迹插入本章，可在中栏逐条采纳或还原'
   this.save()
  }

  diagnose(){
   const d=this.draft,text=d.chapters[this.chapter]||'',items=[]
   if(!text.trim())items.push('本章正文为空，请补充。')
   if(M.isEngineering(d)&&this.chapter==='goals'&&!/5年|五年/.test(text))items.push('培养目标建议明确体现毕业后5年左右的预期职业胜任力。')
   if(M.isEngineering(d)&&this.chapter==='requirements'){const missing=M.engineeringOutcomes.filter(t=>!text.includes(t));if(missing.length)items.push('2024版工程认证要求建议覆盖：'+missing.slice(0,5).join('、'))}
   this.suggestion={title:'本章规范合规检查',text:[...M.chapterRules(d,this.chapter),...items,items.length?'请结合上述检查项微调表述。':'本章已满足当前所选框架的关键合规要点。'].join('\n\n'),apply:false};this.panel='assistant';this.render()
  }

  keydown(event){
   if(event.key==='Escape'&&this.recordDialog){event.preventDefault();this.closeRecords();return}
   if(event.key==='Escape'&&this.managingChapters){event.preventDefault();this.managingChapters=false;this.render();return}
   if(event.key==='Escape'&&this.querySelector('[data-rich-table-overlay]')){event.preventDefault();this.querySelector('[data-rich-table-overlay]').remove();this.restoreSelection();return}
   if(event.key==='Escape'&&(this.infoDrawer||this.parseAuditDrawer||this.jobsDrawer||this.coursesDrawer||this.matrixModal||this.regenConfirmModal||this.diffOverwriteConfirm||this.publishModal||this.drawer||this.relation||this.newCourse)){
    this.closeAllOverlays();this.render();this.returnFocus?.focus();return
   }
  }
 }
 customElements.define('talent-plan-workbench',TalentPlanWorkbench)
})(globalThis)
