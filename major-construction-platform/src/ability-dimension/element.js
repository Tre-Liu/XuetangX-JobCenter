// Shared browser component for the static file and the Vue application.
;(function (root) {
  if (!root.customElements || customElements.get('ability-dimension-graph')) return
  const model = root.AbilityDimensionModel
  const {levels} = model
  const {layout, hexPath, radius, rowHeight, columnWidth, wheelLayout, hexPoint, segmentPath, branchLayout} = root.AbilityHoneycomb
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
    skill: '<path d="m12 3 8 4.5v9L12 21l-8-4.5v-9L12 3Zm-8 4.5 8 4.5 8-4.5M12 12v9"/>',
    fit: '<path d="M9 4H4v5m11-5h5v5M4 15v5h5m6 0h5v-5"/>',
    back: '<path d="m14 6-6 6 6 6"/>',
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
      this.view = 'honeycomb'
      this.graphId = 'ad-honey-'+(++chartNumber)
      this.onClick = this.onClick.bind(this)
      this.onChange = this.onChange.bind(this)
      this.onKeys = event => {
        if (event.key === 'Escape' && !this.querySelector('dialog[open]')) {
          if (this.showDetail || this.branchPath) { event.preventDefault(); this.clearOverlay() }
          else if (this.view === 'wheel' && this.wheelFocus.length) { event.preventDefault(); this.setWheelFocus(this.wheelFocus.slice(0,-1)) }
          else if (this.view === 'wheel' && !this.wheelFitted) { event.preventDefault(); this.fitWheel(true) }
          else if (this.zoom !== null) { event.preventDefault(); this.returnToOverview() }
        }
      }
      this.wheelCam = {k:1,tx:0,ty:0}
      this.wheelFitted = true
      this.wheelFrame = 0
      this.canvasFrame = 0
      this.hoverKey = ''
      this.onStorage = event => {
        if (this.readOnly && (event.key === this.storageKey || event.key === null)) this.load()
      }
      this.syncPageZoom = () => this.toggleAttribute('data-page-zoomed',(root.visualViewport?.scale ?? 1) > 1.01)
    }
    get context() { return this.input }
    set context(value) {
      if (!value) return
      const changed = this.input.scope !== value.scope || this.input.major !== value.major
      this.input = value
      if (changed && this.isConnected) this.load()
      else if (this.isConnected && this.graph && !this.stored && !this.edit && !this.draft) this.load()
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
      this.addEventListener('keydown',this.onKeys)
      root.addEventListener('storage',this.onStorage)
      root.visualViewport?.addEventListener('resize',this.syncPageZoom)
      this.syncPageZoom()
      this.canvasObserver = new ResizeObserver(() => {
        if (this.view === 'wheel') {
          if (this.wheelFitted && this.querySelector('.ad-wheel-stage')) this.fitWheel(false)
        } else if (this.zoom === null && this.querySelector('.ad-scroll')) this.resizeCanvas()
      })
      this.canvasObserver.observe(this)
      if (!this.readOnly) {
        if (root.MajorGraphPresentation) this.stopTheme = root.MajorGraphPresentation.listen(value => {
          this.setTheme(value)
          const select = this.querySelector('.ad-theme select')
          if (select) select.value = value
        })
        else try { this.setTheme(root.localStorage.getItem(themeKey)) } catch {}
      }
      this.load()
    }
    disconnectedCallback() {
      cancelAnimationFrame(this.wheelFrame)
      cancelAnimationFrame(this.canvasFrame)
      this.unbindWheelDrag?.()
      this.close()
      this.canvasObserver.disconnect()
      this.removeEventListener('click',this.onClick)
      this.removeEventListener('change',this.onChange)
      this.removeEventListener('keydown',this.onKeys)
      root.removeEventListener('storage',this.onStorage)
      root.visualViewport?.removeEventListener('resize',this.syncPageZoom)
      this.stopTheme?.()
    }
    load() {
      this.close()
      this.graph = []
      this.source = ''
      this.basis = {}
      this.edited = false
      this.edit = false
      this.zoom = null
      this.level = levels.length - 1
      this.course = ''
      this.view = 'honeycomb'
      this.history = []
      this.notice = ''
      this.stored = null
      try {
        this.stored = this.input.scope ? localStorage.getItem(this.storageKey) : null
        const data = this.stored && JSON.parse(this.stored)
        if (data && data.major === this.input.major) {
          this.graph = data.paths.length ? model.applyMetadata(model.fromSheet([levels,...data.paths]),data.metadata || []) : []
          this.source = data.source
          this.basis = data.basis || {}
          this.edited = Boolean(data.edited)
        }
        if (this.input.scope && localStorage.getItem(this.storageKey+':view') === 'wheel') this.view = 'wheel'
      } catch { this.notice = '未能读取已保存的图谱。' }
      if (!this.stored && !this.notice) {
        this.graph = model.initialTree(this.input)
        if (this.graph.length) {
          this.source = '岗位画像与课程目录整理 · 教学编制建议，待审核'
          this.basis = {source:'专业岗位库与智能建造工程课程目录', method:'技能名称取自岗位画像，课程关联、操作要点及评价要求为教学建议。'}
        }
      }
      this.resetSelection()
      this.render({fresh:this.view === 'wheel'})
    }
    persist(tree, source, edited, basis = this.basis, record = true) {
      if (!this.input.scope) throw new Error('专业信息尚未加载。')
      if (model.stats(tree).nodes > model.limit) throw new Error('每张图谱最多可容纳 '+model.limit+' 个节点。')
      const previous = localStorage.getItem(this.storageKey)
      if (previous !== this.stored) throw new Error('其他页面已更新本图谱，请刷新后再保存。')
      const next = JSON.stringify({major:this.input.major,paths:model.paths(tree),metadata:model.metadata(tree),source,edited,basis})
      try {
        localStorage.setItem(this.storageKey,next)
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
      this.branchPath = null
      this.wheelFocus = []
      this.showDetail = false
    }
    detailPanel() {
      if (!this.selected) return ''
      const path = this.selected
      if (!path.length) {
        const {nodes,depth} = model.stats(this.graph)
        const cores = this.graph.map((node,i) => '<button type="button" data-ad="relative" data-path="'+i+'">'+safe(node.name)+'</button>').join('')
        return '<div class="ad-detail-bar"><strong>专业能力</strong>'+iconButton('hide-detail','关闭节点详情','close')+'</div>'+
          '<div class="ad-detail-body"><h3>'+safe(this.input.major)+'</h3><p>'+this.graph.length+' 项核心能力 · '+(nodes-this.graph.length)+' 个能力点 · 最深 '+Math.max(0,depth-1)+' 级</p>'+
          '<div class="ad-family"><strong>核心能力</strong><div>'+cores+'</div></div>'+
          (this.source?'<p class="ad-evidence">图谱来源<br><span>'+safe(this.source)+'</span></p>':'')+'</div>'
      }
      const trail = path.map((_,i) => nodeAt(this.graph,path.slice(0,i+1)).name)
      const node = nodeAt(this.graph,path)
      const course = this.filtered.courses.get(id(path))
      const related = [...new Set([...this.filtered.courses].filter(([key]) => key.startsWith(id(path)+'.')).map(([,value]) => value))]
      const courseButton = name => '<button type="button" data-ad="course" data-course="'+safe(name)+'">'+safe(name)+'</button>'
      const parents = trail.slice(0,-1)
      return '<div class="ad-detail-bar"><strong>节点详情</strong>'+iconButton('hide-detail','关闭节点详情','close')+'</div>'+
        '<div class="ad-detail-body"><div class="ad-kind">'+icon('layers')+levels[path.length-1]+'</div><h3>'+safe(trail.at(-1))+'</h3>'+
        (parents.length ? '<p class="ad-ancestry">'+parents.map((name,i) => '<button type="button" data-ad="relative" data-path="'+id(path.slice(0,i+1))+'">'+safe(name)+'</button>').join(' › ')+'</p>' : '')+
        (node.description ? '<p class="ad-description">'+safe(node.description)+'</p>' : '')+
        (this.view === 'wheel' && node.children.length ? button('drill','放大此分支','','fit') : '')+
        (!this.readOnly && !this.edit ? button('edit-selected','编辑节点','','edit') : '')+
        (course ? '<div class="ad-course-detail">所属课程 '+courseButton(course)+(node.course?'':'<small>沿用上级</small>')+'</div>' :
          related.length ? '<div class="ad-course-detail">涉及课程 '+related.map(courseButton).join('')+'</div>' : '')+
        (this.source ? '<p class="ad-evidence">图谱来源<br><span>'+safe(this.source)+(this.edited?' · 已编辑':'')+'</span></p>' : '')+'</div>'
    }
    render(options = {}) {
      cancelAnimationFrame(this.wheelFrame)
      cancelAnimationFrame(this.canvasFrame)
      this.unbindWheelDrag?.()
      this.unbindWheelDrag = null
      this.wheelPositions = null
      this.hoverKey = ''
      const old = this.querySelector('.ad-scroll')
      const focus = old && this.zoom !== null ? this.canvasFocus(old) : null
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
          (this.history.length ? '<div class="ad-empty-undo">'+button('undo','撤销上一步','','back')+'</div>' : '')+
          (this.notice ? '<p role="status">'+safe(this.notice)+'</p>':'')+'</div></div>'
        return
      }
      const author = this.readOnly ? '' : '<div class="ad-author"><div class="ad-modes" role="group" aria-label="图谱模式">'+
        ['查看','编辑'].map((label,i)=>'<button type="button" data-ad="'+(i?'edit':'view')+'" aria-pressed="'+(this.edit===Boolean(i))+'">'+icon(i?'edit':'view')+label+'</button>').join('')+'</div>'+
        button('import','模板导入','','sheet')+button('ai','AI 创建','ad-primary','spark')+'</div>'
      const detail = this.selected && this.showDetail ? '<aside class="ad-detail" aria-label="能力培养详情">'+this.detailPanel()+'</aside>' : ''
      const scale = '<div class="ad-scale" role="group" aria-label="图谱缩放">'+iconButton('plus','放大图谱','plus')+
        iconButton('overview','返回全图','fit')+iconButton('minus','缩小图谱','minus')+'</div>'
      const editBar = this.edit ? '<div class="ad-editbar"><span>编辑中</span>'+button('root','添加核心能力','','plus')+
        (this.history.length?button('undo','撤销'):'<button type="button" class="ad-btn" disabled>撤销</button>')+
        button('view','完成编辑','ad-primary','check')+'<small role="status"></small></div>' : ''
      const wheel = this.view === 'wheel'
      const legend = '<div class="ad-legend"><span>'+tile()+'核心能力</span><span>'+tile()+'一级能力点</span></div>'
      const views = '<div class="ad-views ad-modes" role="group" aria-label="能力图谱视图">'+
        [['honeycomb','能力蜂巢','skill'],['wheel','全部层级','layers']].map(([value,label,glyph]) =>
          '<button type="button" data-ad="'+value+'" aria-pressed="'+(this.view === value)+'">'+icon(glyph)+label+'</button>').join('')+'</div>'
      let stageContent
      if (wheel) {
        this.map = wheelLayout(this.graph,this.wheelFocus,this.level)
        this.wheelFocus = this.map.focus
        stageContent = '<div tabindex="0" class="ad-wheel-stage" aria-label="能力维度图谱画布">'+this.wheel(options.wheelPrev)+'</div>'
      } else {
        const groups = this.graph.map((item,i) => [{item,path:[i]},...item.children.map((child,j) => ({item:child,path:[i,j]}))])
        this.map = layout(groups,this.edit && info.nodes < model.limit,Math.min(1.6,this.clientWidth/Math.max(1,this.clientHeight-85)))
        this.map.baseWidth = this.map.width
        this.map.baseHeight = this.map.height
        const branch = this.drawBranch(options.branchAnimate)
        const drawing = this.board()+this.map.cells.map(cell => this.cell(cell)).join('')+branch
        stageContent = '<div tabindex="0" class="ad-scroll" aria-label="能力维度图谱画布"><div class="ad-paper"><div class="ad-honeycomb'+(this.branchPath?' ad-branch-open':'')+'" style="width:'+this.map.width+'px;height:'+this.map.height+'px">'+drawing+'</div></div></div>'
      }
      const course = '<label class="ad-depth ad-course">'+icon('book')+'<select aria-label="按课程查看"><option value="">全部课程</option>'+
        [...this.filtered.counts].sort((a,b)=>b[1]-a[1] || a[0].localeCompare(b[0],'zh')).map(([name,count])=>
          '<option value="'+safe(name)+'" '+(name===this.course?'selected':'')+'>'+safe(name)+'（'+count+'）</option>').join('')+'</select></label>'
      this.innerHTML = '<header class="ad-head">'+title+author+'<div class="ad-display">'+theme+course+'</div></header>'+
        '<div class="ad-work">'+editBar+'<section class="ad-stage">'+
        '<div class="ad-viewbar">'+views+'</div>'+stageContent+
        (wheel ? this.wheelControls(info.depth) : legend)+scale+'</section>'+detail+'</div>'
      if (wheel) {
        const wheelStage = this.querySelector('.ad-wheel-stage')
        this.fitWheel(false)
        this.bindWheelStage(wheelStage)
        if (options.wheelPrev) this.animateWheel(options.wheelPrev,600)
        else if (options.fresh) {
          const start = this.map.startAngle ?? -Math.PI / 2
          this.animateWheel(new Map(this.map.segments.map(s => [id(s.path),{inner:s.inner,outer:s.outer,start,end:start}])),900)
        }
        return
      }
      const scroll = this.querySelector('.ad-scroll')
      this.resizeCanvas(focus || undefined)
      root.MajorGraphPresentation?.enter(this,this.querySelector('.ad-honeycomb'),this.input.scope,this.view)
      this.querySelector('.ad-stage').addEventListener('wheel', event => {
        if (this.hasAttribute('data-page-zoomed')) return
        if (!event.ctrlKey && (!scroll.contains(event.target) || !event.deltaY)) return
        event.preventDefault()
        const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? scroll.clientHeight : 1
        const delta = event.deltaY * unit * (event.ctrlKey ? .01 : .002)
        if (delta) this.zoomAt(scroll,Math.exp(-Math.max(-.5,Math.min(.5,delta))),event.clientX,event.clientY)
      },{passive:false})
      this.bindTouchCanvas(scroll)
      scroll.onkeydown = event => {
        const target = event.target.closest('g[role="button"]')
        if (target && (event.key === 'Enter' || event.key === ' ')) {
          event.preventDefault()
          this.onClick({target,detail:1})
        }
      }
      scroll.onpointerover = event => {
        const cell = event.target.closest('.ad-cell[data-group]')
        if (cell && !this.branchPath) {
          const graph = cell.closest('.ad-honeycomb')
          graph.classList.add('ad-group-hover')
          graph.querySelectorAll('[data-group]').forEach(el => el.classList.toggle('ad-hot',el.dataset.group === cell.dataset.group))
        }
      }
      scroll.onpointerout = event => {
        if (event.target.closest('.ad-cell') && !event.relatedTarget?.closest?.('.ad-cell')) scroll.querySelector('.ad-honeycomb').classList.remove('ad-group-hover')
      }
      let drag
      scroll.onpointerdown = event => {
        if (event.pointerType !== 'mouse' || event.button !== 0) return
        cancelAnimationFrame(this.canvasFrame)
        this.suppressClick = false
        drag = {x:event.clientX,y:event.clientY,left:scroll.scrollLeft,top:scroll.scrollTop,scale:scroll.getBoundingClientRect().width/scroll.offsetWidth}
      }
      scroll.onpointermove = event => {
        if (!drag || !(event.buttons & 1)) { drag = null; return }
        if (!this.suppressClick && Math.hypot(event.clientX-drag.x,event.clientY-drag.y) < 4) return
        if (!this.suppressClick) {
          this.suppressClick = true
          scroll.setPointerCapture(event.pointerId)
          scroll.classList.add('ad-dragging')
        }
        scroll.scrollTo(drag.left + (drag.x - event.clientX)/drag.scale, drag.top + (drag.y - event.clientY)/drag.scale)
      }
      scroll.onpointerup = () => { drag = null }
      scroll.onlostpointercapture = () => { drag = null; scroll.classList.remove('ad-dragging') }
    }
    zoomAt(canvas,factor,x,y,previousX=x,previousY=y) {
      cancelAnimationFrame(this.canvasFrame)
      const board = canvas.querySelector('.ad-honeycomb')
      const before = board.getBoundingClientRect()
      if (!before.width || !before.height) return
      if (document.activeElement === document.body) canvas.focus({preventScroll:true})
      const fx = (previousX-before.left)/before.width
      const fy = (previousY-before.top)/before.height
      this.zoom = Math.max(Math.min(.12,this.fittedZoom),Math.min(3,(this.zoom ?? this.fittedZoom)*factor))
      this.resizeCanvas(this.canvasFocus(canvas))
      const after = board.getBoundingClientRect()
      const bounds = canvas.getBoundingClientRect()
      canvas.scrollBy((after.left+fx*after.width-x)*canvas.clientWidth/bounds.width,
        (after.top+fy*after.height-y)*canvas.clientHeight/bounds.height)
    }
    bindTouchCanvas(canvas) {
      let previous
      const position = touches => {
        const [a,b] = touches
        if (!a) return null
        if (!b) return {x:a.clientX,y:a.clientY,distance:0}
        return {x:(a.clientX+b.clientX)/2,y:(a.clientY+b.clientY)/2,distance:Math.hypot(b.clientX-a.clientX,b.clientY-a.clientY)}
      }
      canvas.ontouchstart = event => {
        if (this.hasAttribute('data-page-zoomed')) { previous = null; return }
        cancelAnimationFrame(this.canvasFrame)
        if (event.touches.length === 1) this.suppressClick = false
        if (event.touches.length > 1) this.suppressClick = true
        previous = position(event.touches)
      }
      canvas.addEventListener('touchmove',event => {
        if (this.hasAttribute('data-page-zoomed')) return
        const next = position(event.touches)
        if (!previous || !next) return
        if (!this.suppressClick && Math.hypot(next.x-previous.x,next.y-previous.y) < 4) return
        event.preventDefault()
        this.suppressClick = true
        if (next.distance && previous.distance) {
          this.zoomAt(canvas,next.distance/previous.distance,next.x,next.y,previous.x,previous.y)
        } else {
          const scale = canvas.getBoundingClientRect().width/canvas.offsetWidth
          canvas.scrollBy((previous.x-next.x)/scale,(previous.y-next.y)/scale)
        }
        previous = next
      },{passive:false})
      canvas.ontouchend = canvas.ontouchcancel = event => { previous = position(event.touches) }
    }
    returnToOverview() {
      if (this.view === 'wheel') {
        if (this.showDetail) this.clearOverlay()
        if (this.wheelFocus.length) {
          this.setWheelFocus([])
        } else {
          this.fitWheel(true)
        }
        this.querySelector('[data-ad="overview"]')?.focus({preventScroll:true})
        return
      }
      if (this.transitionBranch(null,{selected:null,focusSelector:'[data-ad="overview"]'})) return
      this.resetSelection()
      this.zoom = null
      this.render()
      this.querySelector('[data-ad="overview"]')?.focus({preventScroll:true})
    }
    canvasFocus(canvas) {
      return [
        (canvas.scrollLeft + canvas.clientWidth / 2) / Math.max(1,canvas.scrollWidth),
        (canvas.scrollTop + canvas.clientHeight / 2) / Math.max(1,canvas.scrollHeight),
      ]
    }
    resizeCanvas(focus) {
      const canvas = this.querySelector('.ad-scroll')
      const paper = this.querySelector('.ad-paper')
      const padding = getComputedStyle(paper)
      const width = canvas.clientWidth - parseFloat(padding.paddingLeft) - parseFloat(padding.paddingRight) - 2
      const height = canvas.clientHeight - parseFloat(padding.paddingTop) - parseFloat(padding.paddingBottom) - 2
      this.fittedZoom = Math.max(.002,Math.min(1,width/(this.map.viewBox?.width || this.map.width),height/(this.map.viewBox?.height || this.map.height)))
      const zoom = this.zoom ?? this.fittedZoom
      paper.firstElementChild.style.zoom = zoom
      if (this.map.viewBox && !focus) {
        const rect = paper.firstElementChild.getBoundingClientRect(), bounds = canvas.getBoundingClientRect()
        const box = this.map.viewBox
        canvas.scrollBy((rect.left - bounds.left + rect.width*(box.x+box.width/2)/this.map.width)*canvas.clientWidth/bounds.width - canvas.clientWidth/2,
          (rect.top - bounds.top + rect.height*(box.y+box.height/2)/this.map.height)*canvas.clientHeight/bounds.height - canvas.clientHeight/2)
      } else {
        const [x,y] = focus || [.5,.5]
        canvas.scrollTo(x * canvas.scrollWidth - canvas.clientWidth / 2,y * canvas.scrollHeight - canvas.clientHeight / 2)
      }
      this.querySelector('[data-ad="minus"]').disabled = zoom <= Math.min(.12,this.fittedZoom)
      this.querySelector('[data-ad="plus"]').disabled = zoom >= 3
    }
    transitionBranch(nextPath, options = {}) {
      if (this.view === 'wheel') return false
      const canvas = this.querySelector('.ad-scroll')
      const board = canvas?.querySelector('.ad-honeycomb')
      if (!canvas || !board || !this.map?.baseWidth) return false
      cancelAnimationFrame(this.canvasFrame)
      const motion = matchMedia('(prefers-reduced-motion: reduce)')
      const bounds = canvas.getBoundingClientRect()
      const beforeBoard = board.getBoundingClientRect()
      const startZoom = parseFloat(board.style.zoom) || this.fittedZoom || 1
      const startOffsetX = beforeBoard.left - bounds.left
      const startOffsetY = beforeBoard.top - bounds.top
      const scaleRatio = bounds.width / Math.max(1,canvas.clientWidth)
      this.branchPath = nextPath
      this.selected = 'selected' in options ? options.selected : nextPath
      this.showDetail = false
      this.zoom = null
      this.querySelector('.ad-detail')?.remove()
      this.map.width = this.map.baseWidth
      this.map.height = this.map.baseHeight
      this.map.viewBox = null
      const branchHtml = this.drawBranch(true)
      board.style.width = this.map.width + 'px'
      board.style.height = this.map.height + 'px'
      board.querySelector('.ad-board')?.setAttribute('viewBox','0 0 '+this.map.width+' '+this.map.height)
      board.classList.remove('ad-group-hover')
      board.classList.toggle('ad-branch-open',Boolean(this.branchPath))
      const branchKey = this.branchPath ? id(this.branchPath) : ''
      const selectedKey = this.selected ? id(this.selected) : ''
      board.querySelectorAll('.ad-cell').forEach(cell => {
        const nodeBtn = cell.querySelector('.ad-node[data-path]')
        if (!nodeBtn) return
        const pathKey = nodeBtn.dataset.path
        const isCore = cell.classList.contains('ad-core')
        const isOpen = Boolean(branchKey && branchKey === pathKey)
        const isAnchor = Boolean(this.branchPath && Number(pathKey.split('.')[0]) === this.branchPath[0] && (isCore || isOpen))
        cell.classList.toggle('ad-anchor',isAnchor)
        nodeBtn.setAttribute('aria-pressed',String(Boolean(selectedKey && selectedKey === pathKey)))
        const toggle = cell.querySelector('.ad-toggle')
        if (toggle) {
          toggle.setAttribute('aria-expanded',String(isOpen))
          const label = toggle.getAttribute('aria-label') || ''
          toggle.setAttribute('aria-label',(isOpen?'收起':'展开')+label.replace(/^(展开|收起)/,''))
        }
      })
      board.querySelectorAll('.ad-branch.ad-branch-leave').forEach(el => el.remove())
      const prevBranch = board.querySelector('.ad-branch')
      if (prevBranch) {
        if (motion.matches) {
          prevBranch.remove()
        } else {
          prevBranch.classList.remove('ad-branch-enter')
          prevBranch.classList.add('ad-branch-leave')
          prevBranch.setAttribute('aria-hidden','true')
          const cleanup = () => prevBranch.remove()
          prevBranch.addEventListener('animationend',cleanup,{once:true})
          setTimeout(cleanup,240)
        }
      }
      if (branchHtml) board.insertAdjacentHTML('beforeend',branchHtml)
      this.resizeCanvas()
      const toZoom = this.fittedZoom
      const toLeft = canvas.scrollLeft
      const toTop = canvas.scrollTop
      const afterBoard = board.getBoundingClientRect()
      const endOffsetX = afterBoard.left - bounds.left
      const endOffsetY = afterBoard.top - bounds.top
      const needsCamera = !motion.matches && (Math.abs(toZoom - startZoom) > .001 || Math.abs(endOffsetX - startOffsetX) > .5 || Math.abs(endOffsetY - startOffsetY) > .5)
      if (needsCamera) {
        const duration = 360
        const started = performance.now()
        const easeOut = t => 1 - Math.pow(1 - t, 3.5)
        const step = now => {
          const progress = motion.matches ? 1 : Math.min(1,(now - started) / duration)
          if (progress >= 1) {
            board.style.zoom = toZoom
            canvas.scrollTo(toLeft,toTop)
            this.canvasFrame = 0
            return
          }
          const ease = easeOut(progress)
          board.style.zoom = startZoom + (toZoom - startZoom) * ease
          const cur = board.getBoundingClientRect()
          const targetX = startOffsetX + (endOffsetX - startOffsetX) * ease
          const targetY = startOffsetY + (endOffsetY - startOffsetY) * ease
          canvas.scrollBy((cur.left - bounds.left - targetX) / scaleRatio,(cur.top - bounds.top - targetY) / scaleRatio)
          this.canvasFrame = requestAnimationFrame(step)
        }
        step(started)
      }
      if (options.focusSelector) this.querySelector(options.focusSelector)?.focus({preventScroll:true})
      return true
    }
    method(act, glyph, title, text) {
      return '<button type="button" data-ad="'+act+'" class="ad-method ad-method-'+act+'"><span class="ad-method-icon">'+icon(glyph)+'</span><span><strong>'+title+'</strong><small>'+text+'</small></span><span class="ad-go">'+icon('arrow')+'</span></button>'
    }
    drawBranch(animate = false) {
      if (!this.branchPath) return ''
      const key = id(this.branchPath)
      const anchor = this.map.cells.find(cell => cell.item && !cell.add && id(cell.item.path) === key)
      if (!anchor?.item.item.children.length) { this.branchPath = null; return '' }
      const parent = anchor.item.item
      const groupColor = palette[this.branchPath[0] % palette.length]
      const tree = branchLayout(parent,this.branchPath)
      const x = anchor.x + radius + 32
      const y = Math.max(0,anchor.y - tree.height/2)
      this.map.width = Math.max(this.map.width,x+tree.width+20)
      this.map.height = Math.max(this.map.height,y+tree.height+20)
      this.map.viewBox = {x:anchor.x-radius-8,y:Math.min(y,anchor.y-radius),width:tree.width+radius*2+49,height:Math.max(tree.height,radius*2+12)}
      const lines = tree.links.map(([parent,child]) => {
        const start = parent.x+tree.cardWidth, bend = (start+child.x)/2
        return '<path d="M'+start+' '+parent.y+'H'+bend+'V'+child.y+'H'+child.x+'"/>'
      }).join('')
      const cells = tree.nodes.map(node => {
        const path = id(node.path)
        const course = node.item.course
        const dim = this.course && !this.filtered.matches.has(path) && !this.filtered.expanded.has(path)
        return '<button type="button" data-ad="node" data-path="'+path+'" aria-pressed="'+(id(this.selected || []) === path)+'" class="ad-branch-node'+(dim?' ad-dim':'')+'" style="--ad-col-i:'+Math.max(0,node.path.length-3)+';left:'+node.x+'px;top:'+(node.y-tree.cardHeight/2)+'px" title="'+safe(node.item.name)+'">'+
          '<strong>'+safe(node.item.name)+'</strong>'+(course?'<small>'+safe(course)+'</small>':'')+'</button>'
      }).join('')
      const course = this.filtered.courses.get(key)
      const headings = Array.from({length:tree.depth},(_,i) => '<b style="left:'+(16+i*tree.column)+'px">'+(i+2)+' 级能力</b>').join('')
      return '<section class="ad-branch'+(animate?' ad-branch-enter':'')+'" aria-label="能力层级分支" style="--ad-branch-color:'+groupColor+';left:'+x+'px;top:'+y+'px;width:'+tree.width+'px;height:'+tree.height+'px">'+
        '<header><button type="button" class="ad-branch-title" data-ad="branch-detail" data-path="'+key+'">'+safe(parent.name)+'</button>'+
        (course?'<span>'+safe(course)+'</span>':'')+iconButton('close-branch','收起分支','close')+'</header>'+
        '<p title="'+safe(parent.description)+'">'+safe(parent.description || '一级能力点 · '+tree.nodes.length+' 个下级节点')+'</p>'+
        '<div class="ad-branch-labels">'+headings+'</div><svg aria-hidden="true" class="ad-branch-links" viewBox="0 0 '+tree.width+' '+tree.height+'">'+lines+'</svg>'+cells+'</section>'
    }
    wheel(previous) {
      const {segments,extent,hub} = this.map
      const parts = segments.map(segment => {
        const {path,node,inner,outer,start,end} = segment
        const key = id(path), level = path.length - 1, color = palette[path[0] % palette.length]
        const dim = this.course && !this.filtered.matches.has(key) && !this.filtered.expanded.has(key)
        const match = this.course && this.filtered.matches.has(key)
        const fadeIn = previous && !previous.has(key)
        const cls = 'ad-segment'+(level ? '' : ' ad-segment-core')+(level >= 2 ? ' ad-segment-thin' : '')+
          (dim ? ' ad-dim' : '')+(match ? ' ad-match' : '')+(fadeIn ? ' ad-segment-fadein' : '')
        return '<g class="'+cls+'" role="button" tabindex="0" aria-label="'+safe(levels[level]+' '+node.name)+'" aria-pressed="'+(id(this.selected || []) === key)+'" data-ad="wheel-node" data-path="'+key+'" style="--ad-segment-color:'+color+';--ad-core-fill:url(#'+this.graphId+'-'+(path[0]%palette.length)+');--ad-tint:'+([100,42,26,16,10,7,5][Math.min(level,6)])+'%">'+
          '<title>'+safe(node.name)+'</title><path class="ad-ws" d="'+segmentPath(inner,outer,start,end)+'"/>'+this.wheelLabel(segment)+'</g>'
      }).join('')
      const atRoot = !this.wheelFocus.length
      return '<svg class="ad-wheel" aria-label="六边形能力轮盘"><defs>'+this.gradients()+
        '<radialGradient id="'+this.graphId+'-halo"><stop offset="0" stop-color="var(--ad-wheel-halo)" stop-opacity="var(--ad-wheel-halo-a0)"/><stop offset=".78" stop-color="var(--ad-wheel-halo)" stop-opacity="var(--ad-wheel-halo-a1)"/><stop offset="1" stop-color="var(--ad-wheel-halo)" stop-opacity="0"/></radialGradient>'+
        '</defs><g class="ad-wheel-cam"><circle class="ad-wheel-halo" r="'+((extent || 362)+90).toFixed(1)+'" fill="url(#'+this.graphId+'-halo)"/>'+
        '<g class="ad-wheel-segments">'+parts+'</g>'+
        '<g class="ad-wheel-hub'+(atRoot?' ad-hub-root':'')+'" data-ad="wheel-up" role="button" tabindex="'+(atRoot?'-1':'0')+'" aria-label="'+(atRoot?'能力轮盘中心':'返回上一级')+'"><path d="'+hexPath(0,0,hub-2,10)+'"/><g class="ad-hub-label">'+this.hubLabel()+'</g></g></g></svg>'
    }
    setWheelCam(cam, anim = false) {
      this.wheelCam = cam
      const group = this.querySelector('.ad-wheel-cam')
      if (!group) return
      const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
      group.style.transition = anim && !reduced ? 'transform .55s cubic-bezier(.2,.7,.2,1)' : 'none'
      group.style.transform = 'translate('+cam.tx.toFixed(1)+'px,'+cam.ty.toFixed(1)+'px) scale('+cam.k.toFixed(4)+')'
      const minus = this.querySelector('[data-ad="minus"]')
      const plus = this.querySelector('[data-ad="plus"]')
      if (minus) minus.disabled = cam.k <= .305
      if (plus) plus.disabled = cam.k >= 2.995
    }
    fitWheel(anim = false) {
      const stage = this.querySelector('.ad-wheel-stage')
      if (!stage) return
      const rect = stage.getBoundingClientRect()
      if (rect.width < 40 || rect.height < 40) return
      const extent = (this.map?.extent || 362) + 30
      const span = extent * 2
      const padT = this.edit ? 16 : 14, padB = 46
      const k = Math.max(.3, Math.min(1.15, Math.min((rect.width - 48) / span, (rect.height - padT - padB) / span)))
      this.wheelFitted = true
      this.setWheelCam({k, tx:rect.width / 2, ty:padT + (rect.height - padT - padB) / 2}, anim)
    }
    zoomWheelAt(mx, my, factor, anim = false) {
      const k = Math.max(.3, Math.min(3, this.wheelCam.k * factor))
      const ratio = k / this.wheelCam.k
      this.wheelFitted = false
      this.setWheelCam({k, tx:mx - (mx - this.wheelCam.tx) * ratio, ty:my - (my - this.wheelCam.ty) * ratio}, anim)
    }
    bindWheelStage(stage) {
      const svg = stage.querySelector('.ad-wheel')
      if (!svg) return
      let drag = null
      const onMove = event => {
        if (!drag) return
        if (!drag.moved && Math.hypot(event.clientX - drag.x, event.clientY - drag.y) > 4) {
          drag.moved = true
          this.suppressClick = true
          svg.classList.add('ad-dragging')
        }
        if (drag.moved) {
          this.wheelFitted = false
          this.setWheelCam({k:this.wheelCam.k, tx:drag.tx + event.clientX - drag.x, ty:drag.ty + event.clientY - drag.y}, false)
        }
      }
      const onUp = () => {
        if (!drag) return
        const moved = drag.moved
        drag = null
        svg.classList.remove('ad-dragging')
        if (moved) setTimeout(() => { this.suppressClick = false }, 0)
      }
      root.addEventListener('pointermove', onMove)
      root.addEventListener('pointerup', onUp)
      root.addEventListener('pointercancel', onUp)
      this.unbindWheelDrag = () => {
        root.removeEventListener('pointermove', onMove)
        root.removeEventListener('pointerup', onUp)
        root.removeEventListener('pointercancel', onUp)
      }
      svg.addEventListener('pointerdown', event => {
        if (event.pointerType !== 'mouse' || event.button !== 0) return
        this.suppressClick = false
        drag = {x:event.clientX, y:event.clientY, tx:this.wheelCam.tx, ty:this.wheelCam.ty, moved:false}
      })
      svg.addEventListener('pointermove', event => {
        if (drag) return
        const seg = event.target.closest('.ad-segment')
        const key = seg ? seg.dataset.path : ''
        if (key !== this.hoverKey) this.highlightWheel(key)
      })
      svg.addEventListener('pointerleave', () => {
        if (this.hoverKey) this.highlightWheel('')
      })
      svg.addEventListener('dblclick', event => {
        const seg = event.target.closest('.ad-segment')
        if (!seg || this.edit) return
        event.preventDefault()
        const path = seg.dataset.path.split('.').map(Number)
        const node = nodeAt(this.graph, path)
        if (node?.children.length) this.setWheelFocus(path)
      })
      stage.addEventListener('wheel', event => {
        if (this.hasAttribute('data-page-zoomed')) return
        event.preventDefault()
        const rect = stage.getBoundingClientRect()
        const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? stage.clientHeight : 1
        const delta = event.deltaY * unit * (event.ctrlKey ? .01 : .0016)
        if (delta) this.zoomWheelAt(event.clientX - rect.left, event.clientY - rect.top, Math.exp(-Math.max(-.5, Math.min(.5, delta))), false)
      }, {passive:false})
      stage.onkeydown = event => {
        const target = event.target.closest('g[role="button"]')
        if (target && (event.key === 'Enter' || event.key === ' ')) {
          event.preventDefault()
          this.onClick({target, detail:1})
        }
      }
      let touchPrev = null
      const touchPos = touches => {
        const [a, b] = touches
        if (!a) return null
        if (!b) return {x:a.clientX, y:a.clientY, d:0}
        return {x:(a.clientX + b.clientX) / 2, y:(a.clientY + b.clientY) / 2, d:Math.hypot(b.clientX - a.clientX, b.clientY - a.clientY)}
      }
      stage.addEventListener('touchstart', event => {
        if (this.hasAttribute('data-page-zoomed')) { touchPrev = null; return }
        if (event.touches.length === 1) this.suppressClick = false
        if (event.touches.length > 1) this.suppressClick = true
        touchPrev = touchPos(event.touches)
      }, {passive:true})
      stage.addEventListener('touchmove', event => {
        if (this.hasAttribute('data-page-zoomed')) return
        const next = touchPos(event.touches)
        if (!touchPrev || !next) return
        if (!this.suppressClick && Math.hypot(next.x - touchPrev.x, next.y - touchPrev.y) < 4) return
        event.preventDefault()
        this.suppressClick = true
        const rect = stage.getBoundingClientRect()
        if (next.d && touchPrev.d) {
          this.zoomWheelAt(next.x - rect.left, next.y - rect.top, next.d / touchPrev.d, false)
        } else {
          this.wheelFitted = false
          this.setWheelCam({k:this.wheelCam.k, tx:this.wheelCam.tx + next.x - touchPrev.x, ty:this.wheelCam.ty + next.y - touchPrev.y}, false)
        }
        touchPrev = next
      }, {passive:false})
      stage.addEventListener('touchend', event => { touchPrev = touchPos(event.touches) }, {passive:true})
      stage.addEventListener('touchcancel', event => { touchPrev = touchPos(event.touches) }, {passive:true})
    }
    splitChinese(text, linesCount) {
      const ch = [...text], n = ch.length
      if (linesCount <= 1 || n < linesCount) return [text]
      const off = []
      let o = 0
      ch.forEach(c => { off.push(o); o = c === '与' ? 0 : o + 1 })
      const pen = p => ch[p] === '与' ? 0 : ch[p - 1] === '与' ? 1 : off[p] % 2 === 0 ? 2 : 12
      let best = null
      const search = (start, left, cuts) => {
        if (left === 1) {
          const ps = [0, ...cuts, n], ls = ps.slice(1).map((e, i) => e - ps[i])
          const sc = Math.max(...ls) * 10 + cuts.reduce((t, p) => t + pen(p), 0) + ls.filter(l => l === 1).length * 8
          if (!best || sc < best.sc) best = {sc, ps}
          return
        }
        for (let p = start + 1; p <= n - left + 1; p++) search(p, left - 1, [...cuts, p])
      }
      search(0, linesCount, [])
      return best.ps.slice(1).map((e, i) => ch.slice(best.ps[i], e).join(''))
    }
    pointInSegment(segment, x, y) {
      let t = Math.atan2(y, x)
      while (t < segment.start) t += 2 * Math.PI
      while (t > segment.start + 2 * Math.PI) t -= 2 * Math.PI
      const r = Math.hypot(x, y), m = 2.5 / Math.max(r, 1)
      const unit = Math.hypot(...hexPoint(1, t))
      return t >= segment.start + m && t <= segment.end - m && r >= segment.inner * unit + 2.5 && r <= segment.outer * unit - 2.5
    }
    wheelCoreLabel(segment, name) {
      const textWidth = (s, f) => [...s].reduce((sum, c) => sum + (c.codePointAt(0) > 255 ? f : f * .58), 0)
      const n = [...name].length
      for (const f of [12.5, 11.5, 10.5]) for (const k of [1, 2, 3]) {
        if (k > n) break
        const lines = this.splitChinese(name, k)
        const lh = f + 3, bw = Math.max(...lines.map(l => textWidth(l, f))) + 2, bh = lines.length * lh
        for (const ua of [.5, .4, .6, .3, .7, .22, .78]) for (const ur of [.5, .42, .58, .34, .66, .27, .73]) {
          const t = segment.start + (segment.end - segment.start) * ua
          const unit = Math.hypot(...hexPoint(1, t))
          const ri = segment.inner * unit, ro = segment.outer * unit, rr = ri + (ro - ri) * ur
          const cx = rr * Math.cos(t), cy = rr * Math.sin(t)
          let ok = true
          for (let i = 0; i <= 4 && ok; i++) {
            const px = cx - bw / 2 + bw * i / 4, py = cy - bh / 2 + bh * i / 4
            ok = this.pointInSegment(segment, px, cy - bh / 2) && this.pointInSegment(segment, px, cy + bh / 2) &&
              this.pointInSegment(segment, cx - bw / 2, py) && this.pointInSegment(segment, cx + bw / 2, py)
          }
          if (ok) {
            return '<text class="ad-wl" text-anchor="middle" font-size="'+f+'" transform="translate('+cx.toFixed(1)+' '+cy.toFixed(1)+')">'+
              lines.map((line, i) => '<tspan x="0" y="'+((i - (lines.length - 1) / 2) * lh + f * .35).toFixed(1)+'">'+safe(line)+'</tspan>').join('')+'</text>'
          }
        }
      }
      return ''
    }
    wheelLabel(segment) {
      const {node,mid,position,inner,outer,span,path,start} = segment
      const rawName = path.length === 1 && [...node.name].length > 6 ? node.name.replace(/能力$/, '') : node.name
      if (path.length === 1) {
        const horiz = this.wheelCoreLabel(segment, rawName)
        if (horiz) return horiz
      }
      const arc = Math.min(220, Math.hypot(...position) * Math.min(span,Math.PI) * .88)
      const thickness = (outer - inner)*.87
      const chars = [...rawName]
      const deg = mid*180/Math.PI
      const upright = angle => ((angle + 270) % 180 + 180) % 180 - 90
      const orientations = [[upright(deg+90),arc,thickness],[upright(deg),thickness,arc]]
      const render = (lines,angle,font) => {
        const labelWidth = Math.max(...lines.map(line => [...line].reduce((sum,c) => sum + (c.codePointAt(0)>255 ? 1 : .62),0)*font))
        const halfWidth = labelWidth/2+1, halfHeight = lines.length*(font+2)/2
        const rad = angle*Math.PI/180, cos = Math.cos(rad), sin = Math.sin(rad)
        for (const sx of [-1,0,1]) for (const sy of [-1,0,1]) {
          const x = position[0]+sx*halfWidth*cos-sy*halfHeight*sin
          const y = position[1]+sx*halfWidth*sin+sy*halfHeight*cos
          const t = Math.atan2(y,x), r = Math.hypot(x,y)
          const relative = ((t-start)%(2*Math.PI)+2*Math.PI)%(2*Math.PI)
          const unit = Math.hypot(...hexPoint(1,t))
          if (relative > span || r < (inner+2)*unit || r > (outer-2)*unit) return ''
        }
        return '<text class="ad-wl" text-anchor="middle" font-size="'+font+'" transform="translate('+position.map(v => v.toFixed(1)).join(' ')+') rotate('+angle.toFixed(1)+')">'+
          lines.map((line,i) => '<tspan x="0" y="'+((i-(lines.length-1)/2)*(font+2)+font*.34).toFixed(1)+'">'+safe(line)+'</tspan>').join('')+'</text>'
      }
      for (const font of [12.5,11.5,10.5]) {
        for (const [angle,width,height] of orientations) {
          const count = Math.floor((width-5)/font)
          if (count < 2 || height < font+3) continue
          const rowCount = chars.length > count ? 2 : 1
          if (rowCount === 2 && (height < 2*font+5 || chars.length > 2*count)) continue
          const split = Math.ceil(chars.length/rowCount)
          const label = render([chars.slice(0,split).join(''),chars.slice(split).join('')].filter(Boolean),angle,font)
          if (label) return label
        }
      }
      for (const [angle,width,height] of orientations.slice().sort((a,b) => b[1]-a[1])) {
        const limit = Math.min(chars.length,Math.floor((width-3)/10.5))
        for (const rows of [2,1]) {
          if (height < rows*12) continue
          for (let count=limit;count*rows>=4;count--) {
            const lines = rows === 2 ? [chars.slice(0,count).join(''),chars.slice(count,count*2-1).join('')] : [chars.slice(0,count-1).join('')]
            if (!lines.at(-1)) continue
            if (chars.length >= count*rows) lines[lines.length-1]+='…'
            const label = render(lines,angle,10.5)
            if (label) return label
          }
        }
      }
      return ''
    }
    hubLabel(path) {
      const active = path || this.wheelFocus
      const node = active.length ? nodeAt(this.graph,active) : null
      const info = model.stats(this.graph)
      const label = node ? node.name : this.graph.length+' 项核心能力'
      const letters = [...label]
      const lines = letters.length > 7 ? [letters.slice(0,7).join(''),letters.slice(7,14).join('')+(letters.length>14?'…':'')] : [label]
      const two = lines.length > 1
      const tag = node ? levels[active.length-1] : '能力轮盘'
      const course = path && this.filtered.courses.get(id(path))
      const desc = node ? model.stats(node.children).nodes : 0
      const up = !path && Boolean(node)
      const summary = path ? ((desc ? '下级 '+desc+' 项' : '没有下级') + (course ? ' · '+course : '')) :
        node ? '↑ 返回上一级' : '共 '+(info.nodes-this.graph.length)+' 项 · '+Math.max(1,info.depth-1)+' 级'
      const textWidth = s => [...s].reduce((sum, c) => sum + (c.codePointAt(0) > 255 ? 10.5 : 6.1), 0)
      let short = summary
      if (textWidth(short) > 102) {
        const chars = [...short]
        while (chars.length > 1 && textWidth(chars.join('') + '…') > 102) chars.pop()
        short = chars.join('') + '…'
      }
      return '<text text-anchor="middle" y="'+(two?-22:-15)+'" class="ad-hub-tag">'+safe(tag)+'</text>'+
        lines.map((line,i) => '<text text-anchor="middle" y="'+((two?1:4.5)+(i-(lines.length-1)/2)*16)+'" class="ad-hub-name">'+safe(line)+'</text>').join('')+
        '<text text-anchor="middle" y="'+(two?30:23)+'" class="ad-hub-tag'+(up?' ad-hub-up':'')+'">'+safe(short)+'</text>'
    }
    highlightWheel(key) {
      const wheel = this.querySelector('.ad-wheel')
      if (!wheel) return
      this.hoverKey = key
      wheel.classList.toggle('ad-tracing',Boolean(key))
      wheel.querySelectorAll('.ad-segment').forEach(el => {
        const other = el.dataset.path
        el.classList.toggle('ad-related',Boolean(key && (key === other || key.startsWith(other+'.') || other.startsWith(key+'.'))))
      })
      const hub = wheel.querySelector('.ad-hub-label')
      if (hub) hub.innerHTML = this.hubLabel(key ? key.split('.').map(Number) : null)
    }
    wheelControls(depth) {
      const max = Math.max(1,depth-1)
      const cur = Math.min(this.level,max)
      const buttons = Array.from({length:max},(_,i) => '<button type="button" data-ad="depth" data-level="'+(i+1)+'" aria-pressed="'+(i+1 === cur)+'" title="'+(i+1 === max ? '展开全部层级' : '只显示到第 '+(i+1)+' 级')+'" aria-label="显示到第 '+(i+1)+' 级">'+(i+1)+'</button>').join('')
      const crumb = this.wheelFocus.length ? '<span class="ad-wheel-dv"></span><nav class="ad-crumb" aria-label="分支路径"><button type="button" data-ad="wheel-focus" data-path="">全部</button>'+
        this.wheelFocus.map((_,i) => {
          const path = this.wheelFocus.slice(0,i+1), name = safe(nodeAt(this.graph,path).name)
          return '<i>›</i>'+(i === this.wheelFocus.length-1 ? '<strong title="'+name+'">'+name+'</strong>' : '<button type="button" data-ad="wheel-focus" data-path="'+id(path)+'">'+name+'</button>')
        }).join('')+'</nav>' : ''
      return '<div class="ad-wheel-control"><div class="ad-levels"><span>显示到</span><div class="ad-lvd">'+buttons+'</div><span>级</span></div>'+
        (crumb || '<small>单击查看描述 · 双击放大这一支 · 点中心返回上一级</small>')+'</div>'
    }
    currentWheelPositions() {
      return this.wheelPositions || new Map((this.map?.segments || []).map(s => [id(s.path),{inner:s.inner,outer:s.outer,start:s.start,end:s.end}]))
    }
    setWheelFocus(path) {
      const previous = this.currentWheelPositions()
      this.view = 'wheel'
      this.wheelFocus = path
      this.level = Math.max(this.level,path.length)
      this.branchPath = null
      this.selected = null
      this.showDetail = false
      this.zoom = null
      this.render({wheelPrev:previous})
    }
    animateWheel(previous, duration = 600) {
      const motion = matchMedia('(prefers-reduced-motion: reduce)')
      if (motion.matches) return
      const wheel = this.querySelector('.ad-wheel')
      if (!wheel) return
      const shapes = wheel.querySelectorAll('.ad-segment > .ad-ws')
      const positions = new Map()
      const tracks = []
      this.map.segments.forEach((end, i) => {
        const key = id(end.path)
        const old = previous.get(key)
        const current = old ? {inner:old.inner, outer:old.outer, start:old.start, end:old.end} :
          {inner:end.inner, outer:end.outer, start:end.start, end:end.end}
        positions.set(key, current)
        if (old && shapes[i]) tracks.push({start:old, end, current, shape:shapes[i]})
      })
      if (!tracks.length) return
      this.wheelPositions = positions
      const easeInOut = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2
      const started = performance.now()
      wheel.classList.add('ad-wheel-moving')
      const frame = now => {
        const progress = motion.matches ? 1 : Math.min(1, (now - started) / duration)
        const ease = easeInOut(progress)
        for (const {start, end, current, shape} of tracks) {
          current.inner = start.inner + (end.inner - start.inner) * ease
          current.outer = start.outer + (end.outer - start.outer) * ease
          current.start = start.start + (end.start - start.start) * ease
          current.end = start.end + (end.end - start.end) * ease
          shape.setAttribute('d', segmentPath(current.inner, current.outer, current.start, current.end))
        }
        if (progress < 1) this.wheelFrame = requestAnimationFrame(frame)
        else {
          wheel.classList.remove('ad-wheel-moving')
          this.wheelPositions = null
        }
      }
      frame(started)
    }
    openDetail(path) {
      this.selected = path
      this.showDetail = true
      this.querySelector('.ad-detail')?.remove()
      this.querySelector('.ad-work').insertAdjacentHTML('beforeend','<aside class="ad-detail" aria-label="能力培养详情">'+this.detailPanel()+'</aside>')
      const panel = this.querySelector('.ad-detail')
      const source = this.querySelector('[data-ad="'+(this.view==='wheel'?'wheel-node':'node')+'"][data-path="'+id(path)+'"]')
      const bounds = this.getBoundingClientRect()
      if (source) {
        const rect = source.getBoundingClientRect()
        if (rect.left + rect.width / 2 > bounds.left + bounds.width * .52) panel.classList.add('ad-detail-left')
      }
      this.querySelectorAll('[data-ad="wheel-node"], [data-ad="node"]').forEach(el => el.setAttribute('aria-pressed',String(el.dataset.path === id(path))))
    }
    clearOverlay() {
      if (this.showDetail) {
        const previous = id(this.selected || [])
        this.showDetail = false
        this.selected = null
        this.querySelector('.ad-detail')?.remove()
        this.querySelectorAll('[data-ad="wheel-node"], [data-ad="node"]').forEach(el => el.setAttribute('aria-pressed','false'))
        const target = previous ? '[data-path="'+previous+'"][aria-pressed]' : '[data-ad="hub"]'
        this.querySelector(target)?.focus({preventScroll:true})
      } else if (this.branchPath) {
        const previous = id(this.branchPath)
        const focusSelector = '[data-ad="node"][data-path="'+previous+'"]'
        if (!this.transitionBranch(null,{selected:null,focusSelector})) {
          this.branchPath = null; this.selected = null; this.zoom = null; this.render()
          this.querySelector(focusSelector)?.focus({preventScroll:true})
        }
      }
    }
    gradients() {
      const gradient = (name,first,last) => '<linearGradient id="'+this.graphId+'-'+name+'" x2="100%" y2="100%"><stop stop-color="'+first+'"/><stop offset="100%" stop-color="'+last+'"/></linearGradient>'
      return gradient('hub','#5679f1','#2b809a')+palette.map((color,i) => gradient(i,
        'color-mix(in srgb,'+color+' 85%,white)','color-mix(in srgb,'+color+' 76%,#142d60)')).join('')
    }
    board() {
      const {width,height} = this.map
      const origin = this.map.cells[0]
      const pitch = 2 * columnWidth
      const cells = [[0,0],[0,rowHeight],[columnWidth,rowHeight/2],[pitch,0],[pitch,rowHeight]]
      const background = cells.map(([x,y])=>hexPath(x,y,radius-3.8,0)).join('')
      return '<svg class="ad-board" viewBox="0 0 '+width+' '+height+'" aria-hidden="true"><defs>'+
        '<pattern id="'+this.graphId+'-board" x="'+origin.x+'" y="'+origin.y+'" width="'+pitch+'" height="'+rowHeight+'" patternUnits="userSpaceOnUse"><path class="ad-board-cell" d="'+background+'"/></pattern>'+
        this.gradients()+
        '</defs><rect width="100%" height="100%" fill="url(#'+this.graphId+'-board)"/></svg>'
    }
    cell({x,y,item,group,add}) {
      const index = group % palette.length
      const style = ' style="left:'+x+'px;top:'+y+'px;--ad-tile-color:'+(palette[index] || palette[0])+'"'
      if (!item) {
        const major = this.input.major || '当前专业'
        return '<div class="ad-cell ad-origin"'+style+'><button type="button" class="ad-node" data-ad="hub" aria-label="'+safe(major)+'专业能力概况">'+tile('url(#'+this.graphId+'-hub)')+
          '<span><strong>'+safe(major)+'</strong><small>专业能力</small></span></button></div>'
      }
      const {item:node,path} = item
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
      const open = this.branchPath && id(this.branchPath) === key
      const activeGroup = this.branchPath?.[0] === path[0] && (core || open) ? ' ad-anchor' : ''
      return '<div class="ad-cell '+(core?'ad-core':'ad-point')+(dim?' ad-dim':'')+activeGroup+'" data-group="'+group+'"'+style+'>'+
        '<button type="button" class="ad-node" data-ad="node" data-path="'+key+'" aria-label="'+safe(levels[depth-1]+' '+node.name)+'" title="'+safe(trail)+'" aria-pressed="'+Boolean(selected)+'">'+
        tile(core?'url(#'+this.graphId+'-'+index+')':'')+'<span><strong>'+safe(node.name)+'</strong>'+
        (course?'<small title="'+safe(course)+'">'+safe(course)+'</small>':core?'<small>'+children+' 项支撑能力</small>':depth>2?'<small>'+levels[depth-1]+'</small>':'')+'</span></button>'+
        (!core && children ? '<button type="button" class="ad-toggle" data-ad="branch" data-path="'+key+'" aria-label="'+(open?'收起':'展开')+safe(node.name)+'的下级能力" aria-expanded="'+Boolean(open)+'">'+children+'</button>' : '')+'</div>'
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
      const book = model.workbook(x,tree)
      if (tree.length) {
        const rows = [['专业',this.input.major],['图谱来源',this.source || '手动编制'],['编制依据',this.basis.method || this.basis.source || this.basis.fileName || this.source || '手动编制']]
        const sheet = x.utils.aoa_to_sheet(rows)
        sheet['!cols'] = [{wch:14},{wch:78}]
        x.utils.book_append_sheet(book,sheet,'编制依据')
      }
      x.writeFile(book,tree.length?'能力维度图谱.xlsx':'能力维度图谱导入模板.xlsx')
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
      this.persist(graph,this.source || '手动编制',true)
      if (add && !path.length) this.edit = true
      if (deleting) this.selected = path.length > 1 ? path.slice(0,-1) : graph.length ? [Math.min(path[0],graph.length-1)] : null
      else this.selected = add ? [...path,siblings.length-1] : path
      this.branchPath = this.selected?.length > 2 && this.view === 'honeycomb' ? this.selected.slice(0,2) : null
      this.wheelFocus = []
      this.level = Math.max(this.level,(this.selected?.length || 1)-1)
      this.close()
      this.render()
      if (!deleting) {
        const key = id(add ? [...path,siblings.length-1] : path)
        this.querySelector('[data-ad="node"][data-path="'+key+'"]')?.focus()
      }
    }
    onClick(event) {
      const target = event.target.closest('[data-ad]')
      if (!target) {
        if (!this.suppressClick && (event.target.closest('.ad-scroll') || event.target.closest('.ad-wheel-stage')) && !event.target.closest('.ad-branch') && (this.showDetail || this.branchPath)) this.clearOverlay()
        return
      }
      if (!this.contains(target)) return
      if (this.suppressClick && (target.closest('.ad-scroll') || target.closest('.ad-wheel-stage')) && event.detail) { this.suppressClick = false; return }
      if (this.readOnly && ['ai','import','generate','browser','local','replace','merge','apply','undo','edit','edit-selected','root','manual','child','add-support','remove','confirm-remove','save'].includes(target.dataset.ad)) return
      const key = target.dataset.path
      const path = key ? key.split('.').map(Number) : []
      try {
        switch (target.dataset.ad) {
          case 'overview': return this.returnToOverview()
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
            this.close(); this.edit = false; this.level = levels.length-1; this.zoom = null; this.resetSelection(); this.render()
            return
          }
          case 'undo': {
            const previous = this.history.at(-1)
            if (!previous) return
            this.persist(previous.tree,previous.source,previous.edited,previous.basis,false)
            this.history.pop()
            this.level = levels.length-1; this.resetSelection(); this.render()
            this.querySelector('[data-ad="undo"], [data-ad="root"], [data-ad="manual"]')?.focus()
            return
          }
          case 'course': return this.applyCourse(target.dataset.course)
          case 'honeycomb': case 'wheel': {
            const nextView = target.dataset.ad
            if (nextView === this.view) return
            this.view = nextView
            try { localStorage.setItem(this.storageKey+':view',this.view) } catch {}
            this.resetSelection(); this.zoom = null; this.render({fresh:this.view === 'wheel'})
            this.querySelector('[data-ad="'+this.view+'"]')?.focus({preventScroll:true})
            return
          }
          case 'wheel-focus': return this.setWheelFocus(path)
          case 'wheel-up':
            if (this.wheelFocus.length) this.setWheelFocus(this.wheelFocus.slice(0,-1))
            return
          case 'drill': return this.setWheelFocus(this.selected)
          case 'hub':
            if (this.branchPath) { this.branchPath = null; this.zoom = null; this.render() }
            return this.openDetail([])
          case 'relative': {
            if (this.view === 'wheel') {
              const previous = this.currentWheelPositions()
              const prevLevel = this.level, prevFocus = id(this.wheelFocus)
              this.level = Math.max(this.level,path.length-1)
              if (prevFocus && !key.startsWith(prevFocus+'.')) this.wheelFocus = path.slice(0,-1)
              if (this.level !== prevLevel || id(this.wheelFocus) !== prevFocus) this.render({wheelPrev:previous})
              this.openDetail(path)
              return
            }
            this.branchPath = path.length>=2 && nodeAt(this.graph,path.slice(0,2)).children.length ? path.slice(0,2) : null
            this.zoom = null; this.render({branchAnimate:Boolean(this.branchPath)}); this.openDetail(path)
            return
          }
          case 'depth': {
            const nextLevel = Number(target.dataset.level)
            if (nextLevel === this.level) return
            const previous = this.currentWheelPositions()
            this.level = nextLevel
            if (this.wheelFocus.length > this.level) this.wheelFocus = this.wheelFocus.slice(0,this.level)
            this.selected = null; this.showDetail = false; this.zoom = null; this.render({wheelPrev:previous})
            this.querySelector('[data-ad="depth"][data-level="'+this.level+'"]')?.focus({preventScroll:true})
            return
          }
          case 'wheel-node':
            if (this.edit) return this.editNode(path)
            if (event.detail >= 2) return
            if (this.showDetail && this.selected && id(this.selected) === key) return this.clearOverlay()
            this.openDetail(path)
            return
          case 'edit-selected': {
            const selected = this.selected
            this.edit = true; this.showDetail = false; this.render()
            return this.editNode(selected)
          }
          case 'cancel': return this.close()
          case 'view': case 'edit':
            this.edit = target.dataset.ad === 'edit'
            this.showDetail = false
            this.render()
            this.querySelector('.ad-author .ad-modes [aria-pressed="true"]').focus({preventScroll:true})
            return
          case 'close-branch':
            if (!this.transitionBranch(null,{selected:null})) {
              this.branchPath = null; this.selected = null; this.showDetail = false; this.zoom = null; this.render()
            }
            return
          case 'branch': case 'node': {
            const item = nodeAt(this.graph,path)
            if (this.edit && target.dataset.ad === 'node') return this.editNode(path)
            if (path.length === 2 && item.children.length) {
              const nextBranch = this.branchPath && id(this.branchPath) === key ? null : path
              const focusSelector = nextBranch ? '.ad-branch-title' : '[data-ad="node"][data-path="'+key+'"]'
              if (!this.transitionBranch(nextBranch,{focusSelector})) {
                this.branchPath = nextBranch
                this.zoom = null; this.showDetail = false; this.selected = this.branchPath; this.render({branchAnimate:Boolean(this.branchPath)})
                this.querySelector(focusSelector)?.focus({preventScroll:true})
              }
              return
            }
            if (path.length < 3 && this.branchPath) {
              if (!this.transitionBranch(null,{selected:null})) { this.branchPath = null; this.zoom = null; this.render() }
            }
            if (this.showDetail && this.selected && id(this.selected) === key) return this.clearOverlay()
            this.openDetail(path)
            return
          }
          case 'branch-detail':
            if (this.edit) return this.editNode(path)
            return this.openDetail(path)
          case 'hide-detail': return this.clearOverlay()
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
          case 'minus': case 'plus': {
            const factor = target.dataset.ad === 'plus' ? 1.25 : .8
            if (this.view === 'wheel') {
              const stage = this.querySelector('.ad-wheel-stage')
              if (stage) this.zoomWheelAt(stage.clientWidth / 2, stage.clientHeight / 2, factor, true)
              if (target.disabled) this.querySelector('[data-ad="overview"]')?.focus({preventScroll:true})
              return
            }
            const zoom = this.zoom ?? this.fittedZoom
            const canvas = this.querySelector('.ad-scroll')
            this.zoom = Math.max(Math.min(.12,this.fittedZoom),Math.min(3,zoom*factor))
            this.resizeCanvas(this.canvasFocus(canvas))
            if (target.disabled) this.querySelector('[data-ad="overview"]').focus({preventScroll:true})
            return
          }
        }
      } catch (e) {this.message(e.message)}
    }
    onChange(event) {
      if (event.target.matches('.ad-theme select')) {
        if (root.MajorGraphPresentation) root.MajorGraphPresentation.set(event.target.value,this,event.target)
        else {
          this.setTheme(event.target.value)
          try { root.localStorage.setItem(themeKey,event.target.value) } catch {}
        }
      } else if (event.target.matches('.ad-course select')) {
        this.applyCourse(event.target.value)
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
