<script setup>
import { computed } from 'vue'
import { useSlideContext } from '@slidev/client'

const { $clicks: step } = useSlideContext()
const scales = [3.15, 1.8, 1.13, 1, 1, 1]
const scale = computed(() => scales[step.value] ?? 1)
const sources = [
  { id: 'local', step: 1, x: 829, y: 529, label: 'Nearby farms', path: 'M829 529 Q788 496 746 475' },
  { id: 'inland', step: 2, x: 350, y: 283, label: 'Inland farms', path: 'M350 283 C456 295 514 423 746 475' },
  { id: 'border', step: 3, x: 220, y: 478, label: 'Across the border', path: 'M220 478 C451 614 603 501 746 475' },
]
const blocks = Array.from({ length: 95 }, (_, i) => {
  const x = (i % 13) * 9 - 56
  const y = Math.floor(i / 13) * 8 - 28
  return { x, y, width: 3 + (i * 13 % 5), height: 2 + (i * 7 % 4) }
}).filter(({ x, y }) => (x / 62) ** 2 + (y / 38) ** 2 < 1)

const continents = [
  [[-17,35],[-5,36],[11,37],[26,33],[33,31],[43,12],[51,11],[43,-12],[35,-24],[27,-34],[18,-35],[12,-22],[12,-5],[6,4],[-5,5],[-15,11],[-17,22]],
  [[-10,36],[-10,44],[-5,48],[3,52],[8,56],[17,63],[24,70],[36,70],[44,64],[49,58],[38,54],[30,46],[36,41],[28,37],[21,39],[17,45],[8,44],[1,43],[-1,37]],
  [[29,40],[38,53],[51,57],[63,66],[83,73],[110,74],[125,64],[143,56],[134,42],[120,29],[108,20],[104,9],[99,8],[94,20],[88,22],[80,8],[74,17],[68,24],[57,27],[56,17],[48,13],[43,15],[41,27],[36,33]],
  [[-77,9],[-69,12],[-59,8],[-48,1],[-35,-6],[-39,-17],[-47,-26],[-54,-32],[-64,-45],[-68,-55],[-74,-49],[-72,-31],[-76,-21],[-81,-6]],
  [[-60,61],[-51,64],[-44,61],[-45,70],[-30,77],[-19,79],[-22,70],[-32,62],[-43,59],[-53,61]],
  [[-8,50],[-6,57],[-3,59],[0,53],[2,51]],
  [[46,-13],[50,-16],[49,-22],[44,-25],[43,-21]],
]
const radians = Math.PI / 180
const globe = { x: 552, y: 485, radius: 337 }
function project([lon,lat]) {
  const lambda = (lon - 11) * radians
  const phi = lat * radians
  const tilt = 10 * radians
  return [
    globe.x + globe.radius * Math.cos(phi) * Math.sin(lambda),
    globe.y - globe.radius * (Math.cos(tilt) * Math.sin(phi) - Math.sin(tilt) * Math.cos(phi) * Math.cos(lambda)),
  ]
}
const polygon = points => points.map(point => project(point).map(n => n.toFixed(1)).join(',')).join(' ')
const destination = project([8, 8])
const globalSuppliers = [
  { name: 'South America', point: [-48, -12], control: [341, 385], offset: [-35, 44] },
  { name: 'Europe', point: [14, 51], control: [675, 303], offset: [45, 0] },
  { name: 'Asia', point: [66, 26], control: [746, 363], offset: [39, -23] },
].map(({ point, ...supplier }) => ({ ...supplier, xy: project(point) }))
</script>

<template>
  <section>
    <h1 class="scene-heading">{{ step === 4 ? 'Food travels across oceans' : 'What feeds a city?' }}</h1>
    <svg class="scene-art" viewBox="0 0 1600 900" role="img" aria-labelledby="foodshed-map-title">
      <title id="foodshed-map-title">{{ step === 4 ? 'Globe showing example supply routes to the city?s region' : step === 6 ? 'Dry conditions affect two supply regions while rain falls on the city' : 'A city and its maize supply routes' }}</title>
      <defs>
        <linearGradient id="atlas-land" x2="0.9" y2="1"><stop stop-color="#f0ebc1"/><stop offset="1" stop-color="#b5c99b"/></linearGradient>
        <linearGradient id="atlas-sea" x2="1" y2="1"><stop stop-color="#c5e7e4"/><stop offset="1" stop-color="#88c2cf"/></linearGradient>
        <radialGradient id="atlas-globe" cx=".35" cy=".28" r=".75"><stop stop-color="#e9faf3"/><stop offset="1" stop-color="#80bec9"/></radialGradient>
        <pattern id="atlas-farms" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(32)">
          <path d="M1 0V10 M5 0V10" stroke="#71824e" stroke-opacity=".67" stroke-width="2"/>
        </pattern>
        <pattern id="atlas-drought" width="11" height="11" patternUnits="userSpaceOnUse" patternTransform="rotate(32)">
          <path d="M1 0V11" stroke="#b65535" stroke-opacity=".27" stroke-width="2"/>
        </pattern>
        <marker id="global-flow-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0 0L10 5 0 10Z" fill="#ad642d"/></marker>
        <g id="atlas-dry-icon">
          <circle r="30" fill="#fff1cd" stroke="#b66a47" stroke-width="2"/>
          <circle cy="-9" r="6" fill="none" stroke="#a65235" stroke-width="2.1"/>
          <path d="M0-20v3m0 16v3m-11-11h3m16 0h3m-19-8 2 2m12 12 2 2m0-16-2 2M-6-3l-2 2M-17 13h8l6 5 5-9 5 4h10m-26 0 2-4m9 0-3-3m8 7 3 6" fill="none" stroke="#a65235" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
        </g>
      </defs>
      <rect width="1600" height="900" fill="url(#atlas-sea)"/>
      <g :class="['map-layer', { 'layer-hidden': step === 4 }]">
        <g class="map-camera" :style="{ transform: 'scale(' + scale + ')' }">
          <path d="M-500-400H2300V400Q1728 279 1505 375T1204 503Q1090 525 1017 636T927 785L912 1210H-500Z" fill="url(#atlas-land)" stroke="#6fa9a5" stroke-width="3"/>
          <g fill="none" stroke="#7f9d77" stroke-opacity=".25">
            <path v-for="i in 11" :key="i" :transform="'translate(' + (i * 19 - 105) + ',' + (i * 14 + 50) + ')'" d="M-400 119C-31 147 84 54 192 76S353 151 502 93 786 111 1016-19"/>
            <path v-for="i in 8" :key="'south' + i" :transform="'translate(' + (i * 17 - 120) + ',' + (i * 16 + 105) + ')'" d="M-280 546C-26 508 68 432 178 487S409 573 525 503 658 525 794 476"/>
          </g>
          <path d="M-25 371C177 444 222 342 345 393S544 394 607 438 689 503 757 471 857 487 937 540Q989 573 1058 584L1050 605Q977 583 930 552C853 498 819 465 758 483S676 503 601 444 467 434 344 398 174 447-25 372Z" fill="#529eaa"/>
          <path d="M467 173Q481 271 526 310T606 438L601 444Q576 363 523 313T467 173M691 211Q665 308 696 349T757 471L750 476Q738 399 692 351T691 211" fill="#66aab1"/>
          <path d="M277-25L299 139 284 219 294 311 308 426 274 542 297 695 270 940" fill="none" stroke="#635f4d" stroke-width="2.8" stroke-dasharray="8 8" opacity=".8"/>
          <g fill="url(#atlas-farms)" stroke="#8e985e" stroke-width="1.5">
            <path d="M303 271l32-32 58 16 15 35-41 31-63-11z"/>
            <path d="M167 457l57-27 53 24 8 44-56 26-61-27z"/>
            <path d="M807 509l39-9 24 26-16 32-37-4-18-20z"/>
            <path d="M855 472l28-16 23 14-8 22-38 7z" opacity=".6"/>
          </g>
          <g :class="['map-reveal', { visible: step >= 6 }]">
            <path id="drought-footprint" d="M110 478C94 395 179 341 225 299S253 207 349 203C429 198 451 275 450 323S397 398 357 449 310 573 214 567 124 546 110 478Z" fill="#dc8f59" fill-opacity=".41" stroke="#ac553c" stroke-width="2.6" stroke-dasharray="6 6"/>
            <use href="#drought-footprint" style="fill: url(#atlas-drought); fill-opacity: 1; stroke: none"/>
            <use href="#atlas-dry-icon" x="202" y="376"/>
            <use href="#atlas-dry-icon" x="390" y="230"/>
          </g>
          <g fill="none" stroke="#a8612e" stroke-linecap="round">
            <path v-for="source in sources" :key="source.id"
              :class="['supply-route', { visible: step >= source.step, disrupted: step >= 6 && source.id !== 'local' }]"
              :d="source.path" :stroke-width="source.id === 'local' ? 3.5 : step >= 5 ? 8 : 4"/>
          </g>
          <g transform="translate(746 475)" fill="#627c6d" opacity=".65">
            <rect v-for="(block,index) in blocks" :key="index" v-bind="block" transform="rotate(14)"/>
          </g>
          <g v-for="source in sources" :key="source.id" :class="['map-reveal', { visible: step >= source.step }]">
            <circle :cx="source.x" :cy="source.y" r="7" fill="#a8612e" stroke="#fff4d2" stroke-width="2"/>
          </g>
        </g>
        <g v-for="source in sources" :key="'label-'+source.id" :class="['map-reveal', { visible: step >= source.step }]">
          <text :x="746+(source.x-746)*scale" :y="475+(source.y-475)*scale+49" text-anchor="middle" class="map-label">{{ source.label }}</text>
        </g>
        <circle cx="746" cy="475" r="13" fill="#f3f5dd" stroke="#26776e" stroke-width="2.5"/>
        <circle cx="746" cy="475" r="5" fill="#26776e"/>
        <text x="760" y="458" class="map-label city-label">City</text>
        <g :class="['map-reveal', { visible: step >= 6 }]" transform="translate(823 404)">
          <circle r="28" fill="#eff9ef" stroke="#6fa8b0" stroke-width="2"/>
          <path d="M-16 1a6 6 0 0 1 4-10h3a9 9 0 0 1 17 2h3a5 5 0 0 1 0 10h-23a5 5 0 0 1-4-2zm7 7-3 5m12-5-3 5m12-5-3 5" fill="none" stroke="#347987" stroke-width="2.4" stroke-linecap="round"/>
        </g>
      </g>
      <g :class="['map-layer', { 'layer-hidden': step !== 4 }]">
        <rect width="1600" height="900" fill="#d9efe8"/>
        <circle :cx="globe.x" :cy="globe.y" :r="globe.radius" fill="url(#atlas-globe)" stroke="#73a9ad" stroke-width="2.5"/>
        <polygon v-for="(continent,i) in continents" :key="i" :points="polygon(continent)" fill="#d9ddaa" stroke="#8da783" stroke-width="1.5" stroke-linejoin="round"/>
        <g v-for="source in globalSuppliers" :key="source.name">
          <path :d="'M'+source.xy.join(' ')+' Q'+source.control.join(' ')+' '+destination.join(' ')" fill="none" stroke="#ad642d" stroke-width="3.5" marker-end="url(#global-flow-arrow)"/>
          <circle :cx="source.xy[0]" :cy="source.xy[1]" r="6" fill="#ad642d" stroke="#fff1cd" stroke-width="2"/>
          <text :x="source.xy[0]+source.offset[0]" :y="source.xy[1]+source.offset[1]" text-anchor="middle" class="map-label">{{ source.name }}</text>
        </g>
        <circle :cx="destination[0]" :cy="destination[1]" r="9" fill="#26776e" stroke="#f3f5dd" stroke-width="3"/>
      </g>
    </svg>
  </section>
</template>

<style scoped>
.map-camera { transform-origin: 746px 475px; transition: transform 1100ms cubic-bezier(.2,.8,.2,1); }
.map-layer, .map-reveal, .supply-route { transition: opacity 480ms ease, stroke-width 500ms ease; }
.layer-hidden, .map-reveal, .supply-route { opacity: 0; }
.visible { opacity: 1; }
.supply-route.disrupted { opacity: .48; stroke-dasharray: 7 11; stroke-width: 3; }
.map-label { fill: #254849; font: bold 26px Arial, sans-serif; paint-order: stroke; stroke: #f3edc8; stroke-width: 5px; }
.city-label { font-size: 32px; }
@media (prefers-reduced-motion: reduce) {
  .map-camera, .map-layer, .map-reveal, .supply-route { transition: none; }
}
</style>
