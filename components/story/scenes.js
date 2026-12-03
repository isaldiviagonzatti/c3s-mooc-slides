// What the map shows for each slide (`story:` in the slide frontmatter) and click.
// Each click lists only what changes; states build on the previous click.

export const cameras = {
  farmA: { x: 330, y: 330, z: 2.5 },
  market: { x: 640, y: 420, z: 2.4 },
  country: { x: 640, y: 565, z: 1 },
  route: { x: 595, y: 470, z: 2.2 },
  wide: { x: 520, y: 620, z: 0.9 }, // the whole foodshed, port and border included
  producing: { x: 485, y: 590, z: 1 }, // the farms on the right half of the map
  processing: { x: 411, y: 444, z: 1.8 }, // the mill and its store
  consuming: { x: 595, y: 500, z: 2.2 }, // the city
}

const base = {
  camera: 'country',
  globe: false,
  regions: {}, // id -> 'wet' | 'dry'
  flows: {}, // route id -> 'normal' | 'hit' | 'faded'
  drought: false,
  outline: null, // 'two' | 'national' | 'abroad'
  outlineLabel: false,
  city: 'plain', // 'plain' | 'focus' | 'alert'
  market: false,
  dim: 0,
  route: null, // highlighted supply-chain route
  pins: [],
  truck: false,
  zones: [],
  pinWarn: [], // pins that carry a warning badge
  veil: 0, // light wash over the map, under the icons (slides 4–7)
  lift: false, // supply routes and city drawn above the wash // hazard zones and rings (world.zones)
  marks: [], // icon markers (world.marks)
}

// The calm map that the activity slides start from: a good season, every route supplying the city.
const allWet = { A: 'wet', B: 'wet', C: 'wet', D: 'wet', E: 'wet' }
const faded = { A: 'faded', B: 'faded', C: 'faded', D: 'faded', E: 'faded', port: 'faded', border: 'faded' }
const flowing = { A: 'normal', B: 'normal', C: 'normal', D: 'normal', E: 'normal', port: 'normal', border: 'normal' }
const calm = { regions: allWet, flows: faded, outline: 'national' }

const scenes = {
  // Slide 1: a poor season in a maize region raises prices in a distant city.
  hook: [
    { camera: 'farmA', regions: { A: 'wet' } },
    { regions: { A: 'dry' } },
    { camera: 'market', flows: { A: 'hit' } },
    { camera: 'country', dim: 0.62 },
  ],
  // Slide 2: the foodshed, explained through the drought.
  foodshed: [
    { city: 'focus' },
    { regions: { A: 'wet', B: 'wet' }, flows: { A: 'normal', B: 'normal' }, outline: 'two' },
    { drought: true, regions: { A: 'dry', B: 'dry' }, flows: { A: 'hit', B: 'hit' }, city: 'alert' },
    { regions: { A: 'dry', B: 'dry', C: 'wet', D: 'wet', E: 'wet' }, flows: { A: 'hit', B: 'hit', C: 'normal', D: 'normal', E: 'normal' }, outline: 'national', city: 'focus' },
    { globe: true },
    { globe: false, flows: { A: 'hit', B: 'hit', C: 'normal', D: 'normal', E: 'normal', port: 'normal', border: 'normal' }, outline: 'abroad', outlineLabel: true, camera: 'wide' },
  ],
  // Slide 3: the four food system activities, placed along one route.
  chain: [
    { regions: { A: 'wet', B: 'wet', C: 'wet', D: 'wet', E: 'wet' }, flows: { A: 'faded', B: 'faded', C: 'faded', D: 'faded', E: 'faded', port: 'faded', border: 'faded' }, outline: 'abroad', camera: 'wide' },
    { camera: 'route', route: 'A', flows: { A: 'normal', B: 'faded', C: 'faded', D: 'faded', E: 'faded', port: 'faded', border: 'faded' } },
    { pins: ['producing'] },
    { pins: ['producing', 'processing'] },
    { pins: ['producing', 'processing', 'distributing'], truck: true },
    { pins: ['producing', 'processing', 'distributing', 'consuming'] },
  ],
  // Slide 4: producing. Hazards on the farms; how much food grows near the city; the C3S variables.
  producing: [
    { ...calm, camera: 'producing', pins: ['producing'], veil: 0.4 },
    { zones: ['droughtA', 'floodB', 'heatD'], regions: { ...allWet, A: 'dry', B: 'dry', D: 'dry' },
      marks: ['hz-sun', 'hz-flood', 'hz-heat', 'im-cow', 'im-fish', 'im-water'] },
    { zones: ['droughtA', 'floodB', 'heatD', 'ring1', 'ring2'], city: 'focus' },
    {},
  ],
  // Slide 5: processing and packaging. Hazards at the mill and its store; the other sites in the foodshed.
  processing: [
    { ...calm, camera: 'processing', pins: ['processing'], veil: 0.4 },
    { pinWarn: ['processing'], marks: ['hz-p-heat', 'hz-p-storm', 'hz-p-humid'] },
    { camera: 'wide', marks: ['site-B', 'site-city', 'site-port', 'site-C'] },
    {},
  ],
  // Slide 6: distributing and retailing. A flood cuts a road and a storm hits the port; how well regions connect.
  distributing: [
    { ...calm, camera: 'route', route: 'A', pins: ['distributing'], flows: { ...faded, A: 'normal' }, veil: 0.4 },
    { camera: 'wide', route: null, zones: ['floodRoad'], flows: { ...faded, A: 'normal', B: 'hit', port: 'hit' },
      marks: ['roadblock', 'truck-stuck', 'cost', 'port-storm', 'port-ship'] },
    { flows: { ...flowing, B: 'hit', port: 'hit' }, city: 'alert', lift: true },
    {},
  ],
  // Slide 7: consuming. Hazards in the city; how diverse its food is.
  consuming: [
    { ...calm, camera: 'consuming', pins: ['consuming'], city: 'focus', veil: 0.4 },
    { marks: ['c-water', 'c-safety', 'c-disease', 'c-nutri'] },
    { flows: { ...flowing } },
    {},
  ],
  // Slide 8: from climate data to foodshed indicators (the map rests behind the diagram).
  data: [
    { ...calm, camera: 'wide', dim: 0.86 },
    {},
    {},
    { dim: 0.74, flows: { ...flowing }, outline: 'abroad', city: 'focus' },
  ],
  // Slide 9: time horizons (the map rests behind the time axis).
  horizons: [
    { ...calm, camera: 'wide', dim: 0.78 },
    {}, {}, {},
  ],
  // Slide 10: summary. The whole foodshed, then the two lenses.
  summary: [
    { regions: allWet, flows: flowing, outline: 'abroad', camera: 'wide', city: 'focus' },
    { outlineLabel: true, dim: 0.25 },
    {},
    { outlineLabel: false, dim: 0.94 }, // the Zimbabwe exercise takes over
  ],
}

export function sceneState(name, click) {
  const steps = scenes[name]
  if (!steps) return null
  let state = { ...base }
  for (let k = 0; k <= Math.min(click, steps.length - 1); k++) state = { ...state, ...steps[k] }
  return state
}
