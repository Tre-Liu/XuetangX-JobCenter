/* Future Learning Center (未来学习中心) portal custom element.
   Shared by Vue (App.vue) and directly opened static index.html. */
;(function (root) {
  if (!root.customElements || root.customElements.get('future-learning-center')) return

  const esc = (value = '') =>
    String(value).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]))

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

  function canonicalFutureModuleId(id = '') {
    if (!id || id === 'home' || id === 'hub' || id.startsWith('hub-')) return 'hub'
    if (id === 'quality') return 'literacy'
    if (id === 'open') return 'sharing'
    if (id === 'data') return 'decision'
    if (id === 'resource' || id.startsWith('resource-')) return 'resource'
    if (id === 'learning' || id.startsWith('learning-')) return 'learning'
    if (id === 'decision' || id.startsWith('decision-')) return 'decision'
    return id
  }

  const TOP_NAV = [
    { id: 'home', label: '首页' },
    { id: 'talent', label: '人才培养' },
    { id: 'problem', label: '问题中心' },
    { id: 'resource', label: '资源中心', hasSubmenu: true },
    { id: 'learning', label: '学习中心', hasSubmenu: true },
    { id: 'literacy', label: '素养中心' },
    { id: 'industry', label: '产教中心' },
    { id: 'sharing', label: '开放共享中心' },
    { id: 'decision', label: '数据决策中心', hasSubmenu: true },
  ]

  const RESOURCE_SUBS = [
    {
      id: 'resource-courseware',
      label: '交互课件',
      desc: '沉浸式仿真实验与探究式交互课件',
      icon: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="12" rx="2.2"/><path d="M10 8.5l4.5 2.5-4.5 2.5z" fill="currentColor" stroke="none"/><path d="M8 20h8M12 16v4"/></svg>',
    },
    {
      id: 'resource-toolbox',
      label: '教学百宝箱',
      desc: '按课程与场景聚合的教学智能体与微工具库',
      icon: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v1"/><rect x="3" y="6" width="18" height="14" rx="2.2"/><path d="M3 12h18M10 12v2h4v-2"/></svg>',
    },
    {
      id: 'resource-agents',
      label: '智能体',
      desc: '学科导学、实验诊断与工艺分析智能体',
      icon: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3z"/><path d="M18.5 16l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8.8-2.2z"/></svg>',
    },
    {
      id: 'resource-tasks',
      label: '学习任务库',
      desc: '衔接岗位典型工作任务与课程知识点的学习型工作任务库',
      icon: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="3.5" width="16" height="17" rx="2.4"/><path d="M8.5 3.5v2.2a1 1 0 0 0 1 1h5a1 1 0 0 0 1-1V3.5"/><path d="M8.5 11h7M8.5 15h4.5"/><path d="M15.2 15.2l1.1 1.1 2.2-2.3"/></svg>',
    },
    {
      id: 'resource-courses',
      label: '课程资源',
      desc: '按学期进程与课程类型编排的全周期课程资源矩阵',
      icon: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16.5H6.5A2.5 2.5 0 0 0 4 22V5.5z"/><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M9 8h7M9 12h5"/></svg>',
    },
  ]

  const LEARNING_SUBS = [
    {
      id: 'learning-knowledge',
      label: '知识领域图谱',
      desc: '生物制造专业知识星图与跨课程知识关联',
      icon: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="2.6"/><circle cx="5.5" cy="6.5" r="2"/><circle cx="18.5" cy="7" r="2"/><circle cx="6.5" cy="18" r="2"/><circle cx="18" cy="17.5" r="2"/><path d="M9.9 10.3 7.1 7.9M14.2 10.5l2.6-2.1M10.1 13.8l-2.3 2.6M14.1 13.7l2.3 2.3"/></svg>',
    },
    {
      id: 'learning-course-group',
      label: '共建课程群图谱',
      desc: '核心课与上中下游四大特色课程群结构',
      icon: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3 3 7.5 12 12l9-4.5L12 3z"/><path d="M3 12l9 4.5 9-4.5"/><path d="M3 16.5 12 21l9-4.5"/></svg>',
    },
    {
      id: 'learning-ability',
      label: '能力图谱',
      desc: '专业核心能力维度与工程实践能力矩阵',
      icon: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="12 3 20 7.5 20 16.5 12 21 4 16.5 4 7.5"/><polygon points="12 7.2 16.2 9.6 16.2 14.4 12 16.8 7.8 14.4 7.8 9.6"/><path d="M12 3v4.2M20 7.5l-3.8 2.1M20 16.5l-3.8-2.1M12 21v-4.2M4 16.5l3.8-2.1M4 7.5l3.8 2.1"/></svg>',
    },
  ]

  const DECISION_SUBS = [
    {
      id: 'decision-overview',
      label: '专业全局概览',
      desc: '培养目标、毕业要求、课程体系与数智资源全景映射',
      icon: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="12 3 21 7.5 12 12 3 7.5 12 3"/><polyline points="3 12.5 12 17 21 12.5"/><polyline points="3 17 12 21.5 21 17"/></svg>',
    },
    {
      id: 'decision-attainment',
      label: '专业达成度分析',
      desc: '毕业要求与分解指标点达成态势、雷达对比及课程支撑明细',
      icon: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3a9 9 0 1 0 9 9"/><path d="M12 3v9l6.2-3.6"/><circle cx="12" cy="12" r="2.2"/></svg>',
    },
    {
      id: 'decision-ai-course',
      label: 'AI课程运行',
      desc: 'AI课程调用中枢、智能体筛选、分日趋势与活跃排行',
      icon: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="3.2"/><path d="M12 3v2.4M12 18.6V21M3 12h2.4M18.6 12H21M5.6 5.6l1.7 1.7M16.7 16.7l1.7 1.7M18.4 5.6l-1.7 1.7M7.3 16.7l-1.7 1.7"/></svg>',
    },
    {
      id: 'decision-learning-path',
      label: '个性化学习路径',
      desc: '自适应学习方案、高频知识点热力与学生成长画像',
      icon: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="5" cy="18" r="2.2"/><circle cx="12" cy="11" r="2.2"/><circle cx="19" cy="6" r="2.2"/><path d="M6.8 16.4l3.4-3.8M13.9 9.7l3.2-2.4"/><path d="M16 6h3v3"/></svg>',
    },
  ]

  const HUB_SUBS = [
    {
      id: 'hub-intro',
      slideIndex: 1,
      label: '专业概况',
      desc: '专业定位、毕业学分、师资结构与科研底蕴',
      icon: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 10v6M12 7h.01"/></svg>',
    },
    {
      id: 'hub-panorama',
      slideIndex: 2,
      label: '专业全景',
      desc: '从产业链到知识点的八层贯通全景图',
      icon: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18"/></svg>',
    },
    {
      id: 'hub-teachers',
      slideIndex: 3,
      label: '名师风采',
      desc: '国家级一流课程负责人与骨干教师团队',
      icon: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="9" cy="8" r="3.2"/><path d="M3.5 19a5.5 5.5 0 0 1 11 0"/><circle cx="17" cy="9.5" r="2.5"/><path d="M15.5 19a4.5 4.5 0 0 1 5-4.4"/></svg>',
    },
    {
      id: 'hub-courses',
      slideIndex: 4,
      label: '优秀课程',
      desc: '覆盖专业核心与上中下游全工艺链的一流课程',
      icon: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16.5H6.5A2.5 2.5 0 0 0 4 22V5.5z"/><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M9 8h7M9 12h5"/></svg>',
    },
  ]

  const HOME_SLIDES = [
    { id: 'hero', label: '首页' },
    { id: 'intro', label: '专业介绍' },
    { id: 'panorama', label: '专业全景图' },
    { id: 'teachers', label: '名师介绍' },
    { id: 'courses', label: '优秀课程' },
  ]

  const reducedMotion = () => Boolean(root.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches)
  const clampIndex = (value, max) => Math.max(0, Math.min(max, value))

  const APPEARANCE_ICON =
    '<svg viewBox="0 0 24 24" width="17" height="17" aria-hidden="true"><circle cx="12" cy="12" r="8" fill="none" stroke="currentColor" stroke-width="1.7"/><path d="M12 4a8 8 0 0 1 0 16Z" fill="currentColor"/></svg>'

  class FutureLearningCenter extends HTMLElement {
    connectedCallback() {
      if (this.initialized) return
      this.initialized = true
      this.activeTab = root.location?.hash === '#decision-attainment' ? 'decision-attainment' : 'home'
      this.resourceSubTab = 'resource-courseware'
      this.learningSubTab = 'learning-knowledge'
      this.decisionSubTab = this.activeTab === 'decision-attainment' ? this.activeTab : 'decision-overview'
      this.decisionController = null
      this.panoramaView = 'relations'
      this.courseFilter = 'all'
      this.coursewareCategory = '全部'
      this.coursewareQuery = ''
      this.resourceFilter = '全部'
      this.resourceQuery = ''
      this.toolboxCourseId = ''
      this.agentCategory = '全部'
      this.agentQuery = ''
      this.agentSwiperPage = 0
      this.agentCourseTab = '全部'
      this.taskRoleFilter = '全部'
      this.taskCourseFilter = '全部'
      this.taskQuery = ''
      this.courseResCategory = 'all'
      this.courseResQuery = ''
      this.courseResAiOnly = false
      this.taskSelectedRole = undefined
      this._taskCatalogSignature = ''
      this.taskPanorama = null
      this.literacyActivePillar = 'R1'
      this.literacyFilter = 'all'
      this.literacyQuery = ''
      this.literacyView = 'spotlight'
      this.literacyCollapsed = new Set()
      this.activeGroupId = 'cg-core'
      this.cgLayout = 'cluster'
      this.cgSearch = ''
      this.cgSelectedCourse = null
      this.cgSelectedNode = null
      this.cgLayoutMenuOpen = false
      this._cg = null
      this.openSubmenu = null
      this.sandboxOpen = false
      this.sandboxHoverId = null
      this._txToken = 0
      this._txTimers = []
      this._interiorAnim = null
      this._roomAnim = null
      this.panoramaRenderer = null
      this.deckIndex = 0
      this.deckAnimating = false
      this.openingDone = false
      this.render()
      this.bindGlobalEvents()
    }

    disconnectedCallback() {
      this.cancelSpatialTransition()
      this.destroySpatial()
      this.destroyLumina()
      this.destroyParticle()
      this.destroyPanorama()
      this.destroyTaskPanorama()
      this.destroyTalentPlan()
      this.destroyCourseClusterGraph()
      this.destroyDecisionCenter()
      if (this._onDocClick) document.removeEventListener('click', this._onDocClick)
      if (this._onKeyDown) document.removeEventListener('keydown', this._onKeyDown)
      if (this._onResize) root.removeEventListener('resize', this._onResize)
      clearTimeout(this._deckTimer)
      ;(this._openingTimers || []).forEach(clearTimeout)
    }

    cancelSpatialTransition() {
      ;(this._txTimers || []).forEach(clearTimeout)
      this._txTimers = []
      if (this._interiorAnim) {
        try { this._interiorAnim.cancel() } catch { /* ignore */ }
        this._interiorAnim = null
      }
      if (this._roomAnim) {
        try { this._roomAnim.cancel() } catch { /* ignore */ }
        this._roomAnim = null
      }
      const interior = this.querySelector('[data-flc-interior]')
      if (interior) {
        interior.style.opacity = ''
        interior.style.transform = ''
        interior.style.pointerEvents = ''
      }
      const body = this.querySelector('[data-flc-body]')
      if (body) {
        body.style.opacity = ''
        body.style.transform = ''
      }
    }

    scheduleTx(fn, delay) {
      const id = setTimeout(fn, delay)
      this._txTimers.push(id)
      return id
    }

    get isSpatial() {
      return this.getAttribute('variant') === 'spatial'
    }

    get isLumina() {
      return this.getAttribute('variant') === 'lumina'
    }

    get isParticle() {
      return this.getAttribute('variant') === 'particle'
    }

    destroySpatial() {
      if (this._spatial) {
        try { this._spatial.destroy?.() } catch { /* ignore */ }
        this._spatial = null
      }
    }

    destroyLumina() {
      if (this._lumina) {
        try { this._lumina.destroy?.() } catch { /* ignore */ }
        this._lumina = null
      }
    }

    destroyParticle() {
      if (this._particle) {
        try { this._particle.destroy?.() } catch { /* ignore */ }
        this._particle = null
      }
    }

    get assetBase() {
      return this.getAttribute('asset-base') || (root.location.protocol === 'file:' ? './public/results-assets/' : './results-assets/')
    }

    get isEditing() {
      return Boolean(this.closest('.results-portal-shell')?.classList.contains('results-editing'))
    }

    savedText(key, fallback = '') {
      return root.ResultsPageEditor?.getText ? root.ResultsPageEditor.getText(key, fallback) : fallback
    }

    inlineEditAttrs(key, fallback = '', options = {}) {
      return root.ResultsPageEditor?.editableAttrs
        ? root.ResultsPageEditor.editableAttrs(key, fallback, { ...options, editing: this.isEditing })
        : ''
    }

    getFutureModules() {
      const fromShell = this.closest?.('.results-portal-shell')?.resultsEditor?.state?.futureModules
      const fromApi = !fromShell && root.ResultsPageEditor?.read?.()?.futureModules
      const list = Array.isArray(fromShell) && fromShell.length
        ? fromShell
        : Array.isArray(fromApi) && fromApi.length
          ? fromApi
          : DEFAULT_FUTURE_MODULES
      return list.map(item => ({ ...item, visible: item.visible !== false }))
    }

    getVisibleFutureModuleIdSet() {
      const set = new Set(['hub'])
      for (const m of this.getFutureModules()) {
        if (m.visible !== false) set.add(m.id)
      }
      return set
    }

    isFutureModuleVisible(id) {
      const canonical = canonicalFutureModuleId(id)
      if (canonical === 'hub') return true
      return this.getVisibleFutureModuleIdSet().has(canonical)
    }

    getVisibleTopNav() {
      const modules = this.getFutureModules()
      const byId = new Map(TOP_NAV.map(item => [item.id, item]))
      const ordered = [TOP_NAV[0]]
      for (const m of modules) {
        if (m.visible !== false && byId.has(m.id)) {
          ordered.push(byId.get(m.id))
        }
      }
      return ordered
    }

    applyFutureModules(futureModules) {
      const list = Array.isArray(futureModules) && futureModules.length ? futureModules : this.getFutureModules()
      const sig = JSON.stringify(list)
      if (this._futureModulesSig === sig) return
      this._futureModulesSig = sig
      this._spatialLandmarksCache = null

      if (this.activeTab !== 'home' && !this.isFutureModuleVisible(this.activeTab)) {
        this.cleanupActiveModule()
        this.activeTab = 'home'
      }

      if (this.isSpatial) {
        this.destroySpatial()
        this.dataset.spatialHome = String(this.activeTab === 'home')
        const interior = this.querySelector('[data-flc-interior]')
        if (interior) interior.hidden = this.activeTab === 'home'
        this.ensureSpatialWorldMounted()
        if (this.activeTab !== 'home') {
          this.updateSpatialHeader()
          this._spatial?.setBackgroundPaused?.(true)
        }
        return
      }
      if (this.isLumina) {
        this.destroyLumina()
        this.dataset.luminaHome = String(this.activeTab === 'home')
        const interior = this.querySelector('[data-flc-lumina-interior]')
        if (interior) interior.hidden = this.activeTab === 'home'
        this.ensureLuminaWorldMounted()
        if (this.activeTab !== 'home') {
          this.updateLuminaHeader()
          this._lumina?.setPaused?.(true)
        }
        return
      }
      if (this.isParticle) {
        this.destroyParticle()
        this.dataset.particleHome = String(this.activeTab === 'home')
        const interior = this.querySelector('[data-flc-particle-interior]')
        if (interior) interior.hidden = this.activeTab === 'home'
        this.ensureParticleWorldMounted()
        if (this.activeTab !== 'home') {
          this.updateParticleHeader()
          this._particle?.setPaused?.(true)
        }
        return
      }
      const nav = this.querySelector('.flc-nav')
      if (nav) {
        nav.innerHTML = this.getVisibleTopNav().map(item => {
          const isActive = item.id === 'learning'
            ? this.activeTab.startsWith('learning-')
            : item.id === 'resource'
              ? this.activeTab.startsWith('resource-') || this.activeTab === 'resource'
              : item.id === 'decision'
                ? this.activeTab.startsWith('decision-') || this.activeTab === 'decision'
                : this.activeTab === item.id
          return `<button type="button" class="flc-nav-item ${isActive ? 'is-active' : ''}" data-flc-nav="${item.id}" ${item.hasSubmenu ? `aria-controls="flc-${item.id}-submenu" aria-expanded="false"` : ''}>${esc(item.label)}</button>`
        }).join('')
      }
      if (this.activeTab === 'home') this.renderActivePanel()
    }

    get data() {
      return root.FutureLearningCenterData || {}
    }

    buildKnowledgeDomainContext(selection = 'knowledge-domain') {
      if (!root.KnowledgeDomainContext?.build) return null
      const school = this.data.school || {}
      return root.KnowledgeDomainContext.build(new URL(root.location.href), {
        selection,
        schoolName: school.name || '内蒙古大学',
        majorName: school.major || '生物制造专业',
      })
    }

    buildAbilityDimensionContext() {
      if (!root.AbilityDimensionModel?.context) return null
      const school = this.data.school || {}
      return root.AbilityDimensionModel.context(new URL(root.location.href), {
        schoolName: school.name || '内蒙古大学',
        majorName: school.major || '生物制造专业',
      })
    }

    bindGlobalEvents() {
      this._onDocClick = event => {
        if (this.cgLayoutMenuOpen) {
          const cgWrap = this.querySelector('.flc-cg-layout-wrap')
          if (!cgWrap?.contains(event.target)) {
            this.setCgLayoutMenuOpen(false)
          }
        }
        if (this.sandboxOpen) {
          const pop = this.querySelector('[data-flc-sandbox-popover]')
          const triggers = this.querySelectorAll('[data-flc-sandbox-toggle]')
          const hitTrigger = [...triggers].some(btn => btn.contains(event.target))
          if (!pop?.contains(event.target) && !hitTrigger) {
            this.setSandboxOpen(false)
          }
        }
        if (!this.openSubmenu) return
        const menu = this.querySelector(`.flc-submenu[data-flc-submenu="${this.openSubmenu}"]`)
        const trigger = this.querySelector(`[data-flc-nav="${this.openSubmenu}"]`)
        if (!menu?.contains(event.target) && !trigger?.contains(event.target)) {
          this.setSubmenuOpen(null)
        }
      }
      this._onKeyDown = event => {
        if (this.handleDeckKey(event)) return
        if (event.key === 'Escape') {
          if (this.querySelector('.flc-detail-overlay')) {
            this.closeDetailModal()
          } else if (this.sandboxOpen) {
            this.setSandboxOpen(false)
          } else if (this.cgLayoutMenuOpen) {
            this.setCgLayoutMenuOpen(false)
          } else if (this.openSubmenu) {
            this.setSubmenuOpen(null)
          }
          return
        }
        if (
          this.isSpatial
          && this.activeTab !== 'home'
          && (event.key === 'm' || event.key === 'M')
          && !event.metaKey
          && !event.ctrlKey
          && !event.altKey
          && !this.querySelector('.flc-detail-overlay')
        ) {
          const active = document.activeElement
          if (active && active.matches?.('input, textarea, select, [contenteditable="true"]')) return
          event.preventDefault()
          this.setSandboxOpen(!this.sandboxOpen)
        }
      }
      this._onResize = () => {
        if (this.openSubmenu) this.positionSubmenu(this.openSubmenu)
        if (this.sandboxOpen) this.positionSandboxPopover()
        this.updateRail()
        if (this.activeTab === 'learning-course-group' && this._cg) {
          this.cgFitView(false)
        }
      }
      document.addEventListener('click', this._onDocClick)
      document.addEventListener('keydown', this._onKeyDown)
      root.addEventListener('resize', this._onResize)
      this.addEventListener('wheel', event => this.handleDeckWheel(event), { passive: false })
      this.addEventListener('touchstart', event => {
        const touch = event.touches[0]
        this._touch = touch && this.isDeckReady() ? { x: touch.clientX, y: touch.clientY, target: event.target } : null
      }, { passive: true })
      this.addEventListener('touchend', event => {
        const start = this._touch
        this._touch = null
        const touch = event.changedTouches[0]
        if (!start || !touch || !this.isDeckReady()) return
        const dx = touch.clientX - start.x
        const dy = touch.clientY - start.y
        if (Math.abs(dy) < 56 || Math.abs(dy) < Math.abs(dx) * 1.2) return
        if (start.target.closest?.('.mpr-viewport')) return
        if (this.canScrollInner(start.target, -dy)) return
        this.goToSlide(this.deckIndex + (dy < 0 ? 1 : -1))
      }, { passive: true })
      // Programmatic focus must never shift the locked deck containers.
      this.addEventListener('scroll', event => {
        const el = event.target
        if (el instanceof Element && el.matches('[data-flc-deck], [data-flc-deck-track], .flc-slide, .flc-body-deck')) {
          el.scrollTop = 0
          el.scrollLeft = 0
        }
      }, true)
    }

    isDeckReady() {
      if (this.isSpatial) return false
      return (this.activeTab === 'home' || this.activeTab.startsWith('hub-'))
        && Boolean(this.querySelector('[data-flc-deck]'))
        && !this.querySelector('.flc-detail-overlay')
    }

    canScrollInner(target, delta) {
      const deck = this.querySelector('[data-flc-deck]')
      let el = target instanceof Element ? target : null
      while (el && el !== deck && el !== this) {
        if (el.scrollHeight > el.clientHeight + 1) {
          const style = root.getComputedStyle(el)
          if (/(auto|scroll)/.test(style.overflowY)) {
            if (delta > 0 && el.scrollTop + el.clientHeight < el.scrollHeight - 1) return true
            if (delta < 0 && el.scrollTop > 0) return true
          }
        }
        el = el.parentElement
      }
      return false
    }

    handleDeckWheel(event) {
      if (!this.isDeckReady()) return
      if (this.querySelector('.flc-opening')) { event.preventDefault(); return }
      const deck = this.querySelector('[data-flc-deck]')
      if (!deck.contains(event.target) || event.defaultPrevented || event.ctrlKey) return
      const dy = event.deltaY
      if (Math.abs(event.deltaX) > Math.abs(dy)) return
      if (this.canScrollInner(event.target, dy)) return
      event.preventDefault()
      const now = root.performance?.now?.() ?? Date.now()
      const magnitude = Math.abs(dy) * (event.deltaMode === 1 ? 16 : 1)
      const gap = now - (this._wheelAt || 0)
      const previous = this._wheelMagnitude || 0
      this._wheelAt = now
      this._wheelMagnitude = magnitude
      if (this.deckAnimating || magnitude < 6) return
      // Trackpad inertia decays continuously; only a new gesture or a steady wheel notch turns the page.
      const fresh = gap > 200 || (magnitude >= previous && magnitude >= 40)
      if (!fresh) return
      this.goToSlide(this.deckIndex + (dy > 0 ? 1 : -1))
    }

    handleDeckKey(event) {
      if (!this.isDeckReady() || event.altKey || event.ctrlKey || event.metaKey) return false
      const target = event.target
      if (target instanceof Element) {
        if (target.closest('input, textarea, select, [contenteditable="true"], .mpr-graph')) return false
        if (target !== document.body && !this.contains(target)) return false
      }
      const map = { ArrowDown: 1, PageDown: 1, ArrowUp: -1, PageUp: -1 }
      let next = null
      if (event.key in map) {
        if (target instanceof Element && this.canScrollInner(target, map[event.key])) return false
        next = this.deckIndex + map[event.key]
      } else if (event.key === 'Home' && !(target instanceof Element && target.closest('[data-flc-course-grid]'))) {
        next = 0
      } else if (event.key === 'End' && !(target instanceof Element && target.closest('[data-flc-course-grid]'))) {
        next = HOME_SLIDES.length - 1
      }
      if (next === null) return false
      event.preventDefault()
      if (!this.querySelector('.flc-opening')) this.goToSlide(next)
      return true
    }

    goToSlide(index) {
      const minSlide = this.activeTab.startsWith('hub-') ? 1 : 0
      const next = Math.max(minSlide, clampIndex(index, HOME_SLIDES.length - 1))
      if (next === this.deckIndex) return
      this.deckIndex = next
      this.deckAnimating = true
      clearTimeout(this._deckTimer)
      this._deckTimer = setTimeout(() => { this.deckAnimating = false }, reducedMotion() ? 80 : 980)
      if (this.activeTab.startsWith('hub-')) {
        const matched = HUB_SUBS.find(item => item.slideIndex === next)
        if (matched && this.activeTab !== matched.id) {
          this.activeTab = matched.id
          this.hubSubTab = matched.id
          if (this.isParticle) this.updateParticleHeader()
          if (this.isLumina) this.updateLuminaHeader()
        }
      }
      this.updateDeck()
    }

    updateDeck() {
      const deck = this.querySelector('[data-flc-deck]')
      const track = this.querySelector('[data-flc-deck-track]')
      if (!deck || !track) return
      track.style.transform = `translate3d(0, ${-this.deckIndex * 100}%, 0)`
      const slides = this.querySelectorAll('[data-flc-slide]')
      slides.forEach((slide, index) => {
        const current = index === this.deckIndex
        slide.classList.toggle('is-active', current && this.openingDone)
        slide.classList.toggle('is-seen', slide.classList.contains('is-seen') || (current && this.openingDone))
        slide.setAttribute('aria-hidden', String(!current))
        slide.inert = !current
      })
      deck.dataset.tone = slides[this.deckIndex]?.dataset.tone || 'light'
      deck.querySelectorAll('.flc-deck-dots [data-flc-deck-go]').forEach(dot => {
        const current = Number(dot.dataset.flcDeckGo) === this.deckIndex
        dot.classList.toggle('is-active', current)
        if (current) dot.setAttribute('aria-current', 'true')
        else dot.removeAttribute('aria-current')
      })
    }

    updateRail() {
      const rail = this.querySelector('[data-flc-course-grid]')
      if (!rail) return
      const max = Math.max(0, rail.scrollWidth - rail.clientWidth)
      const ratio = rail.scrollWidth ? Math.min(1, rail.clientWidth / rail.scrollWidth) : 1
      const progress = max ? rail.scrollLeft / max : 0
      const bar = this.querySelector('[data-flc-rail-bar]')
      if (bar) {
        bar.style.width = `${ratio * 100}%`
        bar.style.transform = `translateX(${progress * (1 / ratio - 1) * 100}%)`
      }
      const prev = this.querySelector('[data-flc-rail="prev"]')
      const next = this.querySelector('[data-flc-rail="next"]')
      if (prev) prev.disabled = rail.scrollLeft <= 2
      if (next) next.disabled = rail.scrollLeft >= max - 2
    }

    scrollRail(direction) {
      const rail = this.querySelector('[data-flc-course-grid]')
      if (!rail) return
      const card = rail.querySelector('.flc-course-card')
      const step = card ? card.getBoundingClientRect().width + 20 : rail.clientWidth * 0.8
      const count = Math.max(1, Math.floor(rail.clientWidth / step))
      rail.scrollBy({ left: direction * step * count, behavior: reducedMotion() ? 'auto' : 'smooth' })
    }

    playOpening() {
      if (this.openingDone) return
      const shell = this.querySelector('.flc-shell')
      if (!shell || reducedMotion()) { this.finishOpening(); return }
      const { school = {} } = this.data
      const title = String(school.major || '生物制造专业').replace(/专业$/, '')
      const overlay = document.createElement('div')
      overlay.className = 'flc-opening'
      overlay.innerHTML = `
        <div class="flc-opening-center" aria-hidden="true">
          <img class="flc-opening-logo" src="${esc(`${this.assetBase}imu-logo.png`)}" alt="" />
          <p class="flc-opening-title">${[...title].map((ch, i) => `<span style="--i:${i}">${esc(ch)}</span>`).join('')}</p>
          <p class="flc-opening-sub">${esc(school.name || '')} · 未来学习中心</p>
          <i class="flc-opening-line"></i>
        </div>
        <button type="button" class="flc-opening-skip" data-flc-opening-skip>跳过</button>`
      shell.appendChild(overlay)
      overlay.querySelector('[data-flc-opening-skip]').addEventListener('click', () => this.finishOpening(true))
      this._openingTimers = [
        setTimeout(() => this.finishOpening(), 2600),
      ]
    }

    finishOpening(skipped = false) {
      ;(this._openingTimers || []).forEach(clearTimeout)
      this._openingTimers = []
      const overlay = this.querySelector('.flc-opening')
      this.openingDone = true
      this.querySelector('.flc-slide-hero')?.classList.add('is-entering')
      this.updateDeck()
      if (!overlay) return
      overlay.classList.add('is-leaving')
      setTimeout(() => overlay.remove(), skipped ? 380 : 900)
    }

    destroyPanorama() {
      if (this.panoramaRenderer) {
        try { this.panoramaRenderer.destroy?.() } catch { /* ignore */ }
        this.panoramaRenderer = null
      }
    }

    destroyTaskPanorama() {
      if (this.taskPanorama) {
        try { this.taskPanorama.destroy?.() } catch { /* ignore */ }
        this.taskPanorama = null
      }
    }

    positionSubmenu(group) {
      const menu = this.querySelector(`.flc-submenu[data-flc-submenu="${group}"]`)
      const trigger = this.querySelector(`[data-flc-nav="${group}"]`)
      const header = this.querySelector('.flc-header')
      if (!menu || !trigger || !header) return
      const hRect = header.getBoundingClientRect()
      const tRect = trigger.getBoundingClientRect()
      const width = menu.offsetWidth || 188
      const center = tRect.left + tRect.width / 2 - hRect.left
      const left = Math.max(16, Math.min(center - width / 2, hRect.width - width - 16))
      menu.style.setProperty('--flc-sub-left', `${left}px`)
      menu.style.setProperty('--flc-sub-tip', `${Math.max(18, Math.min(center - left, width - 18))}px`)
    }

    setSubmenuOpen(group) {
      this.openSubmenu = group || null
      ;['resource', 'learning', 'decision'].forEach(key => {
        const menu = this.querySelector(`.flc-submenu[data-flc-submenu="${key}"]`)
        const trigger = this.querySelector(`[data-flc-nav="${key}"]`)
        const isOpen = this.openSubmenu === key
        if (menu) menu.hidden = !isOpen
        if (trigger) trigger.setAttribute('aria-expanded', String(isOpen))
      })
      if (this.openSubmenu) {
        this.positionSubmenu(this.openSubmenu)
      }
    }

    getSpatialLandmarks() {
      if (!this._spatialLandmarksCache) {
        const builder = root.FutureLearningCenterSpatial?.buildLandmarks
        this._spatialLandmarksCache = builder
          ? builder(this.data, { visibleIds: this.getVisibleFutureModuleIdSet() })
          : []
      }
      return this._spatialLandmarksCache
    }

    getSpatialLandmarkId(tabId = this.activeTab) {
      if (!tabId || tabId === 'home' || tabId === 'hub' || tabId.startsWith('hub-')) return 'hub'
      if (root.FutureLearningCenterSpatial?.landmarkIdForTab) {
        return root.FutureLearningCenterSpatial.landmarkIdForTab(tabId)
      }
      if (tabId === 'resource' || tabId.startsWith('resource-')) return 'resource'
      if (tabId === 'learning' || tabId.startsWith('learning-')) return 'learning'
      if (tabId === 'decision' || tabId.startsWith('decision-')) return 'decision'
      return tabId
    }

    getDefaultTabForLandmark(lm) {
      if (!lm || lm.isHub) return 'home'
      if (lm.id === 'resource') return this.resourceSubTab || 'resource-courseware'
      if (lm.id === 'learning') return this.learningSubTab || 'learning-knowledge'
      if (lm.id === 'decision') return this.decisionSubTab || 'decision-overview'
      return lm.targetTab || lm.id
    }

    getHeaderUtilControls() {
      const exitHref = this.getAttribute('exit-href') || './'
      return this.isEditing
        ? `<div class="flc-edit-actions">
             <button type="button" class="results-edit-control" data-results-edit="modules"><span class="results-source-icon" aria-hidden="true">&#xe888;</span>页面模块</button>
             <button type="button" class="results-edit-control" data-results-edit="style"><span class="results-source-icon" aria-hidden="true">&#xe879;</span>风格与布局</button>
           </div>`
        : `<div class="flc-header-utils">
             <button type="button" class="flc-theme-btn" data-flc-theme aria-label="切换深浅主题" title="切换深浅主题">${APPEARANCE_ICON}</button>
             <div class="flc-user-chip"><span class="flc-user-dot"></span><strong>Tre_Liu</strong></div>
             <a href="${esc(exitHref)}" class="flc-exit-btn results-source-icon" aria-label="返回专业工作台" title="返回专业工作台">&#xe7fa;</a>
           </div>`
    }

    getSandboxNodeCoords() {
      const coords = {}
      for (const lm of this.getSpatialLandmarks()) {
        coords[lm.id] = { x: lm.x, y: lm.y }
      }
      if (!coords.hub) {
        return {
          hub: { x: 50.0, y: 49.0 },
          talent: { x: 29.0, y: 26.0 },
          problem: { x: 49.5, y: 18.5 },
          resource: { x: 73.5, y: 24.5 },
          learning: { x: 18.0, y: 49.5 },
          industry: { x: 81.0, y: 50.5 },
          literacy: { x: 27.0, y: 71.0 },
          sharing: { x: 50.0, y: 78.5 },
          decision: { x: 74.5, y: 71.5 },
        }
      }
      return coords
    }

    buildSandboxArcPath(a, b, w = 1376, h = 768) {
      const x1 = (a.x / 100) * w
      const y1 = (a.y / 100) * h
      const x2 = (b.x / 100) * w
      const y2 = (b.y / 100) * h
      const mx = (x1 + x2) / 2
      const my = (y1 + y2) / 2
      const dx = x2 - x1
      const dy = y2 - y1
      const dist = Math.hypot(dx, dy) || 1
      const lift = Math.min(72, dist * 0.15)
      const cx = mx - (dy / dist) * lift
      const cy = my - Math.abs((dx / dist) * lift) * 0.5 - 16
      return `M ${x1.toFixed(1)} ${y1.toFixed(1)} Q ${cx.toFixed(1)} ${cy.toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}`
    }

    renderSandboxFootMarkup(previewId) {
      const landmarks = this.getSpatialLandmarks()
      const icons = root.FutureLearningCenterSpatial?.ICONS || {}
      const subIcons = root.FutureLearningCenterSpatial?.SUBMENU_ICONS || {}
      const curId = this.getSpatialLandmarkId(this.activeTab)
      const lm = landmarks.find(item => item.id === previewId) || landmarks.find(item => item.id === curId) || landmarks[0]
      if (!lm) return ''
      const isCurrent = lm.id === curId
      let actionsHtml = ''
      if (lm.isHub) {
        actionsHtml = `
          <div class="flc-sandbox-quick-pills" role="group" aria-label="专业全景枢纽快捷入口">
            ${(lm.subLinks || []).map(sub => {
              const subIcon = subIcons[sub.icon || sub.hubTab || sub.tab] || ''
              return `<button type="button" class="flc-sandbox-quick-pill" data-flc-sandbox-hub="${esc(sub.hubTab)}"><span class="flc-sandbox-quick-icon" aria-hidden="true">${subIcon}</span><span>${esc(sub.label)}</span></button>`
            }).join('')}
          </div>`
      } else if (lm.subLinks?.length) {
        actionsHtml = `
          <div class="flc-sandbox-quick-pills" role="group" aria-label="${esc(lm.name)}子模块直达">
            ${lm.subLinks.map(sub => {
              const subIcon = subIcons[sub.icon || sub.hubTab || sub.tab] || ''
              return `<button type="button" class="flc-sandbox-quick-pill ${this.activeTab === sub.tab ? 'is-active' : ''}" data-flc-sandbox-go="${esc(sub.tab)}" data-flc-sandbox-lm="${esc(lm.id)}"><span class="flc-sandbox-quick-icon" aria-hidden="true">${subIcon}</span><span>${esc(sub.label)}</span></button>`
            }).join('')}
          </div>`
      } else if (isCurrent) {
        actionsHtml = `<span class="flc-sandbox-here-tag">当前所在建筑</span>`
      } else {
        actionsHtml = `<button type="button" class="flc-sandbox-fly-btn" data-flc-sandbox-go="${esc(this.getDefaultTabForLandmark(lm))}" data-flc-sandbox-lm="${esc(lm.id)}"><span>飞镜前往</span><span aria-hidden="true">→</span></button>`
      }

      return `
        <div class="flc-sandbox-foot-info" style="--lm-accent:${esc(lm.accent || '#38bdf8')}">
          <span class="flc-sandbox-foot-icon">${icons[lm.id] || ''}</span>
          <div class="flc-sandbox-foot-copy">
            <strong>${esc(lm.name)}<em>· ${esc(lm.building)}</em></strong>
            <span>${esc(lm.tagline || '')}</span>
          </div>
        </div>
        <div class="flc-sandbox-foot-actions">${actionsHtml}</div>`
    }

    renderSandboxPopoverMarkup() {
      const landmarks = this.getSpatialLandmarks()
      const icons = root.FutureLearningCenterSpatial?.ICONS || {}
      const buildEdges = root.FutureLearningCenterSpatial?.buildEdges
      const edges = buildEdges ? buildEdges(landmarks) : []
      const coords = this.getSandboxNodeCoords()
      const curId = this.getSpatialLandmarkId(this.activeTab)
      const curLm = landmarks.find(item => item.id === curId)
      const mapSrc = `${this.assetBase}future-campus-map.jpg`
      const W = 1376
      const H = 768

      const edgesSvg = edges.map(edge => {
        const a = coords[edge.from]
        const b = coords[edge.to]
        if (!a || !b) return ''
        const isActive = edge.from === curId || edge.to === curId
        return `<path class="flc-sandbox-edge ${isActive ? 'is-linked' : ''}" data-sb-from="${esc(edge.from)}" data-sb-to="${esc(edge.to)}" d="${this.buildSandboxArcPath(a, b, W, H)}" />`
      }).join('')

      const nodesHtml = landmarks.map(lm => {
        const pt = coords[lm.id] || { x: lm.x, y: lm.y }
        const isCurrent = lm.id === curId
        const attrs = lm.isHub
          ? `data-flc-sandbox-hub="overview" data-flc-sandbox-node="${esc(lm.id)}"`
          : `data-flc-sandbox-go="${esc(this.getDefaultTabForLandmark(lm))}" data-flc-sandbox-lm="${esc(lm.id)}" data-flc-sandbox-node="${esc(lm.id)}"`
        return `
          <button
            type="button"
            class="flc-sandbox-node ${lm.isHub ? 'is-hub' : ''} ${isCurrent ? 'is-current' : ''}"
            style="left:${pt.x}%;top:${pt.y}%;--lm-accent:${esc(lm.accent)};"
            ${attrs}
            ${isCurrent ? 'aria-current="location"' : ''}
            aria-label="${esc(lm.name)}（${esc(lm.building)}）${isCurrent ? '，当前所在位置' : ''}"
          >
            <span class="flc-sandbox-chip">
              <span class="flc-sandbox-node-dot"><span class="flc-sandbox-node-icon">${icons[lm.id] || ''}</span></span>
              <span class="flc-sandbox-node-label">
                <strong>${esc(lm.isHub ? '全景枢纽' : lm.name)}</strong>
                <small>${esc(lm.building)}</small>
              </span>
              ${isCurrent ? '<em class="flc-sandbox-current-pill">当前</em>' : ''}
            </span>
            <span class="flc-sandbox-stem" aria-hidden="true"></span>
            <span class="flc-sandbox-beacon" aria-hidden="true"></span>
          </button>`
      }).join('')

      return `
        <section id="flc-sandbox-popover" class="flc-sandbox-popover" data-flc-sandbox-popover role="dialog" aria-label="校园空间沙盘切换" hidden>
          <header class="flc-sandbox-head">
            <div class="flc-sandbox-title">
              <span class="flc-sandbox-kicker">空间沙盘导览 · 2D 校园总图</span>
              <strong>当前位于：${esc(curLm ? `${curLm.building} · ${curLm.name}` : '未来学习中心')}</strong>
            </div>
            <button type="button" class="flc-sandbox-macro-cta" data-flc-spatial-macro>
              ${icons.macro || ''}
              <span>退回三维全景沙盘</span>
            </button>
          </header>
          <div class="flc-sandbox-map" data-flc-sandbox-map>
            <img class="flc-sandbox-map-img" src="${esc(mapSrc)}" alt="内蒙古大学生物制造专业未来学习中心二维空间校园总图" draggable="false" />
            <div class="flc-sandbox-map-veil" aria-hidden="true"></div>
            <svg class="flc-sandbox-svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true">
              ${edgesSvg}
              <path class="flc-sandbox-flight" data-flc-sandbox-flight d="" />
            </svg>
            ${nodesHtml}
          </div>
          <footer class="flc-sandbox-foot" data-flc-sandbox-foot>
            ${this.renderSandboxFootMarkup(curId)}
          </footer>
        </section>`
    }

    renderSpatialHeaderMarkup() {
      const { school } = this.data
      const landmarks = this.getSpatialLandmarks()
      const icons = root.FutureLearningCenterSpatial?.ICONS || {}
      const curId = this.getSpatialLandmarkId(this.activeTab)
      const lm = landmarks.find(item => item.id === curId) || landmarks[1] || {
        id: 'talent',
        name: '人才培养',
        building: '崇德学术馆',
        accent: '#3b82f6',
      }
      const roomSubs = curId === 'resource'
        ? RESOURCE_SUBS
        : curId === 'learning'
          ? LEARNING_SUBS
          : curId === 'decision'
            ? DECISION_SUBS
            : null

      return `
        <div class="flc-spbar-left">
          <button type="button" class="flc-brand flc-spbar-brand" data-flc-spatial-macro aria-label="退回未来学习中心三维全景沙盘" title="退回三维全景沙盘">
            <img class="flc-brand-logo" src="${esc(`${this.assetBase}imu-logo.png`)}" alt="内蒙古大学校徽" width="38" height="38" />
            <span class="flc-brand-text">
              <strong>${esc(school?.name || '内蒙古大学')} · 未来学习中心</strong>
              <span>${esc(school?.college || '生命科学学院')} · ${esc(school?.major || '生物制造专业')}</span>
            </span>
          </button>
        </div>

        <div class="flc-spbar-center">
          ${roomSubs ? `
            <nav class="flc-spbar-rooms" aria-label="${esc(lm.name)}馆内模块切换">
              ${roomSubs.map(sub => `
                <button type="button" class="flc-spbar-room ${this.activeTab === sub.id ? 'is-active' : ''}" data-flc-sub="${sub.id}" aria-current="${this.activeTab === sub.id ? 'page' : 'false'}">
                  <span class="flc-spbar-room-icon">${sub.icon}</span>
                  <span>${esc(sub.label)}</span>
                </button>`).join('')}
            </nav>` : ''}
        </div>

        <div class="flc-spbar-right">
          <div class="flc-spbar-sandbox-group" role="group" aria-label="空间沙盘导航">
            <button
              type="button"
              class="flc-spbar-sandbox-btn ${this.sandboxOpen ? 'is-open' : ''}"
              data-flc-sandbox-toggle="primary"
              aria-controls="flc-sandbox-popover"
              aria-expanded="${String(Boolean(this.sandboxOpen))}"
              title="展开微缩校园沙盘切换建筑（快捷键 M）"
            >
              <span class="flc-spbar-compass">${icons.compass || ''}</span>
              <span>沙盘切换</span>
              <i class="flc-spbar-caret" aria-hidden="true"></i>
            </button>
            <button
              type="button"
              class="flc-spbar-macro-btn"
              data-flc-spatial-macro
              aria-label="退回三维全景沙盘"
              title="拉远镜头退回三维全景沙盘"
            >
              ${icons.macro || ''}
              <span>全景</span>
            </button>
          </div>
          ${this.getHeaderUtilControls()}
        </div>
        ${this.renderSandboxPopoverMarkup()}`
    }

    updateSpatialHeader() {
      if (!this.isSpatial) return
      const header = this.querySelector('[data-flc-spatial-header]')
      if (!header) return
      this.sandboxOpen = false
      this.sandboxHoverId = null
      header.innerHTML = this.renderSpatialHeaderMarkup()
    }

    positionSandboxPopover() {
      const pop = this.querySelector('[data-flc-sandbox-popover]')
      const header = this.querySelector('[data-flc-spatial-header]')
      const trigger = this.querySelector('[data-flc-sandbox-toggle="primary"]') || this.querySelector('[data-flc-sandbox-toggle]')
      if (!pop || !header || !trigger) return
      const hRect = header.getBoundingClientRect()
      const tRect = trigger.getBoundingClientRect()
      const width = pop.offsetWidth || 560
      const center = tRect.left + tRect.width / 2 - hRect.left
      const left = Math.max(14, Math.min(center - width * 0.68, hRect.width - width - 14))
      pop.style.setProperty('--flc-sandbox-left', `${Math.round(left)}px`)
      pop.style.setProperty('--flc-sandbox-tip', `${Math.round(Math.max(24, Math.min(center - left, width - 24)))}px`)
    }

    setSandboxOpen(open) {
      this.sandboxOpen = Boolean(open)
      const pop = this.querySelector('[data-flc-sandbox-popover]')
      this.querySelectorAll('[data-flc-sandbox-toggle]').forEach(btn => {
        btn.setAttribute('aria-expanded', String(this.sandboxOpen))
        if (btn.dataset.flcSandboxToggle === 'primary') {
          btn.classList.toggle('is-open', this.sandboxOpen)
        }
      })
      if (!pop) return
      pop.hidden = !this.sandboxOpen
      if (this.sandboxOpen) {
        this.sandboxHoverId = null
        this.updateSandboxHover(null)
        this.positionSandboxPopover()
      }
    }

    updateSandboxHover(targetId) {
      this.sandboxHoverId = targetId || null
      const curId = this.getSpatialLandmarkId(this.activeTab)
      const previewId = this.sandboxHoverId || curId
      const foot = this.querySelector('[data-flc-sandbox-foot]')
      if (foot) {
        foot.innerHTML = this.renderSandboxFootMarkup(previewId)
      }
      const flight = this.querySelector('[data-flc-sandbox-flight]')
      if (!flight) return
      if (!this.sandboxHoverId || this.sandboxHoverId === curId) {
        flight.setAttribute('d', '')
        flight.classList.remove('is-active')
        return
      }
      const coords = this.getSandboxNodeCoords()
      const a = coords[curId]
      const b = coords[this.sandboxHoverId]
      if (!a || !b) return
      const targetLm = this.getSpatialLandmarks().find(l => l.id === this.sandboxHoverId)
      flight.style.setProperty('--flight-accent', targetLm?.accent || '#38bdf8')
      flight.setAttribute('d', this.buildSandboxArcPath(a, b, 1376, 768))
      flight.classList.add('is-active')
    }

    render() {
      const { school } = this.data
      const editControls = this.getHeaderUtilControls()
      this._futureModulesSig = JSON.stringify(this.getFutureModules())
      this._spatialLandmarksCache = null

      if (this.isParticle) {
        this.dataset.particleHome = String(this.activeTab === 'home')
        this.innerHTML = `
          <div class="flc-shell flc-shell-particle">
            <div class="flc-particle-world-host" data-flc-particle-host></div>
            <div class="flc-particle-interior" data-flc-particle-interior ${this.activeTab === 'home' ? 'hidden' : ''}>
              <header class="flc-header flc-header-particle" data-flc-particle-header>
                ${this.activeTab === 'home' ? '' : this.renderParticleHeaderMarkup()}
              </header>
              <div class="flc-body" data-flc-body></div>
            </div>
          </div>`
        this.bindEvents()
        this.ensureParticleWorldMounted()
        if (this.activeTab !== 'home') {
          this.renderActivePanelContent()
          this._particle?.setPaused?.(true)
        }
        return
      }

      if (this.isLumina) {
        this.dataset.luminaHome = String(this.activeTab === 'home')
        this.innerHTML = `
          <div class="flc-shell flc-shell-lumina">
            <div class="flc-lumina-world-host" data-flc-lumina-host></div>
            <div class="flc-lumina-interior" data-flc-lumina-interior ${this.activeTab === 'home' ? 'hidden' : ''}>
              <header class="flc-header flc-header-lumina" data-flc-lumina-header>
                ${this.activeTab === 'home' ? '' : this.renderLuminaHeaderMarkup()}
              </header>
              <div class="flc-body" data-flc-body></div>
            </div>
          </div>`
        this.bindEvents()
        this.ensureLuminaWorldMounted()
        if (this.activeTab !== 'home') {
          this.renderActivePanelContent()
          this._lumina?.setPaused?.(true)
        }
        return
      }

      if (this.isSpatial) {
        this.dataset.spatialHome = String(this.activeTab === 'home')
        this.innerHTML = `
          <div class="flc-shell flc-shell-spatial">
            <div class="flc-spatial-world-host" data-flc-spatial-host></div>
            <div class="flc-spatial-portal-flash" data-flc-portal-flash aria-hidden="true"></div>
            <div class="flc-spatial-interior" data-flc-interior ${this.activeTab === 'home' ? 'hidden' : ''}>
              <header class="flc-header flc-header-spatial" data-flc-spatial-header>
                ${this.activeTab === 'home' ? '' : this.renderSpatialHeaderMarkup()}
              </header>
              <div class="flc-body" data-flc-body></div>
            </div>
          </div>`
        this.bindEvents()
        this.ensureSpatialWorldMounted()
        if (this.activeTab !== 'home') {
          this.renderActivePanelContent()
          this._spatial?.setBackgroundPaused?.(true)
        }
        return
      }

      this.innerHTML = `
        <div class="flc-shell">
          <header class="flc-header">
            <div class="flc-brand" role="button" tabindex="0" data-flc-nav="home" aria-label="返回未来学习中心首页">
              <img class="flc-brand-logo" src="${esc(`${this.assetBase}imu-logo.png`)}" alt="内蒙古大学校徽" width="42" height="42" />
              <div class="flc-brand-text">
                <strong>${esc(school?.name || '内蒙古大学')} · 未来学习中心</strong>
                <span>${esc(school?.college || '生命科学学院')} · ${esc(school?.major || '生物制造专业')}</span>
              </div>
            </div>
            <nav class="flc-nav" aria-label="未来学习中心导航">
              ${this.getVisibleTopNav().map(item => {
                const isActive = item.id === 'learning'
                  ? this.activeTab.startsWith('learning-')
                  : item.id === 'resource'
                    ? this.activeTab.startsWith('resource-') || this.activeTab === 'resource'
                    : item.id === 'decision'
                      ? this.activeTab.startsWith('decision-') || this.activeTab === 'decision'
                      : this.activeTab === item.id
                return `<button type="button" class="flc-nav-item ${isActive ? 'is-active' : ''}" data-flc-nav="${item.id}" ${item.hasSubmenu ? `aria-controls="flc-${item.id}-submenu" aria-expanded="false"` : ''}>${esc(item.label)}</button>`
              }).join('')}
            </nav>
            ${editControls}
            <nav id="flc-resource-submenu" class="flc-submenu" data-flc-submenu="resource" aria-label="资源中心二级导航" hidden>
              <div class="flc-submenu-list">
                ${RESOURCE_SUBS.map(sub => `
                  <button type="button" class="flc-submenu-item ${this.activeTab === sub.id ? 'is-active' : ''}" data-flc-sub="${sub.id}">
                    <span class="flc-submenu-icon">${sub.icon}</span>
                    <span class="flc-submenu-label">${esc(sub.label)}</span>
                  </button>`).join('')}
              </div>
            </nav>
            <nav id="flc-learning-submenu" class="flc-submenu" data-flc-submenu="learning" aria-label="学习中心二级导航" hidden>
              <div class="flc-submenu-list">
                ${LEARNING_SUBS.map(sub => `
                  <button type="button" class="flc-submenu-item ${this.activeTab === sub.id ? 'is-active' : ''}" data-flc-sub="${sub.id}">
                    <span class="flc-submenu-icon">${sub.icon}</span>
                    <span class="flc-submenu-label">${esc(sub.label)}</span>
                  </button>`).join('')}
              </div>
            </nav>
            <nav id="flc-decision-submenu" class="flc-submenu" data-flc-submenu="decision" aria-label="数据决策中心二级导航" hidden>
              <div class="flc-submenu-list">
                ${DECISION_SUBS.map(sub => `
                  <button type="button" class="flc-submenu-item ${this.activeTab === sub.id ? 'is-active' : ''}" data-flc-sub="${sub.id}">
                    <span class="flc-submenu-icon">${sub.icon}</span>
                    <span class="flc-submenu-label">${esc(sub.label)}</span>
                  </button>`).join('')}
              </div>
            </nav>
          </header>
          <div class="flc-body" data-flc-body></div>
        </div>`

      this.bindEvents()
      this.renderActivePanel()
    }

    ensureSpatialWorldMounted() {
      if (!this.isSpatial || this._spatial) return
      const host = this.querySelector('[data-flc-spatial-host]')
      if (host && root.FutureLearningCenterSpatial?.mount) {
        this._spatial = root.FutureLearningCenterSpatial.mount(this, host)
      }
    }

    ensureParticleWorldMounted() {
      if (!this.isParticle || this._particle) return
      const host = this.querySelector('[data-flc-particle-host]')
      if (host && root.FutureLearningCenterParticle?.mount) {
        this._particle = root.FutureLearningCenterParticle.mount(this, host)
      }
    }

    renderParticleHeaderMarkup() {
      const curId = this.getSpatialLandmarkId(this.activeTab)
      const roomSubs = curId === 'hub'
        ? HUB_SUBS
        : curId === 'resource'
          ? RESOURCE_SUBS
          : curId === 'learning'
            ? LEARNING_SUBS
            : curId === 'decision'
              ? DECISION_SUBS
              : null
      const meta = this._particle?.getCentreMeta?.(this._particleCentreId)
      const labelMap = {
        hub: '专业全景枢纽',
        talent: '人才培养',
        problem: '问题中心',
        resource: '资源中心',
        learning: '学习中心',
        literacy: '素养中心',
        industry: '产教中心',
        sharing: '开放共享中心',
        decision: '数据决策中心',
      }
      const title = labelMap[curId] || meta?.name || '未来学习中心'
      return `
        <div class="flc-lbar-left">
          <button type="button" class="flc-lbar-back" data-flc-particle-back aria-label="返回未来学习中心4光粒门户">
            <span aria-hidden="true">←</span>
            <span>返回光粒门户</span>
          </button>
          <span class="flc-lbar-centre-pill"><i></i><strong>${esc(title)}</strong></span>
        </div>
        <div class="flc-lbar-center">
          ${roomSubs ? `
            <nav class="flc-spbar-rooms" aria-label="${esc(title)}模块切换">
              ${roomSubs.map(sub => `
                <button type="button" class="flc-spbar-room ${this.activeTab === sub.id ? 'is-active' : ''}" data-flc-sub="${sub.id}" aria-current="${this.activeTab === sub.id ? 'page' : 'false'}">
                  <span class="flc-spbar-room-icon">${sub.icon}</span>
                  <span>${esc(sub.label)}</span>
                </button>`).join('')}
            </nav>` : ''}
        </div>
        <div class="flc-lbar-right">
          ${this.getHeaderUtilControls()}
        </div>`
    }

    updateParticleHeader() {
      if (!this.isParticle) return
      const header = this.querySelector('[data-flc-particle-header]')
      if (!header) return
      header.innerHTML = this.renderParticleHeaderMarkup()
    }

    enterParticleTab(tabId, centreId = null) {
      if (!this.isParticle) return
      const normalized = this.normalizeTabId(tabId)
      if (!normalized || normalized === 'home' || !this.isFutureModuleVisible(normalized)) {
        this.exitParticleInterior()
        return
      }
      const wasHubDeck = this.activeTab.startsWith('hub-') && normalized.startsWith('hub-') && Boolean(this.querySelector('[data-flc-deck]'))
      this._particleCentreId = centreId || (normalized.startsWith('hub-') ? 'hub' : null)
      this.activeTab = normalized
      if (normalized.startsWith('hub-')) this.hubSubTab = normalized
      if (normalized.startsWith('resource-')) this.resourceSubTab = normalized
      if (normalized.startsWith('learning-')) this.learningSubTab = normalized
      if (normalized.startsWith('decision-')) this.decisionSubTab = normalized
      this.dataset.particleHome = 'false'
      const interior = this.querySelector('[data-flc-particle-interior]')
      if (interior) interior.hidden = false
      this._particle?.setPaused?.(true)
      this.updateParticleHeader()
      if (wasHubDeck) {
        const sub = HUB_SUBS.find(item => item.id === normalized) || HUB_SUBS[0]
        this.goToSlide(sub.slideIndex)
        return
      }
      this.renderActivePanelContent()
    }

    exitParticleInterior() {
      if (!this.isParticle) return
      this.cleanupActiveModule()
      this.activeTab = 'home'
      this.dataset.particleHome = 'true'
      const interior = this.querySelector('[data-flc-particle-interior]')
      if (interior) interior.hidden = true
      this._particle?.setPaused?.(false)
    }

    ensureLuminaWorldMounted() {
      if (!this.isLumina || this._lumina) return
      const host = this.querySelector('[data-flc-lumina-host]')
      if (host && root.FutureLearningCenterLumina?.mount) {
        this._lumina = root.FutureLearningCenterLumina.mount(this, host)
      }
    }

    renderLuminaHeaderMarkup() {
      const curId = this.getSpatialLandmarkId(this.activeTab)
      const roomSubs = curId === 'resource'
        ? RESOURCE_SUBS
        : curId === 'learning'
          ? LEARNING_SUBS
          : curId === 'decision'
            ? DECISION_SUBS
            : null
      const meta = this._lumina?.getCentreMeta?.(this._luminaCentreId)
      const labelMap = {
        talent: '人才培养',
        problem: '问题中心',
        resource: '资源中心',
        learning: '学习中心',
        literacy: '素养中心',
        industry: '产教中心',
        sharing: '开放共享中心',
        decision: '数据决策中心',
      }
      const title = labelMap[curId] || meta?.name || '未来学习中心'
      return `
        <div class="flc-lbar-left">
          <button type="button" class="flc-lbar-back" data-flc-lumina-back aria-label="返回未来学习中心3光点校园">
            <span aria-hidden="true">←</span>
            <span>返回光点校园</span>
          </button>
          <span class="flc-lbar-centre-pill"><i></i><strong>${esc(title)}</strong></span>
        </div>
        <div class="flc-lbar-center">
          ${roomSubs ? `
            <nav class="flc-spbar-rooms" aria-label="${esc(title)}模块切换">
              ${roomSubs.map(sub => `
                <button type="button" class="flc-spbar-room ${this.activeTab === sub.id ? 'is-active' : ''}" data-flc-sub="${sub.id}" aria-current="${this.activeTab === sub.id ? 'page' : 'false'}">
                  <span class="flc-spbar-room-icon">${sub.icon}</span>
                  <span>${esc(sub.label)}</span>
                </button>`).join('')}
            </nav>` : ''}
        </div>
        <div class="flc-lbar-right">
          ${this.getHeaderUtilControls()}
        </div>`
    }

    updateLuminaHeader() {
      if (!this.isLumina) return
      const header = this.querySelector('[data-flc-lumina-header]')
      if (!header) return
      header.innerHTML = this.renderLuminaHeaderMarkup()
    }

    enterLuminaTab(tabId, centreId = null) {
      if (!this.isLumina) return
      const normalized = this.normalizeTabId(tabId)
      if (!normalized || normalized === 'home' || !this.isFutureModuleVisible(normalized)) {
        this.exitLuminaInterior()
        return
      }
      this._luminaCentreId = centreId || null
      this.activeTab = normalized
      if (normalized.startsWith('resource-')) this.resourceSubTab = normalized
      if (normalized.startsWith('learning-')) this.learningSubTab = normalized
      if (normalized.startsWith('decision-')) this.decisionSubTab = normalized
      this.dataset.luminaHome = 'false'
      const interior = this.querySelector('[data-flc-lumina-interior]')
      if (interior) interior.hidden = false
      this._lumina?.setPaused?.(true)
      this.updateLuminaHeader()
      this.renderActivePanelContent()
    }

    exitLuminaInterior() {
      if (!this.isLumina) return
      this.cleanupActiveModule()
      this.activeTab = 'home'
      this.dataset.luminaHome = 'true'
      const interior = this.querySelector('[data-flc-lumina-interior]')
      if (interior) interior.hidden = true
      this._lumina?.setPaused?.(false)
    }

    bindEvents() {
      this.addEventListener('mouseover', event => {
        if (!this.sandboxOpen) return
        const node = event.target.closest?.('[data-flc-sandbox-node]')
        if (node) {
          const id = node.dataset.flcSandboxNode
          if (id && id !== this.sandboxHoverId) this.updateSandboxHover(id)
        }
      })

      this.addEventListener('focusin', event => {
        if (!this.sandboxOpen) return
        const node = event.target.closest?.('[data-flc-sandbox-node]')
        if (node) {
          const id = node.dataset.flcSandboxNode
          if (id && id !== this.sandboxHoverId) this.updateSandboxHover(id)
        }
      })

      this.addEventListener('click', event => {
        const sandboxToggle = event.target.closest('[data-flc-sandbox-toggle]')
        if (sandboxToggle) {
          this.setSandboxOpen(!this.sandboxOpen)
          return
        }

        const particleBack = event.target.closest('[data-flc-particle-back]')
        if (particleBack) {
          this.exitParticleInterior()
          return
        }

        const luminaBack = event.target.closest('[data-flc-lumina-back]')
        if (luminaBack) {
          this.exitLuminaInterior()
          return
        }

        const macroBtn = event.target.closest('[data-flc-spatial-macro]')
        if (macroBtn) {
          this.setSandboxOpen(false)
          this.spatialNavigate('home')
          return
        }

        const sandboxHub = event.target.closest('[data-flc-sandbox-hub]')
        if (sandboxHub) {
          const hubTab = sandboxHub.dataset.flcSandboxHub || 'overview'
          this.setSandboxOpen(false)
          this.spatialNavigate('home', { openHubTab: hubTab })
          return
        }

        const sandboxGo = event.target.closest('[data-flc-sandbox-go]')
        if (sandboxGo) {
          const dest = sandboxGo.dataset.flcSandboxGo
          const lmId = sandboxGo.dataset.flcSandboxLm
          this.setSandboxOpen(false)
          if (dest) this.spatialNavigate(dest, { landmarkId: lmId })
          return
        }

        const navBtn = event.target.closest('[data-flc-nav]')
        if (navBtn) {
          const target = navBtn.dataset.flcNav
          if (target === 'learning' || target === 'resource' || target === 'decision') {
            this.setSubmenuOpen(this.openSubmenu === target ? null : target)
          } else {
            this.setSubmenuOpen(null)
            this.switchTab(target)
          }
          return
        }

        const subBtn = event.target.closest('[data-flc-sub]')
        if (subBtn) {
          const dest = subBtn.dataset.flcSub
          if (dest.startsWith('learning-')) this.learningSubTab = dest
          if (dest.startsWith('resource-')) this.resourceSubTab = dest
          if (dest.startsWith('decision-')) this.decisionSubTab = dest
          this.setSubmenuOpen(null)
          this.switchTab(dest)
          return
        }

        const themeBtn = event.target.closest('[data-flc-theme]')
        if (themeBtn) {
          const shell = this.closest('.results-portal-shell')
          if (shell) {
            const next = shell.dataset.theme === 'light' ? 'dark' : 'light'
            shell.dataset.theme = next
            try { root.localStorage.setItem('major-results-page-view-theme', next) } catch { /* ignore */ }
          }
          return
        }

        const panBtn = event.target.closest('[data-flc-panorama]')
        if (panBtn) {
          const mode = panBtn.dataset.flcPanorama
          if (mode !== this.panoramaView) {
            this.panoramaView = mode
            this.renderPanoramaBody()
          }
          return
        }

        const deckGo = event.target.closest('[data-flc-deck-go]')
        if (deckGo) {
          this.goToSlide(Number(deckGo.dataset.flcDeckGo))
          return
        }

        const railBtn = event.target.closest('[data-flc-rail]')
        if (railBtn) {
          this.scrollRail(railBtn.dataset.flcRail === 'next' ? 1 : -1)
          return
        }

        const crsFilter = event.target.closest('[data-flc-course-filter]')
        if (crsFilter) {
          this.courseFilter = crsFilter.dataset.flcCourseFilter
          this.updateCourseGrid()
          return
        }

        const resFilter = event.target.closest('[data-flc-res-filter]')
        if (resFilter) {
          this.resourceFilter = resFilter.dataset.flcResFilter
          this.updateResourceGrid()
          return
        }

        const cwFilter = event.target.closest('[data-flc-cw-filter]')
        if (cwFilter) {
          this.coursewareCategory = cwFilter.dataset.flcCwFilter
          this.updateCoursewareGrid()
          return
        }

        const cwCard = event.target.closest('[data-flc-cw-open]')
        if (cwCard) {
          this.openCoursewareModal(cwCard.dataset.flcCwOpen)
          return
        }

        const tbCourse = event.target.closest('[data-flc-tb-course]')
        if (tbCourse) {
          this.toolboxCourseId = tbCourse.dataset.flcTbCourse || ''
          this.updateToolboxView(true)
          return
        }

        const tbClear = event.target.closest('[data-flc-tb-clear]')
        if (tbClear) {
          this.resourceQuery = ''
          const input = this.querySelector('[data-flc-res-search]')
          if (input) input.value = ''
          this.updateToolboxView(false)
          return
        }

        const tbCard = event.target.closest('[data-flc-tb-open]')
        if (tbCard) {
          this.openToolboxModal(tbCard.dataset.flcTbOpen)
          return
        }

        const crCat = event.target.closest('[data-flc-cr-cat]')
        if (crCat) {
          this.courseResCategory = crCat.dataset.flcCrCat || 'all'
          this.updateCourseResourcesView(true)
          return
        }

        const crTerm = event.target.closest('[data-flc-cr-term]')
        if (crTerm) {
          const termId = crTerm.dataset.flcCrTerm
          const target = this.querySelector(`[data-flc-cr-semester="${termId}"]`)
          if (target) target.scrollIntoView({ behavior: reducedMotion() ? 'auto' : 'smooth', block: 'start' })
          return
        }

        const crAi = event.target.closest('[data-flc-cr-ai]')
        if (crAi) {
          this.courseResAiOnly = !this.courseResAiOnly
          this.updateCourseResourcesView(false)
          return
        }

        const crClear = event.target.closest('[data-flc-cr-clear]')
        if (crClear) {
          this.courseResCategory = 'all'
          this.courseResQuery = ''
          this.courseResAiOnly = false
          const input = this.querySelector('[data-flc-cr-search]')
          if (input) input.value = ''
          this.updateCourseResourcesView(true)
          return
        }

        const crCard = event.target.closest('[data-flc-cr-open]')
        if (crCard) {
          this.openCourseResourceModal(crCard.dataset.flcCrOpen)
          return
        }

        const agFilter = event.target.closest('[data-flc-ag-filter]')
        if (agFilter) {
          this.agentCategory = agFilter.dataset.flcAgFilter
          this.updateAgentGrid()
          return
        }

        const agCourseTab = event.target.closest('[data-flc-ag-course-tab]')
        if (agCourseTab) {
          this.agentCourseTab = agCourseTab.dataset.flcAgCourseTab || '全部'
          this.updateAgentCourseGroups()
          return
        }

        const agSwiperDot = event.target.closest('[data-flc-ag-page]')
        if (agSwiperDot) {
          this.setAgentSwiperPage(Number(agSwiperDot.dataset.flcAgPage || 0))
          return
        }

        const agSwiperNav = event.target.closest('[data-flc-ag-nav]')
        if (agSwiperNav) {
          const delta = agSwiperNav.dataset.flcAgNav === 'next' ? 1 : -1
          this.setAgentSwiperPage((this.agentSwiperPage || 0) + delta)
          return
        }

        const agCard = event.target.closest('[data-flc-ag-open]')
        if (agCard) {
          this.openAgentModal(agCard.dataset.flcAgOpen, agCard.dataset.flcAgPrompt || '')
          return
        }

        const taskFocusRoleBtn = event.target.closest('[data-flc-task-focus-role]')
        if (taskFocusRoleBtn) {
          event.stopPropagation()
          const roleName = taskFocusRoleBtn.dataset.flcTaskFocusRole || ''
          if (roleName) {
            this.taskSelectedRole = roleName
            this.taskPanorama?.focusRole?.(roleName, { scroll: true })
            this.updateTaskLibraryGrid(false)
          }
          return
        }

        const taskRoleCard = event.target.closest('[data-flc-role-select]')
        if (taskRoleCard) {
          this.toggleTaskRoleSelection(taskRoleCard.dataset.flcRoleSelect || '')
          return
        }

        const taskRoleBtn = event.target.closest('[data-flc-task-role]')
        if (taskRoleBtn) {
          this.taskRoleFilter = taskRoleBtn.dataset.flcTaskRole || '全部'
          this.updateTaskLibraryGrid(true)
          return
        }

        const taskCourseChip = event.target.closest('[data-flc-task-course-chip]')
        if (taskCourseChip) {
          event.stopPropagation()
          const courseName = taskCourseChip.dataset.flcTaskCourseChip || '全部'
          this.taskCourseFilter = this.taskCourseFilter === courseName ? '全部' : courseName
          const courseSelect = this.querySelector('[data-flc-task-course]')
          if (courseSelect) courseSelect.value = this.taskCourseFilter
          this.updateTaskLibraryGrid(true)
          return
        }

        const taskKpBtn = event.target.closest('[data-flc-task-kp]')
        if (taskKpBtn) {
          event.stopPropagation()
          const kp = taskKpBtn.dataset.flcTaskKp || ''
          this.taskQuery = this.taskQuery === kp ? '' : kp
          const searchInput = this.querySelector('[data-flc-task-search]')
          if (searchInput) searchInput.value = this.taskQuery
          this.updateTaskLibraryGrid(true)
          return
        }

        const taskResetBtn = event.target.closest('[data-flc-task-reset]')
        if (taskResetBtn) {
          this.taskRoleFilter = '全部'
          this.taskCourseFilter = '全部'
          this.taskQuery = ''
          const firstRole = this.data.learningTaskRoles?.[0]?.name || this.data.learningWorkTasks?.[0]?.role?.name || null
          this.taskSelectedRole = firstRole
          const searchInput = this.querySelector('[data-flc-task-search]')
          if (searchInput) searchInput.value = ''
          const courseSelect = this.querySelector('[data-flc-task-course]')
          if (courseSelect) courseSelect.value = '全部'
          this.updateTaskLibraryGrid(false)
          this.syncTaskPanoramaRole({ scroll: false })
          return
        }

        const taskCard = event.target.closest('[data-flc-task-open]')
        if (taskCard) {
          this.openLearningTaskModal(taskCard.dataset.flcTaskOpen)
          return
        }

        const grpBtn = event.target.closest('[data-flc-group]')
        if (grpBtn) {
          this.activeGroupId = grpBtn.dataset.flcGroup
          this.renderCourseGroupGraph()
          return
        }

        const cgCourseBtn = event.target.closest('[data-flc-cg-course]')
        if (cgCourseBtn) {
          this.cgToggleCourseFocus(cgCourseBtn.dataset.flcCgCourse)
          return
        }

        const cgSearchClear = event.target.closest('[data-flc-cg-search-clear]')
        if (cgSearchClear) {
          this.cgSearch = ''
          const input = this.querySelector('[data-flc-cg-search]')
          if (input) input.value = ''
          this.cgApplySearch()
          return
        }

        const cgLayoutToggle = event.target.closest('[data-flc-cg-layout-toggle]')
        if (cgLayoutToggle) {
          this.setCgLayoutMenuOpen(!this.cgLayoutMenuOpen)
          return
        }

        const cgLayoutOpt = event.target.closest('[data-flc-cg-layout]')
        if (cgLayoutOpt) {
          this.cgSetLayout(cgLayoutOpt.dataset.flcCgLayout)
          this.setCgLayoutMenuOpen(false)
          return
        }

        const cgFitBtn = event.target.closest('[data-flc-cg-fit]')
        if (cgFitBtn) {
          this.cgFinishBurst()
          this.cgSelectedCourse = null
          this.cgSelectedNode = null
          this.cgSyncSelectionUI()
          this.cgFitView(true)
          return
        }

        const cgZoomOut = event.target.closest('[data-flc-cg-zoom-out]')
        if (cgZoomOut) {
          this.cgFinishBurst()
          this.cgStepZoom(-0.15)
          return
        }

        const cgZoomIn = event.target.closest('[data-flc-cg-zoom-in]')
        if (cgZoomIn) {
          this.cgFinishBurst()
          this.cgStepZoom(0.15)
          return
        }

        const teacherCard = event.target.closest('[data-flc-teacher]')
        if (teacherCard) {
          this.openTeacherModal(teacherCard.dataset.flcTeacher)
          return
        }

        const courseCard = event.target.closest('[data-flc-course]')
        if (courseCard) {
          this.openCourseModal(courseCard.dataset.flcCourse)
          return
        }

        const jumpBtn = event.target.closest('[data-flc-jump]')
        if (jumpBtn) {
          const dest = jumpBtn.dataset.flcJump
          if (dest.startsWith('learning-')) this.learningSubTab = dest
          if (dest.startsWith('resource-')) this.resourceSubTab = dest
          if (dest.startsWith('decision-')) this.decisionSubTab = dest
          this.switchTab(dest)
          return
        }

        const tpChapter = event.target.closest('[data-flc-tp-chapter]')
        if (tpChapter) {
          this.tpGoToChapter(tpChapter.dataset.flcTpChapter)
          return
        }

        const tpZoom = event.target.closest('[data-flc-tp-zoom]')
        if (tpZoom) {
          this.tpZoom(tpZoom.dataset.flcTpZoom)
          return
        }

        const tpPage = event.target.closest('[data-flc-tp-page]')
        if (tpPage) {
          const tp = this._tp
          if (tp) this.tpScrollToPage(tp.current + (tpPage.dataset.flcTpPage === 'next' ? 1 : -1))
          return
        }

        const closeBtn = event.target.closest('[data-flc-modal-close]')
        if (closeBtn) {
          this.closeDetailModal()
          return
        }

        const litScrollDetail = event.target.closest('[data-flc-lit-scroll-detail]')
        if (litScrollDetail) {
          this.querySelector('[data-flc-lit-detail-screen]')?.scrollIntoView({
            behavior: reducedMotion() ? 'auto' : 'smooth',
            block: 'start',
          })
          return
        }

        const litScrollGraph = event.target.closest('[data-flc-lit-scroll-graph]')
        if (litScrollGraph) {
          this.querySelector('[data-flc-lit-hero-screen]')?.scrollIntoView({
            behavior: reducedMotion() ? 'auto' : 'smooth',
            block: 'start',
          })
          return
        }

        const litSpotlight = event.target.closest('[data-flc-lit-spotlight]')
        if (litSpotlight) {
          this.literacyActivePillar = litSpotlight.dataset.flcLitSpotlight || 'R1'
          this.literacyView = 'spotlight'
          this.updateLiteracyExplorer()
          return
        }

        const litFilter = event.target.closest('[data-flc-lit-filter]')
        if (litFilter) {
          this.literacyFilter = litFilter.dataset.flcLitFilter || 'all'
          if (this.literacyFilter !== 'all') {
            this.literacyCollapsed.delete(`goal:${this.literacyFilter}`)
          }
          this.updateLiteracyCatalog()
          return
        }

        const litView = event.target.closest('[data-flc-lit-view]')
        if (litView) {
          const next = litView.dataset.flcLitView
          if (next && next !== this.literacyView) {
            this.literacyView = next
            this.updateLiteracyExplorer()
          }
          return
        }

        const litExpand = event.target.closest('[data-flc-lit-expand]')
        if (litExpand) {
          this.applyLiteracyExpandMode(litExpand.dataset.flcLitExpand)
          return
        }

        const litToggle = event.target.closest('[data-flc-lit-toggle]')
        if (litToggle) {
          const key = litToggle.dataset.flcLitToggle
          if (this.literacyCollapsed.has(key)) this.literacyCollapsed.delete(key)
          else this.literacyCollapsed.add(key)
          this.updateLiteracyCatalog()
          return
        }

        const litReset = event.target.closest('[data-flc-lit-reset]')
        if (litReset) {
          this.literacyFilter = 'all'
          this.literacyQuery = ''
          const input = this.querySelector('[data-flc-lit-search]')
          if (input) input.value = ''
          this.updateLiteracyCatalog()
          return
        }

        const litLocate = event.target.closest('[data-flc-lit-locate]')
        if (litLocate) {
          const goalIndex = Number(litLocate.dataset.flcLitGoal)
          const pointPath = litLocate.dataset.flcLitPoint ?? ''
          const heroScreen = this.querySelector('[data-flc-lit-hero-screen]')
          const graphEl = this.querySelector('[data-flc-literacy-graph-card] quality-goal-graph')
          heroScreen?.scrollIntoView({
            behavior: reducedMotion() ? 'auto' : 'smooth',
            block: 'start',
          })
          if (graphEl && typeof graphEl.inspectNode === 'function') {
            graphEl.inspectNode(goalIndex, pointPath || null)
          }
        }
      })

      this.addEventListener('input', event => {
        if (event.target.matches('[data-flc-res-search]')) {
          this.resourceQuery = event.target.value.trim()
          this.updateToolboxView(false)
        } else if (event.target.matches('[data-flc-cw-search]')) {
          this.coursewareQuery = event.target.value.trim()
          this.updateCoursewareGrid()
        } else if (event.target.matches('[data-flc-ag-search]')) {
          this.agentQuery = event.target.value.trim()
          this.updateAgentGrid()
        } else if (event.target.matches('[data-flc-task-search]')) {
          this.taskQuery = event.target.value.trim()
          this.updateTaskLibraryGrid(true)
        } else if (event.target.matches('[data-flc-cr-search]')) {
          this.courseResQuery = event.target.value.trim()
          this.updateCourseResourcesView(false)
        } else if (event.target.matches('[data-flc-lit-search]')) {
          this.literacyQuery = event.target.value.trim()
          this.updateLiteracyCatalog()
        } else if (event.target.matches('[data-flc-cg-search]')) {
          this.cgSearch = event.target.value.trim()
          this.cgApplySearch()
        } else if (event.target.matches('[data-flc-cg-zoom-range]')) {
          this.cgFinishBurst()
          this.cgSetZoom(Number(event.target.value) / 100)
        }
      })

      this.addEventListener('change', event => {
        if (event.target.matches('[data-flc-task-course]')) {
          this.taskCourseFilter = event.target.value || '全部'
          this.updateTaskLibraryGrid(true)
        }
      })

      this.addEventListener('keydown', event => {
        if (event.key === 'Enter' && event.target.matches?.('[data-flc-cg-search]')) {
          event.preventDefault()
          this.cgFocusSearchMatch()
          return
        }
        if (event.key !== 'Enter' && event.key !== ' ') return
        const tbCard = event.target.closest?.('[data-flc-tb-open]')
        if (tbCard && tbCard === event.target) {
          event.preventDefault()
          this.openToolboxModal(tbCard.dataset.flcTbOpen)
          return
        }
        const crCard = event.target.closest?.('[data-flc-cr-open]')
        if (crCard && crCard === event.target) {
          event.preventDefault()
          this.openCourseResourceModal(crCard.dataset.flcCrOpen)
          return
        }
        const cwCard = event.target.closest?.('[data-flc-cw-open]')
        if (cwCard && cwCard === event.target) {
          event.preventDefault()
          this.openCoursewareModal(cwCard.dataset.flcCwOpen)
          return
        }
        const roleCard = event.target.closest?.('[data-flc-role-select]')
        if (roleCard && roleCard === event.target) {
          event.preventDefault()
          this.toggleTaskRoleSelection(roleCard.dataset.flcRoleSelect || '')
          return
        }
        const card = event.target.closest?.('[data-flc-task-open]')
        if (card && card === event.target) {
          event.preventDefault()
          this.openLearningTaskModal(card.dataset.flcTaskOpen)
        }
      })

      this.addEventListener('mouseover', event => {
        const wtTag = event.target.closest?.('.flc-rd-wt-tag')
        if (wtTag) this.positionWtTooltip(wtTag)
      })
      this.addEventListener('focusin', event => {
        const wtTag = event.target.closest?.('.flc-rd-wt-tag')
        if (wtTag) this.positionWtTooltip(wtTag)
      })
    }

    normalizeTabId(tabId) {
      if (tabId === 'hub') return this.hubSubTab || 'hub-intro'
      if (tabId === 'resource') return this.resourceSubTab || 'resource-courseware'
      if (tabId === 'learning') return this.learningSubTab || 'learning-knowledge'
      if (tabId === 'decision') return this.decisionSubTab || 'decision-overview'
      return tabId || 'home'
    }

    setPortalOrigin(origin) {
      const x = typeof origin?.x === 'number' ? `${origin.x}px` : (origin?.x || '50%')
      const y = typeof origin?.y === 'number' ? `${origin.y}px` : (origin?.y || '52%')
      this.style.setProperty('--flc-portal-x', x)
      this.style.setProperty('--flc-portal-y', y)
      if (origin?.accent) {
        this.style.setProperty('--flc-portal-accent', origin.accent)
      }
    }

    triggerPortalPulse() {
      if (reducedMotion()) return
      const flash = this.querySelector('[data-flc-portal-flash]')
      if (!flash || typeof flash.animate !== 'function') return
      flash.animate(
        [
          { opacity: 0.92, transform: 'translate(-50%, -50%) scale(0.18)' },
          { opacity: 0.45, transform: 'translate(-50%, -50%) scale(1.25)' },
          { opacity: 0, transform: 'translate(-50%, -50%) scale(2.35)' },
        ],
        { duration: 540, easing: 'cubic-bezier(0.16, 1, 0.3, 1)' }
      )
    }

    cleanupActiveModule() {
      this.destroyPanorama()
      this.destroyTaskPanorama()
      this.destroyTalentPlan()
      this.destroyCourseClusterGraph()
      this.destroyDecisionCenter()
    }

    destroyDecisionCenter() {
      if (this.decisionController) {
        try { this.decisionController.destroy?.() } catch { /* ignore */ }
        this.decisionController = null
      }
    }

    syncTopNavSelection(normalized = this.activeTab) {
      this.querySelectorAll('.flc-nav-item').forEach(btn => {
        const id = btn.dataset.flcNav
        const active = id === 'learning'
          ? normalized.startsWith('learning-')
          : id === 'resource'
            ? normalized.startsWith('resource-')
            : id === 'decision'
              ? normalized.startsWith('decision-') || normalized === 'decision'
              : id === normalized
        btn.classList.toggle('is-active', active)
      })
      this.querySelectorAll('.flc-submenu-item').forEach(btn => {
        btn.classList.toggle('is-active', btn.dataset.flcSub === normalized)
      })
    }

    handleDecisionSubTabSync(subTabId) {
      if (!subTabId) return
      this.activeTab = subTabId
      this.decisionSubTab = subTabId
      this.syncTopNavSelection(subTabId)
      if (this.isSpatial) {
        this.updateSpatialHeader()
      }
    }

    spatialNavigate(tabId, options = {}) {
      const rawNormalized = this.normalizeTabId(tabId)
      const normalized = this.isFutureModuleVisible(rawNormalized) ? rawNormalized : 'home'
      if (!this.isSpatial) {
        this.switchTab(normalized)
        return
      }
      this.setSandboxOpen(false)
      this.setSubmenuOpen(null)
      if (this.querySelector('.flc-detail-overlay')) {
        this.closeDetailModal()
      }

      if (this.activeTab === normalized) {
        if (normalized === 'home' && options.openHubTab) {
          this._spatial?.openHub?.(options.openHubTab)
        }
        return
      }

      const token = ++this._txToken
      this.cancelSpatialTransition()

      const prevTab = this.activeTab
      const prevLm = this.getSpatialLandmarkId(prevTab)
      const nextLm = options.landmarkId || this.getSpatialLandmarkId(normalized)

      this.activeTab = normalized
      if (normalized.startsWith('resource-')) this.resourceSubTab = normalized
      if (normalized.startsWith('learning-')) this.learningSubTab = normalized
      if (normalized.startsWith('decision-')) this.decisionSubTab = normalized

      const interior = this.querySelector('[data-flc-interior]')
      const body = this.querySelector('[data-flc-body]')
      this.ensureSpatialWorldMounted()

      // Synchronous immediate path (reduced motion or test environment without DOM)
      if (!interior || !body || reducedMotion() || options.immediate || typeof interior.animate !== 'function') {
        this.dataset.spatialHome = String(normalized === 'home')
        if (normalized === 'home') {
          this.cleanupActiveModule()
          if (body) body.innerHTML = ''
          if (interior) interior.hidden = true
          this._spatial?.prepareEmergeFrom?.(prevLm, { openHubTab: options.openHubTab })
        } else {
          interior.hidden = false
          this.updateSpatialHeader()
          this.renderActivePanelContent()
          this._spatial?.setBackgroundPaused?.(true)
        }
        return
      }

      // Case 1: Macro 3D Campus -> Micro Building Interior (Zoom into building!)
      if (prevTab === 'home' && normalized !== 'home') {
        const origin = this._spatial?.prepareDiveTo?.(nextLm) || { x: '50%', y: '52%', accent: '#38bdf8' }
        this.setPortalOrigin(origin)
        this.triggerPortalPulse()

        this.scheduleTx(() => {
          if (token !== this._txToken) return
          this.dataset.spatialHome = 'false'
          interior.hidden = false
          interior.style.transform = ''
          interior.style.opacity = ''
          this.updateSpatialHeader()
          this.renderActivePanelContent()

          this._interiorAnim = interior.animate(
            [
              { opacity: 0, transform: 'scale(0.82)' },
              { opacity: 1, transform: 'scale(1)' },
            ],
            { duration: 450, easing: 'cubic-bezier(0.16, 1, 0.3, 1)', fill: 'forwards' }
          )
          this.scheduleTx(() => {
            if (token !== this._txToken) return
            this._interiorAnim?.cancel()
            this._interiorAnim = null
            interior.style.opacity = ''
            interior.style.transform = ''
            root.dispatchEvent?.(new Event('resize'))
            this._spatial?.setBackgroundPaused?.(true)
          }, 460)
        }, 210)
        return
      }

      // Case 2: Micro Building Interior -> Macro 3D Campus (Pull back out of building!)
      if (prevTab !== 'home' && normalized === 'home') {
        this.dataset.spatialHome = 'true'
        this.setPortalOrigin({ x: '50%', y: '52%' })
        this._spatial?.prepareEmergeFrom?.(prevLm, { openHubTab: options.openHubTab })
        interior.style.pointerEvents = 'none'

        this._interiorAnim = interior.animate(
          [
            { opacity: 1, transform: 'scale(1)' },
            { opacity: 0, transform: 'scale(0.78)' },
          ],
          { duration: 420, easing: 'cubic-bezier(0.32, 0, 0.2, 1)', fill: 'forwards' }
        )
        this.scheduleTx(() => {
          if (token !== this._txToken) return
          this._interiorAnim?.cancel()
          this._interiorAnim = null
          interior.style.opacity = ''
          interior.style.transform = ''
          interior.style.pointerEvents = ''
          interior.hidden = true
          this.cleanupActiveModule()
          body.innerHTML = ''
          body.className = 'flc-body'
        }, 430)
        return
      }

      // Case 3: Cross-Building Flyover (Building A -> 3D Island Arc -> Building B Zoom-In!)
      if (prevLm !== nextLm) {
        const flyMeta = this._spatial?.prepareFlyAcross?.(prevLm, nextLm)
        this.setPortalOrigin({ x: '50%', y: '52%', accent: flyMeta?.accent })
        interior.style.pointerEvents = 'none'

        this._interiorAnim = interior.animate(
          [
            { opacity: 1, transform: 'scale(1)' },
            { opacity: 0, transform: 'scale(0.86)' },
          ],
          { duration: 240, easing: 'cubic-bezier(0.32, 0, 0.2, 1)', fill: 'forwards' }
        )

        this.scheduleTx(() => {
          if (token !== this._txToken) return
          this._interiorAnim?.cancel()
          this._interiorAnim = null
          interior.style.opacity = ''
          interior.style.transform = ''
          interior.style.pointerEvents = ''

          this.updateSpatialHeader()
          this.renderActivePanelContent()

          const toOrigin = this._spatial?.getLandmarkOrigin?.(nextLm) || { x: '50%', y: '52%', accent: flyMeta?.accent }
          this.setPortalOrigin(toOrigin)
          this.triggerPortalPulse()

          this._interiorAnim = interior.animate(
            [
              { opacity: 0, transform: 'scale(0.83)' },
              { opacity: 1, transform: 'scale(1)' },
            ],
            { duration: 420, easing: 'cubic-bezier(0.16, 1, 0.3, 1)', fill: 'forwards' }
          )

          this.scheduleTx(() => {
            if (token !== this._txToken) return
            this._interiorAnim?.cancel()
            this._interiorAnim = null
            interior.style.opacity = ''
            interior.style.transform = ''
            root.dispatchEvent?.(new Event('resize'))
            this._spatial?.setBackgroundPaused?.(true)
          }, 430)
        }, 300)
        return
      }

      // Case 4: Intra-Building Room Switch (same building, e.g. 资源中心 / 学习中心 / 数据决策中心 sub-modules)
      this.updateSpatialHeader()
      if (normalized.startsWith('decision-') && this.decisionController) {
        this.decisionController.setSubTab(normalized, false)
      } else {
        this.renderActivePanelContent()
      }
      if (typeof body.animate === 'function') {
        this._roomAnim = body.animate(
          [
            { opacity: 0.2, transform: 'scale(0.986)' },
            { opacity: 1, transform: 'scale(1)' },
          ],
          { duration: 220, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }
        )
        this.scheduleTx(() => {
          if (token !== this._txToken) return
          this._roomAnim = null
          root.dispatchEvent?.(new Event('resize'))
        }, 230)
      }
    }

    switchTab(tabId) {
      const rawNormalized = this.normalizeTabId(tabId)
      const normalized = this.isFutureModuleVisible(rawNormalized) ? rawNormalized : 'home'
      if (this.isParticle) {
        if (normalized === 'home') this.exitParticleInterior()
        else this.enterParticleTab(normalized, this._particleCentreId)
        return
      }
      if (this.isLumina) {
        if (normalized === 'home') this.exitLuminaInterior()
        else this.enterLuminaTab(normalized, this._luminaCentreId)
        return
      }
      if (this.isSpatial) {
        this.spatialNavigate(normalized)
        return
      }
      if (this.activeTab === normalized) return
      if (this.querySelector('.flc-detail-overlay')) {
        this.closeDetailModal()
      }
      this.destroyPanorama()
      this.destroyTaskPanorama()
      const wasDecision = this.activeTab === 'decision' || this.activeTab.startsWith('decision-')
      this.activeTab = normalized
      if (normalized.startsWith('resource-')) this.resourceSubTab = normalized
      if (normalized.startsWith('learning-')) this.learningSubTab = normalized
      if (normalized.startsWith('decision-')) this.decisionSubTab = normalized
      this.syncTopNavSelection(normalized)
      if (wasDecision && normalized.startsWith('decision-') && this.decisionController) {
        this.decisionController.setSubTab(normalized, false)
        return
      }
      this.renderActivePanel()
    }

    renderActivePanel() {
      if (this.isParticle) {
        this.ensureParticleWorldMounted()
        this.dataset.particleHome = String(this.activeTab === 'home')
        const interior = this.querySelector('[data-flc-particle-interior]')
        if (this.activeTab === 'hub' || this.activeTab.startsWith('hub-')) {
        const sub = HUB_SUBS.find(item => item.id === this.activeTab) || HUB_SUBS[0]
        body.classList.add('flc-body-deck')
        body.innerHTML = this.renderHomeMarkup()
        body.scrollTop = 0
        this.openingDone = true
        this.deckIndex = sub.slideIndex
        this.deckAnimating = false
        const heroDot = body.querySelector('.flc-deck-dots [data-flc-deck-go="0"]')
        if (heroDot) heroDot.hidden = true
        this.renderPanoramaBody()
        this.updateDeck()
        this.updateRail()
        this.querySelector('[data-flc-course-grid]')?.addEventListener('scroll', () => this.updateRail(), { passive: true })
        return
      }

      if (this.activeTab === 'home') {
          this.cleanupActiveModule()
          if (interior) interior.hidden = true
          this._particle?.setPaused?.(false)
          return
        }
        if (interior) interior.hidden = false
        this._particle?.setPaused?.(true)
        this.updateParticleHeader()
        this.renderActivePanelContent()
        return
      }
      if (this.isLumina) {
        this.ensureLuminaWorldMounted()
        this.dataset.luminaHome = String(this.activeTab === 'home')
        const interior = this.querySelector('[data-flc-lumina-interior]')
        if (this.activeTab === 'hub' || this.activeTab.startsWith('hub-')) {
        const sub = HUB_SUBS.find(item => item.id === this.activeTab) || HUB_SUBS[0]
        body.classList.add('flc-body-deck')
        body.innerHTML = this.renderHomeMarkup()
        body.scrollTop = 0
        this.openingDone = true
        this.deckIndex = sub.slideIndex
        this.deckAnimating = false
        const heroDot = body.querySelector('.flc-deck-dots [data-flc-deck-go="0"]')
        if (heroDot) heroDot.hidden = true
        this.renderPanoramaBody()
        this.updateDeck()
        this.updateRail()
        this.querySelector('[data-flc-course-grid]')?.addEventListener('scroll', () => this.updateRail(), { passive: true })
        return
      }

      if (this.activeTab === 'home') {
          this.cleanupActiveModule()
          if (interior) interior.hidden = true
          this._lumina?.setPaused?.(false)
          return
        }
        if (interior) interior.hidden = false
        this._lumina?.setPaused?.(true)
        this.updateLuminaHeader()
        this.renderActivePanelContent()
        return
      }
      if (this.isSpatial) {
        this.ensureSpatialWorldMounted()
        this.dataset.spatialHome = String(this.activeTab === 'home')
        const interior = this.querySelector('[data-flc-interior]')
        if (this.activeTab === 'hub' || this.activeTab.startsWith('hub-')) {
        const sub = HUB_SUBS.find(item => item.id === this.activeTab) || HUB_SUBS[0]
        body.classList.add('flc-body-deck')
        body.innerHTML = this.renderHomeMarkup()
        body.scrollTop = 0
        this.openingDone = true
        this.deckIndex = sub.slideIndex
        this.deckAnimating = false
        const heroDot = body.querySelector('.flc-deck-dots [data-flc-deck-go="0"]')
        if (heroDot) heroDot.hidden = true
        this.renderPanoramaBody()
        this.updateDeck()
        this.updateRail()
        this.querySelector('[data-flc-course-grid]')?.addEventListener('scroll', () => this.updateRail(), { passive: true })
        return
      }

      if (this.activeTab === 'home') {
          this.cleanupActiveModule()
          if (interior) interior.hidden = true
          return
        }
        if (interior) interior.hidden = false
        this.updateSpatialHeader()
        this.renderActivePanelContent()
        return
      }
      this.destroySpatial()
      this.renderActivePanelContent()
    }

    renderActivePanelContent() {
      const body = this.querySelector('[data-flc-body]')
      if (!body) return
      this.cleanupActiveModule()
      body.className = 'flc-body'

      if (this.activeTab === 'talent') {
        body.classList.add('flc-body-talent')
        body.innerHTML = this.renderTalentPlanMarkup()
        this.initTalentPlanViewer()
        return
      }

      if (this.activeTab === 'hub' || this.activeTab.startsWith('hub-')) {
        const sub = HUB_SUBS.find(item => item.id === this.activeTab) || HUB_SUBS[0]
        body.classList.add('flc-body-deck')
        body.innerHTML = this.renderHomeMarkup()
        body.scrollTop = 0
        this.openingDone = true
        this.deckIndex = sub.slideIndex
        this.deckAnimating = false
        const heroDot = body.querySelector('.flc-deck-dots [data-flc-deck-go="0"]')
        if (heroDot) heroDot.hidden = true
        this.renderPanoramaBody()
        this.updateDeck()
        this.updateRail()
        this.querySelector('[data-flc-course-grid]')?.addEventListener('scroll', () => this.updateRail(), { passive: true })
        return
      }

      if (this.activeTab === 'home') {
        if (this.isSpatial || this.isLumina) return
        body.classList.add('flc-body-deck')
        body.innerHTML = this.renderHomeMarkup()
        body.scrollTop = 0
        this.deckIndex = 0
        this.deckAnimating = false
        this.renderPanoramaBody()
        this.playOpening()
        this.updateDeck()
        this.updateRail()
        this.querySelector('[data-flc-course-grid]')?.addEventListener('scroll', () => this.updateRail(), { passive: true })
        return
      }

      if (this.activeTab === 'problem') {
        body.classList.add('flc-body-problem')
        const ctx = this.buildAbilityDimensionContext()
        body.innerHTML = this.renderProblemCenterMarkup()
        body.scrollTop = 0
        const el = body.querySelector('professional-problem-graph')
        if (el && ctx) {
          el.context = ctx
        }
        return
      }

      if (this.activeTab === 'learning-knowledge') {
        body.classList.add('flc-body-graph')
        body.innerHTML = `<section class="flc-graph-stage"><knowledge-domain-graph data-presentation="results"></knowledge-domain-graph></section>`
        const el = body.querySelector('knowledge-domain-graph')
        const ctx = this.buildKnowledgeDomainContext('knowledge-domain')
        if (el && ctx) {
          el.context = ctx
        }
        return
      }

      if (this.activeTab === 'learning-course-group') {
        body.classList.add('flc-body-graph')
        body.innerHTML = `<section class="flc-graph-stage flc-cg-stage" data-flc-cg-stage aria-label="共建课程群图谱"></section>`
        this.renderCourseGroupGraph()
        return
      }

      if (this.activeTab === 'learning-ability') {
        body.classList.add('flc-body-graph')
        body.innerHTML = `<section class="flc-graph-stage"><ability-dimension-graph data-presentation="results"></ability-dimension-graph></section>`
        const el = body.querySelector('ability-dimension-graph')
        const ctx = this.buildAbilityDimensionContext()
        if (el && ctx) {
          el.context = ctx
        }
        return
      }

      if (this.activeTab === 'literacy') {
        body.classList.add('flc-body-scroll')
        body.innerHTML = this.renderLiteracyCenterMarkup()
        body.scrollTop = 0
        const el = body.querySelector('quality-goal-graph')
        if (el) {
          const ctx = this.buildKnowledgeDomainContext('all')
          if (ctx) el.context = ctx
          el.requirements = this.data.qualityRequirementItems || []
        }
        return
      }

      if (this.activeTab === 'industry') {
        body.classList.add('flc-body-graph')
        body.innerHTML = `<section class="flc-graph-stage flc-industry-stage"><results-industry-model asset-base="${esc(this.assetBase)}"></results-industry-model></section>`
        return
      }

      if (this.activeTab === 'resource' || this.activeTab.startsWith('resource-')) {
        const subId = this.activeTab === 'resource' ? (this.resourceSubTab || 'resource-courseware') : this.activeTab
        const isLockedToolbox = subId === 'resource-toolbox' || subId === 'resource-courses'
        body.innerHTML = `<div class="flc-scroll-pane ${isLockedToolbox ? 'is-toolbox-locked' : ''}" data-flc-scroll-pane>${this.renderResourcePanelMarkup(subId)}</div>`
        const pane = body.querySelector('[data-flc-scroll-pane]')
        if (pane) pane.scrollTop = 0
        const tbScroll = body.querySelector('[data-flc-tb-scroll]')
        if (tbScroll) tbScroll.scrollTop = 0
        const crScroll = body.querySelector('[data-flc-cr-scroll]')
        if (crScroll) crScroll.scrollTop = 0
        if (subId === 'resource-tasks') {
          this.mountTaskPanorama()
        }
        return
      }

      if (this.activeTab === 'sharing') {
        body.classList.add('flc-body-scroll')
        body.innerHTML = this.renderSharingCenterMarkup()
        body.scrollTop = 0
        return
      }

      if (this.activeTab === 'decision' || this.activeTab.startsWith('decision-')) {
        const subId = this.activeTab === 'decision' ? (this.decisionSubTab || 'decision-overview') : this.activeTab
        this.activeTab = subId
        this.decisionSubTab = subId
        if (root.FutureLearningCenterDecision?.mount) {
          body.classList.add('flc-body-decision')
          this.decisionController = root.FutureLearningCenterDecision.mount(body, {
            host: this,
            data: this.data,
            initialSubTab: subId,
            onSubTabChange: nextSub => this.handleDecisionSubTabSync(nextSub),
          })
        } else {
          body.classList.add('flc-body-scroll')
          body.innerHTML = this.renderDecisionCenterMarkup(subId)
          body.scrollTop = 0
        }
      }
    }

    renderHomeMarkup() {
      const { school = {}, teachers = [], courses = [] } = this.data
      const campusBanner = `${this.assetBase}imu-campus-banner.jpg`
      const majorShort = String(school.major || '生物制造专业').replace(/专业$/, '')
      const directions = [
        ['all', '全部课程'],
        ['core', '专业核心课'],
        ['upstream', '上游核心技术'],
        ['midstream', '中游规模生产'],
        ['downstream', '下游应用与跨专业'],
      ]
      return `
        <div class="flc-deck" data-flc-deck data-tone="dark">
          <div class="flc-deck-track" data-flc-deck-track>
            <section class="flc-slide flc-slide-hero" data-flc-slide="0" data-tone="dark" aria-label="${esc(school.name)} · ${esc(school.major)}">
              <div class="flc-hero-media" aria-hidden="true"><img src="${esc(campusBanner)}" alt="" /></div>
              <div class="flc-hero-veil" aria-hidden="true"></div>
              <div class="flc-hero-copy">
                <p class="flc-hero-kicker flc-reveal">${esc(school.name)} · ${esc(school.college)}</p>
                <h1 class="flc-hero-display flc-reveal" ${this.inlineEditAttrs('portal:classic:hero-title', majorShort, { label: '编辑专业标题' })}>${esc(this.savedText('portal:classic:hero-title', majorShort))}</h1>
                <p class="flc-hero-en flc-reveal" ${this.inlineEditAttrs('portal:classic:hero-en', school.majorEn || '', { label: '编辑专业英文名称' })}>${esc(this.savedText('portal:classic:hero-en', school.majorEn || ''))}</p>
                <p class="flc-hero-tagline flc-reveal" ${this.inlineEditAttrs('portal:hub-tagline', school.tagline || '', { multiline: true, label: '编辑专业标语' })}>${esc(this.savedText('portal:hub-tagline', school.tagline || ''))}</p>
              </div>
              <button type="button" class="flc-hero-next" data-flc-deck-go="1" aria-label="查看专业介绍">
                <span>向下探索</span><i aria-hidden="true"></i>
              </button>
            </section>

            <section class="flc-slide flc-slide-intro" data-flc-slide="1" data-tone="light" aria-labelledby="flc-intro-heading">
              <div class="flc-slide-inner flc-intro-layout">
                <div class="flc-intro-heading">
                  <span class="flc-eyebrow flc-reveal">专业介绍</span>
                  <h2 id="flc-intro-heading" class="flc-display flc-reveal" ${this.inlineEditAttrs('portal:classic:intro-heading', '面向未来的新质生产力。', { label: '编辑专业介绍标题' })}>${this.savedText('portal:classic:intro-heading', '面向未来的新质生产力。') === '面向未来的新质生产力。' ? '面向未来的<br />新质生产力。' : esc(this.savedText('portal:classic:intro-heading', '面向未来的新质生产力。'))}</h2>
                  <ul class="flc-intro-facts flc-reveal" aria-label="专业基本信息">
                    <li>${esc(school.degree)}</li>
                    <li>${esc(school.duration)}</li>
                    <li>国家“双一流”建设学科支撑</li>
                  </ul>
                </div>
                <div class="flc-intro-text flc-reveal" data-flc-inner-scroll tabindex="0" aria-label="专业介绍正文">
                  <p class="flc-intro-lead" ${this.inlineEditAttrs('portal:major-intro', school.heroIntro || '', { multiline: true, label: '编辑专业简介' })}>${esc(this.savedText('portal:major-intro', school.heroIntro || ''))}</p>
                  <p class="flc-intro-sub" ${this.inlineEditAttrs('portal:college-brief', school.collegeBrief || '', { multiline: true, label: '编辑学院底蕴与培养脉络' })}>${esc(this.savedText('portal:college-brief', school.collegeBrief || ''))}</p>
                </div>
              </div>
            </section>

            <section class="flc-slide flc-slide-panorama" data-flc-slide="2" data-tone="light" aria-labelledby="flc-panorama-heading">
              <div class="flc-slide-inner flc-slide-column">
                <header class="flc-slide-head flc-reveal">
                  <div>
                    <span class="flc-eyebrow">专业全景图</span>
                    <h2 id="flc-panorama-heading" class="flc-headline" ${this.inlineEditAttrs('subpage:hub-panorama:title', '从产业链到知识点，一图贯通。', { label: '编辑专业全景图标题' })}>${esc(this.savedText('subpage:hub-panorama:title', '从产业链到知识点，一图贯通。'))}</h2>
                    <p ${this.inlineEditAttrs('subpage:hub-panorama:desc', '产业链 → 产业环节 → 核心岗位群 → 培养目标 → 毕业要求 → 核心与方向课程 → 课程目标 → 关键知识点', { multiline: true, label: '编辑专业全景图说明' })}>${esc(this.savedText('subpage:hub-panorama:desc', '产业链 → 产业环节 → 核心岗位群 → 培养目标 → 毕业要求 → 核心与方向课程 → 课程目标 → 关键知识点'))}</p>
                  </div>
                  <div class="flc-segmented" role="group" aria-label="专业全景图视图切换">
                    <button type="button" data-flc-panorama="relations" aria-pressed="${this.panoramaView === 'relations'}">关系视图</button>
                    <button type="button" data-flc-panorama="cards" aria-pressed="${this.panoramaView === 'cards'}">全景卡片</button>
                  </div>
                </header>
                <div class="flc-panorama-frame flc-reveal" data-flc-panorama-host></div>
              </div>
            </section>

            <section class="flc-slide flc-slide-teachers" data-flc-slide="3" data-tone="light" aria-labelledby="flc-teachers-heading">
              <div class="flc-slide-inner flc-slide-column">
                <header class="flc-slide-head flc-reveal">
                  <div>
                    <span class="flc-eyebrow">名师介绍</span>
                    <h2 id="flc-teachers-heading" class="flc-headline" ${this.inlineEditAttrs('subpage:hub-teachers:title', '名师领航，躬耕育人。', { label: '编辑名师介绍标题' })}>${esc(this.savedText('subpage:hub-teachers:title', '名师领航，躬耕育人。'))}</h2>
                    <p ${this.inlineEditAttrs('subpage:hub-teachers:desc', '国家级一流课程负责人、国家重点实验室带头人与“双一流”学科博士生导师团队', { multiline: true, label: '编辑名师介绍说明' })}>${esc(this.savedText('subpage:hub-teachers:desc', '国家级一流课程负责人、国家重点实验室带头人与“双一流”学科博士生导师团队'))}</p>
                  </div>
                </header>
                <div class="flc-faculty-grid flc-reveal" style="--flc-faculty-count:${teachers.length}">
                  ${teachers.map(t => `
                    <article class="flc-faculty-card" data-flc-teacher="${esc(t.id)}" tabindex="0" role="button" aria-label="查看${esc(t.name)}教授详情">
                      <div class="flc-faculty-photo ${t.photo ? '' : 'is-initials'}" style="--flc-accent:${esc(t.accent)}">
                        ${t.photo
                          ? `<img src="${esc(`${this.assetBase}${t.photo}`)}" alt="${esc(t.name)}教授肖像" loading="lazy" />`
                          : `<span>${esc(t.initials)}</span>`}
                      </div>
                      <div class="flc-faculty-info">
                        <h3>${esc(t.name)}</h3>
                        <p>${esc(t.title)}</p>
                        <span>${esc(t.badge)}</span>
                      </div>
                    </article>`).join('')}
                </div>
              </div>
            </section>

            <section class="flc-slide flc-slide-courses" data-flc-slide="4" data-tone="light" aria-labelledby="flc-courses-heading">
              <div class="flc-slide-inner">
                <header class="flc-slide-head flc-reveal">
                  <div>
                    <span class="flc-eyebrow">优秀课程</span>
                    <h2 id="flc-courses-heading" class="flc-headline" ${this.inlineEditAttrs('subpage:hub-courses:title', '一流课程，贯通全工艺链。', { label: '编辑优秀课程标题' })}>${esc(this.savedText('subpage:hub-courses:title', '一流课程，贯通全工艺链。'))}</h2>
                    <p ${this.inlineEditAttrs('subpage:hub-courses:desc', '覆盖专业核心与“上游元件—中游发酵—下游应用”完整工艺链', { multiline: true, label: '编辑优秀课程说明' })}>${esc(this.savedText('subpage:hub-courses:desc', '覆盖专业核心与“上游元件—中游发酵—下游应用”完整工艺链'))}</p>
                  </div>
                  <div class="flc-filter-bar" role="group" aria-label="课程方向筛选">
                    ${directions.map(([key, label]) => `
                      <button type="button" class="flc-filter-chip ${this.courseFilter === key ? 'is-active' : ''}" data-flc-course-filter="${key}" aria-pressed="${this.courseFilter === key}">${label}</button>
                    `).join('')}
                  </div>
                </header>
              </div>
              <div class="flc-rail flc-reveal">
                <div class="flc-rail-track" data-flc-course-grid tabindex="0" aria-label="课程列表，可左右滑动浏览">
                  ${this.renderCourseCards(courses)}
                </div>
              </div>
              <div class="flc-slide-inner flc-rail-controls flc-reveal">
                <span class="flc-rail-progress" aria-hidden="true"><i data-flc-rail-bar></i></span>
                <button type="button" class="flc-rail-more" data-flc-jump="learning-course-group">
                  <span>查看课程群图谱</span>
                  <svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true"><path d="m9 6 6 6-6 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>
                </button>
                <button type="button" class="flc-rail-btn" data-flc-rail="prev" aria-label="查看上一组课程">
                  <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14.5 6 8.5 12l6 6" /></svg>
                </button>
                <button type="button" class="flc-rail-btn" data-flc-rail="next" aria-label="查看下一组课程">
                  <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9.5 6 6 6-6 6" /></svg>
                </button>
              </div>
            </section>
          </div>
          <nav class="flc-deck-dots" aria-label="首页模块导航">
            ${HOME_SLIDES.map((slide, index) => `
              <button type="button" data-flc-deck-go="${index}" aria-label="${esc(slide.label)}" title="${esc(slide.label)}"><span>${esc(slide.label)}</span></button>
            `).join('')}
          </nav>
        </div>`
    }

    renderCourseCards(courses) {
      const filtered = this.courseFilter === 'all'
        ? courses
        : courses.filter(c => c.direction === this.courseFilter)
      if (!filtered.length) return '<div class="flc-empty-box">暂无该方向课程。</div>'
      const crestSrc = `${this.assetBase}imu-logo.png`
      return filtered.map(c => `
        <article class="flc-course-card" data-direction="${esc(c.direction)}" data-flc-course="${esc(c.code)}" tabindex="0" role="button" aria-label="查看课程${esc(c.name)}详情">
          <div class="flc-course-visual">
            ${c.cover ? `<img class="flc-course-cover" src="${esc(`${this.assetBase}${c.cover}`)}" alt="${esc(c.name)}课程封面" loading="lazy" onerror="this.remove()" />` : ''}
            <div class="flc-course-cover-scrim" aria-hidden="true"></div>
            <div class="flc-course-cover-top">
              <span class="flc-course-school-mark">
                <img src="${esc(crestSrc)}" alt="" width="16" height="16" />
                <span>内蒙古大学</span>
              </span>
              <span class="flc-course-level">${esc(c.level)}</span>
            </div>
            <div class="flc-course-cover-main">
              <strong class="flc-course-cover-title">${esc(c.name)}</strong>
              <span class="flc-course-category">${esc(c.category)}</span>
            </div>
          </div>
          <div class="flc-course-body">
            <h3 title="${esc(c.name)}">${esc(c.name)}</h3>
            <p class="flc-course-desc" title="${esc(c.description)}">${esc(c.description)}</p>
            <div class="flc-course-specs-inline" aria-label="课程基本参数">
              <span>${esc(c.credits)}</span>
              <span>${esc(c.hours)}</span>
              <span>${esc(c.semester)}</span>
            </div>
            <footer class="flc-course-footer">
              <span class="flc-course-teacher" title="${esc(c.teacher)}">
                <img src="${esc(crestSrc)}" alt="" width="16" height="16" />
                <span>${esc(c.teacher)}</span>
              </span>
              ${c.learners ? `<span class="flc-course-learners" aria-label="选学人数 ${esc(c.learners)}">
                <svg viewBox="0 0 24 24" width="13" height="13" aria-hidden="true"><path d="M12 12a4.2 4.2 0 1 0-4.2-4.2A4.2 4.2 0 0 0 12 12Zm0 2.1c-3.9 0-7.2 2-7.2 4.5v.9h14.4v-.9c0-2.5-3.3-4.5-7.2-4.5Z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>
                <span>${esc(c.learners)}</span>
              </span>` : ''}
            </footer>
          </div>
        </article>`).join('')
    }

    updateCourseGrid() {
      this.querySelectorAll('[data-flc-course-filter]').forEach(btn => {
        btn.classList.toggle('is-active', btn.dataset.flcCourseFilter === this.courseFilter)
      })
      this.querySelectorAll('[data-flc-course-filter]').forEach(btn => {
        btn.setAttribute('aria-pressed', String(btn.dataset.flcCourseFilter === this.courseFilter))
      })
      const grid = this.querySelector('[data-flc-course-grid]')
      if (grid) {
        grid.innerHTML = this.renderCourseCards(this.data.courses || [])
        grid.scrollLeft = 0
      }
      this.updateRail()
    }

    renderPanoramaBody() {
      const host = this.querySelector('[data-flc-panorama-host]')
      if (!host) return
      this.destroyPanorama()
      this.querySelectorAll('[data-flc-panorama]').forEach(btn => {
        btn.setAttribute('aria-pressed', String(btn.dataset.flcPanorama === this.panoramaView))
      })

      const model = this.data.panoramaModel
      if (this.panoramaView === 'relations' && root.MajorPanoramaRelations?.mount && model?.nodes?.length) {
        host.innerHTML = '<div class="flc-panorama-relations-box"></div>'
        const box = host.querySelector('.flc-panorama-relations-box')
        this.panoramaRenderer = root.MajorPanoramaRelations.mount(box, {
          nodes: model.nodes,
          edges: model.edges,
          intro: false,
          industryEnabled: true,
          majorName: this.data?.majorName || '生物制造专业',
          wheelZoom: 'pinch',
        })
      } else {
        const layers = model?.layers || []
        host.innerHTML = `
          <div class="flc-panorama-cards">
            ${layers.map(layer => `
              <section class="flc-panorama-col">
                <header>
                  <span class="flc-layer-idx">L${layer.index + 1}</span>
                  <h3>${esc(layer.name)}</h3>
                  <em>${layer.items.length}</em>
                </header>
                <ul>
                  ${layer.items.map(item => `<li>${esc(item)}</li>`).join('')}
                </ul>
              </section>`).join('')}
          </div>`
      }
    }

    destroyCourseClusterGraph() {
      const cg = this._cg
      if (!cg) return
      if (cg.rafId && typeof root.cancelAnimationFrame === 'function') {
        root.cancelAnimationFrame(cg.rafId)
      }
      if (cg.burstRafId && typeof root.cancelAnimationFrame === 'function') {
        root.cancelAnimationFrame(cg.burstRafId)
      }
      if (cg.labelRevealTimer) {
        clearTimeout(cg.labelRevealTimer)
        cg.labelRevealTimer = 0
      }
      if (cg.onPointerMove) root.removeEventListener('pointermove', cg.onPointerMove)
      if (cg.onPointerUp) root.removeEventListener('pointerup', cg.onPointerUp)
      this._cg = null
      this.cgLayoutMenuOpen = false
    }

    setCgLayoutMenuOpen(open) {
      this.cgLayoutMenuOpen = Boolean(open)
      const menu = this.querySelector('[data-flc-cg-layout-menu]')
      const toggle = this.querySelector('[data-flc-cg-layout-toggle]')
      if (menu) menu.hidden = !this.cgLayoutMenuOpen
      if (toggle) toggle.setAttribute('aria-expanded', String(this.cgLayoutMenuOpen))
    }

    buildCourseClusterModel() {
      const source = this.data.courseClusterGraph
      const courses = Array.isArray(source?.courses) ? source.courses : []
      const crossLinks = Array.isArray(source?.crossLinks) ? source.crossLinks : []
      const nodes = []
      const nodeMap = new Map()
      const edges = []
      let knowledgePointCount = 0

      courses.forEach((course, cIdx) => {
        const rootNode = {
          id: course.id,
          type: 'course',
          courseId: course.id,
          courseName: course.name,
          name: course.name,
          code: course.code || '',
          color: course.color || '#4e73ff',
          halo: course.halo || '#a5bfff',
          hull: course.hull || 'rgba(176, 206, 255, 0.34)',
          radius: 42,
          courseIndex: cIdx,
          x: 0,
          y: 0,
        }
        nodes.push(rootNode)
        nodeMap.set(rootNode.id, rootNode)

        const modules = Array.isArray(course.modules) ? course.modules : []
        modules.forEach((mod, mIdx) => {
          knowledgePointCount += 1
          const modNode = {
            id: mod.id,
            type: 'module',
            courseId: course.id,
            courseName: course.name,
            parentId: course.id,
            name: mod.name,
            color: course.color || '#4e73ff',
            halo: course.halo || '#a5bfff',
            radius: 13.5,
            courseIndex: cIdx,
            moduleIndex: mIdx,
            moduleCount: modules.length,
            x: 0,
            y: 0,
          }
          nodes.push(modNode)
          nodeMap.set(modNode.id, modNode)
          edges.push({
            id: `e:${course.id}->${mod.id}`,
            from: course.id,
            to: mod.id,
            courseId: course.id,
            kind: 'primary',
          })

          const pts = Array.isArray(mod.points) ? mod.points : []
          pts.forEach((ptName, pIdx) => {
            knowledgePointCount += 1
            const ptId = `${mod.id}-p${pIdx + 1}`
            const leafNode = {
              id: ptId,
              type: 'point',
              courseId: course.id,
              courseName: course.name,
              parentId: mod.id,
              name: ptName,
              color: course.color || '#4e73ff',
              halo: course.halo || '#a5bfff',
              radius: 5.5,
              courseIndex: cIdx,
              moduleIndex: mIdx,
              moduleCount: modules.length,
              pointIndex: pIdx,
              pointCount: pts.length,
              x: 0,
              y: 0,
            }
            nodes.push(leafNode)
            nodeMap.set(leafNode.id, leafNode)
            edges.push({
              id: `e:${mod.id}->${ptId}`,
              from: mod.id,
              to: ptId,
              courseId: course.id,
              kind: 'leaf',
            })
          })
        })
      })

      const validCross = crossLinks.filter(link => nodeMap.has(link.from) && nodeMap.has(link.to))
      return { courses, nodes, nodeMap, edges, crossLinks: validCross, knowledgePointCount }
    }

    computeCourseClusterPositions(model, layout = 'cluster') {
      const positions = new Map()
      const { courses, nodes } = model

      if (layout === 'radial') {
        const ringR = Math.max(520, courses.length * 68)
        courses.forEach((course, cIdx) => {
          const baseAngle = -Math.PI / 2 + (cIdx / Math.max(1, courses.length)) * Math.PI * 2
          const cx = Math.cos(baseAngle) * ringR
          const cy = Math.sin(baseAngle) * ringR
          positions.set(course.id, { x: cx, y: cy })

          const modules = course.modules || []
          const modSpread = Math.min(Math.PI * 1.18, modules.length * 0.42)
          modules.forEach((mod, mIdx) => {
            const frac = modules.length > 1 ? (mIdx / (modules.length - 1)) - 0.5 : 0
            const ma = baseAngle + frac * modSpread
            const mr = 124 + (mIdx % 2) * 18
            const mx = cx + Math.cos(ma) * mr
            const my = cy + Math.sin(ma) * mr
            positions.set(mod.id, { x: mx, y: my })

            const pts = mod.points || []
            pts.forEach((_, pIdx) => {
              const pFrac = pts.length > 1 ? (pIdx / (pts.length - 1)) - 0.5 : 0
              const pa = ma + pFrac * 0.86
              const pr = 82 + (pIdx === 1 ? 20 : 0)
              positions.set(`${mod.id}-p${pIdx + 1}`, {
                x: mx + Math.cos(pa) * pr,
                y: my + Math.sin(pa) * pr,
              })
            })
          })
        })
        return positions
      }

      if (layout === 'tree') {
        const cols = 2
        const colGap = 620
        const rowGap = 390
        courses.forEach((course, cIdx) => {
          const col = cIdx % cols
          const row = Math.floor(cIdx / cols)
          const ox = col * colGap - colGap * 0.5
          const oy = row * rowGap - ((Math.ceil(courses.length / cols) - 1) * rowGap) * 0.5
          positions.set(course.id, { x: ox, y: oy })

          const modules = course.modules || []
          const modGap = 62
          const modStartY = oy - ((modules.length - 1) * modGap) / 2
          modules.forEach((mod, mIdx) => {
            const mx = ox + 178
            const my = modStartY + mIdx * modGap
            positions.set(mod.id, { x: mx, y: my })

            const pts = mod.points || []
            const ptGap = 20
            const ptStartY = my - ((pts.length - 1) * ptGap) / 2
            pts.forEach((_, pIdx) => {
              positions.set(`${mod.id}-p${pIdx + 1}`, {
                x: mx + 172,
                y: ptStartY + pIdx * ptGap,
              })
            })
          })
        })
        return positions
      }

      // Default 'cluster' layout — spacious organic archipelago matching Rain Classroom cluster-graph
      const anchors = [
        { x: -310, y: -395 },
        { x: 310, y: -385 },
        { x: -640, y: 120 },
        { x: 0, y: 78 },
        { x: 640, y: 125 },
        { x: -560, y: 635 },
        { x: 45, y: 625 },
        { x: 650, y: 630 },
      ]

      courses.forEach((course, cIdx) => {
        const anchor = anchors[cIdx] || {
          x: ((cIdx % 3) - 1) * 620,
          y: Math.floor(cIdx / 3) * 520 - 220,
        }
        positions.set(course.id, { x: anchor.x, y: anchor.y })

        const modules = course.modules || []
        const phase = -Math.PI / 2 + cIdx * 0.42
        modules.forEach((mod, mIdx) => {
          const angle = phase + (mIdx / Math.max(1, modules.length)) * Math.PI * 2
          const radialJitter = ((mIdx * 37 + cIdx * 19) % 3 - 1) * 9
          const mr = 112 + radialJitter
          const mx = anchor.x + Math.cos(angle) * mr
          const my = anchor.y + Math.sin(angle) * mr
          positions.set(mod.id, { x: mx, y: my })

          const pts = mod.points || []
          pts.forEach((_, pIdx) => {
            const pFrac = pts.length > 1 ? (pIdx / (pts.length - 1)) - 0.5 : 0
            const spread = pts.length === 2 ? 0.72 : 1.02
            const pa = angle + pFrac * spread
            const pr = 84 + (pIdx === 1 ? 22 : 0)
            positions.set(`${mod.id}-p${pIdx + 1}`, {
              x: mx + Math.cos(pa) * pr,
              y: my + Math.sin(pa) * pr,
            })
          })
        })
      })

      // Ensure every node has a fallback coordinate
      nodes.forEach(n => {
        if (!positions.has(n.id)) positions.set(n.id, { x: 0, y: 0 })
      })
      return positions
    }

    buildSmoothHullPath(clusterNodes) {
      if (!clusterNodes || !clusterNodes.length) return ''
      // Sample circular padding around every node in the cluster
      const samples = []
      const ringSteps = 8
      for (const n of clusterNodes) {
        const pad = n.type === 'course' ? 68 : n.type === 'module' ? 48 : 34
        for (let k = 0; k < ringSteps; k++) {
          const a = (k / ringSteps) * Math.PI * 2
          samples.push({ x: n.x + Math.cos(a) * pad, y: n.y + Math.sin(a) * pad })
        }
      }
      // Andrew's monotone chain 2D convex hull
      samples.sort((a, b) => (a.x === b.x ? a.y - b.y : a.x - b.x))
      const cross = (o, a, b) => (a.x - o.x) * (b.y - o.y) - (a.y - o.y) * (b.x - o.x)
      const lower = []
      for (const p of samples) {
        while (lower.length >= 2 && cross(lower[lower.length - 2], lower[lower.length - 1], p) <= 0) lower.pop()
        lower.push(p)
      }
      const upper = []
      for (let i = samples.length - 1; i >= 0; i--) {
        const p = samples[i]
        while (upper.length >= 2 && cross(upper[upper.length - 2], upper[upper.length - 1], p) <= 0) upper.pop()
        upper.push(p)
      }
      lower.pop()
      upper.pop()
      let hull = lower.concat(upper)
      if (hull.length < 3) return ''

      // Simplify very close vertices so hull has clean broad facets
      const simplified = []
      for (const pt of hull) {
        const prev = simplified[simplified.length - 1]
        if (!prev || Math.hypot(pt.x - prev.x, pt.y - prev.y) > 26) {
          simplified.push(pt)
        }
      }
      if (simplified.length >= 3) hull = simplified

      // Round every corner with quadratic Bézier curves
      const len = hull.length
      const cornerRadius = 30
      let d = ''
      for (let i = 0; i < len; i++) {
        const prev = hull[(i - 1 + len) % len]
        const curr = hull[i]
        const next = hull[(i + 1) % len]
        const dPrev = Math.hypot(curr.x - prev.x, curr.y - prev.y) || 1
        const dNext = Math.hypot(next.x - curr.x, next.y - curr.y) || 1
        const r = Math.min(cornerRadius, dPrev * 0.36, dNext * 0.36)
        const sx = curr.x + ((prev.x - curr.x) / dPrev) * r
        const sy = curr.y + ((prev.y - curr.y) / dPrev) * r
        const ex = curr.x + ((next.x - curr.x) / dNext) * r
        const ey = curr.y + ((next.y - curr.y) / dNext) * r
        d += i === 0
          ? `M ${sx.toFixed(1)} ${sy.toFixed(1)} Q ${curr.x.toFixed(1)} ${curr.y.toFixed(1)} ${ex.toFixed(1)} ${ey.toFixed(1)}`
          : ` L ${sx.toFixed(1)} ${sy.toFixed(1)} Q ${curr.x.toFixed(1)} ${curr.y.toFixed(1)} ${ex.toFixed(1)} ${ey.toFixed(1)}`
      }
      return `${d} Z`
    }

    wrapCgOrbLabel(text, maxChars = 6) {
      const str = String(text || '').trim()
      if (!str) return ['']
      if (str.length <= maxChars) return [str]
      const lines = []
      let idx = 0
      while (idx < str.length && lines.length < 3) {
        if (lines.length === 2 && str.length - idx > maxChars) {
          lines.push(`${str.slice(idx, idx + maxChars - 1)}…`)
          break
        }
        lines.push(str.slice(idx, idx + maxChars))
        idx += maxChars
      }
      return lines
    }

    cgEdgePath(a, b, layout) {
      if (layout === 'tree') {
        const mx = (a.x + b.x) * 0.5
        return `M ${a.x.toFixed(1)} ${a.y.toFixed(1)} C ${mx.toFixed(1)} ${a.y.toFixed(1)}, ${mx.toFixed(1)} ${b.y.toFixed(1)}, ${b.x.toFixed(1)} ${b.y.toFixed(1)}`
      }
      const dx = b.x - a.x
      const dy = b.y - a.y
      const dist = Math.hypot(dx, dy) || 1
      const curve = Math.min(18, dist * 0.12)
      const cx = (a.x + b.x) * 0.5 - (dy / dist) * curve
      const cy = (a.y + b.y) * 0.5 + (dx / dist) * curve
      return `M ${a.x.toFixed(1)} ${a.y.toFixed(1)} Q ${cx.toFixed(1)} ${cy.toFixed(1)} ${b.x.toFixed(1)} ${b.y.toFixed(1)}`
    }

    cgCrossPath(a, b) {
      const mx = (a.x + b.x) * 0.5
      const my = (a.y + b.y) * 0.5
      const dx = b.x - a.x
      const dy = b.y - a.y
      const dist = Math.hypot(dx, dy) || 1
      const bend = Math.min(90, dist * 0.18)
      const cx = mx - (dy / dist) * bend
      const cy = my + (dx / dist) * bend
      return `M ${a.x.toFixed(1)} ${a.y.toFixed(1)} Q ${cx.toFixed(1)} ${cy.toFixed(1)} ${b.x.toFixed(1)} ${b.y.toFixed(1)}`
    }

    buildCourseClusterGraphMarkup(model) {
      const { courses, nodes, nodeMap, edges, crossLinks, knowledgePointCount } = model
      const layout = this.cgLayout || 'cluster'

      const defsMarkup = courses.map(c => `
        <radialGradient id="flcCgAura-${esc(c.id)}" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="${esc(c.color)}" stop-opacity="0.34"/>
          <stop offset="56%" stop-color="${esc(c.halo)}" stop-opacity="0.14"/>
          <stop offset="100%" stop-color="${esc(c.halo)}" stop-opacity="0"/>
        </radialGradient>
        <radialGradient id="flcCgRoot-${esc(c.id)}" cx="40%" cy="34%" r="68%" fx="26%" fy="18%">
          <stop offset="0%" stop-color="#ffffff" stop-opacity="0.56"/>
          <stop offset="26%" stop-color="${esc(c.halo)}" stop-opacity="0.92"/>
          <stop offset="62%" stop-color="${esc(c.color)}" stop-opacity="1"/>
          <stop offset="100%" stop-color="${esc(c.color)}" stop-opacity="1"/>
        </radialGradient>
        <radialGradient id="flcCgMod-${esc(c.id)}" cx="35%" cy="28%" r="70%" fx="26%" fy="22%">
          <stop offset="0%" stop-color="#ffffff" stop-opacity="0.9"/>
          <stop offset="34%" stop-color="${esc(c.halo)}" stop-opacity="0.98"/>
          <stop offset="86%" stop-color="${esc(c.color)}" stop-opacity="1"/>
          <stop offset="100%" stop-color="${esc(c.color)}" stop-opacity="1"/>
        </radialGradient>
        <radialGradient id="flcCgLeaf-${esc(c.id)}" cx="36%" cy="30%" r="72%">
          <stop offset="0%" stop-color="#ffffff" stop-opacity="0.95"/>
          <stop offset="52%" stop-color="${esc(c.halo)}" stop-opacity="0.95"/>
          <stop offset="100%" stop-color="${esc(c.color)}" stop-opacity="0.92"/>
        </radialGradient>`).join('')

      const hullsMarkup = courses.map(c => {
        const clusterNodes = nodes.filter(n => n.courseId === c.id)
        const d = layout === 'tree' ? '' : this.buildSmoothHullPath(clusterNodes)
        return `<path class="flc-cg-hull" data-cg-hull="${esc(c.id)}" d="${d}" fill="${esc(c.hull)}" stroke="${esc(c.halo)}" stroke-opacity="0.45" stroke-width="1.2" />`
      }).join('')

      const crossMarkup = crossLinks.map(link => {
        const a = nodeMap.get(link.from)
        const b = nodeMap.get(link.to)
        if (!a || !b) return ''
        return `<path class="flc-cg-cross-edge" data-cg-cross-from="${esc(a.id)}" data-cg-cross-to="${esc(b.id)}" data-cg-cross-c1="${esc(a.courseId)}" data-cg-cross-c2="${esc(b.courseId)}" d="${this.cgCrossPath(a, b)}" />`
      }).join('')

      const primaryEdgesMarkup = edges
        .filter(edge => edge.kind === 'primary')
        .map(edge => {
          const a = nodeMap.get(edge.from)
          const b = nodeMap.get(edge.to)
          if (!a || !b) return ''
          return `<path class="flc-cg-edge is-primary" data-cg-edge="${esc(edge.id)}" data-cg-from="${esc(a.id)}" data-cg-to="${esc(b.id)}" data-cg-course-id="${esc(edge.courseId)}" stroke="${esc(a.color)}" d="${this.cgEdgePath(a, b, layout)}" />`
        }).join('')

      const leafEdgesMarkup = edges
        .filter(edge => edge.kind !== 'primary')
        .map(edge => {
          const a = nodeMap.get(edge.from)
          const b = nodeMap.get(edge.to)
          if (!a || !b) return ''
          return `<path class="flc-cg-edge is-${esc(edge.kind)}" data-cg-edge="${esc(edge.id)}" data-cg-from="${esc(a.id)}" data-cg-to="${esc(b.id)}" data-cg-course-id="${esc(edge.courseId)}" stroke="${esc(a.color)}" d="${this.cgEdgePath(a, b, layout)}" />`
        }).join('')

      const sortedNodes = [
        ...nodes.filter(n => n.type === 'point'),
        ...nodes.filter(n => n.type === 'module'),
        ...nodes.filter(n => n.type === 'course'),
      ]

      const nodesMarkup = sortedNodes.map(n => {
        if (n.type === 'course') {
          const lines = this.wrapCgOrbLabel(n.name, 6)
          const lineHeight = 15
          const startY = -((lines.length - 1) * lineHeight) / 2 + 4
          return `
            <g class="flc-cg-node is-course" data-cg-node="${esc(n.id)}" data-cg-type="course" data-cg-course-id="${esc(n.courseId)}" transform="translate(${n.x.toFixed(1)}, ${n.y.toFixed(1)})" role="button" tabindex="0" aria-label="${esc(n.name)}">
              <circle class="flc-cg-aura" r="${n.radius + 16}" fill="url(#flcCgAura-${esc(n.courseId)})"/>
              <circle class="flc-cg-ring" r="${n.radius + 4}" fill="none" stroke="${esc(n.color)}" stroke-opacity="0.28" stroke-width="1.2"/>
              <circle class="flc-cg-orb" r="${n.radius}" fill="url(#flcCgRoot-${esc(n.courseId)})"/>
              <text class="flc-cg-root-label" text-anchor="middle">
                ${lines.map((line, i) => `<tspan x="0" y="${(startY + i * lineHeight).toFixed(1)}">${esc(line)}</tspan>`).join('')}
              </text>
            </g>`
        }
        if (n.type === 'module') {
          return `
            <g class="flc-cg-node is-module" data-cg-node="${esc(n.id)}" data-cg-type="module" data-cg-course-id="${esc(n.courseId)}" transform="translate(${n.x.toFixed(1)}, ${n.y.toFixed(1)})" role="button" tabindex="0" aria-label="${esc(n.name)}">
              <circle class="flc-cg-aura" r="${n.radius + 7}" fill="url(#flcCgAura-${esc(n.courseId)})"/>
              <circle class="flc-cg-orb" r="${n.radius}" fill="url(#flcCgMod-${esc(n.courseId)})"/>
              <text class="flc-cg-mod-label" x="0" y="${n.radius + 14}" text-anchor="middle">${esc(n.name)}</text>
            </g>`
        }
        return `
          <g class="flc-cg-node is-point" data-cg-node="${esc(n.id)}" data-cg-type="point" data-cg-course-id="${esc(n.courseId)}" transform="translate(${n.x.toFixed(1)}, ${n.y.toFixed(1)})" role="button" tabindex="0" aria-label="${esc(n.name)}">
            <circle class="flc-cg-orb" r="${n.radius}" fill="url(#flcCgLeaf-${esc(n.courseId)})"/>
            <text class="flc-cg-leaf-label" x="0" y="${n.radius + 12}" text-anchor="middle">${esc(n.name)}</text>
          </g>`
      }).join('')

      const layoutOptions = [
        { id: 'cluster', label: '聚落视图' },
        { id: 'radial', label: '放射星网' },
        { id: 'tree', label: '层级图谱' },
      ]

      return `
        <div class="flc-cg-canvas-wrap" data-flc-cg-wrap>
          <svg class="flc-cg-canvas" data-flc-cg-svg role="img" aria-label="共建课程群图谱">
            <defs>
              ${defsMarkup}
              <radialGradient id="flcCgBurstGlow" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stop-color="#ffffff" stop-opacity="0.88"/>
                <stop offset="32%" stop-color="#7aa2ff" stop-opacity="0.46"/>
                <stop offset="70%" stop-color="#4e73ff" stop-opacity="0.14"/>
                <stop offset="100%" stop-color="#4e73ff" stop-opacity="0"/>
              </radialGradient>
              <filter id="flcCgNodeShadow" x="-40%" y="-40%" width="180%" height="180%">
                <feDropShadow dx="0" dy="6" stdDeviation="6" flood-color="#3b63d6" flood-opacity="0.22"/>
              </filter>
            </defs>
            <g class="flc-cg-viewport" data-flc-cg-viewport>
              <g class="flc-cg-burst-fx" data-flc-cg-burst-fx aria-hidden="true">
                <circle class="flc-cg-burst-glow" data-flc-cg-burst-glow cx="0" cy="0" r="100" fill="url(#flcCgBurstGlow)" opacity="0" visibility="hidden"/>
                <circle class="flc-cg-burst-ring" data-flc-cg-burst-ring cx="0" cy="0" r="100" fill="none" stroke="#6d92ff" stroke-width="2.6" vector-effect="non-scaling-stroke" opacity="0" visibility="hidden"/>
              </g>
              <g class="flc-cg-hulls" data-flc-cg-hulls>${hullsMarkup}</g>
              <g class="flc-cg-cross-links" data-flc-cg-cross>${crossMarkup}</g>
              <g class="flc-cg-edges" data-flc-cg-edges>
                <g class="flc-cg-edges-leaf" data-flc-cg-edges-leaf>${leafEdgesMarkup}</g>
                <g class="flc-cg-edges-primary" data-flc-cg-edges-primary>${primaryEdgesMarkup}</g>
              </g>
              <g class="flc-cg-nodes" data-flc-cg-nodes>${nodesMarkup}</g>
            </g>
          </svg>

          <aside class="flc-cg-card" aria-label="课程群导航与检索">
            <div class="flc-cg-kpi">
              <span class="flc-cg-kpi-label">知识点总量 (条)</span>
              <strong class="flc-cg-kpi-value" data-flc-cg-total>${knowledgePointCount}</strong>
            </div>
            <div class="flc-cg-search">
              <svg class="flc-cg-search-icon" viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>
              <input type="search" data-flc-cg-search value="${esc(this.cgSearch || '')}" placeholder="搜索" aria-label="搜索课程或知识点" />
              <button type="button" class="flc-cg-search-clear" data-flc-cg-search-clear aria-label="清空搜索" ${this.cgSearch ? '' : 'hidden'}>×</button>
            </div>
            <div class="flc-cg-course-section">
              <div class="flc-cg-course-heading">学科课程 (<span data-flc-cg-course-count>${courses.length}</span>)</div>
              <ul class="flc-cg-course-list" data-flc-cg-course-list>
                ${courses.map(c => `
                  <li>
                    <button type="button" class="flc-cg-course-btn ${this.cgSelectedCourse === c.id ? 'is-active' : ''}" data-flc-cg-course="${esc(c.id)}" title="${esc(c.name)}">
                      <span class="flc-cg-course-orb" style="--cg-orb:${esc(c.color)};--cg-halo:${esc(c.halo)}" aria-hidden="true"></span>
                      <span class="flc-cg-course-name">${esc(c.name)}</span>
                    </button>
                  </li>`).join('')}
              </ul>
            </div>
          </aside>

          <div class="flc-cg-layout-wrap">
            <button type="button" class="flc-cg-layout-btn" data-flc-cg-layout-toggle aria-haspopup="menu" aria-expanded="false" aria-label="切换图谱布局" title="切换图谱布局">
              <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <rect x="9.5" y="3" width="5" height="4" rx="1"/>
                <rect x="3" y="16" width="5" height="4" rx="1"/>
                <rect x="16" y="16" width="5" height="4" rx="1"/>
                <path d="M12 7v4.5M5.5 16v-2.5a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2V16"/>
              </svg>
              <svg class="flc-cg-caret" viewBox="0 0 16 16" width="12" height="12" fill="currentColor" aria-hidden="true"><path d="M4.5 6.5 8 10l3.5-3.5z"/></svg>
            </button>
            <div class="flc-cg-layout-menu" data-flc-cg-layout-menu role="menu" hidden>
              ${layoutOptions.map(opt => `
                <button type="button" role="menuitemradio" aria-checked="${layout === opt.id}" class="flc-cg-layout-opt ${layout === opt.id ? 'is-active' : ''}" data-flc-cg-layout="${esc(opt.id)}">
                  <span>${esc(opt.label)}</span>
                </button>`).join('')}
            </div>
          </div>

          <div class="flc-cg-zoombar" role="toolbar" aria-label="图谱缩放控制">
            <button type="button" class="flc-cg-zoom-btn" data-flc-cg-fit aria-label="适应画布" title="适应画布">
              <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <circle cx="12" cy="12" r="8"/>
                <path d="M12 8v8M8 12h8"/>
              </svg>
            </button>
            <button type="button" class="flc-cg-zoom-btn" data-flc-cg-zoom-out aria-label="缩小" title="缩小">
              <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <circle cx="12" cy="12" r="8"/>
                <path d="M8.5 12h7"/>
              </svg>
            </button>
            <input type="range" class="flc-cg-zoom-range" data-flc-cg-zoom-range min="25" max="220" step="1" value="55" aria-label="缩放比例" />
            <button type="button" class="flc-cg-zoom-btn" data-flc-cg-zoom-in aria-label="放大" title="放大">
              <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <circle cx="12" cy="12" r="8"/>
                <path d="M12 8.5v7M8.5 12h7"/>
              </svg>
            </button>
            <span class="flc-cg-zoom-pct" data-flc-cg-zoom-pct>55%</span>
          </div>

          <div class="flc-cg-tooltip" data-flc-cg-tooltip hidden></div>
        </div>`
    }

    renderCourseGroupGraph() {
      const stage = this.querySelector('[data-flc-cg-stage]')
      if (!stage) return
      this.destroyCourseClusterGraph()

      const model = this.buildCourseClusterModel()
      if (!model.courses.length) return

      const positions = this.computeCourseClusterPositions(model, this.cgLayout || 'cluster')
      model.nodes.forEach(n => {
        const pt = positions.get(n.id)
        if (pt) {
          n.x = pt.x
          n.y = pt.y
        }
      })

      stage.innerHTML = this.buildCourseClusterGraphMarkup(model)
      this.initCourseClusterInteractions(stage, model)
    }

    initCourseClusterInteractions(stage, model) {
      const wrap = stage.querySelector('[data-flc-cg-wrap]')
      const svg = stage.querySelector('[data-flc-cg-svg]')
      const viewport = stage.querySelector('[data-flc-cg-viewport]')
      const tooltip = stage.querySelector('[data-flc-cg-tooltip]')
      if (!wrap || !svg || !viewport) return

      const nodeEls = new Map()
      svg.querySelectorAll('[data-cg-node]').forEach(el => nodeEls.set(el.dataset.cgNode, el))
      const edgeEls = new Map()
      svg.querySelectorAll('[data-cg-edge]').forEach(el => edgeEls.set(el.dataset.cgEdge, el))
      const hullEls = new Map()
      svg.querySelectorAll('[data-cg-hull]').forEach(el => hullEls.set(el.dataset.cgHull, el))
      const crossEls = []
      const crossByNode = new Map()
      svg.querySelectorAll('[data-cg-cross-from]').forEach(el => {
        const from = el.dataset.cgCrossFrom
        const to = el.dataset.cgCrossTo
        const a = model.nodeMap.get(from)
        const b = model.nodeMap.get(to)
        if (!a || !b) return
        const item = { el, from, to, c1: el.dataset.cgCrossC1, c2: el.dataset.cgCrossC2, a, b }
        crossEls.push(item)
        if (!crossByNode.has(from)) crossByNode.set(from, [])
        if (!crossByNode.has(to)) crossByNode.set(to, [])
        crossByNode.get(from).push(item)
        crossByNode.get(to).push(item)
      })
      const edgesByNode = new Map()
      model.edges.forEach(edge => {
        if (!edgesByNode.has(edge.from)) edgesByNode.set(edge.from, [])
        if (!edgesByNode.has(edge.to)) edgesByNode.set(edge.to, [])
        edgesByNode.get(edge.from).push(edge)
        edgesByNode.get(edge.to).push(edge)
      })
      const nodesByCourse = new Map()
      model.nodes.forEach(n => {
        if (!nodesByCourse.has(n.courseId)) nodesByCourse.set(n.courseId, [])
        nodesByCourse.get(n.courseId).push(n)
      })

      const state = {
        stage,
        wrap,
        svg,
        viewport,
        tooltip,
        model,
        nodeEls,
        edgeEls,
        hullEls,
        crossEls,
        edgesByNode,
        crossByNode,
        nodesByCourse,
        hullsGroup: svg.querySelector('[data-flc-cg-hulls]'),
        crossGroup: svg.querySelector('[data-flc-cg-cross]'),
        edgesGroup: svg.querySelector('[data-flc-cg-edges]'),
        primaryEdgesGroup: svg.querySelector('[data-flc-cg-edges-primary]'),
        leafEdgesGroup: svg.querySelector('[data-flc-cg-edges-leaf]'),
        glowEl: svg.querySelector('[data-flc-cg-burst-glow]'),
        ringEl: svg.querySelector('[data-flc-cg-burst-ring]'),
        zoomRange: stage.querySelector('[data-flc-cg-zoom-range]'),
        zoomPct: stage.querySelector('[data-flc-cg-zoom-pct]'),
        lastZoomFar: null,
        lastZoomClose: null,
        lastZoomPct: null,
        tx: 0,
        ty: 0,
        scale: 0.55,
        rafId: 0,
        burstRafId: 0,
        burstMode: null,
        burstTargets: null,
        burstPrimaryEdges: null,
        burstFit: null,
        labelRevealTimer: 0,
        dragging: null,
        moved: false,
        hoveredId: null,
      }
      this._cg = state

      const getBox = () => {
        const rect = wrap.getBoundingClientRect?.()
        return {
          width: rect?.width > 40 ? rect.width : 1200,
          height: rect?.height > 40 ? rect.height : 740,
          left: rect?.left || 0,
          top: rect?.top || 0,
        }
      }

      const toWorld = (clientX, clientY) => {
        const box = getBox()
        return {
          x: (clientX - box.left - state.tx) / state.scale,
          y: (clientY - box.top - state.ty) / state.scale,
        }
      }

      const showTooltip = (node, clientX, clientY) => {
        if (!tooltip || !node) return
        const box = getBox()
        const sub = node.type === 'course' ? '' : `<span>${esc(node.courseName)}</span>`
        tooltip.innerHTML = `<i style="background:${esc(node.color)}"></i><strong>${esc(node.name)}</strong>${sub}`
        tooltip.hidden = false
        const x = Math.max(16, Math.min(box.width - 220, clientX - box.left + 14))
        const y = Math.max(16, Math.min(box.height - 52, clientY - box.top - 12))
        tooltip.style.transform = `translate3d(${x.toFixed(0)}px, ${y.toFixed(0)}px, 0)`
      }

      const hideTooltip = () => {
        if (tooltip) tooltip.hidden = true
      }

      svg.addEventListener('wheel', event => {
        event.preventDefault()
        event.stopPropagation()
        this.cgFinishBurst()
        if (state.rafId && typeof root.cancelAnimationFrame === 'function') {
          root.cancelAnimationFrame(state.rafId)
          state.rafId = 0
        }
        const box = getBox()
        const px = event.clientX - box.left
        const py = event.clientY - box.top
        const factor = Math.exp(-event.deltaY * (event.deltaMode === 1 ? 0.04 : 0.0016))
        const nextScale = Math.max(0.25, Math.min(2.2, state.scale * factor))
        const ratio = nextScale / state.scale
        state.tx = px - (px - state.tx) * ratio
        state.ty = py - (py - state.ty) * ratio
        state.scale = nextScale
        this.cgApplyTransform()
      }, { passive: false })

      svg.addEventListener('pointerdown', event => {
        if (event.button !== 0) return
        this.cgFinishBurst()
        if (state.rafId && typeof root.cancelAnimationFrame === 'function') {
          root.cancelAnimationFrame(state.rafId)
          state.rafId = 0
        }
        const nodeEl = event.target.closest?.('[data-cg-node]')
        state.moved = false
        if (nodeEl) {
          const node = model.nodeMap.get(nodeEl.dataset.cgNode)
          if (!node) return
          const wpt = toWorld(event.clientX, event.clientY)
          state.dragging = {
            kind: 'node',
            node,
            startX: event.clientX,
            startY: event.clientY,
            offsetX: node.x - wpt.x,
            offsetY: node.y - wpt.y,
          }
          svg.classList.add('is-dragging')
        } else {
          state.dragging = {
            kind: 'pan',
            startX: event.clientX,
            startY: event.clientY,
            origTx: state.tx,
            origTy: state.ty,
          }
          svg.classList.add('is-dragging')
        }
      })

      state.onPointerMove = event => {
        const drag = state.dragging
        if (!drag) return
        const dx = event.clientX - drag.startX
        const dy = event.clientY - drag.startY
        if (Math.hypot(dx, dy) > 4) state.moved = true
        if (drag.kind === 'pan') {
          state.tx = drag.origTx + dx
          state.ty = drag.origTy + dy
          this.cgApplyTransform()
        } else if (drag.kind === 'node' && state.moved) {
          const wpt = toWorld(event.clientX, event.clientY)
          drag.node.x = wpt.x + drag.offsetX
          drag.node.y = wpt.y + drag.offsetY
          this.cgSyncNodeGeometry(drag.node)
          hideTooltip()
        }
      }

      state.onPointerUp = () => {
        if (!state.dragging) return
        state.dragging = null
        svg.classList.remove('is-dragging')
      }

      root.addEventListener('pointermove', state.onPointerMove)
      root.addEventListener('pointerup', state.onPointerUp)

      svg.addEventListener('click', event => {
        if (state.moved) return
        const nodeEl = event.target.closest?.('[data-cg-node]')
        if (!nodeEl) {
          if (this.cgSelectedCourse || this.cgSelectedNode) {
            this.cgSelectedCourse = null
            this.cgSelectedNode = null
            this.cgSyncSelectionUI()
            this.cgFitView(true)
          }
          return
        }
        const node = model.nodeMap.get(nodeEl.dataset.cgNode)
        if (!node) return
        if (node.type === 'course') {
          this.cgToggleCourseFocus(node.courseId)
        } else {
          this.cgSelectedNode = this.cgSelectedNode === node.id ? null : node.id
          this.cgSelectedCourse = this.cgSelectedNode ? node.courseId : null
          this.cgSyncSelectionUI()
        }
      })

      svg.addEventListener('pointerover', event => {
        if (state.dragging) return
        const nodeEl = event.target.closest?.('[data-cg-node]')
        if (!nodeEl) return
        const node = model.nodeMap.get(nodeEl.dataset.cgNode)
        if (!node) return
        state.hoveredId = node.id
        showTooltip(node, event.clientX, event.clientY)
        this.cgSyncSelectionUI()
      })

      svg.addEventListener('pointermove', event => {
        if (state.dragging || !state.hoveredId) return
        const node = model.nodeMap.get(state.hoveredId)
        if (node) showTooltip(node, event.clientX, event.clientY)
      })

      svg.addEventListener('pointerout', event => {
        const nodeEl = event.target.closest?.('[data-cg-node]')
        if (!nodeEl) return
        if (nodeEl.contains(event.relatedTarget)) return
        state.hoveredId = null
        hideTooltip()
        this.cgSyncSelectionUI()
      })

      this.cgFitView(false)
      if (this.cgSearch) this.cgApplySearch()
      else this.cgSyncSelectionUI()
      this.cgPlayBurstIntro()
    }

    cgFinishBurst(opts = {}) {
      const cg = this._cg
      if (!cg || !cg.burstRafId) return
      if (typeof root.cancelAnimationFrame === 'function') {
        root.cancelAnimationFrame(cg.burstRafId)
      }
      cg.burstRafId = 0
      const mode = cg.burstMode
      cg.burstMode = null
      const targets = cg.burstTargets
      cg.burstTargets = null
      const primaryEdges = cg.burstPrimaryEdges
      cg.burstPrimaryEdges = null
      const burstFit = cg.burstFit
      cg.burstFit = null

      if (targets) {
        for (const n of cg.model.nodes) {
          const pt = targets.get(n.id)
          if (pt) {
            n.x = pt.x
            n.y = pt.y
          }
        }
      }

      if (cg.hullsGroup) {
        cg.hullsGroup.style.opacity = ''
        cg.hullsGroup.style.visibility = ''
      }
      if (cg.crossGroup) {
        cg.crossGroup.style.opacity = ''
        cg.crossGroup.style.visibility = ''
      }
      if (cg.edgesGroup) {
        cg.edgesGroup.style.opacity = ''
        cg.edgesGroup.style.visibility = ''
      }
      if (cg.primaryEdgesGroup) {
        cg.primaryEdgesGroup.style.opacity = ''
        cg.primaryEdgesGroup.style.visibility = ''
      }
      if (cg.leafEdgesGroup) {
        cg.leafEdgesGroup.style.opacity = ''
        cg.leafEdgesGroup.style.visibility = ''
      }
      if (cg.glowEl) {
        cg.glowEl.setAttribute('opacity', '0')
        cg.glowEl.setAttribute('visibility', 'hidden')
        cg.glowEl.removeAttribute('transform')
      }
      if (cg.ringEl) {
        cg.ringEl.setAttribute('opacity', '0')
        cg.ringEl.setAttribute('visibility', 'hidden')
        cg.ringEl.removeAttribute('transform')
      }

      if (mode === 'intro') {
        for (const n of cg.model.nodes) {
          const el = cg.nodeEls?.get(n.id)
          if (!el) continue
          el.setAttribute('transform', `translate(${n.x.toFixed(1)}, ${n.y.toFixed(1)})`)
          el.style.opacity = ''
          el.style.visibility = ''
        }
        if (primaryEdges) {
          for (const item of primaryEdges) {
            item.el.style.visibility = ''
            if (!item.settled && item.finalD) {
              item.el.setAttribute('d', item.finalD)
            }
          }
        }
        if (cg.hullEls) {
          cg.hullEls.forEach(el => el.removeAttribute('transform'))
        }
        cg.wrap.classList.remove('is-bursting')
        if (burstFit) {
          cg.tx = burstFit.tx
          cg.ty = burstFit.ty
          cg.scale = burstFit.scale
          this.cgApplyTransform()
        } else {
          this.cgFitView(false)
        }
      } else {
        cg.wrap.classList.remove('is-bursting')
        this.cgSyncAllGeometry()
        this.cgFitView(Boolean(opts?.animateCamera))
      }

      if (cg.labelRevealTimer) {
        clearTimeout(cg.labelRevealTimer)
        cg.labelRevealTimer = 0
      }
      if (opts?.revealLabels && !reducedMotion()) {
        cg.wrap.classList.add('is-labels-in')
        cg.labelRevealTimer = setTimeout(() => {
          if (this._cg !== cg) return
          cg.wrap.classList.remove('is-labels-in', 'is-entering')
          cg.labelRevealTimer = 0
        }, 320)
      } else {
        cg.wrap.classList.remove('is-labels-in', 'is-entering')
      }
    }

    cgPlayBurstIntro() {
      const cg = this._cg
      if (!cg) return
      if (reducedMotion() || typeof root.requestAnimationFrame !== 'function') return

      const layout = this.cgLayout || 'cluster'
      const { courses, nodes, nodeMap, edges } = cg.model
      if (!courses.length) return

      // Save final target coordinates and target camera
      const targets = new Map()
      for (const n of nodes) targets.set(n.id, { x: n.x, y: n.y })
      cg.burstMode = 'intro'
      cg.burstTargets = targets

      const fitTx = cg.tx
      const fitTy = cg.ty
      const fitScale = cg.scale
      cg.burstFit = { tx: fitTx, ty: fitTy, scale: fitScale }

      // Compute centroid of all courses for the burst origin
      let ox = 0
      let oy = 0
      for (const c of courses) {
        const pt = targets.get(c.id)
        if (pt) {
          ox += pt.x
          oy += pt.y
        }
      }
      ox /= courses.length
      oy /= courses.length

      // Compute radial distance stagger per course so inner core bursts first and outer clusters ripple outward
      const courseMeta = new Map()
      let maxDist = 1
      for (const c of courses) {
        const pt = targets.get(c.id)
        const dist = Math.hypot((pt?.x || 0) - ox, (pt?.y || 0) - oy)
        if (dist > maxDist) maxDist = dist
      }
      courses.forEach((c, idx) => {
        const pt = targets.get(c.id)
        const dx = (pt?.x || 0) - ox
        const dy = (pt?.y || 0) - oy
        const dist = Math.hypot(dx, dy)
        courseMeta.set(c.id, {
          delay: (dist / maxDist) * 65,
          swirl: (idx % 2 === 0 ? 1 : -1) * 0.36,
        })
      })

      // Build flat, direct-reference animation items so tick() does zero Map/DOM lookups
      const itemById = new Map()
      const courseItems = []
      for (const c of courses) {
        const node = nodeMap.get(c.id)
        const target = targets.get(c.id)
        const el = cg.nodeEls?.get(c.id)
        const meta = courseMeta.get(c.id)
        if (!node || !target || !el || !meta) continue
        const item = {
          node,
          el,
          target,
          dx: target.x - ox,
          dy: target.y - oy,
          delay: meta.delay,
          swirl: meta.swirl,
          shown: false,
          opaque: false,
          settled: false,
        }
        courseItems.push(item)
        itemById.set(node.id, item)
      }

      const moduleItems = []
      for (const node of nodes) {
        if (node.type !== 'module') continue
        const parentItem = itemById.get(node.parentId)
        const target = targets.get(node.id)
        const el = cg.nodeEls?.get(node.id)
        const meta = courseMeta.get(node.courseId)
        if (!parentItem || !target || !el) continue
        const item = {
          node,
          el,
          target,
          parentItem,
          parentNode: parentItem.node,
          relX: target.x - parentItem.target.x,
          relY: target.y - parentItem.target.y,
          delay: 95 + (meta?.delay || 0) * 0.65 + (node.moduleIndex || 0) * 16,
          shown: false,
          opaque: false,
          settled: false,
        }
        moduleItems.push(item)
        itemById.set(node.id, item)
      }

      const pointItems = []
      for (const node of nodes) {
        if (node.type !== 'point') continue
        const parentItem = itemById.get(node.parentId)
        const target = targets.get(node.id)
        const el = cg.nodeEls?.get(node.id)
        const meta = courseMeta.get(node.courseId)
        if (!parentItem || !target || !el) continue
        pointItems.push({
          node,
          el,
          target,
          parentItem,
          parentNode: parentItem.node,
          relX: target.x - parentItem.target.x,
          relY: target.y - parentItem.target.y,
          delay: 185 + (meta?.delay || 0) * 0.6 + (node.moduleIndex || 0) * 14 + (node.pointIndex || 0) * 18,
          shown: false,
          opaque: false,
          settled: false,
        })
      }

      // Only primary edges (course -> module) stretch dynamically; leaf edges & cross-links fade in cleanly at final geometry
      const primaryEdges = []
      for (const edge of edges) {
        if (edge.kind !== 'primary') continue
        const el = cg.edgeEls?.get(edge.id)
        const fromItem = itemById.get(edge.from)
        const toItem = itemById.get(edge.to)
        if (!el || !fromItem || !toItem) continue
        primaryEdges.push({
          el,
          a: fromItem.node,
          b: toItem.node,
          fromItem,
          toItem,
          finalD: el.getAttribute('d') || this.cgEdgePath(fromItem.target, toItem.target, layout),
          shown: false,
          settled: false,
        })
      }
      cg.burstPrimaryEdges = primaryEdges

      // Pre-built hull paths animate purely via transform (zero convex-hull recomputation per frame)
      const hullItems = []
      if (layout !== 'tree' && cg.hullEls) {
        for (const cItem of courseItems) {
          const el = cg.hullEls.get(cItem.node.id)
          if (!el) continue
          hullItems.push({
            el,
            courseItem: cItem,
            courseNode: cItem.node,
            targetX: cItem.target.x,
            targetY: cItem.target.y,
            settled: false,
          })
        }
      }

      const { hullsGroup, crossGroup, primaryEdgesGroup, leafEdgesGroup, glowEl, ringEl } = cg

      const clamp01 = v => (v <= 0 ? 0 : v >= 1 ? 1 : v)
      const easeOutBack = (t, s = 1.32) => {
        const u = t - 1
        return 1 + (s + 1) * u * u * u + s * u * u
      }
      const easeOutCubic = t => {
        const u = 1 - t
        return 1 - u * u * u
      }
      const easeOutQuint = t => {
        const u = 1 - t
        return 1 - u * u * u * u * u
      }

      // Camera starts slightly zoomed in on the burst core and smoothly breathes out to full fit
      const rect = cg.wrap.getBoundingClientRect?.()
      const boxW = rect?.width > 40 ? rect.width : 1200
      const boxH = rect?.height > 40 ? rect.height : 740
      const leftInset = boxW > 780 ? 236 : 24
      const startScale = Math.min(1.15, fitScale * 1.2)
      const startTx = leftInset + (boxW - leftInset - 56) * 0.5 - ox * startScale
      const startTy = boxH * 0.5 - oy * startScale

      // Prepare hidden pre-burst state synchronously BEFORE first paint (zero initial flash, fast initial paint)
      cg.wrap.classList.add('is-bursting', 'is-entering')
      cg.viewport.setAttribute('transform', `translate(${startTx.toFixed(2)}, ${startTy.toFixed(2)}) scale(${startScale.toFixed(4)})`)
      if (hullsGroup) { hullsGroup.style.opacity = '0'; hullsGroup.style.visibility = 'hidden' }
      if (crossGroup) { crossGroup.style.opacity = '0'; crossGroup.style.visibility = 'hidden' }
      if (primaryEdgesGroup) { primaryEdgesGroup.style.opacity = '0'; primaryEdgesGroup.style.visibility = 'hidden' }
      if (leafEdgesGroup) { leafEdgesGroup.style.opacity = '0'; leafEdgesGroup.style.visibility = 'hidden' }
      if (glowEl) { glowEl.setAttribute('opacity', '0'); glowEl.setAttribute('visibility', 'hidden') }
      if (ringEl) { ringEl.setAttribute('opacity', '0'); ringEl.setAttribute('visibility', 'hidden') }
      for (const item of courseItems) { item.el.style.visibility = 'hidden'; item.el.style.opacity = '0' }
      for (const item of moduleItems) { item.el.style.visibility = 'hidden'; item.el.style.opacity = '0' }
      for (const item of pointItems) { item.el.style.visibility = 'hidden'; item.el.style.opacity = '0' }
      for (const item of primaryEdges) { item.el.style.visibility = 'hidden' }

      const totalDuration = 880
      let startTime = null
      let camSettled = false
      let fxStarted = false
      let fxDone = false
      let primaryShown = false
      let primaryOpaque = false
      let hullsShown = false
      let hullsOpaque = false
      let leafEdgesShown = false
      let leafEdgesDone = false
      let crossShown = false
      let crossDone = false

      const tick = now => {
        if (this._cg !== cg) return
        const ts = now ?? Date.now()
        if (startTime === null) {
          startTime = ts - 16
        }
        const elapsed = Math.max(0, ts - startTime)
        const tAll = clamp01(elapsed / totalDuration)

        // 1. Camera expansion (direct SVG viewport transform; zoombar already displays final resting scale)
        if (!camSettled) {
          const camP = clamp01(elapsed / 740)
          const camEase = easeOutQuint(camP)
          const tx = startTx + (fitTx - startTx) * camEase
          const ty = startTy + (fitTy - startTy) * camEase
          const sc = startScale + (fitScale - startScale) * camEase
          cg.tx = tx
          cg.ty = ty
          cg.scale = sc
          cg.viewport.setAttribute('transform', `translate(${tx.toFixed(2)}, ${ty.toFixed(2)}) scale(${sc.toFixed(4)})`)
          if (camP >= 1) camSettled = true
        }

        // 2. Central burst shockwave & glow (pure transform scale on fixed r=100 circles)
        if (!fxDone) {
          const fxP = clamp01(elapsed / 480)
          if (!fxStarted) {
            if (glowEl) glowEl.setAttribute('visibility', 'visible')
            if (ringEl) ringEl.setAttribute('visibility', 'visible')
            fxStarted = true
          }
          if (fxP >= 1) {
            if (glowEl) { glowEl.setAttribute('opacity', '0'); glowEl.setAttribute('visibility', 'hidden') }
            if (ringEl) { ringEl.setAttribute('opacity', '0'); ringEl.setAttribute('visibility', 'hidden') }
            fxDone = true
          } else {
            const fxEase = easeOutQuint(fxP)
            const fade = 1 - fxP
            if (glowEl) {
              const gs = 0.24 + fxEase * 3.1
              glowEl.setAttribute('transform', `translate(${ox.toFixed(1)}, ${oy.toFixed(1)}) scale(${gs.toFixed(3)})`)
              glowEl.setAttribute('opacity', (fade * 0.68).toFixed(3))
            }
            if (ringEl) {
              const rs = 0.18 + fxEase * 5.2
              ringEl.setAttribute('transform', `translate(${ox.toFixed(1)}, ${oy.toFixed(1)}) scale(${rs.toFixed(3)})`)
              ringEl.setAttribute('opacity', (fade * 0.56).toFixed(3))
            }
          }
        }

        // 3. Stage 1 — Course roots explode outward with gentle swirl unwind
        for (let i = 0; i < courseItems.length; i++) {
          const item = courseItems[i]
          if (item.settled) continue
          const local = elapsed - item.delay
          if (local <= 0) continue
          if (!item.shown) {
            item.el.style.visibility = ''
            item.shown = true
          }
          const p = clamp01(local / 440)
          if (p >= 1) {
            item.node.x = item.target.x
            item.node.y = item.target.y
            item.el.setAttribute('transform', `translate(${item.target.x.toFixed(1)}, ${item.target.y.toFixed(1)})`)
            if (!item.opaque) { item.el.style.opacity = ''; item.opaque = true }
            item.settled = true
            continue
          }
          const k = easeOutBack(p, 1.24)
          const swirlAngle = (1 - easeOutQuint(p)) * item.swirl
          const cosA = Math.cos(swirlAngle)
          const sinA = Math.sin(swirlAngle)
          const x = ox + (item.dx * cosA - item.dy * sinA) * k
          const y = oy + (item.dx * sinA + item.dy * cosA) * k
          item.node.x = x
          item.node.y = y
          const s = 0.28 + 0.72 * Math.min(1.05, easeOutBack(p, 1.05))
          item.el.setAttribute('transform', `translate(${x.toFixed(1)}, ${y.toFixed(1)}) scale(${s.toFixed(3)})`)
          if (!item.opaque) {
            const op = p * 3.8
            if (op >= 1) { item.el.style.opacity = ''; item.opaque = true }
            else item.el.style.opacity = op.toFixed(3)
          }
        }

        // 4. Stage 2 — Module orbs bloom out from their live parent course orb
        for (let i = 0; i < moduleItems.length; i++) {
          const item = moduleItems[i]
          if (item.settled) continue
          const local = elapsed - item.delay
          if (local <= 0) continue
          if (!item.shown) {
            item.el.style.visibility = ''
            item.shown = true
          }
          const p = clamp01(local / 380)
          if (p >= 1 && item.parentItem.settled) {
            item.node.x = item.target.x
            item.node.y = item.target.y
            item.el.setAttribute('transform', `translate(${item.target.x.toFixed(1)}, ${item.target.y.toFixed(1)})`)
            if (!item.opaque) { item.el.style.opacity = ''; item.opaque = true }
            item.settled = true
            continue
          }
          const k = p >= 1 ? 1 : easeOutBack(p, 1.36)
          const x = item.parentNode.x + item.relX * k
          const y = item.parentNode.y + item.relY * k
          item.node.x = x
          item.node.y = y
          const s = p >= 1 ? 1 : (0.18 + 0.82 * Math.min(1.06, easeOutBack(p, 1.0)))
          item.el.setAttribute('transform', `translate(${x.toFixed(1)}, ${y.toFixed(1)}) scale(${s.toFixed(3)})`)
          if (!item.opaque) {
            const op = p * 3.0
            if (op >= 1) { item.el.style.opacity = ''; item.opaque = true }
            else item.el.style.opacity = op.toFixed(3)
          }
        }

        // 5. Stage 3 — Leaf knowledge points scatter out from their live parent module orb
        for (let i = 0; i < pointItems.length; i++) {
          const item = pointItems[i]
          if (item.settled) continue
          const local = elapsed - item.delay
          if (local <= 0) continue
          if (!item.shown) {
            item.el.style.visibility = ''
            item.shown = true
          }
          const p = clamp01(local / 350)
          if (p >= 1 && item.parentItem.settled) {
            item.node.x = item.target.x
            item.node.y = item.target.y
            item.el.setAttribute('transform', `translate(${item.target.x.toFixed(1)}, ${item.target.y.toFixed(1)})`)
            if (!item.opaque) { item.el.style.opacity = ''; item.opaque = true }
            item.settled = true
            continue
          }
          const k = p >= 1 ? 1 : easeOutBack(p, 1.26)
          const x = item.parentNode.x + item.relX * k
          const y = item.parentNode.y + item.relY * k
          item.node.x = x
          item.node.y = y
          const s = p >= 1 ? 1 : (0.15 + 0.85 * Math.min(1.08, easeOutBack(p, 0.95)))
          item.el.setAttribute('transform', `translate(${x.toFixed(1)}, ${y.toFixed(1)}) scale(${s.toFixed(3)})`)
          if (!item.opaque) {
            const op = p * 2.8
            if (op >= 1) { item.el.style.opacity = ''; item.opaque = true }
            else item.el.style.opacity = op.toFixed(3)
          }
        }

        // 6. Primary edges (course -> module) stretch cleanly with straight lines, snapping to final curves once settled
        if (elapsed >= 95 && primaryEdgesGroup) {
          if (!primaryShown) {
            primaryEdgesGroup.style.visibility = ''
            primaryShown = true
          }
          if (!primaryOpaque) {
            const ep = clamp01((elapsed - 95) / 240)
            if (ep >= 1) { primaryEdgesGroup.style.opacity = ''; primaryOpaque = true }
            else primaryEdgesGroup.style.opacity = ep.toFixed(3)
          }
          for (let i = 0; i < primaryEdges.length; i++) {
            const item = primaryEdges[i]
            if (item.settled || !item.toItem.shown) continue
            if (!item.shown) {
              item.el.style.visibility = ''
              item.shown = true
            }
            if (item.fromItem.settled && item.toItem.settled) {
              item.el.setAttribute('d', item.finalD)
              item.settled = true
            } else {
              item.el.setAttribute('d', `M ${item.a.x.toFixed(1)} ${item.a.y.toFixed(1)} L ${item.b.x.toFixed(1)} ${item.b.y.toFixed(1)}`)
            }
          }
        }

        // 7. Translucent convex hulls expand smoothly via transform (zero convex hull recomputation)
        if (hullsGroup && elapsed >= 240) {
          if (!hullsShown) {
            hullsGroup.style.visibility = ''
            hullsShown = true
          }
          const hullP = clamp01((elapsed - 240) / 500)
          if (!hullsOpaque) {
            if (hullP >= 1) { hullsGroup.style.opacity = ''; hullsOpaque = true }
            else hullsGroup.style.opacity = easeOutQuint(hullP).toFixed(3)
          }
          const hs = 0.24 + 0.76 * easeOutCubic(hullP)
          for (let i = 0; i < hullItems.length; i++) {
            const item = hullItems[i]
            if (item.settled) continue
            if (hullP >= 1 && item.courseItem.settled) {
              item.el.removeAttribute('transform')
              item.settled = true
            } else {
              const htx = item.courseNode.x - item.targetX * hs
              const hty = item.courseNode.y - item.targetY * hs
              item.el.setAttribute('transform', `translate(${htx.toFixed(1)}, ${hty.toFixed(1)}) scale(${hs.toFixed(3)})`)
            }
          }
        }

        // 8. Leaf edges fade in smoothly at their pre-computed curved geometry as leaves land
        if (leafEdgesGroup && !leafEdgesDone && elapsed >= 560) {
          if (!leafEdgesShown) {
            leafEdgesGroup.style.visibility = ''
            leafEdgesShown = true
          }
          const lp = clamp01((elapsed - 560) / 280)
          if (lp >= 1) {
            leafEdgesGroup.style.opacity = ''
            leafEdgesDone = true
          } else {
            leafEdgesGroup.style.opacity = easeOutCubic(lp).toFixed(3)
          }
        }

        // 9. Cross-course links softly appear once clusters settle
        if (crossGroup && !crossDone && elapsed >= 600) {
          if (!crossShown) {
            crossGroup.style.visibility = ''
            crossShown = true
          }
          const cp = clamp01((elapsed - 600) / 280)
          if (cp >= 1) {
            crossGroup.style.opacity = ''
            crossDone = true
          } else {
            crossGroup.style.opacity = easeOutCubic(cp).toFixed(3)
          }
        }

        if (tAll < 1) {
          cg.burstRafId = root.requestAnimationFrame(tick)
        } else {
          this.cgFinishBurst({ revealLabels: true })
        }
      }

      // Warm-start via double rAF so initial DOM mount & paint finish cleanly before elapsed begins
      cg.burstRafId = root.requestAnimationFrame(() => {
        if (this._cg !== cg) return
        cg.burstRafId = root.requestAnimationFrame(tick)
      })
    }

    cgApplyTransform() {
      const cg = this._cg
      if (!cg) return
      cg.viewport.setAttribute('transform', `translate(${cg.tx.toFixed(2)}, ${cg.ty.toFixed(2)}) scale(${cg.scale.toFixed(4)})`)
      const isFar = cg.scale < 0.62
      if (cg.lastZoomFar !== isFar) {
        cg.wrap.classList.toggle('is-zoom-far', isFar)
        cg.lastZoomFar = isFar
      }
      const isClose = cg.scale >= 0.95
      if (cg.lastZoomClose !== isClose) {
        cg.wrap.classList.toggle('is-zoom-close', isClose)
        cg.lastZoomClose = isClose
      }
      const pct = Math.round(cg.scale * 100)
      if (cg.lastZoomPct !== pct) {
        cg.lastZoomPct = pct
        const range = cg.zoomRange || cg.stage.querySelector('[data-flc-cg-zoom-range]')
        const label = cg.zoomPct || cg.stage.querySelector('[data-flc-cg-zoom-pct]')
        if (range) range.value = String(Math.max(25, Math.min(220, pct)))
        if (label) label.textContent = `${pct}%`
      }
    }

    cgAnimateCamera(targetTx, targetTy, targetScale, animate = true) {
      const cg = this._cg
      if (!cg) return
      if (cg.rafId && typeof root.cancelAnimationFrame === 'function') {
        root.cancelAnimationFrame(cg.rafId)
        cg.rafId = 0
      }
      if (!animate || reducedMotion() || typeof root.requestAnimationFrame !== 'function') {
        cg.tx = targetTx
        cg.ty = targetTy
        cg.scale = targetScale
        this.cgApplyTransform()
        return
      }
      const startTx = cg.tx
      const startTy = cg.ty
      const startScale = cg.scale
      let startTime = null
      const duration = 360
      const step = now => {
        if (this._cg !== cg) return
        const ts = now ?? Date.now()
        if (startTime === null) startTime = ts - 16
        const t = Math.min(1, Math.max(0, (ts - startTime) / duration))
        const ease = 1 - Math.pow(1 - t, 3)
        cg.tx = startTx + (targetTx - startTx) * ease
        cg.ty = startTy + (targetTy - startTy) * ease
        cg.scale = startScale + (targetScale - startScale) * ease
        this.cgApplyTransform()
        if (t < 1) {
          cg.rafId = root.requestAnimationFrame(step)
        } else {
          cg.rafId = 0
        }
      }
      cg.rafId = root.requestAnimationFrame(step)
    }

    cgFitNodes(targetNodes, animate = true, maxScale = 1.15) {
      const cg = this._cg
      if (!cg || !targetNodes.length) return
      const rect = cg.wrap.getBoundingClientRect?.()
      const width = rect?.width > 40 ? rect.width : 1200
      const height = rect?.height > 40 ? rect.height : 740
      const leftInset = width > 780 ? 236 : 24
      const rightInset = 56
      const topInset = 44
      const bottomInset = 68

      let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity
      for (const n of targetNodes) {
        const pad = n.type === 'course' ? 76 : n.type === 'module' ? 56 : 44
        if (n.x - pad < minX) minX = n.x - pad
        if (n.x + pad > maxX) maxX = n.x + pad
        if (n.y - pad < minY) minY = n.y - pad
        if (n.y + pad > maxY) maxY = n.y + pad
      }
      const bw = Math.max(120, maxX - minX)
      const bh = Math.max(120, maxY - minY)
      const availW = Math.max(240, width - leftInset - rightInset)
      const availH = Math.max(240, height - topInset - bottomInset)
      const scale = Math.max(0.28, Math.min(maxScale, Math.min(availW / bw, availH / bh)))
      const cx = (minX + maxX) * 0.5
      const cy = (minY + maxY) * 0.5
      const tx = leftInset + availW * 0.5 - cx * scale
      const ty = topInset + availH * 0.5 - cy * scale
      this.cgAnimateCamera(tx, ty, scale, animate)
    }

    cgFitView(animate = true) {
      const cg = this._cg
      if (!cg) return
      const nodes = this.cgSelectedCourse
        ? cg.model.nodes.filter(n => n.courseId === this.cgSelectedCourse)
        : cg.model.nodes
      this.cgFitNodes(nodes.length ? nodes : cg.model.nodes, animate, this.cgSelectedCourse ? 1.25 : 0.85)
    }

    cgSetZoom(nextScale) {
      const cg = this._cg
      if (!cg) return
      const clamped = Math.max(0.25, Math.min(2.2, nextScale))
      const rect = cg.wrap.getBoundingClientRect?.()
      const width = rect?.width > 40 ? rect.width : 1200
      const height = rect?.height > 40 ? rect.height : 740
      const cx = width * 0.54
      const cy = height * 0.5
      const ratio = clamped / cg.scale
      cg.tx = cx - (cx - cg.tx) * ratio
      cg.ty = cy - (cy - cg.ty) * ratio
      cg.scale = clamped
      this.cgApplyTransform()
    }

    cgStepZoom(delta) {
      const cg = this._cg
      if (!cg) return
      this.cgSetZoom(cg.scale + delta)
    }

    cgToggleCourseFocus(courseId) {
      if (!courseId) return
      this.cgFinishBurst()
      this.cgSelectedNode = null
      this.cgSelectedCourse = this.cgSelectedCourse === courseId ? null : courseId
      this.cgSyncSelectionUI()
      this.cgFitView(true)
    }

    cgSetLayout(layout) {
      const valid = new Set(['cluster', 'radial', 'tree'])
      const next = valid.has(layout) ? layout : 'cluster'
      if (this.cgLayout === next && this._cg) return
      this.cgFinishBurst()
      this.cgLayout = next
      const cg = this._cg
      if (!cg) return
      const targetPositions = this.computeCourseClusterPositions(cg.model, next)
      cg.stage.querySelectorAll('[data-flc-cg-layout]').forEach(btn => {
        const active = btn.dataset.flcCgLayout === next
        btn.classList.toggle('is-active', active)
        btn.setAttribute('aria-checked', String(active))
      })

      if (reducedMotion() || typeof root.requestAnimationFrame !== 'function') {
        cg.model.nodes.forEach(n => {
          const pt = targetPositions.get(n.id)
          if (pt) {
            n.x = pt.x
            n.y = pt.y
          }
        })
        this.cgSyncAllGeometry()
        this.cgFitView(true)
        return
      }

      // Smoothly morph all nodes into the new layout formation (cached refs, zero DOM queries per frame)
      const morphItems = cg.model.nodes.map(n => ({
        node: n,
        el: cg.nodeEls?.get(n.id) || cg.svg.querySelector(`[data-cg-node="${n.id}"]`),
        fx: n.x,
        fy: n.y,
        tx: targetPositions.get(n.id)?.x ?? n.x,
        ty: targetPositions.get(n.id)?.y ?? n.y,
      }))
      const primaryMorphEdges = cg.model.edges
        .filter(edge => edge.kind === 'primary')
        .map(edge => ({
          el: cg.edgeEls?.get(edge.id) || cg.svg.querySelector(`[data-cg-edge="${edge.id}"]`),
          a: cg.model.nodeMap.get(edge.from),
          b: cg.model.nodeMap.get(edge.to),
        }))
        .filter(item => item.el && item.a && item.b)

      cg.burstMode = 'layout'
      cg.burstTargets = targetPositions
      cg.wrap.classList.add('is-bursting')
      if (cg.hullsGroup) { cg.hullsGroup.style.opacity = '0'; cg.hullsGroup.style.visibility = 'hidden' }
      if (cg.leafEdgesGroup) { cg.leafEdgesGroup.style.opacity = '0'; cg.leafEdgesGroup.style.visibility = 'hidden' }
      if (cg.crossGroup) { cg.crossGroup.style.opacity = '0'; cg.crossGroup.style.visibility = 'hidden' }

      let startTime = null
      const duration = 460
      const step = now => {
        if (this._cg !== cg) return
        const ts = now ?? Date.now()
        if (startTime === null) startTime = ts - 16
        const t = Math.min(1, Math.max(0, (ts - startTime) / duration))
        const ease = 1 - Math.pow(1 - t, 3)
        for (let i = 0; i < morphItems.length; i++) {
          const item = morphItems[i]
          const x = item.fx + (item.tx - item.fx) * ease
          const y = item.fy + (item.ty - item.fy) * ease
          item.node.x = x
          item.node.y = y
          if (item.el) item.el.setAttribute('transform', `translate(${x.toFixed(1)}, ${y.toFixed(1)})`)
        }
        for (let i = 0; i < primaryMorphEdges.length; i++) {
          const item = primaryMorphEdges[i]
          item.el.setAttribute('d', `M ${item.a.x.toFixed(1)} ${item.a.y.toFixed(1)} L ${item.b.x.toFixed(1)} ${item.b.y.toFixed(1)}`)
        }
        if (t < 1) {
          cg.burstRafId = root.requestAnimationFrame(step)
        } else {
          this.cgFinishBurst({ revealLabels: true, animateCamera: true })
        }
      }
      cg.burstRafId = root.requestAnimationFrame(step)
    }

    cgSyncNodeGeometry(node) {
      const cg = this._cg
      if (!cg) return
      const layout = this.cgLayout || 'cluster'
      const el = cg.nodeEls?.get(node.id) || cg.svg.querySelector(`[data-cg-node="${node.id}"]`)
      if (el) el.setAttribute('transform', `translate(${node.x.toFixed(1)}, ${node.y.toFixed(1)})`)

      const connectedEdges = cg.edgesByNode?.get(node.id) || cg.model.edges.filter(e => e.from === node.id || e.to === node.id)
      for (const edge of connectedEdges) {
        const a = cg.model.nodeMap.get(edge.from)
        const b = cg.model.nodeMap.get(edge.to)
        const path = cg.edgeEls?.get(edge.id) || cg.svg.querySelector(`[data-cg-edge="${edge.id}"]`)
        if (path && a && b) path.setAttribute('d', this.cgEdgePath(a, b, layout))
      }

      const connectedCross = cg.crossByNode?.get(node.id)
      if (connectedCross) {
        for (const item of connectedCross) {
          item.el.setAttribute('d', this.cgCrossPath(item.a, item.b))
        }
      } else {
        cg.model.crossLinks.forEach(link => {
          if (link.from !== node.id && link.to !== node.id) return
          const a = cg.model.nodeMap.get(link.from)
          const b = cg.model.nodeMap.get(link.to)
          const path = cg.svg.querySelector(`[data-cg-cross-from="${link.from}"][data-cg-cross-to="${link.to}"]`)
          if (path && a && b) path.setAttribute('d', this.cgCrossPath(a, b))
        })
      }

      if (layout !== 'tree') {
        const hullPath = cg.hullEls?.get(node.courseId) || cg.svg.querySelector(`[data-cg-hull="${node.courseId}"]`)
        if (hullPath) {
          const clusterNodes = cg.nodesByCourse?.get(node.courseId) || cg.model.nodes.filter(n => n.courseId === node.courseId)
          hullPath.setAttribute('d', this.buildSmoothHullPath(clusterNodes))
        }
      }
    }

    cgSyncAllGeometry() {
      const cg = this._cg
      if (!cg) return
      const layout = this.cgLayout || 'cluster'
      for (const n of cg.model.nodes) {
        const el = cg.nodeEls?.get(n.id) || cg.svg.querySelector(`[data-cg-node="${n.id}"]`)
        if (el) el.setAttribute('transform', `translate(${n.x.toFixed(1)}, ${n.y.toFixed(1)})`)
      }
      for (const edge of cg.model.edges) {
        const a = cg.model.nodeMap.get(edge.from)
        const b = cg.model.nodeMap.get(edge.to)
        const path = cg.edgeEls?.get(edge.id) || cg.svg.querySelector(`[data-cg-edge="${edge.id}"]`)
        if (path && a && b) path.setAttribute('d', this.cgEdgePath(a, b, layout))
      }
      if (cg.crossEls) {
        for (const item of cg.crossEls) {
          item.el.setAttribute('d', this.cgCrossPath(item.a, item.b))
        }
      } else {
        cg.model.crossLinks.forEach(link => {
          const a = cg.model.nodeMap.get(link.from)
          const b = cg.model.nodeMap.get(link.to)
          const path = cg.svg.querySelector(`[data-cg-cross-from="${link.from}"][data-cg-cross-to="${link.to}"]`)
          if (path && a && b) path.setAttribute('d', this.cgCrossPath(a, b))
        })
      }
      for (const c of cg.model.courses) {
        const hullPath = cg.hullEls?.get(c.id) || cg.svg.querySelector(`[data-cg-hull="${c.id}"]`)
        if (!hullPath) continue
        hullPath.removeAttribute('transform')
        if (layout === 'tree') {
          hullPath.setAttribute('d', '')
        } else {
          const clusterNodes = cg.nodesByCourse?.get(c.id) || cg.model.nodes.filter(n => n.courseId === c.id)
          hullPath.setAttribute('d', this.buildSmoothHullPath(clusterNodes))
        }
      }
    }

    cgApplySearch() {
      const cg = this._cg
      if (!cg) return
      const q = (this.cgSearch || '').toLowerCase()
      const clearBtn = cg.stage.querySelector('[data-flc-cg-search-clear]')
      if (clearBtn) clearBtn.hidden = !q

      let visibleCourses = 0
      cg.model.courses.forEach(course => {
        const courseNodes = cg.model.nodes.filter(n => n.courseId === course.id)
        const matched = !q || courseNodes.some(n => n.name.toLowerCase().includes(q))
        const btn = cg.stage.querySelector(`[data-flc-cg-course="${course.id}"]`)
        const li = btn?.closest('li')
        if (li) li.hidden = !matched
        if (matched) visibleCourses += 1
      })
      const countEl = cg.stage.querySelector('[data-flc-cg-course-count]')
      if (countEl) countEl.textContent = String(visibleCourses)
      this.cgSyncSelectionUI()
    }

    cgFocusSearchMatch() {
      const cg = this._cg
      const q = (this.cgSearch || '').toLowerCase()
      if (!cg || !q) return
      const match = cg.model.nodes.find(n => n.name.toLowerCase().includes(q))
      if (!match) return
      if (match.type === 'course') {
        this.cgSelectedCourse = match.courseId
        this.cgSelectedNode = null
      } else {
        this.cgSelectedCourse = match.courseId
        this.cgSelectedNode = match.id
      }
      this.cgSyncSelectionUI()
      const focusNodes = match.type === 'course'
        ? cg.model.nodes.filter(n => n.courseId === match.courseId)
        : [match, ...(match.parentId && cg.model.nodeMap.get(match.parentId) ? [cg.model.nodeMap.get(match.parentId)] : [])]
      this.cgFitNodes(focusNodes, true, 1.45)
    }

    cgSyncSelectionUI() {
      const cg = this._cg
      if (!cg) return
      const q = (this.cgSearch || '').toLowerCase()
      const focusNodeId = cg.hoveredId || this.cgSelectedNode
      const focusCourseId = this.cgSelectedCourse || (focusNodeId ? cg.model.nodeMap.get(focusNodeId)?.courseId : null)
      const hasSearch = Boolean(q)
      const hasFocus = Boolean(focusCourseId || focusNodeId || hasSearch)

      const highlightedIds = new Set()
      if (hasSearch) {
        cg.model.nodes.forEach(n => {
          if (n.name.toLowerCase().includes(q)) {
            highlightedIds.add(n.id)
            if (n.parentId) highlightedIds.add(n.parentId)
            highlightedIds.add(n.courseId)
          }
        })
      } else if (focusNodeId) {
        const node = cg.model.nodeMap.get(focusNodeId)
        if (node) {
          highlightedIds.add(node.id)
          if (node.type === 'course') {
            cg.model.nodes.forEach(n => { if (n.courseId === node.courseId) highlightedIds.add(n.id) })
          } else if (node.type === 'module') {
            highlightedIds.add(node.courseId)
            cg.model.nodes.forEach(n => { if (n.parentId === node.id) highlightedIds.add(n.id) })
            cg.model.crossLinks.forEach(link => {
              if (link.from === node.id) highlightedIds.add(link.to)
              if (link.to === node.id) highlightedIds.add(link.from)
            })
          } else {
            if (node.parentId) highlightedIds.add(node.parentId)
            highlightedIds.add(node.courseId)
          }
        }
      } else if (focusCourseId) {
        cg.model.nodes.forEach(n => {
          if (n.courseId === focusCourseId) highlightedIds.add(n.id)
        })
      }

      cg.stage.querySelectorAll('[data-flc-cg-course]').forEach(btn => {
        btn.classList.toggle('is-active', btn.dataset.flcCgCourse === this.cgSelectedCourse)
      })

      cg.svg.querySelectorAll('[data-cg-node]').forEach(el => {
        const id = el.dataset.cgNode
        const isMatch = hasSearch && cg.model.nodeMap.get(id)?.name.toLowerCase().includes(q)
        const isLit = !hasFocus || highlightedIds.has(id)
        el.classList.toggle('is-dimmed', hasFocus && !isLit)
        el.classList.toggle('is-highlighted', Boolean(isMatch || id === focusNodeId))
      })

      cg.svg.querySelectorAll('[data-cg-edge]').forEach(el => {
        const isLit = !hasFocus || (highlightedIds.has(el.dataset.cgFrom) && highlightedIds.has(el.dataset.cgTo))
        el.classList.toggle('is-dimmed', hasFocus && !isLit)
        el.classList.toggle('is-highlighted', hasFocus && isLit)
      })

      cg.svg.querySelectorAll('[data-cg-cross-from]').forEach(el => {
        const from = el.dataset.cgCrossFrom
        const to = el.dataset.cgCrossTo
        const c1 = el.dataset.cgCrossC1
        const c2 = el.dataset.cgCrossC2
        const active = (focusNodeId && (from === focusNodeId || to === focusNodeId))
          || (this.cgSelectedCourse && (c1 === this.cgSelectedCourse || c2 === this.cgSelectedCourse))
        el.classList.toggle('is-active', Boolean(active))
        el.classList.toggle('is-dimmed', hasFocus && !active)
      })

      cg.svg.querySelectorAll('[data-cg-hull]').forEach(el => {
        const cid = el.dataset.cgHull
        const isLit = !hasFocus || cid === focusCourseId || (hasSearch && highlightedIds.has(cid))
        el.classList.toggle('is-dimmed', hasFocus && !isLit)
        el.classList.toggle('is-active', Boolean(focusCourseId && cid === focusCourseId))
      })
    }

    renderResourcePanelMarkup(subId) {
      if (subId === 'resource-toolbox') return this.renderToolboxMarkup()
      if (subId === 'resource-agents') return this.renderAgentsMarkup()
      if (subId === 'resource-tasks') return this.renderLearningTasksMarkup()
      if (subId === 'resource-courses') return this.renderCourseResourcesMarkup()
      return this.renderCoursewareMarkup()
    }

    getFilteredCourseResources() {
      const all = this.data.courseResources || []
      const q = (this.courseResQuery || '').toLowerCase()
      return all.filter(item => {
        const matchCat = this.courseResCategory === 'all' || item.category === this.courseResCategory
        const matchAi = !this.courseResAiOnly || Boolean(item.metrics?.aiEnabled)
        const matchText = !q || [
          item.name, item.code, item.category, item.teacher, item.level, item.description,
          ...(item.tags || []), ...(item.modules || []),
        ].some(v => String(v).toLowerCase().includes(q))
        return matchCat && matchAi && matchText
      })
    }

    renderCourseResourcesSidebar(categories, allCourses) {
      return categories.map(cat => {
        const isActive = this.courseResCategory === cat.id
        const count = cat.id === 'all'
          ? allCourses.length
          : allCourses.filter(c => c.category === cat.id).length
        return `
          <button
            type="button"
            class="flc-cr-cat-btn ${isActive ? 'is-active' : ''}"
            role="tab"
            aria-selected="${isActive ? 'true' : 'false'}"
            data-flc-cr-cat="${esc(cat.id)}"
          >
            <span class="flc-cr-cat-dot" aria-hidden="true"></span>
            <span class="flc-cr-cat-copy">
              <strong>${esc(cat.label)}</strong>
              <small>${esc(cat.en)}</small>
            </span>
            <em class="flc-cr-cat-count">${count}</em>
          </button>`
      }).join('')
    }

    renderCourseResourcesTermNav(semesters, filteredCourses) {
      const presentIds = new Set(filteredCourses.map(c => c.semesterId))
      return semesters.map(sem => {
        const count = filteredCourses.filter(c => c.semesterId === sem.id).length
        const enabled = presentIds.has(sem.id)
        return `
          <button
            type="button"
            class="flc-cr-term-chip ${enabled ? '' : 'is-empty'}"
            data-flc-cr-term="${esc(sem.id)}"
            ${enabled ? '' : 'disabled'}
            title="${esc(sem.label)} · ${count} 门课程"
          >
            <span>${esc(sem.code)}</span>
            <em>${count}</em>
          </button>`
      }).join('')
    }

    renderCourseResourcesStageMeta(filteredCourses) {
      const categories = this.data.courseResourceCategories || []
      const activeCat = categories.find(c => c.id === this.courseResCategory) || categories[0]
      const semCount = new Set(filteredCourses.map(c => c.semesterId)).size
      return `
        <div class="flc-cr-meta-title">
          <span class="flc-cr-meta-badge">${esc(activeCat?.en || 'ALL TRACKS')}</span>
          <h2>${esc(activeCat?.label || '全部课程类型')}</h2>
        </div>
        <p class="flc-cr-meta-desc">
          共 <b>${filteredCourses.length}</b> 门课程 · 覆盖 <b>${semCount}</b> 个学期${this.courseResAiOnly ? ' · 已筛选 AI 赋能课程' : ''}${this.courseResQuery ? ` · 关键词“${esc(this.courseResQuery)}”` : ''}
        </p>`
    }

    renderCourseResourcesList(semesters, filteredCourses) {
      if (!filteredCourses.length) {
        return `
          <div class="flc-cr-empty">
            <div class="flc-cr-empty-orb" aria-hidden="true"></div>
            <h3>暂无匹配的课程资源</h3>
            <p>当前筛选条件下未检出对应课程，可切换课程类型或清空检索关键词。</p>
            <button type="button" class="flc-cr-reset-btn" data-flc-cr-clear>重置筛选条件</button>
          </div>`
      }

      const bySem = new Map()
      filteredCourses.forEach(c => {
        if (!bySem.has(c.semesterId)) bySem.set(c.semesterId, [])
        bySem.get(c.semesterId).push(c)
      })

      return semesters
        .filter(sem => bySem.has(sem.id))
        .map(sem => {
          const list = bySem.get(sem.id) || []
          return `
            <section class="flc-cr-sem-group" data-flc-cr-semester="${esc(sem.id)}" aria-label="${esc(sem.label)}">
              <div class="flc-cr-sem-head">
                <div class="flc-cr-sem-title">
                  <span class="flc-cr-sem-diamond" aria-hidden="true"></span>
                  <h3>${esc(sem.label)}</h3>
                  <span class="flc-cr-sem-code">${esc(sem.code)} · ${esc(sem.phase)}</span>
                </div>
                <div class="flc-cr-sem-line" aria-hidden="true"></div>
                <span class="flc-cr-sem-count">${list.length} 门课程</span>
              </div>
              <div class="flc-cr-grid">
                ${list.map(course => this.renderCourseResourceCard(course)).join('')}
              </div>
            </section>`
        }).join('')
    }

    renderCourseResourceCard(course) {
      const m = course.metrics || { videos: 0, slides: 0, labs: 0, aiEnabled: false }
      const accent = course.accent || '#38bdf8'
      return `
        <article
          class="flc-cr-card"
          style="--cr-accent:${esc(accent)}"
          role="button"
          tabindex="0"
          data-flc-cr-open="${esc(course.id)}"
          aria-label="查看${esc(course.name)}课程资源详情"
        >
          <div class="flc-cr-cover">
            <img src="${esc(`${this.assetBase}${course.cover}`)}" alt="${esc(course.name)}封面" loading="lazy">
            <div class="flc-cr-cover-scrim" aria-hidden="true"></div>
            <div class="flc-cr-hud-corners" aria-hidden="true"><i></i><i></i></div>
            <div class="flc-cr-cover-top">
              <span class="flc-cr-code-chip">${esc(course.code)}</span>
              ${m.aiEnabled ? '<span class="flc-cr-ai-chip"><i aria-hidden="true"></i>AI 赋能</span>' : ''}
            </div>
            <div class="flc-cr-cover-bottom">
              <span class="flc-cr-credit-chip">${esc(course.credits)} · ${esc(course.hours)}</span>
              <span class="flc-cr-level-chip">${esc(course.level)}</span>
            </div>
          </div>
          <div class="flc-cr-card-body">
            <div class="flc-cr-card-head">
              <h4>${esc(course.name)}</h4>
            </div>
            <p class="flc-cr-card-desc"><span>简介：</span>${esc(course.description)}</p>
            <div class="flc-cr-tags-row">
              <span class="flc-cr-tags-label">标签：</span>
              <div class="flc-cr-tags">
                ${(course.tags || []).map((tag, idx) => `<span class="flc-cr-tag ${idx === 0 ? 'is-primary' : ''}">${esc(tag)}</span>`).join('')}
              </div>
            </div>
            <div class="flc-cr-card-foot">
              <div class="flc-cr-metrics" aria-label="课程数字资源统计">
                <span>视频 <b>${m.videos}</b></span>
                <span>课件 <b>${m.slides}</b></span>
                <span>实验 <b>${m.labs}</b></span>
              </div>
              <span class="flc-cr-enter">查看资源 <i>→</i></span>
            </div>
          </div>
        </article>`
    }

    renderCourseResourcesMarkup() {
      const categories = this.data.courseResourceCategories || []
      const semesters = this.data.courseResourceSemesters || []
      const allCourses = this.data.courseResources || []
      const filtered = this.getFilteredCourseResources()
      const aiCount = allCourses.filter(c => c.metrics?.aiEnabled).length

      return `
        <div class="flc-cr-shell">
          <header class="flc-cr-head">
            <div class="flc-cr-head-copy">
              <h1 ${this.inlineEditAttrs('subpage:resource-courses:title', '课程资源', { label: '编辑课程资源标题' })}>${esc(this.savedText('subpage:resource-courses:title', '课程资源'))}</h1>
              <p ${this.inlineEditAttrs('subpage:resource-courses:desc', '按培养方案学期进程与课程类型立体编排全周期课程数字资源，一站式串联视频微课、交互课件、实验项目与 AI 助教', { multiline: true, label: '编辑课程资源说明' })}>${esc(this.savedText('subpage:resource-courses:desc', '按培养方案学期进程与课程类型立体编排全周期课程数字资源，一站式串联视频微课、交互课件、实验项目与 AI 助教'))}</p>
            </div>
            <div class="flc-cr-head-stats" aria-label="课程资源总览统计">
              <span><b>${allCourses.length}</b>门课程</span>
              <span><b>${semesters.length}</b>个学期</span>
              <span><b>${aiCount}</b>门 AI 赋能</span>
            </div>
          </header>

          <div class="flc-cr-workspace">
            <aside class="flc-cr-sidebar" aria-label="课程类型与学期导航">
              <div class="flc-cr-sidebar-head">
                <span>课程类型</span>
                <em>${categories.length - 1} 类</em>
              </div>
              <nav class="flc-cr-cat-list" role="tablist" aria-label="课程类型筛选" data-flc-cr-sidebar>
                ${this.renderCourseResourcesSidebar(categories, allCourses)}
              </nav>
              <div class="flc-cr-term-panel">
                <div class="flc-cr-term-head">
                  <span>学期定位</span>
                  <em>TERM JUMP</em>
                </div>
                <div class="flc-cr-term-grid" data-flc-cr-terms>
                  ${this.renderCourseResourcesTermNav(semesters, filtered)}
                </div>
              </div>
            </aside>

            <section class="flc-cr-stage" aria-label="课程资源列表">
              <div class="flc-cr-toolbar">
                <div class="flc-cr-stage-meta" data-flc-cr-meta>
                  ${this.renderCourseResourcesStageMeta(filtered)}
                </div>
                <div class="flc-cr-toolbar-actions">
                  <button
                    type="button"
                    class="flc-cr-ai-toggle ${this.courseResAiOnly ? 'is-active' : ''}"
                    data-flc-cr-ai
                    aria-pressed="${this.courseResAiOnly ? 'true' : 'false'}"
                  >
                    <i aria-hidden="true"></i>仅看 AI 赋能
                  </button>
                  <div class="flc-cr-search">
                    <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>
                    <input type="search" data-flc-cr-search value="${esc(this.courseResQuery)}" placeholder="搜索课程名称、编号、教师…" aria-label="搜索课程资源">
                    <button type="button" class="flc-cr-search-clear" data-flc-cr-clear aria-label="重置筛选" ${(this.courseResQuery || this.courseResCategory !== 'all' || this.courseResAiOnly) ? '' : 'hidden'}>×</button>
                  </div>
                </div>
              </div>
              <div class="flc-cr-stage-body" data-flc-cr-scroll tabindex="0" aria-label="按学期分组的课程卡片">
                ${this.renderCourseResourcesList(semesters, filtered)}
              </div>
            </section>
          </div>
        </div>`
    }

    updateCourseResourcesView(resetScroll = false) {
      const categories = this.data.courseResourceCategories || []
      const semesters = this.data.courseResourceSemesters || []
      const allCourses = this.data.courseResources || []
      const filtered = this.getFilteredCourseResources()

      const sidebar = this.querySelector('[data-flc-cr-sidebar]')
      if (sidebar) sidebar.innerHTML = this.renderCourseResourcesSidebar(categories, allCourses)

      const terms = this.querySelector('[data-flc-cr-terms]')
      if (terms) terms.innerHTML = this.renderCourseResourcesTermNav(semesters, filtered)

      const meta = this.querySelector('[data-flc-cr-meta]')
      if (meta) meta.innerHTML = this.renderCourseResourcesStageMeta(filtered)

      const aiBtn = this.querySelector('[data-flc-cr-ai]')
      if (aiBtn) {
        aiBtn.classList.toggle('is-active', this.courseResAiOnly)
        aiBtn.setAttribute('aria-pressed', this.courseResAiOnly ? 'true' : 'false')
      }

      const clearBtn = this.querySelector('[data-flc-cr-clear]')
      if (clearBtn) {
        clearBtn.hidden = !(this.courseResQuery || this.courseResCategory !== 'all' || this.courseResAiOnly)
      }

      const scroller = this.querySelector('[data-flc-cr-scroll]')
      if (scroller) {
        scroller.innerHTML = this.renderCourseResourcesList(semesters, filtered)
        if (resetScroll) scroller.scrollTop = 0
      }
    }

    openCourseResourceModal(id) {
      const course = (this.data.courseResources || []).find(c => c.id === id)
      if (!course) return
      const sem = (this.data.courseResourceSemesters || []).find(s => s.id === course.semesterId)
      const m = course.metrics || { videos: 0, slides: 0, labs: 0, aiEnabled: false }
      this.openDetailModal(
        course.name,
        `
          <div class="flc-cr-modal-hero" style="--cr-accent:${esc(course.accent || '#38bdf8')}">
            <div class="flc-cr-modal-cover">
              <img src="${esc(`${this.assetBase}${course.cover}`)}" alt="${esc(course.name)}封面">
              <span class="flc-cr-code-chip">${esc(course.code)}</span>
              ${m.aiEnabled ? '<span class="flc-cr-ai-chip"><i aria-hidden="true"></i>AI 赋能</span>' : ''}
            </div>
            <div class="flc-cr-modal-info">
              <div class="flc-modal-meta">
                <span class="flc-badge">${esc(course.category)}</span>
                ${sem ? `<span>${esc(sem.label)}</span>` : ''}
                <span>${esc(course.credits)}</span>
                <span>${esc(course.hours)}</span>
              </div>
              <p class="flc-cr-modal-teacher">主讲团队：${esc(course.teacher)} · ${esc(course.level)}</p>
              <div class="flc-cr-modal-kpis">
                <div><strong>${m.videos}</strong><span>精品微课</span></div>
                <div><strong>${m.slides}</strong><span>交互课件</span></div>
                <div><strong>${m.labs}</strong><span>实验实训</span></div>
              </div>
            </div>
          </div>
          <p class="flc-modal-block"><strong>课程简介：</strong>${esc(course.description)}</p>
          <div class="flc-modal-block">
            <strong>核心教学模块：</strong>
            <ul class="flc-cr-modal-modules">
              ${(course.modules || []).map((mod, idx) => `<li><em>0${idx + 1}</em><span>${esc(mod)}</span></li>`).join('')}
            </ul>
          </div>
          <div class="flc-modal-block">
            <strong>课程标签：</strong>
            <div class="flc-tb-specs">${(course.tags || []).map(t => `<span>${esc(t)}</span>`).join('')}</div>
          </div>
        `
      )
    }

    renderCoursewareMarkup() {
      const items = this.data.interactiveCourseware || []
      const categories = ['全部', ...new Set(items.map(item => item.category))]
      return `
        <div class="flc-page-wrap flc-cw-page">
          <header class="flc-page-head">
            <div>
              <h1 ${this.inlineEditAttrs('subpage:resource-courseware:title', '交互课件', { label: '编辑交互课件标题' })}>${esc(this.savedText('subpage:resource-courseware:title', '交互课件'))}</h1>
              <p ${this.inlineEditAttrs('subpage:resource-courseware:desc', '面向基础数理化精密测量与生物制造核心工艺，打造集原理推导、装置拆解、实时数值仿真、线性拟合与课堂测验于一体的沉浸式交互实验课件', { multiline: true, label: '编辑交互课件说明' })}>${esc(this.savedText('subpage:resource-courseware:desc', '面向基础数理化精密测量与生物制造核心工艺，打造集原理推导、装置拆解、实时数值仿真、线性拟合与课堂测验于一体的沉浸式交互实验课件'))}</p>
            </div>
            <div class="flc-search-box">
              <input type="search" data-flc-cw-search value="${esc(this.coursewareQuery)}" placeholder="搜索实验名称、方程或课程…" aria-label="搜索交互课件">
            </div>
          </header>
          <div class="flc-filter-bar" role="group" aria-label="交互课件学科筛选">
            ${categories.map(cat => `<button type="button" class="flc-filter-chip ${this.coursewareCategory === cat ? 'is-active' : ''}" data-flc-cw-filter="${esc(cat)}">${esc(cat)}</button>`).join('')}
          </div>
          <div class="flc-cw-catalog" data-flc-cw-grid>
            ${this.renderCoursewareList(items)}
          </div>
        </div>`
    }

    renderCoursewareList(items) {
      const q = this.coursewareQuery.toLowerCase()
      const filtered = items.filter(item => {
        const matchCat = this.coursewareCategory === '全部' || item.category === this.coursewareCategory
        const matchText = !q || [
          item.title, item.subtitle, item.titleEn, item.category,
          item.courseBind, item.tagline, item.summary, item.formula, item.engine,
        ].some(v => String(v).toLowerCase().includes(q))
        return matchCat && matchText
      })
      if (!filtered.length) {
        return '<div class="flc-empty-box">暂无匹配的交互课件，请调整筛选条件。</div>'
      }
      const featured = filtered.find(item => item.featured)
      const others = filtered.filter(item => !item.featured)
      return `
        ${featured ? this.renderCoursewareHeroCard(featured) : ''}
        ${others.length ? `
          <div class="flc-cw-section-head">
            <div>
              <h2>拓展交互实验矩阵</h2>
            </div>
            <p>延续同一套沉浸式仿真与数据反演教学范式，覆盖光学精密测量、酶动力学、发酵放大与高效液相色谱分析</p>
          </div>
          <div class="flc-cw-grid">
            ${others.map(item => this.renderCoursewareCard(item)).join('')}
          </div>` : ''}
      `
    }

    renderCoursewareHeroCard(item) {
      return `
        <article class="flc-cw-hero" style="--cw-accent:${esc(item.accent)};--cw-accent-2:${esc(item.accentSecondary)}">
          <div class="flc-cw-hero-body">
            <div class="flc-cw-hero-top">
              <span class="flc-cw-pill-featured">重点推荐交互课件</span>
              <span class="flc-cw-code">${esc(item.code)}</span>
              <span class="flc-cw-brand">${esc(item.labBrand)}</span>
            </div>
            <div class="flc-cw-hero-titles">
              <h2>${esc(item.title)}<span>${esc(item.subtitle)}</span></h2>
              <div class="flc-cw-en">${esc(item.titleEn)}</div>
            </div>
            <p class="flc-cw-tagline">${esc(item.tagline)}</p>
            <p class="flc-cw-summary">${esc(item.summary)}</p>
            <div class="flc-cw-formula-bar">
              <span>核心模型</span>
              <code>${esc(item.formula)}</code>
              <em>${esc(item.engine)}</em>
            </div>
            <div class="flc-cw-stats">
              ${(item.stats || []).map(st => `
                <div class="flc-cw-stat">
                  <strong>${esc(st.value)}<small>${esc(st.unit)}</small></strong>
                  <span>${esc(st.label)}</span>
                </div>`).join('')}
            </div>
            <div class="flc-cw-chapters" aria-label="教学章节概览">
              ${(item.chapters || []).slice(0, 7).map(ch => `<span>${esc(ch)}</span>`).join('')}
              ${item.chapters?.length > 7 ? `<span class="is-more">+${item.chapters.length - 7} 章节</span>` : ''}
            </div>
            <footer class="flc-cw-hero-foot">
              <button type="button" class="flc-btn-primary" data-flc-cw-open="${esc(item.id)}">查看课件详情与 12 章大纲</button>
              <span class="flc-cw-bind">适配课程：${esc(item.courseBind)}</span>
            </footer>
          </div>
          <div class="flc-cw-hero-stage" role="button" tabindex="0" data-flc-cw-open="${esc(item.id)}" aria-label="查看${esc(item.title)}交互课件详情">
            ${this.renderCoursewareVisual(item, true)}
          </div>
        </article>`
    }

    renderCoursewareCard(item) {
      return `
        <article class="flc-cw-card" style="--cw-accent:${esc(item.accent)};--cw-accent-2:${esc(item.accentSecondary)}">
          <div class="flc-cw-card-stage" role="button" tabindex="0" data-flc-cw-open="${esc(item.id)}" aria-label="查看${esc(item.title)}交互课件详情">
            ${this.renderCoursewareVisual(item, false)}
          </div>
          <div class="flc-cw-card-body">
            <div class="flc-cw-card-meta">
              <span class="flc-badge">${esc(item.category)}</span>
              <span class="flc-cw-code">${esc(item.code)}</span>
            </div>
            <h3>${esc(item.title)}<small>${esc(item.subtitle)}</small></h3>
            <p class="flc-cw-card-tagline">${esc(item.tagline)}</p>
            <div class="flc-cw-formula-inline">
              <code>${esc(item.formula)}</code>
            </div>
            <div class="flc-cw-mini-stats">
              ${(item.stats || []).map(st => `
                <div><strong>${esc(st.value)} ${esc(st.unit)}</strong><span>${esc(st.label)}</span></div>`).join('')}
            </div>
            <footer class="flc-cw-card-foot">
              <span class="flc-cw-bind">${esc(item.courseBind)}</span>
              <button type="button" class="flc-cw-more-btn" data-flc-cw-open="${esc(item.id)}">查看实验大纲 →</button>
            </footer>
          </div>
        </article>`
    }

    renderCoursewareVisual(item, isHero) {
      const hudHtml = `
        <div class="flc-cw-hud">
          <div class="flc-cw-hud-live"><i></i>LIVE SIMULATION</div>
          ${(item.hud || []).map(row => `<div class="flc-cw-hud-row"><span>${esc(row.k)}</span><b>${esc(row.v)}</b></div>`).join('')}
        </div>`
      const badgeHtml = `<div class="flc-cw-stage-tag">${esc(item.labBrand)}</div>`

      if (item.visualType === 'pendulum') {
        return `
          ${badgeHtml}
          ${hudHtml}
          <svg class="flc-cw-svg" viewBox="0 0 540 380" role="img" aria-label="摆律天衡单摆光门实验装置示意">
            <defs>
              <radialGradient id="flcPendGlow" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stop-color="#5fe6ff" stop-opacity="0.45"/>
                <stop offset="100%" stop-color="#5fe6ff" stop-opacity="0"/>
              </radialGradient>
              <radialGradient id="flcBobGrad" cx="35%" cy="30%" r="75%">
                <stop offset="0%" stop-color="#ffffff"/>
                <stop offset="28%" stop-color="#c8f7ff"/>
                <stop offset="65%" stop-color="#38bdf8"/>
                <stop offset="100%" stop-color="#0c4d6b"/>
              </radialGradient>
              <linearGradient id="flcMetal" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stop-color="#2e546d"/>
                <stop offset="100%" stop-color="#0b1f31"/>
              </linearGradient>
            </defs>
            <g opacity="0.22" stroke="#5fe6ff" stroke-width="0.6">
              <path d="M40 70H500M40 140H500M40 210H500M40 280H500M110 30V350M210 30V350M310 30V350M410 30V350"/>
            </g>
            <!-- Rig base & column -->
            <rect x="82" y="330" width="320" height="16" rx="5" fill="url(#flcMetal)" stroke="#4c829b" stroke-opacity="0.65"/>
            <rect x="114" y="62" width="18" height="270" rx="4" fill="url(#flcMetal)" stroke="#4c829b" stroke-opacity="0.55"/>
            <rect x="122" y="54" width="178" height="14" rx="5" fill="url(#flcMetal)" stroke="#5fe6ff" stroke-opacity="0.45"/>
            <circle cx="290" cy="68" r="8" fill="#081523" stroke="#5fe6ff" stroke-width="1.5"/>
            <circle cx="290" cy="68" r="2.8" fill="#c4f6ff"/>
            <!-- Protractor & equilibrium -->
            <path d="M180 68 A110 110 0 0 0 400 68" fill="none" stroke="#5fe6ff" stroke-opacity="0.28" stroke-width="1.2"/>
            <path d="M210 68 A80 80 0 0 0 370 68" fill="none" stroke="#5fe6ff" stroke-opacity="0.14" stroke-dasharray="3 5"/>
            <line x1="290" y1="68" x2="290" y2="296" stroke="#5fe6ff" stroke-opacity="0.24" stroke-dasharray="4 6"/>
            <!-- Swing arc trajectory -->
            <path d="M215 246 A194 194 0 0 0 365 246" fill="none" stroke="#5fe6ff" stroke-opacity="0.4" stroke-width="1.6" stroke-dasharray="5 5"/>
            <!-- Ghost equilibrium bob -->
            <circle cx="290" cy="262" r="14" fill="none" stroke="#a184ff" stroke-opacity="0.35" stroke-dasharray="3 3"/>
            <!-- Active swinging pendulum -->
            <g class="flc-cw-pendulum-arm">
              <line x1="290" y1="68" x2="352" y2="251" stroke="#b9f0ff" stroke-width="1.8"/>
              <circle cx="352" cy="251" r="40" fill="url(#flcPendGlow)"/>
              <circle cx="352" cy="251" r="16" fill="url(#flcBobGrad)" stroke="#d8f9ff" stroke-width="1.2"/>
              <line x1="352" y1="251" x2="352" y2="302" stroke="#ffc46b" stroke-width="1.5" stroke-dasharray="3 2"/>
              <line x1="352" y1="251" x2="316" y2="262" stroke="#5fe6ff" stroke-width="1.8"/>
              <text x="360" y="294" fill="#ffc46b" font-size="10" font-family="monospace">mg</text>
              <text x="310" y="278" fill="#5fe6ff" font-size="10" font-family="monospace">Ft</text>
            </g>
            <!-- Photogate -->
            <path d="M262 316V248h8v68M318 316V248h-8v68" fill="none" stroke="#4f88a3" stroke-width="5" stroke-linejoin="round"/>
            <line x1="270" y1="262" x2="310" y2="262" stroke="#ff7094" stroke-width="2.2"/>
            <line x1="270" y1="262" x2="310" y2="262" stroke="#ff7094" stroke-width="7" stroke-opacity="0.22"/>
            <rect x="262" y="314" width="56" height="16" rx="3" fill="#071522" stroke="#3b6e86"/>
            <text x="290" y="325" text-anchor="middle" fill="#5fe6ff" font-size="7.5" font-family="monospace">PHOTOGATE</text>
            <!-- Mini T2-L regression preview -->
            <g transform="translate(396,232)">
              <rect x="0" y="0" width="118" height="84" rx="8" fill="rgba(5,16,30,0.82)" stroke="rgba(95,230,255,0.28)"/>
              <text x="10" y="16" fill="#9bc3db" font-size="8.5" font-family="monospace">T² – L FIT · R²=0.9998</text>
              <line x1="14" y1="70" x2="106" y2="70" stroke="#4a6f86" stroke-width="1"/>
              <line x1="14" y1="70" x2="14" y2="24" stroke="#4a6f86" stroke-width="1"/>
              <line x1="18" y1="64" x2="100" y2="29" stroke="#5fe6ff" stroke-width="1.6"/>
              <circle cx="28" cy="60" r="2.6" fill="#ffc46b"/>
              <circle cx="48" cy="51" r="2.6" fill="#ffc46b"/>
              <circle cx="68" cy="43" r="2.6" fill="#ffc46b"/>
              <circle cx="88" cy="34" r="2.6" fill="#ffc46b"/>
            </g>
          </svg>
          ${isHero ? '<div class="flc-cw-stage-caption">单摆光门计时 · 恢复力矢量 · T²–L 线性拟合</div>' : ''}`
      }

      if (item.visualType === 'enzyme') {
        return `
          ${badgeHtml}
          ${hudHtml}
          <svg class="flc-cw-svg" viewBox="0 0 460 220" role="img" aria-label="米氏方程酶动力学曲线示意">
            <g opacity="0.2" stroke="#34d399" stroke-width="0.6">
              <path d="M40 40H420M40 90H420M40 140H420M40 185H420M110 25V195M200 25V195M290 25V195M380 25V195"/>
            </g>
            <line x1="48" y1="184" x2="418" y2="184" stroke="#648ba3" stroke-width="1.4"/>
            <line x1="48" y1="184" x2="48" y2="26" stroke="#648ba3" stroke-width="1.4"/>
            <line x1="48" y1="44" x2="410" y2="44" stroke="#34d399" stroke-opacity="0.45" stroke-dasharray="4 4"/>
            <text x="56" y="38" fill="#34d399" font-size="10" font-family="monospace">Vmax</text>
            <!-- Michaelis-Menten curve -->
            <path d="M48 184 Q95 72 210 54 T410 47" fill="none" stroke="#34d399" stroke-width="2.6"/>
            <!-- Competitive inhibition curve -->
            <path d="M48 184 Q140 108 260 68 T410 52" fill="none" stroke="#38bdf8" stroke-width="2" stroke-dasharray="6 4"/>
            <!-- Km marker -->
            <line x1="48" y1="114" x2="112" y2="114" stroke="#fbbf24" stroke-dasharray="3 3"/>
            <line x1="112" y1="114" x2="112" y2="184" stroke="#fbbf24" stroke-dasharray="3 3"/>
            <circle cx="112" cy="114" r="4.5" fill="#fbbf24"/>
            <text x="118" y="176" fill="#fbbf24" font-size="10" font-family="monospace">Km</text>
            <text x="355" y="199" fill="#9bc3db" font-size="10" font-family="monospace">[S] / mM</text>
          </svg>`
      }

      if (item.visualType === 'bioreactor') {
        return `
          ${badgeHtml}
          ${hudHtml}
          <svg class="flc-cw-svg" viewBox="0 0 460 220" role="img" aria-label="搅拌式生物反应器溶氧传质示意">
            <defs>
              <linearGradient id="flcBroth" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stop-color="#38bdf8" stop-opacity="0.34"/>
                <stop offset="100%" stop-color="#1e3a8a" stop-opacity="0.58"/>
              </linearGradient>
            </defs>
            <!-- Tank shell -->
            <rect x="86" y="28" width="128" height="164" rx="22" fill="rgba(7,20,38,0.85)" stroke="#5fe6ff" stroke-opacity="0.5" stroke-width="1.6"/>
            <rect x="92" y="72" width="116" height="114" rx="16" fill="url(#flcBroth)"/>
            <!-- Shaft & impellers -->
            <line x1="150" y1="18" x2="150" y2="168" stroke="#c4f6ff" stroke-width="2.4"/>
            <rect x="118" y="106" width="64" height="8" rx="3" fill="#5fe6ff" fill-opacity="0.85"/>
            <rect x="118" y="144" width="64" height="8" rx="3" fill="#818cf8" fill-opacity="0.9"/>
            <!-- Bubbles -->
            <g fill="#c4f6ff" fill-opacity="0.72">
              <circle cx="122" cy="166" r="3"/><circle cx="176" cy="160" r="2.5"/><circle cx="136" cy="130" r="2.8"/>
              <circle cx="168" cy="122" r="3.2"/><circle cx="128" cy="92" r="2.4"/><circle cx="172" cy="86" r="2.6"/>
            </g>
            <!-- Telemetry curves -->
            <g transform="translate(242,40)">
              <rect x="0" y="0" width="186" height="138" rx="10" fill="rgba(6,17,32,0.8)" stroke="rgba(129,140,248,0.34)"/>
              <text x="12" y="20" fill="#9bc3db" font-size="9" font-family="monospace">DO / BIOMASS / FEED</text>
              <path d="M14 114 Q64 110 104 72 T172 34" fill="none" stroke="#34d399" stroke-width="2"/>
              <path d="M14 50 Q58 60 92 86 T172 78" fill="none" stroke="#38bdf8" stroke-width="2"/>
              <path d="M14 118 L70 112 L116 96 L172 62" fill="none" stroke="#fbbf24" stroke-width="1.6" stroke-dasharray="4 3"/>
              <text x="12" y="128" fill="#34d399" font-size="8" font-family="monospace">OD600</text>
              <text x="64" y="128" fill="#38bdf8" font-size="8" font-family="monospace">DO%</text>
              <text x="110" y="128" fill="#fbbf24" font-size="8" font-family="monospace">FEED</text>
            </g>
          </svg>`
      }

      if (item.visualType === 'optics') {
        return `
          ${badgeHtml}
          ${hudHtml}
          <svg class="flc-cw-svg" viewBox="0 0 460 220" role="img" aria-label="迈克尔逊干涉仪光路与条纹示意">
            <!-- Optical bench lines -->
            <line x1="44" y1="112" x2="236" y2="112" stroke="#ff7094" stroke-width="2.4"/>
            <line x1="146" y1="36" x2="146" y2="188" stroke="#f472b6" stroke-width="2" stroke-opacity="0.88"/>
            <!-- Beam splitter -->
            <line x1="126" y1="132" x2="166" y2="92" stroke="#c4f6ff" stroke-width="3"/>
            <!-- Mirrors M1 & M2 -->
            <rect x="122" y="28" width="48" height="8" rx="2" fill="#a78bfa"/>
            <rect x="234" y="88" width="8" height="48" rx="2" fill="#a78bfa"/>
            <text x="176" y="36" fill="#c4b5fd" font-size="9" font-family="monospace">M1</text>
            <text x="247" y="116" fill="#c4b5fd" font-size="9" font-family="monospace">M2 (Δd)</text>
            <!-- Concentric interference rings -->
            <g transform="translate(348,112)">
              <circle r="66" fill="rgba(244,114,182,0.08)" stroke="#f472b6" stroke-width="2" stroke-opacity="0.45"/>
              <circle r="52" fill="none" stroke="#f472b6" stroke-width="3" stroke-opacity="0.72"/>
              <circle r="38" fill="none" stroke="#f472b6" stroke-width="3.5" stroke-opacity="0.88"/>
              <circle r="24" fill="none" stroke="#fda4af" stroke-width="4"/>
              <circle r="11" fill="#ff7094" fill-opacity="0.9"/>
            </g>
          </svg>`
      }

      return `
        ${badgeHtml}
        ${hudHtml}
        <svg class="flc-cw-svg" viewBox="0 0 460 220" role="img" aria-label="高效液相色谱分离谱图示意">
          <g opacity="0.18" stroke="#fbbf24" stroke-width="0.6">
            <path d="M40 45H420M40 95H420M40 145H420M40 182H420"/>
          </g>
          <line x1="42" y1="182" x2="420" y2="182" stroke="#648ba3" stroke-width="1.4"/>
          <line x1="42" y1="182" x2="42" y2="26" stroke="#648ba3" stroke-width="1.4"/>
          <!-- Gradient line -->
          <path d="M42 162 L130 162 L355 56 L416 56" fill="none" stroke="#38bdf8" stroke-width="1.4" stroke-dasharray="5 4"/>
          <!-- Chromatogram peaks -->
          <path d="M42 180 L96 180 C106 180 112 118 120 118 C128 118 134 180 146 180 L182 180 C196 180 202 48 214 48 C226 48 232 180 246 180 L276 180 C288 180 294 82 306 82 C318 82 324 180 338 180 L358 180 C366 180 372 132 380 132 C388 132 394 180 416 180" fill="none" stroke="#fbbf24" stroke-width="2.5"/>
          <text x="206" y="40" fill="#fbbf24" font-size="9.5" font-family="monospace">tR1</text>
          <text x="298" y="74" fill="#fbbf24" font-size="9.5" font-family="monospace">tR2</text>
          <line x1="214" y1="54" x2="306" y2="54" stroke="#5fe6ff" stroke-width="1.2"/>
          <text x="242" y="49" fill="#5fe6ff" font-size="9" font-family="monospace">Rs=2.18</text>
        </svg>`
    }

    updateCoursewareGrid() {
      this.querySelectorAll('[data-flc-cw-filter]').forEach(btn => {
        btn.classList.toggle('is-active', btn.dataset.flcCwFilter === this.coursewareCategory)
      })
      const grid = this.querySelector('[data-flc-cw-grid]')
      if (grid) grid.innerHTML = this.renderCoursewareList(this.data.interactiveCourseware || [])
    }

    getToolboxCatalog() {
      const catalog = this.data.teachingToolboxCatalog
      if (Array.isArray(catalog) && catalog.length) return catalog
      const fallback = this.data.teachingToolbox || []
      return [{
        id: 'tb-course-default',
        name: '生物制造专业课程',
        code: '',
        direction: '专业核心',
        accent: '#6366f1',
        groups: [{ id: 'grp-default', title: '教学工具', desc: '', items: fallback }],
      }]
    }

    getActiveToolboxCourse() {
      const catalog = this.getToolboxCatalog()
      return catalog.find(c => c.id === this.toolboxCourseId) || catalog[0]
    }

    matchesToolboxItem(item, q) {
      if (!q) return true
      return [
        item.title,
        item.subtitle,
        item.category,
        item.badge,
        item.summary,
        item.scene,
        item.groupTitle,
        item.courseName,
        ...(item.specs || []),
        ...(item.prompts || []),
      ].some(v => String(v || '').toLowerCase().includes(q))
    }

    getToolboxTonePalette(tone = 'violet') {
      const map = {
        violet: { primary: '#8b5cf6', light: '#c4b5fd', deep: '#5b21b6', glow: '#a78bfa' },
        indigo: { primary: '#6366f1', light: '#a5b4fc', deep: '#3730a3', glow: '#818cf8' },
        blue: { primary: '#3b82f6', light: '#93c5fd', deep: '#1d4ed8', glow: '#60a5fa' },
        cyan: { primary: '#06b6d4', light: '#67e8f9', deep: '#0e7490', glow: '#22d3ee' },
        teal: { primary: '#14b8a6', light: '#5eead4', deep: '#0f766e', glow: '#2dd4bf' },
        emerald: { primary: '#10b981', light: '#6ee7b7', deep: '#047857', glow: '#34d399' },
        amber: { primary: '#f59e0b', light: '#fcd34d', deep: '#b45309', glow: '#fbbf24' },
      }
      return map[tone] || map.violet
    }

    renderToolboxCoverSvg(icon = 'toolbox', tone = 'violet', uid = 'tb') {
      const pal = this.getToolboxTonePalette(tone)
      const id = String(uid).replace(/[^a-zA-Z0-9_-]/g, '')
      const defs = `
        <defs>
          <linearGradient id="tbg-${id}-a" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="${pal.light}" stop-opacity="0.96"/>
            <stop offset="55%" stop-color="${pal.primary}" stop-opacity="0.92"/>
            <stop offset="100%" stop-color="${pal.deep}" stop-opacity="0.95"/>
          </linearGradient>
          <linearGradient id="tbg-${id}-b" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stop-color="#ffffff" stop-opacity="0.72"/>
            <stop offset="100%" stop-color="${pal.light}" stop-opacity="0.22"/>
          </linearGradient>
          <radialGradient id="tbg-${id}-sh" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="${pal.deep}" stop-opacity="0.28"/>
            <stop offset="100%" stop-color="${pal.deep}" stop-opacity="0"/>
          </radialGradient>
        </defs>
        <ellipse cx="44" cy="74" rx="26" ry="6" fill="url(#tbg-${id}-sh)"/>`

      const shapes = {
        toolbox: `
          <g transform="translate(0, 1)">
            <path d="M31 24v-4.5c0-2.5 2-4.5 4.5-4.5h17c2.5 0 4.5 2 4.5 4.5V24" fill="none" stroke="url(#tbg-${id}-a)" stroke-width="4.5" stroke-linecap="round"/>
            <path d="M18 30l26-10 26 10v28l-26 11-26-11z" fill="url(#tbg-${id}-a)"/>
            <path d="M18 30l26 10 26-10-26-10z" fill="url(#tbg-${id}-b)"/>
            <path d="M44 40v29l26-11V30z" fill="${pal.deep}" fill-opacity="0.22"/>
            <path d="M18 42l26 10 26-10" fill="none" stroke="#ffffff" stroke-opacity="0.6" stroke-width="1.8"/>
            <rect x="39" y="45" width="10" height="8" rx="2.5" fill="#ffffff" fill-opacity="0.88"/>
          </g>`,
        timer: `
          <g transform="translate(0, 1)">
            <rect x="37" y="12" width="14" height="5" rx="2.5" fill="url(#tbg-${id}-a)"/>
            <rect x="42" y="16" width="4" height="5" fill="${pal.primary}"/>
            <path d="M62 22l5 4-3 3.5-5-4z" fill="url(#tbg-${id}-a)"/>
            <circle cx="44" cy="46" r="24" fill="url(#tbg-${id}-a)"/>
            <circle cx="44" cy="46" r="18.5" fill="#ffffff" fill-opacity="0.88"/>
            <circle cx="44" cy="46" r="18.5" fill="url(#tbg-${id}-b)" fill-opacity="0.35"/>
            <path d="M44 33v13l9 5.5" fill="none" stroke="${pal.deep}" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>
            <circle cx="44" cy="46" r="2.8" fill="${pal.primary}"/>
            <circle cx="44" cy="30.5" r="1.4" fill="${pal.primary}" opacity="0.65"/>
            <circle cx="59.5" cy="46" r="1.4" fill="${pal.primary}" opacity="0.65"/>
            <circle cx="44" cy="61.5" r="1.4" fill="${pal.primary}" opacity="0.65"/>
            <circle cx="28.5" cy="46" r="1.4" fill="${pal.primary}" opacity="0.65"/>
          </g>`,
        dna: `
          <g>
            <rect x="20" y="15" width="48" height="54" rx="16" fill="url(#tbg-${id}-a)" fill-opacity="0.22"/>
            <path d="M29 21c15 7 15 17 0 24s-15 17 0 24" fill="none" stroke="url(#tbg-${id}-a)" stroke-width="4.4" stroke-linecap="round"/>
            <path d="M59 21c-15 7-15 17 0 24s15 17 0 24" fill="none" stroke="${pal.light}" stroke-width="4.4" stroke-linecap="round"/>
            <path d="M33 26h22M37 33h14M37 57h14M33 64h22" stroke="#ffffff" stroke-opacity="0.85" stroke-width="2.4" stroke-linecap="round"/>
            <circle cx="44" cy="45" r="4.5" fill="#ffffff" fill-opacity="0.92"/>
            <circle cx="44" cy="45" r="2.2" fill="${pal.primary}"/>
          </g>`,
        flask: `
          <g>
            <rect x="35" y="14" width="18" height="5" rx="2.5" fill="url(#tbg-${id}-a)"/>
            <path d="M38 19v14L22 60c-1.8 3.2.5 7 4.2 7h35.6c3.7 0 6-3.8 4.2-7L50 33V19z" fill="url(#tbg-${id}-a)" fill-opacity="0.32" stroke="url(#tbg-${id}-a)" stroke-width="2.6" stroke-linejoin="round"/>
            <path d="M27.5 51h33l5.2 9.4c1.2 2.2-.4 4.8-2.9 4.8H25.2c-2.5 0-4.1-2.6-2.9-4.8z" fill="url(#tbg-${id}-a)"/>
            <path d="M31 46c4-3 9 3 13 0s9 3 13 0" fill="none" stroke="#ffffff" stroke-opacity="0.78" stroke-width="2.2" stroke-linecap="round"/>
            <circle cx="38" cy="57" r="2.4" fill="#ffffff" fill-opacity="0.85"/>
            <circle cx="49" cy="59" r="3" fill="#ffffff" fill-opacity="0.72"/>
            <circle cx="45" cy="41" r="2" fill="${pal.primary}" fill-opacity="0.85"/>
          </g>`,
        microscope: `
          <g>
            <rect x="24" y="61" width="40" height="6" rx="3" fill="url(#tbg-${id}-a)"/>
            <path d="M51 58c10-4 13-17 5-27" fill="none" stroke="url(#tbg-${id}-a)" stroke-width="5" stroke-linecap="round"/>
            <g transform="rotate(-24 41 34)">
              <rect x="35" y="16" width="12" height="29" rx="4" fill="url(#tbg-${id}-a)"/>
              <rect x="36.5" y="17.5" width="4.5" height="24" rx="2" fill="url(#tbg-${id}-b)"/>
              <rect x="33" y="13" width="16" height="5" rx="2.5" fill="${pal.deep}" fill-opacity="0.75"/>
            </g>
            <rect x="27" y="49" width="24" height="4.5" rx="2.2" fill="${pal.light}"/>
            <circle cx="54" cy="36" r="5" fill="#ffffff" fill-opacity="0.92" stroke="${pal.primary}" stroke-width="2.5"/>
          </g>`,
        wave: `
          <g>
            <rect x="16" y="18" width="56" height="48" rx="13" fill="url(#tbg-${id}-a)" fill-opacity="0.22" stroke="url(#tbg-${id}-a)" stroke-width="2.2"/>
            <path d="M22 54h44" stroke="${pal.primary}" stroke-opacity="0.35" stroke-width="1.6" stroke-linecap="round"/>
            <path d="M22 43h44M22 32h44" stroke="${pal.primary}" stroke-opacity="0.18" stroke-width="1.2" stroke-dasharray="3 3"/>
            <path d="M22 54c4 0 5-14 8-14s4 14 7 14 5-26 9-26 5 26 8 26 4-10 7-10 3 10 5 10" fill="none" stroke="url(#tbg-${id}-a)" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/>
            <circle cx="46" cy="28" r="3.6" fill="#ffffff" stroke="${pal.primary}" stroke-width="2.2"/>
          </g>`,
        shield: `
          <g>
            <path d="M44 14l23 8.5v17.8c0 14.5-9.8 23.8-23 28.7-13.2-4.9-23-14.2-23-28.7V22.5z" fill="url(#tbg-${id}-a)"/>
            <path d="M44 17.5l19 7v15.4c0 12.1-8 20.1-19 24.4z" fill="url(#tbg-${id}-b)" fill-opacity="0.52"/>
            <path d="M34 42.5l6.8 6.8L55 35" fill="none" stroke="#ffffff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
          </g>`,
        spark: `
          <g>
            <path d="M44 14l6.8 19.2L70 40 50.8 46.8 44 66l-6.8-19.2L18 40l19.2-6.8z" fill="url(#tbg-${id}-a)"/>
            <path d="M44 14l6.8 19.2L70 40 44 40z" fill="url(#tbg-${id}-b)" fill-opacity="0.72"/>
            <circle cx="44" cy="40" r="5" fill="#ffffff" fill-opacity="0.92"/>
            <path d="M64 17l2 5.2 5.2 2-5.2 2-2 5.2-2-5.2-5.2-2 5.2-2z" fill="${pal.light}"/>
            <circle cx="23" cy="23" r="2.8" fill="${pal.light}"/>
          </g>`,
        rubric: `
          <g>
            <rect x="21" y="15" width="46" height="54" rx="12" fill="url(#tbg-${id}-a)" fill-opacity="0.24" stroke="url(#tbg-${id}-a)" stroke-width="2.2"/>
            <rect x="28" y="25" width="22" height="5" rx="2.5" fill="url(#tbg-${id}-a)"/>
            <rect x="28" y="36" width="32" height="5" rx="2.5" fill="${pal.primary}" fill-opacity="0.55"/>
            <rect x="28" y="47" width="18" height="5" rx="2.5" fill="${pal.primary}" fill-opacity="0.45"/>
            <circle cx="56" cy="54" r="11" fill="url(#tbg-${id}-a)"/>
            <path d="M51.5 54l3 3 6-6" fill="none" stroke="#ffffff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>
          </g>`,
        calc: `
          <g>
            <rect x="22" y="14" width="44" height="56" rx="12" fill="url(#tbg-${id}-a)"/>
            <rect x="28" y="21" width="32" height="12" rx="4.5" fill="#ffffff" fill-opacity="0.88"/>
            <rect x="33" y="25.5" width="16" height="3" rx="1.5" fill="${pal.primary}" fill-opacity="0.7"/>
            <rect x="28" y="38" width="8.5" height="7" rx="2.5" fill="#ffffff" fill-opacity="0.72"/>
            <rect x="39.8" y="38" width="8.5" height="7" rx="2.5" fill="#ffffff" fill-opacity="0.72"/>
            <rect x="51.5" y="38" width="8.5" height="7" rx="2.5" fill="#ffffff" fill-opacity="0.92"/>
            <rect x="28" y="48" width="8.5" height="7" rx="2.5" fill="#ffffff" fill-opacity="0.72"/>
            <rect x="39.8" y="48" width="8.5" height="7" rx="2.5" fill="#ffffff" fill-opacity="0.72"/>
            <rect x="51.5" y="48" width="8.5" height="16" rx="2.5" fill="#ffffff" fill-opacity="0.92"/>
            <rect x="28" y="58" width="20.3" height="6" rx="2.5" fill="#ffffff" fill-opacity="0.72"/>
          </g>`,
      }

      return `<svg class="flc-tb-cover-svg" viewBox="0 0 88 88" width="76" height="76" aria-hidden="true">${defs}${shapes[icon] || shapes.toolbox}</svg>`
    }

    renderToolboxSidebarItems(catalog, activeCourseId, query = '') {
      const q = (query || '').toLowerCase()
      return catalog.map(course => {
        const total = (course.groups || []).reduce((sum, g) => sum + (g.items?.length || 0), 0)
        const matched = q
          ? (course.groups || []).reduce((sum, g) => sum + (g.items || []).filter(item => this.matchesToolboxItem(item, q)).length, 0)
          : total
        const isActive = course.id === activeCourseId
        const isDimmed = Boolean(q && matched === 0 && !isActive)
        return `
          <button
            type="button"
            role="tab"
            aria-selected="${isActive}"
            class="flc-tb-course-item ${isActive ? 'is-active' : ''} ${isDimmed ? 'is-dimmed' : ''}"
            data-flc-tb-course="${esc(course.id)}"
            title="${esc(course.name)}"
          >
            <span class="flc-tb-course-dot" style="--tb-dot:${esc(course.accent || '#6366f1')}" aria-hidden="true"></span>
            <span class="flc-tb-course-name">${esc(course.name)}</span>
            <span class="flc-tb-course-count ${q && matched > 0 ? 'has-hits' : ''}">${matched}</span>
          </button>`
      }).join('')
    }

    renderToolboxStageMeta(course, query = '') {
      const q = (query || '').toLowerCase()
      const groups = course.groups || []
      const totalItems = groups.reduce((sum, g) => sum + (g.items?.length || 0), 0)
      const matchedItems = q
        ? groups.reduce((sum, g) => sum + (g.items || []).filter(item => this.matchesToolboxItem(item, q)).length, 0)
        : totalItems
      return `
        <span class="flc-tb-course-dot is-lg" style="--tb-dot:${esc(course.accent || '#6366f1')}" aria-hidden="true"></span>
        <div class="flc-tb-stage-titles">
          <strong>${esc(course.name)}</strong>
          <span>${esc(course.direction || '专业课程')}${course.code ? ` · ${esc(course.code)}` : ''} · ${q ? `匹配 ${matchedItems} / ${totalItems} 项工具` : `${groups.length} 个分组 · ${totalItems} 项工具`}</span>
        </div>`
    }

    renderToolboxGroupsMarkup(course, query = '') {
      const q = (query || '').toLowerCase()
      const groups = (course.groups || [])
        .map(group => ({
          ...group,
          filteredItems: (group.items || []).filter(item => this.matchesToolboxItem(item, q)),
        }))
        .filter(group => group.filteredItems.length > 0)

      if (!groups.length) {
        const otherHits = this.getToolboxCatalog()
          .filter(c => c.id !== course.id)
          .map(c => ({
            course: c,
            count: (c.groups || []).reduce((sum, g) => sum + (g.items || []).filter(item => this.matchesToolboxItem(item, q)).length, 0),
          }))
          .filter(entry => entry.count > 0)

        return `
          <div class="flc-tb-empty">
            <p>当前课程下暂无匹配“${esc(query)}”的教学工具或智能体。</p>
            ${otherHits.length ? `
              <div class="flc-tb-empty-jumps">
                <span>其他课程中的匹配项：</span>
                ${otherHits.map(entry => `
                  <button type="button" class="flc-tb-jump-chip" data-flc-tb-course="${esc(entry.course.id)}">
                    ${esc(entry.course.name)}（${entry.count}）
                  </button>`).join('')}
              </div>` : ''}
            <button type="button" class="flc-tb-reset-btn" data-flc-tb-clear>清空搜索条件</button>
          </div>`
      }

      return groups.map(group => `
        <section class="flc-tb-group" aria-label="${esc(group.title)}">
          <header class="flc-tb-group-head">
            <div class="flc-tb-group-title">
              <h2>${esc(group.title)}</h2>
              <span class="flc-tb-group-count">${group.filteredItems.length}</span>
            </div>
            ${group.desc ? `<p>${esc(group.desc)}</p>` : ''}
          </header>
          <div class="flc-tb-grid">
            ${group.filteredItems.map(tool => this.renderToolboxVisualCard(tool)).join('')}
          </div>
        </section>`).join('')
    }

    renderToolboxVisualCard(tool) {
      const pal = this.getToolboxTonePalette(tool.tone)
      return `
        <article
          class="flc-tb-card"
          role="button"
          tabindex="0"
          data-flc-tb-open="${esc(tool.id)}"
          style="--tb-tone:${esc(pal.primary)};--tb-tone-light:${esc(pal.light)};--tb-tone-glow:${esc(pal.glow)}"
          aria-label="查看${esc(tool.title)}详情"
        >
          <div class="flc-tb-cover">
            <span class="flc-tb-cover-tag">${esc(tool.badge || '智能体')}</span>
            ${this.renderToolboxCoverSvg(tool.icon, tool.tone, tool.id)}
          </div>
          <div class="flc-tb-card-body">
            <h3>${esc(tool.title)}</h3>
            ${tool.subtitle ? `<p>${esc(tool.subtitle)}</p>` : ''}
          </div>
        </article>`
    }

    renderToolboxMarkup() {
      const catalog = this.getToolboxCatalog()
      const activeCourse = this.getActiveToolboxCourse()
      this.toolboxCourseId = activeCourse.id
      const totalGroups = catalog.reduce((sum, c) => sum + (c.groups?.length || 0), 0)
      const totalItems = catalog.reduce((sum, c) => sum + (c.groups || []).reduce((s, g) => s + (g.items?.length || 0), 0), 0)

      return `
        <div class="flc-tb-shell">
          <header class="flc-tb-head">
            <div class="flc-tb-head-copy">
              <h1 ${this.inlineEditAttrs('subpage:resource-toolbox:title', '教学百宝箱', { label: '编辑教学百宝箱标题' })}>${esc(this.savedText('subpage:resource-toolbox:title', '教学百宝箱'))}</h1>
              <p ${this.inlineEditAttrs('subpage:resource-toolbox:desc', '按课程与教学场景分类聚合专属智能体与教学微工具，覆盖课堂互动、实验仿真、工艺核算与过程评价', { multiline: true, label: '编辑教学百宝箱说明' })}>${esc(this.savedText('subpage:resource-toolbox:desc', '按课程与教学场景分类聚合专属智能体与教学微工具，覆盖课堂互动、实验仿真、工艺核算与过程评价'))}</p>
            </div>
            <div class="flc-tb-head-stats" aria-label="教学百宝箱统计">
              <span><b>${catalog.length}</b>门课程</span>
              <span><b>${totalGroups}</b>个分组</span>
              <span><b>${totalItems}</b>项工具</span>
            </div>
          </header>

          <div class="flc-tb-workspace">
            <aside class="flc-tb-sidebar" aria-label="课程分类导航">
              <div class="flc-tb-sidebar-head">
                <span>课程分组</span>
                <em>${catalog.length}</em>
              </div>
              <nav class="flc-tb-course-list" role="tablist" aria-label="课程列表" data-flc-tb-sidebar>
                ${this.renderToolboxSidebarItems(catalog, activeCourse.id, this.resourceQuery)}
              </nav>
            </aside>

            <section class="flc-tb-stage" aria-label="课程教学百宝箱内容区">
              <div class="flc-tb-toolbar">
                <div class="flc-tb-stage-meta" data-flc-tb-meta>
                  ${this.renderToolboxStageMeta(activeCourse, this.resourceQuery)}
                </div>
                <div class="flc-tb-search">
                  <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>
                  <input type="search" data-flc-res-search value="${esc(this.resourceQuery)}" placeholder="搜索工具名称" aria-label="搜索工具名称">
                  <button type="button" class="flc-tb-search-clear" data-flc-tb-clear aria-label="清空搜索" ${this.resourceQuery ? '' : 'hidden'}>×</button>
                </div>
              </div>
              <div class="flc-tb-stage-body" data-flc-tb-scroll tabindex="0" aria-label="分组工具卡片列表">
                ${this.renderToolboxGroupsMarkup(activeCourse, this.resourceQuery)}
              </div>
            </section>
          </div>
        </div>`
    }

    updateToolboxView(resetScroll = false) {
      const catalog = this.getToolboxCatalog()
      const activeCourse = this.getActiveToolboxCourse()
      this.toolboxCourseId = activeCourse.id

      const sidebar = this.querySelector('[data-flc-tb-sidebar]')
      if (sidebar) sidebar.innerHTML = this.renderToolboxSidebarItems(catalog, activeCourse.id, this.resourceQuery)

      const meta = this.querySelector('[data-flc-tb-meta]')
      if (meta) meta.innerHTML = this.renderToolboxStageMeta(activeCourse, this.resourceQuery)

      const clearBtn = this.querySelector('[data-flc-tb-clear]')
      if (clearBtn) clearBtn.hidden = !this.resourceQuery

      const body = this.querySelector('[data-flc-tb-scroll]')
      if (body) {
        body.innerHTML = this.renderToolboxGroupsMarkup(activeCourse, this.resourceQuery)
        if (resetScroll) body.scrollTop = 0
      }
    }

    updateResourceGrid() {
      this.updateToolboxView(false)
    }

    renderAgentAvatarSvg(icon = 'spark', variant = 'pro') {
      const uid = `${variant}-${icon}`
      const paths = {
        compass: `<circle cx="24" cy="24" r="14" stroke="url(#g-${uid})" stroke-width="2.2" fill="rgba(99,102,241,0.16)"/><path d="M29.5 18.5L26 26l-7.5 3.5L22 22l7.5-3.5z" fill="url(#g-${uid})"/><circle cx="24" cy="24" r="2.2" fill="#ffffff"/>`,
        flask: `<path d="M19 11h10M21 11v7.5l-6.8 11.2A3 3 0 0 0 16.8 34h14.4a3 3 0 0 0 2.6-4.3L27 18.5V11" stroke="url(#g-${uid})" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" fill="rgba(96,165,250,0.14)"/><path d="M16.5 27.5h15" stroke="#a5f3fc" stroke-width="1.8" stroke-linecap="round"/><circle cx="22" cy="30" r="1.4" fill="#ffffff"/><circle cx="26.5" cy="29.5" r="1.1" fill="#c4b5fd"/>`,
        dna: `<path d="M17 11c0 6 14 6 14 13s-14 7-14 13M31 11c0 6-14 6-14 13s14 7 14 13" stroke="url(#g-${uid})" stroke-width="2.4" stroke-linecap="round" fill="none"/><path d="M19 15h10M20 20h8M20 28h8M19 33h10" stroke="#c7d2fe" stroke-width="1.8" stroke-linecap="round"/>`,
        reactor: `<rect x="15" y="13" width="18" height="22" rx="6" stroke="url(#g-${uid})" stroke-width="2.2" fill="rgba(52,211,153,0.14)"/><path d="M24 9v19M19 23h10M19 28h10" stroke="#a7f3d0" stroke-width="2" stroke-linecap="round"/><circle cx="24" cy="18" r="2" fill="#ffffff"/>`,
        shield: `<path d="M24 10l12 4.5v8.8c0 7.4-5 12.6-12 15.2-7-2.6-12-7.8-12-15.2v-8.8L24 10z" stroke="url(#g-${uid})" stroke-width="2.2" fill="rgba(251,191,36,0.14)"/><path d="M19.5 24l3 3 6.2-6.5" stroke="#fde68a" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`,
        rubric: `<rect x="13" y="11" width="22" height="26" rx="4" stroke="url(#g-${uid})" stroke-width="2.2" fill="rgba(244,114,182,0.14)"/><path d="M18 18h12M18 24h9M18 30h6" stroke="#fbcfe8" stroke-width="2" stroke-linecap="round"/><path d="M29 27l2 2 4-4" stroke="#ffffff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`,
        briefcase: `<rect x="12" y="17" width="24" height="17" rx="4" stroke="url(#g-${uid})" stroke-width="2.2" fill="rgba(96,165,250,0.15)"/><path d="M19 17v-3a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v3M12 24h24" stroke="#bfdbfe" stroke-width="2" stroke-linecap="round"/><rect x="22" y="22.5" width="4" height="3" rx="1" fill="#ffffff"/>`,
        book: `<path d="M13 14.5A3.5 3.5 0 0 1 16.5 11H24v25h-7.5A3.5 3.5 0 0 0 13 39.5v-25zM35 14.5A3.5 3.5 0 0 0 31.5 11H24v25h7.5a3.5 3.5 0 0 1 3.5 3.5v-25z" stroke="url(#g-${uid})" stroke-width="2.1" fill="rgba(129,140,248,0.15)" stroke-linejoin="round"/><path d="M17 18h4M27 18h4M17 23h4M27 23h4" stroke="#e0e7ff" stroke-width="1.8" stroke-linecap="round"/>`,
        trophy: `<path d="M16 12h16v7a8 8 0 0 1-16 0v-7z" stroke="url(#g-${uid})" stroke-width="2.2" fill="rgba(45,212,191,0.16)"/><path d="M16 15h-3a3 3 0 0 0 3 5M32 15h3a3 3 0 0 1-3 5M24 27v6M18 35h12" stroke="#99f6e4" stroke-width="2.1" stroke-linecap="round"/>`,
        spark: `<path d="M24 10l3.2 9.8L37 23l-9.8 3.2L24 36l-3.2-9.8L11 23l9.8-3.2L24 10z" stroke="url(#g-${uid})" stroke-width="2.1" fill="rgba(139,92,246,0.22)" stroke-linejoin="round"/><circle cx="33.5" cy="14.5" r="2" fill="#e0e7ff"/>`,
        chart: `<path d="M13 34h22M16 34V24M22 34V18M28 34V21M34 34V14" stroke="url(#g-${uid})" stroke-width="2.5" stroke-linecap="round"/><path d="M16 20l6-5 6 3 6-6" stroke="#bae6fd" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`,
        network: `<circle cx="24" cy="14" r="3.5" fill="url(#g-${uid})"/><circle cx="15" cy="31" r="3.5" fill="url(#g-${uid})"/><circle cx="33" cy="31" r="3.5" fill="url(#g-${uid})"/><path d="M22.5 17.2L16.5 27.8M25.5 17.2l6 10.6M18.5 31h11" stroke="#c7d2fe" stroke-width="2" stroke-linecap="round"/>`,
        nodes: `<rect x="13" y="13" width="8" height="8" rx="2.5" stroke="url(#g-${uid})" stroke-width="2" fill="rgba(129,140,248,0.2)"/><rect x="27" y="13" width="8" height="8" rx="2.5" stroke="url(#g-${uid})" stroke-width="2" fill="rgba(129,140,248,0.2)"/><rect x="20" y="27" width="8" height="8" rx="2.5" stroke="url(#g-${uid})" stroke-width="2" fill="rgba(129,140,248,0.2)"/><path d="M21 17h6M17 21l5 6M31 21l-5 6" stroke="#c7d2fe" stroke-width="1.8" stroke-linecap="round"/>`,
        wave: `<path d="M11 29h5l3-11 4 16 4-19 3 14h7" stroke="url(#g-${uid})" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" fill="none"/><circle cx="27" cy="15" r="2.2" fill="#ffffff"/>`,
        alert: `<path d="M24 12l13 22H11L24 12z" stroke="url(#g-${uid})" stroke-width="2.2" fill="rgba(52,211,153,0.14)" stroke-linejoin="round"/><path d="M24 20v6" stroke="#ffffff" stroke-width="2.3" stroke-linecap="round"/><circle cx="24" cy="29.8" r="1.4" fill="#ffffff"/>`,
        layers: `<path d="M24 12l13 6.5L24 25 11 18.5 24 12z" stroke="url(#g-${uid})" stroke-width="2.1" fill="rgba(139,92,246,0.22)" stroke-linejoin="round"/><path d="M11 24l13 6.5L37 24M11 29.5L24 36l13-6.5" stroke="#c4b5fd" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`,
        cpu: `<rect x="16" y="16" width="16" height="16" rx="3" stroke="url(#g-${uid})" stroke-width="2.2" fill="rgba(59,130,246,0.18)"/><rect x="21" y="21" width="6" height="6" rx="1.2" fill="#e0f2fe"/><path d="M20 11v5M28 11v5M20 32v5M28 32v5M11 20h5M11 28h5M32 20h5M32 28h5" stroke="#93c5fd" stroke-width="2" stroke-linecap="round"/>`,
        check: `<circle cx="24" cy="24" r="13" stroke="url(#g-${uid})" stroke-width="2.2" fill="rgba(99,102,241,0.18)"/><path d="M18 24.5l4.2 4.2 8.2-8.7" stroke="#ffffff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`,
        leaf: `<path d="M35 13C24 13 15 19 14 33c14-1 21-9 21-20z" stroke="url(#g-${uid})" stroke-width="2.2" fill="rgba(52,211,153,0.18)" stroke-linejoin="round"/><path d="M14 34c4-5 9-10 15-14" stroke="#a7f3d0" stroke-width="2" stroke-linecap="round"/>`,
        blueprint: `<rect x="12" y="13" width="24" height="22" rx="3.5" stroke="url(#g-${uid})" stroke-width="2.2" fill="rgba(139,92,246,0.16)"/><path d="M17 19h14M17 24h8M17 29h10M29 24v6" stroke="#ddd6fe" stroke-width="1.9" stroke-linecap="round"/>`,
        scale: `<path d="M24 12v23M16 35h16M14 17h20" stroke="url(#g-${uid})" stroke-width="2.2" stroke-linecap="round"/><path d="M14 17l-3.5 8h7L14 17zM34 17l-3.5 8h7L34 17z" stroke="#fde68a" stroke-width="1.9" stroke-linejoin="round" fill="rgba(251,191,36,0.16)"/>`,
      }
      return `
        <svg viewBox="0 0 48 48" width="100%" height="100%" aria-hidden="true">
          <defs>
            <linearGradient id="g-${uid}" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stop-color="#c4b5fd"/>
              <stop offset="50%" stop-color="#93c5fd"/>
              <stop offset="100%" stop-color="#7c8cff"/>
            </linearGradient>
          </defs>
          ${paths[icon] || paths.spark}
        </svg>`
    }

    getAgentSwiperMetrics() {
      const agents = this.data.teachingAgents || []
      const pageSize = 4
      const totalPages = Math.max(1, Math.ceil(agents.length / pageSize))
      const page = Math.max(0, Math.min(this.agentSwiperPage || 0, totalPages - 1))
      const startIndex = agents.length <= pageSize
        ? 0
        : Math.min(page * pageSize, agents.length - pageSize)
      return { agents, pageSize, totalPages, page, startIndex }
    }

    setAgentSwiperPage(nextPage) {
      const { totalPages } = this.getAgentSwiperMetrics()
      this.agentSwiperPage = ((nextPage % totalPages) + totalPages) % totalPages
      const { page, startIndex } = this.getAgentSwiperMetrics()
      const track = this.querySelector('[data-flc-ag-track]')
      if (track) track.style.setProperty('--ag-offset', String(startIndex))
      this.querySelectorAll('[data-flc-ag-page]').forEach(btn => {
        const active = Number(btn.dataset.flcAgPage) === page
        btn.classList.toggle('is-active', active)
        btn.setAttribute('aria-current', active ? 'true' : 'false')
      })
    }

    renderAgentsMarkup() {
      const { agents, totalPages, page, startIndex } = this.getAgentSwiperMetrics()
      const courseAgents = this.data.courseAgents || []
      const courseTabs = ['全部', ...new Set(courseAgents.map(a => a.courseName).filter(Boolean))]
      if (!courseTabs.includes(this.agentCourseTab)) this.agentCourseTab = '全部'

      return `
        <div class="flc-ag-page">
          <div class="flc-ag-canvas">
            <section class="flc-ag-section flc-ag-pro-section" aria-label="专业智能体">
              <h2 class="flc-ag-section-title" ${this.inlineEditAttrs('subpage:resource-agents:pro-title', '专业智能体', { label: '编辑专业智能体标题' })}>${esc(this.savedText('subpage:resource-agents:pro-title', '专业智能体'))}</h2>
              <div class="flc-ag-swiper-shell">
                ${totalPages > 1 ? `<button type="button" class="flc-ag-nav-btn is-prev" data-flc-ag-nav="prev" aria-label="上一页专业智能体">‹</button>` : ''}
                <div class="flc-ag-swiper-viewport">
                  <div class="flc-ag-swiper-track" data-flc-ag-track style="--ag-offset:${startIndex}">
                    ${agents.map((agent, idx) => {
                      const type = agent.cardType ?? (idx % 2)
                      const desc = agent.shortDesc || agent.role || agent.summary
                      return `
                        <article class="flc-ag-pro-card is-type-${type}" data-flc-ag-open="${esc(agent.id)}" tabindex="0" role="button" aria-label="${esc(agent.name)}">
                          <div class="flc-ag-pro-bg">
                            <div class="flc-ag-pro-content">
                              <div class="flc-ag-pro-cap" aria-hidden="true"><div class="flc-ag-pro-cap-inner"></div></div>
                              <div class="flc-ag-pro-panel" aria-hidden="true"><div class="flc-ag-pro-panel-inner"></div></div>
                              <div class="flc-ag-pro-triangle" aria-hidden="true"></div>
                              <h3 class="flc-ag-pro-title" title="${esc(agent.name)}">${esc(agent.name)}</h3>
                              <div class="flc-ag-pro-avatar" aria-hidden="true">
                                <div class="flc-ag-pro-avatar-inner">
                                  ${this.renderAgentAvatarSvg(agent.icon || 'spark', `pro-${idx}`)}
                                </div>
                              </div>
                              <div class="flc-ag-pro-bottom">
                                <div class="flc-ag-pro-blur" aria-hidden="true"></div>
                                <p class="flc-ag-pro-desc">${esc(desc)}</p>
                              </div>
                            </div>
                          </div>
                        </article>`
                    }).join('')}
                  </div>
                </div>
                ${totalPages > 1 ? `<button type="button" class="flc-ag-nav-btn is-next" data-flc-ag-nav="next" aria-label="下一页专业智能体">›</button>` : ''}
              </div>
              ${totalPages > 1 ? `
                <div class="flc-ag-pagination" role="tablist" aria-label="专业智能体分页">
                  ${Array.from({ length: totalPages }, (_, i) => `
                    <button type="button" class="flc-ag-pagination-btn ${i === page ? 'is-active' : ''}" data-flc-ag-page="${i}" aria-label="第 ${i + 1} 页" aria-current="${i === page ? 'true' : 'false'}">
                      <span class="flc-ag-pagination-bar"></span>
                    </button>`).join('')}
                </div>` : ''}
            </section>

            <section class="flc-ag-section flc-ag-course-section" aria-label="课程智能体">
              <h2 class="flc-ag-section-title" ${this.inlineEditAttrs('subpage:resource-agents:course-title', '课程智能体', { label: '编辑课程智能体标题' })}>${esc(this.savedText('subpage:resource-agents:course-title', '课程智能体'))}</h2>
              <div class="flc-ag-tabs-wrap">
                <ul class="flc-ag-tabs-list" role="tablist" aria-label="按课程筛选智能体">
                  ${courseTabs.map(tab => `
                    <li role="presentation">
                      <button type="button" role="tab" class="flc-ag-tab-btn ${this.agentCourseTab === tab ? 'is-active' : ''}" data-flc-ag-course-tab="${esc(tab)}" aria-selected="${this.agentCourseTab === tab ? 'true' : 'false'}">
                        ${esc(tab)}
                      </button>
                    </li>`).join('')}
                </ul>
              </div>
              <div class="flc-ag-groups" data-flc-ag-course-groups>
                ${this.renderCourseAgentGroupsMarkup()}
              </div>
            </section>
          </div>
        </div>`
    }

    renderCourseAgentGroupsMarkup() {
      const allCourseAgents = this.data.courseAgents || []
      const activeCourse = this.agentCourseTab || '全部'
      const filtered = activeCourse === '全部'
        ? allCourseAgents
        : allCourseAgents.filter(item => item.courseName === activeCourse)

      if (!filtered.length) {
        return '<div class="flc-empty-box">当前课程暂未配置课程智能体。</div>'
      }

      const groupMap = new Map()
      for (const item of filtered) {
        const groupName = item.group || '其他'
        if (!groupMap.has(groupName)) groupMap.set(groupName, [])
        groupMap.get(groupName).push(item)
      }

      const courseIconSvg = `<svg viewBox="0 0 16 16" width="13" height="13" fill="currentColor" aria-hidden="true"><path d="M2.5 3.2A1.7 1.7 0 0 1 4.2 1.5h8.3a1 1 0 0 1 1 1v10.3a1 1 0 0 1-1 1H4.2a1.7 1.7 0 0 0-1.7 1.7V3.2zm1.7-.2a.5.5 0 0 0-.5.5v8.6c.26-.13.55-.2.85-.2h7.65V3H4.2z"/></svg>`

      return [...groupMap.entries()].map(([groupName, items]) => `
        <div class="flc-ag-group">
          <div class="flc-ag-group-name">${esc(groupName)}</div>
          <div class="flc-ag-course-grid">
            ${items.map((agent, idx) => `
              <article class="flc-ag-course-card is-tone-${esc(agent.tone || 'indigo')}" data-flc-ag-open="${esc(agent.id)}" tabindex="0" role="button" aria-label="${esc(agent.name)}">
                <div class="flc-ag-course-card-inner">
                  <div class="flc-ag-course-glow" aria-hidden="true"></div>
                  <div class="flc-ag-course-avatar" aria-hidden="true">
                    <div class="flc-ag-course-avatar-inner">
                      ${this.renderAgentAvatarSvg(agent.icon || 'spark', `crs-${agent.id}-${idx}`)}
                    </div>
                  </div>
                  <div class="flc-ag-course-box">
                    <h3 class="flc-ag-course-title" title="${esc(agent.name)}">${esc(agent.name)}</h3>
                    <p class="flc-ag-course-desc">${esc(agent.summary)}</p>
                    <div class="flc-ag-course-tag">
                      ${courseIconSvg}
                      <span title="${esc(agent.courseName)}">${esc(agent.courseName)}</span>
                    </div>
                  </div>
                </div>
              </article>`).join('')}
          </div>
        </div>`).join('')
    }

    updateAgentCourseGroups() {
      this.querySelectorAll('[data-flc-ag-course-tab]').forEach(btn => {
        const active = btn.dataset.flcAgCourseTab === this.agentCourseTab
        btn.classList.toggle('is-active', active)
        btn.setAttribute('aria-selected', active ? 'true' : 'false')
      })
      const container = this.querySelector('[data-flc-ag-course-groups]')
      if (container) container.innerHTML = this.renderCourseAgentGroupsMarkup()
    }

    renderAgentCards(agents) {
      return this.renderCourseAgentGroupsMarkup()
    }

    updateAgentGrid() {
      this.updateAgentCourseGroups()
    }

    getFilteredLearningTasks(tasks = this.data.learningWorkTasks || [], { ignoreRole = false } = {}) {
      const q = (this.taskQuery || '').toLowerCase()
      return tasks.filter(item => {
        const matchRole = ignoreRole || this.taskRoleFilter === '全部' || item.role?.name === this.taskRoleFilter
        const matchCourse = this.taskCourseFilter === '全部' || item.course?.name === this.taskCourseFilter
        const matchText = !q || [
          item.code,
          item.title,
          item.mappingMode,
          item.drivingQuestion,
          item.courseGoal,
          item.course?.name,
          item.course?.code,
          item.course?.group,
          ...(item.course?.relatedCourses || []),
          item.role?.name,
          item.role?.chain,
          item.role?.segment,
          item.sourceTask?.code,
          item.sourceTask?.title,
          ...(item.knowledgePoints || []).map(k => `${k.name} ${k.course || ''}`),
          ...(item.abilities || []).map(a => `${a.code} ${a.category} ${a.title}`),
        ].some(v => String(v || '').toLowerCase().includes(q))
        return matchRole && matchCourse && matchText
      })
    }

    parseLearningTaskHours(task) {
      const raw = task?.hours ?? task?.course?.hours
      if (typeof raw === 'number' && Number.isFinite(raw) && raw > 0) return raw
      if (typeof raw === 'string') {
        const trimmed = raw.trim()
        const match =
          trimmed.match(/(\d+(?:\.\d+)?)\s*(?:学时|课时|小时|(?:h|hr|hrs|hours?)\b)/i) ||
          trimmed.match(/^(\d+(?:\.\d+)?)$/)
        if (match) {
          const num = Number(match[1])
          if (Number.isFinite(num) && num > 0) return num
        }
      }
      return null
    }

    formatLearningHours(val) {
      if (!Number.isFinite(val)) return ''
      return Number.isInteger(val) ? String(val) : String(Number(val.toFixed(1)))
    }

    getLearningTaskRoleCatalog(tasks = this.data.learningWorkTasks || []) {
      const ROLE_ACCENT_PALETTE = [
        '#818cf8',
        '#14b8a6',
        '#f59e0b',
        '#0ea5e9',
        '#ec4899',
        '#a855f7',
        '#10b981',
        '#f97316',
      ]
      const profileByName = new Map((this.data.learningTaskRoles || []).map(r => [r.name, r]))
      const roleOrder = [
        ...(this.data.learningTaskRoles || []).map(r => r.name),
        ...tasks.map(t => t.role?.name).filter(Boolean),
      ]
      const uniqueNames = [...new Set(roleOrder)]
      const matchedWithoutRole = this.getFilteredLearningTasks(tasks, { ignoreRole: true })

      return uniqueNames
        .map((name, idx) => {
          const allTasks = tasks.filter(t => t.role?.name === name)
          if (!allTasks.length) return null
          const matchedTasks = matchedWithoutRole.filter(t => t.role?.name === name)
          const profile = profileByName.get(name) || {}
          const chains = [...new Set(allTasks.map(t => t.role?.chain).filter(Boolean))]
          const courses = [...new Set(allTasks.map(t => t.course?.name).filter(Boolean))]
          const sourceTasks = [
            ...new Map(
              allTasks
                .filter(t => t.sourceTask?.title || t.sourceTask?.code)
                .map(t => [t.sourceTask.code || t.sourceTask.title, t.sourceTask])
            ).values(),
          ]
          const abilitiesCount = allTasks.reduce((sum, t) => sum + (t.abilities?.length || 0), 0)
          const abilityBreakdown = ['知识', '技能', '素养'].map(cat => ({
            cat,
            count: allTasks.reduce((sum, t) => sum + (t.abilities || []).filter(a => a.category === cat).length, 0),
          }))
          const courseLinks = courses.map(c => {
            const courseTasks = allTasks.filter(t => t.course?.name === c)
            return {
              name: c,
              tasks: courseTasks.length,
              abilities: courseTasks.reduce((sum, t) => sum + (t.abilities?.length || 0), 0),
            }
          })
          const parsedHoursAll = allTasks.map(t => this.parseLearningTaskHours(t)).filter(v => v !== null)
          const hasHoursData = parsedHoursAll.length > 0
          const totalHours = parsedHoursAll.reduce((sum, v) => sum + v, 0)
          const parsedHoursMatched = matchedTasks
            .map(t => this.parseLearningTaskHours(t))
            .filter(v => v !== null)
          const matchedHasHoursData = parsedHoursMatched.length > 0
          const matchedHours = parsedHoursMatched.reduce((sum, v) => sum + v, 0)
          const matchedCourses = [...new Set(matchedTasks.map(t => t.course?.name).filter(Boolean))]
          const matchedAbilitiesCount = matchedTasks.reduce((sum, t) => sum + (t.abilities?.length || 0), 0)
          const matchedAbilityBreakdown = ['知识', '技能', '素养'].map(cat => ({
            cat,
            count: matchedTasks.reduce((sum, t) => sum + (t.abilities || []).filter(a => a.category === cat).length, 0),
          }))
          return {
            id: profile.id || allTasks[0].role?.id || name,
            name,
            stage: profile.stage || allTasks[0].role?.segment || '',
            accent: profile.accent || allTasks[0].accent || ROLE_ACCENT_PALETTE[idx % ROLE_ACCENT_PALETTE.length],
            gradReq: profile.gradReq || '',
            industryFit: profile.industryFit || '',
            summary: profile.summary || '',
            chains,
            courses,
            sourceTasks,
            abilitiesCount,
            abilityBreakdown,
            courseLinks,
            allTasks,
            matchedTasks,
            hasHoursData,
            totalHours,
            matchedHasHoursData,
            matchedHours,
            matchedCourses,
            matchedAbilitiesCount,
            matchedAbilityBreakdown,
          }
        })
        .filter(Boolean)
    }

    ensureSelectedTaskRole(roleCatalog, { autoSelectMatched = false } = {}) {
      const signature = roleCatalog.map(r => r.name).join('|')
      const catalogChanged = this._taskCatalogSignature !== signature
      if (catalogChanged) {
        this._taskCatalogSignature = signature
        this.taskSelectedRole = roleCatalog[0]?.name || null
      }

      const visibleRoles =
        this.taskRoleFilter === '全部'
          ? roleCatalog
          : roleCatalog.filter(r => r.name === this.taskRoleFilter)
      const hasSearchOrCourse = this.taskCourseFilter !== '全部' || Boolean(this.taskQuery)

      if (this.taskSelectedRole === undefined) {
        this.taskSelectedRole = visibleRoles[0]?.name || null
      }

      if (autoSelectMatched && hasSearchOrCourse) {
        const currentRole = visibleRoles.find(r => r.name === this.taskSelectedRole)
        if (!currentRole || currentRole.matchedTasks.length === 0) {
          const firstMatched = visibleRoles.find(r => r.matchedTasks.length > 0)
          this.taskSelectedRole = firstMatched ? firstMatched.name : null
        }
      } else if (this.taskSelectedRole !== null && !visibleRoles.some(r => r.name === this.taskSelectedRole)) {
        this.taskSelectedRole = visibleRoles[0]?.name || null
      }
    }

    syncTaskPanoramaRole({ scroll = false } = {}) {
      if (!this.taskPanorama) return
      if (this.taskSelectedRole) {
        this.taskPanorama.focusRole?.(this.taskSelectedRole, { scroll })
      } else {
        this.taskPanorama.clearFocus?.()
      }
    }

    positionWtTooltip(tagEl) {
      const tip = tagEl?.querySelector?.('.flc-rd-wt-tooltip')
      if (!tip || typeof tip.getBoundingClientRect !== 'function') return
      const vw = root.innerWidth || 1440
      if (vw <= 767) {
        tip.style.left = ''
        tip.style.maxWidth = ''
        return
      }
      const strip = tagEl.closest?.('.flc-role-detail-strip') || tagEl.closest?.('.flc-role-directory')
      const stripRect = strip?.getBoundingClientRect?.()
      const safeLeft = Math.max(12, stripRect ? stripRect.left + 8 : 12)
      const safeRight = Math.min(vw - 12, stripRect ? stripRect.right - 8 : vw - 12)
      const maxW = Math.max(180, Math.min(360, Math.floor(safeRight - safeLeft)))
      tip.style.maxWidth = `${maxW}px`
      tip.style.left = '0px'
      const tipRect = tip.getBoundingClientRect()
      if (!tipRect.width) return
      let shift = 0
      if (tipRect.right > safeRight) {
        shift = safeRight - tipRect.right
      }
      if (tipRect.left + shift < safeLeft) {
        shift = safeLeft - tipRect.left
      }
      tip.style.left = `${Math.round(shift)}px`
    }

    toggleTaskRoleSelection(roleName) {
      if (!roleName) return
      const isCollapsing = this.taskSelectedRole === roleName
      this.taskSelectedRole = isCollapsing ? null : roleName
      this.syncTaskPanoramaRole({ scroll: false })
      this.updateTaskLibraryGrid(false)
      if (!isCollapsing && (root.innerWidth || 1440) <= 1180) {
        const detailEl = this.querySelector('[data-flc-role-detail]')
        if (detailEl && typeof detailEl.getBoundingClientRect === 'function') {
          const rect = detailEl.getBoundingClientRect()
          const vh = root.innerHeight || 900
          if (rect.top < 72 || rect.bottom > vh - 16) {
            detailEl.scrollIntoView?.({
              behavior: reducedMotion() ? 'auto' : 'smooth',
              block: 'nearest',
            })
          }
        }
      }
    }

    buildRoleDirectoryMetrics(tasks, roleCatalog) {
      const hasFilter = this.taskCourseFilter !== '全部' || Boolean(this.taskQuery) || this.taskRoleFilter !== '全部'
      const visibleRoles =
        this.taskRoleFilter === '全部'
          ? roleCatalog
          : roleCatalog.filter(r => r.name === this.taskRoleFilter)
      const filteredTasks = this.getFilteredLearningTasks(tasks)
      const scopeTasks = hasFilter ? filteredTasks : tasks
      const activeRoles = hasFilter ? visibleRoles.filter(r => r.matchedTasks.length > 0) : visibleRoles

      const extractStageTag = role => {
        const raw = String(role.stage || role.allTasks?.[0]?.role?.segment || '').trim()
        if (!raw) return ''
        return raw.split(/[·：:]/)[0].trim() || raw
      }
      const uniqueStages = [...new Set(activeRoles.map(extractStageTag).filter(Boolean))]
      const uniqueChains = [...new Set(activeRoles.flatMap(r => r.chains || []).filter(Boolean))]

      let roleCoverageMeta = '专业核心职业方向'
      if (hasFilter) {
        if (activeRoles.length === 0) {
          roleCoverageMeta = `共 ${roleCatalog.length} 类 · 无匹配岗位`
        } else if (uniqueStages.length > 0 && uniqueStages.length <= 4) {
          roleCoverageMeta = `共 ${roleCatalog.length} 类 · 覆盖 ${uniqueStages.join('/')}`
        } else if (uniqueStages.length > 4) {
          roleCoverageMeta = `共 ${roleCatalog.length} 类 · 覆盖 ${uniqueStages.length} 环节`
        } else {
          roleCoverageMeta = `共 ${roleCatalog.length} 类 · 覆盖 ${uniqueChains.length || activeRoles.length} 方向`
        }
      } else if (uniqueStages.length > 0 && uniqueStages.length <= 4) {
        roleCoverageMeta = `覆盖产业链 ${uniqueStages.join('/')}`
      } else if (uniqueStages.length > 4) {
        roleCoverageMeta = `覆盖产业链 ${uniqueStages.length} 个环节`
      } else if (uniqueChains.length > 0) {
        roleCoverageMeta = `覆盖 ${uniqueChains.length} 条产业链`
      }

      const scopeAbilities = scopeTasks.reduce((sum, t) => sum + (t.abilities?.length || 0), 0)
      const knowCount = scopeTasks.reduce((sum, t) => sum + (t.abilities || []).filter(a => a.category === '知识').length, 0)
      const skillCount = scopeTasks.reduce((sum, t) => sum + (t.abilities || []).filter(a => a.category === '技能').length, 0)
      const litCount = scopeTasks.reduce((sum, t) => sum + (t.abilities || []).filter(a => a.category === '素养').length, 0)
      const scopeCourses = new Set(scopeTasks.map(t => t.course?.code || t.course?.name).filter(Boolean)).size

      const rankedRoles = [...activeRoles]
        .map(r => ({
          name: r.name,
          abilities: hasFilter ? r.matchedAbilitiesCount : r.abilitiesCount,
        }))
        .sort((a, b) => b.abilities - a.abilities)
      const topRole = rankedRoles[0] || null
      const topShare =
        topRole && scopeAbilities > 0 ? ((topRole.abilities / scopeAbilities) * 100).toFixed(1) : '0.0'

      return {
        hasFilter,
        visibleRoles,
        activeRolesCount: activeRoles.length,
        totalRolesCount: roleCatalog.length,
        roleCoverageMeta,
        scopeAbilities,
        knowCount,
        skillCount,
        litCount,
        scopeCourses,
        matchedTaskCount: filteredTasks.length,
        totalTaskCount: tasks.length,
        topShare,
        topRoleName: topRole && scopeAbilities > 0 ? topRole.name : '暂无匹配岗位',
      }
    }

    mountTaskPanorama() {
      this.destroyTaskPanorama()
      const host = this.querySelector('[data-flc-task-panorama]')
      if (!host || !root.CourseJobPanorama?.mount) return
      this.taskPanorama = root.CourseJobPanorama.mount(host, {
        tasks: this.data.learningWorkTasks || [],
        onOpenTask: taskId => this.openLearningTaskModal(taskId),
      })
      if (this.taskSelectedRole) {
        this.syncTaskPanoramaRole({ scroll: false })
      }
    }

    renderLearningTasksMarkup() {
      const tasks = this.data.learningWorkTasks || []
      const courses = ['全部', ...new Set(tasks.map(t => t.course?.name).filter(Boolean))]
      if (this.taskCourseFilter !== '全部' && !courses.includes(this.taskCourseFilter)) {
        this.taskCourseFilter = '全部'
      }
      const roleCatalog = this.getLearningTaskRoleCatalog(tasks)
      this.ensureSelectedTaskRole(roleCatalog, { autoSelectMatched: false })

      const uniqueCourses = new Set(tasks.map(t => t.course?.code || t.course?.name).filter(Boolean)).size
      const hasSearchOrCourse = this.taskCourseFilter !== '全部' || Boolean(this.taskQuery) || this.taskRoleFilter !== '全部'
      const majorName = this.data.school?.major || ''
      const dirSubtitle = majorName
        ? `${majorName} · 点击岗位可联动高亮上方知识图谱`
        : '点击岗位可联动高亮上方知识图谱'

      return `
        <div class="flc-page-wrap flc-task-page">
          <header class="flc-page-head">
            <div>
              <h1 ${this.inlineEditAttrs('subpage:resource-tasks:title', '学习任务库', { label: '编辑学习任务库标题' })}>${esc(this.savedText('subpage:resource-tasks:title', '学习任务库'))}</h1>
              <p ${this.inlineEditAttrs('subpage:resource-tasks:desc', '面向专业适配岗位与学习型工作任务转化，呈现本专业可胜任的核心职业岗位、岗位典型工作任务与对应课程教学项目', { multiline: true, label: '编辑学习任务库说明' })}>${esc(this.savedText('subpage:resource-tasks:desc', '面向专业适配岗位与学习型工作任务转化，呈现本专业可胜任的核心职业岗位、岗位典型工作任务与对应课程教学项目'))}</p>
            </div>
            <div class="flc-search-box">
              <input type="search" data-flc-task-search value="${esc(this.taskQuery)}" placeholder="搜索岗位、学习任务、课程或知识点…" aria-label="搜索学习任务库">
            </div>
          </header>

          <div class="flc-task-panorama-host" data-flc-task-panorama></div>

          <section class="flc-role-directory" aria-label="专业适配岗位与学习型工作任务">
            <header class="flc-role-dir-head">
              <div class="flc-role-dir-title">
                <h2>专业适配岗位目录</h2>
                <span>${esc(dirSubtitle)}</span>
              </div>
              <div class="flc-role-dir-controls">
                <div class="flc-role-global-legend" aria-label="能力维度图例">
                  <span class="is-k"><i aria-hidden="true"></i>知识</span>
                  <span class="is-s"><i aria-hidden="true"></i>技能</span>
                  <span class="is-q"><i aria-hidden="true"></i>素养</span>
                </div>
                <label class="flc-task-select-wrap">
                  <span>所属课程</span>
                  <select data-flc-task-course aria-label="按所属课程筛选">
                    ${courses.map(c => `<option value="${esc(c)}" ${this.taskCourseFilter === c ? 'selected' : ''}>${esc(c === '全部' ? `全部课程 (${uniqueCourses})` : `《${c}》`)}</option>`).join('')}
                  </select>
                </label>
                <button type="button" class="flc-task-reset-btn" data-flc-task-reset ${hasSearchOrCourse ? '' : 'hidden'}>重置</button>
              </div>
            </header>

            <div class="flc-role-overview-body" data-flc-task-grid>
              ${this.renderLearningTaskCards(tasks)}
            </div>
          </section>
        </div>`
    }

    renderRoleDirectoryKpiMarkup(metrics) {
      return `
        <div class="flc-role-kpi-strip" aria-label="专业适配岗位汇总统计">
          <div class="flc-role-kpi-item">
            <div class="flc-role-kpi-main">
              <span class="flc-role-kpi-label">核心适配岗位</span>
              <strong class="flc-role-kpi-val">${metrics.activeRolesCount}<small>类</small></strong>
            </div>
            <span class="flc-role-kpi-meta" title="${esc(metrics.roleCoverageMeta)}">${esc(metrics.roleCoverageMeta)}</span>
          </div>
          <div class="flc-role-kpi-item">
            <div class="flc-role-kpi-main">
              <span class="flc-role-kpi-label">岗位能力总计</span>
              <strong class="flc-role-kpi-val">${metrics.scopeAbilities}<small>项</small></strong>
            </div>
            <span class="flc-role-kpi-meta">知识 ${metrics.knowCount} · 技能 ${metrics.skillCount} · 素养 ${metrics.litCount}</span>
          </div>
          <div class="flc-role-kpi-item">
            <div class="flc-role-kpi-main">
              <span class="flc-role-kpi-label">支撑核心课程</span>
              <strong class="flc-role-kpi-val">${metrics.scopeCourses}<small>门</small></strong>
            </div>
            <span class="flc-role-kpi-meta" data-flc-task-count>匹配 <b>${metrics.matchedTaskCount}</b> / ${metrics.totalTaskCount} 项学习任务</span>
          </div>
          <div class="flc-role-kpi-item">
            <div class="flc-role-kpi-main">
              <span class="flc-role-kpi-label">最高权重岗位</span>
              <strong class="flc-role-kpi-val">${esc(metrics.topShare)}<small>%</small></strong>
            </div>
            <span class="flc-role-kpi-meta flc-role-kpi-top-name" title="${esc(metrics.topRoleName)}">${esc(metrics.topRoleName)}</span>
          </div>
        </div>`
    }

    renderRoleDetailStripMarkup(selectedRole, roleIndex, hasFilter) {
      if (!selectedRole) return ''
      const indexNo = String(roleIndex + 1).padStart(2, '0')
      const detailTasks = hasFilter ? selectedRole.matchedTasks : selectedRole.allTasks
      const scopedSourceTasks =
        hasFilter && detailTasks.length
          ? [
              ...new Map(
                detailTasks
                  .filter(t => t.sourceTask?.title || t.sourceTask?.code)
                  .map(t => [t.sourceTask.code || t.sourceTask.title, t.sourceTask])
              ).values(),
            ]
          : selectedRole.sourceTasks || []

      const wtTagsHtml = scopedSourceTasks
        .map((st, wtIdx) => {
          const code = st.code || st.title || ''
          const fullTitle = st.title || ''
          const ctx = st.workContext || ''
          const hasTooltip = Boolean(fullTitle || ctx)
          const tipId = hasTooltip
            ? `flc-wt-tip-${String(selectedRole.id || roleIndex).replace(/[^a-zA-Z0-9_-]/g, '')}-${wtIdx}`
            : ''
          return `
            <span class="flc-rd-wt-tag" tabindex="0"${tipId ? ` aria-describedby="${esc(tipId)}"` : ''}>
              <span class="flc-rd-wt-code">${esc(code)}</span>
              ${
                hasTooltip
                  ? `<span class="flc-rd-wt-tooltip" id="${esc(tipId)}" role="tooltip">
                      <strong>${esc(st.code ? `${st.code} · ` : '')}${esc(fullTitle || code)}</strong>
                      ${ctx ? `<em>${esc(ctx)}</em>` : ''}
                    </span>`
                  : ''
              }
            </span>`
        })
        .join('')

      const rowsHtml = detailTasks.length
        ? `<div class="flc-rd-rows">
            ${detailTasks
              .map(item => {
                const courseTitle = item.course?.name ? `《${item.course.name}》` : '未关联课程'
                const parsedH = this.parseLearningTaskHours(item)
                const rawHoursText = String(item.course?.hours || item.hours || '').trim()
                const validRawHours = rawHoursText && !/^\s*0+(?:\.0+)?\s*(?:学时|课时|h|hr)?\s*$/i.test(rawHoursText) ? rawHoursText : ''
                const hoursLabel =
                  parsedH !== null
                    ? `${this.formatLearningHours(parsedH)} 学时`
                    : validRawHours || item.course?.semester || item.mappingMode || ''
                const capCount = item.abilities?.length || 0
                const capBreakdown = ['知识', '技能', '素养']
                  .map(cat => `${cat} ${(item.abilities || []).filter(a => a.category === cat).length}`)
                  .join(' · ')
                return `
                  <div class="flc-rd-row" role="button" tabindex="0" data-flc-task-open="${esc(item.id)}" aria-label="查看学习型工作任务：${esc(item.title)}">
                    <span class="flc-rd-course" title="所属课程：${esc(courseTitle)}${item.course?.code ? `（${esc(item.course.code)}）` : ''}">${esc(courseTitle)}</span>
                    <span class="flc-rd-task" title="${esc(item.title)}">${esc(item.title)}</span>
                    <span class="flc-rd-hours${hoursLabel ? '' : ' is-empty'}">${esc(hoursLabel)}</span>
                    <span class="flc-rd-cap" title="${esc(capBreakdown)}">${capCount} 项能力</span>
                  </div>`
              })
              .join('')}
          </div>`
        : `<div class="flc-rd-empty">
            <span>当前筛选条件下「${esc(selectedRole.name)}」暂无匹配学习任务。</span>
            <button type="button" class="flc-task-reset-btn" data-flc-task-reset>重置筛选</button>
          </div>`

      return `
        <div class="flc-role-detail-strip" style="--role-accent:${esc(selectedRole.accent)}" data-flc-role-detail="${esc(selectedRole.id)}" aria-label="${esc(selectedRole.name)}课程与学习任务明细">
          <div class="flc-rd-head">
            <div class="flc-rd-title">
              <span class="flc-rc-badge is-sm" aria-hidden="true">${indexNo}</span>
              <h3>${esc(selectedRole.name)} · 课程与学习任务明细</h3>
              ${wtTagsHtml ? `<div class="flc-rd-wt-list">${wtTagsHtml}</div>` : ''}
            </div>
            <button type="button" class="flc-rd-graph-btn" data-flc-task-focus-role="${esc(selectedRole.name)}" title="在上方全课程课岗关联图谱中定位并高亮此岗位">
              定位至上方图谱节点 ↗
            </button>
          </div>
          ${rowsHtml}
        </div>`
    }

    renderLearningTaskCards(tasks) {
      const roleCatalog = this.getLearningTaskRoleCatalog(tasks)
      this.ensureSelectedTaskRole(roleCatalog, { autoSelectMatched: false })
      const metrics = this.buildRoleDirectoryMetrics(tasks, roleCatalog)
      const { hasFilter, visibleRoles } = metrics
      const kpiHtml = this.renderRoleDirectoryKpiMarkup(metrics)

      if (!visibleRoles.length) {
        return `
          ${kpiHtml}
          <div class="flc-empty-box flc-task-empty">
            <p>暂无专业适配岗位数据。</p>
          </div>`
      }

      const desktopCols = Math.min(4, Math.max(1, visibleRoles.length))
      const cardsHtml = `
        <div class="flc-role-cards-grid" style="--role-grid-cols:${desktopCols}" data-flc-role-cards>
          ${visibleRoles
            .map((role, idx) => {
              const isSelected = this.taskSelectedRole === role.name
              const isMuted = hasFilter && role.matchedTasks.length === 0
              const indexNo = String(idx + 1).padStart(2, '0')
              const scopedTasks = hasFilter ? role.matchedTasks : role.allTasks
              const displayAbilities = hasFilter ? role.matchedAbilitiesCount : role.abilitiesCount
              const displayCourses = hasFilter ? role.matchedCourses.length : role.courses.length
              const displayBreakdown = hasFilter ? role.matchedAbilityBreakdown : role.abilityBreakdown
              const displayHours = hasFilter ? role.matchedHours : role.totalHours
              const showHoursMetric = hasFilter
                ? role.matchedTasks.length > 0
                  ? role.matchedHasHoursData
                  : role.hasHoursData
                : role.hasHoursData
              const thirdMetricVal = showHoursMetric
                ? this.formatLearningHours(displayHours)
                : String(scopedTasks.length)
              const thirdMetricLabel = showHoursMetric ? '总学时' : '学习任务'
              const sharePct =
                metrics.scopeAbilities > 0
                  ? ((displayAbilities / metrics.scopeAbilities) * 100).toFixed(1)
                  : '0.0'
              const know = displayBreakdown.find(a => a.cat === '知识')?.count || 0
              const skill = displayBreakdown.find(a => a.cat === '技能')?.count || 0
              const lit = displayBreakdown.find(a => a.cat === '素养')?.count || 0
              const safeDenom = Math.max(1, displayAbilities)
              const pctK = displayAbilities > 0 ? ((know / safeDenom) * 100).toFixed(1) : '0'
              const pctS = displayAbilities > 0 ? ((skill / safeDenom) * 100).toFixed(1) : '0'
              const pctL = displayAbilities > 0 ? ((lit / safeDenom) * 100).toFixed(1) : '0'
              const taskFooterText = hasFilter
                ? `匹配 ${role.matchedTasks.length} / ${role.allTasks.length} 项任务`
                : `${role.allTasks.length} 项核心任务`
              const statusHtml = isSelected
                ? '<span class="flc-rc-status is-linked">● 已联动图谱</span>'
                : isMuted
                  ? '<span class="flc-rc-status is-muted">无匹配</span>'
                  : '<span class="flc-rc-status">查看明细 →</span>'

              return `
                <article
                  class="flc-role-card${isSelected ? ' is-selected' : ''}${isMuted ? ' is-muted' : ''}"
                  style="--role-accent:${esc(role.accent)}"
                  role="button"
                  tabindex="0"
                  data-flc-role-select="${esc(role.name)}"
                  data-role-id="${esc(role.id)}"
                  aria-pressed="${isSelected}"
                  aria-expanded="${isSelected}"
                >
                  <div class="flc-rc-top">
                    <span class="flc-rc-badge" aria-hidden="true">${indexNo}</span>
                    <span class="flc-rc-share">能力占比 ${sharePct}%</span>
                  </div>

                  <h3 class="flc-rc-name" title="${esc(role.name)}">${esc(role.name)}</h3>

                  <div class="flc-rc-metrics">
                    <div class="flc-rc-metric">
                      <strong class="is-accent">${displayAbilities}</strong>
                      <span>岗位能力</span>
                    </div>
                    <div class="flc-rc-metric">
                      <strong>${displayCourses}</strong>
                      <span>对应课程</span>
                    </div>
                    <div class="flc-rc-metric">
                      <strong>${esc(thirdMetricVal)}</strong>
                      <span>${thirdMetricLabel}</span>
                    </div>
                  </div>

                  <div class="flc-rc-stack" title="知识 ${know} 项 · 技能 ${skill} 项 · 素养 ${lit} 项">
                    <div class="flc-rc-stack-bar" aria-hidden="true">
                      ${know > 0 ? `<i class="is-k" style="width:${pctK}%"></i>` : ''}
                      ${skill > 0 ? `<i class="is-s" style="width:${pctS}%"></i>` : ''}
                      ${lit > 0 ? `<i class="is-q" style="width:${pctL}%"></i>` : ''}
                    </div>
                    <div class="flc-rc-stack-nums">
                      <span>知 <b>${know}</b></span>
                      <span>技 <b>${skill}</b></span>
                      <span>素 <b>${lit}</b></span>
                    </div>
                  </div>

                  <div class="flc-rc-foot">
                    <span class="flc-rc-tasks">${esc(taskFooterText)}</span>
                    ${statusHtml}
                  </div>
                </article>`
            })
            .join('')}
        </div>`

      const selectedIdx = visibleRoles.findIndex(r => r.name === this.taskSelectedRole)
      const selectedRole = selectedIdx >= 0 ? visibleRoles[selectedIdx] : null
      const detailHtml =
        hasFilter && metrics.matchedTaskCount === 0
          ? `<div class="flc-empty-box flc-task-empty flc-rd-no-match">
              <p>暂无匹配的学习型工作任务，请调整所属课程或关键词条件。</p>
              <button type="button" class="flc-task-reset-btn" data-flc-task-reset>重置筛选</button>
            </div>`
          : this.renderRoleDetailStripMarkup(selectedRole, selectedIdx, hasFilter)

      return `${kpiHtml}${cardsHtml}${detailHtml}`
    }

    updateTaskLibraryGrid(autoSelectMatched = false) {
      const tasks = this.data.learningWorkTasks || []
      const roleCatalog = this.getLearningTaskRoleCatalog(tasks)
      const hasSearchOrCourse = this.taskCourseFilter !== '全部' || Boolean(this.taskQuery) || this.taskRoleFilter !== '全部'

      this.ensureSelectedTaskRole(roleCatalog, { autoSelectMatched })
      if (autoSelectMatched) {
        this.syncTaskPanoramaRole({ scroll: false })
      }

      const resetBtn = this.querySelector('[data-flc-task-reset]')
      if (resetBtn) resetBtn.hidden = !hasSearchOrCourse

      const grid = this.querySelector('[data-flc-task-grid]')
      if (grid) grid.innerHTML = this.renderLearningTaskCards(tasks)
    }

    openLearningTaskModal(id) {
      const item = (this.data.learningWorkTasks || []).find(t => t.id === id)
      if (!item) return
      const sixMap = [
        ['工作对象', item.sixElements?.object],
        ['工作内容', item.sixElements?.content],
        ['工具与资源', item.sixElements?.tools],
        ['组织方式', item.sixElements?.organization],
        ['学习环境', item.sixElements?.environment],
        ['任务成果', item.sixElements?.product],
      ]
      const catClass = cat => (cat === '知识' ? 'is-k' : cat === '技能' ? 'is-s' : 'is-q')
      this.openDetailModal(
        `${item.code} · ${item.title}`,
        `
          <div class="flc-modal-meta">
            <span class="flc-badge">学习型工作任务</span>
            <span>${esc(item.mappingMode)}转化</span>
            <span>所属课程：《${esc(item.course?.name || '')}》（${esc(item.course?.code || '')}）</span>
            <span>${esc(item.course?.semester || '')} · ${esc(item.course?.hours || '')}</span>
          </div>

          <section class="flc-task-modal-chain" aria-label="课岗关联溯源链">
            <div class="flc-task-chain-node">
              <span>产业链与环节</span>
              <strong>${esc(item.role?.chain || '')}</strong>
              <small>${esc(item.role?.segment || '')}</small>
            </div>
            <div class="flc-task-chain-arrow" aria-hidden="true">→</div>
            <div class="flc-task-chain-node">
              <span>关联岗位</span>
              <strong>${esc(item.role?.name || '')}</strong>
              <small>职业岗位群</small>
            </div>
            <div class="flc-task-chain-arrow" aria-hidden="true">→</div>
            <div class="flc-task-chain-node is-source">
              <span>来源典型工作任务 · ${esc(item.sourceTask?.code || '')}</span>
              <strong>${esc(item.sourceTask?.title || '')}</strong>
              <small>${esc(item.mappingNote || '')}</small>
            </div>
            <div class="flc-task-chain-arrow" aria-hidden="true">→</div>
            <div class="flc-task-chain-node is-course">
              <span>所属课程与课程群</span>
              <strong>《${esc(item.course?.name || '')}》</strong>
              <small>${esc(item.course?.group || '')}${item.course?.relatedCourses?.length ? ` · 协同：${esc(item.course.relatedCourses.join(' / '))}` : ''}</small>
            </div>
          </section>

          <div class="flc-task-modal-question">
            <span>核心驱动问题</span>
            <p>${esc(item.drivingQuestion)}</p>
          </div>

          <div class="flc-task-modal-grid2">
            <div class="flc-task-modal-box">
              <strong>课程学习目标</strong>
              <p>${esc(item.courseGoal)}</p>
            </div>
            <div class="flc-task-modal-box">
              <strong>适用学情与先备知识</strong>
              <p>${esc(item.learners)}；${esc(item.prerequisites)}</p>
            </div>
          </div>

          <div class="flc-modal-block">
            <strong>工作六要素教学化重构：</strong>
            <div class="flc-task-six-grid">
              ${sixMap.map(([label, val]) => `
                <article class="flc-task-six-item">
                  <span>${esc(label)}</span>
                  <p>${esc(val || '')}</p>
                </article>`).join('')}
            </div>
          </div>

          <div class="flc-task-modal-grid2">
            <div class="flc-task-modal-box">
              <strong>关联课程知识点（${(item.knowledgePoints || []).length} 项）</strong>
              <div class="flc-task-modal-kps">
                ${(item.knowledgePoints || []).map(kp => `<span><b>${esc(kp.name)}</b><em>${esc(kp.course || item.course?.name || '')}</em></span>`).join('')}
              </div>
            </div>
            <div class="flc-task-modal-box">
              <strong>支撑岗位能力项（${(item.abilities || []).length} 项）</strong>
              <ul class="flc-task-ability-list">
                ${(item.abilities || []).map(a => `
                  <li>
                    <span class="flc-task-ab-pill ${catClass(a.category)}">${esc(a.category)} · ${esc(a.code)}</span>
                    <span>${esc(a.title)}</span>
                  </li>`).join('')}
              </ul>
            </div>
          </div>

          <div class="flc-modal-block">
            <strong>完整工作行动路径（六阶段）：</strong>
            <ol class="flc-task-stage-list">
              ${(item.stages || []).map((st, idx) => `
                <li class="flc-task-stage-item">
                  <div class="flc-task-stage-head">
                    <span class="flc-task-stage-no">0${idx + 1}</span>
                    <strong>${esc(st.phase)}</strong>
                    <span class="flc-task-ab-pill ${catClass(st.abilityCategory)}">${esc(st.abilityCategory)}能力</span>
                  </div>
                  <p class="flc-task-stage-act">${esc(st.activity)}</p>
                  <div class="flc-task-stage-meta">
                    <span>过程证据：<b>${esc(st.evidence)}</b></span>
                    ${(st.knowledgePoints || []).length ? `<span>锚定知识点：${st.knowledgePoints.map(k => `<em>${esc(k)}</em>`).join('')}</span>` : ''}
                  </div>
                </li>`).join('')}
            </ol>
          </div>

          <div class="flc-task-modal-grid3">
            <div class="flc-task-modal-box">
              <strong>学习支架策略</strong>
              <p>${esc(item.scaffold)}</p>
            </div>
            <div class="flc-task-modal-box">
              <strong>成果与过程验收标准</strong>
              <p>${esc(item.criteria)}</p>
            </div>
            <div class="flc-task-modal-box">
              <strong>迁移拓展任务</strong>
              <p>${esc(item.transfer)}</p>
            </div>
          </div>

          <p class="flc-modal-source">${esc(item.basis)}</p>
        `,
        { wide: true }
      )
    }

    openCoursewareModal(id) {
      const item = (this.data.interactiveCourseware || []).find(cw => cw.id === id)
      if (!item) return
      this.openDetailModal(
        `${item.title} · ${item.subtitle}`,
        `
          <div class="flc-cw-modal-stage" style="--cw-accent:${esc(item.accent)};--cw-accent-2:${esc(item.accentSecondary)}">
            ${this.renderCoursewareVisual(item, false)}
          </div>
          <div class="flc-modal-meta">
            <span class="flc-badge">${esc(item.category)}</span>
            <span>${esc(item.code)}</span>
            <span>${esc(item.courseBind)}</span>
            <span>${esc(item.engine)}</span>
          </div>
          <p class="flc-modal-block"><strong>课件简介：</strong>${esc(item.summary)}</p>
          <div class="flc-cw-formula-bar">
            <span>核心数学模型</span>
            <code>${esc(item.formula)}</code>
          </div>
          <div class="flc-modal-block">
            <strong>教学章节结构（共 ${item.chapters?.length || 0} 节）：</strong>
            <div class="flc-cw-chapters">${(item.chapters || []).map(ch => `<span>${esc(ch)}</span>`).join('')}</div>
          </div>
          <div class="flc-modal-block">
            <strong>核心交互与仿真亮点：</strong>
            <ul>${(item.highlights || []).map(h => `<li>${esc(h)}</li>`).join('')}</ul>
          </div>
          <div class="flc-modal-block">
            <strong>可调实验参数范围：</strong>
            <ul>${(item.params || []).map(p => `<li>${esc(p)}</li>`).join('')}</ul>
          </div>
          <p class="flc-modal-block"><strong>推荐课堂组织流程：</strong>${esc(item.teachingFlow)}</p>
        `
      )
    }

    openToolboxModal(id) {
      const tool = (this.data.teachingToolbox || []).find(t => t.id === id)
      if (!tool) return
      const pal = this.getToolboxTonePalette(tool.tone)
      this.openDetailModal(
        tool.title,
        `
          <div class="flc-tb-modal-hero" style="--tb-tone:${esc(pal.primary)};--tb-tone-light:${esc(pal.light)}">
            <div class="flc-tb-modal-icon">
              ${this.renderToolboxCoverSvg(tool.icon, tool.tone, `modal-${tool.id}`)}
            </div>
            <div class="flc-tb-modal-copy">
              <div class="flc-modal-meta">
                <span class="flc-badge">${esc(tool.badge || tool.category)}</span>
                ${tool.courseName ? `<span>${esc(tool.courseName)}</span>` : ''}
                ${tool.groupTitle ? `<span>${esc(tool.groupTitle)}</span>` : ''}
                <span>${esc(tool.status)}</span>
              </div>
              ${tool.subtitle ? `<p class="flc-tb-modal-sub">${esc(tool.subtitle)}</p>` : ''}
            </div>
          </div>
          <p class="flc-modal-block"><strong>功能说明：</strong>${esc(tool.summary)}</p>
          <div class="flc-modal-block">
            <strong>核心能力清单：</strong>
            <div class="flc-tb-specs">${(tool.specs || []).map(s => `<span>${esc(s)}</span>`).join('')}</div>
          </div>
          <p class="flc-modal-block"><strong>适用教学场景：</strong>${esc(tool.scene)}</p>
          ${(tool.prompts || []).length ? `
            <div class="flc-modal-block">
              <strong>典型教学指令：</strong>
              <ul class="flc-tb-modal-prompts">${tool.prompts.map(p => `<li>“${esc(p)}”</li>`).join('')}</ul>
            </div>` : ''}
        `
      )
    }

    openAgentModal(id, selectedPrompt = '') {
      const proAgent = (this.data.teachingAgents || []).find(a => a.id === id)
      const courseAgent = !proAgent ? (this.data.courseAgents || []).find(a => a.id === id) : null
      const agent = proAgent || courseAgent
      if (!agent) return
      const isCourse = Boolean(courseAgent)
      const heading = isCourse
        ? `${agent.name} · ${agent.courseName}`
        : `${agent.name} · ${agent.role}`
      const primaryBadge = isCourse ? agent.group : agent.category
      this.openDetailModal(
        heading,
        `
          <div class="flc-modal-meta">
            <span class="flc-badge">${esc(primaryBadge)}</span>
            ${isCourse ? `<span class="flc-badge">${esc(agent.courseName)}</span>` : ''}
            <span>${esc(agent.status || '知识库已挂载')}</span>
          </div>
          <p class="flc-modal-block"><strong>定位与简介：</strong>${esc(agent.summary)}</p>
          <p class="flc-modal-block"><strong>挂载知识范围：</strong>${esc(agent.knowledgeScope)}</p>
          <div class="flc-modal-block">
            <strong>核心技能矩阵：</strong>
            <div class="flc-teacher-courses">${(agent.capabilities || []).map(c => `<span>${esc(c)}</span>`).join('')}</div>
          </div>
          <div class="flc-modal-block">
            <strong>典型提问场景：</strong>
            <ul>${(agent.prompts || []).map(p => `<li>${p === selectedPrompt ? `<strong>${esc(p)}</strong>` : esc(p)}</li>`).join('')}</ul>
          </div>
        `
      )
    }

    renderProblemCenterMarkup() {
      return `
        <div class="flc-page-wrap flc-problem-wrap">
          <header class="flc-page-head flc-problem-head">
            <div>
              <h1 ${this.inlineEditAttrs('subpage:problem:title', '专业问题中心', { label: '编辑专业问题中心标题' })}>${esc(this.savedText('subpage:problem:title', '专业问题中心'))}</h1>
              <p ${this.inlineEditAttrs('subpage:problem:desc', '以真实产业挑战与社会公共需求为起点，将专业要解决的关键问题按来源维度逐层拆解为可教学、可实训、可核验的问题链，作为课程重构、项目式学习与毕业设计的牵引锚点。', { multiline: true, label: '编辑专业问题中心说明' })}>${esc(this.savedText('subpage:problem:desc', '以真实产业挑战与社会公共需求为起点，将专业要解决的关键问题按来源维度逐层拆解为可教学、可实训、可核验的问题链，作为课程重构、项目式学习与毕业设计的牵引锚点。'))}</p>
            </div>
          </header>

          <section class="flc-problem-graph-card" aria-label="专业问题交互图谱">
            <professional-problem-graph data-presentation="results"></professional-problem-graph>
          </section>

        </div>`
    }

    getLiteracyGoals() {
      const meta = this.data.literacyMeta || {}
      const pillarMeta = meta.pillars || {}
      const rawItems = Array.isArray(this.data.qualityRequirementItems) ? this.data.qualityRequirementItems : []
      let goals = rawItems.map((row, index) => {
        const code = row.code || `R${index + 1}`
        const name = row.text?.match(/^素质要求[：:]\s*(.+)$/)?.[1] || row.text || `素质目标 ${index + 1}`
        const paragraphs = Array.isArray(row.children) ? row.children.filter(Boolean) : []
        const extra = pillarMeta[code] || {}
        return {
          index,
          code,
          name,
          description: paragraphs.join('\n'),
          summary: paragraphs[0] || extra.focus || '',
          basisLines: paragraphs.slice(1),
          points: Array.isArray(row.points) ? row.points : [],
          beamId: extra.beamId || '',
          beamShort: extra.beamShort || '素养维度',
          color: extra.color || '#983139',
          indicators: Array.isArray(extra.indicators) ? extra.indicators : [],
          courses: Array.isArray(extra.courses) ? extra.courses : [],
          focus: extra.focus || '',
        }
      })

      try {
        const ctx = this.buildKnowledgeDomainContext('all')
        const saved = ctx?.scope ? root.localStorage?.getItem('quality-goal:v2:' + ctx.scope) : null
        if (saved && root.QualityGoalModel?.normalize) {
          const parsed = root.QualityGoalModel.normalize(JSON.parse(saved).goals)
          if (parsed.length) {
            goals = parsed.map((goal, index) => {
              const matched = goals.find(g => g.name === goal.name) || goals[index]
              const code = matched?.code || `R${index + 1}`
              const extra = pillarMeta[code] || {}
              const lines = String(goal.description || '').split(/\n+/).map(s => s.trim()).filter(Boolean)
              return {
                index,
                code,
                name: goal.name,
                description: goal.description || '',
                summary: lines[0] || extra.focus || '',
                basisLines: lines.slice(1),
                points: Array.isArray(goal.points) ? goal.points : [],
                beamId: extra.beamId || '',
                beamShort: extra.beamShort || '素养维度',
                color: extra.color || '#983139',
                indicators: Array.isArray(extra.indicators) ? extra.indicators : [],
                courses: Array.isArray(extra.courses) ? extra.courses : [],
                focus: extra.focus || '',
              }
            })
          }
        }
      } catch { /* ignore storage errors */ }

      const countSubtree = list =>
        (list || []).reduce((sum, pt) => sum + 1 + countSubtree(pt.children), 0)

      return goals.map(goal => ({
        ...goal,
        pointCount: countSubtree(goal.points),
      }))
    }

    computeLiteracyStats(goals) {
      let l1 = 0
      let l2 = 0
      let l3Plus = 0
      let maxDepth = 0
      const indicators = new Set()
      const walk = (list, depth) => {
        for (const pt of list || []) {
          maxDepth = Math.max(maxDepth, depth)
          if (depth === 1) l1 += 1
          else if (depth === 2) l2 += 1
          else l3Plus += 1
          if (pt.children?.length) walk(pt.children, depth + 1)
        }
      }
      for (const goal of goals) {
        walk(goal.points, 1)
        for (const ind of goal.indicators) {
          const code = String(ind || '').match(/^\d+\.\d+/)?.[0] || ind
          if (code) indicators.add(code)
        }
      }
      return {
        goalCount: goals.length,
        pointCount: l1 + l2 + l3Plus,
        l1,
        l2,
        l3Plus,
        maxDepth,
        indicatorCount: indicators.size,
      }
    }

    highlightLiteracyText(text, query) {
      const safe = esc(text || '')
      const q = String(query || '').trim()
      if (!q) return safe
      const escapedPattern = q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
      return safe.replace(new RegExp(escapedPattern, 'gi'), match => `<mark class="flc-lit-mark">${match}</mark>`)
    }

    filterLiteracyPointTree(points, query, parentPath = '') {
      const q = String(query || '').trim().toLowerCase()
      const out = []
      ;(points || []).forEach((pt, idx) => {
        const path = parentPath ? `${parentPath}.${idx}` : String(idx)
        const children = this.filterLiteracyPointTree(pt.children || [], query, path)
        const selfMatch = !q ||
          String(pt.name || '').toLowerCase().includes(q) ||
          String(pt.description || '').toLowerCase().includes(q) ||
          String(pt.source || '').toLowerCase().includes(q)
        if (selfMatch || children.length) {
          out.push({
            ...pt,
            _path: path,
            _selfMatch: selfMatch,
            _children: children,
          })
        }
      })
      return out
    }

    filterLiteracyGoals(goals) {
      const q = String(this.literacyQuery || '').trim().toLowerCase()
      const byFilter = this.literacyFilter === 'all'
        ? goals
        : goals.filter(g => g.code === this.literacyFilter)

      return byFilter.flatMap(goal => {
        const goalMetaHaystack = [
          goal.code,
          goal.name,
          goal.description,
          goal.beamShort,
          goal.focus,
          ...(goal.indicators || []),
          ...(goal.courses || []),
        ].join(' ').toLowerCase()
        const goalMatches = !q || goalMetaHaystack.includes(q)
        const matchedPoints = this.filterLiteracyPointTree(goal.points, goalMatches ? '' : q)
        if (q && !goalMatches && !matchedPoints.length) return []
        return [{
          ...goal,
          _points: matchedPoints,
        }]
      })
    }

    applyLiteracyExpandMode(mode) {
      const goals = this.getLiteracyGoals()
      this.literacyCollapsed.clear()
      if (mode === 'goals') {
        for (const g of goals) this.literacyCollapsed.add(`goal:${g.code}`)
      } else if (mode === 'l1') {
        for (const g of goals) {
          ;(g.points || []).forEach((pt, idx) => {
            if (pt.children?.length) this.literacyCollapsed.add(`node:${g.code}:${idx}`)
          })
        }
      }
      this.updateLiteracyCatalog()
    }

    renderLiteracyCatalogBody(goals) {
      const filtered = this.filterLiteracyGoals(goals)
      const q = this.literacyQuery
      const searching = Boolean(q)
      const countTree = list => (list || []).reduce((sum, n) => sum + 1 + countTree(n._children), 0)
      const matchedPoints = filtered.reduce((sum, g) => sum + countTree(g._points), 0)

      if (!filtered.length) {
        return {
          status: '匹配 0 柱 · 0 个素质点',
          html: `
            <div class="flc-lit-empty">
              <p>未找到与“${esc(q)}”匹配的素质目标或素质点。</p>
              <button type="button" class="flc-lit-reset-btn" data-flc-lit-reset>重置筛选条件</button>
            </div>`,
        }
      }

      const status = `显示 ${filtered.length} 个素质目标 · ${matchedPoints} 个素质点`
      const levelLabels = ['', '一级素质点', '二级素质点', '三级素质点', '四级素质点', '五级素质点', '六级素质点']
      const locateIcon = '<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4"/></svg>'

      const rows = []
      for (const goal of filtered) {
        const goalKey = `goal:${goal.code}`
        const goalCollapsed = !searching && this.literacyCollapsed.has(goalKey)
        const shownCount = countTree(goal._points)

        rows.push(`
          <tr class="flc-lit-row flc-lit-row-goal ${goalCollapsed ? 'is-collapsed' : ''}" style="--pillar-color:${esc(goal.color)}">
            <td class="flc-lit-col-entity">
              <div class="flc-lit-goal-cell">
                <button type="button" class="flc-lit-chevron" data-flc-lit-toggle="${esc(goalKey)}" aria-expanded="${!goalCollapsed}" aria-label="${goalCollapsed ? '展开' : '收起'} ${esc(goal.name)}">
                  <span aria-hidden="true">${goalCollapsed ? '▸' : '▾'}</span>
                </button>
                <span class="flc-lit-code">${esc(goal.code)}</span>
                <div class="flc-lit-goal-titles">
                  <strong>${this.highlightLiteracyText(goal.name, q)}</strong>
                  <span class="flc-lit-goal-meta">
                    <em>${esc(goal.beamShort)}</em>
                    <i>${shownCount} 个素质点</i>
                  </span>
                </div>
              </div>
            </td>
            <td class="flc-lit-col-level">
              <span class="flc-lit-level-pill is-goal">素质目标</span>
            </td>
            <td class="flc-lit-col-desc">
              <p class="flc-lit-goal-summary">${this.highlightLiteracyText(goal.summary || goal.description, q)}</p>
              ${goal.basisLines.length ? `<div class="flc-lit-basis-lines">${goal.basisLines.map(line => `<span>${this.highlightLiteracyText(line, q)}</span>`).join('')}</div>` : ''}
            </td>
            <td class="flc-lit-col-meta">
              <div class="flc-lit-meta-stack">
                ${goal.indicators.length ? `<div class="flc-lit-tag-row">${goal.indicators.map(ind => `<span class="flc-lit-tag is-ind">${this.highlightLiteracyText(ind, q)}</span>`).join('')}</div>` : ''}
                ${goal.courses.length ? `<div class="flc-lit-tag-row">${goal.courses.map(crs => `<span class="flc-lit-tag is-course">${this.highlightLiteracyText(crs, q)}</span>`).join('')}</div>` : ''}
                <button type="button" class="flc-lit-locate" data-flc-lit-locate data-flc-lit-goal="${goal.index}" data-flc-lit-point="">${locateIcon}<span>定位图谱</span></button>
              </div>
            </td>
          </tr>`)

        if (goalCollapsed) continue

        const renderPointRows = (nodes, depth, parentLabel) => {
          nodes.forEach((node, idx) => {
            const isLast = idx === nodes.length - 1
            const hasChildren = Boolean(node._children?.length)
            const nodeKey = `node:${goal.code}:${node._path}`
            const collapsed = !searching && hasChildren && this.literacyCollapsed.has(nodeKey)
            const subCount = countTree(node._children)
            const levelClass = depth === 1 ? 'is-l1' : depth === 2 ? 'is-l2' : 'is-l3'

            rows.push(`
              <tr class="flc-lit-row flc-lit-row-point flc-lit-depth-${Math.min(depth, 3)} ${isLast ? 'is-last-sibling' : ''}" style="--pillar-color:${esc(goal.color)}">
                <td class="flc-lit-col-entity">
                  <div class="flc-lit-tree-cell flc-lit-indent-${Math.min(depth, 3)}">
                    <span class="flc-lit-branch-line" aria-hidden="true"></span>
                    ${hasChildren
                      ? `<button type="button" class="flc-lit-chevron is-sub" data-flc-lit-toggle="${esc(nodeKey)}" aria-expanded="${!collapsed}" aria-label="${collapsed ? '展开' : '收起'} ${esc(node.name)}"><span aria-hidden="true">${collapsed ? '▸' : '▾'}</span></button>`
                      : '<span class="flc-lit-leaf-dot" aria-hidden="true"></span>'}
                    <div class="flc-lit-node-name">
                      <span>${this.highlightLiteracyText(node.name, q)}</span>
                      ${hasChildren ? `<small class="flc-lit-subcount">+${subCount}</small>` : ''}
                    </div>
                  </div>
                </td>
                <td class="flc-lit-col-level">
                  <span class="flc-lit-level-pill ${levelClass}">${esc(levelLabels[depth] || `第 ${depth} 级`)}</span>
                </td>
                <td class="flc-lit-col-desc">
                  <p class="flc-lit-point-desc">${this.highlightLiteracyText(node.description || '暂无描述', q)}</p>
                </td>
                <td class="flc-lit-col-meta">
                  <div class="flc-lit-point-meta">
                    <span class="flc-lit-parent-chip" title="上级节点">${esc(parentLabel)}</span>
                    <button type="button" class="flc-lit-locate is-subtle" data-flc-lit-locate data-flc-lit-goal="${goal.index}" data-flc-lit-point="${esc(node._path)}">${locateIcon}<span>图谱</span></button>
                  </div>
                </td>
              </tr>`)

            if (hasChildren && !collapsed) {
              renderPointRows(node._children, depth + 1, node.name)
            }
          })
        }

        renderPointRows(goal._points, 1, goal.name)
      }

      return {
        status,
        html: `
          <div class="flc-lit-table-shell">
            <table class="flc-lit-tree-table">
              <thead>
                <tr>
                  <th scope="col" class="flc-lit-col-entity">脑图实体层级与名称</th>
                  <th scope="col" class="flc-lit-col-level">层级</th>
                  <th scope="col" class="flc-lit-col-desc">实体内涵与可观察行为描述</th>
                  <th scope="col" class="flc-lit-col-meta">指标映射 / 归属与定位</th>
                </tr>
              </thead>
              <tbody>
                ${rows.join('')}
              </tbody>
            </table>
          </div>`,
      }
    }

    renderLiteracySpotlightMarkup(goals) {
      if (!goals.length) return ''
      const activeIdx = Math.max(0, goals.findIndex(g => g.code === this.literacyActivePillar))
      const goal = goals[activeIdx] || goals[0]
      const prevGoal = goals[(activeIdx - 1 + goals.length) % goals.length]
      const nextGoal = goals[(activeIdx + 1) % goals.length]
      const locateIcon = '<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4"/></svg>'

      const renderSubNodes = (children, parentPath) => {
        if (!children?.length) {
          return '<div class="flc-lit-flow-leaf-note">一级独立行为观测点 · 直接对接教学与实践考核</div>'
        }
        return `
          <div class="flc-lit-flow-children">
            ${children.map((child, cIdx) => {
              const cPath = `${parentPath}.${cIdx}`
              const grandChildren = child.children || []
              return `
                <div class="flc-lit-child-card">
                  <div class="flc-lit-child-head">
                    <span class="flc-lit-level-pill is-l2">二级</span>
                    <strong>${esc(child.name)}</strong>
                    <button type="button" class="flc-lit-pin-btn" data-flc-lit-locate data-flc-lit-goal="${goal.index}" data-flc-lit-point="${esc(cPath)}" title="在上方图谱中定位">${locateIcon}<span>图谱</span></button>
                  </div>
                  <p>${esc(child.description || '')}</p>
                  ${grandChildren.length ? `
                    <div class="flc-lit-l3-list">
                      ${grandChildren.map((gc, gIdx) => {
                        const gPath = `${cPath}.${gIdx}`
                        return `
                          <div class="flc-lit-l3-item">
                            <div class="flc-lit-l3-head">
                              <span class="flc-lit-level-pill is-l3">三级细化</span>
                              <strong>${esc(gc.name)}</strong>
                              <button type="button" class="flc-lit-pin-btn" data-flc-lit-locate data-flc-lit-goal="${goal.index}" data-flc-lit-point="${esc(gPath)}" title="在上方图谱中定位">${locateIcon}</button>
                            </div>
                            <p>${esc(gc.description || '')}</p>
                          </div>`
                      }).join('')}
                    </div>` : ''}
                </div>`
            }).join('')}
          </div>`
      }

      const branchFlow = (goal.points || []).map((pt, idx) => {
        const subCount = (pt.children || []).reduce((s, c) => s + 1 + (c.children?.length || 0), 0)
        return `
          <article class="flc-lit-branch-row">
            <div class="flc-lit-l1-card">
              <div class="flc-lit-l1-top">
                <span class="flc-lit-l1-num">${String(idx + 1).padStart(2, '0')}</span>
                <span class="flc-lit-level-pill is-l1">一级分支${subCount ? ` · 含 ${subCount} 项细化` : ''}</span>
                <button type="button" class="flc-lit-pin-btn" data-flc-lit-locate data-flc-lit-goal="${goal.index}" data-flc-lit-point="${idx}" title="在上方图谱中定位">${locateIcon}<span>图谱</span></button>
              </div>
              <h4>${esc(pt.name)}</h4>
              <p>${esc(pt.description || '')}</p>
            </div>
            <div class="flc-lit-flow-link" aria-hidden="true"><span></span></div>
            ${renderSubNodes(pt.children, String(idx))}
          </article>`
      }).join('')

      return `
        <div class="flc-lit-spotlight" style="--pillar-color:${esc(goal.color)}">
          <nav class="flc-lit-spine" aria-label="八柱目录导航">
            <div class="flc-lit-spine-title">选择支柱 · 逐柱精读</div>
            ${goals.map(g => {
              const active = g.code === goal.code
              return `
                <button type="button" class="flc-lit-spine-item ${active ? 'is-active' : ''}" style="--item-color:${esc(g.color)}" data-flc-lit-spotlight="${esc(g.code)}" aria-current="${active ? 'true' : 'false'}">
                  <span class="flc-lit-spine-code">${esc(g.code)}</span>
                  <span class="flc-lit-spine-copy">
                    <strong>${esc(g.name)}</strong>
                    <small>${esc(g.beamShort)} · ${g.pointCount} 点</small>
                  </span>
                  <span class="flc-lit-spine-arrow" aria-hidden="true">›</span>
                </button>`
            }).join('')}
          </nav>

          <article class="flc-lit-stage" aria-live="polite">
            <div class="flc-lit-stage-watermark" aria-hidden="true">${esc(goal.code)}</div>
            <header class="flc-lit-stage-head">
              <div class="flc-lit-stage-top">
                <span class="flc-lit-stage-beam">${esc(goal.beamShort)} · 第 ${activeIdx + 1} / ${goals.length} 柱</span>
                <button type="button" class="flc-lit-locate is-stage" data-flc-lit-locate data-flc-lit-goal="${goal.index}" data-flc-lit-point="">${locateIcon}<span>在图谱中定位</span></button>
              </div>
              <h3>${esc(goal.name)}</h3>
              <p class="flc-lit-stage-summary">${esc(goal.summary || goal.description)}</p>
              ${goal.indicators.length || goal.courses.length ? `
                <div class="flc-lit-stage-meta">
                  ${goal.indicators.length ? `
                    <div class="flc-lit-stage-group">
                      <span>毕业指标</span>
                      <div>${goal.indicators.map(ind => `<em class="flc-lit-tag is-ind">${esc(ind)}</em>`).join('')}</div>
                    </div>` : ''}
                  ${goal.courses.length ? `
                    <div class="flc-lit-stage-group">
                      <span>支撑课程</span>
                      <div>${goal.courses.map(crs => `<em class="flc-lit-tag is-course">${esc(crs)}</em>`).join('')}</div>
                    </div>` : ''}
                </div>` : ''}
            </header>

            <div class="flc-lit-branches" aria-label="${esc(goal.name)} 脑图分支明细">
              ${branchFlow}
            </div>

            <footer class="flc-lit-stage-foot">
              <button type="button" class="flc-lit-pager" data-flc-lit-spotlight="${esc(prevGoal.code)}">
                <span>← 上一柱</span>
                <strong>${esc(prevGoal.code)} ${esc(prevGoal.name)}</strong>
              </button>
              <div class="flc-lit-dots" role="tablist" aria-label="切换素质支柱">
                ${goals.map(g => `<button type="button" class="${g.code === goal.code ? 'is-active' : ''}" data-flc-lit-spotlight="${esc(g.code)}" aria-label="查看 ${esc(g.code)} ${esc(g.name)}"></button>`).join('')}
              </div>
              <button type="button" class="flc-lit-pager is-next" data-flc-lit-spotlight="${esc(nextGoal.code)}">
                <span>下一柱 →</span>
                <strong>${esc(nextGoal.code)} ${esc(nextGoal.name)}</strong>
              </button>
            </footer>
          </article>
        </div>`
    }

    renderLiteracyTreeViewMarkup(goals, stats) {
      const catalog = this.renderLiteracyCatalogBody(goals)
      return `
        <div class="flc-lit-toolbar">
          <div class="flc-lit-pills" role="group" aria-label="按素质目标筛选">
            <button type="button" class="flc-lit-filter-pill ${this.literacyFilter === 'all' ? 'is-active' : ''}" data-flc-lit-filter="all" aria-pressed="${this.literacyFilter === 'all'}">
              全部八柱 <em>${stats.pointCount}</em>
            </button>
            ${goals.map(g => `
              <button type="button" class="flc-lit-filter-pill ${this.literacyFilter === g.code ? 'is-active' : ''}" style="--pillar-color:${esc(g.color)}" data-flc-lit-filter="${esc(g.code)}" aria-pressed="${this.literacyFilter === g.code}">
                <i class="flc-lit-dot" aria-hidden="true"></i>${esc(g.code)} ${esc(g.name)} <em>${g.pointCount}</em>
              </button>`).join('')}
          </div>

          <div class="flc-lit-controls">
            <label class="flc-lit-search">
              <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>
              <input type="search" data-flc-lit-search value="${esc(this.literacyQuery)}" placeholder="检索实体名称、行为描述、指标点或支撑课程…" aria-label="检索素质实体" />
            </label>

            <div class="flc-lit-control-right">
              <span class="flc-lit-status" data-flc-lit-status role="status">${esc(catalog.status)}</span>
              <div class="flc-lit-expand-group" data-flc-lit-expand-group>
                <button type="button" data-flc-lit-expand="all">全部展开</button>
                <button type="button" data-flc-lit-expand="l1">收起至一级</button>
                <button type="button" data-flc-lit-expand="goals">仅看八柱</button>
              </div>
            </div>
          </div>
        </div>
        <div class="flc-lit-catalog-body" data-flc-literacy-catalog>
          ${catalog.html}
        </div>`
    }

    updateLiteracyCatalog() {
      const goals = this.getLiteracyGoals()
      const result = this.renderLiteracyCatalogBody(goals)
      const host = this.querySelector('[data-flc-literacy-catalog]')
      if (host) host.innerHTML = result.html
      const statusEl = this.querySelector('[data-flc-lit-status]')
      if (statusEl) statusEl.textContent = result.status

      this.querySelectorAll('[data-flc-lit-filter]').forEach(btn => {
        const active = btn.dataset.flcLitFilter === this.literacyFilter
        btn.classList.toggle('is-active', active)
        btn.setAttribute('aria-pressed', String(active))
      })
    }

    updateLiteracyExplorer() {
      const goals = this.getLiteracyGoals()
      const stats = this.computeLiteracyStats(goals)
      const host = this.querySelector('[data-flc-literacy-explorer]')
      if (host) {
        host.innerHTML = this.literacyView === 'tree'
          ? this.renderLiteracyTreeViewMarkup(goals, stats)
          : this.renderLiteracySpotlightMarkup(goals)
      }
      this.querySelectorAll('[data-flc-lit-view]').forEach(btn => {
        const active = btn.dataset.flcLitView === this.literacyView
        btn.classList.toggle('is-active', active)
        btn.setAttribute('aria-pressed', String(active))
      })
    }

    renderLiteracyCenterMarkup() {
      const meta = this.data.literacyMeta || {}
      const goals = this.getLiteracyGoals()
      const stats = this.computeLiteracyStats(goals)
      const beams = Array.isArray(meta.beams) ? meta.beams : []
      const goalByCode = new Map(goals.map(g => [g.code, g]))
      const beamVerbs = ['统筹', '联结', '贯通', '融合']

      const beamClauses = beams.map((beam, idx) => {
        const memberGoals = (beam.pillars || []).map(code => goalByCode.get(code)).filter(Boolean)
        const beamPoints = memberGoals.reduce((sum, g) => sum + g.pointCount, 0)
        const sharePct = stats.pointCount ? Math.round((beamPoints / stats.pointCount) * 100) : 0
        const pillarNames = memberGoals.map(g => `${esc(g.code)} ${esc(g.name)}`).join('、')
        const verb = beamVerbs[idx] || '涵盖'
        const clause = beam.clause || beam.summary || ''
        return `以“${esc(beam.name)}”（占 ${sharePct}%）${verb}${pillarNames}，${esc(clause)}`
      }).join('；')

      const explorerHtml = this.literacyView === 'tree'
        ? this.renderLiteracyTreeViewMarkup(goals, stats)
        : this.renderLiteracySpotlightMarkup(goals)

      return `
        <div class="flc-lit-screens">
          <section class="flc-lit-screen-hero" data-flc-lit-hero-screen aria-label="专业素养中心图谱主屏">
            <header class="flc-lit-hero-head">
              <h1 ${this.inlineEditAttrs('subpage:literacy:title', meta.title || '专业素养中心', { label: '编辑专业素养中心标题' })}>${esc(this.savedText('subpage:literacy:title', meta.title || '专业素养中心'))}</h1>
              <p ${this.inlineEditAttrs('subpage:literacy:desc', meta.lead || '', { multiline: true, label: '编辑专业素养中心说明' })}>${esc(this.savedText('subpage:literacy:desc', meta.lead || ''))}</p>
            </header>

            <div class="flc-literacy-graph-card" data-flc-literacy-graph-card aria-label="素质目标四梁八柱交互图谱">
              <quality-goal-graph data-presentation="results" embed-scroll major-name="内蒙古大学 · 生物制造专业"></quality-goal-graph>
            </div>

            <div class="flc-lit-scroll-cue">
              <button type="button" data-flc-lit-scroll-detail>
                <span>向下翻阅 · 四梁总览与八柱档案</span>
                <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>
              </button>
            </div>
          </section>

          <section class="flc-lit-screen-detail" data-flc-lit-detail-screen aria-label="素养体系深度解读屏">
            <div class="flc-page-wrap flc-literacy-detail-wrap">
              <section class="flc-lit-synthesis" aria-labelledby="flc-lit-synthesis-title">
                <div class="flc-lit-syn-head">
                  <div>
                    <h2 id="flc-lit-synthesis-title" ${this.inlineEditAttrs('subpage:literacy:synthesis-title', '四梁统领、八柱协同的育人格局', { label: '编辑素养体系总览标题' })}>${esc(this.savedText('subpage:literacy:synthesis-title', '四梁统领、八柱协同的育人格局'))}</h2>
                  </div>
                  <dl class="flc-lit-metrics-strip" aria-label="体系结构数据">
                    <div><dt>素质目标</dt><dd>${stats.goalCount}<em>柱</em></dd></div>
                    <div><dt>层级素质点</dt><dd>${stats.pointCount}<em>项</em></dd></div>
                    <div><dt>毕业要求</dt><dd>${stats.indicatorCount || 11}<em>指标</em></dd></div>
                    <div><dt>脑图纵深</dt><dd>${stats.maxDepth || 3}<em>级</em></dd></div>
                  </dl>
                </div>

                <div class="flc-lit-briefing" aria-label="专业素养体系总结">
                  <p>本专业素养体系以“立德树人”为根本任务、以社会主义核心价值观为引领，依托内蒙古大学国家“双一流”生物学学科与北疆绿色乳业、草原畜牧及生物医药产业基础，构建起“四梁统领、八柱协同”的育人格局——将 ${stats.goalCount} 项宏观素质目标逐级拆解为 ${stats.pointCount} 项可观察、可教学、可核验的树状素质点（最深至第 ${stats.maxDepth || 3} 级“异常数据如实复核”），并与 ${stats.indicatorCount || 11} 项毕业要求指标点及 165 学分课程体系、49.5 学分实践环节精准映射。</p>
                  ${beamClauses ? `<p>在育人脉络上，四大主梁各司其职、互为支撑：${beamClauses}。</p>` : ''}
                  <p>整套体系并非脱离专业教学的抽象口号，而是将思政引领、生物安全伦理、GMP 质量责任以及“零废弃发酵”“节水型循环冷却”等区域真需求自然嵌入每一次实验记录与工艺参数决策之中，形成“目标可拆解、课程有载体、过程可观测、达成可核验”的闭环机制，持续支撑教研团队开展课程思政对标、学情诊断与人才培养质量改进。</p>
                </div>
              </section>

              <section class="flc-lit-explorer-sec" data-flc-literacy-explorer-section aria-labelledby="flc-lit-explorer-title">
                <div class="flc-lit-exp-head">
                  <div>
                    <h2 id="flc-lit-explorer-title" ${this.inlineEditAttrs('subpage:literacy:explorer-title', '八柱脑图脉络与实体档案', { label: '编辑素养实体档案标题' })}>${esc(this.savedText('subpage:literacy:explorer-title', '八柱脑图脉络与实体档案'))}</h2>
                  </div>
                  <div class="flc-lit-exp-actions">
                    <div class="flc-lit-view-switch" role="group" aria-label="实体展示形式切换">
                      <button type="button" class="${this.literacyView === 'spotlight' ? 'is-active' : ''}" data-flc-lit-view="spotlight" aria-pressed="${this.literacyView === 'spotlight'}">八柱漫游</button>
                      <button type="button" class="${this.literacyView === 'tree' ? 'is-active' : ''}" data-flc-lit-view="tree" aria-pressed="${this.literacyView === 'tree'}">全量树表</button>
                    </div>
                    <button type="button" class="flc-lit-back-top" data-flc-lit-scroll-graph>
                      <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m18 15-6-6-6 6"/></svg>
                      <span>返回图谱</span>
                    </button>
                  </div>
                </div>

                <div data-flc-literacy-explorer>${explorerHtml}</div>
              </section>
            </div>
          </section>
        </div>`
    }

    get talentPdfUrl() {
      const plan = this.data.talentPlan || {}
      return `${this.assetBase}${plan.pdf || ''}`
    }

    renderTalentPlanMarkup() {
      const { school = {}, goals = [], graduationRequirements = [], talentPlan: plan = {} } = this.data
      const credits = school.creditBreakdown || []
      const totalCredits = credits.reduce((sum, c) => sum + Number(c.credits || 0), 0) || school.totalCredits || 165
      const palette = ['#3b82f6', '#06b6d4', '#8b5cf6', '#10b981', '#f59e0b']
      const reqTones = ['up', 'mid', 'down']
      const reqCards = graduationRequirements
        .filter(r => r.id !== 'req:4' && r.name !== '就业导向能力要求')
        .map((r, i) => ({
          name: r.name,
          short: r.name,
          count: (r.indicators || []).length,
          summary: r.summary || '',
          tone: reqTones[i % reqTones.length],
        }))
      const totalIndicators = reqCards.reduce((sum, r) => sum + r.count, 0)
      const pdfUrl = this.talentPdfUrl
      const icon = {
        pdf: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v11M7 10.5 12 15.5l5-5"/><path d="M5 19.5h14"/></svg>',
        open: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 4h6v6M20 4l-8.5 8.5"/><path d="M18 14v4.5A1.5 1.5 0 0 1 16.5 20h-11A1.5 1.5 0 0 1 4 18.5v-11A1.5 1.5 0 0 1 5.5 6H10"/></svg>',
        prev: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 15 6-6 6 6"/></svg>',
        next: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>',
        minus: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 12h12"/></svg>',
        plus: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 12h12M12 6v12"/></svg>',
        fit: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9V5.5A1.5 1.5 0 0 1 5.5 4H9M15 4h3.5A1.5 1.5 0 0 1 20 5.5V9M20 15v3.5a1.5 1.5 0 0 1-1.5 1.5H15M9 20H5.5A1.5 1.5 0 0 1 4 18.5V15"/></svg>',
      }

      return `
        <div class="flc-tp">
          <header class="flc-tp-head">
            <div class="flc-tp-head-copy">
              <h1 ${this.inlineEditAttrs('subpage:talent:title', plan.title || '人才培养方案', { label: '编辑人才培养方案标题' })}>${esc(this.savedText('subpage:talent:title', plan.title || '人才培养方案'))}</h1>
              <p ${this.inlineEditAttrs('subpage:talent:desc', plan.positioning || '', { multiline: true, label: '编辑人才培养方案说明' })}>${esc(this.savedText('subpage:talent:desc', plan.positioning || ''))}</p>
            </div>
          </header>

          <div class="flc-tp-layout">
            <aside class="flc-tp-summary" data-flc-tp-summary tabindex="0" aria-label="人才培养方案要点">
              <section class="flc-tp-keys" aria-label="方案关键信息">
                <div><strong>${esc(totalCredits)}</strong><span>毕业学分</span></div>
                <div><strong>4<em>年</em></strong><span>学制</span></div>
              </section>

              <section class="flc-tp-block" aria-labelledby="flc-tp-goal-title">
                <h2 id="flc-tp-goal-title">培养目标</h2>
                <ol class="flc-tp-goal-list">
                  ${goals.map((g, i) => `<li><b>${i + 1}</b><span>${esc(g.title)}</span></li>`).join('')}
                </ol>
              </section>

              <section class="flc-tp-block" aria-labelledby="flc-tp-credit-title">
                <h2 id="flc-tp-credit-title">学分构成</h2>
                <div class="flc-tp-stack" role="img" aria-label="学分构成：${esc(credits.map(c => `${c.name}${c.credits}学分`).join('，'))}">
                  ${credits.map((c, i) => `<span style="flex:${Number(c.credits)};--tp-color:${palette[i % palette.length]}"></span>`).join('')}
                </div>
                <ul class="flc-tp-legend">
                  ${credits.map((c, i) => `<li style="--tp-color:${palette[i % palette.length]}"><i aria-hidden="true"></i><span>${esc(c.name)}</span><b>${esc(c.credits)}</b></li>`).join('')}
                </ul>
              </section>

              <section class="flc-tp-block" aria-labelledby="flc-tp-req-title">
                <h2 id="flc-tp-req-title">毕业要求 · ${esc(totalIndicators)} 项指标点</h2>
                <div class="flc-tp-dir-grid">
                  ${reqCards.map(r => `<div class="flc-tp-dir" data-tone="${esc(r.tone)}" title="${esc(r.name)}：${esc(r.summary)}"><strong>${esc(r.count)}<em>项</em></strong><span>${esc(r.short)}</span></div>`).join('')}
                </div>
              </section>
            </aside>

            <section class="flc-tp-viewer" aria-label="人才培养方案原文">
              <div class="flc-tp-toolbar" role="toolbar" aria-label="方案原文阅读工具">
                <div class="flc-tp-file">
                  <span class="flc-tp-file-badge">PDF</span>
                  <div><strong>${esc(plan.title || '')}</strong><small data-flc-tp-meta>正在加载原文…</small></div>
                </div>
                <div class="flc-tp-tools">
                <div class="flc-tp-controls" data-flc-tp-controls>
                  <button type="button" class="flc-tp-icon-btn" data-flc-tp-page="prev" aria-label="上一页" disabled>${icon.prev}</button>
                  <span class="flc-tp-pageno" aria-live="polite"><b data-flc-tp-current>1</b> / <span data-flc-tp-total>–</span></span>
                  <button type="button" class="flc-tp-icon-btn" data-flc-tp-page="next" aria-label="下一页" disabled>${icon.next}</button>
                  <i class="flc-tp-divider" aria-hidden="true"></i>
                  <button type="button" class="flc-tp-icon-btn" data-flc-tp-zoom="out" aria-label="缩小">${icon.minus}</button>
                  <span class="flc-tp-zoom" data-flc-tp-zoom-label>100%</span>
                  <button type="button" class="flc-tp-icon-btn" data-flc-tp-zoom="in" aria-label="放大">${icon.plus}</button>
                  <button type="button" class="flc-tp-icon-btn" data-flc-tp-zoom="fit" aria-label="适合宽度" title="适合宽度">${icon.fit}</button>
                </div>
                <a class="flc-tp-btn is-primary" href="${esc(pdfUrl)}" download="${esc(plan.downloadName || 'talent-plan.pdf')}">${icon.pdf}<span>下载 PDF</span></a>
                </div>
              </div>
              <div class="flc-tp-canvas" data-flc-tp-canvas tabindex="0" aria-label="方案原文页面">
                <div class="flc-tp-loading" data-flc-tp-loading><i aria-hidden="true"></i><span>正在加载方案原文…</span></div>
              </div>
            </section>
          </div>
        </div>`
    }

    loadTalentPdfLib() {
      if (root.TalentPlanPDF) return Promise.resolve(root.TalentPlanPDF)
      // The bundled reader relies on recent built-ins; fill them for older Chromium/Safari builds.
      const fill = (obj, name, fn) => { if (obj && !obj[name]) Object.defineProperty(obj, name, { value: fn, configurable: true, writable: true }) }
      ;[Map.prototype, WeakMap.prototype].forEach(proto => {
        fill(proto, 'getOrInsert', function (key, value) { if (!this.has(key)) this.set(key, value); return this.get(key) })
        fill(proto, 'getOrInsertComputed', function (key, compute) { if (!this.has(key)) this.set(key, compute(key)); return this.get(key) })
      })
      fill(Math, 'sumPrecise', iterable => { let sum = 0; for (const n of iterable) sum += n; return sum })
      fill(Promise, 'withResolvers', function () { let resolve, reject; const promise = new this((a, b) => { resolve = a; reject = b }); return { promise, resolve, reject } })
      fill(Promise, 'try', function (fn, ...args) { return new this(resolve => resolve(fn(...args))) })
      fill(Uint8Array, 'fromBase64', str => Uint8Array.from(atob(str), ch => ch.charCodeAt(0)))
      fill(Uint8Array.prototype, 'toHex', function () { return Array.from(this, b => b.toString(16).padStart(2, '0')).join('') })
      if (!root.__flcPdfLibPromise) {
        const base = root.location.protocol === 'file:' ? './public/document-readers/' : new URL('./document-readers/', document.baseURI).href
        root.__flcPdfLibPromise = new Promise((resolve, reject) => {
          const script = document.createElement('script')
          script.src = `${base}pdf-reader.js`
          script.onload = () => (root.TalentPlanPDF ? resolve(root.TalentPlanPDF) : reject(new Error('reader unavailable')))
          script.onerror = () => { script.remove(); reject(new Error('reader load failed')) }
          document.head.append(script)
        }).catch(error => { root.__flcPdfLibPromise = null; throw error })
      }
      return root.__flcPdfLibPromise
    }

    async initTalentPlanViewer() {
      const canvasHost = this.querySelector('[data-flc-tp-canvas]')
      if (!canvasHost) return
      const token = {}
      this._tp = { token, doc: null, pages: [], current: 1, scale: 1, fit: true, baseWidth: 595, chapterPages: {} }
      const tp = this._tp
      try {
        const lib = await this.loadTalentPdfLib()
        if (this._tp !== tp) return
        const task = lib.getDocument({ url: this.talentPdfUrl, isEvalSupported: false, useWorkerFetch: false })
        tp.task = task
        const doc = await task.promise
        if (this._tp !== tp) { doc.destroy(); return }
        tp.doc = doc
        const first = await doc.getPage(1)
        if (this._tp !== tp) return
        const vp = first.getViewport({ scale: 1 })
        tp.baseWidth = vp.width
        tp.baseHeight = vp.height
        canvasHost.innerHTML = ''
        for (let i = 1; i <= doc.numPages; i++) {
          const pageEl = document.createElement('div')
          pageEl.className = 'flc-tp-page'
          pageEl.dataset.page = String(i)
          pageEl.setAttribute('role', 'img')
          pageEl.setAttribute('aria-label', `方案原文第 ${i} 页`)
          pageEl.innerHTML = `<canvas></canvas><span class="flc-tp-page-no">${i}</span>`
          canvasHost.appendChild(pageEl)
          tp.pages.push({ el: pageEl, rendered: 0, task: null, ratio: vp.height / vp.width })
        }
        this.querySelector('[data-flc-tp-total]').textContent = String(doc.numPages)
        this.querySelector('[data-flc-tp-meta]').textContent = `共 ${doc.numPages} 页 · 内蒙古大学 ${this.data.school?.college || ''}`
        this.tpApplyScale()
        tp.observer = new IntersectionObserver(entries => {
          entries.forEach(entry => {
            if (entry.isIntersecting) this.tpRenderPage(Number(entry.target.dataset.page))
          })
        }, { root: canvasHost, rootMargin: '600px 0px' })
        tp.pages.forEach(p => tp.observer.observe(p.el))
        tp.onScroll = () => this.tpUpdateCurrent()
        canvasHost.addEventListener('scroll', tp.onScroll, { passive: true })
        tp.resizeObserver = new ResizeObserver(() => {
          if (!tp.fit) return
          clearTimeout(tp.resizeTimer)
          tp.resizeTimer = setTimeout(() => { if (this._tp === tp) this.tpApplyScale() }, 120)
        })
        tp.resizeObserver.observe(canvasHost)
        this.tpUpdateCurrent()
        this.tpIndexChapters()
      } catch (error) {
        if (this._tp !== tp) return
        this.tpFallback()
      }
    }

    tpFallback() {
      const canvasHost = this.querySelector('[data-flc-tp-canvas]')
      if (!canvasHost) return
      canvasHost.classList.add('is-native')
      canvasHost.innerHTML = `<iframe class="flc-tp-frame" src="${esc(this.talentPdfUrl)}#toolbar=0&navpanes=0&view=FitH" title="${esc(this.data.talentPlan?.title || '人才培养方案')}"></iframe>`
      const controls = this.querySelector('[data-flc-tp-controls]')
      if (controls) controls.hidden = true
      const meta = this.querySelector('[data-flc-tp-meta]')
      if (meta) meta.textContent = '原文 PDF · 使用浏览器阅读器浏览'
    }

    tpFitScale() {
      const tp = this._tp
      const host = this.querySelector('[data-flc-tp-canvas]')
      if (!tp || !host) return 1
      const available = Math.max(240, host.clientWidth - 48)
      return Math.max(0.4, Math.min(2.2, Math.min(available, 920) / tp.baseWidth))
    }

    tpApplyScale() {
      const tp = this._tp
      const host = this.querySelector('[data-flc-tp-canvas]')
      if (!tp || !host || !tp.pages.length) return
      const anchor = tp.current
      if (tp.fit) tp.scale = this.tpFitScale()
      const width = Math.round(tp.baseWidth * tp.scale)
      tp.pages.forEach(p => {
        p.el.style.width = `${width}px`
        p.el.style.height = `${Math.round(width * p.ratio)}px`
        if (p.rendered && Math.abs(p.rendered - tp.scale) > 0.001) p.stale = true
      })
      const label = this.querySelector('[data-flc-tp-zoom-label]')
      if (label) label.textContent = `${Math.round(tp.scale * 100)}%`
      const out = this.querySelector('[data-flc-tp-zoom="out"]')
      const inn = this.querySelector('[data-flc-tp-zoom="in"]')
      if (out) out.disabled = tp.scale <= 0.5
      if (inn) inn.disabled = tp.scale >= 2.2
      this.tpScrollToPage(anchor, 'auto')
      // Re-render visible pages at the new scale.
      const top = host.scrollTop
      const bottom = top + host.clientHeight
      tp.pages.forEach((p, i) => {
        const el = p.el
        if (el.offsetTop + el.offsetHeight >= top - 600 && el.offsetTop <= bottom + 600) this.tpRenderPage(i + 1)
      })
    }

    async tpRenderPage(num) {
      const tp = this._tp
      if (!tp?.doc) return
      const entry = tp.pages[num - 1]
      if (!entry || (entry.rendered && !entry.stale) || entry.busy) return
      entry.busy = true
      let ok = false
      try {
        const page = await tp.doc.getPage(num)
        if (this._tp !== tp) return
        const scale = tp.scale
        const dpr = Math.min(2.5, root.devicePixelRatio || 1)
        const viewport = page.getViewport({ scale: scale * dpr })
        const canvas = document.createElement('canvas')
        canvas.width = Math.floor(viewport.width)
        canvas.height = Math.floor(viewport.height)
        const task = page.render({ canvasContext: canvas.getContext('2d'), viewport })
        entry.task = task
        await task.promise
        if (this._tp !== tp) return
        entry.el.querySelector('canvas')?.replaceWith(canvas)
        entry.el.classList.add('is-ready')
        entry.rendered = scale
        entry.stale = Math.abs(scale - tp.scale) > 0.001
        ok = true
      } catch { /* cancelled or failed render keeps placeholder */ } finally {
        entry.busy = false
        entry.task = null
        if (ok && this._tp === tp && entry.stale) {
          entry.rendered = 0
          const host = this.querySelector('[data-flc-tp-canvas]')
          const el = entry.el
          if (host && el.offsetTop + el.offsetHeight >= host.scrollTop - 600 && el.offsetTop <= host.scrollTop + host.clientHeight + 600) this.tpRenderPage(num)
        }
      }
    }

    tpUpdateCurrent() {
      const tp = this._tp
      const host = this.querySelector('[data-flc-tp-canvas]')
      if (!tp || !host || !tp.pages.length) return
      const probe = host.scrollTop + host.clientHeight * 0.35
      let current = 1
      tp.pages.forEach((p, i) => { if (p.el.offsetTop <= probe) current = i + 1 })
      tp.current = current
      const cur = this.querySelector('[data-flc-tp-current]')
      if (cur) cur.textContent = String(current)
      const prev = this.querySelector('[data-flc-tp-page="prev"]')
      const next = this.querySelector('[data-flc-tp-page="next"]')
      if (prev) prev.disabled = current <= 1
      if (next) next.disabled = current >= tp.pages.length
      let activeChapter = null
      ;(this.data.talentPlan?.chapters || []).forEach(c => {
        const pg = tp.chapterPages[c.id]
        if (pg && pg <= current) activeChapter = c.id
      })
      this.querySelectorAll('.flc-tp-chapters [data-flc-tp-chapter]').forEach(btn => {
        const on = btn.dataset.flcTpChapter === activeChapter
        btn.classList.toggle('is-active', on)
        if (on) btn.setAttribute('aria-current', 'true')
        else btn.removeAttribute('aria-current')
      })
    }

    tpScrollToPage(num, behavior) {
      const tp = this._tp
      const host = this.querySelector('[data-flc-tp-canvas]')
      if (!tp || !host || !tp.pages.length) return
      const target = tp.pages[clampIndex(num - 1, tp.pages.length - 1)]
      host.scrollTo({ top: Math.max(0, target.el.offsetTop - 20), behavior: behavior || (reducedMotion() ? 'auto' : 'smooth') })
      if (behavior === 'auto') this.tpUpdateCurrent()
    }

    tpZoom(mode) {
      const tp = this._tp
      if (!tp?.doc) return
      if (mode === 'fit') {
        tp.fit = true
      } else {
        tp.fit = false
        const step = mode === 'in' ? 0.1 : -0.1
        tp.scale = Math.max(0.5, Math.min(2.2, Math.round((tp.scale + step) * 10) / 10))
      }
      this.tpApplyScale()
    }

    async tpIndexChapters() {
      const tp = this._tp
      const chapters = this.data.talentPlan?.chapters || []
      if (!tp?.doc || !chapters.length) return
      const norm = s => String(s).normalize('NFKC').replace(/\s+/g, '')
      for (let i = 1; i <= tp.doc.numPages; i++) {
        try {
          const page = await tp.doc.getPage(i)
          const content = await page.getTextContent()
          if (this._tp !== tp) return
          const text = norm(content.items.map(item => item.str || '').join(''))
          chapters.forEach(c => {
            if (!tp.chapterPages[c.id] && text.includes(norm(c.match))) tp.chapterPages[c.id] = i
          })
        } catch { /* skip unreadable page */ }
      }
      if (this._tp !== tp) return
      this.querySelectorAll('.flc-tp-chapters [data-flc-tp-chapter]').forEach(btn => {
        const pg = tp.chapterPages[btn.dataset.flcTpChapter]
        btn.disabled = !pg
        const small = btn.querySelector('[data-flc-tp-chapter-page]')
        if (small) small.textContent = pg ? `P${pg}` : ''
      })
      this.tpUpdateCurrent()
    }

    tpGoToChapter(id) {
      const chapter = (this.data.talentPlan?.chapters || []).find(c => c.id === id)
      const frame = this.querySelector('.flc-tp-frame')
      if (frame) {
        if (chapter?.page) frame.src = `${this.talentPdfUrl}#page=${chapter.page}&toolbar=0&navpanes=0&view=FitH`
        return
      }
      const tp = this._tp
      const page = tp?.chapterPages?.[id] || chapter?.page
      if (page) {
        this.tpScrollToPage(page)
        return
      }
      if (!tp?.doc) return
      // Chapter index still building: jump once indexing resolves.
      clearTimeout(tp.pendingJump)
      tp.pendingJump = setTimeout(() => { if (this._tp === tp && tp.chapterPages[id]) this.tpScrollToPage(tp.chapterPages[id]) }, 600)
    }

    destroyTalentPlan() {
      const tp = this._tp
      if (!tp) return
      this._tp = null
      clearTimeout(tp.resizeTimer)
      clearTimeout(tp.pendingJump)
      tp.observer?.disconnect()
      tp.resizeObserver?.disconnect()
      tp.pages.forEach(p => { try { p.task?.cancel() } catch { /* ignore */ } })
      try { tp.doc ? tp.doc.destroy() : tp.task?.destroy() } catch { /* ignore */ }
    }

    renderSharingCenterMarkup() {
      const data = this.data.openSharingShowcase
      return `
        <div class="flc-page-wrap">
          <header class="flc-page-head">
            <div>
              <h1 ${this.inlineEditAttrs('subpage:sharing:title', data.title, { label: '编辑开放共享中心标题' })}>${esc(this.savedText('subpage:sharing:title', data.title))}</h1>
              <p ${this.inlineEditAttrs('subpage:sharing:desc', data.subtitle, { multiline: true, label: '编辑开放共享中心说明' })}>${esc(this.savedText('subpage:sharing:desc', data.subtitle))}</p>
            </div>
            <span class="flc-status-pill">${esc(data.status)}</span>
          </header>
          <div class="flc-showcase-grid">
            ${(data.cards || []).map(card => `
              <article class="flc-showcase-card">
                <span class="flc-badge">${esc(card.badge)}</span>
                <h3>${esc(card.title)}</h3>
                <p>${esc(card.desc)}</p>
                <div class="flc-showcase-metrics">
                  ${card.metrics.map(m => `<span>${esc(m)}</span>`).join('')}
                </div>
              </article>`).join('')}
          </div>
        </div>`
    }

    renderDecisionCenterMarkup(subId = 'decision-overview') {
      const data = this.data.dataDecisionShowcase || {}
      const mods = data.modules || data.panels || []
      return `
        <div class="flc-page-wrap" data-dc-fallback="${esc(subId)}">
          <header class="flc-page-head">
            <div>
              <h1 ${this.inlineEditAttrs('subpage:decision:title', data.title || '数据决策中心', { label: '编辑数据决策中心标题' })}>${esc(this.savedText('subpage:decision:title', data.title || '数据决策中心'))}</h1>
              <p ${this.inlineEditAttrs('subpage:decision:desc', data.subtitle || '', { multiline: true, label: '编辑数据决策中心说明' })}>${esc(this.savedText('subpage:decision:desc', data.subtitle || ''))}</p>
            </div>
            <span class="flc-status-pill">${esc(data.status || '')}</span>
          </header>
          <div class="flc-decision-kpis">
            ${(data.kpis || []).map(k => `
              <article class="flc-decision-kpi">
                <span>${esc(k.label)}</span>
                <strong>${esc(k.value)}</strong>
                <small>${esc(k.note)}</small>
              </article>`).join('')}
          </div>
          <div class="flc-showcase-grid">
            ${mods.map(p => `
              <article class="flc-showcase-card">
                <span class="flc-badge">决策分析模块</span>
                <h3>${esc(p.title)}</h3>
                <p>${esc(p.desc)}</p>
                <div class="flc-showcase-metrics">
                  <span>${esc(p.state)}</span>
                </div>
              </article>`).join('')}
          </div>
        </div>`
    }

    openTeacherModal(teacherId) {
      const teacher = (this.data.teachers || []).find(t => t.id === teacherId)
      if (!teacher) return
      const avatarHtml = teacher.photo
        ? `<div class="flc-teacher-avatar has-photo is-lg"><img class="flc-teacher-photo" src="${esc(`${this.assetBase}${teacher.photo}`)}" alt="${esc(teacher.name)}教授肖像" /></div>`
        : `<div class="flc-teacher-avatar is-lg" style="--flc-accent:${esc(teacher.accent)}">${esc(teacher.initials)}</div>`
      this.openDetailModal(
        `${teacher.name} · ${teacher.title}`,
        `
          <div class="flc-modal-teacher-head">
            ${avatarHtml}
            <div class="flc-modal-meta">
              <span class="flc-badge">${esc(teacher.badge)}</span>
              <span>${esc(teacher.department)}</span>
            </div>
          </div>
          <p class="flc-modal-block"><strong>研究方向：</strong>${esc(teacher.research)}</p>
          <div class="flc-modal-block">
            <strong>代表性成果与教学贡献：</strong>
            <ul>${teacher.highlights.map(h => `<li>${esc(h)}</li>`).join('')}</ul>
          </div>
          <div class="flc-modal-block">
            <strong>关联主讲课程：</strong>
            <div class="flc-teacher-courses">${teacher.courses.map(c => `<span>${esc(c)}</span>`).join('')}</div>
          </div>
          <p class="flc-modal-source">${esc(teacher.source)}</p>
        `
      )
    }

    openCourseModal(code) {
      const course = (this.data.courses || []).find(c => c.code === code)
      if (!course) return
      const coverBanner = course.cover
        ? `<div class="flc-modal-cover" data-direction="${esc(course.direction)}">
            <img src="${esc(`${this.assetBase}${course.cover}`)}" alt="${esc(course.name)}课程封面" onerror="this.remove()" />
            <div class="flc-modal-cover-overlay">
              <span class="flc-badge">${esc(course.level)}</span>
              <strong>${esc(course.name)}</strong>
            </div>
          </div>`
        : ''
      this.openDetailModal(
        `${course.name}（${course.code}）`,
        `
          ${coverBanner}
          <div class="flc-modal-meta">
            <span class="flc-badge">${esc(course.level)}</span>
            <span>${esc(course.category)}</span>
            <span>${esc(course.credits)} · ${esc(course.hours)}</span>
            <span>开课学期：${esc(course.semester)}</span>
            ${course.learners ? `<span>选学人数：${esc(course.learners)}</span>` : ''}
          </div>
          <p class="flc-modal-block"><strong>课程简介：</strong>${esc(course.description)}</p>
          <p class="flc-modal-block"><strong>教学团队：</strong>${esc(course.teacher)}</p>
          <div class="flc-modal-block">
            <strong>课程特色标签：</strong>
            <div class="flc-teacher-courses">${course.tags.map(t => `<span>${esc(t)}</span>`).join('')}</div>
          </div>
          <p class="flc-modal-source">来源：内蒙古大学《生物制造专业人才培养方案》教学计划表</p>
        `
      )
    }

    openDetailModal(title, bodyHtml, options = {}) {
      this.closeDetailModal()
      const overlay = document.createElement('div')
      overlay.className = 'flc-detail-overlay'
      overlay.innerHTML = `
        <section class="flc-detail-dialog${options.wide ? ' is-wide' : ''}" role="dialog" aria-modal="true" aria-label="${esc(title)}">
          <header>
            <h3>${esc(title)}</h3>
            <button type="button" data-flc-modal-close aria-label="关闭详情">×</button>
          </header>
          <div class="flc-detail-body">${bodyHtml}</div>
          <footer>
            <button type="button" class="flc-btn-primary" data-flc-modal-close>关闭</button>
          </footer>
        </section>`
      overlay.addEventListener('click', event => {
        if (event.target === overlay) this.closeDetailModal()
      })
      this.appendChild(overlay)
    }

    closeDetailModal() {
      this.querySelector('.flc-detail-overlay')?.remove()
    }
  }

  root.customElements.define('future-learning-center', FutureLearningCenter)
})(globalThis)
