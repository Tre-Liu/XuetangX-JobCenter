// Problem Graph (问题图谱) Web Component — fishbone design restored from 3图谱-8.html.
;(function (root) {
  if (!root.customElements || customElements.get('professional-problem-graph')) return
  const model = root.ProfessionalProblemModel
  const fish = root.ProfessionalProblemFishbone
  const esc = fish.escape
  const levels = fish.levels
  const pathKey = fish.pathKey
  const maxDepth = model.maxDepth || 5
  const themeKey = 'professional-problem:theme'
  const presetDims = ['产业发展', '岗位动态', '技术演进', '社会共性', '人才培养', '政策标准', '其他']

  const pathAttr = path => (path ? path.join('.') : '')
  const parsePath = value => (value !== undefined && value !== null && value !== '' ? String(value).split('.').map(Number) : null)
  const samePath = (a, b) => pathAttr(a) === pathAttr(b)
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v))
  const f1 = v => Math.round(v * 10) / 10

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
  }

  const ICONS = {
    view: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M1.5 8S4 3.5 8 3.5 14.5 8 14.5 8 12 12.5 8 12.5 1.5 8 1.5 8z"/><circle cx="8" cy="8" r="2"/></svg>',
    edit: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" aria-hidden="true"><path d="M10.5 2.5l3 3-8 8H2.5v-3z"/></svg>',
    imp: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2.5" y="2.5" width="11" height="11" rx="2"/><path d="M8 5v5.5M5.5 8.5L8 11l2.5-2.5"/></svg>',
    ai: '<svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M7 1.8l1.2 3.3 3.3 1.2-3.3 1.2L7 10.8 5.8 7.5 2.5 6.3l3.3-1.2zM12 9.5l.6 1.6 1.6.6-1.6.6-.6 1.6-.6-1.6-1.6-.6 1.6-.6z"/></svg>',
    aiLg: '<svg width="28" height="28" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M10 3l1.9 5.1L17 10l-5.1 1.9L10 17l-1.9-5.1L3 10l5.1-1.9zM18 14.5l.9 2.6 2.6.9-2.6.9-.9 2.6-.9-2.6-2.6-.9 2.6-.9z"/></svg>',
    aiDlg: '<svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M10 3l1.9 5.1L17 10l-5.1 1.9L10 17l-1.9-5.1L3 10l5.1-1.9zM18 14.5l.9 2.6 2.6.9-2.6.9-.9 2.6-.9-2.6-2.6-.9 2.6-.9z"/></svg>',
    impLg: '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 4.5H6.5a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2V10"/><path d="M19.5 4.5L12 12M12 7.5V12h4.5"/></svg>',
    impDlg: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 4.5H6.5a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2V10"/><path d="M19.5 4.5L12 12M12 7.5V12h4.5"/></svg>',
    upload: '<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 18.5h-.5a4 4 0 0 1-.6-7.95A6 6 0 0 1 17.6 9 4.5 4.5 0 0 1 17.5 18.5H17"/><path d="M12 12.5v8M9 15l3-3 3 3"/></svg>',
    close: '<svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><path d="M4 4l8 8M12 4l-8 8"/></svg>',
    closeSm: '<svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M4 4l8 8M12 4l-8 8"/></svg>',
    search: '<svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><circle cx="7" cy="7" r="4.6"/><path d="M10.5 10.5 14 14"/></svg>',
    zoomIn: '<svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><path d="M3.5 8h9M8 3.5v9"/></svg>',
    zoomFit: '<svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2.5 6V2.5H6M10 2.5h3.5V6M13.5 10v3.5H10M6 13.5H2.5V10"/></svg>',
    zoomOut: '<svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><path d="M3.5 8h9"/></svg>',
    moon: '<svg class="moon" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" aria-hidden="true"><path d="M16.2 12.4A6.8 6.8 0 0 1 7.6 3.8a6.8 6.8 0 1 0 8.6 8.6z"/></svg>',
    sun: '<svg class="sun" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" aria-hidden="true"><circle cx="10" cy="10" r="3.4"/><path d="M10 2.2v1.8M10 16v1.8M2.2 10h1.8M16 10h1.8M4.5 4.5l1.3 1.3M14.2 14.2l1.3 1.3M4.5 15.5l1.3-1.3M14.2 5.8l1.3-1.3"/></svg>',
    download: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 2.5v7.5M5.3 7.5 8 10.2l2.7-2.7M2.8 11.5v1.3a1 1 0 0 0 1 1h8.4a1 1 0 0 0 1-1v-1.3"/></svg>',
    chevron: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m4.5 6.2 3.5 3.6 3.5-3.6"/></svg>',
    image: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="8.5" cy="10" r="1.5" fill="currentColor" stroke="none"/><path d="m21 16-5-5-4 4-2.5-2.5L4 18"/></svg>',
  }

  const button = (action, label, attrs = '') => '<button type="button" data-pp="' + action + '" ' + attrs + '>' + label + '</button>'
  const primary = 'class="btn-pri pp-primary"'
  const secondary = 'class="btn-sec"'

  let instance = 0

  class ProfessionalProblemGraph extends HTMLElement {
    constructor() {
      super()
      this.spineId = 'pp-fish-' + (++instance)
      this.viewMode = 'fishbone'
      this.cam = { tx: 0, ty: 0, k: 1 }
      this.fitted = true
      this.branchZoom = null
      this.popDraft = null
      this.exportMenuOpen = false
      this.searchQuery = ''
      this.searchOpen = false
      this.searchActiveIdx = -1
      this.searchResults = []
      this.searchMatch = null
      this.onClick = this.onClick.bind(this)
      this.onChange = this.onChange.bind(this)
      this.onInput = this.onInput.bind(this)
      this.onDocClick = this.onDocClick.bind(this)
      this.onGlobalKey = this.onGlobalKey.bind(this)
      this.onStorage = e => {
        if (this.readOnly && (e.key === null || e.key === this.key)) this.load()
      }
      this.onUpdate = e => {
        if (this.readOnly && e.detail === this.key) this.load()
      }
    }

    get context() {
      return this.input
    }

    set context(value) {
      if (!value) return
      const previous = this.input
      this.input = value
      if (this.isConnected && (!previous || previous.scope !== value.scope || previous.major !== value.major)) {
        this.load()
      }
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

    connectedCallback() {
      if (Object.hasOwn(this, 'context')) {
        const value = this.context
        delete this.context
        this.input = value
      }
      this.input ||= root.AbilityDimensionModel.context(new URL(location.href))
      this.addEventListener('click', this.onClick)
      this.addEventListener('change', this.onChange)
      this.addEventListener('input', this.onInput)
      document.addEventListener?.('click', this.onDocClick)
      root.addEventListener('keydown', this.onGlobalKey)
      root.addEventListener('storage', this.onStorage)
      root.addEventListener('professional-problems-updated', this.onUpdate)

      if (this.readOnly) {
        const host = this.resultsThemeHost()
        this.syncResultsTheme(host)
        if (host && typeof root.MutationObserver === 'function') {
          this.themeObserver = new root.MutationObserver(() => {
            const prev = this.dataset.theme
            this.syncResultsTheme(host)
            if (this.dataset.theme !== prev && this.isConnected) this.retheme()
          })
          this.themeObserver.observe(host, { attributes: true, attributeFilter: ['data-theme', 'data-flc-theme'] })
        }
      } else if (root.MajorGraphPresentation) {
        this.stopTheme = root.MajorGraphPresentation.listen(value => {
          const next = value === 'dark' ? 'dark' : 'light'
          const changed = this.dataset.theme && this.dataset.theme !== next
          this.dataset.theme = next
          if (changed && this.map) this.retheme()
        })
      } else {
        let savedTheme = 'light'
        try {
          savedTheme = localStorage.getItem(themeKey) === 'dark' ? 'dark' : 'light'
        } catch {}
        this.dataset.theme = savedTheme
      }

      if (typeof root.ResizeObserver === 'function') {
        this.observer = new root.ResizeObserver(() => {
          if (this.fitted && this.items?.length) this.fit(false)
          else if (this.selected || this.popDraft) this.placePop()
        })
      }
      this.load()
    }

    disconnectedCallback() {
      this.close()
      clearTimeout(this.toastTimer)
      clearTimeout(this.introTimer)
      if (this.enterFrame) root.cancelAnimationFrame?.(this.enterFrame)
      this.enterFrame = 0
      this.observer?.disconnect()
      this.themeObserver?.disconnect()
      this.themeObserver = null
      this.removeEventListener('click', this.onClick)
      this.removeEventListener('change', this.onChange)
      this.removeEventListener('input', this.onInput)
      document.removeEventListener?.('click', this.onDocClick)
      root.removeEventListener('keydown', this.onGlobalKey)
      root.removeEventListener('storage', this.onStorage)
      root.removeEventListener('professional-problems-updated', this.onUpdate)
      this.stopTheme?.()
    }

    syncResultsTheme(host = this.resultsThemeHost()) {
      const dark = this.isResultsDark(host)
      this.dataset.theme = dark ? 'dark' : 'light'
    }

    onDocClick(event) {
      if (this.exportMenuOpen && !event.target?.closest?.('.pp-export-wrap')) {
        this.closeExportMenu()
      }
      if (this.searchOpen && !event.target?.closest?.('.pp-search')) {
        this.searchOpen = false
        this.searchActiveIdx = -1
        this.renderSearchMenu()
      }
    }

    closeExportMenu() {
      this.exportMenuOpen = false
      this.querySelector?.('.pp-export-menu')?.remove()
      this.querySelector?.('[data-pp="toggle-export"]')?.setAttribute('aria-expanded', 'false')
    }

    toggleExportMenu() {
      const wrap = this.querySelector?.('.pp-export-wrap')
      if (!wrap) return
      const trigger = wrap.querySelector('[data-pp="toggle-export"]')
      if (trigger?.getAttribute('aria-busy') === 'true') return
      this.exportMenuOpen = !this.exportMenuOpen
      wrap.querySelector('.pp-export-menu')?.remove()
      trigger?.setAttribute('aria-expanded', String(this.exportMenuOpen))
      const status = wrap.querySelector('.pp-export-status')
      if (status && this.exportMenuOpen) status.textContent = ''
      if (!this.exportMenuOpen) return
      wrap.insertAdjacentHTML(
        'beforeend',
        '<div class="pp-export-menu" role="menu" aria-label="导出选项">' +
          '<button type="button" class="pp-export-item" data-pp="export-screenshot" role="menuitem"><span class="pp-export-item-icon">' +
          ICONS.image +
          '</span><span><strong>当前状态导出</strong><small>导出当前图谱视图为 PNG 图片</small></span></button>' +
          '<button type="button" class="pp-export-item" data-pp="export-template" role="menuitem"><span class="pp-export-item-icon">' +
          ICONS.imp +
          '</span><span><strong>数据模板导出</strong><small>导出当前图谱数据为 Excel 工作簿</small></span></button>' +
          '</div>',
      )
    }

    exportTemplateData() {
      const trigger = this.querySelector?.('[data-pp="toggle-export"]')
      if (!this.items?.length || trigger?.getAttribute('aria-busy') === 'true') return
      this.closeExportMenu()
      const status = this.querySelector?.('.pp-export-status')
      try {
        if (!root.XLSX) throw new Error('Excel 组件未加载，请刷新后重试。')
        const major = String(this.input?.major || '').trim().replace(/[\\/:*?"<>|\u0000-\u001f]/g, '_')
        root.XLSX.writeFile(model.workbook(root.XLSX, this.items), (major ? major + '-' : '') + '专业问题图谱.xlsx')
        if (status) status.textContent = ''
      } catch (error) {
        if (status) status.textContent = error?.message || '图谱数据导出失败，请重试。'
      }
    }

    async exportCurrentScreenshot() {
      const stage = this.querySelector?.('.cx-stage')
      const trigger = this.querySelector?.('[data-pp="toggle-export"]')
      if (!stage || !this.items?.length || trigger?.getAttribute('aria-busy') === 'true') return
      this.closeExportMenu()
      trigger?.setAttribute('aria-busy', 'true')
      const label = trigger?.querySelector('span')
      if (label) label.textContent = '导出中…'
      const status = this.querySelector?.('.pp-export-status')
      if (status) status.textContent = ''
      const major = String(this.input?.major || '').trim().replace(/[\\/:*?"<>|\u0000-\u001f]/g, '_')
      const filename = (major ? major + '-' : '') + '专业问题图谱'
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
            el?.classList?.contains('cx-toast') ||
            el?.classList?.contains('pp-status'),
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

    onGlobalKey(e) {
      if (!this.isConnected || !this.offsetWidth) return
      if (this.querySelector('dialog[open]') || root.document?.querySelector?.('dialog[open]')) return
      const active = root.document?.activeElement
      const inField = active && (/^(INPUT|TEXTAREA|SELECT)$/.test(active.tagName) || active.isContentEditable)
      if (e.key === '/' && !inField && !e.metaKey && !e.ctrlKey && !e.altKey) {
        const input = this.querySelector?.('.pp-search-input')
        if (input) {
          e.preventDefault()
          input.focus?.({ preventScroll: true })
          return
        }
      }
      if ((e.key === 't' || e.key === 'T') && !this.readOnly && !inField && !e.metaKey && !e.ctrlKey && !e.altKey) {
        this.toggleTheme(this.querySelector('.vthm'))
        return
      }
      if (active?.matches?.('.pp-search-input')) {
        if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
          e.preventDefault()
          if (!this.searchOpen) this.searchOpen = true
          if (!Array.isArray(this.searchResults) || !this.searchResults.length) {
            this.searchResults = this.searchItems(this.searchQuery)
          }
          const len = this.searchResults.length
          if (len) {
            const delta = e.key === 'ArrowDown' ? 1 : -1
            this.searchActiveIdx = this.searchActiveIdx < 0
              ? (delta > 0 ? 0 : len - 1)
              : (this.searchActiveIdx + delta + len) % len
          }
          this.renderSearchMenu()
          this.querySelector?.('.pp-search-opt.is-active')?.scrollIntoView?.({ block: 'nearest' })
          return
        }
        if (e.key === 'Enter') {
          e.preventDefault()
          if (!Array.isArray(this.searchResults) || !this.searchResults.length) {
            this.searchResults = this.searchItems(this.searchQuery)
          }
          const idx = this.searchActiveIdx >= 0 ? this.searchActiveIdx : 0
          if (this.searchResults[idx]) this.pickSearchItem(this.searchResults[idx])
          return
        }
        if (e.key === 'Escape') {
          e.preventDefault()
          if (this.searchOpen) {
            this.searchOpen = false
            this.searchActiveIdx = -1
            this.renderSearchMenu()
          } else if (this.searchQuery || this.searchMatch) {
            this.clearSearch()
          }
          return
        }
      }
      if (e.key === 'Escape' && !inField) {
        if (this.searchOpen) {
          e.preventDefault()
          this.searchOpen = false
          this.searchActiveIdx = -1
          this.renderSearchMenu()
        } else if (this.exportMenuOpen) {
          e.preventDefault()
          this.closeExportMenu()
        } else if (this.selected || this.popDraft) {
          e.preventDefault()
          this.closePop()
        } else if (this.searchMatch) {
          e.preventDefault()
          this.clearSearch()
        } else if (this.branchZoom !== null) {
          e.preventDefault()
          this.fit(true)
        } else if (this.edit && !this.readOnly) {
          e.preventDefault()
          this.setMode(false)
        }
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
        this.retheme()
      }
    }

    retheme() {
      const dark = this.isDark()
      const btn = this.querySelector('.vthm')
      if (btn) {
        const label = dark ? '切换到浅色' : '切换到深色'
        btn.title = label + '（T）'
        btn.setAttribute('aria-label', label)
      }
      const cap = this.querySelector('.cx-cap')
      if (cap) cap.innerHTML = fish.legendMarkup(dark)
      if (!this.items?.length && !this.edit) return
      const svg = this.querySelector('svg.cx-svg')
      if (!svg || !this.map) return
      const layers = fish.svgLayers(this.map, this.items, this.input.major, this.spineId, {
        dark,
        edit: this.edit,
        selectedKey: this.selectedKey(),
        activeDim: this.activeDim,
        searchMatch: this.searchMatch,
        metaInfo: this.graphMeta,
      })
      const defs = svg.querySelector('defs')
      const bg = svg.querySelector('g.bg')
      const nodes = svg.querySelector('g.nodes')
      const ghosts = svg.querySelector('g.ghosts')
      if (defs) defs.innerHTML = layers.defs
      if (bg) bg.innerHTML = layers.bg
      if (nodes) nodes.innerHTML = layers.nodes
      if (ghosts) ghosts.innerHTML = layers.ghosts
      if (this.selected && !this.popDraft) this.renderPop()
    }

    load() {
      this.close()
      this.viewMode = 'fishbone'
      this.key = 'professional-problem:v1:' + this.input.scope
      this.original = model.localCases(this.input)
      this.items = this.original
      this.saved = null
      this.basis = null
      this.graphMeta = {}
      this.notice = ''
      try {
        this.saved = localStorage.getItem(this.key)
        if (this.saved !== null) {
          const data = JSON.parse(this.saved)
          this.items = model.normalize(data.problems)
          this.basis = data.basis
          this.graphMeta = model.normalizeMeta ? model.normalizeMeta(data.meta) : (data.meta || {})
        }
      } catch {
        this.notice = '当前浏览器无法读取已保存的图谱。'
      }
      this.edit = false
      this.selected = null
      this.popDraft = null
      this.activeDim = null
      this.searchQuery = ''
      this.searchOpen = false
      this.searchActiveIdx = -1
      this.searchResults = []
      this.searchMatch = null
      this.expanded = new Set()
      this.history = []
      this.fitted = true
      this.branchZoom = null
      this.cam = { tx: 0, ty: 0, k: 1 }
      this.firstFit = true
      this.render({ fresh: true })
    }

    persist(items, basis = this.basis, record = true, meta = this.graphMeta) {
      if (this.readOnly) return
      const next = model.normalize(items)
      const nextMeta = model.normalizeMeta ? model.normalizeMeta(meta) : (meta || {})
      if (localStorage.getItem(this.key) !== this.saved) {
        throw new Error('该图谱已在其他窗口更新，请刷新后再编辑。')
      }
      const payload = Object.keys(nextMeta).length ? { problems: next, basis, meta: nextMeta } : { problems: next, basis }
      const saved = JSON.stringify(payload)
      try {
        localStorage.setItem(this.key, saved)
      } catch {
        throw new Error('保存失败，请检查浏览器存储空间。')
      }
      if (record) {
        this.history.push({ items: this.items, basis: this.basis, meta: this.graphMeta })
        if (this.history.length > 50) this.history.shift()
      }
      this.saved = saved
      this.items = next
      this.basis = basis
      this.graphMeta = nextMeta
      root.dispatchEvent(new CustomEvent('professional-problems-updated', { detail: this.key }))
    }

    hasGraphData() {
      return Array.isArray(this.items) && this.items.length > 0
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
      this.persist([], null, false, {})
      this.history = []
      this.edit = false
      this.selected = null
      this.popDraft = null
      this.activeDim = null
      this.searchQuery = ''
      this.searchOpen = false
      this.searchActiveIdx = -1
      this.searchResults = []
      this.searchMatch = null
      this.expanded = new Set()
      this.fitted = true
      this.branchZoom = null
      this.notice = ''
      this.close()
      this.render()
    }

    fillData() {
      if (this.readOnly || this.hasGraphData()) return
      try {
        if (this.key) localStorage.removeItem(this.key)
      } catch {}
      this.load()
    }

    selectedKey() {
      const s = this.popDraft || this.selected
      if (!s) return ''
      if (s.kind === 'hub') return 'hub'
      if (s.kind === 'core' && Number.isInteger(s.i)) return 'core:' + s.i
      if (s.kind === 'point' && Number.isInteger(s.i) && s.path?.length) return 'point:' + s.i + ':' + pathAttr(s.path)
      return ''
    }

    toast(text) {
      this.notice = text || ''
      const el = this.querySelector('.cx-toast')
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

    searchItems(rawQuery) {
      const q = String(rawQuery || '').trim().toLowerCase()
      if (!Array.isArray(this.items) || !this.items.length) return []
      if (!q) {
        return this.items.map((item, i) => ({
          kind: 'core',
          tag: '一级问题',
          label: item.name,
          meta: (item.dimension ? item.dimension + ' · ' : '') + (item.points?.length || 0) + ' 个二级问题',
          i,
          path: null,
          depth: 1,
          color: fish.PALETTE[i % fish.PALETTE.length],
        }))
      }
      const prefixMatches = []
      const bodyMatches = []
      const visitPoints = (points, ci, pathPrefix, ancestors) => {
        if (!Array.isArray(points)) return
        for (let k = 0; k < points.length; k++) {
          const pt = points[k]
          if (!pt || typeof pt.name !== 'string') continue
          const path = [...pathPrefix, k]
          const depth = path.length + 1
          const hitIdx = pt.name.toLowerCase().indexOf(q)
          if (hitIdx !== -1) {
            const entry = {
              kind: 'point',
              tag: (levels[depth - 1] || depth + '级') + '问题',
              label: pt.name,
              meta: ancestors.join(' › '),
              i: ci,
              path,
              depth,
              color: fish.PALETTE[ci % fish.PALETTE.length],
            }
            ;(hitIdx === 0 ? prefixMatches : bodyMatches).push(entry)
          }
          if (Array.isArray(pt.points) && pt.points.length) {
            visitPoints(pt.points, ci, path, [...ancestors, pt.name])
          }
        }
      }
      for (let i = 0; i < this.items.length; i++) {
        const core = this.items[i]
        if (!core || typeof core.name !== 'string') continue
        const hitIdx = core.name.toLowerCase().indexOf(q)
        if (hitIdx !== -1) {
          const entry = {
            kind: 'core',
            tag: '一级问题',
            label: core.name,
            meta: (core.dimension ? core.dimension + ' · ' : '') + (core.points?.length || 0) + ' 个二级问题',
            i,
            path: null,
            depth: 1,
            color: fish.PALETTE[i % fish.PALETTE.length],
          }
          ;(hitIdx === 0 ? prefixMatches : bodyMatches).push(entry)
        }
        visitPoints(core.points, i, [], [core.name])
      }
      const byDepth = (a, b) => a.depth - b.depth
      prefixMatches.sort(byDepth)
      bodyMatches.sort(byDepth)
      return [...prefixMatches, ...bodyMatches].slice(0, 60)
    }

    highlightMatchText(text, query) {
      const str = String(text ?? '')
      const q = String(query || '').trim()
      if (!q) return esc(str)
      const lower = str.toLowerCase()
      const lowerQ = q.toLowerCase()
      let out = ''
      let cursor = 0
      while (cursor < str.length) {
        const idx = lower.indexOf(lowerQ, cursor)
        if (idx === -1) {
          out += esc(str.slice(cursor))
          break
        }
        if (idx > cursor) out += esc(str.slice(cursor, idx))
        out += `<mark>${esc(str.slice(idx, idx + q.length))}</mark>`
        cursor = idx + q.length
      }
      return out
    }

    syncSearchInputUI() {
      const input = this.querySelector?.('.pp-search-input')
      if (input && input.value !== this.searchQuery) input.value = this.searchQuery
      const clearBtn = this.querySelector?.('.pp-search-clear')
      if (clearBtn) clearBtn.hidden = !(this.searchQuery || this.searchMatch)
      const combo = this.querySelector?.('.pp-search')
      if (combo) combo.setAttribute?.('aria-expanded', String(Boolean(this.searchOpen)))
    }

    renderSearchMenu() {
      this.syncSearchInputUI()
      const menu = this.querySelector?.('.pp-search-menu')
      if (!menu) return
      const results = this.searchItems(this.searchQuery)
      this.searchResults = results
      if (!this.searchOpen) {
        menu.hidden = true
        return
      }
      menu.hidden = false
      if (!results.length) {
        menu.innerHTML = '<div class="pp-search-empty" role="status">未找到匹配的问题</div>'
        return
      }
      const activeIdx = this.searchActiveIdx >= 0 && this.searchActiveIdx < results.length ? this.searchActiveIdx : -1
      this.searchActiveIdx = activeIdx
      menu.innerHTML = results
        .map(
          (item, idx) =>
            `<button type="button" class="pp-search-opt${idx === activeIdx ? ' is-active' : ''}" role="option" aria-selected="${idx === activeIdx}" data-pp="search-pick" data-idx="${idx}" title="${esc(item.label + (item.meta ? ' · ' + item.meta : ''))}">` +
            `<span class="pp-search-tag" style="--tag-c:${item.color}">${esc(item.tag)}</span>` +
            `<span class="pp-search-label">${this.highlightMatchText(item.label, this.searchQuery)}</span>` +
            (item.meta ? `<span class="pp-search-meta">${esc(item.meta)}</span>` : '') +
            `</button>`,
        )
        .join('')
    }

    bindSearchEvents() {
      const input = this.querySelector?.('.pp-search-input')
      const menu = this.querySelector?.('.pp-search-menu')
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
          if (event.target?.closest?.('[data-pp="search-pick"]')) event.preventDefault()
        })
      }
      this.syncSearchInputUI()
    }

    focusSearchNode(target) {
      const pos = this.itemAnchor(target)
      const stage = this.querySelector?.('.cx-stage')
      if (!pos || !stage) return
      const W = stage.clientWidth || stage.getBoundingClientRect?.().width || 960
      const H = stage.clientHeight || stage.getBoundingClientRect?.().height || 620
      const k = clamp(Math.max(this.cam?.k || 0.85, 0.85), 0.55, 1.35)
      this.fitted = false
      this.cam = { k, tx: W / 2 - pos.x * k, ty: H / 2 - pos.y * k }
      this.paint?.(true)
    }

    pickSearchItem(item) {
      if (!item || !this.items[item.i]) return
      this.searchQuery = item.label
      this.searchMatch = { kind: item.kind, i: item.i, path: item.path || null }
      this.searchOpen = false
      this.searchActiveIdx = -1
      this.popDraft = null
      if (this.activeDim && this.items[item.i].dimension !== this.activeDim) {
        this.activeDim = null
      }
      if (item.kind === 'point' && item.path?.length) {
        this.reveal(item.i, item.path)
      }
      this.selected = { kind: item.kind, i: item.i, path: item.path || null }
      this.fitted = false
      this.render()
      this.focusSearchNode(this.selected)
      this.renderPop?.()
    }

    clearSearch() {
      this.searchQuery = ''
      this.searchMatch = null
      this.searchOpen = false
      this.searchActiveIdx = -1
      this.selected = null
      this.popDraft = null
      this.fitted = true
      this.render()
    }

    render(options = {}) {
      const focusSelector = typeof options === 'string' ? options : options?.focus
      const fresh = typeof options === 'object' && Boolean(options?.fresh)
      this.observer?.disconnect()
      this.exportMenuOpen = false

      const dark = this.isDark()
      const empty = !this.items.length && !this.edit
      const count = this.items.reduce((n, c) => n + c.points.length, 0)
      const sumText = this.items.length ? `${this.items.length} 个一级问题 · ${count} 个二级问题` : '暂无数据'
      const thmLabel = dark ? '切换到浅色' : '切换到深色'

      const headerControls = this.readOnly
        ? ''
        : `<div class="vseg" role="group" aria-label="图谱模式">` +
          `<button type="button" data-pp="view" class="${!this.edit ? 'on' : ''}" aria-pressed="${!this.edit}">${ICONS.view}查看</button>` +
          `<button type="button" data-pp="edit" class="${this.edit ? 'on' : ''}" aria-pressed="${this.edit}">${ICONS.edit}编辑</button>` +
          `</div>` +
          `<span class="vsep"></span>` +
          (this.items.length
            ? `<div class="pp-export-wrap">` +
              `<button type="button" class="vb" data-pp="toggle-export" aria-haspopup="menu" aria-expanded="false" aria-busy="false">${ICONS.download}<span>导出</span>${ICONS.chevron}</button>` +
              `<p class="pp-export-status" role="status"></p>` +
              `</div>`
            : '') +
          `<button type="button" class="vb" data-pp="import">${ICONS.imp}模板导入</button>` +
          `<button type="button" class="vb pri" data-pp="ai">${ICONS.ai}${this.items.length ? 'AI 生成' : 'AI 创建'}</button>` +
          `<span class="vsep"></span>` +
          `<button type="button" class="vthm" data-pp="theme-toggle" title="${thmLabel}（T）" aria-label="${thmLabel}">${ICONS.moon}${ICONS.sun}</button>`

      const emptyMarkup = this.readOnly
        ? `<div class="cx-empty"${empty ? '' : ' hidden'}><h3>暂无问题图谱</h3><p>当前专业尚未发布问题图谱数据</p></div>`
        : `<div class="cx-empty"${empty ? '' : ' hidden'}>` +
          `<h3>还没有问题图谱</h3><p>可以让 AI 生成，也可以用 Excel 模板批量导入</p>` +
          `<div class="cards">` +
          `<button type="button" class="ecard ai" data-pp="ai"><span class="ico">${ICONS.aiLg}</span><span><b>AI智能创建</b><i>基于产业调研、岗位与课程数据，生成一级问题与二级问题</i></span></button>` +
          `<button type="button" class="ecard" data-pp="import"><span class="ico">${ICONS.impLg}</span><span><b>模板导入</b><i>用 Excel 模板批量创建</i></span></button>` +
          `</div></div>`

      let svgDefs = ''
      let svgBg = ''
      let svgNodes = ''
      let svgGhosts = ''
      if (!empty) {
        this.map = fish.layout(this.items, this.edit, this.expanded, this.graphMeta)
        const layers = fish.svgLayers(this.map, this.items, this.input.major, this.spineId, {
          dark,
          edit: this.edit,
          selectedKey: this.selectedKey(),
          activeDim: this.activeDim,
          searchMatch: this.searchMatch,
          metaInfo: this.graphMeta,
        })
        svgDefs = layers.defs
        svgBg = layers.bg
        svgNodes = layers.nodes
        svgGhosts = layers.ghosts
      } else {
        this.map = null
      }

      const editBar = this.readOnly
        ? ''
        : `<div class="cx-editbar${this.edit ? ' on' : ''}">` +
          `<span class="dotp"></span>` +
          `<span class="et">编辑中：点击问题修改名称、问题描述和答案描述，点击「+」添加（一级问题最多 ${model.limit} 个）</span>` +
          `<button type="button" data-pp="add-core"${this.items.length >= model.limit ? ` disabled title="最多设置 ${model.limit} 个一级问题"` : ''}>+ 添加一级问题</button>` +
          `<button type="button" data-pp="undo"${this.history.length ? '' : ' disabled'}>撤销</button>` +
          `<button type="button" class="ok" data-pp="view">完成</button>` +
          `</div>`

      const searchBox = this.items.length
        ? `<div class="pp-search" role="combobox" aria-expanded="${this.searchOpen ? 'true' : 'false'}" aria-haspopup="listbox" aria-owns="${this.spineId}-search-list">` +
          `${ICONS.search}` +
          `<input type="text" class="pp-search-input" name="pp-search" value="${esc(this.searchQuery)}" placeholder="搜索问题名称..." autocomplete="off" aria-label="搜索问题名称" aria-autocomplete="list" aria-controls="${this.spineId}-search-list">` +
          `<button type="button" class="pp-search-clear" data-pp="clear-search" aria-label="清除搜索"${this.searchQuery || this.searchMatch ? '' : ' hidden'}>${ICONS.closeSm}</button>` +
          `<div id="${this.spineId}-search-list" class="pp-search-menu" role="listbox" aria-label="问题搜索结果"${this.searchOpen ? '' : ' hidden'}></div>` +
          `</div>`
        : ''

      this.innerHTML =
        `<header class="vbar"><div class="vt"><b>问题图谱</b><span class="sum">${esc(sumText)}</span></div>${searchBox}${headerControls}</header>` +
        `<div class="cx-stage${this.edit ? ' editing' : ''}" data-layout="fishbone" tabindex="0" aria-label="专业问题鱼骨图画布">` +
        `<svg class="cx-svg pb${this.edit ? ' edit' : ''}" xmlns="http://www.w3.org/2000/svg"${empty ? ' style="visibility:hidden"' : ''}>` +
        `<defs>${svgDefs}</defs><g class="cam"><g class="bg">${svgBg}</g><g class="nodes">${svgNodes}</g><g class="ghosts">${svgGhosts}</g></g></svg>` +
        editBar +
        `<div class="cx-pop" role="dialog" aria-label="问题详情与编辑"></div>` +
        `<div class="cx-cap"${empty ? ' hidden' : ''}>${fish.legendMarkup(dark)}</div>` +
        `<div class="cx-zoom" aria-label="图谱缩放"${empty ? ' hidden' : ''}>` +
        `<button type="button" data-pp="plus" title="放大" aria-label="放大图谱">${ICONS.zoomIn}</button>` +
        `<button type="button" data-pp="fit" title="适应窗口" aria-label="适应窗口">${ICONS.zoomFit}</button>` +
        `<button type="button" data-pp="minus" title="缩小" aria-label="缩小图谱">${ICONS.zoomOut}</button>` +
        `</div>` +
        emptyMarkup +
        `<div class="cx-toast" role="status" aria-live="polite"></div>` +
        `<div class="pp-status" role="status" hidden>${esc(this.notice)}</div>` +
        `</div>`

      if (!empty && this.map) {
        this.bindCanvas()
        this.bindSearchEvents()
        const stage = this.querySelector('.cx-stage')
        if (this.fitted || this.firstFit) {
          this.fit(!this.firstFit && !fresh)
          this.firstFit = false
        } else {
          this.paint(false)
        }
        if (stage) this.observer?.observe(stage)

        const svg = this.querySelector('svg.cx-svg')
        const reduced = Boolean(root.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches)
        if (svg && this.items.length) {
          if (root.MajorGraphPresentation) {
            root.MajorGraphPresentation.enter(this, svg, this.input.scope, 'fishbone')
          } else if (fresh && !reduced) {
            svg.setAttribute?.('data-graph-enter', '')
          }
          if (!svg.hasAttribute?.('data-graph-enter') && fresh && this.enterFrame && !reduced) {
            svg.setAttribute?.('data-graph-enter', '')
          }
          if (svg.hasAttribute?.('data-graph-enter')) {
            svg.classList.add('cx-enter')
            if (!this.enterFrame && typeof root.requestAnimationFrame === 'function') {
              this.enterFrame = root.requestAnimationFrame(() => {
                this.enterFrame = 0
              })
            }
            root.clearTimeout?.(this.introTimer)
            this.introTimer = root.setTimeout?.(() => {
              svg.removeAttribute?.('data-graph-enter')
              svg.classList.remove('cx-enter')
            }, 1800)
          }
        }
        if (this.popDraft || this.selected) this.renderPop()
      } else {
        root.clearTimeout?.(this.introTimer)
        if (this.enterFrame) root.cancelAnimationFrame?.(this.enterFrame)
        this.enterFrame = 0
        root.MajorGraphPresentation?.first(this, this.input.scope, 'empty')
      }

      if (this.notice) {
        const msg = this.notice
        this.toast(msg)
      }

      this.emitDataState()
      if (focusSelector) this.querySelector(focusSelector)?.focus?.({ preventScroll: true })
    }

    fit(anim = false) {
      const stage = this.querySelector('.cx-stage')
      if (!stage || !this.map) return
      const W = stage.clientWidth || stage.getBoundingClientRect?.().width || 0
      const H = stage.clientHeight || stage.getBoundingClientRect?.().height || 0
      if (W < 40 || H < 40) return
      const b = this.map.bounds
      const bw = Math.max(1, b.x1 - b.x0)
      const bh = Math.max(1, b.y1 - b.y0)
      const padT = this.edit ? 64 : 24
      const padB = 64
      const k = clamp(Math.min((W - 48) / bw, Math.max(40, H - padT - padB) / bh), 0.25, 1.15)
      this.branchZoom = null
      this.fitted = true
      this.minZoom = Math.min(0.22, k)
      this.cam = {
        k,
        tx: W / 2 - (b.x0 + bw / 2) * k,
        ty: padT + (H - padT - padB) / 2 - (b.y0 + bh / 2) * k,
      }
      this.paint(anim)
    }

    zoomAt(mx, my, factor, anim = false) {
      const prev = this.cam
      const k = clamp(prev.k * factor, this.minZoom || 0.2, 3)
      const ratio = k / prev.k
      this.fitted = false
      this.cam = {
        k,
        tx: mx - (mx - prev.tx) * ratio,
        ty: my - (my - prev.ty) * ratio,
      }
      this.paint(anim)
    }

    zoomBranch(coreIdx) {
      const stage = this.querySelector('.cx-stage')
      if (!stage || !this.map) return
      const cards = this.map.items.filter(it => it.ci === coreIdx)
      if (!cards.length) return
      const W = stage.clientWidth || 1000
      const H = stage.clientHeight || 640
      const x0 = Math.min(...cards.map(t => t.x))
      const y0 = Math.min(...cards.map(t => t.y))
      const x1 = Math.max(...cards.map(t => t.x + t.w))
      const y1 = Math.max(...cards.map(t => t.y + t.h))
      const k = clamp(Math.min((W - 120) / Math.max(1, x1 - x0), (H - 140) / Math.max(1, y1 - y0)), 0.45, 1.35)
      this.branchZoom = coreIdx
      this.fitted = false
      this.cam = {
        k,
        tx: W / 2 - ((x0 + x1) / 2) * k,
        ty: H / 2 - ((y0 + y1) / 2) * k,
      }
      this.paint(true)
    }

    paint(anim = false) {
      const camG = this.querySelector('g.cam')
      if (camG) {
        camG.style.transition = anim ? 'transform .55s cubic-bezier(.2,.7,.2,1)' : 'none'
        camG.style.transform = `translate(${f1(this.cam.tx)}px,${f1(this.cam.ty)}px) scale(${this.cam.k.toFixed(4)})`
      }
      if (this.selected || this.popDraft) this.placePop()
    }

    nodeAt(i, path) {
      let node = this.items[i]
      for (const k of path || []) node = node?.points?.[k]
      return node
    }

    reveal(i, path) {
      let changed = false
      for (let n = 0; n < (path?.length || 0); n++) {
        const key = pathKey(i, path.slice(0, n))
        if (!this.expanded.has(key)) {
          this.expanded.add(key)
          changed = true
        }
      }
      return changed
    }

    toggleSub(i, path) {
      const key = pathKey(i, path)
      if (this.expanded.has(key)) {
        const prefix = path.length ? key + '.' : key
        for (const k of [...this.expanded]) {
          if (k === key || k.startsWith(prefix)) this.expanded.delete(k)
        }
      } else {
        this.expanded.add(key)
      }
      this.fitted = false
      this.render()
    }

    bindCanvas() {
      const stage = this.querySelector('.cx-stage')
      const svg = this.querySelector('svg.cx-svg')
      if (!stage || !svg) return

      let drag = null
      let hotCore = null

      const setHot = cid => {
        if (cid === hotCore) return
        hotCore = cid
        svg.classList.toggle('hl', cid !== null && cid !== '')
        svg.querySelectorAll('.cx-node[data-core], .pbone').forEach(el => {
          el.classList.toggle('hot', cid !== null && cid !== '' && el.dataset.core === cid)
        })
      }

      svg.onpointerdown = e => {
        if (e.button !== 0) return
        drag = {
          id: e.pointerId,
          x: e.clientX,
          y: e.clientY,
          tx: this.cam.tx,
          ty: this.cam.ty,
          moved: false,
          target: e.target,
        }
        svg.setPointerCapture?.(e.pointerId)
      }

      svg.onpointermove = e => {
        if (!drag) {
          if (e.pointerType !== 'touch') {
            const node = e.target.closest?.('.cx-node[data-core]')
            setHot(node ? node.dataset.core : null)
          }
          return
        }
        if (e.pointerId !== drag.id) return
        if (!drag.moved && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) > 4) {
          drag.moved = true
          setHot(null)
          svg.classList.add('drag')
        }
        if (drag.moved) {
          this.fitted = false
          this.cam = {
            k: this.cam.k,
            tx: drag.tx + e.clientX - drag.x,
            ty: drag.ty + e.clientY - drag.y,
          }
          this.paint(false)
        }
      }

      const finishPointer = e => {
        if (!drag || (e && e.pointerId !== undefined && e.pointerId !== drag.id)) return
        const d = drag
        drag = null
        svg.classList.remove('drag')
        if (d.moved) return
        const t = d.target
        if (!t?.closest) return

        const toggleEl = t.closest('[data-pp="toggle"]')
        if (toggleEl) {
          this.toggleSub(Number(toggleEl.dataset.i), parsePath(toggleEl.dataset.path) || [])
          return
        }

        const ghostEl = t.closest('.cx-ghost')
        if (ghostEl && !this.readOnly) {
          if (ghostEl.dataset.pp === 'add-core') {
            this.openEditorPop(null, null, true)
          } else {
            const gi = Number(ghostEl.dataset.i)
            const gp = parsePath(ghostEl.dataset.path) || [this.items[gi]?.points?.length || 0]
            this.openEditorPop(gi, gp, true)
          }
          return
        }

        const nodeEl = t.closest('.cx-node')
        if (nodeEl) {
          const act = nodeEl.dataset.pp
          if (act === 'hub') {
            this.handleNodeClick('hub', null, null)
          } else if (act === 'core') {
            this.handleNodeClick('core', Number(nodeEl.dataset.i), null)
          } else if (act === 'point') {
            this.handleNodeClick('point', Number(nodeEl.dataset.i), parsePath(nodeEl.dataset.path))
          }
          return
        }

        this.closePop()
      }

      svg.onpointerup = finishPointer
      svg.onpointercancel = () => {
        drag = null
        svg.classList.remove('drag')
      }
      svg.onpointerleave = () => {
        if (!drag) setHot(null)
      }

      svg.ondblclick = e => {
        const node = e.target.closest?.('.cx-node[data-core]')
        if (node && node.dataset.core !== undefined && node.dataset.core !== '') {
          e.preventDefault()
          this.zoomBranch(Number(node.dataset.core))
        }
      }

      svg.addEventListener(
        'wheel',
        e => {
          e.preventDefault()
          const rect = stage.getBoundingClientRect()
          this.zoomAt(e.clientX - rect.left, e.clientY - rect.top, Math.exp(-e.deltaY * (e.ctrlKey ? 0.01 : 0.0016)), false)
        },
        { passive: false },
      )

      stage.onkeydown = e => {
        if (e.target !== stage && !e.target.closest?.('svg.cx-svg')) return
        if ((e.key === 'Enter' || e.key === ' ') && e.target.closest?.('.cx-node, .cx-ghost')) {
          e.preventDefault()
          const el = e.target.closest('.cx-node, .cx-ghost')
          if (el.classList.contains('cx-ghost') && !this.readOnly) {
            if (el.dataset.pp === 'add-core') this.openEditorPop(null, null, true)
            else this.openEditorPop(Number(el.dataset.i), parsePath(el.dataset.path) || [0], true)
          } else if (el.dataset.pp === 'hub') {
            this.handleNodeClick('hub', null, null)
          } else if (el.dataset.pp === 'core') {
            this.handleNodeClick('core', Number(el.dataset.i), null)
          } else if (el.dataset.pp === 'point') {
            this.handleNodeClick('point', Number(el.dataset.i), parsePath(el.dataset.path))
          }
          return
        }
        const steps = { ArrowUp: [0, 45], ArrowDown: [0, -45], ArrowLeft: [45, 0], ArrowRight: [-45, 0] }
        if (steps[e.key]) {
          e.preventDefault()
          this.fitted = false
          this.cam.tx += steps[e.key][0]
          this.cam.ty += steps[e.key][1]
          this.paint(false)
        }
      }
    }

    handleNodeClick(kind, i, path) {
      if (this.edit && !this.readOnly) {
        if (kind === 'hub') return this.openHubEditorPop()
        return this.openEditorPop(i, kind === 'point' ? path : null, false)
      }
      const cur = this.selected
      const same =
        !this.popDraft &&
        cur?.kind === kind &&
        (kind === 'hub' || (cur.i === i && samePath(cur.path, path)))
      if (same) {
        this.closePop()
        return
      }
      this.popDraft = null
      this.selected = { kind, i, path: kind === 'point' ? path : null }
      this.syncSelectionClasses()
      this.renderPop()
    }

    syncSelectionClasses() {
      const key = this.selectedKey()
      const svg = this.querySelector('svg.cx-svg')
      if (!svg) return
      svg.querySelectorAll('.cx-node').forEach(el => {
        let match = false
        if (key === 'hub' && el.dataset.pp === 'hub') match = true
        else if (el.dataset.pp === 'core' && key === 'core:' + el.dataset.i) match = true
        else if (el.dataset.pp === 'point' && key === 'point:' + el.dataset.i + ':' + el.dataset.path) match = true
        el.classList.toggle('sel', match)
        if (el.hasAttribute('aria-pressed')) el.setAttribute('aria-pressed', String(match))
      })
    }

    itemAnchor(target) {
      if (!this.map || !target) return null
      if (target.kind === 'hub' || target.kind === 'hub-edit') return this.map.hubPos
      if (target.kind === 'core') {
        const card = this.map.cards.find(c => (c.kind === 'core' || c.kind === 'add-core') && c.ci === target.i)
        if (card) return { x: card.x + card.w / 2, y: card.y + card.h / 2, r: card.w / 2 + 6 }
        const last = this.map.cards.filter(c => c.kind === 'core' || c.kind === 'add-core').at(-1)
        if (last) return { x: last.x + last.w / 2, y: last.y + last.h / 2, r: last.w / 2 + 6 }
      }
      if (target.kind === 'point') {
        const pStr = pathAttr(target.path)
        const card =
          this.map.cards.find(c => (c.kind === 'point' || c.kind === 'add-point') && c.ci === target.i && pathAttr(c.path) === pStr) ||
          this.map.cards.find(c => c.kind === 'core' && c.ci === target.i)
        if (card) return { x: card.x + card.w / 2, y: card.y + card.h / 2, r: card.w / 2 + 6 }
      }
      return this.map.hubPos
    }

    placePop() {
      const pop = this.querySelector('.cx-pop')
      const stage = this.querySelector('.cx-stage')
      if (!pop || !stage || !pop.classList.contains('on')) return
      const target = this.popDraft || this.selected
      const pos = this.itemAnchor(target)
      if (!pos) return
      const W = stage.clientWidth || stage.getBoundingClientRect?.().width || 960
      const H = stage.clientHeight || stage.getBoundingClientRect?.().height || 620
      const sx = this.cam.tx + pos.x * this.cam.k
      const sy = this.cam.ty + pos.y * this.cam.k
      const rad = (pos.r || 90) * this.cam.k + 12
      const pw = pop.offsetWidth || 310
      const ph = pop.offsetHeight || 260
      const preferLeft = sx - rad - pw > 12 && (sx + rad + pw > W - 12 || W - sx < sx)
      let x = preferLeft ? sx - rad - pw : sx + rad
      if (x < 12 || x + pw > W - 12) x = clamp(sx - pw / 2, 12, Math.max(12, W - pw - 12))
      const topMin = this.edit ? 62 : 12
      const y = clamp(sy - ph / 2, topMin, Math.max(topMin, H - ph - 12))
      pop.style.left = f1(x) + 'px'
      pop.style.top = f1(y) + 'px'
    }

    closePop() {
      this.selected = null
      this.popDraft = null
      const pop = this.querySelector('.cx-pop')
      if (pop) {
        pop.classList.remove('on')
        pop.innerHTML = ''
      }
      this.syncSelectionClasses()
    }

    popTag(label, col) {
      const dark = this.isDark()
      const TH = dark ? fish.THS.dark : fish.THS.light
      const bg = fish.blend(col, TH.base, 0.88)
      const fg = fish.blend(col, TH.ink0, 0.2)
      return `<span class="tg" style="background:${bg};color:${fg}"><svg width="8" height="8" aria-hidden="true"><circle cx="4" cy="4" r="4" fill="${col}"/></svg>${esc(label)}</span>`
    }

    renderPop() {
      const pop = this.querySelector('.cx-pop')
      if (!pop) return
      const closeBtn = `<button type="button" class="x" data-pp="close-pop" aria-label="关闭">${ICONS.closeSm}</button>`

      if (this.popDraft) {
        const d = this.popDraft
        if (d.kind === 'hub') {
          const defaultTitle = (this.input.major.replace(/专业$/, '') || '本') + '专业'
          const hubTitle = this.graphMeta?.hubTitle || defaultTitle
          const hubSubtitle = this.graphMeta?.hubSubtitle ?? '要解决的关键问题'
          const hubSummary = this.graphMeta?.hubSummary || ''
          pop.innerHTML =
            `<div class="hd">${this.popTag('编辑鱼头核心节点', fish.PALETTE[0])}${closeBtn}</div>` +
            `<label>主标题</label><input type="text" maxlength="40" name="hubTitle" value="${esc(hubTitle)}" placeholder="默认：${esc(defaultTitle)}">` +
            `<label>副标题 <em>留空则隐藏</em></label><input type="text" maxlength="40" name="hubSubtitle" value="${esc(hubSubtitle)}" placeholder="默认：要解决的关键问题">` +
            `<label>统计说明 <em>留空自动统计</em></label><input type="text" maxlength="60" name="hubSummary" value="${esc(hubSummary)}" placeholder="留空时自动统计一级与二级问题数">` +
            `<div class="warn" hidden></div>` +
            `<div class="ft"><button type="button" data-pp="reset-hub">恢复默认</button><span class="sp"></span><button type="button" data-pp="close-pop">取消</button><button type="button" class="ok" data-pp="save-hub">保存</button></div>`
          pop.classList.add('on')
          this.placePop()
          const inp = pop.querySelector('input[name="hubTitle"]')
          inp?.focus?.({ preventScroll: true })
          return
        }

        const isPoint = d.path != null
        const ci = Number.isInteger(d.i) ? d.i : this.items.length
        const col = fish.PALETTE[Math.max(0, ci) % fish.PALETTE.length]
        const depth = isPoint ? d.path.length + 1 : 1
        const rank = (levels[depth - 1] || '下级') + '问题'
        const num = isPoint ? `${ci + 1}.${d.path.map(n => n + 1).join('.')}` : `Q${ci + 1}`
        const core = this.items[ci]
        const existing = d.add ? null : isPoint ? this.nodeAt(ci, d.path) : core
        const dimVal = d.add ? d.defaultDim || '产业发展' : existing?.dimension || ''
        const canAddSub = !d.add && existing && depth < maxDepth
        const nextRank = (levels[depth] || '下级') + '问题'
        const subCount = existing?.points?.length || 0

        const crumbs = () => {
          if (!isPoint || !core) return ''
          const links = [`<a data-pp="jump-core" data-i="${ci}">${esc(core.name)}</a>`]
          for (let k = 1; k < d.path.length; k++) {
            const subPath = d.path.slice(0, k)
            const pNode = this.nodeAt(ci, subPath)
            if (pNode) links.push(`<i>›</i><a data-pp="jump-point" data-i="${ci}" data-path="${pathAttr(subPath)}">${esc(pNode.name)}</a>`)
          }
          return `<div class="up crumb">${links.join('')}</div>`
        }

        pop.innerHTML =
          `<div class="hd">${this.popTag(`${d.add ? '添加' : '编辑'}${rank} ${num}`, col)}${closeBtn}</div>` +
          `<label>问题名称</label><input type="text" maxlength="160" name="name" value="${esc(existing?.name || '')}" placeholder="输入${rank}名称">` +
          (!isPoint
            ? `<label>问题维度 <em>产业发展、岗位动态属于产业问题</em></label>` +
              `<input type="text" maxlength="${model.maxDimensionLen || 30}" name="dimension" value="${esc(dimVal)}" placeholder="如：产业发展、岗位动态或自定义维度">` +
              `<div class="pp-dim-presets">${presetDims.map(dim => `<button type="button" data-pp="pick-dim" data-dim="${esc(dim)}" class="${dim === dimVal ? 'on' : ''}">${esc(dim)}</button>`).join('')}</div>`
            : '') +
          `<label>问题描述</label><textarea maxlength="3000" name="description" placeholder="这个问题的背景和具体表现">${esc(existing?.description || '')}</textarea>` +
          `<label>答案描述</label><textarea maxlength="3000" name="answer" placeholder="专业怎样解决这个问题：通过哪些课程、实践或培养举措">${esc(existing?.answer || '')}</textarea>` +
          (isPoint ? crumbs() : '') +
          (canAddSub ? `<div class="up">包含 ${subCount} 个${nextRank} · <a data-pp="pop-add-sub">+ 添加${nextRank}</a></div>` : '') +
          `<div class="warn" hidden></div>` +
          `<div class="ft">${d.add ? '' : '<button type="button" class="del" data-pp="delete">删除</button>'}<span class="sp"></span><button type="button" data-pp="close-pop">取消</button><button type="button" class="ok" data-pp="save">保存</button></div>`

        pop.classList.add('on')
        this.placePop()
        const inp = pop.querySelector('input[name="name"]')
        if (inp) {
          setTimeout(() => {
            inp.focus?.({ preventScroll: true })
            if (d.add) inp.select?.()
          }, 20)
        }
        return
      }

      const s = this.selected
      if (!s) {
        pop.classList.remove('on')
        return
      }

      if (s.kind === 'hub') {
        const count = this.items.reduce((n, c) => n + c.points.length, 0)
        const defaultTitle = (this.input.major.replace(/专业$/, '') || '本') + '专业'
        const hubTitle = this.graphMeta?.hubTitle || defaultTitle
        const hubSubtitle = this.graphMeta?.hubSubtitle ?? '要解决的关键问题'
        const hubSummary = this.graphMeta?.hubSummary || `${this.items.length} 个一级问题 · ${count} 个二级问题`
        pop.innerHTML =
          `<div class="hd">${this.popTag('问题图谱', fish.PALETTE[0])}${closeBtn}</div>` +
          `<h4>${esc(hubTitle)}${hubSubtitle ? ' · ' + esc(hubSubtitle) : ''}</h4>` +
          `<p>${esc(hubSummary)}。</p>` +
          `<div class="up">问题鱼骨图：鱼头是专业要解决的关键问题，每根大骨是一个一级问题，挂在上面的卡片是二级问题。</div>` +
          (this.readOnly ? '' : `<div class="ft"><span class="sp"></span><button type="button" class="lk" data-pp="edit-hub-detail">编辑</button></div>`)
        pop.classList.add('on')
        this.placePop()
        return
      }

      const core = this.items[s.i]
      const isPoint = s.kind === 'point'
      const node = isPoint ? this.nodeAt(s.i, s.path) : core
      if (!core || !node) return this.closePop()

      const col = fish.PALETTE[s.i % fish.PALETTE.length]
      const depth = isPoint ? s.path.length + 1 : 1
      const rank = (levels[depth - 1] || '下级') + '问题'
      const num = isPoint ? `${s.i + 1}.${s.path.map(n => n + 1).join('.')}` : `Q${s.i + 1}`
      const tagLabel = `${rank} ${num}${!isPoint && core.dimension ? ' · ' + core.dimension : ''}`

      const crumbs = () => {
        if (!isPoint) return ''
        const links = [`<a data-pp="jump-core" data-i="${s.i}">${esc(core.name)}</a>`]
        for (let k = 1; k < s.path.length; k++) {
          const subPath = s.path.slice(0, k)
          const pNode = this.nodeAt(s.i, subPath)
          if (pNode) links.push(`<i>›</i><a data-pp="jump-point" data-i="${s.i}" data-path="${pathAttr(subPath)}">${esc(pNode.name)}</a>`)
        }
        return `<div class="up crumb">${links.join('')}</div>`
      }

      const subList = node.points || []
      const childRank = (levels[depth] || '下级') + '问题'
      const childrenBlock = subList.length
        ? `<div class="pts"><b>包含 ${subList.length} 个${childRank}</b><div>` +
          subList
            .map((p, idx) => {
              const nextPath = isPoint ? [...s.path, idx] : [idx]
              return `<button type="button" data-pp="jump-point" data-i="${s.i}" data-path="${pathAttr(nextPath)}" title="${esc(p.name)}">${esc(p.name)}</button>`
            })
            .join('') +
          `</div></div>`
        : ''

      const leftAction =
        !isPoint && this.branchZoom !== s.i
          ? `<button type="button" class="lk" data-pp="zoom-branch" data-i="${s.i}">放大这一支</button>`
          : isPoint && subList.length
            ? `<button type="button" class="lk" data-pp="toggle" data-i="${s.i}" data-path="${pathAttr(s.path)}">${this.expanded.has(pathKey(s.i, s.path)) ? '收起下级' : '展开下级'}</button>`
            : ''

      pop.innerHTML =
        `<div class="hd">${this.popTag(tagLabel, col)}${closeBtn}</div>` +
        `<h4>${esc(node.name)}</h4>` +
        crumbs() +
        `<div class="sec"><b>问题描述</b><p class="${node.description ? '' : 'empty'}">${node.description ? esc(node.description) : '暂无问题描述'}</p></div>` +
        `<div class="sec ans"><b>答案描述</b><p class="${node.answer ? '' : 'empty'}">${node.answer ? esc(node.answer) : '暂无答案描述'}</p></div>` +
        childrenBlock +
        (leftAction || !this.readOnly
          ? `<div class="ft">${leftAction}<span class="sp"></span>${this.readOnly ? '' : '<button type="button" class="lk" data-pp="edit-detail">编辑</button>'}</div>`
          : '')

      pop.classList.add('on')
      this.placePop()
    }

    setMode(nextEdit) {
      if (this.readOnly || this.edit === nextEdit) return
      this.edit = nextEdit
      this.selected = null
      this.popDraft = null
      this.fitted = true
      this.notice = ''
      this.render()
    }

    openEditorPop(i, path, add, defaultDim) {
      const isPoint = path != null
      if (!isPoint && add && this.items.length >= model.limit) {
        this.toast(`每张图谱最多设置 ${model.limit} 个一级问题`)
        return
      }
      if (!this.edit) {
        this.edit = true
        this.fitted = true
        this.render()
      }
      const ci = isPoint ? i : add ? this.items.length : i
      this.selected = null
      this.popDraft = { kind: isPoint ? 'point' : 'core', i: ci, path, add: Boolean(add), defaultDim }
      this.draft = this.popDraft
      this.syncSelectionClasses()
      this.renderPop()
    }

    openHubEditorPop() {
      if (!this.edit) {
        this.edit = true
        this.fitted = true
        this.render()
      }
      this.selected = null
      this.popDraft = { kind: 'hub' }
      this.draft = this.popDraft
      this.syncSelectionClasses()
      this.renderPop()
    }

    // Backwards-compatible modal/popover editor methods (also exercised by unit tests)
    editor(i, path, add, defaultDim) {
      const isPoint = path != null
      if (!isPoint && add && this.items.length >= model.limit) {
        throw new Error('每张图谱最多设置 ' + model.limit + ' 个一级问题。')
      }
      if (this.querySelector('.cx-pop')) {
        this.openEditorPop(i, path, add, defaultDim)
        return
      }
      const core = this.items[i]
      const depth = isPoint ? path.length + 1 : 1
      const parent = isPoint ? this.nodeAt(i, path.slice(0, -1)) : null
      const item = add ? (defaultDim ? { dimension: defaultDim } : {}) : isPoint ? this.nodeAt(i, path) : core
      const rank = levels[depth - 1] + '问题'
      const dimMax = model.maxDimensionLen || 30
      const field = (name, title, value, lim, rows, placeholder = '') =>
        '<label>' +
        title +
        (rows
          ? '<textarea rows="' + rows + '" maxlength="' + lim + '" name="' + name + '"' + (placeholder ? ' placeholder="' + esc(placeholder) + '"' : '') + '>' + esc(value) + '</textarea>'
          : '<input type="text" maxlength="' + lim + '" name="' + name + '" value="' + esc(value) + '"' + (placeholder ? ' placeholder="' + esc(placeholder) + '"' : '') + ' required>') +
        '</label>'
      const d = this.dialog(
        (add ? '添加' : '编辑') + rank,
        (isPoint && parent ? '<p class="pp-sub-hint">所属' + levels[depth - 2] + '问题 · ' + esc(parent.name) + '</p>' : '') +
          field('name', '问题名称', item?.name || '', 160) +
          (isPoint ? '' : field('dimension', '问题维度', item?.dimension || '', dimMax, 0, '如：产业发展、岗位动态、技术演进或自定义维度')) +
          field('description', '问题描述', item?.description || '', 3000, 3) +
          field('answer', '答案描述', item?.answer || '', 3000, 3),
        (add ? '' : button('delete', '删除问题', 'class="btn-sec danger"')) + button('cancel', '取消', secondary) + button('save', '保存', primary),
      )
      this.draft = { i, path, add }
      d.querySelector?.('[name=name]')?.focus?.()
    }

    originEditor() {
      const originTitle = this.graphMeta?.originTitle || '现实需求'
      const originSubtitle = this.graphMeta?.originSubtitle ?? '产业 · 社会'
      const d = this.dialog(
        '编辑起点节点',
        '<label>起点标题<input type="text" maxlength="24" name="originTitle" value="' + esc(originTitle) + '" placeholder="默认：现实需求" required></label>' +
          '<label>起点副标题<input type="text" maxlength="36" name="originSubtitle" value="' + esc(originSubtitle) + '" placeholder="默认：产业 · 社会（留空则隐藏）"></label>',
        button('reset-origin', '恢复默认', secondary) + button('cancel', '取消', secondary) + button('save-origin', '保存', primary),
      )
      this.draft = { kind: 'origin' }
      d.querySelector?.('[name=originTitle]')?.focus?.()
    }

    hubEditor() {
      if (this.querySelector('.cx-pop')) {
        this.openHubEditorPop()
        return
      }
      const defaultTitle = this.input.major.replace(/专业$/, '') + '专业'
      const hubTitle = this.graphMeta?.hubTitle || defaultTitle
      const hubSubtitle = this.graphMeta?.hubSubtitle ?? '要解决的关键问题'
      const hubSummary = this.graphMeta?.hubSummary || ''
      const d = this.dialog(
        '编辑核心节点',
        '<label>主标题<input type="text" maxlength="40" name="hubTitle" value="' + esc(hubTitle) + '" placeholder="默认：' + esc(defaultTitle) + '" required></label>' +
          '<label>副标题<input type="text" maxlength="40" name="hubSubtitle" value="' + esc(hubSubtitle) + '" placeholder="默认：要解决的关键问题（留空则隐藏）"></label>' +
          '<label>统计说明<input type="text" maxlength="60" name="hubSummary" value="' + esc(hubSummary) + '" placeholder="留空时自动统计一级与二级问题数量"></label>',
        button('reset-hub', '恢复默认', secondary) + button('cancel', '取消', secondary) + button('save-hub', '保存', primary),
      )
      this.draft = { kind: 'hub' }
      d.querySelector?.('[name=hubTitle]')?.focus?.()
    }

    readField(name) {
      const popInput = this.querySelector(`.cx-pop.on [name="${name}"]`)
      if (popInput) return popInput.value.trim()
      return this.querySelector(`dialog [name="${name}"]`)?.value?.trim() || ''
    }

    showPopError(msg) {
      const warn = this.querySelector('.cx-pop.on .warn')
      if (warn) {
        warn.hidden = !msg
        warn.textContent = msg || ''
        return true
      }
      this.message(msg)
      return false
    }

    saveMeta(kind, reset = false) {
      const nextMeta = { ...(this.graphMeta || {}) }
      if (kind === 'origin') {
        if (reset) {
          delete nextMeta.originTitle
          delete nextMeta.originSubtitle
        } else {
          const title = this.readField('originTitle')
          const subtitle = this.readField('originSubtitle')
          if (!title) throw new Error('请填写起点标题。')
          if (title === '现实需求') delete nextMeta.originTitle
          else nextMeta.originTitle = title
          if (subtitle === '产业 · 社会') delete nextMeta.originSubtitle
          else nextMeta.originSubtitle = subtitle
        }
      } else if (kind === 'hub') {
        if (reset) {
          delete nextMeta.hubTitle
          delete nextMeta.hubSubtitle
          delete nextMeta.hubSummary
        } else {
          const defaultTitle = this.input.major.replace(/专业$/, '') + '专业'
          const title = this.readField('hubTitle')
          const subtitle = this.readField('hubSubtitle')
          const summary = this.readField('hubSummary')
          if (!title) throw new Error('请填写主标题。')
          if (title === defaultTitle) delete nextMeta.hubTitle
          else nextMeta.hubTitle = title
          if (subtitle === '要解决的关键问题') delete nextMeta.hubSubtitle
          else nextMeta.hubSubtitle = subtitle
          if (!summary) delete nextMeta.hubSummary
          else nextMeta.hubSummary = summary
        }
      }
      this.persist(this.items, this.basis, true, nextMeta)
      this.close()
      this.closePop()
      this.edit = true
      this.fitted = true
      this.notice = '已保存'
      this.render('.cx-editbar [data-pp=view]')
    }

    save(remove = false) {
      const activeDraft = this.popDraft || this.draft
      if (!activeDraft) return
      const { i, path, add } = activeDraft
      const items = structuredClone(this.items)
      const point = path != null
      let list = items
      let index = i
      if (point) {
        let parent = items[i]
        for (const k of path.slice(0, -1)) parent = parent.points[k]
        parent.points ||= []
        list = parent.points
        index = path.at(-1)
      }
      if (remove) {
        list.splice(index, 1)
        for (const k of [...this.expanded]) {
          if (k.startsWith(i + '/')) this.expanded.delete(k)
        }
      } else {
        const old = add ? null : list[index]
        const item = {
          name: this.readField('name'),
          description: this.readField('description'),
          answer: this.readField('answer'),
          source: old?.source || '教师编制',
        }
        if (!point) {
          item.dimension = this.readField('dimension')
          item.points = old?.points || []
        } else if (old?.points?.length) {
          item.points = old.points
        }
        if (
          old &&
          item.source === old.source &&
          !item.source.startsWith('教师修订') &&
          ['name', 'dimension', 'description', 'answer'].some(k => item[k] !== old[k])
        ) {
          item.source = ('教师修订 · 原依据 ' + item.source).slice(0, 1000)
        }
        if (add) list.push(item)
        else list[index] = item
      }
      this.persist(items)
      this.close()
      this.closePop()
      this.edit = true
      this.fitted = true
      if (!remove && add && point) this.reveal(i, path)
      this.notice = remove ? '已删除，可点「撤销」恢复' : '已保存'
      this.render('.cx-editbar [data-pp=view]')
    }

    close() {
      this.job?.abort()
      this.job = null
      this.draft = null
      const d = this.querySelector('dialog')
      d?.close?.()
      d?.remove?.()
    }

    dialog(title, body, actions, subtitle = '', footNote = '', iconHtml = ICONS.aiDlg) {
      this.close()
      const d = document.createElement('dialog')
      d.className = 'pp-dialog'
      d.setAttribute('aria-label', title)
      d.innerHTML =
        `<header class="dh"><span class="dico">${iconHtml}</span>` +
        `<div class="dh-titles"><h3>${esc(title)}</h3>${subtitle ? `<p class="pp-dialog-sub">${esc(subtitle)}</p>` : ''}</div>` +
        `<button type="button" class="x" data-pp="cancel" aria-label="关闭窗口">${ICONS.close}</button></header>` +
        `<section class="pp-body db">${body}</section>` +
        `<footer class="df"><span class="pp-foot-note note">${esc(footNote)}</span><p role="alert"></p><div class="df-actions">${actions}</div></footer>`
      this.append(d)
      d.addEventListener('cancel', e => {
        e.preventDefault()
        this.close()
      })
      d.showModal()
      return d
    }

    message(value) {
      const node = this.querySelector('.pp-dialog [role="alert"]') || this.querySelector('.pp-status')
      if (node) node.textContent = value
      const note = this.querySelector('.pp-dialog .pp-foot-note')
      if (note && this.querySelector('.pp-dialog')) note.hidden = Boolean(value)
    }

    sourceList() {
      const ctx = this.input
      const names = (ctx.courses || []).map(c => c.name || c)
      return [
        { id: 'skills', name: '产业调研与岗位能力资料', desc: `${(ctx.skills || []).length || 12} 项岗位能力与产业环节要求`, text: (ctx.skills || []).join('、') },
        { id: 'courses', name: '课程体系', desc: `${names.length} 门专业课程，用于撰写问题回应与答案描述`, text: names.join('、') },
        { id: 'plan', name: ctx.plan?.name || '培养方案', desc: `${ctx.major || '本专业'}人才培养目标与毕业要求`, text: ctx.plan?.text },
      ].filter(s => s.text)
    }

    author(kind) {
      const ai = kind === 'ai'
      const local = location.protocol === 'file:'
      if (ai) {
        const hasGraph = this.items.length > 0
        const modeSection = hasGraph
          ? `<section class="fs gai-mode-section"><h4>生成方式</h4>` +
            `<div class="gai-modes" role="radiogroup" aria-label="生成方式">` +
            `<button type="button" role="radio" class="gai-mode-card" data-pp="ai-mode" data-mode="incremental" aria-checked="true">` +
            `<span class="gai-mode-top"><span class="gai-radio-dot" aria-hidden="true"></span><strong>基于当前图谱修改</strong><span class="gai-badge is-recommend">推荐</span></span>` +
            `<small>保留现有一级与多级问题，结合新资料或要求做局部增补、优化与归并</small>` +
            `</button>` +
            `<button type="button" role="radio" class="gai-mode-card is-overwrite" data-pp="ai-mode" data-mode="overwrite" aria-checked="false">` +
            `<span class="gai-mode-top"><span class="gai-radio-dot" aria-hidden="true"></span><strong>全新覆盖生成</strong><span class="gai-badge is-overwrite">覆盖</span></span>` +
            `<small>忽略当前图谱数据，按专业资料与上传附件从零重新构建完整图谱</small>` +
            `</button></div></section>` +
            `<section class="fs gai-scope-section"><h4>修改范围约束</h4>` +
            `<div class="gai-scopes" role="radiogroup" aria-label="修改范围约束">` +
            `<label class="gai-scope-option" data-checked="true"><input type="radio" name="pp-ai-scope" value="append" checked><span>仅增补与补全层级（不删改现有节点）</span></label>` +
            `<label class="gai-scope-option" data-checked="false"><input type="radio" name="pp-ai-scope" value="adjust"><span>允许调整 / 合并已有节点</span></label>` +
            `</div></section>`
          : ''
        const body =
          modeSection +
          `<section class="fs pp-ai-field"><h4 class="pp-ai-label">上传附件 <em>可选 · 产业调研报告、培养方案、课程大纲、岗位说明等</em></h4>` +
          `<label class="drop pp-dropzone">${ICONS.upload}` +
          `<strong>产业调研报告/培养方案/岗位资料等</strong>` +
          `<i>拖拽文件到这里，或 <u>点击上传</u>（支持 PDF、Word、Excel、PPT、TXT、MD，单个不超过 10MB）</i>` +
          `<input type="file" name="materials" multiple accept=".pdf,.doc,.docx,.ppt,.pptx,.xlsx,.xls,.txt,.md"></label>` +
          `<div class="files pp-file-list" aria-live="polite"></div></section>` +
          `<section class="fs pp-ai-field"><h4 class="pp-ai-label gai-req-head">补充要求 <em>可选 · 告诉 AI 你希望怎么组织</em></h4>` +
          `<textarea name="focus" rows="3" maxlength="3000" placeholder="例如：围绕本专业面向的核心产业，梳理企业最关注的 5–8 个关键问题；问题描述写清楚表现和原因，答案描述说明专业通过哪些课程和实践来解决。"></textarea></section>`

        const footNote = hasGraph ? '基于当前图谱增量生成，生成后可预览变更再应用' : '将基于专业资料生成一级问题与二级问题'
        const actionBtn = hasGraph
          ? button('ai-submit', '开始优化', primary)
          : local
            ? this.original.length
              ? button('local', '开始生成', primary)
              : button('import', '模板导入', primary)
            : button('generate', '开始生成', primary)

        const d = this.dialog(
          hasGraph ? 'AI智能生成' : 'AI智能创建',
          body,
          button('cancel', '取消', secondary) + actionBtn,
          hasGraph ? '在现有图谱基础上按需增补或优化，保留已沉淀结构' : '基于平台已有的专业数据和上传的教学资料，生成一级问题与二级问题',
          footNote,
          ICONS.aiDlg,
        )
        d.classList.add('pp-ai-dialog')
        if (hasGraph) {
          d.classList.add('gai-dialog')
          d.querySelector?.('.df')?.insertAdjacentHTML?.(
            'beforebegin',
            `<section class="gai-progress" aria-label="图谱生成进度" hidden>` +
              `<div class="gai-progress-main"><div class="gai-orb" aria-hidden="true">${ICONS.aiLg}</div>` +
              `<ol class="gai-steps"></ol><p class="gai-progress-detail" role="status"></p></div></section>` +
              `<section class="gai-overwrite-confirm" aria-label="确认覆盖当前图谱" hidden></section>` +
              `<section class="gai-diff" aria-label="增量修改预览确认" hidden></section>`,
          )
        }
        this.draft = {
          kind,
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
        const drop = d.querySelector('.pp-dropzone')
        if (drop) {
          drop.addEventListener?.('dragover', e => {
            e.preventDefault()
            drop.classList.add('over', 'pp-dropzone-drag')
          })
          drop.addEventListener?.('dragleave', e => {
            if (!drop.contains?.(e.relatedTarget)) drop.classList.remove('over', 'pp-dropzone-drag')
          })
          drop.addEventListener?.('drop', e => {
            e.preventDefault()
            drop.classList.remove('over', 'pp-dropzone-drag')
            if (e.dataTransfer?.files?.length) this.addMaterials(e.dataTransfer.files)
          })
        }
        if (hasGraph) this.updateAiDialog()
        return
      }

      const has = this.items.length > 0
      const body =
        `<section class="step"><span class="n">1</span><div class="sc">` +
        `<h4>下载模板并填写</h4>` +
        `<div class="tpl"><span class="xls">XLSX</span>` +
        `<div><b>专业问题图谱导入模板.xlsx</b><i>含「问题关系」「问题信息」2 张工作表（维护问题层级关系、一级问题维度与问题描述/答案，一级问题最多 ${model.limit} 个）</i></div>` +
        `<button type="button" class="btn-sec sm" data-pp="template">下载模板</button></div>` +
        (has ? `<p class="alt">已经有图谱？<button type="button" class="pp-reuse-link" data-pp="export">下载当前图谱数据</button>，在它的基础上修改后再导入，格式与模板相同。</p>` : '') +
        `</div></section>` +
        `<section class="step"><span class="n">2</span><div class="sc">` +
        `<h4>上传填写好的文件</h4>` +
        `<label class="drop pp-imp-drop">${ICONS.upload}` +
        `<b>拖拽 Excel 文件到这里，或 <u>点击上传</u></b>` +
        `<i>仅支持 .xlsx / .xls，不超过 4MB</i>` +
        `<input type="file" name="workbook" hidden accept=".xlsx,.xls"></label>` +
        `<div class="fileok" data-pp-imp-file hidden><span class="xls">XLSX</span><div><b data-pp-imp-name></b><i data-pp-imp-info></i></div>` +
        `<button type="button" class="btn-sec sm" data-pp="reselect-workbook">重新选择</button></div>` +
        `</div></section>` +
        `<section class="step"><span class="n">3</span><div class="sc">` +
        `<h4>${has ? '选择导入方式与预览' : '导入预览'}</h4>` +
        (has
          ? `<div class="cxmodes">` +
            `<label class="opt"><input type="radio" name="applymode" value="update" checked><div><b>补充与更新</b><i>按名称匹配：已有的更新维度、描述与答案，新的追加进图谱，不删除现有内容。</i></div></label>` +
            `<label class="opt"><input type="radio" name="applymode" value="replace"><div><b>覆盖</b><i>清空当前图谱，完全按文件内容重建。</i></div></label>` +
            `</div>`
          : '') +
        `<div class="pp-preview" aria-live="polite"></div>` +
        `</div></section>`

      const d = this.dialog(
        '模板导入',
        body,
        button('cancel', '取消', secondary) + button('apply', '确认导入', primary + ' disabled'),
        '用 Excel 模板批量创建或更新一至五级专业问题',
        '先上传填写好的 Excel 文件',
        ICONS.impDlg,
      )
      this.draft = { kind }
      const impDrop = d.querySelector('.pp-imp-drop')
      if (impDrop) {
        impDrop.addEventListener?.('dragover', e => {
          e.preventDefault()
          impDrop.classList.add('over')
        })
        impDrop.addEventListener?.('dragleave', e => {
          if (!impDrop.contains?.(e.relatedTarget)) impDrop.classList.remove('over')
        })
        impDrop.addEventListener?.('drop', e => {
          e.preventDefault()
          impDrop.classList.remove('over')
          const file = e.dataTransfer?.files?.[0]
          if (file) void this.readWorkbook(file)
        })
      }
    }

    addMaterials(fileList) {
      if (this.draft?.kind !== 'ai') return
      const incoming = Array.from(fileList || [])
      if (!incoming.length) return
      const next = [...(this.draft.files || [])]
      for (const file of incoming) {
        if (file.size > 10 * 1024 * 1024) {
          this.message(file.name + ' 超过 10 MB。')
          continue
        }
        if (next.some(item => item.name === file.name && item.size === file.size)) continue
        if (next.length >= 5) {
          this.message('最多添加 5 份参考资料。')
          break
        }
        next.push(file)
      }
      this.draft.files = next
      if (next.length <= 5 && !incoming.some(file => file.size > 10 * 1024 * 1024)) this.message('')
      this.renderMaterialList()
    }

    renderMaterialList() {
      if (this.draft?.kind !== 'ai') return
      const files = this.draft.files || []
      const listEl = this.querySelector('.pp-file-list')
      const titleEl = this.querySelector('.pp-dropzone strong')
      if (titleEl) {
        titleEl.textContent = files.length ? '已添加 ' + files.length + ' 份资料，可继续添加' : '产业调研报告/培养方案/岗位资料等'
      }
      if (!listEl) return
      const formatSize = bytes =>
        bytes < 1024
          ? bytes + ' B'
          : bytes < 1024 * 1024
            ? (bytes / 1024).toFixed(1).replace(/\.0$/, '') + ' KB'
            : (bytes / 1024 / 1024).toFixed(1).replace(/\.0$/, '') + ' MB'
      listEl.innerHTML = files
        .map((file, idx) => {
          const ext = (file.name.split('.').pop() || 'FILE').toLowerCase()
          return (
            `<div class="pp-file-item">` +
            `<span class="ft" style="background:${TYPE_COLOR[ext] || '#8590ab'}">${esc(ext.toUpperCase().slice(0, 4))}</span>` +
            `<span class="fn pp-file-name" title="${esc(file.name)}">${esc(file.name)}</span>` +
            `<small class="fz pp-file-size">${formatSize(file.size)}</small>` +
            `<button type="button" class="pp-file-remove" data-pp="remove-material" data-index="${idx}" aria-label="移除 ${esc(file.name)}">✕</button>` +
            `</div>`
          )
        })
        .join('')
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
          if (root.AbilityDimensionModel?.readMaterials) {
            const parsed = await root.AbilityDimensionModel.readMaterials([file])
            if (parsed?.length) { out.push(...parsed); continue }
          }
        } catch {}
        out.push({ name: file.name, text: '' })
      }
      return out
    }

    countAllProblems(items = this.items) {
      let total = 0
      const walk = list => (list || []).forEach(n => { total++; walk(n.points) })
      for (const c of items || []) walk(c.points)
      return total
    }

    renderOverwriteConfirm() {
      const container = this.querySelector?.('.gai-overwrite-confirm')
      if (!container || !this.draft) return
      const subCount = this.countAllProblems(this.items)
      container.innerHTML =
        `<div class="gai-confirm-card">` +
        `<div class="gai-confirm-banner"><span class="gai-confirm-badge">高风险覆盖提示</span>` +
        `<strong>即将全量替换「${esc(this.input?.major || '当前专业')}」当前专业问题图谱</strong></div>` +
        `<div class="gai-confirm-stats"><span><b>${this.items.length}</b> 个一级问题</span><span><b>${subCount}</b> 个下级问题</span></div>` +
        `<p>选择「全新覆盖生成」将忽略当前图谱结构与已有手工修改，根据专业资料与本次上传附件从零重新构建完整图谱。</p>` +
        `<p class="gai-confirm-tip">如果仅需补充新问题或局部归并优化，建议点击「返回修改」并选用「基于当前图谱修改」。</p>` +
        `</div>`
    }

    renderIncrementalDiff() {
      const container = this.querySelector?.('.gai-diff')
      const diff = this.draft?.diff
      if (!container || !diff) return
      const selected = this.draft.selectedDiffIds
      const items = diff.items || []
      const addItems = items.filter(i => i.type === 'add-point')
      const optItems = items.filter(i => i.type === 'optimize-node')
      const totalSelected = items.filter(i => selected.has(i.id)).length
      const allChecked = items.length > 0 && totalSelected === items.length
      const groups = [
        { type: 'add-point', title: '新增专业子问题', badge: '+', tone: 'add', items: addItems },
        { type: 'optimize-node', title: '问题优化与合并', badge: '~', tone: 'opt', items: optItems },
      ].filter(g => g.items.length > 0)

      const renderItem = item => {
        const checked = selected.has(item.id)
        if (item.type === 'add-point') {
          return (
            `<label class="gai-diff-item" data-selected="${checked}">` +
            `<input type="checkbox" data-pp-diff-item="${esc(item.id)}" ${checked ? 'checked' : ''}>` +
            `<div class="gai-diff-item-body">` +
            `<div class="gai-diff-item-top"><span class="gai-diff-tag is-add">+ 新增</span><strong>${esc(item.pointName)}</strong>` +
            `${item.dimension ? `<span class="gai-diff-domain">${esc(item.dimension)}</span>` : ''}</div>` +
            `<div class="gai-diff-item-meta">归属一级问题：${esc(item.coreName)}${item.sourceLabel ? ` · 来源：${esc(item.sourceLabel)}` : ''}</div>` +
            `${item.description ? `<p class="gai-diff-item-desc">${esc(item.description)}</p>` : ''}` +
            `</div></label>`
          )
        }
        const beforeText = item.kind === 'merge' ? (item.beforeNames || []).join(' + ') : item.beforeName
        return (
          `<label class="gai-diff-item" data-selected="${checked}">` +
          `<input type="checkbox" data-pp-diff-item="${esc(item.id)}" ${checked ? 'checked' : ''}>` +
          `<div class="gai-diff-item-body">` +
          `<div class="gai-diff-item-top"><span class="gai-diff-tag is-opt">${item.kind === 'merge' ? '~ 合并' : '~ 优化'}</span>` +
          `${item.dimension ? `<span class="gai-diff-domain">${esc(item.dimension)}</span>` : ''}</div>` +
          `<div class="gai-diff-compare"><span class="gai-diff-before">${esc(beforeText)}</span><span class="gai-diff-arrow" aria-hidden="true">→</span><span class="gai-diff-after">${esc(item.afterName)}</span></div>` +
          `<div class="gai-diff-item-meta">所属一级问题：${esc(item.coreName)}</div>` +
          `${item.reason ? `<p class="gai-diff-item-desc">${esc(item.reason)}</p>` : ''}` +
          `</div></label>`
        )
      }

      container.innerHTML =
        `<div class="gai-diff-summary"><div class="gai-diff-stats">` +
        `<span class="gai-diff-pill is-add">+${addItems.length} 新增子问题</span>` +
        `${diff.scope === 'adjust' ? `<span class="gai-diff-pill is-opt">~${optItems.length} 节点优化</span>` : '<span class="gai-diff-pill is-guard">现有节点零删改</span>'}` +
        `</div><label class="gai-diff-select-all"><input type="checkbox" data-pp-diff-all ${allChecked ? 'checked' : ''}>` +
        `<span>全选（已选 ${totalSelected} / ${items.length} 项）</span></label></div>` +
        `<div class="gai-diff-groups">${groups.length ? groups.map(g => {
          const gSel = g.items.filter(i => selected.has(i.id)).length
          const gAll = gSel === g.items.length
          return `<section class="gai-diff-group"><header class="gai-diff-group-head">` +
            `<label class="gai-diff-group-check"><input type="checkbox" data-pp-diff-group="${g.type}" ${gAll ? 'checked' : ''}>` +
            `<span class="gai-diff-group-mark is-${g.tone}">${g.badge}</span><strong>${g.title}</strong></label>` +
            `<small>已选 ${gSel} / ${g.items.length}</small></header>` +
            `<div class="gai-diff-list">${g.items.map(renderItem).join('')}</div></section>`
        }).join('') : '<p class="gai-diff-empty">未检测到可增量应用的新增或优化项，请返回调整修改要求或补充附件。</p>'}</div>`

      const allBox = container.querySelector('[data-pp-diff-all]')
      if (allBox) allBox.indeterminate = totalSelected > 0 && totalSelected < items.length
      for (const g of groups) {
        const gSel = g.items.filter(i => selected.has(i.id)).length
        const gBox = container.querySelector(`[data-pp-diff-group="${g.type}"]`)
        if (gBox) gBox.indeterminate = gSel > 0 && gSel < g.items.length
      }
    }

    updateAiDialog() {
      const dlg = this.querySelector?.('.pp-dialog.gai-dialog')
      const draft = this.draft
      if (!dlg || !draft?.hasGraph) return
      const busy = Boolean(this.job)
      const isIncremental = draft.aiMode === 'incremental'
      const currentView = busy ? 'generating' : (draft.view || 'form')
      dlg.dataset.aiView = currentView
      dlg.toggleAttribute?.('data-generating', busy)

      const titleEl = dlg.querySelector('.dh h3')
      const subEl = dlg.querySelector('.dh .pp-dialog-sub')
      if (titleEl) {
        if (currentView === 'preview') titleEl.textContent = '增量修改预览确认'
        else if (currentView === 'confirm-overwrite') titleEl.textContent = '确认覆盖当前图谱？'
        else titleEl.textContent = 'AI智能生成'
      }
      if (subEl) {
        if (currentView === 'preview') subEl.textContent = `已生成 ${draft.diff?.items?.length || 0} 项增量建议，请勾选要采纳的修改，未涉及的现有结构将完整保留`
        else if (currentView === 'confirm-overwrite') subEl.textContent = '全新覆盖生成将替换当前图谱中的全部一级与多级问题'
        else if (isIncremental) subEl.textContent = '在现有图谱基础上按需增补或优化，保留已沉淀结构'
        else subEl.textContent = '基于平台已有的专业数据和上传的教学资料，重新生成完整问题图谱'
      }

      dlg.querySelectorAll('[data-pp="ai-mode"]').forEach(card => {
        card.setAttribute('aria-checked', String(card.dataset.mode === draft.aiMode))
        card.disabled = busy
      })
      const scopeSection = dlg.querySelector('.gai-scope-section')
      if (scopeSection) {
        scopeSection.hidden = !isIncremental
        scopeSection.querySelectorAll('[name="pp-ai-scope"]').forEach(input => {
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
          ? '例如：结合产业调研报告补充 AI 辅助优化相关子问题，并给出对应课程与实践回应。'
          : '例如：围绕本专业面向的核心产业，梳理企业最关注的 5–8 个关键问题；问题描述写清楚表现和原因，答案描述说明专业通过哪些课程和实践来解决。'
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
        const steps = ['解析当前问题图谱与参考资料', '识别问题缺口与研判方向', '校验修改范围约束与层级映射', '生成增量变更预览方案']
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

      const note = dlg.querySelector('.pp-foot-note')
      const actions = dlg.querySelector('.df-actions')
      const errText = dlg.querySelector('[role="alert"]')?.textContent || ''
      if (note) {
        note.classList.remove('is-info', 'is-warn')
        if (currentView === 'form') {
          note.textContent = isIncremental
            ? '基于当前图谱增量生成，生成后可预览变更再应用'
            : `将完全覆盖当前图谱（现有 ${this.countAllProblems(this.items)} 个下级问题将被替换）`
          note.classList.add(isIncremental ? 'is-info' : 'is-warn')
        } else if (currentView === 'confirm-overwrite') {
          note.textContent = '覆盖操作不可撤销，请确认'
          note.classList.add('is-warn')
        } else if (currentView === 'preview') {
          const selCount = (draft.diff?.items || []).filter(i => draft.selectedDiffIds.has(i.id)).length
          note.textContent = selCount > 0 ? '未涉及的现有问题结构将完整保留' : '请至少勾选 1 项变更后再应用'
          note.classList.add(selCount > 0 ? 'is-info' : 'is-warn')
        }
        note.hidden = Boolean(errText)
      }
      if (actions) {
        if (currentView === 'form') {
          actions.innerHTML =
            button('cancel', '取消', secondary) +
            button('ai-submit', isIncremental ? '开始优化' : '覆盖生成', isIncremental ? primary : 'class="btn-pri pp-primary danger"')
        } else if (currentView === 'confirm-overwrite') {
          actions.innerHTML =
            button('overwrite-back', '返回修改', secondary) +
            button('confirm-overwrite', '确认覆盖生成', 'class="btn-pri pp-primary danger"')
        } else if (currentView === 'preview') {
          const selCount = (draft.diff?.items || []).filter(i => draft.selectedDiffIds.has(i.id)).length
          actions.innerHTML =
            button('diff-back', '返回调整', secondary) +
            `<button type="button" class="btn-pri pp-primary" data-pp="diff-apply"${selCount > 0 ? '' : ' disabled'}>应用所选修改${selCount > 0 ? ` (${selCount})` : ''}</button>`
        }
      }
    }

    async runIncremental() {
      const draft = this.draft
      if (!draft?.hasGraph || this.job) return
      const controller = new AbortController()
      this.job = controller
      const focus = this.querySelector?.('.pp-dialog [name="focus"]')?.value?.trim() || draft.focus || ''
      draft.focus = focus
      draft.stage = 0
      draft.progress = '正在解析当前问题图谱与参考资料…'
      this.message('')
      this.updateAiDialog()
      try {
        const materials = await this.readDraftMaterials(draft.files || [])
        if (this.job !== controller || this.draft !== draft) return
        const diff = await model.generateIncremental(
          this.items,
          { major: this.input?.major || '', scope: draft.scope, requirements: focus, materials },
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
        const { items, summary } = model.applyIncrementalDiff(this.items, draft.diff, selectedIds)
        const basis = {
          ...(this.basis || {}),
          mode: 'incremental',
          scope: draft.diff.scope,
          materials: [...new Set([...(this.basis?.materials || []), ...(draft.diff.fileNames || [])])],
          focus: draft.diff.requirements || this.basis?.focus || '',
          updatedAt: new Date().toISOString(),
        }
        this.persist(items, basis, true, this.graphMeta)
        this.close()
        this.edit = false
        this.selected = null
        this.popDraft = null
        this.fitted = true
        this.notice = `已应用增量修改（新增 ${summary.addedPoints}，优化 ${summary.optimizedNodes + summary.mergedNodes}）`
        this.render({ fresh: true })
      } catch (e) {
        this.message(e.message || '应用增量修改失败，请重试。')
      }
    }

    localGenerationResult() {
      const focus = this.querySelector('.pp-dialog [name="focus"]')?.value?.trim() || ''
      const uploaded = (this.draft?.files || []).map(file => file.name)
      const materials = [...new Set(['课程体系', '岗位能力资料', ...uploaded])]
      return {
        items: structuredClone(this.original),
        basis: { source: '课程体系与岗位能力资料 · 教研拟题', materials, focus },
      }
    }

    applyGenerated(items, basis) {
      this.persist(items, { ...basis, updatedAt: new Date().toISOString() })
      this.close()
      this.edit = false
      this.selected = null
      this.popDraft = null
      this.activeDim = null
      this.expanded = new Set()
      this.fitted = true
      this.branchZoom = null
      this.notice = '已生成问题图谱'
      this.render({ fresh: true })
    }

    openReuseDialog() {
      const aiCourses = model.aiCourses(this.input)
      const modeBlock = this.items.length
        ? '<label class="pp-reuse-mode">组合方式<select name="pp-reuse-mode"><option value="replace">重新生成（按所选 AI 课重建图谱）</option><option value="update">增量合并（补充到当前问题图谱）</option></select></label>'
        : ''
      const body =
        '<p class="pp-reuse-sub">从培养方案课程体系中选择 AI 课，复用其课程问题图谱组成专业问题图谱。</p>' +
        '<div class="pp-reuse-toolbar">' +
        '<input type="text" name="pp-reuse-search" placeholder="搜索课程名称、代码或问题关键词" autocomplete="off" aria-label="搜索课程体系中的 AI 课">' +
        '<div class="pp-reuse-bulk">' +
        '<button type="button" class="pp-reuse-link" data-pp="reuse-select-all">全选当前</button>' +
        '<span class="pp-reuse-sep" aria-hidden="true">·</span>' +
        '<button type="button" class="pp-reuse-link" data-pp="reuse-clear">清空选择</button>' +
        '</div>' +
        '</div>' +
        '<div class="pp-reuse-list" role="group" aria-label="课程体系 AI 课列表"></div>' +
        modeBlock
      const d = this.dialog(
        '复用课程问题图谱',
        body,
        button('cancel', '取消', secondary) + button('confirm-reuse', '生成问题图谱', primary + ' disabled'),
        '选择课程体系中的 AI 课组合生成',
      )
      d.classList.add('pp-dialog-wide')
      this.draft = { kind: 'reuse', aiCourses, selected: new Set(), query: '' }
      this.renderReuseList()
      this.updateReuseSummary()
    }

    filteredReuseCourses() {
      if (this.draft?.kind !== 'reuse') return []
      const q = (this.draft.query || '').trim().toLowerCase()
      return this.draft.aiCourses.filter(course => {
        if (!q) return true
        const hay = [
          course.code,
          course.name,
          course.aiName,
          course.category,
          course.semester,
          ...course.dimensions,
          ...course.coreProblems,
          ...course.subProblems,
        ]
          .join(' ')
          .toLowerCase()
        return hay.includes(q)
      })
    }

    renderReuseList() {
      if (this.draft?.kind !== 'reuse') return
      const container = this.querySelector('.pp-reuse-list')
      if (!container) return
      const list = this.filteredReuseCourses()
      if (!list.length) {
        container.innerHTML =
          '<div class="pp-reuse-empty">' +
          (this.draft.aiCourses.length ? '未找到匹配的 AI 课，请调整搜索关键词。' : '当前专业课程体系暂未配置可复用的 AI 课问题图谱。') +
          '</div>'
        return
      }
      container.innerHTML = list
        .map(course => {
          const checked = this.draft.selected.has(course.id)
          const preview = course.coreProblems.join('；')
          return (
            '<label class="pp-reuse-item' +
            (checked ? ' is-selected' : '') +
            '">' +
            '<input type="checkbox" name="pp-reuse-course" value="' +
            esc(course.id) +
            '"' +
            (checked ? ' checked' : '') +
            '>' +
            '<div class="pp-reuse-item-main">' +
            '<div class="pp-reuse-item-head">' +
            '<strong>' +
            esc(course.name) +
            '</strong>' +
            '<span class="pp-reuse-count">' +
            course.coreCount +
            ' 一级问题 · ' +
            course.pointCount +
            ' 二级问题</span>' +
            '</div>' +
            '<div class="pp-reuse-item-meta">' +
            '<span>' +
            esc(course.code) +
            '</span>' +
            (course.credits ? '<span>' + esc(course.credits) + '</span>' : '') +
            '</div>' +
            '<p class="pp-reuse-item-preview">包含问题：' +
            esc(preview) +
            '</p>' +
            '</div>' +
            '</label>'
          )
        })
        .join('')
    }

    updateReuseSummary() {
      if (this.draft?.kind !== 'reuse') return
      const count = this.draft.selected.size
      const confirmBtn = this.querySelector('[data-pp="confirm-reuse"]')
      if (confirmBtn) confirmBtn.disabled = count === 0
      if (!count) {
        this.message(this.draft.aiCourses.length ? '已选 0 门，请至少选择 1 门 AI 课' : '当前专业课程体系暂未检测到可复用的 AI 课')
        return
      }
      const composed = model.composeFromAiCourses(this.input, [...this.draft.selected])
      this.message('已选 ' + count + ' 门 AI 课 · 预计组合 ' + composed.coreCount + ' 个一级问题、' + composed.pointCount + ' 个二级问题')
    }

    confirmReuse() {
      if (this.draft?.kind !== 'reuse') return
      const composed = model.composeFromAiCourses(this.input, [...this.draft.selected])
      const modeVal = this.querySelector('[name="pp-reuse-mode"]')?.value || 'replace'
      const merge = modeVal === 'update' && this.items.length > 0
      const origin = '复用课程问题图谱（' + composed.courses.length + ' 门 AI 课）'
      const nextItems = merge ? model.preview(this.items, model.rowsFor(composed.items), 'update', origin).items : composed.items
      const basis = {
        source: '培养方案 · 课程体系 AI 课问题图谱',
        courses: composed.courses.map(item => item.name),
        courseIds: composed.courses.map(item => item.id),
        updatedAt: new Date().toISOString(),
      }
      this.persist(nextItems, basis)
      this.close()
      this.edit = false
      this.selected = null
      this.popDraft = null
      this.activeDim = null
      this.expanded = new Set()
      this.fitted = true
      this.notice = '已复用 ' + composed.courses.length + ' 门 AI 课问题图谱'
      this.render({ fresh: true })
    }

    showPreview() {
      const d = this.querySelector('dialog')
      const draft = this.draft
      if (!d || !draft?.rows) return
      const modeInput = d.querySelector('[name=applymode]:checked') || d.querySelector('[name=applymode]')
      const mode = modeInput?.value || 'replace'
      const result = model.preview(this.items, draft.rows, mode, draft.origin)
      draft.result = result
      draft.mode = mode
      const count = result.items.reduce((n, c) => n + c.points.length, 0)
      const previewEl = d.querySelector('.pp-preview')
      if (previewEl) {
        previewEl.innerHTML =
          `<div class="cxsum">` +
          (mode === 'replace' && this.items.length
            ? `当前图谱将被<b>替换</b>为文件内容：<b>${result.items.length}</b> 个一级问题、<b>${count}</b> 个二级问题。`
            : `导入后共 <b>${result.items.length}</b> 个一级问题、<b>${count}</b> 个二级问题（<b>${result.changed}</b> 项变更可应用）。`) +
          (result.issues.length
            ? `<details class="warns" open><summary>${result.issues.length} 条记录需关注</summary><ul>${result.issues.map(s => `<li>${esc(s)}</li>`).join('')}</ul></details>`
            : '') +
          `</div>`
      }
      const actions = d.querySelector('.df-actions') || d.querySelector('footer div')
      if (actions) {
        const isDanger = mode === 'replace' && this.items.length > 0
        const btnLabel = !this.items.length ? '确认导入并新建' : isDanger ? '确认覆盖' : '确认导入'
        actions.innerHTML =
          button('cancel', '取消', secondary) +
          button(
            'apply',
            btnLabel,
            `class="btn-pri pp-primary${isDanger ? ' danger' : ''}"${result.changed ? '' : ' disabled'}`,
          )
      }
      const note = d.querySelector('.pp-foot-note')
      if (note) {
        note.hidden = false
        note.textContent = !result.changed
          ? '这次导入不会改变图谱'
          : mode === 'replace' && this.items.length
            ? '覆盖后将按文件内容重建图谱'
            : '确认后写入图谱'
      }
      this.message('')
    }

    async readWorkbook(file) {
      const d = this.querySelector('dialog')
      const draft = this.draft
      if (!d || !draft) return
      const token = Symbol()
      draft.token = token
      draft.result = null
      draft.rows = null
      d.querySelector('.pp-preview')?.replaceChildren?.()
      if (!file) return
      const dropEl = d.querySelector('.pp-imp-drop')
      const fileCard = d.querySelector('[data-pp-imp-file]')
      const fileName = d.querySelector('[data-pp-imp-name]')
      const fileInfo = d.querySelector('[data-pp-imp-info]')
      try {
        if (!/\.xlsx?$/i.test(file.name) || file.size > 4 * 1024 * 1024) {
          throw new Error('请选择 4 MB 以内的 Excel 工作簿。')
        }
        if (!root.XLSX) throw new Error('Excel 组件未加载，请刷新后重试。')
        const bytes = await file.arrayBuffer()
        if (this.draft !== draft || draft.token !== token) return
        draft.origin = '模板导入 · ' + file.name
        draft.basis = { materials: [file.name] }
        draft.rows = model.parseWorkbook(root.XLSX, root.XLSX.read(bytes, { type: 'array' }))
        if (dropEl && fileCard) {
          dropEl.hidden = true
          fileCard.hidden = false
          fileCard.classList.remove('bad')
          if (fileName) fileName.textContent = file.name
          const kb = Math.max(1, Math.round(file.size / 1024))
          const deeperCount = [3, 4, 5].reduce((sum, depth) => sum + (draft.rows.levels?.[depth]?.length || 0), 0)
          if (fileInfo) fileInfo.textContent = `${kb} KB · 读取到 ${draft.rows.cores?.length || 0} 个一级问题、${draft.rows.points?.length || 0} 个二级问题` + (deeperCount ? `、${deeperCount} 个下级问题` : '')
        }
        this.showPreview()
      } catch (error) {
        if (this.draft === draft && draft.token === token) {
          if (dropEl && fileCard) {
            dropEl.hidden = true
            fileCard.hidden = false
            fileCard.classList.add('bad')
            if (fileName) fileName.textContent = file.name
            if (fileInfo) fileInfo.textContent = error.message
          }
          this.message(error.message)
        }
      }
    }

    async generate() {
      if (this.job || !this.draft) return
      const d = this.querySelector('dialog')
      const draft = this.draft
      const controller = new AbortController()
      this.job = controller
      const sources = this.sourceList().map(s => ({ name: s.name.slice(0, 180), text: s.text.slice(0, 6000) }))
      const files = draft.files?.length ? draft.files : Array.from(d?.querySelector?.('[name=materials]')?.files || [])
      const major = this.input.major
      const focus = d?.querySelector?.('[name=focus]')?.value?.trim() || ''
      const scale = 'standard'
      const btn = d?.querySelector?.('[data-pp=generate]')
      const inputs = [...(d?.querySelectorAll?.('input,textarea,select,button:not([data-pp=cancel])') || [])]
      inputs.forEach(el => (el.disabled = true))
      if (btn) btn.textContent = '正在生成…'
      this.message('')
      let result = null
      try {
        if (files.length) sources.push(...(await root.AbilityDimensionModel.readMaterials(files)))
        if (this.draft !== draft || controller.signal.aborted) return
        if (!sources.length) throw new Error('请上传参考资料或完善专业培养信息后再生成。')
        const res = await fetch('/api/professional-problem', {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          signal: controller.signal,
          body: JSON.stringify({ major, focus, scale, sources }),
        })
        if (!res.ok) throw new Error(res.status === 503 ? '当前服务未配置生成模型。' : '生成服务暂不可用，请稍后重试。')
        const data = await res.json()
        if (this.draft !== draft || controller.signal.aborted) return
        if (data.major !== major) throw new Error('返回的专业与当前专业不一致。')
        const origin = 'AI 编制建议 · 待审核'
        const basis = (origin + '。编制资料：' + sources.map(s => s.name).join('、')).slice(0, 1000)
        const items = model.generated({ problems: data.problems })
        for (const c of items) for (const n of [c, ...c.points]) n.source = basis
        result = { items, basis: { model: data.model, materials: sources.map(s => s.name), focus, scale } }
      } catch (error) {
        if (this.draft !== draft || controller.signal.aborted) return
        if (this.original.length) {
          result = this.localGenerationResult()
        } else {
          this.message(error.message || '生成失败，请重试。')
          inputs.forEach(el => (el.disabled = false))
          if (btn) btn.textContent = '重新生成'
          return
        }
      } finally {
        if (this.job === controller) this.job = null
      }
      if (result && this.draft === draft && !controller.signal.aborted) {
        try {
          this.applyGenerated(result.items, result.basis)
        } catch (error) {
          this.message(error.message || '保存图谱失败，请重试。')
          inputs.forEach(el => (el.disabled = false))
          if (btn) btn.textContent = '重新生成'
        }
      }
    }

    apply(confirmed=false) {
      const draft = this.draft
      if (!draft?.result?.changed) return
      if (!confirmed && draft.mode === 'replace' && this.items.length && !this.querySelector('.cxmodes')) {
        this.dialog(
          '替换专业问题图谱',
          '<p>确认用预览中的 ' + draft.result.items.length + ' 个一级问题及其二级问题替换当前图谱？</p>',
          button('cancel', '取消', secondary) + button('confirm-apply', '确认替换', 'class="btn-pri danger"'),
        )
        this.draft = draft
        return
      }
      this.persist(draft.result.items, { ...draft.basis, updatedAt: new Date().toISOString() })
      this.close()
      this.selected = null
      this.popDraft = null
      this.fitted = true
      this.notice = '导入完成'
      this.render({ fresh: true })
    }

    onInput(e) {
      if (e.target?.name === 'pp-search') {
        this.searchQuery = e.target.value
        this.searchOpen = true
        this.searchActiveIdx = 0
        if (!this.searchQuery.trim() && this.searchMatch) {
          this.searchMatch = null
          this.retheme()
        }
        this.renderSearchMenu()
        return
      }
      if (this.readOnly) return
      if (e.target.name === 'pp-reuse-search' && this.draft?.kind === 'reuse') {
        this.draft.query = e.target.value
        this.renderReuseList()
      } else if (e.target.name === 'dimension' && this.querySelector('.cx-pop.on .pp-dim-presets')) {
        const val = e.target.value.trim()
        this.querySelectorAll('.cx-pop.on .pp-dim-presets button').forEach(b => b.classList.toggle('on', b.dataset.dim === val))
      }
    }

    onChange(e) {
      if (this.readOnly) return
      const el = e.target
      try {
        if (el.name === 'materials') {
          const files = [...(el.files || [])]
          el.value = ''
          this.addMaterials(files)
        } else if (el.name === 'workbook') {
          void this.readWorkbook(el.files?.[0])
        } else if (el.name === 'applymode' && this.draft?.rows) {
          this.showPreview()
        } else if (el.name === 'pp-reuse-course' && this.draft?.kind === 'reuse') {
          if (el.checked) this.draft.selected.add(el.value)
          else this.draft.selected.delete(el.value)
          el.closest?.('.pp-reuse-item')?.classList.toggle('is-selected', el.checked)
          this.updateReuseSummary()
        } else if (el.name === 'pp-ai-scope' && this.draft?.hasGraph) {
          this.draft.scope = el.value === 'adjust' ? 'adjust' : 'append'
          this.updateAiDialog()
        } else if (el.matches?.('[data-pp-diff-item]') && this.draft?.diff) {
          const idVal = el.getAttribute('data-pp-diff-item')
          if (el.checked) this.draft.selectedDiffIds.add(idVal)
          else this.draft.selectedDiffIds.delete(idVal)
          this.updateAiDialog()
        } else if (el.matches?.('[data-pp-diff-group]') && this.draft?.diff) {
          const gType = el.getAttribute('data-pp-diff-group')
          for (const item of this.draft.diff.items.filter(i => i.type === gType)) {
            if (el.checked) this.draft.selectedDiffIds.add(item.id)
            else this.draft.selectedDiffIds.delete(item.id)
          }
          this.updateAiDialog()
        } else if (el.matches?.('[data-pp-diff-all]') && this.draft?.diff) {
          if (el.checked) this.draft.selectedDiffIds = new Set(this.draft.diff.items.map(i => i.id))
          else this.draft.selectedDiffIds.clear()
          this.updateAiDialog()
        }
      } catch (error) {
        this.message(error.message)
      }
    }

    onClick(e) {
      const el = e.target.closest?.('button[data-pp]') || e.target.closest?.('[data-pp]')
      if (!el || !this.contains(el)) return
      if (el.closest?.('svg.cx-svg')) return
      const a = el.dataset.pp
      const i = Number(el.dataset.i)
      const path = parsePath(el.dataset.path)

      try {
        if (a === 'clear-search') return this.clearSearch()
        if (a === 'search-pick') {
          const picked = this.searchResults?.[Number(el.dataset.idx)]
          if (picked) this.pickSearchItem(picked)
          return
        }
        if (a === 'theme-toggle') return this.toggleTheme(el)
        if (a === 'close-pop' || a === 'close-detail') return this.closePop()
        if (a === 'fit') return this.fit(true)
        if (a === 'plus' || a === 'minus') {
          const stage = this.querySelector('.cx-stage')
          const W = stage?.clientWidth || 960
          const H = stage?.clientHeight || 620
          return this.zoomAt(W / 2, H / 2, a === 'plus' ? 1.25 : 0.8, true)
        }
        if (a === 'zoom-branch') return this.zoomBranch(i)
        if (a === 'toggle') return this.toggleSub(i, path || [])
        if (a === 'jump-core') {
          this.popDraft = null
          this.selected = { kind: 'core', i, path: null }
          this.syncSelectionClasses()
          this.renderPop()
          return
        }
        if (a === 'jump-point') {
          if (this.reveal(i, path)) {
            this.popDraft = null
            this.selected = { kind: 'point', i, path }
            this.fitted = false
            this.render()
            return
          }
          this.popDraft = null
          this.selected = { kind: 'point', i, path }
          this.syncSelectionClasses()
          this.renderPop()
          return
        }

        if (this.readOnly) return

        switch (a) {
          case 'view':
          case 'edit':
            return this.setMode(a === 'edit')
          case 'origin':
            return this.edit ? this.originEditor() : undefined
          case 'hub':
            return this.edit ? this.hubEditor() : this.handleNodeClick('hub', null, null)
          case 'edit-detail': {
            const cur = this.selected
            if (!cur) return
            return this.openEditorPop(cur.i, cur.kind === 'point' ? cur.path : null, false)
          }
          case 'edit-hub-detail':
            return this.openHubEditorPop()
          case 'pick-dim': {
            const inp = this.querySelector('.cx-pop.on input[name="dimension"]')
            if (inp) {
              inp.value = el.dataset.dim || ''
              this.querySelectorAll('.cx-pop.on .pp-dim-presets button').forEach(b => b.classList.toggle('on', b === el))
              inp.focus?.({ preventScroll: true })
            }
            return
          }
          case 'pop-add-sub': {
            const cur = this.popDraft
            if (!cur) return
            const parentNode = cur.path ? this.nodeAt(cur.i, cur.path) : this.items[cur.i]
            const nextIdx = parentNode?.points?.length || 0
            const nextPath = cur.path ? [...cur.path, nextIdx] : [nextIdx]
            return this.openEditorPop(cur.i, nextPath, true)
          }
          case 'save-origin':
            return this.saveMeta('origin', false)
          case 'reset-origin':
            return this.saveMeta('origin', true)
          case 'save-hub':
            return this.saveMeta('hub', false)
          case 'reset-hub':
            return this.saveMeta('hub', true)
          case 'add-core':
            return this.openEditorPop(null, null, true, el.dataset.defaultDim)
          case 'add-point':
            return this.openEditorPop(i, path || [this.items[i]?.points?.length || 0], true)
          case 'save':
            return this.save(false)
          case 'delete': {
            if (this.popDraft && this.querySelector('.cx-pop.on')) {
              if (!el.classList.contains('arm')) {
                el.classList.add('arm')
                el.textContent = '确认删除'
                const targetNode = this.popDraft.path ? this.nodeAt(this.popDraft.i, this.popDraft.path) : this.items[this.popDraft.i]
                let subTotal = 0
                const walk = list => (list || []).forEach(x => { subTotal++; walk(x.points) })
                walk(targetNode?.points)
                if (subTotal) this.showPopError(`将同时删除它下面的 ${subTotal} 个下级问题`)
                return
              }
              return this.save(true)
            }
            const draft = this.draft
            if (!draft) return
            const target = draft.path == null ? null : this.nodeAt(draft.i, draft.path)
            this.dialog(
              '删除问题',
              draft.path == null
                ? '<p>删除这个一级问题及其全部下级问题？</p>'
                : target?.points?.length
                  ? '<p>删除这个问题及其全部下级问题？</p>'
                  : '<p>删除这个' + levels[draft.path.length] + '问题？</p>',
              button('cancel', '取消', secondary) + button('confirm-delete', '确认删除', 'class="btn-pri danger"'),
            )
            this.draft = draft
            return
          }
          case 'confirm-delete':
            return this.save(true)
          case 'undo': {
            const prev = this.history.at(-1)
            if (!prev) return
            this.persist(prev.items, prev.basis, false, prev.meta || {})
            this.history.pop()
            this.closePop()
            this.fitted = true
            this.notice = '已撤销上一步'
            return this.render('.cx-editbar [data-pp=view]')
          }
          case 'cancel':
            return this.close()
          case 'import':
          case 'ai':
            return this.author(a)
          case 'ai-mode': {
            if (!this.draft?.hasGraph || this.job) return
            this.draft.aiMode = el.dataset.mode === 'overwrite' ? 'overwrite' : 'incremental'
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
            if (location.protocol === 'file:' && this.original.length) {
              const { items, basis } = this.localGenerationResult()
              return this.applyGenerated(items, basis)
            }
            this.draft.view = 'form'
            this.updateAiDialog()
            return void this.generate()
          }
          case 'diff-apply':
            return this.applyIncrementalChanges()
          case 'reselect-workbook': {
            const d = this.querySelector('dialog')
            if (!d || !this.draft) return
            this.draft.rows = null
            this.draft.result = null
            const dropEl = d.querySelector('.pp-imp-drop')
            const fileCard = d.querySelector('[data-pp-imp-file]')
            if (dropEl) dropEl.hidden = false
            if (fileCard) fileCard.hidden = true
            d.querySelector('.pp-preview')?.replaceChildren?.()
            const applyBtn = d.querySelector('[data-pp="apply"]')
            if (applyBtn) applyBtn.disabled = true
            d.querySelector('input[name="workbook"]')?.click?.()
            return
          }
          case 'reuse':
            return this.openReuseDialog()
          case 'reuse-select-all': {
            if (this.draft?.kind !== 'reuse') return
            for (const course of this.filteredReuseCourses()) this.draft.selected.add(course.id)
            this.renderReuseList()
            this.updateReuseSummary()
            return
          }
          case 'reuse-clear': {
            if (this.draft?.kind !== 'reuse') return
            this.draft.selected.clear()
            this.renderReuseList()
            this.updateReuseSummary()
            return
          }
          case 'confirm-reuse':
            return this.confirmReuse()
          case 'remove-material': {
            if (this.draft?.kind !== 'ai') return
            const idx = Number(el.dataset.index)
            if (Number.isInteger(idx)) this.draft.files.splice(idx, 1)
            this.message('')
            return this.renderMaterialList()
          }
          case 'generate':
            return void this.generate()
          case 'local': {
            if (!this.original.length) return
            const { items, basis } = this.localGenerationResult()
            return this.applyGenerated(items, basis)
          }
          case 'template': {
            const link = document.createElement('a')
            link.href = './src/professional-problem/专业问题图谱导入模板.xlsx'
            link.download = '专业问题图谱导入模板.xlsx'
            document.body.append(link)
            link.click()
            link.remove()
            return
          }
          case 'toggle-export':
            return this.toggleExportMenu()
          case 'export-screenshot':
            return void this.exportCurrentScreenshot()
          case 'export-template':
            return this.exportTemplateData()
          case 'export': {
            if (!root.XLSX) throw new Error('Excel 组件未加载，请刷新后重试。')
            const major = String(this.input?.major || '').trim().replace(/[\\/:*?"<>|\u0000-\u001f]/g, '_')
            return root.XLSX.writeFile(model.workbook(root.XLSX, this.items), (major ? major + '-' : '') + '专业问题图谱.xlsx')
          }
          case 'apply':
            return this.apply()
          case 'confirm-apply':
            return this.apply(true)
        }
      } catch (error) {
        if (!this.showPopError(error.message)) this.message(error.message)
      }
    }
  }

  customElements.define('professional-problem-graph', ProfessionalProblemGraph)
})(globalThis)
