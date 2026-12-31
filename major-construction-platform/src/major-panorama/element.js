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
    upload: '<path d="M12 15V4m0 0-4 4m4-4 4 4M4 16v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2"/>',
  }
  const icon = (key, size = 16) => '<svg width="'+size+'" height="'+size+'" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round">'+paths[key]+'</svg>'
  const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]))
  const safeFilePrefix = name => {
    const cleaned = String(name || '').trim().replace(/[\\/:*?"<>|\u0000-\u001f]/g, '_')
    return cleaned ? `${cleaned}-` : ''
  }
  const TYPE_COLOR = {
    pdf: '#d9483b',
    doc: '#2f65d4',
    docx: '#2f65d4',
    xls: '#1f9d6b',
    xlsx: '#1f9d6b',
    ppt: '#d46b14',
    pptx: '#d46b14',
    txt: '#5f6f91',
    md: '#6a5ef2',
  }
  const formatSize = bytes =>
    bytes < 1024
      ? `${bytes} B`
      : bytes < 1024 * 1024
        ? `${(bytes / 1024).toFixed(1).replace(/\.0$/, '')} KB`
        : `${(bytes / 1024 / 1024).toFixed(1).replace(/\.0$/, '')} MB`

  function filterModuleLayers(graph, moduleState = {}) {
    if (!graph || !Array.isArray(graph.nodes) || !Array.isArray(graph.edges)) {
      return { nodes: [], edges: [] }
    }
    if (typeof root.MajorPanoramaModel?.filterModules === 'function') {
      return root.MajorPanoramaModel.filterModules(graph, moduleState)
    }
    const keepIndustry = moduleState.industry !== false
    const keepMajor = moduleState.major !== false
    const keepCourse = moduleState.course !== false
    if (keepIndustry && keepMajor && keepCourse) {
      return {
        nodes: graph.nodes.map(n => ({ ...n })),
        edges: graph.edges.map(e => ({ from: String(e.from), to: String(e.to) })),
      }
    }
    const nodes = graph.nodes.filter(n => {
      if (n.layer >= 0 && n.layer <= 2) return keepIndustry
      if (n.layer === 3 || n.layer === 4) return keepMajor
      if (n.layer >= 5 && n.layer <= 7) return keepCourse
      return false
    }).map(n => ({ ...n }))
    const keptIds = new Set(nodes.map(n => String(n.id)))
    const byId = new Map(graph.nodes.map(n => [String(n.id), n]))
    const courseOrder = new Map()
    let cIdx = 0
    for (const n of graph.nodes) {
      if (n.layer === 5) courseOrder.set(String(n.id), cIdx++)
    }
    const edgeMap = new Map()
    const directJobs = new Set()
    const outById = new Map()
    const ek = (f, t) => JSON.stringify([String(f), String(t)])
    for (const e of graph.edges) {
      const f = String(e.from)
      const t = String(e.to)
      if (!outById.has(f)) outById.set(f, [])
      outById.get(f).push(t)
      if (keptIds.has(f) && keptIds.has(t)) {
        edgeMap.set(ek(f, t), { from: f, to: t })
        const fn = byId.get(f)
        const tn = byId.get(t)
        if (fn?.layer === 2 && !fn.isGroup && tn?.layer === 5) directJobs.add(f)
      }
    }
    if (keepIndustry && !keepMajor && keepCourse) {
      for (const n of nodes) {
        if (n.layer !== 2 || n.isGroup) continue
        const jid = String(n.id)
        if (directJobs.has(jid)) continue
        const scores = new Map()
        for (const gid of outById.get(jid) || []) {
          if (byId.get(gid)?.layer !== 3) continue
          for (const rid of outById.get(gid) || []) {
            if (byId.get(rid)?.layer !== 4) continue
            for (const cid of outById.get(rid) || []) {
              if (byId.get(cid)?.layer === 5 && keptIds.has(cid)) {
                scores.set(cid, (scores.get(cid) || 0) + 1)
              }
            }
          }
        }
        const topCourses = [...scores.entries()]
          .sort((a, b) => b[1] - a[1] || (courseOrder.get(a[0]) ?? 0) - (courseOrder.get(b[0]) ?? 0))
          .slice(0, 4)
          .map(([cid]) => cid)
          .sort((a, b) => (courseOrder.get(a) ?? 0) - (courseOrder.get(b) ?? 0))
        for (const cid of topCourses) {
          edgeMap.set(ek(jid, cid), { from: jid, to: cid })
        }
      }
    }
    return { nodes, edges: [...edgeMap.values()] }
  }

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
      this.header.innerHTML =
        '<div class="panorama-title-wrap"><h2>专业全景图谱</h2><span class="panorama-sum" hidden>暂无数据</span></div>' +
        '<div class="panorama-mode" role="group" aria-label="全景图谱视图">' +
          '<button type="button" data-panorama-view="cards">' + icon('cards') + '卡片视图</button>' +
          '<button type="button" data-panorama-view="relations">' + icon('relations') + '关系视图</button>' +
        '</div>' +
        (this.readOnly ? '' : '<div class="panorama-header-actions" hidden>' +
          '<button type="button" class="panorama-tb" data-panorama-action="import">' + icon('template', 14) + '模板导入</button>' +
          '<button type="button" class="panorama-tb pri" data-panorama-action="generate">' + icon('spark', 14) + 'AI 创建</button>' +
          '<span class="panorama-sep" aria-hidden="true"></span>' +
        '</div>') +
        '<button class="panorama-theme" type="button"></button>'
      this.prepend(this.header)
      this.relations = document.createElement('div')
      this.relations.className = 'panorama-relations'
      this.relations.hidden = true
      this.append(this.relations)
      this.emptyState = document.createElement('div')
      this.emptyState.className = 'panorama-empty'
      this.emptyState.hidden = true
      this.emptyState.innerHTML = '<section class="engine-empty-landing" aria-label="创建专业全景图谱"><div class="engine-empty-methods">' +
        '<button type="button" class="engine-empty-method engine-empty-method-ai" data-panorama-action="generate"><span class="engine-empty-method-icon">' + icon('spark') + '</span><span><strong>AI智能创建</strong><small>依据专业课程和教学资料，生成专业全景图谱</small></span></button>' +
        '<button type="button" class="engine-empty-method" data-panorama-action="import"><span class="engine-empty-method-icon">' + icon('template') + '</span><span><strong>模板导入</strong><small>从 Excel 导入产业链、岗位画像与课程关联</small></span></button>' +
        '<button type="button" class="engine-empty-method" data-panorama-action="course-job"><span class="engine-empty-method-icon">' + icon('relations') + '</span><span><strong>使用课岗关系数据</strong><small>直接复用岗位与课程关联，无需培养方案数据即可展示岗课对接</small></span></button>' +
        '</div></section>'
      this.append(this.emptyState)
      this.frameShell = this.querySelector('.opendesign-graph-frame-shell')
      this.frame = this.frameShell?.querySelector('iframe')
      this.frame?.addEventListener('load', this.onFrame)
      this.addEventListener('click', this.onClick)
      this.addEventListener('change', this.onChange)
      this.addEventListener('input', this.onInput)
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
        this.stopTheme = root.MajorGraphPresentation.listen((value, systemDark) => {
          const dark = value === 'dark' || (value === 'auto' && systemDark)
          applyTheme(dark)
        })
      }
      this.update()
    }
    disconnectedCallback() {
      this.abortJob()
      this.closeDialog()
      this.stopTheme?.()
      this.themeObserver?.disconnect()
      this.themeObserver = null
      this.renderer?.destroy()
      this.renderer = null
      this.frame?.removeEventListener('load', this.onFrame)
      this.removeEventListener('click', this.onClick)
      this.removeEventListener('change', this.onChange)
      this.removeEventListener('input', this.onInput)
      this.header?.remove()
      this.relations?.remove()
      this.emptyState?.remove()
      this.header = null
      this.emptyState = null
    }
    abortJob() {
      if (this.job) {
        try { this.job.abort() } catch {}
        this.job = null
      }
    }
    currentGraphData() {
      if (this.renderer?.getData) return this.renderer.getData()
      return {
        nodes: (this.model?.nodes || []).map(n => ({ ...n })),
        edges: (this.model?.edges || []).map(e => ({ from: String(e.from), to: String(e.to) })),
      }
    }
    hasGraphData() {
      return !this.initialized
    }
    getModuleDataState() {
      if (this.initialized) return { industry: false, major: false, course: false }
      const nodes = this.currentGraphData().nodes || []
      return {
        industry: nodes.some(n => n.layer >= 0 && n.layer <= 2),
        major: nodes.some(n => n.layer === 3 || n.layer === 4),
        course: nodes.some(n => n.layer >= 5 && n.layer <= 7),
      }
    }
    setModuleDataState(nextState, changedKey) {
      if (this.readOnly || !nextState || typeof nextState !== 'object') return
      const next = {
        industry: Boolean(nextState.industry),
        major: Boolean(nextState.major),
        course: Boolean(nextState.course),
      }
      const allOn = next.industry && next.major && next.course
      const isCourseJob = next.industry && !next.major && next.course
      this.initialized = false
      this.moduleState = next
      this.courseJobOnly = isCourseJob
      this.hasCustomEdits = false
      try {
        if (this.storageKey) {
          if (allOn) root.localStorage.removeItem(this.storageKey)
          else if (isCourseJob) root.localStorage.setItem(this.storageKey, courseJobRecord)
          else root.localStorage.setItem(this.storageKey, JSON.stringify({ modules: next }))
        }
        if (this.editStorageKey) root.localStorage.removeItem(this.editStorageKey)
      } catch {}
      this.model = this.getActiveBaseModel()
      if (this.scope) selectedByScope.set(this.scope, 'relations')
      if (this.view === 'relations' && this.renderer?.setData) {
        this.renderer.setData(this.model, {
          hasCustomEdits: false,
          refit: true,
          clearUndo: true,
        })
        if (changedKey) this.renderer.ensurePartVisible?.(changedKey)
      } else {
        this.relationsMode = 'all'
        this.renderer?.destroy()
        this.renderer = null
        this.show('relations', true)
        if (changedKey) this.renderer?.ensurePartVisible?.(changedKey)
      }
      this.emitDataState()
    }
    emitDataState() {
      if (typeof this.dispatchEvent !== 'function' || typeof root.CustomEvent !== 'function') return
      this.dispatchEvent(new root.CustomEvent('engine-graph-state-change', {
        bubbles: true,
        composed: true,
        detail: { hasData: this.hasGraphData(), moduleState: this.getModuleDataState() },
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
      this.abortJob()
      this.draft = null
      if (this.dialog) {
        try { this.dialog.close() } catch {}
        this.dialog.remove()
        this.dialog = null
      }
    }
    createModalDialog(cls, title, sub, bodyHtml, footerHtml, icoSvg) {
      this.closeDialog()
      const dialog = document.createElement('dialog')
      dialog.className = `mpr-dialog ${cls || ''}`.trim()
      dialog.innerHTML =
        `<header class="dh">` +
          `<span class="dico" aria-hidden="true">${icoSvg || icon('spark', 20)}</span>` +
          `<div><h3>${esc(title)}</h3><p class="mpr-dialog-sub">${esc(sub || '')}</p></div>` +
          `<button type="button" class="x" data-panorama-action="cancel" aria-label="关闭">×</button>` +
        `</header>` +
        `<div class="db">${bodyHtml}</div>` +
        `<footer class="df">${footerHtml}</footer>`
      dialog.addEventListener?.('cancel', e => {
        e?.preventDefault?.()
        this.closeDialog()
      })
      this.append(dialog)
      this.dialog = dialog
      dialog.showModal?.()
      return dialog
    }
    setDialogMessage(text) {
      const alertEl = this.dialog?.querySelector?.('[role="alert"]')
      if (alertEl) alertEl.textContent = text || ''
      const noteEl = this.dialog?.querySelector?.('.mpr-foot-note')
      if (noteEl) noteEl.hidden = Boolean(text)
    }
    openInitDialog() {
      if (this.readOnly) return
      this.closeDialog()
      const dialog = document.createElement('dialog')
      dialog.className = 'panorama-dialog'
      dialog.innerHTML = '<header><h3>初始化专业全景图谱</h3><button type="button" class="panorama-dialog-close" data-panorama-action="cancel" aria-label="关闭">×</button></header>' +
        '<div class="panorama-dialog-body"><p>初始化将清除本次专业全景图谱展示状态。初始化后可重新生成专业全景图谱。</p><p class="panorama-dialog-error" role="status" hidden></p></div>' +
        '<footer><button type="button" class="panorama-btn" data-panorama-action="cancel" autofocus>取消</button><button type="button" class="panorama-btn panorama-btn-primary" data-panorama-action="confirm-initialize">确认初始化</button></footer>'
      dialog.addEventListener?.('cancel', () => { this.dialog = null; dialog.remove() })
      this.append(dialog)
      this.dialog = dialog
      dialog.showModal?.()
    }
    confirmInitialize() {
      try {
        if (this.storageKey) root.localStorage.setItem(this.storageKey, initializedRecord)
        if (this.editStorageKey) root.localStorage.removeItem(this.editStorageKey)
      } catch {
        const status = this.dialog?.querySelector?.('.panorama-dialog-error')
        if (status) {
          status.textContent = '浏览器暂时无法保存初始化状态，请重试。'
          status.hidden = false
        }
        return
      }
      this.closeDialog()
      this.initialized = true
      this.moduleState = { industry: true, major: true, course: true }
      this.courseJobOnly = false
      this.hasCustomEdits = false
      if (this.baseModel) this.model = this.baseModel
      this.relationsMode = 'all'
      this.renderer?.destroy()
      this.renderer = null
      this.show(this.view || (this.defaultView || 'cards'))
      this.emptyState?.querySelector?.('[data-panorama-action="generate"]')?.focus?.({ preventScroll: true })
    }
    getActiveBaseModel() {
      const state = this.moduleState || { industry: true, major: true, course: true }
      if (state.industry && state.major && state.course) {
        return this.baseModel || { nodes: [], edges: [] }
      }
      const sig = `${Number(state.industry)}${Number(state.major)}${Number(state.course)}`
      if (!this._filteredBaseModel || this._filteredBaseSource !== this.baseModel || this._filteredBaseSig !== sig) {
        this._filteredBaseSource = this.baseModel
        this._filteredBaseSig = sig
        this._filteredBaseModel = filterModuleLayers(this.baseModel || { nodes: [], edges: [] }, state)
      }
      return this._filteredBaseModel
    }
    generatePanorama(mode = 'all') {
      const isCourseJob = mode === 'industry,course' && this.input?.industryEnabled !== false
      const nextMode = isCourseJob ? 'industry,course' : 'all'
      try {
        if (this.storageKey) {
          if (isCourseJob) root.localStorage.setItem(this.storageKey, courseJobRecord)
          else root.localStorage.removeItem(this.storageKey)
        }
        if (this.editStorageKey) root.localStorage.removeItem(this.editStorageKey)
      } catch {}
      this.initialized = false
      this.moduleState = isCourseJob
        ? { industry: true, major: false, course: true }
        : { industry: true, major: true, course: true }
      this.courseJobOnly = isCourseJob
      this.relationsMode = nextMode
      this.hasCustomEdits = false
      this.model = this.getActiveBaseModel()
      this.renderer?.destroy()
      this.renderer = null
      const preferRelations = isCourseJob && this.model?.nodes?.length > 0
      const targetView = preferRelations ? 'relations' : (selectedByScope.get(this.scope) || this.defaultView || 'cards')
      if (preferRelations && this.scope) selectedByScope.set(this.scope, 'relations')
      this.show(targetView, true)
    }
    applyPanoramaData(nextGraph, opts = {}) {
      if (this.readOnly || !nextGraph || !Array.isArray(nextGraph.nodes) || !Array.isArray(nextGraph.edges)) return
      const wasEmpty = this.initialized
      const nextHasMajor = nextGraph.nodes.some(n => n.layer === 3 || n.layer === 4)
      const switchedCourseJob = Boolean(this.courseJobOnly && (opts.restoreFull || nextHasMajor))
      if (wasEmpty) {
        this.initialized = false
        this.moduleState = { industry: true, major: true, course: true }
        this.courseJobOnly = false
        this.relationsMode = 'all'
        try { if (this.storageKey) root.localStorage.removeItem(this.storageKey) } catch {}
      } else if (switchedCourseJob) {
        this.moduleState = { industry: true, major: true, course: true }
        this.courseJobOnly = false
        this.relationsMode = 'all'
        try { if (this.storageKey) root.localStorage.removeItem(this.storageKey) } catch {}
      }
      const base = this.getActiveBaseModel()
      this.model = { ...base, nodes: nextGraph.nodes, edges: nextGraph.edges }
      if (opts.clearEdits) {
        this.hasCustomEdits = false
        if (this.editStorageKey) {
          try { root.localStorage.removeItem(this.editStorageKey) } catch {}
        }
      } else {
        const patch = typeof root.MajorPanoramaRelations?.diffGraph === 'function'
          ? root.MajorPanoramaRelations.diffGraph(base, nextGraph)
          : null
        this.hasCustomEdits = Boolean(patch)
        if (this.editStorageKey) {
          try {
            if (patch) root.localStorage.setItem(this.editStorageKey, JSON.stringify(patch))
            else root.localStorage.removeItem(this.editStorageKey)
          } catch {}
        }
      }
      if (this.scope) selectedByScope.set(this.scope, 'relations')
      if (!wasEmpty && !switchedCourseJob && this.renderer?.setData && this.view === 'relations') {
        this.renderer.setData(this.model, {
          hasCustomEdits: this.hasCustomEdits,
          refit: opts.refit !== false,
          toast: opts.toast || '',
          clearUndo: Boolean(opts.clearEdits),
        })
      } else {
        this.renderer?.destroy()
        this.renderer = null
        this.show('relations', true)
        if (opts.toast) this.renderer?.showToast?.(opts.toast)
      }
      this.emitDataState()
    }

    /* ---------- 导出功能（Excel 数据模板导出 + PNG 当前状态导出） ---------- */
    exportTemplateData(ctx = {}) {
      const data = ctx.data || this.currentGraphData()
      const trigger = ctx.trigger || this.querySelector?.('[data-mpr-act="toggle-export"]')
      const status = ctx.statusEl || this.querySelector?.('.mpr-export-status')
      if (!data?.nodes?.length || trigger?.getAttribute?.('aria-busy') === 'true') return
      try {
        if (!root.XLSX) throw new Error('Excel 组件未加载，请刷新后重试。')
        if (!root.MajorPanoramaModel?.workbook) throw new Error('图谱导出模块未加载，请刷新后重试。')
        const prefix = safeFilePrefix(this.input?.majorName || this.scopeMajor || '')
        root.XLSX.writeFile(root.MajorPanoramaModel.workbook(root.XLSX, data), `${prefix}专业全景图谱.xlsx`)
        if (status) status.textContent = ''
      } catch (error) {
        if (status) status.textContent = error?.message || '图谱数据导出失败，请重试。'
      }
    }

    async exportCurrentScreenshot(ctx = {}) {
      const stage = ctx.stage || this.renderer?.getStage?.() || this.querySelector?.('.mpr-stage')
      const liveCanvas = ctx.canvas || this.renderer?.getCanvas?.() || stage?.querySelector?.('canvas')
      const trigger = ctx.trigger || this.querySelector?.('[data-mpr-act="toggle-export"]')
      const status = ctx.statusEl || this.querySelector?.('.mpr-export-status')
      const data = this.currentGraphData()
      if (!stage || !data?.nodes?.length || trigger?.getAttribute?.('aria-busy') === 'true') return
      trigger?.setAttribute?.('aria-busy', 'true')
      const label = trigger?.querySelector?.('span')
      if (label) label.textContent = '导出中…'
      if (status) status.textContent = ''
      const prefix = safeFilePrefix(this.input?.majorName || this.scopeMajor || '')
      const filename = `${prefix}专业全景图谱`
      try {
        let canvas = null
        const capture = root.loadKnowledgeDomainScreenshot ? await root.loadKnowledgeDomainScreenshot() : root.html2canvas
        if (capture) {
          const width = Math.max(1, stage.clientWidth || stage.offsetWidth || 1200)
          const height = Math.max(1, stage.clientHeight || stage.offsetHeight || 720)
          const scale = Math.min(2, 16384 / width, 16384 / height, Math.sqrt(32000000 / (width * height)))
          canvas = await capture(stage, {
            logging: false,
            width,
            height,
            scale,
            ignoreElements: el =>
              el?.classList?.contains?.('mpr-editbar') ||
              el?.classList?.contains?.('mpr-pop') ||
              el?.classList?.contains?.('mpr-hint') ||
              el?.classList?.contains?.('mpr-toast') ||
              el?.classList?.contains?.('mpr-tip') ||
              el?.classList?.contains?.('mpr-zoom'),
            onclone(cloneDocument, cloned) {
              const modernColor = /\b(?:color|(?:ok)?(?:lab|lch)|hwb)\([^()]*\)/gi
              const colorProperties = [
                'color', 'background-color', 'background-image',
                'border-top-color', 'border-right-color', 'border-bottom-color', 'border-left-color',
                'text-decoration-color', '-webkit-text-stroke-color', 'box-shadow', 'text-shadow', 'fill', 'stroke',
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
        } else if (liveCanvas && root.document?.createElement) {
          const out = root.document.createElement('canvas')
          out.width = Math.max(1, liveCanvas.width || 1200)
          out.height = Math.max(1, liveCanvas.height || 720)
          const g = out.getContext?.('2d')
          if (g) {
            g.fillStyle = this.dataset.theme === 'dark' ? '#040a15' : '#f6f8fe'
            g.fillRect(0, 0, out.width, out.height)
            g.drawImage(liveCanvas, 0, 0, out.width, out.height)
          }
          canvas = out
        }
        if (!canvas) throw new Error('图片导出组件未加载，请刷新后重试。')
        if (root.PortraitCompetencyMapExport?.downloadCanvasPng) {
          await root.PortraitCompetencyMapExport.downloadCanvasPng(canvas, filename)
        } else {
          const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/png'))
          if (!blob) throw new Error('图谱图片生成失败')
          const url = root.URL.createObjectURL(blob)
          const link = root.document.createElement('a')
          link.href = url
          link.download = `${filename}.png`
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
        trigger?.setAttribute?.('aria-busy', 'false')
      }
    }

    downloadImportTemplate() {
      const link = document.createElement('a')
      link.href = './src/major-panorama/专业全景图谱导入模板.xlsx'
      link.download = '专业全景图谱导入模板.xlsx'
      document.body.append?.(link)
      link.click?.()
      link.remove?.()
    }

    /* ---------- 模板导入弹窗（三步浅色弹窗） ---------- */
    openImportDialog() {
      if (this.readOnly) return
      const curData = this.currentGraphData()
      const hasData = !this.initialized && curData.nodes.length > 0
      const body =
        `<section class="step"><span class="n">1</span><div class="sc">` +
          `<h4>下载模板并填写</h4>` +
          `<div class="tpl"><span class="xls">XLSX</span>` +
            `<div><b>专业全景图谱导入模板.xlsx</b><i>含「产业图谱」「专业图谱」「课程图谱」3 张工作表（分别维护产业链与岗位、培养目标与毕业要求、课程与知识点及跨图谱关联）</i></div>` +
            `<button type="button" class="btn-sec sm" data-panorama-action="download-template">下载模板</button>` +
          `</div>` +
          (hasData ? `<p class="alt">已经有图谱？<button type="button" class="mpr-link-btn" data-panorama-action="export-current-excel">下载当前图谱数据</button>，在它的基础上修改后再导入，格式与模板相同。</p>` : '') +
        `</div></section>` +
        `<section class="step"><span class="n">2</span><div class="sc">` +
          `<h4>上传填写好的文件</h4>` +
          `<label class="drop mpr-imp-drop">${icon('upload', 26)}` +
            `<b>拖拽 Excel 文件到这里，或 <u>点击上传</u></b>` +
            `<i>仅支持 .xlsx / .xls，不超过 4MB</i>` +
            `<input type="file" name="panorama-workbook" hidden accept=".xlsx,.xls">` +
          `</label>` +
          `<div class="fileok" data-mpr-imp-file hidden><span class="xls">XLSX</span><div><b data-mpr-imp-name></b><i data-mpr-imp-info></i></div>` +
            `<button type="button" class="btn-sec sm" data-panorama-action="reselect-workbook">重新选择</button>` +
          `</div>` +
        `</div></section>` +
        `<section class="step"><span class="n">3</span><div class="sc">` +
          `<h4>${hasData ? '选择导入方式与预览' : '导入预览'}</h4>` +
          (hasData
            ? `<div class="cxmodes">` +
                `<label class="opt"><input type="radio" name="panorama-applymode" value="update" checked><div><b>补充与更新</b><i>按模块层级与节点名称匹配：已有节点更新说明与属性，新节点与新关系追加进图谱，不删除现有内容。</i></div></label>` +
                `<label class="opt"><input type="radio" name="panorama-applymode" value="replace"><div><b>覆盖</b><i>清空当前图谱，完全按文件内容重建八层全景图谱。</i></div></label>` +
              `</div>`
            : '') +
          `<div class="mpr-preview" aria-live="polite"></div>` +
        `</div></section>`

      const footer =
        `<p role="alert"></p><span class="note mpr-foot-note">先上传填写好的 Excel 文件</span>` +
        `<div class="df-actions">` +
          `<button type="button" class="btn-sec" data-panorama-action="cancel">取消</button>` +
          `<button type="button" class="btn-pri" data-panorama-action="apply-import" disabled>${hasData ? '确认导入' : '确认导入并新建'}</button>` +
        `</div>`

      const dlg = this.createModalDialog(
        'mpr-import-dialog',
        '模板导入',
        '用 Excel 模板批量创建或更新专业全景图谱八层节点与关联关系',
        body,
        footer,
        icon('template', 20),
      )
      this.draft = { kind: 'import', hasData, parsed: null, result: null, mode: hasData ? 'update' : 'replace' }

      const drop = dlg.querySelector?.('.mpr-imp-drop')
      if (drop) {
        drop.addEventListener?.('dragover', e => { e.preventDefault(); drop.classList.add('over') })
        drop.addEventListener?.('dragleave', e => { if (!drop.contains?.(e.relatedTarget)) drop.classList.remove('over') })
        drop.addEventListener?.('drop', e => {
          e.preventDefault()
          drop.classList.remove('over')
          const file = e.dataTransfer?.files?.[0]
          if (file) void this.readImportWorkbook(file)
        })
      }
    }

    async readImportWorkbook(file) {
      const dlg = this.dialog
      const draft = this.draft
      if (!dlg || draft?.kind !== 'import' || !file) return
      const token = Symbol()
      draft.token = token
      draft.parsed = null
      draft.result = null
      dlg.querySelector?.('.mpr-preview')?.replaceChildren?.()
      const dropEl = dlg.querySelector?.('.mpr-imp-drop')
      const fileCard = dlg.querySelector?.('[data-mpr-imp-file]')
      const fileName = dlg.querySelector?.('[data-mpr-imp-name]')
      const fileInfo = dlg.querySelector?.('[data-mpr-imp-info]')
      try {
        if (!/\.xlsx?$/i.test(file.name) || file.size > 4 * 1024 * 1024) {
          throw new Error('请选择 4 MB 以内的 Excel 工作簿。')
        }
        if (!root.XLSX || !root.MajorPanoramaModel?.parseWorkbook) {
          throw new Error('Excel 解析组件未加载，请刷新后重试。')
        }
        const bytes = await file.arrayBuffer()
        if (this.draft !== draft || draft.token !== token) return
        const parsed = root.MajorPanoramaModel.parseWorkbook(root.XLSX, root.XLSX.read(bytes, { type: 'array' }))
        draft.parsed = parsed
        if (dropEl && fileCard) {
          dropEl.hidden = true
          fileCard.hidden = false
          fileCard.classList.remove('bad')
          if (fileName) fileName.textContent = file.name
          if (fileInfo) fileInfo.textContent = `${formatSize(file.size)} · 识别到 ${parsed.nodes.length} 个节点、${parsed.edges.length} 条关系`
        }
        this.updateImportPreview()
      } catch (err) {
        if (this.draft === draft && draft.token === token) {
          if (dropEl && fileCard) {
            dropEl.hidden = true
            fileCard.hidden = false
            fileCard.classList.add('bad')
            if (fileName) fileName.textContent = file.name
            if (fileInfo) fileInfo.textContent = err?.message || '读取失败'
          }
          this.setDialogMessage(err?.message || '模板解析失败，请检查文件格式。')
        }
      }
    }

    updateImportPreview() {
      const dlg = this.dialog
      const draft = this.draft
      if (!dlg || draft?.kind !== 'import' || !draft.parsed) return
      const modeInput = dlg.querySelector?.('[name="panorama-applymode"]:checked')
      const mode = draft.hasData ? (modeInput?.value || 'update') : 'replace'
      draft.mode = mode
      const curData = draft.hasData ? this.currentGraphData() : { nodes: [], edges: [] }
      const result = root.MajorPanoramaModel.previewImport(curData, draft.parsed, mode)
      draft.result = result
      const previewEl = dlg.querySelector?.('.mpr-preview')
      if (previewEl) {
        const s = result.stats
        const summaryHtml = mode === 'replace' && draft.hasData
          ? `当前图谱将被<b>替换</b>为文件内容：共 <b>${s.nodeCount}</b> 个节点、<b>${s.edgeCount}</b> 条关系。`
          : !draft.hasData
            ? `将导入并新建全景图谱：共 <b>${s.nodeCount}</b> 个节点、<b>${s.edgeCount}</b> 条关系。`
            : `补充与更新预览：新增 <b>${s.addedNodes}</b> 个节点、更新 <b>${s.updatedNodes}</b> 个节点、新增 <b>${s.addedEdges}</b> 条关系（合并后共 ${s.nodeCount} 个节点、${s.edgeCount} 条关系）。`
        previewEl.innerHTML =
          `<div class="cxsum">${summaryHtml}` +
          (result.issues.length
            ? `<details class="warns" open><summary>${result.issues.length} 条记录需关注</summary><ul>${result.issues.map(i => `<li>${esc(i)}</li>`).join('')}</ul></details>`
            : '') +
          `</div>`
      }
      const actions = dlg.querySelector?.('.df-actions')
      if (actions) {
        const isDanger = mode === 'replace' && draft.hasData
        const btnLabel = !draft.hasData ? '确认导入并新建' : isDanger ? '确认覆盖' : '确认导入'
        actions.innerHTML =
          `<button type="button" class="btn-sec" data-panorama-action="cancel">取消</button>` +
          `<button type="button" class="btn-pri${isDanger ? ' danger' : ''}" data-panorama-action="apply-import"${result.changed ? '' : ' disabled'}>${btnLabel}</button>`
      }
      const note = dlg.querySelector?.('.mpr-foot-note')
      if (note) {
        note.hidden = false
        note.textContent = !result.changed
          ? '这次导入不会改变图谱'
          : mode === 'replace' && draft.hasData
            ? '覆盖后将按文件内容重建图谱'
            : '确认后写入专业全景图谱'
      }
      this.setDialogMessage('')
    }

    confirmApplyImport() {
      const draft = this.draft
      if (!draft?.result?.changed) return
      const next = { nodes: draft.result.nodes, edges: draft.result.edges }
      const msg = draft.mode === 'replace' ? '已按导入模板覆盖更新全景图谱' : `已导入更新（新增 ${draft.result.stats.addedNodes} 个节点，新增 ${draft.result.stats.addedEdges} 条关系）`
      this.closeDialog()
      this.applyPanoramaData(next, { refit: true, toast: msg })
    }

    /* ---------- AI 智能生成 / 增量优化弹窗（统一浅色平台规范） ---------- */
    openAiDialog() {
      if (this.readOnly) return
      const curData = this.currentGraphData()
      const hasGraph = !this.initialized && curData.nodes.length > 0
      const modeSection = hasGraph
        ? `<section class="fs gai-mode-section"><h4>生成方式</h4>` +
            `<div class="gai-modes" role="radiogroup" aria-label="生成方式">` +
              `<button type="button" role="radio" class="gai-mode-card" data-panorama-action="ai-mode" data-mode="incremental" aria-checked="true">` +
                `<span class="gai-mode-top"><span class="gai-radio-dot" aria-hidden="true"></span><strong>基于当前图谱修改</strong><span class="gai-badge is-recommend">推荐</span></span>` +
                `<small>${this.courseJobOnly ? '保留现有岗课对接结构，结合新资料或要求做局部增补、优化与归并' : '保留现有八层全景结构，结合新资料或要求做局部增补、优化与归并'}</small>` +
              `</button>` +
              `<button type="button" role="radio" class="gai-mode-card is-overwrite" data-panorama-action="ai-mode" data-mode="overwrite" aria-checked="false">` +
                `<span class="gai-mode-top"><span class="gai-radio-dot" aria-hidden="true"></span><strong>全新覆盖生成</strong><span class="gai-badge is-overwrite">覆盖</span></span>` +
                `<small>${this.courseJobOnly ? '按专业完整数据重新生成完整八层全景图谱（含培养目标与毕业要求）' : '忽略当前手工调整，按专业基础数据重新生成完整八层全景图谱'}</small>` +
              `</button>` +
            `</div>` +
          `</section>` +
          `<section class="fs gai-scope-section"><h4>修改范围约束</h4>` +
            `<div class="gai-scopes" role="radiogroup" aria-label="修改范围约束">` +
              `<label class="gai-scope-option" data-checked="true"><input type="radio" name="panorama-ai-scope" value="append" checked><span>仅增补与补全层级（不删改现有节点）</span></label>` +
              `<label class="gai-scope-option" data-checked="false"><input type="radio" name="panorama-ai-scope" value="adjust"><span>允许调整 / 合并已有节点</span></label>` +
            `</div>` +
          `</section>`
        : ''

      const body =
        modeSection +
        `<section class="fs"><h4>上传附件 <em>可选 · 培养方案、产业调研报告、课程大纲、岗位说明等</em></h4>` +
          `<label class="drop mpr-dropzone">${icon('upload', 26)}` +
            `<strong>产业调研报告/培养方案/课程大纲等</strong>` +
            `<i>拖拽文件到这里，或 <u>点击上传</u>（支持 PDF、Word、Excel、PPT、TXT、MD，最多 5 份，单个不超过 10MB）</i>` +
            `<input type="file" name="panorama-materials" multiple accept=".pdf,.doc,.docx,.ppt,.pptx,.xlsx,.xls,.txt,.md">` +
          `</label>` +
          `<div class="mpr-file-list" aria-live="polite"></div>` +
        `</section>` +
        `<section class="fs"><h4 class="gai-req-head">${hasGraph ? '修改要求 <em>可选 · 告诉 AI 你希望如何增补或优化</em>' : '补充要求 <em>可选 · 告诉 AI 你希望重点覆盖的产业或方向</em>'}</h4>` +
          `<textarea name="panorama-focus" rows="3" maxlength="3000" placeholder="${hasGraph ? '例如：结合最新产业调研报告补充 AI 工艺优化相关环节与岗位，并完善对应课程和知识点关联。' : '例如：重点覆盖本专业面向的核心产业链、代表岗位群以及核心课程目标与知识点。'}"></textarea>` +
        `</section>`

      const footer =
        `<p role="alert"></p><span class="note mpr-foot-note">${hasGraph ? '基于当前图谱增量生成，生成后可预览变更再应用' : '将基于专业基础数据与上传资料生成专业全景图谱'}</span>` +
        `<div class="df-actions">` +
          `<button type="button" class="btn-sec" data-panorama-action="cancel">取消</button>` +
          `<button type="button" class="btn-pri" data-panorama-action="${hasGraph ? 'ai-submit' : 'ai-create'}">${hasGraph ? '开始优化' : '开始生成'}</button>` +
        `</div>`

      const dlg = this.createModalDialog(
        'gai-dialog mpr-ai-dialog',
        hasGraph ? 'AI智能生成' : 'AI智能创建',
        hasGraph ? '在现有全景图谱基础上按需增补或优化，保留已沉淀结构' : '依据专业课程、岗位画像与教学资料，生成八层专业全景图谱',
        body,
        footer,
        icon('spark', 20),
      )
      dlg.querySelector?.('.df')?.insertAdjacentHTML?.(
        'beforebegin',
        `<section class="gai-progress" aria-label="图谱生成进度" hidden>` +
          `<div class="gai-progress-main"><div class="gai-orb" aria-hidden="true">${icon('spark', 28)}</div>` +
          `<ol class="gai-steps"></ol><p class="gai-progress-detail" role="status"></p></div></section>` +
        `<section class="gai-overwrite-confirm" aria-label="确认覆盖当前图谱" hidden></section>` +
        `<section class="gai-diff" aria-label="增量修改预览确认" hidden></section>`,
      )

      this.draft = {
        kind: 'ai',
        hasGraph,
        aiMode: hasGraph ? 'incremental' : 'overwrite',
        scope: 'append',
        view: 'form',
        files: [],
        focus: '',
        stage: 0,
        progress: '',
        diff: null,
        selectedDiffIds: new Set(),
      }

      const drop = dlg.querySelector?.('.mpr-dropzone')
      if (drop) {
        drop.addEventListener?.('dragover', e => { e.preventDefault(); drop.classList.add('over') })
        drop.addEventListener?.('dragleave', e => { if (!drop.contains?.(e.relatedTarget)) drop.classList.remove('over') })
        drop.addEventListener?.('drop', e => {
          e.preventDefault()
          drop.classList.remove('over')
          if (e.dataTransfer?.files?.length) this.addAiMaterials(e.dataTransfer.files)
        })
      }
      this.updateAiDialog()
    }

    addAiMaterials(fileList) {
      if (this.draft?.kind !== 'ai') return
      const incoming = Array.from(fileList || [])
      if (!incoming.length) return
      const next = [...(this.draft.files || [])]
      let warn = ''
      for (const file of incoming) {
        if (file.size > 10 * 1024 * 1024) {
          warn = `${file.name} 超过 10 MB。`
          continue
        }
        if (next.some(item => item.name === file.name && item.size === file.size)) continue
        if (next.length >= 5) {
          warn = '最多添加 5 份参考资料。'
          break
        }
        next.push(file)
      }
      this.draft.files = next
      this.setDialogMessage(warn)
      this.renderAiMaterials()
    }

    renderAiMaterials() {
      if (this.draft?.kind !== 'ai') return
      const files = this.draft.files || []
      const listEl = this.dialog?.querySelector?.('.mpr-file-list')
      const titleEl = this.dialog?.querySelector?.('.mpr-dropzone strong')
      if (titleEl) {
        titleEl.textContent = files.length ? `已添加 ${files.length} 份资料，可继续添加` : '产业调研报告/培养方案/课程大纲等'
      }
      if (!listEl) return
      listEl.innerHTML = files
        .map((file, idx) => {
          const ext = (file.name.split('.').pop() || 'FILE').toLowerCase()
          return (
            `<div class="mpr-file-item">` +
              `<span class="ft" style="background:${TYPE_COLOR[ext] || '#8590ab'}">${esc(ext.toUpperCase().slice(0, 4))}</span>` +
              `<span class="fn" title="${esc(file.name)}">${esc(file.name)}</span>` +
              `<small class="fz">${formatSize(file.size)}</small>` +
              `<button type="button" class="mpr-file-remove" data-panorama-action="remove-material" data-index="${idx}" aria-label="移除 ${esc(file.name)}">✕</button>` +
            `</div>`
          )
        })
        .join('')
    }

    async readAiMaterials(rawFiles = []) {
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
        try {
          if (typeof file.text === 'function' && /\.(txt|md)$/i.test(file.name)) {
            out.push({ name: file.name, text: await file.text() })
            continue
          }
        } catch {}
        out.push({ name: file.name, text: '' })
      }
      return out
    }

    renderOverwriteConfirm() {
      const container = this.dialog?.querySelector?.('.gai-overwrite-confirm')
      if (!container) return
      const curData = this.currentGraphData()
      const courseCount = curData.nodes.filter(n => n.layer === 5).length
      const majorName = this.input?.majorName || this.scopeMajor || '当前专业'
      container.innerHTML =
        `<div class="gai-confirm-card">` +
          `<div class="gai-confirm-banner"><span class="gai-confirm-badge">高风险覆盖提示</span>` +
          `<strong>即将全量替换「${esc(majorName)}」当前专业全景图谱</strong></div>` +
          `<div class="gai-confirm-stats">` +
            `<span><b>${curData.nodes.length}</b> 个节点</span>` +
            `<span><b>${curData.edges.length}</b> 条关系</span>` +
            `<span><b>${courseCount}</b> 门课程</span>` +
          `</div>` +
          `<p>选择「全新覆盖生成」将清除当前手工调整与增量节点，依据专业基础数据重新构建完整八层全景图谱。</p>` +
          `<p class="gai-confirm-tip">如果仅需补充新节点或局部归并优化，建议点击「返回修改」并选用「基于当前图谱修改」。</p>` +
        `</div>`
    }

    renderIncrementalDiff() {
      const container = this.dialog?.querySelector?.('.gai-diff')
      const diff = this.draft?.diff
      if (!container || !diff) return
      const selected = this.draft.selectedDiffIds
      const items = diff.items || []
      const existingScrollTop = container.querySelector?.('.gai-diff-groups')?.scrollTop || 0
      const addItems = items.filter(i => i.type === 'add-node')
      const optItems = items.filter(i => i.type === 'optimize-node')
      const edgeItems = items.filter(i => i.type === 'add-edge')
      const totalSelected = items.filter(i => selected.has(i.id)).length
      const allChecked = items.length > 0 && totalSelected === items.length
      const groups = [
        { type: 'add-node', title: '新增全景节点', badge: '+', tone: 'add', items: addItems },
        { type: 'optimize-node', title: '节点优化与合并', badge: '~', tone: 'opt', items: optItems },
        { type: 'add-edge', title: '跨层关联补全', badge: '+', tone: 'rel', items: edgeItems },
      ].filter(g => g.items.length > 0)

      const renderItem = item => {
        const checked = selected.has(item.id)
        if (item.type === 'add-node') {
          return (
            `<label class="gai-diff-item" data-selected="${checked}">` +
              `<input type="checkbox" data-mpr-diff-item="${esc(item.id)}" ${checked ? 'checked' : ''}>` +
              `<div class="gai-diff-item-body">` +
                `<div class="gai-diff-item-top"><span class="gai-diff-tag is-add">+ 新增</span><strong>${esc(item.nodeName)}</strong>` +
                `<span class="gai-diff-domain">${esc(item.layerName || '')}</span></div>` +
              `</div>` +
            `</label>`
          )
        }
        if (item.type === 'add-edge') {
          return (
            `<label class="gai-diff-item" data-selected="${checked}">` +
              `<input type="checkbox" data-mpr-diff-item="${esc(item.id)}" ${checked ? 'checked' : ''}>` +
              `<div class="gai-diff-item-body">` +
                `<div class="gai-diff-item-top"><span class="gai-diff-tag is-rel">+ 关联</span>` +
                `<span class="gai-diff-domain">${esc(`${item.fromLayerName || ''} → ${item.toLayerName || ''}`)}</span></div>` +
                `<div class="gai-diff-rel-line" aria-label="${esc(`${item.fromLabel}（${item.fromLayerName}） → ${item.toLabel}（${item.toLayerName}）`)}">` +
                  `<span class="gai-diff-rel-node"><strong>${esc(item.fromLabel)}</strong><small>${esc(item.fromLayerName || '')}</small></span>` +
                  `<span class="gai-diff-rel-arrow" aria-hidden="true">→</span>` +
                  `<span class="gai-diff-rel-node"><strong>${esc(item.toLabel)}</strong><small>${esc(item.toLayerName || '')}</small></span>` +
                `</div>` +
              `</div>` +
            `</label>`
          )
        }
        const beforeText = item.kind === 'merge' ? (item.beforeNames || []).join(' + ') : item.beforeName
        return (
          `<label class="gai-diff-item" data-selected="${checked}">` +
            `<input type="checkbox" data-mpr-diff-item="${esc(item.id)}" ${checked ? 'checked' : ''}>` +
            `<div class="gai-diff-item-body">` +
              `<div class="gai-diff-item-top"><span class="gai-diff-tag is-opt">${item.kind === 'merge' ? '~ 合并' : '~ 优化'}</span>` +
              `<span class="gai-diff-domain">${esc(item.layerName || '')}</span></div>` +
              `<div class="gai-diff-compare"><span class="gai-diff-before">${esc(beforeText)}</span><span class="gai-diff-arrow" aria-hidden="true">→</span><span class="gai-diff-after">${esc(item.afterName)}</span></div>` +
            `</div>` +
          `</label>`
        )
      }

      container.innerHTML =
        `<div class="gai-diff-summary"><div class="gai-diff-stats">` +
          `<span class="gai-diff-pill is-add">+${addItems.length} 新增节点</span>` +
          `${diff.scope === 'adjust' ? `<span class="gai-diff-pill is-opt">~${optItems.length} 节点优化</span>` : '<span class="gai-diff-pill is-guard">现有节点零删改</span>'}` +
          `${edgeItems.length ? `<span class="gai-diff-pill is-rel">+${edgeItems.length} 跨层关联</span>` : ''}` +
        `</div><label class="gai-diff-select-all"><input type="checkbox" data-mpr-diff-all ${allChecked ? 'checked' : ''}>` +
          `<span>全选（已选 ${totalSelected} / ${items.length} 项）</span></label></div>` +
        `<div class="gai-diff-groups">${groups.length ? groups.map(g => {
          const gSel = g.items.filter(i => selected.has(i.id)).length
          const gAll = gSel === g.items.length
          return `<section class="gai-diff-group"><header class="gai-diff-group-head">` +
            `<label class="gai-diff-group-check"><input type="checkbox" data-mpr-diff-group="${g.type}" ${gAll ? 'checked' : ''}>` +
            `<strong>${g.title}</strong></label>` +
            `<small>已选 ${gSel} / ${g.items.length}</small></header>` +
            `<div class="gai-diff-list">${g.items.map(renderItem).join('')}</div></section>`
        }).join('') : '<p class="gai-diff-empty">未检测到可增量应用的新增或优化项，请返回调整修改要求或补充附件。</p>'}</div>`

      const groupsScroller = container.querySelector?.('.gai-diff-groups')
      if (groupsScroller && existingScrollTop > 0) groupsScroller.scrollTop = existingScrollTop

      const allBox = container.querySelector('[data-mpr-diff-all]')
      if (allBox) allBox.indeterminate = totalSelected > 0 && totalSelected < items.length
      for (const g of groups) {
        const gSel = g.items.filter(i => selected.has(i.id)).length
        const gBox = container.querySelector(`[data-mpr-diff-group="${g.type}"]`)
        if (gBox) gBox.indeterminate = gSel > 0 && gSel < g.items.length
      }
    }

    updateAiDialog() {
      const dlg = this.dialog
      const draft = this.draft
      if (!dlg || draft?.kind !== 'ai') return
      const busy = Boolean(this.job)
      const isIncremental = draft.hasGraph && draft.aiMode === 'incremental'
      const currentView = busy ? 'generating' : (draft.view || 'form')
      dlg.dataset.aiView = currentView
      dlg.toggleAttribute?.('data-generating', busy)

      const titleEl = dlg.querySelector?.('.dh h3')
      const subEl = dlg.querySelector?.('.dh .mpr-dialog-sub')
      if (titleEl) {
        if (currentView === 'preview') titleEl.textContent = '增量修改预览确认'
        else if (currentView === 'confirm-overwrite') titleEl.textContent = '确认覆盖当前图谱？'
        else titleEl.textContent = draft.hasGraph ? 'AI智能生成' : 'AI智能创建'
      }
      if (subEl) {
        if (currentView === 'preview') subEl.textContent = `已生成 ${draft.diff?.items?.length || 0} 项增量建议，请勾选要采纳的修改，未涉及的现有结构将完整保留`
        else if (currentView === 'confirm-overwrite') subEl.textContent = '全新覆盖生成将替换当前图谱中的全部节点与关联关系'
        else if (!draft.hasGraph) subEl.textContent = '依据专业课程、岗位画像与教学资料，生成八层专业全景图谱'
        else if (isIncremental) subEl.textContent = '在现有全景图谱基础上按需增补或优化，保留已沉淀结构'
        else subEl.textContent = '忽略当前手工调整，按专业基础数据重新生成完整八层全景图谱'
      }

      if (draft.hasGraph) {
        dlg.querySelectorAll?.('[data-panorama-action="ai-mode"]')?.forEach(card => {
          card.setAttribute('aria-checked', String(card.dataset.mode === draft.aiMode))
          card.disabled = busy
        })
        const scopeSection = dlg.querySelector?.('.gai-scope-section')
        if (scopeSection) {
          scopeSection.hidden = !isIncremental
          scopeSection.querySelectorAll?.('[name="panorama-ai-scope"]')?.forEach(input => {
            const checked = input.value === draft.scope
            input.checked = checked
            input.disabled = busy
            input.closest?.('.gai-scope-option')?.setAttribute('data-checked', String(checked))
          })
        }
        const reqHead = dlg.querySelector?.('.gai-req-head')
        if (reqHead) {
          reqHead.innerHTML = isIncremental
            ? '修改要求 <em>可选 · 告诉 AI 你希望如何增补或优化</em>'
            : '补充要求 <em>可选 · 告诉 AI 你希望如何组织</em>'
        }
      }

      const body = dlg.querySelector?.('.db')
      const foot = dlg.querySelector?.('.df')
      const prog = dlg.querySelector?.('.gai-progress')
      const conf = dlg.querySelector?.('.gai-overwrite-confirm')
      const diff = dlg.querySelector?.('.gai-diff')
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
        const steps = ['解析当前全景图谱与参考资料', '识别产业、岗位与课程体系缺口', '校验修改范围约束与跨层连线', '生成增量变更预览方案']
        const ol = prog.querySelector?.('.gai-steps')
        if (ol) {
          ol.innerHTML = steps
            .map((label, idx) => `<li data-state="${idx < draft.stage ? 'done' : idx === draft.stage ? 'active' : 'wait'}"${idx === draft.stage ? ' aria-current="step"' : ''}>${label}</li>`)
            .join('')
        }
        const detail = prog.querySelector?.('.gai-progress-detail')
        if (detail) detail.textContent = draft.progress || ''
        return
      }

      const note = dlg.querySelector?.('.mpr-foot-note')
      const actions = dlg.querySelector?.('.df-actions')
      const errText = dlg.querySelector?.('[role="alert"]')?.textContent || ''
      if (note) {
        note.classList?.remove('is-info', 'is-warn')
        if (!draft.hasGraph) {
          note.textContent = '将基于专业基础数据与上传资料生成专业全景图谱'
          note.classList?.add('is-info')
        } else if (currentView === 'form') {
          const cnt = this.currentGraphData().nodes.length
          note.textContent = isIncremental
            ? '基于当前图谱增量生成，生成后可预览变更再应用'
            : `将完全覆盖当前图谱（现有 ${cnt} 个节点将被替换）`
          note.classList?.add(isIncremental ? 'is-info' : 'is-warn')
        } else if (currentView === 'confirm-overwrite') {
          note.textContent = '覆盖操作不可撤销，请确认'
          note.classList?.add('is-warn')
        } else if (currentView === 'preview') {
          const selCount = (draft.diff?.items || []).filter(i => draft.selectedDiffIds.has(i.id)).length
          note.textContent = selCount > 0 ? '未涉及的现有节点与关系将完整保留' : '请至少勾选 1 项变更后再应用'
          note.classList?.add(selCount > 0 ? 'is-info' : 'is-warn')
        }
        note.hidden = Boolean(errText)
      }
      if (actions) {
        if (!draft.hasGraph) {
          actions.innerHTML =
            `<button type="button" class="btn-sec" data-panorama-action="cancel">取消</button>` +
            `<button type="button" class="btn-pri" data-panorama-action="ai-create">开始生成</button>`
        } else if (currentView === 'form') {
          actions.innerHTML =
            `<button type="button" class="btn-sec" data-panorama-action="cancel">取消</button>` +
            `<button type="button" class="btn-pri${isIncremental ? '' : ' danger'}" data-panorama-action="ai-submit">${isIncremental ? '开始优化' : '覆盖生成'}</button>`
        } else if (currentView === 'confirm-overwrite') {
          actions.innerHTML =
            `<button type="button" class="btn-sec" data-panorama-action="overwrite-back">返回修改</button>` +
            `<button type="button" class="btn-pri danger" data-panorama-action="confirm-overwrite">确认覆盖生成</button>`
        } else if (currentView === 'preview') {
          const selCount = (draft.diff?.items || []).filter(i => draft.selectedDiffIds.has(i.id)).length
          actions.innerHTML =
            `<button type="button" class="btn-sec" data-panorama-action="diff-back">返回调整</button>` +
            `<button type="button" class="btn-pri" data-panorama-action="diff-apply"${selCount > 0 ? '' : ' disabled'}>应用所选修改${selCount > 0 ? ` (${selCount})` : ''}</button>`
        }
      }
    }

    async runAiCreate() {
      const draft = this.draft
      if (draft?.kind !== 'ai' || this.job) return
      const focus = this.dialog?.querySelector?.('[name="panorama-focus"]')?.value?.trim() || draft.focus || ''
      const rawFiles = draft.files || []
      const hasExtra = Boolean(focus || rawFiles.length)
      if (!hasExtra || !root.MajorPanoramaModel?.generateIncremental) {
        this.closeDialog()
        this.generatePanorama('all')
        return
      }
      const controller = new AbortController()
      this.job = controller
      draft.focus = focus
      draft.stage = 0
      draft.progress = '正在解析专业基础数据与上传资料…'
      this.setDialogMessage('')
      this.updateAiDialog()
      try {
        const materials = await this.readAiMaterials(rawFiles)
        if (this.job !== controller || this.draft !== draft) return
        const base = this.baseModel || { nodes: [], edges: [] }
        if (!base.nodes.length) {
          this.job = null
          this.closeDialog()
          this.generatePanorama('all')
          return
        }
        const diff = await root.MajorPanoramaModel.generateIncremental(
          base,
          {
            major: this.input?.majorName || this.scopeMajor || '',
            scope: 'append',
            requirements: focus,
            materials,
            industryEnabled: this.input?.industryEnabled !== false,
          },
          {
            signal: controller.signal,
            delayMs: 90,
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
        const applied = root.MajorPanoramaModel.applyIncrementalDiff(base, diff, diff.items.map(i => i.id))
        this.closeDialog()
        this.applyPanoramaData({ nodes: applied.nodes, edges: applied.edges }, {
          refit: true,
          toast: `已生成专业全景图谱（补充 ${applied.summary.addedNodes} 个节点）`,
        })
      } catch (err) {
        if (this.job !== controller || this.draft !== draft) return
        this.job = null
        this.closeDialog()
        this.generatePanorama('all')
      }
    }

    async runAiIncremental() {
      const draft = this.draft
      if (!draft?.hasGraph || this.job) return
      const controller = new AbortController()
      this.job = controller
      const focus = this.dialog?.querySelector?.('[name="panorama-focus"]')?.value?.trim() || draft.focus || ''
      draft.focus = focus
      draft.stage = 0
      draft.progress = '正在解析当前全景图谱与参考资料…'
      this.setDialogMessage('')
      this.updateAiDialog()
      try {
        const materials = await this.readAiMaterials(draft.files || [])
        if (this.job !== controller || this.draft !== draft) return
        const modState = this.getModuleDataState()
        const diff = await root.MajorPanoramaModel.generateIncremental(
          this.currentGraphData(),
          {
            major: this.input?.majorName || this.scopeMajor || '',
            scope: draft.scope,
            requirements: focus,
            materials,
            industryEnabled: (this.input?.industryEnabled !== false) && modState.industry,
            majorEnabled: !this.courseJobOnly && modState.major,
            courseEnabled: modState.course,
          },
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
      } catch (err) {
        if (this.job !== controller || this.draft !== draft) return
        this.job = null
        draft.view = 'form'
        draft.stage = 0
        draft.progress = ''
        this.updateAiDialog()
        this.setDialogMessage(err?.message || '增量分析失败，请重试。')
      }
    }

    applyAiIncrementalChanges() {
      const draft = this.draft
      if (!draft?.diff || this.job) return
      const selectedIds = [...draft.selectedDiffIds]
      if (!selectedIds.length) {
        this.setDialogMessage('请至少勾选 1 项变更后再应用。')
        return
      }
      try {
        const res = root.MajorPanoramaModel.applyIncrementalDiff(this.currentGraphData(), draft.diff, selectedIds)
        const optTotal = res.summary.optimizedNodes + res.summary.mergedNodes
        const parts = []
        if (res.summary.addedNodes) parts.push(`新增 ${res.summary.addedNodes}`)
        if (optTotal) parts.push(`优化 ${optTotal}`)
        if (res.summary.addedEdges) parts.push(`关联 ${res.summary.addedEdges}`)
        const toast = `已应用增量修改（${parts.join('，') || '无变更'}）`
        this.closeDialog()
        this.applyPanoramaData({ nodes: res.nodes, edges: res.edges }, { refit: true, toast })
      } catch (err) {
        this.setDialogMessage(err?.message || '应用增量修改失败，请重试。')
      }
    }

    onInput = event => {
      if (this.draft?.kind === 'ai' && event.target?.name === 'panorama-focus') {
        this.draft.focus = event.target.value
      }
    }

    onChange = event => {
      if (this.readOnly) return
      const el = event.target
      if (!el) return
      if (el.name === 'panorama-materials') {
        const files = [...(el.files || [])]
        el.value = ''
        this.addAiMaterials(files)
      } else if (el.name === 'panorama-workbook') {
        void this.readImportWorkbook(el.files?.[0])
      } else if (el.name === 'panorama-applymode' && this.draft?.parsed) {
        this.updateImportPreview()
      } else if (el.name === 'panorama-ai-scope' && this.draft?.hasGraph) {
        this.draft.scope = el.value === 'adjust' ? 'adjust' : 'append'
        this.updateAiDialog()
      } else if (el.matches?.('[data-mpr-diff-item]') && this.draft?.diff) {
        const idVal = el.getAttribute('data-mpr-diff-item')
        if (el.checked) this.draft.selectedDiffIds.add(idVal)
        else this.draft.selectedDiffIds.delete(idVal)
        this.updateAiDialog()
      } else if (el.matches?.('[data-mpr-diff-group]') && this.draft?.diff) {
        const gType = el.getAttribute('data-mpr-diff-group')
        for (const item of this.draft.diff.items.filter(i => i.type === gType)) {
          if (el.checked) this.draft.selectedDiffIds.add(item.id)
          else this.draft.selectedDiffIds.delete(item.id)
        }
        this.updateAiDialog()
      } else if (el.matches?.('[data-mpr-diff-all]') && this.draft?.diff) {
        if (el.checked) this.draft.selectedDiffIds = new Set(this.draft.diff.items.map(i => i.id))
        else this.draft.selectedDiffIds.clear()
        this.updateAiDialog()
      }
    }

    onClick = event => {
      const target = event.target?.closest?.('button')
      if (!target || !this.contains(target)) return
      const action = target.dataset.panoramaAction
      if (action === 'initialize') return this.openInitDialog()
      if (action === 'cancel') return this.closeDialog()
      if (action === 'confirm-initialize') return this.confirmInitialize()
      if (action === 'generate') return this.openAiDialog()
      if (action === 'import') return this.openImportDialog()
      if (action === 'course-job') return this.generatePanorama('industry,course')
      if (action === 'download-template') return this.downloadImportTemplate()
      if (action === 'export-current-excel') return this.exportTemplateData()
      if (action === 'reselect-workbook') {
        if (this.draft?.kind !== 'import') return
        this.draft.parsed = null
        this.draft.result = null
        const dropEl = this.dialog?.querySelector?.('.mpr-imp-drop')
        const fileCard = this.dialog?.querySelector?.('[data-mpr-imp-file]')
        if (dropEl) dropEl.hidden = false
        if (fileCard) fileCard.hidden = true
        this.dialog?.querySelector?.('.mpr-preview')?.replaceChildren?.()
        const applyBtn = this.dialog?.querySelector?.('[data-panorama-action="apply-import"]')
        if (applyBtn) applyBtn.disabled = true
        this.dialog?.querySelector?.('input[name="panorama-workbook"]')?.click?.()
        return
      }
      if (action === 'apply-import') return this.confirmApplyImport()
      if (action === 'remove-material') {
        if (this.draft?.kind !== 'ai') return
        const idx = Number(target.dataset.index)
        if (Number.isInteger(idx)) this.draft.files.splice(idx, 1)
        this.setDialogMessage('')
        return this.renderAiMaterials()
      }
      if (action === 'ai-mode') {
        if (!this.draft?.hasGraph || this.job) return
        this.draft.aiMode = target.dataset.mode === 'overwrite' ? 'overwrite' : 'incremental'
        this.setDialogMessage('')
        this.updateAiDialog()
        return
      }
      if (action === 'ai-submit') {
        if (!this.draft?.hasGraph || this.job) return
        if (this.draft.aiMode === 'incremental') return void this.runAiIncremental()
        this.draft.view = 'confirm-overwrite'
        this.setDialogMessage('')
        this.updateAiDialog()
        return
      }
      if (action === 'ai-create') return void this.runAiCreate()
      if (action === 'overwrite-back' || action === 'diff-back') {
        if (!this.draft?.hasGraph || this.job) return
        this.draft.view = 'form'
        this.setDialogMessage('')
        this.updateAiDialog()
        return
      }
      if (action === 'confirm-overwrite') {
        if (!this.draft?.hasGraph || this.job) return
        const base = this.baseModel || this.model || { nodes: [], edges: [] }
        this.closeDialog()
        this.applyPanoramaData({ nodes: base.nodes, edges: base.edges }, { clearEdits: true, restoreFull: true, refit: true, toast: '已重新生成完整全景图谱' })
        return
      }
      if (action === 'diff-apply') return this.applyAiIncrementalChanges()

      if (target.classList?.contains('panorama-theme')) {
        root.MajorGraphPresentation.set(this.dataset.theme === 'dark' ? 'light' : 'dark', this, target)
      } else if (target.dataset.panoramaView && target.dataset.panoramaView !== this.view && !this.initialized) {
        selectedByScope.set(this.scope, target.dataset.panoramaView)
        this.show(target.dataset.panoramaView, true)
      }
    }
    sendTheme() {
      this.frame?.contentWindow?.postMessage({ type: 'major-engine:theme', theme: this.dataset.theme }, '*')
    }
    onFrame = () => {
      this.frameLoaded = true
      this.sendTheme()
      if (!this.initialized && this.view === 'cards' && this.scope) {
        root.MajorGraphPresentation.enter(this, this.frameShell, this.scope, 'cards')
      }
    }
    update() {
      if (!this.input) return
      const context = root.KnowledgeDomainContext.build(new URL(location.href), {
        selection: 'knowledge-domain',
        catalogAvailable: this.input.catalogAvailable,
        majorName: this.input.majorName,
        schoolName: this.input.schoolName,
      })
      this.scope = context.scope
      this.scopeMajor = context.major || this.input.majorName || ''
      const isBio = String(context.major || '').trim().replace(/专业$/, '') === '生物制造'
      const bioPanorama = isBio ? root.FutureLearningCenterData?.panoramaModel : null
      this.baseModel = bioPanorama
        ? (this.input.catalogAvailable !== false ? bioPanorama : { nodes: [], edges: [] })
        : root.MajorPanoramaModel.build(context.ownCatalogue ? {
            ...this.input,
            catalogue: root.TalentPlanData,
            outlines: context.curriculumRevision ? context.courses : [],
          } : null)
      this._filteredBaseModel = null
      this._filteredBaseSource = null
      this._filteredBaseSig = ''
      this.moduleState = { industry: true, major: true, course: true }
      this.courseJobOnly = false
      this.hasCustomEdits = false
      this.initialized = false
      this.relationsMode = 'all'
      let hasCustomModuleState = false
      if (!this.readOnly && this.storageKey) {
        try {
          const saved = root.localStorage.getItem(this.storageKey)
          if (saved === initializedRecord) {
            this.initialized = true
          } else if (saved === courseJobRecord && this.input.industryEnabled !== false) {
            this.moduleState = { industry: true, major: false, course: true }
            this.courseJobOnly = true
            this.relationsMode = 'industry,course'
            hasCustomModuleState = true
          } else if (saved) {
            const parsed = JSON.parse(saved)
            if (parsed && typeof parsed.modules === 'object' && parsed.modules) {
              const m = {
                industry: parsed.modules.industry !== false,
                major: parsed.modules.major !== false,
                course: parsed.modules.course !== false,
              }
              this.moduleState = m
              this.courseJobOnly = m.industry && !m.major && m.course
              this.relationsMode = 'all'
              hasCustomModuleState = !(m.industry && m.major && m.course)
            }
          }
        } catch {}
      }
      const activeBase = this.getActiveBaseModel()
      this.model = activeBase
      if (!this.readOnly && this.editStorageKey && typeof root.MajorPanoramaRelations?.applyPatch === 'function') {
        try {
          const rawPatch = root.localStorage.getItem(this.editStorageKey)
          if (rawPatch) {
            const patch = JSON.parse(rawPatch)
            const patched = root.MajorPanoramaRelations.applyPatch(activeBase, patch)
            if (patched && Array.isArray(patched.nodes) && Array.isArray(patched.edges)) {
              this.model = { ...activeBase, nodes: patched.nodes, edges: patched.edges }
              this.hasCustomEdits = true
            }
          }
        } catch {}
      }
      this.defaultView = (this.model.nodes.length > 0 || hasCustomModuleState) ? 'relations' : 'cards'
      const courseJobBtn = this.emptyState?.querySelector?.('[data-panorama-action="course-job"]')
      if (courseJobBtn) courseJobBtn.hidden = this.input.industryEnabled === false
      this.renderer?.destroy()
      this.renderer = null
      const initialView = hasCustomModuleState
        ? 'relations'
        : (selectedByScope.get(this.scope) || this.defaultView)
      this.show(initialView)
    }
    show(view, animate = false) {
      this.view = view
      const modeGroup = this.header?.querySelector?.('.panorama-mode')
      const sumEl = this.header?.querySelector?.('.panorama-sum')
      const actionsEl = this.header?.querySelector?.('.panorama-header-actions')
      if (this.initialized) {
        if (this.header) this.header.hidden = this.readOnly
        if (modeGroup) modeGroup.hidden = true
        if (sumEl) sumEl.hidden = false
        if (actionsEl) actionsEl.hidden = false
        if (this.frameShell) this.frameShell.hidden = true
        this.relations.hidden = true
        if (this.emptyState) this.emptyState.hidden = false
        this.emitDataState()
        return
      }
      if (this.header) this.header.hidden = view === 'relations'
      if (modeGroup) modeGroup.hidden = view === 'relations'
      if (sumEl) sumEl.hidden = true
      if (actionsEl) actionsEl.hidden = view === 'relations'
      if (this.emptyState) this.emptyState.hidden = true
      this.emitDataState()
      this.header?.querySelectorAll?.('[data-panorama-view]')?.forEach(button => {
        button.setAttribute('aria-pressed', String(button.dataset.panoramaView === view))
      })
      if (this.frameShell) this.frameShell.hidden = view !== 'cards'
      this.relations.hidden = view !== 'relations'
      if (view === 'relations' && !this.renderer) {
        const intro = this.model.nodes.length > 0 && root.MajorGraphPresentation.first(this, this.scope, 'relations')
        const rawMajor = String(this.input.majorName || '').trim()
        this.renderer = root.MajorPanoramaRelations.mount(this.relations, {
          ...this.model,
          intro,
          industryEnabled: this.input.industryEnabled,
          initialMode: this.courseJobOnly ? 'industry,course' : (this.relationsMode || 'all'),
          onModeChange: nextKey => {
            if (this.readOnly || !this.storageKey) return
            if (this.courseJobOnly) {
              this.relationsMode = nextKey === 'industry,course' ? 'industry,course' : nextKey
              try { root.localStorage.setItem(this.storageKey, courseJobRecord) } catch {}
              return
            }
            const ms = this.moduleState || { industry: true, major: true, course: true }
            if (!(ms.industry && ms.major && ms.course)) {
              this.relationsMode = nextKey || 'all'
              try { root.localStorage.setItem(this.storageKey, JSON.stringify({ modules: ms })) } catch {}
              return
            }
            this.relationsMode = 'all'
            try { root.localStorage.removeItem(this.storageKey) } catch {}
          },
          title: '专业全景图谱',
          majorName: rawMajor || '',
          showThemeToggle: true,
          theme: this.dataset.theme || 'light',
          onToggleTheme: btn => root.MajorGraphPresentation.set(this.dataset.theme === 'dark' ? 'light' : 'dark', this, btn),
          editable: !this.readOnly,
          hasCustomEdits: Boolean(this.hasCustomEdits),
          onGraphChange: next => {
            if (this.readOnly || !next || !Array.isArray(next.nodes) || !Array.isArray(next.edges)) return
            const base = this.getActiveBaseModel()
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
            this.emitDataState()
          },
          onResetEdits: () => {
            if (this.editStorageKey) {
              try { root.localStorage.removeItem(this.editStorageKey) } catch {}
            }
            const base = this.getActiveBaseModel()
            this.model = base
            this.hasCustomEdits = false
            if (typeof root.setTimeout === 'function') root.setTimeout(() => this.emitDataState(), 0)
            else this.emitDataState()
            return { nodes: base.nodes, edges: base.edges }
          },
          onOpenAi: () => this.openAiDialog(),
          onOpenImport: () => this.openImportDialog(),
          onExportTemplate: ctx => this.exportTemplateData(ctx),
          onExportScreenshot: ctx => void this.exportCurrentScreenshot(ctx),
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
        panel.addEventListener('animationend', () => panel.removeAttribute('data-panorama-enter'), { once: true })
      }
    }
  }
  root.customElements.define('major-panorama', MajorPanorama)
})(globalThis)
