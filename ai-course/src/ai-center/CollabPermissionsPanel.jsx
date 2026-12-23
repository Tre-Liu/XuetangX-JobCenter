import { useMemo, useState } from 'react';
import {
  UserPlus,
  DownloadSimple,
  Check,
  Minus,
  Trash,
  ShieldCheck,
  ClockCounterClockwise,
} from '@phosphor-icons/react';
import { Modal } from '../components/Modal';
import {
  ROLE_DEFS,
  ROLE_LIST,
  PERMISSION_COLUMNS,
  exportCollabCsv,
} from './model.mjs';

const ACTION_TYPES = ['全部', '权限配置', '规则修改', '版本发布', '调试验证'];

function downloadText(filename, content, mime = 'text/csv;charset=utf-8') {
  const url = URL.createObjectURL(new Blob([content], { type: mime }));
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function CollabPermissionsPanel({
  item,
  entityLabel = '规则',
  onAddCollaborator,
  onUpdateRole,
  onRemoveCollaborator,
  onChangeShareScope,
  onNotice,
  readonly = false,
}) {
  const [showAdd, setShowAdd] = useState(false);
  const [actionFilter, setActionFilter] = useState('全部');
  const [memberFilter, setMemberFilter] = useState('全部');
  const [newName, setNewName] = useState('');
  const [newDept, setNewDept] = useState('机电工程学院 · 课程团队');
  const [newRole, setNewRole] = useState('editor');
  const [formError, setFormError] = useState('');

  const collaborators = item.collaborators || [];
  const logs = item.collabLogs || [];
  const members = useMemo(
    () => ['全部', ...Array.from(new Set(logs.map((l) => l.operator)))],
    [logs]
  );

  const filteredLogs = useMemo(
    () =>
      logs.filter(
        (l) =>
          (actionFilter === '全部' || l.actionType === actionFilter) &&
          (memberFilter === '全部' || l.operator === memberFilter)
      ),
    [logs, actionFilter, memberFilter]
  );

  const submitAdd = (e) => {
    e?.preventDefault();
    if (!newName.trim()) {
      setFormError('请输入协作者姓名');
      return;
    }
    if (collaborators.some((c) => c.name === newName.trim())) {
      setFormError('该协作者已在列表中');
      return;
    }
    onAddCollaborator({ name: newName.trim(), department: newDept.trim(), role: newRole });
    setNewName('');
    setNewDept('机电工程学院 · 课程团队');
    setNewRole('editor');
    setFormError('');
    setShowAdd(false);
    onNotice?.(`已添加协作者「${newName.trim()}」`);
  };

  return (
    <div className="ca-collab-panel">
      <div className="ca-collab-toolbar">
        <div className="ca-collab-scope">
          <ShieldCheck size={17} />
          <span>共享范围</span>
          <select
            aria-label="共享范围"
            value={item.shareScope || 'team'}
            disabled={readonly}
            onChange={(e) => onChangeShareScope?.(e.target.value)}
          >
            <option value="team">课程团队共享</option>
            <option value="private">仅创建者可见</option>
          </select>
        </div>
        <div className="ca-collab-actions">
          <button
            type="button"
            className="ca-btn-soft"
            onClick={() => {
              downloadText(`${item.name}_协作与权限记录.csv`, exportCollabCsv(item));
              onNotice?.('已导出协作与权限记录 CSV');
            }}
          >
            <DownloadSimple size={15} />
            导出协作与权限记录
          </button>
          <button
            type="button"
            className="ca-btn-primary-sm"
            onClick={() => {
              setFormError('');
              setShowAdd(true);
            }}
          >
            <UserPlus size={15} />
            添加协作者
          </button>
        </div>
      </div>

      <section className="ca-card">
        <div className="ca-card-head">
          <div>
            <h3>权限配置结果</h3>
            <p>按角色核验协作者对该{entityLabel}的查看、编辑、发布与管理权限边界</p>
          </div>
          <span className="ca-count-chip">{collaborators.length} 名协作者</span>
        </div>
        <div className="ca-table-wrap">
          <table className="ca-matrix-table">
            <thead>
              <tr>
                <th>协作者</th>
                <th>部门 / 身份</th>
                <th>协作角色</th>
                {PERMISSION_COLUMNS.map(([key, label]) => (
                  <th key={key} className="ca-center">{label}</th>
                ))}
                <th>授权人</th>
                <th>更新时间</th>
                <th className="ca-center">操作</th>
              </tr>
            </thead>
            <tbody>
              {collaborators.map((col) => {
                const roleDef = ROLE_DEFS[col.role] || ROLE_DEFS.viewer;
                const isOnlyAdmin =
                  col.role === 'admin' && collaborators.filter((c) => c.role === 'admin').length <= 1;
                return (
                  <tr key={col.id}>
                    <td className="ca-strong">{col.name}</td>
                    <td className="ca-muted">{col.department}</td>
                    <td>
                      <select
                        className="ca-role-select"
                        aria-label={`${col.name}的角色`}
                        value={col.role}
                        disabled={isOnlyAdmin}
                        onChange={(e) => {
                          onUpdateRole(col.id, e.target.value);
                          onNotice?.(`已将「${col.name}」调整为${ROLE_DEFS[e.target.value]?.label || ''}`);
                        }}
                      >
                        {ROLE_LIST.map((r) => (
                          <option key={r.id} value={r.id}>
                            {r.label}
                          </option>
                        ))}
                      </select>
                    </td>
                    {PERMISSION_COLUMNS.map(([key]) => {
                      const allowed = Boolean(roleDef.permissions[key]);
                      return (
                        <td key={key} className="ca-center">
                          <span
                            className={`ca-perm-dot ${allowed ? 'allow' : 'deny'}`}
                            aria-label={allowed ? '已授权' : '未授权'}
                          >
                            {allowed ? <Check size={13} weight="bold" /> : <Minus size={13} />}
                          </span>
                        </td>
                      );
                    })}
                    <td className="ca-muted">{col.grantedBy}</td>
                    <td className="ca-muted ca-nowrap">{col.updatedAt}</td>
                    <td className="ca-center">
                      <button
                        type="button"
                        className="ca-icon-danger"
                        title={isOnlyAdmin ? '需至少保留一位管理员' : '移除协作者'}
                        aria-label={`移除协作者${col.name}`}
                        disabled={isOnlyAdmin}
                        onClick={() => {
                          onRemoveCollaborator(col.id);
                          onNotice?.(`已移除协作者「${col.name}」`);
                        }}
                      >
                        <Trash size={15} />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      <section className="ca-card">
        <div className="ca-card-head">
          <div className="ca-title-inline">
            <ClockCounterClockwise size={17} />
            <div>
              <h3>协作记录</h3>
              <p>完整追溯权限变更、配置修改、版本发布与调试验证操作</p>
            </div>
          </div>
          <div className="ca-log-filters">
            <select
              aria-label="按动作类型筛选"
              value={actionFilter}
              onChange={(e) => setActionFilter(e.target.value)}
            >
              {ACTION_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t === '全部' ? '全部动作' : t}
                </option>
              ))}
            </select>
            <select
              aria-label="按协作者筛选"
              value={memberFilter}
              onChange={(e) => setMemberFilter(e.target.value)}
            >
              {members.map((m) => (
                <option key={m} value={m}>
                  {m === '全部' ? '全部成员' : m}
                </option>
              ))}
            </select>
          </div>
        </div>
        {filteredLogs.length ? (
          <div className="ca-audit-list">
            {filteredLogs.map((log) => (
              <div key={log.id} className="ca-audit-row">
                <span className="ca-audit-time">{log.timestamp}</span>
                <span className={`ca-action-badge type-${log.actionType}`}>{log.actionType}</span>
                <span className="ca-audit-user">
                  <strong>{log.operator}</strong>
                  <small>{log.role}</small>
                </span>
                <span className="ca-audit-summary">{log.summary}</span>
              </div>
            ))}
          </div>
        ) : (
          <div className="ca-empty-inline">暂无符合筛选条件的协作记录</div>
        )}
      </section>

      {showAdd && (
        <Modal
          title={`添加${entityLabel}协作者`}
          onClose={() => setShowAdd(false)}
          className="ca-modal"
          footer={
            <>
              <button type="button" className="outlined" onClick={() => setShowAdd(false)}>
                取消
              </button>
              <button type="button" className="primary" onClick={submitAdd}>
                确认添加
              </button>
            </>
          }
        >
          <form onSubmit={submitAdd} className="ca-modal-form">
            <label>
              <span>协作者姓名</span>
              <input
                autoFocus
                placeholder="例如：周文斌"
                value={newName}
                onChange={(e) => {
                  setNewName(e.target.value);
                  setFormError('');
                }}
              />
            </label>
            <label>
              <span>部门 / 教学身份</span>
              <input
                placeholder="例如：自动化教研室 · 助教"
                value={newDept}
                onChange={(e) => setNewDept(e.target.value)}
              />
            </label>
            <label>
              <span>协作角色与权限范围</span>
              <select value={newRole} onChange={(e) => setNewRole(e.target.value)}>
                {ROLE_LIST.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.label} — {r.summary}
                  </option>
                ))}
              </select>
            </label>
            {formError && <p className="form-error">{formError}</p>}
          </form>
        </Modal>
      )}
    </div>
  );
}
