import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs/promises'

import '../src/graduate-analysis/data.js'
import '../src/graduate-analysis/model.js'
import '../src/results-home/graduate-analysis.js'

const api = globalThis.ResultsGraduateAnalysis
const data = globalThis.GraduateAnalysisData

test('places 毕业分析 immediately after 产教模型 and before 课程体系 in both entries', async () => {
  const [appVue, staticHtml] = await Promise.all([
    fs.readFile(new URL('../src/App.vue', import.meta.url), 'utf8'),
    fs.readFile(new URL('../index.html', import.meta.url), 'utf8'),
  ])

  const vueNav = appVue.match(/const resultsPortalNav = \[([\s\S]*?)\]/)?.[1] ?? ''
  const vueIndustry = vueNav.indexOf("label: '产教模型'")
  const vueGrad = vueNav.indexOf("label: '毕业分析'")
  const vueCourse = vueNav.indexOf("label: '课程体系'")
  assert.ok(vueIndustry >= 0 && vueGrad > vueIndustry && vueCourse > vueGrad)

  const staticNav = staticHtml.match(/const resultsPortalNav = \[([\s\S]*?)\]/)?.[1] ?? ''
  const staticIndustry = staticNav.indexOf("'产教模型'")
  const staticGrad = staticNav.indexOf("'毕业分析'")
  const staticCourse = staticNav.indexOf("'课程体系'")
  assert.ok(staticIndustry >= 0 && staticGrad > staticIndustry && staticCourse > staticGrad)
})

test('wires results-graduate-analysis across Vue, static HTML, CSS, editor, and future center', async () => {
  const [appVue, staticHtml, stylesCss, vueComp, editorJs, futureCss, viteConfig] = await Promise.all([
    fs.readFile(new URL('../src/App.vue', import.meta.url), 'utf8'),
    fs.readFile(new URL('../index.html', import.meta.url), 'utf8'),
    fs.readFile(new URL('../src/styles.css', import.meta.url), 'utf8'),
    fs.readFile(new URL('../src/components/ResultsGraduateAnalysis.vue', import.meta.url), 'utf8'),
    fs.readFile(new URL('../src/results-home/editor.js', import.meta.url), 'utf8'),
    fs.readFile(new URL('../src/results-home/future-center.css', import.meta.url), 'utf8'),
    fs.readFile(new URL('../vite.config.ts', import.meta.url), 'utf8'),
  ])

  assert.match(appVue, /import ResultsGraduateAnalysis from '\.\/components\/ResultsGraduateAnalysis\.vue'/)
  assert.match(appVue, /<ResultsGraduateAnalysis v-else-if="activeResultsPortalTab === '毕业分析'" \/>/)
  assert.match(staticHtml, /\.\/src\/results-home\/graduate-analysis\.js/)
  assert.match(staticHtml, /activeStaticResultsTab === '毕业分析' \? staticGraduateAnalysisBody\(\) : ''/)
  assert.match(stylesCss, /@import '\.\/results-home\/graduate-analysis\.css';/)
  assert.match(vueComp, /results-graduate-analysis/)
  assert.match(vueComp, /static-region-city-geo\.js/)
  assert.match(editorJs, /results-graduate-host/)
  assert.match(editorJs, /results-graduate-analysis/)
  assert.match(futureCss, /> \.results-graduate-host/)
  assert.match(futureCss, /> results-graduate-analysis/)
  assert.match(viteConfig, /results-graduate-analysis/)
})

test('computes accurate all-cohort and 2026 view model metrics without fabricating missing denominators', () => {
  assert.ok(api && typeof api.createViewModel === 'function')

  const allVm = api.createViewModel(data, 'all')
  assert.equal(allVm.study.admitted, 188)
  assert.equal(allVm.study.schoolCount, 51)
  assert.equal(allVm.summary.totalRaw, 371)
  assert.equal(allVm.summary.employmentCount, 231)
  assert.equal(allVm.summary.uniqueEmployers.total, 173)
  assert.equal(allVm.summary.innerRate?.toFixed(1), '55.4')
  assert.equal(allVm.coveredCities, 11)
  assert.equal(allVm.mentors.total, 38)
  assert.ok(allVm.notableUniversities.length > 0)
  assert.ok(allVm.notableUniversities.some(u => u.name === '清华大学'))
  assert.ok(allVm.threeYearStudyGrowthPct != null && Math.abs(allVm.threeYearStudyGrowthPct - ((74 - 47) / 47) * 100) < 0.01)

  const featured = allVm.featuredEmployers('all', 8)
  assert.equal(featured.length, 8)
  for (const emp of featured) {
    assert.ok(!/家教|放牧|农田|农作物|助教/.test(emp.name), `unexpected flexible record: ${emp.name}`)
  }

  const techOnly = allVm.featuredEmployers('科技与软件企业', 8)
  assert.ok(techOnly.length > 0)
  assert.ok(techOnly.every(emp => emp.category === '科技与软件企业'))

  const vm2026 = api.createViewModel(data, '2026')
  assert.equal(vm2026.study.admitted, 74)
  assert.equal(vm2026.study.studyRate, null)
})

test('uses formal business copy and enforces viewport-lock scroll containment', async () => {
  const [js, css, vue] = await Promise.all([
    fs.readFile(new URL('../src/results-home/graduate-analysis.js', import.meta.url), 'utf8'),
    fs.readFile(new URL('../src/results-home/graduate-analysis.css', import.meta.url), 'utf8'),
    fs.readFile(new URL('../src/components/ResultsGraduateAnalysis.vue', import.meta.url), 'utf8'),
  ])

  for (const content of [js, css, vue]) {
    assert.doesNotMatch(content, /演示|模拟数据|示例数据|测试数据|无演示样本|\bdemo\b/i)
  }

  assert.match(css, /\.rga-scroll\s*\{[\s\S]*overflow-y:\s*auto;[\s\S]*overscroll-behavior:\s*contain;/)
  assert.match(css, /\.results-graduate-host\s*\{[\s\S]*overflow:\s*hidden;/)
  assert.match(css, /results-graduate-analysis\s*\{[\s\S]*overflow:\s*hidden;/)
})
