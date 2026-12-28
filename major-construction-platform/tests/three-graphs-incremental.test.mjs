import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import vm from 'node:vm'

const adModelSrc = readFileSync(new URL('../src/ability-dimension/model.js', import.meta.url), 'utf8')
const qgModelSrc = readFileSync(new URL('../src/quality-goal/model.js', import.meta.url), 'utf8')
const ppModelSrc = readFileSync(new URL('../src/professional-problem/model.js', import.meta.url), 'utf8')
const kdgElementSrc = readFileSync(new URL('../src/knowledge-domain/element.js', import.meta.url), 'utf8')
const kdgCssSrc = readFileSync(new URL('../src/knowledge-domain/workspace.css', import.meta.url), 'utf8')
const stylesCssSrc = readFileSync(new URL('../src/styles.css', import.meta.url), 'utf8')
const sharedCssSrc = readFileSync(new URL('../src/styles/42-graph-ai-dialog.css', import.meta.url), 'utf8')

function loadModels() {
  const env = vm.createContext({
    location: { protocol: 'file:' },
    URL,
    AbortController,
    DOMException,
    setTimeout,
    clearTimeout,
    structuredClone,
  })
  vm.runInContext(adModelSrc, env)
  vm.runInContext(qgModelSrc, env)
  vm.runInContext(ppModelSrc, env)
  return env
}

const sampleAdTree = () => [
  {
    name: '发酵过程设计',
    description: '核心发酵设计能力',
    children: [
      {
        name: '培养基配方优化',
        description: '配方设计',
        children: [{ name: '正交试验设计', description: '方法', children: [] }],
      },
      {
        name: '溶氧传递核算',
        description: '传质核算',
        children: [],
      },
      {
        name: '灭菌工艺校验',
        description: '灭菌验证',
        children: [{ name: 'F0值计算', description: '计算', children: [] }],
      },
    ],
  },
  {
    name: '生物分离纯化',
    description: '下游纯化能力',
    children: [
      { name: '层析介质选型', description: '选型', children: [] },
      { name: '超滤膜包维护', description: '维护', children: [] },
    ],
  },
]

const sampleQgGoals = () => [
  {
    name: '政治信念与兴蒙固边',
    description: '家国情怀与区域担当',
    points: [
      { name: '铸牢中华民族共同体意识', description: '坚持共同体理念', children: [{ name: '民族团结宣讲实践', description: '活动', children: [] }] },
      { name: '理想信念坚定自觉', description: '拥护党的领导' },
      { name: '服务双碳与区域振兴', description: '关注草原生态', children: [{ name: '北疆生态调研报告', description: '报告' }] },
    ],
  },
  {
    name: '安全责任与工程伦理',
    description: '恪守安全规范与底线',
    points: [
      { name: '实验操作零违章自律', description: '安全操作' },
      { name: '数据记录真实可追溯', description: '诚信记录' },
    ],
  },
]

const samplePpItems = () => [
  {
    dimension: '产业发展',
    name: '摇瓶高产菌株放大至中试罐为何产率骤降？',
    description: '传质与混合受限导致放大衰减。',
    answer: '采用双罐缩小模拟与 kLa 核算。',
    source: '培养方案',
    points: [
      { name: '放大基准如何在等kLa与剪切限制间取舍？', description: '平衡供氧与剪切', answer: '组合宽叶桨与背压协同。', source: '培养方案' },
      { name: '顶部补料浓度梯度怎样复现？', description: '混合时间偏长', answer: '多点分布补料改造。', source: '培养方案', points: [
        { name: '旁路停留时间怎样设定？', description: '循环时长标定', answer: '按实测混合时间分段。', source: '培养方案' },
      ] },
      { name: '不同批次玉米浆波动如何预判？', description: '氮源组分波动', answer: '近红外快检加摇瓶放行。', source: '培养方案', points: [
        { name: '游离氨基氮指标怎么折算？', description: '配比换算', answer: '动态修正碳氮比。', source: '培养方案' },
      ] },
    ],
  },
  {
    dimension: '技术演进',
    name: 'AI预测突变酶为何湿实验失活？',
    description: '模型缺少催化口袋约束。',
    answer: '融合过渡态分子对接与保守位点锁定。',
    source: '培养方案',
    points: [
      { name: '催化残基怎样施加硬约束？', description: '保护关键位点', answer: '仅开放外层柔性环设计。', source: '培养方案' },
      { name: '热稳定性与低温活性如何兼顾？', description: '权衡刚性与柔性', answer: '结合祖先序列重构。', source: '培养方案' },
    ],
  },
]

test('能力维度图谱增量生成：append 零删改与选择性应用，adjust 含 rename/merge 且迁移子树', async () => {
  const { AbilityDimensionModel: M } = loadModels()
  const base = sampleAdTree()
  const baseCount = M.stats(base).nodes

  const appendDiff = await M.generateIncremental(base, {
    major: '生物制造专业',
    scope: 'append',
    requirements: '请优化发酵过程设计，补充连续流微反应控制能力项',
    materials: [
      { name: '发酵新规范.pdf', text: '重点增加在线拉曼光谱监控' },
      { name: 'GMP合规指南.docx', text: '电子批记录审计追踪' },
    ],
  })
  assert.equal(appendDiff.scope, 'append')
  assert.equal(appendDiff.counts.optimizeNode, 0)
  assert.equal(appendDiff.items.some(i => i.type === 'optimize-node'), false)
  assert.ok(appendDiff.counts.addNode >= 3)
  assert.ok(appendDiff.items.some(i => i.fileName === '发酵新规范.pdf'))
  assert.ok(appendDiff.items.some(i => i.fileName === 'GMP合规指南.docx'))
  assert.equal(appendDiff.items.some(i => i.nodeName === '发酵过程设计'), false, '不应将已有节点名误提取为新增项')

  const picked = appendDiff.items.slice(0, 2)
  const skipped = appendDiff.items[appendDiff.items.length - 1]
  const applied = M.applyIncrementalDiff(base, appendDiff, picked.map(i => i.id))
  assert.equal(applied.summary.addedNodes, 2)
  assert.equal(applied.summary.optimizedNodes, 0)
  assert.equal(applied.summary.mergedNodes, 0)
  assert.equal(M.stats(applied.tree).nodes, baseCount + 2)
  assert.ok(JSON.stringify(applied.tree).includes('层析介质选型'))
  assert.equal(JSON.stringify(applied.tree).includes(skipped.nodeName), false)

  const adjustDiff = await M.generateIncremental(base, {
    major: '生物制造专业',
    scope: 'adjust',
    requirements: '合并细粒度能力并细化描述',
  })
  const opts = adjustDiff.items.filter(i => i.type === 'optimize-node')
  assert.ok(opts.some(i => i.kind === 'rename'))
  assert.ok(opts.some(i => i.kind === 'merge'))
  const merged = M.applyIncrementalDiff(base, adjustDiff, adjustDiff.items.map(i => i.id))
  assert.equal(merged.summary.mergedNodes, 1)
  assert.ok(JSON.stringify(merged.tree).includes('F0值计算'), '合并应保留源节点子树')
  assert.equal(M.stats(merged.tree).nodes, baseCount + merged.summary.addedNodes - merged.summary.mergedNodes)
})

test('素质目标图谱增量生成：append 零删改与多文件溯源，adjust 保留子节点并通过 normalize 校验', async () => {
  const { QualityGoalModel: M } = loadModels()
  const base = sampleQgGoals()
  const baseCount = M.stats(base).count

  const appendDiff = await M.generateIncremental(base, {
    major: '生物制造专业',
    scope: 'append',
    requirements: '请优化安全责任与工程伦理，补充AI模型透明治理自律',
    materials: [
      { name: '课程思政要点.docx', text: '科学家精神践行担当' },
      { name: '伦理审查规范.pdf', text: '合成生物风险评估自律' },
    ],
  })
  assert.equal(appendDiff.counts.optimizeNode, 0)
  assert.ok(appendDiff.counts.addPoint >= 3)
  assert.ok(appendDiff.items.some(i => i.fileName === '课程思政要点.docx'))
  assert.ok(appendDiff.items.some(i => i.fileName === '伦理审查规范.pdf'))
  assert.equal(appendDiff.items.some(i => i.pointName === '安全责任与工程伦理'), false)

  const chosen = appendDiff.items.slice(0, 2)
  const applied = M.applyIncrementalDiff(base, appendDiff, chosen.map(i => i.id))
  assert.equal(applied.summary.addedPoints, 2)
  assert.equal(M.stats(applied.goals).count, baseCount + 2)
  assert.ok(JSON.stringify(applied.goals).includes('铸牢中华民族共同体意识'))

  const adjustDiff = await M.generateIncremental(base, {
    major: '生物制造专业',
    scope: 'adjust',
    requirements: '细化并归并相近素质点',
  })
  assert.ok(adjustDiff.items.some(i => i.kind === 'rename'))
  assert.ok(adjustDiff.items.some(i => i.kind === 'merge'))
  const merged = M.applyIncrementalDiff(base, adjustDiff, adjustDiff.items.map(i => i.id))
  assert.equal(merged.summary.mergedNodes, 1)
  assert.ok(JSON.stringify(merged.goals).includes('北疆生态调研报告'), '合并应保留源节点下级素质点')
  assert.equal(M.stats(merged.goals).count, baseCount + merged.summary.addedPoints - merged.summary.mergedNodes)
})

test('专业问题图谱增量生成：append 零删改与多文件溯源，adjust 保留下级问题并通过 normalize 校验', async () => {
  const { ProfessionalProblemModel: M } = loadModels()
  const base = samplePpItems()
  const countSubs = items => {
    let n = 0
    const walk = list => (list || []).forEach(p => { n++; walk(p.points) })
    for (const c of items) walk(c.points)
    return n
  }
  const baseSubs = countSubs(base)

  const appendDiff = await M.generateIncremental(base, {
    major: '生物制造专业',
    scope: 'append',
    requirements: '请围绕产业调研补充连续层析切换稳定性难题',
    materials: [
      { name: '中试痛点调研.docx', text: '高黏度料液过滤堵塞' },
      { name: '质量合规报告.pdf', text: '电子签名偏差闭环追踪' },
    ],
  })
  assert.equal(appendDiff.counts.optimizeNode, 0)
  assert.ok(appendDiff.counts.addPoint >= 3)
  assert.ok(appendDiff.items.some(i => i.fileName === '中试痛点调研.docx'))
  assert.ok(appendDiff.items.some(i => i.fileName === '质量合规报告.pdf'))
  assert.ok(appendDiff.items.every(i => /[？?]$/.test(i.pointName) && i.description && i.answer))

  const chosen = appendDiff.items.slice(0, 2)
  const applied = M.applyIncrementalDiff(base, appendDiff, chosen.map(i => i.id))
  assert.equal(applied.summary.addedPoints, 2)
  assert.equal(countSubs(applied.items), baseSubs + 2)

  const adjustDiff = await M.generateIncremental(base, {
    major: '生物制造专业',
    scope: 'adjust',
    requirements: '合并关联子问题',
  })
  assert.ok(adjustDiff.items.some(i => i.kind === 'rename'))
  assert.ok(adjustDiff.items.some(i => i.kind === 'merge'))
  const merged = M.applyIncrementalDiff(base, adjustDiff, adjustDiff.items.map(i => i.id))
  assert.equal(merged.summary.mergedNodes, 1)
  assert.ok(JSON.stringify(merged.items).includes('游离氨基氮指标怎么折算？'), '合并应保留源节点的下级问题')
  assert.equal(countSubs(merged.items), baseSubs + merged.summary.addedPoints - merged.summary.mergedNodes)
})

test('知识领域图谱 AI 弹窗已统一为浅色平台弹窗规范，无暗色反转覆写，且共享增量弹窗样式已引入', () => {
  assert.match(stylesCssSrc, /@import\s+'\.\/styles\/42-graph-ai-dialog\.css'/)
  assert.match(sharedCssSrc, /gai-modes/)
  assert.match(sharedCssSrc, /gai-diff/)
  assert.match(sharedCssSrc, /gai-confirm-card/)

  assert.match(kdgElementSrc, /kdg-ai-dico/)
  assert.match(kdgElementSrc, /上传附件/)
  assert.match(kdgElementSrc, /拖拽文件到这里，或 <u>点击上传<\/u>/)

  assert.match(kdgCssSrc, /color-scheme:\s*light/)
  assert.match(kdgCssSrc, /border-radius:\s*16px/)
  assert.match(kdgCssSrc, /linear-gradient\(90deg,\s*#4b6bf5,\s*#8a5cf5\)/)
  assert.doesNotMatch(kdgCssSrc, /knowledge-domain-graph\[data-theme="dark"\]\s+\.kdg-ai-dialog/)
})

test('三个图谱有数据时顶栏与弹窗均进入 AI智能生成 + 增量模式，且覆盖模式需二次确认', () => {
  const adSrc = readFileSync(new URL('../src/ability-dimension/element.js', import.meta.url), 'utf8')
  const qgSrc = readFileSync(new URL('../src/quality-goal/element.js', import.meta.url), 'utf8')
  const ppSrc = readFileSync(new URL('../src/professional-problem/element.js', import.meta.url), 'utf8')
  for (const [name, src] of [['能力维度', adSrc], ['素质目标', qgSrc], ['专业问题', ppSrc]]) {
    assert.match(src, /AI 生成/, `${name} 应支持顶栏 AI 生成 文案`)
    assert.match(src, /基于当前图谱修改/, `${name} 应提供基于当前图谱修改模式`)
    assert.match(src, /全新覆盖生成/, `${name} 应提供全新覆盖生成模式`)
    assert.match(src, /仅增补与补全层级（不删改现有节点）/, `${name} 应提供只增不改范围约束`)
    assert.match(src, /允许调整 \/ 合并已有节点/, `${name} 应提供允许调整合并约束`)
    assert.match(src, /confirm-overwrite/, `${name} 应有覆盖二次确认`)
    assert.match(src, /diff-apply/, `${name} 应有增量 Diff 勾选应用`)
  }
})
