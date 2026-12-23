export const GRADING_STORAGE_KEY = 'ai-course-grading-center-v1';
export const AGENT_STORAGE_KEY = 'ai-course-custom-agents-v1';

export const ROLE_DEFS = {
  admin: {
    id: 'admin',
    label: '管理员',
    summary: '拥有查看、编辑、发布及协作者权限管理能力',
    permissions: { view: true, edit: true, publish: true, manage: true },
  },
  publisher: {
    id: 'publisher',
    label: '发布者',
    summary: '可查看、编辑规则或智能体并执行发布与版本回滚',
    permissions: { view: true, edit: true, publish: true, manage: false },
  },
  editor: {
    id: 'editor',
    label: '编辑者',
    summary: '可查看并修改评分标准、提示词及发起调试',
    permissions: { view: true, edit: true, publish: false, manage: false },
  },
  viewer: {
    id: 'viewer',
    label: '查看者',
    summary: '仅查看配置、调试记录、版本记录及协作信息',
    permissions: { view: true, edit: false, publish: false, manage: false },
  },
};

export const ROLE_LIST = Object.values(ROLE_DEFS);
export const PERMISSION_COLUMNS = [
  ['view', '查看'],
  ['edit', '编辑'],
  ['publish', '发布'],
  ['manage', '管理'],
];

export const RULE_TYPES = ['文章批改', '通用批改', '编程', '第三方智能体', '计算题批改'];

export const REVIEW_STYLE_OPTIONS = ['专业', '鼓励', '严谨', '简洁', '苏格拉底式'];

export const COURSE_KNOWLEDGE_BASES = [
  { id: 'kb-basic', name: '电气控制与PLC AI课基础知识库', docCount: 42, chunkCount: 1280 },
  { id: 'kb-enhanced', name: '电气控制与PLC AI课增强知识库', docCount: 19, chunkCount: 640 },
];

export const DEFAULT_INSTRUCTION_PROMPT = `Role: 沟通与写作课程的资深教授
Background: 学生根据给定<选题>，提交了他们的<文章>和图片需要得到专业的批阅和建设性的反馈，以改进他们的写作技巧和沟通能力。
Profile: 您是一位经验丰富的写作导师，擅长提供具体、有建设性的反馈，帮助学生提高写作水平。
Skills: 写作教学、文章批阅、沟通技巧、反馈提供。
Goals: 将学生提交的<文章>如果有图片的话我会以图片链接的形式传给你,需要结合图片内容来进行百分制打分，根据<文章>内容和图片内容撰写评语，只需要对<文章>里的内容进行批注。
Constrains: 以正确的 JSON 格式输出，要包括打分、评语和批注。批注需要具体、清晰，避免模糊或过于笼统的评论，确保学生能够理解并应用反馈。
Workflow:
  1. 根据<选题>和<评分规则>来对<文章>内容和上传的图片内容来进行按不同的规则来打分;
  2. 根据<选题>和<评分规则>来对<文章>内容和上传的图片内容进行评语;
  3. 根据<选题>和<评分规则>仅对<文章>内容段落进行批注;
  4. 对<文章>进行批注,返回的批注里面的原文要和提供的原文内容保持完全一致，不要对提供的原文做任何替换，比如原文中的回车等，但不要对空内容进行批注;
  5. 将各项评分规则的得分(评分需要精细一点,要有区分度,不要总是几十五或者几十的分数)、评语、批注以Examples中的样例所示的JSON 格式输出,要用\`\`\`json{{}}\`\`\`格式返回,特别强调一定要返回完整的;
  6. 原文中的回车和'\\n'表示一段的段落，返回的每条批注中的orginal不允许跨段，不允许包含\\n;
Examples:
  {{"score_result":{{"rule_1_score":1, "deduction_1_point":"规则1扣分原因","rule_2_score":2,"deduction_2_point":"规则2扣分原因", "rule_3_score":3,"deduction_3_point":"规则3扣分原因",}}, "comment": "文章评语", "annotations": [{{"original": "原文1", "annotation": "批注1"}}]}}`;

export const DEFAULT_OUTPUT_PROMPT = `OutputFormat: 以 JSON 格式输出，根据每条评分规则进行打分(评分需要精细一点,要有区分度，不要总是几十五或者几十的分数),对<文章>和图片进行评语（不少于200字），文章的最多八到十处批注（包括语法、结构、内容、逻辑和风格等方面的建议，批注内容要包括原文(original)和批注(annotation)），原文里面的回车等一些特殊的符号要原文返回,不要跨段批注。`;

export const DEFAULT_PLC_INSTRUCTION_PROMPT = `Role: 电气控制与PLC课程资深主讲教师兼实训指导专家
Background: 学生提交《电气控制与PLC》实训报告或控制方案文本，需要依据课程评分指标完成量化打分、扣分说明与原文批注。
Goals: 围绕控制方案完整性、I/O分配准确性、梯形图与安全互锁设计、调试记录及工程反思五个方面逐项评分。
Constrains: 必须输出合法 JSON；每条扣分原因须指向具体缺失或技术隐患；批注原文须与学生提交文本单段完全一致，不得跨段。
Workflow:
  1. 逐项对照评分细则核查点位分配、互锁回路、调试数据与故障复测记录；
  2. 对每项指标给出精细分值与扣分依据；
  3. 结合点评开关、点评方向与风格生成总评语与段落级批注；
  4. 以 \`\`\`json ... \`\`\` 结构返回完整结果。`;

export const DEFAULT_PLC_OUTPUT_PROMPT = `OutputFormat: 以 JSON 格式输出，包含字段 total_score、max_score、score_result（含每项指标 id、score、max_score、deduction_reason）、comment（不少于150字）和 annotations（每项含 original、annotation、type，禁止跨段）。`;

const deepClone = (value) => JSON.parse(JSON.stringify(value));

export function nowStamp() {
  const d = new Date();
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function uid(prefix = 'id') {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

export function computeGroupWeight(group) {
  return (group?.items || []).reduce((sum, item) => sum + (Number(item.weight) || 0), 0);
}

export function computeTotalWeight(rubric) {
  return (rubric || []).reduce((sum, group) => sum + computeGroupWeight(group), 0);
}

export function bumpVersionLabel(version = 'v1.0', bump = 'minor') {
  const match = /^v?(\d+)\.(\d+)$/.exec(String(version).trim());
  if (!match) return bump === 'major' ? 'v2.0' : 'v1.1';
  const major = Number(match[1]);
  const minor = Number(match[2]);
  return bump === 'major' ? `v${major + 1}.0` : `v${major}.${minor + 1}`;
}

export function createCollaborator({ id, name, department, role, grantedBy = '张明远', updatedAt = '2026-12-20 14:20' }) {
  return {
    id: id || uid('col'),
    name,
    department: department || '机电工程学院',
    role: ROLE_DEFS[role] ? role : 'viewer',
    grantedBy,
    updatedAt,
  };
}

export function createRuleSnapshot(rule) {
  return deepClone({
    name: rule.name,
    ruleType: rule.ruleType,
    mode: rule.mode || 'standard',
    rubric: rule.rubric || [],
    instructionPrompt: rule.instructionPrompt || '',
    outputPrompt: rule.outputPrompt || '',
    reviewConfig: rule.reviewConfig || { generateComment: true, generateAnnotations: true, direction: '', styles: [] },
    specialConfig: rule.specialConfig || null,
  });
}

export function createAgentSnapshot(agent) {
  return deepClone({
    name: agent.name,
    description: agent.description || '',
    systemPrompt: agent.systemPrompt || '',
    welcomeMessage: agent.welcomeMessage || '',
    knowledgeBaseIds: agent.knowledgeBaseIds || [],
    temperature: agent.temperature ?? 0.4,
    status: agent.status || 'published',
  });
}

function summarizeRubric(rubric = []) {
  return rubric.map((g) => `${g.title}(${computeGroupWeight(g)}): ${(g.items || []).map((i) => `${i.code}[${i.weight}]`).join(',')}`).join('；');
}

export function diffRuleSnapshots(prev, next) {
  if (!prev || !next) return [];
  const diffs = [];
  if (prev.name !== next.name) {
    diffs.push({ field: 'name', label: '规则名称', before: prev.name, after: next.name });
  }
  if (prev.ruleType !== next.ruleType) {
    diffs.push({ field: 'ruleType', label: '规则类型', before: prev.ruleType, after: next.ruleType });
  }
  if (JSON.stringify(prev.rubric || []) !== JSON.stringify(next.rubric || [])) {
    diffs.push({
      field: 'rubric',
      label: '评价指标与权重',
      before: `总权重 ${computeTotalWeight(prev.rubric)} · ${summarizeRubric(prev.rubric)}`,
      after: `总权重 ${computeTotalWeight(next.rubric)} · ${summarizeRubric(next.rubric)}`,
    });
  }
  if ((prev.instructionPrompt || '') !== (next.instructionPrompt || '')) {
    diffs.push({
      field: 'instructionPrompt',
      label: '指令要求',
      before: prev.instructionPrompt || '（空）',
      after: next.instructionPrompt || '（空）',
    });
  }
  if ((prev.outputPrompt || '') !== (next.outputPrompt || '')) {
    diffs.push({
      field: 'outputPrompt',
      label: '输出要求',
      before: prev.outputPrompt || '（空）',
      after: next.outputPrompt || '（空）',
    });
  }
  const pRev = prev.reviewConfig || {};
  const nRev = next.reviewConfig || {};
  if (Boolean(pRev.generateComment) !== Boolean(nRev.generateComment) || Boolean(pRev.generateAnnotations) !== Boolean(nRev.generateAnnotations)) {
    diffs.push({
      field: 'reviewSwitch',
      label: '点评开关',
      before: `评语:${pRev.generateComment ? '开' : '关'} / 批注:${pRev.generateAnnotations ? '开' : '关'}`,
      after: `评语:${nRev.generateComment ? '开' : '关'} / 批注:${nRev.generateAnnotations ? '开' : '关'}`,
    });
  }
  if ((pRev.direction || '') !== (nRev.direction || '')) {
    diffs.push({
      field: 'reviewDirection',
      label: '点评方向',
      before: pRev.direction || '无',
      after: nRev.direction || '无',
    });
  }
  if (JSON.stringify(pRev.styles || []) !== JSON.stringify(nRev.styles || [])) {
    diffs.push({
      field: 'reviewStyles',
      label: '点评风格',
      before: (pRev.styles || []).join('、') || '无',
      after: (nRev.styles || []).join('、') || '无',
    });
  }
  if (JSON.stringify(prev.specialConfig || null) !== JSON.stringify(next.specialConfig || null)) {
    diffs.push({
      field: 'specialConfig',
      label: '专项批改设置',
      before: prev.specialConfig ? `识别:${prev.specialConfig.recognitionMode} / 点评:${prev.specialConfig.reviewSwitch ? '开' : '关'} / 图片标注:${prev.specialConfig.imageAnnotation ? '开' : '关'}` : '无',
      after: next.specialConfig ? `识别:${next.specialConfig.recognitionMode} / 点评:${next.specialConfig.reviewSwitch ? '开' : '关'} / 图片标注:${next.specialConfig.imageAnnotation ? '开' : '关'}` : '无',
    });
  }
  return diffs;
}

export function diffAgentSnapshots(prev, next) {
  if (!prev || !next) return [];
  const diffs = [];
  if (prev.name !== next.name) diffs.push({ field: 'name', label: '智能体名称', before: prev.name, after: next.name });
  if ((prev.description || '') !== (next.description || '')) diffs.push({ field: 'description', label: '功能简介', before: prev.description || '（空）', after: next.description || '（空）' });
  if ((prev.systemPrompt || '') !== (next.systemPrompt || '')) diffs.push({ field: 'systemPrompt', label: '系统提示词', before: prev.systemPrompt || '（空）', after: next.systemPrompt || '（空）' });
  if ((prev.welcomeMessage || '') !== (next.welcomeMessage || '')) diffs.push({ field: 'welcomeMessage', label: '欢迎语', before: prev.welcomeMessage || '（空）', after: next.welcomeMessage || '（空）' });
  if (JSON.stringify(prev.knowledgeBaseIds || []) !== JSON.stringify(next.knowledgeBaseIds || [])) {
    diffs.push({
      field: 'knowledgeBaseIds',
      label: '关联知识库',
      before: (prev.knowledgeBaseIds || []).join('、') || '无',
      after: (next.knowledgeBaseIds || []).join('、') || '无',
    });
  }
  if (Number(prev.temperature ?? 0.4) !== Number(next.temperature ?? 0.4)) {
    diffs.push({ field: 'temperature', label: '回复发散度', before: String(prev.temperature ?? 0.4), after: String(next.temperature ?? 0.4) });
  }
  if (prev.status !== next.status) {
    diffs.push({ field: 'status', label: '发布状态', before: prev.status === 'published' ? '已发布' : '调试中', after: next.status === 'published' ? '已发布' : '调试中' });
  }
  return diffs;
}

function buildScoreResult(rule, evalInput) {
  const maxScore = Math.max(1, Number(evalInput.maxScore) || 100);
  const answer = String(evalInput.answer || '').trim();
  const question = String(evalInput.question || '').trim();
  const reference = String(evalInput.referenceAnswer || '').trim();
  const totalWeight = computeTotalWeight(rule.rubric);
  const answerLen = answer.length;

  const keywords = [];
  if (/plc|梯形图|i\/o|输入|输出|急停|互锁|继电器|接触器|传感器|定时器|计数器|联调|复测|故障|变频|顺序|控制|起保停/i.test(`${question} ${reference} ${answer}`)) {
    keywords.push(
      ['I/O', '输入', '输出', '点位', '接线'],
      ['急停', '互锁', '保护', '安全', '限位'],
      ['梯形图', '起保停', '顺序', '定时', '计数', '逻辑'],
      ['调试', '联调', '故障', '排查', '复测', '记录', '波形'],
      ['反思', '改进', '总结', '规范', '建议']
    );
  } else {
    keywords.push(
      ['目标', '要求', '背景', '主题', '摘要'],
      ['逻辑', '首先', '其次', '因此', '过渡', '中心'],
      ['论据', '数据', '案例', '分析', '原因', '方案'],
      ['结论', '展望', '未来', '反思', '建议', '改进']
    );
  }

  const refTerms = reference
    .split(/[\s,，。；;、()（）:：]+/)
    .filter((w) => w.length >= 2 && w.length <= 8)
    .slice(0, 12);

  const indicators = [];
  if (rule.mode === 'math-special') {
    const hasSteps = /解[:：]|=|因此|所以|推导|步骤/.test(answer);
    const ratio = answerLen === 0 ? 0 : hasSteps ? 0.86 : 0.62;
    const score = Number((maxScore * ratio).toFixed(1));
    indicators.push({
      id: 'math-1',
      groupTitle: '步骤与结果核验',
      code: '1.1',
      description: '依据题目与答案解析自动校验解题步骤完整性与最终结果',
      weight: 100,
      maxScore,
      score,
      deductionReason: score >= maxScore * 0.9 ? '无扣分' : hasSteps ? '关键推导过程完整，末尾单位或边界条件说明不够严谨。' : '缺少分步推导表达，建议补充中间计算过程与依据。',
    });
  } else {
    let idx = 0;
    for (const group of rule.rubric || []) {
      for (const item of group.items || []) {
        const w = Number(item.weight) || 1;
        const scaledMax = totalWeight > 0 ? Number(((w / totalWeight) * maxScore).toFixed(1)) : 0;
        const indText = `${group.title || ''} ${item.description || ''}`;
        const matchedKwSet =
          keywords.find((set) => set.some((k) => indText.toLowerCase().includes(k.toLowerCase()))) ||
          keywords[idx % keywords.length];
        const kwSet = matchedKwSet;
        const hitKw = kwSet.filter((k) => answer.includes(k)).length;
        const descTerms = String(item.description || '')
          .split(/[\s,，。；;、/与和及的在]+/)
          .filter((t) => t.length >= 2 && t.length <= 5);
        const hitDesc = descTerms.filter((t) => answer.includes(t)).length;
        const hitRef = refTerms.filter((t) => answer.includes(t)).length;
        const baseFactor = Math.min(1, answerLen / 180) * 0.45 + 0.34;
        const bonus = Math.min(0.22, hitKw * 0.06 + hitDesc * 0.025 + hitRef * 0.02);
        // Deterministic minor variance per indicator code
        const seed = ((item.code?.charCodeAt(0) || 1) * 13 + idx * 7 + answerLen) % 9;
        const ratio = Math.max(0.42, Math.min(0.98, baseFactor + bonus - seed * 0.014));
        const score = Number(Math.min(scaledMax, Math.max(0.1, scaledMax * ratio)).toFixed(1));
        const lost = Number((scaledMax - score).toFixed(1));
        const missingTerm = kwSet.find((k) => !answer.includes(k)) || kwSet[0];
        let deductionReason = '表述完整且紧扣指标要求，无明显扣分。';
        if (lost >= scaledMax * 0.28) {
          deductionReason = `在“${item.description.slice(0, 18)}”维度论证偏弱，建议补充具体${missingTerm}依据与量化数据。`;
        } else if (lost > 0.2) {
          deductionReason = `已涵盖主要要点，但在“${missingTerm}”细节说明上仍有补充空间，扣 ${lost} 分。`;
        }
        indicators.push({
          id: item.id,
          groupTitle: group.title,
          code: item.code,
          description: item.description,
          weight: w,
          maxScore: scaledMax,
          score,
          deductionReason,
        });
        idx += 1;
      }
    }
  }

  const totalScore = Number(Math.min(maxScore, indicators.reduce((s, r) => s + r.score, 0)).toFixed(1));
  const reviewCfg = rule.reviewConfig || { generateComment: true, generateAnnotations: true, direction: '', styles: ['专业'] };
  const styleLabel = (reviewCfg.styles || []).join('、') || '专业';
  const weakest = [...indicators].sort((a, b) => (a.score / (a.maxScore || 1)) - (b.score / (b.maxScore || 1)))[0];
  const strongest = [...indicators].sort((a, b) => (b.score / (b.maxScore || 1)) - (a.score / (a.maxScore || 1)))[0];

  const comment = reviewCfg.generateComment === false
    ? ''
    : `本次作答综合得分 ${totalScore} / ${maxScore} 分（按「${rule.name}」${rule.version}，点评风格：${styleLabel}）。整体上，作答在「${strongest?.groupTitle || '核心要点'}」（${strongest?.code || '1.1'}）方面表现较为突出，能够围绕题目要求组织核心内容并保持基本结构连贯。对照评价细则，当前最需改进的环节为「${weakest?.groupTitle || '深化分析'}」（${weakest?.code || '2.1'}）：${weakest?.deductionReason || '建议补充更充分的技术或论证依据。'}${reviewCfg.direction ? ` 结合当前点评方向（${reviewCfg.direction.replace(/\s+/g, '')}），建议在修订稿中补充关键证据、边界条件分析与整改验证步骤。` : ' 建议在修订稿中进一步细化论据与验证过程，提升工程表达的严谨性与可读性。'}`;

  const paragraphs = answer
    .split(/\r?\n/)
    .map((p) => p.trim())
    .filter((p) => p.length >= 6);

  const annotations = [];
  if (reviewCfg.generateAnnotations !== false) {
    const pickNotes = [
      { type: '结构与表达', note: '此句已给出主要意图，建议进一步明确约束条件、目标指标或适用范围，使表述更具可核验性。' },
      { type: '逻辑与依据', note: '建议补充支撑该结论的具体数据、信号状态或案例证据，增强因果论证的说服力。' },
      { type: '专业深化', note: '可在此处延伸分析异常边界情况及对应处置措施，体现工程严谨性与风险意识。' },
      { type: '规范修订', note: '表述较为概括，建议细化关键术语或量化结果，便于对照评分细则逐项复核。' },
    ];
    paragraphs.slice(0, 4).forEach((para, i) => {
      // Strictly keep single-paragraph, non-newline substring
      const firstSentenceEnd = para.search(/[。；;！!]/);
      const snippet = (firstSentenceEnd > 6 ? para.slice(0, firstSentenceEnd + 1) : para.slice(0, Math.min(48, para.length))).trim();
      if (snippet && !snippet.includes('\n')) {
        annotations.push({
          original: snippet,
          annotation: pickNotes[i % pickNotes.length].note,
          type: pickNotes[i % pickNotes.length].type,
        });
      }
    });
  }

  const scoreMap = {};
  indicators.forEach((ind, i) => {
    const key = i + 1;
    scoreMap[`rule_${key}_code`] = ind.code;
    scoreMap[`rule_${key}_score`] = ind.score;
    scoreMap[`rule_${key}_max`] = ind.maxScore;
    scoreMap[`deduction_${key}_point`] = ind.deductionReason;
  });

  const jsonObj = {
    rule_name: rule.name,
    rule_version: rule.version,
    total_score: totalScore,
    max_score: maxScore,
    score_result: scoreMap,
    comment,
    annotations: annotations.map(({ original, annotation }) => ({ original, annotation })),
  };

  return {
    totalScore,
    maxScore,
    scoreBreakdown: indicators,
    comment,
    annotations,
    rawJson: JSON.stringify(jsonObj, null, 2),
  };
}

export function buildAssembledPrompt(rule, evalInput = {}) {
  const rubricLines = rule.mode === 'math-special'
    ? ['（数学专项批改采用题目与答案解析自动评分，评分标准不可自定义）']
    : (rule.rubric || []).flatMap((g) => [
        `【${g.title}（${computeGroupWeight(g)}分权重）】`,
        ...(g.items || []).map((i) => `  - ${i.code} ${i.description}（权重：${i.weight}）`),
      ]);
  const rev = rule.reviewConfig || {};
  const parts = [
    `=== 生效规则元信息 ===`,
    `规则名称：${rule.name}`,
    `规则类型：${rule.ruleType}`,
    `当前版本：${rule.version}`,
    `满分设置：${evalInput.maxScore || 100} 分`,
    ``,
    `=== 评价指标与权重 ===`,
    ...rubricLines,
    ``,
    `=== 指令要求 ===`,
    rule.instructionPrompt || '（采用专项批改内置指令）',
    ``,
    `=== 输出要求 ===`,
    rule.outputPrompt || '（输出结构化评分、评语与批注 JSON）',
    ``,
    `=== 点评配置 ===`,
    `生成评语：${rev.generateComment === false ? '关闭' : '开启'}`,
    `生成批注：${rev.generateAnnotations === false ? '关闭' : '开启'}`,
    `点评方向：${rev.direction || '无'}`,
    `点评风格：${(rev.styles || []).join('、') || '无'}`,
    ``,
    `=== 当前调试输入 ===`,
    `<选题>：${evalInput.question || '（未填写题目）'}`,
    `<参考答案>：${evalInput.referenceAnswer || '（未填写参考答案）'}`,
    ...(evalInput.attachment ? [`<作答附件>：${evalInput.attachment.name}（${Math.max(1, Math.round(evalInput.attachment.size / 1024))} KB）`] : []),
    `<学生作答>：\n${evalInput.answer || '（未填写作答内容）'}`,
  ];
  return parts.join('\n');
}

function buildSeededGradingRules() {
  const writingRubric = [
    {
      id: 'grp-w-1',
      title: '结构明确',
      items: [
        { id: 'w-1-1', code: '1.1', description: '文章包含明确的目标与要求', weight: 1 },
        { id: 'w-1-2', code: '1.2', description: '文章逻辑清晰，按照一定的顺序组织材料内容', weight: 1 },
        { id: 'w-1-3', code: '1.3', description: '文章中包含完整的背景介绍，给出本次讨论的背景信息', weight: 1 },
      ],
    },
    {
      id: 'grp-w-2',
      title: '逻辑严谨',
      items: [
        { id: 'w-2-1', code: '2.1', description: '文章有清晰的中心思想，各个章节之间逻辑连贯，过渡自然', weight: 5 },
        { id: 'w-2-2', code: '2.2', description: '文章分析论点具备充分且合理的论据支撑', weight: 5 },
      ],
    },
    {
      id: 'grp-w-3',
      title: '内容丰富',
      items: [
        { id: 'w-3-1', code: '3.1', description: '文章从不同的层面，不同角度探讨当前主题', weight: 5 },
        { id: 'w-3-2', code: '3.2', description: '文章展示了表面现象，探究了背后的深层原因、影响及潜在解决方案', weight: 5 },
        { id: 'w-3-3', code: '3.3', description: '文章对未来进行了展望', weight: 2 },
      ],
    },
  ];

  const writingRuleBase = {
    id: 'sys-writing-full',
    name: '写作全文批改',
    scope: 'system',
    ruleType: '文章批改',
    mode: 'standard',
    readonly: true,
    enabled: true,
    version: 'v1.0',
    owner: '平台标准库',
    shareScope: 'team',
    updatedAt: '2026-12-10 09:30',
    rubric: writingRubric,
    instructionPrompt: DEFAULT_INSTRUCTION_PROMPT,
    outputPrompt: DEFAULT_OUTPUT_PROMPT,
    reviewConfig: {
      generateComment: true,
      generateAnnotations: true,
      direction: '从批判性思维，创新性，相关性，深度和事实正确性等角度进行点评，并指出存在的问题。',
      styles: ['专业'],
    },
  };

  const writingSamples = [
    {
      id: 'smp-w-1',
      title: '工业自动化改造趋势短评',
      question: '结合电气控制与PLC课程学习，撰写一篇关于智能制造产线自动化改造意义的短评（不少于300字）。',
      maxScore: 25,
      referenceAnswer: '应包含产线背景、PLC与传感器协同优势、成本与安全挑战、后续优化方向。',
      answer: '随着制造业向数字化与柔性化方向发展，传统继电器控制线路在响应速度、扩展能力与故障诊断方面逐渐显露局限。本次讨论围绕中小企业产线自动化改造展开，旨在梳理PLC控制系统的应用价值与实施要点。\n首先，在控制逻辑层面，PLC通过可编程梯形图替代复杂硬接线，不仅缩短了接线与调试周期，还能够配合光电与电感式传感器实现工件自动分拣和状态联锁保护。其次，在运维层面，结合状态表监控与故障报警代码，维修人员能够更快定位传感器误触发或接触器粘连问题，减少非计划停机时间。\n然而，产线改造同样面临初期投入较高、跨岗位维护技能不足以及老旧设备通信协议不统一等现实困难。因此，企业应分阶段推进改造：先在关键工位引入安全互锁和节拍监控，再逐步打通数据采集与预防性维护。展望未来，PLC与边缘计算、视觉检测的深度融合将进一步提升产线弹性与质量一致性。',
      usageCount: 2,
      updatedAt: '2026-12-21 15:40',
    },
    {
      id: 'smp-w-2',
      title: '急停与安全回路设计反思',
      question: '说明硬接线急停回路与PLC软逻辑停止在安全性上的差异，并给出课程实训中的改进建议。',
      maxScore: 25,
      referenceAnswer: '区分硬接线安全切断与程序停机，阐述失效安全原则与复位流程。',
      answer: '在电气控制实训中，部分同学误以为在PLC梯形图里接入急停按钮常闭触点即可替代外部急停回路。实际上，若控制器死机或输出继电器触点粘连，软逻辑将无法及时切断动力电源，存在明显安全隐患。\n因此在实训接线过程中，必须坚持硬接线安全优先原则，由急停按钮直接控制安全继电器或接触器线圈电源，同时将辅助触点回送PLC用于状态记录与报警提示。后续实训中，建议在接线验收前增加单点失效推演，并完善复位确认流程，避免设备在故障未排除前误启动。',
      usageCount: 1,
      updatedAt: '2026-12-22 10:15',
    },
  ];

  const writingRes1 = buildScoreResult(writingRuleBase, writingSamples[0]);
  const writingRes2 = buildScoreResult(writingRuleBase, writingSamples[1]);

  const writingRule = {
    ...writingRuleBase,
    versions: [
      {
        id: 'ver-w-10',
        version: 'v1.0',
        author: '平台标准库',
        role: '管理员',
        timestamp: '2026-12-10 09:30',
        note: '初始化课程写作全文批改标准模板（结构明确/逻辑严谨/内容丰富，总权重 25）',
        diffs: [],
        snapshot: createRuleSnapshot(writingRuleBase),
      },
    ],
    samples: writingSamples,
    debugLogs: [
      {
        id: 'DBG-20261222-02',
        timestamp: '2026-12-22 10:22',
        operator: '张明远',
        ruleVersion: 'v1.0',
        sampleId: 'smp-w-2',
        sampleTitle: '急停与安全回路设计反思',
        latencyMs: 1180,
        input: { ...writingSamples[1], attachment: null },
        promptSnapshot: buildAssembledPrompt(writingRuleBase, writingSamples[1]),
        result: writingRes2,
        note: '系统模板基准测试完成，批注能够精准落在急停与软逻辑区分段落。',
      },
      {
        id: 'DBG-20261221-01',
        timestamp: '2026-12-21 15:48',
        operator: '李晓华',
        ruleVersion: 'v1.0',
        sampleId: 'smp-w-1',
        sampleTitle: '工业自动化改造趋势短评',
        latencyMs: 1340,
        input: { ...writingSamples[0], attachment: null },
        promptSnapshot: buildAssembledPrompt(writingRuleBase, writingSamples[0]),
        result: writingRes1,
        note: '确认 JSON 字段完整返回，建议后续创建课程副本并加重安全与实训数据权重。',
      },
    ],
    collaborators: [
      createCollaborator({ id: 'cw-1', name: '张明远', department: '机电工程学院 · 课程负责人', role: 'admin', grantedBy: '平台授权', updatedAt: '2026-12-10 09:30' }),
      createCollaborator({ id: 'cw-2', name: '李晓华', department: '自动化教研室 · 主讲教师', role: 'publisher', grantedBy: '张明远', updatedAt: '2026-12-15 11:20' }),
      createCollaborator({ id: 'cw-3', name: '王志强', department: '智能制造中心 · 实训指导', role: 'editor', grantedBy: '张明远', updatedAt: '2026-12-18 16:05' }),
      createCollaborator({ id: 'cw-4', name: '陈思琪', department: '课程教学助教', role: 'viewer', grantedBy: '李晓华', updatedAt: '2026-12-20 09:42' }),
    ],
    collabLogs: [
      { id: 'cl-w-2', timestamp: '2026-12-22 10:22', operator: '张明远', role: '管理员', actionType: '调试验证', summary: '使用样本「急停与安全回路设计反思」完成批改测试（DBG-20261222-02），得分 ' + writingRes2.totalScore + '/25。' },
      { id: 'cl-w-1', timestamp: '2026-12-20 09:42', operator: '李晓华', role: '发布者', actionType: '权限配置', summary: '添加协作者「陈思琪」，授予角色「查看者」（权限：查看）。' },
    ],
  };

  const academicRubric = [
    {
      id: 'grp-a-1',
      title: '摘要',
      items: [
        { id: 'a-1-1', code: '1.1', description: '论文摘要概括地反映出本论文的主要内容', weight: 1 },
        { id: 'a-1-2', code: '1.2', description: '论文摘要说明了本论文的主要研究目的、内容、方法、成果和结论', weight: 2 },
        { id: 'a-1-3', code: '1.3', description: '论文摘要最后包含本文的关键词（3～5个）关键词符合全文主题内容信息的单词或术语', weight: 2 },
      ],
    },
    {
      id: 'grp-a-2',
      title: '引言及文献综述',
      items: [
        { id: 'a-2-1', code: '2.1', description: '论文引言部分应分析选题的背景和意义，展示选题的重要性', weight: 5 },
        { id: 'a-2-2', code: '2.2', description: '论文引言部分应对国内外相关研究成果与进展进行述评，揭示本论文所要解决的科学与技术问题', weight: 5 },
        { id: 'a-2-3', code: '2.3', description: '论文引言部分应当阐述所运用的主要理论和方法、基本思路和论文结构等', weight: 5 },
      ],
    },
    {
      id: 'grp-a-3',
      title: '论文主体',
      items: [
        { id: 'a-3-1', code: '3.1', description: '从不同的层面，不同角度探讨当前主题', weight: 5 },
        { id: 'a-3-2', code: '3.2', description: '将学习、研究和调查过程中筛选、观察和测试所获得的材料，经过加工整理和分析研究，形成论点', weight: 5 },
        { id: 'a-3-3', code: '3.3', description: '给出了相关原理，对结论进行定性或者定量的分析，有明确的数据支撑', weight: 5 },
      ],
    },
    {
      id: 'grp-a-4',
      title: '结论',
      items: [
        { id: 'a-4-1', code: '4.1', description: '给出论文的整体总结，结论部分准确、完整、明确、精炼，明确地指出本研究的创新点', weight: 4 },
        { id: 'a-4-2', code: '4.2', description: '对本论文的学术价值和应用价值等进行了预测和评价', weight: 3 },
        { id: 'a-4-3', code: '4.3', description: '说明了本项研究的局限性或研究中尚难解决的问题，并提出今后进一步在本研究方向进行研究工作的设想或建议', weight: 3 },
      ],
    },
    {
      id: 'grp-a-5',
      title: '参考文献',
      items: [
        { id: 'a-5-1', code: '5.1', description: '通篇正文之后列出相关参考文献。', weight: 2 },
        { id: 'a-5-2', code: '5.2', description: '文献应包含信息完整，格式统一。符合GB/T 7714—2015《信息与文献参考文献著录规则》要求', weight: 3 },
      ],
    },
  ];

  const academicBase = {
    id: 'sys-academic-paper',
    name: '学术论文写作批改',
    scope: 'system',
    ruleType: '文章批改',
    mode: 'standard',
    readonly: true,
    enabled: true,
    version: 'v1.0',
    owner: '平台标准库',
    shareScope: 'team',
    updatedAt: '2026-12-10 09:30',
    rubric: academicRubric,
    instructionPrompt: DEFAULT_INSTRUCTION_PROMPT,
    outputPrompt: DEFAULT_OUTPUT_PROMPT,
    reviewConfig: {
      generateComment: true,
      generateAnnotations: true,
      direction: '',
      styles: [],
    },
  };

  const academicRule = {
    ...academicBase,
    versions: [
      {
        id: 'ver-a-10',
        version: 'v1.0',
        author: '平台标准库',
        role: '管理员',
        timestamp: '2026-12-10 09:30',
        note: '初始化课程学术论文写作批改标准模板（摘要/引言及文献综述/论文主体/结论/参考文献，总权重 50）',
        diffs: [],
        snapshot: createRuleSnapshot(academicBase),
      },
    ],
    samples: [],
    debugLogs: [],
    collaborators: [
      createCollaborator({ id: 'ca-1', name: '张明远', department: '机电工程学院 · 课程负责人', role: 'admin', grantedBy: '平台授权', updatedAt: '2026-12-10 09:30' }),
      createCollaborator({ id: 'ca-2', name: '李晓华', department: '自动化教研室 · 主讲教师', role: 'viewer', grantedBy: '张明远', updatedAt: '2026-12-12 10:00' }),
    ],
    collabLogs: [
      { id: 'cl-a-1', timestamp: '2026-12-12 10:00', operator: '张明远', role: '管理员', actionType: '权限配置', summary: '授予「李晓华」模板查看权限。' },
    ],
  };

  const mathBase = {
    id: 'sys-math-special',
    name: '数学专项批改',
    scope: 'system',
    ruleType: '计算题批改',
    mode: 'math-special',
    readonly: true,
    enabled: true,
    version: 'v1.0',
    owner: '平台标准库',
    shareScope: 'team',
    updatedAt: '2026-12-10 09:30',
    rubric: [],
    instructionPrompt: '',
    outputPrompt: '',
    reviewConfig: { generateComment: true, generateAnnotations: false, direction: '', styles: ['严谨'] },
    specialConfig: {
      recognitionMode: 'print-or-handwriting',
      reviewSwitch: true,
      imageAnnotation: false,
    },
  };

  const mathRule = {
    ...mathBase,
    versions: [
      {
        id: 'ver-m-10',
        version: 'v1.0',
        author: '平台标准库',
        role: '管理员',
        timestamp: '2026-12-10 09:30',
        note: '初始化数学专项批改系统模板（支持打印体/手写体识别与点评开关配置）',
        diffs: [],
        snapshot: createRuleSnapshot(mathBase),
      },
    ],
    samples: [],
    debugLogs: [],
    collaborators: [
      createCollaborator({ id: 'cm-1', name: '张明远', department: '机电工程学院 · 课程负责人', role: 'admin', grantedBy: '平台授权', updatedAt: '2026-12-10 09:30' }),
    ],
    collabLogs: [
      { id: 'cl-m-1', timestamp: '2026-12-10 09:30', operator: '平台标准库', role: '管理员', actionType: '版本发布', summary: '发布系统模板「数学专项批改」v1.0。' },
    ],
  };

  const plcRubricV1 = [
    {
      id: 'grp-p-1',
      title: '控制方案与I/O分配',
      items: [
        { id: 'p-1-1', code: '1.1', description: '准确界定输入/输出点位与外部硬件接线对应关系', weight: 15 },
        { id: 'p-1-2', code: '1.2', description: '说明工作流程与工艺边界条件', weight: 15 },
      ],
    },
    {
      id: 'grp-p-2',
      title: '梯形图逻辑与安全互锁',
      items: [
        { id: 'p-2-1', code: '2.1', description: '起保停、顺序控制或定时计数逻辑结构正确', weight: 20 },
        { id: 'p-2-2', code: '2.2', description: '具备急停、互锁与防误动作保护设计', weight: 10 },
      ],
    },
    {
      id: 'grp-p-3',
      title: '调试记录与故障排查',
      items: [
        { id: 'p-3-1', code: '3.1', description: '完整记录联调现象、监测波形或状态表数据', weight: 15 },
        { id: 'p-3-2', code: '3.2', description: '对故障定位过程与整改复测结果给出依据', weight: 10 },
      ],
    },
    {
      id: 'grp-p-4',
      title: '规范表达与工程反思',
      items: [
        { id: 'p-4-1', code: '4.1', description: '术语规范、图表与文字对应清晰', weight: 8 },
        { id: 'p-4-2', code: '4.2', description: '总结改进方向与安全操作注意事项', weight: 7 },
      ],
    },
  ];

  const plcRubricV21 = deepClone(plcRubricV1);
  plcRubricV21[0].items[1].weight = 10;
  plcRubricV21[1].items[1].weight = 15;

  const plcBaseV21 = {
    id: 'rule-plc-report',
    name: 'PLC实训报告智能批改',
    scope: 'mine',
    ruleType: '文章批改',
    mode: 'standard',
    readonly: false,
    enabled: true,
    version: 'v2.1',
    owner: '张明远',
    shareScope: 'team',
    updatedAt: '2026-12-22 17:45',
    rubric: plcRubricV21,
    instructionPrompt: DEFAULT_PLC_INSTRUCTION_PROMPT,
    outputPrompt: DEFAULT_PLC_OUTPUT_PROMPT,
    reviewConfig: {
      generateComment: true,
      generateAnnotations: true,
      direction: '重点核查急停硬接线与软逻辑互锁完整性、I/O点位一致性及故障复测证据链。',
      styles: ['专业', '严谨'],
    },
  };

  const plcSnapV10 = createRuleSnapshot({
    ...plcBaseV21,
    rubric: plcRubricV1,
    outputPrompt: 'OutputFormat: 以 JSON 格式输出总分、评语及最多 6 条批注。',
    reviewConfig: {
      generateComment: true,
      generateAnnotations: true,
      direction: '关注方案完整性与语言规范。',
      styles: ['专业'],
    },
  });

  const plcSnapV20 = createRuleSnapshot({
    ...plcBaseV21,
    rubric: plcRubricV21,
    outputPrompt: DEFAULT_PLC_OUTPUT_PROMPT,
    reviewConfig: {
      generateComment: true,
      generateAnnotations: true,
      direction: '重点核查急停硬接线与软逻辑互锁完整性。',
      styles: ['专业'],
    },
  });

  const plcSnapV21 = createRuleSnapshot(plcBaseV21);

  const plcSamples = [
    {
      id: 'smp-p-1',
      title: '传送带启停控制实训报告（优）',
      question: '设计三相异步电机驱动的传送带启停与防堵料联锁PLC控制方案，并提交I/O分配、梯形图逻辑说明及联调故障复测记录。',
      maxScore: 100,
      referenceAnswer: '需包含I/O地址表(I0.0启动/I0.1停止/I0.2急停/Q0.0电机/Q0.1报警)、硬接线急停互锁、定时器防抖逻辑及至少1次故障复测记录。',
      answer: '本实验面向输送线启停与堵料保护场景，采用S7-1200 PLC完成控制设计。输入端分配：I0.0为启动按钮，I0.1为正常停止，I0.2为急停反馈，I0.3为出料端光电传感器；输出端分配：Q0.0驱动主电机接触器KM1，Q0.1驱动声光报警器。\n安全互锁与梯形图逻辑采用起保停结构，并在KM1线圈回路中串入硬接线急停安全继电器常开触点与热继电器FR常闭触点。当光电传感器连续受挡超过5秒（TON定时器T1）时，置位报警并切断Q0.0输出，防止物料堆积损坏皮带。\n调试过程中首次通电出现电机无法自锁现象，通过在线状态表监测发现I0.1接线误用常开触点导致停止信号常态为0。调整为常闭触点并复测急停触发、恢复复位与堵料延时停机三组用例后，状态切换符合工艺时序要求。\n工程反思：本次联调说明接线核对与失效安全原则同样重要，后续应增加启动前蜂鸣预警及输入点位滤波参数记录，提升现场抗干扰能力。',
      usageCount: 3,
      updatedAt: '2026-12-22 17:40',
    },
    {
      id: 'smp-p-2',
      title: '双工位气动装配线报告（中）',
      question: '提交双工位气动装配线顺序控制PLC报告，说明气缸互锁、到位信号判据及异常复位方案。',
      maxScore: 100,
      referenceAnswer: '明确磁性开关到位判据局限、双向气缸防干涉互锁、异常中断后的回原点流程。',
      answer: '双工位气动装配线包括送料工位和压装工位，本报告使用PLC顺序功能图组织动作流程。启动后先推料，再压装，最后退回等待下一工件。\n程序设计中加入了磁性开关信号判断气缸是否伸出，并利用互锁触点避免两个气缸同时动作。调试时动作基本顺畅，但尚未记录连续运行故障波形，也未对急停恢复后如何安全回原点做详细说明。',
      usageCount: 2,
      updatedAt: '2026-12-22 16:10',
    },
    {
      id: 'smp-p-3',
      title: '金属与非金属分拣控制报告（良）',
      question: '完成金属与非金属工件分拣PLC控制报告，分析电感与光电传感器配合逻辑及错分统计口径。',
      maxScore: 100,
      referenceAnswer: '说明电感传感器判别金属、光电检测到位、分拣推杆延时动作与错分复核方法。',
      answer: '分拣工位采用光电传感器（I0.4）检测工件到达，配合电感式接近开关（I0.5）判断金属属性。仅当I0.4与I0.5同时有效时，触发金属分拣气缸Q0.2；若仅I0.4有效，则延时1.2秒后启动非金属推杆Q0.3。\n联调阶段共测试30件工件，出现2次非金属误判，经复核系传感器安装间距过近引发串扰。调整检测阈值与安装支架距离后，复测错分率为0，并在台账中补齐工件编号与时间戳记录。',
      usageCount: 1,
      updatedAt: '2026-12-21 19:20',
    },
  ];

  const plcV10Rule = { ...plcBaseV21, ...plcSnapV10, version: 'v1.0' };
  const plcV20Rule = { ...plcBaseV21, ...plcSnapV20, version: 'v2.0' };
  const plcLog1 = buildScoreResult(plcV10Rule, plcSamples[1]);
  const plcLog2 = buildScoreResult(plcV20Rule, plcSamples[1]);
  const plcLog3 = buildScoreResult(plcBaseV21, plcSamples[0]);

  const plcRule = {
    ...plcBaseV21,
    versions: [
      {
        id: 'ver-p-21',
        version: 'v2.1',
        author: '张明远',
        role: '管理员',
        timestamp: '2026-12-22 17:45',
        note: '细化点评方向（增加故障复测证据链要求）并启用“严谨”点评风格',
        diffs: diffRuleSnapshots(plcSnapV20, plcSnapV21),
        snapshot: plcSnapV21,
      },
      {
        id: 'ver-p-20',
        version: 'v2.0',
        author: '李晓华',
        role: '发布者',
        timestamp: '2026-12-21 14:15',
        note: '将“急停、互锁与防误动作保护设计”权重从 10 提升至 15，规范 JSON 扣分字段输出',
        diffs: diffRuleSnapshots(plcSnapV10, plcSnapV20),
        snapshot: plcSnapV20,
      },
      {
        id: 'ver-p-10',
        version: 'v1.0',
        author: '张明远',
        role: '管理员',
        timestamp: '2026-12-18 10:05',
        note: '基于写作全文批改创建课程专属副本并配置 PLC 四维评价指标',
        diffs: [],
        snapshot: plcSnapV10,
      },
    ],
    samples: plcSamples,
    debugLogs: [
      {
        id: 'DBG-20261222-05',
        timestamp: '2026-12-22 17:48',
        operator: '张明远',
        ruleVersion: 'v2.1',
        sampleId: 'smp-p-1',
        sampleTitle: '传送带启停控制实训报告（优）',
        latencyMs: 1245,
        input: { ...plcSamples[0], attachment: null },
        promptSnapshot: buildAssembledPrompt(plcBaseV21, plcSamples[0]),
        result: plcLog3,
        note: 'v2.1 对急停硬接线与故障复测给出明确区分，JSON 字段解析无异常。',
      },
      {
        id: 'DBG-20261221-04',
        timestamp: '2026-12-21 14:26',
        operator: '李晓华',
        ruleVersion: 'v2.0',
        sampleId: 'smp-p-2',
        sampleTitle: '双工位气动装配线报告（中）',
        latencyMs: 1410,
        input: { ...plcSamples[1], attachment: null },
        promptSnapshot: buildAssembledPrompt(plcV20Rule, plcSamples[1]),
        result: plcLog2,
        note: '调整互锁权重后，缺少异常复位流程的样本扣分更加准确。',
      },
      {
        id: 'DBG-20261219-03',
        timestamp: '2026-12-19 16:30',
        operator: '王志强',
        ruleVersion: 'v1.0',
        sampleId: 'smp-p-2',
        sampleTitle: '双工位气动装配线报告（中）',
        latencyMs: 1380,
        input: { ...plcSamples[1], attachment: null },
        promptSnapshot: buildAssembledPrompt(plcV10Rule, plcSamples[1]),
        result: plcLog1,
        note: '初版对安全互锁权重偏低，已建议将 2.2 指标提升至 15 分并细化扣分原因。',
      },
    ],
    collaborators: [
      createCollaborator({ id: 'cp-1', name: '张明远', department: '机电工程学院 · 课程负责人', role: 'admin', grantedBy: '平台授权', updatedAt: '2026-12-18 10:05' }),
      createCollaborator({ id: 'cp-2', name: '李晓华', department: '自动化教研室 · 主讲教师', role: 'publisher', grantedBy: '张明远', updatedAt: '2026-12-20 11:30' }),
      createCollaborator({ id: 'cp-3', name: '王志强', department: '智能制造中心 · 实训指导', role: 'editor', grantedBy: '张明远', updatedAt: '2026-12-19 09:15' }),
      createCollaborator({ id: 'cp-4', name: '陈思琪', department: '课程教学助教', role: 'viewer', grantedBy: '李晓华', updatedAt: '2026-12-21 15:00' }),
    ],
    collabLogs: [
      { id: 'cl-p-5', timestamp: '2026-12-22 17:48', operator: '张明远', role: '管理员', actionType: '调试验证', summary: '发起批改测试 DBG-20261222-05（样本：传送带启停控制实训报告（优）），版本 v2.1，得分 ' + plcLog3.totalScore + '/100。' },
      { id: 'cl-p-4', timestamp: '2026-12-22 17:45', operator: '张明远', role: '管理员', actionType: '版本发布', summary: '保存并发布规则版本 v2.1：细化点评方向并新增“严谨”风格。' },
      { id: 'cl-p-3', timestamp: '2026-12-21 15:00', operator: '李晓华', role: '发布者', actionType: '权限配置', summary: '新增协作者「陈思琪」，授予角色「查看者」（权限：查看）。' },
      { id: 'cl-p-2', timestamp: '2026-12-21 14:15', operator: '李晓华', role: '发布者', actionType: '规则修改', summary: '将 2.2 安全互锁权重由 10 调整为 15，升级至 v2.0。' },
      { id: 'cl-p-1', timestamp: '2026-12-19 09:15', operator: '张明远', role: '管理员', actionType: '权限配置', summary: '授予「王志强」角色「编辑者」（权限：查看、编辑）。' },
    ],
  };

  const sharedRubric = [
    {
      id: 'grp-s-1',
      title: '需求分析与选型',
      items: [
        { id: 's-1-1', code: '1.1', description: '明确控制对象、环境约束与关键技术参数', weight: 20 },
        { id: 's-1-2', code: '1.2', description: 'PLC、传感器与执行机构选型依据合理', weight: 20 },
      ],
    },
    {
      id: 'grp-s-2',
      title: '回路与安全性设计',
      items: [
        { id: 's-2-1', code: '2.1', description: '主回路与控制回路图纸完整、符号规范', weight: 25 },
        { id: 's-2-2', code: '2.2', description: '具备过载、短路、急停及互锁保护设计', weight: 15 },
      ],
    },
    {
      id: 'grp-s-3',
      title: '经济性与可维护性',
      items: [
        { id: 's-3-1', code: '3.1', description: '方案具备可扩展空间并给出维护清单', weight: 20 },
      ],
    },
  ];

  const sharedBase = {
    id: 'rule-plc-scheme-shared',
    name: '电气控制系统方案评审规则',
    scope: 'shared',
    ruleType: '通用批改',
    mode: 'standard',
    readonly: false,
    enabled: true,
    version: 'v1.3',
    owner: '李晓华',
    sharedBy: '李晓华',
    shareScope: 'team',
    updatedAt: '2026-12-20 16:20',
    rubric: sharedRubric,
    instructionPrompt: DEFAULT_PLC_INSTRUCTION_PROMPT,
    outputPrompt: DEFAULT_PLC_OUTPUT_PROMPT,
    reviewConfig: {
      generateComment: true,
      generateAnnotations: true,
      direction: '侧重器件选型匹配度、电气图纸规范与保护回路完整性。',
      styles: ['专业', '简洁'],
    },
  };

  const sharedRule = {
    ...sharedBase,
    versions: [
      {
        id: 'ver-s-13',
        version: 'v1.3',
        author: '李晓华',
        role: '管理员',
        timestamp: '2026-12-20 16:20',
        note: '共享给课程教学团队，补充维护清单评价口径',
        diffs: [],
        snapshot: createRuleSnapshot(sharedBase),
      },
    ],
    samples: [plcSamples[2]],
    debugLogs: [],
    collaborators: [
      createCollaborator({ id: 'cs-1', name: '李晓华', department: '自动化教研室 · 主讲教师', role: 'admin', grantedBy: '平台授权', updatedAt: '2026-12-16 14:00' }),
      createCollaborator({ id: 'cs-2', name: '张明远', department: '机电工程学院 · 课程负责人', role: 'publisher', grantedBy: '李晓华', updatedAt: '2026-12-20 16:20' }),
      createCollaborator({ id: 'cs-3', name: '王志强', department: '智能制造中心 · 实训指导', role: 'editor', grantedBy: '李晓华', updatedAt: '2026-12-20 16:22' }),
    ],
    collabLogs: [
      { id: 'cl-s-2', timestamp: '2026-12-20 16:22', operator: '李晓华', role: '管理员', actionType: '权限配置', summary: '共享规则至课程团队，分别授予「张明远」发布者、「王志强」编辑者权限。' },
      { id: 'cl-s-1', timestamp: '2026-12-20 16:20', operator: '李晓华', role: '管理员', actionType: '版本发布', summary: '发布共享版本 v1.3。' },
    ],
  };

  return [writingRule, academicRule, mathRule, plcRule, sharedRule];
}

export function createDefaultGradingState() {
  const rules = buildSeededGradingRules();
  return {
    activeRuleId: 'sys-writing-full',
    rules,
    openClassIds: [],
    currentOperator: '张明远',
  };
}

export function loadGradingState(storage = typeof localStorage !== 'undefined' ? localStorage : null) {
  try {
    const raw = storage?.getItem(GRADING_STORAGE_KEY);
    if (!raw) return createDefaultGradingState();
    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.rules) || !parsed.rules.length) {
      return createDefaultGradingState();
    }
    return parsed;
  } catch {
    return createDefaultGradingState();
  }
}

export function saveGradingState(state, storage = typeof localStorage !== 'undefined' ? localStorage : null) {
  try {
    storage?.setItem(GRADING_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore storage quota errors
  }
}

export function cloneRuleAsCopy(state, sourceRuleId, operator = state.currentOperator || '张明远') {
  const source = state.rules.find((r) => r.id === sourceRuleId);
  if (!source) return state;
  const copyId = uid('rule');
  const existingNames = new Set(state.rules.map((r) => r.name));
  let name = `${source.name}（副本）`;
  let idx = 2;
  while (existingNames.has(name)) {
    name = `${source.name}（副本${idx}）`;
    idx += 1;
  }
  const ts = nowStamp();
  const baseCopy = {
    ...deepClone(source),
    id: copyId,
    name,
    scope: 'mine',
    readonly: false,
    enabled: true,
    version: 'v1.0',
    owner: operator,
    sharedBy: undefined,
    updatedAt: ts,
    samples: deepClone(source.samples || []),
    debugLogs: [],
    collaborators: [
      createCollaborator({ id: uid('col'), name: operator, department: '机电工程学院 · 课程团队', role: 'admin', grantedBy: '创建自动授予', updatedAt: ts }),
    ],
  };
  baseCopy.versions = [
    {
      id: uid('ver'),
      version: 'v1.0',
      author: operator,
      role: '管理员',
      timestamp: ts,
      note: `由「${source.name}」${source.version} 创建可编辑副本`,
      diffs: [],
      snapshot: createRuleSnapshot(baseCopy),
    },
  ];
  baseCopy.collabLogs = [
    {
      id: uid('cl'),
      timestamp: ts,
      operator,
      role: '管理员',
      actionType: '规则修改',
      summary: `基于「${source.name}」${source.version} 创建副本「${name}」。`,
    },
  ];
  return {
    ...state,
    activeRuleId: copyId,
    rules: [baseCopy, ...state.rules],
  };
}

export function createCustomRule(state, { name, ruleType = '文章批改', operator = state.currentOperator || '张明远' }) {
  const cleanName = String(name || '').trim() || `自定义${ruleType}规则`;
  const ts = nowStamp();
  const ruleId = uid('rule');
  const isSpecial = ruleType === '计算题批改';
  const base = {
    id: ruleId,
    name: cleanName,
    scope: 'mine',
    ruleType,
    mode: isSpecial ? 'math-special' : 'standard',
    readonly: false,
    enabled: true,
    version: 'v1.0',
    owner: operator,
    shareScope: 'team',
    updatedAt: ts,
    rubric: isSpecial
      ? []
      : [
          {
            id: uid('grp'),
            title: '核心要点与准确性',
            items: [
              { id: uid('ind'), code: '1.1', description: '核心概念与关键结论准确无误', weight: 40 },
              { id: uid('ind'), code: '1.2', description: '分析过程有充分论据或数据支撑', weight: 30 },
            ],
          },
          {
            id: uid('grp'),
            title: '结构逻辑与规范性',
            items: [
              { id: uid('ind'), code: '2.1', description: '结构层次清晰，表达规范专业', weight: 30 },
            ],
          },
        ],
    instructionPrompt: isSpecial ? '' : DEFAULT_PLC_INSTRUCTION_PROMPT,
    outputPrompt: isSpecial ? '' : DEFAULT_PLC_OUTPUT_PROMPT,
    reviewConfig: {
      generateComment: true,
      generateAnnotations: !isSpecial,
      direction: '结合课程能力目标与工程规范进行评价，指出具体不足与改进建议。',
      styles: ['专业'],
    },
    specialConfig: isSpecial
      ? { recognitionMode: 'print-or-handwriting', reviewSwitch: true, imageAnnotation: false }
      : null,
  };
  const rule = {
    ...base,
    versions: [
      {
        id: uid('ver'),
        version: 'v1.0',
        author: operator,
        role: '管理员',
        timestamp: ts,
        note: `新建${ruleType}规则`,
        diffs: [],
        snapshot: createRuleSnapshot(base),
      },
    ],
    samples: [],
    debugLogs: [],
    collaborators: [
      createCollaborator({ id: uid('col'), name: operator, department: '机电工程学院 · 课程团队', role: 'admin', grantedBy: '创建自动授予', updatedAt: ts }),
    ],
    collabLogs: [
      {
        id: uid('cl'),
        timestamp: ts,
        operator,
        role: '管理员',
        actionType: '规则修改',
        summary: `新建规则「${cleanName}」（类型：${ruleType}），初始化版本 v1.0。`,
      },
    ],
  };
  return {
    ...state,
    activeRuleId: ruleId,
    rules: [rule, ...state.rules],
  };
}

export function deleteCustomRule(state, ruleId) {
  const target = state.rules.find((r) => r.id === ruleId);
  if (!target || target.scope === 'system') return state;
  const rules = state.rules.filter((r) => r.id !== ruleId);
  return {
    ...state,
    activeRuleId: state.activeRuleId === ruleId ? (rules[0]?.id || null) : state.activeRuleId,
    rules,
  };
}

export function commitRuleChanges(state, ruleId, draft, { note = '更新评分细则与提示词配置', bump = 'minor', operator = state.currentOperator || '张明远' } = {}) {
  const ts = nowStamp();
  return {
    ...state,
    rules: state.rules.map((rule) => {
      if (rule.id !== ruleId || rule.readonly) return rule;
      const prevSnap = createRuleSnapshot(rule);
      const nextSnap = createRuleSnapshot({ ...rule, ...draft });
      const diffs = diffRuleSnapshots(prevSnap, nextSnap);
      const nextVersion = bumpVersionLabel(rule.version, bump);
      const versionEntry = {
        id: uid('ver'),
        version: nextVersion,
        author: operator,
        role: ROLE_DEFS[rule.collaborators?.find((c) => c.name === operator)?.role || 'admin']?.label || '管理员',
        timestamp: ts,
        note: String(note || '').trim() || `保存修改并升级至 ${nextVersion}`,
        diffs,
        snapshot: nextSnap,
      };
      const logEntry = {
        id: uid('cl'),
        timestamp: ts,
        operator,
        role: versionEntry.role,
        actionType: '版本发布',
        summary: `规则由 ${rule.version} 升级至 ${nextVersion}：${versionEntry.note}${diffs.length ? `（涉及：${diffs.map((d) => d.label).join('、')}）` : ''}`,
      };
      return {
        ...rule,
        ...nextSnap,
        version: nextVersion,
        updatedAt: ts,
        versions: [versionEntry, ...(rule.versions || [])],
        collabLogs: [logEntry, ...(rule.collabLogs || [])],
      };
    }),
  };
}

export function rollbackRuleToVersion(state, ruleId, versionId, operator = state.currentOperator || '张明远') {
  const ts = nowStamp();
  return {
    ...state,
    rules: state.rules.map((rule) => {
      if (rule.id !== ruleId || rule.readonly) return rule;
      const targetVer = (rule.versions || []).find((v) => v.id === versionId);
      if (!targetVer) return rule;
      const prevSnap = createRuleSnapshot(rule);
      const nextSnap = deepClone(targetVer.snapshot);
      const diffs = diffRuleSnapshots(prevSnap, nextSnap);
      const nextVersion = bumpVersionLabel(rule.version, 'minor');
      const roleLabel = ROLE_DEFS[rule.collaborators?.find((c) => c.name === operator)?.role || 'admin']?.label || '管理员';
      const versionEntry = {
        id: uid('ver'),
        version: nextVersion,
        author: operator,
        role: roleLabel,
        timestamp: ts,
        note: `回滚至历史版本 ${targetVer.version}（保留完整版本链路）`,
        diffs,
        snapshot: nextSnap,
      };
      const logEntry = {
        id: uid('cl'),
        timestamp: ts,
        operator,
        role: roleLabel,
        actionType: '版本发布',
        summary: `将规则从 ${rule.version} 回滚至 ${targetVer.version} 的配置快照，生成新版本 ${nextVersion}。`,
      };
      return {
        ...rule,
        ...nextSnap,
        version: nextVersion,
        updatedAt: ts,
        versions: [versionEntry, ...(rule.versions || [])],
        collabLogs: [logEntry, ...(rule.collabLogs || [])],
      };
    }),
  };
}

export function toggleRuleEnabled(state, ruleId, operator = state.currentOperator || '张明远') {
  const ts = nowStamp();
  return {
    ...state,
    rules: state.rules.map((rule) => {
      if (rule.id !== ruleId || rule.readonly) return rule;
      const enabled = !rule.enabled;
      const logEntry = {
        id: uid('cl'),
        timestamp: ts,
        operator,
        role: ROLE_DEFS[rule.collaborators?.find((c) => c.name === operator)?.role || 'admin']?.label || '管理员',
        actionType: '规则修改',
        summary: `${enabled ? '启用' : '停用'}规则「${rule.name}」（当前版本 ${rule.version}）。`,
      };
      return { ...rule, enabled, updatedAt: ts, collabLogs: [logEntry, ...(rule.collabLogs || [])] };
    }),
  };
}

export function executeGradingTest(state, ruleId, evalInput, operator = state.currentOperator || '张明远') {
  const rule = state.rules.find((r) => r.id === ruleId);
  if (!rule) return { state, log: null };
  const ts = nowStamp();
  const result = buildScoreResult(rule, evalInput);
  const existingCount = (rule.debugLogs || []).length + 1;
  const datePart = ts.slice(0, 10).replace(/-/g, '');
  const log = {
    id: `DBG-${datePart}-${String(existingCount).padStart(2, '0')}`,
    timestamp: ts,
    operator,
    ruleVersion: rule.version,
    sampleId: evalInput.sampleId || null,
    sampleTitle: evalInput.sampleTitle || (evalInput.question ? evalInput.question.slice(0, 20) : '临时调试输入'),
    latencyMs: 920 + ((evalInput.answer || '').length * 3) % 640,
    input: {
      question: evalInput.question || '',
      maxScore: Number(evalInput.maxScore) || 100,
      referenceAnswer: evalInput.referenceAnswer || '',
      answer: evalInput.answer || '',
      attachment: evalInput.attachment || null,
    },
    promptSnapshot: buildAssembledPrompt(rule, evalInput),
    result,
    note: '',
  };
  const roleLabel = ROLE_DEFS[rule.collaborators?.find((c) => c.name === operator)?.role || 'admin']?.label || '管理员';
  const collabEntry = {
    id: uid('cl'),
    timestamp: ts,
    operator,
    role: roleLabel,
    actionType: '调试验证',
    summary: `发起批改测试 ${log.id}（版本 ${rule.version}），得分 ${result.totalScore} / ${result.maxScore}。`,
  };
  const nextState = {
    ...state,
    rules: state.rules.map((r) => {
      if (r.id !== ruleId) return r;
      const samples = (r.samples || []).map((s) => (s.id === evalInput.sampleId ? { ...s, usageCount: (s.usageCount || 0) + 1 } : s));
      return {
        ...r,
        samples,
        debugLogs: [log, ...(r.debugLogs || [])],
        collabLogs: [collabEntry, ...(r.collabLogs || [])],
      };
    }),
  };
  return { state: nextState, log };
}

export function saveTestSample(state, ruleId, sampleInput, operator = state.currentOperator || '张明远') {
  const ts = nowStamp();
  const sample = {
    id: sampleInput.id || uid('smp'),
    title: String(sampleInput.title || '').trim() || `测试样本 ${ts.slice(11)}`,
    question: sampleInput.question || '',
    maxScore: Number(sampleInput.maxScore) || 100,
    referenceAnswer: sampleInput.referenceAnswer || '',
    answer: sampleInput.answer || '',
    usageCount: sampleInput.usageCount || 0,
    updatedAt: ts,
  };
  return {
    ...state,
    rules: state.rules.map((rule) => {
      if (rule.id !== ruleId) return rule;
      const exists = (rule.samples || []).some((s) => s.id === sample.id);
      const samples = exists
        ? rule.samples.map((s) => (s.id === sample.id ? sample : s))
        : [sample, ...(rule.samples || [])];
      const collabEntry = {
        id: uid('cl'),
        timestamp: ts,
        operator,
        role: ROLE_DEFS[rule.collaborators?.find((c) => c.name === operator)?.role || 'admin']?.label || '管理员',
        actionType: '调试验证',
        summary: `${exists ? '更新' : '保存'}测试样本「${sample.title}」。`,
      };
      return { ...rule, samples, collabLogs: [collabEntry, ...(rule.collabLogs || [])] };
    }),
  };
}

export function deleteTestSample(state, ruleId, sampleId) {
  return {
    ...state,
    rules: state.rules.map((r) => (r.id === ruleId ? { ...r, samples: (r.samples || []).filter((s) => s.id !== sampleId) } : r)),
  };
}

export function updateDebugLogNote(state, ruleId, logId, note) {
  return {
    ...state,
    rules: state.rules.map((r) =>
      r.id === ruleId
        ? { ...r, debugLogs: (r.debugLogs || []).map((l) => (l.id === logId ? { ...l, note } : l)) }
        : r
    ),
  };
}

// Reusable collaborator permission operations (for both grading rules and custom agents)
export function addCollaboratorToItem(item, { name, department, role }, operator = '张明远') {
  const cleanName = String(name || '').trim();
  if (!cleanName) return item;
  const ts = nowStamp();
  const roleDef = ROLE_DEFS[role] || ROLE_DEFS.viewer;
  const col = createCollaborator({ name: cleanName, department, role: roleDef.id, grantedBy: operator, updatedAt: ts });
  const permNames = PERMISSION_COLUMNS.filter(([k]) => roleDef.permissions[k]).map(([, label]) => label).join('、');
  const log = {
    id: uid('cl'),
    timestamp: ts,
    operator,
    role: ROLE_DEFS[item.collaborators?.find((c) => c.name === operator)?.role || 'admin']?.label || '管理员',
    actionType: '权限配置',
    summary: `添加协作者「${cleanName}」，授予角色「${roleDef.label}」（权限：${permNames}）。`,
  };
  return {
    ...item,
    collaborators: [...(item.collaborators || []), col],
    collabLogs: [log, ...(item.collabLogs || [])],
  };
}

export function updateCollaboratorRoleInItem(item, collabId, nextRole, operator = '张明远') {
  const roleDef = ROLE_DEFS[nextRole];
  if (!roleDef) return item;
  const target = (item.collaborators || []).find((c) => c.id === collabId);
  if (!target || target.role === nextRole) return item;
  const ts = nowStamp();
  const prevDef = ROLE_DEFS[target.role] || ROLE_DEFS.viewer;
  const permNames = PERMISSION_COLUMNS.filter(([k]) => roleDef.permissions[k]).map(([, label]) => label).join('、');
  const log = {
    id: uid('cl'),
    timestamp: ts,
    operator,
    role: ROLE_DEFS[item.collaborators?.find((c) => c.name === operator)?.role || 'admin']?.label || '管理员',
    actionType: '权限配置',
    summary: `将协作者「${target.name}」角色由「${prevDef.label}」调整为「${roleDef.label}」（生效权限：${permNames}）。`,
  };
  return {
    ...item,
    collaborators: item.collaborators.map((c) => (c.id === collabId ? { ...c, role: nextRole, grantedBy: operator, updatedAt: ts } : c)),
    collabLogs: [log, ...(item.collabLogs || [])],
  };
}

export function removeCollaboratorFromItem(item, collabId, operator = '张明远') {
  const target = (item.collaborators || []).find((c) => c.id === collabId);
  if (!target) return item;
  const ts = nowStamp();
  const log = {
    id: uid('cl'),
    timestamp: ts,
    operator,
    role: ROLE_DEFS[item.collaborators?.find((c) => c.name === operator)?.role || 'admin']?.label || '管理员',
    actionType: '权限配置',
    summary: `移除协作者「${target.name}」（原角色：${ROLE_DEFS[target.role]?.label || target.role}）。`,
  };
  return {
    ...item,
    collaborators: item.collaborators.filter((c) => c.id !== collabId),
    collabLogs: [log, ...(item.collabLogs || [])],
  };
}

export function updateItemShareScope(item, shareScope, operator = '张明远') {
  if (item.shareScope === shareScope) return item;
  const ts = nowStamp();
  const log = {
    id: uid('cl'),
    timestamp: ts,
    operator,
    role: ROLE_DEFS[item.collaborators?.find((c) => c.name === operator)?.role || 'admin']?.label || '管理员',
    actionType: '权限配置',
    summary: `调整共享范围为「${shareScope === 'team' ? '课程团队共享' : '仅创建者可见'}」。`,
  };
  return { ...item, shareScope, collabLogs: [log, ...(item.collabLogs || [])] };
}

function escapeCsvCell(value) {
  const str = String(value ?? '').replace(/"/g, '""');
  return `"${str}"`;
}

export function exportRuleTraceCsv(rule) {
  const header = ['记录ID', '时间', '操作人', '规则版本', '测试样本', '得分', '满分', '耗时(ms)', '迭代备注'];
  const rows = (rule.debugLogs || []).map((l) => [
    l.id,
    l.timestamp,
    l.operator,
    l.ruleVersion,
    l.sampleTitle,
    l.result?.totalScore ?? '',
    l.result?.maxScore ?? '',
    l.latencyMs ?? '',
    l.note || '',
  ]);
  return '\uFEFF' + [header, ...rows].map((r) => r.map(escapeCsvCell).join(',')).join('\n');
}

export function exportRuleTraceJson(rule) {
  return JSON.stringify(
    {
      ruleId: rule.id,
      name: rule.name,
      ruleType: rule.ruleType,
      currentVersion: rule.version,
      exportedAt: nowStamp(),
      versions: rule.versions || [],
      samples: rule.samples || [],
      debugLogs: rule.debugLogs || [],
      collaborators: rule.collaborators || [],
      collabLogs: rule.collabLogs || [],
    },
    null,
    2
  );
}

export function exportCollabCsv(item) {
  const permHeader = ['类型', '姓名', '部门/身份', '角色', '查看', '编辑', '发布', '管理', '授权人', '更新时间'];
  const permRows = (item.collaborators || []).map((c) => {
    const p = ROLE_DEFS[c.role]?.permissions || ROLE_DEFS.viewer.permissions;
    return ['权限配置结果', c.name, c.department, ROLE_DEFS[c.role]?.label || c.role, p.view ? '是' : '否', p.edit ? '是' : '否', p.publish ? '是' : '否', p.manage ? '是' : '否', c.grantedBy, c.updatedAt];
  });
  const logHeader = ['类型', '时间', '操作人', '角色', '动作类别', '详细记录'];
  const logRows = (item.collabLogs || []).map((l) => ['协作记录', l.timestamp, l.operator, l.role, l.actionType, l.summary]);
  return '\uFEFF' + [permHeader, ...permRows, [], logHeader, ...logRows].map((r) => r.map(escapeCsvCell).join(',')).join('\n');
}

// ---------- Custom Course Agents (24小时智能学伴协同维护) ----------

export function createDefaultAgentsState() {
  const plcCompanionBase = {
    id: 'agent-plc-companion',
    name: '电气控制与PLC课程学伴',
    description: '面向课程全周期学习提供概念答疑、梯形图逻辑梳理与实训准备指导。',
    systemPrompt: '你是《电气控制与PLC》课程专属学习助手，回答需依据课程知识库内容，优先引导学生在安全互锁、I/O分配与调试方法上建立系统思维；涉及高压或现场接线安全时必须提醒教师确认。',
    welcomeMessage: '你好！我是《电气控制与PLC》课程学伴，可以为你解答梯形图逻辑、传感器选型、I/O分配及实训排查问题。',
    knowledgeBaseIds: ['kb-basic', 'kb-enhanced'],
    temperature: 0.3,
    status: 'published',
    version: 'v2.3',
    owner: '张明远',
    shareScope: 'team',
    updatedAt: '2026-12-22 15:10',
  };

  const plcPrevSnap = createAgentSnapshot({
    ...plcCompanionBase,
    temperature: 0.5,
    knowledgeBaseIds: ['kb-basic'],
  });
  const plcCurrSnap = createAgentSnapshot(plcCompanionBase);

  const faultBase = {
    id: 'agent-plc-fault',
    name: 'PLC故障诊断实训智能体',
    description: '结合I/O监控状态表与典型故障现象，辅助学生完成分步排查。',
    systemPrompt: '你是PLC故障诊断实训指导智能体。请引导学习者按“安全断电确认→输入信号核验→逻辑条件追踪→输出执行检查→复测记录”五步定位问题，不得直接给出跳过安全验证的操作指令。',
    welcomeMessage: '请描述你遇到的故障现象、PLC指示灯状态及当前测试步骤，我会协助你按规范流程排查。',
    knowledgeBaseIds: ['kb-enhanced'],
    temperature: 0.2,
    status: 'published',
    version: 'v1.4',
    owner: '王志强',
    shareScope: 'team',
    updatedAt: '2026-12-21 11:30',
  };

  const drawingBase = {
    id: 'agent-drawing-review',
    name: '电气图纸规范审查智能体',
    description: '检查原理图符号、线号标注、热保护及急停硬接线规范性。',
    systemPrompt: '你是电气图纸规范审查助手，依据国家电气制图标准核查线号唯一性、急停硬接线、保护器件整定值标注及端子排说明，并按“严重隐患/建议完善”分级输出。',
    welcomeMessage: '请输入电气控制原理图设计要点或回路清单，我将协助完成规范性初审。',
    knowledgeBaseIds: ['kb-basic'],
    temperature: 0.2,
    status: 'draft',
    version: 'v1.1',
    owner: '李晓华',
    shareScope: 'team',
    updatedAt: '2026-12-20 18:05',
  };

  const agents = [
    {
      ...plcCompanionBase,
      versions: [
        { id: 'av-1-23', version: 'v2.3', author: '张明远', role: '管理员', timestamp: '2026-12-22 15:10', note: '接入增强知识库并将发散度调整至 0.3，提升工程术语严谨度', diffs: diffAgentSnapshots(plcPrevSnap, plcCurrSnap), snapshot: plcCurrSnap },
        { id: 'av-1-22', version: 'v2.2', author: '李晓华', role: '发布者', timestamp: '2026-12-19 10:25', note: '补充安全接线教师确认提醒', diffs: [], snapshot: plcPrevSnap },
      ],
      debugSessions: [
        {
          id: 'ad-1',
          timestamp: '2026-12-22 15:18',
          operator: '张明远',
          version: 'v2.3',
          question: '起保停电路按下停止按钮后电机没有立刻停止，可能有哪些原因？',
          answer: '依据已关联的《电气控制与PLC AI课基础知识库》与《增强知识库》，建议按以下顺序排查：\n1. 核查停止按钮 I0.1 的物理触点与程序指令是否匹配（常闭接法对应常开触点）；\n2. 通过在线状态表确认急停/停止输入位是否被强制或存在外部并联旁路；\n3. 检查接触器 KM1 辅助触点是否粘连。\n现场通电测量须在指导教师确认安全边界后执行。',
        },
      ],
      collaborators: [
        createCollaborator({ id: 'ac-1', name: '张明远', department: '机电工程学院 · 课程负责人', role: 'admin', grantedBy: '平台授权', updatedAt: '2026-12-10 09:00' }),
        createCollaborator({ id: 'ac-2', name: '李晓华', department: '自动化教研室 · 主讲教师', role: 'publisher', grantedBy: '张明远', updatedAt: '2026-12-18 14:15' }),
        createCollaborator({ id: 'ac-3', name: '王志强', department: '智能制造中心 · 实训指导', role: 'editor', grantedBy: '张明远', updatedAt: '2026-12-19 09:20' }),
        createCollaborator({ id: 'ac-4', name: '陈思琪', department: '课程教学助教', role: 'viewer', grantedBy: '李晓华', updatedAt: '2026-12-21 10:40' }),
      ],
      collabLogs: [
        { id: 'acl-3', timestamp: '2026-12-22 15:18', operator: '张明远', role: '管理员', actionType: '调试验证', summary: '在 v2.3 版本完成起保停故障问询调试，确认已引用双知识库内容。' },
        { id: 'acl-2', timestamp: '2026-12-22 15:10', operator: '张明远', role: '管理员', actionType: '版本发布', summary: '发布新版本 v2.3：接入增强知识库，回复发散度调整为 0.3。' },
        { id: 'acl-1', timestamp: '2026-12-21 10:40', operator: '李晓华', role: '发布者', actionType: '权限配置', summary: '添加协作者「陈思琪」，授予角色「查看者」（权限：查看）。' },
      ],
    },
    {
      ...faultBase,
      versions: [
        { id: 'av-2-14', version: 'v1.4', author: '王志强', role: '管理员', timestamp: '2026-12-21 11:30', note: '固化五步排查流程输出结构', diffs: [], snapshot: createAgentSnapshot(faultBase) },
      ],
      debugSessions: [],
      collaborators: [
        createCollaborator({ id: 'ac-f1', name: '王志强', department: '智能制造中心 · 实训指导', role: 'admin', grantedBy: '平台授权', updatedAt: '2026-12-15 10:00' }),
        createCollaborator({ id: 'ac-f2', name: '张明远', department: '机电工程学院 · 课程负责人', role: 'publisher', grantedBy: '王志强', updatedAt: '2026-12-16 09:30' }),
      ],
      collabLogs: [
        { id: 'acl-f1', timestamp: '2026-12-21 11:30', operator: '王志强', role: '管理员', actionType: '版本发布', summary: '发布版本 v1.4，固化五步排查流程。' },
      ],
    },
    {
      ...drawingBase,
      versions: [
        { id: 'av-3-11', version: 'v1.1', author: '李晓华', role: '管理员', timestamp: '2026-12-20 18:05', note: '创建审查草稿并挂载基础知识库', diffs: [], snapshot: createAgentSnapshot(drawingBase) },
      ],
      debugSessions: [],
      collaborators: [
        createCollaborator({ id: 'ac-d1', name: '李晓华', department: '自动化教研室 · 主讲教师', role: 'admin', grantedBy: '平台授权', updatedAt: '2026-12-19 15:00' }),
        createCollaborator({ id: 'ac-d2', name: '张明远', department: '机电工程学院 · 课程负责人', role: 'editor', grantedBy: '李晓华', updatedAt: '2026-12-20 18:00' }),
      ],
      collabLogs: [
        { id: 'acl-d1', timestamp: '2026-12-20 18:00', operator: '李晓华', role: '管理员', actionType: '权限配置', summary: '授予「张明远」角色「编辑者」（权限：查看、编辑）。' },
      ],
    },
  ];

  return {
    activeAgentId: agents[0].id,
    agents,
    currentOperator: '张明远',
  };
}

export function loadAgentsState(storage = typeof localStorage !== 'undefined' ? localStorage : null) {
  try {
    const raw = storage?.getItem(AGENT_STORAGE_KEY);
    if (!raw) return createDefaultAgentsState();
    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.agents) || !parsed.agents.length) return createDefaultAgentsState();
    return parsed;
  } catch {
    return createDefaultAgentsState();
  }
}

export function saveAgentsState(state, storage = typeof localStorage !== 'undefined' ? localStorage : null) {
  try {
    storage?.setItem(AGENT_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore storage quota errors
  }
}

export function createCustomAgent(state, { name, description = '' }, operator = state.currentOperator || '张明远') {
  const ts = nowStamp();
  const id = uid('agent');
  const base = {
    id,
    name: String(name || '').trim() || '新建课程智能体',
    description: description || '围绕本课程特定教学场景提供协同配置与问答支持。',
    systemPrompt: '你是《电气控制与PLC》课程专属智能体，请基于已关联知识库给出专业、可核验的解答。',
    welcomeMessage: '你好！请提出你需要协助处理的课程问题。',
    knowledgeBaseIds: ['kb-basic'],
    temperature: 0.3,
    status: 'draft',
    version: 'v1.0',
    owner: operator,
    shareScope: 'team',
    updatedAt: ts,
  };
  const agent = {
    ...base,
    versions: [
      { id: uid('av'), version: 'v1.0', author: operator, role: '管理员', timestamp: ts, note: '创建自定义课程智能体', diffs: [], snapshot: createAgentSnapshot(base) },
    ],
    debugSessions: [],
    collaborators: [
      createCollaborator({ id: uid('col'), name: operator, department: '机电工程学院 · 课程团队', role: 'admin', grantedBy: '创建自动授予', updatedAt: ts }),
    ],
    collabLogs: [
      { id: uid('acl'), timestamp: ts, operator, role: '管理员', actionType: '规则修改', summary: `新建自定义智能体「${base.name}」，版本 v1.0。` },
    ],
  };
  return { ...state, activeAgentId: id, agents: [agent, ...state.agents] };
}

export function commitAgentVersion(state, agentId, draft, { note = '更新智能体配置并发布新版本', operator = state.currentOperator || '张明远' } = {}) {
  const ts = nowStamp();
  return {
    ...state,
    agents: state.agents.map((agent) => {
      if (agent.id !== agentId) return agent;
      const prevSnap = createAgentSnapshot(agent);
      const nextSnap = createAgentSnapshot({ ...agent, ...draft });
      const diffs = diffAgentSnapshots(prevSnap, nextSnap);
      const nextVersion = bumpVersionLabel(agent.version, 'minor');
      const roleLabel = ROLE_DEFS[agent.collaborators?.find((c) => c.name === operator)?.role || 'admin']?.label || '管理员';
      const versionEntry = {
        id: uid('av'),
        version: nextVersion,
        author: operator,
        role: roleLabel,
        timestamp: ts,
        note: String(note || '').trim() || `保存修改并升级至 ${nextVersion}`,
        diffs,
        snapshot: nextSnap,
      };
      const log = {
        id: uid('acl'),
        timestamp: ts,
        operator,
        role: roleLabel,
        actionType: '版本发布',
        summary: `智能体由 ${agent.version} 升级至 ${nextVersion}：${versionEntry.note}`,
      };
      return {
        ...agent,
        ...nextSnap,
        version: nextVersion,
        updatedAt: ts,
        versions: [versionEntry, ...(agent.versions || [])],
        collabLogs: [log, ...(agent.collabLogs || [])],
      };
    }),
  };
}

export function rollbackAgentVersion(state, agentId, versionId, operator = state.currentOperator || '张明远') {
  const ts = nowStamp();
  return {
    ...state,
    agents: state.agents.map((agent) => {
      if (agent.id !== agentId) return agent;
      const targetVer = (agent.versions || []).find((v) => v.id === versionId);
      if (!targetVer) return agent;
      const prevSnap = createAgentSnapshot(agent);
      const nextSnap = deepClone(targetVer.snapshot);
      const diffs = diffAgentSnapshots(prevSnap, nextSnap);
      const nextVersion = bumpVersionLabel(agent.version, 'minor');
      const roleLabel = ROLE_DEFS[agent.collaborators?.find((c) => c.name === operator)?.role || 'admin']?.label || '管理员';
      const versionEntry = {
        id: uid('av'),
        version: nextVersion,
        author: operator,
        role: roleLabel,
        timestamp: ts,
        note: `回滚至历史版本 ${targetVer.version}`,
        diffs,
        snapshot: nextSnap,
      };
      const log = {
        id: uid('acl'),
        timestamp: ts,
        operator,
        role: roleLabel,
        actionType: '版本发布',
        summary: `将智能体从 ${agent.version} 回滚至 ${targetVer.version}，生成新版本 ${nextVersion}。`,
      };
      return {
        ...agent,
        ...nextSnap,
        version: nextVersion,
        updatedAt: ts,
        versions: [versionEntry, ...(agent.versions || [])],
        collabLogs: [log, ...(agent.collabLogs || [])],
      };
    }),
  };
}

export function runAgentDebugMessage(state, agentId, question, operator = state.currentOperator || '张明远') {
  const q = String(question || '').trim();
  if (!q) return state;
  const ts = nowStamp();
  return {
    ...state,
    agents: state.agents.map((agent) => {
      if (agent.id !== agentId) return agent;
      const kbNames = COURSE_KNOWLEDGE_BASES.filter((kb) => (agent.knowledgeBaseIds || []).includes(kb.id)).map((kb) => kb.name);
      const answer = [
        `已按「${agent.name}」${agent.version}（发散度 ${agent.temperature}）检索 ${kbNames.length ? kbNames.join('、') : '内置课程规则'}并生成回复：`,
        `针对“${q.slice(0, 60)}”，建议先明确控制边界与安全前提，再对照输入/输出状态表与梯形图逻辑逐段核查。`,
        kbNames.includes('电气控制与PLC AI课增强知识库')
          ? '结合增强知识库中的故障复盘案例，建议保留故障发生时的状态截图与复测记录，形成完整证据链。'
          : '建议在设置中挂载增强知识库，以获取更多典型故障排查案例支撑。',
      ].join('\n');
      const session = { id: uid('ad'), timestamp: ts, operator, version: agent.version, question: q, answer };
      const log = {
        id: uid('acl'),
        timestamp: ts,
        operator,
        role: ROLE_DEFS[agent.collaborators?.find((c) => c.name === operator)?.role || 'admin']?.label || '管理员',
        actionType: '调试验证',
        summary: `在 ${agent.version} 发起对话调试：“${q.slice(0, 24)}”。`,
      };
      return {
        ...agent,
        debugSessions: [session, ...(agent.debugSessions || [])],
        collabLogs: [log, ...(agent.collabLogs || [])],
      };
    }),
  };
}
