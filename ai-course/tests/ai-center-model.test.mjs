import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import {
  createDefaultGradingState,
  createDefaultAgentsState,
  computeTotalWeight,
  cloneRuleAsCopy,
  createCustomRule,
  commitRuleChanges,
  rollbackRuleToVersion,
  executeGradingTest,
  addCollaboratorToItem,
  updateCollaboratorRoleInItem,
  removeCollaboratorFromItem,
  exportRuleTraceCsv,
  exportRuleTraceJson,
  exportCollabCsv,
  runAgentDebugMessage,
  commitAgentVersion,
  rollbackAgentVersion,
} from '../src/ai-center/model.mjs';

test('seeded system rules match live Rain Classroom weights and configuration', () => {
  const state = createDefaultGradingState();
  const writing = state.rules.find((r) => r.id === 'sys-writing-full');
  const academic = state.rules.find((r) => r.id === 'sys-academic-paper');
  const math = state.rules.find((r) => r.id === 'sys-math-special');

  assert.equal(writing.name, '写作全文批改');
  assert.equal(computeTotalWeight(writing.rubric), 25);
  assert.equal(writing.rubric.length, 3);
  assert.equal(writing.readonly, true);

  assert.equal(academic.name, '学术论文写作批改');
  assert.equal(computeTotalWeight(academic.rubric), 50);
  assert.equal(academic.rubric.length, 5);

  assert.equal(math.name, '数学专项批改');
  assert.equal(math.mode, 'math-special');
  assert.equal(math.specialConfig.recognitionMode, 'print-or-handwriting');
  assert.equal(math.specialConfig.reviewSwitch, true);
});

test('cloning, editing, version diff, and rollback preserve full traceable history', () => {
  let state = createDefaultGradingState();
  state = cloneRuleAsCopy(state, 'sys-writing-full', '张明远');
  const copy = state.rules.find((r) => r.id === state.activeRuleId);
  assert.equal(copy.readonly, false);
  assert.equal(copy.version, 'v1.0');
  assert.equal(copy.scope, 'mine');

  const nextRubric = JSON.parse(JSON.stringify(copy.rubric));
  nextRubric[0].items[0].weight = 5;
  state = commitRuleChanges(
    state,
    copy.id,
    { rubric: nextRubric, instructionPrompt: copy.instructionPrompt + '\n补充：强化工程规范核验。' },
    { note: '提高目标明确性权重', bump: 'minor' }
  );
  const v11 = state.rules.find((r) => r.id === copy.id);
  assert.equal(v11.version, 'v1.1');
  assert.equal(v11.versions.length, 2);
  assert.ok(v11.versions[0].diffs.some((d) => d.field === 'rubric'));
  assert.ok(v11.versions[0].diffs.some((d) => d.field === 'instructionPrompt'));

  const baseVerId = v11.versions[1].id;
  state = rollbackRuleToVersion(state, copy.id, baseVerId, '张明远');
  const v12 = state.rules.find((r) => r.id === copy.id);
  assert.equal(v12.version, 'v1.2');
  assert.equal(v12.versions.length, 3);
  assert.equal(computeTotalWeight(v12.rubric), 25);
});

test('grading test produces valid JSON, non-cross-line annotations, and traceable debug & collab logs', () => {
  let state = createDefaultGradingState();
  state = createCustomRule(state, { name: 'PLC调试检验规则', ruleType: '文章批改' });
  const ruleId = state.activeRuleId;

  const { state: next, log } = executeGradingTest(state, ruleId, {
    question: '说明急停硬接线与互锁逻辑。',
    maxScore: 100,
    referenceAnswer: '急停硬接线、互锁保护、复测记录',
    answer: '本方案通过急停按钮直接切断安全继电器线圈电源，并将辅助触点回送PLC进行状态监测。\n在调试过程中完成了急停触发与恢复复位测试，确认设备状态切换正常。',
  });
  assert.ok(log);
  assert.ok(log.result.totalScore > 0 && log.result.totalScore <= 100);
  const parsed = JSON.parse(log.result.rawJson);
  assert.equal(parsed.total_score, log.result.totalScore);
  assert.ok(Array.isArray(parsed.annotations));
  for (const ann of parsed.annotations) {
    assert.ok(!ann.original.includes('\n'), 'Annotation original must not span paragraphs');
  }
  const updatedRule = next.rules.find((r) => r.id === ruleId);
  assert.equal(updatedRule.debugLogs.length, 1);
  assert.ok(updatedRule.collabLogs.some((l) => l.actionType === '调试验证'));

  assert.match(exportRuleTraceCsv(updatedRule), /记录ID/);
  assert.equal(JSON.parse(exportRuleTraceJson(updatedRule)).debugLogs.length, 1);
});

test('collaborator permissions and audit logs work for grading rules and custom agents', () => {
  const gState = createDefaultGradingState();
  let rule = gState.rules.find((r) => r.id === 'rule-plc-report');
  const prevLen = rule.collaborators.length;
  rule = addCollaboratorToItem(rule, { name: '周文斌', department: '实训中心', role: 'viewer' }, '张明远');
  assert.equal(rule.collaborators.length, prevLen + 1);
  const added = rule.collaborators.find((c) => c.name === '周文斌');
  rule = updateCollaboratorRoleInItem(rule, added.id, 'publisher', '张明远');
  assert.equal(rule.collaborators.find((c) => c.name === '周文斌').role, 'publisher');
  assert.match(exportCollabCsv(rule), /权限配置结果/);
  rule = removeCollaboratorFromItem(rule, added.id, '张明远');
  assert.equal(rule.collaborators.length, prevLen);
  assert.ok(rule.collabLogs.filter((l) => l.actionType === '权限配置').length >= 3);

  let aState = createDefaultAgentsState();
  const agentId = aState.activeAgentId;
  aState = runAgentDebugMessage(aState, agentId, '急停按钮常闭触点如何接线？');
  assert.ok(aState.agents[0].debugSessions.length >= 2);
  aState = commitAgentVersion(aState, agentId, { temperature: 0.1 }, { note: '降低发散度' });
  assert.equal(aState.agents[0].version, 'v2.4');
  const prevVer = aState.agents[0].versions[1].id;
  aState = rollbackAgentVersion(aState, agentId, prevVer);
  assert.equal(aState.agents[0].version, 'v2.5');
});

test('ai-center user-visible source contains zero forbidden demo wording', () => {
  const dir = fileURLToPath(new URL('../src/ai-center/', import.meta.url));
  const files = fs.readdirSync(dir).filter((f) => /\.(jsx|js|mjs|css)$/.test(f));
  const forbidden = /演示|模拟数据|示例数据|测试数据|无演示样本|\bdemo\b/i;
  for (const file of files) {
    const content = fs.readFileSync(path.join(dir, file), 'utf8');
    assert.ok(!forbidden.test(content), `Forbidden demo wording found in ${file}`);
  }
});
