// Shared browser component for the static file and the Vue application.
;(function (root) {
  if (!root.customElements || customElements.get('ability-dimension-graph')) return
  const model = root.AbilityDimensionModel
  const {levels} = model
  const {layout, hexPath, radius, rowHeight, columnWidth} = root.AbilityHoneycomb
  const palette = ['#3d6bf3','#0c827f','#585be2','#0d7ba5','#6668dd','#266fc6','#0b7492','#407ee0']
  const themeKey = 'ability-dimension:theme'
  const cellPath = hexPath(radius, rowHeight / 2, radius - 3.8)
  let chartNumber = 0
  const safe = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c])
  const glyphs = {
    tree: '<rect x="2" y="9" width="6" height="6" rx="1.5"/><rect x="16" y="2" width="6" height="6" rx="1.5"/><rect x="16" y="16" width="6" height="6" rx="1.5"/><path d="M8 12h3a2 2 0 0 0 2-2V7a2 2 0 0 1 2-2h1m-5 7a2 2 0 0 1 2 2v3a2 2 0 0 0 2 2h1"/>',
    spark: '<path d="m12 3 2.3 6.7L21 12l-6.7 2.3L12 21l-2.3-6.7L3 12l6.7-2.3L12 3Zm7-2 .9 2.1L22 4l-2.1.9L19 7l-.9-2.1L16 4l2.1-.9L19 1Z"/>',
    sheet: '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M4 9h16M4 14h16M11 9v12"/>',
    arrow: '<path d="M4 12h15m-5-5 5 5-5 5"/>', close:'<path d="m6 6 12 12M18 6 6 18"/>',
    edit:'<path d="m4 20 1-5L16 4l4 4L9 19l-5 1Zm10-14 4 4"/>',
    download:'<path d="M12 3v11m-4-4 4 4 4-4M4 16v4h16v-4"/>',
    upload:'<path d="M12 16V4m-4 4 4-4 4 4M4 16v4h16v-4"/>',
    minus:'<path d="M5 12h14"/>', plus:'<path d="M5 12h14m-7-7v14"/>',
    layers:'<path d="m12 3 9 5-9 5-9-5 9-5Zm-9 9 9 5 9-5m-18 5 9 5 9-5"/>',
    appearance:'<circle cx="12" cy="12" r="8"/><path d="M12 4a8 8 0 0 1 0 16Z" fill="currentColor" stroke="none"/>',
    book:'<path d="M3 4c4-1.2 6-.6 9 1.5 3-2.1 5-2.7 9-1.5v14c-4-1.2-6-.6-9 1.5-3-2.1-5-2.7-9-1.5zM12 6v13"/>',
    training: '<path d="m2 8 10-5 10 5-10 5L2 8Zm4 2v6c3 4 9 4 12 0v-6m4-2v7"/>',
    skill: '<path d="m12 3 8 4.5v9L12 21l-8-4.5v-9L12 3Zm-8 4.5 8 4.5 8-4.5M12 12v9"/>',
    practice: '<path d="M8 4v11m-3-3 3 3 3-3m5 8V9m-3 3 3-3 3 3"/>',
    fit: '<path d="M9 4H4v5m11-5h5v5M4 15v5h5m6 0h5v-5"/>',
    back: '<path d="m14 6-6 6 6 6"/>', next: '<path d="m10 6 6 6-6 6"/>',
    check:'<path d="m4 12 5 5L20 6"/>',
    view:'<path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6-10-6-10-6Z"/><circle cx="12" cy="12" r="2.5"/>',
  }
  const icon = name => '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round">'+glyphs[name]+'</svg>'
  const button = (act, label, cls = '', glyph = '') => '<button type="button" class="ad-btn '+cls+'" data-ad="'+act+'">'+(glyph ? icon(glyph) : '')+label+'</button>'
  const iconButton = (act, label, glyph) => '<button type="button" class="ad-icon" data-ad="'+act+'" title="'+safe(label)+'" aria-label="'+safe(label)+'">'+icon(glyph)+'</button>'
  const nodeAt = (tree, path) => path.reduce((branch, n) => branch.children[n], {children:tree})
  const id = path => path.join('.')
  const tile = fill => '<svg class="ad-tile" viewBox="0 0 '+2*radius+' '+rowHeight+'" aria-hidden="true"><path d="'+cellPath+'"'+(fill?' fill="'+fill+'"':'')+'/></svg>'

  class AbilityDimensionGraph extends HTMLElement {
    constructor() {
      super()
      this.input = {major:'',scope:'',skills:[],courses:[]}
      this.collapsed = new Set()
      this.graphId = 'ad-honey-'+(++chartNumber)
      this.onClick = this.onClick.bind(this)
      this.onChange = this.onChange.bind(this)
      this.onStorage = event => {
        if (this.readOnly && (event.key === this.storageKey || event.key === null)) this.load()
      }
    }
    get context() { return this.input }
    set context(value) {
      if (!value) return
      const changed = this.input.scope !== value.scope || this.input.major !== value.major
      this.input = value
      if (changed && this.isConnected) this.load()
    }
    get storageKey() { return 'ability-dimension:v1:'+this.input.scope }
    get readOnly() { return this.dataset.presentation === 'results' }
    setTheme(value) {
      if (value === 'light' || value === 'dark') this.dataset.theme = value
      else delete this.dataset.theme
    }
    connectedCallback() {
      if (Object.hasOwn(this,'context')) {
        const context = this.context
        delete this.context
        this.context = context
      }
      this.addEventListener('click',this.onClick)
      this.addEventListener('change',this.onChange)
      root.addEventListener('storage',this.onStorage)
      this.canvasObserver = new ResizeObserver(() => {
        if (this.zoom === null && this.querySelector('.ad-scroll')) this.resizeCanvas()
      })
      this.canvasObserver.observe(this)
      if (!this.readOnly) {
        try { this.setTheme(root.localStorage.getItem(themeKey)) } catch {}
      }
      this.load()
    }
    disconnectedCallback() {
      this.close()
      this.canvasObserver.disconnect()
      this.removeEventListener('click',this.onClick)
      this.removeEventListener('change',this.onChange)
      root.removeEventListener('storage',this.onStorage)
    }
    load() {
      this.close()
      this.graph = []
      this.source = ''
      this.basis = {}
      this.edited = false
      this.edit = false
      this.zoom = null
      this.level = 2
      this.course = ''
      this.history = []
      this.notice = ''
      this.stored = null
      try {
        this.stored = this.input.scope ? localStorage.getItem(this.storageKey) : null
        const data = this.stored && JSON.parse(this.stored)
        if (data && data.major === this.input.major) {
          this.graph = model.applyMetadata(model.fromSheet([levels,...data.paths]),data.metadata || [])
          this.source = data.source
          this.basis = data.basis || {}
          this.edited = Boolean(data.edited)
        }
      } catch { this.notice = '未能读取已保存的图谱。' }
      this.resetBranches()
      this.resetSelection()
      this.render()
    }
    resetBranches() {
      this.collapsed.clear()
      const visit = (branch, parent) => branch.forEach((item, i) => {
        const path = [...parent,i]
        if (path.length >= this.level) this.collapsed.add(id(path))
        visit(item.children,path)
      })
      visit(this.graph,[])
    }
    persist(tree, source, edited, basis = this.basis, record = true) {
      if (!this.input.scope) throw new Error('专业信息尚未加载。')
      if (model.stats(tree).nodes > model.limit) throw new Error('每张图谱最多可容纳 '+model.limit+' 个节点。')
      const previous = localStorage.getItem(this.storageKey)
      if (previous !== this.stored) throw new Error('其他页面已更新本图谱，请刷新后再保存。')
      const next = tree.length ? JSON.stringify({major:this.input.major,paths:model.paths(tree),metadata:model.metadata(tree),source,edited,basis}) : null
      try {
        if (next) localStorage.setItem(this.storageKey,next)
        else localStorage.removeItem(this.storageKey)
      } catch { throw new Error('浏览器未能保存图谱，请检查可用存储空间后重试。') }
      if (record) {
        this.history.push({tree:this.graph,source:this.source,edited:this.edited,basis:this.basis})
        if (this.history.length > 60) this.history.shift()
      }
      this.stored = next
      this.graph = tree
      this.source = source
      this.basis = basis
      this.edited = edited
    }
    resetSelection() {
      this.selected = null
      this.routeIndex = 0
      this.showDetail = false
    }
    keepSelectionVisible() {
      if (!this.selected) return
      for (let depth = 1; depth < this.selected.length; depth++) {
        const path = this.selected.slice(0,depth)
        if (this.collapsed.has(id(path)) && !this.filtered?.expanded.has(id(path))) {
          this.selected = path
          this.routeIndex = 0
          return
        }
      }
    }
    detailPanel() {
      if (!this.selected) return ''
      const path = this.selected
      const trail = path.map((_,i) => nodeAt(this.graph,path.slice(0,i+1)).name)
      const routes = model.paths([nodeAt(this.graph,path)],trail.slice(0,-1))
      const route = routes[this.routeIndex]
      const endPath = [...path]
      let item = nodeAt(this.graph,path)
      for (const name of route.slice(path.length)) {
        const childIndex = item.children.findIndex(child => child.name === name)
        endPath.push(childIndex)
        item = item.children[childIndex]
      }
      const reveal = endPath.length > path.length
        ? '<button type="button" class="ad-reveal" data-ad="reveal" data-path="'+id(endPath)+'">'+icon('tree')+'在图中展开此路径</button>' : ''
      const skillSteps = route.slice(2).map((name,i) =>
        '<li><span class="ad-step-icon">'+icon(['skill','practice','check'][i] || 'layers')+'</span><div><h4>'+levels[i+2]+'</h4><p>'+safe(name)+'</p></div></li>'
      ).join('')
      const missing = route.length < 5 ? '<p class="ad-missing">此路径尚未设置'+levels[route.length]+'。</p>' : ''
      const node = nodeAt(this.graph,path)
      const course = this.filtered.courses.get(id(path))
      const related = [...new Set([...this.filtered.courses].filter(([key]) => key.startsWith(id(path)+'.')).map(([,value]) => value))]
      const courseButton = name => '<button type="button" data-ad="course" data-course="'+safe(name)+'">'+safe(name)+'</button>'
      const parents = trail.slice(0,-1)
      const pager = routes.length > 1 ? '<div class="ad-route-nav">'+
        '<button type="button" data-ad="route-prev" aria-label="上一条训练路径" '+(this.routeIndex === 0?'disabled':'')+'>'+icon('back')+'</button>'+
        '<span aria-live="polite">'+(this.routeIndex+1)+' / '+routes.length+'</span>'+
        '<button type="button" data-ad="route-next" aria-label="下一条训练路径" '+(this.routeIndex === routes.length-1?'disabled':'')+'>'+icon('next')+'</button></div>' : ''
      return '<div class="ad-detail-bar"><strong>节点详情</strong>'+iconButton('hide-detail','关闭节点详情','close')+'</div>'+
        '<div class="ad-detail-body"><div class="ad-kind">'+icon('layers')+levels[path.length-1]+'</div><h3>'+safe(trail.at(-1))+'</h3>'+
        (parents.length ? '<p class="ad-ancestry">'+parents.map(safe).join(' › ')+'</p>' : '')+
        (node.description ? '<p class="ad-description">'+safe(node.description)+'</p>' : '')+
        (course ? '<div class="ad-course-detail">所属课程 '+courseButton(course)+(node.course?'':'<small>沿用上级</small>')+'</div>' :
          related.length ? '<div class="ad-course-detail">涉及课程 '+related.map(courseButton).join('')+'</div>' : '')+
        '<section class="ad-training"><div class="ad-training-title"><h4>训练路径</h4>'+pager+'</div>'+
        (path.length === 1 && route[1] ? '<p class="ad-route-support">支撑能力 · '+safe(route[1])+'</p>' : '')+
        '<ol>'+skillSteps+'</ol>'+missing+reveal+'</section>'+
        (this.source ? '<p class="ad-evidence">图谱来源<br><span>'+safe(this.source)+(this.edited?' · 已编辑':'')+'</span></p>' : '')+'</div>'
    }
    render() {
      const old = this.querySelector('.ad-scroll')
      const focus = old && this.canvasFocus(old)
      const has = this.graph.length > 0
      this.filtered = model.courseScope(this.graph,this.course)
      if (!this.filtered.counts.has(this.course)) this.course = ''
      const info = model.stats(this.graph)
      const metrics = has ? this.graph.length+' 项核心能力 · '+(info.nodes-this.graph.length)+' 个下级节点' : ''
      const title = '<div class="ad-title"><h2>能力维度图谱</h2>'+(metrics?'<span>'+metrics+'</span>':'')+'</div>'
      const theme = this.readOnly ? '' : '<label class="ad-theme">'+icon('appearance')+'<select aria-label="图谱主题">'+
        [['auto','跟随系统'],['light','浅色'],['dark','深色']].map(([value,label])=>
          '<option value="'+value+'" '+(value === (this.dataset.theme || 'auto')?'selected':'')+'>'+label+'</option>'
        ).join('')+'</select></label>'
      if (!has) {
        const head = '<header class="ad-head">'+title+'<div class="ad-display">'+theme+'</div></header>'
        if (this.readOnly) {
          this.innerHTML = head+'<div class="ad-results-empty"><p>'+safe(this.notice || '暂无能力维度图谱')+'</p></div>'
          return
        }
        this.innerHTML = head+'<div class="ad-landing"><div class="ad-intro"><h3>创建专业能力图谱</h3>'+
          '<div class="ad-methods">'+this.method('ai','spark','AI 创建','结合专业资料起草能力层级')+this.method('import','sheet','模板导入','从 Excel 导入已梳理的能力路径')+this.method('manual','plus','手动创建','从一项核心能力开始')+'</div>'+
          (this.notice ? '<p role="status">'+safe(this.notice)+'</p>':'')+'</div></div>'
        return
      }
      const author = this.readOnly ? '' : '<div class="ad-author"><div class="ad-modes" role="group" aria-label="图谱模式">'+
        ['查看','编辑'].map((label,i)=>'<button type="button" data-ad="'+(i?'edit':'view')+'" aria-pressed="'+(this.edit===Boolean(i))+'">'+icon(i?'edit':'view')+label+'</button>').join('')+'</div>'+
        button('import','模板导入','','sheet')+button('ai','AI 创建','ad-primary','spark')+'</div>'
      const detail = this.selected && this.showDetail ? '<aside class="ad-detail" aria-label="能力培养详情">'+this.detailPanel()+'</aside>' : ''
      const scale = '<div class="ad-scale" role="group" aria-label="图谱缩放">'+iconButton('plus','放大图谱','plus')+
        iconButton('fit','适应画布','fit')+iconButton('minus','缩小图谱','minus')+'</div>'
      const editBar = this.edit ? '<div class="ad-editbar"><span>编辑中</span>'+button('root','添加核心能力','','plus')+
        (this.history.length?button('undo','撤销'):'<button type="button" class="ad-btn" disabled>撤销</button>')+
        button('view','完成编辑','ad-primary','check')+'<small role="status"></small></div>' : ''
      const legend = '<div class="ad-legend"><span>'+tile()+'核心能力</span><span>'+tile()+'下级节点</span></div>'
      const groups = this.graph.map((item,i)=>this.visibleNodes(item,[i]))
      this.map = layout(groups,this.edit && info.nodes < model.limit)
      const course = '<label class="ad-depth ad-course">'+icon('book')+'<select aria-label="按课程查看"><option value="">全部课程</option>'+
        [...this.filtered.counts].sort((a,b)=>b[1]-a[1] || a[0].localeCompare(b[0],'zh')).map(([name,count])=>
          '<option value="'+safe(name)+'" '+(name===this.course?'selected':'')+'>'+safe(name)+'（'+count+'）</option>').join('')+'</select></label>'
      this.innerHTML = '<header class="ad-head">'+title+author+
        '<div class="ad-display">'+theme+course+button('levels',this.level===levels.length?'收起层级':'展开全部层级','ad-all','layers')+'<label class="ad-depth"><select aria-label="图谱展开层级"><option value="0" hidden>自定义展开</option>'+levels.map((label,i)=>'<option value="'+(i+1)+'">展开至'+label+'</option>').join('')+'</select></label></div></header>'+
        '<div class="ad-work">'+editBar+'<section class="ad-stage"><div tabindex="0" class="ad-scroll" aria-label="能力维度图谱画布"><div class="ad-paper"><div class="ad-honeycomb" style="width:'+this.map.width+'px;height:'+this.map.height+'px">'+this.board()+this.map.cells.map(cell=>this.cell(cell)).join('')+'</div></div></div>'+legend+scale+'</section>'+detail+'</div>'
      const panel = this.querySelector('.ad-detail')
      if (panel) panel.onkeydown = event => { if (event.key === 'Escape') this.querySelector('[data-ad="hide-detail"]').click() }
      const scroll = this.querySelector('.ad-scroll')
      this.resizeCanvas(focus || undefined)
      let drag
      scroll.onpointerdown = event => {
        if (event.pointerType !== 'mouse' || event.button !== 0 || event.target.closest('button')) return
        drag = {x:event.clientX,y:event.clientY,left:scroll.scrollLeft,top:scroll.scrollTop,scale:scroll.getBoundingClientRect().width/scroll.offsetWidth}
        scroll.setPointerCapture(event.pointerId)
        scroll.classList.add('ad-dragging')
        event.preventDefault()
      }
      scroll.onpointermove = event => {
        if (drag) scroll.scrollTo(drag.left + (drag.x - event.clientX)/drag.scale, drag.top + (drag.y - event.clientY)/drag.scale)
      }
      scroll.onlostpointercapture = () => { drag = null; scroll.classList.remove('ad-dragging') }

      this.querySelector('.ad-depth select').value = String(this.level)
    }
    canvasFocus(canvas) {
      return [
        (canvas.scrollLeft + canvas.clientWidth / 2) / Math.max(1,canvas.scrollWidth),
        (canvas.scrollTop + canvas.clientHeight / 2) / Math.max(1,canvas.scrollHeight),
      ]
    }
    resizeCanvas([x,y] = [.5,.5]) {
      const canvas = this.querySelector('.ad-scroll')
      const paper = this.querySelector('.ad-paper')
      const padding = getComputedStyle(paper)
      const width = canvas.clientWidth - parseFloat(padding.paddingLeft) - parseFloat(padding.paddingRight) - 2
      const height = canvas.clientHeight - parseFloat(padding.paddingTop) - parseFloat(padding.paddingBottom) - 2
      this.fittedZoom = Math.max(.002,Math.min(1,width/this.map.width,height/this.map.height))
      const zoom = this.zoom ?? this.fittedZoom
      paper.firstElementChild.style.zoom = zoom
      canvas.scrollTo(x * canvas.scrollWidth - canvas.clientWidth / 2, y * canvas.scrollHeight - canvas.clientHeight / 2)
      this.querySelector('[data-ad="minus"]').disabled = zoom <= Math.min(.2,this.fittedZoom)
      this.querySelector('[data-ad="plus"]').disabled = zoom >= 1.6
    }
    method(act, glyph, title, text) {
      return '<button type="button" data-ad="'+act+'" class="ad-method ad-method-'+act+'"><span class="ad-method-icon">'+icon(glyph)+'</span><span><strong>'+title+'</strong><small>'+text+'</small></span><span class="ad-go">'+icon('arrow')+'</span></button>'
    }
    visibleNodes(item,path) {
      const open = !this.collapsed.has(id(path)) || this.filtered.expanded.has(id(path))
      return [{item,path,open},...(open ? item.children.flatMap((child,i)=>this.visibleNodes(child,[...path,i])) : [])]
    }
    board() {
      const {width,height} = this.map
      const pitch = 2 * columnWidth
      const cells = [[0,0],[0,rowHeight],[columnWidth,rowHeight/2],[pitch,0],[pitch,rowHeight]]
      const background = cells.map(([x,y])=>hexPath(x,y,radius-3.8,0)).join('')
      const gradient = (name,first,last) => '<linearGradient id="'+this.graphId+'-'+name+'" x2="100%" y2="100%"><stop stop-color="'+first+'"/><stop offset="100%" stop-color="'+last+'"/></linearGradient>'
      return '<svg class="ad-board" viewBox="0 0 '+width+' '+height+'" aria-hidden="true"><defs>'+
        '<pattern id="'+this.graphId+'-board" x="'+width/2+'" y="'+height/2+'" width="'+pitch+'" height="'+rowHeight+'" patternUnits="userSpaceOnUse"><path class="ad-board-cell" d="'+background+'"/></pattern>'+
        gradient('hub','#4663ee','#187eae')+palette.map((color,i)=>gradient(i,
          'light-dark('+color+', color-mix(in srgb, '+color+' 88%, #14234f))',
          'color-mix(in srgb, '+color+' 84%, #14234f)')).join('')+
        '</defs><rect width="100%" height="100%" fill="url(#'+this.graphId+'-board)"/></svg>'
    }
    cell({x,y,item,group,add}) {
      const index = group % palette.length
      const style = ' style="left:'+x+'px;top:'+y+'px;--ad-tile-color:'+(palette[index] || palette[0])+'"'
      if (!item) {
        const major = this.input.major || '当前专业'
        return '<div class="ad-cell ad-origin"'+style+' title="'+safe(major)+'">'+tile('url(#'+this.graphId+'-hub)')+
          '<span><strong>'+safe(major)+'</strong><small>专业能力</small></span></div>'
      }
      const {item:node,path,open} = item
      const key = id(path), depth = path.length
      if (add) {
        return '<div class="ad-cell ad-ghost"'+style+'><button type="button" class="ad-node" data-ad="add-support" data-path="'+key+'" aria-label="'+safe('为'+node.name+'添加支撑能力')+'" title="添加支撑能力">'+tile()+icon('plus')+'</button></div>'
      }
      const core = depth === 1
      const selected = this.selected && id(this.selected) === key
      const trail = path.map((_,i)=>nodeAt(this.graph,path.slice(0,i+1)).name).join(' › ')
      const children = node.children.length
      const course = this.filtered.courses.get(key)
      const dim = this.course && !this.filtered.matches.has(key) && !this.filtered.expanded.has(key)
      const forced = this.filtered.expanded.has(key)
      return '<div class="ad-cell '+(core?'ad-core':'ad-point')+(dim?' ad-dim':'')+'"'+style+'>'+
        '<button type="button" class="ad-node" data-ad="node" data-path="'+key+'" aria-label="'+safe(levels[depth-1]+' '+node.name)+'" title="'+safe(trail)+'" aria-pressed="'+Boolean(selected)+'">'+
        tile(core?'url(#'+this.graphId+'-'+index+')':'')+'<span><strong>'+safe(node.name)+'</strong>'+
        (course?'<small title="'+safe(course)+'">'+safe(course)+'</small>':core?'<small>'+children+' 项支撑能力</small>':depth>2?'<small>'+levels[depth-1]+'</small>':'')+'</span></button>'+
        (children ? '<button type="button" class="ad-toggle" data-ad="toggle" data-path="'+key+'" aria-label="'+(open?'收起':'展开')+safe(node.name)+'" aria-expanded="'+open+'"'+
        (forced?' disabled title="当前课程关联路径"':'')+'>'+icon(open?'minus':'plus')+'</button>' : '')+'</div>'
    }
    close() {
      this.job?.abort()
      this.job = null
      this.draft = null
      const dialog = this.querySelector('dialog')
      dialog?.close()
      dialog?.remove()
    }
    dialog(title, body, footer) {
      this.close()
      const dialog = document.createElement('dialog')
      dialog.className = 'ad-dialog'
      dialog.setAttribute('aria-label',title)
      dialog.innerHTML = '<header><h3>'+safe(title)+'</h3>'+iconButton('cancel','关闭弹窗','close')+'</header><div class="ad-body">'+body+'</div><footer><p class="ad-error" role="alert"></p><div class="ad-buttons">'+footer+'</div></footer>'
      this.append(dialog)
      dialog.addEventListener('cancel', event => {event.preventDefault();this.close()})
      dialog.showModal()
      return dialog
    }
    message(text) {
      const p = this.querySelector('.ad-error, .ad-editbar [role="status"]')
      if (p) p.textContent = text
    }
    create(mode) {
      const file = location.protocol === 'file:'
      const local = model.localTree(this.input)
      const choice = mode === 'ai'
      const {skills,courses,plan} = this.input
      const sourceOptions = [['plan','培养方案',plan?.text],['skills','岗位能力资料',skills.length],['courses','课程体系',courses.length]]
      const inputs = '<fieldset class="ad-ai-sources"><legend>编制依据</legend>'+
        sourceOptions.filter(([, ,value])=>value).map(([id,label])=>'<label><input type="checkbox" name="source" value="'+id+'" checked>'+label+'</label>').join('')+
        '<label class="ad-field">补充资料 <small>最多 5 份，每份 10 MB</small><input name="materials" type="file" multiple accept=".txt,.md,.pdf,.docx,.pptx,.xlsx,.xls"></label>'+
        (!file?'<small>联网生成时，所选资料和补充文件的正文摘录将送至生成服务。</small>':'')+'</fieldset>'+
        '<label class="ad-field">编制规模<select name="scale"><option value="lite">精简</option><option value="standard" selected>标准</option><option value="detailed">详细</option></select></label>'+
        '<label class="ad-field">编制重点 <small>选填</small><textarea name="focus" maxlength="3000" placeholder="例如，重点展开岗位实操和成果评价"></textarea></label>'
      let body
      if (choice) {
        body = '<div class="ad-context"><strong>'+safe(this.input.major)+'</strong><span>'+this.input.skills.length+' 项岗位技能 · '+this.input.courses.length+' 门课程</span></div>'+
          (file ? '<p class="ad-help">当前为本地文件，可依据本专业岗位画像整理草稿。联网 AI 创建可在平台服务页面使用。</p>' : inputs)+
          (file && !local.length ? '<p class="ad-help">当前专业尚无可整理的岗位资料，可使用模板导入能力路径。</p>' : '')
      } else {
        body = '<p class="ad-help">从核心能力开始填写，最多下钻六级。所属课程和节点描述可填在“节点信息”表。</p>'+
          '<div class="ad-buttons">'+button('template','下载 Excel 模板','','download')+
          (this.graph.length?button('export','导出当前图谱','','download'):'')+'</div>'+
          '<label class="ad-file">'+icon('upload')+'<strong>选择能力图谱文件</strong><small>支持 .xlsx 和 .xls，最大 4 MB</small><input type="file" accept=".xlsx,.xls" aria-label="选择能力图谱文件"></label>'
      }
      let controls = button('cancel','取消')
      if (choice && !file) controls += button('generate','生成草稿','ad-primary','spark')
      if (choice && file) controls += local.length ? button('local','整理本地草稿','ad-primary','tree') : button('import','模板导入','ad-primary','sheet')
      this.dialog(choice?'AI 创建能力树':'模板导入能力树',body+'<div class="ad-result"></div>',controls)
      this.draft = {mode,local}
      if (choice && file) {
        const draft = this.draft
        void model.browserAvailable(root.LanguageModel).then(available => {
          if (!available || this.draft !== draft || draft.tree) return
          this.querySelectorAll('.ad-body .ad-help').forEach(note => note.remove())
          this.querySelector('.ad-result').insertAdjacentHTML('beforebegin',inputs)
          this.querySelector('.ad-buttons').insertAdjacentHTML('beforeend',button('browser','本机 AI 生成','ad-primary','spark'))
        })
      }
    }
    preview(tree,source,basis) {
      if (!this.draft) return
      Object.assign(this.draft,{tree,source,basis:{...basis,createdAt:new Date().toISOString()}})
      const stats = model.stats(tree)
      const result = this.querySelector('.ad-result')
      result.innerHTML = '<div class="ad-preview-summary"><strong>图谱预览</strong><span>'+tree.length+' 项核心能力 · '+stats.nodes+' 个节点 · '+stats.depth+' 层</span></div>'+
        tree.map(item=>{
          const entries = model.metadata([item])
          return '<details><summary><b>'+safe(item.name)+'</b><span>'+item.children.length+' 项支撑能力</span></summary><ul>'+
            model.paths([item]).map(path=>'<li>'+path.map(safe).join(' › ')+'</li>').join('')+'</ul>'+
            (entries.length?'<ul>'+entries.map(node=>'<li>'+safe(node.path.at(-1))+
              (node.course?' · '+safe(node.course):'')+(node.description?' · '+safe(node.description):'')+'</li>').join('')+'</ul>':'')+'</details>'
        }).join('')
      this.querySelectorAll('.ad-ai-sources input, [name=scale], [name=focus]').forEach(field=>field.disabled=true)
      this.querySelector('.ad-buttons').innerHTML = button('cancel','取消')+
        (this.graph.length?button('replace','替换当前图谱','ad-danger')+button('merge',this.draft.mode==='ai'?'仅添加新节点':'合并到当前图谱','ad-primary','check'):button('apply','创建图谱','ad-primary','check'))
    }
    async generate(useBrowser = false) {
      if (!this.draft || this.job) return
      const controller = new AbortController()
      this.job = controller
      const btn = this.querySelector(useBrowser?'[data-ad="browser"]':'[data-ad="generate"]')
      const local = this.querySelector('[data-ad="local"]')
      if (local) local.disabled = true
      btn.disabled = true
      btn.textContent = '正在生成…'
      this.message('')
      try {
        const {major,skills,courses,plan} = this.input
        const enabled = new Set([...this.querySelectorAll('[name=source]:checked')].map(input=>input.value))
        const materials = await model.readMaterials(this.querySelector('[name=materials]').files)
        if (controller.signal.aborted) return
        if (enabled.has('plan')) materials.unshift({name:'培养方案',text:plan.text.slice(0,6000)})
        const scale = this.querySelector('[name=scale]').value
        const maxDepth = scale==='lite'?3:scale==='detailed'?levels.length:5
        const dataInput = {major,skills:enabled.has('skills')?skills:[],courses:enabled.has('courses')?courses:[],
          focus:this.querySelector('[name="focus"]').value.trim(),materials,scale,maxDepth}
        if (!dataInput.skills.length && !dataInput.courses.length && !materials.length) throw new Error('请选择编制依据或添加补充资料。')
        const basis = {skills:dataInput.skills,courses:dataInput.courses,focus:dataInput.focus,
          materials:materials.map(item=>item.name),scale}
        if (useBrowser) {
          const tree = await model.browserTree(root.LanguageModel,dataInput,controller.signal)
          if (!controller.signal.aborted) {
            this.querySelector('[name="focus"]').readOnly = true
            this.preview(tree,'本机 AI 生成建议 · 待审核',{model:'浏览器本机模型',...basis})
          }
          return
        }
        const response = await fetch('/api/ability-dimension',{method:'POST',headers:{'content-type':'application/json'},signal:controller.signal,
          body:JSON.stringify(dataInput)})
        if (!response.ok) throw new Error(response.status === 503 ? '当前服务未配置生成模型。' : 'AI 服务暂未能生成草稿，请重试。')
        const data = await response.json()
        if (controller.signal.aborted) return
        if (data.major !== major) throw new Error('返回的专业与当前专业不一致，请重试。')
        const tree = model.generated(data,maxDepth)
        this.querySelector('[name="focus"]').readOnly = true
        this.preview(tree,'AI 生成建议 · 待审核',{model:data.model,...basis})
      } catch (e) {
        if (controller.signal.aborted) return
        this.message(e.message || '生成失败，请重试。')
        if (local) local.disabled = false
        btn.disabled = false
        btn.textContent = '重新生成'
        if (this.draft.local.length && !this.querySelector('[data-ad="local"]')) btn.insertAdjacentHTML('beforebegin',button('local','按本地资料整理'))
      } finally {if (this.job === controller) this.job = null}
    }
    template(tree = []) {
      if (!root.XLSX) throw new Error('Excel 组件未加载，请刷新后重试。')
      const x = root.XLSX
      x.writeFile(model.workbook(x,tree),tree.length?'能力维度图谱.xlsx':'能力维度图谱导入模板.xlsx')
    }
    async readFile(file) {
      if (!file || !this.draft) return
      const draft = this.draft, token = Symbol()
      draft.read = token
      draft.tree = null
      this.querySelector('.ad-result').replaceChildren()
      this.querySelector('.ad-buttons').innerHTML = button('cancel','取消')
      this.querySelector('.ad-file strong').textContent = file.name
      try {
        if (!/\.xlsx?$/i.test(file.name) || file.size > 4*1024*1024) throw new Error('请选择 4 MB 以内的 Excel 工作簿。')
        if (!root.XLSX) throw new Error('Excel 组件未加载，请刷新后重试。')
        const bytes = await file.arrayBuffer()
        if (this.draft !== draft || draft.read !== token) return
        const book = root.XLSX.read(bytes,{type:'array'})
        this.preview(model.fromWorkbook(book,root.XLSX),'模板导入 · '+file.name,{fileName:file.name})
      } catch (e) {
        if (this.draft === draft && draft.read === token) this.message(e.message || '工作簿读取失败。')
      }
    }
    editNode(path, add = false) {
      const item = nodeAt(this.graph,path)
      const depth = path.length + Number(add)
      const trail = path.map((_,i)=>nodeAt(this.graph,path.slice(0,i+1)).name)
      const label = levels[depth-1]
      const inherited = this.filtered.courses.get(id(add ? path : path.slice(0,-1)))
      const listId = this.graphId+'-courses'
      const body = (trail.length ? '<div class="ad-trail">'+trail.map(name=>'<span>'+safe(name)+'</span>').join('<i>›</i>')+'</div>' : '')+
        '<label class="ad-field">'+label+'名称<input name="label" maxlength="'+model.maxName+'" value="'+safe(add?'':item.name)+'" placeholder="请输入节点名称" required></label>'+
        '<label class="ad-field">所属课程 <small>选填</small><input name="course" list="'+listId+'" maxlength="'+model.maxName+'" value="'+safe(add?'':item.course || '')+'" placeholder="'+safe(inherited?'沿用上级：'+inherited:'选择或填写课程名称')+'"></label>'+
        '<datalist id="'+listId+'">'+this.input.courses.map(name=>'<option value="'+safe(name)+'"></option>').join('')+'</datalist>'+
        '<label class="ad-field">节点描述 <small>选填</small><textarea name="description" maxlength="1200">'+safe(add?'':item.description || '')+'</textarea></label>'
      const actions = (add ? '' : button('remove','删除分支','ad-danger')+(depth<levels.length ? button('child','添加下级','','plus'):''))+button('save','保存','ad-primary')
      this.dialog((add?'添加':'编辑')+label,body,actions)
      this.draft = {path,add}
      this.querySelector('[name="label"]').focus()
    }
    saveNode(deleting = false) {
      const {path,add} = this.draft
      const graph = structuredClone(this.graph)
      const siblings = nodeAt(graph,add ? path : path.slice(0,-1)).children
      if (deleting) siblings.splice(path.at(-1),1)
      else {
        const name = this.querySelector('[name="label"]').value.trim()
        if (!name) throw new Error('请填写节点名称。')
        if (siblings.some((n,i)=>n.name===name && (add || i!==path.at(-1)))) throw new Error('同一上级下已有这个名称。')
        const item = add ? {name,children:[]} : siblings[path.at(-1)]
        item.name = name
        for (const field of ['course','description']) {
          const value = this.querySelector('[name="'+field+'"]').value.trim()
          if (value) item[field] = value
          else delete item[field]
        }
        if (add) siblings.push(item)
      }
      this.persist(graph,this.source,true)
      if (add && !path.length) this.edit = true
      this.routeIndex = 0
      if (deleting) this.selected = path.length > 1 ? path.slice(0,-1) : graph.length ? [Math.min(path[0],graph.length-1)] : null
      else this.selected = add ? [...path,siblings.length-1] : path
      if (deleting) {
        if (!this.level) this.level = 2
        this.resetBranches()
        this.keepSelectionVisible()
      }
      if (add) for (let n=1;n<=path.length;n++) this.collapsed.delete(id(path.slice(0,n)))
      this.close()
      this.render()
      if (!deleting) {
        const key = id(add ? [...path,siblings.length-1] : path)
        this.querySelector('[data-ad="node"][data-path="'+key+'"]')?.focus()
      }
    }
    onClick(event) {
      const target = event.target.closest('[data-ad]')
      if (!target || !this.contains(target)) return
      const key = target.dataset.path
      const path = key ? key.split('.').map(Number) : []
      try {
        switch (target.dataset.ad) {
          case 'ai': case 'import': return this.create(target.dataset.ad)
          case 'generate': return void this.generate()
          case 'browser': return void this.generate(true)
          case 'local': {
            const focus = this.querySelector('[name="focus"]')?.closest('.ad-field')
            focus?.remove()
            const tree = this.draft.local
            return this.preview(tree,'本地岗位画像整理 · 待审核',{
              source:'专业岗位库 · 岗位画像测算',
              skills:[...new Set(model.paths(tree).map(path => path[2]))],
              method:'按现有岗位技能归并核心能力与支撑能力，操作要点和评价标准为编制建议。'
            })
          }
          case 'template': return this.template()
          case 'export': return this.template(this.graph)
          case 'replace': {
            const draft = this.draft
            this.dialog('替换能力维度图谱','<p>确认以预览内容替换当前图谱？</p>',button('cancel','取消')+button('apply','确认替换','ad-danger'))
            this.draft = draft
            return
          }
          case 'apply': case 'merge': {
            const {tree,source,basis,mode} = this.draft
            const merge = target.dataset.ad === 'merge'
            const next = merge ? model.merge(this.graph,tree,mode==='ai') : tree
            this.persist(next,merge?'图谱合并 · '+source:source,false,merge?{...basis,previousSource:this.source}:basis)
            this.close(); this.edit = false; this.level = 2; this.zoom = null; this.resetBranches(); this.resetSelection(); this.render()
            return
          }
          case 'undo': {
            const previous = this.history.at(-1)
            if (!previous) return
            this.persist(previous.tree,previous.source,previous.edited,previous.basis,false)
            this.history.pop()
            this.level = 2; this.resetBranches(); this.resetSelection(); this.render()
            this.querySelector('[data-ad="undo"], [data-ad="root"], [data-ad="manual"]')?.focus()
            return
          }
          case 'course': return this.applyCourse(target.dataset.course)
          case 'levels':
            this.level = this.level===levels.length?2:levels.length
            this.resetBranches(); this.keepSelectionVisible(); this.render()
            this.querySelector('[data-ad="levels"]')?.focus()
            return
          case 'cancel': return this.close()
          case 'view': case 'edit':
            this.edit = target.dataset.ad === 'edit'
            this.showDetail = false
            this.render()
            this.querySelector('.ad-modes [aria-pressed="true"]').focus({preventScroll:true})
            return
          case 'toggle':
            if (this.collapsed.has(key)) this.collapsed.delete(key)
            else this.collapsed.add(key)
            this.level = 0
            this.keepSelectionVisible()
            this.render()
            this.querySelector('[data-ad="toggle"][data-path="'+key+'"]').focus()
            return
          case 'node': {
            this.selected = path
            this.routeIndex = 0
            if (this.edit) {
              this.render()
              this.querySelector('[data-ad="node"][data-path="'+key+'"]').focus({preventScroll:true})
              return this.editNode(path)
            }
            this.showDetail = true
            if (path.length > 1 && this.collapsed.delete(key)) this.level = 0
            this.render()
            this.querySelector('.ad-detail button').focus({preventScroll:true})
            return
          }
          case 'reveal': {
            for (let depth = 1; depth < path.length; depth++) this.collapsed.delete(id(path.slice(0,depth)))
            this.selected = path
            this.routeIndex = 0
            this.showDetail = false
            this.level = 0
            this.render()
            const node = this.querySelector('[data-ad="node"][data-path="'+key+'"]')
            node.focus({preventScroll:true})
            node.scrollIntoView({block:'nearest',inline:'nearest',container:'nearest'})
            return
          }
          case 'hide-detail': {
            const previous = id(this.selected)
            this.selected = null
            this.showDetail = false
            this.render()
            this.querySelector('[data-ad="node"][data-path="'+previous+'"]')?.focus({preventScroll:true})
            return
          }
          case 'route-prev': case 'route-next': {
            this.routeIndex += target.dataset.ad === 'route-next' ? 1 : -1
            const panel = this.querySelector('.ad-detail')
            panel.innerHTML = this.detailPanel()
            const nav = panel.querySelector('[data-ad="'+target.dataset.ad+'"]:not(:disabled)') || panel.querySelector('.ad-route-nav button:not(:disabled)')
            nav?.focus({preventScroll:true})
            return
          }
          case 'root': case 'manual': return this.editNode([],true)
          case 'add-support': if (this.edit) return this.editNode(path,true); return
          case 'child': return this.editNode(this.draft.path,true)
          case 'save': return this.saveNode()
          case 'remove': {
            const {path} = this.draft
            this.dialog('删除能力分支','<p>确认删除「'+safe(nodeAt(this.graph,path).name)+'」及其所有下级节点？</p>',button('cancel','取消')+button('confirm-remove','删除分支','ad-danger'))
            this.draft = {path}
            return
          }
          case 'confirm-remove': return this.saveNode(true)
          case 'minus': case 'plus': case 'fit': {
            const action = target.dataset.ad
            const zoom = this.zoom ?? this.fittedZoom
            const canvas = this.querySelector('.ad-scroll')
            this.zoom = action === 'fit' ? null : Math.max(Math.min(.2,this.fittedZoom),Math.min(1.6,zoom*(action==='plus'?1.25:.8)))
            this.resizeCanvas(action === 'fit' ? undefined : this.canvasFocus(canvas))
            if (target.disabled) this.querySelector('[data-ad="fit"]').focus({preventScroll:true})
            return
          }
        }
      } catch (e) {this.message(e.message)}
    }
    onChange(event) {
      if (event.target.matches('.ad-theme select')) {
        this.setTheme(event.target.value)
        try { root.localStorage.setItem(themeKey,event.target.value) } catch {}
      } else if (event.target.matches('.ad-course select')) {
        this.applyCourse(event.target.value)
      } else if (event.target.matches('.ad-depth select')) {
        this.level = Number(event.target.value)
        this.resetBranches(); this.keepSelectionVisible(); this.render()
        this.querySelector('.ad-depth select').focus()
      } else if (event.target.matches('.ad-file input')) {
        const file = event.target.files[0]
        event.target.value = ''
        void this.readFile(file)
      }
    }
    applyCourse(course) {
      this.course = course
      this.zoom = null
      this.resetSelection()
      this.render()
      this.querySelector('.ad-course select')?.focus({preventScroll:true})
    }
  }
  customElements.define('ability-dimension-graph', AbilityDimensionGraph)
})(globalThis)
