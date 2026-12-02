import {json, readGraphJson, generateGraphResponse} from './structured-graph-api.js'
import '../ability-dimension/model.js'
const graph = globalThis.AbilityDimensionModel
const {instructions, format} = graph
const text = (value, max) => typeof value === 'string' && value.length <= max
const labels = value => Array.isArray(value) && value.length <= 250 && value.every(item => text(item, 240))
export async function handleAbilityDimensionRequest(request, env = {}, fetchImpl = globalThis.fetch) {
  if (request.method !== 'POST') return json({error:'method-not-allowed'},405,{allow:'POST'})
  const parsed = await readGraphJson(request, 240 * 1024)
  if (parsed.response) return parsed.response
  const input = parsed.data
  if (!text(input?.major,180) || !input.major.trim() || !text(input.focus,3000) ||
      !labels(input.skills) || !labels(input.courses)) return json({error:'invalid-input'},400)
  const {major, focus, skills, courses, materials = [], scale} = input
  if (!Array.isArray(materials) || materials.length > 6 ||
      !materials.every(item => text(item?.name,180) && text(item.text,6000)) ||
      (scale !== undefined && !['lite','standard','detailed'].includes(scale))) return json({error:'invalid-input'},400)
  const maxDepth = scale === 'lite' ? 3 : scale === 'detailed' ? graph.levels.length : 5
  const model = env.ABILITY_DIMENSION_MODEL || env.AI_SUMMARY_MODEL || 'gpt-5.4-mini'
  return generateGraphResponse({
    request, env, fetchImpl, model, instructions, format, data:{major, focus, skills, courses, materials, scale, maxDepth},
    prepare(output) {
      try {
        const tree = graph.generated(output,maxDepth)
        return {major, paths:graph.paths(tree), metadata:graph.metadata(tree), model}
      } catch { return null }
    },
  })
}
