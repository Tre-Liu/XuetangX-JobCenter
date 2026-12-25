import { cp, mkdir, rm, copyFile, readFile, writeFile, stat } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import path from 'node:path'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const dist = path.join(root, 'dist')

await rm(dist, { recursive: true, force: true })
await mkdir(dist, { recursive: true })

await copyFile(path.join(root, 'index.html'), path.join(dist, 'index.html'))
await cp(path.join(root, 'src'), path.join(dist, 'src'), { recursive: true })
await cp(path.join(root, 'public'), dist, { recursive: true })

// Secondary /future4/ entry defaulting to the particle sculpture layout (future4)
const future4Dir = path.join(dist, 'future4')
await mkdir(future4Dir, { recursive: true })
const baseHtml = await readFile(path.join(root, 'index.html'), 'utf8')
const future4Html = baseHtml
  .replace('data-layout="future2"', 'data-layout="future4"')
  .replace('data-default-layout="future2"', 'data-default-layout="future4"')
await writeFile(path.join(future4Dir, 'index.html'), future4Html, 'utf8')

const requiredChecks = [
  'index.html',
  'future4/index.html',
  'results-assets/imu-logo.png',
  'results-assets/imu-campus-banner.jpg',
  'results-assets/bio-mfg-hero.jpg',
  'results-assets/future-campus-map.jpg',
  'results-assets/talent-plan/bio-manufacturing-talent-plan.pdf',
  'vendor/spatial-three.min.js',
  'vendor/knowledge-three.min.js',
  'vendor/xlsx.full.min.js',
  'document-readers/pdf-reader.js',
  'src/results-home/attainment/guide.png',
  'src/knowledge-domain/assets/ai-create',
]

for (const rel of requiredChecks) {
  await stat(path.join(dist, rel))
}

console.log('Built standalone package into dist/ (including dist/future4/index.html) cleanly.')
