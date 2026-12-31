import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import vm from 'node:vm'

const planLevelsJs = fs.readFileSync(new URL('../src/talent-plan/plan-levels.js', import.meta.url), 'utf8')
const appVue = fs.readFileSync(new URL('../src/App.vue', import.meta.url), 'utf8')
const indexHtml = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8')

test('plan-levels renders clickable goal buttons and builds valid ai-course URL', () => {
  const win = {
    location: { href: 'file:///workspace/major-construction-platform/index.html' },
    localStorage: { getItem: () => null, setItem: () => {} },
    dispatchEvent: () => {}
  }
  const context = vm.createContext({
    window: win,
    globalThis: win,
    URL,
    URLSearchParams,
    console,
    setTimeout,
    clearTimeout,
    requestAnimationFrame: (cb) => cb(),
    CustomEvent: class CustomEvent { constructor(type, init) { this.type = type; this.detail = init?.detail } }
  })
  vm.runInContext(planLevelsJs, context)
  const api = win.TalentPlanLevels
  assert.ok(api && typeof api.buildCourseGoalsUrl === 'function')
  api.setCourses([
    ['B260001', '思想道德与法治', '', '马克思主义学院', '3', '公共必修', '第2学期', '2']
  ])
  const html = api.courseHtml()
  assert.match(html, /<button[^>]+class="tpl-goal-link"[^>]+data-open-course-goals[^>]+data-course-code="B260001"/)
  assert.match(html, /data-course-name="思想道德与法治"/)
  assert.match(html, /data-course-goals="2"/)

  const fakeBtn = {
    dataset: {
      courseCode: 'B260001',
      courseName: '思想道德与法治',
      courseTeam: '马克思主义学院',
      courseCredit: '3',
      courseTerm: '第2学期',
      courseCat: '思想政治理论课',
      courseGoals: '2'
    }
  }
  const targetUrl = api.buildCourseGoalsUrl(fakeBtn, { plan: '智能建造工程专业培养方案' })
  assert.ok(targetUrl.includes('/ai-course/index.html#course-admin/objectives?'))
  const hashQuery = targetUrl.split('?')[1]
  const params = new URLSearchParams(hashQuery)
  assert.equal(params.get('code'), 'B260001')
  assert.equal(params.get('course'), '思想道德与法治')
  assert.equal(params.get('goals'), '2')
  assert.equal(params.get('version'), '2026版本')
})

test('both App.vue and static index.html wire data-open-course-goals click handling', () => {
  assert.match(appVue, /data-open-course-goals/)
  assert.match(appVue, /buildCourseGoalsUrl/)
  assert.match(indexHtml, /data-open-course-goals/)
  assert.match(indexHtml, /buildCourseGoalsUrl/)
})

test('plan-levels builds ai-course workspace URL and routes both course name and AI course links', () => {
  const win = {
    location: { href: 'file:///workspace/major-construction-platform/index.html' },
    localStorage: { getItem: () => null, setItem: () => {} },
    dispatchEvent: () => {}
  }
  const context = vm.createContext({
    window: win,
    globalThis: win,
    URL,
    URLSearchParams,
    console,
    setTimeout,
    clearTimeout,
    requestAnimationFrame: (cb) => cb(),
    CustomEvent: class CustomEvent { constructor(type, init) { this.type = type; this.detail = init?.detail } }
  })
  vm.runInContext(planLevelsJs, context)
  const api = win.TalentPlanLevels
  assert.ok(api && typeof api.buildCourseWorkspaceUrl === 'function')
  assert.match(api.buildCourseWorkspaceUrl(), /\/ai-course\/index\.html#workspace$/)

  api.setCourses([
    ['B261306', '建筑信息模型基础', '建筑信息模型基础-智能体', '建筑工程学院', '2', '专业基础必修', '第3学期', '3']
  ])
  api.getState().expanded['pro-base'] = true
  const html = api.courseHtml()
  assert.match(html, /<button class="course-name-link" type="button" data-course-name-model>建筑信息模型基础<\/button>/)
  assert.match(html, /<button class="ai-course-link" type="button" data-course-name-model><span class="ai-course">AI<\/span>建筑信息模型基础-智能体<\/button>/)

  assert.match(appVue, /data-course-name-model/)
  assert.match(appVue, /buildCourseWorkspaceUrl/)
  assert.match(indexHtml, /data-course-name-model/)
  assert.match(indexHtml, /buildCourseWorkspaceUrl/)
})
