// Flat-top axial coordinates, shared by the browser entries.
;(function (root) {
  const radius = 52
  const rowHeight = radius * Math.sqrt(3)
  const columnWidth = radius * 1.5
  const directions = [[1, 0], [1, -1], [0, -1], [-1, 0], [-1, 1], [0, 1]]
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
    const free = (grid, group) => !occupied.has(key(grid)) && adjacent(grid).every(neighbor => {
      const owner = occupied.get(key(neighbor))
      return owner === undefined || owner === group
    })

    const arc = groups.reduce((sum, group) => sum + 1.7 + (Math.sqrt(12 * group.length - 3) - 3) / 3, 0)
    const ring = Math.max(2.3, arc * .74 / (2 * Math.PI))
    const clusters = groups.map((items, group) => {
      const many = groups.length > 16
      const angle = -Math.PI / 2 + (many ? group * Math.PI * (3 - Math.sqrt(5)) : group * 2 * Math.PI / groups.length)
      const reach = many ? Math.sqrt(group + 1) * 1.28 + 1 : ring
      const q = Math.round(Math.cos(angle) * reach * rowHeight / columnWidth * Math.max(1,aspect))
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
      let best, score = Infinity
      for (const [cellKey, grid] of frontier) {
        if (!free(grid, group)) {
          frontier.delete(cellKey)
          continue
        }
        const rank = distance(grid, seed) + distance(grid, [0, 0]) * .03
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
    const vertices = directions.map((_, i) => [x + size * Math.cos(i * Math.PI / 3), y + size * Math.sin(i * Math.PI / 3)])
    const offset = corner / size
    const toward = (a, b) => a.map((value, i) => (value + (b[i] - value) * offset).toFixed(2)).join(' ')
    return vertices.map((point, i) => {
      const before = vertices[(i + 5) % 6]
      const after = vertices[(i + 1) % 6]
      return (i ? 'L' : 'M') + toward(point, before) + 'Q' + point.map(n => n.toFixed(2)).join(' ') + ' ' + toward(point, after)
    }).join('') + 'Z'
  }

  const cornerAngle = Math.PI / 3
  function hexPoint(radius, angle) {
    const offset = ((angle % cornerAngle) + cornerAngle) % cornerAngle
    const length = radius * Math.cos(cornerAngle / 2) / Math.cos(offset - cornerAngle / 2)
    return [length * Math.cos(angle), length * Math.sin(angle)]
  }
  function segmentPath(inner, outer, start, end) {
    const angles = [start]
    for (let k = Math.floor(start / cornerAngle) + 1; k * cornerAngle < end - 1e-8; k++) {
      angles.push(k * cornerAngle)
    }
    angles.push(end)
    const points = angles.map(angle => hexPoint(outer, angle))
      .concat(angles.reverse().map(angle => hexPoint(inner, angle)))
    return 'M' + points.map(point => point.map(value => value.toFixed(2)).join(',')).join('L') + 'Z'
  }
  // Segments are allocated to complete subtrees. Truncating or focusing the tree
  // recomputes the leaf weights without changing its source order or its path IDs.
  function wheelLayout(tree, focus, depth) {
    const hub = 64, outer = 362, pad = 1.6, maxRingWidth = 104, startAngle = -Math.PI / 2
    const parent = focus.reduce((item,i) => item?.children[i], {children:tree})
    const base = parent?.children.length && focus.length <= depth ? focus : []
    const branch = base.length ? parent.children : tree
    const wrap = (node,path) => {
      const children = path.length <= depth ? node.children.map((child,i) => wrap(child,[...path,i])) : []
      const leaves = children.reduce((sum,child) => sum + child.leaves,0) || 1
      return {node,path,children,leaves}
    }
    const roots = branch.map((node,i) => wrap(node,[...base,i]))
    const counts = []
    function countRings(items,level) {
      if (!items.length) return
      counts[level] = (counts[level] || 0) + items.length
      for (const item of items) countRings(item.children,level+1)
    }
    countRings(roots,0)
    const weights = counts.map((count,i) =>
      i >= 1 && count < 6 ? .38 : i >= 2 && count < 12 ? .62 : ([1.4,1.2,1.05,.9][i] || .9)
    )
    const weightSum = weights.reduce((sum,weight) => sum+weight,0) || 1
    const unit = Math.min(maxRingWidth,(outer-hub)/weightSum)
    const boundaries = [hub + 4]
    for (const weight of weights) boundaries.push(boundaries.at(-1)+weight*unit)
    const segments = []
    function place(items,level,start,end) {
      const weight = item => Math.pow(item.leaves,.8)
      const total = items.reduce((sum,item) => sum+weight(item),0)
      let angle = start
      for (const item of items) {
        const next = angle + (end - start) * weight(item) / total
        const inner = boundaries[level] + pad, edge = boundaries[level+1] - pad
        const mid = (angle + next)/2
        const position = hexPoint((inner+edge)/2,mid)
        segments.push({...item,inner,outer:edge,start:angle,end:next,position,mid,span:next-angle})
        place(item.children,level+1,angle,next)
        angle = next
      }
    }
    place(roots,0,startAngle,startAngle+2*Math.PI)
    const extent = boundaries.length > 1 ? boundaries.at(-1) : hub + 20
    return {
      segments,focus:base,hub,extent,startAngle,
      width:Math.ceil((extent+30)*2),height:Math.ceil((extent+30)*2),
    }
  }

  // A leaf occupies one row. Its ancestors are centred between their first and
  // last child, which keeps the connections disjoint even for uneven trees.
  function branchLayout(node,path) {
    const width = 164, height = 42, column = 191, pitch = 54
    const nodes = [], links = []
    let row = 0, depth = 0
    function place(item,key,level) {
      const children = item.children.map((child,i) => place(child,[...key,i],level+1))
      const y = children.length ? (children[0].y + children.at(-1).y)/2 : 103 + pitch*row++
      const record = {item,path:key,x:16 + level*column,y}
      nodes.push(record)
      depth = Math.max(depth,level+1)
      for (const child of children) links.push([record,child])
      return record
    }
    node.children.forEach((child,i) => place(child,[...path,i],0))
    return {nodes,links,depth,cardWidth:width,cardHeight:height,column,
      width:Math.max(280,32+(depth-1)*column+width),height:Math.max(160,110+row*pitch)}
  }
  root.AbilityHoneycomb = { layout, hexPath, radius, rowHeight, columnWidth, wheelLayout, hexPoint, segmentPath, branchLayout }
})(globalThis)
