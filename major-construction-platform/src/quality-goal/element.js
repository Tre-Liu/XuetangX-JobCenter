// Classic script shared by the Vue workspace and the standalone file.
;(function (root) {
  if (!root.customElements || customElements.get('quality-goal-graph')) return

  const model = root.QualityGoalModel
  const practices = {
    R1: '在老旧小区改造调研中，听取居民对出行和无障碍设施的意见，并在方案汇报中说明如何回应这些需求。',
    R2: '在施工巡查记录中标明隐患的位置、依据和整改要求，复查后补齐处理记录。',
    R3: '检测结果与预期不符时，保留原始读数，如实记录异常并向项目负责人说明情况。',
    R4: '在构件验收中逐项核对尺寸与允许偏差，记录实测值，跟踪偏差整改直至复验。',
    R5: '在多专业模型会审中，与结构和设备组确认碰撞位置、修改分工和反馈时间。',
    R6: '遇到新的测量工具时，查阅技术资料并完成对比试测，记录误差和适用条件。',
    R7: '发现监测数据异常时，先复核设备和采样条件，再用复测结果检验自己的判断。',
    R8: '编排现场轮班计划时兼顾休息和劳动强度，在班前交流中主动了解同伴的身体状态。',
    R9: '在建筑立面评议中，从尺度、材料和色彩说明审美判断，并用草图表达修改意见。',
  }
  const escape = value => String(value ?? '').replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[ch])
  const button = (action, label, attributes = '') => '<button type="button" data-qg="'+action+'" '+attributes+'>'+label+'</button>'
  const tool = (action, label, glyph) => button(action,glyph,'title="'+label+'" aria-label="'+label+'"')
  const sizes = [['lite','精简'],['standard','标准'],['detailed','详细']]

  class QualityGoalGraph extends HTMLElement {
    constructor() {
      super()
      this.rows = []
      this.onClick = this.onClick.bind(this)
      this.onChange = this.onChange.bind(this)
      this.onStorage = event => {
        if (this.readOnly && (event.key === null || event.key === this.storageKey || event.key?.startsWith(this.legacyPrefix))) this.load()
      }
    }
    set requirements(value) {
      this.rows = Array.isArray(value) ? value : []
      if (this.isConnected) this.load()
    }
    get readOnly() { return this.dataset.presentation === 'results' }
    connectedCallback() {
      if (Object.hasOwn(this,'requirements')) {
        const rows = this.requirements
        delete this.requirements
        this.rows = rows
      }
      this.addEventListener('click', this.onClick)
      this.addEventListener('change', this.onChange)
      root.addEventListener('storage', this.onStorage)
      this.load()
    }
    disconnectedCallback() {
      this.closeDialog()
      this.removeEventListener('click', this.onClick)
      this.removeEventListener('change', this.onChange)
      root.removeEventListener('storage', this.onStorage)
    }
    load() {
      this.closeDialog()
      this.context = root.KnowledgeDomainContext.build(new URL(location.href))
      this.storageKey = 'quality-goal:v2:'+this.context.scope
      this.legacyPrefix = 'quality-goal:v1:'+this.context.scope+':'
      this.original = this.sourceGoals()
      this.goals = this.original
      this.basis = null
      this.history = []
      this.zoom = null
      this.edit = false
      this.selection = null
      this.notice = ''
      this.saved = null
      try {
        this.saved = localStorage.getItem(this.storageKey)
        if (this.saved !== null) {
          const {goals,basis} = JSON.parse(this.saved)
          this.goals = model.normalize(goals)
          this.basis = basis || null
        }
      } catch { this.notice = '未能读取已保存的素质图谱。' }
      this.render()
    }
    sourceGoals() {
      if (!this.context.ownCatalogue) return []
      const used = new Set()
      return this.rows.flatMap(row => {
        const title = row.text?.match(/^素质要求[：:]\s*(.+)$/)?.[1]
        if (!title) return []
        const quote = Array.isArray(row.children) ? row.children.join('\n') : ''
        const source = '人才培养方案 · 毕业要求 '+row.code
        let edit
        try { edit = JSON.parse(localStorage.getItem(this.legacyPrefix+row.code) || 'null') } catch {}
        const renamed = typeof edit?.title === 'string' && edit.title.trim()
        const hasPractice = typeof edit?.practice === 'string'
        const practice = hasPractice ? edit.practice : practices[row.code]
        const preferredName = renamed || title
        const name = used.has(preferredName) ? preferredName+'（'+row.code+'）' : preferredName
        used.add(name)
        const points = []
        if (quote) points.push({name:'培养要求',description:quote,source})
        if (practice) points.push({name:'实践表现建议',description:practice,source:hasPractice?'教师修订':'教学实践建议'})
        return [{name,description:quote,source:renamed?'目标名称经教师修订 · '+source:source,points}]
      })
    }
    persist(goals, basis = this.basis, record = true) {
      const valid = model.normalize(goals)
      if (localStorage.getItem(this.storageKey) !== this.saved) throw new Error('图谱已在其他页面更新，请刷新后再保存。')
      const next = JSON.stringify({goals:valid,basis})
      try { localStorage.setItem(this.storageKey,next) } catch { throw new Error('浏览器未能保存，请检查可用存储空间后重试。') }
      if (record) {
        this.history.push({goals:this.goals,basis:this.basis})
        if (this.history.length > 60) this.history.shift()
      }
      this.saved = next
      this.goals = valid
      this.basis = basis
    }
    render(focus) {
      const previous = this.querySelector('.qg-scroll')
      const position = previous ? [previous.scrollLeft,previous.scrollTop] : [0,0]
      const count = this.goals.reduce((sum,goal)=>sum+goal.points.length,0)
      const editControls = this.readOnly ? '' : '<div class="qg-author">'+
        (this.goals.length ? '<div class="qg-modes" role="group" aria-label="图谱模式">'+
          button('view','查看','aria-pressed="'+!this.edit+'"')+button('edit','编辑','aria-pressed="'+this.edit+'"')+'</div>' : '')+
        button('import','模板导入')+button('ai','AI 创建','class="qg-primary"')+'</div>'
      this.innerHTML = '<header class="qg-head"><div class="qg-heading"><h2>素质目标图谱</h2><p>'+this.goals.length+
        ' 个素质目标 · '+count+' 个素质点</p></div>'+editControls+'</header>'+
        (this.edit ? '<div class="qg-editbar"><span>编辑中</span>'+button('add-goal','添加素质目标')+
          button('undo','撤销',this.history.length?'':'disabled')+button('view','完成编辑','class="qg-primary"')+'<small role="status"></small></div>' : '')+
        (this.goals.length ? '<div class="qg-work"><section class="qg-scroll" tabindex="0" aria-label="素质目标图谱画布"><div class="qg-paper">'+this.pillars()+
        '</div></section><div class="qg-legend"><span>素质目标</span><span>素质点</span></div><div class="qg-zoom" role="group" aria-label="图谱缩放">'+
        tool('minus','缩小图谱','−')+'<output></output>'+tool('plus','放大图谱','＋')+tool('fit','适应画布','⛶')+'</div>'+
        this.detail()+'</div>' : '<div class="qg-empty"><p>'+escape(this.notice || '暂无素质目标图谱')+'</p>'+
          (this.readOnly ? '' : button('add-goal','手动创建'))+'</div>')
      if (this.goals.length) {
        if (this.zoom===null && this.querySelector('.qg-scroll').clientWidth>=1020) this.scale('fit')
        else {
          this.zoom ??= 1
          this.applyZoom()
        }
        this.bindPan()
        this.querySelector('.qg-scroll').scrollTo(...position)
      }
      if (focus) this.querySelector(focus)?.focus({preventScroll:true})
    }
    pillars() {
      return '<div class="qg-map"><div class="qg-roof"><small>素质培养总目标</small><strong>立德树人</strong><span>'+
        escape(this.context.major)+'</span></div><div class="qg-beam" aria-hidden="true"></div><div class="qg-pillars">'+
        this.goals.map((goal,i)=>{
          const group = 'data-goal="'+i+'"'
          const pressed = point => ' aria-pressed="'+Boolean(this.selection?.goal===i && this.selection.point===point)+'"'
          return '<section class="qg-pillar" aria-label="'+escape(goal.name)+'">'+
            button('goal',escape(goal.name),'class="qg-cap" '+group+pressed(null)+' title="'+escape(goal.name)+'"')+
            '<div class="qg-shaft">'+goal.points.map((point,j)=>button('point',escape(point.name),'class="qg-plaque" '+
              group+' data-point="'+j+'"'+pressed(j)+' title="'+escape(point.name)+'"')).join('')+
            (this.edit ? button('add-point','＋ 添加素质点','class="qg-add-point" '+group) : '')+
            '</div><div class="qg-base" aria-hidden="true"></div></section>'
        }).join('')+'</div><div class="qg-foundation">以社会主义核心价值观为引领</div></div>'
    }
    detail() {
      if (!this.selection) return ''
      const {goal:i,point:j} = this.selection
      const goal = this.goals[i]
      const item = j===null ? goal : goal.points[j]
      return '<aside class="qg-detail" aria-label="素质目标详情"><div class="qg-detail-bar"><strong>'+
        (j===null?'素质目标':'素质点')+'</strong>'+tool('close','关闭目标详情','×')+'</div><div class="qg-detail-body">'+
        '<h3>'+escape(item.name)+'</h3>'+
        (j===null ? '' : button('goal',escape(goal.name),'data-goal="'+i+'" class="qg-parent"'))+
        '<p>'+escape(item.description || '暂无描述')+'</p>'+
        (item.source ? '<p class="qg-source">来源 · '+escape(item.source)+'</p>' : '')+
        (j===null && goal.points.length ? '<div class="qg-detail-points"><h4>包含素质点</h4>'+goal.points.map((point,index)=>
          button('point',escape(point.name),'data-goal="'+i+'" data-point="'+index+'"')).join('')+'</div>' : '')+
        '</div></aside>'
    }
    applyZoom() {
      this.querySelector('.qg-map').style.zoom = this.zoom
      this.querySelector('.qg-zoom output').textContent = Math.round(this.zoom*100)+'%'
      this.querySelector('[data-qg=minus]').disabled = this.zoom <= .45
      this.querySelector('[data-qg=plus]').disabled = this.zoom >= 1.6
    }
    scale(action) {
      const area = this.querySelector('.qg-scroll')
      const map = this.querySelector('.qg-map')
      if (action === 'fit') {
        this.zoom = Math.max(.45,Math.min(1,(area.clientWidth-36)/map.offsetWidth,(area.clientHeight-36)/map.offsetHeight))
      } else {
        this.zoom = Math.max(.45,Math.min(1.6,Math.round(this.zoom*100+(action==='plus'?10:-10))/100))
      }
      this.applyZoom()
      if (action === 'fit') area.scrollTo(0,0)
    }
    bindPan() {
      const area = this.querySelector('.qg-scroll')
      let drag
      area.onpointerdown = event => {
        if (event.button !== 0 || event.pointerType !== 'mouse' || event.target.closest('button')) return
        drag = {x:event.clientX,y:event.clientY,left:area.scrollLeft,top:area.scrollTop,scale:area.getBoundingClientRect().width/area.offsetWidth}
        area.setPointerCapture(event.pointerId)
        area.classList.add('qg-panning')
        event.preventDefault()
      }
      area.onpointermove = event => {
        if (drag) area.scrollTo(drag.left+(drag.x-event.clientX)/drag.scale,drag.top+(drag.y-event.clientY)/drag.scale)
      }
      area.onlostpointercapture = () => { drag = null; area.classList.remove('qg-panning') }
      area.onkeydown = event => {
        if (event.key === 'Escape') this.querySelector('[data-qg=close]')?.click()
      }
      const detail = this.querySelector('.qg-detail')
      if (detail) detail.onkeydown = event => {
        if (event.key === 'Escape') detail.querySelector('[data-qg=close]').click()
      }
    }
    dialog(title, body, controls) {
      this.closeDialog()
      const dialog = document.createElement('dialog')
      dialog.className = 'qg-dialog'
      dialog.setAttribute('aria-label',title)
      dialog.innerHTML = '<header><h3>'+escape(title)+'</h3>'+tool('cancel','关闭窗口','×')+
        '</header><div class="qg-fields">'+body+'</div><footer><p role="alert"></p><div>'+controls+'</div></footer>'
      this.append(dialog)
      dialog.addEventListener('cancel',event=>{event.preventDefault();this.closeDialog()})
      dialog.showModal()
      return dialog
    }
    closeDialog() {
      this.job?.abort()
      this.job = null
      this.draft = null
      const dialog = this.querySelector('dialog')
      dialog?.close()
      dialog?.remove()
    }
    message(text) {
      const status = this.querySelector('.qg-dialog [role="alert"], .qg-editbar [role="status"]')
      if (status) status.textContent = text
    }
    openEditor(i = null, j = null, add = false) {
      const point = j !== null
      const goal = this.goals[i]
      const item = add ? null : point ? goal.points[j] : goal
      const label = point ? '素质点' : '素质目标'
      const dialog = this.dialog((add?'添加':'编辑')+label,
        (point ? '<p>所属素质目标 · '+escape(goal.name)+'</p>' : '')+
        '<label>名称<input name="name" maxlength="120" required value="'+escape(item?.name)+'"></label>'+
        '<label>描述<textarea name="description" maxlength="3000" rows="5">'+escape(item?.description)+'</textarea></label>'+
        '<label>来源<input name="source" maxlength="300" value="'+escape(item?.source)+'" placeholder="例如，人才培养方案对应指标"></label>',
        (add?'':button('delete','删除','class="qg-danger"'))+button('cancel','取消')+button('save','保存','class="qg-primary"'))
      this.draft = {i,j,add}
      dialog.querySelector('[name=name]').focus()
      dialog.querySelector('[name=name]').onkeydown = event => {
        if (event.key === 'Enter') dialog.querySelector('[data-qg=save]').click()
      }
    }
    saveEdit(remove = false) {
      const {i,j,add} = this.draft
      const goals = structuredClone(this.goals)
      const items = j===null ? goals : goals[i].points
      const index = j ?? i
      if (remove) items.splice(index,1)
      else {
        const read = name => this.querySelector('.qg-dialog [name="'+name+'"]').value.trim()
        const item = {name:read('name'),description:read('description'),source:read('source')}
        const prior = items[index]
        if (prior && item.source === prior.source && item.source.includes('人才培养方案') &&
            (item.name !== prior.name || item.description !== prior.description) && !item.source.startsWith('教师修订')) {
          item.source = '教师修订 · 原依据 '+item.source
        }
        if (j===null) item.points = add ? [] : prior.points
        if (add) items.push(item)
        else items[index] = item
      }
      this.persist(goals)
      const goalIndex = i ?? goals.length-1
      this.closeDialog()
      this.edit = true
      this.selection = null
      this.render(remove ? '.qg-editbar [data-qg=add-goal]' : j===null ?
        '.qg-cap[data-goal="'+goalIndex+'"]' : '.qg-plaque[data-goal="'+i+'"][data-point="'+j+'"]')
    }
    openAuthor(kind) {
      const ai = kind === 'ai', local = location.protocol === 'file:'
      const sourceList = this.sourceList()
      let body
      if (ai) {
        body = '<p>根据当前专业的材料编制素质目标和素质点。生成后可预览和编辑。</p>'+
          (local ? '<p>联网生成可在平台服务页面使用。当前可按已有培养要求整理。</p>' :
          '<fieldset><legend>编制依据</legend>'+sourceList.map(({id,label})=>
            '<label class="qg-check"><input type="checkbox" name="sources" value="'+id+'" checked>'+label+'</label>').join('')+
          '<label>补充资料 <small>最多 5 份，每份 10 MB</small><input type="file" name="materials" multiple accept=".txt,.md,.pdf,.docx,.pptx,.xlsx,.xls"></label>'+
          '<p>联网生成时，所选资料和补充文件的正文摘录将送至生成服务。</p></fieldset>'+
          '<label>编制规模<select name="scale">'+sizes.map(([value,label])=>'<option value="'+value+'" '+(value==='standard'?'selected':'')+'>'+label+'</option>').join('')+
          '</select></label><label>编制重点<textarea name="focus" maxlength="3000" rows="3"></textarea></label>')
      } else {
        body = '<p>请在“素质目标”和“素质点”工作表分别填写目标及其下属内容。</p><div class="qg-tools">'+
          button('template','下载 Excel 模板')+(this.goals.length?button('export','导出当前图谱'):'')+
          '</div><label>选择素质图谱文件<input type="file" name="workbook" accept=".xlsx,.xls"></label>'
      }
      this.dialog(ai?'AI 创建素质图谱':'模板导入素质图谱',body+'<div class="qg-preview"></div>',
        button('cancel','取消')+(ai && !local?button('generate','生成草稿','class="qg-primary"'):'')+
        (ai && this.original.length?button('local','按已有培养要求整理'):''))
      this.draft = {kind}
    }
    sourceList() {
      const {courses,plan} = this.context
      return [
        {id:'requirements',label:'素质要求',value:this.original.map(goal=>goal.name+'：'+goal.description).join('\n')},
        {id:'plan',label:'培养方案',value:plan?.text},
        {id:'courses',label:'课程体系',value:courses.map(course=>course.name).join('、')},
        {id:'jobs',label:'岗位能力资料',value:this.context.ownCatalogue ?
          (root.TalentPlanData?.jobs || []).flatMap(job=>job.abilities.map(item=>item.name)).join('、') : ''},
      ].filter(item=>item.value)
    }
    preview(goals) {
      this.draft.goals = goals
      this.querySelectorAll('[name=sources], [name=materials], [name=scale], [name=focus]').forEach(field=>field.disabled=true)
      const count = goals.reduce((sum,goal)=>sum+goal.points.length,0)
      this.querySelector('.qg-preview').innerHTML = '<b>'+goals.length+' 个素质目标 · '+count+' 个素质点</b>'+
        goals.map(goal=>'<details><summary>'+escape(goal.name)+'</summary><p>'+escape(goal.description)+'</p><ul>'+
          goal.points.map(point=>'<li>'+escape(point.name)+(point.description?' · '+escape(point.description):'')+'</li>').join('')+'</ul></details>').join('')
      this.querySelector('.qg-dialog footer div').innerHTML = button('cancel','取消')+
        (this.goals.length ? button('replace','替换当前图谱','class="qg-danger"')+
          button('merge',this.draft.kind==='ai'?'仅添加新目标和素质点':'合并到当前图谱','class="qg-primary"') :
          button('apply','创建图谱','class="qg-primary"'))
      this.message('')
    }
    async generate(target) {
      if (this.job) return
      const draft = this.draft, controller = new AbortController()
      this.job = controller
      const dialog = this.querySelector('dialog')
      const {major} = this.context
      target.disabled = true
      target.textContent = '正在生成…'
      this.message('')
      try {
        const enabled = new Set([...dialog.querySelectorAll('[name=sources]:checked')].map(input=>input.value))
        const sources = this.sourceList().filter(item=>enabled.has(item.id)).map(item=>({name:item.label,text:item.value.slice(0,6000)}))
        const attachments = await root.AbilityDimensionModel.readMaterials(dialog.querySelector('[name=materials]').files)
        if (this.draft !== draft) return
        sources.push(...attachments)
        if (!sources.length) throw new Error('请选择编制依据或添加补充资料。')
        const scale = dialog.querySelector('[name=scale]').value
        const focus = dialog.querySelector('[name=focus]').value.trim()
        const response = await fetch('/api/quality-goal',{method:'POST',headers:{'content-type':'application/json'},signal:controller.signal,
          body:JSON.stringify({major,sources,scale,focus})})
        if (!response.ok) throw new Error(response.status===503?'当前服务未配置生成模型。':'AI 服务暂未能生成草稿，请重试。')
        const data = await response.json()
        if (this.draft !== draft) return
        if (data.major!==major) throw new Error('返回的专业与当前专业不一致。')
        draft.basis = {source:'AI 编制建议 · 待审核',model:data.model,materials:sources.map(item=>item.name),scale,focus}
        this.preview(model.normalize(data.goals))
      } catch (error) {
        if (this.draft === draft) this.message(error.message)
      } finally {
        if (this.job === controller) this.job = null
        target.disabled = false
        target.textContent = '生成草稿'
      }
    }
    async onChange(event) {
      if (event.target.name !== 'workbook' || this.readOnly) return
      const file = event.target.files[0], draft = this.draft
      if (!file || !draft) return
      const token = Symbol()
      draft.token = token
      this.querySelector('.qg-preview').replaceChildren()
      this.querySelector('.qg-dialog footer div').innerHTML = button('cancel','取消')
      this.message('')
      try {
        if (!/\.xlsx?$/i.test(file.name) || file.size>4*1024*1024) throw new Error('请选择 4 MB 以内的 Excel 工作簿。')
        if (!root.XLSX) throw new Error('Excel 组件未加载，请刷新后重试。')
        const bytes = await file.arrayBuffer()
        if (this.draft!==draft || draft.token!==token) return
        draft.basis = {source:'模板导入',materials:[file.name]}
        this.preview(model.fromWorkbook(root.XLSX.read(bytes,{type:'array'}),root.XLSX))
      } catch (error) { if (this.draft===draft && draft.token===token) this.message(error.message) }
    }
    onClick(event) {
      const target = event.target.closest('button[data-qg]')
      if (!target || !this.contains(target)) return
      const action = target.dataset.qg
      const i = Number(target.dataset.goal), j = action==='point'?Number(target.dataset.point):null
      if (action==='goal' || action==='point') {
        if (this.edit) return this.openEditor(i,j)
        this.selection = {goal:i,point:j}
        this.render('.qg-detail [data-qg=close]')
        return
      }
      if (action==='close') {
        const {goal,point} = this.selection
        this.selection = null
        this.render(point===null?'.qg-cap[data-goal="'+goal+'"]':'.qg-plaque[data-goal="'+goal+'"][data-point="'+point+'"]')
        return
      }
      if (['plus','minus','fit'].includes(action)) return this.scale(action)
      if (this.readOnly) return
      try {
        switch (action) {
          case 'edit': case 'view':
            this.edit = action==='edit'; this.selection = null; this.render('.qg-modes [aria-pressed=true]')
            return
          case 'add-goal': return this.openEditor(null,null,true)
          case 'add-point': return this.openEditor(i,this.goals[i].points.length,true)
          case 'save': return this.saveEdit()
          case 'delete': {
            const draft = this.draft
            const label = draft.j===null?'素质目标及其下属素质点':'素质点'
            this.dialog('删除'+label,'<p>确认删除当前'+label+'？</p>',button('cancel','取消')+button('confirm-delete','确认删除','class="qg-danger"'))
            this.draft = draft
            return
          }
          case 'confirm-delete': return this.saveEdit(true)
          case 'undo': {
            const previous = this.history.at(-1)
            if (!previous) return
            this.persist(previous.goals,previous.basis,false); this.history.pop(); this.selection = null
            return this.render(this.history.length?'.qg-editbar [data-qg=undo]':'.qg-editbar [data-qg=add-goal]')
          }
          case 'cancel': return this.closeDialog()
          case 'ai': case 'import': return this.openAuthor(action)
          case 'generate': return void this.generate(target)
          case 'local':
            this.draft.basis = {source:'培养方案 · 毕业要求'}
            return this.preview(this.original)
          case 'export': case 'template': {
            const x = root.XLSX
            if (!x) throw new Error('Excel 组件未加载，请刷新后重试。')
            const exporting = action==='export'
            return x.writeFile(model.workbook(x,exporting?this.goals:[]),exporting?'素质目标图谱.xlsx':'素质目标图谱导入模板.xlsx')
          }
          case 'replace': {
            const draft = this.draft
            this.dialog('替换素质目标图谱','<p>确认以预览内容替换当前图谱？</p>',button('cancel','取消')+button('apply','确认替换','class="qg-danger"'))
            this.draft = draft
            return
          }
          case 'merge': case 'apply': {
            const {goals,kind,basis} = this.draft
            const merge = action==='merge'
            this.persist(merge?model.merge(this.goals,goals,kind==='ai'):goals,
              {...basis,updatedAt:new Date().toISOString(),...(merge && this.basis?{previous:this.basis.source}:{})})
            this.closeDialog()
            this.selection = null
            this.render()
          }
        }
      } catch (error) { this.message(error.message) }
    }
  }
  customElements.define('quality-goal-graph',QualityGoalGraph)
})(globalThis)
