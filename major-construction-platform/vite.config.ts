import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { copyFile, mkdir, cp } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
// @ts-expect-error Build helper is an executable ESM script.
import { buildIndustryCmsBridge } from './scripts/build-industry-cms-bridge.mjs'

// @ts-expect-error The local API adapter runs in Node.
import { knowledgeDomainDev } from './scripts/knowledge-domain-dev.mjs'

const staticDataAssets = [
  'industry-major-selection.js',
  'static-region-city-geo.js',
  'gb-t-4754-2017.js',
  'portrait-major-matches.js',
  'portrait-recommended-courses.js',
  'portrait-distribution-map.js',
  'industry-chain-descriptions.js',
]

export default defineConfig({
  plugins: [
    knowledgeDomainDev(),
    vue({ template: { compilerOptions: { isCustomElement: tag => ['graduate-analysis', 'results-graduate-analysis', 'decision-attainment', 'decision-reports', 'knowledge-domain-graph', 'ability-dimension-graph', 'quality-goal-graph', 'professional-problem-graph', 'course-group-graph', 'major-panorama', 'future-learning-center'].includes(tag) } } }),
    {
      name: 'copy-static-data-assets',
      apply: 'build',
      async buildStart() { await buildIndustryCmsBridge() },
      async closeBundle() {
        const bridgeOutput = fileURLToPath(new URL('./dist/client/src/app/', import.meta.url))
        await mkdir(bridgeOutput, { recursive: true })
        await copyFile(fileURLToPath(new URL('./src/app/industry-cms-bridge.js', import.meta.url)), `${bridgeOutput}industry-cms-bridge.js`)
        await copyFile(fileURLToPath(new URL('./src/app/graph-presentation.js', import.meta.url)), `${bridgeOutput}graph-presentation.js`)
        const talentPlanOutput = fileURLToPath(new URL('./dist/client/src/talent-plan/', import.meta.url))
        await mkdir(talentPlanOutput, { recursive: true })
        await copyFile(fileURLToPath(new URL('./src/talent-plan/plan-levels.js', import.meta.url)), `${talentPlanOutput}plan-levels.js`)
        await copyFile(fileURLToPath(new URL('./src/talent-plan/course-matrix.js', import.meta.url)), `${talentPlanOutput}course-matrix.js`)
        await copyFile(fileURLToPath(new URL('./src/talent-plan/course-matrix.css', import.meta.url)), `${talentPlanOutput}course-matrix.css`)
        await copyFile(fileURLToPath(new URL('./industry-research-admin.html', import.meta.url)), fileURLToPath(new URL('./dist/client/industry-research-admin.html', import.meta.url)))
        const sourceDirectory = fileURLToPath(new URL('./src/data/', import.meta.url))
        const outputDirectory = fileURLToPath(new URL('./dist/client/src/data/', import.meta.url))
        await mkdir(outputDirectory, { recursive: true })
        await Promise.all(staticDataAssets.map((filename) =>
          copyFile(`${sourceDirectory}${filename}`, `${outputDirectory}${filename}`)
        ))
        const matchingUtilsOutput = fileURLToPath(new URL('./dist/client/src/utils/', import.meta.url))
        await mkdir(matchingUtilsOutput, { recursive: true })
        await copyFile(fileURLToPath(new URL('./src/utils/portrait-major-matching.js', import.meta.url)), `${matchingUtilsOutput}portrait-major-matching.js`)
        await copyFile(fileURLToPath(new URL('./src/utils/portrait-recommended-courses.js', import.meta.url)), `${matchingUtilsOutput}portrait-recommended-courses.js`)
        await copyFile(fileURLToPath(new URL('./src/utils/portrait-job-distribution.js', import.meta.url)), `${matchingUtilsOutput}portrait-job-distribution.js`)
        await copyFile(fileURLToPath(new URL('./src/utils/portrait-competency-map-export.js', import.meta.url)), `${matchingUtilsOutput}portrait-competency-map-export.js`)
        await copyFile(fileURLToPath(new URL('./industry-major-chain-data.js', import.meta.url)), fileURLToPath(new URL('./dist/client/industry-major-chain-data.js', import.meta.url)))
        await cp(fileURLToPath(new URL('./src/employment/', import.meta.url)), fileURLToPath(new URL('./dist/client/src/employment/', import.meta.url)), { recursive: true })
        const decisionCenterOutput = fileURLToPath(new URL('./dist/client/src/decision-center/', import.meta.url))
        await mkdir(decisionCenterOutput, { recursive: true })
        await Promise.all(['attainment.js', 'report-model.js', 'report-views.js', 'report-overview.js', 'report-runtime.js', 'reports.js'].map(filename =>
          copyFile(fileURLToPath(new URL('./src/decision-center/' + filename, import.meta.url)), decisionCenterOutput + filename)
        ))
        await cp(fileURLToPath(new URL('./src/graduate-analysis/', import.meta.url)), fileURLToPath(new URL('./dist/client/src/graduate-analysis/', import.meta.url)), { recursive: true })
        await cp(fileURLToPath(new URL('./src/results-home/', import.meta.url)), fileURLToPath(new URL('./dist/client/src/results-home/', import.meta.url)), { recursive: true })
        await cp(fileURLToPath(new URL('./src/knowledge-domain/', import.meta.url)), fileURLToPath(new URL('./dist/client/src/knowledge-domain/', import.meta.url)), { recursive: true })
        await cp(fileURLToPath(new URL('./src/ability-dimension/', import.meta.url)), fileURLToPath(new URL('./dist/client/src/ability-dimension/', import.meta.url)), { recursive: true })
        await cp(fileURLToPath(new URL('./src/quality-goal/', import.meta.url)), fileURLToPath(new URL('./dist/client/src/quality-goal/', import.meta.url)), { recursive: true })
        await cp(fileURLToPath(new URL('./src/professional-problem/', import.meta.url)), fileURLToPath(new URL('./dist/client/src/professional-problem/', import.meta.url)), { recursive: true })
        await cp(fileURLToPath(new URL('./src/major-panorama/', import.meta.url)), fileURLToPath(new URL('./dist/client/src/major-panorama/', import.meta.url)), { recursive: true })
        const talentSource = fileURLToPath(new URL('./src/talent-plan/', import.meta.url))
        const talentOutput = fileURLToPath(new URL('./dist/client/src/talent-plan/', import.meta.url))
        const talentVendorOutput = fileURLToPath(new URL('./dist/client/vendor/talent-plan/', import.meta.url))
        await mkdir(talentOutput, { recursive: true })
        await mkdir(talentVendorOutput, { recursive: true })
        await Promise.all(['data.js', 'standards.js', 'model.js', 'purify.js', 'richtext.js', 'files.js', 'views.js', 'element.js'].map(filename => copyFile(`${talentSource}${filename}`, `${talentOutput}${filename}`)))
        await Promise.all(['pdf-reader.js', 'jszip.min.js'].map(filename => copyFile(fileURLToPath(new URL(`./vendor/talent-plan/${filename}`, import.meta.url)), `${talentVendorOutput}${filename}`)))
        await cp(fileURLToPath(new URL('./src/talent-compare/', import.meta.url)), fileURLToPath(new URL('./dist/client/src/talent-compare/', import.meta.url)), { recursive: true })
        const domainSource = fileURLToPath(new URL('./src/industry-domain/', import.meta.url))
        const domainOutput = fileURLToPath(new URL('./dist/client/src/industry-domain/', import.meta.url))
        await mkdir(domainOutput, { recursive: true })
        await Promise.all(['model.js', 'business-panels.js', 'node-detail.js', 'region-companies.js', 'availability.js'].map(filename => copyFile(`${domainSource}${filename}`, `${domainOutput}${filename}`)))
      },
    },
  ],
  build: {
    outDir: 'dist/client'
  },
  server: {
    host: '0.0.0.0',
    port: 5173
  }
})
