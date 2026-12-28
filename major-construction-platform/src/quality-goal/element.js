// Quality Goal Graph (素质目标图谱) Web Component — restored from 3图谱-8.html.
// Classic script shared by the Vue workspace, results portal, Future Learning Center, and standalone file:// entry.
;(function (root) {
  if (!root.customElements || customElements.get('quality-goal-graph')) return

  const model = root.QualityGoalModel
  const escape = value => String(value ?? '').replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch])

  const QR = '#c8363d'
  const QG = '#c9a35b'
  const G2 = '#f3dca9'
  const CN_NUM = ['一', '二', '三', '四', '五', '六', '七', '八', '九', '十', '十一', '十二']
  const SERIF = '"Songti SC","STSong","Noto Serif SC","Source Han Serif SC","SimSun",serif'
  const PL_H = [0, 38, 28, 25, 24, 23, 23]
  const PL_HA = 35
  const PL_IND = 11
  const TR = { COLW: 172, GAPX: 50, ROWH: 44, NH: 34, HEAD: 100, PAD: 16, MINW: 380 }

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
      soft: '#f1f4fb',
      softInk: '#7a86a3',
      shC: '#2a3a8a',
      shK: 1,
      shaft: ['#e7ebf3', '#ffffff', '#fbfcfe', '#e3e8f1'],
      shaftLine: '#e0e5ee',
      shaftMid: '#eceff5',
      base1: '#dfe4ed',
      base2: '#cfd6e3',
      found1: '#e2e7f0',
      found2: '#d7dde9',
      qInk: '#3a1d22',
      qNum: '#a52a31',
      qLine: '#dfbfc2',
      qHeadA: [0.13, 0.025],
      qCardA: [0.8, 0.46],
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
      soft: 'rgba(130,155,230,.1)',
      softInk: '#8a96b3',
      shC: '#000000',
      shK: 2.6,
      shaft: ['#0b1527', '#16233e', '#122039', '#0a1424'],
      shaftLine: 'rgba(130,155,230,.14)',
      shaftMid: 'rgba(130,155,230,.08)',
      base1: '#1a2541',
      base2: '#131d35',
      found1: '#15203a',
      found2: '#0f182d',
      qInk: '#f7e3e5',
      qNum: '#f2959b',
      qLine: 'rgba(232,110,118,.4)',
      qHeadA: [0.28, 0.06],
      qCardA: [0.86, 0.62],
    },
  }

  const TYPE_COLOR = {
    pdf: '#d9483b',
    doc: '#2b6fd9',
    docx: '#2b6fd9',
    xls: '#1f9d6b',
    xlsx: '#1f9d6b',
    ppt: '#de7a2e',
    pptx: '#de7a2e',
    txt: '#6b7a99',
    md: '#6b7a99',
  }

  const ICONS = {
    vwPillars:
      '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="M2 5.2L8 2l6 3.2zM4 6.5v6M8 6.5v6M12 6.5v6M2 13.5h12"/></svg>',
    vwLevels:
      '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="1.3" y="6.3" width="3.4" height="3.4" rx="1"/><rect x="10.8" y="1.8" width="3.9" height="3" rx="1"/><rect x="10.8" y="6.5" width="3.9" height="3" rx="1"/><rect x="10.8" y="11.2" width="3.9" height="3" rx="1"/><path d="M4.7 8h2.8M7.5 3.3v9.4M7.5 3.3h3.3M7.5 8h3.3M7.5 12.7h3.3"/></svg>',
    view: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M1.5 8S4 3.5 8 3.5 14.5 8 14.5 8 12 12.5 8 12.5 1.5 8 1.5 8z"/><circle cx="8" cy="8" r="2"/></svg>',
    edit: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" aria-hidden="true"><path d="M10.5 2.5l3 3-8 8H2.5v-3z"/></svg>',
    imp: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2.5" y="2.5" width="11" height="11" rx="2"/><path d="M8 5v5.5M5.5 8.5L8 11l2.5-2.5"/></svg>',
    download:
      '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 2.5v7.5M5.2 7.4 8 10.2l2.8-2.8"/><path d="M3 11.2v1.3a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1v-1.3"/></svg>',
    image:
      '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="2.5" width="12" height="11" rx="2"/><circle cx="5.6" cy="6.1" r="1.1"/><path d="m3 12 3.4-3.3a1 1 0 0 1 1.4 0L13 13.5"/></svg>',
    chevron: '<svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m4 6 4 4 4-4"/></svg>',
    ai: '<svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M7 1.8l1.2 3.3 3.3 1.2-3.3 1.2L7 10.8 5.8 7.5 2.5 6.3l3.3-1.2zM12 9.5l.6 1.6 1.6.6-1.6.6-.6 1.6-.6-1.6-1.6-.6 1.6-.6z"/></svg>',
    aiLg: '<svg width="28" height="28" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M10 3l1.9 5.1L17 10l-5.1 1.9L10 17l-1.9-5.1L3 10l5.1-1.9zM18 14.5l.9 2.6 2.6.9-2.6.9-.9 2.6-.9-2.6-2.6-.9 2.6-.9z"/></svg>',
    aiDlg: '<svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M10 3l1.9 5.1L17 10l-5.1 1.9L10 17l-1.9-5.1L3 10l5.1-1.9zM18 14.5l.9 2.6 2.6.9-2.6.9-.9 2.6-.9-2.6-2.6-.9 2.6-.9z"/></svg>',
    impLg: '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 4.5H6.5a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2V10"/><path d="M19.5 4.5L12 12M12 7.5V12h4.5"/></svg>',
    impDlg: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 4.5H6.5a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2V10"/><path d="M19.5 4.5L12 12M12 7.5V12h4.5"/></svg>',
    upload: '<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 18.5h-.5a4 4 0 0 1-.6-7.95A6 6 0 0 1 17.6 9 4.5 4.5 0 0 1 17.5 18.5H17"/><path d="M12 12.5v8M9 15l3-3 3 3"/></svg>',
    close: '<svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><path d="M4 4l8 8M12 4l-8 8"/></svg>',
    closeSm: '<svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M4 4l8 8M12 4l-8 8"/></svg>',
    search: '<svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><circle cx="7" cy="7" r="4.6"/><path d="M10.5 10.5 14 14"/></svg>',
    zoomIn: '<svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><path d="M3.5 8h9M8 3.5v9"/></svg>',
    zoomFit: '<svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2.5 6V2.5H6M10 2.5h3.5V6M13.5 10v3.5H10M6 13.5H2.5V10"/></svg>',
    zoomOut: '<svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><path d="M3.5 8h9"/></svg>',
    moon: '<svg class="moon" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" aria-hidden="true"><path d="M16.2 12.4A6.8 6.8 0 0 1 7.6 3.8a6.8 6.8 0 1 0 8.6 8.6z"/></svg>',
    sun: '<svg class="sun" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" aria-hidden="true"><circle cx="10" cy="10" r="3.4"/><path d="M10 2.2v1.8M10 16v1.8M2.2 10h1.8M16 10h1.8M4.5 4.5l1.3 1.3M14.2 14.2l1.3 1.3M4.5 15.5l1.3-1.3M14.2 5.8l1.3-1.3"/></svg>',
  }

  const f1 = v => Math.round(v * 10) / 10
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v))
  const rgbOf = hex => {
    const n = parseInt(hex.slice(1), 16)
    return [n >> 16, (n >> 8) & 255, n & 255]
  }
  const hexA = (hex, a) => `rgba(${rgbOf(hex).join(',')},${a})`
  const blend = (hex, to, t) => 'rgb(' + rgbOf(hex).map((x, i) => Math.round(x + (to[i] - x) * t)).join(',') + ')'

  const tw = (s, fs) => [...String(s || '')].reduce((t, ch) => t + (/[\u2E80-\uFFFF]/.test(ch) ? fs : fs * 0.58), 0)
  function wrap2(s, n) {
    const str = String(s || '')
    const a = [...str]
    if (a.length <= n) return [str]
    let best = -1
    for (let i = 2; i <= Math.min(a.length - 1, n); i++) {
      if ('与和及、·/ '.includes(a[i - 1]) && a.length - i <= n && (best < 0 || Math.abs(i - a.length / 2) < Math.abs(best - a.length / 2))) {
        best = i
      }
    }
    const idx = best > 0 ? best : Math.min(n, Math.ceil(a.length / 2))
    let l2 = a.slice(idx)
    if (l2.length > n) l2 = l2.slice(0, n - 1).concat('…')
    return [a.slice(0, idx).join('').trim(), l2.join('').trim()]
  }
  const fitText = (s, fs, w) => {
    const str = String(s || '')
    if (tw(str, fs) <= w) return str
    const a = [...str]
    while (a.length > 1 && tw(a.join('') + '…', fs) > w) a.pop()
    return a.join('') + '…'
  }
  const tspans = (lines, lh, dy0 = 0) =>
    lines.map((s, i) => `<tspan x="0" dy="${i ? lh : f1(dy0 - ((lines.length - 1) * lh) / 2)}">${escape(s)}</tspan>`).join('')

  function roundPoly(pts, r) {
    let d = ''
    const n = pts.length
    for (let i = 0; i < n; i++) {
      const p0 = pts[(i - 1 + n) % n]
      const p1 = pts[i]
      const p2 = pts[(i + 1) % n]
      const v1 = [p0[0] - p1[0], p0[1] - p1[1]]
      const v2 = [p2[0] - p1[0], p2[1] - p1[1]]
      const l1 = Math.hypot(...v1) || 1
      const l2 = Math.hypot(...v2) || 1
      const rr = Math.min(r, l1 / 2, l2 / 2)
      const a = [p1[0] + (v1[0] / l1) * rr, p1[1] + (v1[1] / l1) * rr]
      const b = [p1[0] + (v2[0] / l2) * rr, p1[1] + (v2[1] / l2) * rr]
      d += `${i ? 'L' : 'M'}${f1(a[0])},${f1(a[1])}Q${f1(p1[0])},${f1(p1[1])} ${f1(b[0])},${f1(b[1])}`
    }
    return d + 'Z'
  }

  const star = (cx, cy, r) => {
    const p = []
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / 5
      const rr = i % 2 ? r * 0.42 : r
      p.push(`${f1(cx + Math.cos(a) * rr)},${f1(cy + Math.sin(a) * rr)}`)
    }
    return `M${p.join('L')}Z`
  }

  function elbow(x1, y1, x2, y2, mx, r = 7) {
    if (Math.abs(y2 - y1) < 0.5) return `M${f1(x1)},${f1(y1)}H${f1(x2)}`
    const s = y2 > y1 ? 1 : -1
    const k = Math.max(0, Math.min(r, Math.abs(y2 - y1) / 2, Math.abs(x2 - mx), Math.abs(mx - x1)))
    return `M${f1(x1)},${f1(y1)}H${f1(mx - k)}Q${f1(mx)},${f1(y1)} ${f1(mx)},${f1(y1 + s * k)}V${f1(y2 - s * k)}Q${f1(mx)},${f1(y2)} ${f1(mx + k)},${f1(y2)}H${f1(x2)}`
  }

  const pathParts = path => (path === null || path === undefined || path === '' ? [] : String(path).split('.').map(Number))
  const nodeAt = (goal, path) => pathParts(path).reduce((node, index, depth) => (depth ? node?.children : node?.points)?.[index], goal)
  const nextPath = (parent, index) => (parent === null || parent === undefined || parent === '' ? String(index) : parent + '.' + index)
  const parentPath = path => pathParts(path).slice(0, -1).join('.') || null
  const address = (i, path) => `data-goal="${i}"` + (path === null || path === undefined || path === '' ? '' : ` data-point="${path}"`)
  const descCount = node => {
    let total = 0
    const walk = list => (list || []).forEach(n => { total++; walk(n.children) })
    walk(node?.children)
    return total
  }

  function pillarLayout(goals, edit = false, maxD = 0) {
    const N = Math.max(1, goals.length)
    const all = maxD > 1
    const PW = all ? (N > 8 ? 158 : 176) : N > 8 ? 124 : 140
    const PG = N > 8 ? 16 : all ? 18 : 24
    const PH = 38
    const PS = 11
    const CAP = 66
    const BASE = 14

    const rowsOf = (goal, gi) => {
      const rows = []
      const walk = (list, d, pPath, parentKey) => {
        ;(list || []).forEach((n, idx) => {
          const curPath = pPath ? `${pPath}.${idx}` : String(idx)
          const key = `${gi}:${curPath}`
          const kids = n.children || []
          const open = all && d < maxD && kids.length > 0
          rows.push({
            node: n,
            path: curPath,
            key,
            parentKey,
            depth: d,
            more: !all ? 0 : open ? 0 : descCount(n),
          })
          if (open) walk(kids, d + 1, curPath, key)
        })
      }
      walk(goal.points || [], 1, '', `g:${gi}`)
      return rows
    }

    const CP = all ? [6, 6, 6] : [0, 0, 0]
    const GI = all ? 16 : PS
    const CX = 20
    const GH = all ? PL_HA + CP[0] + CP[1] : PH
    const rows = goals.map(rowsOf)
    const place = []

    rows.forEach(rs => {
      let y = 0
      place.push(
        rs
          .map((r, k) => {
            if (k) y += r.depth === 1 ? CP[1] + GI + CP[0] : all && rs[k - 1].depth === 1 ? 5 : all ? 3 : 4
            const at = y
            y += all && r.depth === 1 ? PL_HA : PL_H[Math.min(r.depth, 6)]
            return at
          })
          .concat([y + (rs.length ? CP[1] : 0)]),
      )
    })

    const contentH = Math.max(
      3 * (PH + PS) - PS,
      ...place.map((p, i) => p[p.length - 1] + (edit ? (rows[i].length ? (all ? GI : PS) : 0) + GH : 0)),
    )
    const shaftH = contentH + (all ? 42 : 24)
    const TW = N * PW + (N - 1) * PG
    const x0 = -TW / 2
    const bannerY = 32
    const bannerH = 80
    const beamY = bannerY + bannerH + 10
    const beamH = 6
    const capY = beamY + beamH + 10
    const shaftY = capY + CAP
    const baseY = shaftY + shaftH
    const foundY = baseY + BASE + 8

    const pillars = []
    const plaques = []
    const ghosts = []

    goals.forEach((goal, i) => {
      const x = x0 + i * (PW + PG)
      pillars.push({ core: goal, ci: i, x, key: `g:${i}` })
      const top = shaftY + (all ? 18 : 14) + CP[0]
      const ix = all ? CX + CP[2] : 14
      let head = null
      rows[i].forEach((r, k) => {
        const ind = (r.depth - 1) * PL_IND
        const q = {
          type: 'point',
          key: r.key,
          path: r.path,
          parentKey: r.parentKey,
          node: r.node,
          core: goal,
          ci: i,
          k,
          depth: r.depth,
          more: r.more,
          x: x + ix + ind,
          y: top + place[i][k],
          w: PW - 2 * ix - ind,
          h: all && r.depth === 1 ? PL_HA : PL_H[Math.min(r.depth, 6)],
        }
        if (all && r.depth === 1) head = q
        if (head) head.gh = q.y + q.h - head.y
        plaques.push(q)
      })
      const end = place[i][place[i].length - 1]
      if (edit) {
        ghosts.push({
          core: goal,
          ci: i,
          x: x + (all ? CX : 14),
          y: rows[i].length ? top + end + (all ? GI : PS) : top - CP[0],
          w: PW - (all ? 2 * CX : 28),
          h: GH,
        })
      }
    })

    return {
      N,
      PW,
      PG,
      PH,
      CAP,
      BASE,
      TW,
      x0,
      bannerY,
      bannerH,
      beamY,
      beamH,
      capY,
      shaftY,
      shaftH,
      baseY,
      foundY,
      pillars,
      plaques,
      ghosts,
      all,
      CP,
      bounds: { x0: x0 - 56, x1: -x0 + 56, y0: 0, y1: foundY + 62 },
    }
  }

  function treeLayout(rootNode, goalIdx, basePath, anchor, dir = 1) {
    const items = []
    let row = 0
    let maxCol = 0
    const walk = (n, pStr, col, parent, parentPathStr) => {
      maxCol = Math.max(maxCol, col)
      let y
      const kids = n.children || []
      if (!kids.length) y = row++
      else {
        const ys = kids.map((c, idx) => walk(c, `${pStr}.${idx}`, col + 1, n, pStr))
        y = (ys[0] + ys[ys.length - 1]) / 2
      }
      items.push({ n, pStr, col, y, parent, parentPathStr })
      return y
    }
    ;(rootNode.children || []).forEach((c, idx) => walk(c, `${basePath}.${idx}`, 0, rootNode, basePath))
    const bh = Math.max(TR.NH, row * TR.ROWH - (TR.ROWH - TR.NH))
    const W = Math.max(TR.MINW, (maxCol + 1) * TR.COLW + maxCol * TR.GAPX + TR.PAD * 2)
    const H = bh + TR.HEAD + TR.PAD * 2
    const px = dir > 0 ? anchor.ex + 40 : anchor.ex - 40 - W
    const top = anchor.y - bh / 2
    const py = top - TR.HEAD - TR.PAD
    const colX = c => (dir > 0 ? px + TR.PAD + c * (TR.COLW + TR.GAPX) : px + W - TR.PAD - TR.COLW - c * (TR.COLW + TR.GAPX))
    const nodes = items.map(it => ({
      key: `${goalIdx}:${it.pStr}`,
      goal: goalIdx,
      path: it.pStr,
      parentKey: `${goalIdx}:${it.parentPathStr}`,
      node: it.n,
      parent: it.parent,
      col: it.col,
      depth: anchor.depth + 1 + it.col,
      x: colX(it.col),
      y: top + it.y * TR.ROWH,
      w: TR.COLW,
      h: TR.NH,
    }))
    const at = new Map(nodes.map(n => [n.key, n]))
    const links = nodes.map(n => {
      const p = at.get(n.parentKey)
      const y2 = n.y + n.h / 2
      const x2 = dir > 0 ? n.x : n.x + n.w
      return p
        ? { x1: dir > 0 ? p.x + p.w : p.x, y1: p.y + p.h / 2, x2, y2, col: n.col }
        : { x1: anchor.ex, y1: anchor.y, x2, y2, col: 0 }
    })
    const cols = Array.from({ length: maxCol + 1 }, (_, c) => ({ x: colX(c), depth: anchor.depth + 1 + c }))
    return { nodes, links, cols, panel: { x: px, y: py, w: W, h: H }, dir, root: rootNode, goal: goalIdx, basePath }
  }

  const button = (action, label, attributes = '') => `<button type="button" data-qg="${action}"${attributes ? ' ' + attributes : ''}>${label}</button>`
  const themeKey = 'quality-goal:theme'
  function themePreference() {
    try {
      return localStorage.getItem(themeKey) === 'dark' ? 'dark' : 'light'
    } catch {
      return 'light'
    }
  }

  let uidSeq = 0

  class QualityGoalGraph extends HTMLElement {
    constructor() {
      super()
      this.svgPrefix = 'qg-cx-' + (++uidSeq)
      this.rows = []
      this.explicitContext = null
      this.cam = { k: 1, tx: 0, ty: 0 }
      this.autoFit = true
      this.treeRoot = null
      this.treeData = null
      this.popDraft = null
      this.searchQuery = ''
      this.searchOpen = false
      this.searchActiveIdx = -1
      this.currentSearchItems = []
      this.searchMatch = null
      this.exportMenuOpen = false

      this.onClick = this.onClick.bind(this)
      this.onChange = this.onChange.bind(this)
      this.onInput = this.onInput.bind(this)
      this.onDocClick = this.onDocClick.bind(this)
      this.onKey = event => {
        if (!this.isConnected || !this.offsetWidth) return
        if (this.querySelector?.('dialog[open]') || root.document?.querySelector?.('dialog[open]')) return
        const active = root.document?.activeElement
        const inField = active && (/^(INPUT|TEXTAREA|SELECT)$/.test(active.tagName) || active.isContentEditable)
        if (event.key === '/' && !inField && !event.metaKey && !event.ctrlKey && !event.altKey) {
          const input = this.querySelector?.('.qg-search-input')
          if (input) {
            event.preventDefault()
            input.focus?.({ preventScroll: true })
            return
          }
        }
        if ((event.key === 't' || event.key === 'T') && !this.readOnly && !inField && !event.metaKey && !event.ctrlKey && !event.altKey) {
          this.toggleTheme(this.querySelector?.('.vthm'))
          return
        }
        if (event.target?.matches?.('.qg-search-input')) {
          if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
            event.preventDefault()
            if (!this.searchOpen) this.searchOpen = true
            if (!Array.isArray(this.currentSearchItems) || !this.currentSearchItems.length) {
              this.currentSearchItems = this.searchItems(this.searchQuery)
            }
            const len = this.currentSearchItems.length
            if (len) {
              const delta = event.key === 'ArrowDown' ? 1 : -1
              this.searchActiveIdx = this.searchActiveIdx < 0
                ? (delta > 0 ? 0 : len - 1)
                : (this.searchActiveIdx + delta + len) % len
            }
            this.renderSearchMenu()
            this.querySelector?.('.qg-search-opt.is-active')?.scrollIntoView?.({ block: 'nearest' })
            return
          }
          if (event.key === 'Enter') {
            event.preventDefault()
            if (!Array.isArray(this.currentSearchItems) || !this.currentSearchItems.length) {
              this.currentSearchItems = this.searchItems(this.searchQuery)
            }
            const idx = this.searchActiveIdx >= 0 ? this.searchActiveIdx : 0
            if (this.currentSearchItems[idx]) this.pickSearchItem(this.currentSearchItems[idx])
            return
          }
          if (event.key === 'Escape') {
            event.preventDefault()
            if (this.searchOpen) {
              this.searchOpen = false
              this.searchActiveIdx = -1
              this.renderSearchMenu()
            } else if (this.searchQuery || this.searchMatch) {
              this.clearSearch()
            }
            return
          }
        }
        if (event.key === 'Enter' && event.target?.matches?.('.cx-pop input')) {
          event.preventDefault()
          try {
            if (this.popDraft?.kind === 'hub') this.saveHubEdit()
            else if (this.popDraft) this.saveEdit(false, false)
          } catch (e) {
            this.message(e.message)
          }
          return
        }
        if (event.key === 'Escape') {
          if (this.searchOpen) {
            event.preventDefault()
            this.searchOpen = false
            this.searchActiveIdx = -1
            this.renderSearchMenu()
          } else if (this.popDraft || this.selection) {
            event.preventDefault()
            this.closePop()
          } else if (this.treeRoot) {
            event.preventDefault()
            this.treeRoot = null
            this.autoFit = true
            this.render()
          } else if (this.searchMatch) {
            event.preventDefault()
            this.clearSearch()
          } else if (this.edit && !this.readOnly && !inField) {
            event.preventDefault()
            this.edit = false
            this.autoFit = true
            this.render()
          }
        }
      }
      this.onStorage = event => {
        if (this.readOnly && (event.key === null || event.key === this.storageKey || event.key?.startsWith(this.legacyPrefix))) this.load()
      }
    }

    get context() {
      return this._context || this.explicitContext
    }

    set context(value) {
      this.explicitContext = value || null
      if (this.isConnected) this.load()
    }

    set requirements(value) {
      this.rows = Array.isArray(value) ? value : []
      if (this.isConnected) this.load()
    }

    get readOnly() {
      return this.dataset.presentation === 'results'
    }

    resultsThemeHost() {
      const parent = this.parentElement
      if (parent?.closest) {
        return parent.closest('.results-portal-shell, [data-flc-theme], [data-theme]')
      }
      const host = this.closest?.('.results-portal-shell')
      return host && host !== this ? host : null
    }

    isResultsDark(host = this.resultsThemeHost()) {
      if (!host) return false
      if (host.classList?.contains?.('results-portal-shell') || host.matches?.('.results-portal-shell')) {
        return host.dataset?.theme !== 'light'
      }
      return host.dataset?.theme === 'dark' || host.dataset?.flcTheme === 'dark'
    }

    isDark() {
      if (this.readOnly) {
        const host = this.resultsThemeHost()
        if (host) return this.isResultsDark(host)
      }
      return this.dataset.theme === 'dark'
    }

    TH() {
      return this.isDark() ? THS.dark : THS.light
    }

    connectedCallback() {
      if (Object.hasOwn(this, 'context')) {
        const ctx = this.context
        delete this.context
        this.explicitContext = ctx || null
      }
      if (Object.hasOwn(this, 'requirements')) {
        const rows = this.requirements
        delete this.requirements
        this.rows = rows
      }
      this.addEventListener('click', this.onClick)
      this.addEventListener('change', this.onChange)
      this.addEventListener('input', this.onInput)
      root.document?.addEventListener?.('click', this.onDocClick)
      root.addEventListener('storage', this.onStorage)
      root.addEventListener('keydown', this.onKey)

      if (this.readOnly) {
        const host = this.resultsThemeHost()
        this.syncResultsTheme(host)
        if (host && typeof root.MutationObserver === 'function') {
          this.themeObserver = new root.MutationObserver(() => {
            const prev = this.dataset.theme
            this.syncResultsTheme(host)
            if (this.dataset.theme !== prev && this.isConnected) this.render()
          })
          this.themeObserver.observe(host, { attributes: true, attributeFilter: ['data-theme', 'data-flc-theme'] })
        }
      } else if (root.MajorGraphPresentation) {
        this.stopTheme = root.MajorGraphPresentation.listen(value => {
          const next = value === 'dark' ? 'dark' : 'light'
          const changed = this.dataset.theme && this.dataset.theme !== next
          this.dataset.theme = next
          if (changed && this.goals) this.render()
        })
      } else {
        this.dataset.theme = themePreference()
      }

      if (typeof root.ResizeObserver === 'function') {
        this.resizer = new root.ResizeObserver(() => {
          if (this.goals?.length && this.lay) {
            if (this.autoFit) this.fit(false)
            else this.placePop()
          }
        })
        this.resizer.observe(this)
      }
      this.load()
    }

    disconnectedCallback() {
      clearTimeout(this.toastTimer)
      clearTimeout(this.enterTimer)
      if (this.enterFrame) root.cancelAnimationFrame?.(this.enterFrame)
      this.enterFrame = 0
      this.unbindStageDrag?.()
      this.resizer?.disconnect()
      this.themeObserver?.disconnect()
      this.themeObserver = null
      this.closeDialog()
      this.removeEventListener('click', this.onClick)
      this.removeEventListener('change', this.onChange)
      this.removeEventListener('input', this.onInput)
      root.document?.removeEventListener?.('click', this.onDocClick)
      root.removeEventListener('storage', this.onStorage)
      root.removeEventListener('keydown', this.onKey)
      this.stopTheme?.()
    }

    syncResultsTheme(host = this.resultsThemeHost()) {
      const dark = this.isResultsDark(host)
      this.dataset.theme = dark ? 'dark' : 'light'
    }

    toggleTheme(originBtn) {
      if (this.readOnly) return
      const next = this.isDark() ? 'light' : 'dark'
      if (root.MajorGraphPresentation) {
        root.MajorGraphPresentation.set(next, this, originBtn)
      } else {
        this.dataset.theme = next
        try {
          localStorage.setItem(themeKey, next)
        } catch {}
        this.render()
      }
    }

    toast(text) {
      const el = this.querySelector?.('.cx-toast')
      if (!el) return
      if (!text) {
        el.classList.remove('on')
        return
      }
      el.textContent = text
      el.classList.add('on')
      clearTimeout(this.toastTimer)
      this.toastTimer = setTimeout(() => el.classList.remove('on'), 2400)
    }

    onDocClick(event) {
      if (this.exportMenuOpen && !event.target?.closest?.('.qg-export-wrap')) {
        this.closeExportMenu()
      }
      if (this.searchOpen && !event.target?.closest?.('.qg-search')) {
        this.searchOpen = false
        this.searchActiveIdx = -1
        this.renderSearchMenu()
      }
    }

    closeExportMenu() {
      this.exportMenuOpen = false
      this.querySelector?.('.qg-export-menu')?.remove()
      this.querySelector?.('[data-qg="toggle-export"]')?.setAttribute('aria-expanded', 'false')
    }

    toggleExportMenu() {
      const wrap = this.querySelector?.('.qg-export-wrap')
      if (!wrap) return
      const trigger = wrap.querySelector('[data-qg="toggle-export"]')
      if (trigger?.getAttribute('aria-busy') === 'true') return
      this.exportMenuOpen = !this.exportMenuOpen
      wrap.querySelector('.qg-export-menu')?.remove()
      trigger?.setAttribute('aria-expanded', String(this.exportMenuOpen))
      const status = wrap.querySelector('.qg-export-status')
      if (status && this.exportMenuOpen) status.textContent = ''
      if (!this.exportMenuOpen) return
      wrap.insertAdjacentHTML(
        'beforeend',
        '<div class="qg-export-menu" role="menu" aria-label="导出选项">' +
          '<button type="button" class="qg-export-item" data-qg="export-screenshot" role="menuitem"><span class="qg-export-item-icon">' +
          ICONS.image +
          '</span><span><strong>当前状态导出</strong><small>导出当前图谱视图为 PNG 图片</small></span></button>' +
          '<button type="button" class="qg-export-item" data-qg="export-template" role="menuitem"><span class="qg-export-item-icon">' +
          ICONS.imp +
          '</span><span><strong>数据模板导出</strong><small>导出当前图谱数据为 Excel 工作簿</small></span></button>' +
          '</div>',
      )
    }

    exportTemplateData() {
      const trigger = this.querySelector?.('[data-qg="toggle-export"]')
      if (!this.goals?.length || trigger?.getAttribute('aria-busy') === 'true') return
      this.closeExportMenu()
      const status = this.querySelector?.('.qg-export-status')
      try {
        if (!root.XLSX) throw new Error('Excel 组件未加载，请刷新后重试。')
        const major = String(this.context?.major || '').trim().replace(/[\\/:*?"<>|\u0000-\u001f]/g, '_')
        root.XLSX.writeFile(model.workbook(root.XLSX, this.goals, this.activeHub()), (major ? major + '-' : '') + '素质目标图谱.xlsx')
        if (status) status.textContent = ''
      } catch (error) {
        if (status) status.textContent = error?.message || '图谱数据导出失败，请重试。'
      }
    }

    async exportCurrentScreenshot() {
      const stage = this.querySelector?.('.qg-work') || this.querySelector?.('.cx-stage')
      const trigger = this.querySelector?.('[data-qg="toggle-export"]')
      if (!stage || !this.goals?.length || trigger?.getAttribute('aria-busy') === 'true') return
      this.closeExportMenu()
      trigger?.setAttribute('aria-busy', 'true')
      const label = trigger?.querySelector('span')
      if (label) label.textContent = '导出中…'
      const status = this.querySelector?.('.qg-export-status')
      if (status) status.textContent = ''
      const major = String(this.context?.major || '').trim().replace(/[\\/:*?"<>|\u0000-\u001f]/g, '_')
      const filename = (major ? major + '-' : '') + '素质目标图谱'
      try {
        const capture = root.loadKnowledgeDomainScreenshot ? await root.loadKnowledgeDomainScreenshot() : root.html2canvas
        if (!capture) throw new Error('图片导出组件未加载，请刷新后重试。')
        const width = Math.max(1, stage.clientWidth || stage.offsetWidth || 1200)
        const height = Math.max(1, stage.clientHeight || stage.offsetHeight || 720)
        const scale = Math.min(2, 16384 / width, 16384 / height, Math.sqrt(32000000 / (width * height)))
        const canvas = await capture(stage, {
          logging: false,
          width,
          height,
          scale,
          ignoreElements: el =>
            el?.classList?.contains('cx-zoom') ||
            el?.classList?.contains('cx-editbar') ||
            el?.classList?.contains('cx-toast'),
          onclone(cloneDocument, cloned) {
            const modernColor = /\b(?:color|(?:ok)?(?:lab|lch)|hwb)\([^()]*\)/gi
            const colorProperties = [
              'color',
              'background-color',
              'background-image',
              'border-top-color',
              'border-right-color',
              'border-bottom-color',
              'border-left-color',
              'text-decoration-color',
              '-webkit-text-stroke-color',
              'box-shadow',
              'text-shadow',
              'fill',
              'stroke',
            ]
            const pixel = cloneDocument.createElement('canvas')
            pixel.width = pixel.height = 1
            const sampler = pixel.getContext('2d', { willReadFrequently: true })
            const colors = new Map()
            const legacyColor = value => {
              if (!colors.has(value)) {
                sampler.clearRect(0, 0, 1, 1)
                sampler.fillStyle = value
                sampler.fillRect(0, 0, 1, 1)
                const [r, g, b, alpha] = sampler.getImageData(0, 0, 1, 1).data
                colors.set(value, `rgba(${r}, ${g}, ${b}, ${alpha / 255})`)
              }
              return colors.get(value)
            }
            for (const element of cloned.querySelectorAll('*')) {
              element.style.transitionProperty = 'none'
              const style = cloneDocument.defaultView?.getComputedStyle?.(element)
              if (!style) continue
              for (const property of colorProperties) {
                const value = style.getPropertyValue(property)
                if (!value || !modernColor.test(value)) continue
                modernColor.lastIndex = 0
                const compatible = value.replace(modernColor, legacyColor)
                if (compatible !== value) element.style.setProperty(property, compatible)
              }
            }
          },
        })
        if (root.PortraitCompetencyMapExport?.downloadCanvasPng) {
          await root.PortraitCompetencyMapExport.downloadCanvasPng(canvas, filename)
        } else {
          const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/png'))
          if (!blob) throw new Error('图谱图片生成失败')
          const url = root.URL.createObjectURL(blob)
          const link = root.document.createElement('a')
          link.href = url
          link.download = filename + '.png'
          root.document.body.appendChild(link)
          try {
            link.click()
          } finally {
            link.remove()
            root.setTimeout(() => root.URL.revokeObjectURL(url), 60000)
          }
        }
      } catch (error) {
        if (status) status.textContent = error?.message || '图谱导出失败，请重试'
      } finally {
        if (label) label.textContent = '导出'
        trigger?.setAttribute('aria-busy', 'false')
      }
    }

    load() {
      this.closeDialog()
      this._context = this.explicitContext || root.KnowledgeDomainContext.build(new URL(location.href))
      this.storageKey = 'quality-goal:v2:' + this._context.scope
      this.legacyPrefix = 'quality-goal:v1:' + this._context.scope + ':'
      this.original = this.sourceGoals()
      this.goals = this.original
      this.basis = null
      this.hub = null
      this.history = []
      this.autoFit = true
      this.layout = 'pillars'
      this.depth = model.maxDepth
      this.expanded = new Set()
      this.treeRoot = null
      this.treeData = null
      this.edit = false
      this.selection = null
      this.popDraft = null
      this.searchQuery = ''
      this.searchMatch = null
      this.notice = ''
      this.saved = null
      try {
        this.saved = localStorage.getItem(this.storageKey)
        if (this.saved !== null) {
          const { goals, basis, hub } = JSON.parse(this.saved)
          this.goals = model.normalize(goals)
          this.basis = basis || null
          this.hub = this.normalizeHub(hub)
        }
        if (this._context.scope && localStorage.getItem(this.storageKey + ':view') === 'levels') {
          this.layout = 'levels'
        }
      } catch {
        this.notice = '未能读取已保存的素质图谱。'
      }
      this.firstFit = true
      this.render(null, { fresh: true })
    }

    defaultHub() {
      const rawMajor = String(this.getAttribute?.('major-name') || this.context?.major || '').trim()
      const majorLabel = rawMajor ? (rawMajor.endsWith('专业') ? rawMajor : rawMajor + '专业') : ''
      return {
        title: '立德树人',
        subtitle: (majorLabel ? majorLabel + ' · ' : '') + '素质目标体系',
        foundation: '以社会主义核心价值观为引领',
      }
    }

    normalizeHub(value) {
      if (!value || typeof value !== 'object') return null
      const title = String(value.title ?? '').trim()
      const subtitle = String(value.subtitle ?? '').trim()
      const foundation = String(value.foundation ?? '').trim()
      if (title.length > 60 || subtitle.length > 120 || foundation.length > 120) {
        throw new Error('总目标或价值底座文案超出长度限制。')
      }
      const defaults = this.defaultHub()
      const next = {
        title: title || defaults.title,
        subtitle,
        foundation: foundation || defaults.foundation,
      }
      if (next.title === defaults.title && next.subtitle === defaults.subtitle && next.foundation === defaults.foundation) {
        return null
      }
      return next
    }

    activeHub() {
      const defaults = this.defaultHub()
      if (!this.hub) return defaults
      return {
        title: this.hub.title || defaults.title,
        subtitle: this.hub.subtitle ?? defaults.subtitle,
        foundation: this.hub.foundation || defaults.foundation,
      }
    }

    sourceGoals() {
      const isBio = String(this._context?.major || '').trim().replace(/专业$/, '') === '生物制造'
      const activeRows =
        isBio && typeof root.QualityGoalBioRequirements === 'function' && !this.hasAttribute?.('embed-scroll')
          ? root.QualityGoalBioRequirements()
          : this.rows.length
            ? this.rows
            : isBio && root.FutureLearningCenterData?.qualityRequirementItems
              ? root.FutureLearningCenterData.qualityRequirementItems
              : []
      const hasInlinePoints = activeRows.some(row => Array.isArray(row?.points) && row.points.length)
      if (!this._context?.ownCatalogue && !hasInlinePoints) return []
      const used = new Set()
      return activeRows.flatMap(row => {
        const title = row.text?.match(/^素质要求[：:]\s*(.+)$/)?.[1]
        if (!title) return []
        const quote = Array.isArray(row.children) ? row.children.join('\n') : ''
        let edit
        try {
          edit = JSON.parse(localStorage.getItem(this.legacyPrefix + row.code) || 'null')
        } catch {}
        const renamed = typeof edit?.title === 'string' && edit.title.trim()
        const hasPractice = typeof edit?.practice === 'string'
        const preferredName = renamed || title
        const name = used.has(preferredName) ? preferredName + '（' + row.code + '）' : preferredName
        used.add(name)
        let points
        if (Array.isArray(row.points) && row.points.length) {
          points = structuredClone(row.points)
        } else {
          points = root.QualityGoalPractices(row.code)
        }
        if (hasPractice && edit.practice) points.push({ name: '实践表现建议', description: edit.practice })
        return [{ name, description: quote, points }]
      })
    }

    persist(goals, basis = this.basis, record = true, hub = this.hub) {
      const valid = model.normalize(goals)
      const validHub = this.normalizeHub(hub)
      if (localStorage.getItem(this.storageKey) !== this.saved) throw new Error('图谱已在其他页面更新，请刷新后再保存。')
      const next = JSON.stringify({ goals: valid, basis, ...(validHub ? { hub: validHub } : {}) })
      try {
        localStorage.setItem(this.storageKey, next)
      } catch {
        throw new Error('浏览器未能保存，请检查可用存储空间后重试。')
      }
      if (record) {
        this.history.push({ goals: this.goals, basis: this.basis, hub: this.hub })
        if (this.history.length > 60) this.history.shift()
      }
      this.saved = next
      this.goals = valid
      this.basis = basis
      this.hub = validHub
    }

    hasGraphData() {
      return Array.isArray(this.goals) && this.goals.length > 0
    }

    emitDataState() {
      if (typeof this.dispatchEvent !== 'function' || typeof root.CustomEvent !== 'function') return
      this.dispatchEvent(
        new root.CustomEvent('engine-graph-state-change', {
          bubbles: true,
          composed: true,
          detail: { hasData: this.hasGraphData() },
        }),
      )
    }

    initializeData() {
      if (this.readOnly || !this.hasGraphData()) return
      this.persist([], null, false, null)
      this.history = []
      this.edit = false
      this.selection = null
      this.popDraft = null
      this.treeRoot = null
      this.treeData = null
      this.expanded = new Set()
      this.searchQuery = ''
      this.searchMatch = null
      this.autoFit = true
      this.notice = ''
      this.closeDialog()
      this.render()
    }

    fillData() {
      if (this.readOnly || this.hasGraphData()) return
      try {
        if (this.storageKey) localStorage.removeItem(this.storageKey)
      } catch {}
      this.load()
    }

    nodeKey(i, path) {
      return i + ':' + path
    }

    isExpanded(i, path) {
      return this.expanded.has(this.nodeKey(i, path))
    }

    expandAncestors(i, path) {
      const parts = pathParts(path)
      for (let idx = 1; idx < parts.length; idx++) {
        this.expanded.add(this.nodeKey(i, parts.slice(0, idx).join('.')))
      }
    }

    searchItems(rawQuery) {
      const q = String(rawQuery || '').trim().toLowerCase()
      if (!Array.isArray(this.goals) || !this.goals.length) return []
      if (!q) {
        return this.goals.map((goal, i) => ({
          kind: 'goal',
          tag: '素质目标',
          label: goal.name,
          meta: model.stats([goal]).count + ' 个素质点',
          goal: i,
          point: null,
          depth: 0,
          color: QR,
        }))
      }
      const prefixMatches = []
      const bodyMatches = []
      this.goals.forEach((goal, i) => {
        const goalCount = model.stats([goal]).count
        const goalIdx = String(goal.name || '').toLowerCase().indexOf(q)
        if (goalIdx !== -1) {
          const entry = {
            kind: 'goal',
            tag: '素质目标',
            label: goal.name,
            meta: goalCount + ' 个素质点',
            goal: i,
            point: null,
            depth: 0,
            color: QR,
          }
          ;(goalIdx === 0 ? prefixMatches : bodyMatches).push(entry)
        }
        model.visit(goal.points, (point, pathArr) => {
          const hitIdx = String(point.name || '').toLowerCase().indexOf(q)
          if (hitIdx === -1) return
          const entry = {
            kind: 'point',
            tag: pathArr.length === 1 ? '素质点' : pathArr.length + ' 级素质点',
            label: point.name,
            meta: goal.name,
            goal: i,
            point: pathArr.join('.'),
            depth: pathArr.length,
            color: QR,
          }
          ;(hitIdx === 0 ? prefixMatches : bodyMatches).push(entry)
        })
      })
      const byDepth = (a, b) => a.depth - b.depth
      prefixMatches.sort(byDepth)
      bodyMatches.sort(byDepth)
      return [...prefixMatches, ...bodyMatches].slice(0, 60)
    }

    highlightMatchText(text, query) {
      const str = String(text ?? '')
      const q = String(query || '').trim()
      if (!q) return escape(str)
      const lower = str.toLowerCase()
      const lowerQ = q.toLowerCase()
      let out = ''
      let cursor = 0
      while (cursor < str.length) {
        const idx = lower.indexOf(lowerQ, cursor)
        if (idx === -1) {
          out += escape(str.slice(cursor))
          break
        }
        if (idx > cursor) out += escape(str.slice(cursor, idx))
        out += `<mark>${escape(str.slice(idx, idx + q.length))}</mark>`
        cursor = idx + q.length
      }
      return out
    }

    syncSearchInputUI() {
      const input = this.querySelector?.('.qg-search-input')
      if (input && input.value !== this.searchQuery) input.value = this.searchQuery
      const clearBtn = this.querySelector?.('.qg-search-clear')
      if (clearBtn) clearBtn.hidden = !(this.searchQuery || this.searchMatch)
      const combo = this.querySelector?.('.qg-search')
      if (combo) combo.setAttribute?.('aria-expanded', String(Boolean(this.searchOpen)))
    }

    renderSearchMenu() {
      this.syncSearchInputUI()
      const menu = this.querySelector?.('.qg-search-menu')
      if (!menu) return
      const results = this.searchItems(this.searchQuery)
      this.currentSearchItems = results
      if (!this.searchOpen) {
        menu.hidden = true
        return
      }
      menu.hidden = false
      if (!results.length) {
        menu.innerHTML = '<div class="qg-search-empty" role="status">未找到匹配的素质</div>'
        return
      }
      const activeIdx = this.searchActiveIdx >= 0 && this.searchActiveIdx < results.length ? this.searchActiveIdx : -1
      this.searchActiveIdx = activeIdx
      menu.innerHTML = results
        .map(
          (item, idx) =>
            `<button type="button" class="qg-search-opt${idx === activeIdx ? ' is-active' : ''}" role="option" aria-selected="${idx === activeIdx}" data-qg="search-pick" data-idx="${idx}" title="${escape(item.label + (item.meta ? ' · ' + item.meta : ''))}">` +
            `<span class="qg-search-tag" style="--tag-c:${item.color || QR}">${escape(item.tag)}</span>` +
            `<span class="qg-search-label">${this.highlightMatchText(item.label, this.searchQuery)}</span>` +
            (item.meta ? `<span class="qg-search-meta">${escape(item.meta)}</span>` : '') +
            `</button>`,
        )
        .join('')
    }

    bindSearchEvents() {
      const input = this.querySelector?.('.qg-search-input')
      const menu = this.querySelector?.('.qg-search-menu')
      if (input) {
        const open = () => {
          this.searchOpen = true
          this.searchActiveIdx = -1
          this.renderSearchMenu()
        }
        input.addEventListener?.('focus', open)
        input.addEventListener?.('click', open)
      }
      if (menu) {
        menu.addEventListener?.('mousedown', event => {
          if (event.target?.closest?.('[data-qg="search-pick"]')) event.preventDefault()
        })
      }
      this.syncSearchInputUI()
    }

    pickSearchItem(item) {
      if (!item || !this.goals[item.goal]) return
      this.searchOpen = false
      this.searchActiveIdx = -1
      this.searchQuery = item.label
      this.searchMatch = { goal: item.goal, point: item.point }
      let treeOpened = false
      if (item.point !== null) {
        const parts = pathParts(item.point)
        if (this.layout === 'levels') {
          this.depth = Math.max(this.depth, parts.length)
        } else {
          this.expandAncestors(item.goal, item.point)
          const l1 = String(parts[0])
          if (parts.length > 1 || nodeAt(this.goals[item.goal], l1)?.children?.length) {
            treeOpened = !this.treeRoot || this.treeRoot.goal !== item.goal || this.treeRoot.point !== l1
            this.treeRoot = { goal: item.goal, point: l1 }
          } else if (this.treeRoot) {
            this.treeRoot = null
          }
        }
      } else if (this.treeRoot) {
        this.treeRoot = null
      }
      this.popDraft = null
      this.selection = this.edit ? null : { goal: item.goal, point: item.point }
      this.render(null, { preserveView: !treeOpened, anim: treeOpened, treeAnim: treeOpened, scrollToAnchor: true })
    }

    clearSearch() {
      this.searchQuery = ''
      this.searchMatch = null
      this.searchOpen = false
      this.searchActiveIdx = -1
      this.selection = null
      this.treeRoot = null
      this.autoFit = true
      this.render(null, { preserveView: true })
    }

    /* ---------- SVG Defs, Legend, Architecture & Side Tree ---------- */
    defsMarkup() {
      const TH = this.TH()
      const shA = a => Math.min(0.62, a * TH.shK)
      const p = this.svgPrefix
      return (
        `<linearGradient id="${p}-red" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d03a40"/><stop offset="1" stop-color="#a8242a"/></linearGradient>` +
        `<linearGradient id="${p}-cap" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#cb343a"/><stop offset="1" stop-color="#a32228"/></linearGradient>` +
        `<linearGradient id="${p}-shaft" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${TH.shaft[0]}"/><stop offset=".3" stop-color="${TH.shaft[1]}"/><stop offset=".72" stop-color="${TH.shaft[2]}"/><stop offset="1" stop-color="${TH.shaft[3]}"/></linearGradient>` +
        `<linearGradient id="${p}-gl" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${QG}" stop-opacity="0"/><stop offset=".5" stop-color="${QG}"/><stop offset="1" stop-color="${QG}" stop-opacity="0"/></linearGradient>` +
        `<filter id="${p}-sh" x="-20%" y="-20%" width="140%" height="160%"><feDropShadow dx="0" dy="5" stdDeviation="6" flood-color="${TH.dk ? TH.shC : '#7a1a1f'}" flood-opacity="${shA(0.2)}"/></filter>` +
        `<filter id="${p}-tsh" x="-10%" y="-10%" width="120%" height="130%"><feDropShadow dx="0" dy="10" stdDeviation="12" flood-color="${TH.dk ? TH.shC : '#2a3a8a'}" flood-opacity="${shA(0.16)}"/></filter>` +
        `<linearGradient id="${p}-card" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${TH.card}" stop-opacity="${TH.qCardA[0]}"/><stop offset="1" stop-color="${TH.card}" stop-opacity="${TH.qCardA[1]}"/></linearGradient>` +
        `<linearGradient id="${p}-head" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#c8363d" stop-opacity="${TH.qHeadA[0]}"/><stop offset="1" stop-color="#c8363d" stop-opacity="${TH.qHeadA[1]}"/></linearGradient>`
      )
    }

    legendMarkup() {
      const TH = this.TH()
      const mix = (hex, t) => blend(hex, TH.base, t)
      const tc = (l, d) => (TH.dk ? d : l)
      const ico1 = `<svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><rect x="2" y="1" width="12" height="4" rx="1" fill="${QR}"/><rect x="2" y="1" width="12" height="1" fill="${QG}"/><rect x="4.5" y="5" width="7" height="7.8" fill="${tc('#f4f6fa', TH.shaft[1])}" stroke="${tc('#d5dbe8', TH.shaftLine)}" stroke-width=".8"/><rect x="3" y="12.8" width="10" height="2" rx=".5" fill="${tc('#d9dfea', TH.base1)}"/></svg>`
      const ico2 = `<svg width="18" height="14" viewBox="0 0 18 14" aria-hidden="true"><rect x=".5" y=".5" width="17" height="13" rx="3.5" fill="${TH.card}" stroke="${tc('#ecd3d5', mix(QR, 0.62))}"/><rect x="2.5" y="2.5" width="13" height="9" rx="2" fill="${tc('#f8e4e5', mix(QR, 0.76))}"/><rect x="2.5" y="2.5" width="1.8" height="9" rx=".9" fill="${QR}"/></svg>`
      const ico3 = `<svg width="22" height="14" viewBox="0 0 22 14" aria-hidden="true"><rect x=".5" y="1" width="8" height="5" rx="1.5" fill="${TH.card}" stroke="${tc('#c9d3ea', TH.dash)}"/><rect x="13" y="1" width="8.5" height="5" rx="1.5" fill="${TH.card}" stroke="${tc('#c9d3ea', TH.dash)}"/><rect x="13" y="8" width="8.5" height="5" rx="1.5" fill="${TH.card}" stroke="${tc('#c9d3ea', TH.dash)}"/><path d="M8.5 3.5h4.5M10.5 3.5c0 7 2.5 7 2.5 7" fill="none" stroke="${tc('#9fb0d6', TH.mute)}"/></svg>`
      return (
        `<span class="lg">${ico1}素质目标</span>` +
        `<span class="lg">${ico2}素质点</span>` +
        `<span class="lg">${ico3}下级（每列一级）</span>` +
        `<span class="nt"><b>四梁八柱</b>：屋檐是总目标，每根立柱是一个素质目标，柱上的卡片是素质点；点击带数字的卡片，下级素质点按层级展开</span>`
      )
    }

    lvStyle(d) {
      const TH = this.TH()
      const mix = (hex, t) => blend(hex, TH.base, t)
      const tc = (l, dk) => (TH.dk ? dk : l)
      return [
        null,
        { fill: tc('#fdf5f5', mix(QR, 0.86)), stroke: tc('#e9cfd1', mix(QR, 0.6)), bar: QR, bw: 4, fs: 13, fw: 600, ink: tc('#3a1c20', TH.qInk) },
        { fill: TH.card, stroke: tc('#eedcdd', mix(QR, 0.74)), bar: mix(QR, 0.28), bw: 3.5, fs: 12.5, fw: 500, ink: tc('#26314f', TH.ink1) },
        { fill: TH.card, stroke: tc('#e4e8f1', TH.line), bar: mix(QR, 0.48), bw: 3, fs: 12, fw: 400, ink: TH.ink2 },
        { fill: TH.card, stroke: tc('#e6e9f1', TH.line), bar: mix(QR, 0.62), bw: 2.5, fs: 12, fw: 400, ink: tc('#3a4562', TH.ink2) },
        { fill: TH.card, stroke: tc('#dfe4ee', TH.line), bar: mix(QR, 0.72), bw: 2, fs: 11.5, fw: 400, ink: TH.ink3, dash: true },
        { fill: TH.card, stroke: tc('#e3e7f0', TH.line), bar: mix(QR, 0.78), bw: 2, fs: 11.5, fw: 400, ink: TH.ink3, dash: true },
      ][clamp(d, 1, 6)]
    }

    activeSelectionKey() {
      const s = this.popDraft || this.selection
      if (!s) return ''
      if (s.kind === 'hub' || s.goal === null) return s.anchor === 'foundation' || s.focusField === 'foundation' ? 'foundation' : 'hub'
      const gi = s.i !== undefined ? s.i : s.goal
      const pt = s.path !== undefined ? s.path : s.point
      if (pt === null || pt === undefined || pt === '') return `g:${gi}`
      return `${gi}:${pt}`
    }

    buildPillarsSvg() {
      const TH = this.TH()
      const mix = (hex, t) => blend(hex, TH.base, t)
      const lit = (hex, t = 0.3) => (TH.dk ? blend(hex, TH.ink0, t) : hex)
      const tc = (l, dk) => (TH.dk ? dk : l)
      const cardA = a => `rgba(${TH.cardRGB},${a})`
      const pfx = this.svgPrefix

      const LVV = this.layout === 'levels'
      const L = pillarLayout(this.goals, this.edit && !this.readOnly, LVV ? this.depth : 1)
      this.lay = L

      const W = L.TW
      const x0 = L.x0
      const bt = L.bannerY
      const bh = L.bannerH
      const fy = L.foundY
      const xa = x0 + W * 0.035
      const xb = x0 - 20
      const ins = 6
      const ban = roundPoly(
        [
          [xa, bt],
          [-xa, bt],
          [-xb, bt + bh],
          [xb, bt + bh],
        ],
        5,
      )
      const banIn = roundPoly(
        [
          [xa + ins, bt + ins],
          [-xa - ins, bt + ins],
          [-xb - ins * 1.5, bt + bh - ins],
          [xb + ins * 1.5, bt + bh - ins],
        ],
        3,
      )
      const corner = (x, y, sx, sy) =>
        `M${f1(x)},${f1(y + sy * 11)}V${f1(y)}H${f1(x + sx * 11)}M${f1(x + sx * 3.5)},${f1(y + sy * 11)}V${f1(y + sy * 3.5)}H${f1(x + sx * 11)}`
      const ci = ins + 6
      const hub = this.activeHub()
      const sub = hub.subtitle || ''
      const sw = sub ? tw(sub, 13) + 20 : 0
      const foundHalf = Math.max(186, Math.ceil(tw(hub.foundation, 21) / 2 + 24))
      const selKey = this.activeSelectionKey()

      const bg =
        `<g class="qg-finial"><path d="${star(0, 12, 11)}" fill="${QG}"/><path d="M-74,12H-20M20,12H74" stroke="url(#${pfx}-gl)" stroke-width="1.2"/></g>` +
        `<g class="cx-node hub qg-roof${selKey === 'hub' ? ' sel' : ''}" data-qg="hub" role="button" tabindex="0" aria-label="${escape(hub.title)}"><g class="cx-anim">` +
        `<path d="${ban}" fill="url(#${pfx}-red)" filter="url(#${pfx}-sh)"/><path d="${banIn}" fill="none" stroke="${QG}" stroke-width="1" opacity=".75"/>` +
        `<path d="${corner(xa + ci, bt + ci, 1, 1)}${corner(-xa - ci, bt + ci, -1, 1)}${corner(xb + ci * 1.6, bt + bh - ci, 1, -1)}${corner(-xb - ci * 1.6, bt + bh - ci, -1, -1)}" fill="none" stroke="${QG}" stroke-width="1.1" opacity=".85"/>` +
        `<text x="0" y="${sub ? bt + 43 : bt + 51}" text-anchor="middle" font-family='${SERIF}' font-size="30" font-weight="700" fill="#fff" letter-spacing="12">${escape(hub.title)}</text>` +
        (sub
          ? `<path d="M${f1(-sw / 2 - 46)},${bt + 61}H${f1(-sw / 2)}M${f1(sw / 2)},${bt + 61}H${f1(sw / 2 + 46)}" stroke="${G2}" stroke-width="1" opacity=".7"/>` +
            `<path d="M${f1(-sw / 2 - 50)},${bt + 61}l3,-3 3,3 -3,3zM${f1(sw / 2 + 50)},${bt + 61}l-3,-3 -3,3 3,3z" fill="${G2}" opacity=".85"/>` +
            `<text x="0" y="${bt + 65.5}" text-anchor="middle" font-size="13" fill="${G2}" letter-spacing="2">${escape(sub)}</text>`
          : '') +
        `</g></g>` +
        `<g class="qg-beam"><rect x="${f1(x0 - 12)}" y="${L.beamY}" width="${f1(W + 24)}" height="${L.beamH}" rx="2" fill="#a62329"/>` +
        `<rect x="${f1(x0 - 12)}" y="${L.beamY + 2.4}" width="${f1(W + 24)}" height="1" fill="url(#${pfx}-gl)"/></g>` +
        `<g class="cx-node hub qg-foundation${selKey === 'foundation' ? ' sel' : ''}" data-qg="foundation" role="button" tabindex="0" aria-label="${escape(hub.foundation)}"><g class="cx-anim">` +
        `<rect x="${f1(x0 - 22)}" y="${fy}" width="${f1(W + 44)}" height="42" rx="4" fill="url(#${pfx}-red)" filter="url(#${pfx}-sh)"/>` +
        `<rect x="${f1(x0 - 17)}" y="${fy + 5}" width="${f1(W + 34)}" height="32" rx="2" fill="none" stroke="${QG}" stroke-width=".9" opacity=".6"/>` +
        `<path d="${star(-foundHalf, fy + 21, 6.5)}" fill="${QG}"/><path d="${star(foundHalf, fy + 21, 6.5)}" fill="${QG}"/>` +
        `<text x="0" y="${fy + 27}" text-anchor="middle" font-family='${SERIF}' font-size="15" font-weight="600" fill="${G2}" letter-spacing="6">${escape(hub.foundation)}</text></g></g>` +
        `<g class="qg-foundation-steps"><rect x="${f1(x0 - 34)}" y="${fy + 42}" width="${f1(W + 68)}" height="8" rx="1.5" fill="${tc('#e2e7f0', TH.found1)}"/>` +
        `<rect x="${f1(x0 - 46)}" y="${fy + 50}" width="${f1(W + 92)}" height="7" rx="1.5" fill="${tc('#d7dde9', TH.found2)}"/></g>`

      const treeKey = !LVV && this.treeRoot ? `${this.treeRoot.goal}:${this.treeRoot.point}` : ''
      let nodes = ''

      L.pillars.forEach(p => {
        const PW = L.PW
        const sh = L.shaftH
        const cap = L.CAP
        const nm = p.core.name
        const two = tw(nm, 15) > PW - 22
        const lines = two ? wrap2(nm, Math.floor((PW - 20) / 14)) : [nm]
        const isSel = selKey === p.key
        const isTon = Boolean(treeKey && this.treeRoot.goal === p.ci)
        const dimmed = Boolean(this.searchMatch && this.searchMatch.goal !== p.ci)
        const capMatch = this.searchMatch?.goal === p.ci && this.searchMatch.point === null
        const cls =
          'cx-node cx-pillar' +
          (isSel ? ' sel' : '') +
          (isTon ? ' ton' : '') +
          (dimmed ? ' qg-pillar-dim' : '') +
          (capMatch ? ' is-search-match' : '')

        const pillarDelay = 85 + Math.min(p.ci, 10) * 48
        nodes +=
          `<g class="${cls}" data-qg="goal" data-goal="${p.ci}" data-core="${p.ci}" style="--qg-enter-delay:${pillarDelay}ms" transform="translate(${f1(p.x)},${f1(L.capY)})" role="button" tabindex="0" aria-pressed="${isSel}" aria-label="${escape('素质目标 ' + nm)}"><g class="cx-anim">` +
          `<rect x="9" y="${cap}" width="${PW - 18}" height="${sh}" fill="url(#${pfx}-shaft)" stroke="${tc('#e0e5ee', TH.shaftLine)}"/>` +
          (L.all ? '' : `<path d="M${f1(PW * 0.5)},${cap + 14}V${cap + sh - 6}" stroke="${tc('#eceff5', TH.shaftMid)}" stroke-width="1"/>`) +
          `<path d="M14,${cap}H${PW - 14}L${PW - 20},${cap + 8}H20Z" fill="#8e1c21"/>` +
          `<rect x="3" y="${cap + sh}" width="${PW - 6}" height="${L.BASE}" rx="1.5" fill="${tc('#dfe4ed', TH.base1)}"/>` +
          `<rect x="-1" y="${cap + sh + L.BASE - 4}" width="${PW + 2}" height="4" rx="1" fill="${tc('#cfd6e3', TH.base2)}"/>` +
          `<rect class="cap" x="0" y="0" width="${PW}" height="${cap}" rx="4" fill="url(#${pfx}-cap)" filter="url(#${pfx}-sh)"/>` +
          `<rect x="0" y="0" width="${PW}" height="3" rx="1.5" fill="${QG}"/>` +
          `<rect x="6" y="${cap - 6}" width="${PW - 12}" height="1" fill="url(#${pfx}-gl)"/>` +
          `<path d="M${f1(PW / 2 - 24)},17H${f1(PW / 2 - 13)}M${f1(PW / 2 + 13)},17H${f1(PW / 2 + 24)}" stroke="${QG}" stroke-width="1" opacity=".7"/>` +
          `<text x="${PW / 2}" y="21.5" text-anchor="middle" font-family='${SERIF}' font-size="12.5" font-weight="600" fill="${G2}">${CN_NUM[p.ci] || p.ci + 1}</text>` +
          `<text text-anchor="middle" font-family='${SERIF}' font-size="${two ? 14 : 15}" font-weight="700" fill="#fff" letter-spacing="1" transform="translate(${PW / 2},${two ? 46 : 47})">${tspans(lines, 16, two ? 4 : 0)}</text></g></g>`
      })

      const PQ = [
        null,
        { fill: TH.card, stroke: tc('#ead8d9', mix(QR, 0.7)), bar: QR, bw: 3.4, fs: 13.5, fw: 500, ink: tc('#2a2d40', TH.ink) },
        { fill: TH.card, stroke: tc('#eee1e2', mix(QR, 0.78)), bar: mix(QR, 0.35), bw: 2.6, fs: 12.5, fw: 400, ink: tc('#323a52', TH.ink2) },
        { fill: tc('#fbfbfd', TH.card), stroke: tc('#e7eaf2', TH.line), bar: mix(QR, 0.55), bw: 2, fs: 12, fw: 400, ink: tc('#46506b', TH.ink3) },
        { fill: cardA(0.75), stroke: tc('#e1e5ee', TH.line), bar: mix(QR, 0.7), bw: 2, fs: 11.5, fw: 400, ink: tc('#56607c', TH.ink3), dash: true },
      ]
      const TX = 7

      const plaqueIndexByCol = new Map()
      L.plaques.forEach(q => {
        const s = PQ[Math.min(q.depth, 4)]
        const k = L.all ? q.more : descCount(q.node)
        const open = treeKey === q.key
        const head = L.all && q.depth === 1
        const subRow = L.all && q.depth > 1
        const tx = q.depth === 1 ? 13 : subRow ? TX : 11
        const room = q.w - tx - (k ? 34 : subRow ? 5 : 8)
        const nw = f => tw(q.node.name, f)
        const fs = q.depth === 1 ? (nw(13.5) > room ? 12.5 : s.fs) : subRow && nw(s.fs) > room && nw(s.fs - 1) <= room ? s.fs - 1 : s.fs
        const nm = fitText(q.node.name, fs, room)
        const fill = open ? tc('#fdf4f4', mix(QR, 0.84)) : head ? `url(#${pfx}-head)` : subRow ? 'rgba(255,255,255,0)' : s.fill
        const stroke = open ? QR : head || subRow ? 'none' : s.stroke
        const isSel = selKey === q.key
        const isTon = open
        const dimmed = Boolean(this.searchMatch && this.searchMatch.goal !== q.ci)
        const ptMatch = this.searchMatch?.goal === q.ci && this.searchMatch.point === q.path
        const cls =
          'cx-node cx-plq' +
          (head ? ' head' : subRow ? ' sub' : '') +
          (isSel ? ' sel' : '') +
          (isTon ? ' ton' : '') +
          (dimmed ? ' qg-pillar-dim' : '') +
          (ptMatch ? ' is-search-match' : '')
        const idxInCol = plaqueIndexByCol.get(q.ci) || 0
        plaqueIndexByCol.set(q.ci, idxInCol + 1)
        const plaqueDelay = 140 + Math.min(q.ci, 10) * 48 + Math.min(idxInCol, 10) * 20

        nodes +=
          `<g class="${cls}" data-qg="point" data-goal="${q.ci}" data-point="${q.path}" data-core="${q.ci}" style="--qg-enter-delay:${plaqueDelay}ms" transform="translate(${f1(q.x)},${f1(q.y)})" role="button" tabindex="0" aria-pressed="${isSel}" aria-label="${escape(q.node.name)}"><g class="cx-anim">` +
          (nm !== q.node.name ? `<title>${escape(q.node.name)}</title>` : '') +
          (head ? `<rect class="pgc" x="${-L.CP[2]}" y="${-L.CP[0]}" width="${q.w + 2 * L.CP[2]}" height="${f1((q.gh || q.h) + L.CP[0] + L.CP[1])}" rx="8" fill="url(#${pfx}-card)" stroke="${QR}" stroke-opacity=".14"/>` : '') +
          `<rect class="pl" x="0" y="0" width="${q.w}" height="${q.h}" rx="${head ? 5 : 4}" fill="${fill}" stroke="${stroke}"${s.dash && !subRow ? ' stroke-dasharray="3 3"' : ''}/>` +
          (subRow ? '' : `<rect x="0" y="${q.depth === 1 ? 0 : 4}" width="${s.bw}" height="${q.depth === 1 ? q.h : q.h - 8}" rx="${s.bw / 2}" fill="${s.bar}"/>`) +
          `<text x="${tx}" y="${f1(q.h / 2 + fs * 0.36)}" font-size="${fs}" font-weight="${head ? 600 : s.fw}" fill="${head ? TH.qInk : s.ink}">${escape(nm)}</text>` +
          (k
            ? `<rect x="${q.w - 28}" y="${q.h / 2 - 8.5}" width="22" height="17" rx="8.5" fill="${open ? QR : head ? cardA(0.85) : tc('#f8e8e9', mix(QR, 0.78))}"/><text x="${q.w - 17}" y="${q.h / 2 + 3.6}" text-anchor="middle" font-size="9.5" font-weight="600" fill="${open ? '#fff' : TH.qNum}">${L.all ? '+' : ''}${k}</text>`
            : '') +
          `</g></g>`
      })

      const byKey = new Map(L.plaques.map(q => [q.key, q]))
      const fam = new Map()
      L.plaques.forEach(q => {
        if (q.depth > 1 && byKey.has(q.parentKey)) {
          if (!fam.has(q.parentKey)) fam.set(q.parentKey, [])
          fam.get(q.parentKey).push(q)
        }
      })
      let gd = ''
      fam.forEach((ks, pKey) => {
        const p = byKey.get(pKey)
        const gx = p.x + TX
        const last = ks[ks.length - 1]
        const ly = last.y + last.h / 2
        const y0 = p.depth === 1 ? p.y + p.h + 1 : p.y + p.h / 2 + 8
        gd +=
          `M${f1(gx)},${f1(y0)}V${f1(ly - 5)}Q${f1(gx)},${f1(ly)} ${f1(gx + 5)},${f1(ly)}H${f1(last.x + 3)}` +
          ks
            .slice(0, -1)
            .map(c => `M${f1(gx)},${f1(c.y + c.h / 2)}H${f1(c.x + 3)}`)
            .join('')
      })

      const ghosts =
        (gd ? `<path class="pguide" d="${gd}" fill="none" stroke="${TH.qLine}" stroke-width="1" stroke-linecap="round"/>` : '') +
        L.ghosts
          .map(
            g =>
              `<g class="cx-ghost" data-qg="add-point" data-goal="${g.ci}" data-core="${g.ci}" transform="translate(${f1(g.x)},${f1(g.y)})" role="button" tabindex="0" aria-label="${escape('为' + g.core.name + '添加素质点')}"><title>添加素质点</title><rect class="gh" width="${g.w}" height="${g.h}" rx="${L.all ? 8 : 3}" fill="${cardA(0.6)}" stroke="${hexA(QR, TH.dk ? 0.55 : 0.4)}" stroke-width="1.2" stroke-dasharray="4 3"/><text x="${g.w / 2}" y="${g.h / 2 + 4}" text-anchor="middle" font-size="12" fill="${lit(QR, 0.3)}">+ 添加素质点</text></g>`,
          )
          .join('')

      const tree = !LVV ? this.buildTreeSvg(L, selKey) : ''
      return { bg, nodes, ghosts, tree }
    }

    buildTreeSvg(L, selKey = '') {
      this.treeData = null
      if (!this.treeRoot) return ''
      const tKey = `${this.treeRoot.goal}:${this.treeRoot.point}`
      const plaque = L.plaques.find(q => q.key === tKey && q.depth === 1)
      if (!plaque || !(plaque.node.children || []).length) {
        this.treeRoot = null
        return ''
      }
      const pillar = L.pillars[plaque.ci]
      const dir = 1
      const anchor = {
        x: plaque.x,
        y: plaque.y + plaque.h / 2,
        ex: dir > 0 ? pillar.x + L.PW + 2 : pillar.x - 2,
        depth: 1,
      }
      const box = {
        x0: pillar.x,
        x1: pillar.x + L.PW,
        y0: L.capY,
        y1: L.baseY + L.BASE,
      }

      const T = treeLayout(plaque.node, plaque.ci, plaque.path, anchor, dir)
      T.box = box
      T.ci = plaque.ci
      this.treeData = T

      const TH = this.TH()
      const mix = (hex, t) => blend(hex, TH.base, t)
      const tone = (hex, t) => blend(hex, TH.ink0, t)
      const tc = (l, dk) => (TH.dk ? dk : l)
      const cardA = a => `rgba(${TH.cardRGB},${a})`
      const P = T.panel
      const rn = plaque.node
      const subStats = model.stats([{ points: rn.children }])
      const infoText = `下级 ${subStats.count} 项　·　最深 ${subStats.depth + 1} 级`
      const hy = P.y + TR.PAD
      const cy = P.y + TR.HEAD - 4

      let h = `<g class="tpanel"><rect x="${f1(P.x)}" y="${f1(P.y)}" width="${f1(P.w)}" height="${f1(P.h)}" rx="14" fill="${cardA(0.97)}" stroke="${tc('#dfe6f5', TH.line)}" filter="url(#${this.svgPrefix}-tsh)"/>`
      T.cols.forEach((c, i) => {
        if (i % 2) {
          h += `<rect x="${f1(c.x - 12)}" y="${f1(cy - 16)}" width="${TR.COLW + 24}" height="${f1(P.y + P.h - cy + 8)}" rx="9" fill="${mix(QR, 0.965)}"/>`
        }
      })
      h +=
        `<g class="cx-node tnode thead" data-qg="tree-head" data-goal="${plaque.ci}" data-point="${plaque.path}" data-core="${plaque.ci}" style="--c:${QR}"><title>查看「${escape(rn.name)}」的描述</title>` +
        `<rect x="${f1(P.x + 8)}" y="${f1(P.y + 8)}" width="${f1(P.w - 48)}" height="${TR.HEAD - 36}" rx="8" fill="transparent"/>` +
        `<rect x="${f1(P.x + TR.PAD)}" y="${f1(hy + 1)}" width="4" height="17" rx="2" fill="${QR}"/>` +
        `<text x="${f1(P.x + TR.PAD + 12)}" y="${f1(hy + 15)}" font-size="15" font-weight="600" fill="${TH.ink}">${escape(fitText(rn.name, 15, P.w - 120))}<tspan font-size="11.5" font-weight="400" fill="${TH.mute}" dx="10">1 级素质点</tspan></text>` +
        `<text x="${f1(P.x + TR.PAD + 12)}" y="${f1(hy + 35)}" font-size="12" fill="${TH.sub}">${escape(fitText(rn.description || '暂无描述', 12, P.w - TR.PAD * 2 - 20))}</text>` +
        `<text x="${f1(P.x + TR.PAD + 12)}" y="${f1(hy + 53)}" font-size="11.5" fill="${TH.mute}">${escape(infoText)}</text></g>`

      T.cols.forEach(c => {
        h +=
          `<text x="${f1(c.x + 2)}" y="${f1(cy)}" font-size="11.5" font-weight="600" fill="${tone(QR, 0.1)}">${c.depth} 级<tspan font-weight="400" fill="${TH.mute}">素质点</tspan></text>` +
          `<rect x="${f1(c.x + 2)}" y="${f1(cy + 8)}" width="${TR.COLW - 4}" height="1.2" fill="${mix(QR, 0.8)}"/>`
      })
      h += `<g class="tclose" data-qg="close-tree" transform="translate(${f1(P.x + P.w - 20)},${f1(P.y + 20)})" role="button" tabindex="0" aria-label="收起"><title>收起</title><circle r="11" fill="${TH.soft}"/><path d="M-4,-4L4,4M4,-4L-4,4" stroke="${TH.softInk}" stroke-width="1.6" stroke-linecap="round"/></g></g>`

      h +=
        `<g class="tlinks">` +
        T.links
          .map(l => {
            const mx = l.col === 0 ? (l.x1 + l.x2) / 2 : l.x1 + TR.GAPX / 2
            return `<path d="${elbow(l.x1, l.y1, l.x2, l.y2, mx)}" fill="none" stroke="${tc('#e0bcbf', TH.qLine)}" stroke-width="1.5"/>`
          })
          .join('') +
        `</g>`

      T.nodes.forEach(n => {
        const s = this.lvStyle(n.depth)
        const kids = (n.node.children || []).length
        const isSel = selKey === n.key
        const ptMatch = this.searchMatch?.goal === n.goal && this.searchMatch.point === n.path
        const cls = 'cx-node tnode' + (isSel ? ' sel' : '') + (ptMatch ? ' is-search-match' : '')
        h +=
          `<g class="${cls}" data-qg="tree-node" data-goal="${n.goal}" data-point="${n.path}" data-core="${n.goal}" style="--c:${QR}" transform="translate(${f1(n.x)},${f1(n.y)})" role="button" tabindex="0" aria-pressed="${isSel}" aria-label="${escape(n.node.name)}">` +
          `<title>${escape(n.node.name)}</title>` +
          `<rect class="tb" width="${n.w}" height="${n.h}" rx="8" fill="${s.fill}" stroke="${s.stroke}"${s.dash ? ' stroke-dasharray="4 3"' : ''}/>` +
          `<rect x="0" y="6" width="${s.bw}" height="${n.h - 12}" rx="${s.bw / 2}" fill="${s.bar}"/>` +
          `<text x="12" y="${n.h / 2 + 4.4}" font-size="${s.fs}" font-weight="${s.fw}" fill="${s.ink}">${escape(fitText(n.node.name, s.fs, n.w - (kids ? 36 : 20)))}</text>` +
          (kids ? `<text x="${n.w - 10}" y="${n.h / 2 + 4}" text-anchor="end" font-size="10.5" fill="${mix(QR, 0.35)}">${kids}</text>` : '') +
          `</g>`
      })

      return h
    }

    // Backwards-compatible pillars() markup snippet helper (also checked in unit tests)
    pillars() {
      const hub = this.activeHub()
      return (
        `<div class="qg-map">` +
        `<div class="qg-roof"><strong>${escape(hub.title)}</strong>${hub.subtitle ? `<span>${escape(hub.subtitle)}</span>` : ''}</div>` +
        this.goals
          .map((goal, i) => {
            const dimmed = Boolean(this.searchMatch && this.searchMatch.goal !== i)
            const capMatch = this.searchMatch?.goal === i && this.searchMatch.point === null
            let pts = ''
            model.visit(goal.points, (pt, pathArr) => {
              const ptPath = pathArr.join('.')
              const hit = this.searchMatch?.goal === i && this.searchMatch.point === ptPath
              pts += `<span class="qg-plaque${hit ? ' is-search-match' : ''}">${escape(pt.name)}</span>`
            })
            return `<section class="qg-pillar${dimmed ? ' qg-pillar-dim' : ''}"><span class="qg-cap${capMatch ? ' is-search-match' : ''}">${escape(goal.name)}</span>${pts}</section>`
          })
          .join('') +
        `<div class="qg-foundation"><span>${escape(hub.foundation)}</span></div></div>`
      )
    }

    /* ---------- Camera Fit / Pan / Zoom / Vertical Levels Scroll ---------- */
    bounds() {
      if (this.treeData) {
        const P = this.treeData.panel
        const b = this.treeData.box
        return {
          x0: Math.min(P.x, b.x0) - 10,
          x1: Math.max(P.x + P.w, b.x1) + 10,
          y0: Math.min(P.y, b.y0) - 10,
          y1: Math.max(P.y + P.h, b.y1) + 10,
        }
      }
      return this.lay?.bounds || { x0: -500, x1: 500, y0: 0, y1: 600 }
    }

    pClamp(c) {
      const stage = this.querySelector?.('.cx-stage')
      if (!stage || !this.lay) return c
      const H = stage.clientHeight || 640
      const b = this.lay.bounds
      const a1 = (this.edit ? 64 : 24) - b.y0 * c.k
      const a2 = H - 64 - b.y1 * c.k
      return { ...c, ty: clamp(c.ty, Math.min(a1, a2), Math.max(a1, a2)) }
    }

    setCam(c, anim = false) {
      this.cam = c
      const camG = this.querySelector?.('svg.cx-svg g.cam')
      if (camG) {
        const reduced = root.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches
        camG.style.transition = anim && !reduced ? 'transform .55s cubic-bezier(.2,.7,.2,1)' : 'none'
        camG.style.transform = `translate(${f1(c.tx)}px,${f1(c.ty)}px) scale(${c.k.toFixed(4)})`
      }
      this.placePop()
    }

    fit(anim = false, forceFull = false) {
      const stage = this.querySelector?.('.cx-stage')
      if (!stage || !this.lay) return
      const W = stage.clientWidth || stage.getBoundingClientRect?.().width || 0
      const H = stage.clientHeight || stage.getBoundingClientRect?.().height || 0
      if (W < 40 || H < 40) return
      const b = this.bounds()
      const bw = Math.max(1, b.x1 - b.x0)
      const bh = Math.max(1, b.y1 - b.y0)
      const padT = this.edit ? 64 : 24
      const padB = 64
      this.autoFit = true

      if (!forceFull && this.layout === 'levels' && this.depth > 1) {
        const k = clamp((W - 48) / bw, 0.45, 1.05)
        const avail = Math.max(40, H - padT - padB)
        this.setCam(
          {
            k,
            tx: W / 2 - (b.x0 + bw / 2) * k,
            ty: bh * k <= avail ? padT + (avail - bh * k) / 2 - b.y0 * k : padT - b.y0 * k,
          },
          anim,
        )
        return
      }

      const maxK = this.treeData ? 1.05 : 1.1
      const k = clamp(Math.min((W - 48) / bw, Math.max(40, H - padT - padB) / bh), 0.3, maxK)
      this.setCam(
        {
          k,
          tx: W / 2 - (b.x0 + bw / 2) * k,
          ty: padT + (H - padT - padB) / 2 - (b.y0 + bh / 2) * k,
        },
        anim,
      )
    }

    zoomAt(mx, my, factor, anim = false) {
      const k = clamp(this.cam.k * factor, 0.25, 3)
      const F = k / this.cam.k
      this.autoFit = false
      this.setCam(
        {
          k,
          tx: mx - (mx - this.cam.tx) * F,
          ty: my - (my - this.cam.ty) * F,
        },
        anim,
      )
    }

    bindStage() {
      const stage = this.querySelector?.('.cx-stage')
      const svg = stage?.querySelector?.('svg.cx-svg')
      if (!stage || !svg) return

      let drag = null
      let hotCore = null

      const setHot = cid => {
        if (cid === hotCore) return
        hotCore = cid
        const active = cid !== null && cid !== '' && !this.treeData
        svg.classList.toggle('hl', active)
        svg.querySelectorAll('.cx-node[data-core]').forEach(el => {
          el.classList.toggle('hot', active && el.dataset.core === cid)
        })
      }

      const onMove = e => {
        if (!drag) return
        if (!drag.moved && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) > 4) {
          drag.moved = true
          this.wasDrag = true
          setHot(null)
          svg.classList.add('drag')
        }
        if (drag.moved) {
          this.autoFit = false
          this.setCam(
            {
              k: this.cam.k,
              tx: drag.tx + e.clientX - drag.x,
              ty: drag.ty + e.clientY - drag.y,
            },
            false,
          )
        }
      }

      const onUp = () => {
        if (!drag) return
        const moved = drag.moved
        drag = null
        svg.classList.remove('drag')
        if (moved) setTimeout(() => { this.wasDrag = false }, 0)
      }

      root.addEventListener('pointermove', onMove)
      root.addEventListener('pointerup', onUp)
      root.addEventListener('pointercancel', onUp)
      this.unbindStageDrag = () => {
        root.removeEventListener('pointermove', onMove)
        root.removeEventListener('pointerup', onUp)
        root.removeEventListener('pointercancel', onUp)
      }

      svg.addEventListener('pointerdown', e => {
        if (e.button !== 0) return
        this.wasDrag = false
        drag = { x: e.clientX, y: e.clientY, tx: this.cam.tx, ty: this.cam.ty, moved: false }
      })

      svg.addEventListener('pointermove', e => {
        if (drag || e.pointerType === 'touch') return
        const n = e.target.closest?.('.cx-node[data-core]')
        setHot(n && !n.classList.contains('tnode') ? n.dataset.core : null)
      })

      svg.addEventListener('pointerleave', () => {
        if (!drag) setHot(null)
      })

      stage.addEventListener(
        'wheel',
        e => {
          if (e.target.closest?.('.cx-pop')) return
          if (this.hasAttribute?.('embed-scroll') && !e.ctrlKey && !e.metaKey) return
          e.preventDefault()
          const rect = stage.getBoundingClientRect()
          if (this.layout === 'levels' && this.depth > 1 && !e.ctrlKey && !e.metaKey) {
            this.autoFit = false
            this.setCam(
              this.pClamp({
                k: this.cam.k,
                tx: this.cam.tx - (e.shiftKey ? e.deltaY : e.deltaX),
                ty: this.cam.ty - (e.shiftKey ? 0 : e.deltaY),
              }),
              false,
            )
            return
          }
          this.zoomAt(e.clientX - rect.left, e.clientY - rect.top, Math.exp(-e.deltaY * (e.ctrlKey ? 0.01 : 0.0016)), false)
        },
        { passive: false },
      )

      stage.onkeydown = e => {
        const target = e.target.closest?.('[role="button"]')
        if (target && (e.key === 'Enter' || e.key === ' ') && target.closest?.('svg.cx-svg')) {
          e.preventDefault()
          this.onClick({ target })
        }
      }
    }

    /* ---------- Positioned Popover (.cx-pop) ---------- */
    popTag(label) {
      const TH = this.TH()
      const bg = blend(QR, TH.base, 0.88)
      const fg = blend(QR, TH.ink0, 0.2)
      return `<span class="tg" style="background:${bg};color:${fg}"><svg width="8" height="8" aria-hidden="true"><circle cx="4" cy="4" r="4" fill="${QR}"/></svg>${escape(label)}</span>`
    }

    itemPos() {
      if (!this.lay) return null
      const L = this.lay
      const active = this.popDraft || this.selection
      if (!active) return null
      if (active.kind === 'hub' || active.goal === null) {
        const isFound = active.anchor === 'foundation' || active.focusField === 'foundation'
        return isFound
          ? { x: 0, y: L.foundY + 21, r: Math.min(220, L.TW / 2), preferTop: true }
          : { x: 0, y: L.bannerY + L.bannerH / 2, r: Math.min(220, L.TW / 2), preferBottom: true }
      }
      const gi = active.i !== undefined ? active.i : active.goal
      const pt = active.path !== undefined ? active.path : active.point
      if (pt === null || pt === undefined || pt === '') {
        const p = L.pillars[gi] || L.pillars.at(-1)
        return p ? { x: p.x + L.PW / 2, y: L.capY + L.CAP / 2, r: L.PW / 2 + 6 } : null
      }
      const key = `${gi}:${pt}`
      if (this.treeData) {
        if (this.treeRoot && `${this.treeRoot.goal}:${this.treeRoot.point}` === key) {
          return { x: this.treeData.panel.x + this.treeData.panel.w / 2, y: this.treeData.panel.y + 40, r: 0, head: true }
        }
        const tn = this.treeData.nodes.find(n => n.key === key)
        if (tn) return { x: tn.x + tn.w / 2, y: tn.y + tn.h / 2, r: tn.w / 2 + 4 }
      }
      const q = L.plaques.find(x => x.key === key)
      if (q) return { x: q.x + q.w / 2, y: q.y + q.h / 2, r: q.w / 2 + 4 }
      if (active.add && pathParts(pt).length === 1) {
        const gh = L.ghosts.find(x => x.ci === gi)
        if (gh) return { x: gh.x + gh.w / 2, y: gh.y + gh.h / 2, r: gh.w / 2 + 4 }
      }
      const p = L.pillars[gi]
      return p ? { x: p.x + L.PW / 2, y: L.capY + L.CAP / 2, r: L.PW / 2 + 6 } : null
    }

    placePop() {
      const pop = this.querySelector?.('.cx-pop')
      const stage = this.querySelector?.('.cx-stage')
      if (!pop || !stage || !pop.classList.contains('on')) return
      const pos = this.itemPos()
      if (!pos) return
      const W = stage.clientWidth || stage.getBoundingClientRect?.().width || 960
      const H = stage.clientHeight || stage.getBoundingClientRect?.().height || 620
      const sx = this.cam.tx + pos.x * this.cam.k
      const sy = this.cam.ty + pos.y * this.cam.k
      const rad = (pos.r || 60) * this.cam.k + 12
      const pw = pop.offsetWidth || 310
      const ph = pop.offsetHeight || 230
      const topMin = this.edit ? 64 : 12

      let x
      let y
      if (pos.head && this.treeData) {
        x = clamp(sx - pw / 2, 12, Math.max(12, W - pw - 12))
        y = clamp(this.cam.ty + (this.treeData.panel.y + TR.HEAD) * this.cam.k, topMin, Math.max(topMin, H - ph - 12))
      } else if (pos.preferBottom) {
        x = clamp(sx - pw / 2, 12, Math.max(12, W - pw - 12))
        y = clamp(sy + 44 * this.cam.k, topMin, Math.max(topMin, H - ph - 12))
      } else if (pos.preferTop) {
        x = clamp(sx - pw / 2, 12, Math.max(12, W - pw - 12))
        y = clamp(sy - 30 * this.cam.k - ph, topMin, Math.max(topMin, H - ph - 12))
      } else {
        const preferLeft = sx - rad - pw > 12 && (sx + rad + pw > W - 12 || W - sx < sx)
        x = preferLeft ? sx - rad - pw : sx + rad
        if (x < 12 || x + pw > W - 12) x = clamp(sx - pw / 2, 12, Math.max(12, W - pw - 12))
        y = clamp(sy - ph / 2, topMin, Math.max(topMin, H - ph - 12))
      }
      pop.style.left = f1(x) + 'px'
      pop.style.top = f1(y) + 'px'
    }

    closePop() {
      this.selection = null
      this.popDraft = null
      this.render(null, { preserveView: true })
    }

    detail() {
      if (!this.selection) return ''
      const { goal: i, point: path } = this.selection
      const isHub = i === null
      const closeBtn = `<button type="button" class="x" data-qg="close" aria-label="关闭">${ICONS.closeSm}</button>`

      if (isHub) {
        const hubMeta = this.activeHub()
        const { count } = model.stats(this.goals)
        return (
          `<div class="hd">${this.popTag('素质目标图谱')}${closeBtn}</div>` +
          `<h3>${escape(hubMeta.title)}</h3>` +
          (hubMeta.subtitle ? `<p class="qg-pop-sub">${escape(hubMeta.subtitle)}</p>` : '') +
          `<p>${escape(hubMeta.foundation)}</p>` +
          `<div class="up">共 ${this.goals.length} 个素质目标 · ${count} 个素质点。</div>` +
          (this.readOnly ? '' : `<div class="ft"><span class="sp"></span><button type="button" class="lk" data-qg="edit-hub">编辑</button></div>`)
        )
      }

      const goal = this.goals[i]
      const item = nodeAt(goal, path)
      if (!goal || !item) return ''
      const parts = pathParts(path)
      const isCore = parts.length === 0
      const levelLabel = isCore ? '素质目标' : parts.length === 1 ? '素质点' : `${parts.length} 级素质点`

      const crumbs = parts.length
        ? `<div class="up crumb"><a data-qg="inspect" ${address(i, null)}>${escape(goal.name)}</a>` +
          parts
            .slice(0, -1)
            .map((_, idx) => {
              const subKey = parts.slice(0, idx + 1).join('.')
              return `<i>›</i><a data-qg="inspect" ${address(i, subKey)}>${escape(nodeAt(goal, subKey)?.name || '')}</a>`
            })
            .join('') +
          `</div>`
        : ''

      const kids = isCore ? goal.points || [] : item.children || []
      let subBlock = ''
      if (isCore && kids.length) {
        subBlock =
          `<div class="pts"><b>包含 ${kids.length} 个素质点</b><div>` +
          kids
            .map((p, idx) => {
              const subCnt = descCount(p)
              return `<button type="button" data-qg="inspect" ${address(i, String(idx))} title="${escape(p.name)}">${escape(p.name)}${subCnt ? ` <i>+${subCnt}</i>` : ''}</button>`
            })
            .join('') +
          `</div></div>`
      } else if (!isCore && kids.length) {
        const canLvUp = this.layout === 'levels' && parts.length >= this.depth
        const canOpenTree =
          this.layout === 'pillars' && parts.length === 1 && (!this.treeRoot || this.treeRoot.goal !== i || this.treeRoot.point !== path)
        subBlock =
          `<div class="up">下级 ${kids.length} 项` +
          (canLvUp ? ` · <a data-qg="reveal-level" ${address(i, path)}>展开到第 ${parts.length + 1} 级</a>` : '') +
          (canOpenTree ? ` · <a data-qg="open-tree" ${address(i, path)}>展开层级</a>` : '') +
          `</div>` +
          `<div class="pts"><b>下级素质点</b><div>` +
          kids
            .map((p, idx) => `<button type="button" data-qg="inspect" ${address(i, nextPath(path, idx))} title="${escape(p.name)}">${escape(p.name)}</button>`)
            .join('') +
          `</div></div>`
      }

      return (
        `<div class="hd">${this.popTag(levelLabel)}${closeBtn}</div>` +
        `<h4>${escape(item.name)}</h4>` +
        `<p class="${item.description ? '' : 'empty'}">${item.description ? escape(item.description) : '暂无描述'}</p>` +
        crumbs +
        subBlock +
        (this.readOnly ? '' : `<div class="ft"><span class="sp"></span><button type="button" class="lk" data-qg="edit-node" ${address(i, path)}>编辑</button></div>`)
      )
    }

    editPopMarkup() {
      const d = this.popDraft
      if (!d) return ''
      const closeBtn = `<button type="button" class="x" data-qg="close" aria-label="关闭">${ICONS.closeSm}</button>`

      if (d.kind === 'hub') {
        const hub = this.activeHub()
        return (
          `<div class="hd">${this.popTag('编辑总目标与价值底座')}${closeBtn}</div>` +
          `<label>顶檐主标题（总目标）</label><input type="text" name="title" maxlength="60" value="${escape(hub.title)}">` +
          `<label>顶檐副标题 <em>选填</em></label><input type="text" name="subtitle" maxlength="120" value="${escape(hub.subtitle)}">` +
          `<label>底部价值底座</label><input type="text" name="foundation" maxlength="120" value="${escape(hub.foundation)}">` +
          `<div class="warn" role="alert" hidden></div>` +
          `<div class="ft"><button type="button" data-qg="reset-hub">恢复默认</button><span class="sp"></span><button type="button" data-qg="close">取消</button><button type="button" class="ok" data-qg="save-hub">保存</button></div>`
        )
      }

      const isPoint = d.path !== null
      const goal = this.goals[d.i]
      const item = d.add ? null : nodeAt(goal, d.path)
      const level = pathParts(d.path).length
      const label = !isPoint ? '素质目标' : level === 1 ? '素质点' : `${level} 级素质点`
      const childCount = !d.add && item ? (isPoint ? (item.children || []).length : (item.points || []).length) : 0
      const canAddSub = !d.add && (!isPoint || level < model.maxDepth)

      const crumbs =
        isPoint && goal
          ? `<div class="up crumb"><a data-qg="inspect" ${address(d.i, null)}>${escape(goal.name)}</a>` +
            pathParts(d.path)
              .slice(0, -1)
              .map((_, idx) => {
                const subKey = pathParts(d.path)
                  .slice(0, idx + 1)
                  .join('.')
                return `<i>›</i><a data-qg="inspect" ${address(d.i, subKey)}>${escape(nodeAt(goal, subKey)?.name || '')}</a>`
              })
              .join('') +
            `</div>`
          : ''

      const subTotal = !d.add && item ? (isPoint ? descCount(item) : model.stats([item]).count) : 0
      const warnHtml =
        d.confirmDelete && subTotal
          ? `<div class="warn" role="alert">将同时删除它下面的 ${subTotal} 项</div>`
          : `<div class="warn" role="alert" hidden></div>`

      const delBtn = d.add
        ? ''
        : d.confirmDelete
          ? `<button type="button" class="del arm" data-qg="confirm-delete">确认删除</button>`
          : `<button type="button" class="del" data-qg="delete">删除</button>`

      return (
        `<div class="hd">${this.popTag((d.add ? '添加' : '编辑') + label)}${closeBtn}</div>` +
        `<label>名称</label><input type="text" name="name" maxlength="120" value="${escape(item?.name || '')}" placeholder="输入${label}名称">` +
        `<label>描述</label><textarea name="description" maxlength="3000" placeholder="说明这项${label}的内涵与可观察行为要求">${escape(item?.description || '')}</textarea>` +
        crumbs +
        (!d.add
          ? canAddSub
            ? `<div class="up">${isPoint ? `下级 ${childCount} 项` : `包含 ${childCount} 个素质点`} · <a data-qg="pop-add-sub">+ ${isPoint ? '添加下级' : '添加素质点'}</a></div>`
            : `<div class="up">已是第 ${model.maxDepth} 级，不能再添加下级</div>`
          : '') +
        warnHtml +
        `<div class="ft">${delBtn}<span class="sp"></span><button type="button" data-qg="close">取消</button><button type="button" class="ok" data-qg="save">保存</button></div>`
      )
    }

    syncPop() {
      const pop = this.querySelector?.('.cx-pop')
      if (!pop) return
      if (this.edit && this.popDraft) {
        pop.innerHTML = this.editPopMarkup()
        pop.classList.add('on')
        this.placePop()
        const focusName = this.popDraft.kind === 'hub' ? this.popDraft.focusField || 'title' : 'name'
        this.querySelector?.(`.cx-pop [name="${focusName}"]`)?.focus?.({ preventScroll: true })
      } else if (this.selection) {
        pop.innerHTML = this.detail()
        pop.classList.toggle('on', Boolean(pop.innerHTML))
        this.placePop()
      } else {
        pop.classList.remove('on')
        pop.innerHTML = ''
      }
    }

    lvControlsMarkup(maxDepthVal) {
      const md = Math.max(1, maxDepthVal)
      const cur = Math.min(this.depth, md)
      const buttons = Array.from(
        { length: md },
        (_, i) =>
          `<button type="button" data-qg="level" data-depth="${i + 1}" class="${i + 1 === cur ? 'on' : ''}" aria-pressed="${i + 1 === cur}" title="${i + 1 === md ? '展开全部层级' : `只显示到第 ${i + 1} 级`}">${i + 1}</button>`,
      ).join('')
      const tip =
        cur > 1
          ? '下级素质点在卡片里逐级缩进 · 滚轮上下滚动，Ctrl + 滚轮缩放'
          : '单击查看描述 · 选择更多级数，下级素质点在卡片里展开'
      return `<span>显示到</span><div class="lvd">${buttons}</div><span>级</span><span class="nt">${tip}</span>`
    }

    render(focus, options = {}) {
      this.unbindStageDrag?.()
      this.unbindStageDrag = null
      this.exportMenuOpen = false

      const has = this.goals.length > 0
      const { depth } = model.stats(this.goals)
      const n1 = this.goals.reduce((t, g) => t + (g.points?.length || 0), 0)
      const sumText = !has
        ? '暂无数据'
        : `${this.goals.length} 个素质目标 · ${n1} 个素质点`

      const dark = this.isDark()
      const thmLabel = dark ? '切换到浅色' : '切换到深色'
      const LVV = this.layout === 'levels'

      const searchBox = has
        ? `<div class="qg-search" role="combobox" aria-expanded="${this.searchOpen ? 'true' : 'false'}" aria-haspopup="listbox" aria-owns="qg-search-list">` +
          `${ICONS.search}` +
          `<input type="text" class="qg-search-input" name="quality-search" value="${escape(this.searchQuery)}" placeholder="搜索素质名称..." autocomplete="off" aria-label="搜索素质名称" aria-autocomplete="list" aria-controls="qg-search-list">` +
          `<button type="button" class="qg-search-clear" data-qg="clear-search" aria-label="清除搜索"${this.searchQuery || this.searchMatch ? '' : ' hidden'}>${ICONS.closeSm}</button>` +
          `<div id="qg-search-list" class="qg-search-menu" role="listbox" aria-label="素质搜索结果"${this.searchOpen ? '' : ' hidden'}></div>` +
          `</div>`
        : ''

      const viewToggle = has
        ? `<div class="vseg" role="group" aria-label="切换视图">` +
          `<button type="button" data-qg="pillars" class="${!LVV ? 'on' : ''}" aria-pressed="${!LVV}">${ICONS.vwPillars}四梁八柱</button>` +
          `<button type="button" data-qg="levels" class="${LVV ? 'on' : ''}" aria-pressed="${LVV}" title="所有层级一次展开，每列一级">${ICONS.vwLevels}全部层级</button>` +
          `</div>`
        : ''

      const authorControls = this.readOnly
        ? ''
        : `<div class="vseg" role="group" aria-label="图谱模式">` +
          `<button type="button" data-qg="view" class="${!this.edit ? 'on' : ''}" aria-pressed="${!this.edit}">${ICONS.view}查看</button>` +
          `<button type="button" data-qg="edit" class="${this.edit ? 'on' : ''}" aria-pressed="${this.edit}">${ICONS.edit}编辑</button>` +
          `</div>` +
          `<span class="vsep"></span>` +
          (has
            ? `<div class="qg-export-wrap">` +
              `<button type="button" class="vb" data-qg="toggle-export" aria-haspopup="menu" aria-expanded="false" aria-busy="false">${ICONS.download}<span>导出</span>${ICONS.chevron}</button>` +
              `<p class="qg-export-status" role="status"></p>` +
              `</div>`
            : '') +
          `<button type="button" class="vb" data-qg="import">${ICONS.imp}模板导入</button>` +
          `<button type="button" class="vb pri" data-qg="ai">${ICONS.ai}${has ? 'AI 生成' : 'AI 创建'}</button>` +
          `<span class="vsep"></span>` +
          `<button type="button" class="vthm" data-qg="theme" title="${thmLabel}（T）" aria-label="${thmLabel}">${ICONS.moon}${ICONS.sun}</button>`

      if (!has && !this.edit) {
        const emptyBody = this.readOnly
          ? `<div class="cx-empty"><h3>暂无素质目标图谱</h3><p>${escape(this.notice || '当前专业尚未发布素质目标图谱数据')}</p></div>`
          : `<div class="cx-empty"><h3>还没有素质目标图谱</h3><p>可以让 AI 生成，也可以用 Excel 模板批量导入</p><div class="cards">` +
            `<button type="button" class="ecard ai" data-qg="ai"><span class="ico">${ICONS.aiLg}</span><span><b>AI智能创建</b><i>基于培养方案、课程思政和行业规范，生成素质目标与素质点</i></span></button>` +
            `<button type="button" class="ecard" data-qg="import"><span class="ico">${ICONS.impLg}</span><span><b>模板导入</b><i>用 Excel 模板批量创建</i></span></button>` +
            `</div></div>`

        this.innerHTML = `<header class="vbar"><div class="vt"><b>素质目标图谱</b><span class="sum">暂无数据</span></div>${authorControls}</header><div class="cx-stage">${emptyBody}</div>`
        root.clearTimeout?.(this.enterTimer)
        if (this.enterFrame) root.cancelAnimationFrame?.(this.enterFrame)
        this.enterFrame = 0
        root.MajorGraphPresentation?.first(this, this.context?.scope || '', 'empty')
        this.emitDataState()
        if (focus) this.querySelector?.(focus)?.focus?.({ preventScroll: true })
        return
      }

      if (LVV) {
        this.treeRoot = null
        this.treeData = null
      } else if (this.treeRoot) {
        const rootNode = nodeAt(this.goals[this.treeRoot.goal], this.treeRoot.point)
        if (!rootNode?.children?.length) this.treeRoot = null
      }

      const layers = this.buildPillarsSvg()
      const editBar = this.readOnly
        ? ''
        : `<div class="cx-editbar${this.edit ? ' on' : ''}">` +
          `<span class="dotp"></span><span class="et">编辑中：点击屋檐、素质目标或素质点修改，点击「+」添加</span>` +
          `<button type="button" data-qg="add-goal">+ 添加素质目标</button>` +
          `<button type="button" data-qg="undo"${this.history.length ? '' : ' disabled'}>撤销</button>` +
          `<button type="button" class="ok" data-qg="view">完成</button>` +
          `</div>`

      const svgCls =
        'cx-svg q qg-map' +
        (LVV ? ' lv' : '') +
        (this.edit ? ' edit' : '') +
        (!LVV && this.treeData ? ' tree-on' : '')

      this.innerHTML =
        `<header class="vbar"><div class="vt"><b>素质目标图谱</b><span class="sum">${escape(sumText)}</span></div>${searchBox}${viewToggle}${authorControls}</header>` +
        `<div class="cx-stage qg-work${LVV ? ' lv' : ''}${this.edit ? ' editing' : ''}" tabindex="0" aria-label="素质目标图谱画布">` +
        `<svg class="${svgCls}" xmlns="http://www.w3.org/2000/svg">` +
        `<defs>${this.defsMarkup()}</defs>` +
        `<g class="cam"><g class="bg">${layers.bg}</g><g class="nodes">${layers.nodes}</g><g class="ghosts">${layers.ghosts}</g><g class="cx-tree${options.treeAnim ? ' in' : ''}">${layers.tree}</g></g></svg>` +
        `<div class="cx-lvctl"${LVV ? '' : ' hidden'}>${LVV ? this.lvControlsMarkup(depth || 1) : ''}</div>` +
        editBar +
        `<div class="cx-pop qg-detail qg-popover" role="dialog" aria-label="素质目标详情"></div>` +
        `<div class="cx-cap"${LVV ? ' hidden' : ''}>${this.legendMarkup()}</div>` +
        `<div class="cx-zoom" role="group" aria-label="图谱缩放">` +
        `<button type="button" data-qg="plus" title="放大" aria-label="放大图谱">${ICONS.zoomIn}</button>` +
        `<button type="button" data-qg="fit" title="适应窗口" aria-label="适应窗口">${ICONS.zoomFit}</button>` +
        `<button type="button" data-qg="minus" title="缩小" aria-label="缩小图谱">${ICONS.zoomOut}</button>` +
        `</div>` +
        `<div class="cx-toast" role="status" aria-live="polite"></div>` +
        `</div>`

      this.bindStage()
      this.bindSearchEvents()
      if ((this.autoFit && !options.preserveView) || this.firstFit) {
        this.fit(!this.firstFit && Boolean(options.anim))
        this.firstFit = false
      } else {
        this.setCam(this.cam, false)
      }

      if (options.scrollToAnchor) this.centerOnAnchor()
      this.syncPop()
      const mapSvg = this.querySelector?.('.qg-map')
      const reduced = Boolean(root.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches)
      if (mapSvg) {
        if (root.MajorGraphPresentation) {
          root.MajorGraphPresentation.enter(this, mapSvg, this.context?.scope || '', this.layout)
        } else if (options.fresh && !reduced) {
          mapSvg.setAttribute?.('data-graph-enter', '')
        }
        if (!mapSvg.hasAttribute?.('data-graph-enter') && options.fresh && this.enterFrame && !reduced) {
          mapSvg.setAttribute?.('data-graph-enter', '')
        }
        if (mapSvg.hasAttribute?.('data-graph-enter')) {
          if (!this.enterFrame && typeof root.requestAnimationFrame === 'function') {
            this.enterFrame = root.requestAnimationFrame(() => {
              this.enterFrame = 0
            })
          }
          root.clearTimeout?.(this.enterTimer)
          this.enterTimer = root.setTimeout?.(() => {
            mapSvg.removeAttribute?.('data-graph-enter')
          }, 1250)
        }
      }
      this.emitDataState()
      if (focus) this.querySelector?.(focus)?.focus?.({ preventScroll: true })
    }

    centerOnAnchor() {
      const stage = this.querySelector?.('.cx-stage')
      const pos = this.itemPos()
      if (!stage || !pos) return
      const W = stage.clientWidth || 960
      const H = stage.clientHeight || 620
      const sx = this.cam.tx + pos.x * this.cam.k
      const sy = this.cam.ty + pos.y * this.cam.k
      let tx = this.cam.tx
      let ty = this.cam.ty
      if (sx < 80 || sx > W - 80) tx = W / 2 - pos.x * this.cam.k
      if (sy < 70 || sy > H - 80) ty = H / 2 - pos.y * this.cam.k
      if (tx !== this.cam.tx || ty !== this.cam.ty) {
        const next = this.layout === 'levels' && this.depth > 1 ? this.pClamp({ k: this.cam.k, tx, ty }) : { k: this.cam.k, tx, ty }
        this.setCam(next, true)
      }
    }

    // Public API used by 未来学习中心 (future-center.js) to locate & inspect any pillar or nested point
    inspectNode(goalIndex, pointPath = null) {
      if (!this.goals.length) return false
      if (goalIndex === null) {
        this.popDraft = null
        this.selection = { goal: null, point: null, anchor: 'roof' }
        this.render(null, { preserveView: true, scrollToAnchor: true })
        return true
      }
      const i = Number(goalIndex)
      if (!Number.isInteger(i) || !this.goals[i]) return false
      const path = pointPath === null || pointPath === undefined || pointPath === '' ? null : String(pointPath)
      if (path !== null && !nodeAt(this.goals[i], path)) return false
      if (path !== null) {
        const parts = pathParts(path)
        if (this.layout === 'levels') {
          this.depth = Math.max(this.depth, parts.length)
        } else {
          this.expandAncestors(i, path)
          const l1 = String(parts[0])
          if (parts.length > 1 || nodeAt(this.goals[i], l1)?.children?.length) {
            this.treeRoot = { goal: i, point: l1 }
            this.autoFit = true
          }
        }
      }
      this.popDraft = null
      this.selection = { goal: i, point: path }
      this.render(null, { preserveView: !this.autoFit, scrollToAnchor: true })
      return true
    }

    dismiss(exitEdit = false) {
      if (this.selection || this.popDraft) {
        this.selection = null
        this.popDraft = null
        this.render(null, { preserveView: true })
        return true
      }
      if (this.treeRoot) {
        this.treeRoot = null
        this.autoFit = true
        this.render()
        return true
      }
      if (this.edit && exitEdit) {
        this.edit = false
        this.render(null, { preserveView: true })
        return true
      }
      return false
    }

    /* ---------- Dialogs & Editors ---------- */
    dialog(title, body, controls, subtitle = '', footNote = '', iconHtml = ICONS.aiDlg) {
      this.closeDialog()
      const dialog = document.createElement('dialog')
      dialog.className = 'qg-dialog'
      dialog.setAttribute('aria-label', title)
      dialog.innerHTML =
        `<header class="dh"><span class="dico">${iconHtml}</span>` +
        `<div class="dh-titles"><h3>${escape(title)}</h3>${subtitle ? `<p class="qg-dialog-sub">${escape(subtitle)}</p>` : ''}</div>` +
        `<button type="button" class="x" data-qg="cancel" aria-label="关闭窗口">${ICONS.close}</button></header>` +
        `<div class="qg-fields db">${body}</div>` +
        `<footer class="df"><span class="qg-foot-note note">${escape(footNote)}</span><p role="alert"></p><div class="df-actions">${controls}</div></footer>`
      this.append(dialog)
      dialog.addEventListener('cancel', event => {
        event.preventDefault()
        this.closeDialog()
      })
      dialog.showModal()
      return dialog
    }

    closeDialog() {
      this.job?.abort()
      this.job = null
      this.draft = null
      const dialog = this.querySelector?.('dialog')
      dialog?.close?.()
      dialog?.remove?.()
    }

    message(text) {
      const warn = this.querySelector?.('.cx-pop.on .warn')
      if (warn && !this.querySelector?.('.qg-dialog')) {
        warn.hidden = !text
        warn.textContent = text || ''
        return
      }
      const status = this.querySelector?.('.qg-dialog [role="alert"]')
      if (status) status.textContent = text
      const note = this.querySelector?.('.qg-dialog .qg-foot-note')
      if (note && this.querySelector?.('.qg-dialog')) note.hidden = Boolean(text)
    }

    openEditor(i = null, path = null, add = false) {
      const goalIdx = i ?? this.goals.length
      if (this.querySelector?.('.cx-pop')) {
        this.edit = true
        this.selection = null
        this.popDraft = { kind: 'node', i: goalIdx, path, add: Boolean(add), confirmDelete: false }
        this.draft = this.popDraft
        this.render(null, { preserveView: true })
        return
      }
      const goal = this.goals[i]
      const point = path !== null
      const item = add ? null : nodeAt(goal, path)
      const level = pathParts(path).length
      const label = point ? '第 ' + level + ' 级素质点' : '素质目标'
      const upstream = point ? nodeAt(goal, parentPath(path)) : null
      const dlg = this.dialog(
        (add ? '添加' : '编辑') + label,
        (upstream ? '<p>上级 · ' + escape(upstream.name) + '</p>' : '') +
          '<label>名称<input name="name" maxlength="120" required value="' + escape(item?.name || '') + '"></label>' +
          '<label>描述<textarea name="description" maxlength="3000" rows="4">' + escape(item?.description || '') + '</textarea></label>',
        (add ? '' : button('delete', '删除', 'class="btn-sec danger"')) +
          (!add && level < model.maxDepth ? button('save-add', '保存并添加下级', 'class="btn-sec"') : '') +
          button('cancel', '取消', 'class="btn-sec"') +
          button('save', '保存', 'class="btn-pri qg-primary"'),
      )
      this.draft = { i, path, add }
      dlg.querySelector?.('[name=name]')?.focus?.()
    }

    openHubEditor(focusField = 'title') {
      if (this.querySelector?.('.cx-pop')) {
        this.edit = true
        this.selection = null
        this.popDraft = { kind: 'hub', focusField }
        this.draft = this.popDraft
        this.render(null, { preserveView: true })
        return
      }
      const hub = this.activeHub()
      const dlg = this.dialog(
        '编辑总目标与价值底座',
        '<label>顶檐主标题（总目标）<input name="title" maxlength="60" required value="' + escape(hub.title) + '"></label>' +
          '<label>顶檐副标题（选填）<input name="subtitle" maxlength="120" value="' + escape(hub.subtitle) + '"></label>' +
          '<label>底部价值底座<input name="foundation" maxlength="120" required value="' + escape(hub.foundation) + '"></label>',
        button('reset-hub', '恢复默认', 'class="btn-sec"') +
          button('cancel', '取消', 'class="btn-sec"') +
          button('save-hub', '保存', 'class="btn-pri qg-primary"'),
      )
      this.draft = { kind: 'hub', focusField }
      const targetInput = dlg.querySelector?.('[name="' + focusField + '"]') || dlg.querySelector?.('[name="title"]')
      targetInput?.focus?.()
      targetInput?.select?.()
    }

    readInput(name) {
      const popEl = this.querySelector?.(`.cx-pop.on [name="${name}"]`)
      if (popEl) return popEl.value.trim()
      return this.querySelector?.(`.qg-dialog [name="${name}"]`)?.value?.trim() ?? ''
    }

    saveHubEdit() {
      const title = this.readInput('title')
      const subtitle = this.readInput('subtitle')
      const foundation = this.readInput('foundation')
      if (!title) throw new Error('请填写顶檐主标题。')
      if (title.length > 60) throw new Error('顶檐主标题最多 60 字。')
      if (subtitle.length > 120) throw new Error('顶檐副标题最多 120 字。')
      if (!foundation) throw new Error('请填写底部价值底座文案。')
      if (foundation.length > 120) throw new Error('底部价值底座文案最多 120 字。')
      const nextHub = this.normalizeHub({ title, subtitle, foundation })
      if (JSON.stringify(nextHub) !== JSON.stringify(this.hub)) {
        this.persist(this.goals, this.basis, true, nextHub)
      }
      this.closeDialog()
      this.popDraft = null
      this.edit = true
      this.selection = null
      this.render(null, { preserveView: true })
      this.toast('已保存')
    }

    saveEdit(remove = false, addChild = false) {
      const activeDraft = this.popDraft || this.draft
      if (!activeDraft) return
      const { i, path, add } = activeDraft
      const goals = structuredClone(this.goals)
      const isNewGoal = path === null && (add || i === null || i >= goals.length)
      const parent = path === null ? null : nodeAt(goals[i], parentPath(path))
      const items = !parent ? goals : parent.points || (parent.children ||= [])
      const index = path === null ? (isNewGoal ? items.length : i) : pathParts(path).at(-1)
      const prior = add ? null : items[index]

      if (remove) {
        items.splice(index, 1)
      } else {
        const name = this.readInput('name')
        const description = this.readInput('description')
        if (!name) throw new Error('名称不能为空。')
        const item = { ...(prior || {}), name, description }
        delete item.source
        if (path === null && add) item.points = []
        if (add) items.push(item)
        else items[index] = item
      }
      if (remove || add || JSON.stringify(goals) !== JSON.stringify(this.goals)) {
        this.persist(goals)
      }
      const goalIndex = isNewGoal ? goals.length - 1 : i ?? goals.length - 1
      if (remove) {
        this.expanded = new Set()
        if (this.treeRoot && this.treeRoot.goal === goalIndex) this.treeRoot = null
      } else if (path !== null && pathParts(path).length > 1) {
        this.depth = Math.max(this.depth, pathParts(path).length)
        if (this.layout === 'pillars') {
          this.expandAncestors(goalIndex, path)
          this.treeRoot = { goal: goalIndex, point: String(pathParts(path)[0]) }
        }
      }
      this.closeDialog()
      this.popDraft = null
      this.edit = true
      this.selection = null
      this.autoFit = true
      this.render()
      this.toast(remove ? '已删除，可点「撤销」恢复' : '已保存')
      if (addChild) this.addPoint(goalIndex, path)
    }

    addPoint(i, parent) {
      if (pathParts(parent).length >= model.maxDepth) return
      const node = nodeAt(this.goals[i], parent)
      const children = node?.points || node?.children || []
      if (children.length >= 30) throw new Error('每个节点最多支持 30 个直属素质点。')
      const nextP = nextPath(parent, children.length)
      if (this.layout === 'pillars' && parent !== null) {
        this.treeRoot = { goal: i, point: String(pathParts(nextP)[0]) }
      }
      this.openEditor(i, nextP, true)
    }

    openAuthor(kind) {
      const ai = kind === 'ai'
      const local = location.protocol === 'file:'
      if (ai) {
        const hasGraph = this.goals.length > 0
        const modeSection = hasGraph
          ? `<section class="fs gai-mode-section"><h4>生成方式</h4>` +
            `<div class="gai-modes" role="radiogroup" aria-label="生成方式">` +
            `<button type="button" role="radio" class="gai-mode-card" data-qg="ai-mode" data-mode="incremental" aria-checked="true">` +
            `<span class="gai-mode-top"><span class="gai-radio-dot" aria-hidden="true"></span><strong>基于当前图谱修改</strong><span class="gai-badge is-recommend">推荐</span></span>` +
            `<small>保留现有素质目标与素质点，结合新资料或要求做局部增补、优化与归并</small>` +
            `</button>` +
            `<button type="button" role="radio" class="gai-mode-card is-overwrite" data-qg="ai-mode" data-mode="overwrite" aria-checked="false">` +
            `<span class="gai-mode-top"><span class="gai-radio-dot" aria-hidden="true"></span><strong>全新覆盖生成</strong><span class="gai-badge is-overwrite">覆盖</span></span>` +
            `<small>忽略当前图谱数据，按专业资料与上传附件从零重新构建完整图谱</small>` +
            `</button></div></section>` +
            `<section class="fs gai-scope-section"><h4>修改范围约束</h4>` +
            `<div class="gai-scopes" role="radiogroup" aria-label="修改范围约束">` +
            `<label class="gai-scope-option" data-checked="true"><input type="radio" name="qg-ai-scope" value="append" checked><span>仅增补与补全层级（不删改现有节点）</span></label>` +
            `<label class="gai-scope-option" data-checked="false"><input type="radio" name="qg-ai-scope" value="adjust"><span>允许调整 / 合并已有节点</span></label>` +
            `</div></section>`
          : ''
        const body =
          modeSection +
          `<section class="fs qg-ai-field"><h4 class="qg-ai-label">上传附件 <em>可选 · 培养方案、课程大纲、思政材料、行业标准等</em></h4>` +
          `<label class="drop qg-dropzone">${ICONS.upload}` +
          `<strong>培养方案/课程大纲/思政材料等</strong>` +
          `<i>拖拽文件到这里，或 <u>点击上传</u>（支持 PDF、Word、Excel、PPT、TXT、MD，单个不超过 10MB）</i>` +
          `<input type="file" name="materials" multiple accept=".pdf,.doc,.docx,.ppt,.pptx,.xlsx,.xls,.txt,.md"></label>` +
          `<div class="qg-file-list" aria-live="polite"></div></section>` +
          `<section class="fs qg-ai-field"><h4 class="qg-ai-label gai-req-head">补充要求 <em>可选 · 告诉 AI 你希望怎么组织</em></h4>` +
          `<textarea name="focus" maxlength="3000" rows="3" placeholder="例如：素质目标对齐培养方案；把思想政治素质放在第一位；素质点用学生可以做到的可观测行为来描述。"></textarea></section>`

        const footNote = hasGraph ? '基于当前图谱增量生成，生成后可预览变更再应用' : '将基于专业资料生成素质目标与素质点'
        const actionBtn = hasGraph
          ? button('ai-submit', '开始优化', 'class="btn-pri qg-primary"')
          : local
            ? this.original.length
              ? button('local', '开始生成', 'class="btn-pri qg-primary"')
              : button('import', '模板导入', 'class="btn-pri qg-primary"')
            : button('generate', '开始生成', 'class="btn-pri qg-primary"')

        const dialog = this.dialog(
          hasGraph ? 'AI智能生成' : 'AI智能创建',
          body,
          button('cancel', '取消', 'class="btn-sec"') + actionBtn,
          hasGraph ? '在现有图谱基础上按需增补或优化，保留已沉淀结构' : '基于平台已有的专业数据和上传的资料，生成素质目标与素质点',
          footNote,
          ICONS.aiDlg,
        )
        dialog.classList.add('qg-ai-dialog')
        if (hasGraph) {
          dialog.classList.add('gai-dialog')
          dialog.querySelector?.('.df')?.insertAdjacentHTML?.(
            'beforebegin',
            `<section class="gai-progress" aria-label="图谱生成进度" hidden>` +
              `<div class="gai-progress-main"><div class="gai-orb" aria-hidden="true">${ICONS.aiLg}</div>` +
              `<ol class="gai-steps"></ol><p class="gai-progress-detail" role="status"></p></div></section>` +
              `<section class="gai-overwrite-confirm" aria-label="确认覆盖当前图谱" hidden></section>` +
              `<section class="gai-diff" aria-label="增量修改预览确认" hidden></section>`,
          )
        }
        this.draft = {
          kind,
          files: [],
          hasGraph,
          aiMode: hasGraph ? 'incremental' : 'overwrite',
          scope: 'append',
          view: 'form',
          stage: 0,
          progress: '',
          diff: null,
          selectedDiffIds: new Set(),
        }
        const drop = dialog.querySelector?.('.qg-dropzone')
        if (drop) {
          drop.addEventListener?.('dragover', event => {
            event.preventDefault()
            drop.classList.add('over', 'qg-dropzone-drag')
          })
          drop.addEventListener?.('dragleave', event => {
            if (!drop.contains?.(event.relatedTarget)) drop.classList.remove('over', 'qg-dropzone-drag')
          })
          drop.addEventListener?.('drop', event => {
            event.preventDefault()
            drop.classList.remove('over', 'qg-dropzone-drag')
            if (event.dataTransfer?.files?.length) this.addMaterials(event.dataTransfer.files)
          })
        }
        if (hasGraph) this.updateAiDialog()
        return
      }

      const has = this.goals.length > 0
      const body =
        `<section class="step"><span class="n">1</span><div class="sc">` +
        `<h4>下载模板并填写</h4>` +
        `<div class="tpl"><span class="xls">XLSX</span>` +
        `<div><b>素质目标图谱导入模板.xlsx</b><i>含「素质关系」「素质信息」「总目标与价值底座」3 张工作表（填写层级关系、实体描述与顶檐底座文案）</i></div>` +
        `<button type="button" class="btn-sec sm" data-qg="template">下载模板</button></div>` +
        (has ? `<p class="alt">已经有图谱？<button type="button" class="qg-link" data-qg="export">下载当前图谱数据</button>，在它的基础上修改后再导入，格式与模板相同。</p>` : '') +
        `</div></section>` +
        `<section class="step"><span class="n">2</span><div class="sc">` +
        `<h4>上传填写好的文件</h4>` +
        `<label class="drop qg-imp-drop">${ICONS.upload}` +
        `<strong>拖拽 Excel 文件到这里，或 <u>点击上传</u></strong>` +
        `<i>仅支持 .xlsx / .xls，不超过 4MB</i>` +
        `<input type="file" name="workbook" hidden accept=".xlsx,.xls"></label>` +
        `<div class="fileok" data-qg-imp-file hidden><span class="xls">XLSX</span><div><b data-qg-imp-name></b><i data-qg-imp-info></i></div>` +
        `<button type="button" class="btn-sec sm" data-qg="reselect-workbook">重新选择</button></div>` +
        `</div></section>` +
        `<section class="step"><span class="n">3</span><div class="sc">` +
        `<h4>${has ? '选择导入方式' : '导入预览'}</h4>` +
        (has
          ? `<div class="cxmodes">` +
            `<label class="opt"><input type="radio" name="qg-impmode" value="merge" checked><div><b>补充与更新</b><i>按名称匹配：已有的更新描述，新的追加进图谱，不删除任何内容。</i></div></label>` +
            `<label class="opt"><input type="radio" name="qg-impmode" value="replace"><div><b>覆盖</b><i>清空当前图谱，完全按文件内容重建。</i></div></label>` +
            `</div>`
          : '') +
        `<div class="qg-preview"></div>` +
        `</div></section>`

      const dlg = this.dialog(
        '导入素质目标图谱',
        body,
        button('cancel', '取消', 'class="btn-sec"') + button('confirm-import', '确认导入', 'class="btn-pri qg-primary" disabled'),
        '用 Excel 模板批量创建或更新素质目标与素质点',
        '先上传填写好的文件',
        ICONS.impDlg,
      )
      this.draft = { kind }
      const impDrop = dlg.querySelector?.('.qg-imp-drop')
      if (impDrop) {
        impDrop.addEventListener?.('dragover', e => {
          e.preventDefault()
          impDrop.classList.add('over')
        })
        impDrop.addEventListener?.('dragleave', () => impDrop.classList.remove('over'))
        impDrop.addEventListener?.('drop', e => {
          e.preventDefault()
          impDrop.classList.remove('over')
          const f = e.dataTransfer?.files?.[0]
          if (f) void this.readWorkbookFile(f)
        })
      }
    }

    addMaterials(fileList) {
      if (this.draft?.kind !== 'ai') return
      const incoming = Array.from(fileList || [])
      if (!incoming.length) return
      const next = [...(this.draft.files || [])]
      for (const file of incoming) {
        if (file.size > 10 * 1024 * 1024) {
          this.message(file.name + ' 超过 10 MB。')
          continue
        }
        if (next.some(item => item.name === file.name && item.size === file.size)) continue
        if (next.length >= 5) {
          this.message('最多添加 5 份参考资料。')
          break
        }
        next.push(file)
      }
      this.draft.files = next
      if (next.length <= 5 && !incoming.some(file => file.size > 10 * 1024 * 1024)) this.message('')
      this.renderMaterialList()
    }

    renderMaterialList() {
      if (this.draft?.kind !== 'ai') return
      const files = this.draft.files || []
      const listEl = this.querySelector?.('.qg-file-list')
      const titleEl = this.querySelector?.('.qg-dropzone strong')
      if (titleEl) titleEl.textContent = files.length ? '已添加 ' + files.length + ' 份资料，可继续添加' : '培养方案/课程大纲/思政材料等'
      if (!listEl) return
      const formatSize = bytes =>
        bytes < 1024
          ? bytes + ' B'
          : bytes < 1024 * 1024
            ? (bytes / 1024).toFixed(1).replace(/\.0$/, '') + ' KB'
            : (bytes / 1024 / 1024).toFixed(1).replace(/\.0$/, '') + ' MB'
      listEl.innerHTML = files
        .map((file, idx) => {
          const ext = (file.name.split('.').pop() || 'FILE').toLowerCase()
          return (
            `<div class="qg-file-item">` +
            `<span class="ft" style="background:${TYPE_COLOR[ext] || '#8590ab'}">${escape(ext.toUpperCase().slice(0, 4))}</span>` +
            `<span class="fn qg-file-name" title="${escape(file.name)}">${escape(file.name)}</span>` +
            `<small class="fz qg-file-size">${formatSize(file.size)}</small>` +
            `<button type="button" class="qg-file-remove" data-qg="remove-material" data-index="${idx}" aria-label="移除 ${escape(file.name)}">✕</button>` +
            `</div>`
          )
        })
        .join('')
    }

    async readDraftMaterials(rawFiles = []) {
      const out = []
      for (const file of rawFiles) {
        if (!file?.name) continue
        if (typeof file.text === 'string') {
          out.push({ name: file.name, text: file.text })
          continue
        }
        try {
          if (root.AbilityDimensionModel?.readMaterials) {
            const parsed = await root.AbilityDimensionModel.readMaterials([file])
            if (parsed?.length) { out.push(...parsed); continue }
          }
        } catch {}
        out.push({ name: file.name, text: '' })
      }
      return out
    }

    renderOverwriteConfirm() {
      const container = this.querySelector?.('.gai-overwrite-confirm')
      if (!container || !this.draft) return
      const s = model.stats(this.goals)
      container.innerHTML =
        `<div class="gai-confirm-card">` +
        `<div class="gai-confirm-banner"><span class="gai-confirm-badge">高风险覆盖提示</span>` +
        `<strong>即将全量替换「${escape(this.context?.major || '当前专业')}」当前素质目标图谱</strong></div>` +
        `<div class="gai-confirm-stats"><span><b>${this.goals.length}</b> 个素质目标</span><span><b>${s.count}</b> 个素质点</span></div>` +
        `<p>选择「全新覆盖生成」将忽略当前图谱结构与已有手工修改，根据专业资料与本次上传附件从零重新构建完整图谱。</p>` +
        `<p class="gai-confirm-tip">如果仅需补充新素质点或局部归并优化，建议点击「返回修改」并选用「基于当前图谱修改」。</p>` +
        `</div>`
    }

    renderIncrementalDiff() {
      const container = this.querySelector?.('.gai-diff')
      const diff = this.draft?.diff
      if (!container || !diff) return
      const selected = this.draft.selectedDiffIds
      const items = diff.items || []
      const addItems = items.filter(i => i.type === 'add-point')
      const optItems = items.filter(i => i.type === 'optimize-node')
      const totalSelected = items.filter(i => selected.has(i.id)).length
      const allChecked = items.length > 0 && totalSelected === items.length
      const groups = [
        { type: 'add-point', title: '新增素质点', badge: '+', tone: 'add', items: addItems },
        { type: 'optimize-node', title: '节点优化与合并', badge: '~', tone: 'opt', items: optItems },
      ].filter(g => g.items.length > 0)

      const renderItem = item => {
        const checked = selected.has(item.id)
        if (item.type === 'add-point') {
          return (
            `<label class="gai-diff-item" data-selected="${checked}">` +
            `<input type="checkbox" data-qg-diff-item="${escape(item.id)}" ${checked ? 'checked' : ''}>` +
            `<div class="gai-diff-item-body">` +
            `<div class="gai-diff-item-top"><span class="gai-diff-tag is-add">+ 新增</span><strong>${escape(item.pointName)}</strong>` +
            `<span class="gai-diff-domain">${escape(item.goalName)}</span></div>` +
            `<div class="gai-diff-item-meta">归属目标：${escape(item.parentName)}${item.sourceLabel ? ` · 来源：${escape(item.sourceLabel)}` : ''}</div>` +
            `${item.description ? `<p class="gai-diff-item-desc">${escape(item.description)}</p>` : ''}` +
            `</div></label>`
          )
        }
        const beforeText = item.kind === 'merge' ? (item.beforeNames || []).join(' + ') : item.beforeName
        return (
          `<label class="gai-diff-item" data-selected="${checked}">` +
          `<input type="checkbox" data-qg-diff-item="${escape(item.id)}" ${checked ? 'checked' : ''}>` +
          `<div class="gai-diff-item-body">` +
          `<div class="gai-diff-item-top"><span class="gai-diff-tag is-opt">${item.kind === 'merge' ? '~ 合并' : '~ 优化'}</span>` +
          `<span class="gai-diff-domain">${escape(item.goalName)}</span></div>` +
          `<div class="gai-diff-compare"><span class="gai-diff-before">${escape(beforeText)}</span><span class="gai-diff-arrow" aria-hidden="true">→</span><span class="gai-diff-after">${escape(item.afterName)}</span></div>` +
          `${item.reason ? `<p class="gai-diff-item-desc">${escape(item.reason)}</p>` : ''}` +
          `</div></label>`
        )
      }

      container.innerHTML =
        `<div class="gai-diff-summary"><div class="gai-diff-stats">` +
        `<span class="gai-diff-pill is-add">+${addItems.length} 新增素质点</span>` +
        `${diff.scope === 'adjust' ? `<span class="gai-diff-pill is-opt">~${optItems.length} 节点优化</span>` : '<span class="gai-diff-pill is-guard">现有节点零删改</span>'}` +
        `</div><label class="gai-diff-select-all"><input type="checkbox" data-qg-diff-all ${allChecked ? 'checked' : ''}>` +
        `<span>全选（已选 ${totalSelected} / ${items.length} 项）</span></label></div>` +
        `<div class="gai-diff-groups">${groups.length ? groups.map(g => {
          const gSel = g.items.filter(i => selected.has(i.id)).length
          const gAll = gSel === g.items.length
          return `<section class="gai-diff-group"><header class="gai-diff-group-head">` +
            `<label class="gai-diff-group-check"><input type="checkbox" data-qg-diff-group="${g.type}" ${gAll ? 'checked' : ''}>` +
            `<span class="gai-diff-group-mark is-${g.tone}">${g.badge}</span><strong>${g.title}</strong></label>` +
            `<small>已选 ${gSel} / ${g.items.length}</small></header>` +
            `<div class="gai-diff-list">${g.items.map(renderItem).join('')}</div></section>`
        }).join('') : '<p class="gai-diff-empty">未检测到可增量应用的新增或优化项，请返回调整修改要求或补充附件。</p>'}</div>`

      const allBox = container.querySelector('[data-qg-diff-all]')
      if (allBox) allBox.indeterminate = totalSelected > 0 && totalSelected < items.length
      for (const g of groups) {
        const gSel = g.items.filter(i => selected.has(i.id)).length
        const gBox = container.querySelector(`[data-qg-diff-group="${g.type}"]`)
        if (gBox) gBox.indeterminate = gSel > 0 && gSel < g.items.length
      }
    }

    updateAiDialog() {
      const dlg = this.querySelector?.('.qg-dialog.gai-dialog')
      const draft = this.draft
      if (!dlg || !draft?.hasGraph) return
      const busy = Boolean(this.job)
      const isIncremental = draft.aiMode === 'incremental'
      const currentView = busy ? 'generating' : (draft.view || 'form')
      dlg.dataset.aiView = currentView
      dlg.toggleAttribute?.('data-generating', busy)

      const titleEl = dlg.querySelector('.dh h3')
      const subEl = dlg.querySelector('.dh .qg-dialog-sub')
      if (titleEl) {
        if (currentView === 'preview') titleEl.textContent = '增量修改预览确认'
        else if (currentView === 'confirm-overwrite') titleEl.textContent = '确认覆盖当前图谱？'
        else titleEl.textContent = 'AI智能生成'
      }
      if (subEl) {
        if (currentView === 'preview') subEl.textContent = `已生成 ${draft.diff?.items?.length || 0} 项增量建议，请勾选要采纳的修改，未涉及的现有结构将完整保留`
        else if (currentView === 'confirm-overwrite') subEl.textContent = '全新覆盖生成将替换当前图谱中的全部素质目标与素质点'
        else if (isIncremental) subEl.textContent = '在现有图谱基础上按需增补或优化，保留已沉淀结构'
        else subEl.textContent = '基于平台已有的专业数据和上传的资料，重新生成完整素质目标图谱'
      }

      dlg.querySelectorAll('[data-qg="ai-mode"]').forEach(card => {
        card.setAttribute('aria-checked', String(card.dataset.mode === draft.aiMode))
        card.disabled = busy
      })
      const scopeSection = dlg.querySelector('.gai-scope-section')
      if (scopeSection) {
        scopeSection.hidden = !isIncremental
        scopeSection.querySelectorAll('[name="qg-ai-scope"]').forEach(input => {
          const checked = input.value === draft.scope
          input.checked = checked
          input.disabled = busy
          input.closest('.gai-scope-option')?.setAttribute('data-checked', String(checked))
        })
      }

      const reqHead = dlg.querySelector('.gai-req-head')
      if (reqHead) {
        reqHead.innerHTML = isIncremental
          ? '修改要求 <em>可选 · 告诉 AI 你希望如何增补或优化</em>'
          : '补充要求 <em>可选 · 告诉 AI 你希望怎么组织</em>'
      }
      const focusEl = dlg.querySelector('[name="focus"]')
      if (focusEl) {
        focusEl.placeholder = isIncremental
          ? '例如：结合思政材料补充 AI 伦理与数据合规自觉相关素质点。'
          : '例如：素质目标对齐培养方案；把思想政治素质放在第一位；素质点用学生可以做到的可观测行为来描述。'
        focusEl.disabled = busy
      }

      const body = dlg.querySelector('.db')
      const foot = dlg.querySelector('.df')
      const prog = dlg.querySelector('.gai-progress')
      const conf = dlg.querySelector('.gai-overwrite-confirm')
      const diff = dlg.querySelector('.gai-diff')
      if (body) body.hidden = currentView !== 'form'
      if (prog) prog.hidden = currentView !== 'generating'
      if (conf) {
        conf.hidden = currentView !== 'confirm-overwrite'
        if (currentView === 'confirm-overwrite') this.renderOverwriteConfirm()
      }
      if (diff) {
        diff.hidden = currentView !== 'preview'
        if (currentView === 'preview') this.renderIncrementalDiff()
      }
      if (foot) foot.hidden = currentView === 'generating'

      if (currentView === 'generating' && prog) {
        const steps = ['解析当前素质目标与参考资料', '识别素质缺口与育人增补方向', '校验修改范围约束与层级映射', '生成增量变更预览方案']
        const ol = prog.querySelector('.gai-steps')
        if (ol) {
          ol.innerHTML = steps
            .map((label, idx) => `<li data-state="${idx < draft.stage ? 'done' : idx === draft.stage ? 'active' : 'wait'}"${idx === draft.stage ? ' aria-current="step"' : ''}>${label}</li>`)
            .join('')
        }
        const detail = prog.querySelector('.gai-progress-detail')
        if (detail) detail.textContent = draft.progress || ''
        return
      }

      const note = dlg.querySelector('.qg-foot-note')
      const actions = dlg.querySelector('.df-actions')
      const errText = dlg.querySelector('[role="alert"]')?.textContent || ''
      if (note) {
        note.classList.remove('is-info', 'is-warn')
        if (currentView === 'form') {
          note.textContent = isIncremental
            ? '基于当前图谱增量生成，生成后可预览变更再应用'
            : `将完全覆盖当前图谱（现有 ${model.stats(this.goals).count} 个素质点将被替换）`
          note.classList.add(isIncremental ? 'is-info' : 'is-warn')
        } else if (currentView === 'confirm-overwrite') {
          note.textContent = '覆盖操作不可撤销，请确认'
          note.classList.add('is-warn')
        } else if (currentView === 'preview') {
          const selCount = (draft.diff?.items || []).filter(i => draft.selectedDiffIds.has(i.id)).length
          note.textContent = selCount > 0 ? '未涉及的现有素质目标与结构将完整保留' : '请至少勾选 1 项变更后再应用'
          note.classList.add(selCount > 0 ? 'is-info' : 'is-warn')
        }
        note.hidden = Boolean(errText)
      }
      if (actions) {
        if (currentView === 'form') {
          actions.innerHTML =
            button('cancel', '取消', 'class="btn-sec"') +
            button('ai-submit', isIncremental ? '开始优化' : '覆盖生成', isIncremental ? 'class="btn-pri qg-primary"' : 'class="btn-pri qg-primary danger"')
        } else if (currentView === 'confirm-overwrite') {
          actions.innerHTML =
            button('overwrite-back', '返回修改', 'class="btn-sec"') +
            button('confirm-overwrite', '确认覆盖生成', 'class="btn-pri qg-primary danger"')
        } else if (currentView === 'preview') {
          const selCount = (draft.diff?.items || []).filter(i => draft.selectedDiffIds.has(i.id)).length
          actions.innerHTML =
            button('diff-back', '返回调整', 'class="btn-sec"') +
            `<button type="button" class="btn-pri qg-primary" data-qg="diff-apply"${selCount > 0 ? '' : ' disabled'}>应用所选修改${selCount > 0 ? ` (${selCount})` : ''}</button>`
        }
      }
    }

    async runIncremental() {
      const draft = this.draft
      if (!draft?.hasGraph || this.job) return
      const controller = new AbortController()
      this.job = controller
      const focus = this.querySelector?.('.qg-dialog [name="focus"]')?.value?.trim() || draft.focus || ''
      draft.focus = focus
      draft.stage = 0
      draft.progress = '正在解析当前素质目标与参考资料…'
      this.message('')
      this.updateAiDialog()
      try {
        const materials = await this.readDraftMaterials(draft.files || [])
        if (this.job !== controller || this.draft !== draft) return
        const diff = await model.generateIncremental(
          this.goals,
          { major: this.context?.major || '', scope: draft.scope, requirements: focus, materials },
          {
            signal: controller.signal,
            delayMs: 110,
            onProgress: ({ completed, message }) => {
              if (this.job !== controller || this.draft !== draft) return
              draft.stage = Math.min(3, completed)
              draft.progress = message
              this.updateAiDialog()
            },
          },
        )
        if (this.job !== controller || this.draft !== draft) return
        this.job = null
        draft.diff = diff
        draft.selectedDiffIds = new Set((diff.items || []).map(i => i.id))
        draft.view = 'preview'
        draft.stage = 0
        draft.progress = ''
        this.updateAiDialog()
      } catch (e) {
        if (this.job !== controller || this.draft !== draft) return
        this.job = null
        draft.view = 'form'
        draft.stage = 0
        draft.progress = ''
        this.updateAiDialog()
        this.message(e.message || '增量分析失败，请重试。')
      }
    }

    applyIncrementalChanges() {
      const draft = this.draft
      if (!draft?.diff || this.job) return
      const selectedIds = [...draft.selectedDiffIds]
      if (!selectedIds.length) {
        this.message('请至少勾选 1 项变更后再应用。')
        return
      }
      try {
        const { goals, summary } = model.applyIncrementalDiff(this.goals, draft.diff, selectedIds)
        const basis = {
          ...(this.basis || {}),
          mode: 'incremental',
          scope: draft.diff.scope,
          materials: [...new Set([...(this.basis?.materials || []), ...(draft.diff.fileNames || [])])],
          focus: draft.diff.requirements || this.basis?.focus || '',
          updatedAt: new Date().toISOString(),
        }
        this.persist(goals, basis, true, this.hub)
        this.closeDialog()
        this.edit = false
        this.selection = null
        this.popDraft = null
        this.treeRoot = null
        this.treeData = null
        this.autoFit = true
        this.render()
        this.toast(`已应用增量修改（新增 ${summary.addedPoints}，优化 ${summary.optimizedNodes + summary.mergedNodes}）`)
      } catch (e) {
        this.message(e.message || '应用增量修改失败，请重试。')
      }
    }

    localGenerationResult() {
      const focus = this.querySelector?.('.qg-dialog [name="focus"]')?.value?.trim() || ''
      const materials = (this.draft?.files || []).map(file => file.name)
      const isBio = String(this.context?.major || '').trim().replace(/专业$/, '') === '生物制造'
      return {
        goals: structuredClone(this.original),
        basis: {
          source: isBio ? '《生物制造专业人才培养方案》 · 素质目标' : '培养方案 · 毕业要求',
          materials,
          focus,
        },
      }
    }

    applyGenerated(goals, basis) {
      this.persist(goals, { ...basis, updatedAt: new Date().toISOString() })
      this.closeDialog()
      this.edit = false
      this.selection = null
      this.popDraft = null
      this.treeRoot = null
      this.treeData = null
      this.expanded = new Set()
      this.searchQuery = ''
      this.searchMatch = null
      this.autoFit = true
      this.notice = ''
      this.render()
      this.toast('已生成素质目标图谱')
    }

    sourceList() {
      const { courses = [], plan, ownCatalogue } = this.context || {}
      return [
        { id: 'requirements', label: '素质要求', value: this.original.map(goal => goal.name + '：' + goal.description).join('\n') },
        { id: 'plan', label: '培养方案', value: plan?.text },
        { id: 'courses', label: '课程体系', value: courses.map(course => course.name || course).join('、') },
        {
          id: 'jobs',
          label: '岗位能力资料',
          value: ownCatalogue ? (root.TalentPlanData?.jobs || []).flatMap(job => job.abilities.map(item => item.name)).join('、') : '',
        },
      ].filter(item => item.value)
    }

    preview(goals, hub = null) {
      if (!this.draft) return
      this.draft.goals = goals
      this.draft.hub = hub
      const { count, depth } = model.stats(goals)
      const prevEl = this.querySelector?.('.qg-preview')
      if (prevEl) {
        const hubSummary = hub ? `，顶檐「<b>${escape(hub.title)}</b>」` : ''
        prevEl.innerHTML = `<div class="cxsum">已读取 <b>${goals.length}</b> 个素质目标、<b>${count}</b> 个素质点（最深 <b>${depth}</b> 级）${hubSummary}。</div>`
      }
      const btn = this.querySelector?.('[data-qg="confirm-import"]')
      if (btn) btn.disabled = false
      const note = this.querySelector?.('.qg-dialog .qg-foot-note')
      if (note) {
        note.hidden = false
        note.textContent = '确认后写入图谱'
      }
      this.message('')
    }

    async readWorkbookFile(file) {
      const draft = this.draft
      if (!file || !draft) return
      const token = Symbol()
      draft.token = token
      this.querySelector?.('.qg-preview')?.replaceChildren?.()
      const btn = this.querySelector?.('[data-qg="confirm-import"]')
      if (btn) btn.disabled = true
      this.message('')
      const dropEl = this.querySelector?.('.qg-imp-drop')
      const fileCard = this.querySelector?.('[data-qg-imp-file]')
      const fileName = this.querySelector?.('[data-qg-imp-name]')
      const fileInfo = this.querySelector?.('[data-qg-imp-info]')
      try {
        if (!/\.xlsx?$/i.test(file.name) || file.size > 4 * 1024 * 1024) throw new Error('请选择 4 MB 以内的 Excel 工作簿。')
        if (!root.XLSX) throw new Error('Excel 组件未加载，请刷新后重试。')
        const bytes = await file.arrayBuffer()
        if (this.draft !== draft || draft.token !== token) return
        const book = root.XLSX.read(bytes, { type: 'array' })
        const parsed = model.parseWorkbook ? model.parseWorkbook(book, root.XLSX) : { goals: model.fromWorkbook(book, root.XLSX), hub: null }
        const goals = parsed.goals
        const hub = parsed.hub || null
        draft.basis = { source: '模板导入', materials: [file.name] }
        draft.hub = hub
        if (dropEl && fileCard) {
          dropEl.hidden = true
          fileCard.hidden = false
          fileCard.classList.remove('bad')
          if (fileName) fileName.textContent = file.name
          const { count } = model.stats(goals)
          if (fileInfo) {
            fileInfo.textContent =
              `${Math.max(1, Math.round(file.size / 1024))} KB · 读取到 ${goals.length} 个素质目标、${count} 个素质点` +
              (hub ? '（含总目标与价值底座）' : '')
          }
        }
        this.preview(goals, hub)
      } catch (error) {
        if (this.draft === draft && draft.token === token) {
          if (dropEl && fileCard) {
            dropEl.hidden = true
            fileCard.hidden = false
            fileCard.classList.add('bad')
            if (fileName) fileName.textContent = file.name
            if (fileInfo) fileInfo.textContent = error.message
          }
          this.message(error.message)
        }
      }
    }

    async generate(target) {
      if (this.job || !this.draft) return
      const draft = this.draft
      const controller = new AbortController()
      this.job = controller
      const dialog = this.querySelector?.('dialog')
      const { major } = this.context
      if (target) {
        target.disabled = true
        target.textContent = '正在生成…'
      }
      this.message('')
      let result = null
      try {
        const sources = this.sourceList().map(item => ({ name: item.label, text: item.value.slice(0, 6000) }))
        const files = draft.files?.length ? draft.files : Array.from(dialog?.querySelector?.('[name=materials]')?.files || [])
        const attachments = files.length ? await root.AbilityDimensionModel.readMaterials(files) : []
        if (this.draft !== draft || controller.signal.aborted) return
        sources.push(...attachments)
        if (!sources.length) throw new Error('请上传参考资料或完善专业培养信息后再生成。')
        const scale = 'standard'
        const focus = dialog?.querySelector?.('[name=focus]')?.value?.trim() || ''
        const response = await fetch('/api/quality-goal', {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          signal: controller.signal,
          body: JSON.stringify({ major, sources, scale, focus }),
        })
        if (!response.ok) throw new Error(response.status === 503 ? '当前服务未配置生成模型。' : 'AI 服务暂未能生成素质目标图谱，请重试。')
        const data = await response.json()
        if (this.draft !== draft || controller.signal.aborted) return
        if (data.major !== major) throw new Error('返回的专业与当前专业不一致。')
        result = {
          goals: model.normalize(data.goals),
          basis: { source: 'AI 编制建议 · 待审核', model: data.model, materials: sources.map(item => item.name), scale, focus },
        }
      } catch (error) {
        if (this.draft !== draft || controller.signal.aborted) return
        if (this.original.length) {
          result = this.localGenerationResult()
        } else {
          this.message(error.message || '生成失败，请重试。')
          if (target) {
            target.disabled = false
            target.textContent = '重新生成'
          }
          return
        }
      } finally {
        if (this.job === controller) this.job = null
      }
      if (result && this.draft === draft && !controller.signal.aborted) {
        try {
          this.applyGenerated(result.goals, result.basis)
        } catch (error) {
          this.message(error.message || '保存图谱失败，请重试。')
          if (target) {
            target.disabled = false
            target.textContent = '重新生成'
          }
        }
      }
    }

    async onChange(event) {
      if (this.readOnly) return
      if (event.target.name === 'materials') {
        const files = [...(event.target.files || [])]
        event.target.value = ''
        this.addMaterials(files)
        return
      }
      if (event.target.name === 'workbook') {
        const file = event.target.files?.[0]
        event.target.value = ''
        await this.readWorkbookFile(file)
        return
      }
      if (event.target.name === 'qg-ai-scope' && this.draft?.hasGraph) {
        this.draft.scope = event.target.value === 'adjust' ? 'adjust' : 'append'
        this.updateAiDialog()
        return
      }
      if (event.target.matches?.('[data-qg-diff-item]') && this.draft?.diff) {
        const idVal = event.target.getAttribute('data-qg-diff-item')
        if (event.target.checked) this.draft.selectedDiffIds.add(idVal)
        else this.draft.selectedDiffIds.delete(idVal)
        this.updateAiDialog()
        return
      }
      if (event.target.matches?.('[data-qg-diff-group]') && this.draft?.diff) {
        const gType = event.target.getAttribute('data-qg-diff-group')
        for (const item of this.draft.diff.items.filter(i => i.type === gType)) {
          if (event.target.checked) this.draft.selectedDiffIds.add(item.id)
          else this.draft.selectedDiffIds.delete(item.id)
        }
        this.updateAiDialog()
        return
      }
      if (event.target.matches?.('[data-qg-diff-all]') && this.draft?.diff) {
        if (event.target.checked) this.draft.selectedDiffIds = new Set(this.draft.diff.items.map(i => i.id))
        else this.draft.selectedDiffIds.clear()
        this.updateAiDialog()
      }
    }

    onInput(event) {
      if (event?.target?.matches?.('[name="quality-search"]')) {
        this.searchQuery = event.target.value
        this.searchOpen = true
        this.searchActiveIdx = 0
        if (!this.searchQuery.trim() && this.searchMatch) {
          this.searchMatch = null
          this.render(null, { preserveView: true })
          const input = this.querySelector?.('.qg-search-input')
          input?.focus?.({ preventScroll: true })
        }
        this.renderSearchMenu()
      }
    }

    onClick(event) {
      const target = event.target.closest?.('button[data-qg]') || event.target.closest?.('[data-qg]')
      if (!target) {
        if (
          !this.wasDrag &&
          event.target.closest?.('.cx-stage') &&
          !event.target.closest?.('.cx-pop, .cx-editbar, .cx-zoom, .cx-lvctl, .tpanel')
        ) {
          this.dismiss()
        }
        return
      }
      if (!this.contains(target)) return
      if (this.wasDrag && target.closest?.('svg.cx-svg')) {
        this.wasDrag = false
        return
      }

      const action = target.dataset.qg
      const i = Number(target.dataset.goal)
      const path = target.dataset.point ?? null

      if (action === 'clear-search') {
        this.clearSearch()
        return
      }
      if (action === 'search-pick') {
        const picked = this.currentSearchItems?.[Number(target.dataset.idx)]
        if (picked) this.pickSearchItem(picked)
        return
      }

      if (action === 'pillars' || action === 'levels' || action === 'level') {
        if (action === 'level') this.depth = Number(target.dataset.depth)
        if (action === 'pillars' || action === 'levels') {
          if (this.layout === action) return
          this.layout = action
          try {
            if (this.storageKey) localStorage.setItem(this.storageKey + ':view', action)
          } catch {}
        }
        this.selection = null
        this.popDraft = null
        this.treeRoot = null
        this.autoFit = true
        this.render(null, { anim: true })
        return
      }

      if (action === 'close-tree') {
        this.treeRoot = null
        this.selection = null
        this.popDraft = null
        this.autoFit = true
        this.render(null, { anim: true })
        return
      }

      if (action === 'open-tree') {
        this.treeRoot = { goal: i, point: String(pathParts(path)[0]) }
        this.selection = null
        this.popDraft = null
        this.autoFit = true
        this.render(null, { anim: true, treeAnim: true })
        return
      }

      if (action === 'reveal-level') {
        this.depth = pathParts(path).length + 1
        this.autoFit = true
        this.render(null, { anim: true })
        return
      }

      if (['goal', 'point', 'inspect', 'hub', 'foundation', 'tree-node', 'tree-head'].includes(action)) {
        const isHub = action === 'hub' || action === 'foundation'
        const anchor = action === 'foundation' ? 'foundation' : action === 'hub' ? 'roof' : null

        if (action === 'point' && this.layout === 'pillars') {
          const parts = pathParts(path)
          const ptNode = nodeAt(this.goals[i], path)
          if (parts.length === 1 && ptNode?.children?.length) {
            const isOpen = Boolean(this.treeRoot && this.treeRoot.goal === i && this.treeRoot.point === path)
            this.treeRoot = isOpen ? null : { goal: i, point: path }
            this.selection = null
            this.popDraft =
              this.edit && !this.readOnly && !isOpen ? { kind: 'node', i, path, add: false, confirmDelete: false } : null
            this.autoFit = true
            this.render(null, { anim: true, treeAnim: Boolean(this.treeRoot) })
            return
          }
        }

        if (this.edit && !this.readOnly && action !== 'inspect') {
          if (action === 'hub') return this.openHubEditor('title')
          if (action === 'foundation') return this.openHubEditor('foundation')
          if (this.treeRoot && (action === 'goal' || (action === 'point' && pathParts(path).length === 1))) {
            this.treeRoot = null
          }
          return this.openEditor(i, path, false)
        }

        const goal = isHub ? null : i
        if (
          action !== 'inspect' &&
          !this.popDraft &&
          this.selection?.goal === goal &&
          this.selection.point === path &&
          (goal !== null || this.selection.anchor === anchor)
        ) {
          return this.dismiss()
        }

        if (action === 'inspect' && path !== null) {
          const parts = pathParts(path)
          if (this.layout === 'levels') {
            this.depth = Math.max(this.depth, parts.length)
          } else {
            const l1 = String(parts[0])
            if (parts.length > 1 || nodeAt(this.goals[i], l1)?.children?.length) {
              this.treeRoot = { goal: i, point: l1 }
              this.autoFit = true
            }
          }
        } else if (!['tree-node', 'tree-head', 'inspect'].includes(action) && this.treeRoot) {
          this.treeRoot = null
          this.autoFit = true
        }

        this.popDraft = null
        this.selection = goal === null ? { goal: null, point: null, anchor } : { goal, point: path }
        this.render(null, { preserveView: !this.autoFit, scrollToAnchor: action === 'inspect' })
        return
      }

      if (action === 'close') return this.dismiss()
      if (action === 'fit') return this.fit(true, true)
      if (action === 'plus' || action === 'minus') {
        const stage = this.querySelector?.('.cx-stage')
        const W = stage?.clientWidth || 960
        const H = stage?.clientHeight || 620
        return this.zoomAt(W / 2, H / 2, action === 'plus' ? 1.25 : 0.8, true)
      }

      if (this.readOnly) return

      try {
        switch (action) {
          case 'theme':
            return this.toggleTheme(target)
          case 'view':
          case 'edit':
          case 'toggle-edit':
            this.edit = action === 'toggle-edit' ? !this.edit : action === 'edit'
            this.selection = null
            this.popDraft = null
            this.autoFit = true
            return this.render()
          case 'edit-node':
            return this.openEditor(i, path, false)
          case 'edit-hub':
            return this.openHubEditor(this.selection?.anchor === 'foundation' ? 'foundation' : 'title')
          case 'save-hub':
            return this.saveHubEdit()
          case 'reset-hub': {
            const defaults = this.defaultHub()
            const container = this.querySelector?.('.cx-pop.on') || this.querySelector?.('dialog')
            if (container) {
              const t = container.querySelector('[name="title"]')
              const s = container.querySelector('[name="subtitle"]')
              const f = container.querySelector('[name="foundation"]')
              if (t) t.value = defaults.title
              if (s) s.value = defaults.subtitle
              if (f) f.value = defaults.foundation
            }
            this.message('')
            return
          }
          case 'add-goal':
            if (this.goals.length >= 36) throw new Error('每张图谱最多支持 36 个素质目标。')
            return this.openEditor(this.goals.length, null, true)
          case 'add-point':
            return this.addPoint(i, path)
          case 'pop-add-sub': {
            if (!this.popDraft) return
            return this.addPoint(this.popDraft.i, this.popDraft.path)
          }
          case 'save':
            return this.saveEdit(false, false)
          case 'save-add':
            return this.saveEdit(false, true)
          case 'delete':
            if (this.popDraft && this.querySelector?.('.cx-pop.on')) {
              this.popDraft.confirmDelete = true
              this.syncPop()
              return
            }
            return this.saveEdit(true, false)
          case 'confirm-delete':
            return this.saveEdit(true, false)
          case 'undo': {
            const previous = this.history.pop()
            if (!previous) return
            this.persist(previous.goals, previous.basis, false, previous.hub ?? null)
            this.selection = null
            this.popDraft = null
            this.autoFit = true
            this.render()
            this.toast('已撤销上一步')
            return
          }
          case 'ai':
          case 'import':
            return this.openAuthor(action)
          case 'ai-mode': {
            if (!this.draft?.hasGraph || this.job) return
            this.draft.aiMode = target.dataset.mode === 'overwrite' ? 'overwrite' : 'incremental'
            this.message('')
            this.updateAiDialog()
            return
          }
          case 'ai-submit': {
            if (!this.draft?.hasGraph || this.job) return
            if (this.draft.aiMode === 'incremental') return void this.runIncremental()
            this.draft.view = 'confirm-overwrite'
            this.message('')
            this.updateAiDialog()
            return
          }
          case 'overwrite-back':
          case 'diff-back': {
            if (!this.draft?.hasGraph || this.job) return
            this.draft.view = 'form'
            this.message('')
            this.updateAiDialog()
            return
          }
          case 'confirm-overwrite': {
            if (!this.draft?.hasGraph || this.job) return
            if (location.protocol === 'file:' && this.original.length) {
              const { goals, basis } = this.localGenerationResult()
              return this.applyGenerated(goals, basis)
            }
            this.draft.view = 'form'
            this.updateAiDialog()
            return void this.generate(target)
          }
          case 'diff-apply':
            return this.applyIncrementalChanges()
          case 'reselect-workbook': {
            if (!this.draft) return
            this.draft.goals = null
            this.draft.hub = null
            const dropEl = this.querySelector?.('.qg-imp-drop')
            const fileCard = this.querySelector?.('[data-qg-imp-file]')
            if (dropEl) dropEl.hidden = false
            if (fileCard) fileCard.hidden = true
            this.querySelector?.('.qg-preview')?.replaceChildren?.()
            const btn = this.querySelector?.('[data-qg="confirm-import"]')
            if (btn) btn.disabled = true
            this.querySelector?.('[name="workbook"]')?.click?.()
            return
          }
          case 'remove-material': {
            if (this.draft?.kind !== 'ai') return
            const idx = Number(target.dataset.index)
            if (Number.isInteger(idx)) this.draft.files.splice(idx, 1)
            this.message('')
            return this.renderMaterialList()
          }
          case 'generate':
            return void this.generate(target)
          case 'local': {
            if (!this.original.length) return
            const { goals, basis } = this.localGenerationResult()
            return this.applyGenerated(goals, basis)
          }
          case 'template': {
            const link = document.createElement('a')
            link.href = './src/quality-goal/素质目标图谱导入模板.xlsx'
            link.download = '素质目标图谱导入模板.xlsx'
            document.body.append(link)
            link.click()
            link.remove()
            return
          }
          case 'toggle-export':
            return this.toggleExportMenu()
          case 'export-screenshot':
            return void this.exportCurrentScreenshot()
          case 'export-template':
            return this.exportTemplateData()
          case 'export': {
            const x = root.XLSX
            if (!x) throw new Error('Excel 组件未加载，请刷新后重试。')
            return x.writeFile(model.workbook(x, this.goals, this.activeHub()), (this.context.major || '专业') + '-素质目标图谱.xlsx')
          }
          case 'confirm-import': {
            if (!this.draft?.goals) return
            const modeVal = this.querySelector?.('[name="qg-impmode"]:checked')?.value || 'replace'
            const isMerge = modeVal === 'merge' && this.goals.length > 0
            const next = isMerge ? model.merge(this.goals, this.draft.goals, false) : this.draft.goals
            const nextHub = this.draft.hub ?? (isMerge ? this.hub : null)
            this.persist(next, { ...this.draft.basis, updatedAt: new Date().toISOString() }, true, nextHub)
            this.closeDialog()
            this.edit = false
            this.selection = null
            this.popDraft = null
            this.treeRoot = null
            this.autoFit = true
            this.render()
            this.toast('导入完成')
            return
          }
          case 'apply':
          case 'replace':
          case 'merge': {
            const next = action === 'merge' ? model.merge(this.goals, this.draft.goals, this.draft.kind === 'ai') : this.draft.goals
            const nextHub = this.draft.hub ?? (action === 'merge' ? this.hub : null)
            this.persist(next, { ...this.draft.basis, updatedAt: new Date().toISOString() }, true, nextHub)
            this.closeDialog()
            this.edit = false
            this.selection = null
            this.popDraft = null
            this.treeRoot = null
            this.autoFit = true
            return this.render()
          }
          case 'cancel':
            return this.closeDialog()
        }
      } catch (error) {
        this.message(error.message)
      }
    }
  }

  customElements.define('quality-goal-graph', QualityGoalGraph)
})(globalThis)
