;(function (root) {
  const selectedByScope = new Map()
  const initializedRecord = '{"initialized":true}'
  const courseJobRecord = '{"mode":"industry,course"}'
  const paths = {
    cards: '<rect x="3" y="5" width="7" height="14" rx="1"/><rect x="14" y="5" width="7" height="14" rx="1"/>',
    relations: '<circle cx="5" cy="5" r="2"/><circle cx="5" cy="19" r="2"/><circle cx="19" cy="12" r="2"/><path d="M7 5c5 0 5 7 10 7M7 19c5 0 5-7 10-7"/>',
    moon: '<path d="M20.9 13.3A9 9 0 0 1 10.7 3.1a9 9 0 1 0 10.2 10.2Z"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>',
    spark: '<path d="m12 3 2.1 6.1L20.2 11.2 14.1 13.3 12 19.4l-2.1-6.1-6.1-2.1 6.1-2.1L12 3Zm6.5-1.5.7 1.8 1.8.7-1.8.7-.7 1.8-.7-1.8-1.8-.7 1.8-.7.7-1.8Z"/>',
    template: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8l-5-5Z"/><path d="M14 3v5h5M12 11v6m-3-3h6"/>',
  }
  const icon = key => '<svg width="16" height="16" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round">'+paths[key]+'</svg>'

  class MajorPanorama extends HTMLElement {
    get context() { return this.input }
    set context(input) {
      this.input = input
      if (this.isConnected && this.header) this.update()
    }
    get readOnly() { return this.dataset.presentation === 'results' }
    get storageKey() { return this.scope ? 'major-panorama:v1:' + this.scope : '' }
    get editStorageKey() { return this.scope ? 'major-panorama:edits:v1:' + this.scope : '' }
    connectedCallback() {
      this.header = document.createElement('header')
      this.header.className = 'panorama-header'
      this.header.innerHTML = '<h2>专业全景图谱</h2><div class="panorama-mode" role="group" aria-label="全景图谱视图">'+
        '<button type="button" data-panorama-view="cards">'+icon('cards')+'卡片视图</button>'+
        '<button type="button" data-panorama-view="relations">'+icon('relations')+'关系视图</button></div>'+
        '<button class="panorama-theme" type="button"></button>'
      this.prepend(this.header)
      this.relations = document.createElement('div')
      this.relations.className = 'panorama-relations'
      this.relations.hidden = true
      this.append(this.relations)
      this.emptyState = document.createElement('div')
      this.emptyState.className = 'panorama-empty'
      this.emptyState.hidden = true
      this.emptyState.innerHTML = '<section class="engine-empty-landing" aria-label="创建专业全景图谱"><div class="engine-empty-methods">'+
        '<button type="button" class="engine-empty-method engine-empty-method-ai" data-panorama-action="generate"><span class="engine-empty-method-icon">'+icon('spark')+'</span><span><strong>AI智能创建</strong><small>依据专业课程和教学资料，生成专业全景图谱</small></span></button>'+
        '<button type="button" class="engine-empty-method" data-panorama-action="import"><span class="engine-empty-method-icon">'+icon('template')+'</span><span><strong>模板导入</strong><small>从 Excel 导入产业链、岗位画像与课程关联</small></span></button>'+
        '<button type="button" class="engine-empty-method" data-panorama-action="course-job"><span class="engine-empty-method-icon">'+icon('relations')+'</span><span><strong>使用课岗关系数据</strong><small>直接复用岗位与课程关联，展示岗课对接全景</small></span></button>'+
        '</div></section>'
      this.append(this.emptyState)
      this.frameShell = this.querySelector('.opendesign-graph-frame-shell')
      this.frame = this.frameShell?.querySelector('iframe')
      this.frame?.addEventListener('load',this.onFrame)
      this.addEventListener('click',this.onClick)
      const applyTheme = dark => {
        this.dataset.theme = dark ? 'dark' : 'light'
        const button = this.header?.querySelector('.panorama-theme')
        if (button) {
          button.innerHTML = icon(dark ? 'sun' : 'moon')
          button.title = dark ? '切换浅色主题' : '切换深色主题'
          button.setAttribute('aria-label', button.title)
        }
        this.renderer?.retheme?.(dark)
        this.sendTheme()
      }
      if (this.readOnly) {
        const shell = this.parentElement?.closest?.('.results-portal-shell') || this.closest?.('.results-portal-shell')
        applyTheme(shell ? shell.dataset?.theme !== 'light' : true)
        if (shell && typeof root.MutationObserver === 'function') {
          this.themeObserver = new root.MutationObserver(() => {
            applyTheme(shell.dataset?.theme !== 'light')
          })
          this.themeObserver.observe(shell, { attributes: true, attributeFilter: ['data-theme'] })
        }
      } else {
        this.stopTheme = root.MajorGraphPresentation.listen((value,systemDark) => {
          const dark = value === 'dark' || value === 'auto' && systemDark
          applyTheme(dark)
        })
      }
      this.update()
    }
    disconnectedCallback() {
      this.closeDialog()
      this.stopTheme?.()
      this.themeObserver?.disconnect()
      this.themeObserver = null
      this.renderer?.destroy()
      this.renderer = null
      this.frame?.removeEventListener('load',this.onFrame)
      this.removeEventListener('click',this.onClick)
      this.header?.remove()
      this.relations?.remove()
      this.emptyState?.remove()
      this.header = null
      this.emptyState = null
    }
    hasGraphData() {
      return !this.initialized
    }
    emitDataState() {
      if (typeof this.dispatchEvent !== 'function' || typeof root.CustomEvent !== 'function') return
      this.dispatchEvent(new root.CustomEvent('engine-graph-state-change', {
        bubbles: true,
        composed: true,
        detail: { hasData: this.hasGraphData() },
      }))
    }
    initializeData() {
      if (this.readOnly || this.initialized) return
      this.confirmInitialize()
    }
    fillData() {
      if (this.readOnly || !this.initialized) return
      this.generatePanorama('all')
    }
    closeDialog() {
      if (this.dialog) {
        this.dialog.close()
        this.dialog.remove()
        this.dialog = null
      }
    }
    openInitDialog() {
      if (this.readOnly) return
      this.closeDialog()
      const dialog = document.createElement('dialog')
      dialog.className = 'panorama-dialog'
      dialog.innerHTML = '<header><h3>初始化专业全景图谱</h3><button type="button" class="panorama-dialog-close" data-panorama-action="cancel" aria-label="关闭">×</button></header>'+
        '<div class="panorama-dialog-body"><p>初始化将清除本次专业全景图谱展示状态。初始化后可重新生成专业全景图谱。</p><p class="panorama-dialog-error" role="status" hidden></p></div>'+
        '<footer><button type="button" class="panorama-btn" data-panorama-action="cancel" autofocus>取消</button><button type="button" class="panorama-btn panorama-btn-primary" data-panorama-action="confirm-initialize">确认初始化</button></footer>'
      dialog.addEventListener('cancel', () => { this.dialog = null; dialog.remove() })
      this.append(dialog)
      this.dialog = dialog
      dialog.showModal()
    }
    confirmInitialize() {
      try {
        if (this.storageKey) root.localStorage.setItem(this.storageKey, initializedRecord)
        if (this.editStorageKey) root.localStorage.removeItem(this.editStorageKey)
      } catch {
        const status = this.dialog?.querySelector('.panorama-dialog-error')
        if (status) {
          status.textContent = '浏览器暂时无法保存初始化状态，请重试。'
          status.hidden = false
        }
        return
      }
      this.closeDialog()
      this.initialized = true
      this.hasCustomEdits = false
      if (this.baseModel) this.model = this.baseModel
      this.relationsMode = 'all'
      this.renderer?.destroy()
      this.renderer = null
      this.show(this.view || (this.defaultView || 'cards'))
      this.emptyState?.querySelector('[data-panorama-action="generate"]')?.focus({preventScroll:true})
    }
    generatePanorama(mode = 'all') {
      const nextMode = mode === 'industry,course' && this.input?.industryEnabled !== false ? 'industry,course' : 'all'
      try {
        if (this.storageKey) {
          if (nextMode === 'industry,course') root.localStorage.setItem(this.storageKey, courseJobRecord)
          else root.localStorage.removeItem(this.storageKey)
        }
      } catch {}
      this.initialized = false
      this.relationsMode = nextMode
      this.renderer?.destroy()
      this.renderer = null
      const preferRelations = nextMode === 'industry,course' && this.model?.nodes?.length > 0
      const targetView = preferRelations ? 'relations' : (selectedByScope.get(this.scope) || this.defaultView || 'cards')
      if (preferRelations && this.scope) selectedByScope.set(this.scope, 'relations')
      this.show(targetView, true)
    }
    onClick = event => {
      const target = event.target.closest('button')
      if (!target || !this.contains(target)) return
      const action = target.dataset.panoramaAction
      if (action === 'initialize') return this.openInitDialog()
      if (action === 'cancel') return this.closeDialog()
      if (action === 'confirm-initialize') return this.confirmInitialize()
      if (action === 'generate' || action === 'import') return this.generatePanorama('all')
      if (action === 'course-job') return this.generatePanorama('industry,course')
      if (target.classList.contains('panorama-theme')) {
        root.MajorGraphPresentation.set(this.dataset.theme === 'dark' ? 'light' : 'dark',this,target)
      } else if (target.dataset.panoramaView && target.dataset.panoramaView !== this.view && !this.initialized) {
        selectedByScope.set(this.scope,target.dataset.panoramaView)
        this.show(target.dataset.panoramaView,true)
      }
    }
    sendTheme() {
      this.frame?.contentWindow?.postMessage({type:'major-engine:theme',theme:this.dataset.theme},'*')
    }
    onFrame = () => {
      this.frameLoaded = true
      this.sendTheme()
      if (!this.initialized && this.view === 'cards' && this.scope) {
        root.MajorGraphPresentation.enter(this,this.frameShell,this.scope,'cards')
      }
    }
    update() {
      if (!this.input) return
      const context = root.KnowledgeDomainContext.build(new URL(location.href),{
        selection:'knowledge-domain',
        catalogAvailable:this.input.catalogAvailable,
        majorName:this.input.majorName,
        schoolName:this.input.schoolName,
      })
      this.scope = context.scope
      const isBio = String(context.major || '').trim().replace(/专业$/,'') === '生物制造'
      const bioPanorama = isBio ? root.FutureLearningCenterData?.panoramaModel : null
      this.baseModel = bioPanorama
        ? (this.input.catalogAvailable !== false ? bioPanorama : {nodes:[],edges:[]})
        : root.MajorPanoramaModel.build(context.ownCatalogue ? {
            ...this.input,
            catalogue:root.TalentPlanData,
            outlines:context.curriculumRevision ? context.courses : []
          } : null)
      this.model = this.baseModel
      this.hasCustomEdits = false
      if (!this.readOnly && this.editStorageKey && typeof root.MajorPanoramaRelations?.applyPatch === 'function') {
        try {
          const rawPatch = root.localStorage.getItem(this.editStorageKey)
          if (rawPatch) {
            const patch = JSON.parse(rawPatch)
            const patched = root.MajorPanoramaRelations.applyPatch(this.baseModel, patch)
            if (patched && Array.isArray(patched.nodes) && Array.isArray(patched.edges)) {
              this.model = { ...this.baseModel, nodes: patched.nodes, edges: patched.edges }
              this.hasCustomEdits = true
            }
          }
        } catch {}
      }
      this.defaultView = this.model.nodes.length > 0 ? 'relations' : 'cards'
      this.initialized = false
      this.relationsMode = 'all'
      if (!this.readOnly && this.storageKey) {
        try {
          const saved = root.localStorage.getItem(this.storageKey)
          this.initialized = saved === initializedRecord
          if (saved === courseJobRecord && this.input.industryEnabled !== false) {
            this.relationsMode = 'industry,course'
          }
        } catch {}
      }
      const courseJobBtn = this.emptyState?.querySelector('[data-panorama-action="course-job"]')
      if (courseJobBtn) courseJobBtn.hidden = this.input.industryEnabled === false
      this.renderer?.destroy()
      this.renderer = null
      const initialView = this.relationsMode === 'industry,course' && this.model.nodes.length > 0
        ? 'relations'
        : (selectedByScope.get(this.scope) || this.defaultView)
      this.show(initialView)
    }
    show(view,animate = false) {
      this.view = view
      const modeGroup = this.header.querySelector('.panorama-mode')
      if (this.initialized) {
        if (this.header) this.header.hidden = true
        if (modeGroup) modeGroup.hidden = true
        if (this.frameShell) this.frameShell.hidden = true
        this.relations.hidden = true
        if (this.emptyState) this.emptyState.hidden = false
        this.emitDataState()
        return
      }
      if (this.header) this.header.hidden = view === 'relations'
      if (modeGroup) modeGroup.hidden = view === 'relations'
      if (this.emptyState) this.emptyState.hidden = true
      this.emitDataState()
      this.header.querySelectorAll('[data-panorama-view]').forEach(button => {
        button.setAttribute('aria-pressed',String(button.dataset.panoramaView === view))
      })
      if (this.frameShell) this.frameShell.hidden = view !== 'cards'
      this.relations.hidden = view !== 'relations'
      if (view === 'relations' && !this.renderer) {
        const intro = this.model.nodes.length > 0 && root.MajorGraphPresentation.first(this,this.scope,'relations')
        const basis = this.model.nodes.length
          ? (this.model.basis || '节点依据专业产业链库、岗位画像、2026 级培养方案、教务课程库和课程知识建议稿。跨层支撑关系及课程目标由上述资料梳理，待审核。')
          : ''
        const rawMajor = String(this.input.majorName || '').trim()
        this.renderer = root.MajorPanoramaRelations.mount(this.relations,{
          ...this.model,
          intro,
          basis,
          industryEnabled:this.input.industryEnabled,
          initialMode:this.relationsMode || 'all',
          onModeChange:nextKey => {
            if (this.readOnly || !this.storageKey) return
            this.relationsMode = nextKey === 'industry,course' ? 'industry,course' : 'all'
            try {
              if (nextKey === 'industry,course') root.localStorage.setItem(this.storageKey, courseJobRecord)
              else if (nextKey && nextKey !== 'none') root.localStorage.removeItem(this.storageKey)
            } catch {}
          },
          title:'专业全景图谱',
          majorName:rawMajor || '',
          showThemeToggle:true,
          theme:this.dataset.theme || 'light',
          onToggleTheme:btn => root.MajorGraphPresentation.set(this.dataset.theme === 'dark' ? 'light' : 'dark',this,btn),
          editable:!this.readOnly,
          hasCustomEdits:Boolean(this.hasCustomEdits),
          onGraphChange:next => {
            if (this.readOnly || !next || !Array.isArray(next.nodes) || !Array.isArray(next.edges)) return
            const base = this.baseModel || { nodes: [], edges: [] }
            this.model = { ...base, nodes: next.nodes, edges: next.edges }
            const patch = typeof root.MajorPanoramaRelations?.diffGraph === 'function'
              ? root.MajorPanoramaRelations.diffGraph(base, next)
              : null
            this.hasCustomEdits = Boolean(patch)
            if (this.editStorageKey) {
              try {
                if (patch) root.localStorage.setItem(this.editStorageKey, JSON.stringify(patch))
                else root.localStorage.removeItem(this.editStorageKey)
              } catch {}
            }
          },
          onResetEdits:() => {
            if (this.editStorageKey) {
              try { root.localStorage.removeItem(this.editStorageKey) } catch {}
            }
            const base = this.baseModel || this.model || { nodes: [], edges: [] }
            this.model = base
            this.hasCustomEdits = false
            return { nodes: base.nodes, edges: base.edges }
          },
        })
      }
      if (view === 'cards') {
        this.sendTheme()
        if (this.frameLoaded) this.onFrame()
      }
      const panel = view === 'cards' ? this.frameShell : this.relations
      if (!panel) return
      panel.removeAttribute('data-panorama-enter')
      if (animate && !root.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches) {
        void panel.offsetWidth
        panel.dataset.panoramaEnter = view === 'cards' ? 'to-cards' : 'to-relations'
        panel.addEventListener('animationend', () => panel.removeAttribute('data-panorama-enter'), {once:true})
      }
    }
  }
  root.customElements.define('major-panorama',MajorPanorama)
})(globalThis)
