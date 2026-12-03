<script setup>
// The illustrated map behind every story slide. `state` comes from scenes.js.
import { computed, onBeforeUnmount, shallowRef, watch } from 'vue'
import { interpolateZoom } from 'd3-interpolate'
import { easeCubicInOut } from 'd3-ease'
import { line, curveCatmullRomClosed } from 'd3-shape'
import { icons } from './icons.js'
import { cameras } from './scenes.js'
import * as world from './world.js'
import { useCamera, projectionFor } from '../atlas/camera.js'
import StoryGlobe from './StoryGlobe.vue'

const props = defineProps({
  state: { type: Object, required: true },
  preloadGlobe: Boolean,
})

// --- Cameras -------------------------------------------------------------
// Map camera: centre and zoom in map units, flown along a smooth zoom-and-pan curve.
const SCREEN = { x: 600, y: 580 } // where the camera centre sits on screen (left of the presenter)
const mapTarget = computed(() => cameras[props.state.camera] || cameras.country)
const mapCam = shallowRef({ ...mapTarget.value })
let frame = 0
watch(mapTarget, (to, from) => {
  if (to === from) return
  cancelAnimationFrame(frame)
  const start = { ...mapCam.value }
  const zoom = interpolateZoom([start.x, start.y, 1000 / start.z], [to.x, to.y, 1000 / to.z])
  const ms = Math.min(3200, Math.max(1500, zoom.duration * 0.9))
  const t0 = performance.now()
  const tick = now => {
    const t = Math.min(1, (now - t0) / ms)
    const [x, y, w] = zoom(easeCubicInOut(t))
    mapCam.value = { x, y, z: 1000 / w }
    if (t < 1) frame = requestAnimationFrame(tick)
  }
  frame = requestAnimationFrame(tick)
})
onBeforeUnmount(() => cancelAnimationFrame(frame))

// Globe camera: at rest it holds the map's place on Earth at map scale; "abroad" flies out to the globe.
const [lon0, lat0] = world.anchor.lonlat
const AT_MAP = { lon: lon0, lat: lat0, scale: world.S0, x: SCREEN.x, y: SCREEN.y }
const GLOBE = { lon: 14, lat: -4, scale: 330, x: 600, y: 575 }
const globeCam = useCamera(() => (props.state.globe ? GLOBE : AT_MAP), () => 2800)
const k = computed(() => globeCam.value.scale / world.S0)
const smooth = (a, b, v) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t) }
// The map fades out before the edges of its land can come into view.
const mapAlpha = computed(() => smooth(0.5, 0.9, k.value))
const showGlobe = computed(() => props.preloadGlobe || props.state.globe || k.value < 0.98)
const globeAlpha = computed(() => 1 - smooth(0.55, 0.97, k.value))

// Far out, the map sits on its place on the globe (anchored at zoom 1). Close in, it follows its own camera.
// Between the two it blends, so coming back from the globe never jumps.
const view = computed(() => {
  const c = mapCam.value, kk = k.value
  const [px, py] = kk > 0.999 ? [SCREEN.x, SCREEN.y] : projectionFor(globeCam.value).point(world.anchor.lonlat)
  const w = smooth(0.6, 0.999, kk), [ax, ay] = world.anchor.map
  const s = kk * ((1 - w) + w * c.z)
  const cx = kk * ((1 - w) * ax + w * c.z * c.x) / s, cy = kk * ((1 - w) * ay + w * c.z * c.y) / s
  return { px, py, s, cx, cy }
})
const worldTransform = computed(() => {
  const v = view.value
  return `translate(${v.px.toFixed(2)},${v.py.toFixed(2)}) scale(${v.s.toFixed(4)}) translate(${(-v.cx).toFixed(2)},${(-v.cy).toFixed(2)})`
})
// Pins keep the same size on screen whatever the zoom.
const inv = computed(() => 1 / view.value.s)

// --- Map content ------------------------------------------------------------
const regionIds = Object.keys(world.regions)
const plots = Object.fromEntries(regionIds.map(id => [id, world.plots(id)]))
const spots = Object.fromEntries(regionIds.map(id => [id, world.iconSpots(id)]))
const routes = ['A', 'B', 'C', 'D', 'E', 'port', 'border']
const outline = computed(() => (props.state.outline ? world.outlines[props.state.outline] : world.outlines.two))
// The outline morphs point by point (all outlines share the same number of points).
const outlinePts = shallowRef(outline.value.pts)
let morph = 0
watch(outline, to => {
  cancelAnimationFrame(morph)
  const from = outlinePts.value, t0 = performance.now()
  const tick = now => {
    const t = easeCubicInOut(Math.min(1, (now - t0) / 1500))
    outlinePts.value = from.map((p, i) => [p[0] + (to.pts[i][0] - p[0]) * t, p[1] + (to.pts[i][1] - p[1]) * t])
    if (t < 1) morph = requestAnimationFrame(tick)
  }
  morph = requestAnimationFrame(tick)
})
onBeforeUnmount(() => cancelAnimationFrame(morph))
const outlineCurve = line().curve(curveCatmullRomClosed.alpha(0.5))
const outlineD = computed(() => outlineCurve(outlinePts.value))
// Hazard zones and icon markers (listed per click in scenes.js).
const zoneIds = Object.keys(world.zones)
const markIds = Object.keys(world.marks)
const has = (list, id) => (props.state[list] || []).includes(id)
const markSize = id => world.marks[id].size || 68
// Pins for the food system activities: icons only (the narration names them).
const pinDefs = {
  producing: { x: world.regions.A.x - 10, y: world.regions.A.y - 6, icon: 'ear-of-corn' },
  processing: { x: 500, y: 422, icon: 'barn' },
  consuming: { x: world.city.x + 4, y: world.city.y - 8, icon: 'fork-and-knife-with-plate' },
}
// Distributing is the truck itself, driving between the mill and the city.
const truckRoad = 'M535,432 C595,446 635,472 680,500'
// A small, muted skyline for the city (in the map's own style).
const skyline = [[-30, 14, 30, '#6c7a8c'], [-15, 16, 52, '#4a5a70'], [2, 14, 40, '#5d6b7e'], [17, 13, 26, '#76838f']]
// Field colours by state (fills, not CSS filters: filters on SVG groups leave edge artefacts).
const dryFill = ['#e0bd7e', '#d6ab68', '#e8cb92']
const idleFill = ['#d9d6b4', '#d2cfaa', '#dfdcbc']
const parcelFill = (id, p, i) => ({ dry: dryFill, idle: idleFill }[props.state.regions[id] || 'idle']?.[i % 3] ?? p.c)
const cityBlocks = (() => {
  const out = []
  for (let i = 0; i < 70; i++) {
    const a = i * 2.39996, d = 10 + Math.sqrt(i) * 9.5
    out.push({ x: world.city.x + Math.cos(a) * d * 1.2, y: world.city.y + Math.sin(a) * d * 0.9, w: 9 + (i * 7 % 9), h: 7 + (i * 5 % 8), c: i % 3 })
  }
  return out
})()
const droughtZone = 'M300,360 C330,300 470,290 520,360 C565,425 555,520 575,600 C600,700 590,820 480,840 C380,860 330,780 330,690 C330,600 270,560 270,480 C270,430 280,390 300,360Z'
</script>

<template>
  <div class="story-root">
  <StoryGlobe v-if="showGlobe" :camera="globeCam" :arcs="state.globe" :style="{ opacity: globeAlpha }" />
  <svg class="story-map" viewBox="0 0 1920 1080" aria-hidden="true">
    <defs>
      <symbol v-for="(body, name) in icons" :id="'i-' + name" :key="name" viewBox="0 0 32 32" v-html="body" />
      <radialGradient id="sm-window" cx="0.5" cy="0.5" r="0.5">
        <stop offset="0.72" stop-color="#fff" />
        <stop offset="1" stop-color="#000" />
      </radialGradient>
      <linearGradient id="sm-top" x2="0" y2="1"><stop stop-color="#000" /><stop offset="1" stop-color="#000" stop-opacity="0" /></linearGradient>
      <mask id="sm-mask" maskUnits="userSpaceOnUse" x="0" y="0" width="1920" height="1080">
        <ellipse cx="610" cy="590" rx="790" ry="600" fill="url(#sm-window)" />
        <rect width="1920" height="150" fill="url(#sm-top)" />
      </mask>
      <radialGradient id="sm-green"><stop stop-color="#d7e2b3" /><stop offset="1" stop-color="#d7e2b3" stop-opacity="0" /></radialGradient>
      <radialGradient id="sm-drought"><stop stop-color="#f08c3a" stop-opacity="0.42" /><stop offset="0.7" stop-color="#f08c3a" stop-opacity="0.26" /><stop offset="1" stop-color="#f08c3a" stop-opacity="0.08" /></radialGradient>
      <pattern id="sm-hatch" width="16" height="16" patternUnits="userSpaceOnUse" patternTransform="rotate(35)"><path d="M0,0V16" stroke="#c8641f" stroke-opacity="0.35" stroke-width="3" /></pattern>
      <radialGradient id="sm-city"><stop stop-color="#fff3c9" stop-opacity="0.95" /><stop offset="0.5" stop-color="#ffd86e" stop-opacity="0.45" /><stop offset="1" stop-color="#ffd86e" stop-opacity="0" /></radialGradient>
      <filter id="sm-dry"><feColorMatrix type="matrix" values="0.42 0.42 0.12 0 0.08  0.36 0.38 0.1 0 0.05  0.24 0.26 0.08 0 0.02  0 0 0 0.85 0" /></filter>
      <radialGradient id="sm-flood"><stop stop-color="#3d8fd6" stop-opacity="0.5" /><stop offset="0.7" stop-color="#3d8fd6" stop-opacity="0.32" /><stop offset="1" stop-color="#3d8fd6" stop-opacity="0.1" /></radialGradient>
      <pattern id="sm-waves" width="40" height="18" patternUnits="userSpaceOnUse"><path d="M0,9 Q10,2 20,9 T40,9" fill="none" stroke="#1f6fb8" stroke-opacity="0.45" stroke-width="3" /></pattern>
      <radialGradient id="sm-heat"><stop stop-color="#e0442a" stop-opacity="0.42" /><stop offset="0.7" stop-color="#e0442a" stop-opacity="0.26" /><stop offset="1" stop-color="#e0442a" stop-opacity="0.08" /></radialGradient>
      <pattern id="sm-heat-hatch" width="16" height="16" patternUnits="userSpaceOnUse" patternTransform="rotate(-35)"><path d="M0,0V16" stroke="#b8322a" stroke-opacity="0.3" stroke-width="3" /></pattern>
      <filter id="sm-shadow" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx="0" dy="4" stdDeviation="5" flood-color="#2b2410" flood-opacity="0.3" /></filter>
    </defs>

    <g mask="url(#sm-mask)" :style="{ opacity: mapAlpha }">
      <g :transform="worldTransform">
        <!-- Land, neighbours, sea, river, relief -->
        <rect x="-3000" y="-3000" width="7000" height="7000" fill="#efe7cb" />
        <ellipse cx="900" cy="350" rx="420" ry="300" fill="url(#sm-green)" />
        <ellipse cx="760" cy="760" rx="380" ry="260" fill="url(#sm-green)" />
        <path :d="world.sea" fill="#9fd0d6" />
        <path :d="world.coast" fill="none" stroke="#fffaf0" stroke-width="5" stroke-opacity="0.8" />
        <path :d="world.river" fill="none" stroke="#8cc6d0" stroke-width="11" stroke-linecap="round" />
        <path :d="world.river" fill="none" stroke="#b9e1e6" stroke-width="4" stroke-linecap="round" />

        <!-- Farmland: shown only where it matters for the story -->
        <g v-for="id in regionIds" :key="'f' + id" class="fields" :class="[state.regions[id] || 'idle']">
          <path v-for="(p, i) in plots[id]" :key="i" :d="p.d" :fill="parcelFill(id, p, i)" />
        </g>

        <!-- Roads -->
        <path v-for="(d, id) in world.roads" :key="'rc' + id" :d="d" fill="none" stroke="#fbf6e8" stroke-width="10" stroke-linecap="round" />
        <path v-for="(d, id) in world.roads" :key="'r' + id" :d="d" fill="none" stroke="#c7b285" stroke-width="3.5" stroke-linecap="round" />
        <g :transform="`translate(${world.port.x},${world.port.y})`">
          <path d="M-20,8 L20,8 L14,18 L-14,18Z" fill="#8a9aa6" /><rect x="-3" y="-22" width="6" height="30" fill="#8a9aa6" /><path d="M-3,-22 L-26,0 M3,-22 L26,-2" stroke="#8a9aa6" stroke-width="3" />
        </g>

        <!-- Hazard zones on the activity slides -->
        <g v-for="id in zoneIds" :key="'z' + id" class="fade" :class="{ on: has('zones', id) }">
          <template v-if="world.zones[id].type === 'ring'">
            <path :d="world.zones[id].d" fill="#ffc94a" fill-opacity="0.13" stroke="#e0a526" stroke-opacity="0.6" stroke-width="3" />
          </template>
          <template v-else>
            <path :d="world.zones[id].d" :fill="`url(#sm-${world.zones[id].type})`" />
            <path :d="world.zones[id].d" :fill="{ drought: 'url(#sm-hatch)', flood: 'url(#sm-waves)', heat: 'url(#sm-heat-hatch)' }[world.zones[id].type]" />
            <path :d="world.zones[id].d" fill="none" :stroke="{ drought: '#d9772e', flood: '#2f7fc8', heat: '#c8402a' }[world.zones[id].type]" stroke-width="3" stroke-dasharray="10 8" />
          </template>
        </g>

        <!-- Climate hazard: drought over the two main maize regions -->
        <g class="fade" :class="{ on: state.drought }">
          <path :d="droughtZone" fill="url(#sm-drought)" />
          <path :d="droughtZone" fill="url(#sm-hatch)" />
          <path :d="droughtZone" fill="none" stroke="#d9772e" stroke-width="3" stroke-dasharray="10 8" />
        </g>

        <!-- Foodshed outline -->
        <path class="foodshed-edge fade" :class="{ on: state.outline }" :d="outlineD" />

        <!-- Highlighted supply-chain route -->
        <g class="fade" :class="{ on: state.route }">
          <path :d="world.roads.A" fill="none" stroke="#ffd25e" stroke-width="22" stroke-linecap="round" stroke-opacity="0.55" />
        </g>

        <!-- Flows of food along the roads -->
        <g v-for="id in routes" :key="'fl' + id" class="flow fade" :class="[state.flows[id] || '', { on: state.flows[id] }]"
          :style="{ '--w': world.flowWidth[id] }">
          <path class="band" :d="world.roads[id]" />
          <path class="dots" :d="world.roads[id]" />
        </g>

        <!-- Crops -->
        <g v-for="id in regionIds" :key="'c' + id" class="crops" :class="[state.regions[id] || 'idle']">
          <g v-for="(s, i) in spots[id]" :key="i" :transform="`translate(${s.x},${s.y + 18})`">
            <use :href="'#i-' + s.icon" x="-22" y="-40" width="44" height="44" class="good" :style="{ transitionDelay: (i * 70) + 'ms' }" />
            <use :href="'#i-' + s.icon" x="-22" y="-40" width="44" height="44" class="poor" filter="url(#sm-dry)" :style="{ transitionDelay: (i * 70) + 'ms' }" />
          </g>
        </g>
        <g class="fade" :class="{ on: state.drought }">
          <g :transform="`translate(${world.regions.A.x - 85},${world.regions.A.y + 15})`"><use href="#i-sun" class="spin" x="-35" y="-35" width="70" height="70" /></g>
          <g :transform="`translate(${world.regions.B.x + 105},${world.regions.B.y - 85})`"><use href="#i-sun" class="spin" x="-35" y="-35" width="70" height="70" /></g>
        </g>

        <!-- The city -->
        <circle :cx="world.city.x" :cy="world.city.y" r="120" fill="url(#sm-city)" class="fade" :class="{ on: state.city !== 'plain' }" />
        <rect v-for="(b, i) in cityBlocks" :key="'b' + i" :x="b.x - b.w / 2" :y="b.y - b.h / 2" :width="b.w" :height="b.h" rx="1.5"
          :fill="['#a39c8c', '#b8b1a1', '#8f8879'][b.c]" />
        <g :transform="`translate(${world.city.x},${world.city.y + 22})`" filter="url(#sm-shadow)">
          <g v-for="(b, i) in skyline" :key="'s' + i">
            <rect :x="b[0]" :y="-b[2]" :width="b[1]" :height="b[2]" rx="1.5" :fill="b[3]" />
            <rect v-for="r in Math.floor((b[2] - 8) / 9)" :key="r" :x="b[0] + 4" :y="-b[2] + r * 9 - 3" :width="b[1] - 8" height="3" fill="#efe4c4" fill-opacity="0.75" />
          </g>
        </g>
        <circle :cx="world.city.x" :cy="world.city.y" r="86" fill="none" stroke-width="4" class="city-ring fade"
          :class="{ on: state.city !== 'plain', alert: state.city === 'alert' }" />
        <g class="fade" :class="{ on: state.city === 'alert' }">
          <g :transform="`translate(${world.city.x + 59},${world.city.y - 73})`"><use href="#i-warning" x="-25" y="-25" width="50" height="50" class="pulse" /></g>
        </g>
        <!-- A light wash over the map on the supply chain slides, so the icons above it stand out -->
        <rect x="-3000" y="-3000" width="7000" height="7000" fill="#f8f2e2" :style="{ opacity: state.veil }" class="dim" />
        <!-- Distributing, last question: the supply routes and the city come forward, above the wash -->
        <g v-if="state.lift" class="lifted">
          <g v-for="id in routes" :key="'lf' + id" class="flow" :class="[state.flows[id] || '']" :style="{ '--w': world.flowWidth[id] }">
            <path class="band" :d="world.roads[id]" />
            <path class="dots" :d="world.roads[id]" />
          </g>
          <circle :cx="world.city.x" :cy="world.city.y" r="86" fill="none" stroke-width="5" class="city-ring on" :class="{ alert: state.city === 'alert' }" />
          <g v-if="state.city === 'alert'" :transform="`translate(${world.city.x + 59},${world.city.y - 73}) scale(${inv * 1.25})`"><use href="#i-warning" x="-25" y="-25" width="50" height="50" class="pulse" /></g>
        </g>
        <!-- Icon markers: hazards, impacts and sites (constant size on screen) -->
        <g v-for="id in markIds" :key="'m' + id" :transform="`translate(${world.marks[id].x},${world.marks[id].y}) scale(${inv})`">
          <g class="pin" :class="{ on: has('marks', id) }">
            <use :href="'#i-' + world.marks[id].icon" :x="-markSize(id) / 2" :y="-markSize(id) / 2" :width="markSize(id)" :height="markSize(id)" filter="url(#sm-shadow)" />
            <g v-if="world.marks[id].badge" :transform="`translate(${markSize(id) * 0.41},${-markSize(id) * 0.38})`">
              <circle r="19" :fill="['down', 'up'].includes(world.marks[id].badge) ? '#d9412b' : '#fff'" stroke="#fff" stroke-width="3" filter="url(#sm-shadow)" />
              <path v-if="world.marks[id].badge === 'down'" d="M0,-10V8M-7,1L0,9L7,1" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" />
              <path v-else-if="world.marks[id].badge === 'up'" d="M0,10V-8M-7,-1L0,-9L7,-1" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" />
              <use v-else :href="'#i-' + (world.marks[id].badge === 'warn' ? 'warning' : world.marks[id].badge)" x="-14" y="-14" width="28" height="28" />
            </g>
          </g>
        </g>

        <!-- Pins for the food system activities (constant size on screen) -->
        <g v-for="(p, id) in pinDefs" :key="'p' + id" :transform="`translate(${p.x},${p.y}) scale(${inv})`">
          <g class="pin" :class="{ on: state.pins.includes(id) }">
            <circle r="46" fill="#fff" stroke="#f0b429" stroke-width="5" filter="url(#sm-shadow)" />
            <use :href="'#i-' + p.icon" x="-30" y="-30" width="60" height="60" />
            <g class="fade" :class="{ on: (state.pinWarn || []).includes(id) }" transform="translate(36,-36)">
              <circle r="21" fill="#fff" filter="url(#sm-shadow)" />
              <use href="#i-warning" x="-15" y="-15" width="30" height="30" />
            </g>
          </g>
        </g>
        <g>
          <animateMotion :path="truckRoad" dur="5s" repeatCount="indefinite" keyPoints="0.15;0.6" keyTimes="0;1" calcMode="linear" />
          <g :transform="`scale(${inv})`">
            <g class="pin" :class="{ on: state.pins.includes('distributing') }">
              <circle r="46" fill="#fff" stroke="#f0b429" stroke-width="5" filter="url(#sm-shadow)" />
              <use href="#i-delivery-truck" x="-30" y="-30" width="60" height="60" />
            </g>
          </g>
        </g>

        <!-- Foodshed label -->
        <g class="fade" :class="{ on: state.outlineLabel }" :transform="`translate(${outline.top[0]},${outline.top[1]}) scale(${inv})`">
          <rect x="-98" y="-30" width="196" height="60" rx="30" fill="#d99a1c" />
          <text y="11" text-anchor="middle" class="outline-label">Foodshed</text>
        </g>
      </g>
      <rect width="1920" height="1080" fill="#031634" :style="{ opacity: state.dim }" class="dim" />
    </g>
  </svg>
  </div>
</template>

<style scoped>
.story-root, .story-map { position: absolute; inset: 0; width: 100%; height: 100%; }
.fade { opacity: 0; transition: opacity 900ms ease; }
.fade.on { opacity: 1; }
.dim { transition: opacity 900ms ease; pointer-events: none; }

.fields path { transition: fill 1400ms ease; }
.fields { transition: opacity 900ms ease; }
.fields.idle { opacity: 0; }

.crops use { transform-origin: 0 0; transition: transform 600ms cubic-bezier(.3, 1.6, .5, 1), opacity 900ms ease; }
.crops .poor { opacity: 0; transform: scale(0.8) rotate(-10deg); }
.crops.idle .good { opacity: 0; transform: scale(0.3); }
.crops.dry .good { opacity: 0; transform: scale(0.8) rotate(-10deg); }
.crops.dry .poor { opacity: 1; }

.flow .band { fill: none; stroke: #f0b429; stroke-opacity: 0.38; stroke-width: calc(var(--w) * 1px); stroke-linecap: round; transition: stroke 1000ms, stroke-width 1000ms; }
.flow .dots { fill: none; stroke: #e08a00; stroke-width: calc(var(--w) * 0.9px); stroke-linecap: round; stroke-dasharray: 0 calc(var(--w) * 2.6px); animation: flow 1.2s linear infinite; transition: stroke 1000ms; }
.flow.hit .band { stroke: #d9542b; stroke-width: calc(var(--w) * 0.45px); }
.flow.hit .dots { stroke: #c43d1a; stroke-width: calc(var(--w) * 0.4px); stroke-dasharray: 0 calc(var(--w) * 3.4px); animation-duration: 3.5s; }
.flow.faded { opacity: 0.25; }
.lifted { animation: lift-in 900ms ease both; }
@keyframes lift-in { from { opacity: 0; } }
.lifted .flow .band { stroke-opacity: 0.75; stroke: #f5b62a; }
.lifted .flow.hit .band { stroke: #d9412b; animation: blink 1.1s ease-in-out infinite; }
@keyframes blink { 50% { stroke-opacity: 0.15; } }
@keyframes flow { to { stroke-dashoffset: calc(var(--w) * -2.6px); } }

.foodshed-edge { fill: none; stroke: #8a6416; stroke-width: 4; stroke-dasharray: 14 10; stroke-linejoin: round; transition: opacity 900ms ease; }

.city-ring { stroke: #f0b429; transition: opacity 900ms ease, stroke 900ms ease; }
.city-ring.alert { stroke: #d9542b; }
.city-ring.on { animation: ring 2.4s ease-in-out infinite; }
@keyframes ring { 50% { stroke-opacity: 0.35; } }
.pulse { transform-origin: 0 0; animation: pulse 1.6s ease-in-out infinite; }
@keyframes pulse { 50% { transform: scale(1.15); } }
.spin { transform-origin: 0 0; animation: spin 18s linear infinite; }
@keyframes spin { to { transform: rotate(360deg); } }

.pin { opacity: 0; transform: scale(0.4); transition: opacity 500ms ease, transform 600ms cubic-bezier(.3, 1.5, .5, 1); }
.pin.on { opacity: 1; transform: scale(1); }
.outline-label { fill: #fff; font: 900 30px "Arial Black", Arial, sans-serif; }

@media (prefers-reduced-motion: reduce) {
  .flow .dots, .spin, .pulse, .city-ring.on, .lifted .flow.hit .band { animation: none; }
}
</style>
