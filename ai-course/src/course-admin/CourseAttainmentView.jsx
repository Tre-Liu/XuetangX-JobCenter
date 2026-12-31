import { useEffect, useMemo, useRef, useState } from 'react'
import * as echarts from 'echarts'
import { Icon } from '../components/Icon'
import {
  buildCsvTemplate,
  computeAttainmentReport,
  objectiveStyle,
  roundNum
} from './model.mjs'

export function CourseAttainmentView({ state, planData, onSaveAttainment, onNavigateSection, onNotice }) {
  const [stage, setStage] = useState(() => (planData.attainment?.analyzed ? 'report' : 'steps')) // steps | collect | report
  const [draft, setDraft] = useState(() => structuredClone(planData.attainment))
  const barRef = useRef(null)
  const distRef = useRef(null)

  useEffect(() => {
    setDraft(structuredClone(planData.attainment))
    setStage(planData.attainment?.analyzed ? 'report' : 'steps')
  }, [state.meta.activePlanName, state.meta.activeVersionName])

  useEffect(() => {
    setDraft(structuredClone(planData.attainment))
  }, [planData.attainment])

  const objectives = planData.objectives || []
  const modules = planData.assessment?.modules || []
  const activeModules = modules.filter((m) => Number(m.weight) > 0)
  const reportModules = activeModules.length ? activeModules : modules

  const classOptions = useMemo(() => {
    const names = Array.from(new Set((draft.students || []).map((s) => s.className).filter(Boolean)))
    return ['全部教学班', ...names]
  }, [draft.students])

  const report = useMemo(
    () => computeAttainmentReport(objectives, planData.assessment, draft),
    [objectives, planData.assessment, draft]
  )

  useEffect(() => {
    if (stage !== 'report') return undefined
    let barChart = null
    let distChart = null
    let ro = null
    try {
      if (barRef.current) {
        barChart = echarts.init(barRef.current, null, { renderer: 'svg' })
        barChart.setOption({
          grid: { left: 46, right: 28, top: 34, bottom: 32 },
          tooltip: { trigger: 'axis' },
          xAxis: {
            type: 'category',
            data: report.objectiveResults.map((r) => r.name),
            axisLabel: { color: '#5c6c89' }
          },
          yAxis: {
            type: 'value',
            min: 0,
            max: 1,
            axisLabel: { color: '#5c6c89' },
            splitLine: { lineStyle: { color: '#eef1f8' } }
          },
          series: [{
            name: '目标达成度',
            type: 'bar',
            barWidth: 38,
            data: report.objectiveResults.map((r) => ({
              value: r.value,
              itemStyle: { color: r.achieved ? '#2166ff' : '#ea5361', borderRadius: [5, 5, 0, 0] }
            })),
            label: { show: true, position: 'top', color: '#2b3851', fontWeight: 600 },
            markLine: {
              symbol: 'none',
              label: { position: 'insideEndTop', formatter: `目标值 ${report.threshold}`, color: '#d46a16' },
              lineStyle: { color: '#f59e0b', type: 'dashed', width: 1.5 },
              data: [{ yAxis: report.threshold }]
            }
          }]
        })
      }
      if (distRef.current) {
        distChart = echarts.init(distRef.current, null, { renderer: 'svg' })
        distChart.setOption({
          grid: { left: 40, right: 16, top: 28, bottom: 32 },
          tooltip: { trigger: 'axis' },
          xAxis: {
            type: 'category',
            data: report.distribution.map((d) => d.label),
            axisLabel: { color: '#5c6c89', fontSize: 11 }
          },
          yAxis: {
            type: 'value',
            minInterval: 1,
            axisLabel: { color: '#5c6c89' },
            splitLine: { lineStyle: { color: '#eef1f8' } }
          },
          series: [{
            name: '学生人数',
            type: 'bar',
            barWidth: 34,
            data: report.distribution.map((d, i) => ({
              value: d.count,
              itemStyle: { color: i < 2 ? '#f59e0b' : '#13b282', borderRadius: [5, 5, 0, 0] }
            })),
            label: { show: true, position: 'top', color: '#2b3851' }
          }]
        })
      }
      if (typeof ResizeObserver !== 'undefined') {
        ro = new ResizeObserver(() => {
          barChart?.resize()
          distChart?.resize()
        })
        if (barRef.current) ro.observe(barRef.current)
        if (distRef.current) ro.observe(distRef.current)
      }
    } catch {
      // 无图形上下文环境静默降级
    }
    return () => {
      ro?.disconnect()
      barChart?.dispose()
      distChart?.dispose()
    }
  }, [stage, report])

  const updateScore = (studentId, modKey, value) => {
    const mod = modules.find((m) => m.key === modKey)
    const max = Number(mod?.fullScore) || 100
    const nextVal = Math.max(0, Math.min(max, Number(value) || 0))
    setDraft((prev) => ({
      ...prev,
      students: prev.students.map((s) => (
        s.id === studentId ? { ...s, scores: { ...s.scores, [modKey]: nextVal } } : s
      ))
    }))
  }

  const handleSaveScores = () => {
    const next = { ...draft, collected: true, collectedAt: new Date().toLocaleString() }
    setDraft(next)
    onSaveAttainment(next, '保存课程考核成绩采集数据')
  }

  const handleGenerateAnalysis = () => {
    const next = {
      ...draft,
      collected: true,
      analyzed: true,
      analyzedAt: new Date().toLocaleString()
    }
    setDraft(next)
    onSaveAttainment(next, '生成课程目标达成度分析报告')
    setStage('report')
  }

  const downloadTemplate = () => {
    const csv = `\uFEFF${buildCsvTemplate(modules, draft.students)}`
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }))
    const a = document.createElement('a')
    a.href = url
    a.download = `${state.info.basic.nameZh}-成绩采集表.csv`
    a.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
    onNotice?.('已下载成绩采集表')
  }

  const handleImportCsv = (event) => {
    const file = event.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      const text = String(reader.result || '').replace(/^\uFEFF/, '')
      const lines = text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean)
      if (lines.length < 2) {
        onNotice?.('CSV文件内容不足，请核对表头与学生记录')
        return
      }
      const nextStudents = []
      for (let i = 1; i < lines.length; i += 1) {
        const cols = lines[i].split(',').map((c) => c.trim())
        if (cols.length < 3) continue
        const scores = {}
        reportModules.forEach((m, mIdx) => {
          scores[m.key] = roundNum(Number(cols[3 + mIdx]) || 0, 1)
        })
        nextStudents.push({
          id: `stu-csv-${i}`,
          studentNo: cols[0],
          name: cols[1],
          className: cols[2] || '2026级1班',
          scores
        })
      }
      if (!nextStudents.length) {
        onNotice?.('未解析到有效学生成绩记录')
        return
      }
      const next = { ...draft, students: nextStudents, collected: true }
      setDraft(next)
      onSaveAttainment(next, `导入成绩记录（${nextStudents.length} 人）`)
    }
    reader.readAsText(file, 'utf-8')
    event.target.value = ''
  }

  const visibleStudents = draft.selectedClass === '全部教学班'
    ? draft.students
    : draft.students.filter((s) => s.className === draft.selectedClass)

  return (
    <div className="ca-main">
      <header className="ca-topbar">
        <div className="ca-topbar-left">
          <h1 className="ca-page-title">
            {stage === 'report' ? '课程达成度分析' : stage === 'collect' ? '成绩采集录入' : '成绩采集录入'}
          </h1>
          {stage !== 'steps' && (
            <button type="button" className="ca-btn mini" onClick={() => setStage('steps')}>
              返回流程
            </button>
          )}
        </div>
        <div className="ca-topbar-actions">
          <select
            className="ca-select"
            style={{ width: 150, height: 32, padding: '0 8px' }}
            value={draft.selectedClass}
            onChange={(e) => setDraft((prev) => ({ ...prev, selectedClass: e.target.value }))}
          >
            {classOptions.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
          {stage === 'collect' && (
            <>
              <button type="button" className="ca-btn" onClick={downloadTemplate}>
                <Icon name="download" size={14} />导出模板
              </button>
              <label className="ca-btn" style={{ cursor: 'pointer' }}>
                <Icon name="upload" size={14} />导入成绩
                <input type="file" accept=".csv" hidden onChange={handleImportCsv} />
              </label>
              <button type="button" className="ca-btn" onClick={handleSaveScores}>保存成绩</button>
              <button type="button" className="ca-btn primary" onClick={handleGenerateAnalysis}>生成达成分析</button>
            </>
          )}
          {stage === 'report' && (
            <>
              <button type="button" className="ca-btn" onClick={() => setStage('collect')}>重新采集</button>
              <button type="button" className="ca-btn primary" onClick={() => {
                onSaveAttainment(draft, '保存达成度分析与持续改进措施')
              }}>保存报告</button>
            </>
          )}
        </div>
      </header>

      <div className="ca-body">
        {stage === 'steps' && (
          <section className="ca-card ca-steps-card">
            <button
              type="button"
              className="ca-step-box done"
              onClick={() => onNavigateSection('objectives')}
            >
              <span className="ca-step-tag">步骤1</span>
              <span className="ca-step-center">{objectives.length}个课程目标 <Icon name="caret-right" size={14} /></span>
              <Icon name="check-circle" size={18} />
            </button>
            <span className="ca-step-arrow"><Icon name="down" size={16} /></span>

            <button
              type="button"
              className="ca-step-box done"
              onClick={() => onNavigateSection('assessment')}
            >
              <span className="ca-step-tag">步骤2</span>
              <span className="ca-step-center">{modules.length}个考核模块 <Icon name="caret-right" size={14} /></span>
              <Icon name="check-circle" size={18} />
            </button>
            <span className="ca-step-arrow"><Icon name="down" size={16} /></span>

            <div className={`ca-step-box ${draft.collected ? 'done' : 'active'}`}>
              <span className="ca-step-tag">步骤3</span>
              <span className="ca-step-center">
                <button type="button" className="ca-btn primary mini" onClick={() => setStage('collect')}>
                  {draft.collected ? '查看与编辑成绩' : '开始成绩采集'}
                </button>
              </span>
              {draft.collected ? <Icon name="check-circle" size={18} /> : <span />}
            </div>
            <span className="ca-step-arrow"><Icon name="down" size={16} /></span>

            <div className={`ca-step-box ${draft.analyzed ? 'done' : draft.collected ? 'active' : 'locked'}`}>
              <span className="ca-step-tag">步骤4</span>
              <span className="ca-step-center">
                <button
                  type="button"
                  className="ca-btn primary mini"
                  disabled={!draft.collected}
                  onClick={handleGenerateAnalysis}
                >
                  生成达成分析
                </button>
              </span>
              {draft.collected ? (draft.analyzed ? <Icon name="check-circle" size={18} /> : <span />) : <Icon name="lock" size={16} />}
            </div>
          </section>
        )}

        {stage === 'collect' && (
          <section className="ca-card">
            <div className="ca-filter-bar">
              <div className="ca-filter-group">
                <span style={{ fontSize: 13, color: '#5c6c89' }}>期望达成阈值：</span>
                <input
                  type="number"
                  step="0.05"
                  min="0.1"
                  max="1"
                  className="ca-input"
                  style={{ width: 90 }}
                  value={draft.threshold}
                  onChange={(e) => setDraft((prev) => ({ ...prev, threshold: Math.max(0.1, Math.min(1, Number(e.target.value) || 0.7)) }))}
                />
                <span style={{ fontSize: 12.5, color: '#8794ad' }}>共 {visibleStudents.length} 名学生</span>
              </div>
            </div>
            <div className="ca-table-wrap">
              <table className="ca-table">
                <thead>
                  <tr>
                    <th style={{ width: 110 }}>学号</th>
                    <th style={{ width: 100 }}>姓名</th>
                    <th style={{ width: 120 }}>教学班</th>
                    {reportModules.map((m) => (
                      <th key={m.key} className="center">{m.name}<br /><small style={{ fontWeight: 400, color: '#8794ad' }}>满分 {m.fullScore} · 占 {m.weight}%</small></th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {visibleStudents.map((stu) => (
                    <tr key={stu.id}>
                      <td>{stu.studentNo}</td>
                      <td><strong>{stu.name}</strong></td>
                      <td>{stu.className}</td>
                      {reportModules.map((m) => (
                        <td key={m.key} className="center">
                          <input
                            type="number"
                            min="0"
                            max={m.fullScore}
                            className="ca-input"
                            style={{ width: 76, textAlign: 'center' }}
                            value={stu.scores?.[m.key] ?? 0}
                            onChange={(e) => updateScore(stu.id, m.key, e.target.value)}
                          />
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {stage === 'report' && (
          <>
            <div className="ca-kpi-row">
              <div className="ca-kpi-card">
                <span>课程综合达成度</span>
                <strong className={report.overallAchieved ? 'ok' : 'warn'}>{report.overallAttainment.toFixed(3)}</strong>
              </div>
              <div className="ca-kpi-card">
                <span>已达成课程目标</span>
                <strong>{report.achievedObjectiveCount} / {report.objectiveResults.length}</strong>
              </div>
              <div className="ca-kpi-card">
                <span>学生个体达标率（≥{report.threshold}）</span>
                <strong className={report.passRate >= 70 ? 'ok' : 'warn'}>{report.passRate}%</strong>
              </div>
              <div className="ca-kpi-card">
                <span>参评学生人数</span>
                <strong>{report.studentCount}</strong>
              </div>
            </div>

            <div className="ca-chart-grid">
              <section className="ca-card">
                <h3 style={{ fontSize: 14.5, marginBottom: 8, color: '#1f2d47' }}>各课程目标达成度对比</h3>
                <div ref={barRef} className="ca-chart-box" />
              </section>
              <section className="ca-card">
                <h3 style={{ fontSize: 14.5, marginBottom: 8, color: '#1f2d47' }}>学生个体达成度分布</h3>
                <div ref={distRef} className="ca-chart-box" />
              </section>
            </div>

            <section className="ca-card" style={{ marginBottom: 16 }}>
              <h3 style={{ fontSize: 14.5, marginBottom: 12, color: '#1f2d47' }}>课程目标达成明细</h3>
              <div className="ca-table-wrap">
                <table className="ca-table">
                  <thead>
                    <tr>
                      <th style={{ width: 130 }}>课程目标</th>
                      <th>支撑考核模块及平均得分</th>
                      <th className="center" style={{ width: 100 }}>总权重</th>
                      <th className="center" style={{ width: 110 }}>目标达成度</th>
                      <th className="center" style={{ width: 100 }}>达成判定</th>
                    </tr>
                  </thead>
                  <tbody>
                    {report.objectiveResults.map((row) => (
                      <tr key={row.id}>
                        <td><span className="ca-target-tag" style={objectiveStyle(row.index)}>{row.name}</span></td>
                        <td>
                          {row.details.length ? row.details.map((d) => (
                            <span key={d.moduleKey} className="ca-pill" style={{ marginRight: 6, marginBottom: 4 }}>
                              {d.moduleName} 均分 {d.avgScore}/{d.fullScore}（占本目标 {d.weightInObj}%）
                            </span>
                          )) : <span style={{ color: '#9aa6bc' }}>未分配考核权重</span>}
                        </td>
                        <td className="center">{row.weight}%</td>
                        <td className="center"><strong>{row.value.toFixed(3)}</strong></td>
                        <td className="center">
                          <span className={`ca-pill ${row.achieved ? 'green' : 'red'}`}>
                            {row.achieved ? '已达成' : '未达成'}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            <section className="ca-card">
              <h3 style={{ fontSize: 14.5, marginBottom: 10, color: '#1f2d47' }}>持续改进措施</h3>
              <textarea
                className="ca-textarea"
                rows={4}
                placeholder="结合达成度偏低的目标与考核环节，记录下一轮教学改进措施与责任人"
                value={draft.improvementNote || ''}
                onChange={(e) => setDraft((prev) => ({ ...prev, improvementNote: e.target.value }))}
              />
            </section>
          </>
        )}
      </div>
    </div>
  )
}
