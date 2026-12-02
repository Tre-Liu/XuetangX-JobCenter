;(function registerPortraitRecommendedCourses(root) {
  const escape = value => String(value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char])

  const render = jobId => {
    const courses = root.PortraitRecommendedCourseData?.get(jobId) ?? []
    const heading = '<h3>推荐课程</h3>'
    if (!courses.length) return `${heading}<p class="portrait-course-empty">暂无推荐课程</p>`
    const tags = courses.map(name => `<li>${escape(name)}</li>`).join('')
    return `${heading}<ul class="portrait-course-tags" role="list" aria-label="根据岗位任务拟定的课程建议，待核验" title="根据岗位任务拟定，待核验">${tags}</ul>`
  }

  root.PortraitRecommendedCourses = { render }
})(globalThis)
