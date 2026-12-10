import { readFile } from 'node:fs/promises'
import vm from 'node:vm'
import test from 'node:test'
import assert from 'node:assert/strict'

const dataSrc = await readFile(new URL('../src/results-home/future-center-data.js', import.meta.url), 'utf8')
const elementSrc = await readFile(new URL('../src/results-home/future-center.js', import.meta.url), 'utf8')
const cssSrc = await readFile(new URL('../src/results-home/future-center.css', import.meta.url), 'utf8')

function createHarness() {
  const registered = new Map()
  class FakeHTMLElement {
    constructor() {
      this.attrs = new Map()
      this.innerHTML = ''
    }
    getAttribute(name) { return this.attrs.get(name) ?? null }
    setAttribute(name, value) { this.attrs.set(name, String(value)) }
    addEventListener() {}
    querySelector() { return null }
    querySelectorAll() { return [] }
    closest() { return null }
    appendChild(node) { this._lastAppended = node }
  }
  const sandbox = {
    HTMLElement: FakeHTMLElement,
    Element: FakeHTMLElement,
    customElements: {
      get: name => registered.get(name),
      define: (name, ctor) => registered.set(name, ctor),
    },
    location: { protocol: 'http:', href: 'http://localhost/' },
    document: {
      addEventListener() {},
      removeEventListener() {},
      createElement(tag) {
        return {
          tagName: tag.toUpperCase(),
          className: '',
          innerHTML: '',
          addEventListener() {},
          querySelector() { return null },
          remove() {},
        }
      },
    },
    addEventListener() {},
    removeEventListener() {},
    matchMedia: () => ({ matches: true }),
    setTimeout,
    clearTimeout,
    URL,
  }
  sandbox.globalThis = sandbox
  vm.createContext(sandbox)
  vm.runInContext(dataSrc, sandbox)
  vm.runInContext(elementSrc, sandbox)
  const Ctor = registered.get('future-learning-center')
  assert.ok(Ctor, 'future-learning-center custom element should be defined')
  const instance = new Ctor()
  instance.activeTab = 'resource-courseware'
  instance.resourceSubTab = 'resource-courseware'
  instance.coursewareCategory = '全部'
  instance.coursewareQuery = ''
  instance.resourceFilter = '全部'
  instance.resourceQuery = ''
  instance.toolboxCourseId = ''
  instance.agentCategory = '全部'
  instance.agentQuery = ''
  instance.taskRoleFilter = '全部'
  instance.taskCourseFilter = '全部'
  instance.taskQuery = ''
  return { sandbox, instance, data: sandbox.FutureLearningCenterData }
}

test('资源中心包含交互课件、教学百宝箱与智能体完整数据集', () => {
  const { data } = createHarness()
  assert.ok(Array.isArray(data.interactiveCourseware) && data.interactiveCourseware.length >= 5)
  const pendulum = data.interactiveCourseware.find(item => item.id === 'cw-pendulum')
  assert.ok(pendulum && pendulum.featured === true)
  assert.equal(pendulum.title, '摆律天衡')
  assert.match(pendulum.subtitle, /单摆法测定重力加速度/)
  assert.ok(data.interactiveCourseware.filter(item => !item.featured).length >= 4)

  assert.ok(Array.isArray(data.teachingToolboxCatalog) && data.teachingToolboxCatalog.length >= 5)
  assert.ok(Array.isArray(data.teachingToolbox) && data.teachingToolbox.length >= 35)
  for (const course of data.teachingToolboxCatalog) {
    assert.ok(course.id && course.name, 'toolbox course should have id and name')
    assert.ok(Array.isArray(course.groups) && course.groups.length >= 2, `${course.id} should have multiple groups`)
    for (const grp of course.groups) {
      assert.ok(grp.id && grp.title && Array.isArray(grp.items) && grp.items.length >= 3)
    }
  }
  assert.ok(Array.isArray(data.resources) && data.resources.length >= 8)
  assert.ok(Array.isArray(data.teachingAgents) && data.teachingAgents.length >= 8)
  assert.ok(Array.isArray(data.courseAgents) && data.courseAgents.length >= 16)
  for (const cag of data.courseAgents) {
    assert.ok(cag.id && cag.name && cag.courseName && cag.group && cag.summary, `${cag.id} should have full course agent fields`)
  }
  assert.ok(Array.isArray(data.learningTaskRoles) && data.learningTaskRoles.length === 4)
  assert.ok(Array.isArray(data.learningWorkTasks) && data.learningWorkTasks.length >= 8)

  const roles = new Set(data.learningWorkTasks.map(t => t.role?.name).filter(Boolean))
  assert.equal(roles.size, 4)
  for (const task of data.learningWorkTasks) {
    assert.ok(task.sourceTask?.code && task.sourceTask?.title, `${task.id} should reference a typical job work task`)
    assert.ok(task.course?.code && task.course?.name, `${task.id} should bind to a course`)
    assert.ok(Array.isArray(task.knowledgePoints) && task.knowledgePoints.length >= 3)
    assert.ok(Array.isArray(task.abilities) && task.abilities.length === 3)
    assert.ok(Array.isArray(task.stages) && task.stages.length === 6)
    assert.ok(task.sixElements?.object && task.sixElements?.product && task.sixElements?.environment)
  }
})

test('资源中心与学习中心不渲染页内二级导航条，四个资源面板渲染正常且不含禁用演示措辞', () => {
  const { instance } = createHarness()
  const bodyEl = {
    className: '',
    innerHTML: '',
    scrollTop: 0,
    classList: { add() {} },
    querySelector() { return null },
  }
  instance.querySelector = selector => (selector === '[data-flc-body]' ? bodyEl : null)

  for (const tabId of [
    'resource-courseware',
    'resource-toolbox',
    'resource-agents',
    'resource-tasks',
    'learning-knowledge',
    'learning-course-group',
    'learning-ability',
  ]) {
    instance.activeTab = tabId
    instance.renderActivePanel()
    assert.doesNotMatch(bodyEl.innerHTML, /flc-subbar/, `${tabId} should not render secondary subbar`)
  }
  assert.doesNotMatch(cssSrc, /\.flc-subbar\b/)
  assert.match(elementSrc, /id="flc-resource-submenu"/)
  assert.match(elementSrc, /id="flc-learning-submenu"/)

  const cwHtml = instance.renderResourcePanelMarkup('resource-courseware')
  assert.match(cwHtml, /flc-cw-hero/)
  assert.match(cwHtml, /摆律天衡/)
  assert.match(cwHtml, /酶律动力学/)
  assert.match(cwHtml, /酵海智控/)
  assert.match(cwHtml, /光影干涉/)
  assert.match(cwHtml, /谱析微澜/)
  assert.match(cwHtml, /PHOTOGATE/)

  const tbHtml = instance.renderResourcePanelMarkup('resource-toolbox')
  assert.match(tbHtml, /教学百宝箱/)
  assert.match(tbHtml, /flc-tb-sidebar/)
  assert.match(tbHtml, /flc-tb-stage/)
  assert.match(tbHtml, /搜索工具名称/)
  assert.match(tbHtml, /智能基因编辑与合成生物学/)
  assert.match(tbHtml, /发酵工程与绿色制造技术/)
  assert.match(tbHtml, /课堂互动与导学智能体/)
  assert.match(tbHtml, /粒子光轮随机点名器/)
  assert.match(tbHtml, /CRISPR 靶点与脱靶评估助手/)

  // Switch course and search across courses
  instance.toolboxCourseId = 'tb-course-ferment'
  const fermentHtml = instance.renderResourcePanelMarkup('resource-toolbox')
  assert.match(fermentHtml, /工艺计算与放大智能体/)
  assert.match(fermentHtml, /溶氧传质系数 kLa 核算助手/)

  instance.resourceQuery = 'HPLC'
  const crossCourseHtml = instance.renderToolboxGroupsMarkup(instance.getActiveToolboxCourse(), 'HPLC')
  assert.match(crossCourseHtml, /其他课程中的匹配项/)
  assert.match(crossCourseHtml, /生物分离与制品质量控制/)
  instance.resourceQuery = ''
  instance.toolboxCourseId = ''

  const agHtml = instance.renderResourcePanelMarkup('resource-agents')
  assert.match(agHtml, /专业智能体/)
  assert.match(agHtml, /课程智能体/)
  assert.match(agHtml, /flc-ag-pro-card/)
  assert.match(agHtml, /flc-ag-pagination-btn/)
  assert.match(agHtml, /flc-ag-tab-btn/)
  assert.match(agHtml, /flc-ag-course-card/)
  assert.match(agHtml, /生物制造全景导学智能体/)
  assert.match(agHtml, /实验设计与误差诊断助教/)
  assert.match(agHtml, /CRISPR 靶点与脱靶评估助手/)
  assert.match(agHtml, /发酵工程与绿色制造技术/)

  instance.agentCourseTab = '发酵工程与绿色制造技术'
  const fermentAgHtml = instance.renderCourseAgentGroupsMarkup()
  assert.match(fermentAgHtml, /发酵染菌与异常工况排查助教/)
  assert.doesNotMatch(fermentAgHtml, /CRISPR 靶点与脱靶评估助手/)
  instance.agentCourseTab = '全部'

  const taskHtml = instance.renderResourcePanelMarkup('resource-tasks')
  assert.match(taskHtml, /学习任务库/)
  assert.match(taskHtml, /data-flc-task-panorama/)
  assert.match(taskHtml, /专业适配岗位目录/)
  assert.match(taskHtml, /flc-role-drawer-stack/)
  assert.match(taskHtml, /flc-task-grid-compact/)
  assert.match(taskHtml, /图谱定位/)
  assert.doesNotMatch(taskHtml, /任务类型|基础型|综合型|创新型/)
  assert.match(taskHtml, /WT-UP-01/)
  assert.match(taskHtml, /重组表达载体构建与工程菌株转化验证/)
  assert.match(taskHtml, /合成生物与菌种研发工程师/)
  assert.match(taskHtml, /发酵工艺与中试放大工程师/)
  assert.match(taskHtml, /生物制药分离与质控工程师/)
  assert.match(taskHtml, /绿色智能生物过程工程师/)

  const combined = `${cwHtml}\n${tbHtml}\n${agHtml}\n${taskHtml}`
  assert.doesNotMatch(combined, /演示|Demo|demo|模拟数据|示例数据|测试数据|无演示样本/)
})

test('学习任务库支持按岗位、所属课程与知识点检索筛选且不含任务类型', () => {
  const { instance, data } = createHarness()
  assert.equal(instance.getFilteredLearningTasks(data.learningWorkTasks).length, 8)

  instance.taskRoleFilter = '发酵工艺与中试放大工程师'
  assert.equal(instance.getFilteredLearningTasks(data.learningWorkTasks).length, 2)

  instance.taskRoleFilter = '全部'
  instance.taskCourseFilter = '基因工程'
  const byCourse = instance.getFilteredLearningTasks(data.learningWorkTasks)
  assert.equal(byCourse.length, 1)
  assert.equal(byCourse[0].id, 'lt-vector-cloning')

  instance.taskCourseFilter = '全部'
  instance.taskQuery = 'CRISPR-Cas'
  const byKp = instance.getFilteredLearningTasks(data.learningWorkTasks)
  assert.equal(byKp.length, 1)
  assert.equal(byKp[0].id, 'lt-synbio-metabolic')
})

test('资源中心详情弹窗与视口内滚动锁定样式就绪', () => {
  const { instance } = createHarness()
  instance.openCoursewareModal('cw-pendulum')
  assert.ok(instance._lastAppended)
  assert.match(instance._lastAppended.innerHTML, /摆律天衡/)
  assert.match(instance._lastAppended.innerHTML, /12 节|10 节/)

  instance.openToolboxModal('tb-rollcall')
  assert.match(instance._lastAppended.innerHTML, /粒子光轮随机点名器/)
  assert.match(instance._lastAppended.innerHTML, /flc-tb-modal-hero/)
  assert.match(instance._lastAppended.innerHTML, /典型教学指令/)
  assert.doesNotMatch(instance._lastAppended.innerHTML, /演示|Demo|demo|模拟数据|示例数据|测试数据|无演示样本/)

  instance.openAgentModal('ag-advisor')
  assert.match(instance._lastAppended.innerHTML, /生物制造全景导学智能体/)

  instance.openAgentModal('cag-kla-calc')
  assert.match(instance._lastAppended.innerHTML, /溶氧传质系数 kLa 核算助手/)
  assert.match(instance._lastAppended.innerHTML, /生物反应器设计与优化/)
  assert.doesNotMatch(instance._lastAppended.innerHTML, /演示|Demo|demo|模拟数据|示例数据|测试数据|无演示样本/)

  instance.openLearningTaskModal('lt-vector-cloning')
  assert.match(instance._lastAppended.innerHTML, /is-wide/)
  assert.match(instance._lastAppended.innerHTML, /工作六要素教学化重构/)
  assert.match(instance._lastAppended.innerHTML, /完整工作行动路径（六阶段）/)
  assert.match(instance._lastAppended.innerHTML, /WT-UP-01/)
  assert.doesNotMatch(instance._lastAppended.innerHTML, /演示|Demo|demo|模拟数据|示例数据|测试数据|无演示样本/)

  assert.match(cssSrc, /\.flc-scroll-pane\s*\{[\s\S]*overflow-y:\s*auto;[\s\S]*overscroll-behavior:\s*contain;/)
  assert.match(cssSrc, /\.flc-scroll-pane\.is-toolbox-locked\s*\{[\s\S]*overflow:\s*hidden;[\s\S]*overscroll-behavior:\s*none;/)
  assert.match(cssSrc, /\.flc-tb-stage-body\s*\{[\s\S]*overflow-y:\s*auto;[\s\S]*overscroll-behavior:\s*contain;/)
  assert.match(cssSrc, /\.flc-tb-grid\s*\{[\s\S]*repeat\(5,\s*minmax\(0,\s*1fr\)\)/)
  assert.match(cssSrc, /\.flc-cw-hero\s*\{/)
  assert.match(cssSrc, /\.flc-task-grid\s*\{/)
  assert.match(cssSrc, /\.flc-cjp-viewport\s*\{[\s\S]*overflow:\s*auto;[\s\S]*overscroll-behavior:\s*contain;/)
  assert.match(cssSrc, /\.flc-detail-dialog\.is-wide\s*\{/)
})
