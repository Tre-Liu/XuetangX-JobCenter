import { readFile } from 'node:fs/promises'
import vm from 'node:vm'
import test from 'node:test'
import assert from 'node:assert/strict'

const dataSrc = await readFile(new URL('../src/results-home/future-center-data.js', import.meta.url), 'utf8')
const decisionSrc = await readFile(new URL('../src/results-home/future-center-decision.js', import.meta.url), 'utf8')
const decisionCss = await readFile(new URL('../src/results-home/future-center-decision.css', import.meta.url), 'utf8')
const spatialSrc = await readFile(new URL('../src/results-home/future-center-spatial.js', import.meta.url), 'utf8')
const centerSrc = await readFile(new URL('../src/results-home/future-center.js', import.meta.url), 'utf8')

const FORBIDDEN_DEMO_RE = /演示|模拟数据|示例数据|测试数据|无演示样本|\b[Dd]emo\b/

function createDomSandbox() {
  const registered = new Map()
  const storage = new Map()

  class FakeElement {
    constructor(tagName = 'DIV') {
      this.tagName = tagName
      this.attrs = new Map()
      this.dataset = {}
      this.style = { setProperty() {} }
      this.innerHTML = ''
      this.scrollTop = 0
      this.hidden = false
      this._listeners = new Map()
      this._classes = new Set()
      this.classList = {
        add: (...names) => names.forEach(n => this._classes.add(n)),
        remove: (...names) => names.forEach(n => this._classes.delete(n)),
        toggle: (name, force) => {
          const next = force === undefined ? !this._classes.has(name) : Boolean(force)
          if (next) this._classes.add(name)
          else this._classes.delete(name)
          return next
        },
        contains: name => this._classes.has(name),
      }
    }
    set className(val) {
      this._classes = new Set(String(val || '').split(/\s+/).filter(Boolean))
    }
    get className() {
      return [...this._classes].join(' ')
    }
    getAttribute(name) { return this.attrs.get(name) ?? null }
    setAttribute(name, value) { this.attrs.set(name, String(value)) }
    addEventListener(type, fn) {
      const list = this._listeners.get(type) || []
      list.push(fn)
      this._listeners.set(type, list)
    }
    removeEventListener(type, fn) {
      const list = this._listeners.get(type) || []
      this._listeners.set(type, list.filter(item => item !== fn))
    }
    dispatch(type, eventInit = {}) {
      const handlers = this._listeners.get(type) || []
      for (const fn of handlers) fn(eventInit)
    }
    querySelector(sel) {
      if (sel === '[data-flc-body]') return this._bodyEl || null
      if (sel === '[data-flc-interior]') return this._interiorEl || null
      if (sel === '[data-flc-spatial-header]') return this._spHeaderEl || null
      return null
    }
    querySelectorAll() { return [] }
    closest() { return null }
    appendChild(node) { this._lastAppended = node }
    remove() {}
  }

  const sandbox = {
    HTMLElement: FakeElement,
    Element: FakeElement,
    customElements: {
      get: name => registered.get(name),
      define: (name, ctor) => registered.set(name, ctor),
    },
    localStorage: {
      getItem: k => storage.get(k) ?? null,
      setItem: (k, v) => storage.set(k, String(v)),
    },
    location: { protocol: 'http:', href: 'http://localhost/' },
    document: {
      addEventListener() {},
      removeEventListener() {},
      createElement: tag => new FakeElement(String(tag).toUpperCase()),
    },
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
  vm.runInContext(decisionSrc, sandbox)
  vm.runInContext(spatialSrc, sandbox)
  vm.runInContext(centerSrc, sandbox)
  return { sandbox, registered, FakeElement, storage }
}

test('数据决策中心构建生物制造专业全局概览、专业达成度分析、AI课程运行与个性化学习路径完整测算档案', () => {
  const { sandbox } = createDomSandbox()
  const { FutureLearningCenterDecision, FutureLearningCenterData } = sandbox
  assert.equal(FutureLearningCenterDecision.SUBMODULES.length, 4)
  assert.deepEqual(
    Array.from(FutureLearningCenterDecision.SUBMODULES, m => m.id),
    ['decision-overview', 'decision-attainment', 'decision-ai-course', 'decision-learning-path']
  )

  const dataset = FutureLearningCenterDecision.buildDataset(FutureLearningCenterData)
  assert.equal(dataset.overview.goals.length, 4)
  assert.equal(dataset.overview.requirements.length, 4)
  assert.equal(dataset.overview.indicatorCount, 12)
  assert.equal(dataset.overview.totalPlanCourses, 86)
  assert.equal(dataset.overview.totalCredits, 165)
  assert.equal(dataset.overview.aiCourses.length, 12)
  assert.ok(dataset.overview.knowledgePoints >= 800)
  assert.ok(dataset.overview.knowledgeResources >= 55)

  assert.equal(dataset.baselineAttainment.requirements.length, 4)
  assert.equal(dataset.baselineAttainment.courses.length, 12)
  assert.equal(dataset.baselineAttainment.completeCoursesCount, 12)
  assert.ok(dataset.baselineAttainment.overallScore > 75 && dataset.baselineAttainment.overallScore < 95)
  assert.equal(dataset.baselineAttainment.achievedCount, 4)

  assert.ok(dataset.baselineRuntime.length >= 12 * 14, '12门AI课近14日均有运行记录')
  assert.equal(new Set(dataset.baselineRuntime.map(r => r.courseId)).size, 12)
  assert.equal(new Set(dataset.baselineRuntime.map(r => r.day)).size, 14)

  assert.ok(dataset.baselineLearning.length >= 90, '生成24名学生多方案学习路径记录')
  assert.equal(new Set(dataset.baselineLearning.map(r => r.studentId)).size, 24)
  assert.equal(new Set(dataset.baselineLearning.map(r => r.plan)).size, 16)
})

test('数据决策中心三模块支持切换、跨模块课程下钻、筛选与CSV导入且无禁用演示措辞', () => {
  const { sandbox, FakeElement } = createDomSandbox()
  const { FutureLearningCenterDecision, FutureLearningCenterData } = sandbox
  const container = new FakeElement('DIV')
  const syncedTabs = []
  let lastModal = null

  const controller = FutureLearningCenterDecision.mount(container, {
    data: FutureLearningCenterData,
    initialSubTab: 'decision-overview',
    host: {
      openDetailModal(title, html) { lastModal = { title, html } },
      closeDetailModal() {},
    },
    onSubTabChange: tab => syncedTabs.push(tab),
  })

  // 1. Overview module
  assert.match(container.innerHTML, /生物制造专业全局架构映射/)
  assert.match(container.innerHTML, /指标点覆盖率 100%（12\/12）/)
  assert.match(container.innerHTML, /智能基因编辑与合成生物学/)
  assert.doesNotMatch(container.innerHTML, /flc-dc-kicker|DATA DECISION CENTER/)
  assert.doesNotMatch(container.innerHTML, FORBIDDEN_DEMO_RE)

  // 1b. Switch to Attainment Analysis module
  controller.setSubTab('decision-attainment')
  assert.equal(controller.activeSubTab, 'decision-attainment')
  assert.match(container.innerHTML, /专业达成度分析/)
  assert.match(container.innerHTML, /专业达成度概述/)
  assert.match(container.innerHTML, /毕业要求达成度对比/)
  assert.match(container.innerHTML, /毕业要求R1/)
  assert.match(container.innerHTML, /R1\.1/)
  assert.doesNotMatch(container.innerHTML, FORBIDDEN_DEMO_RE)

  // Toggle only-req mode
  container.dispatch('click', {
    target: {
      closest: sel => (sel === '[data-dc-act]'
        ? { dataset: { dcAct: 'att-toggle-mode', dcMode: 'only-req' } }
        : null),
    },
  })
  assert.doesNotMatch(container.innerHTML, /flc-att-ind-row/)

  // Open course detail modal filtered by R1.1
  container.dispatch('click', {
    target: {
      closest: sel => (sel === '[data-dc-act]'
        ? { dataset: { dcAct: 'att-open-courses', dcInd: 'R1.1' } }
        : null),
    },
  })
  assert.ok(lastModal && /R1\.1/.test(lastModal.title))
  assert.match(lastModal.html, /生物化学 B/)
  assert.doesNotMatch(lastModal.html, FORBIDDEN_DEMO_RE)

  // 2. Cross-module drill-down: Overview AI Course -> AI Course Runtime focused on 2515270020
  container.dispatch('click', {
    target: {
      closest: sel => (sel === '[data-dc-act]'
        ? { dataset: { dcAct: 'drill-course-runtime', dcCourse: '2515270020' } }
        : null),
    },
  })
  assert.equal(controller.activeSubTab, 'decision-ai-course')
  assert.equal(syncedTabs.at(-1), 'decision-ai-course')
  assert.match(container.innerHTML, /当前聚焦课程：<strong>《智能基因编辑与合成生物学》（2515270020）<\/strong>/)
  assert.match(container.innerHTML, /AI 课程使用概况中枢/)
  assert.doesNotMatch(container.innerHTML, FORBIDDEN_DEMO_RE)

  // Open runtime detail modal
  container.dispatch('click', {
    target: {
      closest: sel => (sel === '[data-dc-act]'
        ? { dataset: { dcAct: 'runtime-detail', dcCourse: '2515270020' } }
        : null),
    },
  })
  assert.ok(lastModal && /智能基因编辑与合成生物学/.test(lastModal.title))
  assert.doesNotMatch(lastModal.html, FORBIDDEN_DEMO_RE)

  // 3. Cross-module drill-down: AI Course Runtime -> Personalized Learning Path focused on 2515270020
  container.dispatch('click', {
    target: {
      closest: sel => (sel === '[data-dc-act]'
        ? { dataset: { dcAct: 'drill-course-learning', dcCourse: '2515270020' } }
        : null),
    },
  })
  assert.equal(controller.activeSubTab, 'decision-learning-path')
  assert.equal(syncedTabs.at(-1), 'decision-learning-path')
  assert.match(container.innerHTML, /关联课程：《智能基因编辑与合成生物学》/)
  assert.match(container.innerHTML, /高频知识点热力榜/)
  assert.doesNotMatch(container.innerHTML, /学生个性化学习路径明细|学生姓名|查看画像/)
  assert.doesNotMatch(container.innerHTML, FORBIDDEN_DEMO_RE)

  // 4. CSV parsing & formal record import helpers
  const csvRows = FutureLearningCenterDecision.parseCsvText(
    '日期,学生标识,学生姓名,学习方案,学习小时,AI对话次数,作答数,答对数,完成知识点数,知识点\n' +
    '2026-12-07,20241501,乌兰图雅,CRISPR精准编辑与脱靶评估进阶方案,3.5,9,20,19,5,CRISPR靶点编辑与脱靶评估'
  )
  const imported = FutureLearningCenterDecision.importLearningRows(csvRows)
  assert.equal(imported.length, 1)
  assert.equal(imported[0].student, '乌兰图雅')
  assert.equal(imported[0].correct, 19)

  controller.destroy()
})

test('顶栏二级导航、三维空间校园地标及视口锁定样式均完整接入数据决策中心三模块', () => {
  const { sandbox, registered, FakeElement } = createDomSandbox()

  // Spatial landmark verification
  const landmarks = sandbox.FutureLearningCenterSpatial.buildLandmarks(sandbox.FutureLearningCenterData)
  const decisionLm = landmarks.find(l => l.id === 'decision')
  assert.ok(decisionLm)
  assert.equal(decisionLm.targetTab, 'decision-overview')
  assert.equal(decisionLm.subLinks.length, 4)
  assert.deepEqual(
    Array.from(decisionLm.subLinks, s => s.tab),
    ['decision-overview', 'decision-attainment', 'decision-ai-course', 'decision-learning-path']
  )
  assert.equal(sandbox.FutureLearningCenterSpatial.landmarkIdForTab('decision-attainment'), 'decision')
  assert.equal(sandbox.FutureLearningCenterSpatial.landmarkIdForTab('decision-ai-course'), 'decision')

  // Classic portal top-nav submenu verification
  const Ctor = registered.get('future-learning-center')
  const classicEl = new Ctor()
  classicEl._bodyEl = new FakeElement('DIV')
  classicEl.connectedCallback()
  assert.match(classicEl.innerHTML, /id="flc-decision-submenu"/)
  assert.match(classicEl.innerHTML, /专业全局概览/)
  assert.match(classicEl.innerHTML, /专业达成度分析/)
  assert.match(classicEl.innerHTML, /AI课程运行/)
  assert.match(classicEl.innerHTML, /个性化学习路径/)

  classicEl.switchTab('decision')
  assert.equal(classicEl.activeTab, 'decision-overview')
  assert.ok(classicEl._bodyEl.classList.contains('flc-body-decision'))
  assert.match(classicEl._bodyEl.innerHTML, /flc-dc-workspace/)

  // Spatial portal room tabs verification
  const spatialEl = new Ctor()
  spatialEl.setAttribute('variant', 'spatial')
  spatialEl._bodyEl = new FakeElement('DIV')
  spatialEl._interiorEl = new FakeElement('DIV')
  spatialEl._spHeaderEl = new FakeElement('HEADER')
  spatialEl.connectedCallback()
  spatialEl.activeTab = 'decision-learning-path'
  const spHeader = spatialEl.renderSpatialHeaderMarkup()
  assert.match(spHeader, /晶穹决策台/)
  assert.match(spHeader, /flc-spbar-rooms/)
  assert.match(spHeader, /专业全局概览/)
  assert.match(spHeader, /AI课程运行/)
  assert.match(spHeader, /个性化学习路径/)

  // Viewport lock, chart focus refinement & clean copy checks
  assert.match(decisionCss, /\.flc-body\.flc-body-decision\s*\{[\s\S]*?overflow:\s*hidden;[\s\S]*?overscroll-behavior:\s*none;/)
  assert.match(decisionCss, /\.flc-dc-scroller\s*\{[\s\S]*?overflow-y:\s*auto;[\s\S]*?overscroll-behavior:\s*contain;/)
  assert.match(decisionCss, /\.flc-dc-svg-point\s*\{[\s\S]*?outline:\s*none;/)
  assert.match(decisionCss, /\.flc-dc-svg-halo\s*\{/)
  assert.doesNotMatch(decisionSrc, FORBIDDEN_DEMO_RE)
  assert.doesNotMatch(decisionCss, FORBIDDEN_DEMO_RE)
  assert.doesNotMatch(spatialSrc, FORBIDDEN_DEMO_RE)
  assert.doesNotMatch(centerSrc, FORBIDDEN_DEMO_RE)
})

test('专业达成度三栏概览按当前专业汇总，版本和期望值联动两张图', () => {
  const { sandbox, FakeElement } = createDomSandbox()
  const container = new FakeElement()
  const controller = sandbox.FutureLearningCenterDecision.mount(container, {
    data: sandbox.FutureLearningCenterData,
    initialSubTab: 'decision-attainment',
  })
  const initial = container.innerHTML
  assert.match(initial, /Analysis of Professional Achievement Degree/)
  assert.match(initial, /课程达成度分析/)
  assert.match(initial, /总体达成度<\/span><b>82\.02%/)
  assert.match(initial, /毕业要求指标点<\/span><b>4</)
  assert.match(initial, /支撑课程数<\/span><b>12</)
  assert.match(initial, /学生人数<\/span><b>24</)
  assert.match(initial, /待教务成绩系统核验/)
  assert.equal((initial.match(/class="flc-att-axis"/g) || []).length, 4)
  assert.equal((initial.match(/<polygon [^>]*fill="url\(#flc-att-/g) || []).length, 2)
  assert.match(initial, /达成\(0.7-0.8\)，2 门课，17%/)
  assert.match(initial, /高达成（≥80%），10 门课，83%/)
  assert.doesNotMatch(initial, /flc-att-gauge|2028版本/)
  container.dispatch('change', { target: { dataset: { dcInput: 'att-version' }, value: '2024' } })
  assert.match(container.innerHTML, /基于2024版培养方案/)
  assert.doesNotMatch(container.innerHTML, /总体达成度<\/span><b>82\.02%/)
  container.dispatch('submit', {
    preventDefault() {},
    target: { matches: () => true, elements: { threshold: { value: '95' } } },
  })
  assert.match(container.innerHTML, /未达成（低于95%），12 门课，100%/)
  assert.match(container.innerHTML, /期望达成度 95%/)
  assert.doesNotMatch(container.innerHTML, /NaN|Infinity/)
  controller.destroy()
})
