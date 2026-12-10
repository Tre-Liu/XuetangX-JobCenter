;(function (root) {
  const selectedByScope = new Map()
  const paths = {
    cards: '<rect x="3" y="5" width="7" height="14" rx="1"/><rect x="14" y="5" width="7" height="14" rx="1"/>',
    relations: '<circle cx="5" cy="5" r="2"/><circle cx="5" cy="19" r="2"/><circle cx="19" cy="12" r="2"/><path d="M7 5c5 0 5 7 10 7M7 19c5 0 5-7 10-7"/>',
    moon: '<path d="M20.9 13.3A9 9 0 0 1 10.7 3.1a9 9 0 1 0 10.2 10.2Z"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>',
  }
  const icon = key => '<svg width="16" height="16" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round">'+paths[key]+'</svg>'

  class MajorPanorama extends HTMLElement {
    get context() { return this.input }
    set context(input) {
      this.input = input
      if (this.isConnected && this.header) this.update()
    }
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
      this.frameShell = this.querySelector('.opendesign-graph-frame-shell')
      this.frame = this.frameShell?.querySelector('iframe')
      this.frame?.addEventListener('load',this.onFrame)
      this.header.addEventListener('click',this.onClick)
      this.stopTheme = root.MajorGraphPresentation.listen((value,systemDark) => {
        const dark = value === 'dark' || value === 'auto' && systemDark
        this.dataset.theme = dark ? 'dark' : 'light'
        const button = this.header.querySelector('.panorama-theme')
        button.innerHTML = icon(dark ? 'sun' : 'moon')
        button.title = dark ? '切换浅色主题' : '切换深色主题'
        button.setAttribute('aria-label',button.title)
        this.sendTheme()
      })
      this.update()
    }
    disconnectedCallback() {
      this.stopTheme?.()
      this.renderer?.destroy()
      this.renderer = null
      this.frame?.removeEventListener('load',this.onFrame)
      this.header.removeEventListener('click',this.onClick)
      this.header.remove()
      this.relations.remove()
      this.header = null
    }
    onClick = event => {
      const target = event.target.closest('button')
      if (!target) return
      if (target.classList.contains('panorama-theme')) {
        root.MajorGraphPresentation.set(this.dataset.theme === 'dark' ? 'light' : 'dark',this,target)
      } else if (target.dataset.panoramaView && target.dataset.panoramaView !== this.view) {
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
      if (this.view === 'cards' && this.scope) {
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
      this.model = bioPanorama
        ? (this.input.catalogAvailable !== false ? bioPanorama : {nodes:[],edges:[]})
        : root.MajorPanoramaModel.build(context.ownCatalogue ? {
            ...this.input,
            catalogue:root.TalentPlanData,
            outlines:context.curriculumRevision ? context.courses : []
          } : null)
      this.renderer?.destroy()
      this.renderer = null
      this.show(selectedByScope.get(this.scope) || (bioPanorama ? 'relations' : 'cards'))
    }
    show(view,animate = false) {
      this.view = view
      this.header.querySelectorAll('[data-panorama-view]').forEach(button => {
        button.setAttribute('aria-pressed',String(button.dataset.panoramaView === view))
      })
      this.frameShell.hidden = view !== 'cards'
      this.relations.hidden = view !== 'relations'
      if (view === 'relations' && !this.renderer) {
        const intro = this.model.nodes.length > 0 && root.MajorGraphPresentation.first(this,this.scope,'relations')
        const basis = this.model.nodes.length
          ? (this.model.basis || '节点依据专业产业链库、岗位画像、2026 级培养方案、教务课程库和课程知识建议稿。跨层支撑关系及课程目标由上述资料梳理，待审核。')
          : ''
        this.renderer = root.MajorPanoramaRelations.mount(this.relations,{
          ...this.model,intro,basis,industryEnabled:this.input.industryEnabled
        })
      }
      if (view === 'cards') {
        this.sendTheme()
        if (this.frameLoaded) this.onFrame()
      }
      const panel = view === 'cards' ? this.frameShell : this.relations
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
