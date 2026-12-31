/*
 * 课程管理数据模型、路由解析、考核矩阵计算、达成度测算与导出逻辑
 * 严格使用正式业务表述，全部状态持久化在浏览器 localStorage 中
 */

export const COURSE_ADMIN_STORAGE_PREFIX = 'ai-course-admin-v1:'

export const COURSE_ADMIN_SECTIONS = [
  'info',
  'objectives',
  'syllabus',
  'assessment',
  'attainment',
  'team',
  'history',
  'logs',
  'outcomes'
]

export const DEFAULT_OPERATOR = '刘鸿喆'

export const OBJECTIVE_PALETTE = [
  { color: '#208CF1', bg: 'rgba(32, 140, 241, 0.11)', bgHover: 'rgba(32, 140, 241, 0.18)', border: 'rgba(32, 140, 241, 0.3)', borderHover: 'rgba(32, 140, 241, 0.6)' },
  { color: '#9E71F6', bg: 'rgba(158, 113, 246, 0.11)', bgHover: 'rgba(158, 113, 246, 0.18)', border: 'rgba(158, 113, 246, 0.3)', borderHover: 'rgba(158, 113, 246, 0.6)' },
  { color: '#13B282', bg: 'rgba(19, 178, 130, 0.11)', bgHover: 'rgba(19, 178, 130, 0.18)', border: 'rgba(19, 178, 130, 0.3)', borderHover: 'rgba(19, 178, 130, 0.6)' },
  { color: '#F59E0B', bg: 'rgba(245, 158, 11, 0.11)', bgHover: 'rgba(245, 158, 11, 0.18)', border: 'rgba(245, 158, 11, 0.3)', borderHover: 'rgba(245, 158, 11, 0.6)' },
  { color: '#EC4899', bg: 'rgba(236, 72, 153, 0.11)', bgHover: 'rgba(236, 72, 153, 0.18)', border: 'rgba(236, 72, 153, 0.3)', borderHover: 'rgba(236, 72, 153, 0.6)' },
  { color: '#06B6D4', bg: 'rgba(6, 182, 212, 0.11)', bgHover: 'rgba(6, 182, 212, 0.18)', border: 'rgba(6, 182, 212, 0.3)', borderHover: 'rgba(6, 182, 212, 0.6)' }
]

export const PRESET_OBJECTIVE_TAGS = ['知识', '能力', '素质']

export const DEFAULT_ASSESSMENT_MODULES = [
  { key: 'homework', name: '作业', builtin: true },
  { key: 'classroom', name: '课堂', builtin: true },
  { key: 'discussion', name: '讨论', builtin: true },
  { key: 'exam', name: '考试', builtin: true },
  { key: 'experiment', name: '实验', builtin: true },
  { key: 'courseware', name: '雨课堂课件', builtin: true },
  { key: 'project', name: '项目实践', builtin: true },
  { key: 'report', name: '课程报告', builtin: true }
]

export const DEFAULT_OBJECTIVE_COLUMNS = [
  { key: 'content', title: '课程目标', required: true, visible: true },
  { key: 'tags', title: '标签', required: false, visible: true },
  { key: 'gradReq', title: '对应毕业要求', required: false, visible: false }
]

export const DEFAULT_SYLLABUS_COLUMNS = [
  { key: 'index', title: '序号', required: false, visible: true },
  { key: 'title', title: '教学内容', required: true, visible: true },
  { key: 'description', title: '描述', required: false, visible: true, mode: 'overall' },
  { key: 'requirement', title: '教学要求', required: true, visible: true },
  { key: 'hours', title: '学时', required: false, visible: true },
  { key: 'method', title: '教学方式', required: false, visible: true },
  { key: 'objectives', title: '课程目标', required: false, visible: true },
  { key: 'difficulty', title: '教学重难点', required: false, visible: true }
]

export const COVER_THEMES = [
  { key: 'blue', label: '海蓝', gradient: 'linear-gradient(135deg, #4b8bff 0%, #2166ff 100%)' },
  { key: 'indigo', label: '靛蓝', gradient: 'linear-gradient(135deg, #748bff 0%, #4353e6 100%)' },
  { key: 'cyan', label: '青蓝', gradient: 'linear-gradient(135deg, #32c5ff 0%, #1c85e8 100%)' },
  { key: 'teal', label: '碧绿', gradient: 'linear-gradient(135deg, #2cc89e 0%, #0d9488 100%)' },
  { key: 'purple', label: '紫韵', gradient: 'linear-gradient(135deg, #a879ff 0%, #6d4de6 100%)' }
]

let idCounter = 0
export function makeId(prefix = 'id') {
  idCounter += 1
  return `${prefix}-${Date.now().toString(36)}-${idCounter}`
}

export function objectiveStyle(index = 0) {
  const palette = OBJECTIVE_PALETTE[Math.abs(index) % OBJECTIVE_PALETTE.length]
  return {
    '--target-color': palette.color,
    '--target-bg': palette.bg,
    '--target-bg-hover': palette.bgHover,
    '--target-border': palette.border,
    '--target-border-hover': palette.borderHover
  }
}

export function formatTimestamp(date = new Date()) {
  const pad = (n) => String(n).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`
}

export function roundNum(value, digits = 2) {
  const n = Number(value)
  if (!Number.isFinite(n)) return 0
  const factor = 10 ** digits
  return Math.round(n * factor) / factor
}

export function parseCourseAdminRoute(hash = '') {
  const raw = String(hash || '')
  if (!raw.startsWith('#course-admin')) {
    return { isCourseAdmin: false, section: 'objectives', params: {} }
  }
  const [pathPart, queryPart = ''] = raw.slice(1).split('?')
  const segments = pathPart.split('/').filter(Boolean)
  const rawSection = segments[1] || 'objectives'
  const section = COURSE_ADMIN_SECTIONS.includes(rawSection) ? rawSection : 'objectives'
  const search = new URLSearchParams(queryPart)
  const params = {}
  for (const key of ['course', 'code', 'team', 'credit', 'term', 'cat', 'goals', 'plan', 'version', 'level']) {
    const val = search.get(key)
    if (val !== null && val !== '') params[key] = val.trim()
  }
  return { isCourseAdmin: true, section, params }
}

export function buildCourseAdminHash(section = 'objectives', params = {}) {
  const safeSection = COURSE_ADMIN_SECTIONS.includes(section) ? section : 'objectives'
  const search = new URLSearchParams()
  for (const [key, value] of Object.entries(params || {})) {
    if (value !== undefined && value !== null && String(value).trim() !== '') {
      search.set(key, String(value).trim())
    }
  }
  const qs = search.toString()
  return `#course-admin/${safeSection}${qs ? `?${qs}` : ''}`
}

export function courseAdminStorageKey(code = '') {
  const normalized = String(code || '').trim().replace(/[^a-zA-Z0-9_-]/g, '_')
  return `${COURSE_ADMIN_STORAGE_PREFIX}${normalized || 'default'}`
}

export function resolvePlanKey(planName = '', versionName = '') {
  return `${planName}@@${versionName}`
}

function buildDefaultObjectives(courseName, cat, count) {
  const targetCount = Math.max(1, Math.min(8, Number.isFinite(Number(count)) && Number(count) > 0 ? Math.round(Number(count)) : 3))
  const isPolitics = /思想道德|马克思主义|毛泽东|习近平|近代史|四史|形势与政策/.test(courseName) || /思想政治/.test(cat)
  const templates = isPolitics
    ? [
        {
          content: `系统理解${courseName}的核心理论体系与基本立场观点方法，能够结合新时代社会发展实践阐释相关概念与原则。`,
          tags: ['知识', '素质'],
          gradReq: '毕业要求 1.1 思想政治素质与价值认同'
        },
        {
          content: `具备运用${courseName}理论分析现实问题与职业伦理情境的能力，形成正确的世界观、人生观、价值观和法治意识。`,
          tags: ['能力', '素质'],
          gradReq: '毕业要求 2.3 社会责任与职业规范'
        },
        {
          content: `能够在专业学习与团队协作中自觉践行社会主义核心价值观，体现良好的家国情怀与公共责任担当。`,
          tags: ['素质'],
          gradReq: '毕业要求 3.2 职业道德与综合素养'
        },
        {
          content: `能够围绕${courseName}主题开展文献梳理、观点辨析与课堂研讨，清晰表达个人论证与价值判断。`,
          tags: ['能力'],
          gradReq: '毕业要求 4.1 沟通表达与思辨能力'
        }
      ]
    : [
        {
          content: `掌握${courseName}的基础理论、核心概念、工程规范及关键方法，能够准确表述典型应用场景与技术约束。`,
          tags: ['知识'],
          gradReq: '毕业要求 1.2 专业基础知识与方法'
        },
        {
          content: `能够针对典型任务开展需求分析、方案设计、参数计算或实施验证，具备解决${courseName}相关实际问题的能力。`,
          tags: ['能力'],
          gradReq: '毕业要求 2.1 工程分析与实践应用'
        },
        {
          content: `树立严谨规范的职业标准、安全质量意识与团队协作精神，能够在课程实践中完成过程记录与结果复盘。`,
          tags: ['素质'],
          gradReq: '毕业要求 3.1 职业规范与团队协作'
        },
        {
          content: `能够跟踪${courseName}领域新技术与工具演进，运用数字化手段开展自主学习、方案优化与成果展示。`,
          tags: ['能力', '素质'],
          gradReq: '毕业要求 4.2 持续学习与创新能力'
        }
      ]
  return Array.from({ length: targetCount }, (_, i) => {
    const tpl = templates[i % templates.length]
    return {
      id: `obj-${i + 1}`,
      name: `课程目标${i + 1}`,
      content: i < templates.length ? tpl.content : `${tpl.content}（进阶维度 ${i + 1}）`,
      tags: [...tpl.tags],
      gradReq: tpl.gradReq
    }
  })
}

function buildDefaultSyllabus(courseName, totalHours, objectives) {
  const hours = Math.max(16, Number(totalHours) || 32)
  const weights = [0.18, 0.28, 0.28, 0.26]
  const rawHours = weights.map((w) => Math.max(2, Math.round((hours * w) / 2) * 2))
  const diff = hours - rawHours.reduce((a, b) => a + b, 0)
  rawHours[rawHours.length - 1] = Math.max(2, rawHours[rawHours.length - 1] + diff)

  const objIds = objectives.map((o) => o.id)
  const pick = (indices) => indices.map((i) => objIds[i]).filter(Boolean)

  return [
    {
      id: 'syl-1',
      title: `模块一：${courseName}导论与核心规范`,
      description: `梳理${courseName}的知识结构、行业应用场景、相关标准与学习要求，建立整体认知框架。`,
      requirement: '理解课程基本框架与学习目标，能够准确识别典型场景中的核心概念与规范要求。',
      hours: rawHours[0],
      method: '讲授、课堂讨论',
      objectiveIds: pick([0]),
      difficulty: '重点：核心概念体系与规范边界；难点：理论框架与典型场景映射。'
    },
    {
      id: 'syl-2',
      title: '模块二：基础原理与关键方法',
      description: '深入讲解课程核心原理、分析流程、常用工具与参数计算依据，配合案例演练巩固理解。',
      requirement: '掌握核心方法的基本步骤与适用条件，能够独立完成基础案例分析与过程记录。',
      hours: rawHours[1],
      method: '讲授、案例分析',
      objectiveIds: pick([0, 1]),
      difficulty: '重点：关键分析方法与实施流程；难点：多条件约束下的参数取值与判断。'
    },
    {
      id: 'syl-3',
      title: '模块三：综合实践与方案实施',
      description: '围绕岗位典型任务开展分组实践，完成方案编制、过程校验、异常排查与阶段性汇报。',
      requirement: '能够规范执行实践任务并记录关键数据，具备发现偏差并制定修正措施的能力。',
      hours: rawHours[2],
      method: '项目实践、小组研讨',
      objectiveIds: pick([1, 2]),
      difficulty: '重点：方案实施规范与质量核查；难点：实践过程中的问题定位与协同优化。'
    },
    {
      id: 'syl-4',
      title: '模块四：成果验收与拓展提升',
      description: '组织课程成果汇报、交叉评议与质量复盘，结合行业前沿案例开展迁移应用训练。',
      requirement: '能够清晰呈现成果依据与改进反思，形成持续学习与跨场景迁移能力。',
      hours: rawHours[3],
      method: '翻转课堂、汇报评议',
      objectiveIds: pick(objIds.length > 2 ? [0, 1, 2] : [0, 1]),
      difficulty: '重点：证据化复盘与成果表达；难点：跨情境方案迁移与综合评价。'
    }
  ]
}

function buildDefaultAssessment(objectives) {
  const objIds = objectives.map((o) => o.id)
  const modules = [
    { key: 'homework', name: '作业', weight: 20, fullScore: 100, criteria: '按时提交课程作业，逻辑清晰、论证完整、格式规范，依据评分细则计分。' },
    { key: 'classroom', name: '课堂', weight: 15, fullScore: 100, criteria: '依据随堂测验、课堂互动应答及出勤表现综合评定。' },
    { key: 'discussion', name: '讨论', weight: 15, fullScore: 100, criteria: '结合主题研讨发言深度、依据充分性与互评质量评定。' },
    { key: 'exam', name: '考试', weight: 40, fullScore: 100, criteria: '闭卷或综合考核，重点检验核心理论掌握与实际问题分析能力。' },
    { key: 'experiment', name: '实验', weight: 10, fullScore: 100, criteria: '依据实验操作规范性、数据完整性及分析报告质量综合评定。' },
    { key: 'courseware', name: '雨课堂课件', weight: 0, fullScore: 100, criteria: '依据课件学习进度与随堂练习完成度统计。' }
  ]

  const mode1Matrix = {}
  const distribute = (ids, preferred = []) => {
    const map = {}
    if (!ids.length) return map
    if (ids.length === 1) {
      map[ids[0]] = 100
      return map
    }
    if (preferred.length === ids.length && preferred.reduce((a, b) => a + b, 0) === 100) {
      ids.forEach((id, i) => { map[id] = preferred[i] })
      return map
    }
    const base = Math.floor(100 / ids.length)
    let rem = 100 - base * ids.length
    ids.forEach((id) => {
      map[id] = base + (rem > 0 ? 1 : 0)
      if (rem > 0) rem -= 1
    })
    return map
  }

  modules.forEach((m, idx) => {
    if (objIds.length === 2) {
      const pairMap = {
        homework: [60, 40],
        classroom: [70, 30],
        discussion: [30, 70],
        exam: [50, 50],
        experiment: [20, 80],
        courseware: [100, 0]
      }
      mode1Matrix[m.key] = distribute(objIds, pairMap[m.key] || [50, 50])
    } else if (objIds.length === 3) {
      const tripleMap = {
        homework: [50, 30, 20],
        classroom: [60, 20, 20],
        discussion: [20, 30, 50],
        exam: [40, 40, 20],
        experiment: [20, 50, 30],
        courseware: [100, 0, 0]
      }
      mode1Matrix[m.key] = distribute(objIds, tripleMap[m.key] || [40, 30, 30])
    } else {
      mode1Matrix[m.key] = idx === 5 ? distribute(objIds, [100, ...Array(objIds.length - 1).fill(0)]) : distribute(objIds)
    }
  })

  // 方式2：按课程目标横向分配各考核模块占比
  const objWeights = {}
  const mode2Matrix = {}
  const baseObjWeight = Math.floor(100 / objIds.length)
  let objRem = 100 - baseObjWeight * objIds.length
  objIds.forEach((oid) => {
    objWeights[oid] = baseObjWeight + (objRem > 0 ? 1 : 0)
    if (objRem > 0) objRem -= 1
    mode2Matrix[oid] = {
      homework: 20,
      classroom: 15,
      discussion: 15,
      exam: 40,
      experiment: 10,
      courseware: 0
    }
  })

  return {
    mode: 1, // 1 = 按考核模块纵向分配；2 = 按课程目标横向分配
    modules,
    mode1Matrix,
    objectiveWeights: objWeights,
    mode2Matrix
  }
}

function buildDefaultStudents(courseCode = 'B260001', modules = []) {
  const names = [
    '陈思远', '林知夏', '周明轩', '王语桐', '赵宇航',
    '孙嘉琪', '吴承泽', '郑雨欣', '冯致远', '徐乐怡',
    '何景行', '马清妍'
  ]
  const activeModules = modules.filter((m) => m.weight > 0)
  const scoreBase = [92, 86, 78, 84, 65, 89, 73, 94, 81, 68, 76, 88]
  return names.map((name, idx) => {
    const studentNo = `${String(courseCode).replace(/\D/g, '').slice(0, 4) || '2026'}${String(idx + 1).padStart(3, '0')}`
    const scores = {}
    modules.forEach((m, mIdx) => {
      if (!activeModules.some((a) => a.key === m.key) && m.weight <= 0) {
        scores[m.key] = 0
        return
      }
      const delta = ((idx * 7 + mIdx * 5) % 13) - 6
      const max = Number(m.fullScore) || 100
      const pct = Math.max(48, Math.min(98, scoreBase[idx] + delta))
      scores[m.key] = roundNum((max * pct) / 100, 1)
    })
    return {
      id: `stu-${idx + 1}`,
      studentNo,
      name,
      className: idx < 6 ? '2026级1班' : '2026级2班',
      scores
    }
  })
}

export function createPlanData({ courseName, courseCode, cat, totalHours, goalCount, team, withEmptySyllabus = false }) {
  const objectives = buildDefaultObjectives(courseName, cat, goalCount)
  const syllabus = withEmptySyllabus ? [] : buildDefaultSyllabus(courseName, totalHours, objectives)
  const assessment = buildDefaultAssessment(objectives)
  const students = buildDefaultStudents(courseCode, assessment.modules)
  return {
    objectives,
    objectiveColumns: DEFAULT_OBJECTIVE_COLUMNS.map((c) => ({ ...c })),
    syllabus,
    syllabusColumns: DEFAULT_SYLLABUS_COLUMNS.map((c) => ({ ...c })),
    assessment,
    attainment: {
      threshold: 0.7,
      selectedClass: '全部教学班',
      collected: false,
      analyzed: false,
      collectedAt: '',
      analyzedAt: '',
      students,
      improvementNote: ''
    },
    teamHint: team || ''
  }
}

export function createDefaultCourseState(params = {}) {
  const hasContext = Boolean(params.course || params.code)
  const courseName = params.course || '电气控制与PLC'
  const courseCode = params.code || 'B261301'
  const credit = params.credit !== undefined ? Number(params.credit) || 0 : (hasContext ? 3 : 4)
  const totalHours = credit > 0 ? Math.round(credit * 16) : 32
  const theoryHours = Math.round(totalHours * 0.75)
  const labHours = Math.round(totalHours * 0.15)
  const practiceHours = Math.max(0, totalHours - theoryHours - labHours)
  const college = params.team || (hasContext ? '建筑工程学院' : '智能制造学院')
  const category = params.cat || (hasContext ? '专业核心课' : '专业核心必修')
  const term = params.term || '第3学期'
  const goalCount = params.goals ? Number(params.goals) : 3
  const defaultPlan = params.plan || (hasContext ? '智能建造工程专业培养方案' : '智能制造工程专业培养方案')
  const defaultVersion = params.version || '2026版本'
  const level = params.level || '普通班'
  const now = formatTimestamp()

  const planCatalog = [
    { name: defaultPlan, versions: Array.from(new Set([defaultVersion, '2025版本'])) }
  ]
  if (defaultPlan !== '智能制造工程专业培养方案' && !hasContext) {
    planCatalog.push({ name: '机电一体化技术专业培养方案', versions: ['2026版本'] })
  }

  const planDataMap = {}
  const activePlanKey = resolvePlanKey(defaultPlan, defaultVersion)
  planDataMap[activePlanKey] = createPlanData({
    courseName,
    courseCode,
    cat: category,
    totalHours,
    goalCount,
    team: college
  })
  const prevVersion = planCatalog[0].versions.find((v) => v !== defaultVersion)
  if (prevVersion) {
    planDataMap[resolvePlanKey(defaultPlan, prevVersion)] = createPlanData({
      courseName,
      courseCode,
      cat: category,
      totalHours,
      goalCount: Math.max(2, goalCount),
      team: college,
      withEmptySyllabus: true
    })
  }

  const baseInfo = {
    nameZh: courseName,
    code: courseCode,
    nameEn: hasContext ? '' : 'Electrical Control and PLC',
    summaryZh: `《${courseName}》面向${defaultPlan.replace(/培养方案$/, '')}培养要求，围绕核心知识、实践能力与职业素养开展系统化教学设计。`,
    summaryEn: '',
    detail: `本课程共 ${credit} 学分、${totalHours} 学时，采用理论讲授与任务实践相结合的组织方式，支持课程目标达成度持续评价与教学改进。`,
    ideology: '将工程伦理、工匠精神、安全规范与团队协作融入典型案例与课程实践各环节。',
    credit,
    totalHours,
    theoryHours,
    labHours,
    practiceHours
  }

  const extInfo = {
    college,
    preCourses: hasContext ? '专业导论' : '电工电子技术',
    postCourses: hasContext ? '综合课程设计' : '工业机器人系统集成',
    language: '中文',
    term,
    textbook: `《${courseName}》校本规划教材`,
    references: `《${courseName}工程应用手册》《课程教学实施指南》`,
    level: '高职/本科',
    preKnowledge: '具备基础专业认知与基本分析能力。'
  }

  const fitInfo = {
    discipline: hasContext ? '土木建筑/工程类' : '装备制造/自动化类',
    major: defaultPlan.replace(/培养方案$/, ''),
    courseType: category,
    courseNature: /选修/.test(category) ? '选修' : '必修',
    tags: level ? [level, category].filter(Boolean) : [category],
    audience: `${defaultPlan.replace(/培养方案$/, '')}在校生`,
    preMode: '无强制前置'
  }

  const displayInfo = {
    trailer: '无',
    teacher: DEFAULT_OPERATOR,
    coverTheme: 'blue',
    coverUrl: ''
  }

  return {
    meta: {
      courseCode,
      lastEditor: DEFAULT_OPERATOR,
      lastEditedAt: now,
      activePlanName: defaultPlan,
      activeVersionName: defaultVersion,
      activeLevelName: level
    },
    planCatalog,
    info: {
      basic: baseInfo,
      ext: extInfo,
      fit: fitInfo,
      display: displayInfo
    },
    planDataMap,
    team: {
      leaders: [
        { id: 'leader-1', name: DEFAULT_OPERATOR, jobNo: '20260004', college }
      ],
      members: [
        { id: 'mem-1', name: DEFAULT_OPERATOR, jobNo: '20260004', college },
        { id: 'mem-2', name: '阎玉翠', jobNo: '20260018', college },
        { id: 'mem-3', name: '陈明华', jobNo: '20260027', college }
      ]
    },
    history: [
      {
        id: 'his-1',
        date: now.slice(0, 10),
        honor: '校级核心课程建设立项',
        content: `完成《${courseName}》${defaultVersion}课程目标体系、考核评价矩阵及教学实施标准梳理。`,
        leader: DEFAULT_OPERATOR,
        attachments: [],
        note: '归入课程建设年度档案。'
      }
    ],
    outcomes: [],
    logs: [
      {
        id: 'log-1',
        time: now,
        operator: DEFAULT_OPERATOR,
        module: '课程信息',
        action: '编辑',
        summary: `初始化《${courseName}》${defaultVersion}课程档案`,
        detail: {
          before: '空课程记录',
          after: `课程代码：${courseCode}，课程目标：${goalCount} 条，学分：${credit}`
        }
      },
      {
        id: 'log-2',
        time: now,
        operator: DEFAULT_OPERATOR,
        module: '课程目标评价方式',
        action: '编辑',
        summary: '配置评价矩阵与考核模块分配比例',
        detail: {
          before: '未配置考核权重',
          after: '已启用作业(20%)、课堂(15%)、讨论(15%)、考试(40%)、实验(10%)'
        }
      }
    ]
  }
}

export function loadCourseState(params = {}, storage = typeof localStorage !== 'undefined' ? localStorage : null) {
  const key = courseAdminStorageKey(params.code)
  let saved = null
  try {
    const raw = storage?.getItem(key)
    if (raw) saved = JSON.parse(raw)
  } catch {
    saved = null
  }
  if (!saved || !saved.info || !saved.planDataMap) {
    const created = createDefaultCourseState(params)
    saveCourseState(created, params.code, storage)
    return created
  }
  // 保持跳转带来的课程名称/培养方案/版本上下文同步
  let changed = false
  if (params.plan && params.version) {
    const pKey = resolvePlanKey(params.plan, params.version)
    if (!saved.planCatalog.some((p) => p.name === params.plan)) {
      saved.planCatalog = [{ name: params.plan, versions: [params.version] }, ...saved.planCatalog]
      changed = true
    } else {
      const targetPlan = saved.planCatalog.find((p) => p.name === params.plan)
      if (!targetPlan.versions.includes(params.version)) {
        targetPlan.versions = [params.version, ...targetPlan.versions]
        changed = true
      }
    }
    if (!saved.planDataMap[pKey]) {
      saved.planDataMap[pKey] = createPlanData({
        courseName: params.course || saved.info.basic.nameZh,
        courseCode: params.code || saved.info.basic.code,
        cat: params.cat || saved.info.fit.courseType,
        totalHours: saved.info.basic.totalHours,
        goalCount: params.goals ? Number(params.goals) : 2,
        team: params.team || saved.info.ext.college
      })
      changed = true
    }
    if (saved.meta.activePlanName !== params.plan || saved.meta.activeVersionName !== params.version) {
      saved.meta.activePlanName = params.plan
      saved.meta.activeVersionName = params.version
      changed = true
    }
  }
  if (changed) saveCourseState(saved, params.code, storage)
  return saved
}

export function saveCourseState(state, code = '', storage = typeof localStorage !== 'undefined' ? localStorage : null) {
  const key = courseAdminStorageKey(code || state?.meta?.courseCode)
  try {
    storage?.setItem(key, JSON.stringify(state))
    return true
  } catch {
    return false
  }
}

export function getActivePlanData(state) {
  const key = resolvePlanKey(state.meta.activePlanName, state.meta.activeVersionName)
  if (!state.planDataMap[key]) {
    const firstKey = Object.keys(state.planDataMap)[0]
    return state.planDataMap[firstKey]
  }
  return state.planDataMap[key]
}

export function updateActivePlanData(state, updater) {
  const key = resolvePlanKey(state.meta.activePlanName, state.meta.activeVersionName)
  const current = getActivePlanData(state)
  const nextPlan = updater(structuredClone(current))
  return {
    ...state,
    planDataMap: {
      ...state.planDataMap,
      [key]: nextPlan
    }
  }
}

export function appendOperationLog(state, { action = '编辑', module = '课程信息', summary = '', operator = DEFAULT_OPERATOR, detail = null }) {
  const time = formatTimestamp()
  const entry = {
    id: makeId('log'),
    time,
    operator,
    module,
    action,
    summary,
    detail: detail || { before: '原配置内容', after: summary }
  }
  return {
    ...state,
    meta: {
      ...state.meta,
      lastEditor: operator,
      lastEditedAt: time
    },
    logs: [entry, ...(state.logs || [])]
  }
}

/**
 * 考核矩阵汇总与校验
 * 方式1：每个启用考核模块纵向各课程目标占比之和 = 100%，所有启用模块权重之和 = 100%
 * 方式2：每个课程目标横向各考核模块占比之和 = 100%，所有课程目标权重之和 = 100%
 */
export function computeAssessmentSummary(assessment, objectives = []) {
  const modules = assessment?.modules || []
  const mode = assessment?.mode === 2 ? 2 : 1
  const objIds = objectives.map((o) => o.id)
  const errors = []

  const moduleWeightSum = roundNum(modules.reduce((sum, m) => sum + (Number(m.weight) || 0), 0), 2)
  const objectiveWeightSum = roundNum(objIds.reduce((sum, oid) => sum + (Number(assessment?.objectiveWeights?.[oid]) || 0), 0), 2)

  const moduleColumnTotals = {}
  const objectiveRowTotals = {}
  const computedObjectiveWeights = {}
  const computedModuleWeights = {}
  const effectiveMatrix = {} // [objId][modKey] = 占总评的百分比

  modules.forEach((m) => { computedModuleWeights[m.key] = 0 })
  objIds.forEach((oid) => {
    computedObjectiveWeights[oid] = 0
    effectiveMatrix[oid] = {}
    modules.forEach((m) => { effectiveMatrix[oid][m.key] = 0 })
  })

  if (mode === 1) {
    if (Math.abs(moduleWeightSum - 100) > 0.01) {
      errors.push(`考核模块合计占比为 ${moduleWeightSum}%，请调整为 100%`)
    }
    modules.forEach((m) => {
      const col = assessment?.mode1Matrix?.[m.key] || {}
      const total = roundNum(objIds.reduce((sum, oid) => sum + (Number(col[oid]) || 0), 0), 2)
      moduleColumnTotals[m.key] = total
      computedModuleWeights[m.key] = roundNum(Number(m.weight) || 0, 2)
      if ((Number(m.weight) || 0) > 0 && Math.abs(total - 100) > 0.01) {
        errors.push(`「${m.name}」纵向课程目标分配合计为 ${total}%，需等于 100%`)
      }
      objIds.forEach((oid) => {
        const pct = Number(col[oid]) || 0
        const contribution = ((Number(m.weight) || 0) * pct) / 100
        effectiveMatrix[oid][m.key] = roundNum(contribution, 2)
        computedObjectiveWeights[oid] = roundNum(computedObjectiveWeights[oid] + contribution, 2)
      })
    })
    objIds.forEach((oid) => {
      objectiveRowTotals[oid] = computedObjectiveWeights[oid]
    })
  } else {
    if (Math.abs(objectiveWeightSum - 100) > 0.01) {
      errors.push(`课程目标合计权重为 ${objectiveWeightSum}%，请调整为 100%`)
    }
    objIds.forEach((oid) => {
      const row = assessment?.mode2Matrix?.[oid] || {}
      const objW = Number(assessment?.objectiveWeights?.[oid]) || 0
      const rowTotal = roundNum(modules.reduce((sum, m) => sum + (Number(row[m.key]) || 0), 0), 2)
      objectiveRowTotals[oid] = rowTotal
      computedObjectiveWeights[oid] = roundNum(objW, 2)
      if (objW > 0 && Math.abs(rowTotal - 100) > 0.01) {
        const obj = objectives.find((o) => o.id === oid)
        errors.push(`「${obj?.name || oid}」横向考核分配合计为 ${rowTotal}%，需等于 100%`)
      }
      modules.forEach((m) => {
        const pct = Number(row[m.key]) || 0
        const contribution = (objW * pct) / 100
        effectiveMatrix[oid][m.key] = roundNum(contribution, 2)
        computedModuleWeights[m.key] = roundNum(computedModuleWeights[m.key] + contribution, 2)
      })
    })
    modules.forEach((m) => {
      moduleColumnTotals[m.key] = computedModuleWeights[m.key]
    })
  }

  return {
    mode,
    valid: errors.length === 0,
    errors,
    moduleWeightSum,
    objectiveWeightSum,
    moduleColumnTotals,
    objectiveRowTotals,
    computedObjectiveWeights,
    computedModuleWeights,
    effectiveMatrix
  }
}

/**
 * 同步课程目标列表变动到考核矩阵
 */
export function syncAssessmentWithObjectives(assessment, objectives) {
  const next = structuredClone(assessment)
  const objIds = objectives.map((o) => o.id)
  next.modules.forEach((m) => {
    if (!next.mode1Matrix[m.key]) next.mode1Matrix[m.key] = {}
    const col = next.mode1Matrix[m.key]
    objIds.forEach((oid) => {
      if (col[oid] === undefined) col[oid] = 0
    })
    Object.keys(col).forEach((oid) => {
      if (!objIds.includes(oid)) delete col[oid]
    })
    const sum = objIds.reduce((s, oid) => s + (Number(col[oid]) || 0), 0)
    if (sum === 0 && objIds.length > 0 && m.weight > 0) {
      col[objIds[0]] = 100
    }
  })
  objIds.forEach((oid) => {
    if (next.objectiveWeights[oid] === undefined) next.objectiveWeights[oid] = 0
    if (!next.mode2Matrix[oid]) {
      next.mode2Matrix[oid] = {}
      next.modules.forEach((m) => { next.mode2Matrix[oid][m.key] = m.weight || 0 })
    }
  })
  Object.keys(next.objectiveWeights).forEach((oid) => {
    if (!objIds.includes(oid)) delete next.objectiveWeights[oid]
  })
  Object.keys(next.mode2Matrix).forEach((oid) => {
    if (!objIds.includes(oid)) delete next.mode2Matrix[oid]
  })
  return next
}

/**
 * 计算课程目标达成度报告
 */
export function computeAttainmentReport(objectives = [], assessment, attainment) {
  const threshold = Number(attainment?.threshold) || 0.7
  const allStudents = attainment?.students || []
  const selectedClass = attainment?.selectedClass || '全部教学班'
  const students = selectedClass === '全部教学班'
    ? allStudents
    : allStudents.filter((s) => s.className === selectedClass)

  const summary = computeAssessmentSummary(assessment, objectives)
  const modules = assessment?.modules || []

  const moduleAverages = {}
  modules.forEach((m) => {
    const max = Number(m.fullScore) || 100
    if (!students.length || max <= 0) {
      moduleAverages[m.key] = { avgScore: 0, ratio: 0 }
      return
    }
    const total = students.reduce((sum, s) => sum + (Number(s.scores?.[m.key]) || 0), 0)
    const avgScore = total / students.length
    moduleAverages[m.key] = {
      avgScore: roundNum(avgScore, 1),
      ratio: roundNum(Math.min(1, Math.max(0, avgScore / max)), 3)
    }
  })

  const objectiveResults = objectives.map((obj, idx) => {
    const contributions = summary.effectiveMatrix[obj.id] || {}
    const totalContribution = Object.values(contributions).reduce((a, b) => a + b, 0)
    const details = modules
      .filter((m) => (contributions[m.key] || 0) > 0)
      .map((m) => {
        const weightInObj = totalContribution > 0 ? contributions[m.key] / totalContribution : 0
        const avgRatio = moduleAverages[m.key]?.ratio || 0
        return {
          moduleKey: m.key,
          moduleName: m.name,
          fullScore: Number(m.fullScore) || 100,
          avgScore: moduleAverages[m.key]?.avgScore || 0,
          effectiveWeight: contributions[m.key],
          weightInObj: roundNum(weightInObj * 100, 1),
          ratio: avgRatio,
          contribution: roundNum(avgRatio * weightInObj, 3)
        }
      })
    const value = totalContribution > 0
      ? roundNum(details.reduce((sum, d) => sum + d.contribution, 0), 3)
      : 0
    return {
      id: obj.id,
      name: obj.name,
      content: obj.content,
      tags: obj.tags || [],
      weight: roundNum(totalContribution, 1),
      value,
      achieved: value >= threshold,
      index: idx,
      details
    }
  })

  const studentAttainments = students.map((s) => {
    let weightedSum = 0
    let totalW = 0
    const byObjective = {}
    objectives.forEach((obj) => {
      const contributions = summary.effectiveMatrix[obj.id] || {}
      const objTotalW = Object.values(contributions).reduce((a, b) => a + b, 0)
      if (objTotalW <= 0) {
        byObjective[obj.id] = 0
        return
      }
      let scoreRatioSum = 0
      modules.forEach((m) => {
        const c = contributions[m.key] || 0
        if (c <= 0) return
        const max = Number(m.fullScore) || 100
        const ratio = max > 0 ? Math.min(1, Math.max(0, (Number(s.scores?.[m.key]) || 0) / max)) : 0
        scoreRatioSum += (ratio * c) / objTotalW
      })
      byObjective[obj.id] = roundNum(scoreRatioSum, 3)
      weightedSum += scoreRatioSum * objTotalW
      totalW += objTotalW
    })
    const overall = totalW > 0 ? roundNum(weightedSum / totalW, 3) : 0
    return {
      id: s.id,
      studentNo: s.studentNo,
      name: s.name,
      className: s.className,
      overall,
      achieved: overall >= threshold,
      byObjective
    }
  })

  const totalObjWeight = objectiveResults.reduce((s, r) => s + r.weight, 0)
  const overallAttainment = totalObjWeight > 0
    ? roundNum(objectiveResults.reduce((s, r) => s + r.value * r.weight, 0) / totalObjWeight, 3)
    : 0
  const achievedCount = studentAttainments.filter((s) => s.achieved).length
  const passRate = studentAttainments.length ? roundNum((achievedCount / studentAttainments.length) * 100, 1) : 0

  const buckets = [
    { label: '0.00–0.59', min: 0, max: 0.6, count: 0 },
    { label: '0.60–0.69', min: 0.6, max: 0.7, count: 0 },
    { label: '0.70–0.79', min: 0.7, max: 0.8, count: 0 },
    { label: '0.80–0.89', min: 0.8, max: 0.9, count: 0 },
    { label: '0.90–1.00', min: 0.9, max: 1.01, count: 0 }
  ]
  studentAttainments.forEach((s) => {
    const b = buckets.find((item) => s.overall >= item.min && s.overall < item.max)
    if (b) b.count += 1
  })

  return {
    threshold,
    studentCount: studentAttainments.length,
    overallAttainment,
    overallAchieved: overallAttainment >= threshold,
    achievedObjectiveCount: objectiveResults.filter((r) => r.achieved).length,
    passRate,
    objectiveResults,
    studentAttainments,
    distribution: buckets,
    moduleAverages
  }
}

export function buildAiSuggestion(kind, state) {
  const courseName = state.info.basic.nameZh
  const totalHours = Number(state.info.basic.totalHours) || 32
  const planData = getActivePlanData(state)
  const objectives = planData.objectives || []

  if (kind === 'objectives') {
    return buildDefaultObjectives(courseName, state.info.fit.courseType, 3).map((item, idx) => ({
      ...item,
      id: makeId(`obj-ai-${idx}`)
    }))
  }
  if (kind === 'syllabus') {
    return buildDefaultSyllabus(courseName, totalHours, objectives).map((item, idx) => ({
      ...item,
      id: makeId(`syl-ai-${idx}`)
    }))
  }
  if (kind === 'criteria') {
    return (planData.assessment.modules || []).map((m) => ({
      key: m.key,
      name: m.name,
      criteria: m.criteria || `结合《${courseName}》课程目标与${m.name}考核要点，按完成质量、规范性及分析深度分档评分。`,
      fullScore: Number(m.fullScore) || 100
    }))
  }
  if (kind === 'assessment') {
    return buildDefaultAssessment(objectives)
  }
  return []
}

export function buildCourseJsonExport(state, selectedModules = ['info', 'objectives', 'syllabus', 'assessment', 'attainment', 'team', 'history', 'outcomes']) {
  const planData = getActivePlanData(state)
  const payload = {
    courseName: state.info.basic.nameZh,
    courseCode: state.info.basic.code,
    plan: state.meta.activePlanName,
    version: state.meta.activeVersionName,
    exportedAt: formatTimestamp()
  }
  if (selectedModules.includes('info')) payload.info = state.info
  if (selectedModules.includes('objectives')) payload.objectives = planData.objectives
  if (selectedModules.includes('syllabus')) payload.syllabus = planData.syllabus
  if (selectedModules.includes('assessment')) payload.assessment = planData.assessment
  if (selectedModules.includes('attainment')) payload.attainment = computeAttainmentReport(planData.objectives, planData.assessment, planData.attainment)
  if (selectedModules.includes('team')) payload.team = state.team
  if (selectedModules.includes('history')) payload.history = state.history
  if (selectedModules.includes('outcomes')) payload.outcomes = state.outcomes
  return JSON.stringify(payload, null, 2)
}

export function buildCourseDocumentHtml(state, selectedModules = ['info', 'objectives', 'syllabus', 'assessment']) {
  const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]))
  const planData = getActivePlanData(state)
  const blocks = [`<h1>${esc(state.info.basic.nameZh)}（${esc(state.info.basic.code)}）课程档案</h1>`, `<p>培养方案：${esc(state.meta.activePlanName)} · ${esc(state.meta.activeVersionName)}　导出时间：${esc(formatTimestamp())}</p>`]
  if (selectedModules.includes('info')) {
    blocks.push(`<h2>一、课程基本信息</h2><table><tr><th>课程名称</th><td>${esc(state.info.basic.nameZh)}</td><th>课程代码</th><td>${esc(state.info.basic.code)}</td></tr><tr><th>学分</th><td>${esc(state.info.basic.credit)}</td><th>总学时</th><td>${esc(state.info.basic.totalHours)}（理论${esc(state.info.basic.theoryHours)}/实验${esc(state.info.basic.labHours)}/实践${esc(state.info.basic.practiceHours)}）</td></tr><tr><th>课程简介</th><td colspan="3">${esc(state.info.basic.summaryZh)}</td></tr></table>`)
  }
  if (selectedModules.includes('objectives')) {
    blocks.push(`<h2>二、课程教学目标</h2><table><tr><th>编号</th><th>目标内容</th><th>标签</th></tr>${planData.objectives.map((o) => `<tr><td>${esc(o.name)}</td><td>${esc(o.content)}</td><td>${esc((o.tags || []).join('、'))}</td></tr>`).join('')}</table>`)
  }
  if (selectedModules.includes('syllabus')) {
    blocks.push(`<h2>三、教学内容与要求</h2><table><tr><th>序号</th><th>教学内容</th><th>教学要求</th><th>学时</th><th>教学方式</th></tr>${planData.syllabus.map((s, i) => `<tr><td>${i + 1}</td><td>${esc(s.title)}</td><td>${esc(s.requirement)}</td><td>${esc(s.hours)}</td><td>${esc(s.method)}</td></tr>`).join('')}</table>`)
  }
  if (selectedModules.includes('assessment')) {
    blocks.push(`<h2>四、课程考核评价</h2><table><tr><th>考核模块</th><th>模块占比</th><th>满分</th><th>评价标准及方式</th></tr>${planData.assessment.modules.map((m) => `<tr><td>${esc(m.name)}</td><td>${esc(m.weight)}%</td><td>${esc(m.fullScore)}</td><td>${esc(m.criteria)}</td></tr>`).join('')}</table>`)
  }
  return `<!DOCTYPE html><html lang="zh-CN"><head><meta charset="utf-8"><title>${esc(state.info.basic.nameZh)}</title><style>body{font-family:"PingFang SC","Microsoft YaHei",sans-serif;padding:24px;color:#223454}table{width:100%;border-collapse:collapse;margin:12px 0 24px}th,td{border:1px solid #d7dfef;padding:8px 10px;text-align:left;font-size:13px}th{background:#f5f7ff}</style></head><body>${blocks.join('\n')}</body></html>`
}

export function buildCsvTemplate(modules = [], students = []) {
  const active = modules.filter((m) => m.weight > 0)
  const cols = active.length ? active : modules
  const header = ['学号', '姓名', '教学班', ...cols.map((m) => `${m.name}(满分${m.fullScore})`)]
  const rows = students.map((s) => [s.studentNo, s.name, s.className, ...cols.map((m) => s.scores?.[m.key] ?? 0)])
  return [header, ...rows].map((row) => row.join(',')).join('\n')
}
