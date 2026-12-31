import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import vm from 'node:vm'

import { graduationRequirements, talentCourses } from '../src/app/talent-industry-data.ts'

const source = readFileSync(new URL('../src/talent-plan/course-matrix.js', import.meta.url), 'utf8')
const cssSource = readFileSync(new URL('../src/talent-plan/course-matrix.css', import.meta.url), 'utf8')

function loadCourseMatrix() {
  const context = {
    globalThis: null,
    console,
    setTimeout,
    clearTimeout,
    localStorage: {
      data: new Map(),
      getItem(k) { return this.data.has(k) ? this.data.get(k) : null },
      setItem(k, v) { this.data.set(k, String(v)) },
      removeItem(k) { this.data.delete(k) }
    }
  }
  context.globalThis = context
  vm.runInNewContext(source, context, { filename: 'course-matrix.js' })
  return context.CourseSupportMatrix
}

test('default rules cover all 74 courses and all 30 graduation sub-indicators', () => {
  const api = loadCourseMatrix()
  const rules = api.getDefaultRules()

  const subCodes = graduationRequirements.flatMap((group) =>
    group.children.map((_, idx) => `${group.code}.${idx + 1}`)
  )
  assert.equal(subCodes.length, 30)
  assert.equal(talentCourses.length, 74)

  // Every course has at least one mapped indicator
  for (const course of talentCourses) {
    const code = course[0]
    const entry = rules[code]
    assert.ok(entry && Object.keys(entry).length > 0, `course ${code} (${course[1]}) should have matrix weights`)
    for (const [subCode, weight] of Object.entries(entry)) {
      assert.ok(subCodes.includes(subCode), `invalid sub-indicator ${subCode} on ${code}`)
      assert.ok(weight >= 0 && weight <= 1, `weight out of range on ${code} -> ${subCode}: ${weight}`)
    }
  }

  // Every sub-indicator is supported by at least 3 courses and has H or M support
  for (const subCode of subCodes) {
    const weights = talentCourses
      .map((c) => rules[c[0]]?.[subCode])
      .filter((w) => typeof w === 'number')
    assert.ok(weights.length >= 3, `${subCode} has only ${weights.length} supporting courses`)
    assert.ok(weights.some((w) => w >= 0.5), `${subCode} lacks M/H support`)
  }
})

test('resolveLevel respects custom threshold intervals', () => {
  const api = loadCourseMatrix()
  assert.equal(api.resolveLevel(0.3, { L: 0.5, M: 0.8 }), 'L')
  assert.equal(api.resolveLevel(0.5, { L: 0.5, M: 0.8 }), 'M')
  assert.equal(api.resolveLevel(0.79, { L: 0.5, M: 0.8 }), 'M')
  assert.equal(api.resolveLevel(0.8, { L: 0.5, M: 0.8 }), 'H')
  assert.equal(api.resolveLevel(0.65, { L: 0.7, M: 0.9 }), 'L')
  assert.equal(api.resolveLevel(0.65, { L: 0.4, M: 0.6 }), 'H')
  assert.equal(api.resolveLevel('', { L: 0.5, M: 0.8 }), '')
})

test('sanitizeWeightText enforces decimal format between 0 and 1 with at most 2 decimals', () => {
  const api = loadCourseMatrix()
  assert.equal(api.sanitizeWeightText('0.856'), '0.85')
  assert.equal(api.sanitizeWeightText('0.a5b'), '0.5')
  assert.equal(api.sanitizeWeightText('12.3'), '1.3')
  assert.equal(api.sanitizeWeightText('0.'), '0.')
})

test('filtering supports keyword, course type, term, and support level', () => {
  const api = loadCourseMatrix()
  api.setContext({
    requirements: graduationRequirements,
    getCourses: () => talentCourses
  })

  const state = api.getState()
  assert.equal(api.getFilteredCourses().length, 74)

  state.filter.keyword = 'BIM'
  const bim = api.getFilteredCourses()
  assert.ok(bim.length >= 2)
  assert.ok(bim.every((c) => `${c.code} ${c.name} ${c.ai}`.toLowerCase().includes('bim')))

  state.filter.keyword = ''
  state.filter.type = '专业核心必修'
  const core = api.getFilteredCourses()
  assert.ok(core.length >= 5)
  assert.ok(core.every((c) => c.type === '专业核心必修'))

  state.filter.type = ''
  state.filter.term = 'multi'
  const multi = api.getFilteredCourses()
  assert.ok(multi.length >= 3)

  state.filter.term = ''
  state.filter.supportLevel = 'H'
  const highOnly = api.getFilteredCourses()
  assert.ok(highOnly.length > 0 && highOnly.length < 74)

  state.filter.supportLevel = 'none'
  assert.equal(api.getFilteredCourses().length, 0)
})

test('getPreviewSample returns compact representative matrix for import review', () => {
  const api = loadCourseMatrix()
  const sample = api.getPreviewSample(talentCourses, graduationRequirements, 6)
  assert.equal(sample.reqs.length, 8)
  assert.equal(sample.rows.length, 6)
  assert.ok(sample.rows.every((r) => r.cells.length === 8))
  assert.ok(sample.rows.some((r) => r.cells.some((c) => c.level === 'H')))
})

test('course-matrix copy contains no demo or placeholder labels and locks viewport scroll', () => {
  for (const word of ['演示', 'Demo', 'demo', '模拟数据', '示例数据', '测试数据']) {
    assert.equal(source.includes(word), false, `course-matrix.js should not contain "${word}"`)
  }
  assert.match(cssSource, /overscroll-behavior:\s*none/)
  assert.match(cssSource, /overscroll-behavior:\s*contain/)
})
