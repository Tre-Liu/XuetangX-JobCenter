import {json, readGraphJson, generateGraphResponse} from './structured-graph-api.js'
import '../quality-goal/model.js'

const {instructions,format,generated} = globalThis.QualityGoalModel
const text = (value,max) => typeof value === 'string' && value.length <= max

export async function handleQualityGoalRequest(request, env = {}, fetchImpl = globalThis.fetch) {
  if (request.method !== 'POST') return json({error:'method-not-allowed'},405,{allow:'POST'})
  const parsed = await readGraphJson(request, 200 * 1024)
  if (parsed.response) return parsed.response
  const {major,focus,scale,sources} = parsed.data || {}
  if (!text(major,180) || !major.trim() || !text(focus,3000) ||
      !['lite','standard','detailed'].includes(scale) || !Array.isArray(sources) || !sources.length || sources.length>9 ||
      !sources.every(item => text(item?.name,180) && text(item.text,6000) && item.text.trim())) return json({error:'invalid-input'},400)
  const model = env.QUALITY_GOAL_MODEL || env.AI_SUMMARY_MODEL || 'gpt-5.4-mini'
  return generateGraphResponse({
    request,env,fetchImpl,model,instructions,format,data:{major,focus,scale,sources},
    prepare(output) {
      try { return {major,model,goals:generated(output)} } catch { return null }
    },
  })
}
