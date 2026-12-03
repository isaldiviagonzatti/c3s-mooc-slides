// Presses "next" through the whole deck, screenshots each state and reports frame rates.
import { chromium } from 'playwright-chromium'
const [base, out] = process.argv.slice(2)
const browser = await chromium.launch({ args: ['--enable-gpu', '--use-angle=d3d11', '--ignore-gpu-blocklist'] })
const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } })
page.on('pageerror', e => { if (!/Wake Lock/.test(e.message)) console.log('PAGEERROR', e.message) })
page.on('console', m => { if (m.type() === 'error' && !/Wake Lock/.test(m.text())) console.log('CONSOLE', m.text()) })
await page.goto(`${base}/1`, { waitUntil: 'networkidle' })
await page.waitForTimeout(2000)
for (let i = 0; i < 12; i++) {
  await page.keyboard.press('ArrowRight')
  const fps = await page.evaluate(() => new Promise(res => { let n = 0; const t0 = performance.now(); const f = () => { n++; performance.now() - t0 < 2000 ? requestAnimationFrame(f) : res(n / 2) }; requestAnimationFrame(f) }))
  await page.waitForTimeout(2500)
  const where = await page.evaluate(() => location.pathname + location.search)
  await page.screenshot({ path: `${out}/walk-${String(i).padStart(2, '0')}.png` })
  console.log(i, where, 'fps during transition:', fps)
}
await browser.close()
