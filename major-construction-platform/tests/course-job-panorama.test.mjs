import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import vm from 'node:vm'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const rootDir = path.resolve(__dirname, '..')

function loadModules() {
  const ctx = { globalThis: null }
  ctx.globalThis = ctx
  vm.createContext(ctx)
  const dataCode = fs.readFileSync(path.join(rootDir, 'src/results-home/future-center-data.js'), 'utf8')
  const graphCode = fs.readFileSync(path.join(rootDir, 'src/results-home/course-job-panorama.js'), 'utf8')
  vm.runInContext(dataCode, ctx)
  vm.runInContext(graphCode, ctx)
  return {
    data: ctx.FutureLearningCenterData,
    panorama: ctx.CourseJobPanorama,
  }
}

test('learningWorkTasks omits taskType across all tasks', () => {
  const { data } = loadModules()
  const tasks = data.learningWorkTasks || []
  assert.equal(tasks.length, 8)
  for (const task of tasks) {
    assert.equal('taskType' in task, false, `Unexpected taskType on ${task.code}`)
  }
})

test('layoutFullCoursePanorama places 6 lanes with 专业课程 in the middle', () => {
  const { data, panorama } = loadModules()
  const graph = panorama.buildFullCourseJobGraph(data.learningWorkTasks)
  const layout = panorama.layoutFullCoursePanorama(graph)

  assert.deepEqual(
    Array.from(layout.labels, l => l.title),
    ['产业与环节', '岗位与能力矩阵', '专业课程', '教学项目', '实践任务', '知识点']
  )
  for (let i = 1; i < layout.labels.length; i++) {
    assert.ok(layout.labels[i].x > layout.labels[i - 1].x, 'Lanes must progress left to right')
  }

  const courseBoxes = layout.boxes.filter(b => b.kind === 'course')
  const projectBoxes = layout.boxes.filter(b => b.kind === 'project')
  const roleBoxes = layout.boxes.filter(b => b.kind === 'role')
  assert.equal(courseBoxes.length, 8)
  assert.equal(projectBoxes.length, 8)
  assert.equal(roleBoxes.length, 4)

  const roleToCourse = layout.paths.filter(p => p.tone === 'course')
  const courseToProject = layout.paths.filter(p => p.tone === 'project')
  assert.ok(roleToCourse.length >= 8, 'Expected role -> course edges')
  assert.equal(courseToProject.length, 8, 'Expected 8 course -> project edges')
})

test('traceFullCourseChain scopes course selection without leaking to sibling courses on shared workTask', () => {
  const { data, panorama } = loadModules()
  const graph = panorama.buildFullCourseJobGraph(data.learningWorkTasks)
  const geneCourse = graph.nodes.find(n => n.kind === 'course' && n.title === '基因工程')
  const synbioCourse = graph.nodes.find(n => n.kind === 'course' && n.title === '智能基因编辑与合成生物学')
  const lt01 = graph.nodes.find(n => n.kind === 'project' && n.code === 'LT-01')
  const lt02 = graph.nodes.find(n => n.kind === 'project' && n.code === 'LT-02')
  assert.ok(geneCourse && synbioCourse && lt01 && lt02)

  const focus = panorama.traceFullCourseChain(graph, geneCourse.id)
  assert.equal(focus.nodeIds.has(geneCourse.id), true)
  assert.equal(focus.nodeIds.has(lt01.id), true)
  assert.equal(focus.nodeIds.has(synbioCourse.id), false, 'Sibling course sharing WT-UP-01 must not light up')
  assert.equal(focus.nodeIds.has(lt02.id), false, 'Sibling project must not light up')
})

test('selecting a knowledge node auto-expands linked role abilities and computes 100% metrics', () => {
  const { data, panorama } = loadModules()
  const graph = panorama.buildFullCourseJobGraph(data.learningWorkTasks)
  const metrics = panorama.computeCourseJobMetrics(graph)
  assert.equal(metrics.courses, 8)
  assert.equal(metrics.roles, 4)
  assert.equal(metrics.knowledgeTotal, 32)
  assert.equal(metrics.knowledgeMatched, 32)
  assert.equal(metrics.knowledgeRate, 100)
  assert.equal(metrics.abilityTotal, 24)
  assert.equal(metrics.abilityMatched, 24)
  assert.equal(metrics.abilityRate, 100)

  const kp = graph.nodes.find(n => n.kind === 'knowledge' && n.title === 'CRISPR-Cas 编辑系统')
  assert.ok(kp)
  const layout = panorama.layoutFullCoursePanorama(graph, { selectedKnowledge: kp.id })
  const rdRole = layout.boxes.find(b => b.kind === 'role' && b.title === '合成生物与菌种研发工程师')
  assert.equal(rdRole?.expanded, true, 'Role linked to focused knowledge must auto-expand')
  assert.ok(layout.boxes.some(b => b.kind === 'ability' && b.ownerId === rdRole.id))
})
