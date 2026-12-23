import { readFile } from 'node:fs/promises'
import vm from 'node:vm'
import test from 'node:test'
import assert from 'node:assert/strict'

const moduleSource = await readFile(new URL('../src/talent-plan/plan-levels.js', import.meta.url), 'utf8')
const staticHtml = await readFile(new URL('../index.html', import.meta.url), 'utf8')
const coursesLiteral = staticHtml.match(/const staticTalentCourses = (\[[\s\S]*?\n {8}\])/)[1]
const courses = vm.runInNewContext(coursesLiteral)

const load = () => {
  const sandbox = { globalThis: {} }
  sandbox.globalThis = sandbox
  vm.runInNewContext(moduleSource, sandbox)
  const api = sandbox.TalentPlanLevels
  api.setCourses(courses)
  return api
}

test('courses are mapped into a two-level category tree', () => {
  const api = load()
  const state = api.getState()
  assert.equal(state.courses.length, 74)
  for (const cat of state.categories.filter((c) => c.id !== 'uncat')) {
    assert.ok(cat.children.length >= 2, `${cat.name} should have second-level categories`)
  }
  const politics = state.courses.filter((c) => c.catId === 'pub-politics')
  assert.ok(politics.length > 0)
  assert.ok(politics.every((c) => /马克思主义/.test(c.team)))
  assert.equal(state.courses.filter((c) => c.catId === 'uncat').length, 0)
})

test('levels inherit the version baseline and keep their own adjustments', () => {
  const api = load()
  const state = api.getState()
  const version = state.versions.find((v) => v.id === 'v2026')
  const [general, apprentice] = version.levels
  assert.equal(api.levelCourses(general).length, 74)
  const adjusted = api.levelCourses(apprentice)
  assert.equal(adjusted.length, 74 - 2 + 2)
  assert.ok(adjusted.some((c) => c.src === 'added' && c.code === 'B261391'))
  assert.ok(adjusted.some((c) => c.src === 'adjusted' && c.code === 'B260032'))
  assert.ok(!adjusted.some((c) => c.code === 'B261326'))
})

test('term parsing supports single terms, ranges and lists', () => {
  const api = load()
  assert.deepEqual([...api.termNumbers('第3学期')], [3])
  assert.deepEqual([...api.termNumbers('第1-8学期')], [1, 2, 3, 4, 5, 6, 7, 8])
  assert.deepEqual([...api.termNumbers('第7学期、第8学期')], [7, 8])
})

test('sidebar nests levels under the selected version', () => {
  const api = load()
  const html = api.sidebarHtml()
  const versionAt = html.indexOf('tpl-version-btn')
  const treeAt = html.indexOf('tpl-level-tree')
  assert.ok(versionAt >= 0 && treeAt > versionAt)
  assert.match(html, /aria-label="2026版本的培养班型"/)
  assert.equal((html.match(/data-tpl-action="pick-level"/g) || []).length, 2)
  assert.match(html, /data-tpl-action="open-level-add"/)
})

test('course page renders category groups, filters and management entries', () => {
  const api = load()
  const html = api.courseHtml()
  assert.match(html, /全部教务课程\(74\)/)
  assert.match(html, /data-tpl-region="courses"/)
  assert.match(html, /公共基础课程/)
  assert.match(html, /思想政治理论课/)
  assert.match(html, /data-tpl-action="open-cat-new"/)
  assert.match(html, /data-tpl-action="open-cat-menu"/)
  assert.match(html, /<button class="course-name-link" type="button" data-course-name-model>思想道德与法治<\/button>/)
})

test('user-visible copy avoids non-business wording', () => {
  assert.doesNotMatch(moduleSource, /演示|Demo|demo|模拟数据|示例数据|测试数据/)
})
