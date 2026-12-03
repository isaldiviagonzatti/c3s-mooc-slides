<script setup>
// One map for the whole clip: realistic relief + crisp vectors + foodshed and climate overlays.
import { computed } from 'vue'
import { geoPath, geoDistance, geoInterpolate } from 'd3-geo'
import { polygonHull } from 'd3-polygon'
import { line, curveCatmullRomClosed, curveBasis } from 'd3-shape'
import ReliefLayer from './ReliefLayer.vue'
import BaseCanvas from './BaseCanvas.vue'
import { regional } from './geo.js'
import { useCamera, projectionFor } from './camera.js'
import { city, suppliers, overseas, cameras, supplierParcels, supplierOutline } from './scenario.js'
import starfield from '../../template-originals/ppt/media/image7.png'

const props = defineProps({
  view: { type: [String, Object], default: 'national' },
  duration: { type: Number, default: 2200 },
  focus: Boolean, // dim countries other than Zimbabwe
  showSuppliers: { type: Array, default: () => [] },
  showFlows: { type: Array, default: () => [] },
  disrupted: { type: Array, default: () => [] },
  envelope: { type: String, default: null }, // 'national' | 'abroad'
  overseasArcs: Boolean,
  anomaly: { type: String, default: null }, // 'all' | 'dry' | 'dryonly'
  cityRain: Boolean,
  drought: Boolean,
  cityMode: { type: String, default: 'marker' }, // 'none' | 'marker' | 'highlight' | 'alert'
  cityCaption: { type: String, default: '' },
  labels: { type: Array, default: () => [] },
  markers: { type: Array, default: () => [] },
  routes: { type: Array, default: () => [] }, // [{ from, to, text }]
  context: { type: Boolean, default: true }, // country names and towns
  dimRight: { type: Boolean, default: true },
})

const target = computed(() => typeof props.view === 'string' ? cameras[props.view] : props.view)
const camera = useCamera(() => target.value, () => props.duration)
const projection = computed(() => projectionFor(camera.value))
const path = computed(() => geoPath(projection.value))
const k = computed(() => camera.value.scale)

const visible = lonlat => geoDistance(lonlat, [camera.value.lon, camera.value.lat]) < Math.PI / 2 - 0.02
const xy = lonlat => projection.value.point(lonlat)

// Static geometry, built once.
const parcels = Object.fromEntries(suppliers.map(s => [s.id, supplierParcels(s)]))
const countryLabels = [
  { name: 'ZIMBABWE', lonlat: [31.35, -20.95], main: true, minK: 4000 },
  { name: 'ZAMBIA', lonlat: [26.3, -13.6] },
  { name: 'MOZAMBIQUE', lonlat: [33.7, -21.6] },
  { name: 'BOTSWANA', lonlat: [24.4, -21.9] },
  { name: 'SOUTH AFRICA', lonlat: [24.6, -29.4] },
  { name: 'MALAWI', lonlat: [33.9, -12.6] },
]
const towns = ['Bulawayo', 'Mutare', 'Lusaka', 'Johannesburg', 'Maputo', 'Beira', 'Lilongwe', 'Gaborone', 'Masvingo']
  .map(n => regional.places.find(p => p.name === n)).filter(Boolean)

const fade = (lo, hi) => Math.max(0, Math.min(1, (k.value - lo) / (hi - lo)))
const zoomedIn = computed(() => fade(1400, 2600))

const cityXY = computed(() => xy(city.lonlat))


function curve(a, b, bend = 0.16) {
  const [x1, y1] = a, [x2, y2] = b
  const mx = (x1 + x2) / 2, my = (y1 + y2) / 2
  const dx = x2 - x1, dy = y2 - y1
  return `M${x1},${y1} Q${mx - dy * bend},${my + dx * bend} ${x2},${y2}`
}

const flowList = computed(() => suppliers.map(s => {
  const from = xy(s.center), to = cityXY.value
  return {
    id: s.id,
    shown: props.showFlows.includes(s.id),
    disrupted: props.disrupted.includes(s.id),
    width: 3 + s.share * 46 * Math.min(1, Math.sqrt(k.value / 6000)),
    d: s.ring ? null : curve(from, to, s.tier === 'abroad' ? 0.12 : 0.18),
    delay: s.tier === 'national' ? 1100 : s.tier === 'abroad' ? 500 : 200,
  }
}).filter(f => f.d))

const supplierList = computed(() => suppliers.map(s => {
  const shown = props.showSuppliers.includes(s.id)
  const [rx, ry] = s.ring ? [s.ring[1], s.ring[1]] : s.radius
  const px = k.value * Math.PI / 180
  return {
    ...s, shown,
    disrupted: props.disrupted.includes(s.id),
    delay: s.tier === 'national' ? 900 : s.tier === 'abroad' ? 300 : 0,
    halo: shown ? { c: xy(s.center), rx: (rx + 0.3) * px, ry: (ry + 0.3) * px } : null,
    paths: shown ? parcels[s.id].map(g => path.value(g)) : [],
  }
}))

const envelopePath = computed(() => {
  if (!props.envelope) return ''
  const tiers = props.envelope === 'abroad' ? ['nearby', 'national', 'abroad'] : ['nearby', 'national']
  const pts = suppliers.filter(s => tiers.includes(s.tier)).flatMap(s => supplierOutline(s, s.tier === 'abroad' ? 0.45 : 0.28))
  const hull = polygonHull(pts)
  return line().curve(curveCatmullRomClosed.alpha(0.6))(hull.map(xy))
})

const arcs = computed(() => !props.overseasArcs ? [] : overseas.map(o => {
  const interp = geoInterpolate(o.lonlat, city.lonlat)
  const c = [camera.value.x, camera.value.y]
  const pts = []
  for (let i = 0; i <= 48; i++) {
    const t = i / 48, ll = interp(t)
    if (!visible(ll)) continue
    const [px, py] = xy(ll)
    const lift = 1 + 0.16 * Math.sin(Math.PI * t)
    pts.push([c[0] + (px - c[0]) * lift, c[1] + (py - c[1]) * lift])
  }
  return { ...o, d: pts.length > 1 ? line().curve(curveBasis)(pts) : '', origin: visible(o.lonlat) ? xy(o.lonlat) : null }
}))

const droughtCenters = [[30.0, -17.25], [29.65, -18.95]]
const placed = items => items.filter(i => visible(i.lonlat)).map(i => ({ ...i, xy: xy(i.lonlat) }))
// Keep context labels out of the heading area.
const placedContext = items => placed(items).filter(i => !(i.xy[1] < 190 && i.xy[0] < 1180))

const routeList = computed(() => props.routes.filter(r => r.shown !== false).map(r => {
  const a = xy(r.from), b = xy(r.to)
  return { ...r, d: curve(a, b, 0.1), mid: [(a[0] + b[0]) / 2 - (b[1] - a[1]) * 0.05, (a[1] + b[1]) / 2 + (b[0] - a[0]) * 0.05] }
}))

defineExpose({ camera })
</script>

<template>
  <div class="atlas">
    <img class="atlas-space" :src="starfield" alt="">
    <svg class="atlas-svg" viewBox="0 0 1920 1080" aria-hidden="true">
      <defs>
        <radialGradient id="atlas-halo">
          <stop offset="0.86" stop-color="#7fb8ff" stop-opacity="0.55" />
          <stop offset="0.93" stop-color="#4c7fd8" stop-opacity="0.18" />
          <stop offset="1" stop-color="#2a4ea8" stop-opacity="0" />
        </radialGradient>
      </defs>
      <circle :cx="camera.x" :cy="camera.y" :r="camera.scale * 1.16" fill="url(#atlas-halo)" />
    </svg>
    <ReliefLayer :camera="camera" :anomaly="anomaly" />
    <BaseCanvas :camera="camera" :focus="focus" />
    <svg class="atlas-svg" viewBox="0 0 1920 1080" role="img" aria-label="Map of the city and the regions that supply its food">
      <defs>
        <radialGradient id="halo-gold"><stop stop-color="#ffcf4d" stop-opacity="0.55" /><stop offset="0.6" stop-color="#ffcf4d" stop-opacity="0.28" /><stop offset="1" stop-color="#ffcf4d" stop-opacity="0" /></radialGradient>
        <radialGradient id="halo-hot"><stop stop-color="#ff6a2a" stop-opacity="0.7" /><stop offset="0.6" stop-color="#ff6a2a" stop-opacity="0.35" /><stop offset="1" stop-color="#ff6a2a" stop-opacity="0" /></radialGradient>
        <radialGradient id="city-glow"><stop stop-color="#fff6d8" /><stop offset="0.35" stop-color="#ffd98a" stop-opacity="0.75" /><stop offset="1" stop-color="#ffb84d" stop-opacity="0" /></radialGradient>
        <radialGradient id="sun-glow"><stop stop-color="#fff1b0" /><stop offset="0.4" stop-color="#ffb23e" stop-opacity="0.8" /><stop offset="1" stop-color="#ff7a1a" stop-opacity="0" /></radialGradient>
        <linearGradient id="cloud-fill" x2="0" y2="1"><stop stop-color="#ffffff" /><stop offset="1" stop-color="#b9c7da" /></linearGradient>
        <linearGradient id="dim-right" x1="0" x2="1"><stop offset="0.5" stop-color="#03122b" stop-opacity="0" /><stop offset="1" stop-color="#03122b" stop-opacity="0.55" /></linearGradient>
        <linearGradient id="dim-top" x2="0" y2="1"><stop stop-color="#03122b" stop-opacity="0.7" /><stop offset="0.25" stop-color="#03122b" stop-opacity="0" /></linearGradient>
      </defs>

      <!-- Context labels -->
      <g v-if="context && zoomedIn > 0" :style="{ opacity: zoomedIn }">
        <g v-for="t in placedContext(towns)" :key="t.name" class="fade" :style="{ opacity: k > 2000 && k < 16000 ? 0.75 : 0 }">
          <circle :cx="t.xy[0]" :cy="t.xy[1]" r="3.5" fill="#fff" />
          <text :x="t.xy[0] + 9" :y="t.xy[1] + 6" class="town-label">{{ t.name }}</text>
        </g>
        <text v-for="c in placedContext(countryLabels)" :key="c.name" :x="c.xy[0]" :y="c.xy[1]" text-anchor="middle"
          class="country-label fade" :class="{ main: c.main }" :style="{ opacity: k < 12000 && k > (c.minK ?? 0) ? (c.main ? 0.9 : 0.6) : 0 }">{{ c.name }}</text>
      </g>

      <!-- Foodshed envelope -->
      <path v-if="envelopePath" :d="envelopePath" class="envelope-fill" />
      <path :d="envelopePath" pathLength="1" class="envelope-line" :class="{ drawn: envelope }" />

      <!-- Supply regions -->
      <template v-for="s in supplierList" :key="s.id">
        <Transition name="pop" appear>
          <g v-if="s.shown" class="supplier" :class="{ disrupted: s.disrupted }" :style="{ '--delay': s.delay + 'ms' }">
            <ellipse :cx="s.halo.c[0]" :cy="s.halo.c[1]" :rx="s.halo.rx" :ry="s.halo.ry" :fill="s.disrupted ? 'url(#halo-hot)' : 'url(#halo-gold)'" />
            <path v-for="(d, i) in s.paths" :key="i" :d="d" :class="'parcel parcel-' + i" />
          </g>
        </Transition>
      </template>

      <!-- Flows to the city -->
      <template v-for="f in flowList" :key="f.id">
        <Transition name="pop" appear>
          <g v-if="f.shown" class="flow" :class="{ disrupted: f.disrupted }" :style="{ '--delay': f.delay + 'ms' }">
            <path :d="f.d" pathLength="1" class="flow-base flow-casing" :stroke-width="f.width + 4" />
            <path :d="f.d" pathLength="1" class="flow-base" :stroke-width="f.width" />
            <path :d="f.d" class="flow-particles" :stroke-width="Math.max(3, f.width * 0.45)" />
          </g>
        </Transition>
      </template>

      <!-- Overseas arcs on the globe -->
      <Transition name="pop" appear><g v-if="overseasArcs" style="--delay: 1400ms"><g v-for="a in arcs" :key="a.id">
        <path :d="a.d" class="arc-glow" />
        <path :d="a.d" class="arc" />
        <path :d="a.d" class="flow-particles arc-particles" />
        <g v-if="a.origin">
          <circle :cx="a.origin[0]" :cy="a.origin[1]" r="7" fill="#ffc94a" stroke="#fff" stroke-width="2" />
        </g>
      </g></g></Transition>

      <!-- Drought over supply regions -->
      <Transition name="pop" appear><g v-if="drought" style="--delay: 600ms">
        <g v-for="(c, i) in droughtCenters" :key="i" :transform="'translate(' + (xy(c)[0] - 78) + ',' + (xy(c)[1] - 44) + ')'">
          <g class="sun" :style="{ animationDelay: -i * 1.3 + 's' }">
            <circle r="46" fill="url(#sun-glow)" opacity="0.8" />
            <g stroke="#ffe7a0" stroke-width="3.5" stroke-linecap="round">
              <line v-for="a in 8" :key="a" :x1="Math.cos(a * Math.PI / 4) * 20" :y1="Math.sin(a * Math.PI / 4) * 20" :x2="Math.cos(a * Math.PI / 4) * 28" :y2="Math.sin(a * Math.PI / 4) * 28" />
            </g>
            <circle r="14" fill="#ffe08a" stroke="#fff6cf" stroke-width="2.5" />
          </g>
        </g>
      </g></Transition>

      <!-- Free route lines and markers (opening slide) -->
      <g v-for="r in routeList" :key="r.text">
        <path :d="r.d" fill="none" stroke="#061a3a" stroke-opacity="0.45" stroke-width="10" stroke-linecap="round" />
        <path :d="r.d" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" class="route-dash" />
        <g :transform="'translate(' + r.mid.join(',') + ')'">
          <rect x="-86" y="-24" width="172" height="44" rx="22" fill="#061a3a" fill-opacity="0.85" stroke="#fff" stroke-opacity="0.5" />
          <text y="8" text-anchor="middle" class="route-label">{{ r.text }}</text>
        </g>
      </g>

      <!-- City -->
      <g v-if="cityMode !== 'none'" :transform="'translate(' + cityXY.join(',') + ')'" class="city" :class="cityMode">
        <circle r="56" fill="url(#city-glow)" class="city-glow" opacity="0.8" />
        <circle r="34" class="city-ring" />
        <circle r="34" class="city-ring ring2" />
        <circle r="11" fill="#fff" stroke="#0a2a5c" stroke-width="3" />
        <text x="26" y="-22" class="city-label">{{ city.name }}</text>
        <text v-if="cityCaption" x="27" y="12" class="city-caption">{{ cityCaption }}</text>
      </g>

      <!-- Rain over the city -->
      <Transition name="pop" appear><g v-if="cityRain" style="--delay: 1000ms" :transform="'translate(' + (cityXY[0] + 4) + ',' + (cityXY[1] - 128) + ')'">
        <g class="rain">
          <line v-for="i in 16" :key="i" :x1="-62 + i * 8" y1="30" :x2="-70 + i * 8" y2="58" :style="{ animationDelay: (i * 137 % 900) / -1000 + 's' }" />
        </g>
        <g class="cloud">
          <circle cx="-38" cy="18" r="26" /><circle cx="-6" cy="2" r="36" /><circle cx="32" cy="14" r="28" /><circle cx="58" cy="26" r="18" />
          <rect x="-64" y="18" width="140" height="28" rx="14" />
        </g>
      </g></Transition>

      <!-- Labels supplied by the slide -->
      <g v-for="l in placed(labels)" :key="l.id ?? l.text" class="fade map-callout" :class="l.tone" :style="{ opacity: l.shown === false ? 0 : 1, transitionDelay: (l.shown !== false && l.delay ? l.delay : 0) + 'ms' }">
        <line v-if="l.line" :x1="l.xy[0]" :y1="l.xy[1]" :x2="l.xy[0] + (l.dx || 0)" :y2="l.xy[1] + (l.dy || 0)" class="callout-line" />
        <text :x="l.xy[0] + (l.dx || 0)" :y="l.xy[1] + (l.dy || 0) + (l.dy < 0 ? -12 : 30)" :text-anchor="l.anchor || 'middle'" class="callout-text">{{ l.text }}</text>
        <text v-if="l.sub" :x="l.xy[0] + (l.dx || 0)" :y="l.xy[1] + (l.dy || 0) + (l.dy < 0 ? -12 : 30) + 30" :text-anchor="l.anchor || 'middle'" class="callout-sub">{{ l.sub }}</text>
      </g>

      <g v-for="m in placed(markers.filter(m => m.shown !== false))" :key="m.id" :transform="'translate(' + m.xy.join(',') + ')'">
        <circle r="30" :fill="m.color || '#e2702f'" fill-opacity="0.28" class="marker-pulse" />
        <circle r="13" :fill="m.color || '#e2702f'" stroke="#fff" stroke-width="3" />
        <text :x="m.anchor === 'end' ? -24 : 24" y="9" :text-anchor="m.anchor || 'start'" class="callout-text">{{ m.label }}</text>
      </g>

      <rect v-if="dimRight" width="1920" height="1080" fill="url(#dim-right)" pointer-events="none" />
      <rect width="1920" height="1080" fill="url(#dim-top)" pointer-events="none" />
      <slot name="svg" :xy="xy" :camera="camera" />
    </svg>
    <slot :xy="xy" :camera="camera" />
  </div>
</template>

<style scoped>
.atlas { position: absolute; inset: 0; overflow: hidden; background: #021430; }
.atlas-space { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
.atlas-svg { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; }
.fade { transition: opacity 900ms ease; }

.town-label { fill: #fff; font: 600 20px Arial, sans-serif; paint-order: stroke; stroke: #06183a; stroke-width: 4px; stroke-opacity: 0.6; }
.country-label { fill: #fff; font: 700 22px Arial, sans-serif; letter-spacing: 0.32em; paint-order: stroke; stroke: #06183a; stroke-width: 5px; stroke-opacity: 0.5; }
.country-label.main { font-size: 30px; letter-spacing: 0.4em; }

.pop-enter-active { transition: opacity 900ms ease var(--delay, 0ms); }
.pop-leave-active { transition: opacity 350ms ease; }
.pop-enter-from, .pop-leave-to { opacity: 0; }

.envelope-fill { fill: #ffd25e; fill-opacity: 0.07; }
.envelope-line { fill: none; stroke: #ffd25e; stroke-width: 3; stroke-dasharray: 1 1; stroke-dashoffset: 1; stroke-linejoin: round; transition: stroke-dashoffset 2400ms ease 1200ms; opacity: .95; }
.envelope-line.drawn { stroke-dashoffset: 0; }

.parcel { stroke: #4b3510; stroke-opacity: 0.45; stroke-width: 0.6; transition: fill 900ms ease; }
.parcel-0 { fill: #f2c94c; } .parcel-1 { fill: #d9a531; } .parcel-2 { fill: #f7dc7c; }
.supplier.disrupted .parcel-0 { fill: #c98a3a; } .supplier.disrupted .parcel-1 { fill: #a8662b; } .supplier.disrupted .parcel-2 { fill: #d9a35c; }

.flow-base { fill: none; stroke: #ffd25e; stroke-opacity: 0.8; stroke-linecap: round; stroke-dasharray: 1 1; animation: draw 1300ms ease var(--delay, 0ms) both; transition: stroke 800ms ease, stroke-opacity 800ms; }
@keyframes draw { from { stroke-dashoffset: 1; } to { stroke-dashoffset: 0; } }
.flow-base.flow-casing { stroke: #2a1a05; stroke-opacity: 0.35; }
.flow.disrupted .flow-base.flow-casing { stroke: #2a0d02; stroke-opacity: 0.4; }
.flow-particles { fill: none; stroke: #fff6d6; stroke-linecap: round; stroke-dasharray: 0.1 26; animation: flow 1.6s linear infinite; }
.flow.disrupted .flow-base { stroke: #ff7a35; stroke-opacity: 0.8; }
.flow.disrupted .flow-particles { stroke: #ffb27a; stroke-dasharray: 0.1 40; animation-duration: 4.5s; }
@keyframes flow { to { stroke-dashoffset: -26.1; } }
.arc { fill: none; stroke: #ffd25e; stroke-width: 4; stroke-opacity: 0.9; }
.arc-glow { fill: none; stroke: #ffcf4d; stroke-width: 12; stroke-opacity: 0.18; stroke-linecap: round; }
.arc-particles { stroke-width: 4; opacity: 1; }

.sun { animation: sun 3.2s ease-in-out infinite alternate; transform-box: fill-box; }
@keyframes sun { from { opacity: .82; } to { opacity: 1; } }

.route-dash { animation: route 1.2s linear infinite; stroke-dasharray: 0.1 16; }
@keyframes route { to { stroke-dashoffset: -16.1; } }
.route-label { fill: #fff; font: 700 22px Arial, sans-serif; }

.city-label { fill: #fff; font: 900 36px "Arial Black", Arial, sans-serif; paint-order: stroke; stroke: #06183a; stroke-width: 7px; stroke-opacity: 0.75; }
.city-caption { fill: #ffe7a8; font: 700 22px Arial, sans-serif; paint-order: stroke; stroke: #06183a; stroke-width: 5px; stroke-opacity: 0.7; }
.city-ring { fill: none; stroke: #fff; stroke-width: 3; opacity: 0; transform-box: fill-box; transform-origin: center; }
.city.highlight .city-ring, .city.alert .city-ring { animation: ring 2.4s ease-out infinite; }
.city .ring2 { animation-delay: 1.2s !important; }
.city.alert .city-ring { stroke: #ff7a35; stroke-width: 4; }
.city.alert .city-glow { filter: hue-rotate(-25deg) saturate(1.6); }
@keyframes ring { from { transform: scale(.4); opacity: .9; } to { transform: scale(2.6); opacity: 0; } }

.cloud { fill: url(#cloud-fill); filter: drop-shadow(0 6px 10px rgba(0, 10, 40, .45)); }
.rain line { stroke: #a8dcff; stroke-width: 3; stroke-linecap: round; animation: rain .9s linear infinite; }
@keyframes rain { from { transform: translateY(-14px); opacity: 0; } 30% { opacity: 1; } to { transform: translateY(46px); opacity: 0; } }

.callout-line { stroke: #fff; stroke-width: 2; stroke-opacity: .7; }
.callout-text { fill: #fff; font: 800 28px Arial, sans-serif; paint-order: stroke; stroke: #06183a; stroke-width: 7px; stroke-opacity: 0.8; }
.callout-sub { fill: #ffe7a8; font: 700 21px Arial, sans-serif; paint-order: stroke; stroke: #06183a; stroke-width: 5px; stroke-opacity: 0.8; }
.map-callout.hazard .callout-text { fill: #ffc7a6; }
.map-callout.gold .callout-text { fill: #ffd25e; font-size: 30px; }
.marker-pulse { animation: marker 2s ease-out infinite; transform-box: fill-box; transform-origin: center; }
@keyframes marker { from { transform: scale(.6); opacity: 1; } to { transform: scale(1.8); opacity: 0; } }

@media (prefers-reduced-motion: reduce) {
  .flow-particles, .route-dash, .rain line, .city-ring, .marker-pulse, .sun { animation: none; }
}
</style>
