import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import vm from 'node:vm'

const modelSource = readFileSync(new URL('../src/knowledge-domain/model.js', import.meta.url), 'utf8')
const atlasSource = readFileSync(new URL('../src/knowledge-domain/atlas.js', import.meta.url), 'utf8')

function loadEnv() {
  const env = vm.createContext({
    location: { protocol: 'file:' },
    URL,
    AbortController,
    DOMException,
    setTimeout,
    clearTimeout,
  })
  vm.runInContext(atlasSource, env)
  vm.runInContext(modelSource, env)
  return env
}

function makeSampleGraph() {
  return {
    major: '智能建造工程',
    mode: 'local',
    modeLabel: '课程知识底稿',
    notice: '已载入底稿',
    requirements: '',
    sources: [{ kind: 'curriculum', name: '课程知识底稿' }],
    courses: [
      {
        id: 'B261306',
        name: 'BIM技术与应用',
        isCore: true,
        source: '课程知识底稿',
        topics: [
          {
            name: 'BIM建模基础',
            source: '课程知识底稿',
            sections: [
              {
                name: '构件与协同',
                source: '课程知识底稿',
                points: ['参数化构件', '碰撞检查', '模型轻量化', '共享参数'],
              },
            ],
          },
        ],
      },
      {
        id: 'B261311',
        name: '智能施工技术',
        isCore: true,
        source: '课程知识底稿',
        topics: [
          {
            name: '装配式施工工艺',
            source: '课程知识底稿',
            sections: [
              {
                name: '预制安装',
                source: '课程知识底稿',
                points: ['预制构件吊装', '套筒灌浆连接', '吊装工况验算'],
              },
            ],
          },
        ],
      },
      {
        id: 'B261322',
        name: '建筑机器人应用',
        isCore: false,
        source: '课程知识底稿',
        topics: [
          {
            name: '机器人作业控制',
            source: '课程知识底稿',
            points: ['机器人坐标标定', '作业轨迹规划', '末端执行器调试'],
          },
        ],
      },
    ],
    relations: [
      {
        from: [0, 0, 0, 0],
        to: [1, 0, 0, 0],
        label: '模型支撑施工',
        reason: '参数化构件指导预制构件吊装方案。',
      },
    ],
  }
}

function countAllPoints(graph) {
  let count = 0
  for (const c of graph.courses) {
    for (const u of c.topics || []) {
      if (Array.isArray(u.sections)) {
        for (const s of u.sections) count += s.points.length
      } else {
        count += (u.points || []).length
      }
    }
  }
  return count
}

test('增量模式（仅增补与补全关联）严格不生成节点删改/合并项，且按勾选真实合并且保留原有节点', async () => {
  const env = loadEnv()
  const base = makeSampleGraph()
  const basePoints = countAllPoints(base)
  const atlas = env.KnowledgeDomainAtlas.build(base.major, base.courses, null)

  const diff = await env.KnowledgeDomainModel.generateIncremental(base, {
    scope: 'append',
    requirements: '补充AI辅助施工调度与数字孪生协同管控前沿知识点，并建立跨课程关联',
    atlas,
  })

  assert.equal(diff.scope, 'append')
  assert.equal(diff.counts.optimizeNode, 0)
  assert.equal(diff.items.some(i => i.type === 'optimize-node'), false)
  assert.ok(diff.counts.addPoint >= 3)
  assert.ok(diff.counts.addRelation >= 1)
  assert.ok(diff.items.some(i => i.type === 'add-point' && /AI辅助施工调度|数字孪生协同管控/.test(i.pointName)))

  // Selective apply: pick only first 2 add-points + standalone add-relations (skip last add-point)
  const addPoints = diff.items.filter(i => i.type === 'add-point')
  const keptPoints = addPoints.slice(0, 2)
  const skippedPoint = addPoints[addPoints.length - 1]
  const addRels = diff.items.filter(i => i.type === 'add-relation' && (!i.fromAddId || keptPoints.some(p => p.id === i.fromAddId)))
  const selectedIds = [...keptPoints.map(p => p.id), ...addRels.map(r => r.id)]

  const { graph: merged, summary } = env.KnowledgeDomainModel.applyIncrementalDiff(base, diff, selectedIds)

  assert.equal(summary.addedPoints, keptPoints.length)
  assert.equal(summary.optimizedNodes, 0)
  assert.equal(summary.mergedNodes, 0)
  assert.equal(summary.addedRelations, addRels.length)
  assert.equal(countAllPoints(merged), basePoints + keptPoints.length)
  assert.equal(merged.relations.length, base.relations.length + addRels.length)

  // Original points remain intact, skipped point is NOT added
  const allMergedText = JSON.stringify(merged.courses)
  assert.ok(allMergedText.includes('参数化构件'))
  assert.ok(allMergedText.includes('套筒灌浆连接'))
  assert.ok(allMergedText.includes('机器人坐标标定'))
  assert.ok(allMergedText.includes(keptPoints[0].pointName))
  assert.equal(allMergedText.includes(skippedPoint.pointName), false)
})

test('增量模式（允许调整/合并已有节点）生成优化与合并项并真实生效且自动维护关联索引', async () => {
  const env = loadEnv()
  const base = makeSampleGraph()
  // Add a relation pointing to the last point in course 0 so we test relation migration during merge
  base.relations.push({
    from: [0, 0, 0, 3],
    to: [2, 0, null, 0],
    label: '参数联动',
    reason: '共享参数用于机器人坐标标定。',
  })
  const basePoints = countAllPoints(base)
  const atlas = env.KnowledgeDomainAtlas.build(base.major, base.courses, null)

  const diff = await env.KnowledgeDomainModel.generateIncremental(base, {
    scope: 'adjust',
    requirements: '优化BIM与施工节点命名并合并重复细粒度知识点',
    atlas,
  })

  assert.equal(diff.scope, 'adjust')
  const optItems = diff.items.filter(i => i.type === 'optimize-node')
  assert.ok(optItems.length >= 2)
  assert.ok(optItems.some(i => i.kind === 'rename'))
  assert.ok(optItems.some(i => i.kind === 'merge'))

  const allIds = diff.items.map(i => i.id)
  const { graph: merged, summary } = env.KnowledgeDomainModel.applyIncrementalDiff(base, diff, allIds)

  assert.ok(summary.optimizedNodes >= 1)
  assert.equal(summary.mergedNodes, 1)
  // Net points = base + added - merged
  assert.equal(countAllPoints(merged), basePoints + summary.addedPoints - summary.mergedNodes)

  // Verify rename & merge took effect
  const renamed = optItems.find(i => i.kind === 'rename')
  const mergedItem = optItems.find(i => i.kind === 'merge')
  const serialized = JSON.stringify(merged.courses)
  assert.ok(serialized.includes(renamed.afterName))
  assert.ok(serialized.includes(mergedItem.afterName))

  // Every relation endpoint in merged graph must resolve to a valid existing point across different courses
  for (const rel of merged.relations) {
    assert.notEqual(rel.from[0], rel.to[0])
    const resolve = ([ci, ui, si, pi]) => {
      const unit = merged.courses[ci]?.topics?.[ui]
      const owner = si === null ? unit : unit?.sections?.[si]
      return owner?.points?.[pi]
    }
    assert.ok(resolve(rel.from), 'from endpoint must resolve to a valid point')
    assert.ok(resolve(rel.to), 'to endpoint must resolve to a valid point')
  }
})

test('增量模式支持解析上传参考资料中的课程知识点并溯源记录文件名', async () => {
  const env = loadEnv()
  const base = makeSampleGraph()
  const diff = await env.KnowledgeDomainModel.generateIncremental(base, {
    scope: 'append',
    requirements: '',
    userFiles: [
      {
        name: '2026智能建造教改大纲.docx',
        text: '课程：BIM技术与应用\n数字交付：建筑碳足迹自动核算、生成式空间布局优化',
      },
    ],
  })

  const fromDoc = diff.items.filter(i => i.type === 'add-point' && i.fileName === '2026智能建造教改大纲.docx')
  assert.ok(fromDoc.length >= 2)
  assert.ok(fromDoc.some(i => i.pointName === '建筑碳足迹自动核算'))
  const { graph: merged } = env.KnowledgeDomainModel.applyIncrementalDiff(base, diff)
  assert.ok(merged.sources.some(s => s.name === '2026智能建造教改大纲.docx'))
})

test('多文件上传时不同增量建议准确溯源到各自命中的文件名，不固定写死首个文件', async () => {
  const env = loadEnv()
  const base = makeSampleGraph()
  const diff = await env.KnowledgeDomainModel.generateIncremental(base, {
    scope: 'append',
    requirements: '',
    userFiles: [
      {
        name: 'BIM教改大纲.docx',
        text: '课程：BIM技术与应用\n数字交付：建筑碳足迹自动核算',
      },
      {
        name: '机器人实训标准.pdf',
        text: '课程：建筑机器人应用\n智能控制：施工机器人多机协同编队',
      },
    ],
  })

  const bimAdd = diff.items.find(i => i.type === 'add-point' && i.pointName === '建筑碳足迹自动核算')
  const robotAdd = diff.items.find(i => i.type === 'add-point' && i.pointName === '施工机器人多机协同编队')
  assert.ok(bimAdd, '应解析出第一个文件中的知识点')
  assert.ok(robotAdd, '应解析出第二个文件中的知识点')
  assert.equal(bimAdd.fileName, 'BIM教改大纲.docx')
  assert.equal(bimAdd.sourceLabel, 'BIM教改大纲.docx')
  assert.equal(robotAdd.fileName, '机器人实训标准.pdf')
  assert.equal(robotAdd.sourceLabel, '机器人实训标准.pdf')
  assert.match(robotAdd.description, /机器人实训标准\.pdf/)

  const { graph: merged } = env.KnowledgeDomainModel.applyIncrementalDiff(base, diff, [bimAdd.id, robotAdd.id])
  assert.ok(merged.sources.some(s => s.name === 'BIM教改大纲.docx'))
  assert.ok(merged.sources.some(s => s.name === '机器人实训标准.pdf'))
})

test('节点合并时将源节点的 manualPointDomains 迁移至目标节点且不遗留僵尸索引', () => {
  const env = loadEnv()
  const base = makeSampleGraph()
  const sec = base.courses[0].topics[0].sections[0]
  // points: ['参数化构件', '碰撞检查', '模型轻量化', '共享参数'] -> indices 0, 1, 2, 3
  sec.manualPointDomains = {
    1: ['数字建模与深化设计'],
    2: ['智能装备与物联'],
    3: ['工程经济与项目管理'],
  }
  const fakeDiff = {
    major: base.major,
    scope: 'adjust',
    requirements: '',
    fileNames: [],
    items: [
      {
        id: 'opt-merge-1',
        type: 'optimize-node',
        kind: 'merge',
        courseIndex: 0,
        courseName: base.courses[0].name,
        domainName: '数字建模与深化设计',
        unitName: 'BIM建模基础',
        sectionName: '构件与协同',
        targetPath: [0, 0, 0, 1],
        sourcePath: [0, 0, 0, 2],
        beforeNames: ['碰撞检查', '模型轻量化'],
        afterName: '碰撞检查与模型轻量化综合应用',
        reason: '合并测试',
      },
    ],
    counts: { addPoint: 0, optimizeNode: 1, addRelation: 0 },
  }

  const { graph: merged } = env.KnowledgeDomainModel.applyIncrementalDiff(base, fakeDiff, ['opt-merge-1'])
  const updatedSec = merged.courses[0].topics[0].sections[0]
  assert.equal(updatedSec.points.length, 3)
  assert.equal(updatedSec.points[1], '碰撞检查与模型轻量化综合应用')
  // Target index 1 retains its original manual domain AND gains source index 2's manual domain
  assert.deepEqual(Array.from(updatedSec.manualPointDomains[1]), ['数字建模与深化设计', '智能装备与物联'])
  // Previous index 3 shifts down to index 2, and zombie key 3 is gone
  assert.deepEqual(Array.from(updatedSec.manualPointDomains[2]), ['工程经济与项目管理'])
  assert.equal(Object.hasOwn(updatedSec.manualPointDomains, '3'), false)
})

test('修改要求中提到的已有课程名被过滤，不误生成为新增知识点建议', async () => {
  const env = loadEnv()
  const base = makeSampleGraph()
  base.courses[0].name = '生物化学 B'
  const diff = await env.KnowledgeDomainModel.generateIncremental(base, {
    scope: 'append',
    requirements: '请优化生物化学B课程与智能施工技术，补充绿色低碳碳足迹追踪知识点',
  })

  const addedNames = diff.items.filter(i => i.type === 'add-point').map(i => i.pointName)
  assert.ok(addedNames.includes('绿色低碳碳足迹追踪'), `应提取有效知识点，实际：${addedNames.join(', ')}`)
  assert.equal(addedNames.some(n => /^生物化学\s*B?$/i.test(n) || n === '智能施工技术'), false,
    `不应把已有课程名误提取为新增知识点，实际：${addedNames.join(', ')}`)
})

test('长知识点合并命名按语义边界处理，不按固定 10 字硬截断产生半词', async () => {
  const env = loadEnv()
  const base = makeSampleGraph()
  base.courses[0].topics[0].sections[0].points = [
    '参数化构件',
    '多专业BIM协同建模与碰撞审查规范',
    '装配式建筑构件全生命周期质量追溯体系',
  ]
  const diff = await env.KnowledgeDomainModel.generateIncremental(base, {
    scope: 'adjust',
    requirements: '合并冗长重复节点',
  })

  const mergeItem = diff.items.find(i => i.type === 'optimize-node' && i.kind === 'merge')
  assert.ok(mergeItem, '应生成合并优化项')
  // Ensure it did NOT hard-slice at 10 chars into broken half-words like '多专业BIM协同建模' + '装配式建筑构件全生命'
  assert.equal(mergeItem.afterName.includes('全生命与'), false, `不应出现半词硬截断：${mergeItem.afterName}`)
  assert.equal(mergeItem.afterName.includes('全生命综合'), false, `不应出现半词硬截断：${mergeItem.afterName}`)
  assert.ok(mergeItem.afterName.length >= 6 && mergeItem.afterName.length <= 36)
})

test('生成下拉菜单有数据时同步显示「AI智能生成」，空图谱降级态保留「AI智能创建」', () => {
  const elementSource = readFileSync(new URL('../src/knowledge-domain/element.js', import.meta.url), 'utf8')
  let Element
  const env = vm.createContext({
    HTMLElement: class {
      dataset = {}
      innerHTML = ''
      querySelector() { return null }
      querySelectorAll() { return [] }
    },
    AbortController,
    customElements: { get() {}, define(tag, ctor) { Element = ctor } },
    localStorage: { getItem() { return null }, setItem() {} },
  })
  vm.runInContext(atlasSource, env)
  vm.runInContext(elementSource, env)

  const panel = new Element()
  panel.input = { major: '智能建造工程', scope: 'test', courses: [], materials: [], relationSeeds: [], suggestedGoals: [] }
  panel.mountScene = async () => {}

  // Empty state: keeps AI智能创建
  panel.graph = null
  panel.renderWorkspace()
  assert.match(panel.innerHTML, /<strong>AI智能创建<\/strong>/)
  assert.doesNotMatch(panel.innerHTML, /AI智能生成/)

  // Populated state: dropdown item syncs to AI智能生成
  panel.graph = makeSampleGraph()
  panel.renderWorkspace()
  assert.match(panel.innerHTML, /data-act="create"[^>]*>.*AI智能生成<\/button>/)
})
