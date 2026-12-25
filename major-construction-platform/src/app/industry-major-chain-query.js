import '../data/major-job-matching.js'
import '../data/industry-major-selection.js'
import { normalizeIndustryState } from '../../../packages/data-access/industry-state.mjs'
const normalizeCode = (value) => {
  const text = String(value ?? '').trim().toUpperCase()
  const match = text.match(/^(\d+)([A-Z]*)$/)
  return match ? `${match[1].padStart(6, '0')}${match[2]}` : text
}

export const buildIndustryMajorKey = (sourceLevel, code) =>
  `${String(sourceLevel).trim()}:${normalizeCode(code)}`

export const filterIndustryMajors = (data, uiLevel, keyword = '') => {
  const normalizedKeyword = String(keyword).trim().toLowerCase()
  return data.majors.filter((major) =>
    major.uiLevel === uiLevel
    && (!normalizedKeyword
      || major.code.toLowerCase().includes(normalizedKeyword)
      || major.name.toLowerCase().includes(normalizedKeyword))
  )
}

export const getIndustryMajorProfile = (data, sourceLevel, code) => {
  const key = buildIndustryMajorKey(sourceLevel, code)
  const major = data.majors.find((item) => item.key === key)
  if (!major) return null
  const relations = Array.from(data.relations)
    .filter((relation) => relation.majorKey === key)
    .sort((first, second) => first.order - second.order)
  const chainIds = new Set(relations.map((relation) => relation.chainId))
  const chains = Array.from(data.chains).filter((chain) => chainIds.has(chain.id))
  return { major, relations, chains }
}

const emptySanitizedStoredState = () => ({
  initialized: false,
  selectedChainIds: [],
})

export const sanitizeIndustryResearchStoredState = (data, storedState) => {
  if (!storedState || typeof storedState !== 'object' || storedState.initialized !== true) {
    return emptySanitizedStoredState()
  }

  const state = normalizeIndustryState(storedState, data)
  if (state.matchingMode === 'job-name') {
    const disabledJobIds = new Set(state.disabledJobIds)
    const matchedJobs = state.matchedJobs.map(job => ({ ...job, enabled: !disabledJobIds.has(job.id) }))
    return { initialized: state.initialized, selectedChainIds: [], matchingMode: 'job-name', matchedJobs }
  }
  if (state.matchingMode === 'school-data') {
    return {
      initialized: state.initialized,
      matchingMode: 'school-data',
      selectedChainIds: state.schoolChainIds,
    }
  }
  return {
    initialized: state.initialized,
    selectedChainIds: state.selectedChainIds,
  }
}
