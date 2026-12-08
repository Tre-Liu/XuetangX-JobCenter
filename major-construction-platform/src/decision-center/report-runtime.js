;(function (root) {
  const { escape, str, pct, button, panel, empty, table, bars } = root.DecisionReportViews
  const applications = ['24小时智能学伴', '智能备课助手', '讲伴', '智能体协作', '智能推题', '智慧慕课']
  const total = (rows, key) => rows.reduce((sum, row) => sum + (row[key] || 0), 0)
  const unique = (rows, key) => new Set(rows.map(row => row[key]).filter(Boolean)).size
  const dataDate = date => date || '暂无数据'
  const numeric = value => Number.isFinite(Number(value)) && Number(value) >= 0 ? Number(value) : 0
  const format = value => Math.round(value * 100) / 100

  function normalizeDay(value) {
    const input = value instanceof Date && Number.isFinite(value.getTime())
      ? value.toISOString().slice(0, 10)
      : String(value || '').trim().replaceAll('/', '-')
    const parts = input.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/)
    if (!parts) return ''
    const day = `${parts[1]}-${parts[2].padStart(2, '0')}-${parts[3].padStart(2, '0')}`
    const parsed = new Date(day+'T00:00:00Z')
    return Number.isFinite(parsed.getTime()) && parsed.toISOString().startsWith(day) ? day : ''
  }

  const sumBy = (records, key, fields) => {
    const groups = new Map()
    for (const row of records) {
      if (!row[key]) continue
      const group = groups.get(row[key]) || { name: row[key] }
      for (const field of fields) group[field] = (group[field] || 0) + (row[field] || 0)
      groups.set(row[key], group)
    }
    return [...groups.values()]
  }

  const filterDates = (rows, from, to) => rows.filter(row => row.day && (!from || row.day >= from) && (!to || row.day <= to))
  const dateFilters = ({ from, to }) => `<label>起始日期 <input type="date" data-dc-select="from" value="${escape(from)}"></label><label>结束日期 <input type="date" data-dc-select="to" value="${escape(to)}"></label>`

  function runtimeMetrics(plan, rows) {
    const ready = rows.length > 0
    return [
      ['累计使用次数', ready ? total(rows, 'uses') : null, '次'],
      ['AI课程', ready ? unique(rows, 'courseId') : plan.courses.filter(course => course.ai).length, '门'],
      ['AI课教师', ready ? unique(rows, 'teacher') : null, '人'],
      ['覆盖学生', ready ? unique(rows, 'coveredStudent') : null, '人'],
      ['使用学生', ready ? unique(rows, 'learner') : null, '人'],
      ['知识库资源', ready && rows.some(row => row.resource) ? unique(rows, 'resource') : null, '个'],
      ['解析字符数', ready && rows.some(row => row.characters) ? total(rows, 'characters') : null, '字'],
      ['覆盖教学班', ready ? unique(rows, 'coveredClass') : null, '个'],
      ['使用教学班', ready ? unique(rows, 'usedClass') : null, '个'],
    ]
  }

  function reportHeading(title, importLabel, importType, accessory = '') {
    return `<header class="dc-heading dc-runtime-heading"><h2>${title}</h2><div class="dc-heading-actions">
      ${accessory}${button(importLabel, 'upload', importType)}</div></header>`
  }

  const metricValue = (value, unit) => `<strong>${str(value)}${value != null && unit ? `<small>${escape(unit)}</small>` : ''}</strong>`
  const metricRow = ([label, value, unit]) => `<div><dt>${escape(label)}</dt><dd>${metricValue(value, unit)}</dd></div>`
  const runtimeLane = (first, second, icon, tone) => `<div class="dc-runtime-lane is-${tone}">
    <div class="dc-runtime-lane-icon" aria-hidden="true"><i class="dc-runtime-symbol is-${icon}"></i></div>
    <dl>${metricRow(first)}${metricRow(second)}</dl>
  </div>`

  function runtimeStage(items, selectedApp) {
    const [usage, courses, teachers, includedStudents, activeStudents, resources, characters, includedClasses, activeClasses] = items
    return `<section class="dc-runtime-stage" aria-label="AI课程使用概况">
      <div class="dc-runtime-platform" aria-hidden="true"><i></i><i></i><i></i></div>
      <div class="dc-runtime-lanes is-left">
        ${runtimeLane(courses, teachers, 'ai', 'violet')}
        ${runtimeLane(resources, characters, 'resource', 'sky')}
      </div>
      <div class="dc-runtime-orbit">
        <i class="dc-runtime-orbit-track" aria-hidden="true"></i>
        <div class="dc-runtime-orbit-core">
          <i class="dc-runtime-cloud" aria-hidden="true">AI</i>
          <span>${escape(usage[0])}</span>${metricValue(usage[1], usage[2])}
        </div>
      </div>
      <div class="dc-runtime-lanes is-right">
        ${runtimeLane(includedStudents, activeStudents, 'people', 'sky')}
        ${runtimeLane(includedClasses, activeClasses, 'class', 'violet')}
      </div>
      <div class="dc-runtime-apps">
        <label>统计AI应用 <select data-dc-select="app"><option value="">全部</option>${applications.map(name =>
          `<option ${name === selectedApp ? 'selected' : ''}>${escape(name)}</option>`).join('')}</select></label>
        <ul aria-label="应用范围">${applications.map(name =>
          `<li${name === selectedApp ? ' class="is-selected"' : ''}>${escape(name)}</li>`).join('')}</ul>
      </div>
    </section>`
  }

  function usageTrend(rows, field, unit, message) {
    if (!rows.length) return `<div class="dc-runtime-empty-chart">${empty(message)}</div>`
    const axisLabel = { color: '#627087', hideOverlap: true }
    const series = {
      name: unit,
      data: rows.map(row => format(row[field])),
      ...(field === 'uses'
        ? { type: 'bar', barMaxWidth: 22, itemStyle: { borderRadius: [3, 3, 0, 0] } }
        : { type: 'line', smooth: true, showSymbol: rows.length < 3, areaStyle: { opacity: 0.09 } }),
    }
    const config = {
      color: [field === 'uses' ? '#7480ef' : '#467ced'],
      grid: { left: 41, right: 16, top: 34, bottom: 26 },
      tooltip: { trigger: 'axis', renderMode: 'richText' },
      xAxis: { type: 'category', data: rows.map(row => row.name), axisLabel },
      yAxis: {
        type: 'value', name: unit, nameGap: 10, axisLabel,
        nameTextStyle: { color: '#627087', align: 'left' },
        splitLine: { lineStyle: { color: '#dde6f5', type: 'dashed' } },
        ...(field === 'uses' ? { minInterval: 1 } : {}),
      },
      series: [series],
    }
    return `<div class="dc-chart" role="img" aria-label="${escape(unit)}" data-dc-chart="${escape(JSON.stringify(config))}">${bars(rows, field, unit)}</div>`
  }

  function learningSummary(items) {
    return `<section class="dc-learning-overview"><h3>运行概况</h3><div class="dc-learning-kpis">${items.map(([label, value, unit, icon]) =>
      `<article class="dc-learning-kpi"><span>${escape(label)}</span>${metricValue(value, unit)}
      <i class="dc-learning-icon is-${icon}" aria-hidden="true"><i></i><i></i><i></i></i></article>`).join('')}</div></section>`
  }

  function learningUsage(items) {
    return `<dl class="dc-learning-usage">${items.map(([label, value, icon]) => `<div>
      <dt><i class="dc-runtime-symbol is-${icon}" aria-hidden="true"></i>${escape(label)}</dt><dd>${str(value)}</dd>
    </div>`).join('')}</dl>`
  }

  function learningTopics(topics) {
    if (!topics.length) return empty('暂无知识点学习记录')
    const peak = topics[0].points
    return `<ul class="dc-learning-topics">${topics.map(({ name, points }) =>
      `<li class="${points === peak && peak > 0 ? 'is-top' : ''}" style="--dc-topic-weight:${peak ? 1 + points / peak : 1}"
        title="${escape(name)} · 完成 ${points} 次">${escape(name)} <small>${points}</small></li>`).join('')}</ul>`
  }

  function runtime(plan, records, state) {
    const { search, series, sort, from, to, app } = state
    const qualified = filterDates(records, from, to).filter(row => !app || row.app === app)
    const aggregate = new Map()
    for (const row of qualified) {
      const identity = row.courseId || row.course
      if (!identity) continue
      const entry = aggregate.get(identity) || { id: row.courseId, name: row.course, teacher: new Set(), type: row.type, classes: new Set(), uses: 0 }
      if (row.coveredClass) entry.classes.add(row.coveredClass)
      if (row.teacher) entry.teacher.add(row.teacher)
      entry.uses += row.uses
      aggregate.set(identity, entry)
    }
    const courses = aggregate.size ? [...aggregate.values()] : (!records.length ? plan.courses.filter(course => course.ai).map(course => ({
      id: course.id, name: course.ai, teacher: new Set(), classes: new Set(), uses: null, type: course.type,
    })) : [])
    const ranked = courses.sort((a, b) => sort === 'classes' ? b.classes.size - a.classes.size : (b.uses || 0) - (a.uses || 0))
      .map((row, index) => ({ ...row, rank: index + 1 }))
      .filter(row => !search || `${row.name} ${row.id}`.toLowerCase().includes(search.toLowerCase()))
    const daily = sumBy(qualified, 'day', ['uses', 'hours']).sort((a, b) => a.name.localeCompare(b.name))
    const statisticsDay = dataDate(records.map(row => row.day).sort().at(-1))
    const toolbar = `<p class="dc-data-time">数据统计截至 <span>${escape(statisticsDay)}</span></p>`
    const unit = series === 'uses' ? '使用次数（次）' : '使用时长（小时）'
    return `${reportHeading('AI课程运行', '导入课程运行记录', 'runtime', toolbar)}<div class="dc-report-scroller dc-runtime-scroller">
      ${runtimeStage(runtimeMetrics(plan, qualified), app)}
      ${panel('用户使用趋势', `<div class="dc-panel-toolbar">${dateFilters(state)}
        <label>统计指标 <select data-dc-select="series"><option value="uses" ${series === 'uses' ? 'selected' : ''}>使用次数</option><option value="hours" ${series === 'hours' ? 'selected' : ''}>使用时长</option></select></label></div>
        ${usageTrend(daily, series, unit, '暂无课程运行记录')}`, 'runtime-trend')}
      ${panel('课程排名', `<div class="dc-panel-toolbar"><form data-dc-search><label>课程名称或 ID <input name="keyword" placeholder="请输入AI课名称/ID" value="${escape(search)}"></label><button type="submit" class="dc-button">搜索</button></form><label>排名依据 <select data-dc-select="sort">
        <option value="uses" ${sort === 'uses' ? 'selected' : ''}>校内AI使用总数</option><option value="classes" ${sort === 'classes' ? 'selected' : ''}>校内覆盖班级</option></select></label></div>
      ${table(['排名', 'AI课ID', '课程名称', 'AI课教师', 'AI课类型', '校内覆盖班级', '校内AI使用总数', '操作'], ranked.map(row => [
        row.rank, str(row.id), escape(row.name), escape([...row.teacher].join('、') || '—'), str(row.type),
        row.uses === null ? '—' : row.classes.size, str(row.uses), button('查看', 'runtime-detail', row.id || row.name),
      ]))}`, 'runtime-rank')}
    </div>`
  }

  function learning(records, state, paging) {
    const rows = filterDates(records, state.from, state.to)
    const students = new Map()
    for (const row of rows) {
      const key = row.studentId || row.student
      if (!key) continue
      const entry = students.get(key) || { id: key, name: row.student, plans: new Set(), hours: 0, chat: 0, answered: 0, correct: 0, points: 0 }
      if (row.plan) entry.plans.add(row.plan)
      for (const field of ['hours', 'chat', 'answered', 'correct', 'points']) entry[field] += row[field]
      students.set(key, entry)
    }
    const verified = rows.length > 0
    const answered = total(rows, 'answered')
    const daily = sumBy(rows, 'day', ['hours']).sort((a, b) => a.name.localeCompare(b.name))
    const frequent = sumBy(rows, 'topic', ['points']).sort((a, b) => b.points - a.points).slice(0, 10)
    const entries = [...students.values()]
    const shown = paging(entries)
    const overview = [
      ['学习方案数', verified ? unique(rows, 'plan') : null, '份', 'layers'],
      ['使用学生数', verified ? students.size : null, '人', 'people'],
      ['总学习时长', verified ? format(total(rows, 'hours')) : null, '小时', 'clock'],
    ]
    const usage = [
      ['AI对话次数', verified ? total(rows, 'chat') : null, 'chat'],
      ['作答习题数', verified ? answered : null, 'answer'],
      ['习题作答正确率', answered ? pct(total(rows, 'correct') / answered) : null, 'check'],
      ['完成知识点', verified ? total(rows, 'points') : null, 'point'],
    ]
    return `${reportHeading('个性化学习路径', '导入学习记录', 'learning')}<div class="dc-report-scroller dc-learning-scroller">
      ${learningSummary(overview)}
      <div class="dc-learning-dashboard">
        ${panel('应用概况', learningUsage(usage), 'learning-usage')}
        ${panel('使用趋势', `<div class="dc-panel-toolbar">${dateFilters(state)}</div>
          ${usageTrend(daily, 'hours', '学习时长（小时）', '暂无使用趋势记录')}`, 'learning-trend')}
        ${panel('高频知识点', learningTopics(frequent), 'learning-topics')}
      </div>
      ${panel('学生学习明细', table(['序号', '学生姓名', '学习方案数', '完成知识点数', '习题作答数', '作答正确率', '学习时长', 'AI对话次数', '操作'], shown.rows.map((row, index) => [
        shown.offset + index + 1, escape(row.name), row.plans.size, row.points, row.answered, row.answered ? pct(row.correct / row.answered) : '—', format(row.hours), row.chat, button('查看', 'learning-detail', row.id),
      ]), '暂无学生学习记录') + shown.control, 'learning-students')}
    </div>`
  }

  function importRuntime(rows) {
    return rows.flatMap(row => {
      const day = normalizeDay(row['日期'])
      if (!day || !row['课程名称']) return []
      return [{
        day, courseId: String(row['课程代码'] || row['AI课ID'] || ''), course: String(row['课程名称']), teacher: String(row['教师'] || ''),
        type: String(row['课程类型'] || ''), coveredStudent: String(row['覆盖学生标识'] || ''), learner: String(row['使用学生标识'] || ''),
        coveredClass: String(row['覆盖班级'] || ''), usedClass: String(row['使用班级'] || ''), app: String(row['AI应用'] || ''),
        resource: String(row['资源标识'] || ''), characters: numeric(row['解析字符数']), uses: numeric(row['使用次数']), hours: numeric(row['使用小时']),
      }]
    })
  }

  function importLearning(rows) {
    return rows.flatMap(row => {
      const day = normalizeDay(row['日期'])
      if (!day || !row['学生姓名']) return []
      const answered = numeric(row['作答数'])
      return [{
        day, studentId: String(row['学生标识'] || ''), student: String(row['学生姓名']), plan: String(row['学习方案'] || ''),
        hours: numeric(row['学习小时']), chat: numeric(row['AI对话次数']), answered, correct: Math.min(answered, numeric(row['答对数'])),
        points: numeric(row['完成知识点数']), topic: String(row['知识点'] || ''),
      }]
    })
  }

  root.DecisionReportRuntime = { runtime, learning, importRuntime, importLearning }
})(globalThis)
