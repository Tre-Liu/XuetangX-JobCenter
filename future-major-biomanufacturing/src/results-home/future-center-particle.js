/* Particle Light-Grains 3D Portal for 未来学习中心4 (variant="particle").
   Fuses the WebGL2 GPU light-grains engine (Transform Feedback pointer wake, volumetric spotlight beams,
   HDR tone mapping, Beer-Lambert light-mode ink rendering, 12 morphing 3D sculptures), 360-dot Panorama Hub,
   and live interactive interior centres inside a strict viewport-locked container.
   Shared by Vue (App.vue) and static index.html. */
;(function (root) {
  if (root.FutureLearningCenterParticle) return

  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v)
  const lerp = (a, b, t) => a + (b - a) * t
  const ss = (a, b, v) => {
    const k = clamp((v - a) / (b - a))
    return k * k * (3 - 2 * k)
  }
  const E = {
    io: t => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
    o3: t => 1 - Math.pow(1 - t, 3),
    o2: t => 1 - (1 - t) * (1 - t),
    lin: t => t,
  }
  const TAU = Math.PI * 2
  const pad = n => String(n).padStart(2, '0')
  const esc = (v = '') =>
    String(v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]))

  const getSavedText = (key, fallback = '') =>
    root.ResultsPageEditor?.getText ? root.ResultsPageEditor.getText(key, fallback) : fallback

  const inlineAttrs = (key, fallback = '', options = {}) =>
    root.ResultsPageEditor?.editableAttrs ? root.ResultsPageEditor.editableAttrs(key, fallback, options) : ''

  function hexRgb(h) {
    let s = String(h || '#8E9BFF').replace('#', '')
    if (s.length === 3) s = s.split('').map(x => x + x).join('')
    const n = parseInt(s, 16)
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
  }
  const mixc = (a, b, t) => [(a[0] + (b[0] - a[0]) * t) | 0, (a[1] + (b[1] - a[1]) * t) | 0, (a[2] + (b[2] - a[2]) * t) | 0]
  const fmtN = v => String(Math.round(v)).replace(/\B(?=(\d{3})+(?!\d))/g, ',')
  const sunf = (n, M, rr) => {
    const rad = Math.sqrt((n + 0.5) / Math.max(1, M)) * rr
    const a = n * 2.39996
    return [Math.cos(a) * rad, Math.sin(a) * rad]
  }
  function allot(N, vals) {
    const s = vals.reduce((a, b) => a + b, 0) || 1
    const raw = vals.map(v => (v / s) * N)
    const c = raw.map(Math.floor)
    let left = N - c.reduce((a, b) => a + b, 0)
    raw
      .map((v, i) => [v - c[i], i])
      .sort((a, b) => b[0] - a[0])
      .forEach(([, i]) => {
        if (left > 0) {
          c[i]++
          left--
        }
      })
    return c
  }
  function runs(N, cnt) {
    const gi = new Uint16Array(N)
    const ii = new Uint16Array(N)
    let k = 0
    cnt.forEach((c, g) => {
      for (let j = 0; j < c && k < N; j++, k++) {
        gi[k] = g
        ii[k] = j
      }
    })
    return { cnt, gi, ii }
  }
  function emph(s) {
    if (/<em>/.test(s)) return s
    const i = s.lastIndexOf('，')
    if (i < 0) return s
    const end = /。$/.test(s)
    return s.slice(0, i + 1) + '<em>' + s.slice(i + 1).replace(/。$/, '') + '</em>' + (end ? '。' : '')
  }

  /* Dark: Deep Midnight Obsidian & Periwinkle; Light: Porcelain Ivory & Royal Cobalt */
  const PALETTES = {
    dark: {
      accent: '#8E9BFF',
      window: '#3446D4',
      people: '#DCE4F5',
      groups: { build: '#5B8CFF', learn: '#3FD6C4', industry: '#5FC6FF', decide: '#C48DFF' },
    },
    light: {
      accent: '#2B47C8',
      window: '#2B47C8',
      people: '#334E68',
      groups: { build: '#2B47C8', learn: '#0E8A86', industry: '#C96A1B', decide: '#6D46C1' },
    },
  }

  const GN = { build: '专业建设', learn: '教与学', industry: '产教融合', decide: '数据决策' }

  const THEMES = {
    hub: { shape: 'core', name: '星核', line: '万线汇聚，一处看全' },
    talent: { shape: 'helix', name: '双螺旋', line: '成长有序，螺旋上升' },
    problem: { shape: 'network', name: '神经网络', line: '从真问题出发，连起每个知识点' },
    resource: { shape: 'cube', name: '数据立方', line: '资源成体系，随取随用' },
    learning: { shape: 'mobius', name: '莫比乌斯环', line: '一条路，持续向前' },
    industry: { shape: 'links', name: '双环相扣', line: '学校与产业，环环相扣' },
    quality: { shape: 'crystal', name: '晶体', line: '素养如晶，内外通透' },
    open: { shape: 'galaxy', name: '星系', line: '向外延展，彼此相连' },
    data: { shape: 'terrain', name: '数据地形', line: '起伏之间，看清趋势' },
  }

  const IC = {
    arrow: '<svg viewBox="0 0 16 16"><path d="M3 8h10M9 4l4 4-4 4" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    book: '<svg viewBox="0 0 18 18"><path d="M3 3.5h4.5a2 2 0 012 2V15a1.6 1.6 0 00-1.6-1.6H3zM15 3.5h-4.5a2 2 0 00-1.5.7M15 3.5v9.9h-4.9A1.6 1.6 0 009.5 15" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linejoin="round"/></svg>',
    cube: '<svg viewBox="0 0 18 18"><path d="M9 2l6 3.4v7.2L9 16l-6-3.4V5.4zM3 5.4l6 3.4 6-3.4M9 8.8V16" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linejoin="round"/></svg>',
    play2: '<svg viewBox="0 0 18 18"><rect x="2.5" y="3.5" width="13" height="11" rx="2.5" fill="none" stroke="currentColor" stroke-width="1.3"/><path d="M7.5 6.8v4.4L11 9z" fill="currentColor"/></svg>',
    chat: '<svg viewBox="0 0 18 18"><path d="M3 4.5A1.5 1.5 0 014.5 3h9A1.5 1.5 0 0115 4.5v6a1.5 1.5 0 01-1.5 1.5H8l-3.5 3v-3A1.5 1.5 0 013 10.5z" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linejoin="round"/></svg>',
    chip: '<svg viewBox="0 0 18 18"><rect x="4.5" y="4.5" width="9" height="9" rx="2" fill="none" stroke="currentColor" stroke-width="1.3"/><path d="M7 2v2.5M11 2v2.5M7 13.5V16M11 13.5V16M2 7h2.5M2 11h2.5M13.5 7H16M13.5 11H16" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/></svg>',
    flag: '<svg viewBox="0 0 18 18"><path d="M4 16V3M4 3.5h8.5l-1.8 3 1.8 3H4" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linejoin="round"/></svg>',
  }

  const CN_NUM = ['零', '一', '二', '三', '四', '五', '六', '七', '八', '九']
  const cnCount = n => CN_NUM[n] || String(n)
  const CANONICAL_ID = { quality: 'literacy', open: 'sharing', data: 'decision' }
  const toCanonicalId = id => CANONICAL_ID[id] || id

  function buildCentres(data, moduleOptions) {
    const school = data?.school || {}
    const major = school.major || '生物制造专业'
    const cwCount = (data?.interactiveCourseware || []).length
    const tbCount = (data?.teachingToolbox || []).length
    const agCount = (data?.teachingAgents || []).length + (data?.courseAgents || []).length
    const taskCount = (data?.learningWorkTasks || []).length
    const list = [
      {
        id: 'hub',
        name: '专业全景枢纽',
        en: 'Panorama Hub',
        group: 'build',
        liveTab: 'hub-intro',
        line: `${major}专业概况、课程—能力—岗位全景、名师风采与优秀课程，专业全貌从这里展开。`,
        say: '专业的全貌，一处看全。',
        mods: [
          { n: '专业概况', d: '专业定位、毕业学分、师资结构与科研底蕴，一屏看清专业基本面。', v: 'overview', liveTab: 'hub-intro' },
          { n: '专业全景', d: '从产业链、课程群到核心能力与目标岗位，专业来龙去脉连成一张全景图。', v: 'pano', liveTab: 'hub-panorama' },
          { n: '名师风采', d: '国家级一流课程负责人、国家重点实验室带头人与骨干教师团队一览。', v: 'people', liveTab: 'hub-teachers' },
          { n: '优秀课程', d: '专业核心精品课、前沿特色示范课与产教融合课程按课程群汇集。', v: 'courses', liveTab: 'hub-courses' },
        ],
      },
      {
        id: 'talent',
        name: '人才培养',
        en: 'Talent Development',
        group: 'build',
        liveTab: 'talent',
        line: `查阅 ${major}人才培养方案全文，覆盖培养目标、毕业要求、${school.totalCredits || 165} 学分结构与课程体系。`,
        say: '人才怎么培养，一路读懂。',
        mods: [
          { n: '人才培养方案', d: '培养目标、培养规格、毕业要求与课程体系全文逐条可查，完整对应国家“双一流”学科标准。', v: 'doc', liveTab: 'talent' },
        ],
      },
      {
        id: 'problem',
        name: '问题中心',
        en: 'Problem Center',
        group: 'build',
        liveTab: 'problem',
        line: '以专业核心真问题为牵引，双翼与鱼骨双视图将散落的知识、课程与实践串成体系。',
        say: '从真问题出发，把知识串起来。',
        mods: [
          { n: '专业核心问题图谱', d: '梳理上游元件设计、中游发酵放大到下游绿色制造的真问题，直连对应课程与任务。', v: 'graph', liveTab: 'problem' },
        ],
      },
      {
        id: 'resource',
        name: '资源中心',
        en: 'Resource Center',
        group: 'learn',
        liveTab: 'resource-courseware',
        line: '交互课件、教学百宝箱、学科智能体、学习型工作任务库与全周期课程资源，教与学的数智资源触手可及。',
        say: '教与学的资源，都在手边。',
        mods: [
          { n: '交互课件', d: `汇聚 ${cwCount || 12} 项沉浸式仿真实验与探究式交互课件，课堂内外随取随用。`, v: 'ware', liveTab: 'resource-courseware' },
          { n: '教学百宝箱', d: `集成 ${tbCount || 24} 类按课程与教学场景聚合的微工具、案例与备课素材。`, v: 'tiles', liveTab: 'resource-toolbox' },
          { n: '学科智能体', d: `内置 ${agCount || 12} 位懂本专业的学科导学、实验诊断与工艺分析 AI 助教。`, v: 'chat', liveTab: 'resource-agents' },
          { n: '学习型工作任务库', d: `覆盖 ${taskCount || 10} 项源自企业真实岗位的典型工作任务，按六阶段闭环组织。`, v: 'kanban', liveTab: 'resource-tasks' },
          { n: '课程资源', d: `按 8 学期与 5 类课程立体编排 ${(data.courseResources || []).length || 30} 门课程封面、简介与多媒体数字资源。`, v: 'courses', liveTab: 'resource-courses' },
        ],
      },
      {
        id: 'learning',
        name: '学习中心',
        en: 'Learning Center',
        group: 'learn',
        liveTab: 'learning-knowledge',
        line: '知识领域图谱、共建课程群图谱与工程能力图谱，三张图引导每一步深度学习。',
        say: '三张图，引导每一步学习。',
        mods: [
          { n: '知识领域图谱', d: '专业知识星图按领域层层展开，从全局脉络到知识点跨课关联。', v: 'globe', liveTab: 'learning-knowledge' },
          { n: '共建课程群图谱', d: '基础核心与上中下游四大特色课程群及其支撑结构，一张图看清。', v: 'groups', liveTab: 'learning-course-group' },
          { n: '能力图谱', d: '专业核心能力维度与工程实践能力矩阵，精准映射到课程与任务。', v: 'ability', liveTab: 'learning-ability' },
        ],
      },
      {
        id: 'industry',
        name: '产教中心',
        en: 'Industry & Education',
        group: 'industry',
        liveTab: 'industry',
        line: '上中下游全产业链图谱、岗位能力画像与产教联动，让专业学习紧贴真实生物经济产业。',
        say: '学习，连着真实的产业。',
        mods: [
          { n: '产教模型', d: '贯通上游生物元件、中游规模发酵与下游应用全产业链图谱，联动典型岗位能力画像与课程支撑关系。', v: 'chain', liveTab: 'industry' },
        ],
      },
      {
        id: 'quality',
        name: '素养中心',
        en: 'Literacy & Values',
        group: 'learn',
        liveTab: 'literacy',
        line: '以专业素养图谱与观测点矩阵为主线，兴蒙固边，育人与育才同行。',
        say: '以素养为主线，育人亦育才。',
        mods: [
          { n: '专业素养图谱', d: '以四梁八柱专业素养图谱与观测点矩阵为主线，科学精神、工程伦理与课程思政贯通核心课程。', v: 'tree', liveTab: 'literacy' },
        ],
      },
      {
        id: 'open',
        name: '开放共享中心',
        en: 'Open Sharing',
        group: 'industry',
        liveTab: 'sharing',
        line: '校际协作、产教联合体与重点实验室，打通优质教学与科研平台，开放共享。',
        say: '资源互通，开放共享。',
        mods: [
          { n: '开放共享中心', d: '面向校际协作课程池、区域产教联合体与国家重点实验室设备开放预约的共享门户。', v: 'net', liveTab: 'sharing' },
        ],
      },
      {
        id: 'data',
        name: '数据决策中心',
        en: 'Data & Decisions',
        group: 'decide',
        liveTab: 'decision-overview',
        line: '专业全局概览、AI 课程运行监测与个性化学习路径，用全链路数据看清下一步。',
        say: '用数据，看清下一步。',
        mods: [
          { n: '专业全局概览', d: '培养目标、毕业要求、课程体系与数智资源全景汇于一屏。', v: 'kpi', liveTab: 'decision-overview' },
          { n: '专业达成度分析', d: '毕业要求达成态势仪表盘、雷达对比与课程支撑明细。', v: 'kpi', liveTab: 'decision-attainment' },
          { n: 'AI 课程运行监测', d: 'AI 课程调用中枢、智能体活跃趋势与运行预警实时监测。', v: 'line', liveTab: 'decision-ai-course' },
          { n: '个性化学习路径', d: '依据学习进度与岗位目标，生成自适应学习方案与成长画像。', v: 'path', liveTab: 'decision-learning-path' },
        ],
      },
    ]
    let result = list
    if (moduleOptions) {
      const modules = Array.isArray(moduleOptions.modules) ? moduleOptions.modules : null
      const visibleIds = moduleOptions.visibleIds instanceof Set ? moduleOptions.visibleIds : null
      const orderMap = new Map()
      if (modules) {
        modules.forEach((m, idx) => orderMap.set(m.id, idx))
      }
      result = list.filter(c => {
        if (c.id === 'hub') return true
        const cid = toCanonicalId(c.id)
        if (visibleIds) return visibleIds.has(cid)
        if (modules) {
          const found = modules.find(m => m.id === cid)
          return found ? found.visible !== false : true
        }
        return true
      })
      if (orderMap.size) {
        result.sort((a, b) => {
          if (a.id === 'hub') return -1
          if (b.id === 'hub') return 1
          const ia = orderMap.has(toCanonicalId(a.id)) ? orderMap.get(toCanonicalId(a.id)) : 99
          const ib = orderMap.has(toCanonicalId(b.id)) ? orderMap.get(toCanonicalId(b.id)) : 99
          return ia - ib
        })
      }
    }
    result.forEach((c, i) => {
      c.no = pad(i + 1)
      c.defaultSay = c.say
      c.defaultLine = c.line
      c.say = getSavedText(`particle:centre:${c.id}:say`, c.defaultSay)
      c.line = getSavedText(`particle:centre:${c.id}:line`, c.defaultLine)
    })
    return result
  }

  function buildHubData(data, assetBase) {
    const school = data?.school || {}
    const teachers = Array.isArray(data?.teachers) ? data.teachers : []
    const courses = Array.isArray(data?.courses) ? data.courses : []
    const courseGroups = Array.isArray(data?.courseGroups) ? data.courseGroups : []
    const creditBreakdown = Array.isArray(school.creditBreakdown) && school.creditBreakdown.length
      ? school.creditBreakdown
      : [
          { name: '通识教育课', credits: 46 },
          { name: '专业类基础课', credits: 38 },
          { name: '专业核心课', credits: 26.5 },
          { name: '专业方向课', credits: 33.5 },
          { name: '综合性实践', credits: 21 },
        ]

    const study = [
      {
        chart: 'ring',
        big: String(school.totalCredits || 165),
        unit: '准予毕业总学分',
        t: '五大课程模块，<em>夯实厚基础强实践结构</em>。',
        p: '来源：《生物制造专业人才培养方案》课程体系，实践教学环节达 49.5 学分（占 30.0%）。',
        data: creditBreakdown.slice(0, 4).map(item => [item.name.replace(/课$/, ''), Math.round(Number(item.credits) || 20)]),
        short: '学分',
      },
      {
        chart: 'share',
        big: '72.4%',
        unit: '教学科研人员博士占比',
        t: '145 位教职工，<em>逾七成拥有博士学位</em>。',
        p: '生命科学学院依托国家“双一流”生物学学科，教学科研人员 115 人中博士 105 人。',
        data: [
          ['博士教师', 105],
          ['其他教研人员', 40],
        ],
        short: '人',
      },
      {
        chart: 'clusters',
        big: String(courseGroups.reduce((sum, g) => sum + (g.courses?.length || 0), 0) || 24),
        unit: '门核心群课程',
        t: '四大特色课程群，<em>贯通上中下游全链条</em>。',
        p: '从生命科学核心基础出发，延伸至上游元件设计、中游规模发酵与下游智能应用。',
        data: courseGroups.length
          ? courseGroups.map(g => [g.name.replace(/课程群$/, '').slice(0, 6), g.courses?.length || 6])
          : [
              ['基础核心', 6],
              ['上游技术', 6],
              ['中游生产', 6],
              ['下游应用', 6],
            ],
        short: '门',
      },
      {
        chart: 'bars',
        big: '4.14',
        unit: '亿元科研经费',
        t: '科研项目与专利成果，<em>反哺本科拔尖培养</em>。',
        p: '“十四五”期间获批科研项目 480 余项，发表一区/二区论文 463 篇，授权发明专利 217 项。',
        data: [
          ['发明专利', 217],
          ['高水平论文', 463],
          ['科研项目', 480],
        ],
        each: '项成果',
        short: '项',
      },
      {
        chart: 'compare',
        big: '30.0%',
        unit: '实践教学学分占比',
        t: '强化工程实践，<em>对接北疆绿色生物制造</em>。',
        p: '49.5 学分实践环节与 115.5 学分理论课程协同推进，支撑“零废弃发酵”与智能制造能力。',
        data: [
          ['理论课程', 115.5],
          ['实践环节', 49.5],
        ],
        short: '学分',
      },
    ]

    const pano = {
      t: '从课程群到目标岗位，<em>一张图连起来</em>。',
      p: '四大特色课程群支撑六项核心工程能力，能力直通生物制造产业四类典型岗位。悬停任意节点，查看双向支撑脉络。',
      cols: [
        ['特色课程群', ['生命科学核心', '上游核心技术', '中游规模生产', '下游智能应用']],
        ['核心能力', ['分子底盘设计', '菌株代谢改造', '发酵放大控制', '分离纯化质控', '工艺数据分析', '绿色工程伦理']],
        ['目标岗位', ['合成生物研发', '发酵工艺工程', 'GMP质量控制', '智能产线运维']],
      ],
      a: [[0, 1], [1], [2], [3], [2, 3], [0, 2, 3]],
      j: [[0, 1], [2, 4], [3, 5], [2, 4, 5]],
      stats: '4 大特色课程群 · 6 项核心能力 · 4 类目标岗位',
    }

    const people = teachers.slice(0, 6).map((t, idx) => ({
      name: t.name,
      role: `${t.badge || '骨干教师'} · ${t.title || '教授'}`,
      bio: t.research || '深耕生物制造与生命科学前沿教学科研。',
      honors: (t.highlights && t.highlights[0]) || t.department || '生命科学学院核心师资',
      photo: t.photo ? `${assetBase}${t.photo}` : null,
      mentor: idx === 3 || idx === 5,
    }))

    const coreList = courses.filter(c => c.direction === 'core').slice(0, 4).map(c => [c.name, `${c.level || c.category} · ${c.credits}`])
    const upMidList = courses.filter(c => c.direction === 'upstream' || c.direction === 'midstream').slice(0, 4).map(c => [c.name, `${c.category} · ${c.credits}`])
    const downList = courses.filter(c => c.direction === 'downstream').slice(0, 4).map(c => [c.name, `${c.category} · ${c.credits}`])

    const courseGroupsDisplay = [
      ['专业核心精品课', coreList.length ? coreList : [['生物化学 B', '4.0 学分'], ['微生物学 B', '3.0 学分']]],
      ['上中游技术示范课', upMidList.length ? upMidList : [['基因工程', '2.0 学分'], ['发酵工程', '2.0 学分']]],
      ['下游与交叉特色课', downList.length ? downList : [['生物分离工程', '2.0 学分'], ['生物制造与智能控制', '2.0 学分']]],
    ]
    const moreCourses = courseGroups.flatMap(g => (g.courses || []).map(c => c.name))

    return {
      note: `${school.name || '内蒙古大学'} · ${school.major || '生物制造专业'}档案`,
      study,
      pano,
      team: {
        t: '撑起这个专业的，<em>是这些学者名师</em>。',
        p: '依托国家“双一流”建设学科，由国家级一流课程负责人、国家重点实验室带头人与骨干教师联合执教。',
        count: { teachers: 115, mentors: 30 },
        stats: [
          ['教职工总数', '145'],
          ['博士占比', '72.4%'],
          ['重点实验室', '国家级'],
        ],
        head: '名师领衔，<em>科教融汇</em>。',
        headP: '把国家重点实验室前沿科研与内蒙古绿色生物制造产业真课题搬进本科课堂。',
        people: people.length
          ? people
          : [{ name: '莫日根', role: '二级教授 · 博士生导师', bio: '国家级一流本科课程《分子生物学》负责人。', honors: '教育部首批国家级一流课程负责人' }],
      },
      courses: {
        t: '体系化的核心课程，<em>都在这里</em>。',
        p: '围绕专业核心、上中游工艺技术与下游智能应用三大方向，系统构建生物制造课程体系。',
        groups: courseGroupsDisplay,
        more: [...new Set(moreCourses)].slice(0, 12),
      },
    }
  }

  /* =====================================================================================
     Module Preview Screen Generator
     ===================================================================================== */
  const AV = ['#2b47c8', '#0e8a86', '#c5703f', '#6d46c1', '#2b8c8c', '#b64c6a']
  function rnd(s) {
    return () => {
      s = (s * 16807) % 2147483647
      return (s - 1) / 2147483646
    }
  }
  function renderMockScreen(v, seed, winColor) {
    const WV = { '--ink': '#121316', '--page': '#fafaf8', '--accent': winColor, '--accent-deep': winColor, '--ink-2': '#6c7078', '--ink-3': '#a7abb2' }
    const fixVars = html => html.replace(/(fill|stroke|stop-color)="var\((--[\w-]+)\)"/g, (m, a, k) => `${a}="${WV[k] || '#000'}"`)
    const R = rnd(seed * 97 + 13)
    const bars = (n, h = 70, col = 'var(--ink)') =>
      `<svg viewBox="0 0 ${n * 14} ${h}" preserveAspectRatio="none">${Array.from({ length: n }, (_, i) => {
        const val = 0.25 + R() * 0.7
        return `<rect x="${i * 14 + 3}" y="${h - val * h}" width="8" height="${val * h}" rx="2" fill="${i === n - 3 ? 'var(--accent)' : col}" opacity="${i === n - 3 ? 1 : 0.85}"/>`
      }).join('')}</svg>`
    const kpi = (k, val, d) => `<div class="flc4-mk__c"><div class="flc4-mk__k">${k}</div><div class="flc4-mk__v">${val}${d ? `<small>${d}</small>` : ''}</div></div>`
    const lineSvg = (series, w = 300, h = 110) =>
      `<svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="none">${[0, 1, 2, 3].map(i => `<line x1="0" x2="${w}" y1="${10 + i * 30}" y2="${10 + i * 30}" stroke="rgba(11,11,12,.06)"/>`).join('')}${series
        .map((c, si) => {
          let y = h * 0.5 + si * 10
          const pts = Array.from({ length: 24 }, (_, i) => {
            y = clamp(y + (R() - 0.5) * 22, 12, h - 8)
            return `${(i * w) / 23},${y}`
          })
          return `<polyline points="${pts.join(' ')}" fill="none" stroke="${c}" stroke-width="${si ? 1.2 : 1.8}" stroke-linejoin="round" ${si ? 'stroke-dasharray="3 3"' : ''}/>`
        })
        .join('')}</svg>`
    const net = (n, labels) => {
      const W = 520
      const Hh = 300
      const pts = [[W / 2, Hh / 2, 16, labels[0]]]
      for (let i = 1; i < n; i++) {
        const a = (i / (n - 1)) * Math.PI * 2 + R() * 0.4
        const r = 70 + R() * 90
        pts.push([W / 2 + Math.cos(a) * r * 1.35, Hh / 2 + Math.sin(a) * r * 0.8, 5 + R() * 7, labels[i % labels.length]])
      }
      return `<svg viewBox="0 0 ${W} ${Hh}">${pts
        .slice(1)
        .map(
          (p, i) =>
            `<line x1="${pts[0][0]}" y1="${pts[0][1]}" x2="${p[0]}" y2="${p[1]}" stroke="rgba(11,11,12,.14)"/>${
              i % 3 === 0 && i + 3 < pts.length ? `<line x1="${p[0]}" y1="${p[1]}" x2="${pts[i + 3][0]}" y2="${pts[i + 3][1]}" stroke="rgba(11,11,12,.08)"/>` : ''
            }`
        )
        .join('')}${pts
        .map(
          (p, i) =>
            `<g><circle cx="${p[0]}" cy="${p[1]}" r="${p[2]}" fill="${i === 0 ? 'var(--ink)' : i % 4 === 1 ? 'var(--accent)' : '#fff'}" stroke="${
              i === 0 ? 'none' : 'rgba(11,11,12,.25)'
            }"/>${i === 0 || p[2] > 9 ? `<text x="${p[0]}" y="${p[1] + p[2] + 13}" text-anchor="middle" font-size="10.5" fill="var(--ink-2)">${p[3]}</text>` : ''}</g>`
        )
        .join('')}</svg>`
    }
    let html = '<div class="flc4-mk"></div>'
    switch (v) {
      case 'overview':
      case 'kpi':
        html = `<div class="flc4-mk"><div class="flc4-mk__row">${kpi('总学分', '165', '')}${kpi('核心群课程', '24', '')}${kpi('教职工', '145', '')}${kpi('博士占比', '72.4%', '')}</div>
          <div class="flc4-mk__row" style="flex:1;min-height:0"><div class="flc4-mk__c" style="flex:1.6;display:flex;flex-direction:column"><div class="flc4-mk__ttl">科研与课程建设态势<span>项</span></div><div style="flex:1;margin-top:8px">${bars(12)}</div></div>
          <div class="flc4-mk__c" style="display:flex;flex-direction:column;gap:8px"><div class="flc4-mk__ttl">学分结构</div>${[['通识教育', 28], ['专业基础', 23], ['专业核心', 16], ['实践环节', 30]].map(([k, x]) => `<div><div style="display:flex;justify-content:space-between"><span>${k}</span><span class="flc4-mk__k">${x}%</span></div><div class="flc4-mk__bar" style="margin-top:4px"><i style="width:${x * 2.4}%"></i></div></div>`).join('')}</div></div></div>`
        break
      case 'pano': {
        const L = ['基础核心', '上游技术', '中游生产', '下游应用']
        const M = ['分子设计', '发酵控制', '分离质控']
        const Rr = ['合成研发', '工艺工程', 'GMP质控', '智能运维']
        const col = (arr, x, w) =>
          arr
            .map((t, i) => {
              const y = 30 + i * (240 / arr.length) + (240 / arr.length - 34) / 2
              return `<g><rect x="${x}" y="${y}" width="${w}" height="34" rx="9" fill="#fff" stroke="rgba(11,11,12,.1)"/><text x="${x + w / 2}" y="${y + 21}" text-anchor="middle" font-size="11" fill="var(--ink)">${t}</text></g>`
            })
            .join('')
        const links = (a, b, x1, x2) =>
          a
            .map((_, i) =>
              b
                .map((__, j) => {
                  if (R() < 0.45) return ''
                  const y1 = 30 + i * (240 / a.length) + 240 / a.length / 2
                  const y2 = 30 + j * (240 / b.length) + 240 / b.length / 2
                  return `<path d="M${x1} ${y1} C ${(x1 + x2) / 2} ${y1}, ${(x1 + x2) / 2} ${y2}, ${x2} ${y2}" fill="none" stroke="${R() < 0.3 ? 'var(--accent)' : 'rgba(11,11,12,.16)'}" stroke-width="${1 + R() * 2.2}"/>`
                })
                .join('')
            )
            .join('')
        html = `<div class="flc4-mk"><div class="flc4-mk__ttl">课程群 → 能力 → 岗位<span>专业全景</span></div><svg viewBox="0 0 540 290">${links(L, M, 130, 215)}${links(M, Rr, 325, 410)}${col(L, 20, 110)}${col(M, 215, 110)}${col(Rr, 410, 110)}</svg></div>`
        break
      }
      case 'people':
        html = `<div class="flc4-mk"><div class="flc4-mk__ttl">教学团队<span>带头人 · 骨干 · 科研导师</span></div><div style="display:grid;grid-template-columns:repeat(3,1fr);gap:10px;flex:1">${['莫日根|一流课程负责人|教授', '胡薇|重点实验室骨干|教授', '祁智|学科带头人|教授', '王老师|生物工艺导师|副教授', '李老师|合成生物方向|副教授', '赵工|产业导师|高级工程师'].map((s, i) => {
          const [n, r, t] = s.split('|')
          return `<div class="flc4-mk__c" style="display:flex;gap:10px;align-items:center"><span class="flc4-mk__av" style="background:${AV[i % 6]};width:32px;height:32px">${n[0]}</span><div><div style="font-size:12px">${n}</div><div class="flc4-mk__k">${r} · ${t}</div></div></div>`
        }).join('')}</div></div>`
        break
      case 'courses':
      case 'ware': {
        const names = v === 'ware' ? ['基因编辑仿真', '发酵罐放大控制', '层析纯化虚拟实验', '代谢通量分析', '生物传感器标定', 'GMP洁净车间'] : ['分子生物学', '生物化学 B', '基因工程', '发酵工程', '生物分离工程', '生物制造智能控制']
        html = `<div class="flc4-mk"><div class="flc4-mk__ttl">${v === 'ware' ? '交互课件' : '核心课程'}<span>${names.length} 门</span></div><div style="display:grid;grid-template-columns:repeat(3,1fr);gap:10px;flex:1">${names
          .map(
            (n, i) =>
              `<div class="flc4-mk__c" style="padding:0;overflow:hidden;display:flex;flex-direction:column"><div style="flex:1;min-height:44px;background:linear-gradient(135deg,${['#dfe9e3', '#e3e8f1', '#efe6dc', '#e6e2ef', '#dceceb', '#eee3e6'][i]},#fff);position:relative">${v === 'ware' ? `<span style="position:absolute;left:8px;bottom:8px" class="flc4-mk__pill">可交互</span>` : ''}</div><div style="padding:8px 10px"><div style="font-size:11.5px">${n}</div><div class="flc4-mk__k" style="margin-top:2px">${['国家级一流', '核心示范', '产教融合'][i % 3]} · ${32 + i * 8} 学时</div></div></div>`
          )
          .join('')}</div></div>`
        break
      }
      case 'doc':
      case 'toc': {
        const toc = v === 'toc' ? ['一、培养目标', '二、毕业要求', '三、学制与学位', '四、主干学科', '五、课程体系结构', '六、集中实践环节'] : ['一、培养目标', '二、毕业要求', '三、课程体系', '四、实践教学', '五、学分要求', '六、学位授予']
        html = `<div class="flc4-mk" style="flex-direction:row"><div class="flc4-mk__c" style="flex:.58;display:flex;flex-direction:column;gap:7px">${toc.map((t, i) => `<div style="font-size:11px;${i === 2 ? 'color:var(--w-accent);font-weight:500' : ''}">${t}</div>`).join('')}</div>
          <div class="flc4-mk__c" style="flex:1.4;display:flex;flex-direction:column;gap:8px"><div style="font-size:14px">生物制造专业课程体系</div>${[1, 0.9, 0.96, 0.65].map(w => `<div class="flc4-mk__bar" style="height:7px;width:${w * 100}%"></div>`).join('')}
          <div style="display:grid;grid-template-columns:1.6fr 1fr 1fr;gap:1px;background:rgba(11,11,12,.07);border-radius:8px;overflow:hidden;margin-top:6px">${['课程模块', '学分', '占比', '通识教育课', '46.0', '27.9%', '专业基础课', '38.0', '23.0%', '专业核心课', '26.5', '16.1%', '方向与实践', '54.5', '33.0%'].map((x, i) => `<div style="background:${i < 3 ? '#f4f4f2' : '#fff'};padding:6px 8px;font-size:10.5px">${x}</div>`).join('')}</div></div></div>`
        break
      }
      case 'donut': {
        const parts = [['通识教育', 46, '#0b0b0c'], ['专业基础', 38, 'var(--accent)'], ['核心与方向', 60, '#5b8cff'], ['综合实践', 21, '#94a3b8']]
        const T_ = parts.reduce((a, p) => a + p[1], 0)
        let a0 = -Math.PI / 2
        const arcs = parts
          .map(p => {
            const a1 = a0 + (p[1] / T_) * Math.PI * 2
            const L = a1 - a0 > Math.PI ? 1 : 0
            const r = 90
            const s = `M${120 + Math.cos(a0) * r} ${120 + Math.sin(a0) * r} A${r} ${r} 0 ${L} 1 ${120 + Math.cos(a1) * r} ${120 + Math.sin(a1) * r}`
            a0 = a1 + 0.02
            return `<path d="${s}" fill="none" stroke="${p[2]}" stroke-width="30"/>`
          })
          .join('')
        html = `<div class="flc4-mk" style="flex-direction:row;align-items:center"><svg viewBox="0 0 240 240" style="width:46%">${arcs}<text x="120" y="116" text-anchor="middle" font-size="30" font-weight="300" fill="var(--ink)">${T_}</text><text x="120" y="138" text-anchor="middle" font-size="11" fill="var(--ink-2)">总学分</text></svg>
          <div style="flex:1;display:flex;flex-direction:column;gap:9px">${parts.map(p => `<div class="flc4-mk__c" style="display:flex;align-items:center;gap:10px"><i style="width:10px;height:10px;border-radius:3px;background:${p[2] === 'var(--accent)' ? winColor : p[2]}"></i><span style="flex:1">${p[0]}</span><b>${p[1]}</b><span class="flc4-mk__k">${Math.round((p[1] / T_) * 100)}%</span></div>`).join('')}</div></div>`
        break
      }
      case 'matrix': {
        const rows = ['工程知识', '问题分析', '设计开发', '研究能力', '现代工具', '工程伦理', '沟通协作', '终身学习']
        const cols = 8
        html = `<div class="flc4-mk"><div class="flc4-mk__ttl">毕业要求 × 课程支撑<span>H 强 · M 中 · L 弱</span></div><div style="display:grid;grid-template-columns:86px repeat(${cols},1fr);gap:4px;align-items:center;flex:1">${['', ...Array.from({ length: cols }, (_, i) => '课' + (i + 1))].map(x => `<div class="flc4-mk__k" style="text-align:center">${x}</div>`).join('')}${rows
          .map(
            r =>
              `<div style="font-size:10.5px">${r}</div>` +
              Array.from({ length: cols }, () => {
                const k = R()
                const s = k < 0.2 ? 'H' : k < 0.45 ? 'M' : k < 0.65 ? 'L' : ''
                return `<div style="height:21px;border-radius:6px;display:grid;place-items:center;font-size:10px;background:${s === 'H' ? '#121316' : s === 'M' ? 'rgba(43,71,200,.18)' : s === 'L' ? 'rgba(11,11,12,.06)' : 'transparent'};color:${s === 'H' ? '#fff' : '#121316'}">${s}</div>`
              }).join('')
          )
          .join('')}</div></div>`
        break
      }
      case 'graph':
        html = `<div class="flc4-mk"><div class="flc4-mk__ttl">专业核心问题图谱<span>上中下游全链路关联</span></div><div style="flex:1;min-height:0">${net(15, ['绿色生物制造核心问题', '菌株底盘改造', '发酵过程放大', '分离纯化降耗', '智能传感控制', '零废弃闭环'])}</div></div>`
        break
      case 'groups':
        html = `<div class="flc4-mk"><div class="flc4-mk__ttl">共建课程群图谱<span>4 大特色课程群</span></div><div style="flex:1;min-height:0">${net(13, ['生物制造课程群', '基础核心', '上游技术', '中游生产', '下游应用', '智能控制'])}</div></div>`
        break
      case 'net':
        html = `<div class="flc4-mk"><div class="flc4-mk__ttl">校际协作网络<span>课程互选与平台共享</span></div><div style="flex:1;min-height:0">${net(12, ['本校', '双一流协作高校', '科研院所', '龙头企业', '重点实验室'])}</div></div>`
        break
      case 'globe': {
        const doms = [['生命科学核心', 72, 170, 150], ['上游合成技术', 58, 330, 110], ['中游发酵工程', 54, 320, 230], ['下游分离质控', 42, 470, 170], ['智能制造控制', 38, 190, 265], ['绿色工程伦理', 32, 450, 80]]
        html = `<div class="flc4-mk"><div class="flc4-mk__ttl">知识领域图谱<span>6 大知识领域</span></div><svg viewBox="0 0 560 300">${doms
          .map(
            ([n, r, x, y], i) =>
              `<g><circle cx="${x}" cy="${y}" r="${r}" fill="${i === 0 ? 'rgba(43,71,200,.1)' : 'rgba(11,11,12,.035)'}" stroke="${i === 0 ? 'var(--accent)' : 'rgba(11,11,12,.12)'}"/>${Array.from({ length: Math.round(r / 7) }, () => {
                const a = R() * 6.28
                const rr = R() * (r - 10)
                return `<circle cx="${x + Math.cos(a) * rr}" cy="${y + Math.sin(a) * rr}" r="${2 + R() * 3}" fill="${i === 0 && R() < 0.4 ? 'var(--accent)' : 'rgba(11,11,12,.3)'}"/>`
              }).join('')}<text x="${x}" y="${y - r - 6}" text-anchor="middle" font-size="11" fill="var(--ink)">${n}</text></g>`
          )
          .join('')}</svg></div>`
        break
      }
      case 'ability':
      case 'radar': {
        const ax = v === 'radar' ? ['分子设计', '菌株优化', '发酵放大', '纯化质控', '数据分析', '绿色伦理'] : ['基础能力', '专业能力', '工程实践', '科研创新', '数智应用', '职业素养']
        const c = [150, 140]
        const r = 102
        const poly = k => ax.map((_, i) => {
          const a = (i / ax.length) * 6.283 - 1.571
          return `${c[0] + Math.cos(a) * r * k[i]},${c[1] + Math.sin(a) * r * k[i]}`
        }).join(' ')
        const A = ax.map(() => 0.58 + R() * 0.36)
        const B = ax.map(() => 0.42 + R() * 0.32)
        html = `<div class="flc4-mk" style="flex-direction:row;align-items:center"><svg viewBox="0 0 300 280" style="width:56%">${[0.25, 0.5, 0.75, 1].map(k => `<polygon points="${poly(ax.map(() => k))}" fill="none" stroke="rgba(11,11,12,.08)"/>`).join('')}${ax
          .map((t, i) => {
            const a = (i / ax.length) * 6.283 - 1.571
            return `<text x="${c[0] + Math.cos(a) * (r + 16)}" y="${c[1] + Math.sin(a) * (r + 16) + 4}" text-anchor="middle" font-size="10" fill="var(--ink-2)">${t}</text>`
          })
          .join('')}<polygon points="${poly(B)}" fill="rgba(11,11,12,.06)" stroke="rgba(11,11,12,.35)" stroke-dasharray="3 3"/><polygon points="${poly(A)}" fill="rgba(43,71,200,.16)" stroke="var(--accent)" stroke-width="1.6"/></svg>
          <div style="flex:1;display:flex;flex-direction:column;gap:9px"><div class="flc4-mk__ttl">${v === 'radar' ? '岗位：生物工艺工程师' : '能力达成度'}</div>${ax.slice(0, 4).map((t, i) => `<div><div style="display:flex;justify-content:space-between"><span>${t}</span><span class="flc4-mk__k">${Math.round(A[i] * 100)}</span></div><div class="flc4-mk__bar" style="margin-top:4px"><i style="width:${A[i] * 100}%;background:${winColor}"></i></div></div>`).join('')}</div></div>`
        break
      }
      case 'tiles':
        html = `<div class="flc4-mk"><div class="flc4-mk__ttl">教学百宝箱<span>按课程与场景聚合</span></div><div style="display:grid;grid-template-columns:repeat(4,1fr);gap:10px;flex:1">${[['教案', 'book', 48], ['案例库', 'cube', 36], ['试题库', 'flag', 240], ['微课', 'play2', 64], ['实验素材', 'cube', 82], ['实训指导', 'chip', 28], ['评价量表', 'flag', 24], ['学科智能体', 'chat', 12]].map(([n, ic, c]) => `<div class="flc4-mk__c" style="display:flex;flex-direction:column;justify-content:space-between"><span style="width:24px;height:24px;color:#121316">${IC[ic]}</span><div><div style="font-size:11.5px">${n}</div><div class="flc4-mk__k">${c} 项</div></div></div>`).join('')}</div></div>`
        break
      case 'chat':
        html = `<div class="flc4-mk" style="gap:10px"><div class="flc4-mk__ttl">学科智能体 · 发酵工程<span class="flc4-mk__pill">在线</span></div>
          <div style="align-self:flex-end;max-width:74%;background:#121316;color:#fff;padding:8px 12px;border-radius:14px 14px 4px 14px">高密度发酵中溶氧不足怎么调控？</div>
          <div style="align-self:flex-start;max-width:80%;background:#fff;box-shadow:0 0 0 1px rgba(11,11,12,.07);padding:10px 12px;border-radius:14px 14px 14px 4px;line-height:1.6">可联动提升搅拌转速与通气量，并结合补料速率分段控制比生长速率，同步对照<span style="color:${winColor}">「发酵放大控制」</span>模块实验参数。</div>
          <div style="display:flex;gap:6px"><span class="flc4-mk__pill">出 3 道诊断题</span><span class="flc4-mk__pill">查看工艺参数</span><span class="flc4-mk__pill">关联任务</span></div></div>`
        break
      case 'kanban':
        html = `<div class="flc4-mk" style="flex-direction:row">${[['基础实训', ['无菌操作规范', '培养基配方设计', '显微形态观察']], ['工艺进阶', ['菌株诱变筛选', '发酵罐参数调控', '层析纯化验证']], ['综合项目', ['绿色零废弃发酵', 'GMP质控评估']]].map(([h, items]) => `<div style="flex:1;display:flex;flex-direction:column;gap:8px;background:rgba(11,11,12,.03);border-radius:12px;padding:10px"><div class="flc4-mk__ttl">${h}<span>${items.length}</span></div>${items.map((t, i) => `<div class="flc4-mk__c"><div style="font-size:11.5px">${t}</div><div style="display:flex;gap:4px;margin-top:6px"><span class="flc4-mk__pill">${['企业真实', '岗位典型', '项目化'][i % 3]}</span><span class="flc4-mk__pill">${4 + i * 2} 学时</span></div></div>`).join('')}</div>`).join('')}</div>`
        break
      case 'courses':
        html = `<div class="flc4-mk"><div class="flc4-mk__ttl">课程资源矩阵<span>8 学期 · 5 类课程</span></div><div style="display:grid;grid-template-columns:repeat(2,1fr);gap:10px;flex:1">${[['第一年 第一学期', '普通生物学 A', '专业基础课'], ['第一年 第二学期', '微生物学 B', '专业核心课'], ['第二年 第三学期', '生物化学 B', '专业核心课'], ['第三年 第五学期', '智能基因编辑与合成生物学', '专业核心课']].map(([term, name, tag]) => `<div class="flc4-mk__c" style="display:flex;flex-direction:column;justify-content:space-between;gap:6px"><div class="flc4-mk__k">${term}</div><div style="font-size:11.5px;font-weight:600">${name}</div><div><span class="flc4-mk__pill">${tag}</span></div></div>`).join('')}</div></div>`
        break
      case 'chain': {
        const st = [['上游', ['生物元件设计', '底盘细胞构建', '酶分子改造']], ['中游', ['规模发酵放大', '智能传感控制', '生物分离纯化']], ['下游', ['绿色生物医药', '乳品精深加工', '农牧生物制品']]]
        html = `<div class="flc4-mk"><div class="flc4-mk__ttl">生物制造产业链<span>全链条专业对接</span></div><div style="flex:1;display:flex;gap:14px;align-items:stretch">${st.map(([h, items], k) => `<div style="flex:1;display:flex;flex-direction:column;gap:8px"><div class="flc4-mk__k" style="text-align:center">${h}</div>${items.map((t, i) => `<div class="flc4-mk__c" style="text-align:center;${k === 1 && i === 0 ? 'background:#121316;color:#fff;box-shadow:none' : ''}">${t}</div>`).join('')}</div>${k < 2 ? `<div style="display:grid;place-items:center;color:#a7abb2;width:14px">${IC.arrow}</div>` : ''}`).join('')}</div></div>`
        break
      }
      case 'link':
      case 'union': {
        const A = v === 'union' ? ['本校', '双一流高校', '科研院所', '行业协会'] : ['发酵工程', '基因工程', '生物分离工程', '智能控制']
        const B = v === 'union' ? ['生物医药龙头', '乳业制造基地', '质检中心', '创新园区'] : ['企业攻关项目', '联合实验室', '工程实训基地', '产教融合班']
        html = `<div class="flc4-mk"><div class="flc4-mk__ttl">${v === 'union' ? '产教联合体' : '课程 ↔ 产业项目'}<span>双向协同</span></div><svg viewBox="0 0 520 260">${A.map((_, i) => B.map((__, j) => (R() < 0.45 ? `<path d="M150 ${30 + i * 62} C 260 ${30 + i * 62}, 260 ${30 + j * 62}, 370 ${30 + j * 62}" fill="none" stroke="${R() < 0.35 ? 'var(--accent)' : 'rgba(11,11,12,.16)'}" stroke-width="1.5"/>` : '')).join('')).join('')}${A.map((t, i) => `<g><rect x="10" y="${14 + i * 62}" width="140" height="32" rx="9" fill="#fff" stroke="rgba(11,11,12,.1)"/><text x="80" y="${34 + i * 62}" text-anchor="middle" font-size="11">${t}</text></g>`).join('')}${B.map((t, i) => `<g><rect x="370" y="${14 + i * 62}" width="140" height="32" rx="9" fill="${i === 0 ? 'var(--ink)' : '#fff'}" stroke="rgba(11,11,12,.1)"/><text x="440" y="${34 + i * 62}" text-anchor="middle" font-size="11" fill="${i === 0 ? '#fff' : 'var(--ink)'}">${t}</text></g>`).join('')}</svg></div>`
        break
      }
      case 'tree': {
        const br = [['科学精神', ['严谨求实', '自主创新', '探索意识']], ['工程伦理', ['生物安全', '绿色低碳']], ['家国情怀', ['兴蒙固边', '服务北疆', '责任担当']]]
        html = `<div class="flc4-mk"><div class="flc4-mk__ttl">专业素养图谱<span>3 维度 · 8 观测点</span></div><svg viewBox="0 0 540 270"><g><rect x="215" y="10" width="110" height="34" rx="10" fill="var(--ink)"/><text x="270" y="31" text-anchor="middle" font-size="12" fill="#fff">专业素养</text></g>${br.map(([b, ls], i) => {
          const x = 90 + i * 180
          return `<path d="M270 44 C 270 80, ${x} 70, ${x} 100" fill="none" stroke="rgba(11,11,12,.2)"/><g><rect x="${x - 55}" y="100" width="110" height="32" rx="9" fill="rgba(43,71,200,.1)" stroke="var(--accent)"/><text x="${x}" y="120" text-anchor="middle" font-size="11.5">${b}</text></g>` + ls.map((l, j) => {
            const lx = x - 60 + j * (120 / Math.max(1, ls.length - 1))
            return `<path d="M${x} 132 C ${x} 170, ${lx} 160, ${lx} 196" fill="none" stroke="rgba(11,11,12,.14)"/><g><circle cx="${lx}" cy="204" r="6" fill="#fff" stroke="rgba(11,11,12,.35)"/><text x="${lx}" y="230" text-anchor="middle" font-size="10" fill="var(--ink-2)">${l}</text></g>`
          }).join('')
        }).join('')}</svg></div>`
        break
      }
      case 'timeline':
        html = `<div class="flc4-mk"><div class="flc4-mk__ttl">课程思政 · 融入主线<span>全周期育人</span></div><div style="position:relative;flex:1;display:flex;align-items:center"><div style="position:absolute;left:0;right:0;top:50%;height:1.5px;background:rgba(11,11,12,.12)"></div><div style="display:flex;justify-content:space-between;width:100%;position:relative">${[['第 2 周', '科学精神导论', '专业导论'], ['第 5 周', '生物安全规范', '微生物学'], ['第 8 周', '绿色零废弃制造', '发酵工程'], ['第 11 周', '科技自立自强', '基因工程'], ['第 14 周', '北疆生态担当', '综合实训']].map(([w, t, c], i) => `<div style="width:18%;display:flex;flex-direction:column;align-items:center;gap:8px;${i % 2 ? 'transform:translateY(42px)' : 'transform:translateY(-42px)'}"><div class="flc4-mk__c" style="width:100%;text-align:center;${i === 2 ? 'background:#121316;color:#fff;box-shadow:none' : ''}"><div class="flc4-mk__k" style="${i === 2 ? 'color:rgba(255,255,255,.6)' : ''}">${w}</div><div style="margin-top:3px">${t}</div><div class="flc4-mk__k" style="margin-top:2px;${i === 2 ? 'color:rgba(255,255,255,.6)' : ''}">${c}</div></div></div>`).join('')}</div></div></div>`
        break
      case 'lab':
        html = `<div class="flc4-mk" style="flex-direction:row"><div class="flc4-mk__c" style="flex:1.3;display:flex;flex-direction:column;gap:6px"><div class="flc4-mk__ttl">开放预约 · 本周<span>生物制造重点实验室</span></div><div style="display:grid;grid-template-columns:40px repeat(5,1fr);gap:4px;flex:1">${['', '一', '二', '三', '四', '五'].map(d => `<div class="flc4-mk__k" style="text-align:center">${d}</div>`).join('')}${['上午', '下午', '晚上'].map(t => `<div class="flc4-mk__k">${t}</div>` + Array.from({ length: 5 }, () => {
          const k = R()
          return `<div style="border-radius:6px;background:${k < 0.3 ? '#121316' : k < 0.55 ? 'rgba(43,71,200,.24)' : 'rgba(11,11,12,.05)'}"></div>`
        }).join('')).join('')}</div></div>
          <div style="flex:1;display:flex;flex-direction:column;gap:8px">${[['中试发酵系统', '可预约'], ['高通量测序平台', '使用中'], ['蛋白层析工作站', '可预约'], ['智能传感检测台', '可预约']].map(([n, s]) => `<div class="flc4-mk__c" style="display:flex;justify-content:space-between;align-items:center"><span>${n}</span><span class="flc4-mk__pill" style="${s === '可预约' ? `color:${winColor};background:rgba(43,71,200,.1)` : ''}">${s}</span></div>`).join('')}</div></div>`
        break
      case 'line':
        html = `<div class="flc4-mk"><div class="flc4-mk__row">${kpi('AI 课程调用', '2,418', '+8%')}${kpi('任务提交率', '92.6%', '')}${kpi('关注课程', '3', '')}</div><div class="flc4-mk__row" style="flex:1;min-height:0"><div class="flc4-mk__c" style="flex:1.7;display:flex;flex-direction:column"><div class="flc4-mk__ttl">学习活跃态势<span>— 本周 ┄ 上周</span></div><div style="flex:1;margin-top:6px">${lineSvg(['var(--accent)', 'rgba(11,11,12,.4)'])}</div></div>
          <div class="flc4-mk__c" style="display:flex;flex-direction:column;gap:8px"><div class="flc4-mk__ttl">智能研判</div>${['《发酵工程》实验预习活跃度提升', '《基因工程》第 5 章完成率偏低', '学科智能体问答响应稳定'].map((t, i) => `<div style="display:flex;gap:8px;align-items:flex-start"><i style="flex:none;width:7px;height:7px;margin-top:5px;border-radius:50%;background:${i === 1 ? '#e0723c' : winColor}"></i><span style="line-height:1.5">${t}</span></div>`).join('')}</div></div></div>`
        break
      case 'path': {
        const steps = ['生命科学导论', '生物化学', '基因工程', '发酵工程', '分离纯化', '综合实训']
        const cur = 3
        html = `<div class="flc4-mk"><div class="flc4-mk__ttl">个性化学习路径<span>目标：发酵工艺工程师</span></div><svg viewBox="0 0 560 210"><path d="M30 150 C 110 150, 120 60, 200 60 S 300 150, 380 150 S 470 60, 530 60" fill="none" stroke="rgba(11,11,12,.12)" stroke-width="2"/><path d="M30 150 C 110 150, 120 60, 200 60 S 260 105, 330 140" fill="none" stroke="var(--accent)" stroke-width="2.5"/>${steps
          .map((s, i) => {
            const pts = [[30, 150], [130, 92], [220, 64], [330, 140], [440, 112], [530, 60]]
            const [x, y] = pts[i]
            return `<g><circle cx="${x}" cy="${y}" r="${i === cur ? 11 : 7}" fill="${i < cur ? 'var(--accent)' : i === cur ? 'var(--ink)' : '#fff'}" stroke="${i > cur ? 'rgba(11,11,12,.3)' : 'none'}"/>${i === cur ? `<circle cx="${x}" cy="${y}" r="18" fill="none" stroke="var(--ink)" opacity=".15"/>` : ''}<text x="${x}" y="${y + (i % 2 ? -20 : 28)}" text-anchor="middle" font-size="10.5" fill="${i === cur ? 'var(--ink)' : 'var(--ink-2)'}">${s}</text></g>`
          })
          .join('')}</svg><div class="flc4-mk__c" style="display:flex;align-items:center;gap:10px"><span class="flc4-mk__av" style="background:${winColor}">AI</span><span style="flex:1">建议下一步：完成「发酵罐参数调控」交互仿真，再进入「生物分离工程」任务。</span><span class="flc4-mk__pill">去学习</span></div></div>`
        break
      }
      default:
        break
    }
    return fixVars(html)
  }

  /* =====================================================================================
     WebGL2 Shaders (Dual Dark + Light Mode with Beer-Lambert Ink Absorption)
     ===================================================================================== */
  const TRN = 8

  const COMMON_SHADER = `#version 300 es
precision highp float;
layout(location=0) in vec4 aA;
layout(location=1) in vec4 aB;
uniform mat3 uRA,uRB;
uniform vec4 uOA,uOB;
uniform vec4 uPA[6],uPC[6];
uniform float uK,uT,uNF,uFold,uSpread;
float h1(float n){ return fract(sin(n*12.9898+78.233)*43758.5453); }
vec3 rotA(vec3 v,vec3 k,float a){ float c=cos(a), s=sin(a); return v*c+cross(k,v)*s+k*dot(k,v)*(1.-c); }
vec3 part(vec3 p,float pi,int base){ int i=int(pi)-1; if(i<0||i>2) return p; vec4 A=uPA[base+i], C=uPC[base+i]; if(A.w==0.) return p;
  float a=C.w>0.?sin(uT*A.w)*C.w:uT*A.w; return C.xyz+rotA(p-C.xyz,normalize(A.xyz),a); }
vec3 basePos(float id,out float bri,out float isD,out vec3 ctr,out float sc,out float k,out float al,out float fo){
  float hs=h1(id), hs2=h1(id+.37);
  isD=id>=uNF?1.:0.;
  k=clamp((uK-hs*.46)/.54,0.,1.); k=k*k*(3.-2.*k);
  vec3 pa=part(aA.xyz,floor(aA.w),0), pb=part(aB.xyz,floor(aB.w),3);
  vec3 wa=uRA*pa*uOA.w+uOA.xyz, wb=uRB*pb*uOB.w+uOB.xyz;
  ctr=mix(uOA.xyz,uOB.xyz,uK); vec3 p=mix(wa,wb,k);
  sc=mix(uOA.w,uOB.w,uK); float arcK=sin(3.14159*k), wild=step(.8,hs2);
  vec3 sd=normalize(vec3(sin(id*1.37+uT*.4),cos(id*.91+uT*.3),sin(id*2.13+.5)));
  p+=sd*arcK*(.03+wild*.42)*max(sc,.3);
  bri=mix(fract(aA.w),fract(aB.w),k)/.999; al=1.;
  if(isD>.5){
    float n0=h1(id*.731+.11), d1=h1((id+n0*289.)*1.271), d2=h1((id+d1*173.)*3.117), d3=h1((id+d2*97.)*2.695), d4=h1((id+d3*131.)*1.913), d5=h1((id+d4*77.)*2.339);
    float az=d1*6.2831853, cp=d2*2.-1., sp=sqrt(max(0.,1.-cp*cp)); vec3 dir=vec3(cos(az)*sp,sin(az)*sp,cp);
    float ph=fract(d3+uT*(.008+n0*.007)), R=pow(ph,1.55)*(1.4+d2*1.9);
    p=ctr+vec3((d4-.5)*1.6,(d5-.5)*.8,0.)*max(sc,.5)+dir*R*max(sc,.7);
    p+=vec3(sin(uT*(.05+d2*.05)+d1*6.28)*.34,sin(uT*(.04+d1*.04)+d3*6.28)*.26,sin(uT*.06+d2*6.28)*.2);
    p.z=min(p.z,2.6);
    bri=.5*smoothstep(.025,.14,ph)*(1.-smoothstep(.7,1.,ph))*(1.-smoothstep(.5,4.,R)*.35); al=.62;
  }
  fo=0.; if(uFold>0.){ fo=clamp((uFold-hs*.35)/.65,0.,1.); fo=fo*fo*(3.-2.*fo); p=mix(p,ctr,fo); al*=1.-smoothstep(.5,1.,fo); }
  if(uSpread>0.) p=ctr+(p-ctr)*(1.+uSpread);
  return p; }
`

  const UVS = COMMON_SHADER + `
layout(location=2) in vec3 aD;
layout(location=3) in vec3 aV;
uniform vec4 uTr[${TRN}];
uniform vec2 uMv;
uniform float uPush,uDt,uReset;
out vec3 oD; out vec3 oV;
void main(){
  float id=float(gl_VertexID), bri,isD,sc,k,al,fo; vec3 ctr; vec3 p=basePos(id,bri,isD,ctr,sc,k,al,fo)+aD;
  vec3 v=p-vec3(0.,0.,5.); float w=max(-v.z,.15); vec2 s=v.xy*5./w;
  float prox=0.; vec2 away=vec2(0.);
  float jr=.6+.8*h1(id*3.1+.7);
  for(int i=0;i<${TRN - 1};i++){ vec4 a=uTr[i], b=uTr[i+1]; if(a.z<=0.||b.z<=0.) continue;
    vec2 pa=s-a.xy, ba=b.xy-a.xy; float bb=dot(ba,ba), h=bb>1e-6?clamp(dot(pa,ba)/bb,0.,1.):0.; vec2 d=pa-ba*h; float L=length(d);
    float age=(float(i)+h)/${(TRN - 1).toFixed(1)}, tr=mix(a.z,b.z,h)*jr*(1.-age*age);
    float e=1.-smoothstep(tr*.2,tr,L); e=e*e*e; if(e>prox){ prox=e; away=d/max(L,1e-4); } }
  vec3 vel=aV;
  float dt=clamp(uDt*60.,.2,3.);
  if(prox>0.&&uPush>0.){ float spd=length(uMv); vec2 dir=spd>1e-4?uMv/spd:vec2(0.);
    float f=prox*uPush*dt;
    vec2 sw=vec2(-away.y,away.x)*(h1(id*5.3)-.5);
    vel.xy+=(away*.75+dir*.9+sw*.8)*f;
    vel.z+=(h1(id*7.3)-.5)*1.6*f; }
  float vl=length(vel); if(vl>.026) vel*=.026/vl;
  vec3 D=aD+vel*dt;
  vel*=pow(.93,dt);
  D*=pow(isD>.5?.982:.962,dt); float dl=length(D), dm=.32*max(sc,.5); if(dl>dm) D*=dm/dl;
  if(uReset>0.){ D=vec3(0.); vel=vec3(0.); }
  oD=D; oV=vel; }`

  const UFS = `#version 300 es
precision mediump float; out vec4 o; void main(){ o=vec4(0.); }`

  const PVS = COMMON_SHADER + `
layout(location=2) in vec3 aD;
uniform float uPx,uSz,uAsp,uHalf,uAlA,uAlB,uAmb,uBoost,uFade,uPulse,uPulseT,uFoc,uApt,uBD,uDark;
uniform vec4 uBA[2],uBB[2];
out vec4 vC; out float vBk;
float beam(vec3 p,float zr,int i,out float halo){ vec4 a=uBA[i], b=uBB[i]; halo=0.; if(b.y<=0.) return 0.; vec2 v=p.xy-a.xy; float al=dot(v,a.zw); if(al<=0.) return 0.;
  float pe=v.x*a.w-v.y*a.z, w=max(b.x*al,.05), pr=length(vec2(pe,zr*w*uBD)), m=1.-smoothstep(w*.25,w*1.45,pr), reach=1.-smoothstep(b.z*.9,b.z*1.4,al);
  halo=.06*exp(-pr/(w*.85))*b.y*reach; return m*m*b.y*smoothstep(0.,.5,al)*reach; }
void main(){
  float id=float(gl_VertexID), hs=h1(id), hs2=h1(id+.37), bri,isD,sc,k,al,fo; vec3 ctr;
  vec3 p=basePos(id,bri,isD,ctr,sc,k,al,fo); p+=aD*(1.-fo);
  float dsp=smoothstep(.0,.14,length(aD));
  float rl=length(p-ctr)/max(sc,.05), wave=uPulse*exp(-pow((rl-uPulseT*1.4)*4.,2.))*(1.-isD);
  vec3 v=p-vec3(0.,0.,5.); float w=-v.z;
  gl_Position=w<.15?vec4(2.,2.,2.,1.):vec4(v.x*(5./uHalf)/uAsp,v.y*(5./uHalf),0.,w);
  float zr=(p.z-ctr.z)/max(sc,.4), ha,hb, core=min(beam(p,zr,0,ha)+beam(p,zr,1,hb),1.3), halo=max(ha,hb);
  float tw=.6+.4*sin(uT*(.9+h1(id*91.7)*1.6)+id*5.31);
  float glint=step(.975,h1(id*17.77))*pow(max(sin(uT*(1.4+hs*2.2)+id*9.13),0.),24.)*1.2;
  tw=min(tw+glint,1.7);
  float lit=uAmb+halo+core*tw*(uBoost-uAmb);
  float rz=(p.z-ctr.z)/max(sc,.05), depth=mix(mix(1.,.42,smoothstep(.3,-1.1,rz)),1.,isD);
  float coc=clamp(uApt*abs(w-uFoc)/max(w,.5),0.,1.), cs=1.+coc*3.4;
  float var=.32+.68*pow(h1(id*4.41+.3),1.7);
  float dustK=mix(1.,mix(.52,1.,uDark),isD);
  float a=bri*var*al*dustK*mix(uAlA,uAlB,uK)*lit*depth/pow(cs,1.7)*(1.+wave*1.2)*(1.-uFade);
  float sz=.62+.75*pow(h1(id*9.13+.7),3.);
  gl_PointSize=uSz*uPx*sz*(1.+min(core,1.)*.22+glint*.3+wave*.5)*cs*mix(1.,.72,isD);
  float tone=h1(id*5.7+1.3);
  vec3 col;
  if(uDark>.5){
    vec3 deep=vec3(.2,.25,.62), mid=vec3(.44,.5,.92), lav=vec3(.62,.55,.96), pale=vec3(.86,.89,1.), cyan=vec3(.42,.74,1.);
    col=mix(deep,mid,smoothstep(.1,.9,tone)); col=mix(col,lav,step(.84,h1(id*2.9+.4))*.75);
    col=mix(col,pale,clamp(core*.7+glint*.6,0.,.92));
    col=mix(col,mix(lav,cyan,hs2),dsp*.75);
  } else {
    vec3 deep=vec3(.11,.17,.48), mid=vec3(.18,.31,.78), lav=vec3(.36,.26,.76), hi=vec3(.05,.48,.58), cyan=vec3(.06,.56,.64);
    col=mix(deep,mid,smoothstep(.1,.9,tone)); col=mix(col,lav,step(.82,h1(id*2.9+.4))*.72);
    col=mix(col,hi,clamp(core*.58+glint*.45,0.,.82));
    col=mix(col,mix(lav,cyan,hs2),dsp*.85);
  }
  vC=vec4(col,a); vBk=coc; }`

  const PFS = `#version 300 es
precision mediump float;
in vec4 vC; in float vBk; out vec4 o;
void main(){ vec2 q=gl_PointCoord*2.-1.; float d=length(q); if(d>1.) discard;
  float core=(1.-smoothstep(0.,.5,d))*(1.-vBk*.85), soft=exp(-d*d*4.)*.45, disc=(1.-smoothstep(.8,1.,d))*(.72+.55*smoothstep(.48,.84,d)*(1.-smoothstep(.88,1.,d)));
  float a=(core+mix(soft,disc*.5,vBk))*vC.a; o=vec4(vC.rgb*a,a); }`

  const QVS = `#version 300 es
uniform float uHalf,uAsp; out vec2 vP; out vec2 vU;
void main(){ vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.); vP=vec2(p.x*uHalf*uAsp,p.y*uHalf); vU=p*.5+.5; gl_Position=vec4(p,0.,1.); }`

  const QFS = `#version 300 es
precision highp float;
in vec2 vP; in vec2 vU; out vec4 o;
uniform vec4 uBA[2],uBB[2],uPool; uniform float uT; uniform vec3 uCol;
float n1(float x){ float i=floor(x), f=fract(x); float a=fract(sin(i*91.7)*4375.5), b=fract(sin((i+1.)*91.7)*4375.5); return mix(a,b,f*f*(3.-2.*f)); }
void main(){ vec3 c=vec3(0.);
  for(int i=0;i<2;i++){ vec4 a=uBA[i], b=uBB[i]; if(b.y<=0.) continue; vec2 v=vP-a.xy; float al=dot(v,a.zw); if(al<=0.) continue;
    float pe=v.x*a.w-v.y*a.z, w=max(b.x*al,.05), x=pe/w;
    float I=exp(-x*x*2.)*smoothstep(0.,1.4,al)*exp(-al*.19)*(1.-smoothstep(b.z*.9,b.z*1.4,al));
    float rays=pow(.5+.5*sin(pe*22.+n1(pe*3.+float(i)*11.+uT*.03)*6.28+uT*.09),3.)*.55+pow(.5+.5*sin(pe*8.-uT*.06),2.)*.45;
    c+=uCol*I*(.62+rays*.5)*b.y; }
  vec2 dp=vP-uPool.xy; c+=uCol*.5*uPool.w*exp(-dot(dp,dp)/max(.01,uPool.z*uPool.z));
  o=vec4(c,1.); }`

  const CFS = `#version 300 es
precision highp float;
in vec2 vP; in vec2 vU; out vec4 o;
uniform sampler2D uTex,uHaze; uniform float uExp,uDark; uniform vec3 uBg;
void main(){
  vec4 tex=texture(uTex,vU);
  vec3 hz=texture(uHaze,vU).rgb;
  float g=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)/255.;
  if(uDark>.5){
    vec3 c=tex.rgb+hz, m=1.-exp(-c*uExp);
    float l=dot(m,vec3(.3,.5,.2)); m=mix(vec3(l),m,1.06);
    float vg=1.-smoothstep(.45,1.25,length((vU-.5)*vec2(1.15,1.)));
    o=vec4(uBg*(.75+.25*vg)+m*(.86+.14*vg)+g,1.);
  } else {
    float vg=1.-smoothstep(.38,1.28,length((vU-.5)*vec2(1.12,1.)));
    vec3 paper=mix(uBg*vec3(.955,.962,.988),uBg,vg);
    float hzStr=clamp(length(hz)*1.1,0.,.36);
    vec3 beamTint=vec3(.82,.88,.995);
    vec3 base=mix(paper,beamTint,hzStr*.62);
    float dens=tex.a;
    vec3 avgCol=tex.rgb/max(dens,1e-4);
    float cov=1.-exp(-dens*(uExp*1.08));
    float lum=dot(avgCol,vec3(.3,.5,.2));
    avgCol=clamp(mix(vec3(lum),avgCol,1.16),0.,1.);
    vec3 outCol=mix(base,avgCol,cov);
    o=vec4(outCol+g,1.);
  }
}`

  /* =====================================================================================
     Mount Controller
     ===================================================================================== */
  function mount(flc, host) {
    const data = flc.data || root.FutureLearningCenterData || {}
    const school = data.school || {}
    const assetBase = flc.assetBase || './results-assets/'
    const shell = flc.closest('.results-portal-shell')
    const isEditing = Boolean(shell?.classList.contains('results-editing'))
    const exitHref = flc.getAttribute('exit-href') || ''

    const flcModules = typeof flc.getFutureModules === 'function' ? flc.getFutureModules() : null
    const flcVisibleIds = typeof flc.getVisibleFutureModuleIdSet === 'function' ? flc.getVisibleFutureModuleIdSet() : null
    const CENTRES = buildCentres(data, flcModules || flcVisibleIds ? { modules: flcModules, visibleIds: flcVisibleIds } : null)
    const BY = Object.fromEntries(CENTRES.map(c => [c.id, c]))
    const MODS = CENTRES.reduce((n, c) => n + c.mods.length, 0)
    const LIVE = CENTRES.reduce((n, c) => n + c.mods.filter(m => m.liveTab).length, 0)
    const HUB = buildHubData(data, assetBase)
    const COUNT_CN = cnCount(CENTRES.length)
    const DEFAULT_START = BY.learning || CENTRES.find(c => c.id !== 'hub') || CENTRES[0]

    const reduced = Boolean(root.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches)
    const TOUCH = Boolean(root.matchMedia?.('(hover: none)')?.matches)

    let MODE = shell?.dataset?.theme === 'light' ? 'light' : 'dark'
    let DARK = MODE === 'dark'
    let T = PALETTES[MODE]

    const el = document.createElement('div')
    el.className = `flc4-root ${DARK ? 'is-dark' : 'is-light'}`
    el.innerHTML = `
      <canvas class="flc4-gl" data-flc4-gl aria-hidden="true"></canvas>
      <canvas class="flc4-hubdots" data-flc4-hubdots aria-hidden="true"></canvas>

      <header class="flc4-hdr" data-flc4-hdr>
        <button class="flc4-brand" type="button" data-flc4-go="home" aria-label="返回未来学习中心首页">
          <img class="flc4-brand-logo" src="${esc(`${assetBase}imu-logo.png`)}" alt="${esc(school.name || '学校')}校徽" width="32" height="32" />
          <span class="flc4-brand-txt">
            <strong>${esc(school.name || '内蒙古大学')} · 未来学习中心<i class="flc4-dot"></i></strong>
            <small>${esc(school.college || '生命科学学院')} · ${esc(school.major || '生物制造专业')}</small>
          </span>
        </button>
        <div class="flc4-hdr__r">
          <button class="flc4-pill" type="button" data-flc4-start><span data-flc4-start-t>开始学习</span></button>
          <button class="flc4-icon-btn flc4-mode-btn" type="button" data-flc4-mode aria-label="${DARK ? '切换到浅色' : '切换到深色'}" title="${DARK ? '切换到浅色' : '切换到深色'}">
            <svg viewBox="0 0 18 18" aria-hidden="true"><circle cx="9" cy="9" r="6.25" fill="none" stroke="currentColor" stroke-width="1.4"/><path d="M9 2.75a6.25 6.25 0 0 1 0 12.5z" fill="currentColor"/></svg>
          </button>
          <button class="flc4-menu-btn" type="button" aria-expanded="false" data-flc4-menu>菜单<span><i></i><i></i></span></button>
          ${
            isEditing
              ? `<button type="button" class="flc4-edit-btn" data-results-edit="modules"><span class="results-source-icon" aria-hidden="true">&#xe888;</span>页面模块</button><button type="button" class="flc4-edit-btn" data-results-edit="style"><span class="results-source-icon" aria-hidden="true">&#xe879;</span>风格与布局</button>`
              : (exitHref ? `<a href="${esc(exitHref)}" class="flc4-icon-btn results-source-icon" aria-label="返回专业工作台" title="返回专业工作台">&#xe7fa;</a>` : '')
          }
        </div>
      </header>

      <nav class="flc4-menu" aria-label="${COUNT_CN}大中心" data-flc4-menu-panel></nav>

      <div class="flc4-help" role="dialog" aria-label="问问学伴" data-flc4-help>
        <div class="flc4-help__h">
          <span class="flc4-mono">问问学伴</span>
          <button class="flc4-help__x" type="button" data-flc4-help-close aria-label="关闭">
            <svg viewBox="0 0 14 14"><path d="M2 2l10 10M12 2L2 12" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>
          </button>
        </div>
        <div class="flc4-help__log" data-flc4-help-log aria-live="polite"></div>
        <div class="flc4-help__chips" data-flc4-help-chips></div>
        <form class="flc4-help__f" data-flc4-help-form>
          <input type="text" placeholder="想了解什么，直接问" maxlength="80" data-flc4-help-input aria-label="提问" />
          <button type="submit" aria-label="发送">
            <svg viewBox="0 0 16 16"><path d="M8 13V3M3.5 7.5L8 3l4.5 4.5" stroke="currentColor" stroke-width="1.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>
          </button>
        </form>
      </div>

      <div class="flc4-spin" data-flc4-spin aria-hidden="true">
        <svg viewBox="0 0 100 100">
          <defs><path id="flc4-spinp" d="M50,50 m-40,0 a40,40 0 1,1 80,0 a40,40 0 1,1 -80,0"/></defs>
          <text><textPath href="#flc4-spinp">向下滚动 · SCROLL · 向下滚动 · SCROLL · </textPath></text>
        </svg>
        <i></i>
      </div>

      <div class="flc4-scroll" data-flc4-scroll>
        <div class="flc4-view" data-flc4-view="home"></div>
        <div class="flc4-view" data-flc4-view="centre" hidden></div>
      </div>
    `
    host.innerHTML = ''
    host.append(el)

    const $ = (s, r = el) => r.querySelector(s)
    const $$ = (s, r = el) => [...r.querySelectorAll(s)]
    const scroller = $('[data-flc4-scroll]')
    const hdr = $('[data-flc4-hdr]')
    const glCanvas = $('[data-flc4-gl]')
    const hubCanvas = $('[data-flc4-hubdots]')
    const spinEl = $('[data-flc4-spin]')

    const getW = () => scroller.clientWidth || el.clientWidth || root.innerWidth || 1280
    const getH = () => scroller.clientHeight || el.clientHeight || root.innerHeight || 800
    const isPhone = () => getW() <= 760
    const isHubWide = () => getW() > 900

    const put = (node, k, v) => {
      if (!node) return
      const m = node._p || (node._p = {})
      if (m[k] === v) return
      m[k] = v
      if (k[0] === '-') node.style.setProperty(k, v)
      else node.style[k] = v
    }

    /* ---------------- Tweens ---------------- */
    const TW = []
    function tween(o, k, to, d, ease, done, delay) {
      for (let i = TW.length - 1; i >= 0; i--) if (TW[i].o === o && TW[i].k === k) TW.splice(i, 1)
      const w = { o, k, to, from: null, d: Math.max(0.001, reduced ? 0.001 : d), ease: ease || E.io, done, t0: performance.now() / 1000 + (reduced ? 0 : delay || 0) }
      TW.push(w)
      return w
    }
    function runTweens(t) {
      for (let i = TW.length - 1; i >= 0; i--) {
        const w = TW[i]
        if (t < w.t0) continue
        if (w.from === null) w.from = w.o[w.k]
        const p = clamp((t - w.t0) / w.d)
        w.o[w.k] = w.from + (w.to - w.from) * w.ease(p)
        if (p >= 1) {
          TW.splice(i, 1)
          w.done && w.done()
        }
      }
    }

    /* =====================================================================================
       Particle Shapes Builder
       ===================================================================================== */
    let SEED = 11
    const rand = () => (SEED = (SEED * 16807) % 2147483647) / 2147483647
    const PN = isPhone() ? 30000 : (navigator.hardwareConcurrency || 8) <= 4 ? 48000 : 64000
    const NF = Math.round(PN * 0.8)
    const nf = f => Math.round(NF * f)
    const rr = (a, b) => a + (b - a) * rand()
    const cross3 = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
    const norm3 = a => {
      const l = Math.hypot(a[0], a[1], a[2]) || 1
      return [a[0] / l, a[1] / l, a[2] / l]
    }
    const ID = p => p
    const dist3 = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2])

    const NH = (x, y, z) => {
      let h = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 1274126177)) | 0
      h = Math.imul(h ^ (h >>> 13), 1274126177)
      h ^= h >>> 16
      return (h >>> 0) / 4294967295
    }
    function vn3(x, y, z) {
      const xi = Math.floor(x)
      const yi = Math.floor(y)
      const zi = Math.floor(z)
      const xf = x - xi
      const yf = y - yi
      const zf = z - zi
      const u = xf * xf * (3 - 2 * xf)
      const v = yf * yf * (3 - 2 * yf)
      const w = zf * zf * (3 - 2 * zf)
      const L = (a, b, t) => a + (b - a) * t
      return L(
        L(L(NH(xi, yi, zi), NH(xi + 1, yi, zi), u), L(NH(xi, yi + 1, zi), NH(xi + 1, yi + 1, zi), u), v),
        L(L(NH(xi, yi, zi + 1), NH(xi + 1, yi, zi + 1), u), L(NH(xi, yi + 1, zi + 1), NH(xi + 1, yi + 1, zi + 1), u), v),
        w
      )
    }
    const fbm3 = (x, y, z) => vn3(x, y, z) * 0.55 + vn3(x * 2.03 + 17.1, y * 2.03 + 5.3, z * 2.03 + 11.7) * 0.3 + vn3(x * 4.1 + 3.3, y * 4.1 + 29.1, z * 4.1 + 7.9) * 0.15

    function former() {
      const P = new Float32Array(PN * 4)
      let k = 0
      const putPt = (p, b, part) => {
        if (k >= NF) return
        const o = k * 4
        P[o] = p[0]
        P[o + 1] = p[1]
        P[o + 2] = p[2]
        P[o + 3] = (part || 0) + clamp(b) * 0.999
        k++
      }
      return { P, put: putPt, n: () => k }
    }
    function done(F, meta) {
      meta = Object.assign({ tilt: 0, yaw0: 0, spd: 0, sway: 0, size: 1, alpha: 1, parts: [], fq: 2.4, cl: 0.7, js: 0.022 }, meta)
      const P = F.P
      const k = Math.max(1, F.n())
      if (meta.cl > 0) {
        const keep = []
        const drop = []
        const o3 = rand() * 40
        const fq = meta.fq / (meta.size || 1)
        for (let i = 0; i < k; i++) {
          const o = i * 4
          const n = fbm3(P[o] * fq + o3, P[o + 1] * fq, P[o + 2] * fq - o3)
          const a = clamp((n - 0.3) / 0.4)
          const part = Math.floor(P[o + 3])
          const b = P[o + 3] - part
          ;(rand() < 1 - meta.cl * (1 - a * a) ? keep : drop).push(i)
          P[o + 3] = part + clamp(b * (0.42 + 0.85 * a)) * 0.999
        }
        if (keep.length > 32) {
          for (const i of drop) {
            const j = keep[Math.floor(rand() * keep.length)] * 4
            const o = i * 4
            const s = meta.js * (meta.size || 1)
            P[o] = P[j] + (rand() - 0.5) * s
            P[o + 1] = P[j + 1] + (rand() - 0.5) * s
            P[o + 2] = P[j + 2] + (rand() - 0.5) * s
            P[o + 3] = P[j + 3]
          }
        }
      }
      for (let i = k; i < NF; i++) {
        const j = Math.floor(rand() * k) * 4
        const o = i * 4
        P[o] = P[j] + (rand() - 0.5) * 0.012
        P[o + 1] = P[j + 1] + (rand() - 0.5) * 0.012
        P[o + 2] = P[j + 2] + (rand() - 0.5) * 0.012
        P[o + 3] = P[j + 3]
      }
      for (let i = NF - 1; i > 0; i--) {
        const j = Math.floor(rand() * (i + 1))
        for (let c = 0; c < 4; c++) {
          const a = i * 4 + c
          const b = j * 4 + c
          const t = P[a]
          P[a] = P[b]
          P[b] = t
        }
      }
      return { P, meta }
    }
    function tf(rx, ry, rz, t) {
      const cx = Math.cos(rx || 0)
      const sx = Math.sin(rx || 0)
      const cy = Math.cos(ry || 0)
      const sy = Math.sin(ry || 0)
      const cz = Math.cos(rz || 0)
      const sz = Math.sin(rz || 0)
      const T_ = t || [0, 0, 0]
      return p => {
        let x = p[0]
        let y = p[1]
        let z = p[2]
        let u
        u = y * cx - z * sx
        z = y * sx + z * cx
        y = u
        u = x * cy + z * sy
        z = -x * sy + z * cy
        x = u
        u = x * cz - y * sz
        y = x * sz + y * cz
        x = u
        return [x + T_[0], y + T_[1], z + T_[2]]
      }
    }
    const axisOf = T_ => {
      const a = T_([0, 1, 0])
      const c = T_([0, 0, 0])
      return norm3([a[0] - c[0], a[1] - c[1], a[2] - c[2]])
    }
    function ring(F, n, R, r, T_, b, part) {
      T_ = T_ || ID
      for (let i = 0; i < n; i++) {
        const u = rand() * TAU
        const v = rand() * TAU
        const q = R + r * Math.cos(v)
        F.put(T_([q * Math.cos(u), r * Math.sin(v), q * Math.sin(u)]), b * (0.7 + 0.3 * rand()), part)
      }
    }
    function arc(F, n, R, a0, a1, T_, b, part, j) {
      T_ = T_ || ID
      j = j || 0.005
      for (let i = 0; i < n; i++) {
        const u = rr(a0, a1)
        F.put(T_([R * Math.cos(u) + (rand() - 0.5) * j, (rand() - 0.5) * j, R * Math.sin(u) + (rand() - 0.5) * j]), b * (0.75 + 0.25 * rand()), part)
      }
    }
    function tube(F, n, a, c, r, b, part, T_) {
      T_ = T_ || ID
      const d = [c[0] - a[0], c[1] - a[1], c[2] - a[2]]
      const w = norm3(d)
      const u = norm3(cross3(w, Math.abs(w[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0]))
      const v = cross3(w, u)
      for (let i = 0; i < n; i++) {
        const t = rand()
        const g = rand() * TAU
        const q = r * Math.sqrt(rand())
        const cu = Math.cos(g) * q
        const cv = Math.sin(g) * q
        F.put(T_([a[0] + d[0] * t + u[0] * cu + v[0] * cv, a[1] + d[1] * t + u[1] * cu + v[1] * cv, a[2] + d[2] * t + u[2] * cu + v[2] * cv]), b * (0.75 + 0.25 * rand()), part)
      }
    }
    function sph(F, n, c, r, b, part, T_) {
      T_ = T_ || ID
      for (let i = 0; i < n; i++) {
        const z = rand() * 2 - 1
        const a = rand() * TAU
        const s = Math.sqrt(1 - z * z)
        const q = r * (1 + (rand() - 0.5) * 0.03)
        F.put(T_([c[0] + q * s * Math.cos(a), c[1] + q * z, c[2] + q * s * Math.sin(a)]), b * (0.7 + 0.3 * rand()), part)
      }
    }
    function blob(F, n, c, r, b, part, T_) {
      T_ = T_ || ID
      for (let i = 0; i < n; i++) {
        const z = rand() * 2 - 1
        const a = rand() * TAU
        const s = Math.sqrt(1 - z * z)
        const q = r * Math.pow(rand(), 0.62)
        F.put(T_([c[0] + q * s * Math.cos(a), c[1] + q * z, c[2] + q * s * Math.sin(a)]), b * (0.55 + 0.45 * rand()), part)
      }
    }
    function tri(F, n, A, B, C, b, part, T_) {
      T_ = T_ || ID
      for (let i = 0; i < n; i++) {
        let u = rand()
        let v = rand()
        if (u + v > 1) {
          u = 1 - u
          v = 1 - v
        }
        F.put(
          T_([A[0] + (B[0] - A[0]) * u + (C[0] - A[0]) * v, A[1] + (B[1] - A[1]) * u + (C[1] - A[1]) * v, A[2] + (B[2] - A[2]) * u + (C[2] - A[2]) * v]),
          b * (0.65 + 0.35 * rand()),
          part
        )
      }
    }

    const SHP = {
      nine() {
        const F = former()
        const T_ = tf(0, 0, 0)
        sph(F, nf(0.2), [0, 0, 0], 0.36, 0.6, 0)
        blob(F, nf(0.08), [0, 0, 0], 0.32, 0.32, 0)
        blob(F, nf(0.02), [0, 0, 0], 0.08, 1, 0)
        arc(F, nf(0.07), 1.02, 0, TAU, T_, 0.42, 0, 0.01)
        for (let i = 0; i < 8; i++) {
          const a = (i * TAU) / 8 + 0.2
          const c = [1.02 * Math.cos(a), 0, 1.02 * Math.sin(a)]
          sph(F, nf(0.035), c, 0.12, 0.7, 0)
          blob(F, nf(0.012), c, 0.1, 0.45, 0)
          tube(F, nf(0.014), [c[0] * 0.36, 0, c[2] * 0.36], [c[0] * 0.88, 0, c[2] * 0.88], 0.003, 0.3, 0)
        }
        sph(F, nf(0.06), [0, 0, 0], 1.3, 0.1, 0)
        return done(F, { tilt: 0.48, spd: 0.08, size: 1.2, cl: 0.55 })
      },
      core() {
        const F = former()
        const T1 = tf(0.42, 0, 0.28)
        const T2 = tf(-0.55, 0.3, -0.62)
        sph(F, nf(0.28), [0, 0, 0], 0.6, 0.62, 0)
        blob(F, nf(0.12), [0, 0, 0], 0.55, 0.3, 0)
        blob(F, nf(0.03), [0, 0, 0], 0.12, 1, 0)
        for (let i = 0; i < 6; i++) {
          const lat = rr(-1.1, 1.1)
          arc(F, nf(0.011), 0.6 * Math.cos(lat), 0, TAU, tf(0, 0, 0, [0, 0.6 * Math.sin(lat), 0]), 0.85, 0, 0.006)
        }
        ring(F, nf(0.12), 1.0, 0.007, T1, 0.78, 1)
        ring(F, nf(0.07), 1.26, 0.005, T2, 0.5, 2)
        for (let i = 0; i < 3; i++) {
          const a = (i * TAU) / 3 + 0.4
          blob(F, nf(0.008), [Math.cos(a), 0, Math.sin(a)], 0.05, 1, 1, T1)
        }
        blob(F, nf(0.006), [1.26, 0, 0], 0.04, 1, 2, T2)
        sph(F, nf(0.05), [0, 0, 0], 0.86, 0.16, 0)
        return done(F, { tilt: 0.16, spd: 0.1, size: 1.3, parts: [{ a: axisOf(T1), c: [0, 0, 0], spd: 0.32 }, { a: axisOf(T2), c: [0, 0, 0], spd: -0.2 }] })
      },
      helix() {
        const F = former()
        const H = 2.3
        const turns = 2.1
        const R = 0.42
        const at_ = (t, s) => {
          const a = t * turns * TAU + s * Math.PI
          return [R * Math.cos(a), -H / 2 + H * t, R * Math.sin(a)]
        }
        for (let s = 0; s < 2; s++) {
          for (let i = 0; i < nf(0.27); i++) {
            const t = rand()
            const c = at_(t, s)
            const g = rand() * TAU
            const q = 0.032 * Math.sqrt(rand())
            F.put([c[0] + Math.cos(g) * q, c[1] + (rand() - 0.5) * 0.03, c[2] + Math.sin(g) * q], 0.7 + 0.3 * rand(), 0)
          }
        }
        const NR = 24
        for (let r = 0; r < NR; r++) {
          const t = (r + 0.5) / NR
          const a = at_(t, 0)
          const b = at_(t, 1)
          tube(F, nf(0.0075), a, b, 0.005, 0.42, 0)
          blob(F, nf(0.0022), a, 0.03, 1, 0)
          blob(F, nf(0.0022), b, 0.03, 1, 0)
        }
        for (let i = 0; i < nf(0.08); i++) {
          const y = rr(-H / 2 - 0.15, H / 2 + 0.15)
          const a = rand() * TAU
          const q = rr(0.58, 1)
          F.put([q * Math.cos(a), y, q * Math.sin(a)], 0.16, 0)
        }
        return done(F, { tilt: 0.1, spd: 0.28, size: 1.25, fq: 2.2, cl: 0.55 })
      },
      network() {
        const F = former()
        const N = 34
        const nodes = []
        for (let i = 0; i < N; i++) {
          const z = 1 - (2 * (i + 0.5)) / N
          const a = i * 2.39996
          const s = Math.sqrt(1 - z * z)
          const q = i % 7 === 0 ? rr(0.2, 0.45) : rr(0.72, 1)
          nodes.push([q * s * Math.cos(a) + rr(-0.08, 0.08), q * z * 0.88 + rr(-0.08, 0.08), q * s * Math.sin(a) + rr(-0.08, 0.08)])
        }
        const edges = new Map()
        nodes.forEach((p, i) => {
          nodes
            .map((q, j) => [dist3(p, q), j])
            .sort((a, b) => a[0] - b[0])
            .slice(1, 4)
            .forEach(([, j]) => edges.set(Math.min(i, j) + '-' + Math.max(i, j), [i, j]))
        })
        const es = [...edges.values()]
        const tot = es.reduce((s, [a, b]) => s + dist3(nodes[a], nodes[b]), 0)
        es.forEach(([a, b]) => tube(F, Math.round((nf(0.4) * dist3(nodes[a], nodes[b])) / tot), nodes[a], nodes[b], 0.004, 0.48, 0))
        nodes.forEach((p, i) => {
          const big = i % 5 === 0
          blob(F, nf(big ? 0.017 : 0.0075), p, big ? 0.09 : 0.05, big ? 1 : 0.82, 0)
          sph(F, nf(big ? 0.006 : 0.003), p, big ? 0.15 : 0.085, 0.3, 0)
        })
        sph(F, nf(0.05), [0, 0, 0], 1.14, 0.1, 0)
        return done(F, { tilt: 0.22, spd: 0.09, size: 1.2, fq: 2.6, cl: 0.4 })
      },
      cube() {
        const F = former()
        const n = 4
        const s = 1.5
        const h = s / 2
        const c = s / n
        const segs = []
        for (let a = 0; a < 3; a++) {
          for (let i = 0; i <= n; i++) {
            for (let j = 0; j <= n; j++) {
              const p = [0, 0, 0]
              const q = [0, 0, 0]
              const b = (a + 1) % 3
              const d = (a + 2) % 3
              p[a] = -h
              q[a] = h
              p[b] = q[b] = -h + i * c
              p[d] = q[d] = -h + j * c
              const outer = (i === 0 || i === n) && (j === 0 || j === n)
              const face = i === 0 || i === n || j === 0 || j === n
              segs.push([p, q, outer ? 0.95 : face ? 0.4 : 0.18, outer ? 2.4 : face ? 1.1 : 0.55])
            }
          }
        }
        const wt = segs.reduce((acc, x) => acc + x[3], 0)
        segs.forEach(([p, q, b, w]) => tube(F, Math.round((nf(0.42) * w) / wt), p, q, 0.004, b, 0))
        const cells = []
        for (let x = 0; x < n; x++) for (let y = 0; y < n; y++) for (let z = 0; z < n; z++) if (rand() < 0.24) cells.push([x, y, z])
        cells.forEach(([x, y, z]) => {
          const o = [-h + (x + 0.5) * c, -h + (y + 0.5) * c, -h + (z + 0.5) * c]
          const m = nf(0.36) / cells.length
          const br = rr(0.3, 0.85)
          for (let i = 0; i < m; i++) F.put([o[0] + (rand() - 0.5) * c * 0.76, o[1] + (rand() - 0.5) * c * 0.76, o[2] + (rand() - 0.5) * c * 0.76], br * (0.55 + 0.45 * rand()), 0)
        })
        for (let x = 0; x <= n; x++) for (let y = 0; y <= n; y++) for (let z = 0; z <= n; z++) if (rand() < 0.3) blob(F, nf(0.0014), [-h + x * c, -h + y * c, -h + z * c], 0.024, 1, 0)
        return done(F, { tilt: 0.52, yaw0: 0.62, spd: 0.12, size: 1.3, fq: 2, cl: 0.45 })
      },
      mobius() {
        const F = former()
        const R = 0.86
        const W = 0.38
        const P_ = (u, v) => {
          const c = Math.cos(u / 2)
          const s = Math.sin(u / 2)
          const q = R + v * c
          return [q * Math.cos(u), v * s, q * Math.sin(u)]
        }
        for (let i = 0; i < nf(0.34); i++) F.put(P_(rand() * TAU, rr(-W, W)), 0.26, 0)
        for (let i = 0; i < nf(0.26); i++) F.put(P_(rand() * TAU, (rand() < 0.5 ? -W : W) + (rand() - 0.5) * 0.012), 0.95, 0)
        for (let i = 0; i < nf(0.12); i++) {
          const v = [-W / 2, 0, W / 2][i % 3]
          F.put(P_(rand() * TAU, v + (rand() - 0.5) * 0.008), v === 0 ? 0.6 : 0.4, 0)
        }
        const NC = 56
        for (let r = 0; r < NC; r++) {
          const u = (r / NC) * TAU
          for (let i = 0; i < nf(0.16) / NC; i++) F.put(P_(u + (rand() - 0.5) * 0.006, rr(-W, W)), 0.36, 0)
        }
        return done(F, { tilt: 0.78, spd: 0.16, size: 1.3, fq: 2.4, cl: 0.5 })
      },
      links() {
        const F = former()
        const R = 0.6
        const r = 0.06
        const TA = tf(0, 0, 0, [-0.3, 0, 0])
        const TB = tf(Math.PI / 2, 0, 0, [0.3, 0, 0])
        const tor = (n, T_, part, ph) => {
          for (let i = 0; i < n; i++) {
            const u = rand() * TAU
            const v = rand() * TAU
            const st = Math.pow(0.5 + 0.5 * Math.sin(u * 6 + ph), 10)
            const q = R + r * Math.cos(v)
            F.put(T_([q * Math.cos(u), r * Math.sin(v), q * Math.sin(u)]), 0.16 + 0.75 * st, part)
          }
        }
        ;[[TA, 1, 0], [TB, 2, 1.3]].forEach(([T_, part, ph]) => {
          tor(nf(0.26), T_, part, ph)
          arc(F, nf(0.09), R + r, 0, TAU, T_, 0.95, part, 0.005)
          arc(F, nf(0.06), R - r, 0, TAU, T_, 0.7, part, 0.005)
          arc(F, nf(0.04), R, 0, TAU, p => T_([p[0], p[1] + r, p[2]]), 0.55, part, 0.005)
          for (let i = 0; i < 5; i++) {
            const u = (i * TAU) / 5 + ph
            blob(F, nf(0.003), [(R + r) * Math.cos(u), 0, (R + r) * Math.sin(u)], 0.03, 1, part, T_)
          }
        })
        return done(F, { tilt: 0.42, yaw0: 0.5, spd: 0.1, size: 1.0, cl: 0.3, parts: [{ a: [0, 1, 0], c: [-0.3, 0, 0], spd: 0.3 }, { a: axisOf(TB), c: [0.3, 0, 0], spd: -0.3 }] })
      },
      crystal() {
        const F = former()
        const m = 6
        const Rm = 0.48
        const yh = 0.3
        const top = [0, 1.12, 0]
        const bot = [0, -0.98, 0]
        const V = []
        for (let i = 0; i < m; i++) {
          const a = (i * TAU) / m
          V.push([Rm * Math.cos(a), yh, Rm * Math.sin(a)], [Rm * Math.cos(a), -yh, Rm * Math.sin(a)])
        }
        const up = i => V[(i % m) * 2]
        const dn = i => V[(i % m) * 2 + 1]
        const ed = []
        const fa = []
        for (let i = 0; i < m; i++) {
          ed.push([top, up(i)], [bot, dn(i)], [up(i), up(i + 1)], [dn(i), dn(i + 1)], [up(i), dn(i)])
          fa.push([top, up(i), up(i + 1)], [bot, dn(i), dn(i + 1)], [up(i), up(i + 1), dn(i)], [up(i + 1), dn(i + 1), dn(i)])
        }
        ed.forEach(([a, b]) => tube(F, Math.round(nf(0.34) / ed.length), a, b, 0.005, 0.95, 0))
        fa.forEach(([a, b, c], i) => tri(F, Math.round(nf(0.3) / fa.length), a, b, c, i % 3 === 0 ? 0.34 : 0.22, 0))
        const S = 0.46
        ed.forEach(([a, b]) => tube(F, Math.round(nf(0.06) / ed.length), a.map(x => x * S), b.map(x => x * S), 0.004, 0.55, 0))
        blob(F, nf(0.05), [0, 0, 0], 0.26, 0.6, 0)
        for (let i = 0; i < 7; i++) {
          const a = (i * TAU) / 7
          const y = rr(-0.6, 0.6)
          const c = [1.05 * Math.cos(a), y, 1.05 * Math.sin(a)]
          const k = rr(0.05, 0.09)
          const Q = [[0, k * 1.6, 0], [k, -k * 0.5, 0], [-k * 0.5, -k * 0.5, k * 0.9], [-k * 0.5, -k * 0.5, -k * 0.9]].map(p => [p[0] + c[0], p[1] + c[1], p[2] + c[2]])
          ;[[0, 1], [0, 2], [0, 3], [1, 2], [2, 3], [3, 1]].forEach(([a_, b_]) => tube(F, nf(0.0016), Q[a_], Q[b_], 0.003, 0.8, 1))
        }
        return done(F, { tilt: 0.1, spd: 0.18, size: 1.2, fq: 2.8, cl: 0.45, parts: [{ a: [0, 1, 0], c: [0, 0, 0], spd: -0.22 }] })
      },
      galaxy() {
        const F = former()
        const flat = p => [p[0], p[1] * 0.42, p[2]]
        blob(F, nf(0.12), [0, 0, 0], 0.24, 0.95, 0, flat)
        for (let i = 0; i < nf(0.56); i++) {
          const arm = i % 2
          const t = Math.pow(rand(), 0.85)
          const th = t * 6.2
          const r = 0.12 * Math.exp(0.37 * th)
          const sp = 0.04 + 0.13 * t
          const a = th + arm * Math.PI
          const g = () => (rand() + rand() + rand() - 1.5) * 0.8
          F.put([r * Math.cos(a) + g() * sp, g() * (0.05 * (1 - t) + 0.012), r * Math.sin(a) + g() * sp], 0.32 + 0.6 * (1 - t) * rand(), 0)
        }
        for (let i = 0; i < 46; i++) {
          const arm = i % 2
          const t = rr(0.15, 0.95)
          const th = t * 6.2
          const r = 0.12 * Math.exp(0.37 * th)
          const a = th + arm * Math.PI
          blob(F, nf(0.0016), [r * Math.cos(a), 0, r * Math.sin(a)], 0.035, 1, 0)
        }
        for (let i = 0; i < nf(0.16); i++) {
          const r = 1.3 * Math.sqrt(rand())
          const a = rand() * TAU
          F.put([r * Math.cos(a), (rand() - 0.5) * 0.03, r * Math.sin(a)], 0.12, 0)
        }
        return done(F, { tilt: 1.02, spd: 0.07, size: 1.3, fq: 3, cl: 0.5, js: 0.03 })
      },
      terrain() {
        const F = former()
        const S = 1.15
        const PK = [[-0.45, 0.35, 0.62, 0.28], [0.35, -0.25, 0.85, 0.3], [0.58, 0.5, 0.42, 0.22], [-0.32, -0.55, 0.4, 0.25], [0.05, 0.08, 0.28, 0.5]]
        const hgt = (x, z) => {
          let h = 0
          for (const [px, pz, a, w] of PK) h += a * Math.exp(-((x - px) ** 2 + (z - pz) ** 2) / (w * w))
          return h * 0.8 + 0.025 * Math.sin(x * 7) * Math.cos(z * 6)
        }
        const G = 26
        const per = nf(0.62) / (2 * G)
        for (let l = 0; l < G; l++) {
          const f = -S + (2 * S * l) / (G - 1)
          for (let i = 0; i < per; i++) {
            const x = rr(-S, S)
            const y = hgt(x, f)
            F.put([x, y - 0.36, f], 0.18 + 0.8 * clamp(y / 0.72), 0)
          }
          for (let i = 0; i < per; i++) {
            const z = rr(-S, S)
            const y = hgt(f, z)
            F.put([f, y - 0.36, z], 0.18 + 0.8 * clamp(y / 0.72), 0)
          }
        }
        PK.slice(0, 4).forEach(([px, pz]) => {
          const y = hgt(px, pz) - 0.36
          tube(F, nf(0.016), [px, y, pz], [px, y + 0.42, pz], 0.003, 0.7, 0)
          blob(F, nf(0.006), [px, y + 0.42, pz], 0.035, 1, 0)
        })
        for (let i = 0; i < nf(0.1); i++) F.put([rr(-S, S), -0.42, rr(-S, S)], 0.1, 0)
        return done(F, { tilt: 0.5, yaw0: 0.42, spd: 0.06, size: 1.25, fq: 2.2, cl: 0.35 })
      },
      orb() {
        const F = former()
        sph(F, nf(0.5), [0, 0, 0], 1, 0.55, 0)
        blob(F, nf(0.25), [0, 0, 0], 0.92, 0.22, 0)
        arc(F, nf(0.1), 1.02, 0, TAU, null, 0.7, 0)
        blob(F, nf(0.05), [0, 0, 0], 0.22, 0.9, 0)
        return done(F, { tilt: 0.3, spd: 0.16, size: 1.05 })
      },
      cloud() {
        const F = former()
        for (let i = 0; i < NF; i++) {
          const z = rand() * 2 - 1
          const a = rand() * TAU
          const s = Math.sqrt(1 - z * z)
          const q = Math.pow(rand(), 0.45)
          F.put([2.9 * q * s * Math.cos(a), 1.7 * q * z, 1.9 * q * s * Math.sin(a)], 0.3, 0)
        }
        return done(F, { spd: 0.02, size: 1, alpha: 0.8, cl: 0 })
      },
    }

    const HERO_WORDS = ['Future', 'Learning']
    const HERO_FONT = ["italic 300 {s}px 'Newsreader','Iowan Old Style',Georgia,serif", "800 {s}px 'Inter','Helvetica Neue',Arial,sans-serif"]
    function heroShape() {
      const lines = HERO_WORDS
      const W_ = 1600
      const H_ = 420
      const F = former()
      const lay = []
      lines.forEach((str, li) => {
        const cv = document.createElement('canvas')
        cv.width = W_
        cv.height = H_
        const g = cv.getContext('2d', { willReadFrequently: true })
        const fs = 300
        g.fillStyle = '#000'
        g.fillRect(0, 0, W_, H_)
        g.fillStyle = '#fff'
        g.font = HERO_FONT[li % 2].replace('{s}', fs)
        g.textBaseline = 'alphabetic'
        const tw = g.measureText(str).width
        g.fillText(str, 40, H_ * 0.74)
        const d = g.getImageData(0, 0, W_, H_).data
        const ins = []
        const edge = []
        for (let y = 1; y < H_ - 1; y++) {
          for (let x = 1; x < W_ - 1; x++) {
            const i = (y * W_ + x) * 4
            if (d[i] < 128) continue
            ins.push(x, y)
            if (d[i - 4] < 128 || d[i + 4] < 128 || d[i - W_ * 4] < 128 || d[i + W_ * 4] < 128) edge.push(x, y)
          }
        }
        lay.push({ ins, edge, tw, fs })
      })
      const L1 = lay[1] || lay[0]
      const sc = 1.9 / Math.max(1, L1.tw)
      const base = [[-0.95, 0.2, -0.3, 0.4, 0.62], [0.95 - L1.tw * sc, -0.38, 0.06, 0.6, 0.98]]
      lay.forEach((l, li) => {
        const ni = l.ins.length / 2
        const ne = l.edge.length / 2
        const n = Math.round(NF * (lines.length > 1 ? base[li][3] : 1))
        const [ox, oy, oz, , br] = lines.length > 1 ? base[li] : [(-l.tw * sc) / 2, -0.1, 0, 1, 0.8]
        if (!ni) return
        for (let i = 0; i < n; i++) {
          const e = ne && rand() < 0.4
          const A = e ? l.edge : l.ins
          const j = Math.floor(rand() * (e ? ne : ni)) * 2
          const x = ox + (A[j] - 40 + rand() - 0.5) * sc
          const y = oy - (A[j + 1] - H_ * 0.74 + rand() - 0.5) * sc
          F.put([x, y, oz + 0.1 * Math.sin(x * 1.7 + li) + (rand() - 0.5) * 0.05], (e ? 0.95 : 0.48 + 0.25 * rand()) * br, 0)
        }
      })
      return done(F, { size: 1, alpha: 1.15, text: true, fq: 3.2, cl: 0.42, js: 0.014 })
    }

    /* =====================================================================================
       GPU Pipeline
       ===================================================================================== */
    const PX = {
      ok: false,
      gl: null,
      cv: glCanvas,
      F: {},
      buf: {},
      q: 1,
      dpr: 1,
      w: 0,
      h: 0,
      half: 1.82,
      drag: { yaw: 0, pitch: 0, vy: 0, on: false, lx: 0, ly: 0 },
      pulse: 0,
      pt0: -9,
      last: null,
      ms: { init: false, x: 0, y: 0, vx: 0, vy: 0, sp: 0, still: 9 },
      push: 0,
      mv: [0, 0],
      dt: 1 / 60,
      st: null,
      cur: 0,
      tfOk: false,
      hdr: false,
      reset: false,
    }
    const RA = new Float32Array(9)
    const RB = new Float32Array(9)
    const UPA = new Float32Array(24)
    const UPC = new Float32Array(24)
    const UBA = new Float32Array(8)
    const UBB = new Float32Array(8)
    const UTR = new Float32Array(TRN * 4)

    function pxProg(gl, vs, fs, vary) {
      const sh = (type, src) => {
        const o = gl.createShader(type)
        gl.shaderSource(o, src)
        gl.compileShader(o)
        if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) {
          console.warn('Particle shader error:', gl.getShaderInfoLog(o))
          return null
        }
        return o
      }
      const a = sh(gl.VERTEX_SHADER, vs)
      const b = sh(gl.FRAGMENT_SHADER, fs)
      if (!a || !b) return null
      const p = gl.createProgram()
      gl.attachShader(p, a)
      gl.attachShader(p, b)
      if (vary) gl.transformFeedbackVaryings(p, vary, gl.INTERLEAVED_ATTRIBS)
      gl.linkProgram(p)
      if (!gl.getProgramParameter(p, gl.LINK_STATUS)) {
        console.warn('Particle program error:', gl.getProgramInfoLog(p))
        return null
      }
      const U = {}
      const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS)
      for (let i = 0; i < n; i++) {
        const nm = gl.getActiveUniform(p, i).name.replace(/\[0\]$/, '')
        U[nm] = gl.getUniformLocation(p, nm)
      }
      p.U = U
      return p
    }

    function pxInit() {
      let gl = null
      try {
        gl = glCanvas.getContext('webgl2', { antialias: false, alpha: false, premultipliedAlpha: false, powerPreference: 'high-performance' })
      } catch { /* ignore */ }
      if (!gl) return false
      PX.gl = gl
      PX.pp = pxProg(gl, PVS, PFS)
      PX.qp = pxProg(gl, QVS, QFS)
      if (!PX.pp || !PX.qp) return false
      PX.cp = pxProg(gl, QVS, CFS)
      PX.hdr = Boolean(PX.cp && (gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float')))
      PX.up = pxProg(gl, UVS, UFS, ['oD', 'oV'])
      if (PX.up) {
        PX.st = [0, 1].map(() => {
          const b = gl.createBuffer()
          gl.bindBuffer(gl.ARRAY_BUFFER, b)
          gl.bufferData(gl.ARRAY_BUFFER, PN * 24, gl.DYNAMIC_COPY)
          return b
        })
        gl.bindBuffer(gl.ARRAY_BUFFER, null)
        PX.tfo = gl.createTransformFeedback()
        PX.tfOk = true
      }
      PX.vao = gl.createVertexArray()
      gl.bindVertexArray(PX.vao)
      gl.enableVertexAttribArray(0)
      gl.enableVertexAttribArray(1)
      gl.bindVertexArray(null)
      PX.evao = gl.createVertexArray()
      for (const k in PX.F) pxUpload(k)
      return true
    }

    function pxUpload(k) {
      const gl = PX.gl
      if (!gl || !PX.F[k]) return
      const b = PX.buf[k] || (PX.buf[k] = gl.createBuffer())
      gl.bindBuffer(gl.ARRAY_BUFFER, b)
      gl.bufferData(gl.ARRAY_BUFFER, PX.F[k].P, gl.STATIC_DRAW)
      gl.bindBuffer(gl.ARRAY_BUFFER, null)
    }

    function pxTarget() {
      const gl = PX.gl
      if (!PX.hdr) return false
      const W = PX.cv.width
      const H = PX.cv.height
      if (!W || !H) return false
      if (PX.rtW === W && PX.rtH === H) return true
      if (!PX.rt) {
        PX.rt = gl.createTexture()
        PX.fb = gl.createFramebuffer()
      }
      gl.bindTexture(gl.TEXTURE_2D, PX.rt)
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, W, H, 0, gl.RGBA, gl.HALF_FLOAT, null)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
      gl.bindFramebuffer(gl.FRAMEBUFFER, PX.fb)
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, PX.rt, 0)
      const ok = gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE
      gl.bindFramebuffer(gl.FRAMEBUFFER, null)
      gl.bindTexture(gl.TEXTURE_2D, null)
      if (!ok) {
        PX.hdr = false
        return false
      }
      const hw = Math.max(8, Math.ceil(W / 4))
      const hh = Math.max(8, Math.ceil(H / 4))
      if (!PX.hz) {
        PX.hz = gl.createTexture()
        PX.hfb = gl.createFramebuffer()
      }
      gl.bindTexture(gl.TEXTURE_2D, PX.hz)
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, hw, hh, 0, gl.RGBA, gl.HALF_FLOAT, null)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
      gl.bindFramebuffer(gl.FRAMEBUFFER, PX.hfb)
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, PX.hz, 0)
      const ok2 = gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE
      gl.bindFramebuffer(gl.FRAMEBUFFER, null)
      gl.bindTexture(gl.TEXTURE_2D, null)
      if (!ok2) {
        PX.hdr = false
        return false
      }
      PX.hw = hw
      PX.hh = hh
      PX.rtW = W
      PX.rtH = H
      return true
    }

    function shape(k) {
      if (!PX.F[k]) {
        if (k === 'hero') {
          if (!PX.F.hero) return shape('nine')
        } else {
          PX.F[k] = SHP[k]()
          pxUpload(k)
        }
      }
      return k
    }
    const SHP_Q = ['nine', 'core', 'helix', 'network', 'cube', 'mobius', 'links', 'crystal', 'galaxy', 'terrain', 'orb']
    let idleTimer = 0
    function buildLater() {
      if (destroyed) return
      const next = SHP_Q.find(k => !PX.F[k])
      if (!next) return
      shape(next)
      if (root.requestIdleCallback) idleTimer = root.requestIdleCallback(buildLater, { timeout: 400 })
      else idleTimer = setTimeout(buildLater, 60)
    }

    function pxFit() {
      PX.w = getW()
      PX.h = getH()
      PX.dpr = Math.min(root.devicePixelRatio || 1, 2) * PX.q
      if (PX.cv) {
        PX.cv.width = Math.max(1, Math.round(PX.w * PX.dpr))
        PX.cv.height = Math.max(1, Math.round(PX.h * PX.dpr))
      }
    }

    const toW = (x, y) => [((x - PX.w / 2) / Math.max(1, PX.h / 2)) * PX.half, -((y - PX.h / 2) / Math.max(1, PX.h / 2)) * PX.half]

    function at(f, x, y, r, t, o) {
      o = o || {}
      const m = PX.F[f].meta
      const mv = reduced ? 0 : 1
      const px = TOUCH ? 0 : HS.mxs
      const py = TOUCH ? 0 : HS.mys
      const yaw = (m.yaw0 || 0) + (m.sway ? Math.sin(t * m.spd) * m.sway : t * (m.spd || 0)) * mv + PX.drag.yaw + (px * (m.text ? 0.22 : 0.18) + Math.sin(t * 0.3) * 0.02) * mv
      const pitch = (m.tilt || 0) + PX.drag.pitch + (py * (m.text ? 0.16 : 0.12) + Math.cos(t * 0.25) * 0.015) * mv
      const al = (m.alpha || 1) * (o.al == null ? 1 : o.al) * (m.text ? 1 : clamp(Math.pow(r / Math.max(1, PX.h * 0.3), 1.1), 0.4, 1.25))
      return { f, x, y, r, al, yaw, pitch }
    }

    function beamTo(ax, ay, tx, ty, slope, str, lenK) {
      const a = toW(ax, ay)
      const b = toW(tx, ty)
      const d = [b[0] - a[0], b[1] - a[1]]
      const L = Math.hypot(d[0], d[1]) || 1
      return [a[0], a[1], d[0] / L, d[1] / L, slope, str, L * (lenK || 1)]
    }
    function lightOn(P, side, hero) {
      const w = PX.w
      const h = PX.h
      if (hero) {
        return {
          b: [beamTo(P.x - P.r * 0.95, -h * 0.25, P.x + P.r * 0.12, P.y + P.r * 0.34, 0.34, 1, 1.12), beamTo(P.x + P.r * 0.95, -h * 0.25, P.x - P.r * 0.18, P.y + P.r * 0.3, 0.32, 0.8, 1.12)],
          pool: [P.x, P.y + P.r * 0.3, P.r * 0.55, 0.14],
        }
      }
      return {
        b: [beamTo(P.x + side * Math.min(w * 0.2, P.r * 1.2), -h * 0.22, P.x, P.y, 0.36, 1, 1.12), beamTo(P.x - side * w * 0.32, -h * 0.3, P.x, P.y, 0.2, 0.4, 1.05)],
        pool: [P.x, P.y, P.r * 0.75, 0.2],
      }
    }
    function mixLight(A, B, k) {
      if (!B || k <= 0) return A
      if (k >= 1) return B
      const m = (a, b) => a.map((v, i) => lerp(v, b[i], k))
      const b = A.b.map((x, i) => {
        const y = m(x, B.b[i])
        const l = Math.hypot(y[2], y[3]) || 1
        y[2] /= l
        y[3] /= l
        return y
      })
      return { b, pool: m(A.pool, B.pool) }
    }

    function rotM(o, yaw, pitch) {
      const cy = Math.cos(yaw)
      const sy = Math.sin(yaw)
      const c = Math.cos(pitch)
      const s = Math.sin(pitch)
      o[0] = cy
      o[1] = 0
      o[2] = -sy
      o[3] = sy * s
      o[4] = c
      o[5] = cy * s
      o[6] = sy * c
      o[7] = -s
      o[8] = cy * c
    }
    function partsU(f, base) {
      const ps = PX.F[f].meta.parts || []
      for (let i = 0; i < 3; i++) {
        const p = ps[i]
        const o = (base + i) * 4
        if (p) {
          UPA[o] = p.a[0]
          UPA[o + 1] = p.a[1]
          UPA[o + 2] = p.a[2]
          UPA[o + 3] = reduced ? 0 : p.spd
          UPC[o] = p.c[0]
          UPC[o + 1] = p.c[1]
          UPC[o + 2] = p.c[2]
          UPC[o + 3] = p.amp || 0
        } else {
          UPA[o] = 0
          UPA[o + 1] = 1
          UPA[o + 2] = 0
          UPA[o + 3] = 0
          UPC[o] = UPC[o + 1] = UPC[o + 2] = UPC[o + 3] = 0
        }
      }
    }

    function common(U, S, t) {
      const gl = PX.gl
      const A = S.a
      const B = S.b || S.a
      const k = S.b ? S.k : 0
      const wa = toW(A.x, A.y)
      const wb = toW(B.x, B.y)
      const sa = (A.r / Math.max(1, PX.h / 2)) * PX.half / (PX.F[A.f].meta.size || 1)
      const sb = (B.r / Math.max(1, PX.h / 2)) * PX.half / (PX.F[B.f].meta.size || 1)
      gl.uniformMatrix3fv(U.uRA, false, RA)
      gl.uniformMatrix3fv(U.uRB, false, RB)
      gl.uniform4f(U.uOA, wa[0], wa[1], 0, sa)
      gl.uniform4f(U.uOB, wb[0], wb[1], 0, sb)
      gl.uniform4fv(U.uPA, UPA)
      gl.uniform4fv(U.uPC, UPC)
      gl.uniform1f(U.uK, k)
      gl.uniform1f(U.uT, reduced ? 0 : t)
      gl.uniform1f(U.uNF, NF)
      gl.uniform1f(U.uFold, S.fold || 0)
      gl.uniform1f(U.uSpread, S.spread || 0)
    }

    function bindShapes(A, B) {
      const gl = PX.gl
      gl.bindBuffer(gl.ARRAY_BUFFER, PX.buf[A])
      gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 16, 0)
      gl.bindBuffer(gl.ARRAY_BUFFER, PX.buf[B])
      gl.vertexAttribPointer(1, 4, gl.FLOAT, false, 16, 0)
    }

    function pxDraw(S, t) {
      const gl = PX.gl
      if (!gl || !PX.w || !PX.h) return
      PX.last = S
      const A = S.a
      const B = S.b || S.a
      rotM(RA, A.yaw, A.pitch)
      rotM(RB, B.yaw, B.pitch)
      partsU(A.f, 0)
      partsU(B.f, 3)
      gl.bindVertexArray(PX.vao)
      bindShapes(A.f, B.f)

      // 1. Transform Feedback wake
      if (PX.push > 1e-5) PX.wakeT = t
      const awake = PX.tfOk && t - (PX.wakeT || -9) < 3.5
      if (awake && PX.idle) {
        PX.reset = true
        PX.idle = false
      }
      if (awake) {
        const cur = PX.st[PX.cur]
        const nxt = PX.st[1 - PX.cur]
        const U = PX.up.U
        gl.useProgram(PX.up)
        common(U, S, t)
        gl.uniform4fv(U.uTr, UTR)
        gl.uniform2f(U.uMv, PX.mv[0], PX.mv[1])
        gl.uniform1f(U.uPush, reduced ? 0 : PX.push)
        gl.uniform1f(U.uDt, PX.dt)
        gl.uniform1f(U.uReset, PX.reset ? 1 : 0)
        PX.reset = false
        gl.bindBuffer(gl.ARRAY_BUFFER, cur)
        gl.enableVertexAttribArray(2)
        gl.enableVertexAttribArray(3)
        gl.vertexAttribPointer(2, 3, gl.FLOAT, false, 24, 0)
        gl.vertexAttribPointer(3, 3, gl.FLOAT, false, 24, 12)
        gl.bindTransformFeedback(gl.TRANSFORM_FEEDBACK, PX.tfo)
        gl.bindBufferBase(gl.TRANSFORM_FEEDBACK_BUFFER, 0, nxt)
        gl.enable(gl.RASTERIZER_DISCARD)
        gl.beginTransformFeedback(gl.POINTS)
        gl.drawArrays(gl.POINTS, 0, PN)
        gl.endTransformFeedback()
        gl.disable(gl.RASTERIZER_DISCARD)
        gl.bindBufferBase(gl.TRANSFORM_FEEDBACK_BUFFER, 0, null)
        gl.bindTransformFeedback(gl.TRANSFORM_FEEDBACK, null)
        gl.bindBuffer(gl.ARRAY_BUFFER, nxt)
        gl.vertexAttribPointer(2, 3, gl.FLOAT, false, 24, 0)
        gl.disableVertexAttribArray(3)
        PX.cur = 1 - PX.cur
      } else {
        gl.disableVertexAttribArray(2)
        gl.disableVertexAttribArray(3)
        gl.vertexAttrib3f(2, 0, 0, 0)
        PX.idle = true
      }

      // 2. Spotlight haze & grains
      const hdr = pxTarget()
      const L = S.light
      const lk = S.lightK == null ? 1 : S.lightK
      L.b.forEach((b, i) => {
        UBA[i * 4] = b[0]
        UBA[i * 4 + 1] = b[1]
        UBA[i * 4 + 2] = b[2]
        UBA[i * 4 + 3] = b[3]
        UBB[i * 4] = b[4]
        UBB[i * 4 + 1] = b[5] * lk
        UBB[i * 4 + 2] = b[6]
        UBB[i * 4 + 3] = 0
      })
      const asp = PX.w / Math.max(1, PX.h)
      const pw = toW(L.pool[0], L.pool[1])
      let U = PX.qp.U
      gl.useProgram(PX.qp)
      gl.uniform1f(U.uHalf, PX.half)
      gl.uniform1f(U.uAsp, asp)
      gl.uniform1f(U.uT, t)
      if (DARK) gl.uniform3f(U.uCol, 0.1, 0.11, 0.24)
      else gl.uniform3f(U.uCol, 0.24, 0.34, 0.68)
      gl.uniform4fv(U.uBA, UBA)
      gl.uniform4fv(U.uBB, UBB)
      gl.uniform4f(U.uPool, pw[0], pw[1], (L.pool[2] / Math.max(1, PX.h / 2)) * PX.half, L.pool[3] * lk)
      gl.bindVertexArray(PX.evao)
      if (hdr) {
        gl.bindFramebuffer(gl.FRAMEBUFFER, PX.hfb)
        gl.viewport(0, 0, PX.hw, PX.hh)
        gl.disable(gl.BLEND)
        gl.drawArrays(gl.TRIANGLES, 0, 3)
      }
      gl.bindFramebuffer(gl.FRAMEBUFFER, hdr ? PX.fb : null)
      gl.viewport(0, 0, PX.cv.width, PX.cv.height)
      if (hdr) {
        gl.clearColor(0, 0, 0, 0)
        gl.clear(gl.COLOR_BUFFER_BIT)
        gl.enable(gl.BLEND)
        gl.blendFunc(gl.ONE, gl.ONE)
      } else {
        if (DARK) {
          gl.clearColor(0.027, 0.031, 0.051, 1)
          gl.clear(gl.COLOR_BUFFER_BIT)
          gl.enable(gl.BLEND)
          gl.blendFunc(gl.ONE, gl.ONE)
          gl.drawArrays(gl.TRIANGLES, 0, 3)
        } else {
          gl.clearColor(0.957, 0.965, 0.984, 1)
          gl.clear(gl.COLOR_BUFFER_BIT)
          gl.enable(gl.BLEND)
          gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
        }
      }

      gl.bindVertexArray(PX.vao)
      U = PX.pp.U
      gl.useProgram(PX.pp)
      common(U, S, t)
      gl.uniform4fv(U.uBA, UBA)
      gl.uniform4fv(U.uBB, UBB)
      gl.uniform1f(U.uPx, PX.dpr)
      gl.uniform1f(U.uSz, isPhone() ? 2.5 : DARK ? 2.4 : 2.55)
      gl.uniform1f(U.uAsp, asp)
      gl.uniform1f(U.uHalf, PX.half)
      gl.uniform1f(U.uBD, 1.15)
      gl.uniform1f(U.uAlA, A.al)
      gl.uniform1f(U.uAlB, B.al)
      gl.uniform1f(U.uAmb, DARK ? (hdr ? 0.26 : 0.18) : hdr ? 0.42 : 0.34)
      gl.uniform1f(U.uBoost, DARK ? (hdr ? 2.3 : 1.4) : hdr ? 2.1 : 1.25)
      gl.uniform1f(U.uFade, S.fade || 0)
      gl.uniform1f(U.uDark, DARK ? 1 : 0)
      const pt = t - PX.pt0
      gl.uniform1f(U.uPulse, PX.pulse * Math.exp(-pt * 1.1))
      gl.uniform1f(U.uPulseT, pt)
      gl.uniform1f(U.uFoc, 5)
      gl.uniform1f(U.uApt, 0.26)
      gl.drawArrays(gl.POINTS, 0, PN)
      gl.bindVertexArray(null)

      // 3. Composite pass (Dark HDR tone mapping / Light Beer-Lambert ink absorption)
      if (hdr) {
        gl.bindFramebuffer(gl.FRAMEBUFFER, null)
        gl.disable(gl.BLEND)
        U = PX.cp.U
        gl.useProgram(PX.cp)
        gl.activeTexture(gl.TEXTURE1)
        gl.bindTexture(gl.TEXTURE_2D, PX.hz)
        gl.activeTexture(gl.TEXTURE0)
        gl.bindTexture(gl.TEXTURE_2D, PX.rt)
        gl.uniform1i(U.uTex, 0)
        gl.uniform1i(U.uHaze, 1)
        gl.uniform1f(U.uExp, DARK ? 1.55 : 1.45)
        gl.uniform1f(U.uDark, DARK ? 1 : 0)
        if (DARK) gl.uniform3f(U.uBg, 0.027, 0.031, 0.051)
        else gl.uniform3f(U.uBg, 0.957, 0.965, 0.984)
        gl.uniform1f(U.uHalf, PX.half)
        gl.uniform1f(U.uAsp, asp)
        gl.bindVertexArray(PX.evao)
        gl.drawArrays(gl.TRIANGLES, 0, 3)
        gl.bindVertexArray(null)
        gl.bindTexture(gl.TEXTURE_2D, null)
        gl.activeTexture(gl.TEXTURE1)
        gl.bindTexture(gl.TEXTURE_2D, null)
        gl.activeTexture(gl.TEXTURE0)
      }
    }

    function pxPointer(dt) {
      const M = PX.ms
      const P = HS.ptr
      PX.dt = dt
      if (!P || TOUCH) {
        PX.push *= Math.exp(-dt * 6)
        for (let i = 0; i < TRN; i++) UTR[i * 4 + 2] *= Math.exp(-dt * 5)
        return
      }
      const w = toW(P[0], P[1])
      if (!M.init) {
        M.init = true
        M.x = w[0]
        M.y = w[1]
        for (let i = 0; i < TRN; i++) {
          UTR[i * 4] = w[0]
          UTR[i * 4 + 1] = w[1]
          UTR[i * 4 + 2] = 0
        }
      }
      const invDt = 1 / Math.max(dt, 1 / 240)
      const vx = (w[0] - M.x) * invDt
      const vy = (w[1] - M.y) * invDt
      M.x = w[0]
      M.y = w[1]
      M.vx = lerp(M.vx, vx, 0.3)
      M.vy = lerp(M.vy, vy, 0.3)
      const sp = Math.hypot(M.vx, M.vy)
      M.still = sp < 0.2 ? M.still + dt : 0
      M.sp += (sp - M.sp) * (sp > M.sp ? 0.3 : 0.1)
      const tf_ = Math.min(1, M.sp / 2.4)
      const R = 0.4 * (0.12 + 0.88 * tf_)
      for (let i = TRN - 1; i > 0; i--) {
        UTR[i * 4] = UTR[(i - 1) * 4]
        UTR[i * 4 + 1] = UTR[(i - 1) * 4 + 1]
        UTR[i * 4 + 2] = UTR[(i - 1) * 4 + 2]
      }
      UTR[0] = w[0]
      UTR[1] = w[1]
      UTR[2] = R
      const pull = (1 - Math.min(1, tf_ * 2.5)) * 0.4
      if (pull > 0.01) {
        for (let i = 1; i < TRN; i++) {
          UTR[i * 4] += (w[0] - UTR[i * 4]) * pull
          UTR[i * 4 + 1] += (w[1] - UTR[i * 4 + 1]) * pull
          UTR[i * 4 + 2] += (R - UTR[i * 4 + 2]) * pull
        }
      }
      PX.push = (0.001 + 0.0062 * tf_) * (1 - ss(0.2, 0.8, M.still))
      PX.mv[0] = M.vx
      PX.mv[1] = M.vy
    }

    /* =====================================================================================
       Page State & Navigation
       ===================================================================================== */
    let VIEW = 'home'
    let busy = false
    let paused = false
    let destroyed = false
    let rafId = 0
    const CS = { id: null, b: null }
    const HS = { mx: 0, my: 0, mxs: 0, mys: 0, ptr: null, ui: false }
    const TRX = { on: false, k: 1, from: null, light: null, started: false }
    const HM = { stops: [], i: 0, endC: 0, dot: null, hot: null, idxTop: 1e9 }
    let HR = {}
    let CR = {}

    const nextOf = id => CENTRES[(CENTRES.findIndex(c => c.id === id) + 1) % CENTRES.length]
    const shapeOf = id => (THEMES[id] && SHP[THEMES[id].shape] ? THEMES[id].shape : 'orb')
    const scrollToY = y => scroller.scrollTo({ top: Math.max(0, y), behavior: reduced ? 'auto' : 'smooth' })

    function footerHTML() {
      return `<footer class="flc4-foot"><nav class="flc4-mono"><span>${esc(school.name || '内蒙古大学')}</span><span>${esc(school.college || '生命科学学院')}</span><span>${esc(school.major || '生物制造专业')}</span></nav><span class="flc4-mono">${esc(school.tagline || '未来学习中心')}</span></footer>`
    }

    function modRows(c) {
      return `<ol class="flc4-ps__mods">${c.mods
        .map(
          (m, j) =>
            `<li><button type="button" data-flc4-live="${esc(m.liveTab || c.liveTab || 'talent')}" data-flc4-cid="${esc(c.id)}" data-flc4-mod="${j}"><span class="flc4-mono">${pad(j + 1)}</span><strong>${esc(m.n)}</strong><span class="flc4-st flc4-mono is-on">立即进入</span><span class="flc4-ar" aria-hidden="true">→</span><span class="flc4-d"><span>${esc(m.d)}</span></span></button></li>`
        )
        .join('')}</ol>`
    }

    function buildHome() {
      const v = $('[data-flc4-view="home"]')
      const n = CENTRES.length
      const sec = (i, key, art, copy) =>
        `<section class="flc4-ps ${i % 2 ? 'flc4-ps--r' : 'flc4-ps--l'}" data-flc4-stop="${key}"><div class="flc4-ps__art" data-flc4-slot>${art}</div><div class="flc4-ps__copy" data-flc4-rv>${copy}</div></section>`
      v.innerHTML = `<section class="flc4-ph" data-flc4-stop="hero" data-flc4-hero>
          <h1 class="flc4-ph__h">${esc(school.name || '内蒙古大学')} · 未来学习中心</h1>
          <div class="flc4-ph__foot">
            <p class="flc4-mono flc4-rise">${esc(school.name || '内蒙古大学')} · ${esc(school.major || '生物制造专业')}</p>
            <p class="flc4-ph__t flc4-rise">学有所图，行至<em>未来</em>。</p>
            <p class="flc4-ph__s flc4-rise" ${inlineAttrs('particle:hero:desc', `${COUNT_CN}大中心，一张图看懂专业、学好课程、连通产业。`, { editing: isEditing, multiline: true, label: '编辑门户副标题' })}>${esc(getSavedText('particle:hero:desc', `${COUNT_CN}大中心，一张图看懂专业、学好课程、连通产业。`))}</p>
          </div>
        </section>
        ${CENTRES.map((c, i) => {
          const th = THEMES[c.id] || {}
          return sec(
            i + 1,
            c.id,
            `<p class="flc4-ps__cap flc4-mono"><i></i>${esc(th.name || '')}${th.line ? ` · ${esc(th.line)}` : ''}</p>`,
            `<p class="flc4-kick flc4-mono"><i></i>${c.no} / ${pad(n)} · ${GN[c.group]}</p>
             <h2 class="flc4-ps__t">${esc(c.name)}</h2>
             <p class="flc4-ps__say" ${inlineAttrs(`particle:centre:${c.id}:say`, c.defaultSay, { editing: isEditing, label: `编辑${c.name}导语` })}>${c.say === c.defaultSay ? emph(esc(c.say)) : esc(c.say)}</p>
             <p class="flc4-b" ${inlineAttrs(`particle:centre:${c.id}:line`, c.defaultLine, { editing: isEditing, multiline: true, label: `编辑${c.name}简介` })}>${esc(c.line)}</p>
             ${modRows(c)}
             <div class="flc4-ps__actions">
               <button class="flc4-go" type="button" data-flc4-go="${c.id}">了解${esc(c.name)}<span>→</span></button>
               <button class="flc4-pill" type="button" data-flc4-live="${esc(c.liveTab)}" data-flc4-cid="${c.id}">进入业务工作台</button>
             </div>`
          )
        }).join('')}
        <section class="flc4-pe" data-flc4-stop="end">
          <div class="flc4-pe__orb" data-flc4-slot></div>
          <div class="flc4-pe__c" data-flc4-rv>
            <h2 class="flc4-h2">${COUNT_CN}个中心，汇成<em>一个起点</em>。</h2>
            <p class="flc4-b">点击任意中心模块，或从这里开启专业学习之旅。</p>
            <div class="flc4-fin__w">${esc(school.name || '内蒙古大学')} · 未来学习中心<i class="flc4-gdot" data-flc4-gdot></i></div>
            <div class="flc4-pills"><button class="flc4-pill flc4-pill--fill" type="button" data-flc4-live="${esc(DEFAULT_START.liveTab)}" data-flc4-cid="${esc(DEFAULT_START.id)}">开始学习</button><button class="flc4-pill" type="button" data-flc4-menu-open>浏览${COUNT_CN}大中心</button></div>
          </div>
        </section>
        ${footerHTML()}`
      HM.stops = $$('[data-flc4-stop]', v).map((node, i) => {
        const k = node.dataset.flc4Stop
        return { k, el: node, slot: $('[data-flc4-slot]', node), side: i % 2 ? 1 : -1, f: k === 'hero' ? 'hero' : k === 'end' ? 'orb' : shapeOf(k) }
      })
      HR = { hero: $('[data-flc4-hero]', v), foot: $('.flc4-foot', v), gdot: $('[data-flc4-gdot]', v) }
    }

    function measureHome() {
      const vh = getH()
      const y = scroller.scrollTop
      const sRect = scroller.getBoundingClientRect()
      const rRect = el.getBoundingClientRect()
      if (HR.hero) HR.hero.style.height = vh + 'px'
      HM.stops.forEach((s, i) => {
        const r = s.el.getBoundingClientRect()
        s.top = r.top - sRect.top + y
        s.hgt = r.height
        s.ys = i === 0 ? 0 : Math.max(0, s.top + s.hgt / 2 - vh / 2)
        if (s.slot) {
          const q = s.slot.getBoundingClientRect()
          s.sx = q.left - rRect.left + q.width / 2
          s.rel = q.top - sRect.top + y - s.top + q.height / 2
          s.r = Math.min(q.width, q.height) * (s.k === 'end' ? 0.4 : 0.44)
        }
      })
      for (let i = 1; i < HM.stops.length; i++) if (HM.stops[i].ys <= HM.stops[i - 1].ys) HM.stops[i].ys = HM.stops[i - 1].ys + 1
      if (HR.gdot) {
        const q = HR.gdot.getBoundingClientRect()
        HM.dot = [q.left - rRect.left + q.width / 2, q.top - sRect.top + y + q.height / 2, q.width || 6]
      }
      HM.idxTop = HR.foot ? HR.foot.getBoundingClientRect().top - sRect.top + y : 1e9
    }

    function stopAt(s, y, t) {
      const vh = PX.h
      const w = PX.w
      const ph = isPhone()
      if (s.k === 'hero') {
        const f = PX.F.hero ? 'hero' : shape('nine')
        return at(f, w / 2, vh * (ph ? 0.4 : 0.43) - (y - s.ys) * 0.3, PX.F.hero ? Math.min(w * (ph ? 0.44 : 0.37), 680, vh * 0.72) : Math.min(w, vh) * 0.3, t)
      }
      const live = s.top - y + s.rel
      const rest = vh / 2 - s.hgt / 2 + s.rel
      return at(shape(s.f), s.sx, ph ? live : rest + (live - rest) * 0.14, s.r, t)
    }

    function homeState(t) {
      const y = scroller.scrollTop
      const st = HM.stops
      if (!st.length || st[0].ys == null) return null
      let i = 0
      while (i < st.length - 1 && y >= st[i + 1].ys) i++
      const A = st[i]
      const B = st[i + 1]
      const f = B ? clamp((y - A.ys) / Math.max(1, B.ys - A.ys)) : 0
      const k = B ? ss(0.2, 0.8, f) : 0
      const pa = stopAt(A, y, t)
      const pb = B && k > 0 ? stopAt(B, y, t) : null
      const S = { a: pa, b: pb, k, light: mixLight(lightOn(pa, A.side, A.k === 'hero'), pb ? lightOn(pb, B.side, B.k === 'hero') : null, k) }
      HM.endC = 0
      if (!B && A.k === 'end' && HM.dot) {
        const c = ss(0.02, 0.5, (y - A.ys) / Math.max(1, PX.h))
        pa.x = lerp(pa.x, HM.dot[0], c)
        pa.y = lerp(pa.y, HM.dot[1] - y, c)
        pa.r = lerp(pa.r, HM.dot[2] * 0.7, c)
        pa.al *= 1 - c * 0.92
        S.lightK = 1 - c * 0.8
        HM.endC = c
      }
      HM.i = k < 0.5 ? i : i + 1
      return S
    }

    let spinCurText = ''
    function spinText(s) {
      if (!spinEl || spinCurText === s) return
      spinCurText = s
      const tp = $('textPath', spinEl)
      if (tp) tp.textContent = s
    }

    function homeOverlays() {
      const y = scroller.scrollTop
      const hero = HM.i === 0
      spinText(hero ? '向下滚动 · SCROLL · 向下滚动 · SCROLL · ' : '拖动旋转 · DRAG TO TURN · 拖动旋转 · DRAG · ')
      const lastStop = HM.stops[HM.stops.length - 1]
      put(spinEl, 'opacity', y > (lastStop ? lastStop.ys - getH() * 0.4 : 1e9) || (TOUCH && !hero) ? '0' : '1')
      if (HR.gdot) put(HR.gdot, 'opacity', ss(0.45, 0.95, HM.endC).toFixed(3))
      hdr.classList.toggle('is-solid', y > 80)
    }

    /* =====================================================================================
       360-Dot Panorama Hub (专业全景枢纽)
       ===================================================================================== */
    const HD = { on: false, N: 360, host: null, cv: hubCanvas, g: hubCanvas.getContext('2d'), dpr: 1, r: 2.4, stops: [], el: {}, pal: null, mode: '', cj: [], np: 0, P: 0, hn: -1, w: 0, h: 0 }
    const HMONO = "'IBM Plex Mono',ui-monospace,'PingFang SC','Microsoft YaHei',monospace"
    const HSERIF = "'Newsreader','Noto Serif SC','Songti SC',serif"

    ;(function hubSeed() {
      const N = HD.N
      let s = 7
      const r = () => (s = (s * 16807) % 2147483647) / 2147483647
      HD.del = new Float32Array(N)
      HD.sd = new Float32Array(N * 3)
      for (let i = 0; i < N; i++) {
        HD.del[i] = r()
        HD.sd[i * 3] = r()
        HD.sd[i * 3 + 1] = r()
        HD.sd[i * 3 + 2] = r()
      }
      const q = 0.58
      const pts = []
      for (let n = 0; n < N; n++) {
        const a = (((n * 2.39996) % TAU) + TAU) % TAU
        pts.push([Math.sqrt(q * q + ((1 - q * q) * (n + 0.5)) / N), a])
      }
      pts.sort((a, b) => ((a[1] + Math.PI / 2) % TAU) - ((b[1] + Math.PI / 2) % TAU))
      HD.ring = pts
      HD.fd = HUB.study.map(sc => runs(N, allot(N, sc.data.map(d => d[1]))))
      const P = HUB.pano
      const nodes = []
      P.cols.forEach(([, ns], c) => ns.forEach((n, j) => nodes.push({ c, j, n })))
      HD.nodes = nodes
      HD.net = runs(N, allot(N, nodes.map(() => 1)))
      const cells = [...Array(N).keys()]
      for (let i = N - 1; i > 0; i--) {
        const j = Math.floor(r() * (i + 1))
        ;[cells[i], cells[j]] = [cells[j], cells[i]]
      }
      const tc = Math.min(N, HUB.team.count.teachers | 0)
      const mc = Math.min(N - tc, HUB.team.count.mentors | 0)
      HD.lit = new Uint8Array(N).fill(6)
      cells.slice(0, tc).forEach(i => (HD.lit[i] = 0))
      cells.slice(tc, tc + mc).forEach(i => (HD.lit[i] = 3))
      HD.tcells = cells.slice(0, tc)
      HD.mcells = cells.slice(tc, tc + mc)
    })()

    const HGLOW = [1, 0, 1, 1, 1, 1, 0]
    function hubPal() {
      const acc = hexRgb(T.accent)
      const g = T.groups
      if (DARK) {
        const ink = [226, 230, 244]
        return [[...acc, 0.95], [...ink, 0.26], [...mixc(acc, ink, 0.42), 0.85], [...hexRgb(g.industry), 0.95], [...hexRgb(g.learn), 0.95], [...hexRgb(g.build), 0.95], [...ink, 0.1]]
      }
      return [[...acc, 0.95], [168, 178, 198, 0.92], [...mixc(acc, [255, 255, 255], 0.45), 0.95], [...hexRgb(g.industry), 0.95], [...hexRgb(g.learn), 0.95], [...hexRgb(g.build), 0.95], [206, 214, 230, 0.92]]
    }
    function hubSprites() {
      return HD.pal.map((c, i) => {
        if (!HGLOW[i]) return null
        const cv = document.createElement('canvas')
        cv.width = cv.height = 64
        const g = cv.getContext('2d')
        const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32)
        const k = DARK ? 1 : 0.65
        const f = a => `rgba(${c[0]},${c[1]},${c[2]},${a})`
        gr.addColorStop(0, f(0.55 * k))
        gr.addColorStop(0.18, f(0.26 * k))
        gr.addColorStop(0.45, f(0.07 * k))
        gr.addColorStop(1, f(0))
        g.fillStyle = gr
        g.fillRect(0, 0, 64, 64)
        return cv
      })
    }

    function hubHTML(c) {
      const S = HUB.study
      const n = S.length
      const P = HUB.pano
      const TM = HUB.team
      const CO = HUB.courses
      const M = i => (c.mods[i] && c.mods[i].n) || ''
      const pf = (p, i) => `<article class="flc4-person" data-flc4-rv>
        <div class="flc4-person__ph">${p.photo ? `<img src="${esc(p.photo)}" alt="${esc(p.name)}" loading="lazy">` : `<canvas data-flc4-portrait="${i}" aria-hidden="true"></canvas>`}</div>
        <h3>${esc(p.name)}</h3>
        <p class="flc4-person__r flc4-mono">${esc(p.role)}</p>
        <p class="flc4-person__bio">${esc(p.bio)}</p>
        ${p.honors ? `<p class="flc4-person__h flc4-mono">${esc(p.honors)}</p>` : ''}
      </article>`
      const all = CO.groups.flatMap(([, l]) => l.map(x => x[0])).concat(CO.more || [])
      const half = Math.ceil(all.length / 2)
      const row = (l, rev) => {
        const s = l.map(x => `<span>${esc(x)}</span><b>·</b>`).join('')
        return `<div class="flc4-hc__row${rev ? ' is-rev' : ''}" aria-hidden="true">${s}${s}</div>`
      }
      return `<section class="flc4-hst" data-flc4-hst aria-label="${esc(M(0))}">
        <div class="flc4-hst__stage" data-flc4-hst-stage><div class="flc4-hst__in">
          <div class="flc4-hst__scenes">${S.map((s, i) => `<article class="flc4-hst__sc" data-flc4-sc>
            <p class="flc4-kick flc4-mono"><i></i>01 · ${esc(M(0))} · ${i + 1} / ${n}</p>
            <p class="flc4-hst__big">${esc(s.big)}${s.unit ? `<small>${esc(s.unit)}</small>` : ''}</p>
            <p class="flc4-hst__t">${emph(s.t)}</p>${s.p ? `<p class="flc4-b">${esc(s.p)}</p>` : ''}</article>`).join('')}</div>
          <div class="flc4-hst__art" data-flc4-slot="study"><span class="flc4-tag flc4-mono">${esc(HUB.note)}</span></div>
        </div><div class="flc4-rail" data-flc4-rail>${S.map(() => '<i></i>').join('')}</div></div>
      </section>
      <section class="flc4-hpn" data-flc4-hpn aria-label="${esc(M(1))}">
        <div class="flc4-hpn__stage" data-flc4-hpn-stage><div class="flc4-hpn__in">
          <div class="flc4-hpn__t">
            <p class="flc4-kick flc4-mono"><i></i>02 · ${esc(M(1))}</p>
            <h2 class="flc4-h2">${emph(P.t)}</h2>
            <p class="flc4-b">${TOUCH ? esc(P.p.replace(/悬停[^。]*。/, '')) : esc(P.p)}</p>
            <p class="flc4-m">${esc(P.stats)}</p>
            <button class="flc4-go" type="button" data-flc4-live="hub-panorama" data-flc4-cid="hub">打开${esc(M(1))}<span>→</span></button>
          </div>
          <div class="flc4-hpn__art" data-flc4-slot="net"><span class="flc4-tag flc4-mono">${esc(HUB.note)}</span></div>
        </div></div>
      </section>
      <section class="flc4-hs" data-flc4-hs aria-label="${esc(M(2))}">
        <div class="flc4-hs__pin" data-flc4-hs-pin><div class="flc4-hs__track" data-flc4-track>
          <div class="flc4-hs__intro">
            <p class="flc4-kick flc4-mono"><i></i>03 · ${esc(M(2))}</p>
            <h2 class="flc4-h2">${emph(TM.t)}</h2>
            <p class="flc4-b">${esc(TM.p)}</p>
            <dl class="flc4-hs__stats">${TM.stats.map(([k, v]) => `<div><dt class="flc4-mono">${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>
          </div>
          <div class="flc4-hs__art" data-flc4-team-p><div class="flc4-hs__slot" data-flc4-slot="team"></div><p class="flc4-hs__cap flc4-mono">每个点是一位教师 · 亮起的是核心教学科研团队 · ${esc(HUB.note)}</p></div>
          <div class="flc4-hs__head"><h3 class="flc4-hs__h">${emph(TM.head)}</h3><p class="flc4-b">${esc(TM.headP)}</p><p class="flc4-m">${TM.people.map(p => esc(p.name)).join(' · ')}</p></div>
          ${TM.people.map(pf).join('')}
        </div><div class="flc4-hs__bar" data-flc4-hs-bar></div></div>
      </section>
      <section class="flc4-hc" data-flc4-hc aria-label="${esc(M(3))}">
        <div class="flc4-hc__h" data-flc4-rv><p class="flc4-kick flc4-mono"><i></i>04 · ${esc(M(3))}</p><h2 class="flc4-h2">${emph(CO.t)}</h2><p class="flc4-b">${esc(CO.p)}</p></div>
        <div class="flc4-hc__mq">${row(all.slice(0, half))}${row(all.slice(half), 1)}</div>
        <div class="flc4-hc__cols">${CO.groups.map(([g, l]) => `<div class="flc4-hc__col" data-flc4-rv><h4 class="flc4-mono"><span><i></i>${esc(g)}</span><span>${l.length} 门</span></h4>
          <ul>${l.map(([nm, meta]) => `<li><strong>${esc(nm)}</strong><span class="flc4-mono">${esc(meta)}</span></li>`).join('')}</ul></div>`).join('')}</div>
      </section>`
    }

    function hubBind(viewHost) {
      HD.on = true
      HD.host = viewHost
      HD.mode = ''
      HD.hn = -1
      HD.el = {
        hst: $('[data-flc4-hst]', viewHost),
        hstStage: $('[data-flc4-hst-stage]', viewHost),
        study: $('[data-flc4-slot="study"]', viewHost),
        sc: $$('[data-flc4-sc]', viewHost),
        rail: $$('[data-flc4-rail] i', viewHost),
        hpn: $('[data-flc4-hpn]', viewHost),
        hpnStage: $('[data-flc4-hpn-stage]', viewHost),
        net: $('[data-flc4-slot="net"]', viewHost),
        hs: $('[data-flc4-hs]', viewHost),
        hsPin: $('[data-flc4-hs-pin]', viewHost),
        track: $('[data-flc4-track]', viewHost),
        teamP: $('[data-flc4-team-p]', viewHost),
        team: $('[data-flc4-slot="team"]', viewHost),
        barBox: $('[data-flc4-hs-bar]', viewHost),
        hc: $('[data-flc4-hc]', viewHost),
        mq: $('.flc4-hc__mq', viewHost),
        nx: $('.flc4-nx', viewHost),
        arrow: $('.flc4-nx__t span', viewHost),
      }
      if (HD.el.nx) HD.el.nx.classList.add('is-hub')
    }

    function hubOff() {
      HD.on = false
      HD.host = null
      if (HD.g && HD.w && HD.h) {
        HD.g.setTransform(1, 0, 0, 1, 0, 0)
        HD.g.clearRect(0, 0, HD.cv.width, HD.cv.height)
      }
    }

    function hubMeasure() {
      if (!HD.on) return
      const vw = getW()
      const vh = getH()
      const E_ = HD.el
      const sRect = scroller.getBoundingClientRect()
      const top = node => node.getBoundingClientRect().top - sRect.top + scroller.scrollTop
      const n = HUB.study.length
      HD.dpr = Math.min(root.devicePixelRatio || 1, 2)
      HD.w = vw
      HD.h = vh
      HD.cv.width = Math.max(1, Math.round(vw * HD.dpr))
      HD.cv.height = Math.max(1, Math.round(vh * HD.dpr))
      HD.r = isPhone() ? 1.75 : clamp(vw / 560, 1.9, 2.6)
      if (E_.hstStage) E_.hstStage.style.height = vh + 'px'
      if (E_.hpnStage) E_.hpnStage.style.height = vh + 'px'
      if (E_.hsPin) E_.hsPin.style.height = isHubWide() ? vh + 'px' : ''
      E_.hst.style.height = (n + 1) * vh + 'px'
      E_.hpn.style.height = Math.round(2.3 * vh) + 'px'
      const wideT = isHubWide()
      let tw = 0
      if (wideT) {
        E_.track.style.transform = ''
        tw = E_.track.scrollWidth
        E_.hs.style.height = Math.round(tw - vw + vh) + 'px'
      } else {
        E_.hs.style.height = ''
        E_.track.style.transform = ''
      }
      HD.tw = tw
      HD.studyTop = top(E_.hst)
      HD.netTop = top(E_.hpn)
      HD.netH = E_.hpn.offsetHeight
      HD.hsTop = top(E_.hs)
      HD.hsH = E_.hs.offsetHeight
      const sp = n > 1 ? (n - 0.8) / (n - 1) : 1
      HD.cj = HUB.study.map((s, j) => 0.4 + j * sp)
      let t0
      let t1
      if (wideT) {
        const ax = E_.teamP.offsetLeft + E_.teamP.offsetWidth / 2
        const run = Math.max(1, tw - vw)
        const at_ = f => HD.hsTop + clamp((ax - vw * f) / run) * (HD.hsH - vh)
        t0 = at_(0.62)
        t1 = at_(0.3)
      } else {
        const at_ = top(E_.team)
        const ah = E_.team.offsetHeight
        t0 = at_ - (vh - ah) * 0.5 - 0.12 * vh
        t1 = at_ - (vh - ah) * 0.5 + 0.12 * vh
      }
      const mqC = top(E_.mq) + E_.mq.offsetHeight / 2 - vh / 2
      const maxY = scroller.scrollHeight - vh
      const nxY = Math.min(top(E_.arrow) - 0.6 * vh, maxY - 0.3 * vh)
      const st = [{ k: 'origin', y0: -1e9, y1: 0.82 * vh }].concat(
        HD.cj.map((c, j) => ({ k: 's' + j, y0: HD.studyTop + (c - 0.2) * vh, y1: HD.studyTop + (c + 0.2) * vh })),
        [{ k: 'net', y0: HD.netTop - 0.02 * vh, y1: HD.netTop + HD.netH - vh }, { k: 'team', y0: t0, y1: t1 }],
        wideT ? [{ k: 'bar', y0: t1 + 0.3 * vh, y1: HD.hsTop + HD.hsH - vh }] : [],
        [{ k: 'band', y0: mqC - 0.4 * vh, y1: mqC + 0.22 * vh }, { k: 'nx', y0: nxY, y1: 1e9 }]
      )
      for (let i = 1; i < st.length; i++) {
        if (st[i].y0 < st[i - 1].y1 + 1) st[i].y0 = st[i - 1].y1 + 1
        if (st[i].y1 < st[i].y0) st[i].y1 = st[i].y0
      }
      HD.stops = st
      HD.nxY = nxY
      HD.mode = ''
      HD.ys = null
    }

    function localRect(node) {
      const r = node.getBoundingClientRect()
      const rr_ = el.getBoundingClientRect()
      return { l: r.left - rr_.left, t: r.top - rr_.top, w: r.width, h: r.height, R: r.right - rr_.left, B: r.bottom - rr_.top }
    }
    const inner = (R, p) => ({ L: R.l + p[3], Rr: R.R - p[1], T: R.t + p[0], B: R.B - p[2] })
    function lbl(g, s, x, y, al, col, a, font, clear) {
      if (a <= 0.01) return
      g.globalAlpha = a
      g.font = font || `500 10.5px ${HMONO}`
      if ('letterSpacing' in g) g.letterSpacing = font ? '0px' : '1.2px'
      g.textAlign = al || 'left'
      if (clear) {
        const w = g.measureText(s).width + 10
        const x0 = al === 'center' ? x - w / 2 : al === 'right' ? x - w + 5 : x - 5
        g.globalCompositeOperation = 'destination-out'
        g.fillRect(x0, y - 12, w, 16)
        g.globalCompositeOperation = 'source-over'
      }
      g.fillStyle = col
      g.fillText(s, x, y)
    }
    function drawLine(g, x1, y1, x2, y2, col, a, w, dash) {
      if (a <= 0.01) return
      g.globalAlpha = a
      g.strokeStyle = col
      g.lineWidth = w || 1
      g.setLineDash(dash || [])
      g.beginPath()
      g.moveTo(x1, y1)
      g.lineTo(x2, y2)
      g.stroke()
      g.setLineDash([])
    }
    function drawCirc(g, x, y, r, col, a, w, dash) {
      if (a <= 0.01) return
      g.globalAlpha = a
      g.strokeStyle = col
      g.lineWidth = w || 1
      g.setLineDash(dash || [])
      g.beginPath()
      g.arc(x, y, r, 0, TAU)
      g.stroke()
      g.setLineDash([])
    }
    const rgbS = (c, a) => `rgba(${c[0]},${c[1]},${c[2]},${a == null ? c[3] : a})`
    function hubCol() {
      const p = HD.pal
      return DARK
        ? { acc: rgbS(p[0], 1), mute: 'rgba(150,158,190,.95)', ink: 'rgba(226,230,244,.9)', rule: 'rgba(226,230,244,.16)', c: i => rgbS(p[i], 1) }
        : { acc: rgbS(p[0], 1), mute: 'rgba(71,85,105,.95)', ink: 'rgba(17,24,39,.9)', rule: 'rgba(15,23,42,.15)', c: i => (i === 1 || i === 6 ? 'rgba(71,85,105,.9)' : rgbS(p[i], 1)) }
    }

    const FIG = {
      bars(sc, fd, R) {
        const I = inner(R, [40, 16, 54, 16])
        const nb = fd.cnt.length
        const cols = 10
        const mr = Math.ceil(Math.max(...fd.cnt) / cols)
        const s = Math.min((I.Rr - I.L) / (nb * cols * 1.75), (I.B - I.T - 80) / mr, 11)
        const xs = fd.cnt.map((c, b) => I.L + ((I.Rr - I.L) * (b + 0.5)) / nb)
        const base = I.B
        const tops = fd.cnt.map(c => base - Math.ceil(c / cols) * s)
        return {
          rad: Math.min(HD.r, s * 0.4),
          pos(i, o) {
            const b = fd.gi[i]
            const j = fd.ii[i]
            o[0] = xs[b] + ((j % cols) - (cols - 1) / 2) * s
            o[1] = base - Math.floor(j / cols) * s - s * 0.5
            o[2] = b === nb - 1 ? 0 : 1
            o[3] = 1
          },
          deco(g, a, C) {
            drawLine(g, I.L, base + 6, I.Rr, base + 6, C.rule, a)
            sc.data.forEach(([l, v], b) => {
              lbl(g, l, xs[b], base + 28, 'center', C.mute, a)
              lbl(g, fmtN(v) + ' ' + (sc.short || ''), xs[b], tops[b] - 14, 'center', b === nb - 1 ? C.acc : C.mute, a)
            })
            const tot = sc.data.reduce((q, d) => q + d[1], 0)
            lbl(g, `每个点 ≈ ${(tot / HD.N).toFixed(1)} ${sc.each || ''}`, I.L, base + 50, 'left', C.mute, a * 0.8)
          },
        }
      },
      share(sc, fd, R) {
        const I = inner(R, [70, 16, 46, 16])
        const rows = 12
        const cols = Math.ceil(HD.N / rows)
        const s = Math.min((I.Rr - I.L) / cols, (I.B - I.T) / rows, 15)
        const x0 = (I.L + I.Rr) / 2 - ((cols - 1) * s) / 2
        const y0 = (I.T + I.B) / 2 - ((rows - 1) * s) / 2
        const nA = fd.cnt[0]
        const cA = Math.ceil(nA / rows)
        return {
          rad: Math.min(HD.r, s * 0.38),
          pos(i, o) {
            o[0] = x0 + Math.floor(i / rows) * s
            o[1] = y0 + (i % rows) * s
            o[2] = i < nA ? 0 : 1
            o[3] = 1
          },
          deco(g, a, C) {
            const by = y0 - s - 8
            const xa = x0 - s * 0.4
            const xb = x0 + (cA - 1) * s + s * 0.4
            const xe = x0 + (cols - 1) * s + s * 0.4
            const tot = sc.data.reduce((q, d) => q + d[1], 0)
            drawLine(g, xa, by, xb, by, C.acc, a)
            drawLine(g, xa, by, xa, by + 5, C.acc, a)
            drawLine(g, xb, by, xb, by + 5, C.acc, a)
            drawLine(g, xb + s * 0.4, by, xe, by, C.mute, a * 0.7)
            drawLine(g, xe, by, xe, by + 5, C.mute, a * 0.7)
            lbl(g, `${sc.data[0][0]} · ${sc.data[0][1]} ${sc.short || ''} · ${Math.round((sc.data[0][1] / tot) * 100)}%`, xa, by - 12, 'left', C.acc, a)
            if (sc.data[1]) lbl(g, `${sc.data[1][0]} · ${sc.data[1][1]} ${sc.short || ''}`, xe, by - 12, 'right', C.mute, a)
            lbl(g, `师资结构分布 · 共 ${tot} ${sc.short || ''}`, x0 - s * 0.4, y0 + (rows - 1) * s + 30, 'left', C.mute, a * 0.8)
          },
        }
      },
      clusters(sc, fd, R) {
        const I = inner(R, [24, 8, 72, 8])
        const ng = fd.cnt.length
        const cell = (I.Rr - I.L) / ng
        const mx = Math.sqrt(Math.max(...fd.cnt))
        const k = Math.min((cell * 0.43) / mx, ((I.B - I.T) * 0.36) / mx)
        const dy = Math.min(24, (I.B - I.T) * 0.07)
        const cx = g => I.L + cell * (g + 0.5)
        const cy = g => (I.T + I.B) / 2 + (g % 2 ? dy : -dy)
        const radG = g => k * Math.sqrt(fd.cnt[g])
        return {
          rad: Math.min(HD.r, k * 0.62),
          pos(i, o) {
            const g = fd.gi[i]
            const p = sunf(fd.ii[i], fd.cnt[g], radG(g) - 1)
            o[0] = cx(g) + p[0]
            o[1] = cy(g) + p[1]
            o[2] = g % 2 ? 2 : 0
            o[3] = 1
          },
          deco(g, a, C) {
            sc.data.forEach(([l, v], q) => {
              drawCirc(g, cx(q), cy(q), radG(q) + 8, C.rule, a * 0.7, 1, [2, 4])
              const y = cy(q) + radG(q) + 30
              lbl(g, l, cx(q), y, 'center', C.mute, a)
              lbl(g, v + ' ' + (sc.short || ''), cx(q), y + 18, 'center', q % 2 ? C.ink : C.acc, a)
            })
          },
        }
      },
      ring(sc, fd, R) {
        const I = inner(R, [30, 30, 30, 30])
        const cx = (I.L + I.Rr) / 2
        const cy = (I.T + I.B) / 2
        const r1 = Math.min((I.Rr - I.L) * 0.27, (I.B - I.T) * 0.43)
        const PC = [0, 2, 3, 1]
        return {
          rad: Math.min(HD.r, r1 * 0.03),
          pos(i, o) {
            const [rn, an] = HD.ring[i]
            o[0] = cx + Math.cos(an) * rn * r1
            o[1] = cy + Math.sin(an) * rn * r1
            o[2] = PC[fd.gi[i] % 4]
            o[3] = 1
          },
          deco(g, a, C) {
            lbl(g, sc.unit || '', cx, cy - 4, 'center', C.mute, a)
            lbl(g, sc.big, cx, cy + 22, 'center', C.acc, a, `400 22px ${HSERIF}`)
            let k = 0
            const L = fd.cnt.map((c, q) => {
              const mid = HD.ring[Math.min(HD.N - 1, k + (c >> 1))][1]
              k += c
              const ca = Math.cos(mid)
              const sa = Math.sin(mid)
              return { q, ca, sa, side: ca >= 0 ? 1 : -1, y: cy + sa * (r1 + 30) }
            })
            ;[1, -1].forEach(sd => {
              const l = L.filter(o => o.side === sd).sort((m, n) => m.y - n.y)
              for (let q = 1; q < l.length; q++) if (l[q].y - l[q - 1].y < 20) l[q].y = l[q - 1].y + 20
            })
            L.forEach(o => {
              const x1 = cx + o.ca * (r1 + 8)
              const y1 = cy + o.sa * (r1 + 8)
              const x2 = cx + o.side * (r1 * Math.abs(o.ca) + 34)
              const y2 = o.y
              drawLine(g, x1, y1, x2, y2, C.rule, a)
              drawLine(g, x2, y2, x2 + o.side * 10, y2, C.rule, a)
              lbl(g, `${sc.data[o.q][0]} ${sc.data[o.q][1]}${sc.short || ''}`, x2 + o.side * 16, y2 + 4, o.side > 0 ? 'left' : 'right', C.c(PC[o.q % 4]), a)
            })
          },
        }
      },
      compare(sc, fd, R) {
        const I = inner(R, [20, 16, 78, 16])
        const [nA, nB] = fd.cnt
        const gap = Math.min(60, (I.Rr - I.L) * 0.1)
        const k = Math.min(((I.Rr - I.L) * 0.86 - gap) / (2 * (Math.sqrt(nA) + Math.sqrt(nB || 1))), ((I.B - I.T) * 0.84) / (2 * Math.sqrt(Math.max(nA, nB))))
        const rA = k * Math.sqrt(nA)
        const rB = k * Math.sqrt(nB || 1)
        const tw = 2 * rA + gap + 2 * rB
        const x0 = (I.L + I.Rr) / 2 - tw / 2
        const xa = x0 + rA
        const xb = x0 + 2 * rA + gap + rB
        const cy = (I.T + I.B) / 2
        const ly = cy + Math.max(rA, rB) + 30
        return {
          rad: Math.min(HD.r, k * 0.62),
          pos(i, o) {
            const g = fd.gi[i]
            const p = sunf(fd.ii[i], fd.cnt[g], (g ? rB : rA) - 2)
            o[0] = (g ? xb : xa) + p[0]
            o[1] = cy + p[1]
            o[2] = g ? 2 : 0
            o[3] = 1
          },
          deco(g, a, C) {
            const [A, B] = sc.data
            drawCirc(g, xa, cy, rA + 9, C.acc, a * 0.5)
            if (B) drawCirc(g, xb, cy, rB + 9, C.rule, a, 1, [3, 4])
            lbl(g, A[0], xa, ly, 'center', C.mute, a)
            lbl(g, fmtN(A[1]) + ' ' + (sc.short || ''), xa, ly + 18, 'center', C.acc, a)
            if (B) {
              lbl(g, B[0], xb, ly, 'center', C.mute, a)
              lbl(g, fmtN(B[1]) + ' ' + (sc.short || ''), xb, ly + 18, 'center', C.ink, a)
            }
          },
        }
      },
      net(R, t) {
        const P = HUB.pano
        const nar = R.w < 560
        const I = inner(R, [46, nar ? 6 : 10, 16, nar ? 6 : 10])
        const cols = P.cols.map(c => c[1].length)
        const mxn = Math.max(...cols)
        const xf = nar ? [0.08, 0.5, 0.92] : [0.15, 0.5, 0.85]
        const X = xf.map(f => I.L + (I.Rr - I.L) * f)
        const Y = (c, j) => I.T + ((I.B - I.T) * (j + 0.5)) / cols[c]
        const rad = Math.min(17, ((I.B - I.T) / mxn) * 0.24, (I.Rr - I.L) * 0.04)
        const nd = HD.nodes
        const idx = (c, j) => {
          let k = 0
          for (let q = 0; q < c; q++) k += cols[q]
          return k + j
        }
        const NC = [5, 4, 3]
        const links = []
        P.a.forEach((src, k) => src.forEach(s => links.push([idx(0, s), idx(1, k), 0])))
        P.j.forEach((src, k) => src.forEach(s => links.push([idx(1, s), idx(2, k), 1])))
        let lit = null
        if (HD.hn >= 0) {
          lit = new Set([HD.hn])
          const fw = new Set([HD.hn])
          const bw = new Set([HD.hn])
          for (let step = 0; step < 2; step++) {
            for (const [a, b] of links) {
              if (fw.has(a)) {
                fw.add(b)
                lit.add(b)
              }
              if (bw.has(b)) {
                bw.add(a)
                lit.add(a)
              }
            }
          }
        }
        const np = nd.map(n => [X[n.c], Y(n.c, n.j)])
        HD.netNodes = np.map(p => [p[0], p[1], rad])
        return {
          rad: Math.min(HD.r, rad * 0.2),
          pos(i, o) {
            const q = HD.net.gi[i]
            const p = sunf(HD.net.ii[i], HD.net.cnt[q], rad)
            const n = nd[q]
            o[0] = np[q][0] + p[0]
            o[1] = np[q][1] + p[1]
            o[2] = NC[n.c]
            o[3] = lit && !lit.has(q) ? 0.3 : 1
          },
          deco(g, a, C) {
            const p = HD.np
            const f = [ss(0.02, 0.38, p), ss(0.3, 0.7, p)]
            P.cols.forEach(([h], c) => lbl(g, h, X[c], I.T - 24, 'center', C.mute, a))
            links.forEach(([s, d, lay], li) => {
              const fr = f[lay]
              if (fr <= 0) return
              const [x1, y1] = np[s]
              const [x2, y2] = np[d]
              const ax = x1 + rad + 5
              const bx = x2 - rad - 5
              const mx = (ax + bx) / 2
              const on = lit ? lit.has(s) && lit.has(d) : true
              const al = a * (lit ? (on ? 0.9 : 0.08) : 0.32)
              const col = C.c(NC[nd[d].c])
              g.globalAlpha = al
              g.strokeStyle = col
              g.lineWidth = on && lit ? 1.4 : 1
              g.beginPath()
              g.moveTo(ax, y1)
              const N_ = 22
              const m = Math.ceil(N_ * fr)
              for (let q = 1; q <= m; q++) {
                const u = Math.min(fr, q / N_)
                const v = 1 - u
                g.lineTo(v * v * v * ax + 3 * v * v * u * mx + 3 * v * u * u * mx + u * u * u * bx, v * v * v * y1 + 3 * v * v * u * y1 + 3 * v * u * u * y2 + u * u * u * y2)
              }
              g.stroke()
              if (fr >= 1 && !reduced) {
                const u = (t * 0.24 + li * 0.137) % 1
                const v = 1 - u
                const px = v * v * v * ax + 3 * v * v * u * mx + 3 * v * u * u * mx + u * u * u * bx
                const py = v * v * v * y1 + 3 * v * v * u * y1 + 3 * v * u * u * y2 + u * u * u * y2
                g.globalAlpha = a * (lit ? (on ? 1 : 0.1) : 0.85)
                g.fillStyle = col
                g.beginPath()
                g.arc(px, py, 1.7, 0, TAU)
                g.fill()
              }
            })
            nd.forEach((n, q) => {
              const [x, y] = np[q]
              const on = lit ? lit.has(q) : true
              const col = lit && q === HD.hn ? C.acc : C.ink
              const al = a * (on ? 1 : 0.3) * (n.c === 0 ? 1 : n.c === 1 ? ss(0.05, 0.3, p) : ss(0.36, 0.62, p))
              const ft = `500 ${nar ? 9.5 : 10.5}px ${HMONO}`
              if (nar || n.c === 1) lbl(g, n.n, n.c === 0 ? x - rad : n.c === 2 ? x + rad : x, y - rad - 9, n.c === 0 ? 'left' : n.c === 2 ? 'right' : 'center', col, al, ft, 1)
              else lbl(g, n.n, n.c === 0 ? x - rad - 12 : x + rad + 12, y + 4, n.c === 0 ? 'right' : 'left', col, al, ft, 1)
            })
          },
        }
      },
      team(R) {
        const nar = R.w < R.h * 1.2
        const cols = nar ? 18 : 24
        const rows = Math.ceil(HD.N / cols)
        const s = Math.min(R.w / cols, R.h / rows)
        const x0 = R.l + (R.w - (cols - 1) * s) / 2
        const y0 = R.t + (R.h - (rows - 1) * s) / 2
        const cxy = i => [x0 + (i % cols) * s, y0 + Math.floor(i / cols) * s]
        const ctr = [x0 + ((cols - 1) * s) / 2, y0 + ((rows - 1) * s) / 2]
        if (!HD.feat || HD.featCols !== cols) {
          HD.featCols = cols
          const pick = []
          const far = i => {
            const [x, y] = [i % cols, Math.floor(i / cols)]
            if (Math.hypot(x - (cols - 1) / 2, y - (rows - 1) / 2) < 3) return false
            return pick.every(j => Math.hypot(x - (j % cols), y - Math.floor(j / cols)) >= Math.min(cols, rows) * 0.32)
          }
          HUB.team.people.forEach(p => {
            const pool = p.mentor ? HD.mcells : HD.tcells
            let c = pool.find(far)
            if (c == null) c = pool.find(i => !pick.includes(i))
            if (c != null) pick.push(c)
          })
          HD.feat = pick
        }
        return {
          rad: Math.min(HD.r, s * 0.3),
          pos(i, o) {
            const p = cxy(i)
            o[0] = p[0]
            o[1] = p[1]
            o[2] = HD.lit[i]
            o[3] = 1
          },
          deco(g, a, C) {
            drawCirc(g, ctr[0], ctr[1], 7, C.acc, a, 1.2)
            lbl(g, '本专业', ctr[0], ctr[1] + 24, 'center', C.acc, a, 0, 1)
            HD.feat.forEach((c, q) => {
              const [x, y] = cxy(c)
              const p = HUB.team.people[q]
              const col = p && p.mentor ? C.c(3) : C.acc
              drawLine(g, x, y, ctr[0], ctr[1], col, a * 0.4)
              drawCirc(g, x, y, 6.5, col, a, 1.2)
              if (p) lbl(g, p.name, x + (x > ctr[0] ? 10 : -10), y - 10, x > ctr[0] ? 'left' : 'right', C.ink, a, 0, 1)
            })
          },
        }
      },
      origin() {
        const b = CS.b
        const ok = b && b.vis
        const x = ok ? b.sx : HD.w * 0.62
        const y = ok ? b.sy : HD.h * 0.5
        const rad = Math.max(4, (ok ? b.sr : 40) * 0.3)
        return {
          rad: HD.r * 0.8,
          pos(i, o) {
            const p = sunf(i, HD.N, rad)
            o[0] = x + p[0]
            o[1] = y + p[1]
            o[2] = 2
            o[3] = 1
          },
          deco() {},
        }
      },
      bar(R, p) {
        const rows = 3
        const per = Math.ceil(HD.N / rows)
        const sx = R.w / Math.max(1, per - 1)
        return {
          rad: Math.min(HD.r * 0.8, sx * 0.3),
          pos(i, o) {
            const j = Math.floor(i / rows)
            const on = j / Math.max(1, per - 1) <= p
            o[0] = R.l + j * sx
            o[1] = R.t + ((i % rows) - 1) * 6
            o[2] = on ? 0 : 1
            o[3] = on ? 1 : 0.8
          },
          deco() {},
        }
      },
      band(R, t) {
        const w = HD.w
        const cy = R.t + R.h * 0.5
        const sp = Math.max(64, R.h * 0.6)
        const W2 = w + 120
        return {
          rad: HD.r * 0.85,
          pos(i, o) {
            const a = HD.sd[i * 3]
            const b = HD.sd[i * 3 + 1]
            const c = HD.sd[i * 3 + 2]
            const v = b * 2 - 1
            const dir = v < 0 ? -1 : 1
            const x = (((a * W2 + dir * t * (6 + 15 * c)) % W2) + W2) % W2 - 60
            const off = Math.sign(v) * Math.pow(Math.abs(v), 1.7) * sp * 1.5
            o[0] = x
            o[1] = cy + off + Math.sin(t * 0.35 + c * 20) * 4
            o[2] = c < (DARK ? 0.2 : 0.34) ? 0 : 2
            o[3] = ss(0, w * 0.16, x) * ss(0, w * 0.16, w - x) * (0.22 + 0.78 * (1 - ss(0.5, 1, Math.abs(v)))) * (0.7 + 0.3 * Math.sin(t * 1.3 + c * 60))
            o[4] = c > 0.95 ? 1.75 : 0.65 + 0.6 * c
          },
          deco() {},
        }
      },
      nx(R) {
        const x = R.l + R.w * 0.5
        const y = R.t + R.h * 0.55
        const rad = Math.max(4, R.h * 0.14)
        return {
          rad: HD.r * 0.7,
          pos(i, o) {
            const p = sunf(i, HD.N, rad)
            o[0] = x + p[0]
            o[1] = y + p[1]
            o[2] = 0
            o[3] = HD.nxA
          },
          deco() {},
        }
      },
    }

    function figure(k, t) {
      if (k === 'origin') return FIG.origin()
      if (k === 'band') return FIG.band(localRect(HD.el.mq), t)
      if (k === 'nx') return FIG.nx(localRect(HD.el.arrow))
      if (k === 'bar') return FIG.bar(localRect(HD.el.barBox), HD.hp || 0)
      if (k === 'net') return FIG.net(localRect(HD.el.net), t)
      if (k === 'team') return FIG.team(localRect(HD.el.team))
      const j = +k.slice(1)
      const sc = HUB.study[j]
      const f = FIG[sc.chart] || FIG.bars
      return f(sc, HD.fd[j], localRect(HD.el.study))
    }

    function drawPortrait(cv, i) {
      const box = cv.parentElement.getBoundingClientRect()
      const W_ = Math.round(box.width)
      const H_ = Math.round(box.height)
      if (!W_ || !H_) return
      const dpr = Math.min(root.devicePixelRatio || 1, 2)
      cv.width = W_ * dpr
      cv.height = H_ * dpr
      const g = cv.getContext('2d')
      g.setTransform(dpr, 0, 0, dpr, 0, 0)
      g.clearRect(0, 0, W_, H_)
      let sd = 101 + i * 977
      const r = () => (sd = (sd * 16807) % 2147483647) / 2147483647
      r()
      r()
      const hx = (r() - 0.5) * 0.05
      const hy = 0.37 + (r() - 0.5) * 0.03
      const rx = 0.168 + r() * 0.022
      const ry = rx * (1.2 + r() * 0.1)
      const turn = (r() - 0.5) * 0.5
      const sw = 0.39 + r() * 0.07
      const hair = r()
      const long = hair > 0.62
      const crown = 0.22 + r() * 0.16
      const ht = H_ / W_
      const L = [-0.62, -0.5, 0.6]
      const ll = Math.hypot(...L)
      L[0] /= ll
      L[1] /= ll
      L[2] /= ll
      const field = (X, Y) => {
        let z = 0
        let al = 0
        const yt = 0.655 + 0.15 * Math.pow(X / sw, 2) + 0.2 * Math.pow(Math.abs(X / sw), 6)
        if (Math.abs(X) < sw && Y > yt) {
          const zz = 0.2 * Math.sqrt(Math.max(0, 1 - Math.pow(X / sw, 2))) * Math.sqrt(clamp((Y - yt) / 0.09))
          if (zz > z) {
            z = zz
            al = (Math.abs(X - hx * 0.3) < (Y - yt) * 0.42 + 0.006 && Y < yt + 0.17 ? 0.34 : 0.74) * (1 - 0.55 * ss(0.9, 1.3, Y))
          }
        }
        const nk = X - hx * 0.55
        if (Math.abs(nk) < 0.072 && Y > hy + ry * 0.4 && Y < 0.8) {
          const zz = 0.11 + 0.06 * Math.sqrt(Math.max(0, 1 - Math.pow(nk / 0.072, 2)))
          if (zz > z) {
            z = zz
            al = 0.52 * (0.45 + 0.55 * ss(hy + ry * 0.85, hy + ry * 1.3, Y))
          }
        }
        if (long) {
          const ex = (X - hx) / (rx * 1.32)
          const ey = (Y - hy - ry * 0.42) / (ry * 1.32)
          if (ex * ex + ey * ey < 1 && Y > hy - ry * 0.3) {
            const zz = 0.12 * Math.sqrt(1 - ex * ex - ey * ey)
            if (zz > z) {
              z = zz
              al = 0.3
            }
          }
        }
        const nx = (X - hx) / rx
        const ny = (Y - hy) / ry
        const q = nx * nx + ny * ny
        if (q < 1) {
          const zz = 0.17 + 0.15 * Math.sqrt(1 - q)
          if (zz > z) {
            z = zz
            const hl = -crown + 0.14 * Math.cos((nx - turn) * 2) + (long ? 0.05 : 0)
            al = ny < hl - 0.12 * (1 - nx * nx) ? 0.26 : long && Math.abs(nx) > 0.78 && ny < 0.35 ? 0.26 : 0.92
          }
        }
        return [z, al]
      }
      const ink = DARK ? [226, 230, 244] : [28, 34, 52]
      const acc = hexRgb(T.accent)
      const deep = mixc(acc, [12, 16, 48], 0.12)
      const soft = mixc(acc, [255, 255, 255], 0.62)
      const amb = hexRgb(T.groups.industry)
      const step = W_ / 46
      const rm = step * 0.56
      const e = step * 0.5
      for (let y = step / 2; y < H_; y += step) {
        for (let x = step / 2; x < W_; x += step) {
          const X = x / W_ - 0.5
          const Y = y / W_
          const [z, al] = field(X, Y)
          if (!z) {
            const vg = 1 - Math.hypot(X, Y - ht * 0.5) * 1.2
            const halo = Math.exp(-(Math.pow(X - hx, 2) + Math.pow(Y - hy, 2)) / 0.05)
            g.globalAlpha = (DARK ? 0.13 : 0.45) * clamp(vg + 0.4) + halo * (DARK ? 0.12 : 0.28)
            g.fillStyle = DARK ? (halo > 0.2 ? `rgb(${mixc(ink, acc, 0.6)})` : `rgb(${ink})`) : `rgb(${halo > 0.2 ? soft : [206, 212, 226]})`
            g.beginPath()
            g.arc(x, y, rm * (0.16 + 0.2 * halo), 0, TAU)
            g.fill()
            continue
          }
          const zx = (2.6 * (field(X + e / W_, Y)[0] - field(X - e / W_, Y)[0])) / ((2 * e) / W_)
          const zy = (2.6 * (field(X, Y + e / W_)[0] - field(X, Y - e / W_)[0])) / ((2 * e) / W_)
          let n0 = -zx
          let n1 = -zy
          let n2 = 1
          const nl = Math.hypot(n0, n1, n2)
          n0 /= nl
          n1 /= nl
          n2 /= nl
          const dif = Math.max(0, n0 * L[0] + n1 * L[1] + n2 * L[2])
          const I = clamp((0.06 + 0.94 * Math.pow(dif, 1.35)) * al)
          const rim = clamp(Math.pow(1 - n2, 1.4) * Math.max(0, n0) * 1.8) * (al > 0.3 ? 1 : 0.5)
          const r_ = rm * (DARK ? Math.pow(I, 0.72) : Math.max(0.2, Math.pow(clamp(1 - I * 0.92), 0.8)))
          const c = DARK ? (rim > 0.1 ? mixc(ink, acc, clamp(rim * 1.2)) : ink) : rim > 0.32 ? mixc(deep, amb, clamp((rim - 0.32) * 1.6) * 0.85) : mixc(soft, deep, clamp((1 - I) * 1.1))
          g.globalAlpha = 0.95
          g.fillStyle = `rgb(${c})`
          g.beginPath()
          g.arc(x, y, Math.max(r_, rm * 0.62 * rim), 0, TAU)
          g.fill()
        }
      }
      g.globalAlpha = 1
    }
    function hubPortraits() {
      if (!HD.on) return
      $$('[data-flc4-portrait]', HD.host).forEach(cv => drawPortrait(cv, +cv.dataset.flc4Portrait))
    }

    function hubFrame(t) {
      if (!HD.on || !HD.g) return
      const vw = HD.w
      const vh = HD.h
      const g = HD.g
      const N = HD.N
      const E_ = HD.el
      const yr = scroller.scrollTop
      const dt = HD.lt == null ? 0 : Math.min(0.1, Math.max(0, t - HD.lt))
      HD.lt = t
      if (HD.ys == null || Math.abs(yr - HD.ys) > vh * 2.5) HD.ys = yr
      else HD.ys += (yr - HD.ys) * (1 - Math.exp(-dt * 7.5))
      const y = HD.ys
      if (HD.mode !== MODE) {
        HD.mode = MODE
        HD.pal = hubPal()
        HD.spr = hubSprites()
        hubPortraits()
      }
      const P = (y - HD.studyTop) / Math.max(1, vh)
      const n = E_.sc.length
      HD.P = P
      E_.sc.forEach((node, j) => {
        const d = P - HD.cj[j]
        let o = 1 - ss(0.28, 0.46, Math.abs(d))
        if (j === 0 && d < 0) o = 1 - ss(0.35, 0.95, -d)
        if (j === n - 1 && d > 0) o = 1 - ss(0.55, 1.05, d)
        put(node, 'opacity', o.toFixed(3))
        put(node, 'translate', `0 ${(d < 0 ? -d * 34 : -d * 22).toFixed(1)}px`)
        put(node, 'visibility', o < 0.01 ? 'hidden' : 'visible')
      })
      const on = clamp(Math.round((P - HD.cj[0]) / ((HD.cj[1] || 1) - (HD.cj[0] || 0) || 1)), 0, n - 1)
      E_.rail.forEach((node, j) => node.classList.toggle('is-on', j === on))
      HD.np = clamp((y - HD.netTop) / Math.max(1, HD.netH - vh))
      if (isHubWide() && HD.tw) {
        const p = clamp((yr - HD.hsTop) / Math.max(1, HD.hsH - vh))
        HD.hp = p
        put(E_.track, 'transform', `translate3d(${(-p * Math.max(0, HD.tw - vw)).toFixed(1)}px,0,0)`)
      }
      HD.nxA = 1 - ss(0.02, 0.3, (y - HD.nxY) / Math.max(1, vh))
      if (E_.arrow) E_.arrow.classList.toggle('is-lit', y > HD.nxY - 0.04 * vh)
      HD.hn = -1
      if (HS.ptr && HD.netNodes && HD.np > 0 && HD.np < 1.2) {
        let bd = 1e9
        HD.netNodes.forEach(([x, yy, r], q) => {
          const d = Math.hypot(HS.ptr[0] - x, HS.ptr[1] - yy)
          if (d < r + 18 && d < bd) {
            bd = d
            HD.hn = q
          }
        })
      }
      const st = HD.stops
      if (!st.length) return
      let i = 0
      while (i < st.length - 1 && y >= st[i + 1].y0) i++
      const A = st[i]
      const B = st[i + 1]
      let tt = 0
      if (B && y > A.y1) tt = clamp((y - A.y1) / Math.max(1, B.y0 - A.y1))
      g.setTransform(HD.dpr, 0, 0, HD.dpr, 0, 0)
      g.globalCompositeOperation = 'source-over'
      g.clearRect(0, 0, vw, vh)
      const bornP = ss(0.45, 0.95, y / Math.max(1, vh))
      if (bornP <= 0.002) {
        HD.netNodes = null
        return
      }
      const FA = figure(A.k, t)
      const FB = B && tt > 0 ? figure(B.k, t) : null
      const pal = HD.pal
      const oa = [0, 0, 0, 0, 1]
      const ob = [0, 0, 0, 0, 1]
      if (A.k !== 'net' && (!FB || B.k !== 'net')) HD.netNodes = null
      const X = HD.bx || (HD.bx = new Float32Array(N))
      const Y = HD.by || (HD.by = new Float32Array(N))
      const RR = HD.br || (HD.br = new Float32Array(N))
      const AL = HD.ba || (HD.ba = new Float32Array(N))
      const CL = HD.bc || (HD.bc = new Uint8Array(N * 3))
      const GI = HD.bg || (HD.bg = new Int8Array(N))
      for (let q = 0; q < N; q++) {
        oa[4] = 1
        FA.pos(q, oa)
        let x = oa[0]
        let yy = oa[1]
        const c = pal[oa[2]]
        let al = c[3] * oa[3]
        let r = FA.rad * oa[4]
        let cr = c[0]
        let cg = c[1]
        let cb = c[2]
        let gi = oa[2]
        if (FB) {
          ob[4] = 1
          FB.pos(q, ob)
          const k = E.io(clamp((tt - HD.del[q] * 0.3) / 0.7))
          const c2 = pal[ob[2]]
          const dx = ob[0] - x
          const dy = ob[1] - yy
          const d = Math.hypot(dx, dy) || 1
          const arc_ = Math.sin(Math.PI * k) * Math.min(90, d * 0.22) * (HD.sd[q * 3 + 2] - 0.5) * 2
          x += dx * k - (dy / d) * arc_
          yy += dy * k + (dx / d) * arc_
          cr = lerp(c[0], c2[0], k)
          cg = lerp(c[1], c2[1], k)
          cb = lerp(c[2], c2[2], k)
          al = lerp(c[3] * oa[3], c2[3] * ob[3], k)
          r = lerp(FA.rad * oa[4], FB.rad * ob[4], k)
          if (k >= 0.5) gi = ob[2]
        }
        if (A.k === 'origin') {
          const b = ss(HD.del[q] * 0.55, HD.del[q] * 0.55 + 0.45, bornP)
          al *= b
          r *= 0.35 + 0.65 * b
        }
        X[q] = x
        Y[q] = yy
        RR[q] = r
        AL[q] = x < -30 || x > vw + 30 || yy < -30 || yy > vh + 30 ? 0 : al
        CL[q * 3] = cr
        CL[q * 3 + 1] = cg
        CL[q * 3 + 2] = cb
        GI[q] = gi
      }
      g.globalCompositeOperation = DARK ? 'lighter' : 'source-over'
      const sp = HD.spr
      for (let q = 0; q < N; q++) {
        const a = AL[q]
        const s_ = sp[GI[q]]
        if (a <= 0.01 || !s_) continue
        const d = RR[q] * 9
        g.globalAlpha = Math.min(1, a * 0.5)
        g.drawImage(s_, X[q] - d / 2, Y[q] - d / 2, d, d)
      }
      g.globalCompositeOperation = 'source-over'
      for (let q = 0; q < N; q++) {
        const a = AL[q]
        if (a <= 0.01) continue
        g.globalAlpha = a
        g.fillStyle = `rgb(${CL[q * 3]},${CL[q * 3 + 1]},${CL[q * 3 + 2]})`
        g.beginPath()
        g.arc(X[q], Y[q], RR[q], 0, TAU)
        g.fill()
      }
      const C = hubCol()
      const da = FB ? 1 - ss(0, 0.22, tt) : 1
      const db = FB ? ss(0.78, 1, tt) : 0
      if (da > 0.01) FA.deco(g, da * (A.k === 'origin' ? bornP : 1), C)
      if (FB && db > 0.01) FB.deco(g, db, C)
      g.globalAlpha = 1
    }

    /* =====================================================================================
       Centre Detail View
       ===================================================================================== */
    function renderCentre(id) {
      const c = BY[id]
      const nx = nextOf(id)
      const viewHost = $('[data-flc4-view="centre"]')
      const n = c.mods.length
      const th = THEMES[id] || {}
      viewHost.innerHTML = `<section class="flc4-cx" data-flc4-cx>
        <div class="flc4-cx__art" data-flc4-cx-art><p class="flc4-ps__cap flc4-mono"><i></i>${esc(th.name || '')}${th.line ? ` · ${esc(th.line)}` : ''}</p></div>
        <div class="flc4-cx__copy" data-flc4-cx-copy>
          <p class="flc4-kick flc4-mono"><i></i>${c.no} · ${GN[c.group]}</p>
          <h1 class="flc4-cx__t">${esc(c.name)}</h1>
          <p class="flc4-cx__say" ${inlineAttrs(`particle:centre:${c.id}:say`, c.defaultSay, { editing: isEditing, label: `编辑${c.name}导语` })}>${c.say === c.defaultSay ? emph(esc(c.say)) : esc(c.say)}</p>
          <p class="flc4-b" ${inlineAttrs(`particle:centre:${c.id}:line`, c.defaultLine, { editing: isEditing, multiline: true, label: `编辑${c.name}简介` })}>${esc(c.line)}</p>
          <div class="flc4-pills">
            <button class="flc4-pill flc4-pill--fill" type="button" data-flc4-live="${esc(c.liveTab)}" data-flc4-cid="${c.id}">进入${esc(c.name)}工作台</button>
            <button class="flc4-pill" type="button" data-flc4-mods-go>浏览 ${n} 个模块</button>
            <button class="flc4-pill flc4-pill--ghost" type="button" data-flc4-go="home" data-flc4-back="${c.id}">返回门户</button>
          </div>
        </div>
        <p class="flc4-cap flc4-mono" data-flc4-cx-cap>${esc(c.en)} · ${n} 个模块${TOUCH ? '' : ' · 拖动粒子可旋转'}</p>
      </section>
      ${
        id === 'hub'
          ? hubHTML(c)
          : `<section class="flc4-mods" data-flc4-mods>${c.mods
              .map(
                (m, i) => `<article class="flc4-mod">
            <div class="flc4-mod__t" data-flc4-rv>
              <p class="flc4-kick flc4-mono"><i></i>${pad(i + 1)} / ${pad(n)} · ${esc(c.name)}</p>
              <h2 class="flc4-h2">${esc(m.n)}</h2>
              <p class="flc4-b">${esc(m.d)}</p>
              <p class="flc4-mod__s flc4-mono"><i class="is-on"></i>已联通真实业务模块</p>
              <button class="flc4-go" type="button" data-flc4-live="${esc(m.liveTab || c.liveTab)}" data-flc4-cid="${c.id}">打开${esc(m.n)}<span>→</span></button>
            </div>
            <div class="flc4-mod__w" data-flc4-rv>
              <div class="flc4-win"><div class="flc4-win__bar"><i></i><i></i><i></i><span>${esc(m.n)} · ${esc(school.name || '内蒙古大学')}</span></div><div class="flc4-win__body">${renderMockScreen(m.v, i + id.length, T.window)}</div></div>
            </div>
          </article>`
              )
              .join('')}</section>`
      }
      <section class="flc4-nx"><button type="button" data-flc4-go="${nx.id}" data-flc4-rv><p class="flc4-kick flc4-mono"><i></i>下一站 · ${nx.no} · ${GN[nx.group]}</p><span class="flc4-nx__t">${esc(nx.name)} <span>→</span></span><p class="flc4-b">${esc(nx.line)}</p></button></section>
      ${footerHTML()}`
      CR = { cx: $('[data-flc4-cx]', viewHost), copy: $('[data-flc4-cx-copy]', viewHost), cap: $('[data-flc4-cx-cap]', viewHost), art: $('[data-flc4-cx-art]', viewHost) }
      if ($('[data-flc4-hst]', viewHost)) hubBind(viewHost)
      else hubOff()
    }

    function centreState(t) {
      if (!CR.art) return null
      const sy = scroller.scrollTop
      const vh = Math.max(1, PX.h)
      const s = clamp(sy / vh, 0, 4)
      const r = CR.art.getBoundingClientRect()
      const rr_ = el.getBoundingClientRect()
      const x = r.left - rr_.left + r.width / 2
      const y = r.top - rr_.top + sy + r.height / 2 - Math.min(sy, vh * 1.4) * 0.28
      const R = Math.min(r.width, r.height) * 0.44
      const P = at(shape(shapeOf(CS.id)), x, y, R, t)
      CS.b = { vis: true, sx: x, sy: y, sr: R }
      const fold = HD.on ? ss(0.3, 0.84, s) : 0
      const sp = HD.on ? 0 : ss(0.25, 1.3, s)
      return { a: P, b: null, k: 0, light: lightOn(P, 1, false), fold, spread: sp * 0.7, fade: sp * 0.86, lightK: 1 - 0.8 * Math.max(fold, ss(0.3, 1.2, s)) }
    }

    function centreOverlays() {
      const s = clamp(scroller.scrollTop / Math.max(1, getH()), 0, 4)
      const k = 1 - ss(0.06, 0.55, s)
      put(CR.copy, 'opacity', k.toFixed(3))
      put(CR.copy, 'translate', `0 ${(-50 * (1 - k)).toFixed(1)}px`)
      put(CR.cap, 'opacity', k.toFixed(3))
      put($('.flc4-ps__cap', CR.art), 'opacity', k.toFixed(3))
      spinText('拖动旋转 · DRAG TO TURN · 拖动旋转 · DRAG · ')
      put(spinEl, 'opacity', !TOUCH && s < 0.4 ? '1' : '0')
      hdr.classList.toggle('is-solid', s > 0.85)
    }

    function compose(S) {
      if (!TRX.on || !TRX.from) return S
      const k = E.io(TRX.k)
      const D = S.b && S.k >= 0.5 ? S.b : S.a
      return { a: TRX.from, b: D, k, light: mixLight(TRX.light || S.light, S.light, k), fold: S.fold, spread: S.spread, fade: S.fade, lightK: S.lightK }
    }

    /* =====================================================================================
       Header, Menu, Ask Companion & Theme Switching
       ===================================================================================== */
    let menuOn = false
    let helpOn = false

    function renderMenu() {
      $('[data-flc4-menu-panel]').innerHTML = `
        <div class="flc4-menu__h flc4-mono"><span>${COUNT_CN}大中心</span><span>${MODS} 个模块 · ${LIVE} 个已联通</span></div>
        <div class="flc4-menu__g">${CENTRES.map(
          c =>
            `<button type="button" class="flc4-menu__a" data-flc4-go="${c.id}"${VIEW === 'centre' && CS.id === c.id ? ' aria-current="page"' : ''}><span class="flc4-mono"><i style="--c:var(--g-${c.group})"></i>${c.no} · ${(THEMES[c.id] || {}).name || GN[c.group]}</span><strong>${esc(c.name)}</strong></button>`
        ).join('')}</div>
        <div class="flc4-menu__f"><button class="flc4-pill flc4-pill--ghost" type="button" data-flc4-go="home">门户首页</button><button class="flc4-pill" type="button" data-flc4-help-open>问问学伴</button></div>`
      const st = $('[data-flc4-start-t]')
      if (st) st.textContent = VIEW === 'home' ? '开始学习' : '下一站 · ' + nextOf(CS.id).name
    }

    function setMenu(o) {
      menuOn = o
      if (o) setHelp(false)
      $('[data-flc4-menu-panel]').classList.toggle('is-on', o)
      $('[data-flc4-menu]').setAttribute('aria-expanded', String(o))
      hdr.classList.toggle('is-open', o)
    }

    const QA = [
      [`${COUNT_CN}大中心分别是做什么的？`, () => `${COUNT_CN}个中心，各管一件事：<br>` + CENTRES.map(c => `<button type="button" data-flc4-go="${c.id}">${esc(c.name)}</button>：${esc(c.line.split('，')[0])}`).join('；<br>') + '。'],
      ['我该从哪里开始学？', () => {
        const parts = []
        if (BY.learning) parts.push(`建议先进入 <button type="button" data-flc4-live="learning-knowledge" data-flc4-cid="learning">学习中心 · 知识领域图谱</button> 定位知识脉络`)
        if (BY.data) parts.push(`${parts.length ? '再到' : '建议先进入'} <button type="button" data-flc4-live="decision-learning-path" data-flc4-cid="data">数据决策中心 · 个性化学习路径</button> 查看下一步规划`)
        return parts.length ? `${parts.join('，')}。` : `建议从 <button type="button" data-flc4-go="${DEFAULT_START.id}">${esc(DEFAULT_START.name)}</button> 开始浏览。`
      }],
      ...(BY.learning ? [['知识图谱在哪里看？', () => `在 <button type="button" data-flc4-go="learning">学习中心</button>：知识领域图谱、共建课程群图谱和能力图谱均已联通，点击模块可直接进入。`]] : []),
      ['如何切换深色和浅色模式？', () => '点击右上角半圆主题按钮，或直接按键盘 <b>T</b> 键，即可在深色星尘模式与浅色青瓷钴蓝模式之间实时切换。'],
      ['粒子造型可以交互吗？', () => '可以：移动鼠标会在粒子云中划出流体尾迹，按住任意中心的 3D 粒子造型拖动即可自由旋转观察，悬停模块列表会触发光波涟漪。'],
    ]

    function say(html) {
      const log = $('[data-flc4-help-log]')
      const a = document.createElement('div')
      a.className = 'flc4-help__a'
      log.appendChild(a)
      const tmp = document.createElement('div')
      tmp.innerHTML = html
      const full = tmp.innerHTML
      const text = tmp.textContent || ''
      if (reduced) {
        a.innerHTML = full
        log.scrollTop = log.scrollHeight
        return
      }
      let i = 0
      const step = () => {
        if (destroyed) return
        i += Math.max(1, Math.round(text.length / 36))
        if (i >= text.length) {
          a.innerHTML = full
          log.scrollTop = log.scrollHeight
          return
        }
        a.textContent = text.slice(0, i)
        log.scrollTop = log.scrollHeight
        requestAnimationFrame(step)
      }
      step()
    }

    function askIntro() {
      say(`你好，我是智慧学伴。关于${esc(school.name || '内蒙古大学')}${esc(school.major || '生物制造专业')}未来学习中心，想了解什么都可以直接问我。`)
      $('[data-flc4-help-chips]').innerHTML = QA.map((q, i) => `<button type="button" data-flc4-q="${i}">${esc(q[0])}</button>`).join('')
    }

    function ask(q) {
      const log = $('[data-flc4-help-log]')
      const b = document.createElement('div')
      b.className = 'flc4-help__q'
      b.textContent = q
      log.appendChild(b)
      log.scrollTop = log.scrollHeight
      let ans = null
      const hit = QA.find(x => x[0] === q)
      if (hit) ans = hit[1]()
      if (!ans) {
        for (const c of CENTRES) {
          const m = c.mods.find(x => q.includes(x.n) || x.n.includes(q))
          if (q.includes(c.name) || m) {
            ans = m
              ? `「${esc(m.n)}」位于 <button type="button" data-flc4-go="${c.id}">${esc(c.name)}</button>：${esc(m.d)} <button type="button" data-flc4-live="${esc(m.liveTab || c.liveTab)}" data-flc4-cid="${c.id}">直接打开</button>。`
              : `<button type="button" data-flc4-go="${c.id}">${esc(c.name)}</button>：${esc(c.line)}`
            break
          }
        }
      }
      if (!ans && /深色|浅色|主题|亮色|暗色/i.test(q)) ans = QA[3][1]()
      if (!ans) ans = '可以试试询问某个中心或模块名称，例如「知识领域图谱」「产教中心」或「人才培养」。'
      setTimeout(() => !destroyed && say(ans), 240)
    }

    function setHelp(o) {
      helpOn = o
      if (o) {
        setMenu(false)
        if (!$('[data-flc4-help-log]').children.length) askIntro()
        setTimeout(() => $('[data-flc4-help-input]')?.focus({ preventScroll: true }), 220)
      }
      $('[data-flc4-help]').classList.toggle('is-on', o)
    }

    function applyThemeMode(nextMode) {
      MODE = nextMode === 'light' ? 'light' : 'dark'
      DARK = MODE === 'dark'
      T = PALETTES[MODE]
      el.classList.toggle('is-dark', DARK)
      el.classList.toggle('is-light', !DARK)
      const mb = $('[data-flc4-mode]')
      if (mb) {
        const label = DARK ? '切换到浅色' : '切换到深色'
        mb.setAttribute('aria-label', label)
        mb.title = label
      }
      if (HD.on) {
        HD.mode = ''
      }
      if (VIEW === 'centre' && CS.id && CS.id !== 'hub') {
        renderCentre(CS.id)
        reveals()
        measure()
        CR.cx?.classList.add('is-in')
      }
    }

    const themeObserver = shell
      ? new MutationObserver(() => {
          const next = shell.dataset.theme === 'light' ? 'light' : 'dark'
          if (next !== MODE) applyThemeMode(next)
        })
      : null
    if (themeObserver && shell) themeObserver.observe(shell, { attributes: true, attributeFilter: ['data-theme'] })

    /* =====================================================================================
       View Transitions, Reveals & Measure
       ===================================================================================== */
    let IO = null
    function reveals() {
      if (IO) IO.disconnect()
      IO = new IntersectionObserver(
        es =>
          es.forEach(e => {
            if (e.isIntersecting) {
              e.target.classList.add('is-in')
              IO.unobserve(e.target)
            }
          }),
        { root: scroller, rootMargin: '0px 0px -10% 0px' }
      )
      $$('[data-flc4-rv]').forEach(node => {
        node.classList.remove('is-in')
        IO.observe(node)
      })
    }

    function fitLine(h) {
      if (!h) return
      h.style.fontSize = ''
      const w = h.parentElement?.clientWidth || 0
      const sw = h.scrollWidth
      if (w && sw > w) h.style.fontSize = ((parseFloat(getComputedStyle(h).fontSize) * w) / sw * 0.98).toFixed(1) + 'px'
    }

    function measure() {
      pxFit()
      if (VIEW === 'home') {
        $$('.flc4-ps__t').forEach(fitLine)
        measureHome()
      }
      if (VIEW === 'centre') {
        if (CR.cx) CR.cx.style.height = getH() + 'px'
        fitLine($('.flc4-cx__t'))
      }
      hubMeasure()
    }

    function showView(target) {
      const hv = $('[data-flc4-view="home"]')
      const cv = $('[data-flc4-view="centre"]')
      VIEW = target === 'home' ? 'home' : 'centre'
      if (VIEW === 'home') {
        hubOff()
        cv.hidden = true
        cv.innerHTML = ''
        hv.hidden = false
        CS.id = null
        CS.b = null
        CR = {}
      } else {
        CS.id = target
        renderCentre(target)
        hv.hidden = true
        cv.hidden = false
      }
      renderMenu()
      reveals()
      measure()
    }

    function arrive() {
      if (VIEW === 'home') {
        $$('.flc4-rise', HR.hero).forEach((node, i) => {
          node.classList.remove('is-in')
          node.style.transitionDelay = 0.25 + i * 0.1 + 's'
          requestAnimationFrame(() => node.classList.add('is-in'))
        })
      } else if (CR.cx) {
        CR.cx.classList.remove('is-in')
        setTimeout(() => CR.cx?.classList.add('is-in'), reduced ? 0 : 320)
      }
    }

    function go(target, back) {
      if (busy) return
      if (target === 'home' && VIEW === 'home') {
        setMenu(false)
        setHelp(false)
        scrollToY(0)
        return
      }
      if (target === CS.id && VIEW === 'centre') {
        setMenu(false)
        scrollToY(0)
        return
      }
      busy = true
      setMenu(false)
      setHelp(false)
      const L = PX.last
      if (L) {
        const D = L.b && L.k >= 0.5 ? L.b : L.a
        TRX.from = Object.assign({}, D)
        TRX.light = L.light
        TRX.k = 0
        TRX.on = true
      }
      const old = $(`[data-flc4-view="${VIEW}"]`)
      old?.classList.add('is-out')
      setTimeout(() => {
        if (destroyed) return
        old?.classList.remove('is-out')
        const nv = $(`[data-flc4-view="${target === 'home' ? 'home' : 'centre'}"]`)
        nv?.classList.add('is-out')
        showView(target)
        scroller.scrollTop = 0
        if (target === 'home' && back) {
          const s = HM.stops.find(q => q.k === back)
          if (s) scroller.scrollTop = s.ys
        }
        TRX.k = 0
        tween(TRX, 'k', 1, reduced ? 0.01 : 1.5, E.lin, () => {
          TRX.on = false
        })
        requestAnimationFrame(() => {
          nv?.classList.remove('is-out')
          arrive()
        })
        setTimeout(() => {
          busy = false
        }, 420)
      }, reduced ? 0 : 360)
    }

    /* =====================================================================================
       Pointer Drag & Main Animation Loop
       ===================================================================================== */
    const UI_SEL = 'a,button,input,textarea,form,.flc4-hdr,.flc4-menu,.flc4-help,.flc4-win,.flc4-mods,.flc4-nx,.flc4-foot,.flc4-ps__copy,.flc4-pe__c,.flc4-cx__copy,.flc4-ph__foot,.flc4-hst,.flc4-hpn,.flc4-hs,.flc4-hc'
    function onShape(x, y) {
      const L = PX.last
      if (!L || !PX.ok) return false
      const D = L.b && L.k >= 0.5 ? L.b : L.a
      if (D.f === 'hero' || D.f === 'cloud') return false
      if (VIEW === 'centre' && scroller.scrollTop > getH() * 0.45) return false
      return Math.hypot(x - D.x, y - D.y) < D.r * 1.2
    }
    function dragFrame(dt) {
      const d = PX.drag
      if (!d.on) {
        d.yaw += d.vy * dt
        d.vy *= Math.exp(-dt * 2.2)
        d.pitch *= Math.exp(-dt * 1.4)
      }
      el.classList.toggle('is-grab', !d.on && Boolean(HS.ptr) && !HS.ui && onShape(HS.ptr[0], HS.ptr[1]))
    }

    let last = performance.now()
    let slow = 0
    let frames = 0
    function tick(now) {
      if (destroyed) return
      rafId = requestAnimationFrame(tick)
      if (paused) {
        last = now
        return
      }
      const t = now / 1000
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      runTweens(t)
      HS.mxs = lerp(HS.mxs, HS.mx, Math.min(1, dt * 2.5))
      HS.mys = lerp(HS.mys, HS.my, Math.min(1, dt * 2.5))
      dragFrame(dt)
      pxPointer(dt)
      if (PX.ok) {
        const S = VIEW === 'home' ? homeState(t) : centreState(t)
        if (S) pxDraw(compose(S), t)
      }
      if (VIEW === 'home') {
        if (HM.stops.length) homeOverlays()
      } else if (CR.copy) {
        centreOverlays()
        if (HD.on) hubFrame(t)
      }
      if (PX.ok && frames < 420) {
        frames++
        if (dt > 0.026) slow++
        if (frames % 90 === 0) {
          if (slow > 45 && PX.q > 0.76) {
            PX.q = Math.max(0.72, PX.q * 0.86)
            pxFit()
          }
          slow = 0
        }
      }
    }

    /* =====================================================================================
       Event Listeners
       ===================================================================================== */
    const onPointerMove = e => {
      const r = el.getBoundingClientRect()
      const x = e.clientX - r.left
      const y = e.clientY - r.top
      HS.mx = (x / Math.max(1, r.width)) * 2 - 1
      HS.my = (y / Math.max(1, r.height)) * 2 - 1
      if (e.pointerType === 'mouse') {
        HS.ptr = [x, y]
        HS.ui = Boolean(e.target.closest?.(UI_SEL))
      }
      const d = PX.drag
      if (d.on) {
        const dx = e.clientX - d.lx
        const dy = e.clientY - d.ly
        d.lx = e.clientX
        d.ly = e.clientY
        d.yaw += dx * 0.0075
        d.vy = lerp(d.vy, dx * 0.45, 0.5)
        d.pitch = clamp(d.pitch + dy * 0.004, -0.55, 0.55)
      }
    }
    const onPointerLeave = () => {
      HS.ptr = null
    }
    const onPointerDown = e => {
      const r = el.getBoundingClientRect()
      const x = e.clientX - r.left
      const y = e.clientY - r.top
      if (e.pointerType !== 'mouse' || e.button !== 0 || e.target.closest?.(UI_SEL) || e.target.closest?.('[contenteditable="true"]') || !onShape(x, y)) return
      const d = PX.drag
      d.on = true
      d.lx = e.clientX
      d.ly = e.clientY
      d.vy = 0
      el.classList.add('is-dragging')
      e.preventDefault()
    }
    const onPointerUp = () => {
      if (!PX.drag.on) return
      PX.drag.on = false
      el.classList.remove('is-dragging')
    }
    const onPointerOver = e => {
      const btn = e.target.closest?.('.flc4-ps__mods button, .flc4-ps__mods a')
      if (btn && btn !== HM.hot) {
        PX.pulse = 1
        PX.pt0 = performance.now() / 1000
      }
      HM.hot = btn || null
    }
    const onScroll = () => {
      if (HS.ptr) {
        const r = el.getBoundingClientRect()
        const hit = document.elementFromPoint(r.left + HS.ptr[0], r.top + HS.ptr[1])
        HS.ui = Boolean(hit && hit.closest?.(UI_SEL))
      }
    }
    const onClick = e => {
      const target = e.target
      const liveBtn = target.closest('[data-flc4-live]')
      if (liveBtn) {
        e.preventDefault()
        setMenu(false)
        setHelp(false)
        const tabId = liveBtn.dataset.flc4Live
        const cid = liveBtn.dataset.flc4Cid || CS.id || 'hub'
        flc.enterParticleTab?.(tabId, cid)
        return
      }
      const goBtn = target.closest('[data-flc4-go]')
      if (goBtn) {
        e.preventDefault()
        go(goBtn.dataset.flc4Go, goBtn.dataset.flc4Back)
        return
      }
      if (target.closest('[data-flc4-browse]')) {
        setMenu(false)
        const s = HM.stops.find(q => q.k === CENTRES[0].id) || HM.stops[1]
        scrollToY(s ? s.ys : getH())
        return
      }
      if (target.closest('[data-flc4-mods-go]')) {
        if (HD.on) {
          scrollToY(HD.studyTop + HD.cj[0] * getH())
          return
        }
        const m = $('.flc4-mod')
        if (m) scrollToY(m.getBoundingClientRect().top - scroller.getBoundingClientRect().top + scroller.scrollTop - 60)
        return
      }
      if (target.closest('[data-flc4-help-open]')) {
        setHelp(true)
        return
      }
      if (target.closest('[data-flc4-help-close]')) {
        setHelp(false)
        return
      }
      if (target.closest('[data-flc4-menu-open]')) {
        setMenu(true)
        return
      }
      if (target.closest('[data-flc4-menu]')) {
        setMenu(!menuOn)
        return
      }
      if (target.closest('[data-flc4-mode]')) {
        const next = DARK ? 'light' : 'dark'
        if (shell) {
          shell.dataset.theme = next
          try { root.localStorage.setItem('major-results-page-view-theme', next) } catch { /* ignore */ }
        }
        applyThemeMode(next)
        return
      }
      if (target.closest('[data-flc4-start]')) {
        if (VIEW === 'home') flc.enterParticleTab?.(DEFAULT_START.liveTab, DEFAULT_START.id)
        else go(nextOf(CS.id).id)
        return
      }
      const qBtn = target.closest('[data-flc4-q]')
      if (qBtn) {
        ask(QA[+qBtn.dataset.flc4Q][0])
        return
      }
      if (menuOn && !target.closest('.flc4-menu')) {
        setMenu(false)
        return
      }
    }
    const onSubmit = e => {
      e.preventDefault()
      const inp = $('[data-flc4-help-input]')
      const v = inp.value.trim()
      if (!v) return
      inp.value = ''
      ask(v)
    }
    const onKeyDown = e => {
      if (paused) return
      if (e.target.closest?.('[contenteditable="true"]')) return
      if (e.key === 'Escape') {
        setMenu(false)
        setHelp(false)
      }
      if ((e.key === 't' || e.key === 'T') && !e.metaKey && !e.ctrlKey && !e.altKey && !e.target.closest?.('input,textarea,[contenteditable]')) {
        const next = DARK ? 'light' : 'dark'
        if (shell) {
          shell.dataset.theme = next
          try { root.localStorage.setItem('major-results-page-view-theme', next) } catch { /* ignore */ }
        }
        applyThemeMode(next)
      }
    }

    const onTextChange = e => {
      const key = e?.detail?.key
      const value = e?.detail?.value
      if (!key || typeof value !== 'string') return
      const m = /^particle:centre:([^:]+):(say|line)$/.exec(key)
      if (!m) return
      const c = BY[m[1]]
      if (!c) return
      c[m[2]] = value
      if (m[2] === 'line') {
        el.querySelectorAll(`.flc4-nx button[data-flc4-go="${c.id}"] .flc4-b`).forEach(p => {
          p.textContent = value
        })
      }
    }

    el.addEventListener('pointermove', onPointerMove, { passive: true })
    el.addEventListener('pointerleave', onPointerLeave)
    el.addEventListener('pointerdown', onPointerDown)
    root.addEventListener('pointerup', onPointerUp)
    el.addEventListener('pointerover', onPointerOver)
    scroller.addEventListener('scroll', onScroll, { passive: true })
    el.addEventListener('click', onClick)
    $('[data-flc4-help-form]').addEventListener('submit', onSubmit)
    root.addEventListener('keydown', onKeyDown)
    root.addEventListener('results-text-change', onTextChange)

    const ro = new ResizeObserver(() => measure())
    ro.observe(el)

    /* =====================================================================================
       Boot
       ===================================================================================== */
    PX.F.cloud = SHP.cloud()
    PX.ok = Boolean(root.WebGL2RenderingContext) && pxInit()
    if (!PX.ok) el.classList.add('no-gl')

    buildHome()
    showView('home')
    pxFit()
    measure()

    TRX.from = { f: 'cloud', x: PX.w / 2, y: PX.h * 0.5, r: PX.h * 0.5, al: 0.9, yaw: 0, pitch: 0 }
    TRX.light = { b: [[0, 3, 0, -1, 0.2, 0, 1], [0, 3, 0, -1, 0.2, 0, 1]], pool: [PX.w / 2, PX.h / 2, 10, 0] }
    TRX.on = true
    TRX.k = 0
    const startHeroMorph = () => {
      if (destroyed || TRX.started) return
      TRX.started = true
      if (!PX.F.hero) {
        PX.F.hero = heroShape()
        pxUpload('hero')
      }
      tween(TRX, 'k', 1, reduced ? 0.01 : 2.8, E.lin, () => {
        TRX.on = false
      })
      setTimeout(buildLater, 450)
    }
    setTimeout(startHeroMorph, 80)

    rafId = requestAnimationFrame(tick)
    setTimeout(() => {
      if (destroyed) return
      measure()
      el.classList.add('is-ready')
      arrive()
    }, 120)

    return {
      setPaused(flag) {
        paused = Boolean(flag)
        if (!paused) {
          last = performance.now()
          measure()
        }
      },
      go,
      getCentreMeta(cid) {
        return BY[cid] || null
      },
      destroy() {
        destroyed = true
        cancelAnimationFrame(rafId)
        clearTimeout(idleTimer)
        ro.disconnect()
        if (IO) IO.disconnect()
        if (themeObserver) themeObserver.disconnect()
        root.removeEventListener('pointerup', onPointerUp)
        root.removeEventListener('keydown', onKeyDown)
        root.removeEventListener('results-text-change', onTextChange)
        el.remove()
      },
    }
  }

  root.FutureLearningCenterParticle = { mount, PALETTES }
})(globalThis)
