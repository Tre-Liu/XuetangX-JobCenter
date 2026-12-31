import { useMemo, useState } from 'react'
import { Modal } from '../components/Modal'

const ACTIONS = ['全部', '新增', '编辑', '删除']
const PAGE_SIZE = 10

export function CourseLogsView({ state }) {
  const [actionFilter, setActionFilter] = useState('全部')
  const [operatorFilter, setOperatorFilter] = useState('全部')
  const [moduleFilter, setModuleFilter] = useState('全部')
  const [dateStart, setDateStart] = useState('')
  const [dateEnd, setDateEnd] = useState('')
  const [page, setPage] = useState(1)
  const [activeLog, setActiveLog] = useState(null)

  const logs = state.logs || []

  const operators = useMemo(
    () => ['全部', ...Array.from(new Set(logs.map((l) => l.operator).filter(Boolean)))],
    [logs]
  )
  const modules = useMemo(
    () => ['全部', ...Array.from(new Set(logs.map((l) => l.module).filter(Boolean)))],
    [logs]
  )

  const filtered = useMemo(() => logs.filter((log) => {
    if (actionFilter !== '全部' && log.action !== actionFilter) return false
    if (operatorFilter !== '全部' && log.operator !== operatorFilter) return false
    if (moduleFilter !== '全部' && log.module !== moduleFilter) return false
    const day = String(log.time || '').slice(0, 10)
    if (dateStart && day < dateStart) return false
    if (dateEnd && day > dateEnd) return false
    return true
  }), [logs, actionFilter, operatorFilter, moduleFilter, dateStart, dateEnd])

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const safePage = Math.min(page, totalPages)
  const paged = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE)

  const actionClass = (action) => (action === '新增' ? 'add' : action === '删除' ? 'delete' : 'edit')

  return (
    <div className="ca-main">
      <header className="ca-topbar">
        <div className="ca-topbar-left">
          <h1 className="ca-page-title">操作日志</h1>
          <span className="ca-title-meta">共 {filtered.length} 条记录</span>
        </div>
      </header>

      <div className="ca-body">
        <section className="ca-card">
          <div className="ca-filter-bar">
            <div className="ca-filter-group">
              <span style={{ fontSize: 13, color: '#5c6c89' }}>操作行为：</span>
              <div className="ca-seg" role="group" aria-label="按操作行为筛选">
                {ACTIONS.map((act) => (
                  <button
                    key={act}
                    type="button"
                    className={actionFilter === act ? 'active' : ''}
                    onClick={() => { setActionFilter(act); setPage(1) }}
                  >
                    {act}
                  </button>
                ))}
              </div>

              <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 13, color: '#5c6c89' }}>
                <span>操作人</span>
                <select
                  className="ca-select"
                  style={{ width: 120, height: 32, padding: '0 8px' }}
                  value={operatorFilter}
                  onChange={(e) => { setOperatorFilter(e.target.value); setPage(1) }}
                >
                  {operators.map((op) => <option key={op} value={op}>{op}</option>)}
                </select>
              </label>

              <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 13, color: '#5c6c89' }}>
                <span>操作模块</span>
                <select
                  className="ca-select"
                  style={{ width: 150, height: 32, padding: '0 8px' }}
                  value={moduleFilter}
                  onChange={(e) => { setModuleFilter(e.target.value); setPage(1) }}
                >
                  {modules.map((mod) => <option key={mod} value={mod}>{mod}</option>)}
                </select>
              </label>
            </div>

            <div className="ca-filter-group">
              <span style={{ fontSize: 13, color: '#5c6c89' }}>操作时间：</span>
              <input
                type="date"
                className="ca-input"
                style={{ width: 140, height: 32, padding: '0 8px' }}
                value={dateStart}
                onChange={(e) => { setDateStart(e.target.value); setPage(1) }}
              />
              <span style={{ color: '#8c98ae' }}>至</span>
              <input
                type="date"
                className="ca-input"
                style={{ width: 140, height: 32, padding: '0 8px' }}
                value={dateEnd}
                onChange={(e) => { setDateEnd(e.target.value); setPage(1) }}
              />
            </div>
          </div>

          <div className="ca-table-wrap">
            <table className="ca-table">
              <thead>
                <tr>
                  <th className="center" style={{ width: 64 }}>序号</th>
                  <th style={{ width: 176 }}>操作时间</th>
                  <th style={{ width: 130 }}>操作人</th>
                  <th style={{ width: 160 }}>操作模块</th>
                  <th>操作行为</th>
                </tr>
              </thead>
              <tbody>
                {paged.length ? paged.map((log, idx) => (
                  <tr key={log.id}>
                    <td className="center">{(safePage - 1) * PAGE_SIZE + idx + 1}</td>
                    <td>{log.time}</td>
                    <td>{log.operator}</td>
                    <td>{log.module}</td>
                    <td>
                      <span className={`ca-log-action ${actionClass(log.action)}`}>【{log.action}】</span>
                      <span>{log.summary}</span>
                      <button type="button" className="ca-link-btn" style={{ marginLeft: 8 }} onClick={() => setActiveLog(log)}>
                        查看详情
                      </button>
                    </td>
                  </tr>
                )) : (
                  <tr>
                    <td colSpan={5} className="center" style={{ padding: 32, color: '#8c98ae' }}>
                      暂无符合条件的操作记录
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {totalPages > 1 && (
            <div className="ca-pagination">
              <button type="button" className="ca-page-btn" disabled={safePage <= 1} onClick={() => setPage(safePage - 1)}>
                上一页
              </button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                <button
                  key={p}
                  type="button"
                  className={`ca-page-btn ${p === safePage ? 'active' : ''}`}
                  onClick={() => setPage(p)}
                >
                  {p}
                </button>
              ))}
              <button type="button" className="ca-page-btn" disabled={safePage >= totalPages} onClick={() => setPage(safePage + 1)}>
                下一页
              </button>
            </div>
          )}
        </section>
      </div>

      {activeLog && (
        <Modal
          title="操作详情"
          wide
          onClose={() => setActiveLog(null)}
          footer={<button type="button" className="ca-btn primary" onClick={() => setActiveLog(null)}>关闭</button>}
        >
          <div className="ca-form-stack">
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16, fontSize: 13, color: '#5c6c89' }}>
              <span>时间：{activeLog.time}</span>
              <span>操作人：{activeLog.operator}</span>
              <span>模块：{activeLog.module}</span>
              <span>行为：<strong>{activeLog.action}</strong></span>
            </div>
            <p style={{ fontSize: 13.5, color: '#1f2d47' }}>{activeLog.summary}</p>
            <div className="ca-diff-box">
              <div className="ca-diff-panel">
                <h5>变更前</h5>
                <div>{activeLog.detail?.before || '—'}</div>
              </div>
              <div className="ca-diff-panel" style={{ background: '#f4f8ff', borderColor: '#d7e4ff' }}>
                <h5>变更后</h5>
                <div>{activeLog.detail?.after || activeLog.summary}</div>
              </div>
            </div>
          </div>
        </Modal>
      )}
    </div>
  )
}
