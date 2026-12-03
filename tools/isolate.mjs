// Measures fps of one transition with individual layers hidden, to find the paint bottleneck.
import { chromium } from 'playwright-chromium'
const [base, slide, from] = process.argv.slice(2)
const browser = await chromium.launch({ args: ['--enable-gpu', '--use-angle=d3d11', '--ignore-gpu-blocklist'] })
const cases = {
  baseline: "",
  "no field scene": ".field-scene{display:none!important}",
  "no near plants": ".near-plant{display:none!important}",
  "no atlas": ".atlas{display:none!important}",
  "no chart": ".rain-chart, .rainfall-chart{display:none!important}",
  "no will-change": ".field-scene *{will-change:auto!important}",
  ...(process.argv[5] ? JSON.parse(process.argv[5]) : {}),
}
for (const [name, css] of Object.entries(cases)) {
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } })
  await page.goto(`${base}/${slide}?clicks=${from}`, { waitUntil: 'networkidle' })
  if (css) await page.addStyleTag({ content: css })
  await page.waitForTimeout(3000)
  await page.keyboard.press('ArrowRight')
  const fps = await page.evaluate(() => new Promise(res => { let n = 0; const t0 = performance.now(); const f = () => { n++; performance.now() - t0 < 2000 ? requestAnimationFrame(f) : res(n / 2) }; requestAnimationFrame(f) }))
  console.log(name.padEnd(20), fps)
  await page.close()
}
await browser.close()
