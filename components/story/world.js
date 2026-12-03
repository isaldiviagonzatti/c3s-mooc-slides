// The imaginary country shared by every slide. Map units equal screen pixels in the country view.
import { line, curveCatmullRomClosed, curveBasisClosed } from 'd3-shape'
import { polygonHull, polygonCentroid } from 'd3-polygon'
import { Delaunay } from 'd3-delaunay'
import { random } from '../atlas/scenario.js'

export const W = { width: 1300, height: 1120 }
const closed = pts => line().curve(curveCatmullRomClosed.alpha(0.5))(pts)
const blob = pts => line().curve(curveBasisClosed)(pts)

// Country border and the sea beyond it, with a port in the neighbouring country.
export const border = closed([[260, 250], [450, 205], [680, 225], [880, 200], [1040, 280], [1060, 470], [1020, 640], [1050, 820], [880, 915], [690, 880], [520, 925], [360, 880], [300, 760], [240, 600], [270, 420]])
export const sea = blob([[-600, 800], [-250, 820], [0, 850], [120, 885], [200, 945], [245, 1030], [275, 1150], [300, 1400], [-600, 1400]])
export const coast = 'M-600,800 C-250,820 0,840 120,885 S230,980 250,1050 S290,1250 300,1400'
export const port = { x: 205, y: 990 }
// The river crosses the roads instead of running alongside them, and leaves the map to the south.
export const river = 'M470,-80 C480,100 520,260 575,380 S615,520 600,600 S580,760 640,860 S730,1060 760,1250'
export const city = { x: 680, y: 500 }

// Supply regions. Icons are placed around each centre.
export const regions = {
  A: { x: 400, y: 400, r: 95, crop: 'ear-of-corn', icons: 6, field: ['#a9c46c', '#bdd07c', '#94b55e'] },
  B: { x: 470, y: 720, r: 88, crop: 'ear-of-corn', icons: 5, field: ['#a9c46c', '#bdd07c', '#94b55e'] },
  C: { x: 905, y: 330, r: 68, crop: 'leafy-green', icons: 3, extra: 'carrot', field: ['#8fc47a', '#a3d08a', '#7fb46a'] },
  D: { x: 905, y: 765, r: 72, crop: 'beans', icons: 2, extra: 'cow-face', field: ['#c9c27a', '#b9b56c', '#d4cd8a'] },
  E: { x: 805, y: 610, r: 42, crop: 'tomato', icons: 3, field: ['#b7cf7e', '#a6c06e', '#c4d88e'] },
}
export const mill = { x: 535, y: 432 }

// Roads (and the routes food takes along them).
export const roads = {
  A: 'M400,400 C460,410 500,425 535,432 C595,446 635,472 680,500',
  B: 'M470,720 C520,650 600,580 680,500',
  C: 'M905,330 C825,380 750,440 680,500',
  D: 'M905,765 C845,680 760,570 680,500',
  E: 'M805,610 C765,575 722,535 680,500',
  port: 'M205,990 C300,920 400,830 470,720 C520,650 600,580 680,500',
  border: 'M-180,190 C60,250 260,330 400,400 C460,410 500,425 535,432 C595,446 635,472 680,500',
  east: 'M680,500 C850,470 1050,440 1400,410',
  north: 'M680,500 C670,380 640,240 620,60',
}
// Flow widths: how much each route supplies.
export const flowWidth = { A: 13, B: 11, C: 5, D: 5, E: 4, port: 6, border: 5 }

// Field plots for each region: irregular, rounded patches (a Voronoi patchwork inside a wobbly edge).
const smoothClosed = pts => line().curve(curveCatmullRomClosed.alpha(0.5))(pts)
export function plots(id) {
  const g = regions[id], rand = random(id.charCodeAt(0) * 53)
  const n = g.r > 80 ? 9 : g.r > 60 ? 6 : 4
  const seeds = []
  while (seeds.length < n) {
    const a = rand() * Math.PI * 2, d = Math.sqrt(rand()) * g.r * 0.8
    seeds.push([g.x + Math.cos(a) * d, g.y + Math.sin(a) * d * 0.85])
  }
  const phase = rand() * 6
  const edge = a => g.r * (0.95 + 0.12 * Math.sin(3 * a + phase) + 0.06 * Math.sin(5 * a + 2 * phase))
  const vor = Delaunay.from(seeds).voronoi([g.x - g.r * 1.4, g.y - g.r * 1.4, g.x + g.r * 1.4, g.y + g.r * 1.4])
  return seeds.map((_, k) => {
    let poly = vor.cellPolygon(k).slice(0, -1)
    // Densify, then pull every point inside the wobbly edge.
    poly = poly.flatMap((p, i) => { const q = poly[(i + 1) % poly.length]; return [0, 0.25, 0.5, 0.75].map(t => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]) })
    poly = poly.map(([x, y]) => {
      const dx = x - g.x, dy = (y - g.y) / 0.85, a = Math.atan2(dy, dx), R = edge(a), d = Math.hypot(dx, dy)
      return d > R ? [g.x + Math.cos(a) * R, g.y + Math.sin(a) * R * 0.85] : [x, y]
    })
    const c = polygonCentroid(poly)
    poly = poly.map(([x, y]) => [c[0] + (x - c[0]) * 0.9, c[1] + (y - c[1]) * 0.9]) // a gap between plots
    return { d: smoothClosed(poly), c: g.field[k % 3] }
  })
}

// Field parcels for each region: rotated rectangles inside the region circle.
export function parcels(id) {
  const g = regions[id], rand = random(id.charCodeAt(0) * 31)
  const out = []
  for (let k = 0; k < 46; k++) {
    const a = rand() * Math.PI * 2, d = Math.sqrt(rand()) * g.r * 0.95
    const w = 18 + rand() * 26, h = 12 + rand() * 18, rot = -25 + rand() * 50
    out.push({ x: g.x + Math.cos(a) * d, y: g.y + Math.sin(a) * d * 0.85, w, h, rot, c: g.field[k % 3] })
  }
  return out
}
// Icon positions for each region (golden-angle spiral).
export function iconSpots(id) {
  const g = regions[id], n = g.icons + (g.extra ? 1 : 0)
  return Array.from({ length: n }, (_, k) => {
    const a = k * 2.4 + 0.6, d = n === 1 ? 0 : g.r * (0.25 + 0.6 * Math.sqrt((k + 0.5) / n))
    return { x: g.x + Math.cos(a) * d, y: g.y + Math.sin(a) * d * 0.8, icon: g.extra && k === n - 1 ? g.extra : g.crop }
  })
}

// Foodshed outline: a smooth envelope around the city and its suppliers, resampled to a fixed
// number of points around the city so outlines of different sizes can morph into each other.
const N = 96
export function outline(ids, extra = []) {
  const pts = [[city.x, city.y]]
  const circles = [...ids.map(id => regions[id]), { x: city.x, y: city.y, r: 70 }, ...extra]
  for (const c of circles) for (let k = 0; k < 24; k++) {
    const a = k / 24 * Math.PI * 2, r = c.r + 34
    pts.push([c.x + Math.cos(a) * r, c.y + Math.sin(a) * r])
  }
  const hull = polygonHull(pts)
  const ring = []
  for (let k = 0; k < N; k++) {
    const a = k / N * Math.PI * 2, dx = Math.cos(a), dy = Math.sin(a)
    let best = 0
    for (let i = 0; i < hull.length; i++) {
      const [x1, y1] = hull[i], [x2, y2] = hull[(i + 1) % hull.length]
      const ex = x2 - x1, ey = y2 - y1, den = dx * ey - dy * ex
      if (Math.abs(den) < 1e-9) continue
      const t = ((x1 - city.x) * ey - (y1 - city.y) * ex) / den
      const u = ((x1 - city.x) * dy - (y1 - city.y) * dx) / den
      if (t > 0 && u >= 0 && u <= 1) best = Math.max(best, t)
    }
    ring.push([city.x + dx * best, city.y + dy * best])
  }
  // Round the hull's corners, then add a gentle wave along the line. The wave depends only on the
  // direction from the city, so outlines of different sizes still morph smoothly into each other.
  let round = ring
  for (let pass = 0; pass < 3; pass++) round = round.map((_, k) => [0, 1].map(j => (round[(k + N - 1) % N][j] + 2 * round[k][j] + round[(k + 1) % N][j]) / 4))
  const smooth = round.map(([x, y], k) => {
    const a = k / N * 2 * Math.PI, w = 1 + 0.04 * Math.sin(7 * a + 0.6) + 0.02 * Math.sin(12 * a + 2.2)
    return [city.x + (x - city.x) * w, city.y + (y - city.y) * w]
  })
  // Label spot: the top of the outline straight above the city.
  const top = smooth.filter(p => Math.abs(p[0] - city.x) < 120 && p[1] < city.y).reduce((t, p) => (p[1] < t[1] ? p : t))
  return { pts: smooth, d: 'M' + smooth.map(p => p.map(v => v.toFixed(1)).join(',')).join('L') + 'Z', top }
}
export const outlines = {
  two: outline(['A', 'B']),
  national: outline(['A', 'B', 'C', 'D', 'E']),
  abroad: outline(['A', 'B', 'C', 'D', 'E'], [{ x: port.x, y: port.y, r: 40 }, { x: 60, y: 255, r: 40 }]),
}

// Where the map sits on the real globe (used only for the zoom-out to "abroad").
export const anchor = { lonlat: [29.8, -18.9], map: [640, 565] }
export const S0 = 7000 // globe scale at which one map unit equals one pixel

// --- Hazards and markers for the activity slides -------------------------------------------
const wobble = (cx, cy, rx, ry, seed) => closed(Array.from({ length: 12 }, (_, k) => {
  const a = k / 12 * 2 * Math.PI, w = 1 + 0.12 * Math.sin(3 * a + seed) + 0.06 * Math.sin(5 * a + 2 * seed)
  return [cx + Math.cos(a) * rx * w, cy + Math.sin(a) * ry * w]
}))
// A band along the river: the floodplain, wider downstream.
const riverBand = (pts, w0, w1) => {
  const side = sign => pts.map((p, i) => {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)]
    const dx = b[0] - a[0], dy = b[1] - a[1], n = Math.hypot(dx, dy), w = w0 + (w1 - w0) * i / (pts.length - 1)
    return [p[0] - sign * dy / n * w, p[1] + sign * dx / n * w]
  })
  return closed([...side(1), ...side(-1).reverse()])
}
const circle = (cx, cy, r) => `M${cx - r},${cy} a${r},${r} 0 1,0 ${2 * r},0 a${r},${r} 0 1,0 ${-2 * r},0`
export const zones = {
  droughtA: { type: 'drought', d: wobble(395, 395, 150, 130, 1) },
  floodB: { type: 'flood', d: riverBand([[598, 560], [590, 620], [584, 690], [588, 760], [606, 820], [640, 870]], 34, 58) },
  heatD: { type: 'heat', d: wobble(905, 765, 125, 110, 3) },
  floodRoad: { type: 'flood', d: wobble(592, 600, 72, 62, 4) },
  ring1: { type: 'ring', d: circle(city.x, city.y, 190) }, // surrounding areas
  ring2: { type: 'ring', d: circle(city.x, city.y, 340) }, // the region
}
// Icon markers on the map (constant size on screen). badge: 'down' | 'up' | 'warn' | an icon name; size in px (default 68).
export const marks = {
  // Producing: hazards and what they reduce
  'hz-sun': { x: 290, y: 300, icon: 'sun', size: 100 },
  'hz-flood': { x: 582, y: 705, icon: 'waves', size: 100 }, // on the flooding river, just touching the southern maize
  'hz-heat': { x: 1015, y: 690, icon: 'thermometer', size: 100 },
  'im-cow': { x: 840, y: 845, icon: 'cow-face', badge: 'down' },
  'im-fish': { x: 600, y: 458, icon: 'fish', badge: 'down' }, // in the river, between the maize and the city
  'im-water': { x: 470, y: 250, icon: 'droplet', badge: 'down' },
  // Processing and packaging
  'hz-p-heat': { x: 452, y: 300, icon: 'thermometer', size: 96 },
  'hz-p-storm': { x: 512, y: 336, icon: 'cloud-with-lightning-and-rain', size: 96 },
  'hz-p-humid': { x: 548, y: 392, icon: 'sweat-droplets', size: 90 },
  'site-B': { x: 545, y: 655, icon: 'warehouse', badge: 'waves' },
  'site-city': { x: 705, y: 375, icon: 'barn', badge: 'thermometer' },
  'site-port': { x: 280, y: 920, icon: 'warehouse', badge: 'cloud-with-rain' },
  'site-C': { x: 845, y: 385, icon: 'barn', badge: 'sweat-droplets' },
  // Distributing and retailing
  'roadblock': { x: 592, y: 598, icon: 'no-entry' },
  'truck-stuck': { x: 528, y: 662, icon: 'delivery-truck', badge: 'hourglass-not-done' },
  'cost': { x: 452, y: 622, icon: 'money-bag', badge: 'up' },
  'port-storm': { x: 300, y: 900, icon: 'cloud-with-lightning-and-rain' },
  'port-ship': { x: 205, y: 990, icon: 'ship', badge: 'warn' },
  // Consuming
  'c-water': { x: 638, y: 447, icon: 'potable-water', badge: 'warn', size: 96 },
  'c-safety': { x: 728, y: 447, icon: 'microbe', size: 96 },
  'c-disease': { x: 645, y: 558, icon: 'mosquito', size: 96 },
  'c-nutri': { x: 728, y: 558, icon: 'leafy-green', badge: 'down', size: 96 },
}
