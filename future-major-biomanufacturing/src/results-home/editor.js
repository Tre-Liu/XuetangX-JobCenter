/* Shared settings for the Vue and file-based results entries. No remote writes. */
;(function (root) {
  if (root.ResultsPageEditor) return
  const KEY = 'imu-biomanuf-results-settings-v1'
  const VIEW_THEME_KEY = 'imu-biomanuf-view-theme-v1'
  const appearance = '<svg viewBox="0 0 24 24" width="17" height="17" aria-hidden="true"><circle cx="12" cy="12" r="8" fill="none" stroke="currentColor" stroke-width="1.7"/><path d="M12 4a8 8 0 0 1 0 16Z" fill="currentColor"/></svg>'
  let homeDefaults = {}
  const esc = (v = '') => String(v).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
  const copy = v => JSON.parse(JSON.stringify(v))
  const VALID_LAYOUTS = ['future', 'future2', 'future3', 'future4']
  const resolveDefaultLayout = (hint) => VALID_LAYOUTS.includes(hint) ? hint : 'future2'
  const storageKeyFor = (defaultLayout) => {
    const layout = resolveDefaultLayout(defaultLayout)
    return layout === 'future2' ? KEY : `${KEY}:${layout}`
  }
  const load = (defaultLayout) => { try { return JSON.parse(root.localStorage.getItem(storageKeyFor(defaultLayout)) || '{}') } catch { return {} } }
  const DEFAULT_FUTURE_MODULES = [
    { id: 'talent', label: '人才培养', visible: true },
    { id: 'problem', label: '问题中心', visible: true },
    { id: 'resource', label: '资源中心', visible: true },
    { id: 'learning', label: '学习中心', visible: true },
    { id: 'literacy', label: '素养中心', visible: true },
    { id: 'industry', label: '产教中心', visible: true },
    { id: 'sharing', label: '开放共享中心', visible: false },
    { id: 'decision', label: '数据决策中心', visible: true },
  ]
  const defaults = { theme:'dark', layout:'future2', title:'', titleEn:'', description:'', descriptionEn:'', logo:'', crest:'', nav:[], modules:[{id:'overview',label:'专业全局概览',visible:true},{id:'teachers',label:'专业教师团队',visible:false}], futureModules:copy(DEFAULT_FUTURE_MODULES), dataSource:'construction', guideName:'智慧专业领航员', welcome:'你好！我是智慧专业领航员。我可以为你解答本专业的相关问题，欢迎随时向我提问～', questions:['本专业的人才培养目标是什么？','本专业核心课程有哪些？','本专业面向的就业方向与发展赛道有哪些？'], customTexts:{} }
  function normalizeTextValue(value, multiline = false) {
    const str = String(value ?? '').replace(/\r\n?/g, '\n')
    if (multiline) return str.replace(/\n{3,}/g, '\n\n').trim().slice(0, 1200)
    return str.replace(/\s+/g, ' ').trim().slice(0, 160)
  }
  function sanitizeCustomTexts(raw) {
    const out = {}
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return out
    for (const [k, v] of Object.entries(raw)) {
      if (typeof k === 'string' && k.trim() && k.length <= 120 && typeof v === 'string') {
        const trimmed = v.replace(/\r\n?/g, '\n').trim().slice(0, 2000)
        if (trimmed) out[k] = trimmed
      }
    }
    return out
  }
  function normalize(value, defaultLayout) {
    const fallbackLayout = resolveDefaultLayout(defaultLayout)
    const raw=value && typeof value==='object' && !Array.isArray(value) ? value : {}
    const s=copy(defaults)
    for(const key of ['title','titleEn','description','descriptionEn','logo','crest','guideName','welcome']) if(typeof raw[key]==='string') s[key]=raw[key]
    s.theme=raw.theme==='light'?'light':'dark';s.layout=VALID_LAYOUTS.includes(raw.layout)?raw.layout:fallbackLayout;s.dataSource=raw.dataSource==='training'?'training':'construction'
    if (Array.isArray(raw.nav)) {
      s.nav = raw.nav
        .filter(n => n && typeof n.id === 'string' && n.id !== '课程群图谱' && typeof n.label === 'string' && n.label.trim())
        .map(n => ({ id: n.id, label: n.label, visible: n.visible !== false }))
    }
    const legacyEngine = s.nav.findIndex(item => item.id === '知识领域图谱')
    if (legacyEngine !== -1) {
      if (s.nav.some(item => item.id === '专业引擎')) s.nav.splice(legacyEngine, 1)
      else s.nav[legacyEngine] = { ...s.nav[legacyEngine], id: '专业引擎', label: '专业引擎' }
    }
    if(Array.isArray(raw.modules)) { s.modules=raw.modules.filter(n=>n && defaults.modules.some(m=>m.id===n.id)).map(n=>({...defaults.modules.find(m=>m.id===n.id),visible:n.visible!==false})); for(const m of defaults.modules) if(!s.modules.some(n=>n.id===m.id))s.modules.push({...m}) }
    if(Array.isArray(raw.futureModules)) {
      const seen=new Set()
      s.futureModules=[]
      for(const n of raw.futureModules) {
        if(!n || typeof n.id!=='string' || seen.has(n.id)) continue
        const def=defaults.futureModules.find(m=>m.id===n.id)
        if(!def) continue
        seen.add(n.id)
        s.futureModules.push({...def,visible:n.visible!==false})
      }
      for(const m of defaults.futureModules) if(!seen.has(m.id)) s.futureModules.push({...m})
    }
    if(Array.isArray(raw.questions)) s.questions=defaults.questions.map((q,i)=>typeof raw.questions[i]==='string' && raw.questions[i].trim()?raw.questions[i]:q)
    s.customTexts = sanitizeCustomTexts(raw.customTexts)
    return s
  }
  function read(defaultLayout) { return normalize(load(defaultLayout), defaultLayout) }
  function syncDomTexts(customTexts, skipEl = null) {
    if (!root.document) return
    const active = root.document.activeElement
    root.document.querySelectorAll('[data-results-text-key]').forEach(el => {
      if (el === skipEl || el === active) return
      const key = el.dataset.resultsTextKey
      const fallback = el.dataset.resultsTextDefault ?? ''
      const next = customTexts && Object.prototype.hasOwnProperty.call(customTexts, key) && customTexts[key] ? customTexts[key] : fallback
      if (el.textContent !== next) el.textContent = next
    })
  }
  function syncKeyInDom(key, value, skipEl = null) {
    if (!root.document) return
    const active = root.document.activeElement
    root.document.querySelectorAll('[data-results-text-key]').forEach(el => {
      if (el.dataset.resultsTextKey !== key || el === skipEl || el === active) return
      if (el.textContent !== value) el.textContent = value
    })
  }
  function getText(key, fallback = '') {
    if (!key || typeof key !== 'string') return fallback
    const mounted = root.document?.querySelector?.('.results-portal-shell')?.resultsEditor?.state?.customTexts
    const map = mounted && typeof mounted === 'object' ? mounted : read().customTexts
    const val = map && Object.prototype.hasOwnProperty.call(map, key) ? map[key] : ''
    return typeof val === 'string' && val.trim() ? val : fallback
  }
  function setText(key, value, defaultValue = '', options = {}) {
    if (!key || typeof key !== 'string' || !key.trim()) return false
    const multiline = Boolean(options.multiline)
    const cleanVal = normalizeTextValue(value, multiline)
    const cleanDefault = normalizeTextValue(defaultValue, multiline)
    const nextState = read()
    const nextTexts = { ...(nextState.customTexts || {}) }
    const isCustom = Boolean(cleanVal && cleanVal !== cleanDefault)
    if (isCustom) nextTexts[key] = cleanVal
    else delete nextTexts[key]
    nextState.customTexts = nextTexts
    try {
      root.localStorage.setItem(KEY, JSON.stringify(nextState))
    } catch {
      return false
    }
    if (root.document) {
      root.document.querySelectorAll('.results-portal-shell').forEach(shellEl => {
        if (shellEl.resultsEditor?.state) shellEl.resultsEditor.state.customTexts = { ...nextTexts }
      })
    }
    const effectiveValue = isCustom ? cleanVal : (defaultValue || cleanDefault)
    syncKeyInDom(key, effectiveValue, options.skipEl || null)
    try {
      root.dispatchEvent(new CustomEvent('results-text-change', { detail: { key, value: effectiveValue, isCustom } }))
    } catch {}
    return true
  }
  function resetText(key, defaultValue = '', options = {}) {
    return setText(key, '', defaultValue, options)
  }
  function editableAttrs(key, defaultText = '', options = {}) {
    const multiline = Boolean(options.multiline)
    const label = options.label || '编辑文本'
    const editing = Boolean(options.editing)
    const base = `data-results-text-key="${esc(key)}" data-results-text-default="${esc(defaultText)}"${multiline ? ' data-results-text-multiline="true"' : ''}`
    if (!editing) return base
    return `${base} contenteditable="true" spellcheck="false" role="textbox"${multiline ? ' aria-multiline="true"' : ''} aria-label="${esc(label)}" title="点击直接编辑文本" data-results-inline-editable="true"`
  }
  const icon = (code) => `<span class="results-source-icon" aria-hidden="true">&#x${code};</span>`
  const control = (action,label,code='e888') => `<button type="button" class="results-edit-control" data-results-edit="${action}">${icon(code)}${label}</button>`
  function mount(shell) {
    if (shell.resultsEditor) return shell.resultsEditor
    const urlParams = new URL(root.location.href).searchParams
    const edit = urlParams.get('edit') === '1'
    const defaultLayout = resolveDefaultLayout(shell.dataset.defaultLayout || shell.dataset.layout)
    const entryKey = storageKeyFor(defaultLayout)
    const initialState = read(defaultLayout)
    const urlLayout = urlParams.get('layout')
    if (VALID_LAYOUTS.includes(urlLayout)) initialState.layout = urlLayout
    const controller = {shell,edit,state:initialState,apply,open}
    shell.resultsEditor = controller
    let viewTheme
    try { viewTheme = root.localStorage.getItem(VIEW_THEME_KEY) } catch {}
    const themeSwitch = !edit && document.createElement('button')
    if (themeSwitch) {
      themeSwitch.type = 'button'
      themeSwitch.className = 'results-theme-toggle'
      themeSwitch.innerHTML = appearance
      themeSwitch.setAttribute('aria-label','深色模式')
      themeSwitch.addEventListener('click', () => {
        viewTheme = shell.dataset.theme === 'dark' ? 'light' : 'dark'
        try { root.localStorage.setItem(VIEW_THEME_KEY,viewTheme) } catch {}
        applyTheme()
      })
      shell.querySelector('.results-user .results-exit')?.before(themeSwitch)
    }
    function applyTheme() {
      const theme = !edit && (viewTheme === 'light' || viewTheme === 'dark') ? viewTheme : controller.state.theme
      shell.dataset.theme = theme
      if (themeSwitch) {
        themeSwitch.setAttribute('aria-pressed',String(theme==='dark'))
        themeSwitch.title = theme==='dark'?'切换至浅色模式':'切换至深色模式'
      }
    }
    const nav = shell.querySelector('.results-portal-nav')
    const engineMenu = shell.querySelector('#results-engine-menu')
    const engineTrigger = nav.querySelector('[aria-controls="results-engine-menu"]')
    const topbar = engineMenu?.parentElement
    const engineResize = topbar && new ResizeObserver(positionEngineMenu)
    const setEngineExpanded = expanded => {
      if (!engineTrigger || !engineMenu) return
      engineTrigger.setAttribute('aria-expanded', String(expanded))
      engineMenu.hidden = !expanded
      if (!expanded) {
        engineResize.disconnect()
        return
      }
      positionEngineMenu()
      if (!engineMenu.hidden) engineResize.observe(topbar)
    }
    function positionEngineMenu() {
      if (!engineMenu || engineMenu.hidden) return
      const buttonRect = engineTrigger.getBoundingClientRect()
      const navRect = nav.getBoundingClientRect()
      const visibleLeft = Math.max(buttonRect.left, navRect.left)
      const visibleRight = Math.min(buttonRect.right, navRect.right)
      if (visibleLeft >= visibleRight) {
        setEngineExpanded(false)
        return
      }
      const header = topbar.getBoundingClientRect()
      const width = engineMenu.offsetWidth
      const center = (visibleLeft + visibleRight) / 2 - header.left
      const left = Math.max(12, Math.min(center - width / 2, header.width - width - 12))
      engineMenu.style.setProperty('--engine-popup-left', `${left}px`)
      engineMenu.style.setProperty('--engine-popup-tip', `${Math.max(14, Math.min(center - left, width - 14))}px`)
    }
    function focusEngineTab() {
      const tab = engineMenu.querySelector('[aria-current="page"]') || engineMenu.querySelector('button')
      tab?.focus()
    }
    nav.addEventListener('scroll', positionEngineMenu, { passive: true })
    const originals = [...nav.querySelectorAll('button')].map(b => { const id=b.textContent.trim(); b.dataset.navId=id; return {id,label:id,visible:true} })
    if (!controller.state.nav.length) controller.state.nav = originals
    // Retain newly introduced business destinations when upgrading a saved configuration.
    for (const [index,item] of originals.entries()) if (!controller.state.nav.some(n=>n.id===item.id)) {
      const next=originals.slice(index+1).find(n=>controller.state.nav.some(saved=>saved.id===n.id))
      const position=next?controller.state.nav.findIndex(n=>n.id===next.id):controller.state.nav.length
      controller.state.nav.splice(position,0,item)
    }
    shell.classList.toggle('results-editing',edit)
    if (edit) {
      const bar=document.createElement('div'); bar.className='results-editor-bar'
      const exit=new URL(root.location.href); exit.searchParams.delete('edit')
      bar.innerHTML=`<span class="results-editor-avatar"></span><span>生物制造教研团队正在编辑</span><a href="${esc(exit.href)}">${icon('e796')}退出编辑</a>`
      shell.prepend(bar)
      const toolbar=document.createElement('div'); toolbar.className='results-editor-toolbar'; toolbar.innerHTML=control('navigation','导航设置')+control('style','风格与布局','e879')+control('modules','页面模块')
      shell.querySelector('.results-portal-topbar').append(toolbar)
      mountInlineTextEditor(shell)
    }
    shell.addEventListener('click', event => {
      const button = event.target.closest('button')
      if (button && button === engineTrigger) {
        setEngineExpanded(engineMenu.hidden)
        if (event.detail === 0 && !engineMenu.hidden) focusEngineTab()
        return
      }
      const engineTab = engineMenu?.contains(button)
      if (engineMenu && !engineMenu.hidden && (engineTab || !engineMenu.contains(event.target))) {
        setEngineExpanded(false)
        if (engineTab) engineTrigger.focus({ preventScroll: true })
      }
      const editButton = event.target.closest('[data-results-edit]')
      if (editButton) open(editButton.dataset.resultsEdit, editButton)
      const navTab = nav.contains(button) && button.dataset.navId
      if (!engineTab && !navTab) return
      if (engineTab || originals.some(item => item.id === navTab)) {
        shell.querySelector('.results-custom-page')?.remove()
        nav.querySelectorAll('button').forEach(item => item.classList.toggle('active', item === (engineTab ? engineTrigger : button)))
        shell.querySelectorAll('[data-custom-hidden]').forEach(panel => { panel.hidden = false; delete panel.dataset.customHidden })
      }
    })
    shell.addEventListener('keydown', event => {
      if (!engineTrigger || !engineMenu) return
      const enterEngineMenu = event.key === 'ArrowDown' || (event.key === 'Tab' && !event.shiftKey && !engineMenu.hidden)
      if (event.target === engineTrigger && enterEngineMenu) {
        event.preventDefault()
        setEngineExpanded(true)
        if (!engineMenu.hidden) focusEngineTab()
      } else if (event.key === 'Escape' && !engineMenu.hidden && (event.target === engineTrigger || engineMenu.contains(event.target))) {
        event.preventDefault()
        setEngineExpanded(false)
        engineTrigger.focus({ preventScroll: true })
      }
    })
    shell.addEventListener('focusout', event => {
      if (!engineMenu || engineMenu.hidden || !event.relatedTarget) return
      if (event.relatedTarget !== engineTrigger && !engineMenu.contains(event.relatedTarget)) setEngineExpanded(false)
    })
    apply()
    return controller
    function save(next) {
      try { root.localStorage.setItem(entryKey,JSON.stringify(next)); controller.state=copy(next); apply(); root.dispatchEvent(new CustomEvent('results-settings-change')); return true }
      catch { return false }
    }
    function apply() {
      const s=controller.state, home=shell.querySelector('results-home')
      applyTheme(); shell.dataset.layout=s.layout
      const base=home?.getAttribute('asset-base') || './results-assets/'
      const existingFuture = shell.querySelector('future-learning-center')
      const isFutureLayout = s.layout === 'future' || s.layout === 'future2' || s.layout === 'future3' || s.layout === 'future4'
      const desiredVariant = s.layout === 'future2' ? 'spatial' : s.layout === 'future3' ? 'lumina' : s.layout === 'future4' ? 'particle' : 'classic'
      if (isFutureLayout) {
        if (existingFuture && (existingFuture.getAttribute('variant') || 'classic') !== desiredVariant) {
          existingFuture.remove()
        }
        if (!shell.querySelector('future-learning-center')) {
          const flc = document.createElement('future-learning-center')
          flc.setAttribute('asset-base', base)
          flc.setAttribute('variant', desiredVariant)
          const exitLink = shell.querySelector('.results-user .results-exit')
          if (exitLink?.getAttribute('href')) flc.setAttribute('exit-href', exitLink.getAttribute('href'))
          shell.append(flc)
        } else {
          shell.querySelector('future-learning-center')?.applyFutureModules?.(s.futureModules)
        }
        shell.querySelector('future-learning-center')?.syncDocumentTitle?.()
        if (root.document) {
          const major = String(root.FutureLearningCenterData?.school?.major || '生物制造专业').trim() || '生物制造专业'
          root.document.title = `${major} · 未来学习中心`
        }
      } else if (existingFuture) {
        existingFuture.remove()
      }
      const logo=shell.querySelector('.results-logo-card img'); if(logo) { logo.src=s.logo || `${base}imu-logo.png`; logo.alt='内蒙古大学校徽'; logo.parentElement.classList.add('results-school-logo'); let crest=logo.parentElement.querySelector('.results-school-crest'); if(!crest){crest=document.createElement('img');crest.className='results-school-crest';crest.alt='内蒙古大学校徽';logo.after(crest)} crest.src=s.crest||`${base}imu-logo.png` }
      s.nav.forEach((item,i)=>{ let b=[...nav.children].find(x=>x.dataset.navId===item.id); if(!b){ b=document.createElement('button'); b.type='button'; b.className='results-nav-item'; b.dataset.navId=item.id; b.addEventListener('click',()=>{
          shell.querySelector('.results-custom-page')?.remove()
          shell.querySelectorAll(':scope > section,:scope > .results-home-host,:scope > results-home,:scope > .results-industry-host,:scope > results-industry-model').forEach(el=>{el.hidden=true;el.dataset.customHidden='true'})
          const section=document.createElement('section');section.className='results-empty-panel results-custom-page'
          section.innerHTML=`<h2>${esc(controller.state.nav.find(n=>n.id===item.id)?.label||item.label)}</h2><p>暂无已发布内容</p>`;shell.append(section)
          nav.querySelectorAll('button').forEach(n=>n.classList.toggle('active',n===b))
        }); nav.append(b) }
        b.textContent=item.label; b.hidden=item.visible===false; b.style.order=String(i); nav.append(b)
      })
      if (engineTrigger?.hidden) setEngineExpanded(false)
      else positionEngineMenu()
      if (!home?.config) return
      if (!home.originalConfig) home.originalConfig=copy(home.config)
      const original=home.originalConfig
      homeDefaults=original
      home.config={...original,name:s.title||original.name,summary:s.description||original.summary,questions:s.questions}
      home.querySelector('h1').textContent=home.config.name
      let en=home.querySelector('.results-title-en'); if(!en) { en=document.createElement('div'); en.className='results-title-en'; home.querySelector('h1').after(en) }; en.textContent=s.titleEn
      home.querySelector('.results-home-description p').textContent=home.config.summary
      home.querySelector('.results-guide-header h2').textContent=s.guideName
      home.querySelector('.results-guide-welcome > p').textContent=s.welcome
      home.querySelectorAll('[data-question]').forEach((b,i)=>b.textContent=['🎓 ','📚 ','💼 '][i]+(s.questions[i]||defaults.questions[i]))
      let extras=home.querySelector('.results-extra-sections')
      if(!extras){ extras=document.createElement('div');extras.className='results-extra-sections';extras.innerHTML=`<section data-module-id="overview"><h2>专业全局概览</h2><div class="results-overview-columns"><div><h3>关联课程</h3><p>${esc((original.courses||[]).join('、')||'暂无关联课程')}</p></div><div><h3>关联岗位</h3><p>${esc((original.jobs||[]).join('、')||'暂无关联岗位')}</p></div></div></section><section data-module-id="teachers"><h2>专业教师团队</h2><p>暂无已发布的教师信息</p></section>`;home.querySelector('.results-home-layout').append(extras) }
      extras.hidden=s.layout!=='explore'
      for(const [i,m] of s.modules.entries()){ const section=extras.querySelector(`[data-module-id="${m.id}"]`);if(section){section.hidden=!m.visible;section.style.order=i;extras.append(section)} }
      home.querySelector('.results-home-layout').classList.toggle('has-extra-sections',!extras.hidden)
      const metrics=s.dataSource==='training' ? [{label:'培养目标',value:'—'},{label:'毕业要求',value:'—'},{...original.metrics[0],label:'专业课程',value:original.metrics[0]?.value??'—'},{label:'课程目标',value:'—'},{label:'案例',value:'—'},{...original.metrics[1],label:'知识点',value:original.metrics[1]?.value??'—'}] : original.metrics
      const metricBox=home.querySelector('.results-home-metrics'); metricBox.style.setProperty('--metric-count',metrics.length)
      metricBox.querySelectorAll('article').forEach(a=>a.remove()); metrics.forEach((m,i)=>{ const a=document.createElement('article'); a.tabIndex=0;a.title=m.basis||'按当前资料统计，缺失项待补充核验';a.innerHTML=`${icon(['e8b7','e845','e95f','e9c3','e873','e845'][i])}<strong>${esc(m.value)}</strong><span>${esc(m.label)}</span>`; metricBox.append(a) })
      if(edit && !home.querySelector('[data-results-edit]')) {
        const desc=home.querySelector('.results-home-description'); desc.insertAdjacentHTML('afterbegin',control('description','编辑描述'))
        metricBox.insertAdjacentHTML('beforeend',control('data','切换数据源','e684'))
        home.querySelector('.results-guide').insertAdjacentHTML('afterbegin',control('guide','设置','e879'))
      }
    }
    function open(kind,trigger) {
      if(kind==='data'){ save({...controller.state,dataSource:controller.state.dataSource==='construction'?'training':'construction'}); return }
      const draft=copy(controller.state), home=shell.querySelector('results-home')
      if(!draft.title) draft.title=home?.config?.name||homeDefaults.name||'专业建设成果'
      if(!draft.description) draft.description=home?.config?.summary||homeDefaults.summary||''
      const titles={navigation:'导航设置',style:'风格与布局设置',modules:'页面模块设置',description:'编辑描述',guide:'智慧专业领航员设置'}
      const overlay=document.createElement('div');overlay.className='results-settings-overlay'
      const syncTheme=()=>{overlay.dataset.theme=shell.dataset.theme==='light'?'light':'dark'}
      syncTheme()
      const themeObserver=new MutationObserver(syncTheme)
      themeObserver.observe(shell,{attributes:true,attributeFilter:['data-theme']})
      overlay.innerHTML=`<section class="results-settings-dialog ${kind==='style'?'is-style':''}" role="dialog" aria-modal="true" aria-labelledby="results-dialog-title"><header><h2 id="results-dialog-title">${titles[kind]}</h2><button type="button" data-close aria-label="关闭设置">×</button></header><form><div class="results-settings-body"></div><p class="results-settings-error" role="alert"></p><footer><button type="button" data-close>取消</button><button type="submit">确定</button></footer></form></section>`
      const body=overlay.querySelector('.results-settings-body')
      const field=(name,label,multiline=false,required=false)=>`<label class="results-settings-field"><span>${required?'<em>*</em> ':''}${label}</span>${multiline?`<textarea name="${name}" ${required?'required':''}>${esc(draft[name])}</textarea>`:`<input name="${name}" value="${esc(draft[name])}" ${required?'required':''} maxlength="100">`}</label>`
      const isFutureModules=()=>kind==='modules' && ['future','future2','future3','future4'].includes(draft.layout)
      const getList=()=>kind==='navigation'?draft.nav:isFutureModules()?draft.futureModules:draft.modules
      if(kind==='style') {
        body.innerHTML=`<div class="results-layout-options">${[['future','未来学习中心','一体化智慧学习大门户，集成专业全景、问题中心、资源中心、学习中心、素养中心与产教中心'],['future2','未来学习中心2','3D 智慧校园空间门户，支持 360° 环绕鸟瞰、地标飞镜交互与八大中心全景串联'],['future3','未来学习中心3','光点星图智慧校园门户，支持滚轮漫游导览、3D 建筑飞镜交互与九大中心沉浸式串联'],['future4','未来学习中心4','光粒雕塑智慧门户，支持 3D 粒子形态随滚动演化、鼠标流体尾迹交互与九大中心全景联动']].map(([v,t,d])=>`<label><input type="radio" name="layout" value="${v}" ${draft.layout===v?'checked':''}><strong>${t}</strong><p>${d}</p></label>`).join('')}</div><label class="results-settings-field"><span>主题</span><select name="theme"><option value="dark" ${draft.theme==='dark'?'selected':''}>深色</option><option value="light" ${draft.theme==='light'?'selected':''}>浅色</option></select></label>${['logo','crest'].map((key,i)=>`<label class="results-settings-field"><span>${i?'学校logo（校徽）':'<em>*</em> 学校logo'}</span><span class="results-image-upload"><img alt="${i?'校徽':'学校标识'}预览" src="${esc(draft[key]||((home?.getAttribute('asset-base')||'./results-assets/')+'imu-logo.png'))}"><span>⟳ 上传图片</span><input type="file" accept="image/png,image/jpeg,image/webp" data-image="${key}" aria-label="上传${i?'校徽':'学校logo'}"></span></label>`).join('')}${field('title','页面标题',false,true)}${field('titleEn','页面标题（英文）')}${field('description','页面描述',true,true)}${field('descriptionEn','页面描述（英文）',true)}`
      } else if(kind==='description') body.innerHTML=field('description','页面描述',true,true)+field('descriptionEn','页面描述（英文）',true)
      else if(kind==='guide') body.innerHTML=field('guideName','智能体名称',false,true)+field('welcome','开场白',true,true)+draft.questions.map((q,i)=>`<label class="results-settings-field"><span>推荐问题 ${i+1}</span><input name="question${i}" value="${esc(q)}" required maxlength="100"></label>`).join('')
      else renderList()
      function renderList(){
        const futureList=isFutureModules()
        const items=getList()
        const hint=futureList?'<p class="results-settings-hint">选择成果页中展示的中心模块，关闭后将同步从门户场景与导航中隐藏。</p>':''
        body.innerHTML=`${hint}<div class="results-settings-list">${items.map((item,i)=>`<div class="results-settings-row ${item.visible===false?'is-hidden':''}" draggable="true" data-index="${i}"><button type="button" class="results-drag-handle" aria-label="拖拽排序${esc(item.label)}" title="拖拽排序，或按上下方向键调整">${icon('e8cf')}</button><strong>${esc(item.label)}</strong><button type="button" ${futureList?'class="results-visibility-toggle" ':''}data-visibility="${i}" aria-label="${item.visible===false?'显示':'隐藏'}${esc(item.label)}" aria-pressed="${item.visible!==false}">${icon(item.visible===false?'e808':'e807')}${futureList?`<span>${item.visible===false?'隐藏':'显示'}</span>`:''}</button>${kind==='navigation'?`<button type="button" data-rename="${i}" aria-label="编辑${esc(item.label)}">${icon('e7ff')}</button>`:''}</div>`).join('')}${kind==='navigation'?'<button type="button" class="results-add-navigation">＋ 新增导航模块</button>':''}</div>`
      }
      let dragIndex=-1
      body.addEventListener('dragstart',e=>{dragIndex=Number(e.target.closest('[data-index]')?.dataset.index);e.dataTransfer?.setData('text/plain',String(dragIndex))})
      body.addEventListener('dragover',e=>{if(e.target.closest('[data-index]'))e.preventDefault()})
      body.addEventListener('drop',e=>{e.preventDefault();const row=e.target.closest('[data-index]'); if(row)move(dragIndex,Number(row.dataset.index))})
      function move(from,to){const list=getList();if(from<0||to<0||to>=list.length||from===to)return;list.splice(to,0,list.splice(from,1)[0]);renderList();body.querySelector(`[data-index="${to}"] .results-drag-handle`)?.focus()}
      body.addEventListener('keydown',e=>{if(e.target.matches('.results-drag-handle')&&['ArrowUp','ArrowDown'].includes(e.key)){e.preventDefault();const i=Number(e.target.closest('[data-index]').dataset.index);move(i,i+(e.key==='ArrowUp'?-1:1))}})
      body.addEventListener('click',e=>{
        const visible=e.target.closest('[data-visibility]'), rename=e.target.closest('[data-rename]')
        if(visible){ const list=getList(); const item=list[Number(visible.dataset.visibility)]; item.visible=item.visible===false;renderList() }
        if(rename){const i=Number(rename.dataset.rename),row=rename.closest('.results-settings-row'),strong=row.querySelector('strong');const input=document.createElement('input');input.value=draft.nav[i].label;input.maxLength=20;input.setAttribute('aria-label','导航名称');strong.replaceWith(input);input.focus();input.select();input.oninput=()=>{draft.nav[i].label=input.value.trim()};input.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();renderList()}}}
        if(e.target.closest('.results-add-navigation')){draft.nav.push({id:`custom-${Date.now()}`,label:'新导航模块',visible:true});renderList();body.querySelector('[data-rename]:last-child')?.focus()}
      })
      body.addEventListener('change',async e=>{
        if(!e.target.matches('[data-image]'))return
        const file=e.target.files?.[0]; if(!file)return
        const error=overlay.querySelector('[role=alert]')
        if(!['image/png','image/jpeg','image/webp'].includes(file.type)||file.size>2*1024*1024){error.textContent='请上传不超过2MB的 PNG、JPG 或 WebP 图片';return}
        const reader=new FileReader();reader.onload=()=>{draft[e.target.dataset.image]=reader.result;e.target.parentElement.querySelector('img').src=reader.result;error.textContent=''};reader.readAsDataURL(file)
      })
      const previousOverflow=document.body.style.overflow; document.body.style.overflow='hidden'; document.body.append(overlay)
      const close=()=>{themeObserver.disconnect();overlay.remove();document.body.style.overflow=previousOverflow;trigger?.focus()}
      overlay.querySelectorAll('[data-close]').forEach(b=>b.onclick=close)
      overlay.addEventListener('keydown',e=>{if(e.key==='Escape')close();if(e.key==='Tab'){const nodes=[...overlay.querySelectorAll('button,input,textarea,select')].filter(n=>!n.disabled&&n.offsetParent);const first=nodes[0],last=nodes.at(-1);if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus()}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus()}}})
      overlay.querySelector('form').onsubmit=e=>{
        e.preventDefault();new FormData(e.target).forEach((value,key)=>{if(key.startsWith('question'))draft.questions[Number(key.slice(8))]=String(value).trim();else draft[key]=String(value).trim()})
        if(kind==='navigation' && (draft.nav.some(n=>!n.label)||!draft.nav.some(n=>n.visible!==false))){overlay.querySelector('[role=alert]').textContent='请填写导航名称，并至少保留一个可见导航';return}
        if(isFutureModules() && !draft.futureModules.some(m=>m.visible!==false)){overlay.querySelector('[role=alert]').textContent='请至少保留一个显示的模块';return}
        if(save(draft))close();else overlay.querySelector('[role=alert]').textContent='保存失败，请检查浏览器存储空间或缩小上传图片后重试'
      }
      overlay.querySelector('[data-close]').focus()
    }
    function mountInlineTextEditor(hostShell) {
      if (hostShell._inlineTextBound) return
      hostShell._inlineTextBound = true
      let activeEl = null
      let floatingBar = null
      let rafPos = 0

      function ensureBar() {
        if (floatingBar) return floatingBar
        floatingBar = document.createElement('div')
        floatingBar.className = 'results-inline-edit-bar'
        floatingBar.setAttribute('role', 'toolbar')
        floatingBar.setAttribute('aria-label', '文本编辑操作')
        floatingBar.hidden = true
        floatingBar.innerHTML = `<span class="results-inline-edit-hint"></span><button type="button" class="results-inline-edit-reset" data-results-inline-reset>恢复默认</button>`
        floatingBar.addEventListener('mousedown', e => {
          e.preventDefault()
          e.stopPropagation()
        })
        floatingBar.addEventListener('pointerdown', e => {
          e.stopPropagation()
        })
        floatingBar.addEventListener('click', e => {
          const resetBtn = e.target.closest('[data-results-inline-reset]')
          if (!resetBtn || !activeEl) return
          e.preventDefault()
          e.stopPropagation()
          const el = activeEl
          const key = el.dataset.resultsTextKey
          const defVal = el.dataset.resultsTextDefault ?? ''
          const multiline = el.dataset.resultsTextMultiline === 'true'
          el.textContent = defVal
          el.dataset.resultsEditOrigin = defVal
          if (key) resetText(key, defVal, { multiline, skipEl: el })
          updateBarState(el)
          positionBar(el)
        })
        document.body.append(floatingBar)
        return floatingBar
      }

      function syncBarTheme() {
        if (!floatingBar) return
        floatingBar.dataset.theme = hostShell.dataset.theme === 'light' ? 'light' : 'dark'
      }

      function updateBarState(el) {
        const bar = ensureBar()
        syncBarTheme()
        const multiline = el.dataset.resultsTextMultiline === 'true'
        const hint = bar.querySelector('.results-inline-edit-hint')
        if (hint) hint.textContent = multiline ? 'Enter 保存 · Shift+Enter 换行 · Esc 取消' : 'Enter 保存 · Esc 取消'
        const resetBtn = bar.querySelector('[data-results-inline-reset]')
        if (resetBtn) {
          const cur = normalizeTextValue(el.textContent || '', multiline)
          const defVal = normalizeTextValue(el.dataset.resultsTextDefault || '', multiline)
          resetBtn.hidden = !defVal || cur === defVal
        }
      }

      function positionBar(el) {
        if (!floatingBar || !el?.isConnected) return
        const rect = el.getBoundingClientRect()
        if (!rect.width && !rect.height) {
          floatingBar.hidden = true
          return
        }
        floatingBar.hidden = false
        const barW = floatingBar.offsetWidth || 220
        const barH = floatingBar.offsetHeight || 28
        const vw = root.innerWidth || 1280
        const vh = root.innerHeight || 720
        const left = Math.max(12, Math.min(rect.left, vw - barW - 12))
        const placeBelow = rect.top < barH + 58
        const top = placeBelow ? Math.min(rect.bottom + 8, vh - barH - 12) : Math.max(8, rect.top - barH - 8)
        floatingBar.style.left = `${Math.round(left)}px`
        floatingBar.style.top = `${Math.round(top)}px`
      }

      function schedulePosition() {
        if (!activeEl) return
        cancelAnimationFrame(rafPos)
        rafPos = requestAnimationFrame(() => {
          if (activeEl) positionBar(activeEl)
        })
      }

      const stopBubble = e => {
        if (e.target.closest?.('[data-results-inline-editable="true"]')) {
          e.stopPropagation()
        }
      }
      hostShell.addEventListener('pointerdown', stopBubble)
      hostShell.addEventListener('mousedown', stopBubble)
      hostShell.addEventListener('click', stopBubble)

      hostShell.addEventListener('focusin', e => {
        const el = e.target.closest?.('[data-results-inline-editable="true"]')
        if (!el) return
        activeEl = el
        el.dataset.resultsEditOrigin = el.textContent || ''
        delete el.dataset.resultsEditCancelled
        el.classList.add('is-inline-editing')
        updateBarState(el)
        positionBar(el)
        root.addEventListener('scroll', schedulePosition, true)
        root.addEventListener('resize', schedulePosition)
      })

      hostShell.addEventListener('input', e => {
        const el = e.target.closest?.('[data-results-inline-editable="true"]')
        if (!el || el !== activeEl) return
        updateBarState(el)
        schedulePosition()
      })

      hostShell.addEventListener('paste', e => {
        const el = e.target.closest?.('[data-results-inline-editable="true"]')
        if (!el) return
        e.preventDefault()
        e.stopPropagation()
        const multiline = el.dataset.resultsTextMultiline === 'true'
        const rawText = e.clipboardData?.getData('text/plain') || ''
        const clean = multiline ? rawText.replace(/\r\n?/g, '\n') : rawText.replace(/\s+/g, ' ')
        if (typeof document.execCommand === 'function') {
          try {
            if (document.execCommand('insertText', false, clean)) return
          } catch {}
        }
        const sel = root.getSelection?.()
        if (sel && sel.rangeCount) {
          const range = sel.getRangeAt(0)
          range.deleteContents()
          const node = document.createTextNode(clean)
          range.insertNode(node)
          range.setStartAfter(node)
          range.collapse(true)
          sel.removeAllRanges()
          sel.addRange(range)
        }
      })

      hostShell.addEventListener('keydown', e => {
        const el = e.target.closest?.('[data-results-inline-editable="true"]')
        if (!el) return
        e.stopPropagation()
        const multiline = el.dataset.resultsTextMultiline === 'true'
        if (e.key === 'Escape') {
          e.preventDefault()
          el.dataset.resultsEditCancelled = '1'
          el.textContent = el.dataset.resultsEditOrigin ?? el.dataset.resultsTextDefault ?? ''
          el.blur()
          return
        }
        if (e.key === 'Enter') {
          if (!multiline || !e.shiftKey || e.metaKey || e.ctrlKey) {
            e.preventDefault()
            el.blur()
          }
        }
      })

      hostShell.addEventListener('focusout', e => {
        const el = e.target.closest?.('[data-results-inline-editable="true"]')
        if (!el) return
        el.classList.remove('is-inline-editing')
        if (activeEl === el) {
          activeEl = null
          if (floatingBar) floatingBar.hidden = true
          root.removeEventListener('scroll', schedulePosition, true)
          root.removeEventListener('resize', schedulePosition)
        }
        if (el.dataset.resultsEditCancelled === '1') {
          delete el.dataset.resultsEditCancelled
          return
        }
        const key = el.dataset.resultsTextKey
        const defVal = el.dataset.resultsTextDefault ?? ''
        const multiline = el.dataset.resultsTextMultiline === 'true'
        const normalized = normalizeTextValue(el.textContent || '', multiline)
        if (!normalized) {
          el.textContent = defVal
          if (key) resetText(key, defVal, { multiline, skipEl: el })
          return
        }
        if (el.textContent !== normalized) el.textContent = normalized
        if (key) setText(key, normalized, defVal, { multiline, skipEl: el })
      })
    }
  }
  root.ResultsPageEditor={mount,read,normalize,defaults,KEY,getText,setText,resetText,editableAttrs}
  if(!root.document)return
  const scan=()=>document.querySelectorAll('.results-portal-shell').forEach(shell=>{const c=mount(shell); const home=shell.querySelector('results-home');if(home?.config && !home.dataset.settingsApplied){home.dataset.settingsApplied='true';c.apply()}})
  new MutationObserver(records=>{if(records.some(r=>[...r.addedNodes].some(n=>n.nodeType===1&&(n.matches?.('.results-portal-shell,results-home,.results-home-layout')||n.querySelector?.('.results-portal-shell,results-home')))))scan()}).observe(document.documentElement,{childList:true,subtree:true})
  root.addEventListener('storage',e=>{if(e.key===KEY||e.key?.startsWith(`${KEY}:`)){document.querySelectorAll('.results-portal-shell').forEach(s=>{const d=resolveDefaultLayout(s.dataset.defaultLayout||s.dataset.layout);const next=read(d);s.resultsEditor.state=next;s.resultsEditor.apply();syncDomTexts(next.customTexts)})}})
  root.addEventListener('DOMContentLoaded',scan);scan()
})(globalThis)
