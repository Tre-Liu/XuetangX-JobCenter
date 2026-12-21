import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, resolve } from 'node:path'

const __dirname = dirname(fileURLToPath(import.meta.url))
const rootDir = resolve(__dirname, '..')

import '../src/talent-plan/data.js'
import '../src/knowledge-domain/outlines.js'
import '../src/knowledge-domain/curriculum.js'
import '../src/knowledge-domain/bio-curriculum.js'
import '../src/knowledge-domain/context.js'
import '../src/knowledge-domain/model.js'
import '../src/knowledge-domain/atlas.js'
import '../src/ability-dimension/model.js'
import '../src/quality-goal/model.js'
import '../src/quality-goal/practices.js'
import '../src/professional-problem/model.js'
import '../src/professional-problem/fishbone.js'
import '../src/professional-problem/wings.js'
import '../src/results-home/future-center-data.js'
import '../src/results-home/future-center-decision.js'
import XLSX from 'xlsx'

const FORBIDDEN_DEMO_RE = /演示|模拟数据|示例数据|测试数据|无演示样本|\b[Dd]emo\b/

test('生物制造专业星球图谱基于人才培养方案构建 5 大知识领域、16 门核心与方向课程、1730 个知识点与 99 条跨课程关联', () => {
  const ctx = globalThis.KnowledgeDomainContext.build(new URL('https://school.example/platform/index.html'), {
    selection: 'knowledge-domain',
    schoolName: '内蒙古大学',
    majorName: '生物制造专业',
  })
  assert.equal(ctx.major, '生物制造专业')
  assert.equal(ctx.ownCatalogue, true)
  assert.equal(ctx.courses.length, 16)
  assert.equal(ctx.plan?.name, '生物制造专业人才培养方案')

  const fullCatalogue = globalThis.KnowledgeDomainContext.build(
    new URL('https://school.example/platform/index.html?schoolName=内蒙古大学&majorName=生物制造专业'),
    { selection: 'all' },
  )
  assert.equal(fullCatalogue.major, '生物制造专业')
  assert.equal(fullCatalogue.courses.length, 86)
  assert.equal(fullCatalogue.suggestedGoals, undefined)

  // Default workspace without biomanufacturing parameter remains 智能建造工程专业
  const defaultCtx = globalThis.KnowledgeDomainContext.build(new URL('https://school.example/platform/index.html'), {
    selection: 'knowledge-domain',
  })
  assert.equal(defaultCtx.major, '智能建造工程专业')
  assert.equal(defaultCtx.courses.length, 10)

  const graph = globalThis.KnowledgeDomainModel.fromCurriculum(ctx)
  assert.equal(graph.major, '生物制造专业')
  assert.equal(graph.courses.length, 16)
  assert.equal(graph.relations.length, 99)

  // Every course is connected by cross-course relations and has 4-tier unique points
  const connectedCourseIndices = new Set()
  for (const edge of graph.relations) {
    assert.notEqual(edge.from[0], edge.to[0])
    connectedCourseIndices.add(edge.from[0])
    connectedCourseIndices.add(edge.to[0])
  }
  assert.equal(connectedCourseIndices.size, 16)

  const totalPoints = graph.courses.reduce(
    (sum, c) => sum + c.topics.reduce((u, unit) => u + unit.sections.reduce((s, sec) => s + sec.points.length, 0), 0),
    0,
  )
  assert.equal(totalPoints, 1730)

  // Panorama Layer 7 encompasses all 16 core-course KPs (1730) plus expanded 60-course curriculum KPs, synchronized with Decision Center overview
  const panoramaPoints = globalThis.FutureLearningCenterData.panoramaModel.nodes.filter(n => n.layer === 7).length
  const decisionOverview = globalThis.FutureLearningCenterDecision.buildDataset(globalThis.FutureLearningCenterData).overview
  assert.ok(panoramaPoints >= totalPoints, `Expected panorama KPs (${panoramaPoints}) >= core planet KPs (${totalPoints})`)
  assert.equal(decisionOverview.knowledgePoints, panoramaPoints)

  // Atlas domains, goals, satellites, Saturn ring targets & spherical coastline geometry
  const A = globalThis.KnowledgeDomainAtlas
  const atlas = A.build(graph.major, graph.courses, ctx.plan, ctx.suggestedGoals)
  assert.equal(atlas.major, '生物制造专业')
  assert.deepEqual(
    atlas.domains.map(d => d.name),
    [
      '生命科学分子与细胞基础',
      '基因编辑与合成生物创制',
      '发酵工程与绿色规模生产',
      '数智生物过程与跨界协同',
      '生物分离纯化与质量合规',
    ],
  )
  for (const d of atlas.domains) {
    assert.ok(d.description && d.description.length > 20, d.name)
    assert.ok(d.courses.length >= 2, d.name)
    assert.ok(d.goals.length >= 5, d.name)
  }

  const planGoals = atlas.goals.filter(g => !g.suggested)
  const suggestedGoals = atlas.goals.filter(g => g.suggested)
  assert.equal(planGoals.length, 16)
  assert.equal(suggestedGoals.length, 15)
  for (const g of atlas.goals) {
    assert.ok(!g.title.endsWith('…'), `expected concise title for ${g.code}: ${g.title}`)
    assert.ok(g.domains.length >= 1, `expected domain linkage for ${g.code} ${g.title}`)
  }

  assert.equal(A.ringTargets(atlas).length, 16)
  assert.equal(A.satellites(atlas, 120, 1.5, 0.54).length, 31)
  assert.ok(atlas.memberships.size >= 50)
  assert.ok([...atlas.memberships.values()].filter(ids => ids.length === 4).length >= 5)

  const regions = A.geometry(atlas, 120)
  for (const r of regions) {
    for (const member of r.domain.members) {
      if (member.path[3] === null) continue
      const pos = r.world.get(member.key)
      const len = Math.hypot(pos.x, pos.y, pos.z)
      assert.ok(A.inside(r, { x: pos.x / len, y: pos.y / len, z: pos.z / len }), member.key)
    }
  }

  // Ensure zero forbidden demo wording or 智能建造 residue in biomanufacturing dataset
  const serialized = JSON.stringify({
    major: graph.major,
    plan: ctx.plan,
    domains: atlas.domains.map(d => ({ name: d.name, description: d.description })),
    goals: atlas.goals.map(g => ({ code: g.code, title: g.title, text: g.text })),
    courses: graph.courses,
    relations: graph.relations,
  })
  assert.doesNotMatch(serialized, FORBIDDEN_DEMO_RE)
  assert.doesNotMatch(serialized, /智能建造/)
})

test('未来学习中心切换至知识领域图谱时向星球组件注入生物制造专业上下文，且静态与Vue入口同步加载', () => {
  const indexHtml = readFileSync(resolve(rootDir, 'index.html'), 'utf8')
  const appVue = readFileSync(resolve(rootDir, 'src/App.vue'), 'utf8')
  const futureCenterJs = readFileSync(resolve(rootDir, 'src/results-home/future-center.js'), 'utf8')

  assert.match(indexHtml, /<script src="\.\/src\/knowledge-domain\/bio-curriculum\.js"><\/script>/)
  assert.match(appVue, /import '\.\/knowledge-domain\/bio-curriculum\.js'/)
  assert.match(futureCenterJs, /buildKnowledgeDomainContext\('knowledge-domain'\)/)
  assert.match(futureCenterJs, /buildAbilityDimensionContext\(\)/)
  assert.match(futureCenterJs, /majorName:\s*school\.major\s*\|\|\s*'生物制造专业'/)
  assert.match(appVue, /const engineMajorOptions = computed/)
  assert.match(indexHtml, /const staticEngineMajorOptions = \(\) =>/)
})

test('生物制造专业能力维度图谱包含 8 项核心能力、45 项支撑能力、88 项专项技能与 615 个七级节点（含各级一对多分支），支持工作簿往返与课程筛选', () => {
  const M = globalThis.AbilityDimensionModel
  const ctx = M.context(new URL('https://school.example/platform/index.html'), {
    schoolName: '内蒙古大学',
    majorName: '生物制造专业',
  })
  assert.equal(ctx.major, '生物制造专业')
  assert.equal(ctx.skills.length, 88)

  const local = M.localTree(ctx)
  assert.equal(local.length, 8)
  assert.equal(M.stats(local).depth, 5)

  const full = M.initialTree(ctx)
  assert.equal(full.length, 8)
  const supportingCount = full.reduce((sum, item) => sum + item.children.length, 0)
  assert.equal(supportingCount, 45)
  const stats = M.stats(full)
  assert.equal(stats.nodes, 615)
  assert.equal(stats.depth, 7)

  const fanoutByLevel = { 2: 0, 3: 0, 4: 0, 5: 0 }
  for (const core of full) {
    for (const point of core.children) {
      let hasMulti = false
      const walk = (item, level) => {
        if (level >= 2 && level <= 5 && item.children.length > 1) {
          fanoutByLevel[level]++
          hasMulti = true
        }
        item.children.forEach(child => walk(child, level + 1))
      }
      walk(point, 1)
      assert.equal(hasMulti, true, point.name + ' 应包含一对多下级分支')
    }
  }
  assert.ok(fanoutByLevel[2] >= 40 && fanoutByLevel[3] >= 40 && fanoutByLevel[4] >= 10 && fanoutByLevel[5] >= 30)

  const scope = M.courseScope(full, '发酵工程')
  assert.ok(scope.counts.size >= 22)
  assert.ok(scope.matches.size > 0)

  const stripCourse = nodes =>
    nodes.map(({ course: _course, children, ...rest }) => ({ ...rest, children: stripCourse(children) }))
  const exportedBook = M.workbook(XLSX, full)
  assert.deepEqual(exportedBook.SheetNames, ['能力关系', '能力信息'])
  const roundTrip = M.fromWorkbook(exportedBook, XLSX)
  assert.deepEqual(roundTrip, stripCourse(full))

  const serialized = JSON.stringify(full)
  assert.doesNotMatch(serialized, FORBIDDEN_DEMO_RE)
  assert.doesNotMatch(serialized, /智能建造|BIM|装配式|无人机/)
})

test('生物制造专业素质目标图谱与专业问题图谱覆盖四梁八柱 83 个六级素质点与双翼 8 项五级核心问题，卡片无重叠', () => {
  const QM = globalThis.QualityGoalModel
  const bioRows = globalThis.QualityGoalBioRequirements()
  assert.equal(bioRows.length, 8)
  const qGoals = QM.normalize(
    bioRows.map(row => ({
      name: row.text.replace(/^素质要求[：:]\s*/, ''),
      description: row.children.join('\n'),
      source: '《生物制造专业人才培养方案》 · 素质目标 ' + row.code,
      points: row.points,
    })),
  )
  const qStats = QM.stats(qGoals)
  assert.equal(qStats.count, 83)
  assert.equal(qStats.depth, 6)
  assert.deepEqual(QM.fromWorkbook(QM.workbook(XLSX, qGoals), XLSX), qGoals)
  assert.doesNotMatch(JSON.stringify(qGoals), FORBIDDEN_DEMO_RE)
  assert.doesNotMatch(JSON.stringify(qGoals), /智能建造|老旧街区|临边防护|建筑空间/)

  const ctx = globalThis.AbilityDimensionModel.context(new URL('https://platform.local/'), {
    schoolName: '内蒙古大学',
    majorName: '生物制造专业',
  })
  const PM = globalThis.ProfessionalProblemModel
  const problems = PM.localCases(ctx)
  assert.equal(problems.length, 8)
  assert.equal(problems.reduce((sum, item) => sum + item.points.length, 0), 23)

  const wingLayout = globalThis.ProfessionalProblemWings.layout(problems, false)
  assert.equal(wingLayout.wings[0].coreCount, 5)
  assert.equal(wingLayout.wings[1].coreCount, 3)
  const boxes = [...wingLayout.cards, wingLayout.hub]
  for (const [i, a] of boxes.entries()) {
    for (const b of boxes.slice(i + 1)) {
      assert.ok(a.x + a.w <= b.x || b.x + b.w <= a.x || a.y + a.h <= b.y || b.y + b.h <= a.y)
    }
  }
  assert.doesNotMatch(JSON.stringify(problems), FORBIDDEN_DEMO_RE)
  assert.doesNotMatch(JSON.stringify(problems), /智能建造|装配式|危大工程/)
})
