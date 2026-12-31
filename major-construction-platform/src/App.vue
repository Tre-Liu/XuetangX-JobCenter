<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, shallowRef, watch } from 'vue'
import TalentPdfPreview from './components/TalentPdfPreview.vue'
import TalentPlanImportDialog from './components/TalentPlanImportDialog.vue'
import TalentPlanWorkspace from './components/TalentPlanWorkspace.vue'
import './decision-center/attainment.js'
import type { DecisionAttainmentNavigation, DecisionAttainmentPlan } from './decision-center/attainment'
import type { DecisionReportContext } from './decision-center/reports'
import './graduate-analysis/data.js'
import './graduate-analysis/model.js'
import './graduate-analysis/element.js'
import './knowledge-domain/bio-curriculum.js'
import './quality-goal/model.js'
import './quality-goal/practices.js'
import './results-home/future-center-data.js'
import './results-home/course-job-panorama.js'
import './results-home/future-center-decision.js'
import './results-home/future-center-spatial-3d.js'
import './results-home/future-center-spatial.js'
import './results-home/future-center-lumina.js'
import './results-home/future-center-particle.js'
import './results-home/future-center.js'
import './course-group/element.js'
import './results-home/industry-editor.js'
import './results-home/industry-model.js'
import './results-home/industry-data.js'
import './results-home/graduate-analysis.js'
import './results-home/editor.js'
import './data/industry-chain-descriptions.js'
import ResultsHome from './components/ResultsHome.vue'
import ResultsIndustryModel from './components/ResultsIndustryModel.vue'
import ResultsGraduateAnalysis from './components/ResultsGraduateAnalysis.vue'
import TalentComparison from './components/TalentComparison.vue'
import IndustryBusinessPanel from './components/IndustryBusinessPanel.vue'
import './industry-domain/availability.js'
import type { BusinessJob } from './industry-domain/model'
import './industry-domain/node-detail.js'
import './industry-domain/region-companies.js'
import './talent-plan/plan-levels.js'
import './talent-plan/plan-levels.css'
import './talent-plan/course-matrix.js'
import './talent-plan/course-matrix.css'
import {
  createFilledTalentPlanModules,
  createTalentPlanImportTransition,
  createTalentImportDialogState,
  createTalentPlanManualTransition,
  createTalentPlanResetTransition,
  resolveTalentPlanSectionMode,
  type TalentImportDialogState,
  type TalentImportModuleKey,
  type TalentPlanSection,
  type TalentPlanTransition
} from './app/talent-plan-import'
import {
  addGraduationRequirement,
  addGraduationRequirementChild,
  createGraduationRequirementDraft,
  moveGraduationRequirement,
  removeGraduationRequirement,
  removeGraduationRequirementChild,
  saveGraduationRequirementDraft,
  type GraduationRequirementDraft
} from './app/graduation-requirement-editor'
import {
  GRADUATION_JOB_MATCHES,
  getGraduationJobDetail,
  optimizeGraduationRequirements,
} from './app/graduation-requirement-optimizer'
import { applyAbilityEdit, deleteAbilityReferencesFromTasks } from './utils/job-ability-editor.js'
import './utils/portrait-competency-map-state.js'
import './utils/portrait-competency-map-export.js'
import './data/portrait-task-sources.js'
import './utils/portrait-task-sources.js'
import './data/portrait-major-matches.js'
import './utils/portrait-major-matching.js'
import './data/portrait-recommended-courses.js'
import './utils/portrait-recommended-courses.js'
import './data/portrait-distribution-map.js'
import './utils/portrait-job-distribution.js'
import './utils/portrait-raw-jobs.js'
import { namedRegionFeatures } from './utils/region-geo.js'
import {
  AI_JOB_CENTER_SUMMARY,
  COURSE_NODES,
  INDUSTRY_CHAINS,
  INDUSTRY_CHAIN_RELATIONS,
  INDUSTRY_NODES,
  JOB_INDUSTRY_RELATIONS,
  type JobAbility,
  type JobCard,
  type JobTask,
  JOB_CARDS,
  getJobDetail,
} from './mock/job-center'
import {
  DEMAND_INDUSTRY_RANKINGS,
  DEMAND_JOB_ROWS,
  DEMAND_KPIS,
  DEMAND_SKILL_BARS,
  DEMAND_SOURCE_META,
  DEMAND_TREND,
  FORECAST_DIRECTIONS,
  FORECAST_NEW_JOBS,
  FORECAST_TRAINING_TABLE,
  JOB_RESEARCH_TABS,
  NATIONAL_INDUSTRY_CHAIN_METRICS,
  PORTRAIT_COMPETENCY_MAP_CONFIGS,
  PORTRAIT_JOB_DETAILS,
  PORTRAIT_JOB_PROFILES,
  RESEARCH_JOB_CANDIDATES,
  getCertificateDetail,
  getCompanyDetail,
  getPortraitJobDetail,
  type ResearchJobCandidate,
  type JobResearchTabKey,
} from './mock/job-research'
import {
  REPORT_DEFAULT_FORM,
  REPORTS,
  REPORT_CONTENT,
  REPORT_INDUSTRY_CHAIN_OPTIONS,
  REPORT_INDUSTRY_OPTIONS,
  REPORT_TOC,
  type ResearchReportItem,
  type ReportForm,
  type ReportTocItem,
} from './mock/research-report'
import {
  applyReportGeneration,
  buildDynamicReportContent,
  createReportAdsMetadata,
  createReportConfigurationState,
  createReportGenerationController,
  createReportGenerationSnapshot,
  findEmptyReportTocTitle,
  removeReportTocNodeById,
  resolveReportJobNames,
  rollbackReportGeneration,
  validateReportForm,
  type ReportGenerationSnapshot,
  type ReportValidationError,
} from './utils/report-generation'
import {
  addCustomReportJob,
  buildReportRegionOptions,
  createCustomReportIndustryChain,
  formatReportRegionNames,
  getReportJobsForChain,
  removeCustomReportJob,
  resetReportIndustryScope,
  resolveReportJobNames as resolveLinkedReportJobNames,
  searchReportIndustryChains,
  searchReportRegions,
  selectReportIndustryChain,
} from './utils/report-parameter-options.js'
import {
  aiSuggestionItems,
  type AiSuggestionItem,
  courseDiagnosisStates,
  decisionCenterMenuGroups,
  decisionCenterOverview,
  decisionImprovementPage,
  governancePlaceholderPages,
  planAnalysisStates,
  type DecisionGroupKey,
  type DecisionPageKey,
  type DecisionFlowStatus,
} from './mock/decision-center'
import {
  cloneCourseAbilityMap,
  courseAbilityCategories,
  courseCustomRoles,
  courseDetailTabs,
  courseKnowledgeLevels,
  courseKnowledgeNodes,
  courseMemberRows,
  courseModelMenuGroups,
  courseModelTitle,
  courseRolePermissionRows,
  courseSystemRoles,
  courseTopModules,
  createEmptyCourseAbilityMap,
  hasCourseAbilities,
  resultsMenuActions,
  sideItems,
  talentSubsystemItems,
  topModules,
  type CourseAbilityCategory,
  type CourseAbilityCategoryMap,
  type CourseAbilityJobOption,
  type CourseNodeAbilityRelation,
  type CoursePermissionType,
} from './app/app-config'
import {
  buildCourseSmartAssociationCandidates,
  courseSmartAssociationLoadingSteps,
  replaceCourseSmartAssociationRelations,
  type CourseSmartAssociationCandidate,
} from './app/course-smart-association'
import {
  addCourseCivicElement,
  createCourseCivicDesignDraft,
  defaultCourseCivicElements,
  saveCourseCivicDesign,
  selectCourseCivicElement,
  updateCourseCivicElement,
  type CourseCivicDesignDraft,
  type CourseCivicElement,
} from './app/course-civic-design'
import {
  DEFAULT_MAJOR_ENGINE_SECTION,
  MAJOR_ENGINE_KNOWLEDGE_ROWS,
  MAJOR_ENGINE_KNOWLEDGE_STATS,
  MAJOR_ENGINE_SECTIONS,
  buildMajorEngineGraphFrameSrc,
  getMajorEngineContentMode,
  getMajorEngineResourceDisplayMode,
  resolveCmsIndustryEducationModelEnabled,
  selectMajorEngineSection,
  type MajorEngineSectionKey,
} from './app/major-engine.js'
import {
  INDUSTRY_RESEARCH_TABS,
  buildCompareEditorDraft,
  compareEditorSeed,
  compareModules,
  defaultCompareEditorContents,
  graduationOverview,
  graduationRequirements,
  graduationRequirementSourceItems,
  industryChainInsights,
  industryChainSuggestions,
  industryCompanyItems,
  industryPolicyItems,
  industryPolicyViewsByChain,
  industryRegionCards,
  industryRegionProvincePoints,
  industryRegionProvinceRanks,
  industrySankeyNodeLayout,
  industrySankeyNodes,
  industrySankeyPaths,
  industrySankeyStages,
  jobSideItems,
  matrixGoals,
  matrixRows,
  PROFESSIONAL_ANALYSIS_TABS,
  professionalDistributionPoints,
  professionalEnrollmentRows,
  professionalMatchRegions,
  professionalProvinceRanks,
  professionalSchoolRows,
  professionalTrendDeltaRows,
  professionalTrendKpis,
  professionalTrendSchoolCounts,
  professionalTrendYears,
  researchPlanResults,
  researchLibraryPlans,
  talentCourses,
  talentGoalOverview,
  talentGoals,
  type IndustryResearchTabKey,
  type ProfessionalAnalysisTabKey,
} from './app/talent-industry-data'
import {
  buildIndustryResearchRecommendations,
  type IndustryResearchChainRecommendation,
} from './app/industry-research-management'
import {
  filterIndustryMajors,
  getIndustryMajorProfile,
  sanitizeIndustryResearchStoredState,
} from './app/industry-major-chain-query.js'
import type { IndustryMajorRecord } from './app/industry-major-chain-types'
import { INDUSTRY_MAJOR_CHAIN_DATA } from './data/industry-major-chain-data'
import { studentCareerPlanData, type StudentPlanCourse } from './app/student-career-plan-data'
import {
  abilityCategoryOptions,
  downloadAbilityTemplateWorkbook,
  parseAbilityImportWorkbook,
  type AbilityCategoryOption,
} from './utils/ability-import'
import {
  buildStandaloneViewUrl,
  openStandaloneView,
} from './utils/standalone-view'
import {
  buildGraphLayout,
  type GraphLayoutLink,
} from './utils/graph-layout'
import {
  loadAiIndustryChainData,
  type AiIndustryChainData,
  type AiIndustryChainCompany,
  type AiIndustryChainNode,
  type AiIndustryStageKey,
} from './app/ai-industry-chain-data'
import { buildResearchSummaryContext } from './app/research-summary-contexts.js'
import { buildFallbackResearchSummary } from './app/research-summary-core.js'
import { createResearchSummaryClient } from './app/research-summary-client.js'
import chinaGeo from './china-geo.json'
import HotJobAnalysisPage from './components/HotJobAnalysisPage.vue'

type ReportRegionOption = {
  id: string
  name: string
  type: 'city' | 'economic-zone'
  province?: string
}
type ReportOptionGlobals = typeof globalThis & {
  staticRegionCityGeoData?: Record<string, {
    features?: Array<{ name: string; adcode: number }>
  }>
}

Object.assign(globalThis, {
  loadKnowledgeDomainScreenshot: () => import('html2canvas').then(({ default: capture }) => capture)
})

const resultsPortalNav = [
  { label: '首页', active: true },
  { label: '培养方案' },
  { label: '岗位中心' },
  { label: '产教模型' },
  { label: '毕业分析' },
  { label: '课程体系' },
  { label: '专业引擎' },
  { label: 'AI工具箱' },
  { label: '智能体' },
  { label: '资源地图' },
  { label: '教学百宝箱' }
]
const resultsEngineTabs = ['知识领域图谱', '能力维度图谱', '素质目标图谱', '专业问题图谱', '共建课程群图谱']
const cmsProfessionalTabs = [
  { label: '基础信息' },
  { label: '共建课程管理' },
  { label: '知识库管理' },
  { label: 'AI应用管理' },
  { label: '课程模型管理' },
  { label: '成员管理' },
  { label: '主站开放管理' },
  { label: '数字人管理' },
  { label: '学习目标管理' },
  { label: '学习中心管理' },
  { label: 'K12学科配置管理' },
  { label: '产业调研', active: true }
]
const studentPlanTabs = studentCareerPlanData.tabs
type StudentPlanTab = (typeof studentCareerPlanData.tabs)[number]
type StudentCourseCard = {
  code: string
  name: string
  agent: string
  credits: string
  type: string
  semester: string
  target: string
  tone: string
  prerequisites: string
}
type AbilityEditForm = {
  name: string
  category: AbilityCategoryOption
  definition: string
}

const cloneJobAbility = (ability: JobAbility): JobAbility => ({
  name: ability.name,
  category: ability.category,
  definition: ability.definition
})
const currentViewParam = typeof window !== 'undefined'
  ? new URLSearchParams(window.location.search).get('view')
  : ''
const currentTabParam = typeof window !== 'undefined'
  ? new URLSearchParams(window.location.search).get('tab')
  : ''
const cmsEntryParam = typeof window !== 'undefined'
  ? new URLSearchParams(window.location.search).get('entry')
  : ''
const cmsProfessionalNameParam = typeof window !== 'undefined'
  ? new URLSearchParams(window.location.search).get('majorName')
  : ''
const openDesignGraphUrl = '/opendesign/industry-education-graph-prototype.html'
const openDesignGraphFrameVersion = '20260701-layered-return-v1'
const buildOpenDesignGraphFrameSrc = (activeJobId = '') => {
  const baseUrl = openDesignGraphUrl
  const separator = baseUrl.includes('?') ? '&' : '?'
  const params = new URLSearchParams({ odVersion: openDesignGraphFrameVersion })
  if (activeJobId) params.set('activeJob', activeJobId)
  return `${baseUrl}${separator}${params.toString()}`
}
const industryResearchStateKey = 'major-construction-platform:industry-research'
const cmsAiCourseCreationStateKey = 'major-construction-platform:cms-ai-course-creation'
type CmsAiCoursePageMode = 'list' | 'industry'
type CmsAiCourseForm = {
  name: string
  englishName: string
  intro: string
  schoolId: string
  schoolLabel: string
  platformType: 'teaching' | 'training'
  openStatus: 'no' | 'yes'
  source: string
  model: string
  defaultModel: string
  typeLevel1: string
  typeLevel2: string
  college: string
  studio: string
  creditCourse: 'no' | 'yes'
}
type CmsIndustryOfficialMajorLevel = 'undergraduate' | 'vocational'
type CmsIndustryOfficialMajor = {
  key: string
  level: CmsIndustryOfficialMajorLevel
  sourceLevel: string
  code: string
  name: string
  category: string
  matchStatus: '已匹配' | '待人工研判' | '未匹配'
  noMatchReason: string
}
const cmsAiCourseSchools = [
  { id: '91', label: '清华大学（envning）（uvid = 91）' },
  { id: '102', label: '黄河大学（uvid = 102）' },
  { id: '118', label: '中国海洋大学（envning）（uvid = 118）' }
]
const cmsAiCourseRows = [
  { id: 3182, name: '萧瑟专业建设520', open: '是', source: '学堂自研 - 智谱GLM-4-Plus', type: '共建课程-专业建设', school: '黄河大学', platform: '教学平台' },
  { id: 3180, name: 'm空 专业建设', open: '是', source: '学堂自研 - 智谱GLM-4-Plus', type: '共建课程-专业建设', school: '黄河大学', platform: '教学平台' },
  { id: 3165, name: 'm专业建设', open: '是', source: '学堂自研 - 智谱GLM-4-Plus', type: '共建课程-专业建设', school: '黄河大学', platform: '教学平台' },
  { id: 3139, name: '萧瑟专业建设512', open: '是', source: '学堂自研 - DeepSeek-V3', type: '共建课程-专业建设', school: '黄河大学', platform: '教学平台' },
  { id: 3096, name: '中国海洋大学的AI课', open: '是', source: '学堂自研 - 智谱GLM-4-Plus', type: '共建课程-专业建设', school: '中国海洋大学', platform: '教学平台' }
]
const cmsModelOptions = ['智谱GLM-4-Plus', '通义千问Max', '通义千问Plus', '文心4.0Turbo', 'DeepSeek-V3', 'DeepSeek-R1', 'Gemini2.5Pro', 'Gemini3Pro', 'DeepSeekV3.2-thinking', 'DeepSeekV3.2', 'GPT-5.2', 'GPT-5.4', 'qwen3.6-plus', 'qwen3.6-max']
const toCmsIndustryOfficialMajor = (
  major: IndustryMajorRecord
): CmsIndustryOfficialMajor => ({
  key: major.key,
  level: major.uiLevel,
  sourceLevel: major.sourceLevel,
  code: major.code,
  name: major.name,
  category: `${major.category} / ${major.majorCategory}`,
  matchStatus: major.matchStatus,
  noMatchReason: major.noMatchReason
})
const cmsIndustryOfficialMajors: CmsIndustryOfficialMajor[] =
  INDUSTRY_MAJOR_CHAIN_DATA.majors.map(toCmsIndustryOfficialMajor)
const createBlankCmsAiCourseForm = (): CmsAiCourseForm => ({
  name: '',
  englishName: '',
  intro: '',
  schoolId: '',
  schoolLabel: '',
  platformType: 'teaching',
  openStatus: 'no',
  source: '学堂自研',
  model: '智谱GLM-4-Plus',
  defaultModel: '智谱GLM-4-Plus',
  typeLevel1: '',
  typeLevel2: '',
  college: '',
  studio: '无',
  creditCourse: 'no'
})
type IndustryResearchStoredState = {
  disabledJobIds?: string[]
  matchingMode?: string
  initialized?: boolean
  selectedChainIds?: string[]
  officialMajor?: {
    level: CmsIndustryOfficialMajorLevel
    sourceLevel?: string
    code: string
    name: string
  }
  graduateAnalysisEnabled?: boolean
  selectedAt?: string
}
const readGraduateAnalysisEnabled = () => {
  if (typeof window === 'undefined') return true
  try {
    const state = globalThis.IndustryCmsBridge.read() as IndustryResearchStoredState | null
    return state?.graduateAnalysisEnabled !== false
  } catch {
    return true
  }
}
const readIndustryResearchDemoInitialized = () => {
  if (typeof window === 'undefined') return false
  try {
    const state = globalThis.IndustryCmsBridge.read() as IndustryResearchStoredState | null
    if (!state) return false
    return sanitizeIndustryResearchStoredState(INDUSTRY_MAJOR_CHAIN_DATA, state).initialized
  } catch {
    return false
  }
}
const isResultsPortal = currentViewParam === 'results-portal'
const isStudentCareerPlanView = currentViewParam === 'student-career-plan'
const isIndustryResearchAdminView = currentViewParam === 'industry-research-admin'
const isCourseModelView = currentViewParam === 'course-model'
const isDecisionCenterView = currentViewParam === 'decision-center'
const isAiTalentPlanView = currentViewParam === 'ai-talent-plan'
const isTalentComparisonView = currentViewParam === 'talent-compare'
const isJobCompetencyMapView = currentViewParam === 'job-competency-map'
const isJobResearchView = currentViewParam === 'job-research'
const isJobIndustryView = currentViewParam === 'job-industry'
const initialJobResearchTab = JOB_RESEARCH_TABS.some((tab) => tab.key === currentTabParam)
  ? currentTabParam as JobResearchTabKey
  : 'portrait'
const initialJobIndustryTab = INDUSTRY_RESEARCH_TABS.some((tab) => tab.key === currentTabParam)
  ? currentTabParam as IndustryResearchTabKey
  : 'chain'
const activeResultsPortalTab = ref('首页')
const engineGraphViews = [
  'knowledge-domain-graph', 'ability-dimension-graph', 'quality-goal-graph', 'professional-problem-graph', 'course-group-graph',
] as const
const initialEngineGraph = engineGraphViews.find(view => view === currentViewParam)
const currentModule = ref(isCourseModelView ? '课程模型' : '岗位中心')
if (initialEngineGraph) currentModule.value = '专业引擎'
if (isAiTalentPlanView || isTalentComparisonView) currentModule.value = '人才方案管理'
const activeDecisionGroup = ref<DecisionGroupKey>('hub')
const activeDecisionPage = ref<DecisionPageKey>('overview')
const activeDecisionPlanModeTab = ref('培养方案诊断分析')
const activeDecisionPlanTab = ref('综合评分')
const activeDecisionCourseTab = ref('课程诊断分析')
const decisionPlanStatus = ref<DecisionFlowStatus>('pending')
const decisionCourseStatus = ref<DecisionFlowStatus>('pending')
const decisionImprovementState = ref<'default' | 'refreshing' | 'empty' | 'warning'>('default')
const cmsProfessionalName = computed(() => cmsProfessionalNameParam || '智能建造工程专业')
const cmsAiCoursePageMode = ref<'list' | 'industry'>(cmsEntryParam === 'industry' ? 'industry' : 'list')
const cmsAiCourseCreateDialogOpen = ref(false)
const cmsAiCourseModalBody = ref<HTMLElement | null>(null)
const cmsAiCourseForm = ref<CmsAiCourseForm>(createBlankCmsAiCourseForm())
const cmsAiCourseValidationErrors = ref<Record<string, string>>({})
const industryResearchStatus = ref<'idle' | 'initializing' | 'ready'>('idle')
const selectedIndustryResearchChainIds = ref<string[]>([])
const activeIndustryResearchChains = ref<IndustryResearchChainRecommendation[]>([])
const industryResearchDemoInitialized = ref(readIndustryResearchDemoInitialized())
const graduateAnalysisEnabled = ref(readGraduateAnalysisEnabled())
const readJobNameResearchState = () => {
  try {
    const saved = (globalThis.IndustryCmsBridge.read() || {})
    return { ...sanitizeIndustryResearchStoredState(INDUSTRY_MAJOR_CHAIN_DATA, saved), officialMajor: saved.officialMajor as IndustryResearchStoredState['officialMajor'], officialMajors: globalThis.IndustryMajorSelection.restore(INDUSTRY_MAJOR_CHAIN_DATA.majors, saved), jobGroupsEnabled: IndustryDomainAvailability.hasJobGroups(INDUSTRY_MAJOR_CHAIN_DATA, saved) }
  }
  catch { return { initialized: false, selectedChainIds: [], matchingMode: undefined, matchedJobs: [], officialMajor: undefined as IndustryResearchStoredState['officialMajor'], officialMajors: [] as IndustryMajorRecord[], jobGroupsEnabled: false } }
}
const jobNameResearchState = ref(readJobNameResearchState())
const isJobNameResearch = computed(() => jobNameResearchState.value.matchingMode === 'job-name' && jobNameResearchState.value.initialized)
const jobGroupsEnabled = computed(() => jobNameResearchState.value.jobGroupsEnabled)
const disabledMajorJobIds = ref<string[]>([])
const toggleMajorJobEffectiveness = (jobId: string) => {
  disabledMajorJobIds.value = disabledMajorJobIds.value.includes(jobId)
    ? disabledMajorJobIds.value.filter(id => id !== jobId)
    : [...disabledMajorJobIds.value, jobId]
  persistIndustryResearchSelection()
}
const jobNameMatchingEnabled = ref(false)
const jobMatchingLoading = ref(false)
let jobMatchingTimer: ReturnType<typeof setTimeout> | undefined
const cancelJobMatching = () => {
  clearTimeout(jobMatchingTimer)
  jobMatchingTimer = undefined
  jobMatchingLoading.value = false
}
const matchedMajorJobs = computed(() => jobNameMatchingEnabled.value && !jobMatchingLoading.value ? globalThis.IndustryMajorSelection.matchJobs(confirmedCmsIndustryMajors.value) : [])
const setJobNameMatching = (event: Event) => {
  cancelJobMatching()
  jobNameMatchingEnabled.value = (event.target as HTMLInputElement).checked && activeIndustryResearchChains.value.length === 0 && !!confirmedCmsIndustryMajor.value
  jobMatchingLoading.value = jobNameMatchingEnabled.value
  persistIndustryResearchSelection()
  if (jobNameMatchingEnabled.value) {
    jobMatchingTimer = setTimeout(() => {
      jobMatchingTimer = undefined
      jobMatchingLoading.value = false
      persistIndustryResearchSelection()
    }, 1000)
  }
}

const industryResearchCurrentPage = ref(1)
const industryResearchPageSize = 3
const industryResearchChainKeyword = ref('')
const cmsIndustryMajorPickerOpen = ref(false)
const cmsIndustryOfficialMajorLevel = ref<CmsIndustryOfficialMajorLevel>('undergraduate')
const cmsIndustryMajorKeyword = ref('')
const selectedCmsIndustryMajorKeys = ref<string[]>([])
const confirmedCmsIndustryMajors = ref<CmsIndustryOfficialMajor[]>([])
const confirmedCmsIndustryMajor = computed(() => confirmedCmsIndustryMajors.value[0] ?? null)
const selectedCmsIndustryMajors = computed(() => selectedCmsIndustryMajorKeys.value.flatMap(key => cmsIndustryOfficialMajors.find(major => major.key === key) ?? []))
const cmsMajorProfiles = computed(() => confirmedCmsIndustryMajors.value.map(major => ({
  major,
  profile: getIndustryMajorProfile(INDUSTRY_MAJOR_CHAIN_DATA, major.sourceLevel, major.code)
})))
const buildCmsMultiMajorChains = () => globalThis.IndustryMajorSelection.mergeChains(cmsMajorProfiles.value.map(({ major, profile }) => ({
  major, chains: profile ? buildIndustryResearchRecommendations(profile.relations, profile.chains) : []
})))
const removeCmsIndustryMajorDraft = (key: string) => {
  selectedCmsIndustryMajorKeys.value = selectedCmsIndustryMajorKeys.value.filter(item => item !== key)
}
const cmsIndustryMajorValidationError = ref('')
const cmsIndustryMajorCurrentPage = ref(1)
const industryMajorPageSize = 8
const buildCompactPageTokens = (currentPage: number, totalPages: number): Array<number | 'ellipsis'> => {
  const visiblePages = new Set<number>([1, totalPages])
  for (let page = currentPage - 2; page <= currentPage + 2; page += 1) {
    if (page >= 1 && page <= totalPages) visiblePages.add(page)
  }
  return [...visiblePages]
    .sort((left, right) => left - right)
    .reduce<Array<number | 'ellipsis'>>((tokens, page, index, pages) => {
      if (index > 0 && page - pages[index - 1] > 1) tokens.push('ellipsis')
      tokens.push(page)
      return tokens
    }, [])
}
const activeTalentSection = ref('培养目标')
const activeTalentSubsystem = ref(isTalentComparisonView ? 'compare' : isAiTalentPlanView ? 'ai' : '')
const activeTalentMatrixTab = ref<'goalRequirement' | 'courseRequirement'>('goalRequirement')
const savedGraduationRequirementState = ref<GraduationRequirementDraft>(
  createGraduationRequirementDraft(graduationOverview, graduationRequirements)
)
const graduationRequirementDraft = ref<GraduationRequirementDraft>(
  createGraduationRequirementDraft(graduationOverview, graduationRequirements)
)
const graduationRequirementEditing = ref(false)
const draggedGraduationRequirementIndex = ref<number | null>(null)
const graduationPasteStatus = ref('')
const graduationOptimizeDialogOpen = ref(false)
const graduationOptimizing = ref(false)
const graduationOptimizeSuccess = ref('')
const selectedGraduationOptimizeJobIds = ref<string[]>([
  GRADUATION_JOB_MATCHES[0].id,
  GRADUATION_JOB_MATCHES[1].id,
])
const activeGraduationOptimizeJobId = ref(GRADUATION_JOB_MATCHES[0].id)
const graduationOptimizeJobDetail = computed(() =>
  getGraduationJobDetail(activeGraduationOptimizeJobId.value)
)
let graduationOptimizeTimer: number | undefined
const activeStudentPlanTab = ref<StudentPlanTab>('培养目标')
const activeStudentPrompt = ref('查课程目标')
const studentAgentInput = ref('')
const engineActiveSection = ref<MajorEngineSectionKey>(initialEngineGraph ?? DEFAULT_MAJOR_ENGINE_SECTION)
const talentPlanCreated = ref(true)
const talentPlanModules = ref(createFilledTalentPlanModules())
const decisionReportContext = computed<DecisionReportContext>(() => ({
  name: cmsProfessionalName.value,
  version: '2026版本',
  goals: talentPlanCreated.value && talentPlanModules.value.goals ? talentGoals : [],
  requirements: talentPlanCreated.value && talentPlanModules.value.requirements ? savedGraduationRequirementState.value.requirements : [],
  courses: talentPlanCreated.value && talentPlanModules.value.courses ? talentCourses : [],
  goalMatrix: talentPlanCreated.value && talentPlanModules.value.goalRequirementMatrix ? matrixRows : [],
}))
const decisionReportPages = new Set<DecisionPageKey>(['overview', 'plan-analysis', 'course-diagnosis', 'ai-course', 'runtime-monitor'])
const useDecisionReports = computed(() => Boolean(customElements.get('decision-reports')) && decisionReportPages.has(activeDecisionPage.value))
const courseMatrixApi = (globalThis as unknown as {
  CourseSupportMatrix?: {
    mount: (host: HTMLElement, context?: Record<string, unknown>) => void
    setContext: (context?: Record<string, unknown>) => void
    refresh: () => void
    hasConfiguredWeights: () => boolean
  }
}).CourseSupportMatrix
const courseMatrixHost = ref<HTMLElement | null>(null)
const courseMatrixWeightsVersion = ref(0)
const decisionAttainmentPlans = computed<DecisionAttainmentPlan[]>(() => {
  void courseMatrixWeightsVersion.value
  return talentPlanCreated.value ? [{
    majorName: cmsProfessionalName.value,
    version: '2026版本',
    requirementCount: talentPlanModules.value.requirements ? savedGraduationRequirementState.value.requirements.length : 0,
    requirementCodes: talentPlanModules.value.requirements ? savedGraduationRequirementState.value.requirements.map(requirement => requirement.code) : [],
    requirements: talentPlanCreated.value && talentPlanModules.value.requirements ? savedGraduationRequirementState.value.requirements : [],
    courseCount: talentPlanModules.value.courses ? talentCourses.length : 0,
    courses: talentPlanModules.value.courses ? talentCourses : [],
    hasWeights: talentPlanModules.value.courseRequirementMatrix && (courseMatrixApi ? courseMatrixApi.hasConfiguredWeights() : true),
  }] : []
})
const activeTalentSectionMode = computed(() =>
  resolveTalentPlanSectionMode(
    talentPlanCreated.value,
    talentPlanModules.value,
    activeTalentSection.value as TalentPlanSection,
    activeTalentMatrixTab.value
  )
)
const cultivateCreateDialogOpen = ref(false)
const talentImportDialogOpen = ref(false)
const talentImportDialogState = ref<TalentImportDialogState>(createTalentImportDialogState())
const talentImportReturnFocusTarget = shallowRef<HTMLElement | null>(null)
const cultivateCreateTarget = ref<'培养目标' | '毕业要求'>('培养目标')
const courseModelOpen = ref(isCourseModelView)
const courseGraphEditing = ref(false)
const courseNodeMenu = ref({ open: false, left: 0, top: 0, label: '' })
const courseKnowledgeDrawerOpen = ref(false)
const courseDetailActiveTab = ref('知识点详情')
const selectedCourseNodeLabel = computed(() => courseNodeMenu.value.label || '离散型随机变量')
const courseDetailLastSavedAt = ref('2026-05-25 14:06')
const courseCivicElements = ref<CourseCivicElement[]>(defaultCourseCivicElements.map((element) => ({ ...element })))
const courseCivicDesignsByNode = ref<Record<string, CourseCivicDesignDraft>>({})
const courseCivicDraft = ref<CourseCivicDesignDraft>(createCourseCivicDesignDraft())
const courseCivicElementPickerOpen = ref(false)
const courseCivicNewElementName = ref('')
const courseCivicElementEditorOpen = ref(false)
const courseCivicEditingElementId = ref('')
const courseCivicEditingElementName = ref('')
const courseCivicEditingDefaultMethod = ref('')
const selectedCourseCivicElement = computed(() =>
  courseCivicElements.value.find((element) => element.id === courseCivicDraft.value.elementId) ?? null
)
const courseAbilityDialogOpen = ref(false)
const courseAbilityJobSearch = ref('')
const selectedCourseAbilityJobId = ref('')
const courseAbilityDraft = ref<CourseAbilityCategoryMap>(createEmptyCourseAbilityMap())
const courseAbilityDraftsByJob = ref<Record<string, CourseAbilityCategoryMap>>({})
const courseNodeAbilityRelations = ref<Record<string, CourseNodeAbilityRelation[]>>({})
type CourseNodeTaskRelation = {
  jobId: string
  jobName: string
  chain: string
  node: string
  tasks: string[]
}
const courseNodeTaskRelations = ref<Record<string, CourseNodeTaskRelation[]>>({})
const courseSmartAssociationDialogOpen = ref(false)
const courseSmartAssociationLoading = ref(false)
const courseSmartAssociationLoadingIndex = ref(0)
let courseSmartAssociationTimer: number | undefined
const currentJobSection = ref(currentViewParam === 'graduate-analysis' && graduateAnalysisEnabled.value ? '毕业分析' : '产业调研')
const graduatePages = [
  { key: 'employers', label: '单位分析' },
  { key: 'destinations', label: '升学去向' },
  { key: 'region', label: '区域分布' },
] as const
const initialGraduatePage = new URLSearchParams(window.location.search).get('graduatePage') || 'employers'
const currentGraduatePage = ref<string>(graduatePages.some(p => p.key === initialGraduatePage) ? initialGraduatePage : 'employers')
const isGraduateAnalysis = computed(() => graduateAnalysisEnabled.value && currentModule.value === '岗位中心' && currentJobSection.value === '毕业分析')
const graduateAnalysisPanel = ref<(HTMLElement & { showOverview: (tab?: string) => void; setTab: (tab: string) => void }) | null>(null)
const selectGraduatePage = (page: string) => {
  if (!graduateAnalysisEnabled.value) return
  const safePage = graduatePages.some(p => p.key === page) ? page : 'employers'
  currentModule.value = '岗位中心'
  currentJobSection.value = '毕业分析'
  currentGraduatePage.value = safePage
  graduateAnalysisPanel.value?.setTab(safePage)
}
watch(graduateAnalysisEnabled, (enabled) => {
  if (!enabled && currentJobSection.value === '毕业分析') {
    currentJobSection.value = '产业调研'
  }
}, { immediate: true })

const currentJobResearchTab = ref<JobResearchTabKey>(isJobResearchView ? initialJobResearchTab : 'portrait')
const currentJobIndustryTab = ref<IndustryResearchTabKey>(isJobIndustryView ? initialJobIndustryTab : 'chain')
const currentJobResearchMode = ref<'industry' | 'job'>(isJobResearchView ? 'job' : 'industry')
const currentProfessionalAnalysisTab = ref<ProfessionalAnalysisTabKey>('map')
const expandableJobMenuItems = ['产业调研'] as const
type ExpandableJobMenuItem = (typeof expandableJobMenuItems)[number]
const expandedJobMenus = ref<Record<ExpandableJobMenuItem, boolean>>({
  产业调研: true
})
const currentReportView = ref<'library' | 'create' | 'generating' | 'editor' | 'preview'>('library')
watch([currentModule, currentJobSection, currentGraduatePage], ([module, section, graduatePage], [previousModule, previousSection]) => {
  const enteringGraduate = module === '岗位中心' && section === '毕业分析'
  const leavingGraduate = previousModule === '岗位中心' && previousSection === '毕业分析'
  if (!enteringGraduate && !leavingGraduate) return
  const url = new URL(window.location.href)
  for (const key of ['employmentPage', 'employmentYear', 'employmentRegion', 'employmentCity', 'graduatePage', 'view']) url.searchParams.delete(key)
  if (enteringGraduate) {
    url.searchParams.set('view', 'graduate-analysis')
    url.searchParams.set('graduatePage', graduatePage)
    url.searchParams.delete('tab')
    url.searchParams.delete('professionalTab')
    url.searchParams.delete('reportView')
  } else if (module === '岗位中心') {
    url.searchParams.set('view', section === '报告生成' ? 'job-report' : currentJobResearchMode.value === 'job' ? 'job-research' : 'job-industry')
    if (section === '报告生成') url.searchParams.set('reportView', 'library')
    else url.searchParams.set('tab', currentJobResearchMode.value === 'job' ? currentJobResearchTab.value : currentJobIndustryTab.value)
  } else if (module === '人才方案管理') {
    url.searchParams.set('view', 'ai-talent-plan')
  } else if (module === '决策中心') url.searchParams.set('view', 'decision-center')
  window.history.replaceState(null, '', url)
  document.title = enteringGraduate ? '毕业分析 · 内蒙古大学计算机学院' : cmsProfessionalName.value
}, { immediate: true })

const selectedIndustryChain = ref('智能建造产业链')
const selectedIndustryMapProvince = ref<string | null>(null)
const selectedIndustryMapCity = ref<string | null>(null)
const selectedIndustryMapDistrict = ref<string | null>(null)
const aiIndustryChainData = shallowRef<AiIndustryChainData | null>(null)
const aiIndustryChainLoading = ref(false)
const aiIndustryChainError = ref('')
const aiIndustryNodeSearchText = ref('')
const aiIndustryExpandedStages = ref<AiIndustryStageKey[]>([])
const aiIndustryCompanySearchText = ref('')
const aiIndustryCompanyStageFilter = ref<'all' | AiIndustryStageKey | 'pending'>('all')
const aiIndustryCompanySourceFilter = ref('all')
const aiIndustryCompanyProvinceFilter = ref('all')
const aiIndustryCompanyNodeFilter = ref('all')
const aiIndustryCompanyPage = ref(1)
const aiIndustryCompanyPageSize = 12
const isAiIndustryChain = computed(() => selectedIndustryChain.value === '人工智能产业链')
const industryCompanySearchText = ref('')
const industryCompanyCategoryFilter = ref('')
const reportSearchText = ref('')
const reportRows = ref<ResearchReportItem[]>(REPORTS.map((report) => ({ ...report })))
const activeReportId = ref(REPORTS[0]?.id ?? 1)
const reportForm = ref<ReportForm>({
  ...REPORT_DEFAULT_FORM,
  jobIds: [...REPORT_DEFAULT_FORM.jobIds],
})
const currentEngineContentMode = computed(() =>
  getMajorEngineContentMode(engineActiveSection.value),
)
const ENGINE_GRAPH_SELECTOR =
  'major-panorama, knowledge-domain-graph, ability-dimension-graph, quality-goal-graph, professional-problem-graph, course-group-graph'
type PanoramaModuleKey = 'industry' | 'major' | 'course'
type PanoramaModuleState = Record<PanoramaModuleKey, boolean>
const PANORAMA_MODULE_CONTROLS: ReadonlyArray<{ key: PanoramaModuleKey; label: string }> = [
  { key: 'industry', label: '产业图谱' },
  { key: 'major', label: '专业图谱' },
  { key: 'course', label: '课程图谱' },
]
type EngineGraphElement = HTMLElement & {
  hasGraphData?: () => boolean
  initializeData?: () => void
  fillData?: () => void
  getModuleDataState?: () => PanoramaModuleState
  setModuleDataState?: (next: PanoramaModuleState, changedKey?: PanoramaModuleKey) => void
}
const engineBoardRef = ref<HTMLElement | null>(null)
const engineGraphHasData = ref(true)
const panoramaModuleState = ref<PanoramaModuleState>({ industry: true, major: true, course: true })
const isEngineGraphMode = computed(() =>
  ['graph', 'domain', 'ability', 'quality', 'problem', 'course-group'].includes(currentEngineContentMode.value),
)
const getActiveEngineGraphElement = (): EngineGraphElement | null =>
  engineBoardRef.value?.querySelector<EngineGraphElement>(ENGINE_GRAPH_SELECTOR) ?? null
const syncEngineGraphState = () => {
  const el = getActiveEngineGraphElement()
  if (el && typeof el.hasGraphData === 'function') {
    engineGraphHasData.value = Boolean(el.hasGraphData())
  }
  if (el && typeof el.getModuleDataState === 'function') {
    const ms = el.getModuleDataState()
    panoramaModuleState.value = {
      industry: Boolean(ms?.industry),
      major: Boolean(ms?.major),
      course: Boolean(ms?.course),
    }
  }
}
const onEngineGraphStateChange = (event: Event) => {
  const detail = (event as CustomEvent<{ hasData?: boolean; moduleState?: PanoramaModuleState }>).detail
  if (typeof detail?.hasData === 'boolean') {
    engineGraphHasData.value = detail.hasData
  }
  if (detail?.moduleState && typeof detail.moduleState === 'object') {
    panoramaModuleState.value = {
      industry: Boolean(detail.moduleState.industry),
      major: Boolean(detail.moduleState.major),
      course: Boolean(detail.moduleState.course),
    }
    return
  }
  if (typeof detail?.hasData !== 'boolean') syncEngineGraphState()
}
const togglePanoramaModuleData = (key: PanoramaModuleKey) => {
  const el = getActiveEngineGraphElement()
  if (!el || typeof el.setModuleDataState !== 'function') return
  const next: PanoramaModuleState = {
    ...panoramaModuleState.value,
    [key]: !panoramaModuleState.value[key],
  }
  el.setModuleDataState(next, key)
  syncEngineGraphState()
}
const handleEngineGraphDataAction = (action: 'initialize' | 'fill') => {
  const el = getActiveEngineGraphElement()
  if (!el) return
  if (action === 'initialize') {
    el.initializeData?.()
  } else {
    el.fillData?.()
  }
  syncEngineGraphState()
}
onMounted(() => {
  if (currentModule.value === '专业引擎') {
    void nextTick(syncEngineGraphState)
  }
})
const engineMajorOptions = computed(() =>
  cmsProfessionalNameParam
    ? {}
    : { schoolName: '内蒙古大学', majorName: '生物制造专业' },
)
const engineBrandProfessionalName = computed(() =>
  cmsProfessionalNameParam || '生物制造专业',
)
const domainContext = computed(() => {
  // Read the current talent-plan draft again whenever the module opens.
  const isDomainOpen = isResultsPortal
    ? activeResultsPortalTab.value === '知识领域图谱'
    : currentModule.value === '专业引擎' && currentEngineContentMode.value === 'domain'
  if (!isDomainOpen) return null
  return globalThis.KnowledgeDomainContext.build(new URL(window.location.href), {
    selection: 'knowledge-domain',
    catalogAvailable: talentPlanCreated.value && talentPlanModules.value.courses,
    ...engineMajorOptions.value,
  })
})
const abilityContext = computed(() => {
  const usesAbilityContext = isResultsPortal
    ? ['能力维度图谱', '专业问题图谱'].includes(activeResultsPortalTab.value)
    : currentModule.value === '专业引擎' && ['ability', 'problem'].includes(currentEngineContentMode.value)
  return usesAbilityContext
    ? globalThis.AbilityDimensionModel.context(new URL(window.location.href), {
        catalogAvailable: talentPlanCreated.value && talentPlanModules.value.courses,
        ...engineMajorOptions.value,
      })
    : null
})
const qualityContext = computed(() => {
  const isQualityOpen = isResultsPortal
    ? activeResultsPortalTab.value === '素质目标图谱'
    : currentModule.value === '专业引擎' && currentEngineContentMode.value === 'quality'
  if (!isQualityOpen) return null
  return globalThis.KnowledgeDomainContext.build(new URL(window.location.href), {
    selection: 'all',
    catalogAvailable: talentPlanCreated.value && talentPlanModules.value.courses,
    ...engineMajorOptions.value,
  })
})
const engineQualityRequirementItems = computed(() => {
  const activeMajor = (cmsProfessionalNameParam || '生物制造专业').trim().replace(/专业$/, '')
  if (activeMajor === '生物制造') {
    const bioBuilder = (globalThis as Record<string, unknown>).QualityGoalBioRequirements
    if (typeof bioBuilder === 'function') return bioBuilder()
    const flcItems = (globalThis as Record<string, any>).FutureLearningCenterData?.qualityRequirementItems
    if (Array.isArray(flcItems) && flcItems.length) return flcItems
  }
  return graduationRequirementSourceItems
})
watch([currentModule, engineActiveSection], ([module, section]) => {
  if (module === '专业引擎') {
    void nextTick(syncEngineGraphState)
  }
  const url = new URL(window.location.href)
  if (module === '专业引擎' && engineGraphViews.some(view => view === section)) {
    url.searchParams.set('view', section)
  } else if (engineGraphViews.some(view => view === url.searchParams.get('view'))) {
    url.searchParams.delete('view')
  } else return
  window.history.replaceState(null, '', url)
})
const majorEngineGraphFrameSrc = buildMajorEngineGraphFrameSrc(
  undefined,
  resolveCmsIndustryEducationModelEnabled(window.location.search),
)
const currentEngineResourceDisplayMode = computed(() =>
  getMajorEngineResourceDisplayMode(MAJOR_ENGINE_KNOWLEDGE_ROWS),
)
type ReportCreateStep = 1 | 2 | 3
type ReportTocEditorItem = {
  id: string
  title: string
  children: ReportTocEditorItem[]
}

const createReportTocId = () => `toc-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
const buildReportTocRows = (items: ReportTocItem[]): ReportTocEditorItem[] =>
  items.map((item) => ({
    id: createReportTocId(),
    title: item.title,
    children: buildReportTocRows(item.children ?? []),
  }))

const reportTocRows = ref<ReportTocEditorItem[]>(buildReportTocRows(REPORT_TOC))
const reportTocDirty = ref(false)
const reportTocError = ref('')
const reportCreateStep = ref<ReportCreateStep>(1)
const reportCreateMaxStep = ref<ReportCreateStep>(1)
const reportCreateValidation = ref<ReportValidationError | null>(null)
const reportReferenceFiles = ref<File[]>([])
const reportReferenceFileCount = ref(0)
const reportGenerationPending = ref(false)
const reportGenerationError = ref('')
const reportEditorContent = ref(REPORT_CONTENT)
const reportEditableRef = ref<HTMLElement | null>(null)
const reportLastSaveTime = ref('--')
const reportGenerationController = createReportGenerationController({
  setTimer: (callback, delay) => window.setTimeout(callback, delay),
  clearTimer: (timerId) => window.clearTimeout(timerId as number),
})
const invalidateReportGeneration = () => {
  reportGenerationController.invalidate()
  reportGenerationPending.value = false
}
onBeforeUnmount(invalidateReportGeneration)
const reportOptionGlobals = globalThis as ReportOptionGlobals
const reportRegionOptions = buildReportRegionOptions(
  reportOptionGlobals.staticRegionCityGeoData ?? {},
) as ReportRegionOption[]
const CUSTOM_REPORT_CHAIN_VALUE = '__custom__'
const reportIndustryChainSearch = ref('')
const reportIndustryChainError = ref('')
const reportCustomJobInput = ref('')
const reportCustomJobError = ref('')
const reportRegionSearch = ref('')
const reportRegionOpen = ref(false)
const reportSelectorRootRef = ref<HTMLElement | null>(null)
const reportIndustryChainOptions = computed(() =>
  searchReportIndustryChains(
    REPORT_INDUSTRY_CHAIN_OPTIONS,
    reportForm.value.major,
    '',
  )
)
const reportIndustryChainSelectValue = computed(() =>
  reportForm.value.industryChainSource === 'custom'
    ? CUSTOM_REPORT_CHAIN_VALUE
    : reportForm.value.industryChainId
)
const availableReportJobs = computed(() =>
  getReportJobsForChain(
    reportForm.value.industryChainId,
    REPORT_INDUSTRY_CHAIN_OPTIONS,
    RESEARCH_JOB_CANDIDATES,
  ) as ResearchJobCandidate[]
)
const filteredReportRegionOptions = computed(() =>
  searchReportRegions(
    reportRegionOptions,
    reportRegionSearch.value,
    reportForm.value.regionIds,
  ) as ReportRegionOption[]
)
const filteredReportCityOptions = computed(() =>
  filteredReportRegionOptions.value.filter((item) => item.type === 'city')
)
const filteredReportEconomicZoneOptions = computed(() =>
  filteredReportRegionOptions.value.filter(
    (item) => item.type === 'economic-zone',
  )
)
const selectedReportRegions = computed(() =>
  reportForm.value.regionNames.map((name, index) => {
    const id = reportForm.value.regionIds[index] ?? `legacy:${name}`
    return reportRegionOptions.find((item) => item.id === id)
      ?? { id, name, type: 'city' as const }
  })
)
const clearReportFieldError = (field: keyof ReportForm) => {
  if (reportCreateValidation.value?.field === field) {
    reportCreateValidation.value = null
  }
}
const resetReportScopeInputs = () => {
  reportIndustryChainSearch.value = ''
  reportIndustryChainError.value = ''
  reportCustomJobInput.value = ''
  reportCustomJobError.value = ''
}
const selectReportChain = (option: (typeof REPORT_INDUSTRY_CHAIN_OPTIONS)[number]) => {
  reportForm.value = selectReportIndustryChain(reportForm.value, option)
  resetReportScopeInputs()
  clearReportFieldError('industryChainName')
  clearReportFieldError('jobIds')
}
const clearReportChain = () => {
  reportForm.value = resetReportIndustryScope(reportForm.value)
  resetReportScopeInputs()
  clearReportFieldError('industryChainName')
  clearReportFieldError('jobIds')
}
const handleReportIndustryChainSelect = (value: string) => {
  if (!value) {
    clearReportChain()
    return
  }
  if (value === CUSTOM_REPORT_CHAIN_VALUE) {
    reportForm.value = {
      ...resetReportIndustryScope(reportForm.value),
      industryChainSource: 'custom',
    }
    reportIndustryChainSearch.value = ''
    return
  }
  const option = reportIndustryChainOptions.value.find((item) => item.id === value)
  if (option) selectReportChain(option)
}
const addCustomReportChain = () => {
  const result = createCustomReportIndustryChain(
    reportForm.value,
    reportIndustryChainSearch.value,
    REPORT_INDUSTRY_CHAIN_OPTIONS,
  )
  reportIndustryChainError.value = result.error
  if (result.error) return
  reportForm.value = result.form
  reportIndustryChainSearch.value = ''
  reportCustomJobInput.value = ''
  reportCustomJobError.value = ''
  clearReportFieldError('industryChainName')
  clearReportFieldError('jobIds')
}
const syncReportRegionDisplay = () => {
  reportForm.value.region = formatReportRegionNames(reportForm.value.regionNames)
}
const selectReportRegion = (option: ReportRegionOption) => {
  if (reportForm.value.regionIds.includes(option.id)) return
  reportForm.value.regionIds = [...reportForm.value.regionIds, option.id]
  reportForm.value.regionNames = [...reportForm.value.regionNames, option.name]
  syncReportRegionDisplay()
  reportRegionSearch.value = ''
  clearReportFieldError('regionIds')
}
const removeReportRegion = (regionId: string) => {
  const index = reportForm.value.regionIds.indexOf(regionId)
  if (index >= 0) {
    reportForm.value.regionIds = reportForm.value.regionIds.filter(
      (_, itemIndex) => itemIndex !== index,
    )
    reportForm.value.regionNames = reportForm.value.regionNames.filter(
      (_, itemIndex) => itemIndex !== index,
    )
  } else if (regionId.startsWith('legacy:')) {
    const legacyName = regionId.slice('legacy:'.length)
    reportForm.value.regionNames = reportForm.value.regionNames.filter(
      (name) => name !== legacyName,
    )
  }
  syncReportRegionDisplay()
  clearReportFieldError('regionIds')
}
const clearReportRegions = () => {
  reportForm.value.regionIds = []
  reportForm.value.regionNames = []
  reportForm.value.region = ''
  reportRegionSearch.value = ''
  clearReportFieldError('regionIds')
}
const closeReportSelectors = () => {
  reportRegionOpen.value = false
}
const handleReportSelectorOutsideClick = (event: MouseEvent) => {
  if (
    reportSelectorRootRef.value
    && event.target instanceof Node
    && !reportSelectorRootRef.value.contains(event.target)
  ) {
    closeReportSelectors()
  }
}
onMounted(() => document.addEventListener('click', handleReportSelectorOutsideClick))
onBeforeUnmount(() =>
  document.removeEventListener('click', handleReportSelectorOutsideClick),
)
const selectedReportJobNames = computed(() =>
  resolveLinkedReportJobNames(
    reportForm.value.jobIds,
    reportForm.value.customJobNames,
    RESEARCH_JOB_CANDIDATES,
  )
)
const reportFieldError = (field: keyof ReportForm) =>
  reportCreateValidation.value?.field === field
    ? reportCreateValidation.value.message
    : ''

const toggleReportJob = (jobId: string) => {
  if (!availableReportJobs.value.some((job) => job.id === jobId)) return
  const selected = reportForm.value.jobIds.includes(jobId)
  if (selected) {
    reportForm.value.jobIds = reportForm.value.jobIds.filter((id) => id !== jobId)
  } else {
    reportForm.value.jobIds = [...reportForm.value.jobIds, jobId]
  }
  if (reportCreateValidation.value?.field === 'jobIds') {
    reportCreateValidation.value = null
  }
}
const addCustomJob = () => {
  const result = addCustomReportJob(
    reportForm.value,
    reportCustomJobInput.value,
    availableReportJobs.value,
  )
  reportCustomJobError.value = result.error
  if (result.error) return
  reportForm.value = result.form
  reportCustomJobInput.value = ''
  clearReportFieldError('jobIds')
}
const removeCustomJob = (name: string) => {
  reportForm.value = removeCustomReportJob(reportForm.value, name)
  reportCustomJobError.value = ''
  clearReportFieldError('jobIds')
}
const hoverKey = ref('')
const industrySankeyHoverId = ref('')
const industryChainViewMode = ref<'treemap' | 'sankey'>('treemap')
const ensureAiIndustryChainData = async (force = false) => {
  if (aiIndustryChainLoading.value) return
  aiIndustryChainLoading.value = true
  aiIndustryChainError.value = ''
  try {
    aiIndustryChainData.value = await loadAiIndustryChainData(force)
  } catch (error) {
    aiIndustryChainError.value = error instanceof Error ? error.message : '人工智能产业链数据加载失败'
  } finally {
    aiIndustryChainLoading.value = false
  }
}
const aiIndustryStageLabels: Record<AiIndustryStageKey, string> = {
  upstream: '上游',
  midstream: '中游',
  downstream: '下游'
}
const aiIndustryStageLabel = (stage: AiIndustryStageKey) => aiIndustryStageLabels[stage]
const formatAiIndustryCount = (value: number) => value.toLocaleString('zh-CN')
const filteredAiIndustryNodes = computed(() => {
  const keyword = aiIndustryNodeSearchText.value.trim().toLowerCase()
  const nodes = aiIndustryChainData.value?.nodes ?? []
  if (!keyword) return nodes
  return nodes.filter((node) => [node.name, node.source, aiIndustryStageLabel(node.stage)]
    .join(' ')
    .toLowerCase()
    .includes(keyword))
})
const aiIndustryNodesForStage = (stage: AiIndustryStageKey) =>
  filteredAiIndustryNodes.value.filter((node) => node.stage === stage)
const aiIndustryTopNodesForStage = (stage: AiIndustryStageKey) =>
  (aiIndustryChainData.value?.nodes ?? []).filter((node) => node.stage === stage).slice(0, 8)
const aiIndustryStageExpanded = (stage: AiIndustryStageKey) =>
  aiIndustryExpandedStages.value.includes(stage)
const toggleAiIndustryStage = (stage: AiIndustryStageKey) => {
  aiIndustryExpandedStages.value = aiIndustryStageExpanded(stage)
    ? aiIndustryExpandedStages.value.filter((item) => item !== stage)
    : [...aiIndustryExpandedStages.value, stage]
}
const visibleAiIndustryNodesForStage = (stage: AiIndustryStageKey) => {
  const nodes = aiIndustryNodesForStage(stage)
  return aiIndustryNodeSearchText.value.trim() || aiIndustryStageExpanded(stage)
    ? nodes
    : nodes.slice(0, 8)
}
const aiIndustryTreemapNodeStyle = (node: AiIndustryChainNode) => {
  const stageTotal = Math.max(1, aiIndustryNodesForStage(node.stage)
    .reduce((sum, item) => sum + item.companyCount, 0))
  const share = node.companyCount / stageTotal
  return {
    '--node-size': `${Math.max(88, Math.min(122, Math.round(88 + share * 90)))}px`,
    '--node-share': `${Math.round(share * 100)}%`
  }
}
const aiIndustrySankeyLayout = {
  width: 1160,
  height: 540,
  cardWidth: 180,
  cardHeight: 54,
  columnX: { upstream: 36, midstream: 490, downstream: 944 } as Record<AiIndustryStageKey, number>
}
const aiIndustrySankeyNodePositions = computed(() => {
  const positions = new Map<string, { x: number; y: number }>()
  const nodes = aiIndustryChainData.value?.sankey.nodes ?? []
  ;(['upstream', 'midstream', 'downstream'] as AiIndustryStageKey[]).forEach((stage) => {
    const stageNodes = nodes.filter((node) => node.stage === stage)
    const usableHeight = aiIndustrySankeyLayout.height - 92 - aiIndustrySankeyLayout.cardHeight
    const gap = stageNodes.length > 1 ? usableHeight / (stageNodes.length - 1) : 0
    stageNodes.forEach((node, index) => {
      positions.set(node.id, {
        x: aiIndustrySankeyLayout.columnX[stage],
        y: 64 + index * gap
      })
    })
  })
  return positions
})
const aiIndustrySankeyPaths = computed(() => {
  const links = aiIndustryChainData.value?.sankey.links ?? []
  const maxValue = Math.max(1, ...links.map((link) => link.value))
  return links.flatMap((link, index) => {
    const source = aiIndustrySankeyNodePositions.value.get(link.source)
    const target = aiIndustrySankeyNodePositions.value.get(link.target)
    if (!source || !target) return []
    const startX = source.x + aiIndustrySankeyLayout.cardWidth
    const endX = target.x
    const startY = source.y + aiIndustrySankeyLayout.cardHeight / 2
    const endY = target.y + aiIndustrySankeyLayout.cardHeight / 2
    const bend = (endX - startX) * 0.44
    return [{
      ...link,
      gradientId: `ai-sankey-gradient-${index}`,
      d: `M ${startX} ${startY} C ${startX + bend} ${startY}, ${endX - bend} ${endY}, ${endX} ${endY}`,
      width: 3 + Math.sqrt(link.value / maxValue) * 18
    }]
  })
})
const aiIndustrySankeyNodeLabel = (name: string) => name.length > 12 ? `${name.slice(0, 11)}…` : name
const aiIndustryCompanySourceOptions = computed(() =>
  Array.from(new Set((aiIndustryChainData.value?.companies ?? []).flatMap((company) => company.sources)))
    .sort((left, right) => left.localeCompare(right, 'zh-CN'))
)
const aiIndustryCompanyProvinceOptions = computed(() =>
  (aiIndustryChainData.value?.provinces ?? []).map((province) => province.name)
)
const filteredAiIndustryCompanies = computed(() => {
  const keyword = aiIndustryCompanySearchText.value.trim().toLowerCase()
  return (aiIndustryChainData.value?.companies ?? []).filter((company) => {
    const matchesSearch = !keyword || [
      company.name,
      company.creditCode,
      company.province,
      company.city,
      company.district,
      ...company.nodeNames,
      ...company.classificationPaths
    ].join(' ').toLowerCase().includes(keyword)
    const matchesStage = aiIndustryCompanyStageFilter.value === 'all'
      || (aiIndustryCompanyStageFilter.value === 'pending'
        ? company.mappingStatus === 'pending'
        : company.stages.includes(aiIndustryCompanyStageFilter.value))
    const matchesSource = aiIndustryCompanySourceFilter.value === 'all'
      || company.sources.includes(aiIndustryCompanySourceFilter.value)
    const matchesProvince = aiIndustryCompanyProvinceFilter.value === 'all'
      || company.province === aiIndustryCompanyProvinceFilter.value
    const matchesNode = aiIndustryCompanyNodeFilter.value === 'all'
      || company.nodeIds.includes(aiIndustryCompanyNodeFilter.value)
    return matchesSearch && matchesStage && matchesSource && matchesProvince && matchesNode
  })
})
const aiIndustryCompanyPageCount = computed(() =>
  Math.max(1, Math.ceil(filteredAiIndustryCompanies.value.length / aiIndustryCompanyPageSize))
)
const paginatedAiIndustryCompanies = computed(() => {
  const start = (aiIndustryCompanyPage.value - 1) * aiIndustryCompanyPageSize
  return filteredAiIndustryCompanies.value.slice(start, start + aiIndustryCompanyPageSize)
})
const aiIndustryCompanyPagerItems = computed<Array<number | string>>(() => {
  const last = aiIndustryCompanyPageCount.value
  const current = aiIndustryCompanyPage.value
  const pages = new Set([1, last, current - 1, current, current + 1].filter((page) => page >= 1 && page <= last))
  const ordered = [...pages].sort((left, right) => left - right)
  const items: Array<number | string> = []
  ordered.forEach((page, index) => {
    if (index > 0 && page - ordered[index - 1] > 1) items.push(`ellipsis-${page}`)
    items.push(page)
  })
  return items
})
const setAiIndustryCompanyPage = (page: number) => {
  aiIndustryCompanyPage.value = Math.min(Math.max(page, 1), aiIndustryCompanyPageCount.value)
}
const openAiIndustryNodeCompanies = (node: AiIndustryChainNode) => {
  aiIndustryCompanyNodeFilter.value = node.id
  aiIndustryCompanySearchText.value = ''
  aiIndustryCompanyPage.value = 1
  currentJobIndustryTab.value = 'company'
}
const clearAiIndustryCompanyFilters = () => {
  aiIndustryCompanySearchText.value = ''
  aiIndustryCompanyStageFilter.value = 'all'
  aiIndustryCompanySourceFilter.value = 'all'
  aiIndustryCompanyProvinceFilter.value = 'all'
  aiIndustryCompanyNodeFilter.value = 'all'
  aiIndustryCompanyPage.value = 1
}
type IndustryStageKey = 'upstream' | 'midstream' | 'downstream'
type IndustryEntityDialogType = 'job' | 'chain' | 'industry'
type IndustryEntityEditForm = {
  entityType: IndustryEntityDialogType
  chainId: string
  industryId: string
  chainName: string
  chainDescription: string
  chainFocusTag: string
  industryName: string
  industryDescription: string
  industryChainId: string
  industryStage: IndustryStageKey
  industryKeyFields: string
  industryLeadSignals: string
}
type IndustryChainOverride = {
  name: string
  description: string
  focusTag: string
}
type IndustryNodeOverride = {
  name: string
  description: string
  chainId: string
  stage: IndustryStageKey
  keyFields: string
  leadSignals: string
}
const industryStageOptions: Array<{ value: IndustryStageKey; label: string }> = [
  { value: 'upstream', label: '上游' },
  { value: 'midstream', label: '中游' },
  { value: 'downstream', label: '下游' }
]
const defaultChainDescriptions: Record<string, string> = globalThis.IndustryChainDescriptions.byProfileId
const defaultIndustryDescriptions: Record<string, string> = {
  'node-bim-data': '围绕BIM标准、工程数据资源和数据治理方法，支撑跨专业协同和平台实施。',
  'node-smart-survey': '覆盖智能测绘、点云采集、空间数据建模和现场数据回传等工作场景。',
  'node-iot-sensing': '面向建筑物联网、传感终端、视频感知和现场设备接入等基础能力。',
  'node-prefab': '连接装配式构件深化设计、数字工厂生产、质量追溯和施工装配应用。',
  'node-bim-platform': '聚焦BIM协同设计、算量算价、平台建模和项目数据协同应用。',
  'node-smart-site': '围绕智慧工地平台、安全物联、项目管理看板和现场数据联动展开。',
  'node-robotics': '覆盖建筑机器人、智能装备、无人机和现场自动化施工应用。',
  'node-monitoring': '面向结构健康监测、工程检测、质量数据分析和风险预警场景。',
  'node-green-ops': '聚焦绿色建造、建筑能耗、碳管理和智慧运维服务。'
}
const defaultIndustryKeyFields: Record<string, string> = {
  'node-bim-data': 'BIM标准、工程数据治理、模型交付',
  'node-smart-survey': '点云采集、无人机测绘、实景建模',
  'node-iot-sensing': '物联终端、视频感知、边缘采集',
  'node-prefab': '构件深化、数字工厂、质量追溯',
  'node-bim-platform': 'BIM协同、算量平台、工程数据联动',
  'node-smart-site': '智慧工地、项目看板、安全物联',
  'node-robotics': '建筑机器人、智能装备、无人机应用',
  'node-monitoring': '结构监测、智能检测、风险预警',
  'node-green-ops': '绿色建造、能耗管理、智慧运维'
}
const defaultIndustryLeadSignals: Record<string, string> = {
  'node-bim-data': '广联达、中建科技、工程数据平台实施需求',
  'node-smart-survey': '南方测绘、测绘装备企业、现场采集岗位需求',
  'node-iot-sensing': '海康威视建筑物联、传感终端集成需求',
  'node-prefab': '中建科技、装配式构件工厂、质量检测岗位需求',
  'node-bim-platform': '广联达、盈建科、BIM协同平台岗位需求',
  'node-smart-site': '品茗科技、智慧工地平台、安全物联岗位需求',
  'node-robotics': '沈阳远大智能工业、建筑机器人应用需求',
  'node-monitoring': '盈建科、工程检测机构、结构监测岗位需求',
  'node-green-ops': '绿色施工企业、智慧运维服务商、能耗管理需求'
}
const industryStageByChainId: Record<string, IndustryStageKey> = {
  'chain-foundation': 'upstream',
  'chain-platform': 'midstream',
  'chain-application': 'downstream'
}
const customIndustryChains = ref<Array<{ id: string; name: string; description: string; focusTag: string }>>([])
const customIndustryNodes = ref<Array<{ id: string; name: string; chainId: string; description: string; stage: IndustryStageKey; keyFields: string; leadSignals: string }>>([])
const industryChainOverrides = ref<Record<string, IndustryChainOverride>>({})
const industryNodeOverrides = ref<Record<string, IndustryNodeOverride>>({})
const slugifyCustomIndustry = (value: string) =>
  value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9\u4e00-\u9fa5]+/g, '-')
    .replace(/^-+|-+$/g, '')
    || 'custom'
const createCustomIndustryId = (prefix: string, name: string) => `${prefix}-${slugifyCustomIndustry(name)}`
const customIndustrySankeyNodes = computed(() =>
  customIndustryNodes.value.map((node) => ({
    id: `custom-${slugifyCustomIndustry(`${node.chainId}-${node.name}`)}`,
    stage: node.stage,
    name: node.name,
    enterpriseCount: 0,
    techFields: [node.keyFields || '关键技术待补充', node.leadSignals || '需求线索待补充']
  }))
)
const industrySankeyNodesForView = computed(() => [...industrySankeyNodes, ...customIndustrySankeyNodes.value])
const industryTreemapStagesForView = computed(() =>
  industrySankeyStages.map((stage) => {
    const nodes = industrySankeyNodesForView.value.filter((node) => node.stage === stage.key)
    const totalEnterpriseCount = nodes.reduce((sum, node) => sum + Math.max(node.enterpriseCount, 1), 0)
    return {
      ...stage,
      totalEnterpriseCount,
      nodes: nodes.map((node) => {
        const weightedCount = Math.max(node.enterpriseCount, 1)
        const share = totalEnterpriseCount > 0 ? weightedCount / totalEnterpriseCount : 0
        return {
          ...node,
          share,
          span: Math.max(4, Math.min(10, Math.round(share * 18)))
        }
      })
    }
  })
)
const industryTreemapNodeStyle = (node: (typeof industryTreemapStagesForView.value)[number]['nodes'][number]) => ({
  '--node-size': `${Math.max(88, Math.min(116, Math.round(86 + node.share * 60)))}px`,
  '--node-share': `${Math.round(node.share * 100)}%`
})
const industrySankeyNodePositionsForView = computed(() => {
  const nodes = industrySankeyNodesForView.value
  return new Map(
    nodes.map((node) => {
      const columnNodes = nodes.filter((item) => item.stage === node.stage)
      const maxRows = Math.max(...industrySankeyStages.map((stage) => nodes.filter((item) => item.stage === stage.key).length))
      const rowIndex = columnNodes.findIndex((item) => item.id === node.id)
      return [
        node.id,
        {
          x: industrySankeyNodeLayout.columnX[node.stage],
          y: industrySankeyNodeLayout.startY + ((maxRows - columnNodes.length) * industrySankeyNodeLayout.rowGap) / 2 + rowIndex * industrySankeyNodeLayout.rowGap
        }
      ]
    })
  )
})
const industrySankeyPathsForView = computed(() => {
  const basePaths = industrySankeyPaths.map((path) => {
    const source = industrySankeyNodePositionsForView.value.get(path.source)
    const target = industrySankeyNodePositionsForView.value.get(path.target)
    if (!source || !target) return path
    const startX = source.x + industrySankeyNodeLayout.cardWidth
    const endX = target.x
    const startY = source.y + industrySankeyNodeLayout.cardHeight / 2
    const endY = target.y + industrySankeyNodeLayout.cardHeight / 2
    const bend = (endX - startX) * 0.42
    return {
      ...path,
      d: `M ${startX} ${startY} C ${startX + bend} ${startY}, ${endX - bend} ${endY}, ${endX} ${endY}`
    }
  })
  const customPaths = customIndustrySankeyNodes.value.flatMap((node, index) => {
    const sourceId = 'software'
    const targetId = 'construction'
    const links = [
      { source: sourceId, target: node.id, value: 8, fromColor: '#6b8dff', toColor: '#28c7bd' },
      { source: node.id, target: targetId, value: 8, fromColor: '#28c7bd', toColor: '#ff9c7b' }
    ]
    return links.map((link, linkIndex) => {
      const source = industrySankeyNodePositionsForView.value.get(link.source)
      const target = industrySankeyNodePositionsForView.value.get(link.target)
      const startX = (source?.x ?? 0) + industrySankeyNodeLayout.cardWidth
      const endX = target?.x ?? 0
      const startY = (source?.y ?? 0) + industrySankeyNodeLayout.cardHeight / 2
      const endY = (target?.y ?? 0) + industrySankeyNodeLayout.cardHeight / 2
      const bend = (endX - startX) * 0.42
      return {
        ...link,
        key: `${link.source}->${link.target}`,
        gradientId: `industry-sankey-custom-gradient-${index}-${linkIndex}`,
        strokeWidth: 5 + link.value * 0.75,
        d: `M ${startX} ${startY} C ${startX + bend} ${startY}, ${endX - bend} ${endY}, ${endX} ${endY}`
      }
    })
  })
  return [...basePaths, ...customPaths]
})
const industrySankeyColumnsForView = computed(() =>
  industrySankeyStages.map((stage) => ({
    ...stage,
    nodes: industrySankeyNodesForView.value.filter((node) => node.stage === stage.key)
  }))
)
const industrySankeyNodeById = computed(() => new Map(industrySankeyNodesForView.value.map((node) => [node.id, node])))
const formatIndustrySankeyNodeMeta = (node: (typeof industrySankeyNodesForView.value)[number]) => ({
  count: Number.isFinite(node.enterpriseCount) && node.enterpriseCount > 0
    ? `代表企业 ${node.enterpriseCount.toLocaleString('zh-CN')}家`
    : '企业样本待补充',
  fields: node.techFields.length ? node.techFields.join(' / ') : '技术领域待补充'
})
const industrySankeyActiveLinkKeys = computed(() => {
  const hoverId = industrySankeyHoverId.value
  const active = new Set<string>()
  if (!hoverId) return active
  const hoveredLink = industrySankeyPathsForView.value.find((path) => path.key === hoverId)
  if (hoveredLink) {
    active.add(hoveredLink.key)
    return active
  }

  const hoveredNode = industrySankeyNodeById.value.get(hoverId)
  if (!hoveredNode) return active

  if (hoveredNode.stage === 'upstream') {
    const midstreamTargets = new Set<string>()
    industrySankeyPathsForView.value.forEach((path) => {
      if (path.source === hoverId) {
        active.add(path.key)
        midstreamTargets.add(path.target)
      }
    })
    industrySankeyPathsForView.value.forEach((path) => {
      if (midstreamTargets.has(path.source)) active.add(path.key)
    })
    return active
  }

  if (hoveredNode.stage === 'midstream') {
    industrySankeyPathsForView.value.forEach((path) => {
      if (path.source === hoverId || path.target === hoverId) active.add(path.key)
    })
    return active
  }

  const midstreamSources = new Set<string>()
  industrySankeyPathsForView.value.forEach((path) => {
    if (path.target === hoverId) {
      active.add(path.key)
      midstreamSources.add(path.source)
    }
  })
  industrySankeyPathsForView.value.forEach((path) => {
    if (midstreamSources.has(path.target)) active.add(path.key)
  })
  return active
})
const industrySankeyActiveNodeIds = computed(() => {
  const active = new Set<string>()
  const hoverId = industrySankeyHoverId.value
  if (!hoverId) return active
  if (industrySankeyNodeById.value.has(hoverId)) active.add(hoverId)
  industrySankeyPathsForView.value.forEach((path) => {
    if (!industrySankeyActiveLinkKeys.value.has(path.key)) return
    active.add(path.source)
    active.add(path.target)
  })
  return active
})
const isIndustrySankeyLinkActive = (path: (typeof industrySankeyPathsForView.value)[number]) =>
  !industrySankeyHoverId.value || industrySankeyActiveLinkKeys.value.has(path.key)
const isIndustrySankeyLinkDimmed = (path: (typeof industrySankeyPathsForView.value)[number]) =>
  Boolean(industrySankeyHoverId.value) && !industrySankeyActiveLinkKeys.value.has(path.key)
const isIndustrySankeyNodeActive = (nodeId: string) =>
  !industrySankeyHoverId.value || industrySankeyActiveNodeIds.value.has(nodeId)
const isIndustrySankeyNodeDimmed = (nodeId: string) =>
  Boolean(industrySankeyHoverId.value) && !industrySankeyActiveNodeIds.value.has(nodeId)
const industrySankeyHoverDetail = computed(() => {
  const hoverId = industrySankeyHoverId.value
  if (!hoverId) return null
  const node = industrySankeyNodeById.value.get(hoverId)
  if (node) {
    const stage = industrySankeyStages.find((item) => item.key === node.stage)
    const meta = formatIndustrySankeyNodeMeta(node)
    return {
      label: stage?.label ?? '产业节点',
      title: node.name,
      metric: meta.count,
      desc: meta.fields
    }
  }
  const link = industrySankeyPathsForView.value.find((path) => path.key === hoverId)
  if (!link) return null
  const source = industrySankeyNodeById.value.get(link.source)
  const target = industrySankeyNodeById.value.get(link.target)
  return {
    label: '产业价值流向',
    title: `${source?.name ?? link.source} -> ${target?.name ?? link.target}`,
    metric: `关联强度指数 ${link.value}`,
    desc: '高亮展示该流向及其上下游关联节点'
  }
})
const selectedGraphJobId = ref('')
const activeResultsPortalJobCardIndex = ref(0)
const selectedJobId = ref('')
const addJobDialogOpen = ref(false)
const manualJobDialogOpen = ref(false)
const addJobSearch = ref('')
const selectedCandidateIds = ref<string[]>([])
const addedJobCards = ref<JobCard[]>([])
const templateJobsImported = ref(false)
const removedJobIds = ref<string[]>([])
const manualJobCourseIds = ref<Record<string, string[]>>({})
const courseDialogOpen = ref(false)
const courseSearch = ref('')
const taskDialogOpen = ref(false)
const taskDialogMode = ref<'create' | 'edit'>('create')
const editingTaskIndex = ref<number | null>(null)
type JobBasicEditForm = {
  name: string
  occupation: string
  occupationCode: string
  level: string
  chainIndustry: string
  industryNodeId: string
  relatedCompanies: string
  groupName: string
  salaryRange: string
  demandLevel: string
  demandVolume: string
  education: string
  experience: string
  careerPath: string
  workSummary: string
  requirements: string
}
type JobBasicOverride = Partial<JobBasicEditForm>
const basicInfoDialogOpen = ref(false)
const jobBasicOverrides = ref<Record<string, JobBasicOverride>>({})
const industryEntityForm = ref<IndustryEntityEditForm>({
  entityType: 'job',
  chainId: '',
  industryId: '',
  chainName: '',
  chainDescription: '',
  chainFocusTag: '',
  industryName: '',
  industryDescription: '',
  industryChainId: '',
  industryStage: 'midstream',
  industryKeyFields: '',
  industryLeadSignals: ''
})
const abilityImportDialogOpen = ref(false)
const abilityImportFileInput = ref<HTMLInputElement | null>(null)
const abilityImportMode = ref<'append' | 'replace'>('append')
const abilityImportFileName = ref('')
const abilityImportDraft = ref<JobAbility[]>([])
const abilityImportErrors = ref<string[]>([])
const abilityEditDialogOpen = ref(false)
const editingAbilityName = ref('')
const abilityDeleteConfirmOpen = ref(false)
const deletingAbilityName = ref('')
const abilityForm = ref<AbilityEditForm>({
  name: '',
  category: '知识',
  definition: ''
})
const basicInfoForm = ref<JobBasicEditForm>({
  name: '',
  occupation: '',
  occupationCode: '',
  level: '',
  chainIndustry: '',
  industryNodeId: '',
  relatedCompanies: '',
  groupName: '',
  salaryRange: '',
  demandLevel: '',
  demandVolume: '',
  education: '',
  experience: '',
  careerPath: '',
  workSummary: '',
  requirements: ''
})
const taskForm = ref({
  name: '',
  description: '',
  abilities: [] as string[]
})
const editableTasksByJobId = ref<Record<string, JobTask[]>>({})
const editableAbilitiesByJobId = ref<Record<string, JobAbility[]>>({})
const chainDescriptionForId = (chainId: string, fallbackName = '') =>
  industryChainOverrides.value[chainId]?.description
    ?? customIndustryChains.value.find((chain) => chain.id === chainId)?.description
    ?? defaultChainDescriptions[chainId]
    ?? `${fallbackName || '自建产业链'}的产业范围、价值链定位和岗位承接关系待补充。`
const chainFocusTagForId = (chainId: string) =>
  industryChainOverrides.value[chainId]?.focusTag
    ?? customIndustryChains.value.find((chain) => chain.id === chainId)?.focusTag
    ?? '岗位承接 / 课程映射'
const industryDescriptionForId = (industryId: string, fallbackName = '') =>
  industryNodeOverrides.value[industryId]?.description
    ?? customIndustryNodes.value.find((industry) => industry.id === industryId)?.description
    ?? defaultIndustryDescriptions[industryId]
    ?? `${fallbackName || '自建产业'}的典型场景、岗位需求和课程支撑关系待补充。`
const industryStageForNode = (industry: { id: string; chainId: string }) =>
  industryNodeOverrides.value[industry.id]?.stage
    ?? customIndustryNodes.value.find((node) => node.id === industry.id)?.stage
    ?? industryStageByChainId[industry.chainId]
    ?? 'midstream'
const industryKeyFieldsForId = (industryId: string) =>
  industryNodeOverrides.value[industryId]?.keyFields
    ?? customIndustryNodes.value.find((industry) => industry.id === industryId)?.keyFields
    ?? defaultIndustryKeyFields[industryId]
    ?? ''
const industryLeadSignalsForId = (industryId: string) =>
  industryNodeOverrides.value[industryId]?.leadSignals
    ?? customIndustryNodes.value.find((industry) => industry.id === industryId)?.leadSignals
    ?? defaultIndustryLeadSignals[industryId]
    ?? ''
const industryChainsForBuild = computed(() => {
  const custom = customIndustryChains.value.map((chain) => ({
    id: chain.id,
    name: chain.name,
    total: 0
  }))
  return [...INDUSTRY_CHAINS, ...custom].map((chain) => {
    const override = industryChainOverrides.value[chain.id]
    return {
      ...chain,
      name: override?.name ?? chain.name
    }
  })
})
const industryNodesForBuild = computed(() => {
  const custom = customIndustryNodes.value.map((node) => ({
    id: node.id,
    name: node.name,
    chainId: node.chainId
  }))
  return [...INDUSTRY_NODES, ...custom].map((industry) => {
    const override = industryNodeOverrides.value[industry.id]
    return {
      ...industry,
      name: override?.name ?? industry.name,
      chainId: override?.chainId ?? industry.chainId
    }
  })
})
const manualJobIndustryOptions = computed(() =>
  industryNodesForBuild.value.filter((industry) => industry.chainId === industryEntityForm.value.industryChainId)
)
const industryChainRelationsForBuild = computed(() => {
  const relationMap = new Map<string, { chainId: string; industryNodeId: string }>()
  for (const relation of INDUSTRY_CHAIN_RELATIONS) {
    relationMap.set(`${relation.chainId}:${relation.industryNodeId}`, relation)
  }
  for (const industry of industryNodesForBuild.value) {
    relationMap.set(`${industry.chainId}:${industry.id}`, {
      chainId: industry.chainId,
      industryNodeId: industry.id
    })
  }
  return Array.from(relationMap.values())
})
const jobIndustryRelationsForBuild = computed(() => {
  const overriddenJobIds = new Set(
    Object.entries(jobBasicOverrides.value)
      .filter(([, override]) => Boolean(override.industryNodeId))
      .map(([jobId]) => jobId)
  )
  const relations = JOB_INDUSTRY_RELATIONS.filter((relation) => !overriddenJobIds.has(relation.jobId))
  for (const [jobId, override] of Object.entries(jobBasicOverrides.value)) {
    if (override.industryNodeId) {
      relations.push({ jobId, industryNodeId: override.industryNodeId })
    }
  }
  return relations
})
const panoramaContext = computed(() => ({
  catalogAvailable: talentPlanCreated.value && talentPlanModules.value.courses,
  industryEnabled: resolveCmsIndustryEducationModelEnabled(window.location.search),
  chains: industryChainsForBuild.value,
  segments: industryNodesForBuild.value,
  jobs: templateJobsImported.value || addedJobCards.value.length ? jobCardsForBuild.value : JOB_CARDS,
  industryLinks: industryChainRelationsForBuild.value,
  jobLinks: jobIndustryRelationsForBuild.value,
  ...engineMajorOptions.value,
}))
const activeDetailTab = ref('basic')
const selectedPortraitJobId = ref('')
const portraitCompetencyDialogJobId = ref('')
const portraitRawJobsDialogOpen = ref(false)
const portraitRawJobsMode = ref<'compare' | 'raw'>('compare')
const portraitRawJobsSource = ref('全部')
const portraitCompetencyContainer = ref<HTMLElement | null>(null)
let portraitCompetencyFocusOrigin: HTMLElement | null = null
const selectedCertificateId = ref('')
const selectedCompanyId = ref('')
const selectedNationalIndustryMetricLabel = ref('')
const aiCompanyMetricDialogOpen = ref(false)
const nationalIndustryMetricTrigger = ref<HTMLElement | null>(null)
const courseMemberDialogOpen = ref(false)
const courseMemberDialogTab = ref<'members' | 'roles'>('members')
const selectedCourseRoleName = ref(courseSystemRoles[0])
const researchSearchForm = ref({
  keyword: '',
  school: '',
  major: '',
  year: ''
})
const researchHasSearched = ref(false)
const researchResultPage = ref(1)
const researchResultPageSize = 5
const selectedResearchPlanId = ref('')
const compareSourceFileName = ref('2026级智能建造工程专业人才培养方案.pdf')
const compareTargetMode = ref('system')
const selectedCompareSystemPlanId = ref('plan-sjzu-smart-construction-2025')
const compareTargetFileName = ref('2025年沈建大智能建造工程人培.pdf')
const compareReferenceFiles = ref<string[]>([])
const compareStarted = ref(false)
const compareLoading = ref(false)
const compareExportStatus = ref('')
const activeCompareModuleName = ref(compareModules[0].name)
const compareEditorContents = ref<Record<string, string>>({ ...defaultCompareEditorContents })
let compareLoadingTimer: number | undefined
let decisionPlanTimer: number | undefined
let decisionCourseTimer: number | undefined
let industryResearchTimer: number | undefined
const abilityMapGraphRef = ref<HTMLElement | null>(null)
const abilityMapBox = ref({ width: 1, height: 1 })
const abilityLinePaths = ref<Array<{ key: string; d: string }>>([])
const graphCanvasRef = ref<HTMLElement | null>(null)
const resultsPortalGraphRef = ref<HTMLElement | null>(null)
const openDesignGraphShellRef = ref<HTMLElement | null>(null)
const resultsGraphCanvasRef = ref<HTMLElement | null>(null)
const graphLineBox = ref({ width: 1, height: 1 })
const resultsPortalGraphLineBox = ref({ width: 1, height: 1 })
const graphMeasuredLinks = ref<GraphMeasuredLink[]>([])
const resultsPortalGraphMeasuredLinks = ref<GraphMeasuredLink[]>([])
const graphAbilityMapRef = ref<HTMLElement | null>(null)
const resultsGraphAbilityMapRef = ref<HTMLElement | null>(null)
const graphAbilityMapBox = ref({ width: 1, height: 1 })
const resultsGraphAbilityMapBox = ref({ width: 1, height: 1 })
const graphAbilityLinePaths = ref<Array<{ key: string; d: string; active?: boolean }>>([])
const resultsGraphAbilityLinePaths = ref<Array<{ key: string; d: string; active?: boolean }>>([])
const activePortraitCompetencyTaskIndex = ref(-1)
const portraitCompetencyTheme = ref<'light' | 'dark'>('light')
const portraitCompetencyCompactMode = ref(true)
const portraitCompetencyExporting = ref(false)
const portraitCompetencyExportStatus = ref('')
const activePortraitCompetencyAbilityName = ref('')

type GraphMeasuredLink = GraphLayoutLink & { d: string }
type PortraitCompetencyTask = {
  name: string
  description: string
  abilities: string[]
}
type PortraitCompetencyNode = {
  name: string
  category: '知识' | '技能' | '素养' | '待分类'
  tone: 'knowledge' | 'skill' | 'quality'
  marker: string
}
type PortraitCompetencyGraph = {
  layoutScale: number
  width: number
  expandedWidth: number
  compactMode: boolean
  height: number
  job: { name: string; x: number; y: number }
  tasks: Array<PortraitCompetencyTask & { index: number; x: number; y: number; active: boolean; dimmed: boolean; selected: boolean }>
  abilities: Array<PortraitCompetencyNode & { abilityType: string; index: number; x: number; y: number; taskIndexes: number[]; active: boolean; dimmed: boolean; selected: boolean }>
  links: Array<{ key: string; kind: string; abilityType?: string; d: string; active: boolean; dimmed: boolean }>
}
type PortraitCompetencyMapStateApi = {
  renderGraph: (graph: PortraitCompetencyGraph) => string
  renderSearch: () => string
  bindSearch: (container: HTMLElement, options: { getAbilities: () => PortraitCompetencyNode[]; onSelect: (name: string) => void; onClear: () => void }) => () => void
  scrollToAbility: (container: Element, name: string) => boolean
  formatAbilityTooltip: (node: { name: string; category: string; taskIndexes: number[] }) => string

  extendBimAbilities: (input: { jobName: string; tasks: PortraitCompetencyTask[]; nodes: PortraitCompetencyNode[] }) => { jobName: string; tasks: PortraitCompetencyTask[]; nodes: PortraitCompetencyNode[] }

  changeZoom: (currentZoom: number, delta: number) => number
  nextTheme: (theme: 'light' | 'dark') => 'light' | 'dark'
  buildTaskAbilityLanes: (
    items: PortraitCompetencyNode[],
    activeNames: Set<string>,
    categories: readonly PortraitCompetencyNode['category'][]
  ) => Array<{ category: PortraitCompetencyNode['category']; items: PortraitCompetencyNode[] }>
  getTaskSlideDirection: (currentIndex: number, nextIndex: number) => 'forward' | 'backward'
  buildGraph: (input: { jobName: string; tasks: PortraitCompetencyTask[]; nodes: PortraitCompetencyNode[]; activeTaskIndex?: number; activeAbilityName?: string; viewportHeight?: number; viewportWidth?: number; compactMode?: boolean }) => PortraitCompetencyGraph

}
const portraitCompetencyState = (
  globalThis as typeof globalThis & { PortraitCompetencyMapState: PortraitCompetencyMapStateApi }
).PortraitCompetencyMapState
const abilityCategories = ['知识', '技能', '素养'] as const
const defaultPortraitJobDetail = PORTRAIT_JOB_DETAILS[0]!
const portraitCompetencyCategoryMeta: Record<(typeof abilityCategories)[number], { tone: PortraitCompetencyNode['tone']; marker: string }> = {
  知识: { tone: 'knowledge', marker: '知' },
  技能: { tone: 'skill', marker: '技' },
  素养: { tone: 'quality', marker: '素' }
}
const getPortraitCompetencyAbilityGroups = (job: typeof defaultPortraitJobDetail) =>
  PORTRAIT_COMPETENCY_MAP_CONFIGS[job.id]?.abilityGroups ?? job.abilityGroups

const buildPortraitTaskDescription = (taskName: string, jobName: string, nodeName: string) => {
  if (taskName.includes('方案') || taskName.includes('设计')) {
    return `围绕${nodeName}场景梳理目标需求、关键环节与交付边界，形成适用于“${jobName}”岗位的任务方案与执行路径。`
  }
  if (taskName.includes('部署') || taskName.includes('接入') || taskName.includes('联调')) {
    return `完成“${taskName}”相关环境配置、模块接入与联调验证，确保岗位工作流能够稳定运行并满足业务要求。`
  }
  if (taskName.includes('优化') || taskName.includes('调优') || taskName.includes('分析') || taskName.includes('复盘')) {
    return `围绕“${taskName}”识别影响效果的关键因素，通过数据分析、参数迭代和结果复核持续提升任务质量。`
  }
  if (taskName.includes('文档') || taskName.includes('验收') || taskName.includes('交付')) {
    return `输出“${taskName}”所需的过程记录、验收说明和交付文档，支撑项目复盘、质量追踪与团队协同。`
  }
  return `围绕“${taskName}”完成任务拆解、过程执行、质量校验与结果闭环，体现“${jobName}”岗位在${nodeName}方向的核心能力要求。`
}

const portraitTaskAbilityKeywordRules = [
  {
    task: ['需求', '策划', '准备', '分析'],
    ability: ['认知', '识图', '规范', '标准', '合同', '需求', '策划', '图纸', '资料', '项目管理', '工程计量']
  },
  {
    task: ['方案', '设计', '编制', '深化', '配置'],
    ability: ['BIM', '设计', '建模', '方案', '构件', '参数化', '平台', '权限', '工艺', '路径', '模型']
  },
  {
    task: ['现场', '实施', '联调', '部署', '接入', '调试'],
    ability: ['现场', '设备', '联调', '接入', '传感器', '测量', '机器人', '无人机', '智能装备', '物联', '巡检']
  },
  {
    task: ['数据', '复核', '质量', '验收', '检测', '监测', '评价'],
    ability: ['数据', '质量', '检测', '监测', '风险', '预警', '复核', '判读', '清洗', '治理', '验收']
  },
  {
    task: ['交付', '文档', '复盘', '优化', '培训'],
    ability: ['交付', '文档', '培训', '复盘', '改进', '协同', '沟通', '成本', '留痕', '学习', '服务']
  }
]

const scorePortraitAbilityForTask = (taskName: string, abilityName: string, fallbackIndex: number) => {
  const ruleScore = portraitTaskAbilityKeywordRules.reduce((score, rule) => {
    const taskMatches = rule.task.some((keyword) => taskName.includes(keyword))
    if (!taskMatches) return score
    return score + rule.ability.filter((keyword) => abilityName.includes(keyword)).length * 4
  }, 0)

  return ruleScore + (fallbackIndex % 3)
}

const distributePortraitAbilitiesAcrossTasks = (job: typeof defaultPortraitJobDetail) => {
  const taskNames = job.tasks.length ? job.tasks : ['岗位综合任务']
  const allAbilityNames = getPortraitCompetencyAbilityGroups(job).flatMap((group) => group.items)
  const validAbilityNames = new Set(allAbilityNames)
  const storedTasks = JOB_CARDS.some(item => item.id === job.id) ? getJobDetail(job.id).tasks : []
  const taskAbilityMap = Object.fromEntries(taskNames.map(taskName => [
    taskName,
    [...new Set(storedTasks.find(task => task.name === taskName)?.abilities.filter(name => validAbilityNames.has(name)) ?? [])]
  ]))
  const coveredAbilityNames = new Set<string>(Object.values(taskAbilityMap).flat())

  allAbilityNames.forEach((abilityName, index) => {
    if (coveredAbilityNames.has(abilityName)) return
    const taskName = taskNames.reduce((bestTask, currentTask, taskIndex) => {
      const bestScore = scorePortraitAbilityForTask(bestTask, abilityName, index)
      const currentScore = scorePortraitAbilityForTask(currentTask, abilityName, index + taskIndex)
      return currentScore > bestScore ? currentTask : bestTask
    }, taskNames[index % taskNames.length])

    taskAbilityMap[taskName].push(abilityName)
    coveredAbilityNames.add(abilityName)
  })

  allAbilityNames.forEach((abilityName, index) => {
    if (coveredAbilityNames.has(abilityName)) return
    const taskName = taskNames[index % taskNames.length]
    taskAbilityMap[taskName].push(abilityName)
    coveredAbilityNames.add(abilityName)
  })

  return taskAbilityMap
}

const buildPortraitCompetencyTasks = (job: typeof defaultPortraitJobDetail): PortraitCompetencyTask[] => {
  const competencyConfig = PORTRAIT_COMPETENCY_MAP_CONFIGS[job.id]
  if (competencyConfig) {
    return job.tasks.map((taskName) => ({
      name: taskName,
      description: buildPortraitTaskDescription(taskName, job.name, job.node),
      abilities: competencyConfig.taskAbilities[taskName] ?? []
    }))
  }

  const taskAbilityMap = distributePortraitAbilitiesAcrossTasks(job)

  return job.tasks.map((taskName) => {
    return {
      name: taskName,
      description: buildPortraitTaskDescription(taskName, job.name, job.node),
      abilities: Array.from(new Set(taskAbilityMap[taskName] ?? []))
    }
  })
}

const interleavePortraitCompetencyNodes = (job: typeof defaultPortraitJobDetail): PortraitCompetencyNode[] => {
  const groups = abilityCategories.map((category) => ({
    category,
    items: getPortraitCompetencyAbilityGroups(job).find((group) => group.label === category)?.items ?? []
  }))
  const maxLength = Math.max(...groups.map((group) => group.items.length), 0)
  const nodes: PortraitCompetencyNode[] = []

  for (let index = 0; index < maxLength; index += 1) {
    for (const group of groups) {
      const name = group.items[index]
      if (!name) continue
      nodes.push({
        name,
        category: group.category,
        tone: portraitCompetencyCategoryMeta[group.category].tone,
        marker: portraitCompetencyCategoryMeta[group.category].marker
      })
    }
  }

  return nodes
}
const graphColumns = {
  chain: { left: 2, width: 20, xIn: 2, xOut: 22 },
  industry: { left: 26, width: 21, xIn: 26, xOut: 47 },
  job: { left: 51, width: 29, xIn: 51, xOut: 80 },
  course: { left: 84, width: 14, xIn: 84, xOut: 98 }
}

const jobCardsForBuild = computed<JobCard[]>(() => {
  const removedSet = new Set(removedJobIds.value)
  const jobs = templateJobsImported.value
    ? JOB_CARDS.filter((job) => !removedSet.has(job.id))
    : []
  for (const job of addedJobCards.value) {
    if (!jobs.some((item) => item.id === job.id)) {
      jobs.push(job)
    }
  }
  return jobs.map((job) => {
    const override = jobBasicOverrides.value[job.id]
    const nextAbilityCount = abilityCountForJob(job)
    if (!override) {
      return {
        ...job,
        abilityCount: nextAbilityCount
      }
    }
    return {
      ...job,
      name: override.name ?? job.name,
      occupation: override.occupation ?? job.occupation,
      occupationCode: override.occupationCode ?? job.occupationCode,
      groupName: override.groupName ?? job.groupName,
      industryNodeId: override.industryNodeId ?? job.industryNodeId,
      abilityCount: nextAbilityCount
    }
  })
})
const jobGroupOptions = computed(() => {
  const groups = [...JOB_CARDS, ...addedJobCards.value].map((job) => job.groupName).filter(Boolean)
  return Array.from(new Set(groups))
})
const decisionCenterStateKey = 'decision-center-state'
const decisionGroupKeys = new Set<DecisionGroupKey>(decisionCenterMenuGroups.map((group) => group.key))
const decisionPageKeys = new Set<DecisionPageKey>(
  decisionCenterMenuGroups.flatMap((group) => group.items.map((item) => item.key))
)
const decisionPlanModeTabs = new Set(planAnalysisStates.pending.modeTabs)
const decisionPlanTabs = new Set(planAnalysisStates.result.topTabs)
const decisionCourseTabs = new Set([
  ...courseDiagnosisStates.pending.modeTabs,
  ...courseDiagnosisStates.result.topTabs
])
const decisionFlowStatuses = new Set<DecisionFlowStatus>(['pending', 'loading', 'result', 'warning'])
const decisionImprovementStates = new Set(['default', 'refreshing', 'empty', 'warning'] as const)
const filteredIndustryResearchChains = computed(() => {
  const keyword = industryResearchChainKeyword.value.trim().toLowerCase()
  if (!keyword) return activeIndustryResearchChains.value
  return activeIndustryResearchChains.value.filter((chain) =>
    [chain.name, chain.stage, chain.node, chain.confidence, chain.score, chain.evidence, chain.description]
      .join(' ')
      .toLowerCase()
      .includes(keyword)
  )
})
const associatedIndustryResearchChains = computed(() =>
  activeIndustryResearchChains.value.filter((chain) =>
    selectedIndustryResearchChainIds.value.includes(chain.id)
  )
)
const industryResearchTotalPages = computed(() =>
  Math.max(1, Math.ceil(filteredIndustryResearchChains.value.length / industryResearchPageSize))
)
const industryResearchPageNumbers = computed(() =>
  Array.from({ length: industryResearchTotalPages.value }, (_, index) => index + 1)
)
const paginatedIndustryResearchChains = computed(() => {
  const start = (industryResearchCurrentPage.value - 1) * industryResearchPageSize
  return filteredIndustryResearchChains.value.slice(start, start + industryResearchPageSize)
})
const filteredCmsIndustryOfficialMajors = computed(() => {
  return filterIndustryMajors(
    INDUSTRY_MAJOR_CHAIN_DATA,
    cmsIndustryOfficialMajorLevel.value,
    cmsIndustryMajorKeyword.value,
  ).map(toCmsIndustryOfficialMajor)
})
const cmsIndustryMajorTotalPages = computed(() =>
  Math.max(1, Math.ceil(filteredCmsIndustryOfficialMajors.value.length / industryMajorPageSize))
)
const cmsIndustryMajorPageTokens = computed(() =>
  buildCompactPageTokens(cmsIndustryMajorCurrentPage.value, cmsIndustryMajorTotalPages.value)
)
const paginatedCmsIndustryOfficialMajors = computed(() => {
  const start = (cmsIndustryMajorCurrentPage.value - 1) * industryMajorPageSize
  return filteredCmsIndustryOfficialMajors.value.slice(start, start + industryMajorPageSize)
})
const cmsAiCourseSchoolSelected = computed(() => cmsAiCourseForm.value.schoolId !== '')
const activeDecisionPlaceholderPage = computed(() => {
  if (activeDecisionPage.value === 'improvement') return null
  if (!(activeDecisionPage.value in governancePlaceholderPages)) return null
  return governancePlaceholderPages[activeDecisionPage.value as keyof typeof governancePlaceholderPages]
})
const decisionImprovementDefaultState = computed(() => decisionImprovementPage.states.default)
const activeDecisionImprovementState = computed(() => decisionImprovementPage.states[decisionImprovementState.value])
const activeDecisionPlanPendingMode = computed(() => {
  return planAnalysisStates.pending.modePanels[activeDecisionPlanModeTab.value] ?? planAnalysisStates.pending.modePanels[planAnalysisStates.pending.modeTabs[0]]
})
const activeDecisionPlanResultPanel = computed(() => {
  return planAnalysisStates.result.panels[activeDecisionPlanTab.value] ?? planAnalysisStates.result.panels[planAnalysisStates.result.topTabs[0]]
})
const activeDecisionCoursePendingPanel = computed(() => {
  return courseDiagnosisStates.pending.panels[activeDecisionCourseTab.value] ?? courseDiagnosisStates.pending.panels[courseDiagnosisStates.pending.modeTabs[0]]
})
const activeDecisionCourseResultPanel = computed(() => {
  return courseDiagnosisStates.result.panels[activeDecisionCourseTab.value] ?? courseDiagnosisStates.result.panels[courseDiagnosisStates.result.topTabs[0]]
})
const clearDecisionPlanTimer = () => {
  if (decisionPlanTimer !== undefined) {
    window.clearTimeout(decisionPlanTimer)
    decisionPlanTimer = undefined
  }
}
const clearDecisionCourseTimer = () => {
  if (decisionCourseTimer !== undefined) {
    window.clearTimeout(decisionCourseTimer)
    decisionCourseTimer = undefined
  }
}
const clearIndustryResearchTimer = () => {
  if (industryResearchTimer !== undefined) {
    window.clearTimeout(industryResearchTimer)
    industryResearchTimer = undefined
  }
}
const persistDecisionState = () => {
  if (typeof window === 'undefined') return
  window.localStorage.setItem(
    decisionCenterStateKey,
    JSON.stringify({
      active: currentModule.value === '决策中心',
      group: activeDecisionGroup.value,
      page: activeDecisionPage.value,
      planModeTab: activeDecisionPlanModeTab.value,
      planTab: activeDecisionPlanTab.value,
      courseTab: activeDecisionCourseTab.value,
      improvementState: decisionImprovementState.value,
      planStatus: decisionPlanStatus.value,
      courseStatus: decisionCourseStatus.value
    })
  )
}
const restoreDecisionState = () => {
  if (typeof window === 'undefined') return
  const raw = window.localStorage.getItem(decisionCenterStateKey)
  if (!raw) return false
  try {
    const saved = JSON.parse(raw) as {
      active?: boolean
      group?: DecisionGroupKey
      page?: DecisionPageKey
      planModeTab?: string
      planTab?: string
      courseTab?: string
      improvementState?: 'default' | 'refreshing' | 'empty' | 'warning'
      planStatus?: DecisionFlowStatus
      courseStatus?: DecisionFlowStatus
    }
    activeDecisionGroup.value = saved.group && decisionGroupKeys.has(saved.group) ? saved.group : 'hub'
    activeDecisionPage.value = saved.page && decisionPageKeys.has(saved.page) ? saved.page : 'overview'
    activeDecisionPlanModeTab.value = saved.planModeTab && decisionPlanModeTabs.has(saved.planModeTab)
      ? saved.planModeTab
      : '培养方案诊断分析'
    activeDecisionPlanTab.value = saved.planTab && decisionPlanTabs.has(saved.planTab) ? saved.planTab : '综合评分'
    activeDecisionCourseTab.value = saved.courseTab && decisionCourseTabs.has(saved.courseTab)
      ? saved.courseTab
      : '课程诊断分析'
    decisionImprovementState.value = saved.improvementState && decisionImprovementStates.has(saved.improvementState)
      ? saved.improvementState
      : 'default'
    const restoredPlanStatus = saved.planStatus && decisionFlowStatuses.has(saved.planStatus)
      ? saved.planStatus
      : 'pending'
    const restoredCourseStatus = saved.courseStatus && decisionFlowStatuses.has(saved.courseStatus)
      ? saved.courseStatus
      : 'pending'
    decisionPlanStatus.value = restoredPlanStatus === 'loading' ? 'pending' : restoredPlanStatus
    decisionCourseStatus.value = restoredCourseStatus === 'loading' ? 'pending' : restoredCourseStatus
    return saved.active === true
  } catch {
    window.localStorage.removeItem(decisionCenterStateKey)
    return false
  }
}
const hasBuildData = computed(() => jobCardsForBuild.value.length > 0)
const existingJobIds = computed(() => new Set(jobCardsForBuild.value.map((job) => job.id)))
const abilitiesForId = (jobId: string) => editableAbilitiesByJobId.value[jobId] ?? getJobDetail(jobId).abilities
const editableJobAbilitiesForId = (jobId: string) => abilitiesForId(jobId).map(cloneJobAbility)
const abilityCountForJob = (job: JobCard) => abilitiesForId(job.id).length
const totalTasks = computed(() =>
  jobCardsForBuild.value.reduce(
    (sum, job) => sum + (editableTasksByJobId.value[job.id]?.length ?? job.taskCount),
    0
  )
)
const totalAbilities = computed(() => jobCardsForBuild.value.reduce((sum, job) => sum + abilityCountForJob(job), 0))
const selectedJob = computed(() => jobCardsForBuild.value.find((job) => job.id === selectedJobId.value))
const jobBasicForId = (jobId: string) => {
  const job = jobCardsForBuild.value.find((item) => item.id === jobId)
  if (!job) return null
  const override = jobBasicOverrides.value[jobId] ?? {}
  return {
    ...job,
    name: override.name ?? job.name,
    occupation: override.occupation ?? job.occupation,
    occupationCode: override.occupationCode ?? job.occupationCode,
    groupName: override.groupName ?? job.groupName,
    industryNodeId: override.industryNodeId ?? job.industryNodeId
  }
}
const selectedJobBasic = computed(() => jobBasicForId(selectedJobId.value) ?? selectedJob.value ?? JOB_CARDS[0])
const jobDetailForId = (jobId: string) => {
  const detail = getJobDetail(jobId)
  const override = jobBasicOverrides.value[jobId] ?? {}
  return {
    ...detail,
    tasks: editableTasksByJobId.value[jobId] ?? detail.tasks,
    abilities: abilitiesForId(jobId),
    careerPath: override.careerPath ?? detail.careerPath,
    workSummary: override.workSummary ?? detail.workSummary,
    requirements: override.requirements ?? detail.requirements,
    relatedCompanies: override.relatedCompanies ?? detail.relatedCompanies,
    demandLevel: override.demandLevel ?? detail.demandLevel,
    demandVolume: override.demandVolume ?? detail.demandVolume,
    salaryRange: override.salaryRange ?? detail.salaryRange,
    education: override.education ?? detail.education,
    experience: override.experience ?? detail.experience
  }
}
const selectedJobDetail = computed(() => jobDetailForId(selectedJobId.value))
const cloneJobTask = (task: JobTask): JobTask => ({
  name: task.name,
  description: task.description,
  abilities: [...task.abilities]
})
const jobTasksForId = (jobId: string) => editableTasksByJobId.value[jobId] ?? getJobDetail(jobId).tasks
const editableJobTasksForId = (jobId: string) => (editableTasksByJobId.value[jobId] ?? getJobDetail(jobId).tasks).map(cloneJobTask)
const selectedJobTasks = computed(() => jobTasksForId(selectedJobId.value))
const taskCountForJob = (job: JobCard) => editableTasksByJobId.value[job.id]?.length ?? job.taskCount
const defaultCourseIdsForJob = (jobId: string) =>
  COURSE_NODES.filter((course) => course.jobIds.includes(jobId)).map((course) => course.id)
const courseIdsForJob = (jobId: string) => {
  const manualIds = manualJobCourseIds.value[jobId]
  if (manualIds) return manualIds

  const isTemplateJob = JOB_CARDS.some((job) => job.id === jobId)
  const isRemovedTemplateRelation = removedJobIds.value.includes(jobId)
  return templateJobsImported.value && isTemplateJob && !isRemovedTemplateRelation
    ? defaultCourseIdsForJob(jobId)
    : []
}
const selectedJobCourseIds = computed(() => (selectedJob.value ? courseIdsForJob(selectedJob.value.id) : []))
const selectedJobCourses = computed(() =>
  COURSE_NODES.filter((course) => selectedJobCourseIds.value.includes(course.id))
)
const defaultJobLevel = '初级'
const chainIndustryForJob = (job?: JobCard) => {
  if (!job) return '-'
  const node = industryNodesForBuild.value.find((item) => item.id === job.industryNodeId)
  const chain = node ? industryChainsForBuild.value.find((item) => item.id === node.chainId) : null
  if (!node || !chain) return '-'
  return `${chain.name} - ${node.name}`
}
const selectedJobLevel = computed(() =>
  jobBasicOverrides.value[selectedJobId.value]?.level ?? defaultJobLevel
)
const selectedJobChainIndustry = computed(() =>
  jobBasicOverrides.value[selectedJobId.value]?.chainIndustry ?? chainIndustryForJob(selectedJob.value)
)
const displayBasicValue = (value: string) => value.trim() || '-'
const filteredCourseCandidates = computed(() => {
  const keyword = courseSearch.value.trim().toLowerCase()
  return COURSE_NODES.filter((course) => {
    if (!keyword) return true
    return [course.name, course.code, course.id].join(' ').toLowerCase().includes(keyword)
  })
})
const getCourseAbilityMapForJob = (jobId: string): CourseAbilityCategoryMap => {
  const abilities = createEmptyCourseAbilityMap()
  for (const ability of jobDetailForId(jobId).abilities) {
    if (courseAbilityCategories.includes(ability.category as CourseAbilityCategory)) {
      abilities[ability.category as CourseAbilityCategory].push(ability.name)
    }
  }
  return abilities
}
const courseAbilitySourceJobs = computed(() =>
  templateJobsImported.value || addedJobCards.value.length > 0 ? jobCardsForBuild.value : JOB_CARDS
)
const courseJobAbilityOptionsForBuild = computed<CourseAbilityJobOption[]>(() =>
  courseAbilitySourceJobs.value.map((job) => {
    const node = industryNodesForBuild.value.find((item) => item.id === job.industryNodeId)
    const chain = node ? industryChainsForBuild.value.find((item) => item.id === node.chainId) : null
    return {
      id: job.id,
      name: job.name,
      chain: chain?.name ?? '智能建造产业链',
      node: node?.name ?? '岗位建设中心',
      abilities: getCourseAbilityMapForJob(job.id)
    }
  })
)
const courseJobAbilityOptionMap = computed(() =>
  new Map(courseJobAbilityOptionsForBuild.value.map((option) => [option.id, option]))
)
const selectedCourseNodeAbilityRelations = computed(
  () => courseNodeAbilityRelations.value[selectedCourseNodeLabel.value] ?? []
)
const selectedCourseNodeTaskRelations = computed(
  () => courseNodeTaskRelations.value[selectedCourseNodeLabel.value] ?? []
)
const courseSmartAssociationCandidates = computed<CourseSmartAssociationCandidate[]>(() =>
  buildCourseSmartAssociationCandidates({
    courseName: courseModelTitle.split('-')[0],
    majorName: cmsProfessionalName.value,
    knowledgeNodeName: selectedCourseNodeLabel.value,
    jobs: courseAbilitySourceJobs.value.map((job) => {
      const option = courseJobAbilityOptionMap.value.get(job.id)
      return {
        id: job.id,
        name: job.name,
        chain: option?.chain ?? '智能建造产业链',
        node: option?.node ?? '岗位建设中心',
        tasks: jobTasksForId(job.id).map((task) => ({
          name: task.name,
          description: task.description,
          abilities: [...task.abilities]
        }))
      }
    })
  })
)
const selectedCourseNodeAbilityCount = computed(() =>
  selectedCourseNodeAbilityRelations.value.reduce((sum, relation) =>
    sum + courseAbilityCategories.reduce((categorySum, category) => categorySum + relation.abilities[category].length, 0), 0)
)
const filteredCourseJobAbilityOptions = computed(() => {
  const keyword = courseAbilityJobSearch.value.trim().toLowerCase()
  return courseJobAbilityOptionsForBuild.value.filter((option) => {
    if (!keyword) return true
    const searchText = [
      option.name,
      option.chain,
      option.node,
      ...courseAbilityCategories.flatMap((category) => option.abilities[category])
    ].join(' ').toLowerCase()
    return searchText.includes(keyword)
  })
})
const selectedCourseAbilityJobOption = computed(() => {
  if (!selectedCourseAbilityJobId.value) return null
  return courseJobAbilityOptionMap.value.get(selectedCourseAbilityJobId.value) ?? null
})
const courseAbilityPickerKey = computed(() => selectedCourseAbilityJobId.value || 'empty')
const courseAbilityTotalDraftCount = computed(() =>
  Object.values(courseAbilityDraftsByJob.value).reduce(
    (sum, abilities) => sum + courseAbilityCategories.reduce((categorySum, category) => categorySum + abilities[category].length, 0),
    0
  )
)
const courseAbilityDraftCount = computed(() =>
  courseAbilityCategories.reduce((sum, category) => sum + courseAbilityDraft.value[category].length, 0)
)
const selectedPortraitTaskCards = computed(() => {
  const job = selectedPortraitJobDetail.value
  return job?.tasks.map((name) => ({ name })) ?? []
})
const selectedPortraitJobDetail = computed(() => {
  if (!selectedPortraitJobId.value) return null
  return getPortraitJobDetail(selectedPortraitJobId.value) ?? null
})
const selectedCertificateDetail = computed(() => getCertificateDetail(selectedCertificateId.value))
const portraitMajorMatching = (globalThis as typeof globalThis & {
  PortraitMajorMatching: { render: (jobName: string, level?: string, jobId?: string) => string; handleClick: (event: MouseEvent) => boolean }
}).PortraitMajorMatching
const portraitRecommendedCourses = (globalThis as typeof globalThis & {
  PortraitRecommendedCourses: { render: (jobId: string) => string }
}).PortraitRecommendedCourses
const portraitJobDistribution = (globalThis as typeof globalThis & {
  PortraitJobDistribution: { render: (jobName: string, mode?: string) => string; renderHotRegions: (jobName: string, limit?: number) => string; handleClick: (event: MouseEvent) => boolean }
}).PortraitJobDistribution
const selectedCompanyDetail = computed(() => getCompanyDetail(selectedCompanyId.value))
const selectedNationalIndustryMetric = computed(() =>
  NATIONAL_INDUSTRY_CHAIN_METRICS.summaryMetrics.find((metric) => metric.label === selectedNationalIndustryMetricLabel.value) ?? null
)
const aiCompanyMetricDialog = computed(() => {
  const data = aiIndustryChainData.value
  if (!data) return null
  return {
    label: '去重企业',
    subtitle: '跨来源企业去重口径',
    note: '完整企业库',
    value: formatAiIndustryCount(data.meta.companyCount),
    detail: {
      summary: '合并人工智能、智能视觉和智能语音识别三类来源后形成的唯一企业样本。',
      basis: '同一企业可关联多个来源、产业阶段与细分节点；企业数量按统一身份去重，来源关系量不等同于企业资产量。',
      dimensions: [
        { label: '来源标称样本', value: formatAiIndustryCount(data.meta.sourceReportedCount) },
        { label: '可解析来源关系', value: formatAiIndustryCount(data.meta.sourceMembershipCount) },
        { label: '待映射企业', value: formatAiIndustryCount(data.quality.pendingCompanyCount) },
      ],
      tagsTitle: '数据来源',
      tags: ['人工智能', '智能视觉', '智能语音识别'],
      action: '用于专业产业对接、合作企业筛选和岗位需求研判；建议结合产业阶段、细分节点与区域分布进一步筛选。',
    },
  }
})
const selectedIndustryMetricDialog = computed(() => {
  if (aiCompanyMetricDialogOpen.value) return aiCompanyMetricDialog.value
  const metric = selectedNationalIndustryMetric.value
  if (!metric) return null
  return {
    label: metric.label,
    subtitle: 'GB/T 4754 行业分类',
    note: metric.note,
    value: metric.value,
    detail: {
      summary: metric.detail.summary,
      basis: metric.detail.basis,
      dimensions: metric.detail.dimensions,
      tagsTitle: '关联行业',
      tags: metric.detail.industries,
      action: metric.detail.action,
    },
  }
})
const portraitCompetencyMapJobId = computed(() => {
  if (portraitCompetencyDialogJobId.value) return portraitCompetencyDialogJobId.value
  if (!isJobCompetencyMapView || typeof window === 'undefined') return PORTRAIT_JOB_DETAILS[0]?.id ?? 'job-model-deploy'

  const jobId = new URLSearchParams(window.location.search).get('job') ?? ''
  return PORTRAIT_JOB_PROFILES.some((job) => job.id === jobId)
    ? jobId
    : (PORTRAIT_JOB_DETAILS[0]?.id ?? 'job-model-deploy')
})
const portraitCompetencyJobDetail = computed(() => getPortraitJobDetail(portraitCompetencyMapJobId.value) ?? defaultPortraitJobDetail)
const portraitCompetencyData = computed(() => portraitCompetencyState.extendBimAbilities({
  jobName: portraitCompetencyJobDetail.value.name,
  tasks: buildPortraitCompetencyTasks(portraitCompetencyJobDetail.value),
  nodes: interleavePortraitCompetencyNodes(portraitCompetencyJobDetail.value)
}))
const portraitCompetencyTasks = computed(() => portraitCompetencyData.value.tasks)
const activePortraitCompetencyTask = computed(
  () => portraitCompetencyTasks.value[activePortraitCompetencyTaskIndex.value]
)
const portraitCompetencyNodes = computed(() => portraitCompetencyData.value.nodes)
const portraitCompetencyAbilityLookup = computed(() =>
  new Map(portraitCompetencyNodes.value.map((node) => [node.name, node]))
)
const portraitCompetencyActiveAbilityNames = computed(() => new Set(activePortraitCompetencyTask.value?.abilities ?? []))
const portraitCompetencySidebarItems = computed(() =>
  (activePortraitCompetencyTask.value?.abilities ?? []).map((name) => ({
    name,
    category: portraitCompetencyAbilityLookup.value.get(name)?.category ?? '知识',
    tone: portraitCompetencyAbilityLookup.value.get(name)?.tone ?? 'knowledge'
  }))
)
const portraitCompetencyViewportHeight = ref(0)
const portraitCompetencyViewportWidth = ref(0)
let portraitCompetencyResizeObserver: ResizeObserver | undefined
let cleanupPortraitCompetencySearch = () => {}
const portraitCompetencyGraph = computed(() => portraitCompetencyState.buildGraph({
  jobName: portraitCompetencyJobDetail.value.name,
  tasks: portraitCompetencyTasks.value,
  nodes: portraitCompetencyNodes.value,
  activeTaskIndex: activePortraitCompetencyTaskIndex.value,
  activeAbilityName: activePortraitCompetencyAbilityName.value,
  viewportHeight: portraitCompetencyViewportHeight.value,
  viewportWidth: portraitCompetencyViewportWidth.value,
  compactMode: portraitCompetencyCompactMode.value
}))
const activeResearchTab = computed(
  () => JOB_RESEARCH_TABS.find((tab) => tab.key === currentJobResearchTab.value) ?? JOB_RESEARCH_TABS[0]
)
const activeIndustryTab = computed(
  () => INDUSTRY_RESEARCH_TABS.find((tab) => tab.key === currentJobIndustryTab.value) ?? INDUSTRY_RESEARCH_TABS[0]
)
const industryLayoutTabs = computed(() => isJobNameResearch.value ? [] : INDUSTRY_RESEARCH_TABS.filter((tab) => tab.key !== 'major'))
const industryResearchPurposeByTab: Record<IndustryResearchTabKey, string> = {
  chain: '梳理智能建造产业链上下游关系，明确专业应重点对接的产业环节与课程项目入口。',
  region: '识别区域企业集聚、岗位需求和工程场景分布，判断校企合作与实训基地拓展方向。',
  policy: '汇总国家与地方政策信号，提炼对专业方向、课程标准和项目化实训的转化要求。',
  company: '沉淀代表企业、技术方向和岗位线索，支撑专业选择可对接的企业资源。',
  major: '从布点分布、开设趋势和产教匹配度判断专业建设空间，避免专业扩张与区域产业需求脱节。'
}
const professionalAnalysisPurposeByTab: Record<ProfessionalAnalysisTabKey, string> = {
  map: '从全国专业布点、省份排名和区域产教匹配度判断专业建设空间，避免专业扩张与区域产业需求脱节。',
  trend: '从历年开设数量、招生规模和新增撤销变化判断专业生命周期，识别专业建设节奏与结构调整信号。'
}
const jobResearchPurposeByTab: Record<JobResearchTabKey, string> = {
  portrait: '拆解核心岗位的任务、能力和证书要求，为课程体系与岗位要求对齐提供依据。',
  demand: '跟踪招聘规模、薪资走势和技能热度，判断当前岗位建设的优先级。',
  forecast: '研判新技术带来的新增岗位和能力缺口，提前布局课程与实训内容。',
  analysis: '综合产业链、招聘与岗位能力数据，研判热门岗位及专业建设方向。'
}
const activeJobResearchPurpose = computed(() => currentJobResearchMode.value === 'industry'
  ? currentJobIndustryTab.value === 'major'
    ? professionalAnalysisPurposeByTab[currentProfessionalAnalysisTab.value]
    : industryResearchPurposeByTab[currentJobIndustryTab.value]
  : jobResearchPurposeByTab[currentJobResearchTab.value]
)
const showIndustryResearchChrome = computed(() =>
  currentJobResearchTab.value !== 'analysis'
  && currentJobIndustryTab.value !== 'policy'
  && currentJobIndustryTab.value !== 'company'
)
const activeProfessionalAnalysisTab = computed(
  () => PROFESSIONAL_ANALYSIS_TABS.find((tab) => tab.key === currentProfessionalAnalysisTab.value) ?? PROFESSIONAL_ANALYSIS_TABS[0]
)
const activeIndustryResearchTitle = computed(() => {
  if (currentJobResearchMode.value !== 'industry') return activeResearchTab.value.label
  if (currentJobIndustryTab.value === 'major') return activeProfessionalAnalysisTab.value.label
  return activeIndustryTab.value.label
})
const professionalProvinceRankItems = computed(() => {
  const max = Math.max(...professionalProvinceRanks.map((item) => item.count))
  return professionalProvinceRanks.map((item) => ({
    ...item,
    width: `${Math.round((item.count / max) * 100)}%`
  }))
})
const industryRegionProvinceRankItems = computed(() => {
  const max = Math.max(...industryRegionProvinceRanks.map((item) => item.count))
  return industryRegionProvinceRanks.map((item) => ({
    ...item,
    width: `${Math.round((item.count / max) * 100)}%`
  }))
})
const aiIndustryRegionProvinceRankItems = computed(() => {
  const provinces = aiIndustryChainData.value?.provinces ?? []
  const max = Math.max(1, ...provinces.map((item) => item.count))
  return provinces.map((item) => ({
    province: normalizeProvinceName(item.name),
    count: item.count,
    width: `${Math.round((item.count / max) * 100)}%`
  }))
})
const aiIndustryKeyCityCount = computed(() => new Set(
  (aiIndustryChainData.value?.companies ?? [])
    .map((company) => normalizeRegionName(company.city))
    .filter(Boolean)
).size)
const activeIndustryRegionProvinceRankItems = computed(() =>
  isAiIndustryChain.value ? aiIndustryRegionProvinceRankItems.value : industryRegionProvinceRankItems.value
)
const directMunicipalities = new Set(['北京', '上海', '天津', '重庆'])
const activeIndustryRegionDrillRankTitle = computed(() => {
  if (!selectedIndustryMapProvince.value) return '省份排名 TOP15'
  if (!isAiIndustryChain.value) return directMunicipalities.has(selectedIndustryMapProvince.value) ? '区县企业排名' : '城市企业排名'
  return selectedIndustryMapCity.value ? '区县企业排名' : '城市企业排名'
})
const activeIndustryRegionDrillRankItems = computed(() => {
  const source = !selectedIndustryMapProvince.value
    ? activeIndustryRegionProvinceRankItems.value.map((item) => ({ name: item.province, count: item.count }))
    : !isAiIndustryChain.value
      ? [...industryRegionCityMetrics.value].sort((left, right) => right.count - left.count || left.name.localeCompare(right.name, 'zh-CN'))
    : selectedIndustryMapCity.value
      ? aiIndustryDistrictMetrics.value
      : aiIndustryCityMetrics.value
  const ranked = staticIndustryRegionCityData()?.rankMetrics(source, 15)
    ?? [...source].sort((left, right) => right.count - left.count || left.name.localeCompare(right.name, 'zh-CN')).slice(0, 15)
  const max = Math.max(1, ...ranked.map((item) => item.count))
  return ranked.map((item) => ({
    ...item,
    width: `${Math.max(2, Math.round((item.count / max) * 100))}%`
  }))
})
const aiIndustryRegionCards = computed(() =>
  aiIndustryRegionProvinceRankItems.value.slice(0, 4).map((item) => ({
    name: `${item.province}人工智能企业集聚区`,
    field: `${formatAiIndustryCount(item.count)} 家去重企业`,
    desc: '可继续结合企业来源、产业阶段和细分节点筛选区域产业结构。'
  }))
)
const activeIndustryRegionCards = computed(() =>
  isAiIndustryChain.value ? aiIndustryRegionCards.value : industryRegionCards
)
const professionalQuadrantItems = computed(() => {
  const maxIndustry = Math.max(...professionalMatchRegions.map((item) => item.industryShare))
  const maxMajor = Math.max(...professionalMatchRegions.map((item) => item.majorShare))
  return professionalMatchRegions.map((item) => ({
    ...item,
    left: `${12 + Math.round((item.majorShare / maxMajor) * 76)}%`,
    bottom: `${12 + Math.round((item.industryShare / maxIndustry) * 76)}%`
  }))
})
const professionalTrendSummaryItems = computed(() => {
  const firstYear = professionalTrendYears[0]
  const firstCount = professionalTrendSchoolCounts[0]
  const currentYear = professionalTrendYears[professionalTrendYears.length - 1]
  const currentCount = professionalTrendSchoolCounts[professionalTrendSchoolCounts.length - 1]
  const fastYearIndex = professionalTrendYears.indexOf('2023')
  const fastYear = fastYearIndex >= 0 ? professionalTrendYears[fastYearIndex] : professionalTrendYears[Math.max(0, professionalTrendYears.length - 3)]
  const fastCount = fastYearIndex >= 0 ? professionalTrendSchoolCounts[fastYearIndex] : professionalTrendSchoolCounts[Math.max(0, professionalTrendSchoolCounts.length - 3)]
  return [
    { label: '起步期', value: `${firstCount}所`, desc: `${firstYear}年试点布点` },
    { label: '扩张期', value: `${fastCount}所`, desc: `${fastYear}年后加速扩容` },
    { label: '当前样本', value: `${currentCount}所`, desc: `${currentYear}年全国样本` },
    { label: '七年净增', value: `+${currentCount - firstCount}所`, desc: '需同步校验区域承载' }
  ]
})
type ChinaLngLat = [number, number]
type ChinaGeoRing = ChinaLngLat[]
type ChinaGeoPolygon = ChinaGeoRing[]
type ChinaGeoMultiPolygon = ChinaGeoPolygon[]
type ChinaGeoFeature = {
  properties: {
    name: string
    center?: ChinaLngLat
    centroid?: ChinaLngLat
  }
  geometry: {
    type: 'Polygon' | 'MultiPolygon'
    coordinates: ChinaGeoPolygon | ChinaGeoMultiPolygon
  }
}
type ChinaGeoJson = {
  features: ChinaGeoFeature[]
}
const normalizeProvinceName = (name: string) =>
  name
    .replace(/壮族自治区|回族自治区|维吾尔自治区|特别行政区|自治区|省|市/g, '')
    .replace('内蒙古', '内蒙古')
const chinaGeoFeatures = namedRegionFeatures(
  (chinaGeo as unknown as ChinaGeoJson).features,
  (feature) => normalizeProvinceName(feature.properties.name)
)
const normalizeRegionName = (name: string) => name
  .replace(/(?:壮族自治区|回族自治区|维吾尔自治区|特别行政区|自治区|省|市|地区|盟)$/, '')
  .trim()
type StaticRegionCityGeoFeature = {
  name: string
  adcode: number
  x: number
  y: number
  d: string
}
type StaticRegionCityGeo = {
  viewBox: string
  features: StaticRegionCityGeoFeature[]
}
type IndustryRegionMetric = {
  name: string
  count: number
}
type IndustryRegionCityDataApi = {
  cityGroups: Record<string, Array<{ city: string; count: number }>>
  rankMetrics: <T extends IndustryRegionMetric>(metrics: T[], limit?: number) => T[]
  buildCityMetrics: (options: {
    province: string
    provinceCount: number
    features: StaticRegionCityGeoFeature[]
    overrides?: Array<{ city: string; count: number }>
  }) => Array<IndustryRegionMetric & { adcode?: number }>
}
const staticRegionCityGeoLookup = () => {
  if (typeof window === 'undefined') return {} as Record<string, StaticRegionCityGeo>
  return (window as Window & { staticRegionCityGeoData?: Record<string, StaticRegionCityGeo> }).staticRegionCityGeoData ?? {}
}
const staticIndustryRegionCityData = () => {
  if (typeof window === 'undefined') return null
  return (window as Window & { industryRegionCityData?: IndustryRegionCityDataApi }).industryRegionCityData ?? null
}
const adaptiveHeatTone = (count: number, counts: number[]) => {
  if (!(count > 0)) return 'heat-0'
  const maxLog = Math.max(0, ...counts.filter((value) => value > 0).map((value) => Math.log1p(value)))
  if (!maxLog) return 'heat-0'
  const ratio = Math.log1p(count) / maxLog
  const level = Math.min(9, Math.max(1, Math.ceil(ratio * 9)))
  return `heat-${level}`
}
const aggregateIndustryRegions = (
  companies: AiIndustryChainCompany[],
  getRegion: (company: AiIndustryChainCompany) => string
): IndustryRegionMetric[] => {
  const counts = new Map<string, number>()
  companies.forEach((company) => {
    const region = normalizeRegionName(getRegion(company))
    if (!region) return
    counts.set(region, (counts.get(region) ?? 0) + 1)
  })
  return [...counts.entries()]
    .map(([name, count]) => ({ name, count }))
    .sort((left, right) => right.count - left.count || left.name.localeCompare(right.name, 'zh-CN'))
}
const aiIndustryCityName = (company: AiIndustryChainCompany, province: string) => (
  normalizeRegionName(company.city)
  || (directMunicipalities.has(province) ? province : '')
)
const aiIndustryCompaniesInSelectedProvince = computed(() => {
  const province = selectedIndustryMapProvince.value
  if (!province) return []
  return (aiIndustryChainData.value?.companies ?? [])
    .filter((company) => normalizeProvinceName(company.province) === province)
})
const aiIndustryCityMetrics = computed(() => {
  const province = selectedIndustryMapProvince.value
  if (!province) return []
  return aggregateIndustryRegions(
    aiIndustryCompaniesInSelectedProvince.value,
    (company) => aiIndustryCityName(company, province)
  )
})
const industryRegionProvinceCountLookup = new Map(
  industryRegionProvinceRanks.map((item) => [normalizeProvinceName(item.province), item.count])
)
const industryRegionCityMetrics = computed(() => {
  const province = selectedIndustryMapProvince.value
  const api = staticIndustryRegionCityData()
  const geo = province ? staticRegionCityGeoLookup()[province] : null
  if (!province || !api || !geo) return []
  return api.buildCityMetrics({
    province,
    provinceCount: industryRegionProvinceCountLookup.get(province) ?? 0,
    features: geo.features,
    overrides: api.cityGroups[province] ?? []
  })
})
const aiIndustryDistrictMetrics = computed(() => {
  const province = selectedIndustryMapProvince.value
  const city = selectedIndustryMapCity.value
  if (!province || !city) return []
  return aggregateIndustryRegions(
    aiIndustryCompaniesInSelectedProvince.value.filter((company) => aiIndustryCityName(company, province) === city),
    (company) => company.district
  )
})
const aiIndustryCityMetricLookup = computed(() => new Map(aiIndustryCityMetrics.value.map((item) => [item.name, item])))
const industryRegionCityMetricLookup = computed(() => new Map(industryRegionCityMetrics.value.map((item) => [item.name, item])))
const aiIndustryDistrictMetricLookup = computed(() => new Map(aiIndustryDistrictMetrics.value.map((item) => [item.name, item])))
const aiIndustryCityGeo = computed(() => {
  const province = selectedIndustryMapProvince.value
  if (!province || directMunicipalities.has(province)) return null
  return staticRegionCityGeoLookup()[province] ?? null
})
const industryRegionCityGeo = computed(() => {
  const province = selectedIndustryMapProvince.value
  if (!province) return null
  return staticRegionCityGeoLookup()[province] ?? null
})
const aiIndustryDistrictGeo = computed(() => {
  const province = selectedIndustryMapProvince.value
  if (!province || !selectedIndustryMapCity.value || !directMunicipalities.has(province)) return null
  return staticRegionCityGeoLookup()[province] ?? null
})
const selectIndustryMapProvince = (province: string) => {
  selectedIndustryMapProvince.value = normalizeProvinceName(province)
  selectedIndustryMapCity.value = null
  selectedIndustryMapDistrict.value = null
}
const selectIndustryMapCity = (city: string) => {
  selectedIndustryMapCity.value = normalizeRegionName(city)
  selectedIndustryMapDistrict.value = null
}
const selectIndustryMapDistrict = (district: string) => {
  selectedIndustryMapDistrict.value = normalizeRegionName(district)
}
const selectIndustryMapRankItem = (name: string) => {
  if (!selectedIndustryMapProvince.value) selectIndustryMapProvince(name)
  else if (!isAiIndustryChain.value || !selectedIndustryMapCity.value) selectIndustryMapCity(name)
  else selectIndustryMapDistrict(name)
}
const resetIndustryMapDrill = (level: 'national' | 'province' | 'city' = 'national') => {
  if (level === 'national') {
    selectedIndustryMapProvince.value = null
    selectedIndustryMapCity.value = null
    selectedIndustryMapDistrict.value = null
  } else if (level === 'province') {
    selectedIndustryMapCity.value = null
    selectedIndustryMapDistrict.value = null
  } else {
    selectedIndustryMapDistrict.value = null
  }
}
const projectChinaCoordinate = ([lng, lat]: ChinaLngLat) => {
  const x = 30 + ((lng - 73) / (135.5 - 73)) * 760
  const y = 24 + (1 - (lat - 17.5) / (54.5 - 17.5)) * 520
  return [Number(x.toFixed(1)), Number(y.toFixed(1))]
}
const buildChinaRingPath = (ring: ChinaGeoRing) =>
  ring.map((coordinate, index) => {
    const [x, y] = projectChinaCoordinate(coordinate)
    return `${index === 0 ? 'M' : 'L'}${x} ${y}`
  }).join(' ')
const buildChinaPolygonPath = (polygon: ChinaGeoPolygon) =>
  polygon.map((ring) => `${buildChinaRingPath(ring)} Z`).join(' ')
const buildChinaFeaturePath = (feature: ChinaGeoFeature) => {
  if (feature.geometry.type === 'Polygon') {
    return buildChinaPolygonPath(feature.geometry.coordinates as ChinaGeoPolygon)
  }
  return (feature.geometry.coordinates as ChinaGeoMultiPolygon)
    .map((polygon) => buildChinaPolygonPath(polygon))
    .join(' ')
}
const professionalDistributionLookup = computed(() =>
  new Map(professionalDistributionPoints.map((point) => [point.province, point]))
)
const chinaProvincePathItems = computed(() =>
  chinaGeoFeatures.map((feature) => {
    const province = normalizeProvinceName(feature.properties.name)
    const distribution = professionalDistributionLookup.value.get(province)
    return {
      name: province,
      path: buildChinaFeaturePath(feature),
      count: distribution?.count ?? 0,
      tone: distribution?.tone ?? 'heat-1'
    }
  })
)
const industryRegionDistributionLookup = computed(() =>
  new Map(industryRegionProvincePoints.map((point) => [point.province, point]))
)
const industryRegionProvincePathItems = computed(() =>
  chinaGeoFeatures.map((feature) => {
    const province = normalizeProvinceName(feature.properties.name)
    const distribution = industryRegionDistributionLookup.value.get(province)
    const count = distribution?.count ?? 0
    return {
      name: province,
      path: buildChinaFeaturePath(feature),
      count,
      tone: adaptiveHeatTone(count, industryRegionProvincePoints.map((point) => point.count))
    }
  })
)
const aiIndustryRegionDistributionLookup = computed(() =>
  new Map((aiIndustryChainData.value?.provinces ?? []).map((point) => [normalizeProvinceName(point.name), point]))
)
const aiIndustryRegionProvincePathItems = computed(() => {
  const counts = (aiIndustryChainData.value?.provinces ?? []).map((point) => point.count)
  return chinaGeoFeatures.map((feature) => {
    const province = normalizeProvinceName(feature.properties.name)
    const distribution = aiIndustryRegionDistributionLookup.value.get(province)
    const count = distribution?.count ?? 0
    return {
      name: province,
      path: buildChinaFeaturePath(feature),
      count,
      tone: adaptiveHeatTone(count, counts)
    }
  })
})
const activeIndustryRegionProvincePathItems = computed(() =>
  isAiIndustryChain.value ? aiIndustryRegionProvincePathItems.value : industryRegionProvincePathItems.value
)
const professionalMapBubbleItems = computed(() =>
  professionalDistributionPoints.map((point) => {
    const feature = chinaGeoFeatures.find((item) => normalizeProvinceName(item.properties.name) === point.province)
    const center = feature?.properties.centroid ?? feature?.properties.center
    const [x, y] = center ? projectChinaCoordinate(center) : [point.x * 7.6 + 30, point.y * 5.2 + 24]
    return {
      ...point,
      x,
      y,
      size: Math.max(9, Math.min(26, point.count * 0.55))
    }
  })
)
const industryRegionMapLabelItems = computed(() =>
  industryRegionProvinceRanks.slice(0, 8).map((point) => {
    const feature = chinaGeoFeatures.find((item) => normalizeProvinceName(item.properties.name) === point.province)
    const center = feature?.properties.centroid ?? feature?.properties.center
    const [x, y] = center ? projectChinaCoordinate(center) : [0, 0]
    return {
      ...point,
      x,
      y,
      labelWidth: point.province.length > 2 ? 88 : 78
    }
  })
)
const aiIndustryRegionMapLabelItems = computed(() =>
  (aiIndustryChainData.value?.provinces ?? []).slice(0, 8).map((point) => {
    const province = normalizeProvinceName(point.name)
    const feature = chinaGeoFeatures.find((item) => normalizeProvinceName(item.properties.name) === province)
    const center = feature?.properties.centroid ?? feature?.properties.center
    const [x, y] = center ? projectChinaCoordinate(center) : [0, 0]
    return {
      province,
      count: point.count,
      x,
      y,
      labelWidth: province.length > 2 ? 88 : 78
    }
  })
)
const activeIndustryRegionMapLabelItems = computed(() =>
  isAiIndustryChain.value ? aiIndustryRegionMapLabelItems.value : industryRegionMapLabelItems.value
)
const aiIndustryCityGeoPathItems = computed(() => {
  const counts = aiIndustryCityMetrics.value.map((item) => item.count)
  return (aiIndustryCityGeo.value?.features ?? []).map((feature) => {
    const name = normalizeRegionName(feature.name)
    const count = aiIndustryCityMetricLookup.value.get(name)?.count ?? 0
    return {
      ...feature,
      name,
      count,
      tone: adaptiveHeatTone(count, counts)
    }
  })
})
const industryRegionCityGeoPathItems = computed(() => {
  const counts = industryRegionCityMetrics.value.map((item) => item.count)
  return (industryRegionCityGeo.value?.features ?? []).map((feature) => {
    const name = normalizeRegionName(feature.name)
    const count = industryRegionCityMetricLookup.value.get(name)?.count ?? 0
    return {
      ...feature,
      name,
      count,
      tone: adaptiveHeatTone(count, counts)
    }
  })
})
const activeIndustryCityGeo = computed(() =>
  isAiIndustryChain.value ? aiIndustryCityGeo.value : industryRegionCityGeo.value
)
const activeIndustryCityGeoPathItems = computed(() =>
  isAiIndustryChain.value ? aiIndustryCityGeoPathItems.value : industryRegionCityGeoPathItems.value
)
const activeIndustryCityMetrics = computed(() =>
  isAiIndustryChain.value ? aiIndustryCityMetrics.value : industryRegionCityMetrics.value
)
const aiIndustryDistrictGeoPathItems = computed(() => {
  const counts = aiIndustryDistrictMetrics.value.map((item) => item.count)
  return (aiIndustryDistrictGeo.value?.features ?? []).map((feature) => {
    const name = normalizeRegionName(feature.name)
    const count = aiIndustryDistrictMetricLookup.value.get(name)?.count ?? 0
    return {
      ...feature,
      name,
      count,
      tone: adaptiveHeatTone(count, counts)
    }
  })
})
const industryRegionMapTitle = computed(() => {
  if (!selectedIndustryMapProvince.value) return '全国企业区域分布'
  if (!isAiIndustryChain.value) {
    return `${selectedIndustryMapProvince.value}${directMunicipalities.has(selectedIndustryMapProvince.value) ? '区县' : '城市'}企业分布`
  }
  if (!selectedIndustryMapCity.value) return `${selectedIndustryMapProvince.value}城市企业分布`
  return `${selectedIndustryMapCity.value}区县企业分布`
})
const industryRegionMapSubtitle = computed(() => {
  if (!isAiIndustryChain.value) {
    return selectedIndustryMapProvince.value
      ? '当前省份重新计算色阶，颜色深浅表示各城市企业样本数量'
      : '颜色深浅表示智能建造相关企业样本数量，点击省份查看城市分布'
  }
  if (!selectedIndustryMapProvince.value) return '颜色按企业数量进行对数自适应，点击省份查看城市分布'
  if (!selectedIndustryMapCity.value) return '当前省份重新计算色阶，点击城市继续查看区县分布'
  return '区县数量来自企业地址字段，点击区县可突出当前区域'
})
const professionalMapLabelItems = computed(() =>
  professionalMapBubbleItems.value.slice(0, 8).map((point) => ({
    ...point,
    labelWidth: point.province.length > 2 ? 66 : 56
  }))
)
const professionalTrendKpiCards = computed(() => professionalTrendKpis)
const professionalTrendMax = computed(() => Math.max(...professionalTrendSchoolCounts))
const professionalTrendChartWidth = 720
const professionalTrendChartHeight = 260
const professionalTrendChartPad = {
  top: 30,
  right: 28,
  bottom: 42,
  left: 48
}
const professionalTrendGridLines = computed(() =>
  Array.from({ length: 4 }, (_, index) => ({
    y: professionalTrendChartPad.top + index * ((professionalTrendChartHeight - professionalTrendChartPad.top - professionalTrendChartPad.bottom) / 3)
  }))
)
const professionalTrendLinePoints = computed(() => {
  const max = Math.max(1, professionalTrendMax.value)
  const lastIndex = Math.max(1, professionalTrendSchoolCounts.length - 1)
  const plotWidth = professionalTrendChartWidth - professionalTrendChartPad.left - professionalTrendChartPad.right
  const plotHeight = professionalTrendChartHeight - professionalTrendChartPad.top - professionalTrendChartPad.bottom
  return professionalTrendSchoolCounts.map((value, index) => {
    const x = professionalTrendChartPad.left + (index / lastIndex) * plotWidth
    const y = professionalTrendChartPad.top + (1 - value / max) * plotHeight
    return { year: professionalTrendYears[index], value, x, y }
  })
})
const professionalTrendPolyline = computed(() =>
  professionalTrendLinePoints.value.map((point) => `${point.x},${point.y}`).join(' ')
)
const professionalTrendAreaPoints = computed(() => {
  const baseline = professionalTrendChartHeight - professionalTrendChartPad.bottom
  const first = professionalTrendLinePoints.value[0]
  const last = professionalTrendLinePoints.value[professionalTrendLinePoints.value.length - 1]
  if (!first || !last) return ''
  return `${first.x},${baseline} ${professionalTrendPolyline.value} ${last.x},${baseline}`
})
const professionalDeltaMax = computed(() =>
  Math.max(...professionalTrendDeltaRows.flatMap((row) => [row.add, row.cancel]))
)
const professionalEnrollmentMax = computed(() =>
  Math.max(...professionalEnrollmentRows.flatMap((row) => [row.enrollment, row.graduate]))
)
const professionalPercent = (value: number, max: number) => `${Math.max(4, Math.round((value / max) * 100))}%`
const activeIndustryChainLabel = computed(() =>
  REPORT_INDUSTRY_OPTIONS.includes(selectedIndustryChain.value)
    ? selectedIndustryChain.value
    : REPORT_DEFAULT_FORM.industry
)
const industryCompanySegments = [
  {
    key: 'smart-construction',
    label: '智能建造产业链',
    keywords: ['智能', '智慧', 'BIM', '工程', '建筑', '建造', '城市', '物联', '测绘']
  },
  {
    key: 'ai',
    label: '人工智能产业链',
    keywords: []
  },
  {
    key: 'prefab',
    label: '装配式建筑产业链',
    keywords: ['装配式', '构件', '钢结构', '部品', '模块化']
  },
  {
    key: 'digital-service',
    label: '建筑数字化服务链',
    keywords: ['BIM', '软件', '数据', '平台', '造价', '协同', '数字']
  },
  {
    key: 'green-low-carbon',
    label: '绿色低碳建造产业链',
    keywords: ['绿色', '低碳', '能耗', '运维', '检测', '监测']
  }
]
const activeIndustryCompanySegmentKey = ref(industryCompanySegments[0].key)
const activeIndustryCompanySegment = computed(() =>
  industryCompanySegments.find((segment) => segment.key === activeIndustryCompanySegmentKey.value) ?? industryCompanySegments[0]
)
const industryCompanyLogoByCode: Record<string, string> = {
  '91110000100001035K': 'cscec.png',
  '91110000700024288D': 'glodon.png',
  '91330000761343962W': 'pinming.png',
  '91110000717843364A': 'cscec-tech.png',
  '91210100711125713K': 'yuanda.png',
  '91110108791642256P': 'yjk.png',
  '91110000400000438W': 'cabr.png',
  '91310000132214337X': 'shanghai-construction.png',
  '91330000142912012R': 'zhejiang-construction.png',
  '91330783704533675D': 'zhongtian.png',
  '91110000710935112D': 'crcc.png',
  '91110000710935003U': 'crec.png',
  '911100001017004524': 'cccc-fheb.png',
  '91420000726107364A': 'cscec3b.png',
  '9131000063126503X1': 'cscec8b.png',
  '91310000132200815A': 'sbc-mcc.png',
  '91440300715254926J': 'cscec-steel.png',
  '91330621717676077M': 'jinggong.png',
  '91310000132209543D': 'stec.png',
  '9111000070037325XD': 'crpbuilding.png',
  '91330000143094614P': 'newgrand.png',
  '91310000703097724H': 'luban.png',
  '91440300715235328M': 'thsware.png',
  '91330000733796106P': 'hikvision.png',
  '91330000727215176K': 'dahua.png',
  '914403007954257495': 'dji.png',
  '91440101745986250U': 'hi-target.png',
  '91420100717944621E': 'trimble.png',
  '91440300192206368J': 'capol.png',
  '91310000425001252R': 'sribs.png'
}
const industryCompanyLogoSrc = (creditCode: string) =>
  `/company-logos/${industryCompanyLogoByCode[creditCode] ?? 'cscec.png'}`
const industryCompanySearchBlob = (company: typeof industryCompanyItems[number]) =>
  [company.name, company.creditCode, company.address, company.scale, company.products, company.industry].join(' ').toLowerCase()
type IndustryPolicyItem = typeof industryPolicyItems[number]
type PolicyTitleSegment = {
  text: string
  hit: boolean
}
const industryPolicySearchText = ref('')
const industryPolicyLevelFilter = ref('all')
const industryPolicyProvinceFilter = ref('all')
const industryPolicyProvinceOptions = chinaGeo.features.map(({ properties }) => properties.name).filter(Boolean)
watch(industryPolicyLevelFilter, () => { industryPolicyProvinceFilter.value = 'all' })
const selectedPolicyItem = ref<IndustryPolicyItem | null>(null)
const policyDialogRef = ref<HTMLElement | null>(null)
const policyDialogCloseRef = ref<HTMLButtonElement | null>(null)
let policyDialogReturnFocus: HTMLElement | null = null
const POLICY_DIALOG_FOCUSABLE = 'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
const selectedPolicyTitle = computed(() => selectedPolicyItem.value?.title ?? '')
type IndustryPolicyChain = keyof typeof industryPolicyViewsByChain
const defaultIndustryPolicyChain: IndustryPolicyChain = '智能建造产业链'
const industryPolicyChainOptions = Object.keys(industryPolicyViewsByChain) as IndustryPolicyChain[]
const activeIndustryPolicyChain = computed<IndustryPolicyChain>(() => {
  const candidate = selectedIndustryChain.value as IndustryPolicyChain
  return industryPolicyChainOptions.includes(candidate) ? candidate : defaultIndustryPolicyChain
})
const activeIndustryPolicyView = computed(() =>
  industryPolicyViewsByChain[activeIndustryPolicyChain.value]
)
const industryPoliciesForSelectedChain = computed(() =>
  industryPolicyItems.filter((policy) => policy.chains.includes(activeIndustryPolicyChain.value))
)
const industryPolicyLevelOptions = computed(() =>
  Array.from(new Set(industryPoliciesForSelectedChain.value.map((item) => item.level)))
)
const industryPolicySearchBlob = (policy: IndustryPolicyItem) =>
  [policy.title, policy.level, policy.agency, policy.source, policy.desc, policy.summary, policy.impact, ...(policy.tasks || [])]
    .join(' ')
    .toLowerCase()
const filteredIndustryPolicyItems = computed(() => {
  const keyword = industryPolicySearchText.value.trim().toLowerCase()
  return industryPoliciesForSelectedChain.value.filter((policy) => {
    const matchesLevel = industryPolicyLevelFilter.value === 'all' || policy.level === industryPolicyLevelFilter.value
    const matchesProvince = industryPolicyLevelFilter.value !== '省级'
      || industryPolicyProvinceFilter.value === 'all'
      || policy.province === industryPolicyProvinceFilter.value
    const matchesKeyword = keyword === '' || industryPolicySearchBlob(policy).includes(keyword)
    return matchesLevel && matchesProvince && matchesKeyword
  })
})
const industryPolicyTrendTicks = [120, 90, 60, 30, 0]
const policyDateParts = (policy: IndustryPolicyItem) => {
  const [, month = '', day = ''] = (policy.publishDate || '').match(/^\d{4}-(\d{2})-(\d{2})/) || []
  return {
    month: month ? `${Number(month)}月` : policy.date,
    day: day ? String(Number(day)) : ''
  }
}
const policyTitleSegments = (title: string): PolicyTitleSegment[] => {
  const keyword = industryPolicySearchText.value.trim()
  if (!keyword) return [{ text: title, hit: false }]
  const index = title.toLowerCase().indexOf(keyword.toLowerCase())
  if (index < 0) return [{ text: title, hit: false }]
  return [
    { text: title.slice(0, index), hit: false },
    { text: title.slice(index, index + keyword.length), hit: true },
    { text: title.slice(index + keyword.length), hit: false }
  ].filter((segment) => segment.text)
}
const policySummaryParagraphs = (policy: IndustryPolicyItem) => [
  `政策主旨：${policy.summary || policy.desc}`,
  `具体内容：${policy.desc || policy.summary} 这类政策为智能建造相关产业链梳理提供了正式依据，也有助于判断哪些技术方向已经从概念倡导进入工程应用、平台建设或项目实施阶段。`
]
const policyImpactParagraphs = (policy: IndustryPolicyItem) => [
  `直接影响：${policy.impact}`,
  '落到专业建设链路，需要把政策信号转译为产业链环节、岗位任务、能力要求和课程项目之间的对应关系，作为后续调研报告、培养方案修订和成果展示的论证依据。'
]
const industryCompanyPageSize = 6
const industryCompanyLeadingPageCount = 6
const industryCompanyDisplayPageCount = 50
const currentIndustryCompanyPage = ref(1)
const industryCompaniesForSegment = (segment: typeof industryCompanySegments[number]) => {
  const keywords = segment.keywords.map((item) => item.toLowerCase())
  return industryCompanyItems.filter((company) =>
    keywords.some((keyword) => industryCompanySearchBlob(company).includes(keyword))
  )
}
const filteredIndustryCompanyItems = computed(() => {
  const keyword = industryCompanySearchText.value.trim().toLowerCase()

  return industryCompaniesForSegment(activeIndustryCompanySegment.value).filter((company) =>
    (!keyword || industryCompanySearchBlob(company).includes(keyword))
    && (!industryCompanyCategoryFilter.value || (portraitBusinessState.value.companyCategories[company.creditCode] || '未分类') === industryCompanyCategoryFilter.value)
  )
})
const openRegionProvinceCompanies = (province: string, event: MouseEvent) => {
  const chain = selectedIndustryChain.value
  const segment = industryCompanySegments.find((item) => item.label === chain)
  const companies = isAiIndustryChain.value
    ? IndustryRegionCompanies.inProvince(aiIndustryChainData.value?.companies ?? [], province)
    : IndustryRegionCompanies.inProvince(segment ? industryCompaniesForSegment(segment) : [], province)
  IndustryRegionCompanies.open({ province, chain, companies }, event.currentTarget)
}
const industryCompanyPageCount = computed(() =>
  Math.max(1, Math.ceil(filteredIndustryCompanyItems.value.length / industryCompanyPageSize))
)
const paginatedIndustryCompanyItems = computed(() => {
  const start = (currentIndustryCompanyPage.value - 1) * industryCompanyPageSize
  return filteredIndustryCompanyItems.value.slice(start, start + industryCompanyPageSize)
})
const industryCompanyLeadingPageNumbers = computed(() => {
  const leadingCount = Math.min(industryCompanyLeadingPageCount, industryCompanyDisplayPageCount)
  return Array.from({ length: leadingCount }, (_, index) => index + 1)
})
const industryCompanyShowsEllipsis = computed(() =>
  industryCompanyDisplayPageCount > industryCompanyLeadingPageNumbers.value.length
)
const selectedJobNamesForReport = (report: ResearchReportItem) =>
  resolveReportJobNames(
    report.jobIds,
    RESEARCH_JOB_CANDIDATES,
    report.customJobNames,
  )

const filteredReportRows = computed(() => {
  const keyword = reportSearchText.value.trim().toLowerCase()
  return reportRows.value.filter((report) => {
    const haystack = [
      report.title,
      report.industry,
      report.relatedIndustry,
      report.region,
      report.major,
      ...selectedJobNamesForReport(report),
    ].join(' ').toLowerCase()
    return !keyword || haystack.includes(keyword)
  })
})
const reportStats = computed(() => [
  { label: '报告总数', value: reportRows.value.length, unit: '份', tone: 'green', icon: '▣' },
  { label: '已完成', value: reportRows.value.filter((report) => report.status === 'done').length, unit: '份', tone: 'blue', icon: '✓' },
  { label: '草稿', value: reportRows.value.filter((report) => report.status === 'draft').length, unit: '份', tone: 'orange', icon: '✎' },
  { label: '本月生成', value: 3, unit: '份', tone: 'pink', icon: '▤' }
])
const activeReport = computed(() => reportRows.value.find((report) => report.id === activeReportId.value) ?? reportRows.value[0])
const portraitPageSize = 12
const currentPortraitPage = ref(1)
const portraitSearchInput = ref('')
const appliedPortraitSearchText = ref('')
const portraitSearchFieldOptions = [
  { value: 'name' as const, label: '岗位名称', placeholder: '请输入岗位名称' },
  { value: 'region' as const, label: '地区', placeholder: '请输入地区' }
]
const portraitSearchField = ref<'name' | 'region'>('name')
const portraitSearchFieldOpen = ref(false)
const portraitSearchFieldMeta = computed(() =>
  portraitSearchFieldOptions.find(option => option.value === portraitSearchField.value) ?? portraitSearchFieldOptions[0]
)
const selectPortraitSearchField = (value: 'name' | 'region') => {
  portraitSearchField.value = value
  portraitSearchFieldOpen.value = false
  appliedPortraitSearchText.value = portraitSearchInput.value.trim()
  currentPortraitPage.value = 1
  void nextTick(() => {
    const input = document.querySelector<HTMLInputElement>('.portrait-toolbar-search input[type="search"]')
    input?.focus({ preventScroll: true })
  })
}
const handlePortraitSearchFieldOutsideClick = (event: MouseEvent) => {
  if (!portraitSearchFieldOpen.value) return
  if (event.target instanceof Element && event.target.closest('.portrait-search-field')) return
  portraitSearchFieldOpen.value = false
}
const handlePortraitSearchFieldKeydown = (event: KeyboardEvent) => {
  if (event.key === 'Escape' && portraitSearchFieldOpen.value) {
    portraitSearchFieldOpen.value = false
    document.querySelector<HTMLButtonElement>('[data-portrait-search-field-trigger]')?.focus({ preventScroll: true })
  }
}
const portraitLevelOptions = ['全部', '初级', '中级', '高级']
const portraitLevelFilter = ref('全部')
const portraitSort = ref('default')
const portraitGroupFilter = ref('')
const portraitMajorOnly = ref(false)
const portraitNodeFilter = ref('')
const portraitEducation = ref('')
const portraitExperience = ref('')
const portraitSalary = ref('')
const portraitBusinessState = ref(IndustryDomain.load(localStorage))
const refreshPortraitBusiness = () => { portraitBusinessState.value = IndustryDomain.load(localStorage); currentPortraitPage.value = 1 }
onMounted(() => {
  window.addEventListener('portrait-industry-change', refreshPortraitBusiness)
  document.addEventListener('click', handlePortraitSearchFieldOutsideClick)
  document.addEventListener('keydown', handlePortraitSearchFieldKeydown)
})
onBeforeUnmount(() => {
  window.removeEventListener('portrait-industry-change', refreshPortraitBusiness)
  document.removeEventListener('click', handlePortraitSearchFieldOutsideClick)
  document.removeEventListener('keydown', handlePortraitSearchFieldKeydown)
})
const saveIndustryCompanyCategory = (id: string, event: Event) => {
  portraitBusinessState.value.companyCategories[id] = (event.target as HTMLSelectElement).value
  localStorage.setItem(IndustryDomain.storageKey, JSON.stringify(portraitBusinessState.value))
  currentIndustryCompanyPage.value = 1
}
watch(industryCompanyCategoryFilter, () => { currentIndustryCompanyPage.value = 1 })
const portraitBusinessJobs = computed<BusinessJob[]>(() => PORTRAIT_JOB_PROFILES.map(job => {
  const detail = getPortraitJobDetail(job.id)
  return { ...job, chain: detail?.chain ?? job.chain, groupName: JOB_CARDS.find(item => item.id === job.id)?.groupName ?? '',
    node: detail?.node ?? '', education: detail?.education ?? '', experience: detail?.experience ?? '', summary: detail?.summary ?? '',
    abilities: Object.fromEntries((detail?.abilityGroups ?? []).map(group => [group.label, group.items])) }
}))
const portraitScopeMajors = computed(() => IndustryDomain.portraitMajors(cmsProfessionalNameParam, jobNameResearchState.value.officialMajors))
const portraitGroupScope = computed(() => IndustryDomain.portraitGroupScope(portraitBusinessJobs.value, {
  chain: selectedIndustryChain.value, majors: portraitScopeMajors.value,
  majorOnly: portraitMajorOnly.value, group: portraitGroupFilter.value
}, portraitBusinessState.value.membership))
watch(() => portraitGroupScope.value.group, group => { portraitGroupFilter.value = group; currentPortraitPage.value = 1 })
watch([selectedIndustryChain, () => portraitScopeMajors.value.map(major => `${major.sourceLevel}:${major.code}`).join('|')], () => {
  portraitGroupFilter.value = ''; portraitNodeFilter.value = ''; portraitMajorOnly.value = false; portraitSearchFieldOpen.value = false; currentPortraitPage.value = 1
})
const portraitBusinessGroups = computed(() => IndustryDomain.groups(portraitBusinessJobs.value, portraitBusinessState.value.membership))
const portraitEducationOptions = computed(() => [...new Set(portraitBusinessJobs.value.map(j => j.education).filter(Boolean))])
const portraitExperienceOptions = computed(() => [...new Set(portraitBusinessJobs.value.map(j => j.experience).filter(Boolean))])
const portraitJobGroup = (job: BusinessJob) => jobGroupsEnabled.value ? IndustryDomain.groupName(job, portraitBusinessState.value.membership) : ''
const selectedPortraitJobGroup = computed(() => {
  const job = portraitBusinessJobs.value.find(job => job.id === selectedPortraitJobId.value)
  return job ? portraitJobGroup(job) || '未分群' : '未分群'
})
const portraitCardTags = (job: BusinessJob) => IndustryDomain.portraitTags(job, portraitBusinessState.value.membership, jobGroupsEnabled.value)
const portraitDetailTags = (id: string) => {
  const job = portraitBusinessJobs.value.find(j => j.id === id)
  return job ? portraitCardTags(job) : []
}
const portraitJobMatch = (job: BusinessJob) => IndustryDomain.coverage(job, COURSE_NODES, portraitBusinessState.value.relations)
const handleIndustryBusinessAction = (detail: { action: string; group?: string; jobId?: string; majorOnly?: boolean }) => {
  if (detail.action === 'group-scope') {
    portraitMajorOnly.value = detail.majorOnly === true; portraitNodeFilter.value = ''; currentPortraitPage.value = 1
  }
  if (jobGroupsEnabled.value && detail.action === 'group-filter') {
    portraitGroupFilter.value = detail.group || ''; portraitNodeFilter.value = ''; currentPortraitPage.value = 1
  }
  if (detail.action === 'job' && detail.jobId) openPortraitJobDialog(detail.jobId)
  if (jobGroupsEnabled.value && detail.action === 'group' && detail.group) {
    closePortraitJobDialog()
    currentJobResearchMode.value = 'job'
    currentJobResearchTab.value = 'portrait'
    portraitNodeFilter.value = ''
    portraitMajorOnly.value = false
    portraitGroupFilter.value = detail.group
    portraitLevelFilter.value = '全部'
    portraitEducation.value = ''; portraitExperience.value = ''; portraitSalary.value = ''
    portraitSearchInput.value = ''; appliedPortraitSearchText.value = ''; portraitSearchFieldOpen.value = false
    currentPortraitPage.value = 1
    void nextTick(() => document.querySelector('.portrait-list-head')?.scrollIntoView({ block: 'start', behavior: 'smooth' }))
  }
}
const openPortraitGroupsForNode = (node: string) => {
  if (!jobGroupsEnabled.value) return
  const group = portraitBusinessGroups.value.find(g => g.nodes.includes(node))
  if (group) {
    handleIndustryBusinessAction({ action: 'group', group: group.name })
    portraitGroupFilter.value = ''; portraitNodeFilter.value = node
  }
}
const openIndustryNodeDetail = (node: (typeof industrySankeyNodesForView.value)[number]) => {
  if (!jobGroupsEnabled.value) return
  IndustryNodeDetail.open({ node, chain: selectedIndustryChain.value, jobs: portraitBusinessJobs.value, membership: portraitBusinessState.value.membership, companies: industryCompanyItems }, openPortraitGroupsForNode)
}
watch(jobGroupsEnabled, enabled => {
  if (!enabled) { portraitGroupFilter.value = ''; portraitNodeFilter.value = '' }
})
watch([portraitMajorOnly, portraitSearchField, portraitSort, portraitGroupFilter, portraitEducation, portraitExperience, portraitSalary, portraitNodeFilter], () => { currentPortraitPage.value = 1 })

const portraitJobDetails = computed(() =>
  PORTRAIT_JOB_PROFILES.map((job) => getPortraitJobDetail(job.id))
    .filter((job): job is NonNullable<typeof job> => Boolean(job))
)
const PORTRAIT_KPIS = computed(() => {
  const taskTotal = portraitJobDetails.value.reduce((sum, job) => sum + job.tasks.length, 0)
  const abilityTotal = portraitJobDetails.value.reduce(
    (sum, job) => sum + job.abilityGroups.reduce((groupSum, group) => groupSum + group.items.length, 0),
    0
  )
  const certificateTotal = portraitJobDetails.value.reduce((sum, job) => sum + job.certificates.length, 0)

  return [
    { label: '岗位', value: PORTRAIT_JOB_PROFILES.length, unit: '个', tone: 'blue' },
    { label: '典型工作任务', value: taskTotal, unit: '项', tone: 'green' },
    { label: '能力项', value: abilityTotal, unit: '项', tone: 'purple' },
    { label: '证书', value: certificateTotal, unit: '项', tone: 'orange' }
  ]
})
const researchSummaryClient = createResearchSummaryClient()
const activeResearchSummaryContext = computed(() => {
  let pageKey: string
  if (currentJobResearchMode.value === 'job') {
    pageKey = {
      portrait: 'job-portrait',
      demand: 'job-demand',
      forecast: 'job-forecast',
      analysis: 'job-forecast',
    }[currentJobResearchTab.value]
  } else if (currentJobIndustryTab.value === 'major') {
    pageKey = currentProfessionalAnalysisTab.value === 'map'
      ? 'professional-map'
      : 'professional-trend'
  } else {
    pageKey = {
      chain: 'industry-chain',
      region: 'industry-region',
      policy: 'industry-policy',
      company: 'industry-company',
    }[currentJobIndustryTab.value]
  }

  if (pageKey === 'industry-chain') {
    const aiData = aiIndustryChainData.value
    return buildResearchSummaryContext(pageKey, {
      subject: selectedIndustryChain.value,
      facts: isAiIndustryChain.value && aiData
        ? [
            { label: '产业企业', value: aiData.meta.companyCount, evidence: '当前产业企业资产库' },
            { label: '细分节点', value: aiData.meta.nodeCount, evidence: '覆盖上游、中游、下游' },
            { label: '产业阶段', value: aiData.meta.stageCount, evidence: '上游、中游、下游' },
          ]
        : NATIONAL_INDUSTRY_CHAIN_METRICS.summaryMetrics.map((item) => ({
            label: item.label,
            value: item.value,
            evidence: item.note,
          })),
      groups: [
        ...(isAiIndustryChain.value && aiData
          ? [{
              name: '产业阶段',
              items: aiData.stages.map((stage) => ({
                name: stage.label,
                stage: stage.key,
                enterpriseCount: stage.companyCount,
                nodeCount: stage.nodeCount,
                description: stage.name,
              })),
            }]
          : []),
        {
          name: '产业节点',
          items: isAiIndustryChain.value
            ? ['upstream', 'midstream', 'downstream'].flatMap((stage) => (aiData?.nodes ?? [])
                .filter((node) => node.stage === stage)
                .sort((left, right) => right.companyCount - left.companyCount)
                .slice(0, 4)
                .map((node) => ({
                  name: node.name,
                  stage: node.stage,
                  enterpriseCount: node.companyCount,
                  source: node.source,
                })))
            : industrySankeyNodes,
        },
      ],
      constraints: isAiIndustryChain.value
        ? ['数据治理与统计口径只用于限定证据边界，不得写入产业结论。']
        : [],
    })
  }

  if (pageKey === 'industry-region') {
    const drillSubject = [
      selectedIndustryChain.value,
      selectedIndustryMapProvince.value,
      selectedIndustryMapCity.value,
      selectedIndustryMapDistrict.value,
    ].filter(Boolean).join(' / ')
    return buildResearchSummaryContext(pageKey, {
      subject: drillSubject,
      facts: [
        {
          label: '覆盖省份',
          value: isAiIndustryChain.value ? aiIndustryChainData.value?.provinces.length ?? 0 : 31,
          evidence: '当前页面省域样本',
        },
        {
          label: '覆盖城市',
          value: isAiIndustryChain.value ? aiIndustryKeyCityCount.value : 22,
          evidence: '当前页面城市样本',
        },
        {
          label: '企业样本',
          value: isAiIndustryChain.value ? aiIndustryChainData.value?.meta.companyCount ?? 0 : 12680,
          evidence: isAiIndustryChain.value ? '人工智能去重企业' : '智能建造相关企业',
        },
      ],
      groups: [
        { name: '区域排名', items: activeIndustryRegionDrillRankItems.value },
        { name: '合作方向', items: activeIndustryRegionCards.value },
      ],
    })
  }

  if (pageKey === 'industry-policy') {
    const policies = industryPoliciesForSelectedChain.value
    const latestPolicy = [...policies].sort((left, right) => right.publishDate.localeCompare(left.publishDate))[0]
    return buildResearchSummaryContext(pageKey, {
      subject: activeIndustryPolicyChain.value,
      facts: [
        { label: '政策数量', value: policies.length, evidence: '当前产业链全部政策' },
        { label: '政策层级', value: industryPolicyLevelOptions.value.length, evidence: industryPolicyLevelOptions.value.join('、') },
        { label: '最新发布日期', value: latestPolicy?.publishDate ?? '暂无', evidence: latestPolicy?.title ?? '当前页面暂无政策' },
      ],
      groups: [{
        name: '政策条目',
        items: policies.map((policy) => ({
          title: policy.title,
          level: policy.level,
          publishDate: policy.publishDate,
          summary: policy.summary || policy.desc,
          impact: policy.impact,
        })),
      }],
    })
  }

  if (pageKey === 'industry-company') {
    const aiData = aiIndustryChainData.value
    const segment = activeIndustryCompanySegment.value
    const aiCompanies = segment.key === 'ai' ? aiData?.companies ?? [] : []
    const standardCompanies = segment.key === 'ai'
      ? []
      : industryCompanyItems.filter((company) => {
        const blob = industryCompanySearchBlob(company)
        return segment.keywords.some((keyword) => blob.includes(keyword.toLowerCase()))
      })
    const representativeCompanies = segment.key === 'ai'
      ? aiCompanies.slice(0, 12).map((company) => ({
          name: company.name || company.creditCode,
          stages: company.stages,
          sources: company.sources,
          nodeNames: company.nodeNames,
          province: company.province,
        }))
      : standardCompanies.slice(0, 12)
    const currentCompanyCount = segment.key === 'ai' ? aiCompanies.length : standardCompanies.length
    return buildResearchSummaryContext(pageKey, {
      subject: segment.label,
      facts: [
        {
          label: '企业库总量',
          value: segment.key === 'ai' ? aiData?.meta.companyCount ?? 0 : industryCompanyItems.length,
          evidence: '当前页面企业资产数',
        },
        { label: '当前分类企业', value: currentCompanyCount, evidence: '不受搜索框和分页影响' },
        { label: '产业分类', value: segment.label, evidence: '当前选中的企业库分类' },
      ],
      groups: [{
        name: '代表企业',
        items: representativeCompanies,
      }],
      constraints: segment.key === 'ai'
        ? ['同一企业的多来源、多阶段和多节点关系合并展示，不得重复计算企业资产。']
        : [],
    })
  }

  if (pageKey === 'professional-map') {
    return buildResearchSummaryContext(pageKey, {
      subject: '智能建造工程专业',
      facts: [
        { label: '覆盖省份', value: professionalProvinceRanks.length, evidence: '当前专业布点排名样本' },
        { label: '布点最多省份', value: professionalProvinceRanks[0]?.province ?? '暂无', evidence: `${professionalProvinceRanks[0]?.count ?? 0}所` },
        { label: '区域匹配样本', value: professionalMatchRegions.length, evidence: '产业份额与专业份额对比' },
      ],
      groups: [
        { name: '省份布点', items: professionalProvinceRanks },
        { name: '区域匹配', items: professionalMatchRegions },
        { name: '代表院校', items: professionalSchoolRows },
      ],
    })
  }

  if (pageKey === 'professional-trend') {
    return buildResearchSummaryContext(pageKey, {
      subject: '智能建造工程专业',
      facts: professionalTrendKpis.map((item) => ({
        label: item.label,
        value: `${item.value}${item.unit}`,
        evidence: item.change,
      })),
      groups: [
        {
          name: '历年开设',
          items: professionalTrendYears.map((year, index) => ({
            year,
            count: professionalTrendSchoolCounts[index],
          })),
        },
        { name: '新增撤销', items: professionalTrendDeltaRows },
        { name: '招生毕业', items: professionalEnrollmentRows },
      ],
    })
  }

  if (pageKey === 'job-portrait') {
    return buildResearchSummaryContext(pageKey, {
      subject: '智能建造工程岗位画像',
      facts: PORTRAIT_KPIS.value.map((item) => ({
        label: item.label,
        value: `${item.value}${item.unit}`,
        evidence: '当前岗位画像库统计',
      })),
      groups: [{
        name: '代表岗位',
        items: portraitJobDetails.value.map((job) => ({
          name: job.name,
          demand: job.demand,
          salary: `${job.salary}${job.salaryUnit}`,
          taskCount: job.tasks.length,
          abilityCount: job.abilityGroups.reduce((total, group) => total + group.items.length, 0),
          certificateCount: job.certificates.length,
        })),
      }],
    })
  }

  if (pageKey === 'job-demand') {
    return buildResearchSummaryContext(pageKey, {
      subject: '智能建造工程岗位群',
      facts: DEMAND_KPIS.map((item) => ({
        label: item.label,
        value: item.value,
        evidence: `变化 ${item.trend}`,
      })),
      groups: [
        { name: '热门岗位', items: DEMAND_JOB_ROWS },
        { name: '高频技能', items: DEMAND_SKILL_BARS },
        { name: '近12月趋势', items: DEMAND_TREND },
      ],
    })
  }

  return buildResearchSummaryContext('job-forecast', {
    subject: '智能建造工程岗位群',
    facts: [
      { label: '技术方向', value: FORECAST_DIRECTIONS.length, evidence: '当前新技术方向总数' },
      { label: '新岗位', value: FORECAST_NEW_JOBS.length, evidence: '当前预测岗位总数' },
      { label: '高紧缺岗位', value: FORECAST_NEW_JOBS.filter((job) => job.urgency === '高').length, evidence: '按页面紧缺度统计' },
    ],
    groups: [
      { name: '技术方向', items: FORECAST_DIRECTIONS },
      { name: '新岗位', items: FORECAST_NEW_JOBS },
      { name: '课程映射', items: FORECAST_TRAINING_TABLE },
    ],
  })
})
const activeResearchSummary = ref(buildFallbackResearchSummary(activeResearchSummaryContext.value))
const researchSummaryLoading = ref(false)
let researchSummaryRequestId = 0
let researchSummaryController: AbortController | null = null

watch(
  [activeResearchSummaryContext, industryResearchDemoInitialized],
  async ([context, initialized]) => {
    const requestId = ++researchSummaryRequestId
    researchSummaryController?.abort()
    researchSummaryController = new AbortController()
    activeResearchSummary.value = buildFallbackResearchSummary(context)

    const allowNetwork = initialized
      && typeof window !== 'undefined'
      && window.location.protocol !== 'file:'
    researchSummaryLoading.value = allowNetwork
    const result = await researchSummaryClient.summarize(context, {
      signal: researchSummaryController.signal,
      allowNetwork,
    })

    if (requestId === researchSummaryRequestId) {
      activeResearchSummary.value = result
      researchSummaryLoading.value = false
    }
  },
  { immediate: true, deep: true },
)

onBeforeUnmount(() => researchSummaryController?.abort())
const demandSkillHeatTone = (value: number) => {
  if (value >= 90) return 'xl blue'
  if (value >= 84) return 'lg cyan'
  if (value >= 76) return 'md purple'
  return 'sm green'
}
const filteredPortraitJobs = computed(() => IndustryDomain.filterJobs(jobGroupsEnabled.value || portraitMajorOnly.value ? portraitGroupScope.value.jobs : portraitBusinessJobs.value, {
  groupsEnabled: jobGroupsEnabled.value,
  node: jobGroupsEnabled.value ? portraitNodeFilter.value : '',
  name: portraitSearchField.value === 'name' ? appliedPortraitSearchText.value : '',
  region: portraitSearchField.value === 'region' ? appliedPortraitSearchText.value : '',
  level: portraitLevelFilter.value, group: jobGroupsEnabled.value ? portraitGroupScope.value.group : '',
  sort: portraitSort.value, education: portraitEducation.value, experience: portraitExperience.value, salary: portraitSalary.value
}, portraitBusinessState.value, COURSE_NODES))
const portraitPageCount = computed(() => Math.max(1, Math.ceil(filteredPortraitJobs.value.length / portraitPageSize)))
const paginatedPortraitJobs = computed(() => {
  const start = (currentPortraitPage.value - 1) * portraitPageSize
  return filteredPortraitJobs.value.slice(start, start + portraitPageSize)
})
const portraitPageNumbers = computed(() =>
  Array.from({ length: portraitPageCount.value }, (_, index) => index + 1)
)
const searchPortraitJobs = () => {
  appliedPortraitSearchText.value = portraitSearchInput.value.trim()
  currentPortraitPage.value = 1
}
const applyPortraitLevelFilter = () => {
  currentPortraitPage.value = 1
}
const filteredJobCandidates = computed(() => {
  const keyword = addJobSearch.value.trim().toLowerCase()
  if (!keyword) return RESEARCH_JOB_CANDIDATES

  return RESEARCH_JOB_CANDIDATES.filter((candidate) =>
    [
      candidate.name,
      candidate.groupName,
      candidate.occupation,
      candidate.occupationCode,
      candidate.industryNode,
      candidate.chain,
      ...candidate.keywords
    ]
      .join(' ')
      .toLowerCase()
      .includes(keyword)
  )
})
const selectedAddCount = computed(
  () => selectedCandidateIds.value.filter((id) => !existingJobIds.value.has(id)).length
)
const activeTalentSubsystemMeta = computed(() =>
  talentSubsystemItems.find((item) => item.key === activeTalentSubsystem.value)
)
const filteredResearchPlanResults = computed(() => {
  const keywordTokens = researchSearchForm.value.keyword.trim().toLowerCase().split(/\s+/).filter(Boolean)
  const school = researchSearchForm.value.school.trim().toLowerCase()
  const major = researchSearchForm.value.major.trim().toLowerCase()
  const year = researchSearchForm.value.year.trim()

  return researchLibraryPlans.filter((plan) => {
    const haystack = `${plan.name} ${plan.school} ${plan.major} ${plan.year} ${plan.type} ${plan.summary} ${plan.keywords?.join(' ') ?? ''} ${plan.tags?.join(' ') ?? ''}`.toLowerCase()
    return keywordTokens.every((token) => haystack.includes(token))
      && (!school || plan.school.toLowerCase().includes(school))
      && (!major || plan.major.toLowerCase().includes(major))
      && (!year || plan.year === year)
  })
})
const researchResultPageCount = computed(() => Math.max(1, Math.ceil(filteredResearchPlanResults.value.length / researchResultPageSize)))
const paginatedResearchPlanResults = computed(() => {
  const start = (researchResultPage.value - 1) * researchResultPageSize
  return filteredResearchPlanResults.value.slice(start, start + researchResultPageSize)
})
watch(researchSearchForm, () => { researchResultPage.value = 1 }, { deep: true })
const changeResearchResultPage = (page: number) => {
  researchResultPage.value = Math.max(1, Math.min(page, researchResultPageCount.value))
  resetResearchScroll()
}
const selectedResearchPlan = computed(() =>
  researchLibraryPlans.find((plan) => plan.id === selectedResearchPlanId.value)
)
const selectedCompareSystemPlan = computed(() =>
  researchPlanResults.find((plan) => plan.id === selectedCompareSystemPlanId.value) ?? researchPlanResults[0]
)
const compareTargetPlanName = computed(() =>
  compareTargetMode.value === 'system'
    ? selectedCompareSystemPlan.value.name
    : compareTargetFileName.value
)
const activeCompareModule = computed(() =>
  compareModules.find((module) => module.name === activeCompareModuleName.value) ?? compareModules[0]
)
const activeCompareEditorContent = computed({
  get: () =>
    compareEditorContents.value[activeCompareModuleName.value]
      ?? buildCompareEditorDraft(activeCompareModule.value)
      ?? compareEditorSeed,
  set: (value: string) => {
    compareEditorContents.value = {
      ...compareEditorContents.value,
      [activeCompareModuleName.value]: value
    }
  }
})
const courseRolePermissionRenderRows = computed(() => {
  return courseRolePermissionRows.map((row, index) => {
    const previous = courseRolePermissionRows[index - 1]
    const showFirstMenu = !previous || previous.firstMenu !== row.firstMenu
    if (!showFirstMenu) {
      return {
        ...row,
        showFirstMenu: false,
        firstMenuRowspan: 0
      }
    }

    let firstMenuRowspan = 1
    for (let i = index + 1; i < courseRolePermissionRows.length; i += 1) {
      if (courseRolePermissionRows[i].firstMenu !== row.firstMenu) break
      firstMenuRowspan += 1
    }
    return {
      ...row,
      showFirstMenu: true,
      firstMenuRowspan
    }
  })
})
const coursePermissionTextMap: Record<CoursePermissionType, string> = {
  all: '全部',
  check: '✓',
  none: '—'
}
const coursePermissionText = (type: CoursePermissionType) => coursePermissionTextMap[type]
const graphLayout = computed(() => buildGraphLayout({
  jobs: jobCardsForBuild.value,
  getCourseIds: courseIdsForJob,
  chains: industryChainsForBuild.value,
  industries: industryNodesForBuild.value,
  chainRelations: industryChainRelationsForBuild.value,
  jobIndustryRelations: jobIndustryRelationsForBuild.value,
  courses: COURSE_NODES,
}))
const resultsPortalGraphLayout = computed(() => buildGraphLayout({
  jobs: JOB_CARDS,
  getCourseIds: defaultCourseIdsForJob,
  chains: industryChainsForBuild.value,
  industries: industryNodesForBuild.value,
  chainRelations: industryChainRelationsForBuild.value,
  jobIndustryRelations: jobIndustryRelationsForBuild.value,
  courses: COURSE_NODES,
}))
const graphLineViewBox = computed(() => `0 0 ${graphLineBox.value.width} ${graphLineBox.value.height}`)
const resultsPortalGraphLineViewBox = computed(
  () => `0 0 ${resultsPortalGraphLineBox.value.width} ${resultsPortalGraphLineBox.value.height}`
)
const resultsPortalHeroMetrics = computed(() => {
  const linkedAgentCount = talentCourses.filter((course) => course[2]).length

  return [
    { label: '专业课程数', value: talentCourses.length, basis: '当前课程档案条目数，待核验' },
    { label: '知识点数', value: Math.round(talentCourses.length * 2.5), basis: '按课程数 × 2.5 测算，待核验' },
    { label: 'AI工具数', value: Math.max(6, Math.round(linkedAgentCount / 3)), basis: '按关联记录数 ÷ 3 测算，下限 6，待核验' },
    { label: '智能体数', value: linkedAgentCount, basis: '课程关联记录数，尚未按智能体去重，待核验' },
    { label: '资源数', value: Math.round(talentCourses.length * 0.65), basis: '按课程数 × 0.65 测算，待核验' }
  ]
})
const resultsPortalJobCards = computed(() =>
  JOB_CARDS.map((job, index) => {
    const industry = INDUSTRY_NODES.find((item) => item.id === job.industryNodeId)
    const chain = INDUSTRY_CHAINS.find((item) => item.id === industry?.chainId)
    const detail = getJobDetail(job.id)
    const courseCount = defaultCourseIdsForJob(job.id).length
    const matchRate = Math.min(94, 76 + Math.round((job.taskCount + job.abilityCount + courseCount * 2) / 4) + (index % 3))

    return {
      ...job,
      chainName: chain?.name ?? '智能建造产业链',
      industryName: industry?.name ?? 'BIM协同设计与算量平台',
      salaryRange: detail.salaryRange,
      education: detail.education,
      courseCount,
      matchRate,
      summary: `${jobGroupsEnabled.value ? job.groupName : job.name}覆盖${industry?.name ?? '智能建造工程场景'}方向，适合沉淀为专业岗位能力与课程映射卡片。`
    }
  })
)
const activeResultsPortalJobCard = computed(
  () => resultsPortalJobCards.value[activeResultsPortalJobCardIndex.value] ?? resultsPortalJobCards.value[0]
)
const openDesignGraphFrameSrc = computed(() =>
  buildOpenDesignGraphFrameSrc(activeResultsPortalJobCard.value?.id)
)
const showResultsPortalJobCard = (index: number) => {
  const total = resultsPortalJobCards.value.length
  if (total === 0) return
  activeResultsPortalJobCardIndex.value = (index + total) % total
}
const focusResultsPortalJobCard = (jobId: string) => {
  const index = resultsPortalJobCards.value.findIndex((job) => job.id === jobId)
  if (index >= 0) activeResultsPortalJobCardIndex.value = index
}
const studentCareerAgentPrompts = studentCareerPlanData.prompts
const studentCurrentCourse = computed(() =>
  studentCareerPlanData.semesters.flatMap((semester) => semester.courses).find((course) => course.agent)
    ?? studentCareerPlanData.semesters[0]?.courses[0]
)
const studentCareerJobs = computed(() =>
  studentCareerPlanData.jobs.map((job) => ({
    id: job.name,
    name: job.name,
    meta: job.meta,
    skills: job.skills
  }))
)
const getSemesterSortValue = (semester: string) => {
  const match = semester.match(/\d+/)
  return match ? Number(match[0]) : 99
}
const createStudentCourseCard = (course: StudentPlanCourse, semester: string, index: number): StudentCourseCard => ({
  code: course.code,
  name: course.name,
  agent: course.agent,
  credits: course.credits,
  type: course.type,
  semester,
  target: course.target,
  tone: course.agent ? 'active' : index % 3 === 0 ? 'cyan' : 'muted',
  prerequisites: course.prerequisite
})
const studentSemesterCourseGroups = computed(() => {
  return studentCareerPlanData.semesters
    .slice()
    .sort((first, second) => getSemesterSortValue(first.name) - getSemesterSortValue(second.name))
    .map((semester) => ({
      semester: semester.name,
      courses: semester.courses.map((course, index) => createStudentCourseCard(course, semester.name, index))
    }))
})
const selectedGraphJob = computed(() =>
  [...jobCardsForBuild.value, ...JOB_CARDS].find((job) => job.id === selectedGraphJobId.value)
)
const selectedGraphAbilityTitle = computed(() => `「${selectedGraphJob.value?.name ?? '岗位'}岗位」岗位能力图谱`)
const selectedGraphIndustry = computed(() =>
  industryNodesForBuild.value.find((industry) => industry.id === selectedGraphJob.value?.industryNodeId)
)
const selectedGraphChain = computed(() =>
  industryChainsForBuild.value.find((chain) => chain.id === selectedGraphIndustry.value?.chainId)
)
const selectedGraphIndustryJobs = computed(() => {
  const industryId = selectedGraphIndustry.value?.id
  if (!industryId) return []

  return (isResultsPortal ? JOB_CARDS : jobCardsForBuild.value).filter(
    (job) => job.industryNodeId === industryId
  )
})
const selectedGraphIndustryCourseCount = computed(() => {
  const courseIds = new Set<string>()
  for (const job of selectedGraphIndustryJobs.value) {
    const ids = isResultsPortal ? defaultCourseIdsForJob(job.id) : courseIdsForJob(job.id)
    ids.forEach((id) => courseIds.add(id))
  }
  return courseIds.size
})
const selectedGraphJobDetail = computed(() => jobDetailForId(selectedGraphJobId.value))
const activeGraphAbilityNames = computed(() => new Set(selectedGraphJobDetail.value.abilities.map((ability) => ability.name)))
const graphAbilityGroups = computed(() =>
  abilityCategories.map((category) => ({
    category,
    abilities: selectedGraphJobDetail.value.abilities.filter((ability) => ability.category === category)
  }))
)
const activeGraphKeys = computed(() => {
  if (!hoverKey.value) return new Set<string>()
  const keys = new Set<string>([hoverKey.value])
  const layout = isResultsPortal ? resultsPortalGraphLayout.value : graphLayout.value
  for (const link of layout.links) {
    if (link.keys.includes(hoverKey.value)) {
      link.keys.forEach((key) => keys.add(key))
    }
  }
  return keys
})
const activeGraphLinkKeys = computed(() => {
  if (!hoverKey.value) return new Set<string>()

  const layout = isResultsPortal ? resultsPortalGraphLayout.value : graphLayout.value
  const keys = activeGraphKeys.value
  return new Set(
    layout.links
      .filter(
        (link) =>
          link.keys.includes(hoverKey.value) ||
          (keys.has(link.fromKey) && keys.has(link.toKey))
      )
      .map((link) => link.key)
  )
})
const activeAbilityNames = computed(() => new Set(selectedJobDetail.value.abilities.map((ability) => ability.name)))
const groupedAbilities = computed(() =>
  abilityCategories.map((category) => ({
    category,
    abilities: selectedJobDetail.value.abilities.filter((ability) => ability.category === category)
  }))
)
const radarGridPolygons = computed(() => [0.25, 0.5, 0.75, 1].map((level) => radarPoints(level)))
const radarPolygon = computed(() => radarPoints(1, selectedJobDetail.value.suitability.map((item) => item.score / 100)))
const radarAxes = computed(() =>
  selectedJobDetail.value.suitability.map((_, index) => ({
    x1: 150,
    y1: 150,
    ...radarPoint(index, 1)
  }))
)
const portraitRadarLabels = ['知识基础', '工程实践', '工具平台', '业务场景', '交付协作']

const isGraphActive = (key: string) => hoverKey.value !== '' && activeGraphKeys.value.has(key)
const isGraphDimmed = (key: string) => hoverKey.value !== '' && !activeGraphKeys.value.has(key)
const graphNodeStyle = (left: number, width: number, top: number) => ({
  left: `${left}%`,
  width: `${width}%`,
  top: `${top}%`
})
const graphGroupStyle = (left: number, width: number, top: number, height: number) => ({
  left: `${left}%`,
  width: `${width}%`,
  top: `${top}%`,
  height: `${height}%`
})
const graphLinkPath = (fromX: number, fromY: number, toX: number, toY: number, curve = 0) => {
  const handle = Math.max(34, Math.min(96, Math.abs(toX - fromX) * 0.48))
  return `M ${fromX} ${fromY} C ${fromX + handle} ${fromY + curve}, ${toX - handle} ${toY - curve}, ${toX} ${toY}`
}
const measureGraphLinks = (root: HTMLElement, links: GraphLayoutLink[]) => {
  const rootRect = root.getBoundingClientRect()
  if (rootRect.width === 0 || rootRect.height === 0) {
    return { box: { width: 1, height: 1 }, links: [] as GraphMeasuredLink[] }
  }

  const nodeByKey = new Map(
    Array.from(root.querySelectorAll<HTMLElement>('[data-graph-key]')).map((element) => [
      element.dataset.graphKey ?? '',
      element
    ])
  )
  const measuredLinks = links.flatMap((link) => {
    const fromElement = nodeByKey.get(link.fromKey)
    const toElement = nodeByKey.get(link.toKey)
    if (!fromElement || !toElement) return []

    const fromRect = fromElement.getBoundingClientRect()
    const toRect = toElement.getBoundingClientRect()
    const fromX = fromRect.right - rootRect.left
    const fromY = fromRect.top + fromRect.height / 2 - rootRect.top
    const toX = toRect.left - rootRect.left
    const toY = toRect.top + toRect.height / 2 - rootRect.top
    return [{
      ...link,
      d: graphLinkPath(fromX, fromY, toX, toY, link.curve)
    }]
  })

  return {
    box: { width: rootRect.width, height: rootRect.height },
    links: measuredLinks
  }
}
const measureGraphAbilityLinks = (root: HTMLElement) => {
  const rootRect = root.getBoundingClientRect()
  if (rootRect.width === 0 || rootRect.height === 0) {
    return { box: { width: 1, height: 1 }, links: [] as Array<{ key: string; d: string; active?: boolean }> }
  }

  const fromX = 0
  const fromY = rootRect.height / 2
  const activeNames = activeGraphAbilityNames.value
  const links = Array.from(root.querySelectorAll<HTMLElement>('[data-graph-map-ability]'))
    .filter((element) => activeNames.has(element.dataset.graphMapAbility ?? ''))
    .map((element) => {
      const rect = element.getBoundingClientRect()
      const toX = rect.left - rootRect.left
      const toY = rect.top + rect.height / 2 - rootRect.top
      const midX = (fromX + toX) / 2
      return {
        key: `ability-${element.dataset.graphMapAbility}`,
        d: `M ${fromX} ${fromY} C ${midX} ${fromY}, ${midX} ${toY}, ${toX} ${toY}`,
        active: true
      }
    })

  return {
    box: { width: rootRect.width, height: rootRect.height },
    links
  }
}
const updateGraphLines = async () => {
  await nextTick()
  if (typeof window === 'undefined') return

  await new Promise<void>((resolve) => window.requestAnimationFrame(() => resolve()))

  if (graphCanvasRef.value) {
    const measured = measureGraphLinks(graphCanvasRef.value, graphLayout.value.links)
    graphLineBox.value = measured.box
    graphMeasuredLinks.value = measured.links
  } else {
    graphMeasuredLinks.value = []
  }

  if (resultsGraphCanvasRef.value) {
    const measured = measureGraphLinks(resultsGraphCanvasRef.value, resultsPortalGraphLayout.value.links)
    resultsPortalGraphLineBox.value = measured.box
    resultsPortalGraphMeasuredLinks.value = measured.links
  } else {
    resultsPortalGraphMeasuredLinks.value = []
  }
}
const updateGraphAbilityLines = async () => {
  await nextTick()
  if (typeof window === 'undefined') return

  await new Promise<void>((resolve) => window.requestAnimationFrame(() => resolve()))

  if (graphAbilityMapRef.value) {
    const measured = measureGraphAbilityLinks(graphAbilityMapRef.value)
    graphAbilityMapBox.value = measured.box
    graphAbilityLinePaths.value = measured.links
  } else {
    graphAbilityLinePaths.value = []
  }

  if (resultsGraphAbilityMapRef.value) {
    const measured = measureGraphAbilityLinks(resultsGraphAbilityMapRef.value)
    resultsGraphAbilityMapBox.value = measured.box
    resultsGraphAbilityLinePaths.value = measured.links
  } else {
    resultsGraphAbilityLinePaths.value = []
  }
}
const graphModeKey = computed(() => selectedGraphJobId.value ? `ability-${selectedGraphJobId.value}` : 'industry')
const refreshGraphModeLines = () => {
  if (selectedGraphJobId.value) {
    updateGraphAbilityLines()
  } else {
    updateGraphLines()
  }
}
const scrollResultsPortalGraphIntoView = async () => {
  await nextTick()
  if (typeof window === 'undefined') return

  window.requestAnimationFrame(() => {
    resultsPortalGraphRef.value?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  })
}
const openDesignGraphFullscreen = () => {
  const shell = openDesignGraphShellRef.value
  if (!shell?.requestFullscreen) return
  shell.requestFullscreen().catch(() => {})
}
const openGraphAbility = (jobId: string, shouldScroll = false) => {
  focusResultsPortalJobCard(jobId)
  selectedGraphJobId.value = jobId
  hoverKey.value = ''
  updateGraphAbilityLines()
  if (shouldScroll) scrollResultsPortalGraphIntoView()
}
const closeGraphAbility = () => {
  selectedGraphJobId.value = ''
  updateGraphLines()
}
function radarPoint(index: number, value = 1) {
  const total = selectedJobDetail.value.suitability.length
  const angle = (-90 + (360 / total) * index) * (Math.PI / 180)
  const radius = 96 * value
  return {
    x: 150 + Math.cos(angle) * radius,
    y: 150 + Math.sin(angle) * radius
  }
}
function radarPoints(level: number, values?: number[]) {
  return selectedJobDetail.value.suitability
    .map((_, index) => {
      const point = radarPoint(index, values ? values[index] : level)
      return `${point.x},${point.y}`
    })
    .join(' ')
}
function portraitRadarPoint(index: number, total: number, value = 1) {
  const angle = (-90 + (360 / total) * index) * (Math.PI / 180)
  const radius = 92 * value
  return {
    x: 140 + Math.cos(angle) * radius,
    y: 140 + Math.sin(angle) * radius
  }
}
function portraitRadarPoints(values: number[]) {
  return values
    .map((value, index) => {
      const point = portraitRadarPoint(index, values.length, value / 100)
      return `${point.x},${point.y}`
    })
    .join(' ')
}
function portraitRadarGridPoints(level: number) {
  return portraitRadarLabels
    .map((_, index) => {
      const point = portraitRadarPoint(index, portraitRadarLabels.length, level)
      return `${point.x},${point.y}`
    })
    .join(' ')
}
const radarLabelStyle = (index: number) => {
  const point = radarPoint(index, 1.24)
  return {
    left: `${(point.x / 300) * 100}%`,
    top: `${(point.y / 300) * 100}%`
  }
}
const portraitRadarLabelStyle = (index: number) => {
  const point = portraitRadarPoint(index, portraitRadarLabels.length, 1.22)
  return {
    left: `${(point.x / 280) * 100}%`,
    top: `${(point.y / 280) * 100}%`
  }
}
const openJobDetail = (jobId: string) => {
  selectedJobId.value = jobId
  activeDetailTab.value = 'basic'
}
const openPortraitJobDialog = (jobId: string) => {
  selectedPortraitJobId.value = jobId
  void nextTick(() => document.querySelector('.portrait-detail-body')?.scrollTo({ top: 0 }))
  selectedCertificateId.value = ''
  selectedCompanyId.value = ''
}
const industryResearchCmsInitializationUrl = () => globalThis.IndustryCmsBridge.cmsUrl('智能建造工程专业')
const openIndustryResearchCmsInitialization = () => {
  openStandaloneView(industryResearchCmsInitializationUrl())
}
const openPortraitCompetencyMap = (jobId: string) => {
  portraitCompetencyFocusOrigin = document.activeElement instanceof HTMLElement ? document.activeElement : null
  resetPortraitCompetencySelection()
  portraitCompetencyCompactMode.value = true
  portraitCompetencyTheme.value = 'light'
  portraitCompetencyExportStatus.value = ''
  portraitCompetencyDialogJobId.value = jobId
  void nextTick(() => portraitCompetencyContainer.value?.querySelector<HTMLElement>('.competency-dialog-close')?.focus({ preventScroll: true }))
}
const closePortraitCompetencyMap = () => {
  portraitCompetencyDialogJobId.value = ''
  void nextTick(() => portraitCompetencyFocusOrigin?.isConnected && portraitCompetencyFocusOrigin.focus({ preventScroll: true }))
}
const handlePortraitCompetencyDialogKeydown = (event: KeyboardEvent) => {
  if (event.key === 'Escape' && !event.defaultPrevented) {
    event.preventDefault()
    event.stopPropagation()
    closePortraitCompetencyMap()
    return
  }
  if (event.key !== 'Tab') return
  const focusable = Array.from(portraitCompetencyContainer.value?.querySelectorAll<HTMLElement>('button:not(:disabled), input, [tabindex="0"]') ?? []).filter(element => element.getClientRects().length && !element.closest('[hidden]'))
  const first = focusable[0], last = focusable[focusable.length - 1]
  if (!first || !last) return
  if (event.shiftKey && (document.activeElement === first || !portraitCompetencyContainer.value?.contains(document.activeElement))) {
    event.preventDefault(); last.focus()
  } else if (!event.shiftKey && (document.activeElement === last || !portraitCompetencyContainer.value?.contains(document.activeElement))) {
    event.preventDefault(); first.focus()
  }
}
const handlePortraitCompetencyGraphClick = (event: MouseEvent) => {
  if (!(event.target instanceof Element)) return
  const task = event.target.closest<HTMLElement>('[data-competency-task-index]')
  const ability = event.target.closest<HTMLElement>('[data-competency-ability]')
  if (task) selectPortraitCompetencyTask(Number(task.dataset.competencyTaskIndex))
  else if (ability) selectPortraitCompetencyAbility(ability.dataset.competencyAbility || '')
  const selector = task ? '[data-competency-task-index]' : '[data-competency-ability]'
  const value = task?.dataset.competencyTaskIndex ?? ability?.dataset.competencyAbility
  if (value !== undefined) void nextTick(() => {
    Array.from(portraitCompetencyContainer.value?.querySelectorAll<HTMLElement>(selector) ?? [])
      .find(element => (task ? element.dataset.competencyTaskIndex : element.dataset.competencyAbility) === value)
      ?.focus({ preventScroll: true })
  })
}
const openPortraitRawJobsDialog = () => {
  portraitRawJobsMode.value = 'compare'
  portraitRawJobsSource.value = '全部'
  portraitRawJobsDialogOpen.value = true
}
const closePortraitRawJobsDialog = () => {
  portraitRawJobsDialogOpen.value = false
}
const portraitRawJobsPayload = computed(() => {
  const detail = selectedPortraitJobDetail.value
  const api = (globalThis as { PortraitRawJobs?: { getPortraitRawJobsData: (job: unknown) => { meta: { period: string; scope: string; sources: string }; sources: string[]; samples: Array<{ sampleId: string; title: string; company: string; city: string; salary: string; experience: string; education: string; source: string; publishDate: string; rawResponsibilities: string[]; rawRequirements: string[]; aiSummary: string; aiMappedAbilities: string[] }> } } }).PortraitRawJobs
  if (!detail || !api) return null
  return api.getPortraitRawJobsData(detail)
})
const filteredPortraitRawJobs = computed(() => {
  const payload = portraitRawJobsPayload.value
  if (!payload) return []
  return portraitRawJobsSource.value === '全部'
    ? payload.samples
    : payload.samples.filter((item) => item.source === portraitRawJobsSource.value)
})
const closePortraitJobDialog = () => {
  portraitRawJobsDialogOpen.value = false
  portraitCompetencyDialogJobId.value = ''
  selectedPortraitJobId.value = ''
  selectedCertificateId.value = ''
  selectedCompanyId.value = ''
}
const openCertificateDialog = (certificateId: string) => {
  selectedCertificateId.value = certificateId
}
const closeCertificateDialog = () => {
  selectedCertificateId.value = ''
}
const openCompanyDialog = (companyId: string) => {
  selectedCompanyId.value = companyId
}
const closeCompanyDialog = () => {
  selectedCompanyId.value = ''
}
const openNationalIndustryMetricDialog = (label: string, event?: Event) => {
  aiCompanyMetricDialogOpen.value = false
  selectedNationalIndustryMetricLabel.value = label
  nationalIndustryMetricTrigger.value = event?.currentTarget instanceof HTMLElement
    ? event.currentTarget
    : null
}
const openAiCompanyMetricDialog = (event?: Event) => {
  if (!aiCompanyMetricDialog.value) return
  selectedNationalIndustryMetricLabel.value = ''
  aiCompanyMetricDialogOpen.value = true
  nationalIndustryMetricTrigger.value = event?.currentTarget instanceof HTMLElement
    ? event.currentTarget
    : null
}
const closeNationalIndustryMetricDialog = () => {
  selectedNationalIndustryMetricLabel.value = ''
  aiCompanyMetricDialogOpen.value = false
  requestAnimationFrame(() => nationalIndustryMetricTrigger.value?.focus())
}
const selectPortraitCompetencyTask = (index: number) => {
  activePortraitCompetencyAbilityName.value = ''
  activePortraitCompetencyTaskIndex.value = activePortraitCompetencyTaskIndex.value === index ? -1 : index
}
const togglePortraitCompetencyTheme = () => {
  portraitCompetencyTheme.value = portraitCompetencyState.nextTheme(portraitCompetencyTheme.value)
}
const exportPortraitCompetencyMap = async () => {
  if (portraitCompetencyExporting.value) return
  portraitCompetencyExporting.value = true
  portraitCompetencyExportStatus.value = '正在生成完整图谱图片…'
  try {
    const exporter = (globalThis as typeof globalThis & {
      PortraitCompetencyMapExport: { exportPng: (options: { graph: PortraitCompetencyGraph; theme: 'light' | 'dark' }) => Promise<{ width: number; height: number }> }
    }).PortraitCompetencyMapExport
    await exporter.exportPng({ graph: portraitCompetencyGraph.value, theme: portraitCompetencyTheme.value })
    portraitCompetencyExportStatus.value = ''
  } catch {
    portraitCompetencyExportStatus.value = '图谱导出失败，请重试'
  } finally {
    portraitCompetencyExporting.value = false
  }
}
const selectPortraitCompetencyAbility = (abilityName: string) => {
  activePortraitCompetencyTaskIndex.value = -1
  activePortraitCompetencyAbilityName.value = activePortraitCompetencyAbilityName.value === abilityName ? '' : abilityName
}
const resetPortraitCompetencySelection = () => {
  activePortraitCompetencyTaskIndex.value = -1
  activePortraitCompetencyAbilityName.value = ''
}
const setPortraitCompetencyBodyMode = (enabled: boolean) => {
  if (typeof document === 'undefined') return
  document.body.classList.toggle('competency-map-body', enabled)
}
const applyTalentPlanTransition = (transition: TalentPlanTransition) => {
  talentPlanCreated.value = transition.talentPlanCreated
  talentPlanModules.value = transition.modules
  activeTalentSection.value = transition.activeSection
  activeTalentSubsystem.value = transition.activeSubsystem
  activeTalentMatrixTab.value = transition.activeMatrixTab
  cultivateCreateDialogOpen.value = transition.createDialogOpen
  talentImportDialogOpen.value = transition.importDialogOpen
  talentImportDialogState.value = transition.importDialogState
}
const openCultivateGoalDialog = (
  target: '培养目标' | '毕业要求' = '培养目标',
  event?: MouseEvent
) => {
  const trigger = event?.currentTarget
  talentImportReturnFocusTarget.value = trigger instanceof HTMLElement && trigger.isConnected
    ? trigger
    : null
  cultivateCreateTarget.value = target
  cultivateCreateDialogOpen.value = true
}
const closeCultivateGoalDialog = () => {
  cultivateCreateDialogOpen.value = false
}
const openTalentImportDialog = (event?: MouseEvent) => {
  if (!cultivateCreateDialogOpen.value) {
    const trigger = event?.currentTarget
    talentImportReturnFocusTarget.value = trigger instanceof HTMLElement && trigger.isConnected
      ? trigger
      : null
  }
  cultivateCreateDialogOpen.value = false
  talentImportDialogState.value = createTalentImportDialogState()
  talentImportDialogOpen.value = true
}
const closeTalentImportDialog = () => {
  talentImportDialogOpen.value = false
  talentImportDialogState.value = createTalentImportDialogState()
}
const confirmTalentImport = (selectedModules: TalentImportModuleKey[]) => {
  applyTalentPlanTransition(createTalentPlanImportTransition(selectedModules))
}
const resetTalentPlanToEmpty = () => {
  applyTalentPlanTransition(createTalentPlanResetTransition())
}
const startManualCultivateEntry = () => {
  applyTalentPlanTransition(createTalentPlanManualTransition(cultivateCreateTarget.value))
}
const openCourseMemberDialog = (tab: 'members' | 'roles' = 'members') => {
  courseMemberDialogTab.value = tab
  courseMemberDialogOpen.value = true
}
const closeCourseMemberDialog = () => {
  courseMemberDialogOpen.value = false
}
const handleCourseTopNavClick = (label: string) => {
  if (label === '成员') {
    openCourseMemberDialog('members')
    return
  }
  if (label === '决策中心') {
    openDecisionCenter()
  }
}
const selectTalentSection = (item: string) => {
  graduationRequirementEditing.value = false
  courseModelOpen.value = false
  activeTalentSubsystem.value = ''
  activeTalentSection.value = item
}
const openGraduationRequirementEditor = () => {
  graduationRequirementDraft.value = createGraduationRequirementDraft(
    savedGraduationRequirementState.value.overview,
    savedGraduationRequirementState.value.requirements
  )
  graduationPasteStatus.value = ''
  graduationRequirementEditing.value = true
}
const openGraduationRequirementOptimizer = () => {
  selectedGraduationOptimizeJobIds.value = [
    GRADUATION_JOB_MATCHES[0].id,
    GRADUATION_JOB_MATCHES[1].id,
  ]
  activeGraduationOptimizeJobId.value = GRADUATION_JOB_MATCHES[0].id
  graduationOptimizing.value = false
  graduationOptimizeDialogOpen.value = true
}
const closeGraduationRequirementOptimizer = () => {
  if (graduationOptimizing.value) return
  graduationOptimizeDialogOpen.value = false
}
const toggleGraduationOptimizeJob = (jobId: string) => {
  selectedGraduationOptimizeJobIds.value = selectedGraduationOptimizeJobIds.value.includes(jobId)
    ? selectedGraduationOptimizeJobIds.value.filter((id) => id !== jobId)
    : [...selectedGraduationOptimizeJobIds.value, jobId]
}
const viewGraduationOptimizeJob = (jobId: string) => {
  activeGraduationOptimizeJobId.value = jobId
}
const clearGraduationOptimizeTimer = () => {
  if (graduationOptimizeTimer !== undefined) {
    window.clearTimeout(graduationOptimizeTimer)
    graduationOptimizeTimer = undefined
  }
}
const applyGraduationRequirementOptimization = () => {
  if (selectedGraduationOptimizeJobIds.value.length === 0 || graduationOptimizing.value) return
  clearGraduationOptimizeTimer()
  graduationOptimizing.value = true
  graduationOptimizeTimer = window.setTimeout(() => {
    savedGraduationRequirementState.value = optimizeGraduationRequirements(
      savedGraduationRequirementState.value,
      selectedGraduationOptimizeJobIds.value,
    )
    graduationOptimizeSuccess.value = `已基于 ${selectedGraduationOptimizeJobIds.value.length} 个强相关岗位完成智能优化`
    graduationOptimizing.value = false
    graduationOptimizeDialogOpen.value = false
    graduationOptimizeTimer = undefined
  }, 700)
}
const cancelGraduationRequirementEditor = () => {
  graduationPasteStatus.value = ''
  graduationRequirementEditing.value = false
}
const confirmGraduationRequirementEditor = () => {
  savedGraduationRequirementState.value = saveGraduationRequirementDraft(graduationRequirementDraft.value)
  graduationPasteStatus.value = ''
  graduationRequirementEditing.value = false
}
const addGraduationRequirementGroup = () => {
  graduationRequirementDraft.value = addGraduationRequirement(graduationRequirementDraft.value)
}
const deleteGraduationRequirementGroup = (index: number) => {
  graduationRequirementDraft.value = removeGraduationRequirement(graduationRequirementDraft.value, index)
}
const addGraduationRequirementIndicator = (index: number) => {
  graduationRequirementDraft.value = addGraduationRequirementChild(graduationRequirementDraft.value, index)
}
const deleteGraduationRequirementIndicator = (requirementIndex: number, childIndex: number) => {
  graduationRequirementDraft.value = removeGraduationRequirementChild(
    graduationRequirementDraft.value,
    requirementIndex,
    childIndex
  )
}
const startGraduationRequirementDrag = (index: number, event: DragEvent) => {
  draggedGraduationRequirementIndex.value = index
  event.dataTransfer?.setData('text/plain', String(index))
  if (event.dataTransfer) event.dataTransfer.effectAllowed = 'move'
}
const dropGraduationRequirement = (index: number) => {
  if (draggedGraduationRequirementIndex.value === null) return
  graduationRequirementDraft.value = moveGraduationRequirement(
    graduationRequirementDraft.value,
    draggedGraduationRequirementIndex.value,
    index
  )
  draggedGraduationRequirementIndex.value = null
}
const pasteGraduationRequirementOverview = async () => {
  graduationPasteStatus.value = ''
  try {
    const text = await navigator.clipboard?.readText()
    if (!text?.trim()) {
      graduationPasteStatus.value = '剪贴板中没有可识别文字'
      return
    }
    graduationRequirementDraft.value.overview = text.trim()
    graduationPasteStatus.value = '已识别到毕业要求概述，可继续编辑'
  } catch {
    graduationPasteStatus.value = '浏览器未授权读取剪贴板，请直接粘贴到输入框'
  }
}
const selectStudentPlanTab = (tab: StudentPlanTab) => {
  activeStudentPlanTab.value = tab
}
const selectStudentAgentPrompt = (prompt: string) => {
  activeStudentPrompt.value = prompt
  const courseName = studentCurrentCourse.value?.name ?? '当前课程'
  studentAgentInput.value = `${prompt}：${courseName}`
}
const closeCourseNodeMenu = () => {
  courseNodeMenu.value.open = false
}
const closeCourseKnowledgeDrawer = () => {
  courseKnowledgeDrawerOpen.value = false
  courseCivicElementPickerOpen.value = false
  closeCourseCivicElementEditor()
  closeCourseAbilityDialog()
  closeCourseSmartAssociationDialog()
}
const formatCourseSaveTime = () => {
  const now = new Date()
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`
}
const saveCourseKnowledgeDrawer = () => {
  courseCivicDesignsByNode.value = saveCourseCivicDesign(
    courseCivicDesignsByNode.value,
    selectedCourseNodeLabel.value,
    courseCivicDraft.value
  )
  courseDetailLastSavedAt.value = formatCourseSaveTime()
  closeCourseKnowledgeDrawer()
}
const toggleCourseGraphEdit = () => {
  courseGraphEditing.value = !courseGraphEditing.value
  closeCourseNodeMenu()
  if (!courseGraphEditing.value) closeCourseKnowledgeDrawer()
}
const openCourseNodeMenu = (node: (typeof courseKnowledgeNodes)[number], event: MouseEvent) => {
  if (!courseGraphEditing.value) return
  if (courseKnowledgeDrawerOpen.value) return
  event.stopPropagation()
  courseNodeMenu.value = {
    open: true,
    left: node.x,
    top: node.y,
    label: node.label.replace(/\n/g, '')
  }
}
const openCourseKnowledgeDrawer = () => {
  courseKnowledgeDrawerOpen.value = true
  courseDetailActiveTab.value = '知识点详情'
  courseCivicDraft.value = {
    ...(courseCivicDesignsByNode.value[selectedCourseNodeLabel.value] ?? createCourseCivicDesignDraft())
  }
  courseCivicElementPickerOpen.value = false
  courseCivicNewElementName.value = ''
  closeCourseNodeMenu()
}
const toggleCourseCivicElementPicker = () => {
  courseCivicElementPickerOpen.value = !courseCivicElementPickerOpen.value
}
const selectCourseCivicElementForNode = (elementId: string) => {
  courseCivicDraft.value = selectCourseCivicElement(
    courseCivicDraft.value,
    courseCivicElements.value,
    elementId
  )
  courseCivicElementPickerOpen.value = false
}
const addCourseCivicElementFromPicker = () => {
  const nextElements = addCourseCivicElement(courseCivicElements.value, courseCivicNewElementName.value)
  if (nextElements === courseCivicElements.value) return
  const addedElement = nextElements[nextElements.length - 1]
  courseCivicElements.value = nextElements
  courseCivicNewElementName.value = ''
  selectCourseCivicElementForNode(addedElement.id)
}
function closeCourseCivicElementEditor() {
  courseCivicElementEditorOpen.value = false
  courseCivicEditingElementId.value = ''
  courseCivicEditingElementName.value = ''
  courseCivicEditingDefaultMethod.value = ''
}
const openCourseCivicElementEditor = (elementId: string) => {
  const element = courseCivicElements.value.find((candidate) => candidate.id === elementId)
  if (!element) return
  courseCivicEditingElementId.value = element.id
  courseCivicEditingElementName.value = element.name
  courseCivicEditingDefaultMethod.value = element.defaultDesignMethod
  courseCivicElementEditorOpen.value = true
}
const saveCourseCivicElementEditor = () => {
  const previousElement = courseCivicElements.value.find(
    (element) => element.id === courseCivicEditingElementId.value
  )
  if (!previousElement || !courseCivicEditingElementName.value.trim()) return
  const nextElements = updateCourseCivicElement(
    courseCivicElements.value,
    previousElement.id,
    {
      name: courseCivicEditingElementName.value,
      defaultDesignMethod: courseCivicEditingDefaultMethod.value
    }
  )
  courseCivicElements.value = nextElements
  if (
    courseCivicDraft.value.elementId === previousElement.id
    && courseCivicDraft.value.designMethod === previousElement.defaultDesignMethod
  ) {
    courseCivicDraft.value = {
      ...courseCivicDraft.value,
      designMethod: nextElements.find((element) => element.id === previousElement.id)?.defaultDesignMethod ?? ''
    }
  }
  closeCourseCivicElementEditor()
}
const applyCourseNodeAbilityRelations = (nextRelations: CourseNodeAbilityRelation[]) => {
  const nodeKey = selectedCourseNodeLabel.value
  const nextMap = { ...courseNodeAbilityRelations.value }
  if (nextRelations.length === 0) {
    delete nextMap[nodeKey]
  } else {
    nextMap[nodeKey] = nextRelations
  }
  courseNodeAbilityRelations.value = nextMap
}
const buildCourseAbilityDraftsFromRelations = (relations: CourseNodeAbilityRelation[]) =>
  relations.reduce<Record<string, CourseAbilityCategoryMap>>((drafts, relation) => {
    drafts[relation.jobId] = cloneCourseAbilityMap(relation.abilities)
    return drafts
  }, {})
const closeCourseAbilityDialog = () => {
  courseAbilityDialogOpen.value = false
  courseAbilityJobSearch.value = ''
  selectedCourseAbilityJobId.value = ''
  courseAbilityDraft.value = createEmptyCourseAbilityMap()
  courseAbilityDraftsByJob.value = {}
}
const pickCourseAbilityJob = (jobId: string) => {
  const option = courseJobAbilityOptionMap.value.get(jobId)
  if (!option) return
  selectedCourseAbilityJobId.value = jobId
  courseAbilityDraft.value = cloneCourseAbilityMap(
    courseAbilityDraftsByJob.value[jobId] ?? createEmptyCourseAbilityMap()
  )
}
const openCourseAbilityDialog = () => {
  closeCourseSmartAssociationDialog()
  courseAbilityDialogOpen.value = true
  courseAbilityJobSearch.value = ''
  courseAbilityDraftsByJob.value = buildCourseAbilityDraftsFromRelations(selectedCourseNodeAbilityRelations.value)
  const firstJobId = selectedCourseNodeAbilityRelations.value[0]?.jobId ?? courseJobAbilityOptionsForBuild.value[0]?.id ?? ''
  if (firstJobId) pickCourseAbilityJob(firstJobId)
}
const toggleCourseAbilityDraftItem = (category: CourseAbilityCategory, ability: string) => {
  if (!selectedCourseAbilityJobId.value) return
  const selected = new Set(courseAbilityDraft.value[category])
  if (selected.has(ability)) {
    selected.delete(ability)
  } else {
    selected.add(ability)
  }
  const nextDraft = {
    ...courseAbilityDraft.value,
    [category]: [...selected]
  }
  courseAbilityDraft.value = nextDraft
  courseAbilityDraftsByJob.value = {
    ...courseAbilityDraftsByJob.value,
    [selectedCourseAbilityJobId.value]: cloneCourseAbilityMap(nextDraft)
  }
}
const saveCourseAbilityRelations = () => {
  const nextRelations = Object.entries(courseAbilityDraftsByJob.value)
    .map(([jobId, abilities]) => {
      const option = courseJobAbilityOptionMap.value.get(jobId)
      if (!option || !hasCourseAbilities(abilities)) return null
      return {
        jobId: option.id,
        jobName: option.name,
        chain: option.chain,
        node: option.node,
        abilities: cloneCourseAbilityMap(abilities)
      } satisfies CourseNodeAbilityRelation
    })
    .filter((relation): relation is CourseNodeAbilityRelation => relation !== null)
  applyCourseNodeAbilityRelations(nextRelations)
  closeCourseAbilityDialog()
}
const removeCourseAbilityRelation = (jobId: string) => {
  const relations = selectedCourseNodeAbilityRelations.value.filter((relation) => relation.jobId !== jobId)
  applyCourseNodeAbilityRelations(relations)
}
const removeCourseAbilityItem = (jobId: string, category: CourseAbilityCategory, ability: string) => {
  const relations = selectedCourseNodeAbilityRelations.value.map((relation) => {
    if (relation.jobId !== jobId) return relation
    return {
      ...relation,
      abilities: {
        ...relation.abilities,
        [category]: relation.abilities[category].filter((item) => item !== ability)
      }
    }
  }).filter((relation) => hasCourseAbilities(relation.abilities))
  applyCourseNodeAbilityRelations(relations)
}
const clearCourseSmartAssociationTimer = () => {
  if (courseSmartAssociationTimer === undefined) return
  window.clearTimeout(courseSmartAssociationTimer)
  courseSmartAssociationTimer = undefined
}
const closeCourseSmartAssociationDialog = () => {
  clearCourseSmartAssociationTimer()
  courseSmartAssociationDialogOpen.value = false
  courseSmartAssociationLoading.value = false
  courseSmartAssociationLoadingIndex.value = 0
}
const applyCourseSmartAssociationResults = () => {
  const nextRelations = replaceCourseSmartAssociationRelations(
    courseNodeTaskRelations.value,
    selectedCourseNodeLabel.value,
    courseSmartAssociationCandidates.value
  )
  if (nextRelations === courseNodeTaskRelations.value) {
    courseSmartAssociationLoading.value = false
    courseSmartAssociationTimer = undefined
    return
  }
  courseNodeTaskRelations.value = nextRelations
  closeCourseSmartAssociationDialog()
}
const scheduleCourseSmartAssociationLoading = () => {
  clearCourseSmartAssociationTimer()
  courseSmartAssociationTimer = window.setTimeout(() => {
    if (!courseSmartAssociationDialogOpen.value) return
    if (courseSmartAssociationLoadingIndex.value < courseSmartAssociationLoadingSteps.length - 1) {
      courseSmartAssociationLoadingIndex.value += 1
      scheduleCourseSmartAssociationLoading()
      return
    }
    applyCourseSmartAssociationResults()
  }, 650)
}
const openCourseSmartAssociationDialog = () => {
  closeCourseAbilityDialog()
  clearCourseSmartAssociationTimer()
  courseSmartAssociationDialogOpen.value = true
  courseSmartAssociationLoading.value = true
  courseSmartAssociationLoadingIndex.value = 0
  scheduleCourseSmartAssociationLoading()
}
const retryCourseSmartAssociation = () => {
  courseSmartAssociationLoading.value = true
  courseSmartAssociationLoadingIndex.value = 0
  scheduleCourseSmartAssociationLoading()
}
const removeCourseTaskRelation = (jobId: string) => {
  const nextRelations = selectedCourseNodeTaskRelations.value.filter((relation) => relation.jobId !== jobId)
  const nextMap = { ...courseNodeTaskRelations.value }
  if (nextRelations.length === 0) delete nextMap[selectedCourseNodeLabel.value]
  else nextMap[selectedCourseNodeLabel.value] = nextRelations
  courseNodeTaskRelations.value = nextMap
}
const removeCourseTaskItem = (jobId: string, taskName: string) => {
  const nextRelations = selectedCourseNodeTaskRelations.value
    .map((relation) => relation.jobId === jobId
      ? { ...relation, tasks: relation.tasks.filter((task) => task !== taskName) }
      : relation)
    .filter((relation) => relation.tasks.length > 0)
  const nextMap = { ...courseNodeTaskRelations.value }
  if (nextRelations.length === 0) delete nextMap[selectedCourseNodeLabel.value]
  else nextMap[selectedCourseNodeLabel.value] = nextRelations
  courseNodeTaskRelations.value = nextMap
}
const courseModelUrl = computed(() => {
  return buildStandaloneViewUrl('course-model')
})
type TalentPlanSyncedContent = {
  planId?: string
  planName?: string
  versionName?: string
  levelName?: string
  syncedAt?: string
  goalsOverview?: string
  goals?: string[]
  requirementsOverview?: string
  requirements?: Array<{ code: string; text: string; children: string[] }>
  goalMatrixRows?: Array<{ code: string; label: string; title: string; goals: number[] }>
  courseSupportMatrix?: Array<{
    code: string
    name: string
    credits: number
    semester: string
    tag: string
    cells: Array<{ jobId: string; jobName: string; level: string; count: number; abilityNames: string[] }>
  }>
  coverageSummary?: {
    baselinePct: number
    projectedPct: number
    covered: number
    total: number
    confirmedRelations: number
    jobs: Array<{ id: string; name: string }>
  } | null
}
type TalentPlanLevelsApi = {
  setCourses: (rows: readonly (readonly string[])[]) => void
  sidebarHtml: () => string
  contextHtml: () => string
  courseHtml: () => string
  levelCourses?: () => unknown[]
  buildCourseWorkspaceUrl?: () => string
  buildCourseGoalsUrl?: (triggerEl: Element | null, options?: Record<string, string>) => string
  getSyncedContent?: (levelId?: string) => TalentPlanSyncedContent | null
  refresh?: () => void
}
const talentLevels = (globalThis as unknown as { TalentPlanLevels: TalentPlanLevelsApi }).TalentPlanLevels
talentLevels.setCourses(talentCourses as unknown as string[][])
const syncedTalentContent = ref<TalentPlanSyncedContent | null>(talentLevels.getSyncedContent?.() || null)
const refreshSyncedTalentContent = () => {
  syncedTalentContent.value = talentLevels.getSyncedContent?.() || null
  if (syncedTalentContent.value?.requirements?.length) {
    savedGraduationRequirementState.value = createGraduationRequirementDraft(
      syncedTalentContent.value.requirementsOverview || graduationOverview,
      syncedTalentContent.value.requirements
    )
  } else {
    savedGraduationRequirementState.value = createGraduationRequirementDraft(
      graduationOverview,
      graduationRequirements
    )
  }
}
refreshSyncedTalentContent()
const displayTalentGoalOverview = computed(() =>
  syncedTalentContent.value?.goalsOverview || talentGoalOverview
)
const displayTalentGoals = computed(() =>
  syncedTalentContent.value?.goals?.length ? syncedTalentContent.value.goals : talentGoals
)
const displayMatrixGoals = computed(() => {
  const count = displayTalentGoals.value.length
  return count ? Array.from({ length: count }, (_, i) => i + 1) : matrixGoals
})
const displayMatrixRows = computed(() =>
  syncedTalentContent.value?.goalMatrixRows?.length ? syncedTalentContent.value.goalMatrixRows : matrixRows
)
const displayCourseSupportMatrix = computed(() =>
  syncedTalentContent.value?.courseSupportMatrix || []
)
const displayCoverageSummary = computed(() =>
  syncedTalentContent.value?.coverageSummary || null
)
const renpeiHandoffToast = ref('')
let renpeiHandoffTimer: number | undefined
const showRenpeiHandoffToast = (message: string) => {
  renpeiHandoffToast.value = message
  if (renpeiHandoffTimer !== undefined) window.clearTimeout(renpeiHandoffTimer)
  renpeiHandoffTimer = window.setTimeout(() => { renpeiHandoffToast.value = '' }, 4200)
}
const dispatchRenpeiHandoff = (payload: Record<string, unknown>, _toastMessage: string) => {
  const enriched = {
    ...payload,
    handoffId: `hf-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`
  }
  try {
    window.localStorage.setItem('major-construction.renpei-handoff.v1', JSON.stringify(enriched))
  } catch { /* ignore */ }
  aiSuggestionPanelOpen.value = false
  openTalentSubsystem('ai')
  nextTick(() => {
    window.dispatchEvent(new CustomEvent('talent-plan-handoff', { detail: enriched }))
  })
}
const handoffBenchmarkToRenpei = (plan: Record<string, unknown>) => {
  const school = String(plan.school || '标杆院校')
  const major = String(plan.major || plan.name || '')
  dispatchRenpeiHandoff(
    { type: 'benchmark', plan },
    `已将「${school} · ${major}」加入人培智能修制定「其他人培」依据`
  )
}
const handoffJobsToRenpei = (payload: {
  jobNames: string[]
  jobs?: Array<Record<string, unknown>>
  title: string
}) => {
  dispatchRenpeiHandoff(
    { type: 'industry-jobs', jobNames: payload.jobNames, jobs: payload.jobs || [] },
    `已将「${payload.title}」推荐岗位带入人培智能修制定「产业数据」依据`
  )
}
const handleTalentPlanSync = (payload: Record<string, unknown>) => {
  talentPlanCreated.value = true
  talentPlanModules.value = {
    goals: true,
    requirements: true,
    courses: true,
    goalRequirementMatrix: true,
    courseRequirementMatrix: true
  }
  refreshSyncedTalentContent()
  const ver = String(payload.versionName || '2026版本')
  const lvl = String(payload.levelName || '普通班')
  showRenpeiHandoffToast(`已同步至左侧「建设成果 › ${ver} › ${lvl}」`)
}
const handleTalentLevelsChanged = () => {
  refreshSyncedTalentContent()
  courseMatrixWeightsVersion.value += 1
}
const handleCourseMatrixChanged = () => {
  courseMatrixWeightsVersion.value += 1
}
const syncCourseMatrixMount = () => {
  const host = courseMatrixHost.value
  if (!host || !courseMatrixApi) return
  courseMatrixApi.mount(host, {
    majorName: cmsProfessionalName.value,
    requirements: savedGraduationRequirementState.value.requirements,
    getCourses: () => (talentLevels.levelCourses ? talentLevels.levelCourses() : talentCourses),
    getActiveTab: () => activeTalentMatrixTab.value,
    hasGoalMatrixData: () => talentPlanCreated.value && talentPlanModules.value.goalRequirementMatrix,
    hasCourseMatrixData: () => talentPlanCreated.value && talentPlanModules.value.courseRequirementMatrix,
    onTabChange: (tab: 'goalRequirement' | 'courseRequirement') => {
      activeTalentMatrixTab.value = tab
    },
    onSmartImport: () => {
      openTalentImportDialog()
    },
    onOpenAttainment: () => {
      currentModule.value = '决策中心'
      activeDecisionGroup.value = 'quality'
      activeDecisionPage.value = 'outcome-analysis'
      persistDecisionState()
    }
  })
}
watch(
  [courseMatrixHost, activeTalentSectionMode, activeTalentMatrixTab, savedGraduationRequirementState, cmsProfessionalName, talentPlanCreated, talentPlanModules],
  async () => {
    await nextTick()
    if (courseMatrixHost.value && activeTalentMatrixTab.value === 'courseRequirement' && activeTalentSectionMode.value === 'matrix-course-data') {
      syncCourseMatrixMount()
    }
  },
  { flush: 'post', deep: true }
)
const handleTalentLevelHostClick = (event: MouseEvent) => {
  const target = event.target instanceof Element ? event.target : null
  const goalBtn = target?.closest('[data-open-course-goals]')
  if (goalBtn && talentLevels.buildCourseGoalsUrl) {
    openStandaloneView(talentLevels.buildCourseGoalsUrl(goalBtn, { plan: '智能建造工程专业培养方案' }))
    return
  }
  if (target?.closest('[data-course-name-model]')) {
    if (talentLevels.buildCourseWorkspaceUrl) {
      openStandaloneView(talentLevels.buildCourseWorkspaceUrl())
    } else {
      openCourseModelPage()
    }
    return
  }
  if (target?.closest('[data-open-course-model]')) openCourseModelPage()
}

const openCourseModelPage = () => {
  closeCourseMemberDialog()
  openStandaloneView(courseModelUrl.value)
}
const openDecisionCenter = () => {
  closeCourseMemberDialog()
  courseModelOpen.value = false
  currentModule.value = '决策中心'
  restoreDecisionState()
}
const aiSuggestionPanelOpen = ref(false)
const closeAiSuggestionPanel = () => { aiSuggestionPanelOpen.value = false }
const closeAiSuggestionWithEscape = () => {
  if (!aiSuggestionPanelOpen.value) return
  closeAiSuggestionPanel()
  document.querySelector<HTMLButtonElement>('[data-ai-dock-toggle]')?.focus()
}
const openAiSuggestion = (key: AiSuggestionItem['key']) => {
  closeAiSuggestionPanel()
  courseModelOpen.value = false
  if (key === 'hot-jobs') {
    selectJobResearchTab('analysis')
    return
  }
  openDecisionCenter()
  if (key === 'course-cross') {
    selectDecisionPage('governance', 'course-diagnosis')
    activeDecisionCourseTab.value = '课程交叉分析'
    decisionCourseStatus.value = 'result'
  } else {
    selectDecisionPage('governance', 'plan-analysis')
    activeDecisionPlanModeTab.value = key === 'plan-compare' ? '培养方案对比分析' : '培养方案诊断分析'
    decisionPlanStatus.value = 'pending'
  }
  persistDecisionState()
}
const openCmsAiCourseCreateDialog = () => {
  cmsAiCourseForm.value = createBlankCmsAiCourseForm()
  cmsAiCourseValidationErrors.value = {}
  cmsAiCourseCreateDialogOpen.value = true
}

const closeCmsAiCourseCreateDialog = () => {
  cmsAiCourseCreateDialogOpen.value = false
}

const backToCmsAiCourseList = () => {
  cmsAiCourseCreateDialogOpen.value = false
  cmsAiCoursePageMode.value = 'list'
}

const selectCmsAiCourseSchool = (schoolId: string) => {
  const school = cmsAiCourseSchools.find((item) => item.id === schoolId)
  cmsAiCourseForm.value.schoolId = school?.id ?? ''
  cmsAiCourseForm.value.schoolLabel = school?.label ?? ''
}

const cmsFirstValidationErrorKey = computed(() => Object.keys(cmsAiCourseValidationErrors.value)[0] ?? '')
const cmsValidationSummary = computed(() => Object.values(cmsAiCourseValidationErrors.value).join('、'))

const scrollCmsAiCourseModalToError = () => {
  nextTick(() => {
    const firstErrorKey = cmsFirstValidationErrorKey.value
    if (!firstErrorKey) return
    const target = cmsAiCourseModalBody.value?.querySelector<HTMLElement>(
      `[data-cms-error-target="${firstErrorKey}"]`
    )
    target?.scrollIntoView({ block: 'center', behavior: 'smooth' })
  })
}

const validateCmsAiCourseCreation = () => {
  const errors: Record<string, string> = {}
  if (!cmsAiCourseForm.value.name.trim()) errors.name = '请输入名称'
  if (!cmsAiCourseForm.value.schoolId) errors.school = '请选择所属学校'
  if (cmsAiCourseForm.value.typeLevel1 !== '学科共建' || cmsAiCourseForm.value.typeLevel2 !== '专业建设') errors.type = '请选择学科共建 / 专业建设'
  if (!cmsAiCourseForm.value.college) errors.college = '请选择所属学院'
  cmsAiCourseValidationErrors.value = errors
  return Object.keys(errors).length === 0
}

const confirmCmsAiCourseCreation = () => {
  if (!validateCmsAiCourseCreation()) {
    scrollCmsAiCourseModalToError()
    return
  }
  if (typeof window !== 'undefined') {
    window.localStorage.setItem(cmsAiCourseCreationStateKey, JSON.stringify({
      ...cmsAiCourseForm.value,
      createdAt: new Date().toISOString()
    }))
  }
  cmsAiCourseCreateDialogOpen.value = false
  cmsAiCoursePageMode.value = 'industry'
}

// 专业管理初始化预留：进入专业管理时先让用户选择专业，再 loading 出产业链推荐，最后让用户选择产业链。
const openIndustryResearchMajorPicker = () => {
  cmsIndustryMajorValidationError.value = ''
  selectedCmsIndustryMajorKeys.value = confirmedCmsIndustryMajors.value.map(major => major.key)
  if (confirmedCmsIndustryMajor.value) cmsIndustryOfficialMajorLevel.value = confirmedCmsIndustryMajor.value.level
  cmsIndustryMajorKeyword.value = ''
  cmsIndustryMajorCurrentPage.value = 1
  cmsIndustryMajorPickerOpen.value = true
}
const selectCmsIndustryOfficialMajorLevel = (level: CmsIndustryOfficialMajorLevel) => {
  cmsIndustryOfficialMajorLevel.value = level
  cmsIndustryMajorKeyword.value = ''
  cmsIndustryMajorValidationError.value = ''
  cmsIndustryMajorCurrentPage.value = 1
}
const setCmsIndustryMajorPage = (page: number) => {
  cmsIndustryMajorCurrentPage.value = Math.min(Math.max(page, 1), cmsIndustryMajorTotalPages.value)
}
watch(cmsIndustryMajorKeyword, () => {
  cmsIndustryMajorCurrentPage.value = 1
  cmsIndustryMajorValidationError.value = ''
})
watch(cmsIndustryMajorTotalPages, (pageCount) => {
  cmsIndustryMajorCurrentPage.value = Math.min(cmsIndustryMajorCurrentPage.value, pageCount)
})
const confirmIndustryResearchMajorSelection = () => {
  const majors = selectedCmsIndustryMajors.value
  if (!majors.length) {
    cmsIndustryMajorValidationError.value = '请至少选择一个教育部备案专业'
    return
  }
  const changed = majors.length !== confirmedCmsIndustryMajors.value.length || majors.some(major => !confirmedCmsIndustryMajors.value.some(item => item.key === major.key))
  if (!changed) {
    cmsIndustryMajorPickerOpen.value = false
    return
  }
  jobNameMatchingEnabled.value = false
  disabledMajorJobIds.value = []
  confirmedCmsIndustryMajors.value = [...majors]
  cmsIndustryMajorValidationError.value = ''
  cmsIndustryMajorPickerOpen.value = false
  startIndustryResearchInitialization()
}

const startIndustryResearchInitialization = () => {
  cancelJobMatching()
  clearIndustryResearchTimer()
  activeIndustryResearchChains.value = buildCmsMultiMajorChains()
  if (activeIndustryResearchChains.value.length) jobNameMatchingEnabled.value = false
  selectedIndustryResearchChainIds.value = activeIndustryResearchChains.value.map((chain) => chain.id)
  persistIndustryResearchSelection()
  industryResearchCurrentPage.value = 1
  industryResearchStatus.value = 'initializing'
  industryResearchTimer = window.setTimeout(() => {
    industryResearchStatus.value = 'ready'
    industryResearchTimer = undefined
  }, 900)
}
const persistIndustryResearchSelection = () => {
  if (typeof window === 'undefined') return
  const activeChainIds = new Set(activeIndustryResearchChains.value.map((chain) => chain.id))
  const confirmedSelectedChainIds = selectedIndustryResearchChainIds.value.filter((id) => activeChainIds.has(id))
  selectedIndustryResearchChainIds.value = confirmedSelectedChainIds
  globalThis.IndustryCmsBridge.write({
    initialized: confirmedSelectedChainIds.length > 0 || matchedMajorJobs.value.length > 0,
    matchingMode: jobNameMatchingEnabled.value && activeIndustryResearchChains.value.length === 0 ? 'job-name' : 'chain',
    matchedJobs: matchedMajorJobs.value,
    disabledJobIds: disabledMajorJobIds.value,
    selectedChainIds: confirmedSelectedChainIds,
    graduateAnalysisEnabled: graduateAnalysisEnabled.value,
    officialMajors: confirmedCmsIndustryMajors.value.map(major => ({ level: major.level, sourceLevel: major.sourceLevel, code: major.code, name: major.name })),
    officialMajor: confirmedCmsIndustryMajor.value
      ? {
          level: confirmedCmsIndustryMajor.value.level,
          sourceLevel: confirmedCmsIndustryMajor.value.sourceLevel,
          code: confirmedCmsIndustryMajor.value.code,
          name: confirmedCmsIndustryMajor.value.name
        }
      : null,
    selectedAt: new Date().toISOString()
  })
  jobNameResearchState.value = readJobNameResearchState()
  industryResearchDemoInitialized.value = readIndustryResearchDemoInitialized()
}
const refreshIndustryResearchDemoInitialized = () => {
  jobNameResearchState.value = readJobNameResearchState()
  industryResearchDemoInitialized.value = readIndustryResearchDemoInitialized()
  graduateAnalysisEnabled.value = readGraduateAnalysisEnabled()
}
const resetIndustryResearchDemoInitialization = () => {
  cancelJobMatching()
  if (typeof window !== 'undefined') {
    globalThis.IndustryCmsBridge.reset()
  }
  clearIndustryResearchTimer()
  jobNameMatchingEnabled.value = false
  disabledMajorJobIds.value = []
  selectedIndustryResearchChainIds.value = []
  activeIndustryResearchChains.value = []
  industryResearchCurrentPage.value = 1
  industryResearchStatus.value = 'idle'
  confirmedCmsIndustryMajors.value = []
  selectedCmsIndustryMajorKeys.value = []
  cmsIndustryMajorPickerOpen.value = false
  refreshIndustryResearchDemoInitialized()
}
if (isIndustryResearchAdminView) {
  try {
    const saved = (globalThis.IndustryCmsBridge.read() || {})
    const majors = globalThis.IndustryMajorSelection.restore(cmsIndustryOfficialMajors, saved)
    if (majors.length) {
      confirmedCmsIndustryMajors.value = majors
      activeIndustryResearchChains.value = buildCmsMultiMajorChains()
      selectedIndustryResearchChainIds.value = (saved.selectedChainIds || []).filter((id: string) => activeIndustryResearchChains.value.some(chain => chain.id === id))
      disabledMajorJobIds.value = Array.isArray(saved.disabledJobIds) ? saved.disabledJobIds : []
      jobNameMatchingEnabled.value = saved.matchingMode === 'job-name' && activeIndustryResearchChains.value.length === 0
      industryResearchStatus.value = 'ready'
    }
  } catch { /* Ignore invalid demo storage. */ }
}
watch([isJobNameResearch, currentJobResearchMode, currentJobIndustryTab], () => {
  if (isJobNameResearch.value && currentJobResearchMode.value === 'industry' && currentJobIndustryTab.value !== 'major') {
    currentJobResearchMode.value = 'job'
    currentJobResearchTab.value = 'portrait'
  }
}, { immediate: true })
const handleIndustryResearchStorage = (event: StorageEvent) => {
  if (event.key === industryResearchStateKey) {
    refreshIndustryResearchDemoInitialized()
  }
}
const toggleIndustryResearchChain = (chainId: string) => {
  selectedIndustryResearchChainIds.value = selectedIndustryResearchChainIds.value.includes(chainId)
    ? selectedIndustryResearchChainIds.value.filter((id) => id !== chainId)
    : [...selectedIndustryResearchChainIds.value, chainId]
  persistIndustryResearchSelection()
}
const setIndustryResearchPage = (page: number) => {
  industryResearchCurrentPage.value = Math.min(Math.max(page, 1), industryResearchTotalPages.value)
}
watch(industryResearchChainKeyword, () => {
  industryResearchCurrentPage.value = 1
})
watch(industryResearchTotalPages, (pageCount) => {
  industryResearchCurrentPage.value = Math.min(industryResearchCurrentPage.value, pageCount)
})
const selectDecisionPage = (group: DecisionGroupKey, page: DecisionPageKey) => {
  activeDecisionGroup.value = group
  activeDecisionPage.value = page
  persistDecisionState()
}
if (isDecisionCenterView) {
  openDecisionCenter()
  const requestedPage = new URLSearchParams(window.location.search).get('decisionPage')
  const group = decisionCenterMenuGroups.find(item => item.items.some(page => page.key === requestedPage))
  const page = group?.items.find(item => item.key === requestedPage)
  if (group && page) selectDecisionPage(group.key, page.key)
}

watch([currentModule, activeDecisionPage], ([module, page]) => {
  const url = new URL(window.location.href)
  if (module === '决策中心') {
    url.searchParams.set('view', 'decision-center')
    url.searchParams.set('decisionPage', page)
  } else if (url.searchParams.has('decisionPage')) {
    if (url.searchParams.get('view') === 'decision-center') url.searchParams.delete('view')
    url.searchParams.delete('decisionPage')
  } else {
    return
  }
  if (url.href !== window.location.href) window.history.replaceState(null, '', url)
}, { immediate: true })

const navigateFromDecisionAttainment = (event: CustomEvent<DecisionAttainmentNavigation>) => {
  const { section } = event.detail
  currentModule.value = '人才方案管理'
  if (section === 'weights') activeTalentMatrixTab.value = 'courseRequirement'
  selectTalentSection(section === 'weights' ? '支撑矩阵' : section === 'courses' ? '课程管理' : '毕业要求')
}
const runDecisionPlanAnalysis = (nextStatus: Extract<DecisionFlowStatus, 'warning' | 'result'>) => {
  clearDecisionPlanTimer()
  decisionPlanStatus.value = 'loading'
  persistDecisionState()
  decisionPlanTimer = window.setTimeout(() => {
    decisionPlanStatus.value = nextStatus
    decisionPlanTimer = undefined
    persistDecisionState()
  }, 900)
}
const startDecisionPlanAnalysis = () => {
  runDecisionPlanAnalysis('warning')
}
const continueDecisionPlanAnalysis = () => {
  runDecisionPlanAnalysis('result')
}
const restartDecisionPlanAnalysis = () => {
  clearDecisionPlanTimer()
  decisionPlanStatus.value = 'pending'
  persistDecisionState()
}
const runDecisionCourseAnalysis = (nextStatus: Extract<DecisionFlowStatus, 'warning' | 'result'>) => {
  clearDecisionCourseTimer()
  decisionCourseStatus.value = 'loading'
  persistDecisionState()
  decisionCourseTimer = window.setTimeout(() => {
    decisionCourseStatus.value = nextStatus
    decisionCourseTimer = undefined
    persistDecisionState()
  }, 900)
}
const startDecisionCourseAnalysis = () => {
  runDecisionCourseAnalysis('warning')
}
const continueDecisionCourseAnalysis = () => {
  runDecisionCourseAnalysis('result')
}
const restartDecisionCourseAnalysis = () => {
  clearDecisionCourseTimer()
  decisionCourseStatus.value = 'pending'
  persistDecisionState()
}
const openTalentSubsystem = (key: string) => {
  courseModelOpen.value = false
  currentModule.value = '人才方案管理'
  activeTalentSubsystem.value = key
}
const handleTalentPlanNavigate = (detail: { view: string; section?: string }) => {
  if (detail.view === 'existing') selectTalentSection(detail.section || '培养目标')
  else openTalentSubsystem(detail.view === 'results' ? 'results' : 'ai')
}
const setEngineSection = (key: MajorEngineSectionKey) => {
  engineActiveSection.value = selectMajorEngineSection(engineActiveSection.value, key)
}
const resetResearchScroll = () => {
  nextTick(() => {
    document.querySelector<HTMLElement>('.talent-research-page')?.scrollTo({ top: 0 })
    window.scrollTo({ top: 0 })
  })
}
const searchResearchPlans = () => {
  researchResultPage.value = 1
  researchHasSearched.value = true
  selectedResearchPlanId.value = ''
  resetResearchScroll()
}
const openResearchPlanPreview = (planId: string) => {
  selectedResearchPlanId.value = planId
  resetResearchScroll()
}
const closeResearchPlanPreview = () => {
  selectedResearchPlanId.value = ''
  resetResearchScroll()
}
const resetCompareScroll = () => {
  nextTick(() => {
    document.querySelector<HTMLElement>('.talent-compare-page')?.scrollTo({ top: 0 })
    window.scrollTo({ top: 0 })
  })
}
const clearCompareLoadingTimer = () => {
  if (compareLoadingTimer !== undefined) {
    window.clearTimeout(compareLoadingTimer)
    compareLoadingTimer = undefined
  }
}
const simulateSourcePlanUpload = () => {
  compareSourceFileName.value = '本地上传-智能建造工程专业人才培养方案.pdf'
  compareExportStatus.value = ''
}
const chooseCompareTargetMode = (mode: string) => {
  compareTargetMode.value = mode
  compareExportStatus.value = ''
}
const simulateTargetPlanUpload = () => {
  compareTargetMode.value = 'upload'
  compareTargetFileName.value = '被比对-智能建造工程专业标杆人才培养方案.pdf'
  compareExportStatus.value = ''
}
const simulateReferenceFileImport = () => {
  compareReferenceFiles.value = [
    '辽宁智能建造产业链调研报告.pdf',
    '智能建造工程专业岗位能力分析报告.docx'
  ]
  compareExportStatus.value = ''
}
const startTalentPlanCompare = () => {
  clearCompareLoadingTimer()
  compareStarted.value = false
  compareLoading.value = true
  activeCompareModuleName.value = compareModules[0].name
  compareExportStatus.value = ''
  resetCompareScroll()
  compareLoadingTimer = window.setTimeout(() => {
    compareLoading.value = false
    compareStarted.value = true
    compareLoadingTimer = undefined
    resetCompareScroll()
  }, 900)
}
const resetTalentPlanCompare = () => {
  clearCompareLoadingTimer()
  compareLoading.value = false
  compareStarted.value = false
  activeCompareModuleName.value = compareModules[0].name
  compareEditorContents.value = { ...defaultCompareEditorContents }
  compareExportStatus.value = ''
  resetCompareScroll()
}
const selectCompareModuleForEdit = (moduleName: string) => {
  activeCompareModuleName.value = moduleName
  compareExportStatus.value = ''
}
const insertCompareEditorSnippet = (type: string) => {
  const module = activeCompareModule.value
  const snippets: Record<string, string> = {
    heading: `\n\n## ${module.name}优化建议\n`,
    table: `\n\n| 模块 | 当前方案 | 对标方案 | 修订建议 |\n| --- | --- | --- | --- |\n| ${module.name} | 当前模块内容待增强 | 对标方案表达更完整 | 根据比对建议补充修订 |\n`,
    advice: `\n\n建议补充：${module.advice}\n`
  }
  activeCompareEditorContent.value += snippets[type] ?? ''
}
const exportComparePdf = () => {
  compareExportStatus.value = '已生成：新版人才培养方案（比对修订稿）.pdf'
}
const backToJobCenter = () => {
  selectedJobId.value = ''
}
const selectModule = (label: string) => {
  if (label === '成员') {
    openCourseMemberDialog('members')
    return
  }
  if (label === '建设成果展示') return
  if (label === '决策中心') {
    openDecisionCenter()
    return
  }
  closeCourseMemberDialog()
  courseModelOpen.value = false
  activeTalentSubsystem.value = label === '人才方案管理' ? 'ai' : ''
  if (label === '岗位中心') {
    selectJobIndustryTab('chain')
    return
  }
  currentModule.value = label
  closePortraitJobDialog()
  selectedJobId.value = ''
}
const resultsPortalUrl = computed(() => {
  return buildStandaloneViewUrl('results-portal')
})
const openResultsPortal = () => {
  openStandaloneView(resultsPortalUrl.value)
}
const isExpandableJobMenuItem = (item: string): item is ExpandableJobMenuItem =>
  expandableJobMenuItems.includes(item as ExpandableJobMenuItem)
const isJobMenuExpanded = (item: string) =>
  isExpandableJobMenuItem(item) && expandedJobMenus.value[item]
const setJobMenuExpanded = (item: ExpandableJobMenuItem, expanded: boolean) => {
  expandedJobMenus.value = {
    产业调研: item === '产业调研' ? expanded : false
  }
}
const selectJobSection = (item: string) => {
  const shouldToggleMenu = isExpandableJobMenuItem(item)
  currentJobSection.value = item
  if (item === '产业调研') currentJobResearchMode.value = 'industry'
  if (item === '报告生成') currentReportView.value = 'library'
  if (shouldToggleMenu) setJobMenuExpanded(item, true)
  selectedJobId.value = ''
  activeDetailTab.value = 'basic'
  closePortraitJobDialog()
}
const openGraduateOverview = () => {
  selectGraduatePage('employers')
}
const selectJobIndustryTab = (tabKey: IndustryResearchTabKey) => {
  currentModule.value = '岗位中心'
  currentJobSection.value = '产业调研'
  setJobMenuExpanded('产业调研', true)
  currentJobResearchMode.value = 'industry'
  currentJobIndustryTab.value = tabKey
  currentIndustryCompanyPage.value = 1
  selectedJobId.value = ''
  closePortraitJobDialog()
}
const selectProfessionalAnalysisTab = (tabKey: ProfessionalAnalysisTabKey) => {
  currentModule.value = '岗位中心'
  currentJobSection.value = '产业调研'
  setJobMenuExpanded('产业调研', true)
  currentJobResearchMode.value = 'industry'
  currentJobIndustryTab.value = 'major'
  currentProfessionalAnalysisTab.value = tabKey
  selectedJobId.value = ''
  closePortraitJobDialog()
}
const selectJobResearchTab = (tabKey: JobResearchTabKey) => {
  currentModule.value = '岗位中心'
  currentJobSection.value = '产业调研'
  setJobMenuExpanded('产业调研', true)
  currentJobResearchMode.value = 'job'
  currentJobResearchTab.value = tabKey
  currentPortraitPage.value = 1
  selectedJobId.value = ''
  closePortraitJobDialog()
}
const setPortraitPage = (page: number) => {
  currentPortraitPage.value = Math.min(Math.max(page, 1), portraitPageCount.value)
}
const setIndustryCompanyPage = (page: number) => {
  currentIndustryCompanyPage.value = Math.min(Math.max(page, 1), industryCompanyPageCount.value)
}
const setIndustryCompanySegment = (segmentKey: string) => {
  const segment = industryCompanySegments.find((item) => item.key === segmentKey)
  if (!segment) return
  activeIndustryCompanySegmentKey.value = segment.key
  selectedIndustryChain.value = segment.label
  currentIndustryCompanyPage.value = 1
}
const selectIndustryCompanyChain = (industry: string) => {
  const segment = industryCompanySegments.find((item) => item.label === industry)
  if (segment) activeIndustryCompanySegmentKey.value = segment.key
  selectedIndustryChain.value = industry
  currentIndustryCompanyPage.value = 1
}
const focusIndustryCompanyActiveTab = async () => {
  await nextTick()
  document.querySelector<HTMLButtonElement>('#industry-company-panel .industry-company-segments [role="tab"][tabindex="0"]')?.focus({ preventScroll: true })
}
const handleIndustryCompanyTabKeydown = async (event: KeyboardEvent, segmentKey: string) => {
  const currentIndex = industryCompanySegments.findIndex((segment) => segment.key === segmentKey)
  if (currentIndex < 0) return

  let nextIndex = currentIndex
  if (event.key === 'ArrowRight') nextIndex = (currentIndex + 1) % industryCompanySegments.length
  else if (event.key === 'ArrowLeft') nextIndex = (currentIndex - 1 + industryCompanySegments.length) % industryCompanySegments.length
  else if (event.key === 'Home') nextIndex = 0
  else if (event.key === 'End') nextIndex = industryCompanySegments.length - 1
  else return

  event.preventDefault()
  setIndustryCompanySegment(industryCompanySegments[nextIndex].key)
  if (industryCompanySegments[nextIndex].label === '人工智能产业链') await ensureAiIndustryChainData()
  await focusIndustryCompanyActiveTab()
}
const handleAiIndustryCompanyTabKeydown = async (event: KeyboardEvent, industry: string) => {
  const currentIndex = REPORT_INDUSTRY_OPTIONS.indexOf(industry)
  if (currentIndex < 0) return

  let nextIndex = currentIndex
  if (event.key === 'ArrowRight') nextIndex = (currentIndex + 1) % REPORT_INDUSTRY_OPTIONS.length
  else if (event.key === 'ArrowLeft') nextIndex = (currentIndex - 1 + REPORT_INDUSTRY_OPTIONS.length) % REPORT_INDUSTRY_OPTIONS.length
  else if (event.key === 'Home') nextIndex = 0
  else if (event.key === 'End') nextIndex = REPORT_INDUSTRY_OPTIONS.length - 1
  else return

  event.preventDefault()
  selectIndustryCompanyChain(REPORT_INDUSTRY_OPTIONS[nextIndex])
  if (REPORT_INDUSTRY_OPTIONS[nextIndex] === '人工智能产业链') await ensureAiIndustryChainData()
  await focusIndustryCompanyActiveTab()
}
const handleIndustryPolicyTabKeydown = (event: KeyboardEvent, industry: string) => {
  const currentIndex = industryPolicyChainOptions.indexOf(industry as IndustryPolicyChain)
  if (currentIndex < 0) return

  let nextIndex = currentIndex
  if (event.key === 'ArrowRight') nextIndex = (currentIndex + 1) % industryPolicyChainOptions.length
  else if (event.key === 'ArrowLeft') nextIndex = (currentIndex - 1 + industryPolicyChainOptions.length) % industryPolicyChainOptions.length
  else if (event.key === 'Home') nextIndex = 0
  else if (event.key === 'End') nextIndex = industryPolicyChainOptions.length - 1
  else return

  event.preventDefault()
  selectedIndustryChain.value = industryPolicyChainOptions[nextIndex]
  const tablist = event.currentTarget instanceof HTMLElement ? event.currentTarget.parentElement : null
  nextTick(() => tablist?.querySelectorAll<HTMLButtonElement>('[role="tab"]')[nextIndex]?.focus())
}
const openPolicyDetail = (policy: IndustryPolicyItem, event?: Event) => {
  policyDialogReturnFocus = event?.currentTarget instanceof HTMLElement
    ? event.currentTarget
    : typeof document !== 'undefined' && document.activeElement instanceof HTMLElement
      ? document.activeElement
      : null
  selectedPolicyItem.value = policy
  nextTick(() => policyDialogCloseRef.value?.focus({ preventScroll: true }))
}
const closePolicyDetail = () => {
  const returnFocus = policyDialogReturnFocus
  selectedPolicyItem.value = null
  policyDialogReturnFocus = null
  nextTick(() => {
    if (returnFocus?.isConnected) returnFocus.focus({ preventScroll: true })
  })
}
const handlePolicyDialogKeydown = (event: KeyboardEvent) => {
  const dialog = policyDialogRef.value
  if (!dialog) return

  if (event.key === 'Escape') {
    event.preventDefault()
    closePolicyDetail()
    return
  }
  if (event.key !== 'Tab') return

  const focusable = Array.from(dialog.querySelectorAll<HTMLElement>(POLICY_DIALOG_FOCUSABLE))
  if (focusable.length === 0) {
    event.preventDefault()
    dialog.focus()
    return
  }

  const first = focusable[0]
  const last = focusable[focusable.length - 1]
  const active = typeof document !== 'undefined' ? document.activeElement : null
  if (event.shiftKey && (active === first || active === dialog)) {
    event.preventDefault()
    last.focus()
  } else if (!event.shiftKey && active === last) {
    event.preventDefault()
    first.focus()
  }
}
watch(industryCompanySearchText, () => {
  currentIndustryCompanyPage.value = 1
})
watch([
  aiIndustryCompanySearchText,
  aiIndustryCompanyStageFilter,
  aiIndustryCompanySourceFilter,
  aiIndustryCompanyProvinceFilter,
  aiIndustryCompanyNodeFilter
], () => {
  aiIndustryCompanyPage.value = 1
})
watch(selectedIndustryChain, () => {
  resetIndustryMapDrill('national')
  reportForm.value = {
    ...reportForm.value,
    industry: activeIndustryChainLabel.value
  }
  if (industryPolicyLevelFilter.value !== 'all' && industryPolicyLevelFilter.value !== '省级'
    && !industryPolicyLevelOptions.value.includes(industryPolicyLevelFilter.value)) {
    industryPolicyLevelFilter.value = 'all'
  }
  if (isAiIndustryChain.value) void ensureAiIndustryChainData()
})
watch(
  [currentModule, currentJobSection, currentReportView],
  ([module, section, view]) => {
    if (
      reportGenerationPending.value
      && (
        module !== '岗位中心'
        || section !== '报告生成'
        || view !== 'generating'
      )
    ) {
      invalidateReportGeneration()
    }
  }
)
watch(currentJobIndustryTab, (tab) => {
  if (tab !== 'region') resetIndustryMapDrill('national')
})
watch(industryCompanyPageCount, (pageCount) => {
  if (currentIndustryCompanyPage.value > pageCount) {
    currentIndustryCompanyPage.value = pageCount
  }
})
watch(aiIndustryCompanyPageCount, (pageCount) => {
  if (aiIndustryCompanyPage.value > pageCount) aiIndustryCompanyPage.value = pageCount
})
const openReportLibrary = () => {
  invalidateReportGeneration()
  currentModule.value = '岗位中心'
  currentJobSection.value = '报告生成'
  currentReportView.value = 'library'
  selectedJobId.value = ''
  closePortraitJobDialog()
}
const openReportCreate = () => {
  invalidateReportGeneration()
  currentJobSection.value = '报告生成'
  currentReportView.value = 'create'
  activeReportId.value = 0
  reportCreateStep.value = 1
  reportCreateMaxStep.value = 1
  reportCreateValidation.value = null
  reportReferenceFiles.value = []
  reportReferenceFileCount.value = 0
  reportGenerationError.value = ''
  reportForm.value = {
    ...REPORT_DEFAULT_FORM,
    regionIds: [...REPORT_DEFAULT_FORM.regionIds],
    regionNames: [...REPORT_DEFAULT_FORM.regionNames],
    jobIds: [],
    customJobNames: [],
  }
  resetReportScopeInputs()
  reportRegionSearch.value = ''
  reportRegionOpen.value = false
  reportTocRows.value = buildReportTocRows(REPORT_TOC)
  reportTocDirty.value = false
  reportTocError.value = ''
  reportEditorContent.value = REPORT_CONTENT
}
const loadReportConfiguration = (report: ResearchReportItem) => {
  invalidateReportGeneration()
  const loaded = createReportConfigurationState(
    report,
    REPORT_INDUSTRY_CHAIN_OPTIONS,
  )
  activeReportId.value = report.id
  reportForm.value = loaded.form
  reportReferenceFiles.value = []
  reportReferenceFileCount.value = loaded.referenceFileCount
  resetReportScopeInputs()
  if (loaded.form.industryChainSource === 'custom') {
    reportIndustryChainSearch.value = loaded.form.industryChainName
  }
  reportRegionSearch.value = ''
  reportRegionOpen.value = false
  reportTocRows.value = buildReportTocRows(report.toc)
  reportTocDirty.value = false
  reportTocError.value = ''
  reportEditorContent.value = buildDynamicReportContent({
    baseHtml: REPORT_CONTENT,
    form: loaded.form,
    jobNames: resolveReportJobNames(
      loaded.form.jobIds,
      RESEARCH_JOB_CANDIDATES,
      loaded.form.customJobNames,
    ),
    referenceFileCount: loaded.referenceFileCount,
    generatedDate: report.date,
  })
}
const editReport = (report: ResearchReportItem) => {
  loadReportConfiguration(report)
  currentReportView.value = 'preview'
}
const previewReport = (report?: ResearchReportItem) => {
  if (report) loadReportConfiguration(report)
  currentReportView.value = 'preview'
}
const downloadReport = async (report: ResearchReportItem) => {
  loadReportConfiguration(report)
  await nextTick()
  await printReportPdf()
}
const deleteReport = (reportId: number) => {
  invalidateReportGeneration()
  reportRows.value = reportRows.value.filter((report) => report.id !== reportId)
}
const validateReportParameters = () => {
  reportCreateValidation.value = validateReportForm(reportForm.value, {
    regionOptions: reportRegionOptions,
  })
  return reportCreateValidation.value === null
}
const initializeReportTocFromForm = () => {
  if (reportTocRows.value.length === 0) {
    reportTocRows.value = buildReportTocRows(REPORT_TOC)
  }
  return true
}
const validateReportToc = () => {
  const invalidId = findEmptyReportTocTitle(reportTocRows.value)
  if (invalidId) {
    reportTocError.value = '目录标题不能为空'
    nextTick(() => {
      document.querySelector<HTMLInputElement>(
        `[data-report-toc-id="${invalidId}"]`,
      )?.focus()
    })
    return false
  }
  reportTocError.value = ''
  return true
}
const setReportReferenceFiles = (event: Event) => {
  const input = event.currentTarget as HTMLInputElement | null
  reportReferenceFiles.value = Array.from(input?.files ?? [])
  reportReferenceFileCount.value = reportReferenceFiles.value.length
}
const countReportTocRows = (
  rows: ReportTocEditorItem[],
  depth = 1
): { chapters: number; sections: number; entries: number } =>
  rows.reduce(
    (summary, row) => {
      if (depth === 1) summary.chapters += 1
      else if (depth === 2) summary.sections += 1
      else summary.entries += 1

      const children = countReportTocRows(row.children, depth + 1)
      summary.chapters += children.chapters
      summary.sections += children.sections
      summary.entries += children.entries
      return summary
    },
    { chapters: 0, sections: 0, entries: 0 }
  )
const reportTocSummary = computed(() => countReportTocRows(reportTocRows.value))
const goToReportCreateStep = (step: ReportCreateStep) => {
  if (step > reportCreateMaxStep.value) return
  if (
    step > reportCreateStep.value
    && reportCreateStep.value === 1
    && (!validateReportParameters() || !initializeReportTocFromForm())
  ) {
    return
  }
  if (step > reportCreateStep.value && step === 3 && !validateReportToc()) {
    return
  }
  reportCreateValidation.value = null
  reportCreateStep.value = step
}
const goToNextReportCreateStep = () => {
  if (reportCreateStep.value === 1) {
    if (!validateReportParameters() || !initializeReportTocFromForm()) return
    reportCreateMaxStep.value = Math.max(reportCreateMaxStep.value, 2) as ReportCreateStep
    reportCreateStep.value = 2
    return
  }
  if (reportCreateStep.value === 2 && validateReportToc()) {
    reportCreateMaxStep.value = 3
    reportCreateStep.value = 3
  }
}
const goToPreviousReportCreateStep = () => {
  reportCreateValidation.value = null
  if (reportCreateStep.value > 1) {
    reportCreateStep.value = (reportCreateStep.value - 1) as ReportCreateStep
  }
}
const returnToReportCreate = () => {
  invalidateReportGeneration()
  currentReportView.value = 'create'
  reportCreateStep.value = 3
  reportCreateMaxStep.value = 3
}
const reportSectionChineseNums = ['一', '二', '三', '四', '五', '六', '七', '八', '九', '十']
const reportTocDisplayNum = (path: number[]) => {
  if (path.length === 1) {
    return `${reportSectionChineseNums[path[0]] ?? path[0] + 1}、`
  }
  return path.map((index) => index + 1).join('.')
}
const updateReportTocTree = (
  rows: ReportTocEditorItem[],
  targetId: string,
  updater: (node: ReportTocEditorItem) => ReportTocEditorItem
): ReportTocEditorItem[] =>
  rows.map((row) => {
    if (row.id === targetId) return updater(row)
    if (!row.children.length) return row
    return { ...row, children: updateReportTocTree(row.children, targetId, updater) }
  })

const addReportTocChapter = () => {
  reportTocRows.value = [
    ...reportTocRows.value,
    { id: createReportTocId(), title: '新增章节', children: [{ id: createReportTocId(), title: '新增小节', children: [] }] },
  ]
  reportTocDirty.value = true
  reportTocError.value = ''
}
const removeReportTocNode = (tocId: string) => {
  const nextRows = removeReportTocNodeById(reportTocRows.value, tocId)
  if (nextRows === reportTocRows.value) return
  reportTocRows.value = nextRows
  reportTocDirty.value = true
  reportTocError.value = ''
}
const updateReportTocTitle = (tocId: string, title: string) => {
  reportTocRows.value = updateReportTocTree(reportTocRows.value, tocId, (toc) => ({
    ...toc,
    title,
  }))
  reportTocDirty.value = true
  reportTocError.value = ''
}
const canAddReportTocChild = (depth: number) => depth < 3
const reportTocPlaceholder = (depth: number) => {
  if (depth === 1) return '新增小节'
  if (depth === 2) return '新增条目'
  return '新增内容'
}
const addReportTocChild = (tocId: string, depth: number) => {
  if (!canAddReportTocChild(depth)) return
  reportTocRows.value = updateReportTocTree(reportTocRows.value, tocId, (toc) => ({
    ...toc,
    children: [...toc.children, { id: createReportTocId(), title: reportTocPlaceholder(depth), children: [] }],
  }))
  reportTocDirty.value = true
  reportTocError.value = ''
}
const removeReportTocChild = (tocId: string) => {
  const nextRows = removeReportTocNodeById(reportTocRows.value, tocId)
  if (nextRows === reportTocRows.value) return
  reportTocRows.value = nextRows
  reportTocDirty.value = true
  reportTocError.value = ''
}
const serializeReportToc = (rows: ReportTocEditorItem[]): ReportTocItem[] =>
  rows.map((row) => ({
    title: row.title,
    children: row.children.length ? serializeReportToc(row.children) : undefined,
  }))
const reportTocRootRows = computed(() =>
  reportTocRows.value.map((node, index) => ({
    id: node.id,
    title: node.title,
    num: node.title === '数据来源说明' ? '' : reportTocDisplayNum([index]),
    path: [index],
    depth: 1,
    children: node.children,
  }))
)
const reportTocChildRows = (children: ReportTocEditorItem[], path: number[]) =>
  children.map((node, index) => ({
    id: node.id,
    title: node.title,
    num: reportTocDisplayNum([...path, index]),
    path: [...path, index],
    depth: path.length + 1,
    children: node.children,
  }))
const formatReportDate = (date = new Date()) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`

const createGeneratedReportDraft = (snapshot: ReportGenerationSnapshot) => {
  reportRows.value = applyReportGeneration(reportRows.value, snapshot)
  activeReportId.value = snapshot.report.id
}
const generateReportPreview = () => {
  if (reportGenerationPending.value) return
  let snapshot: ReportGenerationSnapshot
  const previousActiveReportId = activeReportId.value
  const previousEditorContent = reportEditorContent.value
  try {
    snapshot = createReportGenerationSnapshot({
      rows: reportRows.value,
      activeReportId: activeReportId.value,
      form: reportForm.value,
      toc: serializeReportToc(reportTocRows.value),
      referenceFileCount: reportReferenceFileCount.value,
      generatedDate: formatReportDate(),
      jobOptions: RESEARCH_JOB_CANDIDATES,
    })
  } catch {
    reportGenerationError.value = '报告生成失败，请重试或返回配置检查参数。'
    currentReportView.value = 'generating'
    return
  }
  reportGenerationPending.value = true
  reportGenerationError.value = ''
  currentReportView.value = 'generating'
  reportGenerationController.schedule((token) => {
    let committed = false
    try {
      const nextEditorContent = buildDynamicReportContent({
        baseHtml: REPORT_CONTENT,
        form: snapshot.report,
        jobNames: snapshot.jobNames,
        referenceFileCount: snapshot.report.referenceFileCount,
        generatedDate: snapshot.report.date,
      })
      if (!reportGenerationController.isCurrent(token)) return
      createGeneratedReportDraft(snapshot)
      committed = true
      reportEditorContent.value = nextEditorContent
      currentReportView.value = 'preview'
    } catch {
      if (!reportGenerationController.isCurrent(token)) return
      if (committed) {
        reportRows.value = rollbackReportGeneration(reportRows.value, snapshot)
        activeReportId.value = previousActiveReportId
        reportEditorContent.value = previousEditorContent
      }
      reportGenerationError.value = '报告生成失败，请重试或返回配置检查参数。'
    } finally {
      if (reportGenerationController.isCurrent(token)) {
        reportGenerationPending.value = false
      }
    }
  }, 900)
}
const updateReportEditorContent = (event: Event) => {
  const target = event.currentTarget as HTMLElement | null
  if (!target) return
  reportEditorContent.value = target.innerHTML
}
const captureReportEditorContent = () => {
  if (reportEditableRef.value) {
    reportEditorContent.value = reportEditableRef.value.innerHTML
  }
}
const saveReport = () => {
  captureReportEditorContent()
  const now = new Date()
  reportLastSaveTime.value = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`
  reportRows.value = reportRows.value.map((report) =>
    report.id === activeReportId.value
      ? {
          ...report,
          status: 'done',
          toc: serializeReportToc(reportTocRows.value),
        }
      : report
  )
}
const exportReportAds = () => {
  const currentReport = reportRows.value.find((report) => report.id === activeReportId.value)
  const reportSnapshot: ResearchReportItem = currentReport ?? {
    id: activeReportId.value,
    ...reportForm.value,
    jobIds: [...reportForm.value.jobIds],
    date: formatReportDate(),
    status: 'draft',
    referenceFileCount: reportReferenceFileCount.value,
    toc: serializeReportToc(reportTocRows.value),
  }
  const title = reportSnapshot.title
  const metadata = createReportAdsMetadata(
    reportSnapshot,
    RESEARCH_JOB_CANDIDATES,
  )
  const adsData = {
    _format: 'ADS',
    _version: '1.0',
    _description: '专业群产业调研分析数据标准文件',
    _generated: new Date().toISOString(),
    metadata: {
      ...metadata,
      institution: '示范院校',
    },
    tocStructure: reportSnapshot.toc,
  }
  const blob = new Blob([JSON.stringify(adsData, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = `${title.replace(/[/\\?%*:|"<>]/g, '_')}.ads`
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}
const nextFrame = () => new Promise<void>((resolve) => window.requestAnimationFrame(() => resolve()))

const buildReportExportNode = (title: string, contentHtml: string) => {
  const exportShell = document.createElement('div')
  exportShell.className = 'report-export-shell'
  exportShell.setAttribute('aria-hidden', 'true')
  const exportDoc = document.createElement('article')
  exportDoc.className = 'report-preview-doc report-export-doc'
  exportDoc.innerHTML = contentHtml
  const footer = document.createElement('p')
  footer.className = 'report-export-footer'
  footer.textContent = `${title}｜专业群产业调研分析平台自动生成`
  exportDoc.appendChild(footer)
  exportShell.appendChild(exportDoc)
  document.body.appendChild(exportShell)
  return exportShell
}
const printReportPdf = async () => {
  captureReportEditorContent()
  const title = activeReport.value?.title ?? reportForm.value.title
  const contentHtml = reportEditableRef.value?.innerHTML?.trim() || reportEditorContent.value
  const exportShell = buildReportExportNode(title, contentHtml)
  try {
    await nextFrame()
    await nextFrame()
    await new Promise((resolve) => window.setTimeout(resolve, 140))
    const exportDoc = exportShell.querySelector('.report-export-doc') as HTMLElement | null
    if (!exportDoc) return
    const [{ default: html2canvas }, jsPdfModule] = await Promise.all([
      import('html2canvas'),
      import('jspdf'),
    ])
    const jsPDFCtor = (jsPdfModule as { jsPDF?: any; default?: any }).jsPDF
      ?? (jsPdfModule as { default?: { jsPDF?: any } }).default?.jsPDF
      ?? (jsPdfModule as { default?: any }).default
    const canvas = await html2canvas(exportDoc, {
      scale: 2,
      backgroundColor: '#ffffff',
      useCORS: true,
      windowWidth: exportDoc.scrollWidth,
      windowHeight: exportDoc.scrollHeight,
      scrollX: 0,
      scrollY: 0,
      logging: false,
    })
    const pdf = new jsPDFCtor({
      unit: 'mm',
      format: 'a4',
      orientation: 'portrait',
    })
    const pageWidth = pdf.internal.pageSize.getWidth()
    const pageHeight = pdf.internal.pageSize.getHeight()
    const marginX = 10
    const marginTop = 10
    const marginBottom = 12
    const usableWidth = pageWidth - marginX * 2
    const usableHeight = pageHeight - marginTop - marginBottom
    const pageHeightPx = Math.floor((canvas.width * usableHeight) / usableWidth)
    let renderedHeight = 0
    let pageIndex = 0
    while (renderedHeight < canvas.height) {
      const sliceHeight = Math.min(pageHeightPx, canvas.height - renderedHeight)
      const pageCanvas = document.createElement('canvas')
      pageCanvas.width = canvas.width
      pageCanvas.height = sliceHeight
      const ctx = pageCanvas.getContext('2d')
      if (!ctx) break
      ctx.fillStyle = '#ffffff'
      ctx.fillRect(0, 0, pageCanvas.width, pageCanvas.height)
      ctx.drawImage(
        canvas,
        0,
        renderedHeight,
        canvas.width,
        sliceHeight,
        0,
        0,
        pageCanvas.width,
        pageCanvas.height,
      )
      const imageData = pageCanvas.toDataURL('image/jpeg', 0.98)
      if (pageIndex > 0) pdf.addPage()
      const imageHeight = (sliceHeight * usableWidth) / canvas.width
      pdf.addImage(imageData, 'JPEG', marginX, marginTop, usableWidth, imageHeight, undefined, 'FAST')
      renderedHeight += sliceHeight
      pageIndex += 1
    }
    pdf.save(`${title.replace(/[/\\?%*:|"<>]/g, '_')}.pdf`)
  } finally {
    exportShell.remove()
  }
}
const openAddJobDialog = () => {
  addJobSearch.value = ''
  selectedCandidateIds.value = []
  addJobDialogOpen.value = true
}
const closeAddJobDialog = () => {
  addJobDialogOpen.value = false
}
const createBlankBasicInfoForm = (): JobBasicEditForm => ({
  name: '',
  occupation: '',
  occupationCode: '',
  level: '初级',
  chainIndustry: '',
  industryNodeId: INDUSTRY_NODES[0]?.id ?? '',
  relatedCompanies: '',
  groupName: '',
  salaryRange: '',
  demandLevel: '待评估',
  demandVolume: '',
  education: '大专及以上',
  experience: '不限',
  careerPath: '',
  workSummary: '',
  requirements: ''
})
const createManualJobId = (name: string) => {
  const suffix = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 16)
  return `manual-job-${Date.now().toString(36)}${suffix ? `-${suffix}` : ''}`
}
const resetTaskForm = () => {
  taskDialogMode.value = 'create'
  editingTaskIndex.value = null
  taskForm.value = {
    name: '',
    description: '',
    abilities: []
  }
}
const openTaskDialog = (task?: JobTask, index?: number) => {
  if (task && typeof index === 'number') {
    taskDialogMode.value = 'edit'
    editingTaskIndex.value = index
    taskForm.value = {
      name: task.name,
      description: task.description,
      abilities: [...task.abilities]
    }
  } else {
    resetTaskForm()
  }
  taskDialogOpen.value = true
}
const openNewTaskDialog = () => openTaskDialog()
const closeTaskDialog = () => {
  taskDialogOpen.value = false
  resetTaskForm()
}
const openCourseDialog = () => {
  courseSearch.value = ''
  courseDialogOpen.value = true
}
const closeCourseDialog = () => {
  courseDialogOpen.value = false
}
const resetAbilityImportDialog = () => {
  abilityImportMode.value = 'append'
  abilityImportFileName.value = ''
  abilityImportDraft.value = []
  abilityImportErrors.value = []
  if (abilityImportFileInput.value) {
    abilityImportFileInput.value.value = ''
  }
}
const openAbilityImportDialog = () => {
  resetAbilityImportDialog()
  abilityImportDialogOpen.value = true
}
const closeAbilityImportDialog = () => {
  abilityImportDialogOpen.value = false
  resetAbilityImportDialog()
}
const triggerAbilityImportFileSelect = () => {
  abilityImportFileInput.value?.click()
}
const downloadAbilityTemplate = async () => {
  await downloadAbilityTemplateWorkbook()
}
const handleAbilityImportFileChange = async (event: Event) => {
  const input = event.target as HTMLInputElement | null
  const file = input?.files?.[0]
  if (!file || !selectedJob.value) return

  abilityImportFileName.value = file.name
  const result = await parseAbilityImportWorkbook(file, selectedJob.value.name)
  abilityImportDraft.value = result.abilities
  abilityImportErrors.value = result.errors
}
const abilityImportReady = computed(() => abilityImportDraft.value.length > 0 && abilityImportErrors.value.length === 0)
const abilityImportDuplicateCount = computed(() => {
  const existingNames = new Set(selectedJobDetail.value.abilities.map((ability) => ability.name))
  return abilityImportDraft.value.filter((ability) => existingNames.has(ability.name)).length
})
const abilityImportAddCount = computed(() => abilityImportDraft.value.length - abilityImportDuplicateCount.value)
const abilityEditDuplicateName = computed(() => {
  const draftName = abilityForm.value.name.trim()
  if (!draftName) return false
  return selectedJobDetail.value.abilities.some(
    (ability) => ability.name === draftName && ability.name !== editingAbilityName.value
  )
})
const abilityEditReady = computed(() =>
  abilityForm.value.name.trim() !== '' &&
  abilityForm.value.definition.trim() !== '' &&
  !abilityEditDuplicateName.value
)
const abilityImportSummary = computed(() => {
  if (!abilityImportFileName.value) return ''
  if (abilityImportErrors.value.length > 0) {
    return `已读取文件：${abilityImportFileName.value}，但还有 ${abilityImportErrors.value.length} 个填写问题需要修正。`
  }
  if (abilityImportMode.value === 'replace') {
    return `已解析 ${abilityImportDraft.value.length} 条能力项，导入后将直接覆盖当前岗位现有能力项。`
  }
  return `已解析 ${abilityImportDraft.value.length} 条能力项，其中可新增 ${abilityImportAddCount.value} 条，重复 ${abilityImportDuplicateCount.value} 条将在增量导入时跳过。`
})
const applyAbilityImport = () => {
  const jobId = selectedJobId.value
  if (!jobId || !abilityImportReady.value) return

  const imported = abilityImportDraft.value.map(cloneJobAbility)
  let nextAbilities: JobAbility[]

  if (abilityImportMode.value === 'replace') {
    nextAbilities = imported
  } else {
    const existing = editableJobAbilitiesForId(jobId)
    const existingNames = new Set(existing.map((ability) => ability.name))
    nextAbilities = [
      ...existing,
      ...imported.filter((ability) => !existingNames.has(ability.name))
    ]
  }

  editableAbilitiesByJobId.value = {
    ...editableAbilitiesByJobId.value,
    [jobId]: nextAbilities
  }
  closeAbilityImportDialog()
}
const openAbilityDialog = (ability: JobAbility) => {
  editingAbilityName.value = ability.name
  abilityForm.value = {
    name: ability.name,
    category: ability.category as AbilityCategoryOption,
    definition: ability.definition
  }
  abilityEditDialogOpen.value = true
}
const closeAbilityDialog = () => {
  abilityEditDialogOpen.value = false
  editingAbilityName.value = ''
  abilityForm.value = {
    name: '',
    category: '知识',
    definition: ''
  }
}
const saveAbilityDialog = () => {
  const jobId = selectedJobId.value
  if (!jobId || !abilityEditReady.value || !editingAbilityName.value) return

  const result = applyAbilityEdit({
    abilities: editableJobAbilitiesForId(jobId),
    tasks: editableJobTasksForId(jobId),
    originalName: editingAbilityName.value,
    nextAbility: {
      name: abilityForm.value.name.trim(),
      category: abilityForm.value.category,
      definition: abilityForm.value.definition.trim()
    }
  })

  editableAbilitiesByJobId.value = {
    ...editableAbilitiesByJobId.value,
    [jobId]: result.abilities
  }
  editableTasksByJobId.value = {
    ...editableTasksByJobId.value,
    [jobId]: result.tasks
  }
  closeAbilityDialog()
}
const requestDeleteAbility = (abilityName: string) => {
  deletingAbilityName.value = abilityName
  abilityDeleteConfirmOpen.value = true
}
const closeAbilityDeleteConfirm = () => {
  abilityDeleteConfirmOpen.value = false
  deletingAbilityName.value = ''
}
const confirmDeleteAbility = () => {
  const jobId = selectedJobId.value
  if (!jobId || !deletingAbilityName.value) return
  const deletedAbilityName = deletingAbilityName.value
  const nextAbilities = editableJobAbilitiesForId(jobId).filter(
    (ability) => ability.name !== deletedAbilityName
  )
  const nextTasks = deleteAbilityReferencesFromTasks(editableJobTasksForId(jobId), deletedAbilityName)

  editableAbilitiesByJobId.value = {
    ...editableAbilitiesByJobId.value,
    [jobId]: nextAbilities
  }
  editableTasksByJobId.value = {
    ...editableTasksByJobId.value,
    [jobId]: nextTasks
  }
  closeAbilityDeleteConfirm()
}
const createBasicInfoForm = (): JobBasicEditForm => {
  const job = selectedJobBasic.value
  const detail = selectedJobDetail.value
  return {
    name: job?.name ?? '',
    occupation: job?.occupation ?? '',
    occupationCode: job?.occupationCode ?? '',
    level: selectedJobLevel.value,
    chainIndustry: selectedJobChainIndustry.value,
    industryNodeId: job?.industryNodeId ?? '',
    relatedCompanies: detail.relatedCompanies,
    groupName: job?.groupName ?? '',
    salaryRange: detail.salaryRange,
    demandLevel: detail.demandLevel,
    demandVolume: detail.demandVolume,
    education: detail.education,
    experience: detail.experience,
    careerPath: detail.careerPath,
    workSummary: detail.workSummary,
    requirements: detail.requirements
  }
}
const createIndustryEntityForm = (
  entityType: IndustryEntityDialogType,
  entityId = selectedJobBasic.value?.industryNodeId ?? ''
): IndustryEntityEditForm => {
  const fallbackIndustryId = selectedJobBasic.value?.industryNodeId ?? INDUSTRY_NODES[0]?.id ?? ''
  const industryId = entityType === 'chain'
    ? ''
    : entityId || fallbackIndustryId
  const sourceIndustry = industryNodesForBuild.value.find((industry) => industry.id === industryId)
  const chainId = entityType === 'chain'
    ? entityId || sourceIndustry?.chainId || INDUSTRY_CHAINS[0]?.id || ''
    : sourceIndustry?.chainId || INDUSTRY_CHAINS[0]?.id || ''
  const sourceChain = industryChainsForBuild.value.find((chain) => chain.id === chainId)
  const sourceChainName = sourceChain?.name ?? ''
  const sourceIndustryName = sourceIndustry?.name ?? ''
  return {
    entityType,
    chainId,
    industryId,
    chainName: sourceChainName,
    chainDescription: chainDescriptionForId(chainId, sourceChainName),
    chainFocusTag: chainFocusTagForId(chainId),
    industryName: sourceIndustryName,
    industryDescription: sourceIndustry ? industryDescriptionForId(sourceIndustry.id, sourceIndustry.name) : '',
    industryChainId: chainId,
    industryStage: sourceIndustry ? industryStageForNode(sourceIndustry) : (industryStageByChainId[chainId] ?? 'midstream'),
    industryKeyFields: sourceIndustry ? industryKeyFieldsForId(sourceIndustry.id) : '',
    industryLeadSignals: sourceIndustry ? industryLeadSignalsForId(sourceIndustry.id) : ''
  }
}
const basicInfoDialogTitle = computed(() => {
  if (manualJobDialogOpen.value) return '添加单个岗位'
  if (industryEntityForm.value.entityType === 'chain') return '编辑产业链信息'
  if (industryEntityForm.value.entityType === 'industry') return '编辑产业信息'
  return '编辑基本信息'
})
const basicInfoDialogCrumb = computed(() => {
  if (manualJobDialogOpen.value) return '手动添加岗位'
  if (industryEntityForm.value.entityType === 'chain') return '编辑产业链信息'
  if (industryEntityForm.value.entityType === 'industry') return '编辑产业信息'
  return '编辑基本信息'
})
const openBasicInfoDialog = () => {
  if (!selectedJob.value) return
  basicInfoForm.value = createBasicInfoForm()
  industryEntityForm.value = createIndustryEntityForm('job', basicInfoForm.value.industryNodeId)
  basicInfoDialogOpen.value = true
}
const openManualJobDialog = () => {
  basicInfoForm.value = createBlankBasicInfoForm()
  basicInfoForm.value.groupName = jobGroupOptions.value[0] ?? ''
  industryEntityForm.value = createIndustryEntityForm('job', basicInfoForm.value.industryNodeId)
  addJobDialogOpen.value = false
  manualJobDialogOpen.value = true
}
const openIndustryEntityDialog = (entityType: 'chain' | 'industry', entityId: string) => {
  selectedGraphJobId.value = ''
  hoverKey.value = entityType === 'chain' ? `chain:${entityId}` : `industry:${entityId}`
  industryEntityForm.value = createIndustryEntityForm(entityType, entityId)
  basicInfoDialogOpen.value = true
}
const closeBasicInfoDialog = () => {
  basicInfoDialogOpen.value = false
}
const closeManualJobDialog = () => {
  manualJobDialogOpen.value = false
}
const syncIndustryEntityChainSelection = () => {
  const chain = industryChainsForBuild.value.find((item) => item.id === industryEntityForm.value.industryChainId)
  if (!chain) return
  industryEntityForm.value.chainId = chain.id
  industryEntityForm.value.chainName = chain.name
  industryEntityForm.value.chainDescription = chainDescriptionForId(chain.id, chain.name)
  industryEntityForm.value.chainFocusTag = chainFocusTagForId(chain.id)
  if (industryEntityForm.value.entityType === 'job') {
    const firstIndustry = industryNodesForBuild.value.find((industry) => industry.chainId === chain.id)
    industryEntityForm.value.industryId = firstIndustry?.id ?? ''
    syncIndustrySelection()
  }
}
const syncIndustrySelection = () => {
  const industry = industryNodesForBuild.value.find((item) => item.id === industryEntityForm.value.industryId)
  if (!industry) return
  const chain = industryChainsForBuild.value.find((item) => item.id === industry.chainId)
  industryEntityForm.value.industryChainId = industry.chainId
  industryEntityForm.value.chainId = industry.chainId
  industryEntityForm.value.chainName = chain?.name ?? ''
  industryEntityForm.value.chainDescription = chainDescriptionForId(industry.chainId, chain?.name ?? '')
  industryEntityForm.value.chainFocusTag = chainFocusTagForId(industry.chainId)
  industryEntityForm.value.industryName = industry.name
  industryEntityForm.value.industryDescription = industryDescriptionForId(industry.id, industry.name)
  industryEntityForm.value.industryStage = industryStageForNode(industry)
  industryEntityForm.value.industryKeyFields = industryKeyFieldsForId(industry.id)
  industryEntityForm.value.industryLeadSignals = industryLeadSignalsForId(industry.id)
  basicInfoForm.value.industryNodeId = industry.id
  basicInfoForm.value.chainIndustry = `${chain?.name ?? ''} - ${industry.name}`
}
const normalizeDemandVolume = () => {
  basicInfoForm.value.demandVolume = basicInfoForm.value.demandVolume.replace(/[^\d,]/g, '')
}
const basicInfoFormReady = computed(() => {
  const form = basicInfoForm.value
  const entity = industryEntityForm.value
  const industryReady = entity.chainName.trim() !== ''
    && (entity.entityType === 'chain' || (entity.industryName.trim() !== '' && entity.industryChainId.trim() !== ''))
  if (entity.entityType !== 'job') return industryReady
  if (manualJobDialogOpen.value) {
    return form.name.trim() !== ''
  }
  return form.name.trim() !== ''
    && form.occupation.trim() !== ''
    && /^[0-9-]+$/.test(form.occupationCode.trim())
    && industryReady
})
const upsertIndustryEntitiesFromForm = () => {
  const entity = industryEntityForm.value
  const chainName = entity.chainName.trim()
  const industryName = entity.industryName.trim()
  let chainId = entity.industryChainId || entity.chainId
  if (!chainId || !industryChainsForBuild.value.some((chain) => chain.id === chainId)) {
    chainId = createCustomIndustryId('chain', chainName)
  }

  if (!INDUSTRY_CHAINS.some((chain) => chain.id === chainId) && !customIndustryChains.value.some((chain) => chain.id === chainId)) {
    customIndustryChains.value = [
      ...customIndustryChains.value,
      { id: chainId, name: chainName, description: entity.chainDescription.trim(), focusTag: entity.chainFocusTag.trim() }
    ]
  }
  industryChainOverrides.value = {
    ...industryChainOverrides.value,
    [chainId]: {
      name: chainName,
      description: entity.chainDescription.trim(),
      focusTag: entity.chainFocusTag.trim()
    }
  }

  if (entity.entityType === 'chain') {
    return { chainId, industryNodeId: entity.industryId, chainIndustry: chainName }
  }

  let industryNodeId = entity.industryId
  if (!industryNodeId || !industryNodesForBuild.value.some((industry) => industry.id === industryNodeId)) {
    industryNodeId = createCustomIndustryId('industry', `${chainName}-${industryName}`)
  }
  if (!INDUSTRY_NODES.some((industry) => industry.id === industryNodeId) && !customIndustryNodes.value.some((industry) => industry.id === industryNodeId)) {
    customIndustryNodes.value = [
      ...customIndustryNodes.value,
      {
        id: industryNodeId,
        name: industryName,
        chainId,
        description: entity.industryDescription.trim(),
        stage: entity.industryStage,
        keyFields: entity.industryKeyFields.trim(),
        leadSignals: entity.industryLeadSignals.trim()
      }
    ]
  }
  industryNodeOverrides.value = {
    ...industryNodeOverrides.value,
    [industryNodeId]: {
      name: industryName,
      description: entity.industryDescription.trim(),
      chainId,
      stage: entity.industryStage,
      keyFields: entity.industryKeyFields.trim(),
      leadSignals: entity.industryLeadSignals.trim()
    }
  }
  return {
    chainId,
    industryNodeId,
    chainIndustry: `${chainName} - ${industryName}`
  }
}
const saveIndustryEntityInfo = () => {
  if (!basicInfoFormReady.value) return
  upsertIndustryEntitiesFromForm()
  closeBasicInfoDialog()
  updateGraphLines()
}
const saveBasicInfo = () => {
  const job = selectedJob.value
  if (!job || !basicInfoFormReady.value) return

  const form = basicInfoForm.value
  const { industryNodeId, chainIndustry } = upsertIndustryEntitiesFromForm()
  jobBasicOverrides.value = {
    ...jobBasicOverrides.value,
    [job.id]: {
      name: form.name.trim(),
      occupation: form.occupation.trim(),
      occupationCode: form.occupationCode.trim(),
      level: form.level.trim(),
      chainIndustry,
      industryNodeId,
      relatedCompanies: form.relatedCompanies.trim(),
      groupName: form.groupName.trim(),
      salaryRange: form.salaryRange.trim(),
      demandLevel: form.demandLevel.trim(),
      demandVolume: form.demandVolume.trim(),
      education: form.education.trim(),
      experience: form.experience.trim(),
      careerPath: form.careerPath.trim(),
      workSummary: form.workSummary.trim(),
      requirements: form.requirements.trim()
    }
  }
  hoverKey.value = ''
  closeBasicInfoDialog()
  updateGraphLines()
}
const saveManualJob = () => {
  if (!basicInfoFormReady.value) return

  const form = basicInfoForm.value
  const { industryNodeId, chainIndustry } = upsertIndustryEntitiesFromForm()
  const jobId = createManualJobId(form.name.trim())
  const nextJob: JobCard = {
    id: jobId,
    name: form.name.trim(),
    groupId: `manual-${industryNodeId || 'custom'}`,
    groupName: jobGroupsEnabled.value ? (form.groupName.trim() || '手动添加岗位群') : '',
    occupation: form.occupation.trim(),
    occupationCode: form.occupationCode.trim(),
    taskCount: 0,
    abilityCount: 0,
    industryNodeId
  }

  addedJobCards.value = [...addedJobCards.value, nextJob]
  jobBasicOverrides.value = {
    ...jobBasicOverrides.value,
    [jobId]: {
      name: nextJob.name,
      occupation: nextJob.occupation,
      occupationCode: nextJob.occupationCode,
      level: form.level.trim(),
      chainIndustry,
      industryNodeId,
      relatedCompanies: form.relatedCompanies.trim(),
      groupName: nextJob.groupName,
      salaryRange: form.salaryRange.trim(),
      demandLevel: form.demandLevel.trim(),
      demandVolume: form.demandVolume.trim(),
      education: form.education.trim(),
      experience: form.experience.trim(),
      careerPath: form.careerPath.trim(),
      workSummary: form.workSummary.trim(),
      requirements: form.requirements.trim()
    }
  }
  editableTasksByJobId.value = { ...editableTasksByJobId.value, [jobId]: [] }
  editableAbilitiesByJobId.value = { ...editableAbilitiesByJobId.value, [jobId]: [] }
  manualJobCourseIds.value = { ...manualJobCourseIds.value, [jobId]: [] }
  selectedJobId.value = jobId
  selectedGraphJobId.value = ''
  activeDetailTab.value = 'basic'
  hoverKey.value = ''
  addJobDialogOpen.value = false
  closeManualJobDialog()
  updateGraphLines()
}
const importTaskTemplate = () => {
  taskForm.value = {
    name: '模型推理性能优化',
    description: '基于业务并发量和响应时延要求，完成模型推理服务压测、参数调优与资源配置优化。',
    abilities: ['模型推理流程理解', '性能监控与日志分析', '容器资源配置'].filter((abilityName) =>
      taskAbilityOptions.value.some((ability) => ability.name === abilityName)
    )
  }
}
const taskFormReady = computed(() => taskForm.value.name.trim() !== '' && taskForm.value.description.trim() !== '')
const taskAbilityOptions = computed(() => selectedJobDetail.value.abilities.map((ability) => ({
  name: ability.name,
  category: ability.category
})))
const toggleTaskAbility = (abilityName: string) => {
  const selected = new Set(taskForm.value.abilities)
  if (selected.has(abilityName)) {
    selected.delete(abilityName)
  } else {
    selected.add(abilityName)
  }
  taskForm.value = {
    ...taskForm.value,
    abilities: Array.from(selected)
  }
}
const saveManualTask = () => {
  const jobId = selectedJobId.value
  if (!jobId || !taskFormReady.value) return

  const nextTask: JobTask = {
    name: taskForm.value.name.trim(),
    description: taskForm.value.description.trim(),
    abilities: taskForm.value.abilities.length > 0 ? [...taskForm.value.abilities] : ['待关联能力项']
  }
  const nextTasks = editableJobTasksForId(jobId)
  if (taskDialogMode.value === 'edit' && editingTaskIndex.value !== null) {
    nextTasks.splice(editingTaskIndex.value, 1, nextTask)
  } else {
    nextTasks.push(nextTask)
  }

  editableTasksByJobId.value = { ...editableTasksByJobId.value, [jobId]: nextTasks }
  closeTaskDialog()
}
const deleteJobTask = (index: number) => {
  const jobId = selectedJobId.value
  if (!jobId) return

  const nextTasks = editableJobTasksForId(jobId)
  nextTasks.splice(index, 1)
  editableTasksByJobId.value = { ...editableTasksByJobId.value, [jobId]: nextTasks }
}
const importTemplateJobs = () => {
  templateJobsImported.value = true
  removedJobIds.value = []
  manualJobCourseIds.value = {}
  editableTasksByJobId.value = {}
  editableAbilitiesByJobId.value = {}
  selectedCandidateIds.value = []
  selectedJobId.value = ''
  activeDetailTab.value = 'basic'
  addJobDialogOpen.value = false
  closeCourseDialog()
}
const removeJobFromBuild = (jobId: string) => {
  addedJobCards.value = addedJobCards.value.filter((job) => job.id !== jobId)
  if (templateJobsImported.value && JOB_CARDS.some((job) => job.id === jobId)) {
    removedJobIds.value = Array.from(new Set([...removedJobIds.value, jobId]))
  }
  const { [jobId]: _removed, ...restCourseRelations } = manualJobCourseIds.value
  manualJobCourseIds.value = restCourseRelations
  const { [jobId]: _removedTasks, ...restEditableTasks } = editableTasksByJobId.value
  editableTasksByJobId.value = restEditableTasks
  const { [jobId]: _removedAbilities, ...restAbilities } = editableAbilitiesByJobId.value
  editableAbilitiesByJobId.value = restAbilities
  const { [jobId]: _removedBasicInfo, ...restBasicInfo } = jobBasicOverrides.value
  jobBasicOverrides.value = restBasicInfo
  hoverKey.value = ''
  if (selectedJobId.value === jobId) {
    selectedJobId.value = ''
    activeDetailTab.value = 'basic'
    closeBasicInfoDialog()
    closeTaskDialog()
    closeCourseDialog()
  }
}
const toggleSelectedJobCourse = (courseId: string) => {
  const job = selectedJob.value
  if (!job) return

  const next = new Set(courseIdsForJob(job.id))
  if (next.has(courseId)) {
    next.delete(courseId)
  } else {
    next.add(courseId)
  }
  manualJobCourseIds.value = {
    ...manualJobCourseIds.value,
    [job.id]: Array.from(next)
  }
  hoverKey.value = ''
}
const addSelectedJobCourse = (courseId: string) => {
  const job = selectedJob.value
  if (!job || selectedJobCourseIds.value.includes(courseId)) return

  manualJobCourseIds.value = {
    ...manualJobCourseIds.value,
    [job.id]: [...courseIdsForJob(job.id), courseId]
  }
  hoverKey.value = ''
  closeCourseDialog()
}
const removeSelectedJobCourse = (courseId: string) => {
  const job = selectedJob.value
  if (!job) return

  manualJobCourseIds.value = {
    ...manualJobCourseIds.value,
    [job.id]: courseIdsForJob(job.id).filter((id) => id !== courseId)
  }
  hoverKey.value = ''
}
const isCandidateSelected = (candidateId: string) => selectedCandidateIds.value.includes(candidateId)
const toggleCandidate = (candidate: ResearchJobCandidate) => {
  if (existingJobIds.value.has(candidate.id)) return
  selectedCandidateIds.value = isCandidateSelected(candidate.id)
    ? selectedCandidateIds.value.filter((id) => id !== candidate.id)
    : [...selectedCandidateIds.value, candidate.id]
}
const addSelectedJobs = () => {
  const candidates = RESEARCH_JOB_CANDIDATES.filter(
    (candidate) => selectedCandidateIds.value.includes(candidate.id) && !existingJobIds.value.has(candidate.id)
  )
  if (candidates.length === 0) return

  addedJobCards.value = [
    ...addedJobCards.value,
    ...candidates.map((candidate) => ({
      id: candidate.id,
      name: candidate.name,
      groupId: `research-${candidate.industryNodeId}`,
      groupName: candidate.groupName,
      occupation: candidate.occupation,
      occupationCode: candidate.occupationCode,
      taskCount: candidate.taskCount,
      abilityCount: candidate.abilityCount,
      industryNodeId: candidate.industryNodeId
    }))
  ]
  selectedCandidateIds.value = []
  addJobDialogOpen.value = false
}

const detailTabs = [
  { key: 'basic', label: '基本信息' },
  { key: 'tasks', label: '典型工作任务' },
  { key: 'abilities', label: '岗位能力项' },
  { key: 'map', label: '岗位能力图谱' }
]

const updateAbilityLines = async () => {
  await nextTick()
  const root = abilityMapGraphRef.value
  if (!root || activeDetailTab.value !== 'map') {
    abilityLinePaths.value = []
    return
  }

  const rootRect = root.getBoundingClientRect()
  const centerElement = root.querySelector<HTMLElement>('.map-center')

  if (!centerElement || rootRect.width === 0 || rootRect.height === 0) {
    abilityLinePaths.value = []
    return
  }

  const centerRect = centerElement.getBoundingClientRect()
  const fromX = centerRect.left + centerRect.width / 2 - rootRect.left
  const fromY = centerRect.bottom - rootRect.top
  const abilityElements = Array.from(root.querySelectorAll<HTMLElement>('[data-map-ability]'))
  const activeNames = activeAbilityNames.value

  abilityMapBox.value = {
    width: rootRect.width,
    height: rootRect.height
  }
  abilityLinePaths.value = abilityElements
    .filter((element) => activeNames.has(element.dataset.mapAbility ?? ''))
    .map((element) => {
      const rect = element.getBoundingClientRect()
      const toX = rect.left + rect.width / 2 - rootRect.left
      const toY = rect.top - rootRect.top
      const midY = (fromY + toY) / 2
      return {
        key: `job-${element.dataset.mapAbility}`,
        d: `M ${fromX} ${fromY} C ${fromX} ${midY}, ${toX} ${midY}, ${toX} ${toY}`
      }
    })
}

watch([activeDetailTab, selectedJobId], updateAbilityLines, { flush: 'post' })
watch(
  [graphLayout, resultsPortalGraphLayout, currentModule, currentJobSection, selectedJobId, activeResultsPortalTab, selectedGraphJobId],
  updateGraphLines,
  { flush: 'post' }
)
watch([selectedGraphJobId], updateGraphAbilityLines, { flush: 'post' })
watch(
  [currentModule, activeDecisionGroup, activeDecisionPage, activeDecisionPlanModeTab, activeDecisionPlanTab, activeDecisionCourseTab, decisionImprovementState, decisionPlanStatus, decisionCourseStatus],
  () => {
    persistDecisionState()
  }
)
watch(filteredCourseJobAbilityOptions, (options) => {
  if (!courseAbilityDialogOpen.value) return
  const hasSelectedJob = options.some((option) => option.id === selectedCourseAbilityJobId.value)
  if (hasSelectedJob) return
  if (options.length === 0) {
    selectedCourseAbilityJobId.value = ''
    courseAbilityDraft.value = createEmptyCourseAbilityMap()
    return
  }
  pickCourseAbilityJob(options[0].id)
})

const cleanupPortraitCompetencyExplorer = () => {
  portraitCompetencyResizeObserver?.disconnect()
  portraitCompetencyResizeObserver = undefined
  cleanupPortraitCompetencySearch()
  cleanupPortraitCompetencySearch = () => {}
}
const mountPortraitCompetencyExplorer = () => {
  cleanupPortraitCompetencyExplorer()
  const root = portraitCompetencyContainer.value
  if (!root) return
  const search = root.querySelector<HTMLElement>('.competency-search-host')
  if (search) cleanupPortraitCompetencySearch = portraitCompetencyState.bindSearch(search, {
    getAbilities: () => portraitCompetencyGraph.value.abilities,
    onSelect: name => {
      activePortraitCompetencyTaskIndex.value = -1
      activePortraitCompetencyAbilityName.value = name
      void nextTick(() => portraitCompetencyState.scrollToAbility(root, name))
    },
    onClear: resetPortraitCompetencySelection
  })
  const canvas = root.querySelector<HTMLElement>('.competency-map-scroll')
  if (canvas) {
    const updateViewport = () => {
      portraitCompetencyViewportHeight.value = canvas.clientHeight
      portraitCompetencyViewportWidth.value = canvas.clientWidth
    }
    updateViewport()
    portraitCompetencyResizeObserver = new ResizeObserver(updateViewport)
    portraitCompetencyResizeObserver.observe(canvas)
  }
}
watch(portraitCompetencyDialogJobId, async jobId => {
  document.body.classList.toggle('portrait-competency-modal-open', Boolean(jobId))
  await nextTick()
  if (jobId) mountPortraitCompetencyExplorer()
  else cleanupPortraitCompetencyExplorer()
}, { flush: 'post' })

onMounted(() => {
  setPortraitCompetencyBodyMode(isJobCompetencyMapView)
  if (isJobCompetencyMapView) mountPortraitCompetencyExplorer()
  refreshIndustryResearchDemoInitialized()
  window.addEventListener('resize', updateAbilityLines)
  window.addEventListener('resize', updateGraphLines)
  window.addEventListener('resize', updateGraphAbilityLines)
  refreshSyncedTalentContent()
  window.addEventListener('storage', handleIndustryResearchStorage)
  window.addEventListener('talent-plan-levels-changed', handleTalentLevelsChanged)
  window.addEventListener('course-support-matrix-changed', handleCourseMatrixChanged)
  updateAbilityLines()
  updateGraphLines()
  updateGraphAbilityLines()
})

onBeforeUnmount(() => {
  if (renpeiHandoffTimer !== undefined) window.clearTimeout(renpeiHandoffTimer)
  window.removeEventListener('talent-plan-levels-changed', handleTalentLevelsChanged)
  window.removeEventListener('course-support-matrix-changed', handleCourseMatrixChanged)
  cancelJobMatching()
  cleanupPortraitCompetencyExplorer()
  document.body.classList.remove('portrait-competency-modal-open')
  setPortraitCompetencyBodyMode(false)
  clearCompareLoadingTimer()
  clearDecisionPlanTimer()
  clearDecisionCourseTimer()
  clearIndustryResearchTimer()
  clearGraduationOptimizeTimer()
  clearCourseSmartAssociationTimer()
  window.removeEventListener('resize', updateAbilityLines)
  window.removeEventListener('resize', updateGraphLines)
  window.removeEventListener('resize', updateGraphAbilityLines)
  window.removeEventListener('storage', handleIndustryResearchStorage)
})
</script>

<template>
  <main v-if="isStudentCareerPlanView" class="student-plan-shell">
    <aside class="student-app-dock" aria-label="学生端导航">
      <div class="student-school-mark">{{ studentCareerPlanData.schoolMark }}</div>
      <nav>
        <button class="student-dock-item" type="button"><span>▥</span>教学管理</button>
        <button class="student-dock-item active" type="button"><span>▣</span>培养方案</button>
        <button class="student-dock-item" type="button"><span>◇</span>我的成果</button>
        <button class="student-dock-item" type="button"><span>AI</span>AI空间</button>
        <button class="student-dock-item" type="button"><span>▦</span>更多</button>
      </nav>
      <div class="student-dock-bottom">
        <button type="button" aria-label="下载">⇩</button>
        <span></span>
      </div>
    </aside>

    <section class="student-plan-workspace">
      <header class="student-plan-topbar">
        <div>
          <h1>{{ studentCareerPlanData.title }}</h1>
          <p>{{ studentCareerPlanData.subtitle }}</p>
        </div>
        <button class="student-year-switch" type="button">{{ studentCareerPlanData.cohort }}</button>
      </header>

      <nav class="student-plan-tabs" aria-label="培养方案内容">
        <button
          v-for="tab in studentPlanTabs"
          :key="tab"
          class="student-plan-tab"
          :class="{ active: activeStudentPlanTab === tab }"
          type="button"
          @click="selectStudentPlanTab(tab)"
        >
          {{ tab }}
        </button>
      </nav>

      <section class="student-plan-body">
        <section class="student-plan-content">
          <template v-if="activeStudentPlanTab === '培养目标'">
            <article class="student-goal-overview">
              <span>培养目标概述</span>
              <p>{{ studentCareerPlanData.overview }}</p>
            </article>
            <div class="student-goal-list">
              <article v-for="(goal, index) in studentCareerPlanData.goals" :key="goal" class="student-goal-card">
                <div class="student-goal-icon">◎</div>
                <div>
                  <strong>目标{{ index + 1 }}</strong>
                  <p>{{ goal }}</p>
                </div>
              </article>
            </div>
          </template>

          <template v-else-if="activeStudentPlanTab === '毕业要求'">
            <article class="student-section-note">
              <strong>毕业要求</strong>
              <p>{{ studentCareerPlanData.graduationOverview }}</p>
            </article>
            <div class="student-requirement-list">
              <article v-for="item in studentCareerPlanData.requirements" :key="item.code" class="student-requirement-card">
                <div class="student-requirement-code">{{ item.code }}</div>
                <div class="student-requirement-content">
                  <strong>{{ item.title }}</strong>
                  <p v-for="(child, childIndex) in item.children" :key="`${item.code}-${childIndex}`">
                    {{ child }}
                  </p>
                </div>
              </article>
            </div>
          </template>

          <template v-else>
            <div class="student-course-toolbar">
              <button class="student-year-switch" type="button">{{ studentCareerPlanData.courseYear }}</button>
              <span>颜色说明</span>
              <em>蓝色表示已接入课程智能体，灰色表示基础课程或待完善课程资料。</em>
            </div>
            <section
              v-for="group in studentSemesterCourseGroups.slice(0, 8)"
              :key="group.semester"
              class="student-semester-section"
            >
              <h2>{{ group.semester }}</h2>
              <div class="student-course-grid">
                <article
                  v-for="course in group.courses"
                  :key="`${group.semester}-${course.code}`"
                  class="student-course-card"
                  :class="`tone-${course.tone}`"
                >
                  <div class="student-course-card-head">
                    <span>{{ course.type.includes('必修') ? '必修' : '选修' }}</span>
                    <strong>{{ course.name }}</strong>
                  </div>
                  <dl>
                    <div><dt>课程代码</dt><dd>{{ course.code }}</dd></div>
                    <div><dt>课程学分</dt><dd>{{ course.credits }}</dd></div>
                    <div><dt>课程目标</dt><dd>{{ course.target }}</dd></div>
                    <div><dt>先后修</dt><dd>{{ course.prerequisites }}</dd></div>
                  </dl>
                  <p>{{ course.agent || '暂未开通课程智能体' }}</p>
                </article>
              </div>
            </section>
          </template>
        </section>

        <aside class="career-agent-panel" aria-label="学涯规划助手">
          <header>
            <div class="career-agent-avatar">AI</div>
            <h2>学涯规划助手</h2>
            <button type="button" aria-label="关闭助手">×</button>
          </header>

          <section class="career-agent-body">
            <article class="career-agent-opening">
              <p>我是你的学涯规划助手，会结合本专业培养目标、毕业要求、课程体系和岗位方向，帮你看清每门课为什么学、支撑什么能力、未来能对接哪些岗位。</p>
            </article>

            <section class="career-agent-jobs">
              <h3>该专业涉及的岗位</h3>
              <div>
                <article v-for="job in studentCareerJobs" :key="job.id">
                  <strong>{{ job.name }}</strong>
                  <span>{{ job.meta }}</span>
                  <p>{{ job.skills }}</p>
                </article>
              </div>
            </section>

          </section>

          <footer class="career-agent-input">
            <section class="career-agent-prompts">
              <h3>快捷指令</h3>
              <button
                v-for="prompt in studentCareerAgentPrompts"
                :key="prompt"
                type="button"
                :class="{ active: activeStudentPrompt === prompt }"
                @click="selectStudentAgentPrompt(prompt)"
              >
                {{ prompt }}
              </button>
            </section>
            <textarea
              v-model="studentAgentInput"
              placeholder="培养方案有困惑？问问学涯规划助手"
              rows="2"
            ></textarea>
            <button class="career-agent-send" type="button" aria-label="发送">➤</button>
          </footer>
        </aside>
      </section>
    </section>
  </main>

  <main v-else-if="isResultsPortal" class="results-portal-shell">
    <header class="results-portal-topbar">
      <div class="results-logo-card">
        <img src="/xuetang-online-logo.svg" alt="学堂在线">
      </div>
      <nav class="results-portal-nav" aria-label="成果页导航">
        <button
          v-for="item in resultsPortalNav"
          :key="item.label"
          class="results-nav-item"
          :class="{ active: item.label === '专业引擎' ? resultsEngineTabs.includes(activeResultsPortalTab) : activeResultsPortalTab === item.label }"
          type="button"
          :aria-controls="item.label === '专业引擎' ? 'results-engine-menu' : undefined"
          :aria-expanded="item.label === '专业引擎' ? 'false' : undefined"
          @click="item.label !== '专业引擎' && (activeResultsPortalTab = item.label)"
        >
          {{ item.label }}
        </button>
      </nav>
      <div class="results-user">
        <div class="avatar small-avatar">
          <span></span>
        </div>
        <strong>Tre_Liu</strong>
        <a :href="buildStandaloneViewUrl('')" class="results-exit results-source-icon" aria-label="返回专业工作台">&#xe7fa;</a>
      </div>
      <nav id="results-engine-menu" class="results-engine-nav" aria-label="专业引擎图谱" hidden>
        <div class="results-engine-options">
          <button
            v-for="tab in resultsEngineTabs"
            :key="tab"
            type="button"
            :aria-current="activeResultsPortalTab === tab ? 'page' : undefined"
            @click="activeResultsPortalTab = tab"
          >{{ tab }}</button>
        </div>
      </nav>
    </header>

    <ResultsHome
      v-if="activeResultsPortalTab === '首页'"
      name="智能建造工程专业"
      summary="智能建造工程专业面向建筑业数字化转型与绿色低碳建造需求，聚焦BIM协同设计、智慧工地管理、装配式建造、智能检测监测与建筑机器人应用等核心方向，培养具备工程识图、数字建模、施工组织、智能装备应用和项目协同管理能力的高素质技术技能人才。"
      :metrics="resultsPortalHeroMetrics"
      :courses="COURSE_NODES.map(course => course.name).slice(0, 8)"
      :jobs="JOB_CARDS.map(job => job.name).slice(0, 6)"
    />

    <ResultsIndustryModel v-else-if="activeResultsPortalTab === '产教模型'" />

    <ResultsGraduateAnalysis v-else-if="activeResultsPortalTab === '毕业分析'" />

    <section v-else-if="activeResultsPortalTab === '知识领域图谱'" class="results-knowledge-domain">
      <knowledge-domain-graph data-presentation="results" :context.prop="domainContext"></knowledge-domain-graph>
    </section>

    <section v-else-if="activeResultsPortalTab === '能力维度图谱'" class="results-ability-dimension">
      <ability-dimension-graph data-presentation="results" :context.prop="abilityContext"></ability-dimension-graph>
    </section>

    <section v-else-if="activeResultsPortalTab === '素质目标图谱'" class="results-quality-goal">
      <quality-goal-graph data-presentation="results" :context.prop="qualityContext" :requirements.prop="engineQualityRequirementItems"></quality-goal-graph>
    </section>

    <section v-else-if="activeResultsPortalTab === '专业问题图谱'" class="results-professional-problem">
      <professional-problem-graph data-presentation="results" :context.prop="abilityContext"></professional-problem-graph>
    </section>

    <section v-else-if="activeResultsPortalTab === '共建课程群图谱'" class="results-course-group">
      <course-group-graph data-presentation="results"></course-group-graph>
    </section>

    <section
      v-else-if="activeResultsPortalTab === '岗位中心'"
      class="results-job-center"
      aria-labelledby="results-job-title"
    >
      <div class="results-section-head">
        <span>岗位中心</span>
        <h2 id="results-job-title">岗位建设成果</h2>
      </div>

      <section class="results-job-card-switcher" aria-label="关联岗位卡片">
        <div class="results-job-card-toolbar">
          <div>
            <span>关联岗位卡片</span>
            <h3>该专业下的关联岗位</h3>
          </div>
          <div class="results-job-card-controls">
            <button
              type="button"
              class="results-carousel-button"
              aria-label="查看上一个关联岗位"
              @click="showResultsPortalJobCard(activeResultsPortalJobCardIndex - 1)"
            >
              ‹
            </button>
            <strong>{{ activeResultsPortalJobCardIndex + 1 }} / {{ resultsPortalJobCards.length }}</strong>
            <button
              type="button"
              class="results-carousel-button"
              aria-label="查看下一个关联岗位"
              @click="showResultsPortalJobCard(activeResultsPortalJobCardIndex + 1)"
            >
              ›
            </button>
          </div>
        </div>

        <div class="results-job-card-window">
          <div
            class="results-job-card-track"
            :style="{ transform: `translateX(-${activeResultsPortalJobCardIndex * 100}%)` }"
          >
            <article
              v-for="card in resultsPortalJobCards"
              :key="card.id"
              class="results-job-linked-card"
              :class="{ active: activeResultsPortalJobCard?.id === card.id }"
              :aria-hidden="activeResultsPortalJobCard?.id !== card.id"
            >
              <div class="results-linked-card-main">
                <span v-if="jobGroupsEnabled">岗位群 · {{ card.groupName }}</span>
                <h3>{{ card.name }}</h3>
                <p>{{ card.summary }}</p>
                <div class="results-linked-card-tags">
                  <span>产业链：{{ card.chainName }}</span>
                  <span>产业节点：{{ card.industryName }}</span>
                  <span>{{ card.occupation }}</span>
                </div>
              </div>
              <div class="results-linked-card-side">
                <dl>
                  <div>
                    <dt>典型任务</dt>
                    <dd>{{ card.taskCount }}<em>项</em></dd>
                  </div>
                  <div>
                    <dt>能力项</dt>
                    <dd>{{ card.abilityCount }}<em>项</em></dd>
                  </div>
                  <div>
                    <dt>关联课程</dt>
                    <dd>{{ card.courseCount }}<em>门</em></dd>
                  </div>
                  <div>
                    <dt>岗课匹配</dt>
                    <dd>{{ card.matchRate }}<em>%</em></dd>
                  </div>
                </dl>
                <p>{{ card.salaryRange }} · {{ card.education }}</p>
                <button type="button" @click="openGraphAbility(card.id, true)">查看岗位能力图谱</button>
              </div>
            </article>
          </div>
        </div>

        <div class="results-job-card-dots" aria-label="岗位卡片切换">
          <button
            v-for="(card, index) in resultsPortalJobCards"
            :key="card.id"
            type="button"
            :class="{ active: activeResultsPortalJobCardIndex === index }"
            :aria-label="`查看${card.name}`"
            @click="showResultsPortalJobCard(index)"
          />
        </div>
      </section>

      <section ref="resultsPortalGraphRef" class="results-portal-graph">
        <div class="results-section-head compact" :class="{ 'graph-ability-title-row': selectedGraphJobId }">
          <template v-if="selectedGraphJobId">
            <button
              type="button"
              class="graph-back-button"
              @click="closeGraphAbility"
            >
              返回产业图谱
            </button>
            <h3>{{ selectedGraphAbilityTitle }}</h3>
          </template>
          <template v-else>
            <span>产业专业图谱</span>
            <button
              type="button"
              class="graph-fullscreen-button"
              data-graph-fullscreen
              @click="openDesignGraphFullscreen"
            >
              全屏
            </button>
          </template>
        </div>
        <Transition name="graph-mode" mode="out-in" @after-enter="refreshGraphModeLines">
          <div v-if="selectedGraphJobId" :key="graphModeKey" class="graph-mode-panel">
            <div class="graph-ability-view graph-ability-matrix">
              <div class="graph-ability-summary graph-ability-industry-node">
                <span>产业信息</span>
                <strong>{{ selectedGraphChain?.name ?? '智能建造产业链' }}</strong>
                <p>{{ selectedGraphIndustry?.name ?? 'BIM协同设计与算量平台' }}</p>
                <div>
                  <em>{{ selectedGraphIndustryJobs.length }} 个相关岗位</em>
                  <em>{{ selectedGraphIndustryCourseCount }} 门关联课程</em>
                </div>
              </div>

              <div ref="resultsGraphAbilityMapRef" class="graph-ability-map graph-ability-matrix-map">
                <svg
                  class="graph-ability-lines"
                  :viewBox="`0 0 ${resultsGraphAbilityMapBox.width} ${resultsGraphAbilityMapBox.height}`"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                >
                  <path
                    v-for="link in resultsGraphAbilityLinePaths"
                    :key="link.key"
                    :d="link.d"
                    class="graph-ability-link active"
                  />
                </svg>

                <section class="graph-ability-matrix-board" aria-label="岗位能力点矩阵">
                  <div class="graph-ability-panel-head">
                    <span>岗位能力点</span>
                    <strong>{{ selectedGraphJobDetail.abilities.length }} 项能力</strong>
                  </div>
                  <div class="graph-ability-matrix-groups">
                    <section
                      v-for="group in graphAbilityGroups"
                      :key="group.category"
                      :data-graph-ability-category="group.category"
                      class="graph-ability-matrix-group"
                    >
                      <h4>{{ group.category }}</h4>
                      <p
                        v-for="ability in group.abilities"
                        :key="ability.name"
                        :data-graph-map-ability="ability.name"
                        class="graph-ability-matrix-cell"
                        :class="{
                          active: activeGraphAbilityNames.has(ability.name)
                        }"
                      >
                        {{ ability.name }}
                      </p>
                    </section>
                  </div>
                </section>
              </div>
            </div>
          </div>
          <div v-else :key="graphModeKey" class="graph-mode-panel">
            <div ref="openDesignGraphShellRef" class="opendesign-graph-frame-shell">
              <iframe
                class="opendesign-graph-frame"
                :src="openDesignGraphFrameSrc"
                title="产教融合三类图谱工作区"
                loading="lazy"
              ></iframe>
            </div>
          </div>
        </Transition>
      </section>
    </section>

    <section v-else class="results-empty-panel">
      <span v-if="!resultsEngineTabs.includes(activeResultsPortalTab)">{{ activeResultsPortalTab }}</span>
      <h2>{{ activeResultsPortalTab }}</h2>
      <p>暂无已发布内容</p>
    </section>
  </main>

  <main v-else-if="isIndustryResearchAdminView" class="cms-admin-shell">
    <aside class="cms-sidebar">
      <nav class="cms-sidebar-nav" aria-label="CMS 管理菜单">
        <button class="cms-menu-section" type="button"><span>▦</span>cms管理<em>⌄</em></button>
        <button class="cms-menu-section" type="button"><span>▦</span>资源管理<em>⌄</em></button>
        <button class="cms-menu-section" type="button"><span>▦</span>课程管理<em>⌄</em></button>
        <button class="cms-menu-section" type="button"><span>▦</span>商品管理<em>⌄</em></button>
        <button class="cms-menu-section" type="button"><span>▦</span>服务等级<em>⌄</em></button>
        <button class="cms-menu-section expanded" type="button"><span>▦</span>平台管理<em>⌃</em></button>
        <div class="cms-sub-menu">
          <button type="button"><span>▦</span>平台列表</button>
          <button type="button"><span>▦</span>班级管理</button>
          <button type="button"><span>▦</span>平台通知</button>
          <button type="button"><span>▦</span>直播分发</button>
          <button type="button"><span>▦</span>操作日志</button>
          <button type="button"><span>▦</span>直播管理</button>
          <button class="active" type="button"><span>▦</span>AI 课程</button>
        </div>
      </nav>
    </aside>

    <section class="cms-workspace">
      <header class="cms-topbar">
        <div class="cms-breadcrumb">
          <button type="button" aria-label="展开导航">☰</button>
          <span>平台管理 / AI 课程管理</span>
        </div>
        <div class="cms-user-tools">
          <button type="button">⌄ 工单</button>
          <span class="cms-avatar">Tre</span>
        </div>
      </header>

      <section class="cms-page-body">
        <article v-if="cmsAiCoursePageMode === 'list'" class="cms-ai-course-list-page">
          <nav class="cms-ai-course-tabs" aria-label="AI 课程管理">
            <button class="active" type="button">AI课管理</button>
            <button type="button">AI课使用</button>
            <button type="button">AI课运营管理</button>
          </nav>
          <section class="cms-ai-course-filter-grid">
            <label><span>课程名称或课程id</span><input placeholder="课程名称或课程id"></label>
            <label><span>所属学校</span><input placeholder="输入所属学校名"></label>
            <label><span>所属平台</span><select><option>请选择</option></select></label>
            <label><span>交付状态</span><select><option>请选择</option></select></label>
            <label><span>是否开放</span><select><option>请选择</option></select></label>
            <label><span>来源</span><select><option>请选择</option></select></label>
            <label><span>类型</span><select><option>共建课程-专业建设</option></select></label>
            <label><span>AI课档位</span><select><option>请选择</option></select></label>
            <label><span>合同档位</span><select><option>请选择</option></select></label>
            <label><span>合同状态</span><select><option>请选择</option></select></label>
            <label><span>是否上架 xuetang.ai</span><select><option>请选择</option></select></label>
            <label><span>标签筛选</span><select><option>请选择</option></select></label>
          </section>
          <div class="cms-ai-course-actions">
            <button class="cms-primary-button" type="button">查询</button>
            <button class="cms-link-button" type="button">清空</button>
            <button class="cms-primary-button" type="button" @click="openCmsAiCourseCreateDialog">创建AI课</button>
          </div>
          <p class="cms-ai-course-result-count">共查询到 91 条结果</p>
          <table class="cms-ai-course-table">
            <thead>
              <tr><th>AI课程ID</th><th>名称</th><th>是否开放</th><th>来源</th><th>类型</th><th>所属学校</th><th>所属平台</th><th>操作</th></tr>
            </thead>
            <tbody>
              <tr v-for="course in cmsAiCourseRows" :key="course.id">
                <td>{{ course.id }}</td>
                <td>{{ course.name }}</td>
                <td>{{ course.open }}</td>
                <td>{{ course.source }}</td>
                <td>{{ course.type }}</td>
                <td>{{ course.school }}</td>
                <td>{{ course.platform }}</td>
                <td><button class="cms-link-button" type="button">管理</button></td>
              </tr>
            </tbody>
          </table>

          <section v-if="cmsAiCourseCreateDialogOpen" class="cms-modal-overlay" aria-label="创建AI课弹窗">
            <div class="cms-ai-course-modal" role="dialog" aria-modal="true">
              <header class="cms-ai-course-modal-header">
                <h2>创建AI课</h2>
                <button type="button" aria-label="关闭" @click="closeCmsAiCourseCreateDialog">×</button>
              </header>
              <div class="cms-ai-course-modal-body" ref="cmsAiCourseModalBody">
                <label class="cms-form-row required" data-cms-error-target="name"><span>名称</span><input v-model="cmsAiCourseForm.name" placeholder="输入专业名称"></label>
                <p v-if="cmsAiCourseValidationErrors.name" class="cms-field-error">{{ cmsAiCourseValidationErrors.name }}</p>
                <label class="cms-form-row"><span>名称英文</span><input v-model="cmsAiCourseForm.englishName"></label>
                <label class="cms-form-row"><span>介绍</span><textarea v-model="cmsAiCourseForm.intro"></textarea></label>
                <label class="cms-form-row required" data-cms-error-target="school">
                  <span>所属学校</span>
                  <select :value="cmsAiCourseForm.schoolId" @change="selectCmsAiCourseSchool(($event.target as HTMLSelectElement).value)">
                    <option value="">输入所属学校名称或域名</option>
                    <option v-for="school in cmsAiCourseSchools" :key="school.id" :value="school.id">{{ school.label }}</option>
                  </select>
                </label>
                <p v-if="cmsAiCourseValidationErrors.school" class="cms-field-error">{{ cmsAiCourseValidationErrors.school }}</p>

                <section v-if="cmsAiCourseSchoolSelected" class="cms-expanded-fields">
                  <div class="cms-radio-row"><span>平台类型</span><label><input v-model="cmsAiCourseForm.platformType" type="radio" value="teaching">教学平台</label><label><input v-model="cmsAiCourseForm.platformType" type="radio" value="training">培训平台</label></div>
                  <div class="cms-radio-row"><span>来源</span><label><input checked type="radio">学堂自研</label></div>
                  <section class="cms-model-panel cms-modal-section">
                    <strong>可选基座模型</strong>
                    <label v-for="model in cmsModelOptions" :key="model"><input v-model="cmsAiCourseForm.model" type="radio" :value="model">{{ model }}</label>
                  </section>
                  <label class="cms-form-row"><span>默认基座模型</span><select v-model="cmsAiCourseForm.defaultModel"><option v-for="model in cmsModelOptions" :key="model">{{ model }}</option></select></label>
                  <label class="cms-form-row"><span>能力展示说明</span><input value="大模型能力由学生在线提供"></label>
                  <div class="cms-upload-row"><span>能力展示图片</span><button type="button" class="cms-primary-button">点击上传</button><em>建议高度32像素</em></div>
                  <label class="cms-form-row" data-cms-error-target="type"><span>类型</span><div class="cms-inline-fields"><select v-model="cmsAiCourseForm.typeLevel1"><option value="">请选择</option><option>教学</option><option>学科共建</option></select><select v-model="cmsAiCourseForm.typeLevel2"><option value="">请选择</option><option>基础版</option><option>专业建设</option></select></div></label>
                  <p v-if="cmsAiCourseValidationErrors.type" class="cms-field-error">{{ cmsAiCourseValidationErrors.type }}</p>
                  <label class="cms-form-row required" data-cms-error-target="college"><span>所属学院</span><select v-model="cmsAiCourseForm.college"><option value="">请选择</option><option>学堂</option><option>土木工程学院</option><option>计算机学院</option></select></label>
                  <p v-if="cmsAiCourseValidationErrors.college" class="cms-field-error">{{ cmsAiCourseValidationErrors.college }}</p>
                </section>

                <label class="cms-form-row"><span>是否开放</span><select v-model="cmsAiCourseForm.openStatus"><option value="no">否</option><option value="yes">是</option></select></label>
                <div class="cms-cover-upload"><span>课程封面</span><div class="cms-cover-placeholder">图片</div><button class="cms-primary-button" type="button">点击上传</button><em>图片比例建议16:9，大小不超过300k</em></div>
                <label class="cms-form-row"><span>工作室</span><select v-model="cmsAiCourseForm.studio"><option>无</option></select></label>
                <div class="cms-radio-row"><span>是否为学分AI课</span><label><input v-model="cmsAiCourseForm.creditCourse" type="radio" value="yes">是</label><label><input v-model="cmsAiCourseForm.creditCourse" type="radio" value="no">否</label></div>
                <h3 class="cms-contract-title">合同管理</h3>
                <div class="cms-contract-grid">
                  <div><span>AI课档位</span><label><input type="radio">卓越课</label><label><input type="radio">精品课</label><label><input type="radio">精品培育课</label><label><input type="radio">培育课</label></div>
                  <div><span>服务档位</span><label><input type="radio">一档</label><label><input type="radio">二档</label><label><input type="radio">三档</label></div>
                  <div><span>合同状态</span><label><input type="radio">已签合同</label><label><input type="radio">试用</label><label><input type="radio">测试</label></div>
                  <div><span>交付状态</span><label><input checked type="radio">未交付</label><label><input type="radio">已交付</label></div>
                </div>
              </div>
              <footer class="cms-ai-course-modal-footer">
                <p v-if="cmsFirstValidationErrorKey" class="cms-validation-summary">请完善必填项：{{ cmsValidationSummary }}</p>
                <div class="cms-modal-footer-actions">
                  <button class="cms-secondary-button" type="button" @click="closeCmsAiCourseCreateDialog">取消</button>
                  <button class="cms-primary-button" type="button" @click="confirmCmsAiCourseCreation">确定</button>
                </div>
              </footer>
            </div>
          </section>

        </article>

        <article v-else class="cms-management-card">
          <header class="cms-card-titlebar">
            <button type="button" aria-label="返回" @click="backToCmsAiCourseList">‹</button>
            <span></span>
            <div>
              <h1>新专业建设</h1>
              <em class="cms-professional-name">新专业名称：{{ cmsProfessionalName }}</em>
            </div>
          </header>

          <nav class="cms-professional-tabs" aria-label="新专业建设管理">
            <button
              v-for="tab in cmsProfessionalTabs"
              :key="tab.label"
              type="button"
              :class="{ active: tab.active }"
            >
              {{ tab.label }}
            </button>
          </nav>

          <section class="cms-industry-panel">
            <header class="cms-industry-head">
              <div>
                <h2>产业调研管理</h2>
                <p>用于开通当前专业的产业调研能力，初始化完成后推荐相关产业链供管理员选择。</p>
              </div>
              <button
                v-if="industryResearchStatus === 'idle'"
                class="cms-primary-button"
                type="button"
                @click="openIndustryResearchMajorPicker"
              >
                数据初始化
              </button>
              <button
                v-else
                class="cms-secondary-button"
                type="button"
                @click="openIndustryResearchMajorPicker"
              >
                重新初始化
              </button>
            </header>

            <section v-if="industryResearchStatus === 'idle'" class="cms-init-empty">
              <div>
                <strong>待初始化</strong>
                <p>点击“数据初始化”后，系统将根据专业基础信息、培养方向、岗位资料与已有建设数据生成产业链推荐。</p>
              </div>
            </section>

            <section v-else-if="industryResearchStatus === 'initializing'" class="industry-initialization-progress cms-init-progress">
              <div class="industry-progress-copy">
                <span>初始化中</span>
                <strong>正在为 {{ confirmedCmsIndustryMajors.length }} 个关联专业匹配产业链数据</strong>
                <p>正在识别专业服务面向、岗位能力关键词、课程支撑关系和区域产业关联。</p>
              </div>
              <div class="industry-progress-bar" aria-hidden="true">
                <span></span>
              </div>
            </section>

            <template v-else>
              <section class="cms-major-overview" aria-label="已关联专业及匹配结果">
                <header><div><h3>已关联专业 <b>{{ confirmedCmsIndustryMajors.length }}</b></h3><p>按专业查看匹配情况，产业链合并展示。</p></div></header>
                <div class="cms-major-result-grid">
                  <article v-for="{ major, profile } in cmsMajorProfiles" :key="major.key" class="cms-major-result-card">
                    <div><span class="cms-major-level-tag">{{ major.sourceLevel }}</span><span class="cms-major-match-status" :class="{ matched: profile?.chains.length }">{{ profile?.chains.length ? `匹配 ${profile.chains.length} 条产业链` : major.matchStatus }}</span></div>
                    <h4>{{ major.name }} <small>{{ major.code }}</small></h4><p>{{ major.category }}</p>
                    <div v-if="profile?.chains.length" class="cms-major-chain-tags"><span v-for="chain in profile.chains" :key="chain.id">{{ chain.name }}</span></div>
                  </article>
                </div>
              </section>

              <section class="cms-associated-chain-card">
                <div>
                  <span>已关联产业链</span>
                  <strong>{{ associatedIndustryResearchChains.length }} 条</strong>
                </div>
                <div v-if="associatedIndustryResearchChains.length > 0" class="cms-associated-chain-list">
                  <span v-for="chain in associatedIndustryResearchChains" :key="`associated-${chain.id}`">{{ chain.name }}</span>
                </div>
                <em v-else>暂未关联产业链，请在下方选择。</em>
              </section>

              <section v-if="activeIndustryResearchChains.length === 0" class="cms-chain-empty-state">
                <strong>暂无确定关联产业链</strong>
                <section v-if="confirmedCmsIndustryMajor" class="job-matching-panel" :aria-busy="jobMatchingLoading">
                  <label class="job-matching-control"><span><strong>按岗位名称匹配</strong><p>暂无产业链数据，可根据关联专业名称匹配相关岗位。</p></span><input type="checkbox" role="switch" aria-label="按岗位名称匹配" :checked="jobNameMatchingEnabled" @change="setJobNameMatching"></label>
                  <div v-if="jobMatchingLoading" class="job-match-loading" role="status"><i aria-hidden="true"></i><span>正在匹配岗位…</span></div>
                  <div v-else-if="jobNameMatchingEnabled"><p>已匹配 {{ matchedMajorJobs.length }} 个相关岗位 · 岗位画像测算</p><div class="job-match-table-wrap"><table class="job-match-table" aria-label="专业相关岗位匹配结果"><thead><tr><th scope="col">岗位名称</th><th scope="col">岗位典型工作任务数</th><th scope="col">岗位能力项数</th><th scope="col">是否生效</th></tr></thead><tbody><tr v-for="job in matchedMajorJobs" :key="job.id"><td>{{ job.name }}</td><td>{{ job.taskCount }}</td><td>{{ job.abilityCount }}</td><td><label class="job-effectiveness-control"><input type="checkbox" role="switch" :aria-label="job.name + '是否生效'" :checked="!disabledMajorJobIds.includes(job.id)" @change="toggleMajorJobEffectiveness(job.id)"><span>{{ disabledMajorJobIds.includes(job.id) ? '不生效' : '生效' }}</span></label></td></tr></tbody></table></div><p>岗位根据关联专业名称测算，待核验；使用此方式后，前台不展示产业布局模块。</p></div>
                </section>
              </section>

              <template v-else>
                <div class="cms-chain-toolbar">
                  <div>
                    <h3>关联产业链</h3>
                    <p>已合并各专业匹配的产业链，请确认产业调研方向。岗位与企业数量为测算值，待核验。</p>
                  </div>
                </div>

                <div v-if="filteredIndustryResearchChains.length === 0" class="cms-chain-empty">没有匹配的产业链</div>
                <div v-else class="cms-chain-list">
                  <article
                    v-for="chain in paginatedIndustryResearchChains"
                    :key="chain.id"
                    class="industry-chain-row"
                    :class="{ selected: selectedIndustryResearchChainIds.includes(chain.id) }"
                  >
                    <div class="industry-chain-main">
                      <div class="industry-chain-title-row">
                        <h4>{{ chain.name }}</h4>
                      </div>
                      <p class="cms-chain-major-origin">关联专业：{{ chain.matchedMajors?.map(major => major.name).join('、') }}</p>
                      <div class="industry-chain-tags">
                        <span>产业环节：{{ chain.node }}</span>
                        <span>包含岗位数：{{ chain.jobCount.toLocaleString('zh-CN') }}</span>
                        <span>包含企业数：{{ chain.enterpriseCount.toLocaleString('zh-CN') }}</span>
                      </div>
                    </div>
                    <button
                      class="industry-chain-select"
                      type="button"
                      @click="toggleIndustryResearchChain(chain.id)"
                    >
                      {{ selectedIndustryResearchChainIds.includes(chain.id) ? '取消选择' : '选择' }}
                    </button>
                  </article>
                </div>

                <footer class="cms-chain-footer">
                  <span>已选 {{ selectedIndustryResearchChainIds.length }} 条产业链</span>
                  <nav class="cms-pagination" aria-label="产业链推荐分页">
                    <button
                      type="button"
                      :disabled="industryResearchCurrentPage === 1"
                      @click="setIndustryResearchPage(industryResearchCurrentPage - 1)"
                    >
                      上一页
                    </button>
                    <button
                      v-for="page in industryResearchPageNumbers"
                      :key="page"
                      type="button"
                      :class="{ active: industryResearchCurrentPage === page }"
                      @click="setIndustryResearchPage(page)"
                    >
                      {{ page }}
                    </button>
                    <button
                      type="button"
                      :disabled="industryResearchCurrentPage === industryResearchTotalPages"
                      @click="setIndustryResearchPage(industryResearchCurrentPage + 1)"
                    >
                      下一页
                    </button>
                  </nav>
                </footer>
              </template>
            </template>
          </section>

          <section v-if="cmsIndustryMajorPickerOpen" class="cms-modal-overlay" aria-label="教育部备案专业选择框" @keydown.esc="cmsIndustryMajorPickerOpen = false">
            <div class="cms-industry-major-dialog" role="dialog" aria-modal="true">
              <header class="cms-ai-course-modal-header">
                <div>
                  <h2>选择教育部备案专业</h2>
                  <p>可选择多个教育部备案专业，系统将合并匹配产业链数据。</p>
                </div>
                <button type="button" aria-label="关闭专业选择" @click="cmsIndustryMajorPickerOpen = false">×</button>
              </header>
              <div class="cms-industry-major-body">
                <div class="cms-industry-major-toolbar">
                  <div class="cms-industry-major-levels" aria-label="专业层次">
                    <button
                      type="button"
                      :class="{ active: cmsIndustryOfficialMajorLevel === 'undergraduate' }"
                      @click="selectCmsIndustryOfficialMajorLevel('undergraduate')"
                    >
                      本科
                    </button>
                    <button
                      type="button"
                      :class="{ active: cmsIndustryOfficialMajorLevel === 'vocational' }"
                      @click="selectCmsIndustryOfficialMajorLevel('vocational')"
                    >
                      职教
                    </button>
                  </div>
                  <input v-model="cmsIndustryMajorKeyword" aria-label="搜索专业名称或专业代码" placeholder="搜索专业名称或专业代码">
                </div>

                <div class="cms-major-selected" aria-live="polite">
                  <div class="cms-major-selected-heading"><strong>已选 {{ selectedCmsIndustryMajorKeys.length }} 个专业</strong><button v-if="selectedCmsIndustryMajorKeys.length" type="button" @click="selectedCmsIndustryMajorKeys = []">清空</button></div>
                  <div v-if="selectedCmsIndustryMajors.length" class="cms-major-selected-tags"><span v-for="major in selectedCmsIndustryMajors" :key="major.key">{{ major.name }} <small>{{ major.code }} · {{ major.sourceLevel }}</small><button type="button" :aria-label="`移除${major.name}（${major.sourceLevel}）`" @click="removeCmsIndustryMajorDraft(major.key)">×</button></span></div>
                  <p v-else>勾选下方专业，可跨分页和专业层次选择。</p>
                </div>
                <div v-if="!paginatedCmsIndustryOfficialMajors.length" class="cms-chain-empty">未找到相关专业，请调整搜索条件。</div>
                <div class="cms-industry-major-list">
                  <label
                    v-for="major in paginatedCmsIndustryOfficialMajors"
                    :key="major.key"
                    class="cms-industry-major-option"
                    :class="{ selected: selectedCmsIndustryMajorKeys.includes(major.key) }"
                  >
                    <input
                      type="checkbox"
                      name="cms-industry-official-major"
                      :value="major.key"
                      v-model="selectedCmsIndustryMajorKeys"
                      @change="cmsIndustryMajorValidationError = ''"
                    >
                    <span><strong>{{ major.code }} {{ major.name }}</strong><em>{{ major.sourceLevel }} · {{ major.category }}</em><em>{{ major.matchStatus }}</em></span>
                  </label>
                </div>

                <p v-if="cmsIndustryMajorValidationError" class="cms-field-error no-indent">{{ cmsIndustryMajorValidationError }}</p>
              </div>
              <footer class="cms-ai-course-modal-footer cms-industry-major-footer">
                <nav class="cms-pagination cms-industry-major-pagination" aria-label="备案专业分页">
                  <button
                    type="button"
                    :disabled="cmsIndustryMajorCurrentPage === 1"
                    @click="setCmsIndustryMajorPage(cmsIndustryMajorCurrentPage - 1)"
                  >
                    上一页
                  </button>
                  <template v-for="(pageToken, index) in cmsIndustryMajorPageTokens" :key="`${pageToken}-${index}`">
                    <span v-if="pageToken === 'ellipsis'" class="cms-pagination-ellipsis" aria-hidden="true">…</span>
                    <button
                      v-else
                      type="button"
                      :class="{ active: cmsIndustryMajorCurrentPage === pageToken }"
                      @click="setCmsIndustryMajorPage(pageToken)"
                    >
                      {{ pageToken }}
                    </button>
                  </template>
                  <button
                    type="button"
                    :disabled="cmsIndustryMajorCurrentPage === cmsIndustryMajorTotalPages"
                    @click="setCmsIndustryMajorPage(cmsIndustryMajorCurrentPage + 1)"
                  >
                    下一页
                  </button>
                </nav>
                <div>
                  <button class="cms-secondary-button" type="button" @click="cmsIndustryMajorPickerOpen = false">取消</button>
                  <button class="cms-primary-button" type="button" :disabled="!selectedCmsIndustryMajorKeys.length" @click="confirmIndustryResearchMajorSelection">确认关联（{{ selectedCmsIndustryMajorKeys.length }}）</button>
                </div>
              </footer>
            </div>
          </section>
        </article>
      </section>
    </section>
  </main>

  <main v-else-if="isJobCompetencyMapView" ref="portraitCompetencyContainer"
    class="competency-map-page-shell competency-map-explorer"
    :class="[`theme-${portraitCompetencyTheme}`, { 'is-compact': portraitCompetencyCompactMode }]"
  >
    <div class="competency-map-page-layout">
      <section class="competency-map-main-panel">
        <section class="competency-map-viewport">
          <div class="competency-map-toolbar" aria-label="图谱显示控制">
            <h1 id="portrait-competency-title" class="competency-canvas-title">{{ portraitCompetencyJobDetail.name }}-岗位能力图谱</h1>
            <div class="competency-map-controls">
              <button type="button" class="competency-export-button" aria-label="导出完整岗位能力图谱为 PNG 图片" :disabled="portraitCompetencyExporting" :aria-busy="portraitCompetencyExporting" @click="exportPortraitCompetencyMap">
                {{ portraitCompetencyExporting ? '导出中…' : '导出图谱' }}
              </button>
              <button v-if="portraitCompetencyDialogJobId" type="button" class="competency-dialog-close" aria-label="关闭岗位能力图谱" @click="closePortraitCompetencyMap">×</button>
            </div>
          </div>
          <p class="competency-export-status" role="status" aria-live="polite">{{ portraitCompetencyExportStatus }}</p>
          <div class="competency-map-utility-row">
            <div class="competency-search-host" v-html="portraitCompetencyState.renderSearch()"></div>
          </div>
          <div class="competency-map-scroll" role="region" aria-label="岗位能力图谱画布，可左右滚动" tabindex="0">
            <section class="competency-map-board">
              <div @click="handlePortraitCompetencyGraphClick" v-html="portraitCompetencyState.renderGraph(portraitCompetencyGraph)"></div>
            </section>
          </div>
          <div class="competency-display-controls">
            <div class="competency-theme-segment" aria-label="图谱配色">
              <button type="button" :class="{ active: portraitCompetencyTheme === 'light' }" :aria-pressed="portraitCompetencyTheme === 'light'" @click="portraitCompetencyTheme = 'light'"><span aria-hidden="true">☼</span> 浅色</button>
              <button type="button" :class="{ active: portraitCompetencyTheme === 'dark' }" :aria-pressed="portraitCompetencyTheme === 'dark'" @click="portraitCompetencyTheme = 'dark'"><span aria-hidden="true">☾</span> 深色</button>
            </div>
            <button type="button" class="competency-compact-switch" role="switch" :aria-checked="portraitCompetencyCompactMode" @click="portraitCompetencyCompactMode = !portraitCompetencyCompactMode"><span>简约模式</span><i aria-hidden="true"></i></button>
            <div class="competency-node-legend" aria-label="能力项类型">
              <span class="ability-type-knowledge"><i></i>知识</span>
              <span class="ability-type-skill"><i></i>技能</span>
              <span class="ability-type-quality"><i></i>素养</span>
            </div>
          </div>
        </section>
      </section>
    </div>

  </main>

  <main v-else class="app-shell" @click="closeAiSuggestionPanel" @keydown.esc="closeAiSuggestionWithEscape">
    <aside
      class="dock"
      :inert="selectedPolicyItem ? true : undefined"
      :aria-hidden="selectedPolicyItem ? 'true' : undefined"
    >
      <div class="avatar">
        <span></span>
      </div>
      <div class="dock-spacer"></div>
      <button
        class="dock-icon demo-reset"
        type="button"
        aria-label="重置初始化状态"
        title="重置初始化状态"
        @click="resetIndustryResearchDemoInitialization"
      >
        ↺
      </button>
      <button class="dock-icon" aria-label="download">⇩</button>
      <button class="dock-icon small" aria-label="new">▣</button>
      <div class="old-link">返回旧版</div>
    </aside>

    <button
      v-show="!(currentModule === '人才方案管理' && (activeTalentSubsystem === 'ai' || activeTalentSubsystem === 'results'))"
      class="support-avatar global-ai-assistant"
      :class="{ active: aiSuggestionPanelOpen }"
      type="button"
      aria-label="AI助手"
      aria-controls="ai-suggestion-panel"
      :aria-expanded="aiSuggestionPanelOpen"
      data-ai-dock-toggle
      @click.stop="aiSuggestionPanelOpen = !aiSuggestionPanelOpen"
    ><img src="/figma-assets/ai-assistant-avatar.png" alt=""></button>
    <aside v-if="aiSuggestionPanelOpen" id="ai-suggestion-panel" class="ai-suggestion-panel" aria-label="AI建议面板" @click.stop>
      <header><strong>优化专业结构，从这里开始！</strong></header>
      <button v-for="item in aiSuggestionItems" :key="item.key" class="ai-suggestion-item" type="button" :data-ai-suggestion-key="item.key" @click="openAiSuggestion(item.key)">
        <img src="/figma-assets/job-portrait-ai-icon.png" alt="">
        <div><strong>{{ item.title }}</strong><p>{{ item.subtitle }}</p></div><em aria-hidden="true">›</em>
      </button>
    </aside>

    <section
      class="workspace"
      :inert="selectedPolicyItem ? true : undefined"
      :aria-hidden="selectedPolicyItem ? 'true' : undefined"
    >
      <header class="topbar" :class="{ 'graduate-topbar': isGraduateAnalysis }">
        <div class="brand">
          <span class="ai-mark">AI</span>
          <strong>{{ courseModelOpen ? courseModelTitle : isGraduateAnalysis ? '数据科学与大数据技术' : currentModule === '专业引擎' ? engineBrandProfessionalName : cmsProfessionalName }}</strong>
        </div>

        <nav v-if="courseModelOpen" class="module-nav course-top-nav" aria-label="课程导航">
          <button
            v-for="item in courseTopModules"
            :key="item.label"
            class="module-tab"
            :class="{ active: item.active, outline: item.outline, utility: item.label === '成员' }"
            type="button"
            @click="handleCourseTopNavClick(item.label)"
          >
            <span class="tab-icon">{{ item.icon }}</span>
            {{ item.label }}
          </button>
        </nav>

        <nav v-else class="module-nav" aria-label="主导航">
          <template v-for="item in topModules" :key="item.label">
            <div
              v-if="item.label === '建设成果展示'"
              class="module-tab-menu"
            >
              <button
                class="module-tab outline"
                type="button"
                @click="selectModule(item.label)"
              >
                <span class="tab-icon">{{ item.icon }}</span>
                {{ item.displayLabel ?? item.label }}
              </button>
              <div class="results-menu-popover" role="menu">
                <button
                  v-for="action in resultsMenuActions"
                  :key="action.label"
                  type="button"
                  role="menuitem"
                  @click="action.label === '编辑成果页' ? openStandaloneView(buildStandaloneViewUrl('results-portal', { edit: '1' })) : action.primary ? openResultsPortal() : undefined"
                >
                  <span>{{ action.icon }}</span>
                  {{ action.label }}
                </button>
              </div>
            </div>
            <button
              v-else
              class="module-tab"
              :class="{ active: currentModule === item.label, utility: item.label === '成员' }"
              type="button"
              @click="selectModule(item.label)"
            >
              <span class="tab-icon">{{ item.icon }}</span>
              {{ item.displayLabel ?? item.label }}
            </button>
          </template>
        </nav>
      </header>

      <div
        class="content-area"
        :class="{
          'job-content-area': currentModule === '岗位中心',
          'job-company-flat-content': currentModule === '岗位中心' && currentJobSection === '产业调研' && currentJobResearchMode === 'industry' && (currentJobIndustryTab === 'company' || currentJobIndustryTab === 'policy'),
          'engine-content-area': currentModule === '专业引擎',
          'decision-content-area': currentModule === '决策中心',
          'decision-attainment-view': currentModule === '决策中心' && (activeDecisionPage === 'outcome-analysis' || useDecisionReports),
          'course-model-content-area': courseModelOpen
        }"
      >
        <template v-if="courseModelOpen">
          <aside class="course-model-sidebar">
            <button class="course-sidebar-collapse" type="button" aria-label="收起侧边栏">‹</button>
            <template v-for="group in courseModelMenuGroups" :key="group.title">
              <div class="course-menu-group-title">{{ group.title }}</div>
              <button
                v-for="item in group.items"
                :key="`${group.title}-${item.label}`"
                class="course-menu-item"
                :class="{ active: item.active }"
                type="button"
              >
                <span>{{ item.icon }}</span>
                <strong>{{ item.label }}</strong>
                <em>{{ item.desc }}</em>
              </button>
            </template>
            <div class="course-sidebar-bottom">
              <button class="course-open-button" type="button">◎ 开放图谱到班级</button>
              <a>管理资源</a>
            </div>
          </aside>

          <section
            class="course-model-board"
            :class="{ editing: courseGraphEditing }"
            @click="closeCourseNodeMenu"
          >
            <aside class="course-knowledge-card">
              <h3>知识点总量（条）</h3>
              <strong>210</strong>
              <label>
                <span>⌕</span>
                <input placeholder="搜索" readonly>
              </label>
              <div class="course-level-list">
                <p
                  v-for="level in courseKnowledgeLevels"
                  :key="level.label"
                  :class="`tone-${level.tone}`"
                >
                  <span></span>
                  {{ level.label }}({{ level.count }})
                </p>
              </div>
              <div class="course-relation-legend">
                <p><i></i>先后修</p>
                <p><i class="dashed"></i>相关</p>
                <p><span class="orange-dot"></span>关联学习内容(0个)</p>
                <p><span class="yellow-dot"></span>关联习题(0个)</p>
              </div>
              <footer>
                <button type="button">☰ 目录</button>
                <button type="button">⇩ 下载</button>
              </footer>
            </aside>

            <section class="course-graph-stage" aria-label="知识图谱框架">
              <div class="course-graph-toolbar">
                <button v-if="courseGraphEditing" class="course-setting-button" type="button">✣ 图谱设置</button>
                <button type="button">⌘⌄</button>
                <button type="button">✣⌄</button>
                <button
                  class="course-edit-button"
                  :class="{ active: courseGraphEditing }"
                  type="button"
                  @click.stop="toggleCourseGraphEdit"
                >
                  {{ courseGraphEditing ? '× 退出编辑' : '✎ 编辑' }}
                </button>
              </div>
              <div class="course-orbit-bg"></div>
              <svg class="course-graph-lines" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
                <path d="M50 52 C47 42, 45 34, 45 29"></path>
                <path d="M50 52 C51 46, 52 42, 52 39"></path>
                <path d="M50 52 C59 45, 66 39, 70 35"></path>
                <path d="M50 52 C59 53, 69 54, 74 55"></path>
                <path d="M50 52 C54 60, 56 66, 56 70"></path>
                <path d="M50 52 C46 60, 43 65, 41 68"></path>
                <path d="M50 52 C42 50, 34 49, 30 48"></path>
                <path d="M45 29 C44 22, 43 17, 42 13"></path>
                <path d="M45 29 C48 22, 50 16, 51 12"></path>
                <path d="M70 35 C76 31, 80 28, 83 26"></path>
                <path d="M74 55 C80 54, 85 53, 88 52"></path>
                <path d="M74 55 C78 60, 81 65, 82 68"></path>
                <path d="M56 70 C61 73, 64 76, 66 78"></path>
                <path d="M41 68 C39 73, 37 76, 35 78"></path>
                <path d="M30 48 C26 51, 23 53, 20 55"></path>
                <path d="M30 48 C29 39, 28 32, 28 28"></path>
              </svg>
              <button
                v-for="node in courseKnowledgeNodes"
                :key="node.label"
                class="course-graph-node"
                :class="[node.level, { selected: courseNodeMenu.label === node.label.replace(/\n/g, '') }]"
                :style="{ left: `${node.x}%`, top: `${node.y}%` }"
                type="button"
                @click="openCourseNodeMenu(node, $event)"
              >
                <span v-if="node.count">{{ node.count }}</span>
                <strong>{{ node.label }}</strong>
              </button>
              <div
                v-if="courseGraphEditing && courseNodeMenu.open"
                class="course-node-context-menu"
                :style="{ left: `calc(${courseNodeMenu.left}% + 34px)`, top: `calc(${courseNodeMenu.top}% - 10px)` }"
                @click.stop
              >
                <button type="button" @click="openCourseKnowledgeDrawer">▤ 查看详情</button>
                <button type="button">⌘ 查看节点关系</button>
                <button type="button">↗ 展开节点</button>
                <button type="button">⌫ 删除节点</button>
              </div>
              <div v-if="courseGraphEditing" class="course-edit-rail" aria-label="图谱编辑工具">
                <span class="mini-avatar"></span>
                <button type="button">⌘</button>
                <button type="button">⌬</button>
                <button type="button">⌁</button>
                <button type="button">⌗</button>
                <button type="button">↶</button>
                <button type="button">⌫</button>
              </div>
              <div class="course-zoom-control">
                <button type="button">⌖</button>
                <button type="button">−</button>
                <div><span></span></div>
                <button type="button">＋</button>
                <strong>100%</strong>
              </div>
            </section>
            <div
              v-if="courseKnowledgeDrawerOpen"
              class="course-drawer-backdrop"
              @click="closeCourseKnowledgeDrawer"
            ></div>
            <aside
              v-if="courseKnowledgeDrawerOpen"
              class="course-detail-drawer"
              @click.stop
            >
              <header class="course-detail-tabs">
                <div class="course-detail-tab-strip">
                  <button
                    v-for="tab in courseDetailTabs"
                    :key="tab"
                    :class="{ active: courseDetailActiveTab === tab }"
                    type="button"
                    @click="courseDetailActiveTab = tab"
                  >
                    {{ tab }}
                  </button>
                </div>
                <div class="course-detail-tab-meta">
                  <span class="drawer-save-time">{{ courseDetailLastSavedAt }} 已保存</span>
                  <button class="drawer-icon-button" type="button" aria-label="知识点状态">◎</button>
                  <button class="drawer-close" type="button" @click="closeCourseKnowledgeDrawer">×</button>
                </div>
              </header>
              <section class="course-detail-body">
                <template v-if="courseDetailActiveTab === '岗位能力'">
                  <h3>岗位能力关联</h3>
                  <p class="drawer-helper">可根据当前课程、所属专业和知识点智能匹配岗位任务，也可手工关联岗位知识、技能与素养。</p>
                  <div
                    v-if="selectedCourseNodeTaskRelations.length === 0 && selectedCourseNodeAbilityRelations.length === 0"
                    class="course-job-ability-empty"
                  >
                    <p>当前知识点暂未关联岗位及任务</p>
                    <div class="course-job-ability-empty-actions">
                      <button class="smart-association-action" type="button" @click="openCourseSmartAssociationDialog">智能关联</button>
                      <button class="primary-action compact" type="button" @click="openCourseAbilityDialog">关联岗位能力</button>
                    </div>
                  </div>
                  <template v-else>
                    <div class="course-job-ability-actions">
                      <p>已关联 {{ selectedCourseNodeTaskRelations.length }} 个岗位、{{ selectedCourseNodeAbilityCount }} 项岗位能力</p>
                      <div>
                        <button class="smart-association-action compact" type="button" @click="openCourseSmartAssociationDialog">智能关联</button>
                        <button class="secondary-action" type="button" @click="openCourseAbilityDialog">＋ 继续关联</button>
                      </div>
                    </div>
                    <article
                      v-for="relation in selectedCourseNodeTaskRelations"
                      :key="`task-${relation.jobId}`"
                      class="course-job-ability-relation course-job-task-relation"
                    >
                      <header>
                        <div>
                          <h4>{{ relation.jobName }}</h4>
                          <p>{{ relation.chain }} / {{ relation.node }}</p>
                        </div>
                        <button type="button" @click="removeCourseTaskRelation(relation.jobId)">解除关联</button>
                      </header>
                      <section>
                        <h5>典型工作任务 <em>{{ relation.tasks.length }}</em></h5>
                        <div class="course-task-tags">
                          <button
                            v-for="task in relation.tasks"
                            :key="task"
                            type="button"
                            @click="removeCourseTaskItem(relation.jobId, task)"
                          >
                            {{ task }} <span>×</span>
                          </button>
                        </div>
                      </section>
                    </article>
                    <article
                      v-for="relation in selectedCourseNodeAbilityRelations"
                      :key="relation.jobId"
                      class="course-job-ability-relation"
                    >
                      <header>
                        <div>
                          <h4>{{ relation.jobName }}</h4>
                          <p>{{ relation.chain }} / {{ relation.node }}</p>
                        </div>
                        <button type="button" @click="removeCourseAbilityRelation(relation.jobId)">解除关联</button>
                      </header>
                      <div class="course-job-ability-category-grid">
                        <section v-for="category in courseAbilityCategories" :key="category">
                          <h5>
                            {{ category }}
                            <em>{{ relation.abilities[category].length }}</em>
                          </h5>
                          <div v-if="relation.abilities[category].length > 0" class="course-ability-tags">
                            <button
                              v-for="ability in relation.abilities[category]"
                              :key="ability"
                              type="button"
                              @click="removeCourseAbilityItem(relation.jobId, category, ability)"
                            >
                              {{ ability }}
                              <span>×</span>
                            </button>
                          </div>
                          <p v-else class="course-job-ability-empty-mini">暂无已选能力</p>
                        </section>
                      </div>
                    </article>
                  </template>
                </template>
                <template v-else-if="courseDetailActiveTab === '学习内容'">
                  <h3>学习内容</h3>
                  <p class="drawer-helper">暂以框架占位，后续可关联教材章节、微课资源和学习活动。</p>
                </template>
                <template v-else-if="courseDetailActiveTab === '知识点关系'">
                  <h3>知识点关系</h3>
                  <p class="drawer-helper">展示先后修、相关、包含等知识点关系。</p>
                </template>
                <template v-else-if="courseDetailActiveTab === '习题'">
                  <h3>习题</h3>
                  <p class="drawer-helper">展示与该知识点关联的练习题、测验题和考核任务。</p>
                </template>
                <template v-else-if="courseDetailActiveTab === '教材'">
                  <h3>教材</h3>
                  <p class="drawer-helper">展示教材、章节与参考资料。</p>
                </template>
                <template v-else>
                  <label class="course-detail-field">
                    <span>* 知识点名称</span>
                    <textarea :value="selectedCourseNodeLabel" readonly></textarea>
                  </label>
                  <label class="course-detail-field">
                    <span>知识点名称（英文）</span>
                    <textarea placeholder="请输入知识点英文名称" readonly></textarea>
                  </label>
                  <label class="course-detail-field large">
                    <span>知识说明</span>
                    <div class="course-editor-panel">
                      <div class="course-editor-tools">▣　⌘　▦　∑　|∑|</div>
                    </div>
                  </label>
                  <label class="course-detail-field">
                    <span>知识点标签</span>
                    <input readonly>
                  </label>
                  <div class="course-tag-panel">
                    <button class="active" type="button">重点</button>
                    <button type="button">难点</button>
                    <button type="button">重难点</button>
                    <button type="button">＋ 新建分类</button>
                  </div>
                  <section class="course-civic-design" aria-labelledby="course-civic-design-title">
                    <h4 id="course-civic-design-title">思政设计</h4>
                    <div class="course-civic-design-panel">
                      <div class="course-civic-design-row course-civic-element-row">
                        <span>思政元素</span>
                        <div class="course-civic-element-picker">
                          <button
                            class="course-civic-element-trigger"
                            type="button"
                            :aria-expanded="courseCivicElementPickerOpen"
                            @click="toggleCourseCivicElementPicker"
                          >
                            <span>{{ selectedCourseCivicElement?.name || '-空-' }}</span>
                            <span aria-hidden="true">{{ courseCivicElementPickerOpen ? '⌃' : '⌄' }}</span>
                          </button>
                          <div v-if="courseCivicElementPickerOpen" class="course-civic-element-menu">
                            <div class="course-civic-element-options">
                              <button
                                class="course-civic-element-empty"
                                :class="{ active: !courseCivicDraft.elementId }"
                                type="button"
                                @click="selectCourseCivicElementForNode('')"
                              >
                                -空-
                              </button>
                              <div
                                v-for="element in courseCivicElements"
                                :key="element.id"
                                class="course-civic-element-option"
                                :class="{ active: element.id === courseCivicDraft.elementId }"
                              >
                                <button type="button" @click="selectCourseCivicElementForNode(element.id)">
                                  {{ element.name }}
                                </button>
                                <button
                                  class="course-civic-element-edit"
                                  type="button"
                                  :aria-label="`编辑${element.name}`"
                                  @click.stop="openCourseCivicElementEditor(element.id)"
                                >
                                  ✎
                                </button>
                              </div>
                            </div>
                            <div class="course-civic-element-create">
                              <input
                                v-model="courseCivicNewElementName"
                                placeholder="思政元素"
                                @keydown.enter.prevent="addCourseCivicElementFromPicker"
                              />
                              <button
                                type="button"
                                :disabled="!courseCivicNewElementName.trim()"
                                @click="addCourseCivicElementFromPicker"
                              >
                                新增
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                      <label class="course-civic-design-row course-civic-method-row">
                        <span>设计方式</span>
                        <textarea v-model="courseCivicDraft.designMethod" placeholder="请输入设计方式"></textarea>
                      </label>
                    </div>
                  </section>
                </template>
              </section>
              <footer class="course-detail-footer">
                <button class="danger" type="button">删除</button>
                <div>
                  <button type="button" @click="closeCourseKnowledgeDrawer">取消</button>
                  <button class="primary" type="button" @click="saveCourseKnowledgeDrawer">保存</button>
                </div>
              </footer>
            </aside>
          </section>
        </template>

        <template v-else-if="currentModule === '决策中心'">
          <aside class="decision-sidebar" aria-label="决策中心导航">
            <section
              v-for="group in decisionCenterMenuGroups"
              :key="group.key"
              class="decision-side-group"
            >
              <header class="decision-side-group-title">
                <span aria-hidden="true">{{ group.icon }}</span>
                <strong>{{ group.title }}</strong>
              </header>
              <button
                v-for="item in group.items"
                :key="item.key"
                class="decision-side-item"
                :class="{ active: activeDecisionPage === item.key }"
                :aria-current="activeDecisionPage === item.key ? 'page' : undefined"
                type="button"
                @click="selectDecisionPage(group.key, item.key)"
              >
                {{ item.label }}
              </button>
            </section>
          </aside>

          <section
            class="canvas-card decision-center-card"
            :class="{ 'decision-attainment-workspace': activeDecisionPage === 'outcome-analysis', 'decision-reports-workspace': useDecisionReports }"
          >
            <decision-attainment
              v-if="activeDecisionPage === 'outcome-analysis'"
              :plans.prop="decisionAttainmentPlans"
              @decision-attainment-navigate="navigateFromDecisionAttainment"
            ></decision-attainment>
            <decision-reports
              v-else-if="useDecisionReports"
              :page.prop="activeDecisionPage"
              :preferredMode.prop="activeDecisionPage === 'plan-analysis' ? activeDecisionPlanModeTab : activeDecisionCourseTab"
              :context.prop="decisionReportContext"
            ></decision-reports>
            <template v-else-if="activeDecisionPage === 'overview'">
              <header class="decision-overview-head">
                <div>
                  <span>专业决策中枢</span>
                  <h2>{{ decisionCenterOverview.title }}</h2>
                </div>
                <button class="decision-version-switch" type="button">
                  {{ decisionCenterOverview.version }}
                </button>
              </header>

              <section class="decision-stage-shell">
                <div class="decision-stage-guides">
                  <span v-for="label in decisionCenterOverview.guideLabels" :key="label">{{ label }}</span>
                </div>
                <div class="decision-stage-orbit"></div>
                <div class="decision-stage-cloud">{{ decisionCenterOverview.heroValue }}</div>
                <div class="decision-stage-platform">
                  <article v-for="card in decisionCenterOverview.graduationCards" :key="card.label">
                    <span>{{ card.label }}</span>
                    <strong>{{ card.value }}</strong>
                  </article>
                </div>
                <div class="decision-stage-courses">
                  <span v-for="badge in decisionCenterOverview.courseBadges" :key="badge">{{ badge }}</span>
                </div>
                <div class="decision-stage-resources">
                  <article v-for="card in decisionCenterOverview.resourceCards" :key="card.label">
                    <span>{{ card.label }}</span>
                    <strong>{{ card.value }}</strong>
                  </article>
                </div>
              </section>
            </template>

            <template v-else-if="activeDecisionPage === 'plan-analysis'">
              <section v-if="decisionPlanStatus === 'pending'" class="decision-report decision-report-pending">
                <div class="decision-report-heading">
                  <span>专业建设治理</span>
                  <h2>{{ planAnalysisStates.pending.title }}</h2>
                  <p>{{ activeDecisionPlanPendingMode.summary }}</p>
                </div>
                <nav class="decision-report-tabs compact">
                  <button
                    v-for="tab in planAnalysisStates.pending.modeTabs"
                    :key="tab"
                    :class="{ active: tab === activeDecisionPlanModeTab }"
                    type="button"
                    @click="activeDecisionPlanModeTab = tab"
                  >
                    {{ tab }}
                  </button>
                </nav>
                <article class="decision-score-card decision-summary-card">
                  <span>当前方案</span>
                  <strong>{{ activeDecisionPlanPendingMode.currentPlan.name }}</strong>
                  <p>{{ activeDecisionPlanPendingMode.currentPlan.version }}</p>
                </article>
                <div class="decision-check-list">
                  <article v-for="item in activeDecisionPlanPendingMode.checks" :key="item">{{ item }}</article>
                </div>
                <button class="primary-action" type="button" @click="startDecisionPlanAnalysis">
                  {{ planAnalysisStates.pending.cta }}
                </button>
              </section>

              <section v-else-if="decisionPlanStatus === 'loading'" class="decision-report decision-report-loading">
                <div class="decision-report-heading">
                  <span>专业建设治理</span>
                  <h2>{{ planAnalysisStates.loading.heading }}</h2>
                </div>
                <div class="decision-loading-steps">
                  <article v-for="step in planAnalysisStates.loading.steps" :key="step">{{ step }}</article>
                </div>
              </section>

              <section v-else-if="decisionPlanStatus === 'warning'" class="decision-report decision-report-warning">
                <div class="decision-report-heading">
                  <span>专业建设治理</span>
                  <h2>{{ planAnalysisStates.warning.title }}</h2>
                  <p>{{ planAnalysisStates.warning.summary }}</p>
                </div>
                <div class="decision-check-list">
                  <article v-for="item in planAnalysisStates.warning.alerts" :key="item" class="decision-alert-card">
                    {{ item }}
                  </article>
                </div>
                <div class="decision-warning-actions">
                  <button class="outline-action" type="button" @click="restartDecisionPlanAnalysis">返回校验页</button>
                  <button class="primary-action" type="button" @click="continueDecisionPlanAnalysis">
                    {{ planAnalysisStates.warning.continueAction }}
                  </button>
                </div>
              </section>

              <section v-else class="decision-report decision-report-result">
                <header class="decision-report-toolbar">
                  <button class="outline-action" type="button">{{ planAnalysisStates.result.historyAction }}</button>
                  <button class="outline-action" type="button" @click="restartDecisionPlanAnalysis">重新方案分析</button>
                </header>
                <nav class="decision-report-tabs">
                  <button
                    v-for="tab in planAnalysisStates.result.topTabs"
                    :key="tab"
                    :class="{ active: activeDecisionPlanTab === tab }"
                    type="button"
                    @click="activeDecisionPlanTab = tab"
                  >
                    {{ tab }}
                  </button>
                </nav>
                <div class="decision-result-panel">
                  <article v-for="card in activeDecisionPlanResultPanel.cards" :key="card.label" class="decision-score-card">
                    <span>{{ card.label }}</span>
                    <strong>{{ card.value }}</strong>
                    <p>{{ card.note }}</p>
                  </article>
                </div>
                <div class="decision-check-list decision-insight-grid">
                  <article>
                    <strong>{{ activeDecisionPlanResultPanel.title }}</strong>
                    <p>{{ activeDecisionPlanResultPanel.summary }}</p>
                  </article>
                  <article v-for="item in activeDecisionPlanResultPanel.insights" :key="item">{{ item }}</article>
                </div>
              </section>
            </template>

            <template v-else-if="activeDecisionPage === 'course-diagnosis'">
              <section v-if="decisionCourseStatus === 'pending'" class="decision-report decision-report-pending">
                <div class="decision-report-heading">
                  <span>专业建设治理</span>
                  <h2>{{ courseDiagnosisStates.pending.title }}</h2>
                  <p>{{ activeDecisionCoursePendingPanel.summary }}</p>
                </div>
                <nav class="decision-report-tabs compact">
                  <button
                    v-for="tab in courseDiagnosisStates.pending.modeTabs"
                    :key="tab"
                    :class="{ active: activeDecisionCourseTab === tab }"
                    type="button"
                    @click="activeDecisionCourseTab = tab"
                  >
                    {{ tab }}
                  </button>
                </nav>
                <article class="decision-score-card decision-summary-card">
                  <span>当前方案</span>
                  <strong>{{ activeDecisionCoursePendingPanel.currentPlan.name }}</strong>
                  <p>{{ activeDecisionCoursePendingPanel.currentPlan.version }}</p>
                </article>
                <div class="decision-check-list">
                  <article v-for="item in activeDecisionCoursePendingPanel.checks" :key="item">{{ item }}</article>
                </div>
                <button class="primary-action" type="button" @click="startDecisionCourseAnalysis">
                  {{ courseDiagnosisStates.pending.cta }}
                </button>
              </section>

              <section v-else-if="decisionCourseStatus === 'loading'" class="decision-report decision-report-loading">
                <div class="decision-report-heading">
                  <span>专业建设治理</span>
                  <h2>{{ courseDiagnosisStates.loading.heading }}</h2>
                </div>
                <div class="decision-loading-steps">
                  <article v-for="step in courseDiagnosisStates.loading.steps" :key="step">{{ step }}</article>
                </div>
              </section>

              <section v-else-if="decisionCourseStatus === 'warning'" class="decision-report decision-report-warning">
                <div class="decision-report-heading">
                  <span>专业建设治理</span>
                  <h2>{{ courseDiagnosisStates.warning.title }}</h2>
                  <p>{{ courseDiagnosisStates.warning.summary }}</p>
                </div>
                <div class="decision-check-list">
                  <article v-for="item in courseDiagnosisStates.warning.alerts" :key="item" class="decision-alert-card">
                    {{ item }}
                  </article>
                </div>
                <div class="decision-warning-actions">
                  <button class="outline-action" type="button" @click="restartDecisionCourseAnalysis">返回校验页</button>
                  <button class="primary-action" type="button" @click="continueDecisionCourseAnalysis">
                    {{ courseDiagnosisStates.warning.continueAction }}
                  </button>
                </div>
              </section>

              <section v-else class="decision-report decision-report-result">
                <header class="decision-report-toolbar">
                  <button class="outline-action" type="button">{{ courseDiagnosisStates.result.historyAction }}</button>
                  <button class="outline-action" type="button" @click="restartDecisionCourseAnalysis">
                    {{ courseDiagnosisStates.result.restudyAction }}
                  </button>
                </header>
                <div class="decision-report-heading">
                  <span>专业建设治理</span>
                  <h2>{{ activeDecisionCourseResultPanel.title }}</h2>
                  <p>{{ activeDecisionCourseResultPanel.summary }}</p>
                </div>
                <nav class="decision-report-tabs compact">
                  <button
                    v-for="tab in courseDiagnosisStates.result.topTabs"
                    :key="tab"
                    :class="{ active: activeDecisionCourseTab === tab }"
                    type="button"
                    @click="activeDecisionCourseTab = tab"
                  >
                    {{ tab }}
                  </button>
                </nav>
                <div class="decision-result-panel">
                  <article v-for="card in activeDecisionCourseResultPanel.cards" :key="card.label" class="decision-score-card">
                    <span>{{ card.label }}</span>
                    <strong>{{ card.value }}</strong>
                    <p>{{ card.note }}</p>
                  </article>
                </div>
                <div class="decision-check-list decision-insight-grid">
                  <article v-for="item in activeDecisionCourseResultPanel.insights" :key="item">{{ item }}</article>
                </div>
              </section>
            </template>

            <template v-else-if="activeDecisionPage === 'runtime-monitor'">
              <section class="decision-placeholder-page">
                <header class="decision-report-heading"><h2>个性化学习路径</h2></header>
                <p>暂无学生的个性化学习路径。</p>
                <div><a class="decision-attainment-review" :href="buildStandaloneViewUrl('student-career-plan')" target="_blank" rel="noopener">打开学生生涯规划</a></div>
              </section>
            </template>
            <template v-else-if="activeDecisionPage === 'student-analysis' || activeDecisionPage === 'insight-diagnosis'">
              <section class="decision-coming-soon">
                <header class="decision-report-heading">
                  <h2>{{ activeDecisionPage === 'student-analysis' ? '学生培养分析' : '应用洞察诊断' }}</h2>
                </header>
                <p>功能准备中</p>
              </section>
            </template>
            <template v-else-if="activeDecisionPlaceholderPage">
              <section class="decision-placeholder-page">
                <header class="decision-report-heading">
                  <span>决策中心</span>
                  <h2>{{ activeDecisionPlaceholderPage.title }}</h2>
                  <p>{{ activeDecisionPlaceholderPage.summary }}</p>
                </header>
                <div class="decision-result-panel">
                  <article
                    v-for="metric in activeDecisionPlaceholderPage.metrics"
                    :key="metric.label"
                    class="decision-score-card"
                  >
                    <span>{{ metric.label }}</span>
                    <strong>{{ metric.value }}</strong>
                    <p>{{ metric.note }}</p>
                  </article>
                </div>
                <div class="decision-check-list decision-placeholder-grid">
                  <article>
                    <strong>{{ activeDecisionPlaceholderPage.analysisTitle }}</strong>
                    <p v-for="item in activeDecisionPlaceholderPage.analysisPoints" :key="item">{{ item }}</p>
                  </article>
                  <article>
                    <strong>{{ activeDecisionPlaceholderPage.insightTitle }}</strong>
                    <p>{{ activeDecisionPlaceholderPage.insightText }}</p>
                  </article>
                </div>
              </section>
            </template>

            <template v-else-if="activeDecisionPage === 'improvement'">
              <section class="decision-improvement-page">
                <header class="decision-improvement-header">
                  <div>
                    <span>专业质量监控</span>
                    <h2>{{ decisionImprovementPage.headerMeta.title }}</h2>
                    <p>{{ decisionImprovementPage.headerMeta.summary }}</p>
                  </div>
                  <div class="decision-improvement-meta" aria-label="分析辅助信息">
                    <div v-for="item in decisionImprovementPage.headerMeta.meta" :key="item.label">
                      <span>{{ item.label }}</span>
                      <strong>{{ item.value }}</strong>
                    </div>
                  </div>
                </header>

                <nav
                  class="decision-improvement-state-switcher"
                  :aria-label="decisionImprovementPage.stateSwitcher.ariaLabel"
                >
                  <button
                    v-for="option in decisionImprovementPage.stateSwitcher.options"
                    :key="option.value"
                    :aria-pressed="decisionImprovementState === option.value"
                    :class="{ active: decisionImprovementState === option.value }"
                    type="button"
                    @click="decisionImprovementState = option.value"
                  >
                    <strong>{{ option.label }}</strong>
                    <span>{{ option.note }}</span>
                  </button>
                </nav>

                <section v-if="decisionImprovementState === 'default'" class="decision-improvement-default">
                  <section class="decision-improvement-hero">
                    <article
                      v-for="signal in decisionImprovementDefaultState.heroSignals"
                      :key="signal.label"
                      class="decision-improvement-signal"
                    >
                      <span>{{ signal.label }}</span>
                      <strong>{{ signal.value }}</strong>
                      <p>{{ signal.note }}</p>
                    </article>
                  </section>

                  <article class="decision-improvement-headline">
                    <strong>本轮核心判断</strong>
                    <p>{{ decisionImprovementDefaultState.headlineSummary }}</p>
                  </article>

                  <section class="decision-improvement-matrix">
                    <header>
                      <span>重矩阵证据区</span>
                      <h3>岗位 / 技术到课程整改映射</h3>
                    </header>
                    <div class="decision-improvement-matrix-grid">
                      <article
                        v-for="item in decisionImprovementDefaultState.evidenceMatrix"
                        :key="`${item.trend}-${item.courses}`"
                        class="decision-improvement-matrix-row"
                      >
                        <div>
                          <span>岗位趋势</span>
                          <strong>{{ item.trend }}</strong>
                        </div>
                        <div>
                          <span>能力要求</span>
                          <p>{{ item.ability }}</p>
                        </div>
                        <div>
                          <span>关联课程</span>
                          <p>{{ item.courses }}</p>
                        </div>
                        <div>
                          <span>当前缺口</span>
                          <p>{{ item.gap }}</p>
                        </div>
                        <div>
                          <span>整改动作</span>
                          <strong>{{ item.action }}</strong>
                        </div>
                        <div>
                          <span>实训补强</span>
                          <p>{{ item.training }}</p>
                        </div>
                      </article>
                    </div>
                  </section>

                  <section class="decision-improvement-actions">
                    <article class="decision-improvement-action-card">
                      <header>
                        <span>课程整改</span>
                        <h3>课程调整建议</h3>
                      </header>
                      <div class="decision-improvement-list">
                        <article v-for="item in decisionImprovementDefaultState.courseAdjustments" :key="item.course">
                          <strong>{{ item.course }}</strong>
                          <p>{{ item.change }}</p>
                          <span>{{ item.reason }} · {{ item.priority }}优先级</span>
                        </article>
                      </div>
                    </article>

                    <article class="decision-improvement-action-card">
                      <header>
                        <span>实训补强</span>
                        <h3>新增实训模块</h3>
                      </header>
                      <div class="decision-improvement-list">
                        <article v-for="item in decisionImprovementDefaultState.trainingAdditions" :key="item.name">
                          <strong>{{ item.name }}</strong>
                          <p>{{ item.focus }}</p>
                          <span>{{ item.format }} · {{ item.duration }}</span>
                        </article>
                      </div>
                    </article>

                    <article class="decision-improvement-action-card">
                      <header>
                        <span>资源补强</span>
                        <h3>配套资源建议</h3>
                      </header>
                      <div class="decision-improvement-list">
                        <article
                          v-for="item in decisionImprovementDefaultState.resourceRecommendations"
                          :key="item.resource"
                        >
                          <strong>{{ item.resource }}</strong>
                          <p>{{ item.purpose }}</p>
                          <span>{{ item.type }} · {{ item.owner }}</span>
                        </article>
                      </div>
                    </article>
                  </section>

                  <section class="decision-improvement-timeline">
                    <header>
                      <span>交付节奏</span>
                      <h3>建议落地时间线</h3>
                    </header>
                    <div class="decision-improvement-timeline-grid">
                      <article
                        v-for="item in decisionImprovementDefaultState.deliveryTimeline"
                        :key="`${item.phase}-${item.window}`"
                        class="decision-improvement-timeline-card"
                      >
                        <strong>{{ item.phase }}</strong>
                        <span>{{ item.window }}</span>
                        <p>{{ item.deliverables }}</p>
                      </article>
                    </div>
                  </section>
                </section>

                <section v-else-if="decisionImprovementState === 'refreshing'" class="decision-improvement-state-card">
                  <strong>{{ decisionImprovementPage.states.refreshing.title }}</strong>
                  <p>{{ decisionImprovementPage.states.refreshing.message }}</p>
                  <div class="decision-warning-actions">
                    <button class="outline-action" type="button" @click="decisionImprovementState = 'empty'">
                      {{ decisionImprovementPage.states.refreshing.secondaryAction }}
                    </button>
                    <button class="primary-action" type="button" @click="decisionImprovementState = 'default'">
                      {{ decisionImprovementPage.states.refreshing.primaryAction }}
                    </button>
                  </div>
                </section>

                <section v-else-if="decisionImprovementState === 'empty'" class="decision-improvement-state-card">
                  <strong>{{ decisionImprovementPage.states.empty.title }}</strong>
                  <p>{{ decisionImprovementPage.states.empty.description }}</p>
                  <div class="decision-warning-actions">
                    <button class="primary-action" type="button" @click="decisionImprovementState = 'refreshing'">
                      {{ decisionImprovementPage.states.empty.cta }}
                    </button>
                  </div>
                </section>

                <section v-else-if="decisionImprovementState === 'warning'" class="decision-improvement-state-card">
                  <strong>{{ decisionImprovementPage.states.warning.title }}</strong>
                  <div class="decision-check-list">
                    <article
                      v-for="flag in decisionImprovementPage.states.warning.warningFlags"
                      :key="flag"
                      class="decision-alert-card"
                    >
                      {{ flag }}
                    </article>
                  </div>
                  <div class="decision-warning-actions">
                    <button class="outline-action" type="button" @click="decisionImprovementState = 'refreshing'">
                      {{ decisionImprovementPage.states.warning.secondaryAction }}
                    </button>
                    <button class="primary-action" type="button" @click="decisionImprovementState = 'default'">
                      {{ decisionImprovementPage.states.warning.primaryAction }}
                    </button>
                  </div>
                </section>
              </section>
            </template>
          </section>
        </template>

        <aside
          v-if="currentModule === '人才方案管理'"
          class="section-menu talent-module-menu talent-figma-menu"
          aria-label="培养方案导航"
        >
          <section class="talent-menu-group" :class="{ active: activeTalentSubsystem === 'ai' }">
            <div class="talent-menu-heading"><span class="talent-menu-icon talent-ai-icon" aria-hidden="true">✦</span><strong>方案修制定</strong></div>
            <div class="talent-sub-menu"><button type="button" class="talent-menu-button" :class="{ selected: activeTalentSubsystem === 'ai' }" :aria-current="activeTalentSubsystem === 'ai' ? 'page' : undefined" @click="openTalentSubsystem('ai')">人培智能修制定</button></div>
          </section>
          <section
            class="talent-menu-group talent-build-group"
            :class="{ active: activeTalentSubsystem === '' }"
          >
            <div class="talent-menu-heading">
              <span class="talent-menu-icon talent-build-icon" aria-hidden="true"></span>
              <strong>建设成果</strong>
            </div>
            <div class="talent-sub-menu">
              <div class="tpl-host" v-html="talentLevels.sidebarHtml()"></div>
              <div class="talent-sub-title">· 方案内容 ·</div>
              <button
                v-for="item in sideItems"
                :key="item"
                class="talent-menu-button"
                :class="{ selected: activeTalentSubsystem === '' && activeTalentSection === item }"
                :aria-current="activeTalentSubsystem === '' && activeTalentSection === item ? 'page' : undefined"
                type="button"
                @click="selectTalentSection(item)"
              >
                {{ item }}
              </button>
            </div>
          </section>

          <section
            v-for="item in talentSubsystemItems"
            :key="item.key"
            class="talent-menu-group"
            :class="{ active: activeTalentSubsystem === item.key }"
          >
            <div class="talent-menu-heading">
              <span class="talent-menu-icon" :class="item.iconClass" aria-hidden="true"></span>
              <strong>{{ item.groupLabel }}</strong>
            </div>
            <div class="talent-sub-menu">
              <button
                class="talent-menu-button"
                :class="{ selected: activeTalentSubsystem === item.key }"
                :aria-current="activeTalentSubsystem === item.key ? 'page' : undefined"
                type="button"
                @click="openTalentSubsystem(item.key)"
              >
                {{ item.label }}
              </button>
            </div>
          </section>
        </aside>

        <section v-if="currentModule === '人才方案管理'" class="canvas-card">
          <div v-if="renpeiHandoffToast" class="renpei-handoff-toast" role="status">{{ renpeiHandoffToast }}</div>
          <TalentPlanWorkspace v-if="activeTalentSubsystem === 'ai' || activeTalentSubsystem === 'results'" :mode="activeTalentSubsystem === 'results' ? 'results' : 'workbench'" :actor="{ id: 'actor-zhangming', name: '张明', role: 'professional-lead' }" :identity-preview="true" @navigate="handleTalentPlanNavigate" @sync="handleTalentPlanSync" />
          <div v-else-if="activeTalentSubsystem === 'research'" class="talent-subsystem-page talent-research-page">
            <section
              v-if="!selectedResearchPlan"
              class="talent-research-home"
              :class="{ 'has-results': researchHasSearched }"
            >
              <div
                class="talent-research-search-card"
                :class="{ compact: researchHasSearched }"
              >
                <template v-if="!researchHasSearched">
                  <h3>人才培养方案调研</h3>
                  <p>搜索全国优秀院校人才培养方案，支持按学校、专业、技术方向和年份快速定位。</p>
                </template>
                <div class="research-master-search">
                  <input
                    v-model="researchSearchForm.keyword"
                    aria-label="人才培养方案关键词"
                    placeholder="输入学校或专业名称，如：智能建造、清华大学"
                    @keyup.enter="searchResearchPlans"
                  >
                  <button v-if="researchSearchForm.keyword" type="button" class="research-search-clear" aria-label="清空关键词" @click="researchSearchForm.keyword = ''">×</button>
                  <button type="button" class="research-search-submit" @click="searchResearchPlans">✦ 开始调研</button>
                </div>
              </div>

              <section v-if="researchHasSearched" class="research-results-panel">
                <div class="research-results-head">
                  <div>
                    <h3>搜索结果</h3>
                    <span>共找到 {{ filteredResearchPlanResults.length }} 个人才培养方案</span>
                  </div>
                  <button type="button" @click="researchHasSearched = false">收起结果</button>
                </div>
                <div class="research-result-list">
                  <div v-if="filteredResearchPlanResults.length === 0" class="research-empty-result">
                    暂无匹配的人才培养方案，请调整学校、专业或年份后重试。
                  </div>
                  <div
                    v-for="plan in paginatedResearchPlanResults"
                    :key="plan.id"
                    class="research-result-card-wrap"
                  >
                    <button
                      type="button"
                      class="research-result-card"
                      @click="openResearchPlanPreview(plan.id)"
                    >
                      <div>
                        <strong>{{ plan.name }}</strong>
                        <p>{{ plan.summary }}</p>
                        <span>{{ plan.school }} · {{ plan.major }} · {{ plan.type }}</span>
                      </div>
                      <dl>
                        <div><dt>年份</dt><dd>{{ plan.year }}</dd></div>
                        <div><dt>页数</dt><dd>{{ plan.pages }}页</dd></div>
                        <div><dt>类别</dt><dd>{{ plan.category || plan.type }}</dd></div>
                      </dl>
                    </button>
                    <button
                      type="button"
                      class="research-add-renpei-btn"
                      @click.stop="handoffBenchmarkToRenpei(plan)"
                    >＋ 加入修制定参考</button>
                  </div>
                </div>
                <nav v-if="filteredResearchPlanResults.length" class="pagination research-results-pagination" aria-label="人才培养方案搜索结果分页">
                  <span>共 {{ filteredResearchPlanResults.length }} 条 · 每页 {{ researchResultPageSize }} 条</span>
                  <button type="button" :disabled="researchResultPage === 1" @click="changeResearchResultPage(researchResultPage - 1)">上一页</button>
                  <button v-for="page in researchResultPageCount" :key="page" type="button" :class="{ active: researchResultPage === page }" :aria-current="researchResultPage === page ? 'page' : undefined" @click="changeResearchResultPage(page)">{{ page }}</button>
                  <button type="button" :disabled="researchResultPage === researchResultPageCount" @click="changeResearchResultPage(researchResultPage + 1)">下一页</button>
                  <span>第 {{ researchResultPage }} / {{ researchResultPageCount }} 页</span>
                </nav>
              </section>
            </section>

            <section v-else class="research-preview-page">
              <div class="research-preview-head">
                <button type="button" @click="closeResearchPlanPreview">‹ 返回结果</button>
                <div>
                  <span>{{ selectedResearchPlan.school }} · {{ selectedResearchPlan.year }}</span>
                  <h3>{{ selectedResearchPlan.name }}</h3>
                </div>
                <button
                  type="button"
                  class="research-add-renpei-btn preview-action"
                  @click="handoffBenchmarkToRenpei(selectedResearchPlan)"
                >＋ 加入修制定参考</button>
              </div>
              <TalentPdfPreview :key="selectedResearchPlan.id" :plan="selectedResearchPlan" />
            </section>
          </div>

          <TalentComparison v-else-if="activeTalentSubsystem === 'compare'" @add-reference="handoffBenchmarkToRenpei" />

          <div v-else-if="activeTalentSubsystem" class="talent-subsystem-page">
            <header class="talent-subsystem-head">
              <h2>{{ activeTalentSubsystemMeta?.label }}</h2>
            </header>
            <section class="talent-subsystem-placeholder">
              <div class="subsystem-icon">{{ activeTalentSubsystemMeta?.icon }}</div>
              <h3>{{ activeTalentSubsystemMeta?.label }}</h3>
              <p>子系统入口已打开，后续将在这里继续设计完整流程、数据视图和交互细节。</p>
            </section>
          </div>

          <template v-else>
          <section
            v-if="activeTalentSectionMode === 'goals-empty'"
            class="talent-plan-empty-page"
          >
            <div class="empty-state talent-section-empty-state">
              <div class="empty-illustration">
                <div class="hill"></div>
                <div class="box">
                  <span class="box-face front"></span>
                  <span class="box-face side"></span>
                  <span class="box-face top"></span>
                </div>
                <div class="plane"></div>
                <span class="tree tree-left"></span>
                <span class="tree tree-mid"></span>
                <span class="tree tree-right"></span>
              </div>
              <div class="talent-empty-actions">
                <button type="button" class="talent-empty-secondary" @click="openTalentImportDialog">✦ 智能导入</button>
                <button type="button" class="talent-empty-primary" @click="openCultivateGoalDialog('培养目标', $event)">＋ 创建培养目标</button>
              </div>
            </div>
          </section>

          <section
            v-else-if="activeTalentSectionMode === 'goals-data'"
            class="talent-plan-page"
          >
            <header class="talent-panel-head">
              <span class="tpl-host" v-html="talentLevels.contextHtml()"></span>
              <h2>{{ activeTalentSection }}</h2>
              <button type="button" class="edit-link">✎ 编辑</button>
            </header>
            <section class="talent-section-body narrow">
              <div v-if="syncedTalentContent" class="talent-sync-banner" role="status">
                <span>✓ 已由「人培智能修制定」同步更新 · {{ syncedTalentContent.versionName }} › {{ syncedTalentContent.levelName }}</span>
                <small v-if="syncedTalentContent.planName">{{ syncedTalentContent.planName }}</small>
              </div>
              <h3>培养目标概述</h3>
              <p class="talent-overview">{{ displayTalentGoalOverview }}</p>
              <h3>培养目标</h3>
              <div class="goal-list">
                <div v-for="(goal, index) in displayTalentGoals" :key="`${index}-${goal}`" class="goal-row">
                  <strong>目标{{ index + 1 }}</strong>
                  <span>{{ goal }}</span>
                </div>
              </div>
            </section>
          </section>

          <section
            v-else-if="activeTalentSectionMode === 'requirements-empty'"
            class="talent-plan-empty-page"
          >
            <div class="empty-state talent-section-empty-state">
              <div class="empty-illustration">
                <div class="hill"></div>
                <div class="box">
                  <span class="box-face front"></span>
                  <span class="box-face side"></span>
                  <span class="box-face top"></span>
                </div>
                <div class="plane"></div>
                <span class="tree tree-left"></span>
                <span class="tree tree-mid"></span>
                <span class="tree tree-right"></span>
              </div>
              <div class="talent-empty-actions">
                <button type="button" class="talent-empty-secondary" @click="openTalentImportDialog">✦ 智能导入</button>
                <button type="button" class="talent-empty-primary" @click="openCultivateGoalDialog('毕业要求', $event)">＋ 创建毕业要求</button>
              </div>
            </div>
          </section>

          <section
            v-else-if="activeTalentSectionMode === 'requirements-data'"
            class="talent-plan-page"
            :class="{ 'graduation-requirement-edit-page': graduationRequirementEditing }"
          >
            <template v-if="graduationRequirementEditing">
              <header class="talent-panel-head graduation-editor-head">
                <h2>编辑毕业要求</h2>
                <div class="graduation-editor-actions">
                  <button type="button" class="graduation-paste-button" @click="pasteGraduationRequirementOverview">粘贴识别</button>
                  <span class="graduation-editor-divider" aria-hidden="true"></span>
                  <button type="button" class="graduation-cancel-button" @click="cancelGraduationRequirementEditor">取消</button>
                  <button type="button" class="graduation-confirm-button" @click="confirmGraduationRequirementEditor">确定</button>
                </div>
              </header>
              <section class="graduation-editor-body">
                <label class="graduation-overview-field">
                  <span>毕业要求概述</span>
                  <textarea v-model="graduationRequirementDraft.overview" rows="3"></textarea>
                </label>
                <p v-if="graduationPasteStatus" class="graduation-paste-status" role="status">{{ graduationPasteStatus }}</p>
                <div class="graduation-editor-title-row">
                  <h3>毕业要求</h3>
                  <span>（按住“拖动”可调整排序）</span>
                </div>
                <div class="graduation-editor-list">
                  <article
                    v-for="(item, requirementIndex) in graduationRequirementDraft.requirements"
                    :key="item.code"
                    class="graduation-editor-group"
                    :class="{ dragging: draggedGraduationRequirementIndex === requirementIndex }"
                    @dragover.prevent
                    @drop.prevent="dropGraduationRequirement(requirementIndex)"
                  >
                    <div class="graduation-editor-main-row">
                      <button
                        type="button"
                        class="graduation-drag-handle"
                        draggable="true"
                        aria-label="拖动毕业要求调整排序"
                        @dragstart="startGraduationRequirementDrag(requirementIndex, $event)"
                        @dragend="draggedGraduationRequirementIndex = null"
                      >拖动</button>
                      <strong>{{ item.code }}</strong>
                      <input v-model="item.text" :aria-label="`${item.code}毕业要求`">
                      <button type="button" class="graduation-row-action" @click="addGraduationRequirementIndicator(requirementIndex)">新增指标</button>
                      <button type="button" class="graduation-row-action danger" @click="deleteGraduationRequirementGroup(requirementIndex)">删除</button>
                    </div>
                    <div
                      v-for="(child, childIndex) in item.children"
                      :key="`${item.code}-${childIndex}`"
                      class="graduation-editor-child-row"
                    >
                      <strong>{{ item.code }}.{{ childIndex + 1 }}</strong>
                      <input v-model="item.children[childIndex]" :aria-label="`${item.code}.${childIndex + 1}毕业要求指标`">
                      <button type="button" class="graduation-row-action danger" @click="deleteGraduationRequirementIndicator(requirementIndex, childIndex)">删除</button>
                    </div>
                  </article>
                </div>
                <button type="button" class="graduation-add-button" @click="addGraduationRequirementGroup">添加毕业要求</button>
              </section>
            </template>
            <template v-else>
              <header class="talent-panel-head">
                <span class="tpl-host" v-html="talentLevels.contextHtml()"></span>
                <h2>{{ activeTalentSection }}</h2>
                <div class="graduation-view-actions">
                  <button type="button" class="graduation-optimize-button" @click="openGraduationRequirementOptimizer">智能优化</button>
                  <button type="button" class="graduation-import-button" @click="openTalentImportDialog">✦ 智能导入</button>
                  <button type="button" class="edit-link" @click="openGraduationRequirementEditor">✎ 编辑</button>
                </div>
              </header>
              <section class="talent-section-body narrow">
                <div v-if="syncedTalentContent" class="talent-sync-banner" role="status">
                  <span>✓ 已由「人培智能修制定」同步更新 · {{ syncedTalentContent.versionName }} › {{ syncedTalentContent.levelName }}</span>
                  <small v-if="syncedTalentContent.planName">{{ syncedTalentContent.planName }}</small>
                </div>
                <p v-if="graduationOptimizeSuccess" class="graduation-optimize-success" role="status">{{ graduationOptimizeSuccess }}</p>
                <h3>毕业要求概述</h3>
                <p class="talent-overview">{{ savedGraduationRequirementState.overview }}</p>
                <h3>毕业要求</h3>
                <div class="requirement-list">
                  <article v-for="item in savedGraduationRequirementState.requirements" :key="item.code" class="requirement-group">
                    <div class="requirement-main">
                      <strong>{{ item.code }}</strong>
                      <span>{{ item.text }}</span>
                    </div>
                    <div
                      v-for="(child, childIndex) in item.children"
                      :key="`${item.code}-${childIndex}`"
                      class="requirement-child"
                    >
                      <strong>{{ item.code }}.{{ childIndex + 1 }}</strong>
                      <span>{{ child }}</span>
                    </div>
                  </article>
                </div>
              </section>
            </template>
          </section>

          <section
            v-else-if="activeTalentSectionMode === 'courses-empty'"
            class="talent-empty-course-page"
          >
            <header class="talent-course-empty-header">
              <div class="talent-course-empty-tabs">
                <strong>全部教务课程(0)</strong><span>按课程类型</span><span>按开课学期</span>
              </div>
              <div class="talent-course-empty-actions">
                <button type="button" @click="openTalentImportDialog">✦ 智能导入</button><button type="button">▣ 批量分配课程成员</button><button type="button">▣ 批量导入</button><button type="button">＋ 添加课程</button>
              </div>
            </header>
            <div class="course-toolbar talent-empty-course-toolbar">
              <label>⌕ <input placeholder="搜索课程名称/代码/ID"></label><button type="button">搜索</button><button type="button">课程类型　全部⌄</button><button type="button">开课学期　全部⌄</button><button type="button" class="clear-filter">清空</button>
            </div>
            <div class="course-table-wrap talent-empty-table-wrap">
              <table class="course-table">
                <thead><tr><th>□</th><th>课程代码</th><th>课程名称</th><th>关联的AI课</th><th>课程团队</th><th>课程学分</th><th>课程类型</th><th>开课学期</th><th>课程目标</th><th>操作</th></tr></thead>
                <tbody><tr><td colspan="10" class="talent-empty-table-cell">暂无数据</td></tr></tbody>
              </table>
            </div>
            <div class="talent-empty-pagination"><button type="button" disabled>‹</button><button type="button" class="active">1</button><button type="button" disabled>›</button><span>◎　跳至</span><input value="1" readonly><span>页</span></div>
          </section>

          <div
            v-else-if="activeTalentSectionMode === 'courses-data'"
            class="tpl-host tpl-host-fill"
            @click="handleTalentLevelHostClick"
            v-html="talentLevels.courseHtml()"
          ></div>

          <section
            v-else-if="activeTalentSectionMode === 'matrix-goal-empty' || activeTalentSectionMode === 'matrix-goal-data' || activeTalentSectionMode === 'matrix-course-empty' || activeTalentSectionMode === 'matrix-course-data'"
            class="talent-empty-matrix-page"
          >
            <div
              v-if="activeTalentMatrixTab === 'courseRequirement' && activeTalentSectionMode === 'matrix-course-data'"
              ref="courseMatrixHost"
              class="csm-host"
            ></div>
            <template v-else>
            <header class="csm-header talent-matrix-empty-header">
              <ul class="csm-tabs" role="tablist" aria-label="支撑矩阵类型">
                <li><button type="button" role="tab" :aria-selected="activeTalentMatrixTab === 'goalRequirement'" class="csm-tab" :class="{ active: activeTalentMatrixTab === 'goalRequirement' }" @click="activeTalentMatrixTab = 'goalRequirement'">培养目标与毕业要求支撑矩阵</button></li>
                <li><button type="button" role="tab" :aria-selected="activeTalentMatrixTab === 'courseRequirement'" class="csm-tab" :class="{ active: activeTalentMatrixTab === 'courseRequirement' }" @click="activeTalentMatrixTab = 'courseRequirement'">课程与毕业要求支撑矩阵</button></li>
              </ul>
              <div class="csm-actions">
                <button type="button" class="csm-btn csm-btn--ai" @click="openTalentImportDialog"><svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M8 1.2l1.4 4.1L13.5 6.8l-4.1 1.4L8 12.3l-1.4-4.1L2.5 6.8l4.1-1.5L8 1.2zM12.5 10.6l.6 1.7 1.7.6-1.7.6-.6 1.7-.6-1.7-1.7-.6 1.7-.6.6-1.7z"/></svg><span class="csm-ai-text">智能导入</span></button>
              </div>
            </header>
            <div v-if="activeTalentSectionMode === 'matrix-goal-empty'" class="csm-empty-wrap">
              <div class="empty-state talent-matrix-empty-state" style="position:static;transform:none;min-height:0;">
                <div class="empty-illustration">
                  <div class="hill"></div>
                  <div class="box">
                    <span class="box-face front"></span>
                    <span class="box-face side"></span>
                    <span class="box-face top"></span>
                  </div>
                  <div class="plane"></div>
                  <span class="tree tree-left"></span>
                  <span class="tree tree-mid"></span>
                  <span class="tree tree-right"></span>
                </div>
                <p>请添加培养目标和毕业要求<br>然后设置支撑体系</p>
              </div>
            </div>
            <div v-else-if="activeTalentSectionMode === 'matrix-course-empty'" class="csm-empty-wrap">
              <div class="empty-state talent-matrix-empty-state" style="position:static;transform:none;min-height:0;">
                <div class="empty-illustration">
                  <div class="hill"></div>
                  <div class="box">
                    <span class="box-face front"></span>
                    <span class="box-face side"></span>
                    <span class="box-face top"></span>
                  </div>
                  <div class="plane"></div>
                  <span class="tree tree-left"></span>
                  <span class="tree tree-mid"></span>
                  <span class="tree tree-right"></span>
                </div>
                <p>请添加课程和毕业要求<br>然后设置支撑体系</p>
              </div>
            </div>
            <div v-else class="csm-goal-scroll">
              <div v-if="syncedTalentContent" class="talent-sync-banner" role="status">
                <span>✓ 已由「人培智能修制定」同步更新 · {{ syncedTalentContent.versionName }} › {{ syncedTalentContent.levelName }}</span>
              </div>
              <div class="matrix-title"><strong>培养目标与毕业要求支撑矩阵</strong><span>勾选表示该毕业要求对培养目标形成直接或重要支撑</span></div>
              <table class="talent-table talent-matrix-table">
                <thead><tr><th>毕业要求 \ 培养目标</th><th v-for="goal in displayMatrixGoals" :key="goal">目标{{ goal }}</th></tr></thead>
                <tbody><tr v-for="row in displayMatrixRows" :key="row.code"><th><strong>{{ row.label }}</strong><span>{{ row.title }}</span></th><td v-for="goal in displayMatrixGoals" :key="`${row.code}-${goal}`"><span v-if="row.goals.includes(goal)" class="matrix-check">✓</span></td></tr></tbody>
              </table>
            </div>
            </template>
          </section>

          <section v-else-if="activeTalentSectionMode === 'students-empty'" class="talent-empty-student-page">
            <h2>2026级全部学生(0)</h2>
            <div class="student-search"><label>⌕ <input placeholder="搜索学生姓名/学号"></label><button type="button">搜索</button></div>
            <div class="course-table-wrap talent-empty-table-wrap">
              <table class="course-table">
                <thead><tr><th>学生姓名</th><th>学号</th><th>入学年份</th><th>所属院系</th><th>所修专业</th><th>已修学分/应修学分/总学分</th></tr></thead>
                <tbody><tr><td colspan="6" class="talent-empty-table-cell">暂无数据</td></tr></tbody>
              </table>
            </div>
            <div class="talent-empty-pagination"><button type="button" disabled>‹</button><button type="button" class="active">1</button><button type="button" disabled>›</button><span>◎　跳至</span><input value="1" readonly><span>页</span></div>
            </section>
          </template>

        </section>

        <template v-else-if="currentModule === '专业引擎'">
          <aside class="engine-module-menu" aria-label="专业引擎导航">
            <div class="engine-brand talent-menu-heading">
              <span class="engine-brand-mark" aria-hidden="true">
                <i></i><i></i><i></i>
              </span>
              <strong>专业引擎</strong>
            </div>
            <nav class="engine-side-nav" aria-label="专业引擎菜单">
              <template
                v-for="item in MAJOR_ENGINE_SECTIONS"
                :key="item.key"
              >
                <span v-if="item.dividerBefore" class="engine-nav-divider" aria-hidden="true"></span>
                <button
                  type="button"
                  class="engine-section-button talent-menu-button"
                  :class="{ active: engineActiveSection === item.key, selected: engineActiveSection === item.key }"
                  :aria-current="engineActiveSection === item.key ? 'page' : undefined"
                  @click="setEngineSection(item.key)"
                >
                  {{ item.label }}
                </button>
              </template>
            </nav>
            <div v-if="isEngineGraphMode" class="engine-sidebar-footer">
              <div
                v-if="currentEngineContentMode === 'graph'"
                class="engine-module-data-card"
                role="group"
                aria-label="模块数据状态"
              >
                <div class="engine-module-data-head">模块数据状态</div>
                <button
                  v-for="mod in PANORAMA_MODULE_CONTROLS"
                  :key="mod.key"
                  type="button"
                  role="switch"
                  class="engine-module-toggle"
                  :class="{ 'is-on': panoramaModuleState[mod.key] }"
                  :aria-checked="panoramaModuleState[mod.key]"
                  :data-panorama-module-toggle="mod.key"
                  @click="togglePanoramaModuleData(mod.key)"
                >
                  <span class="engine-module-label">
                    <i class="engine-module-dot" :data-module="mod.key" aria-hidden="true"></i>
                    <span>{{ mod.label }}</span>
                  </span>
                  <span class="engine-module-switch" aria-hidden="true"></span>
                </button>
              </div>
              <div class="engine-graph-state-bar" role="group" aria-label="图谱数据状态切换">
                <button
                  type="button"
                  class="engine-graph-state-btn"
                  :class="{ 'is-active': !engineGraphHasData }"
                  :aria-pressed="!engineGraphHasData"
                  :disabled="!engineGraphHasData"
                  data-engine-graph-action="initialize"
                  @click="handleEngineGraphDataAction('initialize')"
                >
                  初始化
                </button>
                <button
                  type="button"
                  class="engine-graph-state-btn"
                  :class="{ 'is-active': engineGraphHasData }"
                  :aria-pressed="engineGraphHasData"
                  :disabled="engineGraphHasData"
                  data-engine-graph-action="fill"
                  @click="handleEngineGraphDataAction('fill')"
                >
                  数据填充
                </button>
              </div>
            </div>
          </aside>

          <section
            ref="engineBoardRef"
            class="engine-board"
            :class="{
              'is-graph': currentEngineContentMode === 'graph',
              'is-domain': ['domain', 'ability', 'quality', 'problem', 'course-group'].includes(currentEngineContentMode),
              'is-placeholder': currentEngineContentMode === 'placeholder'
            }"
            @engine-graph-state-change="onEngineGraphStateChange"
          >
            <section
              v-if="currentEngineContentMode === 'graph'"
              class="engine-major-graph"
              aria-label="专业全景图谱"
            >
              <major-panorama :context.prop="panoramaContext">
                <div class="opendesign-graph-frame-shell">
                  <iframe
                    class="opendesign-graph-frame"
                    :src="majorEngineGraphFrameSrc"
                    title="产业专业图谱"
                  ></iframe>
                </div>
              </major-panorama>
            </section>

            <knowledge-domain-graph
              v-else-if="currentEngineContentMode === 'domain'"
              :context.prop="domainContext"
            ></knowledge-domain-graph>
            <ability-dimension-graph
              v-else-if="currentEngineContentMode === 'ability'"
              :context.prop="abilityContext"
            ></ability-dimension-graph>
            <quality-goal-graph
              v-else-if="currentEngineContentMode === 'quality'"
              :context.prop="qualityContext"
              :requirements.prop="engineQualityRequirementItems"
            ></quality-goal-graph>
            <professional-problem-graph
              v-else-if="currentEngineContentMode === 'problem'"
              :context.prop="abilityContext"
            ></professional-problem-graph>
            <course-group-graph
              v-else-if="currentEngineContentMode === 'course-group'"
            ></course-group-graph>

            <template v-else-if="currentEngineContentMode === 'knowledge'">
              <section class="engine-knowledge-summary" aria-label="知识库统计">
                <article v-for="stat in MAJOR_ENGINE_KNOWLEDGE_STATS" :key="stat.key">
                  <span class="engine-stat-icon" :class="`icon-${stat.icon}`" aria-hidden="true"></span>
                  <div>
                    <span>{{ stat.label }}</span>
                    <strong>{{ stat.value }}</strong>
                    <em>{{ stat.unit }}</em>
                    <small v-if="stat.detail">（{{ stat.detail }}）</small>
                  </div>
                </article>
              </section>

              <section class="engine-knowledge-table-card">
                <div class="engine-table-scroll">
                  <table class="engine-knowledge-table">
                    <thead>
                      <tr>
                        <th>来源</th>
                        <th>知识库</th>
                        <th>处理成功/上传资源数量</th>
                        <th>更新时间</th>
                        <th><span class="sr-only">操作</span></th>
                      </tr>
                    </thead>
                    <tbody>
                      <template v-if="currentEngineResourceDisplayMode === 'rows'">
                        <tr v-for="(row, index) in MAJOR_ENGINE_KNOWLEDGE_ROWS" :key="row.key">
                          <td v-if="index === 0" :rowspan="MAJOR_ENGINE_KNOWLEDGE_ROWS.length" class="engine-source-cell">
                            上传
                          </td>
                          <td>
                            <div class="engine-resource-name">
                              <span
                                class="engine-folder-icon"
                                :class="[`tone-${row.tone}`, `icon-${row.icon}`]"
                                aria-hidden="true"
                              ></span>
                              <strong>{{ row.name }}</strong>
                            </div>
                          </td>
                          <td>
                            <strong class="engine-processed-count">{{ row.processed }}</strong>
                            <span class="engine-uploaded-count">/{{ row.uploaded }}</span>
                          </td>
                          <td class="engine-updated-cell">--</td>
                          <td
                            v-if="index === 0"
                            :rowspan="MAJOR_ENGINE_KNOWLEDGE_ROWS.length"
                            class="engine-upload-cell"
                          >
                            <button class="engine-upload-button" type="button">
                              <span aria-hidden="true">↥</span>
                              上传文件
                              <i aria-hidden="true">⌄</i>
                            </button>
                          </td>
                        </tr>
                      </template>
                      <tr v-else>
                        <td colspan="5" class="engine-empty-cell">暂无知识资源</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </section>
            </template>

            <div v-else class="engine-placeholder">
              <div class="engine-lock-scene" aria-hidden="true">
                <span class="engine-lock-shadow"></span>
                <span class="engine-lock">
                  <i class="engine-lock-shackle"></i>
                  <i class="engine-lock-body"></i>
                  <i class="engine-lock-keyhole"></i>
                </span>
                <i class="engine-lock-tree tree-left"></i>
                <i class="engine-lock-tree tree-right"></i>
              </div>
              <p>功能准备中，敬请期待~</p>
            </div>

          </section>
        </template>

        <template v-else-if="currentModule === '岗位中心'">
          <aside class="job-module-menu job-figma-menu">
            <template v-for="item in jobSideItems" :key="item">
              <div
                v-if="item === '产业调研'"
                class="job-menu-group"
              >
                <button
                  class="job-research-heading"
                  type="button"
                  :class="{ selected: currentJobSection === '产业调研' }"
                  :aria-expanded="isJobMenuExpanded('产业调研')"
                  @click="selectJobSection(item)"
                >
                  <span class="job-research-icon" aria-hidden="true"></span>
                  <strong>产业调研</strong>
                </button>
                <div class="job-sub-menu job-research-menu-card open" aria-hidden="false">
                  <div v-if="!isJobNameResearch" class="job-sub-title">· 产业布局 ·</div>
                  <button
                    v-for="tab in industryLayoutTabs"
                    :key="tab.key"
                    class="job-sub-button"
                    :class="{ selected: currentJobSection === '产业调研' && currentJobResearchMode === 'industry' && currentJobIndustryTab === tab.key }"
                    @click.stop="selectJobIndustryTab(tab.key)"
                  >
                    {{ tab.label }}
                  </button>
                  <div class="job-sub-title job-sub-title-spaced">· 专业分析 ·</div>
                  <button
                    v-for="tab in PROFESSIONAL_ANALYSIS_TABS"
                    :key="tab.key"
                    class="job-sub-button"
                    :class="{ selected: currentJobSection === '产业调研' && currentJobResearchMode === 'industry' && currentJobIndustryTab === 'major' && currentProfessionalAnalysisTab === tab.key }"
                    @click.stop="selectProfessionalAnalysisTab(tab.key)"
                  >
                    {{ tab.label }}
                  </button>
                  <div class="job-sub-title job-sub-title-spaced">· 岗位分析 ·</div>
                  <button
                    v-for="tab in JOB_RESEARCH_TABS"
                    :key="tab.key"
                    class="job-sub-button"
                    :class="{ selected: currentJobSection === '产业调研' && currentJobResearchMode === 'job' && currentJobResearchTab === tab.key }"
                    @click.stop="selectJobResearchTab(tab.key)"
                  >
                    {{ tab.label }}
                  </button>
                </div>
              </div>
              <div v-else-if="item === '毕业分析' && graduateAnalysisEnabled" class="job-menu-group">
                <button class="job-research-heading job-graduate-heading" type="button" :class="{ selected: isGraduateAnalysis }" @click="openGraduateOverview">
                  <span class="job-research-icon job-employment-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="m3 9 9-5 9 5-9 5-9-5Zm4 3v5c3 3 7 3 10 0v-5m4-3v7"/></svg></span>
                  <strong>毕业分析</strong>
                </button>
                <div class="job-sub-menu job-research-menu-card job-graduate-overview-menu open">
                  <button v-for="page in graduatePages" :key="page.key" class="job-sub-button job-graduate-overview" type="button" :class="{ selected: isGraduateAnalysis && currentGraduatePage === page.key }" :aria-current="isGraduateAnalysis && currentGraduatePage === page.key ? 'page' : undefined" :data-graduate-page="page.key" @click.stop="selectGraduatePage(page.key)">{{ page.label }}</button>
                </div>
              </div>
              <div
                v-else-if="item === '报告生成'"
                class="job-menu-group"
              >
                <button
                  class="job-research-heading job-report-heading"
                  type="button"
                  :class="{ selected: currentJobSection === '报告生成' }"
                  @click="openReportLibrary"
                >
                  <span class="job-research-icon job-report-icon" aria-hidden="true"></span>
                  <strong>报告生成</strong>
                </button>
                <div class="job-sub-menu job-research-menu-card open" aria-hidden="false">
                  <button
                    class="job-sub-button"
                    :class="{ selected: currentJobSection === '报告生成' }"
                    @click.stop="openReportLibrary"
                  >
                    产教调研报告
                  </button>
                </div>
              </div>
            </template>
          </aside>

          <section
            class="canvas-card job-center-card"
            :class="{ 'graduate-canvas': isGraduateAnalysis, 'job-research-flat-canvas': currentJobSection === '产业调研' && currentJobResearchMode === 'industry' && (currentJobIndustryTab === 'company' || currentJobIndustryTab === 'policy'), 'industry-region-canvas': currentJobSection === '产业调研' && currentJobResearchMode === 'industry' && currentJobIndustryTab === 'region' }"
          >
            <div v-if="currentJobSection === '产业调研'" class="job-research-page">
              <header v-if="showIndustryResearchChrome" class="research-title-row">
                <div>
                  <h2>{{ activeIndustryResearchTitle }}</h2>
                </div>
                <div
                  v-if="!isJobNameResearch && currentJobResearchTab !== 'analysis'"
                  class="research-chain-tabs-wrap"
                  aria-label="当前产业链"
                >
                  <span class="research-chain-select-label">当前产业链：</span>
                  <div class="research-chain-tabs">
                    <button
                      v-for="industry in REPORT_INDUSTRY_OPTIONS"
                      :key="industry"
                      class="research-chain-tab"
                      :class="{ active: selectedIndustryChain === industry }"
                      type="button"
                      :aria-pressed="selectedIndustryChain === industry"
                      @click="selectedIndustryChain = industry"
                    >
                      {{ industry }}
                    </button>
                  </div>
                </div>
              </header>
              <p v-if="showIndustryResearchChrome" class="research-page-purpose">{{ activeJobResearchPurpose }}</p>
              <section v-if="!industryResearchDemoInitialized && currentJobResearchTab !== 'analysis'" class="research-uninitialized-state">
                <div class="research-uninitialized-icon">!</div>
                <div class="research-uninitialized-copy">
                  <span>未初始化</span>
                  <h3>产业调研数据未初始化</h3>
                  <p>请先前往 CMS 进行数据初始化。初始化完成后，这里将展示产业链图谱、区域产业分析、政策库、企业库、专业分析和岗位分析结果。</p>
                </div>
                <button class="research-uninitialized-action" type="button" @click="openIndustryResearchCmsInitialization">
                  前往 CMS 初始化
                </button>
              </section>
              <template v-else>
                <section
                  v-if="currentJobResearchTab !== 'analysis'"
                  class="research-compact-ai research-figma-ai"
                  :data-summary-source="activeResearchSummary.source"
                  aria-live="polite"
                >
                  <div class="research-figma-ai-mark">
                    <img class="research-figma-ai-icon" src="/figma-assets/job-portrait-ai-icon.png?v=figma-export-2085665242" alt="" aria-hidden="true" />
                    <strong>{{ activeResearchSummary.title }}</strong>
                    <small v-if="researchSummaryLoading">AI 正在更新</small>
                  </div>
                  <ul>
                    <li v-for="item in activeResearchSummary.items" :key="item">
                      <span>{{ item }}</span>
                    </li>
                  </ul>
                </section>

                <template v-if="currentJobResearchMode === 'industry'">
                <template v-if="currentJobIndustryTab === 'chain'">
                  <template v-if="isAiIndustryChain">
                    <section v-if="aiIndustryChainLoading" class="research-card ai-chain-state" role="status">
                      <strong>正在加载人工智能产业链完整数据</strong>
                      <span>正在整理 109 个细分节点和完整企业关系，请稍候。</span>
                    </section>
                    <section v-else-if="aiIndustryChainError" class="research-card ai-chain-state is-error" role="alert">
                      <strong>{{ aiIndustryChainError }}</strong>
                      <span>请检查共享数据文件后重试。</span>
                      <button type="button" @click="ensureAiIndustryChainData(true)">重新加载</button>
                    </section>
                    <section v-else-if="!aiIndustryChainData" class="research-card ai-chain-state">
                      <strong>人工智能产业链数据尚未加载</strong>
                      <button type="button" @click="ensureAiIndustryChainData()">加载完整数据</button>
                    </section>
                    <template v-else>
                      <section class="research-card industry-layout-card ai-chain-layout industry-research-figma-board industry-chain-figma-board">
                        <div class="research-card-head industry-chain-head">
                          <div>
                            <h3>人工智能产业链结构图谱</h3>
                            <span>{{ industryChainViewMode === 'treemap' ? '以矩形树图展示全部阶段与细分节点' : '按真实企业跨阶段节点关系展示产业价值流' }}</span>
                          </div>
                          <div class="industry-chain-view-switch" aria-label="人工智能产业链图谱视图切换">
                            <button type="button" :class="{ active: industryChainViewMode === 'treemap' }" @click="industryChainViewMode = 'treemap'">矩形树图</button>
                            <button type="button" :class="{ active: industryChainViewMode === 'sankey' }" @click="industryChainViewMode = 'sankey'">桑基图</button>
                          </div>
                        </div>
                        <div class="ai-chain-kpis industry-national-kpis">
                          <button
                            type="button"
                            class="industry-figma-kpi-card ai-company-metric-trigger"
                            aria-label="查看去重企业详情"
                            @click="openAiCompanyMetricDialog($event)"
                          >
                            <span>去重企业</span>
                            <strong>{{ formatAiIndustryCount(aiIndustryChainData.meta.companyCount) }}</strong>
                            <em>完整企业库</em>
                          </button>
                          <article class="industry-figma-kpi-card"><span>细分节点</span><strong>{{ aiIndustryChainData.meta.nodeCount }}</strong><em>全部可查询</em></article>
                          <article class="industry-figma-kpi-card"><span>标准阶段</span><strong>{{ aiIndustryChainData.meta.stageCount }}</strong><em>上游 / 中游 / 下游</em></article>
                          <article class="industry-figma-kpi-card"><span>数据来源</span><strong>{{ aiIndustryChainData.meta.sourceCount }}</strong><em>人工智能 / 视觉 / 语音</em></article>
                        </div>
                        <div v-if="industryChainViewMode === 'treemap'" class="ai-chain-tree-toolbar">
                          <label>
                            <span>节点搜索</span>
                            <input v-model="aiIndustryNodeSearchText" data-ai-node-search type="search" placeholder="搜索节点、来源或阶段" />
                          </label>
                          <span>当前显示 {{ filteredAiIndustryNodes.length }} / {{ aiIndustryChainData.meta.nodeCount }} 个节点</span>
                        </div>
                        <div v-if="industryChainViewMode === 'treemap'" class="industry-treemap-board ai-chain-shared-treemap">
                          <section v-for="stage in aiIndustryChainData.stages" :key="stage.id" class="industry-treemap-stage" :class="`stage-${stage.key}`">
                            <header>
                              <div class="industry-treemap-stage-copy">
                                <h4>{{ stage.label }}</h4>
                                <span>{{ stage.name }}</span>
                              </div>
                              <strong class="industry-treemap-stage-stat">{{ formatAiIndustryCount(stage.companyCount) }} 家企业<br />{{ stage.nodeCount }} 个节点</strong>
                            </header>
                            <div class="industry-treemap-grid">
                              <button
                                v-for="node in visibleAiIndustryNodesForStage(stage.key)"
                                :key="node.id"
                                type="button"
                                class="industry-treemap-node"
                                :style="aiIndustryTreemapNodeStyle(node)"
                                @click="openAiIndustryNodeCompanies(node)"
                              >
                                <strong>{{ node.name }}</strong>
                                <span>代表企业 {{ formatAiIndustryCount(node.companyCount) }}家</span>
                                <div><em>{{ node.source }}</em></div>
                              </button>
                            </div>
                            <button
                              v-if="!aiIndustryNodeSearchText.trim() && stage.nodeCount > 8"
                              type="button"
                              class="ai-chain-stage-expand"
                              data-ai-node-expand
                              @click="toggleAiIndustryStage(stage.key)"
                            >
                              {{ aiIndustryStageExpanded(stage.key) ? '收起节点' : `查看全部 ${stage.nodeCount} 个节点` }}
                            </button>
                          </section>
                        </div>
                        <div v-if="industryChainViewMode === 'sankey'" class="industry-sankey-board ai-chain-shared-sankey" aria-label="人工智能产业链真实节点关系桑基图">
                          <div class="industry-sankey-summary">
                            <div class="industry-sankey-legend">
                              <span v-for="stage in aiIndustryChainData.stages" :key="stage.id" :class="stage.key === 'upstream' ? 'up' : stage.key === 'midstream' ? 'mid' : 'down'">{{ stage.label }}：{{ stage.name }}</span>
                            </div>
                            <div class="industry-sankey-kpis">
                              <article v-for="stage in aiIndustryChainData.stages" :key="`${stage.id}-sankey`" :class="`tone-${stage.key}`">
                                <span>{{ stage.label }}产业</span>
                                <strong>{{ formatAiIndustryCount(stage.companyCount) }} 家企业 · {{ stage.nodeCount }} 个节点</strong>
                              </article>
                            </div>
                          </div>
                          <svg class="industry-sankey-svg" :viewBox="`0 0 ${aiIndustrySankeyLayout.width} ${aiIndustrySankeyLayout.height}`" preserveAspectRatio="xMidYMid meet" role="img" aria-label="人工智能产业链节点关联流向">
                            <defs>
                              <linearGradient v-for="path in aiIndustrySankeyPaths" :id="path.gradientId" :key="path.gradientId" gradientUnits="userSpaceOnUse" x1="0" x2="1">
                                <stop offset="0%" stop-color="#5b7cfa" stop-opacity="0.5" />
                                <stop offset="100%" stop-color="#22c7bd" stop-opacity="0.28" />
                              </linearGradient>
                            </defs>
                            <text v-for="stage in aiIndustryChainData.stages" :key="`${stage.id}-label`" class="industry-sankey-stage-title" :x="aiIndustrySankeyLayout.columnX[stage.key] + aiIndustrySankeyLayout.cardWidth / 2" y="28" text-anchor="middle">{{ stage.label }}</text>
                            <path v-for="path in aiIndustrySankeyPaths" :key="`${path.source}-${path.target}`" class="industry-sankey-link active" :d="path.d" :stroke="`url(#${path.gradientId})`" :stroke-width="path.width" />
                            <g
                              v-for="node in aiIndustryChainData.sankey.nodes"
                              :key="node.id"
                              class="industry-sankey-node active"
                              :class="`stage-${node.stage}`"
                              :transform="`translate(${aiIndustrySankeyNodePositions.get(node.id)?.x ?? 0}, ${aiIndustrySankeyNodePositions.get(node.id)?.y ?? 0})`"
                            >
                              <rect class="industry-sankey-node-card" :width="aiIndustrySankeyLayout.cardWidth" :height="aiIndustrySankeyLayout.cardHeight" rx="10" />
                              <rect class="industry-sankey-node-accent" width="5" :height="aiIndustrySankeyLayout.cardHeight - 16" x="10" y="8" rx="3" />
                              <text class="industry-sankey-node-title" :x="aiIndustrySankeyLayout.cardWidth / 2" y="22" text-anchor="middle">{{ aiIndustrySankeyNodeLabel(node.name) }}</text>
                              <text class="industry-sankey-node-count" :x="aiIndustrySankeyLayout.cardWidth / 2" y="41" text-anchor="middle">覆盖企业 {{ formatAiIndustryCount(node.value) }}家</text>
                            </g>
                          </svg>
                        </div>
                        <div class="ai-chain-provenance">
                          <strong>来源口径</strong>
                          <span>来源标称样本量 {{ formatAiIndustryCount(aiIndustryChainData.meta.sourceReportedCount) }}</span>
                          <span>可解析来源关系 {{ formatAiIndustryCount(aiIndustryChainData.meta.sourceMembershipCount) }}</span>
                          <span>跨来源去重企业 {{ formatAiIndustryCount(aiIndustryChainData.meta.companyCount) }}</span>
                          <p>同一企业可能同时属于多类来源和多个节点，因此来源样本量不能直接作为企业总数。</p>
                        </div>
                      </section>
                    </template>
                  </template>
                  <template v-else>
                  <section class="research-card industry-layout-card industry-research-figma-board industry-chain-figma-board">
                    <div class="research-card-head industry-chain-head">
                      <div>
                        <h3>产业链结构图谱</h3>
                        <span>
                          {{ industryChainViewMode === 'treemap'
                            ? '以矩形树图紧凑呈现上中下游、产业环节和具体产品/技术/服务节点'
                            : '按产业环节与权重关系梳理上游、中游、下游价值流，并标注具体产品/技术/服务节点' }}
                        </span>
                      </div>
                      <div class="industry-chain-view-switch" aria-label="产业链图谱视图切换">
                        <button
                          type="button"
                          :class="{ active: industryChainViewMode === 'treemap' }"
                          @click="industryChainViewMode = 'treemap'"
                        >
                          矩形树图
                        </button>
                        <button
                          type="button"
                          :class="{ active: industryChainViewMode === 'sankey' }"
                          @click="industryChainViewMode = 'sankey'"
                        >
                          桑基图
                        </button>
                      </div>
                    </div>
                    <div class="industry-national-kpis">
                      <button
                        v-for="metric in NATIONAL_INDUSTRY_CHAIN_METRICS.summaryMetrics"
                        :key="metric.label"
                        type="button"
                        class="industry-national-kpi-card industry-figma-kpi-card"
                        :aria-label="`查看${metric.label}详情`"
                        @click="openNationalIndustryMetricDialog(metric.label, $event)"
                      >
                        <span>{{ metric.label }}</span>
                        <strong>{{ metric.value }}</strong>
                        <em>{{ metric.note }}</em>
                        <i>查看详情</i>
                      </button>
                    </div>
                    <div
                      v-if="industryChainViewMode === 'treemap'"
                      class="industry-treemap-board"
                    >
                      <section
                        v-for="stage in industryTreemapStagesForView"
                        :key="stage.key"
                        class="industry-treemap-stage"
                        :class="`stage-${stage.key}`"
                      >
                        <header>
                          <div class="industry-treemap-stage-copy">
                            <h4>{{ stage.label }}</h4>
                            <span>{{ stage.summary }}</span>
                          </div>
                          <strong class="industry-treemap-stage-stat">{{ stage.stats }}</strong>
                        </header>
                        <div class="industry-treemap-grid">
                          <article
                            v-for="node in stage.nodes"
                            :key="node.id"
                            class="industry-treemap-node"
                            role="button"
                            tabindex="0"
                            :aria-label="`查看${node.name}详情`"
                            @click="openIndustryNodeDetail(node)"
                            @keydown.enter.prevent="openIndustryNodeDetail(node)"
                            @keydown.space.prevent="openIndustryNodeDetail(node)"
                            :style="industryTreemapNodeStyle(node)"
                          >
                            <strong>{{ node.name }}</strong>
                            <span>代表企业 {{ node.enterpriseCount }}家</span>
                            <div>
                              <em v-for="field in node.techFields" :key="field">{{ field }}</em>
                            </div>
                            <span class="ib-node-link">查看环节详情 ↗</span>
                          </article>
                        </div>
                      </section>
                    </div>
                    <div v-if="industryChainViewMode === 'sankey'" class="industry-sankey-board">
                      <div class="industry-sankey-summary">
                        <div class="industry-sankey-legend">
                          <span
                            v-for="stage in industrySankeyStages"
                            :key="stage.key"
                            :class="stage.key === 'upstream' ? 'up' : stage.key === 'midstream' ? 'mid' : 'down'"
                          >
                            {{ stage.label }}：{{ stage.summary }}
                          </span>
                        </div>
                        <div class="industry-sankey-kpis">
                          <article v-for="stage in industrySankeyStages" :key="`${stage.key}-metric`" :class="`tone-${stage.key}`">
                            <span>{{ stage.label }}</span>
                            <strong>{{ stage.stats }}</strong>
                          </article>
                        </div>
                      </div>
                      <div v-if="industrySankeyHoverDetail" class="industry-sankey-hover-card">
                        <span>{{ industrySankeyHoverDetail.label }}</span>
                        <strong>{{ industrySankeyHoverDetail.title }}</strong>
                        <p>{{ industrySankeyHoverDetail.metric }}</p>
                        <em>{{ industrySankeyHoverDetail.desc }}</em>
                      </div>
                      <svg
                        class="industry-sankey-svg"
                        :class="{ 'is-hovering': industrySankeyHoverId }"
                        :viewBox="`0 0 ${industrySankeyNodeLayout.width} ${industrySankeyNodeLayout.height}`"
                        preserveAspectRatio="xMidYMid meet"
                        aria-label="产业链环节关系图"
                        @mouseleave="industrySankeyHoverId = ''"
                      >
                        <defs>
                          <linearGradient
                            v-for="path in industrySankeyPathsForView"
                            :id="path.gradientId"
                            :key="path.gradientId"
                            gradientUnits="userSpaceOnUse"
                            :x1="industrySankeyNodePositionsForView.get(path.source)?.x"
                            :y1="industrySankeyNodePositionsForView.get(path.source)?.y"
                            :x2="industrySankeyNodePositionsForView.get(path.target)?.x"
                            :y2="industrySankeyNodePositionsForView.get(path.target)?.y"
                          >
                            <stop offset="0%" :stop-color="path.fromColor" stop-opacity="0.42" />
                            <stop offset="100%" :stop-color="path.toColor" stop-opacity="0.22" />
                          </linearGradient>
                        </defs>
                        <g v-for="column in industrySankeyColumnsForView" :key="`${column.key}-stage`" class="industry-sankey-stage-label">
                          <text
                            :x="industrySankeyNodeLayout.columnX[column.key] + industrySankeyNodeLayout.cardWidth / 2"
                            y="26"
                            text-anchor="middle"
                            class="industry-sankey-stage-title"
                          >
                            {{ column.label }}
                          </text>
                          <text
                            :x="industrySankeyNodeLayout.columnX[column.key] + industrySankeyNodeLayout.cardWidth / 2"
                            y="46"
                            text-anchor="middle"
                            class="industry-sankey-stage-summary"
                          >
                            {{ column.summary }}
                          </text>
                        </g>
                        <path
                          v-for="path in industrySankeyPathsForView"
                          :key="path.key"
                          class="industry-sankey-link"
                          :class="{ active: isIndustrySankeyLinkActive(path), dimmed: isIndustrySankeyLinkDimmed(path) }"
                          :d="path.d"
                          :stroke="`url(#${path.gradientId})`"
                          :stroke-width="path.strokeWidth"
                          @mouseenter="industrySankeyHoverId = path.key"
                        />
                        <g
                          v-for="node in industrySankeyNodesForView"
                          :key="node.id"
                          class="industry-sankey-node"
                          role="button"
                          tabindex="0"
                          :aria-label="`查看${node.name}详情`"
                          @click="openIndustryNodeDetail(node)"
                          @keydown.enter.prevent="openIndustryNodeDetail(node)"
                          @keydown.space.prevent="openIndustryNodeDetail(node)"
                          :class="[`stage-${node.stage}`, { active: isIndustrySankeyNodeActive(node.id), dimmed: isIndustrySankeyNodeDimmed(node.id) }]"
                          :transform="`translate(${industrySankeyNodePositionsForView.get(node.id)?.x}, ${industrySankeyNodePositionsForView.get(node.id)?.y})`"
                          @mouseenter="industrySankeyHoverId = node.id"
                        >
                          <rect class="industry-sankey-node-card" :width="industrySankeyNodeLayout.cardWidth" :height="industrySankeyNodeLayout.cardHeight" rx="10" ry="10" />
                          <rect class="industry-sankey-node-accent" width="5" :height="industrySankeyNodeLayout.cardHeight - 18" x="10" y="9" rx="3" ry="3" />
                          <text class="industry-sankey-node-title" :x="industrySankeyNodeLayout.cardWidth / 2" y="22" text-anchor="middle">
                            {{ node.name }}
                          </text>
                          <text class="industry-sankey-node-count" :x="industrySankeyNodeLayout.cardWidth / 2" y="40" text-anchor="middle">
                            {{ formatIndustrySankeyNodeMeta(node).count }}
                          </text>
                          <text class="industry-sankey-node-meta" :x="industrySankeyNodeLayout.cardWidth / 2" y="56" text-anchor="middle">
                            {{ formatIndustrySankeyNodeMeta(node).fields }}
                          </text>
                        </g>
                      </svg>
                    </div>
                    <div class="industry-chain-info-grid">
                      <article v-for="item in industryChainInsights" :key="item.label">
                        <h4>{{ item.label }}</h4>
                        <p>{{ item.text }}</p>
                      </article>
                    </div>
                  </section>

                  <div class="industry-list-grid">
                    <section class="research-card">
                      <div class="research-card-head">
                        <h3>代表企业</h3>
                        <span>按产业链环节归类</span>
                      </div>
                      <div class="industry-list-block">
                        <h4>上游企业</h4>
                        <ul>
                          <li>广联达：BIM标准、工程数据与造价数字化平台</li>
                          <li>南方测绘：智能测绘、三维激光与空间数据采集</li>
                          <li>海康威视：智慧工地视频物联与现场感知终端</li>
                        </ul>
                        <h4>中游企业</h4>
                        <ul>
                          <li>中国建筑：智能建造工程实施与项目总承包</li>
                          <li>中建科技：装配式建筑、构件生产与绿色建造</li>
                          <li>品茗科技：智慧工地、安全管理与施工数字化平台</li>
                        </ul>
                        <h4>下游企业</h4>
                        <ul>
                          <li>沈阳远大智能工业：建筑工业化与智能装备应用</li>
                          <li>盈建科/构力科技：结构设计软件与BIM协同工具</li>
                          <li>中建八局东北公司：智慧工地与城市更新项目场景</li>
                        </ul>
                      </div>
                    </section>

                    <section class="research-card">
                      <div class="research-card-head">
                        <h3>核心岗位</h3>
                        <span>按上中下游能力需求拆分</span>
                      </div>
                      <div class="industry-list-block">
                        <h4>上游岗位</h4>
                        <ul>
                          <li>智能测量工程师</li>
                          <li>三维激光扫描建模师</li>
                          <li>建筑物联网集成工程师</li>
                        </ul>
                        <h4>中游岗位</h4>
                        <ul>
                          <li>BIM深化设计工程师</li>
                          <li>智慧建造平台实施顾问</li>
                          <li>装配式建筑深化设计师</li>
                        </ul>
                        <h4>下游岗位</h4>
                        <ul>
                          <li>智能建造施工技术员</li>
                          <li>结构健康监测工程师</li>
                          <li>建筑智能运维工程师</li>
                        </ul>
                      </div>
                    </section>
                  </div>

                  <section class="research-card">
                    <div class="research-card-head">
                      <h3>产业链建设建议</h3>
                      <span>服务岗位画像与实训项目设计</span>
                    </div>
                    <div class="industry-suggestion-row">
                      <article v-for="item in industryChainSuggestions" :key="item.index">
                        <strong>{{ item.index }}</strong>
                        <span>{{ item.title }}</span>
                        <p>{{ item.desc }}</p>
                      </article>
                    </div>
                  </section>
                  </template>
                  <IndustryBusinessPanel :context="{ jobGroupsEnabled, kind: 'trends', chain: selectedIndustryChain }" @action="handleIndustryBusinessAction" />
                </template>

                <template v-else-if="currentJobIndustryTab === 'region'">
                  <section v-if="isAiIndustryChain && aiIndustryChainLoading" class="research-card ai-chain-state" role="status">
                    <strong>正在加载人工智能产业链完整数据</strong>
                  </section>
                  <section v-else-if="isAiIndustryChain && aiIndustryChainError" class="research-card ai-chain-state is-error" role="alert">
                    <strong>{{ aiIndustryChainError }}</strong>
                    <button type="button" @click="ensureAiIndustryChainData(true)">重新加载</button>
                  </section>
                  <template v-else>
                  <section class="demand-kpi-grid industry-kpi-grid industry-region-kpi-grid industry-research-figma-board">
                    <article class="industry-figma-kpi-card"><span>覆盖省份</span><strong>{{ isAiIndustryChain ? aiIndustryChainData?.provinces.length ?? 0 : 31 }}</strong></article>
                    <article class="industry-figma-kpi-card"><span>覆盖城市</span><strong>{{ isAiIndustryChain ? aiIndustryKeyCityCount : 22 }}</strong></article>
                    <article class="industry-figma-kpi-card"><span>企业样本</span><strong>{{ isAiIndustryChain ? formatAiIndustryCount(aiIndustryChainData?.meta.companyCount ?? 0) : '12,680' }}</strong></article>
                  </section>
                  <div class="professional-map-dashboard industry-region-map-dashboard industry-region-figma-dashboard">
                    <section class="research-card professional-geo-map-card">
                      <div class="research-card-head">
                        <div>
                          <h3>{{ industryRegionMapTitle }}</h3>
                          <span>{{ industryRegionMapSubtitle }}</span>
                        </div>
                        <em>企业样本</em>
                      </div>
                      <nav v-if="selectedIndustryMapProvince" class="industry-map-breadcrumb" aria-label="区域下钻路径">
                        <button type="button" @click="resetIndustryMapDrill('national')">全国</button>
                        <span>›</span>
                        <button type="button" @click="resetIndustryMapDrill('province')">{{ selectedIndustryMapProvince }}</button>
                        <template v-if="isAiIndustryChain && selectedIndustryMapCity">
                          <span>›</span>
                          <button type="button" @click="resetIndustryMapDrill('city')">{{ selectedIndustryMapCity }}</button>
                        </template>
                        <template v-if="selectedIndustryMapDistrict">
                          <span>›</span>
                          <em>{{ selectedIndustryMapDistrict }}</em>
                        </template>
                      </nav>
                      <div v-if="!selectedIndustryMapProvince" class="china-heatmap-wrap professional-geo-map-wrap">
                        <svg class="china-heatmap professional-geo-map" viewBox="0 0 820 590" preserveAspectRatio="xMidYMid meet" role="img" :aria-label="`${isAiIndustryChain ? '人工智能' : '智能建造'}相关企业省域热力地图`">
                          <g
                            v-for="province in activeIndustryRegionProvincePathItems"
                            :key="province.name"
                            class="professional-geo-region"
                            :class="{ muted: !province.count }"
                            :data-map-drill-province="province.name"
                            tabindex="0"
                            role="button"
                            @click="selectIndustryMapProvince(province.name)"
                            @keydown.enter.prevent="selectIndustryMapProvince(province.name)"
                            @keydown.space.prevent="selectIndustryMapProvince(province.name)"
                          >
                            <title>{{ province.name }}：{{ province.count }}家企业</title>
                            <path
                              class="map-province"
                              :class="province.tone"
                              :d="province.path"
                            />
                          </g>
                          <g
                            v-for="point in activeIndustryRegionMapLabelItems"
                            :key="point.province"
                            class="professional-map-label"
                            :transform="`translate(${point.x}, ${point.y})`"
                          >
                            <rect :x="-(point.labelWidth / 2)" y="-12" :width="point.labelWidth" height="24" rx="12" />
                            <text x="0" y="4">{{ point.province }} {{ point.count }}</text>
                          </g>
                          <g class="south-sea-inset">
                            <rect x="705" y="454" width="56" height="76" rx="8" />
                            <path d="M720 472 C733 482 731 493 744 504 M721 513 C733 509 741 517 751 523" />
                            <text x="733" y="548">南海</text>
                          </g>
                        </svg>
                        <div class="map-scale" aria-hidden="true">
                          <span>多</span>
                          <i></i>
                          <span>少</span>
                        </div>
                      </div>
                      <div v-else class="china-heatmap-wrap professional-geo-map-wrap city-drill-wrap">
                        <template v-if="!isAiIndustryChain || !selectedIndustryMapCity">
                          <div v-if="activeIndustryCityGeo" class="industry-city-map-shell">
                            <svg class="industry-city-map-svg" :viewBox="activeIndustryCityGeo.viewBox" preserveAspectRatio="xMidYMid meet" role="img" :aria-label="`${selectedIndustryMapProvince}${directMunicipalities.has(selectedIndustryMapProvince ?? '') ? '区县' : '城市'}企业数量热力图`">
                              <g
                                v-for="region in activeIndustryCityGeoPathItems"
                                :key="region.adcode"
                                class="industry-city-map-region"
                                :class="{ active: !isAiIndustryChain && selectedIndustryMapCity === region.name }"
                                :data-map-drill-city="region.name"
                                tabindex="0"
                                role="button"
                                @click="selectIndustryMapCity(region.name)"
                                @keydown.enter.prevent="selectIndustryMapCity(region.name)"
                                @keydown.space.prevent="selectIndustryMapCity(region.name)"
                              >
                                <title>{{ region.name }}：{{ formatAiIndustryCount(region.count) }}家企业</title>
                                <path class="industry-city-map-area" :class="region.tone" :d="region.d" />
                                <text :x="region.x" :y="region.y">{{ region.name }}</text>
                              </g>
                            </svg>
                          </div>
                          <div v-else class="industry-region-choice-grid municipality-city-grid">
                            <button
                              v-for="item in activeIndustryCityMetrics"
                              :key="item.name"
                              type="button"
                              :class="adaptiveHeatTone(item.count, activeIndustryCityMetrics.map((metric) => metric.count))"
                              :data-map-drill-city="item.name"
                              @click="selectIndustryMapCity(item.name)"
                            >
                              <strong>{{ item.name }}市</strong>
                              <span>{{ formatAiIndustryCount(item.count) }} 家企业</span>
                              <em>点击查看区县分布</em>
                            </button>
                            <p v-if="activeIndustryCityMetrics.length === 0" class="industry-map-empty-copy">暂无可识别城市数据</p>
                          </div>
                        </template>
                        <template v-else>
                          <div v-if="aiIndustryDistrictGeo" class="industry-city-map-shell">
                            <svg class="industry-city-map-svg" :viewBox="aiIndustryDistrictGeo.viewBox" preserveAspectRatio="xMidYMid meet" role="img" :aria-label="`${selectedIndustryMapCity}区县企业数量热力图`">
                              <g
                                v-for="region in aiIndustryDistrictGeoPathItems"
                                :key="region.adcode"
                                class="industry-city-map-region"
                                :class="{ active: selectedIndustryMapDistrict === region.name }"
                                :data-map-drill-district="region.name"
                                tabindex="0"
                                role="button"
                                @click="selectIndustryMapDistrict(region.name)"
                                @keydown.enter.prevent="selectIndustryMapDistrict(region.name)"
                                @keydown.space.prevent="selectIndustryMapDistrict(region.name)"
                              >
                                <title>{{ region.name }}：{{ formatAiIndustryCount(region.count) }}家企业</title>
                                <path class="industry-city-map-area" :class="region.tone" :d="region.d" />
                                <text :x="region.x" :y="region.y">{{ region.name }}</text>
                              </g>
                            </svg>
                          </div>
                          <div v-else class="industry-region-choice-grid district-choice-grid">
                            <button
                              v-for="item in aiIndustryDistrictMetrics"
                              :key="item.name"
                              type="button"
                              :class="[adaptiveHeatTone(item.count, aiIndustryDistrictMetrics.map((metric) => metric.count)), { active: selectedIndustryMapDistrict === item.name }]"
                              :data-map-drill-district="item.name"
                              @click="selectIndustryMapDistrict(item.name)"
                            >
                              <strong>{{ item.name }}</strong>
                              <span>{{ formatAiIndustryCount(item.count) }} 家企业</span>
                              <em>点击突出当前区县</em>
                            </button>
                            <p v-if="aiIndustryDistrictMetrics.length === 0" class="industry-map-empty-copy">企业记录暂未提供可识别区县</p>
                          </div>
                        </template>
                      </div>
                      <div v-if="selectedIndustryMapProvince || isAiIndustryChain" class="industry-map-log-legend" aria-label="企业数量对数自适应色阶">
                        <span>少</span><i></i><span>多</span><em>对数自适应</em>
                      </div>
                    </section>
                    <section class="research-card industry-rank-card">
                      <div class="research-card-head">
                        <h3>{{ activeIndustryRegionDrillRankTitle }}</h3>
                        <span>{{ selectedIndustryMapProvince ? '按企业样本数量排序' : '点击省份查看企业' }}</span>
                      </div>
                      <div class="province-rank-list">
                        <button
                          v-for="item in activeIndustryRegionDrillRankItems"
                          :key="item.name"
                          type="button"
                          :data-region-province-companies="!selectedIndustryMapProvince ? item.name : undefined"
                          :aria-haspopup="!selectedIndustryMapProvince ? 'dialog' : undefined"
                          :class="{ active: item.name === (isAiIndustryChain && selectedIndustryMapCity ? selectedIndustryMapDistrict : selectedIndustryMapCity) }"
                          @click="selectedIndustryMapProvince ? selectIndustryMapRankItem(item.name) : openRegionProvinceCompanies(item.name, $event)"
                        >
                          <span>{{ item.name }}</span>
                          <i aria-hidden="true" :style="{ '--value': item.width }"></i>
                          <em>{{ formatAiIndustryCount(item.count) }}家</em>
                        </button>
                        <p v-if="activeIndustryRegionDrillRankItems.length === 0" class="industry-map-empty-copy">暂无可识别地区数据</p>
                      </div>
                    </section>
                  </div>
                  <section class="industry-region-cooperation">
                    <h3>区域合作方向 <small>（按产业集聚区识别专业建设任务）</small></h3>
                    <div class="industry-region-grid">
                      <article v-for="item in activeIndustryRegionCards" :key="item.name">
                        <h4>{{ item.name }}</h4>
                        <div class="industry-region-tags">
                          <span v-for="tag in item.field.split(/\s*[/、]\s*/).filter(Boolean)" :key="tag">{{ tag }}</span>
                        </div>
                        <p>{{ item.desc }}</p>
                      </article>
                    </div>
                  </section>
                  </template>
                </template>

                <template v-else-if="currentJobIndustryTab === 'major'">
	                  <template v-if="currentProfessionalAnalysisTab === 'map'">
		                    <div class="professional-analysis-map-page">
		                      <div class="professional-map-dashboard">
		                        <section class="research-card professional-geo-map-card">
		                          <div class="research-card-head">
		                            <div>
		                              <h3>全国专业布点热力图</h3>
		                              <span>颜色深浅表示各省开设院校数量，标签标注重点省份</span>
		                            </div>
		                            <em>2025年样本</em>
		                          </div>
		                          <div class="china-heatmap-wrap professional-geo-map-wrap">
		                            <svg class="china-heatmap professional-geo-map" viewBox="0 0 820 590" preserveAspectRatio="xMidYMid meet" role="img" aria-label="全国专业开设院校省域热力地图">
		                              <g
		                                v-for="province in chinaProvincePathItems"
		                                :key="province.name"
		                                class="professional-geo-region"
		                                :class="{ muted: !province.count }"
		                              >
		                                <title>{{ province.name }}：{{ province.count }}所院校</title>
		                                <path
		                                  class="map-province"
		                                  :class="province.tone"
		                                  :d="province.path"
		                                />
		                              </g>
		                              <g
		                                v-for="point in professionalMapLabelItems"
		                                :key="point.province"
		                                class="professional-map-label"
		                                :transform="`translate(${point.x}, ${point.y})`"
		                              >
		                                <rect :x="-(point.labelWidth / 2)" y="-12" :width="point.labelWidth" height="24" rx="12" />
		                                <text x="0" y="4">{{ point.province }} {{ point.count }}</text>
		                              </g>
		                              <g class="south-sea-inset">
		                                <rect x="705" y="454" width="56" height="76" rx="8" />
		                                <path d="M720 472 C733 482 731 493 744 504 M721 513 C733 509 741 517 751 523" />
		                                <text x="733" y="548">南海</text>
		                              </g>
		                            </svg>
		                            <div class="map-scale" aria-hidden="true">
		                              <span>多</span>
		                              <i></i>
		                              <span>少</span>
		                            </div>
		                          </div>
		                        </section>
	                        <section class="research-card industry-rank-card">
	                          <div class="research-card-head">
                            <h3>省份布点排名</h3>
                            <span>按开设院校数排序</span>
                          </div>
                          <div class="province-rank-list">
                            <div v-for="item in professionalProvinceRankItems" :key="item.province">
                              <span>{{ item.province }}</span>
                              <i :style="{ '--value': item.width }"></i>
                              <em>{{ item.count }}所</em>
	                            </div>
	                          </div>
	                        </section>
	                      </div>

	                      <div class="professional-map-dashboard professional-map-dashboard-secondary">
	                        <section class="research-card">
	                          <div class="research-card-head">
	                            <div>
	                              <h3>区域分布矩阵</h3>
	                              <span>按产业占比、专业占比和匹配度对比区域承载</span>
	                            </div>
	                            <em>高匹配优先共建</em>
	                          </div>
	                          <div class="professional-region-matrix">
	                            <article v-for="item in professionalMatchRegions" :key="item.region">
	                              <span>{{ item.region }}</span>
	                              <strong>{{ item.majorShare }}%</strong>
	                              <em>匹配度 {{ item.matchRate }}%</em>
	                              <i><b :style="{ width: `${item.matchRate}%` }"></b></i>
	                            </article>
	                          </div>
	                        </section>
	                        <section class="research-card">
	                          <div class="research-card-head">
	                            <div>
	                              <h3>产教匹配象限</h3>
	                              <span>横轴专业供给，纵轴产业需求</span>
	                            </div>
	                            <em>区域研判</em>
	                          </div>
	                          <div class="professional-quadrant" aria-label="产教匹配象限">
	                            <i class="quadrant-axis quadrant-axis-x"></i>
	                            <i class="quadrant-axis quadrant-axis-y"></i>
	                            <span class="quadrant-label top">产业需求高</span>
	                            <span class="quadrant-label right">专业供给高</span>
	                            <span class="quadrant-label priority">优先深化</span>
	                            <span class="quadrant-label reserve">跨区协同</span>
	                            <button
	                              v-for="item in professionalQuadrantItems"
	                              :key="item.region"
	                              type="button"
	                              class="professional-quadrant-point"
	                              :style="{ left: item.left, bottom: item.bottom }"
	                              :title="`${item.region}：产业${item.industryShare}% / 专业${item.majorShare}% / 匹配${item.matchRate}%`"
	                            >
	                              {{ item.region }}
	                            </button>
	                          </div>
	                        </section>
	                      </div>

	                      <section class="research-card">
	                        <div class="research-card-head">
	                          <h3>产教匹配度分析</h3>
                          <span>产业占比、专业占比与区域匹配度综合判断</span>
                        </div>
                        <div class="professional-match-grid">
                          <article v-for="item in professionalMatchRegions" :key="item.region">
                            <strong>{{ item.region }}</strong>
                            <div><span>产业占比</span><i><em :style="{ width: `${item.industryShare}%` }"></em></i><b>{{ item.industryShare }}%</b></div>
                            <div><span>专业占比</span><i><em :style="{ width: `${item.majorShare}%` }"></em></i><b>{{ item.majorShare }}%</b></div>
                            <p>匹配度 {{ item.matchRate }}%</p>
                          </article>
                        </div>
                      </section>

                      <section class="research-card">
                        <div class="research-card-head">
                          <h3>开设院校列表</h3>
                          <span>样本院校与专业方向定位</span>
                        </div>
                        <div class="industry-company-table-wrap professional-school-table-wrap">
                          <table class="industry-company-table professional-school-table">
                            <thead>
                              <tr>
                                <th>排名</th>
                                <th>院校名称</th>
                                <th>省份</th>
                                <th>层次</th>
                                <th>开设年份</th>
                                <th>专业方向</th>
                                <th>招生规模</th>
                              </tr>
                            </thead>
                            <tbody>
                              <tr v-for="item in professionalSchoolRows" :key="item.name">
                                <td>{{ item.rank }}</td>
                                <td><strong>{{ item.name }}</strong></td>
                                <td>{{ item.province }}</td>
                                <td>{{ item.level }}</td>
                                <td>{{ item.year }}</td>
                                <td><span>{{ item.focus }}</span></td>
                                <td>{{ item.enrollment }}</td>
                              </tr>
                            </tbody>
                          </table>
                        </div>
                      </section>
                    </div>
                  </template>

                  <template v-else>
                    <div class="professional-analysis-trend-page">
                      <section class="demand-kpi-grid industry-kpi-grid professional-trend-kpis">
                        <article v-for="kpi in professionalTrendKpiCards" :key="kpi.label" :class="`trend-tone-${kpi.tone}`">
                          <span>{{ kpi.label }}</span>
                          <strong>{{ kpi.value }}<small>{{ kpi.unit }}</small></strong>
                          <em>{{ kpi.change }}</em>
                        </article>
                      </section>

	                      <section class="research-card">
	                        <div class="research-card-head">
	                          <div>
	                            <h3>开设趋势研判</h3>
	                            <span>2019-2025年全国样本，结合阶段变化识别扩张节奏</span>
	                          </div>
	                          <em>紧凑趋势卡</em>
	                        </div>
	                        <div class="professional-trend-compact">
	                          <div class="professional-trend-sparkline">
	                            <svg viewBox="0 0 720 260" preserveAspectRatio="xMidYMid meet" aria-label="专业开设院校趋势">
	                              <line
	                                v-for="line in professionalTrendGridLines"
	                                :key="line.y"
	                                class="professional-spark-grid"
	                                :x1="48"
	                                :x2="692"
	                                :y1="line.y"
	                                :y2="line.y"
	                              />
	                              <polygon class="professional-spark-fill" :points="professionalTrendAreaPoints" />
	                              <polyline class="professional-spark-stroke" :points="professionalTrendPolyline" />
	                              <g v-for="point in professionalTrendLinePoints" :key="point.year">
	                                <circle :cx="point.x" :cy="point.y" r="5" />
	                                <text class="professional-spark-value" :x="point.x" :y="point.y - 14">{{ point.value }}</text>
	                                <text class="professional-spark-year" :x="point.x" y="238">{{ point.year }}</text>
	                              </g>
	                            </svg>
	                          </div>
	                          <div class="professional-trend-summary">
	                            <article v-for="item in professionalTrendSummaryItems" :key="item.label">
	                              <span>{{ item.label }}</span>
	                              <strong>{{ item.value }}</strong>
	                              <em>{{ item.desc }}</em>
	                            </article>
	                          </div>
	                        </div>
	                      </section>

                      <div class="professional-trend-layout">
                        <section class="research-card">
                          <div class="research-card-head">
                            <h3>新增 vs 撤销</h3>
                            <span>专业布点年度调整</span>
                          </div>
                          <div class="professional-delta-chart">
                            <div v-for="row in professionalTrendDeltaRows" :key="row.year">
                              <span>{{ row.year }}</span>
                              <i class="add" :style="{ height: professionalPercent(row.add, professionalDeltaMax) }"><em>{{ row.add }}</em></i>
                              <i class="cancel" :style="{ height: professionalPercent(row.cancel, professionalDeltaMax) }"><em>{{ row.cancel }}</em></i>
                            </div>
                          </div>
                        </section>
                        <section class="research-card">
                          <div class="research-card-head">
                            <h3>招生规模趋势</h3>
                            <span>单位：万人</span>
                          </div>
                          <div class="professional-enrollment-chart">
                            <div v-for="row in professionalEnrollmentRows" :key="row.year">
                              <span>{{ row.year }}</span>
                              <i class="enroll" :style="{ height: professionalPercent(row.enrollment, professionalEnrollmentMax) }"><em>{{ row.enrollment }}</em></i>
                              <i class="graduate" :style="{ height: professionalPercent(row.graduate, professionalEnrollmentMax) }"><em>{{ row.graduate }}</em></i>
                            </div>
                          </div>
                        </section>
                      </div>
                    </div>
                  </template>
                </template>

                <template v-else-if="currentJobIndustryTab === 'policy'">
                  <section
                    id="industry-policy-panel"
                    class="policy-board"
                    role="tabpanel"
                    :aria-label="activeIndustryPolicyChain"
                  >
                    <div class="research-chain-tabs-wrap policy-chain-row" aria-label="当前产业链">
                      <div class="research-chain-tabs policy-segments" role="tablist" aria-label="产业政策库分类">
                        <button
                          v-for="industry in industryPolicyChainOptions"
                          :key="industry"
                          class="research-chain-tab"
                          :class="{ active: activeIndustryPolicyChain === industry }"
                          type="button"
                          role="tab"
                          :aria-selected="activeIndustryPolicyChain === industry"
                          :aria-pressed="activeIndustryPolicyChain === industry"
                          :aria-controls="'industry-policy-panel'"
                          :tabindex="activeIndustryPolicyChain === industry ? 0 : -1"
                          @click="selectIndustryCompanyChain(industry)"
                          @keydown="handleAiIndustryCompanyTabKeydown($event, industry)"
                        >
                          {{ industry }}
                        </button>
                      </div>
                    </div>
                    <div class="policy-layout">
                      <section class="research-card policy-timeline-card policy-list-card">
                        <div class="policy-list-head policy-toolbar">
                          <h3 aria-live="polite">产业政策库（{{ filteredIndustryPolicyItems.length }}）</h3>
                          <label class="policy-search-box">
                            <span class="policy-search-icon" aria-hidden="true"></span>
                            <input
                              v-model="industryPolicySearchText"
                              type="search"
                              aria-label="搜索政策标题或关键词"
                              placeholder="政策标题 / 关键词"
                            />
                          </label>
                          <label class="policy-filter-select">
                            <span>政策级别</span>
                            <select v-model="industryPolicyLevelFilter" aria-label="按政策级别筛选">
                              <option value="all">全部</option>
                              <option v-for="level in industryPolicyLevelOptions" :key="level" :value="level">{{ level }}</option>
                              <option v-if="!industryPolicyLevelOptions.includes('省级')" value="省级">省级</option>
                            </select>
                          </label>
                          <label v-if="industryPolicyLevelFilter === '省级'" class="policy-filter-select policy-province-filter">
                            <span>省份</span>
                            <select v-model="industryPolicyProvinceFilter" aria-label="按省份筛选">
                              <option value="all">全部</option>
                              <option v-for="province in industryPolicyProvinceOptions" :key="province" :value="province">{{ province }}</option>
                            </select>
                          </label>
                        </div>
                      <div class="policy-timeline">
                          <article
                            v-for="item in filteredIndustryPolicyItems"
                            :key="item.title"
                            class="policy-timeline-item"
                          >
                            <button class="policy-item-open" type="button" @click="openPolicyDetail(item, $event)">
                              <time class="policy-date-badge" :datetime="item.publishDate">
                                <span>{{ policyDateParts(item).month }}</span>
                                <strong>{{ policyDateParts(item).day }}</strong>
                              </time>
                              <div class="policy-item-main">
                                <div class="policy-title-row">
                                  <em class="policy-level" :class="item.tag">{{ item.level }}</em>
                                  <strong>
                                    <template v-for="segment in policyTitleSegments(item.title)" :key="`${item.title}-${segment.text}-${segment.hit}`">
                                      <mark v-if="segment.hit">{{ segment.text }}</mark>
                                      <span v-else>{{ segment.text }}</span>
                                    </template>
                                  </strong>
                                </div>
                                <p>{{ item.summary || item.desc }}</p>
                              </div>
                            </button>
                            <div class="policy-timeline-meta">
                              <small>政策来源：{{ item.source }}</small>
                              <a class="policy-original-link" :href="item.url" target="_blank" rel="noopener">原始地址 ↗</a>
                            </div>
                          </article>
                          <div v-if="filteredIndustryPolicyItems.length === 0" class="policy-empty-state" role="status" aria-live="polite">
                            未找到匹配政策
                          </div>
                        </div>
                      </section>
                      <aside class="policy-side">
                        <section class="research-card policy-keyword-card" aria-label="政策关键词热度">
                          <div class="research-card-head">
                            <h3>政策关键词云</h3>
                            <span>高频政策方向</span>
                          </div>
                          <div class="policy-word-cloud policy-chip-cloud" aria-label="政策关键词词云">
                            <div class="word-cloud-stage policy-chip-stage">
                              <span
                                v-for="item in activeIndustryPolicyView.keywords"
                                :key="item.text"
                                class="word-cloud-node"
                                :class="[item.size, item.tone]"
                              >
                                {{ item.text }}
                              </span>
                            </div>
                          </div>
                        </section>
                        <section class="research-card policy-trend-card">
                          <div class="research-card-head">
                            <h3>年度政策趋势</h3>
                            <span title="归一化参考指数，用于观察政策关注度变化">政策关注度</span>
                          </div>
                          <div
                            class="policy-bars"
                            role="img"
                            :aria-label="`${activeIndustryPolicyChain}年度政策关注度示意指数趋势：${activeIndustryPolicyView.trends.map((item) => `${item.year}年${item.year === '2027' ? '预测' : ''}${item.value}`).join('，')}`"
                          >
                            <div class="policy-trend-axis" aria-hidden="true">
                              <span v-for="tick in industryPolicyTrendTicks" :key="tick">{{ tick }}</span>
                            </div>
                            <div class="policy-trend-plot">
                              <div
                                v-for="item in activeIndustryPolicyView.trends"
                                :key="item.year"
                                :aria-label="`${item.year}年${item.year === '2027' ? '预测' : ''}政策关注度示意指数${item.value}`"
                              >
                                <i :style="{ height: item.height }" aria-hidden="true"></i>
                                <span class="policy-trend-value">{{ item.value }}</span>
                                <span>{{ item.year }}</span>
                              </div>
                            </div>
                          </div>
                        </section>
                      </aside>
                    </div>
                  </section>
                </template>

                <template v-else>
                  <section v-if="isAiIndustryChain && aiIndustryChainLoading" class="research-card ai-chain-state" role="status">
                    <strong>正在加载人工智能产业链完整数据</strong>
                  </section>
                  <section v-else-if="isAiIndustryChain && aiIndustryChainError" class="research-card ai-chain-state is-error" role="alert">
                    <strong>{{ aiIndustryChainError }}</strong>
                    <button type="button" @click="ensureAiIndustryChainData(true)">重新加载</button>
                  </section>
                  <section v-else-if="isAiIndustryChain && !aiIndustryChainData" class="research-card ai-chain-state">
                    <strong>人工智能产业链数据尚未加载</strong>
                    <button type="button" @click="ensureAiIndustryChainData()">加载完整数据</button>
                  </section>
                  <section
                    v-else-if="isAiIndustryChain && aiIndustryChainData"
                    id="industry-company-panel"
                    class="industry-company-board ai-company-board"
                    role="tabpanel"
                    :aria-label="selectedIndustryChain"
                  >
                    <span class="industry-company-result-announcer" role="status" aria-live="polite" aria-atomic="true">
                      产业企业库，共{{ filteredAiIndustryCompanies.length }}家企业
                    </span>
                    <div class="research-chain-tabs-wrap industry-company-chain-row" aria-label="当前产业链">
                      <div class="research-chain-tabs industry-company-segments" role="tablist" aria-label="人工智能产业企业库分类">
                        <button
                          v-for="industry in REPORT_INDUSTRY_OPTIONS"
                          :key="industry"
                          type="button"
                          class="research-chain-tab"
                          role="tab"
                          :class="{ active: selectedIndustryChain === industry }"
                          :aria-selected="selectedIndustryChain === industry"
                          :aria-pressed="selectedIndustryChain === industry"
                          :aria-controls="'industry-company-panel'"
                          :tabindex="selectedIndustryChain === industry ? 0 : -1"
                          @click="selectedIndustryChain = industry"
                          @keydown="handleIndustryPolicyTabKeydown($event, industry)"
                        >{{ industry }}</button>
                      </div>
                    </div>
                    <section class="industry-company-list-card">
                      <div class="industry-company-list-head industry-company-toolbar">
                        <h3>产业企业库（{{ formatAiIndustryCount(aiIndustryChainData.meta.companyCount) }}）</h3>
                        <label class="industry-company-search industry-company-search-box">
                          <span class="industry-company-search-icon" aria-hidden="true">企业搜索</span>
                          <input v-model="aiIndustryCompanySearchText" type="search" aria-label="搜索人工智能产业企业" placeholder="搜索企业、信用代码、地区、节点或分类路径" />
                        </label>
                      </div>
                      <div class="ai-company-filters">
                        <label class="industry-company-filter-select"><span>产业阶段</span><select v-model="aiIndustryCompanyStageFilter" data-ai-company-stage aria-label="按产业阶段筛选"><option value="all">全部阶段</option><option value="upstream">上游</option><option value="midstream">中游</option><option value="downstream">下游</option><option value="pending">待映射</option></select></label>
                        <label class="industry-company-filter-select"><span>数据来源</span><select v-model="aiIndustryCompanySourceFilter" data-ai-company-source aria-label="按数据来源筛选"><option value="all">全部来源</option><option v-for="source in aiIndustryCompanySourceOptions" :key="source" :value="source">{{ source }}</option></select></label>
                        <label class="industry-company-filter-select"><span>省份</span><select v-model="aiIndustryCompanyProvinceFilter" data-ai-company-province aria-label="按省份筛选"><option value="all">全部省份</option><option v-for="province in aiIndustryCompanyProvinceOptions" :key="province" :value="province">{{ province }}</option></select></label>
                        <label class="industry-company-filter-select"><span>细分节点</span><select v-model="aiIndustryCompanyNodeFilter" aria-label="按细分节点筛选"><option value="all">全部节点</option><option v-for="node in aiIndustryChainData.nodes" :key="node.id" :value="node.id">{{ node.name }}</option></select></label>
                        <button type="button" aria-label="清除人工智能企业筛选" @click="clearAiIndustryCompanyFilters">清除筛选</button>
                      </div>
                      <div class="industry-company-result-meta">
                        <span>人工智能产业链</span>
                        <em>匹配 {{ formatAiIndustryCount(filteredAiIndustryCompanies.length) }} 家企业</em>
                      </div>
                      <div class="industry-company-table-wrap">
                        <table class="industry-company-table ai-company-table">
                          <thead><tr><th>企业信息</th><th>阶段 / 来源</th><th>细分节点</th><th>地区 / 状态</th></tr></thead>
                          <tbody>
                            <tr v-for="company in paginatedAiIndustryCompanies" :key="company.id">
                              <td><div class="industry-company-info"><span class="ai-company-logo" aria-hidden="true">AI</span><div><strong>{{ company.name || company.creditCode }}</strong><small>统一社会信用代码：{{ company.creditCode || '未提供' }}</small><small>{{ company.address || '地址待补充' }}</small></div></div></td>
                              <td><div class="ai-company-tags"><span v-for="stage in company.stages" :key="stage">{{ aiIndustryStageLabel(stage) }}</span><em v-for="source in company.sources" :key="source">{{ source }}</em><b v-if="company.mappingStatus === 'pending'">待映射</b></div></td>
                              <td><div class="ai-company-node-list"><span v-for="node in company.nodeNames.slice(0, 4)" :key="node">{{ node }}</span><em v-if="company.nodeNames.length > 4">+{{ company.nodeNames.length - 4 }}</em><small v-if="company.nodeNames.length === 0">暂未关联细分节点</small></div></td>
                              <td><strong>{{ [company.province, company.city].filter(Boolean).join(' / ') || '地区待补充' }}</strong><small>{{ company.scale || '规模未标注' }} · {{ company.status || '状态未标注' }}</small><em v-if="company.finance">{{ company.finance }}</em></td>
                            </tr>
                          </tbody>
                        </table>
                        <div v-if="filteredAiIndustryCompanies.length === 0" class="industry-company-empty" role="status" aria-live="polite">未找到匹配企业</div>
                      </div>
                      <div class="pagination portrait-pagination industry-company-pagination ai-company-pagination" aria-label="人工智能产业企业库分页">
                        <button type="button" :disabled="aiIndustryCompanyPage === 1" @click="setAiIndustryCompanyPage(aiIndustryCompanyPage - 1)">‹</button>
                        <template v-for="item in aiIndustryCompanyPagerItems" :key="item">
                          <span v-if="typeof item === 'string'" class="industry-company-page-ellipsis">…</span>
                          <button v-else type="button" :class="{ active: aiIndustryCompanyPage === item }" data-ai-company-page @click="setAiIndustryCompanyPage(item)">{{ item }}</button>
                        </template>
                        <button type="button" :disabled="aiIndustryCompanyPage === aiIndustryCompanyPageCount" @click="setAiIndustryCompanyPage(aiIndustryCompanyPage + 1)">›</button>
                        <span>第 {{ aiIndustryCompanyPage }} / {{ aiIndustryCompanyPageCount }} 页</span>
                      </div>
                    </section>
                  </section>
                  <section
                    v-else
                    id="industry-company-panel"
                    class="industry-company-board"
                    role="tabpanel"
                    :aria-label="activeIndustryCompanySegment.label"
                  >
                    <span class="industry-company-result-announcer" role="status" aria-live="polite" aria-atomic="true">
                      产业企业库，共{{ filteredIndustryCompanyItems.length }}家企业
                    </span>
                    <div class="research-chain-tabs-wrap industry-company-chain-row" aria-label="当前产业链">
                      <div class="research-chain-tabs industry-company-segments" role="tablist" aria-label="产业企业库分类">
                        <button
                          v-for="segment in industryCompanySegments"
                          :key="segment.key"
                          class="research-chain-tab"
                          type="button"
                          role="tab"
                          :aria-selected="activeIndustryCompanySegmentKey === segment.key"
                          :aria-controls="'industry-company-panel'"
                          :tabindex="activeIndustryCompanySegmentKey === segment.key ? 0 : -1"
                          :class="{ active: activeIndustryCompanySegmentKey === segment.key }"
                          @click="setIndustryCompanySegment(segment.key)"
                          @keydown="handleIndustryCompanyTabKeydown($event, segment.key)"
                        >
                          {{ segment.label }}
                        </button>
                      </div>
                    </div>
                    <section class="industry-company-list-card">
                      <div class="industry-company-list-head industry-company-toolbar">
                        <h3>产业企业库（{{ industryCompanyItems.length }}）</h3>
                        <label class="industry-company-search industry-company-search-box">
                          <span class="industry-company-search-icon" aria-hidden="true">企业搜索</span>
                          <input
                            v-model="industryCompanySearchText"
                            type="search"
                            aria-label="搜索产业企业"
                            placeholder="搜索企业名称、信用代码、注册地址、产品或产业"
                          />
                        </label>
                      </div>
                      <div class="industry-company-result-meta">
                        <label>合作分类 <select v-model="industryCompanyCategoryFilter" class="portrait-company-category" aria-label="按企业合作分类筛选"><option value="">全部</option><option v-for="category in ['未分类', '合作企业', '面向企业', '优质企业']" :key="category">{{ category }}</option></select></label>
                      </div>
                      <div class="industry-company-table-wrap">
                        <table class="industry-company-table">
                          <thead>
                            <tr>
                              <th>企业信息</th>
                              <th>企业规模</th>
                              <th>经营范围</th>
                              <th>企业所属产业</th>
                            </tr>
                          </thead>
                          <tbody>
                            <tr v-for="item in paginatedIndustryCompanyItems" :key="item.creditCode">
                              <td>
                                <div class="industry-company-info">
                                  <img
                                    class="industry-company-logo"
                                    :src="industryCompanyLogoSrc(item.creditCode)"
                                    :alt="`${item.name}标志`"
                                    loading="lazy"
                                  >
                                  <div>
                                    <strong>{{ item.name }}</strong>
                                    <small>统一社会信用代码：{{ item.creditCode }}</small>
                                    <small>{{ item.address }}</small>
                                    <select class="portrait-company-category" :aria-label="`${item.name}企业分类`" :value="portraitBusinessState.companyCategories[item.creditCode] || '未分类'" @change="saveIndustryCompanyCategory(item.creditCode, $event)"><option v-for="category in ['未分类', '合作企业', '面向企业', '优质企业']" :key="category">{{ category }}</option></select>
                                  </div>
                                </div>
                              </td>
                              <td>{{ item.scale }}</td>
                              <td>{{ item.products }}</td>
                              <td><span>{{ item.industry }}</span></td>
                            </tr>
                          </tbody>
                        </table>
                        <div v-if="filteredIndustryCompanyItems.length === 0" class="industry-company-empty" role="status" aria-live="polite">
                          未找到匹配企业
                        </div>
                      </div>
                      <div class="pagination portrait-pagination industry-company-pagination" aria-label="产业企业库分页">
                        <button type="button" :disabled="currentIndustryCompanyPage === 1" @click="setIndustryCompanyPage(currentIndustryCompanyPage - 1)">‹</button>
                        <button
                          v-for="page in industryCompanyLeadingPageNumbers"
                          :key="page"
                          type="button"
                          :class="{ active: currentIndustryCompanyPage === page }"
                          :disabled="page > industryCompanyPageCount"
                          @click="setIndustryCompanyPage(page)"
                        >
                          {{ page }}
                        </button>
                        <span v-if="industryCompanyShowsEllipsis" class="industry-company-page-ellipsis">…</span>
                        <button
                          v-if="industryCompanyShowsEllipsis"
                          type="button"
                          :disabled="industryCompanyDisplayPageCount > industryCompanyPageCount"
                          @click="setIndustryCompanyPage(industryCompanyDisplayPageCount)"
                        >
                          {{ industryCompanyDisplayPageCount }}
                        </button>
                        <button type="button" :disabled="currentIndustryCompanyPage === industryCompanyPageCount" @click="setIndustryCompanyPage(currentIndustryCompanyPage + 1)">›</button>
                      </div>
                    </section>
                  </section>
                </template>
              </template>

              <template v-else-if="currentJobResearchTab === 'analysis'">
                <HotJobAnalysisPage @bring-to-talent-plan="handoffJobsToRenpei" />
              </template>

              <template v-else-if="currentJobResearchTab === 'portrait'">
                <section class="research-card">
                  <div class="research-card-head portrait-list-head">
                    <div class="portrait-list-head-left">
                      <h3 class="portrait-list-title">
                        <svg class="portrait-list-title-icon" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M8 1.5L9.9 6.1L14.5 8L9.9 9.9L8 14.5L6.1 9.9L1.5 8L6.1 6.1L8 1.5Z" fill="currentColor" /></svg>
                        <span>岗位列表</span>
                        <span class="portrait-list-count">({{ filteredPortraitJobs.length }})</span>
                      </h3>
                      <div class="portrait-toolbar-search" :class="{ 'is-open': portraitSearchFieldOpen }">
                        <div class="portrait-search-field" :class="{ open: portraitSearchFieldOpen }">
                          <button
                            type="button"
                            class="portrait-search-field-trigger"
                            data-portrait-search-field-trigger
                            aria-haspopup="listbox"
                            :aria-expanded="portraitSearchFieldOpen"
                            :aria-label="`搜索维度：${portraitSearchFieldMeta.label}`"
                            @click.stop="portraitSearchFieldOpen = !portraitSearchFieldOpen"
                          >
                            <span class="portrait-search-field-label">{{ portraitSearchFieldMeta.label }}</span>
                            <svg class="portrait-search-field-arrow" viewBox="0 0 12 12" fill="none" aria-hidden="true"><path d="M2.5 4.5L6 8L9.5 4.5" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" /></svg>
                          </button>
                          <div
                            v-if="portraitSearchFieldOpen"
                            class="portrait-search-field-menu"
                            data-portrait-search-field-menu
                            role="listbox"
                            aria-label="选择搜索维度"
                          >
                            <button
                              v-for="option in portraitSearchFieldOptions"
                              :key="option.value"
                              type="button"
                              class="portrait-search-field-option"
                              :data-portrait-search-field-option="option.value"
                              role="option"
                              :aria-selected="portraitSearchField === option.value"
                              @click.stop="selectPortraitSearchField(option.value)"
                            >
                              <svg v-if="option.value === 'name'" class="portrait-search-field-option-icon" viewBox="0 0 16 16" fill="none" aria-hidden="true"><rect x="2.2" y="4.2" width="11.6" height="8.6" rx="1.6" stroke="currentColor" stroke-width="1.3" /><path d="M5.6 4.2V3.2C5.6 2.65 6.05 2.2 6.6 2.2H9.4C9.95 2.2 10.4 2.65 10.4 3.2V4.2" stroke="currentColor" stroke-width="1.3" /></svg>
                              <svg v-else class="portrait-search-field-option-icon" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M8 13.8C8 13.8 12.2 10.2 12.2 6.7C12.2 4.38 10.32 2.5 8 2.5C5.68 2.5 3.8 4.38 3.8 6.7C3.8 10.2 8 13.8 8 13.8Z" stroke="currentColor" stroke-width="1.3" /><circle cx="8" cy="6.7" r="1.5" stroke="currentColor" stroke-width="1.3" /></svg>
                              <span class="portrait-search-field-option-text">{{ option.label }}</span>
                              <svg v-if="portraitSearchField === option.value" class="portrait-search-field-check" viewBox="0 0 14 14" fill="none" aria-hidden="true"><path d="M3 7.3L5.7 10L11 4.5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" /></svg>
                            </button>
                          </div>
                        </div>
                        <svg class="portrait-toolbar-search-icon" viewBox="0 0 16 16" fill="none" aria-hidden="true"><circle cx="7.2" cy="7.2" r="4.8" stroke="currentColor" stroke-width="1.4" /><path d="M10.8 10.8L14 14" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" /></svg>
                        <input
                          v-model="portraitSearchInput"
                          type="search"
                          :aria-label="`搜索${portraitSearchFieldMeta.label}`"
                          :placeholder="portraitSearchFieldMeta.placeholder"
                          @keyup.enter="searchPortraitJobs"
                          @input="appliedPortraitSearchText = portraitSearchInput.trim(); currentPortraitPage = 1"
                        />
                      </div>
                      <label v-if="jobGroupsEnabled || portraitScopeMajors.length" class="portrait-major-only">
                        <input
                          v-model="portraitMajorOnly"
                          type="checkbox"
                          data-group-major-only
                          @change="portraitNodeFilter = ''; currentPortraitPage = 1"
                        />
                        <span>仅看本专业</span>
                      </label>
                    </div>
                    <div v-if="jobGroupsEnabled" class="portrait-list-head-right">
                      <IndustryBusinessPanel :context="{ jobGroupsEnabled, kind: 'group-overview', group: portraitGroupFilter, jobs: portraitBusinessJobs, majorOnly: portraitMajorOnly, scope: portraitGroupScope }" @action="handleIndustryBusinessAction" />
                    </div>
                  </div>
                  <p v-if="portraitNodeFilter" class="portrait-domain-meta">当前产业环节：{{ portraitNodeFilter }} <button type="button" class="secondary-action" @click="portraitNodeFilter = ''">查看全部岗位</button></p>
                  <div v-if="filteredPortraitJobs.length === 0" class="portrait-empty-result">
                    未找到匹配岗位，请调整筛选条件。
                  </div>
                  <div v-else class="portrait-profile-grid">
                    <button
                      v-for="job in paginatedPortraitJobs"
                      :key="job.id"
                      class="portrait-profile-card"
                      :data-portrait-job="job.id"
                      @click="openPortraitJobDialog(job.id)"
                    >
                      <div class="profile-card-head">
                        <h4>{{ job.name }}</h4>
                      </div>
                      <div class="profile-meta">
                        <strong>{{ job.salary }}</strong>
                        <span class="profile-demand"><i aria-hidden="true"></i>需求 {{ job.demand }}</span>
                      </div>
                      <p>{{ job.chain }}</p>
                      <div class="tags profile-card-tags">
                        <span v-for="tag in portraitCardTags(job)" :key="tag">{{ tag }}</span>
                      </div>
                    </button>
                  </div>
                  <div v-if="portraitPageCount > 1" class="pagination portrait-pagination">
                    <button type="button" :disabled="currentPortraitPage === 1" @click="setPortraitPage(currentPortraitPage - 1)">‹</button>
                    <button
                      v-for="page in portraitPageNumbers"
                      :key="page"
                      type="button"
                      :class="{ active: currentPortraitPage === page }"
                      @click="setPortraitPage(page)"
                    >
                      {{ page }}
                    </button>
                    <button type="button" :disabled="currentPortraitPage === portraitPageCount" @click="setPortraitPage(currentPortraitPage + 1)">›</button>
                    <span>第 {{ currentPortraitPage }} / {{ portraitPageCount }} 页</span>
                  </div>
                </section>
              </template>

              <template v-else-if="currentJobResearchTab === 'demand'">
                <section class="demand-kpi-grid demand-kpi-grid-fill">
                  <article v-for="item in DEMAND_KPIS" :key="item.label">
                    <span>{{ item.label }}</span>
                    <strong>{{ item.value }}</strong>
                    <em>{{ item.trend }}</em>
                  </article>
                </section>

                <div class="demand-source-meta" aria-label="招聘信息来源与数据统计范围">
                  <div><strong>招聘信息来源：</strong><span>{{ DEMAND_SOURCE_META.source }}</span></div>
                  <div><strong>数据统计范围：</strong><span>{{ DEMAND_SOURCE_META.scope }}</span></div>
                </div>

                <div class="research-two-col">
                  <section class="research-card">
                    <div class="research-card-head">
                      <h3>岗位需求月度趋势</h3>
                      <span>近12个月招聘需求指数</span>
                    </div>
                    <div class="trend-chart demand-trend-chart">
                      <div class="trend-bars demand-trend-bars" aria-label="岗位需求月度趋势柱状图">
                        <div v-for="item in DEMAND_TREND" :key="item.month">
                          <i :style="{ height: `${item.value * 1.45}px` }"></i>
                          <span>{{ item.month }}</span>
                        </div>
                      </div>
                    </div>
                  </section>

                  <section class="research-card">
                    <div class="research-card-head">
                      <h3>岗位技能热度</h3>
                      <span>岗位描述中的高频能力</span>
                    </div>
                    <div class="job-skill-word-cloud" aria-label="岗位技能词云">
                      <div class="word-cloud-stage">
                        <span
                          v-for="item in DEMAND_SKILL_BARS"
                          :key="item.name"
                          class="word-cloud-node"
                          :class="demandSkillHeatTone(item.value)"
                        >
                          {{ item.name }}
                        </span>
                      </div>
                    </div>
                  </section>
                </div>

                <section class="research-card demand-industry-rank-card">
                  <div class="research-card-head">
                    <h3>本专业对应行业需求排名</h3>
                    <span>按本专业对应行业招聘需求量排序</span>
                  </div>
                  <div class="demand-industry-rank-list" role="img" aria-label="本专业对应行业需求排名图">
                    <div
                      v-for="(item, index) in DEMAND_INDUSTRY_RANKINGS"
                      :key="item.name"
                      class="demand-industry-rank-row"
                      :class="{ 'top-rank': index < 3 }"
                    >
                      <span class="demand-rank-badge" :class="{ 'top-rank': index < 3 }">{{ item.rank }}</span>
                      <span class="demand-industry-name">{{ item.name }}</span>
                      <span class="demand-industry-bar-track">
                        <i class="demand-industry-bar-fill" :style="{ '--bar-width': `${item.percent}%` }"></i>
                      </span>
                      <em class="demand-industry-value">{{ item.demand }} 岗 · {{ item.share }}</em>
                    </div>
                  </div>
                </section>

                <section class="research-card">
                  <div class="research-card-head">
                    <h3>热门岗位招聘明细</h3>
                    <span>按招聘需求量排行</span>
                  </div>
                  <table class="research-table">
                    <thead>
                      <tr>
                        <th>排名</th>
                        <th>岗位名称</th>
                        <th>所属行业</th>
                        <th>招聘需求</th>
                        <th>薪资区间</th>
                        <th>增长趋势</th>
                        <th>重点城市</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr v-for="(row, index) in DEMAND_JOB_ROWS" :key="row.name">
                        <td>
                          <span class="demand-rank-badge" :class="{ 'top-rank': index < 3 }">
                            {{ String(index + 1).padStart(2, '0') }}
                          </span>
                        </td>
                        <td>{{ row.name }}</td>
                        <td>{{ row.industry }}</td>
                        <td>{{ row.demand }}</td>
                        <td>{{ row.salary }}</td>
                        <td><strong>{{ row.growth }}</strong></td>
                        <td>{{ row.city }}</td>
                      </tr>
                    </tbody>
                  </table>
                </section>
                <IndustryBusinessPanel :context="{ jobGroupsEnabled, kind: 'recruitment', jobs: portraitBusinessJobs }" @action="handleIndustryBusinessAction" />
              </template>

              <template v-else>
                <section class="research-card">
                  <div class="research-card-head">
                    <h3>新兴技术方向</h3>
                    <span>技术成熟度、产业影响与人才缺口综合研判</span>
                  </div>
                  <div class="forecast-direction-grid">
                    <article v-for="item in FORECAST_DIRECTIONS" :key="item.name">
                      <div>
                        <h4>{{ item.name }}</h4>
                        <span>{{ item.stage }}</span>
                      </div>
                      <p>{{ item.impact }}</p>
                      <div class="forecast-major-recommend">
                        <strong>推荐专业</strong>
                        <div class="tags major-tags">
                          <span v-for="major in item.majors" :key="major">{{ major }}</span>
                        </div>
                      </div>
                      <IndustryBusinessPanel :context="{ jobGroupsEnabled, kind: 'resource', title: item.name }" @action="handleIndustryBusinessAction" />
                    </article>
                  </div>
                </section>

                <section class="research-card">
                  <div class="research-card-head">
                    <h3>新岗位 × 专业匹配</h3>
                    <span>相关专业表示可协同建设的专业方向，推荐能力用于课程与实训配置</span>
                  </div>
                  <div class="forecast-job-grid">
                    <article v-for="job in FORECAST_NEW_JOBS" :key="job.name">
                      <h4>{{ job.name }}</h4>
                      <div>
                        <span>紧缺度：{{ job.urgency }}</span>
                        <strong>{{ job.salary }}</strong>
                      </div>
                      <div class="forecast-job-tag-block">
                        <strong>相关专业</strong>
                        <div class="tags major-tags">
                          <span v-for="major in job.relatedMajors ?? [job.matchedMajor]" :key="major">{{ major }}</span>
                        </div>
                      </div>
                      <div class="forecast-job-tag-block">
                        <strong>推荐能力</strong>
                        <div class="tags">
                          <span v-for="skill in job.skills" :key="skill">{{ skill }}</span>
                        </div>
                      </div>
                    </article>
                  </div>
                </section>

                <section class="research-card">
                  <div class="research-card-head">
                    <h3>人才培养方向建议</h3>
                    <span>新技术方向与课程、专业的对应关系</span>
                  </div>
                  <table class="research-table">
                    <thead>
                      <tr>
                        <th>技术方向</th>
                        <th>建议课程</th>
                        <th>相关专业</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr v-for="row in FORECAST_TRAINING_TABLE" :key="row.direction">
                        <td>{{ row.direction }}</td>
                        <td>{{ row.course }}</td>
                        <td>{{ row.major }}</td>
                      </tr>
                    </tbody>
                  </table>
                </section>
              </template>
              </template>
            </div>

            <graduate-analysis v-else-if="isGraduateAnalysis" ref="graduateAnalysisPanel" :graduate-tab="currentGraduatePage" @graduate-page-change="currentGraduatePage = ($event as CustomEvent)?.detail?.page || 'employers'" />

            <div v-else-if="currentJobSection === '报告生成'" class="job-research-page report-generate-page">
              <template v-if="currentReportView === 'library'">
                <section class="report-kpi-grid">
                  <article v-for="item in reportStats" :key="item.label" :class="`tone-${item.tone}`">
                    <span>{{ item.icon }}</span>
                    <div>
                      <strong>{{ item.value }}</strong>
                      <em>{{ item.label }} / {{ item.unit }}</em>
                    </div>
                  </article>
                </section>

                <section class="research-card">
                  <div class="research-card-head report-card-head">
                    <h3>报告库管理</h3>
                    <div class="report-management-toolbar">
                      <label class="report-search">
                        <span>⌕</span>
                        <input v-model="reportSearchText" placeholder="搜索标题、产业链、区域或岗位" />
                      </label>
                      <button class="primary-action compact" @click="openReportCreate">＋ 新建报告</button>
                    </div>
                  </div>
                  <table class="research-table report-table">
                    <thead>
                      <tr>
                        <th>报告标题</th>
                        <th>产业链</th>
                        <th>区域</th>
                        <th>生成日期</th>
                        <th>状态</th>
                        <th>操作</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr v-for="report in filteredReportRows" :key="report.id">
                        <td><strong>{{ report.title }}</strong></td>
                        <td>{{ report.industry }}</td>
                        <td>{{ report.region }}</td>
                        <td>{{ report.date }}</td>
                        <td><span class="report-status" :class="report.status">{{ report.status === 'done' ? '已完成' : '草稿' }}</span></td>
                        <td>
                          <div class="report-action-buttons">
                            <button title="预览" @click="editReport(report)">预览</button>
                            <button title="下载 PDF" @click="downloadReport(report)">下载</button>
                            <button class="report-action-danger" title="删除" @click="deleteReport(report.id)">删除</button>
                          </div>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </section>
              </template>

              <template v-else-if="currentReportView === 'create'">
                <section class="report-wizard">
                  <div class="report-wizard-toolbar">
                    <div>
                      <h3>{{ reportCreateStep === 1 ? '配置报告参数' : reportCreateStep === 2 ? '调整报告目录' : '确认并生成报告' }}</h3>
                      <span>步骤 {{ reportCreateStep }} / 3</span>
                    </div>
                    <button class="secondary-action" @click="openReportLibrary">返回报告库</button>
                  </div>
                  <nav class="report-wizard-stepper" aria-label="报告生成步骤">
                    <button v-for="step in [{ index: 1, label: '参数配置' }, { index: 2, label: '目录调整' }, { index: 3, label: '报告生成' }]" :key="step.index" type="button" class="report-wizard-step" :class="{ active: reportCreateStep === step.index, complete: reportCreateMaxStep > step.index }" :disabled="step.index > reportCreateMaxStep" :aria-current="reportCreateStep === step.index ? 'step' : undefined" @click="goToReportCreateStep(step.index as ReportCreateStep)">
                      <span>{{ reportCreateMaxStep > step.index ? '✓' : step.index }}</span><strong>{{ step.label }}</strong>
                    </button>
                  </nav>
                  <div
                    v-if="reportCreateStep === 1"
                    ref="reportSelectorRootRef"
                    class="report-wizard-panel"
                    @keydown.esc="closeReportSelectors"
                  >
                    <section class="research-card report-form-card report-parameter-card">
                      <div class="research-card-head">
                        <div>
                          <h3>基本参数</h3>
                          <span>设置报告对象与数据范围</span>
                        </div>
                      </div>
                      <div class="report-parameter-grid">
                        <div class="report-field">
                          <span>专业</span>
                          <div class="report-readonly-value" data-report-major-readonly>
                            {{ reportForm.major }}
                          </div>
                        </div>

                        <div class="report-field">
                          <span>选择产业链</span>
                          <small class="report-field-hint">根据当前专业选择库内产业链，或创建自定义产业链</small>
                          <select
                            data-report-chain-select
                            :value="reportIndustryChainSelectValue"
                            :aria-invalid="Boolean(reportFieldError('industryChainName'))"
                            @change="handleReportIndustryChainSelect(($event.target as HTMLSelectElement).value)"
                          >
                            <option value="">请选择产业链</option>
                            <option
                              v-for="option in reportIndustryChainOptions"
                              :key="option.id"
                              :value="option.id"
                            >
                              {{ option.name }}
                            </option>
                            <option :value="CUSTOM_REPORT_CHAIN_VALUE">自定义产业链</option>
                          </select>
                          <div v-if="reportForm.industryChainSource === 'custom'" class="report-custom-chain-entry">
                            <input
                              v-model="reportIndustryChainSearch"
                              data-report-custom-chain-input
                              placeholder="输入产业链名称"
                              aria-label="输入产业链名称"
                              @input="reportIndustryChainError = ''"
                              @keydown.enter.prevent="addCustomReportChain"
                            />
                            <button type="button" class="secondary-action compact" @click="addCustomReportChain">
                              确认产业链
                            </button>
                          </div>
                          <small v-if="reportIndustryChainError" class="report-field-error">
                            {{ reportIndustryChainError }}
                          </small>
                          <small v-else-if="reportFieldError('industryChainName')" class="report-field-error">
                            {{ reportFieldError('industryChainName') }}
                          </small>
                        </div>

                        <label class="report-field report-field-wide">
                          <span>报告名称</span>
                          <input
                            v-model="reportForm.title"
                            :aria-invalid="Boolean(reportFieldError('title'))"
                          />
                          <small v-if="reportFieldError('title')" class="report-field-error">
                            {{ reportFieldError('title') }}
                          </small>
                        </label>

                        <div class="report-field report-combobox">
                          <span>分析区域</span>
                          <div class="report-selection-tags" aria-label="已选分析区域">
                            <span v-for="region in selectedReportRegions" :key="region.id">
                              {{ region.name }}
                              <button
                                type="button"
                                :aria-label="`移除${region.name}`"
                                @click="removeReportRegion(region.id)"
                              >×</button>
                            </span>
                            <button
                              v-if="selectedReportRegions.length"
                              type="button"
                              class="report-clear-selections"
                              @click="clearReportRegions"
                            >清空</button>
                          </div>
                          <div
                            class="report-combobox-control"
                            role="combobox"
                            aria-haspopup="listbox"
                            :aria-expanded="reportRegionOpen"
                            :aria-invalid="Boolean(reportFieldError('regionIds'))"
                          >
                            <input
                              v-model="reportRegionSearch"
                              data-report-region-search
                              placeholder="搜索城市或经济区"
                              aria-label="搜索城市或经济区"
                              @focus="reportRegionOpen = true"
                              @input="reportRegionOpen = true"
                            />
                          </div>
                          <div
                            v-if="reportRegionOpen"
                            class="report-combobox-panel"
                            role="listbox"
                            aria-label="城市和经济区"
                          >
                            <section v-if="filteredReportCityOptions.length" class="report-option-group">
                              <h4>城市</h4>
                              <button
                                v-for="region in filteredReportCityOptions"
                                :key="region.id"
                                type="button"
                                class="report-option-row"
                                role="option"
                                aria-selected="false"
                                @click="selectReportRegion(region)"
                              >
                                <strong>{{ region.name }}</strong>
                                <span>{{ region.province }}</span>
                              </button>
                            </section>
                            <section v-if="filteredReportEconomicZoneOptions.length" class="report-option-group">
                              <h4>经济区</h4>
                              <button
                                v-for="region in filteredReportEconomicZoneOptions"
                                :key="region.id"
                                type="button"
                                class="report-option-row"
                                role="option"
                                aria-selected="false"
                                @click="selectReportRegion(region)"
                              >
                                <strong>{{ region.name }}</strong>
                                <span>经济区</span>
                              </button>
                            </section>
                            <p
                              v-if="filteredReportRegionOptions.length === 0"
                              class="report-option-empty"
                            >未找到更多可选区域</p>
                          </div>
                          <small v-if="reportFieldError('regionIds')" class="report-field-error">
                            {{ reportFieldError('regionIds') }}
                          </small>
                        </div>

                        <fieldset class="report-field report-field-wide report-job-field">
                          <legend>选择分析岗位</legend>
                          <div class="report-job-field-head">
                            <span>选择库内岗位，也可输入自定义岗位</span>
                            <strong>已选择 {{ selectedReportJobNames.length }} 个</strong>
                          </div>
                          <div v-if="!reportForm.industryChainName" class="report-job-empty">
                            请先选择产业链
                          </div>
                          <div v-else-if="availableReportJobs.length" class="report-job-options">
                            <label v-for="job in availableReportJobs" :key="job.id">
                              <input
                                type="checkbox"
                                :checked="reportForm.jobIds.includes(job.id)"
                                @change="toggleReportJob(job.id)"
                              />
                              <span><strong>{{ job.name }}</strong></span>
                            </label>
                          </div>
                          <div v-else class="report-job-empty">
                            暂无库内关联岗位，可在下方输入岗位名称
                          </div>
                          <div class="report-custom-job-entry">
                            <input
                              v-model="reportCustomJobInput"
                              data-report-custom-job-input
                              :disabled="!reportForm.industryChainName"
                              placeholder="输入岗位名称"
                              @input="reportCustomJobError = ''"
                              @keydown.enter.prevent="addCustomJob"
                            />
                            <button
                              type="button"
                              class="secondary-action compact"
                              :disabled="!reportForm.industryChainName"
                              @click="addCustomJob"
                            >
                              添加岗位
                            </button>
                          </div>
                          <div
                            v-if="reportForm.customJobNames.length"
                            class="report-custom-job-tags report-selection-tags"
                            aria-label="已添加自定义岗位"
                          >
                            <span v-for="name in reportForm.customJobNames" :key="name">
                              {{ name }}
                              <button
                                type="button"
                                :aria-label="`移除${name}`"
                                @click="removeCustomJob(name)"
                              >×</button>
                            </span>
                          </div>
                          <small v-if="reportCustomJobError" class="report-field-error">
                            {{ reportCustomJobError }}
                          </small>
                          <small v-if="reportFieldError('jobIds')" class="report-field-error">
                            {{ reportFieldError('jobIds') }}
                          </small>
                        </fieldset>

                        <label class="report-field report-field-wide">
                          <span>参考文件上传</span>
                          <span class="report-file-control">
                            <input class="report-file-input" type="file" multiple @change="setReportReferenceFiles" />
                            <span class="report-file-trigger"><span class="report-file-icon" aria-hidden="true">↑</span>选择文件</span>
                            <em class="report-file-summary">{{ reportReferenceFileCount ? `已关联 ${reportReferenceFileCount} 个文件` : '未选择文件' }}</em>
                          </span>
                        </label>
                      </div>
                    </section>
                    <p
                      v-if="reportCreateValidation"
                      class="report-wizard-error"
                      role="alert"
                    >
                      {{ reportCreateValidation.message }}
                    </p>
                  </div>
                  <div v-else-if="reportCreateStep === 2" class="report-wizard-panel">
                    <section class="research-card report-form-card report-toc-card"><div class="research-card-head report-card-head"><div><h3>目录结构</h3><span>默认目录，可按需调整</span></div><button class="secondary-action compact" @click="addReportTocChapter">＋ 新增章</button></div>
                      <div class="report-toc-tree report-toc-outline report-toc-scroll"><article v-for="toc in reportTocRootRows" :key="toc.id"><div class="report-toc-row report-toc-row-chapter"><span class="report-toc-index">{{ toc.num }}</span><input :data-report-toc-id="toc.id" :value="toc.title" @input="updateReportTocTitle(toc.id, ($event.target as HTMLInputElement).value)" /><div class="report-toc-actions"><button title="新增内容" @click="addReportTocChild(toc.id, toc.depth)">＋</button><button title="删除章节" :disabled="reportTocRows.length <= 1" @click="removeReportTocNode(toc.id)">⌫</button></div></div><div class="report-toc-children"><template v-for="child in reportTocChildRows(toc.children, toc.path)" :key="child.id"><div class="report-toc-row report-toc-row-child"><span class="report-toc-index">{{ child.num }}</span><input :data-report-toc-id="child.id" :value="child.title" @input="updateReportTocTitle(child.id, ($event.target as HTMLInputElement).value)" /><div class="report-toc-actions"><button v-if="canAddReportTocChild(child.depth)" title="新增内容" @click="addReportTocChild(child.id, child.depth)">＋</button><button title="删除内容" @click="removeReportTocChild(child.id)">×</button></div></div><div v-if="child.children.length" class="report-toc-children report-toc-children-deep"><div v-for="grandchild in reportTocChildRows(child.children, child.path)" :key="grandchild.id" class="report-toc-row report-toc-row-leaf"><span class="report-toc-index">{{ grandchild.num }}</span><input :data-report-toc-id="grandchild.id" :value="grandchild.title" @input="updateReportTocTitle(grandchild.id, ($event.target as HTMLInputElement).value)" /><button title="删除条目" @click="removeReportTocChild(grandchild.id)">×</button></div></div></template></div></article></div>
                      <p v-if="reportTocError" class="report-wizard-error" role="alert">
                        {{ reportTocError }}
                      </p>
                    </section>
                  </div>
                  <div v-else class="report-wizard-panel report-confirm-panel">
                    <section class="research-card report-confirm-card">
                      <div class="research-card-head"><h3>分析范围</h3></div>
                      <p>已选择 {{ selectedReportJobNames.length }} 个分析岗位</p>
                      <div class="report-summary-tags">
                        <span v-for="name in selectedReportJobNames" :key="name">{{ name }}</span>
                      </div>
                    </section>
                    <section class="research-card report-confirm-card">
                      <div class="research-card-head"><h3>报告信息</h3></div>
                      <dl class="report-summary-list">
                        <div><dt>报告名称</dt><dd>{{ reportForm.title }}</dd></div>
                        <div><dt>专业</dt><dd>{{ reportForm.major || '未指定' }}</dd></div>
                        <div><dt>产业链</dt><dd>{{ reportForm.industryChainName }}</dd></div>
                        <div><dt>分析区域</dt><dd>{{ reportForm.regionNames.join('、') }}</dd></div>
                        <div><dt>参考文件</dt><dd>{{ reportReferenceFileCount }} 个文件</dd></div>
                      </dl>
                    </section>
                    <section class="research-card report-confirm-card"><div class="research-card-head report-card-head"><h3>目录摘要</h3><button type="button" class="report-summary-link" @click="goToReportCreateStep(2)">查看全部</button></div><p>共 {{ reportTocSummary.chapters }} 章、{{ reportTocSummary.sections }} 节、{{ reportTocSummary.entries }} 个三级条目</p><ol><li v-for="row in reportTocRootRows.slice(0, 2)" :key="row.id">{{ row.title }}</li></ol></section>
                    <aside class="report-ready-note"><strong>AI 已准备就绪</strong><span>生成完成后将进入只读预览页，可核对后导出。</span></aside>
                  </div>
                  <footer class="report-wizard-footer"><button v-if="reportCreateStep > 1" type="button" class="secondary-action" @click="goToPreviousReportCreateStep">上一步</button><span v-else>配置将保留在当前创建流程中</span><button v-if="reportCreateStep < 3" type="button" class="primary-action compact" @click="goToNextReportCreateStep">{{ reportCreateStep === 1 ? '下一步：目录调整' : '下一步：报告生成' }}</button><button v-else type="button" class="primary-action compact" :disabled="reportGenerationPending" @click="generateReportPreview">{{ reportGenerationPending ? '正在生成…' : 'AI 开始生成报告' }}</button></footer>
                </section>
              </template>

              <template v-else-if="currentReportView === 'generating'">
                <section v-if="reportGenerationError" class="research-card report-generating-card report-generation-error">
                  <div class="report-loading-mark">!</div>
                  <h3>报告生成失败</h3>
                  <p>{{ reportGenerationError }}</p>
                  <div class="report-generation-error-actions">
                    <button class="primary-action compact" @click="generateReportPreview">重新生成</button>
                    <button class="secondary-action" @click="returnToReportCreate">返回配置</button>
                  </div>
                </section>
                <section v-else class="research-card report-generating-card">
                  <div class="report-loading-mark">AI</div>
                  <h3>正在生成产业调研报告</h3>
                  <p>正在整合产业布局、岗位画像、招聘需求、新技术预判与目录结构。</p>
                  <div class="report-loading-bar"><span></span></div>
                </section>
              </template>

              <template v-else-if="currentReportView === 'editor'">
                <div class="report-toolbar">
                  <button class="secondary-action" @click="returnToReportCreate">‹ 返回配置</button>
                  <button class="primary-action compact" @click="saveReport">保存</button>
                  <button class="secondary-action" @click="printReportPdf">导出 PDF</button>
                </div>
                <section class="research-card">
                  <div class="research-card-head"><h3>报告预览</h3><span>点击正文可直接编辑，保存后可导出 PDF</span></div>
                  <div
                    ref="reportEditableRef"
                    class="report-preview-doc full editable"
                    contenteditable="true"
                    @blur="updateReportEditorContent"
                    v-html="reportEditorContent"
                  ></div>
                  <p class="report-editor-meta">字数统计：{{ reportEditorContent.length }} 字 ｜ 最后保存：{{ reportLastSaveTime }}</p>
                </section>
              </template>

              <template v-else>
                <div class="report-toolbar">
                  <button class="secondary-action" @click="openReportLibrary">‹ 返回报告库</button>
                  <button class="primary-action compact" @click="printReportPdf">确认下载 PDF</button>
                  <button class="secondary-action" @click="exportReportAds">导出 ADS</button>
                </div>
                <section class="research-card">
                  <div class="research-card-head"><h3>报告预览（PDF 版式）</h3><span>{{ activeReport?.title }}</span></div>
                  <div class="report-preview-doc full" v-html="reportEditorContent"></div>
                </section>
              </template>
            </div>

            <div v-else-if="!selectedJob" class="job-page">
            <header class="job-toolbar">
              <div class="ai-summary">
                <div class="summary-icon">AI</div>
                <div>
                  <h2>岗位中心智能总结</h2>
                  <p v-if="hasBuildData">
                    {{ AI_JOB_CENTER_SUMMARY.text }} 已搭建
                    <strong>{{ jobCardsForBuild.length }}</strong>
                    个岗位，梳理
                    <strong>{{ totalTasks }}</strong>
                    项典型工作任务，沉淀
                    <strong>{{ totalAbilities }}</strong>
                    个岗位能力点。
                  </p>
                  <p v-else>
                    当前岗位建设中心暂无岗位数据。可通过添加岗位或AI建岗完成初始化，添加后将自动生成产业岗位课程图谱与岗位列表。
                  </p>
                </div>
              </div>

              <div class="job-actions">
                <button class="secondary-action" @click="openAddJobDialog">＋ 添加岗位</button>
                <button class="ai-action-button">AI建岗</button>
              </div>
            </header>

            <template v-if="hasBuildData">
            <section class="graph-panel">
              <div class="panel-title-row" :class="{ 'graph-ability-title-row': selectedGraphJobId }">
                <template v-if="selectedGraphJobId">
                  <button
                    type="button"
                    class="graph-back-button light"
                    @click="closeGraphAbility"
                  >
                    返回产业图谱
                  </button>
                  <h3>{{ selectedGraphAbilityTitle }}</h3>
                </template>
                <template v-else>
                  <h3>产业岗位课程图谱</h3>
                  <span>智能建造工程专业课程与岗位、产业节点、产业链关系</span>
                </template>
              </div>

              <div class="graph-board">
                <div v-if="!selectedGraphJobId" class="graph-headings">
                  <div>
                    <span>产业链</span>
                    <strong>{{ industryChainsForBuild.length }}</strong>
                  </div>
                  <div>
                    <span>产业节点</span>
                    <strong>{{ industryNodesForBuild.length }}</strong>
                  </div>
                  <div>
                    <span>{{ jobGroupsEnabled ? '岗位群 / 岗位' : '岗位' }}</span>
                    <strong><template v-if="jobGroupsEnabled">{{ graphLayout.jobGroups.length }} / </template>{{ jobCardsForBuild.length }}</strong>
                  </div>
                  <div>
                    <span>课程</span>
                    <strong>{{ graphLayout.courses.length }}</strong>
                  </div>
                </div>
                <div v-if="selectedGraphJobId" class="graph-ability-view graph-ability-matrix light">
                  <div class="graph-ability-summary graph-ability-industry-node">
                    <span>产业信息</span>
                    <strong>{{ selectedGraphChain?.name ?? '智能建造产业链' }}</strong>
                    <p>{{ selectedGraphIndustry?.name ?? 'BIM协同设计与算量平台' }}</p>
                    <div>
                      <em>{{ selectedGraphIndustryJobs.length }} 个相关岗位</em>
                      <em>{{ selectedGraphIndustryCourseCount }} 门关联课程</em>
                    </div>
                  </div>

                  <div ref="graphAbilityMapRef" class="graph-ability-map graph-ability-matrix-map">
                    <svg
                      class="graph-ability-lines"
                      :viewBox="`0 0 ${graphAbilityMapBox.width} ${graphAbilityMapBox.height}`"
                      preserveAspectRatio="none"
                      aria-hidden="true"
                    >
                      <path
                        v-for="link in graphAbilityLinePaths"
                        :key="link.key"
                        :d="link.d"
                        class="graph-ability-link active"
                      />
                    </svg>

                    <section class="graph-ability-matrix-board" aria-label="岗位能力点矩阵">
                      <div class="graph-ability-panel-head">
                        <span>岗位能力点</span>
                        <strong>{{ selectedGraphJobDetail.abilities.length }} 项能力</strong>
                      </div>
                      <div class="graph-ability-matrix-groups">
                        <section
                          v-for="group in graphAbilityGroups"
                          :key="group.category"
                          :data-graph-ability-category="group.category"
                          class="graph-ability-matrix-group"
                        >
                          <h4>{{ group.category }}</h4>
                          <p
                            v-for="ability in group.abilities"
                            :key="ability.name"
                            :data-graph-map-ability="ability.name"
                            class="graph-ability-matrix-cell"
                            :class="{
                              active: activeGraphAbilityNames.has(ability.name)
                            }"
                          >
                            {{ ability.name }}
                          </p>
                        </section>
                      </div>
                    </section>
                  </div>
                </div>

                <div v-else class="graph-canvas" ref="graphCanvasRef" :style="{ height: `${graphLayout.canvasHeight}px` }">
                  <svg class="graph-lines" :viewBox="graphLineViewBox" preserveAspectRatio="none" aria-hidden="true">
                    <path
                      v-for="link in graphMeasuredLinks"
                      :key="link.key"
                      :d="link.d"
                      class="graph-link"
                      :class="{
                        active: hoverKey !== '' && activeGraphLinkKeys.has(link.key),
                        dimmed: hoverKey !== '' && !activeGraphLinkKeys.has(link.key)
                      }"
                    />
                  </svg>

                  <button
                    v-for="chain in graphLayout.chains"
                    :key="chain.key"
                    class="graph-entity chain-node"
                    :class="{ active: isGraphActive(chain.key), dimmed: isGraphDimmed(chain.key) }"
                    :style="graphNodeStyle(graphColumns.chain.left, graphColumns.chain.width, chain.top)"
                    :data-graph-key="chain.key"
                    @mouseenter="hoverKey = chain.key"
                    @mouseleave="hoverKey = ''"
                    @focus="hoverKey = chain.key"
                    @blur="hoverKey = ''"
                    @click.stop="openIndustryEntityDialog('chain', chain.id)"
                  >
                    <span>{{ chain.name }}</span>
                  </button>

                  <button
                    v-for="industry in graphLayout.industries"
                    :key="industry.key"
                    class="graph-entity industry-node"
                    :class="{ active: isGraphActive(industry.key), dimmed: isGraphDimmed(industry.key) }"
                    :style="graphNodeStyle(graphColumns.industry.left, graphColumns.industry.width, industry.top)"
                    :data-graph-key="industry.key"
                    @mouseenter="hoverKey = industry.key"
                    @mouseleave="hoverKey = ''"
                    @focus="hoverKey = industry.key"
                    @blur="hoverKey = ''"
                    @click.stop="openIndustryEntityDialog('industry', industry.id)"
                  >
                    <span>{{ industry.name }}</span>
                  </button>

                  <div class="graph-job-groups">
                    <div
                      v-for="group in graphLayout.jobGroups"
                      :key="group.key"
                      :class="['graph-job-group', `group-accent-${group.tone}`]"
                      :style="graphGroupStyle(graphColumns.job.left, graphColumns.job.width, group.top, group.height)"
                    >
                      <div v-if="jobGroupsEnabled" class="graph-job-group-header">
                        <span class="graph-job-group-title">{{ group.name }}</span>
                        <em>{{ group.count }}个岗位</em>
                      </div>
                      <div class="graph-job-group-jobs">
                        <button
                          v-for="job in group.jobs"
                          :key="job.key"
                          class="graph-entity job-node graph-group-job"
                          :class="{ active: isGraphActive(job.key), dimmed: isGraphDimmed(job.key) }"
                          :data-graph-key="job.key"
                          :data-graph-job="job.id"
                          @mouseenter="hoverKey = job.key"
                          @mouseleave="hoverKey = ''"
                          @focus="hoverKey = job.key"
                          @blur="hoverKey = ''"
                          @click.stop="openGraphAbility(job.id)"
                        >
                          <span>{{ job.name }}</span>
                        </button>
                      </div>
                    </div>
                  </div>

                  <button
                    v-for="course in graphLayout.courses"
                    :key="course.key"
                    class="graph-entity course-node"
                    :class="{ active: isGraphActive(course.key), dimmed: isGraphDimmed(course.key) }"
                    :style="graphNodeStyle(graphColumns.course.left, graphColumns.course.width, course.top)"
                    :data-graph-key="course.key"
                    @mouseenter="hoverKey = course.key"
                    @mouseleave="hoverKey = ''"
                    @focus="hoverKey = course.key"
                    @blur="hoverKey = ''"
                    @click.stop="hoverKey = course.key"
                  >
                    <span>{{ course.name }}</span>
                  </button>
                </div>
              </div>
            </section>

            <section class="job-list-panel">
              <div class="panel-title-row">
                <h3>岗位列表</h3>
                <span>点击岗位卡片进入岗位编辑，可删除岗位取消专业关联</span>
              </div>

              <div class="job-grid">
                <article
                  v-for="job in jobCardsForBuild"
                  :key="job.id"
                  class="job-card"
                  role="button"
                  tabindex="0"
                  @click="openJobDetail(job.id)"
                  @keydown.enter="openJobDetail(job.id)"
                  @keydown.space.prevent="openJobDetail(job.id)"
                >
                  <button
                    class="job-delete-button"
                    :aria-label="`删除${job.name}`"
                    @click.stop="removeJobFromBuild(job.id)"
                  >
                    删除
                  </button>
                  <div class="job-card-head">
                    <h4>{{ job.name }}</h4>
                    <span v-if="jobGroupsEnabled">{{ job.groupName }}</span>
                  </div>
                  <div class="job-metrics">
                    <div>
                      <strong>{{ taskCountForJob(job) }}</strong>
                      <span>典型任务</span>
                    </div>
                    <div>
                      <strong>{{ job.abilityCount }}</strong>
                      <span>岗位能力</span>
                    </div>
                  </div>
                  <p
                    class="occupation-code"
                    :data-tooltip="`所属职业：${job.occupation}（${job.occupationCode}）`"
                  >
                    <span>所属职业：{{ job.occupation }}（{{ job.occupationCode }}）</span>
                  </p>
                </article>
              </div>
            </section>
            </template>

            <section v-else class="job-init-panel">
              <div class="job-init-visual">
                <span>AI</span>
                <i></i>
              </div>
              <h3>暂无岗位建设数据</h3>
              <p>
                当前专业尚未初始化岗位、典型工作任务、岗位能力项与课程关系。可先手动添加单个岗位，再继续维护任务、能力项与课程关系。
              </p>
              <div class="job-init-actions">
                <button class="secondary-action" @click="openAddJobDialog">＋ 添加岗位</button>
              </div>
              <div class="job-init-steps">
                <article>
                  <strong>1</strong>
                  <span>手动添加岗位</span>
                  <p>{{ jobGroupsEnabled ? '录入岗位、职业编码、岗位群和产业链信息。' : '录入岗位、职业编码等基本信息。' }}</p>
                </article>
                <article>
                  <strong>2</strong>
                  <span>维护岗位详情</span>
                  <p>补充任务、能力项、证书与企业信息。</p>
                </article>
                <article>
                  <strong>3</strong>
                  <span>形成建设图谱</span>
                  <p>用于后续课程体系和人才培养方案联动。</p>
                </article>
              </div>
            </section>
          </div>

            <div v-else class="detail-page">
            <header class="detail-header">
              <button class="back-button" @click="backToJobCenter">‹</button>
              <div>
                <h2>{{ selectedJobBasic?.name ?? selectedJob.name }}</h2>
              </div>
            </header>

            <div class="detail-layout">
              <aside class="detail-tabs">
                <h3>岗位详情</h3>
                <button
                  v-for="tab in detailTabs"
                  :key="tab.key"
                  :class="{ active: activeDetailTab === tab.key }"
                  @click="activeDetailTab = tab.key"
                >
                  {{ tab.label }}
                </button>
              </aside>

              <section class="detail-content">
                <div v-if="activeDetailTab === 'basic'" class="detail-section">
                  <div class="section-head">
                    <h3>基本信息</h3>
                    <div class="head-actions">
                      <button class="ai-action-button">AI补全</button>
                      <button class="secondary-action" @click="openBasicInfoDialog">编辑基本信息</button>
                    </div>
                  </div>
                  <div class="info-grid">
                    <div><span>岗位名称</span><strong>{{ displayBasicValue(selectedJobBasic.name) }}</strong></div>
                    <div><span>所属职业</span><strong>{{ displayBasicValue(selectedJobBasic.occupation) }}</strong></div>
                    <div><span>职业编码</span><strong>{{ displayBasicValue(selectedJobBasic.occupationCode) }}</strong></div>
                    <div><span>岗位层级</span><strong>{{ displayBasicValue(selectedJobLevel) }}</strong></div>
                    <div><span>岗位所属产业链-产业</span><strong>{{ displayBasicValue(selectedJobChainIndustry) }}</strong></div>
                    <div><span>岗位关联企业</span><strong>{{ displayBasicValue(selectedJobDetail.relatedCompanies) }}</strong></div>
                    <div v-if="jobGroupsEnabled"><span>所属岗位群</span><strong>{{ displayBasicValue(selectedJobBasic.groupName) }}</strong></div>
                    <div><span>薪资范围</span><strong>{{ displayBasicValue(selectedJobDetail.salaryRange) }}</strong></div>
                    <div><span>需求等级</span><strong>{{ displayBasicValue(selectedJobDetail.demandLevel) }}</strong></div>
                    <div><span>需求量</span><strong>{{ displayBasicValue(selectedJobDetail.demandVolume) }}</strong></div>
                    <div><span>学历要求</span><strong>{{ displayBasicValue(selectedJobDetail.education) }}</strong></div>
                    <div><span>经验要求</span><strong>{{ displayBasicValue(selectedJobDetail.experience) }}</strong></div>
                  </div>
                  <div class="rich-block course-link-block">
                    <div class="course-link-head">
                      <h4>相关课程</h4>
                      <button class="secondary-action" @click="openCourseDialog">＋ 增加课程</button>
                    </div>
                    <p class="course-link-note">关联课程将同步展示到产业岗位课程图谱中，可按岗位建设需要增删维护。</p>
                    <div v-if="selectedJobCourses.length > 0" class="course-relation-list">
                      <article v-for="course in selectedJobCourses" :key="course.id">
                        <div>
                          <strong>{{ course.name }}</strong>
                          <span>课程编码：{{ course.code }}</span>
                        </div>
                        <button @click="removeSelectedJobCourse(course.id)">删除</button>
                      </article>
                    </div>
                    <p v-if="selectedJobCourseIds.length === 0" class="course-empty-tip">
                      暂无关联课程，请点击“增加课程”进行关联。
                    </p>
                  </div>
                  <div class="rich-block">
                    <h4>职业发展路径</h4>
                    <p>{{ displayBasicValue(selectedJobDetail.careerPath) }}</p>
                  </div>
                  <div class="rich-block">
                    <h4>工作内容概述</h4>
                    <p>{{ displayBasicValue(selectedJobDetail.workSummary) }}</p>
                  </div>
                  <div class="rich-block">
                    <h4>任职条件</h4>
                    <p>{{ displayBasicValue(selectedJobDetail.requirements) }}</p>
                  </div>
                </div>

                <div v-else-if="activeDetailTab === 'tasks'" class="detail-section">
                  <div class="section-head">
                    <h3>典型工作任务</h3>
                    <div class="head-actions">
                      <button class="ai-action-button">AI生成</button>
                      <button class="primary-action compact" @click="openNewTaskDialog">手动添加</button>
                    </div>
                  </div>
                  <input class="detail-search" placeholder="输入名称搜索" />
                  <div class="task-list">
                    <article
                      v-for="(task, index) in selectedJobTasks"
                      :key="`${task.name}-${index}`"
                      class="task-item"
                    >
                      <div>
                        <h4>{{ task.name }}</h4>
                        <p>{{ task.description }}</p>
                        <div class="tags">
                          <span v-for="ability in task.abilities" :key="ability">{{ ability }}</span>
                        </div>
                      </div>
                      <div class="row-actions">
                        <button
                          type="button"
                          class="text-action danger"
                          aria-label="删除典型工作任务"
                          @click.stop="deleteJobTask(index)"
                        >
                          删除
                        </button>
                        <button
                          type="button"
                          class="text-action"
                          aria-label="编辑典型工作任务"
                          @click.stop="openTaskDialog(task, index)"
                        >
                          编辑
                        </button>
                      </div>
                    </article>
                  </div>
                </div>

                <div v-else-if="activeDetailTab === 'abilities'" class="detail-section">
                  <div class="section-head">
                    <h3>能力项列表 <em>{{ selectedJobDetail.abilities.length }}</em></h3>
                    <div class="head-actions">
                      <button class="secondary-action" @click="openAbilityImportDialog">模版导入</button>
                    </div>
                  </div>
                  <input class="detail-search" placeholder="输入能力项名称进行搜索" />
                  <table class="detail-table">
                    <thead>
                      <tr>
                        <th>能力项名称</th>
                        <th>能力类别</th>
                        <th>能力项定义</th>
                        <th>操作</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr v-for="ability in selectedJobDetail.abilities" :key="ability.name">
                        <td>{{ ability.name }}</td>
                        <td>{{ ability.category }}</td>
                        <td>{{ ability.definition }}</td>
                        <td>
                          <button class="link-action action-button" type="button" @click.stop="openAbilityDialog(ability)">编辑</button>
                          <button class="danger-action action-button" type="button" @click="requestDeleteAbility(ability.name)">删除</button>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                <div v-else-if="activeDetailTab === 'map'" class="detail-section">
                  <h3>岗位能力图谱</h3>
                  <div ref="abilityMapGraphRef" class="ability-map">
                    <svg
                      class="ability-map-lines"
                      :viewBox="`0 0 ${abilityMapBox.width} ${abilityMapBox.height}`"
                      preserveAspectRatio="none"
                      aria-hidden="true"
                    >
                      <path
                        v-for="link in abilityLinePaths"
                        :key="link.key"
                        :d="link.d"
                        class="ability-map-link active"
                      />
                    </svg>
                    <div class="map-center">
                      <strong>{{ selectedJob.name }}</strong>
                      <span>{{ selectedJobDetail.salaryRange }}</span>
                    </div>

                    <div class="ability-map-graph">
                      <div class="ability-columns map-ability-columns">
                        <section
                          v-for="group in groupedAbilities"
                          :key="group.category"
                        >
                          <h4>{{ group.category }}</h4>
                          <p
                            v-for="ability in group.abilities"
                            :key="ability.name"
                            :data-map-ability="ability.name"
                            :class="{
                              active: activeAbilityNames.has(ability.name)
                            }"
                          >
                            {{ ability.name }}
                          </p>
                        </section>
                      </div>
                    </div>
                  </div>
                </div>

                <div v-else class="detail-section">
                  <div class="section-head">
                    <h3>适岗度评价要求</h3>
                    <button class="primary-action compact">编辑</button>
                  </div>
                  <div class="suitability-layout">
                    <div class="radar-card">
                      <h4>岗位基准画像</h4>
                      <div class="radar-visual">
                        <svg viewBox="0 0 300 300" aria-label="岗位基准画像雷达图">
                          <polygon
                            v-for="polygon in radarGridPolygons"
                            :key="polygon"
                            :points="polygon"
                            class="radar-grid-polygon"
                          />
                          <line
                            v-for="(axis, index) in radarAxes"
                            :key="index"
                            :x1="axis.x1"
                            :y1="axis.y1"
                            :x2="axis.x"
                            :y2="axis.y"
                            class="radar-axis"
                          />
                          <polygon :points="radarPolygon" class="radar-value-polygon" />
                          <circle
                            v-for="(domain, index) in selectedJobDetail.suitability"
                            :key="domain.name"
                            :cx="radarPoint(index, domain.score / 100).x"
                            :cy="radarPoint(index, domain.score / 100).y"
                            r="4"
                            class="radar-dot"
                          />
                        </svg>
                        <span
                          v-for="(domain, index) in selectedJobDetail.suitability"
                          :key="domain.name"
                          :style="radarLabelStyle(index)"
                        >
                          {{ domain.name }}
                        </span>
                      </div>
                      <p>适岗度计算综合岗位能力掌握程度、目标掌握程度与能力域权重。</p>
                    </div>
                    <div class="domain-list">
                      <article v-for="domain in selectedJobDetail.suitability" :key="domain.name">
                        <h4>{{ domain.name }}</h4>
                        <span>查看关联能力项 ›</span>
                        <p>岗位基准要求 <strong>{{ domain.score }}</strong></p>
                        <p>权重 <strong>{{ domain.weight }}</strong>%</p>
                      </article>
                    </div>
                  </div>
                </div>
              </section>
            </div>
          </div>
          </section>
        </template>
      </div>
    </section>

    <div
      v-if="courseCivicElementEditorOpen"
      class="dialog-backdrop course-civic-element-editor-backdrop"
      @click.self="closeCourseCivicElementEditor"
    >
      <section class="course-civic-element-editor" role="dialog" aria-modal="true" aria-labelledby="course-civic-element-editor-title">
        <header class="dialog-header">
          <div>
            <h2 id="course-civic-element-editor-title">编辑思政元素</h2>
          </div>
          <button class="dialog-close" type="button" aria-label="关闭编辑思政元素弹窗" @click="closeCourseCivicElementEditor">×</button>
        </header>
        <div class="course-civic-element-editor-body">
          <label>
            <span>思政元素名称</span>
            <input v-model="courseCivicEditingElementName" />
          </label>
          <label>
            <span>默认设计方式</span>
            <textarea v-model="courseCivicEditingDefaultMethod" placeholder="请输入默认设计方式"></textarea>
          </label>
        </div>
        <footer class="dialog-footer">
          <span></span>
          <div>
            <button class="secondary-action" type="button" @click="closeCourseCivicElementEditor">取消</button>
            <button
              class="primary-action compact"
              type="button"
              :disabled="!courseCivicEditingElementName.trim()"
              @click="saveCourseCivicElementEditor"
            >
              确定
            </button>
          </div>
        </footer>
      </section>
    </div>

    <div
      v-if="courseSmartAssociationDialogOpen"
      class="dialog-backdrop course-smart-association-backdrop"
      @click.self="closeCourseSmartAssociationDialog"
    >
      <section class="course-ability-dialog course-smart-association-dialog" role="dialog" aria-modal="true" aria-labelledby="course-smart-association-title">
        <header class="dialog-header">
          <div>
            <h2 id="course-smart-association-title">智能关联岗位与任务</h2>
            <p>{{ courseModelTitle.split('-')[0] }} · {{ cmsProfessionalName }} · {{ selectedCourseNodeLabel }}</p>
          </div>
          <button class="dialog-close" type="button" aria-label="关闭智能关联弹窗" @click="closeCourseSmartAssociationDialog">×</button>
        </header>

        <div v-if="courseSmartAssociationLoading" class="course-smart-association-loading">
          <div class="course-smart-loading-orbit" aria-hidden="true"><span></span></div>
          <h3>{{ courseSmartAssociationLoadingSteps[courseSmartAssociationLoadingIndex] }}</h3>
          <p>匹配完成后将自动关联岗位及其全部任务，并返回当前侧抽屉</p>
          <ol>
            <li
              v-for="(step, index) in courseSmartAssociationLoadingSteps"
              :key="step"
              :class="{ active: index === courseSmartAssociationLoadingIndex, done: index < courseSmartAssociationLoadingIndex }"
            >
              <span>{{ index < courseSmartAssociationLoadingIndex ? '✓' : index + 1 }}</span>
              {{ step }}
            </li>
          </ol>
        </div>

        <div v-else class="course-smart-association-empty">
          <p>当前专业岗位库暂无可用于匹配的岗位任务</p>
          <button class="secondary-action" type="button" @click="retryCourseSmartAssociation">重新匹配</button>
        </div>
      </section>
    </div>

    <div
      v-if="courseAbilityDialogOpen"
      class="dialog-backdrop"
      @click.self="closeCourseAbilityDialog"
    >
      <section class="course-ability-dialog" role="dialog" aria-modal="true" aria-labelledby="course-ability-dialog-title">
        <header class="dialog-header">
          <div>
            <h2 id="course-ability-dialog-title">关联岗位能力</h2>
          </div>
          <button class="dialog-close" type="button" aria-label="关闭岗位能力关联弹窗" @click="closeCourseAbilityDialog">×</button>
        </header>
        <div class="course-ability-dialog-body">
          <aside class="course-ability-job-panel">
            <div class="add-job-search course-ability-search">
              <span>⌕</span>
              <input v-model="courseAbilityJobSearch" placeholder="搜索岗位名称、产业链或能力关键词" />
            </div>
            <div class="course-ability-job-list">
              <button
                v-for="job in filteredCourseJobAbilityOptions"
                :key="job.id"
                type="button"
                :class="{ active: selectedCourseAbilityJobId === job.id }"
                @click="pickCourseAbilityJob(job.id)"
              >
                <strong>{{ job.name }}</strong>
                <span>{{ job.chain }} / {{ job.node }}</span>
              </button>
              <p v-if="filteredCourseJobAbilityOptions.length === 0">未找到匹配岗位</p>
            </div>
          </aside>
          <div :key="courseAbilityPickerKey" class="course-ability-picker-panel">
            <template v-if="selectedCourseAbilityJobOption">
              <header>
                <h4>{{ selectedCourseAbilityJobOption.name }}</h4>
                <p>{{ selectedCourseAbilityJobOption.chain }} / {{ selectedCourseAbilityJobOption.node }}</p>
              </header>
              <div class="course-ability-picker-groups">
                <section v-for="category in courseAbilityCategories" :key="category">
                  <h5>{{ category }}</h5>
                  <label
                    v-for="ability in selectedCourseAbilityJobOption.abilities[category]"
                    :key="ability"
                    class="course-ability-choice"
                  >
                    <input
                      type="checkbox"
                      :checked="courseAbilityDraft[category].includes(ability)"
                      @change="toggleCourseAbilityDraftItem(category, ability)"
                    />
                    <span>{{ ability }}</span>
                  </label>
                </section>
              </div>
            </template>
            <p v-else class="course-ability-picker-empty">请先在左侧选择岗位</p>
          </div>
        </div>
        <footer class="dialog-footer">
          <span class="course-ability-selected-count">已选 {{ courseAbilityTotalDraftCount }} 项能力</span>
          <div>
            <button class="secondary-action" type="button" @click="closeCourseAbilityDialog">取消</button>
            <button
              class="primary-action compact"
              type="button"
              :disabled="!selectedCourseAbilityJobOption || courseAbilityTotalDraftCount === 0"
              @click="saveCourseAbilityRelations"
            >
              确认关联
            </button>
          </div>
        </footer>
      </section>
    </div>

    <div
      v-if="courseMemberDialogOpen"
      class="dialog-backdrop course-member-dialog-backdrop"
      @click.self="closeCourseMemberDialog"
    >
      <section class="course-member-dialog" role="dialog" aria-modal="true" aria-label="课程成员管理">
        <header class="course-member-dialog-header">
          <div class="course-member-dialog-tabs" role="tablist" aria-label="成员管理标签">
            <button
              type="button"
              role="tab"
              :aria-selected="courseMemberDialogTab === 'members'"
              :class="{ active: courseMemberDialogTab === 'members' }"
              @click="courseMemberDialogTab = 'members'"
            >
              成员列表
            </button>
            <button
              type="button"
              role="tab"
              :aria-selected="courseMemberDialogTab === 'roles'"
              :class="{ active: courseMemberDialogTab === 'roles' }"
              @click="courseMemberDialogTab = 'roles'"
            >
              角色列表
            </button>
          </div>
          <button class="course-member-dialog-close" type="button" aria-label="关闭成员弹窗" @click="closeCourseMemberDialog">
            ×
          </button>
        </header>

        <section v-if="courseMemberDialogTab === 'members'" class="course-member-panel">
          <div class="course-member-toolbar">
            <p><strong>AI成员</strong><span>共{{ courseMemberRows.length }}人</span></p>
            <button type="button" class="course-member-add-button">
              <span>＋</span>
              新增成员
            </button>
          </div>
          <div class="course-member-table-wrap">
            <table class="course-member-table">
              <thead>
                <tr>
                  <th>工号/学号</th>
                  <th>姓名</th>
                  <th>所属学院</th>
                  <th>角色</th>
                  <th>操作</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="member in courseMemberRows" :key="member.account">
                  <td>{{ member.account }}</td>
                  <td>{{ member.name }}</td>
                  <td>{{ member.college }}</td>
                  <td>
                    <span>{{ member.role }}</span>
                    <em v-if="member.system" class="course-member-system-tag">系统</em>
                  </td>
                  <td class="course-member-actions">
                    <a>编辑</a>
                    <a>删除</a>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        <section v-else class="course-role-panel">
          <div class="course-role-layout">
            <aside class="course-role-sidebar">
              <div class="course-role-group">
                <h4>系统角色</h4>
                <button
                  v-for="role in courseSystemRoles"
                  :key="role"
                  type="button"
                  class="course-role-item"
                  :class="{ active: selectedCourseRoleName === role }"
                  @click="selectedCourseRoleName = role"
                >
                  <span>{{ role }}</span>
                  <em>⋮</em>
                </button>
              </div>
              <div class="course-role-group">
                <h4>自定义角色</h4>
                <button
                  v-for="role in courseCustomRoles"
                  :key="role"
                  type="button"
                  class="course-role-item"
                  :class="{ active: selectedCourseRoleName === role }"
                  @click="selectedCourseRoleName = role"
                >
                  <span>{{ role }}</span>
                  <em>⋮</em>
                </button>
              </div>
              <button type="button" class="course-role-add-button">＋ 添加角色</button>
            </aside>

            <div class="course-role-content">
              <h3>{{ selectedCourseRoleName }}</h3>
              <div class="course-role-table-wrap">
                <table class="course-role-table">
                  <thead>
                    <tr>
                      <th>一级菜单</th>
                      <th>二级菜单</th>
                      <th>查看</th>
                      <th>管理 <span class="course-role-head-hint">?</span></th>
                      <th>下载</th>
                      <th>权限数据范围说明</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr v-for="(row, index) in courseRolePermissionRenderRows" :key="`${row.firstMenu}-${row.secondMenu}-${index}`">
                      <td v-if="row.showFirstMenu" :rowspan="row.firstMenuRowspan">{{ row.firstMenu }}</td>
                      <td>{{ row.secondMenu }}</td>
                      <td>
                        <span class="course-permission-chip" :class="`is-${row.view}`">
                          {{ coursePermissionText(row.view) }}
                        </span>
                      </td>
                      <td>
                        <span class="course-permission-chip" :class="`is-${row.manage}`">
                          {{ coursePermissionText(row.manage) }}
                        </span>
                      </td>
                      <td>
                        <span class="course-permission-chip" :class="`is-${row.download}`">
                          {{ coursePermissionText(row.download) }}
                        </span>
                      </td>
                      <td>{{ row.scope }}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </section>
      </section>
    </div>

    <TalentPlanImportDialog
      v-if="talentImportDialogOpen"
      v-model="talentImportDialogState"
      :return-focus-target="talentImportReturnFocusTarget"
      @close="closeTalentImportDialog"
      @confirm="confirmTalentImport"
    />

    <div
      v-if="graduationOptimizeDialogOpen"
      class="dialog-backdrop graduation-optimize-backdrop"
      @click.self="closeGraduationRequirementOptimizer"
    >
      <section
        class="graduation-optimize-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="graduation-optimize-title"
      >
        <header class="dialog-header graduation-optimize-header">
          <div>
            <h2 id="graduation-optimize-title">智能优化毕业要求</h2>
            <p>已检测出该专业与 <strong>{{ GRADUATION_JOB_MATCHES.length }}</strong> 个岗位强相关，请选择本次需要对标的岗位。</p>
          </div>
          <button
            type="button"
            class="dialog-close"
            aria-label="关闭智能优化弹窗"
            :disabled="graduationOptimizing"
            @click="closeGraduationRequirementOptimizer"
          >×</button>
        </header>

        <div class="graduation-optimize-body">
          <section class="graduation-job-picker" aria-labelledby="graduation-job-picker-title">
            <div class="graduation-optimize-section-title">
              <h3 id="graduation-job-picker-title">选择强相关岗位</h3>
              <span>已选 {{ selectedGraduationOptimizeJobIds.length }} 个</span>
            </div>
            <div class="graduation-job-options">
              <div
                v-for="job in GRADUATION_JOB_MATCHES"
                :key="job.id"
                class="graduation-job-option"
                :class="{
                  selected: selectedGraduationOptimizeJobIds.includes(job.id),
                  viewing: activeGraduationOptimizeJobId === job.id,
                }"
              >
                <input
                  type="checkbox"
                  :checked="selectedGraduationOptimizeJobIds.includes(job.id)"
                  :aria-label="`选择${job.name}参与智能优化`"
                  @click.stop
                  @change="toggleGraduationOptimizeJob(job.id)"
                >
                <button
                  type="button"
                  class="graduation-job-view-button"
                  :aria-pressed="activeGraduationOptimizeJobId === job.id"
                  @click="viewGraduationOptimizeJob(job.id)"
                >
                  <strong>{{ job.name }}</strong>
                </button>
              </div>
            </div>
          </section>

          <section v-if="graduationOptimizeJobDetail" class="graduation-evidence-preview" aria-label="当前岗位任务与能力">
            <div class="graduation-evidence-intro">
              <strong>当前查看：{{ graduationOptimizeJobDetail.name }}</strong>
              <span>关联职业：{{ graduationOptimizeJobDetail.occupation || '暂无' }}</span>
            </div>
            <div class="graduation-evidence-grid">
              <section>
                <h3>典型工作任务</h3>
                <ul v-if="graduationOptimizeJobDetail.tasks.length">
                  <li v-for="task in graduationOptimizeJobDetail.tasks" :key="task">{{ task }}</li>
                </ul>
                <p v-else class="graduation-evidence-empty">该岗位暂未维护典型工作任务</p>
              </section>
              <section>
                <h3>核心能力</h3>
                <ul v-if="graduationOptimizeJobDetail.capabilities.length">
                  <li v-for="ability in graduationOptimizeJobDetail.capabilities" :key="ability">{{ ability }}</li>
                </ul>
                <p v-else class="graduation-evidence-empty">该岗位暂未维护核心能力</p>
              </section>
            </div>
          </section>
        </div>

        <footer class="dialog-footer graduation-optimize-footer">
          <span>AI将保留前5项基础要求，并重构专业岗位能力要求。</span>
          <div>
            <button type="button" class="secondary-action" :disabled="graduationOptimizing" @click="closeGraduationRequirementOptimizer">取消</button>
            <button
              type="button"
              class="primary-action compact graduation-optimize-submit"
              :disabled="selectedGraduationOptimizeJobIds.length === 0 || graduationOptimizing"
              @click="applyGraduationRequirementOptimization"
            >{{ graduationOptimizing ? 'AI润色中…' : '优化' }}</button>
          </div>
        </footer>
      </section>
    </div>

    <div v-if="cultivateCreateDialogOpen" class="dialog-backdrop" @click.self="closeCultivateGoalDialog">
      <section class="cultivate-create-dialog" role="dialog" aria-modal="true" aria-labelledby="cultivate-create-title">
        <header class="dialog-header">
          <div>
            <h2 id="cultivate-create-title">创建{{ cultivateCreateTarget }}</h2>
          </div>
          <button class="dialog-close" :aria-label="`关闭创建${cultivateCreateTarget}弹窗`" @click="closeCultivateGoalDialog">×</button>
        </header>

        <div class="cultivate-create-body">
          <button class="create-mode-card import-mode" @click="openTalentImportDialog">
            <span class="mode-icon">AI</span>
            <strong>智能导入</strong>
            <em>上传已有方案、专业标准或Word/PDF文件，系统自动识别并生成{{ cultivateCreateTarget }}草稿。</em>
          </button>
          <button class="create-mode-card manual-mode" @click="startManualCultivateEntry">
            <span class="mode-icon">✎</span>
            <strong>创建{{ cultivateCreateTarget }}</strong>
            <em>进入空白录入流程，手动填写{{ cultivateCreateTarget }}与相关说明。</em>
          </button>
        </div>
      </section>
    </div>

    <div v-if="addJobDialogOpen" class="dialog-backdrop" @click.self="closeAddJobDialog">
      <section class="add-job-dialog" role="dialog" aria-modal="true" aria-labelledby="add-job-title">
        <header class="dialog-header">
          <div>
            <h2 id="add-job-title">添加岗位</h2>
          </div>
          <button class="dialog-close" aria-label="关闭添加岗位弹窗" @click="closeAddJobDialog">×</button>
        </header>

        <div class="template-import-strip manual-job-strip">
          <div>
            <strong>手动添加岗位</strong>
            <p>直接录入单个岗位的基础字段、所属职业、产业链与岗位描述，保存后进入岗位建设中心继续维护。</p>
          </div>
          <button
            class="primary-action compact"
            aria-label="手动添加单个岗位"
            @click="openManualJobDialog"
          >
            手动添加岗位
          </button>
        </div>

        <div class="add-job-search">
          <span>⌕</span>
          <input
            v-model="addJobSearch"
            placeholder="搜索岗位名称、职业编码、产业节点或能力关键词"
          />
        </div>

        <div class="candidate-summary">
          <p>从产业调研沉淀的岗位中选择，添加后进入岗位建设中心继续维护任务、能力与课程关系。</p>
          <strong>已选 {{ selectedAddCount }} 个</strong>
        </div>

        <div class="candidate-list">
          <button
            v-for="candidate in filteredJobCandidates"
            :key="candidate.id"
            class="candidate-card"
            :class="{
              selected: isCandidateSelected(candidate.id),
              disabled: existingJobIds.has(candidate.id)
            }"
            :disabled="existingJobIds.has(candidate.id)"
            @click="toggleCandidate(candidate)"
          >
            <span class="candidate-check">
              {{ existingJobIds.has(candidate.id) || isCandidateSelected(candidate.id) ? '✓' : '' }}
            </span>
            <div class="candidate-main">
              <h3>{{ candidate.name }}</h3>
              <p>{{ candidate.chain }} / {{ candidate.industryNode }}</p>
              <div class="candidate-tags">
                <span v-if="jobGroupsEnabled">{{ candidate.groupName }}</span>
                <span>职业编码：{{ candidate.occupationCode }}</span>
                <span>{{ candidate.salary }}</span>
                <span>需求量 {{ candidate.demand }}</span>
              </div>
            </div>
            <em>{{ existingJobIds.has(candidate.id) ? '已添加' : '可添加' }}</em>
          </button>
        </div>

        <footer class="dialog-footer">
          <button class="secondary-action" @click="closeAddJobDialog">取消</button>
          <button class="primary-action compact" :disabled="selectedAddCount === 0" @click="addSelectedJobs">
            添加到岗位建设中心
          </button>
        </footer>
      </section>
    </div>

    <div
      v-if="manualJobDialogOpen || (basicInfoDialogOpen && (selectedJob || industryEntityForm.entityType !== 'job'))"
      class="dialog-backdrop"
      @click.self="manualJobDialogOpen ? closeManualJobDialog() : closeBasicInfoDialog()"
    >
      <section class="job-basic-dialog" role="dialog" aria-modal="true" aria-labelledby="job-basic-dialog-title">
        <header class="dialog-header">
          <div>
            <span>{{ basicInfoDialogCrumb }}</span>
            <h2 id="job-basic-dialog-title">{{ basicInfoDialogTitle }}</h2>
          </div>
          <button
            class="dialog-close"
            aria-label="关闭岗位信息弹窗"
            @click="manualJobDialogOpen ? closeManualJobDialog() : closeBasicInfoDialog()"
          >
            ×
          </button>
        </header>

        <div class="job-basic-dialog-body">
          <section v-if="manualJobDialogOpen" class="job-basic-form-card quick-job-form-card" data-manual-job-quick-form>
            <h3>基础字段</h3>
            <div class="job-basic-form-grid">
              <label class="task-form-field required">
                <span>岗位名称</span>
                <input v-model="basicInfoForm.name" maxlength="30" placeholder="请输入岗位名称" />
                <em>{{ basicInfoForm.name.length }}/30</em>
              </label>
              <label v-if="jobGroupsEnabled" class="task-form-field">
                <span>所属岗位群</span>
                <select v-model="basicInfoForm.groupName">
                  <option v-for="group in jobGroupOptions" :key="group" :value="group">
                    {{ group }}
                  </option>
                </select>
              </label>
              <label class="task-form-field">
                <span>所属产业链</span>
                <select v-model="industryEntityForm.industryChainId" @change="syncIndustryEntityChainSelection">
                  <option
                    v-for="chain in industryChainsForBuild"
                    :key="chain.id"
                    :value="chain.id"
                  >
                    {{ chain.name }}
                  </option>
                </select>
              </label>
              <label class="task-form-field">
                <span>所属产业</span>
                <select v-model="industryEntityForm.industryId" @change="syncIndustrySelection">
                  <option
                    v-for="industry in manualJobIndustryOptions"
                    :key="industry.id"
                    :value="industry.id"
                  >
                    {{ industry.name }}
                  </option>
                </select>
              </label>
            </div>
          </section>

          <section v-else-if="industryEntityForm.entityType === 'job'" class="job-basic-form-card">
            <h3>基础字段</h3>
            <div class="job-basic-form-grid">
              <label class="task-form-field required">
                <span>岗位名称</span>
                <input v-model="basicInfoForm.name" maxlength="30" placeholder="请输入岗位名称" />
                <em>{{ basicInfoForm.name.length }}/30</em>
              </label>
              <label class="task-form-field required">
                <span>所属职业</span>
                <input v-model="basicInfoForm.occupation" maxlength="40" placeholder="请输入或选择所属职业" />
                <em>{{ basicInfoForm.occupation.length }}/40</em>
              </label>
              <label class="task-form-field required">
                <span>职业编码</span>
                <input
                  v-model="basicInfoForm.occupationCode"
                  maxlength="20"
                  placeholder="如：2-02-10-09"
                />
                <em>仅支持数字和短横线</em>
              </label>
              <label class="task-form-field">
                <span>岗位层级</span>
                <select v-model="basicInfoForm.level">
                  <option>初级</option>
                  <option>中级</option>
                  <option>高级</option>
                </select>
              </label>
              <label v-if="jobGroupsEnabled" class="task-form-field">
                <span>所属岗位群</span>
                <input v-model="basicInfoForm.groupName" maxlength="30" placeholder="请输入岗位群" />
              </label>
              <label class="task-form-field wide">
                <span>岗位关联企业</span>
                <input v-model="basicInfoForm.relatedCompanies" maxlength="80" placeholder="多个企业可用顿号或逗号分隔" />
                <em>{{ basicInfoForm.relatedCompanies.length }}/80</em>
              </label>
              <label class="task-form-field">
                <span>薪资范围</span>
                <input v-model="basicInfoForm.salaryRange" maxlength="20" placeholder="如：10K-18K" />
              </label>
              <label class="task-form-field">
                <span>需求等级</span>
                <select v-model="basicInfoForm.demandLevel">
                  <option>高</option>
                  <option>中</option>
                  <option>低</option>
                  <option>待评估</option>
                </select>
              </label>
              <label class="task-form-field">
                <span>需求量</span>
                <input
                  v-model="basicInfoForm.demandVolume"
                  inputmode="numeric"
                  maxlength="12"
                  placeholder="请输入数字"
                  @input="normalizeDemandVolume"
                />
                <em>仅支持数字和逗号</em>
              </label>
              <label class="task-form-field">
                <span>学历要求</span>
                <select v-model="basicInfoForm.education">
                  <option>不限</option>
                  <option>中专及以上</option>
                  <option>大专及以上</option>
                  <option>本科及以上</option>
                  <option>硕士及以上</option>
                </select>
              </label>
              <label class="task-form-field">
                <span>经验要求</span>
                <select v-model="basicInfoForm.experience">
                  <option>不限</option>
                  <option>应届 / 经验不限</option>
                  <option>1年以内</option>
                  <option>1-3年</option>
                  <option>3-5年</option>
                  <option>5年以上</option>
                </select>
              </label>
            </div>
          </section>

          <section v-if="!manualJobDialogOpen" class="job-basic-form-card">
            <h3>产业链信息</h3>
            <div class="job-basic-form-grid">
              <label class="task-form-field required">
                <span>产业链名称</span>
                <input v-model="industryEntityForm.chainName" maxlength="40" placeholder="如：建筑数字化服务链" />
                <em>{{ industryEntityForm.chainName.length }}/40</em>
              </label>
              <label class="task-form-field">
                <span>定位标签</span>
                <input v-model="industryEntityForm.chainFocusTag" maxlength="30" placeholder="如：平台服务 / 场景应用" />
                <em>{{ industryEntityForm.chainFocusTag.length }}/30</em>
              </label>
              <label class="task-form-field wide">
                <span>产业链描述</span>
                <textarea v-model="industryEntityForm.chainDescription" maxlength="180" placeholder="描述该产业链的范围、价值链定位和岗位承接关系"></textarea>
                <em>{{ industryEntityForm.chainDescription.length }}/180</em>
              </label>
            </div>
          </section>

          <section v-if="!manualJobDialogOpen && industryEntityForm.entityType !== 'chain'" class="job-basic-form-card">
            <h3>产业信息</h3>
            <div class="job-basic-form-grid">
              <label class="task-form-field required">
                <span>产业名称</span>
                <input v-model="industryEntityForm.industryName" maxlength="40" placeholder="如：智能运维平台产业" />
                <em>{{ industryEntityForm.industryName.length }}/40</em>
              </label>
              <label class="task-form-field required">
                <span>所属产业链</span>
                <select v-model="industryEntityForm.industryChainId" @change="syncIndustryEntityChainSelection">
                  <option
                    v-for="chain in industryChainsForBuild"
                    :key="chain.id"
                    :value="chain.id"
                  >
                    {{ chain.name }}
                  </option>
                </select>
                <em>可选择已有链，也可直接修改上方产业链名称形成自建链</em>
              </label>
              <label class="task-form-field">
                <span>所属环节</span>
                <select v-model="industryEntityForm.industryStage">
                  <option v-for="stage in industryStageOptions" :key="stage.value" :value="stage.value">
                    {{ stage.label }}
                  </option>
                </select>
              </label>
              <label class="task-form-field wide">
                <span>产业描述</span>
                <textarea v-model="industryEntityForm.industryDescription" maxlength="180" placeholder="描述该产业的典型业务场景、岗位需求和课程支撑关系"></textarea>
                <em>{{ industryEntityForm.industryDescription.length }}/180</em>
              </label>
              <label class="task-form-field wide">
                <span>关键技术/场景</span>
                <input v-model="industryEntityForm.industryKeyFields" maxlength="80" placeholder="如：BIM协同、智慧工地、安全物联" />
                <em>{{ industryEntityForm.industryKeyFields.length }}/80</em>
              </label>
              <label class="task-form-field wide">
                <span>代表企业/需求线索</span>
                <input v-model="industryEntityForm.industryLeadSignals" maxlength="80" placeholder="如：广联达、品茗科技、平台实施岗位需求" />
                <em>{{ industryEntityForm.industryLeadSignals.length }}/80</em>
              </label>
            </div>
          </section>

          <section v-if="!manualJobDialogOpen && industryEntityForm.entityType === 'job'" class="job-basic-form-card">
            <h3>岗位描述</h3>
            <div class="job-basic-form-grid single">
              <label class="task-form-field">
                <span>职业发展路径</span>
                <textarea v-model="basicInfoForm.careerPath" maxlength="200" placeholder="请输入职业发展路径"></textarea>
                <em>{{ basicInfoForm.careerPath.length }}/200</em>
              </label>
              <label class="task-form-field">
                <span>工作内容概述</span>
                <textarea v-model="basicInfoForm.workSummary" maxlength="200" placeholder="请输入工作内容概述"></textarea>
                <em>{{ basicInfoForm.workSummary.length }}/200</em>
              </label>
              <label class="task-form-field">
                <span>任职条件</span>
                <textarea v-model="basicInfoForm.requirements" maxlength="200" placeholder="请输入任职条件"></textarea>
                <em>{{ basicInfoForm.requirements.length }}/200</em>
              </label>
            </div>
          </section>
        </div>

        <footer class="dialog-footer">
          <span class="dialog-form-tip">
            {{ manualJobDialogOpen ? (jobGroupsEnabled ? '填写岗位名称、岗位群和所属产业后即可创建，其他信息进入岗位详情继续编辑。' : '填写岗位名称后即可创建，其他信息进入岗位详情继续编辑。') : '必填项为空或职业编码格式不正确时无法保存。' }}
          </span>
          <div>
            <button class="secondary-action" @click="manualJobDialogOpen ? closeManualJobDialog() : closeBasicInfoDialog()">取消</button>
            <button
              v-if="manualJobDialogOpen"
              class="primary-action compact"
              :disabled="!basicInfoFormReady"
              @click="saveManualJob"
            >
              保存并添加岗位
            </button>
            <button
              v-else
              class="primary-action compact"
              :disabled="!basicInfoFormReady"
              @click="industryEntityForm.entityType === 'job' ? saveBasicInfo() : saveIndustryEntityInfo()"
            >
              {{ industryEntityForm.entityType === 'job' ? '保存基本信息' : '保存产业信息' }}
            </button>
          </div>
        </footer>
      </section>
    </div>

    <div
      v-if="courseDialogOpen && selectedJob"
      class="dialog-backdrop"
      @click.self="closeCourseDialog"
    >
      <section class="course-dialog" role="dialog" aria-modal="true" aria-labelledby="course-dialog-title">
        <header class="dialog-header">
          <div>
            <h2 id="course-dialog-title">增加关联课程</h2>
          </div>
          <button class="dialog-close" aria-label="关闭增加关联课程弹窗" @click="closeCourseDialog">×</button>
        </header>

        <div class="add-job-search">
          <span>⌕</span>
          <input v-model="courseSearch" placeholder="搜索课程名称或课程编码" />
        </div>

        <div class="course-candidate-list">
          <button
            v-for="course in filteredCourseCandidates"
            :key="course.id"
            :disabled="selectedJobCourseIds.includes(course.id)"
            :class="{ selected: selectedJobCourseIds.includes(course.id) }"
            @click="addSelectedJobCourse(course.id)"
          >
            <div>
              <strong>{{ course.name }}</strong>
              <span>课程编码：{{ course.code }}</span>
            </div>
            <em>{{ selectedJobCourseIds.includes(course.id) ? '已关联' : '添加' }}</em>
          </button>
        </div>

        <footer class="dialog-footer">
          <button class="secondary-action" @click="closeCourseDialog">关闭</button>
        </footer>
      </section>
    </div>

    <div
      v-if="taskDialogOpen && selectedJob"
      class="dialog-backdrop"
      @click.self="closeTaskDialog"
    >
      <section class="task-dialog" role="dialog" aria-modal="true" aria-labelledby="task-dialog-title">
        <header class="dialog-header">
          <div>
            <h2 id="task-dialog-title">{{ taskDialogMode === 'edit' ? '编辑典型工作任务' : '添加典型工作任务' }}</h2>
          </div>
          <button class="dialog-close" aria-label="关闭添加典型工作任务弹窗" @click="closeTaskDialog">×</button>
        </header>

        <div v-if="taskDialogMode === 'create'" class="template-import-strip">
          <div>
            <strong>模版导入</strong>
            <p>导入当前岗位常见任务模板后，可继续修改任务名称、任务描述与关联能力项。</p>
          </div>
          <button class="primary-action compact" @click="importTaskTemplate">模版导入</button>
        </div>

        <div class="task-dialog-body">
          <label class="task-form-field">
            <span>任务名称</span>
            <input v-model="taskForm.name" placeholder="请输入典型工作任务名称" />
          </label>

          <label class="task-form-field">
            <span>任务描述</span>
            <textarea v-model="taskForm.description" placeholder="请输入任务详情、工作流程或交付要求"></textarea>
          </label>

          <label class="task-form-field">
            <span>关联能力项</span>
            <div class="task-ability-picker">
              <label
                v-for="ability in taskAbilityOptions"
                :key="ability.name"
                class="task-ability-choice"
              >
                <input
                  type="checkbox"
                  :checked="taskForm.abilities.includes(ability.name)"
                  @change="toggleTaskAbility(ability.name)"
                />
                <span>{{ ability.name }}</span>
                <em>{{ ability.category }}</em>
              </label>
            </div>
          </label>
        </div>

        <footer class="dialog-footer">
          <button class="secondary-action" @click="closeTaskDialog">取消</button>
          <button class="primary-action compact" :disabled="!taskFormReady" @click="saveManualTask">
            保存任务
          </button>
        </footer>
      </section>
    </div>

    <div
      v-if="abilityImportDialogOpen && selectedJob"
      class="dialog-backdrop"
      @click.self="closeAbilityImportDialog"
    >
      <section class="course-dialog ability-import-dialog" role="dialog" aria-modal="true" aria-labelledby="ability-import-title">
        <header class="dialog-header">
          <div>
            <h2 id="ability-import-title">模版导入</h2>
          </div>
          <button class="dialog-close" aria-label="关闭能力项导入弹窗" @click="closeAbilityImportDialog">×</button>
        </header>

        <div class="template-import-strip">
          <div>
            <strong>批量导入岗位能力项</strong>
            <p>支持 Excel 模板下载、填写上传，并可选择按“增量添加”或“覆盖现有”方式写入当前岗位能力项。</p>
          </div>
          <button class="secondary-action" @click="downloadAbilityTemplate">下载模板</button>
        </div>

        <div class="task-dialog-body ability-import-body">
          <section class="job-basic-form-card">
            <h3>1. 上传模板</h3>
            <label class="task-form-field">
              <span>模板文件</span>
              <input
                ref="abilityImportFileInput"
                class="visually-hidden-file"
                type="file"
                accept=".xlsx,.xls,.csv"
                @change="handleAbilityImportFileChange"
              />
              <div class="ability-import-upload">
                <button class="secondary-action" type="button" @click="triggerAbilityImportFileSelect">选择文件</button>
                <p>支持 `.xlsx / .xls / .csv`，表头需包含：能力项名称、能力类别、能力项定义。</p>
              </div>
            </label>
            <p v-if="abilityImportFileName" class="selected-file-tip">已选择：{{ abilityImportFileName }}</p>
            <p v-if="abilityImportSummary" class="ability-import-summary">{{ abilityImportSummary }}</p>
            <ul v-if="abilityImportErrors.length" class="ability-import-errors">
              <li v-for="error in abilityImportErrors" :key="error">{{ error }}</li>
            </ul>
          </section>

          <section class="job-basic-form-card">
            <h3>2. 导入方式</h3>
            <div class="ability-import-mode-grid">
              <label class="ability-import-mode-card" :class="{ active: abilityImportMode === 'append' }">
                <input v-model="abilityImportMode" type="radio" value="append" />
                <div>
                  <strong>增量添加</strong>
                  <p>仅新增模板中的新能力项；若与现有能力项同名，将自动跳过，不影响原有内容。</p>
                </div>
              </label>
              <label class="ability-import-mode-card danger" :class="{ active: abilityImportMode === 'replace' }">
                <input v-model="abilityImportMode" type="radio" value="replace" />
                <div>
                  <strong>覆盖现有</strong>
                  <p>使用模板内容替换当前岗位全部能力项，请在确认模板完整后再执行。</p>
                </div>
              </label>
            </div>
          </section>
        </div>

        <footer class="dialog-footer">
          <p class="dialog-form-tip">当前岗位：{{ selectedJob.name }}</p>
          <div>
            <button class="secondary-action" @click="closeAbilityImportDialog">取消</button>
            <button class="primary-action compact" :disabled="!abilityImportReady" @click="applyAbilityImport">
              开始导入
            </button>
          </div>
        </footer>
      </section>
    </div>

    <div
      v-if="abilityEditDialogOpen && selectedJob"
      class="dialog-backdrop"
      @click.self="closeAbilityDialog"
    >
      <section class="course-dialog ability-edit-dialog" role="dialog" aria-modal="true" aria-labelledby="ability-edit-title">
        <header class="dialog-header">
          <div>
            <h2 id="ability-edit-title">编辑能力项</h2>
          </div>
          <button class="dialog-close" aria-label="关闭编辑能力项弹窗" @click="closeAbilityDialog">×</button>
        </header>

        <div class="task-dialog-body">
          <section class="job-basic-form-card">
            <div class="job-basic-form-grid single">
              <label class="task-form-field required">
                <span>能力项名称</span>
                <input v-model="abilityForm.name" maxlength="30" placeholder="请输入能力项名称" />
                <em v-if="abilityEditDuplicateName" class="field-error-text">当前岗位下已存在同名能力项，请调整名称。</em>
              </label>

              <label class="task-form-field required">
                <span>能力类别</span>
                <select v-model="abilityForm.category">
                  <option v-for="option in abilityCategoryOptions" :key="option" :value="option">{{ option }}</option>
                </select>
              </label>

              <label class="task-form-field required">
                <span>能力项定义</span>
                <textarea v-model="abilityForm.definition" maxlength="200" placeholder="请输入能力项定义"></textarea>
                <em>保存后将同步更新典型工作任务中的关联能力项名称。</em>
              </label>
            </div>
          </section>
        </div>

        <footer class="dialog-footer">
          <span class="dialog-form-tip">能力项名称、类别、定义为必填项；改名后会同步更新当前岗位任务中的关联引用。</span>
          <div>
            <button class="secondary-action" @click="closeAbilityDialog">取消</button>
            <button class="primary-action compact" :disabled="!abilityEditReady" @click="saveAbilityDialog">保存能力项</button>
          </div>
        </footer>
      </section>
    </div>

    <div
      v-if="abilityDeleteConfirmOpen"
      class="dialog-backdrop nested-dialog"
      @click.self="closeAbilityDeleteConfirm"
    >
      <section class="course-dialog confirm-dialog" role="dialog" aria-modal="true" aria-labelledby="ability-delete-confirm-title">
        <header class="dialog-header">
          <div>
            <h2 id="ability-delete-confirm-title">确认删除能力项</h2>
          </div>
          <button class="dialog-close" aria-label="关闭删除确认弹窗" @click="closeAbilityDeleteConfirm">×</button>
        </header>
        <div class="confirm-dialog-body">
          <p class="confirm-dialog-text">确认删除「{{ deletingAbilityName }}」吗？</p>
          <p class="confirm-dialog-warning">删除后数据不可恢复。</p>
        </div>
        <footer class="dialog-footer">
          <button class="secondary-action" @click="closeAbilityDeleteConfirm">取消</button>
          <button class="primary-action compact danger" @click="confirmDeleteAbility">确认删除</button>
        </footer>
      </section>
    </div>

    <div
      v-if="selectedIndustryMetricDialog"
      class="dialog-backdrop"
      @click.self="closeNationalIndustryMetricDialog"
      @keydown.esc="closeNationalIndustryMetricDialog"
    >
      <section class="industry-national-detail-dialog" role="dialog" aria-modal="true" aria-labelledby="national-industry-metric-title" tabindex="-1">
        <header class="dialog-header">
          <div>
            <h2 id="national-industry-metric-title">{{ selectedIndustryMetricDialog.label }}</h2>
            <span>{{ selectedIndustryMetricDialog.subtitle }}</span>
          </div>
          <button type="button" class="dialog-close" :aria-label="`关闭${selectedIndustryMetricDialog.label}详情`" @click="closeNationalIndustryMetricDialog">×</button>
        </header>

        <div class="industry-national-detail-body">
          <section class="industry-national-detail-hero">
            <span class="industry-national-detail-badge">{{ selectedIndustryMetricDialog.note }}</span>
            <strong>{{ selectedIndustryMetricDialog.value }}</strong>
            <p>{{ selectedIndustryMetricDialog.detail.summary }}</p>
          </section>

          <section class="portrait-dialog-section">
            <h3>统计口径</h3>
            <p>{{ selectedIndustryMetricDialog.detail.basis }}</p>
          </section>

          <section class="industry-national-detail-grid" aria-label="关键指标">
            <div v-for="item in selectedIndustryMetricDialog.detail.dimensions" :key="item.label">
              <span>{{ item.label }}</span>
              <strong>{{ item.value }}</strong>
            </div>
          </section>

          <section class="portrait-dialog-section">
            <h3>{{ selectedIndustryMetricDialog.detail.tagsTitle }}</h3>
            <div class="industry-national-detail-tags">
              <span v-for="tag in selectedIndustryMetricDialog.detail.tags" :key="tag">{{ tag }}</span>
            </div>
          </section>

          <section class="portrait-dialog-section industry-national-detail-tip-section">
            <h3>专业建设提示</h3>
            <div class="industry-national-detail-tip">
              <span class="industry-national-detail-tip-icon" aria-hidden="true">
                <img src="/figma-assets/industry-tip-lightbulb.svg" alt="" />
              </span>
              <p>{{ selectedIndustryMetricDialog.detail.action }}</p>
            </div>
          </section>
        </div>
      </section>
    </div>

    <div
      v-if="selectedPolicyItem"
      class="dialog-backdrop"
      @click.self="closePolicyDetail"
    >
      <section
        ref="policyDialogRef"
        class="policy-detail-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="policy-detail-title"
        tabindex="-1"
        @keydown="handlePolicyDialogKeydown"
      >
        <header class="dialog-header">
          <div>
            <h2 id="policy-detail-title">{{ selectedPolicyTitle }}</h2>
          </div>
          <button
            ref="policyDialogCloseRef"
            type="button"
            class="dialog-close"
            aria-label="关闭政策详情"
            @click="closePolicyDetail"
          >×</button>
        </header>

        <div class="policy-detail-body">
          <section class="policy-detail-summary">
            <div class="policy-summary-topline">
              <span class="policy-level" :class="selectedPolicyItem.tag">{{ selectedPolicyItem.level }}</span>
              <strong>{{ selectedPolicyItem.date }}</strong>
              <em>{{ selectedPolicyItem.agency || selectedPolicyItem.source }}</em>
              <a class="policy-source-link" :href="selectedPolicyItem.url" target="_blank" rel="noopener">原始地址 ↗</a>
            </div>
            <div class="policy-summary-callout">
              <span class="policy-callout-icon">AI</span>
              <p>{{ selectedPolicyItem.summary || selectedPolicyItem.desc }}</p>
            </div>
            <dl class="policy-source-grid">
              <div>
                <dt>政策来源</dt>
                <dd>{{ selectedPolicyItem.source || selectedPolicyItem.agency }}</dd>
              </div>
              <div>
                <dt>发布时间</dt>
                <dd>{{ selectedPolicyItem.publishDate || selectedPolicyItem.date }}</dd>
              </div>
            </dl>
          </section>

          <section class="portrait-dialog-section policy-dialog-section">
            <h3 class="policy-section-title"><span class="policy-section-index">1</span>政策总结</h3>
            <div class="policy-copy-block">
              <p v-for="paragraph in policySummaryParagraphs(selectedPolicyItem)" :key="paragraph">{{ paragraph }}</p>
            </div>
          </section>

          <section class="portrait-dialog-section policy-dialog-section">
            <h3 class="policy-section-title"><span class="policy-section-index">2</span>对专业建设的影响</h3>
            <div class="policy-copy-block">
              <p v-for="paragraph in policyImpactParagraphs(selectedPolicyItem)" :key="paragraph">{{ paragraph }}</p>
            </div>
          </section>
        </div>
      </section>
    </div>

    <div
      v-if="selectedPortraitJobId && selectedPortraitJobDetail"
      class="dialog-backdrop"
      @click.self="closePortraitJobDialog"
    >
      <section class="portrait-detail-dialog" :inert="(portraitCompetencyDialogJobId || portraitRawJobsDialogOpen) ? true : undefined" :aria-hidden="(portraitCompetencyDialogJobId || portraitRawJobsDialogOpen) ? 'true' : undefined" role="dialog" aria-modal="true" aria-labelledby="portrait-job-title">
        <header class="dialog-header portrait-dialog-header">
          <div class="portrait-title-row">
            <h2 id="portrait-job-title">{{ selectedPortraitJobDetail.name }}</h2>
            <p class="portrait-data-source">数据依据：岗位画像测算</p>
          </div>
          <button type="button" class="dialog-close" aria-label="关闭岗位详情" @click="closePortraitJobDialog">×</button>
        </header>

        <div class="portrait-detail-body">
          <section class="portrait-summary-block">
            <dl class="portrait-metrics-grid">
              <div class="portrait-salary-metric">
                <dt>薪资水平</dt>
                <dd>{{ selectedPortraitJobDetail.salary }}<small>{{ selectedPortraitJobDetail.salaryUnit }}</small></dd>
              </div>
              <div>
                <dt>经验要求</dt>
                <dd>{{ selectedPortraitJobDetail.experience }}</dd>
              </div>
              <div>
                <dt>学历要求</dt>
                <dd>{{ selectedPortraitJobDetail.education }}</dd>
              </div>
              <div>
                <dt>岗位等级</dt>
                <dd>{{ selectedPortraitJobDetail.level || '暂无数据' }}</dd>
              </div>
            </dl>
            <p>{{ selectedPortraitJobDetail.summary }}</p>
            <div class="portrait-context-row">
              <p v-if="jobGroupsEnabled" class="portrait-group-context">所属岗位群：{{ selectedPortraitJobGroup }}</p>
              <span v-else></span>
              <button type="button" class="portrait-raw-jd-link" @click="openPortraitRawJobsDialog">查看原始招聘数据 <span aria-hidden="true">›</span></button>
            </div>
          </section>

          <section class="portrait-dialog-section">
            <div class="portrait-section-heading-row">
              <h3>岗位能力三维分析</h3>
              <button type="button" class="portrait-graph-link" @click="openPortraitCompetencyMap(selectedPortraitJobDetail.id)">查看岗位能力图谱 <span aria-hidden="true">›</span></button>
            </div>
            <div class="portrait-ability-grid">
              <article
                v-for="group in selectedPortraitJobDetail.abilityGroups"
                :key="group.key"
                :class="`ability-${group.key}`"
              >
                <header>
                  <span><i class="portrait-ability-icon" aria-hidden="true"><svg viewBox="0 0 16 16" fill="none"><path :d="group.key === 'knowledge' ? 'M3 2.5h7l3 3v8H3z M10 2.5v3h3 M5.5 8h5 M5.5 10.5h5' : group.key === 'skill' ? 'M3 5h10v8H3z M5.5 5V3h5v2 M3 8h10 M7 7v3h2V7' : 'M8 2l5 2v4c0 2.5-2.5 4.5-5 6-2.5-1.5-5-3.5-5-6V4z M5.5 8l1.5 1.5 3-3'" stroke="currentColor" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round"/></svg></i>{{ group.label }}</span>
                  <em>{{ group.items.length }}项</em>
                </header>
                <p v-for="item in group.items.slice(0, 2)" :key="item">{{ item }}</p>
              </article>
            </div>
          </section>

          <section class="portrait-dialog-section">
            <h3>典型工作任务</h3>
            <div class="portrait-task-grid">
              <article v-for="(task, index) in selectedPortraitTaskCards" :key="task.name" class="portrait-task-card">
                <span class="portrait-task-index">{{ String(index + 1).padStart(2, '0') }} ·</span>
                <strong>{{ task.name }}</strong>
              </article>
            </div>
          </section>

          <section class="portrait-dialog-section" data-portrait-major-matching @click="portraitMajorMatching.handleClick($event)" v-html="portraitMajorMatching.render(selectedPortraitJobDetail.name, 'all', selectedPortraitJobDetail.id)"></section>

          <section class="portrait-dialog-section" data-portrait-recommended-courses v-html="portraitRecommendedCourses.render(selectedPortraitJobId)"></section>

          <section class="portrait-dialog-section" data-portrait-job-distribution @click="portraitJobDistribution.handleClick($event)" v-html="portraitJobDistribution.render(selectedPortraitJobDetail.name)"></section>

          <section class="portrait-dialog-section" data-portrait-hot-regions v-html="portraitJobDistribution.renderHotRegions(selectedPortraitJobDetail.name)"></section>
        </div>
      </section>
    </div>

    <div v-if="portraitRawJobsDialogOpen && selectedPortraitJobDetail && portraitRawJobsPayload" class="dialog-backdrop nested-dialog portrait-raw-jd-backdrop" @click.self="closePortraitRawJobsDialog" @keydown.esc.stop.prevent="closePortraitRawJobsDialog">
      <section class="portrait-raw-jd-dialog" role="dialog" aria-modal="true" aria-labelledby="portrait-raw-jd-title">
        <header class="dialog-header portrait-raw-jd-header">
          <div>
            <h2 id="portrait-raw-jd-title">{{ selectedPortraitJobDetail.name }} · 原始招聘数据抽查</h2>
            <p class="portrait-raw-jd-sub">区分展示招聘原文信息与 AI 归纳内容，支持按样本条目回溯核验。</p>
          </div>
          <button type="button" class="dialog-close" aria-label="关闭原始招聘数据" @click="closePortraitRawJobsDialog">×</button>
        </header>
        <div class="portrait-raw-jd-meta">
          <span><strong>数据周期：</strong>{{ portraitRawJobsPayload.meta.period }}</span>
          <span><strong>样本范围：</strong>{{ portraitRawJobsPayload.meta.scope }}</span>
          <span><strong>招聘信息来源：</strong>{{ portraitRawJobsPayload.meta.sources }}</span>
          <span><strong>抽查条数：</strong>{{ portraitRawJobsPayload.samples.length }} 条</span>
        </div>
        <div class="portrait-raw-jd-toolbar">
          <div class="raw-jd-mode-group" role="group" aria-label="内容展示模式">
            <button type="button" :class="{ active: portraitRawJobsMode === 'compare' }" @click="portraitRawJobsMode = 'compare'">对照视图（原文 + AI 归纳）</button>
            <button type="button" :class="{ active: portraitRawJobsMode === 'raw' }" @click="portraitRawJobsMode = 'raw'">仅看招聘原文</button>
          </div>
          <div class="raw-jd-source-group" role="group" aria-label="招聘来源筛选">
            <button
              v-for="src in portraitRawJobsPayload.sources"
              :key="src"
              type="button"
              :class="{ active: portraitRawJobsSource === src }"
              @click="portraitRawJobsSource = src"
            >{{ src }}</button>
          </div>
        </div>
        <div class="portrait-raw-jd-body">
          <article v-for="item in filteredPortraitRawJobs" :key="item.sampleId" class="raw-jd-card">
            <header class="raw-jd-card-head">
              <div class="raw-jd-card-title">
                <span class="raw-jd-id">{{ item.sampleId }}</span>
                <h4>{{ item.title }}</h4>
                <span class="raw-jd-source">{{ item.source }}</span>
              </div>
              <div class="raw-jd-card-meta">
                <span>{{ item.company }}</span>
                <span>{{ item.city }}</span>
                <strong>{{ item.salary }}</strong>
                <span>{{ item.experience }}</span>
                <span>{{ item.education }}</span>
                <time>发布：{{ item.publishDate }}</time>
              </div>
            </header>
            <div class="raw-jd-split" :class="{ 'raw-only': portraitRawJobsMode === 'raw' }">
              <section class="raw-jd-pane pane-raw">
                <div class="raw-jd-pane-head">
                  <span class="raw-jd-badge raw">招聘原文</span>
                  <small>未改写原始职位描述摘录</small>
                </div>
                <h5>岗位职责</h5>
                <ul>
                  <li v-for="line in item.rawResponsibilities" :key="line">{{ line }}</li>
                </ul>
                <h5>任职要求</h5>
                <ul>
                  <li v-for="line in item.rawRequirements" :key="line">{{ line }}</li>
                </ul>
              </section>
              <section v-if="portraitRawJobsMode === 'compare'" class="raw-jd-pane pane-ai">
                <div class="raw-jd-pane-head">
                  <span class="raw-jd-badge ai">AI 归纳</span>
                  <small>映射至当前岗位画像维度</small>
                </div>
                <p class="raw-jd-ai-summary">{{ item.aiSummary }}</p>
                <h5>抽取能力与任务标签</h5>
                <div class="raw-jd-tags">
                  <span v-for="tag in item.aiMappedAbilities" :key="tag">{{ tag }}</span>
                </div>
              </section>
            </div>
          </article>
          <p v-if="!filteredPortraitRawJobs.length" class="raw-jd-empty">当前来源渠道暂无抽查记录，请切换“全部”查看。</p>
        </div>
      </section>
    </div>

    <div v-if="portraitCompetencyDialogJobId" class="dialog-backdrop nested-dialog competency-dialog-backdrop" @click.self="closePortraitCompetencyMap" @keydown="handlePortraitCompetencyDialogKeydown">
  <section ref="portraitCompetencyContainer" role="dialog" aria-modal="true" aria-labelledby="portrait-competency-title"
    class="competency-map-page-shell competency-map-explorer competency-map-dialog"
    :class="[`theme-${portraitCompetencyTheme}`, { 'is-compact': portraitCompetencyCompactMode }]"
  >
    <div class="competency-map-page-layout">
      <section class="competency-map-main-panel">
        <section class="competency-map-viewport">
          <div class="competency-map-toolbar" aria-label="图谱显示控制">
            <h1 id="portrait-competency-title" class="competency-canvas-title">{{ portraitCompetencyJobDetail.name }}-岗位能力图谱</h1>
            <div class="competency-map-controls">
              <button type="button" class="competency-export-button" aria-label="导出完整岗位能力图谱为 PNG 图片" :disabled="portraitCompetencyExporting" :aria-busy="portraitCompetencyExporting" @click="exportPortraitCompetencyMap">
                {{ portraitCompetencyExporting ? '导出中…' : '导出图谱' }}
              </button>
              <button v-if="portraitCompetencyDialogJobId" type="button" class="competency-dialog-close" aria-label="关闭岗位能力图谱" @click="closePortraitCompetencyMap">×</button>
            </div>
          </div>
          <p class="competency-export-status" role="status" aria-live="polite">{{ portraitCompetencyExportStatus }}</p>
          <div class="competency-map-utility-row">
            <div class="competency-search-host" v-html="portraitCompetencyState.renderSearch()"></div>
          </div>
          <div class="competency-map-scroll" role="region" aria-label="岗位能力图谱画布，可左右滚动" tabindex="0">
            <section class="competency-map-board">
              <div @click="handlePortraitCompetencyGraphClick" v-html="portraitCompetencyState.renderGraph(portraitCompetencyGraph)"></div>
            </section>
          </div>
          <div class="competency-display-controls">
            <div class="competency-theme-segment" aria-label="图谱配色">
              <button type="button" :class="{ active: portraitCompetencyTheme === 'light' }" :aria-pressed="portraitCompetencyTheme === 'light'" @click="portraitCompetencyTheme = 'light'"><span aria-hidden="true">☼</span> 浅色</button>
              <button type="button" :class="{ active: portraitCompetencyTheme === 'dark' }" :aria-pressed="portraitCompetencyTheme === 'dark'" @click="portraitCompetencyTheme = 'dark'"><span aria-hidden="true">☾</span> 深色</button>
            </div>
            <button type="button" class="competency-compact-switch" role="switch" :aria-checked="portraitCompetencyCompactMode" @click="portraitCompetencyCompactMode = !portraitCompetencyCompactMode"><span>简约模式</span><i aria-hidden="true"></i></button>
            <div class="competency-node-legend" aria-label="能力项类型">
              <span class="ability-type-knowledge"><i></i>知识</span>
              <span class="ability-type-skill"><i></i>技能</span>
              <span class="ability-type-quality"><i></i>素养</span>
            </div>
          </div>
        </section>
      </section>
    </div>

  </section>

    </div>

    <div
      v-if="selectedCertificateDetail"
      class="dialog-backdrop nested-dialog"
      @click.self="closeCertificateDialog"
    >
      <section class="certificate-detail-dialog" role="dialog" aria-modal="true" aria-labelledby="certificate-title">
        <header class="dialog-header">
          <div>
            <span>推荐职业资格证书</span>
            <h2 id="certificate-title">{{ selectedCertificateDetail.name }}</h2>
          </div>
          <button class="dialog-close" aria-label="关闭证书详情" @click="closeCertificateDialog">×</button>
        </header>

        <div class="certificate-detail-body">
          <section class="certificate-hero">
            <div class="certificate-medal">♙</div>
            <div>
              <h3>{{ selectedCertificateDetail.level }}</h3>
              <span>{{ selectedCertificateDetail.category }}</span>
            </div>
            <p>{{ selectedCertificateDetail.summary }}</p>
            <div class="portrait-modal-tags certificate-tags">
              <span v-for="tag in selectedCertificateDetail.tags" :key="tag">{{ tag }}</span>
            </div>
          </section>

          <section class="certificate-info-grid">
            <div><span>颁发机构</span><strong>{{ selectedCertificateDetail.issuer }}</strong></div>
            <div><span>有效期</span><strong>{{ selectedCertificateDetail.validPeriod }}</strong></div>
            <div><span>通过率</span><strong>{{ selectedCertificateDetail.passRate }}</strong></div>
            <div><span>薪资加成</span><strong>{{ selectedCertificateDetail.salaryBoost }}</strong></div>
            <div class="wide"><span>报考条件</span><strong>{{ selectedCertificateDetail.requirements }}</strong></div>
          </section>

          <section class="portrait-dialog-section">
            <h3>考试科目</h3>
            <div class="certificate-exam-list">
              <span v-for="item in selectedCertificateDetail.examItems" :key="item">✓ {{ item }}</span>
            </div>
          </section>

          <section class="portrait-dialog-section">
            <h3>适用岗位</h3>
            <div class="portrait-major-row">
              <span v-for="job in selectedCertificateDetail.fitJobs" :key="job">{{ job }}</span>
            </div>
          </section>
        </div>
      </section>
    </div>

    <div
      v-if="selectedCompanyDetail"
      class="dialog-backdrop nested-dialog"
      @click.self="closeCompanyDialog"
    >
      <section class="company-detail-dialog" role="dialog" aria-modal="true" aria-labelledby="company-title">
        <header class="dialog-header">
          <div>
            <span>相关企业</span>
            <h2 id="company-title">{{ selectedCompanyDetail.name }}</h2>
          </div>
          <button class="dialog-close" aria-label="关闭企业详情" @click="closeCompanyDialog">×</button>
        </header>

        <div class="company-detail-body">
          <section class="company-overview">
            <h3>{{ selectedCompanyDetail.fullName }}</h3>
            <div class="portrait-modal-tags company-tags">
              <span v-for="tag in selectedCompanyDetail.tags" :key="tag">{{ tag }}</span>
            </div>
            <p>{{ selectedCompanyDetail.summary }}</p>
          </section>

          <section class="company-info-grid">
            <div v-for="field in selectedCompanyDetail.fields" :key="field.label">
              <span>{{ field.label }}</span>
              <strong>{{ field.value }}</strong>
            </div>
          </section>

          <section class="portrait-dialog-section">
            <h3>核心产品</h3>
            <div class="portrait-major-row">
              <span v-for="product in selectedCompanyDetail.products" :key="product">{{ product }}</span>
            </div>
          </section>

          <section class="portrait-dialog-section">
            <h3>技术方向</h3>
            <div class="portrait-major-row green">
              <span v-for="direction in selectedCompanyDetail.directions" :key="direction">{{ direction }}</span>
            </div>
          </section>

          <section class="portrait-dialog-section">
            <h3>主要招聘岗位</h3>
            <div class="portrait-major-row muted">
              <span v-for="job in selectedCompanyDetail.jobs" :key="job">{{ job }}</span>
            </div>
          </section>

          <section class="portrait-dialog-section">
            <h3>校企合作</h3>
            <div class="company-cooperation-grid">
              <div v-for="item in selectedCompanyDetail.cooperation" :key="item.label">
                <span>{{ item.label }}</span>
                <strong>{{ item.value }}</strong>
              </div>
            </div>
          </section>
        </div>
      </section>
    </div>
  </main>
</template>
