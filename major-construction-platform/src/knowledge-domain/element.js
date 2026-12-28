/* Shared by the standalone page and the Vue workspace. */
;(function (root) {
  if (!root.customElements || root.customElements.get('knowledge-domain-graph')) return

  const escape = value => String(value ?? '').replace(/[&<>"']/g, char => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[char])
  const paths = {
    spark: '<path d="m12 2 2.4 6.6L21 11l-6.6 2.4L12 20l-2.4-6.6L3 11l6.6-2.4L12 2Z" fill="currentColor" stroke="none"/><path d="m20 16 .9 2.1L23 19l-2.1.9L20 22l-.9-2.1L17 19l2.1-.9L20 16Z" fill="currentColor" stroke="none"/>',
    globe: '<circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18"/>',
    template: '<path d="M13 20H5V4h13v9m-4 4h7m-3-3 3 3-3 3"/>',
    close: '<path d="m6 6 12 12M18 6 6 18"/>',
    file: '<path d="M13 3H5v18h14V9l-6-6Z"/><path d="M13 3v6h6M8 14h8m-8 3h5"/>',
    upload: '<path d="M12 16V3m-4 4 4-4 4 4M4 15v5h16v-5"/>',
    search: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 4.5 4.5"/>',
    download: '<path d="M12 3v12m-4-4 4 4 4-4M4 16v5h16v-5"/>',
    down: '<path d="m6 9 6 6 6-6"/>',
    fit: '<path d="M9 4H4v5m11-5h5v5M4 15v5h5m11-5v5h-5"/>',
    zoomIn: '<path d="M12 5v14M5 12h14"/>',
    zoomOut: '<path d="M5 12h14"/>',
    target: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="1.5" fill="currentColor" stroke="none"/><path d="M12 4v3m0 10v3M4 12h3m10 0h3"/>',
    dot: '<circle cx="12" cy="12" r="6" fill="currentColor" stroke="none"/>',
    domains: '<path d="m12 3 9 5-9 5-9-5 9-5Zm-9 9 9 5 9-5M3 16l9 5 9-5"/>',
    domainNode: '<circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="2" fill="currentColor" stroke="none"/><path d="M12 1v3m0 16v3M1 12h3m16 0h3"/>',
    courseNode: '<circle cx="12" cy="12" r="8" opacity=".6"/><circle cx="12" cy="12" r="4.8" fill="currentColor" stroke="none"/>',
    pointNode: '<circle cx="12" cy="12" r="4.5" fill="currentColor" stroke="none"/>',
    connections: '<circle cx="5" cy="12" r="2.5"/><circle cx="19" cy="5" r="2.5"/><circle cx="19" cy="19" r="2.5"/><path d="m7.2 10.9 9.6-4.8m-9.6 7 9.6 4.8"/>',
    sharedDomains: '<circle cx="12" cy="12" r="2.6" fill="currentColor" stroke="none"/><path d="M12 4a8 8 0 0 1 6.9 4M19.5 14.7A8 8 0 0 1 12 20M5.1 16A8 8 0 0 1 8.5 4.8" stroke-width="2"/>',
    moon: '<path d="M20.9 13.3A9 9 0 0 1 10.7 3.1a9 9 0 1 0 10.2 10.2Z"/>',
    right: '<path d="m9 5 7 7-7 7"/>', left: '<path d="m15 5-7 7 7 7"/>',
    edit: '<path d="m4 20 1-5L16 4l4 4L9 19l-5 1Zm10-14 4 4"/>',
    trash: '<path d="M4 6h16m-10 0V3h4v3M6 6l1 15h10l1-15M10 10v7m4-7v7"/>'
  }
  const icon = key => '<svg aria-hidden="true" focusable="false" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round">' + paths[key] + '</svg>'
  const control = (action, label, glyph) => `<button type="button" class="kdg-icon-button" data-act="${action}" title="${label}" aria-label="${label}">${icon(glyph)}</button>`
  const viewSwitch = (action, label, glyph, checked, description = label, disabled = false, count) =>
    `<button type="button" role="switch" class="kdg-view-button" data-act="${action}" aria-checked="${checked}"${disabled ? ' disabled' : ''} title="${description}" aria-label="${description}"${count === undefined ? '' : ' data-point-count="' + count + '" aria-description="' + count + ' 个知识点"'}>${icon(glyph)}<span>${label}</span></button>`
  const pointFilters = { 'cross-course': '跨课程知识点', 'cross-domain': '跨领域知识点' }
  function summarizePointPaths(paths) {
    const counts = new Map()
    let total = 0
    for (const path of paths) {
      total++
      const [course, unit, section] = path.split('/')
      const keys = [path, course + '///', [course, unit, '', ''].join('/')]
      if (section) keys.push([course, unit, section, ''].join('/'))
      for (const key of keys) counts.set(key, (counts.get(key) || 0) + 1)
    }
    return { counts, total }
  }
  const assetBase = (() => {
    try { return new URL('./assets/ai-create/', root.document?.currentScript?.src).href } catch { return './src/knowledge-domain/assets/ai-create/' }
  })()
  const aiAsset = name => assetBase + name
  const aiSteps = ['读取专业课程与附件', '识别专业领域', '抽取课程知识点', '建立跨课程关联']
  const aiIncrementalSteps = ['解析当前图谱结构与参考资料', '识别知识缺口与增补方向', '校验修改范围约束与节点映射', '生成增量变更预览方案']
  const aiDialogIcon = '<svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M10 3l1.9 5.1L17 10l-5.1 1.9L10 17l-1.9-5.1L3 10l5.1-1.9zM18 14.5l.9 2.6 2.6.9-2.6.9-.9 2.6-.9-2.6-2.6-.9 2.6-.9z"/></svg>'
  const aiUploadIcon = '<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 18.5h-.5a4 4 0 0 1-.6-7.95A6 6 0 0 1 17.6 9 4.5 4.5 0 0 1 17.5 18.5H17"/><path d="M12 12.5v8M9 15l3-3 3 3"/></svg>'
  const aiCloseIcon = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>'
  const aiFileTypeColor = { pdf: '#d9483b', doc: '#2f65d0', docx: '#2f65d0', ppt: '#d97230', pptx: '#d97230', xls: '#1f9d6b', xlsx: '#1f9d6b', txt: '#68738f', md: '#68738f' }
  const fileSize = bytes => !Number.isFinite(bytes) ? '' : bytes < 1024 ? bytes + 'B' :
    bytes < 1024 * 1024 ? (bytes / 1024).toFixed(1).replace(/\.0$/, '') + 'k' : (bytes / 1024 / 1024).toFixed(1).replace(/\.0$/, '') + 'M'
  const pageSize = 24
  const themeKey = 'knowledge-domain:theme'
  const courseGroupRecord = '{"courseGroup":true}'
  const initializedRecord = '{"initialized":true}'
  const pager = (count, page, target) => {
    if (count <= pageSize) return ''
    return `<div class="kdg-pager"><button type="button" data-act="${target}-prev" aria-label="上一页" ${page === 0 ? 'disabled' : ''}>${icon('left')}</button><span>${page + 1} / ${Math.ceil(count / pageSize)}</span><button type="button" data-act="${target}-next" aria-label="下一页" ${(page + 1) * pageSize >= count ? 'disabled' : ''}>${icon('right')}</button></div>`
  }
  const pagePart = (items, page) => items.slice(page * pageSize, (page + 1) * pageSize)
  const present = value => typeof value === 'string' && value.trim().length > 0
  const validPoints = points => Array.isArray(points) && points.every(present)
  const validGraph = graph => present(graph?.major) && Array.isArray(graph.courses) && graph.courses.length > 0 && graph.courses.every(
    course => present(course?.name) && Array.isArray(course.topics) && course.topics.every(
      unit => present(unit?.name) && (Array.isArray(unit.points) || Array.isArray(unit.sections)) &&
        (unit.points === undefined || validPoints(unit.points)) &&
        (unit.sections === undefined || (Array.isArray(unit.sections) && unit.sections.every(section => present(section?.name) && validPoints(section.points))))
    )
  )
  function nodeAt(graph, path) {
    if (!Array.isArray(path) || path.length !== 4 || path.some(i => i !== null && (!Number.isInteger(i) || i < 0))) return null
    const [ci, ui, si, pi] = path
    const course = graph?.courses[ci]
    if (!course) return null
    const unit = course.topics[ui]
    const section = unit?.sections?.[si]
    const point = (si === null ? unit : section)?.points?.[pi]
    if ((ui !== null && !unit) || (si !== null && !section) || (pi !== null && !point)) return null
    return { course, unit, section, point, name: point || section?.name || unit?.name || course.name }
  }
  const pathOf = ({ course, topic, section, point }) => [course, topic, section, point]
  const nodeKind = ({ point, section }) => point ? '知识点' : section ? '主题' : '知识单元'
  function reindexRelationPath(path, removed, depth) {
    if (removed.slice(0, depth).some((index, level) => path[level] !== index)) return path
    if (path[depth] === removed[depth]) return null
    if (path[depth] > removed[depth]) {
      const shifted = path.slice()
      shifted[depth]--
      return shifted
    }
    return path
  }
  function graphWithoutNode(graph, path, depth) {
    const updated = JSON.parse(JSON.stringify(graph))
    const { course, unit, section } = nodeAt(updated, path)
    const index = path[depth]
    if (depth === 1) course.topics.splice(index, 1)
    else if (depth === 2) unit.sections.splice(index, 1)
    else {
      const owner = section || unit
      owner.points.splice(index, 1)
      owner.pointSources?.splice(index, 1)
      const shift = position => position > index ? position - 1 : position
      if (owner.editedPoints) owner.editedPoints = owner.editedPoints.filter(position => position !== index).map(shift)
      for (const field of ['pointDomains', 'manualPointDomains', 'pointNotes']) {
        if (!owner[field]) continue
        owner[field] = Object.fromEntries(Object.entries(owner[field])
          .filter(([position]) => Number(position) !== index).map(([position, value]) => [shift(Number(position)), value]))
      }
    }
    if (Array.isArray(updated.relations)) {
      updated.relations = updated.relations.flatMap(edge => {
        if (!nodeAt(graph, edge?.from)?.point || !nodeAt(graph, edge.to)?.point) return []
        const from = reindexRelationPath(edge.from, path, depth)
        const to = reindexRelationPath(edge.to, path, depth)
        return from && to ? [{ ...edge, from, to }] : []
      })
    }
    return updated
  }
  const searchLabel = '搜索课程、知识点、知识领域、培养目标'
  const searchText = value => String(value ?? '').normalize('NFKC').trim().toLowerCase()
  function knowledgeCounts(units) {
    let sections = 0, points = 0
    for (const unit of units) {
      sections += unit.sections?.length || 0
      points += unit.points?.length || 0
      for (const section of unit.sections || []) points += section.points.length
    }
    return { sections, points }
  }
  const domainColor = color => /^#[a-f\d]{6}$/i.test(color) ? ` style="--land:${color}"` : ''
  const sectionCount = count => `<small>${count}</small>`
  function domainList(label, domains, indices, chart) {
    const items = [...indices].flatMap(index => {
      const domain = domains[index]
      if (!domain || domain.deleted) return []
      return `<li${domainColor(domain.color)}><button type="button" class="kdg-domain-link" data-act="atlas-domain" data-index="${index}">${chart ? icon('dot') : ''}<span>${escape(domain.name)}</span>${chart ? '' : icon('right')}</button></li>`
    })
    return items.length ? `<dl class="kdg-detail-domain"><dt>${label}${chart ? sectionCount(items.length) : ''}</dt><dd><ul>${items.join('')}</ul></dd></dl>` : ''
  }
  const drawerGlyphs = { 'atlas-course':'courseNode', 'atlas-domain':'domainNode', 'atlas-goal':'globe', relation:'pointNode' }
  function drawerRow(action, {index, name, note, side, color}) {
    return `<button type="button" class="kdg-drawer-row" data-act="${action}" data-index="${index}"${domainColor(color)}>
      <span class="kdg-drawer-dot" aria-hidden="true"></span><span class="kdg-drawer-row-text"><strong>${escape(name)}</strong>${note ? `<small>${escape(note)}</small>` : ''}</span>${side ? `<span class="kdg-drawer-row-side">${escape(side)}</span>` : ''}</button>`
  }
  function drawerSection(label, count, content) {
    return `<section class="kdg-drawer-section"><h5>${label}${sectionCount(count)}</h5>${content}</section>`
  }
  function drawerLinks(label, action, entries, empty = '') {
    return drawerSection(label, entries.length, entries.map(entry => drawerRow(action, entry)).join('') ||
      (empty ? `<p class="kdg-summary">${empty}</p>` : ''))
  }
  function atlasLinks(label, action, entries, empty) {
    const links = entries.map(({index, name, note}) =>
      `<button type="button" class="kdg-relation" data-act="${action}" data-index="${index}"><strong>${escape(name)} ${icon('right')}</strong>${note ? `<small>${escape(note)}</small>` : ''}</button>`
    ).join('')
    return `<div class="kdg-relations"><h5>${label}</h5>${links || `<p class="kdg-summary">${empty}</p>`}</div>`
  }
  function detailHeading(name, type, subtitle = '', focusable = false, glyph = 'pointNode', color, extra = '') {
    if (!type) return `<div class="kdg-panel-heading"><h3${focusable ? ' tabindex="-1"' : ''}>${escape(name)}</h3><div class="kdg-detail-actions">
      ${control('close-detail','关闭详情','close')}</div></div>`
    return `<div class="kdg-panel-heading"><div class="kdg-detail-top"><small class="kdg-detail-type"${domainColor(color)}>${icon(glyph)}${escape(type)}</small><div class="kdg-detail-actions">${control('close-detail','关闭详情','close')}</div></div>
      <div class="kdg-detail-title"><h3 tabindex="-1">${escape(name)}</h3>${subtitle ? `<span>${escape(subtitle)}</span>` : ''}</div>${extra}</div>`
  }
  function drawerCounts(entries) {
    return `<dl class="kdg-drawer-counts">${entries.map(([value,label]) =>
      `<div><dt>${label}</dt><dd>${value}</dd></div>`).join('')}</dl>`
  }
  const hierarchyTiers = [['goal','培养目标'],['domain','知识领域'],['course','课程'],['point','知识点']]
  const hierarchyChain = active => `<nav class="kdg-hierarchy-chain" aria-label="图谱关系层级">${hierarchyTiers.map(([key,label]) =>
    `<span class="kdg-hierarchy-step" data-active="${key === active}">${label}</span>`
  ).join('<span class="kdg-hierarchy-arrow" aria-hidden="true">›</span>')}</nav>`
  const semesterNames = ['大一上','大一下','大二上','大二下','大三上','大三下','大四上','大四下']
  function courseTermNumber(course, catalogue) {
    const semester = course?.semester || catalogue?.find(record => record.id === course?.id)?.semester
    const term = typeof semester === 'string' ? semester.trim() : ''
    const match = term.match(/^第\s*([1-8])\s*学期$/)
    return { term, number: match ? Number(match[1]) : 0 }
  }
  function drawerCourse(course, index, catalogue, color, count) {
    const { term, number } = courseTermNumber(course, catalogue)
    return {index, name:course.name, color, side:semesterNames[number - 1],
      note:[number ? `第 ${number} 学期` : term, count].filter(Boolean).join(' · ')}
  }
  const normalizeContext = value => ({
    major: String(value?.major ?? '').trim(),
    plan: present(value?.plan?.text) ? {name:String(value.plan.name || '专业培养方案'),text:value.plan.text} : null,
    scope: String(value?.scope ?? '').trim(),
    courses: (value?.courses || []).filter(item => present(item?.name)).map(course => ({ ...course, id: String(course.id ?? course.name), name: course.name.trim(), isCore: course.isCore === true })),
    materials: (value?.materials || []).filter(item => present(item?.name) && present(item?.text)).map(item => ({ ...item })),
    curriculumRevision: String(value?.curriculumRevision || ''),
    relationSeeds: Array.isArray(value?.relationSeeds) ? value.relationSeeds : [],
    suggestedGoals: Array.isArray(value?.suggestedGoals) ? value.suggestedGoals.filter(g=>present(g?.title) && present(g?.text)) : []
  })
  const sameEntries = (left, right, fields) => left.length === right.length && left.every((entry, index) => fields.every(field => entry[field] === right[index][field]))
  let sequence = 0

  class KnowledgeDomainGraph extends HTMLElement {
    constructor() {
      super()
      this.input = normalizeContext(null)
      this.graph = null
      this.fileNames = []
      this.domainsVisible = true
      this.goalView = 'chart'
      this.pointFilter = ''
      this.darkMode = false
      this.preferredTheme = null
      this.applyTheme = this.applyTheme.bind(this)
      this.uid = 'kdg-' + ++sequence
      this.onClick = this.onClick.bind(this)
      this.onInput = this.onInput.bind(this)
      this.onChange = this.onChange.bind(this)
      this.onKeyDown = this.onKeyDown.bind(this)
    }

    set context(value) {
      const previous = this.input
      const next = normalizeContext(value)
      this.input = next
      if (!this.isConnected || !this.ready) return
      if (next.major !== previous.major || next.scope !== previous.scope || next.curriculumRevision !== previous.curriculumRevision) { this.loadContext(); return }
      const coursesChanged = !sameEntries(next.courses, previous.courses, ['id', 'name', 'isCore'])
      const sourceChanged = coursesChanged || next.courses.some((course, index) => course.topics !== previous.courses[index]?.topics)
      if (sourceChanged && (!this.graph || this.graph.mode === 'course-group')) {
        this.loadContext()
        return
      }
      if (this.graph && (next.plan?.text !== previous.plan?.text || next.plan?.name !== previous.plan?.name ||
          !sameEntries(next.suggestedGoals,previous.suggestedGoals,['title','text']))) {
        this.renderWorkspace()
        return
      }
      if (coursesChanged || !sameEntries(next.materials, previous.materials, ['name', 'text'])) {
        // A changed course archive invalidates an in-flight request for that archive.
        if (this.job) this.closeDialog()
        if (this.draft) this.updateDraft()
        if (this.graph && coursesChanged) void this.mountScene()
      }
    }
    get context() { return this.input }
    get readOnly() { return this.dataset.presentation === 'results' }
    get legacyKey() {
      return this.input.scope && this.input.major ? 'knowledge-domain:v1:' + JSON.stringify([this.input.scope, this.input.major]) : ''
    }
    revisionKey(revision) {
      if (!revision || !this.legacyKey) return this.legacyKey
      return 'knowledge-domain:v2:' + JSON.stringify([this.input.scope, this.input.major, revision])
    }
    get storageKey() { return this.revisionKey(this.input.curriculumRevision) }
    $(selector) { return this.querySelector(selector) }

    connectedCallback() {
      // Upgrade values that were assigned before the custom element was registered.
      if (Object.hasOwn(this, 'context')) {
        const pending = this.context
        delete this.context
        this.context = pending
      }
      this.addEventListener('click', this.onClick)
      this.addEventListener('input', this.onInput)
      this.addEventListener('change', this.onChange)
      root.addEventListener('keydown', this.onKeyDown)
      if (this.readOnly) {
        this.themeHost = this.closest('.results-portal-shell')
        if (this.themeHost) {
          this.themeObserver = new MutationObserver(this.applyTheme)
          this.themeObserver.observe(this.themeHost, { attributes: true, attributeFilter: ['data-theme'] })
        }
      } else {
        this.systemTheme = root.matchMedia?.('(prefers-color-scheme: dark)')
        if (root.MajorGraphPresentation) this.stopTheme = root.MajorGraphPresentation.listen(value => {
          this.preferredTheme = value
          this.applyTheme()
        })
        else {
          try { this.preferredTheme = root.localStorage.getItem(themeKey) } catch {}
          this.systemTheme?.addEventListener?.('change', this.applyTheme)
        }
      }
      this.ready = true
      this.loadContext()
    }
    disconnectedCallback() {
      this.ready = false
      this.closeDialog()
      this.stopScene()
      this.removeEventListener('click', this.onClick)
      this.removeEventListener('input', this.onInput)
      this.removeEventListener('change', this.onChange)
      root.removeEventListener('keydown', this.onKeyDown)
      this.systemTheme?.removeEventListener?.('change', this.applyTheme)
      this.stopTheme?.()
      this.themeObserver?.disconnect()
      this.themeObserver = null
      this.themeHost = null
    }
    applyTheme() {
      const explicit = this.preferredTheme === 'dark' || this.preferredTheme === 'light'
      const systemDark = Boolean(this.systemTheme?.matches)
      this.darkMode = this.readOnly
        ? this.themeHost?.dataset.theme !== 'light'
        : Boolean(this.graph) && (explicit ? this.preferredTheme === 'dark'
          : systemDark || (!root.MajorGraphPresentation && this.goalView === 'chart'))
      this.dataset.theme = this.darkMode ? 'dark' : 'light'
      this.$('[data-act="toggle-theme"]')?.setAttribute('aria-checked', String(this.darkMode))
      this.scene?.setDarkMode(this.darkMode)
    }
    loadContext() {
      this.resultsIntro = this.readOnly
      if (this.resultsIntro) this.goalView = 'chart'
      this.domainsVisible=true
      this.pointFilter=''
      try { if(!this.readOnly && this.legacyKey) this.domainsVisible=root.localStorage.getItem(this.legacyKey+':show-domains')!=='0' } catch {}
      this.closeDialog()
      this.stopScene()
      this.graph = null
      this.fileNames = []
      this.saveMessage = ''
      this.storedRecord = null
      this.historyShown = false
      this.previousRecord = null
      this.catalogueRecord = null
      this.currentRecord = null
      try {
        const read = (key, current = false) => {
          try {
            const value = key && root.localStorage.getItem(key)
            if (current) this.storedRecord = value
            if (current && value === courseGroupRecord) return { courseGroup: true }
            if (current && value === initializedRecord) return { initialized: true }
            const saved = JSON.parse(value)
            if (!validGraph(saved?.graph) || saved.graph.major !== this.input.major) return null
            return { graph: saved.graph, fileNames: Array.isArray(saved.fileNames) ? saved.fileNames.filter(present) : [] }
          } catch { return null }
        }
        const saved = read(this.storageKey, true)
        // An explicit reset must take precedence over the legacy import paths.
        if (saved?.initialized || saved?.courseGroup) {
          if (saved.courseGroup) this.loadCourseGroup(true)
          this.renderWorkspace()
          return
        }
        const legacy = this.legacyKey !== this.storageKey ? read(this.legacyKey) : null
        const model = root.KnowledgeDomainModel
        const priorRevision = model?.previousRevision?.(this.input.curriculumRevision)
        const prior = priorRevision ? read(this.revisionKey(priorRevision)) : null
        const catalogue = root.TalentPlanData?.courses || []
        const oldIds = new Set(legacy?.graph.courses.map(course => course.id))
        const isOldCatalogue = oldIds.size >= 74 && catalogue.length === 74 && catalogue.every(course => oldIds.has(course.id))
        if (saved) {
          this.applyRecord(saved)
          this.previousRecord = prior || (isOldCatalogue ? legacy : null)
          if (prior && isOldCatalogue) this.catalogueRecord = legacy
        } else if (prior) {
          this.applyRecord(prior)
          if (isOldCatalogue) this.previousRecord = legacy
          const graph = model.upgradeCurriculum(prior.graph,this.input)
          if (graph) {
            this.catalogueRecord = this.previousRecord
            this.previousRecord = prior
            this.applyRecord({graph,fileNames:[...prior.fileNames]})
            this.save()
          }
        } else if (legacy) {
          this.applyRecord(legacy)
          if (isOldCatalogue) {
            const graph = root.KnowledgeDomainModel.fromCurriculum(this.input)
            if (validGraph(graph) && graph.major === this.input.major) {
              this.previousRecord = legacy
              this.applyRecord({ graph, fileNames: [] })
              this.save()
            }
          }
        }
      } catch { /* Unavailable storage or an obsolete record leaves the course group available. */ }
      if (!this.graph) {
        const bioPreset = root.KnowledgeDomainBioCurriculum
        if (this.readOnly) this.loadCourseGroup()
        else if (bioPreset && this.input.curriculumRevision === bioPreset.revision) {
          const seeded = root.KnowledgeDomainModel?.fromCurriculum?.(this.input)
          if (validGraph(seeded)) this.graph = seeded
        }
        this.renderWorkspace()
        return
      }
      const supplemented = this.withPracticePoints(this.graph)
      if (supplemented !== this.graph) {
        this.graph = supplemented
        this.save()
      }
      this.renderWorkspace()
    }
    loadCourseGroup(courseOnly = false) {
      const group = root.KnowledgeDomainModel?.fromCurriculum?.(this.input)
      if (validGraph(group)) this.graph = { ...this.withPracticePoints(group), mode: 'course-group', courseOnly }
      else if (courseOnly) this.graph = { major: this.input.major, mode: 'course-group', courseOnly,
        courses: this.input.courses.map(course => ({ ...course, topics: [] })), relations: [] }
    }
    useCourseGroup(force = false) {
      if (this.readOnly) return
      if (this.graph && !force) {
        this.courseGroupDialog()
        return
      }
      this.closeDialog()
      this.fileNames = []
      this.saveMessage = ''
      this.historyShown = false
      this.previousRecord = null
      this.catalogueRecord = null
      this.currentRecord = null
      this.pointFilter = ''
      this.loadCourseGroup(true)
      try {
        if (this.storageKey) root.localStorage.setItem(this.storageKey, courseGroupRecord)
        this.storedRecord = courseGroupRecord
      } catch {
        this.saveMessage = '浏览器暂时无法保存，本次结果可在当前页面查看。'
      }
      this.renderWorkspace()
      this.$('.kdg-graph-search-input')?.focus({ preventScroll: true })
    }
    withPracticePoints(graph) {
      const curriculum = root.KnowledgeDomainCurriculum
      if (!curriculum || this.input.curriculumRevision !== curriculum.revision) return graph
      return curriculum.withPracticePoints(graph)
    }
    applyRecord(record) {
      this.graph = record.graph
      this.fileNames = record.fileNames
    }
    toggleHistory(record) {
      if (!this.previousRecord) return
      const target = record || (this.historyShown ? this.currentRecord : this.previousRecord)
      if (!this.historyShown) this.currentRecord = { graph: this.graph, fileNames: this.fileNames }
      this.applyRecord(target)
      this.historyShown = target!==this.currentRecord
      this.renderWorkspace()
    }
    writeGraph(graph, fileNames = this.fileNames) {
      if (!this.storageKey) throw new Error()
      const record = JSON.stringify({ graph, fileNames })
      root.localStorage.setItem(this.storageKey, record)
      this.storedRecord = record
      this.saveMessage = ''
    }
    save() {
      if (this.readOnly) return
      try {
        this.writeGraph(this.graph)
      } catch {
        this.saveMessage = '浏览器暂时无法保存，本次结果可在当前页面查看。'
      }
    }
    stopScene() {
      this.resultsAnimations?.forEach(animation => animation.cancel())
      this.stopDetailMotion()
      this.sceneToken = null
      this.scene?.destroy()
      this.scene = null
    }
    async mountScene() {
      const host = this.$('.kdg-scene')
      if (!host) return
      this.stopScene()
      const screenshot = this.$('[data-act="export-screenshot"]')
      const enter = this.$('[data-act="explore-graph"]')
      if (screenshot) screenshot.disabled = true
      if (enter) enter.disabled = true
      const token = this.sceneToken = {}
      const status = this.$('.kdg-scene-status')
      status.hidden = false
      status.textContent = '正在载入图谱…'
      try {
        if (!root.KnowledgeDomainScene) await root.loadKnowledgeDomainScene()
        if (this.sceneToken !== token || !this.isConnected) return
        const goalView = this.goalView
        this.applyTheme()
        const chart = goalView === 'chart'
        this.$('.kdg-workspace')?.toggleAttribute('data-star-chart', chart)
        const search = this.$('.kdg-graph-search')
        if (!this.readOnly && search) {
          if (chart) this.$('.kdg-header-actions')?.before(search)
          else this.$('.kdg-detail')?.before(search)
          const input = this.$('.kdg-graph-search-input')
          if (input) input.placeholder = chart ? '搜索图谱…' : input.getAttribute('aria-label')
        }
        const counts = this.$('.kdg-graph-counts')
        if (counts) counts.innerHTML = this.viewCounts
        if (goalView === 'chart' && !root.KnowledgeStarChart) await root.loadKnowledgeStarChart()
        if (this.sceneToken !== token || !this.isConnected) return
        const coreIds = new Set(this.input.courses.filter(course => course.isCore).map(course => course.id))
        const neutral = !this.selected && !this.atlasSelection
        const presentation = root.MajorGraphPresentation
        const playOpening = chart && neutral && (presentation?.first(this,this.input.scope,'chart') ?? true)
        this.scene = root.KnowledgeDomainScene.mount(host, {
          courses: this.graph.courses.map(course => ({ ...course, isCore: coreIds.has(course.id) })),
          relations: this.relations || [], atlas: this.atlas, domainsVisible:this.domainsVisible, darkMode:this.darkMode,
          pointFilter: this.pointFilter, introStars: this.readOnly ? this.$('.kdg-intro-stars') : null,
          playOpening,
          goalView,
          onSelect: (...path) => this.selectNode(...path),
          onAtlasSelect: (kind, index) => this.showAtlasDetail({kind, index}),
          onBlankTap: this.readOnly ? () => this.setResultsIntro(true) : undefined,
          onReset: () => this.clearSelection()
        })
        if (this.selected) this.scene.focus(...pathOf(this.selected))
        if (this.atlasSelection) this.selectAtlasResult(this.atlasSelection)
        if (!chart && neutral) presentation?.enter(this,host,this.input.scope,'globe')
        status.hidden = true
        if (enter) enter.disabled = false
        if (screenshot) screenshot.disabled = false
      } catch {
        if (this.sceneToken !== token) return
        status.innerHTML = '图谱画布暂时无法载入 <button type="button" class="kdg-link" data-act="retry-scene">重新载入</button>'
      }
    }

    renderWorkspace() {
      if (this.deleteTarget || this.atlasTarget || this.nodeEditor) this.closeDialog()
      this.stopScene()
      this.applyTheme()
      this.selected = null
      this.atlasSelection = null
      this.detailPage = 0
      this.searchIndex = null
      this.searchResults = []
      if (!this.graph) {
        this.atlas = null
        this.relations = []
        this.nearby = []
        this.innerHTML = this.readOnly
          ? '<section class="kdg-empty kdg-results-empty" aria-label="知识领域图谱"><p>暂无知识领域图谱</p></section>'
          : `<section class="kdg-empty" aria-label="创建知识领域图谱"><div class="kdg-methods">
          <button type="button" class="kdg-method kdg-method-ai" data-act="create"><span class="kdg-method-icon">${icon('spark')}</span><span><strong>AI智能创建</strong><small>依据专业课程和教学资料，生成知识图谱</small></span></button>
          <button type="button" class="kdg-method kdg-method-import" data-act="import"><span class="kdg-method-icon">${icon('template')}</span><span><strong>模板导入</strong><small>从 Excel 导入课程、知识领域和培养目标</small></span></button>
          <button type="button" class="kdg-method kdg-method-group" data-act="use-course-group"><span class="kdg-method-icon">${icon('globe')}</span><span><strong>使用课程群图谱</strong><small>在知识领域星球上查看课程及其知识点</small></span></button>
        </div></section>`
        this.emitDataState()
        return
      }
      const { courses } = this.graph
      const courseOnly = this.graph.mode === 'course-group' && this.graph.courseOnly
      const searchHint = courseOnly ? '搜索课程、知识点' : searchLabel
      const plan = this.graph.mode === 'course-group' && !this.readOnly ? null : this.graph.goalPlan || this.input.plan
      this.atlas = courseOnly ? root.KnowledgeDomainAtlas?.build(this.graph.major, [], null)
        : root.KnowledgeDomainAtlas?.build(this.graph.major,courses,plan,
        this.historyShown || this.graph.mode === 'course-group' || this.graph.useCourseGroupGraph === false ? [] : this.input.suggestedGoals, this.graph.atlasChanges)
      const units = courses.flatMap(course => course.topics)
      const { points } = knowledgeCounts(units)
      this.relations = (Array.isArray(this.graph.relations) ? this.graph.relations : []).filter(edge => nodeAt(this.graph, edge?.from)?.point &&
        nodeAt(this.graph, edge.to)?.point && edge.from[0] !== edge.to[0] && present(edge.label) && present(edge.reason))
      const endpoints = new Set()
      for (const { from, to } of this.relations) {
        endpoints.add(from.join('/'))
        endpoints.add(to.join('/'))
      }
      this.pointSummaries = {
        'cross-course': summarizePointPaths(endpoints),
        'cross-domain': summarizePointPaths(this.atlas?.memberships?.keys() || [])
      }
      this.graphCounts = [
        ...(this.atlas && !courseOnly ? [[this.atlas.domains.filter(domain => !domain.deleted).length, '个', '知识领域']] : []),
        [courses.length, '门', '课程'], [points, '个', '知识点']
      ]
      if (this.readOnly || this.relations.length) this.graphCounts.push([this.relations.length, '条', '跨课程关联'])
      const goalTotal = !courseOnly && this.atlas ? this.atlas.goals.filter(goal => !goal.suggested).length : 0
      const editorHeader = this.readOnly ? '' : `<header class="kdg-tools">
        <svg class="kdg-star-mark" viewBox="0 0 28 28" aria-hidden="true"><circle cx="14" cy="14" r="6.4" fill="none" stroke="currentColor" stroke-width="1.3"/><ellipse cx="14" cy="14" rx="12.6" ry="4.4" transform="rotate(-24 14 14)" fill="none" stroke="#859cff"/><circle cx="25" cy="9.2" r="1.9" fill="#859cff"/></svg>
        <div class="kdg-graph-heading"><h2>${escape(this.graph.major)}${this.historyShown ? ' · 历史版本' : ''}</h2><p class="kdg-graph-counts" role="status">${this.viewCounts}</p></div>
        <div class="kdg-header-actions">${this.historyShown ? '' : `<div class="kdg-export">
          <button type="button" class="kdg-primary" data-act="toggle-export" aria-controls="${this.uid}-export" aria-expanded="false" aria-busy="false">${icon('download')}<span>导出</span>${icon('down')}</button>
          <div id="${this.uid}-export" class="kdg-export-options" role="group" aria-label="导出选项" hidden>
            <button type="button" data-act="export-screenshot" disabled>当前状态</button>
            <button type="button" data-act="export-template">模板导出</button>
          </div>
          <p class="kdg-export-status" role="status"></p>
        </div>
          <details class="kdg-create-menu"><summary class="kdg-secondary">${icon('spark')}生成 ${icon('down')}</summary>
            <div class="kdg-method-options" role="group" aria-label="创建方式">
              <button type="button" data-act="create">${icon('spark')}${this.graph?.courses?.length ? 'AI智能生成' : 'AI智能创建'}</button>
              <button type="button" data-act="import">${icon('template')}模板导入</button>
              <button type="button" data-act="use-course-group">${icon('globe')}使用课程群图谱</button>
            </div>
          </details>`}</div>
      </header>`
      this.innerHTML = `<section class="kdg-workspace kdg-overview" aria-label="知识领域图谱">
        ${editorHeader}
        ${this.saveMessage ? `<div class="kdg-warning" role="status">${escape(this.saveMessage)}</div>` : ''}
        <div class="kdg-stage"${this.resultsIntro ? ' data-intro' : ''}>
          ${this.readOnly ? '<canvas class="kdg-intro-stars" aria-hidden="true"></canvas>' : ''}
          <div class="kdg-scene" aria-label="课程知识单元及知识点关系图"${this.resultsIntro ? ' inert' : ''}></div>
          ${this.readOnly ? `<button type="button" class="kdg-enter" data-act="explore-graph" disabled ${this.resultsIntro ? '' : 'hidden'}><span>探索图谱 ${icon('right')}</span></button>` : ''}
          <div class="kdg-scene-status" role="status"></div>
          <p class="kdg-scene-status kdg-cross-empty" role="status" ${this.pointFilterEmpty ? '' : 'hidden'}>${this.pointFilterEmpty}</p>
          <div class="kdg-graph-search">
            ${this.readOnly ? `<h2 class="kdg-major-title" ${this.resultsIntro ? '' : 'hidden'}>${escape(this.graph.major)}</h2>` : ''}
            <label class="kdg-search">${icon('search')}<input type="search" class="kdg-graph-search-input" role="combobox" aria-autocomplete="list" aria-expanded="false" aria-controls="${this.uid}-search-options" aria-label="${searchHint}" placeholder="${searchHint}" autocomplete="off" /><kbd class="kdg-search-kbd" aria-hidden="true">/</kbd></label>
            <div class="kdg-search-popup" hidden>
              <div id="${this.uid}-search-options" class="kdg-search-options" role="listbox" aria-label="图谱搜索结果"></div>
              <p class="kdg-search-empty" role="status" hidden>未找到匹配结果</p>
            </div>
            ${this.readOnly ? `<dl class="kdg-graph-counts kdg-side-counts" aria-label="图谱统计" aria-live="polite">${this.viewCounts}</dl>${this.legendMarkup}` : ''}
          </div>
          ${this.readOnly ? '' : '<nav class="kdg-chart-crumbs" aria-label="当前位置" hidden></nav>'}
          <div class="kdg-layer-tip" role="status" hidden></div>
          <div class="kdg-goal-view" role="group" aria-label="图谱呈现方式">
            <button type="button" data-act="goal-view-ring" aria-pressed="${this.goalView === 'ring'}">土星环</button>
            <button type="button" data-act="goal-view-stream" title="选择实体可查看与其直接相连的关系动效" aria-pressed="${this.goalView === 'stream'}">星流</button>
            <button type="button" data-act="goal-view-satellite" aria-pressed="${this.goalView === 'satellite'}">卫星</button>
            <button type="button" data-act="goal-view-chart" aria-pressed="${this.goalView === 'chart'}">知识星图</button>
          </div>
          <aside class="kdg-detail" aria-label="图谱详情" hidden></aside>
          <div class="kdg-viewport-controls" role="group" aria-label="图谱视图控制">
            ${this.viewportControlsMarkup(courseOnly)}
          </div>
        </div>
      </section>`
      const search = this.$('.kdg-graph-search')
      const options = this.$('.kdg-search-options')
      const menu = this.$('.kdg-create-menu')
      menu?.addEventListener('focusout', event => {
        if (!menu.contains(event.relatedTarget)) menu.open = false
      })
      const exportControl = this.$('.kdg-export')
      exportControl?.addEventListener('focusout', event => {
        if (!exportControl.contains(event.relatedTarget)) this.setExportOpen(false)
      })
      search?.addEventListener('focusout', event => {
        if (!search.contains(event.relatedTarget)) this.closeSearch()
      })
      options?.addEventListener('mousedown', event => {
        if (event.target.closest('[role="option"]')) event.preventDefault()
      })
      options?.addEventListener('click', event => {
        const option = event.target.closest('[role="option"]')
        if (option) this.selectSearchResult(Number(option.dataset.index))
      })
      options?.addEventListener?.('pointerover', event => {
        if (this.goalView !== 'chart') return
        const option = event.target.closest?.('[role="option"]')
        const item = option ? this.searchResults[Number(option.dataset.index)] : null
        this.scene?.setPreview?.(item ? (item.path ? { kind: 'node', path: item.path } : { kind: item.kind, index: item.index }) : null)
      })
      options?.addEventListener?.('pointerleave', () => this.scene?.setPreview?.(null))
      const inputEl = this.$('.kdg-graph-search-input')
      inputEl?.addEventListener?.('click', () => {
        if (this.goalView === 'chart' && !searchText(inputEl.value)) this.renderSearchSuggestions()
      })
      const controls = this.$('.kdg-viewport-controls')
      controls?.addEventListener?.('pointerover', event => this.onControlHover(event))
      controls?.addEventListener?.('pointerleave', () => this.clearControlHover())
      const detail = this.$('.kdg-detail')
      detail?.addEventListener?.('pointerover', event => this.onDetailHover(event))
      detail?.addEventListener?.('pointerleave', () => this.scene?.setPreview?.(null))
      void this.mountScene()
      this.emitDataState()
    }
    setExportOpen(open, returnFocus = false) {
      const trigger = this.$('[data-act="toggle-export"]')
      const options = this.$('.kdg-export-options')
      if (!trigger || options.hidden === !open) return
      options.hidden = !open
      trigger.setAttribute('aria-expanded', String(open))
      if (open) this.$('.kdg-export-status').textContent = ''
      if (returnFocus) trigger.focus({ preventScroll: true })
    }
    exportTemplate() {
      const trigger = this.$('[data-act="toggle-export"]')
      if (!this.graph || this.historyShown || trigger?.getAttribute('aria-busy') === 'true') return
      this.setExportOpen(false, true)
      const status = this.$('.kdg-export-status')
      try {
        const book = root.KnowledgeDomainWorkbook.exportWorkbook(this.graph, this.atlas)
        const major = this.graph.major.replace(/[\\/:*?"<>|\x00-\x1f]/g, '_')
        root.XLSX.writeFile(book, `${major}-知识领域图谱.xlsx`)
        status.textContent = ''
      } catch (error) {
        status.textContent = error.message || '图谱数据导出失败，请重试。'
      }
    }
    async exportScreenshot() {
      const stage = this.$('.kdg-stage')
      const scene = this.scene
      const trigger = this.$('[data-act="toggle-export"]')
      if (!scene || trigger.getAttribute('aria-busy') === 'true') return

      this.setExportOpen(false, true)
      trigger.setAttribute('aria-busy', 'true')
      const label = trigger.querySelector('span')
      label.textContent = '导出中…'
      const status = this.$('.kdg-export-status')
      const filename = `${this.graph.major}-知识领域图谱`
      try {
        const capture = root.loadKnowledgeDomainScreenshot ? await root.loadKnowledgeDomainScreenshot() : root.html2canvas
        if (this.scene !== scene) return
        const frame = scene.captureFrame()
        const viewport = this.$('.kdg-scene')
        const detail = this.$('.kdg-detail')
        const { clientWidth: width, clientHeight: height } = stage
        const canvas = await capture(stage, {
          logging: false,
          width,
          height,
          scale: Math.min(2, 16384 / width, 16384 / height, Math.sqrt(32000000 / (width * height))),
          ignoreElements: element => element.parentElement === stage && element !== viewport && !(element === detail && !detail.hidden),
          onclone(cloneDocument, clonedStage) {
            // html2canvas clips text inside the translated goal labels unless they are positioned directly.
            for (const caption of clonedStage.querySelectorAll('.kdg-chart-goal:not([hidden])')) {
              const { m41, m42 } = new root.DOMMatrixReadOnly(caption.style.transform)
              Object.assign(caption.style, { left: `${m41}px`, top: `${m42}px`, transform: 'none' })
            }
            // html2canvas cannot parse modern color functions from color-mix() and transitions.
            const modernColor = /\b(?:color|(?:ok)?(?:lab|lch)|hwb)\([^()]*\)/gi
            const colorProperties = ['color', 'background-color', 'background-image', 'border-top-color', 'border-right-color',
              'border-bottom-color', 'border-left-color', 'text-decoration-color', '-webkit-text-stroke-color', 'box-shadow', 'text-shadow']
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
            for (const element of clonedStage.querySelectorAll('*')) {
              element.style.transitionProperty = 'none'
              const style = cloneDocument.defaultView.getComputedStyle(element)
              for (const property of colorProperties) {
                const value = style.getPropertyValue(property)
                const compatible = value.replace(modernColor, legacyColor)
                if (compatible !== value) element.style.setProperty(property, compatible)
              }
            }
            const surface = clonedStage.querySelector('.knowledge-scene-points')
            const context = surface.getContext('2d')
            context.clearRect(0, 0, surface.width, surface.height)
            context.drawImage(frame, 0, 0)
          }
        })
        if (this.scene === scene) await root.PortraitCompetencyMapExport.downloadCanvasPng(canvas, filename)
      } catch {
        status.textContent = '图谱导出失败，请重试'
      } finally {
        label.textContent = '导出'
        trigger.setAttribute('aria-busy', 'false')
      }
    }
    viewportControlsMarkup(courseOnly) {
      if (this.goalView === 'chart') {
        const iconControl = (action, label, glyph, attrs = '') =>
          `<button type="button" class="kdg-view-button kdg-view-icon" data-act="${action}" title="${label}" aria-label="${label}"${attrs}>${icon(glyph)}</button>`
        return `${viewSwitch('toggle-domains', '领域', 'globe', !courseOnly && this.domainsVisible, courseOnly ? '知识领域视图需先创建知识领域图谱' : '知识领域', courseOnly)}
          ${viewSwitch('toggle-cross-course', '跨课程', 'connections', this.pointFilter === 'cross-course', '仅显示跨课程知识点', false, this.pointSummaries['cross-course'].total)}
          ${viewSwitch('toggle-cross-domain', '跨领域', 'sharedDomains', this.pointFilter === 'cross-domain', courseOnly ? '跨领域知识点筛选需先创建知识领域图谱' : '仅显示跨领域知识点', courseOnly, this.pointSummaries['cross-domain'].total)}
          <span class="kdg-control-divider" aria-hidden="true"></span>
          ${iconControl('zoom-in', '放大', 'zoomIn')}
          ${iconControl('zoom-out', '缩小', 'zoomOut')}
          ${iconControl('reset', '返回全图（Esc）', 'target')}
          ${this.readOnly ? '' : `<span class="kdg-control-divider" aria-hidden="true"></span>${iconControl('toggle-theme', '深色模式', 'moon', ` role="switch" aria-checked="${this.darkMode}"`)}`}`
      }
      return `${viewSwitch('toggle-domains', '知识领域', 'domains', !courseOnly && this.domainsVisible, courseOnly ? '知识领域视图需先创建知识领域图谱' : '知识领域', courseOnly)}
        ${viewSwitch('toggle-cross-course', pointFilters['cross-course'], 'connections', this.pointFilter === 'cross-course', '仅显示跨课程知识点', false, this.pointSummaries['cross-course'].total)}
        ${viewSwitch('toggle-cross-domain', pointFilters['cross-domain'], 'sharedDomains', this.pointFilter === 'cross-domain', courseOnly ? '跨领域知识点筛选需先创建知识领域图谱' : '仅显示跨领域知识点', courseOnly, this.pointSummaries['cross-domain'].total)}
        ${this.readOnly ? '' : viewSwitch('toggle-theme', '深色模式', 'moon', this.darkMode)}
        <button type="button" class="kdg-view-button" data-act="reset" title="返回全图（Esc）" aria-label="返回全图">${icon('fit')}<span>返回全图</span></button>`
    }
    setGoalView(view) {
      if (this.goalView === view) return
      const switchRenderer = view === 'chart' || this.goalView === 'chart'
      this.goalView = view
      if (switchRenderer) {
        const controls = this.$('.kdg-viewport-controls')
        if (controls && this.graph) {
          const courseOnly = this.graph.mode === 'course-group' && this.graph.courseOnly
          controls.innerHTML = this.viewportControlsMarkup(courseOnly)
        }
        if (this.selected || this.atlasSelection) { this.detailPage = 0; this.renderDetail() }
        void this.mountScene()
      }
      else this.scene?.setGoalView(view)
      for (const option of ['ring', 'stream', 'satellite', 'chart']) {
        this.$('[data-act="goal-view-' + option + '"]')?.setAttribute('aria-pressed', String(option === view))
      }
    }
    setResultsIntro(showIntro) {
      if (this.resultsIntro === showIntro || !this.scene) return
      const stage = this.$('.kdg-stage')
      const sceneHost = this.$('.kdg-scene')
      const enter = this.$('.kdg-enter')
      const title = this.$('.kdg-major-title')
      const animate = !root.matchMedia?.('(prefers-reduced-motion: reduce)').matches && typeof title.animate === 'function'
      const metricSelector = '.kdg-side-counts dt, .kdg-side-counts dd'
      const positions = new Map()
      if (animate) {
        for (const metric of stage.querySelectorAll(metricSelector)) {
          const rect = metric.getBoundingClientRect()
          if (rect.height) {
            const scale = rect.height / metric.offsetHeight
            positions.set(metric, { rect, size: scale * parseFloat(root.getComputedStyle(metric).fontSize) })
          }
        }
      }
      const titleRect = animate && !showIntro ? title.getBoundingClientRect() : null
      const legend = this.$('.kdg-graph-legend')
      const legendRect = animate && showIntro ? legend?.getBoundingClientRect() : null
      const legendOpacity = legendRect?.height ? root.getComputedStyle(legend).opacity : 0
      this.resultsAnimations?.forEach(animation => animation.cancel())
      this.resultsIntro = showIntro
      if (showIntro) {
        this.closeSearch()
        this.$('.kdg-graph-search-input').value = ''
        this.setPointFilter('')
        this.setDomainsVisible(true)
        this.resetView()
      }
      stage.toggleAttribute('data-intro', showIntro)
      enter.hidden = title.hidden = !showIntro
      sceneHost.inert = showIntro
      this.scene.refresh?.()
      const focus = showIntro ? enter : sceneHost.querySelector('.knowledge-scene-points')
      focus?.focus({ preventScroll: true })
      stage.classList.toggle('kdg-transitioning', animate)
      stage.classList.toggle('kdg-entering', animate && !showIntro)
      if (!animate) return

      const timing = { duration: 760, easing: 'cubic-bezier(.22,.75,.18,1)' }
      const metrics = [...stage.querySelectorAll(metricSelector)]
      const destinations = metrics.map(metric => metric.getBoundingClientRect())
      const animations = metrics.map((metric, index) => {
        const from = positions.get(metric)
        if (!from) return metric.animate([{ opacity: 0 }, { opacity: 1 }], timing)
        const to = destinations[index]
        const scale = from.size / parseFloat(root.getComputedStyle(metric).fontSize)
        return metric.animate([
          { transform: `translate(${from.rect.left - to.left}px, ${from.rect.top - to.top}px) scale(${scale})` },
          { transform: 'none' }
        ], timing)
      })
      if (showIntro) {
        animations.push(title.animate([{ opacity: 0, transform: 'translateY(-16px)' }, { opacity: 1 }], timing))
        if (legendRect?.height && legendRect.width) {
          // Keep the departing key in place while the metrics move back to the introduction.
          const leavingLegend = legend.cloneNode(true)
          const stageRect = stage.getBoundingClientRect()
          leavingLegend.setAttribute('aria-hidden', 'true')
          leavingLegend.inert = true
          Object.assign(leavingLegend.style, {
            display: 'flex', position: 'absolute', zIndex: '4', margin: '0', pointerEvents: 'none',
            left: (legendRect.left - stageRect.left) + 'px', top: (legendRect.top - stageRect.top) + 'px',
            width: legendRect.width + 'px', height: legendRect.height + 'px', maxHeight: 'none'
          })
          stage.appendChild(leavingLegend)
          const slide = leavingLegend.animate([
            { opacity: legendOpacity, transform: 'translateX(0)' },
            { opacity: 0, transform: `translateX(${stageRect.left - legendRect.right - 16}px)` }
          ], { duration: 500, easing: 'cubic-bezier(.4,0,.2,1)', fill: 'forwards' })
          slide.finished.then(() => leavingLegend.remove(), () => leavingLegend.remove())
          animations.push(slide)
        }
      } else {
        const leavingTitle = title.cloneNode(true)
        const stageRect = stage.getBoundingClientRect()
        leavingTitle.hidden = false
        leavingTitle.setAttribute('aria-hidden', 'true')
        Object.assign(leavingTitle.style, {
          position: 'absolute', left: (titleRect.left - stageRect.left) + 'px',
          top: (titleRect.top - stageRect.top) + 'px', width: titleRect.width + 'px', pointerEvents: 'none'
        })
        stage.appendChild(leavingTitle)
        const fade = leavingTitle.animate([{ opacity: 1 }, { opacity: 0, transform: 'translateY(-16px)' }], { duration: 260, fill: 'forwards' })
        fade.finished.then(() => leavingTitle.remove(), () => leavingTitle.remove())
        animations.push(fade)
      }
      this.resultsAnimations = animations
      Promise.allSettled(animations.map(animation => animation.finished)).then(() => {
        if (this.resultsAnimations !== animations) return
        this.resultsAnimations = null
        stage.classList.remove('kdg-transitioning', 'kdg-entering')
      })
    }
    get legendMarkup() {
      const item=(kind,label,chartOnly=false)=>`<div class="kdg-legend-item${chartOnly ? ' kdg-legend-chart-only' : ''}"><span class="kdg-legend-icon-cell" aria-hidden="true"><span class="kdg-legend-symbol kdg-legend-${kind}"></span></span><span>${label}</span></div>`
      return `<section class="kdg-graph-legend" aria-label="图示说明">
        <h3>图示说明</h3><div class="kdg-legend-scroll" tabindex="0"><div class="kdg-legend-items">
          ${item('domain','知识领域')}${item('course','课程')}${item('point','知识点')}
          ${item('cross-point','跨课程知识点',true)}${item('shared','跨领域知识点')}${item('goal','培养目标')}
          ${item('goal-link','目标与领域关联',true)}
          ${item('hierarchy','课程内知识点关系')}${item('cross-course','跨课程关联')}
        </div></div>
      </section>`
    }
    get viewCounts() {
      const counts = this.pointFilter && this.goalView !== 'chart' ? [[this.pointSummaries[this.pointFilter].total, '个', pointFilters[this.pointFilter]]] : this.graphCounts
      if (this.pointFilter === 'cross-course' && this.goalView !== 'chart') counts.push([this.relations.length, '条', '跨课程关联'])
      if (this.readOnly) return counts.map(([value, , label]) => {
        const glyph=label.includes('领域') ? 'domains' : label==='课程' ? 'file' : label.includes('关联') || label.includes('跨课程') ? 'connections' : 'spark'
        return `<div><dt><span class="kdg-stat-icon">${icon(glyph)}</span><span>${label}</span></dt><dd>${value}</dd></div>`
      }).join('')
      return counts.map(([value, unit, label]) => `${value} ${unit}${label}`).join('<span>·</span>')
    }
    get pointFilterEmpty() {
      return this.pointFilter && this.pointSummaries[this.pointFilter].total === 0 ? '暂无' + pointFilters[this.pointFilter] : ''
    }
    matchesView(path) {
      return !this.pointFilter || this.pointSummaries[this.pointFilter].counts.has(path.join('/'))
    }
    buildSearchIndex() {
      const items = []
      for (const [ci, course] of this.graph.courses.entries()) {
        items.push({kind:'course', name:course.name, path:[ci, null, null, null]})
        for (const [ui, unit] of course.topics.entries()) {
          const trail = course.name + ' › ' + unit.name
          for (const [pi, name] of (unit.points || []).entries()) {
            items.push({kind:'point', name, trail, path:[ci, ui, null, pi]})
          }
          for (const [si, section] of (unit.sections || []).entries()) {
            for (const [pi, name] of section.points.entries()) {
              items.push({kind:'point', name, trail:trail + ' › ' + section.name, path:[ci, ui, si, pi]})
            }
          }
        }
      }
      this.atlas?.domains.forEach(({name, deleted}, index) => {
        if (!deleted) items.push({kind:'domain', name, index})
      })
      this.atlas?.goals.forEach((goal, index) => items.push({kind:'goal', name:goal.title, index,
        trail:[goal.code,goal.label].filter(Boolean).join(' · '), text:goal.text}))
      return items.map(item => ({...item, key:searchText(item.name), description:searchText([item.trail, item.text].join(' '))}))
    }
    renderSearchSuggestions() {
      const input = this.$('.kdg-graph-search-input')
      const list = this.$('.kdg-search-options')
      const popup = this.$('.kdg-search-popup')
      if (!input || !list || !popup) return
      this.searchIndex ||= this.buildSearchIndex()
      const groups = [
        ['培养目标', this.searchIndex.filter(item => item.kind === 'goal').slice(0, 3)],
        ['知识领域', this.searchIndex.filter(item => item.kind === 'domain').slice(0, 5)],
        ['跨领域知识点', this.searchIndex.filter(item => item.kind === 'point' && this.atlas?.memberships?.has(item.path.join('/'))).slice(0, 4)]
      ].filter(([, entries]) => entries.length > 0)
      if (!groups.length) return
      this.searchResults = []
      const labels = {course:'课程', point:'知识点', domain:'知识领域', goal:'培养目标'}
      let html = ''
      for (const [heading, entries] of groups) {
        html += `<div class="kdg-search-group" role="presentation">${heading}</div>`
        for (const item of entries) {
          const index = this.searchResults.push(item) - 1
          const tip = item.trail ? `${item.name}（${item.trail}）` : item.name
          html += `<div id="${this.uid}-search-${index}" role="option" aria-selected="false" class="kdg-search-option" data-index="${index}" title="${escape(tip)}">
            <strong>${escape(item.name)}</strong><span>${labels[item.kind]}</span>${item.trail ? `<small>${escape(item.trail)}</small>` : ''}
          </div>`
        }
      }
      list.innerHTML = html
      list.hidden = false
      this.$('.kdg-search-empty').hidden = true
      popup.hidden = false
      input.setAttribute('aria-expanded', 'true')
      input.removeAttribute('aria-activedescendant')
      this.activeSearchIndex = -1
      list.scrollTop = 0
    }
    onControlHover(event) {
      if (this.goalView !== 'chart') return
      const button = event.target.closest?.('button[data-act]')
      const tip = this.$('.kdg-layer-tip')
      const action = button && !button.disabled ? button.dataset.act : ''
      const map = {
        'toggle-domains': ['domains', '知识领域星域', () => {
          const n = this.atlas?.domains?.filter(d => !d.deleted).length || 0
          return `球面准星 ⊕ 与星云底色标示 ${n} 个知识领域；点击领域可查看支撑目标与领域间连接`
        }],
        'toggle-cross-course': ['cross-course', '跨课程关联知识点', () =>
          `外圈实环标示 ${this.pointSummaries?.['cross-course']?.total || 0} 个跨课程知识点，连线表达课程间先修与协同（共 ${this.relations?.length || 0} 条）`],
        'toggle-cross-domain': ['cross-domain', '跨领域桥接知识点', () =>
          `多色分段圆环标示 ${this.pointSummaries?.['cross-domain']?.total || 0} 个横跨多知识领域的枢纽知识点`]
      }
      const entry = map[action]
      if (!entry) { this.clearControlHover(); return }
      this.scene?.setPeek?.(entry[0])
      if (tip) {
        tip.innerHTML = `<strong>${entry[1]}</strong><span>${entry[2]()}</span>`
        tip.hidden = false
      }
    }
    clearControlHover() {
      this.scene?.setPeek?.('')
      const tip = this.$('.kdg-layer-tip')
      if (tip) tip.hidden = true
    }
    onDetailHover(event) {
      if (this.goalView !== 'chart') return
      const button = event.target.closest?.('button[data-act]')
      if (!button || button.disabled) { this.scene?.setPreview?.(null); return }
      const index = Number(button.dataset.index)
      const s = this.selected
      let target = null
      switch (button.dataset.act) {
        case 'atlas-domain': target = { kind: 'domain', index }; break
        case 'atlas-goal': target = { kind: 'goal', index }; break
        case 'atlas-course': target = { kind: 'node', path: [index, null, null, null] }; break
        case 'chart-unit': if (s) target = { kind: 'node', path: [s.course, index, null, null] }; break
        case 'section': if (s) target = { kind: 'node', path: [s.course, s.topic, index, null] }; break
        case 'point': if (s) target = { kind: 'node', path: [s.course, s.topic, s.section, index] }; break
        case 'relation': if (this.nearby?.[index]) target = { kind: 'node', path: this.nearby[index].target }; break
      }
      this.scene?.setPreview?.(target)
    }
    renderCrumbs() {
      const crumbs = this.$('.kdg-chart-crumbs')
      if (!crumbs) return
      if (this.goalView !== 'chart' || (!this.selected && !this.atlasSelection)) {
        crumbs.hidden = true
        crumbs.innerHTML = ''
        return
      }
      const parts = ['<button type="button" data-act="crumb-reset">全图</button>']
      if (this.atlasSelection) {
        const { kind, index } = this.atlasSelection
        if (kind === 'goal') {
          const goal = this.atlas?.goals?.[index]
          const code = goal?.code || 'GO-' + String(index + 1).padStart(2, '0')
          parts.push('<span>培养目标</span>', `<b>${escape(code + ' ' + (goal?.title || ''))}</b>`)
        } else {
          const domain = this.atlas?.domains?.[index]
          parts.push('<span>知识领域</span>', `<b${domainColor(domain?.color)}>${escape(domain?.name || '')}</b>`)
        }
      } else if (this.selected) {
        const path = pathOf(this.selected)
        const node = nodeAt(this.graph, path)
        if (!node) { crumbs.hidden = true; return }
        const { course, unit, section, point } = node
        const di = this.atlas?.courseDomain?.[this.selected.course]
        const domain = di !== undefined ? this.atlas?.domains?.[di] : null
        if (domain && !domain.deleted) {
          parts.push(`<button type="button" data-act="atlas-domain" data-index="${di}"${domainColor(domain.color)}>${escape(domain.name)}</button>`)
        }
        if (!unit) parts.push(`<b>${escape(course.name)}</b>`)
        else {
          parts.push(`<button type="button" data-act="atlas-course" data-index="${this.selected.course}">${escape(course.name)}</button>`)
          if (!section && !point) parts.push(`<b>${escape(unit.name)}</b>`)
          else {
            parts.push(`<button type="button" data-act="crumb-unit">${escape(unit.name)}</button>`)
            if (section && !point) parts.push(`<b>${escape(section.name)}</b>`)
            else {
              if (section) parts.push(`<button type="button" data-act="crumb-section">${escape(section.name)}</button>`)
              if (point) parts.push(`<b>${escape(point)}</b>`)
            }
          }
        }
      }
      crumbs.innerHTML = parts.join('<i aria-hidden="true">/</i>')
      crumbs.hidden = false
    }
    domainBridges(domainIndex) {
      const domains = this.atlas?.domains
      if (!Array.isArray(domains) || domains.length < 2) return ''
      const counts = new Map()
      const bump = (other, weight = 1) => {
        if (other === undefined || other === domainIndex || !domains[other] || domains[other].deleted) return
        counts.set(other, (counts.get(other) || 0) + weight)
      }
      for (const indices of this.atlas.memberships?.values?.() || []) {
        const list = [...indices]
        if (!list.includes(domainIndex)) continue
        for (const other of list) bump(other, 1)
      }
      for (const edge of this.relations || []) {
        const da = this.atlas.courseDomain?.[edge.from[0]]
        const db = this.atlas.courseDomain?.[edge.to[0]]
        if (da === domainIndex) bump(db, 1)
        else if (db === domainIndex) bump(da, 1)
      }
      if (!counts.size) return ''
      const sorted = [...counts.entries()].sort((a, b) => b[1] - a[1])
      const max = sorted[0][1] || 1
      const rows = sorted.map(([other, count]) => {
        const target = domains[other]
        const pct = Math.max(12, Math.round(count / max * 100))
        return `<button type="button" class="kdg-bridge-row" data-act="atlas-domain" data-index="${other}"${domainColor(target.color)} style="${target.color ? `--land:${target.color};` : ''}--pct:${pct}%">
          <span class="kdg-bridge-head"><span class="kdg-bridge-name"><i></i>${escape(target.name)}</span><small>${count} 处连接</small></span>
          <span class="kdg-bridge-track" aria-hidden="true"><b></b></span>
        </button>`
      }).join('')
      return drawerSection('与其他领域的连接', sorted.length, `<div class="kdg-bridge-list">${rows}</div>`)
    }
    renderSearch() {
      const input = this.$('.kdg-graph-search-input')
      const query = searchText(input.value)
      if (!query) { this.closeSearch(); return }
      this.searchIndex ||= this.buildSearchIndex()
      const ranked = [[], [], [], []]
      for (const item of this.searchIndex) {
        if (item.key === query) ranked[0].push(item)
        else if (item.key.startsWith(query)) ranked[1].push(item)
        else if (item.key.includes(query)) ranked[2].push(item)
        else if (item.kind === 'goal' && item.description.includes(query)) ranked[3].push(item)
      }
      this.searchResults = ranked.flat()
      const labels = {course:'课程', point:'知识点', domain:'知识领域', goal:'培养目标'}
      const list = this.$('.kdg-search-options')
      list.innerHTML = this.searchResults.map(({kind, name, trail}, index) =>
        `<div id="${this.uid}-search-${index}" role="option" aria-selected="false" class="kdg-search-option" data-index="${index}" title="${escape(trail ? `${name}（${trail}）` : name)}">
          <strong>${escape(name)}</strong><span>${labels[kind]}</span>${trail ? `<small>${escape(trail)}</small>` : ''}
        </div>`).join('')
      list.hidden = !this.searchResults.length
      this.$('.kdg-search-empty').hidden = !list.hidden
      this.$('.kdg-search-popup').hidden = false
      input.setAttribute('aria-expanded', 'true')
      input.removeAttribute('aria-activedescendant')
      this.activeSearchIndex = -1
      list.scrollTop = 0
    }
    closeSearch() {
      const popup = this.$('.kdg-search-popup')
      if (!popup || popup.hidden) return
      popup.hidden = true
      const input = this.$('.kdg-graph-search-input')
      input.setAttribute('aria-expanded', 'false')
      input.removeAttribute('aria-activedescendant')
      this.searchResults = []
    }
    selectSearchResult(index) {
      const item = this.searchResults[index]
      if (!item) return
      this.$('.kdg-graph-search-input').value = ''
      this.closeSearch()
      if (!item.path || !this.matchesView(item.path)) this.setPointFilter('')
      if (item.path) this.selectNode(...item.path)
      else this.selectAtlasResult(item)
      if (this.goalView === 'chart') this.$('.knowledge-scene-points')?.focus({preventScroll:true})
    }
    selectAtlasResult({kind, index}) {
      const entry = (kind === 'goal' ? this.atlas?.goals : this.atlas?.domains)?.[index]
      if (!entry || entry.deleted) return
      this.setDomainsVisible(true)
      if (kind === 'goal') {
        this.setPointFilter('')
        this.scene?.locateGoal(index)
      } else {
        this.scene?.locateDomain(index)
      }
      this.showAtlasDetail({kind, index})
    }
    showAtlasDetail(selection) {
      this.selected = null
      this.atlasSelection = selection
      this.detailPage = 0
      this.renderDetail()
    }
    selectNode(course, topic = null, section = null, point = null) {
      const path = [course, topic, section, point]
      if (!nodeAt(this.graph, path) || !this.matchesView(path)) return
      this.atlasSelection = null
      this.selected = { course, topic, section, point }
      this.scene?.focus(...path)
      this.detailPage = 0
      this.renderDetail()
    }
    clearSelection() {
      if (!this.selected && !this.atlasSelection) return
      this.selected = null
      this.atlasSelection = null
      this.detailPage = 0
      this.renderDetail()
    }
    resetView() {
      this.scene?.reset()
      this.clearSelection()
    }
    onKeyDown(event) {
      if (this.dialog || event.defaultPrevented || event.isComposing || event.keyCode === 229) return
      const input = this.$('.kdg-graph-search-input')
      if (input && event.target === input && this.onSearchKey(event, input)) return
      if (this.goalView === 'chart' && !this.resultsIntro && input && (event.metaKey || event.ctrlKey) && !event.altKey &&
          event.key.toLowerCase() === 'k' && !this.dialog) {
        event.preventDefault()
        input.focus({preventScroll:true})
        if (!searchText(input.value)) this.renderSearchSuggestions()
        return
      }
      if (this.goalView === 'chart' && !this.resultsIntro && input && !event.metaKey && !event.ctrlKey && !event.altKey &&
          !event.target?.closest?.('input,textarea,select,[contenteditable="true"],dialog') &&
          (this.contains(event.target) || (event.target === this.ownerDocument.body && this.getClientRects().length))) {
        if (event.key === '/') { event.preventDefault(); input.focus({preventScroll:true}); if (!searchText(input.value)) this.renderSearchSuggestions(); return }
        if (event.key.toLowerCase() === 'f') { event.preventDefault(); this.resetView(); return }
      }
      if (event.key !== 'Escape') return
      const menu = this.$('.kdg-create-menu')
      if (menu?.open) {
        event.preventDefault()
        menu.open = false
        menu.querySelector('summary').focus()
        return
      }
      const exportOptions = this.$('.kdg-export-options')
      if (exportOptions && !exportOptions.hidden) {
        event.preventDefault()
        this.setExportOpen(false, true)
        return
      }
      if (this.selected || this.atlasSelection) {
        event.preventDefault()
        this.resetView()
      }
    }
    onSearchKey(event, input) {
      const popup = this.$('.kdg-search-popup')
      if (event.key === 'Escape' && !popup.hidden) {
        this.closeSearch()
      } else if (event.key === 'Enter') {
        if (popup.hidden) this.renderSearch()
        this.selectSearchResult(Math.max(0, this.activeSearchIndex))
      } else if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
        if (popup.hidden) this.renderSearch()
        const count = this.searchResults.length
        if (!count) return false
        const list = this.$('.kdg-search-options')
        const previous = this.activeSearchIndex
        const next = event.key === 'ArrowDown' ? (previous + 1) % count : (Math.max(0, previous) + count - 1) % count
        list.children[previous]?.setAttribute('aria-selected', 'false')
        const option = list.children[next]
        option.setAttribute('aria-selected', 'true')
        input.setAttribute('aria-activedescendant', option.id)
        this.activeSearchIndex = next
        if (option.offsetTop < list.scrollTop) list.scrollTop = option.offsetTop
        else if (option.offsetTop + option.offsetHeight > list.scrollTop + list.clientHeight) {
          list.scrollTop = option.offsetTop + option.offsetHeight - list.clientHeight
        }
      } else return false
      event.preventDefault()
      return true
    }
    relatedPoints(path) {
      const key = path.join('/')
      const nearby = []
      for (const edge of this.relations || []) {
        const outgoing = edge.from.join('/') === key
        if (!outgoing && edge.to.join('/') !== key) continue
        const target = outgoing ? edge.to : edge.from
        const node = nodeAt(this.graph, target)
        if (node?.point) nearby.push({ ...edge, target, node, outgoing })
      }
      return nearby
    }
    renderAtlasDetail(panel, {kind, index}) {
      const chart=this.goalView==='chart'
      let name, body, color, subtitle='', headerExtra=''
      if (kind === 'goal') {
        const goal = this.atlas.goals[index]
        name = goal.title
        const fields=goal.domains.map(({index})=>this.atlas.domains[index])
        const domains = goal.domains.map(({index}) => ({ index, name: this.atlas.domains[index].name,
          color:this.atlas.domains[index].color,
          note:chart ? this.atlas.domains[index].courses.length+' 门课程' : '' }))
        const stats=chart ? drawerCounts([[domains.length,'知识领域'],
          [new Set(fields.flatMap(d=>d.courses)).size,'关联课程'],
          [new Set(fields.flatMap(d=>d.members.filter(m=>m.path[3]!==null).map(m=>m.key))).size,'知识点']]) : ''
        if (chart) {
          subtitle=goal.code || 'GO-'+String(index+1).padStart(2,'0')
          headerExtra=`<p class="kdg-goal-text">${escape(goal.text)}</p>${stats}`
        }
        body = `${chart ? '' : `<p class="kdg-summary">培养目标</p><p class="kdg-goal-text">${escape(goal.text)}</p>`}
          ${goal.edited ? '<p class="kdg-origin">已在图谱内修订</p>' : ''}
          ${goal.source ? `<p class="kdg-origin">目标来源 · ${escape(goal.source)}</p>` : ''}
          ${goal.suggested ? '<p class="kdg-origin">课程底稿建议，待教研确认</p>' : ''}
          ${(chart ? drawerLinks : atlasLinks)('关联知识领域', 'atlas-domain', domains, '暂无关联知识领域')}`
      } else {
        const domain = this.atlas.domains[index]
        name = domain.name
        color = domain.color
        const courses = domain.courses.map(index => {
          const course = this.graph.courses[index]
          const count = (domain.pointCounts.get(index) || 0) + ' 个领域内知识点'
          return chart ? drawerCourse(course, index, this.input.courses, color, count) : {index, name:course.name, note:count}
        })
        const goals = domain.goals.map(({index, manual}) => {
          const goal = this.atlas.goals[index]
          const note = [manual ? '人工关联' : '', chart && goal.suggested ? '课程底稿建议' : ''].filter(Boolean).join(' · ')
          return {index, name:goal.title, note, side:chart ? goal.code : ''}
        })
        const pointCount = [...domain.pointCounts.values()].reduce((total, count) => total + count, 0)
        const courseLinks = (chart ? drawerLinks : atlasLinks)('关联课程', 'atlas-course', courses, '暂无关联课程')
        const goalLinks = (chart ? drawerLinks : atlasLinks)('关联培养目标', 'atlas-goal', goals, '暂无关联培养目标')
        const bridges = chart ? this.domainBridges(index) : ''
        if (chart) {
          headerExtra = `${domain.description ? `<p class="kdg-goal-text">${escape(domain.description)}</p>` : ''}
            ${drawerCounts([[courses.length,'门课程'],[pointCount,'知识点'],[goals.length,'培养目标']])}`
        }
        body = `${chart ? '' : `<p class="kdg-summary">知识领域</p>${domain.description ? `<p class="kdg-goal-text">${escape(domain.description)}</p>` : ''}`}
          ${domain.added ? `<p class="kdg-origin">${domain.imported ? '模板导入' : '人工添加'}</p>` : ''}
          ${chart ? '' : `<p class="kdg-node-total">${courses.length} 门课程 · ${pointCount} 个知识点</p>`}
          ${goalLinks + courseLinks + bridges}`
      }
      panel.hidden = false
      panel.innerHTML = `${detailHeading(name,chart && (kind==='goal'?'培养目标':'知识领域'),subtitle,true,
        kind==='goal' ? 'globe' : 'domainNode',color,headerExtra)}
        <div class="kdg-detail-body">${body}</div>`
    }
    stopDetailMotion() {
      this.detailAnimations?.forEach(animation => animation.cancel())
      this.detailAnimations = null
      this.detailGhost?.remove()
      this.detailGhost = null
    }
    renderDetail() {
      const panel = this.$('.kdg-detail')
      this.stopDetailMotion()
      const animate = typeof panel.animate === 'function' && !root.matchMedia?.('(prefers-reduced-motion: reduce)').matches
      if (this.goalView==='chart') {
        const wasHidden=panel.hidden
        this.renderDetailContent()
        if (animate && wasHidden && !panel.hidden) {
          const compact=this.$('.kdg-stage').clientWidth<=740
          this.detailAnimations=[panel.animate([{opacity:0,transform:compact?'translateY(32px)':'translateX(40px)'},
            {opacity:1,transform:'none'}],{duration:260,easing:'cubic-bezier(.22,.75,.18,1)'})]
        }
        return
      }
      const previousRect = animate && !panel.hidden ? panel.getBoundingClientRect() : null
      const leaving = previousRect?.height ? panel.cloneNode(true) : null
      const previousScroll = panel.querySelector?.('.kdg-detail-body')?.scrollTop || 0
      this.renderDetailContent()
      if (!animate) return

      const animations = []
      if (leaving) {
        const stage = this.$('.kdg-stage')
        const stageRect = stage.getBoundingClientRect()
        leaving.setAttribute('aria-hidden', 'true')
        leaving.inert = true
        Object.assign(leaving.style, {
          position: 'absolute', zIndex: '4', pointerEvents: 'none', margin: '0', maxHeight: 'none',
          left: (previousRect.left - stageRect.left) + 'px', top: (previousRect.top - stageRect.top) + 'px',
          width: previousRect.width + 'px', height: previousRect.height + 'px'
        })
        stage.appendChild(leaving)
        const body = leaving.querySelector('.kdg-detail-body')
        if (body) body.scrollTop = previousScroll
        this.detailGhost = leaving
        const exit = leaving.animate([
          { opacity: 1, transform: 'translateX(0)' },
          { opacity: 0, transform: `translateX(${stageRect.left - previousRect.right - 16}px)` }
        ], { duration: 240, easing: 'cubic-bezier(.4,0,.2,1)', fill: 'forwards' })
        exit.finished.then(() => leaving.remove(), () => leaving.remove())
        animations.push(exit)
      }
      if (!panel.hidden) {
        animations.push(panel.animate([
          { opacity: 0, transform: 'translateX(calc(-100% - 24px))' },
          { opacity: 1, transform: 'translateX(0)' }
        ], { duration: 360, delay: leaving ? 120 : 0, easing: 'cubic-bezier(.22,.75,.18,1)', fill: 'both' }))
      }
      this.detailAnimations = animations
      Promise.allSettled(animations.map(animation => animation.finished)).then(() => {
        if (this.detailAnimations === animations) this.stopDetailMotion()
      })
    }
    renderDetailContent() {
      const panel = this.$('.kdg-detail')
      const selection = this.selected
      this.scene?.setPreview?.(null)
      this.$('.kdg-stage').classList.toggle('kdg-has-detail', Boolean(selection || this.atlasSelection))
      this.renderCrumbs()
      if (this.atlasSelection) { this.renderAtlasDetail(panel, this.atlasSelection); return }
      if (!selection) { panel.hidden = true; return }
      const path = pathOf(selection)
      const { course, unit, section, point, name } = nodeAt(this.graph, path)
      const children = []
      const addChild = (action, index, name, childPath) => {
        if (this.matchesView(childPath)) children.push({ action, index, name })
      }
      let courseSummary = ''
      if (!unit) {
        courseSummary = this.pointFilter
          ? (this.pointSummaries[this.pointFilter].counts.get(path.join('/')) || 0) + ' 个' + pointFilters[this.pointFilter]
          : knowledgeCounts(course.topics).points + ' 个知识点'
        if (this.goalView === 'chart') course.topics.forEach((item, index) =>
          addChild('chart-unit', index, item.name, [selection.course, index, null, null]))
      } else if (!point) {
        if (!section) (unit.sections || []).forEach((item, index) => addChild('section', index, item.name, [selection.course, selection.topic, index, null]))
        const names = (section || unit).points || []
        names.forEach((label, index) => addChild('point', index, label, [selection.course, selection.topic, selection.section, index]))
      }
      const owner = section || unit
      const origin = point ? owner.pointSources?.[selection.point] : null
      const note = point ? owner.pointNotes?.[selection.point] : owner || course
      const nameEdited = point ? owner.editedPoints?.includes(selection.point) : owner?.nameEdited
      this.nearby = point ? this.relatedPoints(path) : []
      const chart=this.goalView==='chart'
      const domains = this.atlas?.domains || []
      const courseColor = index => domains[this.atlas?.courseDomain?.[index]]?.color
      const selfSem = chart && point ? courseTermNumber(course, this.input.courses).number : 0
      const branches = pagePart(children, this.detailPage).map(child =>
        `<button type="button" data-act="${child.action}" data-index="${child.index}"><span>${escape(child.name)}</span>${icon('right')}</button>`).join('')
      const links = pagePart(this.nearby, this.detailPage).map((edge, offset) => {
        const index = this.detailPage * pageSize + offset
        const direction = edge.outgoing ? '关联至' : '关联自'
        const otherSem = chart ? courseTermNumber(edge.node.course, this.input.courses).number : 0
        const seqTag = selfSem && otherSem && selfSem !== otherSem ? (otherSem < selfSem ? '先修 · ' : '后续 · ') : ''
        const label = edge.label + (edge.manual ? ' · 人工关联' : '')
        return chart ? drawerRow('relation', {index, name:edge.node.point, color:courseColor(edge.target[0]),
          note:`${edge.node.course.name} · ${label}`, side:seqTag + direction}) :
          `<button type="button" class="kdg-relation" data-act="relation" data-index="${index}"><span class="kdg-relation-type">${escape(edge.label)} · ${direction}${edge.manual ? ' · 人工关联' : ''}</span><strong>${escape(edge.node.point)} ${icon('right')}</strong></button>`
      }).join('')
      const pathKey = path.join('/')
      const isUnassigned = this.atlas?.unassigned?.has(pathKey)
      const domainIndices = this.atlas ? root.KnowledgeDomainAtlas.relatedDomains(this.atlas, path) : []
      const subtitle=chart && unit ? [course.name,section || point ? unit.name : '',point ? section?.name : ''].filter(Boolean).join(' › ') : ''
      const color = courseColor(selection.course)
      const courseLink = unit ? (chart ? drawerLinks('所属课程', 'atlas-course',
        [drawerCourse(course, selection.course, this.input.courses, color, knowledgeCounts(course.topics).points + ' 个知识点')]) :
        `<dl class="kdg-detail-domain"><dt>所属课程</dt><dd>${escape(course.name)}</dd></dl>`) : ''
      const pointRole = chart && point && (domainIndices.length > 1 || this.nearby.length > 0) ? (() => {
        const isShared = domainIndices.length > 1
        const isHub = this.nearby.length >= 2 || (isShared && this.nearby.length > 0)
        const roleTitle = isHub && isShared ? '跨领域枢纽知识点' : isShared ? '跨领域桥接知识点' : isHub ? '跨课程枢纽知识点' : '跨课程关联知识点'
        const linkedCourses = new Set(this.nearby.map(e => e.target[0])).size
        const roleDesc = [isShared ? `横跨 ${domainIndices.length} 个知识领域` : '', linkedCourses ? `连接 ${linkedCourses} 门其他课程（${this.nearby.length} 条关联）` : ''].filter(Boolean).join(' · ')
        return `<div class="kdg-point-role" data-shared="${isShared}">${icon(isShared ? 'sharedDomains' : 'connections')}<div><strong>${roleTitle}</strong><small>${roleDesc}</small></div></div>`
      })() : ''
      const headerStats = chart ? drawerCounts(point
        ? [[1, '所属课程'], [domainIndices.length, '知识领域'], [this.nearby.length, '关联知识点']]
        : [[domainIndices.length, '知识领域'], [children.length, '下级节点'], [knowledgeCounts(unit ? [section || unit] : course.topics).points, '知识点']]) : ''
      panel.hidden = false
      panel.innerHTML = `${detailHeading(name,chart && (unit ? nodeKind({point,section}) : '课程'),subtitle,false,unit ? 'sharedDomains' : 'courseNode',color,headerStats)}
        <div class="kdg-detail-body">
        ${pointRole}
        ${chart ? '' : courseSummary ? `<p class="kdg-node-total">${courseSummary}</p>` : ''}
        ${courseLink}
        ${domainList(unit ? '所属知识领域' : '所在知识领域', domains, domainIndices, chart)}
        ${isUnassigned ? '<p class="kdg-summary">没有相关领域</p>' : ''}
        ${note?.description && !(isUnassigned && note.description === '课程实训补充建议，待教学审核。') ? `<p class="kdg-goal-text">${escape(note.description)}</p>` : ''}
        ${[['知识点标签', note?.tags], ['节点关系', note?.relations], ['思政元素', note?.civic], ['设计方式', note?.design]].filter(([,value]) => value).map(([label,value]) => `<p class="kdg-origin">${label} · ${escape(value)}</p>`).join('')}
        ${note?.added || (!unit && course.source === '人工添加') ? '<p class="kdg-origin">人工添加</p>' : ''}
        ${origin?.fileName ? `<p class="kdg-origin">资料 · ${escape(origin.fileName)}</p>` : ''}
        ${origin?.evidence ? `<blockquote class="kdg-evidence">${escape(origin.evidence)}</blockquote>` : ''}
        ${nameEdited ? '<p class="kdg-origin">名称已人工修订</p>' : ''}
        ${branches ? `<div class="kdg-children">${chart ? '<h5>下级节点</h5>' : ''}${branches}</div>` : ''}
        ${links ? (chart ? drawerSection('关联知识点', this.nearby.length, links) :
          `<div class="kdg-relations"><h5>跨课程关联 · ${this.nearby.length}</h5>${links}</div>`) : ''}
        </div>${pager(children.length + this.nearby.length, this.detailPage, 'detail-page')}`
    }

    addDialog(title, body, footer = '', description = '', { alert = false } = {}) {
      this.scene?.pauseRotation()
      this.closeDialog()
      const dialog = document.createElement('dialog')
      dialog.className = 'kdg-dialog'
      dialog.setAttribute('aria-labelledby', this.uid + '-title')
      if (alert) {
        dialog.setAttribute('role', 'alertdialog')
        dialog.setAttribute('aria-describedby', this.uid + '-dialog-body')
      }
      dialog.innerHTML = `<header class="kdg-dialog-head"><div><h2 id="${this.uid}-title">${escape(title)}</h2>${description ? `<p>${escape(description)}</p>` : ''}</div>${control('cancel', '关闭窗口', 'close')}</header>
        <div class="kdg-dialog-scroll" id="${this.uid}-dialog-body">${body}</div>${footer ? `<footer class="kdg-dialog-foot">${footer}</footer>` : ''}`
      this.append(dialog)
      dialog.addEventListener('cancel', event => { event.preventDefault(); this.closeDialog() })
      this.dialog = dialog
      dialog.showModal()
      return dialog
    }
    closeDialog() {
      this.job?.abort()
      this.job = null
      this.draft = null
      this.deleteTarget = null
      this.atlasTarget = null
      this.nodeEditor = null
      if (this.dialog) {
        this.dialog.close()
        this.dialog.remove()
        this.dialog = null
      }
    }
    hasGraphData() {
      return Boolean(this.graph)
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
      if (this.readOnly || !this.graph) return
      this.initialize()
    }
    fillData() {
      if (this.readOnly || this.graph) return
      try {
        if (this.storageKey) root.localStorage.removeItem(this.storageKey)
      } catch {}
      this.loadContext()
      if (!this.graph) {
        const seeded = root.KnowledgeDomainModel?.fromCurriculum?.(this.input)
        if (validGraph(seeded)) {
          this.graph = this.withPracticePoints(seeded)
          this.save()
          this.renderWorkspace()
        }
      }
    }
    courseGroupDialog() {
      this.addDialog('确认使用课程群图谱覆盖当前数据？', `<div class="kdg-delete-impact">
        <p>切换为「${escape(this.input.major)}」的课程群图谱后，将替换当前知识领域图谱中的全部数据，包括知识领域、培养目标、跨领域关联及手工编辑内容。</p>
        <p class="kdg-delete-warning"><strong>当前图谱数据将被覆盖且无法恢复，请谨慎确认。</strong></p>
      </div>`,
      '<button type="button" class="kdg-secondary" data-act="cancel" autofocus>取消</button><button type="button" class="kdg-primary kdg-danger" data-act="confirm-use-course-group">确认覆盖</button>',
      '', { alert: true })
    }
    initializeDialog() {
      this.addDialog('初始化知识领域图谱',
        '<p>初始化将清除本次图谱建设结果及手工修改。初始化后可重新选择图谱创建方式。</p><p class="kdg-status kdg-error" role="status" hidden></p>',
        '<button type="button" class="kdg-secondary" data-act="cancel" autofocus>取消</button><button type="button" class="kdg-primary" data-act="confirm-initialize">确认初始化</button>')
    }
    initialize() {
      try {
        if (this.storageKey) root.localStorage.setItem(this.storageKey, initializedRecord)
      } catch {
        const status = this.$('.kdg-dialog .kdg-status')
        if (status) {
          status.textContent = '浏览器暂时无法保存初始化状态，请重试。'
          status.hidden = false
        }
        return
      }
      this.loadContext()
      this.$('.kdg-create-menu summary, .kdg-method-ai')?.focus({ preventScroll: true })
    }
    showImportErrors(file, errors, summary) {
      const dialog = this.addDialog('导入结果',
        '<p data-import-summary></p><p>错误文件保留原工作表名称和行号，每行末列列出错误原因。</p><p class="kdg-status" role="status" hidden></p>',
        '<button type="button" class="kdg-secondary" data-import-errors>下载错误文件</button><button type="button" class="kdg-primary" data-act="cancel">完成</button>')
      dialog.querySelector('[data-import-summary]').textContent = summary
      const status = dialog.querySelector('[role="status"]')
      const download = () => {
        try {
          root.XLSX.writeFile(root.KnowledgeDomainWorkbook.errorWorkbook(errors), file.name.replace(/\.xlsx$/i, '') + '_导入错误.xlsx')
          status.hidden = true
        } catch {
          status.textContent = '下载未完成，请点击“下载错误文件”重试。'
          status.hidden = false
        }
      }
      dialog.querySelector('[data-import-errors]').onclick = download
      download()
    }
    importDialog(selection = { mode: 'add', file: null }) {
      if (this.readOnly || this.historyShown) return
      const template = '知识领域图谱导入模板.xlsx'
      const hasGraphData = Boolean(this.graph?.courses?.length && this.atlas)
      const modeControl = this.graph ? `<label class="kdg-import-mode">导入模式
        <select class="kdg-name">
          <option value="add">新增数据</option>
          <option value="update">仅更新数据</option>
          ${this.graph.mode !== 'course-group' ? '<option value="replace">覆盖数据</option>' : ''}
        </select></label>
        <p class="kdg-mode-help"></p>` : ''
      const dialog = this.addDialog('模板导入', `${modeControl}
        <section class="kdg-import-guide"><h3>导入说明</h3>
        <div class="kdg-template-download">
          <a href="./src/knowledge-domain/${template}" download="${template}" data-import-template>下载 Excel 模板</a>
          ${hasGraphData ? `<label class="kdg-template-option"><input type="checkbox" data-import-include-graph ${selection.includeGraph ? 'checked' : ''}>包含当前图谱数据</label>` : ''}
        </div>
        ${hasGraphData ? '' : '<p>当前暂无图谱数据，可下载标准模板填写。</p>'}
        <p>填写课程群图谱、知识领域关系和培养目标。</p>
        <p>保留各表前两行的说明和字段名称，从第三行开始填写。每张表最多支持 10000 行数据、200 列。</p>
        <p>课程、知识点和领域名称须与本工作簿中的记录一致。导入时跳过引用错误的行，并自动下载错误文件。</p></section>
        <div class="kdg-upload-row"><button class="kdg-secondary" type="button" data-import-upload>${icon('upload')}上传文件</button><span class="kdg-import-file"></span></div>
        <input type="file" accept=".xlsx" aria-label="上传 Excel 工作簿" hidden>
        <p class="kdg-status kdg-error" role="alert" hidden></p>`,
        '<button type="button" class="kdg-secondary" data-act="cancel">取消</button><button type="button" class="kdg-primary" data-import-submit>确定</button>')
      const select = dialog.querySelector('select')
      const modeHelp = dialog.querySelector('.kdg-mode-help')
      const input = dialog.querySelector('input[type="file"]')
      const includeGraph = dialog.querySelector('[data-import-include-graph]')
      const submit = dialog.querySelector('[data-import-submit]')
      const status = dialog.querySelector('[role="alert"]')
      if (includeGraph) includeGraph.onchange = () => { selection.includeGraph = includeGraph.checked }
      dialog.querySelector('[data-import-template]').onclick = event => {
        if (!includeGraph?.checked) return
        event.preventDefault()
        status.hidden = true
        try {
          const book = root.KnowledgeDomainWorkbook.exportWorkbook(this.graph, this.atlas)
          const major = this.graph.major.replace(/[\\/:*?"<>|\x00-\x1f]/g, '_')
          root.XLSX.writeFile(book, `${major}-知识领域图谱导入模板.xlsx`)
        } catch (error) {
          status.textContent = error.message || '图谱数据下载失败，请重试。'
          status.hidden = false
        }
      }
      const help = {
        add: '按课程和知识路径匹配，保留已有内容，补充新节点和关联。',
        update: '按课程和知识路径、领域名称及目标名称匹配，仅更新已有记录。',
        replace: '用工作簿中的数据整体替换当前图谱。'
      }
      function refresh() {
        if (modeHelp) modeHelp.textContent = help[selection.mode]
        dialog.querySelector('.kdg-import-file').textContent = selection.file?.name || '支持 .xlsx'
        submit.disabled = !selection.file
        status.hidden = true
      }
      if (select) {
        select.value = selection.mode
        select.onchange = () => { selection.mode = select.value; refresh() }
      }
      dialog.querySelector('[data-import-upload]').onclick = () => input.click()
      input.onchange = () => { selection.file = input.files[0]; refresh() }
      refresh()
      submit.onclick = async () => {
        const { file } = selection
        const errors = []
        const mode = select ? selection.mode : 'add'
        submit.disabled = input.disabled = true
        if (select) select.disabled = true
        status.hidden = true
        try {
          if (!file || !/\.xlsx$/i.test(file.name)) throw new Error('请选择 .xlsx 工作簿。')
          const bytes = await file.arrayBuffer()
          if (this.dialog !== dialog) return
          const tables = root.KnowledgeDomainWorkbook.read(bytes)
          const original = this.graph
          const graph = root.KnowledgeDomainWorkbook.apply(tables, mode, original, this.atlas, this.input.major, errors)
          if (!validGraph(graph)) throw new Error('工作簿缺少有效课程结构。')
          const commit = activeDialog => {
            const message = activeDialog.querySelector('[role="alert"]')
            try {
              if (this.dialog !== activeDialog || this.graph !== original) return
              if (root.localStorage.getItem(this.storageKey) !== this.storedRecord) throw new Error('图谱已在其他页面更新，请刷新后重新导入。')
              const names = [...new Set([...(mode === 'replace' ? [] : this.fileNames), file.name])]
              this.writeGraph(graph, names)
              this.applyRecord({graph, fileNames: names})
            } catch (error) {
              message.textContent = error.message.includes('其他页面') ? error.message : '浏览器暂时无法保存导入结果，请重试。'
              message.hidden = false
              return
            }
            this.closeDialog()
            this.renderWorkspace()
            if (errors.length) this.showImportErrors(file, errors, `有效数据已导入，已跳过 ${errors.length} 行填写有误的记录。`)
            else this.$('.kdg-graph-search-input')?.focus({preventScroll: true})
          }
          if (mode === 'replace') {
            const warning = this.addDialog('确认覆盖当前图谱？', `<div class="kdg-delete-impact">
              <p>将用<strong>《${escape(file.name)}》</strong>替换「${escape(this.input.major)}」的全部图谱数据，包括课程知识点、知识领域、培养目标及其关联。</p>
              ${errors.length ? `<p>工作簿中有 ${errors.length} 行填写有误，确认覆盖后将跳过这些行并下载错误文件。</p>` : ''}
              <p class="kdg-delete-warning"><strong>现有数据和手工修改将被覆盖，此操作不可撤销。</strong></p>
              <p class="kdg-status kdg-error" role="alert" hidden></p></div>`,
              '<button type="button" class="kdg-secondary" data-import-back autofocus>返回检查</button><button type="button" class="kdg-primary kdg-danger" data-import-confirm>确认覆盖</button>', '', {alert: true})
            warning.querySelector('[data-import-back]').onclick = () => this.importDialog(selection)
            warning.querySelector('[data-import-confirm]').onclick = () => commit(warning)
          } else commit(dialog)
        } catch (error) {
          if (this.dialog !== dialog) return
          if (errors.length) {
            this.showImportErrors(file, errors, `本次导入未保存。${error.message} 错误文件中记录了 ${errors.length} 行填写问题。`)
            return
          }
          status.textContent = error.message || '无法读取工作簿，请使用下载的模板。'
          status.hidden = false
        } finally {
          if (this.dialog === dialog) {
            submit.disabled = input.disabled = false
            if (select) select.disabled = false
          }
        }
      }
    }
    graphPointCount(graph = this.graph) {
      if (!graph?.courses?.length) return 0
      return knowledgeCounts(graph.courses.flatMap(course => course.topics || [])).points
    }
    createDialog() {
      const hasGraph = Boolean(this.graph?.courses?.length)
      const pointCount = this.graphPointCount()
      const mode = hasGraph ? 'incremental' : 'overwrite'
      const modeSection = hasGraph ? `<div class="kdg-field kdg-ai-mode-section">
          <div class="kdg-field-head"><strong>生成方式</strong></div>
          <div class="kdg-ai-modes" role="radiogroup" aria-label="生成方式">
            <button type="button" role="radio" class="kdg-ai-mode-card" data-act="ai-mode" data-mode="incremental" aria-checked="true">
              <span class="kdg-ai-mode-top"><span class="kdg-ai-radio-dot" aria-hidden="true"></span><strong>基于当前图谱修改</strong><span class="kdg-ai-badge is-recommend">推荐</span></span>
              <small>保留现有领域与知识点，结合新资料或要求做局部增补、合并与关联优化</small>
            </button>
            <button type="button" role="radio" class="kdg-ai-mode-card is-overwrite" data-act="ai-mode" data-mode="overwrite" aria-checked="false">
              <span class="kdg-ai-mode-top"><span class="kdg-ai-radio-dot" aria-hidden="true"></span><strong>全新覆盖生成</strong><span class="kdg-ai-badge is-overwrite">覆盖</span></span>
              <small>忽略当前图谱数据，按知识库与上传资料从零重新构建完整图谱</small>
            </button>
          </div>
        </div>
        <div class="kdg-field kdg-ai-scope-section">
          <div class="kdg-field-head"><strong>修改范围约束</strong></div>
          <div class="kdg-ai-scopes" role="radiogroup" aria-label="修改范围约束">
            <label class="kdg-ai-scope-option" data-checked="true">
              <input type="radio" name="${this.uid}-ai-scope" data-ai-scope value="append" checked>
              <span>仅增补与补全关联（不删改现有节点）</span>
            </label>
            <label class="kdg-ai-scope-option" data-checked="false">
              <input type="radio" name="${this.uid}-ai-scope" data-ai-scope value="adjust">
              <span>允许调整 / 合并已有节点</span>
            </label>
          </div>
        </div>` : ''
      const footer = `<div class="kdg-status" role="status" hidden></div><span class="kdg-ai-foot-hint" hidden></span><div class="kdg-ai-foot-actions"><button type="button" class="kdg-secondary" data-act="cancel">取消</button><button type="button" class="kdg-primary" data-act="generate">开始生成</button></div>`
      const initialTitle = hasGraph ? 'AI智能生成' : 'AI智能创建'
      const initialSubtitle = hasGraph
        ? '在现有图谱基础上按需增补或优化，保留已沉淀结构'
        : '根据知识库生成图谱，可补充要求提升生成效果'
      const dialog = this.addDialog(initialTitle, `${modeSection}
        <div class="kdg-field"><div class="kdg-field-head"><strong>上传附件</strong><small class="kdg-ai-upload-hint">可选 · 课件、教学大纲、行业标准等</small></div>
          <button type="button" class="kdg-ai-drop" data-act="upload" aria-describedby="${this.uid}-drop-hint">${aiUploadIcon}
            <strong class="kdg-ai-drop-title">课件/教学大纲等</strong>
            <small id="${this.uid}-drop-hint">拖拽文件到这里，或 <u>点击上传</u>（支持 DOCX、PDF，单个不超过 30MB）</small></button>
          <input type="file" class="kdg-file-input" multiple accept=".docx,.pdf" hidden><div class="kdg-files" aria-live="polite"></div></div>
        <label class="kdg-field"><span class="kdg-field-head"><strong class="kdg-ai-req-label">补充要求</strong><small class="kdg-ai-req-hint">可选 · 告诉 AI 你希望怎么组织</small></span>
          <textarea class="kdg-requirements" rows="3" placeholder="输入课程范围、知识重点或单元划分要求..."></textarea></label>`, footer,
        initialSubtitle)
      dialog.classList.add('kdg-ai-dialog')
      const head = dialog.querySelector('.kdg-dialog-head')
      if (head && !head.querySelector('.kdg-ai-dico')) {
        head.insertAdjacentHTML('afterbegin', `<span class="kdg-ai-dico" aria-hidden="true">${aiDialogIcon}</span>`)
      }
      const close = dialog.querySelector('.kdg-dialog-head [data-act="cancel"]')
      close.innerHTML = aiCloseIcon
      dialog.querySelector('.kdg-dialog-foot').insertAdjacentHTML('beforebegin', `<section class="kdg-ai-progress" aria-label="图谱生成进度" hidden>
        <div class="kdg-ai-glow" aria-hidden="true">
          <div class="kdg-ai-glow-right"><div><span><img src="${aiAsset('glow-right.svg')}" alt=""></span></div></div>
          <div class="kdg-ai-glow-left"><div><span><img src="${aiAsset('glow-left.svg')}" alt=""></span></div></div>
          <div class="kdg-ai-pixels" style="--kdg-ai-mask:url('${aiAsset('pixels-mask.svg')}')"><span><img src="${aiAsset('pixels.svg')}" alt=""></span></div>
          <div class="kdg-ai-glow-base"><span><img src="${aiAsset('glow-base.svg')}" alt=""></span></div>
        </div>
        <div class="kdg-ai-progress-main"><img class="kdg-ai-orb" alt="" width="100" height="100">
          <ol class="kdg-ai-steps">${aiSteps.map(step => `<li>${step}</li>`).join('')}</ol>
          <p class="kdg-ai-progress-detail" role="status"></p></div></section>
        <section class="kdg-ai-overwrite-confirm" aria-label="确认覆盖当前图谱" hidden></section>
        <section class="kdg-ai-diff" aria-label="增量修改预览确认" hidden></section>`)
      this.draft = {
        hasGraph,
        pointCount,
        mode,
        scope: 'append',
        view: 'form',
        requirements: '',
        files: [],
        error: '',
        progress: '',
        stage: 0,
        diff: null,
        selectedDiffIds: new Set(),
      }
      this.$('.kdg-requirements').value = ''
      const drop = dialog.querySelector('.kdg-ai-drop')
      const dragging = on => { if (!this.job) drop.toggleAttribute('data-dragging', on) }
      drop.addEventListener('dragenter', event => { event.preventDefault(); dragging(true) })
      drop.addEventListener('dragover', event => { event.preventDefault(); if (event.dataTransfer) event.dataTransfer.dropEffect = this.job ? 'none' : 'copy' })
      drop.addEventListener('dragleave', event => { if (!drop.contains(event.relatedTarget)) dragging(false) })
      drop.addEventListener('drop', event => {
        event.preventDefault()
        drop.removeAttribute('data-dragging')
        if (event.dataTransfer?.files?.length) void this.readFiles(event.dataTransfer.files)
      })
      this.updateDraft()
    }
    setAiMode(mode) {
      if (!this.draft || !this.draft.hasGraph || this.job) return
      if (mode !== 'incremental' && mode !== 'overwrite') return
      if (this.draft.mode === mode) return
      this.draft.mode = mode
      this.draft.error = ''
      this.updateDraft()
    }
    setAiScope(scope) {
      if (!this.draft || !this.draft.hasGraph || this.job) return
      if (scope !== 'append' && scope !== 'adjust') return
      this.draft.scope = scope
      this.draft.error = ''
      this.updateDraft()
    }
    showOverwriteConfirm() {
      if (!this.draft || !this.draft.hasGraph || this.job) return
      this.draft.error = ''
      this.draft.view = 'confirm-overwrite'
      this.updateDraft()
      this.$('[data-act="overwrite-back"]')?.focus({ preventScroll: true })
    }
    toggleDiffItem(id, checked) {
      const diff = this.draft?.diff
      if (!diff || this.job) return
      const selected = this.draft.selectedDiffIds
      if (checked) {
        selected.add(id)
        const item = diff.items.find(entry => entry.id === id)
        if (item?.type === 'add-relation') {
          if (item.fromAddId) selected.add(item.fromAddId)
          if (item.toAddId) selected.add(item.toAddId)
        }
      } else {
        selected.delete(id)
        for (const entry of diff.items) {
          if (entry.type === 'add-relation' && (entry.fromAddId === id || entry.toAddId === id)) {
            selected.delete(entry.id)
          }
        }
      }
      this.draft.error = ''
      this.updateDraft()
    }
    toggleDiffGroup(type, checked) {
      const diff = this.draft?.diff
      if (!diff || this.job) return
      const groupItems = diff.items.filter(item => item.type === type)
      for (const item of groupItems) {
        if (checked) {
          this.draft.selectedDiffIds.add(item.id)
          if (item.type === 'add-relation') {
            if (item.fromAddId) this.draft.selectedDiffIds.add(item.fromAddId)
            if (item.toAddId) this.draft.selectedDiffIds.add(item.toAddId)
          }
        } else {
          this.draft.selectedDiffIds.delete(item.id)
          if (type === 'add-point') {
            for (const rel of diff.items) {
              if (rel.type === 'add-relation' && (rel.fromAddId === item.id || rel.toAddId === item.id)) {
                this.draft.selectedDiffIds.delete(rel.id)
              }
            }
          }
        }
      }
      this.draft.error = ''
      this.updateDraft()
    }
    toggleDiffAll(checked) {
      const diff = this.draft?.diff
      if (!diff || this.job) return
      if (checked) this.draft.selectedDiffIds = new Set(diff.items.map(item => item.id))
      else this.draft.selectedDiffIds.clear()
      this.draft.error = ''
      this.updateDraft()
    }
    renderOverwriteConfirm() {
      const container = this.$('.kdg-ai-overwrite-confirm')
      if (!container || !this.draft) return
      const coursesCount = this.graph?.courses?.length || 0
      const pointsCount = this.graphPointCount()
      const domainCount = this.atlas ? this.atlas.domains.filter(d => !d.deleted).length : 0
      const relCount = this.relations?.length || 0
      container.innerHTML = `<div class="kdg-ai-confirm-card">
        <div class="kdg-ai-confirm-banner">
          <span class="kdg-ai-confirm-badge">高风险覆盖提示</span>
          <strong>即将全量替换「${escape(this.graph?.major || this.input.major)}」当前图谱</strong>
        </div>
        <div class="kdg-ai-confirm-stats">
          ${domainCount ? `<span><b>${domainCount}</b> 个知识领域</span>` : ''}
          <span><b>${coursesCount}</b> 门课程</span>
          <span><b>${pointsCount}</b> 个知识点</span>
          <span><b>${relCount}</b> 条跨课程关联</span>
        </div>
        <p>选择「全新覆盖生成」将忽略当前图谱结构与已有手工修改，根据知识库与本次参考资料从零重新构建完整图谱，覆盖后无法撤销。</p>
        <p class="kdg-ai-confirm-tip">如果仅需补充新知识点、补全跨课程关联或局部优化节点，建议点击「返回修改」并选用「基于当前图谱修改」。</p>
      </div>`
    }
    renderDiffPreview() {
      const container = this.$('.kdg-ai-diff')
      const diff = this.draft?.diff
      if (!container || !diff) return
      const selected = this.draft.selectedDiffIds
      const items = diff.items || []
      const addPoints = items.filter(item => item.type === 'add-point')
      const optNodes = items.filter(item => item.type === 'optimize-node')
      const addRels = items.filter(item => item.type === 'add-relation')
      const totalSelected = items.filter(item => selected.has(item.id)).length
      const allChecked = items.length > 0 && totalSelected === items.length

      const groups = [
        { type: 'add-point', title: '新增知识点', badge: '+', tone: 'add', items: addPoints },
        { type: 'optimize-node', title: '节点优化与合并', badge: '~', tone: 'opt', items: optNodes },
        { type: 'add-relation', title: '跨课程关联补全', badge: '+', tone: 'rel', items: addRels },
      ].filter(group => group.items.length > 0)

      const renderItem = item => {
        const checked = selected.has(item.id)
        if (item.type === 'add-point') {
          const location = [item.unitName, item.sectionName].filter(Boolean).join(' › ')
          return `<label class="kdg-diff-item" data-selected="${checked}">
            <input type="checkbox" data-diff-item="${escape(item.id)}" ${checked ? 'checked' : ''}>
            <div class="kdg-diff-item-body">
              <div class="kdg-diff-item-top">
                <span class="kdg-diff-tag is-add">+ 新增</span>
                <strong>${escape(item.pointName)}</strong>
                ${item.domainName ? `<span class="kdg-diff-domain">${escape(item.domainName)}</span>` : ''}
              </div>
              <div class="kdg-diff-item-meta">所属课程：${escape(item.courseName)}${location ? ` · 位置：${escape(location)}` : ''}</div>
              ${item.description ? `<p class="kdg-diff-item-desc">${escape(item.description)}</p>` : ''}
            </div>
          </label>`
        }
        if (item.type === 'optimize-node') {
          const location = [item.unitName, item.sectionName].filter(Boolean).join(' › ')
          const beforeText = item.kind === 'merge'
            ? (item.beforeNames || []).join(' + ')
            : item.beforeName
          return `<label class="kdg-diff-item" data-selected="${checked}">
            <input type="checkbox" data-diff-item="${escape(item.id)}" ${checked ? 'checked' : ''}>
            <div class="kdg-diff-item-body">
              <div class="kdg-diff-item-top">
                <span class="kdg-diff-tag is-opt">${item.kind === 'merge' ? '~ 合并' : '~ 优化'}</span>
                ${item.domainName ? `<span class="kdg-diff-domain">${escape(item.domainName)}</span>` : ''}
              </div>
              <div class="kdg-diff-compare">
                <span class="kdg-diff-before">${escape(beforeText)}</span>
                <span class="kdg-diff-arrow" aria-hidden="true">→</span>
                <span class="kdg-diff-after">${escape(item.afterName)}</span>
              </div>
              <div class="kdg-diff-item-meta">所属课程：${escape(item.courseName)}${location ? ` · 位置：${escape(location)}` : ''}</div>
              ${item.reason ? `<p class="kdg-diff-item-desc">${escape(item.reason)}</p>` : ''}
            </div>
          </label>`
        }
        return `<label class="kdg-diff-item" data-selected="${checked}">
          <input type="checkbox" data-diff-item="${escape(item.id)}" ${checked ? 'checked' : ''}>
          <div class="kdg-diff-item-body">
            <div class="kdg-diff-item-top">
              <span class="kdg-diff-tag is-rel">+ 关联</span>
              ${item.fromAddId ? '<span class="kdg-diff-link-hint">关联新增点</span>' : ''}
            </div>
            <div class="kdg-diff-rel-line" aria-label="${escape(`${item.fromPointName}（${item.fromCourseName}） → ${item.label} → ${item.toPointName}（${item.toCourseName}）`)}">
              <span class="kdg-diff-rel-node"><strong>${escape(item.fromPointName)}</strong><small>${escape(item.fromCourseName)}</small></span>
              <span class="kdg-diff-rel-connector"><span class="kdg-diff-rel-arrow" aria-hidden="true">→</span><span class="kdg-diff-rel-badge">${escape(item.label)}</span><span class="kdg-diff-rel-arrow" aria-hidden="true">→</span></span>
              <span class="kdg-diff-rel-node"><strong>${escape(item.toPointName)}</strong><small>${escape(item.toCourseName)}</small></span>
            </div>
            ${item.reason ? `<p class="kdg-diff-item-desc">${escape(item.reason)}</p>` : ''}
          </div>
        </label>`
      }

      container.innerHTML = `<div class="kdg-diff-summary">
          <div class="kdg-diff-stats">
            <span class="kdg-diff-pill is-add">+${addPoints.length} 新增知识点</span>
            ${diff.scope === 'adjust'
              ? `<span class="kdg-diff-pill is-opt">~${optNodes.length} 节点优化</span>`
              : '<span class="kdg-diff-pill is-guard">现有节点零删改</span>'}
            <span class="kdg-diff-pill is-rel">+${addRels.length} 跨课程关联</span>
          </div>
          <label class="kdg-diff-select-all">
            <input type="checkbox" data-diff-all ${allChecked ? 'checked' : ''}>
            <span>全选（已选 ${totalSelected} / ${items.length} 项）</span>
          </label>
        </div>
        <div class="kdg-diff-groups">
          ${groups.length ? groups.map(group => {
            const gSelected = group.items.filter(item => selected.has(item.id)).length
            const gAll = gSelected === group.items.length
            return `<section class="kdg-diff-group" data-group="${group.type}">
              <header class="kdg-diff-group-head">
                <label class="kdg-diff-group-check">
                  <input type="checkbox" data-diff-group="${group.type}" ${gAll ? 'checked' : ''}>
                  <span class="kdg-diff-group-mark is-${group.tone}">${group.badge}</span>
                  <strong>${group.title}</strong>
                </label>
                <small>已选 ${gSelected} / ${group.items.length}</small>
              </header>
              <div class="kdg-diff-list">${group.items.map(renderItem).join('')}</div>
            </section>`
          }).join('') : '<p class="kdg-diff-empty">未检测到可增量应用的新增或优化项，请返回调整修改要求或补充参考资料。</p>'}
        </div>`

      const allBox = container.querySelector('[data-diff-all]')
      if (allBox) allBox.indeterminate = totalSelected > 0 && totalSelected < items.length
      for (const group of groups) {
        const gSelected = group.items.filter(item => selected.has(item.id)).length
        const gBox = container.querySelector(`[data-diff-group="${group.type}"]`)
        if (gBox) gBox.indeterminate = gSelected > 0 && gSelected < group.items.length
      }
    }
    updateDraft() {
      if (!this.draft || !this.dialog) return
      const { hasGraph, mode, scope, view, files, error, progress, stage, diff, selectedDiffIds } = this.draft
      const busy = Boolean(this.job)
      const isIncremental = hasGraph && mode === 'incremental'
      const isOverwrite = hasGraph && mode === 'overwrite'
      const currentView = busy ? 'generating' : (view || 'form')
      const pointCount = this.graphPointCount()
      this.draft.pointCount = pointCount

      // Dialog sizing & view attributes
      this.dialog.toggleAttribute('data-generating', busy)
      this.dialog.dataset.aiView = currentView
      this.dialog.toggleAttribute('data-has-graph', hasGraph)

      // Dynamic header title & subtitle
      const titleEl = this.dialog.querySelector('.kdg-dialog-head h2')
      const subEl = this.dialog.querySelector('.kdg-dialog-head p')
      if (titleEl) {
        if (currentView === 'preview') titleEl.textContent = '增量修改预览确认'
        else if (currentView === 'confirm-overwrite') titleEl.textContent = '确认覆盖当前图谱？'
        else titleEl.textContent = hasGraph ? 'AI智能生成' : 'AI智能创建'
      }
      if (subEl) {
        if (currentView === 'preview') {
          const total = diff?.items?.length || 0
          subEl.textContent = `已生成 ${total} 项增量建议，请勾选要采纳的修改，未涉及的现有结构将完整保留`
        } else if (currentView === 'confirm-overwrite') {
          subEl.textContent = '全新覆盖生成将替换当前图谱中的全部节点与关联'
        } else if (isIncremental) {
          subEl.textContent = '在现有图谱基础上按需增补或优化，保留已沉淀结构'
        } else if (isOverwrite) {
          subEl.textContent = '根据知识库重新生成完整图谱，可补充要求提升生成效果'
        } else {
          subEl.textContent = '根据知识库生成图谱，可补充要求提升生成效果'
        }
      }

      // Sync mode cards & scope constraint
      this.dialog.querySelectorAll('[data-act="ai-mode"]').forEach(card => {
        const active = card.dataset.mode === mode
        card.setAttribute('aria-checked', String(active))
        card.disabled = busy
      })
      const scopeSection = this.$('.kdg-ai-scope-section')
      if (scopeSection) {
        scopeSection.hidden = !isIncremental
        scopeSection.querySelectorAll('[data-ai-scope]').forEach(input => {
          const checked = input.value === scope
          input.checked = checked
          input.disabled = busy
          input.closest('.kdg-ai-scope-option')?.setAttribute('data-checked', String(checked))
        })
      }

      // Dynamic reference upload copy & requirement label/placeholder
      const dropTitle = this.$('.kdg-ai-drop-title')
      if (dropTitle) {
        const readyCount = files.length
        dropTitle.textContent = readyCount
          ? `已添加 ${readyCount} 份资料，可继续添加`
          : isIncremental
            ? '新课件/行业标准/教改大纲等'
            : '课件/教学大纲等'
      }
      const uploadHint = this.$('.kdg-ai-upload-hint')
      if (uploadHint) {
        uploadHint.textContent = isIncremental
          ? '可选 · 新课件、行业标准、教改大纲等'
          : '可选 · 课件、教学大纲、行业标准等'
      }
      const reqLabel = this.$('.kdg-ai-req-label')
      if (reqLabel) reqLabel.textContent = isIncremental ? '修改要求' : '补充要求'
      const reqHint = this.$('.kdg-ai-req-hint')
      if (reqHint) {
        reqHint.textContent = isIncremental
          ? '可选 · 告诉 AI 你希望如何增补或优化'
          : '可选 · 告诉 AI 你希望怎么组织'
      }
      const reqInput = this.$('.kdg-requirements')
      if (reqInput) {
        reqInput.placeholder = isIncremental
          ? '输入具体修改需求，例如：结合上传的新版大纲，补充前沿知识点，并建立与现有核心课程的跨课程关联...'
          : '输入课程范围、知识重点或单元划分要求...'
        reqInput.disabled = busy
      }

      // Uploaded files list
      this.$('.kdg-files').innerHTML = files.map((f, index) => {
        const [, base, ext] = String(f.name).match(/^(.*?)(\.[^.]+)?$/)
        const extKey = String(ext || '').replace(/^\./, '').toLowerCase()
        const extBadge = (extKey || 'FILE').toUpperCase().slice(0, 4)
        const percent = f.state === 'reading' && Number.isFinite(f.percent) ? Math.round(f.percent) : null
        const meta = f.state === 'reading'
          ? `<span class="kdg-ai-bar" ${percent === null ? 'data-indeterminate' : `style="--kdg-ai-percent:${percent}%"`} role="progressbar" aria-label="${escape(f.name)}读取进度" ${percent === null ? '' : `aria-valuemin="0" aria-valuemax="100" aria-valuenow="${percent}"`}><i></i></span><small>${percent === null ? escape(f.message) : percent + '%'}</small>`
          : f.state === 'ready'
            ? `<small>${escape(fileSize(f.size))}</small><small class="kdg-ai-done">上传完成</small>`
            : `<small class="kdg-error">${escape(f.message)}</small>`
        return `<div class="kdg-file" data-state="${f.state}"><span class="kdg-ai-ft" style="background:${aiFileTypeColor[extKey] || '#8590ab'}">${escape(extBadge)}</span>
          <div><strong title="${escape(f.name)}"><span>${escape(base)}</span>${escape(ext || '')}</strong><p>${meta}</p></div>
          <button type="button" class="kdg-ai-text-button" data-act="remove-file" data-index="${index}" aria-label="删除${escape(f.name)}" ${busy ? 'disabled' : ''}>✕</button></div>`
      }).join('')
      this.$('[data-act="upload"]').disabled = busy

      // Panels visibility
      const scroll = this.dialog.querySelector('.kdg-dialog-scroll')
      const foot = this.dialog.querySelector('.kdg-dialog-foot')
      const progressView = this.$('.kdg-ai-progress')
      const confirmView = this.$('.kdg-ai-overwrite-confirm')
      const diffView = this.$('.kdg-ai-diff')

      scroll.hidden = currentView !== 'form'
      if (progressView) progressView.hidden = currentView !== 'generating'
      if (confirmView) {
        confirmView.hidden = currentView !== 'confirm-overwrite'
        if (currentView === 'confirm-overwrite') this.renderOverwriteConfirm()
      }
      if (diffView) {
        diffView.hidden = currentView !== 'preview'
        if (currentView === 'preview') this.renderDiffPreview()
      }
      foot.hidden = currentView === 'generating'

      // Footer error, hint & action buttons
      const status = this.$('.kdg-dialog-foot .kdg-status')
      status.textContent = error
      status.hidden = !error
      status.classList.toggle('kdg-error', Boolean(error))

      const hint = this.$('.kdg-ai-foot-hint')
      const actions = this.$('.kdg-ai-foot-actions')
      const filesBusyOrBroken = files.some(f => f.state !== 'ready')
      const canSubmit = !busy && Boolean(this.input.major) && !filesBusyOrBroken

      if (currentView === 'form') {
        if (hint) {
          hint.classList.remove('is-info', 'is-warn')
          if (isIncremental) {
            hint.textContent = '基于当前图谱增量生成，生成后可预览变更再应用'
            hint.classList.add('is-info')
            hint.hidden = false
          } else if (isOverwrite) {
            hint.textContent = `将完全覆盖当前图谱数据（现有 ${pointCount} 个知识点将被替换）`
            hint.classList.add('is-warn')
            hint.hidden = false
          } else {
            hint.textContent = ''
            hint.hidden = true
          }
        }
        if (actions) {
          const primaryLabel = isIncremental ? '开始优化' : isOverwrite ? '覆盖生成' : '开始生成'
          const primaryClass = isOverwrite ? 'kdg-primary kdg-ai-danger' : 'kdg-primary'
          actions.innerHTML = `<button type="button" class="kdg-secondary" data-act="cancel">取消</button><button type="button" class="${primaryClass}" data-act="generate" ${canSubmit ? '' : 'disabled'}>${primaryLabel}</button>`
        }
      } else if (currentView === 'confirm-overwrite') {
        if (hint) {
          hint.classList.remove('is-info', 'is-warn')
          hint.textContent = '覆盖操作不可撤销，请确认'
          hint.classList.add('is-warn')
          hint.hidden = false
        }
        if (actions) {
          actions.innerHTML = `<button type="button" class="kdg-secondary" data-act="overwrite-back">返回修改</button><button type="button" class="kdg-primary kdg-ai-danger" data-act="confirm-overwrite" ${canSubmit ? '' : 'disabled'}>确认覆盖生成</button>`
        }
      } else if (currentView === 'preview') {
        const selectedCount = (diff?.items || []).filter(item => selectedDiffIds.has(item.id)).length
        if (hint) {
          hint.classList.remove('is-info', 'is-warn')
          hint.textContent = selectedCount > 0 ? '未涉及的现有节点与结构将完整保留' : '请至少勾选 1 项变更后再应用'
          hint.classList.add(selectedCount > 0 ? 'is-info' : 'is-warn')
          hint.hidden = false
        }
        if (actions) {
          actions.innerHTML = `<button type="button" class="kdg-secondary" data-act="diff-back">返回调整</button><button type="button" class="kdg-primary" data-act="diff-apply" ${selectedCount > 0 ? '' : 'disabled'}>应用所选修改${selectedCount > 0 ? ` (${selectedCount})` : ''}</button>`
        }
      }

      if (!busy || !progressView) return
      const orb = progressView.querySelector('.kdg-ai-orb')
      if (!orb.getAttribute('src')) orb.src = aiAsset('orb.gif')
      const steps = isIncremental ? aiIncrementalSteps : aiSteps
      const list = progressView.querySelector('.kdg-ai-steps')
      if (list.dataset.stepMode !== (isIncremental ? 'inc' : 'full')) {
        list.dataset.stepMode = isIncremental ? 'inc' : 'full'
        list.innerHTML = steps.map(step => `<li>${step}</li>`).join('')
      }
      list.style.setProperty('--kdg-ai-stage', stage)
      list.querySelectorAll('li').forEach((item, index) => {
        item.dataset.offset = String(Math.max(-1, Math.min(4, index - stage)))
        if (index === stage) item.setAttribute('aria-current', 'step')
        else item.removeAttribute('aria-current')
      })
      progressView.querySelector('.kdg-ai-progress-detail').textContent = progress
    }
    async readFiles(files) {
      const draft = this.draft
      if (!draft || this.job) return
      const additions = Array.from(files, file => ({ file, entry: { name: file.name, size: file.size, state: 'reading', message: '正在读取…', percent: null, text: '' } }))
      draft.files.push(...additions.map(item => item.entry))
      draft.error = ''
      this.updateDraft()
      for (const { file, entry } of additions) {
        const active = () => this.draft === draft && draft.files.includes(entry)
        if (!active()) continue
        try {
          if (!/\.(docx|pdf)$/i.test(file.name)) throw new Error('仅支持 DOCX、PDF，请移除此附件。')
          if (!root.TalentPlanFiles?.read) throw new Error('附件读取组件未就绪，请重新打开页面。')
          const document = await root.TalentPlanFiles.read(file, message => {
            if (!active()) return
            const page = String(message).match(/(\d+)\s*\/\s*(\d+)/)
            entry.message = message
            entry.percent = page && Number(page[2]) > 0 ? Number(page[1]) / Number(page[2]) * 100 : null
            this.updateDraft()
          })
          if (!active()) continue
          if (!present(document?.text)) throw new Error('附件正文为空，请选择包含文字的文件。')
          Object.assign(entry, { text: document.text, state: 'ready', message: '已读取' })
        } catch (error) {
          if (active()) Object.assign(entry, { state: 'error', message: error.message || '读取失败，请移除后重新添加。' })
        }
        if (active()) this.updateDraft()
      }
    }
    async generate({ overwriteConfirmed = false } = {}) {
      const trigger = overwriteConfirmed ? this.$('[data-act="confirm-overwrite"]') : this.$('[data-act="generate"]')
      if (!this.draft || this.job || trigger?.disabled) return
      const draft = this.draft
      const isIncremental = Boolean(draft.hasGraph && draft.mode === 'incremental' && this.graph)
      const job = this.job = new AbortController()
      const requirements = (this.$('.kdg-requirements')?.value ?? draft.requirements ?? '').trim()
      draft.requirements = requirements
      const files = draft.files.map(({ name, text }) => ({ name, text }))
      draft.error = ''
      draft.stage = 0
      draft.progress = isIncremental ? '正在解析当前图谱结构与参考资料…' : '正在整理生成依据…'
      this.updateDraft()
      this.$('.kdg-dialog-head [data-act="cancel"]')?.focus({ preventScroll: true })
      try {
        if (isIncremental) {
          const diff = await root.KnowledgeDomainModel.generateIncremental(this.graph, {
            scope: draft.scope,
            requirements,
            userFiles: files,
            atlas: this.atlas,
          }, {
            signal: job.signal,
            delayMs: this.dialog ? 110 : 0,
            onProgress: ({ message, completed }) => {
              if (this.job !== job) return
              draft.progress = message || '正在分析增量修改…'
              draft.stage = Math.max(draft.stage, Math.min(3, completed))
              this.updateDraft()
            },
          })
          if (this.job !== job || !this.isConnected) return
          this.job = null
          draft.diff = diff
          draft.selectedDiffIds = new Set((diff.items || []).map(item => item.id))
          draft.view = 'preview'
          draft.progress = ''
          draft.stage = 0
          this.updateDraft()
          this.$('[data-act="diff-apply"]')?.focus({ preventScroll: true })
          return
        }
        const attachments = [...this.input.materials, ...files]
        const { major, courses, relationSeeds, curriculumRevision } = this.input
        const graph = await root.KnowledgeDomainModel.generate({
          major, courses, relationSeeds, curriculumRevision, attachments, requirements
        }, { signal: job.signal, onProgress: ({ message, completed, total }) => {
          if (this.job !== job) return
          draft.progress = message || (total > 0 ? `正在生成课程图谱 ${completed} / ${total}` : '正在生成课程图谱…')
          const stage = /^已生成/.test(message || '') || (total > 0 && completed >= total) ? 3 : completed > 0 ? 2 : 1
          draft.stage = Math.max(draft.stage, stage)
          this.updateDraft()
        } })
        if (this.job !== job || !this.isConnected) return
        if (!validGraph(graph) || graph.major !== this.input.major) throw new Error('生成结果缺少有效课程结构，请补充资料后重试。')
        const goalFile = files.map(f => ({name:f.name,text:root.TalentPlanModel?.parseText(f.text)?.chapters?.goals})).find(f => present(f.text))
        this.graph = this.withPracticePoints({ ...graph, requirements, useCourseGroupGraph: courses.length > 0, ...(goalFile ? {goalPlan:goalFile} : {}) })
        this.fileNames = files.map(f => f.name)
        this.save()
        this.job = null
        this.closeDialog()
        this.renderWorkspace()
        this.$('.kdg-graph-search-input')?.focus({preventScroll: true})
      } catch (error) {
        if (this.job !== job || !this.isConnected) return
        this.job = null
        draft.error = error.message || '生成未完成，请重试。'
        draft.progress = ''
        draft.stage = 0
        draft.view = 'form'
        this.updateDraft()
        this.$('[data-act="generate"]')?.focus({ preventScroll: true })
      }
    }
    applyIncrementalChanges() {
      const draft = this.draft
      if (!draft?.diff || this.job || !this.graph) return
      const selectedIds = [...draft.selectedDiffIds]
      if (!selectedIds.length) {
        draft.error = '请至少勾选 1 项变更后再应用。'
        this.updateDraft()
        return
      }
      try {
        const { graph } = root.KnowledgeDomainModel.applyIncrementalDiff(this.graph, draft.diff, selectedIds)
        if (!validGraph(graph)) throw new Error('增量合并结果缺少有效课程结构，请重试。')
        const nextFiles = [...new Set([...this.fileNames, ...(draft.diff.fileNames || [])])]
        this.graph = graph
        this.fileNames = nextFiles
        this.save()
        this.closeDialog()
        this.renderWorkspace()
        this.$('.kdg-graph-search-input')?.focus({ preventScroll: true })
      } catch (error) {
        draft.error = error.message || '应用增量修改失败，请重试。'
        this.updateDraft()
      }
    }
    showSources() {
      const graph = this.graph
      const unused = new Set((graph.unusedMaterials || []).map(file => file.name))
      const names = [...new Set([...(graph.sources || []).map(s => s?.name), ...this.fileNames].filter(name => present(name) && !unused.has(name)))]
      this.addDialog('生成依据', `<div class="kdg-provenance"><h3>${escape(graph.major)}</h3><p>${escape([graph.modeLabel, graph.notice].filter(Boolean).join(' · '))}</p>
        ${names.length ? `<h4>资料来源</h4><ul>${names.map(name => `<li>${escape(name)}</li>`).join('')}</ul>` : ''}
        ${graph.requirements ? `<h4>补充要求</h4><p>${escape(graph.requirements)}</p>` : ''}</div>`)
    }
    openNodeEditor(kind, target = null) {
      root.KnowledgeDomainEditor.edit(this, kind, target, { escape, nodeAt, searchText })
    }
    openAtlasDeleteDialog() {
      if (!this.atlasSelection || this.historyShown) return
      const {kind, index} = this.atlasSelection
      const isGoal = kind === 'goal'
      const entry = (isGoal ? this.atlas.goals : this.atlas.domains)[index]
      if (!entry || entry.deleted) return
      const label = isGoal ? '培养目标' : '知识领域'
      const name = isGoal ? entry.title : entry.name
      const status = '<p class="kdg-status kdg-error kdg-atlas-status" role="status" hidden></p>'
      const cancel = '<button type="button" class="kdg-secondary" data-act="cancel" autofocus>取消</button>'
      const impact = isGoal ? '当前图谱会移除该目标及其领域关联，培养方案原文保留。'
        : '当前图谱会移除该领域及其培养目标关联。领域内的课程、知识节点和跨课程关联保留。'
      this.addDialog('删除' + label, `<div class="kdg-delete-impact">
        <p>确定删除<strong>「${escape(name)}」</strong>？${impact}</p>
        <p class="kdg-delete-warning"><strong>删除后不可恢复。</strong></p>${status}</div>`,
        cancel + '<button type="button" class="kdg-primary kdg-danger" data-act="commit-atlas">确认删除</button>',
        '', {alert:true})
      this.atlasTarget = {graph:this.graph, kind, key:entry.key}
    }
    commitAtlasChange() {
      const target = this.atlasTarget
      if (!target || target.graph !== this.graph || this.historyShown) return
      const {kind, key} = target
      const collection = kind === 'goal' ? 'goals' : 'domains'
      const status = this.$('.kdg-atlas-status')
      const fail = message => { status.textContent = message; status.hidden = false }
      const changes = this.graph.atlasChanges
      const entries = changes?.[collection]
      const graph = {...this.graph, atlasChanges:{...changes, [collection]:{...entries, [key]:{...entries?.[key], deleted:true}}}}
      try {
        if (root.localStorage.getItem(this.storageKey) !== this.storedRecord) {
          fail('图谱已更新，请刷新页面后重试。')
          return
        }
        this.writeGraph(graph)
      } catch {
        fail('浏览器暂时无法保存，请重试。')
        return
      }
      this.graph = graph
      this.closeDialog()
      this.renderWorkspace()
      this.$('.kdg-graph-search-input')?.focus({preventScroll:true})
    }
    editName() {
      const node = nodeAt(this.graph, pathOf(this.selected))
      const dialog = this.addDialog('修改' + nodeKind(node) + '名称', '<label class="kdg-field"><strong>名称</strong><input class="kdg-name" required></label><p class="kdg-status kdg-error" role="status" hidden></p>',
        '<button type="button" class="kdg-secondary" data-act="cancel">取消</button><button type="button" class="kdg-primary" data-act="save-name">保存</button>')
      const input = dialog.querySelector('.kdg-name')
      input.value = node.name
      input.focus()
      input.select()
    }
    saveName() {
      const selection = this.selected
      const value = this.$('.kdg-name').value.trim()
      if (!value) {
        const error = this.$('.kdg-status')
        error.hidden = false
        error.textContent = '请填写名称。'
        this.$('.kdg-name').focus()
        return
      }
      const { section, unit } = nodeAt(this.graph, pathOf(selection))
      const owner = section || unit
      if (selection.point === null && owner.name !== value) {
        owner.name = value
        owner.nameEdited = true
      } else if (selection.point !== null && owner.points[selection.point] !== value) {
        owner.points[selection.point] = value
        owner.editedPoints = [...new Set([...(owner.editedPoints || []), selection.point])]
      }
      this.save()
      this.closeDialog()
      this.renderWorkspace()
      this.selectNode(...pathOf(selection))
    }
    deleteNodeDialog() {
      if (!this.selected || this.historyShown) return
      const path = pathOf(this.selected)
      const node = nodeAt(this.graph, path)
      if (!node?.unit) return
      const { unit, section, point, name } = node
      const depth = point ? 3 : section ? 2 : 1
      let descendants = ''
      if (!point) {
        const { sections, points } = section ? { sections: 0, points: section.points.length } : knowledgeCounts([unit])
        descendants = [sections && `${sections} 个主题`, points && `${points} 个知识点`].filter(Boolean).join('、')
      }
      this.addDialog('删除' + nodeKind(node), `<div class="kdg-delete-impact">
        <p>将从当前知识领域图谱中删除<strong>「${escape(name)}」</strong>${descendants ? `及其下的 ${descendants}` : ''}。相关跨课程关联也会一并删除。</p>
        <p class="kdg-delete-warning"><strong>删除后不可恢复。</strong></p>
        <p class="kdg-status kdg-error kdg-delete-status" role="status" hidden></p></div>`,
        '<button type="button" class="kdg-secondary" data-act="cancel" autofocus>取消</button><button type="button" class="kdg-primary kdg-danger" data-act="confirm-delete-node">确认删除</button>',
        '', { alert: true })
      this.deleteTarget = { graph: this.graph, path, depth }
    }
    confirmDeleteNode() {
      const target = this.deleteTarget
      if (!target || target.graph !== this.graph || this.historyShown) return
      const status = this.$('.kdg-delete-status')
      const { path, depth } = target
      try {
        if (root.localStorage.getItem(this.storageKey) !== this.storedRecord) {
          status.textContent = '图谱已更新。请刷新页面后重新确认删除。'
          status.hidden = false
          return
        }
        const graph = graphWithoutNode(this.graph, path, depth)
        this.writeGraph(graph)
        this.graph = graph
      } catch {
        status.textContent = '浏览器暂时无法保存，节点仍在图谱中。请重试。'
        status.hidden = false
        return
      }
      this.closeDialog()
      this.renderWorkspace()
      this.selectNode(...path.slice(0, depth))
      this.$('.kdg-graph-search-input')?.focus({ preventScroll: true })
    }
    onChange(event) {
      if (event.target.matches('.kdg-file-input')) {
        const files = [...event.target.files]
        event.target.value = ''
        void this.readFiles(files)
      } else if (event.target.matches('[data-ai-scope]')) {
        this.setAiScope(event.target.value)
      } else if (event.target.matches('[data-diff-item]')) {
        this.toggleDiffItem(event.target.dataset.diffItem, event.target.checked)
      } else if (event.target.matches('[data-diff-group]')) {
        this.toggleDiffGroup(event.target.dataset.diffGroup, event.target.checked)
      } else if (event.target.matches('[data-diff-all]')) {
        this.toggleDiffAll(event.target.checked)
      }
    }
    onInput(event) {
      if (event.target.matches('.kdg-graph-search-input')) this.renderSearch()
      else if (event.target.matches('.kdg-requirements') && this.draft) {
        this.draft.requirements = event.target.value
      }
    }
    setPointFilter(filter) {
      if (filter === 'cross-domain') this.setDomainsVisible(true)
      if (filter === this.pointFilter) return
      this.pointFilter = filter
      for (const name of Object.keys(pointFilters)) {
        this.$('[data-act="toggle-' + name + '"]').setAttribute('aria-checked', String(filter === name))
      }
      this.scene?.setPointFilter(filter)
      if (this.selected && !this.matchesView(pathOf(this.selected))) this.resetView()
      if (filter && this.atlasSelection?.kind === 'goal') this.clearSelection()
      this.detailPage = 0
      this.$('.kdg-graph-counts').innerHTML = this.viewCounts
      const empty = this.$('.kdg-cross-empty')
      empty.textContent = this.pointFilterEmpty
      empty.hidden = !empty.textContent
      this.renderDetail()
    }
    setDomainsVisible(value) {
      if (value === this.domainsVisible) return
      this.domainsVisible = value
      this.$('[data-act="toggle-domains"]')?.setAttribute('aria-checked', String(value))
      this.scene?.setDomainsVisible(value)
      if (!value && this.atlasSelection) this.clearSelection()
      try { if (!this.readOnly && this.legacyKey) root.localStorage.setItem(this.legacyKey + ':show-domains', value ? '1' : '0') } catch {}
    }
    onClick(event) {
      if (!event.target.closest('.kdg-export')) this.setExportOpen(false)
      const menu = this.$('.kdg-create-menu')
      if (menu?.open && !event.target.closest('summary')) menu.open = false
      const target = event.target.closest('button[data-act]')
      if (!target || target.disabled || !this.contains(target)) return
      const index = Number(target.dataset.index)
      const selection = this.selected
      switch (target.dataset.act) {
        case 'toggle-export':
          if (target.getAttribute('aria-busy') !== 'true') this.setExportOpen(this.$('.kdg-export-options').hidden)
          break
        case 'export-screenshot': void this.exportScreenshot(); break
        case 'export-template': this.exportTemplate(); break
        case 'initialize': this.initializeDialog(); break
        case 'confirm-initialize': this.initialize(); break
        case 'use-course-group': this.useCourseGroup(); break
        case 'confirm-use-course-group': this.useCourseGroup(true); break
        case 'create': this.createDialog(); break
        case 'import': this.importDialog(); break
        case 'cancel': this.closeDialog(); break
        case 'ai-mode': this.setAiMode(target.dataset.mode); break
        case 'upload': this.$('.kdg-file-input').click(); break
        case 'remove-file': this.draft.files.splice(index, 1); this.updateDraft(); break
        case 'generate':
          if (this.draft?.hasGraph && this.draft.mode === 'overwrite' && this.draft.view === 'form') this.showOverwriteConfirm()
          else void this.generate()
          break
        case 'overwrite-back':
          if (this.draft) {
            this.draft.view = 'form'
            this.draft.error = ''
            this.updateDraft()
            this.$('[data-act="generate"]')?.focus({ preventScroll: true })
          }
          break
        case 'confirm-overwrite': void this.generate({ overwriteConfirmed: true }); break
        case 'diff-back':
          if (this.draft) {
            this.draft.view = 'form'
            this.draft.error = ''
            this.updateDraft()
            this.$('.kdg-requirements')?.focus({ preventScroll: true })
          }
          break
        case 'diff-apply': this.applyIncrementalChanges(); break
        case 'sources': this.showSources(); break
        case 'history': this.toggleHistory(); break
        case 'retry-scene': void this.mountScene(); break
        case 'explore-graph': this.setResultsIntro(false); break
        case 'detail-page-prev': this.detailPage--; this.renderDetail(); break
        case 'detail-page-next': this.detailPage++; this.renderDetail(); break
        case 'section': this.selectNode(selection.course, selection.topic, index); break
        case 'chart-unit': this.selectNode(selection.course, index); break
        case 'crumb-unit': if (selection) this.selectNode(selection.course, selection.topic); break
        case 'crumb-section': if (selection) this.selectNode(selection.course, selection.topic, selection.section); break
        case 'point': this.selectNode(selection.course, selection.topic, selection.section, index); break
        case 'relation': {
          const edge = this.nearby[index]
          if (!edge) break
          if (!this.matchesView(edge.target)) this.setPointFilter('')
          this.selectNode(...edge.target)
          break
        }
        case 'atlas-domain':
          this.selectAtlasResult({kind:'domain', index})
          this.$('.kdg-detail h3')?.focus({preventScroll: true})
          break
        case 'atlas-goal': this.selectAtlasResult({kind:'goal', index}); break
        case 'atlas-course':
          if (!this.matchesView([index, null, null, null])) this.setPointFilter('')
          this.selectNode(index)
          break
        case 'close-detail':
          this.resetView()
          this.$('.kdg-graph-search-input').focus({preventScroll: true})
          break
        case 'toggle-theme': {
          if (root.MajorGraphPresentation) {
            root.MajorGraphPresentation.set(this.darkMode ? 'light' : 'dark',this,target)
            break
          }
          const commitTheme = () => {
            this.preferredTheme = this.darkMode ? 'light' : 'dark'
            this.applyTheme()
            try { root.localStorage.setItem(themeKey, this.preferredTheme) } catch {}
          }
          const doc = this.ownerDocument
          if (this.goalView === 'chart' && doc?.startViewTransition && !root.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
            const r = target.getBoundingClientRect?.()
            if (r) {
              doc.documentElement.style.setProperty('--vt-x', Math.round(r.left + r.width / 2) + 'px')
              doc.documentElement.style.setProperty('--vt-y', Math.round(r.top + r.height / 2) + 'px')
            }
            doc.startViewTransition(commitTheme)
          } else commitTheme()
          break
        }
        case 'toggle-cross-course':
        case 'toggle-cross-domain': {
          const filter = target.dataset.act.slice('toggle-'.length)
          this.setPointFilter(this.pointFilter === filter ? '' : filter)
          break
        }
        case 'goal-view-ring':
        case 'goal-view-stream':
        case 'goal-view-satellite':
        case 'goal-view-chart':
          this.setGoalView(target.dataset.act.slice('goal-view-'.length))
          break
        case 'toggle-domains': this.setDomainsVisible(!this.domainsVisible); break
        case 'toggle-chart-legend': {
          const legend = this.$('.kdg-chart-legend')
          if (!legend) break
          const compact = (this.$('.kdg-stage')?.clientWidth || 1000) <= 900
          const isOpen = compact ? legend.dataset.userOpen === 'true' : legend.dataset.collapsed !== 'true'
          const nextOpen = !isOpen
          legend.dataset.collapsed = String(!nextOpen)
          legend.dataset.userOpen = String(nextOpen)
          target.setAttribute('aria-expanded', String(nextOpen))
          this.scene?.refresh?.()
          break
        }
        case 'zoom-in': this.scene?.zoom?.(1.25); break
        case 'zoom-out': this.scene?.zoom?.(0.8); break
        case 'crumb-reset':
        case 'reset': this.resetView(); break
        case 'edit': this.editName(); break
        case 'edit-node': if (selection) this.openNodeEditor('point', pathOf(selection)); break
        case 'edit-atlas': {
          const current = this.atlasSelection
          if (current) this.openNodeEditor(current.kind, this.atlas[current.kind === 'goal' ? 'goals' : 'domains'][current.index])
          break
        }
        case 'delete-atlas': this.openAtlasDeleteDialog(); break
        case 'commit-atlas': this.commitAtlasChange(); break
        case 'save-name': this.saveName(); break
        case 'delete-node': this.deleteNodeDialog(); break
        case 'confirm-delete-node': this.confirmDeleteNode(); break
      }
    }
  }
  root.customElements.define('knowledge-domain-graph', KnowledgeDomainGraph)
})(globalThis)
