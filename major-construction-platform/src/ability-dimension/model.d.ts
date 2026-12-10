export {}
declare global {
  var AbilityDimensionModel: {
    context(
      url: URL,
      options?: {catalogAvailable?: boolean; majorName?: string; schoolName?: string},
    ): {major: string; scope: string; skills: string[]; courses: string[]}
  }
}
