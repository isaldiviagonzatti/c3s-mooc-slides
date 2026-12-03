// Usage: node tools/shoot.mjs <baseUrl> <outDir> <slide:clicks> ...
import { chromium } from 'playwright-chromium'
const [base, out, ...shots] = process.argv.slice(2)
const browser = await chromium.launch({ args: ['--enable-gpu', '--use-angle=d3d11', '--ignore-gpu-blocklist'] })
const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } })
page.on('pageerror', e => console.log('PAGEERROR', e.message))
page.on('console', m => { if (m.type() === 'error') console.log('CONSOLE', m.text()) })
for (const s of shots) {
  // slide:clicks:wait, or slide:from>to:wait to press "next" from one click to another
  const [slide, clicks, wait = '2600'] = s.split(':')
  const [from, to] = clicks.split('>')
  await page.goto(`${base}/${slide}?clicks=${from}`, { waitUntil: 'networkidle' })
  if (to) {
    await page.waitForTimeout(2500)
    for (let i = Number(from); i < Number(to); i++) { await page.keyboard.press('ArrowRight'); await page.waitForTimeout(300) }
  }
  await page.waitForTimeout(Number(wait))
  const el = await page.$('#slide-content') ?? page
  await el.screenshot({ path: `${out}/s${slide}-c${clicks.replace('>', 'to')}-${wait}.png` })
  console.log('shot', slide, clicks)
}
await browser.close()
