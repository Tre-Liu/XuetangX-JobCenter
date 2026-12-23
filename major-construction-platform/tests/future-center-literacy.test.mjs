import { readFile } from 'node:fs/promises'
import vm from 'node:vm'
import test from 'node:test'
import assert from 'node:assert/strict'

const dataSrc = await readFile(new URL('../src/results-home/future-center-data.js', import.meta.url), 'utf8')
const elementSrc = await readFile(new URL('../src/results-home/future-center.js', import.meta.url), 'utf8')
const cssSrc = await readFile(new URL('../src/results-home/future-center.css', import.meta.url), 'utf8')
const qgCssSrc = await readFile(new URL('../src/quality-goal/workspace.css', import.meta.url), 'utf8')

function createHarness() {
  const registered = new Map()
  class FakeHTMLElement {
    constructor() {
      this.attrs = new Map()
      this.innerHTML = ''
    }
    getAttribute(name) { return this.attrs.get(name) ?? null }
    setAttribute(name, value) { this.attrs.set(name, String(value)) }
    addEventListener() {}
    querySelector() { return null }
    querySelectorAll() { return [] }
    closest() { return null }
  }
  const sandbox = {
    HTMLElement: FakeHTMLElement,
    Element: FakeHTMLElement,
    customElements: {
      get: name => registered.get(name),
      define: (name, ctor) => registered.set(name, ctor),
    },
    location: { protocol: 'http:', href: 'http://localhost/' },
    document: { addEventListener() {}, removeEventListener() {} },
    addEventListener() {},
    removeEventListener() {},
    matchMedia: () => ({ matches: true }),
    setTimeout,
    clearTimeout,
    URL,
  }
  sandbox.globalThis = sandbox
  vm.createContext(sandbox)
  vm.runInContext(dataSrc, sandbox)
  vm.runInContext(elementSrc, sandbox)
  const Ctor = registered.get('future-learning-center')
  const instance = new Ctor()
  instance.literacyActivePillar = 'R1'
  instance.literacyFilter = 'all'
  instance.literacyQuery = ''
  instance.literacyView = 'spotlight'
  instance.literacyCollapsed = new Set()
  instance.coursewareQuery = ''
  instance.coursewareCategory = '全部'
  instance.resourceQuery = ''
  instance.taskQuery = ''
  instance.taskRoleFilter = '全部'
  instance.taskCourseFilter = '全部'
  instance.courseResQuery = ''
  instance.courseResCategory = 'all'
  instance.courseResAiOnly = false
  return { instance, data: sandbox.FutureLearningCenterData }
}

test('素养中心四梁八柱总结数据覆盖全部 8 项素质目标与 61 个素质点', () => {
  const { instance, data } = createHarness()
  const goals = instance.getLiteracyGoals()
  const stats = instance.computeLiteracyStats(goals)
  assert.equal(stats.goalCount, 8)
  assert.equal(stats.pointCount, 61)
  assert.equal(stats.l1, 24)
  assert.equal(stats.l2, 36)
  assert.equal(stats.l3Plus, 1)
  assert.equal(stats.maxDepth, 3)
  assert.equal(stats.indicatorCount, 11)

  assert.equal(data.literacyMeta.beams.length, 4)
  const covered = new Set(data.literacyMeta.beams.flatMap(b => b.pillars))
  assert.equal(covered.size, 8)
  for (const g of goals) {
    assert.ok(covered.has(g.code), `${g.code} should belong to a beam`)
    assert.ok(g.indicators.length >= 2)
    assert.ok(g.courses.length >= 2)
  }
  assert.equal(data.literacyMeta.takeaways.length, 3)
})

test('素养中心首屏独立展示通栏导语与图谱，次屏展示四梁总览与八柱漫游且不含禁用文案', () => {
  const { instance } = createHarness()
  const html = instance.renderLiteracyCenterMarkup()

  // Screen 1: full-width header (no redundant right-side status pill) + full-screen graph + scroll cue
  assert.match(html, /flc-lit-screen-hero/)
  assert.match(html, /flc-lit-hero-head/)
  assert.doesNotMatch(html, /flc-lit-pill/)
  assert.match(html, /<quality-goal-graph[^>]*embed-scroll/)
  assert.match(html, /向下翻阅 · 四梁总览与八柱档案/)

  // Screen 2: Plain-text Narrative Briefing + Guided Pillar Spotlight
  assert.match(html, /flc-lit-screen-detail/)
  assert.match(html, /flc-lit-briefing/)
  assert.doesNotMatch(html, /flc-lit-beam-ribbon|flc-lit-principles/)
  const briefingMatch = html.match(/<div class="flc-lit-briefing"[^>]*>([\s\S]*?)<\/div>/)
  assert.ok(briefingMatch, 'should render .flc-lit-briefing container')
  const briefingHtml = briefingMatch[1]
  assert.doesNotMatch(briefingHtml, /flc-lit-inline-pillar|flc-lit-inline-beam|<button|<strong/)
  assert.match(briefingHtml, /价值引领 · 铸魂立心/)
  assert.match(briefingHtml, /科学底线 · 守正求真/)
  assert.match(briefingHtml, /工程责任 · 精工致用/)
  assert.match(briefingHtml, /绿色开放 · 未来引领/)
  assert.match(briefingHtml, /R1 政治信念与兴蒙固边、R8 终身学习与人文美育/)
  assert.match(html, /flc-lit-spotlight/)
  assert.match(html, /flc-lit-branch-row/)
  assert.match(html, /铸牢中华民族共同体意识/)
  assert.doesNotMatch(html, /演示|Demo|demo|模拟数据|示例数据|测试数据|无演示样本/)

  // Subpages should not render decorative eyebrow subtitles
  const eyebrowForbidden = /flc-eyebrow|flc-lit-eyebrow|SYSTEM SYNTHESIS|PILLAR DOSSIER|LITERACY CENTER|PROBLEM CENTER|RESOURCE CENTER|MORE INTERACTIVE LABS|OPEN SHARING CENTER|DATA DECISION CENTER/
  assert.doesNotMatch(html, eyebrowForbidden)
  assert.doesNotMatch(instance.renderProblemCenterMarkup(null), eyebrowForbidden)
  assert.doesNotMatch(instance.renderCourseResourcesMarkup(), eyebrowForbidden)
  assert.doesNotMatch(instance.renderCoursewareMarkup(), eyebrowForbidden)
  assert.doesNotMatch(instance.renderToolboxMarkup(), eyebrowForbidden)
  assert.doesNotMatch(instance.renderLearningTasksMarkup(), eyebrowForbidden)
  assert.doesNotMatch(instance.renderSharingCenterMarkup(), eyebrowForbidden)
  assert.doesNotMatch(instance.renderDecisionCenterMarkup(), eyebrowForbidden)

  // Switching spotlight pillar to R2 reveals L3 nested refinement cleanly
  const goals = instance.getLiteracyGoals()
  instance.literacyActivePillar = 'R2'
  const r2Spotlight = instance.renderLiteracySpotlightMarkup(goals)
  assert.match(r2Spotlight, /科研诚信与生命伦理/)
  assert.match(r2Spotlight, /三级细化/)
  assert.match(r2Spotlight, /异常数据如实复核/)
})

test('素养中心全量树表模式支持按柱筛选、关键词检索与层级折叠', () => {
  const { instance } = createHarness()
  const goals = instance.getLiteracyGoals()
  const stats = instance.computeLiteracyStats(goals)
  instance.literacyView = 'tree'

  const treeMarkup = instance.renderLiteracyTreeViewMarkup(goals, stats)
  assert.match(treeMarkup, /flc-lit-tree-table/)
  assert.match(treeMarkup, /异常数据如实复核/)

  instance.literacyFilter = 'R5'
  const r5 = instance.renderLiteracyCatalogBody(goals)
  assert.match(r5.status, /1 个素质目标/)
  assert.match(r5.html, /GMP 规范与标准化执行/)
  assert.doesNotMatch(r5.html, /铸牢中华民族共同体意识/)

  instance.literacyFilter = 'all'
  instance.literacyQuery = '异常数据'
  const search = instance.renderLiteracyCatalogBody(goals)
  assert.match(search.html, /<mark class="flc-lit-mark">异常数据<\/mark>/)
  assert.match(search.html, /科研诚信与生命伦理/)

  instance.literacyQuery = ''
  instance.applyLiteracyExpandMode('l1')
  const collapsed = instance.renderLiteracyCatalogBody(goals)
  assert.match(collapsed.html, /铸牢中华民族共同体意识/)
  assert.doesNotMatch(collapsed.html, /北疆生态与产业认同/)
})

test('素养中心两屏布局与滚动锁定样式就绪', () => {
  assert.match(cssSrc, /\.flc-lit-screen-hero\s*\{[\s\S]*height:\s*100%;/)
  assert.match(cssSrc, /\.flc-lit-hero-head p\s*\{[\s\S]*max-width:\s*none;/)
  assert.match(cssSrc, /\.flc-body-scroll\s*\{[\s\S]*overflow-y:\s*auto;[\s\S]*overscroll-behavior:\s*contain;/)
  assert.match(qgCssSrc, /quality-goal-graph\[embed-scroll\]\s+\.qg-scroll\s*\{\s*overscroll-behavior-y:\s*auto;\s*\}/)
})
