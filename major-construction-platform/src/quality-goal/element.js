// Classic script shared by the Vue workspace and the standalone file.
;(function (root) {
  if (!root.customElements || customElements.get('quality-goal-graph')) return

  const model = root.QualityGoalModel
  const escape = value => String(value ?? '').replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[ch])
  const button = (action, label, attributes = '') => '<button type="button" data-qg="'+action+'" '+attributes+'>'+label+'</button>'
  const tool = (action, label, glyph) => button(action,glyph,'title="'+label+'" aria-label="'+label+'"')
  const sizes = [['lite','精简'],['standard','标准'],['detailed','详细']]

  const pathParts = path => path === null ? [] : String(path).split('.').map(Number)
  const nodeAt = (goal,path) => pathParts(path).reduce((node,index,depth)=>(depth ? node.children : node.points)[index],goal)
  const nextPath = (parent,index) => parent===null ? String(index) : parent+'.'+index
  const address = (i,path) => 'data-goal="'+i+'"'+(path===null ? '' : ' data-point="'+path+'"')
  const parentPath = path => pathParts(path).slice(0,-1).join('.') || null
  const focusNode = (i,path) => '.qg-map [data-qg="'+(path===null?'goal':'point')+'"][data-goal="'+i+'"]'+(path===null?'':'[data-point="'+path+'"]')
  const modes = (label,body) => '<div class="qg-modes" role="group" aria-label="'+label+'">'+body+'</div>'
  const themeKey = 'quality-goal:theme'
  function themePreference() {
    try { return localStorage.getItem(themeKey) === 'dark' ? 'dark' : 'light' } catch { return 'light' }
  }

  class QualityGoalGraph extends HTMLElement {
    constructor() {
      super()
      this.rows = []
      this.explicitContext = null
      this.onClick = this.onClick.bind(this)
      this.onChange = this.onChange.bind(this)
      this.onKey = event => {
        if (event.key!=='Escape' || event.defaultPrevented || document.querySelector('dialog[open]')) return
        if (!this.contains(document.activeElement) && document.activeElement!==document.body) return
        if (this.offsetWidth && this.dismiss(true)) event.preventDefault()
      }
      this.onStorage = event => {
        if (this.readOnly && (event.key === null || event.key === this.storageKey || event.key?.startsWith(this.legacyPrefix))) this.load()
      }
    }
    get context() {
      return this._context || this.explicitContext
    }
    set context(value) {
      this.explicitContext = value || null
      if (this.isConnected) this.load()
    }
    set requirements(value) {
      this.rows = Array.isArray(value) ? value : []
      if (this.isConnected) this.load()
    }
    get readOnly() { return this.dataset.presentation === 'results' }
    connectedCallback() {
      if (Object.hasOwn(this,'context')) {
        const ctx = this.context
        delete this.context
        this.explicitContext = ctx || null
      }
      if (Object.hasOwn(this,'requirements')) {
        const rows = this.requirements
        delete this.requirements
        this.rows = rows
      }
      this.addEventListener('click', this.onClick)
      this.addEventListener('change', this.onChange)
      root.addEventListener('storage', this.onStorage)
      root.addEventListener('keydown', this.onKey)
      if (!this.readOnly) {
        if (root.MajorGraphPresentation) this.stopTheme = root.MajorGraphPresentation.listen((value,systemDark) => {
          const dark = value === 'dark' || value === 'auto' && systemDark
          this.dataset.theme = dark ? 'dark' : 'light'
          const button = this.querySelector('[data-qg=theme]')
          if (button) {
            button.textContent = dark ? '☀' : '◐'
            button.title = dark ? '切换浅色主题' : '切换深色主题'
            button.setAttribute('aria-label',button.title)
          }
        })
        else this.dataset.theme = themePreference()
      }
      this.load()
      this.resizer = new ResizeObserver(()=>{
        if (this.autoFit && this.querySelector('.qg-map')) this.scale(this.fitAll?'fit':'layout')
      })
      this.resizer.observe(this)
    }
    disconnectedCallback() {
      this.resizer?.disconnect()
      this.closeDialog()
      this.removeEventListener('click', this.onClick)
      this.removeEventListener('change', this.onChange)
      root.removeEventListener('storage', this.onStorage)
      root.removeEventListener('keydown', this.onKey)
      this.stopTheme?.()
    }
    load() {
      this.closeDialog()
      this._context = this.explicitContext || root.KnowledgeDomainContext.build(new URL(location.href))
      this.storageKey = 'quality-goal:v2:'+this._context.scope
      this.legacyPrefix = 'quality-goal:v1:'+this._context.scope+':'
      this.original = this.sourceGoals()
      this.goals = this.original
      this.basis = null
      this.history = []
      this.zoom = 1
      this.autoFit = true
      this.fitAll = false
      this.layout = 'pillars'
      this.displayKey = null
      this.depth = model.maxDepth
      this.branch = null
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
      const isBio = String(this._context?.major || '').trim().replace(/专业$/, '') === '生物制造'
      const activeRows = (isBio && typeof root.QualityGoalBioRequirements === 'function' && !this.hasAttribute('embed-scroll'))
        ? root.QualityGoalBioRequirements()
        : (this.rows.length ? this.rows : (isBio && root.FutureLearningCenterData?.qualityRequirementItems ? root.FutureLearningCenterData.qualityRequirementItems : []))
      const hasInlinePoints = activeRows.some(row => Array.isArray(row?.points) && row.points.length)
      if (!this._context?.ownCatalogue && !hasInlinePoints) return []
      const used = new Set()
      return activeRows.flatMap(row => {
        const title = row.text?.match(/^素质要求[：:]\s*(.+)$/)?.[1]
        if (!title) return []
        const quote = Array.isArray(row.children) ? row.children.join('\n') : ''
        const source = (isBio ? '《生物制造专业人才培养方案》 · 素质目标 ' : '人才培养方案 · 毕业要求 ') + row.code
        let edit
        try { edit = JSON.parse(localStorage.getItem(this.legacyPrefix+row.code) || 'null') } catch {}
        const renamed = typeof edit?.title === 'string' && edit.title.trim()
        const hasPractice = typeof edit?.practice === 'string'
        const preferredName = renamed || title
        const name = used.has(preferredName) ? preferredName+'（'+row.code+'）' : preferredName
        used.add(name)
        let points
        if (Array.isArray(row.points) && row.points.length) {
          points = structuredClone(row.points)
          const defaultPointSource = isBio
            ? '教学实践建议 · 依据《生物制造专业人才培养方案》毕业要求 ' + row.code + ' 拆解，待教师审核'
            : '教学实践建议 · 依据毕业要求 ' + row.code + ' 拆解，待教师审核'
          model.visit(points, point => {
            if (!point.source) point.source = defaultPointSource
          })
        } else {
          points = root.QualityGoalPractices(row.code)
        }
        if (hasPractice && edit.practice) points.push({name:'实践表现建议',description:edit.practice,source:'教师修订'})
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
      const displayKey = [this.layout,this.depth,this.branch?.goal,this.branch?.point].join(':')
      const position = previous && this.displayKey===displayKey ? [previous.scrollLeft,previous.scrollTop] : [0,0]
      this.displayKey = displayKey
      const {count,depth} = model.stats(this.goals)
      const editControls = this.readOnly ? '' : '<div class="qg-author">'+
        (this.goals.length || this.edit ? modes('图谱模式',
          button('view','查看','aria-pressed="'+!this.edit+'"')+button('edit','编辑','aria-pressed="'+this.edit+'"')) : '')+
        button('import','模板导入')+button('ai','AI 创建','class="qg-primary"')+
        tool('theme',this.dataset.theme==='dark'?'切换浅色主题':'切换深色主题',this.dataset.theme==='dark'?'☀':'◐')+'</div>'
      const levelControls = this.layout==='levels' && depth ? '<div class="qg-levels" role="group" aria-label="显示层级"><span>显示到</span>'+
        Array.from({length:depth},(_,i)=>button('level',i+1,'data-depth="'+(i+1)+'" aria-label="显示到第 '+(i+1)+' 级" aria-pressed="'+(Math.min(this.depth,depth)===i+1)+'"')).join('')+'<span>级</span></div>' : ''
      const views = this.goals.length ? '<div class="qg-viewbar">'+modes('图谱视图',
        button('pillars','四梁八柱','aria-pressed="'+(this.layout==='pillars')+'"')+
        button('levels','全部层级','aria-pressed="'+(this.layout==='levels')+'"'))+levelControls+
        (this.branch ? button('back','返回总览') : '')+'</div>' : ''
      const editing = this.edit ? '<div class="qg-editbar"><span>编辑中</span>'+button('add-goal','添加素质目标')+
        button('undo','撤销',this.history.length?'':'disabled')+button('view','完成编辑','class="qg-primary"')+
        '<small role="status"></small></div>' : ''
      this.innerHTML = '<header class="qg-head"><div class="qg-heading"><h2>素质目标图谱</h2><p>'+this.goals.length+
        ' 个素质目标 · '+count+' 个素质点</p></div>'+editControls+'</header>'+views+editing+
        (this.notice?'<p class="qg-notice" role="status">'+escape(this.notice)+'</p>':'')+
        (this.goals.length ? '<div class="qg-work"><section class="qg-scroll" tabindex="0" aria-label="素质目标图谱画布"><div class="qg-paper">'+
          (this.branch?this.branchMap():this.pillars())+'</div></section><div class="qg-zoom" role="group" aria-label="图谱缩放">'+
          tool('minus','缩小图谱','−')+'<output></output>'+tool('plus','放大图谱','＋')+tool('fit','适应画布','⛶')+'</div>'+this.detail()+'</div>'
          : '<div class="qg-empty"><p>暂无素质目标图谱</p>'+(this.readOnly?'':button('add-goal','手动创建'))+'</div>')
      if (this.goals.length) {
        if (this.autoFit) this.scale(this.fitAll?'fit':'layout')
        else this.applyZoom()
        this.bindPan()
        this.querySelector('.qg-scroll').scrollTo(...position)
        root.MajorGraphPresentation?.enter(this,this.querySelector('.qg-map'),this.context.scope,this.layout)
      }
      if (focus) this.querySelector(focus)?.focus({preventScroll:true})
    }
    pointButton(point,i,path,extra = '',count = 0) {
      const selected = this.selection?.goal===i && this.selection.point===path
      const badge = count ? '<small class="qg-count" aria-label="'+count+' 个下级素质点">+'+count+'</small>' : ''
      return button('point','<span>'+escape(point.name)+'</span>'+badge,'class="qg-plaque '+extra+'" '+address(i,path)+
        ' title="'+escape(point.name)+'" aria-pressed="'+selected+'"')
    }
    pillars() {
      const all = this.layout==='levels' && this.depth>1
      const plaque = (point,i,path,depth) => {
        const children = point.children || []
        const visible = all && depth<this.depth && children.length
        const count = !visible && children.length ? model.stats([{points:children}]).count : 0
        return '<li>'+this.pointButton(point,i,path,depth===1?'':'qg-nested',count)+
          (visible ? '<ul>'+children.map((child,index)=>plaque(child,i,nextPath(path,index),depth+1)).join('')+'</ul>' : '')+'</li>'
      }
      return '<div class="qg-map qg-architecture'+(all?' qg-expanded':'')+'"><div class="qg-finial" aria-hidden="true">★</div>'+
        button('hub','<strong>立德树人</strong><span>'+escape(this.getAttribute('major-name') || this.context.major)+' · 素质目标体系</span>','class="qg-roof" aria-label="查看素质培养总目标"')+
        '<div class="qg-beam" aria-hidden="true"></div><div class="qg-pillars">'+this.goals.map((goal,i)=>
          '<section class="qg-pillar" aria-label="'+escape(goal.name)+'">'+button('goal',escape(goal.name),'class="qg-cap" '+address(i,null)+
          ' title="'+escape(goal.name)+'" aria-pressed="'+Boolean(this.selection?.goal===i && this.selection.point===null)+'"')+
          '<div class="qg-shaft"><ul class="qg-cards">'+goal.points.map((point,j)=>plaque(point,i,String(j),1)).join('')+'</ul>'+
          (this.edit?button('add-point','＋ 添加素质点','class="qg-add-point" '+address(i,null)):'')+
          '</div><div class="qg-base" aria-hidden="true"></div></section>').join('')+
        '</div><div class="qg-foundation">以社会主义核心价值观为引领</div></div>'
    }
    branchMap() {
      const {goal:i,point:path} = this.branch
      const goal = this.goals[i], rootNode = nodeAt(goal,path)
      const branch = (point,key) => '<li>'+this.pointButton(point,i,key,'qg-branch-node')+
        (point.children?.length ? '<ul>'+point.children.map((child,index)=>branch(child,nextPath(key,index))).join('')+'</ul>' : '')+'</li>'
      return '<div class="qg-map qg-branch"><header><p>'+escape(goal.name)+'</p><h3>'+escape(rootNode.name)+'</h3>'+
        '<p>'+escape(rootNode.description)+'</p></header><ul class="qg-tree">'+branch(rootNode,path)+'</ul></div>'
    }
    detail() {
      if (!this.selection) return ''
      const {goal:i,point:path} = this.selection
      const hub = i===null, goal = this.goals[i]
      const item = hub ? {name:'立德树人',description:'以社会主义核心价值观为引领',points:this.goals} : nodeAt(goal,path)
      const parts = pathParts(path), children = item.points || item.children || []
      const label = hub?'素质培养总目标':parts.length?'第 '+parts.length+' 级素质点':'素质目标'
      const crumbs = parts.length ? '<nav class="qg-crumbs" aria-label="上级路径">'+button('inspect',escape(goal.name),address(i,null))+
        parts.slice(0,-1).map((_,idx)=>{
          const key = parts.slice(0,idx+1).join('.')
          return '<span>›</span>'+button('inspect',escape(nodeAt(goal,key).name),address(i,key))
        }).join('')+'</nav>' : ''
      let reveal = ''
      if (parts.length && children.length) {
        if (this.layout==='levels' && this.depth<=parts.length) {
          reveal=button('reveal-level','展开至第 '+(parts.length+1)+' 级',address(i,path))
        } else if (this.layout==='pillars' && !this.branch) {
          reveal=button('reveal-branch','展开分支',address(i,path))
        }
      }
      return '<aside class="qg-detail" aria-label="素质目标详情"><div class="qg-detail-bar"><strong>'+
        label+'</strong>'+tool('close','关闭目标详情','×')+'</div><div class="qg-detail-body">'+crumbs+
        '<h3>'+escape(item.name)+'</h3><p>'+escape(item.description || '暂无描述')+'</p>'+
        (item.source?'<p class="qg-source">来源 · '+escape(item.source)+'</p>':'')+
        (children.length ? '<div class="qg-detail-points"><h4>'+(hub?'素质目标':'直属素质点')+' · '+children.length+'</h4>'+
          children.map((child,index)=>button('inspect',escape(child.name),hub?address(index,null):address(i,nextPath(path,index)))).join('')+'</div>' : '')+
        '</div>'+((reveal || (!this.readOnly && !hub))?'<footer>'+reveal+
           (!this.readOnly && !hub?button('edit-node','编辑'+(path===null?'目标':'素质点'),address(i,path)):'')+'</footer>':'')+'</aside>'
    }
    applyZoom() {
      this.querySelector('.qg-map').style.zoom = this.zoom
      this.querySelector('.qg-zoom output').textContent = Math.round(this.zoom*100)+'%'
      this.querySelector('[data-qg=minus]').disabled = this.zoom <= .1
      this.querySelector('[data-qg=plus]').disabled = this.zoom >= 2.5
    }
    scale(action,anchor) {
      const area = this.querySelector('.qg-scroll'), map = this.querySelector('.qg-map')
      const prior = this.zoom, left = area.scrollLeft, top = area.scrollTop
      const fitting = action==='fit' || action==='layout'
      if (fitting) {
        const width = (area.clientWidth-52)/map.offsetWidth, height = (area.clientHeight-64)/map.offsetHeight
        this.fitAll = action==='fit'
        const detailed = this.layout==='levels' && this.depth>1
        this.zoom = this.fitAll ? Math.max(.1,Math.min(1,width,height)) :
          Math.max(.68,Math.min(1,width,detailed ? 1 : height))
        this.autoFit = true
      } else {
        this.zoom = Math.max(.1,Math.min(2.5,prior*(action==='plus'?1.2:1/1.2)))
        this.autoFit = false
      }
      this.applyZoom()
      if (fitting) area.scrollTo(0,0)
      else {
        const [x,y] = anchor || [area.clientWidth/2,area.clientHeight/2]
        area.scrollTo((left+x)*this.zoom/prior-x,(top+y)*this.zoom/prior-y)
      }
    }
    bindPan() {
      const area = this.querySelector('.qg-scroll')
      let drag
      area.addEventListener('wheel',event=>{
        if (this.layout==='levels' && this.depth>1 && !event.ctrlKey && !event.metaKey) return
        if (this.hasAttribute('embed-scroll') && !event.ctrlKey && !event.metaKey) return
        event.preventDefault()
        const rect = area.getBoundingClientRect()
        this.scale(event.deltaY<0?'plus':'minus',[(event.clientX-rect.left)*area.clientWidth/rect.width,(event.clientY-rect.top)*area.clientHeight/rect.height])
      },{passive:false})
      area.onpointerdown = event => {
        this.wasDrag=false
        if (event.button !== 0 || event.pointerType !== 'mouse' || event.target.closest('button')) return
        drag = {x:event.clientX,y:event.clientY,left:area.scrollLeft,top:area.scrollTop,scale:area.getBoundingClientRect().width/area.offsetWidth}
        area.setPointerCapture(event.pointerId)
        area.classList.add('qg-panning')
        event.preventDefault()
      }
      area.onpointermove = event => {
        if (!drag) return
        if (Math.hypot(event.clientX-drag.x,event.clientY-drag.y)>4) this.wasDrag=true
        if (this.wasDrag) area.scrollTo(drag.left+(drag.x-event.clientX)/drag.scale,drag.top+(drag.y-event.clientY)/drag.scale)
      }
      area.onlostpointercapture = () => { drag = null; area.classList.remove('qg-panning') }
    }
    inspectNode(goalIndex, pointPath = null) {
      if (!this.goals.length) return false
      if (goalIndex === null) {
        this.branch = null
        this.selection = {goal:null,point:null}
        this.render('.qg-detail [data-qg=close]')
        return true
      }
      const i = Number(goalIndex)
      if (!Number.isInteger(i) || !this.goals[i]) return false
      const path = pointPath === null || pointPath === undefined || pointPath === '' ? null : String(pointPath)
      if (path !== null && !nodeAt(this.goals[i], path)) return false
      if (path === null) {
        this.branch = null
      } else if (this.layout === 'levels') {
        this.depth = Math.max(this.depth, pathParts(path).length)
      } else {
        const top = path.split('.')[0]
        const topNode = nodeAt(this.goals[i], top)
        this.branch = pathParts(path).length > 1 || topNode?.children?.length ? {goal:i,point:top} : null
      }
      this.autoFit = true
      this.fitAll = false
      this.selection = {goal:i,point:path}
      this.render('.qg-detail [data-qg=close]')
      return true
    }
    dismiss(exitEdit = false) {
      if (this.selection) {
        const {goal,point} = this.selection
        this.selection=null
        this.render(goal===null?'.qg-roof':focusNode(goal,point))
        if (!this.contains(document.activeElement)) this.querySelector('.qg-scroll')?.focus({preventScroll:true})
      } else if (this.branch) {
        const {goal,point}=this.branch
        this.branch=null
        this.autoFit=true
        this.fitAll=false
        this.render(focusNode(goal,point))
      } else if (this.edit && exitEdit) {
        this.edit=false
        this.render('.qg-author [data-qg=view]')
      } else return false
      return true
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
    openEditor(i = null,path = null,add = false) {
      const goal = this.goals[i], point = path!==null
      const item = add?null:nodeAt(goal,path)
      const level = pathParts(path).length
      const label = point?'第 '+level+' 级素质点':'素质目标'
      const upstream = point?nodeAt(goal,parentPath(path)):null
      const dialog = this.dialog((add?'添加':'编辑')+label,
        (upstream?'<p>上级 · '+escape(upstream.name)+'</p>':'')+
        '<label>名称<input name="name" maxlength="120" required value="'+escape(item?.name)+'"></label>'+
        '<label>描述<textarea name="description" maxlength="3000" rows="4">'+escape(item?.description)+'</textarea></label>'+
        '<label>来源<input name="source" maxlength="300" value="'+escape(item?.source??'教师编制')+'"></label>',
        (add?'':button('delete','删除','class="qg-danger"'))+
        (!add && level<model.maxDepth ? button('save-add','保存并添加下级') : '')+
        button('cancel','取消')+button('save','保存','class="qg-primary"'))
      this.draft = {i,path,add}
      dialog.querySelector('[name=name]').focus()
      dialog.querySelector('[name=name]').onkeydown = event => {
        if (event.key === 'Enter') dialog.querySelector('[data-qg=save]').click()
      }
    }
    saveEdit(remove = false,addChild = false) {
      const {i,path,add} = this.draft, goals = structuredClone(this.goals)
      const parent = path===null?null:nodeAt(goals[i],parentPath(path))
      const items = !parent?goals:parent.points || (parent.children ||= [])
      const index = path===null ? i : pathParts(path).at(-1)
      const prior = items[index]
      if (remove) items.splice(index,1)
      else {
        const read = name => this.querySelector('.qg-dialog [name="'+name+'"]').value.trim()
        const item = {...prior,name:read('name'),description:read('description'),source:read('source')}
        if (prior && item.source===prior.source && item.source && !item.source.startsWith('教师') &&
            (item.name!==prior.name || item.description!==prior.description)) item.source='教师修订 · 原依据 '+item.source
        if (path===null && add) item.points=[]
        if (add) items.push(item)
        else items[index]=item
      }
      if (remove || add || JSON.stringify(goals)!==JSON.stringify(this.goals)) this.persist(goals)
      const goalIndex = i ?? goals.length-1
      if (remove) this.branch=null
      else if (path!==null && pathParts(path).length>1) {
        this.depth=Math.max(this.depth,pathParts(path).length)
        if (this.layout==='pillars') this.branch={goal:i,point:path.split('.')[0]}
      }
      this.closeDialog()
      this.edit = true
      this.selection = null
      this.render(remove?'.qg-editbar [data-qg=undo]':focusNode(goalIndex,path))
      if (addChild) this.addPoint(goalIndex,path)
    }
    addPoint(i,parent) {
      if (pathParts(parent).length>=model.maxDepth) return
      const node = nodeAt(this.goals[i],parent)
      const children = node.points || node.children || []
      if (children.length>=30) throw new Error('每个节点最多支持 30 个直属素质点。')
      this.openEditor(i,nextPath(parent,children.length),true)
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
        body = '<p>在“素质目标”和“素质点”表中填写名称、描述和来源。填写“上级素质点”可导入最多六级的层次结构。</p><div class="qg-tools">'+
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
      const {count,depth} = model.stats(goals)
      const points = items => '<ul>'+items.map(point=>'<li><b>'+escape(point.name)+'</b>'+
        (point.description?' · '+escape(point.description):'')+(point.children?points(point.children):'')+'</li>').join('')+'</ul>'
      this.querySelector('.qg-preview').innerHTML = '<b>'+goals.length+' 个素质目标 · '+count+' 个素质点 · '+depth+' 级</b>'+
        goals.map(goal=>'<details><summary>'+escape(goal.name)+'</summary><p>'+escape(goal.description)+'</p>'+points(goal.points)+'</details>').join('')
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
      if (!target) {
        if (event.target.closest('.qg-scroll') && !this.wasDrag) this.dismiss()
        return
      }
      if (!this.contains(target)) return
      const action = target.dataset.qg, i = Number(target.dataset.goal)
      const path = target.dataset.point ?? null
      if (action==='pillars' || action==='levels' || action==='level' || action==='back') {
        const previousBranch = this.branch
        if (action==='level') this.depth=Number(target.dataset.depth)
        if (action==='pillars' || action==='levels') this.layout=action
        this.branch=null
        this.selection=null
        this.autoFit=true
        this.fitAll=false
        this.render(action==='back' && previousBranch?focusNode(previousBranch.goal,previousBranch.point):'.qg-viewbar [aria-pressed=true]')
        return
      }
      if (action==='reveal-level') {
        this.depth=pathParts(path).length+1
        this.render('.qg-detail [data-qg=close]')
        return
      }
      if (['goal','point','inspect','hub','reveal-branch'].includes(action)) {
        if (this.edit && action!=='hub') return this.openEditor(i,path)
        if (action==='reveal-branch' || (action==='point' && !this.branch && this.layout==='pillars' && nodeAt(this.goals[i],path).children?.length)) {
          this.branch={goal:i,point:path.split('.')[0]}
          this.selection=null
          this.autoFit=true
          this.fitAll=false
          this.render(focusNode(i,path))
          return
        }
        const goal=action==='hub'?null:i
        if (this.selection?.goal===goal && this.selection.point===path) return this.dismiss()
        if (action==='inspect') {
          if (this.layout==='levels') this.depth=Math.max(this.depth,pathParts(path).length)
          else if (path===null) this.branch=null
          else {
            const top=path.split('.')[0]
            this.branch=nodeAt(this.goals[i],top).children?.length?{goal:i,point:top}:null
          }
        }
        this.selection={goal,point:path}
        this.render('.qg-detail [data-qg=close]')
        return
      }
      if (action==='close') return this.dismiss()
      if (['plus','minus','fit'].includes(action)) return this.scale(action)
      if (this.readOnly) return
      try {
        switch (action) {
          case 'theme':
            if (root.MajorGraphPresentation) return root.MajorGraphPresentation.set(
              this.dataset.theme==='dark'?'light':'dark',this,target)
            this.dataset.theme=this.dataset.theme==='dark'?'light':'dark'
            try { localStorage.setItem(themeKey,this.dataset.theme) } catch {}
            return this.render('[data-qg=theme]')
          case 'edit-node':
            this.edit=true
            this.selection=null
            this.render()
            return this.openEditor(i,path)
          case 'edit': case 'view':
            this.edit=action==='edit'
            this.selection=null
            return this.render('.qg-author .qg-modes [aria-pressed=true]')
          case 'add-goal': return this.openEditor(null,null,true)
          case 'add-point': return this.addPoint(i,path)
          case 'save': return this.saveEdit()
          case 'save-add': return this.saveEdit(false,true)
          case 'delete': {
            const draft=this.draft, item=nodeAt(this.goals[draft.i],draft.path)
            const count=model.stats([{points:item.points || item.children || []}]).count
            this.dialog('删除'+(draft.path===null?'素质目标':'素质点'),'<p>确认删除“'+escape(item.name)+'”'+(count?'及其下属的 '+count+' 个素质点':'')+'？</p>',
              button('cancel','取消')+button('confirm-delete','确认删除','class="qg-danger"'))
            this.draft=draft
            return
          }
          case 'confirm-delete': return this.saveEdit(true)
          case 'undo': {
            const previous = this.history.at(-1)
            if (!previous) return
            this.persist(previous.goals,previous.basis,false); this.history.pop(); this.selection = null; this.branch = null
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
            this.branch = null
            this.autoFit = true
            this.render()
          }
        }
      } catch (error) { this.message(error.message) }
    }
  }
  customElements.define('quality-goal-graph',QualityGoalGraph)
})(globalThis)
