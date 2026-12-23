import { readFile } from 'node:fs/promises'
import vm from 'node:vm'
import test from 'node:test'
import assert from 'node:assert/strict'

const read = rel => readFile(new URL(`../${rel}`, import.meta.url), 'utf8')

const editorSrc = await read('src/results-home/editor.js')
const dataSrc = await read('src/results-home/future-center-data.js')
const spatialSrc = await read('src/results-home/future-center-spatial.js')
const spatial3dSrc = await read('src/results-home/future-center-spatial-3d.js')
const luminaSrc = await read('src/results-home/future-center-lumina.js')
const luminaCss = await read('src/results-home/future-center-lumina.css')
const particleSrc = await read('src/results-home/future-center-particle.js')
const centerSrc = await read('src/results-home/future-center.js')
const homeCss = await read('src/results-home/home.css')
const dialogThemeCss = await read('src/results-home/dialog-theme.css')
const indexHtml = await read('index.html')

function loadEditor(saved) {
  const ctx = vm.createContext({
    localStorage: { getItem: () => saved, setItem() {} },
  })
  vm.runInContext(editorSrc, ctx)
  return ctx.ResultsPageEditor
}

test('editor defaults futureModules with sharing hidden and preserves explore modules', () => {
  const api = loadEditor('{}')
  const state = api.read()
  assert.equal(state.modules.length, 2)
  assert.equal(state.futureModules.length, 8)
  const sharing = state.futureModules.find(m => m.id === 'sharing')
  assert.ok(sharing)
  assert.equal(sharing.label, '开放共享中心')
  assert.equal(sharing.visible, false)
  for (const m of state.futureModules) {
    if (m.id !== 'sharing') assert.equal(m.visible, true, `${m.id} should be visible by default`)
  }
})

test('editor persists, deduplicates, and normalizes futureModules safely', () => {
  const saved = {
    layout: 'future2',
    futureModules: [
      { id: 'sharing', visible: true },
      { id: 'sharing', visible: false },
      { id: 'unknown-module', visible: true },
      { id: 'literacy', visible: false },
      null,
    ],
  }
  const state = loadEditor(JSON.stringify(saved)).read()
  assert.equal(state.futureModules.length, 8)
  assert.equal(state.futureModules[0].id, 'sharing')
  assert.equal(state.futureModules[0].visible, true)
  assert.equal(state.futureModules.find(m => m.id === 'literacy').visible, false)
  assert.equal(state.futureModules.find(m => m.id === 'talent').visible, true)
})

test('spatial buildLandmarks keeps all 9 by default and filters cleanly when visibleIds is provided', () => {
  const ctx = vm.createContext({})
  vm.runInContext(dataSrc, ctx)
  vm.runInContext(spatialSrc, ctx)
  const all = ctx.FutureLearningCenterSpatial.buildLandmarks(ctx.FutureLearningCenterData)
  assert.equal(all.length, 9)

  const visibleIds = new Set(['hub', 'talent', 'problem', 'resource', 'learning', 'literacy', 'industry', 'decision'])
  const filtered = ctx.FutureLearningCenterSpatial.buildLandmarks(ctx.FutureLearningCenterData, { visibleIds })
  assert.equal(filtered.length, 8)
  assert.ok(!filtered.some(lm => lm.id === 'sharing'))
  for (const lm of filtered) {
    assert.ok(!lm.connections.includes('sharing'), `${lm.id} should not connect to hidden sharing`)
  }
  const hub = filtered.find(lm => lm.id === 'hub')
  assert.match(hub.summary, /七大核心中心/)
})

test('3D spatial terrain, bridges, and tree avoidance respect visibleCoords', () => {
  assert.match(spatial3dSrc, /function createGroundTexture\(T, visibleCoords = LANDMARK_COORDS\)/)
  assert.match(spatial3dSrc, /function buildIslandAndTrees\(T, scene, mats, visibleCoords = LANDMARK_COORDS\)/)
  assert.match(spatial3dSrc, /buildIslandAndTrees\(T, this\.scene, this\.mats, this\.activeCoords\)/)
  assert.match(spatial3dSrc, /buildVolumetricArcs\(T, this\.scene, this\.edges, this\.landmarkById, this\.activeCoords\)/)
  assert.match(spatial3dSrc, /function buildVolumetricArcs\(T, scene, edges, landmarkById, activeCoords = LANDMARK_COORDS\)/)
  assert.doesNotMatch(spatial3dSrc, /for \(const \[id, coord\] of Object\.entries\(LANDMARK_COORDS\)\)/)
  // Outer straight radial canals removed; central circular moat kept
  assert.match(spatial3dSrc, /const moat = new T\.Mesh\(new T\.RingGeometry\(5\.85, 8\.65, 72\), waterMat\)/)
  assert.doesNotMatch(spatial3dSrc, /computeCanalAngles|PlaneGeometry\(17\.0, 1\.75\)/)
})

test('computeLandmarkCoords redistributes outer centers evenly around the ring with adaptive spacing', () => {
  const ctx = vm.createContext({})
  vm.runInContext(spatial3dSrc, ctx)
  const { LANDMARK_COORDS, computeLandmarkCoords } = ctx.FutureLearningCenterSpatial3D

  // All 8 outer centers preserve original coordinates verbatim
  const all8 = ['hub', 'problem', 'resource', 'industry', 'decision', 'sharing', 'literacy', 'learning', 'talent']
    .map(id => ({ id, isHub: id === 'hub' }))
  const c8 = computeLandmarkCoords(all8)
  for (const id of Object.keys(LANDMARK_COORDS)) {
    assert.equal(c8[id].x, LANDMARK_COORDS[id].x)
    assert.equal(c8[id].z, LANDMARK_COORDS[id].z)
  }

  // 7 outer centers (sharing hidden) form an even heptagon at radius 16.5
  const seven = all8.filter(lm => lm.id !== 'sharing')
  const c7 = computeLandmarkCoords(seven)
  assert.equal(Object.keys(c7).length, 8)
  assert.equal(c7.sharing, undefined)
  const angles7 = ['problem', 'resource', 'industry', 'decision', 'literacy', 'learning', 'talent'].map(id => {
    const r = Math.hypot(c7[id].x, c7[id].z)
    assert.ok(Math.abs(r - 16.5) < 0.05, `${id} radius ${r} should be ~16.5`)
    return Math.atan2(c7[id].z, c7[id].x)
  })
  const expectedStep = (Math.PI * 2) / 7
  for (let i = 0; i < 7; i++) {
    const a = angles7[i]
    const b = angles7[(i + 1) % 7]
    const gap = ((b - a) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2)
    assert.ok(Math.abs(gap - expectedStep) < 0.01, `gap ${i} (${gap.toFixed(4)}) should be ~${expectedStep.toFixed(4)} rad`)
  }

  // Verify smaller counts (N=6, 4, 2, 1) produce exact symmetric angular spacing
  for (const [ids, expectedRadius] of [
    [['hub', 'problem', 'resource', 'industry', 'decision', 'literacy', 'learning'], 16.0],
    [['hub', 'problem', 'resource', 'industry', 'decision'], 15.0],
    [['hub', 'problem', 'industry'], 14.2],
    [['hub', 'problem'], 14.2],
  ]) {
    const list = ids.map(id => ({ id, isHub: id === 'hub' }))
    const coords = computeLandmarkCoords(list)
    const outerIds = ids.filter(id => id !== 'hub')
    const angs = outerIds
      .map(id => {
        const r = Math.hypot(coords[id].x, coords[id].z)
        assert.ok(Math.abs(r - expectedRadius) < 0.05, `N=${outerIds.length} ${id} radius ${r} should be ~${expectedRadius}`)
        return Math.atan2(coords[id].z, coords[id].x)
      })
      .sort((a, b) => a - b)
    if (angs.length >= 2) {
      const step = (Math.PI * 2) / angs.length
      for (let i = 0; i < angs.length; i++) {
        const next = i + 1 < angs.length ? angs[i + 1] : angs[0] + Math.PI * 2
        assert.ok(Math.abs(next - angs[i] - step) < 0.01)
      }
    }
  }
})

test('2D buildLandmarks closes ring connections and lumina redistributes dynamically when modules are hidden', () => {
  const ctx = vm.createContext({})
  vm.runInContext(dataSrc, ctx)
  vm.runInContext(spatialSrc, ctx)
  const visibleIds = new Set(['hub', 'problem', 'resource', 'industry', 'decision', 'literacy', 'learning', 'talent'])
  const filtered = ctx.FutureLearningCenterSpatial.buildLandmarks(ctx.FutureLearningCenterData, { visibleIds })
  const decision = filtered.find(lm => lm.id === 'decision')
  const literacy = filtered.find(lm => lm.id === 'literacy')
  assert.ok(decision.connections.includes('literacy'), 'decision should connect to literacy when sharing is hidden')
  assert.ok(literacy.connections.includes('decision'), 'literacy should connect to decision when sharing is hidden')
  assert.notEqual(decision.y, 71.5, '2D coordinates should redistribute when outer count < 8')
  assert.match(luminaSrc, /if \(outerCount >= 1 && outerCount < 8\)/)
})

test('lumina filters cross-links and derives story length dynamically without hardcoded 8 or 13', () => {
  assert.match(luminaSrc, /\.filter\(\(\[a, b\]\) => byId\[a\] && byId\[b\]\)/)
  assert.match(luminaSrc, /const UN = CENTRES\.length \+ 4/)
  assert.match(luminaSrc, /--flc3-story-units:\$\{UN \+ 1\}/)
  assert.match(luminaCss, /height:\s*calc\(var\(--flc3-story-units,\s*14\) \* 100%\)/)
  assert.doesNotMatch(luminaSrc, /clamp\(Math\.round\(u - 2\), 0, 8\)/)
  assert.doesNotMatch(luminaSrc, /九大中心|九个中心/)
  assert.doesNotMatch(particleSrc, /九大中心|九个中心/)
})

test('all 4 future layouts expose 页面模块 edit button and comply with formal copy & scroll rules', () => {
  assert.match(editorSrc, /control\('modules',\s*'页面模块'\)/)
  assert.doesNotMatch(editorSrc, /演示|模拟数据|示例数据|测试数据|无演示样本|\b[Dd]emo\b/, 'editor.js must use formal business copy')
  for (const [name, src] of [
    ['future-center.js', centerSrc],
    ['future-center-spatial.js', spatialSrc],
    ['future-center-lumina.js', luminaSrc],
    ['future-center-particle.js', particleSrc],
  ]) {
    assert.match(src, /data-results-edit="modules"/, `${name} should wire data-results-edit="modules"`)
    assert.doesNotMatch(src, /演示|模拟数据|示例数据|测试数据|无演示样本|\b[Dd]emo\b/, `${name} must use formal business copy`)
  }
  assert.match(homeCss, /\.results-settings-body\s*\{[^}]*overscroll-behavior:\s*contain/)
  assert.match(homeCss, /\.results-visibility-toggle/)
  assert.match(dialogThemeCss, /\.results-visibility-toggle/)
  assert.match(indexHtml, /editor\.js\?v=3/)
  // Ensure isFutureModules and getList are declared before renderList() is called (avoid TDZ ReferenceError)
  const declIdx = editorSrc.indexOf('const isFutureModules=')
  const callIdx = editorSrc.indexOf('else renderList()')
  assert.ok(declIdx > 0 && callIdx > declIdx, 'isFutureModules must be declared before renderList() is invoked')
})
