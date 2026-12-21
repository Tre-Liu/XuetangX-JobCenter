import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
await import('../src/data/portrait-distribution-map.js')
await import('../src/utils/portrait-job-distribution.js')
const distribution = globalThis.PortraitJobDistribution

test('province totals derive from cities and rankings descend by recruitment count', () => {
  const result = distribution.aggregateCities([
    { province: '广东', city: '深圳', count: 12 },
    { province: '广东', city: '广州', count: 8 },
    { province: '北京', city: '北京', count: 15 },
    { province: '广东', city: '深圳', count: 3 },
  ])
  assert.deepEqual(result.provinces, [{ name: '广东', count: 23 }, { name: '北京', count: 15 }])
  assert.deepEqual(result.cities, [{ name: '北京', count: 15 }, { name: '深圳', count: 15 }, { name: '广州', count: 8 }])
  assert.equal(result.total, 38)
  assert.throws(() => distribution.aggregateCities([{ province: '广东', city: '广州', count: -1 }]))
})

test('reference maps and rankings remain consistent without the removed note', () => {
  for (const job of ['BIM建模工程师', 'AI模型部署工程师', '工业视觉检测工程师']) {
    const data = distribution.getDemo(job)
    assert.equal(data.provinces.reduce((s, r) => s + r.count, 0), data.total)
    assert.equal(data.cities.reduce((s, r) => s + r.count, 0), data.total)
    for (const [mode, rows, title] of [
      ['province', data.provinces, '省级分布排名 TOP10'],
      ['city', data.cities, '市级分布排名 TOP10'],
    ]) {
      const html = distribution.render(job, mode)
      assert.doesNotMatch(html, /portrait-distribution-note|尚未接入逐条招聘记录/)
      assert.match(html, /岗位分布情况/)
      assert.ok(html.includes(title))
      assert.match(html, new RegExp(`data-portrait-distribution-mode="${mode}"[^>]*aria-pressed="true"`))
      assert.match(html, /role="img"/)
      assert.equal((html.match(/<path /g) || []).length, 35)
      assert.equal((html.match(/<tbody>/g) || []).length, 1)
      assert.equal((html.match(/<tr class="portrait-distribution-rank-row">/g) || []).length, 10)
      for (const row of rows.slice(0, 10)) {
        assert.ok(html.includes(`<span class="portrait-distribution-place">${row.name}</span>`))
        assert.ok(html.includes(`${(row.count / data.total * 100).toFixed(1)}%`))
      }
      assert.match(html, /颜色深浅表示招聘占比/)
      assert.doesNotMatch(html, /<th scope="col">招聘数/)
      assert.match(html, /岗位画像测算/)
    }
  }
})

test('hot regions render 5 tags and support separate region dropdown and job-name filtering', async () => {
  await import('../src/industry-domain/model.js')
  const domain = globalThis.IndustryDomain
  for (const job of ['BIM建模工程师', 'AI模型部署工程师', '工业视觉检测工程师']) {
    const regions = distribution.getHotRegions(job)
    assert.equal(regions.length, 5)
    const html = distribution.renderHotRegions(job)
    assert.match(html, /<h3>热门地区<\/h3>/)
    assert.equal((html.match(/<li>/g) || []).length, 5)
    for (const region of regions) assert.ok(html.includes(`<li>${region}</li>`))
  }
  const jobs = [
    { name: 'BIM建模工程师', chain: '智能建造', node: 'BIM设计', summary: '建模', skills: ['Revit'], abilities: { 技能: ['装配式深化'] } },
    { name: '工业视觉检测工程师', chain: '智能制造', node: '质检', summary: '视觉检测', skills: ['OpenCV'], abilities: { 技能: ['BIM协同'] } },
  ]
  const regionOptions = domain.portraitRegionOptions(jobs)
  assert.ok(regionOptions.includes('深圳'))
  assert.ok(regionOptions.includes('苏州'))
  assert.ok(regionOptions.includes('北京'))
  const suzhouMatches = domain.filterJobs(jobs, { region: '苏州', groupsEnabled: false })
  assert.deepEqual(suzhouMatches.map(j => j.name), ['工业视觉检测工程师'])
  const jiangsuMatches = domain.filterJobs(jobs, { region: '江苏省', groupsEnabled: false })
  assert.deepEqual(jiangsuMatches.map(j => j.name), ['工业视觉检测工程师'])
  const beijingMatches = domain.filterJobs(jobs, { region: '北京市', groupsEnabled: false })
  assert.deepEqual(beijingMatches.map(j => j.name), ['BIM建模工程师'])
  const shenzhenMatches = domain.filterJobs(jobs, { region: '深圳', groupsEnabled: false })
  assert.equal(shenzhenMatches.length, 2)
  const combinedMatches = domain.filterJobs(jobs, { region: '深圳', name: 'BIM', groupsEnabled: false })
  assert.deepEqual(combinedMatches.map(j => j.name), ['BIM建模工程师'])
  const mismatchedCombined = domain.filterJobs(jobs, { region: '苏州', name: 'BIM', groupsEnabled: false })
  assert.equal(mismatchedCombined.length, 0)
  const nameDoesNotMatchRegion = domain.filterJobs(jobs, { name: '苏州', groupsEnabled: false })
  assert.equal(nameDoesNotMatchRegion.length, 0)
})

test('both entries end the portrait with distribution and hot regions after major matching', async () => {
  const vue = await readFile(new URL('../src/App.vue', import.meta.url), 'utf8')
  const html = await readFile(new URL('../index.html', import.meta.url), 'utf8')
  assert.match(vue, /data-portrait-major-matching[\s\S]*data-portrait-job-distribution[^\n]*<\/section>\s*<section[^>]*data-portrait-hot-regions[^\n]*<\/section>\s*<\/div>\s*<\/section>/)
  assert.match(html, /data-portrait-major-matching[\s\S]*PortraitJobDistribution\.render\(job\.name\)[^\n]*<\/section><section[^>]*data-portrait-hot-regions>\$\{window\.PortraitJobDistribution\.renderHotRegions\(job\.name\)\}<\/section><\/div><\/section>/)
  assert.match(vue, /const portraitSearchField = ref/)
  assert.match(vue, /v-model="portraitSearchInput"/)
  assert.match(html, /let staticPortraitSearchField = 'name'/)
  assert.match(html, /data-static-portrait-search-input/)
})
