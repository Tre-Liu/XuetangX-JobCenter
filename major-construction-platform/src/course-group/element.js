;(function (root) {
  if (!root.customElements || root.customElements.get('course-group-graph')) return

  const COURSE_CLUSTER_METHODS = [
    'destroyCourseClusterGraph',
    'setCgLayoutMenuOpen',
    'buildCourseClusterModel',
    'computeCourseClusterPositions',
    'buildSmoothHullPath',
    'wrapCgOrbLabel',
    'cgEdgePath',
    'cgCrossPath',
    'buildCourseClusterGraphMarkup',
    'renderCourseGroupGraph',
    'initCourseClusterInteractions',
    'cgFinishBurst',
    'cgPlayBurstIntro',
    'cgApplyTransform',
    'cgAnimateCamera',
    'cgFitNodes',
    'cgFitView',
    'cgSetZoom',
    'cgStepZoom',
    'cgToggleCourseFocus',
    'cgSetLayout',
    'cgSyncNodeGeometry',
    'cgSyncAllGeometry',
    'cgApplySearch',
    'cgFocusSearchMatch',
    'cgSyncSelectionUI',
  ]

  function ensureSharedMethods(targetProto) {
    const flcCtor = root.customElements?.get('future-learning-center')
    const flcProto = flcCtor?.prototype
    if (!flcProto) return false
    for (const name of COURSE_CLUSTER_METHODS) {
      if (typeof targetProto[name] !== 'function' && typeof flcProto[name] === 'function') {
        targetProto[name] = flcProto[name]
      }
    }
    return typeof targetProto.renderCourseGroupGraph === 'function'
  }

  const INITIALIZED_RECORD = '{"initialized":true}'

  class CourseGroupGraphElement extends HTMLElement {
    constructor() {
      super()
      this.data = root.FutureLearningCenterData || {}
      this.cgLayout = 'cluster'
      this.cgSearch = ''
      this.cgSelectedCourse = null
      this.cgSelectedNode = null
      this.cgLayoutMenuOpen = false
      this.initialized = false
      this._cg = null
      this._bound = false
      this._onDocClick = null
      this._onKeyDown = null
      this._onResize = null
    }

    get readOnly() {
      return this.dataset?.presentation === 'results'
    }

    get storageKey() {
      const scope = root.KnowledgeDomainContext?.build?.(new URL(location.href))?.scope || 'default'
      return 'course-group-graph:v1:' + scope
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
      try {
        root.localStorage.setItem(this.storageKey, INITIALIZED_RECORD)
      } catch {}
      this.initialized = true
      if (typeof this.destroyCourseClusterGraph === 'function') {
        this.destroyCourseClusterGraph()
      }
      this.renderCurrentState()
    }

    fillData() {
      if (this.readOnly || !this.initialized) return
      try {
        root.localStorage.removeItem(this.storageKey)
      } catch {}
      this.initialized = false
      this.renderCurrentState()
    }

    renderCurrentState() {
      if (this.initialized) {
        const sparkIcon = '<svg width="21" height="21" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><path d="m12 3 2.1 6.1L20.2 11.2 14.1 13.3 12 19.4l-2.1-6.1-6.1-2.1 6.1-2.1L12 3Zm6.5-1.5.7 1.8 1.8.7-1.8.7-.7 1.8-.7-1.8-1.8-.7 1.8-.7.7-1.8Z"/></svg>'
        const templateIcon = '<svg width="21" height="21" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8l-5-5Z"/><path d="M14 3v5h5M12 11v6m-3-3h6"/></svg>'
        this.innerHTML =
          '<section class="engine-empty-landing" aria-label="创建共建课程群图谱">' +
            '<div class="engine-empty-methods">' +
              '<button type="button" class="engine-empty-method engine-empty-method-ai" data-cg-action="generate"><span class="engine-empty-method-icon">' + sparkIcon + '</span><span><strong>AI智能创建</strong><small>依据专业课程和教学资料，生成共建课程群图谱</small></span></button>' +
              '<button type="button" class="engine-empty-method" data-cg-action="import"><span class="engine-empty-method-icon">' + templateIcon + '</span><span><strong>模板导入</strong><small>从 Excel 导入课程群结构与跨课程关联</small></span></button>' +
            '</div>' +
          '</section>'
        this.emitDataState()
        return
      }
      this.innerHTML = '<section class="flc-graph-stage flc-cg-stage" data-flc-cg-stage aria-label="共建课程群图谱"></section>'
      this.renderCourseGroupGraph()
      this.emitDataState()
    }

    connectedCallback() {
      this.data = root.FutureLearningCenterData || this.data || {}
      if (!ensureSharedMethods(CourseGroupGraphElement.prototype)) return
      this.initialized = false
      if (!this.readOnly) {
        try {
          this.initialized = root.localStorage.getItem(this.storageKey) === INITIALIZED_RECORD
        } catch {}
      }
      this.bindLocalEvents()
      this.bindGlobalEvents()
      this.renderCurrentState()
    }

    disconnectedCallback() {
      if (typeof this.destroyCourseClusterGraph === 'function') {
        this.destroyCourseClusterGraph()
      }
      if (this._onDocClick) {
        document.removeEventListener('click', this._onDocClick)
        this._onDocClick = null
      }
      if (this._onKeyDown) {
        document.removeEventListener('keydown', this._onKeyDown)
        this._onKeyDown = null
      }
      if (this._onResize) {
        root.removeEventListener('resize', this._onResize)
        this._onResize = null
      }
    }

    bindLocalEvents() {
      if (this._bound) return
      this._bound = true

      this.addEventListener('click', event => {
        const generateBtn = event.target.closest?.('[data-cg-action="generate"], [data-cg-action="import"]')
        if (generateBtn) {
          this.fillData()
          return
        }

        const cgCourseBtn = event.target.closest?.('[data-flc-cg-course]')
        if (cgCourseBtn) {
          this.cgToggleCourseFocus(cgCourseBtn.dataset.flcCgCourse)
          return
        }

        const cgSearchClear = event.target.closest?.('[data-flc-cg-search-clear]')
        if (cgSearchClear) {
          this.cgSearch = ''
          const input = this.querySelector('[data-flc-cg-search]')
          if (input) input.value = ''
          this.cgApplySearch()
          return
        }

        const cgLayoutToggle = event.target.closest?.('[data-flc-cg-layout-toggle]')
        if (cgLayoutToggle) {
          this.setCgLayoutMenuOpen(!this.cgLayoutMenuOpen)
          return
        }

        const cgLayoutOpt = event.target.closest?.('[data-flc-cg-layout]')
        if (cgLayoutOpt) {
          this.cgSetLayout(cgLayoutOpt.dataset.flcCgLayout)
          this.setCgLayoutMenuOpen(false)
          return
        }

        const cgFitBtn = event.target.closest?.('[data-flc-cg-fit]')
        if (cgFitBtn) {
          this.cgFinishBurst()
          this.cgSelectedCourse = null
          this.cgSelectedNode = null
          this.cgSyncSelectionUI()
          this.cgFitView(true)
          return
        }

        const cgZoomOut = event.target.closest?.('[data-flc-cg-zoom-out]')
        if (cgZoomOut) {
          this.cgFinishBurst()
          this.cgStepZoom(-0.15)
          return
        }

        const cgZoomIn = event.target.closest?.('[data-flc-cg-zoom-in]')
        if (cgZoomIn) {
          this.cgFinishBurst()
          this.cgStepZoom(0.15)
          return
        }
      })

      this.addEventListener('input', event => {
        if (event.target.matches?.('[data-flc-cg-search]')) {
          this.cgSearch = event.target.value.trim()
          this.cgApplySearch()
        } else if (event.target.matches?.('[data-flc-cg-zoom-range]')) {
          this.cgFinishBurst()
          this.cgSetZoom(Number(event.target.value) / 100)
        }
      })

      this.addEventListener('keydown', event => {
        if (event.key === 'Enter' && event.target.matches?.('[data-flc-cg-search]')) {
          event.preventDefault()
          this.cgFocusSearchMatch()
        }
      })
    }

    bindGlobalEvents() {
      if (!this._onDocClick) {
        this._onDocClick = event => {
          if (this.cgLayoutMenuOpen) {
            const cgWrap = this.querySelector('.flc-cg-layout-wrap')
            if (!cgWrap?.contains(event.target)) {
              this.setCgLayoutMenuOpen(false)
            }
          }
        }
        document.addEventListener('click', this._onDocClick)
      }

      if (!this._onKeyDown) {
        this._onKeyDown = event => {
          if (event.key === 'Escape' && this.cgLayoutMenuOpen) {
            this.setCgLayoutMenuOpen(false)
          }
        }
        document.addEventListener('keydown', this._onKeyDown)
      }

      if (!this._onResize) {
        this._onResize = () => {
          if (this._cg) {
            this.cgFitView(false)
          }
        }
        root.addEventListener('resize', this._onResize)
      }
    }
  }

  ensureSharedMethods(CourseGroupGraphElement.prototype)
  root.customElements.define('course-group-graph', CourseGroupGraphElement)
})(globalThis)
