export type KnowledgePointDomains = Record<number, string[]>

export interface KnowledgeSection {
  name: string
  points: string[]
  pointDomains?: KnowledgePointDomains
  source?: string
  evidence?: string
  pointSources?: {source: string; evidence?: string; fileName?: string}[]
}

export type KnowledgeUnit =
  | {name: string; source?: string; curriculumUnitIndex?: number; sections: KnowledgeSection[]; points?: never}
  | {name: string; source?: string; points: string[]; pointDomains?: KnowledgePointDomains; sections?: never}

export interface KnowledgeCourse {
  id: string
  name: string
  isCore?: boolean
  source?: string
  topics?: KnowledgeUnit[]
}

export interface KnowledgeRelationSeed {
  from: [courseId: string, pointName: string]
  to: [courseId: string, pointName: string]
  label: string
  reason: string
}

export interface KnowledgeGenerationInput {
  major: string
  courses?: KnowledgeCourse[]
  attachments?: {name: string; text: string}[]
  requirements?: string
  curriculumRevision?: string
  relationSeeds?: KnowledgeRelationSeed[]
}

export type KnowledgeLeafPath = [course: number, unit: number, section: number | null, point: number]

export interface KnowledgeGraph {
  major: string
  mode: 'local' | 'ai'
  modeLabel: string
  notice: string
  requirements: string
  courses: (KnowledgeCourse & {source: string; topics: KnowledgeUnit[]})[]
  sources: {kind: string; name: string}[]
  unusedMaterials?: {name: string; reason: string}[]
  curriculumRevision?: string
  relations?: {from: KnowledgeLeafPath; to: KnowledgeLeafPath; label: string; reason: string}[]
}

export type KnowledgeIncrementalScope = 'append' | 'adjust'

export interface KnowledgeIncrementalAddPointItem {
  id: string
  type: 'add-point'
  courseIndex: number
  courseName: string
  domainKey: string
  domainName: string
  unitIndex: number | null
  unitName: string
  sectionIndex: number | null
  sectionName: string
  pointName: string
  description: string
  sourceLabel: string
  fileName?: string
}

export interface KnowledgeIncrementalOptimizeNodeItem {
  id: string
  type: 'optimize-node'
  kind: 'rename' | 'merge'
  courseIndex: number
  courseName: string
  domainName: string
  unitName: string
  sectionName: string
  path?: KnowledgeLeafPath
  targetPath?: KnowledgeLeafPath
  sourcePath?: KnowledgeLeafPath
  beforeName?: string
  beforeNames?: [string, string]
  afterName: string
  reason: string
}

export interface KnowledgeIncrementalAddRelationItem {
  id: string
  type: 'add-relation'
  fromAddId?: string
  fromPath?: KnowledgeLeafPath
  fromCourseIndex: number
  fromCourseName: string
  fromPointName: string
  toAddId?: string
  toPath?: KnowledgeLeafPath
  toCourseIndex: number
  toCourseName: string
  toPointName: string
  label: string
  reason: string
}

export type KnowledgeIncrementalDiffItem =
  | KnowledgeIncrementalAddPointItem
  | KnowledgeIncrementalOptimizeNodeItem
  | KnowledgeIncrementalAddRelationItem

export interface KnowledgeIncrementalDiff {
  major: string
  scope: KnowledgeIncrementalScope
  requirements: string
  fileNames: string[]
  items: KnowledgeIncrementalDiffItem[]
  counts: {
    addPoint: number
    optimizeNode: number
    addRelation: number
  }
}

declare global {
  var KnowledgeDomainModel: {
    generate(input: KnowledgeGenerationInput, options?: {
      signal?: AbortSignal
      onProgress?: (state: {completed: number; total: number; message: string}) => void
    }): Promise<KnowledgeGraph>
    generateIncremental(currentGraph: KnowledgeGraph, input?: {
      scope?: KnowledgeIncrementalScope
      requirements?: string
      userFiles?: {name: string; text: string}[]
      atlas?: unknown
    }, options?: {
      signal?: AbortSignal
      onProgress?: (state: {completed: number; total: number; message: string}) => void
      delayMs?: number
    }): Promise<KnowledgeIncrementalDiff>
    applyIncrementalDiff(currentGraph: KnowledgeGraph, diff: KnowledgeIncrementalDiff, selectedIds?: string[]): {
      graph: KnowledgeGraph
      summary: {
        addedPoints: number
        optimizedNodes: number
        mergedNodes: number
        addedRelations: number
        totalApplied: number
      }
    }
    fromCurriculum(input: KnowledgeGenerationInput): KnowledgeGraph | null
    previousRevision(revision?: string): string
    upgradeCurriculum(previous: KnowledgeGraph, input: KnowledgeGenerationInput): KnowledgeGraph | null
  }
}
