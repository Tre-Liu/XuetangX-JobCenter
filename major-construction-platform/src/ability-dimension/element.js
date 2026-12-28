// Ability Dimension Graph (能力维度图谱) Web Component — restored from 3图谱-8.html.
// Shared by the static file:// entry and the Vue application.
;(function (root) {
  if (!root.customElements || customElements.get('ability-dimension-graph')) return
  const model = root.AbilityDimensionModel
  const { levels } = model
  const hc = root.AbilityHoneycomb
  const {
    PALETTE: palette,
    THS,
    TR,
    honeyLayout,
    treeLayout,
    elbow,
    hexPts,
    hexD,
    blend,
    f1,
    wheelLayout,
    hexPoint,
    segmentPath,
    branchLayout,
    radius,
  } = hc

  const themeKey = 'ability-dimension:theme'
  const WFILL = [0, 0.58, 0.74, 0.84, 0.9, 0.93, 0.95]
  const WH_HOLE = 64

  const TYPE_COLOR = {
    pdf: '#d9483b',
    doc: '#2b6fd9',
    docx: '#2b6fd9',
    xls: '#1f9d6b',
    xlsx: '#1f9d6b',
    ppt: '#de7a2e',
    pptx: '#de7a2e',
    txt: '#6b7a99',
    md: '#6b7a99',
    png: '#6a5cf2',
    jpg: '#6a5cf2',
    jpeg: '#6a5cf2',
    webp: '#6a5cf2',
  }

  const ICONS = {
    vwHoney:
      '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linejoin="round" aria-hidden="true"><path d="M4.6 1.8l2.4 1.4v2.8L4.6 7.4 2.2 6V3.2zM10.6 5.2L13 6.6v2.8l-2.4 1.4-2.4-1.4V6.6zM4.6 8.6L7 10v2.8l-2.4 1.4-2.4-1.4V10z"/></svg>',
    vwLevels:
      '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="1.3" y="6.3" width="3.4" height="3.4" rx="1"/><rect x="10.8" y="1.8" width="3.9" height="3" rx="1"/><rect x="10.8" y="6.5" width="3.9" height="3" rx="1"/><rect x="10.8" y="11.2" width="3.9" height="3" rx="1"/><path d="M4.7 8h2.8M7.5 3.3v9.4M7.5 3.3h3.3M7.5 8h3.3M7.5 12.7h3.3"/></svg>',
    view: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M1.5 8S4 3.5 8 3.5 14.5 8 14.5 8 12 12.5 8 12.5 1.5 8 1.5 8z"/><circle cx="8" cy="8" r="2"/></svg>',
    edit: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" aria-hidden="true"><path d="M10.5 2.5l3 3-8 8H2.5v-3z"/></svg>',
    imp: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2.5" y="2.5" width="11" height="11" rx="2"/><path d="M8 5v5.5M5.5 8.5L8 11l2.5-2.5"/></svg>',
    download:
      '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 2.5v7.5M5.2 7.4 8 10.2l2.8-2.8"/><path d="M3 11.2v1.3a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1v-1.3"/></svg>',
    image:
      '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="2.5" width="12" height="11" rx="2"/><circle cx="5.6" cy="6.1" r="1.1"/><path d="m3 12 3.4-3.3a1 1 0 0 1 1.4 0L13 13.5"/></svg>',
    ai: '<svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M7 1.8l1.2 3.3 3.3 1.2-3.3 1.2L7 10.8 5.8 7.5 2.5 6.3l3.3-1.2zM12 9.5l.6 1.6 1.6.6-1.6.6-.6 1.6-.6-1.6-1.6-.6 1.6-.6z"/></svg>',
    aiLg: '<svg width="28" height="28" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M10 3l1.9 5.1L17 10l-5.1 1.9L10 17l-1.9-5.1L3 10l5.1-1.9zM18 14.5l.9 2.6 2.6.9-2.6.9-.9 2.6-.9-2.6-2.6-.9 2.6-.9z"/></svg>',
    aiDlg: '<svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M10 3l1.9 5.1L17 10l-5.1 1.9L10 17l-1.9-5.1L3 10l5.1-1.9zM18 14.5l.9 2.6 2.6.9-2.6.9-.9 2.6-.9-2.6-2.6-.9 2.6-.9z"/></svg>',
    impLg: '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 4.5H6.5a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2V10"/><path d="M19.5 4.5L12 12M12 7.5V12h4.5"/></svg>',
    impDlg: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 4.5H6.5a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2V10"/><path d="M19.5 4.5L12 12M12 7.5V12h4.5"/></svg>',
    upload: '<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 18.5h-.5a4 4 0 0 1-.6-7.95A6 6 0 0 1 17.6 9 4.5 4.5 0 0 1 17.5 18.5H17"/><path d="M12 12.5v8M9 15l3-3 3 3"/></svg>',
    close: '<svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><path d="M4 4l8 8M12 4l-8 8"/></svg>',
    closeSm: '<svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M4 4l8 8M12 4l-8 8"/></svg>',
    chevron: '<svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m4 6 4 4 4-4"/></svg>',
    check: '<svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m3 8.5 3.2 3.2L13 5"/></svg>',
    search: '<svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><circle cx="7" cy="7" r="4.6"/><path d="M10.5 10.5 14 14"/></svg>',
    zoomIn: '<svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><path d="M3.5 8h9M8 3.5v9"/></svg>',
    zoomFit: '<svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2.5 6V2.5H6M10 2.5h3.5V6M13.5 10v3.5H10M6 13.5H2.5V10"/></svg>',
    zoomOut: '<svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><path d="M3.5 8h9"/></svg>',
    moon: '<svg class="moon" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" aria-hidden="true"><path d="M16.2 12.4A6.8 6.8 0 0 1 7.6 3.8a6.8 6.8 0 1 0 8.6 8.6z"/></svg>',
    sun: '<svg class="sun" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" aria-hidden="true"><circle cx="10" cy="10" r="3.4"/><path d="M10 2.2v1.8M10 16v1.8M2.2 10h1.8M16 10h1.8M4.5 4.5l1.3 1.3M14.2 14.2l1.3 1.3M4.5 15.5l1.3-1.3M14.2 5.8l1.3-1.3"/></svg>',
  }

  const splitCache = new Map()
  let chartNumber = 0
  const safe = value => String(value ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c])
  const nodeAt = (tree, path) => path.reduce((branch, n) => branch?.children?.[n], { children: tree })
  const id = path => path.join('.')
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v))
  const tw = (s, fs) => [...String(s || '')].reduce((t, ch) => t + (/[\u2E80-\uFFFF]/.test(ch) ? fs : fs * 0.58), 0)
  const cut = (s, n) => ([...String(s || '')].length > n ? [...String(s || '')].slice(0, n - 1).join('') + '…' : String(s || ''))
  const fitText = (s, fs, w) => {
    const str = String(s || '')
    if (tw(str, fs) <= w) return str
    const a = [...str]
    while (a.length > 1 && tw(a.join('') + '…', fs) > w) a.pop()
    return a.join('') + '…'
  }
  function wrap2(s, n) {
    const str = String(s || '')
    const a = [...str]
    if (a.length <= n) return [str]
    let best = -1
    for (let i = 2; i <= Math.min(a.length - 1, n); i++) {
      if ('与和及、·/ '.includes(a[i - 1]) && a.length - i <= n && (best < 0 || Math.abs(i - a.length / 2) < Math.abs(best - a.length / 2))) {
        best = i
      }
    }
    const idx = best > 0 ? best : Math.min(n, Math.ceil(a.length / 2))
    let l2 = a.slice(idx)
    if (l2.length > n) l2 = l2.slice(0, n - 1).concat('…')
    return [a.slice(0, idx).join('').trim(), l2.join('').trim()]
  }
  const tspans = (lines, lh, dy0 = 0) =>
    lines.map((s, i) => `<tspan x="0" dy="${i ? lh : f1(dy0 - ((lines.length - 1) * lh) / 2)}">${safe(s)}</tspan>`).join('')

  const highlightText = (text, query) => {
    const str = String(text || '')
    const q = String(query || '').trim()
    if (!q) return safe(str)
    const lower = str.toLowerCase()
    const ql = q.toLowerCase()
    const idx = lower.indexOf(ql)
    if (idx < 0) return safe(str)
    return safe(str.slice(0, idx)) + '<mark>' + safe(str.slice(idx, idx + q.length)) + '</mark>' + safe(str.slice(idx + q.length))
  }

  const button = (act, label, cls = '') => `<button type="button" class="${cls}" data-ad="${act}">${label}</button>`

  class AbilityDimensionGraph extends HTMLElement {
    constructor() {
      super()
      this.input = { major: '', scope: '', skills: [], courses: [] }
      this.view = 'honeycomb'
      this.graphId = 'ad-cx-' + (++chartNumber)
      this.cam = { k: 1, tx: 0, ty: 0 }
      this.wheelCam = { k: 1, tx: 0, ty: 0 }
      this.fitted = true
      this.wheelFitted = true
      this.wheelFrame = 0
      this.canvasFrame = 0
      this.camFrame = 0
      this.hoverFrame = 0
      this.interactTimer = 0
      this.enterTimer = 0
      this.hoverKey = ''
      this.stageEl = null
      this.svgEl = null
      this.camEl = null
      this.popEl = null
      this.treeEl = null
      this.wheelSegMap = null
      this.wheelChildMap = null
      this.wheelHubEl = null
      this.activeWheelEls = []
      this._honeyCache = null
      this.searchQuery = ''
      this.searchOpen = false
      this.searchActiveIdx = -1
      this.searchMatchPath = null
      this.searchResults = []
      this.createMenuOpen = false
      this.exportMenuOpen = false
      this.editDraft = null
      this.treeAnimTimer = 0
      this.popTargetKey = ''

      this.onClick = this.onClick.bind(this)
      this.onChange = this.onChange.bind(this)
      this.onInput = this.onInput.bind(this)
      this.onDocClick = this.onDocClick.bind(this)
      this.onGlobalKey = this.onGlobalKey.bind(this)
      this.onKeys = event => {
        if (event.key === 'Enter' && event.target?.matches?.('.cx-pop input[name="label"]')) {
          event.preventDefault()
          try {
            this.saveNode(false)
          } catch (e) {
            this.message(e.message)
          }
          return
        }
        if (event.target?.matches?.('.ad-search-input')) {
          if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
            event.preventDefault()
            if (!this.searchOpen) this.searchOpen = true
            if (!Array.isArray(this.searchResults) || !this.searchResults.length) {
              this.searchResults = this.searchItems(this.searchQuery)
            }
            const len = this.searchResults.length
            if (len) {
              const delta = event.key === 'ArrowDown' ? 1 : -1
              this.searchActiveIdx = this.searchActiveIdx < 0
                ? (delta > 0 ? 0 : len - 1)
                : (this.searchActiveIdx + delta + len) % len
            }
            this.renderSearchMenu()
            this.querySelector?.('.ad-search-opt.is-active')?.scrollIntoView?.({ block: 'nearest' })
            return
          }
          if (event.key === 'Enter') {
            event.preventDefault()
            if (!Array.isArray(this.searchResults) || !this.searchResults.length) {
              this.searchResults = this.searchItems(this.searchQuery)
            }
            const idx = this.searchActiveIdx >= 0 ? this.searchActiveIdx : 0
            if (this.searchResults[idx]) this.pickSearchItem(this.searchResults[idx])
            return
          }
          if (event.key === 'Escape') {
            event.preventDefault()
            if (this.searchOpen) {
              this.searchOpen = false
              this.searchActiveIdx = -1
              this.renderSearchMenu()
            } else if (this.searchQuery || this.searchMatchPath) {
              this.clearSearch()
            }
            return
          }
        }
        if (event.key === 'Escape' && !this.querySelector?.('dialog[open]')) {
          if (this.searchOpen) {
            event.preventDefault()
            this.searchOpen = false
            this.searchActiveIdx = -1
            this.renderSearchMenu()
            return
          }
          if (this.editDraft) {
            event.preventDefault()
            this.closeEditCard()
            return
          }
          if (this.showDetail || this.branchPath) {
            event.preventDefault()
            this.clearOverlay()
          } else if (this.searchMatchPath) {
            event.preventDefault()
            this.clearSearch()
          } else if (this.view === 'wheel' && this.wheelFocus.length) {
            event.preventDefault()
            this.setWheelFocus(this.wheelFocus.slice(0, -1))
          } else if (this.view === 'wheel' && !this.wheelFitted) {
            event.preventDefault()
            this.fitWheel(true)
          } else if (!this.fitted || this.zoom !== null) {
            event.preventDefault()
            this.returnToOverview()
          } else if (this.edit && !this.readOnly) {
            event.preventDefault()
            this.edit = false
            this.render()
          }
        }
      }
      this.onStorage = event => {
        if (this.readOnly && (event.key === this.storageKey || event.key === null)) this.load()
      }
      this.syncPageZoom = () => this.toggleAttribute?.('data-page-zoomed', (root.visualViewport?.scale ?? 1) > 1.01)
    }

    get context() {
      return this.input
    }

    set context(value) {
      if (!value) return
      const changed = this.input.scope !== value.scope || this.input.major !== value.major
      this.input = value
      if (changed && this.isConnected) this.load()
      else if (this.isConnected && this.graph && !this.stored && !this.edit && !this.draft) this.load()
    }

    get storageKey() {
      return 'ability-dimension:v2:' + this.input.scope
    }

    get readOnly() {
      return this.dataset.presentation === 'results'
    }

    resultsThemeHost() {
      const parent = this.parentElement
      if (parent?.closest) {
        return parent.closest('.results-portal-shell, [data-flc-theme], [data-theme]')
      }
      const host = this.closest?.('.results-portal-shell')
      return host && host !== this ? host : null
    }

    isResultsDark(host = this.resultsThemeHost()) {
      if (!host) return false
      if (host.classList?.contains?.('results-portal-shell') || host.matches?.('.results-portal-shell')) {
        return host.dataset?.theme !== 'light'
      }
      return host.dataset?.theme === 'dark' || host.dataset?.flcTheme === 'dark'
    }

    isDark() {
      if (this.readOnly) {
        const host = this.resultsThemeHost()
        if (host) return this.isResultsDark(host)
      }
      return this.dataset.theme === 'dark'
    }

    TH() {
      return this.isDark() ? THS.dark : THS.light
    }

    setTheme(value) {
      if (value === 'light' || value === 'dark') this.dataset.theme = value
      else delete this.dataset.theme
    }

    connectedCallback() {
      if (Object.hasOwn(this, 'context')) {
        const context = this.context
        delete this.context
        this.context = context
      }
      this.addEventListener('click', this.onClick)
      this.addEventListener('change', this.onChange)
      this.addEventListener('input', this.onInput)
      this.addEventListener('keydown', this.onKeys)
      root.document?.addEventListener?.('click', this.onDocClick)
      root.addEventListener('keydown', this.onGlobalKey)
      root.addEventListener('storage', this.onStorage)
      root.visualViewport?.addEventListener('resize', this.syncPageZoom)
      this.syncPageZoom()

      if (this.readOnly) {
        const host = this.resultsThemeHost()
        this.syncResultsTheme(host)
        if (host && typeof root.MutationObserver === 'function') {
          this.themeObserver = new root.MutationObserver(() => {
            const prev = this.dataset.theme
            this.syncResultsTheme(host)
            if (this.dataset.theme !== prev && this.isConnected) this.render()
          })
          this.themeObserver.observe(host, { attributes: true, attributeFilter: ['data-theme', 'data-flc-theme'] })
        }
      } else if (root.MajorGraphPresentation) {
        this.stopTheme = root.MajorGraphPresentation.listen(value => {
          const next = value === 'dark' ? 'dark' : 'light'
          const changed = this.dataset.theme && this.dataset.theme !== next
          this.dataset.theme = next
          if (changed && this.graph) this.render()
        })
      } else {
        let saved = 'light'
        try {
          saved = localStorage.getItem(themeKey) === 'dark' ? 'dark' : 'light'
        } catch {}
        this.dataset.theme = saved
      }

      if (typeof root.ResizeObserver === 'function') {
        this.canvasObserver = new root.ResizeObserver(() => {
          if (!this.graph?.length) return
          if (this.view === 'wheel') {
            if (this.wheelFitted) this.fitWheel(false)
            else this.placePop()
          } else {
            if (this.fitted && this.zoom === null) this.fitHoney(false)
            this.placePop()
          }
        })
        this.canvasObserver.observe(this)
      }
      this.load()
    }

    disconnectedCallback() {
      cancelAnimationFrame(this.wheelFrame)
      cancelAnimationFrame(this.canvasFrame)
      cancelAnimationFrame(this.camFrame)
      cancelAnimationFrame(this.hoverFrame)
      root.clearTimeout?.(this.toastTimer)
      root.clearTimeout?.(this.treeAnimTimer)
      root.clearTimeout?.(this.interactTimer)
      root.clearTimeout?.(this.enterTimer)
      this.unbindWheelDrag?.()
      this.unbindStageDrag?.()
      this.close()
      this.canvasObserver?.disconnect()
      this.themeObserver?.disconnect()
      this.themeObserver = null
      this.removeEventListener('click', this.onClick)
      this.removeEventListener('change', this.onChange)
      this.removeEventListener('input', this.onInput)
      this.removeEventListener('keydown', this.onKeys)
      root.document?.removeEventListener?.('click', this.onDocClick)
      root.removeEventListener('keydown', this.onGlobalKey)
      root.removeEventListener('storage', this.onStorage)
      root.visualViewport?.removeEventListener('resize', this.syncPageZoom)
      this.stopTheme?.()
    }

    syncResultsTheme(host = this.resultsThemeHost()) {
      const dark = this.isResultsDark(host)
      this.dataset.theme = dark ? 'dark' : 'light'
    }

    onGlobalKey(e) {
      if (!this.isConnected || !this.offsetWidth) return
      if (this.querySelector?.('dialog[open]') || root.document?.querySelector?.('dialog[open]')) return
      const active = root.document?.activeElement
      const inField = active && (/^(INPUT|TEXTAREA|SELECT)$/.test(active.tagName) || active.isContentEditable)
      if (e.key === '/' && !inField && !e.metaKey && !e.ctrlKey && !e.altKey) {
        const input = this.querySelector?.('.ad-search-input')
        if (input) {
          e.preventDefault()
          input.focus?.({ preventScroll: true })
          return
        }
      }
      if ((e.key === 't' || e.key === 'T') && !this.readOnly && !inField && !e.metaKey && !e.ctrlKey && !e.altKey) {
        this.toggleTheme(this.querySelector?.('.vthm'))
      }
    }

    toggleTheme(originBtn) {
      if (this.readOnly) return
      const next = this.isDark() ? 'light' : 'dark'
      if (root.MajorGraphPresentation) {
        root.MajorGraphPresentation.set(next, this, originBtn)
      } else {
        this.dataset.theme = next
        try {
          localStorage.setItem(themeKey, next)
        } catch {}
        this.render()
      }
    }

    onDocClick(event) {
      if (this.exportMenuOpen && !event.target?.closest?.('.ad-export-wrap')) {
        this.closeExportMenu()
      }
      if (this.searchOpen && !event.target?.closest?.('.ad-search')) {
        this.searchOpen = false
        this.searchActiveIdx = -1
        this.renderSearchMenu()
      }
    }

    closeExportMenu() {
      this.exportMenuOpen = false
      this.querySelector?.('.ad-export-menu')?.remove()
      this.querySelector?.('[data-ad="toggle-export"]')?.setAttribute('aria-expanded', 'false')
    }

    toggleExportMenu() {
      const wrap = this.querySelector?.('.ad-export-wrap')
      if (!wrap) return
      const trigger = wrap.querySelector('[data-ad="toggle-export"]')
      if (trigger?.getAttribute('aria-busy') === 'true') return
      this.exportMenuOpen = !this.exportMenuOpen
      wrap.querySelector('.ad-export-menu')?.remove()
      trigger?.setAttribute('aria-expanded', String(this.exportMenuOpen))
      const status = wrap.querySelector('.ad-export-status')
      if (status && this.exportMenuOpen) status.textContent = ''
      if (!this.exportMenuOpen) return
      wrap.insertAdjacentHTML(
        'beforeend',
        '<div class="ad-export-menu" role="menu" aria-label="导出选项">' +
          '<button type="button" class="ad-export-item" data-ad="export-screenshot" role="menuitem"><span class="ad-export-item-icon">' +
          ICONS.image +
          '</span><span><strong>当前状态导出</strong><small>导出当前图谱视图为 PNG 图片</small></span></button>' +
          '<button type="button" class="ad-export-item" data-ad="export-template" role="menuitem"><span class="ad-export-item-icon">' +
          ICONS.imp +
          '</span><span><strong>数据模板导出</strong><small>导出当前图谱数据为 Excel 工作簿</small></span></button>' +
          '</div>',
      )
    }

    exportTemplateData() {
      const trigger = this.querySelector?.('[data-ad="toggle-export"]')
      if (!this.graph?.length || trigger?.getAttribute('aria-busy') === 'true') return
      this.closeExportMenu()
      const status = this.querySelector?.('.ad-export-status')
      try {
        if (!root.XLSX) throw new Error('Excel 组件未加载，请刷新后重试。')
        const major = String(this.input?.major || '').trim().replace(/[\\/:*?"<>|\u0000-\u001f]/g, '_')
        root.XLSX.writeFile(model.workbook(root.XLSX, this.graph), (major ? major + '-' : '') + '能力维度图谱.xlsx')
        if (status) status.textContent = ''
      } catch (error) {
        if (status) status.textContent = error?.message || '图谱数据导出失败，请重试。'
      }
    }

    async exportCurrentScreenshot() {
      const stage = this.querySelector?.('.ad-work') || this.querySelector?.('.cx-stage')
      const trigger = this.querySelector?.('[data-ad="toggle-export"]')
      if (!stage || !this.graph?.length || trigger?.getAttribute('aria-busy') === 'true') return
      this.closeExportMenu()
      trigger?.setAttribute('aria-busy', 'true')
      const label = trigger?.querySelector('span')
      if (label) label.textContent = '导出中…'
      const status = this.querySelector?.('.ad-export-status')
      if (status) status.textContent = ''
      const major = String(this.input?.major || '').trim().replace(/[\\/:*?"<>|\u0000-\u001f]/g, '_')
      const filename = (major ? major + '-' : '') + '能力维度图谱'
      try {
        const capture = root.loadKnowledgeDomainScreenshot ? await root.loadKnowledgeDomainScreenshot() : root.html2canvas
        if (!capture) throw new Error('图片导出组件未加载，请刷新后重试。')
        const width = Math.max(1, stage.clientWidth || stage.offsetWidth || 1200)
        const height = Math.max(1, stage.clientHeight || stage.offsetHeight || 720)
        const scale = Math.min(2, 16384 / width, 16384 / height, Math.sqrt(32000000 / (width * height)))
        const canvas = await capture(stage, {
          logging: false,
          width,
          height,
          scale,
          ignoreElements: el =>
            el?.classList?.contains('cx-zoom') ||
            el?.classList?.contains('cx-editbar') ||
            el?.classList?.contains('cx-toast'),
          onclone(cloneDocument, cloned) {
            const modernColor = /\b(?:color|(?:ok)?(?:lab|lch)|hwb)\([^()]*\)/gi
            const colorProperties = [
              'color',
              'background-color',
              'background-image',
              'border-top-color',
              'border-right-color',
              'border-bottom-color',
              'border-left-color',
              'text-decoration-color',
              '-webkit-text-stroke-color',
              'box-shadow',
              'text-shadow',
              'fill',
              'stroke',
            ]
            const pixel = cloneDocument.createElement('canvas')
            pixel.width = pixel.height = 1
            const sampler = pixel.getContext('2d', { willReadFrequently: true })
            const colors = new Map()
            const legacyColor = value => {
              if (!colors.has(value)) {
                sampler.clearRect(0, 0, 1, 1)
                sampler.fillStyle = value
                sampler.fillRect(0, 0, 1, 1)
                const [r, g, b, alpha] = sampler.getImageData(0, 0, 1, 1).data
                colors.set(value, `rgba(${r}, ${g}, ${b}, ${alpha / 255})`)
              }
              return colors.get(value)
            }
            for (const element of cloned.querySelectorAll('*')) {
              element.style.transitionProperty = 'none'
              const style = cloneDocument.defaultView?.getComputedStyle?.(element)
              if (!style) continue
              for (const property of colorProperties) {
                const value = style.getPropertyValue(property)
                if (!value || !modernColor.test(value)) continue
                modernColor.lastIndex = 0
                const compatible = value.replace(modernColor, legacyColor)
                if (compatible !== value) element.style.setProperty(property, compatible)
              }
            }
          },
        })
        if (root.PortraitCompetencyMapExport?.downloadCanvasPng) {
          await root.PortraitCompetencyMapExport.downloadCanvasPng(canvas, filename)
        } else {
          const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/png'))
          if (!blob) throw new Error('图谱图片生成失败')
          const url = root.URL.createObjectURL(blob)
          const link = root.document.createElement('a')
          link.href = url
          link.download = filename + '.png'
          root.document.body.appendChild(link)
          try {
            link.click()
          } finally {
            link.remove()
            root.setTimeout(() => root.URL.revokeObjectURL(url), 60000)
          }
        }
      } catch (error) {
        if (status) status.textContent = error?.message || '图谱导出失败，请重试'
      } finally {
        if (label) label.textContent = '导出'
        trigger?.setAttribute('aria-busy', 'false')
      }
    }

    closePopups() {
      this.searchOpen = false
      this.createMenuOpen = false
      this.exportMenuOpen = false
    }

    toast(text) {
      const el = this.querySelector?.('.cx-toast')
      if (!el) return
      if (!text) {
        el.classList.remove('on')
        return
      }
      el.textContent = text
      el.classList.add('on')
      clearTimeout(this.toastTimer)
      this.toastTimer = setTimeout(() => el.classList.remove('on'), 2400)
    }

    load() {
      this.close()
      this.graph = []
      this.source = ''
      this.basis = {}
      this.edited = false
      this.edit = false
      this.editDraft = null
      this.zoom = null
      this.fitted = true
      this.wheelFitted = true
      this.level = levels.length - 1
      this.course = ''
      this.searchQuery = ''
      this.searchOpen = false
      this.searchActiveIdx = -1
      this.searchMatchPath = null
      this.searchResults = []
      this.view = 'honeycomb'
      this.history = []
      this.notice = ''
      this.stored = null
      try {
        this.stored = this.input.scope ? localStorage.getItem(this.storageKey) : null
        const data = this.stored && JSON.parse(this.stored)
        if (data && data.major === this.input.major) {
          this.graph = data.paths.length ? model.applyMetadata(model.fromSheet([levels, ...data.paths]), data.metadata || []) : []
          this.source = data.source
          this.basis = data.basis || {}
          this.edited = Boolean(data.edited)
        }
        if (this.input.scope && localStorage.getItem(this.storageKey + ':view') === 'wheel') this.view = 'wheel'
      } catch {
        this.notice = '未能读取已保存的图谱。'
      }
      if (!this.stored && !this.notice) {
        this.graph = model.initialTree(this.input)
        if (this.graph.length) {
          const isBio = String(this.input.major || '').replace(/专业$/, '') === '生物制造'
          this.source = isBio
            ? '依据《生物制造专业人才培养方案》与岗位能力画像整理 · 教学编制建议，待审核'
            : '岗位画像与课程目录整理 · 教学编制建议，待审核'
          this.basis = isBio
            ? {
                source: '《生物制造专业人才培养方案》课程体系与生物制造岗位能力画像',
                method: '核心能力与专项技能对接毕业要求 1.1–4.3 及上中下游核心岗位，课程关联、操作要点及评价标准为教学建议。',
              }
            : { source: '专业岗位库与智能建造工程课程目录', method: '技能名称取自岗位画像，课程关联、操作要点及评价要求为教学建议。' }
        }
      }
      this.resetSelection()
      this.render({ fresh: this.view === 'wheel' })
    }

    persist(tree, source, edited, basis = this.basis, record = true) {
      if (!this.input.scope) throw new Error('专业信息尚未加载。')
      if (model.stats(tree).nodes > model.limit) throw new Error('每张图谱最多可容纳 ' + model.limit + ' 个节点。')
      const previous = localStorage.getItem(this.storageKey)
      if (previous !== this.stored) throw new Error('其他页面已更新本图谱，请刷新后再保存。')
      const next = JSON.stringify({ major: this.input.major, paths: model.paths(tree), metadata: model.metadata(tree), source, edited, basis })
      try {
        localStorage.setItem(this.storageKey, next)
      } catch {
        throw new Error('浏览器未能保存图谱，请检查可用存储空间后重试。')
      }
      if (record) {
        this.history.push({ tree: this.graph, source: this.source, edited: this.edited, basis: this.basis })
        if (this.history.length > 60) this.history.shift()
      }
      this.stored = next
      this.graph = tree
      this.source = source
      this.basis = basis
      this.edited = edited
    }

    hasGraphData() {
      return Array.isArray(this.graph) && this.graph.length > 0
    }

    emitDataState() {
      if (typeof this.dispatchEvent !== 'function' || typeof root.CustomEvent !== 'function') return
      this.dispatchEvent(
        new root.CustomEvent('engine-graph-state-change', {
          bubbles: true,
          composed: true,
          detail: { hasData: this.hasGraphData() },
        }),
      )
    }

    initializeData() {
      if (this.readOnly || !this.hasGraphData()) return
      this.persist([], '', false, {}, false)
      this.history = []
      this.close()
      this.edit = false
      this.course = ''
      this.searchQuery = ''
      this.searchOpen = false
      this.searchActiveIdx = -1
      this.searchMatchPath = null
      this.searchResults = []
      this.zoom = null
      this.fitted = true
      this.resetSelection()
      this.render()
    }

    fillData() {
      if (this.readOnly || this.hasGraphData()) return
      try {
        if (this.storageKey) localStorage.removeItem(this.storageKey)
      } catch {}
      this.load()
    }

    resetSelection() {
      this.selected = null
      this.branchPath = null
      this.wheelFocus = []
      this.showDetail = false
      this.editDraft = null
      this.treeData = null
    }

    isDimmed(pathKey) {
      if (this.searchMatchPath) {
        const target = id(this.searchMatchPath)
        if (this.searchMatchPath.length === 1) {
          return pathKey !== target && !pathKey.startsWith(target + '.')
        }
        return pathKey !== target && !pathKey.startsWith(target + '.') && !target.startsWith(pathKey + '.')
      }
      return false
    }

    searchItems(rawQuery) {
      const q = String(rawQuery || '').trim().toLowerCase()
      if (!Array.isArray(this.graph) || !this.graph.length) return []
      if (!q) {
        return this.graph.map((core, i) => ({
          kind: 'core',
          tag: '核心能力',
          label: core.name,
          meta: `${(core.children || []).length} 个能力点`,
          path: [i],
          pathKey: String(i),
          depth: 1,
          color: palette[i % palette.length],
        }))
      }
      const prefixMatches = []
      const bodyMatches = []
      const visit = (nodes, pathPrefix, ancestors) => {
        if (!Array.isArray(nodes)) return
        for (let i = 0; i < nodes.length; i++) {
          const node = nodes[i]
          if (!node || typeof node.name !== 'string') continue
          const path = [...pathPrefix, i]
          const lower = node.name.toLowerCase()
          const hitIdx = lower.indexOf(q)
          if (hitIdx !== -1) {
            const depth = path.length
            const entry = {
              kind: depth === 1 ? 'core' : depth === 2 ? 'point' : 'sub',
              tag: depth === 1 ? '核心能力' : depth === 2 ? '能力点' : `${depth - 1} 级能力`,
              label: node.name,
              meta: depth === 1 ? `${(node.children || []).length} 个能力点` : ancestors.join(' › '),
              path,
              pathKey: id(path),
              depth,
              color: palette[path[0] % palette.length],
            }
            if (hitIdx === 0) prefixMatches.push(entry)
            else bodyMatches.push(entry)
          }
          if (Array.isArray(node.children) && node.children.length) {
            visit(node.children, path, [...ancestors, node.name])
          }
        }
      }
      visit(this.graph, [], [])
      const byDepth = (a, b) => a.depth - b.depth
      prefixMatches.sort(byDepth)
      bodyMatches.sort(byDepth)
      return [...prefixMatches, ...bodyMatches].slice(0, 60)
    }

    highlightMatchText(text, query) {
      const str = String(text ?? '')
      const q = String(query || '').trim()
      if (!q) return safe(str)
      const lower = str.toLowerCase()
      const lowerQ = q.toLowerCase()
      let out = ''
      let cursor = 0
      while (cursor < str.length) {
        const idx = lower.indexOf(lowerQ, cursor)
        if (idx === -1) {
          out += safe(str.slice(cursor))
          break
        }
        if (idx > cursor) out += safe(str.slice(cursor, idx))
        out += `<mark>${safe(str.slice(idx, idx + q.length))}</mark>`
        cursor = idx + q.length
      }
      return out
    }

    syncSearchInputUI() {
      const input = this.querySelector?.('.ad-search-input')
      if (input && input.value !== this.searchQuery) input.value = this.searchQuery
      const clearBtn = this.querySelector?.('.ad-search-clear')
      if (clearBtn) clearBtn.hidden = !(this.searchQuery || this.searchMatchPath)
      const combo = this.querySelector?.('.ad-search')
      if (combo) combo.setAttribute?.('aria-expanded', String(Boolean(this.searchOpen)))
    }

    renderSearchMenu() {
      this.syncSearchInputUI()
      const menu = this.querySelector?.('.ad-search-menu')
      if (!menu) return
      const results = this.searchItems(this.searchQuery)
      this.searchResults = results
      if (!this.searchOpen) {
        menu.hidden = true
        return
      }
      menu.hidden = false
      if (!results.length) {
        menu.innerHTML = '<div class="ad-search-empty" role="status">未找到匹配的能力</div>'
        return
      }
      const activeIdx = this.searchActiveIdx >= 0 && this.searchActiveIdx < results.length ? this.searchActiveIdx : -1
      this.searchActiveIdx = activeIdx
      menu.innerHTML = results
        .map(
          (item, idx) =>
            `<button type="button" class="ad-search-opt${idx === activeIdx ? ' is-active' : ''}" role="option" aria-selected="${idx === activeIdx}" data-ad="search-pick" data-idx="${idx}" title="${safe(item.label + (item.meta ? ' · ' + item.meta : ''))}">` +
            `<span class="ad-search-tag" style="--tag-c:${item.color}">${safe(item.tag)}</span>` +
            `<span class="ad-search-label">${this.highlightMatchText(item.label, this.searchQuery)}</span>` +
            (item.meta ? `<span class="ad-search-meta">${safe(item.meta)}</span>` : '') +
            `</button>`,
        )
        .join('')
    }

    focusHoneyNode(path, anim = true) {
      if (!this.honey || !path?.length) return
      const stage = this.stageEl || this.querySelector?.('.cx-stage')
      if (!stage) return
      const W = stage.clientWidth || stage.getBoundingClientRect?.().width || 960
      const H = stage.clientHeight || stage.getBoundingClientRect?.().height || 620
      const targetKey = id(path)
      const hit = this.honey.items.find(it => it.key === targetKey) || this.honey.items.find(it => it.ci === path[0] && it.type === 'core')
      if (!hit) return
      const k = clamp(Math.max(this.cam.k || 1, 0.95), 0.7, 1.35)
      this.fitted = false
      this.zoom = k
      this.setHoneyCam({ k, tx: W / 2 - hit.x * k, ty: H / 2 - hit.y * k }, anim)
    }

    pickSearchItem(item) {
      if (!item || !Array.isArray(item.path) || !item.path.length) return
      const node = nodeAt(this.graph, item.path)
      if (!node) return
      this.searchQuery = item.label
      this.searchMatchPath = item.path
      this.searchOpen = false
      this.searchActiveIdx = -1
      this.editDraft = null
      this.syncSearchInputUI()
      const menu = this.querySelector?.('.ad-search-menu')
      if (menu) menu.hidden = true

      const mounted = Boolean(this.querySelector?.('svg.cx-svg'))
      if (this.view === 'wheel') {
        const previous = this.currentWheelPositions()
        const prevLevel = this.level
        const prevFocus = id(this.wheelFocus)
        const targetKey = id(item.path)
        this.level = Math.max(this.level, Math.min(levels.length - 1, item.path.length - 1))
        if (prevFocus && targetKey !== prevFocus && !targetKey.startsWith(prevFocus + '.')) {
          this.wheelFocus = []
        }
        this.selected = item.path
        this.showDetail = true
        if (mounted && (this.level !== prevLevel || id(this.wheelFocus) !== prevFocus)) {
          this.render({ wheelPrev: previous })
        } else if (mounted) {
          this.syncSelectionInPlace()
          this.syncPop(true)
        } else {
          this.render()
        }
        return
      }

      const prevBranchKey = this.branchPath ? id(this.branchPath) : ''
      let nextBranch = null
      if (item.path.length >= 3) {
        nextBranch = item.path.slice(0, 2)
      } else if (item.path.length === 2 && node.children?.length) {
        nextBranch = item.path
      }
      const nextBranchKey = nextBranch ? id(nextBranch) : ''
      const branchChanged = prevBranchKey !== nextBranchKey
      this.branchPath = nextBranch
      this.selected = item.path
      this.showDetail = true
      if (mounted) {
        if (branchChanged) {
          this.syncTreeLayer(Boolean(this.branchPath))
          this.fitHoney(true)
        } else if (!this.branchPath) {
          this.focusHoneyNode(item.path, true)
        }
        this.syncSelectionInPlace()
        this.syncPop(true)
      } else {
        this.render({ branchAnimate: Boolean(this.branchPath) })
      }
    }

    clearSearch() {
      this.searchQuery = ''
      this.searchMatchPath = null
      this.searchOpen = false
      this.searchActiveIdx = -1
      this.syncSearchInputUI()
      const menu = this.querySelector?.('.ad-search-menu')
      if (menu) menu.hidden = true
      this.returnToOverview()
      this.syncSelectionInPlace()
    }

    bindSearchEvents() {
      const input = this.querySelector?.('.ad-search-input')
      const menu = this.querySelector?.('.ad-search-menu')
      if (input) {
        const open = () => {
          this.searchOpen = true
          this.searchActiveIdx = -1
          this.renderSearchMenu()
        }
        input.addEventListener?.('focus', open)
        input.addEventListener?.('click', open)
      }
      if (menu) {
        menu.addEventListener?.('mousedown', event => {
          if (event.target?.closest?.('[data-ad="search-pick"]')) event.preventDefault()
        })
      }
      this.syncSearchInputUI()
    }
    resizeCanvas() {
      if (this.fitted && this.zoom === null) this.fitHoney(false)
      else this.setHoneyCam(this.cam, false)
    }
    bindTouchCanvas() {}

    defsMarkup() {
      const TH = this.TH()
      const mix = (hex, t) => blend(hex, TH.base, t)
      const tone = (hex, t) => blend(hex, TH.ink0, t)
      const shA = a => Math.min(0.62, a * TH.shK)
      const gs = (c, a, b) => (TH.dk ? [blend(c, [255, 255, 255], a * 0.5), blend(c, [6, 12, 26], b * 1.6)] : [mix(c, a), tone(c, b)])
      const grads = palette
        .map((c, i) => {
          const [s0, s1] = gs(c, 0.2, 0.08)
          return `<linearGradient id="${this.graphId}-g${i}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${s0}"/><stop offset="1" stop-color="${s1}"/></linearGradient>`
        })
        .join('')
      const tsh = `<filter id="${this.graphId}-tsh" x="-10%" y="-10%" width="120%" height="130%"><feDropShadow dx="0" dy="10" stdDeviation="12" flood-color="${TH.dk ? TH.shC : '#2a3a8a'}" flood-opacity="${shA(0.16)}"/></filter>`
      return (
        grads +
        `<radialGradient id="${this.graphId}-halo"><stop offset="0" stop-color="${TH.halo}" stop-opacity="${TH.haloA[0]}"/><stop offset=".78" stop-color="${TH.halo}" stop-opacity="${TH.haloA[1]}"/><stop offset="1" stop-color="${TH.halo}" stop-opacity="0"/></radialGradient>` +
        tsh
      )
    }

    legendMarkup() {
      const TH = this.TH()
      const P0 = palette[0]
      const mix = (hex, t) => blend(hex, TH.base, t)
      const tc = (l, d) => (TH.dk ? d : l)
      const ico1 = `<svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M8 1.6l5.5 3.2v6.4L8 14.4 2.5 11.2V4.8z" fill="${P0}"/></svg>`
      const ico2 = `<svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M8 1.6l5.5 3.2v6.4L8 14.4 2.5 11.2V4.8z" fill="${mix(P0, 0.88)}" stroke="${mix(P0, 0.45)}"/></svg>`
      const ico3 = `<svg width="22" height="14" viewBox="0 0 22 14" aria-hidden="true"><rect x=".5" y="1" width="8" height="5" rx="1.5" fill="${TH.card}" stroke="${tc('#c9d3ea', TH.dash)}"/><rect x="13" y="1" width="8.5" height="5" rx="1.5" fill="${TH.card}" stroke="${tc('#c9d3ea', TH.dash)}"/><rect x="13" y="8" width="8.5" height="5" rx="1.5" fill="${TH.card}" stroke="${tc('#c9d3ea', TH.dash)}"/><path d="M8.5 3.5h4.5M10.5 3.5c0 7 2.5 7 2.5 7" fill="none" stroke="${tc('#9fb0d6', TH.mute)}"/></svg>`
      return (
        `<span class="lg">${ico1}核心能力</span>` +
        `<span class="lg">${ico2}能力点</span>` +
        `<span class="lg">${ico3}下级（每列一级）</span>` +
        `<span class="nt"><b>能力蜂巢</b>：每个蜂房是一个能力点，围绕核心能力聚成一簇；点击带数字的能力点，下级能力按层级向一侧展开，每列一级</span>`
      )
    }

    lvStyle(d, col) {
      const TH = this.TH()
      const mix = (hex, t) => blend(hex, TH.base, t)
      const tone = (hex, t) => blend(hex, TH.ink0, t)
      const tc = (l, dk) => (TH.dk ? dk : l)
      return [
        null,
        { fill: mix(col, 0.86), stroke: mix(col, 0.55), bar: col, bw: 4, fs: 13, fw: 600, ink: tone(col, 0.55) },
        { fill: mix(col, 0.955), stroke: mix(col, 0.7), bar: mix(col, 0.15), bw: 3.5, fs: 12.5, fw: 500, ink: tc('#26314f', TH.ink1) },
        { fill: TH.card, stroke: mix(col, 0.78), bar: mix(col, 0.4), bw: 3, fs: 12, fw: 400, ink: TH.ink2 },
        { fill: TH.card, stroke: mix(col, 0.84), bar: mix(col, 0.58), bw: 2.5, fs: 12, fw: 400, ink: tc('#3a4562', TH.ink2) },
        { fill: TH.card, stroke: mix(col, 0.74), bar: mix(col, 0.7), bw: 2, fs: 11.5, fw: 400, ink: TH.ink3, dash: true },
        { fill: TH.card, stroke: mix(col, 0.78), bar: mix(col, 0.78), bw: 2, fs: 11.5, fw: 400, ink: TH.ink3, dash: true },
      ][clamp(d, 1, 6)]
    }

    buildHoneySvg() {
      const TH = this.TH()
      const mix = (hex, t) => blend(hex, TH.base, t)
      const tone = (hex, t) => blend(hex, TH.ink0, t)
      const tc = (l, dk) => (TH.dk ? dk : l)
      const cardA = a => `rgba(${TH.cardRGB},${a})`

      const lay = this._honeyCache && this._honeyCache.graph === this.graph ? this._honeyCache.layout : honeyLayout(this.graph, 48)
      this._honeyCache = { graph: this.graph, layout: lay }
      this.honey = lay
      this.map = lay
      const R = lay.R
      const rad = R - 3.6
      const hp = hexD(rad, 7)

      const bg = [0, 1, 2]
        .map(band => {
          const cells = lay.board.filter(b => (band === 0 ? b.d <= 0.55 : band === 1 ? b.d > 0.55 && b.d <= 0.85 : b.d > 0.85))
          if (!cells.length) return ''
          const d = cells
            .map(
              b =>
                hexPts(rad)
                  .map((p, idx) => `${idx ? 'L' : 'M'}${f1(b.x + p[0])},${f1(b.y + p[1])}`)
                  .join('') + 'Z',
            )
            .join('')
          return `<path d="${d}" fill="${TH.hexBg[band]}" stroke="${TH.hexLine[band]}" stroke-width="1"/>`
        })
        .join('')

      const branchKey = this.branchPath ? id(this.branchPath) : ''
      const activeKey = this.editDraft && !this.editDraft.add && this.editDraft.path?.length
        ? id(this.editDraft.path)
        : this.showDetail && this.selected
          ? id(this.selected)
          : ''

      const nodes = lay.items
        .map(it => {
          const col = palette[it.ci % palette.length]
          const groupDelay = Math.min(Math.max(0, it.ci), 10) * 32
          const enterDelay = it.type === 'core' ? 40 + groupDelay : 110 + groupDelay + Math.min(it.j || 0, 8) * 18
          const isSel = activeKey === it.key
          const isTon = Boolean(branchKey && (it.key === branchKey || (it.type === 'core' && it.ci === this.branchPath[0])))
          const isMatch = Boolean(this.searchMatchPath && !this.isDimmed(it.key))
          const cls =
            `cx-node ad-cell ${it.type === 'core' ? 'ad-core' : 'ad-point'}` +
            (isSel ? ' sel' : '') +
            (isTon ? ' ton' : '') +
            (isMatch ? ' match' : '')

          let inner
          if (it.type === 'core') {
            const lines = wrap2(it.core.name, 6)
            inner =
              `<path class="hx-sh" d="${hp}" transform="translate(0,4.5)" fill="${TH.dk ? '#000' : tone(col, 0.35)}" opacity="${TH.dk ? '0.32' : '0.16'}" pointer-events="none"/>` +
              `<path class="hx" d="${hp}" fill="url(#${this.graphId}-g${it.ci % palette.length})" stroke="${tone(col, 0.2)}" stroke-width="0"/>` +
              `<text text-anchor="middle" fill="#fff" font-size="12.5" font-weight="600">${tspans(lines, 15, -3)}</text>` +
              `<text text-anchor="middle" fill="rgba(255,255,255,.78)" font-size="10" y="${lines.length > 1 ? 23 : 17}">${(it.core.children || []).length} 个能力点</text>`
          } else {
            const n = it.node
            const lines = wrap2(n.name, 6)
            const k = (n.children || []).length ? model.stats(n.children).nodes : 0
            const open = branchKey === it.key
            const baseFill = mix(col, 0.9)
            const openFill = mix(col, 0.78)
            const baseStroke = mix(col, 0.5)
            const badgeOpenFill = tone(col, 0.1)
            inner =
              `<path class="hx" d="${hp}" fill="${open ? openFill : baseFill}" stroke="${open ? col : baseStroke}" stroke-width="${open ? 2 : 1.2}" data-fill="${baseFill}" data-open-fill="${openFill}" data-stroke="${baseStroke}" data-open-stroke="${col}"/>` +
              `<text text-anchor="middle" fill="${tc('#26314f', TH.ink2)}" font-size="12">${tspans(lines, 14, 4)}</text>` +
              (k
                ? `<g class="ad-toggle-badge" data-ad="branch" data-path="${it.key}" transform="translate(${f1(rad * 0.5)},${f1(-rad * 0.74)})"><rect x="-11" y="-8.5" width="22" height="17" rx="8.5" fill="${open ? badgeOpenFill : col}" data-fill="${col}" data-open-fill="${badgeOpenFill}" stroke="${TH.card}" stroke-width="1.5"/><text text-anchor="middle" y="3.6" font-size="9.5" font-weight="600" fill="#fff">${k}</text></g>`
                : '')
          }
          return (
            `<g class="${cls}" data-ad="node" data-path="${it.key}" data-core="${it.ci}" data-group="${it.ci}" role="button" tabindex="0" aria-pressed="${isSel}" aria-label="${safe((it.type === 'core' ? '核心能力 ' : '能力点 ') + it.node.name)}" style="--c:${tone(col, 0.15)};--ad-enter-delay:${enterDelay}ms" transform="translate(${f1(it.x)},${f1(it.y)})">` +
            `<g class="cx-anim">${inner}</g></g>`
          )
        })
        .join('')

      const info = model.stats(this.graph)
      const ghosts =
        this.edit && !this.readOnly && info.nodes < model.limit
          ? lay.ghosts
              .map(g => {
                const col = palette[g.ci % palette.length]
                return (
                  `<g class="cx-ghost" data-ad="add-support" data-path="${g.key}" data-core="${g.ci}" transform="translate(${f1(g.x)},${f1(g.y)})" role="button" tabindex="0" aria-label="${safe('为' + g.core.name + '添加能力点')}">` +
                  `<title>添加能力点</title>` +
                  `<path class="gh" d="${hexD(rad - 2, 6)}" fill="${cardA(0.75)}" stroke="${mix(col, 0.35)}" stroke-width="1.3" stroke-dasharray="4 4"/>` +
                  `<path d="M-7,0H7M0,-7V7" stroke="${col}" stroke-width="1.8" stroke-linecap="round"/></g>`
                )
              })
              .join('')
          : ''

      const treeBuilt = this.buildTreeSvg(false)
      return { bg, nodes, ghosts, tree: treeBuilt ? treeBuilt.svg : '' }
    }

    activeSelectionKey() {
      return this.editDraft && !this.editDraft.add && this.editDraft.path?.length
        ? id(this.editDraft.path)
        : this.showDetail && this.selected
          ? id(this.selected)
          : ''
    }

    buildTreeSvg(fresh = false) {
      this.treeData = null
      if (!this.branchPath || this.branchPath.length !== 2 || !this.honey) return null
      const bKey = id(this.branchPath)
      const anchorItem = this.honey.items.find(x => x.key === bKey)
      if (!anchorItem || !(anchorItem.node.children || []).length) {
        this.branchPath = null
        return null
      }

      const coreItem = this.honey.items.find(x => x.type === 'core' && x.ci === anchorItem.ci) || anchorItem
      const dir = 1
      const R = this.honey.R
      const anchor = {
        x: anchorItem.x,
        y: anchorItem.y,
        ex: anchorItem.x + dir * (R - 5.5),
        depth: 1,
      }
      const T = treeLayout(anchorItem.node, this.branchPath, anchor, dir)
      T.ci = anchorItem.ci
      T.anchorItem = anchorItem
      T.anchor = anchor
      T.box = {
        x0: Math.min(anchorItem.x, coreItem.x) - R,
        x1: Math.max(anchorItem.x, coreItem.x) + R,
        y0: Math.min(anchorItem.y, coreItem.y) - R,
        y1: Math.max(anchorItem.y, coreItem.y) + R,
      }
      this.treeData = T

      const TH = this.TH()
      const mix = (hex, t) => blend(hex, TH.base, t)
      const tone = (hex, t) => blend(hex, TH.ink0, t)
      const tc = (l, dk) => (TH.dk ? dk : l)
      const cardA = a => `rgba(${TH.cardRGB},${a})`
      const col = palette[anchorItem.ci % palette.length]
      const rn = anchorItem.node
      const P = T.panel
      const subStats = model.stats(rn.children)
      const activeKey = this.activeSelectionKey()
      const infoText = `下级 ${subStats.nodes} 项 · 最深 ${subStats.depth + 1} 级`
      const hy = P.y + TR.PAD
      const cy = P.y + TR.HEAD - 4

      let panelHtml =
        `<g class="tpanel">` +
        `<rect x="${f1(P.x)}" y="${f1(P.y)}" width="${f1(P.w)}" height="${f1(P.h)}" rx="14" fill="${cardA(0.97)}" stroke="${tc('#dfe6f5', TH.line)}" filter="url(#${this.graphId}-tsh)"/>`
      T.cols.forEach((c, i) => {
        if (i % 2) {
          panelHtml += `<rect x="${f1(c.x - 12)}" y="${f1(cy - 16)}" width="${TR.COLW + 24}" height="${f1(P.y + P.h - cy + 8)}" rx="9" fill="${mix(col, 0.965)}"/>`
        }
      })
      const headSel = activeKey === bKey
      const headMatch = Boolean(this.searchMatchPath && !this.isDimmed(bKey))
      panelHtml +=
        `<g class="cx-node tnode thead${headSel ? ' sel' : ''}${headMatch ? ' match' : ''}" data-ad="branch-detail" data-path="${bKey}" data-core="${anchorItem.ci}" role="button" tabindex="0" aria-pressed="${headSel}" aria-label="${safe(rn.name)}" style="--c:${col}">` +
        `<title>查看「${safe(rn.name)}」的描述</title>` +
        `<rect class="thead-bg" x="${f1(P.x + 8)}" y="${f1(P.y + 8)}" width="${f1(P.w - 48)}" height="${TR.HEAD - 34}" rx="8" fill="transparent"/>` +
        `<rect x="${f1(P.x + TR.PAD)}" y="${f1(hy + 1)}" width="4" height="17" rx="2" fill="${col}"/>` +
        `<text x="${f1(P.x + TR.PAD + 12)}" y="${f1(hy + 15)}" font-size="15" font-weight="600" fill="${TH.ink}">${safe(fitText(rn.name, 15, P.w - 130))}<tspan font-size="11.5" font-weight="400" fill="${TH.mute}" dx="10">1 级能力点</tspan></text>` +
        `<text x="${f1(P.x + TR.PAD + 12)}" y="${f1(hy + 35)}" font-size="12" fill="${TH.sub}">${safe(fitText(rn.description || '暂无描述', 12, P.w - TR.PAD * 2 - 20))}</text>` +
        `<text x="${f1(P.x + TR.PAD + 12)}" y="${f1(hy + 53)}" font-size="11.5" fill="${TH.mute}">${safe(infoText)}</text>` +
        `</g>`
      T.cols.forEach(c => {
        panelHtml +=
          `<text x="${f1(c.x + 2)}" y="${f1(cy)}" font-size="11.5" font-weight="600" fill="${tone(col, 0.1)}">${c.depth} 级<tspan font-weight="400" fill="${TH.mute}">能力</tspan></text>` +
          `<rect x="${f1(c.x + 2)}" y="${f1(cy + 8)}" width="${TR.COLW - 4}" height="1.2" fill="${mix(col, 0.8)}"/>`
      })
      panelHtml +=
        `<g class="tclose" data-ad="close-branch" transform="translate(${f1(P.x + P.w - 20)},${f1(P.y + 20)})" role="button" tabindex="0" aria-label="收起">` +
        `<title>收起</title>` +
        `<circle r="11" fill="${TH.soft}"/>` +
        `<path d="M-4,-4L4,4M4,-4L-4,4" stroke="${TH.softInk}" stroke-width="1.6" stroke-linecap="round"/>` +
        `</g></g>`

      const forkDots = new Map()
      const linksParts = T.links.map(l => {
        const mx = l.col === 0 ? (l.x1 + l.x2) / 2 : l.x1 + TR.GAPX / 2
        if (l.fork) forkDots.set(l.parentKey, [l.x1, l.y1])
        return `<path${l.fork ? ' class="is-fork"' : ''} d="${elbow(l.x1, l.y1, l.x2, l.y2, mx)}" fill="none" stroke="${mix(col, 0.5)}" stroke-width="1.5"/>`
      })
      forkDots.set('__anchor__', [anchor.ex, anchor.y])
      const dotsHtml = [...forkDots.values()]
        .map(([cx, cyVal]) => `<circle class="ad-branch-junction" cx="${f1(cx)}" cy="${f1(cyVal)}" r="2.4" fill="${mix(col, 0.35)}"/>`)
        .join('')
      const linksHtml = `<g class="tlinks">${linksParts.join('')}${dotsHtml}</g>`

      const nodesHtml = T.nodes
        .map(n => {
          const s = this.lvStyle(n.depth, col)
          const childCount = (n.node.children || []).length
          const isSel = activeKey === n.key
          const isMatch = Boolean(this.searchMatchPath && !this.isDimmed(n.key))
          const cls = 'cx-node tnode' + (isSel ? ' sel' : '') + (isMatch ? ' match' : '')
          const delay = fresh ? n.col * 45 : 0
          return (
            `<g class="${cls}" data-ad="tree-node" data-path="${n.key}" data-core="${anchorItem.ci}" style="--c:${col};animation-delay:${delay}ms" transform="translate(${f1(n.x)},${f1(n.y)})" role="button" tabindex="0" aria-pressed="${isSel}" aria-label="${safe(n.node.name)}">` +
            `<title>${safe(n.node.name)}</title>` +
            `<rect class="tb" width="${n.w}" height="${n.h}" rx="8" fill="${s.fill}" stroke="${s.stroke}"${s.dash ? ' stroke-dasharray="4 3"' : ''}/>` +
            `<rect x="0" y="6" width="${s.bw}" height="${n.h - 12}" rx="${s.bw / 2}" fill="${s.bar}"/>` +
            `<text x="12" y="${f1(n.h / 2 + 4.4)}" font-size="${s.fs}" font-weight="${s.fw}" fill="${s.ink}">${safe(fitText(n.node.name, s.fs, n.w - (childCount ? 36 : 20)))}</text>` +
            (childCount ? `<text class="ad-branch-node-count${childCount > 1 ? ' is-multi' : ''}" x="${n.w - 10}" y="${f1(n.h / 2 + 4)}" text-anchor="end" font-size="10.5" fill="${mix(col, 0.35)}">${childCount}</text>` : '') +
            `</g>`
          )
        })
        .join('')

      const svg =
        `<g transform="translate(${f1(anchor.ex)},${f1(anchor.y)})">` +
        `<g class="cx-tree-pop"><g transform="translate(${f1(-anchor.ex)},${f1(-anchor.y)})">` +
        panelHtml +
        linksHtml +
        nodesHtml +
        `</g></g></g>`

      return { svg, key: bKey, tree: T }
    }

    syncTreeLayer(animate = false) {
      root.clearTimeout?.(this.treeAnimTimer)
      const treeEl = this.treeEl || this.querySelector?.('svg.cx-svg:not(.wheel) g.cx-tree')
      if (this.view !== 'honeycomb' || !this.branchPath || this.branchPath.length !== 2) {
        this.treeData = null
        if (treeEl) {
          treeEl.classList?.remove?.('in')
          treeEl.innerHTML = ''
          if (treeEl.dataset) treeEl.dataset.root = ''
        }
        return false
      }
      const prevRoot = treeEl?.dataset?.root || ''
      const nextKey = id(this.branchPath)
      const fresh = animate && prevRoot !== nextKey
      const built = this.buildTreeSvg(fresh)
      if (!built) {
        if (treeEl) {
          treeEl.classList?.remove?.('in')
          treeEl.innerHTML = ''
          if (treeEl.dataset) treeEl.dataset.root = ''
        }
        return false
      }
      if (treeEl) {
        const reduced = root.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches
        treeEl.classList?.remove?.('in')
        treeEl.innerHTML = built.svg
        if (treeEl.dataset) treeEl.dataset.root = built.key
        if (fresh && !reduced) {
          void treeEl.getBoundingClientRect?.()
          treeEl.classList?.add?.('in')
          this.treeAnimTimer = root.setTimeout?.(() => {
            treeEl.classList?.remove?.('in')
          }, 560)
        }
      }
      return true
    }

    syncSelectionInPlace() {
      const activeKey = this.activeSelectionKey()
      const branchKey = this.branchPath ? id(this.branchPath) : ''
      const svg = this.svgEl || this.querySelector?.('svg.cx-svg')
      if (svg) {
        const hasMatch = Boolean(this.searchMatchPath)
        svg.classList.toggle('tree-on', this.view !== 'wheel' && Boolean(branchKey))
        svg.classList.toggle('cf', hasMatch)
        if (branchKey) svg.classList.remove('hl')
        svg.querySelectorAll('.cx-node').forEach(el => {
          const p = el.dataset.path || ''
          const isSel = activeKey === p
          el.classList.toggle('sel', isSel)
          el.classList.toggle('match', hasMatch && !this.isDimmed(p))
          el.setAttribute('aria-pressed', String(isSel))
          if (branchKey) el.classList.remove('hot')
          if (this.view !== 'wheel' && !el.classList.contains('tnode')) {
            const isTon = Boolean(branchKey && (p === branchKey || (el.classList.contains('ad-core') && Number(el.dataset.core) === this.branchPath[0])))
            el.classList.toggle('ton', isTon)
            if (el.classList.contains('ad-point')) {
              const isOpen = branchKey === p
              const hx = el.querySelector('.hx')
              if (hx) {
                hx.setAttribute('fill', isOpen ? hx.dataset.openFill : hx.dataset.fill)
                hx.setAttribute('stroke', isOpen ? hx.dataset.openStroke : hx.dataset.stroke)
                hx.setAttribute('stroke-width', isOpen ? '2' : '1.2')
              }
              const badgeRect = el.querySelector('.ad-toggle-badge rect')
              if (badgeRect) {
                badgeRect.setAttribute('fill', isOpen ? badgeRect.dataset.openFill : badgeRect.dataset.fill)
              }
            }
          }
        })
      }
    }

    // Legacy drawBranch helper preserved for direct unit test invocation in tests/ability-dimension.test.mjs
    drawBranch(animate = false) {
      if (!this.branchPath) return ''
      const bKey = id(this.branchPath)
      const anchor = this.map?.cells?.find(cell => cell.item && !cell.add && id(cell.item.path) === bKey)
      if (!anchor?.item?.item?.children?.length) {
        this.branchPath = null
        return ''
      }
      const parent = anchor.item.item
      const groupColor = palette[this.branchPath[0] % palette.length]
      const tree = branchLayout(parent, this.branchPath)
      const x = anchor.x + radius + 32
      const y = Math.max(0, anchor.y - tree.height / 2)
      const rootMidY = tree.height / 2
      const l2Nodes = tree.nodes.filter(n => n.path.length === 3)
      const entryLines = l2Nodes
        .map(n => `<path${l2Nodes.length > 1 ? ' class="is-fork"' : ''} d="${elbow(0, rootMidY, n.x, n.y, 8)}"/>`)
        .join('')
      const forkOrigins = new Map()
      const branchLinks = tree.links
        .map(([p, c]) => {
          const start = p.x + tree.cardWidth
          const bend = (start + c.x) / 2
          const isFork = (p.item.children?.length || 0) > 1
          if (isFork) forkOrigins.set(id(p.path), [start, p.y])
          return `<path${isFork ? ' class="is-fork"' : ''} d="${elbow(start, p.y, c.x, c.y, bend)}"/>`
        })
        .join('')
      const forkDots = [...forkOrigins.values()]
        .map(([cx, cy]) => `<circle class="ad-branch-junction" cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="2.3"/>`)
        .join('')
      const cells = tree.nodes
        .map(node => {
          const path = id(node.path)
          const childCount = node.item.children?.length || 0
          return (
            `<button type="button" data-ad="node" data-path="${path}" class="ad-branch-node" style="left:${node.x}px;top:${node.y - tree.cardHeight / 2}px">` +
            `<span class="ad-branch-node-text"><strong>${safe(node.item.name)}</strong></span>` +
            (childCount ? `<span class="ad-branch-node-count${childCount > 1 ? ' is-multi' : ''}">${childCount}</span>` : '') +
            `</button>`
          )
        })
        .join('')
      return (
        `<section class="ad-branch${animate ? ' ad-branch-enter' : ''}" style="--ad-branch-color:${groupColor};left:${x}px;top:${y}px;width:${tree.width}px;height:${tree.height}px">` +
        `<svg aria-hidden="true" class="ad-branch-links" viewBox="0 0 ${tree.width} ${tree.height}">${entryLines}${branchLinks}${forkDots}</svg>${cells}</section>`
      )
    }

    honeyBounds() {
      if (this.treeData) {
        const P = this.treeData.panel
        const b = this.treeData.box
        return {
          x0: Math.min(P.x, b.x0) - 10,
          x1: Math.max(P.x + P.w, b.x1) + 10,
          y0: Math.min(P.y, b.y0) - 10,
          y1: Math.max(P.y + P.h, b.y1) + 10,
        }
      }
      const lay = this.honey
      if (!lay) return { x0: -240, x1: 240, y0: -180, y1: 180 }
      let x0 = Infinity
      let y0 = Infinity
      let x1 = -Infinity
      let y1 = -Infinity
      const ext = (x, y, r) => {
        x0 = Math.min(x0, x - r)
        y0 = Math.min(y0, y - r)
        x1 = Math.max(x1, x + r)
        y1 = Math.max(y1, y + r)
      }
      lay.items.forEach(it => ext(it.x, it.y, lay.R))
      if (this.edit) lay.ghosts.forEach(g => ext(g.x, g.y, lay.R))
      if (!Number.isFinite(x0)) return { x0: -240, x1: 240, y0: -180, y1: 180 }
      return { x0: x0 - 12, x1: x1 + 12, y0: y0 - 12, y1: y1 + 12 }
    }

    markInteracting() {
      const svg = this.svgEl || this.querySelector?.('svg.cx-svg')
      if (!svg) return
      svg.classList.add('interacting')
      root.clearTimeout?.(this.interactTimer)
      this.interactTimer = root.setTimeout?.(() => {
        svg.classList.remove('interacting')
      }, 180)
    }

    setHoneyCam(cam, anim = false) {
      this.cam = cam
      const camG = (this.view !== 'wheel' && this.camEl) || this.querySelector?.('svg.cx-svg:not(.wheel) g.cam')
      if (camG) {
        const reduced = root.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches
        camG.style.transition = anim && !reduced ? 'transform .46s cubic-bezier(.22,1,.36,1)' : 'none'
        camG.style.transform = `translate3d(${f1(cam.tx)}px,${f1(cam.ty)}px,0) scale(${cam.k.toFixed(4)})`
      }
      if ((this.popEl || this.querySelector?.('.cx-pop'))?.classList?.contains('on')) this.placePop()
    }

    scheduleHoneyCam() {
      if (this.camFrame) return
      this.camFrame = requestAnimationFrame(() => {
        this.camFrame = 0
        this.setHoneyCam(this.cam, false)
      })
    }

    fitHoney(anim = false) {
      const stage = this.stageEl || this.querySelector?.('.cx-stage')
      if (!stage || !this.honey) return
      const W = stage.clientWidth || stage.getBoundingClientRect?.().width || 0
      const H = stage.clientHeight || stage.getBoundingClientRect?.().height || 0
      if (W < 40 || H < 40) return
      const b = this.honeyBounds()
      const bw = Math.max(1, b.x1 - b.x0)
      const bh = Math.max(1, b.y1 - b.y0)
      const padT = this.edit ? 64 : 24
      const padB = 64
      const maxK = this.treeData ? 1.05 : 1.2
      const k = clamp(Math.min((W - 48) / bw, Math.max(40, H - padT - padB) / bh), 0.3, maxK)
      this.fitted = true
      this.zoom = null
      this.setHoneyCam(
        {
          k,
          tx: W / 2 - (b.x0 + bw / 2) * k,
          ty: padT + (H - padT - padB) / 2 - (b.y0 + bh / 2) * k,
        },
        anim,
      )
    }

    zoomHoneyAt(mx, my, factor, anim = false, defer = false) {
      const k = clamp(this.cam.k * factor, 0.25, 3)
      const ratio = k / this.cam.k
      this.fitted = false
      this.zoom = k
      this.cam = {
        k,
        tx: mx - (mx - this.cam.tx) * ratio,
        ty: my - (my - this.cam.ty) * ratio,
      }
      if (defer) {
        this.markInteracting()
        this.scheduleHoneyCam()
      } else {
        this.setHoneyCam(this.cam, anim)
      }
    }

    bindHoneyStage() {
      const stage = this.stageEl || this.querySelector?.('.cx-stage')
      const svg = this.svgEl || stage?.querySelector?.('svg.cx-svg')
      if (!stage || !svg) return

      let drag = null
      let hotCore = null
      let pendingHot = undefined
      let cachedRect = null
      let rectExpire = 0

      // Pre-index honeycomb nodes by core id so hover never runs querySelectorAll
      const coreGroups = new Map()
      svg.querySelectorAll('.cx-node[data-core]').forEach(el => {
        const cid = el.dataset.core
        let arr = coreGroups.get(cid)
        if (!arr) {
          arr = []
          coreGroups.set(cid, arr)
        }
        arr.push(el)
      })
      let activeHotEls = []

      const setHot = cid => {
        const next = cid !== null && cid !== '' && !this.treeData ? cid : null
        if (next === hotCore) return
        hotCore = next
        for (let i = 0; i < activeHotEls.length; i++) activeHotEls[i].classList.remove('hot')
        activeHotEls = []
        svg.classList.toggle('hl', next !== null)
        if (next !== null) {
          const group = coreGroups.get(next)
          if (group) {
            for (let i = 0; i < group.length; i++) group[i].classList.add('hot')
            activeHotEls = group
          }
        }
      }

      const onMove = e => {
        if (!drag) return
        if (!drag.moved && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) > 4) {
          drag.moved = true
          this.suppressClick = true
          setHot(null)
          svg.classList.add('drag')
          this.markInteracting()
        }
        if (drag.moved) {
          this.fitted = false
          this.zoom = this.cam.k
          this.cam = {
            k: this.cam.k,
            tx: drag.tx + e.clientX - drag.x,
            ty: drag.ty + e.clientY - drag.y,
          }
          this.markInteracting()
          this.scheduleHoneyCam()
        }
      }

      const onUp = () => {
        if (!drag) return
        const moved = drag.moved
        drag = null
        svg.classList.remove('drag')
        if (moved) root.setTimeout?.(() => { this.suppressClick = false }, 0)
      }

      root.addEventListener('pointermove', onMove, { passive: true })
      root.addEventListener('pointerup', onUp)
      root.addEventListener('pointercancel', onUp)
      this.unbindStageDrag = () => {
        root.removeEventListener('pointermove', onMove)
        root.removeEventListener('pointerup', onUp)
        root.removeEventListener('pointercancel', onUp)
      }

      svg.addEventListener('pointerdown', e => {
        if (e.button !== 0) return
        this.suppressClick = false
        drag = { x: e.clientX, y: e.clientY, tx: this.cam.tx, ty: this.cam.ty, moved: false }
      })

      svg.addEventListener(
        'pointermove',
        e => {
          if (drag || e.pointerType === 'touch' || this.treeData) return
          const n = e.target.closest?.('.cx-node[data-core]')
          pendingHot = n && !n.classList.contains('tnode') ? n.dataset.core : null
          if (!this.hoverFrame) {
            this.hoverFrame = requestAnimationFrame(() => {
              this.hoverFrame = 0
              if (pendingHot !== undefined) {
                const targetCore = pendingHot
                pendingHot = undefined
                setHot(targetCore)
              }
            })
          }
        },
        { passive: true },
      )

      svg.addEventListener('pointerleave', () => {
        pendingHot = undefined
        if (!drag) setHot(null)
      })

      stage.addEventListener(
        'wheel',
        e => {
          if (e.target.closest?.('.cx-pop')) return
          e.preventDefault()
          const now = root.performance?.now?.() || Date.now()
          if (!cachedRect || now > rectExpire) {
            cachedRect = stage.getBoundingClientRect()
            rectExpire = now + 240
          }
          const unit = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? stage.clientHeight : 1
          const delta = e.deltaY * unit * (e.ctrlKey ? 0.01 : 0.0016)
          if (delta) {
            this.zoomHoneyAt(e.clientX - cachedRect.left, e.clientY - cachedRect.top, Math.exp(-clamp(delta, -0.5, 0.5)), false, true)
          }
        },
        { passive: false },
      )

      stage.onkeydown = e => {
        const target = e.target.closest?.('[role="button"]')
        if (target && (e.key === 'Enter' || e.key === ' ') && target.closest?.('svg.cx-svg')) {
          e.preventDefault()
          this.onClick({ target, detail: 1 })
        }
      }
    }

    /* ---------- 六边形能力轮盘（全部层级） ---------- */
    splitChinese(text, linesCount) {
      const cacheKey = linesCount + '|' + text
      const cached = splitCache.get(cacheKey)
      if (cached) return cached
      const ch = [...text]
      const n = ch.length
      if (linesCount <= 1 || n < linesCount) return [text]
      const off = []
      let o = 0
      ch.forEach(c => {
        off.push(o)
        o = c === '与' ? 0 : o + 1
      })
      const pen = p => (ch[p] === '与' ? 0 : ch[p - 1] === '与' ? 1 : off[p] % 2 === 0 ? 2 : 12)
      let best = null
      const search = (start, left, cuts) => {
        if (left === 1) {
          const ps = [0, ...cuts, n]
          const ls = ps.slice(1).map((e, i) => e - ps[i])
          const sc = Math.max(...ls) * 10 + cuts.reduce((t, p) => t + pen(p), 0) + ls.filter(l => l === 1).length * 8
          if (!best || sc < best.sc) best = { sc, ps }
          return
        }
        for (let p = start + 1; p <= n - left + 1; p++) search(p, left - 1, [...cuts, p])
      }
      search(0, linesCount, [])
      const res = best.ps.slice(1).map((e, i) => ch.slice(best.ps[i], e).join(''))
      if (splitCache.size > 400) splitCache.clear()
      splitCache.set(cacheKey, res)
      return res
    }

    pointInSegment(segment, x, y) {
      let t = Math.atan2(y, x)
      while (t < segment.start) t += 2 * Math.PI
      while (t > segment.start + 2 * Math.PI) t -= 2 * Math.PI
      const r = Math.hypot(x, y)
      const m = 2.5 / Math.max(r, 1)
      const unit = Math.hypot(...hexPoint(1, t))
      return t >= segment.start + m && t <= segment.end - m && r >= segment.inner * unit + 2.5 && r <= segment.outer * unit - 2.5
    }

    wheelCoreLabel(segment, name, fill = '#fff') {
      const n = [...name].length
      for (const f of [12.5, 11.5, 10.5]) {
        for (const k of [1, 2, 3]) {
          if (k > n) break
          const lines = this.splitChinese(name, k)
          const lh = f + 3
          const bw = Math.max(...lines.map(l => tw(l, f))) + 2
          const bh = lines.length * lh
          for (const ua of [0.5, 0.4, 0.6, 0.3, 0.7, 0.22, 0.78]) {
            for (const ur of [0.5, 0.42, 0.58, 0.34, 0.66, 0.27, 0.73]) {
              const t = segment.start + (segment.end - segment.start) * ua
              const unit = Math.hypot(...hexPoint(1, t))
              const ri = segment.inner * unit
              const ro = segment.outer * unit
              const rr = ri + (ro - ri) * ur
              const cx = rr * Math.cos(t)
              const cy = rr * Math.sin(t)
              let ok = true
              for (let i = 0; i <= 4 && ok; i++) {
                const px = cx - bw / 2 + (bw * i) / 4
                const py = cy - bh / 2 + (bh * i) / 4
                ok =
                  this.pointInSegment(segment, px, cy - bh / 2) &&
                  this.pointInSegment(segment, px, cy + bh / 2) &&
                  this.pointInSegment(segment, cx - bw / 2, py) &&
                  this.pointInSegment(segment, cx + bw / 2, py)
              }
              if (ok) {
                return `<text class="wl ad-wl" text-anchor="middle" font-size="${f}" font-weight="600" fill="${fill}" transform="translate(${f1(cx)},${f1(cy)})">${tspans(lines, lh, f * 0.35)}</text>`
              }
            }
          }
        }
      }
      return ''
    }

    wheelLabel(segment, col) {
      const TH = this.TH()
      const tone = (hex, t) => blend(hex, TH.ink0, t)
      const tc = (l, dk) => (TH.dk ? dk : l)
      const { node, mid, position, inner, outer, span, path, start } = segment
      const lv = path.length - 1
      const rawName = lv === 0 && [...node.name].length > 6 ? node.name.replace(/能力$/, '') : node.name
      const fw = lv === 0 ? 600 : lv === 1 ? 500 : 400
      const fill = lv === 0 ? '#fff' : lv === 1 ? tone(col, 0.5) : lv === 2 ? tc('#26314f', TH.ink1) : tc('#3a4562', TH.ink2)

      if (lv === 0) {
        const horiz = this.wheelCoreLabel(segment, rawName, fill)
        if (horiz) return horiz
      }

      const arc = Math.min(220, Math.hypot(...position) * Math.min(span, Math.PI) * 0.88)
      const thickness = (outer - inner) * 0.87
      if (Math.max(arc, thickness) < 20 || Math.min(arc, thickness) < 12) return ''
      const chars = [...rawName]
      const deg = (mid * 180) / Math.PI
      const upright = angle => (((angle + 270) % 180) + 180) % 180 - 90
      const orientations = [
        [upright(deg + 90), arc, thickness],
        [upright(deg), thickness, arc],
      ]
      const render = (lines, angle, font) => {
        const labelWidth = Math.max(...lines.map(line => tw(line, font)))
        const halfWidth = labelWidth / 2 + 1
        const halfHeight = (lines.length * (font + 2)) / 2
        const rad = (angle * Math.PI) / 180
        const cos = Math.cos(rad)
        const sin = Math.sin(rad)
        for (const sx of [-1, 0, 1]) {
          for (const sy of [-1, 0, 1]) {
            const x = position[0] + sx * halfWidth * cos - sy * halfHeight * sin
            const y = position[1] + sx * halfWidth * sin + sy * halfHeight * cos
            const t = Math.atan2(y, x)
            const r = Math.hypot(x, y)
            const relative = (((t - start) % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI)
            const unit = Math.hypot(...hexPoint(1, t))
            if (relative > span || r < (inner + 2) * unit || r > (outer - 2) * unit) return ''
          }
        }
        return `<text class="wl ad-wl" text-anchor="middle" font-size="${font}" font-weight="${fw}" fill="${fill}" transform="translate(${f1(position[0])},${f1(position[1])}) rotate(${f1(angle)})">${tspans(lines, font + 2.5, font * 0.35)}</text>`
      }

      for (const font of [12.5, 11.5, 10.5]) {
        for (const [angle, width, height] of orientations) {
          const count = Math.floor((width - 5) / font)
          if (count < 2 || height < font + 3) continue
          const rowCount = chars.length > count ? 2 : 1
          if (rowCount === 2 && (height < 2 * font + 5 || chars.length > 2 * count)) continue
          const split = Math.ceil(chars.length / rowCount)
          const label = render([chars.slice(0, split).join(''), chars.slice(split).join('')].filter(Boolean), angle, font)
          if (label) return label
        }
      }
      for (const [angle, width, height] of orientations.slice().sort((a, b) => b[1] - a[1])) {
        const limit = Math.min(chars.length, Math.floor((width - 3) / 10.5))
        for (const rows of [2, 1]) {
          if (height < rows * 12) continue
          for (let count = limit; count * rows >= 4; count--) {
            const lines = rows === 2 ? [chars.slice(0, count).join(''), chars.slice(count, count * 2 - 1).join('')] : [chars.slice(0, count - 1).join('')]
            if (!lines.at(-1)) continue
            if (chars.length >= count * rows) lines[lines.length - 1] += '…'
            const label = render(lines, angle, 10.5)
            if (label) return label
          }
        }
      }
      return ''
    }

    // Center hub preview (note: tests/ability-dimension.test.mjs verifies hubLabel([0]) -> 下级 N 项 / 没有下级 without course suffix)
    hubLabel(path) {
      const TH = this.TH()
      const lit = hex => (TH.dk ? blend(hex, TH.ink0, 0.3) : hex)
      const active = path || this.wheelFocus || []
      const node = active.length ? nodeAt(this.graph, active) : null
      const info = model.stats(this.graph)
      const lv = active.length - 1
      const tag = path
        ? lv === 0
          ? '核心能力'
          : lv === 1
            ? '1 级能力点'
            : `${lv} 级能力`
        : node
          ? lv === 0
            ? '核心能力'
            : lv === 1
              ? '1 级能力点'
              : `${lv} 级能力`
          : '能力轮盘'
      const label = node ? node.name : `${this.graph.length} 项核心能力`
      const lines = wrap2(label, 7).map(s => fitText(s, 13, 98))
      const two = lines.length > 1
      const desc = node ? model.stats(node.children).nodes : 0
      const up = !path && Boolean(node)
      const summary = path
        ? desc
          ? `下级 ${desc} 项`
          : '没有下级'
        : node
          ? '↑ 返回上一级'
          : `共 ${Math.max(0, info.nodes - this.graph.length)} 项 · ${Math.max(1, info.depth - 1)} 级`
      const short = fitText(summary, 10.5, 100)
      return (
        `<text y="${two ? -22 : -15}" text-anchor="middle" font-size="10.5" fill="${TH.mute}">${safe(tag)}</text>` +
        `<text text-anchor="middle" font-size="13" font-weight="600" fill="${TH.ink}" transform="translate(0,${two ? 1 : 4.5})">${tspans(lines, 16)}</text>` +
        `<text y="${two ? 30 : 23}" text-anchor="middle" font-size="10.5" fill="${up ? lit(palette[0]) : TH.mute}" class="ad-hub-tag${up ? ' ad-hub-up' : ''}">${safe(short)}</text>`
      )
    }

    buildWheelSvg(previous) {
      const TH = this.TH()
      const mix = (hex, t) => blend(hex, TH.base, t)
      const tone = (hex, t) => blend(hex, TH.ink0, t)
      const { segments, extent, hub } = this.map
      const activeKey = this.editDraft && !this.editDraft.add && this.editDraft.path?.length
        ? id(this.editDraft.path)
        : this.showDetail && this.selected
          ? id(this.selected)
          : ''

      const bg = `<circle r="${f1((extent || 362) + 90)}" fill="url(#${this.graphId}-halo)"/>`
      const nodes = segments
        .map(segment => {
          const { path, node, inner, outer, start, end } = segment
          const key = id(path)
          const lv = path.length - 1
          const col = palette[path[0] % palette.length]
          const fill = lv === 0 ? `url(#${this.graphId}-g${path[0] % palette.length})` : mix(col, WFILL[Math.min(lv, 6)])
          const isSel = activeKey === key
          const isMatch = Boolean(this.searchMatchPath && !this.isDimmed(key))
          const fadeIn = previous && !previous.has(key)
          const cls =
            'cx-node wseg ad-segment' +
            (lv >= 2 ? ' thin' : '') +
            (isSel ? ' sel' : '') +
            (isMatch ? ' match' : '') +
            (fadeIn ? ' fin' : '')
          return (
            `<g class="${cls}" role="button" tabindex="0" aria-label="${safe((levels[lv] || '能力') + ' ' + node.name)}" aria-pressed="${isSel}" data-ad="wheel-node" data-path="${key}" data-core="${path[0]}" style="--c:${tone(col, 0.1)}">` +
            `<title>${safe(node.name)}</title>` +
            `<path class="ws ad-ws" d="${segmentPath(inner, outer, start, end)}" fill="${fill}"/>` +
            this.wheelLabel(segment, col) +
            `</g>`
          )
        })
        .join('')

      const atRoot = !this.wheelFocus.length
      const tree =
        `<g class="whub ad-wheel-hub${atRoot ? ' root' : ''}" data-ad="wheel-up" role="button" tabindex="${atRoot ? '-1' : '0'}" aria-label="${atRoot ? '能力轮盘中心' : '返回上一级'}">` +
        `<path d="${hexD((hub || WH_HOLE) - 2, 10)}" fill="${TH.card}" stroke="${TH.line}"/>` +
        `<g class="ad-hub-label">${this.hubLabel()}</g></g>`

      return { bg, nodes, ghosts: '', tree }
    }

    setWheelCam(cam, anim = false) {
      this.wheelCam = cam
      const group = (this.view === 'wheel' && this.camEl) || this.querySelector?.('svg.cx-svg.wheel g.cam')
      if (group) {
        const reduced = root.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches
        group.style.transition = anim && !reduced ? 'transform .42s cubic-bezier(.22,1,.36,1)' : 'none'
        group.style.transform = `translate3d(${f1(cam.tx)}px,${f1(cam.ty)}px,0) scale(${cam.k.toFixed(4)})`
      }
      if ((this.popEl || this.querySelector?.('.cx-pop'))?.classList?.contains('on')) this.placePop()
    }

    scheduleWheelCam() {
      if (this.camFrame) return
      this.camFrame = requestAnimationFrame(() => {
        this.camFrame = 0
        this.setWheelCam(this.wheelCam, false)
      })
    }

    fitWheel(anim = false) {
      const stage = this.stageEl || this.querySelector?.('.cx-stage')
      if (!stage) return
      const W = stage.clientWidth || stage.getBoundingClientRect?.().width || 0
      const H = stage.clientHeight || stage.getBoundingClientRect?.().height || 0
      if (W < 40 || H < 40) return
      const extent = (this.map?.extent || 362) + 30
      const span = extent * 2
      const padT = this.edit ? 64 : 16
      const padB = 24
      const k = clamp(Math.min((W - 48) / span, Math.max(40, H - padT - padB) / span), 0.3, 1.15)
      this.wheelFitted = true
      this.setWheelCam({ k, tx: W / 2, ty: padT + (H - padT - padB) / 2 }, anim)
    }

    zoomWheelAt(mx, my, factor, anim = false, defer = false) {
      const k = clamp(this.wheelCam.k * factor, 0.3, 3)
      const ratio = k / this.wheelCam.k
      this.wheelFitted = false
      this.wheelCam = {
        k,
        tx: mx - (mx - this.wheelCam.tx) * ratio,
        ty: my - (my - this.wheelCam.ty) * ratio,
      }
      if (defer) {
        this.markInteracting()
        this.scheduleWheelCam()
      } else {
        this.setWheelCam(this.wheelCam, anim)
      }
    }

    bindWheelStage(stage) {
      const svg = this.svgEl || stage?.querySelector?.('svg.cx-svg.wheel')
      if (!stage || !svg) return
      let drag = null
      let pendingKey = undefined
      let cachedRect = null
      let rectExpire = 0

      // Pre-index wheel segments so hover only touches ancestors + descendants instead of all 600+ segments
      const segMap = new Map()
      const childMap = new Map()
      svg.querySelectorAll('.wseg').forEach(el => {
        const key = el.dataset.path
        if (!key) return
        segMap.set(key, el)
        const dot = key.lastIndexOf('.')
        if (dot > 0) {
          const parentKey = key.slice(0, dot)
          let list = childMap.get(parentKey)
          if (!list) {
            list = []
            childMap.set(parentKey, list)
          }
          list.push(key)
        }
      })
      this.wheelSegMap = segMap
      this.wheelChildMap = childMap
      this.wheelHubEl = svg.querySelector('.ad-hub-label')
      this.activeWheelEls = []

      const onMove = event => {
        if (!drag) return
        if (!drag.moved && Math.hypot(event.clientX - drag.x, event.clientY - drag.y) > 4) {
          drag.moved = true
          this.suppressClick = true
          svg.classList.add('drag')
          this.markInteracting()
        }
        if (drag.moved) {
          this.wheelFitted = false
          this.wheelCam = { k: this.wheelCam.k, tx: drag.tx + event.clientX - drag.x, ty: drag.ty + event.clientY - drag.y }
          this.markInteracting()
          this.scheduleWheelCam()
        }
      }
      const onUp = () => {
        if (!drag) return
        const moved = drag.moved
        drag = null
        svg.classList.remove('drag')
        if (moved) root.setTimeout?.(() => { this.suppressClick = false }, 0)
      }
      root.addEventListener('pointermove', onMove, { passive: true })
      root.addEventListener('pointerup', onUp)
      root.addEventListener('pointercancel', onUp)
      this.unbindWheelDrag = () => {
        root.removeEventListener('pointermove', onMove)
        root.removeEventListener('pointerup', onUp)
        root.removeEventListener('pointercancel', onUp)
      }
      svg.addEventListener('pointerdown', event => {
        if (event.button !== 0) return
        this.suppressClick = false
        drag = { x: event.clientX, y: event.clientY, tx: this.wheelCam.tx, ty: this.wheelCam.ty, moved: false }
      })
      svg.addEventListener(
        'pointermove',
        event => {
          if (drag) return
          const seg = event.target.closest?.('.wseg')
          pendingKey = seg ? seg.dataset.path : ''
          if (!this.hoverFrame) {
            this.hoverFrame = requestAnimationFrame(() => {
              this.hoverFrame = 0
              if (pendingKey !== undefined) {
                const nextKey = pendingKey
                pendingKey = undefined
                if (nextKey !== this.hoverKey) this.highlightWheel(nextKey)
              }
            })
          }
        },
        { passive: true },
      )
      svg.addEventListener('pointerleave', () => {
        pendingKey = undefined
        if (this.hoverKey) this.highlightWheel('')
      })
      svg.addEventListener('dblclick', event => {
        const seg = event.target.closest?.('.wseg')
        if (!seg || this.edit) return
        event.preventDefault()
        const path = seg.dataset.path.split('.').map(Number)
        const node = nodeAt(this.graph, path)
        if (node?.children?.length) this.setWheelFocus(path)
      })
      stage.addEventListener(
        'wheel',
        event => {
          if (event.target.closest?.('.cx-pop')) return
          event.preventDefault()
          const now = root.performance?.now?.() || Date.now()
          if (!cachedRect || now > rectExpire) {
            cachedRect = stage.getBoundingClientRect()
            rectExpire = now + 240
          }
          const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? stage.clientHeight : 1
          const delta = event.deltaY * unit * (event.ctrlKey ? 0.01 : 0.0016)
          if (delta) {
            this.zoomWheelAt(event.clientX - cachedRect.left, event.clientY - cachedRect.top, Math.exp(-clamp(delta, -0.5, 0.5)), false, true)
          }
        },
        { passive: false },
      )
      stage.onkeydown = event => {
        const target = event.target.closest?.('g[role="button"]')
        if (target && (event.key === 'Enter' || event.key === ' ')) {
          event.preventDefault()
          this.onClick({ target, detail: 1 })
        }
      }
    }

    highlightWheel(key) {
      const svg = this.svgEl || this.querySelector?.('svg.cx-svg.wheel')
      if (!svg) return
      this.hoverKey = key
      svg.classList.toggle('whl', Boolean(key))
      const prev = this.activeWheelEls || []
      for (let i = 0; i < prev.length; i++) prev[i].classList.remove('pth')
      const nextEls = []
      if (key && this.wheelSegMap) {
        // Highlight self and ancestors
        const parts = key.split('.')
        let acc = ''
        for (let i = 0; i < parts.length; i++) {
          acc = i ? acc + '.' + parts[i] : parts[i]
          const el = this.wheelSegMap.get(acc)
          if (el) {
            el.classList.add('pth')
            nextEls.push(el)
          }
        }
        // Highlight descendants via pre-indexed childMap
        const stack = [...(this.wheelChildMap?.get(key) || [])]
        while (stack.length) {
          const childKey = stack.pop()
          const el = this.wheelSegMap.get(childKey)
          if (el) {
            el.classList.add('pth')
            nextEls.push(el)
          }
          const grand = this.wheelChildMap?.get(childKey)
          if (grand) {
            for (let i = 0; i < grand.length; i++) stack.push(grand[i])
          }
        }
      } else if (key) {
        svg.querySelectorAll('.wseg').forEach(el => {
          const other = el.dataset.path
          if (key === other || key.startsWith(other + '.') || other.startsWith(key + '.')) {
            el.classList.add('pth')
            nextEls.push(el)
          }
        })
      }
      this.activeWheelEls = nextEls
      const hub = this.wheelHubEl || svg.querySelector('.ad-hub-label')
      if (hub) hub.innerHTML = this.hubLabel(key ? key.split('.').map(Number) : null)
    }

    wheelControlsMarkup(depth) {
      const max = Math.max(1, depth - 1)
      const cur = Math.min(this.level, max)
      const buttons = Array.from(
        { length: max },
        (_, i) =>
          `<button type="button" data-ad="depth" data-level="${i + 1}" class="${i + 1 === cur ? 'on' : ''}" aria-pressed="${i + 1 === cur}" title="${i + 1 === max ? '展开全部层级' : `只显示到第 ${i + 1} 级`}">${i + 1}</button>`,
      ).join('')
      const crumb = this.wheelFocus.length
        ? `<span class="dv"></span><span class="crumb"><a data-ad="wheel-focus" data-path="">全部</a>` +
          this.wheelFocus
            .map((_, i) => {
              const path = this.wheelFocus.slice(0, i + 1)
              const nm = cut(nodeAt(this.graph, path)?.name || '', i === this.wheelFocus.length - 1 ? 10 : 8)
              return `<i>›</i>${i === this.wheelFocus.length - 1 ? `<b>${safe(nm)}</b>` : `<a data-ad="wheel-focus" data-path="${id(path)}">${safe(nm)}</a>`}`
            })
            .join('') +
          `</span>`
        : `<span class="nt">单击查看描述 · 双击放大这一支 · 点中心返回上一级</span>`
      return `<span>显示到</span><div class="lvd">${buttons}</div><span>级</span>${crumb}`
    }

    currentWheelPositions() {
      return (
        this.wheelPositions ||
        new Map((this.map?.segments || []).map(s => [id(s.path), { inner: s.inner, outer: s.outer, start: s.start, end: s.end }]))
      )
    }

    setWheelFocus(path) {
      const previous = this.currentWheelPositions()
      this.view = 'wheel'
      this.wheelFocus = path
      this.level = Math.max(this.level, path.length)
      this.branchPath = null
      this.selected = null
      this.showDetail = false
      this.editDraft = null
      this.zoom = null
      this.render({ wheelPrev: previous })
    }

    animateWheel(previous, duration = 600) {
      const motion = root.matchMedia?.('(prefers-reduced-motion: reduce)')
      if (motion?.matches) return
      const wheel = this.svgEl || this.querySelector?.('svg.cx-svg.wheel, .ad-wheel')
      if (!wheel || !this.map?.segments) return
      const shapes = wheel.querySelectorAll('.wseg > .ws, .ad-segment > .ad-ws')
      const positions = new Map()
      const tracks = []
      let isFreshSweep = true
      this.map.segments.forEach((end, i) => {
        const key = id(end.path)
        const old = previous.get(key)
        const current = old
          ? { inner: old.inner, outer: old.outer, start: old.start, end: old.end }
          : { inner: end.inner, outer: end.outer, start: end.start, end: end.end }
        positions.set(key, current)
        if (old && shapes[i]) {
          if (Math.abs(old.end - old.start) > 1e-4) isFreshSweep = false
          tracks.push({ start: old, end, current, shape: shapes[i] })
        }
      })
      if (!tracks.length) return
      // For large fresh wheel entries (e.g. 600+ segments), use GPU-composited bloom instead of per-frame SVG path rewriting
      if (isFreshSweep && tracks.length > 80) {
        wheel.classList.remove('w-bloom')
        void wheel.offsetWidth
        wheel.classList.add('w-bloom')
        root.setTimeout?.(() => {
          if (wheel.isConnected) wheel.classList.remove('w-bloom')
        }, 460)
        return
      }
      this.wheelPositions = positions
      const actualDuration = Math.min(duration, 420)
      const easeInOut = t => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)
      const started = root.performance?.now?.() || Date.now()
      wheel.classList.add('wmv')
      const frame = now => {
        const progress = motion?.matches ? 1 : Math.min(1, (now - started) / actualDuration)
        const ease = easeInOut(progress)
        for (let i = 0; i < tracks.length; i++) {
          const t = tracks[i]
          const { start, end, current, shape } = t
          current.inner = start.inner + (end.inner - start.inner) * ease
          current.outer = start.outer + (end.outer - start.outer) * ease
          current.start = start.start + (end.start - start.start) * ease
          current.end = start.end + (end.end - start.end) * ease
          shape.setAttribute('d', segmentPath(current.inner, current.outer, current.start, current.end))
        }
        if (progress < 1) this.wheelFrame = requestAnimationFrame(frame)
        else {
          wheel.classList.remove('wmv')
          this.wheelPositions = null
        }
      }
      frame(started)
    }

    /* ---------- 弹出卡片 (.cx-pop)：查看详情 / 内联编辑 ---------- */
    popTag(label, col) {
      const TH = this.TH()
      const bg = blend(col, TH.base, 0.88)
      const fg = blend(col, TH.ink0, 0.2)
      return `<span class="tg" style="background:${bg};color:${fg}"><svg width="8" height="8" aria-hidden="true"><circle cx="4" cy="4" r="4" fill="${col}"/></svg>${safe(label)}</span>`
    }

    itemAnchor(path, isAdd = false) {
      if (!path?.length && isAdd) {
        if (this.view === 'wheel') return { x: 0, y: 0, r: WH_HOLE }
        const last = this.honey?.items?.at(-1)
        return last ? { x: last.x, y: last.y, r: this.honey.R } : { x: 0, y: 0, r: 48 }
      }
      if (!path?.length) return null
      const targetPath = isAdd ? path : path
      const key = id(targetPath)
      if (this.view === 'wheel') {
        if (this.wheelFocus?.length && id(this.wheelFocus) === key) return { x: 0, y: 0, r: WH_HOLE }
        const seg = this.map?.segments?.find(s => id(s.path) === key)
        if (!seg) return { x: 0, y: 0, r: WH_HOLE }
        return { x: seg.position[0], y: seg.position[1], r: 24, wheelSeg: true }
      }
      if (this.treeData) {
        if (this.branchPath && id(this.branchPath) === key) {
          const P = this.treeData.panel
          return { x: P.x + P.w / 2, y: P.y + 40, r: 0, head: true }
        }
        const tn = this.treeData.nodes.find(n => n.key === key)
        if (tn) return { x: tn.x + tn.w / 2, y: tn.y + tn.h / 2, r: tn.w / 2 + 4 }
      }
      if (isAdd && path.length === 1 && this.honey) {
        const gh = this.honey.ghosts.find(g => g.key === key)
        if (gh) return { x: gh.x, y: gh.y, r: this.honey.R * 0.9 }
      }
      const hi = this.honey?.items?.find(it => it.key === key)
      if (hi) return { x: hi.x, y: hi.y, r: this.honey.R * 0.9 }
      const coreHi = this.honey?.items?.find(it => it.ci === path[0] && it.type === 'core')
      return coreHi ? { x: coreHi.x, y: coreHi.y, r: this.honey.R * 0.9 } : null
    }

    placePop() {
      const pop = this.popEl || this.querySelector?.('.cx-pop')
      const stage = this.stageEl || this.querySelector?.('.cx-stage')
      if (!pop || !stage || !pop.innerHTML) return
      const activePath = this.editDraft ? this.editDraft.path : this.selected
      const isAdd = Boolean(this.editDraft?.add)
      const pos = this.itemAnchor(activePath, isAdd)
      if (!pos) return

      const W = stage.clientWidth || stage.getBoundingClientRect?.().width || 960
      const H = stage.clientHeight || stage.getBoundingClientRect?.().height || 620
      const pw = pop.offsetWidth || 310
      const ph = pop.offsetHeight || 240
      const topMin = this.edit ? 64 : 12
      const cam = this.view === 'wheel' ? this.wheelCam : this.cam
      const sx = cam.tx + pos.x * cam.k
      const sy = cam.ty + pos.y * cam.k
      const rad = (pos.r || 44) * cam.k + 12

      const preferLeft = sx - rad - pw > 12 && (sx + rad + pw > W - 12 || W - sx < sx)
      let x = preferLeft ? sx - rad - pw : sx + rad
      if (x < 12 || x + pw > W - 12) x = clamp(sx - pw / 2, 12, Math.max(12, W - pw - 12))
      let y = clamp(sy - ph / 2, topMin, Math.max(topMin, H - ph - 12))

      if (this.view === 'wheel' && pos.wheelSeg) {
        const R = ((this.map?.extent || 362) + 18) * cam.k
        x = clamp(pos.x >= 0 ? cam.tx + R + 10 : cam.tx - R - 10 - pw, 12, Math.max(12, W - pw - 12))
      }
      if (pos.head && this.treeData) {
        x = clamp(sx - pw / 2, 12, Math.max(12, W - pw - 12))
        y = clamp(cam.ty + (this.treeData.panel.y + TR.HEAD) * cam.k, topMin, Math.max(topMin, H - ph - 12))
      }
      pop.style.left = f1(x) + 'px'
      pop.style.top = f1(y) + 'px'
      const ox = clamp(sx - x, 0, pw)
      const oy = clamp(sy - y, 0, ph)
      pop.style.transformOrigin = `${f1(ox)}px ${f1(oy)}px`
    }

    detailPanel() {
      if (!this.selected || !this.selected.length) return ''
      const path = this.selected
      const node = nodeAt(this.graph, path)
      if (!node) return ''
      const col = palette[path[0] % palette.length]
      const depth = path.length
      const levelLabel = depth === 1 ? '核心能力' : depth === 2 ? '能力点' : `${depth - 1} 级能力`
      const closeBtn = `<button type="button" class="x" data-ad="hide-detail" aria-label="关闭">${ICONS.closeSm}</button>`
      const pKey = id(path)

      const crumbs =
        depth > 1
          ? `<div class="up crumb">` +
            path
              .slice(0, -1)
              .map((_, idx) => {
                const sub = path.slice(0, idx + 1)
                const nm = nodeAt(this.graph, sub)?.name || ''
                return `${idx ? '<i>›</i>' : ''}<a data-ad="relative" data-path="${id(sub)}">${safe(nm)}</a>`
              })
              .join('') +
            `</div>`
          : ''

      const kids = node.children || []
      let subBlock = ''
      if (depth === 1 && kids.length) {
        subBlock =
          `<div class="pts"><b>包含 ${kids.length} 个能力点</b><div>` +
          kids
            .map((p, idx) => {
              const subCnt = p.children?.length ? model.stats(p.children).nodes : 0
              return `<button type="button" data-ad="relative" data-path="${id([...path, idx])}" title="${safe(p.name)}">${safe(p.name)}${subCnt ? ` <i>+${subCnt}</i>` : ''}</button>`
            })
            .join('') +
          `</div></div>`
      } else if (depth > 1 && kids.length) {
        const canWheelFocus = this.view === 'wheel' && id(this.wheelFocus) !== pKey && path.length <= this.level
        const canOpenTree = this.view === 'honeycomb' && depth === 2 && (!this.branchPath || id(this.branchPath) !== pKey)
        subBlock =
          `<div class="up">下级 ${kids.length} 项` +
          (canWheelFocus ? ` · <a data-ad="wheel-focus" data-path="${pKey}">放大这一支</a>` : '') +
          (canOpenTree ? ` · <a data-ad="branch" data-path="${pKey}">展开层级</a>` : '') +
          `</div>` +
          `<div class="pts"><b>下级能力</b><div>` +
          kids
            .map((p, idx) => `<button type="button" data-ad="relative" data-path="${id([...path, idx])}" title="${safe(p.name)}">${safe(p.name)}</button>`)
            .join('') +
          `</div></div>`
      }

      const leftFoot =
        this.view === 'wheel' && depth === 1 && kids.length && id(this.wheelFocus) !== pKey
          ? `<button type="button" class="lk" data-ad="wheel-focus" data-path="${pKey}">放大这一支</button>`
          : ''

      return (
        `<div class="hd">${this.popTag(levelLabel, col)}${closeBtn}</div>` +
        `<h4>${safe(node.name)}</h4>` +
        `<p class="${node.description ? '' : 'empty'}">${node.description ? safe(node.description) : '暂无描述'}</p>` +
        crumbs +
        subBlock +
        (leftFoot || !this.readOnly
          ? `<div class="ft">${leftFoot}<span class="sp"></span>${this.readOnly ? '' : '<button type="button" class="lk" data-ad="edit-selected">编辑</button>'}</div>`
          : '')
      )
    }

    editCardPanel() {
      if (!this.editDraft) return ''
      const { path, add, confirmDelete } = this.editDraft
      const item = path.length && !add ? nodeAt(this.graph, path) : null
      const depth = path.length + Number(add)
      const col = path.length ? palette[path[0] % palette.length] : palette[this.graph.length % palette.length]
      const levelName = depth === 1 ? '核心能力' : depth === 2 ? '能力点' : `${depth - 1} 级能力`
      const badgeTitle = (add ? '添加' : '编辑') + levelName
      const nameVal = add ? '' : item?.name || ''
      const descVal = add ? '' : item?.description || ''
      const childCount = !add && item ? (item.children || []).length : 0
      const closeBtn = `<button type="button" class="x" data-ad="close-edit-card" aria-label="关闭">${ICONS.closeSm}</button>`

      const crumbs =
        depth > 1
          ? `<div class="up crumb">` +
            (add ? path : path.slice(0, -1))
              .map((_, idx) => {
                const sub = (add ? path : path.slice(0, -1)).slice(0, idx + 1)
                const nm = nodeAt(this.graph, sub)?.name || ''
                return `${idx ? '<i>›</i>' : ''}<a data-ad="relative" data-path="${id(sub)}">${safe(nm)}</a>`
              })
              .join('') +
            `</div>`
          : ''

      const childRow = !add
        ? depth < levels.length
          ? `<div class="up">${depth === 1 ? `包含 ${childCount} 个能力点` : `下级 ${childCount} 项`} · <a data-ad="child">+ ${depth === 1 ? '添加能力点' : '添加下级'}</a></div>`
          : `<div class="up">已是最高层级，不能再添加下级</div>`
        : ''

      const descCount = !add && item ? model.stats(item.children || []).nodes : 0
      const warnHtml =
        confirmDelete && descCount
          ? `<div class="warn ad-error" role="alert">将同时删除它下面的 ${descCount} 项</div>`
          : `<div class="warn ad-error" role="alert" hidden></div>`

      const delBtn = add
        ? ''
        : confirmDelete
          ? `<button type="button" class="del arm" data-ad="confirm-remove">确认删除</button>`
          : `<button type="button" class="del" data-ad="remove">删除</button>`

      return (
        `<div class="hd">${this.popTag(badgeTitle, col)}${closeBtn}</div>` +
        `<label>名称</label><input type="text" name="label" maxlength="${model.maxName}" value="${safe(nameVal)}" placeholder="请输入${safe(levelName)}名称">` +
        `<label>描述</label><textarea name="description" maxlength="1200" placeholder="说明这项${depth === 1 ? '核心能力' : '能力点'}的内涵与要求">${safe(descVal)}</textarea>` +
        crumbs +
        childRow +
        warnHtml +
        `<div class="ft">${delBtn}<span class="sp"></span><button type="button" data-ad="close-edit-card">取消</button><button type="button" class="ok" data-ad="save">保存</button></div>`
      )
    }

    syncPop(animate = false) {
      const pop = this.querySelector?.('.cx-pop')
      if (!pop) return
      const reduced = root.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches
      const isEditPop = Boolean(this.edit && this.editDraft)
      const isDetailPop = Boolean(!this.edit && this.showDetail && this.selected?.length)
      const nextKey = isEditPop
        ? `edit:${this.editDraft.add ? 'add:' : ''}${id(this.editDraft.path || [])}`
        : isDetailPop
          ? `detail:${id(this.selected)}`
          : ''

      if (!nextKey) {
        this.popTargetKey = ''
        pop.classList.remove('on', 'ad-edit-card')
        if (!animate || reduced) pop.innerHTML = ''
        return
      }

      const html = isEditPop ? this.editCardPanel() : this.detailPanel()
      if (!html) {
        this.popTargetKey = ''
        pop.classList.remove('on', 'ad-edit-card')
        pop.innerHTML = ''
        return
      }

      const shouldAnimate = animate && !reduced && (!pop.classList.contains('on') || this.popTargetKey !== nextKey)
      this.popTargetKey = nextKey
      pop.classList.toggle('ad-edit-card', isEditPop)
      pop.innerHTML = html

      if (shouldAnimate) {
        pop.style.transition = 'none'
        pop.classList.remove('on')
        this.placePop()
        void pop.offsetWidth
        pop.style.transition = ''
        pop.classList.add('on')
      } else {
        pop.style.transition = 'none'
        pop.classList.add('on')
        this.placePop()
        requestAnimationFrame(() => {
          if (pop.isConnected) pop.style.transition = ''
        })
      }

      if (isEditPop) {
        this.querySelector?.('.cx-pop [name="label"]')?.focus?.({ preventScroll: true })
      }
    }

    openDetail(path) {
      if (!path?.length) return
      this.editDraft = null
      this.selected = path
      this.showDetail = true
      if (this.querySelector?.('svg.cx-svg')) {
        this.syncSelectionInPlace()
        this.syncPop(true)
      } else {
        this.render()
      }
    }

    openEditCard(path, add = false) {
      const wasEdit = this.edit
      this.edit = true
      this.showDetail = false
      this.editDraft = { path, add, confirmDelete: false }
      if (wasEdit && this.querySelector?.('svg.cx-svg')) {
        if (this.view === 'honeycomb' && this.branchPath) {
          const curRoot = (this.treeEl || this.querySelector?.('svg.cx-svg:not(.wheel) g.cx-tree'))?.dataset?.root || ''
          if (curRoot !== id(this.branchPath)) {
            this.syncTreeLayer(true)
            this.fitHoney(true)
          }
        }
        this.syncSelectionInPlace()
        this.syncPop(true)
      } else {
        this.render()
      }
    }

    closeEditCard() {
      this.editDraft = null
      if (this.querySelector?.('svg.cx-svg')) {
        this.syncSelectionInPlace()
        this.syncPop(true)
      } else {
        this.render()
      }
    }

    clearOverlay() {
      const mounted = Boolean(this.querySelector?.('svg.cx-svg'))
      if (this.showDetail || this.editDraft) {
        this.showDetail = false
        this.selected = null
        this.editDraft = null
        if (mounted) {
          this.syncSelectionInPlace()
          this.syncPop(true)
        } else {
          this.render()
        }
      } else if (this.branchPath) {
        this.branchPath = null
        this.selected = null
        if (mounted) {
          this.syncTreeLayer(false)
          this.syncSelectionInPlace()
          this.fitHoney(true)
        } else {
          this.render()
        }
      }
    }

    returnToOverview() {
      const mounted = Boolean(this.querySelector?.('svg.cx-svg'))
      if (this.view === 'wheel') {
        this.showDetail = false
        this.editDraft = null
        this.selected = null
        if (this.wheelFocus.length) {
          this.setWheelFocus([])
        } else if (mounted) {
          this.syncSelectionInPlace()
          this.syncPop(true)
          this.fitWheel(true)
        } else {
          this.render()
          this.fitWheel(true)
        }
        return
      }
      this.branchPath = null
      this.selected = null
      this.showDetail = false
      this.editDraft = null
      this.zoom = null
      this.fitted = true
      if (mounted) {
        this.syncTreeLayer(false)
        this.syncSelectionInPlace()
        this.syncPop(true)
        this.fitHoney(true)
      } else {
        this.render()
        this.fitHoney(true)
      }
    }

    render(options = {}) {
      cancelAnimationFrame(this.wheelFrame)
      cancelAnimationFrame(this.canvasFrame)
      cancelAnimationFrame(this.camFrame)
      cancelAnimationFrame(this.hoverFrame)
      this.camFrame = 0
      this.hoverFrame = 0
      root.clearTimeout?.(this.treeAnimTimer)
      root.clearTimeout?.(this.interactTimer)
      root.clearTimeout?.(this.enterTimer)
      this.unbindWheelDrag?.()
      this.unbindWheelDrag = null
      this.unbindStageDrag?.()
      this.unbindStageDrag = null
      this.wheelPositions = null
      this.wheelSegMap = null
      this.wheelChildMap = null
      this.wheelHubEl = null
      this.activeWheelEls = []
      this.stageEl = null
      this.svgEl = null
      this.camEl = null
      this.popEl = null
      this.treeEl = null
      this.hoverKey = ''
      this.exportMenuOpen = false
      this.popTargetKey = ''

      const has = this.graph.length > 0
      const info = model.stats(this.graph)
      const level1Count = this.graph.reduce((sum, core) => sum + (core.children?.length || 0), 0)
      const sumText = !has ? '暂无数据' : `${this.graph.length} 项核心能力 · ${level1Count} 个能力点`

      const dark = this.isDark()
      const thmLabel = dark ? '切换到浅色' : '切换到深色'
      const wheel = this.view === 'wheel'

      const searchBox = has
        ? `<div class="ad-search" role="combobox" aria-expanded="${this.searchOpen ? 'true' : 'false'}" aria-haspopup="listbox" aria-owns="${this.graphId}-search-list">` +
          `${ICONS.search}` +
          `<input type="text" class="ad-search-input" name="ability-search" value="${safe(this.searchQuery)}" placeholder="搜索能力名称..." autocomplete="off" aria-label="搜索能力名称" aria-autocomplete="list" aria-controls="${this.graphId}-search-list">` +
          `<button type="button" class="ad-search-clear" data-ad="clear-search" aria-label="清除搜索"${this.searchQuery || this.searchMatchPath ? '' : ' hidden'}>${ICONS.closeSm}</button>` +
          `<div id="${this.graphId}-search-list" class="ad-search-menu" role="listbox" aria-label="能力搜索结果"${this.searchOpen ? '' : ' hidden'}></div>` +
          `</div>`
        : ''

      const viewToggle = has
        ? `<div class="vseg" role="group" aria-label="切换视图">` +
          `<button type="button" data-ad="honeycomb" class="${!wheel ? 'on' : ''}" aria-pressed="${!wheel}">${ICONS.vwHoney}能力蜂巢</button>` +
          `<button type="button" data-ad="wheel" class="${wheel ? 'on' : ''}" aria-pressed="${wheel}" title="所有层级一次展开，每圈一级">${ICONS.vwLevels}全部层级</button>` +
          `</div>`
        : ''

      const authorControls = this.readOnly
        ? ''
        : `<div class="vseg" role="group" aria-label="图谱模式">` +
          `<button type="button" data-ad="view" class="${!this.edit ? 'on' : ''}" aria-pressed="${!this.edit}">${ICONS.view}查看</button>` +
          `<button type="button" data-ad="edit" class="${this.edit ? 'on' : ''}" aria-pressed="${this.edit}">${ICONS.edit}编辑</button>` +
          `</div>` +
          `<span class="vsep"></span>` +
          (has
            ? `<div class="ad-export-wrap">` +
              `<button type="button" class="vb" data-ad="toggle-export" aria-haspopup="menu" aria-expanded="false" aria-busy="false">${ICONS.download}<span>导出</span>${ICONS.chevron}</button>` +
              `<p class="ad-export-status" role="status"></p>` +
              `</div>`
            : '') +
          `<button type="button" class="vb" data-ad="import">${ICONS.imp}模板导入</button>` +
          `<button type="button" class="vb pri" data-ad="ai">${ICONS.ai}${has ? 'AI 生成' : 'AI 创建'}</button>` +
          `<span class="vsep"></span>` +
          `<button type="button" class="vthm" data-ad="theme-toggle" title="${thmLabel}（T）" aria-label="${thmLabel}">${ICONS.moon}${ICONS.sun}</button>`

      if (!has && !this.edit) {
        root.MajorGraphPresentation?.first(this, this.input.scope, 'empty')
        const emptyBody = this.readOnly
          ? `<div class="cx-empty"><h3>暂无能力维度图谱</h3><p>${safe(this.notice || '当前专业尚未发布能力维度图谱数据')}</p></div>`
          : `<div class="cx-empty"><h3>还没有能力维度图谱</h3><p>可以让 AI 生成，也可以用 Excel 模板批量导入</p><div class="cards">` +
            `<button type="button" class="ecard ai" data-ad="ai"><span class="ico">${ICONS.aiLg}</span><span><b>AI智能创建</b><i>基于培养方案、课程和岗位数据，生成核心能力与能力点</i></span></button>` +
            `<button type="button" class="ecard" data-ad="import"><span class="ico">${ICONS.impLg}</span><span><b>模板导入</b><i>用 Excel 模板批量创建</i></span></button>` +
            `</div>${this.notice ? `<p class="cx-empty-note" role="status">${safe(this.notice)}</p>` : ''}</div>`

        this.innerHTML = `<header class="vbar"><div class="vt"><b>能力维度图谱</b><span class="sum">暂无数据</span></div>${authorControls}</header><div class="cx-stage">${emptyBody}</div>`
        this.emitDataState()
        return
      }

      let layers = { bg: '', nodes: '', ghosts: '', tree: '' }
      if (wheel) {
        this.map = wheelLayout(this.graph, this.wheelFocus, this.level)
        this.wheelFocus = this.map.focus
        layers = this.buildWheelSvg(options.wheelPrev)
      } else {
        layers = this.buildHoneySvg()
      }

      const editTip = wheel
        ? '编辑中：点击任意一块修改，在弹出的卡片里添加能力点或下级'
        : '编辑中：点击核心能力或能力点修改，点击「+」添加'
      const editBar = this.readOnly
        ? ''
        : `<div class="cx-editbar${this.edit ? ' on' : ''}">` +
          `<span class="dotp"></span><span class="et">${editTip}</span>` +
          `<button type="button" data-ad="root">+ 添加核心能力</button>` +
          `<button type="button" data-ad="undo"${this.history.length ? '' : ' disabled'}>撤销</button>` +
          `<button type="button" class="ok" data-ad="view">完成</button>` +
          `</div>`

      const svgCls =
        'cx-svg ' +
        (wheel ? 'wheel lv ad-wheel' : 'ad-honeycomb') +
        (this.edit ? ' edit' : '') +
        (!wheel && this.branchPath ? ' tree-on' : '') +
        (this.searchMatchPath ? ' cf' : '')

      this.innerHTML =
        `<header class="vbar"><div class="vt"><b>能力维度图谱</b><span class="sum">${safe(sumText)}</span></div>${searchBox}${viewToggle}${authorControls}</header>` +
        `<div class="cx-stage ad-work ad-stage${wheel ? ' lv ad-wheel-stage' : ' ad-scroll'}${this.edit ? ' editing' : ''}" tabindex="0" aria-label="能力维度图谱画布">` +
        `<svg class="${svgCls}" xmlns="http://www.w3.org/2000/svg">` +
        `<defs>${this.defsMarkup()}</defs>` +
        `<g class="cam"><g class="bg" pointer-events="none">${layers.bg}</g><g class="nodes">${layers.nodes}</g><g class="ghosts">${layers.ghosts}</g><g class="cx-tree" data-root="${!wheel && this.branchPath ? id(this.branchPath) : ''}">${layers.tree}</g></g></svg>` +
        `<div class="cx-lvctl"${wheel ? '' : ' hidden'}>${wheel ? this.wheelControlsMarkup(info.depth) : ''}</div>` +
        editBar +
        `<div class="cx-pop" role="dialog" aria-label="能力节点详情与编辑"></div>` +
        `<div class="cx-cap"${wheel ? ' hidden' : ''}>${this.legendMarkup()}</div>` +
        `<div class="cx-zoom" role="group" aria-label="图谱缩放">` +
        `<button type="button" data-ad="plus" title="放大" aria-label="放大图谱">${ICONS.zoomIn}</button>` +
        `<button type="button" data-ad="overview" title="适应窗口" aria-label="适应窗口">${ICONS.zoomFit}</button>` +
        `<button type="button" data-ad="minus" title="缩小" aria-label="缩小图谱">${ICONS.zoomOut}</button>` +
        `</div>` +
        `<div class="cx-toast" role="status" aria-live="polite"></div>` +
        `</div>`

      this.stageEl = this.querySelector?.('.cx-stage') || null
      this.svgEl = this.querySelector?.('svg.cx-svg') || null
      this.camEl = this.querySelector?.('svg.cx-svg g.cam') || null
      this.popEl = this.querySelector?.('.cx-pop') || null
      this.treeEl = this.querySelector?.('svg.cx-svg g.cx-tree') || null

      this.emitDataState()
      this.bindSearchEvents()

      if (wheel) {
        root.MajorGraphPresentation?.first(this, this.input.scope, this.view)
        const wheelStage = this.stageEl || this.querySelector?.('.ad-wheel-stage')
        if (this.wheelFitted) this.fitWheel(false)
        else this.setWheelCam(this.wheelCam, false)
        this.bindWheelStage(wheelStage)
        if (options.wheelPrev) this.animateWheel(options.wheelPrev, 600)
        else if (options.fresh) {
          const start = this.map.startAngle ?? -Math.PI / 2
          this.animateWheel(
            new Map(this.map.segments.map(s => [id(s.path), { inner: s.inner, outer: s.outer, start, end: start }])),
            900,
          )
        }
        this.syncPop(false)
        return
      }

      const scroll = this.stageEl || this.querySelector?.('.ad-scroll')
      if (this.fitted && this.zoom === null) this.fitHoney(false)
      else this.setHoneyCam(this.cam, false)
      const honeycomb = this.querySelector?.('.ad-honeycomb')
      if (root.MajorGraphPresentation) root.MajorGraphPresentation.enter(this, honeycomb, this.input.scope, this.view)
      else if (options.fresh && honeycomb && !root.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches) {
        honeycomb.setAttribute?.('data-graph-enter', '')
      }
      if (honeycomb?.hasAttribute?.('data-graph-enter')) {
        this.enterTimer = root.setTimeout?.(() => {
          honeycomb.removeAttribute?.('data-graph-enter')
        }, 1100)
      }
      this.bindTouchCanvas(scroll)
      this.bindHoneyStage()
      if (this.branchPath && options.branchAnimate) this.syncTreeLayer(true)
      this.syncPop(false)
    }

    /* ---------- 弹窗：AI智能创建 / 模板导入 / 复用课程能力图谱 ---------- */
    close() {
      this.job?.abort()
      this.job = null
      this.draft = null
      const dialog = this.querySelector?.('dialog')
      dialog?.close?.()
      dialog?.remove?.()
    }

    dialog(title, subtitle, body, footNote, footer, iconHtml = ICONS.aiDlg) {
      this.close()
      const dialog = document.createElement('dialog')
      dialog.className = 'ad-dialog'
      dialog.setAttribute('aria-label', title)
      dialog.innerHTML =
        `<header class="dh"><span class="dico">${iconHtml}</span>` +
        `<div class="dh-titles"><h3>${safe(title)}</h3>${subtitle ? `<p class="ad-dialog-sub">${safe(subtitle)}</p>` : ''}</div>` +
        `<button type="button" class="x" data-ad="cancel" aria-label="关闭弹窗">${ICONS.close}</button></header>` +
        `<div class="ad-body db">${body}</div>` +
        `<footer class="df"><span class="ad-foot-note note">${safe(footNote)}</span><p class="ad-error" role="alert"></p><div class="ad-buttons">${footer}</div></footer>`
      this.append(dialog)
      dialog.addEventListener('cancel', event => {
        event.preventDefault()
        this.close()
      })
      dialog.showModal()
      return dialog
    }

    message(text) {
      const warn = this.querySelector?.('.cx-pop.on .ad-error')
      if (warn && !this.querySelector?.('.ad-dialog')) {
        warn.hidden = !text
        warn.textContent = text || ''
        return
      }
      const p = this.querySelector?.('.ad-dialog .ad-error')
      if (p) p.textContent = text
      const note = this.querySelector?.('.ad-dialog .ad-foot-note')
      if (note && this.querySelector?.('.ad-dialog')) note.hidden = Boolean(text)
    }

    create(mode) {
      this.closePopups()
      const file = location.protocol === 'file:'
      const initial = model.initialTree(this.input)
      const local = initial.length ? initial : model.localTree(this.input)

      if (mode === 'ai') {
        const hasGraph = this.graph.length > 0
        const modeSection = hasGraph
          ? `<section class="fs gai-mode-section"><h4>生成方式</h4>` +
            `<div class="gai-modes" role="radiogroup" aria-label="生成方式">` +
            `<button type="button" role="radio" class="gai-mode-card" data-ad="ai-mode" data-mode="incremental" aria-checked="true">` +
            `<span class="gai-mode-top"><span class="gai-radio-dot" aria-hidden="true"></span><strong>基于当前图谱修改</strong><span class="gai-badge is-recommend">推荐</span></span>` +
            `<small>保留现有核心能力与能力点，结合新资料或要求做局部增补、优化与归并</small>` +
            `</button>` +
            `<button type="button" role="radio" class="gai-mode-card is-overwrite" data-ad="ai-mode" data-mode="overwrite" aria-checked="false">` +
            `<span class="gai-mode-top"><span class="gai-radio-dot" aria-hidden="true"></span><strong>全新覆盖生成</strong><span class="gai-badge is-overwrite">覆盖</span></span>` +
            `<small>忽略当前图谱数据，按专业资料与上传附件从零重新构建完整图谱</small>` +
            `</button></div></section>` +
            `<section class="fs gai-scope-section"><h4>修改范围约束</h4>` +
            `<div class="gai-scopes" role="radiogroup" aria-label="修改范围约束">` +
            `<label class="gai-scope-option" data-checked="true"><input type="radio" name="ad-ai-scope" value="append" checked><span>仅增补与补全层级（不删改现有节点）</span></label>` +
            `<label class="gai-scope-option" data-checked="false"><input type="radio" name="ad-ai-scope" value="adjust"><span>允许调整 / 合并已有节点</span></label>` +
            `</div></section>`
          : ''
        const body =
          modeSection +
          `<section class="fs"><h4>上传附件 <em class="gai-upload-hint">可选 · 培养方案、课程大纲、行业标准、岗位说明等</em></h4>` +
          `<label class="drop ad-dropzone">${ICONS.upload}` +
          `<strong>培养方案/课程大纲等</strong>` +
          `<i>拖拽文件到这里，或 <u>点击上传</u>（支持 PDF、Word、Excel、PPT、TXT、图片，单个不超过 50MB）</i>` +
          `<input name="materials" type="file" multiple accept=".pdf,.png,.jpg,.jpeg,.webp,.txt,.md,.doc,.docx,.ppt,.pptx,.xlsx,.xls"></label>` +
          `<div class="ad-file-list"></div></section>` +
          `<section class="fs"><h4 class="gai-req-head">补充要求 <em>可选 · 告诉 AI 你希望怎么组织</em></h4>` +
          `<textarea name="focus" maxlength="3000" placeholder="例如：核心能力按专业核心业务链条组织；能力点逐级细化到可观测的行为与评价标准。"></textarea></section>`

        const footNote = hasGraph ? '基于当前图谱增量生成，生成后可预览变更再应用' : '将基于专业资料生成核心能力与能力点'
        const actionBtn = hasGraph
          ? button('ai-submit', '开始优化', 'btn-pri ad-primary')
          : file
            ? local.length
              ? button('local', '开始生成', 'btn-pri ad-primary')
              : button('import', '模板导入', 'btn-pri ad-primary')
            : button('generate', '开始生成', 'btn-pri ad-primary')
        const dlg = this.dialog(
          hasGraph ? 'AI智能生成' : 'AI智能创建',
          hasGraph ? '在现有图谱基础上按需增补或优化，保留已沉淀结构' : '基于平台已有的专业数据和上传的资料，生成核心能力与能力点',
          body,
          footNote,
          button('cancel', '取消', 'btn-sec') + actionBtn,
          ICONS.aiDlg,
        )
        if (hasGraph) {
          dlg.classList.add('gai-dialog')
          dlg.querySelector('.df')?.insertAdjacentHTML?.(
            'beforebegin',
            `<section class="gai-progress" aria-label="图谱生成进度" hidden>` +
              `<div class="gai-progress-main"><div class="gai-orb" aria-hidden="true">${ICONS.aiLg}</div>` +
              `<ol class="gai-steps"></ol><p class="gai-progress-detail" role="status"></p></div></section>` +
              `<section class="gai-overwrite-confirm" aria-label="确认覆盖当前图谱" hidden></section>` +
              `<section class="gai-diff" aria-label="增量修改预览确认" hidden></section>`,
          )
        }
        this.draft = {
          mode,
          local,
          files: [],
          hasGraph,
          aiMode: hasGraph ? 'incremental' : 'overwrite',
          scope: 'append',
          view: 'form',
          stage: 0,
          progress: '',
          diff: null,
          selectedDiffIds: new Set(),
        }
        const drop = dlg.querySelector('.ad-dropzone')
        if (drop) {
          drop.addEventListener?.('dragover', e => {
            e.preventDefault()
            drop.classList.add('over')
          })
          drop.addEventListener?.('dragleave', () => drop.classList.remove('over'))
          drop.addEventListener?.('drop', e => {
            e.preventDefault()
            drop.classList.remove('over')
            if (e.dataTransfer?.files?.length) this.addAiFiles(e.dataTransfer.files)
          })
        }
        if (hasGraph) this.updateAiDialog()
        if (file && !hasGraph) {
          const draft = this.draft
          void model.browserAvailable(root.LanguageModel).then(available => {
            if (!available || this.draft !== draft || draft.tree) return
            this.querySelector?.('.ad-dialog .ad-buttons')?.insertAdjacentHTML('beforeend', button('browser', '本机 AI 生成', 'btn-pri ad-primary'))
          })
        }
        return
      }

      if (mode === 'reuse') {
        const aiCourses = model.aiCourses(this.input)
        const hasGraph = this.graph.length > 0
        const modeBlock = hasGraph
          ? `<section class="fs"><h4>组合方式</h4><div class="cxmodes">` +
            `<label class="opt"><input type="radio" name="reuse-mode" value="replace" checked><div><b>重新生成</b><i>按所选 AI 课重建图谱</i></div></label>` +
            `<label class="opt"><input type="radio" name="reuse-mode" value="merge"><div><b>增量追加</b><i>合并到当前能力维度图谱</i></div></label>` +
            `</div></section>`
          : ''
        const body =
          `<div class="ad-reuse-toolbar">` +
          `<div class="ad-reuse-search">${ICONS.search}<input type="text" name="reuse-search" placeholder="搜索课程名称、代码或能力关键词" autocomplete="off" aria-label="搜索课程体系中的 AI 课"></div>` +
          `<div class="ad-reuse-bulk">` +
          `<button type="button" class="ad-btn-link" data-ad="reuse-select-all">全选当前</button>` +
          `<span class="ad-reuse-sep" aria-hidden="true">·</span>` +
          `<button type="button" class="ad-btn-link" data-ad="reuse-clear">清空选择</button>` +
          `</div></div>` +
          `<div class="ad-reuse-list" role="group" aria-label="课程体系 AI 课列表"></div>` +
          modeBlock
        const dialog = this.dialog(
          '复用课程能力图谱',
          '从培养方案课程体系中选择 AI 课，复用其课程能力图谱组成专业能力维度图谱',
          body,
          aiCourses.length ? '请至少选择 1 门 AI 课' : '当前专业课程体系暂未检测到可复用的 AI 课',
          button('cancel', '取消', 'btn-sec') + `<button type="button" class="btn-pri ad-primary" data-ad="confirm-reuse" disabled>生成能力图谱</button>`,
          ICONS.aiDlg,
        )
        dialog.classList.add('ad-dialog-wide')
        this.draft = { mode: 'reuse', aiCourses, selected: new Set(), query: '' }
        this.renderReuseList()
        this.updateReuseSummary()
        return
      }

      const hasGraph = this.graph.length > 0
      const body =
        `<section class="step"><span class="n">1</span><div class="sc">` +
        `<h4>下载模板并填写</h4>` +
        `<div class="tpl"><span class="xls">XLSX</span>` +
        `<div><b>能力图谱导入模板.xlsx</b><i>单表结构：能力名称*、上级能力、能力描述（同一上级下不可重名，不同范围的能力之间没有重名校验）</i></div>` +
        `<button type="button" class="btn-sec sm" data-ad="download-tpl">下载模板</button></div>` +
        (hasGraph
          ? `<p class="alt">已经有图谱？<button type="button" class="ad-btn-link" data-ad="export-template">下载当前图谱数据</button>，在它的基础上修改后再导入，格式与模板相同。</p>`
          : '') +
        `</div></section>` +
        `<section class="step"><span class="n">2</span><div class="sc">` +
        `<h4>上传填写好的文件</h4>` +
        `<label class="drop ad-excel-drop">${ICONS.upload}` +
        `<strong>拖拽 Excel 文件到这里，或 <u>点击上传</u></strong>` +
        `<i>仅支持 .xlsx / .xls，不超过 4MB</i>` +
        `<input type="file" name="excel-file" hidden accept=".xlsx,.xls" aria-label="选择能力图谱文件"></label>` +
        `<div class="fileok" data-ad-imp-file hidden><span class="xls">XLSX</span><div><b data-ad-imp-name></b><i data-ad-imp-info></i></div>` +
        `<button type="button" class="btn-sec sm" data-ad="reselect-excel">重新选择</button></div>` +
        `</div></section>` +
        `<section class="step"><span class="n">3</span><div class="sc">` +
        `<h4>${hasGraph ? '选择导入方式' : '导入预览'}</h4>` +
        (hasGraph
          ? `<div class="cxmodes">` +
            `<label class="opt"><input type="radio" name="import-mode" value="merge" checked><div><b>补充与更新</b><i>按名称匹配：新的能力项追加进图谱，保留现有内容。</i></div></label>` +
            `<label class="opt"><input type="radio" name="import-mode" value="replace"><div><b>覆盖</b><i>清空当前图谱，完全按文件内容重建。</i></div></label>` +
            `</div>`
          : '') +
        `<div class="ad-result"></div>` +
        `</div></section>`

      this.dialog(
        '导入能力维度图谱',
        '用 Excel 模板批量创建或更新核心能力与能力点',
        body,
        '先上传填写好的文件',
        button('cancel', '取消', 'btn-sec') + `<button type="button" class="btn-pri ad-primary" data-ad="confirm-import" disabled>确认导入</button>`,
        ICONS.impDlg,
      )
      this.draft = { mode: 'import', local }
      const drop = this.querySelector?.('.ad-excel-drop')
      if (drop) {
        drop.addEventListener?.('dragover', e => {
          e.preventDefault()
          drop.classList.add('over')
        })
        drop.addEventListener?.('dragleave', () => drop.classList.remove('over'))
        drop.addEventListener?.('drop', e => {
          e.preventDefault()
          drop.classList.remove('over')
          const f = e.dataTransfer?.files?.[0]
          if (f) void this.readFile(f)
        })
      }
    }

    addAiFiles(fileList) {
      if (this.draft?.mode !== 'ai') return
      const next = [...(this.draft.files || [])]
      for (const f of Array.from(fileList || [])) {
        if (f.size > 50 * 1024 * 1024) continue
        if (next.length >= 10 || next.some(x => x.name === f.name && x.size === f.size)) continue
        next.push(f)
      }
      this.draft.files = next
      const listEl = this.querySelector?.('.ad-file-list')
      const titleEl = this.querySelector?.('.ad-dropzone strong')
      if (titleEl) titleEl.textContent = next.length ? `已添加 ${next.length} 份资料，可继续添加` : '培养方案/课程大纲等'
      if (listEl) {
        const fmt = b => (b > 1048576 ? (b / 1048576).toFixed(1) + ' MB' : Math.max(1, Math.round(b / 1024)) + ' KB')
        listEl.innerHTML = next
          .map((f, idx) => {
            const ext = (f.name.split('.').pop() || 'FILE').toLowerCase()
            return `<div class="ad-file-item"><span class="ft" style="background:${TYPE_COLOR[ext] || '#8590ab'}">${safe(ext.toUpperCase().slice(0, 4))}</span><span class="fn">${safe(f.name)}</span><span class="fz">${fmt(f.size)}</span><button type="button" data-ad="rm-ai-file" data-idx="${idx}" aria-label="移除">✕</button></div>`
          })
          .join('')
      }
    }

    async readDraftMaterials(rawFiles = []) {
      const out = []
      for (const file of rawFiles) {
        if (!file?.name) continue
        if (typeof file.text === 'string') {
          out.push({ name: file.name, text: file.text })
          continue
        }
        try {
          const parsed = await model.readMaterials([file])
          if (parsed?.length) out.push(...parsed)
          else out.push({ name: file.name, text: '' })
        } catch {
          out.push({ name: file.name, text: '' })
        }
      }
      return out
    }

    renderOverwriteConfirm() {
      const container = this.querySelector?.('.gai-overwrite-confirm')
      if (!container || !this.draft) return
      const s = model.stats(this.graph)
      container.innerHTML =
        `<div class="gai-confirm-card">` +
        `<div class="gai-confirm-banner"><span class="gai-confirm-badge">高风险覆盖提示</span>` +
        `<strong>即将全量替换「${safe(this.input.major || '当前专业')}」当前能力维度图谱</strong></div>` +
        `<div class="gai-confirm-stats"><span><b>${this.graph.length}</b> 项核心能力</span><span><b>${s.nodes}</b> 个能力节点</span></div>` +
        `<p>选择「全新覆盖生成」将忽略当前图谱结构与已有手工修改，根据专业资料与本次上传附件从零重新构建完整图谱。</p>` +
        `<p class="gai-confirm-tip">如果仅需补充新能力项或局部归并优化，建议点击「返回修改」并选用「基于当前图谱修改」。</p>` +
        `</div>`
    }

    renderIncrementalDiff() {
      const container = this.querySelector?.('.gai-diff')
      const diff = this.draft?.diff
      if (!container || !diff) return
      const selected = this.draft.selectedDiffIds
      const items = diff.items || []
      const addItems = items.filter(i => i.type === 'add-node')
      const optItems = items.filter(i => i.type === 'optimize-node')
      const totalSelected = items.filter(i => selected.has(i.id)).length
      const allChecked = items.length > 0 && totalSelected === items.length
      const groups = [
        { type: 'add-node', title: '新增能力节点', badge: '+', tone: 'add', items: addItems },
        { type: 'optimize-node', title: '节点优化与合并', badge: '~', tone: 'opt', items: optItems },
      ].filter(g => g.items.length > 0)

      const renderItem = item => {
        const checked = selected.has(item.id)
        if (item.type === 'add-node') {
          return (
            `<label class="gai-diff-item" data-selected="${checked}">` +
            `<input type="checkbox" data-ad-diff-item="${safe(item.id)}" ${checked ? 'checked' : ''}>` +
            `<div class="gai-diff-item-body">` +
            `<div class="gai-diff-item-top"><span class="gai-diff-tag is-add">+ 新增</span><strong>${safe(item.nodeName)}</strong>` +
            `${item.coreName ? `<span class="gai-diff-domain">${safe(item.coreName)}</span>` : ''}</div>` +
            `<div class="gai-diff-item-meta">归属上级：${safe(item.parentName)}${item.sourceLabel ? ` · 来源：${safe(item.sourceLabel)}` : ''}</div>` +
            `${item.description ? `<p class="gai-diff-item-desc">${safe(item.description)}</p>` : ''}` +
            `</div></label>`
          )
        }
        const beforeText = item.kind === 'merge' ? (item.beforeNames || []).join(' + ') : item.beforeName
        return (
          `<label class="gai-diff-item" data-selected="${checked}">` +
          `<input type="checkbox" data-ad-diff-item="${safe(item.id)}" ${checked ? 'checked' : ''}>` +
          `<div class="gai-diff-item-body">` +
          `<div class="gai-diff-item-top"><span class="gai-diff-tag is-opt">${item.kind === 'merge' ? '~ 合并' : '~ 优化'}</span>` +
          `${item.coreName ? `<span class="gai-diff-domain">${safe(item.coreName)}</span>` : ''}</div>` +
          `<div class="gai-diff-compare"><span class="gai-diff-before">${safe(beforeText)}</span><span class="gai-diff-arrow" aria-hidden="true">→</span><span class="gai-diff-after">${safe(item.afterName)}</span></div>` +
          `<div class="gai-diff-item-meta">所属上级：${safe(item.parentName || item.coreName)}</div>` +
          `${item.reason ? `<p class="gai-diff-item-desc">${safe(item.reason)}</p>` : ''}` +
          `</div></label>`
        )
      }

      container.innerHTML =
        `<div class="gai-diff-summary"><div class="gai-diff-stats">` +
        `<span class="gai-diff-pill is-add">+${addItems.length} 新增能力项</span>` +
        `${diff.scope === 'adjust' ? `<span class="gai-diff-pill is-opt">~${optItems.length} 节点优化</span>` : '<span class="gai-diff-pill is-guard">现有节点零删改</span>'}` +
        `</div><label class="gai-diff-select-all"><input type="checkbox" data-ad-diff-all ${allChecked ? 'checked' : ''}>` +
        `<span>全选（已选 ${totalSelected} / ${items.length} 项）</span></label></div>` +
        `<div class="gai-diff-groups">${groups.length ? groups.map(g => {
          const gSel = g.items.filter(i => selected.has(i.id)).length
          const gAll = gSel === g.items.length
          return `<section class="gai-diff-group"><header class="gai-diff-group-head">` +
            `<label class="gai-diff-group-check"><input type="checkbox" data-ad-diff-group="${g.type}" ${gAll ? 'checked' : ''}>` +
            `<span class="gai-diff-group-mark is-${g.tone}">${g.badge}</span><strong>${g.title}</strong></label>` +
            `<small>已选 ${gSel} / ${g.items.length}</small></header>` +
            `<div class="gai-diff-list">${g.items.map(renderItem).join('')}</div></section>`
        }).join('') : '<p class="gai-diff-empty">未检测到可增量应用的新增或优化项，请返回调整修改要求或补充附件。</p>'}</div>`

      const allBox = container.querySelector('[data-ad-diff-all]')
      if (allBox) allBox.indeterminate = totalSelected > 0 && totalSelected < items.length
      for (const g of groups) {
        const gSel = g.items.filter(i => selected.has(i.id)).length
        const gBox = container.querySelector(`[data-ad-diff-group="${g.type}"]`)
        if (gBox) gBox.indeterminate = gSel > 0 && gSel < g.items.length
      }
    }

    updateAiDialog() {
      const dlg = this.querySelector?.('.ad-dialog.gai-dialog')
      const draft = this.draft
      if (!dlg || !draft?.hasGraph) return
      const busy = Boolean(this.job)
      const isIncremental = draft.aiMode === 'incremental'
      const currentView = busy ? 'generating' : (draft.view || 'form')
      dlg.dataset.aiView = currentView
      dlg.toggleAttribute?.('data-generating', busy)

      const titleEl = dlg.querySelector('.dh h3')
      const subEl = dlg.querySelector('.dh .ad-dialog-sub')
      if (titleEl) {
        if (currentView === 'preview') titleEl.textContent = '增量修改预览确认'
        else if (currentView === 'confirm-overwrite') titleEl.textContent = '确认覆盖当前图谱？'
        else titleEl.textContent = 'AI智能生成'
      }
      if (subEl) {
        if (currentView === 'preview') subEl.textContent = `已生成 ${draft.diff?.items?.length || 0} 项增量建议，请勾选要采纳的修改，未涉及的现有结构将完整保留`
        else if (currentView === 'confirm-overwrite') subEl.textContent = '全新覆盖生成将替换当前图谱中的全部核心能力与能力点'
        else if (isIncremental) subEl.textContent = '在现有图谱基础上按需增补或优化，保留已沉淀结构'
        else subEl.textContent = '基于平台已有的专业数据和上传的资料，重新生成完整能力维度图谱'
      }

      dlg.querySelectorAll('[data-ad="ai-mode"]').forEach(card => {
        card.setAttribute('aria-checked', String(card.dataset.mode === draft.aiMode))
        card.disabled = busy
      })
      const scopeSection = dlg.querySelector('.gai-scope-section')
      if (scopeSection) {
        scopeSection.hidden = !isIncremental
        scopeSection.querySelectorAll('[name="ad-ai-scope"]').forEach(input => {
          const checked = input.value === draft.scope
          input.checked = checked
          input.disabled = busy
          input.closest('.gai-scope-option')?.setAttribute('data-checked', String(checked))
        })
      }

      const reqHead = dlg.querySelector('.gai-req-head')
      if (reqHead) {
        reqHead.innerHTML = isIncremental
          ? '修改要求 <em>可选 · 告诉 AI 你希望如何增补或优化</em>'
          : '补充要求 <em>可选 · 告诉 AI 你希望怎么组织</em>'
      }
      const focusEl = dlg.querySelector('[name="focus"]')
      if (focusEl) {
        focusEl.placeholder = isIncremental
          ? '例如：结合新版行业标准补充 AI 辅助优化相关能力点，并细化评价标准。'
          : '例如：核心能力按专业核心业务链条组织；能力点逐级细化到可观测的行为与评价标准。'
        focusEl.disabled = busy
      }

      const body = dlg.querySelector('.db')
      const foot = dlg.querySelector('.df')
      const prog = dlg.querySelector('.gai-progress')
      const conf = dlg.querySelector('.gai-overwrite-confirm')
      const diff = dlg.querySelector('.gai-diff')
      if (body) body.hidden = currentView !== 'form'
      if (prog) prog.hidden = currentView !== 'generating'
      if (conf) {
        conf.hidden = currentView !== 'confirm-overwrite'
        if (currentView === 'confirm-overwrite') this.renderOverwriteConfirm()
      }
      if (diff) {
        diff.hidden = currentView !== 'preview'
        if (currentView === 'preview') this.renderIncrementalDiff()
      }
      if (foot) foot.hidden = currentView === 'generating'

      if (currentView === 'generating' && prog) {
        const steps = ['解析当前能力结构与参考资料', '识别能力缺口与增补方向', '校验修改范围约束与层级映射', '生成增量变更预览方案']
        const ol = prog.querySelector('.gai-steps')
        if (ol) {
          ol.innerHTML = steps
            .map((label, idx) => `<li data-state="${idx < draft.stage ? 'done' : idx === draft.stage ? 'active' : 'wait'}"${idx === draft.stage ? ' aria-current="step"' : ''}>${label}</li>`)
            .join('')
        }
        const detail = prog.querySelector('.gai-progress-detail')
        if (detail) detail.textContent = draft.progress || ''
        return
      }

      const note = dlg.querySelector('.ad-foot-note')
      const actions = dlg.querySelector('.ad-buttons')
      const errText = dlg.querySelector('.ad-error')?.textContent || ''
      if (note) {
        note.classList.remove('is-info', 'is-warn')
        if (currentView === 'form') {
          note.textContent = isIncremental
            ? '基于当前图谱增量生成，生成后可预览变更再应用'
            : `将完全覆盖当前图谱（现有 ${model.stats(this.graph).nodes} 个能力节点将被替换）`
          note.classList.add(isIncremental ? 'is-info' : 'is-warn')
        } else if (currentView === 'confirm-overwrite') {
          note.textContent = '覆盖操作不可撤销，请确认'
          note.classList.add('is-warn')
        } else if (currentView === 'preview') {
          const selCount = (draft.diff?.items || []).filter(i => draft.selectedDiffIds.has(i.id)).length
          note.textContent = selCount > 0 ? '未涉及的现有能力结构将完整保留' : '请至少勾选 1 项变更后再应用'
          note.classList.add(selCount > 0 ? 'is-info' : 'is-warn')
        }
        note.hidden = Boolean(errText)
      }
      if (actions) {
        if (currentView === 'form') {
          actions.innerHTML =
            button('cancel', '取消', 'btn-sec') +
            button('ai-submit', isIncremental ? '开始优化' : '覆盖生成', isIncremental ? 'btn-pri ad-primary' : 'btn-pri ad-primary danger')
        } else if (currentView === 'confirm-overwrite') {
          actions.innerHTML =
            button('overwrite-back', '返回修改', 'btn-sec') +
            button('confirm-overwrite', '确认覆盖生成', 'btn-pri ad-primary danger')
        } else if (currentView === 'preview') {
          const selCount = (draft.diff?.items || []).filter(i => draft.selectedDiffIds.has(i.id)).length
          actions.innerHTML =
            button('diff-back', '返回调整', 'btn-sec') +
            `<button type="button" class="btn-pri ad-primary" data-ad="diff-apply"${selCount > 0 ? '' : ' disabled'}>应用所选修改${selCount > 0 ? ` (${selCount})` : ''}</button>`
        }
      }
    }

    async runIncremental() {
      const draft = this.draft
      if (!draft?.hasGraph || this.job) return
      const controller = new AbortController()
      this.job = controller
      const focus = this.querySelector?.('.ad-dialog [name="focus"]')?.value?.trim() || draft.focus || ''
      draft.focus = focus
      draft.stage = 0
      draft.progress = '正在解析当前能力结构与参考资料…'
      this.message('')
      this.updateAiDialog()
      try {
        const materials = await this.readDraftMaterials(draft.files || [])
        if (this.job !== controller || this.draft !== draft) return
        const diff = await model.generateIncremental(
          this.graph,
          { major: this.input.major, scope: draft.scope, requirements: focus, materials },
          {
            signal: controller.signal,
            delayMs: 110,
            onProgress: ({ completed, message }) => {
              if (this.job !== controller || this.draft !== draft) return
              draft.stage = Math.min(3, completed)
              draft.progress = message
              this.updateAiDialog()
            },
          },
        )
        if (this.job !== controller || this.draft !== draft) return
        this.job = null
        draft.diff = diff
        draft.selectedDiffIds = new Set((diff.items || []).map(i => i.id))
        draft.view = 'preview'
        draft.stage = 0
        draft.progress = ''
        this.updateAiDialog()
      } catch (e) {
        if (this.job !== controller || this.draft !== draft) return
        this.job = null
        draft.view = 'form'
        draft.stage = 0
        draft.progress = ''
        this.updateAiDialog()
        this.message(e.message || '增量分析失败，请重试。')
      }
    }

    applyIncrementalChanges() {
      const draft = this.draft
      if (!draft?.diff || this.job) return
      const selectedIds = [...draft.selectedDiffIds]
      if (!selectedIds.length) {
        this.message('请至少勾选 1 项变更后再应用。')
        return
      }
      try {
        const { tree, summary } = model.applyIncrementalDiff(this.graph, draft.diff, selectedIds)
        const basis = {
          ...(this.basis || {}),
          mode: 'incremental',
          scope: draft.diff.scope,
          materials: [...new Set([...(this.basis?.materials || []), ...(draft.diff.fileNames || [])])],
          focus: draft.diff.requirements || this.basis?.focus || '',
          updatedAt: new Date().toISOString(),
        }
        this.persist(tree, this.source ? this.source + ' · AI增量优化' : 'AI 增量优化建议 · 待审核', false, basis, true)
        this.close()
        this.edit = false
        this.level = levels.length - 1
        this.resetSelection()
        this.render({ fresh: true })
        this.toast(`已应用增量修改（新增 ${summary.addedNodes}，优化 ${summary.optimizedNodes + summary.mergedNodes}）`)
      } catch (e) {
        this.message(e.message || '应用增量修改失败，请重试。')
      }
    }

    preview(tree, source, basis) {
      if (!this.draft) return
      Object.assign(this.draft, { tree, source, basis: { ...basis, createdAt: new Date().toISOString() } })
      const stats = model.stats(tree)
      const result = this.querySelector?.('.ad-result')
      if (result) {
        result.innerHTML = `<div class="cxsum">已读取 <b>${tree.length}</b> 项核心能力、共 <b>${stats.nodes}</b> 个节点（最深 <b>${Math.max(1, stats.depth - 1)}</b> 级能力点）。</div>`
      }
      if (this.draft.mode === 'import') {
        const importBtn = this.querySelector?.('[data-ad="confirm-import"]')
        if (importBtn) importBtn.disabled = false
        const note = this.querySelector?.('.ad-dialog .ad-foot-note')
        if (note) {
          note.hidden = false
          note.textContent = '确认后写入图谱'
        }
      }
    }

    localGenerationResult(tree) {
      const focus = this.querySelector?.('.ad-dialog [name="focus"]')?.value?.trim() || ''
      const fileInput = this.querySelector?.('.ad-dialog [name="materials"]')
      const materials = (this.draft?.files?.length ? this.draft.files : [...(fileInput?.files || [])]).map(item => item.name)
      const isBio = String(this.input.major || '').replace(/专业$/, '') === '生物制造'
      return {
        tree,
        source: isBio
          ? '依据《生物制造专业人才培养方案》与岗位能力画像整理 · 教学编制建议，待审核'
          : '本地岗位画像整理 · 待审核',
        basis: {
          source: isBio ? '《生物制造专业人才培养方案》课程体系与生物制造岗位能力画像' : '专业岗位库 · 岗位画像测算',
          skills: [...new Set(model.paths(tree).map(p => p[2]))],
          focus,
          materials,
          method: isBio
            ? '核心能力与专项技能对接毕业要求 1.1–4.3 及上中下游核心岗位，课程关联、操作要点及评价标准为教学建议。'
            : '按现有岗位技能归并核心能力与能力点，操作要点和评价标准为编制建议。',
        },
      }
    }

    applyGenerated(tree, source, basis) {
      this.persist(tree, source, false, { ...basis, createdAt: new Date().toISOString() })
      this.close()
      this.edit = false
      this.course = ''
      this.searchQuery = ''
      this.searchMatchPath = null
      this.level = levels.length - 1
      this.zoom = null
      this.fitted = true
      this.wheelFitted = true
      this.resetSelection()
      this.render({ fresh: true })
      this.toast('已生成能力维度图谱')
    }

    async generate(useBrowser = false) {
      if (!this.draft || this.job) return
      const controller = new AbortController()
      this.job = controller
      const btn = this.querySelector?.(useBrowser ? '[data-ad="browser"]' : '[data-ad="generate"]')
      if (btn) {
        btn.disabled = true
        btn.textContent = '正在生成…'
      }
      this.message('')
      let result = null
      try {
        const { major, skills, courses, plan } = this.input
        const fileInput = this.querySelector?.('[name=materials]')
        const rawFiles = this.draft?.files?.length ? this.draft.files : fileInput?.files || []
        const materials = rawFiles.length ? await model.readMaterials(rawFiles) : []
        if (controller.signal.aborted) return
        if (plan?.text) materials.unshift({ name: '培养方案', text: plan.text.slice(0, 6000) })
        const focus = this.querySelector?.('[name="focus"]')?.value?.trim() || ''
        const maxDepth = 5
        const dataInput = { major, skills, courses, focus, materials, scale: 'standard', maxDepth }
        const basis = { skills, courses, focus, materials: materials.map(item => item.name), scale: 'standard' }
        if (useBrowser) {
          const tree = await model.browserTree(root.LanguageModel, dataInput, controller.signal)
          if (controller.signal.aborted) return
          result = { tree, source: '本机 AI 生成建议 · 待审核', basis: { model: '浏览器本机模型', ...basis } }
        } else {
          const response = await fetch('/api/ability-dimension', {
            method: 'POST',
            headers: { 'content-type': 'application/json' },
            signal: controller.signal,
            body: JSON.stringify(dataInput),
          })
          if (!response.ok) throw new Error(response.status === 503 ? '当前服务未配置生成模型。' : 'AI 服务暂未能生成能力图谱，请重试。')
          const data = await response.json()
          if (controller.signal.aborted) return
          if (data.major !== major) throw new Error('返回的专业与当前专业不一致，请重试。')
          const tree = model.generated(data, maxDepth)
          result = { tree, source: 'AI 生成建议 · 待审核', basis: { model: data.model, ...basis } }
        }
      } catch (e) {
        if (controller.signal.aborted) return
        if (this.draft?.local?.length) {
          result = this.localGenerationResult(this.draft.local)
        } else {
          this.message(e.message || '生成失败，请重试。')
          if (btn) {
            btn.disabled = false
            btn.textContent = '重新生成'
          }
          return
        }
      } finally {
        if (this.job === controller) this.job = null
      }
      if (result && !controller.signal.aborted) {
        try {
          this.applyGenerated(result.tree, result.source, result.basis)
        } catch (e) {
          this.message(e.message || '保存图谱失败，请重试。')
          if (btn) {
            btn.disabled = false
            btn.textContent = '重新生成'
          }
        }
      }
    }

    template(tree = []) {
      if (!tree.length) {
        const link = document.createElement('a')
        link.href = './src/ability-dimension/能力图谱导入模板.xlsx'
        link.download = '能力图谱导入模板.xlsx'
        document.body.append(link)
        link.click()
        link.remove()
        return
      }
      if (!root.XLSX) throw new Error('Excel 组件未加载，请刷新后重试。')
      const x = root.XLSX
      const book = model.workbook(x, tree)
      const rows = [
        ['专业', this.input.major],
        ['图谱来源', this.source || '手动编制'],
        ['编制依据', this.basis.method || this.basis.source || this.basis.fileName || this.source || '手动编制'],
      ]
      const sheet = x.utils.aoa_to_sheet(rows)
      sheet['!cols'] = [{ wch: 14 }, { wch: 78 }]
      x.utils.book_append_sheet(book, sheet, '编制依据')
      const major = String(this.input.major || '')
        .trim()
        .replace(/[\\/:*?"<>|\u0000-\u001f]/g, '_')
      x.writeFile(book, (major ? major + '-' : '') + '能力维度图谱.xlsx')
    }

    async readFile(file) {
      if (!file || !this.draft) return
      const draft = this.draft
      const token = Symbol()
      draft.read = token
      draft.tree = null
      this.message('')
      this.querySelector?.('.ad-result')?.replaceChildren?.()
      const importBtn = this.querySelector?.('[data-ad="confirm-import"]')
      if (importBtn) importBtn.disabled = true
      const dropEl = this.querySelector?.('.ad-excel-drop')
      const fileCard = this.querySelector?.('[data-ad-imp-file]')
      const fileName = this.querySelector?.('[data-ad-imp-name]')
      const fileInfo = this.querySelector?.('[data-ad-imp-info]')
      try {
        if (!/\.xlsx?$/i.test(file.name) || file.size > 4 * 1024 * 1024) throw new Error('请选择 4 MB 以内的 Excel 工作簿。')
        if (!root.XLSX) throw new Error('Excel 组件未加载，请刷新后重试。')
        const bytes = await file.arrayBuffer()
        if (this.draft !== draft || draft.read !== token) return
        const book = root.XLSX.read(bytes, { type: 'array' })
        const tree = model.fromWorkbook(book, root.XLSX)
        if (dropEl && fileCard) {
          dropEl.hidden = true
          fileCard.hidden = false
          fileCard.classList.remove('bad')
          if (fileName) fileName.textContent = file.name
          if (fileInfo) fileInfo.textContent = `${Math.max(1, Math.round(file.size / 1024))} KB · 读取到 ${tree.length} 项核心能力`
        }
        this.preview(tree, '模板导入 · ' + file.name, { fileName: file.name })
      } catch (e) {
        if (this.draft === draft && draft.read === token) {
          if (dropEl && fileCard) {
            dropEl.hidden = true
            fileCard.hidden = false
            fileCard.classList.add('bad')
            if (fileName) fileName.textContent = file.name
            if (fileInfo) fileInfo.textContent = e.message || '工作簿读取失败'
          }
          this.message(e.message || '工作簿读取失败。')
        }
      }
    }

    saveNode(deleting = false) {
      if (!this.editDraft) return
      const { path, add } = this.editDraft
      const graph = structuredClone(this.graph)
      const siblings = nodeAt(graph, add ? path : path.slice(0, -1)).children
      if (deleting) {
        siblings.splice(path.at(-1), 1)
      } else {
        const card = this.querySelector?.('.cx-pop')
        const name = card?.querySelector('[name="label"]')?.value?.trim() || ''
        if (!name) throw new Error('请填写名称。')
        if (siblings.some((n, i) => n.name === name && (add || i !== path.at(-1)))) throw new Error('同一上级下已有这个名称。')
        const item = add ? { name, children: [] } : siblings[path.at(-1)]
        item.name = name
        for (const field of ['description']) {
          const el = card?.querySelector('[name="' + field + '"]')
          if (!el) continue
          const value = el.value.trim()
          if (value) item[field] = value
          else delete item[field]
        }
        if (add) siblings.push(item)
      }
      this.persist(graph, this.source || '手动编制', true)
      this.editDraft = null
      if (deleting) {
        this.selected = path.length > 1 ? path.slice(0, -1) : graph.length ? [Math.min(path[0], graph.length - 1)] : null
      } else {
        this.selected = add ? [...path, siblings.length - 1] : path
      }
      this.branchPath = this.selected?.length > 2 && this.view === 'honeycomb' ? this.selected.slice(0, 2) : this.branchPath
      if (this.branchPath && !nodeAt(graph, this.branchPath)?.children?.length) this.branchPath = null
      this.level = Math.max(this.level, (this.selected?.length || 1) - 1)
      this.render()
      this.toast(deleting ? '已删除，可点「撤销」恢复' : '已保存')
    }

    filteredReuseCourses() {
      if (this.draft?.mode !== 'reuse') return []
      const q = (this.draft.query || '').trim().toLowerCase()
      return this.draft.aiCourses.filter(course => {
        if (!q) return true
        const hay = [
          course.code,
          course.name,
          course.aiName,
          course.category,
          course.semester,
          ...course.coreAbilities,
          ...course.supportingAbilities,
        ]
          .join(' ')
          .toLowerCase()
        return hay.includes(q)
      })
    }

    renderReuseList() {
      if (this.draft?.mode !== 'reuse') return
      const container = this.querySelector?.('.ad-reuse-list')
      if (!container) return
      const list = this.filteredReuseCourses()
      if (!list.length) {
        container.innerHTML =
          '<div class="ad-reuse-empty">' +
          (this.draft.aiCourses.length ? '未找到匹配的 AI 课，请调整搜索关键词。' : '当前专业课程体系暂未配置可复用的 AI 课能力图谱。') +
          '</div>'
        return
      }
      container.innerHTML = list
        .map(course => {
          const checked = this.draft.selected.has(course.id)
          const preview = course.supportingAbilities.slice(0, 3).join('、') + (course.supportingAbilities.length > 3 ? ' 等' : '')
          return (
            `<label class="ad-reuse-item${checked ? ' is-selected' : ''}">` +
            `<input type="checkbox" name="reuse-course" value="${safe(course.id)}"${checked ? ' checked' : ''}>` +
            `<div class="ad-reuse-item-main">` +
            `<div class="ad-reuse-item-head"><strong>${safe(course.name)}</strong><span class="ad-reuse-count">${course.coreAbilities.length} 核心能力 · ${course.supportingAbilities.length} 能力点</span></div>` +
            `<div class="ad-reuse-item-meta"><span>${safe(course.code)}</span>${course.credits ? `<span>${safe(course.credits)}</span>` : ''}</div>` +
            `<p class="ad-reuse-item-preview">包含能力：${safe(preview)}</p>` +
            `</div></label>`
          )
        })
        .join('')
    }

    updateReuseSummary() {
      if (this.draft?.mode !== 'reuse') return
      const count = this.draft.selected.size
      const confirmBtn = this.querySelector?.('[data-ad="confirm-reuse"]')
      const note = this.querySelector?.('.ad-dialog .ad-foot-note')
      this.message('')
      if (confirmBtn) confirmBtn.disabled = count === 0
      if (!note) return
      note.hidden = false
      if (!count) {
        note.textContent = this.draft.aiCourses.length ? '已选 0 门，请至少选择 1 门 AI 课' : '当前专业课程体系暂未检测到可复用的 AI 课'
        return
      }
      const picked = this.draft.aiCourses.filter(item => this.draft.selected.has(item.id))
      const cores = new Set(picked.flatMap(item => item.coreAbilities))
      const points = new Set(picked.flatMap(item => item.supportingAbilities))
      note.textContent = `已选 ${count} 门 AI 课 · 预计组合 ${cores.size} 项核心能力、${points.size} 个能力点`
    }

    onInput(event) {
      if (event.target.matches?.('[name="ability-search"]')) {
        this.searchQuery = event.target.value
        this.searchOpen = true
        this.searchActiveIdx = 0
        if (!this.searchQuery.trim() && this.searchMatchPath) {
          this.searchMatchPath = null
          this.syncSelectionInPlace()
        }
        this.renderSearchMenu()
        return
      }
      if (event.target.matches?.('[name="reuse-search"]')) {
        if (this.draft?.mode !== 'reuse') return
        this.draft.query = event.target.value
        this.renderReuseList()
      }
    }

    onChange(event) {
      if (event.target.matches?.('[name="excel-file"]')) {
        const file = event.target.files?.[0]
        event.target.value = ''
        void this.readFile(file)
      } else if (event.target.matches?.('[name="reuse-course"]')) {
        if (this.draft?.mode !== 'reuse') return
        const idVal = event.target.value
        if (event.target.checked) this.draft.selected.add(idVal)
        else this.draft.selected.delete(idVal)
        event.target.closest?.('.ad-reuse-item')?.classList.toggle('is-selected', event.target.checked)
        this.updateReuseSummary()
      } else if (event.target.matches?.('[name="materials"]')) {
        const files = [...(event.target.files || [])]
        event.target.value = ''
        this.addAiFiles(files)
      } else if (event.target.matches?.('[name="ad-ai-scope"]') && this.draft?.hasGraph) {
        this.draft.scope = event.target.value === 'adjust' ? 'adjust' : 'append'
        this.updateAiDialog()
      } else if (event.target.matches?.('[data-ad-diff-item]') && this.draft?.diff) {
        const idVal = event.target.getAttribute('data-ad-diff-item')
        if (event.target.checked) this.draft.selectedDiffIds.add(idVal)
        else this.draft.selectedDiffIds.delete(idVal)
        this.updateAiDialog()
      } else if (event.target.matches?.('[data-ad-diff-group]') && this.draft?.diff) {
        const gType = event.target.getAttribute('data-ad-diff-group')
        for (const item of this.draft.diff.items.filter(i => i.type === gType)) {
          if (event.target.checked) this.draft.selectedDiffIds.add(item.id)
          else this.draft.selectedDiffIds.delete(item.id)
        }
        this.updateAiDialog()
      } else if (event.target.matches?.('[data-ad-diff-all]') && this.draft?.diff) {
        if (event.target.checked) this.draft.selectedDiffIds = new Set(this.draft.diff.items.map(i => i.id))
        else this.draft.selectedDiffIds.clear()
        this.updateAiDialog()
      }
    }

    onClick(event) {
      const target = event.target.closest?.('button[data-ad]') || event.target.closest?.('[data-ad]')
      if (!target) {
        if (!this.suppressClick && event.target.closest?.('.cx-stage') && !event.target.closest?.('.cx-pop, .cx-editbar, .cx-zoom, .cx-lvctl')) {
          if (event.target.closest?.('.tpanel')) {
            if (this.showDetail || this.editDraft) this.clearOverlay()
          } else if (this.showDetail || this.branchPath || this.editDraft) {
            this.clearOverlay()
          }
        }
        return
      }
      if (!this.contains(target)) return
      if (this.suppressClick && target.closest?.('.cx-stage') && event.detail) {
        this.suppressClick = false
        return
      }
      if (
        this.readOnly &&
        [
          'ai',
          'import',
          'reuse',
          'reuse-select-all',
          'reuse-clear',
          'confirm-reuse',
          'export-template',
          'generate',
          'browser',
          'local',
          'replace',
          'merge',
          'apply',
          'confirm-import',
          'undo',
          'edit',
          'edit-selected',
          'root',
          'manual',
          'child',
          'add-support',
          'remove',
          'confirm-remove',
          'save',
        ].includes(target.dataset.ad)
      ) {
        return
      }

      const key = target.dataset.path
      const path = key ? key.split('.').map(Number) : []
      try {
        switch (target.dataset.ad) {
          case 'clear-search':
            return this.clearSearch()
          case 'search-pick': {
            const item = this.searchResults?.[Number(target.dataset.idx)]
            if (item) this.pickSearchItem(item)
            return
          }
          case 'theme-toggle':
            return this.toggleTheme(target)
          case 'overview':
            return this.returnToOverview()
          case 'ai':
          case 'import':
          case 'reuse':
            return this.create(target.dataset.ad)
          case 'ai-mode': {
            if (!this.draft?.hasGraph || this.job) return
            const modeVal = target.dataset.mode === 'overwrite' ? 'overwrite' : 'incremental'
            this.draft.aiMode = modeVal
            this.message('')
            this.updateAiDialog()
            return
          }
          case 'ai-submit': {
            if (!this.draft?.hasGraph || this.job) return
            if (this.draft.aiMode === 'incremental') return void this.runIncremental()
            this.draft.view = 'confirm-overwrite'
            this.message('')
            this.updateAiDialog()
            return
          }
          case 'overwrite-back':
          case 'diff-back': {
            if (!this.draft?.hasGraph || this.job) return
            this.draft.view = 'form'
            this.message('')
            this.updateAiDialog()
            return
          }
          case 'confirm-overwrite': {
            if (!this.draft?.hasGraph || this.job) return
            if (location.protocol === 'file:' && this.draft.local?.length) {
              const generated = this.localGenerationResult(this.draft.local)
              return this.applyGenerated(generated.tree, generated.source, generated.basis)
            }
            this.draft.view = 'form'
            this.updateAiDialog()
            return void this.generate()
          }
          case 'diff-apply':
            return this.applyIncrementalChanges()
          case 'rm-ai-file': {
            if (this.draft?.mode !== 'ai') return
            this.draft.files.splice(Number(target.dataset.idx), 1)
            this.addAiFiles([])
            return
          }
          case 'reselect-excel': {
            if (!this.draft) return
            this.draft.tree = null
            const dropEl = this.querySelector?.('.ad-excel-drop')
            const fileCard = this.querySelector?.('[data-ad-imp-file]')
            if (dropEl) dropEl.hidden = false
            if (fileCard) fileCard.hidden = true
            this.querySelector?.('.ad-result')?.replaceChildren?.()
            const btn = this.querySelector?.('[data-ad="confirm-import"]')
            if (btn) btn.disabled = true
            this.querySelector?.('[name="excel-file"]')?.click?.()
            return
          }
          case 'toggle-export':
            return this.toggleExportMenu()
          case 'export-screenshot':
            return void this.exportCurrentScreenshot()
          case 'export-template':
            return this.exportTemplateData()
          case 'reuse-select-all': {
            if (this.draft?.mode !== 'reuse') return
            for (const course of this.filteredReuseCourses()) this.draft.selected.add(course.id)
            this.renderReuseList()
            this.updateReuseSummary()
            return
          }
          case 'reuse-clear': {
            if (this.draft?.mode !== 'reuse') return
            this.draft.selected.clear()
            this.renderReuseList()
            this.updateReuseSummary()
            return
          }
          case 'confirm-reuse': {
            if (this.draft?.mode !== 'reuse') return
            const { tree, courses } = model.composeFromAiCourses(this.input, [...this.draft.selected])
            const modeVal = this.querySelector?.('[name="reuse-mode"]:checked')?.value || 'replace'
            const merge = modeVal === 'merge' && this.graph.length > 0
            const next = merge ? model.merge(this.graph, tree, false) : tree
            const source = '复用课程能力图谱（' + courses.length + ' 门 AI 课）'
            const basis = {
              source: '培养方案 · 课程体系 AI 课能力图谱',
              courses: courses.map(item => item.name),
              courseIds: courses.map(item => item.id),
              createdAt: new Date().toISOString(),
            }
            this.persist(next, merge ? '图谱合并 · ' + source : source, false, merge ? { ...basis, previousSource: this.source } : basis)
            this.close()
            this.edit = false
            this.level = levels.length - 1
            this.zoom = null
            this.fitted = true
            this.resetSelection()
            this.render({ fresh: true })
            this.toast(`已复用 ${courses.length} 门 AI 课能力图谱`)
            return
          }
          case 'generate':
            return void this.generate()
          case 'browser':
            return void this.generate(true)
          case 'local': {
            const tree = this.draft?.local
            if (!tree?.length) return
            const generated = this.localGenerationResult(tree)
            return this.applyGenerated(generated.tree, generated.source, generated.basis)
          }
          case 'download-tpl': {
            const include = this.querySelector?.('[name="include-current"]')?.checked
            return this.template(include && this.graph.length ? this.graph : [])
          }
          case 'confirm-import': {
            if (!this.draft?.tree) return
            const modeVal = this.querySelector?.('[name="import-mode"]:checked')?.value || 'merge'
            const merge = modeVal === 'merge' && this.graph.length > 0
            const { tree, source, basis } = this.draft
            const next = merge ? model.merge(this.graph, tree, false) : tree
            this.persist(next, merge ? '图谱合并 · ' + source : source, false, merge ? { ...basis, previousSource: this.source } : basis)
            this.close()
            this.edit = false
            this.level = levels.length - 1
            this.zoom = null
            this.fitted = true
            this.resetSelection()
            this.render({ fresh: true })
            this.toast('导入完成')
            return
          }
          case 'apply':
          case 'merge': {
            const { tree, source, basis, mode } = this.draft
            const merge = target.dataset.ad === 'merge'
            const next = merge ? model.merge(this.graph, tree, mode === 'ai') : tree
            this.persist(next, merge ? '图谱合并 · ' + source : source, false, merge ? { ...basis, previousSource: this.source } : basis)
            this.close()
            this.edit = false
            this.level = levels.length - 1
            this.zoom = null
            this.fitted = true
            this.resetSelection()
            this.render({ fresh: true })
            return
          }
          case 'undo': {
            const previous = this.history.at(-1)
            if (!previous) return
            this.persist(previous.tree, previous.source, previous.edited, previous.basis, false)
            this.history.pop()
            this.level = levels.length - 1
            this.fitted = true
            this.resetSelection()
            this.render()
            this.toast('已撤销上一步')
            return
          }
          case 'honeycomb':
          case 'wheel': {
            const nextView = target.dataset.ad
            if (nextView === this.view) return
            this.view = nextView
            try {
              localStorage.setItem(this.storageKey + ':view', this.view)
            } catch {}
            this.resetSelection()
            this.zoom = null
            this.fitted = true
            this.wheelFitted = true
            this.render({ fresh: true })
            this.querySelector?.('[data-ad="' + this.view + '"]')?.focus?.({ preventScroll: true })
            return
          }
          case 'wheel-focus':
            return this.setWheelFocus(path)
          case 'wheel-up':
            if (this.wheelFocus.length) this.setWheelFocus(this.wheelFocus.slice(0, -1))
            return
          case 'relative': {
            if (this.view === 'wheel') {
              const previous = this.currentWheelPositions()
              const prevLevel = this.level
              const prevFocus = id(this.wheelFocus)
              this.level = Math.max(this.level, path.length - 1)
              if (prevFocus && !key.startsWith(prevFocus + '.')) this.wheelFocus = []
              this.editDraft = null
              this.selected = path
              this.showDetail = true
              if (this.level !== prevLevel || id(this.wheelFocus) !== prevFocus) this.render({ wheelPrev: previous })
              else {
                this.syncSelectionInPlace()
                this.syncPop(true)
              }
              return
            }
            const nextBranch = path.length >= 2 && nodeAt(this.graph, path.slice(0, 2))?.children?.length ? path.slice(0, 2) : null
            const branchChanged = (this.branchPath ? id(this.branchPath) : '') !== (nextBranch ? id(nextBranch) : '')
            this.branchPath = nextBranch
            this.editDraft = null
            if (path.length === 2 && nextBranch) {
              this.selected = null
              this.showDetail = false
            } else {
              this.selected = path
              this.showDetail = true
            }
            if (this.querySelector?.('svg.cx-svg')) {
              if (branchChanged) {
                this.syncTreeLayer(Boolean(this.branchPath))
                this.fitHoney(true)
              }
              this.syncSelectionInPlace()
              this.syncPop(true)
            } else {
              this.render({ branchAnimate: Boolean(this.branchPath) })
            }
            return
          }
          case 'depth': {
            const nextLevel = Number(target.dataset.level)
            if (nextLevel === this.level) return
            const previous = this.currentWheelPositions()
            this.level = nextLevel
            if (this.wheelFocus.length > this.level) this.wheelFocus = this.wheelFocus.slice(0, this.level)
            this.selected = null
            this.showDetail = false
            this.editDraft = null
            this.zoom = null
            this.render({ wheelPrev: previous })
            return
          }
          case 'wheel-node':
            if (this.edit) return this.openEditCard(path, false)
            if (event.detail >= 2) return
            if (this.showDetail && this.selected && id(this.selected) === key) return this.clearOverlay()
            this.openDetail(path)
            return
          case 'tree-node':
            if (this.edit) return this.openEditCard(path, false)
            if (this.showDetail && this.selected && id(this.selected) === key) return this.clearOverlay()
            this.openDetail(path)
            return
          case 'branch-detail':
            if (this.edit) return this.openEditCard(path, false)
            if (this.showDetail && this.selected && id(this.selected) === key) return this.clearOverlay()
            this.openDetail(path)
            return
          case 'close-branch':
            this.branchPath = null
            this.selected = null
            this.showDetail = false
            this.editDraft = null
            if (this.querySelector?.('svg.cx-svg')) {
              this.syncPop(true)
              this.syncTreeLayer(false)
              this.syncSelectionInPlace()
              this.fitHoney(true)
            } else {
              this.render()
            }
            return
          case 'branch':
          case 'node': {
            const item = nodeAt(this.graph, path)
            if (!item) return
            if (path.length === 2 && item.children?.length) {
              const isOpen = Boolean(this.branchPath && id(this.branchPath) === key)
              this.branchPath = isOpen ? null : path
              if (this.edit && target.dataset.ad === 'node' && !isOpen) {
                this.showDetail = false
                this.editDraft = { path, add: false, confirmDelete: false }
              } else {
                this.showDetail = false
                this.editDraft = null
                this.selected = null
              }
              if (this.querySelector?.('svg.cx-svg')) {
                this.syncTreeLayer(!isOpen)
                this.syncSelectionInPlace()
                this.fitHoney(true)
                this.syncPop(true)
              } else {
                this.render({ branchAnimate: Boolean(this.branchPath) })
              }
              return
            }
            if (this.edit && target.dataset.ad === 'node') {
              if (this.branchPath && path.length < 3) {
                this.branchPath = null
                this.syncTreeLayer(false)
                this.fitHoney(true)
              }
              return this.openEditCard(path, false)
            }
            if (path.length < 3 && this.branchPath) {
              this.branchPath = null
              this.syncTreeLayer(false)
              this.fitHoney(true)
            }
            if (this.showDetail && this.selected && id(this.selected) === key) return this.clearOverlay()
            this.openDetail(path)
            return
          }
          case 'edit-selected': {
            const selected = this.selected
            if (!selected?.length) return
            this.openEditCard(selected, false)
            return
          }
          case 'cancel':
            return this.close()
          case 'close-edit-card':
            return this.closeEditCard()
          case 'view':
          case 'edit':
            this.edit = target.dataset.ad === 'edit'
            this.showDetail = false
            this.editDraft = null
            this.render()
            return
          case 'hide-detail':
            return this.clearOverlay()
          case 'root':
          case 'manual':
            return this.openEditCard([], true)
          case 'add-support':
            if (this.edit) return this.openEditCard(path, true)
            return
          case 'child': {
            if (!this.editDraft) return
            const parentPath = this.editDraft.path
            if (this.view === 'honeycomb' && parentPath.length >= 2) {
              this.branchPath = parentPath.slice(0, 2)
            }
            return this.openEditCard(parentPath, true)
          }
          case 'save':
            return this.saveNode(false)
          case 'remove': {
            if (!this.editDraft) return
            this.editDraft.confirmDelete = true
            this.syncPop(false)
            return
          }
          case 'confirm-remove':
            return this.saveNode(true)
          case 'minus':
          case 'plus': {
            const factor = target.dataset.ad === 'plus' ? 1.25 : 0.8
            const stage = this.querySelector?.('.cx-stage')
            const W = stage?.clientWidth || 960
            const H = stage?.clientHeight || 620
            if (this.view === 'wheel') {
              this.zoomWheelAt(W / 2, H / 2, factor, true)
            } else {
              this.zoomHoneyAt(W / 2, H / 2, factor, true)
            }
            return
          }
        }
      } catch (e) {
        this.message(e.message)
      }
    }
  }

  customElements.define('ability-dimension-graph', AbilityDimensionGraph)
})(globalThis)
