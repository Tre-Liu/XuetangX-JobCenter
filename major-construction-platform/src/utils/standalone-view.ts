export const buildStandaloneViewUrl = (
  view: string,
  extraParams: Record<string, string> = {}
) => {
  if (typeof window === 'undefined') {
    const query = new URLSearchParams({ view, ...extraParams })
    return `?${query.toString()}`
  }

  const url = new URL('./index.html', window.location.href)
  const current = new URLSearchParams(window.location.search)
  if (view === 'results-portal' || current.get('view') === 'results-portal' && !view) {
    for (const field of ['schoolId', 'schoolName', 'workspaceId', 'projectId', 'majorId', 'majorCode', 'majorName']) {
      const value = current.get(field)
      if (value) url.searchParams.set(field, value)
    }
  }
  url.searchParams.set('view', view)
  Object.entries(extraParams).forEach(([key, value]) => {
    url.searchParams.set(key, value)
  })
  return url.toString()
}

export const openStandaloneView = (urlString: string) => {
  if (typeof window === 'undefined') return
  const opened = window.open(urlString, '_blank')
  if (opened) {
    opened.opener = null
    return
  }
  window.location.href = urlString
}
