;(function (root) {
  const pointNames = (course) => new Set(course.topics.flatMap(topic =>
    [...(topic.sections || []), ...(topic.points ? [topic] : [])].flatMap(section => section.points || [])))
  const round = number => Math.round(number * 100) / 100

  function termsOf(value) {
    const match = String(value || '').match(/(\d+)\s*[-—～~]\s*(\d+)/)
    if (match) {
      const start = Number(match[1])
      const end = Number(match[2])
      if (start > 0 && end >= start && end <= 24) return Array.from({ length: end - start + 1 }, (_, index) => start + index)
    }
    return [...new Set((String(value || '').match(/\d+/g) || []).map(Number).filter(number => number > 0 && number <= 24))]
  }

  function createPlan({ version, name, courses, requirements, goals, goalMatrix = [], support = [] }) {
    return {
      version, name, requirements, goals, goalMatrix, support,
      courses: courses.map(([id, title, ai, team, credit, type, term, objectives]) => ({
        id, title, ai, team, type, term, objectives, terms: termsOf(term),
        credit: String(credit ?? '').trim() && Number.isFinite(Number(credit)) && Number(credit) >= 0 ? Number(credit) : null,
      })),
    }
  }

  function summarize(plan) {
    const types = new Map()
    const terms = new Map()
    const years = new Map()
    const counts = { type: 0, credit: 0, term: 0 }
    let credits = 0

    for (const course of plan.courses) {
      if (course.type) counts.type += 1
      if (course.credit !== null) counts.credit += 1
      if (course.terms.length) counts.term += 1

      const type = course.type || '未设置'
      const category = types.get(type) || { name: type, courses: 0, credits: 0 }
      category.courses += 1
      category.credits += course.credit ?? 0
      credits += course.credit ?? 0
      types.set(type, category)

      for (const term of course.terms) {
        const workload = terms.get(term) || { term, name: `第${term}学期`, courses: 0, credits: 0 }
        workload.courses += 1
        workload.credits += (course.credit ?? 0) / course.terms.length
        terms.set(term, workload)
      }
      if (course.terms.length) {
        const year = Math.ceil(course.terms[0] / 2)
        const progression = years.get(year) || { year, name: `第${year}学年`, courses: 0, credits: 0 }
        progression.courses += 1
        progression.credits += course.credit ?? 0
        years.set(year, progression)
      }
    }

    const courseIds = new Set(plan.courses.map(course => course.id))
    const requirementCodes = new Set(requirementColumns(plan).map(requirement => requirement.code))
    const support = new Map()
    for (const relation of plan.support || []) {
      if (courseIds.has(relation.courseId) && requirementCodes.has(relation.code) && ['H', 'M', 'L'].includes(relation.strength)) {
        const existing = support.get(relation.courseId) || new Map()
        existing.set(relation.code, relation.strength)
        support.set(relation.courseId, existing)
      }
    }
    const distribution = requirementColumns(plan).map(requirement => {
      const values = { H: 0, M: 0, L: 0 }
      for (const relations of support.values()) {
        const strength = relations.get(requirement.code)
        if (strength) values[strength] += 1
      }
      return { name: requirement.code, ...values, total: values.H + values.M + values.L }
    })

    const coverage = requirementCodes.size ? distribution.filter(row => row.total).length / requirementCodes.size : 0
    const goalMappings = new Set(plan.goalMatrix.flatMap(row => row.goals || []))
    const goalsCovered = plan.goals.length ? goalMappings.size / plan.goals.length : 0
    const completeness = plan.courses.length ? Object.values(counts).reduce((total, count) => total + count, 0) / (plan.courses.length * 3) : 0
    return {
      counts, types: [...types.values()], terms: [...terms.values()].sort((a, b) => a.term - b.term),
      years: [...years.values()].sort((a, b) => a.year - b.year), credits: round(credits),
      averageCredit: terms.size ? round(credits / terms.size) : 0,
      courseCount: plan.courses.length, completeness, coverage, support, distribution,
      goalsCovered: Math.min(1, goalsCovered),
      graduationIndexCount: plan.requirements.reduce((sum, item) => sum + (item.children?.length || 0), 0),
    }
  }

  function requirementColumns(plan) {
    return plan.requirements.flatMap(requirement => [
      { code: requirement.code, label: requirement.text },
      ...(requirement.children || []).map((label, index) => ({ code: `${requirement.code}.${index + 1}`, label })),
    ])
  }

  function crossAnalyze(plan, curriculum, support) {
    const points = new Map((curriculum?.courses || []).map(course => [course.id, pointNames(course)]))
    const byPair = new Map()
    for (const relation of curriculum?.relationSeeds || []) {
      const source = relation.from?.[0]
      const target = relation.to?.[0]
      if (!source || !target || source === target) continue
      const key = [source, target].sort().join('::')
      const records = byPair.get(key) || []
      records.push(relation)
      byPair.set(key, records)
    }
    const pairs = []
    plan.courses.forEach((first, index) => {
      for (const second of plan.courses.slice(index + 1)) {
        const firstPoints = points.get(first.id)
        const secondPoints = points.get(second.id)
        const commonPoints = firstPoints && secondPoints ? [...firstPoints].filter(point => secondPoints.has(point)) : []
        const union = (firstPoints?.size || 0) + (secondPoints?.size || 0) - commonPoints.length
        const similarity = firstPoints && secondPoints && union ? round(commonPoints.length / union) : null
        const commonRequirements = [...(support.get(first.id)?.keys() || [])].filter(code => support.get(second.id)?.has(code))
        const relations = byPair.get([first.id, second.id].sort().join('::')) || []
        pairs.push({
          first, second, similarity, commonPoints, commonRequirements, relations,
          score: similarity === null && !relations.length && !commonRequirements.length
            ? null
            : Math.round((similarity || 0) * 70 + (relations.length ? 15 : 0) + Math.min(15, commonRequirements.length * 3)),
        })
      }
    })
    return {
      pairs: pairs.sort((a, b) => (b.score ?? -1) - (a.score ?? -1)),
      graphCourseCount: plan.courses.filter(course => points.has(course.id)).length,
      relationCount: pairs.reduce((count, pair) => count + pair.relations.length, 0),
    }
  }

  function compare(first, second) {
    const before = new Map(first.courses.map(course => [course.id, course]))
    const after = new Map(second.courses.map(course => [course.id, course]))
    const changed = [...after.values()].filter(course => {
      const previous = before.get(course.id)
      return previous && ['title', 'credit', 'type', 'term'].some(field => course[field] !== previous[field])
    })
    return {
      added: [...after.values()].filter(course => !before.has(course.id)),
      removed: [...before.values()].filter(course => !after.has(course.id)),
      changed: changed.map(course => ({ previous: before.get(course.id), course })),
    }
  }

  function deriveInitialSupport(plan) {
    if (!plan.courses?.length || !plan.requirements?.length) return []
    const reqCodes = plan.requirements.map(r => r.code)
    const has = code => reqCodes.includes(code)
    const pick = list => list.filter(has)
    const items = []
    const push = (courseId, code, strength) => {
      if (has(code)) items.push({ courseId, code, strength })
    }
    for (const course of plan.courses) {
      const title = `${course.title || ''} ${course.ai || ''}`
      const type = course.type || ''
      const assigned = new Map()
      const set = (code, strength) => {
        if (!has(code)) return
        const rank = { H: 3, M: 2, L: 1 }
        if (!assigned.has(code) || rank[strength] > rank[assigned.get(code)]) assigned.set(code, strength)
      }
      if (/思想|马克思|毛泽东|习近平|四史|形势|史纲|国家安全/.test(title)) {
        set('R1', 'H'); set('R3', 'M'); set('R8', 'L')
      } else if (/体育|心理|军事|英语|外语/.test(title)) {
        set('R8', 'H'); set('R5', 'L'); set('R6', 'M')
      } else if (/劳动|职业生涯|就业|创新创业/.test(title)) {
        set('R4', 'H'); set('R3', 'M'); set('R7', 'M')
      } else if (/数学|线性代数|概率|物理/.test(title)) {
        set('R7', 'H'); set('R6', 'M'); set('R2', 'L')
      } else if (/建筑信息模型|BIM|智能建造|机器人|无人机|智慧|监测|检测|装配式|Python|人工智能|信息/.test(title)) {
        set('R7', 'H'); set('R6', 'H'); set('R2', 'M'); set('R5', 'M')
      } else if (/质量|安全|法规|标准|施工|组织|管理|计价|计量|监理/.test(title)) {
        set('R2', 'H'); set('R5', 'H'); set('R3', 'M'); set('R4', 'L')
      } else if (/力学|结构|抗震|地基|土力学|材料|构造|制图|CAD|测量/.test(title)) {
        set('R2', 'M'); set('R7', 'H'); set('R4', 'M')
      } else if (/实习|实训|课程设计|毕业设计|综合|第二课堂/.test(title) || /实践|第二课堂/.test(type)) {
        set('R4', 'H'); set('R5', 'H'); set('R2', 'M'); set('R7', 'M')
      } else {
        const fallback = pick(['R2', 'R6', 'R7'])
        if (fallback[0]) set(fallback[0], 'M')
        if (fallback[1]) set(fallback[1], 'L')
      }
      if (/专业核心/.test(type)) {
        for (const [c, s] of assigned) if (s === 'L') assigned.set(c, 'M')
      }
      if (!assigned.size && reqCodes[0]) set(reqCodes[0], 'M')
      for (const [code, strength] of assigned) push(course.id, code, strength)
    }
    return items
  }

  function evaluatePlanLayers(plan, summary, curriculum, hasAttainment = false) {
    const reqWithChildren = plan.requirements.filter(r => r.children?.length).length
    const indicatorRatio = plan.requirements.length ? reqWithChildren / plan.requirements.length : 0
    const topLayer = plan.goals.length && plan.requirements.length
      ? round(Math.min(1, summary.goalsCovered * 0.65 + indicatorRatio * 0.35))
      : 0

    const reqCodes = plan.requirements.map(r => r.code)
    const topReqRows = summary.distribution.filter(row => reqCodes.includes(row.name))
    const topReqCovered = reqCodes.length ? topReqRows.filter(row => row.total > 0).length / reqCodes.length : 0
    const strongReqCovered = reqCodes.length ? topReqRows.filter(row => row.H > 0).length / reqCodes.length : 0
    const courseLayer = summary.support.size
      ? round(Math.min(1, topReqCovered * 0.55 + strongReqCovered * 0.3 + summary.completeness * 0.15))
      : round(summary.completeness * 0.35)

    const creditComplete = summary.courseCount ? summary.counts.credit / summary.courseCount : 0
    const overloadTerms = summary.terms.filter(t => t.credits > 26).length
    const underloadTerms = summary.terms.filter(t => t.credits < 8).length
    const balanceScore = summary.terms.length
      ? Math.max(0.35, 1 - (overloadTerms * 0.12 + underloadTerms * 0.08))
      : 0.5
    const creditLayer = summary.courseCount ? round(Math.min(1, creditComplete * 0.55 + balanceScore * 0.45)) : 0

    const hasSupport = summary.support.size > 0
    const attainmentLayer = hasAttainment
      ? 0.92
      : round(Math.min(0.85, (indicatorRatio * 0.32) + (hasSupport ? 0.34 : 0.08) + (summary.goalsCovered * 0.14)))

    const aiCount = plan.courses.filter(c => c.ai).length
    const aiRatio = summary.courseCount ? Math.min(1, (aiCount / summary.courseCount) * 2.2) : 0
    const frontierGoals = plan.goals.filter(g => /智能|数字|BIM|机器人|装配式|前沿|创新|绿色|智慧/.test(g)).length
    const frontierRatio = plan.goals.length ? frontierGoals / plan.goals.length : 0
    const graphRatio = curriculum?.courses?.length && summary.courseCount
      ? Math.min(1, curriculum.courses.length / Math.max(1, summary.courseCount * 0.25))
      : 0.4
    const featureLayer = round(Math.min(1, aiRatio * 0.4 + frontierRatio * 0.35 + graphRatio * 0.25))

    const layers = [
      { name: '顶层架构', value: topLayer },
      { name: '课程体系', value: courseLayer },
      { name: '学分匹配', value: creditLayer },
      { name: '达成度评价', value: attainmentLayer },
      { name: '对标与特色化', value: featureLayer },
    ]
    const score = Math.round(layers.reduce((sum, item) => sum + item.value, 0) / layers.length * 100)
    const tier = score >= 85 ? '优秀' : score >= 70 ? '良好' : score >= 55 ? '中等' : '较弱'
    return { layers, score, tier }
  }

  function evaluateGoalDimensions(plan, summary) {
    const goals = plan.goals || []
    const count = goals.length
    const supportCounts = goals.map((_, idx) => plan.goalMatrix.filter(row => row.goals?.includes(idx + 1)).length)
    const avgSupport = count ? supportCounts.reduce((a, b) => a + b, 0) / count : 0
    const minSupport = count ? Math.min(...supportCounts) : 0
    const maxSupport = count ? Math.max(...supportCounts) : 0

    const fitRatio = count ? goals.filter(g => /产业|行业|职业|岗位|工程|区域|智能建造|建筑/.test(g)).length / count : 0
    const measurableRatio = count ? goals.filter(g => /能够|具备|掌握|完成|解决|胜任|设计|编制|应用/.test(g)).length / count : 0
    const structureScore = count === 0 ? 0 : (count >= 4 && count <= 8 ? 9.0 : count <= 12 ? 7.4 : Math.max(2.0, 10 - (count - 10) * 0.22))
    const alignScore = count ? Math.min(10, summary.goalsCovered * 6.5 + Math.min(3.5, (avgSupport / 3) * 3.5)) : 0
    const dimsCovered = ['知识|理论', '能力|技能|实践|操作', '素养|道德|伦理|价值观', '创新|发展|终身学习'].filter(re =>
      goals.some(g => new RegExp(re).test(g))
    ).length
    const coverageScore = count ? Math.min(10, 4.5 + (dimsCovered / 4) * 5.0) : 0
    const frontierRatio = count ? goals.filter(g => /智能|数字|BIM|机器人|无人机|智慧工地|装配式|前沿/.test(g)).length / count : 0

    const round1 = n => Math.round(n * 10) / 10
    const dimensions = [
      { name: '定位契合度', short: '定位契合度', score: round1(Math.min(9.6, 5.4 + fitRatio * 4.0)), color: '#2cb3b8' },
      { name: '目标表述可测性', short: '目标表述可...', score: round1(Math.min(9.4, 4.6 + measurableRatio * 4.2)), color: '#5894f8' },
      { name: '目标结构合理性（数量/层级）', short: '目标结构合...', score: round1(structureScore), color: '#5f6cf5' },
      { name: '与毕业要求对齐度', short: '与毕业要求...', score: round1(alignScore), color: '#38bc7e' },
      { name: '覆盖完整性（知识-能力-素养）', short: '覆盖完整性...', score: round1(coverageScore), color: '#65a5fb' },
      { name: '特色与前沿体现', short: '特色与前沿...', score: round1(Math.min(9.6, 5.0 + frontierRatio * 4.4)), color: '#9467f2' },
    ]
    const average = round1(dimensions.reduce((sum, d) => sum + d.score, 0) / dimensions.length)
    const positioning = /智能建造/.test(plan.name)
      ? '应用型·智能建造/数字孪生·岗位胜任力导向·OBE对齐'
      : `应用型·${plan.name.replace(/专业$/, '')}·岗位胜任力导向·OBE对齐`
    return { dimensions, average, positioning, supportCounts, avgSupport: round(avgSupport), minSupport, maxSupport }
  }

  function evaluateCourseSystem(plan, summary) {
    const practical = plan.courses.filter(c => /实践|实训|实习|实验|课程设计|毕业设计|第二课堂|体育/.test(`${c.type} ${c.title}`)).length
    const theory = Math.max(0, summary.courseCount - practical)
    const reqCodes = plan.requirements.map(r => r.code)
    const topRows = summary.distribution.filter(r => reqCodes.includes(r.name))
    const topCoverage = reqCodes.length ? topRows.filter(r => r.total > 0).length / reqCodes.length : 0
    const avgCoursesPerTerm = summary.terms.length
      ? round(summary.terms.reduce((t, r) => t + r.courses, 0) / summary.terms.length)
      : null
    const aiRatio = summary.courseCount ? plan.courses.filter(c => c.ai).length / summary.courseCount : 0
    const practicalCredits = plan.courses
      .filter(c => /实践|实训|实习|实验|课程设计|毕业设计|第二课堂/.test(`${c.type} ${c.title}`))
      .reduce((s, c) => s + (c.credit ?? 0), 0)
    const practicalCreditRatio = summary.credits ? practicalCredits / summary.credits : 0
    const maxTermCredit = summary.terms.length ? Math.max(...summary.terms.map(t => t.credits)) : 0
    const minTermCredit = summary.terms.length ? Math.min(...summary.terms.map(t => t.credits)) : 0
    const spread = maxTermCredit - minTermCredit
    const workloadPattern = summary.years.length
      ? `${summary.years.length}学年${spread > 14 ? '波动型' : '均衡型'}`
      : '暂无学年分布'

    const fiveDims = [
      { name: '课程结构均衡', score: Math.round(Math.min(95, 58 + Math.min(6, summary.types.length) * 6)) },
      { name: '学期进阶梯度', score: Math.round(Math.max(48, 92 - Math.max(0, spread - 8) * 1.6)) },
      { name: '实践教学占比', score: Math.round(Math.min(96, 52 + practicalCreditRatio * 140)) },
      { name: '毕业要求覆盖', score: Math.round(topCoverage * 100) },
      { name: 'AI赋能融合度', score: Math.round(Math.min(95, 45 + aiRatio * 140)) },
    ]
    const fiveDimAvg = Math.round(fiveDims.reduce((s, d) => s + d.score, 0) / fiveDims.length)

    const yearMap = new Map()
    for (const course of plan.courses) {
      if (!course.terms.length) continue
      const year = Math.ceil(course.terms[0] / 2)
      const entry = yearMap.get(year) || { year, name: `大${['一', '二', '三', '四', '五', '六'][year - 1] || year}`, total: 0, byType: {} }
      const type = course.type || '未分类'
      entry.total += 1
      entry.byType[type] = (entry.byType[type] || 0) + 1
      yearMap.set(year, entry)
    }
    const yearProgression = [...yearMap.values()].sort((a, b) => a.year - b.year)
    const courseScore = Math.round(
      fiveDims[0].score * 0.2 + fiveDims[1].score * 0.2 + fiveDims[2].score * 0.2 + fiveDims[3].score * 0.25 + fiveDims[4].score * 0.15
    )
    const courseTier = courseScore >= 85 ? '结构优良' : courseScore >= 70 ? '运行稳健' : courseScore >= 55 ? '局部偏衡' : '结构失衡'

    return {
      theory, practical, practicalCredits: round(practicalCredits), practicalCreditRatio: round(practicalCreditRatio),
      topCoverage, avgCoursesPerTerm, workloadPattern, fiveDims, fiveDimAvg, yearProgression,
      courseScore, courseTier, maxTermCredit: round(maxTermCredit), minTermCredit: round(minTermCredit),
    }
  }

  root.DecisionReportModel = {
    createPlan, summarize, crossAnalyze, compare, requirementColumns, termsOf,
    deriveInitialSupport, evaluatePlanLayers, evaluateGoalDimensions, evaluateCourseSystem,
  }
})(globalThis)
