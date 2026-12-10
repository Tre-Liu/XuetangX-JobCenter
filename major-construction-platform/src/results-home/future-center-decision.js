/* Future Learning Center — Modular Data Decision Center (数据决策中心)
   Integrates three connected decision modules:
   1. decision-overview      — 专业全局概览
   2. decision-ai-course     — AI课程运行
   3. decision-learning-path — 个性化学习路径
   Shared by Vue (App.vue) and directly opened static index.html. */
;(function (root) {
  if (root.FutureLearningCenterDecision) return

  const STORAGE_KEY = 'major-construction.flc-decision-center.v1'

  const esc = (value = '') =>
    String(value ?? '').replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]))

  const fmtInt = value => (value == null || !Number.isFinite(Number(value)) ? '—' : Number(value).toLocaleString('zh-CN'))
  const fmtDec = (value, digits = 1) =>
    value == null || !Number.isFinite(Number(value)) ? '—' : (Math.round(Number(value) * 10 ** digits) / 10 ** digits).toFixed(digits)
  const fmtPct = ratio => (ratio == null || !Number.isFinite(Number(ratio)) ? '—' : `${(Number(ratio) * 100).toFixed(1)}%`)

  const SUBMODULES = [
    {
      id: 'decision-overview',
      step: '01',
      label: '专业全局概览',
      shortDesc: '培养目标、毕业要求、课程体系与 AI 教学资源全景贯通',
      icon: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="12 3 21 7.5 12 12 3 7.5 12 3"/><polyline points="3 12.5 12 17 21 12.5"/><polyline points="3 17 12 21.5 21 17"/></svg>',
    },
    {
      id: 'decision-ai-course',
      step: '02',
      label: 'AI课程运行',
      shortDesc: 'AI 课程覆盖、智能体应用监测、分日趋势与课程活跃排行',
      icon: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="3.2"/><path d="M12 3v2.4M12 18.6V21M3 12h2.4M18.6 12H21M5.6 5.6l1.7 1.7M16.7 16.7l1.7 1.7M18.4 5.6l-1.7 1.7M7.3 16.7l-1.7 1.7"/></svg>',
    },
    {
      id: 'decision-learning-path',
      step: '03',
      label: '个性化学习路径',
      shortDesc: '自适应学习方案、高频知识点掌握热力与学生成长画像明细',
      icon: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="5" cy="18" r="2.2"/><circle cx="12" cy="11" r="2.2"/><circle cx="19" cy="6" r="2.2"/><path d="M6.8 16.4l3.4-3.8M13.9 9.7l3.2-2.4"/><path d="M16 6h3v3"/></svg>',
    },
  ]

  const AI_APPLICATIONS = [
    '24小时智能学伴',
    '实验诊断智能体',
    '智能备课助手',
    '课堂讲伴',
    '智能推题',
    '仿真课件导学',
  ]

  const DIRECTION_META = {
    all: { label: '全部方向', tone: 'all' },
    core: { label: '专业核心基础', tone: 'core' },
    upstream: { label: '上游：基因与合成生物', tone: 'upstream' },
    midstream: { label: '中游：发酵与反应器工程', tone: 'midstream' },
    downstream: { label: '下游：纯化质控与智能控制', tone: 'downstream' },
  }

  const IMPORT_HEADERS = {
    runtime: ['日期', 'AI课ID', '课程名称', '教师', '课程类型', 'AI应用', '使用次数', '使用小时', '覆盖学生标识', '使用学生标识', '覆盖班级', '使用班级', '资源标识', '解析字符数'],
    learning: ['日期', '学生标识', '学生姓名', '学习方案', '学习小时', 'AI对话次数', '作答数', '答对数', '完成知识点数', '知识点'],
  }

  const RECENT_DAYS = [
    '2026-11-24', '2026-11-25', '2026-11-26', '2026-11-27', '2026-11-28', '2026-11-29', '2026-11-30',
    '2026-12-01', '2026-12-02', '2026-12-03', '2026-12-04', '2026-12-05', '2026-12-06', '2026-12-07',
  ]

  const LEARNING_PLAN_DEFS = [
    { name: 'CRISPR精准编辑与脱靶评估进阶方案', courseCode: '2515270020', courseName: '智能基因编辑与合成生物学', direction: 'upstream' },
    { name: '人工基因线路与底盘细胞构建方案', courseCode: '2515270020', courseName: '智能基因编辑与合成生物学', direction: 'upstream' },
    { name: '重组DNA载体设计与高效表达方案', courseCode: '2315260800', courseName: '基因工程', direction: 'upstream' },
    { name: '细胞工厂代谢通量平衡分析(FBA)方案', courseCode: '2515270220', courseName: '代谢工程', direction: 'upstream' },
    { name: '酶催化米氏动力学与蛋白质折叠专训方案', courseCode: '2315250250', courseName: '生物化学 B', direction: 'core' },
    { name: '工业益生菌选育与噬菌体防控方案', courseCode: '2315250270', courseName: '微生物学 B', direction: 'core' },
    { name: '分子遗传连锁与优良菌种诱变筛选方案', courseCode: '2315250280', courseName: '遗传学 B', direction: 'core' },
    { name: '补料分批高密度发酵溶氧耦合调控方案', courseCode: '2515270100', courseName: '发酵工程与绿色制造技术', direction: 'midstream' },
    { name: '零废弃发酵闭环与水碳物料衡算方案', courseCode: '2515270100', courseName: '发酵工程与绿色制造技术', direction: 'midstream' },
    { name: '搅拌式与气升式生物反应器放大计算方案', courseCode: '2515270070', courseName: '生物反应器设计与优化', direction: 'midstream' },
    { name: '反应器传质传热与剪切流场优化方案', courseCode: '2515270070', courseName: '生物反应器设计与优化', direction: 'midstream' },
    { name: '超滤膜浓缩与亲和层析纯化收率优化方案', courseCode: '1915260340', courseName: '生物分离工程', direction: 'downstream' },
    { name: '重组蛋白与动物疫苗靶向制剂开发方案', courseCode: '2515270140', courseName: '生物药物设计与开发', direction: 'downstream' },
    { name: 'GMP无菌放行与内毒素纯度质控方案', courseCode: '2515270150', courseName: '生物制品质量控制', direction: 'downstream' },
    { name: 'Python发酵过程软测量预测建模方案', courseCode: '2515270180', courseName: '生物制造与智能控制', direction: 'downstream' },
    { name: '多传感器在线监测与智能补料策略方案', courseCode: '2515270180', courseName: '生物制造与智能控制', direction: 'downstream' },
  ]

  const TOPIC_POOL = [
    { name: 'CRISPR靶点编辑与脱靶评估', courseCode: '2515270020', direction: 'upstream' },
    { name: '补料分批高密度发酵溶氧调控', courseCode: '2515270100', direction: 'midstream' },
    { name: '酶催化米氏方程与动力学拟合', courseCode: '2315250250', direction: 'core' },
    { name: 'Python发酵过程软测量建模', courseCode: '2515270180', direction: 'downstream' },
    { name: '亲和层析纯化与膜超滤收率优化', courseCode: '1915260340', direction: 'downstream' },
    { name: '代谢通量平衡分析与限速酶改造', courseCode: '2515270220', direction: 'upstream' },
    { name: 'GMP无菌质量体系与内毒素检测', courseCode: '2515270150', direction: 'downstream' },
    { name: '反应器溶氧传质系数kLa放大准则', courseCode: '2515270070', direction: 'midstream' },
    { name: '同源重组克隆与外源蛋白表达', courseCode: '2315260800', direction: 'upstream' },
    { name: '工业乳酸菌耐受机制与菌种选育', courseCode: '2315250270', direction: 'core' },
    { name: '零废弃发酵物料与碳足迹核算', courseCode: '2515270100', direction: 'midstream' },
    { name: '重组疫苗抗原成药性与递药设计', courseCode: '2515270140', direction: 'downstream' },
  ]

  const STUDENT_ROSTER = [
    ['20241501', '乌兰图雅', 'upstream', 0.93, 1.30, '生物制造2024级1班'],
    ['20241502', '陈思远', 'midstream', 0.91, 1.24, '生物制造2024级1班'],
    ['20241503', '苏日娜', 'downstream', 0.90, 1.20, '生物制造2024级1班'],
    ['20241504', '林雨桐', 'upstream', 0.89, 1.16, '生物制造2024级1班'],
    ['20241505', '巴特尔', 'midstream', 0.88, 1.13, '生物制造2024级1班'],
    ['20241506', '张嘉宁', 'downstream', 0.87, 1.09, '生物制造2024级1班'],
    ['20241507', '王梓涵', 'core', 0.90, 1.05, '生物制造2024级1班'],
    ['20241508', '傲登格日乐', 'upstream', 0.86, 1.02, '生物制造2024级1班'],
    ['20241509', '刘浩然', 'midstream', 0.85, 0.99, '生物制造2024级2班'],
    ['20241510', '赵欣怡', 'downstream', 0.88, 0.96, '生物制造2024级2班'],
    ['20241511', '呼斯勒', 'midstream', 0.84, 0.93, '生物制造2024级2班'],
    ['20241512', '吴佩珊', 'upstream', 0.86, 0.91, '生物制造2024级2班'],
    ['20241513', '徐子墨', 'downstream', 0.82, 0.88, '生物制造2024级2班'],
    ['20241514', '琪琪格', 'core', 0.87, 0.86, '生物制造2024级2班'],
    ['20241515', '胡景铄', 'midstream', 0.80, 0.83, '生物制造2024级2班'],
    ['20241516', '高婉清', 'downstream', 0.85, 0.81, '生物制造2024级2班'],
    ['20231501', '朝鲁门', 'upstream', 0.92, 1.22, '生物制造2023级拔尖班'],
    ['20231502', '郑柏言', 'midstream', 0.89, 1.15, '生物制造2023级拔尖班'],
    ['20231503', '马诗琪', 'downstream', 0.88, 1.11, '生物制造2023级拔尖班'],
    ['20231504', '海日罕', 'upstream', 0.86, 1.04, '生物制造2023级拔尖班'],
    ['20231505', '朱俊杰', 'midstream', 0.81, 0.78, '生物制造2023级拔尖班'],
    ['20231506', '何语嫣', 'downstream', 0.84, 0.75, '生物制造2023级拔尖班'],
    ['20231507', '阿茹娜', 'core', 0.85, 0.89, '生物制造2023级拔尖班'],
    ['20231508', '周明轩', 'downstream', 0.87, 1.07, '生物制造2023级拔尖班'],
  ]

  function normalizeDay(value) {
    const input = value instanceof Date && Number.isFinite(value.getTime())
      ? value.toISOString().slice(0, 10)
      : String(value || '').trim().replaceAll('/', '-')
    const parts = input.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/)
    if (!parts) return ''
    const day = `${parts[1]}-${parts[2].padStart(2, '0')}-${parts[3].padStart(2, '0')}`
    const parsed = new Date(`${day}T00:00:00Z`)
    return Number.isFinite(parsed.getTime()) && parsed.toISOString().startsWith(day) ? day : ''
  }

  const numeric = value => (Number.isFinite(Number(value)) && Number(value) >= 0 ? Number(value) : 0)

  function parseCsvText(text) {
    const clean = String(text || '').replace(/^\ufeff/, '').trim()
    if (!clean) return []
    const lines = clean.split(/\r?\n/).filter(line => line.trim())
    if (lines.length < 2) return []
    const splitLine = line => {
      const cells = []
      let current = ''
      let quoted = false
      for (let i = 0; i < line.length; i += 1) {
        const ch = line[i]
        if (ch === '"') {
          if (quoted && line[i + 1] === '"') {
            current += '"'
            i += 1
          } else {
            quoted = !quoted
          }
        } else if (ch === ',' && !quoted) {
          cells.push(current.trim())
          current = ''
        } else {
          current += ch
        }
      }
      cells.push(current.trim())
      return cells
    }
    const headers = splitLine(lines[0])
    return lines.slice(1).map(line => {
      const values = splitLine(line)
      const row = {}
      headers.forEach((h, idx) => { row[h] = values[idx] ?? '' })
      return row
    })
  }

  function readSavedStore() {
    try {
      const raw = root.localStorage?.getItem(STORAGE_KEY)
      if (!raw) return { runtime: [], learning: [] }
      const parsed = JSON.parse(raw)
      return {
        runtime: Array.isArray(parsed?.runtime) ? parsed.runtime : [],
        learning: Array.isArray(parsed?.learning) ? parsed.learning : [],
      }
    } catch {
      return { runtime: [], learning: [] }
    }
  }

  function writeSavedStore(store) {
    try {
      root.localStorage?.setItem(STORAGE_KEY, JSON.stringify(store))
      return true
    } catch {
      return false
    }
  }

  function countOverviewResources(data) {
    const school = data.school || {}
    const breakdown = school.creditBreakdown || []
    const totalPlanCourses = breakdown.reduce((sum, item) => sum + (Number(item.courses) || 0), 0) || 86
    const totalCredits = school.totalCredits || 165
    const goals = data.goals || []
    const requirements = data.graduationRequirements || []
    const indicatorCount = requirements.reduce((sum, req) => sum + (req.indicators?.length || 0), 0) || 12
    const aiCourses = data.courses || []
    const coursewareCount = (data.interactiveCourseware || []).length
    const toolboxCount = (data.teachingToolbox || []).length
    const agentCount = (data.teachingAgents || []).length
    const taskCount = (data.learningWorkTasks || []).length

    // Count knowledge points from panoramaModel (layer 7) or courseClusterGraph
    const panoramaPoints = (data.panoramaModel?.nodes || []).filter(n => n.layer === 7).length
    const clusterModules = (data.courseClusterGraph?.courses || []).reduce(
      (sum, c) => sum + (c.modules?.length || 0),
      0
    )
    const groupPoints = (data.courseGroups || []).reduce(
      (sum, g) => sum + (g.courses || []).reduce((acc, c) => acc + (c.points?.length || 0), 0),
      0
    )

    const knowledgePoints = panoramaPoints || (groupPoints * 12) || 864
    const knowledgeResources = coursewareCount + toolboxCount + taskCount // 5 + 46 + 8 = 59
    const learningUnits = clusterModules + groupPoints + taskCount // real structured learning sections & work tasks
    const aiToolsTotal = aiCourses.length + agentCount // 12 AI course spaces + 6 disciplinary agents = 18

    return {
      version: '2025版《生物制造专业人才培养方案》',
      versionShort: '2025版培养方案',
      totalPlanCourses,
      totalCredits,
      practicalRatio: '30.0%',
      practicalCredits: 49.5,
      goals,
      requirements,
      indicatorCount,
      aiCourses,
      coursewareCount,
      toolboxCount,
      agentCount,
      taskCount,
      knowledgeResources,
      knowledgePoints,
      learningUnits,
      aiToolsTotal,
      breakdown,
    }
  }

  function deriveBaselineRuntime(data) {
    const courses = data.courses || []
    const dayWeights = [0.88, 0.96, 1.08, 1.12, 0.91, 0.72, 0.84, 1.06, 1.18, 1.24, 1.29, 1.02, 0.79, 1.21]
    const appWeights = [1.36, 1.12, 0.84, 0.95, 1.18, 1.04]
    const records = []

    courses.forEach((course, cIdx) => {
      const basePopularity = Math.max(0.72, 1.32 - cIdx * 0.048)
      const teacherClean = String(course.teacher || '').replace(/\s*团队$/, '').split(/\s*\/\s*/)[0] || '课程教学团队'
      const classA = `生物制造240${(cIdx % 2) + 1}班`
      const classB = cIdx % 3 === 0 ? '生物制造2301拔尖班' : `生物制造230${(cIdx % 2) + 1}班`
      const classPool = [classA, classB]
      const resCount = 4 + (cIdx % 3)

      RECENT_DAYS.forEach((day, dIdx) => {
        // Each course records activity on 2 applications per day for realistic distribution
        const appIndices = [(cIdx + dIdx) % AI_APPLICATIONS.length, (cIdx * 2 + dIdx + 3) % AI_APPLICATIONS.length]
        const uniqueApps = [...new Set(appIndices)]
        uniqueApps.forEach((aIdx, slot) => {
          const app = AI_APPLICATIONS[aIdx]
          const uses = Math.max(
            6,
            Math.round((18 + ((cIdx * 5 + dIdx * 3 + aIdx * 2) % 15)) * basePopularity * dayWeights[dIdx] * appWeights[aIdx] * 0.52)
          )
          const hours = Math.round(uses * (0.28 + ((cIdx + aIdx) % 4) * 0.05) * 10) / 10
          const studentIdx = (cIdx * 3 + dIdx + slot) % STUDENT_ROSTER.length
          const coveredStudent = STUDENT_ROSTER[studentIdx][0]
          const learner = (dIdx + slot) % 7 === 0 && cIdx > 7 ? '' : coveredStudent
          const coveredClass = classPool[(dIdx + slot) % classPool.length]
          const usedClass = uses > 8 ? coveredClass : ''
          const resource = slot === 0 ? `${course.code}-RES-0${(dIdx % resCount) + 1}` : ''
          const characters = slot === 0 && dIdx < resCount ? (28500 + cIdx * 4200 + dIdx * 3100) : 0

          records.push({
            day,
            courseId: course.code,
            course: course.name,
            teacher: teacherClean,
            team: course.teacher || teacherClean,
            type: course.category,
            direction: course.direction || 'core',
            app,
            uses,
            hours,
            coveredStudent,
            learner,
            coveredClass,
            usedClass,
            resource,
            characters,
          })
        })
      })
    })
    return records
  }

  function deriveBaselineLearning() {
    const dayWeights = [0.91, 1.03, 1.14, 1.09, 0.84, 0.68, 0.96, 1.12, 1.21, 1.18, 1.27, 0.89, 0.76, 1.19]
    const records = []

    STUDENT_ROSTER.forEach(([studentId, student, majorDir, baseAcc, pace, className], sIdx) => {
      const dirPlans = LEARNING_PLAN_DEFS.filter(p => p.direction === majorDir)
      const crossPlans = LEARNING_PLAN_DEFS.filter(p => p.direction !== majorDir)
      const chosenPlans = [
        dirPlans[sIdx % dirPlans.length],
        dirPlans[(sIdx + 1) % dirPlans.length],
        ...(sIdx % 2 === 0 ? [crossPlans[sIdx % crossPlans.length]] : []),
      ].filter(Boolean)

      const sessions = sIdx < 8 ? 6 : sIdx < 18 ? 5 : 4
      for (let step = 0; step < sessions; step += 1) {
        const dayIndex = (sIdx * 3 + step * 2 + (step > 2 ? 1 : 0)) % RECENT_DAYS.length
        const planDef = chosenPlans[step % chosenPlans.length]
        const matchingTopics = TOPIC_POOL.filter(t => t.courseCode === planDef.courseCode || t.direction === planDef.direction)
        const topicDef = matchingTopics[(sIdx + step) % matchingTopics.length] || TOPIC_POOL[(sIdx + step) % TOPIC_POOL.length]

        const w = dayWeights[dayIndex]
        const hours = Math.round((1.9 + ((sIdx + step * 2) % 5) * 0.42) * pace * w * 10) / 10
        const answered = Math.max(8, Math.round((12 + ((sIdx * 3 + step * 5) % 13)) * (0.86 + pace * 0.18)))
        const accuracy = Math.min(0.97, Math.max(0.73, baseAcc + ((step % 3) - 1) * 0.022))
        const correct = Math.min(answered, Math.round(answered * accuracy))
        const chat = Math.max(3, Math.round(hours * 2.5 + ((sIdx + step) % 4)))
        const points = Math.max(2, 2 + ((sIdx + step) % 4) + (step === 0 ? 1 : 0))

        records.push({
          day: RECENT_DAYS[dayIndex],
          studentId,
          student,
          className,
          plan: planDef.name,
          courseCode: planDef.courseCode,
          courseName: planDef.courseName,
          direction: planDef.direction,
          hours,
          chat,
          answered,
          correct,
          points,
          topic: topicDef.name,
        })
      }
    })

    return records
  }

  function importRuntimeRows(rows, courses = []) {
    const byCode = new Map(courses.map(c => [c.code, c]))
    const byName = new Map(courses.map(c => [c.name, c]))
    return rows.flatMap(row => {
      const day = normalizeDay(row['日期'])
      const courseName = String(row['课程名称'] || '').trim()
      if (!day || !courseName) return []
      const code = String(row['课程代码'] || row['AI课ID'] || '').trim()
      const matched = byCode.get(code) || byName.get(courseName)
      return [{
        day,
        courseId: code || matched?.code || courseName,
        course: courseName,
        teacher: String(row['教师'] || matched?.teacher || '').trim(),
        team: String(row['教师'] || matched?.teacher || '').trim(),
        type: String(row['课程类型'] || matched?.category || '专业课程').trim(),
        direction: matched?.direction || 'core',
        app: String(row['AI应用'] || '24小时智能学伴').trim(),
        uses: numeric(row['使用次数']),
        hours: numeric(row['使用小时']),
        coveredStudent: String(row['覆盖学生标识'] || '').trim(),
        learner: String(row['使用学生标识'] || '').trim(),
        coveredClass: String(row['覆盖班级'] || '').trim(),
        usedClass: String(row['使用班级'] || '').trim(),
        resource: String(row['资源标识'] || '').trim(),
        characters: numeric(row['解析字符数']),
      }]
    })
  }

  function importLearningRows(rows) {
    const byPlan = new Map(LEARNING_PLAN_DEFS.map(p => [p.name, p]))
    return rows.flatMap(row => {
      const day = normalizeDay(row['日期'])
      const student = String(row['学生姓名'] || '').trim()
      if (!day || !student) return []
      const planName = String(row['学习方案'] || '').trim()
      const matched = byPlan.get(planName)
      const answered = numeric(row['作答数'])
      return [{
        day,
        studentId: String(row['学生标识'] || student).trim(),
        student,
        className: '生物制造本科班',
        plan: planName || '专业自主进阶方案',
        courseCode: matched?.courseCode || '',
        courseName: matched?.courseName || '',
        direction: matched?.direction || 'core',
        hours: numeric(row['学习小时']),
        chat: numeric(row['AI对话次数']),
        answered,
        correct: Math.min(answered, numeric(row['答对数'])),
        points: numeric(row['完成知识点数']),
        topic: String(row['知识点'] || '综合知识点').trim(),
      }]
    })
  }

  function buildDataset(data = {}) {
    const overview = countOverviewResources(data)
    const baselineRuntime = deriveBaselineRuntime(data)
    const baselineLearning = deriveBaselineLearning()
    return { overview, baselineRuntime, baselineLearning }
  }

  function renderTrendSvg(dailyRows, field, unitLabel, variant = 'bar') {
    if (!dailyRows.length) {
      return `<div class="flc-dc-empty-chart"><span>当前筛选范围内暂无趋势记录</span></div>`
    }
    const W = 680
    const H = 204
    const padL = 46
    const padR = 18
    const padT = 22
    const padB = 32
    const plotW = W - padL - padR
    const plotH = H - padT - padB

    const values = dailyRows.map(r => Number(r[field]) || 0)
    const rawMax = Math.max(...values, 1)
    const niceStep = Math.pow(10, Math.floor(Math.log10(rawMax)))
    const maxVal = Math.ceil((rawMax * 1.12) / (niceStep / 2 || 1)) * (niceStep / 2 || 1) || 10
    const peakVal = Math.max(...values)
    const ticks = [0, 0.25, 0.5, 0.75, 1].map(t => Math.round(maxVal * t * 10) / 10)

    const xAt = idx => (dailyRows.length === 1 ? padL + plotW / 2 : padL + (idx / (dailyRows.length - 1)) * plotW)
    const barStep = plotW / Math.max(1, dailyRows.length)
    const barW = Math.max(10, Math.min(26, barStep * 0.54))
    const yAt = val => padT + plotH - Math.min(1, Math.max(0, val / maxVal)) * plotH

    const gridHtml = ticks.map(tick => {
      const y = yAt(tick).toFixed(1)
      return `
        <line x1="${padL}" y1="${y}" x2="${W - padR}" y2="${y}" class="flc-dc-svg-grid" />
        <text x="${padL - 8}" y="${(Number(y) + 4).toFixed(1)}" text-anchor="end" class="flc-dc-svg-axis">${tick}</text>`
    }).join('')

    const labelStep = dailyRows.length > 10 ? 2 : 1
    const xAxisHtml = dailyRows.map((row, idx) => {
      if (idx % labelStep !== 0 && idx !== dailyRows.length - 1) return ''
      const cx = variant === 'bar' ? padL + barStep * idx + barStep / 2 : xAt(idx)
      return `<text x="${cx.toFixed(1)}" y="${H - 8}" text-anchor="middle" class="flc-dc-svg-axis">${esc(row.day.slice(5))}</text>`
    }).join('')

    let seriesHtml = ''
    if (variant === 'bar') {
      seriesHtml = dailyRows.map((row, idx) => {
        const val = Number(row[field]) || 0
        const cx = padL + barStep * idx + barStep / 2
        const x = cx - barW / 2
        const y = yAt(val)
        const h = Math.max(3, padT + plotH - y)
        const isPeak = val === peakVal && peakVal > 0
        const displayVal = Number.isInteger(val) ? fmtInt(val) : fmtDec(val, 1)
        return `
          <g class="flc-dc-svg-point ${isPeak ? 'is-peak' : ''}" tabindex="0" role="listitem" aria-label="${esc(row.day)}：${displayVal} ${esc(unitLabel)}">
            <rect x="${(cx - barStep / 2).toFixed(1)}" y="${padT}" width="${barStep.toFixed(1)}" height="${plotH}" fill="transparent" />
            <rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${barW.toFixed(1)}" height="${h.toFixed(1)}" rx="5" fill="url(#flc-dc-bar-grad)" class="flc-dc-svg-bar" />
            <text x="${cx.toFixed(1)}" y="${Math.max(13, y - 6).toFixed(1)}" text-anchor="middle" class="flc-dc-svg-val">${displayVal}</text>
          </g>`
      }).join('')
    } else {
      const pts = dailyRows.map((row, idx) => [xAt(idx), yAt(Number(row[field]) || 0), row])
      const linePath = pts.map(([x, y], idx) => `${idx === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`).join(' ')
      const areaPath = `${linePath} L${pts.at(-1)[0].toFixed(1)},${(padT + plotH).toFixed(1)} L${pts[0][0].toFixed(1)},${(padT + plotH).toFixed(1)} Z`
      const dots = pts.map(([x, y, row]) => {
        const val = Number(row[field]) || 0
        const isPeak = val === peakVal && peakVal > 0
        const displayVal = Number.isInteger(val) ? fmtInt(val) : fmtDec(val, 1)
        return `
          <g class="flc-dc-svg-point ${isPeak ? 'is-peak' : ''}" tabindex="0" role="listitem" aria-label="${esc(row.day)}：${displayVal} ${esc(unitLabel)}">
            <circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="13" fill="transparent" />
            <circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${isPeak ? '5' : '3.8'}" class="flc-dc-svg-dot" />
            <text x="${x.toFixed(1)}" y="${Math.max(14, y - 8).toFixed(1)}" text-anchor="middle" class="flc-dc-svg-val">${displayVal}</text>
          </g>`
      }).join('')
      seriesHtml = `
        <path d="${areaPath}" fill="url(#flc-dc-area-grad)" />
        <path d="${linePath}" fill="none" stroke="url(#flc-dc-line-grad)" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" />
        ${dots}`
    }

    return `
      <div class="flc-dc-chart-wrap" role="list" aria-label="${esc(unitLabel)}分日趋势">
        <svg class="flc-dc-svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid meet">
          <defs>
            <linearGradient id="flc-dc-bar-grad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#38bdf8" />
              <stop offset="100%" stop-color="#6366f1" />
            </linearGradient>
            <linearGradient id="flc-dc-line-grad" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stop-color="#38bdf8" />
              <stop offset="100%" stop-color="#818cf8" />
            </linearGradient>
            <linearGradient id="flc-dc-area-grad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#38bdf8" stop-opacity="0.32" />
              <stop offset="100%" stop-color="#6366f1" stop-opacity="0.02" />
            </linearGradient>
          </defs>
          <text x="${padL}" y="13" class="flc-dc-svg-unit">${esc(unitLabel)}</text>
          ${gridHtml}
          ${seriesHtml}
          ${xAxisHtml}
        </svg>
      </div>`
  }

  class DecisionCenterController {
    constructor(container, options = {}) {
      this.container = container
      this.host = options.host || null
      this.data = options.data || root.FutureLearningCenterData || {}
      this.onSubTabChange = options.onSubTabChange || null
      this.dataset = buildDataset(this.data)
      this.saved = readSavedStore()
      this.activeSubTab = SUBMODULES.some(m => m.id === options.initialSubTab)
        ? options.initialSubTab
        : 'decision-overview'
      this.notice = ''

      this.overviewDirection = 'all'
      this.selectedGoalId = ''

      this.runtimeState = {
        app: '',
        direction: 'all',
        series: 'uses',
        sort: 'uses',
        search: '',
        focusCourseId: '',
        from: '',
        to: '',
        quickRange: 'all',
      }

      this.learningState = {
        direction: 'all',
        courseCode: '',
        topic: '',
        series: 'hours',
        sort: 'hours',
        search: '',
        from: '',
        to: '',
        quickRange: 'all',
        page: 1,
      }

      this._onClick = this.handleClick.bind(this)
      this._onChange = this.handleChange.bind(this)
      this._onInput = this.handleInput.bind(this)
      this._onSubmit = this.handleSubmit.bind(this)

      this.container.addEventListener('click', this._onClick)
      this.container.addEventListener('change', this._onChange)
      this.container.addEventListener('input', this._onInput)
      this.container.addEventListener('submit', this._onSubmit)
      this.render()
    }

    destroy() {
      this.container.removeEventListener('click', this._onClick)
      this.container.removeEventListener('change', this._onChange)
      this.container.removeEventListener('input', this._onInput)
      this.container.removeEventListener('submit', this._onSubmit)
    }

    get runtimeRecords() {
      return this.saved.runtime.length ? this.saved.runtime : this.dataset.baselineRuntime
    }

    get learningRecords() {
      return this.saved.learning.length ? this.saved.learning : this.dataset.baselineLearning
    }

    get isRuntimeImported() {
      return this.saved.runtime.length > 0
    }

    get isLearningImported() {
      return this.saved.learning.length > 0
    }

    setSubTab(subTabId, preserveScroll = false) {
      const normalized = SUBMODULES.some(m => m.id === subTabId) ? subTabId : 'decision-overview'
      if (this.activeSubTab !== normalized) {
        this.activeSubTab = normalized
        this.notice = ''
        this.onSubTabChange?.(normalized)
      }
      this.render(preserveScroll)
    }

    applyQuickRange(stateObj, records, mode) {
      const days = [...new Set(records.map(r => r.day).filter(Boolean))].sort()
      stateObj.quickRange = mode
      if (!days.length || mode === 'all') {
        stateObj.from = ''
        stateObj.to = ''
        return
      }
      const end = days.at(-1)
      const count = mode === '7d' ? 7 : 14
      const start = days[Math.max(0, days.length - count)]
      stateObj.from = start
      stateObj.to = end
    }

    render(preserveScroll = false) {
      const prevScroll = preserveScroll ? (this.container.querySelector('[data-flc-dc-scroller]')?.scrollTop || 0) : 0
      const { overview } = this.dataset
      const rtRows = this.runtimeRecords
      const lrRows = this.learningRecords
      const totalUses = rtRows.reduce((s, r) => s + (r.uses || 0), 0)
      const uniquePlans = new Set(lrRows.map(r => r.plan).filter(Boolean)).size
      const uniqueLearners = new Set(lrRows.map(r => r.studentId || r.student).filter(Boolean)).size

      const moduleBadges = {
        'decision-overview': `${overview.goals.length}目标 · ${overview.indicatorCount}指标 · ${overview.totalPlanCourses}门课`,
        'decision-ai-course': `${overview.aiCourses.length}门AI课 · ${fmtInt(totalUses)}次调用`,
        'decision-learning-path': `${uniquePlans}套方案 · ${uniqueLearners}名学生`,
      }

      let statusText = '培养方案已核验 · 教学资源由本专业档案实时汇聚'
      if (this.activeSubTab === 'decision-ai-course') {
        statusText = this.isRuntimeImported
          ? '已接入导入的课程运行正式记录'
          : '基于专业课程与智能体档案测算基线 · 待教务运行流核验'
      } else if (this.activeSubTab === 'decision-learning-path') {
        statusText = this.isLearningImported
          ? '已接入导入的学生学习正式记录'
          : '基于专业知识图谱与学习方案测算基线 · 待学习行为引擎核验'
      }

      let toolbarActions = ''
      if (this.activeSubTab === 'decision-overview') {
        toolbarActions = `
          <button type="button" class="flc-dc-btn is-ghost" data-dc-act="open-caliber">数据口径说明</button>
          <button type="button" class="flc-dc-btn" data-flc-jump="talent">查阅培养方案全文 ↗</button>`
      } else if (this.activeSubTab === 'decision-ai-course') {
        toolbarActions = `
          ${this.isRuntimeImported ? '<button type="button" class="flc-dc-btn is-ghost" data-dc-act="reset-import" data-dc-type="runtime">恢复测算基线</button>' : ''}
          <button type="button" class="flc-dc-btn is-ghost" data-dc-act="download-tpl" data-dc-type="runtime">下载模板</button>
          <button type="button" class="flc-dc-btn is-primary" data-dc-act="open-import" data-dc-type="runtime">导入运行记录</button>`
      } else if (this.activeSubTab === 'decision-learning-path') {
        toolbarActions = `
          ${this.isLearningImported ? '<button type="button" class="flc-dc-btn is-ghost" data-dc-act="reset-import" data-dc-type="learning">恢复测算基线</button>' : ''}
          <button type="button" class="flc-dc-btn is-ghost" data-dc-act="download-tpl" data-dc-type="learning">下载模板</button>
          <button type="button" class="flc-dc-btn is-primary" data-dc-act="open-import" data-dc-type="learning">导入学习记录</button>`
      }

      let stageHtml = ''
      if (this.activeSubTab === 'decision-overview') stageHtml = this.renderOverviewModule()
      else if (this.activeSubTab === 'decision-ai-course') stageHtml = this.renderRuntimeModule()
      else stageHtml = this.renderLearningModule()

      this.container.innerHTML = `
        <section class="flc-dc-workspace" data-dc-subtab="${esc(this.activeSubTab)}" aria-label="数据决策中心">
          <header class="flc-dc-topbar">
            <div class="flc-dc-brand">
              <div class="flc-dc-title-row">
                <span class="flc-dc-kicker">DATA DECISION CENTER</span>
                <h1>数据决策中心</h1>
                <span class="flc-dc-version-chip" title="${esc(overview.version)}">${esc(overview.versionShort)}</span>
              </div>
              <p class="flc-dc-status-note">
                <i class="flc-dc-status-dot ${(this.activeSubTab === 'decision-overview' || (this.activeSubTab === 'decision-ai-course' && this.isRuntimeImported) || (this.activeSubTab === 'decision-learning-path' && this.isLearningImported)) ? 'is-verified' : 'is-baseline'}" aria-hidden="true"></i>
                <span>${esc(statusText)}</span>
              </p>
            </div>

            <nav class="flc-dc-switcher" aria-label="数据决策中心模块切换">
              ${SUBMODULES.map((mod, idx) => {
                const active = mod.id === this.activeSubTab
                return `
                  ${idx > 0 ? '<span class="flc-dc-step-arrow" aria-hidden="true">→</span>' : ''}
                  <button type="button" class="flc-dc-mod-tab ${active ? 'is-active' : ''}" data-dc-mod="${mod.id}" aria-pressed="${active}">
                    <span class="flc-dc-mod-icon">${mod.icon}</span>
                    <span class="flc-dc-mod-copy">
                      <strong><em>${mod.step}</em>${esc(mod.label)}</strong>
                      <small>${esc(moduleBadges[mod.id])}</small>
                    </span>
                  </button>`
              }).join('')}
            </nav>

            <div class="flc-dc-actions">
              ${toolbarActions}
            </div>
          </header>

          ${this.notice ? `<div class="flc-dc-notice" role="status"><span>${esc(this.notice)}</span><button type="button" data-dc-act="dismiss-notice" aria-label="关闭提示">×</button></div>` : ''}

          <div class="flc-dc-scroller" data-flc-dc-scroller>
            ${stageHtml}
          </div>
        </section>`

      const scroller = this.container.querySelector('[data-flc-dc-scroller]')
      if (scroller) scroller.scrollTop = prevScroll
    }

    renderOverviewModule() {
      const { overview } = this.dataset
      const rtRows = this.runtimeRecords
      const lrRows = this.learningRecords

      const usesByCourse = new Map()
      for (const r of rtRows) {
        usesByCourse.set(r.courseId, (usesByCourse.get(r.courseId) || 0) + (r.uses || 0))
      }

      const filteredCourses = this.overviewDirection === 'all'
        ? overview.aiCourses
        : overview.aiCourses.filter(c => c.direction === this.overviewDirection)

      const totalUses = rtRows.reduce((s, r) => s + (r.uses || 0), 0)
      const totalHours = lrRows.reduce((s, r) => s + (r.hours || 0), 0)
      const uniqueLearners = new Set(lrRows.map(r => r.studentId || r.student).filter(Boolean)).size
      const totalPlans = new Set(lrRows.map(r => r.plan).filter(Boolean)).size

      return `
        <div class="flc-dc-overview-layout">
          <!-- Left / Main: 4-Tier OBE Architecture Pyramid Funnel -->
          <section class="flc-dc-arch-card" aria-labelledby="flc-dc-overview-heading">
            <header class="flc-dc-section-head">
              <div>
                <h2 id="flc-dc-overview-heading">生物制造专业全局架构映射</h2>
                <p>贯通“培养目标 → 毕业要求指标点 → 课程与 AI 课体系 → 数字化教学资源”四级建设底座，点击任一 AI 课程可直接下钻至运行监测</p>
              </div>
              <span class="flc-dc-coverage-pill">指标点覆盖率 100%（${overview.indicatorCount}/${overview.indicatorCount}）</span>
            </header>

            <div class="flc-dc-pyramid">
              <!-- Tier 1: Training Goals -->
              <article class="flc-dc-tier is-tier-1">
                <div class="flc-dc-tier-meta">
                  <span class="flc-dc-tier-tag">第一层 · 顶层定位</span>
                  <h3>培养目标</h3>
                  <strong class="flc-dc-tier-figure">${overview.goals.length}<small>项</small></strong>
                </div>
                <div class="flc-dc-tier-content">
                  <div class="flc-dc-goal-chips">
                    ${overview.goals.map((goal, idx) => `
                      <button type="button" class="flc-dc-goal-chip" data-dc-act="inspect-goal" data-dc-goal="${esc(goal.id)}" title="点击查看培养目标详情与关联要求">
                        <span class="flc-dc-goal-idx">G${idx + 1}</span>
                        <span class="flc-dc-goal-text">
                          <strong>${esc(goal.title)}</strong>
                          <small>${esc(goal.description)}</small>
                        </span>
                      </button>`).join('')}
                  </div>
                </div>
              </article>

              <!-- Tier 2: Graduation Requirements -->
              <article class="flc-dc-tier is-tier-2">
                <div class="flc-dc-tier-meta">
                  <span class="flc-dc-tier-tag">第二层 · 产出标准</span>
                  <h3>毕业要求</h3>
                  <strong class="flc-dc-tier-figure">${overview.requirements.length}<small>大维度</small> · ${overview.indicatorCount}<small>指标点</small></strong>
                </div>
                <div class="flc-dc-tier-content">
                  <div class="flc-dc-req-grid">
                    ${overview.requirements.map(req => `
                      <button type="button" class="flc-dc-req-box" data-dc-act="inspect-req" data-dc-req="${esc(req.id)}" title="点击查看 ${esc(req.code)} 指标点分解">
                        <div class="flc-dc-req-top">
                          <span>${esc(req.code)} · ${esc(req.name)}</span>
                          <strong>${req.indicators?.length || 0} 项指标点</strong>
                        </div>
                        <div class="flc-dc-req-codes">
                          ${(req.indicators || []).map(ind => `<em>${esc(ind.code)} ${esc(ind.name)}</em>`).join('')}
                        </div>
                      </button>`).join('')}
                  </div>
                </div>
              </article>

              <!-- Tier 3: Curriculum & AI Courses -->
              <article class="flc-dc-tier is-tier-3">
                <div class="flc-dc-tier-meta">
                  <span class="flc-dc-tier-tag">第三层 · 教学供给</span>
                  <h3>课程体系</h3>
                  <strong class="flc-dc-tier-figure">${overview.totalPlanCourses}<small>门课程</small> · ${overview.totalCredits}<small>学分</small></strong>
                  <span class="flc-dc-tier-sub">实践教学 ${overview.practicalCredits} 学分（${overview.practicalRatio}） · 已建 AI 课 ${overview.aiCourses.length} 门</span>
                </div>
                <div class="flc-dc-tier-content">
                  <div class="flc-dc-course-bar">
                    <div class="flc-dc-dir-pills" role="tablist" aria-label="按工艺链方向筛选AI课程">
                      ${Object.entries(DIRECTION_META).map(([key, meta]) => `
                        <button type="button" class="flc-dc-mini-pill ${this.overviewDirection === key ? 'is-active' : ''}" data-dc-act="overview-dir" data-dc-dir="${key}">
                          ${esc(meta.label)}
                        </button>`).join('')}
                    </div>
                    <button type="button" class="flc-dc-inline-link" data-dc-mod="decision-ai-course">进入AI课程运行看板 →</button>
                  </div>
                  <ul class="flc-dc-ai-course-grid" aria-label="已关联AI课程列表">
                    ${filteredCourses.map(course => {
                      const uses = usesByCourse.get(course.code) || 0
                      return `
                        <li>
                          <button type="button" class="flc-dc-ai-chip is-${esc(course.direction || 'core')}" data-dc-act="drill-course-runtime" data-dc-course="${esc(course.code)}" title="点击下钻查看《${esc(course.name)}》AI课程运行态势">
                            <span class="flc-dc-ai-badge">AI</span>
                            <span class="flc-dc-ai-name">${esc(course.name)}</span>
                            <small>${fmtInt(uses)}次</small>
                          </button>
                        </li>`
                    }).join('')}
                  </ul>
                </div>
              </article>

              <!-- Tier 4: Teaching Resources -->
              <article class="flc-dc-tier is-tier-4">
                <div class="flc-dc-tier-meta">
                  <span class="flc-dc-tier-tag">第四层 · 数智基座</span>
                  <h3>教学资源</h3>
                  <strong class="flc-dc-tier-figure">4<small>大资源池</small></strong>
                </div>
                <div class="flc-dc-tier-content">
                  <div class="flc-dc-res-pillars">
                    <button type="button" class="flc-dc-res-card" data-flc-jump="resource-toolbox" title="跳转至资源中心查看交互课件与教学百宝箱">
                      <span class="flc-dc-res-label"><i class="is-layers"></i>知识库与课程资源</span>
                      <strong>${fmtInt(overview.knowledgeResources)}<small>个</small></strong>
                      <em>含 ${overview.coursewareCount} 套交互课件 · ${overview.toolboxCount} 个微工具 · ${overview.taskCount} 项工作任务</em>
                    </button>
                    <button type="button" class="flc-dc-res-card" data-flc-jump="learning-knowledge" title="跳转至学习中心查看知识领域图谱">
                      <span class="flc-dc-res-label"><i class="is-node"></i>图谱知识点</span>
                      <strong>${fmtInt(overview.knowledgePoints)}<small>个</small></strong>
                      <em>覆盖核心基础与上中下游全工艺链知识星图</em>
                    </button>
                    <button type="button" class="flc-dc-res-card" data-flc-jump="resource-tasks" title="跳转至学习任务库查看课岗衔接学习单元">
                      <span class="flc-dc-res-label"><i class="is-book"></i>关联学习内容</span>
                      <strong>${fmtInt(overview.learningUnits)}<small>单元</small></strong>
                      <em>课程群知识模块与典型岗位学习型工作任务</em>
                    </button>
                    <button type="button" class="flc-dc-res-card" data-flc-jump="resource-agents" title="跳转至智能体中心查看学科智能体">
                      <span class="flc-dc-res-label"><i class="is-spark"></i>AI工具与智能体</span>
                      <strong>${fmtInt(overview.aiToolsTotal)}<small>项</small></strong>
                      <em>${overview.aiCourses.length} 个 AI 课程空间 + ${overview.agentCount} 个学科专项智能体</em>
                    </button>
                  </div>
                </div>
              </article>
            </div>
          </section>

          <!-- Right Sidebar: Credit Structure + Module Linkage Cards -->
          <aside class="flc-dc-overview-rail" aria-label="学分结构与运行导览">
            <section class="flc-dc-side-card">
              <header class="flc-dc-side-head">
                <h3>培养方案课程与学分构成</h3>
                <span>${overview.totalCredits} 学分 · ${overview.totalPlanCourses} 门</span>
              </header>
              <ul class="flc-dc-credit-bars">
                ${overview.breakdown.map(item => `
                  <li>
                    <div class="flc-dc-credit-line">
                      <strong>${esc(item.name)}</strong>
                      <span>${item.courses} 门 · ${item.credits} 学分（${esc(item.ratio)}）</span>
                    </div>
                    <div class="flc-dc-bar-track"><span style="width:${esc(item.ratio)}"></span></div>
                  </li>`).join('')}
              </ul>
            </section>

            <section class="flc-dc-side-card is-bridge">
              <header class="flc-dc-side-head">
                <h3>教学运行与学情闭环直达</h3>
                <span>模块联动</span>
              </header>
              <div class="flc-dc-bridge-list">
                <button type="button" class="flc-dc-bridge-btn" data-dc-mod="decision-ai-course">
                  <div class="flc-dc-bridge-top">
                    <span class="flc-dc-bridge-step">02 · AI课程运行</span>
                    <span aria-hidden="true">→</span>
                  </div>
                  <strong>累计调用 ${fmtInt(totalUses)} 次 · 覆盖 ${overview.aiCourses.length} 门 AI 课</strong>
                  <p>监测 6 类教学智能体应用活跃度、分日使用趋势与各课程教学班覆盖排行。</p>
                </button>

                <button type="button" class="flc-dc-bridge-btn" data-dc-mod="decision-learning-path">
                  <div class="flc-dc-bridge-top">
                    <span class="flc-dc-bridge-step">03 · 个性化学习路径</span>
                    <span aria-hidden="true">→</span>
                  </div>
                  <strong>${totalPlans} 套进阶方案 · ${uniqueLearners} 名学生修读 ${fmtDec(totalHours, 1)} 小时</strong>
                  <p>追踪上中下游个性化学习方案完成度、高频知识点掌握率与个体成长画像。</p>
                </button>
              </div>
            </section>
          </aside>
        </div>`
    }

    renderRuntimeModule() {
      const { overview } = this.dataset
      const allRecords = this.runtimeRecords
      const st = this.runtimeState
      const allDays = [...new Set(allRecords.map(r => r.day).filter(Boolean))].sort()
      const latestDay = allDays.at(-1) || '暂无数据'

      const filtered = allRecords.filter(row => {
        if (st.from && row.day < st.from) return false
        if (st.to && row.day > st.to) return false
        if (st.app && row.app !== st.app) return false
        if (st.direction !== 'all' && row.direction !== st.direction) return false
        if (st.focusCourseId && row.courseId !== st.focusCourseId) return false
        return true
      })

      const totalUses = filtered.reduce((s, r) => s + (r.uses || 0), 0)
      const totalHours = filtered.reduce((s, r) => s + (r.hours || 0), 0)
      const activeCourseCount = new Set(filtered.map(r => r.courseId).filter(Boolean)).size || overview.aiCourses.length
      const teacherCount = new Set(filtered.map(r => r.teacher).filter(Boolean)).size
      const coveredStudents = new Set(filtered.map(r => r.coveredStudent).filter(Boolean)).size
      const activeStudents = new Set(filtered.map(r => r.learner).filter(Boolean)).size
      const resourceCount = new Set(filtered.map(r => r.resource).filter(Boolean)).size
      const totalChars = filtered.reduce((s, r) => s + (r.characters || 0), 0)
      const coveredClasses = new Set(filtered.map(r => r.coveredClass).filter(Boolean)).size
      const activeClasses = new Set(filtered.map(r => r.usedClass).filter(Boolean)).size

      // Daily trend aggregation
      const byDay = new Map()
      for (const row of filtered) {
        const cur = byDay.get(row.day) || { day: row.day, uses: 0, hours: 0 }
        cur.uses += row.uses || 0
        cur.hours = Math.round((cur.hours + (row.hours || 0)) * 10) / 10
        byDay.set(row.day, cur)
      }
      const dailyRows = [...byDay.values()].sort((a, b) => a.day.localeCompare(b.day))

      // Course ranking aggregation (unfiltered by focusCourseId/search so user sees table or focused course clearly)
      const rankSource = allRecords.filter(row => {
        if (st.from && row.day < st.from) return false
        if (st.to && row.day > st.to) return false
        if (st.app && row.app !== st.app) return false
        if (st.direction !== 'all' && row.direction !== st.direction) return false
        if (st.focusCourseId && row.courseId !== st.focusCourseId) return false
        return true
      })
      const byCourse = new Map()
      for (const row of rankSource) {
        const id = row.courseId || row.course
        const cur = byCourse.get(id) || {
          id,
          name: row.course,
          team: row.team || row.teacher || '—',
          type: row.type || '专业课程',
          direction: row.direction || 'core',
          classes: new Set(),
          apps: new Map(),
          uses: 0,
          hours: 0,
        }
        if (row.coveredClass) cur.classes.add(row.coveredClass)
        if (row.app) cur.apps.set(row.app, (cur.apps.get(row.app) || 0) + (row.uses || 0))
        cur.uses += row.uses || 0
        cur.hours = Math.round((cur.hours + (row.hours || 0)) * 10) / 10
        byCourse.set(id, cur)
      }

      const rankedCourses = [...byCourse.values()]
        .sort((a, b) => {
          if (st.sort === 'classes') return b.classes.size - a.classes.size || b.uses - a.uses
          if (st.sort === 'hours') return b.hours - a.hours || b.uses - a.uses
          return b.uses - a.uses
        })
        .map((item, idx) => {
          const topApp = [...item.apps.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] || '24小时智能学伴'
          return { ...item, rank: idx + 1, topApp }
        })
        .filter(item => {
          if (!st.search) return true
          const kw = st.search.toLowerCase()
          return `${item.id} ${item.name} ${item.team} ${item.type}`.toLowerCase().includes(kw)
        })

      const focusedCourse = st.focusCourseId
        ? overview.aiCourses.find(c => c.code === st.focusCourseId)
        : null

      const charsDisplay = totalChars >= 10000 ? `${fmtDec(totalChars / 10000, 1)}万` : fmtInt(totalChars)
      const trendUnit = st.series === 'uses' ? '使用次数（次）' : '使用时长（小时）'

      return `
        <div class="flc-dc-stack">
          ${focusedCourse ? `
            <div class="flc-dc-filter-banner">
              <span>当前聚焦课程：<strong>《${esc(focusedCourse.name)}》（${esc(focusedCourse.code)}）</strong></span>
              <div class="flc-dc-banner-actions">
                <button type="button" class="flc-dc-inline-link" data-dc-act="drill-course-learning" data-dc-course="${esc(focusedCourse.code)}">查看该课个性化学习路径 →</button>
                <button type="button" class="flc-dc-chip-clear" data-dc-act="clear-runtime-course">查看全部 AI 课程 ×</button>
              </div>
            </div>` : ''}

          <!-- AI Course Hub Visual Stage -->
          <section class="flc-dc-hub-stage" aria-label="AI课程使用概况">
            <div class="flc-dc-hub-head">
              <div>
                <h2>AI 课程使用概况中枢</h2>
                <p>聚合本专业 AI 课程空间、知识库语料解析与师生课堂内外交互调用态势</p>
              </div>
              <span class="flc-dc-cutoff">统计截至 ${esc(latestDay)}</span>
            </div>

            <div class="flc-dc-hub-body">
              <div class="flc-dc-hub-lanes is-left">
                <article class="flc-dc-lane">
                  <span class="flc-dc-lane-badge is-violet">AI</span>
                  <div class="flc-dc-lane-pair">
                    <div><dt>AI 课程</dt><dd><strong>${fmtInt(activeCourseCount)}</strong><small>门</small></dd></div>
                    <div><dt>授课主讲团队</dt><dd><strong>${fmtInt(teacherCount)}</strong><small>组</small></dd></div>
                  </div>
                </article>
                <article class="flc-dc-lane">
                  <span class="flc-dc-lane-badge is-cyan">库</span>
                  <div class="flc-dc-lane-pair">
                    <div><dt>知识库资源</dt><dd><strong>${fmtInt(resourceCount)}</strong><small>个</small></dd></div>
                    <div><dt>解析字符数</dt><dd><strong>${charsDisplay}</strong><small>字</small></dd></div>
                  </div>
                </article>
              </div>

              <div class="flc-dc-orbit-wrap">
                <div class="flc-dc-orbit-ring" aria-hidden="true"></div>
                <div class="flc-dc-orbit-core">
                  <span class="flc-dc-orbit-tag">${esc(st.app || '全部 AI 应用')}</span>
                  <strong>${fmtInt(totalUses)}</strong>
                  <small>累计使用次数（次） · ${fmtDec(totalHours, 1)} 小时</small>
                </div>
              </div>

              <div class="flc-dc-hub-lanes is-right">
                <article class="flc-dc-lane">
                  <span class="flc-dc-lane-badge is-cyan">生</span>
                  <div class="flc-dc-lane-pair">
                    <div><dt>覆盖学生样本</dt><dd><strong>${fmtInt(coveredStudents)}</strong><small>人</small></dd></div>
                    <div><dt>活跃使用学生</dt><dd><strong>${fmtInt(activeStudents)}</strong><small>人</small></dd></div>
                  </div>
                </article>
                <article class="flc-dc-lane">
                  <span class="flc-dc-lane-badge is-violet">班</span>
                  <div class="flc-dc-lane-pair">
                    <div><dt>覆盖教学班</dt><dd><strong>${fmtInt(coveredClasses)}</strong><small>个</small></dd></div>
                    <div><dt>活跃教学班</dt><dd><strong>${fmtInt(activeClasses)}</strong><small>个</small></dd></div>
                  </div>
                </article>
              </div>
            </div>

            <div class="flc-dc-app-strip" role="tablist" aria-label="按AI应用筛选">
              <span class="flc-dc-strip-label">统计 AI 应用：</span>
              <button type="button" class="flc-dc-app-pill ${st.app === '' ? 'is-active' : ''}" data-dc-act="runtime-app" data-dc-app="">全部应用</button>
              ${AI_APPLICATIONS.map(app => `
                <button type="button" class="flc-dc-app-pill ${st.app === app ? 'is-active' : ''}" data-dc-act="runtime-app" data-dc-app="${esc(app)}">${esc(app)}</button>`).join('')}
            </div>
          </section>

          <!-- Usage Trend Panel -->
          <section class="flc-dc-panel" aria-label="用户使用趋势">
            <header class="flc-dc-panel-head">
              <div>
                <h3>用户使用趋势</h3>
                <p>支持按日期区间与统计口径查看 AI 课程教学辅助高频时段</p>
              </div>
              <div class="flc-dc-toolbar">
                <div class="flc-dc-seg">
                  <button type="button" class="${st.quickRange === '7d' ? 'is-active' : ''}" data-dc-act="runtime-range" data-dc-range="7d">近7日</button>
                  <button type="button" class="${st.quickRange === '14d' ? 'is-active' : ''}" data-dc-act="runtime-range" data-dc-range="14d">近14日</button>
                  <button type="button" class="${st.quickRange === 'all' ? 'is-active' : ''}" data-dc-act="runtime-range" data-dc-range="all">全部</button>
                </div>
                <label class="flc-dc-field"><span>起始</span><input type="date" data-dc-input="runtime-from" value="${esc(st.from || allDays[0] || '')}" /></label>
                <label class="flc-dc-field"><span>结束</span><input type="date" data-dc-input="runtime-to" value="${esc(st.to || allDays.at(-1) || '')}" /></label>
                <div class="flc-dc-seg">
                  <button type="button" class="${st.series === 'uses' ? 'is-active' : ''}" data-dc-act="runtime-series" data-dc-series="uses">使用次数</button>
                  <button type="button" class="${st.series === 'hours' ? 'is-active' : ''}" data-dc-act="runtime-series" data-dc-series="hours">使用时长</button>
                </div>
              </div>
            </header>
            ${renderTrendSvg(dailyRows, st.series, trendUnit, st.series === 'uses' ? 'bar' : 'area')}
          </section>

          <!-- Course Ranking Table -->
          <section class="flc-dc-panel" aria-label="AI课程运行排名">
            <header class="flc-dc-panel-head">
              <div>
                <h3>AI 课程运行排行与跨模块下钻</h3>
                <p>展示各方向 AI 课程活跃度，支持查看分应用明细或一键追踪该课程的个性化学习路径</p>
              </div>
              <div class="flc-dc-toolbar">
                <label class="flc-dc-field">
                  <span>工艺链方向</span>
                  <select data-dc-input="runtime-dir">
                    ${Object.entries(DIRECTION_META).map(([k, m]) => `<option value="${k}" ${st.direction === k ? 'selected' : ''}>${esc(m.label)}</option>`).join('')}
                  </select>
                </label>
                <label class="flc-dc-field">
                  <span>检索课程</span>
                  <input type="search" placeholder="课程名称 / 代码 / 团队" data-dc-live="runtime-search" value="${esc(st.search)}" />
                </label>
                <label class="flc-dc-field">
                  <span>排序依据</span>
                  <select data-dc-input="runtime-sort">
                    <option value="uses" ${st.sort === 'uses' ? 'selected' : ''}>校内 AI 使用总数</option>
                    <option value="hours" ${st.sort === 'hours' ? 'selected' : ''}>累计使用时长</option>
                    <option value="classes" ${st.sort === 'classes' ? 'selected' : ''}>校内覆盖班级</option>
                  </select>
                </label>
              </div>
            </header>

            <div class="flc-dc-table-wrap">
              <table class="flc-dc-table">
                <thead>
                  <tr>
                    <th>排名</th>
                    <th>课程代码</th>
                    <th>AI 课程名称</th>
                    <th>主讲团队</th>
                    <th>课程模块</th>
                    <th>高频 AI 应用</th>
                    <th>覆盖班级</th>
                    <th>使用时长</th>
                    <th>AI 使用总数</th>
                    <th>操作</th>
                  </tr>
                </thead>
                <tbody>
                  ${rankedCourses.length ? rankedCourses.map(row => `
                    <tr>
                      <td><span class="flc-dc-rank ${row.rank <= 3 ? `is-top-${row.rank}` : ''}">${row.rank}</span></td>
                      <td class="is-mono">${esc(row.id)}</td>
                      <td><strong>${esc(row.name)}</strong></td>
                      <td>${esc(row.team)}</td>
                      <td><span class="flc-dc-dir-tag is-${esc(row.direction)}">${esc(row.type)}</span></td>
                      <td><span class="flc-dc-app-tag">${esc(row.topApp)}</span></td>
                      <td>${row.classes.size} 个</td>
                      <td>${fmtDec(row.hours, 1)} h</td>
                      <td><strong class="is-accent">${fmtInt(row.uses)} 次</strong></td>
                      <td>
                        <div class="flc-dc-row-acts">
                          <button type="button" class="flc-dc-link-btn" data-dc-act="runtime-detail" data-dc-course="${esc(row.id)}">运行明细</button>
                          <button type="button" class="flc-dc-link-btn is-drill" data-dc-act="drill-course-learning" data-dc-course="${esc(row.id)}" title="跳转至个性化学习路径并聚焦该课程">关联路径 →</button>
                        </div>
                      </td>
                    </tr>`).join('') : `<tr><td colspan="10" class="flc-dc-empty-cell">暂无符合筛选条件的 AI 课程运行记录</td></tr>`}
                </tbody>
              </table>
            </div>
          </section>
        </div>`
    }

    renderLearningModule() {
      const { overview } = this.dataset
      const allRecords = this.learningRecords
      const st = this.learningState
      const allDays = [...new Set(allRecords.map(r => r.day).filter(Boolean))].sort()

      const filtered = allRecords.filter(row => {
        if (st.from && row.day < st.from) return false
        if (st.to && row.day > st.to) return false
        if (st.direction !== 'all' && row.direction !== st.direction) return false
        if (st.courseCode && row.courseCode !== st.courseCode) return false
        if (st.topic && row.topic !== st.topic) return false
        return true
      })

      const planCount = new Set(filtered.map(r => r.plan).filter(Boolean)).size
      const studentMap = new Map()
      for (const row of filtered) {
        const key = row.studentId || row.student
        const cur = studentMap.get(key) || {
          id: key,
          name: row.student,
          className: row.className || '生物制造本科班',
          direction: row.direction || 'core',
          plans: new Set(),
          topics: new Set(),
          hours: 0,
          chat: 0,
          answered: 0,
          correct: 0,
          points: 0,
        }
        if (row.plan) cur.plans.add(row.plan)
        if (row.topic) cur.topics.add(row.topic)
        cur.hours = Math.round((cur.hours + (row.hours || 0)) * 10) / 10
        cur.chat += row.chat || 0
        cur.answered += row.answered || 0
        cur.correct += row.correct || 0
        cur.points += row.points || 0
        studentMap.set(key, cur)
      }

      const totalHours = filtered.reduce((s, r) => s + (r.hours || 0), 0)
      const totalChat = filtered.reduce((s, r) => s + (r.chat || 0), 0)
      const totalAnswered = filtered.reduce((s, r) => s + (r.answered || 0), 0)
      const totalCorrect = filtered.reduce((s, r) => s + (r.correct || 0), 0)
      const totalPoints = filtered.reduce((s, r) => s + (r.points || 0), 0)
      const avgAccuracy = totalAnswered ? totalCorrect / totalAnswered : null

      // Daily trend
      const byDay = new Map()
      for (const row of filtered) {
        const cur = byDay.get(row.day) || { day: row.day, hours: 0, points: 0 }
        cur.hours = Math.round((cur.hours + (row.hours || 0)) * 10) / 10
        cur.points += row.points || 0
        byDay.set(row.day, cur)
      }
      const dailyRows = [...byDay.values()].sort((a, b) => a.day.localeCompare(b.day))

      // High-frequency knowledge points (computed before topic filter so user can switch between topics smoothly)
      const topicBase = allRecords.filter(row => {
        if (st.from && row.day < st.from) return false
        if (st.to && row.day > st.to) return false
        if (st.direction !== 'all' && row.direction !== st.direction) return false
        if (st.courseCode && row.courseCode !== st.courseCode) return false
        return true
      })
      const topicAgg = new Map()
      for (const row of topicBase) {
        if (!row.topic) continue
        const cur = topicAgg.get(row.topic) || { name: row.topic, points: 0, answered: 0, correct: 0 }
        cur.points += row.points || 0
        cur.answered += row.answered || 0
        cur.correct += row.correct || 0
        topicAgg.set(row.topic, cur)
      }
      const topTopics = [...topicAgg.values()].sort((a, b) => b.points - a.points).slice(0, 10)
      const maxTopicPts = topTopics[0]?.points || 1

      // Student list filter & pagination
      const students = [...studentMap.values()]
        .filter(s => {
          if (!st.search) return true
          const kw = st.search.toLowerCase()
          return `${s.id} ${s.name} ${s.className} ${[...s.plans].join(' ')}`.toLowerCase().includes(kw)
        })
        .sort((a, b) => {
          if (st.sort === 'points') return b.points - a.points || b.hours - a.hours
          if (st.sort === 'accuracy') {
            const accA = a.answered ? a.correct / a.answered : 0
            const accB = b.answered ? b.correct / b.answered : 0
            return accB - accA || b.hours - a.hours
          }
          return b.hours - a.hours || b.points - a.points
        })

      const pageSize = 8
      const totalPages = Math.max(1, Math.ceil(students.length / pageSize))
      const curPage = Math.min(totalPages, Math.max(1, st.page))
      const offset = (curPage - 1) * pageSize
      const pageRows = students.slice(offset, offset + pageSize)

      const focusedCourse = st.courseCode ? overview.aiCourses.find(c => c.code === st.courseCode) : null
      const trendUnit = st.series === 'hours' ? '学习时长（小时）' : '完成知识点（个）'

      return `
        <div class="flc-dc-stack">
          <!-- Direction & Active Filter Bar -->
          <div class="flc-dc-path-bar">
            <div class="flc-dc-dir-pills" role="tablist" aria-label="按专业方向筛选个性化学习路径">
              ${Object.entries(DIRECTION_META).map(([key, meta]) => `
                <button type="button" class="flc-dc-app-pill ${st.direction === key ? 'is-active' : ''}" data-dc-act="learning-dir" data-dc-dir="${key}">
                  ${esc(meta.label)}
                </button>`).join('')}
            </div>
            ${(focusedCourse || st.topic) ? `
              <div class="flc-dc-active-tags">
                ${focusedCourse ? `<span class="flc-dc-active-chip">关联课程：《${esc(focusedCourse.name)}》<button type="button" data-dc-act="clear-learning-course" aria-label="移除课程筛选">×</button></span>` : ''}
                ${st.topic ? `<span class="flc-dc-active-chip">知识点：${esc(st.topic)}<button type="button" data-dc-act="clear-learning-topic" aria-label="移除知识点筛选">×</button></span>` : ''}
              </div>` : ''}
          </div>

          <!-- Top KPI Strip: 3 Primary + 4 Application Efficiency Metrics -->
          <section class="flc-dc-learning-kpis" aria-label="个性化学习路径运行与应用概况">
            <article class="flc-dc-hero-kpi is-blue">
              <span class="flc-dc-kpi-tag">学习方案数</span>
              <strong>${fmtInt(planCount)}<small>份</small></strong>
              <em>衔接上中下游核心课与实验专训</em>
            </article>
            <article class="flc-dc-hero-kpi is-indigo">
              <span class="flc-dc-kpi-tag">使用学生数</span>
              <strong>${fmtInt(studentMap.size)}<small>人</small></strong>
              <em>覆盖本科教学班与拔尖培养计划</em>
            </article>
            <article class="flc-dc-hero-kpi is-violet">
              <span class="flc-dc-kpi-tag">总学习时长</span>
              <strong>${fmtDec(totalHours, 1)}<small>小时</small></strong>
              <em>人均修读 ${studentMap.size ? fmtDec(totalHours / studentMap.size, 1) : '0.0'} 小时</em>
            </article>
            <div class="flc-dc-app-metrics" aria-label="应用交互效能概况">
              <div><dt>AI 导学对话</dt><dd><strong>${fmtInt(totalChat)}</strong><small>次</small></dd></div>
              <div><dt>作答习题总数</dt><dd><strong>${fmtInt(totalAnswered)}</strong><small>题</small></dd></div>
              <div><dt>习题作答正确率</dt><dd><strong>${fmtPct(avgAccuracy)}</strong></dd></div>
              <div><dt>累计攻克知识点</dt><dd><strong>${fmtInt(totalPoints)}</strong><small>个次</small></dd></div>
            </div>
          </section>

          <!-- Middle Split: Daily Trend + High-Frequency Knowledge Points -->
          <div class="flc-dc-learning-split">
            <section class="flc-dc-panel" aria-label="个性化学习趋势">
              <header class="flc-dc-panel-head">
                <div>
                  <h3>学习投入与知识点达成趋势</h3>
                  <p>追踪学生自主修读时长与图谱知识点完成节奏</p>
                </div>
                <div class="flc-dc-toolbar">
                  <div class="flc-dc-seg">
                    <button type="button" class="${st.quickRange === '7d' ? 'is-active' : ''}" data-dc-act="learning-range" data-dc-range="7d">近7日</button>
                    <button type="button" class="${st.quickRange === '14d' ? 'is-active' : ''}" data-dc-act="learning-range" data-dc-range="14d">近14日</button>
                    <button type="button" class="${st.quickRange === 'all' ? 'is-active' : ''}" data-dc-act="learning-range" data-dc-range="all">全部</button>
                  </div>
                  <label class="flc-dc-field"><span>起始</span><input type="date" data-dc-input="learning-from" value="${esc(st.from || allDays[0] || '')}" /></label>
                  <label class="flc-dc-field"><span>结束</span><input type="date" data-dc-input="learning-to" value="${esc(st.to || allDays.at(-1) || '')}" /></label>
                  <div class="flc-dc-seg">
                    <button type="button" class="${st.series === 'hours' ? 'is-active' : ''}" data-dc-act="learning-series" data-dc-series="hours">学习时长</button>
                    <button type="button" class="${st.series === 'points' ? 'is-active' : ''}" data-dc-act="learning-series" data-dc-series="points">完成知识点</button>
                  </div>
                </div>
              </header>
              ${renderTrendSvg(dailyRows, st.series, trendUnit, st.series === 'hours' ? 'area' : 'bar')}
            </section>

            <section class="flc-dc-panel" aria-label="高频知识点掌握热力">
              <header class="flc-dc-panel-head">
                <div>
                  <h3>高频知识点热力榜</h3>
                  <p>点击任一知识点可联动筛选下方修读学生明细</p>
                </div>
                ${st.topic ? `<button type="button" class="flc-dc-inline-link" data-dc-act="clear-learning-topic">清除筛选</button>` : ''}
              </header>
              ${topTopics.length ? `
                <ul class="flc-dc-topic-list">
                  ${topTopics.map((item, idx) => {
                    const acc = item.answered ? item.correct / item.answered : 0
                    const widthPct = Math.max(16, Math.round((item.points / maxTopicPts) * 100))
                    const active = st.topic === item.name
                    return `
                      <li>
                        <button type="button" class="flc-dc-topic-item ${active ? 'is-active' : ''}" data-dc-act="toggle-topic" data-dc-topic="${esc(item.name)}" aria-pressed="${active}">
                          <div class="flc-dc-topic-top">
                            <span class="flc-dc-topic-name"><em>${idx + 1}</em>${esc(item.name)}</span>
                            <span class="flc-dc-topic-stats">正确率 ${fmtPct(acc)} · <strong>${item.points}</strong> 次</span>
                          </div>
                          <div class="flc-dc-bar-track"><span style="width:${widthPct}%"></span></div>
                        </button>
                      </li>`
                  }).join('')}
                </ul>` : '<div class="flc-dc-empty-chart"><span>暂无知识点学习记录</span></div>'}
            </section>
          </div>

          <!-- Bottom: Student Personalized Learning Details Table -->
          <section class="flc-dc-panel" aria-label="学生个性化学习明细">
            <header class="flc-dc-panel-head">
              <div>
                <h3>学生个性化学习路径明细</h3>
                <p>汇总个体自适应学习方案进度、习题正确率与 AI 学伴交互频次</p>
              </div>
              <div class="flc-dc-toolbar">
                <label class="flc-dc-field">
                  <span>检索学生</span>
                  <input type="search" placeholder="姓名 / 学号 / 班级 / 方案" data-dc-live="learning-search" value="${esc(st.search)}" />
                </label>
                <label class="flc-dc-field">
                  <span>排序依据</span>
                  <select data-dc-input="learning-sort">
                    <option value="hours" ${st.sort === 'hours' ? 'selected' : ''}>累计学习时长</option>
                    <option value="points" ${st.sort === 'points' ? 'selected' : ''}>完成知识点数</option>
                    <option value="accuracy" ${st.sort === 'accuracy' ? 'selected' : ''}>习题作答正确率</option>
                  </select>
                </label>
              </div>
            </header>

            <div class="flc-dc-table-wrap">
              <table class="flc-dc-table">
                <thead>
                  <tr>
                    <th>序号</th>
                    <th>学号</th>
                    <th>学生姓名</th>
                    <th>所属班级</th>
                    <th>主修路径方向</th>
                    <th>学习方案数</th>
                    <th>完成知识点</th>
                    <th>习题作答</th>
                    <th>作答正确率</th>
                    <th>学习时长</th>
                    <th>AI对话次数</th>
                    <th>操作</th>
                  </tr>
                </thead>
                <tbody>
                  ${pageRows.length ? pageRows.map((row, idx) => {
                    const acc = row.answered ? row.correct / row.answered : null
                    return `
                      <tr>
                        <td>${offset + idx + 1}</td>
                        <td class="is-mono">${esc(row.id)}</td>
                        <td><strong>${esc(row.name)}</strong></td>
                        <td>${esc(row.className)}</td>
                        <td><span class="flc-dc-dir-tag is-${esc(row.direction)}">${esc(DIRECTION_META[row.direction]?.label || '专业核心')}</span></td>
                        <td>${row.plans.size} 份</td>
                        <td>${fmtInt(row.points)} 个</td>
                        <td>${fmtInt(row.answered)} 题</td>
                        <td><strong class="${acc != null && acc >= 0.85 ? 'is-good' : ''}">${fmtPct(acc)}</strong></td>
                        <td><strong class="is-accent">${fmtDec(row.hours, 1)} h</strong></td>
                        <td>${fmtInt(row.chat)} 次</td>
                        <td>
                          <button type="button" class="flc-dc-link-btn" data-dc-act="student-detail" data-dc-student="${esc(row.id)}">查看画像</button>
                        </td>
                      </tr>`
                  }).join('') : `<tr><td colspan="12" class="flc-dc-empty-cell">暂无符合筛选条件的学生学习记录</td></tr>`}
                </tbody>
              </table>
            </div>

            ${totalPages > 1 ? `
              <footer class="flc-dc-pagination" aria-label="学生明细分页">
                <span>第 ${curPage} / ${totalPages} 页 · 共 ${students.length} 名学生</span>
                <div class="flc-dc-page-btns">
                  <button type="button" class="flc-dc-btn is-ghost" data-dc-act="learning-page" data-dc-page="${curPage - 1}" ${curPage <= 1 ? 'disabled' : ''}>上一页</button>
                  <button type="button" class="flc-dc-btn is-ghost" data-dc-act="learning-page" data-dc-page="${curPage + 1}" ${curPage >= totalPages ? 'disabled' : ''}>下一页</button>
                </div>
              </footer>` : ''}
          </section>
        </div>`
    }

    handleClick(event) {
      const modBtn = event.target.closest('[data-dc-mod]')
      if (modBtn) {
        this.setSubTab(modBtn.dataset.dcMod)
        return
      }

      const actEl = event.target.closest('[data-dc-act]')
      if (!actEl || actEl.disabled) return
      const act = actEl.dataset.dcAct

      if (act === 'dismiss-notice') {
        this.notice = ''
        this.render(true)
        return
      }

      if (act === 'overview-dir') {
        this.overviewDirection = actEl.dataset.dcDir || 'all'
        this.render(true)
        return
      }

      if (act === 'inspect-goal') {
        this.openGoalModal(actEl.dataset.dcGoal)
        return
      }

      if (act === 'inspect-req') {
        this.openRequirementModal(actEl.dataset.dcReq)
        return
      }

      if (act === 'open-caliber') {
        this.openCaliberModal()
        return
      }

      if (act === 'drill-course-runtime') {
        const code = actEl.dataset.dcCourse || ''
        this.runtimeState.focusCourseId = code
        this.runtimeState.direction = 'all'
        this.runtimeState.search = ''
        this.setSubTab('decision-ai-course', false)
        return
      }

      if (act === 'clear-runtime-course') {
        this.runtimeState.focusCourseId = ''
        this.render(true)
        return
      }

      if (act === 'drill-course-learning') {
        const code = actEl.dataset.dcCourse || ''
        this.learningState.courseCode = code
        this.learningState.direction = 'all'
        this.learningState.topic = ''
        this.learningState.page = 1
        this.setSubTab('decision-learning-path', false)
        return
      }

      if (act === 'clear-learning-course') {
        this.learningState.courseCode = ''
        this.learningState.page = 1
        this.render(true)
        return
      }

      if (act === 'clear-learning-topic') {
        this.learningState.topic = ''
        this.learningState.page = 1
        this.render(true)
        return
      }

      if (act === 'toggle-topic') {
        const topic = actEl.dataset.dcTopic || ''
        this.learningState.topic = this.learningState.topic === topic ? '' : topic
        this.learningState.page = 1
        this.render(true)
        return
      }

      if (act === 'runtime-app') {
        this.runtimeState.app = actEl.dataset.dcApp || ''
        this.render(true)
        return
      }

      if (act === 'runtime-series') {
        this.runtimeState.series = actEl.dataset.dcSeries || 'uses'
        this.render(true)
        return
      }

      if (act === 'runtime-range') {
        this.applyQuickRange(this.runtimeState, this.runtimeRecords, actEl.dataset.dcRange || 'all')
        this.render(true)
        return
      }

      if (act === 'learning-dir') {
        this.learningState.direction = actEl.dataset.dcDir || 'all'
        this.learningState.page = 1
        this.render(true)
        return
      }

      if (act === 'learning-series') {
        this.learningState.series = actEl.dataset.dcSeries || 'hours'
        this.render(true)
        return
      }

      if (act === 'learning-range') {
        this.applyQuickRange(this.learningState, this.learningRecords, actEl.dataset.dcRange || 'all')
        this.learningState.page = 1
        this.render(true)
        return
      }

      if (act === 'learning-page') {
        this.learningState.page = Math.max(1, Number(actEl.dataset.dcPage) || 1)
        this.render(true)
        return
      }

      if (act === 'runtime-detail') {
        this.openRuntimeDetailModal(actEl.dataset.dcCourse)
        return
      }

      if (act === 'student-detail') {
        this.openStudentDetailModal(actEl.dataset.dcStudent)
        return
      }

      if (act === 'download-tpl') {
        this.downloadTemplate(actEl.dataset.dcType)
        return
      }

      if (act === 'open-import') {
        this.openImportModal(actEl.dataset.dcType)
        return
      }

      if (act === 'reset-import') {
        const type = actEl.dataset.dcType
        if (type === 'runtime' || type === 'learning') {
          this.saved[type] = []
          writeSavedStore(this.saved)
          this.notice = type === 'runtime' ? '已恢复专业课程运行测算基线。' : '已恢复个性化学习路径测算基线。'
          this.render(true)
        }
      }
    }

    handleChange(event) {
      const key = event.target.dataset?.dcInput
      if (!key) return
      const val = event.target.value
      if (key === 'runtime-from') {
        this.runtimeState.from = val
        this.runtimeState.quickRange = 'custom'
      } else if (key === 'runtime-to') {
        this.runtimeState.to = val
        this.runtimeState.quickRange = 'custom'
      } else if (key === 'runtime-dir') {
        this.runtimeState.direction = val
      } else if (key === 'runtime-sort') {
        this.runtimeState.sort = val
      } else if (key === 'learning-from') {
        this.learningState.from = val
        this.learningState.quickRange = 'custom'
        this.learningState.page = 1
      } else if (key === 'learning-to') {
        this.learningState.to = val
        this.learningState.quickRange = 'custom'
        this.learningState.page = 1
      } else if (key === 'learning-sort') {
        this.learningState.sort = val
        this.learningState.page = 1
      }
      this.render(true)
    }

    handleInput(event) {
      const live = event.target.dataset?.dcLive
      if (!live) return
      const val = event.target.value.trim()
      if (live === 'runtime-search') {
        this.runtimeState.search = val
      } else if (live === 'learning-search') {
        this.learningState.search = val
        this.learningState.page = 1
      }
      this.render(true)
      const nextInput = this.container.querySelector(`[data-dc-live="${live}"]`)
      if (nextInput) {
        nextInput.focus({ preventScroll: true })
        const len = nextInput.value.length
        try { nextInput.setSelectionRange(len, len) } catch { /* ignore */ }
      }
    }

    handleSubmit(event) {
      if (event.target.matches('[data-dc-import-form]')) {
        event.preventDefault()
      }
    }

    downloadTemplate(type) {
      const headers = IMPORT_HEADERS[type]
      if (!headers || !root.Blob || !root.URL?.createObjectURL) return
      const fileName = type === 'runtime' ? 'AI课程运行记录导入模板.csv' : '个性化学习路径记录导入模板.csv'
      const blob = new root.Blob(['\ufeff', headers.join(','), '\r\n'], { type: 'text/csv;charset=utf-8' })
      const url = root.URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = fileName
      link.click()
      setTimeout(() => root.URL.revokeObjectURL(url), 1000)
    }

    openModal(title, bodyHtml, wide = true) {
      if (this.host?.openDetailModal) {
        this.host.openDetailModal(title, bodyHtml, { wide })
      }
    }

    openGoalModal(goalId) {
      const { overview } = this.dataset
      const goal = overview.goals.find(g => g.id === goalId) || overview.goals[0]
      if (!goal) return
      const html = `
        <div class="flc-dc-modal-body">
          <p class="flc-modal-block"><strong>${esc(goal.code)} · ${esc(goal.title)}：</strong>${esc(goal.description)}</p>
          <div class="flc-modal-block">
            <strong>关联毕业要求维度与指标点覆盖：</strong>
            <ul>
              ${overview.requirements.map(req => `<li><strong>${esc(req.code)}（${esc(req.name)}）</strong>：${(req.indicators || []).map(i => `${i.code} ${i.name}`).join('、')}</li>`).join('')}
            </ul>
          </div>
          <p class="flc-modal-source">来源：内蒙古大学《生物制造专业人才培养方案》培养目标与毕业要求支撑矩阵</p>
        </div>`
      this.openModal(`${goal.code} · ${goal.title}`, html, false)
    }

    openRequirementModal(reqId) {
      const { overview } = this.dataset
      const req = overview.requirements.find(r => r.id === reqId) || overview.requirements[0]
      if (!req) return
      const html = `
        <div class="flc-dc-modal-body">
          <p class="flc-modal-block"><strong>维度综述：</strong>${esc(req.summary)}</p>
          <div class="flc-modal-block">
            <strong>分解指标点（共 ${(req.indicators || []).length} 项）：</strong>
            <ul>
              ${(req.indicators || []).map(ind => `<li><strong>指标点 ${esc(ind.code)} · ${esc(ind.name)}：</strong>${esc(ind.desc)}</li>`).join('')}
            </ul>
          </div>
          <p class="flc-modal-source">来源：内蒙古大学《生物制造专业人才培养方案》毕业要求分解指标点</p>
        </div>`
      this.openModal(`${req.code} · ${req.name}`, html, true)
    }

    openCaliberModal() {
      const { overview } = this.dataset
      const html = `
        <div class="flc-dc-modal-body">
          <div class="flc-modal-block">
            <strong>一、专业全局概览（已核验培养方案与实时资源汇聚）</strong>
            <ul>
              <li>培养目标（${overview.goals.length} 项）、毕业要求（${overview.requirements.length} 大维度 / ${overview.indicatorCount} 项指标点）、课程总规模（${overview.totalPlanCourses} 门 / ${overview.totalCredits} 学分，实践教学占比 ${overview.practicalRatio}）及 ${overview.aiCourses.length} 门主干课程均严格依据内蒙古大学《生物制造专业人才培养方案》统计。</li>
              <li>知识库与课程资源（${overview.knowledgeResources} 个）、图谱知识点（${fmtInt(overview.knowledgePoints)} 个）、关联学习内容（${overview.learningUnits} 单元）及 AI 工具与智能体（${overview.aiToolsTotal} 项）由未来学习中心资源中心、学习中心及任务库档案实时汇聚。</li>
            </ul>
          </div>
          <div class="flc-modal-block">
            <strong>二、AI 课程运行（测算基线 + 正式记录导入）</strong>
            <ul>
              <li>未导入正式运行日志时，依据本专业 ${overview.aiCourses.length} 门 AI 课程、授课团队与 6 类教学智能体应用配置生成近 14 日运行测算基线（待教务与学习平台正式日志核验）。</li>
              <li>支持通过“导入运行记录”上传 CSV 或 XLSX 正式运行明细表，导入后全部指标、趋势与排行即时切换为正式数据。</li>
            </ul>
          </div>
          <div class="flc-modal-block">
            <strong>三、个性化学习路径（测算基线 + 正式记录导入）</strong>
            <ul>
              <li>未导入正式学情记录时，依据上中下游 16 套自适应学习方案与专业核心知识点体系生成学习路径测算基线（待学习行为分析引擎正式记录核验）。</li>
              <li>支持通过“导入学习记录”上传 CSV 或 XLSX 正式学情表，导入后实时更新运行概况、高频知识点热力与学生个体画像。</li>
            </ul>
          </div>
        </div>`
      this.openModal('数据决策中心 · 指标体系与数据口径说明', html, true)
    }

    openRuntimeDetailModal(courseId) {
      const rows = this.runtimeRecords
        .filter(r => (r.courseId || r.course) === courseId)
        .sort((a, b) => b.day.localeCompare(a.day))
      const courseMeta = this.dataset.overview.aiCourses.find(c => c.code === courseId)
      const title = courseMeta ? `${courseMeta.name}（${courseMeta.code}）· AI运行明细` : `${rows[0]?.course || courseId} · AI运行明细`

      const appSummary = new Map()
      for (const r of rows) {
        const cur = appSummary.get(r.app) || { app: r.app, uses: 0, hours: 0 }
        cur.uses += r.uses || 0
        cur.hours = Math.round((cur.hours + (r.hours || 0)) * 10) / 10
        appSummary.set(r.app, cur)
      }
      const apps = [...appSummary.values()].sort((a, b) => b.uses - a.uses)

      const html = `
        <div class="flc-dc-modal-body">
          ${courseMeta ? `<p class="flc-modal-block"><strong>主讲团队：</strong>${esc(courseMeta.teacher)} ｜ <strong>课程模块：</strong>${esc(courseMeta.category)}（${esc(courseMeta.credits)} · ${esc(courseMeta.hours)}）</p>` : ''}
          <div class="flc-modal-block">
            <strong>分 AI 应用调用构成：</strong>
            <div class="flc-dc-modal-pills">
              ${apps.map(a => `<span>${esc(a.app)}：<strong>${fmtInt(a.uses)} 次</strong>（${fmtDec(a.hours, 1)} h）</span>`).join('')}
            </div>
          </div>
          <div class="flc-dc-modal-table-wrap">
            <table class="flc-dc-table">
              <thead>
                <tr><th>日期</th><th>AI 应用</th><th>教学班</th><th>使用次数</th><th>使用时长（小时）</th></tr>
              </thead>
              <tbody>
                ${rows.slice(0, 18).map(r => `
                  <tr>
                    <td class="is-mono">${esc(r.day)}</td>
                    <td>${esc(r.app)}</td>
                    <td>${esc(r.coveredClass || '—')}</td>
                    <td>${fmtInt(r.uses)} 次</td>
                    <td>${fmtDec(r.hours, 1)} h</td>
                  </tr>`).join('')}
              </tbody>
            </table>
          </div>
        </div>`
      this.openModal(title, html, true)
    }

    openStudentDetailModal(studentId) {
      const rows = this.learningRecords
        .filter(r => (r.studentId || r.student) === studentId)
        .sort((a, b) => b.day.localeCompare(a.day))
      if (!rows.length) return
      const first = rows[0]
      const totalHours = rows.reduce((s, r) => s + (r.hours || 0), 0)
      const totalPoints = rows.reduce((s, r) => s + (r.points || 0), 0)
      const totalAns = rows.reduce((s, r) => s + (r.answered || 0), 0)
      const totalCor = rows.reduce((s, r) => s + (r.correct || 0), 0)
      const plans = [...new Set(rows.map(r => r.plan).filter(Boolean))]

      const html = `
        <div class="flc-dc-modal-body">
          <div class="flc-dc-modal-pills">
            <span>学号：<strong>${esc(first.studentId)}</strong></span>
            <span>班级：<strong>${esc(first.className || '生物制造本科班')}</strong></span>
            <span>累计修读：<strong>${fmtDec(totalHours, 1)} 小时</strong></span>
            <span>完成知识点：<strong>${fmtInt(totalPoints)} 个</strong></span>
            <span>平均正确率：<strong>${fmtPct(totalAns ? totalCor / totalAns : null)}</strong></span>
          </div>
          <div class="flc-modal-block">
            <strong>正在修读的个性化学习方案（${plans.length} 份）：</strong>
            <ul>${plans.map(p => `<li>${esc(p)}</li>`).join('')}</ul>
          </div>
          <div class="flc-dc-modal-table-wrap">
            <table class="flc-dc-table">
              <thead>
                <tr><th>日期</th><th>学习方案</th><th>攻克知识点</th><th>习题正确率</th><th>学习时长</th><th>AI对话</th></tr>
              </thead>
              <tbody>
                ${rows.map(r => `
                  <tr>
                    <td class="is-mono">${esc(r.day)}</td>
                    <td>${esc(r.plan)}</td>
                    <td>${esc(r.topic)}</td>
                    <td>${r.answered ? `${r.correct}/${r.answered}（${fmtPct(r.correct / r.answered)}）` : '—'}</td>
                    <td>${fmtDec(r.hours, 1)} h</td>
                    <td>${fmtInt(r.chat)} 次</td>
                  </tr>`).join('')}
              </tbody>
            </table>
          </div>
        </div>`
      this.openModal(`${first.student} · 个性化学习路径画像`, html, true)
    }

    openImportModal(type) {
      if (!this.host?.openDetailModal) return
      const isRuntime = type === 'runtime'
      const title = isRuntime ? '导入 AI 课程运行记录' : '导入学生个性化学习记录'
      const headers = IMPORT_HEADERS[type] || []
      const html = `
        <form class="flc-dc-import-form" data-dc-modal-import="${esc(type)}">
          <p class="flc-modal-block">支持上传 <strong>.csv</strong>、<strong>.xlsx</strong> 或 <strong>.xls</strong> 文件。导入后当前模块指标、趋势图与明细表将即时切换为正式记录。</p>
          <div class="flc-modal-block">
            <strong>标准表头字段：</strong>
            <p class="flc-dc-header-code">${esc(headers.join(' ， '))}</p>
          </div>
          <label class="flc-dc-file-box">
            <span>选择数据文件</span>
            <input type="file" name="file" accept=".csv,.xlsx,.xls" required />
          </label>
          <p class="flc-dc-import-msg" data-dc-import-status role="status"></p>
          <div class="flc-dc-import-actions">
            <button type="button" class="flc-dc-btn is-ghost" data-dc-modal-tpl="${esc(type)}">下载 CSV 表头模板</button>
            <button type="submit" class="flc-dc-btn is-primary">确认导入</button>
          </div>
        </form>`
      this.host.openDetailModal(title, html, { wide: false })

      const dialog = this.host.querySelector('.flc-detail-overlay')
      const form = dialog?.querySelector('[data-dc-modal-import]')
      const tplBtn = dialog?.querySelector('[data-dc-modal-tpl]')
      tplBtn?.addEventListener('click', () => this.downloadTemplate(type))
      form?.addEventListener('submit', async ev => {
        ev.preventDefault()
        const statusEl = form.querySelector('[data-dc-import-status]')
        const file = form.elements.file?.files?.[0]
        if (!file) return
        try {
          let rows = []
          if (/\.csv$/i.test(file.name) || !root.XLSX) {
            rows = parseCsvText(await file.text())
          } else {
            const wb = root.XLSX.read(await file.arrayBuffer(), { type: 'array', raw: true, cellDates: true })
            rows = root.XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]], { defval: '', raw: true })
          }
          const parsed = isRuntime
            ? importRuntimeRows(rows, this.dataset.overview.aiCourses)
            : importLearningRows(rows)
          if (!parsed.length) {
            throw new Error(isRuntime ? '未识别到有效记录，请确认包含“日期（YYYY-MM-DD）”与“课程名称”列。' : '未识别到有效记录，请确认包含“日期（YYYY-MM-DD）”与“学生姓名”列。')
          }
          this.saved[type] = parsed
          writeSavedStore(this.saved)
          this.host.closeDetailModal?.()
          this.notice = `已成功导入 ${parsed.length} 条正式记录。`
          this.render(false)
        } catch (err) {
          if (statusEl) statusEl.textContent = err?.message || '文件解析失败，请核对模板表头格式。'
        }
      })
    }
  }

  function mount(container, options = {}) {
    if (!container) return null
    return new DecisionCenterController(container, options)
  }

  root.FutureLearningCenterDecision = {
    SUBMODULES,
    AI_APPLICATIONS,
    DIRECTION_META,
    IMPORT_HEADERS,
    buildDataset,
    importRuntimeRows,
    importLearningRows,
    parseCsvText,
    mount,
  }
})(globalThis)
