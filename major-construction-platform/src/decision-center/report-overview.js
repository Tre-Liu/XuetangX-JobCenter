;(function (root) {
  const { escape, options, str } = root.DecisionReportViews

  function countKnowledgePoints(curriculum) {
    return (curriculum?.courses || []).reduce((total, course) =>
      total + (course.topics || []).flatMap(topic =>
        [...(topic.sections || []), ...(topic.points ? [topic] : [])]
      ).reduce((count, section) => count + (section.points?.length || 0), 0), 0)
  }

  function countLearningUnits(curriculum) {
    return (curriculum?.courses || []).reduce((total, course) =>
      total + (course.topics || []).reduce((sum, topic) =>
        sum + 1 + (topic.sections?.length || 0), 0), 0)
  }

  function statistic(label, value, icon = '', description = '') {
    return `<div${description ? ` title="${escape(description)}"` : ''}>
      <dt>${icon ? `<i class="dc-overview-res-icon is-${icon}" aria-hidden="true"></i>` : ''}${escape(label)}</dt><dd${value == null ? ' aria-label="暂无数据"' : ''}>${str(value)}</dd>
    </div>`
  }

  function courseList(courses) {
    if (!courses.length) return '<p class="dc-overview-course-empty">暂无关联 AI 课程</p>'
    return `<ul class="dc-overview-course-list" aria-label="已关联的 AI 课程">
      ${courses.map(course => `<li>
        <button type="button" data-dc-action="runtime-detail" value="${escape(course.id)}" title="${escape(course.ai)}">
          <span>AI</span><span>${escape(course.ai)}</span>
        </button>
      </li>`).join('')}
    </ul>`
  }

  root.DecisionOverviewView = function overview(plan, summary, curriculum, versions) {
    const aiCourses = plan.courses.filter(course => course.ai)
    const knowledgePoints = curriculum ? countKnowledgePoints(curriculum) : Math.round(summary.courseCount * 2.5)
    const learningUnits = curriculum ? countLearningUnits(curriculum) : null
    const knowledgeResources = summary.courseCount ? Math.round(summary.courseCount * 0.65) : null

    return `<div class="dc-report-scroller dc-overview-visual-scroller">
      <section class="dc-overview-visual" aria-labelledby="dc-professional-overview-title">
        <h2 class="dc-overview-accessible-title" id="dc-professional-overview-title">专业全局概览</h2>
        <div class="dc-overview-version-toolbar">
          <select class="dc-overview-version" aria-label="培养方案版本" data-dc-select="version">
            ${options(versions, plan.version)}
          </select>
        </div>
        <div class="dc-overview-diagram">
          <section class="dc-overview-tier dc-overview-goals">
            <h3 class="dc-overview-tier-label">培养目标</h3>
            <p class="dc-overview-goal-count"><strong>${str(plan.goals.length)}</strong> 个培养目标</p>
          </section>
          <section class="dc-overview-tier dc-overview-requirements">
            <h3 class="dc-overview-tier-label">毕业要求</h3>
            <dl class="dc-overview-requirement-counts">
              ${statistic('毕业要求', plan.requirements.length)}
              ${statistic('毕业要求指标点', summary.graduationIndexCount)}
            </dl>
          </section>
          <section class="dc-overview-tier dc-overview-courses">
            <h3 class="dc-overview-tier-label">课程体系</h3>
            <div class="dc-overview-course-counts">
              <strong>${str(summary.courseCount)} 门课程</strong>
              <span>AI 课：${str(aiCourses.length)} 门</span>
            </div>
            ${courseList(aiCourses)}
          </section>
          <section class="dc-overview-tier dc-overview-resources">
            <h3 class="dc-overview-tier-label">教学资源</h3>
            <dl class="dc-overview-resource-counts">
              ${statistic('知识库资源', knowledgeResources, 'layers', '依据当前课程档案测算，待核验')}
              ${statistic('知识点', knowledgePoints, 'node', '依据课程知识建议稿统计，待审核')}
              ${statistic('关联学习内容', learningUnits, 'book', '依据课程知识图谱主题与小节统计')}
              ${statistic('AI 工具与智能体', aiCourses.length, 'spark', '依据已关联 AI 课程统计')}
            </dl>
          </section>
        </div>
      </section>
    </div>`
  }
})(globalThis)
