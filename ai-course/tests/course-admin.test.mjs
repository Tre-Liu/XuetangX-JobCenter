import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import { JSDOM, VirtualConsole } from 'jsdom'
import {
  parseCourseAdminRoute,
  buildCourseAdminHash,
  createDefaultCourseState,
  computeAssessmentSummary,
  computeAttainmentReport,
  appendOperationLog,
  getActivePlanData
} from '../src/course-admin/model.mjs'

const html = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8')
const wait = async (fn, tries = 180) => {
  for (let i = 0; i < tries; i++) {
    if (fn()) return
    await new Promise((r) => setTimeout(r, 15))
  }
  assert.fail('Course admin UI did not reach expected state')
}

test('parseCourseAdminRoute parses section and URL context params', () => {
  const hash = '#course-admin/objectives?course=%E6%80%9D%E6%83%B3%E9%81%93%E5%BE%B7%E4%B8%8E%E6%B3%95%E6%B2%BB&code=B260001&goals=2&plan=%E6%99%BA%E8%83%BD%E5%BB%BA%E9%80%A0%E5%B7%A5%E7%A8%8B%E4%B8%93%E4%B8%9A%E5%9F%B9%E5%85%BB%E6%96%B9%E6%A1%88&version=2026%E7%89%88%E6%9C%AC'
  const parsed = parseCourseAdminRoute(hash)
  assert.equal(parsed.isCourseAdmin, true)
  assert.equal(parsed.section, 'objectives')
  assert.equal(parsed.params.course, '思想道德与法治')
  assert.equal(parsed.params.code, 'B260001')
  assert.equal(parsed.params.goals, '2')
  assert.equal(parsed.params.version, '2026版本')
  const built = buildCourseAdminHash('assessment', { code: 'B260001' })
  assert.equal(built, '#course-admin/assessment?code=B260001')
})

test('computeAssessmentSummary validates mode 1 vertical and mode 2 horizontal totals', () => {
  const state = createDefaultCourseState({ course: '思想道德与法治', code: 'B260001', goals: '2' })
  const plan = getActivePlanData(state)
  const s1 = computeAssessmentSummary(plan.assessment, plan.objectives)
  assert.equal(s1.valid, true)
  assert.equal(s1.moduleWeightSum, 100)
  const sumObjW = Object.values(s1.computedObjectiveWeights).reduce((a, b) => a + b, 0)
  assert.equal(Math.round(sumObjW), 100)

  const invalid = structuredClone(plan.assessment)
  invalid.modules[0].weight = 50
  assert.equal(computeAssessmentSummary(invalid, plan.objectives).valid, false)

  const mode2 = structuredClone(plan.assessment)
  mode2.mode = 2
  const s2 = computeAssessmentSummary(mode2, plan.objectives)
  assert.equal(s2.valid, true)
  assert.equal(s2.objectiveWeightSum, 100)
})

test('computeAttainmentReport and appendOperationLog work accurately', () => {
  const state = createDefaultCourseState({ course: '思想道德与法治', code: 'B260001', goals: '2' })
  const plan = getActivePlanData(state)
  const report = computeAttainmentReport(plan.objectives, plan.assessment, plan.attainment)
  assert.equal(report.objectiveResults.length, 2)
  assert.equal(report.studentCount, 12)
  assert.ok(report.overallAttainment > 0 && report.overallAttainment <= 1)

  const updated = appendOperationLog(state, { action: '新增', module: '课程目标', summary: '新增目标3' })
  assert.equal(updated.logs.length, state.logs.length + 1)
  assert.equal(updated.logs[0].action, '新增')
})

test('course-admin renders URL context and supports editing all core modules without console errors', async () => {
  const errors = []
  const vc = new VirtualConsole()
  vc.on('jsdomError', (e) => errors.push(e.message))
  const url = 'http://localhost/#course-admin/objectives?course=%E6%80%9D%E6%83%B3%E9%81%93%E5%BE%B7%E4%B8%8E%E6%B3%95%E6%B2%BB&code=B260001&goals=2&plan=%E6%99%BA%E8%83%BD%E5%BB%BA%E9%80%A0%E5%B7%A5%E7%A8%8B%E4%B8%93%E4%B8%9A%E5%9F%B9%E5%85%BB%E6%96%B9%E6%A1%88&version=2026%E7%89%88%E6%9C%AC'
  const dom = new JSDOM(html, {
    url,
    runScripts: 'dangerously',
    virtualConsole: vc,
    beforeParse(w) {
      w.structuredClone = structuredClone
      w.ResizeObserver = class { observe() {} disconnect() {} }
      w.HTMLCanvasElement.prototype.getContext = () => ({ font: '', measureText: (t) => ({ width: String(t).length * 7 }) })
    }
  })
  const d = dom.window.document
  const clickText = (selector, text) => {
    const el = [...d.querySelectorAll(selector)].find((n) => n.textContent.trim().includes(text))
    assert.ok(el, `Expected element matching ${selector} with text "${text}"`)
    el.click()
    return el
  }
  try {
    await wait(() => d.querySelector('.course-admin-shell'))
    assert.equal(d.querySelector('.ca-course-name').textContent, '思想道德与法治')
    assert.equal(d.querySelector('.ca-course-code').textContent, 'B260001')
    assert.equal(d.querySelector('.ca-tp-version').textContent, '2026版本')
    assert.equal(d.querySelectorAll('.ca-target-tag').length, 2)

    // Check edit objectives flow
    clickText('.ca-topbar-actions button', '编辑')
    await wait(() => d.querySelector('.ca-add-row-bar'))
    clickText('.ca-add-row-bar', '添加课程目标')
    await wait(() => d.querySelectorAll('.ca-obj-edit-row').length === 3)
    const ta = d.querySelector('textarea[aria-label="课程目标3内容"]')
    assert.ok(ta, 'Expected textarea for objective 3')
    Object.getOwnPropertyDescriptor(dom.window.HTMLTextAreaElement.prototype, 'value').set.call(ta, '掌握工程法治与职业规范基本原则。')
    ta.dispatchEvent(new dom.window.Event('input', { bubbles: true }))
    await new Promise((r) => setTimeout(r, 30))
    clickText('.ca-topbar-actions button', '保存')
    await wait(() => !d.querySelector('.ca-add-row-bar') && d.querySelectorAll('.ca-target-tag').length === 3)

    // Switch through all 9 sidebar items
    for (const label of ['课程信息', '教学内容与要求', '课程考核评价', '课程达成度', '课程团队', '建设历程', '操作日志', '课程成果']) {
      clickText('.ca-menu-item', label)
      await wait(() => d.querySelector('.ca-menu-item.active')?.textContent.includes(label))
    }

    // Check logs captured the new objective
    clickText('.ca-menu-item', '操作日志')
    await wait(() => d.querySelector('.ca-table'))
    assert.match(d.querySelector('.ca-body').textContent, /新增了 1 个课程目标/)

    assert.deepEqual(errors, [])
  } finally {
    dom.window.close()
  }
})
