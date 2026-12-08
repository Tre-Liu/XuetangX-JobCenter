;(function (root) {
  if (!root.customElements || customElements.get('professional-problem-graph')) return
  const model = root.ProfessionalProblemModel, fish = root.ProfessionalProblemFishbone, esc = fish.escape
  const getWings = () => root.ProfessionalProblemWings
  const button = (action,label,attrs='') => '<button type="button" data-pp="'+action+'" '+attrs+'>'+label+'</button>'
  const primary = 'class="pp-primary"'
  const tool = (action,title,label) => button(action,label,'aria-label="'+title+'" title="'+title+'"')
  const themeKey = 'professional-problem:theme', viewKey = 'professional-problem:view'
  const levels = fish.levels, pathKey = fish.pathKey, maxDepth = model.maxDepth || 5
  const pathAttr = path => path.join('.')
  const parsePath = value => value ? String(value).split('.').map(Number) : null
  const samePath = (a,b) => (a ? pathAttr(a) : '')===(b ? pathAttr(b) : '')
  const pointSelector = (i,path) => '.pp-scene [data-pp="point"][data-i="'+i+'"][data-path="'+pathAttr(path)+'"]'
  let instance = 0
  class ProfessionalProblemGraph extends HTMLElement {
    constructor() {
      super()
      this.spineId='pp-spine-'+(++instance)
      this.onClick = this.onClick.bind(this)
      this.onChange = this.onChange.bind(this)
      this.onStorage = e => { if (this.readOnly && (e.key===null || e.key===this.key)) this.load() }
      this.onUpdate = e => { if (this.readOnly && e.detail===this.key) this.load() }
    }
    get context() { return this.input }
    set context(value) {
      if (!value) return
      const previous = this.input
      this.input = value
      if (this.isConnected && (!previous || previous.scope!==value.scope || previous.major!==value.major)) this.load()
    }
    get readOnly() { return this.dataset.presentation==='results' }
    connectedCallback() {
      if (Object.hasOwn(this,'context')) {
        const value = this.context
        delete this.context
        this.input = value
      }
      this.input ||= root.AbilityDimensionModel.context(new URL(location.href))
      this.addEventListener('click',this.onClick)
      this.addEventListener('change',this.onChange)
      root.addEventListener('storage',this.onStorage)
      root.addEventListener('professional-problems-updated',this.onUpdate)
      if (!this.readOnly) {
        if (root.MajorGraphPresentation) this.stopTheme = root.MajorGraphPresentation.listen(value => {
          if (value==='auto') delete this.dataset.theme; else this.dataset.theme=value
          const select = this.querySelector('select[name=theme]')
          if (select) select.value = value
        })
        else try { const theme = localStorage.getItem(themeKey); if (['light','dark'].includes(theme)) this.dataset.theme=theme } catch {}
      }
      this.observer = new ResizeObserver(()=>{ if (this.fitted) this.fit() })
      this.load()
    }
    disconnectedCallback() {
      this.close()
      this.observer?.disconnect()
      this.removeEventListener('click',this.onClick)
      this.removeEventListener('change',this.onChange)
      root.removeEventListener('storage',this.onStorage)
      root.removeEventListener('professional-problems-updated',this.onUpdate)
      this.stopTheme?.()
    }
    load() {
      this.close()
      this.key = 'professional-problem:v1:'+this.input.scope
      this.original = model.localCases(this.input)
      this.items = this.original
      this.saved = null
      this.basis = null
      this.notice = ''
      try {
        this.saved = localStorage.getItem(this.key)
        if (this.saved!==null) {
          const data = JSON.parse(this.saved)
          this.items = model.normalize(data.problems)
          this.basis = data.basis
        }
      } catch { this.notice = '当前浏览器无法读取已保存的图谱。' }
      this.edit = false
      this.selected = null
      this.activeDim = null
      this.expanded = new Set()
      this.intro = true
      if (!this.viewMode) {
        try {
          const savedView = sessionStorage.getItem(viewKey)
          this.viewMode = ['wings','fishbone'].includes(savedView) ? savedView : 'wings'
        } catch { this.viewMode = 'wings' }
      }
      if (!getWings()) this.viewMode = 'fishbone'
      this.history = []
      this.fitted = true
      this.cam = {x:0,y:0,k:1}
      this.render()
    }
    persist(items,basis=this.basis,record=true) {
      if (this.readOnly) return
      const next = model.normalize(items)
      if (localStorage.getItem(this.key)!==this.saved) throw new Error('该图谱已在其他窗口更新，请刷新后再编辑。')
      const saved = JSON.stringify({problems:next,basis})
      try { localStorage.setItem(this.key,saved) } catch { throw new Error('保存失败，请检查浏览器存储空间。') }
      if (record) {
        this.history.push({items:this.items,basis:this.basis})
        if (this.history.length>50) this.history.shift()
      }
      this.saved = saved; this.items = next; this.basis = basis
      root.dispatchEvent(new CustomEvent('professional-problems-updated',{detail:this.key}))
    }
    render(focus) {
      this.observer?.disconnect()
      const count = this.items.reduce((n,c)=>n+c.points.length,0)
      const theme = this.dataset.theme || 'auto'
      const wings = getWings()
      const useWings = this.viewMode === 'wings' && Boolean(wings)
      const viewTabs = wings ? '<div class="pp-views" role="tablist" aria-label="图谱视图切换">'+
        button('switch-view','双翼汇聚','role="tab" data-view="wings" aria-selected="'+useWings+'"')+
        button('switch-view','鱼骨图','role="tab" data-view="fishbone" aria-selected="'+(!useWings)+'"')+
        '</div>' : ''
      const author = '<div class="pp-actions">'+viewTabs+'<div class="pp-modes" aria-label="图谱模式">'+
        button('view','查看','aria-pressed="'+!this.edit+'"')+button('edit','编辑','aria-pressed="'+this.edit+'"')+'</div>'+
        '<select name="theme" aria-label="图谱主题">'+[['auto','跟随系统'],['light','浅色'],['dark','深色']].map(([v,t])=>'<option value="'+v+'" '+(v===theme?'selected':'')+'>'+t+'</option>').join('')+'</select>'+
        button('import','模板导入')+button('ai','AI 创建',primary)+'</div>'
      const readOnlyHeaderRight = viewTabs ? '<div class="pp-actions">'+viewTabs+'</div>' : ''
      const stageLabel = useWings ? '专业问题双翼汇聚图画布' : '专业问题鱼骨图画布'
      const dimSummary = () => {
        const counts = new Map()
        for (const item of this.items) counts.set(item.dimension,(counts.get(item.dimension) || 0)+1)
        return [...counts.entries()].sort((a,b)=>(fish.meta(a[0]).order || 9)-(fish.meta(b[0]).order || 9))
      }
      const dims = dimSummary()
      if (this.activeDim && !dims.some(([d])=>d===this.activeDim)) this.activeDim = null
      const filterBar = this.items.length ? '<div class="pp-legend" role="group" aria-label="按问题来源聚焦">'+
        button('filter-dim','全部 <em>'+this.items.length+'</em>','data-dim="" aria-pressed="'+(!this.activeDim)+'" class="pp-filter-chip"')+
        dims.map(([dim,n])=>{
          const m = fish.meta(dim)
          return button('filter-dim','<i class="pp-dot" style="--dot:'+m.color+'"></i>'+esc(dim)+' <em>'+n+'</em>',
            'data-dim="'+esc(dim)+'" aria-pressed="'+(this.activeDim===dim)+'" class="pp-filter-chip'+(m.priority?' pp-filter-priority':'')+'"')
        }).join('')+'</div>' : '<div class="pp-legend pp-legend-static"><span>一级问题</span><span>二级问题</span></div>'
      this.innerHTML = '<header class="pp-header"><div class="pp-title"><h2>专业问题图谱</h2><p>'+this.items.length+' 个一级问题 · '+count+' 个二级问题</p></div>'+(this.readOnly?readOnlyHeaderRight:author)+'</header>'+
        (this.edit?'<div class="pp-editbar"><strong>编辑中</strong>'+button('add-core','添加一级问题',this.items.length>=model.limit?'disabled title="最多设置 '+model.limit+' 个一级问题"':'')+
          button('undo','撤销',this.history.length?'':'disabled')+button('view','完成编辑')+'</div>':'')+
        '<div class="pp-work" data-layout="'+(useWings?'wings':'fishbone')+'"><div class="pp-stage" tabindex="0" aria-label="'+stageLabel+'"><div class="pp-scene"></div></div>'+
        (this.items.length || this.edit ? filterBar+'<div class="pp-tools" aria-label="图谱缩放">'+tool('minus','缩小图谱','−')+
          '<output></output>'+tool('plus','放大图谱','＋')+tool('fit','适应画布','⛶')+'</div>' : '<div class="pp-empty"><strong>暂无专业问题图谱</strong>'+
          (this.readOnly?'':button('add-core','添加一级问题',primary))+'</div>')+
        '<div class="pp-status" role="status">'+esc(this.notice)+'</div></div>'
      if (this.items.length || this.edit) {
        const scene = this.querySelector('.pp-scene')
        const renderer = useWings ? wings : fish
        this.map = renderer.layout(this.items,this.edit,this.expanded)
        scene.style.width = this.map.width+'px'; scene.style.height = this.map.height+'px'
        scene.innerHTML = renderer.markup(this.map,this.items,this.input.major,this.spineId)
        this.bindCanvas()
        if (this.fitted) this.fit(); else this.paint()
        this.observer?.observe(this.querySelector('.pp-stage'))
        const intro = !useWings && this.intro && this.items.length && !this.edit && !root.matchMedia?.('(prefers-reduced-motion: reduce)').matches
        this.intro = false
        if (intro) {
          // Opening sequence: spine draws, bones grow, first-level cards rise, hub lands.
          scene.setAttribute('data-pp-intro','')
          clearTimeout(this.introTimer)
          this.introTimer = setTimeout(()=>scene.removeAttribute('data-pp-intro'),2600)
        } else if (this.items.length) root.MajorGraphPresentation?.enter(this,scene,this.input.scope,useWings?'wings':'fishbone')
        this.detail()
      }
      if (focus) this.querySelector(focus)?.focus({preventScroll:true})
    }
    fit() {
      const stage = this.querySelector('.pp-stage')
      if (!stage?.clientWidth || !stage.clientHeight || !this.map) return
      const pad = stage.clientWidth<600?10:24
      const k = Math.min(1.4,Math.max(stage.clientWidth-pad*2,8)/this.map.width,Math.max(stage.clientHeight-76,8)/this.map.height)
      this.cam = {k,x:(stage.clientWidth-this.map.width*k)/2,y:(stage.clientHeight-this.map.height*k)/2-7}
      this.minZoom = Math.min(.22,k)
      this.fitted = true
      this.paint()
    }
    zoom(factor,x,y) {
      const c = this.cam
      const k = Math.max(this.minZoom || .1,Math.min(3,c.k*factor))
      this.cam = {k,x:x-(x-c.x)*k/c.k,y:y-(y-c.y)*k/c.k}
      this.fitted = false; this.paint()
    }
    paint() {
      const {x,y,k} = this.cam, scene = this.querySelector('.pp-scene')
      scene.style.transform = 'translate('+x+'px,'+y+'px) scale('+k+')'
      this.querySelector('.pp-tools output').textContent = Math.round(k*100)+'%'
    }
    nodeAt(i,path) {
      let node = this.items[i]
      for (const k of path || []) node = node?.points?.[k]
      return node
    }
    // Expand/collapse a node while keeping its card at the same screen position.
    toggle(i,path,selection) {
      const key = pathKey(i,path)
      const selector = path.length ? pointSelector(i,path) : '.pp-scene [data-pp="core"][data-i="'+i+'"]'
      const before = this.querySelector(selector)
      const from = before ? {x:parseFloat(before.style.left),y:parseFloat(before.style.top)} : null
      const opening = !this.expanded.has(key)
      if (!opening) {
        const prefix = path.length ? key+'.' : key
        for (const k of [...this.expanded]) if (k===key || k.startsWith(prefix)) this.expanded.delete(k)
      } else this.expanded.add(key)
      if (selection!==undefined) this.selected = selection
      this.fitted = false
      this.render()
      const after = this.querySelector(selector)
      if (from && after) {
        this.cam.x += (from.x-parseFloat(after.style.left))*this.cam.k
        this.cam.y += (from.y-parseFloat(after.style.top))*this.cam.k
        this.paint()
      }
      this.keepInView(i)
      if (opening) {
        // Newly shown children slide in one after another.
        const base = pathAttr(path), depth = path.length+2
        const fresh = [...this.querySelectorAll('.pp-scene .pp-point[data-i="'+i+'"]')]
          .filter(el => Number(el.dataset.depth)===depth && (!base || el.dataset.path.startsWith(base+'.')))
        fresh.forEach((el,n) => { el.style.setProperty('--r',n); el.classList.add('pp-reveal') })
      }
    }
    // Pan (and if needed zoom out) so the whole branch of core i fits in the stage.
    keepInView(i) {
      const stage = this.querySelector('.pp-stage'), cards = [...this.querySelectorAll('.pp-scene .pp-card[data-i="'+i+'"]')]
      if (!stage || !cards.length) return
      const box = cards.reduce((b,el)=>{
        const x = parseFloat(el.style.left), y = parseFloat(el.style.top)
        return {l:Math.min(b.l,x-12),t:Math.min(b.t,y),r:Math.max(b.r,x+el.offsetWidth),b:Math.max(b.b,y+el.offsetHeight)}
      },{l:Infinity,t:Infinity,r:-Infinity,b:-Infinity})
      const pad = 16, bottom = 64, W = stage.clientWidth, H = stage.clientHeight
      let {x,y,k} = this.cam
      const fitK = Math.min((W-pad*2)/(box.r-box.l),(H-pad-bottom)/(box.b-box.t))
      if (k>fitK) {
        const nk = Math.max(this.minZoom || .1,Math.min(k,.6),fitK)  // keep text legible
        const cx = x+(box.l+box.r)/2*k, cy = y+(box.t+box.b)/2*k
        x = cx-(cx-x)*nk/k; y = cy-(cy-y)*nk/k; k = nk
      }
      const sl = x+box.l*k, sr = x+box.r*k, st = y+box.t*k, sb = y+box.b*k
      if (sl<pad) x += pad-sl; else if (sr>W-pad) x -= Math.min(sr-(W-pad),sl-pad)
      if (st<pad) y += pad-st; else if (sb>H-bottom) y -= Math.min(sb-(H-bottom),st-pad)
      this.cam = {x,y,k}; this.paint()
    }
    // Make sure all ancestors of a node are expanded so its card is visible.
    reveal(i,path) {
      let changed = false
      for (let n = 0; n < (path?.length || 0); n++) {
        const key = pathKey(i,path.slice(0,n))
        if (!this.expanded.has(key)) { this.expanded.add(key); changed = true }
      }
      return changed
    }
    bindCanvas() {
      const stage = this.querySelector('.pp-stage')
      const local = e => {
        const rect = stage.getBoundingClientRect()
        return {x:(e.clientX-rect.left)*stage.clientWidth/rect.width,y:(e.clientY-rect.top)*stage.clientHeight/rect.height}
      }
      const parts = [...stage.querySelectorAll('[data-i],[data-branch]')]
      let drag, hoveredBranch = null, suppressClick = false
      const syncHighlight = () => {
        for (const el of parts) {
          const dimmed = hoveredBranch!==null
            ? (el.dataset.i ?? el.dataset.branch)!==hoveredBranch
            : Boolean(this.activeDim && el.dataset.dim!==this.activeDim)
          el.classList.toggle('pp-dim',dimmed)
        }
      }
      this.syncHighlight = syncHighlight
      syncHighlight()
      const highlight = branch => {
        if (branch===hoveredBranch) return
        hoveredBranch=branch
        syncHighlight()
      }
      stage.onpointerdown = e => {
        if (e.button || !e.isPrimary) return
        const target = e.target.closest('button')
        suppressClick=false
        drag = {...local(e),id:e.pointerId,target,cam:{...this.cam},moved:false}
        const capture = target || stage
        capture.setPointerCapture(e.pointerId)
      }
      stage.onpointermove = e => {
        if (!drag) {
          if (e.pointerType!=='touch') highlight(e.target.closest('.pp-core,.pp-point')?.dataset.i ?? null)
          return
        }
        if (e.pointerId!==drag.id) return
        const p=local(e)
        if (!drag.moved && Math.hypot(p.x-drag.x,p.y-drag.y)<=4) return
        drag.moved=true;highlight(null);stage.classList.add('pp-dragging')
        this.fitted = false; this.cam = {...drag.cam,x:drag.cam.x+p.x-drag.x,y:drag.cam.y+p.y-drag.y}; this.paint()
      }
      stage.onpointerup = e=>{
        if (!drag || e.pointerId!==drag.id) return
        suppressClick=drag.moved
        if (!drag.moved && !drag.target && this.selected) this.select(null)
      }
      stage.onlostpointercapture = e=>{if (e.pointerId===drag?.id){drag=null;stage.classList.remove('pp-dragging')}}
      stage.onpointerleave = ()=>highlight(null)
      stage.addEventListener('click',e=>{
        if (suppressClick && e.detail) {e.stopPropagation();suppressClick=false}
      },true)
      stage.addEventListener('wheel',e=>{
        e.preventDefault(); const p=local(e); this.zoom(Math.exp(-e.deltaY*.002),p.x,p.y)
      },{passive:false})
      stage.onkeydown = e=>{
        const steps={ArrowUp:[0,45],ArrowDown:[0,-45],ArrowLeft:[45,0],ArrowRight:[-45,0]}
        if (steps[e.key]) {
          e.preventDefault(); this.fitted=false; this.cam.x+=steps[e.key][0];this.cam.y+=steps[e.key][1]; this.paint()
        } else if (e.key==='Escape') this.select(null)
      }
    }
    select(selection) {
      this.selected = selection
      this.detail()
      if (selection) this.querySelector('.pp-detail [data-pp=close-detail]')?.focus({preventScroll:true})
    }
    detail() {
      this.querySelector('.pp-detail')?.remove()
      const scene = this.querySelector('.pp-scene')
      scene.querySelectorAll('[aria-pressed]').forEach(el=>el.removeAttribute('aria-pressed'))
      const s = this.selected
      if (!s) return
      const hub = s.kind==='hub', core = this.items[s.i], point = s.kind==='point'
      const path = point ? s.path : null, depth = path ? path.length+1 : 1
      const node = point ? this.nodeAt(s.i,path) : core
      if (!hub && !node) { this.selected = null; return }
      const selector = '[data-pp="'+s.kind+'"]'+(hub?'':'[data-i="'+s.i+'"]')+(point?'[data-path="'+pathAttr(path)+'"]':'')
      scene.querySelector(selector)?.setAttribute('aria-pressed','true')
      const related = (list,kind,i,base=[]) => list.map((n,j)=>button(kind,esc(n.name),'data-i="'+(kind==='core'?j:i)+'" '+(kind==='point'?'data-path="'+pathAttr([...base,j])+'"':'')+' class="pp-related"')).join('')
      const parentPath = path && path.length>1 ? path.slice(0,-1) : null
      const parentLink = () => !point ? dimBadge(core.dimension) : parentPath
        ? button('point',esc(this.nodeAt(s.i,parentPath).name),'data-i="'+s.i+'" data-path="'+pathAttr(parentPath)+'"')
        : button('core',esc(core.name),'data-i="'+s.i+'"')
      const children = hub ? [] : node.points || []
      const dimBadge = dim => {
        const m = fish.meta(dim)
        return '<span class="pp-detail-badge'+(m.priority?' pp-detail-priority':'')+'" style="--branch:'+m.color+'">'+m.icon+esc(dim)+'</span>'
      }
      const dimDist = () => {
        const counts = new Map()
        for (const item of this.items) counts.set(item.dimension,(counts.get(item.dimension) || 0)+1)
        return [...counts.entries()].sort((a,b)=>(fish.meta(a[0]).order || 9)-(fish.meta(b[0]).order || 9))
          .map(([dim,n])=>'<span class="pp-detail-badge'+(fish.meta(dim).priority?' pp-detail-priority':'')+'" style="--branch:'+fish.meta(dim).color+'">'+fish.meta(dim).icon+esc(dim)+' · '+n+'</span>').join('')
      }
      const body = hub ? '<h3>'+esc(this.input.major)+'要解决的关键问题</h3><p>面向产业发展痛点与社会现实需求，梳理本专业通过课程体系与实践环节着力回应的关键问题。</p>'+
        (this.items.length?'<h4>问题来源分布</h4><div class="pp-detail-dims">'+dimDist()+'</div>':'')+'<h4>一级问题</h4>'+
        related(this.items,'core')+(this.basis?.materials?.length?'<h4>最近编制资料</h4><p>'+esc(this.basis.materials.join('、'))+'</p>':'') :
        '<div class="pp-parent">'+parentLink()+'</div><h3>'+esc(node.name)+'</h3><h4>问题描述</h4><p>'+esc(node.description || '暂无问题描述')+
        '</p><h4>答案描述</h4><p class="pp-answer">'+esc(node.answer || '暂无答案描述')+'</p><h4>编制依据</h4><p>'+esc(node.source || '待补充')+'</p>'+
        (children.length?'<h4>'+levels[depth]+'问题</h4>'+related(children,'point',s.i,path || []):'')
      this.querySelector('.pp-work').insertAdjacentHTML('beforeend','<aside class="pp-detail" aria-label="问题详情"><header><b>'+(hub?'专业问题概览':levels[depth-1]+'问题')+'</b>'+
        tool('close-detail','关闭问题详情','×')+'</header><section>'+body+'</section>'+
        (this.readOnly || hub?'':'<footer>'+button('edit-detail','编辑问题')+'</footer>')+'</aside>')
      const detail = this.querySelector('.pp-detail')
      detail.onkeydown = e=>{if(e.key==='Escape')detail.querySelector('button').click()}
    }
    close() {
      this.job?.abort()
      this.job=null; this.draft=null
      const d=this.querySelector('dialog')
      d?.close();d?.remove()
    }
    dialog(title,body,actions) {
      this.close()
      const d=document.createElement('dialog')
      d.className='pp-dialog';d.setAttribute('aria-label',title)
      d.innerHTML='<header><h3>'+esc(title)+'</h3>'+tool('cancel','关闭窗口','×')+'</header><section class="pp-body">'+body+'</section><footer><p role="alert"></p><div>'+actions+'</div></footer>'
      this.append(d)
      d.addEventListener('cancel',e=>{e.preventDefault();this.close()})
      d.showModal()
      return d
    }
    message(value) {
      const node=this.querySelector('.pp-dialog [role="alert"]') || this.querySelector('.pp-status')
      if(node)node.textContent=value
    }
    // path: null for a level-1 problem, otherwise indices below the core problem.
    editor(i,path,add,defaultDim) {
      const isPoint=path!=null,core=this.items[i],depth=isPoint?path.length+1:1
      if (!isPoint && add && this.items.length>=model.limit) throw new Error('每张图谱最多设置 '+model.limit+' 个一级问题。')
      const parent=isPoint?this.nodeAt(i,path.slice(0,-1)):null
      const item=add ? (defaultDim ? {dimension:defaultDim} : {}) : isPoint?this.nodeAt(i,path):core
      const rank=levels[depth-1]+'问题'
      const field=(name,title,value,limit,rows)=>'<label>'+title+(rows?'<textarea rows="'+rows+'" maxlength="'+limit+'" name="'+name+'">'+esc(value)+'</textarea>':
        '<input maxlength="'+limit+'" name="'+name+'" value="'+esc(value)+'" required>')+'</label>'
      const canChild=depth<maxDepth
      const links=(isPoint?button('editor-parent','返回'+levels[depth-2]+'问题','class="pp-editor-link"'):'')+
        (canChild?button('editor-child','添加'+levels[depth]+'问题','class="pp-editor-link" data-child'):'')
      const d=this.dialog((add?'添加':'编辑')+rank,(isPoint?'<p>所属'+levels[depth-2]+'问题 · '+esc(parent.name)+'</p>':'')+
        field('name','问题名称',item.name,160)+(isPoint?'':'<label>问题维度<select name="dimension">'+model.dimensions.map(v=>'<option '+(item.dimension===v?'selected':'')+'>'+v+'</option>').join('')+'</select></label>')+
        field('description','问题描述',item.description,3000,3)+field('answer','答案描述',item.answer,3000,3)+field('source','编制依据',item.source,1000,2)+
        '<div class="pp-editor-links">'+links+'</div>',
        (add?'':button('delete','删除问题','class="pp-danger"'))+button('cancel','取消')+button('save','保存',primary))
      const fields=[...d.querySelectorAll('[name]')]
      const signature=()=>JSON.stringify(fields.map(el=>el.value))
      const original=signature(), linkEls=[...d.querySelectorAll('.pp-editor-link')]
      const changed=()=>signature()!==original
      const labels=linkEls.map(el=>el.textContent)
      const updateLink=()=>linkEls.forEach((link,n)=>{
        link.disabled='child' in link.dataset && add && !d.querySelector('[name=name]').value.trim()
        link.textContent=(changed()?'保存并':'')+labels[n]
      })
      this.draft={i,path,add,changed}
      d.oninput=updateLink;updateLink();d.querySelector('[name=name]').focus()
    }
    save(remove=false) {
      const {i,path,add}=this.draft,items=structuredClone(this.items),point=path!=null
      let list=items, index=i
      if (point) {
        let parent=items[i]
        for (const k of path.slice(0,-1)) parent=parent.points[k]
        parent.points ||= []
        list=parent.points; index=path.at(-1)
      }
      if (remove) {
        list.splice(index,1)
        for (const k of [...this.expanded]) if (k.startsWith(i+'/')) this.expanded.delete(k)
      }
      else {
        const value=name=>this.querySelector('dialog [name="'+name+'"]').value.trim()
        const old=add?null:list[index]
        const item={name:value('name'),description:value('description'),answer:value('answer'),source:value('source') || '教师编制'}
        if (!point){item.dimension=value('dimension');item.points=old?.points || []}
        else if (old?.points?.length) item.points=old.points
        if (old && item.source===old.source && !item.source.startsWith('教师修订') &&
          ['name','dimension','description','answer'].some(key=>item[key]!==old[key])) item.source=('教师修订 · 原依据 '+item.source).slice(0,1000)
        if(add)list.push(item);else list[index]=item
      }
      this.persist(items);this.close();this.selected=null;this.edit=true;this.fitted=true
      this.render('.pp-editbar [data-pp=view]')
    }
    navigateEditor(parent) {
      const {i,path,changed}=this.draft
      const coreIndex=i ?? this.items.length
      if (changed()) this.save()
      if (parent) {
        const up=path.slice(0,-1)
        return this.editor(coreIndex,up.length?up:null,false)
      }
      const own=path || []
      const node=this.nodeAt(coreIndex,own)
      if (own.length && node?.points?.length) this.expanded.add(pathKey(coreIndex,own))
      this.editor(coreIndex,[...own,node?.points?.length || 0],true)
    }
    sourceList() {
      const ctx=this.input
      const names=(ctx.courses || []).map(c=>c.name || c)
      return [
        {id:'skills',name:'岗位能力资料',text:(ctx.skills || []).join('、')},
        {id:'courses',name:'课程体系',text:names.join('、')},
        {id:'plan',name:ctx.plan?.name || '培养方案',text:ctx.plan?.text},
      ].filter(s=>s.text)
    }
    author(kind) {
      const ai=kind==='ai', local=location.protocol==='file:'
      const sources=this.sourceList()
      const mode=this.items.length ? '<label>应用方式<select name="applymode"><option value="'+(ai?'add':'update')+'">'+(ai?'仅补充新问题':'补充与更新')+'</option><option value="replace">覆盖当前图谱</option></select></label>' : ''
      const tips=['以产业问题为重点','关注岗位技能变化','包含社会共性问题']
      const materials='<fieldset><legend>编制依据</legend>'+sources.map(s=>'<label class="pp-check"><input type="checkbox" name="sourceList" value="'+s.id+'" checked>'+esc(s.name)+'</label>').join('')+
        '<label>补充产业调研、岗位或课程资料<input type="file" name="materials" multiple accept=".pdf,.docx,.pptx,.txt,.md,.xlsx,.xls"></label>'+
        '<p>最多 5 份，每份 10 MB。生成时将所选资料的正文摘录发送至生成服务。</p></fieldset>'+
        '<label>编制规模<select name="scale"><option value="lite">精简</option><option selected value="standard">标准</option><option value="detailed">详细</option></select></label>'+
        '<label>编制重点<textarea name="focus" rows="3" maxlength="3000" placeholder="说明优先梳理的产业环节、岗位或课程"></textarea></label>'+
        '<div class="pp-chips">'+tips.map((t,i)=>button('chip',t,'data-tip="'+i+'"')).join('')+'</div>'
      const body=ai?(local?'<p>联网生成可在平台服务页面使用。当前可以整理本专业已有的课程与岗位资料。</p>':materials):
        '<p>一级问题表填写问题维度、描述与答案。二级问题表通过所属一级问题名称关联，三至五级问题在下级问题表中按上级问题路径关联。</p><div class="pp-chips">'+button('template','下载 Excel 模板')+
        (this.items.length?button('export','导出当前图谱'):'')+'</div><label>选择 Excel 工作簿<input type="file" name="workbook" accept=".xlsx,.xls"></label>'
      this.dialog(ai?'AI 创建专业问题图谱':'模板导入专业问题图谱',body+mode+'<div class="pp-preview" aria-live="polite"></div>',
        button('cancel','取消')+(ai && this.original.length?button('local','按课程与岗位资料整理'):'')+(ai && !local?button('generate','生成草稿',primary):''))
      this.draft={kind}
    }
    showPreview() {
      const d=this.querySelector('dialog'), draft=this.draft
      const mode=d.querySelector('[name=applymode]')?.value || 'replace'
      const result=model.preview(this.items,draft.rows,mode,draft.origin)
      draft.result=result; draft.mode=mode
      const count=result.items.reduce((n,c)=>n+c.points.length,0)
      d.querySelector('.pp-preview').innerHTML='<h4>图谱预览</h4><p>'+result.items.length+' 个一级问题 · '+count+' 个二级问题 · '+result.changed+' 项可应用</p>'+
        (result.issues.length?'<details class="pp-issues" open><summary>需关注的内容（'+result.issues.length+'）</summary><ul>'+result.issues.map(s=>'<li>'+esc(s)+'</li>').join('')+'</ul></details>':'')+
        result.items.map(c=>'<details><summary>'+esc(c.name)+' · '+esc(c.dimension)+'</summary><p>'+esc(c.description)+'</p><p>'+esc(c.answer)+'</p>'+
          c.points.map(p=>'<div><strong>'+esc(p.name)+'</strong><p>'+esc(p.description)+'</p><p>'+esc(p.answer)+'</p></div>').join('')+'</details>').join('')
      d.querySelector('footer div').innerHTML=button('cancel','取消')+button('apply',mode==='replace' && this.items.length?'替换当前图谱':'应用到图谱',primary+(result.changed?'':' disabled'))
      this.message('')
    }
    async readWorkbook(file) {
      const d=this.querySelector('dialog'), draft=this.draft,token=Symbol()
      draft.token=token; draft.result=null; draft.rows=null
      d.querySelector('.pp-preview').replaceChildren()
      d.querySelector('footer div').innerHTML=button('cancel','取消')
      this.message('')
      if (!file)return
      try {
        if(!/\.xlsx?$/i.test(file.name) || file.size>4*1024*1024)throw new Error('请选择 4 MB 以内的 Excel 工作簿。')
        if(!root.XLSX)throw new Error('Excel 组件未加载，请刷新后重试。')
        const bytes=await file.arrayBuffer()
        if(this.draft!==draft || draft.token!==token)return
        draft.origin='模板导入 · '+file.name
        draft.basis={materials:[file.name]}
        draft.rows=model.parseWorkbook(root.XLSX,root.XLSX.read(bytes,{type:'array'}))
        this.showPreview()
      } catch(error){if(this.draft===draft && draft.token===token)this.message(error.message)}
    }
    async generate() {
      if(this.job)return
      const d=this.querySelector('dialog'),draft=this.draft,controller=new AbortController()
      this.job=controller
      const selected=new Set([...d.querySelectorAll('[name=sourceList]:checked')].map(el=>el.value))
      const sources=this.sourceList().filter(s=>selected.has(s.id)).map(s=>({name:s.name.slice(0,180),text:s.text.slice(0,6000)}))
      const files=d.querySelector('[name=materials]').files
      const major=this.input.major,focus=d.querySelector('[name=focus]').value.trim(),scale=d.querySelector('[name=scale]').value
      const inputs=[...d.querySelectorAll('input,textarea,select,button:not([data-pp=cancel])')]
      inputs.forEach(el=>el.disabled=true)
      let success=false
      try {
        this.message('正在整理编制资料…')
        sources.push(...await root.AbilityDimensionModel.readMaterials(files))
        if(this.draft!==draft)return
        if(!sources.length)throw new Error('请选择编制依据或添加补充资料。')
        this.message('正在生成问题与答案…')
        const res=await fetch('/api/professional-problem',{method:'POST',headers:{'content-type':'application/json'},signal:controller.signal,body:JSON.stringify({major,focus,scale,sources})})
        if(!res.ok)throw new Error(res.status===503?'当前服务未配置生成模型。可按已有课程与岗位资料整理。':'生成服务暂不可用，请稍后重试。')
        const data=await res.json()
        if(this.draft!==draft)return
        if(data.major!==major)throw new Error('返回的专业与当前专业不一致。')
        draft.origin='AI 编制建议 · 待审核'
        draft.basis={model:data.model,materials:sources.map(s=>s.name),focus,scale}
        const basis=(draft.origin+'。编制资料：'+sources.map(s=>s.name).join('、')).slice(0,1000)
        const items=model.generated({problems:data.problems})
        for(const c of items)for(const n of [c,...c.points])n.source=basis
        draft.rows=model.rowsFor(items)
        this.showPreview()
        success=true
      }catch(error){if(this.draft===draft)this.message(error.message)}
      finally{
        if(this.job===controller)this.job=null
        if(this.draft===draft)inputs.forEach(el=>el.disabled=success && el.name!=='applymode')
      }
    }
    apply(confirmed=false) {
      const draft=this.draft
      if(!draft?.result?.changed)return
      if(!confirmed && draft.mode==='replace' && this.items.length) {
        this.dialog('替换专业问题图谱','<p>确认用预览中的 '+draft.result.items.length+' 个一级问题及其二级问题替换当前图谱？</p>',
          button('cancel','取消')+button('confirm-apply','确认替换','class="pp-danger"'))
        this.draft=draft;return
      }
      this.persist(draft.result.items,{...draft.basis,updatedAt:new Date().toISOString()})
      this.close();this.selected=null;this.fitted=true;this.notice='图谱已保存';this.render()
    }
    onChange(e) {
      if(this.readOnly)return
      const el=e.target
      try {
        if(el.name==='theme') {
          if (root.MajorGraphPresentation) root.MajorGraphPresentation.set(el.value,this,el)
          else {
            if(el.value==='auto')delete this.dataset.theme;else this.dataset.theme=el.value
            try{localStorage.setItem(themeKey,el.value)}catch{}
          }
        }else if(el.name==='workbook')void this.readWorkbook(el.files[0])
        else if(el.name==='applymode' && this.draft?.rows)this.showPreview()
      }catch(error){this.message(error.message)}
    }
    onClick(e) {
      const el=e.target.closest('button[data-pp]')
      if(!el || !this.contains(el))return
      const a=el.dataset.pp,i=Number(el.dataset.i),path=parsePath(el.dataset.path)
      try {
        if(a==='toggle') {
          this.toggle(i,path || [])
          return this.querySelector('.pp-scene [data-pp="toggle"][data-i="'+i+'"][data-path="'+pathAttr(path || [])+'"]')?.focus({preventScroll:true})
        }
        if(['hub','core','point'].includes(a)) {
          const point=a==='point'
          if(point && !path)return
          if(this.edit && a!=='hub')return this.editor(i,point?path:null,false)
          const selected=this.selected, inScene=Boolean(el.closest('.pp-scene'))
          const same=selected?.kind===a && (a==='hub' || (selected.i===i && samePath(selected.path,path)))
          const next=inScene && same ? null : {kind:a,i,path:point?path:null}
          // Clicking a card with sub-questions expands or collapses it.
          if(a!=='hub' && inScene && this.nodeAt(i,point?path:[])?.points?.length && this.viewMode!=='wings') {
            this.toggle(i,point?path:[],next)
            return this.querySelector(point?pointSelector(i,path):'.pp-scene [data-pp="core"][data-i="'+i+'"]')?.focus({preventScroll:true})
          }
          if(point && !inScene && this.viewMode!=='wings' && this.reveal(i,path)) {
            this.fitted=false;this.selected=next;this.render()
            return this.querySelector('.pp-detail [data-pp=close-detail]')?.focus({preventScroll:true})
          }
          return this.select(next)
        }
        if(a==='close-detail') {
          const s=this.selected;this.select(null)
          this.querySelector('.pp-scene [data-pp="'+s.kind+'"]'+(s.kind==='hub'?'':'[data-i="'+s.i+'"]')+(s.kind==='point'?'[data-path="'+pathAttr(s.path)+'"]':''))?.focus({preventScroll:true})
          return
        }
        if(a==='switch-view') {
          const next = el.dataset.view
          if (!['wings','fishbone'].includes(next) || next===this.viewMode) return
          this.viewMode = next
          this.intro = true
          try { sessionStorage.setItem(viewKey,next) } catch {}
          this.fitted = true
          return this.render('.pp-views [data-view="'+next+'"]')
        }
        if(a==='filter-dim') {
          const next = el.dataset.dim || null
          this.activeDim = this.activeDim===next ? null : next
          this.querySelectorAll('.pp-filter-chip').forEach(btn=>btn.setAttribute('aria-pressed',String((btn.dataset.dim || null)===this.activeDim)))
          this.syncHighlight?.()
          return
        }
        if(a==='fit')return this.fit()
        if(['minus','plus'].includes(a)) {
          const stage=this.querySelector('.pp-stage')
          return this.zoom(a==='plus'?1.2:1/1.2,stage.clientWidth/2,stage.clientHeight/2)
        }
        if(this.readOnly)return
        switch(a) {
          case 'view':case 'edit':
            this.edit=a==='edit';this.selected=null;this.fitted=true;this.notice='';return this.render('.pp-modes [aria-pressed=true]')
          case 'edit-detail':{
            const {i,path}=this.selected
            this.edit=true;this.selected=null;this.fitted=true;this.render()
            return this.editor(i,path ?? null,false)
          }
          case 'editor-parent':return this.navigateEditor(true)
          case 'editor-child':return this.navigateEditor(false)
          case 'add-core':return this.editor(null,null,true,el.dataset.defaultDim)
          case 'add-point':return this.editor(i,path || [this.items[i].points.length],true)
          case 'save':return this.save()
          case 'delete':{
            const draft=this.draft
            const target=draft.path==null?null:this.nodeAt(draft.i,draft.path)
            this.dialog('删除问题',draft.path==null?'<p>删除这个一级问题及其全部下级问题？</p>':target?.points?.length?'<p>删除这个问题及其全部下级问题？</p>':'<p>删除这个'+levels[draft.path.length]+'问题？</p>',button('cancel','取消')+button('confirm-delete','确认删除','class="pp-danger"'))
            this.draft=draft;return
          }
          case 'confirm-delete':return this.save(true)
          case 'undo':{
            const prev=this.history.at(-1)
            if(!prev)return
            this.persist(prev.items,prev.basis,false);this.history.pop();this.selected=null;this.fitted=true;this.notice='已撤销上一步';return this.render('.pp-editbar [data-pp=view]')
          }
          case 'cancel':return this.close()
          case 'import':case 'ai':return this.author(a)
          case 'chip':{
            const input=this.querySelector('[name=focus]')
            input.value=[input.value.trim(),el.textContent].filter(Boolean).join('；').slice(0,3000);input.focus();return
          }
          case 'generate':return void this.generate()
          case 'local':
            this.draft.rows=model.rowsFor(this.original);this.draft.origin='教研拟题 · 待审核';this.draft.basis={materials:['课程体系','岗位能力资料']}
            this.querySelectorAll('.pp-dialog fieldset input, .pp-dialog [name=scale], .pp-dialog [name=focus], .pp-chips button').forEach(el=>el.disabled=true)
            return this.showPreview()
          case 'template':case 'export':{
            if(!root.XLSX)throw new Error('Excel 组件未加载，请刷新后重试。')
            return root.XLSX.writeFile(model.workbook(root.XLSX,a==='export'?this.items:[]),a==='export'?'专业问题图谱.xlsx':'专业问题图谱导入模板.xlsx')
          }
          case 'apply':return this.apply()
          case 'confirm-apply':return this.apply(true)
        }
      }catch(error){this.message(error.message)}
    }
  }
  customElements.define('professional-problem-graph',ProfessionalProblemGraph)
})(globalThis)
