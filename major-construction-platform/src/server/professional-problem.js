import {json, readGraphJson, generateGraphResponse} from './structured-graph-api.js'
import '../professional-problem/model.js'

const {instructions,format,generated} = globalThis.ProfessionalProblemModel
const text = (value,max) => typeof value === 'string' && value.length <= max

export async function handleProfessionalProblemRequest(request, env = {}, fetchImpl = globalThis.fetch) {
  if (request.method !== 'POST') return json({error:'method-not-allowed'},405,{allow:'POST'})
  const parsed = await readGraphJson(request, 200 * 1024)
  if (parsed.response) return parsed.response
  const {major,focus,scale,sources} = parsed.data || {}
  if (!text(major,180) || !major.trim() || !text(focus,3000) ||
      !['lite','standard','detailed'].includes(scale) || !Array.isArray(sources) || !sources.length || sources.length>9 ||
      !sources.every(s => text(s?.name,180) && s.name.trim() && text(s.text,6000) && s.text.trim())) return json({error:'invalid-input'},400)
  const model = env.PROFESSIONAL_PROBLEM_MODEL || env.AI_SUMMARY_MODEL || 'gpt-5.4-mini'
  return generateGraphResponse({
    request,env,fetchImpl,model,instructions,format,data:{major,focus,scale,sources},
    prepare(output) {
      try { return {major,model,problems:generated(output)} } catch { return null }
    },
  })
}
