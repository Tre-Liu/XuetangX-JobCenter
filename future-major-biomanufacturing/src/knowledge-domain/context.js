// Build the graph for the Inner Mongolia University biomanufacturing programme.
;(function (root) {
  function build(url, {catalogAvailable = true, selection = 'all', majorName = '', schoolName = ''} = {}) {
    const params = url.searchParams
    const bio = root.KnowledgeDomainBioCurriculum
    const canonical = name => String(name || '').trim().replace(/专业$/, '')
    const major = String(majorName || '').trim() || params.get('majorName')?.trim() || (bio?.majorName || '生物制造专业')
    const school = String(schoolName || '').trim() || params.get('schoolId') || params.get('schoolName') || (bio?.schoolName || '内蒙古大学')
    const workspace = params.get('workspaceId') || params.get('projectId') || ''
    const id = params.get('majorId') || params.get('majorCode') || ''
    const scope = JSON.stringify([url.pathname.replace(/(?:\/index\.html|\/)$/, ''), school, workspace, id, canonical(major)])
    const bioCatalogue = Boolean(bio) && !workspace && (!school || school === bio.schoolName) &&
      (!id || id === bio.majorCode) && canonical(major) === canonical(bio.majorName)
    const courses = []
    const materials = []
    let plan = bioCatalogue && bio.plan ? {name: bio.plan.name, text: bio.plan.text} : null
    let revision
    let relationSeeds = []
    let suggestedGoals
    if (bioCatalogue && catalogAvailable) {
      if (selection === 'knowledge-domain') {
        courses.push(...bio.courses.map(course => ({...course})))
        revision = bio.revision
        relationSeeds = bio.relationSeeds || []
        suggestedGoals = bio.suggestedGoals
      } else {
        courses.push(...(bio.catalogueCourses || bio.courses).map(({id, name, type, semester, isCore}) => ({
          id,
          name,
          semester,
          isCore: isCore === true || type?.includes('专业核心') === true,
        })))
      }
    }
    return {major, scope, ownCatalogue: bioCatalogue, courses, materials, plan, curriculumRevision: revision, relationSeeds,
      suggestedGoals: revision ? suggestedGoals : undefined}
  }
  root.KnowledgeDomainContext = {build}
})(globalThis)
