// Shared Canvas 8-layer panorama view for the Vue, static, and results-portal entries.
;(function register(root) {
  'use strict'

  const LAYERS = [
    { name: '产业链', short: '产业链', unit: '条' },
    { name: '产业环节', short: '环节', unit: '个' },
    { name: '岗位', short: '岗位', unit: '个' },
    { name: '培养目标', short: '目标', unit: '个' },
    { name: '毕业要求', short: '要求', unit: '项' },
    { name: '课程体系', short: '课程', unit: '门', item: '课程' },
    { name: '课程目标', short: '课程目标', unit: '个' },
    { name: '知识点', short: '知识点', unit: '个' },
  ]

  const PARTS = [
    { key: 'industry', name: '产业图谱', short: '产业', cols: [0, 1, 2], ph: '产业、岗位' },
    { key: 'major', name: '专业图谱', short: '专业', cols: [3, 4, 5], ph: '目标、要求' },
    { key: 'course', name: '课程图谱', short: '课程', cols: [5, 6, 7], ph: '课程、知识点' },
  ]

  const ZONES = [
    { name: '产业需求', a: 0, b: 2 },
    { name: '人才培养', a: 3, b: 4 },
    { name: '教学实施', a: 5, b: 7 },
  ]

  // 青 -> 蓝 -> 紫，与平台蓝紫视觉体系衔接
  const LC = ['#0f9e96', '#1592b6', '#2183d6', '#3d6bf3', '#5163f1', '#6a5ef2', '#7c5cf3', '#8d5aef']
  const HEAD = 64
  const PADX = 14
  const PADY = 14
  const LH = 16
  const CELL = 96
  // 紧凑均衡的 8 列基础宽度与间距（总 minW ≈ 1168px，使常见桌面视口 k0 接近 1.0）
  const COLW = [104, 116, 144, 130, 130, 130, 96, 168]
  const GAPS = [26, 26, 26, 26, 32, 6, 10]
  const WGT = [1.0, 1.12, 1.5, 1.22, 1.22, 1.2, 0.88, 2.35]
  const FONT = '-apple-system,BlinkMacSystemFont,"PingFang SC","Hiragino Sans GB","Noto Sans SC","Microsoft YaHei",sans-serif'

  const THS = {
    light: {
      dk: false,
      base: [255, 255, 255],
      ink0: [20, 28, 51],
      bg: '#f6f8fe',
      card: '#fff',
      ink: '#1d2540',
      ink1: '#141c33',
      ink2: '#2b3550',
      ink3: '#4a5573',
      mute: '#6c7794',
      lane: '#fff',
      laneSh: 'rgba(40,70,150,.07)',
      laneLine: '#e5ebf7',
      laneDash: '#e6eaf5',
      link: 'rgba(105,125,185,.17)',
      linkDim: 'rgba(120,138,190,.07)',
      kpDim: '#e1e5f0',
      kpA: '#c8bdf0',
      kpB: '#b9c8ec',
      head: '#fff',
      headLine: '#e6ecf7',
    },
    dark: {
      dk: true,
      base: [13, 23, 41],
      ink0: [236, 241, 255],
      bg: '#040a15',
      card: '#0d1729',
      ink: '#e8edf9',
      ink1: '#f4f7ff',
      ink2: '#c3cce2',
      ink3: '#98a3bf',
      mute: '#6c7895',
      lane: '#08101f',
      laneSh: 'rgba(0,0,0,0)',
      laneLine: 'rgba(130,155,230,.11)',
      laneDash: 'rgba(130,155,230,.1)',
      link: 'rgba(130,155,230,.15)',
      linkDim: 'rgba(130,155,230,.05)',
      kpDim: '#18213a',
      kpA: '#4f4799',
      kpB: '#33508f',
      head: '#070e1c',
      headLine: 'rgba(130,155,230,.12)',
    },
  }

  const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]))
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v))
  const lerp = (a, b, t) => a + (b - a) * t
  const ease = t => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)
  const rgbOf = hex => {
    const n = parseInt(hex.slice(1), 16)
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
  }
  const hexA = (hex, a) => `rgba(${rgbOf(hex).join(',')},${a})`
  const blend = (hex, to, t) => 'rgb(' + rgbOf(hex).map((x, i) => Math.round(x + (to[i] - x) * t)).join(',') + ')'

  function extractCodeKey(rawId) {
    const s = String(rawId || '')
    const m = s.match(/^(?:crs-|obj-|course:|course-goal:|kp:|point:)([A-Za-z0-9]+)/)
    return m ? m[1] : ''
  }

  function inferModuleLabel(node) {
    const explicit = String(node.module || '').trim()
    if (explicit) return explicit
    const firstPart = String(node.detail || '').split('·')[0].trim()
    if (firstPart && firstPart.length <= 10 && !/来源|学分|学时|编号/.test(firstPart)) {
      return firstPart
    }
    const text = `${node.detail || ''} ${node.label || ''}`
    if (/实训|实习|毕业设计|课程设计|实践/.test(text)) return '实践教学'
    if (/通识|素养|思政|体育|外语/.test(text)) return '通识与素养课'
    if (/学科基础|专业基础|基础课/.test(text)) return '学科基础课'
    if (/方向|选修|拓展/.test(text)) return '专业方向课'
    return '专业核心课'
  }

  function shortModuleLabel(label) {
    const s = String(label || '').trim()
    if (s.length <= 4) return s
    return s.replace(/与素养课$|教学$|课程$|课$/, '').slice(0, 4)
  }

  function extractBadge(node, fallbackIndex) {
    if (node.num !== undefined && node.num !== null && node.num !== '') return String(node.num)
    const lbl = String(node.label || '')
    const m1 = lbl.match(/^(?:目标|R)(\d+)\s*/)
    if (m1) return m1[1]
    const m2 = lbl.match(/^(\d+(?:\.\d+)?)\s+/)
    if (m2) return m2[1]
    return String(fallbackIndex + 1)
  }

  function cleanDisplayName(node) {
    const lbl = String(node.label || '').trim()
    if (node.layer === 3) return lbl.replace(/^目标\d+\s+/, '') || lbl
    if (node.layer === 4) return lbl.replace(/^(?:R\d+|\d+\.\d+)\s+/, '') || lbl
    return lbl
  }

  function extractKpUnit(raw) {
    if (raw.unitName) return String(raw.unitName).trim()
    const parts = String(raw.detail || '').split('·').map(s => s.trim()).filter(Boolean)
    return parts[1] || ''
  }

  function buildGraph(rawNodes, rawEdges) {
    const nodes = []
    const L = LAYERS.map(() => [])
    const G = []
    const byRawId = new Map()
    const rawItems = (rawNodes || []).filter(n => Number.isInteger(n.layer) && n.layer >= 0 && n.layer < LAYERS.length)
    const hasExplicitGroups = rawItems.some(n => n.layer === 2 && n.isGroup)

    const modNames = []
    const modIndexOf = label => {
      let idx = modNames.indexOf(label)
      if (idx < 0) {
        idx = modNames.length
        modNames.push(label)
      }
      return idx
    }

    const add = (raw, ex, list) => {
      const n = Object.assign({
        id: nodes.length,
        rawId: String(raw.id),
        codeKey: extractCodeKey(raw.id),
        layer: raw.layer,
        name: cleanDisplayName(raw),
        rawLabel: String(raw.label || ''),
        detail: String(raw.detail || ''),
        up: [],
        down: [],
        to: { x: 0, y: 0, w: 0, h: 0, a: 0 },
        cur: { x: 0, y: 0, w: 0, h: 0, a: 0 },
        from: null,
      }, ex)
      nodes.push(n)
      ;(list || L[raw.layer]).push(n)
      byRawId.set(n.rawId, n)
      return n
    }

    const link = (a, b) => {
      if (!a || !b || a === b) return
      if (!a.down.includes(b)) {
        a.down.push(b)
        b.up.push(a)
      }
    }

    for (const raw of rawItems) {
      if (raw.layer === 2 && raw.isGroup) {
        add(raw, { grp: true }, G)
      } else if (raw.layer === 3) {
        add(raw, { num: extractBadge(raw, L[3].length), code: raw.code || '' })
      } else if (raw.layer === 4) {
        add(raw, { num: extractBadge(raw, L[4].length), code: raw.code || '' })
      } else if (raw.layer === 5) {
        const modLabel = inferModuleLabel(raw)
        add(raw, {
          mod: modIndexOf(modLabel),
          modLabel,
          sem: raw.semester || '',
          kpN: 0,
          rowCobjs: [],
          rowKps: [],
        })
      } else if (raw.layer === 6) {
        add(raw, {
          explicitCourseId: raw.courseId ? String(raw.courseId) : '',
          idx: Number.isInteger(raw.objectiveIndex) ? raw.objectiveIndex : 0,
          unitName: raw.unitName ? String(raw.unitName) : '',
          desc: raw.detail || raw.label || '',
          rowKps: [],
        })
      } else if (raw.layer === 7) {
        const nm = String(raw.label || '')
        add(raw, {
          explicitObjId: raw.primaryObjectiveId ? String(raw.primaryObjectiveId) : (raw.objectiveId ? String(raw.objectiveId) : ''),
          explicitCourseId: raw.courseId ? String(raw.courseId) : '',
          unitIndex: Number.isInteger(raw.unitIndex) ? raw.unitIndex : -1,
          unit: extractKpUnit(raw),
          level: raw.level || 2,
          short: nm.includes('·') ? nm.split('·').pop() : nm,
        })
      } else {
        add(raw, raw.groupId ? { groupId: String(raw.groupId) } : {})
      }
    }

    const teachEdges56 = []
    const teachEdges67 = []
    for (const edge of rawEdges || []) {
      const a = byRawId.get(String(edge.from))
      const b = byRawId.get(String(edge.to))
      if (!a || !b || a === b) continue
      if (a.layer === 5 && b.layer === 6) {
        teachEdges56.push([a, b])
      } else if (a.layer === 6 && b.layer === 7) {
        teachEdges67.push([a, b])
      } else {
        link(a, b)
      }
    }

    // 1) 每项课程目标严格归属其所在课程（避免跨课边抢占），保留完整 6+ 项课程目标
    const courseByCode = new Map()
    L[5].forEach(c => { if (c.codeKey) courseByCode.set(c.codeKey, c) })
    const firstCourseByObj = new Map()
    teachEdges56.forEach(([c, co]) => { if (!firstCourseByObj.has(co)) firstCourseByObj.set(co, c) })

    L[6].forEach(co => {
      let owner = null
      if (co.explicitCourseId) owner = byRawId.get(co.explicitCourseId) || null
      if (!owner && co.codeKey) owner = courseByCode.get(co.codeKey) || null
      if (!owner && co.detail) owner = L[5].find(c => co.detail.startsWith(c.name)) || null
      if (!owner) owner = firstCourseByObj.get(co) || null
      if (owner) {
        co.course = owner
        co.idx = owner.rowCobjs.length
        owner.rowCobjs.push(co)
        link(owner, co)
      }
    })

    // 2) 每个知识点确定唯一主归属课程与主分组目标（用于稳定占位），并保留同课程内全部「课程目标 <-> 知识点」多对多关系
    const objByCode = new Map()
    L[6].forEach(co => { if (co.codeKey && !objByCode.has(co.codeKey)) objByCode.set(co.codeKey, co) })
    const objsByKpEdge = new Map()
    teachEdges67.forEach(([co, kp]) => {
      if (!objsByKpEdge.has(kp)) objsByKpEdge.set(kp, [])
      objsByKpEdge.get(kp).push(co)
    })

    L[7].forEach(kp => {
      let primaryObj = null
      let ownerCourse = null
      if (kp.explicitObjId) primaryObj = byRawId.get(kp.explicitObjId) || null
      if (kp.explicitCourseId) ownerCourse = byRawId.get(kp.explicitCourseId) || null
      if (!ownerCourse && primaryObj) ownerCourse = primaryObj.course || null
      if (!ownerCourse && kp.codeKey) ownerCourse = courseByCode.get(kp.codeKey) || null
      if (!primaryObj && ownerCourse && ownerCourse.rowCobjs.length) {
        const edgeObjs = (objsByKpEdge.get(kp) || []).filter(o => o.course === ownerCourse)
        primaryObj = edgeObjs[0] || ownerCourse.rowCobjs[0]
      }
      if (!primaryObj && kp.codeKey) primaryObj = objByCode.get(kp.codeKey) || null
      if (!primaryObj) primaryObj = (objsByKpEdge.get(kp) || [])[0] || null
      if (!ownerCourse && primaryObj) ownerCourse = primaryObj.course || null

      kp.course = ownerCourse
      kp.cobj = primaryObj
      if (ownerCourse) ownerCourse.rowKps.push(kp)
      if (primaryObj) {
        primaryObj.rowKps.push(kp)
        link(primaryObj, kp)
      }
      // 保留同课程内的全部多对多关联边（课程目标 <-> 知识点）
      const linkedObjs = objsByKpEdge.get(kp) || []
      linkedObjs.forEach(co => {
        if (!ownerCourse || co.course === ownerCourse) {
          link(co, kp)
        }
      })
    })

    // 课程知识点计数与视觉聚类序号（按主课程目标/单元分组，排序保证同组点阵相邻）
    L[5].forEach(course => {
      course.rowKps.sort((a, b) => {
        const ua = a.unitIndex >= 0 ? a.unitIndex : (a.cobj ? a.cobj.idx : 0)
        const ub = b.unitIndex >= 0 ? b.unitIndex : (b.cobj ? b.cobj.idx : 0)
        return ua - ub || a.id - b.id
      })
      course.kpN = course.rowKps.length
      if (course.rowCobjs.length > 1) {
        course.rowKps.forEach(kp => {
          kp.clusterIdx = kp.unitIndex >= 0 ? kp.unitIndex : (kp.cobj ? kp.cobj.idx : 0)
        })
      } else {
        const unitOrder = new Map()
        course.rowKps.forEach(kp => {
          const u = kp.unit || '_default'
          if (!unitOrder.has(u)) unitOrder.set(u, unitOrder.size)
          kp.clusterIdx = unitOrder.get(u)
        })
      }
    })

    // Wire layer 1 -> chain index
    L[1].forEach((seg, idx) => {
      const ch = seg.up.find(u => u.layer === 0)
      seg.chain = ch ? L[0].indexOf(ch) : idx
    })

    // Wire layer 2 group membership
    if (hasExplicitGroups) {
      L[2].forEach(job => {
        const g = job.up.find(u => u.grp) || (job.groupId ? byRawId.get(String(job.groupId)) : null)
        if (g && g.grp) {
          job.group = g
          link(g, job)
        }
      })
    }

    // 重心排序，减少连线交叉
    const rk = () => {
      L.forEach(arr => arr.forEach((n, i) => { n.rk = i / Math.max(1, arr.length - 1) }))
      G.forEach((g, i) => { g.rk = i / Math.max(1, G.length - 1) })
    }
    const avg = (arr, fn) => (arr.length ? arr.reduce((t, x) => t + fn(x), 0) / arr.length : 0.5)
    rk()

    for (let it = 0; it < 6; it++) {
      if (hasExplicitGroups) {
        G.forEach(g => {
          const jobs = g.down.filter(x => x.layer === 2)
          jobs.forEach(j => { j.bc = avg(j.down, x => x.rk) })
          jobs.sort((a, b) => a.bc - b.bc)
          g.down = jobs
          g.bc = avg(g.up, x => x.rk) * 0.6 + avg(jobs.flatMap(j => j.down), x => x.rk) * 0.4
        })
        G.sort((a, b) => a.bc - b.bc)
        L[2] = G.flatMap(g => g.down)
      } else {
        L[2].forEach(j => { j.bc = avg(j.up, x => x.rk) * 0.5 + avg(j.down, x => x.rk) * 0.5 })
        L[2].sort((a, b) => a.bc - b.bc)
      }
      rk()
      L[1].forEach(s => { s.bc = s.chain * 10 + avg(s.down, x => x.rk) })
      L[1].sort((a, b) => a.bc - b.bc)
      rk()
    }

    L[5].forEach((c, idx) => {
      const reqNums = c.up.filter(u => u.layer === 4).map(u => parseFloat(u.num) || 1)
      c.bc = c.mod * 100 + (reqNums.length ? avg(reqNums, x => x) : idx * 0.1)
    })
    L[5].sort((a, b) => a.bc - b.bc)
    L[6] = L[5].flatMap(c => c.rowCobjs)
    L[7] = L[5].flatMap(c => c.rowKps)
    rk()

    // 岗课对接（仅勾选产业图谱 + 课程图谱时，岗位经培养目标、毕业要求间接关联到课程）
    L[5].forEach(c => { c.bup = [] })
    L[2].forEach(j => {
      const sc = new Map()
      j.down.forEach(o => {
        o.down.forEach(r => {
          r.down.forEach(c => {
            if (c.layer === 5) sc.set(c, (sc.get(c) || 0) + 1)
          })
        })
      })
      j.bdown = [...sc]
        .sort((a, b) => b[1] - a[1] || a[0].rk - b[0].rk)
        .slice(0, 4)
        .map(x => x[0])
        .sort((a, b) => a.rk - b.rk)
      j.bdown.forEach(c => c.bup.push(j))
    })

    return { nodes, L, G, modNames, hasExplicitGroups }
  }

  function mount(host, options = {}) {
    const {
      nodes: rawNodes = [],
      edges: rawEdges = [],
      industryEnabled = true,
      basis = '',
      wheelZoom = 'always',
      title = '',
      majorName = '',
      showThemeToggle = false,
      onToggleTheme = null,
      theme: initialTheme = '',
      initialMode = 'all',
      onModeChange = null,
    } = options

    const availableParts = industryEnabled ? PARTS : PARTS.filter(p => p.key !== 'industry')
    const majorLabel = (() => {
      const clean = String(majorName || '').trim()
      if (!clean) return '本专业'
      return /专业$/.test(clean) ? clean : `${clean}专业`
    })()

    function makeMode(key) {
      if (key === 'none' || key === '') {
        return {
          key: 'none',
          parts: [],
          cols: [],
          bridge: false,
          empty: true,
          name: availableParts.length === 3 ? '三图谱关系总览' : '双图谱关系总览',
          ph: '请先开启上方图谱',
        }
      }
      const want = key === undefined || key === null || key === 'all' ? availableParts.map(p => p.key) : String(key).split(',')
      const ps = availableParts.filter(p => want.includes(p.key))
      if (!ps.length) {
        return {
          key: 'none',
          parts: [],
          cols: [],
          bridge: false,
          empty: true,
          name: availableParts.length === 3 ? '三图谱关系总览' : '双图谱关系总览',
          ph: '请先开启上方图谱',
        }
      }
      const cols = [...new Set(ps.flatMap(p => p.cols))].sort((a, b) => a - b)
      const bridge = cols.includes(2) && cols.includes(5) && !cols.includes(3)
      const name = ps.length === availableParts.length && availableParts.length === 3
        ? '全景图谱'
        : ps.length === 1
          ? ps[0].name
          : ps.map(p => p.short).join(' + ') + (bridge ? '（岗课对接）' : '')
      return {
        key: ps.map(p => p.key).join(','),
        parts: ps.map(p => p.key),
        cols,
        bridge,
        empty: false,
        name,
        ph: '搜索' + ps.map(p => p.ph).join('、'),
      }
    }

    const portalShell = host.closest?.('.results-portal-shell') || null
    const detectDark = () => {
      if (initialTheme === 'dark') return true
      if (initialTheme === 'light') return false
      if (portalShell) return portalShell.dataset?.theme !== 'light'
      return Boolean(host.closest?.('[data-theme="dark"]'))
    }

    let dark = detectDark()
    let TH = dark ? THS.dark : THS.light
    const mix = (hex, t) => blend(hex, TH.base, t)
    const tone = (hex, t) => blend(hex, TH.ink0, t)
    const lit = (hex, t = 0.3) => (TH.dk ? tone(hex, t) : hex)

    const uid = 'mpr-res-' + (++mountCount)
    const events = new AbortController()
    const listen = (el, type, fn, opts) => el.addEventListener(type, fn, { ...opts, signal: events.signal })

    const built = buildGraph(rawNodes, rawEdges)
    const macroId = 'mpr-grad-' + mountCount
    const hasIndustry = availableParts.some(p => p.key === 'industry')
    const chainN = built.L[0].length
    const segN = built.L[1].length
    const groupN = built.G.length
    const jobN = built.L[2].length
    const goalN = built.L[3].length
    const reqN = built.L[4].length
    const courseN = built.L[5].length
    const objN = built.L[6].length
    const kpN = built.L[7].length

    const arrowSvg = `<svg class="mpr-macro-arrow" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.5 8h9M9 4.2 12.8 8 9 11.8"/></svg>`
    const renderMacroCard = (key, zone, name, stats, layers, desc) => `
      <button type="button" class="mpr-macro-card" data-macro="${key}" aria-label="展开${name}">
        <div class="mpr-macro-card-top">
          <div class="mpr-macro-card-title">
            <i class="mpr-macro-dot" aria-hidden="true"></i>
            <h3 class="mpr-macro-name">${name}</h3>
            <span class="mpr-macro-zone">${zone}</span>
          </div>
          <span class="mpr-macro-open">展开${arrowSvg}</span>
        </div>
        <div class="mpr-macro-stats">
          ${stats.map(([val, lbl]) => `<div><strong>${val.toLocaleString()}</strong><span>${lbl}</span></div>`).join('')}
        </div>
        <div class="mpr-macro-chain" aria-label="${name}包含层级">
          ${layers.map((l, idx) => `${idx ? '<i aria-hidden="true">›</i>' : ''}<span>${l}</span>`).join('')}
        </div>
        <p class="mpr-macro-desc">${desc}</p>
      </button>`

    const totalNodesN = built.nodes.length
    const macroHtml = hasIndustry
      ? `
      <div class="mpr-macro" hidden aria-label="三类图谱环形关系总览">
        <div class="mpr-ring-stage">
          <svg class="mpr-ring-svg" viewBox="0 0 1000 556" preserveAspectRatio="none" aria-hidden="true">
            <defs>
              <linearGradient id="${macroId}-r1" gradientUnits="userSpaceOnUse" x1="184" y1="306" x2="334" y2="96">
                <stop offset="0%" stop-color="#0f9e96"/>
                <stop offset="100%" stop-color="#3d6bf3"/>
              </linearGradient>
              <linearGradient id="${macroId}-r2" gradientUnits="userSpaceOnUse" x1="666" y1="96" x2="816" y2="306">
                <stop offset="0%" stop-color="#3d6bf3"/>
                <stop offset="100%" stop-color="#7c5cf3"/>
              </linearGradient>
              <linearGradient id="${macroId}-r3" gradientUnits="userSpaceOnUse" x1="350" y1="450" x2="650" y2="450">
                <stop offset="0%" stop-color="#0f9e96"/>
                <stop offset="50%" stop-color="#3d6bf3"/>
                <stop offset="100%" stop-color="#7c5cf3"/>
              </linearGradient>
            </defs>
            <ellipse class="mpr-ring-halo" cx="500" cy="296" rx="284" ry="198"/>
            <circle class="mpr-ring-inner" cx="500" cy="296" r="98"/>
            <line class="mpr-ring-spoke" x1="500" y1="226" x2="500" y2="188"/>
            <line class="mpr-ring-spoke" x1="436" y1="332" x2="352" y2="372"/>
            <line class="mpr-ring-spoke" x1="564" y1="332" x2="648" y2="372"/>
            <g class="mpr-ring-arc" data-conn="industry,major">
              <path class="mpr-arc-path" d="M 184 306 C 184 198, 240 112, 334 96" stroke="url(#${macroId}-r1)"/>
              <path class="mpr-arc-head" d="M 325 91 L 335 96 L 327 104" stroke="#3d6bf3"/>
              <circle class="mpr-arc-dot" cx="184" cy="306" r="3.5" fill="#0f9e96"/>
            </g>
            <g class="mpr-ring-arc" data-conn="major,course">
              <path class="mpr-arc-path" d="M 666 96 C 760 112, 816 198, 816 306" stroke="url(#${macroId}-r2)"/>
              <path class="mpr-arc-head" d="M 809 298 L 816 307 L 823 298" stroke="#7c5cf3"/>
              <circle class="mpr-arc-dot" cx="666" cy="96" r="3.5" fill="#3d6bf3"/>
            </g>
            <g class="mpr-ring-arc" data-conn="industry,course">
              <path class="mpr-arc-path" d="M 350 450 C 422 498, 578 498, 650 450" stroke="url(#${macroId}-r3)"/>
              <path class="mpr-arc-head" d="M 641 448 L 651 450 L 647 460" stroke="#7c5cf3"/>
              <circle class="mpr-arc-dot" cx="350" cy="450" r="3.5" fill="#0f9e96"/>
            </g>
          </svg>

          <div class="mpr-ring-hub" aria-label="${esc(majorLabel)}核心枢纽">
            <span class="mpr-hub-dots" aria-hidden="true"><em></em><em></em><em></em></span>
            <strong>${esc(majorLabel)}</strong>
            <small>三图谱协同闭环</small>
            <span class="mpr-hub-count">${totalNodesN.toLocaleString()} 个节点</span>
          </div>

          ${renderMacroCard(
            'major',
            '人才培养',
            '专业图谱',
            [[goalN, '培养目标'], [reqN, '毕业要求'], [courseN, '课程体系']],
            ['培养目标', '毕业要求', '课程体系'],
            '承接外部需求，定义培养目标与毕业要求指标点，统筹专业课程体系结构。'
          )}

          ${renderMacroCard(
            'industry',
            '产业需求',
            '产业图谱',
            [[chainN, '产业链'], [segN, '产业环节'], [jobN, groupN ? `${groupN} 群 · 岗位` : '核心岗位']],
            groupN ? ['产业链', '产业环节', '岗位群·岗位'] : ['产业链', '产业环节', '岗位'],
            '锚定区域产业链与典型岗位群能力需求，为专业培养提供外部产业输入。'
          )}

          ${renderMacroCard(
            'course',
            '教学实施',
            '课程图谱',
            [[courseN, '核心课程'], [objN, '课程目标'], [kpN, '知识点']],
            ['课程体系', '课程目标', '知识点'],
            '将培养要求拆解至课程目标与细粒度知识点，形成教学实施与达成闭环。'
          )}

          <button type="button" class="mpr-ring-rel" data-rel-pos="tl" data-macro-pair="industry,major" title="同时查看产业图谱与专业图谱">
            <b>培养牵引</b>
            <span>岗位需求 → 培养目标</span>
          </button>
          <button type="button" class="mpr-ring-rel" data-rel-pos="tr" data-macro-pair="major,course" title="同时查看专业图谱与课程图谱">
            <b>指导分解</b>
            <span>毕业要求 → 课程教学</span>
          </button>
          <button type="button" class="mpr-ring-rel" data-rel-pos="bt" data-macro-pair="industry,course" title="同时查看产业图谱与课程图谱（岗课对接）">
            <b>岗课支撑</b>
            <span>岗位能力直接映射课程</span>
          </button>
        </div>
      </div>`
      : `
      <div class="mpr-macro" hidden aria-label="两类图谱关系架构总览">
        <div class="mpr-dual-stage">
          <div class="mpr-dual-head">
            <span class="mpr-hub-dots" aria-hidden="true"><em></em><em></em></span>
            <strong>${esc(majorLabel)}</strong>
            <small>双图谱协同闭环 · ${totalNodesN.toLocaleString()} 个节点</small>
          </div>
          <div class="mpr-dual-grid">
            ${renderMacroCard(
              'major',
              '人才培养',
              '专业图谱',
              [[goalN, '培养目标'], [reqN, '毕业要求'], [courseN, '课程体系']],
              ['培养目标', '毕业要求', '课程体系'],
              '定义培养目标与毕业要求指标点，统筹专业课程体系顶层结构。'
            )}
            <div class="mpr-dual-conn" data-conn="major,course">
              <svg class="mpr-dual-conn-svg" viewBox="0 0 100 18" preserveAspectRatio="none" aria-hidden="true">
                <defs>
                  <linearGradient id="${macroId}-d1" gradientUnits="userSpaceOnUse" x1="6" y1="9" x2="90" y2="9">
                    <stop offset="0%" stop-color="#3d6bf3"/>
                    <stop offset="100%" stop-color="#7c5cf3"/>
                  </linearGradient>
                </defs>
                <path class="mpr-arc-path" d="M 6 9 L 90 9" stroke="url(#${macroId}-d1)"/>
                <path class="mpr-arc-head" d="M 84 4 L 92 9 L 84 14" stroke="#7c5cf3"/>
              </svg>
              <button type="button" class="mpr-ring-rel is-inline" data-macro-pair="major,course" title="同时查看专业图谱与课程图谱">
                <b>指导分解</b>
                <span>毕业要求 → 课程教学</span>
              </button>
            </div>
            ${renderMacroCard(
              'course',
              '教学实施',
              '课程图谱',
              [[courseN, '核心课程'], [objN, '课程目标'], [kpN, '知识点']],
              ['课程体系', '课程目标', '知识点'],
              '将培养要求拆解至课程目标与细粒度知识点，形成教学实施与达成闭环。'
            )}
          </div>
        </div>
      </div>`

    const m0 = makeMode(initialMode)

    host.innerHTML = `<section class="mpr-graph" data-theme="${dark ? 'dark' : 'light'}" aria-label="专业全景图谱">
      <header class="mpr-bar">
        <div class="mpr-title">${title ? `<b>${esc(title)}</b>` : ''}<span class="mpr-sum" aria-live="polite"></span></div>
        <div class="mpr-parts" role="group" aria-label="选择要查看的图谱，可多选，全部取消时查看图谱关系总览">${availableParts.map(p => {
          const on = m0.parts.includes(p.key)
          return `<button type="button" data-m="${p.key}"${on ? ' class="on"' : ''} aria-pressed="${on}" title="${p.cols.map(i => LAYERS[i].name).join('、')}"><i class="mpr-ck"><svg viewBox="0 0 12 12"><path d="M2.6 6.3l2.2 2.2 4.6-4.8"/></svg></i>${p.name}</button>`
        }).join('')}</div>
        <div class="mpr-search">
          <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><circle cx="7" cy="7" r="4.6"/><path d="M10.5 10.5L14 14"/></svg>
          <input type="text" role="combobox" aria-label="搜索图谱节点" aria-autocomplete="list" aria-expanded="false" aria-controls="${uid}" autocomplete="off" spellcheck="false">
          <ul class="mpr-suggestions" id="${uid}" role="listbox" hidden></ul>
        </div>
        <div class="mpr-zoom" role="group" aria-label="图谱缩放">
          <button type="button" data-z="out" title="缩小" aria-label="缩小"><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M3.5 8h9"/></svg></button>
          <button type="button" data-z="fit" title="适应窗口" aria-label="适应窗口"><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M2.5 6V2.5H6M10 2.5h3.5V6M13.5 10v3.5H10M6 13.5H2.5V10"/></svg></button>
          <button type="button" data-z="in" title="放大" aria-label="放大"><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M3.5 8h9M8 3.5v9"/></svg></button>
        </div>
        ${basis ? `<details class="mpr-source"><summary title="编制依据" aria-label="编制依据"><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><circle cx="8" cy="8" r="6"/><path d="M8 7.2v3.6M8 5h.01"/></svg></summary><p>${esc(basis)}</p></details>` : ''}
        ${showThemeToggle ? `<button type="button" class="mpr-theme" title="${dark ? '切换到浅色' : '切换到深色'}（T）" aria-label="${dark ? '切换到浅色' : '切换到深色'}">
          <svg class="moon" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"><path d="M16.2 12.4A6.8 6.8 0 0 1 7.6 3.8a6.8 6.8 0 1 0 8.6 8.6z"/></svg>
          <svg class="sun" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><circle cx="10" cy="10" r="3.4"/><path d="M10 2.2v1.8M10 16v1.8M2.2 10h1.8M16 10h1.8M4.5 4.5l1.3 1.3M14.2 14.2l1.3 1.3M4.5 15.5l1.3-1.3M14.2 5.8l1.3-1.3"/></svg>
        </button>` : ''}
      </header>
      <div class="mpr-stage">
        <canvas></canvas>
        ${macroHtml}
        <div class="mpr-tip"></div>
        <div class="mpr-toast" role="status" aria-live="polite"></div>
        <div class="mpr-hint">点击任意节点，查看它的上下游关系 · 滚轮缩放 · 拖动平移</div>
        <div class="mpr-focus">
          <div class="who"><i class="mpr-ftag"></i><b class="mpr-fname"></b></div>
          <div class="flow"></div>
          <button type="button" class="mpr-back"><svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M6.5 3.5L2.5 8l4 4.5M3 8h10.5"/></svg>返回全景</button>
        </div>
        ${!rawNodes.length ? '<p class="mpr-empty">当前范围暂无图谱节点</p>' : ''}
      </div>
    </section>`

    const graph = host.firstElementChild
    const $ = s => graph.querySelector(s)
    const $$ = s => [...graph.querySelectorAll(s)]
    const stage = $('.mpr-stage')
    const cv = $('.mpr-stage canvas')
    const macroEl = $('.mpr-macro')
    const tip = $('.mpr-tip')
    const hint = $('.mpr-hint')
    const focusBar = $('.mpr-focus')
    const toastEl = $('.mpr-toast')
    const sumEl = $('.mpr-sum')
    const partsEl = $('.mpr-parts')
    const qInput = $('.mpr-search input')
    const resEl = $('.mpr-suggestions')
    const zoomBtns = $$('.mpr-zoom button')
    const themeBtn = $('.mpr-theme')

    const st = {
      ctx: cv.getContext('2d'),
      nodes: built.nodes,
      L: built.L,
      G: built.G,
      modNames: built.modNames,
      hasGroups: built.hasExplicitGroups,
      mode: m0,
      cs: new Set(m0.cols),
      k: 1,
      k0: 1,
      tx: 0,
      ty: PADY,
      sw: 0,
      sh: 0,
      dpr: 1,
      W: 1000,
      H: 500,
      Hfull: 500,
      X: [],
      mods: [],
      detail: false,
      detLH: LH,
      cellW: CELL,
      focus: null,
      fset: null,
      hover: null,
      hl: null,
      anim: false,
      t0: 0,
      dur: 560,
      cam0: null,
      camT: null,
    }

    const has = c => st.cs.has(c)
    const downOf = x => (st.mode.bridge && x.layer === 2 && !x.grp ? x.bdown : x.down)
    const upOf = x => (st.mode.bridge && x.layer === 5 ? x.bup : x.up)
    const tagName = n => (n.grp ? '岗位群' : n.layer === 2 ? '岗位' : LAYERS[n.layer].item || LAYERS[n.layer].name)
    const tagStyle = n => `background:${mix(LC[n.layer], 0.88)};color:${tone(LC[n.layer], 0.25)}`
    const teachCols = () => [5, 6, 7].filter(has)
    const em = n => (st.hl ? (st.hl.all.has(n) ? 2 : 0) : 1)
    const isSel = n => n === st.focus

    // 兼容祖先节点存在 CSS zoom（如 --workspace-scale: 0.92 / 0.9）时的指针坐标换算
    function ptrPos(e) {
      const r = stage.getBoundingClientRect()
      const cw = stage.clientWidth || r.width || 1
      const ch = stage.clientHeight || r.height || 1
      const sx = r.width > 0 ? r.width / cw : 1
      const sy = r.height > 0 ? r.height / ch : 1
      return { x: (e.clientX - r.left) / sx, y: (e.clientY - r.top) / sy }
    }

    let toastTimer = 0
    function showToast(msg) {
      toastEl.textContent = msg
      toastEl.classList.add('on')
      clearTimeout(toastTimer)
      toastTimer = setTimeout(() => toastEl.classList.remove('on'), 2200)
    }

    function lineage(n) {
      const ok = x => has(x.layer)
      const up = new Set([n])
      const dn = new Set([n])
      for (const q = [n]; q.length;) {
        const x = q.pop()
        for (const y of upOf(x)) {
          if (ok(y) && !up.has(y)) { up.add(y); q.push(y) }
        }
      }
      for (const q = [n]; q.length;) {
        const x = q.pop()
        for (const y of downOf(x)) {
          if (ok(y) && !dn.has(y)) { dn.add(y); q.push(y) }
        }
      }
      const all = new Set(up)
      dn.forEach(x => all.add(x))
      return { up, dn, all }
    }

    function geom() {
      const cw = stage.clientWidth
      const ch = stage.clientHeight
      if (cw < 50 || ch < 50) return false
      st.sw = cw
      st.sh = ch
      st.dpr = Math.min(2, root.devicePixelRatio || 1)
      cv.width = Math.round(st.sw * st.dpr)
      cv.height = Math.round(st.sh * st.dpr)
      const cols = st.mode.cols
      if (!cols.length) {
        st.X = []
        st.k0 = 1
        st.W = st.sw
        st.Hfull = Math.max(200, st.sh - HEAD - PADY * 2)
        return true
      }
      const full = cols.length === 8
      const w = {}
      const g = {}
      cols.forEach((c, i) => {
        w[c] = COLW[c]
        if (i < cols.length - 1) g[c] = GAPS[c]
      })
      if (st.mode.bridge) g[2] = 110
      const minW = PADX * 2 + cols.reduce((t, c) => t + w[c] + (g[c] || 0), 0)
      const k0 = Math.min(1, st.sw / minW)
      const W = st.sw / k0
      let spare = W - minW
      const linkG = Object.keys(g).filter(c => GAPS[c] >= 24)
      const aG = Math.min(spare * (full ? 0.26 : 0.24), linkG.length * (full ? 26 : 90))
      linkG.forEach(c => { g[c] += aG / linkG.length })
      spare -= aG
      if (full) {
        const aK = Math.min(spare * 0.48, 280)
        w[7] += aK
        spare -= aK
        const ws = [0, 1, 2, 3, 4, 5, 6].reduce((t, c) => t + WGT[c], 0)
        const aC = Math.min(spare, 260)
        for (let c = 0; c <= 6; c++) w[c] += (aC * WGT[c]) / ws
        spare -= aC
      } else {
        const ws = cols.reduce((t, c) => t + WGT[c], 0)
        let used = 0
        cols.forEach(c => {
          const a = Math.min((spare * WGT[c]) / ws, COLW[c] * (c === 7 ? 3.8 : 1.5))
          w[c] += a
          used += a
        })
        spare -= used
      }
      let x = PADX + spare / 2
      st.X = []
      cols.forEach(c => {
        st.X[c] = { x, w: w[c] }
        x += w[c] + (g[c] || 0)
      })
      st.k0 = k0
      st.W = W
      st.Hfull = Math.max(200, (st.sh - HEAD - PADY * 2) / k0)
      return true
    }

    const put = (n, x, y, w, h) => { n.to = { x, y, w, h, a: 1 } }
    const avgY = arr => arr.reduce((t, s) => t + s.to.y + s.to.h / 2, 0) / arr.length

    function layoutJobs(on, focus, wide) {
      const H = st.H
      const X = st.X[2]
      if (!st.hasGroups) {
        const list = st.L[2].filter(on)
        if (!list.length) return
        const maxSlot = focus ? 56 : wide ? 64 : 84
        const slot = Math.min(maxSlot, H / list.length)
        const y0 = (H - slot * list.length) / 2
        const ph = clamp(slot * 0.62, 18, wide ? 34 : 32)
        list.forEach((n, i) => put(n, X.x + 6, y0 + (i + 0.5) * slot - ph / 2, X.w - 12, ph))
        return
      }
      const groups = st.G.filter(on)
      const visJobsCount = groups.reduce((t, g) => t + g.down.filter(on).length, 0)
      const dense = !focus && (groups.length >= 6 || visJobsCount >= 18)
      const GH = dense ? 1.04 : 0.96
      const GAP = dense ? 0.64 : 0.46
      const per = has(3) || has(5) ? 1 : Math.max(1, Math.floor((X.w - 20) / 118))
      const cw = (X.w - 20 - (per - 1) * 6) / per
      let u = 0
      groups.forEach((g, gi) => {
        if (gi) u += GAP
        g._u = u
        u += GH
        g._jobs = g.down.filter(on)
        g._jobs.forEach((j, t) => {
          j._u = u + Math.floor(t / per)
          j._c = t % per
        })
        u += Math.ceil(g._jobs.length / per)
      })
      if (!groups.length) return
      const slot = Math.min(focus ? 46 : wide ? 48 : 1e9, H / u)
      const y0 = (H - slot * u) / 2
      const gh = Math.min(clamp(slot * (dense ? 0.88 : 0.68), dense ? 13 : 17, 24), Math.max(11.5, GH * slot - 1.5))
      const ph = Math.min(clamp(slot * (dense ? 0.84 : 0.78), dense ? 11.5 : 15, 29), Math.max(10.5, slot - 2))
      groups.forEach(g => {
        put(g, X.x + 7, y0 + g._u * slot + (GH * slot - gh) / 2, X.w - 14, gh)
        g._jobs.forEach(j => {
          put(j, X.x + 10 + j._c * (cw + 6), y0 + (j._u + 0.5) * slot - ph / 2, per > 1 ? cw : X.w - 20, ph)
        })
      })
    }

    function layoutTeach(on, focus) {
      const H = st.H
      const X = st.X
      const cs = st.L[5].filter(on)
      const h6 = has(6)
      const h7 = has(7)
      const kx = h7 ? X[7].x + 10 : 0
      const kw = h7 ? X[7].w - 14 : 0
      const mods = []
      cs.forEach(c => {
        const m = mods[mods.length - 1]
        if (!m || m.mod !== c.mod) mods.push({ mod: c.mod, label: c.modLabel, list: [c] })
        else m.list.push(c)
      })
      const mg = focus ? 14 : cs.length >= 40 ? 6 : 10

      // 聚焦少数课程（1–3 门）时，优先以紧凑多列网格展开全部课程目标与知识点名称（支持 100+ 知识点 & 多对多连线）
      let detCols = Math.max(2, Math.floor(kw / 88))
      let detLH = LH
      let cellW = detCols > 0 ? kw / detCols : CELL
      let dh = Math.max(0, mods.length - 1) * mg
      const calcDetail = (cCount, lh) => {
        let sum = Math.max(0, mods.length - 1) * mg
        cs.forEach(c => {
          const gs = h6 ? c.rowCobjs.filter(on) : []
          const ks = h7 ? c.rowKps.filter(on) : []
          const kpRows = ks.length ? Math.ceil(ks.length / cCount) : 0
          const minObjH = gs.length * 24 + 8
          const kpH = kpRows * lh + 14
          c._detH = Math.max(36, minObjH, kpH)
          sum += c._detH
        })
        return sum
      }

      if (focus && h6 && cs.length > 0 && cs.length <= 3) {
        const totalVisKps = h7 ? cs.reduce((t, c) => t + c.rowKps.filter(on).length, 0) : 0
        detCols = totalVisKps <= 1 ? 1 : totalVisKps <= 18 ? Math.min(2, Math.max(1, Math.floor(kw / 120))) : Math.max(2, Math.floor(kw / 88))
        detLH = LH
        dh = calcDetail(detCols, detLH)
        // 若单门课有 100+ 知识点，尝试更紧凑的列宽与行高，确保全部知识点名称清晰铺开不溢出
        if (dh > H && kw >= 210) {
          detCols = Math.max(3, Math.floor(kw / 72))
          detLH = 14.2
          dh = calcDetail(detCols, detLH)
        }
        cellW = kw / detCols
      } else {
        dh = H + 1
      }

      st.detail = focus && h6 && cs.length > 0 && dh <= H
      st.cellW = cellW
      st.detLH = detLH

      let rowH = 0
      let total = dh
      if (!st.detail) {
        const maxRowH = focus ? Math.min(64, Math.max(36, H * 0.16)) : h6 ? 34 : 36
        rowH = clamp((H - Math.max(0, mods.length - 1) * mg) / Math.max(1, cs.length), 3, maxRowH)
        total = rowH * cs.length + Math.max(0, mods.length - 1) * mg
      }

      const maxObjN = h6 ? Math.max(1, ...cs.map(c => c.rowCobjs.filter(on).length)) : 1
      // 总览时统一用整齐圆点阵表示；仅当单列仅 1–2 个目标且空间充足时才画胶囊
      const colChipW = h6 ? Math.min(48, (X[6].w - 12) / maxObjN - 4) : 0
      const useChips = !st.detail && h6 && maxObjN <= 2 && colChipW >= 38 && rowH >= 14

      // 高密度总览（>=30 门课）下统一知识点点阵步距，确保各课程点阵长短与知识点数量成严格视觉比例
      let denseP = 0
      if (!st.detail && !focus && h7 && cs.length >= 30) {
        let p = Math.min(3.5, Math.max(2.1, (rowH - 1.2) / 2))
        for (; p > 1.5; p -= 0.1) {
          const R = Math.max(1, Math.floor((rowH - 1.2) / p))
          let fitsAll = true
          for (const c of cs) {
            const ks = c.rowKps.filter(on)
            if (!ks.length) continue
            const byC = new Map()
            ks.forEach(kp => {
              const ck = kp.clusterIdx || 0
              byC.set(ck, (byC.get(ck) || 0) + 1)
            })
            let need = 0
            let gi = 0
            byC.forEach(cnt => {
              if (gi++) need += p * 0.65
              need += Math.ceil(cnt / R) * p
            })
            if (need > kw) { fitsAll = false; break }
          }
          if (fitsAll) break
        }
        denseP = p
      }

      let y = Math.max(0, (H - total) / 2)
      st.mods = []
      mods.forEach((m, mi) => {
        if (mi) y += mg
        const y0 = y
        m.list.forEach(c => {
          const bh = st.detail ? c._detH : rowH
          const gs = h6 ? c.rowCobjs.filter(on) : []
          const ks = h7 ? c.rowKps.filter(on) : []
          put(c, X[5].x + 24, y, X[5].w - 30, bh)
          if (st.detail) {
            // 课程目标：在课程块内纵向均匀排布为胶囊（支持 6+ 目标清晰展示、零重叠）
            const gn = gs.length
            if (gn > 0) {
              const oh = clamp((bh - 14) / gn - 6, 17, 26)
              const gap = gn > 1 ? Math.min(18, (bh - 14 - gn * oh) / (gn - 1)) : 0
              const oy0 = y + (bh - (gn * oh + Math.max(0, gn - 1) * gap)) / 2
              gs.forEach((g, j) => {
                put(g, X[6].x + 5, oy0 + j * (oh + gap), X[6].w - 10, oh)
                g.chip = true
              })
            }
            // 知识点：多列紧凑平铺，列优先/行优先整洁对齐
            if (h7 && ks.length > 0) {
              const rows = Math.ceil(ks.length / detCols)
              const ky0 = y + (bh - rows * detLH) / 2
              ks.forEach((k, t) => {
                const col = Math.floor(t / rows)
                const row = t % rows
                put(k, kx + col * cellW + 4, ky0 + row * detLH + detLH / 2, 2.3, cellW - 12)
              })
            }
          } else if (h6) {
            const n = gs.length
            if (useChips && n > 0) {
              const cw = Math.min(54, (X[6].w - 12 - Math.max(0, n - 1) * 4) / n)
              const chh = Math.min(bh - 4, 18)
              const sx = X[6].x + (X[6].w - (n * cw + (n - 1) * 4)) / 2
              gs.forEach((g, j) => {
                put(g, sx + j * (cw + 4), y + (bh - chh) / 2, cw, chh)
                g.chip = true
              })
            } else if (n > 0) {
              // 课程目标圆点：空间充裕时单排等距圆点，极窄时自动两排居中
              const availW = X[6].w - 14
              const singleSp = n > 1 ? availW / (n - 1) : 0
              if (n <= 8 && (n === 1 || singleSp >= 7.5)) {
                const sp = n > 1 ? Math.min(11.5, singleSp) : 0
                const rr = clamp(Math.min(bh * 0.22, sp ? sp * 0.32 : 3.2), 1.55, 3.2)
                gs.forEach((g, j) => put(g, X[6].x + X[6].w / 2 + (j - (n - 1) / 2) * sp, y + bh / 2, rr, 0))
              } else {
                const perRow = Math.ceil(n / 2)
                const sp = perRow > 1 ? Math.min(11, availW / (perRow - 1)) : 0
                const rowGap = Math.min(9, bh * 0.32)
                const rr = clamp(Math.min(bh * 0.14, 2.8), 1.5, 2.8)
                gs.forEach((g, j) => {
                  const rIdx = Math.floor(j / perRow)
                  const cIdx = j % perRow
                  const countInRow = rIdx === 0 ? perRow : n - perRow
                  put(g, X[6].x + X[6].w / 2 + (cIdx - (countInRow - 1) / 2) * sp, y + bh / 2 + (rIdx - 0.5) * rowGap, rr, 0)
                })
              }
            }
            if (h7 && ks.length > 0) {
              // 知识点点阵：按主课程目标/单元聚组交替着色
              const byCluster = new Map()
              ks.forEach(kp => {
                const ck = kp.clusterIdx || 0
                if (!byCluster.has(ck)) byCluster.set(ck, [])
                byCluster.get(ck).push(kp)
              })
              const groups = [...byCluster.values()]
              let p = denseP || (focus ? 6.8 : has(4) ? 5.2 : 7.0)
              const gapFactor = denseP ? 0.65 : 0.72
              const vPad = denseP ? 1.2 : 3
              let R = Math.max(1, Math.floor((bh - vPad) / p))
              if (!denseP) {
                for (; p > 1.5; p -= 0.15) {
                  R = Math.max(1, Math.floor((bh - vPad) / p))
                  const need = groups.reduce((t, a) => t + Math.ceil(a.length / R), 0) * p + Math.max(0, groups.length - 1) * p * gapFactor
                  if (need <= kw) break
                }
              }
              const top = y + (bh - R * p) / 2
              let cx = kx
              groups.forEach((a, gi) => {
                if (gi && a.length) cx += p * gapFactor
                a.forEach((k, t) => {
                  put(k, cx + Math.floor(t / R) * p + p / 2, top + (t % R) * p + p / 2, Math.max(0.85, p * 0.34), 0)
                })
                cx += Math.ceil(a.length / R) * p
              })
            }
          }
          y += bh
        })
        st.mods.push({ mod: m.mod, label: m.label, y0, y1: y })
      })
    }

    function layout() {
      const vis = st.fset
      const on = n => has(n.layer) && (!vis || vis.has(n))
      const X = st.X
      const focus = !!vis
      const wide = st.mode.cols.length < 8
      st.H = st.Hfull - (focus ? 46 / st.k0 : 0)
      const H = st.H
      st.nodes.forEach(n => { if (!on(n)) n.to = Object.assign({}, n.to, { a: 0 }) })
      st.nodes.forEach(n => { n.chip = false })

      ;[1, 3, 4].forEach(li => {
        if (!has(li)) return
        const list = st.L[li].filter(on)
        if (!list.length) return
        let u = 0
        let pg = null
        list.forEach(n => {
          if (li === 1 && pg !== null && n.chain !== pg) u += 0.35
          n._u = u
          u += 1
          pg = n.chain
        })
        const maxSlot = focus ? 74 : wide ? 88 : Math.max(66, (H * 0.84) / Math.max(1, u))
        const slot = Math.min(maxSlot, H / u)
        const y0 = (H - slot * u) / 2
        const ph = Math.min(clamp(slot * (list.length >= 16 ? 0.72 : 0.62), 14, wide ? 36 : 34), Math.max(12.5, slot - 3))
        list.forEach(n => put(n, X[li].x + 6, y0 + (n._u + 0.5) * slot - ph / 2, X[li].w - 12, ph))
      })

      if (has(2)) layoutJobs(on, focus, wide)

      if (has(0)) {
        const chains = st.L[0].filter(on)
        const ch = wide ? 56 : 52
        const n = chains.length
        if (n > 0) {
          const idealStep = Math.min(Math.max(ch + 16, (H * 0.84) / n), 148)
          const totalSpan = (n - 1) * idealStep + ch
          const startY = (H - totalSpan) / 2 + ch / 2
          chains.forEach((c, idx) => {
            const ss = c.down.filter(on)
            const segAvg = ss.length ? avgY(ss) : startY + idx * idealStep
            c._y = lerp(startY + idx * idealStep, segAvg, 0.35)
          })
          const minGap = clamp((H - n * ch) / (n + 1), 12, 86)
          for (let i = 1; i < n; i++) {
            chains[i]._y = Math.max(chains[i]._y, chains[i - 1]._y + ch + minGap)
          }
          const curMid = (chains[0]._y + chains[n - 1]._y) / 2
          let shift = H / 2 - curMid
          const minShift = ch / 2 + 8 - chains[0]._y
          const maxShift = H - ch / 2 - 8 - chains[n - 1]._y
          shift = clamp(shift, minShift, Math.max(minShift, maxShift))
          chains.forEach(c => { c._y += shift })
          chains.forEach(c => put(c, X[0].x + 6, c._y - ch / 2, X[0].w - 12, ch))
        }
      }

      if (has(5)) layoutTeach(on, focus)
    }

    /* ---------- 绘制 ---------- */
    const ellC = new Map()
    function ell(ctx, s, w) {
      const key = ctx.font + '|' + Math.round(w) + '|' + s
      let r = ellC.get(key)
      if (r !== undefined) return r
      if (w <= 4) r = ''
      else if (ctx.measureText(s).width <= w) r = s
      else {
        let lo = 0
        let hi = s.length
        while (lo < hi) {
          const mid = (lo + hi + 1) >> 1
          if (ctx.measureText(s.slice(0, mid) + '…').width <= w) lo = mid
          else hi = mid - 1
        }
        r = lo ? s.slice(0, lo) + '…' : ''
      }
      if (ellC.size > 6000) ellC.clear()
      ellC.set(key, r)
      return r
    }

    function rr(ctx, x, y, w, h, r) {
      r = Math.max(0, Math.min(r, w / 2, h / 2))
      ctx.beginPath()
      ctx.moveTo(x + r, y)
      ctx.arcTo(x + w, y, x + w, y + h, r)
      ctx.arcTo(x + w, y + h, x, y + h, r)
      ctx.arcTo(x, y + h, x, y, r)
      ctx.arcTo(x, y, x + w, y, r)
      ctx.closePath()
    }

    function wrapCanvas(ctx, s, w) {
      if (ctx.measureText(s).width <= w) return [s]
      let i = s.length
      while (i > 1 && ctx.measureText(s.slice(0, i)).width > w) i--
      const cut = ['与', '和', '及'].reduce((b, ch) => {
        const j = s.indexOf(ch)
        return j > 0 && j < i && s.length - j - 1 <= i ? j + 1 : b
      }, i)
      return [s.slice(0, cut), ell(ctx, s.slice(cut), w)]
    }

    function lanes() {
      const out = []
      const X = st.X
      ;[0, 1, 2, 3, 4].forEach(c => { if (has(c)) out.push([X[c].x, X[c].w]) })
      const t = teachCols()
      if (t.length) out.push([X[t[0]].x, X[t[t.length - 1]].x + X[t[t.length - 1]].w - X[t[0]].x])
      return out
    }

    function drawLanes() {
      const { ctx, X, H, k } = st
      const y0 = -PADY * 0.65
      const y1 = H + PADY * 0.65
      const ls = lanes()
      ctx.save()
      ctx.shadowColor = TH.laneSh
      ctx.shadowBlur = 14 * k
      ctx.shadowOffsetY = 3 * k
      ctx.fillStyle = TH.lane
      ls.forEach(([x, w]) => { rr(ctx, x - 2, y0, w + 4, y1 - y0, 11); ctx.fill() })
      ctx.restore()
      ctx.strokeStyle = TH.laneLine
      ctx.lineWidth = 1 / k
      ls.forEach(([x, w]) => { rr(ctx, x - 2, y0, w + 4, y1 - y0, 11); ctx.stroke() })
      ctx.setLineDash([3 / k, 4 / k])
      ctx.strokeStyle = TH.laneDash
      ;[6, 7].forEach(i => {
        if (!has(i) || !has(i - 1)) return
        const x = X[i].x - 4
        ctx.beginPath()
        ctx.moveTo(x, y0 + 8)
        ctx.lineTo(x, y1 - 8)
        ctx.stroke()
      })
      ctx.setLineDash([])
    }

    function ends(a, b) {
      const A = a.cur
      const B = b.cur
      const x1 = A.x + A.w
      const y1 = A.y + A.h / 2
      if (b.layer === 5) return [x1, y1, st.X[5].x + 1, st.detail ? B.y + B.h / 2 : B.y + B.h / 2]
      return [x1, y1, B.x, B.y + B.h / 2]
    }

    function curve(path, p) {
      const dx = (p[2] - p[0]) * 0.5
      path.moveTo(p[0], p[1])
      path.bezierCurveTo(p[0] + dx, p[1], p[2] - dx, p[3], p[2], p[3])
    }

    function drawLinks() {
      const { ctx, k } = st
      const hl = st.hl
      const foc = !!st.fset
      const base = new Path2D()
      const strong = []
      for (let li = 0; li <= 4; li++) {
        if (!has(li)) continue
        for (const a of st.L[li]) {
          if (a.cur.a < 0.05) continue
          for (const b of downOf(a)) {
            if (!has(b.layer) || b.cur.a < 0.05) continue
            const on = hl ? ((hl.up.has(a) && hl.up.has(b)) || (hl.dn.has(a) && hl.dn.has(b))) : foc
            if (on) strong.push([a, b])
            else curve(base, ends(a, b))
          }
        }
      }
      ctx.globalAlpha = 1
      ctx.lineWidth = 1 / k
      ctx.strokeStyle = hl ? TH.linkDim : TH.link
      ctx.stroke(base)
      const al = (hl ? 0.78 : 0.5) * (TH.dk ? 1.15 : 1)
      ctx.lineWidth = (hl ? 1.6 : 1.25) / k
      strong.forEach(([a, b]) => {
        const p = ends(a, b)
        const g = ctx.createLinearGradient(p[0], 0, p[2], 0)
        g.addColorStop(0, hexA(LC[a.layer], al))
        g.addColorStop(1, hexA(LC[b.layer], al))
        ctx.globalAlpha = Math.min(a.cur.a, b.cur.a)
        ctx.strokeStyle = g
        const path = new Path2D()
        curve(path, p)
        ctx.stroke(path)
      })
      ctx.globalAlpha = 1
    }

    // 教学区展开态的「课程目标 <-> 知识点」多对多曲线（聚焦目标/知识点时常显，聚焦课程时悬停任一目标或知识点即时连线）
    function drawTeachManyToManyLinks() {
      if (!st.detail || !has(6) || !has(7)) return
      const { ctx, k } = st
      const f = st.focus
      const hv = st.hover
      const pairs = []
      if (hv && hv.layer === 6) {
        hv.down.forEach(kp => { if (kp.layer === 7 && kp.cur.a > 0.3) pairs.push([hv, kp]) })
      } else if (hv && hv.layer === 7) {
        hv.up.forEach(co => { if (co.layer === 6 && co.cur.a > 0.3) pairs.push([co, hv]) })
      } else if (f && f.layer === 6) {
        f.down.forEach(kp => { if (kp.layer === 7 && kp.cur.a > 0.3) pairs.push([f, kp]) })
      } else if (f && f.layer === 7) {
        f.up.forEach(co => { if (co.layer === 6 && co.cur.a > 0.3) pairs.push([co, f]) })
      }
      if (!pairs.length) return
      const alpha = pairs.length > 25 ? (TH.dk ? 0.42 : 0.32) : (TH.dk ? 0.72 : 0.62)
      ctx.save()
      ctx.lineWidth = (pairs.length > 25 ? 1.05 : 1.45) / k
      pairs.forEach(([co, kp]) => {
        const p = [co.cur.x + co.cur.w, co.cur.y + co.cur.h / 2, kp.cur.x - 4, kp.cur.y]
        const g = ctx.createLinearGradient(p[0], 0, p[2], 0)
        g.addColorStop(0, hexA(LC[6], alpha))
        g.addColorStop(1, hexA(LC[7], alpha))
        ctx.globalAlpha = Math.min(co.cur.a, kp.cur.a)
        ctx.strokeStyle = g
        const path = new Path2D()
        curve(path, p)
        ctx.stroke(path)
      })
      ctx.restore()
    }

    function drawGroups() {
      const { ctx, k } = st
      const col = LC[2]
      for (const g of st.G) {
        const c = g.cur
        if (c.a < 0.02) continue
        const e = em(g)
        const sel = isSel(g)
        const js = g.down.filter(j => j.cur.a > 0.02)
        const padT = c.h < 16 ? 2 : 3
        const padB = c.h < 16 ? 3 : 5
        const bottom = js.length ? Math.max(...js.map(j => j.cur.y + j.cur.h)) + padB : c.y + c.h + 3
        ctx.globalAlpha = c.a * (e === 0 ? 0.4 : 1)
        rr(ctx, c.x - 3, c.y - padT, c.w + 6, bottom - c.y + padT, 8)
        ctx.fillStyle = mix(col, TH.dk ? 0.92 : 0.96)
        ctx.fill()
        ctx.lineWidth = (e === 2 || sel ? 1.2 : 1) / k
        ctx.strokeStyle = e === 2 || sel ? hexA(col, TH.dk ? 0.55 : 0.42) : mix(col, 0.82)
        ctx.stroke()
        rr(ctx, c.x, c.y, c.w, c.h, 5.5)
        if (sel) {
          const gr = ctx.createLinearGradient(c.x, c.y, c.x + c.w, c.y + c.h)
          gr.addColorStop(0, mix(col, 0.08))
          gr.addColorStop(1, tone(col, 0.12))
          ctx.fillStyle = gr
        } else {
          ctx.fillStyle = e === 2 ? mix(col, 0.74) : mix(col, 0.86)
        }
        ctx.fill()
        const cy = c.y + c.h / 2
        const n = g.down.length
        const fs = c.h >= 21 ? 11.2 : c.h >= 16 ? 10.4 : c.h >= 13 ? 9.6 : 8.8
        ctx.font = `600 ${fs}px ${FONT}`
        ctx.textBaseline = 'middle'
        ctx.textAlign = 'left'
        ctx.fillStyle = sel ? '#fff' : tone(col, 0.34)
        const cw = 22
        const avail = c.w - 13 - cw
        let nm = g.name
        if (ctx.measureText(nm).width > avail) nm = nm.replace(/岗位群$/, '')
        ctx.fillText(ell(ctx, nm, avail), c.x + 7, cy + 0.5)
        ctx.font = `500 ${Math.max(8, fs - 1)}px ${FONT}`
        ctx.textAlign = 'right'
        ctx.fillStyle = sel ? 'rgba(255,255,255,.88)' : tone(col, 0.16)
        ctx.fillText(`${n}岗`, c.x + c.w - 6, cy + 0.5)
      }
      ctx.globalAlpha = 1
    }

    function drawPills() {
      const { ctx, k } = st
      const wide = st.mode.cols.length < 8
      for (let li = 0; li <= 4; li++) {
        if (!has(li)) continue
        if (li === 2 && st.hasGroups) drawGroups()
        for (const n of st.L[li]) {
          const c = n.cur
          if (c.a < 0.02) continue
          const col = LC[li]
          const e = em(n)
          const sel = isSel(n)
          const solid = li === 0 || sel
          ctx.globalAlpha = c.a * (e === 0 ? 0.32 : 1)
          rr(ctx, c.x, c.y, c.w, c.h, li === 0 ? 10 : Math.min(8, c.h / 2))
          if (solid) {
            const g = ctx.createLinearGradient(c.x, c.y, c.x + c.w, c.y + c.h)
            g.addColorStop(0, mix(col, 0.1))
            g.addColorStop(1, tone(col, 0.12))
            ctx.fillStyle = g
            ctx.fill()
            if (sel) {
              ctx.lineWidth = 3 / k
              ctx.strokeStyle = hexA(col, 0.22)
              ctx.stroke()
            }
          } else {
            ctx.fillStyle = li === 2 && st.hasGroups
              ? (e === 2 ? mix(col, 0.86) : TH.card)
              : (e === 2 ? mix(col, 0.84) : mix(col, 0.935))
            ctx.fill()
            ctx.lineWidth = (e === 2 ? 1.3 : 1) / k
            ctx.strokeStyle = e === 2 ? col : mix(col, 0.74)
            ctx.stroke()
          }
          const fs = c.h >= 28 && wide ? 12.5 : c.h >= 22 ? 12 : c.h >= 17 ? 11.2 : c.h >= 14 ? 10.2 : 9.3
          const cy = c.y + c.h / 2
          ctx.textBaseline = 'middle'
          if (li === 0) {
            ctx.font = `600 ${wide ? 12.5 : 11.5}px ${FONT}`
            ctx.fillStyle = '#fff'
            ctx.textAlign = 'center'
            const lines = wrapCanvas(ctx, n.name, c.w - 14)
            lines.forEach((s, i) => ctx.fillText(s, c.x + c.w / 2, cy + (i - (lines.length - 1) / 2) * (wide ? 16 : 15)))
            continue
          }
          let tx0
          if (li >= 3) {
            const badgeStr = String(n.num || '')
            if (badgeStr.length > 2) {
              const bw = 24
              const bh = Math.min(15, c.h - 4)
              rr(ctx, c.x + 5, cy - bh / 2, bw, bh, bh / 2)
              ctx.fillStyle = sel ? '#fff' : col
              ctx.fill()
              ctx.font = `600 9px ${FONT}`
              ctx.fillStyle = sel ? col : '#fff'
              ctx.textAlign = 'center'
              ctx.fillText(badgeStr, c.x + 5 + bw / 2, cy + 0.5)
              tx0 = c.x + 33
            } else {
              const r = Math.max(4.5, Math.min(7.2, c.h / 2 - 1.6))
              const bx = c.x + r + 4.5
              ctx.beginPath()
              ctx.arc(bx, cy, r, 0, Math.PI * 2)
              ctx.fillStyle = sel ? '#fff' : col
              ctx.fill()
              const badgeFs = badgeStr.length >= 2 ? Math.min(8.5, Math.max(7.2, r * 1.18)) : (r > 6.4 ? 9.4 : 8.2)
              ctx.font = `600 ${badgeFs}px ${FONT}`
              ctx.fillStyle = sel ? col : '#fff'
              ctx.textAlign = 'center'
              ctx.fillText(badgeStr, bx, cy + 0.5)
              tx0 = bx + r + 4.5
            }
          } else {
            const dr = c.h < 15 ? 1.8 : 2.3
            const dx = c.h < 15 ? 6.5 : 8
            ctx.beginPath()
            ctx.arc(c.x + dx, cy, dr, 0, Math.PI * 2)
            ctx.fillStyle = sel ? '#fff' : col
            ctx.fill()
            tx0 = c.x + dx + dr + 4
          }
          ctx.font = `${e === 2 || sel ? 500 : 400} ${fs}px ${FONT}`
          ctx.textAlign = 'left'
          ctx.fillStyle = sel ? '#fff' : e === 2 ? TH.ink1 : TH.ink2
          ctx.fillText(ell(ctx, n.name, c.x + c.w - 5 - tx0), tx0, cy + 0.5)
        }
      }
      ctx.globalAlpha = 1
    }

    function drawTeach() {
      const { ctx, k, X } = st
      const det = st.detail
      const c5 = LC[5]
      const tc = teachCols()
      const last = tc[tc.length - 1]
      st.mods.forEach(m => {
        const h = m.y1 - m.y0
        const fullLabel = m.label || ''
        const shortLabel = shortModuleLabel(fullLabel)
        const lh = Math.min(12.5, Math.max(9.5, (h - 4) / Math.max(1, fullLabel.length)))
        const maxC = Math.floor((h - 3) / lh)
        const s = fullLabel.length <= maxC
          ? fullLabel
          : shortLabel.length <= maxC
            ? shortLabel
            : maxC >= 2
              ? shortLabel.slice(0, maxC)
              : ''
        ctx.globalAlpha = 1
        ctx.fillStyle = mix(c5, 0.55)
        rr(ctx, X[5].x + 17, m.y0 + 1, 2.5, Math.max(2, h - 2), 1.2)
        ctx.fill()
        if (s) {
          const mfs = lh < 11 ? 9.5 : 10.5
          ctx.font = `500 ${mfs}px ${FONT}`
          ctx.fillStyle = tone(c5, 0.28)
          ctx.textAlign = 'center'
          ctx.textBaseline = 'middle'
          const y0 = m.y0 + h / 2 - ((s.length - 1) * lh) / 2
          ;[...s].forEach((ch, i) => ctx.fillText(ch, X[5].x + 8.5, y0 + i * lh))
        }
      })

      const rowW = X[last].x + X[last].w - X[5].x - 26
      for (const c of st.L[5]) {
        const p = c.cur
        if (p.a < 0.02) continue
        const e = em(c)
        const sel = isSel(c)
        ctx.globalAlpha = p.a * (e === 0 ? 0.35 : 1)
        if (e === 2 || sel) {
          ctx.fillStyle = mix(c5, sel ? 0.86 : 0.925)
          rr(ctx, X[5].x + 22, p.y + 0.5, rowW, Math.max(1, p.h - 1), Math.min(6, p.h / 2))
          ctx.fill()
        }
        const fs = det ? 12 : clamp(p.h - 1.1, 7.6, has(6) ? 11.8 : 12.2)
        const cy = p.y + p.h / 2
        if (det || p.h * k >= 7.0) {
          ctx.font = `${e === 2 || sel || det ? 500 : 400} ${fs}px ${FONT}`
          ctx.fillStyle = sel ? tone(c5, 0.3) : e === 2 ? TH.ink1 : TH.ink2
          ctx.textAlign = 'left'
          ctx.textBaseline = 'middle'
          ctx.fillText(ell(ctx, c.name, p.w - 28), p.x + 2, cy + 0.25)
          if (p.h * k >= 7.4) {
            ctx.font = `${Math.max(7, fs - 1.2)}px ${FONT}`
            ctx.fillStyle = TH.mute
            ctx.textAlign = 'right'
            ctx.fillText(has(7) || !has(4) ? String(c.kpN) : `${c.up.filter(u => u.layer === 4).length} 项要求`, p.x + p.w - 2, cy + 0.25)
          }
        } else {
          ctx.fillStyle = mix(c5, e === 2 ? 0.4 : 0.76)
          rr(ctx, p.x + 2, p.y + p.h * 0.3, Math.min(p.w - 30, 10 + c.name.length * 6.5), Math.max(1.2, p.h * 0.38), 1)
          ctx.fill()
        }
      }

      // 先画多对多连线，再绘制目标与知识点节点以保持文字清晰无遮挡
      drawTeachManyToManyLinks()

      if (has(6)) {
        for (const g of st.L[6]) {
          const p = g.cur
          if (p.a < 0.02) continue
          const e = em(g)
          const sel = isSel(g)
          const col = LC[6]
          ctx.globalAlpha = p.a * (e === 0 ? 0.32 : 1)
          if (det || g.chip) {
            rr(ctx, p.x, p.y, p.w, p.h, 5)
            ctx.fillStyle = sel ? col : e === 2 ? mix(col, 0.74) : mix(col, 0.9)
            ctx.fill()
            if (e === 2 && !sel) {
              ctx.lineWidth = 1.2 / k
              ctx.strokeStyle = col
              ctx.stroke()
            }
            const fs = p.h < 16 ? 10 : 11
            ctx.font = `500 ${fs}px ${FONT}`
            ctx.fillStyle = sel ? '#fff' : tone(col, 0.32)
            ctx.textBaseline = 'middle'
            if (det && p.w >= 72) {
              ctx.textAlign = 'left'
              ctx.fillText(`目标${g.idx + 1}`, p.x + 7, p.y + p.h / 2 + 0.5)
              ctx.font = `500 ${fs - 1}px ${FONT}`
              ctx.fillStyle = sel ? 'rgba(255,255,255,.85)' : TH.mute
              ctx.textAlign = 'right'
              ctx.fillText(`${g.down.filter(x => x.layer === 7).length}点`, p.x + p.w - 6, p.y + p.h / 2 + 0.5)
            } else {
              ctx.textAlign = 'center'
              ctx.fillText(`目标${g.idx + 1}`, p.x + p.w / 2, p.y + p.h / 2 + 0.5)
            }
          } else {
            ctx.beginPath()
            ctx.arc(p.x, p.y, p.w, 0, Math.PI * 2)
            ctx.fillStyle = sel || e === 2 ? col : mix(col, 0.45)
            ctx.fill()
          }
        }
      }

      if (!has(7)) {
        ctx.globalAlpha = 1
        return
      }
      const buckets = new Map()
      const col7 = LC[7]
      for (const n of st.L[7]) {
        const p = n.cur
        if (p.a < 0.02) continue
        const e = em(n)
        const cIdx = n.clusterIdx || 0
        const col = isSel(n) || e === 2 ? col7 : e === 0 ? TH.kpDim : (cIdx % 2 ? TH.kpA : TH.kpB)
        const key = col + '|' + (p.a > 0.98 ? 1 : Math.round(p.a * 20) / 20)
        let b = buckets.get(key)
        if (!b) buckets.set(key, (b = new Path2D()))
        b.moveTo(p.x + p.w, p.y)
        b.arc(p.x, p.y, p.w, 0, Math.PI * 2)
      }
      buckets.forEach((path, key) => {
        const i = key.indexOf('|')
        ctx.globalAlpha = +key.slice(i + 1)
        ctx.fillStyle = key.slice(0, i)
        ctx.fill(path)
      })
      if (det) {
        const cw = st.cellW || CELL
        const dlh = st.detLH || LH
        const kpFs = dlh < 15 ? 10.2 : 11
        ctx.textAlign = 'left'
        ctx.textBaseline = 'middle'
        for (const n of st.L[7]) {
          const p = n.cur
          if (p.a < 0.02) continue
          const e = em(n)
          ctx.globalAlpha = p.a * (e === 0 ? 0.32 : 1)
          ctx.fillStyle = isSel(n) ? tone(col7, 0.2) : e === 2 || n.level === 1 ? TH.ink : TH.ink3
          ctx.font = (e === 2 || n.level === 1 ? '600 ' : '') + `${kpFs}px ${FONT}`
          ctx.fillText(ell(ctx, n.short, p.h), p.x + 5.5, p.y + 0.5)
        }
        const s = st.focus
        if (s && s.layer === 7 && s.cur.a > 0.5) {
          ctx.globalAlpha = 1
          ctx.strokeStyle = col7
          ctx.lineWidth = 1.4 / k
          rr(ctx, s.cur.x - 5, s.cur.y - dlh / 2 + 1, cw - 4, dlh - 2, 4)
          ctx.stroke()
        }
      }
      ctx.globalAlpha = 1
    }

    function cntText(i) {
      const vis = st.fset
      const f = a => (vis ? a.filter(n => vis.has(n)).length : a.length)
      if (i === 2 && st.hasGroups) {
        return vis ? `${f(st.L[2])}/${st.L[2].length}` : `${st.G.length}群·${st.L[2].length}岗`
      }
      return vis ? `${f(st.L[i])}/${st.L[i].length}` : String(st.L[i].length)
    }

    function drawHeader() {
      const { ctx, dpr, k, tx, X, sw } = st
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.globalAlpha = 1
      ctx.fillStyle = TH.head
      ctx.fillRect(0, 0, sw, HEAD)
      ctx.fillStyle = TH.headLine
      ctx.fillRect(0, HEAD - 1, sw, 1)

      ZONES.forEach(z => {
        const cs = st.mode.cols.filter(c => c >= z.a && c <= z.b)
        if (!cs.length) return
        const a = cs[0]
        const b = cs[cs.length - 1]
        const x0 = X[a].x * k + tx
        const x1 = (X[b].x + X[b].w) * k + tx
        const col = LC[Math.round((z.a + z.b) / 2)]
        ctx.font = `600 11.5px ${FONT}`
        ctx.fillStyle = lit(col, 0.25)
        ctx.textAlign = 'left'
        ctx.textBaseline = 'middle'
        ctx.fillText(z.name, x0 + 2, 15)
        const tw = ctx.measureText(z.name).width
        const g = ctx.createLinearGradient(x0, 0, x1, 0)
        g.addColorStop(0, hexA(LC[a], 0.45))
        g.addColorStop(1, hexA(LC[b], 0.45))
        ctx.fillStyle = g
        ctx.fillRect(x0 + tw + 10, 15, Math.max(0, x1 - x0 - tw - 12), 1.2)
      })

      if (st.mode.bridge) {
        const a = (X[2].x + X[2].w) * k + tx
        const b = X[5].x * k + tx
        const cx = (a + b) / 2
        if (b - a >= 76) {
          ctx.font = `500 10.5px ${FONT}`
          ctx.fillStyle = TH.mute
          ctx.textAlign = 'center'
          ctx.textBaseline = 'middle'
          ctx.fillText('经培养目标、', cx, 34)
          ctx.fillText('毕业要求关联', cx, 48)
        }
      }

      const vis = st.fset
      st.mode.cols.forEach(i => {
        const l = LAYERS[i]
        const x = X[i].x * k + tx
        const w = X[i].w * k
        const col = LC[i]
        if (x + w < 0 || x > sw) return
        rr(ctx, x, 27, w, 27, 8)
        ctx.fillStyle = mix(col, 0.9)
        ctx.fill()
        const compact = w < 104
        const bx = compact ? 10 : 12
        const tx_ = compact ? 20 : 24
        ctx.beginPath()
        ctx.arc(x + bx, 40.5, compact ? 6.5 : 7.5, 0, Math.PI * 2)
        ctx.fillStyle = col
        ctx.fill()
        ctx.font = `600 ${compact ? 9 : 10}px ${FONT}`
        ctx.fillStyle = '#fff'
        ctx.textAlign = 'center'
        ctx.textBaseline = 'middle'
        ctx.fillText(String(i + 1), x + bx, 41)
        let cnt = cntText(i)
        ctx.font = `500 ${compact ? 10.5 : 11}px ${FONT}`
        if (i === 2 && st.hasGroups && !vis && ctx.measureText(cnt).width > w * 0.48) {
          cnt = `${st.L[2].length}岗`
        }
        const cw = ctx.measureText(cnt).width
        const showCnt = tx_ + 36 + cw + 8 <= w
        const nameMaxW = showCnt ? w - tx_ - cw - 10 : w - tx_ - 6
        ctx.font = `600 ${compact ? 11 : 12}px ${FONT}`
        ctx.textAlign = 'left'
        ctx.fillStyle = tone(col, 0.3)
        ctx.fillText(ell(ctx, l.name, nameMaxW), x + tx_, 41)
        if (showCnt) {
          ctx.font = `500 ${compact ? 10.5 : 11}px ${FONT}`
          ctx.fillStyle = vis ? tone(col, 0.2) : TH.mute
          ctx.textAlign = 'right'
          ctx.fillText(cnt, x + w - 6, 41)
        }
      })
    }

    function draw() {
      if (!st.ctx || st.sw < 50) return
      const { ctx, dpr, sw, sh, k, tx, ty } = st
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.fillStyle = TH.bg
      ctx.fillRect(0, 0, sw, sh)
      if (!st.nodes.length || st.mode.empty) return
      ctx.save()
      ctx.beginPath()
      ctx.rect(0, HEAD, sw, sh - HEAD)
      ctx.clip()
      ctx.setTransform(dpr * k, 0, 0, dpr * k, dpr * tx, dpr * (HEAD + ty))
      drawLanes()
      drawLinks()
      drawPills()
      if (has(5)) drawTeach()
      ctx.restore()
      ctx.globalAlpha = 1
      drawHeader()
    }

    let raf = 0
    const req = () => {
      if (st.anim || raf) return
      raf = requestAnimationFrame(() => {
        raf = 0
        draw()
      })
    }

    function snap() {
      st.nodes.forEach(n => {
        n.cur = Object.assign({}, n.to)
        n.from = null
      })
    }

    const reducedMotion = () => Boolean(root.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches)

    function animate(cam, dur = 560) {
      if (reducedMotion()) {
        snap()
        if (cam) Object.assign(st, cam)
        draw()
        return
      }
      st.nodes.forEach(n => {
        n.from = Object.assign({}, n.cur)
        if (n.from.a < 0.02 && n.to.a > 0) n.from = Object.assign({}, n.to, { a: 0 })
        else if (n.to.a === 0) n.to = Object.assign({}, n.cur, { a: 0 })
      })
      st.cam0 = { k: st.k, tx: st.tx, ty: st.ty }
      st.camT = cam || null
      st.t0 = performance.now()
      st.dur = dur
      if (!st.anim) {
        st.anim = true
        requestAnimationFrame(step)
      }
    }

    function step(now) {
      if (events.signal.aborted) return
      const t = clamp((now - st.t0) / st.dur, 0, 1)
      const e = ease(t)
      for (const n of st.nodes) {
        const f = n.from
        if (!f) continue
        const to = n.to
        const c = n.cur
        c.x = lerp(f.x, to.x, e)
        c.y = lerp(f.y, to.y, e)
        c.w = lerp(f.w, to.w, e)
        c.h = lerp(f.h, to.h, e)
        c.a = lerp(f.a, to.a, e)
      }
      if (st.camT) {
        st.k = lerp(st.cam0.k, st.camT.k, e)
        st.tx = lerp(st.cam0.tx, st.camT.tx, e)
        st.ty = lerp(st.cam0.ty, st.camT.ty, e)
      }
      draw()
      if (t < 1) requestAnimationFrame(step)
      else {
        st.anim = false
        st.nodes.forEach(n => { n.from = null })
        st.camT = null
      }
    }

    const fitCam = () => ({ k: st.k0, tx: 0, ty: PADY })

    /* ---------- 命中测试与提示 ---------- */
    function hit(mx, my) {
      if (my < HEAD || !st.nodes.length) return null
      const wx = (mx - st.tx) / st.k
      const wy = (my - HEAD - st.ty) / st.k
      const X = st.X
      const tol = 3 / st.k
      const inR = t => t.a > 0.5 && wy >= t.y - tol && wy <= t.y + t.h + tol && wx >= t.x - tol && wx <= t.x + t.w + tol
      for (let li = 0; li <= 4; li++) {
        if (!has(li)) continue
        const c = X[li]
        if (wx < c.x - tol || wx > c.x + c.w + tol) continue
        if (li === 2 && st.hasGroups) {
          const g = st.G.find(n => inR(n.cur))
          if (g) return g
        }
        return st.L[li].find(n => inR(n.cur)) || null
      }
      if (!has(5)) return null
      const last = teachCols().pop()
      if (wx < X[5].x || wx > X[last].x + X[last].w) return null
      const course = st.L[5].find(c => c.cur.a > 0.5 && wy >= c.cur.y && wy < c.cur.y + c.cur.h)
      if (!course || !has(6) || wx < X[6].x - 4) return course || null
      const near = (list, d0) => {
        let best = null
        let bd = d0
        list.forEach(n => {
          const p = n.cur
          if (p.a < 0.5) return
          const d = Math.hypot(wx - p.x, wy - p.y)
          if (d < bd) { bd = d; best = n }
        })
        return best
      }
      if (!has(7) || wx < X[7].x - 4) {
        const gs = course.rowCobjs
        if (st.detail || gs.some(g => g.chip)) {
          return gs.find(g => g.cur.a > 0.5 && wy >= g.cur.y - 2 && wy <= g.cur.y + g.cur.h + 2 && wx >= g.cur.x - 2 && wx <= g.cur.x + g.cur.w + 2) || course
        }
        return near(gs, Math.max(8 / st.k, 7)) || course
      }
      const ks = course.rowKps
      if (st.detail) {
        const dlh = st.detLH || LH
        return ks.find(n => n.cur.a > 0.5 && wx >= n.cur.x - 5 && wx <= n.cur.x + n.cur.h + 6 && Math.abs(wy - n.cur.y) <= dlh / 2) || course
      }
      return near(ks, Math.max(6 / st.k, ks[0] ? ks[0].cur.w * 2.2 : 4)) || course
    }

    function tipHtml(n) {
      const c = (a, i) => `${a.length} ${LAYERS[i].unit}${LAYERS[i].item || LAYERS[i].name}`
      const nm = n.layer === 3
        ? `${n.code ? n.code + ' ' : ''}${n.name}`
        : n.layer === 4
          ? `${n.code || n.num} ${n.name}`
          : n.layer === 6 && n.course
            ? `${n.course.name} · 课程目标${n.idx + 1}`
            : n.name
      let s
      if (n.grp) {
        s = `包含 ${n.down.length} 个岗位：${n.down.map(j => j.name).join('、')}${n.up.length ? ` · 来自 ${c(n.up, 1)}` : ''}`
      } else {
        switch (n.layer) {
          case 0:
            s = `包含 ${c(n.down, 1)}`
            break
          case 1:
            s = `${n.up[0] ? `属于「${n.up[0].name}」· ` : ''}对应 ${n.down.length} 个${st.hasGroups ? '岗位群' : '岗位'}`
            break
          case 2:
            s = (n.group ? `属于「${n.group.name}」` : '') +
              (has(3) ? `${n.group ? ' · ' : ''}对应 ${c(n.down.filter(x => x.layer === 3), 3)}` : st.mode.bridge ? `${n.group ? ' · ' : ''}主要由 ${n.bdown.length} 门课程支撑` : (n.detail || ''))
            break
          case 3:
            s = (has(2) ? `服务 ${n.up.filter(x => x.layer === 2).length} 个岗位 · ` : '') + `对应 ${c(n.down.filter(x => x.layer === 4), 4)}`
            break
          case 4:
            s = `支撑 ${c(n.up.filter(x => x.layer === 3), 3)} · 由 ${c(n.down.filter(x => x.layer === 5), 5)}支撑`
            break
          case 5:
            s = `${n.modLabel}${n.sem ? ` · ${n.sem}` : ''}` +
              (has(4) ? ` · 支撑 ${c(n.up.filter(x => x.layer === 4), 4)}` : st.mode.bridge ? ` · 支撑 ${n.bup.length} 个岗位` : '') +
              ` · ${n.rowCobjs.length} 项课程目标 · ${n.kpN} 个知识点`
            break
          case 6: {
            const linkedKpCount = n.down.filter(x => x.layer === 7).length
            const sharedCount = Math.max(0, linkedKpCount - n.rowKps.length)
            s = `${esc(n.desc || n.rawLabel)}<br>关联 ${linkedKpCount} 个知识点${sharedCount > 0 ? `（含 ${sharedCount} 个跨单元协同知识点）` : ''}`
            break
          }
          default: {
            const objs = n.up.filter(x => x.layer === 6).sort((a, b) => a.idx - b.idx)
            const objText = objs.length ? `支撑 ${objs.length} 项课程目标（${objs.map(o => `目标${o.idx + 1}`).join('、')}）` : ''
            s = [n.course ? n.course.name : '', n.unit || '', objText].filter(Boolean).join(' · ')
          }
        }
      }
      return `<i class="tg" style="${tagStyle(n)}">${tagName(n)}</i><b>${esc(nm)}</b><span>${n.layer === 6 ? s : esc(s)}</span>`
    }

    function setHover(n, mx, my) {
      if (n !== st.hover) {
        st.hover = n
        st.hl = n ? lineage(n) : null
        stage.classList.toggle('hot', !!n)
        if (n) tip.innerHTML = tipHtml(n)
        req()
      }
      tip.classList.toggle('on', !!n)
      if (n) {
        const tw = tip.offsetWidth
        const th = tip.offsetHeight
        let x = mx + 16
        let y = my + 16
        if (x + tw > st.sw - 8) x = mx - tw - 12
        if (y + th > st.sh - 8) y = my - th - 12
        tip.style.transform = `translate(${Math.max(8, x)}px,${Math.max(8, y)}px)`
      }
    }

    function renderFocus() {
      const n = st.focus
      focusBar.classList.toggle('on', !!n)
      if (n) hint.classList.add('off')
      if (!n) return
      const ftag = $('.mpr-ftag')
      const fname = $('.mpr-fname')
      const flow = $('.mpr-focus .flow')
      ftag.textContent = tagName(n)
      ftag.style.cssText = tagStyle(n)
      fname.textContent = n.layer === 6 && n.course ? `${n.course.name} · 目标${n.idx + 1}` : n.name
      const cnt = a => a.filter(x => st.fset.has(x)).length
      const lbl = i => {
        if (i === 2 && st.hasGroups) {
          const g = cnt(st.G)
          const j = cnt(st.L[2])
          return (g ? `岗位群 <b>${g}</b>` : '') + (g && j ? ' · ' : '') + (j ? `岗位 <b>${j}</b>` : '')
        }
        const v = cnt(st.L[i])
        return v ? `${LAYERS[i].short} <b>${v}</b>` : ''
      }
      const part = (a, b) => {
        const out = []
        for (let i = a; i <= b; i++) {
          if (has(i)) {
            const s = lbl(i)
            if (s) out.push(s)
          }
        }
        return out.join(' · ')
      }
      const up = n.layer === 2 && !n.grp && st.hasGroups
        ? part(0, 1) + (cnt(st.G) ? ` · 岗位群 <b>${cnt(st.G)}</b>` : '')
        : part(0, n.layer - 1)
      const dn = n.grp
        ? (cnt(st.L[2]) ? `岗位 <b>${cnt(st.L[2])}</b>` : '') + (part(3, 7) ? ' · ' + part(3, 7) : '')
        : part(n.layer + 1, 7)
      const upS = up.replace(/^ · /, '')
      const dnS = dn.replace(/^ · /, '')
      flow.innerHTML = (upS ? `<u>上游</u><span>${upS}</span>` : '') + (upS && dnS ? '<span class="dv"></span>' : '') + (dnS ? `<u>下游</u><span>${dnS}</span>` : '') || '<u>暂无关联的上下游</u>'
    }

    function focus(n) {
      if (!n) {
        st.focus = null
        st.fset = null
      } else {
        st.focus = n
        st.fset = lineage(n).all
      }
      st.hover = null
      st.hl = null
      tip.classList.remove('on')
      layout()
      animate(fitCam())
      renderFocus()
    }

    function summary() {
      if (st.mode.empty) {
        sumEl.textContent = `${st.mode.name} · ${st.nodes.length.toLocaleString()} 个节点 · 选择图谱展开`
        return
      }
      const vis = st.nodes.filter(n => has(n.layer))
      const set = new Set(vis)
      const edges = vis.reduce((t, n) => t + downOf(n).filter(x => set.has(x)).length, 0)
      sumEl.textContent = `${st.mode.name} · ${vis.length.toLocaleString()} 个节点 · ${edges.toLocaleString()} 条关系`
    }

    function setMode(key, anim = true) {
      const m = makeMode(key)
      if (st.mode.key === m.key && anim) return
      const wasEmpty = st.mode.empty
      st.mode = m
      st.cs = new Set(m.cols)
      st.focus = null
      st.fset = null
      st.hover = null
      st.hl = null
      tip.classList.remove('on')
      $$('.mpr-parts button').forEach(b => {
        const on = m.parts.includes(b.dataset.m)
        b.classList.toggle('on', on)
        b.setAttribute('aria-pressed', String(on))
      })
      graph.classList.toggle('is-macro', Boolean(m.empty))
      stage.classList.toggle('is-macro', Boolean(m.empty))
      if (macroEl) macroEl.hidden = !m.empty
      qInput.disabled = Boolean(m.empty)
      zoomBtns.forEach(b => { b.disabled = Boolean(m.empty) })
      qInput.placeholder = m.ph
      qInput.value = ''
      resEl.hidden = true
      summary()
      renderFocus()
      if (anim && typeof onModeChange === 'function') onModeChange(m.key, m)
      if (m.empty) {
        st.anim = false
        draw()
        return
      }
      if (!geom()) return
      layout()
      if (anim && !wasEmpty) animate(fitCam(), 600)
      else {
        snap()
        Object.assign(st, fitCam())
        draw()
      }
    }

    function clampPan() {
      const w = st.W * st.k
      const h = (st.H + PADY * 2) * st.k
      const vw = st.sw
      const vh = st.sh - HEAD
      st.tx = clamp(st.tx, Math.min(0, vw - w) - vw * 0.4, Math.max(0, vw - w) + vw * 0.4)
      st.ty = clamp(st.ty, Math.min(PADY, vh - h) - vh * 0.4, Math.max(PADY, vh - h) + vh * 0.4)
    }

    function zoomAt(mx, my, f) {
      const k2 = clamp(st.k * f, st.k0 * 0.6, 4)
      const F = k2 / st.k
      const y = my - HEAD
      st.tx = mx - (mx - st.tx) * F
      st.ty = y - (y - st.ty) * F
      st.k = k2
      clampPan()
      req()
    }

    function retheme(isDark) {
      dark = Boolean(isDark)
      TH = dark ? THS.dark : THS.light
      graph.dataset.theme = dark ? 'dark' : 'light'
      if (themeBtn) {
        const label = dark ? '切换到浅色' : '切换到深色'
        themeBtn.title = `${label}（T）`
        themeBtn.setAttribute('aria-label', label)
      }
      ellC.clear()
      draw()
      renderFocus()
    }

    /* ---------- 事件绑定 ---------- */
    listen(partsEl, 'click', e => {
      const b = e.target.closest('button[data-m]')
      if (!b) return
      const k = b.dataset.m
      const cur = new Set(st.mode.parts)
      if (cur.has(k)) {
        cur.delete(k)
      } else {
        cur.add(k)
      }
      const next = availableParts.filter(p => cur.has(p.key)).map(p => p.key).join(',')
      setMode(next || 'none')
    })

    if (macroEl) {
      listen(macroEl, 'click', e => {
        const pairBtn = e.target.closest('[data-macro-pair]')
        if (pairBtn) {
          setMode(pairBtn.dataset.macroPair)
          return
        }
        const cardBtn = e.target.closest('[data-macro]')
        if (cardBtn) {
          setMode(cardBtn.dataset.macro)
        }
      })
      listen(macroEl, 'pointerover', e => {
        const card = e.target.closest('[data-macro]')
        const pair = e.target.closest('[data-macro-pair]')
        if (card) macroEl.dataset.hoverTarget = card.dataset.macro
        else if (pair) macroEl.dataset.hoverTarget = pair.dataset.macroPair
      })
      listen(macroEl, 'pointerout', e => {
        const from = e.target.closest('[data-macro], [data-macro-pair]')
        if (!from) return
        if (e.relatedTarget && from.contains(e.relatedTarget)) return
        if (!e.relatedTarget || !macroEl.contains(e.relatedTarget) || !e.relatedTarget.closest?.('[data-macro], [data-macro-pair]')) {
          delete macroEl.dataset.hoverTarget
        }
      })
    }

    let drag = null
    listen(stage, 'pointerdown', e => {
      if (st.mode.empty || e.target.closest?.('.mpr-macro')) return
      hint.classList.add('off')
      if (e.button !== 0) return
      const p = ptrPos(e)
      drag = { x: p.x, y: p.y, tx: st.tx, ty: st.ty, moved: false }
      stage.setPointerCapture(e.pointerId)
    })

    listen(stage, 'pointermove', e => {
      if (st.mode.empty) return
      const p = ptrPos(e)
      if (drag) {
        if (!drag.moved && Math.hypot(p.x - drag.x, p.y - drag.y) > 4) {
          drag.moved = true
          stage.classList.add('drag')
          setHover(null)
        }
        if (drag.moved) {
          st.tx = drag.tx + p.x - drag.x
          st.ty = drag.ty + p.y - drag.y
          clampPan()
          req()
        }
        return
      }
      if (!st.anim) setHover(hit(p.x, p.y), p.x, p.y)
    })

    const endDrag = () => {
      const d = drag
      drag = null
      stage.classList.remove('drag')
      if (!d || d.moved || st.mode.empty) return
      const n = hit(d.x, d.y)
      if (n) {
        if (n !== st.focus) focus(n)
      } else if (st.focus) {
        focus(null)
      }
    }
    listen(stage, 'pointerup', endDrag)
    listen(stage, 'pointercancel', () => { drag = null; stage.classList.remove('drag') })
    listen(stage, 'pointerleave', () => { if (!drag) setHover(null) })

    listen(stage, 'wheel', e => {
      if (st.mode.empty) return
      if (wheelZoom === 'pinch' && !e.ctrlKey) return
      e.preventDefault()
      const p = ptrPos(e)
      zoomAt(p.x, p.y, Math.exp(-e.deltaY * (e.ctrlKey ? 0.01 : 0.0016)))
    }, { passive: false })

    listen($('.mpr-zoom'), 'click', e => {
      if (st.mode.empty) return
      const b = e.target.closest('button[data-z]')
      if (!b) return
      const act = b.dataset.z
      if (act === 'in') zoomAt(st.sw / 2, HEAD + (st.sh - HEAD) / 2, 1.3)
      else if (act === 'out') zoomAt(st.sw / 2, HEAD + (st.sh - HEAD) / 2, 1 / 1.3)
      else animate(fitCam(), 420)
    })

    listen($('.mpr-back'), 'click', () => focus(null))

    if (themeBtn && onToggleTheme) {
      listen(themeBtn, 'click', () => onToggleTheme(themeBtn))
    }

    listen(root, 'keydown', e => {
      if (!graph.isConnected || graph.offsetParent === null) return
      const tag = document.activeElement?.tagName
      const inField = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || document.activeElement?.isContentEditable
      if (e.key === 'Escape' && document.activeElement !== qInput && st.focus) {
        focus(null)
      } else if ((e.key === 't' || e.key === 'T') && !inField && !e.metaKey && !e.ctrlKey && !e.altKey && themeBtn && onToggleTheme) {
        onToggleTheme(themeBtn)
      }
    })

    const sourceEl = $('.mpr-source')
    if (sourceEl) {
      listen(document, 'click', e => {
        if (sourceEl.open && !sourceEl.contains(e.target)) sourceEl.open = false
      })
    }

    // 搜索联想
    let hits = []
    let cur = 0
    const closeSearch = () => {
      resEl.hidden = true
      qInput.setAttribute('aria-expanded', 'false')
    }
    const showSearch = () => {
      const s = qInput.value.trim().toLowerCase()
      if (!s) { closeSearch(); return }
      hits = st.nodes
        .filter(n => has(n.layer) && (
          n.name.toLowerCase().includes(s) ||
          n.rawLabel.toLowerCase().includes(s) ||
          (n.layer === 6 && n.desc && n.desc.toLowerCase().includes(s))
        ))
        .sort((a, b) =>
          (b.name.toLowerCase().startsWith(s) - a.name.toLowerCase().startsWith(s)) ||
          a.layer - b.layer ||
          ((b.grp ? 1 : 0) - (a.grp ? 1 : 0)) ||
          a.name.length - b.name.length
        )
        .slice(0, 40)
      cur = 0
      const mk = n => {
        const displayName = n.layer === 6 && n.unitName ? `${n.name}·${n.unitName}` : n.name
        const idx = displayName.toLowerCase().indexOf(s)
        const nm = idx >= 0
          ? esc(displayName.slice(0, idx)) + '<mark>' + esc(displayName.slice(idx, idx + s.length)) + '</mark>' + esc(displayName.slice(idx + s.length))
          : esc(displayName)
        const sub = n.layer === 7 || n.layer === 6
          ? (n.course ? n.course.name : '')
          : n.layer === 1
            ? (n.up[0] ? n.up[0].name : '')
            : n.layer === 3
              ? n.code
              : n.layer === 2 && !n.grp && n.group
                ? n.group.name
                : ''
        return `<i style="${tagStyle(n)}">${tagName(n)}</i><span>${nm}</span>${sub ? `<em>${esc(sub)}</em>` : ''}`
      }
      resEl.innerHTML = hits.length
        ? hits.map((n, i) => `<li role="option" data-i="${i}" class="${i ? '' : 'on'}">${mk(n)}</li>`).join('')
        : '<li class="mpr-none" role="presentation">当前视图里没有找到匹配的节点</li>'
      resEl.hidden = false
      qInput.setAttribute('aria-expanded', 'true')
    }
    const chooseSearch = i => {
      const n = hits[i]
      if (!n) return
      closeSearch()
      qInput.blur()
      focus(n)
    }
    listen(qInput, 'input', showSearch)
    listen(qInput, 'focus', showSearch)
    listen(qInput, 'keydown', e => {
      if (e.key === 'Escape') {
        qInput.value = ''
        closeSearch()
        qInput.blur()
        return
      }
      if (resEl.hidden || !hits.length) return
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault()
        cur = (cur + (e.key === 'ArrowDown' ? 1 : hits.length - 1)) % hits.length
        $$('li', resEl).forEach((li, i) => li.classList.toggle('on', i === cur))
        $$('li', resEl)[cur]?.scrollIntoView({ block: 'nearest' })
      } else if (e.key === 'Enter') {
        e.preventDefault()
        chooseSearch(cur)
      }
    })
    listen(resEl, 'mousedown', e => {
      const li = e.target.closest('li[data-i]')
      if (li) {
        e.preventDefault()
        chooseSearch(+li.dataset.i)
      }
    })
    listen(qInput, 'blur', () => setTimeout(closeSearch, 120))

    function resize() {
      if (!geom()) return
      layout()
      snap()
      Object.assign(st, fitCam())
      st.anim = false
      draw()
    }

    const observer = new ResizeObserver(() => resize())
    observer.observe(stage)

    let themeObserver = null
    if (!initialTheme && !onToggleTheme && portalShell && typeof root.MutationObserver === 'function') {
      themeObserver = new root.MutationObserver(() => {
        const nextDark = portalShell.dataset?.theme !== 'light'
        if (nextDark !== dark) retheme(nextDark)
      })
      themeObserver.observe(portalShell, { attributes: true, attributeFilter: ['data-theme'] })
    }

    const hintTimer = setTimeout(() => hint.classList.add('off'), 9000)
    setMode(m0.key, false)
    resize()

    return {
      retheme,
      resize,
      setMode,
      focusName(name) {
        const n = st.nodes.find(x => (x.name === name || x.rawLabel === name) && has(x.layer))
        if (n) focus(n)
        return !!n
      },
      unfocus() { focus(null) },
      destroy() {
        clearTimeout(hintTimer)
        clearTimeout(toastTimer)
        if (raf) cancelAnimationFrame(raf)
        events.abort()
        observer.disconnect()
        themeObserver?.disconnect()
        themeObserver = null
        graph.remove()
      },
    }
  }

  let mountCount = 0
  root.MajorPanoramaRelations = { mount, buildGraph }
})(globalThis)
