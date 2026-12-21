import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import vm from 'node:vm'

const indexHtml = readFileSync(new URL('../index.html', import.meta.url), 'utf8')
const appVue = readFileSync(new URL('../src/App.vue', import.meta.url), 'utf8')

const graphElements = [
  { name: 'major-panorama', path: '../src/major-panorama/element.js', oldBtnClass: 'panorama-initialize' },
  { name: 'knowledge-domain-graph', path: '../src/knowledge-domain/element.js', oldBtnClass: 'kdg-initialize' },
  { name: 'ability-dimension-graph', path: '../src/ability-dimension/element.js', oldBtnClass: 'ad-initialize' },
  { name: 'quality-goal-graph', path: '../src/quality-goal/element.js', oldBtnClass: 'qg-initialize' },
  { name: 'professional-problem-graph', path: '../src/professional-problem/element.js', oldBtnClass: 'pp-initialize' },
  { name: 'course-group-graph', path: '../src/course-group/element.js', oldBtnClass: null },
]

test('所有专业引擎图谱组件均移除画布内初始化按钮并暴露统一的数据状态切换接口', () => {
  for (const item of graphElements) {
    const source = readFileSync(new URL(item.path, import.meta.url), 'utf8')
    if (item.oldBtnClass) {
      assert.doesNotMatch(
        source,
        new RegExp(item.oldBtnClass),
        `${item.name} should no longer render an in-canvas initialize button`,
      )
    }
    assert.match(source, /hasGraphData\s*\(\)/, `${item.name} must implement hasGraphData()`)
    assert.match(source, /initializeData\s*\(\)/, `${item.name} must implement initializeData()`)
    assert.match(source, /fillData\s*\(\)/, `${item.name} must implement fillData()`)
    assert.match(source, /engine-graph-state-change/, `${item.name} must emit engine-graph-state-change`)
  }
})

test('Vue 与静态入口均在专业引擎侧边栏底部提供互斥的初始化与数据填充按钮', () => {
  assert.match(appVue, /class="engine-sidebar-footer"/)
  assert.match(appVue, /data-engine-graph-action="initialize"/)
  assert.match(appVue, /data-engine-graph-action="fill"/)
  assert.match(appVue, /:disabled="!engineGraphHasData"/)
  assert.match(appVue, /:disabled="engineGraphHasData"/)
  assert.match(appVue, /@engine-graph-state-change="onEngineGraphStateChange"/)

  assert.match(indexHtml, /class="engine-sidebar-footer"/)
  assert.match(indexHtml, /data-engine-graph-action="initialize"/)
  assert.match(indexHtml, /data-engine-graph-action="fill"/)
  assert.match(indexHtml, /syncStaticEngineGraphStateControls/)
})

test('静态专业引擎仅在六个图谱栏目显示侧边栏底部按钮，智库栏目不显示，且点击可互斥切换状态', () => {
  const start = indexHtml.indexOf('        const engineGraphViews =')
  const end = indexHtml.indexOf('        const courseModelHtml = () =>')
  assert.notEqual(start, -1)
  assert.notEqual(end, -1)

  const snippet = indexHtml.slice(start, end)
  const makeBtn = (action, disabled) => {
    const classes = new Set(disabled ? ['is-active'] : [])
    const attrs = { 'aria-pressed': String(disabled) }
    return {
      dataset: { engineGraphAction: action },
      disabled,
      classList: {
        toggle(name, force) {
          if (force) classes.add(name)
          else classes.delete(name)
        },
        contains(name) { return classes.has(name) },
      },
      setAttribute(name, value) { attrs[name] = value },
      getAttribute(name) { return attrs[name] },
      closest(sel) { return sel === '[data-engine-graph-action]' ? this : null },
    }
  }

  let hasData = true
  const mockGraph = {
    hasGraphData: () => hasData,
    initializeData: () => { hasData = false },
    fillData: () => { hasData = true },
  }
  const initBtn = makeBtn('initialize', false)
  const fillBtn = makeBtn('fill', true)
  const listeners = new Map()
  const app = {
    innerHTML: '',
    addEventListener(type, fn) { listeners.set(type, fn) },
    querySelector(sel) {
      if (sel === '[data-engine-graph-action="initialize"]') return initBtn
      if (sel === '[data-engine-graph-action="fill"]') return fillBtn
      if (sel.includes('course-group-graph')) return mockGraph
      return null
    },
  }

  const context = {
    app,
    URL,
    URLSearchParams,
    window: { location: { href: 'http://localhost/index.html?view=knowledge-domain-graph', search: '?view=knowledge-domain-graph' } },
    location: { href: 'http://localhost/index.html?view=knowledge-domain-graph' },
    staticEngineSection: 'major-graph',
    staticDockHtml: () => '',
    topNavHtml: () => '',
    staticIndustryEducationModelEnabled: true,
    staticChainsForView: () => [],
    bindDomainContext: () => {},
  }
  vm.runInNewContext(
    `${snippet}\nthis.engineHtml = engineHtml\nthis.renderEngine = renderEngine\nthis.handleStaticEngineInteraction = handleStaticEngineInteraction`,
    context,
  )

  for (const view of [
    'major-graph',
    'knowledge-domain-graph',
    'ability-dimension-graph',
    'quality-goal-graph',
    'professional-problem-graph',
    'course-group-graph',
  ]) {
    const html = context.engineHtml(view)
    assert.match(html, /class="engine-sidebar-footer"/, `${view} should render sidebar footer`)
    assert.match(html, /data-engine-graph-action="initialize"/)
    assert.match(html, /data-engine-graph-action="fill"/)
  }

  const knowledgeHtml = context.engineHtml('knowledge')
  assert.doesNotMatch(knowledgeHtml, /class="engine-sidebar-footer"/, '专业建设智库 should not render graph data toggle')

  // Initial state: hasData = true -> fill disabled/active, init enabled
  context.renderEngine('knowledge-domain-graph')
  assert.equal(initBtn.disabled, false)
  assert.equal(initBtn.getAttribute('aria-pressed'), 'false')
  assert.equal(fillBtn.disabled, true)
  assert.equal(fillBtn.getAttribute('aria-pressed'), 'true')

  // Click 初始化 -> hasData = false -> init disabled/active, fill enabled
  assert.equal(context.handleStaticEngineInteraction(initBtn), true)
  assert.equal(hasData, false)
  assert.equal(initBtn.disabled, true)
  assert.equal(initBtn.getAttribute('aria-pressed'), 'true')
  assert.equal(fillBtn.disabled, false)
  assert.equal(fillBtn.getAttribute('aria-pressed'), 'false')

  // Click 数据填充 -> hasData = true -> fill disabled/active, init enabled
  assert.equal(context.handleStaticEngineInteraction(fillBtn), true)
  assert.equal(hasData, true)
  assert.equal(initBtn.disabled, false)
  assert.equal(initBtn.getAttribute('aria-pressed'), 'false')
  assert.equal(fillBtn.disabled, true)
  assert.equal(fillBtn.getAttribute('aria-pressed'), 'true')

  // External graph event syncs controls automatically
  const onStateChange = listeners.get('engine-graph-state-change')
  assert.equal(onStateChange ? true : false, true)
  onStateChange({ detail: { hasData: false } })
  assert.equal(initBtn.disabled, true)
  assert.equal(fillBtn.disabled, false)
})

test('除知识领域图谱外，其余五个图谱初始化空态统一采用「AI智能创建 + 模板导入」双卡片模式，且无课程群入口与撤销上一步', () => {
  const unifiedEmptyGraphs = graphElements.filter(item => item.name !== 'knowledge-domain-graph')
  for (const item of unifiedEmptyGraphs) {
    const source = readFileSync(new URL(item.path, import.meta.url), 'utf8')
    assert.match(source, /AI智能创建/, `${item.name} should show AI智能创建 card`)
    assert.match(source, /模板导入/, `${item.name} should show 模板导入 card`)
    assert.doesNotMatch(source, /使用课程群图谱/, `${item.name} should not show 使用课程群图谱`)
    assert.doesNotMatch(source, /empty-undo/, `${item.name} should not show an empty-state undo button`)
  }
})
