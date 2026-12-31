/** Accessible shared presentation for the 3-step evidence-driven talent-plan workspace. */
;(function(root){
 const M=root.TalentPlanModel,D=root.TalentPlanData,e=M.esc
 const icon=(name,size=18)=>{const paths={spark:'m12 3 2.5 6.5L21 12l-6.5 2.5L12 21l-2.5-6.5L3 12l6.5-2.5Z',file:'M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Zm0 0v6h6M8 13h8M8 17h6',book:'M12 6c-3-3-7-3-10-1v15c3-2 7-2 10 1 3-3 7-3 10-1V5c-3-2-7-2-10 1Zm0 0v15',job:'M9 6V3h6v3M3 6h18v14H3ZM3 11c5 4 13 4 18 0M10 13h4',arrow:'M5 12h14m-5-5 5 5-5 5',check:'m5 12 4 4L19 6',upload:'M12 16V3m-5 5 5-5 5 5M4 16v5h16v-5',layers:'m12 3 10 5-10 5L2 8Zm-10 9 10 5 10-5M2 16l10 5 10-5',clock:'M12 8v5l3 2M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0',link:'M10 13a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-2 2M14 11a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l2-2',search:'m20 20-5-5M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0',edit:'m16 3 5 5-12 12-6 1 1-6ZM13 6l5 5',shield:'M12 2 3 6v6c0 5 9 10 9 10s9-5 9-10V6Z m-5 10 3 3 5-6',refresh:'M21 12a9 9 0 0 1-15.4 6.4L3 16m0-4a9 9 0 0 1 15.4-6.4L21 8m0-5v5h-5M3 21v-5h5',lock:'M7 11V7a5 5 0 0 1 10 0v4M5 11h14v10H5Z',sliders:'M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6',school:'M3 10 12 4l9 6M5 10v9h14v-9M9 19v-5h6v5',chart:'M3 3v18h18M7 16v-4M12 16V8M17 16v-6',panelRight:'M3 5h18v14H3ZM15 5v14'};return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[name]||paths.file}"/></svg>`}
 const button=(action,text,cls='',attrs='')=>`<button type="button" class="tp-btn ${cls}" data-tp="${action}" ${attrs}>${text}</button>`
 const badge=(text,tone='')=>`<span class="tp-badge ${tone}">${e(text)}</span>`
 const search=(key,value,placeholder)=>`<label class="tp-search">${icon('search',16)}<input data-search="${key}" value="${e(value)}" placeholder="${e(placeholder)}" aria-label="${e(placeholder)}"></label>`
 const empty=text=>`<div class="tp-empty">${icon('file',30)}<p>${e(text)}</p></div>`
 const header=(title,desc,actions='')=>`<div class="tp-section-head"><div><h2>${title}</h2>${desc?`<p>${desc}</p>`:''}</div><div class="tp-actions">${actions}</div></div>`
 const stamp=date=>date?new Date(date).toLocaleString('zh-CN',{timeZone:'Asia/Shanghai',hour12:false}):''
 const template=(d,state)=>{const list=M.allTemplates?M.allTemplates(d,state):M.templates;return list.find(t=>t.id===d.templateId)||list[0]}

 const steps=[
  { id: 1, title: '选择修订底稿', sub: '基础信息与底稿来源' },
  { id: 2, title: '确认参考依据', sub: '标准、岗位与标杆方案' },
  { id: 3, title: '诊断与修订蓝图', sub: '三维差距与增量审批' },
  { id: 4, title: '溯源精修与发布', sub: '逐条采纳并同步成果' }
 ]
 const stepLabel = n => (steps.find(x => x.id === n) || steps[0]).title

 const stepper = d => `<nav class="tp-stepper tp-stepper-4" aria-label="人培修制定步骤">${steps.map(st=>{
  const current = d.step === st.id
  const done = d.step > st.id
  const disabled = st.id > (d.maxStep || d.step) && !(st.id === 4 && d.generated)
  return `<button type="button" data-tp-step="${st.id}" class="${current?'active':done?'done':''}" aria-current="${current?'step':'false'}" ${disabled?'disabled':''}>
   <span>${done?icon('check',15):st.id}</span>
   <div><strong>${st.title}</strong><small>${st.sub}</small></div>
  </button>`
 }).join('')}</nav>`

 const evidencePills = d => {
  const stds = Array.isArray(d.standardIds) ? d.standardIds.length : (d.standardId ? 1 : 0)
  const jobs = (d.jobIds||[]).length
  const bms = (d.benchmarkIds||[]).length
  return `<div class="tp-ev-lights" aria-label="已挂载三大依据状态">
   <span class="tp-ev-light standard ${stds?'on':''}" title="标准文件：${stds}项">📘 标准 ${stds}</span>
   <span class="tp-ev-light industry ${jobs?'on':''}" title="产业数据：${jobs}个岗位">📊 产业 ${jobs}</span>
   <span class="tp-ev-light benchmark ${bms?'on':''}" title="其他人培：${bms}份标杆">🏛️ 他校 ${bms}</span>
  </div>`
 }

 const sourceTag = src => {
  if(!src) return ''
  const emoji = src.kind==='standard'?'📘':src.kind==='industry'?'📊':'🏛️'
  return `<button type="button" class="tp-src-pill ${e(src.kind)}" data-tp="locate-evidence" data-kind="${e(src.kind)}" data-ref-id="${e(src.refId||'')}" data-tooltip="${e(src.excerpt||src.label)}" title="点击在右侧定位依据原文">${emoji} ${e(src.label)}<span class="tp-src-popover" role="tooltip"><strong>${emoji} ${e(src.label)}</strong><span>${e(src.excerpt||'点击定位本次依据原文')}</span><em>点击定位右栏原文 ↗</em></span></button>`
 }

 const staticSourceTag = src => {
  if(!src) return ''
  const emoji = src.kind==='standard'?'📘':src.kind==='industry'?'📊':'🏛️'
  return `<span class="tp-src-pill static ${e(src.kind)}" title="${e(src.excerpt||src.label)}">${emoji} ${e(src.label)}</span>`
 }

 const cardHeader=(label,tone,id,name)=>`<div class="tp-plan-card-head">${badge(label,tone)}${button('delete-plan','删除','link tp-delete-plan',`data-id="${e(id)}" aria-label="删除${e(label)}：${e(name)}"`)}</div>`
 const recordFieldNames={title:'修订标题',version:'适用版本',content:'修订内容',name:'名称',status:'状态',classType:'培养班型',sourcePlanId:'来源方案',planId:'培养方案',jobId:'岗位',courseId:'课程',abilityIds:'支撑能力',confirmed:'已确认',manual:'人工维护',reason:'确认依据',confirmedAt:'确认时间',code:'课程代码',credits:'学分',semester:'开课学期',college:'开课单位',type:'类别',templateId:'章节框架',standardId:'参考依据',fileName:'文件名称',recognized:'识别章节数'}
 const recordText=(value,s,field='')=>{
  if(value==null||value==='')return '未填写'
  if(typeof value==='boolean')return value?'是':'否'
  if(Array.isArray(value))return value.length?value.map((item,i)=>`${typeof item==='object'?`${i+1}. `:''}${recordText(item,s,field)}`).join('\n'):'无'
  if(typeof value==='object')return Object.entries(value).filter(([key])=>!['id','actorId','createdById','updatedById'].includes(key)).map(([key,item])=>`${recordFieldNames[key]||key}：${recordText(item,s,key)}`).join('\n')||'无'
  if(['sourcePlanId','planId','来源方案','归档版本','来源版本','新草稿'].includes(field))return M.planById?.(s?.state||{},value)?.name||'关联方案已不可用'
  if(field==='jobId')return D.jobs.find(j=>j.id===value)?.name||'岗位信息已不可用'
  if(field==='courseId')return M.courseCatalog(M.planById?.(s?.state||{},s?.recordDialog?.planId)||{}).find(c=>c.id===value)?.name||'课程信息已不可用'
  if(field==='abilityIds')return D.jobs.flatMap(j=>j.abilities).find(a=>a.id===value)?.name||'能力信息已不可用'
  if(field==='templateId')return (M.allTemplates?M.allTemplates(null,s?.state):M.templates).find(t=>t.id===value)?.name||'章节框架已不可用'
  if(field==='standardId')return M.references.find(r=>r.id===value)?.title||'参考依据已不可用'
  if(field==='confirmedAt')return recordTime(value)
  if(value==='existing'||/^(?:plan|result)-[a-z0-9]+-/.test(String(value)))return M.planById?.(s?.state||{},value)?.name||'关联方案已不可用'
  return String(value)
 }
 const activityType=type=>(M.activityTypes||[]).find(x=>x.id===type)?.label||type||'方案操作'
 const activityTitle=x=>x.action||x.title||activityType(x.type)
 const actorName=actor=>{
  const raw=M.actorLabel?M.actorLabel(actor):actor?.name||'未记录'
  if(raw==='专业负责人')return '张明'
  if(raw==='专业成员')return '陈思远'
  return raw
 }
 const defaultActivityActors=['张明','陈思远','林静怡','周建华','李文博','赵晓峰']
 const activityActorName=x=>{
  const raw=x?.actor?.name
  if(raw==='专业负责人')return '张明'
  if(raw==='专业成员')return '陈思远'
  if(raw&&raw!=='未记录')return raw
  const seed=String(x?.id||x?.at||x?.action||x?.title||'0')
  let hash=0;for(let i=0;i<seed.length;i++)hash=(hash*31+seed.charCodeAt(i))>>>0
  return defaultActivityActors[hash%defaultActivityActors.length]
 }
 const recordTime=at=>at?(Number.isNaN(new Date(at).getTime())?String(at):stamp(at)):'时间未记录'
 const planRecord=(s,id)=>M.planRecord?M.planRecord(s.state,id):{revisionNotes:[],activity:[]}
 const planActivity=(s,id,filters={})=>{
  const keyword=String(filters.keyword||'').trim().toLowerCase()
  const list=M.activityList?M.activityList(s.state,id,{...filters,keyword:''}):[]
  if(!keyword)return list
  return list.filter(row=>[row.action,row.module,row.object,row.detail,activityActorName(row),M.actorLabel?.(row.actor),M.roleLabel?.(row.actor?.role),JSON.stringify(row.before??''),JSON.stringify(row.after??'')].join(' ').toLowerCase().includes(keyword))
 }
 const activityPreview=x=>`<li class="tp-activity-preview"><span class="tp-activity-label">最近</span><strong>${e(activityTitle(x))}</strong><small><span>${e(activityActorName(x))}</span><time datetime="${e(x.at||'')}">${e(recordTime(x.at))}</time></small></li>`
 const cardActions=(s,id,primary)=>{
  const name=M.planById?.(s.state,id)?.name||''
  return `<div class="tp-card-actions">${primary}<span class="tp-card-links">${button('open-revisions','修订记录','link tp-revision-trigger',`data-id="${e(id)}" aria-label="查看${e(name)}的修订记录"`)}${button('open-activity','操作记录','link',`data-id="${e(id)}" aria-label="查看${e(name)}的全部操作记录"`)}</span></div>`
 }
 const cardRecords=(s,id)=>{
  const activity=planActivity(s,id).slice(0,1),name=M.planById?.(s.state,id)?.name||''
  return `<section class="tp-card-records" aria-label="${e(name)}的最近操作">${activity.length?`<ol class="tp-activity-preview-list">${activity.map(activityPreview).join('')}</ol>`:'<p class="tp-card-records-empty">暂无操作记录</p>'}</section>`
 }
 const cardProgress=step=>{const n=Math.max(1,Math.min(steps.length,step||1));return `<div class="tp-card-step"><div class="tp-card-progress"><span style="width:${Math.round(n/steps.length*100)}%"></span></div><small>${n}/${steps.length}</small></div>`}

 const cardClassTypeControl=item=>{
  const current=String(item.classType||'普通班').trim()||'普通班'
  const options=M.classTypeOptions?M.classTypeOptions(item.year,current):['普通班','现代学徒制班','订单班','中外合作班','卓越工程师班','专升本班']
  return `<div class="tp-card-class-row"><label class="tp-card-class-field"><span class="tp-card-class-label">培养班型</span><select class="tp-card-class-select" data-plan-class-type="${e(item.id)}" aria-label="${e(item.name)}的培养班型">${options.map(opt=>`<option value="${e(opt)}" ${opt===current?'selected':''}>${e(opt)}</option>`).join('')}</select></label></div>`
 }

 /* ================= 0. 工作台 ================= */
 const home=s=>{
  const d=s.state.draft,drafts=s.state.drafts||[],results=s.state.results||[]
  const getYear=plan=>M.planYear?M.planYear(plan):(String(plan?.year??'').match(/(\d{4})/)?.[1]||String(plan?.name??'').match(/(20\d{2}|19\d{2})/)?.[1]||'')
  const entries=[]
  if(d){
   const year=getYear(d),classType=d.classType||'普通班'
   entries.push({kind:'active',id:d.id,name:d.name,year,classType,html:`<article class="tp-plan-card is-active-draft">
     ${cardHeader(`进行中 · ${stepLabel(d.step)}`,'blue',d.id,d.name)}
     <h3>${e(d.name)}</h3>
     <p class="tp-card-meta-line">${e(year||d.year||'未标注')}级 · ${e(d.level)} · 更新于 ${stamp(d.updatedAt)}</p>
     ${cardClassTypeControl({id:d.id,name:d.name,year,classType})}
     ${cardProgress(d.step)}
     ${cardActions(s,d.id,button('resume','继续编辑','primary sm'))}
     ${cardRecords(s,d.id)}
    </article>`})
  }
  if(!s.state.existingPlanHidden){
   const year=getYear(D.existing),classType=s.state.existingClassType||D.existing.classType||'普通班'
   entries.push({kind:'existing',id:'existing',name:D.existing.name,year,classType,html:`<article class="tp-plan-card existing">
     ${cardHeader('现行方案','existing','existing',D.existing.name)}
     <h3>${e(D.existing.name)}</h3>
     <p class="tp-card-meta-line">${e(D.existing.level)} · ${D.courses.length} 门教务课程</p>
     ${cardClassTypeControl({id:'existing',name:D.existing.name,year,classType})}
     ${cardActions(s,'existing',button('start-round','以此为底稿修订','sm','data-from="existing"'))}
     ${cardRecords(s,'existing')}
    </article>`})
  }
  drafts.slice().reverse().forEach(x=>{
   const year=getYear(x),classType=x.classType||'普通班'
   entries.push({kind:'draft',id:x.id,name:x.name,year,classType,html:`<article class="tp-plan-card">
     ${cardHeader(`草稿 · ${stepLabel(x.step||1)}`,'',x.id,x.name)}
     <h3>${e(x.name)}</h3>
     <p class="tp-card-meta-line">${e(year||x.year||'未标注')}级 · ${e(x.level)} · 更新于 ${stamp(x.updatedAt)}</p>
     ${cardClassTypeControl({id:x.id,name:x.name,year,classType})}
     ${cardProgress(x.step||1)}
     ${cardActions(s,x.id,button('resume','继续编辑','sm',`data-id="${e(x.id)}"`))}
     ${cardRecords(s,x.id)}
    </article>`})
  })
  results.slice(-3).reverse().forEach(x=>{
   const year=getYear(x),classType=x.classType||'普通班'
   entries.push({kind:'archived',id:x.id,name:x.name,year,classType,html:`<article class="tp-plan-card archived">
     ${cardHeader('已归档','green',x.id,x.name)}
     <h3>${e(x.name)}</h3>
     <p class="tp-card-meta-line">${e(x.level)} · 归档于 ${stamp(x.savedAt)}</p>
     ${cardClassTypeControl({id:x.id,name:x.name,year,classType})}
     ${cardActions(s,x.id,button('view-result','查看归档','sm',`data-id="${e(x.id)}"`))}
     ${cardRecords(s,x.id)}
    </article>`})
  })
  const total=entries.length
  const groupMap=new Map()
  for(const item of entries){
   const key=item.year||'other'
   if(!groupMap.has(key))groupMap.set(key,{key,year:item.year,label:item.year?`${item.year}年`:'其他年份',items:[]})
   groupMap.get(key).items.push(item)
  }
  const yearGroups=[...groupMap.values()].sort((a,b)=>{
   if(a.key==='other')return 1
   if(b.key==='other')return -1
   return Number(b.year)-Number(a.year)
  })
  const activeYear=s.yearFilter&&yearGroups.some(g=>g.key===s.yearFilter)?s.yearFilter:''
  const visibleGroups=activeYear?yearGroups.filter(g=>g.key===activeYear):yearGroups
  const collapsedYears=s.collapsedYears||{}
  return `<div class="tp-home tp-home-v2 tp-home-lark">
   <header class="tp-lark-head tp-lark-hero">
    <div class="tp-lark-head-main">
     <h1>人培智能修制定工作台</h1>
     <p>汇聚本校方案与产业岗位，由 AI 生成修订蓝图，确认后同步至建设成果。</p>
     <div class="tp-actions tp-lark-hero-cta">
      ${button('start-round','开始修订 '+icon('arrow',16),'primary large')}
      ${button('results',icon('layers',16)+' 查看建设成果','tp-btn-ghost large')}
     </div>
    </div>
    <div class="tp-lark-hero-art" aria-hidden="true">
     <svg viewBox="0 0 240 168" fill="none">
      <rect x="44" y="18" width="132" height="132" rx="12" fill="#fff" stroke="#d1dffd"/>
      <rect x="62" y="40" width="64" height="8" rx="4" fill="#3370ff"/>
      <rect x="62" y="60" width="96" height="6" rx="3" fill="#e1eaff"/>
      <rect x="62" y="74" width="80" height="6" rx="3" fill="#e1eaff"/>
      <rect x="62" y="88" width="90" height="6" rx="3" fill="#e1eaff"/>
      <rect x="62" y="110" width="40" height="18" rx="4" fill="#f0f4ff" stroke="#bacefd"/>
      <rect x="150" y="70" width="70" height="70" rx="12" fill="#3370ff"/>
      <path d="m185 86 4.5 11.5L201 102l-11.5 4.5L185 118l-4.5-11.5L169 102l11.5-4.5Z" fill="#fff"/>
      <circle cx="30" cy="42" r="6" fill="#bacefd"/><circle cx="212" cy="34" r="4" fill="#bacefd"/>
     </svg>
    </div>
   </header>

   <div class="tp-lark-section-head">
    <div class="tp-lark-section-title"><h2>我的方案</h2><span>${total}</span></div>
    ${yearGroups.length?`<div class="tp-year-filters" role="tablist" aria-label="按年份筛选方案">
     <button type="button" role="tab" aria-selected="${activeYear===''}" class="tp-year-filter-btn ${activeYear===''?'active':''}" data-tp="filter-year" data-year=""><span>全部</span><small>${total}</small></button>
     ${yearGroups.map(g=>`<button type="button" role="tab" aria-selected="${activeYear===g.key}" class="tp-year-filter-btn ${activeYear===g.key?'active':''}" data-tp="filter-year" data-year="${e(g.key)}"><span>${e(g.label)}</span><small>${g.items.length}</small></button>`).join('')}
    </div>`:''}
   </div>
   ${total?`<div class="tp-year-groups">${visibleGroups.map(g=>{
    const collapsed=!activeYear&&!!collapsedYears[g.key]
    return `<section class="tp-year-group ${collapsed?'is-collapsed':''}" data-year-group="${e(g.key)}" aria-label="${e(g.label)}培养方案">
     <div class="tp-year-group-head">
      <button type="button" class="tp-year-toggle" data-tp="toggle-year-group" data-year="${e(g.key)}" aria-expanded="${!collapsed}">
       <span class="tp-year-caret" aria-hidden="true">▾</span>
       <strong class="tp-year-title">${e(g.label)}</strong>
       <span class="tp-year-count">${g.items.length} 份方案</span>
      </button>
      <span class="tp-year-rule" aria-hidden="true"></span>
     </div>
     ${collapsed?'':`<div class="tp-plan-grid">${g.items.map(item=>item.html).join('')}</div>`}
    </section>`
   }).join('')}</div>`:empty('暂无培养方案，点击上方“开始修订”创建方案')}
  </div>`
 }

 /* ================= Step 1：选择修订底稿 ================= */
 const field=(label,key,value,type='text')=>`<label class="tp-field"><span>${label}</span><input type="${type}" data-field="${key}" value="${e(value)}" ${type==='number'?'min="1" max="8"':''}></label>`
 const selectField=(label,key,value,options)=>`<label class="tp-field"><span>${label}</span><select data-field="${key}" aria-label="${label}"><option value="" ${options.some(o=>o.value===value)?'':'selected'} disabled>请选择${label}</option>${options.map(o=>`<option value="${e(o.value)}" ${o.value===value?'selected':''}>${e(o.label)}</option>`).join('')}</select></label>`

 const setup = s => {
  const d = s.state.draft
  const defs = M.chapterDefs(d)
  const audit = M.parseAudit(d)
  const mode = d.sourceMode || (M.isBlankMode(d) ? 'blank' : d.source?.isExisting ? 'existing' : 'upload')
  const sourceOptions = [
   { mode: 'existing', title: '本校现行方案', desc: '沿用当前专业现行培养方案，自动解析章节与教务课程' },
   { mode: 'upload', title: '上传旧版文档', desc: '上传本地 PDF / DOCX / TXT 培养方案并自动识别章节' },
   { mode: 'blank', title: '从零新建', desc: '不使用旧底稿，按所选章节框架与下一步参考依据直接生成初稿' }
  ]

  return `<div class="tp-stage tp-step1 tp-step1-lark">
   <div class="tp-identity-bar" role="region" aria-label="方案基础信息">
    <div class="tp-identity-summary" title="${e(`${d.name} · ${d.code} · ${d.level} · ${d.classType||'普通班'} · ${d.year}级 ${d.years}年制 · ${d.region} · ${template(d,s.state).name}(${defs.length}章)`)}">
     <strong>${e(d.name)}</strong>
     <span class="tp-id-meta">${e(d.level)} · ${e(d.classType||'普通班')} · ${e(d.year)}级 ${d.years}年制 · ${e(d.region)} · ${e(template(d,s.state).name)}(${defs.length}章)</span>
    </div>
    <div class="tp-identity-actions">
     ${button('open-info-drawer',icon('sliders',14)+' 基础信息','sm tp-btn-ghost')}
     ${button('manage-chapters',icon('layers',14)+' 管理章节','sm tp-btn-ghost')}
    </div>
   </div>

   <section class="tp-lark-block tp-step1-source" aria-label="修订底稿">
    <div class="tp-lark-block-head">
     <div>
      <h3>选择修订底稿</h3>
      <p class="tp-step-desc">选择已有方案作为修订底稿，或从零起草后在下一步配置参考依据。</p>
     </div>
    </div>
    <div class="tp-source-cards" role="tablist" aria-label="底稿来源切换">
     ${sourceOptions.map(opt=>{
      const active = mode === opt.mode
      return `<button type="button" role="tab" aria-selected="${active}" class="tp-source-card ${active?'active':''}" data-tp="source-mode" data-mode="${opt.mode}">
       <span class="tp-source-radio" aria-hidden="true"></span>
       <div class="tp-source-card-body">
        <strong>${opt.title}</strong>
        <small>${opt.desc}</small>
       </div>
      </button>`
     }).join('')}
    </div>
    <div class="tp-source-detail">
     ${mode==='blank' ? `
      <div class="tp-source-blank-note"><p>不使用旧底稿，进入下一步确认参考依据后，AI 将依据所选章节框架（${defs.length} 章）、标准文件、产业岗位与标杆方案直接生成初稿。</p></div>
     ` : (d.source?.text ? `
      <div class="tp-source-parsed">
       <div class="tp-source-parsed-main">
        <span class="tp-ok-pill">${icon('check',14)} 已解析</span>
        <strong>${e(d.source.fileName)}</strong>
        <span class="tp-parsed-stat">${audit.recognizedCount} 章 · ${audit.matchedCourses.length} 门课程</span>
       </div>
       <div class="tp-source-parsed-ops">
        ${mode==='upload' ? `<label class="tp-btn sm tp-inline-file">重新上传<input type="file" accept=".pdf,.docx,.txt" data-upload hidden></label>` : ''}
        ${button('open-parse-audit','校对解析结果','sm link')}
       </div>
      </div>
     ` : `
      <label class="tp-dropzone tp-dropzone-compact ${s.busy?'busy':''}" data-dropzone>
       <input type="file" accept=".pdf,.docx,.txt" data-upload ${s.busy?'disabled':''}>
       <span class="tp-upload-icon">${icon('upload',20)}</span>
       <div><strong>${s.busy?e(s.progress||'正在读取正文…'):'点击或拖拽上传旧版人才培养方案'}</strong><small>支持 PDF / DOCX / TXT，最大 30 MB</small></div>
      </label>
     `)}
    </div>
   </section>
  </div>`
 }

 /* ================= Step 2：确认参考依据 ================= */
 const evidence = s => {
  const d = s.state.draft
  const stdCount = (d.standardIds || []).length
  const jobs = M.selectedJobs(d)
  const coreAbilityCount = M.allCoreAbilities(d).length
  const benchmarks = M.benchmarkCatalog(d)
  const selBmIds = new Set(d.benchmarkIds || [])
  const maxBm = M.MAX_BENCHMARKS || 3
  const mode = d.sourceMode || (M.isBlankMode(d) ? 'blank' : d.source?.isExisting ? 'existing' : 'upload')

  return `<div class="tp-stage tp-step2-evidence tp-step1-lark">
   <div class="tp-identity-bar" role="region" aria-label="底稿与标准摘要">
    <div class="tp-identity-summary">
     <strong>${e(d.name)}</strong>
     <span class="tp-id-meta">底稿：${e(mode==='blank'?'从零新建':(d.source?.fileName||'本校现行方案'))}</span>
    </div>
    <span class="tp-auto-std" title="国家专业教学标准与认证标准按专业自动匹配，生成时自动引用">${icon('check',14)} 标准文件已按专业自动匹配 ${stdCount} 项</span>
   </div>

   <section class="tp-lark-block tp-lark-evidence" aria-label="参考依据">
    <div class="tp-lark-block-head">
     <div>
      <h3>确认参考依据</h3>
      <p class="tp-step-desc">系统已自动匹配专业标准与推荐岗位，可按需增减岗位或对标院校方案。</p>
     </div>
    </div>
    <div class="tp-evidence-grid">
     <section class="tp-ev-card industry" aria-label="产业数据依据">
      <header>
       <div class="tp-ev-card-title"><h4>产业数据</h4><small>对接的核心岗位</small></div>
       <span class="tp-ev-count">${jobs.length} 个岗位 · ${coreAbilityCount} 项能力</span>
      </header>
      <div class="tp-ev-list">
       ${jobs.length ? jobs.map(j=>`<div class="tp-ev-job-row">
        <button type="button" class="tp-ev-job-main" data-tp="job-detail" data-id="${e(j.id)}" title="查看典型工作任务与核心能力">
         <strong>${e(j.name)}</strong>
         <small>${M.jobCoreAbilities(j).length} 项核心能力</small>
        </button>
        ${button('remove-job','×','icon sm',`data-id="${e(j.id)}" aria-label="移除${e(j.name)}"`)}
       </div>`).join('') : `<div class="tp-ev-empty">暂未选择岗位</div>`}
      </div>
      <footer>
       ${button('open-jobs-drawer',`调整岗位`,'sm link')}
       ${button('refresh-industry-jobs',icon('refresh',13)+' 从产教模型刷新','sm link tp-link-muted')}
      </footer>
     </section>

     <section class="tp-ev-card benchmark" aria-label="其他人培依据">
      <header>
       <div class="tp-ev-card-title"><h4>其他人培</h4><small>对标院校方案，最多 ${maxBm} 份</small></div>
       <span class="tp-ev-count">已选 ${selBmIds.size}/${maxBm} 份</span>
      </header>
      ${selBmIds.size>=maxBm?`<div class="tp-ev-limit-tip" role="status">已达 ${maxBm} 份上限，可先取消一份再换选</div>`:''}
      <div class="tp-ev-list">
       ${benchmarks.map(b=>{
        const checked = selBmIds.has(b.id)
        const limitLocked = !checked && selBmIds.size >= maxBm
        return `<label class="tp-ev-item ${checked?'selected':''} ${limitLocked?'is-limit-locked':''}" title="${e(b.summary||'')}">
         <input type="checkbox" data-bm-check="${e(b.id)}" ${checked?'checked':''} ${limitLocked?'disabled':''}>
         <div class="tp-ev-item-body">
          <strong>${e(b.school)} · ${e(b.major)}</strong>
          <small>${e(b.year||'2025')}版 · ${e(b.type)}</small>
         </div>
         ${b.custom ? button('remove-custom-bm','×','icon sm',`data-id="${e(b.id)}" aria-label="移除${e(b.name)}"`) : ''}
        </label>`
       }).join('')}
      </div>
      <footer>
       <label class="tp-btn sm link tp-ev-action-btn ${selBmIds.size>=maxBm?'is-disabled':''}" title="${selBmIds.size>=maxBm?`已达 ${maxBm} 份上限，请先取消一份再上传`:'上传本地他校人培方案'}">＋ 上传他校方案<input type="file" accept=".pdf,.docx,.txt" data-upload-benchmark hidden></label>
      </footer>
     </section>
    </div>
   </section>
  </div>`
 }

 /* ================= Step 2：AI 诊断与修订蓝图 ================= */
 const step2 = s => {
  const d = s.state.draft
  const blankMode = M.isBlankMode(d)
  const diag = M.diagnosisSummary(d)
  const cov = M.computeCoverage(d)
  const courseSugs = M.buildCourseSuggestions(d)
  const goalSugs = M.buildGoalSuggestions(d)
  const addItems = courseSugs.filter(c => c.group === 'add')
  const upgItems = courseSugs.filter(c => c.group === 'upgrade')
  const trimItems = courseSugs.filter(c => c.group === 'trim')
  const keptCount = Math.max(0, M.selectedCourses(d).length - trimItems.filter(c=>c.accepted).length)
  const openPanels = s.step2Panels || { courses: true, goals: false, jobs: false }

  const renderCourseGroup = (title, tone, items) => {
   if(!items.length) return ''
   return `<div class="tp-bp-group">
    <div class="tp-bp-group-head"><span class="tp-bp-dot ${tone}"></span><h4>${e(title)}</h4><small>${items.filter(i=>i.accepted).length}/${items.length} 项已采纳</small></div>
    <div class="tp-bp-cards">${items.map(c=>`<article class="tp-bp-card ${c.accepted?'accepted':'muted'}">
     <div class="tp-bp-card-main">
      <div class="tp-bp-card-top">
       <span class="tp-code-pill">${e(c.code)}</span>
       <strong>${c.oldName && !blankMode ? `<s class="tp-old-name">${e(c.oldName)}</s> → ` : ''}${e(c.name)}</strong>
       <span class="tp-bp-meta">${c.credits} 学分 · ${e(c.type)} · ${e(c.semester)}</span>
      </div>
      <p>${e(c.actionNote || c.reason)}</p>
      <div class="tp-bp-tags">
       ${(c.sources||[]).map(staticSourceTag).join('')}
       ${c.abilityNames?.length ? `<span class="tp-ab-chip">支撑 ${c.abilityNames.length} 项核心能力：${e(c.abilityNames.slice(0,2).join('、'))}${c.abilityNames.length>2?' 等':''}</span>` : ''}
      </div>
     </div>
     <label class="tp-switch" title="${c.accepted?'已采纳，点击取消':'点击采纳该建议'}">
      <input type="checkbox" data-toggle-course-sug="${e(c.id)}" ${c.accepted?'checked':''} aria-label="采纳${e(c.name)}">
      <span class="tp-switch-track"></span>
      <em>${c.accepted?'已采纳':'不采纳'}</em>
     </label>
    </article>`).join('')}</div>
   </div>`
  }

  return `<div class="tp-stage tp-step2">
   <div class="tp-diag-grid" aria-label="三维度对标诊断摘要">
    ${['standard','industry','benchmark'].map(kind=>{
     const card = diag[kind]
     const emoji = kind==='standard'?'📘':kind==='industry'?'📊':'🏛️'
     return `<article class="tp-diag-card ${kind}">
      <header><span>${emoji} ${e(card.title)}</span><strong>${e(card.headline)}</strong></header>
      <p>${e(card.detail)}</p>
     </article>`
    }).join('')}
   </div>

   <div class="tp-blueprint-header">
    <div>
     <h2>${blankMode ? 'AI 建设规划蓝图' : 'AI 修订蓝图'}</h2>
     <p>${blankMode ? '已依据三大参考依据为您预勾选推荐课程与目标框架，可自由开关微调并实时查看岗课能力覆盖率。' : '已基于底稿与三大依据预勾选推荐修订项，默认聚焦增量变更，切换开关实时重算岗课核心能力覆盖率。'}</p>
    </div>
   </div>

   <!-- 面板 1：课程体系变更建议 + 岗课能力覆盖率（默认展开） -->
   <section class="tp-accordion ${openPanels.courses?'open':''}">
    <button type="button" class="tp-accordion-trigger" data-tp="toggle-panel" data-panel-key="courses" aria-expanded="${!!openPanels.courses}">
     <div><strong>1. ${blankMode ? '课程体系规划建议与岗课覆盖率' : '课程体系变更建议与岗课能力覆盖率'}</strong><small>新增 ${addItems.filter(x=>x.accepted).length} 门 · 升级 ${upgItems.filter(x=>x.accepted).length} 门${blankMode?'':` · 精简 ${trimItems.filter(x=>x.accepted).length} 门`}</small></div>
     <span class="tp-acc-chevron">${openPanels.courses?'▾':'▸'}</span>
    </button>
    ${openPanels.courses ? `<div class="tp-accordion-body">
     ${cov.total > 0 ? `<div class="tp-coverage-card" data-coverage-bar>
      <div class="tp-coverage-top">
       <div>
        <span class="tp-cov-label">岗课核心能力覆盖率${blankMode?'（规划预览）':'（采纳对比）'}</span>
        <div class="tp-cov-numbers">
         ${blankMode
          ? `<strong>0%</strong><i>→</i><strong class="projected">${cov.projectedPct}%</strong><span>（${cov.projectedCovered}/${cov.total} 项核心能力已覆盖 · 已确认 ${cov.confirmedRelations} 条岗课支撑关系）</span>`
          : `<span>原方案 <b>${cov.baselinePct}%</b>（${cov.baselineCovered}/${cov.total}）</span><i>→</i><span>采纳建议后 <strong class="projected">${cov.projectedPct}%</strong>（${cov.projectedCovered}/${cov.total} 项能力已覆盖 · 已确认 ${cov.confirmedRelations} 条支撑关系）</span>`}
        </div>
       </div>
       ${button('open-matrix-modal',icon('sliders',14)+' 查看/微调岗课矩阵','primary-outline sm')}
      </div>
      <div class="tp-cov-track" role="img" aria-label="核心能力覆盖率从${cov.baselinePct}%提升至${cov.projectedPct}%">
       <div class="tp-cov-projected" style="width:${cov.projectedPct}%"></div>
       ${!blankMode ? `<div class="tp-cov-baseline" style="width:${cov.baselinePct}%"></div>` : ''}
      </div>
     </div>` : `<div class="tp-coverage-card tp-coverage-no-jobs" data-coverage-bar>
      <div class="tp-coverage-top">
       <div>
        <span class="tp-cov-label">标准与标杆驱动模式（未挂载产业岗位）</span>
        <div class="tp-cov-numbers"><span>当前按所选标准文件与标杆院校体系生成课程建议；如需开启岗课能力覆盖率核算，可补充关联岗位。</span></div>
       </div>
       ${button('open-jobs-drawer','＋ 补充核心岗位','primary-outline sm')}
      </div>
     </div>`}

     ${renderCourseGroup(blankMode ? '规划核心专业课程' : '建议新增课程', 'add', addItems)}
     ${renderCourseGroup(blankMode ? '规划特色与实践模块' : '建议升级替换课程', 'upgrade', upgItems)}
     ${!blankMode ? renderCourseGroup('建议精简 / 合并课程', 'trim', trimItems) : ''}

     <div class="tp-kept-courses-bar">
      <div>
       <strong>${blankMode ? `已配置公共与专业基础课程 ${keptCount} 门` : `保留原方案教务课 ${keptCount} 门`}</strong>
       <span>含自定义课程 ${(d.customCourses||[]).length} 门，主视图默认折叠以避免干扰审批</span>
      </div>
      ${button('open-courses-drawer','展开完整课表 / 新增自定义课程 →','sm')}
     </div>
    </div>` : ''}
   </section>

   <!-- 面板 2：培养目标与毕业要求修订重点 -->
   <section class="tp-accordion ${openPanels.goals?'open':''}">
    <button type="button" class="tp-accordion-trigger" data-tp="toggle-panel" data-panel-key="goals" aria-expanded="${!!openPanels.goals}">
     <div><strong>2. ${blankMode ? '培养目标与毕业要求规划重点' : '培养目标与毕业要求修订重点'}</strong><small>已采纳 ${goalSugs.filter(g=>g.accepted).length}/${goalSugs.length} 项建议</small></div>
     <span class="tp-acc-chevron">${openPanels.goals?'▾':'▸'}</span>
    </button>
    ${openPanels.goals ? `<div class="tp-accordion-body">
     <div class="tp-goal-sug-list">
      ${goalSugs.map(g=>`<article class="tp-goal-sug-card ${g.accepted?'accepted':'muted'}">
       <label class="tp-goal-sug-check"><input type="checkbox" data-toggle-goal-sug="${e(g.id)}" ${g.accepted?'checked':''}><strong>${e(g.title)}</strong></label>
       ${!blankMode && g.before ? `<div class="tp-mini-before"><span>原表述：</span>${e(g.before)}</div>` : ''}
       <div class="tp-mini-after"><span>${blankMode?'规划要点：':'建议修订：'}</span>${e(g.after)}</div>
       <div class="tp-bp-tags">${(g.sources||[]).map(staticSourceTag).join('')}</div>
      </article>`).join('')}
     </div>
    </div>` : ''}
   </section>

   <!-- 面板 3：已关联岗位与核心能力焦点 -->
   <section class="tp-accordion ${openPanels.jobs?'open':''}">
    <button type="button" class="tp-accordion-trigger" data-tp="toggle-panel" data-panel-key="jobs" aria-expanded="${!!openPanels.jobs}">
     <div><strong>3. 已关联岗位与核心能力焦点</strong><small>${cov.total > 0 ? `${cov.perJob.length} 个核心岗位 · 覆盖 ${cov.projectedCovered}/${cov.total} 项核心能力` : '暂未挂载产业岗位（点击展开补充）'}</small></div>
     <span class="tp-acc-chevron">${openPanels.jobs?'▾':'▸'}</span>
    </button>
    ${openPanels.jobs ? `<div class="tp-accordion-body">
     <div class="tp-job-focus-actions">${button('open-jobs-drawer','＋ 调整关联岗位','sm')}<span>增删岗位将实时重算上方能力覆盖率与修订蓝图</span></div>
     <div class="tp-job-focus-grid">
      ${cov.perJob.map(pj=>`<article class="tp-job-focus-card">
       <header>
        <div><strong>${e(pj.job.name)}</strong><small>覆盖率 ${pj.pct}%（${pj.coveredCount}/${pj.total}）</small></div>
        ${button('remove-job','移除','link sm',`data-id="${e(pj.job.id)}"`)}
       </header>
       <div class="tp-focus-abilities">
        ${pj.abilities.map(a=>`<span class="tp-fa-tag ${a.covered?'covered':'gap'}">${a.covered?'✓':'○'} ${e(a.name)}</span>`).join('')}
       </div>
      </article>`).join('') || empty('暂未关联岗位，点击上方按钮添加')}
     </div>
    </div>` : ''}
   </section>
  </div>`
 }

 /* ================= Step 3：溯源精修与同步发布 ================= */
 const editorActivity=(s,d)=>{
  const records=planActivity(s,d.id),items=records.length?records:(d.history||[]).slice().reverse()
  return `<div class="tp-editor-activity-head"><h3>修订与操作记录</h3><div class="tp-actions">${button('open-revisions','维护修订说明','link',`data-id="${e(d.id)}"`)}${button('open-activity','审计详情','link',`data-id="${e(d.id)}"`)}</div></div>${items.length?items.slice(0,12).map(h=>`<article class="tp-history-row"><i aria-hidden="true"></i><strong>${e(activityTitle(h))}</strong><small>${e(recordTime(h.at))} · ${e(activityActorName(h))}</small>${h.module||h.object?`<p>${e([h.module,h.object?recordText(h.object):''].filter(Boolean).join(' · '))}</p>`:''}<p class="tp-record-text">${e(recordText(h.detail))}</p></article>`).join(''):empty('暂无操作记录')}`
 }
 const revisionSpinner='<i class="tp-spinner" aria-hidden="true"></i>'
 const revisionApplyOverlay=()=>`<div class="tp-generation-overlay tp-revision-overlay" role="status" aria-labelledby="tp-revision-progress" tabindex="-1"><div>${revisionSpinner}<h3 id="tp-revision-progress">正在应用精修建议</h3><p>正在更新本章修订痕迹与正文内容</p></div></div>`

 const revisionAssistant=(s,phase)=>{
  const pending=phase==='suggest'||phase==='ability'||phase==='redraft'
  const lock=pending?'disabled':''
  const shortcuts=[
   ['强化工程认证可衡量性','请结合工程教育认证标准，补充可衡量的考核指标点与达成度评价要求'],
   ['精简表述','请精简本章冗余段落，突出核心专业定位与特色亮点'],
   ['突出区域产教特色','请结合区域智能建造产业链与核心岗位任务，强化产教融合与校企协同表述'],
   ['补齐实践评价环节','请补充理实一体实训、企业导师评价与毕业设计考核标准']
  ]
  return `<div class="tp-assistant-intro"><span>${icon('spark',22)}</span><h3>智能体章节精修</h3><p>点击快捷指令或输入自然语言要求，针对当前章节生成可采纳/还原的修订建议。</p></div>
   <div class="tp-assistant-shortcuts">${shortcuts.map(([label,prompt])=>`<button type="button" class="tp-prompt-pill" data-tp="quick-prompt" data-prompt-text="${e(prompt)}" ${lock}>${e(label)}</button>`).join('')}</div>
   ${s.suggestion?`<section class="tp-suggestion"><h4>${e(s.suggestion.title)}</h4><pre>${e(s.suggestion.text)}</pre><div class="tp-actions">${s.suggestion.apply?button('apply-suggestion','作为修订痕迹插入本章','primary sm',lock):''}${button('dismiss-suggestion','忽略','sm',lock)}</div></section>`:''}
   <label class="tp-field"><span>自然语言精修指令</span><textarea data-prompt rows="3" ${lock} placeholder="例如：强化BIM正向设计与智慧工地实训评价，语言更精炼">${e(s.prompt||'')}</textarea></label>
   ${button('suggest',pending?revisionSpinner+' 正在生成精修建议…':'生成 Diff 精修建议','primary',lock)}
   <div class="tp-assistant-extra">${button('diagnose','检查本章规范合规','link sm',lock)}</div>`
 }

 const evidenceLibraryPanel = (s, d) => {
  const stds = M.selectedStandards(d)
  const jobs = M.selectedJobs(d)
  const bms = M.selectedBenchmarks(d)
  const hl = s.highlightedEvidence || ''
  return `<div class="tp-ev-lib">
   <section class="tp-ev-lib-group standard">
    <h4>📘 标准文件（${stds.length}）</h4>
    ${stds.length ? stds.map(r=>`<article class="tp-ev-lib-card ${hl===`standard:${r.id}`?'is-highlighted':''}" data-evidence-id="standard:${e(r.id)}">
     <header><strong>${e(r.title)}</strong><small>${e(r.section||r.year||'')}</small></header>
     <p>${e(r.text)}</p>
     <footer><span>${e(r.source)}</span>${button('insert-reference','引用到本章','link sm',`data-id="${e(r.id)}"`)}</footer>
    </article>`).join('') : '<p class="tp-muted">未勾选标准文件</p>'}
   </section>
   <section class="tp-ev-lib-group industry">
    <h4>📊 产业数据（${jobs.length} 岗）</h4>
    ${jobs.length ? jobs.map(j=>`<article class="tp-ev-lib-card ${hl===`industry:${j.id}`?'is-highlighted':''}" data-evidence-id="industry:${e(j.id)}">
     <header><strong>${e(j.name)}</strong><small>${e(j.occupation)}</small></header>
     <p>典型任务：${e(j.tasks.slice(0,2).map(t=>t.name).join('、'))}</p>
     <div class="tp-ev-lib-tags">${M.jobCoreAbilities(j).slice(0,4).map(a=>`<span>${e(a.name)}</span>`).join('')}</div>
     <footer><span>来源：产教模型岗位库</span>${button('insert-job-cite','引用到本章','link sm',`data-id="${e(j.id)}"`)}</footer>
    </article>`).join('') : '<p class="tp-muted">未勾选产业岗位</p>'}
   </section>
   <section class="tp-ev-lib-group benchmark">
    <h4>🏛️ 其他人培（${bms.length} 份）</h4>
    ${bms.length ? bms.map(b=>`<article class="tp-ev-lib-card ${hl===`benchmark:${b.id}`?'is-highlighted':''}" data-evidence-id="benchmark:${e(b.id)}">
     <header><strong>${e(b.school)} · ${e(b.year||'2025')}</strong><small>${e(b.type)}</small></header>
     <p>${e(b.summary)}</p>
     <footer><span>${e(b.major)}</span>${button('insert-bm-cite','引用到本章','link sm',`data-id="${e(b.id)}"`)}</footer>
    </article>`).join('') : '<p class="tp-muted">未勾选他校人培</p>'}
   </section>
  </div>`
 }

 const editor = s => {
  const d = s.viewResult || s.state.draft
  const readonly = !!s.viewResult
  const blankMode = M.isBlankMode(d)
  const defs = M.chapterDefs(d)
  const c = defs.find(x => x.id === s.chapter) || defs[0]
  const text = d.chapters[c.id] || ''
  const baseline = d.baseline?.[c.id] || d.source?.chapters?.[c.id] || '原方案未提供本章内容'
  const diffs = d.chapterDiffs?.[c.id] || []
  const cov = M.computeCoverage(d)
  const rich = root.TalentPlanRichText
  const content = rich?.chapter(d, c.id) || e(text || '本章内容待补充')
  const phase = !readonly && s.revisionOperation?.phase
  const applying = phase === 'apply'
  const inert = applying ? 'inert' : ''
  const lockedSet = new Set([...(d.editedChapterIds||[]), ...(d.lockedChapterIds||[])])

  // View mode: 'diff' | 'compare' | 'rich' (supports legacy editing/compare flags for tests)
  let viewMode = s.editorView || (s.editing ? 'rich' : s.compare ? 'compare' : 'diff')
  if (blankMode && viewMode === 'compare') viewMode = 'diff'
  if (readonly && viewMode === 'rich') viewMode = 'diff'

  const allDiffItems = Object.values(d.chapterDiffs || {}).flat()
  const acceptedDiffCount = allDiffItems.filter(x => x.status === 'accepted').length

  const chapterBadge = x => {
   const count = (d.chapterDiffs?.[x.id] || []).length
   if (lockedSet.has(x.id)) return `<em class="tp-chap-tag locked">🔒 已精修</em>`
   if (x.id === 'courses' && count) {
    const adds = M.buildCourseSuggestions(d).filter(i => i.group === 'add' && i.accepted).length
    return `<em class="tp-chap-tag">+${adds}门课</em>`
   }
   if (count) return `<em class="tp-chap-tag">${count}处修订</em>`
   return ''
  }

  return `<div class="tp-editor ${readonly?'readonly':''} ${s.rightPaneCollapsed?'right-collapsed':''}">
   <div class="tp-editor-top" ${inert}>
    <div class="tp-editor-top-info">
     <div class="tp-editor-top-title">
      <span class="tp-eyebrow-pill">${readonly?'归档版本':'Step 4'}</span>
      <h2>${e(d.name)}</h2>
     </div>
     <p>${e(d.level)} · ${defs.length} 章 · ${cov.total>0?`岗课覆盖率 <b>${cov.projectedPct}%</b>（${cov.projectedCovered}/${cov.total}）`:'标准与标杆体系驱动'} · 已采纳 ${acceptedDiffCount}/${allDiffItems.length} 处</p>
    </div>
    <div class="tp-actions">
     ${button('export-docx','导出 Word','sm')}
     ${button('export-compare-report','导出对比报告','sm')}
     ${!readonly ? button('open-publish-modal','发布并同步至建设成果','primary sm') : button('revise-result','基于本版修订','primary sm')}
    </div>
   </div>

   <div class="tp-editor-layout" ${inert}>
    <!-- 左栏：按章节顺序导航 -->
    <nav class="tp-chapter-nav" aria-label="培养方案章节导航">
     <div class="tp-chap-nav-head"><strong>章节导航</strong>${!readonly?button('manage-chapters','管理章节','link sm'):`<span>${defs.length} 章</span>`}</div>
     ${defs.map((x, idx) => {
      const hasUpdates = (d.chapterDiffs?.[x.id] || []).length > 0 || lockedSet.has(x.id)
      return `<button type="button" data-chapter="${e(x.id)}" class="tp-chap-btn ${hasUpdates ? 'is-key' : 'is-kept'} ${c.id === x.id ? 'selected' : ''}" aria-current="${c.id === x.id ? 'page' : 'false'}">
       <span class="tp-chap-num">${String(idx + 1).padStart(2, '0')}</span>
       <span class="tp-chap-title">${e(x.title)}</span>
       ${chapterBadge(x)}
      </button>`
     }).join('')}
    </nav>

    <!-- 中栏：修订画布 -->
    <section class="tp-document">
     <header class="tp-doc-toolbar">
      <div class="tp-doc-title">
       ${badge('第 '+(defs.indexOf(c)+1)+' 章','blue')}
       <h3>${e(c.title)}</h3>
       ${lockedSet.has(c.id)?'<span class="tp-locked-pill">🔒 已精修</span>':''}
      </div>
      <div class="tp-view-switch" role="tablist" aria-label="视图切换">
       <button type="button" role="tab" aria-selected="${viewMode==='diff'}" class="${viewMode==='diff'?'active':''}" data-tp="editor-view" data-view="diff">修订痕迹</button>
       ${!blankMode ? `<button type="button" role="tab" aria-selected="${viewMode==='compare'}" class="${viewMode==='compare'?'active':''}" data-tp="editor-view" data-view="compare">原稿对照</button>` : ''}
       ${!readonly ? `<button type="button" role="tab" aria-selected="${viewMode==='rich'}" class="${viewMode==='rich'?'active':''}" data-tp="editor-view" data-view="rich">净稿编辑</button>` : ''}
      </div>
      <div class="tp-actions">
       ${!readonly && viewMode==='diff' && diffs.length ? button('accept-all-chapter-diffs','✓ 全部采纳','primary-outline sm') : ''}
       ${!readonly ? button('toggle-right-pane',icon('panelRight',15)+(s.rightPaneCollapsed?' 展开助手':''),'sm','title="收起或展开右侧智能体与依据库"') : ''}
      </div>
     </header>

     ${viewMode==='rich' && !readonly ? (rich?.toolbar()||'') : ''}

     <div class="tp-document-scroll" tabindex="0" role="region" aria-label="${e(c.title)}正文区域">
      ${viewMode==='compare' && !blankMode ? `
       <div class="tp-comparison">
        <section><small>原稿基线</small><pre>${e(baseline)}</pre></section>
        <section><small>本轮修订稿</small><div class="tp-rich-content">${content}</div></section>
       </div>
      ` : viewMode==='rich' && !readonly ? `
       <div class="tp-rich-editor tp-rich-content" data-editor contenteditable="true" role="textbox" aria-multiline="true" aria-label="${e(c.title)}正文" spellcheck="false">${content}</div>
       <div class="tp-editor-status" data-save-status>修改自动保存至本机，并自动锁定本章防止重算覆盖</div>
      ` : `
       <div class="tp-diff-canvas">
        ${(d.richEditedChapterIds||[]).includes(c.id) ? `<div class="tp-rich-edit-guard" role="status">⚠️ 本章已在「净稿编辑」中存在人工精修正文；如在下方执行采纳或还原操作，系统会弹出二次确认防止误覆盖。</div>` : ''}
        <div class="tp-chapter-rule">${icon('shield',16)}<div><strong>本章依据提示</strong><p>${e(M.chapterRules(d,c.id)[0])}</p></div></div>
        ${diffs.length ? diffs.map(item=>`<article class="tp-diff-card status-${e(item.status||'pending')}" data-diff-id="${e(item.id)}">
         <header>
          <div class="tp-diff-head-left">
           <strong>${e(item.title)}</strong>
           <span class="tp-diff-status ${e(item.status||'pending')}">${item.status==='accepted'?'✓ 已采纳':item.status==='reverted'?'已还原原稿':'待确认'}</span>
          </div>
          ${!readonly ? `<div class="tp-diff-actions">
           <button type="button" class="tp-diff-btn accept ${item.status==='accepted'?'is-active':''}" data-tp="accept-diff" data-id="${e(item.id)}">✓ 采纳</button>
           <button type="button" class="tp-diff-btn revert ${item.status==='reverted'?'is-active':''}" data-tp="revert-diff" data-id="${e(item.id)}">✕ ${item.isNewOnly?'暂不采用':'还原原稿'}</button>
          </div>` : ''}
         </header>
         ${item.before && !item.isNewOnly ? `<div class="tp-diff-before"><small>原稿内容</small><p>${e(item.before)}</p></div>` : ''}
         <div class="tp-diff-after ${item.status==='reverted'?'is-reverted':''}"><small>${item.isNewOnly?'AI 规划建议':'AI 修订建议'}</small><p>${e(item.after)}</p></div>
         ${(item.sources||[]).length ? `<div class="tp-source-tags"><span class="tp-source-label">修订依据：</span>${item.sources.map(sourceTag).join('')}</div>` : ''}
        </article>`).join('') : `<article class="tp-document-body"><h2>${e(c.title)}</h2><div class="tp-rich-content">${content}</div>${!readonly?`<div class="tp-kept-edit-tip">本章为常规沿用章节，可切换至「净稿编辑（富文本）」直接修改，或在右侧使用「智能体精修」。</div>`:''}</article>`}
       </div>
      `}
     </div>
     <footer><span>正文 ${text.length.toLocaleString()} 字</span><span>${readonly?'归档于 '+stamp(d.savedAt):'自动保存 · '+stamp(d.updatedAt)}</span></footer>
    </section>

    <!-- 右栏：智能体助手与依据库（可收起） -->
    ${readonly || s.rightPaneCollapsed ? '' : `<aside class="tp-assistant">
     <nav aria-label="智能体精修与本次依据">
      ${[['assistant','智能体精修'],['refs','本次依据原文'],['history','修订记录']].map(([key,label])=>`<button type="button" data-panel="${key}" class="${s.panel===key?'selected':''}">${label}</button>`).join('')}
     </nav>
     <div class="tp-assistant-content">
      ${s.panel==='refs' ? evidenceLibraryPanel(s, d) : s.panel==='history' ? editorActivity(s, d) : revisionAssistant(s, phase)}
     </div>
     <span class="tp-sr" data-tp-revision-status role="status"></span>
    </aside>`}
   </div>
   ${applying?revisionApplyOverlay():''}
  </div>`
 }

 /* ================= 归档与成果页 ================= */
 const results=s=>`<div class="tp-stage tp-results">${header('建设成果与归档记录','汇集已发布的人培方案版本，支持查看正文、导出文档或直接前往左侧建设成果模块。',button('home','返回修制定工作台','primary'))}<div class="tp-result-list"><article class="tp-result-row"><div class="tp-result-icon">${icon('file',25)}</div><div><h3>${e(D.existing.name)}</h3><p>左侧「建设成果」实时版本 · 培养目标、毕业要求、课程管理与支撑矩阵</p></div>${badge('当前生效','blue')}${button('existing-section','前往建设成果查看')}</article>${s.state.results.slice().reverse().map(r=>`<article class="tp-result-row"><div class="tp-result-icon purple">${icon('layers',25)}</div><div><h3>${e(r.name)}</h3><p>${e(r.level)} · 归档于 ${stamp(r.savedAt)} ${r.syncedTarget?`· 已同步至「${e(r.syncedTarget)}」`:''}</p></div>${badge('已归档','green')}${button('view-result','查看归档','primary',`data-id="${e(r.id)}"`)}</article>`).join('')}</div></div>`

 /* ================= 侧抽屉与弹窗 ================= */
 const infoDrawer = s => {
  if (!s.infoDrawer || !s.state.draft) return ''
  const d = s.state.draft
  const majors = M.majorOptions(d)
  const majorCode = majors.some(m => m.code === d.code && m.name === d.major) ? d.code : ''
  const currentClassType = d.classType || '普通班'
  const classOptions = M.classTypeOptions ? M.classTypeOptions(M.planYear ? M.planYear(d) : d.year, currentClassType) : ['普通班','现代学徒制班','订单班','中外合作班','卓越工程师班','专升本班']
  return `<div class="tp-overlay" data-overlay><section class="tp-drawer" role="dialog" aria-modal="true" aria-label="调整方案基础信息" tabindex="-1">
   <header><div>${badge('方案身份设置','blue')}<h2>调整基础信息</h2></div>${button('close-overlay','×','icon','aria-label="关闭"')}</header>
   <div class="tp-drawer-body">
    <div class="tp-drawer-form">
     ${field('方案名称','name',d.name)}
     <div class="tp-grid-2">
      ${field('适用年级','year',d.year)}
      <label class="tp-field"><span>学历层次</span><select data-field="level" aria-label="学历层次">${['普通本科','职业本科','高职专科','中职'].map(x=>`<option ${d.level===x?'selected':''}>${x}</option>`).join('')}</select></label>
     </div>
     <label class="tp-field"><span>培养班型</span><select data-field="classType" aria-label="培养班型">${classOptions.map(x=>`<option value="${e(x)}" ${currentClassType===x?'selected':''}>${e(x)}</option>`).join('')}</select></label>
     <div class="tp-grid-2">
      ${selectField('专业名称','major',majorCode,majors.map(m=>({value:m.code,label:m.name+'（'+m.code+'）'})))}
      <label class="tp-field"><span>专业代码</span><input type="text" data-field="code" aria-label="专业代码" value="${e(d.code)}" readonly></label>
     </div>
     <div class="tp-grid-2">
      ${field('基本学制（年）','years',d.years,'number')}
      ${selectField('服务区域','region',d.region,(root.TalentPlanStandards?.regions||[]).map(x=>({value:x,label:x})))}
     </div>
     ${field('专业建设方向','direction',d.direction)}
     <label class="tp-field"><span>章节编写框架</span><select data-field="templateId" aria-label="章节编写框架">${(M.allTemplates?M.allTemplates(d,s.state):M.templates).map(t=>`<option value="${t.id}" ${d.templateId===t.id?'selected':''}>${e(t.name)} · ${e(t.version)}（${t.chapters.length}章）</option>`).join('')}</select></label>
     <p class="tp-muted">${e(template(d,s.state).note)}</p>
    </div>
   </div>
   <footer class="tp-drawer-foot"><span>修改即时保存并刷新智能推荐</span>${button('close-overlay','完成','primary')}</footer>
  </section></div>`
 }

 const parseAuditDrawer = s => {
  if (!s.parseAuditDrawer || !s.state.draft) return ''
  const audit = M.parseAudit(s.state.draft)
  return `<div class="tp-overlay" data-overlay><section class="tp-drawer tp-drawer-wide" role="dialog" aria-modal="true" aria-label="校对解析结果" tabindex="-1">
   <header><div>${badge('底稿解析透明度校验','green')}<h2>校对解析结果</h2><small>${e(audit.fileName)} · 共 ${audit.charCount.toLocaleString()} 字</small></div>${button('close-overlay','×','icon','aria-label="关闭"')}</header>
   <div class="tp-drawer-body">
    <div class="tp-audit-kpis">
     <div><strong>${audit.recognizedCount}/${audit.totalChapters}</strong><span>已识别章节</span></div>
     <div><strong>${audit.matchedCourses.length}</strong><span>已匹配教务课程</span></div>
     <div><strong>${audit.unmatchedItems.length}</strong><span>未匹配待核对项</span></div>
    </div>
    <h3>一、已识别章节清单</h3>
    <div class="tp-audit-chapters">
     ${audit.chapters.map((c,i)=>`<div class="tp-audit-chap ${c.recognized?'ok':'miss'}"><span>${String(i+1).padStart(2,'0')}</span><div><strong>${e(c.title)} ${c.recognized?'<em>已识别</em>':'<em class="miss">待补齐</em>'}</strong><p>${e(c.excerpt)}</p></div></div>`).join('')}
    </div>
    <h3>二、已匹配教务课程（${audit.matchedCourses.length} 门）</h3>
    <div class="tp-audit-courses">
     ${audit.matchedCourses.slice(0,24).map(c=>`<span><b>${e(c.code)}</b> ${e(c.name)} · ${c.credits}分</span>`).join('') || '<p class="tp-muted">暂未匹配到同名教务课程</p>'}
     ${audit.matchedCourses.length>24 ? `<small class="tp-muted">另有 ${audit.matchedCourses.length-24} 门已匹配课程，可在 Step 3 完整课表中查看</small>` : ''}
    </div>
    <h3>三、未匹配课程项 / 待人工核对</h3>
    <div class="tp-audit-unmatched">
     ${audit.unmatchedItems.length ? audit.unmatchedItems.map(line=>`<p>• ${e(line)}</p>`).join('') : '<p class="tp-muted">底稿课程条目已全部与教务课程库完成对齐，无未匹配异常项。</p>'}
    </div>
   </div>
   <footer class="tp-drawer-foot"><span>如有缺漏章节，进入后续步骤将由 AI 依据参考资料自动补齐</span>${button('close-overlay','确认无误','primary')}</footer>
  </section></div>`
 }

 const jobsDrawer = s => {
  if (!s.jobsDrawer || !s.state.draft) return ''
  const d = s.state.draft
  const q = (s.queries.jobs || '').toLowerCase()
  const pool = M.allJobs(d)
  const list = pool.filter(j => (!q || [j.name, j.group, j.occupation].join(' ').toLowerCase().includes(q)) && (!s.jobGroup || j.group === s.jobGroup))
  return `<div class="tp-overlay" data-overlay><section class="tp-drawer tp-drawer-wide" role="dialog" aria-modal="true" aria-label="调整关联产业岗位" tabindex="-1">
   <header><div>${badge('📊 产教模型岗位库','green')}<h2>展开调整产业岗位（已选 ${d.jobIds.length}/${pool.length}）</h2></div>${button('close-overlay','×','icon','aria-label="关闭"')}</header>
   <div class="tp-drawer-body">
    <div class="tp-toolbar">${search('jobs',s.queries.jobs||'','搜索岗位名称或职业')}<select data-filter="jobGroup" aria-label="按岗位群筛选"><option value="">全部岗位群</option>${[...new Set(pool.map(j=>j.group))].filter(Boolean).map(g=>`<option ${s.jobGroup===g?'selected':''}>${e(g)}</option>`).join('')}</select></div>
    <div class="tp-drawer-job-list">
     ${list.map(j=>`<label class="tp-drawer-job-row ${d.jobIds.includes(j.id)?'selected':''}">
      <input type="checkbox" data-job="${e(j.id)}" ${d.jobIds.includes(j.id)?'checked':''}>
      <div><strong>${e(j.name)}${j.custom?' <em class="tp-custom-job-tag">热门带入</em>':''}</strong><small>${e(j.group||j.occupation)} · ${(j.tasks||[]).length} 项典型任务 · ${(j.abilities||[]).length} 项岗位能力</small></div>
      ${button('job-detail','查看能力','link sm',`data-id="${e(j.id)}"`)}
     </label>`).join('') || empty('未找到匹配岗位')}
    </div>
   </div>
   <footer class="tp-drawer-foot"><span>当前已选 ${d.jobIds.length} 个核心岗位</span>${button('close-overlay','完成选择','primary')}</footer>
  </section></div>`
 }

 const coursesDrawer = s => {
  if (!s.coursesDrawer || !s.state.draft) return ''
  const d = s.state.draft
  const q = (s.queries.courses || '').toLowerCase()
  const catalog = M.courseCatalog(d)
  const list = catalog.filter(c => (!q || [c.name, c.code, c.college].join(' ').toLowerCase().includes(q)) && (!s.courseType || c.type === s.courseType))
  return `<div class="tp-overlay" data-overlay><section class="tp-drawer tp-drawer-wide" role="dialog" aria-modal="true" aria-label="完整课表与新增自定义课程" tabindex="-1">
   <header><div>${badge('教务课程库','blue')}<h2>完整课表（已纳入 ${d.courseIds.length}/${catalog.length} 门）</h2></div>${button('close-overlay','×','icon','aria-label="关闭"')}</header>
   <div class="tp-drawer-body">
    <div class="tp-toolbar">${search('courses',s.queries.courses||'','搜索课程名称或代码')}<select data-filter="courseType" aria-label="课程类型"><option value="">全部类型</option>${[...new Set(catalog.map(c=>c.type))].map(t=>`<option ${s.courseType===t?'selected':''}>${e(t)}</option>`).join('')}</select>${button('new-course','＋ 新增自定义课程','primary sm')}</div>
    <div class="tp-table-wrap">
     <table class="tp-table">
      <thead><tr><th>纳入</th><th>代码</th><th>课程名称</th><th>类型</th><th>学分</th><th>学期</th></tr></thead>
      <tbody>${list.map(c=>`<tr class="${d.courseIds.includes(c.id)?'selected':''}">
       <td><input type="checkbox" data-course="${e(c.id)}" ${d.courseIds.includes(c.id)?'checked':''} aria-label="纳入${e(c.name)}"></td>
       <td class="tp-code">${e(c.code)}</td>
       <td><strong>${e(c.name)}</strong><small>${e(c.college)}</small></td>
       <td>${e(c.type)}</td><td>${c.credits}</td><td>${e(c.semester)}</td>
      </tr>`).join('')}</tbody>
     </table>
    </div>
   </div>
   <footer class="tp-drawer-foot"><span>勾选变化将实时联动岗课覆盖率</span>${button('close-overlay','完成','primary')}</footer>
  </section></div>`
 }

 const matrixModal = s => {
  if (!s.matrixModal || !s.state.draft) return ''
  const d = s.state.draft
  const cov = M.computeCoverage(d)
  const jobs = M.selectedJobs(d)
  const activeJobId = s.matrixJobId && jobs.some(j => j.id === s.matrixJobId) ? s.matrixJobId : (jobs[0]?.id || '')
  const activeJob = jobs.find(j => j.id === activeJobId)
  const abilities = activeJob ? M.jobCoreAbilities(activeJob) : []
  const strengthLabel = v => v==='H'?'强 H':v==='M'?'中 M':v==='L'?'弱 L':'—'
  return `<div class="tp-overlay" data-overlay><section class="tp-dialog tp-dialog-xl" role="dialog" aria-modal="true" aria-labelledby="tp-matrix-modal-title" tabindex="-1">
   <header>
    <div>
     <span class="tp-eyebrow">岗课能力支撑矩阵 · 点击单元格切换支撑强度（H / M / L / 无）</span>
     <h2 id="tp-matrix-modal-title">查看 / 微调岗课支撑矩阵</h2>
    </div>
    ${button('close-overlay','×','icon','aria-label="关闭"')}
   </header>
   <div class="tp-matrix-modal-bar">
    <div class="tp-matrix-kpis">
     <span>当前核心能力覆盖率 <strong class="projected">${cov.projectedPct}%</strong>（${cov.projectedCovered}/${cov.total} 项）</span>
     <span>已确认岗课支撑关系 <b>${cov.confirmedRelations}</b> 条</span>
    </div>
    <div class="tp-matrix-job-tabs" role="tablist">
     ${jobs.map(j=>{
      const pj = cov.perJob.find(x => x.job.id === j.id)
      return `<button type="button" role="tab" aria-selected="${j.id===activeJobId}" class="${j.id===activeJobId?'active':''}" data-tp="matrix-job-tab" data-id="${e(j.id)}">${e(j.name)} (${pj?.coveredCount||0}/${pj?.total||0})</button>`
     }).join('')}
    </div>
   </div>
   <div class="tp-dialog-scroll">
    ${activeJob && cov.matrixCourses.length ? `<div class="tp-table-wrap">
     <table class="tp-table tp-matrix tp-matrix-interactive">
      <thead>
       <tr>
        <th>课程名称（共 ${cov.matrixCourses.length} 门）</th>
        ${abilities.map(a=>`<th title="${e(a.definition||a.name)}"><strong>${e(a.name)}</strong><small>${e(a.category)}</small></th>`).join('')}
       </tr>
      </thead>
      <tbody>
       ${cov.matrixCourses.map(c=>`<tr>
        <th><strong>${e(c.name)}</strong><small>${e(c.code)} · ${c.credits}学分 · ${e(c.tag)}</small></th>
        ${abilities.map(a=>{
         const str = M.getCellStrength(d, c, a.id)
         return `<td><button type="button" class="tp-mcell ${str?'str-'+str.toLowerCase():'empty'}" data-tp="cycle-matrix-cell" data-course-id="${e(c.id)}" data-ability-id="${e(a.id)}" aria-label="${e(c.name)} 对 ${e(a.name)} 的支撑：${strengthLabel(str)}">${strengthLabel(str)}</button></td>`
        }).join('')}
       </tr>`).join('')}
      </tbody>
     </table>
    </div>` : empty('请先选择至少一个核心岗位与课程')}
   </div>
   <footer>
    <span>点击任意矩阵格可循环切换：强支撑(H) → 中支撑(M) → 弱支撑(L) → 取消支撑，修改即时写入方案与建设成果</span>
    <div>${button('close-overlay','完成微调','primary')}</div>
   </footer>
  </section></div>`
 }

 const regenConfirmModal = s => {
  if (!s.regenConfirmModal || !s.state.draft) return ''
  const d = s.state.draft
  const defs = M.chapterDefs(d)
  const lockedIds = [...new Set([...(d.editedChapterIds||[]), ...(d.lockedChapterIds||[])])]
  const lockedNames = lockedIds.map(id => defs.find(c => c.id === id)?.title || id)
  return `<div class="tp-overlay"><section class="tp-dialog tp-dialog-sm" role="dialog" aria-modal="true" aria-labelledby="tp-regen-title" tabindex="-1">
   <header><div><span class="tp-eyebrow">精修内容保护</span><h2 id="tp-regen-title">检测到已有人工精修章节</h2></div>${button('close-overlay','×','icon','aria-label="关闭"')}</header>
   <div class="tp-dialog-scroll tp-regen-body">
    <p>检测到 <strong>${lockedNames.length} 个章节</strong>已有人工精修或已锁定：<b>${e(lockedNames.join('、'))}</b>。</p>
    <p class="tp-muted">本次按新蓝图重算，系统默认<strong>仅增量更新未锁定章节，完整保留您已精修的文字内容</strong>，避免覆盖心血。</p>
   </div>
   <footer>
    ${button('confirm-regen-all','全量覆盖重算','link danger')}
    <div>
     ${button('close-overlay','取消')}
     ${button('confirm-regen-incremental','仅增量更新未锁定章节（推荐）','primary')}
    </div>
   </footer>
  </section></div>`
 }

 const diffOverwriteModal = s => {
  const c = s.diffOverwriteConfirm
  if (!c) return ''
  const label = c.action === 'accept-all-chapter-diffs' ? '全部采纳本章推荐' : c.action === 'revert-diff' ? '还原单条原稿' : '采纳单条修订'
  return `<div class="tp-overlay"><section class="tp-dialog tp-dialog-sm" role="dialog" aria-modal="true" aria-labelledby="tp-overwrite-title" tabindex="-1">
   <header><div><span class="tp-eyebrow">净稿保护确认</span><h2 id="tp-overwrite-title">确认覆盖净稿人工修改？</h2></div>${button('close-overlay','×','icon','aria-label="关闭"')}</header>
   <div class="tp-dialog-scroll tp-regen-body">
    <p>检测到「<strong>${e(c.chapterTitle)}</strong>」已在「净稿编辑」中存在人工精修正文。</p>
    <p class="tp-muted">继续执行「<b>${e(label)}</b>」将依据修订痕迹重新合成并替换当前净稿内容。如需保留手改文字，请点取消并回到「净稿编辑」。</p>
   </div>
   <footer>
    <span>防止误覆盖手改正文</span>
    <div>
     ${button('close-overlay','取消')}
     ${button('confirm-diff-overwrite','确认替换本章正文','primary')}
    </div>
   </footer>
  </section></div>`
 }

 const publishModal = s => {
  if (!s.publishModal || !s.state.draft) return ''
  const d = s.state.draft
  const pm = s.publishModal
  const levelsApi = root.TalentPlanLevels
  const versions = Array.isArray(levelsApi?.getState?.()?.versions) ? levelsApi.getState().versions : []
  const matchedVer = versions.find(v => v.name === pm.versionName)
  const curVer = matchedVer || levelsApi?.currentVersion?.() || { id: 'v2026', name: '2026版本', levels: [{ id: 'v2026-general', name: '普通班' }, { id: 'v2026-apprentice', name: '现代学徒制班' }] }
  const levelOptions = curVer.levels || []
  const cov = M.computeCoverage(d)
  const formatLevelOpt = l => (l.type && l.type !== l.name) ? `${l.name}（${l.type}）` : l.name
  return `<div class="tp-overlay"><section class="tp-dialog tp-publish-dialog" role="dialog" aria-modal="true" aria-labelledby="tp-publish-title" tabindex="-1">
   <header><div><span class="tp-eyebrow">发布与成果回写闭环</span><h2 id="tp-publish-title">发布并同步至建设成果</h2></div>${button('close-overlay','×','icon','aria-label="关闭"')}</header>
   <div class="tp-dialog-scroll tp-publish-body">
    <div class="tp-publish-summary">
     <strong>${e(d.name)}</strong>
     <span>${e(d.level)} · ${cov.total>0?`岗课核心能力覆盖率 ${cov.projectedPct}%（${cov.projectedCovered}/${cov.total} 项）· 已确认 ${cov.confirmedRelations} 条支撑关系`:'标准与标杆体系驱动修订方案'}</span>
    </div>
    <div class="tp-grid-2">
     <label class="tp-field"><span>目标方案版本名</span><input type="text" data-publish-field="versionName" value="${e(pm.versionName)}" placeholder="如：2026版本"></label>
     <label class="tp-field"><span>目标培养班型</span><select data-publish-field="levelId" aria-label="目标培养班型">${levelOptions.map(l=>`<option value="${e(l.id)}" ${pm.levelId===l.id?'selected':''}>${e(formatLevelOpt(l))}</option>`).join('')}</select></label>
    </div>
    <div class="tp-publish-checks">
     <label><input type="checkbox" data-publish-check="saveSnapshot" ${pm.saveSnapshot?'checked':''}><div><strong>保存归档文档快照</strong><small>保留不可变归档版本，支持随时追溯、对比与二次修订</small></div></label>
     <label><input type="checkbox" data-publish-check="syncResults" ${pm.syncResults?'checked':''}><div><strong>结构化回写左侧「建设成果」</strong><small>自动更新对应培养班型下的培养目标、毕业要求、课程管理与岗课/毕业要求支撑矩阵</small></div></label>
    </div>
    <div class="tp-publish-exports">
     <span>辅助导出：</span>
     ${button('export-docx','导出 Word (.docx)','link sm')}
     ${button('export-compare-report','导出修订对比报告','link sm')}
    </div>
   </div>
   <footer>
    <span>确认后将立即生效</span>
    <div>
     ${button('close-overlay','取消')}
     ${button('confirm-publish','确认发布并同步','primary')}
    </div>
   </footer>
  </section></div>`
 }

 const drawer=s=>{
  const d=s.viewResult||s.state.draft||{}
  const j=M.allJobs(d).find(j=>j.id===s.drawer?.jobId),course=M.courseCatalog(d).find(c=>c.id===s.drawer?.courseId)
  if(!j&&!course)return ''
  return `<div class="tp-overlay" data-overlay><section class="tp-drawer" role="dialog" aria-modal="true" aria-label="${e(j?j.name:course.name)}详情" tabindex="-1"><header><div>${badge(j?'📊 专业岗位库':'教务课程库',j?'green':'blue')}<h2>${e(j?j.name:course.name)}</h2></div>${button('close-overlay','×','icon','aria-label="关闭详情"')}</header><div class="tp-drawer-body">${j?`<div class="tp-info">${e(j.occupation)} · ${e(j.occupationCode)}<br>来源：${e(j.source)} · ${e(j.evidence)}</div><h3>核心能力焦点 <span>${M.jobCoreAbilities(j).length}项</span></h3><div class="tp-tags">${M.jobCoreAbilities(j).map(a=>`<span class="green" title="${e(a.definition)}">${e(a.name)}</span>`).join('')}</div><h3>典型工作任务 <span>${j.tasks.length}项</span></h3>${j.tasks.map(t=>`<article class="tp-task-detail"><h4>${e(t.name)}</h4><p>${e(t.description)}</p><div class="tp-tags">${t.abilities.slice(0,8).map(a=>`<span>${e(a)}</span>`).join('')}</div></article>`).join('')}`:`<dl class="tp-description">${[['录入来源',course.source||'教务课程库'],['课程代码',course.code],['开课单位',course.college],['课程类型',course.type],['学分',course.credits],['开课学期',course.semester]].map(([k,v])=>`<div><dt>${k}</dt><dd>${e(v)}</dd></div>`).join('')}</dl>`}</div></section></div>`
 }
 const courseDialog=s=>{
  const x=s.newCourse;if(!x)return ''
  const f=(key,label,attrs='')=>`<label class="tp-field"><span>${label}</span><input data-new-course="${key}" aria-label="${label}" value="${e(x[key]||'')}" ${attrs}></label>`
  const types=[...new Set(M.courseCatalog(s.state.draft).map(c=>c.type))]
  return `<div class="tp-overlay"><section class="tp-dialog tp-course-dialog" role="dialog" aria-modal="true" aria-labelledby="tp-course-title" tabindex="-1"><header><h2 id="tp-course-title">新增自定义课程</h2>${button('close-overlay','×','icon','aria-label="关闭新建课程"')}</header><div class="tp-course-form">${f('code','课程代码','maxlength="50"')}${f('name','课程名称','maxlength="100"')}<label class="tp-field"><span>课程类型</span><select data-new-course="type" aria-label="课程类型">${types.map(t=>`<option ${x.type===t?'selected':''}>${e(t)}</option>`).join('')}</select></label>${f('credits','学分','type="number" min="0" step="0.5"')}${f('semester','开课学期','placeholder="如：第4学期" maxlength="50"')}${f('college','开课单位','maxlength="100"')}</div><p class="tp-muted">保存后自动纳入当前方案并参与岗课覆盖率核算。</p><p class="tp-course-error" data-course-error role="alert"></p><footer><span></span><div>${button('close-overlay','取消')}${button('save-course','保存课程','primary')}</div></footer></section></div>`
 }
 const relationDialog=s=>{
  const x=s.relation;if(!x)return ''
  const j=D.jobs.find(j=>j.id===x.jobId),c=M.courseCatalog(s.state.draft).find(c=>c.id===x.courseId)
  return `<div class="tp-overlay"><section class="tp-dialog" role="dialog" aria-modal="true" aria-labelledby="tp-relation-title" tabindex="-1"><header><div><span class="tp-eyebrow">岗课支撑关系</span><h2 id="tp-relation-title">${e(c.name)} → ${e(j.name)}</h2></div>${button('close-overlay','×','icon','aria-label="关闭关系编辑"')}</header><p class="tp-muted">勾选课程实际支撑的能力项。</p><div class="tp-dialog-scroll">${['知识','技能','素养'].map(cat=>`<h3>${cat}</h3><div class="tp-ability-checkboxes">${j.abilities.filter(a=>a.category===cat).slice(0,12).map(a=>`<label><input type="checkbox" data-relation-ability="${a.id}" ${x.abilityIds.includes(a.id)?'checked':''}><span><strong>${e(a.name)}</strong><small>${e(a.definition)}</small></span></label>`).join('')}</div>`).join('')}</div><footer><span>已选 <b data-relation-count>${x.abilityIds.length}</b> 项能力</span><div>${button('remove-relation','取消本条关系')}${button('save-relation','确认支撑关系','primary')}</div></footer></section></div>`
 }
 const chapterDialog=s=>{
  if(!s.managingChapters||s.viewResult)return ''
  const d=s.state.draft
  const creating=s.creatingCustomTemplate||null
  const allTpls=M.allTemplates?M.allTemplates(d,s.state):M.templates
  const rows=creating?creating.chapters:M.chapterDefs(d,s.state)
  const activeTpl=template(d,s.state)
  const tplTags=allTpls.map(t=>{
   const active=!creating&&d.templateId===t.id
   const btn=`<button type="button" class="tp-outline-tpl-btn ${active?'active':''}" data-tp="select-template" data-id="${e(t.id)}" aria-pressed="${active}"><span>${e(t.name)}</span><small>${t.chapters.length}章</small></button>`
   return t.custom?`<span class="tp-outline-tpl-chip ${active?'active':''}">${btn}<button type="button" class="tp-outline-tpl-del" data-tp="delete-custom-template" data-id="${e(t.id)}" aria-label="删除模板${e(t.name)}" title="删除此自定义模板">×</button></span>`:btn
  }).join('')
  const createBtn=`<button type="button" class="tp-outline-tpl-btn tp-outline-tpl-create ${creating?'active':''}" data-tp="start-custom-template" aria-pressed="${!!creating}"><span>＋ 自定义模板</span><small>新建空白</small></button>`
  const note=creating?'新建空白自定义模板：请添加章节并填写模板名称，点击「完成」后将自动保存为新的模板标签。':(activeTpl.note||'')
  const customNameRow=creating?`<div class="tp-outline-custom-name"><label class="tp-field"><span>模板名称</span><input data-custom-tpl-name maxlength="40" value="${e(creating.name)}" placeholder="填写模板名称（留空自动命名为自定义模板）" aria-label="自定义模板名称"></label>${creating.error?`<p class="tp-outline-error" role="alert">${e(creating.error)}</p>`:''}</div>`:''
  const listHtml=creating
   ?(rows.length?rows.map((c,i)=>`<div class="tp-outline-row"><span>${i+1}</span><input value="${e(c.title)}" data-custom-chapter-title="${e(c.id)}" aria-label="第${i+1}章名称" maxlength="80"><div>${button('move-chapter','↑','','data-id="'+e(c.id)+'" data-offset="-1" aria-label="上移'+e(c.title)+'" '+(i===0?'disabled':''))}${button('move-chapter','↓','','data-id="'+e(c.id)+'" data-offset="1" aria-label="下移'+e(c.title)+'" '+(i===rows.length-1?'disabled':''))}${button('remove-chapter','移除','link','data-id="'+e(c.id)+'" aria-label="移除'+e(c.title)+'"')}</div></div>`).join(''):`<div class="tp-outline-empty">暂无章节，请在上方输入章节名称并点击「＋ 新增章节」开始编排。</div>`)
   :`${rows.map((c,i)=>`<div class="tp-outline-row"><span>${i+1}</span><input value="${e(c.title)}" data-chapter-title="${e(c.id)}" aria-label="第${i+1}章名称" maxlength="80"><div>${button('move-chapter','↑','','data-id="'+e(c.id)+'" data-offset="-1" aria-label="上移'+e(c.title)+'" '+(i===0?'disabled':''))}${button('move-chapter','↓','','data-id="'+e(c.id)+'" data-offset="1" aria-label="下移'+e(c.title)+'" '+(i===rows.length-1?'disabled':''))}${button('remove-chapter','移除','link','data-id="'+e(c.id)+'" aria-label="移除'+e(c.title)+'" '+(rows.length===1?'disabled':''))}</div></div>`).join('')}${(d.removedChapters||[]).length?`<h3>已移除章节</h3>${d.removedChapters.map(c=>`<div class="tp-outline-row"><span></span><span>${e(c.title)}</span>${button('restore-chapter','恢复','link',`data-id="${e(c.id)}"`)}</div>`).join('')}`:''}`
  const footerText=creating?`已添加 ${rows.length} 个章节，点击完成将保存为新模板标签`:'章节调整即时保存'
  return `<div class="tp-overlay"><section class="tp-dialog tp-outline-dialog" role="dialog" aria-modal="true" aria-labelledby="tp-outline-title" tabindex="-1"><header><div><h2 id="tp-outline-title">管理章节</h2><p class="tp-muted">选择模板或新建空白自定义模板，正文随草稿保存；移除章节后保留原文，支持恢复。</p></div>${button(creating?'cancel-chapters':'close-chapters','×','icon','aria-label="关闭章节管理"')}</header><div class="tp-outline-templates" role="group" aria-label="章节模板"><div class="tp-outline-tpl-head"><strong>章节模板</strong><span>可自由切换标准模板，或点击「＋ 自定义模板」新建空白模板</span></div><div class="tp-outline-tpl-list">${tplTags}${createBtn}</div><p class="tp-outline-tpl-note">${e(note)}</p></div>${customNameRow}<div class="tp-outline-add"><label class="tp-field"><span>新增章节名称</span><input data-new-chapter maxlength="80" placeholder="填写章节名称" aria-label="新增章节名称"></label>${button('add-chapter','＋ 新增章节','primary')}</div><div class="tp-dialog-scroll">${listHtml}</div><footer><span>${footerText}</span>${button('close-chapters','完成','primary')}</footer></section></div>`
 }
 const activityRow=(x,s)=>{
  const detail=x.detail==null||x.detail===''?'':recordText(x.detail,s),objectText=x.object==null||x.object===''?'':recordText(x.object,s)
  const changes=['before','after'].filter(key=>x[key]!==undefined&&x[key]!==null)
  const descParts=[]
  if(objectText)descParts.push(`<div class="tp-activity-object"><span>操作对象：</span>${e(objectText)}</div>`)
  if(detail)descParts.push(`<div class="tp-activity-detail">${e(detail)}</div>`)
  if(changes.length)descParts.push(`<div class="tp-record-changes tp-activity-changes">${changes.map(key=>`<section><h4>${key==='before'?'操作前':'操作后'}</h4><pre>${e(recordText(x[key],s)||'（空）')}</pre></section>`).join('')}</div>`)
  return `<tr><td class="tp-activity-col-action"><strong>${e(activityTitle(x))}</strong></td><td class="tp-activity-col-actor"><span>${e(activityActorName(x))}</span></td><td class="tp-activity-col-module">${e(x.module||'—')}</td><td class="tp-activity-col-detail">${descParts.length?descParts.join(''):'<span class="tp-activity-empty-cell">—</span>'}</td><td class="tp-activity-col-time"><time datetime="${e(x.at||'')}">${e(recordTime(x.at))}</time></td></tr>`
 }
 const activityPageNumbers=(current,total)=>{
  if(total<=7)return Array.from({length:total},(_,i)=>i+1)
  const raw=[1,total,current-1,current,current+1].filter(n=>n>=1&&n<=total)
  const sorted=[...new Set(raw)].sort((a,b)=>a-b)
  const out=[]
  for(let i=0;i<sorted.length;i++){
   if(i>0&&sorted[i]-sorted[i-1]>1)out.push('…')
   out.push(sorted[i])
  }
  return out
 }
 const activityTable=(items,s)=>`<div class="tp-activity-table-wrap"><table class="tp-activity-table"><thead><tr><th scope="col" class="tp-activity-col-action">操作内容</th><th scope="col" class="tp-activity-col-actor">操作人</th><th scope="col" class="tp-activity-col-module">功能模块</th><th scope="col" class="tp-activity-col-detail">操作说明</th><th scope="col" class="tp-activity-col-time">操作时间</th></tr></thead><tbody>${items.map(x=>activityRow(x,s)).join('')}</tbody></table></div>`
 const revisionRecord=(note,editable)=>`<article class="tp-revision-record"><header><div>${note.version?badge(note.version,'purple'):''}<h3>${e(note.title)}</h3></div>${editable?button('edit-revision',icon('edit',14)+'编辑','link',`data-id="${e(note.id)}" aria-label="编辑修订记录：${e(note.title)}"`):''}</header><div class="tp-record-text tp-revision-content">${e(note.content)}</div><footer><span>修订人：${e(actorName(note.createdBy))} · ${e(recordTime(note.createdAt))}</span>${note.updatedAt&&note.updatedAt!==note.createdAt?`<span>最近更新：${e(actorName(note.updatedBy))} · ${e(recordTime(note.updatedAt))}</span>`:''}${note.sourceActivityIds?.length?`<span class="tp-revision-source-badge">关联 ${note.sourceActivityIds.length} 条操作记录</span>`:''}</footer></article>`
 const filterPickerActivities=(s,planId,draft)=>{
  const all=planActivity(s,planId,{})
  const keyword=String(draft?.pickerKeyword||'').trim().toLowerCase()
  const moduleFilter=String(draft?.pickerModule||'').trim()
  const changesOnly=!!draft?.pickerChangesOnly
  const modules=[...new Set(all.map(row=>row.module||'方案操作'))]
  const visible=all.filter(row=>{
   if(changesOnly&&row.type==='read')return false
   if(moduleFilter&&(row.module||'方案操作')!==moduleFilter)return false
   if(keyword){
    const text=[row.action,row.module,row.object,row.detail,activityActorName(row),recordText(row.before,s),recordText(row.after,s)].join(' ').toLowerCase()
    if(!text.includes(keyword))return false
   }
   return true
  })
  return {all,visible,modules}
 }
 const revisionPickerItem=(row,checked,s)=>{
  const objectText=row.object==null||row.object===''?'':recordText(row.object,s)
  const detailText=row.detail==null||row.detail===''?'':recordText(row.detail,s)
  const summary=[objectText,detailText].filter(Boolean).join(' · ')
  const hasDiff=row.before!==undefined||row.after!==undefined
  return `<label class="tp-rev-picker-item ${checked?'is-selected':''}"><input type="checkbox" data-revision-activity-id="${e(row.id)}" ${checked?'checked':''}><div class="tp-rev-picker-body"><div class="tp-rev-picker-title-row"><strong>${e(activityTitle(row))}</strong><span class="tp-rev-mod-tag">${e(row.module||'方案操作')}</span>${hasDiff?'<span class="tp-rev-diff-tag">含前后对比</span>':''}</div>${summary?`<p>${e(summary)}</p>`:''}<small><span>${e(activityActorName(row))}</span><time datetime="${e(row.at||'')}">${e(recordTime(row.at))}</time></small></div></label>`
 }
 const revisionComposer=(draft,s,planId)=>{
  const selectedSet=new Set(Array.isArray(draft.sourceActivityIds)?draft.sourceActivityIds:[])
  const {all:allActivities,visible:visibleActivities,modules}=filterPickerActivities(s,planId,draft)
  const pickerOpen=!!draft.pickerOpen
  const hasContent=!!String(draft.content||'').trim()
  const summarizing=!!draft.summarizing
  const revisionField=(key,label,required=false)=>`<label class="tp-field"><span>${label}${required?' <b aria-hidden="true">*</b>':''}</span><input data-revision-field="${key}" aria-label="${label}" value="${e(draft[key]||'')}" ${required?'required aria-required="true"':''} maxlength="${key==='title'?120:60}" placeholder="${key==='title'?'可直接填写，或由 AI 总结生成':'例如：2026.1'}"></label>`
  const pickerEmpty=!allActivities.length
   ?'当前方案暂无可选操作记录，可直接填写修订内容。'
   :'当前筛选条件下无匹配的操作记录，可清空关键词或取消“仅看变更操作”。'
  const pickerPane=pickerOpen?`<aside class="tp-rev-picker" aria-label="选取操作记录"><div class="tp-rev-picker-head"><strong>选取操作记录</strong><span class="tp-rev-picker-count">已选 ${selectedSet.size} / ${allActivities.length}</span></div><div class="tp-rev-picker-filters"><input type="search" data-revision-activity-search value="${e(draft.pickerKeyword||'')}" placeholder="搜索操作、模块或对象" aria-label="搜索操作记录"><select data-revision-activity-module aria-label="按功能模块筛选"><option value="">全部模块</option>${modules.map(m=>`<option value="${e(m)}" ${draft.pickerModule===m?'selected':''}>${e(m)}</option>`).join('')}</select></div><div class="tp-rev-picker-quick"><label class="tp-rev-check-inline"><input type="checkbox" data-revision-activity-changes-only ${draft.pickerChangesOnly?'checked':''}><span>仅看变更操作</span></label><div class="tp-rev-picker-links">${button('select-all-revision-activities',`全选当前(${visibleActivities.length})`,'link sm',visibleActivities.length?'':'disabled')}${button('clear-revision-activities','清空','link sm',selectedSet.size?'':'disabled')}</div></div><div class="tp-rev-picker-list">${visibleActivities.length?visibleActivities.map(row=>revisionPickerItem(row,selectedSet.has(row.id),s)).join(''):`<div class="tp-rev-picker-empty">${pickerEmpty}</div>`}</div><div class="tp-rev-picker-foot"><span>已选 ${selectedSet.size} 条</span><div class="tp-rev-picker-actions">${hasContent?button('summarize-revision-activities','追加总结','sm',`data-mode="append" ${selectedSet.size===0||summarizing?'disabled':''}`):''}${button('summarize-revision-activities',icon('spark',13)+(hasContent?' AI 重新总结':' AI 总结修订内容'),'tp-btn-ai-primary sm',`data-mode="replace" ${selectedSet.size===0||summarizing?'disabled':''}`)}</div></div></aside>`:''
  const aiBanner=summarizing
   ?`<p class="tp-rev-ai-banner is-loading" role="status">${icon('spark',14)} 正在分析所选 ${selectedSet.size} 条操作记录并总结修订内容…</p>`
   :draft.aiMeta
    ?`<div class="tp-rev-ai-banner" role="status"><span>${icon('spark',14)} 已基于所选 ${draft.aiMeta.count} 条操作记录（${e(draft.aiMeta.modules.join('、'))}）生成修订内容，可直接在下方自由编辑。</span>${draft.aiUndo?button('undo-revision-ai','撤销本次填充','link sm'):''}</div>`
    :''
  return `<section class="tp-revision-form ${pickerOpen?'has-picker':''}" aria-label="${draft.id?'编辑':'新增'}修订记录"><div class="tp-revision-form-head"><h3>${draft.id?'编辑修订记录':'新增修订记录'}</h3>${button('toggle-revision-picker',pickerOpen?'收起操作记录':icon('spark',13)+' 从操作记录选取并 AI 总结','tp-btn-ai-link sm',`aria-expanded="${pickerOpen}"`)}</div><div class="tp-revision-compose-grid">${pickerPane}<div class="tp-rev-editor">${aiBanner}<div class="tp-revision-form-fields">${revisionField('title','修订标题',true)}${revisionField('version','适用版本（选填）')}<label class="tp-field tp-revision-content-field"><span>修订内容 <b aria-hidden="true">*</b></span><textarea data-revision-field="content" aria-label="修订内容" rows="${pickerOpen?10:7}" required aria-required="true" maxlength="20000" placeholder="填写修订内容、影响范围及实施说明，也可在左侧勾选操作记录后点击 AI 总结">${e(draft.content||'')}</textarea></label></div><div class="tp-revision-form-foot">${selectedSet.size?`<span class="tp-rev-linked-hint">保存后将关联 ${selectedSet.size} 条操作记录</span>`:'<span></span>'}<div class="tp-actions">${button('cancel-revision','取消')}${button('save-revision','保存修订记录','primary')}</div></div></div></div></section>`
 }
 const recordDialog=s=>{
  const dialog=s.recordDialog;if(!dialog)return ''
  const plan=M.planById?.(s.state,dialog.planId),record=planRecord(s,dialog.planId),isActivity=dialog.kind==='activity',editable=!!M.canEditRevisions?.(s.identity),draft=!isActivity&&editable?s.revisionDraft:null
  const notes=(record.revisionNotes||[]).slice().sort((a,b)=>(Date.parse(b.createdAt)||0)-(Date.parse(a.createdAt)||0)),activity=isActivity?planActivity(s,dialog.planId,{keyword:dialog.keyword||'',type:dialog.type||''}):[]
  const pageSize=Math.max(1,Number(dialog.pageSize)||10)
  const totalPages=Math.max(1,Math.ceil(activity.length/pageSize))
  const currentPage=Math.min(totalPages,Math.max(1,Number(dialog.page)||1))
  const pageItems=isActivity?activity.slice((currentPage-1)*pageSize,currentPage*pageSize):[]
  const title=isActivity?'操作记录':'修订记录',role=s.identity?.role||'member'
  const pagination=isActivity&&activity.length>0?`<nav class="tp-record-pagination" aria-label="操作记录分页"><button type="button" class="tp-page-btn" data-tp="activity-page" data-page="${currentPage-1}" ${currentPage<=1?'disabled':''} aria-label="上一页">上一页</button>${activityPageNumbers(currentPage,totalPages).map(item=>item==='…'?'<span class="tp-page-ellipsis" aria-hidden="true">…</span>':`<button type="button" class="tp-page-btn ${item===currentPage?'active':''}" data-tp="activity-page" data-page="${item}" ${item===currentPage?'aria-current="page"':''}>${item}</button>`).join('')}<button type="button" class="tp-page-btn" data-tp="activity-page" data-page="${currentPage+1}" ${currentPage>=totalPages?'disabled':''} aria-label="下一页">下一页</button></nav>`:''
  const dialogClasses=['tp-dialog','tp-record-dialog',isActivity?'tp-record-dialog-activity':'',draft?.pickerOpen?'tp-record-dialog-compose':''].filter(Boolean).join(' ')
  return `<div class="tp-overlay tp-record-overlay"><section class="${dialogClasses}" role="dialog" aria-modal="true" aria-labelledby="tp-record-title" tabindex="-1"><header><div><span class="tp-eyebrow">${e(plan?.name||'培养方案')}</span><h2 id="tp-record-title">${title}</h2></div>${button('close-records','×','icon',`aria-label="关闭${title}"`)}</header>${isActivity?'':`<div class="tp-record-identity"><div><span>当前身份</span><strong>${e(actorName(s.identity))}</strong>${badge(M.roleLabel?.(role)||role,editable?'purple':'')}</div>${s.identityPreview===false?'':`<label><span>身份预览</span><select data-record-role aria-label="身份预览"><option value="professional-lead" ${role==='professional-lead'?'selected':''}>${e(M.roleLabel?.('professional-lead')||'专业负责人')}</option><option value="member" ${role==='member'?'selected':''}>${e(M.roleLabel?.('member')||'专业成员')}</option></select></label>`}</div>`}${isActivity?'':`<div class="tp-revisions-toolbar"><p>${editable?'记录本次修订的主要变化、适用版本与业务说明，可勾选操作记录由 AI 总结后自由编辑。':'当前为只读身份，可查看修订记录；新增和编辑由专业负责人维护。'}</p>${editable&&!draft?`<div class="tp-revisions-toolbar-actions">${button('new-revision-from-activity',icon('spark',14)+' 从操作记录 AI 生成','tp-btn-ai')}${button('new-revision','＋ 新增修订记录','primary')}</div>`:''}</div>`}<div class="tp-dialog-scroll tp-record-scroll">${s.recordError?`<p class="tp-record-error" role="alert">${e(s.recordError)}</p>`:''}${draft?revisionComposer(draft,s,dialog.planId):''}${isActivity?(activity.length?activityTable(pageItems,s):empty('暂无操作记录')):(notes.length?notes.map(note=>revisionRecord(note,editable&&!draft)).join(''):!draft?empty('暂无修订记录'): '')}</div><footer><span class="tp-record-total">${isActivity?`共 ${activity.length} 条操作记录`:`共 ${notes.length} 条修订记录`}</span>${isActivity?`<div class="tp-record-footer-actions">${pagination}${button('close-records','关闭')}</div>`:button('close-records','关闭')}</footer></section></div>`
 }

 // Backward-compatible aliases for tests referencing legacy view names
 const jobs = step2
 const courses = step2
 const matrix = step2
 const review = step2

 root.TalentPlanViews={
  recordDialog,chapterDialog,infoDrawer,parseAuditDrawer,jobsDrawer,coursesDrawer,matrixModal,regenConfirmModal,diffOverwriteModal,publishModal,
  icon,button,badge,header,stepper,home,setup,evidence,step2,jobs,courses,matrix,review,editor,revisionAssistant,results,drawer,courseDialog,relationDialog,stamp
 }
})(globalThis)
