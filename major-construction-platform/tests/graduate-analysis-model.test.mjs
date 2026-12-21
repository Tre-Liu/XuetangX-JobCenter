import test from 'node:test'
import assert from 'node:assert/strict'

import '../src/graduate-analysis/data.js'
import '../src/graduate-analysis/model.js'

const Model = globalThis.GraduateAnalysisModel
const Data = globalThis.GraduateAnalysisData
const model = Model.createModel(Data)

test('preserves exact raw record counts across 2024-2026 cohorts', () => {
  assert.equal(model.summarize('2024').totalRaw, 113)
  assert.equal(model.summarize('2025').totalRaw, 121)
  assert.equal(model.summarize('2026').totalRaw, 137)
  assert.equal(model.summarize('all').totalRaw, 371)
})

test('separates further study and flexible employment from employer statistics', () => {
  const s2026 = model.summarize('2026')
  assert.equal(s2026.furtherStudyCount, 39)
  assert.equal(s2026.flexibleCount, 10)
  assert.equal(s2026.militaryCount, 1)
  assert.equal(s2026.employmentCount, 87)
  assert.equal(s2026.innerCount + s2026.outsideCount + s2026.unknownCount, s2026.employmentCount)
})

test('resolves branch-over-HQ and tricky Inner Mongolia / outside locations accurately', () => {
  const check = (name, expectedScope, expectedProvince, expectedCity) => {
    const { cleanedName, remark } = Model.cleanRawName(name)
    const dest = Model.classifyDestination(cleanedName)
    const res = Model.resolveRegion(cleanedName, dest, remark)
    assert.equal(res.scope, expectedScope, `${name} scope`)
    assert.equal(res.province, expectedProvince, `${name} province`)
    if (expectedCity) assert.equal(res.city, expectedCity, `${name} city`)
  }

  check('北京中企时代科技有限公司霍林郭勒分公司', 'inner_mongolia', '内蒙古', '通辽')
  check('红云红河烟草（集团）有限责任公司乌兰浩特卷烟厂', 'inner_mongolia', '内蒙古', '兴安盟')
  check('杭州海康威视数字技术股份有限公司呼和浩特分公司', 'inner_mongolia', '内蒙古', '呼和浩特')
  check('三峡陆上新能源投资有限公司', 'inner_mongolia', '内蒙古', '呼和浩特')
  check('上海宝信软件股份有限公司湛江分公司', 'outside', '广东', '湛江')
  check('网易有道信息技术（江苏）有限公司合肥分公司', 'outside', '安徽', '合肥')
  check('工行', 'unknown', '属地待确认')
  check('国家电网', 'unknown', '属地待确认')
})

test('hides subgroup rate when count is under 10 and recomputes merged all-cohort ratio', () => {
  const all = model.summarize('all')
  const chifeng = all.cities.find(c => c.name === '赤峰')
  const hohhot = all.cities.find(c => c.name === '呼和浩特')
  assert.equal(chifeng.count, 9)
  assert.equal(chifeng.rate, null)
  assert.equal(hohhot.count, 56)
  assert.ok(hohhot.rate > 40 && hohhot.rate < 50)

  // Verify merged ratio is recomputed from totals, not averaged across years
  const expectedInnerRate = (all.innerCount / (all.innerCount + all.outsideCount)) * 100
  assert.ok(Math.abs(all.innerRate - expectedInnerRate) < 1e-9)
})

test('summarizes postgraduate progression, institution types, and pending 2026 graduate denominator honestly', () => {
  const st2024 = model.summarizeStudy('2024')
  const st2025 = model.summarizeStudy('2025')
  const st2026 = model.summarizeStudy('2026')
  const stAll = model.summarizeStudy('all')

  assert.equal(st2024.admitted, 47)
  assert.equal(st2024.graduates, 228)
  assert.ok(Math.abs(st2024.studyRate - (47 / 228) * 100) < 1e-9)

  assert.equal(st2025.admitted, 67)
  assert.equal(st2025.deltaAdmitted, 20)
  assert.ok(Math.abs(st2025.studyRate - (67 / 239) * 100) < 1e-9)

  assert.equal(st2026.admitted, 74)
  assert.equal(st2026.graduates, null)
  assert.equal(st2026.studyRate, null)
  assert.equal(st2026.homeCount, 32)
  assert.equal(st2026.deltaAdmitted, 7)

  assert.equal(stAll.admitted, 188)
  assert.equal(stAll.homeCount, 77)
  // All-cohort rate uses 2024-2025 verified denominator (114 / 467) without mixing 2026
  assert.ok(Math.abs(stAll.studyRate - (114 / 467) * 100) < 1e-9)
})

test('parses mentor research directions cleanly including unpunctuated compound strings', () => {
  const ms = model.mentorSummary
  assert.equal(ms.total, 38)
  const liu = ms.list.find(m => m.name === '刘维东')
  assert.deepEqual(liu.tags, ['数据挖掘', '机器学习', '人工智能', '智能信息处理', '金融交易技术', '自然语言处理'])
  assert.ok(ms.clusters.length >= 6)
})

test('enforces formal business copy and explicit root viewport scroll lock in graduate-analysis', async () => {
  const fs = await import('node:fs/promises')
  const elementJs = await fs.readFile(new URL('../src/graduate-analysis/element.js', import.meta.url), 'utf8')
  const panelCss = await fs.readFile(new URL('../src/graduate-analysis/panel.css', import.meta.url), 'utf8')

  assert.doesNotMatch(elementJs, /演示|模拟数据|示例数据|测试数据|无演示样本|\bDemo\b|\bdemo\b/)
  assert.match(panelCss, /html:has\(\.graduate-canvas\)[\s\S]*overflow:\s*hidden;[\s\S]*overscroll-behavior:\s*none;/)
  assert.match(panelCss, /\.grad-tab-body\.is-scrollable\s*\{[\s\S]*overscroll-behavior:\s*contain;/)
  assert.match(panelCss, /\.graduate-scroll\s*\{[\s\S]*flex:\s*0 0 auto;[\s\S]*overscroll-behavior:\s*contain;/)
  assert.match(panelCss, /\.grad-fixed-ledger\s+\.graduate-scroll\s*\{[\s\S]*max-height:\s*none;/)
  assert.match(panelCss, /\.grad-pagination\s*\{/)
  assert.match(elementJs, /data-dest-pagination/)
  assert.match(elementJs, /data-mentor-pagination/)
  assert.match(elementJs, /data-grad-table-pagination/)
})
