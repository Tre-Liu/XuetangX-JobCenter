// Flat-top axial coordinates & SVG geometry helpers for Ability Dimension Graph (能力维度图谱),
// aligned with 3图谱-8.html while preserving all existing exports.
;(function (root) {
  const PALETTE = ['#3d6bf3', '#0f9e9a', '#5a62ee', '#1592c4', '#7078f2', '#2a7fe0', '#0e86a6', '#4f8cf6']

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
      halo: '#ffffff',
      haloA: [0.75, 0.5],
      hexBg: ['rgba(255,255,255,.7)', 'rgba(255,255,255,.5)', 'rgba(255,255,255,.3)'],
      hexLine: ['#dfe7f6', '#e6ecf8', '#edf1fa'],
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
      halo: '#1b2c60',
      haloA: [0.5, 0.22],
      hexBg: ['rgba(130,155,230,.06)', 'rgba(130,155,230,.04)', 'rgba(130,155,230,.025)'],
      hexLine: ['rgba(130,155,230,.16)', 'rgba(130,155,230,.11)', 'rgba(130,155,230,.07)'],
    },
  }

  const f1 = v => Math.round(v * 10) / 10
  const rgbOf = hex => {
    const n = parseInt(hex.slice(1), 16)
    return [n >> 16, (n >> 8) & 255, n & 255]
  }
  const blend = (hex, to, t) => 'rgb(' + rgbOf(hex).map((x, i) => Math.round(x + (to[i] - x) * t)).join(',') + ')'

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

  const hexPts = rad => Array.from({ length: 6 }, (_, i) => [rad * Math.cos((Math.PI / 3) * i), rad * Math.sin((Math.PI / 3) * i)])
  const hexD = (rad, r) => roundPoly(hexPts(rad), r)

  function elbow(x1, y1, x2, y2, mx, r = 7) {
    if (Math.abs(y2 - y1) < 0.5) return `M${f1(x1)},${f1(y1)}H${f1(x2)}`
    const s = y2 > y1 ? 1 : -1
    const k = Math.max(0, Math.min(r, Math.abs(y2 - y1) / 2, Math.abs(x2 - mx), Math.abs(mx - x1)))
    return `M${f1(x1)},${f1(y1)}H${f1(mx - k)}Q${f1(mx)},${f1(y1)} ${f1(mx)},${f1(y1 + s * k)}V${f1(y2 - s * k)}Q${f1(mx)},${f1(y2)} ${f1(mx + k)},${f1(y2)}H${f1(x2)}`
  }

  // 3图谱-8.html honeyLayout (R = 48): clusters of flat-top hexes around each core ability, separated by >= 1 cell, surrounded by a 3-band hex board.
  const HEX_D = [
    [1, 0],
    [1, -1],
    [0, -1],
    [-1, 0],
    [-1, 1],
    [0, 1],
  ]

  function honeyLayout(tree, R = 48) {
    const S3 = Math.sqrt(3)
    const key = (q, r) => q * 1000 + r
    const px = (q, r) => [R * 1.5 * q, R * S3 * (r + q / 2)]
    const hd = (q, r) => (Math.abs(q) + Math.abs(r) + Math.abs(q + r)) / 2
    const occ = new Map()
    const free = (q, r, ci) => {
      if (occ.has(key(q, r))) return false
      for (const [dq, dr] of HEX_D) {
        const o = occ.get(key(q + dq, r + dr))
        if (o !== undefined && o !== ci) return false
      }
      return true
    }

    const N = tree.length
    const sizes = tree.map(c => 1 + (c.children?.length || 0))
    const rad = s => (Math.sqrt(12 * s - 3) - 3) / 6
    const arc = sizes.reduce((t, s) => t + 2 * rad(s) + 1.7, 0)
    const D = N < 2 ? 0 : Math.max(1.6, (arc / (2 * Math.PI)) * 0.7)
    const step = R * S3
    const clusters = []

    tree.forEach((c, i) => {
      const th = -Math.PI / 2 + (i * 2 * Math.PI) / Math.max(N, 1)
      const Dr = (D + (N < 2 ? 0 : rad(sizes[i]) * 0.2)) * step
      const T = [Math.cos(th) * Dr, Math.sin(th) * Dr]
      let seed = [0, 0]
      let bd = Infinity
      const lim = Math.ceil(D + 11)
      for (let q = -lim; q <= lim; q++) {
        for (let r = -lim; r <= lim; r++) {
          if (!free(q, r, i)) continue
          const [x, y] = px(q, r)
          const dist = Math.hypot(x - T[0], y - T[1])
          if (dist < bd) {
            bd = dist
            seed = [q, r]
          }
        }
      }
      const cells = [seed]
      occ.set(key(...seed), i)
      const [sx, sy] = px(...seed)
      const grow = strict => {
        let fb = null
        let fd = Infinity
        for (const [q, r] of cells) {
          for (const [dq, dr] of HEX_D) {
            const nq = q + dq
            const nr = r + dr
            if (strict ? !free(nq, nr, i) : occ.has(key(nq, nr))) continue
            const [x, y] = px(nq, nr)
            const dist = Math.hypot(x - sx, y - sy) + Math.hypot(x, y) * 0.04
            if (dist < fd - 1e-6) {
              fd = dist
              fb = [nq, nr]
            }
          }
        }
        return fb
      }
      while (cells.length < sizes[i]) {
        const fb = grow(true) || grow(false)
        if (!fb) break
        cells.push(fb)
        occ.set(key(...fb), i)
      }
      const rest = cells
        .slice(1)
        .sort(
          (a, b) =>
            hd(a[0] - seed[0], a[1] - seed[1]) - hd(b[0] - seed[0], b[1] - seed[1]) ||
            Math.atan2(px(...a)[1] - sy, px(...a)[0] - sx) - Math.atan2(px(...b)[1] - sy, px(...b)[0] - sx),
        )
      clusters.push({ core: c, i, seed, sx, sy, cells: [seed, ...rest], grow })
    })

    const items = []
    const ghosts = []
    clusters.forEach(cl => {
      items.push({ type: 'core', path: [cl.i], key: String(cl.i), node: cl.core, core: cl.core, ci: cl.i, x: cl.sx, y: cl.sy })
      ;(cl.core.children || []).forEach((p, j) => {
        const cc = cl.cells[j + 1]
        if (!cc) return
        const [x, y] = px(...cc)
        items.push({
          type: 'point',
          path: [cl.i, j],
          key: `${cl.i}.${j}`,
          node: p,
          core: cl.core,
          ci: cl.i,
          j,
          depth: 1,
          x,
          y,
        })
      })
    })
    clusters.forEach(cl => {
      const g = cl.grow(true)
      if (g && !occ.has(key(...g))) {
        occ.set(key(...g), 'g' + cl.i)
        const [x, y] = px(...g)
        ghosts.push({ core: cl.core, ci: cl.i, path: [cl.i], key: String(cl.i), x, y })
      }
    })

    let maxD = 1
    occ.forEach((_v, k) => {
      const qq = Math.round(k / 1000)
      const r = k - qq * 1000
      maxD = Math.max(maxD, hd(qq, r))
    })
    const board = []
    for (let qq = -maxD - 1; qq <= maxD + 1; qq++) {
      for (let r = -maxD - 1; r <= maxD + 1; r++) {
        const d = hd(qq, r)
        if (d > maxD + 1 || occ.has(key(qq, r))) continue
        const [x, y] = px(qq, r)
        board.push({ x, y, d: d / (maxD + 1) })
      }
    }
    return { items, ghosts, board, R }
  }

  // 3图谱-8.html treeLayout for multi-column SVG side expansion (.tpanel)
  const TR = { COLW: 172, GAPX: 50, ROWH: 44, NH: 34, HEAD: 100, PAD: 16, MINW: 380 }
  function treeLayout(rootNode, basePath, anchor, dir = 1) {
    const items = []
    let row = 0
    let maxCol = 0
    const walk = (n, path, col, parent, parentPath) => {
      maxCol = Math.max(maxCol, col)
      let y
      const kids = n.children || []
      if (!kids.length) {
        y = row++
      } else {
        const ys = kids.map((c, idx) => walk(c, [...path, idx], col + 1, n, path))
        y = (ys[0] + ys[ys.length - 1]) / 2
      }
      items.push({ n, path, col, y, parent, parentPath })
      return y
    }
    ;(rootNode.children || []).forEach((c, idx) => walk(c, [...basePath, idx], 0, rootNode, basePath))
    const bh = Math.max(TR.NH, row * TR.ROWH - (TR.ROWH - TR.NH))
    const W = Math.max(TR.MINW, (maxCol + 1) * TR.COLW + maxCol * TR.GAPX + TR.PAD * 2)
    const H = bh + TR.HEAD + TR.PAD * 2
    const px = dir > 0 ? anchor.ex + 40 : anchor.ex - 40 - W
    const top = anchor.y - bh / 2
    const py = top - TR.HEAD - TR.PAD
    const colX = c => (dir > 0 ? px + TR.PAD + c * (TR.COLW + TR.GAPX) : px + W - TR.PAD - TR.COLW - c * (TR.COLW + TR.GAPX))
    const nodes = items.map(it => ({
      key: it.path.join('.'),
      path: it.path,
      parentKey: it.parentPath.join('.'),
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
      const parentCount = (n.parent?.children || []).length
      return p
        ? { x1: dir > 0 ? p.x + p.w : p.x, y1: p.y + p.h / 2, x2, y2, col: n.col, fork: parentCount > 1, parentKey: n.parentKey }
        : { x1: anchor.ex, y1: anchor.y, x2, y2, col: 0, fork: parentCount > 1, parentKey: basePath.join('.') }
    })
    const cols = Array.from({ length: maxCol + 1 }, (_, c) => ({ x: colX(c), depth: anchor.depth + 1 + c }))
    return { nodes, links, cols, panel: { x: px, y: py, w: W, h: H }, dir, root: rootNode, basePath }
  }

  // Legacy exports preserved for compatibility with existing unit tests & callers
  const radius = 48
  const rowHeight = radius * Math.sqrt(3)
  const columnWidth = radius * 1.5
  const directions = HEX_D
  const key = ([q, r]) => q + ',' + r
  const adjacent = ([q, r]) => directions.map(([dq, dr]) => [q + dq, r + dr])
  const distance = ([q, r], [a, b]) => Math.max(Math.abs(q - a), Math.abs(r - b), Math.abs(q - a + r - b))
  const pixels = ([q, r]) => [q * columnWidth, (r + q / 2) * rowHeight]

  function nearestFree(target, available) {
    if (available(target)) return target
    for (let ring = 1; ; ring++) {
      let [q, r] = [target[0] - ring, target[1] + ring]
      for (const [dq, dr] of directions) {
        for (let step = 0; step < ring; step++) {
          if (available([q, r])) return [q, r]
          q += dq
          r += dr
        }
      }
    }
  }

  function layout(groups, editing = false, aspect = 1) {
    const occupied = new Map()
    const cells = []
    const add = (grid, group, item, placeholder = false) => {
      occupied.set(key(grid), group)
      const [x, y] = pixels(grid)
      cells.push({ grid, x, y, group, item, add: placeholder })
    }
    add([0, 0], -1, null)
    const free = (grid, group) =>
      !occupied.has(key(grid)) &&
      adjacent(grid).every(neighbor => {
        const owner = occupied.get(key(neighbor))
        return owner === undefined || owner === group
      })

    const arc = groups.reduce((sum, group) => sum + 1.7 + (Math.sqrt(12 * group.length - 3) - 3) / 3, 0)
    const ring = Math.max(2.3, (arc * 0.74) / (2 * Math.PI))
    const clusters = groups.map((items, group) => {
      const many = groups.length > 16
      const angle = -Math.PI / 2 + (many ? group * Math.PI * (3 - Math.sqrt(5)) : (group * 2 * Math.PI) / groups.length)
      const reach = many ? Math.sqrt(group + 1) * 1.28 + 1 : ring
      const q = Math.round(((Math.cos(angle) * reach * rowHeight) / columnWidth) * Math.max(1, aspect))
      const r = Math.round(Math.sin(angle) * reach - q / 2)
      const seed = nearestFree([q, r], grid => free(grid, group))
      add(seed, group, items[0])
      return { items, group, seed, frontier: new Map() }
    })

    const grow = ({ frontier, group }, grid) => {
      frontier.delete(key(grid))
      for (const next of adjacent(grid)) {
        if (free(next, group)) frontier.set(key(next), next)
      }
    }
    const nextCell = ({ frontier, seed, group }) => {
      let best
      let score = Infinity
      for (const [cellKey, grid] of frontier) {
        if (!free(grid, group)) {
          frontier.delete(cellKey)
          continue
        }
        const rank = distance(grid, seed) + distance(grid, [0, 0]) * 0.03
        if (rank < score) {
          score = rank
          best = grid
        }
      }
      return best || nearestFree(seed, grid => free(grid, group))
    }
    for (const cluster of clusters) {
      grow(cluster, cluster.seed)
      for (const item of cluster.items.slice(1)) {
        const grid = nextCell(cluster)
        add(grid, cluster.group, item)
        grow(cluster, grid)
      }
    }
    for (const cluster of clusters) add(nextCell(cluster), cluster.group, cluster.items[0], true)

    const halfWidth = Math.ceil(Math.max(columnWidth * 3, ...cells.map(cell => Math.abs(cell.x))) + radius + 9)
    const halfHeight = Math.ceil(Math.max(rowHeight * 2, ...cells.map(cell => Math.abs(cell.y))) + rowHeight / 2 + 9)
    return {
      width: halfWidth * 2,
      height: halfHeight * 2,
      cells: cells.filter(cell => editing || !cell.add).map(cell => ({ ...cell, x: cell.x + halfWidth, y: cell.y + halfHeight })),
    }
  }

  function hexPath(x, y, size, corner = 6) {
    const vertices = directions.map((_, i) => [x + size * Math.cos((i * Math.PI) / 3), y + size * Math.sin((i * Math.PI) / 3)])
    const offset = corner / size
    const toward = (a, b) => a.map((value, i) => (value + (b[i] - value) * offset).toFixed(2)).join(' ')
    return (
      vertices
        .map((point, i) => {
          const before = vertices[(i + 5) % 6]
          const after = vertices[(i + 1) % 6]
          return (i ? 'L' : 'M') + toward(point, before) + 'Q' + point.map(n => n.toFixed(2)).join(' ') + ' ' + toward(point, after)
        })
        .join('') + 'Z'
    )
  }

  const cornerAngle = Math.PI / 3
  const cosHalfCorner = Math.cos(cornerAngle / 2)
  function hexPoint(rVal, angle) {
    const offset = ((angle % cornerAngle) + cornerAngle) % cornerAngle
    const length = (rVal * cosHalfCorner) / Math.cos(offset - cornerAngle / 2)
    return [length * Math.cos(angle), length * Math.sin(angle)]
  }
  function segmentPath(inner, outer, start, end) {
    const angles = [start]
    for (let k = Math.floor(start / cornerAngle) + 1; k * cornerAngle < end - 1e-8; k++) {
      angles.push(k * cornerAngle)
    }
    angles.push(end)
    let d = ''
    const len = angles.length
    for (let i = 0; i < len; i++) {
      const a = angles[i]
      const offset = ((a % cornerAngle) + cornerAngle) % cornerAngle
      const scale = cosHalfCorner / Math.cos(offset - cornerAngle / 2)
      const r = outer * scale
      d += (i ? 'L' : 'M') + (r * Math.cos(a)).toFixed(1) + ',' + (r * Math.sin(a)).toFixed(1)
    }
    for (let i = len - 1; i >= 0; i--) {
      const a = angles[i]
      const offset = ((a % cornerAngle) + cornerAngle) % cornerAngle
      const scale = cosHalfCorner / Math.cos(offset - cornerAngle / 2)
      const r = inner * scale
      d += 'L' + (r * Math.cos(a)).toFixed(1) + ',' + (r * Math.sin(a)).toFixed(1)
    }
    return d + 'Z'
  }

  function wheelLayout(tree, focus, depth) {
    const hub = 64
    const outer = 362
    const pad = 1.6
    const maxRingWidth = 104
    const startAngle = -Math.PI / 2
    const parent = focus.reduce((item, i) => item?.children[i], { children: tree })
    const base = parent?.children.length && focus.length <= depth ? focus : []
    const branch = base.length ? parent.children : tree
    const wrap = (node, path) => {
      const children = path.length <= depth ? node.children.map((child, i) => wrap(child, [...path, i])) : []
      const leaves = children.reduce((sum, child) => sum + child.leaves, 0) || 1
      return { node, path, children, leaves }
    }
    const roots = branch.map((node, i) => wrap(node, [...base, i]))
    const counts = []
    function countRings(items, level) {
      if (!items.length) return
      counts[level] = (counts[level] || 0) + items.length
      for (const item of items) countRings(item.children, level + 1)
    }
    countRings(roots, 0)
    const weights = counts.map((count, i) => (i >= 1 && count < 6 ? 0.38 : i >= 2 && count < 12 ? 0.62 : [1.4, 1.2, 1.05, 0.9][i] || 0.9))
    const weightSum = weights.reduce((sum, weight) => sum + weight, 0) || 1
    const unit = Math.min(maxRingWidth, (outer - hub) / weightSum)
    const boundaries = [hub + 4]
    for (const weight of weights) boundaries.push(boundaries.at(-1) + weight * unit)
    const segments = []
    function place(items, level, start, end) {
      const weight = item => Math.pow(item.leaves, 0.8)
      const total = items.reduce((sum, item) => sum + weight(item), 0)
      let angle = start
      for (const item of items) {
        const next = angle + ((end - start) * weight(item)) / total
        const inner = boundaries[level] + pad
        const edge = boundaries[level + 1] - pad
        const mid = (angle + next) / 2
        const position = hexPoint((inner + edge) / 2, mid)
        segments.push({ ...item, inner, outer: edge, start: angle, end: next, position, mid, span: next - angle })
        place(item.children, level + 1, angle, next)
        angle = next
      }
    }
    place(roots, 0, startAngle, startAngle + 2 * Math.PI)
    const extent = boundaries.length > 1 ? boundaries.at(-1) : hub + 20
    return {
      segments,
      focus: base,
      hub,
      extent,
      startAngle,
      width: Math.ceil((extent + 30) * 2),
      height: Math.ceil((extent + 30) * 2),
    }
  }

  function branchLayout(node, path) {
    const width = 176
    const height = 46
    const column = 208
    const pitch = 56
    const groupGap = 10
    const headerOffset = 138
    const nodes = []
    const links = []
    let cursorY = headerOffset
    let depth = 0
    function place(item, kPath, level) {
      const children = item.children.map((child, i) => place(child, [...kPath, i], level + 1))
      const y = children.length ? (children[0].y + children.at(-1).y) / 2 : (cursorY += pitch) - pitch
      const record = { item, path: kPath, x: 20 + level * column, y }
      nodes.push(record)
      depth = Math.max(depth, level + 1)
      for (const child of children) links.push([record, child])
      return record
    }
    node.children.forEach((child, i) => {
      if (i > 0) cursorY += groupGap
      place(child, [...path, i], 0)
    })
    return {
      nodes,
      links,
      depth,
      cardWidth: width,
      cardHeight: height,
      column,
      width: Math.max(300, 40 + (depth - 1) * column + width),
      height: Math.max(200, cursorY - pitch + height / 2 + 22),
    }
  }

  root.AbilityHoneycomb = {
    PALETTE,
    THS,
    TR,
    honeyLayout,
    treeLayout,
    elbow,
    roundPoly,
    hexPts,
    hexD,
    blend,
    f1,
    layout,
    hexPath,
    radius,
    rowHeight,
    columnWidth,
    wheelLayout,
    hexPoint,
    segmentPath,
    branchLayout,
  }
})(globalThis)
