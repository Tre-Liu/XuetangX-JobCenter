/* Lumina Point-Cloud 3D Campus portal for 未来学习中心3 (variant="lumina").
   Fuses the WebGL2 100k-point campus, 360-dot Panorama Hub storytelling, and live interactive centres
   inside a strict viewport-locked container. Shared by Vue (App.vue) and static index.html. */
;(function (root) {
  if (root.FutureLearningCenterLumina) return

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

  /* Dark: Obsidian & Periwinkle; Light: Redesigned Porcelain Mist & Cerulean Jade */
  const PALETTES = {
    dark: {
      accent: '#8E9BFF',
      window: '#3446D4',
      people: '#DCE4F5',
      groups: { build: '#5B8CFF', learn: '#3FD6C4', industry: '#FFB54D', decide: '#C48DFF' },
    },
    light: {
      accent: '#0D7A72',
      window: '#0D7A72',
      people: '#334E68',
      groups: { build: '#1D56B8', learn: '#0D8A7B', industry: '#C96A1B', decide: '#6D46C1' },
    },
  }

  const GN = { build: '专业建设', learn: '教与学', industry: '产教融合', decide: '数据决策' }

  const LAYOUT = {
    hub: [0, 0],
    talent: [-0.5, 0.38],
    problem: [-0.72, -0.06],
    resource: [-0.47, -0.52],
    learning: [0.04, -0.73],
    industry: [0.54, -0.47],
    quality: [0.73, 0.02],
    open: [0.5, 0.42],
    data: [0.03, 0.69],
  }
  const SHAPE_OF = {
    hub: 'halo',
    talent: 'terrace',
    problem: 'orb',
    resource: 'wave',
    learning: 'bowl',
    industry: 'twin',
    quality: 'lotus',
    open: 'canopy',
    data: 'lattice',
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
        liveTab: 'talent',
        line: `${major}专业概况、课程—能力—岗位全景、名师风采与优秀课程，专业全貌从这里展开。`,
        say: '专业的全貌，一处看全。',
        mods: [
          { n: '专业概况', d: '专业定位、毕业学分、师资结构与科研底蕴，一屏看清专业基本面。', v: 'overview', liveTab: 'talent' },
          { n: '专业全景', d: '从课程群到核心能力再到目标岗位，专业来龙去脉连成一张全景图。', v: 'pano', liveTab: 'learning-course-group' },
          { n: '名师风采', d: '国家级一流课程负责人、国家重点实验室带头人与骨干教师团队一览。', v: 'people', liveTab: 'talent' },
          { n: '优秀课程', d: '专业核心精品课、前沿特色示范课与产教融合课程按课程群汇集。', v: 'courses', liveTab: 'learning-course-group' },
        ],
      },
      {
        id: 'talent',
        name: '人才培养',
        en: 'Talent Development',
        group: 'build',
        liveTab: 'talent',
        line: '培养方案全文、章节导航、学分构成与毕业要求，一路读懂卓越工程人才的培养路径。',
        say: '人才怎么培养，一路读懂。',
        mods: [
          { n: '培养方案', d: '培养目标、培养规格与课程体系逐条可查，完整对应国家“双一流”学科标准。', v: 'doc', liveTab: 'talent' },
          { n: '章节导航', d: '按培养方案章节与模块快速定位，关键条款与学时结构一目了然。', v: 'toc', liveTab: 'talent' },
          { n: '学分构成', d: `准予毕业总学分 ${school.totalCredits || 165} 学分，通识、基础、核心、方向与实践清晰分布。`, v: 'donut', liveTab: 'talent' },
          { n: '毕业要求', d: '四大毕业要求与 12 项观测指标点，支撑关系矩阵化呈现。', v: 'matrix', liveTab: 'talent' },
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
          { n: '全产业链图谱', d: '贯通上游生物元件、中游规模发酵与下游医药乳品应用环节，标注专业对接位。', v: 'chain', liveTab: 'industry' },
          { n: '岗位能力画像', d: '典型研发、工艺、质控与智能制造岗位所需知识、技能与素养立体呈现。', v: 'radar', liveTab: 'industry' },
          { n: '产教联动', d: '区域龙头企业、真实项目与核心课程之间的协同对接关系持续更新。', v: 'link', liveTab: 'industry' },
        ],
      },
      {
        id: 'quality',
        name: '素养中心',
        en: 'Literacy & Values',
        group: 'learn',
        liveTab: 'literacy',
        line: '以专业素养图谱、观测点矩阵和课程思政为主线，兴蒙固边，育人与育才同行。',
        say: '以素养为主线，育人亦育才。',
        mods: [
          { n: '专业素养图谱', d: '科学精神、工程伦理、绿色制造与家国情怀按维度展开至每门核心课。', v: 'tree', liveTab: 'literacy' },
          { n: '课程思政', d: '思政元素融入专业课程的实践案例与育人主线全景呈现。', v: 'timeline', liveTab: 'literacy' },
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
          { n: '校际协作', d: '高水平院校间课程互选、师资协同与优质实验资源共享。', v: 'net', liveTab: 'sharing' },
          { n: '产教联合体', d: '高校、科研院所与生物制造龙头企业共建联合体与项目一览。', v: 'union', liveTab: 'sharing' },
          { n: '重点实验室', d: '国家与省部级重点实验室、大型仪器与开放实训预约互通。', v: 'lab', liveTab: 'sharing' },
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
      c.say = getSavedText(`lumina:centre:${c.id}:say`, c.defaultSay)
      c.line = getSavedText(`lumina:centre:${c.id}:line`, c.defaultLine)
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

  /* ---------------- 3D building shapes ---------------- */
  const CURV = 0.05
  const gy = (x, z) => -(x * x + z * z) * CURV
  const SP = 0.0042

  function createWorldBuilder() {
    let SEED = 11
    const rand = () => (SEED = (SEED * 16807) % 2147483647) / 2147483647

    function loop(put, a, b, y, e, rot, s, tag, sp) {
      e = e || 2
      rot = rot || 0
      s = s || 1
      tag = tag || 0
      sp = sp || SP
      const per = TAU * Math.sqrt((a * a + b * b) / 2) * (e > 2 ? 1.1 : 1)
      const n = Math.max(16, Math.round(per / sp))
      const cr = Math.cos(rot)
      const sr = Math.sin(rot)
      for (let i = 0; i < n; i++) {
        const t = ((i + rand() * 0.35) / n) * TAU
        const c = Math.cos(t)
        const si = Math.sin(t)
        const x = a * Math.sign(c) * Math.pow(Math.abs(c), 2 / e)
        const z = b * Math.sign(si) * Math.pow(Math.abs(si), 2 / e)
        put(x * cr - z * sr, y, x * sr + z * cr, s, tag)
      }
    }
    function seg(put, x1, y1, z1, x2, y2, z2, s, tag, sp) {
      s = s || 1
      tag = tag || 0
      sp = sp || SP
      const L = Math.hypot(x2 - x1, y2 - y1, z2 - z1)
      const n = Math.max(1, Math.round(L / sp))
      for (let i = 0; i <= n; i++) {
        const t = i / n
        put(x1 + (x2 - x1) * t, y1 + (y2 - y1) * t, z1 + (z2 - z1) * t, s, tag)
      }
    }
    function ball(put, r, yc, n, s, tag, hemi) {
      for (let i = 0; i < n; i++) {
        const k = (i + 0.5) / n
        const y = hemi ? k : 1 - 2 * k
        const rr = Math.sqrt(Math.max(0, 1 - y * y))
        const th = i * 2.39996323
        put(Math.cos(th) * rr * r, yc + y * r, Math.sin(th) * rr * r, s || 1, tag || 0)
      }
    }

    const SHAPES = {
      halo(put) {
        for (let i = 0; i < 3; i++) loop(put, 0.165 - i * 0.008, 0.165 - i * 0.008, i * 0.009, 5, 0.3, 1.05)
        for (let y = 0.03; y <= 0.127; y += 0.0105) loop(put, 0.094, 0.094, y, 2, 0, 0.9, 3)
        for (let k = 0; k < 40; k++) {
          const t = (k / 40) * TAU
          seg(put, Math.cos(t) * 0.094, 0.03, Math.sin(t) * 0.094, Math.cos(t) * 0.094, 0.126, Math.sin(t) * 0.094, 0.6, 3, 0.007)
        }
        ball(put, 0.094, 0.126, 1100, 0.95, 0, true)
        for (let la = 1; la < 6; la++) {
          const yy = (la / 6) * 0.094
          const rr = Math.sqrt(0.094 * 0.094 - yy * yy)
          loop(put, rr, rr, 0.126 + yy, 2, 0, 0.8, 1, 0.006)
        }
        loop(put, 0.18, 0.18, 0.17, 2, 0, 1.5, 1, 0.0028)
        loop(put, 0.172, 0.172, 0.176, 2, 0, 1, 0, 0.0034)
        seg(put, 0, 0.22, 0, 0, 0.33, 0, 1.2, 1, 0.0035)
        put(0, 0.335, 0, 3.2, 1)
        return { h: 0.33, r: 0.18 }
      },
      terrace(put) {
        const N = 10
        for (let i = 0; i < N; i++) {
          const a = 0.098 * (1 - i * 0.062)
          const y = i * 0.025
          const r = i * 0.14
          loop(put, a, a, y, 5, r, 1.05)
          loop(put, a * 0.985, a * 0.985, y + 0.012, 5, r, 0.55, 3, 0.006)
          loop(put, a * 0.9, a * 0.9, y + 0.004, 5, r, 0.75, 2, 0.007)
        }
        seg(put, 0, N * 0.025, 0, 0, N * 0.025 + 0.05, 0, 1, 1, 0.004)
        return { h: N * 0.025 + 0.05, r: 0.1 }
      },
      orb(put) {
        for (let y = 0; y <= 0.04; y += 0.01) loop(put, 0.112, 0.112, y, 2, 0, 0.95)
        ball(put, 0.088, 0.14, 1700, 1, 0)
        for (let la = -4; la <= 4; la++) {
          const yy = (la / 5) * 0.088
          const rr = Math.sqrt(0.088 * 0.088 - yy * yy)
          loop(put, rr, rr, 0.14 + yy, 2, 0, 0.7, 1, 0.0065)
        }
        const n = Math.round((TAU * 0.155) / 0.0028)
        const tl = 0.32
        for (let i = 0; i < n; i++) {
          const t = (i / n) * TAU
          const x = Math.cos(t) * 0.155
          const z = Math.sin(t) * 0.155
          put(x, 0.14 + z * Math.sin(tl), z * Math.cos(tl), 1.4, 1)
        }
        return { h: 0.23, r: 0.16 }
      },
      wave(put) {
        const A = 0.165
        const Bd = 0.068
        const roof = x => 0.064 + 0.018 * Math.sin(x * 26 + 0.6)
        for (let y = 0; y <= 0.05; y += 0.0125) loop(put, A, Bd, y, 7, 0, 0.95)
        for (let x = -A; x <= A; x += 0.0055) for (let z = -Bd; z <= Bd + 1e-9; z += 0.0113) put(x, roof(x) + 0.003 * Math.cos(z * 50), z, 0.75, 0)
        for (let x = -A + 0.008; x < A; x += 0.0145) {
          seg(put, x, 0, Bd + 0.003, x, roof(x), Bd + 0.003, 0.65, 3, 0.006)
          seg(put, x, 0, -Bd - 0.003, x, roof(x), -Bd - 0.003, 0.65, 3, 0.006)
        }
        for (let x = -A; x <= A; x += 0.0035) {
          put(x, roof(x), Bd, 1.1, 1)
          put(x, roof(x), -Bd, 1.1, 1)
        }
        return { h: 0.09, r: 0.17 }
      },
      bowl(put) {
        for (let y = 0; y <= 0.079; y += 0.0115) {
          const g = 1 + y * 0.9
          loop(put, 0.122 * g, 0.122 * g, y, 5, 0, 1)
        }
        loop(put, 0.083, 0.083, 0.079, 5, 0, 1, 1)
        loop(put, 0.083, 0.083, 0, 5, 0, 0.6)
        for (let r = 0.09; r < 0.13; r += 0.008) loop(put, r, r, 0.081, 5, 0, 0.5, 2, 0.008)
        for (let x = -0.075; x <= 0.075; x += 0.008) {
          for (let z = -0.075; z <= 0.075; z += 0.008) {
            const e = Math.pow(Math.abs(x / 0.078), 5) + Math.pow(Math.abs(z / 0.078), 5)
            if (e < 1) put(x, 0.003, z, 0.8, Math.hypot(x / 0.032, z / 0.02) < 1 ? 4 : 2)
          }
        }
        return { h: 0.09, r: 0.14 }
      },
      twin(put) {
        const TT = [
          [-0.058, -0.01, 0.29, 0.042],
          [0.062, 0.012, 0.215, 0.038],
        ]
        loop(put, 0.13, 0.07, 0, 6, 0, 0.9)
        loop(put, 0.13, 0.07, 0.012, 6, 0, 0.7)
        for (const [x, z, h, a] of TT) {
          const p = (X, Y, Z, s, t) => put(X + x, Y, Z + z, s, t)
          for (let y = 0; y <= h; y += 0.0125) loop(p, a, a, y, 7, 0, 0.95, y > h - 0.02 ? 1 : 3)
          for (const [cx, cz] of [[a, a], [-a, a], [a, -a], [-a, -a]]) seg(p, cx * 0.97, 0, cz * 0.97, cx * 0.97, h, cz * 0.97, 1.1, 1, 0.0045)
          seg(p, 0, h, 0, 0, h + 0.04, 0, 1, 1, 0.004)
        }
        for (const yb of [0.1, 0.165]) {
          for (const dz of [-0.012, 0.012]) {
            for (const dy of [0, 0.013]) seg(put, -0.016, yb + dy, dz - 0.01, 0.024, yb + dy, dz + 0.012, 1, 1, 0.0035)
          }
        }
        return { h: 0.33, r: 0.14 }
      },
      lotus(put) {
        for (let y = 0; y <= 0.09; y += 0.011) loop(put, 0.03, 0.03, y, 2, 0, 0.9, y > 0.07 ? 1 : 3)
        const P = 9
        for (let k = 0; k < P; k++) {
          const th = (k / P) * TAU + 0.2
          for (let q = 0; q <= 84; q++) {
            const u = q / 84
            const r = 0.035 + u * 0.1
            const y = 0.012 + 0.125 * u * u
            const w = 0.048 * Math.sin(Math.PI * Math.pow(u, 0.75))
            for (const sg of [-1, 1]) {
              const a = th + (sg * w) / r
              put(Math.cos(a) * r, y, Math.sin(a) * r, 1.05, u > 0.9 ? 1 : 0)
            }
            if (q % 3 === 0) put(Math.cos(th) * r, y, Math.sin(th) * r, 0.7, 1)
            if (rand() < 0.4) {
              const a = th + ((rand() * 2 - 1) * w) / r
              put(Math.cos(a) * r, y, Math.sin(a) * r, 0.55, 0)
            }
          }
        }
        return { h: 0.15, r: 0.14 }
      },
      canopy(put) {
        const A = 0.14
        const roof = (x, z) => 0.1 + 0.035 * ((x * x - z * z) / (A * A))
        for (let i = -7; i <= 7; i++) {
          const c = (i / 7) * A
          const edge = Math.abs(i) === 7
          for (let t = -A; t <= A + 1e-9; t += 0.004) {
            put(c, roof(c, t), t, edge ? 1.2 : 0.8, edge ? 1 : 0)
            put(t, roof(t, c), c, edge ? 1.2 : 0.8, edge ? 1 : 0)
          }
        }
        for (const cx of [-0.09, -0.03, 0.03, 0.09]) {
          for (const cz of [-0.09, -0.03, 0.03, 0.09]) {
            if (Math.abs(cx) > 0.05 || Math.abs(cz) > 0.05) seg(put, cx, 0, cz, cx, roof(cx, cz), cz, 0.9, 3, 0.005)
          }
        }
        loop(put, 0.05, 0.032, 0, 4, 0, 0.8)
        loop(put, 0.05, 0.032, 0.014, 4, 0, 0.8, 3)
        loop(put, 0.05, 0.032, 0.028, 4, 0, 0.8)
        return { h: 0.15, r: 0.15 }
      },
      lattice(put) {
        const n = 5
        const m = 10
        const s = 0.021
        const o = ((n - 1) / 2) * s
        const top = 0.01 + (m - 1) * s
        for (let i = 0; i < n; i++) {
          for (let j = 0; j < m; j++) {
            for (let k = 0; k < n; k++) {
              const x = i * s - o
              const y = 0.01 + j * s
              const z = k * s - o
              const shell = i === 0 || i === n - 1 || k === 0 || k === n - 1
              const edge = (i === 0 || i === n - 1) && (k === 0 || k === n - 1)
              put(x, y, z, edge ? 1.6 : 1.15, edge ? 1 : 0)
              if (i < n - 1) seg(put, x, y, z, x + s, y, z, 0.5, 0, 0.0052)
              if (k < n - 1) seg(put, x, y, z, x, y, z + s, 0.5, 0, 0.0052)
              if (j < m - 1 && shell) seg(put, x, y, z, x, y + s, z, 0.5, 3, 0.0052)
            }
          }
        }
        for (const [yy, tl] of [[0.07, 0.25], [0.15, -0.3]]) {
          const R = 0.085
          const N = Math.round((TAU * R) / 0.003)
          for (let q = 0; q < N; q++) {
            const t = (q / N) * TAU
            const x = Math.cos(t) * R
            const z = Math.sin(t) * R
            put(x, yy + z * Math.sin(tl), z * Math.cos(tl), 1.2, 1)
          }
        }
        for (let y = top; y < top + 0.24; y += 0.0045) put(0, y, 0, 1.3 * (1 - (y - top) / 0.26), 1)
        loop(put, 0.07, 0.07, 0, 5, 0, 0.8)
        return { h: top + 0.05, r: 0.11 }
      },
    }

    function palFor(dark) {
      return dark
        ? {
            land: [92, 118, 160, 72],
            far: [80, 100, 140, 46],
            edge: [130, 150, 200, 90],
            plaza: [130, 150, 200, 70],
            park: [70, 196, 130, 120],
            water: [80, 150, 255, 140],
            shore: [120, 180, 255, 150],
            path: [236, 220, 190, 118],
            ring: [170, 185, 255, 150],
            hl: [1, 1, 1],
            glow: [0.2, 0.26, 0.62],
          }
        : {
            /* Porcelain & Cerulean-Jade Daylight Palette */
            land: [116, 146, 178, 76],
            far: [152, 174, 198, 42],
            edge: [82, 118, 156, 102],
            plaza: [96, 132, 168, 78],
            park: [24, 152, 112, 158],
            water: [28, 148, 202, 165],
            shore: [14, 122, 178, 188],
            path: [174, 138, 92, 128],
            ring: [13, 122, 114, 172],
            hl: [0.05, 0.36, 0.35],
            glow: [0.24, 0.66, 0.7],
          }
    }

    function tagCol(tag, gc, dark) {
      if (dark) {
        if (tag === 1) return [255, 255, 255, 255]
        if (tag === 2) return [110, 226, 150, 190]
        if (tag === 4) return [110, 180, 255, 200]
        const w = tag === 3 ? 0.15 : 0.3 + rand() * 0.32
        return [...mixc(gc, [255, 255, 255], w), tag === 3 ? 150 : 226]
      }
      /* Crisp jewel-toned architectural edges on porcelain white instead of harsh black */
      if (tag === 1) return [...mixc(gc, [12, 32, 52], 0.28), 245]
      if (tag === 2) return [22, 148, 106, 205]
      if (tag === 4) return [24, 140, 196, 208]
      const w = tag === 3 ? 0.1 : rand() * 0.18
      return [...mixc(gc, [242, 248, 252], w), tag === 3 ? 168 : 232]
    }

    function build(centres, themePalette, dark, isPhone) {
      SEED = 11
      const PAL = palFor(dark)
      const F = []
      const K = []
      const add = (x, y, z, size, layer, c, ax = 0, ay = 0, az = 0, aw = 0) => {
        F.push(x, y, z, size, layer, rand(), ax, ay, az, aw)
        K.push(c[0], c[1], c[2], c[3])
      }
      const outerCount = centres.filter(c => c.id !== 'hub').length
      const dynamicLayout = {}
      if (outerCount >= 1 && outerCount < 8) {
        const radius = outerCount === 7 ? 0.72 : outerCount >= 5 ? 0.68 : outerCount >= 3 ? 0.62 : 0.56
        const startAngle = Math.atan2(0.38, -0.5)
        let outerIdx = 0
        for (const c of centres) {
          if (c.id === 'hub') {
            dynamicLayout[c.id] = [0, 0]
          } else {
            const ang = startAngle + (outerIdx / outerCount) * TAU
            dynamicLayout[c.id] = [Math.cos(ang) * radius, Math.sin(ang) * radius]
            outerIdx += 1
          }
        }
      }
      const B = centres.map((c, i) => {
        const [x, z] = dynamicLayout[c.id] || LAYOUT[c.id] || [0, 0]
        const pts = []
        const info = (SHAPES[SHAPE_OF[c.id]] || SHAPES.halo)((a, b, d, s = 1, t = 0) => pts.push(a, b, d, s, t))
        return {
          id: c.id,
          k: i + 1,
          x,
          z,
          y: gy(x, z),
          h: info.h,
          r: info.r,
          pts,
          rot: i === 0 ? 0 : Math.atan2(-z, -x) + Math.PI / 2,
          gc: hexRgb(themePalette.groups[c.group] || themePalette.accent),
          sx: 0,
          sy: 0,
          sr: 0,
          sTop: 0,
          vis: false,
        }
      })
      const byId = Object.fromEntries(B.map(b => [b.id, b]))
      const near = (x, z, p) => {
        for (const b of B) if (Math.hypot(x - b.x, z - b.z) < b.r + p) return true
        return false
      }
      const LK = [
        [0.32, 0.2, 0.12, 0.062, 0.45],
        [-0.27, -0.25, 0.07, 0.045, -0.5],
      ]
      const inLake = (x, z) =>
        LK.some(([cx, cz, a, b, r]) => {
          const dx = x - cx
          const dz = z - cz
          const c = Math.cos(r)
          const s = Math.sin(r)
          const u = dx * c + dz * s
          const v = -dx * s + dz * c
          return (u * u) / (a * a) + (v * v) / (b * b) < 1
        })
      const bnd = t => 1.1 + 0.07 * Math.sin(3 * t + 1.2) + 0.045 * Math.sin(5 * t + 0.4) + 0.03 * Math.sin(7 * t + 2.1)

      const g = isPhone ? 0.017 : 0.0128
      for (let x = -1.8; x <= 1.8; x += g) {
        for (let z = -1.8; z <= 1.8; z += g) {
          const jx = x + (rand() - 0.5) * g * 0.6
          const jz = z + (rand() - 0.5) * g * 0.6
          const r = Math.hypot(jx, jz)
          const e = bnd(Math.atan2(jz, jx))
          if (r > e) {
            const k = Math.exp(-(r - e) * 2.6)
            if (rand() > k * 0.6) continue
            add(jx, gy(jx, jz), jz, 1.25, 0, [PAL.far[0], PAL.far[1], PAL.far[2], PAL.far[3] * (0.35 + 0.65 * k)])
            continue
          }
          if (inLake(jx, jz) || near(jx, jz, 0.012)) continue
          add(jx, gy(jx, jz), jz, 1.4, 0, PAL.land)
        }
      }
      for (let i = 0, n = Math.round((TAU * 1.12) / 0.0055); i < n; i++) {
        const t = (i / n) * TAU
        const e = bnd(t)
        const x = Math.cos(t) * e
        const z = Math.sin(t) * e
        add(x, gy(x, z), z, 1.3, 0, PAL.edge)
      }
      for (const b of B) {
        for (let x = -b.r - 0.02; x <= b.r + 0.02; x += 0.0085) {
          for (let z = -b.r - 0.02; z <= b.r + 0.02; z += 0.0085) {
            if (Math.hypot(x, z) > b.r + 0.012) continue
            add(b.x + x, gy(b.x + x, b.z + z), b.z + z, 1.2, 0, PAL.plaza)
          }
        }
      }
      for (const [cx, cz, a, bb, r] of LK) {
        const c = Math.cos(r)
        const s = Math.sin(r)
        for (let x = -a; x <= a; x += 0.0085) {
          for (let z = -bb; z <= bb; z += 0.0085) {
            if ((x * x) / (a * a) + (z * z) / (bb * bb) > 1) continue
            const X = cx + x * c - z * s
            const Z = cz + x * s + z * c
            add(X, gy(X, Z) - 0.002, Z, 1.5, 1, PAL.water, 1)
          }
        }
        const n = Math.round((TAU * Math.sqrt((a * a + bb * bb) / 2)) / 0.0045)
        for (let i = 0; i < n; i++) {
          const t = (i / n) * TAU
          const x = Math.cos(t) * a
          const z = Math.sin(t) * bb
          const X = cx + x * c - z * s
          const Z = cz + x * s + z * c
          add(X, gy(X, Z), Z, 1.3, 1, PAL.shore, 1)
        }
      }
      const tree = (x, z, sz) => {
        const h = 0.007 + rand() * 0.012 * sz
        for (let k = 0; k < 6; k++) add(x + (rand() - 0.5) * 0.01 * sz, gy(x, z) + h * (0.35 + rand() * 0.65), z + (rand() - 0.5) * 0.01 * sz, 1.45, 1, PAL.park)
      }
      for (let c = 0; c < (isPhone ? 40 : 68); c++) {
        let x = 0
        let z = 0
        let ok = false
        for (let tr = 0; tr < 40 && !ok; tr++) {
          const r = Math.sqrt(rand()) * 1.05
          const t = rand() * TAU
          x = Math.cos(t) * r
          z = Math.sin(t) * r
          ok = !near(x, z, 0.07) && !inLake(x, z) && r < bnd(t) - 0.05
        }
        if (!ok) continue
        const N = 6 + ((rand() * 22) | 0)
        const sp = 0.02 + rand() * 0.05
        for (let i = 0; i < N; i++) {
          const tx = x + (rand() - 0.5) * sp * 2
          const tz = z + (rand() - 0.5) * sp * 2
          if (near(tx, tz, 0.03) || inLake(tx, tz)) continue
          tree(tx, tz, 1)
        }
      }
      const paths = []
      const curve = (x1, z1, x2, z2, cx, cz) => {
        const Ln = Math.hypot(x2 - x1, z2 - z1)
        const n = Math.max(2, Math.round(Ln / 0.0042))
        const p = []
        for (let i = 0; i <= n; i++) {
          const t = i / n
          const a = (1 - t) * (1 - t)
          const m = 2 * (1 - t) * t
          const q = t * t
          p.push([a * x1 + m * cx + q * x2, a * z1 + m * cz + q * z2])
        }
        return p
      }
      const hub = B[0]
      const ring = B.slice(1).sort((a, b) => Math.atan2(a.z, a.x) - Math.atan2(b.z, b.x))
      for (const b of B.slice(1)) {
        const d = Math.hypot(b.x - hub.x, b.z - hub.z)
        const ux = (b.x - hub.x) / d
        const uz = (b.z - hub.z) / d
        const bend = b.k % 2 ? 0.04 : -0.04
        const x1 = hub.x + ux * (hub.r + 0.03)
        const z1 = hub.z + uz * (hub.r + 0.03)
        const x2 = b.x - ux * (b.r + 0.03)
        const z2 = b.z - uz * (b.r + 0.03)
        paths.push(curve(x1, z1, x2, z2, (x1 + x2) / 2 - uz * bend, (z1 + z2) / 2 + ux * bend))
      }
      for (let i = 0; i < ring.length; i++) {
        const a = ring[i]
        const b = ring[(i + 1) % ring.length]
        const d = Math.hypot(b.x - a.x, b.z - a.z)
        const ux = (b.x - a.x) / d
        const uz = (b.z - a.z) / d
        const x1 = a.x + ux * (a.r + 0.03)
        const z1 = a.z + uz * (a.r + 0.03)
        const x2 = b.x - ux * (b.r + 0.03)
        const z2 = b.z - uz * (b.r + 0.03)
        const mx = (x1 + x2) / 2
        const mz = (z1 + z2) / 2
        const ml = Math.hypot(mx, mz) || 1
        paths.push(curve(x1, z1, x2, z2, mx + (mx / ml) * 0.07, mz + (mz / ml) * 0.07))
      }
      for (const p of paths) {
        for (const [x, z] of p) add(x, gy(x, z) + 0.001, z, 1.3, 2, PAL.path)
        for (let i = 6; i < p.length - 7; i += 11) {
          const [x, z] = p[i]
          const [x2, z2] = p[i + 1]
          const dx = x2 - x
          const dz = z2 - z
          const l = Math.hypot(dx, dz) || 1
          for (const s of [-1, 1]) {
            const tx = x - (dz / l) * 0.016 * s
            const tz = z + (dx / l) * 0.016 * s
            if (!near(tx, tz, 0.02) && !inLake(tx, tz)) tree(tx, tz, 0.7)
          }
        }
      }
      for (const b of B) {
        const R = b.r + 0.024
        const n = Math.round((TAU * R) / 0.0035)
        for (let i = 0; i < n; i++) {
          const t = (i / n) * TAU
          const x = b.x + Math.cos(t) * R
          const z = b.z + Math.sin(t) * R
          add(x, gy(x, z) + 0.001, z, 1.2, 4, PAL.ring, 0, 0, 0, b.k)
        }
        const R2 = b.r + 0.045
        const n2 = Math.round((TAU * R2) / 0.009)
        for (let i = 0; i < n2; i++) {
          if (i % 4 === 3) continue
          const t = (i / n2) * TAU
          const x = b.x + Math.cos(t) * R2
          const z = b.z + Math.sin(t) * R2
          add(x, gy(x, z) + 0.001, z, 1.1, 4, [PAL.ring[0], PAL.ring[1], PAL.ring[2], PAL.ring[3] * 0.5], 0, 0, 0, b.k)
        }
      }
      for (const b of B) {
        const c = Math.cos(b.rot)
        const s = Math.sin(b.rot)
        const P = b.pts
        for (let i = 0; i < P.length; i += 5) {
          const x = P[i] * c - P[i + 2] * s
          const z = P[i] * s + P[i + 2] * c
          add(b.x + x, b.y + P[i + 1], b.z + z, 1.55 * P[i + 3], 3, tagCol(P[i + 4], b.gc, dark), 0, 0, b.h, b.k)
        }
        b.pts = null
      }
      const pc = hexRgb(themePalette.people)
      const NP = isPhone ? 420 : 1100
      for (let q = 0; q < NP; q++) {
        const p = paths[(rand() * paths.length) | 0]
        if (p.length < 24) continue
        const i = (rand() * (p.length - 20)) | 0
        const j = Math.min(p.length - 1, i + 8 + ((rand() * 18) | 0))
        const [a, bb] = rand() < 0.5 ? [p[i], p[j]] : [p[j], p[i]]
        add(a[0], gy(a[0], a[1]), a[1], 1.45, 5, [pc[0], pc[1], pc[2], 210], a[0], a[1], bb[0], bb[1])
      }
      const links = B.slice(1)
        .map(b => [hub, b, 0])
        .concat(
          [
            ['resource', 'learning'],
            ['learning', 'data'],
            ['industry', 'open'],
            ['talent', 'problem'],
            ['quality', 'data'],
            ['talent', 'learning'],
          ]
            .filter(([a, b]) => byId[a] && byId[b])
            .map(([a, b]) => [byId[a], byId[b], 1])
        )
      const AN = isPhone ? 44 : 72
      for (const [a, b, cross] of links) {
        const x1 = a.x
        const z1 = a.z
        const y1 = a.y + a.h * 0.8
        const x2 = b.x
        const z2 = b.z
        const y2 = b.y + b.h * 0.85
        const Ln = Math.hypot(x2 - x1, z2 - z1)
        const H = 0.07 + Ln * 0.34
        const sd = rand()
        const col = dark ? mixc(b.gc, [255, 255, 255], 0.35) : b.gc
        for (let i = 0; i < AN; i++) {
          const t = i / (AN - 1)
          add(lerp(x1, x2, t), lerp(y1, y2, t) + Math.sin(Math.PI * t) * H, lerp(z1, z2, t), 1.6, 6, [col[0], col[1], col[2], 195], t, sd, cross, b.k)
        }
      }
      for (const b of B) {
        const n = isPhone ? 68 : 140
        const col = dark ? mixc(b.gc, [255, 255, 255], 0.45) : b.gc
        for (let i = 0; i < n; i++) {
          const r = Math.sqrt(rand()) * b.r * 0.75
          const t = rand() * TAU
          add(b.x + Math.cos(t) * r, b.y + b.h * (0.15 + rand() * 0.75), b.z + Math.sin(t) * r, 1.7, 7, [col[0], col[1], col[2], 215], 0, 0.08 + rand() * 0.16, 0.05 + rand() * 0.09, b.k)
        }
      }
      return { F: new Float32Array(F), K: new Uint8Array(K), n: F.length / 10, B, byId, links: links.length, PAL }
    }

    return { build, palFor }
  }

  /* ---------------- WebGL2 Shaders ---------------- */
  const VS = `#version 300 es
layout(location=0) in vec3 a_pos; layout(location=1) in float a_size; layout(location=2) in float a_layer; layout(location=3) in float a_seed; layout(location=4) in vec4 a_aux; layout(location=5) in vec4 a_col;
uniform mat4 u_vp;
uniform float u_dim, u_time, u_px, u_scale, u_build, u_focus, u_frad, u_hi, u_hiA, u_sel, u_selA, u_flow, u_flowBase, u_collapse, u_dot, u_wave;
uniform float u_vis[8];
uniform vec3 u_fpos, u_cpos, u_hl;
out vec4 v_col; out float v_kind;
float gy(vec2 p){ return -dot(p,p)*${CURV.toFixed(3)}; }
float isId(float id, float want){ return 1.-step(.5,abs(id-want)); }
void main(){
  int L=int(a_layer+.5); float vis=u_vis[L];
  vec3 p=a_pos; vec4 col=a_col; float size=a_size, kind=0.;
  float on=smoothstep(a_seed*.7,a_seed*.7+.3,vis);
  float id=a_aux.w, lit=0.;
  if(L==3||L==4||L==6||L==7) lit=max(u_hiA*isId(id,u_hi),u_selA*isId(id,u_sel));
  if(L==6&&a_aux.z<.5) lit=max(lit,max(u_selA*isId(1.,u_sel),u_hiA*isId(1.,u_hi)));
  if(L==0){ float w=fract(length(p.xz)*.9-u_time*.11); col.a*=1.+u_wave*1.5*smoothstep(0.,.03,w)*(1.-smoothstep(.03,.22,w)); }
  if(L==1&&a_aux.x>.5) col.a*=.62+.38*sin(u_time*1.4+a_seed*70.);
  if(L==3){
    float g0=gy(p.xz), b=smoothstep(a_seed*.55,a_seed*.55+.45,u_build);
    float hgt=p.y-g0; p.y=g0+hgt*b; on*=step(.001,b);
    col.a*=(.8+.2*sin(u_time*1.6+a_seed*40.))*(1.+.8*lit); size*=1.+.18*lit; kind=1.;
    float band=fract(u_time*.32+id*.37)*a_aux.z*1.3, sc=exp(-pow((hgt-band)/.008,2.))*lit;
    col.rgb=mix(col.rgb,u_hl,sc*.7); col.a*=1.+sc*1.6;
  }
  if(L==4){ col.a*=.5+1.1*lit; size*=1.+.5*lit; }
  if(L==5){
    float spd=.035+fract(a_seed*7.13)*.07, len=max(distance(a_aux.xy,a_aux.zw),.01), f=fract(a_seed*13.7+u_time*spd/len);
    p.xz=mix(a_aux.xy,a_aux.zw,f); p.y=gy(p.xz)+.0035; col.a*=sin(3.14159*f);
  }
  if(L==6){
    float more=clamp(u_flow-1.,0.,1.), f=fract(a_aux.x-u_time*.2+a_aux.y*9.), pulse=smoothstep(0.,.02,f)*(1.-smoothstep(.02,.13+.14*more,f)), base=mix(u_flowBase,1.,lit);
    col.a*=(.26+.3*more+2.2*pulse*u_flow)*base; size*=1.+1.5*pulse*u_flow*base; kind=1.;
    on=smoothstep(a_aux.x-.05,a_aux.x,vis*1.06);
  }
  if(L==7){ float age=fract(u_time*a_aux.z+a_seed); p.y+=age*a_aux.y; col.a*=(1.-age)*smoothstep(0.,.12,age)*(.06+.94*lit); size*=1.+age; }
  if(u_focus>0.){ float d=distance(p.xz,u_fpos.xz), k=smoothstep(u_frad,u_frad*.25,d); col.a*=mix(1.,.15+.85*max(k,lit),u_focus); }
  col.a*=mix(u_dim,1.,lit);
  float land=0.;
  if(u_collapse>0.){
    float k=smoothstep(a_seed*.55,a_seed*.55+.45,u_collapse); land=k; float ang=k*(2.5+3.*a_seed);
    vec2 r=mat2(cos(ang),-sin(ang),sin(ang),cos(ang))*(p.xz-u_cpos.xz)*(1.-k);
    p=vec3(u_cpos.x+r.x,mix(p.y,u_cpos.y,k),u_cpos.z+r.y);
    col.a*=(1.-.3*k)*(1.-smoothstep(.96,1.,u_collapse));
  }
  vec4 clip=u_vp*vec4(p,1.); gl_Position=clip;
  float sz=size*u_px*u_scale/max(clip.w,.05), fade=clamp(sz/(1.5*u_px),.15,1.);
  gl_PointSize=mix(clamp(sz,1.5*u_px,14.*u_px),max(u_dot,1.5)*u_px,land);
  if(on*vis<.002||col.a<.003) gl_Position=vec4(2.,2.,2.,1.);
  v_col=vec4(col.rgb,clamp(col.a,0.,1.)*on*fade); v_kind=kind;
}`
  const FS = `#version 300 es
precision mediump float;
in vec4 v_col; in float v_kind; out vec4 o;
void main(){ vec2 c=gl_PointCoord*2.-1.; float r2=dot(c,c); if(r2>1.) discard;
  float a=v_kind<.5?1.-smoothstep(.2,1.,r2):.8*exp(-r2*3.)+.4*(1.-smoothstep(0.,.18,r2));
  float k=v_col.a*a; o=vec4(v_col.rgb*k,k); }`
  const BVS = `#version 300 es
void main(){ vec2 p=vec2(float((gl_VertexID<<1)&2),float(gl_VertexID&2)); gl_Position=vec4(p*2.-1.,0.,1.); }`
  /* Upgraded light-mode sky: crisp Porcelain Mist -> Glacier Cyan Horizon Glow */
  const BFS = `#version 300 es
precision mediump float;
uniform vec2 u_res; uniform float u_hz, u_glow, u_dark; uniform vec3 u_gc; out vec4 o;
void main(){ vec2 uv=gl_FragCoord.xy/u_res; float d=uv.y-u_hz; vec2 q=(uv-.5)*vec2(1.,1.25);
  vec3 dk=mix(vec3(.078,.078,.074),vec3(.062,.062,.059),uv.y);
  dk+=u_gc*exp(-d*d*260.)*.32*u_glow; dk+=u_gc*.4*exp(-max(d,0.)*5.)*.22*u_glow; dk*=1.-dot(q,q)*.6;
  vec3 lt=mix(vec3(.968,.982,.994),vec3(.912,.946,.974),uv.y*.72);
  lt=mix(lt,vec3(.68,.88,.90),exp(-d*d*320.)*.44*u_glow);
  lt=mix(lt,vec3(.82,.91,.96),exp(-max(d,0.)*4.5)*.22*u_glow);
  lt*=1.-dot(q,q)*.035;
  o=vec4(mix(lt,dk,u_dark),1.); }`

  /* ---------------- Module Preview Renderers ---------------- */
  function rnd(s) {
    return () => {
      s = (s * 16807) % 2147483647
      return (s - 1) / 2147483646
    }
  }
  const AV = ['#0d8a7b', '#1d56b8', '#c96a1b', '#6d46c1', '#2b8c8c', '#b64c6a']
  function renderPreviewScreen(v, seed, accentHex, data) {
    const WV = {
      '--ink': '#102030',
      '--page': '#f8fafc',
      '--accent': accentHex,
      '--ink-2': '#5b6d80',
      '--ink-3': '#8fa0b2',
    }
    const fixVars = html => html.replace(/(fill|stroke|stop-color)="var\((--[\w-]+)\)"/g, (_, a, k) => `${a}="${WV[k] || '#000'}"`)
    const R = rnd(seed * 97 + 13)
    const school = data?.school || {}
    const bars = (n, h = 70, col = 'var(--ink)') =>
      `<svg viewBox="0 0 ${n * 14} ${h}" preserveAspectRatio="none">${Array.from({ length: n }, (_, i) => {
        const val = 0.28 + R() * 0.68
        return `<rect x="${i * 14 + 3}" y="${h - val * h}" width="8" height="${val * h}" rx="2" fill="${i === n - 3 ? 'var(--accent)' : col}" opacity="${i === n - 3 ? 1 : 0.82}"/>`
      }).join('')}</svg>`
    const kpi = (k, val, d) => `<div class="flc3-mk__c"><div class="flc3-mk__k">${k}</div><div class="flc3-mk__v">${val}${d ? `<small>${d}</small>` : ''}</div></div>`
    const lineSvg = (series, w = 300, h = 110) =>
      `<svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="none">${[0, 1, 2, 3].map(i => `<line x1="0" x2="${w}" y1="${10 + i * 30}" y2="${10 + i * 30}" stroke="rgba(15,31,48,.07)"/>`).join('')}${series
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
      const pts = [[W / 2, Hh / 2, 16, labels[0], 1]]
      for (let i = 1; i < n; i++) {
        const a = (i / (n - 1)) * Math.PI * 2 + R() * 0.4
        const r = 70 + R() * 88
        pts.push([W / 2 + Math.cos(a) * r * 1.32, Hh / 2 + Math.sin(a) * r * 0.78, 5 + R() * 7, labels[i % labels.length], 0])
      }
      return `<svg viewBox="0 0 ${W} ${Hh}">${pts
        .slice(1)
        .map((p, i) => `<line x1="${pts[0][0]}" y1="${pts[0][1]}" x2="${p[0]}" y2="${p[1]}" stroke="rgba(15,31,48,.14)"/>${i % 3 === 0 && i + 3 < pts.length ? `<line x1="${p[0]}" y1="${p[1]}" x2="${pts[i + 3][0]}" y2="${pts[i + 3][1]}" stroke="rgba(15,31,48,.08)"/>` : ''}`)
        .join('')}${pts
        .map((p, i) => `<g><circle cx="${p[0]}" cy="${p[1]}" r="${p[2]}" fill="${i === 0 ? 'var(--ink)' : i % 4 === 1 ? 'var(--accent)' : '#fff'}" stroke="${i === 0 ? 'none' : 'rgba(15,31,48,.24)'}"/>${i === 0 || p[2] > 9 ? `<text x="${p[0]}" y="${p[1] + p[2] + 13}" text-anchor="middle" font-size="10.5" fill="var(--ink-2)">${p[3]}</text>` : ''}</g>`)
        .join('')}</svg>`
    }

    let html = ''
    switch (v) {
      case 'overview':
      case 'kpi':
        html = `<div class="flc3-mk"><div class="flc3-mk__row">${kpi('毕业学分', String(school.totalCredits || 165), '4年制')}${kpi('实践学分', '49.5', '30%')}${kpi('博士占比', '72.4%', '')}${kpi('发明专利', '217', '项')}</div>
          <div class="flc3-mk__row" style="flex:1;min-height:0"><div class="flc3-mk__c" style="flex:1.5;display:flex;flex-direction:column"><div class="flc3-mk__ttl">核心课程与学分分布<span>学分</span></div><div style="flex:1;margin-top:8px">${bars(10)}</div></div>
          <div class="flc3-mk__c" style="display:flex;flex-direction:column;gap:8px"><div class="flc3-mk__ttl">面向产业领域</div>${[['合成生物', 36], ['绿色发酵', 28], ['生物医药', 22], ['乳品益生菌', 14]].map(([k, x]) => `<div><div style="display:flex;justify-content:space-between"><span>${k}</span><span class="flc3-mk__k">${x}%</span></div><div class="flc3-mk__bar" style="margin-top:4px"><i style="width:${x * 2.2}%"></i></div></div>`).join('')}</div></div></div>`
        break
      case 'pano': {
        const L = ['基础核心', '上游技术', '中游生产', '下游应用']
        const M = ['分子设计', '发酵控制', '质控伦理']
        const Rr = ['合成生物研发', '发酵工艺工程', 'GMP质量控制', '智能产线运维']
        const col = (arr, x, w) =>
          arr
            .map((t, i) => {
              const y = 30 + i * (240 / arr.length) + (240 / arr.length - 34) / 2
              return `<g><rect x="${x}" y="${y}" width="${w}" height="34" rx="9" fill="#fff" stroke="rgba(15,31,48,.12)"/><text x="${x + w / 2}" y="${y + 21}" text-anchor="middle" font-size="11" fill="var(--ink)">${t}</text></g>`
            })
            .join('')
        const links = (a, b, x1, x2) =>
          a
            .map((_, i) =>
              b
                .map((_, j) => {
                  if (R() < 0.42) return ''
                  const y1 = 30 + i * (240 / a.length) + 240 / a.length / 2
                  const y2 = 30 + j * (240 / b.length) + 240 / b.length / 2
                  return `<path d="M${x1} ${y1} C ${(x1 + x2) / 2} ${y1}, ${(x1 + x2) / 2} ${y2}, ${x2} ${y2}" fill="none" stroke="${R() < 0.28 ? 'var(--accent)' : 'rgba(15,31,48,.16)'}" stroke-width="${1 + R() * 2.2}"/>`
                })
                .join('')
            )
            .join('')
        html = `<div class="flc3-mk"><div class="flc3-mk__ttl">课程群 → 核心能力 → 目标岗位<span>专业全景</span></div><svg viewBox="0 0 540 290">${links(L, M, 130, 215)}${links(M, Rr, 325, 410)}${col(L, 20, 110)}${col(M, 215, 110)}${col(Rr, 410, 110)}</svg></div>`
        break
      }
      case 'people': {
        const list = (data?.teachers || []).slice(0, 6)
        const cards = list.length
          ? list.map((t, i) => `<div class="flc3-mk__c" style="display:flex;gap:10px;align-items:center"><span class="flc3-mk__av" style="background:${AV[i % 6]};width:32px;height:32px">${esc(t.name[0])}</span><div><div style="font-size:12px">${esc(t.name)}</div><div class="flc3-mk__k">${esc((t.badge || t.title || '').slice(0, 10))}</div></div></div>`).join('')
          : ''
        html = `<div class="flc3-mk"><div class="flc3-mk__ttl">教学团队<span>名师领衔 · 科教融汇</span></div><div style="display:grid;grid-template-columns:repeat(3,1fr);gap:9px;flex:1">${cards}</div></div>`
        break
      }
      case 'courses':
      case 'ware': {
        const names = v === 'ware'
          ? ['CRISPR基因编辑仿真', '发酵罐溶氧控制', '蛋白纯化层析模拟', '菌株代谢通量分析', 'GMP无菌洁净仿真', '反应器放大虚拟实验']
          : ['生物化学 B', '基因工程', '智能基因编辑与合成生物学', '微生物学 B', '发酵工程', '生物分离工程']
        html = `<div class="flc3-mk"><div class="flc3-mk__ttl">${v === 'ware' ? '交互课件' : '优秀课程'}<span>${names.length} 项</span></div><div style="display:grid;grid-template-columns:repeat(3,1fr);gap:9px;flex:1">${names
          .map(
            (n, i) =>
              `<div class="flc3-mk__c" style="padding:0;overflow:hidden;display:flex;flex-direction:column"><div style="flex:1;min-height:42px;background:linear-gradient(135deg,${['#dceee9', '#dde8f5', '#f1e7dc', '#e5e2f3', '#d8eceb', '#efe3e7'][i]},#fff);position:relative">${v === 'ware' ? `<span style="position:absolute;left:8px;bottom:7px" class="flc3-mk__pill">可交互</span>` : ''}</div><div style="padding:7px 9px"><div style="font-size:11px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${n}</div><div class="flc3-mk__k" style="margin-top:2px">${['国家级依托', '前沿示范', '核心精品'][i % 3]}</div></div></div>`
          )
          .join('')}</div></div>`
        break
      }
      case 'doc':
      case 'toc': {
        const toc = v === 'toc'
          ? ['第 1 章 培养目标', '1.1 知识融通', '1.2 工程创新', '第 2 章 课程体系', '2.1 专业核心课', '2.2 上中下游方向', '第 3 章 实践教学']
          : ['一、培养目标', '二、毕业要求', '三、课程体系', '四、实践教学', '五、学制与学位', '六、质量保障']
        html = `<div class="flc3-mk" style="flex-direction:row"><div class="flc3-mk__c" style="flex:.62;display:flex;flex-direction:column;gap:6px">${toc
          .map((t, i) => `<div style="font-size:10.5px;${/^\d\.\d/.test(t) ? 'padding-left:10px;color:var(--ink-2)' : ''};${i === (v === 'toc' ? 4 : 2) ? 'color:var(--accent);font-weight:600' : ''}">${t}</div>`)
          .join('')}</div>
          <div class="flc3-mk__c" style="flex:1.38;display:flex;flex-direction:column;gap:8px"><div style="font-size:13.5px;font-weight:500">${v === 'toc' ? '2.1 专业核心课' : '三、课程体系'}</div>${[1, 0.9, 0.96, 0.62].map(w => `<div class="flc3-mk__bar" style="height:6px;width:${w * 100}%"></div>`).join('')}
          <div style="display:grid;grid-template-columns:1.6fr 1fr 1fr;gap:1px;background:rgba(15,31,48,.08);border-radius:8px;overflow:hidden;margin-top:4px">${['课程类别', '学分', '占比', '通识教育课', '46', '27.9%', '专业类基础课', '38', '23.0%', '专业核心课', '26.5', '16.1%', '方向与实践', '54.5', '33.0%'].map((x, i) => `<div style="background:${i < 3 ? '#f1f5f9' : '#fff'};padding:5px 7px;font-size:10px">${x}</div>`).join('')}</div></div></div>`
        break
      }
      case 'donut': {
        const parts = [
          ['通识教育', 46, '#102030'],
          ['专业基础', 38, 'var(--accent)'],
          ['专业核心', 26.5, '#1d56b8'],
          ['方向与实践', 54.5, '#7fa3bf'],
        ]
        const tot = 165
        let a0 = -Math.PI / 2
        const arcs = parts
          .map(p => {
            const a1 = a0 + (p[1] / tot) * Math.PI * 2
            const L = a1 - a0 > Math.PI ? 1 : 0
            const r = 88
            const s = `M${120 + Math.cos(a0) * r} ${120 + Math.sin(a0) * r} A${r} ${r} 0 ${L} 1 ${120 + Math.cos(a1) * r} ${120 + Math.sin(a1) * r}`
            a0 = a1 + 0.02
            return `<path d="${s}" fill="none" stroke="${p[2]}" stroke-width="28"/>`
          })
          .join('')
        html = `<div class="flc3-mk" style="flex-direction:row;align-items:center"><svg viewBox="0 0 240 240" style="width:46%">${arcs}<text x="120" y="116" text-anchor="middle" font-size="28" font-weight="400" fill="var(--ink)">${tot}</text><text x="120" y="138" text-anchor="middle" font-size="11" fill="var(--ink-2)">总学分</text></svg>
          <div style="flex:1;display:flex;flex-direction:column;gap:8px">${parts.map(p => `<div class="flc3-mk__c" style="display:flex;align-items:center;gap:9px;padding:8px 10px"><i style="width:9px;height:9px;border-radius:3px;background:${p[2]}"></i><span style="flex:1">${p[0]}</span><b>${p[1]}</b><span class="flc3-mk__k">${Math.round((p[1] / tot) * 100)}%</span></div>`).join('')}</div></div>`
        break
      }
      case 'matrix': {
        const rows = ['知识要求', '能力要求', '素质要求', '就业胜任力', '工程设计', '绿色闭环']
        const cols = 7
        html = `<div class="flc3-mk"><div class="flc3-mk__ttl">毕业要求 × 核心课程支撑<span>H 强 · M 中 · L 弱</span></div><div style="display:grid;grid-template-columns:76px repeat(${cols},1fr);gap:4px;align-items:center;flex:1">${['', ...Array.from({ length: cols }, (_, i) => '课' + (i + 1))].map(x => `<div class="flc3-mk__k" style="text-align:center">${x}</div>`).join('')}${rows
          .map(
            r =>
              `<div style="font-size:10px">${r}</div>` +
              Array.from({ length: cols }, () => {
                const k = R()
                const s = k < 0.22 ? 'H' : k < 0.48 ? 'M' : k < 0.7 ? 'L' : ''
                return `<div style="height:22px;border-radius:6px;display:grid;place-items:center;font-size:10px;background:${s === 'H' ? 'var(--ink)' : s === 'M' ? 'rgba(13,122,114,.2)' : s === 'L' ? 'rgba(15,31,48,.06)' : 'transparent'};color:${s === 'H' ? '#fff' : 'var(--ink)'}">${s}</div>`
              }).join('')
          )
          .join('')}</div></div>`
        break
      }
      case 'graph':
        html = `<div class="flc3-mk"><div class="flc3-mk__ttl">专业核心问题图谱<span>上游 · 中游 · 下游</span></div><div style="flex:1;min-height:0">${net(14, ['底盘细胞构建', '高密度发酵放大', '溶氧传质优化', '蛋白高效纯化', '零废弃闭环', 'GMP合规质控'])}</div></div>`
        break
      case 'groups':
        html = `<div class="flc3-mk"><div class="flc3-mk__ttl">共建课程群图谱<span>4 大特色课程群</span></div><div style="flex:1;min-height:0">${net(13, ['生物制造核心', '生命科学基础', '上游核心技术', '中游规模生产', '下游智能应用'])}</div></div>`
        break
      case 'net':
      case 'lab':
        html = `<div class="flc3-mk"><div class="flc3-mk__ttl">${v === 'lab' ? '重点实验室开放互通' : '校际协作网络'}<span>跨校 · 跨企</span></div><div style="flex:1;min-height:0">${net(12, ['内蒙古大学', '国家重点实验室', '教育部重点实验室', '生物医药联合体', '乳业创新中心'])}</div></div>`
        break
      case 'globe': {
        const doms = [
          ['分子与细胞', 68, 165, 148],
          ['基因与代谢', 58, 325, 112],
          ['发酵与控制', 54, 320, 228],
          ['分离与质控', 44, 465, 168],
          ['生物信息', 38, 190, 260],
        ]
        html = `<div class="flc3-mk"><div class="flc3-mk__ttl">知识领域图谱<span>生物制造专业知识星图</span></div><svg viewBox="0 0 560 300">${doms
          .map(
            ([n, r, x, y], i) =>
              `<g><circle cx="${x}" cy="${y}" r="${r}" fill="${i === 0 ? 'rgba(13,122,114,.12)' : 'rgba(15,31,48,.035)'}" stroke="${i === 0 ? 'var(--accent)' : 'rgba(15,31,48,.14)'}"/>${Array.from({ length: Math.round(r / 7) }, () => {
                const a = R() * 6.28
                const rr = R() * (r - 10)
                return `<circle cx="${x + Math.cos(a) * rr}" cy="${y + Math.sin(a) * rr}" r="${2 + R() * 2.8}" fill="${i === 0 && R() < 0.45 ? 'var(--accent)' : 'rgba(15,31,48,.3)'}"/>`
              }).join('')}<text x="${x}" y="${y - r - 6}" text-anchor="middle" font-size="11" fill="var(--ink)">${n}</text></g>`
          )
          .join('')}</svg></div>`
        break
      }
      case 'ability':
      case 'radar': {
        const ax = ['分子设计', '发酵放大', '工艺控制', '质量合规', '数据分析', '绿色伦理']
        const c = [150, 140]
        const r = 102
        const poly = k => ax.map((_, i) => { const a = (i / ax.length) * 6.283 - 1.571; return `${c[0] + Math.cos(a) * r * k[i]},${c[1] + Math.sin(a) * r * k[i]}` }).join(' ')
        const A = ax.map(() => 0.58 + R() * 0.36)
        const B = ax.map(() => 0.42 + R() * 0.32)
        html = `<div class="flc3-mk" style="flex-direction:row;align-items:center"><svg viewBox="0 0 300 280" style="width:55%">${[0.25, 0.5, 0.75, 1].map(k => `<polygon points="${poly(ax.map(() => k))}" fill="none" stroke="rgba(15,31,48,.09)"/>`).join('')}${ax.map((t, i) => { const a = (i / ax.length) * 6.283 - 1.571; return `<text x="${c[0] + Math.cos(a) * (r + 16)}" y="${c[1] + Math.sin(a) * (r + 16) + 4}" text-anchor="middle" font-size="10" fill="var(--ink-2)">${t}</text>` }).join('')}<polygon points="${poly(B)}" fill="rgba(15,31,48,.06)" stroke="rgba(15,31,48,.35)" stroke-dasharray="3 3"/><polygon points="${poly(A)}" fill="rgba(13,122,114,.16)" stroke="var(--accent)" stroke-width="1.6"/></svg>
          <div style="flex:1;display:flex;flex-direction:column;gap:8px"><div class="flc3-mk__ttl">${v === 'radar' ? '岗位：生物工艺工程师' : '工程能力矩阵'}</div>${ax.slice(0, 4).map((t, i) => `<div><div style="display:flex;justify-content:space-between"><span>${t}</span><span class="flc3-mk__k">${Math.round(A[i] * 100)}</span></div><div class="flc3-mk__bar" style="margin-top:4px"><i style="width:${A[i] * 100}%;background:var(--accent)"></i></div></div>`).join('')}</div></div>`
        break
      }
      case 'tiles':
        html = `<div class="flc3-mk"><div class="flc3-mk__ttl">教学百宝箱<span>按课程与场景聚合</span></div><div style="display:grid;grid-template-columns:repeat(4,1fr);gap:9px;flex:1">${[['实验方案', 'book', 48], ['产教案例', 'cube', 64], ['题库测验', 'flag', 320], ['微课视频', 'play2', 86], ['工艺图谱', 'cube', 42], ['实训指导', 'chip', 36], ['评价量表', 'flag', 28], ['学科助教', 'chat', 12]].map(([n, ic, c]) => `<div class="flc3-mk__c" style="display:flex;flex-direction:column;justify-content:space-between"><span style="width:24px;height:24px;color:var(--ink)">${IC[ic]}</span><div><div style="font-size:11.5px">${n}</div><div class="flc3-mk__k">${c} 项</div></div></div>`).join('')}</div></div>`
        break
      case 'chat':
        html = `<div class="flc3-mk" style="gap:9px"><div class="flc3-mk__ttl">学科智能体 · 生物制造工艺助教<span class="flc3-mk__pill">在线</span></div>
          <div style="align-self:flex-end;max-width:74%;background:var(--ink);color:#fff;padding:8px 12px;border-radius:14px 14px 4px 14px">高密度发酵放大时溶氧不足怎么排查？</div>
          <div style="align-self:flex-start;max-width:82%;background:#fff;box-shadow:0 0 0 1px rgba(15,31,48,.08);padding:9px 12px;border-radius:14px 14px 14px 4px;line-height:1.58">建议从通气比、搅拌桨剪切与罐压三方面排查，并结合<span style="color:var(--accent)">「生物反应器设计与优化」</span>中的 kLa 放大准则核算。</div>
          <div style="display:flex;gap:6px"><span class="flc3-mk__pill">生成排查清单</span><span class="flc3-mk__pill">关联知识点</span><span class="flc3-mk__pill">对应实训任务</span></div></div>`
        break
      case 'kanban':
        html = `<div class="flc3-mk" style="flex-direction:row">${[['上游元件', ['CRISPR靶点设计', '表达载体构建']], ['中游发酵', ['种子罐扩大培养', '补料分批调控']], ['下游质控', ['层析纯化验证', '零废弃衡算']]].map(([h, items]) => `<div style="flex:1;display:flex;flex-direction:column;gap:7px;background:rgba(15,31,48,.035);border-radius:10px;padding:9px"><div class="flc3-mk__ttl">${h}<span>${items.length}</span></div>${items.map((t, i) => `<div class="flc3-mk__c"><div style="font-size:11px">${t}</div><div style="display:flex;gap:4px;margin-top:5px"><span class="flc3-mk__pill">真实岗位</span><span class="flc3-mk__pill">${4 + i * 2} 学时</span></div></div>`).join('')}</div>`).join('')}</div>`
        break
      case 'courses':
        html = `<div class="flc3-mk"><div class="flc3-mk__ttl">课程资源矩阵<span>8 学期 · 5 类课程</span></div><div style="display:grid;grid-template-columns:repeat(2,1fr);gap:9px;flex:1">${[['第一年 第一学期', '普通生物学 A', '专业基础课'], ['第一年 第二学期', '微生物学 B', '专业核心课'], ['第二年 第三学期', '生物化学 B', '专业核心课'], ['第三年 第五学期', '智能基因编辑与合成生物学', '专业核心课']].map(([term, name, tag]) => `<div class="flc3-mk__c" style="display:flex;flex-direction:column;justify-content:space-between;gap:5px"><div class="flc3-mk__k">${term}</div><div style="font-size:11.5px;font-weight:600">${name}</div><div><span class="flc3-mk__pill">${tag}</span></div></div>`).join('')}</div></div>`
        break
      case 'chain': {
        const st = [
          ['上游元件', ['基因编辑工具', '底盘细胞工厂', '酶分子设计']],
          ['中游生产', ['生物反应器', '高密度发酵', '智能过程控制']],
          ['下游应用', ['乳品益生菌', '生物医药疫苗', '绿色生物材料']],
        ]
        html = `<div class="flc3-mk"><div class="flc3-mk__ttl">生物制造全产业链<span>上中下游全链条对接</span></div><div style="flex:1;display:flex;gap:12px;align-items:stretch">${st.map(([h, items], k) => `<div style="flex:1;display:flex;flex-direction:column;gap:7px"><div class="flc3-mk__k" style="text-align:center">${h}</div>${items.map((t, i) => `<div class="flc3-mk__c" style="text-align:center;${k === 1 && i === 1 ? 'background:var(--ink);color:#fff;box-shadow:none' : ''}">${t}</div>`).join('')}</div>${k < 2 ? `<div style="display:grid;place-items:center;color:var(--ink-3);width:14px">${IC.arrow}</div>` : ''}`).join('')}</div></div>`
        break
      }
      case 'link':
      case 'union': {
        const A = v === 'union' ? ['内蒙古大学', '国家重点实验室', '生物制造学会', '产业研究院'] : ['基因工程', '发酵工程', '生物分离工程', '智能控制']
        const B = v === 'union' ? ['伊利集团', '金宇生物', '联邦制药', '呼和浩特园区'] : ['菌株选育项目', '中试放大实训', 'GMP质控基地', '绿色闭环产线']
        html = `<div class="flc3-mk"><div class="flc3-mk__ttl">${v === 'union' ? '产教联合体成员' : '课程 ↔ 企业真实项目'}<span>协同联动</span></div><svg viewBox="0 0 520 260">${A.map((_, i) => B.map((_, j) => (R() < 0.42 ? `<path d="M150 ${30 + i * 62} C 260 ${30 + i * 62}, 260 ${30 + j * 62}, 370 ${30 + j * 62}" fill="none" stroke="${R() < 0.32 ? 'var(--accent)' : 'rgba(15,31,48,.16)'}" stroke-width="1.5"/>` : '')).join('')).join('')}${A.map((t, i) => `<g><rect x="10" y="${14 + i * 62}" width="140" height="32" rx="9" fill="#fff" stroke="rgba(15,31,48,.12)"/><text x="80" y="${34 + i * 62}" text-anchor="middle" font-size="11">${t}</text></g>`).join('')}${B.map((t, i) => `<g><rect x="370" y="${14 + i * 62}" width="140" height="32" rx="9" fill="${i === 0 ? 'var(--ink)' : '#fff'}" stroke="rgba(15,31,48,.12)"/><text x="440" y="${34 + i * 62}" text-anchor="middle" font-size="11" fill="${i === 0 ? '#fff' : 'var(--ink)'}">${t}</text></g>`).join('')}</svg></div>`
        break
      }
      case 'tree': {
        const br = [
          ['科学精神', ['求真务实', '科研诚信', '生物安全']],
          ['兴蒙固边', ['服务区域', '家国情怀']],
          ['绿色伦理', ['双碳目标', '零废弃发酵', '工程规范']],
        ]
        html = `<div class="flc3-mk"><div class="flc3-mk__ttl">专业素养图谱<span>3 维度 · 8 观测点</span></div><svg viewBox="0 0 540 270"><g><rect x="215" y="10" width="110" height="34" rx="10" fill="var(--ink)"/><text x="270" y="31" text-anchor="middle" font-size="12" fill="#fff">专业素养</text></g>${br
          .map(([b, ls], i) => {
            const x = 90 + i * 180
            return (
              `<path d="M270 44 C 270 80, ${x} 70, ${x} 100" fill="none" stroke="rgba(15,31,48,.2)"/><g><rect x="${x - 55}" y="100" width="110" height="32" rx="9" fill="rgba(13,122,114,.12)" stroke="var(--accent)"/><text x="${x}" y="120" text-anchor="middle" font-size="11.5">${b}</text></g>` +
              ls
                .map((l, j) => {
                  const lx = x - 60 + j * (120 / Math.max(1, ls.length - 1))
                  return `<path d="M${x} 132 C ${x} 170, ${lx} 160, ${lx} 196" fill="none" stroke="rgba(15,31,48,.14)"/><g><circle cx="${lx}" cy="204" r="6" fill="#fff" stroke="rgba(15,31,48,.35)"/><text x="${lx}" y="230" text-anchor="middle" font-size="10" fill="var(--ink-2)">${l}</text></g>`
                })
                .join('')
            )
          })
          .join('')}</svg></div>`
        break
      }
      case 'timeline':
        html = `<div class="flc3-mk"><div class="flc3-mk__ttl">课程思政 · 融入主线<span>全周期育人</span></div><div style="position:relative;flex:1;display:flex;align-items:center"><div style="position:absolute;left:0;right:0;top:50%;height:1.5px;background:rgba(15,31,48,.14)"></div><div style="display:flex;justify-content:space-between;width:100%;position:relative">${[['第 1 学年', '生物安全法', '普通生物学'], ['第 2 学年', '草原生态保护', '微生物学'], ['第 3 学年', '科技自立自强', '基因工程'], ['第 4 学年', '双碳零废弃', '综合实训']].map(([w, t, c], i) => `<div style="display:flex;flex-direction:column;align-items:center;gap:6px;width:24%"><div style="font-size:10px;color:var(--ink-2)">${w}</div><span style="width:10px;height:10px;border-radius:50%;background:${i === 2 ? 'var(--accent)' : 'var(--ink)'}"></span><div style="font-size:11px;font-weight:500;text-align:center">${t}</div><div class="flc3-mk__k">${c}</div></div>`).join('')}</div></div></div>`
        break
      case 'line':
      case 'path':
      default:
        html = `<div class="flc3-mk"><div class="flc3-mk__ttl">${v === 'path' ? '个性化学习路径' : 'AI 课程运行监测'}<span>实时数据</span></div><div style="flex:1;min-height:0">${lineSvg(['var(--accent)', 'rgba(15,31,48,.35)'])}</div></div>`
        break
    }
    return fixVars(html)
  }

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
    const HUB = buildHubData(data, assetBase)
    const COUNT_CN = cnCount(CENTRES.length)
    const DEFAULT_START_ID = BY.learning ? 'learning' : (CENTRES.find(c => c.id !== 'hub') || CENTRES[0]).id

    const reduced = Boolean(root.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches)
    const TOUCH = Boolean(root.matchMedia?.('(hover: none)')?.matches)

    let MODE = shell?.dataset?.theme === 'light' ? 'light' : 'dark'
    let DARK = MODE === 'dark'
    let T = PALETTES[MODE]

    const el = document.createElement('div')
    el.className = `flc3-root ${DARK ? 'is-dark' : 'is-light'}`
    el.innerHTML = `
      <canvas class="flc3-gl" data-flc3-gl aria-hidden="true"></canvas>
      <canvas class="flc3-hubdots" data-flc3-hubdots aria-hidden="true"></canvas>

      <header class="flc3-hdr" data-flc3-hdr>
        <button class="flc3-brand" type="button" data-flc3-go="home" aria-label="返回未来学习中心首页">
          <img class="flc3-brand-logo" src="${esc(`${assetBase}imu-logo.png`)}" alt="${esc(school.name || '学校')}校徽" width="32" height="32" />
          <span class="flc3-brand-txt">
            <strong>${esc(school.name || '内蒙古大学')} · 未来学习中心<i class="flc3-dot"></i></strong>
            <small>${esc(school.college || '生命科学学院')} · ${esc(school.major || '生物制造专业')}</small>
          </span>
        </button>
        <div class="flc3-hdr__r">
          <button class="flc3-pill" type="button" data-flc3-start><span data-flc3-start-t>开始学习</span></button>
          <button class="flc3-icon-btn flc3-mode-btn" type="button" data-flc3-mode aria-label="${DARK ? '切换到浅色' : '切换到深色'}" title="${DARK ? '切换到浅色' : '切换到深色'}">
            <svg viewBox="0 0 18 18" aria-hidden="true"><circle cx="9" cy="9" r="6.25" fill="none" stroke="currentColor" stroke-width="1.4"/><path d="M9 2.75a6.25 6.25 0 0 1 0 12.5z" fill="currentColor"/></svg>
          </button>
          <button class="flc3-menu-btn" type="button" aria-expanded="false" data-flc3-menu>菜单<span><i></i><i></i></span></button>
          ${
            isEditing
              ? `<button type="button" class="flc3-edit-btn" data-results-edit="modules"><span class="results-source-icon" aria-hidden="true">&#xe888;</span>页面模块</button><button type="button" class="flc3-edit-btn" data-results-edit="style"><span class="results-source-icon" aria-hidden="true">&#xe879;</span>风格与布局</button>`
              : (exitHref ? `<a href="${esc(exitHref)}" class="flc3-icon-btn results-source-icon" aria-label="返回专业工作台" title="返回专业工作台">&#xe7fa;</a>` : '')
          }
        </div>
      </header>

      <nav class="flc3-menu" aria-label="${COUNT_CN}大中心" data-flc3-menu-panel></nav>

      <div class="flc3-help" role="dialog" aria-label="问问学伴" data-flc3-help>
        <div class="flc3-help__h">
          <span class="flc3-mono">问问学伴</span>
          <button class="flc3-help__x" type="button" data-flc3-help-close aria-label="关闭">
            <svg viewBox="0 0 14 14"><path d="M2 2l10 10M12 2L2 12" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>
          </button>
        </div>
        <div class="flc3-help__log" data-flc3-help-log aria-live="polite"></div>
        <div class="flc3-help__chips" data-flc3-help-chips></div>
        <form class="flc3-help__f" data-flc3-help-form>
          <input type="text" placeholder="想了解什么，直接问" maxlength="80" data-flc3-help-input aria-label="提问" />
          <button type="submit" aria-label="发送">
            <svg viewBox="0 0 16 16"><path d="M8 13V3M3.5 7.5L8 3l4.5 4.5" stroke="currentColor" stroke-width="1.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>
          </button>
        </form>
      </div>

      <div class="flc3-tip" data-flc3-tip aria-hidden="true"></div>

      <div class="flc3-scroll" data-flc3-scroll>
        <div class="flc3-view" data-flc3-view="home"></div>
        <div class="flc3-view" data-flc3-view="centre" hidden></div>
      </div>
    `
    host.innerHTML = ''
    host.append(el)

    const $ = (s, r = el) => r.querySelector(s)
    const $$ = (s, r = el) => [...r.querySelectorAll(s)]
    const scroller = $('[data-flc3-scroll]')
    const hdr = $('[data-flc3-hdr]')
    const tipEl = $('[data-flc3-tip]')
    const glCanvas = $('[data-flc3-gl]')
    const hubCanvas = $('[data-flc3-hubdots]')

    const getW = () => scroller.clientWidth || el.clientWidth || root.innerWidth || 1280
    const getH = () => scroller.clientHeight || el.clientHeight || root.innerHeight || 800
    const isPhone = () => getW() <= 760
    const isWide = () => getW() > 1100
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

    /* ---------------- WebGL2 World ---------------- */
    const builder = createWorldBuilder()
    const W = { ok: false, gl: null, cv: glCanvas, B: [], byId: {}, n: 0, q: 1, dpr: 1, w: 0, h: 0, links: 0, fr: null }
    let DATA = null
    let PAL = builder.palFor(DARK)
    const U = {}
    const BU = {}

    function glSetup() {
      const gl = W.gl
      const comp = (vs, fs) => {
        const p = gl.createProgram()
        for (const [type, src] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) {
          const s = gl.createShader(type)
          gl.shaderSource(s, src)
          gl.compileShader(s)
          if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s))
          gl.attachShader(p, s)
        }
        gl.linkProgram(p)
        if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p))
        return p
      }
      try {
        W.prog = comp(VS, FS)
        W.bprog = comp(BVS, BFS)
        for (const n of ['u_vp', 'u_dim', 'u_time', 'u_px', 'u_scale', 'u_build', 'u_focus', 'u_frad', 'u_hi', 'u_hiA', 'u_sel', 'u_selA', 'u_flow', 'u_flowBase', 'u_collapse', 'u_dot', 'u_wave', 'u_vis', 'u_fpos', 'u_cpos', 'u_hl']) {
          U[n] = gl.getUniformLocation(W.prog, n)
        }
        for (const n of ['u_res', 'u_hz', 'u_glow', 'u_dark', 'u_gc']) BU[n] = gl.getUniformLocation(W.bprog, n)
        W.vao = gl.createVertexArray()
        gl.bindVertexArray(W.vao)
        W.fb = gl.createBuffer()
        gl.bindBuffer(gl.ARRAY_BUFFER, W.fb)
        gl.bufferData(gl.ARRAY_BUFFER, DATA.F, gl.STATIC_DRAW)
        ;[[0, 3, 0], [1, 1, 12], [2, 1, 16], [3, 1, 20], [4, 4, 24]].forEach(([l, n, o]) => {
          gl.enableVertexAttribArray(l)
          gl.vertexAttribPointer(l, n, gl.FLOAT, false, 40, o)
        })
        W.cb = gl.createBuffer()
        gl.bindBuffer(gl.ARRAY_BUFFER, W.cb)
        gl.bufferData(gl.ARRAY_BUFFER, DATA.K, gl.STATIC_DRAW)
        gl.enableVertexAttribArray(5)
        gl.vertexAttribPointer(5, 4, gl.UNSIGNED_BYTE, true, 0, 0)
        gl.bindVertexArray(null)
        W.bvao = gl.createVertexArray()
        W.n = DATA.n
        return true
      } catch (e) {
        console.warn('Lumina WebGL2 fallback:', e)
        return false
      }
    }

    function glInit() {
      const gl = glCanvas.getContext('webgl2', { antialias: false, alpha: false, depth: false, stencil: false, powerPreference: 'high-performance' })
      if (!gl) return false
      W.gl = gl
      glCanvas.addEventListener('webglcontextlost', e => {
        e.preventDefault()
        W.ok = false
      })
      glCanvas.addEventListener('webglcontextrestored', () => {
        W.ok = glSetup()
      })
      return glSetup()
    }

    function fit() {
      W.w = getW()
      W.h = getH()
      W.dpr = Math.min(root.devicePixelRatio || 1, isPhone() ? 2 : 1.75) * W.q
      glCanvas.width = Math.max(1, Math.round(W.w * W.dpr))
      glCanvas.height = Math.max(1, Math.round(W.h * W.dpr))
    }

    /* ---------------- Camera Math ---------------- */
    const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
    const dot3 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
    const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
    const norm = a => {
      const l = Math.hypot(a[0], a[1], a[2]) || 1
      return [a[0] / l, a[1] / l, a[2] / l]
    }
    function frameOf(cam, w, h) {
      const z = norm(sub(cam.eye, cam.target))
      const up = Math.abs(z[1]) > 0.985 ? [0, 0, -1] : [0, 1, 0]
      const x = norm(cross(up, z))
      const y = cross(z, x)
      const V = [x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -dot3(x, cam.eye), -dot3(y, cam.eye), -dot3(z, cam.eye), 1]
      const asp = w / Math.max(1, h)
      const f = 1 / Math.tan((cam.fov * Math.PI) / 360)
      const n = 0.01
      const fa = 20
      const r = 1 / (n - fa)
      const P = [f / asp, 0, 0, 0, 0, f, 0, 0, 0, 0, (n + fa) * r, -1, 0, 0, 2 * n * fa * r, 0]
      const M = new Float32Array(16)
      for (let i = 0; i < 4; i++) {
        for (let j = 0; j < 4; j++) {
          let s = 0
          for (let k = 0; k < 4; k++) s += P[k * 4 + j] * V[i * 4 + k]
          M[i * 4 + j] = s
        }
      }
      return { M, x, y, z, eye: cam.eye, tanH: 1 / f, asp }
    }
    function project(fr, p, w, h) {
      const M = fr.M
      const cx = M[0] * p[0] + M[4] * p[1] + M[8] * p[2] + M[12]
      const cy = M[1] * p[0] + M[5] * p[1] + M[9] * p[2] + M[13]
      const cw = M[3] * p[0] + M[7] * p[1] + M[11] * p[2] + M[15]
      return cw <= 0.02 ? null : [((cx / cw) * 0.5 + 0.5) * w, (1 - ((cy / cw) * 0.5 + 0.5)) * h]
    }
    function groundAt(fr, sx, sy, w, h) {
      const nx = (sx / w) * 2 - 1
      const ny = 1 - (sy / h) * 2
      const d = norm([0, 1, 2].map(i => -fr.z[i] + (fr.x[i] * nx * fr.asp + fr.y[i] * ny) * fr.tanH))
      const t = -fr.eye[1] / (d[1] || -1e-6)
      const x = fr.eye[0] + d[0] * t
      const z = fr.eye[2] + d[2] * t
      return [x, gy(x, z), z]
    }
    const cr = (a, b, c, d, t) => {
      const t2 = t * t
      const t3 = t2 * t
      return 0.5 * (2 * b + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (-a + 3 * b - 3 * c + d) * t3)
    }
    function camOn(K, u) {
      let i = 0
      while (i < K.length - 2 && u > K[i + 1][0]) i++
      const a = K[Math.max(0, i - 1)]
      const b = K[i]
      const c = K[i + 1]
      const d = K[Math.min(K.length - 1, i + 2)]
      let t = clamp((u - b[0]) / (c[0] - b[0]))
      t = t * t * (3 - 2 * t)
      const v = k => [0, 1, 2].map(j => cr(a[k][j], b[k][j], c[k][j], d[k][j], t))
      return { eye: v(1), target: v(2), fov: lerp(b[3], c[3], t) }
    }
    function mixCam(a, b, k, lift) {
      const e = [0, 1, 2].map(i => lerp(a.eye[i], b.eye[i], k))
      e[1] += Math.sin(Math.PI * k) * (lift || 0)
      return { eye: e, target: [0, 1, 2].map(i => lerp(a.target[i], b.target[i], k)), fov: lerp(a.fov, b.fov, k) }
    }
    function turn(cam, cx, cz, a, dy) {
      const c = Math.cos(a)
      const s = Math.sin(a)
      const x = cam.eye[0] - cx
      const z = cam.eye[2] - cz
      return { eye: [cx + x * c - z * s, cam.eye[1] + (dy || 0), cz + x * s + z * c], target: cam.target, fov: cam.fov }
    }
    function bKey(b, ph, close) {
      let dx
      let dz
      if (b.k === 1) {
        dx = -0.36
        dz = 0.93
      } else {
        const d = Math.hypot(b.x, b.z) || 1
        dx = b.x / d
        dz = b.z / d
      }
      const s = close ? 0.8 : 1.2
      const dist = (0.46 + b.r * 2.3 + b.h * 1.25) * s * (ph ? 1.3 : 1)
      const up = (0.18 + b.h * 1.1) * s * (ph ? 1.15 : 1)
      const rx = dz
      const rz = -dx
      const off = ph ? 0 : close ? -dist * 0.36 : -dist * 0.02
      return [[b.x + dx * dist, b.y + up, b.z + dz * dist], [b.x + rx * off, b.y + b.h * (ph ? (close ? -0.6 : -0.45) : 0.42), b.z + rz * off], ph ? 46 : 36]
    }

    const VIS = new Float32Array(8)
    function draw(S, t) {
      const gl = W.gl
      const w = W.w
      const h = W.h
      const fr = (W.fr = frameOf(S.cam, w, h))
      for (const b of W.B) {
        const c = project(fr, [b.x, b.y + b.h * 0.45, b.z], w, h)
        const top = project(fr, [b.x, b.y + b.h, b.z], w, h)
        const e = project(fr, [b.x + fr.x[0] * b.r, b.y + b.h * 0.45, b.z + fr.x[2] * b.r], w, h)
        b.vis = Boolean(c && top && e) && c[0] > -40 && c[0] < w + 40 && c[1] > -40 && c[1] < h + 40
        if (!b.vis) continue
        b.sx = c[0]
        b.sy = c[1]
        b.sTop = Math.min(top[1], c[1] - 8)
        b.sr = Math.max(Math.hypot(e[0] - c[0], e[1] - c[1]), Math.abs(c[1] - top[1]) * 0.8)
      }
      if (!W.ok) return
      gl.viewport(0, 0, glCanvas.width, glCanvas.height)
      const fl = Math.hypot(fr.z[0], fr.z[2]) || 1e-6
      const fx = -fr.z[0] / fl
      const fz = -fr.z[2] / fl
      const tx = S.cam.target[0] + fx * 1.4
      const tz = S.cam.target[2] + fz * 1.4
      const hp = project(fr, [tx, gy(tx, tz), tz], w, h)
      gl.disable(gl.BLEND)
      gl.useProgram(W.bprog)
      gl.bindVertexArray(W.bvao)
      gl.uniform2f(BU.u_res, glCanvas.width, glCanvas.height)
      gl.uniform1f(BU.u_hz, hp ? 1 - hp[1] / h : 1.4)
      gl.uniform1f(BU.u_glow, S.glow * ss(0.15, 0.55, fl))
      gl.uniform1f(BU.u_dark, DARK ? 1 : 0)
      gl.uniform3fv(BU.u_gc, PAL.glow)
      gl.drawArrays(gl.TRIANGLES, 0, 3)

      gl.useProgram(W.prog)
      gl.bindVertexArray(W.vao)
      gl.enable(gl.BLEND)
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
      let cp = [0, 0, 0]
      if (S.cw) cp = S.cw
      else if (S.collapse > 0 && S.dot) cp = groundAt(fr, S.dot[0], S.dot[1], w, h)
      for (let i = 0; i < 8; i++) VIS[i] = S.vis[i]
      gl.uniformMatrix4fv(U.u_vp, false, fr.M)
      gl.uniform1f(U.u_time, t)
      gl.uniform1f(U.u_dim, S.dim == null ? 1 : S.dim)
      gl.uniform1f(U.u_px, W.dpr)
      gl.uniform1f(U.u_scale, 3 * Math.sqrt(h / 900))
      gl.uniform1f(U.u_build, S.build)
      gl.uniform1f(U.u_focus, S.focus)
      gl.uniform1f(U.u_frad, S.frad || 0.3)
      gl.uniform3fv(U.u_fpos, S.fpos || [0, 0, 0])
      gl.uniform1f(U.u_hi, S.hi || 0)
      gl.uniform1f(U.u_hiA, S.hiA || 0)
      gl.uniform1f(U.u_sel, S.sel || 0)
      gl.uniform1f(U.u_selA, S.selA || 0)
      gl.uniform1f(U.u_flow, S.flow)
      gl.uniform1f(U.u_flowBase, S.flowBase)
      gl.uniform1f(U.u_collapse, S.collapse || 0)
      gl.uniform3fv(U.u_cpos, cp)
      gl.uniform1f(U.u_dot, S.dotPx || 6)
      gl.uniform1f(U.u_wave, S.wave || 0)
      gl.uniform1fv(U.u_vis, VIS)
      gl.uniform3fv(U.u_hl, PAL.hl)
      if ((S.collapse || 0) < 0.999) gl.drawArrays(gl.POINTS, 0, W.n)
    }

    /* ---------------- View State ---------------- */
    let VIEW = 'home'
    let busy = false
    let paused = false
    let destroyed = false
    let rafId = 0
    const CS = { id: null, b: null }
    const HS = { u: 0, mx: 0, my: 0, mxs: 0, mys: 0, ptr: null, ui: false, hover: null, last: null, hA: 0, tap: null }
    const TR = { on: false, k: 1, from: null, lift: 0, ease: E.io, hold: false }
    const WS = { build: 0 }
    const G = { storyTop: 0, dot: [0, 0], dotPx: 6, pan: null }
    const maxIdx = Math.max(0, CENTRES.length - 1)
    const uLinks = CENTRES.length + 2
    const uEnd = CENTRES.length + 3
    const UN = CENTRES.length + 4
    const TICK = [0, 1.5, ...CENTRES.map((_, i) => i + 2.5), uLinks + 0.5, UN]
    let KEYS = []
    let CAM = null
    let HR = {}
    let CR = {}
    const nextOf = id => CENTRES[(CENTRES.findIndex(c => c.id === id) + 1) % CENTRES.length]

    function homeKeys() {
      const ph = isPhone()
      const K = []
      K.push([0, ph ? [0, 2.7, 2.3] : [0, 2.75, 2.45], [0, 0, ph ? -0.22 : -0.55], ph ? 44 : 36])
      K.push([1, ph ? [-1.1, 1.15, 1.7] : [-1.4, 0.76, 1.02], ph ? [0, 0.02, 0.1] : [-0.38, 0.02, -0.28], ph ? 46 : 38])
      CENTRES.forEach((c, i) => {
        const [e, t, f] = bKey(W.byId[c.id], ph, false)
        K.push([2 + i, e, t, f])
      })
      K.push([uLinks, ph ? [0.15, 1.95, 2.15] : [-0.2, 1.32, 1.72], ph ? [0, 0, -0.06] : [-0.48, 0, 0.02], ph ? 46 : 38])
      K.push([uEnd, [0, 2.8, 0.001], [0, 0, 0], ph ? 40 : 32])
      K.push([UN, [0, 2.8, 0.001], [0, 0, 0], ph ? 40 : 32])
      return K
    }

    function footerHtml() {
      return `<footer class="flc3-foot"><nav class="flc3-mono"><span>${esc(school.name || '内蒙古大学')}</span><span>${esc(school.college || '生命科学学院')}</span><span>${esc(school.major || '生物制造专业')}</span></nav><span class="flc3-mono">${esc(school.tagline || '未来学习中心')}</span></footer>`
    }

    function buildHome() {
      const v = $('[data-flc3-view="home"]')
      const ch = (a, b, k, t, p, m, extra) =>
        `<div class="flc3-ch" data-ch data-a="${a}" data-b="${b}"><p class="flc3-kick flc3-mono"><i></i>${k}</p><h2 class="flc3-h2">${t}</h2>${p ? `<p class="flc3-b">${p}</p>` : ''}${m ? `<p class="flc3-m">${m}</p>` : ''}${extra || ''}</div>`
      v.innerHTML = `<section class="flc3-story" data-story style="--flc3-story-units:${UN + 1}" aria-label="未来学习中心">
        <div class="flc3-stage" data-stage>
          <i class="flc3-scrim" data-scrim></i>
          <div class="flc3-hero" data-hero>
            <p class="flc3-kick flc3-mono flc3-rise">${esc(school.name || '内蒙古大学')} · ${esc(school.major || '生物制造专业')}</p>
            <h1 class="flc3-h1 flc3-rise">学有所图，行至<em>未来</em>。</h1>
            <p class="flc3-b flc3-rise" ${inlineAttrs('lumina:hero:desc', `${COUNT_CN}大中心，一张图看懂专业、学好课程、连通产业。`, { editing: isEditing, multiline: true, label: '编辑门户副标题' })}>${esc(getSavedText('lumina:hero:desc', `${COUNT_CN}大中心，一张图看懂专业、学好课程、连通产业。`))}</p>
            <div class="flc3-pills flc3-rise">
              <button class="flc3-pill flc3-pill--fill" type="button" data-flc3-browse>浏览${COUNT_CN}大中心</button>
              <button class="flc3-pill" type="button" data-flc3-go="${DEFAULT_START_ID}">开始学习</button>
              <button class="flc3-pill" type="button" data-flc3-help-open>问问学伴</button>
            </div>
            <p class="flc3-hero__n flc3-rise">${COUNT_CN}大中心 · ${MODS} 个模块全部接入实时专业数据，随专业建设持续更新。</p>
          </div>
          ${ch(0.6, 1.5, `一张图 · ${COUNT_CN}大中心`, `${COUNT_CN}个中心，<em>一座校园</em>。`, `专业建设、教与学、产教融合、数据决策：${COUNT_CN}个中心各管一件事，同在一张图上，彼此相连。`, `${CENTRES.length} 座建筑 · ${MODS} 个模块 · ${W.links} 条连通路径`)}
          ${CENTRES.map((c, i) => {
            const sayHtml = c.say === c.defaultSay ? emph(c.say) : esc(c.say)
            return `<div class="flc3-ch" data-ch data-a="${i + 1.55}" data-b="${i + 2.45}"><p class="flc3-kick flc3-mono"><i></i>${c.no} · ${GN[c.group]}</p><h2 class="flc3-h2" ${inlineAttrs(`lumina:centre:${c.id}:say`, c.defaultSay, { editing: isEditing, label: `编辑${c.name}导语` })}>${sayHtml}</h2><p class="flc3-b" ${inlineAttrs(`lumina:centre:${c.id}:line`, c.defaultLine, { editing: isEditing, multiline: true, label: `编辑${c.name}简介` })}>${esc(c.line)}</p><p class="flc3-m">${c.mods.map(m => m.n).join(' · ')}</p><div class="flc3-go-group"><button type="button" class="flc3-go" data-flc3-go="${c.id}">走进${esc(c.name)}<span>→</span></button><button type="button" class="flc3-go" data-flc3-live="${esc(c.liveTab)}" data-flc3-cid="${c.id}">直达实时工作台<span>↗</span></button></div></div>`
          }).join('')}
          ${ch(uLinks - 0.45, uLinks + 0.45, '连通 · 互联互通', '知识从枢纽出发，<em>流向每一个中心</em>。', '课程、产业与数据在中心之间往来。每一道流动的光，都是一条学习的路径。', '')}
          <div class="flc3-fin" data-fin>
            <h2 class="flc3-h2">${COUNT_CN}个中心，汇成<em>一个起点</em>。</h2>
            <p class="flc3-b">点开任意一座建筑，或者就从这里开始。</p>
            <div class="flc3-fin__w">${esc(school.name || '内蒙古大学')} · 未来学习中心<i class="flc3-gdot" data-gdot></i></div>
            <div class="flc3-pills">
              <button class="flc3-pill flc3-pill--fill" type="button" data-flc3-go="${DEFAULT_START_ID}">开始学习</button>
              <button class="flc3-pill" type="button" data-flc3-menu-open>浏览${COUNT_CN}大中心</button>
            </div>
          </div>
          <ul class="flc3-legend flc3-mono" data-legend>
            ${Object.keys(GN).map(g => `<li>${GN[g]}<i style="--c:var(--g-${g})"></i></li>`).join('')}
            <li>师生<i style="--c:var(--people)"></i></li>
            <li class="flc3-hint">${TOUCH ? '轻点任意一座建筑' : '悬停任意一座建筑'}</li>
          </ul>
          <div class="flc3-panel" data-panel aria-hidden="true">
            <div class="flc3-win" data-panel-win></div>
            <p class="flc3-panel__c flc3-mono" data-panel-c></p>
          </div>
          <svg class="flc3-wire" data-wire aria-hidden="true"><line/><circle r="7"/><circle class="f" r="2.6"/><circle r="4"/></svg>
          <p class="flc3-cap flc3-mono" data-cap></p>
          <div class="flc3-ticks" data-ticks aria-hidden="true">${'<b></b>'.repeat(TICK.length - 1)}</div>
        </div>
      </section>
      <section class="flc3-idx">
        <div class="flc3-idx__h" data-rv>
          <p class="flc3-kick flc3-mono"><i></i>${COUNT_CN}大中心 · ${MODS} 个模块</p>
          <h2 class="flc3-h2">从任意一个中心，<em>开始</em>。</h2>
        </div>
        <div class="flc3-rows">
          ${CENTRES.map(
            c =>
              `<button type="button" class="flc3-row" data-flc3-go="${c.id}" data-rv><span class="flc3-mono">${c.no}</span><strong>${esc(c.name)}</strong><p>${esc(c.line)}</p><span class="n flc3-mono"><i style="--c:var(--g-${c.group})"></i>${c.mods.length} 个模块</span><span class="ar">→</span></button>`
          ).join('')}
        </div>
      </section>
      ${footerHtml()}`

      HR = {
        story: $('[data-story]', v),
        scrim: $('[data-scrim]', v),
        stage: $('[data-stage]', v),
        hero: $('[data-hero]', v),
        chs: $$('[data-ch]', v).map(node => ({ el: node, a: +node.dataset.a, b: +node.dataset.b })),
        legend: $('[data-legend]', v),
        cap: $('[data-cap]', v),
        capT: '',
        ticks: $$('[data-ticks] b', v),
        panel: $('[data-panel]', v),
        pwin: $('[data-panel-win]', v),
        pcap: $('[data-panel-c]', v),
        pk: -1,
        wire: $('[data-wire]', v),
        fin: $('[data-fin]', v),
        gdot: $('[data-gdot]', v),
      }
      HR.line = $('line', HR.wire)
      ;[HR.c1, HR.c2, HR.c3] = $$('circle', HR.wire)
    }

    /* ---------------- 360-Dot Hub Storytelling ---------------- */
    const HD = { on: false, N: 360, host: null, cv: hubCanvas, g: hubCanvas.getContext('2d'), dpr: 1, r: 2.3, stops: [], el: {}, pal: null, mode: '', cj: [], np: 0, P: 0, hn: -1, w: 0, h: 0 }
    const HMONO = "ui-monospace,'SFMono-Regular','PingFang SC','Microsoft YaHei',monospace"
    const HSERIF = "'Songti SC','STSong','Source Han Serif SC',Georgia,serif"

    ;(function seedHubDots() {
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

    function hubPal() {
      const ink = DARK ? [236, 231, 221] : [15, 31, 48]
      const acc = hexRgb(T.accent)
      const g = T.groups
      return [
        [...acc, 0.95],
        [...ink, DARK ? 0.26 : 0.26],
        [...mixc(acc, ink, 0.42), 0.88],
        [...hexRgb(g.industry), 0.95],
        [...hexRgb(g.learn), 0.95],
        [...hexRgb(g.build), 0.95],
        [...ink, DARK ? 0.1 : 0.1],
      ]
    }

    function hubHTML(c) {
      const S = HUB.study
      const n = S.length
      const P = HUB.pano
      const TM = HUB.team
      const CO = HUB.courses
      const M = i => (c.mods[i] && c.mods[i].n) || ''
      const pf = (p, i) => `<article class="flc3-person" data-rv>
        <div class="flc3-person__ph">${p.photo ? `<img src="${esc(p.photo)}" alt="${esc(p.name)}" loading="lazy">` : `<canvas data-portrait="${i}" aria-hidden="true"></canvas>`}</div>
        <h3>${esc(p.name)}</h3>
        <p class="flc3-person__r flc3-mono">${esc(p.role)}</p>
        <p class="flc3-person__bio">${esc(p.bio)}</p>
        ${p.honors ? `<p class="flc3-person__h flc3-mono">${esc(p.honors)}</p>` : ''}
      </article>`
      const all = CO.groups.flatMap(([, l]) => l.map(x => x[0])).concat(CO.more || [])
      const half = Math.ceil(all.length / 2)
      const row = (l, rev) => {
        const s = l.map(x => `<span>${esc(x)}</span><b>·</b>`).join('')
        return `<div class="flc3-hc__row${rev ? ' rev' : ''}" aria-hidden="true">${s}${s}</div>`
      }
      return `
      <section class="flc3-hst" data-hst aria-label="${esc(M(0))}">
        <div class="flc3-hst__stage" data-hst-stage><div class="flc3-hst__in">
          <div class="flc3-hst__scenes">${S.map(
            (s, i) => `<article class="flc3-hst__sc" data-sc>
            <p class="flc3-kick flc3-mono"><i></i>01 · ${esc(M(0))} · ${i + 1} / ${n}</p>
            <p class="flc3-hst__big">${esc(s.big)}${s.unit ? `<small>${esc(s.unit)}</small>` : ''}</p>
            <p class="flc3-hst__t">${emph(s.t)}</p>${s.p ? `<p class="flc3-b">${esc(s.p)}</p>` : ''}</article>`
          ).join('')}</div>
          <div class="flc3-hst__art" data-slot="study"><span class="flc3-tag flc3-mono">${esc(HUB.note)}</span></div>
        </div><div class="flc3-rail" data-rail>${S.map(() => '<i></i>').join('')}</div></div>
      </section>
      <section class="flc3-hpn" data-hpn aria-label="${esc(M(1))}">
        <div class="flc3-hpn__stage" data-hpn-stage><div class="flc3-hpn__in">
          <div class="flc3-hpn__t">
            <p class="flc3-kick flc3-mono"><i></i>02 · ${esc(M(1))}</p>
            <h2 class="flc3-h2">${emph(P.t)}</h2>
            <p class="flc3-b">${esc(TOUCH ? P.p.replace(/悬停[^。]*。/, '') : P.p)}</p>
            <p class="flc3-m">${esc(P.stats)}</p>
            <button type="button" class="flc3-go" data-flc3-live="learning-course-group" data-flc3-cid="hub">打开共建课程群图谱<span>→</span></button>
          </div>
          <div class="flc3-hpn__art" data-slot="net"><span class="flc3-tag flc3-mono">${esc(HUB.note)}</span></div>
        </div></div>
      </section>
      <section class="flc3-hs" data-hs aria-label="${esc(M(2))}">
        <div class="flc3-hs__pin" data-hs-pin><div class="flc3-hs__track" data-track>
          <div class="flc3-hs__intro">
            <p class="flc3-kick flc3-mono"><i></i>03 · ${esc(M(2))}</p>
            <h2 class="flc3-h2">${emph(TM.t)}</h2>
            <p class="flc3-b">${esc(TM.p)}</p>
            <dl class="flc3-hs__stats">${TM.stats.map(([k, v]) => `<div><dt class="flc3-mono">${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>
          </div>
          <div class="flc3-hs__art" data-team-p>
            <div class="flc3-hs__slot" data-slot="team"></div>
            <p class="flc3-hs__cap flc3-mono">每个点是一位师资力量 · 亮起的是骨干教师与产业导师 · ${esc(HUB.note)}</p>
          </div>
          <div class="flc3-hs__head">
            <h3 class="flc3-hs__h">${emph(TM.head)}</h3>
            <p class="flc3-b">${esc(TM.headP)}</p>
            <p class="flc3-m">${esc(TM.people.map(p => p.name).join(' · '))}</p>
          </div>
          ${TM.people.map(pf).join('')}
        </div><div class="flc3-hs__bar"><i data-hs-bar></i></div></div>
      </section>
      <section class="flc3-hc" data-hc aria-label="${esc(M(3))}">
        <div class="flc3-hc__h" data-rv>
          <p class="flc3-kick flc3-mono"><i></i>04 · ${esc(M(3))}</p>
          <h2 class="flc3-h2">${emph(CO.t)}</h2>
          <p class="flc3-b">${esc(CO.p)}</p>
        </div>
        <div class="flc3-hc__mq">${row(all.slice(0, half))}${row(all.slice(half), 1)}</div>
        <div class="flc3-hc__cols">${CO.groups
          .map(
            ([g, l]) => `<div class="flc3-hc__col" data-rv><h4 class="flc3-mono"><span><i></i>${esc(g)}</span><span>${l.length} 门</span></h4>
          <ul>${l.map(([nm, meta]) => `<li><strong>${esc(nm)}</strong><span class="flc3-mono">${esc(meta)}</span></li>`).join('')}</ul></div>`
          )
          .join('')}</div>
      </section>`
    }

    function hubBind(hostView) {
      HD.on = true
      HD.host = hostView
      HD.mode = ''
      HD.hn = -1
      HD.el = {
        hst: $('[data-hst]', hostView),
        hstStage: $('[data-hst-stage]', hostView),
        study: $('[data-slot="study"]', hostView),
        sc: $$('[data-sc]', hostView),
        rail: $$('[data-rail] i', hostView),
        hpn: $('[data-hpn]', hostView),
        hpnStage: $('[data-hpn-stage]', hostView),
        net: $('[data-slot="net"]', hostView),
        hs: $('[data-hs]', hostView),
        hsPin: $('[data-hs-pin]', hostView),
        track: $('[data-track]', hostView),
        teamP: $('[data-team-p]', hostView),
        team: $('[data-slot="team"]', hostView),
        bar: $('[data-hs-bar]', hostView),
        hc: $('[data-hc]', hostView),
        nx: $('.flc3-nx', hostView),
      }
      hubCanvas.style.display = 'block'
    }
    function hubOff() {
      HD.on = false
      HD.host = null
      if (HD.g) HD.g.clearRect(0, 0, hubCanvas.width, hubCanvas.height)
      hubCanvas.style.display = 'none'
    }

    function rectInScroll(node) {
      const r = node.getBoundingClientRect()
      const sr = scroller.getBoundingClientRect()
      return { l: r.left - sr.left, t: r.top - sr.top, w: r.width, h: r.height, R: r.right - sr.left, B: r.bottom - sr.top }
    }
    const innerBox = (R, p) => ({ L: R.l + p[3], Rr: R.R - p[1], T: R.t + p[0], B: R.B - p[2] })
    const rgbS = (c, a) => `rgba(${c[0]},${c[1]},${c[2]},${a == null ? c[3] : a})`
    function hubCol() {
      const p = HD.pal
      return {
        acc: rgbS(p[0], 1),
        mute: rgbS(p[1], DARK ? 0.95 : 0.9),
        ink: rgbS(p[1], 1).replace(/,[\d.]+\)$/, ',.9)'),
        rule: rgbS(p[1], DARK ? 0.5 : 0.45),
        c: i => rgbS(p[i], 1),
      }
    }
    function lbl(g, s, x, y, al, col, a, font) {
      if (a <= 0.01) return
      g.globalAlpha = a
      g.font = font || `500 10.5px ${HMONO}`
      g.textAlign = al || 'left'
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

    const FIG = {
      bars(sc, fd, R) {
        const I = innerBox(R, [40, 16, 54, 16])
        const nb = fd.cnt.length
        const cols = 10
        const mr = Math.ceil(Math.max(...fd.cnt) / cols)
        const s = Math.min((I.Rr - I.L) / (nb * cols * 1.75), (I.B - I.T - 80) / mr, 11)
        const xs = fd.cnt.map((_, b) => I.L + ((I.Rr - I.L) * (b + 0.5)) / nb)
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
        const I = innerBox(R, [70, 16, 46, 16])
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
          },
        }
      },
      clusters(sc, fd, R) {
        const I = innerBox(R, [24, 8, 72, 8])
        const ng = fd.cnt.length
        const cell = (I.Rr - I.L) / ng
        const mx = Math.sqrt(Math.max(...fd.cnt))
        const k = Math.min((cell * 0.43) / mx, ((I.B - I.T) * 0.36) / mx)
        const dy = Math.min(24, (I.B - I.T) * 0.07)
        const cx = g => I.L + cell * (g + 0.5)
        const cy = g => (I.T + I.B) / 2 + (g % 2 ? dy : -dy)
        const rr = g => k * Math.sqrt(fd.cnt[g])
        return {
          rad: Math.min(HD.r, k * 0.62),
          pos(i, o) {
            const g = fd.gi[i]
            const p = sunf(fd.ii[i], fd.cnt[g], rr(g) - 1)
            o[0] = cx(g) + p[0]
            o[1] = cy(g) + p[1]
            o[2] = g % 2 ? 2 : 0
            o[3] = 1
          },
          deco(g, a, C) {
            sc.data.forEach(([l, v], q) => {
              drawCirc(g, cx(q), cy(q), rr(q) + 8, C.rule, a * 0.7, 1, [2, 4])
              const y = cy(q) + rr(q) + 28
              lbl(g, l, cx(q), y, 'center', C.mute, a)
              lbl(g, v + ' ' + (sc.short || ''), cx(q), y + 17, 'center', q % 2 ? C.ink : C.acc, a)
            })
          },
        }
      },
      ring(sc, fd, R) {
        const I = innerBox(R, [30, 30, 30, 30])
        const cx = (I.L + I.Rr) / 2
        const cy = (I.T + I.B) / 2
        const r1 = Math.min((I.Rr - I.L) * 0.27, (I.B - I.T) * 0.43)
        const PC = [0, 2, 3, 1]
        return {
          rad: Math.min(HD.r, r1 * 0.032),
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
        const I = innerBox(R, [20, 16, 78, 16])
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
            lbl(g, A[1] + ' ' + (sc.short || ''), xa, ly + 18, 'center', C.acc, a)
            if (B) {
              lbl(g, B[0], xb, ly, 'center', C.mute, a)
              lbl(g, B[1] + ' ' + (sc.short || ''), xb, ly + 18, 'center', C.ink, a)
            }
          },
        }
      },
      net(R, t) {
        const P = HUB.pano
        const nar = R.w < 540
        const I = innerBox(R, [46, nar ? 6 : 10, 16, nar ? 6 : 10])
        const cols = P.cols.map(c => c[1].length)
        const mxn = Math.max(...cols)
        const xf = nar ? [0.08, 0.5, 0.92] : [0.15, 0.5, 0.85]
        const X = xf.map(f => I.L + (I.Rr - I.L) * f)
        const Y = (c, j) => I.T + ((I.B - I.T) * (j + 0.5)) / cols[c]
        const rr = Math.min(17, ((I.B - I.T) / mxn) * 0.24, (I.Rr - I.L) * 0.04)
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
        HD.netNodes = np.map(p => [p[0], p[1], rr])
        return {
          rad: Math.min(HD.r, rr * 0.2),
          pos(i, o) {
            const q = HD.net.gi[i]
            const p = sunf(HD.net.ii[i], HD.net.cnt[q], rr)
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
              const ax = x1 + rr + 5
              const bx = x2 - rr - 5
              const mx = (ax + bx) / 2
              const on = lit ? lit.has(s) && lit.has(d) : true
              const al = a * (lit ? (on ? 0.9 : 0.08) : 0.34)
              const col = C.c(NC[nd[d].c])
              g.globalAlpha = al
              g.strokeStyle = col
              g.lineWidth = on && lit ? 1.5 : 1
              g.beginPath()
              g.moveTo(ax, y1)
              const N_ = 20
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
              if (nar || n.c === 1) lbl(g, n.n, n.c === 0 ? x - rr : n.c === 2 ? x + rr : x, y - rr - 9, n.c === 0 ? 'left' : n.c === 2 ? 'right' : 'center', col, al, ft)
              else lbl(g, n.n, n.c === 0 ? x - rr - 12 : x + rr + 12, y + 4, n.c === 0 ? 'right' : 'left', col, al, ft)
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
            lbl(g, '本专业', ctr[0], ctr[1] + 24, 'center', C.acc, a)
            HD.feat.forEach((c, q) => {
              const [x, y] = cxy(c)
              const p = HUB.team.people[q]
              const col = p && p.mentor ? C.c(3) : C.acc
              drawLine(g, x, y, ctr[0], ctr[1], col, a * 0.4)
              drawCirc(g, x, y, 6.5, col, a, 1.2)
              if (p) lbl(g, p.name, x + (x > ctr[0] ? 10 : -10), y - 10, x > ctr[0] ? 'left' : 'right', C.ink, a)
            })
          },
        }
      },
      origin() {
        const b = CS.b
        const ok = b && b.vis
        const x = ok ? b.sx : HD.w * 0.62
        const y = ok ? b.sy : HD.h * 0.5
        const rr = Math.max(4, (ok ? b.sr : 40) * 0.3)
        return {
          rad: HD.r * 0.8,
          pos(i, o) {
            const p = sunf(i, HD.N, rr)
            o[0] = x + p[0]
            o[1] = y + p[1]
            o[2] = 2
            o[3] = 1
          },
          deco() {},
        }
      },
      drift(t, gone) {
        const w = HD.w
        const h = HD.h
        return {
          rad: HD.r * 0.8,
          pos(i, o) {
            const a = HD.sd[i * 3]
            const b = HD.sd[i * 3 + 1]
            const c = HD.sd[i * 3 + 2]
            o[0] = w * (0.03 + 0.94 * a) + Math.sin(t * 0.13 + c * 9) * 18
            o[1] = h * (0.06 + 0.88 * b) + Math.cos(t * 0.11 + a * 7) * 14
            o[2] = c < 0.3 ? 0 : 2
            o[3] = gone ? 0 : c < 0.3 ? 0.7 : 0.42
          },
          deco() {},
        }
      },
    }

    function figure(k, t) {
      if (k === 'origin') return FIG.origin()
      if (k === 'drift' || k === 'gone') return FIG.drift(t, k === 'gone')
      if (k === 'net') return FIG.net(rectInScroll(HD.el.net), t)
      if (k === 'team') return FIG.team(rectInScroll(HD.el.team))
      const j = +k.slice(1)
      const sc = HUB.study[j]
      const f = FIG[sc.chart] || FIG.bars
      return f(sc, HD.fd[j], rectInScroll(HD.el.study))
    }

    function hubMeasure() {
      if (!HD.on) return
      const vw = getW()
      const vh = getH()
      const E_ = HD.el
      const n = HUB.study.length
      const srTop = scroller.getBoundingClientRect().top
      const top = node => node.getBoundingClientRect().top - srTop + scroller.scrollTop
      HD.dpr = Math.min(root.devicePixelRatio || 1, 2)
      HD.w = vw
      HD.h = vh
      hubCanvas.width = Math.max(1, Math.round(vw * HD.dpr))
      hubCanvas.height = Math.max(1, Math.round(vh * HD.dpr))
      HD.r = isPhone() ? 1.75 : clamp(vw / 560, 1.9, 2.6)
      E_.hst.style.height = (n + 1) * vh + 'px'
      if (E_.hstStage) E_.hstStage.style.height = vh + 'px'
      E_.hpn.style.height = Math.round(2.3 * vh) + 'px'
      if (E_.hpnStage) E_.hpnStage.style.height = vh + 'px'
      const wideT = isHubWide()
      let tw = 0
      if (wideT) {
        if (E_.hsPin) E_.hsPin.style.height = vh + 'px'
        E_.track.style.transform = ''
        tw = E_.track.scrollWidth
        E_.hs.style.height = Math.round(Math.max(vh, tw - vw + vh)) + 'px'
      } else {
        if (E_.hsPin) E_.hsPin.style.height = ''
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
      HD.cj = HUB.study.map((_, j) => 0.4 + j * sp)
      let t0
      let t1
      if (wideT) {
        const ax = E_.teamP.offsetLeft + E_.teamP.offsetWidth / 2
        const run = Math.max(1, tw - vw)
        const at = f => HD.hsTop + clamp((ax - vw * f) / run) * (HD.hsH - vh)
        t0 = at(0.62)
        t1 = at(0.3)
      } else {
        const at = top(E_.team)
        const ah = E_.team.offsetHeight
        t0 = at - (vh - ah) * 0.5 - 0.12 * vh
        t1 = at - (vh - ah) * 0.5 + 0.12 * vh
      }
      const hcTop = top(E_.hc)
      const hcH = E_.hc.offsetHeight
      const nxTop = E_.nx ? top(E_.nx) : hcTop + hcH
      const st = [{ k: 'origin', y0: -1e9, y1: 0.82 * vh }]
        .concat(
          HD.cj.map((c, j) => ({ k: 's' + j, y0: HD.studyTop + (c - 0.2) * vh, y1: HD.studyTop + (c + 0.2) * vh })),
          [
            { k: 'net', y0: HD.netTop - 0.02 * vh, y1: HD.netTop + HD.netH - vh },
            { k: 'team', y0: t0, y1: t1 },
            { k: 'drift', y0: hcTop - 0.35 * vh, y1: hcTop + hcH - 0.85 * vh },
            { k: 'gone', y0: nxTop - 0.25 * vh, y1: 1e9 },
          ]
        )
      for (let i = 1; i < st.length; i++) {
        if (st[i].y0 < st[i - 1].y1 + 1) st[i].y0 = st[i - 1].y1 + 1
        if (st[i].y1 < st[i].y0) st[i].y1 = st[i].y0
      }
      HD.stops = st
      HD.mode = ''
    }

    function hubFrame(t) {
      if (!HD.on || !HD.g) return
      const vw = HD.w
      const vh = HD.h
      const y = scroller.scrollTop
      const g = HD.g
      const N = HD.N
      const E_ = HD.el
      if (HD.mode !== MODE) {
        HD.mode = MODE
        HD.pal = hubPal()
      }
      const P = (y - HD.studyTop) / Math.max(1, vh)
      const n = E_.sc.length
      HD.P = P
      E_.sc.forEach((node, j) => {
        const d = P - HD.cj[j]
        let o = 1 - ss(0.3, 0.5, Math.abs(d))
        if (j === 0 && d < 0) o = 1 - ss(0.35, 0.95, -d)
        if (j === n - 1 && d > 0) o = 1 - ss(0.55, 1.05, d)
        put(node, 'opacity', o.toFixed(3))
        put(node, 'translate', `0 ${(-d * 26).toFixed(1)}px`)
        put(node, 'visibility', o < 0.01 ? 'hidden' : 'visible')
      })
      const on = clamp(Math.round((P - HD.cj[0]) / ((HD.cj[1] || 1) - (HD.cj[0] || 0) || 1)), 0, n - 1)
      E_.rail.forEach((node, j) => node.classList.toggle('is-on', j === on))
      HD.np = clamp((y - HD.netTop) / Math.max(1, HD.netH - vh))
      if (isHubWide() && HD.tw) {
        const p = clamp((y - HD.hsTop) / Math.max(1, HD.hsH - vh))
        put(E_.track, 'transform', `translate3d(${(-p * Math.max(0, HD.tw - vw)).toFixed(1)}px,0,0)`)
        put(E_.bar, 'transform', `scaleX(${p.toFixed(4)})`)
      }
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
      g.clearRect(0, 0, vw, vh)
      const born = ss(0.5, 0.86, y / Math.max(1, vh))
      if (born <= 0.002) {
        HD.netNodes = null
        return
      }
      const FA = figure(A.k, t)
      const FB = B && tt > 0 ? figure(B.k, t) : null
      const pal = HD.pal
      const oa = [0, 0, 0, 0]
      const ob = [0, 0, 0, 0]
      if (A.k !== 'net' && (!FB || B.k !== 'net')) HD.netNodes = null
      for (let q = 0; q < N; q++) {
        FA.pos(q, oa)
        let x = oa[0]
        let yy = oa[1]
        const c = pal[oa[2]]
        let al = c[3] * oa[3]
        let r = FA.rad
        let col = c
        if (FB) {
          FB.pos(q, ob)
          const kk = clamp((tt - HD.del[q] * 0.3) / 0.7)
          const k = E.io(kk)
          const c2 = pal[ob[2]]
          const dx = ob[0] - x
          const dy = ob[1] - yy
          const d = Math.hypot(dx, dy) || 1
          const arc = Math.sin(Math.PI * k) * Math.min(90, d * 0.22) * (HD.sd[q * 3 + 2] - 0.5) * 2
          x = x + dx * k - (dy / d) * arc
          yy = yy + dy * k + (dx / d) * arc
          col = [lerp(c[0], c2[0], k) | 0, lerp(c[1], c2[1], k) | 0, lerp(c[2], c2[2], k) | 0]
          al = lerp(c[3] * oa[3], c2[3] * ob[3], k)
          r = lerp(FA.rad, FB.rad, k)
        }
        al *= born
        if (al <= 0.01 || x < -20 || x > vw + 20 || yy < -20 || yy > vh + 20) continue
        g.globalAlpha = al
        g.fillStyle = `rgb(${col[0]},${col[1]},${col[2]})`
        g.beginPath()
        g.arc(x, yy, r, 0, TAU)
        g.fill()
      }
      const C = hubCol()
      const da = FB ? 1 - ss(0, 0.22, tt) : 1
      const db = FB ? ss(0.78, 1, tt) : 0
      if (da > 0.01) FA.deco(g, da * born, C)
      if (FB && db > 0.01) FB.deco(g, db, C)
      g.globalAlpha = 1
    }

    /* ---------------- Centre Sub-View ---------------- */
    function renderCentre(id) {
      const c = BY[id]
      const nx = nextOf(id)
      const hostView = $('[data-flc3-view="centre"]')
      const n = c.mods.length
      hostView.innerHTML = `<section class="flc3-cx" data-cx>
        <div class="flc3-cx__copy" data-cx-copy>
          <p class="flc3-kick flc3-mono"><i></i>${c.no} · ${GN[c.group]}</p>
          <h1 class="flc3-cx__t">${esc(c.name)}</h1>
          <p class="flc3-cx__say" ${inlineAttrs(`lumina:centre:${c.id}:say`, c.defaultSay, { editing: isEditing, label: `编辑${c.name}导语` })}>${c.say === c.defaultSay ? emph(c.say) : esc(c.say)}</p>
          <p class="flc3-b" ${inlineAttrs(`lumina:centre:${c.id}:line`, c.defaultLine, { editing: isEditing, multiline: true, label: `编辑${c.name}简介` })}>${esc(c.line)}</p>
          <div class="flc3-pills">
            <button class="flc3-pill flc3-pill--fill" type="button" data-flc3-live="${esc(c.liveTab)}" data-flc3-cid="${c.id}">进入${esc(c.name)}工作台</button>
            <button class="flc3-pill" type="button" data-flc3-mods-go>浏览 ${n} 个模块</button>
            <button class="flc3-pill" type="button" data-flc3-go="${nx.id}">下一站：${esc(nx.name)}</button>
            <button class="flc3-pill flc3-pill--ghost" type="button" data-flc3-go="home">返回门户</button>
          </div>
        </div>
        <p class="flc3-cap flc3-mono" data-cx-cap>${c.en} · ${n} 个模块全部已接入 · ${TOUCH ? '轻点' : '悬停'}其他建筑前往别的中心</p>
      </section>
      ${
        id === 'hub'
          ? hubHTML(c)
          : `<section class="flc3-mods" data-mods>${c.mods
              .map(
                (m, i) => `<article class="flc3-mod">
            <div class="flc3-mod__t" data-rv>
              <p class="flc3-kick flc3-mono"><i></i>${pad(i + 1)} / ${pad(n)} · ${esc(c.name)}</p>
              <h2 class="flc3-h2">${esc(m.n)}</h2>
              <p class="flc3-b">${esc(m.d)}</p>
              <p class="flc3-mod__s flc3-mono"><i class="on"></i>已接入实时业务工作台</p>
              <button type="button" class="flc3-go" data-flc3-live="${esc(m.liveTab || c.liveTab)}" data-flc3-cid="${c.id}">打开${esc(m.n)}<span>→</span></button>
            </div>
            <div class="flc3-mod__w" data-rv>
              <div class="flc3-win">
                <div class="flc3-win__bar"><i></i><i></i><i></i><span>${esc(m.n)} · ${esc(school.major || '生物制造专业')}</span></div>
                <div class="flc3-win__body">${renderPreviewScreen(m.v, i + id.length, T.window, data)}</div>
              </div>
            </div>
          </article>`
              )
              .join('')}</section>`
      }
      <section class="flc3-nx">
        <button type="button" data-flc3-go="${nx.id}" data-rv>
          <p class="flc3-kick flc3-mono"><i></i>下一站 · ${nx.no} · ${GN[nx.group]}</p>
          <span class="flc3-nx__t">${esc(nx.name)} <span>→</span></span>
          <p class="flc3-b">${esc(nx.line)}</p>
        </button>
      </section>
      ${footerHtml()}`
      CR = { cx: $('[data-cx]', hostView), copy: $('[data-cx-copy]', hostView), cap: $('[data-cx-cap]', hostView) }
      if ($('[data-hst]', hostView)) hubBind(hostView)
      else hubOff()
    }

    function homeState(t) {
      const vh = Math.max(1, getH())
      const sy = TR.hold ? 0 : scroller.scrollTop
      const u = (HS.u = clamp((sy - G.storyTop) / vh, 0, UN))
      let cam = camOn(KEYS, u)
      cam = turn(cam, cam.target[0], cam.target[2], 0.035 * Math.sin(t * 0.1) + HS.mxs * 0.03 * (1 - ss(uLinks + 0.4, uEnd, u)), -HS.mys * 0.02)
      const ti = clamp(u - 2, 0, maxIdx)
      const i0 = Math.floor(ti)
      const i1 = Math.min(maxIdx, i0 + 1)
      const fe = ss(0, 1, ti - i0)
      const b0 = W.B[i0]
      const b1 = W.B[i1]
      const selA = ss(1.45, 1.85, u) * (1 - ss(uLinks - 0.8, uLinks - 0.4, u))
      const collapse = ss(uLinks + 0.7, UN - 0.15, u)
      return {
        cam,
        vis: [1, 1, 1, 1, 1, 1, ss(0.5, 1.45, u), 1],
        build: WS.build,
        focus: selA * 0.82,
        fpos: [lerp(b0.x, b1.x, fe), 0, lerp(b0.z, b1.z, fe)],
        frad: 0.34,
        sel: W.B[clamp(Math.round(u - 2), 0, maxIdx)].k,
        selA,
        flow: 0.6 + 0.9 * ss(uLinks - 0.6, uLinks - 0.1, u) * (1 - ss(uLinks + 0.5, uLinks + 0.9, u)),
        dim: lerp(0.62, 1, ss(0.1, 0.7, u)),
        flowBase: lerp(1, 0.16, selA),
        collapse,
        dot: G.dot,
        dotPx: G.dotPx,
        glow: 1 - ss(uLinks + 0.2, uLinks + 0.9, u),
        wave: (1 - selA) * (1 - collapse) * 0.7,
      }
    }

    function centreState(t) {
      const b = CS.b
      const vh = Math.max(1, getH())
      const s = TR.hold ? 0 : clamp(scroller.scrollTop / vh, 0, 4)
      const [e, tg, f] = bKey(b, isPhone(), true)
      const cam = turn({ eye: e, target: tg, fov: f + s * 3 }, b.x, b.z, 0.1 * Math.sin(t * 0.05) + s * 0.32 + HS.mxs * 0.04, s * 0.2 - HS.mys * 0.02)
      const fold = HD.on ? ss(0.3, 0.84, s) : 0
      return {
        cam,
        vis: [1, 1, 1, 1, 1, 1, 1, 1],
        build: WS.build,
        focus: 0.8,
        fpos: [b.x, 0, b.z],
        frad: 0.36,
        sel: b.k,
        selA: 1,
        flow: 1,
        flowBase: 0.2,
        collapse: fold,
        cw: fold > 0 ? [b.x, b.y + b.h * 0.45, b.z] : null,
        dotPx: 4,
        glow: 1 - fold,
        wave: 0.25,
      }
    }

    function capFor(u) {
      if (u < 0.55) return `${CENTRES.length} 个中心 · ${MODS} 个模块 · 向下滚动，走进每一座建筑`
      if (u < 1.5) return `${CENTRES.length} 座建筑 · ${W.links} 条连通路径 · 全部模块已接入实时工作台`
      if (u < uLinks - 0.5) {
        const c = CENTRES[clamp(Math.round(u - 2), 0, maxIdx)]
        return `${c.no} / ${pad(CENTRES.length)} · ${c.en} · ${c.mods.length} 个模块已就绪`
      }
      if (u < uLinks + 0.6) return `${W.links} 条连通路径 · 流动的光点，是正在发生的学习`
      return ''
    }

    function homeOverlays(S) {
      const u = HS.u
      const R = HR
      const hk = 1 - ss(0.08, 0.46, u)
      put(R.hero, 'opacity', hk.toFixed(3))
      put(R.hero, 'translate', `0 ${(-64 * (1 - hk)).toFixed(1)}px`)
      put(R.hero, 'visibility', hk > 0.01 ? 'visible' : 'hidden')
      let sk = 0
      for (const c of R.chs) {
        const k = ss(c.a, c.a + 0.2, u) * (1 - ss(c.b - 0.2, c.b, u))
        const on = k > 0.005
        sk = Math.max(sk, k)
        put(c.el, 'visibility', on ? 'visible' : 'hidden')
        if (on) {
          put(c.el, 'opacity', k.toFixed(3))
          put(c.el, 'translate', `0 ${((1 - k) * (u > c.b - 0.2 ? -24 : 24)).toFixed(1)}px`)
        }
      }
      put(R.scrim, 'opacity', sk.toFixed(3))
      put(R.legend, 'opacity', (ss(0.55, 0.95, u) * (1 - ss(uLinks + 0.1, uLinks + 0.5, u))).toFixed(3))
      R.ticks.forEach((b, i) => put(b, '--k', clamp((u - TICK[i]) / (TICK[i + 1] - TICK[i])).toFixed(3)))
      const ct = capFor(u)
      if (ct !== R.capT) {
        R.capT = ct
        R.cap.style.opacity = '0'
        clearTimeout(R.capTO)
        R.capTO = setTimeout(() => {
          R.cap.textContent = R.capT
          R.cap.style.opacity = '1'
        }, 180)
      }
      let pk = 0
      const idx = clamp(Math.round(u - 2), 0, maxIdx)
      if (isWide() && G.pan) {
        const want = idx === R.pk ? S.selA * (1 - ss(0.3, 0.46, Math.abs(u - Math.round(u)))) : 0
        R.po = lerp(R.po || 0, want, 0.18)
        pk = R.po < 0.003 ? 0 : R.po
        if (idx !== R.pk && R.po < 0.04) {
          R.pk = idx
          const c = CENTRES[idx]
          const m = c.mods[0]
          R.pwin.innerHTML = `<div class="flc3-win__bar"><i></i><i></i><i></i><span>${esc(m.n)} · ${esc(c.name)}</span></div><div class="flc3-win__body">${renderPreviewScreen(m.v, idx + 3, T.window, data)}</div>`
          R.pcap.textContent = `${c.no} · ${m.n} · 已接入实时工作台`
        }
      }
      put(R.panel, 'opacity', pk.toFixed(3))
      put(R.panel, 'visibility', pk > 0.01 ? 'visible' : 'hidden')
      put(R.pwin, 'transform', `rotateX(${(5 - HS.mys * 3).toFixed(2)}deg) rotateY(${(-12 + HS.mxs * 5).toFixed(2)}deg) translateY(${((1 - pk) * 18).toFixed(1)}px)`)
      const b = W.B[idx]
      const wk = pk * (b && b.vis ? 1 : 0)
      put(R.wire, 'opacity', wk.toFixed(3))
      if (wk > 0.01) {
        const x1 = b.sx
        const y1 = b.sTop - 4
        const x2 = G.pan.x + 10
        const y2 = G.pan.y + G.pan.h * 0.62
        R.line.setAttribute('x1', x1.toFixed(1))
        R.line.setAttribute('y1', y1.toFixed(1))
        R.line.setAttribute('x2', lerp(x1, x2, wk).toFixed(1))
        R.line.setAttribute('y2', lerp(y1, y2, wk).toFixed(1))
        for (const [ci, x, y] of [[R.c1, x1, y1], [R.c2, x1, y1], [R.c3, x2, y2]]) {
          ci.setAttribute('cx', x.toFixed(1))
          ci.setAttribute('cy', y.toFixed(1))
        }
      }
      const fk = ss(uEnd + 0.15, UN - 0.3, u)
      put(R.fin, 'opacity', fk.toFixed(3))
      put(R.fin, 'visibility', fk > 0.01 ? 'visible' : 'hidden')
      put(R.gdot, 'opacity', ss(0.9, 1, S.collapse).toFixed(3))
      hdr.classList.toggle('is-solid', scroller.scrollTop > G.storyTop + UN * getH() + getH() * 0.6)
    }

    function centreOverlays() {
      const s = clamp(scroller.scrollTop / Math.max(1, getH()), 0, 4)
      const k = 1 - ss(0.06, 0.55, s)
      put(CR.copy, 'opacity', k.toFixed(3))
      put(CR.copy, 'translate', `0 ${(-48 * (1 - k)).toFixed(1)}px`)
      put(CR.cap, 'opacity', k.toFixed(3))
      hdr.classList.toggle('is-solid', s > 0.85)
    }

    /* ---------------- Menu & AI Guide ---------------- */
    let menuOn = false
    let helpOn = false

    function renderMenu() {
      $('[data-flc3-menu-panel]').innerHTML = `<div class="flc3-menu__h flc3-mono"><span>${COUNT_CN}大中心</span><span>${MODS} 个实时模块</span></div>
        <div class="flc3-menu__g">${CENTRES.map(
          c =>
            `<button type="button" class="flc3-menu__a" data-flc3-go="${c.id}"${VIEW === 'centre' && CS.id === c.id ? ' aria-current="page"' : ''}><span class="flc3-mono"><i style="--c:var(--g-${c.group})"></i>${c.no} · ${GN[c.group]}</span><strong>${esc(c.name)}</strong></button>`
        ).join('')}</div>
        <div class="flc3-menu__f"><button class="flc3-pill flc3-pill--ghost" type="button" data-flc3-go="home">返回门户首页</button><button class="flc3-pill" type="button" data-flc3-help-open>问问学伴</button></div>`
      $('[data-flc3-start-t]').textContent = VIEW === 'home' ? '开始学习' : '下一站 · ' + nextOf(CS.id).name
    }

    function setMenu(o) {
      menuOn = o
      if (o) setHelp(false)
      $('[data-flc3-menu-panel]').classList.toggle('is-on', o)
      $('[data-flc3-menu]').setAttribute('aria-expanded', String(o))
      hdr.classList.toggle('is-open', o)
    }

    const QA = [
      [`${COUNT_CN}大中心分别是做什么的？`, () => `${COUNT_CN}个中心各管一件事：<br>` + CENTRES.map(c => `<button type="button" data-flc3-go="${c.id}">${c.name}</button>：${c.line.split('，')[0]}`).join('；<br>') + '。'],
      ['我该从哪里开始学？', () => {
        const parts = []
        if (BY.learning) parts.push(`先去 <button type="button" data-flc3-live="learning-knowledge" data-flc3-cid="learning">知识领域图谱</button> 看专业脉络`)
        if (BY.data) parts.push(`${parts.length ? '再到' : '先去'} <button type="button" data-flc3-live="decision-learning-path" data-flc3-cid="data">个性化学习路径</button> 查看下一步建议`)
        return parts.length ? `${parts.join('，')}。` : `建议从 <button type="button" data-flc3-go="${DEFAULT_START_ID}">${BY[DEFAULT_START_ID].name}</button> 开始浏览。`
      }],
      ...(BY.learning ? [['知识图谱在哪里看？', () => `在 <button type="button" data-flc3-go="learning">学习中心</button>：知识领域图谱、共建课程群图谱和能力图谱均已接入，点开即可交互探索。`]] : []),
      ['有哪些核心课程与名师？', () => `可以进入 <button type="button" data-flc3-go="hub">专业全景枢纽</button> 查看 360 光点交互档案，涵盖 ${school.name || '内蒙古大学'}${school.major || '生物制造专业'}核心师资与四大特色课程群。`],
    ]

    function say(html) {
      const log = $('[data-flc3-help-log]')
      const a = document.createElement('div')
      a.className = 'flc3-help__a'
      a.innerHTML = html
      log.appendChild(a)
      log.scrollTop = log.scrollHeight
    }

    function askIntro() {
      say(`你好，我是智慧学伴。关于${esc(school.name || '内蒙古大学')}${esc(school.major || '生物制造专业')}未来学习中心，想了解什么都可以直接问我。`)
      $('[data-flc3-help-chips]').innerHTML = QA.map((q, i) => `<button type="button" data-flc3-q="${i}">${esc(q[0])}</button>`).join('')
    }

    function ask(q) {
      const log = $('[data-flc3-help-log]')
      const b = document.createElement('div')
      b.className = 'flc3-help__q'
      b.textContent = q
      log.appendChild(b)
      log.scrollTop = log.scrollHeight
      let ans = null
      const hit = QA.find(x => x[0] === q)
      if (hit) ans = hit[1]()
      if (!ans) {
        for (const c of CENTRES) {
          const m = c.mods.find(item => q.includes(item.n) || item.n.includes(q))
          if (q.includes(c.name) || m) {
            ans = m
              ? `「${esc(m.n)}」位于 <button type="button" data-flc3-go="${c.id}">${esc(c.name)}</button>：${esc(m.d)} <button type="button" data-flc3-live="${esc(m.liveTab || c.liveTab)}" data-flc3-cid="${c.id}">立即打开</button>。`
              : `<button type="button" data-flc3-go="${c.id}">${esc(c.name)}</button>：${esc(c.line)}`
            break
          }
        }
      }
      if (!ans) ans = '可以试试询问某个中心或模块名称，例如「知识领域图谱」「产教中心」或「人才培养」。'
      setTimeout(() => say(ans), 220)
    }

    function setHelp(o) {
      helpOn = o
      if (o) {
        setMenu(false)
        if (!$('[data-flc3-help-log]').children.length) askIntro()
        setTimeout(() => $('[data-flc3-help-input]')?.focus({ preventScroll: true }), 220)
      }
      $('[data-flc3-help]').classList.toggle('is-on', o)
    }

    /* ---------------- Theme Sync ---------------- */
    function applyThemeMode(mode) {
      const next = mode === 'light' ? 'light' : 'dark'
      if (next === MODE) return
      MODE = next
      DARK = MODE === 'dark'
      T = PALETTES[MODE]
      el.classList.toggle('is-dark', DARK)
      el.classList.toggle('is-light', !DARK)
      const mb = $('[data-flc3-mode]')
      if (mb) {
        const label = DARK ? '切换到浅色' : '切换到深色'
        mb.setAttribute('aria-label', label)
        mb.title = label
      }
      PAL = builder.palFor(DARK)
      if (DATA) {
        const ob = W.B
        const oi = W.byId
        const rebuilt = builder.build(CENTRES, T, DARK, isPhone())
        DATA = rebuilt
        if (ob.length) {
          ob.forEach((b, i) => {
            b.gc = rebuilt.B[i].gc
          })
          W.B = ob
          W.byId = oi
        }
        if (W.ok && W.cb) {
          const gl = W.gl
          gl.bindBuffer(gl.ARRAY_BUFFER, W.cb)
          gl.bufferData(gl.ARRAY_BUFFER, DATA.K, gl.STATIC_DRAW)
          gl.bindBuffer(gl.ARRAY_BUFFER, null)
        }
      }
      HD.mode = ''
      if (VIEW === 'home' && HR.pk >= 0) {
        const c = CENTRES[HR.pk]
        if (c && HR.pwin) {
          HR.pwin.innerHTML = `<div class="flc3-win__bar"><i></i><i></i><i></i><span>${esc(c.mods[0].n)} · ${esc(c.name)}</span></div><div class="flc3-win__body">${renderPreviewScreen(c.mods[0].v, HR.pk + 3, T.window, data)}</div>`
        }
      }
    }

    let themeObserver = null
    if (shell) {
      themeObserver = new MutationObserver(() => {
        applyThemeMode(shell.dataset.theme === 'light' ? 'light' : 'dark')
      })
      themeObserver.observe(shell, { attributes: true, attributeFilter: ['data-theme'] })
    }

    /* ---------------- Navigation & Measurement ---------------- */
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
      $$('[data-rv]').forEach(node => {
        node.classList.remove('is-in')
        IO.observe(node)
      })
    }

    function measure() {
      fit()
      KEYS = homeKeys()
      const vh = getH()
      if (VIEW === 'home' && HR.stage) {
        if (HR.story) HR.story.style.height = 14 * vh + 'px'
        HR.stage.style.height = vh + 'px'
        G.storyTop = HR.story ? HR.story.offsetTop : 0
        const sr = HR.stage.getBoundingClientRect()
        const d = HR.gdot.getBoundingClientRect()
        G.dot = [d.left + d.width / 2 - sr.left, d.top + d.height / 2 - sr.top]
        G.dotPx = d.width || 6
        if (isWide()) {
          const r = HR.panel.getBoundingClientRect()
          G.pan = { x: r.left - sr.left, y: r.top - sr.top, w: r.width, h: r.height }
        } else {
          G.pan = null
        }
      } else if (VIEW === 'centre' && CR.cx) {
        CR.cx.style.height = vh + 'px'
      }
      hubMeasure()
    }

    function scrollToY(y) {
      scroller.scrollTo({ top: Math.max(0, y), behavior: reduced ? 'auto' : 'smooth' })
    }

    function showView(target) {
      const hv = $('[data-flc3-view="home"]')
      const cv = $('[data-flc3-view="centre"]')
      VIEW = target === 'home' ? 'home' : 'centre'
      if (VIEW === 'home') {
        hubOff()
        cv.hidden = true
        cv.innerHTML = ''
        hv.hidden = false
        CS.id = null
      } else {
        CS.id = target
        CS.b = W.byId[target]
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
        $$('.flc3-rise', HR.hero).forEach((node, i) => {
          node.classList.remove('is-in')
          node.style.transitionDelay = 0.1 + i * 0.08 + 's'
          requestAnimationFrame(() => node.classList.add('is-in'))
        })
      } else if (CR.cx) {
        CR.cx.classList.remove('is-in')
        setTimeout(() => CR.cx?.classList.add('is-in'), reduced ? 0 : 320)
      }
    }

    function go(target) {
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
      HS.hover = null
      HS.tap = null
      const old = $(`[data-flc3-view="${VIEW}"]`)
      old?.classList.add('is-out')
      if (CAM) {
        TR.from = { eye: CAM.eye.slice(), target: CAM.target.slice(), fov: CAM.fov }
        TR.k = 0
        TR.on = true
        TR.hold = true
        TR.ease = E.io
        TR.lift = VIEW === 'centre' && target !== 'home' ? 0.32 : 0.08
        tween(TR, 'k', 1, reduced ? 0.01 : 1.5, E.lin, () => {
          TR.on = false
        })
      }
      setTimeout(() => {
        if (destroyed) return
        old?.classList.remove('is-out')
        const nv = $(`[data-flc3-view="${target === 'home' ? 'home' : 'centre'}"]`)
        nv?.classList.add('is-out')
        showView(target)
        scroller.scrollTop = 0
        TR.hold = false
        requestAnimationFrame(() => {
          nv?.classList.remove('is-out')
          arrive()
        })
        setTimeout(() => {
          busy = false
        }, 420)
      }, reduced ? 0 : 360)
    }

    /* ---------------- Pointer Picking ---------------- */
    const UI_SEL = 'a,button,input,textarea,form,.flc3-hdr,.flc3-menu,.flc3-help,.flc3-win,.flc3-mods,.flc3-nx,.flc3-idx,.flc3-foot,.flc3-panel,.flc3-ch,.flc3-cx__copy,.flc3-hero>*,.flc3-legend'
    function pickAt(x, y) {
      let best = null
      let bd = 1e9
      for (const b of W.B) {
        if (!b.vis) continue
        const r = Math.max(20, b.sr * 1.15)
        const d = Math.hypot(x - b.sx, y - b.sy)
        if (d < r && d / r < bd) {
          bd = d / r
          best = b
        }
      }
      return best
    }
    function canPick() {
      const vh = getH()
      return W.ok && !TR.on && !busy && !menuOn && !(VIEW === 'home' && (HS.u > uLinks + 0.45 || scroller.scrollTop > G.storyTop + UN * vh)) && !(VIEW === 'centre' && scroller.scrollTop > vh * 0.45)
    }

    function updateHover(dt) {
      if (!TOUCH) {
        const b = HS.ptr && !HS.ui && canPick() ? pickAt(HS.ptr[0], HS.ptr[1]) : null
        HS.hover = b
      } else if (!canPick()) {
        HS.hover = HS.tap = null
      }
      if (HS.hover) HS.last = HS.hover
      HS.hA = lerp(HS.hA, HS.hover ? 1 : 0, Math.min(1, dt * 7))
      const st = VIEW === 'home' ? HR.stage : CR.cx
      if (st) st.classList.toggle('is-pick', Boolean(HS.hover))
      const b = HS.hover
      const show = Boolean(b && b.vis)
      put(tipEl, 'opacity', show ? '1' : '0')
      if (!show) return
      if (tipEl._id !== b.id) {
        tipEl._id = b.id
        const c = BY[b.id]
        tipEl.innerHTML = `<p class="flc3-mono"><i style="--c:var(--g-${c.group})"></i>${c.no} · ${GN[c.group]}</p><strong>${esc(c.name)}</strong><span>${c.mods.length} 个模块 · ${TOUCH ? '再点一次进入' : '点击进入'}</span>`
      }
      const x = clamp(b.sx, 110, getW() - 110)
      const y = Math.max(130, b.sTop - 14)
      put(tipEl, 'transform', `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-100%)`)
    }

    /* ---------------- Render Loop ---------------- */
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
      const S = VIEW === 'home' ? homeState(t) : centreState(t)
      if (TR.on && TR.from) S.cam = mixCam(TR.from, S.cam, TR.ease(TR.k), TR.lift)
      CAM = S.cam
      const hb = HS.hover || HS.last
      S.hi = hb ? hb.k : 0
      S.hiA = HS.hA
      draw(S, t)
      updateHover(dt)
      if (!TR.hold) {
        if (VIEW === 'home') homeOverlays(S)
        else if (CR.copy) {
          centreOverlays()
          if (HD.on) hubFrame(t)
        }
      }
      if (W.ok && frames < 400) {
        frames++
        if (dt > 0.026) slow++
        if (frames % 90 === 0) {
          if (slow > 45 && W.q > 0.6) {
            W.q *= 0.82
            fit()
          }
          slow = 0
        }
      }
    }

    /* ---------------- Event Listeners ---------------- */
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
    }
    const onPointerLeave = () => {
      HS.ptr = null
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
      const liveBtn = target.closest('[data-flc3-live]')
      if (liveBtn) {
        e.preventDefault()
        setMenu(false)
        setHelp(false)
        const tabId = liveBtn.dataset.flc3Live
        const cid = liveBtn.dataset.flc3Cid || CS.id || 'hub'
        flc.enterLuminaTab?.(tabId, cid)
        return
      }
      const goBtn = target.closest('[data-flc3-go]')
      if (goBtn) {
        e.preventDefault()
        go(goBtn.dataset.flc3Go)
        return
      }
      if (target.closest('[data-flc3-browse]')) {
        setMenu(false)
        scrollToY(G.storyTop + 2 * getH())
        return
      }
      if (target.closest('[data-flc3-mods-go]')) {
        if (HD.on) {
          scrollToY(HD.studyTop + HD.cj[0] * getH())
          return
        }
        const m = $('.flc3-mod')
        if (m) scrollToY(m.getBoundingClientRect().top - scroller.getBoundingClientRect().top + scroller.scrollTop - 60)
        return
      }
      if (target.closest('[data-flc3-help-open]')) {
        setHelp(true)
        return
      }
      if (target.closest('[data-flc3-help-close]')) {
        setHelp(false)
        return
      }
      if (target.closest('[data-flc3-menu-open]')) {
        setMenu(true)
        return
      }
      if (target.closest('[data-flc3-menu]')) {
        setMenu(!menuOn)
        return
      }
      if (target.closest('[data-flc3-mode]')) {
        const next = DARK ? 'light' : 'dark'
        if (shell) {
          shell.dataset.theme = next
          try { root.localStorage.setItem('major-results-page-view-theme', next) } catch { /* ignore */ }
        }
        applyThemeMode(next)
        return
      }
      if (target.closest('[data-flc3-start]')) {
        go(VIEW === 'home' ? DEFAULT_START_ID : nextOf(CS.id).id)
        return
      }
      const qBtn = target.closest('[data-flc3-q]')
      if (qBtn) {
        ask(QA[+qBtn.dataset.flc3Q][0])
        return
      }
      if (menuOn && !target.closest('.flc3-menu')) {
        setMenu(false)
        return
      }
      if (target.closest(UI_SEL)) return
      if (TOUCH) {
        const r = el.getBoundingClientRect()
        const b = canPick() ? pickAt(e.clientX - r.left, e.clientY - r.top) : null
        if (b && HS.tap === b) {
          go(b.id)
          return
        }
        HS.tap = b
        HS.hover = b
        return
      }
      if (HS.hover) go(HS.hover.id)
    }
    const onSubmit = e => {
      e.preventDefault()
      const inp = $('[data-flc3-help-input]')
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
      const m = /^lumina:centre:([^:]+):(say|line)$/.exec(key)
      if (!m) return
      const c = BY[m[1]]
      if (!c) return
      c[m[2]] = value
      if (m[2] === 'line') {
        el.querySelectorAll(`.flc3-row[data-flc3-go="${c.id}"] p, .flc3-nx button[data-flc3-go="${c.id}"] .flc3-b`).forEach(p => {
          p.textContent = value
        })
      }
    }

    el.addEventListener('pointermove', onPointerMove, { passive: true })
    el.addEventListener('pointerleave', onPointerLeave)
    scroller.addEventListener('scroll', onScroll, { passive: true })
    el.addEventListener('click', onClick)
    $('[data-flc3-help-form]').addEventListener('submit', onSubmit)
    root.addEventListener('keydown', onKeyDown)
    root.addEventListener('results-text-change', onTextChange)

    const ro = new ResizeObserver(() => measure())
    ro.observe(el)

    /* ---------------- Boot ---------------- */
    DATA = builder.build(CENTRES, T, DARK, isPhone())
    W.B = DATA.B
    W.byId = DATA.byId
    W.links = DATA.links
    W.ok = Boolean(root.WebGL2RenderingContext) && glInit()
    if (!W.ok) el.classList.add('no-gl')

    buildHome()
    showView('home')
    fit()
    KEYS = homeKeys()
    measure()

    const S0 = homeState(0)
    const c0 = S0.cam
    TR.from = { eye: [c0.eye[0] * 1.25, c0.eye[1] * 1.6 + 0.6, c0.eye[2] * 1.25 + 0.5], target: c0.target.slice(), fov: c0.fov + 8 }
    TR.k = 0
    TR.on = true
    TR.lift = 0
    TR.ease = E.o3
    tween(TR, 'k', 1, 3.0, E.lin, () => {
      TR.on = false
    })
    tween(WS, 'build', 1, 2.8, E.o2, null, 0.1)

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
        ro.disconnect()
        if (IO) IO.disconnect()
        if (themeObserver) themeObserver.disconnect()
        root.removeEventListener('keydown', onKeyDown)
        root.removeEventListener('results-text-change', onTextChange)
        el.remove()
      },
    }
  }

  root.FutureLearningCenterLumina = { mount, PALETTES }
})(globalThis)
