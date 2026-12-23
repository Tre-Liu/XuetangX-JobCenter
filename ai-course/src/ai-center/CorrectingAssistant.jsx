import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Copy,
  Plus,
  CaretUp,
  CaretDown,
  CaretLeft,
  ArrowRight,
  ArrowCounterClockwise,
  Check,
  Trash,
  DownloadSimple,
  FileArrowUp,
  Sparkle,
  Code,
  ListChecks,
  ClockCounterClockwise,
  GitDiff,
  Flask,
  Eye,
  X,
} from '@phosphor-icons/react';
import { Modal } from '../components/Modal';
import { CollabPermissionsPanel } from './CollabPermissionsPanel';
import {
  RULE_TYPES,
  REVIEW_STYLE_OPTIONS,
  DEFAULT_INSTRUCTION_PROMPT,
  DEFAULT_OUTPUT_PROMPT,
  DEFAULT_PLC_INSTRUCTION_PROMPT,
  DEFAULT_PLC_OUTPUT_PROMPT,
  computeGroupWeight,
  computeTotalWeight,
  cloneRuleAsCopy,
  createCustomRule,
  deleteCustomRule,
  commitRuleChanges,
  rollbackRuleToVersion,
  toggleRuleEnabled,
  executeGradingTest,
  saveTestSample,
  deleteTestSample,
  updateDebugLogNote,
  addCollaboratorToItem,
  updateCollaboratorRoleInItem,
  removeCollaboratorFromItem,
  updateItemShareScope,
  buildAssembledPrompt,
  exportRuleTraceCsv,
  exportRuleTraceJson,
  uid,
} from './model.mjs';

function downloadFile(filename, content, mime) {
  const url = URL.createObjectURL(new Blob([content], { type: mime }));
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function makeDraftFromRule(rule) {
  return {
    name: rule.name,
    ruleType: rule.ruleType,
    mode: rule.mode || 'standard',
    rubric: JSON.parse(JSON.stringify(rule.rubric || [])),
    instructionPrompt: rule.instructionPrompt || '',
    outputPrompt: rule.outputPrompt || '',
    reviewConfig: JSON.parse(
      JSON.stringify(
        rule.reviewConfig || {
          generateComment: true,
          generateAnnotations: true,
          direction: '',
          styles: [],
        }
      )
    ),
    specialConfig: rule.specialConfig ? JSON.parse(JSON.stringify(rule.specialConfig)) : null,
  };
}

function highlightText(text, annotations) {
  if (!text) return null;
  if (!annotations?.length) return text;
  const paragraphs = text.split(/\r?\n/);
  return paragraphs.map((para, pIdx) => {
    const matched = annotations.find((a) => a.original && para.includes(a.original));
    if (!matched) {
      return (
        <p key={pIdx} className="ca-para">
          {para || '\u00A0'}
        </p>
      );
    }
    const pos = para.indexOf(matched.original);
    return (
      <p key={pIdx} className="ca-para">
        {para.slice(0, pos)}
        <mark className="ca-highlight" title={matched.annotation}>
          {matched.original}
          <span className="ca-mark-tag">{matched.type || '批注'}</span>
        </mark>
        {para.slice(pos + matched.original.length)}
      </p>
    );
  });
}

export function CorrectingAssistant({ state, setState, onNotice }) {
  const [filterScope, setFilterScope] = useState('all'); // all | mine | shared
  const [viewMode, setViewMode] = useState('manager'); // manager | evaluate
  const [activeTab, setActiveTab] = useState('config'); // config | trace | collab
  const [traceSubTab, setTraceSubTab] = useState('logs'); // logs | samples | versions
  const [createMenuOpen, setCreateMenuOpen] = useState(false);
  const [createModal, setCreateModal] = useState(null); // { ruleType, name }
  const [saveModal, setSaveModal] = useState(false);
  const [saveNote, setSaveNote] = useState('');
  const [saveBump, setSaveBump] = useState('minor');
  const [promptPreviewOpen, setPromptPreviewOpen] = useState(false);
  const [snapshotModal, setSnapshotModal] = useState(null);
  const [sampleModal, setSampleModal] = useState(null);
  const [newStyleText, setNewStyleText] = useState('');
  const [iterateBanner, setIterateBanner] = useState(null);

  // Evaluation form state
  const [evalInput, setEvalInput] = useState({
    sampleId: null,
    sampleTitle: '',
    question: '',
    maxScore: 10,
    referenceAnswer: '',
    answer: '',
    attachment: null,
  });
  const [refExpanded, setRefExpanded] = useState(false);
  const [evalRightTab, setEvalRightTab] = useState('result'); // result | rule | compare
  const [resultFormat, setResultFormat] = useState('structured'); // structured | json
  const [latestResultLog, setLatestResultLog] = useState(null);
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [compareIds, setCompareIds] = useState(['', '']);

  // Trace tab filters
  const [logVersionFilter, setLogVersionFilter] = useState('all');
  const [selectedLogId, setSelectedLogId] = useState(null);

  const createMenuRef = useRef(null);
  const fileInputRef = useRef(null);
  const activeRule = useMemo(
    () => state.rules.find((r) => r.id === state.activeRuleId) || state.rules[0],
    [state.rules, state.activeRuleId]
  );

  const [draft, setDraft] = useState(() => makeDraftFromRule(activeRule));
  const [dirty, setDirty] = useState(false);

  useEffect(() => {
    setDraft(makeDraftFromRule(activeRule));
    setDirty(false);
    setSelectedLogId(activeRule.debugLogs?.[0]?.id || null);
    setLatestResultLog(activeRule.debugLogs?.[0] || null);
    const logs = activeRule.debugLogs || [];
    setCompareIds([logs[0]?.id || '', logs[1]?.id || logs[0]?.id || '']);
  }, [activeRule.id]);

  // Keep selected rule synced with latest saved version when not dirty
  useEffect(() => {
    if (!dirty) {
      setDraft(makeDraftFromRule(activeRule));
    }
  }, [activeRule.version, activeRule.updatedAt]);

  useEffect(() => {
    if (!createMenuOpen) return;
    const onDown = (e) => {
      if (!createMenuRef.current?.contains(e.target)) setCreateMenuOpen(false);
    };
    const onKey = (e) => {
      if (e.key === 'Escape') setCreateMenuOpen(false);
    };
    document.addEventListener('pointerdown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [createMenuOpen]);

  const groupedRules = useMemo(() => {
    const mine = state.rules.filter((r) => r.scope === 'mine');
    const shared = state.rules.filter((r) => r.scope === 'shared');
    const system = state.rules.filter((r) => r.scope === 'system');
    if (filterScope === 'mine') return [{ key: 'mine', label: '我的规则', items: mine }];
    if (filterScope === 'shared') return [{ key: 'shared', label: '他人共享', items: shared }];
    return [
      ...(mine.length ? [{ key: 'mine', label: '我的规则', items: mine }] : []),
      ...(shared.length ? [{ key: 'shared', label: '他人共享', items: shared }] : []),
      { key: 'system', label: '系统规则模板', items: system },
    ];
  }, [state.rules, filterScope]);

  const isReadonly = Boolean(activeRule.readonly);
  const currentTotalWeight = computeTotalWeight(draft.rubric);
  const filteredLogs = useMemo(
    () =>
      (activeRule.debugLogs || []).filter(
        (l) => logVersionFilter === 'all' || l.ruleVersion === logVersionFilter
      ),
    [activeRule.debugLogs, logVersionFilter]
  );
  const selectedLog =
    filteredLogs.find((l) => l.id === selectedLogId) || filteredLogs[0] || null;
  const versionOptions = useMemo(
    () => Array.from(new Set((activeRule.debugLogs || []).map((l) => l.ruleVersion))),
    [activeRule.debugLogs]
  );

  const selectRule = (ruleId) => {
    setState((prev) => ({ ...prev, activeRuleId: ruleId }));
    setIterateBanner(null);
    setLogVersionFilter('all');
  };

  const updateDraft = (fn) => {
    if (isReadonly) return;
    setDraft((prev) => {
      const next = JSON.parse(JSON.stringify(prev));
      fn(next);
      return next;
    });
    setDirty(true);
  };

  const handleClone = (ruleId = activeRule.id, switchToEdit = false) => {
    const prevName = state.rules.find((r) => r.id === ruleId)?.name || '';
    setState((prev) => cloneRuleAsCopy(prev, ruleId));
    setFilterScope('all');
    setActiveTab('config');
    setViewMode('manager');
    if (switchToEdit) {
      setIterateBanner({ from: prevName, note: '已创建可编辑副本，修改后保存即可生成新版本并复测。' });
    }
    onNotice?.(`已基于「${prevName}」创建可编辑副本`);
  };

  const handleCreateRuleSubmit = (e) => {
    e?.preventDefault();
    if (!createModal) return;
    const name = createModal.name.trim() || `自定义${createModal.ruleType}规则`;
    setState((prev) => createCustomRule(prev, { name, ruleType: createModal.ruleType }));
    setCreateModal(null);
    setFilterScope('all');
    setActiveTab('config');
    setViewMode('manager');
    onNotice?.(`已创建规则「${name}」`);
  };

  const handleSaveCommit = () => {
    const note = saveNote.trim() || '更新评价指标与提示词配置';
    setState((prev) => commitRuleChanges(prev, activeRule.id, draft, { note, bump: saveBump }));
    setDirty(false);
    setSaveModal(false);
    setSaveNote('');
    onNotice?.(`已保存并发布新版本`);
  };

  const openEvaluateView = (presetSample = null) => {
    const sample = presetSample || activeRule.samples?.[0] || null;
    if (sample) {
      setEvalInput({
        sampleId: sample.id,
        sampleTitle: sample.title,
        question: sample.question,
        maxScore: sample.maxScore || 100,
        referenceAnswer: sample.referenceAnswer || '',
        answer: sample.answer || '',
        attachment: null,
      });
    } else if (!evalInput.answer) {
      setEvalInput({
        sampleId: null,
        sampleTitle: '',
        question: '',
        maxScore: activeRule.mode === 'math-special' ? 10 : Math.max(10, currentTotalWeight || 100),
        referenceAnswer: '',
        answer: '',
        attachment: null,
      });
    }
    setEvalRightTab('result');
    setViewMode('evaluate');
  };

  const handleRunEvaluation = () => {
    if (!evalInput.answer.trim() || isEvaluating) return;
    setIsEvaluating(true);
    setTimeout(() => {
      setState((prev) => {
        const { state: next, log } = executeGradingTest(prev, activeRule.id, evalInput);
        if (log) {
          setLatestResultLog(log);
          setSelectedLogId(log.id);
          const allLogs = next.rules.find((r) => r.id === activeRule.id)?.debugLogs || [];
          setCompareIds([allLogs[0]?.id || '', allLogs[1]?.id || allLogs[0]?.id || '']);
        }
        return next;
      });
      setIsEvaluating(false);
      setEvalRightTab('result');
      onNotice?.('批改测试完成，已记录调试日志');
    }, 280);
  };

  const handleFilePick = (file) => {
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) {
      onNotice?.('文件大小超过 10MB 限制');
      return;
    }
    setEvalInput((prev) => ({
      ...prev,
      attachment: { name: file.name, size: file.size, type: file.type },
    }));
    onNotice?.(`已附加文件：${file.name}`);
  };

  const handleIterateFromResult = () => {
    if (isReadonly) {
      handleClone(activeRule.id, true);
      return;
    }
    setIterateBanner({
      from: latestResultLog?.id || activeRule.version,
      score: latestResultLog ? `${latestResultLog.result.totalScore} / ${latestResultLog.result.maxScore}` : '',
      note: '可结合本次评分与批注结果调整权重、指令要求或输出规范，保存后一键复测。',
    });
    setViewMode('manager');
    setActiveTab('config');
  };

  const updateCollabRule = (fn) => {
    setState((prev) => ({
      ...prev,
      rules: prev.rules.map((r) => (r.id === activeRule.id ? fn(r) : r)),
    }));
  };

  const assembledPrompt = useMemo(
    () => buildAssembledPrompt({ ...activeRule, ...draft }, evalInput),
    [activeRule, draft, evalInput]
  );

  // ---------- Render Evaluation View (批改测试) ----------
  if (viewMode === 'evaluate') {
    const compA = (activeRule.debugLogs || []).find((l) => l.id === compareIds[0]);
    const compB = (activeRule.debugLogs || []).find((l) => l.id === compareIds[1]);

    return (
      <div className="ca-eval-shell">
        <header className="ca-eval-header">
          <div className="ca-eval-hleft">
            <button type="button" className="ca-return-btn" onClick={() => setViewMode('manager')}>
              <CaretLeft size={16} />
              返回
            </button>
            <span className="ca-divider-v" />
            <h2>批改测试</h2>
            <span className="ca-ver-pill">{activeRule.version}</span>
          </div>
          <div className="ca-eval-hright">
            <label className="ca-inline-select">
              <span>载入样本</span>
              <select
                aria-label="载入测试样本"
                value={evalInput.sampleId || ''}
                onChange={(e) => {
                  const found = (activeRule.samples || []).find((s) => s.id === e.target.value);
                  if (found) {
                    setEvalInput({
                      sampleId: found.id,
                      sampleTitle: found.title,
                      question: found.question,
                      maxScore: found.maxScore,
                      referenceAnswer: found.referenceAnswer || '',
                      answer: found.answer,
                      attachment: null,
                    });
                  }
                }}
              >
                <option value="">选择测试样本</option>
                {(activeRule.samples || []).map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.title}
                  </option>
                ))}
              </select>
            </label>
            <label className="ca-inline-select">
              <span>批改规则</span>
              <select
                aria-label="切换批改规则"
                value={activeRule.id}
                onChange={(e) => selectRule(e.target.value)}
              >
                {state.rules.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.name}（{r.version}）
                  </option>
                ))}
              </select>
            </label>
            <button
              type="button"
              className="ca-btn-soft"
              onClick={() => {
                setViewMode('manager');
                setActiveTab('trace');
                setTraceSubTab('logs');
              }}
            >
              <ClockCounterClockwise size={15} />
              调试记录 ({activeRule.debugLogs?.length || 0})
            </button>
          </div>
        </header>

        <div className="ca-eval-grid">
          <div className="ca-eval-left">
            <div className="ca-eval-field">
              <label className="ca-eval-label" htmlFor="eval-question">
                题目
              </label>
              <textarea
                id="eval-question"
                className="ca-eval-textarea sm"
                placeholder="请输入作业题目或评测要求"
                value={evalInput.question}
                onChange={(e) => setEvalInput({ ...evalInput, question: e.target.value })}
              />
            </div>

            <div className="ca-eval-row-mid">
              <div className="ca-eval-field inline">
                <label className="ca-eval-label" htmlFor="eval-score">
                  分值
                </label>
                <input
                  id="eval-score"
                  type="number"
                  min={1}
                  max={100}
                  className="ca-score-input"
                  value={evalInput.maxScore}
                  onChange={(e) =>
                    setEvalInput({
                      ...evalInput,
                      maxScore: Math.max(1, Math.min(100, Number(e.target.value) || 1)),
                    })
                  }
                />
                <span className="ca-unit">分</span>
              </div>
              <button
                type="button"
                className="ca-link-btn"
                onClick={() => setRefExpanded((v) => !v)}
              >
                参考答案 {refExpanded ? <CaretUp size={13} /> : <CaretDown size={13} />}
              </button>
            </div>

            {refExpanded && (
              <div className="ca-eval-field">
                <label className="ca-eval-label" htmlFor="eval-ref">
                  参考答案
                </label>
                <textarea
                  id="eval-ref"
                  className="ca-eval-textarea sm"
                  placeholder="可选填写参考答案或得分要点"
                  value={evalInput.referenceAnswer}
                  onChange={(e) => setEvalInput({ ...evalInput, referenceAnswer: e.target.value })}
                />
              </div>
            )}

            <div className="ca-eval-field">
              <span className="ca-eval-label">作答附件</span>
              <div className="ca-upload-zone">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".pdf,.docx"
                  hidden
                  onChange={(e) => handleFilePick(e.target.files?.[0])}
                />
                {evalInput.attachment ? (
                  <div className="ca-attached-file">
                    <span>
                      {evalInput.attachment.name}（{Math.max(1, Math.round(evalInput.attachment.size / 1024))} KB）
                    </span>
                    <button
                      type="button"
                      className="ca-icon-danger"
                      aria-label="移除附件"
                      onClick={() => setEvalInput({ ...evalInput, attachment: null })}
                    >
                      <X size={14} />
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    className="ca-upload-trigger"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    <FileArrowUp size={16} />
                    可上传 1 个 .pdf/.docx 文件，文件不超过10M
                  </button>
                )}
              </div>
            </div>

            <div className="ca-eval-field ca-eval-field-grow">
              <label className="ca-eval-label" htmlFor="eval-answer">
                作答内容
              </label>
              <textarea
                id="eval-answer"
                className="ca-eval-textarea lg"
                placeholder="请粘贴或输入学生作答内容，或通过右上角「载入样本」快速填充"
                value={evalInput.answer}
                onChange={(e) => setEvalInput({ ...evalInput, answer: e.target.value })}
              />
            </div>
          </div>

          <div className="ca-eval-right">
            <div className="ca-eval-rtabs" role="tablist">
              <button
                type="button"
                role="tab"
                aria-selected={evalRightTab === 'result'}
                className={evalRightTab === 'result' ? 'active' : ''}
                onClick={() => setEvalRightTab('result')}
              >
                <Sparkle size={15} />
                模型返回结果
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={evalRightTab === 'rule'}
                className={evalRightTab === 'rule' ? 'active' : ''}
                onClick={() => setEvalRightTab('rule')}
              >
                <ListChecks size={15} />
                当前规则配置
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={evalRightTab === 'compare'}
                className={evalRightTab === 'compare' ? 'active' : ''}
                onClick={() => setEvalRightTab('compare')}
              >
                <GitDiff size={15} />
                历史版本对比
              </button>
            </div>

            <div className="ca-eval-rbody">
              {evalRightTab === 'result' && (
                <>
                  {!latestResultLog ? (
                    <div className="ca-eval-empty">
                      <Sparkle size={38} />
                      <strong>等待发起批改测试</strong>
                      <p>点击底部「开始评分」，此处将展示结构化评分、评语、批注与原始 JSON 返回结果，并自动写入调试追溯日志。</p>
                    </div>
                  ) : (
                    <div className="ca-result-panel">
                      <div className="ca-result-head">
                        <div className="ca-score-hero">
                          <strong>{latestResultLog.result.totalScore}</strong>
                          <span>/ {latestResultLog.result.maxScore} 分</span>
                        </div>
                        <div className="ca-result-meta">
                          <span>记录编号：{latestResultLog.id}</span>
                          <span>生效版本：{latestResultLog.ruleVersion}</span>
                          <span>耗时：{latestResultLog.latencyMs} ms</span>
                        </div>
                        <div className="ca-fmt-switch">
                          <button
                            type="button"
                            className={resultFormat === 'structured' ? 'active' : ''}
                            onClick={() => setResultFormat('structured')}
                          >
                            结构化
                          </button>
                          <button
                            type="button"
                            className={resultFormat === 'json' ? 'active' : ''}
                            onClick={() => setResultFormat('json')}
                          >
                            <Code size={13} />
                            原始 JSON
                          </button>
                        </div>
                      </div>

                      {resultFormat === 'json' ? (
                        <pre className="ca-json-box">{latestResultLog.result.rawJson}</pre>
                      ) : (
                        <>
                          <div className="ca-sub-block">
                            <h4>分项得分与扣分依据</h4>
                            <table className="ca-mini-table">
                              <thead>
                                <tr>
                                  <th>指标</th>
                                  <th className="ca-center">得分</th>
                                  <th>扣分说明</th>
                                </tr>
                              </thead>
                              <tbody>
                                {latestResultLog.result.scoreBreakdown.map((item) => (
                                  <tr key={item.id}>
                                    <td>
                                      <strong>{item.code}</strong> {item.description}
                                    </td>
                                    <td className="ca-center ca-nowrap">
                                      <b className="ca-score-blue">{item.score}</b> / {item.maxScore}
                                    </td>
                                    <td className="ca-muted">{item.deductionReason}</td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>

                          {latestResultLog.result.comment && (
                            <div className="ca-sub-block">
                              <h4>AI 综合评语</h4>
                              <p className="ca-comment-text">{latestResultLog.result.comment}</p>
                            </div>
                          )}

                          {latestResultLog.result.annotations?.length > 0 && (
                            <div className="ca-sub-block">
                              <h4>原文批注（{latestResultLog.result.annotations.length} 处）</h4>
                              <div className="ca-annotated-doc">
                                {highlightText(latestResultLog.input.answer, latestResultLog.result.annotations)}
                              </div>
                              <ul className="ca-annotation-list">
                                {latestResultLog.result.annotations.map((ann, idx) => (
                                  <li key={idx}>
                                    <span className="ca-ann-tag">{ann.type || '批注'}</span>
                                    <div>
                                      <q>{ann.original}</q>
                                      <p>{ann.annotation}</p>
                                    </div>
                                  </li>
                                ))}
                              </ul>
                            </div>
                          )}
                        </>
                      )}

                      <div className="ca-result-actions">
                        <button
                          type="button"
                          className="ca-btn-soft"
                          onClick={() =>
                            setSampleModal({
                              title: evalInput.sampleTitle || `样本_${activeRule.version}_${new Date().toTimeString().slice(0, 5)}`,
                              question: evalInput.question,
                              maxScore: evalInput.maxScore,
                              referenceAnswer: evalInput.referenceAnswer,
                              answer: evalInput.answer,
                            })
                          }
                        >
                          <Plus size={14} />
                          保存为测试样本
                        </button>
                        <button
                          type="button"
                          className="ca-btn-primary-sm"
                          onClick={handleIterateFromResult}
                        >
                          {isReadonly ? '创建副本并优化规则' : '基于结果修改规则'}
                        </button>
                      </div>
                    </div>
                  )}
                </>
              )}

              {evalRightTab === 'rule' && (
                <div className="ca-rule-peek">
                  <div className="ca-peek-head">
                    <strong>{activeRule.name}</strong>
                    <span className="ca-ver-pill">{activeRule.version}</span>
                    <span className="ca-type-pill">{activeRule.ruleType}</span>
                  </div>
                  {activeRule.mode === 'math-special' ? (
                    <div className="ca-sub-block">
                      <h4>专项配置</h4>
                      <p className="ca-muted">
                        识别模式：{activeRule.specialConfig?.recognitionMode === 'handwriting-only' ? '仅手写体' : '打印体/手写体'} · 点评开关：{activeRule.specialConfig?.reviewSwitch ? '开启' : '关闭'}
                      </p>
                    </div>
                  ) : (
                    <>
                      <div className="ca-sub-block">
                        <h4>评价指标（总权重 {computeTotalWeight(activeRule.rubric)}）</h4>
                        <table className="ca-mini-table">
                          <thead>
                            <tr>
                              <th>评价项目</th>
                              <th>详细指标</th>
                              <th className="ca-center">权重</th>
                            </tr>
                          </thead>
                          <tbody>
                            {(activeRule.rubric || []).map((g) =>
                              g.items.map((it, i) => (
                                <tr key={it.id}>
                                  <td>{i === 0 ? <strong>{g.title}</strong> : ''}</td>
                                  <td>{it.code} {it.description}</td>
                                  <td className="ca-center">{it.weight}</td>
                                </tr>
                              ))
                            )}
                          </tbody>
                        </table>
                      </div>
                      <div className="ca-sub-block">
                        <h4>指令要求</h4>
                        <pre className="ca-prompt-pre">{activeRule.instructionPrompt}</pre>
                      </div>
                      <div className="ca-sub-block">
                        <h4>输出要求</h4>
                        <pre className="ca-prompt-pre">{activeRule.outputPrompt}</pre>
                      </div>
                    </>
                  )}
                </div>
              )}

              {evalRightTab === 'compare' && (
                <div className="ca-compare-panel">
                  {(activeRule.debugLogs || []).length < 2 ? (
                    <div className="ca-eval-empty">
                      <GitDiff size={36} />
                      <strong>至少需要 2 条调试记录进行对比</strong>
                      <p>迭代修改规则后再次运行批改测试，即可并排核验各版本得分变化与评语差异。</p>
                    </div>
                  ) : (
                    <>
                      <div className="ca-compare-pickers">
                        <label>
                          <span>对比记录 A</span>
                          <select value={compareIds[0]} onChange={(e) => setCompareIds([e.target.value, compareIds[1]])}>
                            {activeRule.debugLogs.map((l) => (
                              <option key={l.id} value={l.id}>
                                {l.id} · {l.ruleVersion} · {l.result.totalScore}分
                              </option>
                            ))}
                          </select>
                        </label>
                        <label>
                          <span>对比记录 B</span>
                          <select value={compareIds[1]} onChange={(e) => setCompareIds([compareIds[0], e.target.value])}>
                            {activeRule.debugLogs.map((l) => (
                              <option key={l.id} value={l.id}>
                                {l.id} · {l.ruleVersion} · {l.result.totalScore}分
                              </option>
                            ))}
                          </select>
                        </label>
                      </div>
                      {compA && compB && (
                        <div className="ca-compare-grid">
                          {[compA, compB].map((item, idx) => (
                            <div key={item.id} className="ca-compare-card">
                              <header>
                                <span className="ca-ver-pill">{item.ruleVersion}</span>
                                <strong>{item.id}</strong>
                                <b>{item.result.totalScore} / {item.result.maxScore}</b>
                              </header>
                              <p className="ca-compare-sample">样本：{item.sampleTitle}</p>
                              <div className="ca-compare-comment">{item.result.comment || '未生成评语'}</div>
                              <ul className="ca-compare-scores">
                                {item.result.scoreBreakdown.map((s) => (
                                  <li key={s.id}>
                                    <span>{s.code}</span>
                                    <b>{s.score}/{s.maxScore}</b>
                                  </li>
                                ))}
                              </ul>
                              {idx === 0 && compB && (
                                <p className="ca-compare-delta">
                                  较记录 B 总分差：{(compA.result.totalScore - compB.result.totalScore).toFixed(1)} 分
                                </p>
                              )}
                            </div>
                          ))}
                        </div>
                      )}
                    </>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>

        <footer className="ca-eval-footer">
          <span />
          <button
            type="button"
            className="ca-btn-confirm"
            disabled={!evalInput.answer.trim() || isEvaluating}
            onClick={handleRunEvaluation}
          >
            {isEvaluating ? '评分中…' : '开始评分'}
          </button>
          <button
            type="button"
            className="ca-link-btn blue"
            onClick={() => setPromptPreviewOpen(true)}
          >
            提示词预览
          </button>
        </footer>

        {promptPreviewOpen && (
          <Modal
            title="提示词预览"
            className="wide ca-modal"
            onClose={() => setPromptPreviewOpen(false)}
            footer={
              <>
                <button
                  type="button"
                  className="outlined"
                  onClick={() => {
                    navigator.clipboard?.writeText(assembledPrompt).catch(() => {});
                    onNotice?.('已复制完整提示词');
                  }}
                >
                  <Copy size={15} />
                  复制提示词
                </button>
                <button type="button" className="primary" onClick={() => setPromptPreviewOpen(false)}>
                  关闭
                </button>
              </>
            }
          >
            <pre className="ca-json-box ca-prompt-modal">{assembledPrompt}</pre>
          </Modal>
        )}

        {sampleModal && (
          <Modal
            title="保存为测试样本"
            className="ca-modal"
            onClose={() => setSampleModal(null)}
            footer={
              <>
                <button type="button" className="outlined" onClick={() => setSampleModal(null)}>
                  取消
                </button>
                <button
                  type="button"
                  className="primary"
                  onClick={() => {
                    setState((prev) => saveTestSample(prev, activeRule.id, sampleModal));
                    setSampleModal(null);
                    onNotice?.('已保存为测试样本');
                  }}
                >
                  保存样本
                </button>
              </>
            }
          >
            <div className="ca-modal-form">
              <label>
                <span>样本名称</span>
                <input
                  value={sampleModal.title}
                  onChange={(e) => setSampleModal({ ...sampleModal, title: e.target.value })}
                />
              </label>
              <label>
                <span>题目内容</span>
                <textarea
                  rows={2}
                  value={sampleModal.question}
                  onChange={(e) => setSampleModal({ ...sampleModal, question: e.target.value })}
                />
              </label>
              <label>
                <span>作答内容</span>
                <textarea
                  rows={4}
                  value={sampleModal.answer}
                  onChange={(e) => setSampleModal({ ...sampleModal, answer: e.target.value })}
                />
              </label>
            </div>
          </Modal>
        )}
      </div>
    );
  }

  // ---------- Render Manager View (智能批改主工作区) ----------
  return (
    <div className="ca-manager-layout">
      <aside className="ca-side-panel" aria-label="批改规则列表">
        <h4 className="ca-side-title">智能批改</h4>
        <div className="ca-rule-tabs" role="tablist" aria-label="规则归属筛选">
          {[
            ['all', '全部'],
            ['mine', '我的'],
            ['shared', '他人共享'],
          ].map(([id, label]) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={filterScope === id}
              className={filterScope === id ? 'active' : ''}
              onClick={() => setFilterScope(id)}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="ca-rule-list-scroll">
          {groupedRules.map((group) => (
            <div key={group.key} className="ca-rule-group">
              <div className="ca-rule-group-title">{group.label}</div>
              {group.items.length ? (
                <ul className="ca-rule-list">
                  {group.items.map((rule) => (
                    <li key={rule.id} className={`ca-rule-item ${rule.id === activeRule.id ? 'active' : ''}`}>
                      <button
                        type="button"
                        className="ca-rule-item-btn"
                        onClick={() => selectRule(rule.id)}
                      >
                        <span className="ca-rule-item-name">{rule.name}</span>
                        {rule.scope !== 'system' && <small className="ca-mini-ver">{rule.version}</small>}
                      </button>
                      {rule.scope === 'mine' && (
                        <button
                          type="button"
                          className="ca-rule-del"
                          aria-label={`删除规则${rule.name}`}
                          onClick={(e) => {
                            e.stopPropagation();
                            setState((prev) => deleteCustomRule(prev, rule.id));
                            onNotice?.(`已删除规则「${rule.name}」`);
                          }}
                        >
                          <Trash size={13} />
                        </button>
                      )}
                    </li>
                  ))}
                </ul>
              ) : (
                <div className="ca-rule-empty">暂无规则</div>
              )}
            </div>
          ))}
        </div>

        <div className="ca-side-footer" ref={createMenuRef}>
          {createMenuOpen && (
            <div className="ca-create-popover" role="menu" aria-label="选择新建批改规则类型">
              {RULE_TYPES.map((type) => (
                <button
                  key={type}
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setCreateMenuOpen(false);
                    setCreateModal({ ruleType: type, name: '' });
                  }}
                >
                  {type}
                </button>
              ))}
            </div>
          )}
          <button
            type="button"
            className="ca-create-btn"
            aria-haspopup="menu"
            aria-expanded={createMenuOpen}
            onClick={() => setCreateMenuOpen((v) => !v)}
          >
            <Plus size={14} weight="bold" />
            <span>新建批改规则</span>
            {createMenuOpen ? <CaretDown size={13} /> : <CaretUp size={13} />}
          </button>
        </div>
      </aside>

      <section className="ca-main-panel">
        <header className="ca-main-header">
          <div className="ca-main-title-row">
            {isReadonly ? (
              <h3>{activeRule.name}</h3>
            ) : (
              <input
                className="ca-title-input"
                aria-label="规则名称"
                value={draft.name}
                onChange={(e) => updateDraft((d) => (d.name = e.target.value))}
              />
            )}
            <button type="button" className="ca-copy-btn" onClick={() => handleClone(activeRule.id, false)}>
              <Copy size={14} />
              创建副本
            </button>
            {activeRule.scope !== 'system' && (
              <>
                <span className="ca-ver-pill">{activeRule.version}</span>
                <label className="ca-switch-inline" title={activeRule.enabled ? '当前已启用' : '当前已停用'}>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={Boolean(activeRule.enabled)}
                    className={`switch ${activeRule.enabled ? 'on' : ''}`}
                    onClick={() => {
                      setState((prev) => toggleRuleEnabled(prev, activeRule.id));
                      onNotice?.(activeRule.enabled ? '已停用该规则' : '已启用该规则');
                    }}
                  >
                    <span />
                  </button>
                </label>
              </>
            )}
          </div>

          <div className="ca-header-right">
            <div className="ca-view-tabs" role="tablist" aria-label="规则管理视图">
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'config'}
                className={activeTab === 'config' ? 'active' : ''}
                onClick={() => setActiveTab('config')}
              >
                规则配置
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'trace'}
                className={activeTab === 'trace' ? 'active' : ''}
                onClick={() => setActiveTab('trace')}
              >
                调试与追溯记录
                <span className="ca-tab-badge">
                  {(activeRule.debugLogs?.length || 0) + (activeRule.versions?.length || 0)}
                </span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'collab'}
                className={activeTab === 'collab' ? 'active' : ''}
                onClick={() => setActiveTab('collab')}
              >
                协作与权限
                <span className="ca-tab-badge">{activeRule.collaborators?.length || 0}</span>
              </button>
            </div>

            {!isReadonly && dirty && activeTab === 'config' && (
              <div className="ca-dirty-actions">
                <button
                  type="button"
                  className="ca-btn-soft"
                  onClick={() => {
                    setDraft(makeDraftFromRule(activeRule));
                    setDirty(false);
                  }}
                >
                  放弃更改
                </button>
                <button type="button" className="ca-btn-primary-sm" onClick={() => setSaveModal(true)}>
                  保存修改
                </button>
              </div>
            )}
          </div>
        </header>

        <div className="ca-body-scroll">
          <div className={`ca-content-inner ${activeTab !== 'config' ? 'wide' : ''}`}>
            {activeTab === 'config' && (
              <>
                {iterateBanner && (
                  <div className="ca-iterate-banner">
                    <div>
                      <strong>基于调试结果迭代规则</strong>
                      <span>
                        {iterateBanner.score ? `上次得分 ${iterateBanner.score} · ` : ''}
                        {iterateBanner.note}
                      </span>
                    </div>
                    <div className="ca-iterate-btns">
                      {dirty && (
                        <button type="button" className="ca-btn-primary-sm" onClick={() => setSaveModal(true)}>
                          保存并前往复测
                        </button>
                      )}
                      <button type="button" className="ca-icon-close" onClick={() => setIterateBanner(null)}>
                        <X size={14} />
                      </button>
                    </div>
                  </div>
                )}

                {draft.mode === 'math-special' ? (
                  <section className="ca-special-card">
                    <div className="ca-special-head">
                      <h3>{activeRule.name}</h3>
                      <p>
                        根据题目内容和答案解析自动评分，评分标准不可自定义
                        <br />
                        为保证批改效果，建议学生使用纯文字或纯图片进行作答
                      </p>
                    </div>
                    <div className="ca-special-row">
                      <h4>作答内容识别</h4>
                      <div className="ca-radio-group">
                        <label>
                          <input
                            type="radio"
                            name="recMode"
                            disabled={isReadonly}
                            checked={(draft.specialConfig?.recognitionMode || 'print-or-handwriting') === 'print-or-handwriting'}
                            onChange={() =>
                              updateDraft((d) => {
                                d.specialConfig = { ...(d.specialConfig || {}), recognitionMode: 'print-or-handwriting' };
                              })
                            }
                          />
                          打印体/手写体
                        </label>
                        <label>
                          <input
                            type="radio"
                            name="recMode"
                            disabled={isReadonly}
                            checked={draft.specialConfig?.recognitionMode === 'handwriting-only'}
                            onChange={() =>
                              updateDraft((d) => {
                                d.specialConfig = { ...(d.specialConfig || {}), recognitionMode: 'handwriting-only' };
                              })
                            }
                          />
                          仅手写体 <small>非手写体上报异常</small>
                        </label>
                      </div>
                    </div>
                    <div className="ca-special-row">
                      <h4>点评开关</h4>
                      <span className={draft.specialConfig?.reviewSwitch !== false ? 'ca-status-on' : 'ca-muted'}>
                        {draft.specialConfig?.reviewSwitch !== false ? '开启' : '关闭'}
                      </span>
                    </div>
                    <div className="ca-special-row">
                      <h4>AI图片标注（内测）</h4>
                      <div>
                        <span className={draft.specialConfig?.imageAnnotation ? 'ca-status-on' : 'ca-muted'}>
                          {draft.specialConfig?.imageAnnotation ? '开启' : '关闭'}
                        </span>
                        <p className="ca-muted small">附件AI批改（图片、docx、PDF）无批注；AI图片标注会提高批改失败率，请谨慎开启。</p>
                      </div>
                    </div>
                  </section>
                ) : (
                  <>
                    <section className="ca-rubric-card">
                      <table className="ca-rubric-table">
                        <thead>
                          <tr>
                            <th style={{ width: '24%' }}>评价项目</th>
                            <th style={{ width: '64%' }}>详细指标</th>
                            <th style={{ width: '12%' }}>权重 ({currentTotalWeight})</th>
                          </tr>
                        </thead>
                        <tbody>
                          {(draft.rubric || []).map((group, gIdx) => (
                            <tr key={group.id}>
                              <td className="ca-group-cell">
                                {isReadonly ? (
                                  <>
                                    <strong>{group.title}</strong>
                                    <span className="ca-group-weight"> ({computeGroupWeight(group)})</span>
                                  </>
                                ) : (
                                  <div className="ca-group-edit">
                                    <input
                                      aria-label={`评价项目${gIdx + 1}`}
                                      value={group.title}
                                      onChange={(e) =>
                                        updateDraft((d) => {
                                          d.rubric[gIdx].title = e.target.value;
                                        })
                                      }
                                    />
                                    <div className="ca-group-meta">
                                      <span>权重 {computeGroupWeight(group)}</span>
                                      <button
                                        type="button"
                                        className="ca-text-link"
                                        onClick={() =>
                                          updateDraft((d) => {
                                            const n = d.rubric[gIdx].items.length + 1;
                                            d.rubric[gIdx].items.push({
                                              id: uid('ind'),
                                              code: `${gIdx + 1}.${n}`,
                                              description: '新增细则描述',
                                              weight: 5,
                                            });
                                          })
                                        }
                                      >
                                        + 指标
                                      </button>
                                      {draft.rubric.length > 1 && (
                                        <button
                                          type="button"
                                          className="ca-icon-danger"
                                          aria-label={`删除项目${group.title}`}
                                          onClick={() =>
                                            updateDraft((d) => {
                                              d.rubric.splice(gIdx, 1);
                                            })
                                          }
                                        >
                                          <Trash size={13} />
                                        </button>
                                      )}
                                    </div>
                                  </div>
                                )}
                              </td>
                              <td colSpan={2} className="ca-nested-td">
                                <table className="ca-nested-table">
                                  <tbody>
                                    {group.items.map((item, iIdx) => (
                                      <tr key={item.id}>
                                        <td style={{ width: '85%' }}>
                                          {isReadonly ? (
                                            <>
                                              <span className="ca-code">{item.code}</span> {item.description}
                                            </>
                                          ) : (
                                            <div className="ca-ind-edit">
                                              <span className="ca-code">{item.code}</span>
                                              <input
                                                aria-label={`指标${item.code}`}
                                                value={item.description}
                                                onChange={(e) =>
                                                  updateDraft((d) => {
                                                    d.rubric[gIdx].items[iIdx].description = e.target.value;
                                                  })
                                                }
                                              />
                                              {group.items.length > 1 && (
                                                <button
                                                  type="button"
                                                  className="ca-icon-danger"
                                                  aria-label={`删除指标${item.code}`}
                                                  onClick={() =>
                                                    updateDraft((d) => {
                                                      d.rubric[gIdx].items.splice(iIdx, 1);
                                                    })
                                                  }
                                                >
                                                  <X size={13} />
                                                </button>
                                              )}
                                            </div>
                                          )}
                                        </td>
                                        <td style={{ width: '15%' }} className="ca-center">
                                          {isReadonly ? (
                                            item.weight
                                          ) : (
                                            <input
                                              type="number"
                                              min={0}
                                              max={100}
                                              className="ca-weight-input"
                                              aria-label={`指标${item.code}权重`}
                                              value={item.weight}
                                              onChange={(e) =>
                                                updateDraft((d) => {
                                                  d.rubric[gIdx].items[iIdx].weight = Math.max(0, Number(e.target.value) || 0);
                                                })
                                              }
                                            />
                                          )}
                                        </td>
                                      </tr>
                                    ))}
                                  </tbody>
                                </table>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                      {!isReadonly && (
                        <div className="ca-rubric-add-bar">
                          <button
                            type="button"
                            className="ca-btn-soft"
                            onClick={() =>
                              updateDraft((d) => {
                                const idx = d.rubric.length + 1;
                                d.rubric.push({
                                  id: uid('grp'),
                                  title: `新评价项目 ${idx}`,
                                  items: [
                                    { id: uid('ind'), code: `${idx}.1`, description: '请填写详细评分标准', weight: 10 },
                                  ],
                                });
                              })
                            }
                          >
                            <Plus size={14} />
                            新增评价项目
                          </button>
                        </div>
                      )}
                    </section>

                    <section className="ca-field-card">
                      <label className="ca-field-label" htmlFor="ca-instruction">
                        <b>*</b> 指令要求
                      </label>
                      <div className="ca-field-control">
                        <textarea
                          id="ca-instruction"
                          className="ca-textarea"
                          disabled={isReadonly}
                          placeholder="在此输入指令要求"
                          value={draft.instructionPrompt}
                          onChange={(e) => updateDraft((d) => (d.instructionPrompt = e.target.value))}
                        />
                        {!isReadonly && (
                          <button
                            type="button"
                            className="ca-reset-prompt"
                            title="恢复默认提示词"
                            aria-label="恢复默认指令要求"
                            onClick={() =>
                              updateDraft((d) => {
                                d.instructionPrompt = activeRule.id.startsWith('rule-plc')
                                  ? DEFAULT_PLC_INSTRUCTION_PROMPT
                                  : DEFAULT_INSTRUCTION_PROMPT;
                              })
                            }
                          >
                            <ArrowCounterClockwise size={15} />
                          </button>
                        )}
                      </div>
                    </section>

                    <section className="ca-field-card">
                      <label className="ca-field-label" htmlFor="ca-output">
                        <b>*</b> 输出要求
                      </label>
                      <div className="ca-field-control">
                        <textarea
                          id="ca-output"
                          className="ca-textarea"
                          disabled={isReadonly}
                          placeholder="在此输入输出要求"
                          value={draft.outputPrompt}
                          onChange={(e) => updateDraft((d) => (d.outputPrompt = e.target.value))}
                        />
                        {!isReadonly && (
                          <button
                            type="button"
                            className="ca-reset-prompt"
                            title="恢复默认输出要求"
                            aria-label="恢复默认输出要求"
                            onClick={() =>
                              updateDraft((d) => {
                                d.outputPrompt = activeRule.id.startsWith('rule-plc')
                                  ? DEFAULT_PLC_OUTPUT_PROMPT
                                  : DEFAULT_OUTPUT_PROMPT;
                              })
                            }
                          >
                            <ArrowCounterClockwise size={15} />
                          </button>
                        )}
                      </div>
                    </section>

                    <section className="ca-review-card">
                      <div className="ca-review-row">
                        <span className="ca-field-label">点评开关</span>
                        <div className="ca-checkbox-row">
                          <label className="ca-check">
                            <input
                              type="checkbox"
                              disabled={isReadonly}
                              checked={draft.reviewConfig?.generateComment !== false}
                              onChange={(e) =>
                                updateDraft((d) => {
                                  d.reviewConfig.generateComment = e.target.checked;
                                })
                              }
                            />
                            生成评语
                          </label>
                          <label className="ca-check">
                            <input
                              type="checkbox"
                              disabled={isReadonly}
                              checked={draft.reviewConfig?.generateAnnotations !== false}
                              onChange={(e) =>
                                updateDraft((d) => {
                                  d.reviewConfig.generateAnnotations = e.target.checked;
                                })
                              }
                            />
                            生成批注
                          </label>
                        </div>
                      </div>
                      <div className="ca-review-row">
                        <span className="ca-field-label">点评方向</span>
                        <div className="ca-review-val">
                          {isReadonly ? (
                            draft.reviewConfig?.direction || '无'
                          ) : (
                            <textarea
                              className="ca-textarea sm"
                              aria-label="点评方向"
                              placeholder="填写模型点评关注的维度"
                              value={draft.reviewConfig?.direction || ''}
                              onChange={(e) =>
                                updateDraft((d) => {
                                  d.reviewConfig.direction = e.target.value;
                                })
                              }
                            />
                          )}
                        </div>
                      </div>
                      <div className="ca-review-row">
                        <span className="ca-field-label">点评风格</span>
                        <div className="ca-style-tags">
                          {isReadonly ? (
                            draft.reviewConfig?.styles?.length ? (
                              draft.reviewConfig.styles.map((s) => (
                                <span key={s} className="ca-style-pill active">
                                  {s}
                                </span>
                              ))
                            ) : (
                              <span className="ca-muted">无</span>
                            )
                          ) : (
                            <>
                              {Array.from(
                                new Set([...REVIEW_STYLE_OPTIONS, ...(draft.reviewConfig?.styles || [])])
                              ).map((s) => {
                                const on = (draft.reviewConfig?.styles || []).includes(s);
                                return (
                                  <button
                                    key={s}
                                    type="button"
                                    className={`ca-style-pill ${on ? 'active' : ''}`}
                                    onClick={() =>
                                      updateDraft((d) => {
                                        const set = new Set(d.reviewConfig.styles || []);
                                        if (set.has(s)) set.delete(s);
                                        else set.add(s);
                                        d.reviewConfig.styles = Array.from(set);
                                      })
                                    }
                                  >
                                    {on && <Check size={12} />}
                                    {s}
                                  </button>
                                );
                              })}
                              <input
                                className="ca-style-add"
                                placeholder="+ 自定义风格回车"
                                value={newStyleText}
                                onChange={(e) => setNewStyleText(e.target.value)}
                                onKeyDown={(e) => {
                                  if (e.key === 'Enter' && newStyleText.trim()) {
                                    e.preventDefault();
                                    const val = newStyleText.trim();
                                    updateDraft((d) => {
                                      if (!d.reviewConfig.styles.includes(val)) {
                                        d.reviewConfig.styles.push(val);
                                      }
                                    });
                                    setNewStyleText('');
                                  }
                                }}
                              />
                            </>
                          )}
                        </div>
                      </div>
                    </section>
                  </>
                )}
              </>
            )}

            {activeTab === 'trace' && (
              <div className="ca-trace-wrap">
                <div className="ca-trace-stats">
                  <div className="ca-stat-card">
                    <span>调试日志</span>
                    <strong>{activeRule.debugLogs?.length || 0}</strong>
                  </div>
                  <div className="ca-stat-card">
                    <span>测试样本</span>
                    <strong>{activeRule.samples?.length || 0}</strong>
                  </div>
                  <div className="ca-stat-card">
                    <span>规则版本</span>
                    <strong>{activeRule.versions?.length || 0}</strong>
                  </div>
                  <div className="ca-stat-card">
                    <span>最近更新</span>
                    <strong className="sm">{activeRule.updatedAt}</strong>
                  </div>
                  <div className="ca-trace-exports">
                    <button
                      type="button"
                      className="ca-btn-soft"
                      onClick={() => {
                        downloadFile(
                          `${activeRule.name}_调试追溯日志.csv`,
                          exportRuleTraceCsv(activeRule),
                          'text/csv;charset=utf-8'
                        );
                        onNotice?.('已导出调试追溯日志 CSV');
                      }}
                    >
                      <DownloadSimple size={15} />
                      导出 CSV
                    </button>
                    <button
                      type="button"
                      className="ca-btn-soft"
                      onClick={() => {
                        downloadFile(
                          `${activeRule.name}_完整追溯档案.json`,
                          exportRuleTraceJson(activeRule),
                          'application/json'
                        );
                        onNotice?.('已导出完整追溯档案 JSON');
                      }}
                    >
                      <Code size={15} />
                      导出档案 JSON
                    </button>
                  </div>
                </div>

                <div className="ca-subtabs">
                  {[
                    ['logs', '调试日志', activeRule.debugLogs?.length || 0],
                    ['samples', '测试样本', activeRule.samples?.length || 0],
                    ['versions', '规则版本与修改记录', activeRule.versions?.length || 0],
                  ].map(([id, label, count]) => (
                    <button
                      key={id}
                      type="button"
                      className={traceSubTab === id ? 'active' : ''}
                      onClick={() => setTraceSubTab(id)}
                    >
                      {label}
                      <span>{count}</span>
                    </button>
                  ))}
                </div>

                {traceSubTab === 'logs' && (
                  <div className="ca-card ca-logs-card">
                    <div className="ca-card-head">
                      <h3>调试日志明细</h3>
                      <div className="ca-log-filters">
                        <select
                          aria-label="按规则版本筛选日志"
                          value={logVersionFilter}
                          onChange={(e) => setLogVersionFilter(e.target.value)}
                        >
                          <option value="all">全部版本</option>
                          {versionOptions.map((v) => (
                            <option key={v} value={v}>
                              {v}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                    {filteredLogs.length ? (
                      <div className="ca-logs-split">
                        <div className="ca-logs-list">
                          {filteredLogs.map((log) => (
                            <button
                              key={log.id}
                              type="button"
                              className={`ca-log-item ${selectedLog?.id === log.id ? 'active' : ''}`}
                              onClick={() => setSelectedLogId(log.id)}
                            >
                              <div className="ca-log-top">
                                <strong>{log.id}</strong>
                                <span className="ca-ver-pill">{log.ruleVersion}</span>
                              </div>
                              <p>{log.sampleTitle}</p>
                              <div className="ca-log-bottom">
                                <span>{log.operator}</span>
                                <b>{log.result.totalScore}/{log.result.maxScore}</b>
                              </div>
                            </button>
                          ))}
                        </div>
                        {selectedLog && (
                          <div className="ca-log-detail">
                            <div className="ca-log-dhead">
                              <div>
                                <h4>{selectedLog.id} · {selectedLog.sampleTitle}</h4>
                                <p>
                                  版本 {selectedLog.ruleVersion} · 操作人 {selectedLog.operator} · {selectedLog.timestamp} · 耗时 {selectedLog.latencyMs}ms
                                </p>
                              </div>
                              <button
                                type="button"
                                className="ca-btn-primary-sm"
                                onClick={() =>
                                  openEvaluateView({
                                    id: selectedLog.sampleId,
                                    title: selectedLog.sampleTitle,
                                    question: selectedLog.input.question,
                                    maxScore: selectedLog.input.maxScore,
                                    referenceAnswer: selectedLog.input.referenceAnswer,
                                    answer: selectedLog.input.answer,
                                  })
                                }
                              >
                                <Flask size={14} />
                                用当前规则复测
                              </button>
                            </div>
                            <div className="ca-log-dblock">
                              <h5>模型评分摘要（{selectedLog.result.totalScore} / {selectedLog.result.maxScore} 分）</h5>
                              <p className="ca-comment-text">{selectedLog.result.comment || '未开启评语'}</p>
                            </div>
                            <div className="ca-log-dblock">
                              <h5>输入快照</h5>
                              <p className="ca-muted"><strong>题目：</strong>{selectedLog.input.question || '（空）'}</p>
                              <p className="ca-muted"><strong>作答：</strong>{selectedLog.input.answer}</p>
                            </div>
                            <details className="ca-details-fold">
                              <summary>查看生效提示词与规则快照</summary>
                              <pre className="ca-prompt-pre">{selectedLog.promptSnapshot}</pre>
                            </details>
                            <details className="ca-details-fold">
                              <summary>查看模型返回原始 JSON</summary>
                              <pre className="ca-json-box">{selectedLog.result.rawJson}</pre>
                            </details>
                            <div className="ca-log-dblock">
                              <label htmlFor="ca-log-note">迭代备注</label>
                              <textarea
                                id="ca-log-note"
                                className="ca-textarea sm"
                                placeholder="记录本次测试发现的问题与下一版修改方向"
                                value={selectedLog.note || ''}
                                onChange={(e) =>
                                  setState((prev) =>
                                    updateDebugLogNote(prev, activeRule.id, selectedLog.id, e.target.value)
                                  )
                                }
                              />
                            </div>
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="ca-empty-inline">暂无调试记录，请点击底部「批改测试」发起首次评测。</div>
                    )}
                  </div>
                )}

                {traceSubTab === 'samples' && (
                  <div className="ca-card">
                    <div className="ca-card-head">
                      <div>
                        <h3>测试样本库</h3>
                        <p>沉淀课程典型作答样本，用于规则迭代后的回归对比验证</p>
                      </div>
                      <button
                        type="button"
                        className="ca-btn-primary-sm"
                        onClick={() =>
                          setSampleModal({
                            title: '',
                            question: '',
                            maxScore: Math.max(10, currentTotalWeight || 100),
                            referenceAnswer: '',
                            answer: '',
                          })
                        }
                      >
                        <Plus size={14} />
                        新增测试样本
                      </button>
                    </div>
                    {(activeRule.samples || []).length ? (
                      <div className="ca-sample-list">
                        {activeRule.samples.map((s) => (
                          <article key={s.id} className="ca-sample-card">
                            <header>
                              <strong>{s.title}</strong>
                              <span className="ca-count-chip">满分 {s.maxScore} · 已测 {s.usageCount || 0} 次</span>
                            </header>
                            <p className="ca-sample-q">题目：{s.question}</p>
                            <p className="ca-sample-a">{s.answer}</p>
                            <footer>
                              <span className="ca-muted">更新于 {s.updatedAt}</span>
                              <div>
                                <button
                                  type="button"
                                  className="ca-btn-soft"
                                  onClick={() => openEvaluateView(s)}
                                >
                                  载入批改测试
                                </button>
                                <button
                                  type="button"
                                  className="ca-icon-danger"
                                  aria-label={`删除样本${s.title}`}
                                  onClick={() => {
                                    setState((prev) => deleteTestSample(prev, activeRule.id, s.id));
                                    onNotice?.(`已删除样本「${s.title}」`);
                                  }}
                                >
                                  <Trash size={14} />
                                </button>
                              </div>
                            </footer>
                          </article>
                        ))}
                      </div>
                    ) : (
                      <div className="ca-empty-inline">暂无测试样本，可点击右上角新增或在批改测试结果页直接保存。</div>
                    )}
                  </div>
                )}

                {traceSubTab === 'versions' && (
                  <div className="ca-card">
                    <div className="ca-card-head">
                      <div>
                        <h3>规则版本与修改记录</h3>
                        <p>每次保存均生成独立版本快照与字段级前后差异，支持随时回溯与回滚</p>
                      </div>
                    </div>
                    <div className="ca-version-timeline">
                      {(activeRule.versions || []).map((ver, idx) => (
                        <article key={ver.id} className="ca-ver-card">
                          <header>
                            <span className={`ca-ver-pill ${idx === 0 ? 'current' : ''}`}>
                              {ver.version} {idx === 0 ? '当前' : ''}
                            </span>
                            <strong>{ver.note}</strong>
                            <span className="ca-muted ca-nowrap">
                              {ver.author}（{ver.role}） · {ver.timestamp}
                            </span>
                          </header>
                          {ver.diffs?.length > 0 && (
                            <ul className="ca-diff-list">
                              {ver.diffs.map((d, di) => (
                                <li key={di}>
                                  <span className="ca-diff-field">{d.label}</span>
                                  <div className="ca-diff-vals">
                                    <span className="before">前：{String(d.before).length > 280 ? `${String(d.before).slice(0, 280)}…` : String(d.before)}</span>
                                    <span className="after">后：{String(d.after).length > 280 ? `${String(d.after).slice(0, 280)}…` : String(d.after)}</span>
                                  </div>
                                </li>
                              ))}
                            </ul>
                          )}
                          <footer>
                            <button
                              type="button"
                              className="ca-btn-soft"
                              onClick={() => setSnapshotModal(ver)}
                            >
                              <Eye size={14} />
                              查看版本快照
                            </button>
                            {!isReadonly && idx > 0 && (
                              <button
                                type="button"
                                className="ca-btn-soft"
                                onClick={() => {
                                  setState((prev) => rollbackRuleToVersion(prev, activeRule.id, ver.id));
                                  onNotice?.(`已回滚至 ${ver.version} 快照并生成新版本`);
                                }}
                              >
                                <ArrowCounterClockwise size={14} />
                                回滚到此版本
                              </button>
                            )}
                          </footer>
                        </article>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {activeTab === 'collab' && (
              <CollabPermissionsPanel
                item={activeRule}
                entityLabel="批改规则"
                readonly={isReadonly}
                onNotice={onNotice}
                onChangeShareScope={(scope) => updateCollabRule((r) => updateItemShareScope(r, scope))}
                onAddCollaborator={(member) => updateCollabRule((r) => addCollaboratorToItem(r, member))}
                onUpdateRole={(colId, role) => updateCollabRule((r) => updateCollaboratorRoleInItem(r, colId, role))}
                onRemoveCollaborator={(colId) => updateCollabRule((r) => removeCollaboratorFromItem(r, colId))}
              />
            )}
          </div>
        </div>

        <footer className="ca-main-footer">
          <button
            type="button"
            className="ca-btn-confirm"
            onClick={() => openEvaluateView()}
          >
            批改测试
            <ArrowRight size={15} />
          </button>
        </footer>
      </section>

      {createModal && (
        <Modal
          title={`新建批改规则（${createModal.ruleType}）`}
          className="ca-modal"
          onClose={() => setCreateModal(null)}
          footer={
            <>
              <button type="button" className="outlined" onClick={() => setCreateModal(null)}>
                取消
              </button>
              <button type="button" className="primary" onClick={handleCreateRuleSubmit}>
                创建规则
              </button>
            </>
          }
        >
          <form onSubmit={handleCreateRuleSubmit} className="ca-modal-form">
            <label>
              <span>规则名称</span>
              <input
                autoFocus
                placeholder={`例如：PLC${createModal.ruleType}规则`}
                value={createModal.name}
                onChange={(e) => setCreateModal({ ...createModal, name: e.target.value })}
              />
            </label>
            <label>
              <span>规则类型</span>
              <select
                value={createModal.ruleType}
                onChange={(e) => setCreateModal({ ...createModal, ruleType: e.target.value })}
              >
                {RULE_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </label>
          </form>
        </Modal>
      )}

      {saveModal && (
        <Modal
          title="保存修改并发布新版本"
          className="ca-modal"
          onClose={() => setSaveModal(false)}
          footer={
            <>
              <button type="button" className="outlined" onClick={() => setSaveModal(false)}>
                取消
              </button>
              <button type="button" className="primary" onClick={handleSaveCommit}>
                保存并生成版本
              </button>
            </>
          }
        >
          <div className="ca-modal-form">
            <label>
              <span>版本升级方式</span>
              <select value={saveBump} onChange={(e) => setSaveBump(e.target.value)}>
                <option value="minor">小版本迭代（如 v2.1 → v2.2）</option>
                <option value="major">大版本发布（如 v2.1 → v3.0）</option>
              </select>
            </label>
            <label>
              <span>本次修改说明</span>
              <textarea
                rows={3}
                autoFocus
                placeholder="简要说明本次调整的指标权重、指令要求或输出格式原因"
                value={saveNote}
                onChange={(e) => setSaveNote(e.target.value)}
              />
            </label>
          </div>
        </Modal>
      )}

      {snapshotModal && (
        <Modal
          title={`版本快照：${snapshotModal.version}`}
          className="wide ca-modal"
          onClose={() => setSnapshotModal(null)}
          footer={
            <button type="button" className="primary" onClick={() => setSnapshotModal(null)}>
              关闭
            </button>
          }
        >
          <div className="ca-modal-form">
            <p className="ca-muted">
              作者：{snapshotModal.author}（{snapshotModal.role}） · 时间：{snapshotModal.timestamp} · 说明：{snapshotModal.note}
            </p>
            <pre className="ca-json-box ca-prompt-modal">
              {JSON.stringify(snapshotModal.snapshot, null, 2)}
            </pre>
          </div>
        </Modal>
      )}

      {sampleModal && (
        <Modal
          title="新增测试样本"
          className="ca-modal"
          onClose={() => setSampleModal(null)}
          footer={
            <>
              <button type="button" className="outlined" onClick={() => setSampleModal(null)}>
                取消
              </button>
              <button
                type="button"
                className="primary"
                onClick={() => {
                  setState((prev) => saveTestSample(prev, activeRule.id, sampleModal));
                  setSampleModal(null);
                  onNotice?.('已保存测试样本');
                }}
              >
                保存
              </button>
            </>
          }
        >
          <div className="ca-modal-form">
            <label>
              <span>样本名称</span>
              <input
                value={sampleModal.title}
                placeholder="例如：顺序控制实验报告样本"
                onChange={(e) => setSampleModal({ ...sampleModal, title: e.target.value })}
              />
            </label>
            <label>
              <span>题目内容</span>
              <textarea
                rows={2}
                value={sampleModal.question}
                onChange={(e) => setSampleModal({ ...sampleModal, question: e.target.value })}
              />
            </label>
            <label>
              <span>满分</span>
              <input
                type="number"
                min={1}
                max={100}
                value={sampleModal.maxScore}
                onChange={(e) => setSampleModal({ ...sampleModal, maxScore: Number(e.target.value) || 100 })}
              />
            </label>
            <label>
              <span>参考答案（选填）</span>
              <textarea
                rows={2}
                value={sampleModal.referenceAnswer}
                onChange={(e) => setSampleModal({ ...sampleModal, referenceAnswer: e.target.value })}
              />
            </label>
            <label>
              <span>学生作答内容</span>
              <textarea
                rows={4}
                value={sampleModal.answer}
                onChange={(e) => setSampleModal({ ...sampleModal, answer: e.target.value })}
              />
            </label>
          </div>
        </Modal>
      )}
    </div>
  );
}
