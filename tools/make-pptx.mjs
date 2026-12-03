// Builds a PowerPoint with one slide per click: a still screenshot of the deck at that click, and in the
// speaker notes only the part of the script spoken during that click.
// Usage (with the deck running): node tools/make-pptx.mjs http://localhost:3031 <imageDir> <out.pptx>
import { readFileSync, mkdirSync } from 'node:fs'
import { chromium } from 'playwright-chromium'
import pptxgen from 'pptxgenjs'

const [base, imgDir, outFile] = process.argv.slice(2)
mkdirSync(imgDir, { recursive: true })

// Slides from prototype.md: frontmatter blocks alternate with content.
const pieces = readFileSync('prototype.md', 'utf8').replace(/\r/g, '').split(/\n---\n/)
pieces[0] = pieces[0].replace(/^---\n/, '')
const slides = []
for (let i = 0; i < pieces.length; i += 2) {
  const fm = pieces[i], content = pieces[i + 1] || ''
  const clicks = Number((fm.match(/^clicks:\s*(\d+)/m) || [])[1] || 0)
  const layout = (fm.match(/^layout:\s*(\S+)/m) || [])[1]
  const story = (fm.match(/^story:\s*(\S+)/m) || [])[1]
  const note = (content.match(/<!--\n([\s\S]*?)\n-->/) || [])[1] || ''
  // Part k is what is said after the k-th [click] (part 0: before the first one).
  const parts = note.split(/\s*\[click\]\s*/i).map(s => s.trim())
  while (parts.length < clicks + 1) parts.push('')
  slides.push({ clicks, layout, story, parts })
}

const names = { hook: 'Hook', foodshed: 'The foodshed', chain: 'Food system activities', producing: 'Producing', processing: 'Processing and packaging',
  distributing: 'Distributing and retailing', consuming: 'Consuming', data: 'From data to indicators', horizons: 'Time horizons', summary: 'Summary' }
// How long each frame needs to settle (map flights, drawing animations).
const waitFor = (s, k) => (s.story === 'hook' && k === 0 ? 6500 : s.story === 'foodshed' ? 5000 : s.layout === 'story' ? 4200 : 2500)

const browser = await chromium.launch({ args: ['--enable-gpu', '--use-angle=d3d11', '--ignore-gpu-blocklist'] })
const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } })
const frames = []
let scriptNo = 0
for (const [i, s] of slides.entries()) {
  const label = s.layout === 'title-card' ? 'Title slide' : s.layout === 'thank-you' ? 'Closing slide' : `Slide ${++scriptNo}: ${names[s.story] || s.story}`
  for (let k = 0; k <= s.clicks; k++) {
    const file = `${imgDir}/f${String(i + 1).padStart(2, '0')}-${k}.jpg`
    await page.goto(`${base}/${i + 1}?clicks=${k}`, { waitUntil: 'networkidle' })
    await page.waitForTimeout(waitFor(s, k))
    const el = await page.$('#slide-content') ?? page
    await el.screenshot({ path: file, type: 'jpeg', quality: 85 })
    const head = s.clicks ? `${label} (${k === 0 ? 'start' : `click ${k} of ${s.clicks}`})` : label
    frames.push({ file, notes: head + (s.parts[k] ? '\n\n' + s.parts[k] : '') })
    console.log(frames.length, head)
  }
}
await browser.close()

const pptx = new pptxgen()
pptx.layout = 'LAYOUT_WIDE' // 13.333 × 7.5 in, 16:9
pptx.title = 'Following climate hazards along the food supply chain'
for (const f of frames) {
  const slide = pptx.addSlide()
  slide.addImage({ path: f.file, x: 0, y: 0, w: 13.333, h: 7.5 })
  slide.addNotes(f.notes)
}
await pptx.writeFile({ fileName: outFile })
console.log('slides', frames.length, '->', outFile)
