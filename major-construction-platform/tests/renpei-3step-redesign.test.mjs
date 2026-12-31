import test from 'node:test'
import assert from 'node:assert/strict'
await import('../src/talent-compare/research-data.js')
await import('../src/talent-plan/data.js')
await import('../src/talent-plan/standards.js')
await import('../src/talent-plan/model.js')
await import('../src/talent-plan/richtext.js')
await import('../src/talent-plan/views.js')
await import('../src/talent-plan/plan-levels.js')

const M = globalThis.TalentPlanModel
const V = globalThis.TalentPlanViews
const L = globalThis.TalentPlanLevels

test('Step 1 preset draft preloads existing plan, standards, top 3 jobs and benchmarks ready to run', () => {
  const d = M.createPresetDraft('existing')
  assert.equal(d.sourceMode, 'existing')
  assert.equal(M.isBlankMode(d), false)
  assert.ok(d.source?.text)
  assert.ok(d.standardIds.length >= 2)
  assert.equal(d.jobIds.length, 3)
  assert.ok(d.benchmarkIds.length >= 1)
  assert.equal(M.validateStep(d, 1), '')
  assert.equal(M.validateStep(d, 2), '')

  const audit = M.parseAudit(d)
  assert.equal(audit.recognizedCount, 12)
  assert.equal(audit.totalChapters, 12)
  assert.equal(audit.matchedCourses.length, 74)

  const homeHtml = V.home({ state: { version: 1, draft: d, results: [] }, queries: {} })
  assert.match(homeHtml, /开始修订/)
  assert.doesNotMatch(homeHtml, /从空白新建/)

  const html = V.setup({ state: { version: 1, draft: d, results: [] }, queries: {} })
  assert.match(html, /tp-identity-bar/)
  assert.match(html, /tp-source-cards/)
  assert.match(html, /校对解析结果/)

  const evidenceHtml = V.evidence({ state: { version: 1, draft: d, results: [] }, queries: {} })
  assert.match(evidenceHtml, /标准文件/)
  assert.match(evidenceHtml, /产业数据/)
  assert.match(evidenceHtml, /其他人培/)

  // Legacy 3-step drafts migrate cleanly into 4-step workflow
  const legacyStep2 = M.sanitize({ version: 1, draft: { ...d, workflowSteps: undefined, step: 2, maxStep: 2 }, results: [] })
  assert.equal(legacyStep2.draft.step, 3)
  assert.equal(legacyStep2.draft.maxStep, 3)
  assert.equal(legacyStep2.draft.workflowSteps, 4)

  const legacyDone = M.sanitize({ version: 1, draft: { ...d, workflowSteps: undefined, step: 3, maxStep: 3, generated: true, chapters: { goals: '目标' } }, results: [] })
  assert.equal(legacyDone.draft.step, 4)
  assert.equal(legacyDone.draft.maxStep, 4)
})

test('Step 2 dynamic coverage eliminates 0-relation bug and reacts to toggles and matrix edits', () => {
  const d = M.createPresetDraft('existing')
  const cov1 = M.computeCoverage(d)
  assert.ok(cov1.total > 0)
  assert.ok(cov1.confirmedRelations > 0, 'must never show 0 confirmed relations')
  assert.ok(cov1.projectedPct > cov1.baselinePct)

  // Toggling off an added course recalculates coverage
  const sugs = M.buildCourseSuggestions(d)
  const addCourse = sugs.find(c => c.group === 'add')
  d.blueprintState.courseAccepted[addCourse.id] = false
  M.syncBlueprintRelations(d)
  const cov2 = M.computeCoverage(d)
  assert.ok(cov2.projectedCovered <= cov1.projectedCovered)

  // Editing matrix cell directly updates coverage
  const targetCourse = cov2.matrixCourses[0]
  const targetAbility = cov2.coreAbilities[0]
  d.matrixCells[`${targetCourse.id}::${targetAbility.id}`] = 'H'
  M.syncBlueprintRelations(d)
  assert.equal(M.getCellStrength(d, targetCourse, targetAbility.id), 'H')
})

test('Boundary guardrail 1: blank mode hides trim suggestions, degrades Step 2 copy, and hides compare tab in Step 3', () => {
  const d = M.createPresetDraft('blank')
  assert.equal(M.isBlankMode(d), true)
  const cov = M.computeCoverage(d)
  assert.equal(cov.baselinePct, 0)
  assert.equal(M.buildCourseSuggestions(d).filter(c => c.group === 'trim').length, 0)

  const diag = M.diagnosisSummary(d)
  assert.equal(diag.standard.title, '标准合规基准')
  assert.equal(diag.industry.title, '产业核心能力清单')
  assert.equal(diag.benchmark.title, '标杆结构借鉴')

  const step2Html = V.step2({ state: { version: 1, draft: d, results: [] }, step2Panels: { courses: true } })
  assert.doesNotMatch(step2Html, /建议精简|保留原方案教务课/)

  M.regenerate(d)
  d.generated = true
  d.step = 4
  const step3Html = V.editor({ state: { version: 1, draft: d, results: [] }, chapter: 'goals', panel: 'assistant', editorView: 'diff' })
  assert.doesNotMatch(step3Html, />原稿对照</)
})

test('Boundary guardrail 2: regeneration with preserveLocked keeps locked chapters untouched', () => {
  const d = M.createPresetDraft('existing')
  M.regenerate(d)
  d.generated = true
  d.chapters.goals = '人工精修后的专属培养目标正文'
  d.editedChapterIds = ['goals']
  d.lockedChapterIds = ['goals']

  d.region = '广东省'
  M.regenerate(d, { preserveLocked: true })
  assert.equal(d.chapters.goals, '人工精修后的专属培养目标正文')
})

test('Publish payload syncs cleanly into TalentPlanLevels with 培养班型 naming', () => {
  const d = M.createPresetDraft('existing')
  M.regenerate(d)
  d.generated = true
  const payload = M.buildPublishPayload(d, { versionName: '2026版本', levelName: '现代学徒制班' })
  assert.ok(payload.goals.length >= 4)
  assert.ok(payload.requirements.length >= 3)
  assert.ok(payload.courseSupportMatrix.length > 0)
  assert.ok(payload.coverageSummary.confirmedRelations > 0)

  const synced = L.syncPublishedPlan(payload)
  assert.equal(synced.level.name, '现代学徒制班')
  assert.ok(L.getSyncedContent(synced.level.id)?.courseSupportMatrix.length > 0)
  const sidebar = L.sidebarHtml()
  assert.match(sidebar, /培养班型/)
  assert.doesNotMatch(sidebar, /培养层次/)
})

test('P1-1: unchecking all standards clears ghost standardId, blocks 0 evidence, and degrades 0-job copy without 0/0', () => {
  const d = M.createPresetDraft('existing')
  d.standardIds = []
  d.standardId = ''
  d.jobIds = []
  d.benchmarkIds = []
  assert.equal(M.selectedStandards(d).length, 0)
  assert.equal(M.evidenceSummary(d).totalEvidence, 0)
  assert.match(M.validateStep(d, 2), /至少选择一项参考依据/)
  assert.match(M.validateStep(d, 3), /至少保留一项参考依据/)

  // Keep 1 standard, 0 jobs -> allowed, and degrades copy cleanly without 0/0 or 已确认 0 条
  d.standardIds = ['eng-goals']
  d.standardId = 'eng-goals'
  assert.equal(M.validateStep(d, 2), '')
  const step2Html = V.step2({ state: { version: 1, draft: d, results: [] }, step2Panels: { courses: true } })
  assert.doesNotMatch(step2Html, /0\/0|已确认 0 条/)
  assert.match(step2Html, /未挂载产业岗位/)
  const generated = M.generate(d)
  assert.doesNotMatch(generated.schedule, /0\/0|已确认 0 条/)
  assert.match(generated.schedule, /未挂载产业岗位/)
})

test('P1-4: benchmark selection enforces max 3 cap and renders limit tip', () => {
  const d = M.createPresetDraft('existing')
  const catalog = M.benchmarkCatalog(d)
  d.benchmarkIds = catalog.slice(0, 3).map(b => b.id)
  const sanitized = M.sanitize({ version: 1, draft: { ...d, benchmarkIds: catalog.slice(0, 5).map(b => b.id) }, results: [] })
  assert.equal(sanitized.draft.benchmarkIds.length, 3)
  const html = V.evidence({ state: { version: 1, draft: d, results: [] }, queries: {} })
  assert.match(html, /已选 3\/3 份/)
  assert.match(html, /已达 3 份上限/)
})

let Workbench
globalThis.HTMLElement = class {}
globalThis.customElements = { get: () => false, define: (_name, cls) => { Workbench = cls } }
await import('../src/talent-plan/element.js')

test('P1-5: switching education level matches near-name major or clears without falling back to 哲学', () => {
  const el = new Workbench()
  el.state = { draft: M.createPresetDraft('existing'), results: [] }
  el.save = () => true
  el.render = () => {}
  el.log = () => {}
  // 智能建造工程 (职业本科) -> 普通本科 should match 智能建造 (081008T), NOT 哲学
  el.change({ target: { dataset: { field: 'level' }, value: '普通本科', matches: () => false } })
  assert.equal(el.draft.major, '智能建造')
  assert.equal(el.draft.code, '081008T')
  assert.notEqual(el.draft.major, '哲学')
})

test('P2-3 & P2-4: handoff deduplicates by handoffId and dynamically injects unmatched hot jobs', () => {
  const el = new Workbench()
  el.state = { draft: M.createPresetDraft('existing'), results: [] }
  el.save = () => true
  el.render = () => {}
  const logs = []
  el.log = (title, detail) => logs.push({ title, detail })
  const payload = {
    type: 'industry-jobs',
    handoffId: 'hf-test-dedup-1',
    jobs: [{ name: '量子算力架构师', industryChain: '算力产业链', industrySegment: '核心研发', abilities: [{ id: 'q1', name: '量子算法建模', type: '技能' }] }]
  }
  el.applyHandoff(payload)
  el.applyHandoff(payload) // duplicate call with same handoffId
  assert.equal(logs.length, 1, 'Duplicate handoffId must only log once')
  assert.ok(el.draft.customJobs.some(j => j.name === '量子算力架构师'), 'Unmatched hot job must be dynamically injected')
  assert.ok(M.selectedJobs(el.draft).some(j => j.name === '量子算力架构师'))
})

test('P1-3 & P2-6: syncing one 培养班型 does not leak to other 培养班型 and expands synced category', () => {
  // Ensure clean baseline for both levels in singleton TalentPlanLevels
  for (const l of L.getState().versions[0].levels) l.syncedContent = null
  const d = M.createPresetDraft('existing')
  M.regenerate(d)
  d.generated = true
  const payload = M.buildPublishPayload(d, { versionName: '2026版本', levelId: 'v2026-general', levelName: '普通班' })
  L.syncPublishedPlan(payload)
  assert.ok(L.getSyncedContent('v2026-general')?.goals.length >= 4)
  assert.equal(L.getSyncedContent('v2026-apprentice'), null, 'Unsynced 培养班型 must stay isolated')
  assert.equal(L.getState().expanded['pro-core'], true, 'Synced course category must be expanded')
})

test('Step 4 chapter navigation renders all chapters in sequential definition order without split groups', () => {
  const d = M.createPresetDraft('existing')
  M.regenerate(d)
  d.generated = true
  d.step = 4
  const defs = M.chapterDefs(d)
  const html = V.editor({ state: { version: 1, draft: d, results: [] }, chapter: defs[0].id, panel: 'assistant', editorView: 'diff' })
  const navMatch = html.match(/<nav class="tp-chapter-nav"[\s\S]*?<\/nav>/)
  assert.ok(navMatch, 'chapter nav must exist')
  const navHtml = navMatch[0]

  assert.doesNotMatch(navHtml, /重点修订章节/)
  assert.doesNotMatch(navHtml, /常规沿用章节\s*\(/)
  assert.doesNotMatch(navHtml, /toggle-kept-chapters/)

  const renderedIds = [...navHtml.matchAll(/data-chapter="([^"]+)"/g)].map(m => m[1])
  assert.deepEqual(renderedIds, defs.map(c => c.id))

  const renderedNums = [...navHtml.matchAll(/class="tp-chap-num">(\d+)</g)].map(m => m[1])
  assert.deepEqual(renderedNums, defs.map((_, i) => String(i + 1).padStart(2, '0')))

  assert.match(navHtml, /class="tp-chap-tag(?:\s|")/)
})
