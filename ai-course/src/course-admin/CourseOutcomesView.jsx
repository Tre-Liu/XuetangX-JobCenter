import { useState } from 'react'
import { Icon } from '../components/Icon'
import { Modal } from '../components/Modal'
import { makeId } from './model.mjs'

const OUTCOME_CATEGORIES = ['全部', '一流课程', '规划教材', '教改项目', '教学获奖', '典型案例']
const LEVELS = ['校级', '省级', '国家级', '行业级']

export function CourseOutcomesView({ state, onSaveOutcomes, onNotice }) {
  const [categoryFilter, setCategoryFilter] = useState('全部')
  const [modalOpen, setModalOpen] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [form, setForm] = useState({
    title: '',
    category: '一流课程',
    level: '校级',
    date: '',
    leader: '',
    summary: '',
    evidence: ''
  })

  const outcomes = state.outcomes || []
  const filtered = categoryFilter === '全部'
    ? outcomes
    : outcomes.filter((o) => o.category === categoryFilter)

  const openCreate = () => {
    setEditingId(null)
    setForm({
      title: '',
      category: '一流课程',
      level: '校级',
      date: new Date().toISOString().slice(0, 10),
      leader: state.team.leaders[0]?.name || '',
      summary: '',
      evidence: ''
    })
    setModalOpen(true)
  }

  const openEdit = (item) => {
    setEditingId(item.id)
    setForm({ ...item })
    setModalOpen(true)
  }

  const handleSave = () => {
    if (!form.title.trim()) {
      onNotice?.('请输入成果名称')
      return
    }
    const item = {
      id: editingId || makeId('out'),
      title: form.title.trim(),
      category: form.category,
      level: form.level,
      date: form.date,
      leader: form.leader.trim(),
      summary: form.summary.trim(),
      evidence: form.evidence.trim()
    }
    const nextList = editingId
      ? outcomes.map((x) => (x.id === editingId ? item : x))
      : [item, ...outcomes]
    onSaveOutcomes(nextList, editingId ? '编辑' : '新增', `${editingId ? '编辑' : '添加'}课程成果「${item.title}」`)
    setModalOpen(false)
  }

  const handleDelete = (item) => {
    onSaveOutcomes(outcomes.filter((x) => x.id !== item.id), '删除', `删除课程成果「${item.title}」`)
  }

  return (
    <div className="ca-main">
      <header className="ca-topbar">
        <div className="ca-topbar-left">
          <h1 className="ca-page-title">
            课程成果
            {outcomes.length > 0 && <span className="ca-title-count">({outcomes.length})</span>}
          </h1>
        </div>
        <div className="ca-topbar-actions">
          <button type="button" className="ca-btn primary" onClick={openCreate}>
            <Icon name="plus" size={14} />添加课程成果
          </button>
        </div>
      </header>

      <div className="ca-body">
        {outcomes.length > 0 && (
          <div className="ca-filter-bar">
            <div className="ca-seg" role="group" aria-label="按成果类别筛选">
              {OUTCOME_CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  className={categoryFilter === cat ? 'active' : ''}
                  onClick={() => setCategoryFilter(cat)}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>
        )}

        {filtered.length === 0 ? (
          <section className="ca-card ca-empty">
            <Icon name="award" size={44} style={{ color: '#b9c8e8' }} />
            <p>暂无课程成果</p>
            <button type="button" className="ca-btn primary" onClick={openCreate}>添加课程成果</button>
          </section>
        ) : (
          <div className="ca-outcome-grid">
            {filtered.map((item) => (
              <article key={item.id} className="ca-outcome-card">
                <div className="ca-outcome-card-head">
                  <h4>{item.title}</h4>
                  <span className="ca-pill purple">{item.level}</span>
                </div>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                  <span className="ca-pill">{item.category}</span>
                  {item.date && <span className="ca-pill green">{item.date}</span>}
                </div>
                {item.summary && <p>{item.summary}</p>}
                <div style={{ marginTop: 'auto', paddingTop: 8, borderTop: '1px solid #f0f2f8', display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 12.5, color: '#7c8aa6' }}>
                  <span>负责：{item.leader || '—'}</span>
                  <div>
                    <button type="button" className="ca-link-btn" onClick={() => openEdit(item)}>编辑</button>
                    <button type="button" className="ca-link-btn danger" onClick={() => handleDelete(item)}>删除</button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>

      {modalOpen && (
        <Modal
          title={editingId ? '编辑课程成果' : '添加课程成果'}
          onClose={() => setModalOpen(false)}
          footer={
            <>
              <button type="button" className="ca-btn" onClick={() => setModalOpen(false)}>取消</button>
              <button type="button" className="ca-btn primary" onClick={handleSave}>保存</button>
            </>
          }
        >
          <div className="ca-form-stack">
            <div className="ca-form-field">
              <label><span className="ca-required">成果名称</span></label>
              <input className="ca-input" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="请输入课程成果名称" />
            </div>
            <div className="ca-form-grid2">
              <div className="ca-form-field">
                <label>成果类别</label>
                <select className="ca-select" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                  {OUTCOME_CATEGORIES.filter((c) => c !== '全部').map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div className="ca-form-field">
                <label>级别</label>
                <select className="ca-select" value={form.level} onChange={(e) => setForm({ ...form, level: e.target.value })}>
                  {LEVELS.map((l) => <option key={l} value={l}>{l}</option>)}
                </select>
              </div>
            </div>
            <div className="ca-form-grid2">
              <div className="ca-form-field">
                <label>获批时间</label>
                <input type="date" className="ca-input" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
              </div>
              <div className="ca-form-field">
                <label>负责成员</label>
                <input className="ca-input" value={form.leader} onChange={(e) => setForm({ ...form, leader: e.target.value })} placeholder="请输入负责人姓名" />
              </div>
            </div>
            <div className="ca-form-field">
              <label>成果简介</label>
              <textarea className="ca-textarea" rows={3} value={form.summary} onChange={(e) => setForm({ ...form, summary: e.target.value })} placeholder="简要说明成果亮点与教学应用成效" />
            </div>
            <div className="ca-form-field">
              <label>佐证材料说明</label>
              <input className="ca-input" value={form.evidence} onChange={(e) => setForm({ ...form, evidence: e.target.value })} placeholder="如：立项文件编号或证书名称" />
            </div>
          </div>
        </Modal>
      )}
    </div>
  )
}
