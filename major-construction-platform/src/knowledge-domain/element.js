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
    domains: '<path d="m12 3 9 5-9 5-9-5 9-5Zm-9 9 9 5 9-5M3 16l9 5 9-5"/>',
    domainNode: '<circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="2" fill="currentColor" stroke="none"/><path d="M12 1v3m0 16v3M1 12h3m16 0h3"/>',
    courseNode: '<circle cx="12" cy="12" r="8" opacity=".6"/><circle cx="12" cy="12" r="4.8" fill="currentColor" stroke="none"/>',
    pointNode: '<circle cx="12" cy="12" r="4.5" fill="currentColor" stroke="none"/>',
    connections: '<circle cx="5" cy="12" r="2.5"/><circle cx="19" cy="5" r="2.5"/><circle cx="19" cy="19" r="2.5"/><path d="m7.2 10.9 9.6-4.8m-9.6 7 9.6 4.8"/>',
    sharedDomains: '<circle cx="9" cy="12" r="6"/><circle cx="15" cy="12" r="6"/>',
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
  const pageSize = 24
  const themeKey = 'knowledge-domain:theme'
  const courseGroupRecord = '{"courseGroup":true}'
  const initializedRecord = '{"initialized":true}'
  const initializeButton = '<button type="button" class="kdg-secondary kdg-initialize" data-act="initialize">初始化</button>'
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
      return `<li${domainColor(domain.color)}><button type="button" class="kdg-domain-link" data-act="atlas-domain" data-index="${index}">${chart ? icon('domainNode') : ''}<span>${escape(domain.name)}</span>${chart ? '' : icon('right')}</button></li>`
    })
    return items.length ? `<dl class="kdg-detail-domain"><dt>${label}${chart ? sectionCount(items.length) : ''}</dt><dd><ul>${items.join('')}</ul></dd></dl>` : ''
  }
  const drawerGlyphs = { 'atlas-course':'courseNode', 'atlas-domain':'domainNode', 'atlas-goal':'globe', relation:'pointNode' }
  function drawerRow(action, {index, name, note, side, color}) {
    return `<button type="button" class="kdg-drawer-row" data-act="${action}" data-index="${index}"${domainColor(color)}>
      ${icon(drawerGlyphs[action])}<span class="kdg-drawer-row-text"><strong>${escape(name)}</strong>${note ? `<small>${escape(note)}</small>` : ''}</span>${side ? `<span class="kdg-drawer-row-side">${escape(side)}</span>` : ''}</button>`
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
  function detailHeading(name, type, subtitle = '', focusable = false, glyph = 'pointNode', color) {
    if (!type) return `<div class="kdg-panel-heading"><h3${focusable ? ' tabindex="-1"' : ''}>${escape(name)}</h3><div class="kdg-detail-actions">
      ${control('close-detail','关闭详情','close')}</div></div>`
    return `<div class="kdg-panel-heading"><div class="kdg-detail-title">
      <small class="kdg-detail-type"${domainColor(color)}>${icon(glyph)}${escape(type)}</small>
      <h3 tabindex="-1">${escape(name)}</h3>${subtitle ? `<span>${escape(subtitle)}</span>` : ''}</div>
      <div class="kdg-detail-actions">${control('close-detail','关闭详情','close')}</div></div>`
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
  function drawerCourse(course, index, catalogue, color, count) {
    const semester = course.semester || catalogue.find(record => record.id === course.id)?.semester
    const term = typeof semester === 'string' ? semester.trim() : ''
    const number = term.match(/^第\s*([1-8])\s*学期$/)?.[1]
    return {index, name:course.name, color, side:semesterNames[Number(number) - 1],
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
      this.goalView = 'ring'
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
        try { this.preferredTheme = root.localStorage.getItem(themeKey) } catch {}
        this.systemTheme?.addEventListener?.('change', this.applyTheme)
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
      this.themeObserver?.disconnect()
      this.themeObserver = null
      this.themeHost = null
    }
    applyTheme() {
      const explicit = this.preferredTheme === 'dark' || this.preferredTheme === 'light'
      this.darkMode = this.readOnly
        ? this.themeHost?.dataset.theme !== 'light'
        : Boolean(this.graph) && (explicit ? this.preferredTheme === 'dark' :
          this.goalView === 'chart' || Boolean(this.systemTheme?.matches))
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
        if (this.readOnly) this.loadCourseGroup()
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
    useCourseGroup() {
      if (this.graph || this.readOnly) return
      this.loadCourseGroup(true)
      try {
        root.localStorage.setItem(this.storageKey, courseGroupRecord)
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
        this.scene = root.KnowledgeDomainScene.mount(host, {
          courses: this.graph.courses.map(course => ({ ...course, isCore: coreIds.has(course.id) })),
          relations: this.relations || [], atlas: this.atlas, domainsVisible:this.domainsVisible, darkMode:this.darkMode,
          pointFilter: this.pointFilter, introStars: this.readOnly ? this.$('.kdg-intro-stars') : null,
          playOpening: chart && !this.selected && !this.atlasSelection,
          goalView,
          onSelect: (...path) => this.selectNode(...path),
          onAtlasSelect: (kind, index) => this.showAtlasDetail({kind, index}),
          onBlankTap: this.readOnly ? () => this.setResultsIntro(true) : undefined,
          onReset: () => this.clearSelection()
        })
        if (this.selected) this.scene.focus(...pathOf(this.selected))
        if (this.atlasSelection) this.selectAtlasResult(this.atlasSelection)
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
        <div class="kdg-graph-heading"><h2>${escape(this.graph.major)}${this.historyShown ? ' · 历史版本' : ''}</h2><div class="kdg-graph-metrics">${goalTotal ? `<span class="kdg-goal-summary">${goalTotal} 个培养目标<span>·</span></span>` : ''}<p class="kdg-graph-counts" role="status">${this.viewCounts}</p></div></div>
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
              <button type="button" data-act="create">${icon('spark')}AI智能创建</button>
              <button type="button" data-act="import">${icon('template')}模板导入</button>
            </div>
          </details>`}${initializeButton}</div>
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
          ${this.readOnly ? '' : `<aside class="kdg-chart-legend" aria-label="图谱层级关系说明" data-collapsed="false">
            <button type="button" class="kdg-chart-legend-toggle" data-act="toggle-chart-legend" aria-expanded="true">
              <span class="kdg-chart-legend-title">四层知识星图</span>${icon('down')}
            </button>
            <div class="kdg-chart-legend-body">
              <div class="kdg-tier-row"><span class="kdg-tier-glyph kdg-tier-goal" aria-hidden="true"></span><div><strong>培养目标</strong><small>外环节点 · 虚线支撑领域</small></div></div>
              <div class="kdg-tier-row"><span class="kdg-tier-glyph kdg-tier-domain" aria-hidden="true"></span><div><strong>知识领域</strong><small>球面星域 · 聚合关联课程</small></div></div>
              <div class="kdg-tier-row"><span class="kdg-tier-glyph kdg-tier-course" aria-hidden="true"></span><div><strong>课程</strong><small>星团主星 · 辐射知识体系</small></div></div>
              <div class="kdg-tier-row"><span class="kdg-tier-glyph kdg-tier-point" aria-hidden="true"></span><div><strong>知识点</strong><small>星点 · 跨课程线 / 跨领域菱标</small></div></div>
            </div>
          </aside>`}
          <div class="kdg-goal-view" role="group" aria-label="图谱呈现方式">
            <button type="button" data-act="goal-view-ring" aria-pressed="${this.goalView === 'ring'}">土星环</button>
            <button type="button" data-act="goal-view-stream" title="选择实体可查看与其直接相连的关系动效" aria-pressed="${this.goalView === 'stream'}">星流</button>
            <button type="button" data-act="goal-view-satellite" aria-pressed="${this.goalView === 'satellite'}">卫星</button>
            <button type="button" data-act="goal-view-chart" aria-pressed="${this.goalView === 'chart'}">知识星图</button>
          </div>
          <aside class="kdg-detail" aria-label="图谱详情" hidden></aside>
          <div class="kdg-viewport-controls" role="group" aria-label="图谱视图控制">
            ${viewSwitch('toggle-domains', '知识领域', 'domains', !courseOnly && this.domainsVisible, courseOnly ? '知识领域视图需先创建知识领域图谱' : '知识领域', courseOnly)}
            ${viewSwitch('toggle-cross-course', pointFilters['cross-course'], 'connections', this.pointFilter === 'cross-course', '仅显示跨课程知识点', false, this.pointSummaries['cross-course'].total)}
            ${viewSwitch('toggle-cross-domain', pointFilters['cross-domain'], 'sharedDomains', this.pointFilter === 'cross-domain', courseOnly ? '跨领域知识点筛选需先创建知识领域图谱' : '仅显示跨领域知识点', courseOnly, this.pointSummaries['cross-domain'].total)}
            ${this.readOnly ? '' : viewSwitch('toggle-theme', '深色模式', 'moon', this.darkMode)}
            <button type="button" class="kdg-view-button" data-act="reset" title="返回全图（Esc）" aria-label="返回全图">${icon('fit')}<span>返回全图</span></button>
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
      void this.mountScene()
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
    setGoalView(view) {
      if (this.goalView === view) return
      const switchRenderer = view === 'chart' || this.goalView === 'chart'
      this.goalView = view
      if (switchRenderer) {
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
        `<div id="${this.uid}-search-${index}" role="option" aria-selected="false" class="kdg-search-option" data-index="${index}">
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
      if (this.goalView === 'chart' && !this.resultsIntro && input && !event.metaKey && !event.ctrlKey && !event.altKey &&
          !event.target?.closest?.('input,textarea,select,[contenteditable="true"],dialog') &&
          (this.contains(event.target) || (event.target === this.ownerDocument.body && this.getClientRects().length))) {
        if (event.key === '/') { event.preventDefault(); input.focus({preventScroll:true}); return }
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
      let name, body, color, subtitle=''
      if (kind === 'goal') {
        const goal = this.atlas.goals[index]
        name = goal.title
        const fields=goal.domains.map(({index})=>this.atlas.domains[index])
        const domains = goal.domains.map(({index}) => ({ index, name: this.atlas.domains[index].name,
          color:this.atlas.domains[index].color,
          note:chart ? this.atlas.domains[index].courses.length+' 门课程' : '' }))
        const stats=chart ? drawerCounts([[domains.length,'个关联知识领域'],
          [new Set(fields.flatMap(d=>d.courses)).size,'门关联课程'],
          [new Set(fields.flatMap(d=>d.members.filter(m=>m.path[3]!==null).map(m=>m.key))).size,'个关联知识点']]) : ''
        if (chart) subtitle=goal.code || 'GO-'+String(index+1).padStart(2,'0')
        body = `${chart ? '' : '<p class="kdg-summary">培养目标</p>'}
          <p class="kdg-goal-text">${escape(goal.text)}</p>${stats}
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
        body = `${chart ? '' : '<p class="kdg-summary">知识领域</p>'}
          ${domain.description ? `<p class="kdg-goal-text">${escape(domain.description)}</p>` : ''}
          ${domain.added ? `<p class="kdg-origin">${domain.imported ? '模板导入' : '人工添加'}</p>` : ''}
          ${chart ? drawerCounts([[courses.length,'门课程'],[pointCount,'个知识点'],[goals.length,'个培养目标']]) :
            `<p class="kdg-node-total">${courses.length} 门课程 · ${pointCount} 个知识点</p>`}
          ${goalLinks + courseLinks}`
      }
      panel.hidden = false
      panel.innerHTML = `${detailHeading(name,chart && (kind==='goal'?'培养目标':'知识领域'),subtitle,true,
        kind==='goal' ? 'globe' : 'domainNode',color)}
        <div class="kdg-detail-body">${chart ? hierarchyChain(kind) : ''}${body}</div>`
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
      this.$('.kdg-stage').classList.toggle('kdg-has-detail', Boolean(selection || this.atlasSelection))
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
      const branches = pagePart(children, this.detailPage).map(child =>
        `<button type="button" data-act="${child.action}" data-index="${child.index}"><span>${escape(child.name)}</span>${icon('right')}</button>`).join('')
      const links = pagePart(this.nearby, this.detailPage).map((edge, offset) => {
        const index = this.detailPage * pageSize + offset
        const direction = edge.outgoing ? '关联至' : '关联自'
        const label = edge.label + (edge.manual ? ' · 人工关联' : '')
        return chart ? drawerRow('relation', {index, name:edge.node.point, color:courseColor(edge.target[0]),
          note:`${edge.node.course.name} · ${label}`, side:direction}) :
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
      panel.hidden = false
      panel.innerHTML = `${detailHeading(name,chart && (unit ? nodeKind({point,section}) : '课程'),subtitle,false,unit ? 'pointNode' : 'courseNode',color)}
        <div class="kdg-detail-body">
        ${chart ? hierarchyChain(unit ? 'point' : 'course') : ''}
        ${chart ? drawerCounts([[domainIndices.length,'个所属领域'],[children.length,'个下级节点'],
          point ? [this.nearby.length,'条跨课程关联'] : [knowledgeCounts(unit ? [section || unit] : course.topics).points,'个知识点']]) :
          courseSummary ? `<p class="kdg-node-total">${courseSummary}</p>` : ''}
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
        ${links ? (chart ? drawerSection('跨课程关联知识点', this.nearby.length, links) :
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
        status.textContent = '浏览器暂时无法保存初始化状态，请重试。'
        status.hidden = false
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
    createDialog() {
      const footer = `<div class="kdg-status" role="status" hidden></div>${this.graph ? '<span>新结果将替换当前图谱及手工修改。</span>' : ''}<button type="button" class="kdg-secondary" data-act="cancel">取消</button><button type="button" class="kdg-primary" data-act="generate">开始生成</button>`
      this.addDialog('AI智能创建', `<div class="kdg-field"><div class="kdg-field-head"><strong>附件</strong><small>（选填）</small></div>
          <div class="kdg-upload-row"><button type="button" data-act="upload" class="kdg-secondary">${icon('upload')}添加附件</button><small>支持 DOCX、PDF</small></div>
          <input type="file" class="kdg-file-input" multiple accept=".docx,.pdf" hidden><div class="kdg-files" aria-live="polite"></div></div>
        <label class="kdg-field"><span class="kdg-field-head"><strong>补充要求</strong><small>（选填）</small></span>
          <textarea class="kdg-requirements" rows="3" placeholder="可填写课程范围、知识重点或单元划分要求"></textarea></label>`, footer,
        '生成知识领域与培养目标的对应关系。可添加课程大纲或培养方案作为生成依据。')
      this.draft = { files: [], error: '', progress: '' }
      this.$('.kdg-requirements').value = this.graph?.requirements || ''
      this.updateDraft()
    }
    updateDraft() {
      if (!this.draft || !this.dialog) return
      const { files, error, progress } = this.draft
      this.$('.kdg-files').innerHTML = files.map((f, index) => `<div class="kdg-file" data-state="${f.state}">${icon('file')}<div><strong>${escape(f.name)}</strong><small>${escape(f.message)}</small></div>
        <button type="button" class="kdg-icon-button" data-act="remove-file" data-index="${index}" aria-label="移除${escape(f.name)}" ${this.job ? 'disabled' : ''}>${icon('close')}</button></div>`).join('')
      const status = this.$('.kdg-status')
      status.textContent = error || progress
      status.hidden = !status.textContent
      status.classList.toggle('kdg-error', Boolean(error))
      this.$('[data-act="upload"]').disabled = Boolean(this.job)
      this.$('.kdg-requirements').disabled = Boolean(this.job)
      const generate = this.$('[data-act="generate"]')
      generate.disabled = Boolean(this.job) || !this.input.major || files.some(f => f.state !== 'ready')
      generate.textContent = this.job ? '正在生成…' : '开始生成'
    }
    async readFiles(files) {
      const draft = this.draft
      if (!draft || this.job) return
      const additions = Array.from(files, file => ({ file, entry: { name: file.name, state: 'reading', message: '正在读取…', text: '' } }))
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
            if (active()) { entry.message = message; this.updateDraft() }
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
    async generate() {
      if (!this.draft || this.job || this.$('[data-act="generate"]').disabled) return
      const draft = this.draft
      const job = this.job = new AbortController()
      const requirements = this.$('.kdg-requirements').value.trim()
      const files = draft.files.map(({ name, text }) => ({ name, text }))
      const attachments = [...this.input.materials, ...files]
      draft.error = ''
      draft.progress = '正在整理生成依据…'
      this.updateDraft()
      try {
        const { major, courses, relationSeeds, curriculumRevision } = this.input
        const graph = await root.KnowledgeDomainModel.generate({
          major, courses, relationSeeds, curriculumRevision, attachments, requirements
        }, { signal: job.signal, onProgress: ({ message, completed, total }) => {
          if (this.job !== job) return
          draft.progress = message || (total > 0 ? `正在生成课程图谱 ${completed} / ${total}` : '正在生成课程图谱…')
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
      }
    }
    onInput(event) {
      if (event.target.matches('.kdg-graph-search-input')) this.renderSearch()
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
        case 'create': this.createDialog(); break
        case 'import': this.importDialog(); break
        case 'cancel': this.closeDialog(); break
        case 'upload': this.$('.kdg-file-input').click(); break
        case 'remove-file': this.draft.files.splice(index, 1); this.updateDraft(); break
        case 'generate': void this.generate(); break
        case 'sources': this.showSources(); break
        case 'history': this.toggleHistory(); break
        case 'retry-scene': void this.mountScene(); break
        case 'explore-graph': this.setResultsIntro(false); break
        case 'detail-page-prev': this.detailPage--; this.renderDetail(); break
        case 'detail-page-next': this.detailPage++; this.renderDetail(); break
        case 'section': this.selectNode(selection.course, selection.topic, index); break
        case 'chart-unit': this.selectNode(selection.course, index); break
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
        case 'toggle-theme':
          this.preferredTheme = this.darkMode ? 'light' : 'dark'
          this.applyTheme()
          try { root.localStorage.setItem(themeKey, this.preferredTheme) } catch {}
          break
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
          const collapsed = legend.dataset.collapsed !== 'true'
          legend.dataset.collapsed = String(collapsed)
          target.setAttribute('aria-expanded', String(!collapsed))
          this.scene?.refresh?.()
          break
        }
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
