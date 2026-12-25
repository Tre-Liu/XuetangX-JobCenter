/* Full-course Course-Job Association Panorama (全课程课岗关联图谱).
   Ported from ai-course CoursePanorama & ResultsRelations, extended with a
   dedicated middle Course column (专业课程) so all courses in a major are
   visualized in one unified panorama:
   产业与环节 → 岗位与能力矩阵 → 专业课程 → 教学项目 → 实践任务 → 知识点.
   Shared by Vue (App.vue) and static index.html. */
;(function (root) {
  if (root.CourseJobPanorama) return

  const esc = (value = '') =>
    String(value).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]))

  const key = (kind, ...parts) => JSON.stringify([kind, ...parts])

  const ICONS = {
    graph:
      '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="2.6"/><circle cx="5" cy="6.5" r="2"/><circle cx="19" cy="6.5" r="2"/><circle cx="5.5" cy="18" r="2"/><circle cx="18.5" cy="18" r="2"/><path d="M9.9 10.3 6.8 7.8M14.1 10.3l3.1-2.5M10.1 13.9l-2.9 2.7M13.9 13.9l2.9 2.7"/></svg>',
    role:
      '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="7" width="18" height="13" rx="2.2"/><path d="M8.5 7V5.4A1.4 1.4 0 0 1 9.9 4h4.2a1.4 1.4 0 0 1 1.4 1.4V7"/><path d="M3 12.5h18"/></svg>',
    course:
      '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H12v17H6.5A2.5 2.5 0 0 0 4 22.5V5.5z"/><path d="M20 5.5A2.5 2.5 0 0 0 17.5 3H12v17h5.5a2.5 2.5 0 0 1 2.5 2.5V5.5z"/></svg>',
    project:
      '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14.5 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7.5L14.5 3z"/><path d="M14 3v5h5"/><path d="M8.5 13h7M8.5 16.5h4.5"/></svg>',
    activity:
      '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r="1.4" fill="currentColor" stroke="none"/></svg>',
    caret:
      '<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>',
    reset:
      '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/></svg>',
    minus:
      '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M8.5 12h7"/></svg>',
    plus:
      '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 8.5v7M8.5 12h7"/></svg>',
    expand:
      '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7"/></svg>',
    compress:
      '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 14h6v6M20 10h-6V4M14 10l7-7M3 21l7-7"/></svg>',
  }

  function parseSegmentLabel(raw = '') {
    const text = String(raw || '').trim()
    const match = text.match(/^([^：:]+)[：:]\s*(.+)$/)
    if (match) return { stage: match[1].trim(), title: match[2].trim() }
    return { stage: '', title: text }
  }

  function buildFullCourseJobGraph(tasks = []) {
    const nodes = new Map()
    const edges = new Map()
    const rootId = key('major', 'all-courses')

    const add = (kind, id, title, extra = {}) => {
      if (!id || !String(title || '').trim()) return null
      const nodeId = key(kind, id)
      if (!nodes.has(nodeId)) {
        nodes.set(nodeId, { id: nodeId, kind, title: String(title).trim(), ...extra })
      }
      return nodeId
    }

    const link = (from, to, label, context = {}) => {
      if (!from || !to || from === to) return
      const id = key('edge', from, to)
      const previous = edges.get(id)
      const edge = { ...(previous || {}), id, from, to, label, ...context }
      for (const field of ['activityIds', 'projectIds', 'courseIds']) {
        const merged = [...new Set([...(previous?.[field] || []), ...(context[field] || [])])]
        if (merged.length) edge[field] = merged
      }
      edges.set(id, edge)
    }

    nodes.set(rootId, { id: rootId, kind: 'major', title: '全课程课岗关联全景' })

    for (const task of tasks || []) {
      const chainName = task.role?.chain || ''
      const segInfo = parseSegmentLabel(task.role?.segment || '')
      const chainId = add('chain', chainName, chainName)
      const segId = add(
        'segment',
        chainName && segInfo.title ? `${chainName}::${segInfo.title}` : segInfo.title,
        segInfo.title,
        { description: segInfo.stage }
      )
      link(chainId, segId, '包含环节')

      const roleId = add('role', task.role?.id || task.role?.name, task.role?.name, {
        groupName: task.role?.groupName || '',
      })
      link(segId || chainId, roleId, '关联岗位')

      const workId = add('workTask', task.sourceTask?.code || task.sourceTask?.title, task.sourceTask?.title, {
        code: task.sourceTask?.code || '',
      })
      link(roleId, workId, '承担任务')

      const courseKey = task.course?.code || task.course?.name
      const courseId = add('course', courseKey, task.course?.name, {
        code: task.course?.code || '',
        group: task.course?.group || '',
        semester: task.course?.semester || '',
        hours: task.course?.hours || '',
      })
      link(rootId, courseId, '开设课程')
      link(workId || roleId, courseId, '映射课程')

      const projectId = add('project', task.id, task.title, {
        taskId: task.id,
        code: task.code || '',
        mappingMode: task.mappingMode || '',
        courseName: task.course?.name || '',
      })
      link(courseId, projectId, '包含教学项目')

      const taskAbilities = []
      for (const ab of task.abilities || []) {
        const abId = add('ability', ab.code || `${task.id}:${ab.title}`, ab.title, {
          code: ab.code || '',
          description: ab.category || '知识',
        })
        if (abId) {
          taskAbilities.push({ id: abId, category: ab.category || '知识' })
          link(workId || projectId, abId, '所需岗位能力', {
            projectIds: [projectId],
            courseIds: [courseId],
          })
        }
      }

      const kpCourseByName = new Map()
      for (const kp of task.knowledgePoints || []) {
        if (kp?.name) kpCourseByName.set(kp.name, kp.course || task.course?.name || '')
      }

      const coveredKps = new Set()
      let lastActivityId = null

      ;(task.stages || []).forEach((stage, idx) => {
        const actId = add('activity', `${task.id}:stage-${idx}`, stage.activity, {
          phase: stage.phase || '',
          evidence: stage.evidence || '',
          taskId: task.id,
        })
        if (!actId) return
        lastActivityId = actId
        link(projectId, actId, '包含实践任务')

        const matchedAbilities = taskAbilities.filter(a => a.category === stage.abilityCategory)
        const stageAbilities = matchedAbilities.length ? matchedAbilities : taskAbilities.slice(0, 1)
        const ctx = {
          activityIds: [actId],
          projectIds: [projectId],
          courseIds: [courseId],
        }
        for (const ab of stageAbilities) {
          link(actId, ab.id, '支撑岗位能力', ctx)
        }
        for (const kpName of stage.knowledgePoints || []) {
          const kpId = add('knowledge', kpName, kpName, {
            description: kpCourseByName.get(kpName) || task.course?.name || '',
          })
          if (!kpId) continue
          coveredKps.add(kpName)
          link(actId, kpId, '关联知识点', ctx)
          for (const ab of stageAbilities) {
            link(ab.id, kpId, '通过实践任务关联知识点', ctx)
          }
        }
      })

      // Ensure every listed knowledgePoint on the task is anchored to at least one activity & ability.
      if (lastActivityId) {
        const fallbackCtx = {
          activityIds: [lastActivityId],
          projectIds: [projectId],
          courseIds: [courseId],
        }
        for (const kp of task.knowledgePoints || []) {
          if (!kp?.name || coveredKps.has(kp.name)) continue
          const kpId = add('knowledge', kp.name, kp.name, {
            description: kp.course || task.course?.name || '',
          })
          if (!kpId) continue
          link(lastActivityId, kpId, '关联知识点', fallbackCtx)
          for (const ab of taskAbilities.slice(0, 1)) {
            link(ab.id, kpId, '通过实践任务关联知识点', fallbackCtx)
          }
        }
      }
    }

    return {
      rootId,
      nodes: [...nodes.values()],
      edges: [...edges.values()],
    }
  }

  function traceFullCourseChain(graph, selectedId) {
    const ids = new Set(graph.nodes.map(n => n.id))
    if (!selectedId || !ids.has(selectedId) || selectedId === graph.rootId) {
      return { nodeIds: ids, edgeIds: new Set(graph.edges.map(e => e.id)) }
    }
    const incoming = new Map()
    const outgoing = new Map()
    for (const edge of graph.edges) {
      if (!ids.has(edge.from) || !ids.has(edge.to)) continue
      if (!incoming.has(edge.to)) incoming.set(edge.to, [])
      incoming.get(edge.to).push(edge)
      if (!outgoing.has(edge.from)) outgoing.set(edge.from, [])
      outgoing.get(edge.from).push(edge)
    }

    const kinds = new Map(graph.nodes.map(n => [n.id, n.kind]))
    const scope = new Set([selectedId])
    const queue = [selectedId]
    if (kinds.get(selectedId) === 'knowledge') {
      for (const e of incoming.get(selectedId) || []) {
        if (kinds.get(e.from) === 'activity') {
          scope.add(e.from)
          queue.push(e.from)
        }
      }
    }
    for (let i = 0; i < queue.length; i++) {
      for (const e of outgoing.get(queue[i]) || []) {
        if (kinds.get(e.to) === 'ability' || kinds.get(e.from) === 'ability') continue
        if (!scope.has(e.to)) {
          scope.add(e.to)
          queue.push(e.to)
        }
      }
    }

    const activityScope = new Set([...scope].filter(id => kinds.get(id) === 'activity'))
    const projectScope = new Set([...scope].filter(id => kinds.get(id) === 'project'))
    const courseScope = new Set([...scope].filter(id => kinds.get(id) === 'course'))
    for (const id of activityScope) {
      for (const e of incoming.get(id) || []) {
        if (kinds.get(e.from) === 'project') projectScope.add(e.from)
      }
    }
    for (const id of projectScope) {
      for (const e of incoming.get(id) || []) {
        if (kinds.get(e.from) === 'course') courseScope.add(e.from)
      }
    }

    const allowed = edge =>
      kinds.get(selectedId) === 'ability' ||
      ((!edge.activityIds || edge.activityIds.some(id => activityScope.has(id))) &&
        (!edge.projectIds || edge.projectIds.some(id => projectScope.has(id))) &&
        (!edge.courseIds || edge.courseIds.some(id => courseScope.has(id))))

    const nodeIds = new Set([selectedId])
    const edgeIds = new Set()
    const walk = (seeds, index, endpoint) => {
      const visited = new Set(seeds)
      const q = [...seeds]
      for (let i = 0; i < q.length; i++) {
        for (const edge of index.get(q[i]) || []) {
          if (!allowed(edge)) continue
          edgeIds.add(edge.id)
          const next = edge[endpoint]
          nodeIds.add(next)
          if (!visited.has(next)) {
            visited.add(next)
            q.push(next)
          }
        }
      }
      return visited
    }

    const descendants = walk([selectedId], outgoing, 'to')
    const backSeeds = [
      selectedId,
      ...graph.nodes.filter(n => n.kind === 'project' && descendants.has(n.id)).map(n => n.id),
    ]
    walk(backSeeds, incoming, 'from')
    return { nodeIds, edgeIds }
  }

  // Exact ai-course CoursePanorama lane layout, extended with the middle Course column:
  // 产业与环节 → 岗位与能力矩阵 → 专业课程 → 教学项目 → 实践任务 → 知识点
  function layoutFullCoursePanorama(graph, { expandedRoles = new Set(), selectedKnowledge = null } = {}) {
    const boxes = []
    const groups = []
    const labels = []
    const annotations = []
    const nodes = new Map(graph.nodes.map(n => [n.id, n]))
    const byKind = kind => graph.nodes.filter(n => n.kind === kind)
    const outgoing = id => graph.edges.filter(e => e.from === id)
    const children = (id, kind) => outgoing(id).map(e => nodes.get(e.to)).filter(n => n?.kind === kind)

    const width = 224
    const gap = 36
    const top = 50
    let x = 12
    const label = (kind, title) => labels.push({ kind, title, x, y: 14 })
    const add = (node, left, y, w, h, extra = {}) => boxes.push({ ...node, x: left, y, w, h, ...extra })

    // Lane 1: 产业与环节
    if (byKind('chain').length || byKind('segment').length) {
      label('industry', '产业与环节')
      let y = top
      const placed = new Set()
      for (const chain of byKind('chain')) {
        const segments = children(chain.id, 'segment')
        const groupId = `industry-${chain.id}`
        const h = segments.length ? 86 + segments.length * 72 : 84
        groups.push({ id: groupId, kind: 'industry', chainId: chain.id, chainTitle: chain.title, x, y, w: width, h })
        add(chain, x + 12, y + 12, width - 24, 60, { groupId, eyebrow: '产业链' })
        segments.forEach((segment, i) => {
          placed.add(segment.id)
          add(segment, x + 12, y + 82 + i * 72, width - 24, 64, {
            groupId,
            eyebrow: [segment.description, '产业环节'].filter(Boolean).join(' · '),
            displayKey: `${chain.id}-${segment.id}`,
          })
        })
        y += h + 16
      }
      for (const segment of byKind('segment').filter(n => !placed.has(n.id))) {
        add(segment, x, y, width, 48)
        y += 64
      }
      x += width + gap
    }

    // Lane 2: 岗位与能力矩阵
    if (byKind('role').length) {
      label('role', '岗位与能力矩阵')
      let y = top
      const roleGroups = new Map()
      for (const role of byKind('role')) {
        const name = role.groupName || ''
        if (!roleGroups.has(name)) roleGroups.set(name, [])
        roleGroups.get(name).push(role)
      }
      for (const [name, roles] of roleGroups) {
        const start = y
        if (name) y += 42
        for (const role of roles) {
          const works = children(role.id, 'workTask')
          const owners = works.length ? works : children(role.id, 'course')
          const abilities = [...new Map(owners.flatMap(n => children(n.id, 'ability')).map(n => [n.id, n])).values()]
          const linked = selectedKnowledge
            ? new Set(
                graph.edges
                  .filter(e => e.to === selectedKnowledge && nodes.get(e.from)?.kind === 'ability')
                  .map(e => e.from)
              )
            : null
          const expanded = expandedRoles.has(role.id) || (Boolean(linked) && abilities.some(n => linked.has(n.id)))
          const categories = ['知识', '技能', '素养']
            .map(category => ({
              category,
              items: abilities.filter(n => (['技能', '素养'].includes(n.description) ? n.description : '知识') === category),
            }))
            .filter(c => c.items.length)
          const innerX = x + (name ? 12 : 0)
          const w = width - (name ? 24 : 0)
          let h = 118
          if (expanded) h += categories.reduce((sum, c) => sum + 28 + Math.ceil(c.items.length / 8) * 21, 0) + 10
          add(role, innerX, y, w, h, {
            expanded,
            abilityCount: abilities.length,
            subtitle: works.map(n => n.title).join('、') || '岗位工作任务待关联',
          })
          if (expanded) {
            let cy = y + 120
            for (const { category, items } of categories) {
              annotations.push({
                id: `${role.id}-${category}`,
                title: `${category}（${items.length}）`,
                x: innerX + 14,
                y: cy,
                ownerId: role.id,
              })
              cy += 25
              items.forEach((ability, i) =>
                add(ability, innerX + 16 + (i % 8) * 21, cy + Math.floor(i / 8) * 21, 8, 8, {
                  point: true,
                  ownerId: role.id,
                  displayKey: `${role.id}-${ability.id}`,
                })
              )
              cy += Math.ceil(items.length / 8) * 21 + 3
            }
          }
          y += h + 12
        }
        if (name) {
          groups.push({ id: `roles-${name}`, title: name, kind: 'role', x, y: start, w: width, h: y - start })
          y += 16
        }
      }
      x += width + gap
    }

    // Lane 3 (NEW for all-course panorama): 专业课程
    const courses = byKind('course')
    if (courses.length) {
      label('course', '专业课程')
      courses.forEach((node, i) => {
        const projectCount = children(node.id, 'project').length
        const meta = [node.group, `${projectCount} 项任务`].filter(Boolean).join(' · ')
        add(node, x, top + i * 92, width, 78, { subtitle: meta })
      })
      x += width + gap
    }

    // Lane 4 & Lane 5: 教学项目 & 实践任务 (identical to ai-course)
    for (const [kind, title] of [
      ['project', '教学项目'],
      ['activity', '实践任务'],
    ]) {
      const items = byKind(kind)
      if (!items.length) continue
      label(kind, title)
      items.forEach((node, i) => {
        const count = children(node.id, kind === 'project' ? 'activity' : 'knowledge').length
        const subtitle =
          kind === 'project'
            ? `${node.code ? `${node.code} · ` : ''}任务：${count}个`
            : `关联知识点：${count}个`
        add(node, x, top + i * 92, width, 78, { subtitle })
      })
      x += width + gap
    }

    // Lane 6: 知识点 (identical dot matrix region to ai-course)
    const knowledge = byKind('knowledge')
    if (knowledge.length) {
      label('knowledge', '知识点')
      const h = Math.ceil(knowledge.length / 10) * 22 + 28
      groups.push({ id: 'knowledge-region', kind: 'knowledge-region', x, y: top, w: width, h })
      knowledge.forEach((node, i) =>
        add(node, x + 14 + (i % 10) * 20, top + 14 + Math.floor(i / 10) * 22, 7, 7, { point: true })
      )
      x += width + gap
    }

    const visible = new Map()
    for (const box of boxes) {
      if (!visible.has(box.id)) visible.set(box.id, [])
      visible.get(box.id).push(box)
    }

    const displayEdges = graph.edges
      .filter(
        e =>
          visible.has(e.from) &&
          visible.has(e.to) &&
          nodes.get(e.from)?.kind !== 'ability' &&
          nodes.get(e.to)?.kind !== 'ability'
      )
      .map(e => ({ ...e, sourceEdgeIds: [e.id] }))

    // Role cards include their work tasks, so contract role -> workTask -> course (or project).
    for (const role of byKind('role')) {
      for (const a of outgoing(role.id)) {
        if (nodes.get(a.to)?.kind !== 'workTask') continue
        for (const b of outgoing(a.to)) {
          const targetKind = nodes.get(b.to)?.kind
          if (targetKind === 'course' || targetKind === 'project') {
            displayEdges.push({
              id: `role-${targetKind}:${a.id}:${b.id}`,
              from: role.id,
              to: b.to,
              sourceEdgeIds: [a.id, b.id],
            })
          }
        }
      }
    }

    // Ability cross-links (shown only when an ability or knowledge node is focused).
    for (const edge of graph.edges) {
      if (
        visible.has(edge.from) &&
        visible.has(edge.to) &&
        (nodes.get(edge.from)?.kind === 'ability' || nodes.get(edge.to)?.kind === 'ability')
      ) {
        displayEdges.push({ ...edge, abilityLink: true, sourceEdgeIds: [edge.id] })
      }
    }

    const paths = []
    for (const edge of displayEdges) {
      for (const a of visible.get(edge.from) || []) {
        for (const b of visible.get(edge.to) || []) {
          if (a.kind === 'chain' && b.kind === 'segment') continue
          const right = b.x > a.x
          const sx = right ? a.x + a.w : a.x
          const ex = right ? b.x : b.x + b.w
          const sy = a.y + (a.kind === 'role' ? 48 : a.h / 2)
          const ey = b.y + (b.kind === 'role' ? 48 : b.h / 2)
          const bend = Math.max(16, Math.abs(ex - sx) * 0.5)
          const dir = right ? 1 : -1
          paths.push({
            ...edge,
            key: `${edge.id}:${a.displayKey || a.id}:${b.displayKey || b.id}`,
            tone: b.kind,
            d: `M ${sx} ${sy} C ${sx + dir * bend} ${sy}, ${ex - dir * bend} ${ey}, ${ex} ${ey}`,
          })
        }
      }
    }

    return {
      boxes,
      groups,
      labels,
      annotations,
      paths,
      width: Math.max(300, x - gap + 12),
      height: Math.max(
        480,
        ...boxes.map(b => b.y + b.h + 24),
        ...groups.map(g => g.y + g.h + 24)
      ),
    }
  }

  function computeCourseJobMetrics(graph) {
    const byKind = kind => graph.nodes.filter(n => n.kind === kind)
    const nodes = new Map(graph.nodes.map(n => [n.id, n]))
    const courses = byKind('course').length
    const roles = byKind('role').length
    const projects = byKind('project').length
    const knowledgeTotal = byKind('knowledge').length
    const abilityTotal = byKind('ability').length
    const matchedKnowledge = new Set()
    const matchedAbilities = new Set()
    for (const edge of graph.edges) {
      if (nodes.get(edge.from)?.kind === 'ability' && nodes.get(edge.to)?.kind === 'knowledge') {
        matchedAbilities.add(edge.from)
        matchedKnowledge.add(edge.to)
      }
    }
    const knowledgeMatched = matchedKnowledge.size
    const abilityMatched = matchedAbilities.size
    return {
      courses,
      roles,
      projects,
      knowledgeTotal,
      knowledgeMatched,
      knowledgeRate: knowledgeTotal ? Math.round((knowledgeMatched / knowledgeTotal) * 100) : null,
      abilityTotal,
      abilityMatched,
      abilityRate: abilityTotal ? Math.round((abilityMatched / abilityTotal) * 100) : null,
    }
  }

  function mount(container, { tasks = [], onOpenTask = null } = {}) {
    if (!container) return null
    const graph = buildFullCourseJobGraph(tasks)
    const metrics = computeCourseJobMetrics(graph)
    const state = {
      expandedRoles: new Set(),
      selected: null,
      zoom: null,
      available: Math.max(container.clientWidth || 1200, 640),
      fullscreen: false,
    }

    let viewportEl = null
    let observer = null
    let onDocKeyDown = null

    const percent = val => (val === null ? '—' : `${val}%`)

    const renderNode = (node, origin, hasFocus, focus, active) => {
      const symbolSvg = ICONS[node.kind] || ''
      const category = node.description === '技能' ? 'skill' : node.description === '素养' ? 'quality' : 'knowledge'
      const related = !hasFocus || focus.nodeIds.has(node.id)
      const isSelected = node.id === active?.id
      const clsState = `${isSelected ? ' is-selected' : ''}${related ? ' is-related' : ' is-dimmed'}`
      const tooltipText =
        node.kind === 'knowledge' && node.description
          ? `${node.title}（${node.description}）`
          : node.kind === 'ability' && node.description
            ? `[${node.description}] ${node.title}`
            : node.title
      const expandBtn =
        node.kind === 'role' && node.abilityCount > 0
          ? `<button type="button" class="flc-cjp-expand" data-cjp-expand="${esc(node.id)}" aria-label="${node.expanded ? '收起' : '展开'}${esc(node.title)}的能力项" aria-expanded="${node.expanded}">${node.expanded ? '收起' : '展开'}能力项（${node.abilityCount}）${ICONS.caret}</button>`
          : ''

      return `
        <div class="flc-cjp-entity entity-${esc(node.kind)}${clsState}" style="left:${node.x - origin.x}px;top:${node.y - origin.y}px;width:${node.w}px;height:${node.h}px">
          <button type="button" class="flc-cjp-node tone-${esc(node.kind)}${node.point ? ` flc-cjp-point category-${category}` : ''}${clsState}" aria-label="${esc(node.title)}" data-cjp-node="${esc(node.id)}" data-kind="${esc(node.kind)}" title="${esc(tooltipText)}" aria-pressed="${isSelected}">
            ${symbolSvg ? `<span class="flc-cjp-card-icon">${symbolSvg}</span>` : ''}
            ${
              node.point
                ? `<span class="flc-cjp-point-tooltip" role="tooltip">${esc(tooltipText)}</span>`
                : `<span class="flc-cjp-node-copy">
                    ${node.eyebrow ? `<span class="flc-cjp-node-meta"><span>${esc(node.eyebrow)}</span></span>` : ''}
                    <strong>${esc(node.title)}</strong>
                    ${node.subtitle ? `<small title="${esc(node.subtitle)}">${esc(node.subtitle)}</small>` : ''}
                  </span>`
            }
          </button>
          ${expandBtn}
        </div>`
    }

    const render = (preserveScroll = true) => {
      const prevScrollTop = preserveScroll && viewportEl ? viewportEl.scrollTop : 0
      const prevScrollLeft = preserveScroll && viewportEl ? viewportEl.scrollLeft : 0

      const active = graph.nodes.find(n => n.id === state.selected) || null
      const hasFocus = Boolean(active) && active.id !== graph.rootId
      const layout = layoutFullCoursePanorama(graph, {
        expandedRoles: state.expandedRoles,
        selectedKnowledge: active?.kind === 'knowledge' ? active.id : null,
      })
      const focus = traceFullCourseChain(graph, active?.id || graph.rootId)
      const autoScale = Math.min(1, Math.max(0.65, (state.available - 40) / layout.width))
      const scale = state.zoom ?? autoScale

      const pathsHtml = layout.paths
        .map(path => {
          const hot = !hasFocus || path.sourceEdgeIds.every(id => focus.edgeIds.has(id))
          const showAbility = path.abilityLink && hasFocus && ['ability', 'knowledge'].includes(active.kind) && hot
          if (path.abilityLink && !showAbility) return ''
          return `<path d="${path.d}" data-edge-id="${esc(path.id)}" data-from="${esc(path.from)}" data-to="${esc(path.to)}" class="edge-${esc(path.tone)} ${hot ? 'is-hot' : 'is-dimmed'}"/>`
        })
        .join('')

      const labelsHtml = layout.labels
        .map(
          item =>
            `<div class="flc-cjp-lane-label" data-lane="${esc(item.kind)}" style="left:${item.x}px;top:${item.y}px">${esc(item.title)}</div>`
        )
        .join('')

      const groupsHtml = layout.groups
        .map(group => {
          const chainFocusClass =
            group.chainId && hasFocus ? (focus.nodeIds.has(group.chainId) ? ' is-related' : ' is-dimmed') : ''
          const innerBoxes = group.chainId
            ? layout.boxes
                .filter(node => node.groupId === group.id)
                .map(node => renderNode(node, group, hasFocus, focus, active))
                .join('')
            : ''
          return `
            <section class="flc-cjp-group tone-${esc(group.kind)}${chainFocusClass}" ${group.chainId ? `data-chain-id="${esc(group.chainId)}"` : ''} aria-label="${esc(group.chainTitle ? `${group.chainTitle}的产业环节` : group.title || '知识点集合')}" style="left:${group.x}px;top:${group.y}px;width:${group.w}px;height:${group.h}px">
              ${group.title ? `<h3>${esc(group.title)}</h3>` : ''}
              ${innerBoxes}
            </section>`
        })
        .join('')

      const freeBoxesHtml = layout.boxes
        .filter(node => !node.groupId)
        .map(node => renderNode(node, { x: 0, y: 0 }, hasFocus, focus, active))
        .join('')

      const annotationsHtml = layout.annotations
        .map(
          item =>
            `<div class="flc-cjp-category-label${hasFocus && !focus.nodeIds.has(item.ownerId) ? ' is-dimmed' : ''}" style="left:${item.x}px;top:${item.y}px">${esc(item.title)}</div>`
        )
        .join('')

      const canvasHtml = !layout.boxes.length
        ? `<div class="flc-cjp-empty">${ICONS.graph}<h3>暂无课岗关联</h3><p>配置岗位、课程、教学项目或知识点后，可在此查看全课程课岗关联路径。</p></div>`
        : `<div class="flc-cjp-sized" style="width:${(layout.width * scale).toFixed(1)}px;height:${(layout.height * scale).toFixed(1)}px">
            <div class="flc-cjp-world" style="width:${layout.width}px;height:${layout.height}px;transform:scale(${scale})">
              <svg class="flc-cjp-edges" width="${layout.width}" height="${layout.height}" aria-hidden="true">${pathsHtml}</svg>
              ${labelsHtml}
              ${groupsHtml}
              ${freeBoxesHtml}
              ${annotationsHtml}
            </div>
          </div>`

      const openTaskAction =
        active?.kind === 'project' && active.taskId && typeof onOpenTask === 'function'
          ? `<button type="button" class="flc-cjp-open-task" data-cjp-open-task="${esc(active.taskId)}">查看教学化方案 →</button>`
          : ''

      container.innerHTML = `
        <section class="flc-cjp-module${state.fullscreen ? ' is-fullscreen' : ''}" aria-labelledby="flc-cjp-title">
          <header class="flc-cjp-heading">
            <div class="flc-cjp-heading-main">
              <h2 id="flc-cjp-title">${ICONS.graph}<span>全课程课岗关联图谱</span></h2>
              <p>贯通产业链环节、岗位能力矩阵、专业课程、教学项目、实践任务与知识点，点击任意节点追踪关联链路</p>
            </div>
            <div class="flc-cjp-heading-right">
              <div class="flc-cjp-legend" aria-label="能力类别">
                <span><i class="knowledge"></i>知识</span>
                <span><i class="skill"></i>技能</span>
                <span><i class="quality"></i>素养</span>
              </div>
              <button type="button" class="flc-cjp-fs-btn" data-cjp-fullscreen aria-pressed="${state.fullscreen}" title="${state.fullscreen ? '退出全屏查看' : '全屏查看图谱'}">
                ${state.fullscreen ? ICONS.compress : ICONS.expand}
                <span>${state.fullscreen ? '退出全屏' : '全屏查看'}</span>
              </button>
            </div>
          </header>

          <div class="flc-cjp-summary" role="group" aria-label="课岗结合统计">
            <span class="flc-cjp-summary-label">课岗结合</span>
            <span title="当前图谱覆盖的全部关联专业课程数，按课程去重。">覆盖专业课程 <strong>${metrics.courses}</strong><small> 门</small></span>
            <span title="同一实践任务中已关联岗位能力的知识点数 ÷ 当前全课程知识点总数；按知识点去重。">知识点与岗位能力匹配率 <strong>${percent(metrics.knowledgeRate)}</strong><small>（${metrics.knowledgeMatched}/${metrics.knowledgeTotal} 个知识点）</small></span>
            <span title="已由课程知识点支撑的岗位能力项数 ÷ 岗位能力项总数；按能力项去重。">岗位典型工作任务能力支撑率 <strong>${percent(metrics.abilityRate)}</strong><small>（${metrics.abilityMatched}/${metrics.abilityTotal} 项）</small></span>
            <span title="当前专业全课程已关联的岗位，按岗位去重。">关联岗位 <strong>${metrics.roles}</strong><small> 个</small></span>
          </div>

          <div class="flc-cjp-panorama${hasFocus ? ' has-focus' : ''}" aria-label="课岗关联图谱画布">
            <div class="flc-cjp-viewport" data-cjp-viewport role="region" aria-label="全课程课岗关联画布，可滚动" tabindex="0">
              ${canvasHtml}
            </div>
            <div class="flc-cjp-tools" aria-label="图谱缩放与操作">
              ${openTaskAction}
              ${hasFocus ? `<button type="button" class="flc-cjp-reset" data-cjp-reset>${ICONS.reset}恢复全图</button>` : ''}
              <button type="button" data-cjp-zoom="out" aria-label="缩小图谱" ${scale <= 0.5 ? 'disabled' : ''}>${ICONS.minus}</button>
              <span>${Math.round(scale * 100)}%</span>
              <button type="button" data-cjp-zoom="in" aria-label="放大图谱" ${scale >= 1.5 ? 'disabled' : ''}>${ICONS.plus}</button>
              <button type="button" data-cjp-zoom="fit">适应画布</button>
            </div>
          </div>
        </section>`

      viewportEl = container.querySelector('[data-cjp-viewport]')
      if (viewportEl && preserveScroll) {
        viewportEl.scrollTop = prevScrollTop
        viewportEl.scrollLeft = prevScrollLeft
      }
      bindResizeObserver()
    }

    const bindResizeObserver = () => {
      if (observer) {
        observer.disconnect()
        observer = null
      }
      if (!viewportEl || typeof ResizeObserver === 'undefined') return
      observer = new ResizeObserver(() => {
        const w = viewportEl?.clientWidth
        if (w && Math.abs(w - state.available) > 12) {
          state.available = w
          if (state.zoom === null) render(true)
        }
      })
      observer.observe(viewportEl)
    }

    const onClick = event => {
      const fsBtn = event.target.closest('[data-cjp-fullscreen]')
      if (fsBtn) {
        state.fullscreen = !state.fullscreen
        state.zoom = null
        render(false)
        requestAnimationFrame(() => {
          const w = viewportEl?.clientWidth
          if (w) {
            state.available = w
            render(false)
          }
        })
        return
      }

      const openTaskBtn = event.target.closest('[data-cjp-open-task]')
      if (openTaskBtn) {
        onOpenTask?.(openTaskBtn.dataset.cjpOpenTask)
        return
      }

      const resetBtn = event.target.closest('[data-cjp-reset]')
      if (resetBtn) {
        state.selected = null
        render(true)
        return
      }

      const zoomBtn = event.target.closest('[data-cjp-zoom]')
      if (zoomBtn) {
        const action = zoomBtn.dataset.cjpZoom
        const layout = layoutFullCoursePanorama(graph, {
          expandedRoles: state.expandedRoles,
          selectedKnowledge: null,
        })
        const currentScale = state.zoom ?? Math.min(1, Math.max(0.65, (state.available - 40) / layout.width))
        if (action === 'out') {
          state.zoom = Math.max(0.5, Number((currentScale - 0.1).toFixed(2)))
          render(true)
        } else if (action === 'in') {
          state.zoom = Math.min(1.5, Number((currentScale + 0.1).toFixed(2)))
          render(true)
        } else if (action === 'fit') {
          state.zoom = null
          render(false)
        }
        return
      }

      const expandBtn = event.target.closest('[data-cjp-expand]')
      if (expandBtn) {
        const roleId = expandBtn.dataset.cjpExpand
        if (state.expandedRoles.has(roleId)) state.expandedRoles.delete(roleId)
        else state.expandedRoles.add(roleId)
        const active = graph.nodes.find(n => n.id === state.selected)
        if (active?.kind === 'knowledge') state.selected = null
        render(true)
        return
      }

      const nodeBtn = event.target.closest('[data-cjp-node]')
      if (nodeBtn) {
        const id = nodeBtn.dataset.cjpNode
        const active = graph.nodes.find(n => n.id === state.selected)
        const layout = layoutFullCoursePanorama(graph, {
          expandedRoles: state.expandedRoles,
          selectedKnowledge: active?.kind === 'knowledge' ? active.id : null,
        })
        const owners = layout.boxes.filter(box => box.id === id && box.kind === 'ability').map(box => box.ownerId)
        owners.forEach(ownerId => state.expandedRoles.add(ownerId))
        state.selected = state.selected === id ? null : id
        render(true)
        return
      }

      if (event.target.closest('[data-cjp-viewport]') && !event.target.closest('button')) {
        if (state.selected !== null) {
          state.selected = null
          render(true)
        }
      }
    }

    onDocKeyDown = event => {
      if (event.key !== 'Escape') return
      if (state.selected !== null) {
        event.preventDefault()
        state.selected = null
        render(true)
      } else if (state.fullscreen) {
        event.preventDefault()
        state.fullscreen = false
        state.zoom = null
        render(false)
      }
    }

    container.addEventListener('click', onClick)
    document.addEventListener('keydown', onDocKeyDown)
    render(false)

    // Measure true clientWidth on next frame in case container just mounted.
    requestAnimationFrame(() => {
      const w = viewportEl?.clientWidth
      if (w && Math.abs(w - state.available) > 12) {
        state.available = w
        if (state.zoom === null) render(false)
      }
    })

    return {
      focusRole(roleName, { scroll = true } = {}) {
        const target = graph.nodes.find(n => n.kind === 'role' && n.title === roleName)
        if (!target) return false
        state.selected = target.id
        state.expandedRoles.add(target.id)
        render(!scroll)
        if (scroll) {
          container.scrollIntoView?.({ behavior: 'smooth', block: 'nearest' })
        }
        return true
      },
      clearFocus() {
        if (state.selected === null) return false
        state.selected = null
        render(true)
        return true
      },
      destroy() {
        if (observer) {
          observer.disconnect()
          observer = null
        }
        container.removeEventListener('click', onClick)
        if (onDocKeyDown) document.removeEventListener('keydown', onDocKeyDown)
        container.innerHTML = ''
      },
    }
  }

  root.CourseJobPanorama = {
    buildFullCourseJobGraph,
    traceFullCourseChain,
    layoutFullCoursePanorama,
    computeCourseJobMetrics,
    mount,
  }
})(globalThis)
