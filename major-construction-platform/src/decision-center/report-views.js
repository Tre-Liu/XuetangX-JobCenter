;(function (root) {
  const escape = value => String(value ?? '').replace(/[&<>"']/g, character => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  })[character])
  const pct = value => `${Math.round(value * 1000) / 10}%`
  const str = value => value === null || value === undefined ? '—' : escape(value)
  const metric = ([label, value, unit = '', note = '']) => `<article class="dc-metric"><span>${escape(label)}</span><strong>${str(value)} <small>${escape(unit)}</small></strong>${note ? `<p>${escape(note)}</p>` : ''}</article>`
  const metrics = items => `<div class="dc-metrics">${items.map(metric).join('')}</div>`
  const empty = message => `<p class="dc-empty">${escape(message)}</p>`
  const panel = (title, content, id = '', cls = '') => `<section class="dc-panel${cls ? ` ${cls}` : ''}" ${id ? `data-dc-section="${id}"` : ''}><h3>${escape(title)}</h3>${content}</section>`
  const centeredPanel = (title, content, id = '') => `<section class="dc-panel dc-plan-section-panel" ${id ? `data-dc-section="${id}"` : ''}><h3 class="dc-section-center-title">${escape(title)}</h3>${content}</section>`
  const button = (text, action, value = '', primary = false) =>
    `<button type="button" class="dc-button${primary ? ' is-primary' : ''}" data-dc-action="${action}" value="${escape(value)}">${escape(text)}</button>`
  const sparkle = '<span class="dc-sparkle" aria-hidden="true">✦</span>'
  const aiPill = (text = 'AI分析') => `<span class="dc-ai-pill">${sparkle}${escape(text)}</span>`
  const aiBanner = (body, title = '') => `<div class="dc-ai-banner">${aiPill()}${title ? `<h5 class="dc-ai-banner-title">${escape(title)}</h5>` : ''}${body}</div>`

  const categoryPalette = ['#4368e8', '#42b87a', '#f29938', '#8d63f0', '#5878a8', '#986b3a', '#4c88f7', '#25a7b8']
  const hmlColors = { H: '#52c480', M: '#4f82f7', L: '#f6a640' }

  function options(items, value, placeholder = '') {
    return (placeholder ? `<option value="">${escape(placeholder)}</option>` : '') + items.map(item =>
      `<option value="${escape(item.value)}" ${item.value === value ? 'selected' : ''}>${escape(item.label)}</option>`).join('')
  }

  function table(headers, rows, message = '暂无数据') {
    return `<div class="dc-table-scroll"><table class="dc-table"><thead><tr>${headers.map(label => `<th scope="col">${escape(label)}</th>`).join('')}</tr></thead><tbody>${
      rows.length
        ? rows.map(row => `<tr>${row.map(value => `<td>${value}</td>`).join('')}</tr>`).join('')
        : `<tr><td class="dc-table-empty" colspan="${headers.length}">${escape(message)}</td></tr>`
    }</tbody></table></div>`
  }

  function bars(rows, field, unit = '', secondary = '') {
    const maximum = Math.max(1, ...rows.flatMap(row => [row[field], secondary ? row[secondary] : 0]))
    return rows.length ? `<ul class="dc-bars">${rows.map(row => `<li>
      <span>${escape(row.name)}</span><div class="dc-bar-tracks"><i style="--dc-value:${row[field] / maximum * 100}%"></i>
      ${secondary ? `<i class="is-secondary" style="--dc-value:${row[secondary] / maximum * 100}%"></i>` : ''}</div>
      <strong>${str(Math.round(row[field] * 100) / 100)}${unit}${secondary ? ` / ${str(Math.round(row[secondary] * 100) / 100)}` : ''}</strong>
    </li>`).join('')}</ul>` : empty('暂无分析数据')
  }

  function chart(title, configuration, fallback = '') {
    return `<div class="dc-chart" role="img" aria-label="${escape(title)}" data-dc-chart="${escape(JSON.stringify(configuration))}">${fallback}</div>`
  }

  function trend(rows, field, unit) {
    if (!rows.length) return empty('暂无趋势记录')
    return chart('按日统计使用趋势', {
      grid: { left: 62, right: 20, top: 18, bottom: 35 },
      tooltip: { trigger: 'axis', renderMode: 'richText' },
      xAxis: { type: 'category', data: rows.map(row => row.name) },
      yAxis: { type: 'value', name: unit, minInterval: field === 'hours' ? 0 : 1 },
      series: [{ type: 'line', name: unit, smooth: true, areaStyle: { opacity: 0.08 }, data: rows.map(row => Math.round(row[field] * 100) / 100) }],
    }, bars(rows, field, unit))
  }

  function relationsChart(pairs) {
    const linked = pairs.filter(pair => pair.relations.length)
    if (!linked.length) return empty('暂无课程衔接关系')
    const nodes = [...new Map(linked.flatMap(pair => [pair.first, pair.second]).map(course => [course.id, course])).values()]
    return chart('课程衔接关系图', {
      tooltip: { trigger: 'item', renderMode: 'richText' },
      series: [{
        type: 'graph', layout: 'circular', roam: true, symbolSize: 19,
        label: { show: true, position: 'right', overflow: 'truncate', width: 100, fontSize: 10 },
        lineStyle: { curveness: 0.14, opacity: 0.65 },
        data: nodes.map(course => ({ id: course.id, name: course.title })),
        links: linked.map(pair => ({ source: pair.first.id, target: pair.second.id, value: pair.relations.length })),
      }],
    })
  }

  function intersectionChart(pairs, field) {
    const meaningful = pairs.filter(pair => field === 'similarity' ? pair.similarity > 0 : pair.commonRequirements.length)
    if (!meaningful.length) return empty('暂无分析数据')
    const first = [...new Set(meaningful.map(pair => pair.first.title))]
    const second = [...new Set(meaningful.map(pair => pair.second.title))]
    const value = pair => field === 'similarity' ? Math.round(pair.similarity * 100) : pair.commonRequirements.length
    const base = {
      grid: { left: 90, right: 22, top: 14, bottom: 63 },
      tooltip: { position: 'top', renderMode: 'richText' },
      xAxis: { type: 'category', data: first, axisLabel: { rotate: 25, width: 75, overflow: 'truncate' } },
      yAxis: { type: 'category', data: second, axisLabel: { width: 75, overflow: 'truncate' } },
    }
    const data = meaningful.map(pair => [first.indexOf(pair.first.title), second.indexOf(pair.second.title), value(pair)])
    if (field === 'similarity') {
      base.visualMap = { show: false, min: 0, max: Math.max(...meaningful.map(value)), inRange: { color: ['#d7e6ff', '#6054d7'] } }
      base.series = [{ type: 'heatmap', data, label: { show: true } }]
    } else {
      base.visualMap = { show: false, min: 0, max: Math.max(...meaningful.map(value)), dimension: 2, inRange: { symbolSize: [10, 38] } }
      base.series = [{ type: 'scatter', data }]
    }
    return chart(field === 'similarity' ? '课程相似度热力图' : '共同支撑毕业要求指标气泡图', base)
  }

  function scoreCard(title, score, caption, tone = 'auto', tierLabel = '') {
    const value = Math.max(0, Math.min(100, score ?? 0))
    const resolvedTone = tone !== 'auto'
      ? tone
      : (value >= 80 ? 'green' : value >= 55 ? 'orange' : 'red')
    const palettes = {
      green: { light: '#b8efd7', dark: '#1cb47c', text: '#17a36e', tagBg: '#e2f8ef', tagColor: '#177c57' },
      orange: { light: '#ffe2bd', dark: '#f68a13', text: '#ed841c', tagBg: '#fee9d5', tagColor: '#945318' },
      red: { light: '#ffd6d5', dark: '#ed575d', text: '#e85157', tagBg: '#fee8e8', tagColor: '#c43c41' },
    }
    const colors = palettes[resolvedTone] || palettes.orange
    const tag = tierLabel || (value >= 85 ? '优秀' : value >= 70 ? '良好' : value >= 55 ? '中等' : '较弱')
    const ringColor = {
      type: 'linear', x: 0, y: 1, x2: 1, y2: 0,
      colorStops: [{ offset: 0, color: colors.light }, { offset: 1, color: colors.dark }],
    }
    const axisStops = value ? [[value / 100, ringColor], [1, '#dfe6f5']] : [[1, '#dfe6f5']]
    const gauge = chart('综合评分仪表盘', {
      series: [{
        type: 'gauge', radius: '96%', center: ['50%', '59%'], startAngle: 211, endAngle: -31,
        splitNumber: 5, axisLine: { roundCap: true, lineStyle: { width: 13, color: axisStops } },
        pointer: { show: false }, anchor: { show: false }, title: { show: false }, detail: { show: false },
        axisTick: { show: true, splitNumber: 6, length: 5, distance: 4, lineStyle: { color: '#aab9d4', width: 1 } },
        splitLine: { show: false },
        axisLabel: { show: false },
        data: [{ value }],
      }],
    })
    return `<article class="dc-analysis-card dc-analysis-gauge" style="--dc-score-tone:${colors.text};--dc-tag-bg:${colors.tagBg};--dc-tag-color:${colors.tagColor}">
      <h3>${escape(title)}</h3>
      <p class="dc-analysis-note">${sparkle}${escape(caption)}</p>
      <div class="dc-analysis-gauge-figure">${gauge}
        <div class="dc-analysis-score-value"><strong>${str(score)}</strong><span>综合得分 / 100</span></div>
        <div class="dc-analysis-score-ticks" aria-hidden="true"><span>0</span><span>100</span></div>
      </div>
      <span class="dc-analysis-score-tag">${escape(tag)}</span>
    </article>`
  }

  function layersChart(layers) {
    const categories = layers.map(layer => layer.name)
    const colors = ['#039eb8', '#3976f8', '#1cb577', '#8c56f5', '#ff8c21']
    const plot = chart('方案完整度五层模型横向条形图', {
      grid: { left: 92, right: 62, top: 8, bottom: 32 },
      xAxis: {
        type: 'value', min: 0, max: 100, interval: 20,
        axisLabel: { formatter: '{value}%', color: '#5e749b', fontSize: 13 },
        axisLine: { show: false }, axisTick: { show: false },
        splitLine: { lineStyle: { type: 'dashed', color: '#cbdaf4' } },
      },
      yAxis: {
        type: 'category', inverse: true, data: categories,
        axisLine: { show: false }, axisTick: { show: false },
        axisLabel: { color: '#415881', fontSize: 13, fontWeight: 600, margin: 9 },
      },
      series: [{
        type: 'bar', barWidth: '48%',
        data: layers.map((layer, index) => ({
          value: layer.missing ? 0 : Math.round(layer.value * 100),
          name: layer.name,
          itemStyle: { color: colors[index], borderRadius: [0, 6, 6, 0] },
          label: { show: true, position: 'right', offset: [4, 0], color: '#415881', fontSize: 13,
            formatter: layer.missing ? '暂无数据' : '{c}%' },
        })),
      }],
    })
    return `<article class="dc-analysis-card dc-plan-layer-card">
      <header><h3>方案完整度五层模型</h3><p class="dc-analysis-note">${sparkle}五层模型评价体系由 AI 生成，仅供评估参考。</p></header>
      <div class="dc-plan-layer-plot">${plot}</div>
      <dl class="dc-chart-readable">${layers.map(layer => `<div><dt>${escape(layer.name)}</dt><dd>${layer.missing ? '暂无数据' : pct(layer.value)}</dd></div>`).join('')}</dl>
    </article>`
  }

  function planOverviewCards(plan, summary) {
    const count = plan.requirements.length
    const withIndicators = plan.requirements.filter(requirement => requirement.children?.length).length
    const maxIndicators = Math.max(0, ...plan.requirements.map(requirement => requirement.children?.length || 0))
    const mean = count ? Math.round(summary.graduationIndexCount / count * 100) / 100 : 0
    const indicatorCoverage = count ? withIndicators / count : 0
    const chips = (items, kind = '') => `<ul class="dc-overview-chips ${kind}">${items.map(item => `<li>${escape(item)}</li>`).join('')}</ul>`
    const reading = (label, value, unit, title, description = '', detail = '') =>
      `<div class="dc-plan-overview-reading"><span>${label}</span><strong>${str(value)}<small>${unit}</small></strong><h4>${title}</h4>${description ? `<p>${description}</p>` : ''}${detail}</div>`
    const meters = [
      ['平均每项指标', mean, maxIndicators ? mean / maxIndicators : 0, '点'],
      ['最多分解项目', maxIndicators, maxIndicators ? 1 : 0, '点'],
      ['覆盖毕业要求', Math.round(indicatorCoverage * 100), indicatorCoverage, '%'],
    ]
    const meterList = `<ul class="dc-plan-export-meters">${meters.map(([label, value, fraction, unit]) =>
      `<li><span>${label}</span><span class="dc-plan-meter-track"><i style="--dc-meter-width:${fraction * 100}%"></i></span><strong>${value}${unit}</strong></li>`).join('')}</ul>`
    const goalTags = ['能力', '素养', '就业', '创新', '发展'].filter(tag => plan.goals.some(goal => goal.includes(tag)))
    const types = summary.types.map(row => row.name)
    const creditNote = summary.credits >= 180
      ? `课程总学分为 ${summary.credits.toFixed(1)}，整体学分负荷较高。`
      : `课程总学分为 ${summary.credits.toFixed(1)}，整体学分配置均衡。`
    return `<section class="dc-plan-data-overview" data-dc-section="plan-summary">
      <h3>数据概览</h3>
      <div class="dc-plan-overview-grid">
        <article class="dc-analysis-card dc-plan-overview-card is-goals">${reading('培养目标', plan.goals.length, '个', '人才培养的目标定位', '培养目标覆盖职业能力、素养与发展取向。', chips(goalTags))}</article>
        <article class="dc-analysis-card dc-plan-overview-card is-requirements">${reading('毕业要求', count, '项', '毕业要求维度', '毕业要求覆盖智能建造全流程、工程基础、质量与职业素养。')}${reading('分解指标', summary.graduationIndexCount, '项', '指标点总数', '', meterList)}</article>
        <article class="dc-analysis-card dc-plan-overview-card is-courses">${reading('课程总数', summary.courseCount, '门', '开设课程总数', '课程体系包含通识与专业课程，覆盖必修与选修模块。', chips(types, 'is-categories'))}</article>
        <article class="dc-analysis-card dc-plan-overview-card is-credits">${reading('总学分', summary.credits, '分', '全部总学分', creditNote)}</article>
      </div>
    </section>`
  }

  function topLevelDistribution(plan, summary) {
    const reqCodes = plan.requirements.map(r => r.code)
    const rows = summary.distribution.filter(r => reqCodes.includes(r.name))
    return rows.length ? rows : summary.distribution
  }

  function supportChart(plan, summary) {
    if (!summary.support.size) return empty('录入课程支撑矩阵后显示各项毕业要求的支撑强度。')
    const rows = topLevelDistribution(plan, summary)
    const strengths = [['H', '高 (H)', hmlColors.H], ['M', '中 (M)', hmlColors.M], ['L', '低 (L)', hmlColors.L]]
    return chart('毕业要求支撑课程数量及强度分布', {
      grid: { left: 42, right: 18, top: 38, bottom: 34 },
      legend: { top: 4, icon: 'roundRect', itemWidth: 10, itemHeight: 10, textStyle: { color: '#52698f', fontSize: 12 } },
      tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' }, renderMode: 'richText' },
      xAxis: { type: 'category', data: rows.map(row => row.name), axisLine: { lineStyle: { color: '#d7e2f5' } }, axisTick: { show: false }, axisLabel: { color: '#5c7299', fontSize: 12 } },
      yAxis: { type: 'value', minInterval: 1, axisLabel: { color: '#6b80a6' }, splitLine: { lineStyle: { type: 'dashed', color: '#e2eaf8' } } },
      series: strengths.map(([level, label, color]) => ({
        name: label, type: 'bar', stack: 'support', barMaxWidth: 34,
        data: rows.map(row => row[level]),
        itemStyle: { color },
      })),
    })
  }

  function supportRadarChart(plan, summary) {
    if (!summary.support.size) return empty('导入支撑矩阵后可查看毕业要求课程支撑强度雷达图。')
    const rows = topLevelDistribution(plan, summary)
    const maxVal = Math.max(4, ...rows.flatMap(r => [r.H, r.M, r.L])) + 1
    return chart('毕业要求课程支撑强度雷达图', {
      tooltip: { trigger: 'item', renderMode: 'richText' },
      legend: { bottom: 0, icon: 'roundRect', itemWidth: 10, itemHeight: 10, textStyle: { color: '#52698f', fontSize: 12 } },
      radar: {
        shape: 'circle',
        radius: '66%',
        center: ['50%', '46%'],
        splitNumber: 4,
        axisName: { color: '#465c85', fontSize: 12 },
        splitLine: { lineStyle: { color: '#dfe7f7' } },
        splitArea: { areaStyle: { color: ['#fbfdff', '#f5f8ff'] } },
        axisLine: { lineStyle: { color: '#dfe7f7' } },
        indicator: rows.map(r => ({ name: r.name, max: maxVal })),
      },
      series: [{
        type: 'radar',
        symbolSize: 4,
        data: [
          { name: '高 (H)', value: rows.map(r => r.H), lineStyle: { color: hmlColors.H, width: 1.5 }, itemStyle: { color: hmlColors.H }, areaStyle: { color: 'rgba(82,196,128,0.16)' } },
          { name: '中 (M)', value: rows.map(r => r.M), lineStyle: { color: hmlColors.M, width: 1.5 }, itemStyle: { color: hmlColors.M }, areaStyle: { color: 'rgba(79,130,247,0.14)' } },
          { name: '低 (L)', value: rows.map(r => r.L), lineStyle: { color: hmlColors.L, width: 1.5 }, itemStyle: { color: hmlColors.L }, areaStyle: { color: 'rgba(246,166,64,0.16)' } },
        ],
      }],
    })
  }

  function requirementFlow(plan) {
    const courseRequirements = new Set(plan.requirements.map(row => row.code))
    const links = plan.goalMatrix.filter(row => courseRequirements.has(row.code)).flatMap(row =>
      [...new Set(row.goals || [])].filter(goal => goal >= 1 && goal <= plan.goals.length).map(goal => ({
        source: `毕业要求${row.code}`, target: `目标${goal}`, value: 1,
      })))
    if (!links.length) return empty('暂无毕业要求与培养目标的支撑关系。')
    const palette = ['#54c583', '#4f82f7', '#946bf5', '#f39b3d', '#33b5c4', '#6376f4']
    const sourceNodes = [...new Set(links.map(l => l.source))]
    const targetNodes = [...new Set(links.map(l => l.target))]
    const data = [
      ...sourceNodes.map((name, i) => ({ name, itemStyle: { color: palette[i % palette.length], borderColor: 'transparent' } })),
      ...targetNodes.map((name, i) => ({ name, itemStyle: { color: palette[i % palette.length], borderColor: 'transparent' } })),
    ]
    return chart('毕业要求到培养目标支撑流向图', {
      tooltip: { trigger: 'item', renderMode: 'richText' },
      series: [{
        type: 'sankey', data, links, left: 78, right: 62, top: 14, bottom: 14,
        nodeWidth: 10, nodeGap: 10, emphasis: { focus: 'adjacency' },
        lineStyle: { color: 'gradient', curveness: 0.45, opacity: 0.36 },
        label: { color: '#39527e', fontSize: 12 },
        levels: [
          { depth: 0, label: { position: 'left', distance: 8 } },
          { depth: 1, label: { position: 'right', distance: 8 } },
        ],
      }],
    })
  }

  function goalRadarChart(dimensions) {
    return chart('培养目标六维评分雷达图', {
      tooltip: { trigger: 'item', renderMode: 'richText' },
      radar: {
        shape: 'circle',
        radius: '64%',
        center: ['50%', '50%'],
        splitNumber: 4,
        axisName: { color: '#455c87', fontSize: 12 },
        splitLine: { lineStyle: { color: '#d7e2f5' } },
        splitArea: { areaStyle: { color: ['rgba(255,255,255,0.4)', 'rgba(235,242,255,0.35)'] } },
        axisLine: { lineStyle: { color: '#d7e2f5' } },
        indicator: dimensions.map(d => ({ name: d.short, max: 10 })),
      },
      series: [{
        type: 'radar',
        symbol: 'circle',
        symbolSize: 6,
        data: [{
          value: dimensions.map(d => d.score),
          name: '维度评分',
          lineStyle: { color: '#4c80f6', width: 2 },
          itemStyle: { color: '#4c80f6' },
          areaStyle: { color: 'rgba(76, 128, 246, 0.16)' },
          label: { show: true, color: '#2b55b8', fontSize: 11, fontWeight: 600, distance: 4 },
        }],
      }],
    })
  }

  function goalSupportBarChart(rows) {
    if (!rows.length) return empty('暂无培养目标支撑统计')
    const barColors = ['#4d7cf8', '#4ec683', '#f39b38', '#8c68f2', '#5b6cf7']
    return chart('培养目标支撑强度对比', {
      grid: { left: 32, right: 16, top: 28, bottom: 32 },
      tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' }, renderMode: 'richText' },
      xAxis: {
        type: 'category', data: rows.map(r => r.name),
        axisLine: { lineStyle: { color: '#dce6f8' } }, axisTick: { show: false },
        axisLabel: { color: '#5c7299', fontSize: 12 },
      },
      yAxis: {
        type: 'value', minInterval: 1,
        axisLabel: { color: '#788db1', fontSize: 11 },
        splitLine: { lineStyle: { color: '#edf2fc' } },
      },
      series: [{
        type: 'bar', name: '关联毕业要求数', barMaxWidth: 24,
        data: rows.map((r, i) => ({
          value: r.count,
          itemStyle: { color: barColors[i % barColors.length], borderRadius: [6, 6, 0, 0] },
          label: { show: true, position: 'top', color: '#425982', fontSize: 11, fontWeight: 600 },
        })),
      }],
    })
  }

  function planGoals(plan, summary) {
    const evalData = root.DecisionReportModel.evaluateGoalDimensions(plan, summary)
    const rows = plan.goals.map((goal, index) => ({
      name: `目标${index + 1}`, goal, count: evalData.supportCounts[index] || 0,
    }))
    const weakest = [...rows].sort((a, b) => a.count - b.count).slice(0, 2)
    const strongest = [...rows].sort((a, b) => b.count - a.count)[0]
    const zeroCount = rows.filter(r => r.count === 0).length
    const topDims = [...evalData.dimensions].sort((a, b) => b.score - a.score).slice(0, 2).map(d => d.name).join('、')
    const lowDim = [...evalData.dimensions].sort((a, b) => a.score - b.score)[0]

    const dimBars = `<ul class="dc-dim-list">${evalData.dimensions.map(d => `<li>
      <span class="dc-dim-name">${escape(d.name)}</span>
      <span class="dc-dim-track"><i style="width:${Math.min(100, d.score * 10)}%;background:${d.color}"></i></span>
      <strong class="dc-dim-score">${d.score}/10</strong>
    </li>`).join('')}</ul>`

    const rationalityText = strongOrBalancedText(rows, strongest)
    const balanceText = rows.length
      ? `支撑分布区间为 ${evalData.minSupport}～${evalData.maxSupport} 条（均值 ${evalData.avgSupport} 条），${zeroCount ? `存在 ${zeroCount} 项零支撑目标，` : '全部培养目标均获得毕业要求映射，'}${evalData.maxSupport - evalData.minSupport >= 4 ? '但高支撑与低支撑目标之间跨度偏大。' : '整体覆盖较为均衡。'}`
      : '尚未录入培养目标与毕业要求映射。'
    const riskText = weakest.length
      ? `${weakest.map(r => `${r.name}（${r.count}条）`).join('、')}关联毕业要求较少，在开展 OBE 持续改进核验时易出现支撑证据偏薄，建议补充对应的核心毕业要求关联。`
      : '建议补充培养目标与毕业要求映射以支持达成评价。'

    return centeredPanel('培养目标智能评析', `
      <div class="dc-goal-eval-grid">
        <div class="dc-goal-radar-col">
          <div class="dc-goal-radar-plot">${goalRadarChart(evalData.dimensions)}</div>
          <div class="dc-goal-avg-score"><strong>${evalData.average}<small>/10</small></strong><span>综合得分均值</span></div>
        </div>
        <div class="dc-goal-side-col">
          <article class="dc-white-card dc-mode-card">
            <h4>${sparkle}培养模式定性</h4>
            <p class="dc-mode-pill">${escape(evalData.positioning)}</p>
          </article>
          <article class="dc-white-card dc-dim-card">
            <header class="dc-card-head">
              <h4>维度评分详情</h4>
              <button type="button" class="dc-rubric-btn" data-dc-action="rubric">评分标准</button>
            </header>
            ${dimBars}
          </article>
        </div>
      </div>
      ${aiBanner(`
        <p>岗位导向明确，${escape(topDims)}表现突出，培养目标覆盖智能建造施工、BIM 深化设计、智慧工地运维及职业素养，具备鲜明的产教融合与前沿特色。</p>
        <p>建议重点围绕“${escape(lowDim.name)}”持续优化，进一步精炼目标层级与可测行为动词，确保每项目标均有清晰的毕业要求与课程产出证据对应。</p>
      `)}
      <div class="dc-goal-support-grid">
        <article class="dc-white-card dc-support-bar-card">
          <h4>支撑强度对比</h4>
          <p class="dc-card-sub">各培养目标所关联的毕业要求数量原始分布，反映各目标在体系中的覆盖密度。</p>
          <div class="dc-support-bar-plot">${goalSupportBarChart(rows)}</div>
        </article>
        <article class="dc-white-card dc-goal-side-ai">
          ${aiPill()}
          <div class="dc-ai-tri-cards">
            <div class="dc-ai-tri-item is-blue"><h5>● 合理性</h5><p>${escape(rationalityText)}</p></div>
            <div class="dc-ai-tri-item is-green"><h5>● 均衡性</h5><p>${escape(balanceText)}</p></div>
            <div class="dc-ai-tri-item is-orange"><h5>● 风险性</h5><p>${escape(riskText)}</p></div>
          </div>
        </article>
      </div>
      ${aiBanner(`<p>建议结合“工程基础、智能建造施工、数字孪生/BIM深化、智慧运维与职业素养”能力域，对 ${escape(weakest.map(w => w.name).join('、') || '薄弱目标')} 补充至少 3 条核心毕业要求映射，并明确课程层面的高/中/低支撑梯度。</p>`)}
      <details class="dc-chart-details"><summary>查看培养目标明细</summary>${table(['培养目标', '目标说明', '支撑毕业要求数'], rows.map(row => [row.name, escape(row.goal), row.count]))}</details>
    `, 'plan-goals')
  }

  function strongOrBalancedText(rows, strongest) {
    if (!rows.length) return '暂未建立培养目标与毕业要求的支撑矩阵。'
    return `${strongest ? `${strongest.name}获得 ${strongest.count} 条毕业要求支撑，` : ''}整体映射覆盖素质、知识与智能建造核心工程能力，主干支撑逻辑清晰，符合应用型本科人才培养规律。`
  }

  function planRequirements(plan, summary, matrix) {
    const reqCounts = plan.goalMatrix.map(row => ({ code: row.code, count: (row.goals || []).length }))
    const topReq = [...reqCounts].sort((a, b) => b.count - a.count)[0]
    const singleBind = reqCounts.filter(r => r.count <= 2)
    const goalSupports = plan.goals.map((_, i) => ({
      name: `目标${i + 1}`,
      count: plan.goalMatrix.filter(r => r.goals?.includes(i + 1)).length,
    }))
    const weakGoals = [...goalSupports].sort((a, b) => a.count - b.count).slice(0, 2)

    const topRows = topLevelDistribution(plan, summary)
    const hTotal = topRows.reduce((s, r) => s + r.H, 0)
    const mTotal = topRows.reduce((s, r) => s + r.M, 0)
    const lTotal = topRows.reduce((s, r) => s + r.L, 0)
    const allTotal = Math.max(1, hTotal + mTotal + lTotal)
    const share = n => `${Math.round((n / allTotal) * 100)}%`

    const noH = topRows.filter(r => r.H === 0).map(r => r.name)
    const lowestRow = [...topRows].sort((a, b) => a.total - b.total)[0]
    const highestRow = [...topRows].sort((a, b) => b.total - a.total)[0]
    const warnings = [
      lowestRow
        ? `从已配置的课程-毕业要求关系看，${lowestRow.name} 关联课程相对最少（共 ${lowestRow.total} 门，H:${lowestRow.H} / M:${lowestRow.M} / L:${lowestRow.L}），建议在核心课程与实践环节中适当加强映射。`
        : '当前尚未配置课程与毕业要求支撑关系，请通过课程诊断导入支撑矩阵。',
      noH.length
        ? `${noH.join('、')} 目前缺少高强度（H）课程支撑，不利于形成“核心课强支撑”的主干能力链条，建议在专业核心必修或综合实践中补足高强度支撑。`
        : `全部毕业要求均已配置高强度（H）支撑课程，其中 ${highestRow?.name || 'R7'} 承载最多（共 ${highestRow?.total || 0} 门），需关注核心课程评价权重分配均衡。`,
      `当前支撑关系中 H/M/L 占比分别为 ${share(hTotal)} / ${share(mTotal)} / ${share(lTotal)}，建议持续核对各二级分解指标点的课程覆盖情况，确保达成度评价有充分的直接证据。`,
    ]

    return centeredPanel('毕业要求智能评析', `
      <h4 class="dc-sub-heading">毕业要求对目标的支撑</h4>
      <div class="dc-req-sankey-grid">
        <article class="dc-white-card">
          <h4>毕业要求 → 培养目标 支撑流向图</h4>
          <div class="dc-sankey-plot">${requirementFlow(plan)}</div>
        </article>
        <article class="dc-white-card dc-chart-guide-card">
          <h4>图表说明</h4>
          <ul class="dc-guide-list">
            <li>图中每条流带代表一条毕业要求对某一培养目标的支撑关系。</li>
            <li>鼠标悬停可以查看支撑详情，支撑强度表示支持的个数。</li>
            <li>桑基图左侧为毕业要求（以 R1/R2… 表示），右侧为培养目标；连线表示“毕业要求→培养目标”的支撑关系，连线粗细代表该关系在矩阵中的支撑计数。</li>
          </ul>
        </article>
      </div>
      ${aiBanner(`
        <div class="dc-insight-cards">
          <article class="dc-insight-item">
            <span class="dc-num-badge is-blue">01</span>
            <p>从培养目标-毕业要求矩阵看，${topReq ? `${topReq.code} 同时支撑 ${topReq.count} 个培养目标，是当前最集中、最“通用”的能力支撑点。` : '各项毕业要求与培养目标均已建立基础映射。'}</p>
          </article>
          <article class="dc-insight-item">
            <span class="dc-num-badge is-green">02</span>
            <p>${singleBind.length ? `${singleBind.map(r => r.code).join('、')} 支撑目标数量偏少，呈现“窄范围绑定”特征，跨目标的通用能力支撑可进一步增强。` : '各毕业要求普遍支撑 3 个及以上培养目标，跨目标的通用能力联动性较好。'}</p>
          </article>
          <article class="dc-insight-item">
            <span class="dc-num-badge is-purple">03</span>
            <p>培养目标层面，${weakGoals.map(g => `${g.name}（${g.count}项）`).join('与')} 相对薄弱，建议在修订方案时优先核对并补充对应毕业要求的关联关系。</p>
          </article>
        </div>
      `, '关键洞察')}

      <h4 class="dc-sub-heading">课程对毕业要求支撑强度分布</h4>
      <div class="dc-req-dist-grid">
        <article class="dc-white-card">
          <h4>毕业要求 - 支撑课程数量及强度分布</h4>
          <div class="dc-support-dist-plot">${supportChart(plan, summary)}</div>
        </article>
        <div class="dc-hml-cards">
          <article class="dc-hml-card is-h"><span>高强度支撑 (H)</span><strong>${hTotal}</strong><p>占全部关系的 ${share(hTotal)}</p></article>
          <article class="dc-hml-card is-m"><span>中强度支撑 (M)</span><strong>${mTotal}</strong><p>占全部关系的 ${share(mTotal)}</p></article>
          <article class="dc-hml-card is-l"><span>低强度支撑 (L)</span><strong>${lTotal}</strong><p>占全部关系的 ${share(lTotal)}</p></article>
        </div>
      </div>
      ${aiBanner(`
        <div class="dc-warning-cards">
          ${warnings.map(text => `<article class="dc-warning-card"><p>${escape(text)}</p></article>`).join('')}
        </div>
      `, '支撑预警')}
      <details class="dc-chart-details"><summary>查看毕业要求和支撑矩阵</summary>
      ${table(['编号', '毕业要求', '分解指标'], plan.requirements.map(row => [escape(row.code), escape(row.text), row.children?.length || 0]))}${matrix}</details>
    `, 'plan-requirements')
  }

  function planCourses(plan, summary) {
    const cs = root.DecisionReportModel.evaluateCourseSystem(plan, summary)
    const totalCredits = Math.max(0.01, summary.credits)
    const typeRows = summary.types.map((row, idx) => {
      const credits = Math.round(row.credits * 100) / 100
      const sharePct = Math.round((credits / totalCredits) * 10000) / 100
      return {
        name: row.name,
        credits,
        sharePct,
        width: Math.max(4, Math.min(100, sharePct)),
        color: categoryPalette[idx % categoryPalette.length],
      }
    })
    return centeredPanel('课程体系智能评析', `
      <div class="dc-course-sys-grid">
        <article class="dc-white-card dc-credit-bars-card">
          <h4>学分结构分布</h4>
          <ul class="dc-credit-struct-list">
            ${typeRows.map(r => `<li>
              <span class="dc-cs-name">${escape(r.name)}</span>
              <span class="dc-cs-track"><i style="width:${r.width}%;background:${r.color}"></i></span>
              <span class="dc-cs-val">${r.credits} 学分 / ${r.sharePct.toFixed(2)}%</span>
            </li>`).join('')}
          </ul>
        </article>
        <article class="dc-white-card dc-fivedim-card">
          <h4>五维评分总览</h4>
          <div class="dc-fivedim-head"><span>综合平均分</span><strong>${cs.fiveDimAvg}</strong></div>
          <ul class="dc-fivedim-list">
            ${cs.fiveDims.map((d, i) => `<li>
              <span>${escape(d.name)}</span>
              <span class="dc-cs-track"><i style="width:${d.score}%;background:${categoryPalette[i % categoryPalette.length]}"></i></span>
              <strong>${d.score}</strong>
            </li>`).join('')}
          </ul>
        </article>
        <article class="dc-white-card dc-key-kpi-card">
          <h4>关键指标速览</h4>
          <div class="dc-key-kpi-grid">
            <div class="dc-key-kpi is-blue"><strong>${cs.theory}:${cs.practical}</strong><span>理论:实践 比例</span></div>
            <div class="dc-key-kpi is-green"><strong>${str(cs.avgCoursesPerTerm)}</strong><span>学期平均开设课程数（门）</span></div>
            <div class="dc-key-kpi is-orange"><strong>${summary.support.size ? pct(cs.topCoverage) : '—'}</strong><span>毕业要求覆盖率</span></div>
            <div class="dc-key-kpi is-purple"><strong>${summary.terms.length ? summary.averageCredit : '—'}</strong><span>学期平均学分（含实践）</span></div>
          </div>
        </article>
      </div>
    `, 'plan-courses')
  }

  function courseHeatmapTable(plan, summary) {
    const columns = plan.requirements.map(r => ({ code: r.code, label: r.text }))
    const supported = plan.courses.filter(c => summary.support.has(c.id))
    if (!supported.length) return empty('暂无已录入的课程支撑关系，请点击“导入支撑矩阵”上传。')
    const grouped = new Map()
    for (const course of supported) {
      const type = course.type || '未分类'
      if (!grouped.has(type)) grouped.set(type, [])
      grouped.get(type).push(course)
    }
    const groups = [...grouped.entries()]
    const bodyRows = groups.map(([type, courses], groupIndex) =>
      courses.map((course, idx) => `<tr class="${idx === courses.length - 1 && groupIndex < groups.length - 1 ? 'dc-heatmap-divider' : ''}">
        ${idx === 0 ? `<th scope="rowgroup" rowspan="${courses.length}" class="dc-heatmap-group">${escape(type)}</th>` : ''}
        <td class="dc-heatmap-course" title="${escape(course.title)}">${escape(course.title)}</td>
        ${columns.map(col => {
          const val = summary.support.get(course.id)?.get(col.code)
          return val
            ? `<td class="dc-heatmap-cell is-${val}" title="${escape(course.title)} → ${escape(col.code)} (${val})">${val}</td>`
            : '<td class="dc-heatmap-cell is-empty"></td>'
        }).join('')}
      </tr>`).join('')
    ).join('')
    return `<div class="dc-heatmap-wrap">
      <div class="dc-table-scroll dc-heatmap-scroll">
        <table class="dc-heatmap-table">
          <thead><tr><th>课程类别</th><th>课程名称</th>${columns.map(c => `<th title="${escape(c.label)}">${escape(c.code)}</th>`).join('')}</tr></thead>
          <tbody>${bodyRows}</tbody>
        </table>
      </div>
      <aside class="dc-heatmap-scale" aria-label="支撑强度图例">
        <span>高</span><small>3.0</small><i class="dc-heatmap-colorbar" aria-hidden="true"></i><small>0.0</small><span>低</span>
      </aside>
    </div>`
  }

  function courseCategoryComboChart(rows) {
    if (!rows.length) return empty('暂无课程分类统计')
    return chart('课程类别分布', {
      grid: { left: 46, right: 48, top: 44, bottom: 42 },
      legend: { bottom: 4, textStyle: { color: '#52698f', fontSize: 12 } },
      tooltip: { trigger: 'axis', renderMode: 'richText' },
      xAxis: { type: 'category', data: rows.map(r => r.name), axisLabel: { color: '#566d96', fontSize: 12 }, axisLine: { lineStyle: { color: '#dce6f8' } }, axisTick: { show: false } },
      yAxis: [
        { type: 'value', name: '课程门数', nameTextStyle: { color: '#6b80a6' }, axisLabel: { color: '#6b80a6' }, splitLine: { lineStyle: { type: 'dashed', color: '#e3ebf9' } } },
        { type: 'value', name: '学分总数', nameTextStyle: { color: '#6b80a6' }, axisLabel: { color: '#6b80a6' }, splitLine: { show: false } },
      ],
      series: [
        {
          name: '课程门数', type: 'bar', barMaxWidth: 28,
          data: rows.map((r, i) => ({ value: r.courses, itemStyle: { color: categoryPalette[i % categoryPalette.length], borderRadius: [4, 4, 0, 0] } })),
        },
        {
          name: '学分总数', type: 'line', yAxisIndex: 1, smooth: true, symbolSize: 7,
          lineStyle: { color: '#8d63f0', width: 2.5 }, itemStyle: { color: '#8d63f0' },
          data: rows.map(r => Math.round(r.credits * 100) / 100),
        },
      ],
    })
  }

  function creditDonutChart(rows) {
    const sum = rows.reduce((t, r) => t + r.credits, 0)
    if (!sum) return empty('暂无学分记录')
    return chart('学分结构饼图', {
      tooltip: { trigger: 'item', formatter: '{b}: {c}学分 ({d}%)', renderMode: 'richText' },
      legend: { bottom: 2, icon: 'circle', itemWidth: 8, itemHeight: 8, textStyle: { color: '#52698f', fontSize: 11 } },
      series: [{
        type: 'pie', radius: ['50%', '74%'], center: ['50%', '43%'],
        padAngle: 2, itemStyle: { borderRadius: 5, borderColor: '#fff', borderWidth: 2 },
        label: { show: true, position: 'inside', formatter: p => p.percent >= 5 ? `${p.percent}%` : '', color: '#fff', fontSize: 11, fontWeight: 600 },
        labelLine: { show: false },
        data: rows.map((r, i) => ({
          name: r.name, value: Math.round(r.credits * 100) / 100,
          itemStyle: { color: categoryPalette[i % categoryPalette.length] },
        })),
      }],
    })
  }

  function creditCompareBarChart(rows) {
    if (!rows.length) return empty('暂无学分记录')
    return chart('各类型课程学分对比', {
      grid: { left: 96, right: 64, top: 12, bottom: 28 },
      tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' }, renderMode: 'richText' },
      xAxis: { type: 'value', axisLabel: { color: '#6b80a6', fontSize: 11 }, splitLine: { lineStyle: { type: 'dashed', color: '#e3ebf9' } } },
      yAxis: { type: 'category', inverse: true, data: rows.map(r => r.name), axisLine: { show: false }, axisTick: { show: false }, axisLabel: { color: '#455c87', fontSize: 12 } },
      series: [{
        type: 'bar', barMaxWidth: 20,
        data: rows.map((r, i) => ({
          value: Math.round(r.credits * 100) / 100,
          itemStyle: { color: categoryPalette[i % categoryPalette.length], borderRadius: [0, 6, 6, 0] },
          label: { show: true, position: 'right', formatter: '{c} 学分', color: '#425982', fontSize: 12 },
        })),
      }],
    })
  }

  function workloadLineChart(terms) {
    if (!terms.length) return empty('暂无学期学分数据')
    const maxVal = Math.max(28, ...terms.map(t => Math.ceil(t.credits + 4)))
    return chart('学期学分负荷均衡分析', {
      grid: { left: 46, right: 24, top: 32, bottom: 40 },
      legend: { bottom: 2, textStyle: { color: '#52698f', fontSize: 12 } },
      tooltip: { trigger: 'axis', renderMode: 'richText' },
      xAxis: { type: 'category', data: terms.map(t => t.name), axisLabel: { color: '#566d96', fontSize: 12 }, axisLine: { lineStyle: { color: '#dce6f8' } }, axisTick: { show: false } },
      yAxis: { type: 'value', name: '学分', max: maxVal, nameTextStyle: { color: '#6b80a6' }, axisLabel: { color: '#6b80a6' }, splitLine: { lineStyle: { type: 'dashed', color: '#e3ebf9' } } },
      series: [{
        name: '学期学分', type: 'line', smooth: true, symbolSize: 7,
        lineStyle: { color: '#4d7cf8', width: 2.5 }, itemStyle: { color: '#4d7cf8' },
        areaStyle: { color: 'rgba(77, 124, 248, 0.12)' },
        markLine: {
          silent: true, symbol: 'none',
          lineStyle: { color: '#ee5c63', type: 'dashed', width: 1.5 },
          label: { formatter: '建议上限 (25学分)', color: '#d44249', position: 'insideEndTop' },
          data: [{ yAxis: 25 }],
        },
        data: terms.map(t => Math.round(t.credits * 100) / 100),
      }],
    })
  }

  function progressionStackChart(yearProgression, typeNames) {
    if (!yearProgression.length) return empty('暂无学年开课分布')
    return chart('课程进阶层次分布', {
      grid: { left: 42, right: 20, top: 44, bottom: 28 },
      legend: { top: 4, icon: 'roundRect', itemWidth: 10, itemHeight: 10, textStyle: { color: '#52698f', fontSize: 12 } },
      tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' }, renderMode: 'richText' },
      xAxis: { type: 'category', data: yearProgression.map(y => y.name), axisLabel: { color: '#566d96', fontSize: 12 }, axisLine: { lineStyle: { color: '#dce6f8' } }, axisTick: { show: false } },
      yAxis: { type: 'value', minInterval: 1, axisLabel: { color: '#6b80a6' }, splitLine: { lineStyle: { type: 'dashed', color: '#e3ebf9' } } },
      series: typeNames.map((type, idx) => ({
        name: type, type: 'bar', stack: 'year', barMaxWidth: 38,
        itemStyle: { color: categoryPalette[idx % categoryPalette.length] },
        data: yearProgression.map(y => y.byType[type] || 0),
      })),
    })
  }

  const courseSections = [
    ['course-summary', '课程数据总览'],
    ['course-heatmap', '课程支撑热力图'],
    ['course-support', '毕业要求支撑度分布'],
    ['course-category', '课程类型及学分分布'],
    ['course-workload', '学期学分负荷均衡分析'],
    ['course-progression', '课程进阶层次分布'],
  ]

  const planSections = [
    ['plan-score', '综合评分'],
    ['plan-summary', '数据概览'],
    ['plan-goals', '培养目标智能评析'],
    ['plan-requirements', '毕业要求智能评析'],
    ['plan-courses', '课程体系智能评析'],
  ]

  function courseReport(plan, summary) {
    const cs = root.DecisionReportModel.evaluateCourseSystem(plan, summary)
    const courseTypes = summary.types.map(row => ({ ...row, credits: Math.round(row.credits * 100) / 100 }))
    const topRows = topLevelDistribution(plan, summary)
    const overLimit = summary.terms.filter(t => t.credits > 25)
    const lowTerms = summary.terms.filter(t => t.credits < 10)
    const termTiles = summary.terms.map((t, i) => `<article class="dc-term-tile is-tone-${i % 4}">
      <span>${escape(t.name)}</span><strong>${Math.round(t.credits * 10) / 10}</strong><small>学分</small>
    </article>`).join('')
    const progSummary = cs.yearProgression.map(y => `${y.name}（${y.total}门）`).join('、')

    return [
      `<section class="dc-course-data-overview" data-dc-section="course-summary">
        <h3>课程数据总览</h3>
        <div class="dc-course-kpis">
          ${scoreCard('综合评分', cs.courseScore, '本评分由 AI 生成，仅供参考，不作正式评价。', cs.courseScore < 55 ? 'red' : 'auto', cs.courseTier)}
          ${metrics([
            ['课程总数', summary.courseCount, '门'],
            ['毕业总学分', summary.credits, '分', `平均每学期 ${summary.averageCredit} 学分`],
            ['开课学期', summary.terms.length, '个', cs.workloadPattern],
            ['课程分类', summary.types.length, '类', courseTypes.map(row => row.name).join(' / ')],
          ])}
        </div>
      </section>`,
      panel('分层级结构化课程支撑热力图', `
        <div class="dc-panel-toolbar"><span>按课程类别分组展示 H（高）/ M（中）/ L（低）支撑强度</span>${button('导入支撑矩阵', 'upload', 'support')}</div>
        ${courseHeatmapTable(plan, summary)}
      `, courseSections[1][0]),
      panel('毕业要求支撑度分析', `
        <div class="dc-split">
          <article class="dc-white-card"><h4>毕业要求课程支撑强度雷达图</h4><div class="dc-radar-echart">${supportRadarChart(plan, summary)}</div></article>
          <article class="dc-white-card"><h4>各毕业要求支撑课程数量对比</h4><div class="dc-support-dist-plot">${supportChart(plan, summary)}</div></article>
        </div>
        ${aiBanner(`<p>毕业要求主干指标覆盖率达 ${summary.support.size ? pct(cs.topCoverage) : '—'}，各要求均具备不同梯度的 H/M/L 支撑课程；建议进一步完善二级分解指标点的课程细粒度映射，确保“基础课—核心课—综合实践/毕业设计”分层支撑链条闭环。</p>`)}
        ${summary.support.size ? `<details class="dc-chart-details"><summary>查看支撑课程统计</summary>${table(['毕业要求', '高 H', '中 M', '低 L', '课程数'], topRows.map(row => [row.name, row.H, row.M, row.L, row.total]))}</details>` : ''}
      `, courseSections[2][0]),
      panel(courseSections[3][1], `
        <article class="dc-white-card"><h4>课程类别分布</h4><div class="dc-combo-plot">${courseCategoryComboChart(courseTypes)}</div></article>
        <div class="dc-split dc-mt-12">
          <article class="dc-white-card"><h4>学分结构饼图</h4><div class="dc-pie-plot">${creditDonutChart(courseTypes)}</div></article>
          <article class="dc-white-card"><h4>各类型课程学分对比</h4><div class="dc-pie-plot">${creditCompareBarChart(courseTypes)}</div></article>
        </div>
      `, courseSections[3][0]),
      panel(courseSections[4][1], `
        <div class="dc-term-tiles">${termTiles}</div>
        <article class="dc-white-card dc-mt-12"><div class="dc-line-plot">${workloadLineChart(summary.terms)}</div></article>
        ${aiBanner(`
          <p>各学期学分分布区间为 ${cs.minTermCredit}～${cs.maxTermCredit} 学分，跨学期开设课程已按等额分摊计入各学期负荷；建议将单学期学分稳定控制在 18～25 学分的合理区间。</p>
          <div class="dc-status-pills">
            <span class="dc-pill is-blue">${escape(cs.workloadPattern)}</span>
            <span class="dc-pill is-green">均值为 ${summary.averageCredit} 学分/学期</span>
          </div>
          ${overLimit.length ? `<p class="dc-alert-strip">${overLimit.map(t => `${t.name}（${Math.round(t.credits * 10) / 10}学分）`).join('、')}超出 25 学分建议上限，${lowTerms.length ? `而 ${lowTerms.map(t => t.name).join('、')}负荷偏轻，` : ''}建议适当微调开课学期分布。</p>` : ''}
        `)}
      `, courseSections[4][0]),
      panel(courseSections[5][1], `
        <article class="dc-white-card"><h4>课程进阶层次分布</h4><div class="dc-combo-plot">${progressionStackChart(cs.yearProgression, courseTypes.map(r => r.name))}</div></article>
        ${aiBanner(`<p>按课程首次开课学年统计：${escape(progSummary)}。大一至大二侧重公共基础与专业基础，大三聚焦智能建造核心课程与拓展选修，大四衔接集中实践与毕业环节，整体符合“基础—核心—综合实践”的进阶规律。</p>`)}
        <details class="dc-chart-details"><summary>查看学年开课明细</summary>${table(['学年', '课程数', '学分'], summary.years.map(row => [row.name, row.courses, Math.round(row.credits * 100) / 100]))}</details>
      `, courseSections[5][0]),
    ].join('')
  }

  function planReport(plan, summary, options = {}) {
    const evalLayers = root.DecisionReportModel.evaluatePlanLayers(plan, summary, options.curriculum, options.hasAttainment)
    const matrix = table(['毕业要求', '支撑的培养目标'], plan.goalMatrix.map(row =>
      [escape(row.code), escape((row.goals || []).map(goal => `目标 ${goal}`).join('、'))]))
    return [
      `<section class="dc-plan-score-layout" data-dc-section="plan-score" aria-label="方案综合评分">
        ${scoreCard('方案综合评分', evalLayers.score, '本评分由 AI 生成，仅供参考，不作正式评价。', 'auto', evalLayers.tier)}
        ${layersChart(evalLayers.layers)}
      </section>`,
      planOverviewCards(plan, summary),
      planGoals(plan, summary),
      planRequirements(plan, summary, matrix),
      planCourses(plan, summary),
    ].join('')
  }

  root.DecisionReportViews = { escape, str, pct, metric, metrics, empty, panel, button, options, table, bars, trend, relationsChart, intersectionChart, courseReport, planReport, courseSections, planSections }
})(globalThis)
