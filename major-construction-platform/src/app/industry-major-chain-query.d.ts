import type {
  IndustryChainRecord,
  IndustryMajorChainDataset,
  IndustryMajorChainRelation,
  IndustryMajorRecord,
  IndustryMajorUiLevel,
} from './industry-major-chain-types'

export type IndustryMajorProfile = {
  major: IndustryMajorRecord
  relations: IndustryMajorChainRelation[]
  chains: IndustryChainRecord[]
}

export type IndustryResearchStoredStateInput = {
  disabledJobIds?: string[]
  matchingMode?: string
  initialized?: boolean
  selectedChainIds?: string[]
  manualChainIds?: string[]
  officialMajors?: NonNullable<IndustryResearchStoredStateInput['officialMajor']>[]
  officialMajor?: {
    level: IndustryMajorUiLevel
    sourceLevel?: string
    code: string
    name?: string
  } | null
}

export type SanitizedIndustryResearchStoredState = {
  matchingMode?: string
  matchedJobs?: import('../data/major-job-matching').MajorMatchedJob[]
  initialized: boolean
  selectedChainIds: string[]
}

export function buildIndustryMajorKey(sourceLevel: string, code: string): string
export function filterIndustryMajors(
  data: IndustryMajorChainDataset,
  uiLevel: IndustryMajorUiLevel,
  keyword?: string,
): IndustryMajorRecord[]
export function getIndustryMajorProfile(
  data: IndustryMajorChainDataset,
  sourceLevel: string,
  code: string,
): IndustryMajorProfile | null
export function sanitizeIndustryResearchStoredState(
  data: IndustryMajorChainDataset,
  storedState: IndustryResearchStoredStateInput,
): SanitizedIndustryResearchStoredState
