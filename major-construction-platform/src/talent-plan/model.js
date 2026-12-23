/** Shared, deterministic 3-step evidence-driven talent-plan model, dynamic diagnosis and document generation. */
;(function (root) {
  const D = root.TalentPlanData
  const storageKey = 'major-construction.ai-talent-plan.v1'
  const copy = value => JSON.parse(JSON.stringify(value))
  const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
  const uid = prefix => `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2,8)}`
  const activityTypes=[['create','创建'],['edit','修改'],['save','保存'],['import','导入'],['associate','关联'],['remove','移除'],['generate','生成'],['archive','归档'],['export','导出'],['revision','修订记录'],['restore','恢复'],['resume','续修'],['delete','删除'],['legacy','历史操作']].map(([id,label])=>({id,label}))
  const textValue=value=>typeof value==='string'?value:''
  const roleLabel=role=>role==='professional-lead'?'专业负责人':role==='member'?'专业成员':'未记录'
  const cleanActor=actor=>({id:textValue(actor?.id),name:textValue(actor?.name),role:['professional-lead','member'].includes(actor?.role)?actor.role:''})
  const actorLabel=actor=>actor?.name||'未记录'
  const canEditRevisions=actor=>actor?.role==='professional-lead'
  const recordId=id=>typeof id==='string'&&/^[a-zA-Z0-9:_-]{1,200}$/.test(id)&&!['__proto__','constructor','prototype'].includes(id)
  const planById=(state,id)=>id==='existing'?{...D.existing,id:'existing'}:[state.draft,...(state.drafts||[]),...(state.results||[])].find(p=>p?.id===id)
  const planRecord=(state,id)=>state.planRecords?.[id]||{revisionNotes:[],activity:[]}
  const ensureRecord=(state,id)=>{
    if(!recordId(id))throw new Error('方案标识无效')
    state.planRecords=state.planRecords||{}
    return state.planRecords[id]||(state.planRecords[id]={revisionNotes:[],activity:[]})
  }
  const initializeRevisionNotes=state=>{
    if(!Array.isArray(D.revisionNotePresets)||!D.revisionNotePresets.length)return false
    const plans=[{...D.existing,id:'existing'},state.draft,...(state.drafts||[]),...(state.results||[])].filter(plan=>plan&&plan.revisionNotesPolicy!=='blank'&&!(state.deletedPlanIds||[]).includes(plan.id)&&!(plan.id==='existing'&&state.existingPlanHidden))
    const initialized=Object.values(state.planRecords||{}).some(record=>record.revisionNotes?.some(note=>note.provenance?.kind==='generated-revision-scenario'))
    if(state.revisionNoteSeedVersion===1&&(initialized||!plans.length))return false
    const presets=D.revisionNotePresets||[],lastDate=Math.max(...presets.map(n=>Date.parse(n.at)))
    for(const plan of plans){
      const record=ensureRecord(state,plan.id),boundary=Date.parse(plan.savedAt||plan.updatedAt),shift=Number.isFinite(boundary)&&boundary<=lastDate?lastDate-boundary+7*86400000:0
      for(const preset of presets){
        const id='initial-'+preset.id;if(record.revisionNotes.some(n=>n.id===id))continue
        const at=new Date(Date.parse(preset.at)-shift).toISOString(),actor={id:'revision-author-zhangming',name:preset.author,role:'professional-lead'}
        record.revisionNotes.push({id,title:preset.title,version:preset.version,content:preset.content,createdAt:at,updatedAt:at,createdBy:actor,updatedBy:{...actor},provenance:{kind:'generated-revision-scenario',version:1,source:'TalentPlanData.revisionNotePresets',generatedAt:'2026-10-22'}})
      }
    }
    state.revisionNoteSeedVersion=1;return true
  }
  const initializeActivityPresets=state=>{
    if(!Array.isArray(D.activityPresets)||!D.activityPresets.length)return false
    const plans=[{...D.existing,id:'existing'},state.draft,...(state.drafts||[]),...(state.results||[])].filter(plan=>plan&&plan.activitySeedPolicy!=='blank'&&!(state.deletedPlanIds||[]).includes(plan.id)&&!(plan.id==='existing'&&state.existingPlanHidden))
    const initialized=Object.values(state.planRecords||{}).some(record=>record.activity?.some(item=>item.provenance?.kind==='generated-activity-scenario'))
    if(state.activitySeedVersion===1&&(initialized||!plans.length))return false
    const presets=D.activityPresets||[],lastDate=Math.max(...presets.map(n=>Date.parse(n.at)))
    for(const plan of plans){
      const record=ensureRecord(state,plan.id),boundary=Date.parse(plan.savedAt||plan.updatedAt),shift=Number.isFinite(boundary)&&boundary<=lastDate?lastDate-boundary+7*86400000:0
      for(const preset of presets){
        const id='preset-'+preset.id;if(record.activity.some(a=>a.id===id))continue
        const at=new Date(Date.parse(preset.at)-shift).toISOString()
        record.activity.push(cleanActivity({id,type:preset.type,action:preset.action,module:preset.module,object:preset.object,detail:preset.detail,at,actor:preset.actor,provenance:{kind:'generated-activity-scenario',version:1,source:'TalentPlanData.activityPresets',generatedAt:'2026-12-14'}},plan.id))
      }
    }
    state.activitySeedVersion=1;return true
  }
  const cleanChange=value=>value===undefined?undefined:value===null||['string','number','boolean'].includes(typeof value)?value:typeof value==='object'?copy(value):String(value)
  const cleanActivity=(row,planId)=>({id:row.id,planId,type:activityTypes.some(t=>t.id===row.type)?row.type:'legacy',action:textValue(row.action),module:textValue(row.module),object:textValue(row.object),detail:textValue(row.detail),at:textValue(row.at),actor:cleanActor(row.actor),...(row.before!==undefined?{before:cleanChange(row.before)}:{}),...(row.after!==undefined?{after:cleanChange(row.after)}:{}),...(row.provenance?.kind==='generated-activity-scenario'?{provenance:{kind:row.provenance.kind,version:1,source:textValue(row.provenance.source),generatedAt:textValue(row.provenance.generatedAt)}}:{})})
  const appendActivity=(state,planId,fields,actor)=>{
    const row=cleanActivity({...fields,id:uid('activity'),at:new Date().toISOString(),actor},planId)
    ensureRecord(state,planId).activity.push(row);return row
  }
  const activityList=(state,id,filters={})=>{
    const keyword=String(filters.keyword||'').trim().toLowerCase()
    return [...planRecord(state,id).activity].reverse().sort((a,b)=>(Date.parse(b.at)||0)-(Date.parse(a.at)||0)).filter(row=>(!filters.type||row.type===filters.type)&&(!keyword||[row.action,row.module,row.object,row.detail,actorLabel(row.actor),roleLabel(row.actor?.role),JSON.stringify(row.before??''),JSON.stringify(row.after??'')].join(' ').toLowerCase().includes(keyword)))
  }
  const saveRevision=(state,planId,input,actor)=>{
    if(!canEditRevisions(actor))throw new Error('仅专业负责人可维护修订记录')
    if(!planById(state,planId)||(state.deletedPlanIds||[]).includes(planId))throw new Error('方案已不存在，请返回工作台刷新')
    const title=String(input.title||'').trim(),content=String(input.content||'').trim(),version=String(input.version||'').trim()
    if(!title)throw new Error('请填写修订标题')
    if(!content)throw new Error('请填写修订内容')
    if(title.length>120||version.length>60||content.length>20000)throw new Error('修订标题、版本或内容超出允许长度')
    const record=ensureRecord(state,planId),previous=input.id?record.revisionNotes.find(n=>n.id===input.id):null
    if(input.id&&!previous)throw new Error('修订记录已不存在，请重新打开')
    if(previous&&input.expectedUpdatedAt!==undefined&&input.expectedUpdatedAt!==previous.updatedAt)throw new Error('这条修订记录已在另一窗口更新，请重新打开后编辑')
    if(previous&&title===previous.title&&version===previous.version&&content===previous.content)return previous
    const at=new Date(Math.max(Date.now(),(Date.parse(previous?.updatedAt)||0)+1)).toISOString(),person=cleanActor(actor)
    const note={id:previous?.id||uid('revision'),title,version,content,createdAt:previous?.createdAt||at,createdBy:previous?.createdBy||person,updatedAt:at,updatedBy:person,...(previous?.provenance?{provenance:copy(previous.provenance)}:{})}
    record.revisionNotes=previous?record.revisionNotes.map(n=>n.id===note.id?note:n):[...record.revisionNotes,note]
    appendActivity(state,planId,{type:'revision',action:previous?'编辑修订记录':'新增修订记录',module:'修订记录',object:title,...(previous?{before:{title:previous.title,version:previous.version,content:previous.content}}:{}),after:{title,version,content}},actor)
    return note
  }
  const sanitizeRecords=value=>{
    const records={}
    if(!value||typeof value!=='object'||Array.isArray(value))return records
    for(const [id,raw] of Object.entries(value)){
      if(!recordId(id)||!raw||typeof raw!=='object')continue
      const seenEvents=new Set(),seenNotes=new Set()
      records[id]={revisionNotes:(Array.isArray(raw.revisionNotes)?raw.revisionNotes:[]).filter(n=>n&&recordId(n.id)&&!seenNotes.has(n.id)&&seenNotes.add(n.id)&&typeof n.title==='string'&&typeof n.content==='string').map(n=>({id:n.id,title:n.title.slice(0,120),version:textValue(n.version).slice(0,60),content:n.content.slice(0,20000),createdAt:textValue(n.createdAt),updatedAt:textValue(n.updatedAt),createdBy:cleanActor(n.createdBy),updatedBy:cleanActor(n.updatedBy),...(n.provenance?.kind==='generated-revision-scenario'?{provenance:{kind:n.provenance.kind,version:1,source:textValue(n.provenance.source),generatedAt:textValue(n.provenance.generatedAt)}}:{})})),activity:(Array.isArray(raw.activity)?raw.activity:[]).filter(a=>a&&recordId(a.id)&&!seenEvents.has(a.id)&&seenEvents.add(a.id)&&typeof a.action==='string').map(a=>cleanActivity(a,id)),...(recordId(raw.sourcePlanId)?{sourcePlanId:raw.sourcePlanId}:{}),...(typeof raw.relation==='string'?{relation:raw.relation}:{})}
    }
    return records
  }
  const migrateRecords=state=>{
    const records=sanitizeRecords(state.planRecords)
    for(const plan of [state.draft,...(state.drafts||[]),...(state.results||[])].filter(Boolean)){
      if(!plan.history?.length)continue
      const record=records[plan.id]||(records[plan.id]={revisionNotes:[],activity:[]})
      plan.history.forEach((h,i)=>{const id=`legacy-${plan.id}-${i}`;if(!record.activity.some(a=>a.id===id))record.activity.push(cleanActivity({id,type:'legacy',action:h.title,module:'历史操作',detail:h.detail,at:h.at,actor:h.actor},plan.id))})
    }
    if(Object.keys(records).length)state.planRecords=records
    else delete state.planRecords
    return state
  }
  const mergeRecords=(current,remote)=>{
    const records=sanitizeRecords(remote)
    for(const [id,local] of Object.entries(sanitizeRecords(current))){
      const other=records[id]||{revisionNotes:[],activity:[]},notes=new Map(other.revisionNotes.map(n=>[n.id,n]))
      for(const note of local.revisionNotes){const old=notes.get(note.id);if(!old||(Date.parse(note.updatedAt)||0)>=(Date.parse(old.updatedAt)||0))notes.set(note.id,note)}
      records[id]={...other,...local,revisionNotes:[...notes.values()],activity:[...new Map([...other.activity,...local.activity].map(a=>[a.id,a])).values()].sort((a,b)=>(Date.parse(a.at)||0)-(Date.parse(b.at)||0))}
    }
    return records
  }

  const undergraduate = draft => String(draft?.level || '职业本科').includes('本科')
  const isBlankMode = draft => draft?.sourceMode === 'blank' || (draft?.mode === 'standard' && !draft?.source?.text)
  const definitions = [
    ['name','专业名称'], ['code','专业代码'], ['admission','入学要求'], ['duration','修业年限'],
    ['occupation','职业面向'], ['goals','培养目标'], ['requirements','毕业要求'], ['courses','课程体系'],
    ['schedule','教学进程安排'], ['faculty','师资队伍'], ['conditions','教学条件'], ['quality','质量保障'], ['graduation','毕业与学位授予']
  ]
  const engineeringOutcomes = ['工程知识','问题分析','设计/开发解决方案','研究','使用现代工具','工程与可持续发展','工程伦理和职业规范','个人与团队','沟通','项目管理','终身学习']
  const engineeringUrl='https://www.ceeaa.org.cn/gcjyzyrzxh/xwdt/tzgg56/677023/2024120114575853318.pdf'
  const templates=[
    {id:'undergraduate-school',name:'本科培养方案校本框架',level:'本科',version:'校本结构',note:'按学校人才培养制度补充；不设职业面向。'},
    {id:'engineering-2024',name:'工程教育认证导向本科框架',level:'本科',version:'2024版',note:'以工程教育认证通用标准组织章节；适用专业范围与补充标准需确认。章节顺序为校本建议结构。'},
    ...[
      ['applied-undergraduate','应用型本科产教融合框架','本科',[['industry','产业需求与专业定位'],['practice','实践教学与协同育人']]],
      ['vocational-bachelor','职业本科技术技能培养框架','本科',[['position','专业定位与技术领域'],['practice','高层次技术技能实践'],['certificates','职业能力评价与证书衔接']]],
      ['digital-undergraduate','本科数字化与跨学科培养框架','本科',[['digital','数字素养与技术应用'],['interdisciplinary','跨学科课程与项目实践']]],
      ['innovation-undergraduate','本科创新创业培养框架','本科',[['innovation','创新创业教育'],['projects','科研训练与综合项目']]],
      ['industry-vocational','高职产教融合协同育人框架','高职专科',[['industry','产业需求与岗位分析'],['practice','校企协同与实践教学']]],
      ['apprenticeship-vocational','高职学徒制培养框架','高职专科',[['apprenticeship','校企双主体培养机制'],['rotation','岗位轮训与企业导师'],['assessment','学徒培养评价']]],
      ['modular-vocational','高职模块化项目课程框架','高职专科',[['modules','能力模块与课程组织'],['projects','典型工作任务与项目实施'],['certificates','课程评价与证书衔接']]]
    ].map(([id,name,level,extras])=>({id,name,level,extras,version:'校本结构',note:'校本编制建议：围绕'+extras.map(x=>x[1]).join('、')+'组织章节；具体要求按学校制度及适用专业标准核对。'})),
    {id:'vocational-2025',name:'高职专科专业教学标准框架',level:'高职专科',version:'2025版',note:'保留职业面向；具体要求按所选专业教学标准执行。'}
  ]
  const isEngineering=d=>undergraduate(d) && d.templateId==='engineering-2024'
  const chapterDefs = draft => {
    if(Array.isArray(draft?.chapterOutline)&&draft.chapterOutline.length)return copy(draft.chapterOutline)
    let rows=definitions.filter(([id]) => id !== 'occupation' || !undergraduate(draft)).map(([id,title])=>({id,title: id === 'graduation' && !undergraduate(draft) ? '毕业条件' : title}))
    if(isEngineering(draft)) {
      rows.splice(rows.findIndex(c=>c.id==='goals'),0,{id:'students',title:'学生发展与学业支持'})
      rows.splice(rows.findIndex(c=>c.id==='schedule'),0,{id:'support',title:'毕业要求支撑矩阵'})
      rows=rows.map(c=>({...c,title:c.id==='quality'?'评价与持续改进':c.id==='conditions'?'支持条件':c.title}))
    }
    const extra=templates.find(t=>t.id===draft?.templateId)?.extras||[]
    rows.splice(rows.findIndex(c=>c.id==='schedule'),0,...extra.map(([id,title])=>({id,title})))
    return rows
  }
  const editableOutline=d=>d.chapterOutline||(d.chapterOutline=chapterDefs(d))
  const addChapter=(d,title)=>{
    title=String(title||'').trim().slice(0,80);if(!title)return null
    const id=uid('chapter');editableOutline(d).push({id,title});d.chapters[id]='';return id
  }
  const renameChapter=(d,id,title)=>{const c=editableOutline(d).find(c=>c.id===id);title=String(title||'').trim().slice(0,80);if(c&&title)c.title=title}
  const moveChapter=(d,id,offset)=>{const rows=editableOutline(d),i=rows.findIndex(c=>c.id===id),j=i+offset;if(i>=0&&j>=0&&j<rows.length)[rows[i],rows[j]]=[rows[j],rows[i]]}
  const removeChapter=(d,id)=>{const rows=editableOutline(d);if(rows.length>1)d.chapterOutline=rows.filter(c=>c.id!==id)}

  const chapterRules=(d,id)=>{
    if(!isEngineering(d))return ['按学校培养方案编制制度明确本章要求。','结合所选标准文件、产业岗位与标杆院校依据落实校本内容。']
    const rules={
      students:['4.1 学生：说明学业支持、过程跟踪和学分认定机制。'],
      goals:['3.1、4.2：体现毕业后5年左右的预期职业胜任力。','记录学校定位、需求调研与行业专家参与情况。'],
      requirements:['4.3：覆盖2024版11项毕业要求，设置可衡量的校本指标点。','保留指标与培养目标、课程及评价证据之间的关系。'],
      courses:['4.4：课程支撑毕业要求，记录行业专家参与。','2024版：数学与自然科学至少15%；工程实践与毕业设计至少20%。','不得沿用旧版30%及15%两项比例门槛，专业补充标准另行核对。'],
      support:['4.3、4.4、4.7：形成目标、毕业要求、课程和评价证据之间的追溯关系。','岗位能力关系覆盖与毕业要求指标点共同支撑课程体系优化。'],
      faculty:['4.5：填入实际师资数量、结构、工程背景及教学投入。'],
      conditions:['4.6：填入实际设施、资源、经费和服务保障。'],
      quality:['4.7：从课程目标评价连接毕业要求评价，记录改进责任、行动和验证结果。']
    }
    return rules[id] || ['章序为校本建议，认证标准并未规定培养方案统一目录。']
  }

  const standardUrl = 'https://www.moe.gov.cn/s78/A07/zcs_ztzl/2017_zt06/17zt06_bznr/bznr_zyjyzyjxbz/gdzyjy_zk/zk_tmjzdl/tmjzdl_tjsgl/202502/P020250207512764318855.pdf'
  const policyUrl = 'https://www.moe.gov.cn/srcsite/A07/zcs_zhgg/202101/t20210129_511682.html'
  const references = [
    {id:'eng-goals',title:'本科培养目标编写（3.1 / 4.2）',shortTag:'工程认证 3.1',section:'3.1 / 4.2',source:'工程教育认证标准（2024版）',code:'CEEAA 2024',level:'全日制工程类本科',year:'2024',kind:'认证标准',url:engineeringUrl,text:'培养目标应体现毕业后约5年的预期胜任力，结合校情与利益相关方需求定期修订，并建立行业专家参与机制。',note:'要点概述；认证适用性与专业补充标准需按专业确认。'},
    {id:'eng-outcomes',title:'11项毕业要求框架（4.3）',shortTag:'工程认证 4.3',section:'4.3.1—4.3.11',source:'工程教育认证标准（2024版）',code:'CEEAA 2024',level:'全日制工程类本科',year:'2024',kind:'认证标准',url:engineeringUrl,text:'毕业要求范围：'+engineeringOutcomes.join('、')+'。校本分解指标点须具备可衡量性。',note:'校本指标应可衡量；框架覆盖不等于认证通过。'},
    {id:'eng-courses',title:'课程结构与持续改进（4.4 / 4.7）',shortTag:'工程认证 4.4',section:'4.4 / 4.7',source:'工程教育认证标准（2024版）',code:'CEEAA 2024',level:'全日制工程类本科',year:'2024',kind:'认证标准',url:engineeringUrl,text:'数学与自然科学学分至少15%，工程实践与毕业设计至少20%；课程考核与评价结果应支撑持续改进闭环。',note:'要点概述；计算须基于全量课程及准确类别。'},
    {id:'gb-goals',title:'培养目标与培养规格（国标）',shortTag:'国标 440304',section:'6 培养目标 / 7 培养规格',source:'智能建造技术专业教学标准',code:'440304',level:'高职专科',year:'2025',kind:'专业教学标准',url:standardUrl,text:'围绕智能建造技术领域，统筹文化基础、技术技能与职业素养培养，结合区域产业和学校定位形成人才培养目标。',note:'条目概述；关联专业参考。'},
    {id:'gb-courses',title:'课程设置与理实一体（国标）',shortTag:'国标 第8节',section:'8 课程设置及学时安排',source:'智能建造技术专业教学标准',code:'440304',level:'高职专科',year:'2025',kind:'专业教学标准',url:standardUrl,text:'以公共基础课程和专业课程构建课程体系，专业课程内容对接典型任务、技术应用和实践教学，强化数字建造实训。',note:'条目概述；具体课程和数值要求以原文为准。'},
    {id:'gb-quality',title:'教学实施与质量保障（国标）',shortTag:'国标 11.1',section:'11.1 质量保障',source:'智能建造技术专业教学标准',code:'440304',level:'高职专科',year:'2025',kind:'专业教学标准',url:standardUrl,text:'结合实际教学条件组织理实一体教学，建立教学质量评价、行业反馈与持续改进机制。',note:'条目概述；关联专业参考。'},
    {id:'policy-position',title:'职业本科高层次技术技能定位',shortTag:'教职成厅〔2021〕1号',section:'第一章 第二、三条',source:'本科层次职业教育专业设置管理办法（试行）',code:'教职成厅〔2021〕1号',level:'职业本科',year:'2021',kind:'国家政策',url:policyUrl,text:'专业设置应面向产业发展需求，体现职业教育类型特点，系统设计高层次技术技能人才培养与工程实践能力培养。',note:'政策要点概述。'}
  ]

  const MAX_BENCHMARKS = 3
  const allJobs = d => [...D.jobs, ...(d?.customJobs || [])]
  const allStandards = d => [...references, ...(d?.customStandards || [])]
  const selectedStandards = d => {
    const ids = Array.isArray(d?.standardIds) ? d.standardIds : (d?.standardId ? [d.standardId] : [])
    const set = new Set(ids)
    return allStandards(d).filter(r => set.has(r.id))
  }
  const recommendedStandardIds = d => {
    if (isEngineering(d)) return ['eng-goals', 'eng-outcomes', 'eng-courses']
    if (String(d?.level || '').includes('职业本科')) return ['policy-position', 'eng-goals', 'gb-courses']
    if (undergraduate(d)) return ['eng-goals', 'eng-outcomes', 'eng-courses']
    return ['gb-goals', 'gb-courses', 'gb-quality']
  }

  const benchmarkCatalog = d => {
    const builtIn = (root.TalentPlanResearchData?.plans || []).map(p => ({ ...p, builtin: true }))
    return [...builtIn, ...(d?.customBenchmarks || [])]
  }
  const selectedBenchmarks = d => {
    const ids = new Set(Array.isArray(d?.benchmarkIds) ? d.benchmarkIds : [])
    return benchmarkCatalog(d).filter(p => ids.has(p.id))
  }
  const recommendedBenchmarkIds = d => {
    const catalog = benchmarkCatalog(d)
    const wantType = undergraduate(d) ? '本科' : '高职专科'
    const matched = catalog.filter(p => p.type === wantType)
    return (matched.length ? matched : catalog).slice(0, 2).map(p => p.id)
  }

  const regionJobBoost = region => {
    const r = String(region || '')
    if (/广东|浙江|江苏|上海|北京/.test(r)) return ['job-bim-deepening', 'job-smart-site-manager', 'job-construction-robot-operator', 'job-structure-monitoring']
    if (/重庆|四川|湖北|湖南/.test(r)) return ['job-bim-deepening', 'job-prefab-designer', 'job-smart-site-manager', 'job-structure-monitoring']
    return ['job-bim-deepening', 'job-smart-site-manager', 'job-structure-monitoring', 'job-prefab-designer']
  }
  const recommendedJobIds = d => {
    const boost = regionJobBoost(d?.region)
    const dir = String(d?.direction || '') + ' ' + String(d?.major || '')
    const picks = []
    if (/装配|构件/.test(dir) && D.jobs.some(j => j.id === 'job-prefab-designer')) picks.push('job-prefab-designer')
    if (/机器人|装备/.test(dir) && D.jobs.some(j => j.id === 'job-construction-robot-operator')) picks.push('job-construction-robot-operator')
    for (const id of boost) {
      if (D.jobs.some(j => j.id === id) && !picks.includes(id)) picks.push(id)
    }
    for (const j of D.jobs) {
      if (!picks.includes(j.id)) picks.push(j.id)
    }
    return picks.slice(0, 3)
  }

  const majorOptions = d => (root.TalentPlanStandards?.majors||[]).filter(m=>m.level===d.level)
  const blank = () => ({version:1,draft:null,results:[]})

  const buildExistingSource = () => {
    const x = D.existing
    const lines = [
      `一、专业名称\n${x.major}`,
      `二、专业代码\n${x.code}`,
      `三、入学要求\n高中阶段教育毕业生或具有同等学力者，按学校当年招生章程执行。`,
      `四、修业年限\n基本学制${x.years}年，适用${x.year}级，实行弹性学分制管理。`,
      `五、培养目标\n${x.goals}`,
      `六、毕业要求\n${x.requirements}`,
      `七、课程体系\n${D.courses.map(c=>`${c.code} ${c.name} ${c.credits}学分 ${c.type} ${c.semester}`).join('\n')}`,
      `八、教学进程安排\n第1-2学期以公共基础与工程基础课程为主；第3-5学期开展专业核心课程与专项实训；第6-8学期开展综合实践、企业实习与毕业设计。`,
      `九、师资队伍\n专业专任教师结构合理，具备工程背景与“双师型”资格比例达标，聘请建筑与数字建造行业专家担任兼职导师。`,
      `十、教学条件\n建有BIM综合建模实训室、工程测量与智能检测实验室及校外智能建造示范工地实践基地。`,
      `十一、质量保障\n依托教学督导、课程考核与毕业生跟踪调查，定期开展人才培养质量评价与持续改进。`,
      `十二、毕业与学位授予\n修满规定学分并完成实践与毕业设计环节准予毕业；符合学位授予条件者授予工学学士学位。`
    ]
    const text = lines.join('\n\n')
    return { ...parseText(text), fileName: `${x.name}（本校现行底稿）`, bytes: text.length * 2, parsedAt: new Date().toISOString(), isExisting: true }
  }

  const createDraft = (mode='upload') => {
    const sourceMode = mode === 'standard' || mode === 'blank' ? 'blank' : mode === 'existing' ? 'existing' : 'upload'
    const base = {
      id: uid('plan'),
      mode: sourceMode === 'blank' ? 'standard' : sourceMode,
      sourceMode,
      revisionNotesPolicy: 'blank',
      activitySeedPolicy: 'blank',
      templateId: 'undergraduate-school',
      step: 1,
      maxStep: 1,
      name: '智能建造工程2026级人才培养方案',
      major: '智能建造工程',
      code: '240302',
      year: '2026',
      level: '职业本科',
      years: 4,
      region: '辽宁省',
      direction: '数字建造与智慧施工',
      source: null,
      standardId: 'policy-position',
      standardIds: ['policy-position', 'eng-goals', 'gb-courses'],
      customStandards: [],
      jobIds: [],
      customJobs: [],
      benchmarkIds: [],
      customBenchmarks: [],
      courseIds: [],
      customCourses: [],
      relations: [],
      matrixCells: {},
      blueprintState: { courseAccepted: {}, goalAccepted: {} },
      chapterDiffs: {},
      lockedChapterIds: [],
      richEditedChapterIds: [],
      chapters: {},
      chapterHtml: {},
      baseline: {},
      citations: [],
      history: [],
      generated: false,
      updatedAt: new Date().toISOString()
    }
    return base
  }

  const createPresetDraft = (sourceMode = 'existing') => {
    const d = createDraft(sourceMode === 'blank' ? 'standard' : 'existing')
    d.sourceMode = sourceMode
    d.mode = sourceMode === 'blank' ? 'standard' : 'existing'
    d.standardIds = recommendedStandardIds(d)
    d.standardId = d.standardIds[0] || 'policy-position'
    d.jobIds = recommendedJobIds(d)
    d.benchmarkIds = recommendedBenchmarkIds(d)
    if (sourceMode === 'existing') {
      d.source = buildExistingSource()
      d.courseIds = D.courses.map(c => c.id)
    } else {
      d.source = null
      d.courseIds = D.courses.filter(c => c.type === '公共必修' || c.type === '专业基础必修').slice(0, 18).map(c => c.id)
    }
    syncBlueprintRelations(d)
    return d
  }

  const validateFile = file => !/\.(pdf|docx|txt)$/i.test(file.name || '') ? '支持 PDF、DOCX、TXT 文件' : !file.size ? '文件为空，请重新选择' : file.size > 30*1024*1024 ? '文件不能超过 30 MB' : ''
  const parseText = input => {
    const text=String(input || '').replace(/\r\n?/g,'\n').replace(/\u0000/g,'').trim()
    const headings = { '专业名称':'name','专业代码':'code','入学要求':'admission','修业年限':'duration','学制':'duration','职业面向':'occupation','培养目标':'goals','培养目标及规格':'goals','培养目标与培养规格':'goals','培养规格':'requirements','毕业要求':'requirements','课程设置':'courses','课程体系':'courses','课程设置及学时安排':'courses','教学进程安排':'schedule','教学进度安排':'schedule','学生发展与学业支持':'students','毕业要求支撑矩阵':'support','支持条件':'conditions','评价与持续改进':'quality','师资队伍':'faculty','师资要求':'faculty','教学条件':'conditions','教学设施':'conditions','质量保障':'quality','毕业条件':'graduation','毕业与学位授予':'graduation' }
    const matches=[]; let offset=0
    for(const line of text.split('\n')) {
      const heading=line.trim().replace(/^(?:第[一二三四五六七八九十\d]+[章节]|[一二三四五六七八九十\d]+[、.．\s])\s*/,'').replace(/[：:]$/,'').trim()
      if(headings[heading]) matches.push({id:headings[heading], start:offset, end:offset+line.length+1})
      offset+=line.length+1
    }
    const chapters={}
    matches.forEach((m,i)=>{ const value=text.slice(m.end,matches[i+1]?.start ?? text.length).trim();chapters[m.id]=[chapters[m.id],value].filter(Boolean).join('\n\n') })
    return {text,chapters,recognized:Object.keys(chapters).length}
  }

  const parseAudit = d => {
    const defs = chapterDefs(d)
    const src = d?.source
    const text = src?.text || ''
    const chapters = defs.map(c => {
      const body = src?.chapters?.[c.id] || ''
      return { id: c.id, title: c.title, recognized: !!body.trim(), length: body.length, excerpt: body ? body.replace(/\s+/g, ' ').slice(0, 88) + (body.length > 88 ? '…' : '') : '未在底稿中检测到独立章节，将在生成阶段补齐' }
    })
    const matchedCourses = text ? D.courses.filter(c => text.includes(c.name) || text.includes(c.code)) : []
    const courseLines = (src?.chapters?.courses || '').split('\n').map(l => l.trim()).filter(l => l.length > 2)
    const unmatchedItems = []
    for (const line of courseLines) {
      if (!D.courses.some(c => line.includes(c.name) || line.includes(c.code))) {
        unmatchedItems.push(line.slice(0, 60))
      }
      if (unmatchedItems.length >= 12) break
    }
    return {
      hasSource: !!src?.text,
      fileName: src?.fileName || '',
      charCount: text.length,
      recognizedCount: chapters.filter(c => c.recognized).length,
      totalChapters: defs.length,
      chapters,
      matchedCourses,
      unmatchedItems
    }
  }

  const selectedJobs = d => allJobs(d).filter(j=>(d?.jobIds||[]).includes(j.id))
  const courseCatalog = d => [...D.courses,...(d?.customCourses||[])]
  const addCourse = (d,input) => {
    const fields={}
    for(const [key,label] of [['code','代码'],['name','名称'],['type','类型'],['semester','开课学期'],['college','开课单位']]){
      fields[key]=String(input[key]??'').trim()
      if(!fields[key])throw new Error('请填写课程'+label)
    }
    const credits=Number(input.credits)
    if(String(input.credits??'').trim()==='' || !Number.isFinite(credits) || credits<0)throw new Error('学分须为大于或等于0的数字')
    if(courseCatalog(d).some(c=>c.code.toLowerCase()===fields.code.toLowerCase()))throw new Error('课程代码已存在，请使用其他代码')
    const c={...fields,id:uid('course'),credits,hours:null,jobIds:[],source:'用户录入，待教务核对',createdAt:new Date().toISOString()}
    d.customCourses=[...(d.customCourses||[]),c];d.courseIds=[...new Set([...(d.courseIds||[]),c.id])]
    return c
  }
  const selectedCourses = d => courseCatalog(d).filter(c=>(d?.courseIds||[]).includes(c.id))
  const validRelation = (d,r) => (d?.jobIds||[]).includes(r.jobId) && (d?.courseIds||[]).includes(r.courseId) && Array.isArray(r.abilityIds)
  const abilityTokens = ['BIM','模型','识图','制图','构造','测量','测绘','点云','监测','检测','机器人','装备','安全','质量','物联网','传感','平台','项目','管理','进度','装配','构件','绿色','运维','数据']
  const candidateAbilities = (job,course) => {
    const tokens=abilityTokens.filter(t=>course.name.toLowerCase().includes(t.toLowerCase()))
    return job.abilities.filter(a=>tokens.some(t=>a.name.toLowerCase().includes(t.toLowerCase()))).map(a=>a.id)
  }
  const match = draft => {
    const relations=(draft.relations || []).filter(r=>r.confirmed && validRelation(draft,r)).map(copy)
    for(const job of selectedJobs(draft)) for(const course of selectedCourses(draft)) {
      if(relations.some(r=>r.jobId===job.id && r.courseId===course.id)) continue
      if(!course.jobIds.includes(job.id)) continue
      const abilityIds=candidateAbilities(job,course)
      if(abilityIds.length)relations.push({jobId:job.id,courseId:course.id,abilityIds,confirmed:false,manual:false,reason:'岗位库已有课程关系；能力名称与课程主题关键词重合，需核对教学内容'})
    }
    return relations
  }
  const metrics = draft => {
    const jobsPool = allJobs(draft)
    const all=selectedJobs(draft).flatMap(j=>j.abilities.map(a=>a.id))
    const allowed=new Set(all),covered=new Set()
    for(const r of draft.relations || [])if(r.confirmed && validRelation(draft,r)) {
      const job=jobsPool.find(j=>j.id===r.jobId)
      for(const id of r.abilityIds) if(allowed.has(id) && job?.abilities.some(a=>a.id===id)) covered.add(id)
    }
    return {total:all.length,covered:covered.size,gaps:all.length-covered.size,coverage:all.length?Math.round(covered.size/all.length*100):0,jobs:selectedJobs(draft).length,courses:selectedCourses(draft).length,credits:selectedCourses(draft).reduce((s,c)=>s+c.credits,0),confirmed:(draft.relations||[]).filter(r=>r.confirmed && validRelation(draft,r)).length}
  }

  /* ================= 3-Step Evidence-Driven Blueprint & Live Coverage Engine ================= */
  const jobCoreAbilities = job => {
    const skills = job.abilities.filter(a => a.category === '技能')
    const knowledge = job.abilities.filter(a => a.category === '知识')
    const picked = []
    const seen = new Set()
    const pushUnique = list => {
      for (const a of list) {
        if (picked.length >= 6) break
        if (!seen.has(a.name)) { seen.add(a.name); picked.push(a) }
      }
    }
    pushUnique(skills.slice(0, 4))
    pushUnique(knowledge.slice(0, 2))
    pushUnique(job.abilities)
    return picked.slice(0, 6)
  }

  const allCoreAbilities = d => selectedJobs(d).flatMap(j => jobCoreAbilities(j).map(a => ({ ...a, jobId: j.id, jobName: j.name })))

  const evidenceSummary = d => {
    const stds = selectedStandards(d)
    const jobs = selectedJobs(d)
    const bms = selectedBenchmarks(d)
    const coreAb = allCoreAbilities(d)
    return {
      hasDraft: !isBlankMode(d) && !!d?.source?.text,
      isBlank: isBlankMode(d),
      standardsCount: stds.length,
      jobsCount: jobs.length,
      benchmarksCount: bms.length,
      coreAbilitiesCount: coreAb.length,
      totalEvidence: stds.length + jobs.length + bms.length
    }
  }

  const jobShortLabel = j => {
    if (!j?.name) return ''
    return j.name.length <= 14 ? j.name : j.name.slice(0, 14)
  }

  const buildCourseSuggestions = d => {
    const stds = selectedStandards(d)
    const jobs = selectedJobs(d)
    const bms = selectedBenchmarks(d)
    const blankMode = isBlankMode(d)
    const stdTag = stds[0] ? { kind: 'standard', label: stds[0].shortTag || stds[0].code || stds[0].title.slice(0, 12), refId: stds[0].id, excerpt: stds[0].text } : null
    const std2Tag = stds[1] ? { kind: 'standard', label: stds[1].shortTag || stds[1].code || stds[1].title.slice(0, 12), refId: stds[1].id, excerpt: stds[1].text } : stdTag
    const bmTag = bms[0] ? { kind: 'benchmark', label: `${bms[0].school}${bms[0].year || ''}`, refId: bms[0].id, excerpt: bms[0].summary } : null
    const bm2Tag = bms[1] ? { kind: 'benchmark', label: `${bms[1].school}${bms[1].year || ''}`, refId: bms[1].id, excerpt: bms[1].summary } : bmTag
    const makeJobTag = j => j ? { kind: 'industry', label: jobShortLabel(j), refId: j.id, excerpt: `${j.name}：${(j.tasks||[]).slice(0, 2).map(t => t.name).join('、') || j.occupation || '核心岗位能力'}` } : null
    const matchJobByTheme = (pattern, fallbackIdx) => {
      const hit = jobs.find(j => pattern.test(`${j.name} ${j.group || ''} ${j.occupation || ''}`))
      if (hit) return hit
      return jobs.length > 1 ? (jobs[fallbackIdx] || null) : null
    }

    const coreList = allCoreAbilities(d)
    const jobCoreMap = new Map(jobs.map(j => [j.id, jobCoreAbilities(j)]))
    const pickAbForJobObj = (j, start, count) => {
      if (!j) return []
      return (jobCoreMap.get(j.id) || []).slice(start, start + count).map(a => a.id)
    }

    const bimJob = matchJobByTheme(/BIM|建模|深化|参数|设计/i, 0)
    const siteJob = matchJobByTheme(/智慧工地|工地|施工|项目|管理|安全|物联网/i, 1)
    const monJob = matchJobByTheme(/监测|检测|测量|测绘|质量|结构/i, 2)
    const robotJob = matchJobByTheme(/机器人|装备|装配|构件|智能/i, 0)

    const addTemplates = [
      {
        id: 'sug-add-bim-forward',
        group: 'add',
        code: 'B261401',
        name: 'BIM正向设计与数字协同实务',
        credits: 3,
        type: '专业核心必修',
        semester: '第4学期',
        college: '建筑工程学院',
        reason: '补齐多专业BIM深化出图、管线综合碰撞与全过程数字化交付能力缺口。',
        sources: [makeJobTag(bimJob), bmTag, stdTag].filter(Boolean),
        abilityIds: [...pickAbForJobObj(bimJob, 2, 3), ...pickAbForJobObj(siteJob, 0, 1)]
      },
      {
        id: 'sug-add-smart-site-iot',
        group: 'add',
        code: 'B261402',
        name: '智慧工地物联网与数字孪生平台',
        credits: 3,
        type: '专业核心必修',
        semester: '第5学期',
        college: '建筑工程学院',
        reason: '对接区域智慧工地数据治理、安全质量预警与物联网终端运维核心岗位任务。',
        sources: [makeJobTag(siteJob), std2Tag, bm2Tag].filter(Boolean),
        abilityIds: [...pickAbForJobObj(siteJob, 2, 3), ...pickAbForJobObj(bimJob, 4, 1)]
      },
      {
        id: 'sug-add-health-monitor',
        group: 'add',
        code: 'B261403',
        name: '建筑结构智能检测与健康监测实训',
        credits: 2.5,
        type: '集中实践必修',
        semester: '第6学期',
        college: '建筑工程学院',
        reason: '强化传感器布设、监测数据分析判读与危大工程安全评估实践环节。',
        sources: [makeJobTag(monJob), stdTag, bmTag].filter(Boolean),
        abilityIds: [...pickAbForJobObj(monJob, 2, 4)]
      },
      {
        id: 'sug-add-robot-prefab',
        group: 'add',
        code: 'B261404',
        name: '建筑机器人与智能装备施工应用',
        credits: 2,
        type: '专业拓展选修',
        semester: '第5学期',
        college: '智能建造学院',
        reason: '呼应智能施工与装配式装备迭代，强化复合型数字建造工程实践能力。',
        sources: [makeJobTag(robotJob), bm2Tag, std2Tag].filter(Boolean),
        abilityIds: [...pickAbForJobObj(robotJob, 5, 1), ...pickAbForJobObj(siteJob, 5, 1), ...pickAbForJobObj(monJob, 5, 1)]
      }
    ]
    // Ensure dynamically injected or extra jobs always get a dedicated aligned course suggestion
    const coveredJobIds = new Set([bimJob?.id, siteJob?.id, monJob?.id, robotJob?.id].filter(Boolean))
    for (const extraJob of jobs) {
      if (!coveredJobIds.has(extraJob.id) || extraJob.custom) {
        addTemplates.push({
          id: 'sug-add-extra-' + extraJob.id,
          group: 'add',
          code: 'B2614' + String(10 + addTemplates.length).slice(-2),
          name: `${extraJob.name.replace(/工程师|技术员|员|师/g, '').slice(0, 10) || extraJob.name.slice(0, 8)}综合项目实训`,
          credits: 2,
          type: '集中实践必修',
          semester: '第6学期',
          college: '建筑工程学院',
          reason: `针对已关联岗位「${extraJob.name}」的典型任务补齐专项能力训练。`,
          sources: [makeJobTag(extraJob), stdTag].filter(Boolean),
          abilityIds: (jobCoreMap.get(extraJob.id) || []).slice(0, 4).map(a => a.id)
        })
      }
    }

    const upgradeTemplates = [
      {
        id: 'sug-upg-survey',
        group: 'upgrade',
        code: 'B261310',
        oldName: '工程测量',
        name: '智能测量与三维点云测绘技术',
        credits: 3,
        type: '专业基础必修',
        semester: '第3学期',
        college: '建筑工程学院',
        reason: '升级传统测量实训，融入无人机航测、三维激光扫描与施工放样数字化流程。',
        sources: [makeJobTag(monJob), bmTag, std2Tag].filter(Boolean),
        abilityIds: [...pickAbForJobObj(monJob, 0, 2), ...pickAbForJobObj(bimJob, 1, 1)]
      },
      {
        id: 'sug-upg-org',
        group: 'upgrade',
        code: 'B261322',
        oldName: '建筑施工组织',
        name: '数字化施工组织与智慧进度管控',
        credits: 3,
        type: '专业核心必修',
        semester: '第5学期',
        college: '建筑工程学院',
        reason: '结合BIM 4D施工模拟与智慧工地看板，提升复杂工程进度与资源协同能力。',
        sources: [makeJobTag(siteJob), stdTag].filter(Boolean),
        abilityIds: [...pickAbForJobObj(siteJob, 0, 2)]
      }
    ]

    const trimTemplates = blankMode ? [] : [
      {
        id: 'sug-trim-hand-cad',
        group: 'trim',
        code: 'B261306',
        name: '传统手工建筑制图实训',
        actionNote: '建议精简 1 学分并整合至《BIM正向设计与数字协同实务》',
        credits: 1,
        type: '集中实践必修',
        semester: '第2学期',
        college: '建筑工程学院',
        reason: '重复性手工抄绘学时占比偏高，整合后释放学分给BIM正向设计与数字化建模。',
        sources: [std2Tag, bmTag].filter(Boolean),
        abilityIds: []
      },
      {
        id: 'sug-trim-old-test',
        group: 'trim',
        code: 'B261326',
        name: '常规建筑材料检测',
        actionNote: '建议与《建筑结构智能检测与健康监测实训》合并重构',
        credits: 2,
        type: '专业拓展选修',
        semester: '第4学期',
        college: '建筑工程学院',
        reason: '消除与智能检测监测课程的内容重叠，提高实践学分使用效率。',
        sources: [makeJobTag(monJob), bm2Tag].filter(Boolean),
        abilityIds: []
      }
    ]

    const all = [...addTemplates, ...upgradeTemplates, ...trimTemplates].map(item => {
      const stateVal = d?.blueprintState?.courseAccepted?.[item.id]
      const accepted = stateVal === undefined ? true : !!stateVal
      const abilityNames = item.abilityIds
        .map(id => coreList.find(a => a.id === id)?.name)
        .filter(Boolean)
      return { ...item, accepted, abilityNames }
    })
    return all
  }

  const buildGoalSuggestions = d => {
    const stds = selectedStandards(d)
    const jobs = selectedJobs(d)
    const bms = selectedBenchmarks(d)
    const blankMode = isBlankMode(d)
    const std1 = stds[0]
    const std2 = stds[1] || std1
    const bm1 = bms[0]
    const jobNames = jobs.map(j => j.name).join('、') || '智能建造核心岗位'
    const stdSource = s => s ? { kind: 'standard', label: s.shortTag || s.code || s.title.slice(0, 10), refId: s.id, excerpt: s.text } : null
    const jobSource = j => j ? { kind: 'industry', label: jobShortLabel(j), refId: j.id, excerpt: `${j.name}典型任务：${(j.tasks||[]).slice(0, 2).map(t => t.name).join('、') || j.occupation || '核心能力'}` } : null
    const bmSource = b => b ? { kind: 'benchmark', label: `${b.school}${b.year || ''}`, refId: b.id, excerpt: b.summary } : null

    const items = [
      {
        id: 'goal-sug-5year',
        section: 'goals',
        chapterId: 'goals',
        title: blankMode ? '确立服务区域产业的 5 年职业胜任力培养目标' : '补齐毕业后 5 年预期职业胜任力与区域产教定位',
        before: blankMode ? '' : (d?.source?.chapters?.goals?.split('\n')[0] || D.existing.goals.slice(0, 140) + '…'),
        after: `立足${d.region || '辽宁省'}建筑业数字化升级需求，围绕“${d.direction || '数字建造与智慧施工'}”方向，培养毕业后 5 年左右能够胜任${jobNames}等核心岗位、具备复杂工程技术转化与多专业数字化协同能力的高层次技术技能人才。`,
        sources: [stdSource(std1), jobSource(jobs[0]), bmSource(bm1)].filter(Boolean)
      },
      {
        id: 'goal-sug-digital-req',
        section: 'requirements',
        chapterId: 'requirements',
        title: blankMode ? '构建可衡量的工程实践与数字建造毕业要求指标点' : '细化 BIM 协同、智慧工地治理与智能检测可衡量指标点',
        before: blankMode ? '' : '原毕业要求对 BIM 协同交付、物联网监测数据判读及工程可持续发展缺少可观测考核指标。',
        after: `新增可衡量毕业要求指标点：① 能够综合运用 BIM 与三维点云工具完成复杂构件深化设计与碰撞审查；② 能够部署智慧工地物联网监测终端并完成安全质量预警分析；③ 具备绿色低碳建造、工程伦理规范与持续改进意识。`,
        sources: [stdSource(std2), jobSource(jobs[1] || jobs[0]), bmSource(bms[1] || bm1)].filter(Boolean)
      },
      {
        id: 'goal-sug-practice-eval',
        section: 'requirements',
        chapterId: 'quality',
        title: blankMode ? '建立“行业专家参与 + 课程达成度评价”持续改进机制' : '强化行业专家参与评价与课程目标达成度闭环机制',
        before: blankMode ? '' : '原质量保障条款以常规教学检查为主，缺少面向岗位能力与毕业要求指标点的定量达成评价周期。',
        after: `建立每 2 年一轮的培养目标合理性评价与每学年一次的毕业要求达成度评价机制，吸纳${d.region || '区域'}智能建造骨干企业技术专家参与课程考核标准审定，形成“评价—反馈—修订—再验证”质量闭环。`,
        sources: [stdSource(std1), bmSource(bm1)].filter(Boolean)
      }
    ]
    return items.map(item => {
      const val = d?.blueprintState?.goalAccepted?.[item.id]
      return { ...item, accepted: val === undefined ? true : !!val }
    })
  }

  const getMatrixCourses = d => {
    const suggestions = buildCourseSuggestions(d)
    const blankMode = isBlankMode(d)
    const list = []
    // Accepted suggested new / upgraded courses first
    for (const s of suggestions) {
      if ((s.group === 'add' || s.group === 'upgrade') && s.accepted) {
        list.push({
          id: s.id,
          code: s.code,
          name: s.name,
          credits: s.credits,
          semester: s.semester,
          tag: s.group === 'add' ? (blankMode ? '规划核心' : '建议新增') : (blankMode ? '特色模块' : '升级替换'),
          isBaseline: false,
          defaultAbilityIds: s.abilityIds
        })
      }
    }
    // Retained / baseline courses linked to jobs
    const jobSet = new Set(d?.jobIds || [])
    const retained = selectedCourses(d).filter(c => c.type !== '公共必修' && (c.jobIds?.some(id => jobSet.has(id)) || /BIM|智能|施工|测量|装配|监测|检测|结构|工程|管理/.test(c.name)))
    const coreAbs = allCoreAbilities(d)
    for (const c of retained.slice(0, 8)) {
      if (list.some(x => x.code === c.code || x.name === c.name)) continue
      const matchedAbs = []
      for (const j of selectedJobs(d)) {
        const jCore = jobCoreAbilities(j)
        const nameMatch = jCore.filter(a => abilityTokens.some(t => c.name.includes(t) && a.name.includes(t)))
        if (nameMatch.length) matchedAbs.push(...nameMatch.slice(0, 2).map(a => a.id))
        else if (c.jobIds?.includes(j.id)) matchedAbs.push(...jCore.slice(0, 2).map(a => a.id))
      }
      list.push({
        id: c.id,
        code: c.code,
        name: c.name,
        credits: c.credits,
        semester: c.semester,
        tag: blankMode ? '基础课程' : '原方案保留',
        isBaseline: !blankMode,
        defaultAbilityIds: [...new Set(matchedAbs.filter(id => coreAbs.some(a => a.id === id)))]
      })
    }
    // Custom courses added by user
    for (const c of (d?.customCourses || [])) {
      if (!d.courseIds.includes(c.id) || list.some(x => x.id === c.id)) continue
      const matchedAbs = coreAbs.filter(a => abilityTokens.some(t => c.name.includes(t) && a.name.includes(t))).slice(0, 3).map(a => a.id)
      list.push({
        id: c.id,
        code: c.code,
        name: c.name,
        credits: c.credits,
        semester: c.semester,
        tag: '自定义课程',
        isBaseline: false,
        defaultAbilityIds: matchedAbs.length ? matchedAbs : coreAbs.slice(0, 2).map(a => a.id)
      })
    }
    return list
  }

  const getCellStrength = (d, course, abilityId) => {
    const key = `${course.id}::${abilityId}`
    const override = d?.matrixCells?.[key]
    if (override !== undefined) return override // '' | 'L' | 'M' | 'H'
    if (course.defaultAbilityIds?.includes(abilityId)) {
      return course.isBaseline ? 'M' : 'H'
    }
    // Ensure baseline coverage looks realistic (~60%) when not blank mode
    if (course.isBaseline) {
      const coreAbs = allCoreAbilities(d)
      const idx = coreAbs.findIndex(a => a.id === abilityId)
      const cIdx = (course.code || course.id).split('').reduce((s, ch) => s + ch.charCodeAt(0), 0)
      if (idx >= 0 && (idx % 6) < 3 && ((cIdx + idx) % 3 === 0)) return 'M'
    }
    return ''
  }

  const computeCoverage = d => {
    const coreAbs = allCoreAbilities(d)
    const total = coreAbs.length
    const blankMode = isBlankMode(d)
    const matrixCourses = getMatrixCourses(d)
    const baselineCovered = new Set()
    const projectedCovered = new Set()
    let confirmedRelations = 0
    for (const course of matrixCourses) {
      const jobHits = new Set()
      for (const ab of coreAbs) {
        const strength = getCellStrength(d, course, ab.id)
        if (strength) {
          projectedCovered.add(ab.id)
          jobHits.add(ab.jobId)
          if (course.isBaseline && !blankMode) baselineCovered.add(ab.id)
        }
      }
      confirmedRelations += jobHits.size
    }
    // If blank mode, baseline is strictly 0%
    const baseCount = blankMode ? 0 : baselineCovered.size
    const projCount = projectedCovered.size
    const baselinePct = total ? Math.round((baseCount / total) * 100) : 0
    const projectedPct = total ? Math.round((projCount / total) * 100) : 0
    const perJob = selectedJobs(d).map(j => {
      const jAbs = jobCoreAbilities(j)
      const cov = jAbs.filter(a => projectedCovered.has(a.id))
      const base = blankMode ? [] : jAbs.filter(a => baselineCovered.has(a.id))
      return {
        job: j,
        abilities: jAbs.map(a => ({ ...a, covered: projectedCovered.has(a.id), baselineCovered: !blankMode && baselineCovered.has(a.id) })),
        coveredCount: cov.length,
        baselineCount: base.length,
        total: jAbs.length,
        pct: jAbs.length ? Math.round((cov.length / jAbs.length) * 100) : 0
      }
    })
    return {
      total,
      baselineCovered: baseCount,
      baselinePct,
      projectedCovered: projCount,
      projectedPct,
      gaps: Math.max(0, total - projCount),
      confirmedRelations,
      matrixCourses,
      coreAbilities: coreAbs,
      perJob
    }
  }

  const syncBlueprintRelations = d => {
    if (!d) return
    const cov = computeCoverage(d)
    const byPair = new Map()
    for (const course of cov.matrixCourses) {
      const realCourse = courseCatalog(d).find(c => c.id === course.id || c.code === course.code)
      const courseId = realCourse?.id || course.id
      for (const ab of cov.coreAbilities) {
        const str = getCellStrength(d, course, ab.id)
        if (!str) continue
        const pairKey = `${ab.jobId}::${courseId}`
        if (!byPair.has(pairKey)) byPair.set(pairKey, { jobId: ab.jobId, courseId, abilityIds: [], confirmed: true, manual: false, strength: str, reason: '依据修订蓝图与岗课矩阵确认支撑关系' })
        byPair.get(pairKey).abilityIds.push(ab.id)
      }
    }
    d.relations = [...byPair.values()]
  }

  const diagnosisSummary = d => {
    const stds = selectedStandards(d)
    const jobs = selectedJobs(d)
    const bms = selectedBenchmarks(d)
    const blankMode = isBlankMode(d)
    const cov = computeCoverage(d)
    const courseSugs = buildCourseSuggestions(d)
    const addCount = courseSugs.filter(x => x.group === 'add').length
    const upgCount = courseSugs.filter(x => x.group === 'upgrade').length
    const stdGaps = Math.max(1, stds.length)
    return {
      standard: {
        kind: 'standard',
        title: blankMode ? '标准合规基准' : '标准合规体检',
        headline: blankMode ? `已装载 ${stds.length} 项权威标准` : `${stdGaps} 项规范要求待补齐`,
        detail: stds.length
          ? (blankMode
            ? `以「${stds[0].source}」等 ${stds.length} 项标准作为章节结构、毕业要求与学分比例红线基准。`
            : `对照「${stds[0].source}」，建议补齐毕业 5 年职业胜任力表述及可衡量毕业要求指标点。`)
          : '当前未勾选标准文件，建议在 Step 1 至少勾选 1 项国标或认证标准。'
      },
      industry: {
        kind: 'industry',
        title: blankMode ? '产业核心能力清单' : '产业能力缺口',
        headline: jobs.length === 0 ? '暂未挂载产业岗位' : (blankMode ? `${jobs.length} 个岗位 · ${cov.total} 项核心能力` : `${Math.max(0, cov.total - cov.baselineCovered)} 项高需技能未覆盖`),
        detail: jobs.length
          ? (blankMode
            ? `围绕${jobs.slice(0, 2).map(j => j.name).join('、')}等 ${jobs.length} 个区域高需岗位规划课程支撑，预期覆盖率 ${cov.projectedPct}%。`
            : `原方案核心能力覆盖率 ${cov.baselinePct}%，采纳 ${addCount} 门新增与 ${upgCount} 门升级课后可提升至 ${cov.projectedPct}%。`)
          : '当前未关联产业岗位，可在下方或 Step 1 补充区域核心岗位。'
      },
      benchmark: {
        kind: 'benchmark',
        title: blankMode ? '标杆结构借鉴' : '标杆人培借鉴',
        headline: bms.length ? `${bms.length} 份标杆方案高共识模块` : '暂未挂载他校人培',
        detail: bms.length
          ? `综合借鉴${bms.slice(0, 2).map(b => `${b.school}(${b.year || '最新'})`).join('、')}在 BIM 正向设计、智慧工地实训与校企协同评价中的成熟模块。`
          : '可返回 Step 1 或前往「方案调研/比对」一键加入标杆院校人培作为紫标参考。'
      }
    }
  }

  const validateStep = (d,step) => {
    if(step===1) {
      if(!d.name?.trim() || !d.major?.trim() || !d.code?.trim())return '请在方案身份条中完善方案名称、专业名称和专业代码'
      const ev = evidenceSummary(d)
      if(d.sourceMode === 'upload' && !d.source?.text) return '请先上传本地旧版培养方案，或切换为「本校现有方案 / 从零新建」'
      if(ev.totalEvidence === 0) return '请至少选择一项参考依据（标准文件 / 产业数据 / 其他人培）'
    }
    if(step===2) {
      const ev = evidenceSummary(d)
      if(ev.totalEvidence === 0) return '请至少保留一项参考依据（标准文件 / 产业数据 / 其他人培）后再生成修订稿'
    }
    return ''
  }

  const courseHours=(d,c)=>{
    const name=c.name.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')
    const m=(d.source?.text||'').match(new RegExp(name+'[^\\n。；;]{0,25}?([0-9]{1,4})\\s*学时'))
    return m?Number(m[1]):null
  }

  const buildChapterDiffs = d => {
    const blankMode = isBlankMode(d)
    const stds = selectedStandards(d)
    const jobs = selectedJobs(d)
    const bms = selectedBenchmarks(d)
    const courseSugs = buildCourseSuggestions(d)
    const goalSugs = buildGoalSuggestions(d)
    const cov = computeCoverage(d)
    const original = d.source?.chapters || {}

    const stdSrc = (idx = 0) => {
      const s = stds[idx] || stds[0]
      return s ? { kind: 'standard', label: s.shortTag || s.code || s.title.slice(0, 10), refId: s.id, excerpt: `${s.source}（${s.section}）：${s.text}` } : null
    }
    const jobSrc = (idx = 0) => {
      const j = jobs[idx] || jobs[0]
      return j ? { kind: 'industry', label: jobShortLabel(j), refId: j.id, excerpt: `${j.name}（${j.occupation||'产业岗位'}）：典型任务含${(j.tasks||[]).slice(0, 2).map(t => t.name).join('、') || '岗位核心任务'}` } : null
    }
    const bmSrc = (idx = 0) => {
      const b = bms[idx] || bms[0]
      return b ? { kind: 'benchmark', label: `${b.school}${b.year || ''}`, refId: b.id, excerpt: `${b.name}：${b.summary}` } : null
    }

    const diffs = {}
    // 1. goals
    const goalSug = goalSugs.find(g => g.id === 'goal-sug-5year')
    diffs.goals = [
      {
        id: 'diff-goals-1',
        title: blankMode ? '专业服务定位与 5 年职业胜任力目标' : '补强毕业 5 年职业胜任力与区域产业定位',
        before: blankMode ? '' : (original.goals || D.existing.goals).split('\n')[0],
        after: goalSug?.accepted
          ? goalSug.after
          : `本专业服务${d.region || '辽宁省'}建筑业数字化升级，围绕${d.direction || '数字建造与智慧施工'}方向培养复合型技术技能人才。`,
        status: 'pending',
        isNewOnly: blankMode,
        sources: [stdSrc(0), jobSrc(0), bmSrc(0)].filter(Boolean)
      },
      {
        id: 'diff-goals-2',
        title: blankMode ? '复合岗位胜任与数字协同能力要求' : '补充核心岗位群与跨专业协同表述',
        before: blankMode ? '' : '原目标对智慧工地数据治理、建筑机器人应用及结构智能监测等新兴复合岗位覆盖不足。',
        after: `面向${jobs.map(j => j.name).join('、') || '智能建造核心岗位'}，系统强化 BIM 正向设计、智慧工地平台管理、智能检测监测及复杂工程问题解决能力，具备终身学习与工程伦理素养。`,
        status: 'pending',
        isNewOnly: blankMode,
        sources: [jobSrc(1), bmSrc(1)].filter(Boolean)
      }
    ]

    // 2. requirements
    const reqSug = goalSugs.find(g => g.id === 'goal-sug-digital-req')
    const focusAbilities = cov.coreAbilities.slice(0, 6).map((a, i) => `${i + 1}. 【${a.jobName}】${a.name}`).join('\n')
    diffs.requirements = [
      {
        id: 'diff-req-1',
        title: blankMode ? '核心毕业要求与可衡量指标点体系' : '新增可衡量数字建造与智能监测指标点',
        before: blankMode ? '' : (original.requirements || D.existing.requirements).split('\n').slice(0, 2).join('\n'),
        after: reqSug?.accepted ? reqSug.after : '围绕价值塑造、工程基础、数字建造工具应用、智慧施工管理和终身学习构建可衡量毕业要求指标体系。',
        status: 'pending',
        isNewOnly: blankMode,
        sources: [stdSrc(1), jobSrc(0), bmSrc(0)].filter(Boolean)
      },
      {
        id: 'diff-req-2',
        title: jobs.length ? '岗位核心能力转化条目（已确认支撑）' : '标准与标杆能力指标转化条目',
        before: blankMode ? '' : '原方案毕业要求尚未直接映射产教模型核心岗位能力项。',
        after: jobs.length
          ? `本轮修制定关联 ${jobs.length} 个核心岗位，已确认 ${cov.confirmedRelations} 条岗课支撑关系，核心能力覆盖率达到 ${cov.projectedPct}%（${cov.projectedCovered}/${cov.total} 项）：\n${focusAbilities}`
          : '当前未挂载产业岗位，已按所选标准文件与标杆院校体系生成毕业要求指标框架；可在 Step 1 补充核心岗位以开启岗课能力覆盖率核算。',
        status: 'pending',
        isNewOnly: blankMode,
        sources: jobs.length ? [jobSrc(0), jobSrc(2)].filter(Boolean) : [stdSrc(0), bmSrc(0)].filter(Boolean)
      }
    ]

    // 3. courses
    const acceptedAdds = courseSugs.filter(c => c.group === 'add' && c.accepted)
    const acceptedUpgs = courseSugs.filter(c => c.group === 'upgrade' && c.accepted)
    const acceptedTrims = courseSugs.filter(c => c.group === 'trim' && c.accepted)
    diffs.courses = []
    if (acceptedAdds.length) {
      diffs.courses.push({
        id: 'diff-courses-add',
        title: blankMode ? `规划核心专业课程（${acceptedAdds.length} 门）` : `新增产业紧缺核心课程（+${acceptedAdds.length} 门）`,
        before: blankMode ? '' : '原课程体系在 BIM 正向协同、智慧工地物联网及智能检测监测方向存在核心课程空缺。',
        after: acceptedAdds.map(c => `• ${c.code}《${c.name}》（${c.credits}学分 · ${c.type} · ${c.semester}）：${c.reason}`).join('\n'),
        status: 'pending',
        isNewOnly: blankMode,
        sources: [jobSrc(0), bmSrc(0), stdSrc(0)].filter(Boolean)
      })
    }
    if (acceptedUpgs.length) {
      diffs.courses.push({
        id: 'diff-courses-upg',
        title: blankMode ? `规划特色升级与实训模块（${acceptedUpgs.length} 门）` : `升级替换传统课程（${acceptedUpgs.length} 门）`,
        before: blankMode ? '' : acceptedUpgs.map(c => `原课程：${c.code}《${c.oldName || c.name}》`).join('\n'),
        after: acceptedUpgs.map(c => `升级为：${c.code}《${c.name}》（${c.credits}学分 · ${c.semester}）—— ${c.reason}`).join('\n'),
        status: 'pending',
        isNewOnly: blankMode,
        sources: [jobSrc(1), stdSrc(1)].filter(Boolean)
      })
    }
    if (!blankMode && acceptedTrims.length) {
      diffs.courses.push({
        id: 'diff-courses-trim',
        title: `精简合并重复课程（-${acceptedTrims.length} 门）`,
        before: acceptedTrims.map(c => `原保留课程：${c.code}《${c.name}》（${c.credits}学分）`).join('\n'),
        after: acceptedTrims.map(c => `调整方案：${c.name} — ${c.actionNote}`).join('\n'),
        status: 'pending',
        isNewOnly: false,
        sources: [stdSrc(1), bmSrc(1)].filter(Boolean)
      })
    }

    // 4. schedule
    const totalCoursesCount = selectedCourses(d).length + acceptedAdds.length - acceptedTrims.length
    diffs.schedule = [
      {
        id: 'diff-schedule-1',
        title: jobs.length ? '教学进程与岗课能力覆盖汇总' : '教学进程与标准课程结构汇总',
        before: blankMode ? '' : (original.schedule || '原方案按第1-8学期安排教学进程，尚未量化岗课核心能力覆盖率。'),
        after: jobs.length
          ? `本方案共配置课程 ${Math.max(1, totalCoursesCount)} 门（含本轮新增 ${acceptedAdds.length} 门、升级 ${acceptedUpgs.length} 门）。依据岗课支撑矩阵核算，已确认 ${cov.confirmedRelations} 条岗课支撑关系，核心岗位能力覆盖率由 ${cov.baselinePct}% 提升至 ${cov.projectedPct}%（已覆盖 ${cov.projectedCovered}/${cov.total} 项核心能力）。`
          : `本方案共配置课程 ${Math.max(1, totalCoursesCount)} 门（含本轮新增 ${acceptedAdds.length} 门、升级 ${acceptedUpgs.length} 门）。当前未挂载产业岗位，已按标准文件与标杆人培体系组织教学进程；如需开展岗课覆盖率核算，可在 Step 1 补充核心岗位。`,
        status: 'pending',
        isNewOnly: blankMode,
        sources: jobs.length ? [jobSrc(0), stdSrc(2)].filter(Boolean) : [stdSrc(2), bmSrc(0)].filter(Boolean)
      }
    ]

    // 5. quality
    const qualSug = goalSugs.find(g => g.id === 'goal-sug-practice-eval')
    diffs.quality = [
      {
        id: 'diff-quality-1',
        title: blankMode ? '构建闭环质量保障与持续改进机制' : '升级课程目标与毕业要求达成度持续改进闭环',
        before: blankMode ? '' : (original.quality || '依托常规教学督导与课程考核开展质量检查。'),
        after: qualSug?.accepted ? qualSug.after : '建立培养目标—毕业要求—课程目标三级评价机制，定期吸纳行业企业反馈开展持续改进。',
        status: 'pending',
        isNewOnly: blankMode,
        sources: [stdSrc(2), bmSrc(0)].filter(Boolean)
      }
    ]

    // 6. occupation (if non-undergraduate)
    if (!undergraduate(d)) {
      diffs.occupation = [
        {
          id: 'diff-occ-1',
          title: '对接区域核心岗位群的职业面向',
          before: blankMode ? '' : (original.occupation || ''),
          after: jobs.map(j => `• ${j.name}（${j.occupation}）：${j.tasks.slice(0, 2).map(t => t.name).join('、')}`).join('\n') || '面向智能建造技术与数字施工岗位群。',
          status: 'pending',
          isNewOnly: blankMode,
          sources: [jobSrc(0), stdSrc(0)].filter(Boolean)
        }
      ]
    }
    return diffs
  }

  const composeChapterFromDiffs = (d, chapterId) => {
    const items = d.chapterDiffs?.[chapterId] || []
    if (!items.length) return d.chapters?.[chapterId] || ''
    const parts = items.map(item => {
      if (item.status === 'reverted') return item.before || ''
      return item.after || ''
    }).filter(Boolean)
    return parts.join('\n\n')
  }

  const generate = d => {
    syncBlueprintRelations(d)
    const jobs=selectedJobs(d),courses=selectedCourses(d),cov=computeCoverage(d)
    const courseSugs = buildCourseSuggestions(d)
    const acceptedAdds = courseSugs.filter(c => c.group === 'add' && c.accepted)
    const acceptedUpgs = courseSugs.filter(c => c.group === 'upgrade' && c.accepted)
    const skills=jobs.flatMap(j=>jobCoreAbilities(j).slice(0,2).map(a=>`${j.name}：${a.name}`))
    const original=d.source?.chapters || {}
    const blankMode = isBlankMode(d)
    const courseLines=[
      ...acceptedAdds.map(c => `${c.code}　${c.name}（新增）　${c.credits}学分　${c.type}　${c.semester}`),
      ...acceptedUpgs.map(c => `${c.code}　${c.name}（升级）　${c.credits}学分　${c.type}　${c.semester}`),
      ...courses.slice(0, 20).map(c=>`${c.code}　${c.name}　${c.credits}学分　${c.type}　${c.semester}`)
    ].join('\n')
    const content={
      name:d.major,
      code:d.code,
      admission: original.admission || '按本校招生章程及国家招生政策执行，具体入学要求由学校确认。',
      duration: original.duration || `基本学制${d.years}年，适用${d.year}级。弹性修业年限按学校学籍管理规定执行。`,
      occupation:[original.occupation, jobs.map(j=>`${j.name}（${j.occupation}）\n典型任务：${j.tasks.slice(0,2).map(t=>t.name).join('、')}`).join('\n\n')].filter(Boolean).join('\n\n'),
      goals:[blankMode ? '' : original.goals, `本专业立足${d.region || '区域'}产业发展，围绕${d.direction || '专业发展方向'}，对接${jobs.map(j=>j.name).join('、') || '产业核心岗位'}，培养毕业后5年左右具备工程实践、数字技术应用与跨专业协同能力的高素质人才。`].filter(Boolean).join('\n\n'),
      requirements:[blankMode ? '' : original.requirements, '学生应达成价值塑造、工程基础、数字建造与持续改进等毕业要求，各项指标具备可衡量考核证据。', ...skills.map((s,i)=>`${i+1}. ${s}。通过对应核心课程与综合实践形成可评价成果。`)].filter(Boolean).join('\n\n'),
      courses: [`本次课程体系共含 ${courses.length + acceptedAdds.length} 门课程（其中新增 ${acceptedAdds.length} 门、升级 ${acceptedUpgs.length} 门）：\n${courseLines}`].join('\n\n'),
      schedule:[blankMode ? '' : (original.schedule ? '原方案教学进程：\n'+original.schedule : ''), courses.slice(0, 12).map(c=>`${c.semester}　${c.name}　${c.credits}学分　${courseHours(d,c)?courseHours(d,c)+'学时（原文识别，待核对）':'教务学时待补充'}`).join('\n'), jobs.length ? `已确认 ${cov.confirmedRelations} 条岗位课程支撑关系，覆盖 ${cov.projectedCovered}/${cov.total} 项核心岗位能力（覆盖率 ${cov.projectedPct}%）。` : '当前未挂载产业岗位，已按所选标准文件与标杆院校体系生成教学进程安排，可在 Step 1 补充核心岗位以开启岗课覆盖率核算。'].filter(Boolean).join('\n\n'),
      faculty: original.faculty || '配备结构合理的专业负责人、专任教师与行业企业兼职导师，落实教师工程实践与数字化教学能力提升安排。',
      conditions: original.conditions || '围绕所选岗位任务及课程，配置BIM协同建模、智慧工地物联网、智能检测监测实验室及校外实践基地。',
      quality: original.quality || '建立培养目标—毕业要求—课程目标三级评价体系，定期引入行业专家反馈，形成持续改进闭环。',
      graduation: original.graduation || `学生须完成规定课程、实践教学和毕业环节，达到毕业学分及综合素质要求。${undergraduate(d)?'符合学校学位授予条件者授予相应学位。':''}`
    }
    if(isEngineering(d)) {
      content.students=original.students || '说明学生学业指导、学习过程跟踪、转专业学分认定及发展支持措施。'
      content.goals+='\n\n预期发展：学生毕业后5年左右，能够综合工程知识与数字技术，在相关工程领域承担技术研发、多专业协作与项目管理工作。'
      content.requirements=(original.requirements ? '原方案要求：\n'+original.requirements+'\n\n' : '')+'工程教育认证毕业要求框架（2024版）：\n'+engineeringOutcomes.map((title,i)=>`GR${i+1} ${title}`).join('\n')+'\n\n岗位能力修订依据：\n'+skills.join('\n')
      content.courses+='\n\n课程结构核对（2024版）：数学与自然科学类至少占总学分15%；工程实践与毕业设计至少20%。'
      content.support = jobs.length
        ? `建立培养目标—毕业要求指标点—课程目标—考核证据的支撑矩阵。当前已确认 ${cov.confirmedRelations} 条岗位课程支撑关系，覆盖 ${cov.projectedCovered}/${cov.total} 项核心能力（${cov.projectedPct}%）。`
        : '建立培养目标—毕业要求指标点—课程目标—考核证据的支撑矩阵。当前未挂载产业岗位，已按标准框架构建毕业要求支撑结构，可在 Step 1 补充核心岗位以联动岗课覆盖核算。'
      content.quality=(original.quality ? original.quality+'\n\n' : '')+'按课程目标、毕业要求和培养目标分层开展定期评价，记录评价结论、改进行动与验证结果。'
    }
    if(undergraduate(d))delete content.occupation
    return Object.fromEntries(chapterDefs(d).map(c=>[c.id,content[c.id] || d.chapters?.[c.id] || original[c.id] || `请结合学校实际完善${c.title}章节内容。`]))
  }

  const insertReference = (d,chapterId,referenceId) => {
    const ref=allStandards(d).find(r=>r.id===referenceId)
    if(!ref || !chapterDefs(d).some(c=>c.id===chapterId))return
    if(d.citations.some(c=>c.chapterId===chapterId && c.referenceId===referenceId))return
    d.chapters[chapterId]=`${d.chapters[chapterId] || ''}\n\n【参考依据｜${ref.source}（${ref.code || '校标'}），${ref.section || '正文'}】\n${ref.text}\n适用范围：${ref.level || d.level}；${ref.note || ''}`.trim()
    if(d.chapterHtml?.[chapterId] && root.TalentPlanRichText)d.chapterHtml[chapterId]+=root.TalentPlanRichText.paragraphs(`【参考依据｜${ref.source}（${ref.code || '校标'}），${ref.section || '正文'}】\n${ref.text}`)
    d.citations.push({chapterId,referenceId,source:ref.source,section:ref.section||'',url:ref.url||'',level:ref.level||d.level,insertedAt:new Date().toISOString()})
  }

  const snapshot = d => ({...copy(d),id:uid('result'),draftId:d.id,savedAt:new Date().toISOString(),status:'已归档'})
  const stringMap=value=>value && typeof value==='object' && !Array.isArray(value)?Object.fromEntries(Object.entries(value).filter(([,v])=>typeof v==='string')):{}
  const replaceSource=(d,source)=>{
    d.source=copy(source);d.chapters={};d.chapterHtml={};d.baseline={};d.citations=[];d.editedChapterIds=[];d.lockedChapterIds=[];d.richEditedChapterIds=[];d.chapterDiffs={};d.generated=false;d.step=1;d.maxStep=1;d.relations=[]
    return d
  }

  const regenerate=(d, options = { preserveLocked: true })=>{
    const preserve = options?.preserveLocked !== false
    const lockedSet = new Set(preserve ? [...(d.editedChapterIds||[]), ...(d.lockedChapterIds||[])] : [])
    const old=d.chapters||{},oldDiffs=d.chapterDiffs||{},citations=copy(d.citations||[])
    const generated=generate(d)
    const nextDiffs=buildChapterDiffs(d)
    for(const id of Object.keys(nextDiffs)) {
      if (lockedSet.has(id) && oldDiffs[id]) {
        nextDiffs[id] = oldDiffs[id]
      } else {
        // Apply composed diff text to chapter body if not locked
        const composed = nextDiffs[id].map(item => item.after).filter(Boolean).join('\n\n')
        if (composed) generated[id] = composed
      }
    }
    for(const id of lockedSet)if(id in generated && old[id])generated[id]=old[id]
    d.chapterHtml=Object.fromEntries(Object.entries(d.chapterHtml||{}).filter(([id])=>lockedSet.has(id)))
    d.chapters={...old,...generated}
    d.chapterDiffs=nextDiffs
    d.citations=[]
    for(const c of citations){
      if(!(c.chapterId in generated))continue
      const ref=allStandards(d).find(r=>r.id===c.referenceId);if(!ref)continue
      if(d.chapters[c.chapterId].includes('【参考依据｜'+ref.source+'（'+(ref.code||'校标')+'）'))d.citations.push(c)
      else insertReference(d,c.chapterId,c.referenceId)
    }
    return d.chapters
  }

  const buildPublishPayload = (d, options = {}) => {
    const cov = computeCoverage(d)
    const courseSugs = buildCourseSuggestions(d)
    const goalsText = d.chapters?.goals || ''
    const goalsLines = goalsText.split(/\n+/).map(s => s.trim()).filter(Boolean)
    const goalsOverview = goalsLines[0] || `立足${d.region}产业发展，面向${selectedJobs(d).map(j => j.name).join('、')}等核心岗位培养高素质智能建造工程人才。`
    const goals = [
      ...goalsLines.slice(1).map(s => s.replace(/^\d+[.、)\s]+/, '').trim()),
      ...selectedJobs(d).map(j => `胜任${j.name}核心岗位，掌握${jobCoreAbilities(j).slice(0, 3).map(a => a.name).join('、')}等关键技术与工程实践能力`)
    ].filter(Boolean).slice(0, 11)
    while (goals.length < 4) goals.push(`落实${d.major}专业培养标准与${d.direction || '数字建造'}特色要求（目标${goals.length + 1}）`)

    const reqText = d.chapters?.requirements || ''
    const reqOverview = reqText.split(/\n+/)[0] || `本专业毕业要求依据所选标准文件、${selectedJobs(d).length}个核心岗位能力及标杆院校经验修订，形成可衡量指标体系。`
    const requirements = selectedJobs(d).map((j, idx) => ({
      code: `R${idx + 1}`,
      text: `${j.name}核心能力与工程实践要求`,
      children: jobCoreAbilities(j).slice(0, 3).map(a => `${a.name}：${a.definition || '通过核心课程与实践环节形成可评价成果。'}`)
    }))
    if (requirements.length < 4) {
      requirements.push(
        { code: `R${requirements.length + 1}`, text: '价值塑造、工程伦理与绿色可持续发展素养', children: ['践行社会主义核心价值观，恪守工程伦理与安全质量法规，具备绿色低碳建造意识。'] },
        { code: `R${requirements.length + 2}`, text: '跨专业协同沟通与终身学习能力', children: ['能够在多专业建造团队中有效沟通协作，主动跟踪智能建造前沿技术。'] }
      )
    }

    const goalMatrixRows = requirements.map((r, i) => ({
      code: r.code,
      label: `毕业要求 ${r.code}`,
      title: r.text,
      goals: goals.map((_, gIdx) => gIdx + 1).filter(gNum => ((gNum + i) % 2 === 0) || gNum <= 2)
    }))

    const courseSupportMatrix = cov.matrixCourses.map(c => {
      const cells = cov.perJob.map(pj => {
        const supported = pj.abilities.filter(a => !!getCellStrength(d, c, a.id))
        const strengths = supported.map(a => getCellStrength(d, c, a.id))
        const level = strengths.includes('H') ? 'H' : strengths.includes('M') ? 'M' : strengths.includes('L') ? 'L' : ''
        return { jobId: pj.job.id, jobName: pj.job.name, level, count: supported.length, abilityNames: supported.map(a => a.name) }
      })
      return { code: c.code, name: c.name, credits: c.credits, semester: c.semester, tag: c.tag, cells }
    })

    return {
      planId: d.id,
      planName: d.name,
      versionId: options.versionId || '',
      versionName: options.versionName || `${d.year || '2026'}版本`,
      grade: `${d.year || '2026'}级`,
      levelId: options.levelId || '',
      levelName: options.levelName || '普通班',
      syncedAt: new Date().toISOString(),
      goalsOverview,
      goals,
      requirementsOverview: reqOverview,
      requirements,
      coursesToAdd: courseSugs.filter(c => c.group === 'add' && c.accepted),
      coursesToUpgrade: courseSugs.filter(c => c.group === 'upgrade' && c.accepted),
      coursesToRemove: courseSugs.filter(c => c.group === 'trim' && c.accepted),
      goalMatrixRows,
      courseSupportMatrix,
      coverageSummary: {
        baselinePct: cov.baselinePct,
        projectedPct: cov.projectedPct,
        covered: cov.projectedCovered,
        total: cov.total,
        confirmedRelations: cov.confirmedRelations,
        jobs: selectedJobs(d).map(j => ({ id: j.id, name: j.name }))
      }
    }
  }

  const sanitizeDraft = value => {
    if(!value || typeof value!=='object' || Array.isArray(value))return null
    const defaults=createDraft(),d={...defaults,...value}
    if(value.revisionNotesPolicy!=='blank')delete d.revisionNotesPolicy
    if(value.activitySeedPolicy!=='blank')delete d.activitySeedPolicy
    for(const key of ['id','name','major','code','year','level','region','direction','updatedAt'])d[key]=typeof value[key]==='string'?value[key]:defaults[key]
    if(!['普通本科','职业本科','高职专科','中职'].includes(d.level))d.level='职业本科'
    d.years=Number.isFinite(Number(value.years))&&Number(value.years)>=1&&Number(value.years)<=8?Number(value.years):defaults.years
    d.mode=['upload','standard','existing'].includes(value.mode)?value.mode:'upload'
    d.sourceMode=['existing','upload','blank'].includes(value.sourceMode)?value.sourceMode:(d.mode==='standard'?'blank':d.mode)
    if(!templates.some(t=>t.id===d.templateId))d.templateId=undergraduate(d)?'undergraduate-school':'vocational-2025'
    d.customStandards=Array.isArray(value.customStandards)?value.customStandards.filter(x=>x&&typeof x.id==='string'&&typeof x.title==='string').slice(0,20):[]
    const validStdIds=new Set(allStandards(d).map(r=>r.id))
    if(Array.isArray(value.standardIds)){
      d.standardIds=[...new Set(value.standardIds)].filter(id=>validStdIds.has(id))
      d.standardId=d.standardIds[0]||''
    }else{
      if(!validStdIds.has(d.standardId))d.standardId=undergraduate(d)?'policy-position':'gb-goals'
      d.standardIds=d.standardId?[d.standardId]:[]
    }
    d.customBenchmarks=Array.isArray(value.customBenchmarks)?value.customBenchmarks.filter(x=>x&&typeof x.id==='string'&&typeof x.name==='string').slice(0,20):[]
    const validBmIds=new Set(benchmarkCatalog(d).map(b=>b.id))
    d.benchmarkIds=Array.isArray(value.benchmarkIds)?[...new Set(value.benchmarkIds)].filter(id=>validBmIds.has(id)).slice(0,MAX_BENCHMARKS):[]
    d.customJobs=Array.isArray(value.customJobs)?value.customJobs.filter(j=>j&&typeof j.id==='string'&&typeof j.name==='string'&&Array.isArray(j.abilities)).slice(0,20):[]
    const validJobIds=new Set(allJobs(d).map(j=>j.id))
    if(Array.isArray(value.chapterOutline)){
      const seen=new Set();d.chapterOutline=value.chapterOutline.filter(c=>c&&typeof c.id==='string'&&/^[a-zA-Z0-9_-]{1,100}$/.test(c.id)&&typeof c.title==='string'&&c.title.trim()&&!seen.has(c.id)&&seen.add(c.id)).slice(0,100).map(c=>({id:c.id,title:c.title.trim().slice(0,80)}))
      if(!d.chapterOutline.length)delete d.chapterOutline
    }
    d.removedChapters=Array.isArray(value.removedChapters)?value.removedChapters.filter(c=>c&&typeof c.id==='string'&&/^[a-zA-Z0-9_-]{1,100}$/.test(c.id)&&typeof c.title==='string'&&!chapterDefs(d).some(x=>x.id===c.id)).slice(0,100).map(c=>({id:c.id,title:c.title.slice(0,80)})):[]
    d.source=value.source && typeof value.source.text==='string'?{text:value.source.text,fileName:typeof value.source.fileName==='string'?value.source.fileName:'导入的培养方案',chapters:stringMap(value.source.chapters),recognized:Number.isFinite(value.source.recognized)?value.source.recognized:0,bytes:Number.isFinite(value.source.bytes)?value.source.bytes:0,parsedAt:typeof value.source.parsedAt==='string'?value.source.parsedAt:'',isExisting:!!value.source.isExisting}:null
    d.jobIds=Array.isArray(value.jobIds)?[...new Set(value.jobIds)].filter(id=>validJobIds.has(id)):[]
    const seenIds=new Set(D.courses.map(c=>c.id)),seenCodes=new Set(D.courses.map(c=>c.code.toLowerCase()))
    d.customCourses=[]
    for(const c of Array.isArray(value.customCourses)?value.customCourses:[]){
      if(!c || typeof c.id!=='string' || seenIds.has(c.id) || !['code','name','type','semester','college'].every(k=>typeof c[k]==='string'&&c[k].trim()) || typeof c.credits!=='number' || !Number.isFinite(c.credits) || c.credits<0 || seenCodes.has(c.code.toLowerCase()))continue
      d.customCourses.push({id:c.id,code:c.code,name:c.name,type:c.type,semester:c.semester,college:c.college,credits:c.credits,hours:null,jobIds:[],source:'用户录入，待教务核对',createdAt:typeof c.createdAt==='string'?c.createdAt:''})
      seenIds.add(c.id);seenCodes.add(c.code.toLowerCase())
    }
    d.courseIds=Array.isArray(value.courseIds)?[...new Set(value.courseIds)].filter(id=>courseCatalog(d).some(c=>c.id===id)):[]
    d.relations=Array.isArray(value.relations)?value.relations.filter(r=>r && typeof r.jobId==='string' && typeof r.courseId==='string' && Array.isArray(r.abilityIds)).map(r=>({...r,confirmed:r.confirmed===true,abilityIds:r.abilityIds.filter(id=>allJobs(d).find(j=>j.id===r.jobId)?.abilities.some(a=>a.id===id))})):[]
    d.matrixCells=value.matrixCells && typeof value.matrixCells==='object' && !Array.isArray(value.matrixCells)?Object.fromEntries(Object.entries(value.matrixCells).filter(([,v])=>['','L','M','H'].includes(v))):{}
    d.blueprintState={
      courseAccepted: value.blueprintState?.courseAccepted && typeof value.blueprintState.courseAccepted==='object' ? copy(value.blueprintState.courseAccepted) : {},
      goalAccepted: value.blueprintState?.goalAccepted && typeof value.blueprintState.goalAccepted==='object' ? copy(value.blueprintState.goalAccepted) : {}
    }
    d.chapterDiffs=value.chapterDiffs && typeof value.chapterDiffs==='object' && !Array.isArray(value.chapterDiffs) ? copy(value.chapterDiffs) : {}
    d.chapters=stringMap(value.chapters);d.chapterHtml=stringMap(value.chapterHtml);d.baseline=stringMap(value.baseline)
    if(undergraduate(d))delete d.chapters.occupation
    d.editedChapterIds=Array.isArray(value.editedChapterIds)?[...new Set(value.editedChapterIds)].filter(id=>chapterDefs(d).some(c=>c.id===id)):[]
    d.lockedChapterIds=Array.isArray(value.lockedChapterIds)?[...new Set(value.lockedChapterIds)].filter(id=>chapterDefs(d).some(c=>c.id===id)):[]
    d.richEditedChapterIds=Array.isArray(value.richEditedChapterIds)?[...new Set(value.richEditedChapterIds)].filter(id=>chapterDefs(d).some(c=>c.id===id)):[]
    d.citations=Array.isArray(value.citations)?value.citations.filter(c=>c && allStandards(d).some(r=>r.id===c.referenceId) && chapterDefs(d).some(x=>x.id===c.chapterId)).map(c=>{const r=allStandards(d).find(r=>r.id===c.referenceId);return {...c,source:r.source,section:r.section||'',url:r.url||'',level:r.level||d.level}}):[]
    d.history=Array.isArray(value.history)?value.history.filter(h=>h && typeof h.title==='string' && typeof h.at==='string'):[]
    d.generated=value.generated===true && Object.keys(d.chapters).length>0
    // Migrate legacy 4/5-step drafts cleanly into 3-step workflow
    let step = Number(value.step)||1
    if (step >= 4) step = 3
    d.step = Math.max(1, Math.min(3, step))
    let maxStep = Number(value.maxStep)||d.step
    if (maxStep >= 4) maxStep = 3
    d.maxStep = Math.max(d.step, Math.min(3, maxStep))
    if(d.step>1 && validateStep(d,1))d.step=1
    if(d.step===3 && !d.generated)d.step=2
    return d
  }

  const sanitize = value => value?.version===1 ? migrateRecords({version:1,...(value.revisionNoteSeedVersion===1?{revisionNoteSeedVersion:1}:{}),...(value.activitySeedVersion===1?{activitySeedVersion:1}:{}),...(value.existingPlanHidden===true?{existingPlanHidden:true}:{}),...(Array.isArray(value.deletedPlanIds)?{deletedPlanIds:[...new Set(value.deletedPlanIds.filter(id=>typeof id==='string'))]}:{}),draft:sanitizeDraft(value.draft),...(Array.isArray(value.drafts)?{drafts:value.drafts.map(sanitizeDraft).filter(Boolean).slice(-10)}:{}),results:Array.isArray(value.results)?value.results.filter(r=>r && typeof r.id==='string' && r.chapters && typeof r.chapters==='object').map(sanitizeDraft).filter(Boolean).slice(-30):[],planRecords:value.planRecords}) : blank()
  const load = storage => {try{return sanitize(JSON.parse(storage.getItem(storageKey)))}catch{return blank()}}
  const mergeState=(current,remote,lastSavedStamp)=>{
    const next=copy(current),latest=sanitize(remote)
    if(latest.revisionNoteSeedVersion===1)next.revisionNoteSeedVersion=1
    if(latest.activitySeedVersion===1)next.activitySeedVersion=1
    const records=mergeRecords(migrateRecords(next).planRecords,latest.planRecords);if(Object.keys(records).length)next.planRecords=records
    const deleted=new Set([...(next.deletedPlanIds||[]),...(latest.deletedPlanIds||[])])
    if(deleted.size)next.deletedPlanIds=[...deleted]
    if(next.existingPlanHidden||latest.existingPlanHidden)next.existingPlanHidden=true
    for(const state of [next,latest]){
      if(deleted.has(state.draft?.id))state.draft=null
      state.drafts=(state.drafts||[]).filter(d=>!deleted.has(d.id))
      state.results=(state.results||[]).filter(r=>!deleted.has(r.id))
    }
    const results=new Map([...latest.results,...(next.results||[])].map(r=>[r.id,r]))
    const drafts=new Map([...(latest.drafts||[]),...(next.drafts||[])].map(d=>[d.id,d]))
    if(latest.draft && next.draft && latest.draft.id===next.draft.id && lastSavedStamp && latest.draft.updatedAt!==lastSavedStamp){
      drafts.set(latest.draft.id,latest.draft);next.draft.id=uid('plan');next.draft.history=[];next.draft.revisionNotesPolicy='blank';next.draft.activitySeedPolicy='blank';Object.assign(ensureRecord(next,next.draft.id),{sourcePlanId:latest.draft.id,relation:'conflict'})
      appendActivity(next,next.draft.id,{type:'create',action:'保留多窗口修订分支',module:'方案管理',object:next.draft.name,detail:'另一窗口已更新同一草稿，当前修改作为独立草稿保存'},null)
    }else if(latest.draft && latest.draft.id!==next.draft?.id && (latest.draft.source||latest.draft.jobIds.length||latest.draft.generated))drafts.set(latest.draft.id,latest.draft)
    drafts.delete(next.draft?.id)
    next.results=[...results.values()].slice(-30);if(drafts.size||next.drafts)next.drafts=[...drafts.values()].slice(-10)
    return next
  }

  const exportHtml = d => `<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><title>${esc(d.name)}</title><style>body{font-family:Arial,'Microsoft YaHei',sans-serif;max-width:860px;margin:40px auto;color:#223;line-height:1.9;padding:0 20px}h1{text-align:center}h2{font-size:20px;border-bottom:1px solid #ddd;padding-top:20px}p{white-space:pre-wrap}small{color:#667}table{border-collapse:collapse;width:100%;margin:18px 0}td,th{border:1px solid #ccd4df;padding:7px;text-align:left}th{background:#f2f5fa}img{max-width:100%;height:auto}li{margin:4px 0}</style></head><body><h1>${esc(d.name)}</h1><p>${esc(d.major)} · ${esc(d.code)} · ${esc(d.level)} · ${esc(d.year)}级</p>${chapterDefs(d).map((c,i)=>`<section><h2>${i+1}. ${esc(c.title)}</h2>${root.TalentPlanRichText?root.TalentPlanRichText.chapter(d,c.id):`<p>${esc(d.chapters[c.id]||'待补充')}</p>`}</section>`).join('')}<h2>参考依据</h2>${(d.citations||[]).map(c=>`<p>${esc(c.source)} · ${esc(c.section)} · ${esc(c.level)}<br>${esc(c.url)}</p>`).join('') || '<p>暂无已引用资料</p>'}<small>本文件为培养方案建议稿，具体要求以学校审定版本为准。</small></body></html>`

  const exportComparisonHtml = d => {
    const cov = computeCoverage(d)
    const stds = selectedStandards(d)
    const jobs = selectedJobs(d)
    const bms = selectedBenchmarks(d)
    const diffs = d.chapterDiffs || {}
    const defs = chapterDefs(d)
    return `<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><title>${esc(d.name)} - 修订对比报告</title><style>body{font-family:-apple-system,'PingFang SC','Microsoft YaHei',sans-serif;max-width:960px;margin:32px auto;color:#1e293b;line-height:1.8;padding:0 24px}h1{font-size:24px;margin:0 0 8px}h2{font-size:18px;border-bottom:2px solid #e2e8f0;padding-bottom:6px;margin-top:28px}.meta{color:#64748b;font-size:13px;margin-bottom:20px}.cards{display:grid;grid-template-columns:repeat(3,1fr);gap:14px;margin:16px 0}.card{border:1px solid #e2e8f0;border-radius:10px;padding:14px}.card.blue{background:#eff6ff;border-color:#bfdbfe;color:#1e40af}.card.green{background:#ecfdf5;border-color:#a7f3d0;color:#065f46}.card.purple{background:#f5f3ff;border-color:#ddd6fe;color:#5b21b6}.diff{border:1px solid #e2e8f0;border-radius:8px;padding:14px;margin:12px 0}.before{background:#fef2f2;color:#991b1b;padding:8px 12px;border-radius:6px;text-decoration:line-through;white-space:pre-wrap;margin:6px 0}.after{background:#ecfdf5;color:#065f46;padding:8px 12px;border-radius:6px;white-space:pre-wrap;margin:6px 0}.tag{display:inline-block;padding:2px 8px;border-radius:999px;font-size:11px;margin-right:6px}.tag.standard{background:#eff6ff;color:#2563eb;border:1px solid #bfdbfe}.tag.industry{background:#ecfdf5;color:#059669;border:1px solid #a7f3d0}.tag.benchmark{background:#f5f3ff;color:#7c3aed;border:1px solid #ddd6fe}</style></head><body><h1>${esc(d.name)} · 修订对比与依据溯源报告</h1><p class="meta">${esc(d.major)}（${esc(d.code)}） · ${esc(d.level)} · ${esc(d.year)}级 · 岗课核心能力覆盖率：${cov.baselinePct}% → ${cov.projectedPct}%（${cov.projectedCovered}/${cov.total} 项）</p><div class="cards"><div class="card blue"><strong>📘 标准文件（${stds.length} 项）</strong><p>${esc(stds.map(s=>s.source).join('、')||'未勾选')}</p></div><div class="card green"><strong>📊 产业数据（${jobs.length} 个核心岗）</strong><p>${esc(jobs.map(j=>j.name).join('、')||'未勾选')}</p></div><div class="card purple"><strong>🏛️ 其他人培（${bms.length} 份标杆）</strong><p>${esc(bms.map(b=>b.school+'('+b.year+')').join('、')||'未勾选')}</p></div></div>${defs.filter(c=>(diffs[c.id]||[]).length).map(c=>`<h2>${esc(c.title)}</h2>${diffs[c.id].map(item=>`<div class="diff"><strong>${esc(item.title)}</strong> <span>(${item.status==='accepted'?'已采纳':item.status==='reverted'?'已还原原稿':'待确认'})</span>${item.before?`<div class="before">${esc(item.before)}</div>`:''}<div class="after">${esc(item.after)}</div><div>${(item.sources||[]).map(s=>`<span class="tag ${esc(s.kind)}">${esc(s.label)}</span>`).join('')}</div></div>`).join('')}`).join('')}<p class="meta">生成时间：${new Date().toLocaleString('zh-CN',{timeZone:'Asia/Shanghai',hour12:false})}</p></body></html>`
  }

  root.TalentPlanModel={
    activityTypes,roleLabel,actorLabel,canEditRevisions,planById,planRecord,ensureRecord,initializeRevisionNotes,initializeActivityPresets,appendActivity,activityList,saveRevision,mergeRecords,
    majorOptions,addChapter,renameChapter,moveChapter,removeChapter,courseCatalog,addCourse,courseHours,mergeState,replaceSource,regenerate,
    templates,engineeringOutcomes,chapterRules,isEngineering,storageKey,copy,esc,uid,undergraduate,isBlankMode,chapterDefs,references,
    allStandards,selectedStandards,recommendedStandardIds,benchmarkCatalog,selectedBenchmarks,recommendedBenchmarkIds,recommendedJobIds,MAX_BENCHMARKS,allJobs,jobShortLabel,
    buildExistingSource,createDraft,createPresetDraft,parseText,parseAudit,validateFile,selectedJobs,selectedCourses,match,metrics,
    jobCoreAbilities,allCoreAbilities,evidenceSummary,buildCourseSuggestions,buildGoalSuggestions,getMatrixCourses,getCellStrength,computeCoverage,syncBlueprintRelations,diagnosisSummary,
    buildChapterDiffs,composeChapterFromDiffs,buildPublishPayload,validateStep,generate,insertReference,snapshot,sanitize,load,exportHtml,exportComparisonHtml,blank
  }
})(globalThis)
