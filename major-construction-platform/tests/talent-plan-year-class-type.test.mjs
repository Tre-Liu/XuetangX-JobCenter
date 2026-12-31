import test from 'node:test'
import assert from 'node:assert/strict'

await import('../src/talent-plan/data.js')
await import('../src/talent-plan/standards.js')
await import('../src/talent-plan/model.js')
await import('../src/talent-plan/richtext.js')
await import('../src/talent-plan/views.js')
await import('../src/talent-plan/plan-levels.js')

const M = globalThis.TalentPlanModel
const V = globalThis.TalentPlanViews
const L = globalThis.TalentPlanLevels

let Workbench
const oldHTMLElement = globalThis.HTMLElement
const oldElements = globalThis.customElements
globalThis.HTMLElement = class {}
globalThis.customElements = { get: () => false, define: (_name, cls) => { Workbench = cls } }
await import('../src/talent-plan/element.js')
globalThis.HTMLElement = oldHTMLElement
globalThis.customElements = oldElements

const makeEl = (initialState) => {
  let raw = JSON.stringify(initialState)
  const el = new Workbench()
  el.state = M.copy(initialState)
  el.storage = {
    getItem: () => raw,
    setItem: (_k, v) => { raw = v }
  }
  el.lastSavedStamp = initialState.draft?.updatedAt
  el.screen = 'home'
  el.yearFilter = ''
  el.collapsedYears = {}
  el.contains = () => true
  el.render = () => {}
  el.renderNotice = () => {}
  el.scrollTop = 0
  return { el, reload: () => M.load(el.storage), getRaw: () => raw }
}

const click = (el, action, extra = {}) => el.click({
  target: {
    closest: () => ({ dataset: { tp: action, ...extra }, disabled: false, matches: () => false })
  },
  stopPropagation() {}
})

const changeClassType = (el, planId, value) => el.change({
  target: {
    dataset: { planClassType: planId },
    value,
    matches: () => false
  }
})

test('plans group by year descending with canonical ordering inside each year and other bucket last', () => {
  const active2026 = { ...M.createDraft('existing'), year: '2026', name: '智能建造工程2026级方案A', classType: '现代学徒制班' }
  const draft2026 = { ...M.createDraft('existing'), year: '2026', name: '智能建造工程2026级草稿B', classType: '订单班' }
  const draft2025 = { ...M.createDraft('existing'), year: '2025', name: '智能建造工程2025级草稿', classType: '普通班' }
  const result2024 = { ...M.snapshot({ ...M.createDraft('existing'), year: '2024', name: '智能建造工程2024级归档', classType: '中外合作班' }) }
  const draftOther = { ...M.createDraft('existing'), year: '', name: '通用培养方案草案', classType: '普通班' }

  const state = M.sanitize({
    version: 1,
    draft: active2026,
    drafts: [draft2025, draft2026, draftOther],
    results: [result2024]
  })
  const html = V.home({ state, yearFilter: '', collapsedYears: {} })

  const groupKeys = [...html.matchAll(/data-year-group="([^"]+)"/g)].map(m => m[1])
  assert.deepEqual(groupKeys, ['2026', '2025', '2024', 'other'])

  assert.match(html, />2026年<\/strong>/)
  assert.match(html, />2025年<\/strong>/)
  assert.match(html, />2024年<\/strong>/)
  assert.match(html, />其他年份<\/strong>/)

  // Inside 2026 group: active -> existing -> saved draft
  const g2026Start = html.indexOf('data-year-group="2026"')
  const g2025Start = html.indexOf('data-year-group="2025"')
  const g2026Html = html.slice(g2026Start, g2025Start)
  const activeIdx = g2026Html.indexOf('tp-plan-card is-active-draft')
  const existingIdx = g2026Html.indexOf('tp-plan-card existing')
  const draftIdx = g2026Html.indexOf('草稿 · ')
  assert.ok(activeIdx > -1 && existingIdx > activeIdx && draftIdx > existingIdx)

  // Every card has a 培养班型 select control (active + existing + 3 drafts + 1 archived = 6)
  assert.equal((html.match(/data-plan-class-type="/g) || []).length, 6)
  assert.doesNotMatch(html, /演示|Demo|demo|模拟数据|示例数据|测试数据/)
})

test('year filter and collapse toggle work safely and fallback when filtered year disappears', async () => {
  const draft2025 = { ...M.createDraft('existing'), year: '2025', name: '2025级修订稿' }
  const state = M.sanitize({ version: 1, draft: null, drafts: [draft2025], results: [] })
  const { el } = makeEl(state)

  await click(el, 'filter-year', { year: '2025' })
  assert.equal(el.yearFilter, '2025')
  const filteredHtml = V.home(el)
  assert.deepEqual([...filteredHtml.matchAll(/data-year-group="([^"]+)"/g)].map(m => m[1]), ['2025'])

  // Even if 2025 is collapsed in collapsedYears, single filtered year renders expanded
  el.collapsedYears = { '2025': true }
  const expandedFiltered = V.home(el)
  assert.match(expandedFiltered, /2025级修订稿/)

  // Clear filter and collapse 2025
  await click(el, 'filter-year', { year: '' })
  const collapsedHtml = V.home(el)
  assert.doesNotMatch(collapsedHtml, /2025级修订稿/)
  assert.match(collapsedHtml, /is-collapsed/)
  assert.match(collapsedHtml, /aria-expanded="false"/)

  await click(el, 'toggle-year-group', { year: '2025' })
  assert.equal(el.collapsedYears['2025'], false)

  // Stale year filter falls back to all years
  el.yearFilter = '2022'
  const fallbackHtml = V.home(el)
  assert.deepEqual([...fallbackHtml.matchAll(/data-year-group="([^"]+)"/g)].map(m => m[1]), ['2026', '2025'])
})

test('class type dropdown includes dynamic TalentPlanLevels options and updates all four card kinds even with null draft', () => {
  const v2026 = L.getState().versions.find(v => v.id === 'v2026')
  const addedCustom = { id: 'v2026-custom-test', name: '智能建造实验班', type: '卓越工程师班', quota: 30, tuition: '', partner: '', added: [], removed: [], overrides: {}, syncedContent: null }
  v2026.levels.push(addedCustom)
  try {
    const opts = M.classTypeOptions('2026', '')
    assert.ok(opts.includes('普通班'))
    assert.ok(opts.includes('现代学徒制班'))
    assert.ok(opts.includes('智能建造实验班'))

    const saved = { ...M.createDraft('existing'), year: '2026', name: '已保存草稿' }
    const result = M.snapshot({ ...M.createDraft('existing'), year: '2026', name: '已归档方案' })
    const state = M.sanitize({ version: 1, draft: null, drafts: [saved], results: [result] })
    const { el, reload } = makeEl(state)

    // Works when state.draft === null
    changeClassType(el, 'existing', '智能建造实验班')
    changeClassType(el, saved.id, '订单班')
    changeClassType(el, result.id, '现代学徒制班')

    const reloaded = reload()
    assert.equal(reloaded.existingClassType, '智能建造实验班')
    assert.equal(reloaded.drafts.find(x => x.id === saved.id)?.classType, '订单班')
    assert.equal(reloaded.results.find(x => x.id === result.id)?.classType, '现代学徒制班')

    // Activity logs recorded for 修改培养班型
    const existingLog = M.activityList(reloaded, 'existing', {}).find(a => a.action === '修改培养班型')
    assert.ok(existingLog)
    assert.equal(existingLog.before.classType, '普通班')
    assert.equal(existingLog.after.classType, '智能建造实验班')

    // Merging stale window preserves existingClassType
    const stale = M.sanitize({ version: 1, draft: null, drafts: [saved], results: [result] })
    const merged = M.mergeState(stale, reloaded)
    assert.equal(merged.existingClassType, '智能建造实验班')

    // Active draft class type update & rollback on storage failure
    const active = { ...M.createDraft('existing'), year: '2026', name: '进行中方案', classType: '普通班' }
    const { el: el2, reload: reload2 } = makeEl(M.sanitize({ version: 1, draft: active, results: [] }))
    changeClassType(el2, active.id, '中外合作班')
    assert.equal(reload2().draft.classType, '中外合作班')

    el2.storage.setItem = () => { throw new Error('quota exceeded') }
    changeClassType(el2, active.id, '专升本班')
    assert.equal(el2.draft.classType, '中外合作班')
    assert.match(el2.error, /培养班型未保存/)
  } finally {
    v2026.levels = v2026.levels.filter(l => l.id !== 'v2026-custom-test')
  }
})

test('publish modal pre-selects version and level matching the draft year and classType', async () => {
  const active = M.createPresetDraft('existing')
  active.year = '2026'
  active.classType = '现代学徒制班'
  M.regenerate(active)
  active.generated = true
  active.step = 4
  const { el } = makeEl(M.sanitize({ version: 1, draft: active, results: [] }))
  el.screen = 'flow'

  await click(el, 'open-publish-modal')
  assert.equal(el.publishModal.versionName, '2026版本')
  assert.equal(el.publishModal.levelId, 'v2026-apprentice')

  const modalHtml = V.publishModal(el)
  assert.match(modalHtml, /value="v2026-apprentice" selected/)

  // Step 1 identity bar and infoDrawer show classType
  const setupHtml = V.setup(el)
  assert.match(setupHtml, /现代学徒制班/)
  el.infoDrawer = true
  const drawerHtml = V.infoDrawer(el)
  assert.match(drawerHtml, /data-field="classType"/)
  assert.match(drawerHtml, /value="现代学徒制班" selected/)
})

test('clicking start-round from existing plan card carries over existingClassType', async () => {
  const state = M.sanitize({ version: 1, draft: null, existingClassType: '现代学徒制班', results: [] })
  const { el } = makeEl(state)
  await click(el, 'start-round', { from: 'existing' })
  assert.equal(el.draft.classType, '现代学徒制班')
})
