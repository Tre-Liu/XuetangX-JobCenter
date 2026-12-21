/* Spatial 3D Campus portal shell for 未来学习中心2 (variant="spatial").
   Drives FutureLearningCenterSpatial3D (Three.js WebGL) with projected 3D landmark
   badges, camera presets, volumetric arcs, inspector HUD, hub drawer, and global search.
   Gracefully falls back to 2D isometric map if WebGL is unavailable. */
;(function (root) {
  if (root.FutureLearningCenterSpatial) return

  const WORLD_W = 1376
  const WORLD_H = 768
  const WORLD_RATIO = WORLD_W / WORLD_H
  const MIN_ZOOM = 1
  const MAX_ZOOM = 2.15

  const esc = (value = '') =>
    String(value).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]))

  const reducedMotion = () => Boolean(root.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches)

  const ICONS = {
    hub: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18M3.6 9h16.8M3.6 15h16.8"/></svg>',
    talent: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 10 12 5 2 10l10 5 10-5z"/><path d="M6 12v5c0 1.7 2.7 3 6 3s6-1.3 6-3v-5"/></svg>',
    problem: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3"/><circle cx="12" cy="17" r=".8" fill="currentColor"/><circle cx="12" cy="12" r="9.5"/></svg>',
    resource: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3 3 7.5 12 12l9-4.5L12 3z"/><path d="M3 12l9 4.5 9-4.5"/><path d="M3 16.5 12 21l9-4.5"/></svg>',
    learning: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="2.6"/><circle cx="5.5" cy="6.5" r="2"/><circle cx="18.5" cy="7" r="2"/><circle cx="6.5" cy="18" r="2"/><circle cx="18" cy="17.5" r="2"/><path d="M9.9 10.3 7.1 7.9M14.2 10.5l2.6-2.1M10.1 13.8l-2.3 2.6M14.1 13.7l2.3 2.3"/></svg>',
    industry: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 21h18"/><path d="M5 21V9l5 3V9l5 3V5l4 2v14"/><path d="M9 17h2M14 17h2"/></svg>',
    literacy: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 21c4.8-3.2 8-6.6 8-11a5 5 0 0 0-8-4 5 5 0 0 0-8 4c0 4.4 3.2 7.8 8 11z"/></svg>',
    sharing: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="6" cy="12" r="3"/><circle cx="18" cy="6" r="3"/><circle cx="18" cy="18" r="3"/><path d="M8.7 10.7 15.3 7.3M8.7 13.3l6.6 3.4"/></svg>',
    decision: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 19h16"/><rect x="6" y="11" width="3" height="8" rx="1"/><rect x="11" y="7" width="3" height="12" rx="1"/><rect x="16" y="4" width="3" height="15" rx="1"/></svg>',
    map: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="3 6 9 3 15 6 21 3 21 18 15 21 9 18 3 21"/><line x1="9" y1="3" x2="9" y2="18"/><line x1="15" y1="6" x2="15" y2="21"/></svg>',
    search: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>',
    theme: '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><circle cx="12" cy="12" r="8" fill="none" stroke="currentColor" stroke-width="1.7"/><path d="M12 4a8 8 0 0 1 0 16Z" fill="currentColor"/></svg>',
    links: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 18c2-6 5-10 8-10s6 4 8 10"/><circle cx="4" cy="18" r="2"/><circle cx="12" cy="8" r="2"/><circle cx="20" cy="18" r="2"/></svg>',
    orbit: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><ellipse cx="12" cy="12" rx="9" ry="4.5"/><path d="M15.5 6.5 18 8.2 15.2 9.8"/><circle cx="12" cy="12" r="2"/></svg>',
    editorial: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 6h16M4 12h11M4 18h8"/></svg>',
    compass: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><polygon points="16.2 7.8 14.1 14.1 7.8 16.2 9.9 9.9 16.2 7.8"/></svg>',
    macro: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="15 3 21 3 21 9"/><polyline points="9 21 3 21 3 15"/><line x1="21" y1="3" x2="14" y2="10"/><line x1="3" y1="21" x2="10" y2="14"/></svg>',
    reset: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/></svg>',
  }

  function landmarkIdForTab(tabId = '') {
    if (!tabId || tabId === 'home' || tabId === 'hub') return 'hub'
    if (tabId === 'resource' || tabId.startsWith('resource-')) return 'resource'
    if (tabId === 'learning' || tabId.startsWith('learning-')) return 'learning'
    if (tabId === 'decision' || tabId.startsWith('decision-')) return 'decision'
    return tabId
  }

  function buildLandmarks(data = {}) {
    const school = data.school || {}
    const teachers = data.teachers || []
    const courses = data.courses || []
    const courseGroups = data.courseGroups || []
    const courseware = data.interactiveCourseware || []
    const toolbox = data.teachingToolbox || []
    const agents = data.teachingAgents || []
    const tasks = data.learningWorkTasks || []
    const qualityItems = data.qualityRequirementItems || []
    const sharing = data.openSharingShowcase || {}
    const decision = data.dataDecisionShowcase || {}
    const decisionKpis = decision.kpis || []

    return [
      {
        id: 'hub',
        name: '专业全景枢纽',
        building: '中央穹顶大厅',
        en: 'CAMPUS HUB',
        isHub: true,
        x: 50.0,
        y: 49.0,
        accent: '#0ea5e9',
        targetTab: 'hub',
        tagline: `${school.name || '内蒙古大学'} · ${school.major || '生物制造专业'}空间总览`,
        summary: '位于智慧校园几何中枢，聚合专业建设概况、专业全景图、名师风采与优秀课程资源，向外辐射串联八大核心中心。',
        metrics: [
          { label: '毕业总学分', value: `${school.totalCredits || 165} 学分` },
          { label: '核心名师', value: `${teachers.length || 8} 位` },
          { label: '主干课程', value: `${courses.length || 12} 门` },
        ],
        subLinks: [
          { label: '专业概况', desc: '培养目标、专业特色与办学脉络', hubTab: 'overview' },
          { label: '专业全景图', desc: '产业、岗位、能力与课程全景关联', hubTab: 'panorama' },
          { label: '名师风采', desc: '专业核心教学与科研团队介绍', hubTab: 'teachers' },
          { label: '优秀课程', desc: '核心课程与上中下游特色方向课程', hubTab: 'courses' },
        ],
        connections: ['talent', 'problem', 'resource', 'learning', 'industry', 'literacy', 'sharing', 'decision'],
      },
      {
        id: 'talent',
        name: '人才培养',
        building: '崇德学术馆',
        en: 'TALENT PLAN',
        x: 29.0,
        y: 26.0,
        accent: '#3b82f6',
        targetTab: 'talent',
        entryLabel: '人才培养方案',
        entryDesc: '查看培养方案全文、章节导航与学分构成',
        tagline: '培养方案 · 学分结构 · 毕业要求',
        summary: '呈现《生物制造专业人才培养方案》完整文本、章节定位与学分构成，贯通培养目标与 12 项毕业要求指标点。',
        metrics: [
          { label: '毕业学分', value: `${school.totalCredits || 165} 学分` },
          { label: '实践环节', value: '49.5 学分' },
          { label: '培养目标', value: `${(data.goals || []).length || 4} 项` },
        ],
        subLinks: [],
        connections: ['hub', 'problem', 'learning', 'literacy', 'decision'],
      },
      {
        id: 'problem',
        name: '问题中心',
        building: '双螺旋探索塔',
        en: 'PROBLEM CENTER',
        x: 49.5,
        y: 18.5,
        accent: '#8b5cf6',
        targetTab: 'problem',
        entryLabel: '专业核心问题图谱',
        entryDesc: '探索科学工程问题与课程能力支撑脉络',
        tagline: '专业核心问题图谱 · 复杂工程拆解',
        summary: '以生物制造领域真实科学与工程难题为牵引，建立“核心问题 → 课程支撑 → 能力进阶”的问题驱动学习脉络。',
        metrics: [
          { label: '问题图谱', value: '双翼 + 鱼骨' },
          { label: '驱动任务', value: `${tasks.length || 8} 项` },
          { label: '毕业要求', value: `${(data.graduationRequirements || []).length || 4} 大维度` },
        ],
        subLinks: [],
        connections: ['hub', 'talent', 'resource', 'learning'],
      },
      {
        id: 'resource',
        name: '资源中心',
        building: '智汇资源港',
        en: 'RESOURCE CENTER',
        x: 73.5,
        y: 24.5,
        accent: '#06b6d4',
        targetTab: 'resource-courseware',
        tagline: '交互课件 · 百宝箱 · 智能体 · 任务库 · 课程资源',
        summary: '汇聚沉浸式仿真课件、分课程教学微工具、学科智能体、学习型工作任务库及全周期课程资源，支撑课岗转化与混合式教学。',
        metrics: [
          { label: '交互课件', value: `${courseware.length || 5} 套` },
          { label: '课程资源', value: `${(data.courseResources || []).length || 30} 门` },
          { label: '智能体 / 任务', value: `${agents.length || 6} / ${tasks.length || 8}` },
        ],
        subLinks: [
          { label: '交互课件', desc: '沉浸式仿真实验与探究式交互课件', tab: 'resource-courseware' },
          { label: '教学百宝箱', desc: '按课程与场景聚合的教学微工具库', tab: 'resource-toolbox' },
          { label: '智能体', desc: '学科导学、实验诊断与工艺分析智能体', tab: 'resource-agents' },
          { label: '学习任务库', desc: '衔接岗位典型任务的课程工作任务库', tab: 'resource-tasks' },
          { label: '课程资源', desc: '按学期与课程类型编排的全周期课程资源矩阵', tab: 'resource-courses' },
        ],
        connections: ['hub', 'problem', 'industry', 'learning'],
      },
      {
        id: 'learning',
        name: '学习中心',
        building: '星环学习坊',
        en: 'LEARNING CENTER',
        x: 18.0,
        y: 49.5,
        accent: '#10b981',
        targetTab: 'learning-knowledge',
        tagline: '知识图谱 · 共建课程群 · 能力图谱',
        summary: '以知识领域星图、上中下游四大特色共建课程群图谱和工程能力维度矩阵，构建个性化专业学习导航体系。',
        metrics: [
          { label: '核心图谱', value: '3 大视图' },
          { label: '特色课程群', value: `${courseGroups.length || 4} 组` },
          { label: '覆盖课程', value: `${courses.length || 12} 门` },
        ],
        subLinks: [
          { label: '知识领域图谱', desc: '专业知识星图与跨课程知识关联', tab: 'learning-knowledge' },
          { label: '共建课程群图谱', desc: '核心课与上中下游特色课程群结构', tab: 'learning-course-group' },
          { label: '能力图谱', desc: '专业核心能力维度与工程实践矩阵', tab: 'learning-ability' },
        ],
        connections: ['hub', 'talent', 'problem', 'literacy', 'resource'],
      },
      {
        id: 'industry',
        name: '产教中心',
        building: '生物智造园',
        en: 'INDUSTRY HUB',
        x: 81.0,
        y: 50.5,
        accent: '#f59e0b',
        targetTab: 'industry',
        entryLabel: '产业链与岗位画像',
        entryDesc: '查看上中下游产业链图景与岗位匹配关系',
        tagline: '全产业链图景 · 岗位画像 · 产教联动',
        summary: '对接生物制造上游元件创制、中游发酵放大与下游纯化质控产业链，联通岗位能力画像与专业课程体系。',
        metrics: [
          { label: '产业环节', value: '上中下游全链' },
          { label: '对接任务', value: `${tasks.length || 8} 项任务` },
          { label: '协同方向', value: '乳品·医药·绿色' },
        ],
        subLinks: [],
        connections: ['hub', 'resource', 'decision', 'sharing'],
      },
      {
        id: 'literacy',
        name: '素养中心',
        building: '青莲素养轩',
        en: 'LITERACY CENTER',
        x: 27.0,
        y: 71.0,
        accent: '#ec4899',
        targetTab: 'literacy',
        entryLabel: '专业素养图谱',
        entryDesc: '查看素养观测点、思政主线与育人体系',
        tagline: '兴蒙固边 · 工程伦理 · 绿色制造素养',
        summary: '聚焦科学精神、生物安全伦理与服务北疆绿色发展使命，通过素养图谱与观测矩阵落地课程思政与价值引领。',
        metrics: [
          { label: '素养观测点', value: `${qualityItems.length || 8} 项` },
          { label: '价值主线', value: '兴蒙固边·双碳' },
          { label: '呈现视图', value: '图谱 + 树形' },
        ],
        subLinks: [],
        connections: ['hub', 'learning', 'talent', 'sharing'],
      },
      {
        id: 'sharing',
        name: '开放共享中心',
        building: '水韵共享桥',
        en: 'OPEN SHARING',
        x: 50.0,
        y: 78.5,
        accent: '#14b8a6',
        targetTab: 'sharing',
        entryLabel: '开放共享门户',
        entryDesc: '浏览校际协作、产教联合体与平台互通资源',
        tagline: '校际协作 · 产教联合体 · 平台互通',
        summary: sharing.subtitle || '面向校际协作、区域产教联合体与国家重点实验室资源互通的开放门户。',
        metrics: [
          { label: '协作板块', value: `${(sharing.cards || []).length || 3} 大方向` },
          { label: '依托平台', value: '国家重点实验室' },
          { label: '共享形态', value: '课程·实验·标准' },
        ],
        subLinks: [],
        connections: ['hub', 'literacy', 'industry', 'decision'],
      },
      {
        id: 'decision',
        name: '数据决策中心',
        building: '晶穹决策台',
        en: 'DATA DECISION',
        x: 74.5,
        y: 71.5,
        accent: '#2563eb',
        targetTab: 'decision-overview',
        tagline: '专业全局概览 · 专业达成度分析 · AI课程运行 · 个性化学习路径',
        summary: decision.subtitle || '贯通生物制造专业全局概览、专业达成度分析、AI课程运行监测与学生个性化学习路径的数智决策驾驶舱。',
        metrics: [
          { label: '毕业指标覆盖', value: decisionKpis[0]?.value || '12 / 12' },
          { label: '实践学分占比', value: decisionKpis[1]?.value || '30.0%' },
          { label: 'AI主干课程', value: decisionKpis[2]?.value || '12 门' },
        ],
        subLinks: [
          { label: '专业全局概览', desc: '培养目标、毕业要求、课程体系与数智资源映射', tab: 'decision-overview' },
          { label: '专业达成度分析', desc: '毕业要求雷达对比、指标点达成与支撑课程明细', tab: 'decision-attainment' },
          { label: 'AI课程运行', desc: 'AI课程调用态势、智能体筛选与课程活跃排行', tab: 'decision-ai-course' },
          { label: '个性化学习路径', desc: '自适应学习方案、知识点热力与学生成长画像', tab: 'decision-learning-path' },
        ],
        connections: ['hub', 'industry', 'sharing', 'talent'],
      },
    ]
  }

  function buildEdges(landmarks) {
    const seen = new Set()
    const edges = []
    for (const lm of landmarks) {
      for (const targetId of lm.connections || []) {
        const key = [lm.id, targetId].sort().join('--')
        if (seen.has(key)) continue
        seen.add(key)
        edges.push({ from: lm.id, to: targetId, isHubEdge: lm.id === 'hub' || targetId === 'hub' })
      }
    }
    return edges
  }

  function bezierPath(a, b) {
    const x1 = (a.x / 100) * WORLD_W
    const y1 = (a.y / 100) * WORLD_H
    const x2 = (b.x / 100) * WORLD_W
    const y2 = (b.y / 100) * WORLD_H
    const mx = (x1 + x2) / 2
    const my = (y1 + y2) / 2
    const dx = x2 - x1
    const dy = y2 - y1
    const dist = Math.hypot(dx, dy) || 1
    const curve = Math.min(48, dist * 0.14)
    const cx = mx - (dy / dist) * curve
    const cy = my + (dx / dist) * curve
    return `M ${x1.toFixed(1)} ${y1.toFixed(1)} Q ${cx.toFixed(1)} ${cy.toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}`
  }

  function buildSearchIndex(landmarks, data = {}) {
    const items = []
    for (const lm of landmarks) {
      items.push({
        kind: lm.isHub ? '空间枢纽' : '中心地标',
        title: lm.name,
        subtitle: `${lm.building} · ${lm.tagline}`,
        landmarkId: lm.id,
        action: lm.isHub ? { type: 'hub', hubTab: 'overview' } : { type: 'enter', tab: lm.targetTab, landmarkId: lm.id },
        keywords: `${lm.name} ${lm.building} ${lm.en} ${lm.tagline} ${lm.summary}`.toLowerCase(),
      })
      for (const sub of lm.subLinks || []) {
        items.push({
          kind: lm.name,
          title: sub.label,
          subtitle: lm.isHub ? `专业全景枢纽 · ${sub.label}` : `${lm.name}子模块`,
          landmarkId: lm.id,
          action: sub.hubTab
            ? { type: 'hub', hubTab: sub.hubTab }
            : { type: 'enter', tab: sub.tab, landmarkId: lm.id },
          keywords: `${sub.label} ${lm.name} ${lm.building}`.toLowerCase(),
        })
      }
    }
    for (const course of data.courses || []) {
      items.push({
        kind: '专业课程',
        title: course.name,
        subtitle: `${course.category || '核心课程'} · ${course.credits || ''}`,
        landmarkId: 'learning',
        action: { type: 'course', id: course.code },
        keywords: `${course.name} ${course.category || ''} ${course.description || ''} ${course.teacher || ''}`.toLowerCase(),
      })
    }
    for (const teacher of data.teachers || []) {
      items.push({
        kind: '名师团队',
        title: teacher.name,
        subtitle: `${teacher.title || ''} · ${teacher.department || ''}`,
        landmarkId: 'hub',
        action: { type: 'teacher', id: teacher.id },
        keywords: `${teacher.name} ${teacher.title || ''} ${teacher.research || ''} ${(teacher.courses || []).join(' ')}`.toLowerCase(),
      })
    }
    for (const task of data.learningWorkTasks || []) {
      const courseName = task.course?.name || ''
      const roleName = task.role?.name || ''
      items.push({
        kind: '学习任务',
        title: task.title,
        subtitle: `${task.code || ''} · ${courseName || roleName}`,
        landmarkId: 'resource',
        action: { type: 'task', id: task.id },
        keywords: `${task.title} ${task.code || ''} ${courseName} ${roleName}`.toLowerCase(),
      })
    }
    return items
  }

  class SpatialCampusController {
    constructor(host, container) {
      this.host = host
      this.container = container
      this.data = host.data || {}
      this.landmarks = buildLandmarks(this.data)
      this.landmarkById = new Map(this.landmarks.map(item => [item.id, item]))
      this.edges = buildEdges(this.landmarks)
      this.searchIndex = buildSearchIndex(this.landmarks, this.data)

      this.mode = '3d' // default 3D; users can switch between 3D and 2D, or falls back to 2D if WebGL fails
      this.canUse3d = false
      this._backgroundPaused = false
      this._pinsIn3D = true
      this._modeTransitionSeq = 0
      this._modeTransitionTimers = []
      this._modeTransitionRaf = null
      this.engine3d = null
      this.pinEls = new Map()

      // Fallback 2D camera state
      this.zoom = 1
      this.tx = 0
      this.ty = 0
      this.baseW = WORLD_W
      this.baseH = WORLD_H
      this.stageW = 0
      this.stageH = 0

      this.selectedId = null
      this.hoveredId = null
      this.showLinks = true
      this.showIntro = true
      this.autoOrbit = false
      this.cameraPreset = 'aerial'
      this.searchQuery = ''
      this.searchOpen = false
      this.hubOpen = false
      this.hubTab = 'overview'
      this.hubCourseFilter = 'all'
      this.hubPanoramaRenderer = null
      this.diving = false
      this.loading = true
      this.destroyed = false

      this._drag = null
      this._timers = []
      this._ro = null
      this._themeObserver = null

      this.render()
      this.bind()
      this.init3DOrFallback()
    }

    schedule(fn, delay) {
      const id = setTimeout(fn, delay)
      this._timers.push(id)
      return id
    }

    destroy() {
      this.destroyed = true
      this.clearModeTransition()
      this._timers.forEach(clearTimeout)
      this._timers = []
      this.destroyHubPanorama()
      if (this.engine3d) {
        this.engine3d.destroy()
        this.engine3d = null
      }
      if (this._ro) {
        this._ro.disconnect()
        this._ro = null
      }
      if (this._themeObserver) {
        this._themeObserver.disconnect()
        this._themeObserver = null
      }
      if (this._onKeyDown) document.removeEventListener('keydown', this._onKeyDown)
      if (this._onDocClick) document.removeEventListener('click', this._onDocClick)
      if (this._onPointerMove) root.removeEventListener('pointermove', this._onPointerMove)
      if (this._onPointerUp) root.removeEventListener('pointerup', this._onPointerUp)
    }

    destroyHubPanorama() {
      if (this.hubPanoramaRenderer) {
        try { this.hubPanoramaRenderer.destroy?.() } catch { /* ignore */ }
        this.hubPanoramaRenderer = null
      }
    }

    isDarkTheme() {
      const shell = this.host.closest('.results-portal-shell')
      return shell?.dataset.theme !== 'light'
    }

    render() {
      const school = this.data.school || {}
      const goals = this.data.goals || []
      const heroMetrics = school.heroMetrics || []
      const ambientMetrics = [
        heroMetrics[0] && { value: heroMetrics[0].value, unit: heroMetrics[0].unit, label: '毕业总学分', basis: heroMetrics[0].basis },
        heroMetrics[1] && { value: heroMetrics[1].value, unit: heroMetrics[1].unit, label: '实践教学', basis: heroMetrics[1].basis },
        heroMetrics[2] && { value: heroMetrics[2].value, unit: heroMetrics[2].unit, label: '博士师资', basis: heroMetrics[2].basis },
        heroMetrics[4] && { value: heroMetrics[4].value, unit: heroMetrics[4].unit, label: '发明专利', basis: heroMetrics[4].basis },
      ].filter(Boolean)
      const shortDuration = String(school.duration || '学制 4 年').replace(/（.*?）/g, '').trim()
      const mapSrc = `${this.host.assetBase}future-campus-map.jpg`
      const logoSrc = `${this.host.assetBase}imu-logo.png`
      const exitHref = this.host.getAttribute('exit-href') || './'

      const topRightControls = this.host.isEditing
        ? `<div class="flc-sp-actions">
             <button type="button" class="flc-sp-glass-btn" data-sp-theme aria-label="切换深浅主题" title="切换昼夜光影主题">${ICONS.theme}</button>
             <button type="button" class="results-edit-control flc-sp-edit-btn" data-results-edit="style"><span class="results-source-icon" aria-hidden="true">&#xe879;</span>风格与布局</button>
           </div>`
        : `<div class="flc-sp-actions">
             <button type="button" class="flc-sp-glass-btn" data-sp-theme aria-label="切换深浅主题" title="切换昼夜光影氛围">${ICONS.theme}</button>
             <div class="flc-sp-user-pill"><span class="flc-user-dot"></span><strong>Tre_Liu</strong></div>
             <a href="${esc(exitHref)}" class="flc-sp-glass-btn results-source-icon" aria-label="返回专业工作台" title="返回专业工作台">&#xe7fa;</a>
           </div>`

      const edgesMarkup = this.edges.map(edge => {
        const a = this.landmarkById.get(edge.from)
        const b = this.landmarkById.get(edge.to)
        if (!a || !b) return ''
        const d = bezierPath(a, b)
        return `<g class="flc-sp-edge ${edge.isHubEdge ? 'is-hub-edge' : 'is-peer-edge'}" data-edge-from="${edge.from}" data-edge-to="${edge.to}">
          <path class="flc-sp-edge-base" d="${d}" />
          <path class="flc-sp-edge-flow" d="${d}" />
        </g>`
      }).join('')

      const pinsMarkup = this.landmarks.map(lm => {
        if (lm.isHub) {
          return `
            <div class="flc-sp-pin is-hub" data-sp-pin="${lm.id}" style="left:${lm.x}%;top:${lm.y}%;--pin-accent:${lm.accent};">
              <button type="button" class="flc-sp-hub-trigger" data-sp-select="${lm.id}" aria-label="${esc(lm.name)}（${esc(lm.building)}）">
                <span class="flc-sp-hub-core">
                  <span class="flc-sp-hub-kicker">START · 空间中枢</span>
                  <strong>${esc(lm.name)}</strong>
                </span>
                <span class="flc-sp-pin-stem" aria-hidden="true"></span>
                <span class="flc-sp-pin-beacon" aria-hidden="true"><span class="flc-sp-pin-pulse"></span></span>
              </button>
            </div>`
        }
        return `
          <div class="flc-sp-pin" data-sp-pin="${lm.id}" style="left:${lm.x}%;top:${lm.y}%;--pin-accent:${lm.accent};">
            <button type="button" class="flc-sp-pin-btn" data-sp-select="${lm.id}" aria-label="${esc(lm.name)}（${esc(lm.building)}）">
              <span class="flc-sp-pin-chip">
                <span class="flc-sp-pin-icon">${ICONS[lm.id] || ''}</span>
                <span class="flc-sp-pin-copy">
                  <strong>${esc(lm.name)}</strong>
                  <small>${esc(lm.building)}</small>
                </span>
              </span>
              <span class="flc-sp-pin-stem" aria-hidden="true"></span>
              <span class="flc-sp-pin-beacon" aria-hidden="true"><span class="flc-sp-pin-pulse"></span></span>
            </button>
          </div>`
      }).join('')

      this.container.innerHTML = `
        <section class="flc-sp-stage is-3d-mode is-loading" data-sp-stage aria-busy="true" aria-label="未来学习中心三维空间校园总图">
          <!-- Primary Real-Time 3D WebGL Viewport -->
          <div class="flc-sp-3d-host" data-sp-3d-host></div>

          <!-- Graceful 2D Fallback Layer (shown only when WebGL is unavailable) -->
          <div class="flc-sp-camera" data-sp-camera hidden>
            <div class="flc-sp-world" data-sp-world>
              <img class="flc-sp-map-img" src="${esc(mapSrc)}" alt="内蒙古大学生物制造专业未来学习中心空间校园总图" draggable="false" />
              <div class="flc-sp-atmosphere" aria-hidden="true"></div>
              <svg class="flc-sp-svg" viewBox="0 0 ${WORLD_W} ${WORLD_H}" preserveAspectRatio="none" aria-hidden="true">
                ${edgesMarkup}
              </svg>
            </div>
          </div>

          <!-- Projected 3D / 2D Landmark Pins Layer -->
          <div class="flc-sp-pins" data-sp-pins>
            ${pinsMarkup}
          </div>

          <!-- Ambient Editorial Layer (recessed major introduction framing the 3D campus) -->
          <div class="flc-sp-editorial" data-sp-editorial>
            <aside class="flc-sp-intro" aria-label="专业简介">
              <p class="flc-sp-intro-kicker">
                <span>专业介绍</span>
                <i aria-hidden="true"></i>
                <span>${esc(school.majorEn || 'Biomanufacturing')}</span>
              </p>
              <h1 class="flc-sp-intro-title">${esc(school.major || '生物制造专业')}</h1>
              <p class="flc-sp-intro-tagline">面向未来的新质生产力</p>
              <ul class="flc-sp-intro-facts" aria-label="专业基本信息">
                <li>${esc(school.degree || '工学学士')}</li>
                <li>${esc(shortDuration)}</li>
                <li>国家“双一流”学科</li>
              </ul>
              <div class="flc-sp-intro-body" data-sp-intro-scroll>
                <p>${esc(school.heroIntro || '')}</p>
              </div>
              <div class="flc-sp-intro-links" aria-label="专业全景快捷入口">
                <button type="button" class="flc-sp-intro-link is-primary" data-sp-open-hub="overview">
                  <span>完整专业概况</span><span aria-hidden="true">→</span>
                </button>
                <button type="button" class="flc-sp-intro-link" data-sp-open-hub="panorama">全景图</button>
                <button type="button" class="flc-sp-intro-link" data-sp-open-hub="teachers">名师</button>
                <button type="button" class="flc-sp-intro-link" data-sp-open-hub="courses">课程</button>
              </div>
            </aside>

            ${ambientMetrics.length ? `
              <div class="flc-sp-metrics-whisper" aria-label="专业建设核心指标">
                ${ambientMetrics.map(m => `
                  <div class="flc-sp-metric-item" title="${esc(m.basis || '')}">
                    <strong>${esc(m.value)}${m.unit ? `<em>${esc(m.unit)}</em>` : ''}</strong>
                    <span>${esc(m.label)}</span>
                  </div>`).join('')}
              </div>` : ''}

            <aside class="flc-sp-aside-note" aria-label="学院底蕴与培养目标">
              <p class="flc-sp-aside-kicker">学院底蕴 · 培养脉络</p>
              <p class="flc-sp-aside-brief">${esc(school.collegeBrief || '')}</p>
            </aside>
          </div>

          <!-- Spatial 3D Scene Loading Overlay -->
          <div class="flc-sp-loader" data-sp-loader role="status" aria-live="polite">
            <div class="flc-sp-loader-card">
              <div class="flc-sp-loader-emblem" aria-hidden="true">
                <span class="flc-sp-loader-glow"></span>
                <span class="flc-sp-loader-ring is-outer"></span>
                <span class="flc-sp-loader-ring is-inner"></span>
                <span class="flc-sp-loader-orbit"><i></i><i></i><i></i></span>
                <span class="flc-sp-loader-core">
                  <img src="${esc(logoSrc)}" alt="" width="34" height="34" onerror="this.style.display='none'" />
                </span>
              </div>
              <div class="flc-sp-loader-copy">
                <p class="flc-sp-loader-kicker">${esc(school.college || '生命科学学院')} · ${esc(school.major || '生物制造专业')}</p>
                <strong class="flc-sp-loader-title">正在构建三维智慧校园空间</strong>
              </div>
              <div class="flc-sp-loader-progress">
                <div class="flc-sp-loader-track" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="12" data-sp-loader-track>
                  <span class="flc-sp-loader-fill" data-sp-loader-fill style="width: 12%;"></span>
                </div>
                <div class="flc-sp-loader-meta">
                  <span data-sp-loader-status>正在初始化空间视图…</span>
                  <strong data-sp-loader-pct>12%</strong>
                </div>
              </div>
            </div>
          </div>

          <!-- Top HUD -->
          <div class="flc-sp-hud-top">
            <button type="button" class="flc-sp-brand-pill" data-sp-open-hub="overview" aria-label="查看专业全景概况">
              <img class="flc-sp-brand-logo" src="${esc(logoSrc)}" alt="内蒙古大学校徽" width="38" height="38" />
              <span class="flc-sp-brand-text">
                <strong>${esc(school.name || '内蒙古大学')} · 未来学习中心</strong>
                <span>${esc(school.college || '生命科学学院')}</span>
              </span>
            </button>

            <div class="flc-sp-search-wrap" data-sp-search-wrap>
              <label class="flc-sp-search-box">
                <span class="flc-sp-search-icon">${ICONS.search}</span>
                <input type="search" data-sp-search-input placeholder="检索中心、图谱、课程、学习任务或名师..." autocomplete="off" aria-label="检索校园空间与专业内容" />
                <kbd class="flc-sp-kbd" aria-hidden="true">/</kbd>
              </label>
              <div class="flc-sp-search-panel" data-sp-search-panel hidden></div>
            </div>

            ${topRightControls}
          </div>

          <!-- Landmark Preview Card (right floating panel) -->
          <aside class="flc-sp-inspector" data-sp-inspector hidden aria-label="选中中心概览"></aside>

          <div class="flc-sp-controls" role="group" aria-label="空间视角控制">
            <div class="flc-sp-mode-switch" data-sp-mode-switch data-active-mode="3d" role="group" aria-label="2D/3D 视图切换">
              <span class="flc-sp-mode-thumb" aria-hidden="true"></span>
              <button type="button" class="flc-sp-mode-btn is-active" data-sp-view-mode="3d" aria-pressed="true" title="切换至三维校园空间">3D</button>
              <button type="button" class="flc-sp-mode-btn" data-sp-view-mode="2d" aria-pressed="false" title="切换至二维平面总图">2D</button>
            </div>
            <span class="flc-sp-ctrl-sep" aria-hidden="true"></span>
            <button type="button" class="flc-sp-preset-btn is-active" data-sp-preset="aerial" title="切换 45° 鸟瞰视角">鸟瞰</button>
            <button type="button" class="flc-sp-preset-btn" data-sp-preset="low" title="切换低空建筑透视视角">低空</button>
            <span class="flc-sp-ctrl-sep" data-sp-3d-only aria-hidden="true"></span>
            <button type="button" class="flc-sp-ctrl-btn" data-sp-auto-orbit aria-pressed="false" title="开启/关闭环绕漫游">${ICONS.orbit}</button>
            <button type="button" class="flc-sp-ctrl-btn is-active" data-sp-toggle-links aria-pressed="true" title="显示/隐藏 3D 关联链路">${ICONS.links}</button>
            <button type="button" class="flc-sp-ctrl-btn is-active" data-sp-toggle-intro aria-pressed="true" aria-label="显示或隐藏专业简介" title="显示/隐藏专业简介">${ICONS.editorial}</button>
            <span class="flc-sp-ctrl-sep" aria-hidden="true"></span>
            <button type="button" class="flc-sp-ctrl-btn" data-sp-zoom="out" aria-label="拉远镜头" title="拉远">−</button>
            <span class="flc-sp-zoom-readout" data-sp-zoom-readout>100%</span>
            <button type="button" class="flc-sp-ctrl-btn" data-sp-zoom="in" aria-label="推近镜头" title="推近">＋</button>
            <button type="button" class="flc-sp-ctrl-btn" data-sp-reset aria-label="复位视角" title="复位全园视角">${ICONS.reset}</button>
          </div>

          <!-- Central Hub Drawer (专业全景速览抽屉) -->
          <div class="flc-sp-hub-overlay" data-sp-hub-overlay hidden></div>
        </section>`

      this.pinEls.clear()
      this.container.querySelectorAll('[data-sp-pin]').forEach(el => {
        this.pinEls.set(el.dataset.spPin, el)
      })
    }

    updateLoadingProgress(percent, statusText) {
      if (this.destroyed) return
      const clamped = Math.max(0, Math.min(100, Math.round(Number(percent) || 0)))
      const fill = this.container.querySelector('[data-sp-loader-fill]')
      const track = this.container.querySelector('[data-sp-loader-track]')
      const pct = this.container.querySelector('[data-sp-loader-pct]')
      const status = this.container.querySelector('[data-sp-loader-status]')
      if (fill) fill.style.width = `${clamped}%`
      if (track) track.setAttribute('aria-valuenow', String(clamped))
      if (pct) pct.textContent = `${clamped}%`
      if (status && statusText) status.textContent = statusText
    }

    finishLoading() {
      if (this.destroyed || !this.loading) return
      this.loading = false
      const stage = this.container.querySelector('[data-sp-stage]')
      const loader = this.container.querySelector('[data-sp-loader]')
      stage?.classList.remove('is-loading')
      stage?.setAttribute('aria-busy', 'false')
      if (!loader) return
      if (reducedMotion()) {
        loader.hidden = true
        return
      }
      loader.classList.add('is-leaving')
      this.schedule(() => {
        if (!this.destroyed) loader.hidden = true
      }, 380)
    }

    async init3DOrFallback() {
      const host3d = this.container.querySelector('[data-sp-3d-host]')
      if (!host3d || !root.FutureLearningCenterSpatial3D?.mount) {
        this.activate2DFallback()
        return
      }
      try {
        const engine = await root.FutureLearningCenterSpatial3D.mount(host3d, {
          landmarks: this.landmarks,
          edges: this.edges,
          isDark: this.isDarkTheme(),
          isCancelled: () => this.destroyed,
          onProgress: (pct, text) => this.updateLoadingProgress(pct, text),
          onHover: id => {
            if (id !== this.hoveredId) {
              this.hoveredId = id
              this.syncHighlights()
            }
          },
          onSelect: id => {
            if (!id) {
              if (this.selectedId) this.selectLandmark(null)
              return
            }
            const lm = this.landmarkById.get(id)
            if (!lm) return
            if (this.selectedId === id) {
              if (lm.isHub) this.openHub('overview')
              else this.enterCenter(lm.targetTab, lm.id)
            } else {
              this.selectLandmark(id, true)
            }
          },
          onDoubleSelect: id => {
            const lm = this.landmarkById.get(id)
            if (!lm) return
            if (lm.isHub) this.openHub('overview')
            else this.enterCenter(lm.targetTab, lm.id)
          },
          onProjectLabels: positions => this.applyProjectedLabels(positions),
          onZoomChange: pct => {
            const readout = this.container.querySelector('[data-sp-zoom-readout]')
            if (readout) readout.textContent = `${pct}%`
            this.syncZoomVisibility(pct)
          },
        })
        if (!engine || this.destroyed) {
          engine?.destroy()
          return
        }
        this.canUse3d = true
        this.mode = '3d'
        this.engine3d = engine
        this.engine3d.applyTheme(this.isDarkTheme())
        this.engine3d.setState({
          selectedId: this.selectedId,
          hoveredId: this.hoveredId,
          showLinks: this.showLinks,
        })
        this.syncViewModeUI()
        this.finishLoading()
      } catch {
        if (!this.destroyed) this.activate2DFallback()
      }
    }

    clearModeTransition() {
      this._modeTransitionTimers.forEach(clearTimeout)
      this._modeTransitionTimers = []
      if (this._modeTransitionRaf) {
        cancelAnimationFrame(this._modeTransitionRaf)
        this._modeTransitionRaf = null
      }
      const stage = this.container.querySelector('[data-sp-stage]')
      stage?.classList.remove(
        'is-mode-transitioning',
        'is-to-2d',
        'is-to-2d-active',
        'is-to-3d',
        'is-to-3d-active',
        'is-pins-transitioning'
      )
    }

    scheduleModeStep(seq, fn, delay) {
      const id = setTimeout(() => {
        if (this.destroyed || seq !== this._modeTransitionSeq) return
        fn()
      }, delay)
      this._modeTransitionTimers.push(id)
      return id
    }

    mountPinsTo2D() {
      this._pinsIn3D = false
      const pins = this.container.querySelector('[data-sp-pins]')
      const world = this.container.querySelector('[data-sp-world]')
      if (world && pins && pins.parentElement !== world) world.appendChild(pins)
      this.landmarks.forEach(lm => {
        const el = this.pinEls.get(lm.id)
        if (!el) return
        el.style.transform = ''
        el.style.zIndex = ''
        el.style.left = `${lm.x}%`
        el.style.top = `${lm.y}%`
        el.hidden = false
      })
    }

    mountPinsTo3D() {
      this._pinsIn3D = true
      const stage = this.container.querySelector('[data-sp-stage]')
      const pins = this.container.querySelector('[data-sp-pins]')
      const editorial = this.container.querySelector('[data-sp-editorial]')
      if (stage && pins && pins.parentElement !== stage) {
        stage.insertBefore(pins, editorial || null)
      }
    }

    apply2DMode({ resetCenter = true } = {}) {
      const stage = this.container.querySelector('[data-sp-stage]')
      const camera = this.container.querySelector('[data-sp-camera]')
      stage?.classList.remove('is-3d-mode')
      stage?.classList.add('is-2d-fallback')
      if (camera) camera.hidden = false
      this.mountPinsTo2D()
      this.measure2D(resetCenter)
    }

    syncViewModeUI() {
      const stage = this.container.querySelector('[data-sp-stage]')
      const is3D = this.mode === '3d'
      stage?.setAttribute('aria-label', is3D ? '未来学习中心三维空间校园总图' : '未来学习中心二维平面校园总图')

      const modeSwitch = this.container.querySelector('[data-sp-mode-switch]')
      if (modeSwitch) {
        modeSwitch.dataset.activeMode = this.mode
      }

      this.container.querySelectorAll('[data-sp-view-mode]').forEach(btn => {
        const mode = btn.dataset.spViewMode
        const active = mode === this.mode
        btn.classList.toggle('is-active', active)
        btn.setAttribute('aria-pressed', String(active))
        if (mode === '3d') {
          const disabled = !this.canUse3d
          btn.disabled = disabled
          btn.title = disabled ? '当前环境不支持三维视图' : '切换至三维校园空间'
        }
      })

      const hint = this.container.querySelector('[data-sp-aside-hint]')
      if (hint) {
        hint.textContent = is3D
          ? '拖拽旋转 · 滚轮缩放 · 点击地标进入中心'
          : '拖拽平移 · 滚轮缩放 · 点击地标进入中心'
      }

      const linksBtn = this.container.querySelector('[data-sp-toggle-links]')
      if (linksBtn) {
        linksBtn.title = is3D ? '显示/隐藏 3D 关联链路' : '显示/隐藏空间关联链路'
      }
    }

    setViewMode(nextMode) {
      const target = nextMode === '2d' ? '2d' : '3d'
      if (target === this.mode) return
      if (target === '3d' && (!this.canUse3d || !this.engine3d)) return

      const stage = this.container.querySelector('[data-sp-stage]')
      const camera = this.container.querySelector('[data-sp-camera]')

      this._modeTransitionSeq += 1
      const seq = this._modeTransitionSeq
      this.clearModeTransition()
      this._drag = null
      stage?.classList.remove('is-dragging')

      // Instant switch when user prefers reduced motion
      if (reducedMotion()) {
        if (target === '2d') {
          this.mode = '2d'
          if (this.autoOrbit) {
            this.autoOrbit = false
            const orbitBtn = this.container.querySelector('[data-sp-auto-orbit]')
            orbitBtn?.classList.remove('is-active')
            orbitBtn?.setAttribute('aria-pressed', 'false')
            this.engine3d?.setAutoOrbit(false)
          }
          this.engine3d?.setPaused(true)
          this.apply2DMode({ resetCenter: true })
          if (this.selectedId) {
            const lm = this.landmarkById.get(this.selectedId)
            if (lm) this.focusOnLandmark2D(lm, 1.18, true)
          }
        } else {
          this.mode = '3d'
          this.mountPinsTo3D()
          if (camera) camera.hidden = true
          stage?.classList.remove('is-2d-fallback')
          stage?.classList.add('is-3d-mode')
          this.engine3d.applyTheme(this.isDarkTheme())
          this.engine3d.resize?.()
          this.engine3d.setPaused(this._backgroundPaused)
          if (this.selectedId) {
            this.engine3d.focusLandmark(this.selectedId)
          } else {
            this.engine3d.setPreset(this.cameraPreset)
          }
          const pct = this.engine3d.getZoomPercent?.() || 100
          const readout = this.container.querySelector('[data-sp-zoom-readout]')
          if (readout) readout.textContent = `${pct}%`
          this.syncZoomVisibility(pct)
        }
        this.syncViewModeUI()
        this.syncHighlights()
        return
      }

      if (target === '2d') {
        this.mode = '2d'
        if (this.autoOrbit) {
          this.autoOrbit = false
          const orbitBtn = this.container.querySelector('[data-sp-auto-orbit]')
          orbitBtn?.classList.remove('is-active')
          orbitBtn?.setAttribute('aria-pressed', 'false')
          this.engine3d?.setAutoOrbit(false)
        }
        this.syncViewModeUI()

        // Phase 1 (0–420ms): lock 2D world to opacity 0 BEFORE unhiding camera so 2D never flashes
        stage?.classList.remove('is-2d-fallback')
        stage?.classList.add('is-3d-mode', 'is-mode-transitioning', 'is-to-2d')
        if (camera) camera.hidden = false
        this.measure2D(true)
        if (this.selectedId) {
          const lm = this.landmarkById.get(this.selectedId)
          if (lm) {
            const wx = (lm.x / 100) * this.baseW
            const wy = (lm.y / 100) * this.baseH
            const desiredX = this.stageW > 960 ? this.stageW * 0.41 : this.stageW * 0.5
            const desiredY = this.stageH * 0.48
            this.zoom = 1.18
            this.tx = desiredX - wx * this.zoom
            this.ty = desiredY - wy * this.zoom
            this.clampCamera2D()
            this.applyCamera2D(false)
          }
        }
        this.engine3d?.transitionTo2DView?.(440)

        // Phase 2 (380–760ms): once camera is leveled, softly cross-dissolve into the 2D floorplan
        this.scheduleModeStep(seq, () => {
          stage?.classList.add('is-to-2d-active', 'is-pins-transitioning')
        }, 380)

        // Re-anchor pins onto the 2D floorplan mid-dissolve (positions are already aligned)
        this.scheduleModeStep(seq, () => {
          this.mountPinsTo2D()
          this.syncHighlights()
          stage?.classList.remove('is-pins-transitioning')
        }, 540)

        // Settle into pure 2D mode and pause 3D GPU loop
        this.scheduleModeStep(seq, () => {
          stage?.classList.remove('is-3d-mode', 'is-mode-transitioning', 'is-to-2d', 'is-to-2d-active', 'is-pins-transitioning')
          stage?.classList.add('is-2d-fallback')
          this.engine3d?.setPaused(true)
          this.syncHighlights()
        }, 780)
      } else {
        this.mode = '3d'
        this.syncViewModeUI()

        // Phase 1: align 3D camera to the 2D floorplan framing, then cross-dissolve seamlessly
        if (camera) camera.hidden = false
        stage?.classList.remove('is-2d-fallback')
        stage?.classList.add('is-3d-mode', 'is-mode-transitioning', 'is-to-3d', 'is-pins-transitioning')

        this.engine3d.applyTheme(this.isDarkTheme())
        this.engine3d.resize?.()
        this.engine3d.setPaused(false)
        if (this.engine3d.transitionFrom2DView) {
          this.engine3d.transitionFrom2DView(this.cameraPreset, this.selectedId, 560, 160)
        } else if (this.selectedId) {
          this.engine3d.focusLandmark(this.selectedId)
        }

        const pct = this.engine3d.getZoomPercent?.() || 100
        const readout = this.container.querySelector('[data-sp-zoom-readout]')
        if (readout) readout.textContent = `${pct}%`
        this.syncZoomVisibility(pct)

        this._modeTransitionRaf = requestAnimationFrame(() => {
          this._modeTransitionRaf = requestAnimationFrame(() => {
            if (this.destroyed || seq !== this._modeTransitionSeq) return
            this._modeTransitionRaf = null
            stage?.classList.add('is-to-3d-active')
          })
        })

        // Re-anchor pins back to 3D projected layer once cross-dissolve is mostly complete
        this.scheduleModeStep(seq, () => {
          this.mountPinsTo3D()
          this.syncHighlights()
          stage?.classList.remove('is-pins-transitioning')
        }, 250)

        // Hide 2D layer after cross-dissolve while 3D camera finishes its smooth orbital sweep
        this.scheduleModeStep(seq, () => {
          if (camera) camera.hidden = true
          stage?.classList.remove('is-mode-transitioning', 'is-to-3d', 'is-to-3d-active', 'is-pins-transitioning')
          if (this._backgroundPaused) this.engine3d?.setPaused(true)
          this.syncHighlights()
        }, 420)
      }
    }

    activate2DFallback() {
      this.canUse3d = false
      this.mode = '2d'
      this.apply2DMode({ resetCenter: true })
      this.syncViewModeUI()
      this.updateLoadingProgress(76, '正在加载校园空间总图…')
      const mapImg = this.container.querySelector('.flc-sp-map-img')
      const complete2D = () => {
        this.updateLoadingProgress(100, '空间总图已就绪')
        this.finishLoading()
      }
      if (!mapImg || mapImg.complete) {
        this.schedule(complete2D, 80)
      } else {
        const done = () => {
          mapImg.removeEventListener('load', done)
          mapImg.removeEventListener('error', done)
          complete2D()
        }
        mapImg.addEventListener('load', done)
        mapImg.addEventListener('error', done)
        this.schedule(done, 1200)
      }
    }

    applyProjectedLabels(positions) {
      if (!this._pinsIn3D) return
      for (const [id, pos] of Object.entries(positions)) {
        const el = this.pinEls.get(id)
        if (!el) continue
        if (!pos.visible) {
          el.hidden = true
          continue
        }
        el.hidden = false
        el.style.left = '0px'
        el.style.top = '0px'
        el.style.transform = `translate3d(${pos.x.toFixed(1)}px, ${pos.y.toFixed(1)}px, 0) translate(-50%, -100%)`
        el.style.zIndex = id === this.selectedId || id === this.hoveredId
          ? '18'
          : String(Math.max(2, Math.min(14, Math.round((1 - pos.depth) * 18))))
      }
    }

    bind() {
      const stage = this.container.querySelector('[data-sp-stage]')
      if (!stage) return

      const shell = this.host.closest('.results-portal-shell')
      if (shell) {
        this._themeObserver = new MutationObserver(() => {
          this.engine3d?.applyTheme(this.isDarkTheme())
        })
        this._themeObserver.observe(shell, { attributes: true, attributeFilter: ['data-theme'] })
      }

      this._ro = new ResizeObserver(() => {
        if (this.mode === '2d') this.measure2D(false)
      })
      this._ro.observe(stage)

      // Stop auto-orbit when the user interacts with the 3D canvas
      stage.addEventListener('pointerdown', event => {
        if (event.target.closest('.flc-sp-3d-host')) {
          if (this.autoOrbit) {
            this.autoOrbit = false
            const orbitBtn = this.container.querySelector('[data-sp-auto-orbit]')
            orbitBtn?.classList.remove('is-active')
            orbitBtn?.setAttribute('aria-pressed', 'false')
          }
        }
      }, { passive: true })

      // Wheel zoom guard (strict viewport lock in both 3D & 2D modes)
      stage.addEventListener('wheel', event => {
        if (event.target.closest('.flc-sp-hub-body, .flc-sp-search-panel, .flc-sp-inspector-body')) return
        const introScroll = event.target.closest('[data-sp-intro-scroll]')
        if (introScroll && introScroll.scrollHeight > introScroll.clientHeight + 2) return
        event.preventDefault()
        if (this.diving || this.hubOpen) return
        if (this.mode === '2d') {
          const rect = stage.getBoundingClientRect()
          const factor = event.deltaY < 0 ? 1.12 : 1 / 1.12
          this.zoomAround2D(this.zoom * factor, event.clientX - rect.left, event.clientY - rect.top, false)
        }
      }, { passive: false })

      // 2D fallback drag handlers
      stage.addEventListener('pointerdown', event => {
        if (this.mode !== '2d' || event.button !== 0 || this.diving || this.hubOpen) return
        if (event.target.closest('button, a, input, .flc-sp-hud-top, .flc-sp-controls, .flc-sp-inspector, .flc-sp-hub-overlay')) return
        this._drag = {
          startX: event.clientX,
          startY: event.clientY,
          originTx: this.tx,
          originTy: this.ty,
          moved: false,
        }
        stage.classList.add('is-dragging')
      })

      this._onPointerMove = event => {
        if (!this._drag || this.mode !== '2d') return
        const dx = event.clientX - this._drag.startX
        const dy = event.clientY - this._drag.startY
        if (Math.abs(dx) > 3 || Math.abs(dy) > 3) this._drag.moved = true
        this.tx = this._drag.originTx + dx
        this.ty = this._drag.originTy + dy
        this.clampCamera2D()
        this.applyCamera2D(false)
      }

      this._onPointerUp = () => {
        if (!this._drag) return
        const wasMoved = this._drag.moved
        this._drag = null
        stage.classList.remove('is-dragging')
        if (!wasMoved && this.selectedId) {
          this.selectLandmark(null)
        }
      }
      root.addEventListener('pointermove', this._onPointerMove)
      root.addEventListener('pointerup', this._onPointerUp)

      // Hover highlights on landmark pins
      stage.addEventListener('mouseover', event => {
        const target = event.target.closest('[data-sp-select]')
        const id = target?.dataset.spSelect
        if (id && id !== this.hoveredId) {
          this.hoveredId = id
          this.syncHighlights()
        }
      })
      stage.addEventListener('mouseout', event => {
        const leaving = event.target.closest('[data-sp-select]')
        if (!leaving) return
        const related = event.relatedTarget?.closest?.('[data-sp-select]')
        if (!related) {
          this.hoveredId = null
          this.syncHighlights()
        }
      })

      // Double-click landmark pin enters directly
      stage.addEventListener('dblclick', event => {
        const pin = event.target.closest('[data-sp-select]')
        if (!pin) return
        const lm = this.landmarkById.get(pin.dataset.spSelect)
        if (!lm) return
        if (lm.isHub) this.openHub('overview')
        else this.enterCenter(lm.targetTab, lm.id)
      })

      // Main click delegation
      stage.addEventListener('click', event => {
        const themeBtn = event.target.closest('[data-sp-theme]')
        if (themeBtn) {
          const portalShell = this.host.closest('.results-portal-shell')
          if (portalShell) {
            const next = portalShell.dataset.theme === 'light' ? 'dark' : 'light'
            portalShell.dataset.theme = next
            this.engine3d?.applyTheme(next !== 'light')
            try { root.localStorage.setItem('major-results-page-view-theme', next) } catch { /* ignore */ }
          }
          return
        }

        const openHubBtn = event.target.closest('[data-sp-open-hub]')
        if (openHubBtn) {
          this.openHub(openHubBtn.dataset.spOpenHub || 'overview')
          return
        }

        const closeHubBtn = event.target.closest('[data-sp-hub-close]')
        if (closeHubBtn || event.target.matches('[data-sp-hub-overlay]')) {
          this.closeHub()
          return
        }

        const hubTabBtn = event.target.closest('[data-sp-hub-tab]')
        if (hubTabBtn) {
          this.switchHubTab(hubTabBtn.dataset.spHubTab)
          return
        }

        const hubCourseFilter = event.target.closest('[data-sp-hub-course-filter]')
        if (hubCourseFilter) {
          this.hubCourseFilter = hubCourseFilter.dataset.spHubCourseFilter || 'all'
          this.renderHubBody()
          return
        }

        const viewModeBtn = event.target.closest('[data-sp-view-mode]')
        if (viewModeBtn && !viewModeBtn.disabled) {
          this.setViewMode(viewModeBtn.dataset.spViewMode)
          return
        }

        const presetBtn = event.target.closest('[data-sp-preset]')
        if (presetBtn) {
          const preset = presetBtn.dataset.spPreset
          this.cameraPreset = preset
          this.container.querySelectorAll('[data-sp-preset]').forEach(btn => {
            btn.classList.toggle('is-active', btn.dataset.spPreset === preset)
          })
          this.selectLandmark(null)
          this.engine3d?.setPreset(preset)
          return
        }

        const orbitBtn = event.target.closest('[data-sp-auto-orbit]')
        if (orbitBtn) {
          this.autoOrbit = !this.autoOrbit
          orbitBtn.classList.toggle('is-active', this.autoOrbit)
          orbitBtn.setAttribute('aria-pressed', String(this.autoOrbit))
          this.engine3d?.setAutoOrbit(this.autoOrbit)
          return
        }

        const linksBtn = event.target.closest('[data-sp-toggle-links]')
        if (linksBtn) {
          this.showLinks = !this.showLinks
          linksBtn.classList.toggle('is-active', this.showLinks)
          linksBtn.setAttribute('aria-pressed', String(this.showLinks))
          stage.classList.toggle('is-links-hidden', !this.showLinks)
          this.engine3d?.setState({ showLinks: this.showLinks })
          return
        }

        const introBtn = event.target.closest('[data-sp-toggle-intro]')
        if (introBtn) {
          this.showIntro = !this.showIntro
          introBtn.classList.toggle('is-active', this.showIntro)
          introBtn.setAttribute('aria-pressed', String(this.showIntro))
          stage.classList.toggle('is-intro-hidden', !this.showIntro)
          return
        }

        const zoomBtn = event.target.closest('[data-sp-zoom]')
        if (zoomBtn) {
          const dir = zoomBtn.dataset.spZoom === 'in' ? 1 : -1
          if (this.mode === '3d' && this.engine3d) {
            this.engine3d.stepZoom(dir)
          } else {
            this.zoomAround2D(this.zoom * (dir > 0 ? 1.24 : 1 / 1.24), this.stageW / 2, this.stageH / 2, true)
          }
          return
        }

        const resetBtn = event.target.closest('[data-sp-reset]')
        if (resetBtn) {
          this.resetView()
          return
        }

        const selectPin = event.target.closest('[data-sp-select]')
        if (selectPin) {
          const id = selectPin.dataset.spSelect
          const lm = this.landmarkById.get(id)
          if (!lm) return
          if (this.selectedId === id) {
            if (lm.isHub) this.openHub('overview')
            else this.enterCenter(lm.targetTab, lm.id)
          } else {
            this.selectLandmark(id, true)
          }
          return
        }

        const closeInspector = event.target.closest('[data-sp-inspector-close]')
        if (closeInspector) {
          this.selectLandmark(null)
          return
        }

        const enterBtn = event.target.closest('[data-sp-enter]')
        if (enterBtn) {
          const tab = enterBtn.dataset.spEnter
          const landmarkId = enterBtn.dataset.spLandmark || this.selectedId || 'hub'
          if (tab === 'hub') this.openHub('overview')
          else this.enterCenter(tab, landmarkId)
          return
        }

        const searchItem = event.target.closest('[data-sp-search-idx]')
        if (searchItem) {
          this.runSearchResult(Number(searchItem.dataset.spSearchIdx))
        }
      })

      // Search input events
      const searchInput = this.container.querySelector('[data-sp-search-input]')
      if (searchInput) {
        searchInput.addEventListener('focus', () => {
          this.searchOpen = true
          this.renderSearchResults()
        })
        searchInput.addEventListener('input', () => {
          this.searchQuery = searchInput.value.trim()
          this.searchOpen = true
          this.renderSearchResults()
        })
        searchInput.addEventListener('keydown', event => {
          if (event.key === 'Escape') {
            this.closeSearch()
            searchInput.blur()
          } else if (event.key === 'Enter') {
            const first = this.container.querySelector('[data-sp-search-idx]')
            if (first) {
              event.preventDefault()
              this.runSearchResult(Number(first.dataset.spSearchIdx))
            }
          }
        })
      }

      this._onDocClick = event => {
        if (!this.searchOpen) return
        const wrap = this.container.querySelector('[data-sp-search-wrap]')
        if (wrap && !wrap.contains(event.target)) {
          this.closeSearch()
        }
      }
      document.addEventListener('click', this._onDocClick)

      this._onKeyDown = event => {
        if (this.host.activeTab !== 'home') return
        if (this.host.querySelector('.flc-detail-overlay')) return
        if (event.key === 'Escape') {
          if (this.hubOpen) {
            this.closeHub()
          } else if (this.searchOpen) {
            this.closeSearch()
          } else if (this.selectedId) {
            this.selectLandmark(null)
          }
          return
        }
        if (event.key === '/' && !event.metaKey && !event.ctrlKey && !event.altKey) {
          const active = document.activeElement
          if (active && active.matches?.('input, textarea, select')) return
          event.preventDefault()
          searchInput?.focus()
        }
      }
      document.addEventListener('keydown', this._onKeyDown)
    }

    // 2D fallback camera helpers
    measure2D(resetCenter) {
      const stage = this.container.querySelector('[data-sp-stage]')
      const world = this.container.querySelector('[data-sp-world]')
      if (!stage || !world) return
      const rect = stage.getBoundingClientRect()
      if (!rect.width || !rect.height) return
      this.stageW = rect.width
      this.stageH = rect.height
      if (this.stageW / this.stageH >= WORLD_RATIO) {
        this.baseW = this.stageW
        this.baseH = this.stageW / WORLD_RATIO
      } else {
        this.baseH = this.stageH
        this.baseW = this.stageH * WORLD_RATIO
      }
      world.style.width = `${this.baseW}px`
      world.style.height = `${this.baseH}px`
      if (resetCenter) {
        this.zoom = 1
        this.tx = (this.stageW - this.baseW) / 2
        this.ty = (this.stageH - this.baseH) / 2
      } else {
        this.clampCamera2D()
      }
      this.applyCamera2D(false)
    }

    clampCamera2D() {
      const minTx = Math.min(0, this.stageW - this.baseW * this.zoom)
      const minTy = Math.min(0, this.stageH - this.baseH * this.zoom)
      this.tx = Math.max(minTx, Math.min(0, this.tx))
      this.ty = Math.max(minTy, Math.min(0, this.ty))
    }

    applyCamera2D(animate = true) {
      const camera = this.container.querySelector('[data-sp-camera]')
      if (!camera) return
      camera.classList.toggle('is-smooth', Boolean(animate && !reducedMotion()))
      camera.style.transform = `translate3d(${this.tx.toFixed(1)}px, ${this.ty.toFixed(1)}px, 0) scale(${this.zoom.toFixed(4)})`
      const pct = Math.round(this.zoom * 100)
      const readout = this.container.querySelector('[data-sp-zoom-readout]')
      if (readout) readout.textContent = `${pct}%`
      this.syncZoomVisibility(pct)
    }

    syncZoomVisibility(pct) {
      const stage = this.container.querySelector('[data-sp-stage]')
      if (stage) stage.classList.toggle('is-zoomed-in', Number(pct) > 135)
    }

    zoomAround2D(targetZoom, px, py, animate = true) {
      const nextZoom = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, targetZoom))
      const worldX = (px - this.tx) / this.zoom
      const worldY = (py - this.ty) / this.zoom
      this.zoom = nextZoom
      this.tx = px - worldX * this.zoom
      this.ty = py - worldY * this.zoom
      this.clampCamera2D()
      this.applyCamera2D(animate)
    }

    focusOnLandmark2D(lm, targetZoom = 1.24, offsetLeftForCard = true) {
      if (!lm || !this.stageW || !this.stageH) return
      const nextZoom = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, targetZoom))
      const wx = (lm.x / 100) * this.baseW
      const wy = (lm.y / 100) * this.baseH
      const desiredScreenX = offsetLeftForCard && this.stageW > 960 ? this.stageW * 0.41 : this.stageW * 0.5
      const desiredScreenY = this.stageH * 0.48
      this.zoom = nextZoom
      this.tx = desiredScreenX - wx * this.zoom
      this.ty = desiredScreenY - wy * this.zoom
      this.clampCamera2D()
      this.applyCamera2D(true)
    }

    resetView() {
      this.selectedId = null
      this.container.querySelector('[data-sp-stage]')?.classList.remove('has-selection', 'is-zoomed-in')
      this.autoOrbit = false
      this.cameraPreset = 'aerial'
      this.container.querySelectorAll('[data-sp-preset]').forEach(btn => {
        btn.classList.toggle('is-active', btn.dataset.spPreset === 'aerial')
      })
      const orbitBtn = this.container.querySelector('[data-sp-auto-orbit]')
      orbitBtn?.classList.remove('is-active')
      orbitBtn?.setAttribute('aria-pressed', 'false')

      if (this.mode === '3d' && this.engine3d) {
        this.engine3d.setPreset('aerial')
      } else {
        this.zoom = 1
        this.tx = (this.stageW - this.baseW) / 2
        this.ty = (this.stageH - this.baseH) / 2
        this.clampCamera2D()
        this.applyCamera2D(true)
      }
      this.renderInspector()
      this.syncHighlights()
    }

    selectLandmark(id, panCamera = false) {
      this.selectedId = id && this.landmarkById.has(id) ? id : null
      const stage = this.container.querySelector('[data-sp-stage]')
      stage?.classList.toggle('has-selection', Boolean(this.selectedId))
      this.renderInspector()
      this.syncHighlights()
      if (this.selectedId && panCamera) {
        if (this.mode === '3d' && this.engine3d) {
          this.engine3d.focusLandmark(this.selectedId)
        } else {
          const lm = this.landmarkById.get(this.selectedId)
          this.focusOnLandmark2D(lm, Math.max(this.zoom, 1.18), true)
        }
      }
    }

    syncHighlights() {
      const focusId = this.hoveredId || this.selectedId
      const focusLm = focusId ? this.landmarkById.get(focusId) : null
      const connected = new Set(focusLm ? [focusLm.id, ...(focusLm.connections || [])] : [])

      this.engine3d?.setState({
        selectedId: this.selectedId,
        hoveredId: this.hoveredId,
        showLinks: this.showLinks,
      })

      this.container.querySelectorAll('[data-sp-pin]').forEach(el => {
        const id = el.dataset.spPin
        const isSelected = id === this.selectedId
        const isHovered = id === this.hoveredId
        el.classList.toggle('is-selected', isSelected)
        el.classList.toggle('is-hovered', isHovered)
        el.classList.toggle('is-dimmed', Boolean(focusId) && !connected.has(id))
      })

      this.container.querySelectorAll('.flc-sp-edge').forEach(edge => {
        const from = edge.dataset.edgeFrom
        const to = edge.dataset.edgeTo
        const focusActive = Boolean(focusId) && (from === focusId || to === focusId)
        edge.classList.toggle('is-highlighted', focusActive)
        edge.classList.toggle('is-muted', Boolean(focusId) && !focusActive)
      })
    }

    renderInspector() {
      const panel = this.container.querySelector('[data-sp-inspector]')
      if (!panel) return
      const lm = this.selectedId ? this.landmarkById.get(this.selectedId) : null
      if (!lm) {
        panel.hidden = true
        panel.innerHTML = ''
        return
      }

      const entries = lm.subLinks?.length
        ? lm.subLinks
        : [{ label: lm.entryLabel || lm.name, desc: lm.entryDesc || lm.tagline, tab: lm.targetTab }]
      const sectionTitle = lm.subLinks?.length ? '选择子菜单进入' : '模块入口'

      panel.style.setProperty('--pin-accent', lm.accent)
      panel.innerHTML = `
        <header class="flc-sp-inspector-head">
          <div class="flc-sp-inspector-badge">
            <span class="flc-sp-inspector-icon">${ICONS[lm.id] || ''}</span>
            <div>
              <p class="flc-sp-inspector-en">${esc(lm.en)} · ${esc(lm.building)}</p>
              <h3>${esc(lm.name)}</h3>
            </div>
          </div>
          <button type="button" class="flc-sp-inspector-close" data-sp-inspector-close aria-label="关闭中心概览">×</button>
        </header>
        <div class="flc-sp-inspector-body">
          <div class="flc-sp-inspector-intro">
            <p class="flc-sp-inspector-tagline">${esc(lm.tagline)}</p>
            <p class="flc-sp-inspector-desc">${esc(lm.summary)}</p>
          </div>
          <div class="flc-sp-inspector-section">
            <h4>${sectionTitle}</h4>
            <div class="flc-sp-submenus" role="list">
              ${entries.map(sub => {
                const attrs = sub.hubTab
                  ? `data-sp-open-hub="${esc(sub.hubTab)}"`
                  : `data-sp-enter="${esc(sub.tab)}" data-sp-landmark="${lm.id}"`
                return `
                  <button type="button" class="flc-sp-submenu-item" ${attrs}>
                    <span class="flc-sp-submenu-copy">
                      <strong>${esc(sub.label)}</strong>
                      ${sub.desc ? `<small>${esc(sub.desc)}</small>` : ''}
                    </span>
                    <span class="flc-sp-submenu-arrow" aria-hidden="true">→</span>
                  </button>`
              }).join('')}
            </div>
          </div>
        </div>`
      panel.hidden = false
    }

    getLandmarkOrigin(landmarkId) {
      const stage = this.container.querySelector('[data-sp-stage]')
      const rect = stage?.getBoundingClientRect()
      const w = rect?.width || this.stageW || 1280
      const h = rect?.height || this.stageH || 760
      const lm = this.landmarkById.get(landmarkId)
      const accent = lm?.accent || '#38bdf8'
      if (this.mode === '3d' && this.engine3d?.getProjectedBuildingOrigin) {
        const pt = this.engine3d.getProjectedBuildingOrigin(landmarkId)
        if (pt) return { x: Math.round(pt.x), y: Math.round(pt.y), accent }
      }
      if (lm) {
        if (this.mode === '2d' && this.baseW && this.baseH) {
          const px = this.tx + (lm.x / 100) * this.baseW * this.zoom
          const py = this.ty + (lm.y / 100) * this.baseH * this.zoom
          return {
            x: Math.round(Math.max(w * 0.14, Math.min(w * 0.86, px))),
            y: Math.round(Math.max(h * 0.16, Math.min(h * 0.84, py))),
            accent,
          }
        }
        return {
          x: Math.round((lm.x / 100) * w),
          y: Math.round((lm.y / 100) * h),
          accent,
        }
      }
      return { x: Math.round(w * 0.5), y: Math.round(h * 0.5), accent }
    }

    setBackgroundPaused(paused) {
      this._backgroundPaused = Boolean(paused)
      const stage = this.container.querySelector('[data-sp-stage]')
      stage?.classList.toggle('is-interior-settled', this._backgroundPaused)
      if (this._backgroundPaused || this.mode === '3d') {
        this.engine3d?.setPaused?.(this._backgroundPaused)
      }
    }

    prepareDiveTo(landmarkId) {
      const lm = this.landmarkById.get(landmarkId)
      const stage = this.container.querySelector('[data-sp-stage]')
      this._backgroundPaused = false
      if (this.mode === '3d') this.engine3d?.setPaused?.(false)
      const origin = this.getLandmarkOrigin(landmarkId)
      this.closeSearch()
      this.closeHub()
      this.hoveredId = null
      this.selectedId = lm ? lm.id : null
      const inspector = this.container.querySelector('[data-sp-inspector]')
      if (inspector) {
        inspector.hidden = true
        inspector.innerHTML = ''
      }
      stage?.classList.remove('has-selection', 'is-emerging', 'is-flying-across', 'is-interior-settled')
      stage?.classList.add('is-diving')
      this.syncHighlights()
      if (lm) {
        if (this.mode === '3d' && this.engine3d) {
          this.engine3d.diveIntoLandmark(lm.id, 540)
        } else {
          this.focusOnLandmark2D(lm, 1.86, false)
        }
      }
      return origin
    }

    prepareFlyAcross(fromLandmarkId, toLandmarkId) {
      const toLm = this.landmarkById.get(toLandmarkId)
      const stage = this.container.querySelector('[data-sp-stage]')
      this._backgroundPaused = false
      if (this.mode === '3d') this.engine3d?.setPaused?.(false)
      this.closeSearch()
      this.closeHub()
      this.hoveredId = null
      this.selectedId = toLm ? toLm.id : null
      const inspector = this.container.querySelector('[data-sp-inspector]')
      if (inspector) {
        inspector.hidden = true
        inspector.innerHTML = ''
      }
      stage?.classList.remove('has-selection', 'is-emerging', 'is-interior-settled')
      stage?.classList.add('is-diving', 'is-flying-across')
      this.syncHighlights()
      if (toLm) {
        if (this.mode === '3d' && this.engine3d?.flyBetweenLandmarks) {
          this.engine3d.flyBetweenLandmarks(fromLandmarkId, toLm.id, 680)
        } else {
          this.focusOnLandmark2D(toLm, 1.82, false)
        }
      }
      return { accent: toLm?.accent || '#38bdf8' }
    }

    prepareEmergeFrom(landmarkId, options = {}) {
      const stage = this.container.querySelector('[data-sp-stage]')
      this.diving = false
      this._backgroundPaused = false
      if (this.mode === '3d') this.engine3d?.setPaused?.(false)
      this.hoveredId = null
      this.selectedId = null
      this.renderInspector()
      stage?.classList.remove('is-diving', 'is-flying-across', 'is-interior-settled', 'has-selection')
      stage?.classList.add('is-emerging')
      this.syncHighlights()
      if (this.mode === '3d' && this.engine3d?.emergeFromLandmark) {
        this.engine3d.emergeFromLandmark(landmarkId, this.cameraPreset, 580)
      } else {
        this.zoom = 1
        this.tx = (this.stageW - this.baseW) / 2
        this.ty = (this.stageH - this.baseH) / 2
        this.clampCamera2D()
        this.applyCamera2D(!reducedMotion())
      }
      this.schedule(() => {
        if (!this.destroyed) stage?.classList.remove('is-emerging')
      }, 580)
      if (options.openHubTab) {
        if (reducedMotion()) {
          this.openHub(options.openHubTab)
        } else {
          this.schedule(() => {
            if (!this.destroyed && this.host.activeTab === 'home') {
              this.openHub(options.openHubTab)
            }
          }, 340)
        }
      }
      return this.getLandmarkOrigin(landmarkId)
    }

    enterCenter(tabId, landmarkId) {
      if (typeof this.host.spatialNavigate === 'function') {
        this.host.spatialNavigate(tabId, { landmarkId })
        return
      }
      if (this.diving) return
      const lm = this.landmarkById.get(landmarkId)
      const stage = this.container.querySelector('[data-sp-stage]')
      if (!lm || !stage || reducedMotion()) {
        this.host.switchTab(tabId)
        return
      }
      this.diving = true
      this.closeSearch()
      if (this.mode === '3d' && this.engine3d) {
        this.engine3d.diveIntoLandmark(lm.id)
      } else {
        this.focusOnLandmark2D(lm, 1.72, false)
      }
      stage.classList.add('is-diving')
      this.schedule(() => {
        this.diving = false
        this.host.switchTab(tabId)
      }, 400)
    }

    renderSearchResults() {
      const panel = this.container.querySelector('[data-sp-search-panel]')
      if (!panel) return
      const q = this.searchQuery.toLowerCase()
      const matches = q
        ? this.searchIndex.filter(item => item.keywords.includes(q)).slice(0, 10)
        : this.searchIndex.filter(item => item.kind === '中心地标' || item.kind === '空间枢纽')

      this._currentSearchMatches = matches
      if (!matches.length) {
        panel.innerHTML = `<p class="flc-sp-search-empty">未找到与“${esc(this.searchQuery)}”匹配的中心、课程或任务</p>`
      } else {
        panel.innerHTML = `
          <div class="flc-sp-search-head">${q ? `匹配结果（${matches.length}）` : '快速定位校园中心'}</div>
          <div class="flc-sp-search-list">
            ${matches.map((item, idx) => `
              <button type="button" class="flc-sp-search-item" data-sp-search-idx="${idx}">
                <span class="flc-sp-search-kind">${esc(item.kind)}</span>
                <span class="flc-sp-search-main">
                  <strong>${esc(item.title)}</strong>
                  <small>${esc(item.subtitle)}</small>
                </span>
                <span class="flc-sp-search-go" aria-hidden="true">→</span>
              </button>`).join('')}
          </div>`
      }
      panel.hidden = false
    }

    closeSearch() {
      this.searchOpen = false
      const panel = this.container.querySelector('[data-sp-search-panel]')
      if (panel) panel.hidden = true
    }

    runSearchResult(index) {
      const item = this._currentSearchMatches?.[index]
      if (!item) return
      this.closeSearch()
      const act = item.action
      if (act.type === 'hub') {
        this.openHub(act.hubTab)
      } else if (act.type === 'enter') {
        this.enterCenter(act.tab, act.landmarkId)
      } else if (act.type === 'course') {
        this.host.openCourseModal?.(act.id)
      } else if (act.type === 'teacher') {
        this.host.openTeacherModal?.(act.id)
      } else if (act.type === 'task') {
        this.host.openLearningTaskModal?.(act.id)
      }
    }

    openHub(tab = 'overview') {
      this.hubOpen = true
      this.hubTab = tab || 'overview'
      const overlay = this.container.querySelector('[data-sp-hub-overlay]')
      if (!overlay) return
      const school = this.data.school || {}
      overlay.innerHTML = `
        <section class="flc-sp-hub-drawer" role="dialog" aria-modal="true" aria-label="专业全景速览">
          <header class="flc-sp-hub-head">
            <div>
              <p class="flc-sp-hub-kicker">${esc(school.name || '内蒙古大学')} · ${esc(school.college || '生命科学学院')}</p>
              <h2>${esc(school.major || '生物制造专业')} · 专业全景枢纽</h2>
            </div>
            <div class="flc-sp-hub-tabs" role="tablist" aria-label="专业全景内容切换">
              ${[
                ['overview', '专业概况'],
                ['panorama', '专业全景图'],
                ['teachers', '名师风采'],
                ['courses', '优秀课程'],
              ].map(([id, label]) => `<button type="button" role="tab" aria-selected="${id === this.hubTab}" class="flc-sp-hub-tab ${id === this.hubTab ? 'is-active' : ''}" data-sp-hub-tab="${id}">${label}</button>`).join('')}
            </div>
            <button type="button" class="flc-sp-inspector-close" data-sp-hub-close aria-label="关闭专业全景速览">×</button>
          </header>
          <div class="flc-sp-hub-body" data-sp-hub-body></div>
        </section>`
      overlay.hidden = false
      this.renderHubBody()
    }

    closeHub() {
      this.destroyHubPanorama()
      this.hubOpen = false
      const overlay = this.container.querySelector('[data-sp-hub-overlay]')
      if (overlay) {
        overlay.hidden = true
        overlay.innerHTML = ''
      }
    }

    switchHubTab(tab) {
      if (!tab || tab === this.hubTab) return
      this.destroyHubPanorama()
      this.hubTab = tab
      this.container.querySelectorAll('[data-sp-hub-tab]').forEach(btn => {
        const active = btn.dataset.spHubTab === tab
        btn.classList.toggle('is-active', active)
        btn.setAttribute('aria-selected', String(active))
      })
      this.renderHubBody()
    }

    renderHubBody() {
      const body = this.container.querySelector('[data-sp-hub-body]')
      if (!body) return
      this.destroyHubPanorama()
      const { school = {}, teachers = [], courses = [], goals = [] } = this.data

      if (this.hubTab === 'overview') {
        body.innerHTML = `
          <div class="flc-sp-hub-overview">
            <div class="flc-sp-hub-hero-copy">
              <p class="flc-sp-hub-tagline">${esc(school.tagline || '')}</p>
              <p class="flc-sp-hub-para">${esc(school.heroIntro || '')}</p>
              <p class="flc-sp-hub-para is-muted">${esc(school.collegeBrief || '')}</p>
            </div>
            <div class="flc-sp-hub-kpis">
              ${(school.heroMetrics || []).map(m => `
                <article title="${esc(m.basis || '')}">
                  <strong>${esc(m.value)}<em>${esc(m.unit || '')}</em></strong>
                  <span>${esc(m.label)}</span>
                </article>`).join('')}
            </div>
            <div class="flc-sp-hub-goals">
              <h3>核心培养目标</h3>
              <div class="flc-sp-hub-goal-grid">
                ${goals.map(g => `
                  <article>
                    <span>${esc(g.code)}</span>
                    <strong>${esc(g.title)}</strong>
                    <p>${esc(g.description)}</p>
                  </article>`).join('')}
              </div>
            </div>
          </div>`
        return
      }

      if (this.hubTab === 'panorama') {
        body.innerHTML = `<div class="flc-sp-hub-panorama" data-sp-hub-panorama></div>`
        const stage = body.querySelector('[data-sp-hub-panorama]')
        const model = this.data.panoramaModel
        if (stage && model?.nodes?.length && root.MajorPanoramaRelations?.mount) {
          this.hubPanoramaRenderer = root.MajorPanoramaRelations.mount(stage, {
            nodes: model.nodes,
            edges: model.edges,
            intro: false,
            industryEnabled: true,
            majorName: this.data?.majorName || '生物制造专业',
            wheelZoom: 'pinch',
          })
        } else if (stage) {
          stage.innerHTML = '<p class="flc-sp-search-empty">暂无专业全景图数据</p>'
        }
        return
      }

      if (this.hubTab === 'teachers') {
        body.innerHTML = `
          <div class="flc-sp-hub-teachers">
            ${teachers.map(t => `
              <button type="button" class="flc-sp-teacher-card" data-flc-teacher="${esc(t.id)}">
                <img src="${esc(`${this.host.assetBase}${t.photo}`)}" alt="${esc(t.name)}" />
                <div class="flc-sp-teacher-info">
                  <span class="flc-sp-teacher-badge">${esc(t.badge || '')}</span>
                  <strong>${esc(t.name)}</strong>
                  <small>${esc(t.title || '')}</small>
                  <p>${esc(t.research || '')}</p>
                </div>
              </button>`).join('')}
          </div>`
        return
      }

      if (this.hubTab === 'courses') {
        const filters = [
          ['all', '全部课程'],
          ['core', '专业核心课'],
          ['upstream', '上游核心技术'],
          ['midstream', '中游规模生产'],
          ['downstream', '下游应用与跨专业'],
        ]
        const filtered = this.hubCourseFilter === 'all'
          ? courses
          : courses.filter(c => c.direction === this.hubCourseFilter)
        body.innerHTML = `
          <div class="flc-sp-hub-courses-wrap">
            <div class="flc-sp-course-filters">
              ${filters.map(([id, label]) => `<button type="button" class="flc-sp-hub-course-filter-btn ${this.hubCourseFilter === id ? 'is-active' : ''}" data-sp-hub-course-filter="${id}">${label}</button>`).join('')}
            </div>
            <div class="flc-sp-course-grid">
              ${filtered.map(c => `
                <button type="button" class="flc-sp-course-card" data-flc-course="${esc(c.code)}">
                  <div class="flc-sp-course-thumb">
                    <img src="${esc(`${this.host.assetBase}${c.cover || 'bio-mfg-hero.jpg'}`)}" alt="${esc(c.name)}" />
                    <span>${esc(c.category || '专业课程')}</span>
                  </div>
                  <div class="flc-sp-course-meta">
                    <strong>${esc(c.name)}</strong>
                    <small>${esc([c.credits, c.hours].filter(Boolean).join(' · '))}</small>
                    <p>${esc(c.description || '')}</p>
                  </div>
                </button>`).join('')}
            </div>
          </div>`
      }
    }
  }

  root.FutureLearningCenterSpatial = {
    mount(host, container) {
      return new SpatialCampusController(host, container)
    },
    ICONS,
    buildLandmarks,
    buildEdges,
    landmarkIdForTab,
  }
})(globalThis)
