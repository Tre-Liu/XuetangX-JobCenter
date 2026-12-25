;(function registerPortraitCompetencyMapState(root) {
  const MIN_ZOOM = 0.6
  const MAX_ZOOM = 1.4

  const changeZoom = (currentZoom, delta) => {
    const nextZoom = Math.round((Number(currentZoom) + Number(delta)) * 10) / 10
    return Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, nextZoom))
  }

  const nextTheme = (theme) => theme === 'dark' ? 'light' : 'dark'

  const buildTaskAbilityLanes = (items, activeNames, categories) => categories.map((category) => ({
    category,
    items: items.filter((item) => item.category === category && activeNames.has(item.name))
  }))

  const getTaskSlideDirection = (currentIndex, nextIndex) => nextIndex >= currentIndex ? 'forward' : 'backward'

  const abilityTypes = { 知识: 'knowledge', 技能: 'skill', 素养: 'quality' }

  const extendBimAbilities = input => input

  const abilityLayoutHash = name => Array.from(name).reduce((value, character) => Math.imul(value ^ character.charCodeAt(0), 16777619) >>> 0, 2166136261)

  // Relations come only from the stored task references. A shared ability is one
  // node with several incoming edges; choosing a task never changes its position.
  const buildGraph = ({ jobName, tasks = [], nodes = [], activeTaskIndex = -1, activeAbilityName = '', viewportHeight = 0, viewportWidth = 0, compactMode = false }) => {
    const nodeLookup = new Map(nodes.map(node => [node.name, node]))
    tasks.forEach(task => task.abilities.forEach(name => {
      if (!nodeLookup.has(name)) nodeLookup.set(name, { name, category: '待分类' })
    }))
    const selectedAbilityName = nodeLookup.has(activeAbilityName) ? activeAbilityName : ''
    const selectedIndex = !selectedAbilityName && tasks[activeTaskIndex] ? activeTaskIndex : -1
    const hasSelection = Boolean(selectedAbilityName) || selectedIndex >= 0
    const abilities = Array.from(nodeLookup.values()).map((node, index) => {
      const taskIndexes = tasks.flatMap((task, taskIndex) => task.abilities.includes(node.name) ? [taskIndex] : [])
      const selected = selectedAbilityName === node.name
      const active = selectedAbilityName ? selected : selectedIndex >= 0 && taskIndexes.includes(selectedIndex)
      return { ...node, abilityType: abilityTypes[node.category] || 'unclassified', index, taskIndexes, selected, active, dimmed: hasSelection && !active }
    })
    // Stable column-major grid: selection and task membership never move nodes.
    const layoutScale = Math.min(1, Math.max(0.68, (Number(viewportWidth) || 1408) / 1408))
    const gridHeight = Math.max(600, Number(viewportHeight) || 670, 120 + tasks.length * 94)
    const rowsPerColumn = viewportHeight > 0 ? Math.max(2, Math.floor((gridHeight - 136) / 38) + 1) : 14
    const rowGap = 38
    const columnGap = (compactMode ? 70 : 374) * layoutScale
    const abilityStartX = 848 * layoutScale
    const columnCount = Math.max(1, Math.ceil(abilities.length / rowsPerColumn))
    abilities.slice().sort((a, b) => abilityLayoutHash(a.name) - abilityLayoutHash(b.name) || a.name.localeCompare(b.name)).forEach((node, position) => {
      node.x = abilityStartX + Math.floor(position / rowsPerColumn) * columnGap
      node.y = Math.round(104 + (position % rowsPerColumn) * rowGap)
    })
    const expandedWidth = Math.max(1408 * layoutScale, abilityStartX + (columnCount - 1) * 374 * layoutScale + 340 * layoutScale)
    const width = compactMode ? Math.max(1408 * layoutScale, abilityStartX + (columnCount - 1) * columnGap + 64) : expandedWidth
    const height = gridHeight
    const groupCenterY = (height + 72) / 2
    const taskNodes = tasks.map((task, index) => {
      const selected = selectedIndex === index
      const active = selectedAbilityName ? task.abilities.includes(selectedAbilityName) : selected
      return { ...task, index, x: 516 * layoutScale, y: groupCenterY + (index - (tasks.length - 1) / 2) * 94, selected, active, dimmed: hasSelection && !active }
    })
    const job = { name: jobName, x: 183 * layoutScale, y: groupCenterY }
    const curve = (fromX, fromY, toX, toY) => {
      const midX = fromX + (toX - fromX) * 0.45
      return `M ${fromX} ${fromY} C ${midX} ${fromY}, ${midX} ${toY}, ${toX} ${toY}`
    }
    const links = taskNodes.map(task => ({ key: `job-${task.index}`, kind: 'job', taskIndex: task.index, d: curve(job.x + 111 * layoutScale, job.y, task.x - 144 * layoutScale, task.y), active: task.active, dimmed: task.dimmed }))
    taskNodes.forEach(task => {
      Array.from(new Set(task.abilities)).forEach(name => {
        const node = abilities.find(item => item.name === name)
        const active = selectedAbilityName ? selectedAbilityName === name : task.active
        links.push({ key: `task-${task.index}-ability-${node.index}`, kind: 'ability', abilityType: node.abilityType, taskIndex: task.index, abilityName: name, d: curve(task.x + 144 * layoutScale, task.y, node.x, node.y), active, dimmed: hasSelection && !active })
      })
    })
    // Draw selected relations last so their strokes remain visible at crossings.
    links.sort((a, b) => Number(a.active) - Number(b.active))
    return { width, expandedWidth, height, layoutScale, compactMode, job, tasks: taskNodes, abilities, links, activeTaskIndex: selectedIndex, activeAbilityName: selectedAbilityName }
  }

  const escapeHtml = value => String(value ?? '').replace(/[&<>"']/g, character => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character])
  const nodeClass = node => `${node.active ? ' active' : ''}${node.dimmed ? ' dimmed' : ''}`
  const formatAbilityTooltip = node => `${node.name}\n能力类型：${node.category}\n关联任务：${node.taskIndexes.length} 项`
  const renderGraphLinks = graph => graph.links.map(link => `<path class="competency-layer-link kind-${link.kind}${nodeClass(link)}${link.abilityType ? ` ability-type-${link.abilityType}` : ''}" data-competency-link-key="${link.key}" data-competency-link-task="${link.taskIndex}" d="${link.d}" style="d:path('${link.d}')"/>`).join('')
  const updateGraphLinks = (svg, graph) => {
    const paths = new Map(Array.from(svg.querySelectorAll('[data-competency-link-key]')).map(element => [element.dataset.competencyLinkKey, element]))
    if (paths.size !== graph.links.length || graph.links.some(link => !paths.has(link.key))) {
      svg.innerHTML = renderGraphLinks(graph)
      return
    }
    graph.links.forEach(link => {
      const element = paths.get(link.key)
      element.classList.toggle('active', link.active)
      element.classList.toggle('dimmed', link.dimmed)
      element.style.d = `path('${link.d}')`
      element.setAttribute('d', link.d)
      if (link.active) svg.appendChild(element)
    })
  }
  // Keep the same DOM nodes so CSS can interpolate both endpoints and curves.
  const applyGraphLayout = (container, graph) => {
    const board = container.querySelector('.competency-layer-graph')
    if (!board) return
    board.style.width = `${graph.width}px`
    board.style.setProperty('--competency-layout-scale', graph.layoutScale)
    const nodes = new Map(graph.abilities.map(node => [node.name, node]))
    container.querySelectorAll('[data-competency-ability]').forEach(element => {
      const node = nodes.get(element.dataset.competencyAbility)
      if (!node) return
      element.style.left = `${node.x}px`
      element.classList.toggle('tooltip-align-end', node.x > graph.width - 480)
    })
    const svg = container.querySelector('.competency-layer-lines')
    if (svg) updateGraphLinks(svg, graph)
  }
  const renderGraph = graph => `<div class="competency-layer-graph" style="width:${graph.width}px;height:${graph.height}px;--competency-layout-scale:${graph.layoutScale}" aria-label="岗位、典型工作任务与能力项关系图">
    <div class="competency-layer-head layer-job"><span>岗位</span></div><div class="competency-layer-head layer-task"><span>典型工作任务</span></div><div class="competency-layer-head layer-ability"><span>岗位能力项</span></div>
    <svg class="competency-layer-lines" viewBox="0 0 ${graph.expandedWidth} ${graph.height}" style="width:${graph.expandedWidth}px" aria-hidden="true">${renderGraphLinks(graph)}</svg>
    <div class="competency-job-node" style="left:${graph.job.x}px;top:${graph.job.y}px"><strong>${escapeHtml(graph.job.name)}</strong></div>
    ${graph.tasks.map(task => `<button type="button" class="competency-task-node${nodeClass(task)}" style="left:${task.x}px;top:${task.y}px" data-competency-task-index="${task.index}" aria-pressed="${task.selected}"><strong>${escapeHtml(task.name)}</strong><em>${new Set(task.abilities).size} 项关联能力</em></button>`).join('')}
    ${graph.abilities.map(node => `<button type="button" class="competency-ability-point${nodeClass(node)} ability-type-${node.abilityType}${node.x > graph.width - 480 ? ' tooltip-align-end' : ''}${node.y > graph.height / 2 ? ' tooltip-above' : ''}" style="left:${node.x}px;top:${node.y}px" data-competency-ability="${escapeHtml(node.name)}" aria-pressed="${node.selected}" data-tooltip="${escapeHtml(formatAbilityTooltip(node))}" aria-label="高亮能力项关联关系：${escapeHtml(node.name)}，${escapeHtml(node.category)}，关联 ${node.taskIndexes.length} 项任务"><i></i><span>${escapeHtml(node.name)}</span></button>`).join('')}
    ${graph.tasks.length ? '' : '<p class="competency-task-empty">暂无典型工作任务</p>'}
    ${graph.abilities.length ? '' : '<p class="competency-layer-empty">暂无能力项</p>'}
  </div>`

  const buildAbilityDetail = ({ abilityName, jobName, nodes, tasks }) => {
    const node = nodes.find((item) => item.name === abilityName) || {
      name: abilityName,
      category: '待分类',
      tone: 'knowledge',
      marker: '?'
    }

    return {
      name: node.name,
      category: node.category,
      tone: node.tone,
      marker: node.marker,
      jobName,
      relatedTasks: tasks
        .filter((task) => task.abilities.includes(abilityName))
        .map((task) => task.name)
    }
  }

  const normalizeSearchName = value => String(value ?? '').normalize('NFKC').toLowerCase().replace(/\s+/g, ' ').trim()
  const searchAbilities = (abilities, query) => {
    const normalized = normalizeSearchName(query)
    if (!normalized) return []
    const tokens = normalized.split(' ')
    const rank = node => {
      const name = normalizeSearchName(node.name)
      return name === normalized ? 0 : name.startsWith(normalized) ? 1 : 2
    }
    return abilities.filter(node => tokens.every(token => normalizeSearchName(node.name).includes(token))).sort((a, b) => rank(a) - rank(b))
  }
  const renderSearch = () => `<form class="competency-search-form" role="search" aria-label="能力项搜索" data-competency-search-form>
    <label class="competency-search-label"><input type="search" role="combobox" aria-label="搜索能力项名称" placeholder="搜索能力项" autocomplete="off" aria-autocomplete="list" aria-expanded="false" aria-controls="competency-search-results" data-competency-search-input></label>
    <span class="competency-search-status" role="status" aria-live="polite" data-competency-search-status></span>
    <div id="competency-search-results" class="competency-search-results" role="listbox" aria-label="能力项搜索结果" data-competency-search-results hidden></div>
  </form>`
  const scrollToAbility = (container, name) => {
    const node = Array.from(container.querySelectorAll('[data-competency-ability]')).find(element => element.dataset.competencyAbility === name)
    if (!node) return false
    node.scrollIntoView({ behavior: root.matchMedia?.('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'nearest', inline: 'center' })
    return true
  }
  const bindSearch = (container, { getAbilities, onSelect, onClear }) => {
    const form = container.querySelector('[data-competency-search-form]')
    const input = container.querySelector('[data-competency-search-input]')
    const popup = container.querySelector('[data-competency-search-results]')
    const status = container.querySelector('[data-competency-search-status]')
    if (!form || !input || !popup || !status) return () => {}
    let matches = [], selectedName = ''
    const close = () => { popup.hidden = true; input.setAttribute('aria-expanded', 'false') }
    const update = () => {
      matches = searchAbilities(getAbilities(), input.value)
      popup.innerHTML = matches.map((node, index) => `<button type="button" role="option" aria-selected="${node.name === selectedName}" tabindex="-1" class="competency-search-option ability-type-${escapeHtml(node.abilityType || 'unclassified')}" data-competency-search-result="${index}"><i></i><span>${escapeHtml(node.name)}</span><em>${escapeHtml(node.category)}</em></button>`).join('')
      popup.hidden = matches.length === 0
      input.setAttribute('aria-expanded', String(!popup.hidden))
      status.textContent = normalizeSearchName(input.value) ? (matches.length ? `找到 ${matches.length} 项能力` : '未找到匹配的能力项') : ''
    }
    const choose = index => {
      const node = matches[index]
      if (!node) return
      selectedName = node.name
      input.value = node.name
      onSelect(node.name)
      close()
      status.textContent = '已定位所选能力项'
      input.focus({ preventScroll: true })
    }
    const onInput = () => {
      selectedName = ''
      update()
      if (!normalizeSearchName(input.value)) onClear()
    }
    const onFocus = () => { if (!selectedName) update() }
    const onSubmit = event => { event.preventDefault(); update(); choose(0) }
    const onClick = event => {
      const option = event.target.closest('[data-competency-search-result]')
      if (option && container.contains(option)) choose(Number(option.dataset.competencySearchResult))
    }
    const onKeyDown = event => {
      if (event.key === 'Escape') {
        if (!popup.hidden) {
          input.focus({ preventScroll: true })
          close()
          event.preventDefault()
          event.stopPropagation()
        }
        return
      }
      if (!['ArrowDown', 'ArrowUp', 'Enter'].includes(event.key)) return
      const current = event.target.closest('[data-competency-search-result]')
      if (event.key === 'Enter') {
        event.preventDefault()
        if (current) choose(Number(current.dataset.competencySearchResult))
        else { update(); choose(0) }
        return
      }
      event.preventDefault()
      if (popup.hidden) update()
      const buttons = Array.from(popup.querySelectorAll('[data-competency-search-result]'))
      if (!buttons.length) return
      const index = buttons.indexOf(current)
      const next = index < 0 ? (event.key === 'ArrowDown' ? 0 : buttons.length - 1) : (index + (event.key === 'ArrowDown' ? 1 : -1) + buttons.length) % buttons.length
      buttons[next].focus({ preventScroll: true })
      buttons[next].scrollIntoView({ block: 'nearest' })
    }
    const onOutside = event => { if (!container.contains(event.target)) close() }
    input.addEventListener('input', onInput)
    input.addEventListener('focus', onFocus)
    form.addEventListener('submit', onSubmit)
    form.addEventListener('click', onClick)
    form.addEventListener('keydown', onKeyDown)
    container.ownerDocument.addEventListener('click', onOutside)
    return () => {
      input.removeEventListener('input', onInput)
      input.removeEventListener('focus', onFocus)
      form.removeEventListener('submit', onSubmit)
      form.removeEventListener('click', onClick)
      form.removeEventListener('keydown', onKeyDown)
      container.ownerDocument.removeEventListener('click', onOutside)
    }
  }

  root.PortraitCompetencyMapState = {
    searchAbilities,
    renderSearch,
    bindSearch,
    scrollToAbility,
    extendBimAbilities,
    changeZoom,
    nextTheme,
    buildTaskAbilityLanes,
    getTaskSlideDirection,
    buildGraph,
    renderGraph,
    renderGraphLinks,
    applyGraphLayout,
    formatAbilityTooltip,
    updateGraphLinks,
    buildAbilityDetail
  }
})(typeof window === 'undefined' ? globalThis : window)
