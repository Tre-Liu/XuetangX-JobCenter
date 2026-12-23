(() => {
  if (customElements.get('decision-attainment')) return

  const escape = value => String(value ?? '').replace(/[&<>"]/g, character => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;',
  })[character])

  const evaluationKey = 'major-construction.decision-attainment.v1'
  function loadEvaluations() {
    try {
      const saved = JSON.parse(localStorage.getItem(evaluationKey) || '{}')
      return Object.entries(saved).filter(([, rows]) => Array.isArray(rows))
    } catch {
      return []
    }
  }

  const DEFAULT_COURSES = [
    {
      code: 'B261301',
      name: '建筑力学',
      targets: 3,
      hasEval: true,
      hasScore: true,
      scoreComplete: true,
      attainment: 82.4,
      affected: ['R3.1', 'R3.2', 'R6.1'],
      roleAbility: '结构健康监测工程师 · 力学建模与受力分析',
      goal: '目标2',
    },
    {
      code: 'B261302',
      name: '建筑制图与CAD',
      targets: 3,
      hasEval: true,
      hasScore: true,
      scoreComplete: true,
      attainment: 84.0,
      affected: ['R3.1', 'R6.2'],
      roleAbility: 'BIM深化设计工程师 · 施工图识读与三维建模',
      goal: '目标2',
    },
    {
      code: 'B261305',
      name: '建筑结构',
      targets: 3,
      hasEval: true,
      hasScore: true,
      scoreComplete: true,
      attainment: 79.6,
      affected: ['R3.2', 'R4.1', 'R7.1'],
      roleAbility: '装配式建筑深化设计师 · 结构体系受力验算',
      goal: '目标3',
    },
    {
      code: 'B261306',
      name: '建筑信息模型基础',
      targets: 3,
      hasEval: true,
      hasScore: true,
      scoreComplete: true,
      attainment: 86.2,
      affected: ['R4.1', 'R6.2', 'R7.1'],
      roleAbility: 'BIM深化设计工程师 · BIM协同建模与碰撞检查',
      goal: '目标3',
    },
    {
      code: 'B261307',
      name: '智能测量技术',
      targets: 3,
      hasEval: true,
      hasScore: true,
      scoreComplete: true,
      attainment: 81.5,
      affected: ['R6.1', 'R8.2'],
      roleAbility: '三维激光扫描建模师 · 智能测量与点云采集',
      goal: '目标3',
    },
    {
      code: 'B261309',
      name: '建筑抗震',
      targets: 4,
      hasEval: true,
      hasScore: true,
      scoreComplete: true,
      attainment: 75.8,
      affected: ['R2.2', 'R3.3', 'R4.2'],
      roleAbility: '结构健康监测工程师 · 抗震规范与结构安全评估',
      goal: '目标2',
    },
    {
      code: 'B261311',
      name: '智能建造施工技术',
      targets: 4,
      hasEval: true,
      hasScore: true,
      scoreComplete: true,
      attainment: 83.4,
      affected: ['R4.2', 'R7.2', 'R8.1'],
      roleAbility: '智能建造施工技术员 · 装配式施工与智能装备联调',
      goal: '目标3',
    },
    {
      code: 'B261312',
      name: '建筑工程质量与安全管理',
      targets: 4,
      hasEval: true,
      hasScore: true,
      scoreComplete: true,
      attainment: 73.6,
      affected: ['R1.1', 'R2.1', 'R5.1', 'R8.1', 'R8.2'],
      roleAbility: '智慧工地管理工程师 · 质量安全巡检与风险预警',
      goal: '目标1 / 目标4',
    },
  ]

  const DEFAULT_REQ_PROFILES = {
    R1: {
      title: '思想品德与职业伦理',
      value: 76.2,
      goal: '目标1（人文素养与社会责任）',
      roleAbility: '智慧工地管理工程师 · 合规作业与职业责任',
      evidence: '课程与毕业要求支撑矩阵（R1 强/中强度映射）',
      suggestion: '课程内容调整：在工程管理与施工实训中增设安全伦理案例复盘。',
      subs: [
        { code: 'R1.1', text: '践行社会主义核心价值观与工程职业道德规范', value: 73.6, courses: ['B261312'] },
        { code: 'R1.2', text: '理解智能建造社会责任与工程安全底线要求', value: 78.8, courses: ['B261311', 'B261312'] },
      ],
    },
    R2: {
      title: '工程法规与绿色安全素养',
      value: 74.7,
      goal: '目标1（社会责任） / 目标4（行业规范）',
      roleAbility: '智慧工地管理工程师 · 质量安全巡检与风险预警',
      evidence: '课程与毕业要求支撑矩阵（R2 中强度映射，需补强过程考核）',
      suggestion: '能力点补足：补充绿色施工碳排核算与抗震规范审查实操任务。',
      subs: [
        { code: 'R2.1', text: '掌握建筑工程质量、安全与环境相关法律法规', value: 73.6, courses: ['B261312'] },
        { code: 'R2.2', text: '能够在工程方案中综合评估安全韧性与绿色低碳影响', value: 75.8, courses: ['B261309'] },
      ],
    },
    R3: {
      title: '工程基础与智能建造专业知识',
      value: 80.5,
      goal: '目标2（工程基础与专业理论）',
      roleAbility: '结构健康监测工程师 · 力学建模与结构受力验算',
      evidence: '课程与毕业要求支撑矩阵（R3 强支撑映射，核心课程覆盖完整）',
      suggestion: '支撑关系优化：保持力学与制图衔接，强化结构抗震综合题比重。',
      subs: [
        { code: 'R3.1', text: '掌握建筑力学与工程制图基础理论及分析方法', value: 83.2, courses: ['B261301', 'B261302'] },
        { code: 'R3.2', text: '掌握建筑结构体系与构件受力验算方法', value: 81.0, courses: ['B261301', 'B261305'] },
        { code: 'R3.3', text: '掌握建筑抗震原理及结构安全评估基本方法', value: 75.8, courses: ['B261309'] },
      ],
    },
    R4: {
      title: '装配式建筑与智慧运维方向知识',
      value: 81.3,
      goal: '目标3（复杂工程实践与专业拓展）',
      roleAbility: '装配式建筑深化设计师 · BIM协同与运维数据理解',
      evidence: '课程与毕业要求支撑矩阵（R4 强支撑映射）',
      suggestion: '课程内容调整：引入装配式节点数字孪生案例提升综合应用度。',
      subs: [
        { code: 'R4.1', text: '掌握装配式构件深化与BIM协同设计核心知识', value: 82.9, courses: ['B261305', 'B261306'] },
        { code: 'R4.2', text: '掌握智能建造施工与结构抗震运维监测知识', value: 79.6, courses: ['B261309', 'B261311'] },
      ],
    },
    R5: {
      title: '沟通协作与终身发展',
      value: 76.4,
      goal: '目标4（团队协作与沟通管理） / 目标5（持续学习）',
      roleAbility: '智慧工地管理工程师 · 跨专业协同与项目文档交付',
      evidence: '课程与毕业要求支撑矩阵（R5 中强度映射）',
      suggestion: '支撑关系优化：增加跨专业BIM联合答辩并量化团队贡献评分项。',
      subs: [
        { code: 'R5.1', text: '具备多专业团队协作沟通与工程文档规范表达能力', value: 76.4, courses: ['B261312'] },
      ],
    },
    R6: {
      title: '复杂工程问题与数字工具应用',
      value: 83.8,
      goal: '目标2（工程分析） / 目标3（数字工具运用）',
      roleAbility: 'BIM深化设计工程师 · 建模仿真与点云数据处理',
      evidence: '课程与毕业要求支撑矩阵（R6 强支撑映射，达成表现稳定）',
      suggestion: '持续保持：固化三维激光扫描与BIM碰撞检查实训评分细则。',
      subs: [
        { code: 'R6.1', text: '能够运用力学模型与智能测量手段采集分析工程数据', value: 82.0, courses: ['B261301', 'B261307'] },
        { code: 'R6.2', text: '能够熟练应用CAD与BIM平台完成建模及协同校核', value: 85.1, courses: ['B261302', 'B261306'] },
      ],
    },
    R7: {
      title: '装配式深化设计与智能化施工',
      value: 83.1,
      goal: '目标3（智能建造核心实施能力）',
      roleAbility: '智能建造施工技术员 · 装配式施工与智能装备联调',
      evidence: '课程与毕业要求支撑矩阵（R7 强支撑映射）',
      suggestion: '课程内容调整：增设建筑机器人施工工艺适配实践任务。',
      subs: [
        { code: 'R7.1', text: '能够完成装配式结构深化与BIM模型施工图转换', value: 82.9, courses: ['B261305', 'B261306'] },
        { code: 'R7.2', text: '能够组织智能建造施工工艺实施与装备协同调试', value: 83.4, courses: ['B261311'] },
      ],
    },
    R8: {
      title: '智慧工地管理、智能检测与创新发展',
      value: 78.6,
      goal: '目标3（工程创新） / 目标4（现场治理）',
      roleAbility: '三维激光扫描建模师 / 智慧工地管理工程师',
      evidence: '课程与毕业要求支撑矩阵（R8 强/中强度映射）',
      suggestion: '能力点补足：强化质量安全异常预警闭环与检测报告规范撰写。',
      subs: [
        { code: 'R8.1', text: '能够借助智慧工地平台开展进度、质量与安全协同管控', value: 78.5, courses: ['B261311', 'B261312'] },
        { code: 'R8.2', text: '能够运用智能检测测量工具分析工程隐患并提出改进措施', value: 77.6, courses: ['B261307', 'B261312'] },
      ],
    },
  }

  const DEFAULT_ACTIONS = [
    {
      tag: '课程内容调整',
      title: '强化质量安全与规范审查案例',
      detail: '围绕达成度相对偏低的 R1、R2（73.6%–78.8%），在《建筑工程质量与安全管理》《建筑抗震》中补充风险预警闭环与规范审查实操考核。',
    },
    {
      tag: '能力点补足',
      title: '增设智能检测与机器人施工任务',
      detail: '对齐产业热门岗位需求，在《智能建造施工技术》《智能测量技术》中补足点云质量验收、装备联调及碳排核算能力点训练。',
    },
    {
      tag: '支撑关系优化',
      title: '核验并完善弱支撑指标点映射',
      detail: '对仅由 1 门核心课支撑的指标点（如 R2.2、R3.3、R5.1、R7.2），通过支撑矩阵核验补充过程性支撑课程与考核权重。',
    },
  ]

  const checksFor = plan => [
    { section: 'requirements', label: '毕业要求', count: plan.requirementCount, unit: '项', ready: plan.requirementCount > 0 },
    { section: 'courses', label: '课程体系', count: plan.courseCount, unit: '门', ready: plan.courseCount > 0 },
    { section: 'weights', label: '课程与毕业要求支撑权重', ready: plan.hasWeights !== false },
  ]

  const fmtScore = value => Number(value).toFixed(2)
  const scoreTone = (value, threshold = 70) => value >= 80 ? 'high' : value >= threshold ? 'mid' : 'low'
  const shortLabel = (text, max = 7) => {
    const clean = String(text || '').replace(/\s+/g, '')
    return clean.length > max ? `${clean.slice(0, max)}...` : clean
  }

  function polar(cx, cy, r, deg) {
    const rad = (deg * Math.PI) / 180
    return [cx + r * Math.cos(rad), cy + r * Math.sin(rad)]
  }

  function arcPath(cx, cy, r, startDeg, endDeg) {
    const [sx, sy] = polar(cx, cy, r, startDeg)
    const [ex, ey] = polar(cx, cy, r, endDeg)
    const sweep = endDeg - startDeg
    const largeArc = Math.abs(sweep) > 180 ? 1 : 0
    return `M ${sx.toFixed(2)} ${sy.toFixed(2)} A ${r} ${r} 0 ${largeArc} 1 ${ex.toFixed(2)} ${ey.toFixed(2)}`
  }

  function buildGaugeSvg(average, threshold) {
    const cx = 160
    const cy = 152
    const outerR = 122
    const startDeg = 150
    const spanDeg = 240
    const endDeg = startDeg + spanDeg
    const ratio = average === null ? 0 : Math.max(0, Math.min(1, average / 100))
    const activeEnd = startDeg + spanDeg * ratio
    const passed = average !== null && average >= threshold

    const tickCount = 48
    const ticks = []
    for (let i = 0; i <= tickCount; i += 1) {
      const deg = startDeg + (spanDeg * i) / tickCount
      const isMajor = i % 6 === 0
      const [x1, y1] = polar(cx, cy, outerR - (isMajor ? 22 : 20), deg)
      const [x2, y2] = polar(cx, cy, outerR - 14, deg)
      ticks.push(`<line x1="${x1.toFixed(2)}" y1="${y1.toFixed(2)}" x2="${x2.toFixed(2)}" y2="${y2.toFixed(2)}" stroke="${isMajor ? '#aebee4' : '#ccd7f0'}" stroke-width="${isMajor ? '1.3' : '1'}" stroke-linecap="round" />`)
    }

    const scoreText = average === null ? '—' : average.toFixed(2)
    const badgeLabel = average === null ? '待评价' : (passed ? '已达成' : '未达成')
    const badgeClass = average === null ? 'att-gauge-badge-muted' : (passed ? 'att-gauge-badge-pass' : 'att-gauge-badge-fail')

    return `
      <div class="att-gauge-stage">
        <svg class="att-gauge-svg" viewBox="0 0 320 228" role="img" aria-label="专业整体达成度 ${escape(scoreText)}，期望达成值 ${fmtScore(threshold)}">
          <defs>
            <linearGradient id="att-gauge-grad" x1="0%" y1="100%" x2="100%" y2="0%">
              <stop offset="0%" stop-color="#8b9ef9" />
              <stop offset="48%" stop-color="#5d76f5" />
              <stop offset="100%" stop-color="#4868f3" />
            </linearGradient>
          </defs>
          <path d="${arcPath(cx, cy, outerR, startDeg, endDeg)}" fill="none" stroke="#e9effd" stroke-width="14" stroke-linecap="round" />
          ${ratio > 0 ? `<path d="${arcPath(cx, cy, outerR, startDeg, activeEnd)}" fill="none" stroke="url(#att-gauge-grad)" stroke-width="14" stroke-linecap="round" />` : ''}
          <g class="att-gauge-ticks">${ticks.join('')}</g>
        </svg>
        <div class="att-gauge-center">
          <span class="att-gauge-label">专业整体达成度</span>
          <strong class="att-gauge-score">${escape(scoreText)}</strong>
          <span class="att-gauge-badge ${badgeClass}">${badgeLabel}</span>
        </div>
      </div>`
  }

  function buildRadarSvg(results, threshold) {
    if (!results.length) return '<p class="att-empty-radar">暂无达成度结果</p>'
    const cx = 300
    const cy = 186
    const maxR = 112
    const n = results.length
    const startDeg = -90

    const rings = [0.2, 0.4, 0.6, 0.8, 1].map(factor => {
      const r = maxR * factor
      return `<circle cx="${cx}" cy="${cy}" r="${r.toFixed(2)}" fill="none" stroke="#dfe7f5" stroke-width="1" />`
    }).join('')

    const spokes = results.map((_, idx) => {
      const deg = startDeg + (360 * idx) / n
      const [x, y] = polar(cx, cy, maxR, deg)
      return `<line x1="${cx}" y1="${cy}" x2="${x.toFixed(2)}" y2="${y.toFixed(2)}" stroke="#dfe7f5" stroke-width="1" />`
    }).join('')

    const points = results.map((row, idx) => {
      const deg = startDeg + (360 * idx) / n
      const ratio = Math.max(0.18, Math.min(1, Number(row.value) / 100))
      const [x, y] = polar(cx, cy, maxR * ratio, deg)
      return { row, deg, x, y, ratio }
    })

    const polygonPoints = points.map(p => `${p.x.toFixed(2)},${p.y.toFixed(2)}`).join(' ')

    const vertices = points.map(p => {
      const passed = p.row.value >= p.row.threshold
      const dotColor = passed ? '#3585f2' : '#e04f5f'
      return `<circle cx="${p.x.toFixed(2)}" cy="${p.y.toFixed(2)}" r="3.4" fill="${dotColor}" stroke="#ffffff" stroke-width="1.5"><title>${escape(p.row.code)} ${escape(p.row.text)}：${fmtScore(p.row.value)}</title></circle>`
    }).join('')

    const scorePills = points.map(p => {
      const passed = p.row.value >= p.row.threshold
      const pillW = 46
      const pillH = 20
      // Nudge pill slightly inward or outward along spoke to avoid edge crowding
      const pillRadius = maxR * p.ratio + (p.ratio > 0.78 ? -16 : 14)
      const [px, py] = polar(cx, cy, Math.max(30, pillRadius), p.deg)
      const rx = (px - pillW / 2).toFixed(2)
      const ry = (py - pillH / 2).toFixed(2)
      const stroke = passed ? '#ccebd9' : '#f5c7cd'
      const textFill = passed ? '#1f9d60' : '#cf3548'
      return `
        <g class="att-radar-pill">
          <title>${escape(p.row.code)} ${escape(p.row.text)}：${fmtScore(p.row.value)}（期望 ${fmtScore(threshold)}）</title>
          <rect x="${rx}" y="${ry}" width="${pillW}" height="${pillH}" rx="10" fill="#ffffff" stroke="${stroke}" stroke-width="1" />
          <text x="${px.toFixed(2)}" y="${(py + 4).toFixed(2)}" text-anchor="middle" fill="${textFill}" font-size="11" font-weight="700">${fmtScore(p.row.value)}</text>
        </g>`
    }).join('')

    const labels = points.map(p => {
      const rad = (p.deg * Math.PI) / 180
      const cos = Math.cos(rad)
      const sin = Math.sin(rad)
      const labelR = maxR + 24
      const [lx, ly] = polar(cx, cy, labelR, p.deg)
      let anchor = 'middle'
      if (cos > 0.25) anchor = 'start'
      else if (cos < -0.25) anchor = 'end'
      const yOffset = sin > 0.6 ? 12 : sin < -0.6 ? -2 : 4
      const display = shortLabel(p.row.text, n >= 7 ? 7 : 8)
      return `
        <text class="att-radar-axis-label" x="${lx.toFixed(2)}" y="${(ly + yOffset).toFixed(2)}" text-anchor="${anchor}" fill="#46556f" font-size="12">
          <title>${escape(p.row.code)} ${escape(p.row.text)}：${fmtScore(p.row.value)}</title>${escape(display)}
        </text>`
    }).join('')

    return `
      <svg class="att-radar-svg" viewBox="0 0 600 368" role="img" aria-label="毕业要求达成度雷达图">
        <defs>
          <linearGradient id="att-radar-fill" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#4c97f9" stop-opacity="0.38" />
            <stop offset="100%" stop-color="#7eb8ff" stop-opacity="0.16" />
          </linearGradient>
        </defs>
        <g>${rings}</g>
        <g>${spokes}</g>
        <polygon points="${polygonPoints}" fill="url(#att-radar-fill)" stroke="#3b8ef6" stroke-width="1.8" stroke-linejoin="round" />
        <g>${vertices}</g>
        <g>${scorePills}</g>
        <g>${labels}</g>
      </svg>`
  }

  function buildDefaultDataset(plan, activeThreshold = 70) {
    const reqList = Array.isArray(plan?.requirements) && plan.requirements.length
      ? plan.requirements
      : Object.keys(DEFAULT_REQ_PROFILES).map(code => ({
          code,
          text: DEFAULT_REQ_PROFILES[code].title,
          children: DEFAULT_REQ_PROFILES[code].subs.map(s => s.text),
        }))

    const rows = reqList.map((req, idx) => {
      const profile = DEFAULT_REQ_PROFILES[req.code] || DEFAULT_REQ_PROFILES[`R${(idx % 8) + 1}`]
      const rawChildren = Array.isArray(req.children) && req.children.length
        ? req.children
        : profile.subs.map(s => s.text)
      const subs = rawChildren.slice(0, 4).map((text, sIdx) => {
        const ref = profile.subs[sIdx] || profile.subs[sIdx % profile.subs.length]
        const courseCodes = ref?.courses?.length ? ref.courses : ['B261306', 'B261311']
        return {
          code: `${req.code}.${sIdx + 1}`,
          text: typeof text === 'string' ? text : String(text?.text || ref?.text || ''),
          threshold: activeThreshold,
          value: ref ? ref.value : profile.value,
          courses: courseCodes,
        }
      })
      const avgVal = subs.length
        ? Math.round((subs.reduce((sum, s) => sum + s.value, 0) / subs.length) * 100) / 100
        : profile.value
      return {
        code: req.code,
        text: req.text || profile.title,
        threshold: activeThreshold,
        value: avgVal,
        goal: profile.goal,
        roleAbility: profile.roleAbility,
        evidence: profile.evidence,
        suggestion: profile.suggestion,
        subs,
      }
    })

    const courses = DEFAULT_COURSES.map(c => ({ ...c, affected: [...c.affected] }))
    return { rows, courses, sourceNote: '基于课程考核达成度汇总测算 · 支持追溯支撑矩阵与课程条目核验' }
  }

  class DecisionAttainment extends HTMLElement {
    #plans = []
    #activeVersion = ''
    #checksOpen = false
    #evaluations = new Map(loadEvaluations())
    #error = ''
    #notice = ''
    #exportMenuOpen = false
    #coursesModalOpen = false
    #courseSearch = ''
    #courseReqFilter = '全部'
    #courseStatFilter = 'all'
    #expandedCodes = new Set()
    #expandAll = true
    #initializedExpanded = false
    #threshold = 70
    #editingThreshold = false

    #plan() {
      return this.#plans.find(plan => plan.version === this.#activeVersion)
    }

    #dataset(plan) {
      const defaults = buildDefaultDataset(plan, this.#threshold)
      const imported = this.#evaluations.get(plan?.version)
      if (!imported?.length) return defaults
      const byCode = new Map(imported.map(r => [r.code, r]))
      const rows = defaults.rows.map(row => {
        const hit = byCode.get(row.code)
        if (!hit) return row
        return { ...row, value: hit.value, threshold: hit.threshold }
      })
      return {
        rows,
        courses: defaults.courses,
        sourceNote: '已应用导入的毕业要求评价结果 · 支持追溯支撑矩阵与课程条目核验',
      }
    }

    #syncInitialExpansion(plan) {
      if (this.#initializedExpanded || !plan) return
      const data = this.#dataset(plan)
      if (data.rows.length) {
        this.#expandedCodes = new Set(data.rows.map(r => r.code))
        this.#expandAll = true
        this.#initializedExpanded = true
      }
    }

    #saveThreshold() {
      const input = this.querySelector('[data-attainment-threshold-input]')
      if (!input) {
        this.#editingThreshold = false
        this.#render()
        return
      }
      const next = Number(input.value)
      if (Number.isFinite(next)) {
        this.#threshold = Math.round(Math.min(98, Math.max(40, next)) * 100) / 100
      }
      this.#editingThreshold = false
      this.#render('[data-attainment-edit-threshold]')
    }

    #importResults = async input => {
      const plan = this.#plan()
      if (!plan || !input.files.length) return
      this.#error = ''
      this.#notice = ''
      try {
        const workbook = globalThis.XLSX.read(await input.files[0].arrayBuffer(), { type: 'array' })
        const rows = globalThis.XLSX.utils.sheet_to_json(workbook.Sheets[workbook.SheetNames[0]], { raw: false, defval: '' })
        const valid = new Set(plan.requirementCodes)
        const number = cell => String(cell ?? '').trim() ? Number(cell) : NaN
        const results = rows.map(row => ({
          code: String(row['毕业要求'] || '').trim(), value: number(row['达成值']), threshold: number(row['评价阈值']),
        }))
        const validPercentage = score => Number.isFinite(score) && score >= 0 && score <= 100
        if (!results.length || new Set(results.map(row => row.code)).size !== results.length ||
          results.some(row => !valid.has(row.code) || !validPercentage(row.value) || !validPercentage(row.threshold))) {
          throw new Error('请核对毕业要求编号，并填写 0 至 100 的达成值和评价阈值。每项要求填写一次。')
        }
        const records = new Map(this.#evaluations)
        records.set(plan.version, results)
        localStorage.setItem(evaluationKey, JSON.stringify(Object.fromEntries(records)))
        this.#evaluations = records
        this.#notice = `已导入 ${results.length} 项毕业要求评价结果。`
      } catch (error) {
        this.#error = error.message || '评价结果导入失败。'
      }
      this.#render()
    }

    #exportReport = async format => {
      const plan = this.#plan()
      if (!plan) return
      this.#exportMenuOpen = false
      this.#error = ''
      const majorName = plan.majorName || '智能建造工程专业'
      const data = this.#dataset(plan)
      const average = data.rows.length
        ? (data.rows.reduce((sum, row) => sum + row.value, 0) / data.rows.length).toFixed(2)
        : '—'
      const attained = data.rows.filter(row => row.value >= row.threshold).length
      const baseName = `${majorName}_${plan.version}_专业达成度分析报告`

      try {
        if (format === 'excel') {
          if (globalThis.XLSX?.utils?.book_new) {
            const wb = globalThis.XLSX.utils.book_new()
            const reqHeader = ['编号', '毕业要求/指标点', '关联培养目标', '关联岗位与能力项', '支撑课程', '期望值', '实际值', '达成情况', '支撑依据', '可执行调整建议']
            const reqRows = [reqHeader]
            for (const row of data.rows) {
              reqRows.push([
                row.code, row.text, row.goal, row.roleAbility,
                row.subs.flatMap(s => s.courses).filter((v, i, a) => a.indexOf(v) === i).join('、'),
                fmtScore(row.threshold), fmtScore(row.value),
                row.value >= row.threshold ? '已达成' : '未达成',
                row.evidence, row.suggestion,
              ])
              for (const sub of row.subs) {
                reqRows.push([
                  sub.code, sub.text, row.goal, row.roleAbility,
                  sub.courses.join('、'),
                  fmtScore(sub.threshold), fmtScore(sub.value),
                  sub.value >= sub.threshold ? '已达成' : '未达成',
                  `课程与毕业要求支撑矩阵（${sub.code}）`, row.suggestion,
                ])
              }
            }
            const courseHeader = ['课程代码', '课程名称', '课程目标数', '评价方式', '课程达成度', '受影响的毕业要求', '关联岗位与能力项', '关联培养目标']
            const courseRows = [courseHeader, ...data.courses.map(c => [
              c.code, c.name, c.targets, c.hasEval ? '已配置' : '待配置',
              fmtScore(c.attainment), c.affected.join('、'), c.roleAbility, c.goal,
            ])]
            const actionHeader = ['建议类型', '改进主题', '可执行调整建议', '核验溯源位置']
            const actionRows = [actionHeader, ...DEFAULT_ACTIONS.map(a => [a.tag, a.title, a.detail, '培养方案 → 课程与毕业要求支撑矩阵'])]

            const ws1 = globalThis.XLSX.utils.aoa_to_sheet(reqRows)
            const ws2 = globalThis.XLSX.utils.aoa_to_sheet(courseRows)
            const ws3 = globalThis.XLSX.utils.aoa_to_sheet(actionRows)
            ws1['!cols'] = [{ wch: 10 }, { wch: 36 }, { wch: 24 }, { wch: 32 }, { wch: 22 }, { wch: 10 }, { wch: 10 }, { wch: 10 }, { wch: 30 }, { wch: 36 }]
            ws2['!cols'] = [{ wch: 12 }, { wch: 24 }, { wch: 12 }, { wch: 12 }, { wch: 12 }, { wch: 26 }, { wch: 34 }, { wch: 18 }]
            ws3['!cols'] = [{ wch: 16 }, { wch: 26 }, { wch: 56 }, { wch: 32 }]
            globalThis.XLSX.utils.book_append_sheet(wb, ws1, '毕业要求达成明细')
            globalThis.XLSX.utils.book_append_sheet(wb, ws2, '课程达成详情')
            globalThis.XLSX.utils.book_append_sheet(wb, ws3, '矩阵溯源与改进清单')
            globalThis.XLSX.writeFile(wb, `${baseName}.xlsx`)
          } else {
            const csvLines = [
              ['编号', '毕业要求', '关联培养目标', '关联岗位与能力项', '期望值', '实际值', '达成情况', '调整建议'].join(','),
              ...data.rows.map(r => [r.code, `"${r.text}"`, `"${r.goal}"`, `"${r.roleAbility}"`, fmtScore(r.threshold), fmtScore(r.value), r.value >= r.threshold ? '已达成' : '未达成', `"${r.suggestion}"`].join(',')),
            ]
            const blob = new Blob([`\uFEFF${csvLines.join('\n')}`], { type: 'text/csv;charset=utf-8;' })
            this.#downloadBlob(blob, `${baseName}.csv`)
          }
          this.#notice = `已导出 Excel 报告：${baseName}.xlsx（含毕业要求明细、课程达成详情、矩阵溯源与改进清单 3 个工作表）。`
        } else {
          const reportHtml = this.#buildPrintableReportHtml(majorName, plan.version, average, attained, data)
          const html2canvasFn = typeof globalThis.html2canvas === 'function' ? globalThis.html2canvas : null
          const jsPDFCtor = globalThis.jspdf?.jsPDF || globalThis.jsPDF
          if (html2canvasFn && jsPDFCtor) {
            const exportShell = document.createElement('div')
            exportShell.setAttribute('aria-hidden', 'true')
            exportShell.style.position = 'fixed'
            exportShell.style.left = '0'
            exportShell.style.top = '0'
            exportShell.style.width = '1080px'
            exportShell.style.zIndex = '-1'
            exportShell.style.pointerEvents = 'none'
            exportShell.style.background = '#ffffff'
            exportShell.style.opacity = '1'
            const exportDoc = document.createElement('article')
            exportDoc.className = 'att-pdf-doc'
            exportDoc.style.width = '1080px'
            exportDoc.style.background = '#ffffff'
            exportDoc.style.color = '#1f2f52'
            exportDoc.innerHTML = reportHtml
            exportShell.appendChild(exportDoc)
            document.body.appendChild(exportShell)
            try {
              await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))
              await new Promise(resolve => setTimeout(resolve, 120))
              const canvas = await html2canvasFn(exportDoc, {
                scale: 2,
                backgroundColor: '#ffffff',
                useCORS: true,
                windowWidth: exportDoc.scrollWidth,
                windowHeight: exportDoc.scrollHeight,
                scrollX: 0,
                scrollY: 0,
                logging: false,
                onclone: clonedDoc => {
                  clonedDoc.documentElement.style.overflow = 'visible'
                  clonedDoc.documentElement.style.height = 'auto'
                  clonedDoc.body.style.overflow = 'visible'
                  clonedDoc.body.style.height = 'auto'
                  const clonedNode = clonedDoc.querySelector('.att-pdf-doc')
                  if (clonedNode && clonedNode.parentElement) {
                    clonedNode.parentElement.style.position = 'static'
                    clonedNode.parentElement.style.zIndex = '1'
                    clonedNode.parentElement.style.opacity = '1'
                  }
                },
              })
              const pdf = new jsPDFCtor({
                unit: 'mm',
                format: 'a4',
                orientation: 'landscape',
              })
              const pageWidth = pdf.internal.pageSize.getWidth()
              const pageHeight = pdf.internal.pageSize.getHeight()
              const marginX = 10
              const marginTop = 10
              const marginBottom = 10
              const usableWidth = pageWidth - marginX * 2
              const usableHeight = pageHeight - marginTop - marginBottom
              const pageHeightPx = Math.max(1, Math.floor((canvas.width * usableHeight) / usableWidth))
              let renderedHeight = 0
              let pageIndex = 0
              while (renderedHeight < canvas.height) {
                const sliceHeight = Math.min(pageHeightPx, canvas.height - renderedHeight)
                const pageCanvas = document.createElement('canvas')
                pageCanvas.width = canvas.width
                pageCanvas.height = sliceHeight
                const ctx = pageCanvas.getContext('2d')
                if (!ctx) break
                ctx.fillStyle = '#ffffff'
                ctx.fillRect(0, 0, pageCanvas.width, pageCanvas.height)
                ctx.drawImage(canvas, 0, renderedHeight, canvas.width, sliceHeight, 0, 0, pageCanvas.width, pageCanvas.height)
                const imageData = pageCanvas.toDataURL('image/jpeg', 0.96)
                if (pageIndex > 0) pdf.addPage()
                const imageHeight = (sliceHeight * usableWidth) / canvas.width
                pdf.addImage(imageData, 'JPEG', marginX, marginTop, usableWidth, imageHeight, undefined, 'FAST')
                renderedHeight += sliceHeight
                pageIndex += 1
              }
              pdf.save(`${baseName}.pdf`)
              this.#notice = `已导出 PDF 报告：${baseName}.pdf（共 ${Math.max(1, pageIndex)} 页）。`
            } finally {
              exportShell.remove()
            }
          } else {
            const blob = new Blob([`<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><title>${escape(baseName)}</title></head><body>${reportHtml}</body></html>`], { type: 'text/html;charset=utf-8;' })
            this.#downloadBlob(blob, `${baseName}.html`)
            this.#notice = `已生成可打印报告文件：${baseName}.html（可另存为 PDF）。`
          }
        }
      } catch (err) {
        this.#error = `报告导出失败：${err?.message || '请稍后重试。'}`
      }
      this.#render()
    }

    #downloadBlob(blob, filename) {
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = filename
      document.body.appendChild(a)
      a.click()
      a.remove()
      setTimeout(() => URL.revokeObjectURL(url), 1000)
    }

    #buildPrintableReportHtml(majorName, version, average, attained, data) {
      return `
        <div style="font-family:'PingFang SC','Microsoft YaHei',sans-serif;color:#1f2f52;padding:24px;line-height:1.5;">
          <h1 style="margin:0 0 6px;font-size:20px;color:#1f4e79;">${escape(majorName)} · 专业达成度分析报告（${escape(version)}）</h1>
          <p style="margin:0 0 14px;font-size:12px;color:#57606a;">专业整体达成度：<strong>${escape(average)}</strong> ｜ 期望达成值：<strong>${fmtScore(this.#threshold)}</strong> ｜ 毕业要求达成：<strong>${attained} / ${data.rows.length} 项</strong> ｜ ${escape(data.sourceNote)}</p>
          <h2 style="font-size:14px;color:#1f4e79;margin:14px 0 6px;">一、毕业要求达成与溯源明细</h2>
          <table style="width:100%;border-collapse:collapse;font-size:11px;">
            <thead><tr style="background:#1f4e79;color:#fff;">
              <th style="border:1px solid #cbd5e1;padding:6px;">编号</th>
              <th style="border:1px solid #cbd5e1;padding:6px;">毕业要求</th>
              <th style="border:1px solid #cbd5e1;padding:6px;">关联培养目标</th>
              <th style="border:1px solid #cbd5e1;padding:6px;">关联岗位与能力项</th>
              <th style="border:1px solid #cbd5e1;padding:6px;">期望值</th>
              <th style="border:1px solid #cbd5e1;padding:6px;">实际值</th>
              <th style="border:1px solid #cbd5e1;padding:6px;">结论</th>
              <th style="border:1px solid #cbd5e1;padding:6px;">可执行调整建议</th>
            </tr></thead>
            <tbody>${data.rows.map(r => `<tr>
              <td style="border:1px solid #cbd5e1;padding:5px;text-align:center;">${escape(r.code)}</td>
              <td style="border:1px solid #cbd5e1;padding:5px;">${escape(r.text)}</td>
              <td style="border:1px solid #cbd5e1;padding:5px;">${escape(r.goal)}</td>
              <td style="border:1px solid #cbd5e1;padding:5px;">${escape(r.roleAbility)}</td>
              <td style="border:1px solid #cbd5e1;padding:5px;text-align:center;">${fmtScore(r.threshold)}</td>
              <td style="border:1px solid #cbd5e1;padding:5px;text-align:center;">${fmtScore(r.value)}</td>
              <td style="border:1px solid #cbd5e1;padding:5px;text-align:center;">${r.value >= r.threshold ? '已达成' : '未达成'}</td>
              <td style="border:1px solid #cbd5e1;padding:5px;">${escape(r.suggestion)}</td>
            </tr>`).join('')}</tbody>
          </table>
          <h2 style="font-size:14px;color:#1f4e79;margin:16px 0 6px;">二、支撑课程达成详情</h2>
          <table style="width:100%;border-collapse:collapse;font-size:11px;">
            <thead><tr style="background:#1f4e79;color:#fff;">
              <th style="border:1px solid #cbd5e1;padding:6px;">课程代码</th>
              <th style="border:1px solid #cbd5e1;padding:6px;">课程名称</th>
              <th style="border:1px solid #cbd5e1;padding:6px;">课程目标</th>
              <th style="border:1px solid #cbd5e1;padding:6px;">课程达成度</th>
              <th style="border:1px solid #cbd5e1;padding:6px;">受影响的毕业要求</th>
              <th style="border:1px solid #cbd5e1;padding:6px;">关联岗位与能力项</th>
            </tr></thead>
            <tbody>${data.courses.map(c => `<tr>
              <td style="border:1px solid #cbd5e1;padding:5px;text-align:center;">${escape(c.code)}</td>
              <td style="border:1px solid #cbd5e1;padding:5px;">${escape(c.name)}</td>
              <td style="border:1px solid #cbd5e1;padding:5px;text-align:center;">${c.targets}</td>
              <td style="border:1px solid #cbd5e1;padding:5px;text-align:center;">${fmtScore(c.attainment)}</td>
              <td style="border:1px solid #cbd5e1;padding:5px;">${escape(c.affected.join('、'))}</td>
              <td style="border:1px solid #cbd5e1;padding:5px;">${escape(c.roleAbility)}</td>
            </tr>`).join('')}</tbody>
          </table>
          <h2 style="font-size:14px;color:#1f4e79;margin:16px 0 6px;">三、持续改进与可执行调整建议</h2>
          <table style="width:100%;border-collapse:collapse;font-size:11px;">
            <thead><tr style="background:#1f4e79;color:#fff;">
              <th style="border:1px solid #cbd5e1;padding:6px;width:110px;">建议类型</th>
              <th style="border:1px solid #cbd5e1;padding:6px;width:210px;">改进主题</th>
              <th style="border:1px solid #cbd5e1;padding:6px;">可执行调整建议</th>
              <th style="border:1px solid #cbd5e1;padding:6px;width:200px;">核验溯源位置</th>
            </tr></thead>
            <tbody>${DEFAULT_ACTIONS.map(a => `<tr>
              <td style="border:1px solid #cbd5e1;padding:6px;text-align:center;font-weight:700;color:#2a55d8;">${escape(a.tag)}</td>
              <td style="border:1px solid #cbd5e1;padding:6px;font-weight:700;">${escape(a.title)}</td>
              <td style="border:1px solid #cbd5e1;padding:6px;">${escape(a.detail)}</td>
              <td style="border:1px solid #cbd5e1;padding:6px;text-align:center;">培养方案 → 课程与毕业要求支撑矩阵</td>
            </tr>`).join('')}</tbody>
          </table>
        </div>`
    }

    set plans(plans) {
      this.#plans = Array.isArray(plans) ? plans : []
      if (!this.#plans.some(plan => plan.version === this.#activeVersion)) {
        this.#activeVersion = this.#plans[0]?.version ?? ''
        this.#initializedExpanded = false
      }
      this.#syncInitialExpansion(this.#plan())
      this.#render()
    }

    connectedCallback() {
      this.addEventListener('change', this.#change)
      this.addEventListener('input', this.#input)
      this.addEventListener('click', this.#click)
      this.addEventListener('keydown', this.#keydown)
      document.addEventListener('click', this.#outsideClick)
      this.#syncInitialExpansion(this.#plan())
      this.#render()
    }

    disconnectedCallback() {
      this.removeEventListener('change', this.#change)
      this.removeEventListener('input', this.#input)
      this.removeEventListener('click', this.#click)
      this.removeEventListener('keydown', this.#keydown)
      document.removeEventListener('click', this.#outsideClick)
    }

    #outsideClick = event => {
      if (!this.#exportMenuOpen) return
      if (event.target.closest?.('.decision-attainment-export-wrap')) return
      this.#exportMenuOpen = false
      this.#render()
    }

    #input = event => {
      if (!event.target.matches('[data-att-course-search]')) return
      this.#courseSearch = event.target.value
      this.#renderCourseModalBody()
    }

    #change = event => {
      if (event.target.matches('[data-attainment-evaluation]')) {
        void this.#importResults(event.target)
        return
      }
      if (event.target.matches('[data-att-req-filter]')) {
        this.#courseReqFilter = event.target.value
        this.#renderCourseModalBody()
        return
      }
      if (!event.target.matches('[data-attainment-version]')) return
      this.#activeVersion = event.target.value
      this.#initializedExpanded = false
      this.#syncInitialExpansion(this.#plan())
      this.#render('[data-attainment-version]')
    }

    #click = event => {
      const button = event.target.closest('button')
      if (!button) return
      if (button.hasAttribute('data-attainment-export-toggle')) {
        event.stopPropagation()
        this.#exportMenuOpen = !this.#exportMenuOpen
        this.#render()
      } else if (button.hasAttribute('data-attainment-export')) {
        event.stopPropagation()
        void this.#exportReport(button.dataset.attainmentExport)
      } else if (button.hasAttribute('data-attainment-edit-threshold')) {
        this.#editingThreshold = true
        this.#render('[data-attainment-threshold-input]')
      } else if (button.hasAttribute('data-attainment-save-threshold')) {
        this.#saveThreshold()
      } else if (button.hasAttribute('data-attainment-cancel-threshold')) {
        this.#editingThreshold = false
        this.#render('[data-attainment-edit-threshold]')
      } else if (button.hasAttribute('data-attainment-open-courses')) {
        this.#courseReqFilter = button.dataset.attainmentReq || '全部'
        this.#courseSearch = ''
        this.#courseStatFilter = 'all'
        this.#coursesModalOpen = true
        this.#render('[data-attainment-close-courses]')
      } else if (button.hasAttribute('data-attainment-close-courses')) {
        this.#coursesModalOpen = false
        this.#render('[data-attainment-open-courses]')
      } else if (button.hasAttribute('data-att-stat-filter')) {
        this.#courseStatFilter = button.dataset.attStatFilter
        this.#render()
      } else if (button.hasAttribute('data-attainment-expand-mode')) {
        this.#expandAll = button.dataset.attainmentExpandMode === 'all'
        const plan = this.#plan()
        const data = this.#dataset(plan)
        this.#expandedCodes = this.#expandAll ? new Set(data.rows.map(r => r.code)) : new Set()
        this.#render()
      } else if (button.hasAttribute('data-attainment-toggle-req')) {
        const code = button.dataset.attainmentToggleReq
        if (this.#expandedCodes.has(code)) this.#expandedCodes.delete(code)
        else this.#expandedCodes.add(code)
        const plan = this.#plan()
        const data = this.#dataset(plan)
        this.#expandAll = data.rows.length > 0 && this.#expandedCodes.size === data.rows.length
        this.#render()
      } else if (button.hasAttribute('data-attainment-show-checks')) {
        this.#checksOpen = true
        this.#render('[data-attainment-close-checks]')
      } else if (button.hasAttribute('data-attainment-close-checks')) {
        this.#closeChecks()
      } else if (button.hasAttribute('data-attainment-setup')) {
        this.#coursesModalOpen = false
        this.dispatchEvent(new CustomEvent('decision-attainment-navigate', {
          bubbles: true,
          detail: { section: button.dataset.attainmentSetup },
        }))
      }
    }

    #keydown = event => {
      if (this.#editingThreshold && event.target.matches?.('[data-attainment-threshold-input]')) {
        if (event.key === 'Enter') {
          event.preventDefault()
          this.#saveThreshold()
          return
        }
        if (event.key === 'Escape') {
          event.preventDefault()
          event.stopPropagation()
          this.#editingThreshold = false
          this.#render('[data-attainment-edit-threshold]')
          return
        }
      }
      if (event.key !== 'Escape') return
      if (this.#coursesModalOpen) {
        event.preventDefault()
        event.stopPropagation()
        this.#coursesModalOpen = false
        this.#render('[data-attainment-open-courses]')
      } else if (this.#exportMenuOpen) {
        event.preventDefault()
        event.stopPropagation()
        this.#exportMenuOpen = false
        this.#render('[data-attainment-export-toggle]')
      } else if (this.#checksOpen) {
        event.preventDefault()
        event.stopPropagation()
        this.#closeChecks()
      }
    }

    #closeChecks() {
      this.#checksOpen = false
      this.#render('[data-attainment-version]')
    }

    #filteredCourses(courses) {
      const q = this.#courseSearch.trim().toLowerCase()
      return courses.filter(c => {
        if (this.#courseStatFilter === 'no-target' && c.targets > 0) return false
        if (this.#courseStatFilter === 'no-eval' && c.hasEval) return false
        if (this.#courseStatFilter === 'no-score' && c.hasScore) return false
        if (this.#courseStatFilter === 'incomplete' && c.scoreComplete) return false
        if (this.#courseStatFilter === 'complete' && !c.scoreComplete) return false
        if (this.#courseReqFilter !== '全部') {
          if (!c.affected.some(tag => tag === this.#courseReqFilter || tag.startsWith(`${this.#courseReqFilter}.`))) return false
        }
        if (q && !c.name.toLowerCase().includes(q) && !c.code.toLowerCase().includes(q)) return false
        return true
      })
    }

    #renderCourseModalBody() {
      const tbody = this.querySelector('[data-att-course-tbody]')
      if (!tbody) return
      const plan = this.#plan()
      const data = this.#dataset(plan)
      const list = this.#filteredCourses(data.courses)
      tbody.innerHTML = list.length
        ? list.map(c => `
            <tr>
              <td><code class="att-code">${escape(c.code)}</code></td>
              <td><strong>${escape(c.name)}</strong><div class="att-cell-sub">${escape(c.roleAbility)}</div></td>
              <td class="att-center">${c.targets}</td>
              <td class="att-center"><span class="att-eval-ok">${c.hasEval ? '✓' : '—'}</span></td>
              <td class="att-center"><span class="att-score-pill ${scoreTone(c.attainment, this.#threshold)}">${fmtScore(c.attainment)}</span></td>
              <td><div class="att-tag-wrap">${c.affected.map(tag => `<span class="att-req-tag">${escape(tag)}</span>`).join('')}</div></td>
              <td class="att-center"><button type="button" class="att-trace-btn" data-attainment-setup="weights">追溯矩阵 ↗</button></td>
            </tr>`).join('')
        : `<tr><td colspan="7" class="att-empty">未筛选到匹配课程</td></tr>`
    }

    #render(focusSelector) {
      if (!this.isConnected) return
      const plan = this.#plan()
      const checks = plan ? checksFor(plan) : []
      const data = plan ? this.#dataset(plan) : { rows: [], courses: [], sourceNote: '' }
      const results = data.rows
      const average = results.length
        ? Math.round((results.reduce((sum, row) => sum + row.value, 0) / results.length) * 100) / 100
        : null
      const attained = results.filter(row => row.value >= row.threshold).length
      const completeCourses = data.courses.filter(c => c.scoreComplete).length
      const incompleteCourses = data.courses.filter(c => c.hasScore && !c.scoreComplete).length
      const showChecks = this.#checksOpen && Boolean(plan)
      const modalCourses = this.#filteredCourses(data.courses)

      this.innerHTML = `
        <header class="decision-attainment-heading">
          <div class="att-header-left">
            <h2>专业达成度分析</h2>
            <select aria-label="培养方案版本" data-attainment-version ${plan ? '' : 'disabled'}>
              ${plan ? this.#plans.map(item => `<option value="${escape(item.version)}" ${item.version === this.#activeVersion ? 'selected' : ''}>${escape(item.version)}</option>`).join('') : '<option>暂无培养方案</option>'}
            </select>
            ${plan ? `
              <div class="decision-attainment-export-wrap">
                <button type="button" class="decision-attainment-export-btn" data-attainment-export-toggle aria-expanded="${this.#exportMenuOpen}">
                  <svg class="att-btn-icon" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                    <path d="M8 2.5v7.5m0 0-3-3m3 3 3-3M3 12.5h10" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
                  </svg>
                  <span>导出报告</span>
                </button>
                ${this.#exportMenuOpen ? `
                  <div class="decision-attainment-export-menu" role="menu" aria-label="选择要下载的报告格式">
                    <span class="att-export-hint">请选择要下载的报告格式：</span>
                    <button type="button" role="menuitem" data-attainment-export="pdf"><i class="att-fmt-badge pdf">PDF</i><span>PDF 报告</span></button>
                    <button type="button" role="menuitem" data-attainment-export="excel"><i class="att-fmt-badge xls">XLS</i><span>Excel 表格（含溯源表）</span></button>
                  </div>` : ''}
              </div>` : ''}
          </div>
          ${plan ? `
            <div class="att-header-right">
              <div class="att-course-meta">
                <span class="att-course-meta-top"><strong>${completeCourses}</strong>门课程</span>
                <span class="att-course-meta-sub">录入完整</span>
              </div>
              <button type="button" class="att-detail-btn" data-attainment-open-courses data-attainment-req="全部">查看详情</button>
            </div>` : ''}
        </header>
        ${this.#error ? `<p class="decision-attainment-import-status" role="status">${escape(this.#error)}</p>` : ''}
        ${this.#notice ? `<p class="decision-attainment-export-status" role="status">${escape(this.#notice)}</p>` : ''}
        <div class="decision-attainment-body">
          <div class="decision-attainment-report" ${showChecks || this.#coursesModalOpen ? 'inert' : ''}>
            <div class="decision-attainment-grid">
              <section class="decision-attainment-card decision-attainment-summary">
                ${buildGaugeSvg(average, this.#threshold)}
                <div class="att-threshold-box">
                  ${this.#editingThreshold ? `
                    <label class="att-threshold-edit-label">期望达成值
                      <input type="number" min="40" max="98" step="0.5" data-attainment-threshold-input value="${escape(this.#threshold)}" aria-label="期望达成值">
                    </label>
                    <button type="button" class="att-threshold-confirm" data-attainment-save-threshold>确定</button>
                    <button type="button" class="att-threshold-cancel" data-attainment-cancel-threshold>取消</button>
                  ` : `
                    <span>期望达成值</span>
                    <strong>${fmtScore(this.#threshold)}</strong>
                    <button type="button" class="att-threshold-edit-btn" data-attainment-edit-threshold aria-label="调整期望达成值" title="调整期望达成值">
                      <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
                        <path d="M2.5 5h11M11 2.5 13.5 5 11 7.5M13.5 11h-11M5 8.5 2.5 11 5 13.5" stroke="currentColor" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round"/>
                      </svg>
                    </button>`}
                </div>
                <div class="decision-attainment-stat">
                  <span class="att-stat-icon" aria-hidden="true">✓</span>
                  <div class="att-stat-text">
                    <span class="att-stat-label">毕业要求达成数量</span>
                    <div class="att-stat-value">${average === null ? '—' : `<strong>${attained}</strong><span>/${results.length}</span>`}</div>
                  </div>
                </div>
              </section>
              <section class="decision-attainment-card decision-attainment-comparison">
                ${buildRadarSvg(results, this.#threshold)}
              </section>
            </div>

            <section class="decision-attainment-card decision-attainment-details">
              <div class="att-list-head">
                <div class="att-list-head-main">
                  <span>毕业要求</span>
                  ${results.length ? `
                    <div class="att-seg-group" role="group" aria-label="指标展开视图">
                      <button type="button" class="att-seg-btn ${!this.#expandAll ? 'active' : ''}" data-attainment-expand-mode="top">只看指标 (${results.length})</button>
                      <button type="button" class="att-seg-btn ${this.#expandAll ? 'active' : ''}" data-attainment-expand-mode="all">展开全部分解指标</button>
                    </div>` : ''}
                </div>
                <div class="att-col-head">期望值</div>
                <div class="att-col-head">实际值</div>
                <div class="att-col-head">达成情况</div>
                <div class="att-col-head">成绩录入完整的课程</div>
              </div>

              ${results.length ? `
                <div class="att-req-list">
                  ${results.map(row => {
                    const isOpen = this.#expandedCodes.has(row.code)
                    const passed = row.value >= row.threshold
                    return `
                      <article class="att-req-block ${isOpen ? 'is-open' : ''}">
                        <div class="att-req-main-row">
                          <div class="att-req-info">
                            <button type="button" class="att-req-pill" data-attainment-toggle-req="${escape(row.code)}" aria-expanded="${isOpen}">
                              <span>毕业要求${escape(row.code)}</span>
                              <svg class="att-req-chevron ${isOpen ? 'is-open' : ''}" viewBox="0 0 12 12" fill="none" aria-hidden="true">
                                <path d="M2.5 7.5 6 4l3.5 3.5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>
                              </svg>
                            </button>
                            <span class="att-req-title">${escape(row.text)}</span>
                          </div>
                          <div class="att-col-val"><strong>${fmtScore(row.threshold)}</strong></div>
                          <div class="att-col-val"><strong>${fmtScore(row.value)}</strong></div>
                          <div class="att-col-status">
                            <span class="att-status-solid ${passed ? 'pass' : 'fail'}">
                              ${passed ? '<i class="att-status-check" aria-hidden="true">✓</i>' : ''}
                              <span>${passed ? '已达成' : '未达成'}</span>
                            </span>
                          </div>
                          <div class="att-col-courses"></div>
                        </div>
                        ${isOpen && row.subs.length ? `
                          <div class="att-sub-list">
                            ${row.subs.map(sub => {
                              const subPassed = sub.value >= sub.threshold
                              return `
                                <div class="att-sub-row">
                                  <div class="att-sub-info">
                                    <span class="att-tree-elbow" aria-hidden="true"></span>
                                    <span class="att-sub-code">${escape(sub.code)}</span>
                                    <span class="att-sub-text">${escape(sub.text)}</span>
                                  </div>
                                  <div class="att-col-val att-sub-num">${fmtScore(sub.threshold)}</div>
                                  <div class="att-col-val att-sub-num">${fmtScore(sub.value)}</div>
                                  <div class="att-col-status">
                                    <span class="att-status-soft ${subPassed ? 'pass' : 'fail'}">${subPassed ? '已达成' : '未达成'}</span>
                                  </div>
                                  <div class="att-col-courses">
                                    <button type="button" class="att-course-arrow-btn" data-attainment-open-courses data-attainment-req="${escape(sub.code)}">${sub.courses.length}/${sub.courses.length}门 <span aria-hidden="true">›</span></button>
                                  </div>
                                </div>`
                            }).join('')}
                          </div>` : ''}
                      </article>`
                  }).join('')}
                </div>

                <div class="att-trace-footer">
                  <div class="att-trace-footer-head">
                    <h4>支撑矩阵核验与持续改进建议</h4>
                    <button type="button" class="decision-attainment-review" data-attainment-setup="weights">查看支撑矩阵 ↗</button>
                  </div>
                  <div class="att-suggestion-grid">
                    ${DEFAULT_ACTIONS.map(item => `
                      <article class="att-suggestion-card">
                        <span class="att-sug-tag">${escape(item.tag)}</span>
                        <h4>${escape(item.title)}</h4>
                        <p>${escape(item.detail)}</p>
                      </article>`).join('')}
                  </div>
                </div>` : `<p class="att-empty-state">${plan ? '请先完善毕业要求、课程体系与支撑矩阵。' : '请先创建培养方案。'}</p>`}
            </section>
          </div>

          ${this.#coursesModalOpen ? `
            <div class="decision-attainment-modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="att-courses-modal-title">
              <section class="decision-attainment-modal">
                <header class="att-modal-head">
                  <div>
                    <h3 id="att-courses-modal-title">课程详情</h3>
                    <span>${results.length} 项毕业要求 · ${data.courses.length} 门课程</span>
                  </div>
                  <button type="button" class="decision-attainment-close" aria-label="关闭课程详情" data-attainment-close-courses>×</button>
                </header>
                <div class="att-course-stat-grid">
                  <button type="button" class="att-stat-card ${this.#courseStatFilter === 'all' ? 'active' : ''}" data-att-stat-filter="all"><span>全部课程</span><strong>${data.courses.length}</strong><em>门</em></button>
                  <button type="button" class="att-stat-card ${this.#courseStatFilter === 'no-target' ? 'active' : ''}" data-att-stat-filter="no-target"><span>缺少课程目标</span><strong>0</strong><em>门</em></button>
                  <button type="button" class="att-stat-card ${this.#courseStatFilter === 'no-eval' ? 'active' : ''}" data-att-stat-filter="no-eval"><span>缺少评价方式</span><strong>0</strong><em>门</em></button>
                  <button type="button" class="att-stat-card ${this.#courseStatFilter === 'no-score' ? 'active' : ''}" data-att-stat-filter="no-score"><span>未录入成绩</span><strong>0</strong><em>门</em></button>
                  <button type="button" class="att-stat-card ${this.#courseStatFilter === 'incomplete' ? 'active' : ''}" data-att-stat-filter="incomplete"><span>成绩录入不完整</span><strong>${incompleteCourses}</strong><em>门</em></button>
                  <button type="button" class="att-stat-card ${this.#courseStatFilter === 'complete' ? 'active' : ''}" data-att-stat-filter="complete"><span>成绩录入完整</span><strong>${completeCourses}</strong><em>门</em></button>
                </div>
                <div class="att-modal-filters">
                  <input type="search" data-att-course-search value="${escape(this.#courseSearch)}" placeholder="搜索课程名称/代码/ID" aria-label="搜索课程名称或代码">
                  <label>受影响的毕业要求
                    <select data-att-req-filter aria-label="筛选受影响的毕业要求">
                      <option value="全部" ${this.#courseReqFilter === '全部' ? 'selected' : ''}>全部</option>
                      ${results.map(r => `<option value="${escape(r.code)}" ${this.#courseReqFilter === r.code ? 'selected' : ''}>${escape(r.code)}</option>`).join('')}
                    </select>
                  </label>
                  <div class="att-modal-filter-actions">
                    <label class="decision-attainment-file">导入评价结果 <input type="file" data-attainment-evaluation accept=".xlsx,.xls,.csv" aria-label="导入评价结果"></label>
                    <button type="button" class="att-modal-export-btn" data-attainment-export="excel">导出 Excel 明细</button>
                  </div>
                </div>
                <div class="att-modal-table-wrap">
                  <table class="dc-table att-modal-table">
                    <thead>
                      <tr>
                        <th>课程代码</th>
                        <th>课程名称 / 关联岗位能力</th>
                        <th class="att-center">课程目标</th>
                        <th class="att-center">评价方式</th>
                        <th class="att-center">课程达成度</th>
                        <th>受影响的毕业要求</th>
                        <th class="att-center">溯源核验</th>
                      </tr>
                    </thead>
                    <tbody data-att-course-tbody>
                      ${modalCourses.length
                        ? modalCourses.map(c => `
                            <tr>
                              <td><code class="att-code">${escape(c.code)}</code></td>
                              <td><strong>${escape(c.name)}</strong><div class="att-cell-sub">${escape(c.roleAbility)}</div></td>
                              <td class="att-center">${c.targets}</td>
                              <td class="att-center"><span class="att-eval-ok">${c.hasEval ? '✓' : '—'}</span></td>
                              <td class="att-center"><span class="att-score-pill ${scoreTone(c.attainment, this.#threshold)}">${fmtScore(c.attainment)}</span></td>
                              <td><div class="att-tag-wrap">${c.affected.map(tag => `<span class="att-req-tag">${escape(tag)}</span>`).join('')}</div></td>
                              <td class="att-center"><button type="button" class="att-trace-btn" data-attainment-setup="weights">追溯矩阵 ↗</button></td>
                            </tr>`).join('')
                        : `<tr><td colspan="7" class="att-empty">未筛选到匹配课程</td></tr>`}
                    </tbody>
                  </table>
                </div>
              </section>
            </div>` : ''}

          ${showChecks ? `
            <div class="decision-attainment-overlay">
              <section class="decision-attainment-checks" role="dialog" aria-labelledby="decision-attainment-checks-title">
                <header>
                  <h3 id="decision-attainment-checks-title">数据准备情况核验</h3>
                  <button type="button" class="decision-attainment-close" aria-label="关闭数据准备情况" data-attainment-close-checks>×</button>
                </header>
                <div class="decision-attainment-checklist">
                  <p>已完成基础配置，可直接查看达成分析或跳转核验矩阵条目。</p>
                  <ul>
                    ${checks.map(check => `<li>
                      <span>${check.label}${check.unit ? ` <strong>${check.count}</strong> ${check.unit}` : ''}</span>
                      <button type="button" data-attainment-setup="${check.section}">查看<span aria-hidden="true"> ↗</span></button>
                    </li>`).join('')}
                  </ul>
                </div>
              </section>
            </div>` : ''}
        </div>`
      if (focusSelector) this.querySelector(focusSelector)?.focus()
    }
  }

  customElements.define('decision-attainment', DecisionAttainment)
})()
