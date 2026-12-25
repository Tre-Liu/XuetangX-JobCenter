// Import the three graph worksheets into a detached copy. A failed row never edits the live graph.
;(function (root) {
  const sheets = {
    课程群图谱: ['根节点', '二级知识点', '三级知识点', '四级知识点', '五级知识点', '六级知识点', '七级知识点', '八级知识点', '九级知识点', '十级知识点', '知识说明', '知识点标签', '节点关系', '思政元素', '设计方式'],
    知识领域关系: ['知识领域', '领域说明', '课程名称', '知识点'],
    培养目标: ['培养目标', '目标内容', '关联知识领域', '目标来源'],
  }
  function read(bytes) {
    const x = root.XLSX
    if (!x) throw new Error('Excel 读取组件未加载，请刷新页面后重试。')
    const book = x.read(bytes, { type: 'array', sheetRows: 10003 })
    const result = {}
    for (const [name, fields] of Object.entries(sheets)) {
      const sheet = book.Sheets[name]
      if (!sheet?.['!ref']) throw new Error('工作簿缺少“' + name + '”工作表。')
      const { e } = x.utils.decode_range(sheet['!fullref'] || sheet['!ref'])
      if (e.r > 10001 || e.c >= 200) throw new Error('每张表最多支持 10000 行数据、200 列。')
      const rows = x.utils.sheet_to_json(sheet, { header: 1, range: 0, raw: false, blankrows: true })
      const header = rows[1] || []
      const columns = fields.map(field => header.findIndex(value => String(value).replace(/[*＊]/g, '').trim() === field))
      if (name === '培养目标' && columns.at(-1) === -1) columns.pop() // Older workbooks include 目标来源.
      if (columns.includes(-1)) throw new Error('“' + name + '”第 2 行缺少字段“' + fields[columns.indexOf(-1)] + '”。')
      result[name] = rows.slice(2).flatMap((row, index) => {
        const cells = columns.map(column => String(row[column] ?? '').trim())
        let metadata
        try {
          const comment = sheet[x.utils.encode_cell({r: index + 2, c: columns[0]})]?.c?.find(c => c.a === 'KnowledgeDomainGraph')
          const data = comment && JSON.parse(comment.t)
          if (data?.version === 1) metadata = data
        } catch { /* Ordinary templates do not require graph annotations. */ }
        return cells.some(Boolean) ? [{ cells, header, raw: row, metadata, number: index + 3, at: name + '第 ' + (index + 3) + ' 行' }] : []
      })
    }
    return result
  }
  const trailKey = trail => JSON.stringify(trail)
  function exportWorkbook(graph, atlas) {
    const x = root.XLSX
    if (!x) throw new Error('Excel 组件未加载，请刷新页面后重试。')
    if (!graph?.courses?.length || !atlas) throw new Error('当前图谱暂无可导出的数据。')
    const tables = { 课程群图谱: [], 知识领域关系: [], 培养目标: [] }
    const nodes = new Map(), points = []
    function add(names, path, note = {}) {
      if (names.length > 10) throw new Error('知识路径超过模板支持的十级，请调整后导出。')
      const description = [note.description || '']
      if (note.source && !note.description?.includes(note.source)) description.push('来源：' + note.source)
      if (note.evidence && !note.description?.includes(note.evidence)) description.push('依据：' + note.evidence)
      const row = [...Array.from({length: 10}, (_, i) => names[i] || ''), description.filter(Boolean).join('\n'), note.tags || '', '', note.civic || '', note.design || '']
      tables.课程群图谱.push(row)
      const node = { names, path, row, note }
      nodes.set(path.join('/'), node)
      if (path[3] !== null) points.push(node)
      else if (path[1] !== null) {
        const domain = atlas.domains[atlas.paths.get(path.join('/'))]
        row.metadata = {version: 1, kind: path[2] === null ? 'unit' : 'section', ...(domain && !domain.deleted ? {domain: domain.name} : {})}
      }
    }
    graph.courses.forEach((course, ci) => {
      add([course.name], [ci, null, null, null], course)
      course.topics.forEach((unit, ui) => {
        const names = unit.importDirectPoints ? [course.name] : [course.name, unit.name]
        if (!unit.importDirectPoints) add(names, [ci, ui, null, null], unit)
        const addPoints = (owner, trail, si) => (owner.points || []).forEach((point, pi) =>
          add([...trail, ...point.split(' › ')], [ci, ui, si, pi], {...owner.pointSources?.[pi], ...owner.pointNotes?.[pi]}))
        addPoints(unit, names, null)
        ;(unit.sections || []).forEach((section, si) => {
          const trail = [...names, section.name]
          add(trail, [ci, ui, si, null], section)
          addPoints(section, trail, si)
        })
      })
    })
    for (const edge of graph.relations || []) {
      const from = nodes.get(edge.from?.join('/')), to = nodes.get(edge.to?.join('/'))
      if (!from || !to || from.path[3] === null || to.path[3] === null) continue
      const relation = edge.label + ':' + to.names.join(' › ')
      from.row[12] += (from.row[12] ? '\n' : '') + relation
      const metadata = from.row.metadata ||= {version: 1}
      ;(metadata.relations ||= []).push({label: edge.label, to: to.names, reason: edge.reason})
    }
    for (const domain of atlas.domains.filter(d => !d.deleted)) {
      tables.知识领域关系.push([domain.name, domain.description || '', '', ''])
      const courses = new Set(domain.linkedCourses || [])
      graph.courses.forEach((_, ci) => {
        if (atlas.paths.get([ci, null, null, null].join('/')) === atlas.domains.indexOf(domain)) courses.add(ci)
      })
      for (const ci of courses) tables.知识领域关系.push([domain.name, domain.description || '', graph.courses[ci].name, ''])
    }
    for (const {names, path} of points) {
      const domains = root.KnowledgeDomainAtlas.relatedDomains(atlas, path)
      const trail = names.slice(1).join(' › ')
      if (!domains.length) tables.知识领域关系.push(['', '', names[0], trail])
      for (const di of domains) {
        const domain = atlas.domains[di]
        tables.知识领域关系.push([domain.name, domain.description || '', names[0], trail])
      }
    }
    for (const goal of atlas.goals) {
      const domains = goal.domains.map(({index}) => atlas.domains[index]).filter(d => d && !d.deleted)
      for (const domain of domains.length ? domains : [null]) tables.培养目标.push([goal.title, goal.text, domain?.name || ''])
    }
    const instructions = {
      课程群图谱: '当前图谱课程及知识路径。第2行为字段名，请保留全部列；填写下级知识点时须逐级填齐路径。节点关系以“关系名称:课程 › 上级路径 › 知识点”记录。',
      知识领域关系: '当前知识领域及关联关系。同一知识点关联多个领域时每个领域单独一行；领域留空的知识点位于领域之外。',
      培养目标: '当前培养目标及完整正文。每行最多关联一个知识领域；尚未关联领域的目标保留一行。'
    }
    if (graph.notice) instructions.课程群图谱 += '\n' + graph.notice
    if (atlas.source) instructions.培养目标 += '\n目标依据：' + atlas.source
    const book = x.utils.book_new()
    for (const [name, fields] of Object.entries(sheets)) {
      const header = fields.slice(0, name === '培养目标' ? 3 : fields.length).map((field, i) =>
        (name === '课程群图谱' && i === 0) || (name === '培养目标' && i < 2) ? field + '*' : field)
      if (tables[name].length > 10000) throw new Error('“' + name + '”超过模板支持的 10000 行，请调整后导出。')
      const sheet = x.utils.aoa_to_sheet([[instructions[name]], header, ...tables[name]])
      // Excel comments retain details with no dedicated column in the import template.
      tables[name].forEach((row, index) => {
        if (row.metadata) sheet[x.utils.encode_cell({r: index + 2, c: 0})].c = [{a: 'KnowledgeDomainGraph', t: JSON.stringify(row.metadata)}]
      })
      sheet['!merges'] = [{s: {r: 0, c: 0}, e: {r: 0, c: header.length - 1}}]
      sheet['!cols'] = header.map(field => ({wch: /说明|内容|设计方式/.test(field) ? 54 : 28}))
      sheet['!rows'] = [{hpt: 48}, {hpt: 24}]
      x.utils.book_append_sheet(book, sheet, name)
    }
    return book
  }
  function errorWorkbook(errors) {
    const x = root.XLSX, book = x.utils.book_new()
    for (const name of Object.keys(sheets)) {
      const rows = errors.filter(error => error.sheet === name)
      if (!rows.length) continue
      const header = rows[0].row.header || sheets[name]
      const width = Math.max(header.length, ...rows.map(({row}) => (row.raw || row.cells).length))
      const sheet = x.utils.aoa_to_sheet([['按原工作表行号列出未导入的记录。'], [...Array.from({length: width}, (_, i) => header[i] || ''), '错误信息']])
      for (const {row, message} of rows) {
        const values = (row.raw || row.cells).slice()
        values[width] = message
        x.utils.sheet_add_aoa(sheet, [values], {origin: {r: row.number - 1, c: 0}})
      }
      sheet['!cols'] = Array.from({length: width + 1}, (_, i) => ({wch: i === width ? 58 : 26}))
      x.utils.book_append_sheet(book, sheet, name)
    }
    return book
  }
  function apply(tables, mode, original, atlas, major, errors = []) {
    const update = mode === 'update'
    if (!original && mode !== 'add') throw new Error('当前图谱为空，请选择新增数据。')
    const fresh = !original || mode === 'replace'
    const graph = fresh ? { major, courses: [], relations: [], mode: 'import', modeLabel: '模板导入',
      goalPlan: { name: '模板导入', text: '' }, useCourseGroupGraph: false } : JSON.parse(JSON.stringify(original))
    if (graph.mode === 'course-group') {
      graph.mode = 'import'
      graph.modeLabel = '模板导入'
      graph.goalPlan = { name: '模板导入', text: '' }
      graph.useCourseGroupGraph = false
    }
    if (fresh) atlas = null
    const changes = graph.atlasChanges ||= {}
    // Domain names are user input, including names that can also be object properties.
    changes.domains = Object.assign(Object.create(null), changes.domains)
    changes.goals = Object.assign(Object.create(null), changes.goals)
    const domainKeys = new Map(atlas?.domains.filter(d => !d.deleted).map(d => [d.name, d.key]))
    const goalKeys = new Map(atlas?.goals.map(g => [g.title, g.key]))
    const nodes = new Map(), pointsByName = new Map(), pendingRelations = []
    const branches = new Set()
    const rows = tables.课程群图谱.map(({ cells, at, metadata }) => {
      const names = cells.slice(0, 10)
      while (names.length && !names.at(-1)) names.pop()
      if (!names.length || names.includes('')) throw new Error(at + '须逐级填写完整的知识路径。')
      if (names.length >= 3) branches.add(trailKey(names.slice(0, 2)))
      if (names.length >= 4) branches.add(trailKey(names.slice(0, 3)))
      if (metadata?.kind === 'unit' || metadata?.kind === 'section') branches.add(trailKey(names))
      return { names, at, fields: cells.slice(10), metadata }
    })
    function register(names, indices, item, parent, added = false) {
      const ref = { names, indices, item, parent, added }
      nodes.set(trailKey(names), ref)
      if (indices[3] !== null) {
        const name = names.at(-1)
        if (!pointsByName.has(name)) pointsByName.set(name, [])
        pointsByName.get(name).push(ref)
      }
      return ref
    }
    function indexPoints(owner, names, ci, ui, si) {
      owner.points?.forEach((name, pi) => register([...names, ...name.split(' › ')], [ci, ui, si, pi], null, owner))
    }
    graph.courses.forEach((course, ci) => {
      register([course.name], [ci, null, null, null], course)
      course.topics.forEach((unit, ui) => {
        const names = [course.name, unit.name]
        if (!unit.importDirectPoints) register(names, [ci, ui, null, null], unit)
        indexPoints(unit, unit.importDirectPoints ? [course.name] : names, ci, ui, null)
        unit.sections?.forEach((section, si) => {
          const trail = [...names, section.name]
          register(trail, [ci, ui, si, null], section)
          indexPoints(section, trail, ci, ui, si)
        })
      })
    })
    function ensure(names) {
      const key = trailKey(names)
      if (nodes.has(key)) return nodes.get(key)
      if (update) return null
      const name = names.at(-1)
      if (names.length === 1) {
        const item = { id: 'import:' + name, name, source: '模板导入', topics: [], outsideDomains: true }
        return register(names, [graph.courses.push(item) - 1, null, null, null], item, null, true)
      }
      const upper = ensure(names.slice(0, -1))
      const [ci, ui, si] = upper.indices
      if (names.length === 2 && !branches.has(key)) {
        let index = upper.item.topics.findIndex(unit => unit.importDirectPoints)
        if (index === -1) index = upper.item.topics.push({ name: '课程知识点', importDirectPoints: true, points: [] }) - 1
        const owner = upper.item.topics[index]
        return register(names, [ci, index, null, owner.points.push(name) - 1], null, owner, true)
      }
      if (names.length === 2) {
        const item = { name, points: [], sections: [] }
        return register(names, [ci, upper.item.topics.push(item) - 1, null, null], item, null, true)
      }
      if (names.length === 3 && !upper.item) {
        const owner = upper.parent
        return register(names, [ci, ui, si, owner.points.push(names.slice(1).join(' › ')) - 1], null, owner, true)
      }
      if (names.length === 3 && branches.has(key)) {
        const item = { name, points: [] }
        return register(names, [ci, ui, (upper.item.sections ||= []).push(item) - 1, null], item, null, true)
      }
      // The globe has four display levels. Preserve deeper branches as qualified point names.
      const owner = upper.item || upper.parent
      const start = owner.importDirectPoints ? 1 : si === null ? 2 : 3
      const label = names.slice(start).join(' › ')
      const pi = (owner.points ||= []).push(label) - 1
      return register(names, [ci, ui, si, pi], null, owner, true)
    }
    let matched = 0
    const fileCourses = new Set(rows.map(row => row.names[0]))
    const filePoints = new Map()
    const parents = new Set(rows.flatMap(({names}) => names.slice(1).map((_, i) => trailKey(names.slice(0, i + 1)))))
    for (const { names, fields, at, metadata } of rows) {
      if (names.length > 1 && !parents.has(trailKey(names))) {
        const key = trailKey([names[0], names.at(-1)])
        if (!filePoints.has(key)) filePoints.set(key, new Map())
        filePoints.get(key).set(trailKey(names), names)
      }
      const ref = ensure(names)
      if (!ref) continue
      matched++
      const [description, tags, relations, civic, design] = fields
      if ((ref.added || update) && fields.some(Boolean)) {
        const target = ref.item || ((ref.parent.pointNotes ||= {})[ref.indices[3]] ||= {})
        for (const [key, value] of Object.entries({ description, tags, relations, civic, design })) {
          if (value) target[key] = value
        }
      }
      if (relations && ref.indices[3] !== null) pendingRelations.push({ ref, relations, description, at, metadata })
    }
    const pointLinks = new Map(), domainCourses = new Map(), outsideCourses = new Set()
    const fileDomains = new Set()
    function invalid(at, message) { throw new Error(at + '：' + message) }
    function findPoints(course, name) {
      const parts = name.split(/\s*›\s*/)
      const paths = filePoints.get(trailKey([course, parts.at(-1)]))
      return Array.from(paths?.values() || []).filter(names => parts.every((part, i) => part === names.at(i - parts.length)))
    }
    for (const row of tables.知识领域关系) {
      const [name, description, course, point] = row.cells
      const candidates = point ? findPoints(course, point) : []
      let message
      if (point && !course) message = '关联知识点时须填写所属课程。'
      else if (!name && !(course && point)) message = '请填写知识领域或未归属知识点。'
      else if ((course && !fileCourses.has(course)) || (point && !candidates.length)) message = '该课程/知识点未在「课程群图谱」中存在。'
      else if (candidates.length > 1) message = '同名知识点须填写上级路径。'
      if (message) { errors.push({sheet: '知识领域关系', row, message}); continue }
      if (name) fileDomains.add(name)
      const c = nodes.get(trailKey([course]))
      const ref = point && nodes.get(trailKey(candidates[0]))
      if ((course && !c) || (point && (!ref || ref.indices[3] === null))) continue
      let key = domainKeys.get(name)
      if (name) {
        if (!key && update) continue
        if (!key) {
          key = name
          if (Object.hasOwn(changes.domains, key)) key = 'import:' + crypto.randomUUID()
          domainKeys.set(name, key)
          changes.domains[key] = { added: true, name, imported: true }
        }
        const entry = changes.domains[key] ||= {}
        if (description && (update || !atlas?.domains.some(d => d.key === key && !d.deleted))) entry.description = description
        matched++
      }
      if (!course) continue
      if (point) {
        if (!pointLinks.has(ref)) pointLinks.set(ref, new Set())
        if (key) pointLinks.get(ref).add(key)
        else outsideCourses.add(c)
      } else if (key) {
        const entry = changes.domains[key]
        const ids = entry.courseIds ||= []
        if (!ids.includes(c.item.id ?? course)) ids.push(c.item.id ?? course)
      }
      if (key && !domainCourses.has(c)) domainCourses.set(c, key)
    }
    for (const [c, key] of domainCourses) {
      if (c.added || c.item.outsideDomains) { c.item.domain = key; delete c.item.outsideDomains }
    }
    for (const {names, metadata} of rows) {
      const ref = nodes.get(trailKey(names))
      const key = metadata?.domain && domainKeys.get(metadata.domain)
      if (key && ref?.item && ref.indices[1] !== null && (ref.added || update)) ref.item.domain = key
    }
    const editedPoints = new Set([...pointLinks.keys()].map(ref => ref.indices.join('/')))
    for (const c of outsideCourses) {
      if (domainCourses.has(c) || (!c.added && !update)) continue
      const ci = c.indices[0]
      // A partial update of one point must preserve the course's other domain links.
      const hasOtherLinks = update && atlas.domains.some(d => !d.deleted && (
        d.linkedCourses?.includes(ci) ||
        d.members.some(m => m.path[0] === ci && m.path[3] !== null && !editedPoints.has(m.key))
      ))
      if (!hasOtherLinks) c.item.outsideDomains = true
    }
    for (const [ref, keys] of pointLinks) {
      const pi = ref.indices[3]
      if (!update && !ref.added && atlas) {
        for (const di of root.KnowledgeDomainAtlas.relatedDomains(atlas, ref.indices)) keys.add(atlas.domains[di].key)
      }
      ;(ref.parent.manualPointDomains ||= {})[pi] = [...keys]
    }
    const groupedGoals = new Map()
    for (const row of tables.培养目标) {
      const [name, text, linked, source] = row.cells
      const labels = linked.split(/\r?\n/).map(s => s.trim()).filter(Boolean)
      let message
      if (!name || !text) message = '请填写培养目标及目标内容。'
      else if (labels.some(label => !fileDomains.has(label))) message = '该知识点领域未在「知识领域关系」中存在。'
      else if (labels.length > 1 && row.cells.length < 4) message = '每行只能填写一个关联知识领域。'
      else if (groupedGoals.has(name) && groupedGoals.get(name).text !== text) message = '同一培养目标的目标内容须保持一致。'
      if (message) { errors.push({sheet: '培养目标', row, message}); continue }
      if (labels.some(label => !domainKeys.has(label))) continue
      if (!groupedGoals.has(name)) groupedGoals.set(name, {text, source, keys: new Set()})
      for (const label of labels) groupedGoals.get(name).keys.add(domainKeys.get(label))
    }
    for (const [name, {text, source, keys}] of groupedGoals) {
      const existing = goalKeys.get(name)
      if (update && !existing) continue
      matched++
      if (existing && !update) {
        const previous = atlas.goals.find(goal => goal.key === existing).domains.map(({index}) => atlas.domains[index].key)
        if ([...keys].some(key => !previous.includes(key))) (changes.goals[existing] ||= {}).domains = [...new Set([...previous, ...keys])]
        continue
      }
      const key = existing || 'import-goal:' + name
      changes.goals[key] = { ...changes.goals[key], name, text, domains: [...keys], ...(source ? {source} : {}),
        ...(!existing ? { added: true, imported: true, deleted: false } : {}) }
      goalKeys.set(name, key)
    }
    const edges = graph.relations ||= []
    const edgeKey = (from, to, label) => JSON.stringify([from, to, label])
    const edgeMap = new Map(edges.map(edge => [edgeKey(edge.from, edge.to, edge.label), edge]))
    for (const { ref, relations, description, at, metadata } of pendingRelations) {
      const annotations = Array.isArray(metadata?.relations) ? metadata.relations.filter(edge =>
        typeof edge?.label === 'string' && Array.isArray(edge.to) && edge.to.every(name => typeof name === 'string')) : []
      // Use annotations only while the visible relation cell still matches them; edited cells take precedence.
      const unchanged = annotations.length && relations === annotations.map(edge => edge.label + ':' + edge.to.join(' › ')).join('\n')
      const entries = unchanged ? annotations.map(edge => ({...edge, name: edge.to.join(' › ')})) :
        relations.split(/[,，\n]/).map(s => s.trim()).filter(Boolean).map(part => {
          const match = /^([^:：]+)[:：](.+)$/.exec(part)
          if (!match) invalid(at, '节点关系应填写为“关系名称:关联知识点名称”。')
          return {label: match[1].trim(), name: match[2].trim()}
        })
      for (const {label, name, to: annotatedPath, reason: annotatedReason} of entries) {
        const qualified = annotatedPath || name.split(/\s*›\s*/)
        let peers = qualified.length > 1 ? [...nodes.values()].filter(p => p.indices[3] !== null && trailKey(p.names) === trailKey(qualified)) : pointsByName.get(name) || []
        if (peers.length > 1) peers = peers.filter(p => description.includes(p.names[0] + ' › ' + name))
        if (peers.length !== 1) {
          if (!peers.length && update) continue
          invalid(at, '请核对关联知识点“' + name + '”及其所属课程。')
        }
        const to = peers[0].indices, from = ref.indices
        const reason = annotatedReason || description || '课程群图谱中登记的节点关系'
        const id = edgeKey(from, to, label), existing = edgeMap.get(id)
        if (existing && update && (description || annotatedReason)) existing.reason = reason
        if (!existing && !update) {
          const edge = { from, to, label, reason }
          edgeMap.set(id, edge)
          edges.push(edge)
        }
      }
    }
    if (!graph.courses.length) throw new Error('请在课程群图谱工作表中填写至少一门课程。')
    if (!matched) throw new Error(update ? '没有匹配到可更新的数据。' : '工作簿没有可导入的数据。')
    return graph
  }
  root.KnowledgeDomainWorkbook = { read, apply, errorWorkbook, exportWorkbook }
})(globalThis)
