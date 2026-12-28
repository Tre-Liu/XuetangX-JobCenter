// Fishbone layout & theme helpers for Problem Graph (问题图谱), matching 3图谱-8.html.
;(function (root) {
  const PALETTE = ['#3d6bf3', '#6a5cf2', '#0f979c', '#2584d6', '#9150e0', '#1592c4', '#5a62ee', '#0e86a6']

  const THS = {
    light: {
      dk: false,
      base: [255, 255, 255],
      ink0: [20, 28, 51],
      bg: '#f6f8fe',
      card: '#ffffff',
      cardRGB: '255,255,255',
      ink: '#1d2540',
      ink1: '#141c33',
      ink2: '#2b3550',
      ink3: '#4a5573',
      sub: '#5b6785',
      mute: '#8a94ae',
      line: '#e3e8f4',
      dash: '#c3cce0',
      faint: '#b9c3da',
      soft: '#f1f4fb',
      softInk: '#7a86a3',
      shC: '#2a3a8a',
      shK: 1,
      spine: ['#a9b8ea', '#6c69ef'],
    },
    dark: {
      dk: true,
      base: [13, 23, 41],
      ink0: [236, 241, 255],
      bg: '#040a15',
      card: '#0d1729',
      cardRGB: '13,23,41',
      ink: '#e8edf9',
      ink1: '#f4f7ff',
      ink2: '#c3cce2',
      ink3: '#98a3bf',
      sub: '#8a96b3',
      mute: '#6c7895',
      line: 'rgba(130,155,230,.16)',
      dash: 'rgba(130,155,230,.32)',
      faint: '#34405e',
      soft: 'rgba(130,155,230,.1)',
      softInk: '#8a96b3',
      shC: '#000000',
      shK: 2.6,
      spine: ['#33468c', '#8481ff'],
    },
  }

  const dimensionMeta = {
    产业发展: {
      key: 'industry',
      color: '#3d6bf3',
      priority: true,
      order: 1,
      icon: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 13.5h12M3.5 13.5V6.5l3.5 2V6.5l3.5 2V3.5h2v10"/></svg>',
    },
    岗位动态: {
      key: 'role',
      color: '#0f979c',
      priority: true,
      order: 2,
      icon: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="6" cy="5.5" r="2.2"/><path d="M2.2 13a3.8 3.8 0 0 1 7.6 0"/><circle cx="11.3" cy="6.2" r="1.7"/><path d="M10.8 13h3a2.6 2.6 0 0 0-2.5-2.6"/></svg>',
    },
    技术演进: {
      key: 'tech',
      color: '#2584d6',
      priority: false,
      order: 3,
      icon: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 9h2.4l1.6-4.2 2.4 6.4 1.8-3.7 1.3 1.5H14"/></svg>',
    },
    社会共性: {
      key: 'society',
      color: '#9150e0',
      priority: false,
      order: 4,
      icon: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="8" cy="8" r="5.5"/><path d="M2.8 8h10.4M8 2.5c1.6 1.5 2.4 3.4 2.4 5.5S9.6 12 8 13.5C6.4 12 5.6 10.1 5.6 8S6.4 4 8 2.5Z"/></svg>',
    },
    人才培养: {
      key: 'talent',
      color: '#6a5cf2',
      priority: false,
      order: 5,
      icon: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M1.8 6.3 8 3.2l6.2 3.1L8 9.4 1.8 6.3Z"/><path d="M4.2 7.8v3.1c0 1 1.7 1.9 3.8 1.9s3.8-.9 3.8-1.9V7.8"/></svg>',
    },
    政策标准: {
      key: 'policy',
      color: '#1592c4',
      priority: false,
      order: 6,
      icon: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 2h5.5L12 4.5V14H4V2Z"/><path d="M9.5 2v2.5H12M6 7.5h4M6 10h4"/></svg>',
    },
    其他: {
      key: 'other',
      color: '#5a62ee',
      priority: false,
      order: 7,
      icon: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 2.2 9.7 6.3l4.1 1.7-4.1 1.7L8 13.8 6.3 9.7 2.2 8l4.1-1.7L8 2.2Z"/></svg>',
    },
  }

  const customIcon = '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2.5 8.2 7.8 2.9h5.3v5.3l-5.3 5.3-5.3-5.3Z"/><circle cx="10.4" cy="5.6" r="1"/></svg>'

  const meta = dimension => {
    const key = String(dimension ?? '').trim()
    if (!key) return dimensionMeta.其他
    if (dimensionMeta[key]) return dimensionMeta[key]
    let hash = 0
    for (const ch of key) hash = (hash * 31 + ch.codePointAt(0)) >>> 0
    return { key: 'custom', color: PALETTE[hash % PALETTE.length], priority: false, order: 8, icon: customIcon }
  }

  const isPriorityDim = dim => dim === '产业发展' || dim === '岗位动态'

  const escape = value => String(value ?? '').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char])
  const levels = ['一级', '二级', '三级', '四级', '五级']
  const pathKey = (i, path) => i + '/' + path.join('.')
  const f1 = v => Math.round(v * 10) / 10
  const rgbOf = hex => { const n = parseInt(hex.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255] }
  const hexA = (hex, a) => `rgba(${rgbOf(hex).join(',')},${a})`
  const blend = (hex, to, t) => 'rgb(' + rgbOf(hex).map((x, i) => Math.round(x + (to[i] - x) * t)).join(',') + ')'

  const tw = (s, fs) => [...String(s || '')].reduce((t, ch) => t + (/[\u2E80-\uFFFF]/.test(ch) ? fs : fs * 0.58), 0)
  const fitText = (s, fs, w) => {
    const str = String(s || '')
    if (tw(str, fs) <= w) return str
    const a = [...str]
    while (a.length > 1 && tw(a.join('') + '…', fs) > w) a.pop()
    return a.join('') + '…'
  }
  function wrapW(s, fs, w, n = 2) {
    const a = [...String(s || '')], lines = []
    let i = 0
    while (i < a.length && lines.length < n) {
      let j = i, cw = 0
      while (j < a.length && cw + tw(a[j], fs) <= w) { cw += tw(a[j], fs); j++ }
      if (j === i) j = i + 1
      if (j < a.length && lines.length < n - 1) {
        for (let k = j; k > i + (j - i) * 0.5; k--) {
          if ('，、；：,'.includes(a[k - 1]) && tw(a.slice(k).join(''), fs) <= w * (n - lines.length - 1)) { j = k; break }
        }
      }
      lines.push(a.slice(i, j).join(''))
      i = j
    }
    if (i < a.length) lines[n - 1] = fitText(lines[n - 1] + a.slice(i).join(''), fs, w)
    return lines
  }
  const tspans = (lines, lh, dy0 = 0) =>
    lines.map((s, i) => `<tspan x="0" dy="${i ? lh : f1(dy0 - ((lines.length - 1) * lh) / 2)}">${escape(s)}</tspan>`).join('')

  function roundPoly(pts, r) {
    let d = ''
    const n = pts.length
    for (let i = 0; i < n; i++) {
      const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n]
      const v1 = [p0[0] - p1[0], p0[1] - p1[1]], v2 = [p2[0] - p1[0], p2[1] - p1[1]]
      const l1 = Math.hypot(...v1) || 1, l2 = Math.hypot(...v2) || 1
      const rr = Math.min(r, l1 / 2, l2 / 2)
      const a = [p1[0] + (v1[0] / l1) * rr, p1[1] + (v1[1] / l1) * rr]
      const b = [p1[0] + (v2[0] / l2) * rr, p1[1] + (v2[1] / l2) * rr]
      d += `${i ? 'L' : 'M'}${f1(a[0])},${f1(a[1])}Q${f1(p1[0])},${f1(p1[1])} ${f1(b[0])},${f1(b[1])}`
    }
    return d + 'Z'
  }

  const FB = {
    W1: 240,
    H1: 82,
    W2: 190,
    H2: 36,
    H2B: 52,
    RG: 10,
    T: 18,
    B0: 30,
    COT: Math.tan((28 * Math.PI) / 180),
    GAP: 30,
    MINP: 150,
    HW: 228,
    HH: 124,
    NW2: 144,
    INDENT: 14,
  }

  function countDescendants(node) {
    let total = 0
    const walk = list => (list || []).forEach(item => { total++; walk(item.points) })
    walk(node?.points)
    return total
  }

  // Fishbone layout matching 3图谱-8.html problemLayout:
  // Level-2 secondary problems are always visible along each 28° diagonal bone,
  // with 1.1 / 2.1 closest to the Q1 / Q2 card and higher numbers closer to the main spine.
  // Optional deeper levels (3–5) can also expand below their parent when present in `expanded`.
  function layout(items, edit = false, expanded = null, metaInfo = {}) {
    const maxCore = root.ProfessionalProblemModel?.limit || 8
    const maxDepth = root.ProfessionalProblemModel?.maxDepth || 5
    const expSet = expanded instanceof Set ? expanded : null
    const bones = [], cards = [], ghosts = [], toggles = []
    const right = { '-1': -Infinity, '1': -Infinity }
    let prevR = -Infinity

    const hubSubtitle = metaInfo?.hubSubtitle ?? '要解决的关键问题'
    const hubTitle = metaInfo?.hubTitle || ''
    const headW = Math.max(FB.HW, Math.ceil(Math.max(tw(hubTitle, 12), tw(hubSubtitle, 19)) + 82))
    const headH = FB.HH

    const list = items.map((c, i) => ({ c, i, ghost: false }))
    if (edit && items.length < maxCore) list.push({ c: null, i: items.length, ghost: true })

    const makeSubRows = (i, node, path) => {
      if (!expSet || !expSet.has(pathKey(i, path)) || path.length + 1 >= maxDepth) return []
      const out = []
      ;(node.points || []).forEach((child, k) => {
        const nextPath = [...path, k]
        const depth = nextPath.length + 1
        const w = FB.W2 - FB.INDENT * (depth - 2)
        const textW = w - 48
        const lines = wrapW(child.name, 12, textW, 2)
        const h = lines.length > 1 ? 48 : 34
        const kids = child.points?.length || 0
        out.push({
          kind: 'point',
          p: child,
          path: nextPath,
          depth,
          w,
          h,
          kids,
          open: Boolean(kids && expSet.has(pathKey(i, nextPath))),
        })
        out.push(...makeSubRows(i, child, nextPath))
      })
      if (edit) {
        const nextPath = [...path, (node.points || []).length]
        const depth = nextPath.length + 1
        out.push({
          add: true,
          kind: 'add-point',
          path: nextPath,
          depth,
          w: FB.W2 - FB.INDENT * (depth - 2),
          h: 34,
        })
      }
      return out
    }

    list.forEach(({ c, i, ghost }) => {
      const s = i % 2 === 0 ? -1 : 1
      const coreOpen = ghost ? false : (!expSet || expSet.size === 0 || expSet.has(pathKey(i, [])) || edit)
      const groups = []
      if (!ghost && coreOpen) {
        c.points.forEach((p, j) => {
          const hasSub = (p.points?.length || 0) > 0
          const lines = wrapW(p.name, 12.5, FB.NW2 - (hasSub ? 20 : 0))
          const h = lines.length < 2 ? FB.H2 : FB.H2B
          const subRows = makeSubRows(i, p, [j])
          groups.push([
            {
              kind: 'point',
              p,
              j,
              path: [j],
              depth: 2,
              w: FB.W2,
              h,
              kids: p.points?.length || 0,
              descCount: countDescendants(p),
              open: Boolean(hasSub && expSet?.has(pathKey(i, [j]))),
            },
            ...subRows,
          ])
        })
      }
      if (edit && !ghost) {
        groups.push([{ add: true, kind: 'add-point', j: c.points.length, path: [c.points.length], depth: 2, w: FB.W2, h: FB.H2 }])
      }

      const rows = []
      let d = FB.B0
      groups.reverse().forEach(group => {
        const seq = s < 0 && group.length > 1 ? [...group].reverse() : group
        seq.forEach((r, idx) => {
          if (idx > 0) d -= 3
          r.d = d + r.h / 2
          d += r.h + FB.RG
        })
        const off = dd => -dd * FB.COT
        if (group.length > 1) {
          const blockRight = Math.min(...group.map(r => off(r.d + r.h / 2))) - FB.T
          group.forEach(r => { r.relX = blockRight - FB.W2 + FB.INDENT * (r.depth - 2) })
        } else {
          const r = group[0]
          r.relX = off(r.d) - FB.T - r.w
        }
        rows.push(...group)
      })

      const dEdge = coreOpen || ghost ? Math.max(d + 4, FB.B0 + 24) : 54
      const off = dd => -dd * FB.COT
      const cx = off(dEdge)
      let left = cx - FB.W1 / 2
      const rgt = Math.max(8, cx + FB.W1 / 2)
      rows.forEach(r => { left = Math.min(left, r.relX) })

      let xr = Math.max(prevR + FB.MINP, right[s] + FB.GAP - left)
      if (!Number.isFinite(xr)) xr = 0
      prevR = xr
      right[s] = xr + rgt

      const b = {
        i,
        s,
        x: xr,
        xr,
        ex: xr + cx,
        ey: s * dEdge,
        x2: xr + cx,
        y2: s * dEdge,
        ghost: Boolean(ghost),
        core: c,
        dimension: c?.dimension || '',
        open: coreOpen,
        rows: [],
        adds: [],
        links: [],
      }

      if (c?.points?.length && !edit && expSet && expSet.size === 0 && false) {
        // Legacy hook intentionally unused in default open fishbone
      }

      const placed = new Map()
      rows.forEach(r => {
        const bx = xr + off(r.d)
        const by = s * r.d
        const box = {
          kind: r.kind,
          type: r.add ? 'pt' : 'point',
          i,
          ci: i,
          k: r.j ?? r.path[0],
          path: r.path,
          depth: r.depth,
          x: xr + r.relX,
          y: by - r.h / 2,
          w: r.w,
          h: r.h,
          bx,
          by,
          node: r.p || null,
          core: c,
          kids: r.kids || 0,
          descCount: r.descCount || 0,
          open: Boolean(r.open),
        }
        cards.push(box)
        placed.set(r.path.join('.'), box)
        if (r.add) {
          ghosts.push(box)
          if (r.depth === 2) b.adds.push(box)
        } else {
          if (r.depth === 2) b.rows.push(box)
          if (r.kids) {
            toggles.push({ i, path: r.path, open: box.open, kids: r.kids, x: box.x - 9, y: box.y + box.h / 2 - 9 })
          }
        }
      })

      for (const card of placed.values()) {
        if (card.depth < 3) continue
        const parent = placed.get(card.path.slice(0, -1).join('.'))
        if (parent) b.links.push({ x: parent.x + 8, y1: parent.y + parent.h, y2: card.y + card.h / 2, x2: card.x })
      }

      const top = {
        kind: ghost ? 'add-core' : 'core',
        type: 'core',
        i,
        ci: i,
        id: ghost ? `ghost-core-${i}` : `c-${i}`,
        node: c,
        core: c,
        open: coreOpen,
        x: xr + cx - FB.W1 / 2,
        y: s < 0 ? -dEdge - FB.H1 : dEdge,
        w: FB.W1,
        h: FB.H1,
      }
      cards.push(top)
      if (ghost) ghosts.push(top)
      bones.push(b)
    })

    const lastR = bones.length ? bones[bones.length - 1].xr : 0
    const headX = Math.max(
      lastR + 70,
      ...cards.filter(t => t.y < headH / 2 + 10 && t.y + t.h > -headH / 2 - 10).map(t => t.x + t.w + 28),
    )
    const x0 = Math.min(0, ...cards.map(t => t.x)) - 36
    const y0 = Math.min(-headH / 2, ...cards.map(t => t.y)) - 24
    const x1 = headX + headW + 24
    const y1 = Math.max(headH / 2, ...cards.map(t => t.y + t.h)) + 24
    const width = x1 - x0
    const height = y1 - y0
    const itemsOnly = cards.filter(c => c.kind === 'core' || c.kind === 'point')

    return {
      bones,
      cards,
      items: itemsOnly,
      ghosts,
      toggles,
      spine: { x0: x0 + 12, x1: headX },
      head: { x: headX, w: headW, h: headH },
      hubPos: { x: headX + headW / 2, y: 0, r: headW / 2 },
      bounds: { x0, x1, y0, y1 },
      x0,
      y0,
      hx: headX,
      hubW: headW,
      hubH: headH,
      width,
      height,
    }
  }

  function defsMarkup(idPrefix, dark = false) {
    const TH = dark ? THS.dark : THS.light
    const mix = (hex, t) => blend(hex, TH.base, t)
    const tone = (hex, t) => blend(hex, TH.ink0, t)
    const shA = a => Math.min(0.62, a * TH.shK)
    const gs = (c, a, b) => (TH.dk ? [blend(c, [255, 255, 255], a * 0.5), blend(c, [6, 12, 26], b * 1.6)] : [mix(c, a), tone(c, b)])
    const grads = PALETTE.map((c, idx) => {
      const [s0, s1] = gs(c, 0.12, 0.12)
      return `<linearGradient id="${idPrefix}-g${idx}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${s0}"/><stop offset="1" stop-color="${s1}"/></linearGradient>`
    }).join('')
    return (
      grads +
      `<linearGradient id="${idPrefix}-spine" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${TH.spine[0]}" stop-opacity="0"/><stop offset=".16" stop-color="${TH.spine[0]}"/><stop offset="1" stop-color="${TH.spine[1]}"/></linearGradient>` +
      `<linearGradient id="${idPrefix}-head" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#4b74f6"/><stop offset="1" stop-color="#7b5cf2"/></linearGradient>` +
      `<filter id="${idPrefix}-sh" x="-20%" y="-30%" width="140%" height="170%"><feDropShadow dx="0" dy="8" stdDeviation="9" flood-color="${TH.dk ? TH.shC : '#3a4aa8'}" flood-opacity="${shA(0.24)}"/></filter>` +
      `<filter id="${idPrefix}-csh" x="-10%" y="-20%" width="120%" height="160%"><feDropShadow dx="0" dy="4" stdDeviation="6" flood-color="${TH.dk ? TH.shC : '#2a3a8a'}" flood-opacity="${shA(0.1)}"/></filter>`
    )
  }

  // Builds the pure SVG layers (defs, bg, nodes, ghosts) matching 3图谱-8.html renderProblems + pbNodes.
  function svgLayers(l, items, major, idPrefix, options = {}) {
    const dark = Boolean(options.dark)
    const edit = Boolean(options.edit)
    const selectedKey = options.selectedKey || ''
    const activeDim = options.activeDim || ''
    const searchMatch = options.searchMatch || null
    const isRelatedPath = (a, b) => {
      const sa = Array.isArray(a) ? a.join('.') : ''
      const sb = Array.isArray(b) ? b.join('.') : ''
      if (!sa || !sb) return false
      return sa === sb || sa.startsWith(sb + '.') || sb.startsWith(sa + '.')
    }
    const metaInfo = options.metaInfo || {}
    const maxCore = root.ProfessionalProblemModel?.limit || 8
    const TH = dark ? THS.dark : THS.light
    const mix = (hex, t) => blend(hex, TH.base, t)
    const tone = (hex, t) => blend(hex, TH.ink0, t)
    const lit = (hex, t = 0.3) => (TH.dk ? tone(hex, t) : hex)
    const tc = (light, dk) => (TH.dk ? dk : light)
    const cardA = a => `rgba(${TH.cardRGB},${a})`
    const colorOf = ci => PALETTE[ci % PALETTE.length]

    const n2 = items.reduce((t, c) => t + (c.points?.length || 0), 0)
    const defaultMajorTitle = (String(major || '专业').replace(/专业$/, '') || '本') + '专业'
    const hubTitle = metaInfo.hubTitle || defaultMajorTitle
    const hubSubtitle = metaInfo.hubSubtitle ?? '要解决的关键问题'
    const hubSummary = metaInfo.hubSummary || `${items.length} 个一级问题 · ${n2} 个二级问题`

    const H = l.head
    let bg = `<rect class="pb-spine-bar" x="${f1(l.spine.x0 - 3)}" y="-3" width="${f1(H.x + 9 - l.spine.x0)}" height="6" rx="3" fill="url(#${idPrefix}-spine)"/>`
    l.bones.forEach(b => {
      const col = b.ghost ? TH.faint : colorOf(b.i)
      const dimmed = !b.ghost && ((activeDim && b.dimension !== activeDim) || (searchMatch && b.i !== searchMatch.i))
      const boneOrder = Math.min(b.i, 10)
      bg +=
        `<g class="pbone${b.ghost ? ' gh' : ''}${dimmed ? ' dim' : ''}" data-core="${b.ghost ? '' : b.i}" data-dim="${escape(b.dimension || '')}" style="--pp-o:${boneOrder}">` +
        `<path class="pb-bone-main"${b.ghost ? '' : ' pathLength="1"'} d="M${f1(b.xr)},0L${f1(b.x2)},${f1(b.y2)}" fill="none" stroke="${b.ghost ? col : mix(col, 0.2)}" stroke-width="${b.ghost ? 1.6 : 2.6}" stroke-linecap="round"${b.ghost ? ' stroke-dasharray="5 5"' : ''}/>` +
        b.rows.map((r, rIdx) => `<path class="pb-twig" pathLength="1" style="--pp-k:${Math.min(rIdx, 8)}" d="M${f1(r.bx)},${f1(r.by)}H${f1(r.x + r.w)}" stroke="${mix(col, 0.5)}" stroke-width="1.4"/><circle class="pb-twig-dot" style="--pp-k:${Math.min(rIdx, 8)}" cx="${f1(r.bx)}" cy="${f1(r.by)}" r="2.8" fill="${col}"/>`).join('') +
        b.links.map(k => `<path class="pb-sub-link" d="M${f1(k.x)},${f1(k.y1)}V${f1(k.y2)}H${f1(k.x2)}" fill="none" stroke="${mix(col, 0.55)}" stroke-width="1.2" stroke-linejoin="round"/>`).join('') +
        b.adds.map(g => `<path d="M${f1(g.bx)},${f1(g.by)}H${f1(g.x + g.w)}" stroke="${TH.dash}" stroke-width="1.2" stroke-dasharray="3 3"/>`).join('') +
        `<circle class="pb-joint" cx="${f1(b.xr)}" cy="0" r="${b.ghost ? 4 : 5.5}" fill="${TH.card}" stroke="${col}" stroke-width="2.2"/></g>`
    })

    const hx = H.x, hw = H.w, hh = H.h
    const headPath = roundPoly([[hx, -hh / 2], [hx + hw - 52, -hh / 2], [hx + hw, 0], [hx + hw - 52, hh / 2], [hx, hh / 2]], 16)
    const hubSel = selectedKey === 'hub'
    bg +=
      `<g class="cx-node hub${hubSel ? ' sel' : ''}${edit ? ' pp-hub-editable' : ''}" data-pp="hub" data-id="hub" role="button" tabindex="0" aria-label="${escape(hubTitle + (hubSubtitle ? ' ' + hubSubtitle : ''))}"><g class="cx-anim">` +
      `<path class="hub-shape" d="${headPath}" fill="url(#${idPrefix}-head)" filter="url(#${idPrefix}-sh)"/>` +
      `<circle cx="${f1(hx + hw - 64)}" cy="-30" r="4" fill="#fff" opacity=".9"/>` +
      `<text class="pp-hub-major" x="${f1(hx + 22)}" y="-24" font-size="12" fill="rgba(255,255,255,.82)">${escape(hubTitle)}</text>` +
      (hubSubtitle ? `<text class="pp-hub-subtitle" x="${f1(hx + 22)}" y="3" font-size="19" font-weight="700" fill="#fff" letter-spacing=".5">${escape(hubSubtitle)}</text>` : '') +
      `<text class="pp-hub-summary" x="${f1(hx + 22)}" y="${hubSubtitle ? 28 : 8}" font-size="11.5" fill="rgba(255,255,255,.78)">${escape(hubSummary)}</text></g></g>`

    let nodes = ''
    const pointIdxByCol = new Map()
    l.items.forEach(it => {
      const col = colorOf(it.ci), w = it.w, h = it.h, c = it.core
      const dimByFilter = activeDim && c.dimension !== activeDim
      const dimBySearch = Boolean(
        searchMatch &&
          (it.ci !== searchMatch.i ||
            (it.kind === 'point' && searchMatch.kind === 'point' && !isRelatedPath(it.path, searchMatch.path))),
      )
      const dimmed = Boolean(dimByFilter || dimBySearch)
      const boneOrder = Math.min(it.ci, 10)
      if (it.kind === 'core') {
        const key = `core:${it.ci}`
        const isSel = selectedKey === key
        const isSearchHit = Boolean(searchMatch && searchMatch.kind === 'core' && searchMatch.i === it.ci)
        const dim = c.dimension || ''
        const ind = isPriorityDim(dim)
        const cw = dim ? tw(dim, 10.5) + 16 : 0
        const lines = wrapW(c.name, 14, w - 68, 2)
        const by = 31 + (h - 31) / 2
        const cnt = `${c.points.length} 个二级问题`
        const dy = it.ci % 2 === 0 ? 14 : -14
        nodes +=
          `<g class="cx-node pq1${isSel ? ' sel' : ''}${isSearchHit ? ' is-search-match' : ''}${dimmed ? ' dim' : ''}" data-pp="core" data-i="${it.ci}" data-core="${it.ci}" data-dim="${escape(dim)}" transform="translate(${f1(it.x)},${f1(it.y)})" style="--c:${col};--pp-o:${boneOrder};--pp-dy:${dy}px" role="button" tabindex="0" aria-pressed="${isSel}" aria-label="一级问题 Q${it.ci + 1} ${escape(c.name)}"><g class="cx-anim">` +
          (lines.join('') !== c.name ? `<title>${escape(c.name)}</title>` : '') +
          `<rect class="pc" width="${w}" height="${h}" rx="12" fill="${TH.card}" stroke="${mix(col, 0.72)}" filter="url(#${idPrefix}-csh)"/>` +
          `<rect x="1" y="1" width="${w - 2}" height="30" rx="11" fill="${mix(col, 0.94)}"/><rect x="1" y="20" width="${w - 2}" height="11" fill="${mix(col, 0.94)}"/>` +
          `<circle cx="30" cy="${f1(by)}" r="16" fill="url(#${idPrefix}-g${it.ci % PALETTE.length})"/><text x="30" y="${f1(by + 4.6)}" text-anchor="middle" font-size="12.5" font-weight="700" fill="#fff">Q${it.ci + 1}</text>` +
          (dim ? `<rect x="12" y="7" width="${f1(cw)}" height="18" rx="9" fill="${ind ? col : TH.card}" stroke="${ind ? 'none' : mix(col, 0.55)}"/><text x="${f1(12 + cw / 2)}" y="19.6" text-anchor="middle" font-size="10.5" font-weight="600" fill="${ind ? '#fff' : tone(col, 0.15)}">${escape(dim)}</text>` : '') +
          `<text x="${w - 12}" y="19.6" text-anchor="end" font-size="10.5" fill="${TH.mute}">${cnt}</text>` +
          `<text font-size="14" font-weight="600" fill="${TH.ink}" transform="translate(56,${f1(by)})">${tspans(lines, 18.5, 14 * 0.35)}</text></g></g>`
      } else {
        const pStr = it.path.join('.')
        const key = `point:${it.ci}:${pStr}`
        const isSel = selectedKey === key
        const isSearchHit = Boolean(
          searchMatch &&
            searchMatch.kind === 'point' &&
            searchMatch.i === it.ci &&
            Array.isArray(searchMatch.path) &&
            searchMatch.path.join('.') === pStr,
        )
        const numLabel = `${it.ci + 1}.${it.path.map(n => n + 1).join('.')}`
        const hasSub = it.kids > 0
        const availW = it.depth === 2 ? FB.NW2 - (hasSub ? 22 : 0) : w - 50 - (hasSub ? 20 : 0)
        const fs = it.depth === 2 ? 12.5 : 12
        const lines = wrapW(it.node.name, fs, availW, 2)
        const numW = Math.max(38, Math.ceil(tw(numLabel, 10.5) + 18))
        const ptIdx = pointIdxByCol.get(it.ci) || 0
        pointIdxByCol.set(it.ci, ptIdx + 1)
        nodes +=
          `<g class="cx-node pq2${it.depth > 2 ? ' pq-sub' : ''}${isSel ? ' sel' : ''}${isSearchHit ? ' is-search-match' : ''}${dimmed ? ' dim' : ''}" data-pp="point" data-i="${it.ci}" data-path="${pStr}" data-depth="${it.depth}" data-core="${it.ci}" data-dim="${escape(c.dimension || '')}" transform="translate(${f1(it.x)},${f1(it.y)})" style="--c:${col};--pp-o:${boneOrder};--pp-k:${Math.min(ptIdx, 8)}" role="button" tabindex="0" aria-pressed="${isSel}" aria-label="${levels[it.depth - 1] || '下级'}问题 ${numLabel} ${escape(it.node.name)}"><g class="cx-anim">` +
          (lines.join('') !== it.node.name ? `<title>${escape(it.node.name)}</title>` : '') +
          `<rect class="pc" width="${w}" height="${h}" rx="9" fill="${cardA(0.96)}" stroke="${mix(col, 0.78)}"/>` +
          `<text x="11" y="${f1(h / 2 + 3.8)}" font-size="10.5" font-weight="700" fill="${lit(col, 0.3)}">${numLabel}</text>` +
          `<text font-size="${fs}" fill="${tc('#2a3350', TH.ink2)}" transform="translate(${numW},${f1(h / 2)})">${tspans(lines, 16.5, fs * 0.35)}</text>` +
          (hasSub
            ? `<g class="pq-sub-badge" data-pp="toggle" data-i="${it.ci}" data-path="${pStr}" transform="translate(${f1(w - 17)},${f1(h / 2)})"><title>${it.open ? '收起下级问题' : `展开 ${it.kids} 个下级问题`}</title><rect x="-10" y="-8" width="20" height="16" rx="8" fill="${it.open ? col : mix(col, 0.86)}"/><text text-anchor="middle" y="3.5" font-size="9.5" font-weight="600" fill="${it.open ? '#fff' : tone(col, 0.15)}">${it.open ? '−' : '+' + it.kids}</text></g>`
            : '') +
          `</g></g>`
      }
    })

    const ghosts = l.ghosts.map(g => {
      const core = g.kind === 'add-core'
      const col = core ? tc('#8a97b8', TH.mute) : colorOf(g.ci)
      const pStr = core ? '' : g.path.join('.')
      const label = core ? '一级问题' : `${levels[(g.depth || 2) - 1] || '二级'}问题`
      return (
        `<g class="cx-ghost" data-pp="${core ? 'add-core' : 'add-point'}"${core ? '' : ` data-i="${g.ci}" data-path="${pStr}" data-core="${g.ci}"`} transform="translate(${f1(g.x)},${f1(g.y)})" role="button" tabindex="0" aria-label="添加${label}">` +
        `<title>添加${label}</title>` +
        `<rect class="gh" width="${g.w}" height="${g.h}" rx="${core ? 12 : 9}" fill="${cardA(0.7)}" stroke="${hexA(core ? PALETTE[0] : col, TH.dk ? 0.6 : 0.45)}" stroke-width="1.2" stroke-dasharray="4 3"/>` +
        `<text x="${g.w / 2}" y="${f1(g.h / 2 + (core ? -2 : 4))}" text-anchor="middle" font-size="${core ? 13 : 12}" fill="${lit(core ? PALETTE[0] : col, 0.3)}">+ 添加${label}</text>` +
        (core ? `<text x="${g.w / 2}" y="${f1(g.h / 2 + 16)}" text-anchor="middle" font-size="11" fill="${TH.mute}">最多 ${maxCore} 个，还可添加 ${maxCore - items.length} 个</text>` : '') +
        `</g>`
      )
    }).join('')

    return { defs: defsMarkup(idPrefix, dark), bg, nodes, ghosts }
  }

  // Standalone SVG markup helper (for direct markup snapshot tests / external callers)
  function markup(l, items, major, spineId, edit = false, metaInfo = {}) {
    const layers = svgLayers(l, items, major, spineId, { edit, metaInfo, dark: false })
    const b = l.bounds
    return (
      `<svg class="cx-svg pb${edit ? ' edit' : ''}" width="${f1(b.x1 - b.x0)}" height="${f1(b.y1 - b.y0)}" viewBox="${f1(b.x0)} ${f1(b.y0)} ${f1(b.x1 - b.x0)} ${f1(b.y1 - b.y0)}">` +
      `<defs>${layers.defs}</defs><g class="bg">${layers.bg}</g><g class="nodes">${layers.nodes}</g><g class="ghosts">${layers.ghosts}</g></svg>`
    )
  }

  function legendMarkup(dark = false) {
    const TH = dark ? THS.dark : THS.light
    const P0 = PALETTE[0]
    const mix = (hex, t) => blend(hex, TH.base, t)
    const ico1 = `<svg width="20" height="14" viewBox="0 0 20 14" aria-hidden="true"><rect x=".5" y=".5" width="19" height="13" rx="3.5" fill="${TH.card}" stroke="${mix(P0, 0.6)}"/><circle cx="5.5" cy="7" r="3.2" fill="${P0}"/><path d="M10.5 5h6M10.5 9h4" stroke="${TH.faint}" stroke-width="1.4" stroke-linecap="round"/></svg>`
    const ico2 = `<svg width="24" height="14" viewBox="0 0 24 14" aria-hidden="true"><path d="M1.5 13L6.5 1" stroke="${mix(P0, 0.35)}" stroke-width="1.8" stroke-linecap="round"/><path d="M4.4 7h4" stroke="${mix(P0, 0.5)}" stroke-width="1.2"/><rect x="8.5" y="3.5" width="15" height="7" rx="2.5" fill="${TH.card}" stroke="${mix(P0, 0.6)}"/></svg>`
    const ico3 = `<svg width="30" height="16" viewBox="0 0 30 16" aria-hidden="true"><rect x=".5" y="1.5" width="29" height="13" rx="6.5" fill="${P0}"/><text x="15" y="11.2" text-anchor="middle" font-size="8.5" font-weight="600" fill="#fff">维度</text></svg>`
    return (
      `<span class="lg">${ico1}一级问题</span>` +
      `<span class="lg">${ico2}二级问题</span>` +
      `<span class="lg">${ico3}问题维度</span>` +
      `<span class="nt"><b>问题鱼骨图</b>：鱼头是专业要解决的关键问题，每根大骨是一个一级问题，挂在上面的卡片是二级问题；点击问题查看问题描述和答案描述</span>`
    )
  }

  root.ProfessionalProblemFishbone = {
    PALETTE,
    THS,
    FB,
    layout,
    svgLayers,
    defsMarkup,
    legendMarkup,
    markup,
    escape,
    meta,
    isPriorityDim,
    levels,
    pathKey,
    tw,
    wrapW,
    fitText,
    roundPoly,
    blend,
    hexA,
  }
})(globalThis)
