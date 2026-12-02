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

  function layout(groups, editing = false) {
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
      const q = Math.round(Math.cos(angle) * reach * rowHeight / columnWidth)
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

  root.AbilityHoneycomb = { layout, hexPath, radius, rowHeight, columnWidth }
})(globalThis)
