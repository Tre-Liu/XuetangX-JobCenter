import test from 'node:test'
import assert from 'node:assert/strict'

await import('../src/decision-center/report-model.js')
const {
  createPlan, summarize, crossAnalyze, compare,
  deriveInitialSupport, evaluatePlanLayers, evaluateGoalDimensions, evaluateCourseSystem,
} = globalThis.DecisionReportModel

const create = (courseRows, support = []) => createPlan({
  version: '2026版本', name: '智能建造工程专业', goals: ['培养目标'],
  requirements: [{ code: 'R1', text: '要求一', children: ['指标一'] }],
  goalMatrix: [{ code: 'R1', goals: [1] }], courses: courseRows, support,
})

test('跨学期课程学分只计一次，按开课时段计入负荷', () => {
  const report = summarize(create([
    ['A', '工程基础', '', '', '6', '必修', '第1-3学期'],
    ['B', '工程实践', '', '', '', '选修', '第2学期'],
  ]))
  assert.equal(report.courseCount, 2)
  assert.equal(report.credits, 6)
  assert.equal(report.counts.credit, 1)
  assert.deepEqual(report.terms.map(term => term.credits), [2, 2, 2])
  assert.equal(report.goalsCovered, 1)
})

test('课程交叉保留实际关系，区分缺失知识点与零相似度', () => {
  const plan = create([['A','基础'], ['B','实践'], ['C','综合']], [
    { courseId: 'A', code: 'R1.1', strength: 'H' },
    { courseId: 'B', code: 'R1.1', strength: 'L' },
  ])
  const asOutline = (id, points) => ({ id, topics: [{ sections: [{ points }] }] })
  const curriculum = {
    courses: [asOutline('A', ['轴网']), asOutline('B', ['测量'])],
    relationSeeds: [{ from: ['A', '轴网'], to: ['B', '测量'], label: '坐标衔接' }],
  }
  const { pairs, relationCount } = crossAnalyze(plan, curriculum, summarize(plan).support)
  assert.equal(relationCount, 1)
  assert.equal(pairs[0].similarity, 0)
  assert.equal(pairs[0].relations[0].label, '坐标衔接')
  assert.deepEqual(pairs[0].commonRequirements, ['R1.1'])
  assert.equal(pairs[1].similarity, null)
})

test('版本对比按课程代码识别新增、移除和字段调整', () => {
  const a = create([['A','基础','','','2'], ['B','旧课']])
  const b = create([['A','基础','','','3'], ['C','新课']])
  const difference = compare(a,b)
  assert.deepEqual(difference.added.map(row => row.id), ['C'])
  assert.deepEqual(difference.removed.map(row => row.id), ['B'])
  assert.deepEqual(difference.changed.map(({ previous, course }) => [previous.credit, course.credit]), [[2,3]])
})

test('培养方案五层模型、培养目标六维与课程体系测算返回有效结果', () => {
  const plan = createPlan({
    version: '2026版本',
    name: '智能建造工程专业',
    goals: [
      '具备良好职业道德与家国情怀',
      '系统掌握建筑力学、BIM与智能建造基础理论与技术技能',
      '能够完成装配式深化设计与智慧工地平台部署',
      '具备创新思维与终身学习能力',
    ],
    requirements: [
      { code: 'R1', text: '理想信念', children: ['指标1.1'] },
      { code: 'R2', text: '法规安全质量', children: ['指标2.1', '指标2.2'] },
      { code: 'R7', text: '科学态度与创新', children: ['指标7.1'] },
    ],
    goalMatrix: [
      { code: 'R1', goals: [1] },
      { code: 'R2', goals: [2, 3] },
      { code: 'R7', goals: [2, 3, 4] },
    ],
    courses: [
      ['C1', '思想道德与法治', '', '马院', '3', '公共必修', '第1学期'],
      ['C2', '建筑信息模型基础', 'BIM-智能体', '建工', '3', '专业基础必修', '第2学期'],
      ['C3', '智能建造施工综合实训', '施工-智能体', '建工', '4', '集中实践必修', '第5学期'],
    ],
  })
  const initialSupport = deriveInitialSupport(plan)
  assert.ok(initialSupport.length >= 3)
  const enriched = { ...plan, support: initialSupport }
  const summary = summarize(enriched)
  const layers = evaluatePlanLayers(enriched, summary)
  assert.equal(layers.layers.length, 5)
  assert.ok(layers.score > 0 && layers.score <= 100)
  const goalEval = evaluateGoalDimensions(enriched, summary)
  assert.equal(goalEval.dimensions.length, 6)
  assert.ok(goalEval.average > 0 && goalEval.average <= 10)
  const courseEval = evaluateCourseSystem(enriched, summary)
  assert.equal(courseEval.theory, 2)
  assert.equal(courseEval.practical, 1)
  assert.equal(courseEval.fiveDims.length, 5)
  assert.equal(courseEval.yearProgression.length, 2)
})

test('个性化学习路径默认生成本专业初始学习记录并支持日期筛选与汇总渲染', async () => {
  await import('../src/decision-center/report-views.js')
  await import('../src/decision-center/report-runtime.js')
  await import('../src/knowledge-domain/curriculum.js')
  const { deriveInitialLearning, learning } = globalThis.DecisionReportRuntime
  const records = deriveInitialLearning({ name: '智能建造工程专业' }, globalThis.KnowledgeDomainCurriculum)
  assert.ok(records.length >= 60)
  assert.equal(new Set(records.map(r => r.studentId)).size, 18)
  assert.ok(new Set(records.map(r => r.plan)).size >= 12)
  assert.equal(new Set(records.map(r => r.day)).size, 14)
  for (const row of records) {
    assert.ok(row.hours > 0)
    assert.ok(row.correct <= row.answered)
    assert.ok(row.topic.length > 0)
  }

  const paging = list => ({ rows: list.slice(0, 10), offset: 0, control: list.length > 10 ? '<nav class="dc-pagination"></nav>' : '' })
  const html = learning(records, { from: '', to: '' }, paging)
  assert.match(html, /学习方案数/)
  assert.match(html, /18<small>人<\/small>/)
  assert.match(html, /data-dc-chart=/)
  assert.match(html, /dc-learning-topics/)
  assert.match(html, /dc-pagination/)
  assert.doesNotMatch(html, /暂无使用趋势记录|暂无知识点学习记录|暂无学生学习记录/)
  assert.doesNotMatch(html, /演示|Demo|模拟数据|示例数据|测试数据/)

  const filteredHtml = learning(records, { from: '2026-12-01', to: '2026-12-03' }, paging)
  assert.match(filteredHtml, /value="2026-12-01"/)
  assert.match(filteredHtml, /value="2026-12-03"/)
  assert.match(filteredHtml, /data-dc-chart=/)
})
