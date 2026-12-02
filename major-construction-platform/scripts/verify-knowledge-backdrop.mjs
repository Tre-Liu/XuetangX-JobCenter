import assert from 'node:assert/strict'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright'

// Sample the composited page so an opaque canvas covering the CSS backdrop is caught too.
async function skyBrightness(page, stage) {
  const box = await stage.boundingBox()
  const clip = { x: Math.ceil(box.x) + 8, y: Math.floor(box.y + box.height / 2), width: 16, height: 16 }
  const png = await page.screenshot({ clip })
  return page.evaluate(async base64 => {
    const image = new Image()
    image.src = 'data:image/png;base64,' + base64
    await image.decode()
    const canvas = document.createElement('canvas')
    canvas.width = image.width
    canvas.height = image.height
    const ctx = canvas.getContext('2d')
    ctx.drawImage(image, 0, 0)
    const { data } = ctx.getImageData(0, 0, canvas.width, canvas.height)
    let total = 0
    for (let i = 0; i < data.length; i += 4) total += (data[i] + data[i + 1] + data[i + 2]) / 3
    return total / (data.length / 4)
  }, png.toString('base64'))
}

const workbook = fileURLToPath(new URL('../src/knowledge-domain/知识领域图谱导入模板.xlsx', import.meta.url))
const entries = [new URL('../index.html', import.meta.url).href, process.argv[2] || 'http://localhost:5173/index.html']
const browser = await chromium.launch({ channel: 'chrome', args: ['--enable-unsafe-swiftshader'] })
try {
  for (const url of entries) {
    const page = await browser.newPage({ colorScheme: 'light', reducedMotion: 'reduce' })
    await page.goto(url + '?view=knowledge-domain-graph')
    const graph = page.locator('knowledge-domain-graph')
    const action = name => graph.locator(`[data-act="${name}"]`)
    await action('import').click()
    await graph.locator('input[type=file][accept=".xlsx"]').setInputFiles(workbook)
    await graph.locator('[data-import-submit]').click()
    await graph.locator('.kdg-star-field').waitFor()
    for (const mode of ['stream', 'ring', 'satellite']) {
      await action('goal-view-' + mode).click()
      for (const theme of ['light', 'dark', 'light']) {
        if (await graph.getAttribute('data-theme') !== theme) await action('toggle-theme').click()
        const brightness = await skyBrightness(page, graph.locator('.kdg-stage'))
        assert.ok(theme === 'light' ? brightness > 195 : brightness < 55,
          `${url} ${mode}/${theme}: sky brightness ${brightness.toFixed(1)} out of 255`)
      }
    }
    console.log('PASS', url, 'all three graph views switch the visible backdrop')
    await page.close()
  }
} finally {
  await browser.close()
}
