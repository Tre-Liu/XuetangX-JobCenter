import test from 'node:test'
import assert from 'node:assert/strict'
import '../src/ability-dimension/honeycomb.js'

const { layout, wheelLayout } = globalThis.AbilityHoneycomb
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

test('能力轮盘从正上方顺时针闭合布局，并支持焦点下钻与层级截断', () => {
  const tree = [
    { name: '工程设计', children: [{ name: '结构建模', children: [{ name: '参数化构件', children: [] }] }, { name: '施工图表达', children: [] }] },
    { name: '智能施工', children: [{ name: '现场组织', children: [] }] },
  ]
  const full = wheelLayout(tree, [], 3)
  assert.equal(full.startAngle, -Math.PI / 2)
  assert.ok(full.extent > full.hub)
  const roots = full.segments.filter(s => s.path.length === 1)
  assert.equal(roots.length, 2)
  assert.ok(Math.abs(roots[0].start - full.startAngle) < 1e-9)
  assert.ok(Math.abs(roots.at(-1).end - (full.startAngle + 2 * Math.PI)) < 1e-9)

  const drilled = wheelLayout(tree, [0], 3)
  assert.deepEqual(drilled.focus, [0])
  assert.ok(drilled.segments.every(s => s.path[0] === 0 && s.path.length >= 2))

  const shallow = wheelLayout(tree, [], 1)
  assert.ok(shallow.segments.every(s => s.path.length <= 2))
})
