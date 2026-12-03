<script setup>
// The real globe behind the map, for "or even from abroad": relief (Natural Earth, public domain),
// a light graticule, and supply arcs with ships flying in to the imaginary country.
import { computed } from 'vue'
import { geoOrthographic, geoPath, geoGraticule10, geoInterpolate, geoRotation } from 'd3-geo'
import ReliefLayer from '../atlas/ReliefLayer.vue'
import { icons } from './icons.js'
import { anchor } from './world.js'

const props = defineProps({ camera: { type: Object, required: true }, arcs: Boolean })
const graticule = geoGraticule10()
const RAD = Math.PI / 180
const near = computed(() => props.camera.scale > 1400)
const projection = computed(() => geoOrthographic().rotate([-props.camera.lon, -props.camera.lat])
  .scale(props.camera.scale).translate([props.camera.x, props.camera.y]).clipAngle(90))
const gratPath = computed(() => (near.value ? '' : geoPath(projection.value)(graticule)))

// Arcs lifted above the surface, from other continents to the country.
const origins = [[-50, -14], [78, 21]] // Brazil and India: both routes stay over the ocean
// Where each route reaches the African coast (Namibia, Tanzania/Mozambique): the ships stop there, before land.
const coast = [0.68, 0.7]
const arcs = computed(() => {
  if (!props.arcs || props.camera.scale > 600) return []
  const c = props.camera, rot = geoRotation([-c.lon, -c.lat])
  return origins.map((o, k) => {
    const along = geoInterpolate(o, anchor.lonlat)
    const pts = []
    for (let i = 0; i <= 48; i++) {
      const t = i / 48, [lam, phi] = rot(along(t)).map(v => v * RAD)
      const lift = 1 + 0.22 * Math.sin(Math.PI * t)
      const z = Math.cos(phi) * Math.cos(lam)
      pts.push({ x: c.x + c.scale * lift * Math.cos(phi) * Math.sin(lam), y: c.y - c.scale * lift * Math.sin(phi), z })
    }
    const toD = list => 'M' + list.map(p => p.x.toFixed(1) + ',' + p.y.toFixed(1)).join('L')
    return { d: toD(pts), sea: toD(pts.filter((_, i) => i / 48 <= coast[k])), start: pts[0] }
  })
})
const target = computed(() => projection.value(anchor.lonlat))
</script>

<template>
  <div class="story-globe">
    <svg class="layer" viewBox="0 0 1920 1080">
      <defs>
        <radialGradient id="sg-halo">
          <stop offset="0.86" stop-color="#7fb8ff" stop-opacity="0.5" />
          <stop offset="0.93" stop-color="#4c7fd8" stop-opacity="0.16" />
          <stop offset="1" stop-color="#2a4ea8" stop-opacity="0" />
        </radialGradient>
      </defs>
      <circle v-if="!near" :cx="camera.x" :cy="camera.y" :r="camera.scale * 1.16" fill="url(#sg-halo)" />
    </svg>
    <ReliefLayer :camera="camera" />
    <svg class="layer" viewBox="0 0 1920 1080">
      <defs>
        <symbol id="sg-ship" viewBox="0 0 32 32" v-html="icons.ship" />
      </defs>
      <path :d="gratPath" fill="none" stroke="#dbeaff" stroke-opacity="0.16" stroke-width="1" />
      <g v-for="(a, i) in arcs" :key="i" class="arc">
        <path :d="a.d" fill="none" stroke="#ffd25e" stroke-width="4" stroke-linecap="round" class="arc-line" />
        <circle :cx="a.start.x" :cy="a.start.y" r="8" fill="#ffd25e" stroke="#0b2246" stroke-width="3" />
        <use href="#sg-ship" x="-24" y="-24" width="48" height="48">
          <animateMotion :dur="(5 + i) + 's'" repeatCount="indefinite" :path="a.sea" />
          <animate attributeName="opacity" :dur="(5 + i) + 's'" repeatCount="indefinite" values="0;1;1;0" keyTimes="0;0.08;0.88;1" />
        </use>
      </g>
      <g v-if="arcs.length && target">
        <circle :cx="target[0]" :cy="target[1]" r="16" fill="none" stroke="#ffd25e" stroke-width="4" class="ping" />
        <circle :cx="target[0]" :cy="target[1]" r="8" fill="#ffd25e" stroke="#0b2246" stroke-width="3" />
      </g>
    </svg>
  </div>
</template>

<style scoped>
.story-globe, .layer { position: absolute; inset: 0; width: 100%; height: 100%; }
.arc { animation: arc-in 900ms ease both; }
.arc-line { stroke-dasharray: 2400; animation: draw 1800ms ease both; }
@keyframes arc-in { from { opacity: 0; } }
@keyframes draw { from { stroke-dashoffset: 2400; } to { stroke-dashoffset: 0; } }
.ping { transform-box: fill-box; transform-origin: center; animation: ping 1.8s ease-out infinite; }
@keyframes ping { from { transform: scale(0.6); opacity: 1; } to { transform: scale(2.4); opacity: 0; } }
</style>
