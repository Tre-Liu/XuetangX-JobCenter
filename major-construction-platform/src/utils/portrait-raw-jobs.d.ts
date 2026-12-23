export interface PortraitRawJobSample {
  sampleId: string
  title: string
  company: string
  city: string
  salary: string
  experience: string
  education: string
  source: string
  publishDate: string
  rawResponsibilities: string[]
  rawRequirements: string[]
  aiSummary: string
  aiMappedAbilities: string[]
}

export interface PortraitRawJobsPayload {
  meta: {
    period: string
    scope: string
    sources: string
  }
  sources: string[]
  totalSampleCount: string
  samples: PortraitRawJobSample[]
}

export interface PortraitRawJobsApi {
  META: PortraitRawJobsPayload['meta']
  SOURCES: string[]
  getPortraitRawJobsData(job: Record<string, unknown>): PortraitRawJobsPayload
  renderPortraitRawJobsBodyHtml(data: PortraitRawJobsPayload, options?: { mode?: 'compare' | 'raw'; source?: string }): string
  renderPortraitRawJobsDialogHtml(job: Record<string, unknown>, options?: { mode?: 'compare' | 'raw'; source?: string }): string
}
