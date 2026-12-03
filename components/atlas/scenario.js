// The illustrative foodshed used throughout the clip. Locations of the city and of the
// countries are real; supply regions, shares and the climate field are invented for teaching.

export const city = { name: 'Harare', lonlat: [31.05, -17.83] }
export const openingField = [29.3, -19.4] // the field in the opening story, about 250 km from the city

// share: illustrative fraction of the city's maize. tier: when it appears in the story.
export const suppliers = [
  { id: 'nearby', label: 'Nearby farms', tier: 'nearby', share: 0.12, center: [31.05, -17.83], ring: [0.22, 0.5], parcels: 46, parcelSize: 0.05, seed: 3 },
  { id: 'west', label: 'Main supply region', tier: 'national', share: 0.36, center: [30.0, -17.25], radius: [0.62, 0.42], parcels: 80, parcelSize: 0.085, seed: 11 },
  { id: 'midlands', label: 'Main supply region', tier: 'national', share: 0.3, center: [29.65, -18.95], radius: [0.5, 0.45], parcels: 70, parcelSize: 0.085, seed: 23 },
  { id: 'north', label: '', tier: 'national', share: 0.07, center: [31.45, -16.95], radius: [0.32, 0.25], parcels: 24, parcelSize: 0.07, seed: 31 },
  { id: 'east', label: '', tier: 'national', share: 0.04, center: [32.35, -18.55], radius: [0.22, 0.25], parcels: 14, parcelSize: 0.06, seed: 37 },
  { id: 'zambia', label: 'Zambia', tier: 'abroad', share: 0.06, center: [27.75, -14.05], radius: [0.85, 0.6], parcels: 70, parcelSize: 0.12, seed: 41 },
  { id: 'southafrica', label: 'South Africa', tier: 'abroad', share: 0.05, center: [26.9, -26.9], radius: [1.3, 0.8], parcels: 110, parcelSize: 0.16, seed: 53 },
]

// Overseas origins drawn only as arcs on the globe.
export const overseas = [
  { id: 'americas', label: 'South America', lonlat: [-50, -14] },
  { id: 'europe', label: 'Black Sea region', lonlat: [33, 47.5] },
]

// Cameras: rotation centre, scale in px per radian, and where that centre sits on the 1920x1080 slide.
export const cameras = {
  field: { lon: 29.3, lat: -19.4, scale: 60000, x: 1010, y: 620 },
  city: { lon: 31.05, lat: -17.83, scale: 21000, x: 660, y: 590 },
  national: { lon: 30.2, lat: -18.25, scale: 6000, x: 690, y: 600 },
  journey: { lon: 30.15, lat: -18.6, scale: 7600, x: 760, y: 500 },
  regional: { lon: 28.6, lat: -20.2, scale: 2400, x: 700, y: 560 },
  globe: { lon: 15, lat: 2, scale: 620, x: 780, y: 560 },
}

// Seeded random numbers so every render shows the same parcels.
export function random(seed) {
  let a = seed >>> 0
  return () => {
    a |= 0; a = a + 0x6D2B79F5 | 0
    let t = Math.imul(a ^ a >>> 15, 1 | a)
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t
    return ((t ^ t >>> 14) >>> 0) / 4294967296
  }
}

// Clockwise rings (d3-geo winding) for a rotated rectangle around a centre.
function parcel([lon, lat], w, h, angle) {
  const k = 1 / Math.cos(lat * Math.PI / 180)
  const c = Math.cos(angle), s = Math.sin(angle)
  const corners = [[-w, -h], [-w, h], [w, h], [w, -h], [-w, -h]]
  return [corners.map(([x, y]) => [lon + (x * c - y * s) * k, lat + (x * s + y * c)])]
}

// Farm parcels grouped into three tints, each group a MultiPolygon for fast rendering.
export function supplierParcels(s) {
  const rand = random(s.seed)
  const groups = [[], [], []]
  let placed = 0, tries = 0
  while (placed < s.parcels && tries++ < s.parcels * 20) {
    const a = rand() * Math.PI * 2
    let d, rx, ry
    if (s.ring) { d = s.ring[0] + rand() * (s.ring[1] - s.ring[0]); rx = ry = 1 } else { d = Math.sqrt(rand()); [rx, ry] = s.radius }
    const lon = s.center[0] + Math.cos(a) * d * rx / Math.cos(s.center[1] * Math.PI / 180)
    const lat = s.center[1] + Math.sin(a) * d * ry
    const size = s.parcelSize * (0.55 + rand() * 0.75)
    groups[placed % 3].push(parcel([lon, lat], size, size * (0.45 + rand() * 0.6), (rand() - 0.5) * 0.9))
    placed++
  }
  return groups.map(coordinates => ({ type: 'MultiPolygon', coordinates }))
}

// Smooth outline points around a supplier, used to build the foodshed envelope.
export function supplierOutline(s, pad = 0.35) {
  const [rx, ry] = s.ring ? [s.ring[1], s.ring[1]] : s.radius
  return Array.from({ length: 24 }, (_, i) => {
    const a = i / 24 * Math.PI * 2
    return [s.center[0] + Math.cos(a) * (rx + pad) / Math.cos(s.center[1] * Math.PI / 180), s.center[1] + Math.sin(a) * (ry + pad)]
  })
}

// Illustrative precipitation anomaly (-1 much drier ... +1 much wetter) on a 0.25 degree grid,
// shaped like a gridded climate dataset. Not real data.
export function rainAnomaly(lon, lat) {
  const g = (cx, cy, sx, sy) => Math.exp(-(((lon - cx) / sx) ** 2 + ((lat - cy) / sy) ** 2))
  const ripple = 0.1 * Math.sin(lon * 1.3 + lat * 0.7) * Math.cos(lat * 1.6 - lon * 0.4) + 0.035 * Math.sin(lon * 3.1 - lat * 2.3)
  return -1.05 * g(29.75, -18.35, 1.15, 1.55) + 0.85 * g(31.55, -17.45, 0.62, 0.55) + 0.45 * g(33.4, -19.6, 1.0, 1.2) - 0.35 * g(26.4, -16.2, 1.4, 1.1) + ripple
}

export const anomalyBins = [
  { min: -9, max: -0.75, color: '#9c3d1a', opacity: 0.72 },
  { min: -0.75, max: -0.5, color: '#c95d26', opacity: 0.66 },
  { min: -0.5, max: -0.3, color: '#e98d45', opacity: 0.56 },
  { min: -0.3, max: -0.12, color: '#f3c38a', opacity: 0.34 },
  { min: -0.12, max: 0.12, color: '#e9eef2', opacity: 0.12 },
  { min: 0.12, max: 0.3, color: '#a9d8f2', opacity: 0.34 },
  { min: 0.3, max: 0.5, color: '#6db4e6', opacity: 0.56 },
  { min: 0.5, max: 0.75, color: '#3a88d0', opacity: 0.66 },
  { min: 0.75, max: 9, color: '#2160b0', opacity: 0.72 },
]

export function anomalyGrid([lon0, lat0, lon1, lat1], isLand = () => true, step = 0.25) {
  const bins = anomalyBins.map(b => ({ ...b, geometry: { type: 'MultiPolygon', coordinates: [] } }))
  const gap = step * 0.07
  for (let lon = lon0; lon < lon1; lon += step) {
    for (let lat = lat0; lat < lat1; lat += step) {
      if (!isLand([lon + step / 2, lat + step / 2])) continue
      const v = rainAnomaly(lon + step / 2, lat + step / 2)
      const bin = bins.find(b => v >= b.min && v < b.max)
      if (!bin) continue
      const [a, b, c, d] = [lon + gap, lat + gap, lon + step - gap, lat + step - gap]
      bin.geometry.coordinates.push([[[a, b], [a, d], [c, d], [c, b], [a, b]]])
    }
  }
  return bins
}

// Built-up blocks around the city, so it reads as a city when the camera is close.
export function cityBlocks() {
  const rand = random(97)
  const groups = [[], []]
  for (let i = 0; i < 260; i++) {
    const a = rand() * Math.PI * 2
    const d = Math.pow(rand(), 1.6) * 0.17
    const lon = city.lonlat[0] + Math.cos(a) * d * 1.15 / Math.cos(city.lonlat[1] * Math.PI / 180)
    const lat = city.lonlat[1] + Math.sin(a) * d * 0.85
    const s = 0.004 + rand() * 0.009 * (1 - d * 3)
    groups[i % 2].push(parcel([lon, lat], s, s * (0.6 + rand() * 0.8), (rand() - 0.5) * 0.6))
  }
  return groups.map(coordinates => ({ type: 'MultiPolygon', coordinates }))
}
