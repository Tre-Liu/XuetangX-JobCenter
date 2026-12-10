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

  class CourseGroupGraphElement extends HTMLElement {
    constructor() {
      super()
      this.data = root.FutureLearningCenterData || {}
      this.cgLayout = 'cluster'
      this.cgSearch = ''
      this.cgSelectedCourse = null
      this.cgSelectedNode = null
      this.cgLayoutMenuOpen = false
      this._cg = null
      this._bound = false
      this._onDocClick = null
      this._onKeyDown = null
      this._onResize = null
    }

    connectedCallback() {
      this.data = root.FutureLearningCenterData || this.data || {}
      if (!ensureSharedMethods(CourseGroupGraphElement.prototype)) return
      this.bindLocalEvents()
      this.bindGlobalEvents()
      this.innerHTML = '<section class="flc-graph-stage flc-cg-stage" data-flc-cg-stage aria-label="共建课程群图谱"></section>'
      this.renderCourseGroupGraph()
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
