export interface DecisionAttainmentPlan {
  version: string
  requirementCount: number
  requirementCodes: string[]
  courseCount: number
  hasWeights?: boolean
}

export interface DecisionAttainmentNavigation {
  section: 'requirements' | 'courses' | 'weights'
}
