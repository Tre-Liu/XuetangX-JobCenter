import { readFile, readdir, stat } from 'node:fs/promises'
import path from 'node:path'
import vm from 'node:vm'
import test from 'node:test'
import assert from 'node:assert/strict'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const dist = path.join(root, 'dist')

const FORBIDDEN_LEAK_RE = /智能建造|\bBIM\b|建筑信息模型|装配式|智慧工地|施工|土木|广联达|鲁班|品茗|建筑机器人|清华大学|school-logo\.png|school-crest\.jpg|摆律天衡|单摆|光门|迈克尔逊|光影干涉|物理与精密测量|光学精密测量|基础数理化精密测量|计算机技术|计算机学院|数据科学与大数据|Tre_Liu/
const FORBIDDEN_DEMO_RE = /演示|模拟数据|示例数据|测试数据|无演示样本|\b[Dd]emo\b/

async function listFiles(dir) {
  const out = []
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) out.push(...await listFiles(full))
    else out.push(full)
  }
  return out
}

function loadBiomanufContext() {
  const ctx = vm.createContext({
    URL,
    URLSearchParams,
    structuredClone,
    console,
    Math,
    Date,
    JSON,
    Array,
    Object,
    Set,
    Map,
    RegExp,
    Number,
    String,
    Boolean,
    Error,
    isNaN,
    parseFloat,
    parseInt,
    location: { href: 'https://futuremajor.rainclassroom.com/', protocol: 'https:' },
  })
  ctx.window = ctx
  ctx.globalThis = ctx
  return ctx
}

test('all core biomanufacturing datasets are preserved with zero loss and zero construction leaks', async () => {
  const ctx = loadBiomanufContext()
  const scripts = [
    'src/knowledge-domain/bio-curriculum.js',
    'src/knowledge-domain/context.js',
    'src/knowledge-domain/model.js',
    'src/knowledge-domain/atlas.js',
    'src/ability-dimension/model.js',
    'src/quality-goal/model.js',
    'src/quality-goal/practices.js',
    'src/professional-problem/model.js',
    'src/results-home/future-center-data.js',
    'src/results-home/industry-data.js',
    'src/results-home/industry-model.js',
    'src/results-home/future-center-decision.js',
  ]
  for (const rel of scripts) {
    const src = await readFile(path.join(root, rel), 'utf8')
    vm.runInContext(src, ctx, { filename: rel })
  }

  const D = ctx.FutureLearningCenterData
  assert.equal(D.school.name, '内蒙古大学')
  assert.equal(D.school.college, '生命科学学院')
  assert.equal(D.school.major, '生物制造专业')
  assert.equal(D.school.totalCredits, 165)
  assert.equal(D.teachers.length, 8)
  assert.equal(D.courses.length, 12)
  assert.equal(D.courseResources.length, 30)
  assert.equal(D.courseGroups.length, 4)
  assert.equal(D.interactiveCourseware.length, 5)
  assert.equal(D.interactiveCourseware.find(c => c.featured)?.id, 'cw-bioreactor')
  assert.equal(D.teachingToolbox.length, 46)
  assert.equal(D.teachingAgents.length, 9)
  assert.equal(D.courseAgents.length, 19)
  assert.equal(D.learningTaskRoles.length, 4)
  assert.equal(D.learningWorkTasks.length, 8)
  assert.equal(D.qualityRequirementItems.length, 8)
  assert.equal(D.panoramaModel.nodes.filter(n => n.layer === 7).length, 2256)

  // Industry center data completely rebuilt for biomanufacturing
  const IM = ctx.ResultsIndustryData
  assert.equal(IM.chains.length, 5)
  assert.equal(IM.industryOverview.nodes.length, 30)
  assert.ok(IM.industryOverview.companies.length >= 90, `expected >= 90 companies, got ${IM.industryOverview.companies.length}`)
  assert.ok(IM.abilityCatalog.length >= 120, `expected >= 120 abilities, got ${IM.abilityCatalog.length}`)
  assert.equal(IM.jobs.length, 24)
  for (const job of IM.jobs) {
    assert.ok(job.tasks.length >= 6, `${job.name} should have >= 6 tasks, got ${job.tasks.length}`)
    assert.ok(job.abilityIndexes.length >= 100, `${job.name} should have >= 100 abilities, got ${job.abilityIndexes.length}`)
  }
  const built = ctx.ResultsIndustryModel.build(IM)
  assert.equal(built.chains.length, 5)
  assert.equal(built.jobs.length, 24)
  for (const chain of built.chains) {
    const view = ctx.ResultsIndustryModel.chainView(built, chain.id)
    assert.ok(view.nodes.length >= 12, `${chain.name} should have >= 12 nodes, got ${view.nodes.length}`)
    assert.ok(view.companies.length >= 30, `${chain.name} should have >= 30 companies, got ${view.companies.length}`)
    for (const node of view.nodes) {
      assert.ok(node.companies.length >= 2, `node ${node.name} in ${chain.name} should have >= 2 companies, got ${node.companies.length}`)
    }
  }
  assert.ok(built.words.length >= 10, 'word cloud terms should match biomanufacturing JD texts')

  // Knowledge, Ability, Problem, Quality graphs default cleanly to biomanufacturing
  const kCtx = ctx.KnowledgeDomainContext.build(new URL('https://futuremajor.rainclassroom.com/'), { selection: 'knowledge-domain' })
  assert.equal(kCtx.major, '生物制造专业')
  assert.equal(kCtx.courses.length, 16)
  const kGraph = ctx.KnowledgeDomainModel.fromCurriculum(kCtx)
  const kPoints = kGraph.courses.reduce((s, c) => s + c.topics.reduce((u, t) => u + t.sections.reduce((x, sec) => x + sec.points.length, 0), 0), 0)
  assert.equal(kPoints, 1730)

  const abCtx = ctx.AbilityDimensionModel.context(new URL('https://futuremajor.rainclassroom.com/'), {})
  assert.equal(abCtx.major, '生物制造专业')
  assert.equal(ctx.AbilityDimensionModel.initialTree(abCtx).length, 8)
  assert.equal(ctx.ProfessionalProblemModel.localCases(abCtx).length, 8)
  assert.equal(ctx.QualityGoalBioRequirements().length, 8)

  // Decision center baseline aligned
  const dc = ctx.FutureLearningCenterDecision.buildDataset(D)
  assert.equal(dc.overview.knowledgePoints, 2256)
  assert.equal(dc.overview.coursewareCount, 5)
  assert.equal(dc.baselineAttainment.requirements.length, 4)
})

test('source files and index.html contain zero unrelated major leaks or forbidden demo wording', async () => {
  const html = await readFile(path.join(root, 'index.html'), 'utf8')
  const titleMatch = html.match(/<title>([^<]*)<\/title>/)
  assert.equal(titleMatch?.[1], '生物制造专业 · 未来学习中心')
  assert.doesNotMatch(html, FORBIDDEN_LEAK_RE)
  assert.doesNotMatch(html, FORBIDDEN_DEMO_RE)

  const srcFiles = (await listFiles(path.join(root, 'src'))).filter(f => /\.(js|css)$/.test(f))
  for (const file of srcFiles) {
    const text = await readFile(file, 'utf8')
    const rel = path.relative(root, file)
    assert.doesNotMatch(text, FORBIDDEN_LEAK_RE, `leak found in ${rel}`)
    if (!rel.endsWith('00-base.css') && !rel.endsWith('50-dialogs.css')) {
      assert.doesNotMatch(text, FORBIDDEN_DEMO_RE, `demo wording found in ${rel}`)
    }
  }
})

test('all referenced assets exist in dist/ and Tsinghua logos are excluded', async () => {
  const distStat = await stat(dist)
  assert.ok(distStat.isDirectory())

  // Ensure Tsinghua logo files are not shipped
  for (const forbidden of ['results-assets/school-logo.png', 'results-assets/school-crest.jpg']) {
    await assert.rejects(() => stat(path.join(dist, forbidden)), `${forbidden} should not exist in dist/`)
  }

  // Ensure every image/pdf referenced by future-center-data.js exists in dist/results-assets/
  const ctx = loadBiomanufContext()
  vm.runInContext(await readFile(path.join(root, 'src/results-home/future-center-data.js'), 'utf8'), ctx)
  const assetRefs = new Set()
  const walk = (v) => {
    if (typeof v === 'string' && /\.(jpg|jpeg|png|svg|webp|pdf|riv|wasm)$/i.test(v)) {
      if (!v.startsWith('内蒙古大学-')) assetRefs.add(v)
    } else if (Array.isArray(v)) v.forEach(walk)
    else if (v && typeof v === 'object') Object.values(v).forEach(walk)
  }
  walk(ctx.FutureLearningCenterData)
  for (const ref of assetRefs) {
    await stat(path.join(dist, 'results-assets', ref))
  }
  assert.ok(assetRefs.size >= 35, `expected >= 35 verified assets, got ${assetRefs.size}`)

  // Ensure all index.html stylesheet and script references exist in dist/
  const html = await readFile(path.join(dist, 'index.html'), 'utf8')
  const links = [...html.matchAll(/(?:href|src)="(\.\/[^"?#]+)(?:\?[^"]*)?"/g)].map(m => m[1].slice(2))
  assert.ok(links.length > 40)
  for (const rel of links) {
    await stat(path.join(dist, rel))
  }
  const f4Html = await readFile(path.join(dist, 'future4/index.html'), 'utf8')
  assert.match(f4Html, /data-layout="future4"/)
  assert.match(f4Html, /data-default-layout="future4"/)
  assert.match(f4Html, /<title>生物制造专业 · 未来学习中心<\/title>/)
})
