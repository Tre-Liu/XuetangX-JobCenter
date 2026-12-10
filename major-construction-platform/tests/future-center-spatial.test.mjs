import { readFile } from 'node:fs/promises'
import vm from 'node:vm'
import test from 'node:test'
import assert from 'node:assert/strict'

const editorSrc = await readFile(new URL('../src/results-home/editor.js', import.meta.url), 'utf8')
const dataSrc = await readFile(new URL('../src/results-home/future-center-data.js', import.meta.url), 'utf8')
const spatialSrc = await readFile(new URL('../src/results-home/future-center-spatial.js', import.meta.url), 'utf8')
const spatialCss = await readFile(new URL('../src/results-home/future-center-spatial.css', import.meta.url), 'utf8')
const spatial3dSrc = await readFile(new URL('../src/results-home/future-center-spatial-3d.js', import.meta.url), 'utf8')
const spatialCssSrc = await readFile(new URL('../src/results-home/future-center-spatial.css', import.meta.url), 'utf8')
const centerSrc = await readFile(new URL('../src/results-home/future-center.js', import.meta.url), 'utf8')

function loadEditor(saved) {
  const ctx = vm.createContext({
    localStorage: { getItem: () => saved },
  })
  vm.runInContext(editorSrc, ctx)
  return ctx.ResultsPageEditor
}

test('editor preserves both future and future2 layouts independently', () => {
  const futureState = loadEditor(JSON.stringify({ layout: 'future', theme: 'light' })).read()
  assert.equal(futureState.layout, 'future')
  assert.equal(futureState.theme, 'light')

  const future2State = loadEditor(JSON.stringify({ layout: 'future2', theme: 'dark' })).read()
  assert.equal(future2State.layout, 'future2')
  assert.equal(future2State.theme, 'dark')
})

test('spatial campus builds all 9 landmarks (central hub + 8 centers) with authentic metrics', () => {
  const ctx = vm.createContext({})
  vm.runInContext(dataSrc, ctx)
  vm.runInContext(spatialSrc, ctx)
  const landmarks = ctx.FutureLearningCenterSpatial.buildLandmarks(ctx.FutureLearningCenterData)
  assert.equal(landmarks.length, 9)
  const ids = Array.from(landmarks, l => l.id)
  assert.deepEqual(ids, ['hub', 'talent', 'problem', 'resource', 'learning', 'industry', 'literacy', 'sharing', 'decision'])
  for (const lm of landmarks) {
    assert.ok(lm.x >= 10 && lm.x <= 90, `landmark ${lm.id} x in bounds`)
    assert.ok(lm.y >= 10 && lm.y <= 90, `landmark ${lm.id} y in bounds`)
    assert.ok(lm.metrics.length >= 2, `landmark ${lm.id} has metrics`)
  }
  const resource = landmarks.find(l => l.id === 'resource')
  assert.equal(resource.subLinks.length, 4)
  const learning = landmarks.find(l => l.id === 'learning')
  assert.equal(learning.subLinks.length, 3)
  assert.doesNotMatch(spatialSrc, /演示|模拟数据|示例数据|测试数据|无演示样本|\b[Dd]emo\b/)
  assert.doesNotMatch(spatial3dSrc, /演示|模拟数据|示例数据|测试数据|无演示样本|\b[Dd]emo\b/)
})

test('3D spatial campus defines world coordinates for all 9 landmarks', () => {
  const ctx = vm.createContext({})
  vm.runInContext(spatial3dSrc, ctx)
  const coords = ctx.FutureLearningCenterSpatial3D.LANDMARK_COORDS
  for (const id of ['hub', 'talent', 'problem', 'resource', 'learning', 'industry', 'literacy', 'sharing', 'decision']) {
    assert.ok(coords[id], `3D coordinate defined for ${id}`)
    assert.equal(typeof coords[id].x, 'number')
    assert.equal(typeof coords[id].z, 'number')
    assert.ok(coords[id].labelY > 0)
  }
})

test('spatial campus includes recessed editorial major intro with non-intrusive controls', () => {
  assert.match(spatialSrc, /data-sp-editorial/)
  assert.match(spatialSrc, /flc-sp-intro/)
  assert.match(spatialSrc, /flc-sp-metrics-whisper/)
  assert.match(spatialSrc, /flc-sp-aside-note/)
  assert.match(spatialSrc, /data-sp-toggle-intro/)
  assert.match(spatialSrc, /syncZoomVisibility/)
  assert.match(spatialCss, /\.flc-sp-editorial\s*\{[\s\S]*?z-index:\s*4;[\s\S]*?pointer-events:\s*none;/)
  assert.match(spatialCss, /\.flc-sp-stage\.has-selection\s+\.flc-sp-aside-note/)
  assert.match(spatialCss, /\.flc-sp-stage\.is-zoomed-in\s+\.flc-sp-editorial/)
  assert.doesNotMatch(spatialCss, /演示|模拟数据|示例数据|测试数据|无演示样本|\b[Dd]emo\b/)
})

test('spatial campus provides staged 3D loading overlay with light/dark styling and clean copy', () => {
  assert.match(spatialSrc, /data-sp-loader/)
  assert.match(spatialSrc, /updateLoadingProgress/)
  assert.match(spatialSrc, /finishLoading/)
  assert.match(spatialSrc, /is-loading/)
  assert.match(spatial3dSrc, /onProgress/)
  assert.match(spatial3dSrc, /onFirstFrame/)
  assert.match(spatial3dSrc, /nextPaintFrame/)
  assert.match(spatialCssSrc, /\.flc-sp-loader\b/)
  assert.match(spatialCssSrc, /\.results-portal-shell\[data-theme="light"\] \.flc-sp-loader/)
  assert.match(spatialCssSrc, /\.flc-sp-stage\.is-loading \.flc-sp-pins/)
  assert.doesNotMatch(spatialCssSrc, /演示|模拟数据|示例数据|测试数据|无演示样本|\b[Dd]emo\b/)
})

test('spatial landmark inspector only shows module introduction and submenu entry', () => {
  assert.match(spatialSrc, /flc-sp-inspector-intro/)
  assert.match(spatialSrc, /flc-sp-submenus/)
  assert.match(spatialSrc, /flc-sp-submenu-item/)
  assert.match(spatialSrc, /选择子菜单进入/)
  assert.doesNotMatch(spatialSrc, /flc-sp-inspector-metrics/)
  assert.doesNotMatch(spatialSrc, /空间联动中心/)
  assert.doesNotMatch(spatialSrc, /flc-sp-peerchip/)
  assert.doesNotMatch(spatialSrc, /data-sp-focus-peer/)
  assert.doesNotMatch(spatialSrc, /flc-sp-inspector-foot|flc-sp-enter-btn/)
  assert.doesNotMatch(spatialCssSrc, /flc-sp-inspector-metrics|flc-sp-peerchip|flc-sp-inspector-foot|flc-sp-enter-btn/)
})

test('panorama model populates dense 8-layer biomanufacturing graph with dot-clustered knowledge points', () => {
  const ctx = vm.createContext({})
  vm.runInContext(dataSrc, ctx)
  const model = ctx.FutureLearningCenterData.panoramaModel
  assert.ok(model, 'panoramaModel exists')
  assert.equal(model.layers.length, 8, 'has all 8 panorama layers')
  assert.ok(model.nodes.length >= 900, `expected dense panorama graph (>=900 nodes), got ${model.nodes.length}`)

  const counts = new Map()
  const ids = new Set()
  for (const node of model.nodes) {
    assert.ok(Number.isInteger(node.layer) && node.layer >= 0 && node.layer <= 7)
    assert.ok(node.label && node.label.trim().length > 0)
    ids.add(node.id)
    counts.set(node.layer, (counts.get(node.layer) || 0) + 1)
  }
  assert.equal(counts.get(0), 4, '4 industry chains')
  assert.equal(counts.get(1), 8, '8 industry segments')
  assert.equal(counts.get(2), 8, '8 job groups')
  assert.equal(counts.get(3), 4, '4 official training goals')
  assert.equal(counts.get(4), 12, '12 official graduation requirement indicators')
  assert.equal(counts.get(5), 16, '16 individual core and direction courses')
  assert.equal(counts.get(6), 16, '16 course objectives')
  assert.ok(counts.get(7) >= 800, `knowledge points trigger dense dot clusters (>14), got ${counts.get(7)}`)

  const degIn = new Map([...ids].map(id => [id, 0]))
  const degOut = new Map([...ids].map(id => [id, 0]))
  for (const edge of model.edges) {
    assert.ok(ids.has(edge.from), `edge source exists: ${edge.from}`)
    assert.ok(ids.has(edge.to), `edge target exists: ${edge.to}`)
    degOut.set(edge.from, degOut.get(edge.from) + 1)
    degIn.set(edge.to, degIn.get(edge.to) + 1)
  }
  for (const node of model.nodes) {
    if (node.layer > 0) assert.ok(degIn.get(node.id) > 0, `layer ${node.layer} node ${node.id} has upstream link`)
    if (node.layer < 7) assert.ok(degOut.get(node.id) > 0, `layer ${node.layer} node ${node.id} has downstream link`)
  }

  // Layer 5 <-> Layer 6 <-> Layer 7 (教学实施) must all be many-to-many
  const nodeById = new Map(model.nodes.map(n => [n.id, n]))
  const courseToObj = new Map()
  const objFromCourse = new Map()
  const objToClusters = new Map()
  const kpPrimaryObj = new Map()
  const kpInObjs = new Map()
  for (const edge of model.edges) {
    const a = nodeById.get(edge.from)
    const b = nodeById.get(edge.to)
    if (a.layer === 5 && b.layer === 6) {
      if (!courseToObj.has(a.id)) courseToObj.set(a.id, new Set())
      if (!objFromCourse.has(b.id)) objFromCourse.set(b.id, new Set())
      courseToObj.get(a.id).add(b.id)
      objFromCourse.get(b.id).add(a.id)
    }
    if (a.layer === 6 && b.layer === 7) {
      if (!kpPrimaryObj.has(b.id)) kpPrimaryObj.set(b.id, a.id)
      if (!kpInObjs.has(b.id)) kpInObjs.set(b.id, new Set())
      kpInObjs.get(b.id).add(a.id)
    }
  }
  for (const node of model.nodes.filter(n => n.layer === 5)) {
    assert.ok((courseToObj.get(node.id)?.size || 0) >= 2, `course ${node.id} links to multiple course objectives`)
  }
  for (const node of model.nodes.filter(n => n.layer === 6)) {
    assert.ok((objFromCourse.get(node.id)?.size || 0) >= 2, `objective ${node.id} is supported by multiple courses`)
  }
  for (const edge of model.edges) {
    const a = nodeById.get(edge.from)
    const b = nodeById.get(edge.to)
    if (a.layer === 6 && b.layer === 7) {
      if (!objToClusters.has(a.id)) objToClusters.set(a.id, new Set())
      objToClusters.get(a.id).add(kpPrimaryObj.get(b.id))
    }
  }
  for (const node of model.nodes.filter(n => n.layer === 6)) {
    assert.ok((objToClusters.get(node.id)?.size || 0) >= 2, `objective ${node.id} connects to multiple knowledge-point clusters`)
  }
  const sharedKps = [...kpInObjs.values()].filter(set => set.size >= 2).length
  assert.ok(sharedKps >= 100, `expected >=100 cross-objective shared knowledge points, got ${sharedKps}`)

  assert.doesNotMatch(
    JSON.stringify({ basis: model.basis, layers: model.layers, nodes: model.nodes }),
    /演示|模拟数据|示例数据|测试数据|无演示样本|\b[Dd]emo\b/,
    'panorama user-visible copy contains no demo placeholders'
  )
})

function createPortalInstance(variant = 'spatial') {
  const registered = new Map()
  class FakeHTMLElement {
    constructor() {
      this.attrs = new Map()
      this.dataset = {}
      this.style = { setProperty() {} }
      this.innerHTML = ''
    }
    getAttribute(name) { return this.attrs.get(name) ?? null }
    setAttribute(name, value) { this.attrs.set(name, String(value)) }
    addEventListener() {}
    querySelector() { return null }
    querySelectorAll() { return [] }
    closest() { return null }
    appendChild() {}
  }
  const sandbox = {
    HTMLElement: FakeHTMLElement,
    Element: FakeHTMLElement,
    customElements: {
      get: name => registered.get(name),
      define: (name, ctor) => registered.set(name, ctor),
    },
    location: { protocol: 'http:', href: 'http://localhost/' },
    document: {
      addEventListener() {},
      removeEventListener() {},
      createElement() {
        return { className: '', innerHTML: '', addEventListener() {}, querySelector() { return null }, remove() {} }
      },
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
  vm.runInContext(spatialSrc, sandbox)
  vm.runInContext(centerSrc, sandbox)
  const Ctor = registered.get('future-learning-center')
  const el = new Ctor()
  if (variant) el.setAttribute('variant', variant)
  el.connectedCallback()
  return { el, sandbox }
}

test('spatial mode replaces flat top nav with spatial landmark bar and popover mini-sandbox while preserving classic mode', () => {
  const { el: spatialEl } = createPortalInstance('spatial')
  assert.match(spatialEl.innerHTML, /data-flc-spatial-host/, 'mounts persistent 3D spatial world host')
  assert.match(spatialEl.innerHTML, /data-flc-interior/, 'mounts spatial interior container')
  assert.doesNotMatch(spatialEl.innerHTML, /class="flc-nav"/, 'spatial mode omits flat horizontal top nav bar')
  assert.doesNotMatch(spatialEl.innerHTML, /返回空间地图/, 'spatial mode omits legacy back button')

  // Talent center header: shows building landmark + sandbox switcher, no room tabs for single-room building
  spatialEl.activeTab = 'talent'
  const talentHeader = spatialEl.renderSpatialHeaderMarkup()
  assert.match(talentHeader, /崇德学术馆/)
  assert.match(talentHeader, /人才培养/)
  assert.match(talentHeader, /沙盘切换/)
  assert.match(talentHeader, /退回三维全景沙盘/)
  assert.doesNotMatch(talentHeader, /flc-spbar-rooms/)
  assert.match(talentHeader, /data-flc-sandbox-popover/)
  assert.match(talentHeader, /flc-sandbox-map-img/)
  assert.match(talentHeader, /future-campus-map\.jpg/)
  assert.match(talentHeader, /aria-current="location"/)

  // Resource center header: includes 4 in-building sub-module room tabs
  spatialEl.activeTab = 'resource-toolbox'
  const resourceHeader = spatialEl.renderSpatialHeaderMarkup()
  assert.match(resourceHeader, /智汇资源港/)
  assert.match(resourceHeader, /flc-spbar-rooms/)
  assert.match(resourceHeader, /交互课件/)
  assert.match(resourceHeader, /教学百宝箱/)
  assert.match(resourceHeader, /智能体/)
  assert.match(resourceHeader, /学习任务库/)

  // Learning center header: includes 3 in-building sub-module room tabs
  spatialEl.activeTab = 'learning-course-group'
  const learningHeader = spatialEl.renderSpatialHeaderMarkup()
  assert.match(learningHeader, /星环学习坊/)
  assert.match(learningHeader, /知识领域图谱/)
  assert.match(learningHeader, /共建课程群图谱/)
  assert.match(learningHeader, /能力图谱/)

  // Classic mode still renders traditional horizontal top nav
  const { el: classicEl } = createPortalInstance('classic')
  assert.match(classicEl.innerHTML, /class="flc-nav"/)
  assert.doesNotMatch(classicEl.innerHTML, /data-flc-spatial-host/)

  assert.doesNotMatch(centerSrc, /演示|模拟数据|示例数据|测试数据|无演示样本|\b[Dd]emo\b/)
})

test('3D engine and spatial controller support macro-micro dive, emerge pullback, cross-building flyover, and background pause', () => {
  assert.match(spatial3dSrc, /diveIntoLandmark\(/)
  assert.match(spatial3dSrc, /emergeFromLandmark\(/)
  assert.match(spatial3dSrc, /flyBetweenLandmarks\(/)
  assert.match(spatial3dSrc, /getProjectedBuildingOrigin\(/)
  assert.match(spatial3dSrc, /setPaused\(/)
  assert.match(spatialSrc, /prepareDiveTo\(/)
  assert.match(spatialSrc, /prepareEmergeFrom\(/)
  assert.match(spatialSrc, /prepareFlyAcross\(/)
  assert.match(spatialSrc, /setBackgroundPaused\(/)
  assert.match(centerSrc, /spatialNavigate\(/)
  assert.match(spatialCssSrc, /\.flc-spatial-interior\b/)
  assert.match(spatialCssSrc, /\.flc-sandbox-popover\b/)
})

test('spatial controller provides 3D/2D view mode switch defaulting to 3D with Apple Maps-style pitch & perspective transitions', () => {
  assert.match(spatialSrc, /this\.mode = '3d'/)
  assert.match(spatialSrc, /flc-sp-mode-switch/)
  assert.match(spatialSrc, /flc-sp-mode-thumb/)
  assert.match(spatialSrc, /data-sp-view-mode="3d"/)
  assert.match(spatialSrc, /data-sp-view-mode="2d"/)
  assert.match(spatialSrc, /setViewMode\(/)
  assert.match(spatialSrc, /apply2DMode\(/)
  assert.match(spatialSrc, /syncViewModeUI\(/)
  assert.match(spatialSrc, /clearModeTransition\(/)
  assert.match(spatialSrc, /transitionTo2DView/)
  assert.match(spatialSrc, /transitionFrom2DView/)
  assert.match(spatialSrc, /data-sp-3d-only/)
  assert.match(spatial3dSrc, /transitionTo2DView\(/)
  assert.match(spatial3dSrc, /transitionFrom2DView\(/)
  assert.match(spatialCssSrc, /\.flc-sp-mode-switch\b/)
  assert.match(spatialCssSrc, /\.flc-sp-mode-thumb\b/)
  assert.match(spatialCssSrc, /\.flc-sp-stage\.is-mode-transitioning/)
  assert.match(spatialCssSrc, /\.flc-sp-stage\.is-to-2d-active/)
  assert.match(spatialCssSrc, /\.flc-sp-stage\.is-to-3d-active/)
  assert.match(spatialCssSrc, /\.flc-sp-stage\.is-2d-fallback \[data-sp-3d-only\]/)
  assert.doesNotMatch(spatialSrc, /演示|模拟数据|示例数据|测试数据|无演示样本|\b[Dd]emo\b/)
  assert.doesNotMatch(spatial3dSrc, /演示|模拟数据|示例数据|测试数据|无演示样本|\b[Dd]emo\b/)
  assert.doesNotMatch(spatialCssSrc, /演示|模拟数据|示例数据|测试数据|无演示样本|\b[Dd]emo\b/)
})
