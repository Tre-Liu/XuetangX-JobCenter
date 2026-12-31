/*
 * 课程与毕业要求支撑矩阵
 * 框架无关共用模块：静态 index.html（file://）与 Vue 3 入口共用。
 * 通过 data-csm-region="root" 原地刷新，浮层/弹窗/Toast 挂载在 document.body。
 */
(function (global) {
  'use strict'
  if (global.CourseSupportMatrix) return

  const STORAGE_KEY = 'major-construction.course-support-matrix.v1'
  const PRESET_WEIGHTS = [0.3, 0.5, 0.7, 0.9]
  const DEFAULT_INTERVAL = { L: 0.5, M: 0.8 }
  const DEFAULT_RULE_WEIGHTS = { L: 0.25, M: 0.65, H: 0.9 }
  const LEVEL_COLORS = { H: '#cc3f7c', M: '#5659f6', L: '#8692cc' }

  const esc = (value) =>
    String(value ?? '').replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]))
  const clone = (value) => JSON.parse(JSON.stringify(value ?? null))
  const isValidWeight = (value) => {
    if (value === null || value === undefined || value === '' || (typeof value === 'string' && value.endsWith('.'))) return false
    const num = Number(value)
    return Number.isFinite(num) && num >= 0 && num <= 1
  }
  const normalizeWeight = (value) => {
    if (!isValidWeight(value)) return undefined
    const num = Number(value)
    return Number(num.toFixed(2))
  }
  const formatWeight = (value) => (isValidWeight(value) ? String(Number(Number(value).toFixed(2))) : '')
  const sanitizeWeightText = (raw) => {
    const cleaned = String(raw ?? '').replace(/[^\d.]/g, '')
    const dot = cleaned.indexOf('.')
    if (dot === -1) return cleaned.slice(0, 1)
    const intPart = cleaned.slice(0, dot).slice(0, 1)
    const fracPart = cleaned.slice(dot + 1).replace(/\D/g, '').slice(0, 2)
    return `${intPart}.${fracPart}`
  }
  const resolveLevel = (weight, interval = DEFAULT_INTERVAL) => {
    if (!isValidWeight(weight)) return ''
    const n = Number(weight)
    if (n < interval.L) return 'L'
    if (n < interval.M) return 'M'
    return 'H'
  }
  const termNumbers = (term) => {
    const nums = []
    String(term || '').replace(/(\d+)\s*[-–—~至]\s*(\d+)|(\d+)/g, (match, a, b, single) => {
      if (a) for (let i = Number(a); i <= Number(b); i += 1) nums.push(i)
      else nums.push(Number(single))
      return match
    })
    return [...new Set(nums)].filter((n) => n >= 1 && n <= 12)
  }

  /* ---------------- 智能建造工程专业 74门课 × 30项指标点映射规则 ---------------- */
  const COURSE_SUPPORT_RULES = {
    B260001: { 'R1.1': 0.85, 'R1.2': 0.72, 'R2.1': 0.55 },
    B260002: { 'R1.1': 0.82, 'R1.4': 0.35 },
    B260003: { 'R1.1': 0.8, 'R5.3': 0.58 },
    B260004: { 'R1.1': 0.85, 'R1.2': 0.52 },
    B260005: { 'R1.1': 0.9, 'R1.2': 0.6 },
    B260006: { 'R1.1': 0.68, 'R1.4': 0.35 },
    'B260007-（1-8）': { 'R1.1': 0.65, 'R5.2': 0.42 },
    B260008: { 'R1.4': 0.8, 'R5.1': 0.52, 'R5.4': 0.4 },
    B260009: { 'R3.1': 0.86, 'R6.1': 0.45 },
    B260010: { 'R3.1': 0.86, 'R6.1': 0.5 },
    B260013: { 'R3.1': 0.72, 'R6.1': 0.42 },
    B260014: { 'R3.1': 0.76, 'R6.1': 0.48, 'R8.2': 0.38 },
    B260015: { 'R3.1': 0.78, 'R3.2': 0.35 },
    B260016: { 'R3.1': 0.62, 'R5.3': 0.45 },
    B260017: { 'R5.4': 0.82, 'R8.3': 0.42 },
    B260018: { 'R5.4': 0.85, 'R8.3': 0.48 },
    B260019: { 'R1.1': 0.6, 'R1.4': 0.45 },
    B260020: { 'R1.1': 0.55, 'R2.1': 0.7 },
    'B260021-（1-4）': { 'R1.4': 0.9, 'R5.1': 0.45 },
    B260022: { 'R1.3': 0.9, 'R1.2': 0.55, 'R5.1': 0.42 },
    B260023: { 'R5.5': 0.82, 'R5.2': 0.55 },
    B260024: { 'R5.5': 0.85, 'R5.4': 0.58 },
    B260025: { 'R5.3': 0.78, 'R8.3': 0.55, 'R5.1': 0.45 },
    B260026: { 'R3.1': 0.8, 'R6.2': 0.55, 'R6.3': 0.6 },
    B261301: { 'R3.2': 0.86, 'R3.1': 0.52, 'R6.1': 0.48 },
    B261302: { 'R3.2': 0.84, 'R6.3': 0.62, 'R7.1': 0.42 },
    B261303: { 'R3.2': 0.82, 'R7.1': 0.48, 'R1.5': 0.42 },
    B261304: { 'R3.2': 0.78, 'R2.2': 0.58 },
    B261305: { 'R3.2': 0.9, 'R6.1': 0.58, 'R7.1': 0.52 },
    B261306: { 'R3.3': 0.85, 'R6.2': 0.65, 'R6.3': 0.78 },
    B261307: { 'R3.3': 0.82, 'R6.3': 0.68, 'R8.2': 0.58 },
    B261308: { 'R3.2': 0.8, 'R7.2': 0.52, 'R6.1': 0.45 },
    B261309: { 'R3.5': 0.78, 'R2.1': 0.55, 'R6.1': 0.6 },
    B261310: { 'R3.4': 0.84, 'R6.3': 0.52, 'R8.1': 0.45 },
    B261311: { 'R3.4': 0.9, 'R7.3': 0.88, 'R7.2': 0.65, 'R2.3': 0.52 },
    B261312: { 'R2.1': 0.88, 'R2.3': 0.9, 'R3.4': 0.72, 'R8.1': 0.62 },
    B261313: { 'R3.5': 0.86, 'R8.2': 0.92, 'R6.3': 0.6 },
    B261314: { 'R3.3': 0.84, 'R4.2': 0.62, 'R7.3': 0.7 },
    B261315: { 'R3.3': 0.9, 'R6.2': 0.88, 'R6.3': 0.92, 'R7.1': 0.68 },
    B261316: { 'R3.4': 0.86, 'R7.2': 0.74, 'R7.3': 0.78, 'R2.3': 0.48 },
    B261317: { 'R3.5': 0.9, 'R8.1': 0.92, 'R6.2': 0.72, 'R6.3': 0.82 },
    B261318: { 'R3.4': 0.82, 'R7.2': 0.68, 'R7.3': 0.82 },
    B261319: { 'R6.3': 0.68, 'R6.2': 0.52, 'R3.1': 0.45 },
    B261320: { 'R4.1': 0.86, 'R7.1': 0.82, 'R6.3': 0.65 },
    B261321: { 'R4.2': 0.82, 'R6.3': 0.58, 'R8.2': 0.48 },
    B261322: { 'R7.3': 0.76, 'R4.2': 0.7, 'R3.3': 0.58 },
    B261323: { 'R4.1': 0.82, 'R6.1': 0.64, 'R7.1': 0.62 },
    B261324: { 'R4.3': 0.82, 'R8.1': 0.76, 'R6.2': 0.62 },
    B261325: { 'R4.1': 0.88, 'R7.1': 0.78, 'R6.1': 0.52 },
    B261326: { 'R6.3': 0.72, 'R1.5': 0.68, 'R6.2': 0.54 },
    B261327: { 'R4.1': 0.84, 'R7.1': 0.65, 'R2.2': 0.42 },
    B261328: { 'R4.2': 0.78, 'R6.2': 0.62, 'R8.2': 0.52 },
    B261329: { 'R4.2': 0.86, 'R6.2': 0.7, 'R3.3': 0.48 },
    B261330: { 'R2.2': 0.9, 'R2.3': 0.82, 'R2.1': 0.64 },
    B261331: { 'R4.3': 0.86, 'R6.2': 0.66, 'R8.1': 0.58 },
    B261332: { 'R7.1': 0.82, 'R6.3': 0.7, 'R4.1': 0.6 },
    B261333: { 'R4.3': 0.88, 'R8.1': 0.68, 'R8.3': 0.55 },
    B261334: { 'R4.3': 0.84, 'R8.1': 0.62, 'R5.2': 0.45 },
    B261335: { 'R4.2': 0.8, 'R8.2': 0.68, 'R6.3': 0.62 },
    B261336: { 'R8.3': 0.76, 'R6.2': 0.55, 'R4.3': 0.52 },
    B261337: { 'R6.3': 0.86, 'R7.1': 0.8, 'R6.2': 0.64 },
    B261338: { 'R7.1': 0.92, 'R4.1': 0.85, 'R6.3': 0.68 },
    B261339: { 'R7.2': 0.92, 'R2.3': 0.78, 'R2.1': 0.68, 'R6.1': 0.6 },
    B261340: { 'R8.1': 0.94, 'R6.3': 0.84, 'R4.3': 0.7 },
    B261341: { 'R8.2': 0.94, 'R3.5': 0.78, 'R6.1': 0.62 },
    B260027: { 'R1.3': 0.62, 'R1.4': 0.78, 'R5.1': 0.58 },
    B260028: { 'R1.2': 0.62, 'R1.3': 0.58, 'R5.1': 0.65, 'R5.4': 0.5 },
    B260029: { 'R1.1': 0.42, 'R5.5': 0.48 },
    B260030: { 'R1.2': 0.45, 'R5.5': 0.48 },
    B260031: { 'R1.3': 0.55, 'R5.2': 0.6, 'R3.2': 0.42 },
    B260032: { 'R1.2': 0.82, 'R1.3': 0.85, 'R2.3': 0.8, 'R7.3': 0.88, 'R8.1': 0.82, 'R5.1': 0.78, 'R5.2': 0.76 },
    B260033: { 'R6.1': 0.9, 'R6.2': 0.82, 'R6.3': 0.84, 'R7.1': 0.78, 'R7.2': 0.8, 'R8.2': 0.74, 'R8.3': 0.86, 'R5.3': 0.8, 'R5.4': 0.72 },
    B260034: { 'R5.3': 0.82, 'R8.3': 0.78, 'R5.1': 0.58 },
    B260035: { 'R1.5': 0.84, 'R1.4': 0.62, 'R5.4': 0.56 },
    // 现代学徒制班新增课程
    B261391: { 'R1.2': 0.78, 'R2.1': 0.84, 'R2.3': 0.74 },
    B261392: { 'R7.3': 0.9, 'R8.1': 0.8, 'R1.3': 0.82, 'R5.1': 0.72 }
  }

  /* ---------------- 图标 ---------------- */
  const ICONS = {
    help: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><circle cx="8" cy="8" r="6.2"/><path d="M6.2 6.3a1.9 1.9 0 0 1 3.6.7c0 1.2-1.8 1.5-1.8 2.6"/><circle cx="8" cy="11.6" r="0.5" fill="currentColor" stroke="none"/></svg>',
    trend: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12l4-4 3 3 5-6"/><path d="M10.5 5H14v3.5"/></svg>',
    spark: '<svg viewBox="0 0 16 16" fill="currentColor"><path d="M8 1.2l1.4 4.1L13.5 6.8l-4.1 1.4L8 12.3l-1.4-4.1L2.5 6.8l4.1-1.5L8 1.2zM12.5 10.6l.6 1.7 1.7.6-1.7.6-.6 1.7-.6-1.7-1.7-.6 1.7-.6.6-1.7z"/></svg>',
    edit: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="M11.6 2.2l2.2 2.2-8.2 8.2-2.9.7.7-2.9 8.2-8.2z"/><path d="M2.5 14h11"/></svg>',
    upload: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="M8 10.5V2.8M5 5.6L8 2.6l3 3"/><path d="M2.5 10.8v2a1 1 0 0 0 1 1h9a1 1 0 0 0 1-1v-2"/></svg>',
    batch: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><rect x="2.2" y="2.2" width="4.6" height="4.6" rx="1"/><rect x="9.2" y="2.2" width="4.6" height="4.6" rx="1"/><rect x="2.2" y="9.2" width="4.6" height="4.6" rx="1"/><path d="M9.5 11.6l1.6 1.6 2.9-3"/></svg>',
    clear: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"><circle cx="8" cy="8" r="6.2"/><path d="M5.7 5.7l4.6 4.6M10.3 5.7l-4.6 4.6"/></svg>',
    close: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M4 4l8 8M12 4l-8 8"/></svg>',
    search: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><circle cx="7.2" cy="7.2" r="4.8"/><path d="M11 11l3 3"/></svg>',
    trash: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="M2.5 4.2h11M6.2 2.4h3.6M4.2 4.2l.7 9a1 1 0 0 0 1 .9h4.2a1 1 0 0 0 1-.9l.7-9M6.7 7v4.2M9.3 7v4.2"/></svg>',
    drag: '<svg viewBox="0 0 12 16" fill="currentColor"><circle cx="3.5" cy="3.5" r="1.2"/><circle cx="8.5" cy="3.5" r="1.2"/><circle cx="3.5" cy="8" r="1.2"/><circle cx="8.5" cy="8" r="1.2"/><circle cx="3.5" cy="12.5" r="1.2"/><circle cx="8.5" cy="12.5" r="1.2"/></svg>',
    gripH: '<svg width="10" height="10" viewBox="0 0 12 12" fill="currentColor"><circle cx="3.5" cy="2.5" r="1"/><circle cx="8.5" cy="2.5" r="1"/><circle cx="3.5" cy="6" r="1"/><circle cx="8.5" cy="6" r="1"/><circle cx="3.5" cy="9.5" r="1"/><circle cx="8.5" cy="9.5" r="1"/></svg>'
  }

  /* ---------------- 状态 ---------------- */
  const state = {
    context: {
      majorName: '智能建造工程专业',
      requirements: [],
      getCourses: null,
      onSmartImport: null,
      onOpenAttainment: null,
      onTabChange: null,
      getActiveTab: () => 'courseRequirement',
      hasGoalMatrixData: () => true,
      hasCourseMatrixData: () => true,
      goalMatrixHtml: () => ''
    },
    mountedHost: null,
    displayMode: 'L/M/H',
    isEdit: false,
    isBatchEditing: false,
    selectedCells: new Set(),
    batchPreset: null,
    batchCustomWeight: '',
    activeCellKey: '',
    filter: {
      keyword: '',
      type: '',
      term: '',
      supportLevel: 'all'
    },
    // 按 versionId::levelId 分区持久化
    stores: {},
    draftWeights: null,
    draftOrder: null,
    clearPopoverOpen: false,
    modal: null,
    dragRowCode: '',
    dragOverCode: '',
    dragOverPos: ''
  }

  let overlay = null
  let toastTimer = 0
  let dragHandleKey = ''
  let activeQuickKey = ''
  let pendingImportFile = null
  let suppressBlurCommitKey = ''

  const currentScopeKey = () => {
    const tpl = global.TalentPlanLevels
    const vid = tpl?.currentVersion?.()?.id || 'v2026'
    const lid = tpl?.currentLevel?.()?.id || 'v2026-general'
    return `${vid}::${lid}`
  }

  const readStoreFromStorage = () => {
    try {
      if (typeof localStorage === 'undefined') return
      const raw = localStorage.getItem(STORAGE_KEY)
      if (!raw) return
      const parsed = JSON.parse(raw)
      if (parsed && typeof parsed === 'object') {
        state.stores = parsed.stores && typeof parsed.stores === 'object' ? parsed.stores : {}
        if (parsed.displayMode === '权重' || parsed.displayMode === 'L/M/H') state.displayMode = parsed.displayMode
      }
    } catch { /* ignore */ }
  }

  const persistStores = () => {
    try {
      if (typeof localStorage === 'undefined') return
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        displayMode: state.displayMode,
        stores: state.stores
      }))
    } catch { /* ignore */ }
  }

  const buildDefaultWeights = (courses, validSubCodes) => {
    const allowed = new Set(validSubCodes)
    const map = {}
    courses.forEach((course) => {
      const code = String(course.code || '')
      const rule = COURSE_SUPPORT_RULES[code]
      if (rule) {
        Object.entries(rule).forEach(([subCode, weight]) => {
          if (allowed.has(subCode) && isValidWeight(weight)) {
            map[`${code}::${subCode}`] = Number(Number(weight).toFixed(2))
          }
        })
      }
    })
    return map
  }

  const getRequirements = () => {
    const raw = Array.isArray(state.context.requirements) ? state.context.requirements : []
    return raw.map((item, idx) => {
      const code = item.code || `R${idx + 1}`
      const children = Array.isArray(item.children) && item.children.length ? item.children : []
      return {
        code,
        title: item.text || item.title || '',
        subs: children.length
          ? children.map((text, sIdx) => ({ code: `${code}.${sIdx + 1}`, text: String(text || '') }))
          : [{ code, text: item.text || item.title || '' }]
      }
    })
  }

  const getAllSubCodes = () => getRequirements().flatMap((g) => g.subs.map((s) => s.code))

  const getRawCourses = () => {
    if (typeof state.context.getCourses === 'function') {
      const list = state.context.getCourses()
      if (Array.isArray(list)) return normalizeCourses(list)
    }
    const tpl = global.TalentPlanLevels
    if (tpl && typeof tpl.levelCourses === 'function') {
      return normalizeCourses(tpl.levelCourses())
    }
    return []
  }

  const normalizeCourses = (list) => {
    const tpl = global.TalentPlanLevels
    const findCatName = (catId) => {
      const cats = tpl?.getState?.()?.categories || []
      for (const c of cats) {
        if (c.id === catId) return c.name
        const child = (c.children || []).find((k) => k.id === catId)
        if (child) return child.name
      }
      return ''
    }
    return list.map((item) => {
      if (Array.isArray(item)) {
        return {
          code: String(item[0] ?? ''),
          name: String(item[1] ?? ''),
          ai: String(item[2] ?? ''),
          team: String(item[3] ?? ''),
          credit: String(item[4] ?? ''),
          type: String(item[5] ?? '未分类'),
          term: String(item[6] ?? '')
        }
      }
      return {
        code: String(item.code ?? ''),
        name: String(item.name ?? ''),
        ai: String(item.ai ?? ''),
        team: String(item.team ?? ''),
        credit: String(item.credit ?? ''),
        type: String(item.type || findCatName(item.catId) || '未分类'),
        term: String(item.term ?? '')
      }
    }).filter((c) => c.code && c.name)
  }

  const ensureScopeStore = () => {
    const key = currentScopeKey()
    if (!state.stores[key]) {
      const courses = getRawCourses()
      const subCodes = getAllSubCodes()
      state.stores[key] = {
        interval: { ...DEFAULT_INTERVAL },
        ruleWeights: { ...DEFAULT_RULE_WEIGHTS },
        weights: buildDefaultWeights(courses, subCodes),
        levelOnly: false,
        order: courses.map((c) => c.code),
        initialized: true
      }
    }
    const store = state.stores[key]
    if (!store.interval) store.interval = { ...DEFAULT_INTERVAL }
    if (!store.ruleWeights) store.ruleWeights = { ...DEFAULT_RULE_WEIGHTS }
    if (!store.weights || typeof store.weights !== 'object') store.weights = {}
    if (!Array.isArray(store.order)) store.order = []
    return store
  }

  const getActiveWeights = () => (state.isEdit && state.draftWeights ? state.draftWeights : ensureScopeStore().weights)
  const getActiveInterval = () => ensureScopeStore().interval
  const getActiveOrder = () => (state.isEdit && Array.isArray(state.draftOrder) ? state.draftOrder : ensureScopeStore().order)

  const cellKey = (courseCode, subCode) => `${courseCode}::${subCode}`

  const hasConfiguredWeights = () => {
    const weights = ensureScopeStore().weights
    return Object.values(weights).some((v) => isValidWeight(v))
  }

  const getOrderedCourses = () => {
    const raw = getRawCourses()
    const order = getActiveOrder()
    const rank = new Map(order.map((code, idx) => [code, idx]))
    return raw.slice().sort((a, b) => {
      const ra = rank.has(a.code) ? rank.get(a.code) : 99999
      const rb = rank.has(b.code) ? rank.get(b.code) : 99999
      if (ra !== rb) return ra - rb
      return 0
    })
  }

  const getCourseLevels = (courseCode, subCodes, weights, interval) => {
    const levels = new Set()
    let hasAny = false
    subCodes.forEach((subCode) => {
      const w = weights[cellKey(courseCode, subCode)]
      if (isValidWeight(w)) {
        hasAny = true
        levels.add(resolveLevel(w, interval))
      }
    })
    return { hasAny, levels }
  }

  const getFilteredCourses = () => {
    const courses = getOrderedCourses()
    const subCodes = getAllSubCodes()
    const weights = getActiveWeights()
    const interval = getActiveInterval()
    const kw = state.filter.keyword.trim().toLowerCase()
    const type = state.filter.type
    const term = state.filter.term
    const lvFilter = state.filter.supportLevel
    return courses.filter((course) => {
      if (kw && !`${course.code} ${course.name} ${course.ai}`.toLowerCase().includes(kw)) return false
      if (type && course.type !== type) return false
      if (term) {
        const nums = termNumbers(course.term)
        if (term === 'multi') {
          if (nums.length <= 1) return false
        } else if (!nums.includes(Number(term))) {
          return false
        }
      }
      if (lvFilter && lvFilter !== 'all') {
        const info = getCourseLevels(course.code, subCodes, weights, interval)
        if (lvFilter === 'none') return !info.hasAny
        return info.levels.has(lvFilter)
      }
      return true
    })
  }

  const isFilterActive = () =>
    Boolean(state.filter.keyword.trim() || state.filter.type || state.filter.term || state.filter.supportLevel !== 'all')

  /* ---------------- 渲染 ---------------- */
  const renderPreviewHeader = (activeTab, hasCourseData) => {
    const isCourse = activeTab === 'courseRequirement'
    const canJump = hasConfiguredWeights()
    const rightHtml = isCourse && hasCourseData
      ? `<div class="csm-actions">
          <div class="csm-header-group">
            <button type="button" class="csm-btn csm-btn--soft" data-csm-action="open-divide">${ICONS.help}<span>支撑等级如何划分</span></button>
            <div class="csm-radio-group" role="radiogroup" aria-label="矩阵展示模式">
              <button type="button" role="radio" aria-checked="${state.displayMode === 'L/M/H'}" class="csm-radio-btn ${state.displayMode === 'L/M/H' ? 'active' : ''}" data-csm-action="set-display-mode" data-mode="L/M/H">L/M/H</button>
              <button type="button" role="radio" aria-checked="${state.displayMode === '权重'}" class="csm-radio-btn ${state.displayMode === '权重' ? 'active' : ''}" data-csm-action="set-display-mode" data-mode="权重">权重</button>
            </div>
            <div class="csm-divider" aria-hidden="true"></div>
            <div class="csm-achieve-wrap ${canJump ? '' : 'is-blocked'}">
              <button type="button" class="csm-btn csm-btn--achieve ${canJump ? '' : 'is-disabled'}" data-csm-action="open-attainment" ${canJump ? '' : 'aria-disabled="true"'}>${ICONS.trend}<span>达成度分析</span></button>
              ${canJump ? '' : `<div class="csm-achieve-tip" role="tooltip"><p>没有配置课程与毕业要求<br>支撑矩阵，无法查看</p><button type="button" class="csm-btn csm-btn--primary" data-csm-action="enter-edit">去编辑 ›</button></div>`}
            </div>
          </div>
          <button type="button" class="csm-btn csm-btn--ai" data-csm-action="smart-import">${ICONS.spark}<span class="csm-ai-text">智能导入</span></button>
          <button type="button" class="csm-btn" data-csm-action="enter-edit">${ICONS.edit}<span>编辑</span></button>
        </div>`
      : `<div class="csm-actions">
          <button type="button" class="csm-btn csm-btn--ai" data-csm-action="smart-import">${ICONS.spark}<span class="csm-ai-text">智能导入</span></button>
        </div>`

    return `<header class="csm-header">
      <ul class="csm-tabs" role="tablist" aria-label="支撑矩阵类型">
        <li><button type="button" role="tab" aria-selected="${!isCourse}" class="csm-tab ${!isCourse ? 'active' : ''}" data-csm-action="switch-tab" data-tab="goalRequirement">培养目标与毕业要求支撑矩阵</button></li>
        <li><button type="button" role="tab" aria-selected="${isCourse}" class="csm-tab ${isCourse ? 'active' : ''}" data-csm-action="switch-tab" data-tab="courseRequirement">课程与毕业要求支撑矩阵</button></li>
      </ul>
      ${rightHtml}
    </header>`
  }

  const renderEditHeader = () => `
    <header class="csm-header">
      <div class="csm-edit-left">
        <h3 class="csm-edit-title">编辑课程与毕业要求支撑矩阵</h3>
        ${state.isBatchEditing ? '' : `<div class="csm-edit-left-btns">
          <button type="button" class="csm-btn" data-csm-action="open-import-excel">${ICONS.upload}<span>模板导入</span></button>
          <button type="button" class="csm-btn" data-csm-action="enter-batch">${ICONS.batch}<span>批量设置单元格</span></button>
        </div>`}
      </div>
      <div class="csm-actions">
        <button type="button" class="csm-btn csm-btn--soft csm-btn--clear" data-csm-action="toggle-clear-popover">${ICONS.clear}<span>一键清空</span></button>
        <span class="csm-divider" aria-hidden="true"></span>
        <button type="button" class="csm-btn csm-btn--w64" data-csm-action="cancel-edit">取消</button>
        <button type="button" class="csm-btn csm-btn--primary csm-btn--w64" data-csm-action="save-edit">保存</button>
      </div>
    </header>`

  const getEffectiveBatchWeight = () => {
    const raw = state.batchCustomWeight !== '' ? state.batchCustomWeight : state.batchPreset
    if (raw === null || raw === undefined || raw === '' || (typeof raw === 'string' && raw.endsWith('.'))) return null
    const n = Number(raw)
    if (!Number.isFinite(n) || n < 0 || n > 1) return null
    return Number(n.toFixed(2))
  }

  const renderBatchBar = () => {
    const count = state.selectedCells.size
    const effective = getEffectiveBatchWeight()
    return `<div class="csm-batch-bar">
      <button type="button" class="csm-btn csm-btn--warn" data-csm-action="exit-batch">${ICONS.close}<span>退出批量编辑</span></button>
      <div class="csm-batch-panel ${count === 0 ? 'is-empty' : ''}">
        <span class="csm-batch-count">已选 ${count} 格</span>
        ${count > 0 ? `
          <button type="button" class="csm-batch-cancel" data-csm-action="clear-selection">取消选择</button>
          ${PRESET_WEIGHTS.map((w) => `<button type="button" class="csm-batch-preset ${state.batchPreset === w && state.batchCustomWeight === '' ? 'active' : ''}" data-csm-action="batch-preset" data-weight="${w}">${w}</button>`).join('')}
          <input type="text" class="csm-batch-weight-input" data-csm-batch-input inputmode="decimal" maxlength="4" placeholder="自定义" value="${esc(state.batchCustomWeight)}" aria-label="批量设置自定义权重">
          <button type="button" class="csm-btn csm-btn--primary csm-batch-apply" data-csm-action="batch-apply" ${effective === null ? 'disabled' : ''}>应用</button>
          <button type="button" class="csm-icon-btn" data-csm-action="batch-delete" title="清空所选权重" aria-label="清空所选权重">${ICONS.trash}</button>
        ` : ''}
      </div>
    </div>`
  }

  const renderFilterBar = (allCourses) => {
    const types = [...new Set(allCourses.map((c) => c.type).filter(Boolean))]
    const termOptions = Array.from({ length: 8 }, (_, i) => [String(i + 1), `第${i + 1}学期`]).concat([['multi', '跨学期课程']])
    const levelOptions = [
      ['all', '全部支撑等级'],
      ['H', '仅包含 H (高支撑)'],
      ['M', '仅包含 M (中支撑)'],
      ['L', '仅包含 L (低支撑)'],
      ['none', '未配置支撑等级']
    ]
    return `<div class="csm-filter-bar">
      <div class="csm-search">
        ${ICONS.search}
        <input type="text" data-csm-filter-input value="${esc(state.filter.keyword)}" placeholder="搜索课程名称/代码/ID" aria-label="搜索课程名称/代码/ID">
        ${state.filter.keyword ? '<button type="button" class="csm-search-clear" data-csm-action="clear-keyword" aria-label="清空关键词">×</button>' : ''}
      </div>
      <div class="csm-select-wrap csm-select-wrap--type ${state.filter.type ? 'is-filtered' : ''}">
        <span class="csm-select-prefix">课程类型</span>
        <select data-csm-filter-select="type" aria-label="按课程类型筛选">
          <option value="" ${!state.filter.type ? 'selected' : ''}>全部</option>
          ${types.map((t) => `<option value="${esc(t)}" ${state.filter.type === t ? 'selected' : ''}>${esc(t)}</option>`).join('')}
        </select>
        <span class="csm-select-chevron" aria-hidden="true"></span>
      </div>
      <div class="csm-select-wrap csm-select-wrap--term ${state.filter.term ? 'is-filtered' : ''}">
        <span class="csm-select-prefix">开课学期</span>
        <select data-csm-filter-select="term" aria-label="按开课学期筛选">
          <option value="" ${!state.filter.term ? 'selected' : ''}>全部</option>
          ${termOptions.map(([v, l]) => `<option value="${v}" ${state.filter.term === v ? 'selected' : ''}>${l}</option>`).join('')}
        </select>
        <span class="csm-select-chevron" aria-hidden="true"></span>
      </div>
      <div class="csm-select-wrap csm-select-wrap--level ${state.filter.supportLevel !== 'all' ? 'is-filtered' : ''}">
        <span class="csm-select-prefix">支撑等级</span>
        <select data-csm-filter-select="supportLevel" aria-label="按支撑等级筛选">
          ${levelOptions.map(([v, l]) => `<option value="${v}" ${state.filter.supportLevel === v ? 'selected' : ''}>${l}</option>`).join('')}
        </select>
        <span class="csm-select-chevron" aria-hidden="true"></span>
      </div>
      ${isFilterActive() ? '<button type="button" class="csm-clear-link" data-csm-action="clear-filters">清空</button>' : ''}
    </div>`
  }

  const renderMatrixTable = (courses, groups) => {
    const weights = getActiveWeights()
    const interval = getActiveInterval()
    const allSubs = groups.flatMap((g) => g.subs.map((s) => ({ ...s, groupCode: g.code, groupTitle: g.title })))
    const tableClass = `csm-table${state.isEdit ? ' is-edit' : ''}${state.isBatchEditing ? ' is-batch' : ''}`

    const colGroup = `<colgroup>
      <col class="csm-col-course">
      ${allSubs.map(() => '<col class="csm-col-sub">').join('')}
    </colgroup>`

    const headerRow1 = `<tr>
      <th rowspan="2" class="csm-corner-cell">
        <div class="csm-corner">
          <svg class="csm-corner-line" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><line x1="0" y1="0" x2="100" y2="100" vector-effect="non-scaling-stroke"/></svg>
          <span class="csm-corner-course">课程 <span>(${courses.length}门)</span></span>
          <span class="csm-corner-req">毕业要求</span>
        </div>
      </th>
      ${groups.map((g) => `<th colspan="${g.subs.length}"><span class="csm-req-label" data-csm-pop-title="${esc(g.code)}" data-csm-pop-body="${esc(g.title)}">${esc(g.code)}</span></th>`).join('')}
    </tr>`

    const headerRow2 = `<tr>
      ${allSubs.map((s) => `<th><span class="csm-req-label" data-csm-pop-title="${esc(s.code)}" data-csm-pop-body="${esc(s.text)}">${esc(s.code)}</span></th>`).join('')}
    </tr>`

    const bodyRows = courses.length
      ? courses.map((course) => {
        const dragCls = state.dragRowCode === course.code ? ' is-dragging' : ''
        const overCls = state.dragOverCode === course.code ? (state.dragOverPos === 'top' ? ' is-drag-over-top' : ' is-drag-over-bottom') : ''
        const cells = allSubs.map((sub) => {
          const key = cellKey(course.code, sub.code)
          const rawW = weights[key]
          const valid = isValidWeight(rawW)
          const lv = valid ? resolveLevel(rawW, interval) : ''
          const selected = state.isBatchEditing && state.selectedCells.has(key)
          const activeSingle = state.isEdit && !state.isBatchEditing && state.activeCellKey === key
          const styleAttr = !state.isEdit && valid
            ? ` style="--matrix-cell-color:${LEVEL_COLORS[lv] || '#5659f6'};--matrix-cell-weight:${Number(rawW) * 100}%;"`
            : ''
          let inner = ''
          if (state.isBatchEditing) {
            inner = valid ? `<span class="csm-weight-text">${esc(formatWeight(rawW))}</span>` : ''
          } else if (activeSingle) {
            inner = `<input type="text" class="csm-cell-input" data-csm-cell-input="${esc(key)}" inputmode="decimal" maxlength="4" value="${esc(valid ? formatWeight(rawW) : '')}" aria-label="${esc(course.name)} ${esc(sub.code)} 支撑权重">`
          } else if (state.isEdit || state.displayMode === '权重') {
            inner = valid ? `<span class="csm-weight-text">${esc(formatWeight(rawW))}</span>` : ''
          } else if (lv) {
            inner = `<span class="csm-tag csm-tag--${lv}">${lv}</span>`
          }
          const selIcon = selected ? '<span class="csm-selected-icon" aria-hidden="true">✓</span>' : ''
          const cls = `csm-cell${selected ? ' is-selected' : ''}${activeSingle ? ' is-single-active' : ''}`
          return `<td class="csm-cell-td"><div class="${cls}" data-csm-cell="${esc(key)}" data-csm-course="${esc(course.code)}" data-csm-sub="${esc(sub.code)}"${styleAttr}>${inner}${selIcon}</div></td>`
        }).join('')

        return `<tr class="csm-row${dragCls}${overCls}" data-csm-row="${esc(course.code)}" ${state.isEdit ? 'draggable="true"' : ''}>
          <td class="csm-course-cell" title="${esc(`${course.code} · ${course.name} · ${course.type} · ${course.term}`)}">
            <div class="csm-course-name">
              ${state.isEdit ? `<span class="csm-drag-handle" title="拖拽调整课程顺序" aria-hidden="true">${ICONS.drag}</span>` : ''}
              ${course.ai ? '<span class="csm-ai-badge" title="关联AI课">AI</span>' : ''}
              <span class="csm-course-title">${esc(course.name)}</span>
            </div>
          </td>
          ${cells}
        </tr>`
      }).join('')
      : `<tr><td colspan="${allSubs.length + 1}" class="csm-table-empty">没有符合筛选条件的课程</td></tr>`

    return `<div class="csm-table-frame">
      <div class="csm-table-scroll" data-csm-scroll>
        <table class="${tableClass}">
          ${colGroup}
          <thead>${headerRow1}${headerRow2}</thead>
          <tbody>${bodyRows}</tbody>
        </table>
      </div>
    </div>`
  }

  const renderEmptyIllustration = (text) => `
    <div class="csm-empty-wrap">
      <div class="empty-state talent-matrix-empty-state" style="position:static;transform:none;min-height:0;">
        <div class="empty-illustration" aria-hidden="true">
          <div class="hill"></div>
          <div class="box"><span class="box-face front"></span><span class="box-face side"></span><span class="box-face top"></span></div>
          <div class="plane"></div>
          <span class="tree tree-left"></span><span class="tree tree-mid"></span><span class="tree tree-right"></span>
        </div>
        <p>${text}</p>
      </div>
    </div>`

  const rootHtml = () => {
    const activeTab = typeof state.context.getActiveTab === 'function' ? state.context.getActiveTab() : 'courseRequirement'
    const hasGoalData = typeof state.context.hasGoalMatrixData === 'function' ? state.context.hasGoalMatrixData() : true
    const hasCourseData = typeof state.context.hasCourseMatrixData === 'function' ? state.context.hasCourseMatrixData() : true

    if (activeTab !== 'courseRequirement') {
      const inner = hasGoalData && typeof state.context.goalMatrixHtml === 'function'
        ? `<div class="csm-goal-scroll">${state.context.goalMatrixHtml()}</div>`
        : renderEmptyIllustration('请添加培养目标和毕业要求<br>然后设置支撑体系')
      return `<div class="csm-shell" data-csm-region="root">${renderPreviewHeader('goalRequirement', hasCourseData)}${inner}</div>`
    }

    const courses = getOrderedCourses()
    const groups = getRequirements()
    if (!hasCourseData || !courses.length || !groups.length) {
      return `<div class="csm-shell" data-csm-region="root">${renderPreviewHeader('courseRequirement', false)}${renderEmptyIllustration('请添加课程和毕业要求<br>然后设置支撑体系')}</div>`
    }

    const filtered = getFilteredCourses()
    const header = state.isEdit ? renderEditHeader() : renderPreviewHeader('courseRequirement', true)
    const body = `<div class="csm-body${state.isBatchEditing ? ' is-batch-editing' : ''}">
      ${state.isEdit && state.isBatchEditing ? renderBatchBar() : ''}
      ${renderFilterBar(courses)}
      ${renderMatrixTable(filtered, groups)}
    </div>`
    return `<div class="csm-shell" data-csm-region="root">${header}${body}</div>`
  }

  const refresh = () => {
    if (typeof document === 'undefined') return
    const host = state.mountedHost
    if (!host || !host.isConnected) return
    const oldScroll = host.querySelector('[data-csm-scroll]')
    const scrollLeft = oldScroll ? oldScroll.scrollLeft : 0
    const scrollTop = oldScroll ? oldScroll.scrollTop : 0
    const oldGoalScroll = host.querySelector('.csm-goal-scroll')
    const goalScrollTop = oldGoalScroll ? oldGoalScroll.scrollTop : 0
    const activeInput = document.activeElement
    let restoreSearch = null
    if (activeInput && activeInput.matches && activeInput.matches('[data-csm-filter-input]')) {
      restoreSearch = { start: activeInput.selectionStart, end: activeInput.selectionEnd }
    }

    host.innerHTML = rootHtml()

    const nextScroll = host.querySelector('[data-csm-scroll]')
    if (nextScroll) {
      nextScroll.scrollLeft = scrollLeft
      nextScroll.scrollTop = scrollTop
    }
    const nextGoalScroll = host.querySelector('.csm-goal-scroll')
    if (nextGoalScroll) nextGoalScroll.scrollTop = goalScrollTop

    if (restoreSearch) {
      const nextSearch = host.querySelector('[data-csm-filter-input]')
      if (nextSearch) {
        nextSearch.focus({ preventScroll: true })
        try { nextSearch.setSelectionRange(restoreSearch.start, restoreSearch.end) } catch { /* ignore */ }
      }
    }
    if (state.isEdit && !state.isBatchEditing && state.activeCellKey) {
      const cellInput = host.querySelector(`[data-csm-cell-input="${CSS.escape ? CSS.escape(state.activeCellKey) : state.activeCellKey}"]`)
      if (cellInput) {
        cellInput.focus({ preventScroll: true })
        const val = cellInput.value
        const dot = val.indexOf('.')
        try {
          if (dot >= 0) cellInput.setSelectionRange(dot + 1, val.length)
          else cellInput.select()
        } catch { /* ignore */ }
        showQuickSelect(cellInput, state.activeCellKey)
      }
    } else {
      hideQuickSelect()
    }
  }

  /* ---------------- 浮层 ---------------- */
  const ensureOverlay = () => {
    if (overlay && overlay.isConnected) return overlay
    overlay = document.createElement('div')
    overlay.className = 'csm-overlay'
    overlay.innerHTML = '<div data-csm-layer="popover"></div><div data-csm-layer="quick"></div><div data-csm-layer="clear"></div><div data-csm-layer="modal"></div><div class="csm-toast" role="status" aria-live="polite" data-csm-layer="toast"></div>'
    document.body.appendChild(overlay)
    return overlay
  }

  const toast = (message) => {
    if (typeof document === 'undefined') return
    const el = ensureOverlay().querySelector('[data-csm-layer="toast"]')
    el.textContent = message
    el.classList.add('show')
    clearTimeout(toastTimer)
    toastTimer = setTimeout(() => el.classList.remove('show'), 2200)
  }

  const showReqPopover = (anchor) => {
    const title = anchor.getAttribute('data-csm-pop-title') || ''
    const body = anchor.getAttribute('data-csm-pop-body') || ''
    if (!title && !body) return
    const layer = ensureOverlay().querySelector('[data-csm-layer="popover"]')
    layer.innerHTML = `<div class="csm-req-popover"><div class="csm-req-popover-title">${esc(title)}</div><div class="csm-req-popover-body">${esc(body)}</div></div>`
    const pop = layer.firstElementChild
    const rect = anchor.getBoundingClientRect()
    const popW = pop.offsetWidth || 240
    const popH = pop.offsetHeight || 88
    let left = rect.left + rect.width / 2 - popW / 2
    left = Math.max(12, Math.min(window.innerWidth - popW - 12, left))
    let top = rect.top - popH - 8
    if (top < 12) top = rect.bottom + 8
    pop.style.left = `${left}px`
    pop.style.top = `${top}px`
  }

  const hideReqPopover = () => {
    if (!overlay) return
    overlay.querySelector('[data-csm-layer="popover"]').innerHTML = ''
  }

  const showQuickSelect = (anchor, key) => {
    activeQuickKey = key
    const currentWeight = getActiveWeights()[key]
    const layer = ensureOverlay().querySelector('[data-csm-layer="quick"]')
    layer.innerHTML = `<div class="csm-quick-popper" role="dialog" aria-label="快捷选择权重">
      <div class="csm-quick-grid">
        ${PRESET_WEIGHTS.map((w) => `<button type="button" class="csm-quick-preset ${isValidWeight(currentWeight) && Number(currentWeight) === w ? 'selected' : ''}" data-csm-action="quick-pick" data-weight="${w}">${w}</button>`).join('')}
      </div>
      <button type="button" class="csm-icon-btn" data-csm-action="quick-delete" title="删除当前权重" aria-label="删除当前权重">${ICONS.trash}</button>
    </div>`
    const pop = layer.firstElementChild
    const rect = anchor.getBoundingClientRect()
    const popW = pop.offsetWidth || 140
    const popH = pop.offsetHeight || 72
    let left = rect.left + rect.width / 2 - popW / 2
    left = Math.max(12, Math.min(window.innerWidth - popW - 12, left))
    let top = rect.bottom + 6
    if (top + popH > window.innerHeight - 12) top = Math.max(12, rect.top - popH - 6)
    pop.style.left = `${left}px`
    pop.style.top = `${top}px`
  }

  const hideQuickSelect = () => {
    activeQuickKey = ''
    if (!overlay) return
    overlay.querySelector('[data-csm-layer="quick"]').innerHTML = ''
  }

  const renderClearPopover = (anchor) => {
    const layer = ensureOverlay().querySelector('[data-csm-layer="clear"]')
    if (!state.clearPopoverOpen || !anchor) {
      layer.innerHTML = ''
      return
    }
    layer.innerHTML = `<div class="csm-clear-popover" role="alertdialog" aria-label="确认清空权重">
      <div class="csm-clear-popover-main">
        <span class="csm-clear-popover-icon" aria-hidden="true">⚠</span>
        <div>
          <div class="csm-clear-popover-title">确认要清空当前矩阵的权重吗？</div>
          <div class="csm-clear-popover-desc">此操作不可恢复，可能影响毕业要求达成度的计算结果。</div>
        </div>
      </div>
      <div class="csm-clear-popover-actions">
        <button type="button" class="csm-btn csm-btn--w64" data-csm-action="close-clear-popover">取消</button>
        <button type="button" class="csm-btn csm-btn--danger-soft csm-btn--w64" data-csm-action="confirm-clear-all">确定</button>
      </div>
    </div>`
    const pop = layer.firstElementChild
    const rect = anchor.getBoundingClientRect()
    let left = rect.right - pop.offsetWidth
    left = Math.max(12, Math.min(window.innerWidth - pop.offsetWidth - 12, left))
    let top = rect.bottom + 8
    if (top + pop.offsetHeight > window.innerHeight - 12) top = rect.top - pop.offsetHeight - 8
    pop.style.left = `${left}px`
    pop.style.top = `${top}px`
  }

  /* ---------------- 弹窗渲染 ---------------- */
  const clampThreshold = (key, raw, draft) => {
    const n = Number(raw)
    const fallback = DEFAULT_INTERVAL[key]
    const v = Number.isFinite(n) ? n : fallback
    const min = key === 'L' ? 0.01 : Number((draft.L + 0.01).toFixed(2))
    const max = key === 'L' ? Number((draft.M - 0.01).toFixed(2)) : 0.99
    return Math.round(Math.min(max, Math.max(min, v)) * 100) / 100
  }

  const renderModal = () => {
    const layer = ensureOverlay().querySelector('[data-csm-layer="modal"]')
    if (!state.modal) {
      layer.innerHTML = ''
      return
    }
    const m = state.modal
    if (m.kind === 'divide') {
      const d = m.draft
      const exampleLv = resolveLevel(0.65, d)
      const segs = [
        { key: 'L', label: '低支撑 L', start: 0, end: d.L, range: `0.00 - ${d.L.toFixed(2)} (不含)` },
        { key: 'M', label: '中支撑 M', start: d.L, end: d.M, range: `${d.L.toFixed(2)} - ${d.M.toFixed(2)} (不含)` },
        { key: 'H', label: '高支撑 H', start: d.M, end: 1, range: `${d.M.toFixed(2)} - 1.00` }
      ]
      layer.innerHTML = `<div class="csm-backdrop" data-csm-backdrop>
        <section class="csm-dialog" role="dialog" aria-modal="true" aria-labelledby="csm-divide-title">
          <header class="csm-dialog-header">
            <h3 id="csm-divide-title">支撑等级如何划分</h3>
            <button type="button" class="csm-dialog-close" data-csm-action="close-modal" aria-label="关闭">×</button>
          </header>
          <div class="csm-dialog-body">
            <div class="csm-divide-alert">
              每项指标的权重（0-1之间的数值）会按下方范围，自动对应为L/M/H三个等级。<br>
              等级仅用于「成果展示页」和「等级查看模式」中显示，不会改变您原本设置的权重。
            </div>
            <div class="csm-divide-editor">
              <div class="csm-divide-scale">
                <div class="csm-divide-values">
                  ${['L', 'M'].map((key) => `<div class="csm-divide-value">
                    <span class="csm-divide-point csm-divide-point--${key}"></span>
                    <div class="csm-value-control">
                      <button type="button" class="csm-step-btn" data-csm-action="divide-step" data-key="${key}" data-delta="-0.01" aria-label="${key}阈值减少" ${clampThreshold(key, d[key] - 0.01, d) === d[key] ? 'disabled' : ''}>−</button>
                      <input type="text" class="csm-value-input" data-csm-divide-input="${key}" inputmode="decimal" maxlength="4" value="${d[key].toFixed(2)}" aria-label="${key}阈值数值">
                      <button type="button" class="csm-step-btn" data-csm-action="divide-step" data-key="${key}" data-delta="0.01" aria-label="${key}阈值增加" ${clampThreshold(key, d[key] + 0.01, d) === d[key] ? 'disabled' : ''}>＋</button>
                    </div>
                  </div>`).join('')}
                </div>
                <div class="csm-divide-track" data-csm-divide-track>
                  ${segs.map((s) => `<div class="csm-divide-segment csm-divide-segment--${s.key}" style="left:${s.start * 100}%;width:${(s.end - s.start) * 100}%;"><strong>${s.label}</strong><span>${s.range}</span></div>`).join('')}
                  ${['L', 'M'].map((key) => `<button type="button" class="csm-drag-handle-knob ${dragHandleKey === key ? 'is-active' : ''}" data-csm-drag-knob="${key}" style="left:${d[key] * 100}%;" aria-label="${key}阈值拖动">${ICONS.gripH}</button>`).join('')}
                </div>
              </div>
            </div>
            <div class="csm-divide-example">
              <span>例：</span>
              <span>某项指标权重=0.65</span>
              <span class="csm-divide-example-arrow">→</span>
              <span>自动显示为</span>
              <span class="csm-divide-example-level csm-divide-example-level--${exampleLv}">${exampleLv}</span>
            </div>
          </div>
          <footer class="csm-dialog-footer">
            <span class="csm-dialog-tip">调整上方数值后，查看等级时会按新范围自动重新归类，<br>原权重数据保持不变</span>
            <div class="csm-dialog-actions">
              <button type="button" class="csm-btn csm-btn--w84" data-csm-action="close-modal">取消</button>
              <button type="button" class="csm-btn csm-btn--primary csm-btn--w84" data-csm-action="confirm-divide">确定</button>
            </div>
          </footer>
        </section>
      </div>`
      return
    }

    if (m.kind === 'rule') {
      const d = m.draft
      layer.innerHTML = `<div class="csm-backdrop" data-csm-backdrop>
        <section class="csm-dialog csm-dialog--rule" role="dialog" aria-modal="true" aria-labelledby="csm-rule-title">
          <header class="csm-dialog-header">
            <h3 id="csm-rule-title">支撑等级与达成度计算权重对应规则</h3>
            <button type="button" class="csm-dialog-close" data-csm-action="close-modal" aria-label="关闭">×</button>
          </header>
          <div class="csm-dialog-body">
            <div class="csm-divide-alert">
              您当前的培养方案仅设置了等级H、M、L。<br>
              为后续计算毕业要求达成值，系统将采用下方设定的固定基准权重参与达成度加权计算。
            </div>
            <div class="csm-rule-list">
              ${[['L', '低支撑 L'], ['M', '中支撑 M'], ['H', '高支撑 H']].map(([k, label]) => `<div class="csm-rule-row">
                <span class="csm-level-label csm-level-label--${k}">${label}</span>
                <span class="csm-weight-caption">对应权重</span>
                <div class="csm-weight-control">
                  <button type="button" class="csm-rule-step" data-csm-action="rule-step" data-key="${k}" data-delta="-0.05" ${d[k] <= 0 ? 'disabled' : ''}>−</button>
                  <input type="text" class="csm-rule-input csm-rule-input--${k}" data-csm-rule-input="${k}" inputmode="decimal" maxlength="4" value="${Number(d[k]).toFixed(2)}">
                  <button type="button" class="csm-rule-step" data-csm-action="rule-step" data-key="${k}" data-delta="0.05" ${d[k] >= 1 ? 'disabled' : ''}>＋</button>
                </div>
              </div>`).join('')}
            </div>
          </div>
          <footer class="csm-dialog-footer csm-dialog-footer--end">
            <button type="button" class="csm-btn csm-btn--w84" data-csm-action="close-modal">取消</button>
            <button type="button" class="csm-btn csm-btn--primary csm-btn--w84" data-csm-action="confirm-rule">确定</button>
          </footer>
        </section>
      </div>`
      return
    }

    if (m.kind === 'import-excel') {
      const tplName = `${state.context.majorName || '智能建造工程专业'}_课程与毕业要求支撑矩阵模板.xlsx`
      layer.innerHTML = `<div class="csm-backdrop" data-csm-backdrop>
        <section class="csm-dialog csm-dialog--import" role="dialog" aria-modal="true" aria-labelledby="csm-import-title">
          <header class="csm-dialog-header">
            <h3 id="csm-import-title">模板导入</h3>
            <button type="button" class="csm-dialog-close" data-csm-action="close-modal" aria-label="关闭">×</button>
          </header>
          <div class="csm-dialog-body">
            <input type="file" accept=".xlsx,.xls" hidden data-csm-excel-input>
            ${pendingImportFile ? `<div class="csm-selected-file">
              <span class="csm-file-badge">XLS</span>
              <strong>${esc(pendingImportFile.name)}</strong>
              <button type="button" class="csm-clear-link" data-csm-action="clear-excel-file">删除</button>
            </div>` : `<div class="csm-dropzone" data-csm-excel-drop role="button" tabindex="0">
              <span class="csm-dropzone-icon" aria-hidden="true">⇧</span>
              <span class="csm-dropzone-title">点击或拖拽上传文件</span>
              <span class="csm-dropzone-tip">支持 .xlsx、.xls 格式，单元格可填 0-1 权重或 H / M / L</span>
            </div>`}
            <div class="csm-template-box">
              <div class="csm-template-meta">
                <span class="csm-file-badge" style="width:28px;height:28px;font-size:9px;">XLS</span>
                <span class="csm-template-name" title="${esc(tplName)}">${esc(tplName)}</span>
              </div>
              <button type="button" class="csm-clear-link" data-csm-action="download-template">↓ 下载</button>
            </div>
          </div>
          <footer class="csm-dialog-footer csm-dialog-footer--end">
            <button type="button" class="csm-btn csm-btn--w84" data-csm-action="close-modal">取消</button>
            <button type="button" class="csm-btn csm-btn--primary csm-btn--w84" data-csm-action="confirm-excel-import" ${pendingImportFile ? '' : 'disabled'}>确认</button>
          </footer>
        </section>
      </div>`
    }
  }

  /* ---------------- Excel 模板生成与解析 ---------------- */
  const downloadTemplate = () => {
    const XLSX = global.XLSX
    if (!XLSX) {
      toast('当前环境未加载表格导出组件')
      return
    }
    const courses = getOrderedCourses()
    const subCodes = getAllSubCodes()
    const weights = getActiveWeights()
    const header = ['课程代码', '课程名称', '课程类型', '开课学期', ...subCodes]
    const rows = courses.map((c) => [
      c.code,
      c.name,
      c.type,
      c.term,
      ...subCodes.map((sc) => {
        const w = weights[cellKey(c.code, sc)]
        return isValidWeight(w) ? Number(w) : ''
      })
    ])
    const ws = XLSX.utils.aoa_to_sheet([header, ...rows])
    const wb = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(wb, ws, '课程与毕业要求支撑矩阵')
    const fileName = `${state.context.majorName || '智能建造工程专业'}_课程与毕业要求支撑矩阵模板.xlsx`
    XLSX.writeFile(wb, fileName)
    toast(`已下载模板：${fileName}`)
  }

  const importExcelFile = async (file) => {
    const XLSX = global.XLSX
    if (!XLSX || !file) {
      toast('当前环境无法解析表格文件')
      return
    }
    try {
      const buf = await file.arrayBuffer()
      const wb = XLSX.read(buf, { type: 'array' })
      const sheet = wb.Sheets[wb.SheetNames[0]]
      const rows = XLSX.utils.sheet_to_json(sheet, { header: 1, defval: '' })
      if (!rows.length) {
        toast('表格内容为空')
        return
      }
      const header = rows[0].map((v) => String(v || '').trim())
      const subSet = new Set(getAllSubCodes())
      const subCols = []
      header.forEach((h, idx) => {
        if (subSet.has(h)) subCols.push({ idx, code: h })
      })
      if (!subCols.length) {
        toast('未识别到有效的毕业要求分解指标点列（如 R1.1）')
        return
      }
      const codeCol = header.findIndex((h) => /课程代码|代码/.test(h))
      const nameCol = header.findIndex((h) => /课程名称|课程/.test(h))
      const courses = getOrderedCourses()
      const byCode = new Map(courses.map((c) => [c.code, c]))
      const byName = new Map(courses.map((c) => [c.name, c]))
      const rule = ensureScopeStore().ruleWeights || DEFAULT_RULE_WEIGHTS
      if (!state.draftWeights) state.draftWeights = clone(ensureScopeStore().weights)
      let imported = 0
      rows.slice(1).forEach((row) => {
        const cCode = codeCol >= 0 ? String(row[codeCol] || '').trim() : ''
        const cName = nameCol >= 0 ? String(row[nameCol] || '').trim() : ''
        const course = byCode.get(cCode) || byName.get(cName)
        if (!course) return
        subCols.forEach(({ idx, code: subCode }) => {
          const raw = String(row[idx] ?? '').trim()
          if (!raw) return
          const upper = raw.toUpperCase()
          let weight
          if (upper === 'H' || upper === 'M' || upper === 'L') {
            weight = rule[upper]
          } else {
            const num = Number(raw)
            if (Number.isFinite(num) && num >= 0 && num <= 1) weight = Number(num.toFixed(2))
          }
          if (weight !== undefined) {
            state.draftWeights[cellKey(course.code, subCode)] = weight
            imported += 1
          }
        })
      })
      pendingImportFile = null
      state.modal = null
      renderModal()
      refresh()
      toast(`已从表格导入 ${imported} 条支撑权重，请点击右上角「保存」生效`)
    } catch {
      toast('表格解析失败，请检查文件格式')
    }
  }

  /* ---------------- 动作 ---------------- */
  const emitWeightsChanged = () => {
    if (typeof window !== 'undefined' && typeof CustomEvent !== 'undefined') {
      window.dispatchEvent(new CustomEvent('course-support-matrix-changed', {
        detail: { hasWeights: hasConfiguredWeights(), scope: currentScopeKey() }
      }))
    }
  }

  const enterEdit = () => {
    const store = ensureScopeStore()
    if (store.levelOnly && !hasConfiguredWeights()) {
      state.modal = { kind: 'rule', draft: { ...store.ruleWeights }, nextAction: 'edit' }
      renderModal()
      return
    }
    state.isEdit = true
    state.isBatchEditing = false
    state.selectedCells = new Set()
    state.activeCellKey = ''
    state.draftWeights = clone(store.weights)
    state.draftOrder = getOrderedCourses().map((c) => c.code)
    state.clearPopoverOpen = false
    renderClearPopover(null)
    refresh()
  }

  const commitCellWeight = (key, rawText) => {
    if (!state.draftWeights || suppressBlurCommitKey === key) {
      if (suppressBlurCommitKey === key) suppressBlurCommitKey = ''
      return
    }
    if (!rawText || rawText === '0.' || rawText === '.') {
      delete state.draftWeights[key]
      return
    }
    const val = normalizeWeight(rawText)
    if (val === undefined) {
      delete state.draftWeights[key]
    } else {
      state.draftWeights[key] = val
    }
  }

  const handleAction = (action, el) => {
    switch (action) {
      case 'switch-tab': {
        const nextTab = el.getAttribute('data-tab') || 'courseRequirement'
        if (state.isEdit) {
          state.isEdit = false
          state.isBatchEditing = false
          state.activeCellKey = ''
          state.selectedCells = new Set()
          state.draftWeights = null
          state.draftOrder = null
          state.clearPopoverOpen = false
          hideQuickSelect()
          renderClearPopover(null)
        }
        if (typeof state.context.onTabChange === 'function') state.context.onTabChange(nextTab)
        refresh()
        break
      }
      case 'set-display-mode': {
        const mode = el.getAttribute('data-mode') === '权重' ? '权重' : 'L/M/H'
        const store = ensureScopeStore()
        if (mode === '权重' && store.levelOnly && !hasConfiguredWeights()) {
          state.modal = { kind: 'rule', draft: { ...store.ruleWeights }, nextAction: 'weight' }
          renderModal()
          return
        }
        state.displayMode = mode
        persistStores()
        refresh()
        break
      }
      case 'open-divide': {
        const interval = getActiveInterval()
        state.modal = { kind: 'divide', draft: { L: interval.L, M: interval.M } }
        renderModal()
        break
      }
      case 'divide-step': {
        if (!state.modal || state.modal.kind !== 'divide') return
        const key = el.getAttribute('data-key')
        const delta = Number(el.getAttribute('data-delta') || 0)
        state.modal.draft[key] = clampThreshold(key, state.modal.draft[key] + delta, state.modal.draft)
        renderModal()
        break
      }
      case 'confirm-divide': {
        if (!state.modal || state.modal.kind !== 'divide') return
        const store = ensureScopeStore()
        store.interval = { L: state.modal.draft.L, M: state.modal.draft.M }
        state.modal = null
        renderModal()
        persistStores()
        refresh()
        toast(`已更新等级划分：L < ${store.interval.L.toFixed(2)}，M < ${store.interval.M.toFixed(2)}，H ≥ ${store.interval.M.toFixed(2)}`)
        break
      }
      case 'rule-step': {
        if (!state.modal || state.modal.kind !== 'rule') return
        const key = el.getAttribute('data-key')
        const delta = Number(el.getAttribute('data-delta') || 0)
        const next = Math.round(Math.min(1, Math.max(0, state.modal.draft[key] + delta)) * 100) / 100
        state.modal.draft[key] = next
        renderModal()
        break
      }
      case 'confirm-rule': {
        if (!state.modal || state.modal.kind !== 'rule') return
        const store = ensureScopeStore()
        store.ruleWeights = { ...state.modal.draft }
        store.levelOnly = false
        const nextAct = state.modal.nextAction
        state.modal = null
        renderModal()
        persistStores()
        if (nextAct === 'edit') enterEdit()
        else if (nextAct === 'weight') {
          state.displayMode = '权重'
          refresh()
        }
        toast('已保存支撑等级对应权重规则')
        break
      }
      case 'open-attainment': {
        if (!hasConfiguredWeights()) return
        if (typeof state.context.onOpenAttainment === 'function') state.context.onOpenAttainment()
        break
      }
      case 'smart-import': {
        if (typeof state.context.onSmartImport === 'function') state.context.onSmartImport()
        break
      }
      case 'enter-edit':
        enterEdit()
        break
      case 'cancel-edit':
        state.isEdit = false
        state.isBatchEditing = false
        state.selectedCells = new Set()
        state.activeCellKey = ''
        state.draftWeights = null
        state.draftOrder = null
        state.clearPopoverOpen = false
        hideQuickSelect()
        renderClearPopover(null)
        refresh()
        break
      case 'save-edit': {
        const store = ensureScopeStore()
        store.weights = clone(state.draftWeights || {})
        store.order = Array.isArray(state.draftOrder) ? state.draftOrder.slice() : store.order
        state.isEdit = false
        state.isBatchEditing = false
        state.selectedCells = new Set()
        state.activeCellKey = ''
        state.draftWeights = null
        state.draftOrder = null
        state.clearPopoverOpen = false
        hideQuickSelect()
        renderClearPopover(null)
        persistStores()
        emitWeightsChanged()
        refresh()
        toast('保存成功')
        break
      }
      case 'enter-batch':
        state.isBatchEditing = true
        state.selectedCells = new Set()
        state.batchPreset = null
        state.batchCustomWeight = ''
        state.activeCellKey = ''
        hideQuickSelect()
        refresh()
        break
      case 'exit-batch':
        state.isBatchEditing = false
        state.selectedCells = new Set()
        state.batchPreset = null
        state.batchCustomWeight = ''
        refresh()
        break
      case 'clear-selection':
        state.selectedCells = new Set()
        refresh()
        break
      case 'batch-preset': {
        state.batchPreset = Number(el.getAttribute('data-weight'))
        state.batchCustomWeight = ''
        refresh()
        break
      }
      case 'batch-apply': {
        const val = getEffectiveBatchWeight()
        if (val === null || !state.draftWeights) return
        const count = state.selectedCells.size
        state.selectedCells.forEach((key) => { state.draftWeights[key] = val })
        state.selectedCells = new Set()
        refresh()
        toast(`已将 ${count} 个单元格权重设为 ${val}`)
        break
      }
      case 'batch-delete': {
        if (!state.draftWeights) return
        const count = state.selectedCells.size
        state.selectedCells.forEach((key) => { delete state.draftWeights[key] })
        state.selectedCells = new Set()
        refresh()
        toast(`已清空 ${count} 个单元格权重`)
        break
      }
      case 'toggle-clear-popover':
        state.clearPopoverOpen = !state.clearPopoverOpen
        renderClearPopover(el)
        break
      case 'close-clear-popover':
        state.clearPopoverOpen = false
        renderClearPopover(null)
        break
      case 'confirm-clear-all':
        state.draftWeights = {}
        state.selectedCells = new Set()
        state.activeCellKey = ''
        state.clearPopoverOpen = false
        hideQuickSelect()
        renderClearPopover(null)
        refresh()
        toast('已清空当前编辑权重，点击「保存」生效')
        break
      case 'open-import-excel':
        pendingImportFile = null
        state.modal = { kind: 'import-excel' }
        renderModal()
        break
      case 'clear-excel-file':
        pendingImportFile = null
        renderModal()
        break
      case 'download-template':
        downloadTemplate()
        break
      case 'confirm-excel-import':
        if (pendingImportFile) importExcelFile(pendingImportFile)
        break
      case 'quick-pick': {
        if (!activeQuickKey || !state.draftWeights) return
        const w = Number(el.getAttribute('data-weight'))
        state.draftWeights[activeQuickKey] = w
        suppressBlurCommitKey = activeQuickKey
        state.activeCellKey = ''
        hideQuickSelect()
        refresh()
        break
      }
      case 'quick-delete': {
        if (!activeQuickKey || !state.draftWeights) return
        delete state.draftWeights[activeQuickKey]
        suppressBlurCommitKey = activeQuickKey
        state.activeCellKey = ''
        hideQuickSelect()
        refresh()
        break
      }
      case 'clear-keyword':
        state.filter.keyword = ''
        refresh()
        break
      case 'clear-filters':
        state.filter = { keyword: '', type: '', term: '', supportLevel: 'all' }
        refresh()
        break
      case 'close-modal':
        state.modal = null
        pendingImportFile = null
        renderModal()
        break
      default:
        break
    }
  }

  /* ---------------- 全局事件委托 ---------------- */
  let installed = false
  const install = () => {
    if (installed || typeof document === 'undefined') return
    installed = true

    document.addEventListener('click', (event) => {
      const target = event.target instanceof Element ? event.target : null
      if (!target) return

      const backdrop = target.closest('[data-csm-backdrop]')
      if (backdrop && target === backdrop) {
        state.modal = null
        pendingImportFile = null
        renderModal()
        return
      }

      const actionEl = target.closest('[data-csm-action]')
      if (actionEl) {
        event.preventDefault()
        handleAction(actionEl.getAttribute('data-csm-action'), actionEl)
        return
      }

      const dropEl = target.closest('[data-csm-excel-drop]')
      if (dropEl) {
        const fileInput = document.querySelector('[data-csm-excel-input]')
        if (fileInput) fileInput.click()
        return
      }

      // 关闭一键清空确认气泡
      if (state.clearPopoverOpen && !target.closest('.csm-clear-popover')) {
        state.clearPopoverOpen = false
        renderClearPopover(null)
      }

      // 点击矩阵单元格
      const cellEl = target.closest('[data-csm-cell]')
      if (cellEl && state.isEdit) {
        const key = cellEl.getAttribute('data-csm-cell')
        if (state.isBatchEditing) {
          if (state.selectedCells.has(key)) state.selectedCells.delete(key)
          else state.selectedCells.add(key)
          refresh()
        } else if (state.activeCellKey !== key) {
          state.activeCellKey = key
          refresh()
        }
      } else if (state.activeCellKey && !target.closest('.csm-quick-popper') && !target.closest('[data-csm-cell-input]')) {
        const curInput = document.querySelector('[data-csm-cell-input]')
        if (curInput) commitCellWeight(state.activeCellKey, curInput.value)
        state.activeCellKey = ''
        hideQuickSelect()
        refresh()
      }
    })

    document.addEventListener('input', (event) => {
      const target = event.target instanceof HTMLInputElement ? event.target : null
      if (!target) return
      if (target.matches('[data-csm-filter-input]')) {
        state.filter.keyword = target.value
        refresh()
        return
      }
      if (target.matches('[data-csm-batch-input]')) {
        const cleaned = sanitizeWeightText(target.value)
        if (cleaned !== target.value) target.value = cleaned
        state.batchCustomWeight = cleaned
        state.batchPreset = null
        const applyBtn = document.querySelector('[data-csm-action="batch-apply"]')
        if (applyBtn) applyBtn.disabled = getEffectiveBatchWeight() === null
        return
      }
      if (target.matches('[data-csm-cell-input]')) {
        const cleaned = sanitizeWeightText(target.value)
        if (cleaned !== target.value) target.value = cleaned
        return
      }
      if (target.matches('[data-csm-divide-input]') && state.modal?.kind === 'divide') {
        const key = target.getAttribute('data-csm-divide-input')
        const cleaned = sanitizeWeightText(target.value)
        if (cleaned !== target.value) target.value = cleaned
        if (cleaned && cleaned !== '.' && Number.isFinite(Number(cleaned))) {
          state.modal.draft[key] = clampThreshold(key, Number(cleaned), state.modal.draft)
        }
        return
      }
      if (target.matches('[data-csm-rule-input]') && state.modal?.kind === 'rule') {
        const key = target.getAttribute('data-csm-rule-input')
        const cleaned = sanitizeWeightText(target.value)
        if (cleaned !== target.value) target.value = cleaned
        if (cleaned && cleaned !== '.' && Number.isFinite(Number(cleaned))) {
          state.modal.draft[key] = Math.min(1, Math.max(0, Number(cleaned)))
        }
      }
    })

    document.addEventListener('change', (event) => {
      const target = event.target
      if (target instanceof HTMLSelectElement && target.matches('[data-csm-filter-select]')) {
        const key = target.getAttribute('data-csm-filter-select')
        state.filter[key] = target.value
        refresh()
        return
      }
      if (target instanceof HTMLInputElement && target.matches('[data-csm-excel-input]')) {
        const file = target.files?.[0]
        if (file) {
          pendingImportFile = file
          renderModal()
        }
      }
    })

    document.addEventListener('focusin', (event) => {
      const target = event.target instanceof HTMLInputElement ? event.target : null
      if (!target) return
      if (target.matches('[data-csm-cell-input]') && target.value === '') {
        target.value = '0.'
        try { target.setSelectionRange(2, 2) } catch { /* ignore */ }
      }
      if (target.matches('[data-csm-batch-input]') && target.value === '') {
        target.value = '0.'
        state.batchCustomWeight = '0.'
        state.batchPreset = null
        try { target.setSelectionRange(2, 2) } catch { /* ignore */ }
      }
    })

    document.addEventListener('focusout', (event) => {
      const target = event.target instanceof HTMLInputElement ? event.target : null
      if (!target) return
      if (target.matches('[data-csm-cell-input]')) {
        const key = target.getAttribute('data-csm-cell-input')
        commitCellWeight(key, target.value)
        setTimeout(() => {
          if (state.activeCellKey === key) {
            state.activeCellKey = ''
            hideQuickSelect()
            refresh()
          }
        }, 120)
      }
      if (target.matches('[data-csm-divide-input]') && state.modal?.kind === 'divide') {
        const key = target.getAttribute('data-csm-divide-input')
        state.modal.draft[key] = clampThreshold(key, target.value, state.modal.draft)
        renderModal()
      }
      if (target.matches('[data-csm-rule-input]') && state.modal?.kind === 'rule') {
        const key = target.getAttribute('data-csm-rule-input')
        const n = Number(target.value)
        state.modal.draft[key] = Number.isFinite(n) ? Number(Math.min(1, Math.max(0, n)).toFixed(2)) : 0
        renderModal()
      }
    })

    document.addEventListener('keydown', (event) => {
      const target = event.target instanceof Element ? event.target : null
      if (event.key === 'Enter' && target && target.matches('[data-csm-cell-input]')) {
        event.preventDefault()
        const key = target.getAttribute('data-csm-cell-input')
        commitCellWeight(key, target.value)
        state.activeCellKey = ''
        hideQuickSelect()
        refresh()
        return
      }
      if (event.key === 'Escape') {
        if (state.modal) {
          state.modal = null
          pendingImportFile = null
          renderModal()
        } else if (state.clearPopoverOpen) {
          state.clearPopoverOpen = false
          renderClearPopover(null)
        } else if (state.activeCellKey) {
          state.activeCellKey = ''
          hideQuickSelect()
          refresh()
        }
      }
    })

    // 悬停表头说明气泡
    document.addEventListener('mouseover', (event) => {
      const target = event.target instanceof Element ? event.target : null
      const label = target?.closest('[data-csm-pop-title]')
      if (label) showReqPopover(label)
    })
    document.addEventListener('mouseout', (event) => {
      const target = event.target instanceof Element ? event.target : null
      if (target?.closest('[data-csm-pop-title]')) hideReqPopover()
    })

    // 阈值滑轨拖拽
    const updateDivideDrag = (clientX) => {
      if (!dragHandleKey || state.modal?.kind !== 'divide') return
      const track = document.querySelector('[data-csm-divide-track]')
      if (!track) return
      const rect = track.getBoundingClientRect()
      const ratio = (clientX - rect.left) / rect.width
      state.modal.draft[dragHandleKey] = clampThreshold(dragHandleKey, ratio, state.modal.draft)
      renderModal()
    }
    document.addEventListener('mousedown', (event) => {
      const target = event.target instanceof Element ? event.target : null
      const knob = target?.closest('[data-csm-drag-knob]')
      if (!knob) return
      event.preventDefault()
      dragHandleKey = knob.getAttribute('data-csm-drag-knob')
      updateDivideDrag(event.clientX)
    })
    document.addEventListener('mousemove', (event) => {
      if (!dragHandleKey) return
      event.preventDefault()
      updateDivideDrag(event.clientX)
    })
    document.addEventListener('mouseup', () => {
      if (!dragHandleKey) return
      dragHandleKey = ''
      if (state.modal?.kind === 'divide') renderModal()
    })
    document.addEventListener('touchstart', (event) => {
      const target = event.target instanceof Element ? event.target : null
      const knob = target?.closest('[data-csm-drag-knob]')
      if (!knob) return
      dragHandleKey = knob.getAttribute('data-csm-drag-knob')
      if (event.touches[0]) updateDivideDrag(event.touches[0].clientX)
    }, { passive: true })
    document.addEventListener('touchmove', (event) => {
      if (!dragHandleKey || !event.touches[0]) return
      event.preventDefault()
      updateDivideDrag(event.touches[0].clientX)
    }, { passive: false })
    document.addEventListener('touchend', () => {
      if (!dragHandleKey) return
      dragHandleKey = ''
      if (state.modal?.kind === 'divide') renderModal()
    })

    // 编辑态课程行拖拽排序
    document.addEventListener('dragstart', (event) => {
      const target = event.target instanceof Element ? event.target : null
      const row = target?.closest('tr[data-csm-row]')
      if (!row || !state.isEdit) return
      state.dragRowCode = row.getAttribute('data-csm-row') || ''
      if (event.dataTransfer) {
        event.dataTransfer.effectAllowed = 'move'
        event.dataTransfer.setData('text/plain', state.dragRowCode)
      }
      row.classList.add('is-dragging')
    })
    document.addEventListener('dragover', (event) => {
      const target = event.target instanceof Element ? event.target : null
      if (target?.closest('[data-csm-excel-drop]')) {
        event.preventDefault()
        target.closest('[data-csm-excel-drop]').classList.add('is-dragover')
        return
      }
      if (!state.dragRowCode) return
      const row = target?.closest('tr[data-csm-row]')
      if (!row) return
      event.preventDefault()
      const code = row.getAttribute('data-csm-row') || ''
      if (code === state.dragRowCode) return
      const rect = row.getBoundingClientRect()
      const pos = event.clientY < rect.top + rect.height / 2 ? 'top' : 'bottom'
      document.querySelectorAll('.is-drag-over-top, .is-drag-over-bottom').forEach((el) => {
        el.classList.remove('is-drag-over-top', 'is-drag-over-bottom')
      })
      state.dragOverCode = code
      state.dragOverPos = pos
      row.classList.add(pos === 'top' ? 'is-drag-over-top' : 'is-drag-over-bottom')
    })
    document.addEventListener('drop', (event) => {
      const target = event.target instanceof Element ? event.target : null
      const excelDrop = target?.closest('[data-csm-excel-drop]')
      if (excelDrop) {
        event.preventDefault()
        excelDrop.classList.remove('is-dragover')
        const file = event.dataTransfer?.files?.[0]
        if (file) {
          pendingImportFile = file
          renderModal()
        }
        return
      }
      if (!state.dragRowCode || !state.dragOverCode) return
      event.preventDefault()
      const order = getOrderedCourses().map((c) => c.code)
      const fromIdx = order.indexOf(state.dragRowCode)
      const toIdx = order.indexOf(state.dragOverCode)
      if (fromIdx >= 0 && toIdx >= 0 && fromIdx !== toIdx) {
        const [moved] = order.splice(fromIdx, 1)
        const insertIdx = state.dragOverPos === 'top'
          ? (fromIdx < toIdx ? toIdx - 1 : toIdx)
          : (fromIdx < toIdx ? toIdx : toIdx + 1)
        order.splice(Math.max(0, Math.min(order.length, insertIdx)), 0, moved)
        state.draftOrder = order
      }
      state.dragRowCode = ''
      state.dragOverCode = ''
      state.dragOverPos = ''
      refresh()
    })
    document.addEventListener('dragend', () => {
      state.dragRowCode = ''
      state.dragOverCode = ''
      state.dragOverPos = ''
      document.querySelectorAll('.is-dragging, .is-drag-over-top, .is-drag-over-bottom, .is-dragover').forEach((el) => {
        el.classList.remove('is-dragging', 'is-drag-over-top', 'is-drag-over-bottom', 'is-dragover')
      })
    })

    // 滚动时隐藏快捷浮动气泡，防止位置漂移
    document.addEventListener('scroll', (event) => {
      const target = event.target
      if (target instanceof Element && target.matches('[data-csm-scroll]')) {
        hideReqPopover()
        if (state.activeCellKey) hideQuickSelect()
      }
    }, true)

    // 弹窗打开时阻止滚轮/触控板滚动穿透到页面
    document.addEventListener('wheel', (event) => {
      if (!state.modal) return
      const target = event.target instanceof Element ? event.target : null
      if (!target || !target.closest('.csm-dialog-body')) event.preventDefault()
    }, { passive: false })

    // 联动版本/班型切换
    if (typeof window !== 'undefined') {
      window.addEventListener('talent-plan-levels-changed', () => {
        if (state.isEdit) {
          state.isEdit = false
          state.isBatchEditing = false
          state.activeCellKey = ''
          state.selectedCells = new Set()
          state.draftWeights = null
          state.draftOrder = null
          hideQuickSelect()
        }
        emitWeightsChanged()
        refresh()
      })
    }
  }

  readStoreFromStorage()
  install()

  const mount = (host, context = {}) => {
    state.mountedHost = host
    setContext(context)
    refresh()
  }

  const setContext = (context = {}) => {
    state.context = { ...state.context, ...context }
  }

  const getPreviewSample = (courses, requirements, limit = 8) => {
    const reqs = (requirements || []).map((item, idx) => ({
      code: item.code || `R${idx + 1}`,
      subCount: Array.isArray(item.children) && item.children.length ? item.children.length : 1,
      subs: Array.isArray(item.children) && item.children.length
        ? item.children.map((_, sIdx) => `${item.code || `R${idx + 1}`}.${sIdx + 1}`)
        : [item.code || `R${idx + 1}`]
    }))
    const pickedCodes = ['B261301', 'B261305', 'B261306', 'B261311', 'B261312', 'B261313', 'B261315', 'B261317', 'B261338', 'B260032']
    const byCode = new Map((courses || []).map((c) => [String(Array.isArray(c) ? c[0] : c.code), c]))
    const picked = pickedCodes.map((code) => byCode.get(code)).filter(Boolean).slice(0, limit)
    const rows = (picked.length ? picked : (courses || []).slice(0, limit)).map((c) => {
      const code = String(Array.isArray(c) ? c[0] : c.code)
      const name = String(Array.isArray(c) ? c[1] : c.name)
      const rule = COURSE_SUPPORT_RULES[code] || {}
      const cells = reqs.map((r) => {
        const ws = r.subs.map((sc) => rule[sc]).filter((v) => isValidWeight(v))
        if (!ws.length) return { code: r.code, level: '', maxWeight: null }
        const maxW = Math.max(...ws)
        return { code: r.code, level: resolveLevel(maxW, DEFAULT_INTERVAL), maxWeight: maxW }
      })
      return { code, name, cells }
    })
    return { reqs, rows }
  }

  global.CourseSupportMatrix = {
    mount,
    setContext,
    refresh,
    hasConfiguredWeights,
    resolveLevel,
    formatWeight,
    isValidWeight,
    sanitizeWeightText,
    getPreviewSample,
    getDefaultRules: () => clone(COURSE_SUPPORT_RULES),
    getState: () => state,
    getFilteredCourses,
    getOrderedCourses,
    enterEdit,
    DEFAULT_INTERVAL,
    DEFAULT_RULE_WEIGHTS,
    PRESET_WEIGHTS
  }
})(typeof window !== 'undefined' ? window : globalThis)
