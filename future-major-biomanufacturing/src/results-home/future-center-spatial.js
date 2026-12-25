/* Spatial 3D Campus portal shell for 未来学习中心2 (variant="spatial").
   Drives FutureLearningCenterSpatial3D (Three.js WebGL) with projected 3D landmark
   badges, camera presets, volumetric arcs, inspector HUD, and hub drawer.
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

  const getSavedText = (key, fallback = '') =>
    root.ResultsPageEditor?.getText ? root.ResultsPageEditor.getText(key, fallback) : fallback

  const inlineAttrs = (key, fallback = '', options = {}) =>
    root.ResultsPageEditor?.editableAttrs ? root.ResultsPageEditor.editableAttrs(key, fallback, options) : ''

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
    theme: '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><circle cx="12" cy="12" r="8" fill="none" stroke="currentColor" stroke-width="1.7"/><path d="M12 4a8 8 0 0 1 0 16Z" fill="currentColor"/></svg>',
    links: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 18c2-6 5-10 8-10s6 4 8 10"/><circle cx="4" cy="18" r="2"/><circle cx="12" cy="8" r="2"/><circle cx="20" cy="18" r="2"/></svg>',
    orbit: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><ellipse cx="12" cy="12" rx="9" ry="4.5"/><path d="M15.5 6.5 18 8.2 15.2 9.8"/><circle cx="12" cy="12" r="2"/></svg>',
    editorial: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 6h16M4 12h11M4 18h8"/></svg>',
    compass: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><polygon points="16.2 7.8 14.1 14.1 7.8 16.2 9.9 9.9 16.2 7.8"/></svg>',
    macro: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="15 3 21 3 21 9"/><polyline points="9 21 3 21 3 15"/><line x1="21" y1="3" x2="14" y2="10"/><line x1="3" y1="21" x2="10" y2="14"/></svg>',
    reset: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/></svg>',
  }

  const SUBMENU_ICONS = {
    overview: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 10v6M12 7h.01"/></svg>',
    panorama: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18"/></svg>',
    teachers: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="9" cy="8" r="3.2"/><path d="M3.5 19a5.5 5.5 0 0 1 11 0"/><circle cx="17" cy="9.5" r="2.5"/><path d="M15.5 19a4.5 4.5 0 0 1 5-4.4"/></svg>',
    courses: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16.5H6.5A2.5 2.5 0 0 0 4 22V5.5z"/><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M9 8h7M9 12h5"/></svg>',
    'resource-courseware': '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="12" rx="2.2"/><path d="M10 8.5l4.5 2.5-4.5 2.5z" fill="currentColor" stroke="none"/><path d="M8 20h8M12 16v4"/></svg>',
    'resource-toolbox': '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v1"/><rect x="3" y="6" width="18" height="14" rx="2.2"/><path d="M3 12h18M10 12v2h4v-2"/></svg>',
    'resource-agents': '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3z"/><path d="M18.5 16l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8.8-2.2z"/></svg>',
    'resource-tasks': '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="3.5" width="16" height="17" rx="2.4"/><path d="M8.5 3.5v2.2a1 1 0 0 0 1 1h5a1 1 0 0 0 1-1V3.5"/><path d="M8.5 11h7M8.5 15h4.5"/><path d="M15.2 15.2l1.1 1.1 2.2-2.3"/></svg>',
    'resource-courses': '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16.5H6.5A2.5 2.5 0 0 0 4 22V5.5z"/><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M9 8h7M9 12h5"/></svg>',
    'learning-knowledge': '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="2.6"/><circle cx="5.5" cy="6.5" r="2"/><circle cx="18.5" cy="7" r="2"/><circle cx="6.5" cy="18" r="2"/><circle cx="18" cy="17.5" r="2"/><path d="M9.9 10.3 7.1 7.9M14.2 10.5l2.6-2.1M10.1 13.8l-2.3 2.6M14.1 13.7l2.3 2.3"/></svg>',
    'learning-course-group': '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3 3 7.5 12 12l9-4.5L12 3z"/><path d="M3 12l9 4.5 9-4.5"/><path d="M3 16.5 12 21l9-4.5"/></svg>',
    'learning-ability': '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="12 3 20 7.5 20 16.5 12 21 4 16.5 4 7.5"/><polygon points="12 7.2 16.2 9.6 16.2 14.4 12 16.8 7.8 14.4 7.8 9.6"/><path d="M12 3v4.2M20 7.5l-3.8 2.1M20 16.5l-3.8-2.1M12 21v-4.2M4 16.5l3.8-2.1M4 7.5l3.8 2.1"/></svg>',
    'decision-overview': '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="12 3 21 7.5 12 12 3 7.5 12 3"/><polyline points="3 12.5 12 17 21 12.5"/><polyline points="3 17 12 21.5 21 17"/></svg>',
    'decision-attainment': '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3a9 9 0 1 0 9 9"/><path d="M12 3v9l6.2-3.6"/><circle cx="12" cy="12" r="2.2"/></svg>',
    'decision-ai-course': '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="3.2"/><path d="M12 3v2.4M12 18.6V21M3 12h2.4M18.6 12H21M5.6 5.6l1.7 1.7M16.7 16.7l1.7 1.7M18.4 5.6l-1.7 1.7M7.3 16.7l-1.7 1.7"/></svg>',
    'decision-learning-path': '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="5" cy="18" r="2.2"/><circle cx="12" cy="11" r="2.2"/><circle cx="19" cy="6" r="2.2"/><path d="M6.8 16.4l3.4-3.8M13.9 9.7l3.2-2.4"/><path d="M16 6h3v3"/></svg>',
    talent: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6.5 3.5h8L19 8v12.5a1.5 1.5 0 0 1-1.5 1.5h-11A1.5 1.5 0 0 1 5 20.5V5a1.5 1.5 0 0 1 1.5-1.5z"/><path d="M14 3.5V8h5M8.5 12h7M8.5 15.5h5"/></svg>',
    problem: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12h15"/><path d="m16 9 3 3-3 3"/><path d="M7.5 12 10.5 7M12 12l2.5-4.5M7.5 12l3 5M12 12l2.5 4.5"/></svg>',
    industry: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="6" height="6" rx="1.4"/><rect x="15" y="4" width="6" height="6" rx="1.4"/><rect x="9" y="14" width="6" height="6" rx="1.4"/><path d="M9 7h6M6 10v2a2 2 0 0 0 2 2h1M18 10v2a2 2 0 0 1-2 2h-1"/></svg>',
    literacy: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3 5 6v5.5c0 4.6 3 8.1 7 9.5 4-1.4 7-4.9 7-9.5V6l-7-3z"/><path d="m9.5 12 1.7 1.7 3.5-3.7"/></svg>',
    sharing: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="6" cy="12" r="2.6"/><circle cx="18" cy="6.5" r="2.6"/><circle cx="18" cy="17.5" r="2.6"/><path d="M8.4 10.9 15.6 7.6M8.4 13.1l7.2 3.3"/></svg>',
  }

  function landmarkIdForTab(tabId = '') {
    if (!tabId || tabId === 'home' || tabId === 'hub') return 'hub'
    if (tabId === 'resource' || tabId.startsWith('resource-')) return 'resource'
    if (tabId === 'learning' || tabId.startsWith('learning-')) return 'learning'
    if (tabId === 'decision' || tabId.startsWith('decision-')) return 'decision'
    return tabId
  }

  const RING_ORDER = ['problem', 'resource', 'industry', 'decision', 'sharing', 'literacy', 'learning', 'talent']

  function cnCount(n) {
    return ['零', '一', '二', '三', '四', '五', '六', '七', '八', '九'][n] || String(n)
  }

  function buildLandmarks(data = {}, options = {}) {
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

    const all = [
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
          { label: '专业概况', desc: '培养目标、专业特色与办学脉络', hubTab: 'overview', icon: 'overview', accent: '#0284c7' },
          { label: '专业全景图', desc: '产业、岗位、能力与课程全景关联', hubTab: 'panorama', icon: 'panorama', accent: '#4f46e5' },
          { label: '名师风采', desc: '专业核心教学与科研团队介绍', hubTab: 'teachers', icon: 'teachers', accent: '#d97706' },
          { label: '优秀课程', desc: '核心课程与上中下游特色方向课程', hubTab: 'courses', icon: 'courses', accent: '#059669' },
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
          { label: '交互课件', desc: '沉浸式仿真实验与探究式交互课件', tab: 'resource-courseware', icon: 'resource-courseware', accent: '#0891b2' },
          { label: '教学百宝箱', desc: '按课程与场景聚合的教学微工具库', tab: 'resource-toolbox', icon: 'resource-toolbox', accent: '#d97706' },
          { label: '智能体', desc: '学科导学、实验诊断与工艺分析智能体', tab: 'resource-agents', icon: 'resource-agents', accent: '#7c3aed' },
          { label: '学习任务库', desc: '衔接岗位典型任务的课程工作任务库', tab: 'resource-tasks', icon: 'resource-tasks', accent: '#059669' },
          { label: '课程资源', desc: '按学期与课程类型编排的全周期课程资源矩阵', tab: 'resource-courses', icon: 'resource-courses', accent: '#2563eb' },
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
          { label: '知识领域图谱', desc: '专业知识星图与跨课程知识关联', tab: 'learning-knowledge', icon: 'learning-knowledge', accent: '#059669' },
          { label: '共建课程群图谱', desc: '核心课与上中下游特色课程群结构', tab: 'learning-course-group', icon: 'learning-course-group', accent: '#0891b2' },
          { label: '能力图谱', desc: '专业核心能力维度与工程实践矩阵', tab: 'learning-ability', icon: 'learning-ability', accent: '#7c3aed' },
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
          { label: '专业全局概览', desc: '培养目标、毕业要求、课程体系与数智资源映射', tab: 'decision-overview', icon: 'decision-overview', accent: '#2563eb' },
          { label: '专业达成度分析', desc: '毕业要求雷达对比、指标点达成与支撑课程明细', tab: 'decision-attainment', icon: 'decision-attainment', accent: '#0d9488' },
          { label: 'AI课程运行', desc: 'AI课程调用态势、智能体筛选与课程活跃排行', tab: 'decision-ai-course', icon: 'decision-ai-course', accent: '#7c3aed' },
          { label: '个性化学习路径', desc: '自适应学习方案、知识点热力与学生成长画像', tab: 'decision-learning-path', icon: 'decision-learning-path', accent: '#d97706' },
        ],
        connections: ['hub', 'industry', 'sharing', 'talent'],
      },
    ]
    const withTextOverrides = lm => {
      const defaultTagline = lm.tagline
      const defaultSummary = lm.summary
      return {
        ...lm,
        defaultTagline,
        defaultSummary,
        tagline: getSavedText(`spatial:landmark:${lm.id}:tagline`, defaultTagline),
        summary: getSavedText(`spatial:landmark:${lm.id}:summary`, defaultSummary),
      }
    }
    if (!options || !options.visibleIds) return all.map(withTextOverrides)
    const visibleSet = options.visibleIds instanceof Set ? options.visibleIds : new Set(options.visibleIds)
    const filtered = all.filter(lm => lm.isHub || visibleSet.has(lm.id))
    const outer = filtered
      .filter(lm => !lm.isHub)
      .sort((a, b) => {
        const ia = RING_ORDER.indexOf(a.id)
        const ib = RING_ORDER.indexOf(b.id)
        return (ia === -1 ? RING_ORDER.length : ia) - (ib === -1 ? RING_ORDER.length : ib)
      })
    const outerCount = outer.length
    const keptIds = new Set(filtered.map(lm => lm.id))
    const redistributed = outerCount >= 1 && outerCount < 8
    const posMap = new Map()
    const connMap = new Map()
    if (redistributed) {
      const rxByCount = { 7: 31.0, 6: 30.0, 5: 29.0, 4: 27.5, 3: 26.5, 2: 25.5, 1: 25.5 }
      const rx = rxByCount[outerCount] || 29.0
      const ry = rx * 0.94
      const startAngle = outerCount === 2 ? 0 : outerCount === 4 ? -Math.PI / 4 : -Math.PI / 2
      outer.forEach((lm, i) => {
        const ang = startAngle + (i / outerCount) * Math.PI * 2
        posMap.set(lm.id, {
          x: Number((50 + Math.cos(ang) * rx).toFixed(1)),
          y: Number((49 + Math.sin(ang) * ry).toFixed(1)),
        })
        const conns = ['hub']
        if (outerCount === 2) {
          conns.push(outer[(i + 1) % 2].id)
        } else if (outerCount >= 3) {
          conns.push(outer[(i - 1 + outerCount) % outerCount].id)
          conns.push(outer[(i + 1) % outerCount].id)
        }
        connMap.set(lm.id, [...new Set(conns)])
      })
      connMap.set('hub', outer.map(lm => lm.id))
    }
    return filtered.map(lm => {
      const pos = posMap.get(lm.id)
      const defaultTagline = lm.tagline
      const defaultSummary = lm.isHub
        ? `位于智慧校园几何中枢，聚合专业建设概况、专业全景图、名师风采与优秀课程资源，向外辐射串联${cnCount(outerCount)}大核心中心。`
        : lm.summary
      const next = {
        ...lm,
        ...(pos ? { x: pos.x, y: pos.y } : {}),
        connections: redistributed
          ? (connMap.get(lm.id) || []).filter(id => keptIds.has(id))
          : (lm.connections || []).filter(id => keptIds.has(id)),
        defaultTagline,
        defaultSummary,
        tagline: getSavedText(`spatial:landmark:${lm.id}:tagline`, defaultTagline),
        summary: getSavedText(`spatial:landmark:${lm.id}:summary`, defaultSummary),
      }
      return next
    })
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

  class SpatialCampusController {
    constructor(host, container) {
      this.host = host
      this.container = container
      this.data = host.data || {}
      const visibleIds = this.host.getVisibleFutureModuleIdSet?.()
      this.landmarks = buildLandmarks(this.data, visibleIds ? { visibleIds } : undefined)
      this.landmarkById = new Map(this.landmarks.map(item => [item.id, item]))
      this.edges = buildEdges(this.landmarks)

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
      this.hubOpen = false
      this.hubTab = 'overview'
      this.hubCourseFilter = 'all'
      this.hubPanoramaRenderer = null
      this.diving = false
      this.loading = true
      this.destroyed = false

      this._loaderStartAt = typeof performance !== 'undefined' ? performance.now() : Date.now()
      this._loaderTargetPct = 8
      this._loaderVisualPct = 8
      this._loaderReady = false
      this._loaderFinishing = false
      this._loaderRaf = null
      this._is2DFallbackLoading = false

      this._drag = null
      this._timers = []
      this._ro = null
      this._themeObserver = null

      this.render()
      this.bind()
      if (!reducedMotion()) this.startLoaderLoop()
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
      if (this._loaderRaf) {
        cancelAnimationFrame(this._loaderRaf)
        this._loaderRaf = null
      }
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
      if (this._onPointerMove) root.removeEventListener('pointermove', this._onPointerMove)
      if (this._onPointerUp) root.removeEventListener('pointerup', this._onPointerUp)
      if (this._onTextChange) root.removeEventListener('results-text-change', this._onTextChange)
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
      const shortDuration = String(school.duration || '学制 4 年').replace(/（.*?）/g, '').trim()
      const mapSrc = `${this.host.assetBase}future-campus-map.jpg`
      const logoSrc = `${this.host.assetBase}imu-logo.png`
      const exitHref = this.host.getAttribute('exit-href') || ''

      const topRightControls = this.host.isEditing
        ? `<div class="flc-sp-actions">
             <button type="button" class="flc-sp-glass-btn" data-sp-theme aria-label="切换深浅主题" title="切换昼夜光影主题">${ICONS.theme}</button>
             <button type="button" class="results-edit-control flc-sp-edit-btn" data-results-edit="modules"><span class="results-source-icon" aria-hidden="true">&#xe888;</span>页面模块</button>
             <button type="button" class="results-edit-control flc-sp-edit-btn" data-results-edit="style"><span class="results-source-icon" aria-hidden="true">&#xe879;</span>风格与布局</button>
           </div>`
        : `<div class="flc-sp-actions">
             <button type="button" class="flc-sp-glass-btn" data-sp-theme aria-label="切换深浅主题" title="切换昼夜光影氛围">${ICONS.theme}</button>
             <div class="flc-sp-user-pill"><span class="flc-user-dot"></span><strong>生物制造教研团队</strong></div>
             ${exitHref ? `<a href="${esc(exitHref)}" class="flc-sp-glass-btn results-source-icon" aria-label="返回专业工作台" title="返回专业工作台">&#xe7fa;</a>` : ''}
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
              </p>
              <h1 class="flc-sp-intro-title" ${inlineAttrs('portal:major-title', school.major || '生物制造专业', { editing: this.host.isEditing, label: '编辑专业标题' })}>${esc(getSavedText('portal:major-title', school.major || '生物制造专业'))}</h1>
              <p class="flc-sp-intro-tagline" ${inlineAttrs('portal:major-tagline', '面向未来的新质生产力', { editing: this.host.isEditing, label: '编辑专业副标题' })}>${esc(getSavedText('portal:major-tagline', '面向未来的新质生产力'))}</p>
              <ul class="flc-sp-intro-facts" aria-label="专业基本信息">
                <li>${esc(school.degree || '工学学士')}</li>
                <li>${esc(shortDuration)}</li>
                <li>国家“双一流”学科</li>
              </ul>
              <div class="flc-sp-intro-body" data-sp-intro-scroll>
                <p ${inlineAttrs('portal:major-intro', school.heroIntro || '', { editing: this.host.isEditing, multiline: true, label: '编辑专业简介' })}>${esc(getSavedText('portal:major-intro', school.heroIntro || ''))}</p>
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

            <aside class="flc-sp-aside-note" aria-label="学院底蕴与培养目标">
              <p class="flc-sp-aside-kicker">学院底蕴 · 培养脉络</p>
              <p class="flc-sp-aside-brief" ${inlineAttrs('portal:college-brief', school.collegeBrief || '', { editing: this.host.isEditing, multiline: true, label: '编辑学院底蕴与培养脉络' })}>${esc(getSavedText('portal:college-brief', school.collegeBrief || ''))}</p>
            </aside>
          </div>

          <!-- Spatial 3D Campus Construction & Welcome Curtain Overlay -->
          <div class="flc-sp-loader" data-sp-loader role="status" aria-live="polite" style="--sp-load-p:0.08;--b-left:0;--b-center:0;--b-right:0;--b-arcs:0;--b-scaffold:1;">
            <div class="flc-sp-curtain" aria-hidden="true">
              <div class="flc-sp-curtain-wing is-left">
                <div class="flc-sp-curtain-pleats"></div>
                <div class="flc-sp-curtain-grid"></div>
                <div class="flc-sp-curtain-trim"></div>
              </div>
              <div class="flc-sp-curtain-wing is-right">
                <div class="flc-sp-curtain-pleats"></div>
                <div class="flc-sp-curtain-grid"></div>
                <div class="flc-sp-curtain-trim"></div>
              </div>
              <div class="flc-sp-curtain-seam"></div>
            </div>

            <div class="flc-sp-loader-stage">
              <div class="flc-sp-loader-badge">
                <span class="flc-sp-loader-beacon" aria-hidden="true"></span>
                <span>${esc(school.name || '内蒙古大学')} · ${esc(school.college || '生命科学学院')}</span>
              </div>

              <div class="flc-sp-site-diorama" aria-hidden="true">
                <svg class="flc-sp-site-svg" viewBox="0 0 460 216" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <defs>
                    <linearGradient id="flcSpBuildMain" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stop-color="var(--sp-site-fill-top)" />
                      <stop offset="100%" stop-color="var(--sp-site-fill-1)" />
                    </linearGradient>
                    <linearGradient id="flcSpBuildSide" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stop-color="var(--sp-site-fill-side)" />
                      <stop offset="100%" stop-color="var(--sp-site-fill-2)" />
                    </linearGradient>
                    <linearGradient id="flcSpSlabGrad" x1="0" y1="0" x2="1" y2="0">
                      <stop offset="0%" stop-color="transparent" />
                      <stop offset="18%" stop-color="var(--sp-site-line)" stop-opacity="0.45" />
                      <stop offset="50%" stop-color="var(--sp-site-accent)" stop-opacity="0.85" />
                      <stop offset="82%" stop-color="var(--sp-site-line)" stop-opacity="0.45" />
                      <stop offset="100%" stop-color="transparent" />
                    </linearGradient>
                    <linearGradient id="flcSpArcGrad" x1="0" y1="0" x2="1" y2="0">
                      <stop offset="0%" stop-color="#38bdf8" />
                      <stop offset="50%" stop-color="#60a5fa" />
                      <stop offset="100%" stop-color="#10b981" />
                    </linearGradient>
                    <linearGradient id="flcSpLaserGrad" x1="0" y1="0" x2="1" y2="0">
                      <stop offset="0%" stop-color="var(--sp-site-accent)" stop-opacity="0" />
                      <stop offset="50%" stop-color="var(--sp-site-accent)" stop-opacity="0.65" />
                      <stop offset="100%" stop-color="var(--sp-site-accent)" stop-opacity="0" />
                    </linearGradient>
                  </defs>

                  <!-- Foundation slab & blueprint perspective survey lines -->
                  <g class="flc-sp-foundation">
                    <path d="M26 172 L434 172" stroke="url(#flcSpSlabGrad)" stroke-width="2" />
                    <path d="M56 172 L24 204 M118 172 L96 204 M176 172 L166 204 M230 172 L230 206 M284 172 L294 204 M342 172 L364 204 M404 172 L436 204" stroke="var(--sp-site-line)" stroke-width="0.9" opacity="0.38" />
                    <path d="M36 184 L424 184 M20 198 L440 198" stroke="var(--sp-site-line)" stroke-width="0.85" opacity="0.28" stroke-dasharray="4 4" />
                    <!-- Corner survey crosshairs -->
                    <g stroke="var(--sp-site-accent)" stroke-width="1.2" opacity="0.72">
                      <path d="M40 166 V178 M34 172 H46" />
                      <path d="M420 166 V178 M414 172 H426" />
                    </g>
                    <!-- Small site pylon cones -->
                    <polygon points="88,172 93,162 98,172" fill="var(--sp-crane-stroke)" opacity="0.85" />
                    <polygon points="368,172 373,162 378,172" fill="var(--sp-crane-stroke)" opacity="0.85" />
                    <rect x="86" y="170" width="14" height="2" rx="1" fill="var(--sp-crane-stroke)" opacity="0.9" />
                    <rect x="366" y="170" width="14" height="2" rx="1" fill="var(--sp-crane-stroke)" opacity="0.9" />
                    <!-- Surveying laser sweep -->
                    <rect class="flc-sp-survey-scan" x="52" y="168" width="356" height="4" rx="2" fill="url(#flcSpLaserGrad)" />
                  </g>

                  <!-- Architectural wireframe target outlines -->
                  <g class="flc-sp-wireframes" stroke="var(--sp-site-line)" stroke-width="1" stroke-dasharray="3.5 3.5" opacity="0.52">
                    <path d="M108 172 V102 H142 V88 H168 V172" />
                    <path d="M188 172 V84 L230 58 L272 84 V172" />
                    <path d="M294 172 V108 H326 V94 H358 V172" />
                  </g>

                  <!-- Rising Solid Building Cluster: Left Academic Hall -->
                  <g class="flc-sp-bld is-left">
                    <rect x="108" y="102" width="34" height="70" rx="2" fill="url(#flcSpBuildSide)" stroke="var(--sp-site-accent)" stroke-width="1" stroke-opacity="0.55" />
                    <rect x="142" y="88" width="26" height="84" rx="2" fill="url(#flcSpBuildMain)" stroke="var(--sp-site-accent)" stroke-width="1.1" stroke-opacity="0.65" />
                    <line x1="112" y1="102" x2="138" y2="102" stroke="var(--sp-site-accent)" stroke-width="1.5" opacity="0.8" />
                    <line x1="146" y1="88" x2="164" y2="88" stroke="var(--sp-site-accent)" stroke-width="1.5" opacity="0.9" />
                    <g class="flc-sp-win-grid" fill="var(--sp-site-win)">
                      <rect x="115" y="114" width="6" height="6" rx="1" />
                      <rect x="128" y="114" width="6" height="6" rx="1" />
                      <rect x="115" y="128" width="6" height="6" rx="1" />
                      <rect x="128" y="128" width="6" height="6" rx="1" />
                      <rect x="115" y="142" width="6" height="6" rx="1" />
                      <rect x="128" y="142" width="6" height="6" rx="1" />
                      <rect x="148" y="100" width="5" height="7" rx="1" />
                      <rect x="157" y="100" width="5" height="7" rx="1" />
                      <rect x="148" y="116" width="5" height="7" rx="1" />
                      <rect x="157" y="116" width="5" height="7" rx="1" />
                      <rect x="148" y="132" width="5" height="7" rx="1" />
                      <rect x="157" y="132" width="5" height="7" rx="1" />
                      <rect x="148" y="148" width="5" height="7" rx="1" />
                      <rect x="157" y="148" width="5" height="7" rx="1" />
                    </g>
                  </g>

                  <!-- Rising Solid Building Cluster: Central Future Learning Hub -->
                  <g class="flc-sp-bld is-center">
                    <rect x="188" y="88" width="84" height="84" rx="4" fill="url(#flcSpBuildMain)" stroke="var(--sp-site-accent)" stroke-width="1.35" stroke-opacity="0.8" />
                    <path d="M188 88 Q230 52 272 88 Z" fill="url(#flcSpBuildSide)" stroke="var(--sp-site-accent)" stroke-width="1.3" stroke-opacity="0.85" />
                    <rect x="202" y="144" width="56" height="28" rx="3" fill="var(--sp-site-accent)" fill-opacity="0.16" stroke="var(--sp-site-accent)" stroke-width="1" stroke-opacity="0.55" />
                    <path d="M230 144 V172" stroke="var(--sp-site-accent)" stroke-width="0.9" stroke-opacity="0.55" />
                    <line x1="194" y1="100" x2="266" y2="100" stroke="var(--sp-site-accent)" stroke-width="1" opacity="0.45" />
                    <g class="flc-sp-win-grid is-center" fill="var(--sp-site-win)">
                      <rect x="198" y="110" width="9" height="8" rx="1.2" />
                      <rect x="213" y="110" width="9" height="8" rx="1.2" />
                      <rect x="238" y="110" width="9" height="8" rx="1.2" />
                      <rect x="253" y="110" width="9" height="8" rx="1.2" />
                      <rect x="198" y="126" width="9" height="8" rx="1.2" />
                      <rect x="213" y="126" width="9" height="8" rx="1.2" />
                      <rect x="238" y="126" width="9" height="8" rx="1.2" />
                      <rect x="253" y="126" width="9" height="8" rx="1.2" />
                    </g>
                    <line x1="230" y1="68" x2="230" y2="48" stroke="var(--sp-site-accent)" stroke-width="1.5" stroke-opacity="0.7" />
                    <circle cx="230" cy="46" r="2.8" fill="var(--sp-site-accent)" />
                  </g>

                  <!-- Rising Solid Building Cluster: Right Biomanufacturing Lab Complex -->
                  <g class="flc-sp-bld is-right">
                    <rect x="294" y="108" width="32" height="64" rx="2" fill="url(#flcSpBuildMain)" stroke="var(--sp-site-accent)" stroke-width="1.1" stroke-opacity="0.65" />
                    <rect x="326" y="94" width="32" height="78" rx="2" fill="url(#flcSpBuildSide)" stroke="var(--sp-site-accent)" stroke-width="1.05" stroke-opacity="0.6" />
                    <path d="M332 94 V84 H352 V94" stroke="var(--sp-site-accent)" stroke-width="1.1" stroke-opacity="0.7" />
                    <g class="flc-sp-win-grid" fill="var(--sp-site-win)">
                      <rect x="301" y="120" width="6" height="6" rx="1" />
                      <rect x="313" y="120" width="6" height="6" rx="1" />
                      <rect x="301" y="136" width="6" height="6" rx="1" />
                      <rect x="313" y="136" width="6" height="6" rx="1" />
                      <rect x="301" y="152" width="6" height="6" rx="1" />
                      <rect x="313" y="152" width="6" height="6" rx="1" />
                      <rect x="333" y="106" width="6" height="7" rx="1" />
                      <rect x="345" y="106" width="6" height="7" rx="1" />
                      <rect x="333" y="122" width="6" height="7" rx="1" />
                      <rect x="345" y="122" width="6" height="7" rx="1" />
                      <rect x="333" y="138" width="6" height="7" rx="1" />
                      <rect x="345" y="138" width="6" height="7" rx="1" />
                      <rect x="333" y="154" width="6" height="7" rx="1" />
                      <rect x="345" y="154" width="6" height="7" rx="1" />
                    </g>
                  </g>

                  <!-- Retractable Steel Scaffolding Lattice -->
                  <g class="flc-sp-scaffold" stroke="var(--sp-site-line)" stroke-width="0.9">
                    <path d="M102 172 V96 M174 172 V84 M102 146 H174 M102 120 H174 M102 96 H174 M102 172 L112 146 M174 172 L164 146" />
                    <path d="M288 172 V102 M364 172 V88 M288 148 H364 M288 124 H364 M288 102 H364 M288 172 L298 148 M364 172 L354 148" />
                    <path d="M182 172 V76 M278 172 V76 M182 136 H188 M272 136 H278 M182 104 H188 M272 104 H278" />
                  </g>

                  <!-- Spatial Connection Light-Arcs -->
                  <g class="flc-sp-site-arcs" fill="none" stroke="url(#flcSpArcGrad)" stroke-linecap="round">
                    <path class="flc-sp-site-arc" d="M155 88 Q192 42 230 56" stroke-width="2" />
                    <path class="flc-sp-site-arc" d="M230 56 Q276 38 318 96" stroke-width="2" />
                    <path class="flc-sp-site-arc" d="M126 102 Q230 16 342 94" stroke-width="1.35" opacity="0.72" />
                  </g>

                  <!-- Tower Crane & Hoisted Module -->
                  <g class="flc-sp-crane" stroke="var(--sp-crane-stroke)" stroke-linecap="round" stroke-linejoin="round">
                    <!-- Mast -->
                    <rect x="64" y="166" width="22" height="6" rx="1" fill="var(--sp-crane-stroke)" fill-opacity="0.28" stroke-width="1.2" />
                    <path d="M69 166 V36 M81 166 V36" stroke-width="1.8" />
                    <path d="M69 160 L81 146 L69 132 L81 118 L69 104 L81 90 L69 76 L81 62 L69 48 L81 36" stroke-width="1" opacity="0.82" />
                    <!-- Operator cab & mast crown -->
                    <rect x="66" y="42" width="18" height="10" rx="1.5" fill="var(--sp-crane-stroke)" fill-opacity="0.2" stroke-width="1.2" />
                    <path d="M69 36 L75 20 L81 36" stroke-width="1.4" />
                    <!-- Counter-jib & boom jib -->
                    <path d="M36 38 H186" stroke-width="2.1" />
                    <path d="M36 44 H186" stroke-width="1.2" opacity="0.8" />
                    <path d="M40 38 L48 44 L56 38 L64 44 M86 38 L98 44 L110 38 L122 44 L134 38 L146 44 L158 38 L170 44 L182 38" stroke-width="0.9" opacity="0.7" />
                    <path d="M75 20 L40 38 M75 20 L152 38" stroke-width="1" opacity="0.72" />
                    <!-- Counterweight -->
                    <rect x="34" y="39" width="13" height="11" rx="1.5" fill="var(--sp-crane-stroke)" fill-opacity="0.55" stroke-width="1" />
                    <!-- Crane warning beacon -->
                    <circle class="flc-sp-crane-beacon" cx="75" cy="19" r="2.8" fill="#f59e0b" stroke="none" />
                    <!-- Sliding Trolley + Cable + Prefab Module -->
                    <g class="flc-sp-crane-trolley">
                      <rect x="112" y="43" width="14" height="5" rx="1" fill="var(--sp-crane-stroke)" stroke-width="0.8" />
                      <g class="flc-sp-crane-hook">
                        <line x1="119" y1="48" x2="119" y2="76" stroke-width="1.1" stroke-dasharray="2 1" />
                        <path d="M116 76 H122 L119 81 Z" fill="var(--sp-crane-stroke)" stroke-width="0.8" />
                        <path d="M119 81 L109 89 M119 81 L129 89" stroke-width="0.9" opacity="0.8" />
                        <rect x="106" y="89" width="26" height="9" rx="1.5" fill="var(--sp-site-accent)" fill-opacity="0.35" stroke="var(--sp-site-accent)" stroke-width="1.2" />
                      </g>
                    </g>
                  </g>

                  <!-- Assembly Sparks -->
                  <g class="flc-sp-sparks" fill="var(--sp-spark-color)">
                    <circle class="flc-sp-spark is-1" cx="155" cy="88" r="2.2" />
                    <circle class="flc-sp-spark is-2" cx="230" cy="84" r="2.6" />
                    <circle class="flc-sp-spark is-3" cx="310" cy="108" r="2.1" />
                    <circle class="flc-sp-spark is-4" cx="192" cy="118" r="1.9" />
                  </g>
                </svg>

                <div class="flc-sp-site-crest">
                  <span class="flc-sp-site-crest-ring"></span>
                  <span class="flc-sp-site-crest-core">
                    <img src="${esc(logoSrc)}" alt="" width="34" height="34" onerror="this.style.display='none'" />
                  </span>
                </div>
              </div>

              <div class="flc-sp-loader-copy">
                <div class="flc-sp-loader-build-copy" data-sp-build-copy aria-hidden="false">
                  <p class="flc-sp-loader-kicker">${esc(school.major || '生物制造专业')} · 空间营建中</p>
                  <strong class="flc-sp-loader-title">正在搭建三维智慧校园空间</strong>
                </div>
                <div class="flc-sp-loader-welcome-copy" data-sp-welcome-copy aria-hidden="true">
                  <p class="flc-sp-loader-kicker">${esc(school.name || '内蒙古大学')} · ${esc(school.major || '生物制造专业')}</p>
                  <strong class="flc-sp-loader-title">欢迎步入未来学习中心</strong>
                  <span class="flc-sp-loader-subtitle">三维智慧校园空间已落成，幕布即将展开</span>
                </div>
              </div>

              <ol class="flc-sp-build-steps" data-sp-loader-steps aria-label="空间建设进度">
                <li class="is-active" data-sp-step="0"><i></i><span>01 场地放线</span></li>
                <li data-sp-step="1"><i></i><span>02 主体搭建</span></li>
                <li data-sp-step="2"><i></i><span>03 链路点亮</span></li>
                <li data-sp-step="3"><i></i><span>04 落成揭幕</span></li>
              </ol>

              <div class="flc-sp-loader-progress">
                <div class="flc-sp-loader-track" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="8" data-sp-loader-track>
                  <span class="flc-sp-loader-fill" data-sp-loader-fill style="width: 8%;"></span>
                </div>
                <div class="flc-sp-loader-meta">
                  <span data-sp-loader-status>正在测绘空间坐标…</span>
                  <strong data-sp-loader-pct>8%</strong>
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
      const clamped = Math.max(0, Math.min(100, Number(percent) || 0))
      this._loaderTargetPct = Math.max(this._loaderTargetPct, clamped)
      const status = this.container.querySelector('[data-sp-loader-status]')
      if (status && statusText && !this._loaderFinishing && (reducedMotion() || this._is2DFallbackLoading)) {
        status.textContent = statusText
      }
      if (reducedMotion() || !this._loaderRaf) {
        this._loaderVisualPct = Math.max(this._loaderVisualPct, this._loaderTargetPct)
        this.applyLoaderVisuals(this._loaderVisualPct)
      }
    }

    applyLoaderVisuals(percent) {
      const p = Math.max(0, Math.min(100, Number(percent) || 0))
      const rounded = Math.round(p)
      const clamp01 = v => Math.max(0, Math.min(1, v))
      const loader = this.container.querySelector('[data-sp-loader]')
      if (loader) {
        loader.style.setProperty('--sp-load-p', (p / 100).toFixed(3))
        loader.style.setProperty('--b-left', clamp01((p - 10) / 48).toFixed(3))
        loader.style.setProperty('--b-center', clamp01((p - 22) / 56).toFixed(3))
        loader.style.setProperty('--b-right', clamp01((p - 32) / 48).toFixed(3))
        loader.style.setProperty('--b-arcs', clamp01((p - 66) / 28).toFixed(3))
        loader.style.setProperty('--b-scaffold', (p < 76 ? 1 : clamp01(1 - (p - 76) / 18)).toFixed(3))
      }
      const fill = this.container.querySelector('[data-sp-loader-fill]')
      const track = this.container.querySelector('[data-sp-loader-track]')
      const pct = this.container.querySelector('[data-sp-loader-pct]')
      const status = this.container.querySelector('[data-sp-loader-status]')
      if (fill) fill.style.width = `${p.toFixed(1)}%`
      if (track) track.setAttribute('aria-valuenow', String(rounded))
      if (pct) pct.textContent = `${rounded}%`
      if (status && !this._loaderFinishing && !this._is2DFallbackLoading) {
        status.textContent = p < 26
          ? '正在测绘空间坐标与加载三维引擎…'
          : p < 60
            ? '正在搭建校园地形与地标建筑群…'
            : p < 92
              ? '正在布设校园光影与空间链路…'
              : '正在完成竣工校准与揭幕准备…'
      }

      const thresholds = [0, 26, 60, 92]
      const steps = this.container.querySelectorAll('[data-sp-step]')
      steps.forEach((step, idx) => {
        const start = thresholds[idx] ?? 0
        const next = thresholds[idx + 1] ?? 100
        const done = p >= next || (idx === 3 && p >= 99)
        const active = !done && p >= start && p < next
        step.classList.toggle('is-done', done)
        step.classList.toggle('is-active', active)
      })
    }

    startLoaderLoop() {
      if (this.destroyed || this._loaderRaf || this._loaderFinishing) return
      if (typeof root.requestAnimationFrame !== 'function') return
      const MIN_BUILD_MS = 1100
      const nowFn = () => (typeof performance !== 'undefined' ? performance.now() : Date.now())
      let lastTs = nowFn()

      const tick = () => {
        if (this.destroyed || this._loaderFinishing) {
          this._loaderRaf = null
          return
        }
        const now = nowFn()
        const dt = Math.min(0.06, Math.max(0.008, (now - lastTs) / 1000))
        lastTs = now
        const elapsed = now - this._loaderStartAt

        const creepCap = this._loaderReady ? 100 : Math.min(this._loaderTargetPct + 7, 93)
        const target = this._loaderReady ? 100 : Math.max(this._loaderTargetPct, creepCap)
        const rate = this._loaderReady
          ? (elapsed >= MIN_BUILD_MS ? 11 : 4.2)
          : (target > this._loaderTargetPct ? 0.55 : 5.2)

        this._loaderVisualPct += (target - this._loaderVisualPct) * Math.min(1, dt * rate)
        if (this._loaderReady && elapsed >= MIN_BUILD_MS && this._loaderVisualPct > 99.1) {
          this._loaderVisualPct = 100
        }

        this.applyLoaderVisuals(this._loaderVisualPct)

        if (this._loaderReady && elapsed >= MIN_BUILD_MS && this._loaderVisualPct >= 99.4) {
          this.applyLoaderVisuals(100)
          this._loaderRaf = null
          this.runWelcomeCurtainReveal()
          return
        }

        this._loaderRaf = root.requestAnimationFrame(tick)
      }

      this._loaderRaf = root.requestAnimationFrame(tick)
    }

    runWelcomeCurtainReveal() {
      if (this.destroyed || this._loaderFinishing) return
      this._loaderFinishing = true
      const stage = this.container.querySelector('[data-sp-stage]')
      const loader = this.container.querySelector('[data-sp-loader]')
      if (!loader) {
        this.loading = false
        stage?.classList.remove('is-loading')
        stage?.setAttribute('aria-busy', 'false')
        return
      }
      const buildCopy = loader.querySelector('[data-sp-build-copy]')
      const welcomeCopy = loader.querySelector('[data-sp-welcome-copy]')
      const status = loader.querySelector('[data-sp-loader-status]')

      loader.classList.add('is-welcoming')
      buildCopy?.setAttribute('aria-hidden', 'true')
      welcomeCopy?.setAttribute('aria-hidden', 'false')
      if (status) status.textContent = '欢迎进入三维智慧校园'

      this.schedule(() => {
        if (this.destroyed) return
        loader.classList.add('is-curtain-opening', 'is-leaving')
        this.engine3d?.playRevealSweep?.()
      }, 620)

      this.schedule(() => {
        if (this.destroyed) return
        this.loading = false
        stage?.classList.remove('is-loading')
        stage?.setAttribute('aria-busy', 'false')
      }, 940)

      this.schedule(() => {
        if (this.destroyed) return
        loader.hidden = true
      }, 1560)
    }

    finishLoading() {
      if (this.destroyed || !this.loading || this._loaderFinishing) return
      this._loaderReady = true
      this._loaderTargetPct = 100
      const stage = this.container.querySelector('[data-sp-stage]')
      const loader = this.container.querySelector('[data-sp-loader]')
      if (!loader) {
        this.loading = false
        stage?.classList.remove('is-loading')
        stage?.setAttribute('aria-busy', 'false')
        return
      }
      if (reducedMotion() || typeof root.requestAnimationFrame !== 'function') {
        this.loading = false
        stage?.classList.remove('is-loading')
        stage?.setAttribute('aria-busy', 'false')
        loader.hidden = true
        return
      }
      this.startLoaderLoop()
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
      this._is2DFallbackLoading = true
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
        if (event.target.closest('.flc-sp-hub-body, .flc-sp-inspector-body')) return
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
        if (event.target.closest('button, a, input, [contenteditable="true"], .flc-sp-hud-top, .flc-sp-controls, .flc-sp-inspector, .flc-sp-hub-overlay')) return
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
        }
      })

      this._onKeyDown = event => {
        if (document.activeElement?.closest?.('[contenteditable="true"]')) return
        if (this.host.activeTab !== 'home') return
        if (this.host.querySelector('.flc-detail-overlay')) return
        if (event.key === 'Escape') {
          if (this.hubOpen) {
            this.closeHub()
          } else if (this.selectedId) {
            this.selectLandmark(null)
          }
        }
      }
      document.addEventListener('keydown', this._onKeyDown)

      this._onTextChange = event => {
        const key = event?.detail?.key
        const value = event?.detail?.value
        if (!key || typeof value !== 'string') return
        const match = /^spatial:landmark:([^:]+):(tagline|summary)$/.exec(key)
        if (!match) return
        const lm = this.landmarkById.get(match[1])
        if (!lm) return
        lm[match[2]] = value
      }
      root.addEventListener('results-text-change', this._onTextChange)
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
        : [{ label: lm.entryLabel || lm.name, desc: lm.entryDesc || lm.tagline, tab: lm.targetTab, icon: lm.id, accent: lm.accent }]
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
            <p class="flc-sp-inspector-tagline" ${inlineAttrs(`spatial:landmark:${lm.id}:tagline`, lm.defaultTagline || lm.tagline, { editing: this.host.isEditing, label: `编辑${lm.name}简介标题` })}>${esc(lm.tagline)}</p>
            <p class="flc-sp-inspector-desc" ${inlineAttrs(`spatial:landmark:${lm.id}:summary`, lm.defaultSummary || lm.summary, { editing: this.host.isEditing, multiline: true, label: `编辑${lm.name}简介说明` })}>${esc(lm.summary)}</p>
          </div>
          <div class="flc-sp-inspector-section">
            <h4>${sectionTitle}</h4>
            <div class="flc-sp-submenus" role="list">
              ${entries.map(sub => {
                const attrs = sub.hubTab
                  ? `data-sp-open-hub="${esc(sub.hubTab)}"`
                  : `data-sp-enter="${esc(sub.tab)}" data-sp-landmark="${lm.id}"`
                const iconKey = sub.icon || sub.tab || sub.hubTab || lm.id
                const iconSvg = SUBMENU_ICONS[iconKey] || ICONS[lm.id] || ''
                return `
                  <button type="button" class="flc-sp-submenu-item" style="--sub-accent:${esc(sub.accent || lm.accent)}" ${attrs}>
                    <span class="flc-sp-submenu-icon" aria-hidden="true">${iconSvg}</span>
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
              ].map(([id, label]) => `<button type="button" role="tab" aria-selected="${id === this.hubTab}" class="flc-sp-hub-tab ${id === this.hubTab ? 'is-active' : ''}" data-sp-hub-tab="${id}"><span class="flc-sp-hub-tab-icon" aria-hidden="true">${SUBMENU_ICONS[id] || ''}</span><span>${label}</span></button>`).join('')}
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
              <p class="flc-sp-hub-tagline" ${inlineAttrs('portal:hub-tagline', school.tagline || '', { editing: this.host.isEditing, label: '编辑专业标语' })}>${esc(getSavedText('portal:hub-tagline', school.tagline || ''))}</p>
              <p class="flc-sp-hub-para" ${inlineAttrs('portal:major-intro', school.heroIntro || '', { editing: this.host.isEditing, multiline: true, label: '编辑专业简介' })}>${esc(getSavedText('portal:major-intro', school.heroIntro || ''))}</p>
              <p class="flc-sp-hub-para is-muted" ${inlineAttrs('portal:college-brief', school.collegeBrief || '', { editing: this.host.isEditing, multiline: true, label: '编辑学院底蕴与培养脉络' })}>${esc(getSavedText('portal:college-brief', school.collegeBrief || ''))}</p>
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
          stage.innerHTML = '<p class="flc-sp-empty">暂无专业全景图数据</p>'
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
    SUBMENU_ICONS,
    buildLandmarks,
    buildEdges,
    landmarkIdForTab,
  }
})(globalThis)
