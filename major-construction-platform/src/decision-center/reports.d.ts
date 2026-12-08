export interface DecisionReportRequirement {
  code: string
  text: string
  children: string[]
}

export interface DecisionReportContext {
  name: string
  version: string
  goals: string[]
  requirements: DecisionReportRequirement[]
  courses: string[][]
  goalMatrix: Array<{ code: string; goals: number[] }>
}
