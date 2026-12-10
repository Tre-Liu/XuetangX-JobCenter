export const DEFAULT_MAJOR_ENGINE_SECTION = 'major-graph'
export const MAJOR_ENGINE_GRAPH_VERSION = '20261010-major-engine-knowledge-v5'
export const MAJOR_ENGINE_GRAPH_PATH = '/opendesign/industry-education-graph-prototype.html'

export const resolveCmsIndustryEducationModelEnabled = (source = true) => {
  if (typeof source === 'boolean') return source
  const value = new URLSearchParams(String(source || '')).get('cmsIndustryEducationModel')
  return !['0', 'off', 'false', 'disabled'].includes(String(value || '').toLowerCase())
}

export const buildMajorEngineGraphFrameSrc = (
  baseUrl = MAJOR_ENGINE_GRAPH_PATH,
  industryEducationModelEnabled = true,
) => {
  const separator = baseUrl.includes('?') ? '&' : '?'
  const params = new URLSearchParams({
    odVersion: MAJOR_ENGINE_GRAPH_VERSION,
    theme: 'light',
    themeLock: 'light',
    embedScene: 'major-engine',
    industryEducationModel: industryEducationModelEnabled ? 'enabled' : 'disabled',
  })
  return `${baseUrl}${separator}${params.toString()}`
}

export const MAJOR_ENGINE_SECTIONS = [
  { key: 'major-graph', label: '专业全景图谱' },
  { key: 'knowledge-domain-graph', label: '知识领域图谱', dividerBefore: true },
  { key: 'ability-dimension-graph', label: '能力维度图谱' },
  { key: 'quality-goal-graph', label: '素质目标图谱' },
  { key: 'professional-problem-graph', label: '专业问题图谱' },
  { key: 'course-group-graph', label: '共建课程群图谱' },
  { key: 'knowledge', label: '专业建设智库', dividerBefore: true },
]

export const MAJOR_ENGINE_KNOWLEDGE_STATS = [
  { key: 'files', icon: 'document', label: '文件数', value: '0', unit: '个' },
  { key: 'media', icon: 'media', label: '音视频时长', value: '0', unit: '小时' },
  { key: 'characters', icon: 'characters', label: '解析字符', value: '0', unit: '字符' },
  {
    key: 'slices',
    icon: 'slices',
    label: '知识切片',
    value: '0',
    unit: '个',
    detail: '含公式 0 个、图片 0 个、表格 0 个',
  },
]

export const MAJOR_ENGINE_KNOWLEDGE_ROWS = [
  { key: 'training-plan', name: '培养方案', icon: 'book', tone: 'magenta', processed: 0, uploaded: 0 },
  { key: 'major-certification', name: '专业认证', icon: 'certificate', tone: 'purple', processed: 0, uploaded: 0 },
  { key: 'policy-document', name: '政策文件', icon: 'document', tone: 'violet', processed: 0, uploaded: 0 },
  { key: 'industry-report', name: '行业报告', icon: 'report', tone: 'blue', processed: 0, uploaded: 0 },
]

const majorEngineSectionKeys = new Set(MAJOR_ENGINE_SECTIONS.map((item) => item.key))

export const resolveMajorEngineSection = (key) =>
  majorEngineSectionKeys.has(key) ? key : DEFAULT_MAJOR_ENGINE_SECTION

export const getMajorEngineContentMode = (key) => {
  const section = resolveMajorEngineSection(key)
  if (section === 'major-graph') return 'graph'
  if (section === 'knowledge-domain-graph') return 'domain'
  if (section === 'ability-dimension-graph') return 'ability'
  if (section === 'quality-goal-graph') return 'quality'
  if (section === 'professional-problem-graph') return 'problem'
  if (section === 'course-group-graph') return 'course-group'
  if (section === 'knowledge') return 'knowledge'
  return 'placeholder'
}

export const selectMajorEngineSection = (current, requested) =>
  majorEngineSectionKeys.has(requested) ? requested : resolveMajorEngineSection(current)

export const getMajorEngineResourceDisplayMode = (rows) =>
  Array.isArray(rows) && rows.length > 0 ? 'rows' : 'empty'
