export interface DecisionAttainmentRequirement {
  code: string
  text: string
  children?: string[]
}

export interface DecisionAttainmentPlan {
  majorName?: string
  version: string
  requirementCount: number
  requirementCodes: string[]
  requirements?: DecisionAttainmentRequirement[]
  courseCount: number
  courses?: unknown[]
  hasWeights?: boolean
}

export interface DecisionAttainmentNavigation {
  section: 'requirements' | 'courses' | 'weights'
}
