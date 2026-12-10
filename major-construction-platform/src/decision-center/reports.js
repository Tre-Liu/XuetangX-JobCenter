;(function (root) {
  if (customElements.get('decision-reports')) return

  const { createPlan, summarize, crossAnalyze, compare, requirementColumns, deriveInitialSupport } = root.DecisionReportModel
  const { escape, str, pct, metrics, empty, panel, button, options, table, relationsChart, intersectionChart,
    courseReport, planReport, courseSections, planSections } = root.DecisionReportViews
  const { runtime, learning, importRuntime, importLearning, deriveInitialLearning } = root.DecisionReportRuntime
  const key = 'major-construction.decision-reports.v1'
  const pages = new Set(['overview', 'plan-analysis', 'course-diagnosis', 'ai-course', 'runtime-monitor'])
  const modes = {
    'plan-analysis': ['培养方案诊断分析', '培养方案对比分析'],
    'course-diagnosis': ['课程诊断分析', '课程交叉分析'],
  }
  const importHeaders = {
    plan: ['课程代码', '课程名称', '关联AI课程', '课程团队', '课程学分', '课程类型', '开课学期'],
    support: ['课程代码', '毕业要求', '支撑强度'],
    runtime: ['日期', 'AI课ID', '课程名称', '教师', '课程类型', 'AI应用', '使用次数', '使用小时', '覆盖学生标识', '使用学生标识', '覆盖班级', '使用班级', '资源标识', '解析字符数'],
    learning: ['日期', '学生标识', '学生姓名', '学习方案', '学习小时', 'AI对话次数', '作答数', '答对数', '完成知识点数', '知识点'],
  }

  const defaultFilters = () => ({ first: '', second: '', search: '', app: '', series: 'uses', sort: 'uses', from: '', to: '' })

  function readStore() {
    try {
      const state = JSON.parse(localStorage.getItem(key) || '{}')
      return {
        plans: Array.isArray(state.plans) ? state.plans : [],
        support: Array.isArray(state.support) ? state.support : [],
        history: Array.isArray(state.history) ? state.history : [],
        runtime: Array.isArray(state.runtime) ? state.runtime : [],
        learning: Array.isArray(state.learning) ? state.learning : [],
      }
    } catch {
      return { plans: [], support: [], history: [], runtime: [], learning: [] }
    }
  }

  class DecisionReports extends HTMLElement {
    #context = null
    #page = 'overview'
    #mode = 0
    #currentVersion = ''
    #stage = 'result'
    #section = ''
    #dialog = null
    #selected = []
    #comparison = null
    #snapshot = null
    #state = readStore()
    #filters = defaultFilters()
    #number = 1
    #cross = null
    #defaultLearning = null
    #visiblePairs = []
    #notice = ''
    #charts = []
    #observer = null

    set context(value) {
      this.#context = value
      this.#cross = null
      this.#defaultLearning = null
      this.#render()
    }

    set page(value) {
      if (!pages.has(value) || this.#page === value) return
      this.#page = value
      this.#mode = 0
      this.#stage = 'result'
      this.#section = ''
      this.#dialog = null
      this.#filters = defaultFilters()
      this.#number = 1
      this.#notice = ''
      this.#snapshot = null
      this.#render()
    }

    set preferredMode(value) {
      const index = modes[this.#page]?.indexOf(value) ?? -1
      if (index < 0 || index === this.#mode) return
      this.#mode = index
      this.#render()
    }

    connectedCallback() {
      this.addEventListener('click', this.#click)
      this.addEventListener('change', this.#change)
      this.addEventListener('submit', this.#submit)
      this.addEventListener('keydown', this.#keydown)
      this.#render()
    }

    disconnectedCallback() {
      this.removeEventListener('click', this.#click)
      this.removeEventListener('change', this.#change)
      this.removeEventListener('submit', this.#submit)
      this.removeEventListener('keydown', this.#keydown)
      this.#disposeCharts()
    }

    #plans() {
      const local = createPlan(this.#context)
      return [local, ...this.#state.plans.filter(plan => plan.version !== local.version)]
    }

    #currentPlan() {
      if (this.#snapshot) return this.#snapshot
      const plans = this.#plans()
      const plan = plans.find(item => item.version === this.#currentVersion) || plans[0]
      const savedSupport = this.#state.support.find(item => item.version === plan.version)?.items
      const support = savedSupport?.length ? savedSupport : (plan.support?.length ? plan.support : deriveInitialSupport(plan))
      return { ...plan, support }
    }

    #learningRecords() {
      if (this.#state.learning.length) return this.#state.learning
      if (!this.#defaultLearning) {
        this.#defaultLearning = deriveInitialLearning(this.#currentPlan(), root.KnowledgeDomainCurriculum)
      }
      return this.#defaultLearning
    }

    #store() {
      try {
        localStorage.setItem(key, JSON.stringify(this.#state))
      } catch {
        this.#notice = '浏览器存储空间不足，本次修改可在当前页面查看。'
      }
    }

    #addHistory(plan, comparison = null) {
      const entry = { page: this.#page, mode: this.#mode, plan, comparison, createdAt: new Date().toISOString() }
      this.#state.history = [entry, ...this.#state.history].slice(0, 30)
      this.#store()
    }

    #paging = list => {
      const size = 10
      const count = Math.max(1, Math.ceil(list.length / size))
      const page = Math.min(count, this.#number)
      const offset = (page - 1) * size
      const control = count > 1 ? `<nav class="dc-pagination" aria-label="分页">
        <button type="button" class="dc-button" data-dc-action="turn" value="${page - 1}" ${page === 1 ? 'disabled' : ''}>上一页</button>
        <span>${page} / ${count} 页 · ${list.length} 条</span>
        <button type="button" class="dc-button" data-dc-action="turn" value="${page + 1}" ${page >= count ? 'disabled' : ''}>下一页</button>
      </nav>` : ''
      return { rows: list.slice(offset, offset + size), offset, control }
    }

    #tabs(items, action, active) {
      return `<nav class="dc-tabs ${action === 'mode' ? 'dc-mode-tabs' : ''}" aria-label="${action === 'mode' ? '分析模式' : '报告章节'}">${items.map(([id, label]) =>
        `<button type="button" data-dc-action="${action}" value="${id}" aria-pressed="${String(id) === String(active)}">${escape(label)}</button>`).join('')}</nav>`
    }

    #validation(plan, summary, versions) {
      const title = this.#page === 'course-diagnosis' ? '课程体系分析' : '培养方案诊断分析'
      const counts = [
        [`${summary.courseCount} 门关联教务课程`, summary.courseCount > 0],
        [`${summary.counts.type} 门课程设置了课程类型`, summary.counts.type === summary.courseCount],
        [`${summary.counts.term} 门课程设置了开课学期`, summary.counts.term === summary.courseCount],
        [`${summary.counts.credit} 门课程设置了学分`, summary.counts.credit === summary.courseCount],
        [summary.coverage === 1 ? '课程与毕业要求关联矩阵已覆盖全部指标' : '课程与毕业要求关联矩阵不完整', summary.coverage === 1],
      ]
      return `<div class="dc-heading"><h2>${title}</h2>${button('历史分析', 'history')}</div><div class="dc-report-scroller">
        ${panel('当前培养方案', `<div class="dc-panel-toolbar"><strong>${escape(plan.name)}</strong><label>切换培养方案 <select data-dc-select="version">${options(versions, plan.version)}</select></label>${button('上传培养方案', 'upload', 'plan')}</div>`)}
        ${panel('课程体系信息校验结果', `<ul class="dc-validation">${counts.map(([label, ready]) =>
          `<li><span class="${ready ? 'is-ready' : 'is-warning'}">${ready ? '已设置' : '待完善'}</span> ${escape(label)}</li>`).join('')}</ul>
          ${summary.courseCount ? button('开始分析', 'run', '', true) : empty('请选择包含课程的培养方案。')}`)}
      </div>`
    }

    #compare(plans) {
      const controls = `<header class="dc-compare-intro">
        <div><h2>培养方案对比分析</h2><p>对比不同版本的课程结构、学分与毕业要求。</p></div>
        ${button('历史分析', 'history')}
      </header>`
      if (this.#comparison) {
        const [first, second] = this.#comparison
        const changes = compare(first, second)
        const firstSummary = summarize(first)
        const secondSummary = summarize(second)
        const describe = (course) => [escape(course.id), escape(course.title), str(course.credit), escape(course.type || '—'), escape(course.term || '—')]
        return controls + `<div class="dc-report-scroller">${panel(`${first.version} 对比 ${second.version}`, metrics([
          ['新增课程', changes.added.length, '门'], ['移除课程', changes.removed.length, '门'], ['调整课程', changes.changed.length, '门'],
          ['课程学分变化', Math.round((secondSummary.credits - firstSummary.credits) * 100) / 100, '分'],
        ]) + button('重选对比方案', 'reset-comparison'))}
        ${panel('结构对比', table(['指标', first.version, second.version], [
          ['培养目标', first.goals.length || '—', second.goals.length || '—'], ['毕业要求', first.requirements.length || '—', second.requirements.length || '—'],
          ['课程数', firstSummary.courseCount, secondSummary.courseCount], ['学分', firstSummary.credits, secondSummary.credits],
        ]))}
        ${panel('新增课程', table(['课程代码', '课程名称', '学分', '课程类型', '开课学期'], changes.added.map(describe)))}
        ${panel('移除课程', table(['课程代码', '课程名称', '学分', '课程类型', '开课学期'], changes.removed.map(describe)))}
        ${panel('调整课程', table(['课程代码', '原课程名称', '调整后名称', '原学分', '调整后学分', '原类型 / 学期', '调整后类型 / 学期'],
          changes.changed.map(({ previous, course }) => [escape(course.id), escape(previous.title), escape(course.title), str(previous.credit), str(course.credit), escape(`${previous.type} / ${previous.term}`), escape(`${course.type} / ${course.term}`)])))}</div>`
      }
      const cards = plans.map(plan => {
        const selected = this.#selected.indexOf(plan.version)
        return `<button type="button" class="dc-compare-option" data-dc-action="select-compare" value="${escape(plan.version)}" aria-pressed="${selected >= 0}" ${selected < 0 && this.#selected.length >= 2 ? 'disabled' : ''}>
          <span class="dc-compare-option-head" aria-hidden="true">
            <svg width="22" height="22" viewBox="0 0 16 16">${root.TalentComparisonIcons?.['file-earmark-text-fill'] || ''}</svg>
            <span class="dc-compare-check">${selected >= 0 ? selected + 1 : ''}</span>
          </span>
          <strong>${escape(plan.version)}</strong><span>${plan.courses.length} 门课程</span></button>`
      }).join('')
      return controls + `<div class="dc-report-scroller"><section class="dc-panel dc-comparison-selection">
        <header class="dc-comparison-toolbar"><h3>请选择要对比的培养方案（${this.#selected.length}/2）</h3>${button('上传培养方案', 'upload', 'plan')}</header>
        <div class="dc-compare-options">${cards}</div>
        <footer class="dc-comparison-footer"><span>已选择 <strong>${this.#selected.length}</strong> 个方案，按选择顺序进行对比。</span>
          <div>${button('取消全部', 'clear-compare')}<button class="dc-button is-primary" type="button" data-dc-action="compare" ${this.#selected.length === 2 ? '' : 'disabled'}>开始分析对比</button></div>
        </footer>
      </section></div>`
    }

    #courseCross(plan, summary, versions) {
      const curriculum = root.KnowledgeDomainCurriculum
      const needsCross = !this.#cross || this.#cross.version !== plan.version
      if (needsCross) this.#cross = { version: plan.version, ...crossAnalyze(plan, curriculum, summary.support) }
      const cross = this.#cross
      const filtered = cross.pairs.filter(pair =>
        (!this.#filters.first || pair.first.id === this.#filters.first || pair.second.id === this.#filters.first) &&
        (!this.#filters.second || pair.first.id === this.#filters.second || pair.second.id === this.#filters.second))
      const shown = this.#paging(filtered)
      this.#visiblePairs = shown.rows
      const ranked = cross.pairs.filter(pair => pair.score > 0).slice(0, 12)
      const displaySummary = cross.pairs.filter(pair => pair.similarity !== null)
      const meanIndicators = cross.pairs.length ? cross.pairs.reduce((sum, pair) => sum + pair.commonRequirements.length, 0) / cross.pairs.length : 0
      const courseOptions = plan.courses.map(course => ({ value: course.id, label: course.title }))
      const statGroups = [
        [['分析课程总数', plan.courses.length, '门'], ['开设知识图谱课程', cross.graphCourseCount, '门']],
        [['课程衔接关系', cross.relationCount, '条'], ['相似课程对（>0.5）', displaySummary.length ? displaySummary.filter(pair => pair.similarity > 0.5).length : null, '组']],
        [['平均共同支撑毕业要求指标点', summary.support.size ? Math.round(meanIndicators * 100) / 100 : null, '项']],
      ]
      return `<header class="dc-cross-toolbar">
        <label>培养方案版本 <select data-dc-select="version">${options(versions, plan.version)}</select></label>
        <p>基于课程图谱和已录入的支撑矩阵分析。${button('重新分析', 'run')}</p>
      </header>
        <div class="dc-report-scroller"><div class="dc-cross-stats">${statGroups.map(group => `<div>${metrics(group)}</div>`).join('')}</div>
        <section class="dc-cross-insight"><h2>专业分析</h2><p>${cross.graphCourseCount} 门课程已关联知识图谱。知识点相似度依据可用的课程图谱计算，课程衔接关系来自课程知识建议稿。</p></section>
        ${panel('课程交叉关系', relationsChart(ranked))}
        <div class="dc-split">${panel('课程相似度分析', intersectionChart(ranked, 'similarity'))}
          ${panel('课程-毕业要求指标点交叉分析', intersectionChart(ranked, 'requirements'))}</div>
        ${panel('课程交叉分析明细', `<div class="dc-panel-toolbar">
          <label>课程A <select data-dc-select="first">${options(courseOptions, this.#filters.first, '全部')}</select></label>
          <label>课程B <select data-dc-select="second">${options(courseOptions, this.#filters.second, '全部')}</select></label>${button('清空', 'reset-filters')}</div>
          ${table(['序号', '课程A', '课程B', '知识点相似度', '课程关系', '共同支撑毕业要求指标点', '交叉综合评分(100)', '操作'], shown.rows.map((pair, index) => [
            shown.offset + index + 1, escape(pair.first.title), escape(pair.second.title), pair.similarity === null ? '—' : pct(pair.similarity),
            pair.relations.length || '—', summary.support.size ? pair.commonRequirements.length : '—', str(pair.score), button('查看', 'cross-detail', index),
          ]), '暂无符合筛选条件的课程对')}${shown.control}`)}
      </div>`
    }

    #heading(plan, course) {
      const heading = course ? '培养方案课程体系智能评析报告' : '培养方案智能评析报告'
      const description = course
        ? '基于课程体系数据，对本专业课程设置进行多维度智能化诊断。'
        : '基于培养目标、毕业要求及课程结构数据，对本专业人才培养方案进行多维度智能化分析。'
      const action = (text, id, icon) => `<button type="button" class="dc-button dc-title-action" data-dc-action="${id}">
        <svg width="15" height="15" viewBox="0 0 16 16" aria-hidden="true">${root.TalentComparisonIcons?.[icon] || ''}</svg>${text}</button>`
      return `<header class="dc-heading dc-report-titlebar"><div>
        <div class="dc-report-titleline"><h2>【${escape(plan.version)}】${escape(plan.name)}${heading}</h2>${action('历史分析', 'history', 'arrow-left-right')}</div>
        <p>${description}</p>
      </div>${action('重选方案分析', 'select', 'arrow-repeat')}</header>`
    }

    #hasAttainment(version) {
      try {
        const saved = JSON.parse(localStorage.getItem('major-construction.decision-attainment.v1') || '{}')
        return Array.isArray(saved[version]) && saved[version].length > 0
      } catch {
        return false
      }
    }

    #report(plan, summary, versions) {
      const heading = this.#tabs(modes[this.#page].map((label, index) => [index, label]), 'mode', this.#mode)
      if (this.#page === 'plan-analysis' && this.#mode === 1) return heading + this.#compare(this.#plans())
      if (this.#page === 'course-diagnosis' && this.#mode === 1) return heading + this.#courseCross(plan, summary, versions)
      if (this.#stage === 'select') return heading + this.#validation(plan, summary, versions)
      const course = this.#page === 'course-diagnosis'
      const sections = course ? courseSections : planSections
      const bodyHtml = course
        ? courseReport(plan, summary)
        : planReport(plan, summary, { curriculum: root.KnowledgeDomainCurriculum, hasAttainment: this.#hasAttainment(plan.version) })
      return heading + this.#heading(plan, course) + this.#tabs(sections, 'section', this.#section || sections[0][0]) +
        `<div class="dc-report-scroller">${bodyHtml}</div>`
    }

    #dialogHtml() {
      if (!this.#dialog) return ''
      const { type, name, detail } = this.#dialog
      let content = detail || ''
      if (type === 'history') {
        const records = this.#state.history.map((item, index) => ({ item, index }))
          .filter(({ item }) => item.page === this.#page && item.mode === this.#mode)
        content = records.length ? `<ul class="dc-history">${records.map(({ item, index }) =>
          `<li>${button(`${item.plan.version} · ${new Date(item.createdAt).toLocaleString('zh-CN')}`, 'restore', index)}</li>`).join('')}</ul>` : empty('暂无历史分析。完成一次分析后，可以在这里查看。')
      }
      if (type === 'upload') {
        const label = { plan: '培养方案课程表', support: '课程支撑矩阵', runtime: '课程运行记录', learning: '学生学习记录' }[name]
        content = `<form data-dc-import="${name}">
          <p>上传 XLSX 或 CSV。${name === 'plan' ? '请填写方案版本和课程表。' : '请使用下方模板中的表头。'}</p>
          ${name === 'plan' ? '<label>培养方案版本 <input name="version" required placeholder="例如 2025版"></label>' : ''}
          <label>${label} <input name="file" type="file" accept=".xlsx,.xls,.csv" required></label>
          <p>${button('下载表头模板', 'template', name)}</p><p role="status" class="dc-import-status"></p>
          <button type="submit" class="dc-button is-primary">导入</button>
        </form>`
      }
      return `<div class="dc-dialog-cover"><section class="dc-dialog" role="dialog" aria-labelledby="dc-report-dialog-title"><header><h3 id="dc-report-dialog-title">${escape(this.#dialog.title)}</h3>${button('关闭', 'close')}</header>${content}</section></div>`
    }

    #render(scroll = false) {
      if (!this.isConnected || !this.#context) return
      const top = scroll ? this.querySelector('.dc-report-scroller')?.scrollTop || 0 : 0
      const plan = this.#currentPlan()
      const summary = summarize(plan)
      const versions = this.#plans().map(item => ({ value: item.version, label: item.version }))
      this.dataset.reportPage = this.#page
      if (this.#page === 'plan-analysis' || this.#page === 'course-diagnosis') {
        const course = this.#page === 'course-diagnosis'
        this.dataset.reportLayout = this.#mode === 1
          ? (course ? 'course-cross' : 'plan-comparison')
          : (this.#stage === 'select' ? 'analysis-selection' : (course ? 'course-diagnosis' : 'plan-diagnosis'))
      } else {
        delete this.dataset.reportLayout
      }
      let body = ''
      if (this.#page === 'overview') body = root.DecisionOverviewView(plan, summary, root.KnowledgeDomainCurriculum, versions)
      else if (this.#page === 'ai-course') body = runtime(plan, this.#state.runtime, this.#filters)
      else if (this.#page === 'runtime-monitor') body = learning(this.#learningRecords(), this.#filters, this.#paging)
      else body = this.#report(plan, summary, versions)
      this.#disposeCharts()
      this.innerHTML = body + (this.#notice ? `<p class="dc-notice" role="status">${escape(this.#notice)}</p>` : '') + this.#dialogHtml()
      const scroller = this.querySelector('.dc-report-scroller')
      if (scroller) {
        scroller.scrollTop = top
        const sectionTabs = [...this.querySelectorAll('[data-dc-action="section"]')]
        if (sectionTabs.length) {
          scroller.addEventListener('scroll', () => {
            const baseTop = scroller.getBoundingClientRect().top + 88
            let activeId = sectionTabs[0].value
            for (const tab of sectionTabs) {
              const target = scroller.querySelector(`[data-dc-section="${tab.value}"]`)
              if (target && target.getBoundingClientRect().top <= baseTop) activeId = tab.value
            }
            if (activeId !== this.#section) {
              this.#section = activeId
              for (const tab of sectionTabs) tab.setAttribute('aria-pressed', String(tab.value === activeId))
            }
          }, { passive: true })
        }
      }
      if (this.#dialog) this.querySelector('[data-dc-action="close"]')?.focus({ preventScroll: true })
      if (root.echarts && this.querySelector('[data-dc-chart]')) {
        this.#observer = new ResizeObserver(() => this.#charts.forEach(chart => chart.resize()))
        for (const element of this.querySelectorAll('[data-dc-chart]')) {
          const setup = JSON.parse(element.dataset.dcChart)
          element.replaceChildren()
          const chart = root.echarts.init(element)
          chart.setOption({ animation: false, color: ['#476be2'], ...setup })
          this.#charts.push(chart)
          this.#observer.observe(element)
        }
      }
    }

    #disposeCharts() {
      this.#observer?.disconnect()
      this.#observer = null
      for (const chart of this.#charts) chart.dispose()
      this.#charts = []
    }

    #openDetail(title, detail) {
      this.#dialog = { type: 'detail', title, detail }
      this.#render(true)
    }

    #change = event => {
      const field = event.target.dataset.dcSelect
      if (!field) return
      if (field === 'version') {
        this.#currentVersion = event.target.value
        this.#snapshot = null
        this.#cross = null
      } else {
        this.#filters[field] = event.target.value
      }
      this.#number = 1
      this.#render(true)
      this.querySelector(`[data-dc-select="${field}"]`)?.focus({ preventScroll: true })
    }

    #submit = async event => {
      if (event.target.matches('[data-dc-search]')) {
        event.preventDefault()
        this.#filters.search = new FormData(event.target).get('keyword').trim()
        this.#render(true)
        this.querySelector('[name="keyword"]')?.focus({ preventScroll: true })
        return
      }
      const type = event.target.dataset.dcImport
      if (!type) return
      event.preventDefault()
      const form = event.target
      const submit = form.querySelector('[type="submit"]')
      const status = form.querySelector('[role="status"]')
      submit.disabled = true
      try {
        const file = form.elements.file.files[0]
        const workbook = root.XLSX.read(await file.arrayBuffer(), { type: 'array', raw: true, cellDates: true })
        const rows = root.XLSX.utils.sheet_to_json(workbook.Sheets[workbook.SheetNames[0]], { defval: '', raw: true })
        if (!this.isConnected) return
        this.#import(type, rows, form.elements.version?.value.trim())
        this.#dialog = null
        this.#render(true)
      } catch (error) {
        status.textContent = error.message || '文件导入失败，请检查表头和数据。'
        submit.disabled = false
      }
    }

    #import(type, rows, version) {
      if (type === 'plan') {
        if (!version || this.#plans().some(plan => plan.version === version)) throw new Error('请输入未使用的培养方案版本。')
        const courses = rows.flatMap(row => row['课程代码'] && row['课程名称']
          ? [[...importHeaders.plan.map(column => String(row[column] ?? '').trim())]] : [])
        if (!courses.length || new Set(courses.map(row => row[0])).size !== courses.length) throw new Error('需要填写课程代码和名称，课程代码须唯一。')
        this.#state.plans.push(createPlan({ version, name: this.#context.name, courses, requirements: [], goals: [] }))
      } else if (type === 'support') {
        const plan = this.#currentPlan()
        const codes = new Set(requirementColumns(plan).map(item => item.code))
        const courseIds = new Set(plan.courses.map(course => course.id))
        const items = rows.map(row => ({ courseId: String(row['课程代码'] || '').trim(), code: String(row['毕业要求'] || '').trim(), strength: String(row['支撑强度']).trim().toUpperCase() }))
        if (!items.length || items.some(item => !courseIds.has(item.courseId) || !codes.has(item.code) || !['H', 'M', 'L'].includes(item.strength))) {
          throw new Error('请核对课程代码、毕业要求编号和支撑强度（H、M、L）。')
        }
        this.#state.support = [...this.#state.support.filter(item => item.version !== plan.version), { version: plan.version, items }]
        this.#snapshot = null
        this.#cross = null
      } else if (type === 'runtime' || type === 'learning') {
        const records = type === 'runtime' ? importRuntime(rows) : importLearning(rows)
        if (!records.length || records.length !== rows.length) throw new Error('每行须填写日期和名称，日期格式为 YYYY-MM-DD。')
        this.#state[type] = records
        this.#filters.from = ''
        this.#filters.to = ''
      }
      this.#notice = '数据已导入。'
      this.#store()
    }

    #download(type) {
      const url = URL.createObjectURL(new Blob(['\ufeff', importHeaders[type].join(','), '\r\n'], { type: 'text/csv;charset=utf-8' }))
      const link = document.createElement('a')
      link.href = url
      link.download = '导入模板.csv'
      link.click()
      setTimeout(() => URL.revokeObjectURL(url), 1000)
    }

    #keydown = event => {
      if (event.key === 'Escape' && this.#dialog) {
        event.preventDefault()
        this.#dialog = null
        this.#render(true)
      }
    }

    #click = event => {
      const node = event.target.closest('[data-dc-action]')
      if (!node || node.disabled) return
      const action = node.dataset.dcAction
      const id = node.value
      if (action === 'section') {
        this.#section = id
        for (const tab of this.querySelectorAll('[data-dc-action="section"]')) tab.setAttribute('aria-pressed', String(tab.value === id))
        const container = this.querySelector('.dc-report-scroller')
        const section = container.querySelector(`[data-dc-section="${id}"]`)
        if (section) container.scrollTop += section.getBoundingClientRect().top - container.getBoundingClientRect().top
        return
      }
      if (action === 'template') return this.#download(id)
      if (action === 'rubric') {
        return this.#openDetail('培养目标六维评分标准', table(['评价维度', '满分', '核查要点'], [
          ['定位契合度', '10 分', '培养目标与区域产业布局、行业职业面向及学校应用型办学定位的一致程度'],
          ['目标表述可测性', '10 分', '是否采用清晰的行为动词与可观测工程场景，便于毕业后 5 年跟踪评价'],
          ['目标结构合理性', '10 分', '目标条数适中（建议 4～8 条或清晰分层），边界明确无明显重叠'],
          ['与毕业要求对齐度', '10 分', '目标与毕业要求支撑矩阵覆盖率及单项培养目标获得的有效支撑条数'],
          ['覆盖完整性', '10 分', '是否完整涵盖价值素养、基础理论知识、工程实践能力与终身发展四维'],
          ['特色与前沿体现', '10 分', '是否体现智能建造、数字孪生、BIM、建筑机器人及智慧运维等前沿趋势'],
        ]))
      }
      if (action === 'cross-detail') {
        const pair = this.#visiblePairs[Number(id)]
        return this.#openDetail(`${pair.first.title} 与 ${pair.second.title}`, `
          <p>知识点相似度 ${pair.similarity === null ? '—' : pct(pair.similarity)}，交叉综合评分 ${str(pair.score)}。</p>
          <h4>共同知识点</h4><p>${escape(pair.commonPoints.join('、') || '暂无已关联知识点')}</p>
          <h4>课程衔接关系</h4>${table(['衔接类型', '课程知识点', '依据'], pair.relations.map(row => [escape(row.label), escape(`${row.from[1]} → ${row.to[1]}`), escape(row.reason)]))}
          <h4>共同支撑毕业要求指标点</h4><p>${escape(pair.commonRequirements.join('、') || '暂无已录入的共同指标')}</p>`)
      }
      if (action === 'runtime-detail') {
        const rows = this.#state.runtime.filter(row => (row.courseId || row.course) === id)
        const name = rows[0]?.course || this.#currentPlan().courses.find(course => course.id === id)?.ai || 'AI课程'
        return this.#openDetail(name, table(['日期', 'AI应用', '使用次数', '使用时长（小时）'], rows.map(row => [escape(row.day), escape(row.app || '—'), row.uses, row.hours]), '暂无运行记录'))
      }
      if (action === 'learning-detail') {
        const rows = this.#learningRecords()
          .filter(row => (row.studentId || row.student) === id)
          .filter(row => (!this.#filters.from || row.day >= this.#filters.from) && (!this.#filters.to || row.day <= this.#filters.to))
          .sort((a, b) => b.day.localeCompare(a.day))
        return this.#openDetail(rows[0]?.student || '学习明细', table(['日期', '学习方案', '知识点', '作答', '学习时长（小时）', 'AI对话次数'],
          rows.map(row => [escape(row.day), escape(row.plan || '—'), escape(row.topic || '—'), row.answered, row.hours, row.chat])))
      }
      if (action === 'mode') {
        this.#mode = Number(id)
        this.#section = ''
        this.#snapshot = null
        this.#stage = 'result'
      } else if (action === 'select') {
        this.#stage = 'select'
        this.#snapshot = null
      } else if (action === 'run') {
        this.#snapshot = null
        this.#cross = null
        this.#stage = 'result'
        this.#section = ''
        this.#addHistory(this.#currentPlan())
      } else if (action === 'history') {
        this.#dialog = { type: 'history', title: '历史分析' }
      } else if (action === 'restore') {
        const entry = this.#state.history[Number(id)]
        this.#mode = entry.mode
        this.#snapshot = entry.plan
        this.#comparison = entry.comparison
        this.#stage = 'result'
        this.#dialog = null
        this.#cross = null
      } else if (action === 'select-compare') {
        this.#selected = this.#selected.includes(id) ? this.#selected.filter(item => item !== id) : [...this.#selected, id]
      } else if (action === 'clear-compare' || action === 'reset-comparison') {
        this.#selected = []
        this.#comparison = null
      } else if (action === 'compare') {
        this.#comparison = this.#selected.map(version => this.#plans().find(plan => plan.version === version))
        this.#addHistory(this.#comparison[0], this.#comparison)
      } else if (action === 'upload') {
        this.#dialog = { type: 'upload', title: '导入数据', name: id }
      } else if (action === 'close') {
        this.#dialog = null
      } else if (action === 'turn') {
        this.#number = Number(id)
      } else if (action === 'reset-filters') {
        this.#filters = defaultFilters()
        this.#number = 1
      }
      this.#render(['upload', 'history', 'close', 'turn', 'reset-filters'].includes(action))
    }
  }

  root.DecisionReportPages = pages
  customElements.define('decision-reports', DecisionReports)
})(globalThis)
