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
