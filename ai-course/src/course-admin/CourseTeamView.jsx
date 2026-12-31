import { useState } from 'react'
import { Icon } from '../components/Icon'
import { Modal } from '../components/Modal'
import { makeId } from './model.mjs'

export function CourseTeamView({ state, onSaveTeam, onNotice }) {
  const [query, setQuery] = useState('')
  const [addModal, setAddModal] = useState(null) // null | 'leader' | 'member'
  const [form, setForm] = useState({ name: '', jobNo: '', college: state.info.ext.college || '' })
  const [permModal, setPermModal] = useState(null) // null | 'leader' | 'member'

  const leaders = state.team.leaders || []
  const members = state.team.members || []
  const filteredMembers = members.filter((m) => (
    `${m.name} ${m.jobNo} ${m.college}`.toLowerCase().includes(query.trim().toLowerCase())
  ))

  const openAdd = (role) => {
    setForm({ name: '', jobNo: '', college: state.info.ext.college || '' })
    setAddModal(role)
  }

  const submitAdd = () => {
    const name = form.name.trim()
    const jobNo = form.jobNo.trim()
    const college = form.college.trim()
    if (!name || !jobNo) {
      onNotice?.('请填写姓名与工号')
      return
    }
    const person = { id: makeId(addModal), name, jobNo, college: college || state.info.ext.college || '—' }
    if (addModal === 'leader') {
      const nextLeaders = leaders.some((l) => l.jobNo === jobNo) ? leaders : [...leaders, person]
      const nextMembers = members.some((m) => m.jobNo === jobNo) ? members : [...members, person]
      onSaveTeam({ leaders: nextLeaders, members: nextMembers }, '新增', `添加课程负责人「${name}」`)
    } else {
      if (members.some((m) => m.jobNo === jobNo)) {
        onNotice?.('该工号成员已在团队中')
        return
      }
      onSaveTeam({ leaders, members: [...members, person] }, '新增', `添加团队成员「${name}」`)
    }
    setAddModal(null)
  }

  const promoteLeader = (member) => {
    if (leaders.some((l) => l.jobNo === member.jobNo)) {
      onNotice?.('该成员已是课程负责人')
      return
    }
    onSaveTeam({ leaders: [...leaders, { ...member, id: makeId('leader') }], members }, '编辑', `将「${member.name}」设为课程负责人`)
  }

  const removeLeader = (leader) => {
    if (leaders.length <= 1) {
      onNotice?.('请至少保留一位课程负责人')
      return
    }
    onSaveTeam({ leaders: leaders.filter((l) => l.id !== leader.id), members }, '删除', `移除课程负责人「${leader.name}」`)
  }

  const removeMember = (member) => {
    const nextMembers = members.filter((m) => m.id !== member.id)
    const nextLeaders = leaders.filter((l) => l.jobNo !== member.jobNo)
    if (!nextLeaders.length) {
      onNotice?.('不能移除唯一的课程负责人')
      return
    }
    onSaveTeam({ leaders: nextLeaders, members: nextMembers }, '删除', `移除团队成员「${member.name}」`)
  }

  return (
    <div className="ca-main">
      <header className="ca-topbar">
        <div className="ca-topbar-left">
          <h1 className="ca-page-title">课程团队</h1>
        </div>
        <div className="ca-topbar-actions">
          <button type="button" className="ca-btn" onClick={() => openAdd('leader')}>
            <Icon name="user-plus" size={14} />添加负责人
          </button>
          <button type="button" className="ca-btn primary" onClick={() => openAdd('member')}>
            <Icon name="plus" size={14} />添加成员
          </button>
        </div>
      </header>

      <div className="ca-body">
        <div className="ca-team-grid">
          <section className="ca-card">
            <div className="ca-team-head">
              <div className="ca-team-head-left">
                <h3>课程负责人</h3>
                <span className="ca-pill">{leaders.length}</span>
              </div>
              <button type="button" className="ca-link-btn" onClick={() => setPermModal('leader')}>
                负责人权限说明
              </button>
            </div>
            {leaders.map((leader) => (
              <div key={leader.id} className="ca-leader-card">
                <div className="ca-avatar">{leader.name.slice(0, 1)}</div>
                <div className="ca-leader-info">
                  <strong>{leader.name}</strong>
                  <small>{leader.jobNo} · {leader.college}</small>
                </div>
                {leaders.length > 1 && (
                  <button
                    type="button"
                    className="ca-link-btn danger"
                    aria-label={`移除负责人${leader.name}`}
                    onClick={() => removeLeader(leader)}
                  >
                    <Icon name="trash" size={14} />
                  </button>
                )}
              </div>
            ))}
          </section>

          <section className="ca-card">
            <div className="ca-team-head">
              <div className="ca-team-head-left">
                <h3>团队成员</h3>
                <span className="ca-pill">{members.length}</span>
                <button type="button" className="ca-link-btn" onClick={() => setPermModal('member')}>
                  成员权限说明
                </button>
              </div>
              <input
                className="ca-input"
                style={{ width: 220, height: 32 }}
                placeholder="搜索姓名/工号/学院"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </div>

            <div className="ca-table-wrap">
              <table className="ca-table">
                <thead>
                  <tr>
                    <th className="center" style={{ width: 64 }}>序号</th>
                    <th>姓名</th>
                    <th>工号</th>
                    <th>所属学院</th>
                    <th className="center" style={{ width: 160 }}>操作</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredMembers.length ? filteredMembers.map((member, idx) => {
                    const isLeader = leaders.some((l) => l.jobNo === member.jobNo)
                    return (
                      <tr key={member.id}>
                        <td className="center">{idx + 1}</td>
                        <td>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                            <span className="ca-avatar" style={{ width: 28, height: 28, fontSize: 12 }}>{member.name.slice(0, 1)}</span>
                            <strong>{member.name}</strong>
                            {isLeader && <span className="ca-pill">负责人</span>}
                          </div>
                        </td>
                        <td>{member.jobNo}</td>
                        <td>{member.college}</td>
                        <td className="center">
                          {!isLeader && (
                            <button type="button" className="ca-link-btn" onClick={() => promoteLeader(member)}>
                              设为负责人
                            </button>
                          )}
                          <button type="button" className="ca-link-btn danger" onClick={() => removeMember(member)}>
                            移除
                          </button>
                        </td>
                      </tr>
                    )
                  }) : (
                    <tr>
                      <td colSpan={5} className="center" style={{ color: '#8c98ae', padding: 28 }}>暂无匹配成员</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      </div>

      {addModal && (
        <Modal
          title={addModal === 'leader' ? '添加课程负责人' : '添加团队成员'}
          onClose={() => setAddModal(null)}
          footer={
            <>
              <button type="button" className="ca-btn" onClick={() => setAddModal(null)}>取消</button>
              <button type="button" className="ca-btn primary" onClick={submitAdd}>确定</button>
            </>
          }
        >
          <div className="ca-form-stack">
            <div className="ca-form-field">
              <label><span className="ca-required">姓名</span></label>
              <input className="ca-input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="请输入教师姓名" />
            </div>
            <div className="ca-form-field">
              <label><span className="ca-required">工号</span></label>
              <input className="ca-input" value={form.jobNo} onChange={(e) => setForm({ ...form, jobNo: e.target.value })} placeholder="请输入教职工号" />
            </div>
            <div className="ca-form-field">
              <label>所属学院</label>
              <input className="ca-input" value={form.college} onChange={(e) => setForm({ ...form, college: e.target.value })} placeholder="请输入所属学院" />
            </div>
          </div>
        </Modal>
      )}

      {permModal && (
        <Modal
          title={permModal === 'leader' ? '负责人权限说明' : '成员权限说明'}
          onClose={() => setPermModal(null)}
          footer={<button type="button" className="ca-btn primary" onClick={() => setPermModal(null)}>知道了</button>}
        >
          {permModal === 'leader' ? (
            <p style={{ lineHeight: 1.7, fontSize: 13.5 }}>
              课程负责人拥有本课程全模块管理权限，包括课程信息维护、培养方案版本切换、课程目标与教学大纲修订、考核评价矩阵配置、达成度分析发布、团队成员管理及数据导出。
            </p>
          ) : (
            <p style={{ lineHeight: 1.7, fontSize: 13.5 }}>
              团队成员可协同维护课程信息、课程目标、教学大纲、评分标准、成绩采集、建设历程与课程成果，所有编辑行为均自动记录至操作日志。
            </p>
          )}
        </Modal>
      )}
    </div>
  )
}
