import test from 'node:test'
import assert from 'node:assert/strict'
import '../src/ability-dimension/honeycomb.js'

const { layout } = globalThis.AbilityHoneycomb
const path = (...indices) => ({ path: indices })

test('蜂巢以专业为中心，保持各组连续、分隔且节点位置稳定', () => {
  const groups = Array.from({ length: 7 }, (_, i) => [
    path(i), ...Array.from({ length: 6 }, (_, j) => path(i, j)),
  ])
  const map = layout(groups, true)
  assert.deepEqual(map, layout(groups, true))
  const cells = map.cells
  assert.deepEqual(cells[0].grid, [0, 0])
  assert.equal(cells.length, 1 + 7 * 8)
  assert.equal(new Set(cells.map(cell => cell.grid.join(','))).size, cells.length)
  const distance = (a, b) => {
    const q = a[0] - b[0], r = a[1] - b[1]
    return Math.max(Math.abs(q), Math.abs(r), Math.abs(q + r))
  }
  for (const [i, cell] of cells.entries()) {
    if (!i) continue
    const sameGroup = previous => previous.group === cell.group
    assert.ok(cells.every(other => sameGroup(other) || distance(cell.grid, other.grid) > 1))
    if (cell.item?.path.length > 1 || cell.add) {
      assert.ok(cells.slice(0, i).some(other => sameGroup(other) && distance(cell.grid, other.grid) === 1))
    }
    assert.ok(cell.x > 0 && cell.x < map.width && cell.y > 0 && cell.y < map.height)
  }
  assert.deepEqual(cells.filter(cell => !cell.add), layout(groups).cells)
})

test('布局覆盖全部大规模路径且各个格子不重叠', () => {
  for (const groups of [
    [Array.from({ length: 1500 }, (_, i) => path(0, i))],
    Array.from({ length: 1500 }, (_, i) => [path(i)]),
  ]) {
    const { cells, width, height } = layout(groups)
    assert.equal(cells.length, 1501)
    assert.equal(new Set(cells.map(cell => cell.grid.join(','))).size, 1501)
    assert.ok(width * height < 100_000_000)
  }
})
