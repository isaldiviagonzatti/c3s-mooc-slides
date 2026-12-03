<script setup>
// Base cartography, drawn on a 2D canvas.
// Canvas avoids rebuilding thousands of SVG path strings on every frame of a camera flight.
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { geoPath, geoGraticule10 } from 'd3-geo'
import { projectionFor } from './camera.js'
import { regional, global } from './geo.js'
import { cityBlocks } from './scenario.js'

const props = defineProps({
  camera: { type: Object, required: true },
  focus: Boolean,
})

const canvas = ref()
const graticule = geoGraticule10()
const blocks = cityBlocks()
const state = { focus: props.focus ? 1 : 0 }

let ctx, raf = 0, dpr = 1
const clamp01 = v => Math.max(0, Math.min(1, v))
const fade = (k, lo, hi) => clamp01((k - lo) / (hi - lo))
const approach = (v, t, rate = 0.12) => Math.abs(t - v) < 0.004 ? t : v + (t - v) * rate

function draw() {
  const c = props.camera, k = c.scale
  const proj = projectionFor(c)
  const path = geoPath(proj, ctx)
  const zoomedIn = fade(k, 1400, 2600), roads = fade(k, 2600, 5200), built = fade(k, 7000, 12000)
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  ctx.clearRect(0, 0, 1920, 1080)
  ctx.lineJoin = 'round'; ctx.lineCap = 'round'
  const stroke = (geo, color, alpha, width, dash) => {
    if (alpha <= 0) return
    ctx.beginPath(); path(geo); ctx.globalAlpha = alpha; ctx.strokeStyle = color; ctx.lineWidth = width
    ctx.setLineDash(dash || []); ctx.stroke(); ctx.setLineDash([])
  }
  const fill = (geo, color, alpha) => {
    if (alpha <= 0) return
    ctx.beginPath(); path(geo); ctx.globalAlpha = alpha; ctx.fillStyle = color; ctx.fill()
  }

  if (zoomedIn < 1) {
    stroke(graticule, '#cfe3ff', 0.13 * (1 - zoomedIn), 1)
    stroke(global.borders, '#ffffff', 0.35 * (1 - zoomedIn), 0.8)
  }
  if (zoomedIn > 0) {
    const z = zoomedIn
    if (state.focus > 0) {
      ctx.beginPath(); ctx.rect(-10, -10, 1940, 1100); path(regional.zimbabwe)
      ctx.globalAlpha = 0.38 * state.focus * z; ctx.fillStyle = '#04142e'; ctx.fill('evenodd')
    }
    stroke(regional.minorRivers, '#9fd4ff', 0.32 * z, 1)
    stroke(regional.majorRivers, '#9fd4ff', 0.6 * z, 1.8)
    fill(regional.lakes, '#0f4f8c', 0.35 * z); stroke(regional.lakes, '#a9dcff', 0.6 * z, 1)
    if (roads > 0) {
      stroke(regional.roads, '#fff7e8', 0.22 * roads * z, 1.1)
      ctx.beginPath(); path(regional.highways)
      ctx.globalAlpha = 0.35 * roads * z; ctx.strokeStyle = '#2b1d0a'; ctx.lineWidth = 4; ctx.stroke()
      ctx.globalAlpha = 0.62 * roads * z; ctx.strokeStyle = '#fff3d6'; ctx.lineWidth = 1.8; ctx.stroke()
    }
    stroke(regional.provinceLines, '#ffffff', 0.22 * z, 1, [4, 5])
    stroke(regional.borders, '#ffffff', 0.55 * z, 1.6)
    stroke(regional.zimbabwe, '#ffffff', (0.6 + 0.35 * state.focus) * z, 2.6)
    fill(regional.urban, '#ffd27a', 0.55 * z)
    if (built > 0) { fill(blocks[0], '#fff4dc', 0.9 * built); fill(blocks[1], '#ffd27a', 0.85 * built) }
  }

  ctx.globalAlpha = 1
}

function frame() {
  raf = 0
  let moving = false
  const step = (v, t) => { const n = approach(v, t); if (n !== t) moving = true; return n }
  state.focus = step(state.focus, props.focus ? 1 : 0)
  draw()
  if (moving) schedule()
}
const schedule = () => { if (!raf && ctx) raf = requestAnimationFrame(frame) }

watch(() => [props.camera, props.focus], schedule)

onMounted(() => {
  dpr = Math.min(2, window.devicePixelRatio || 1)
  canvas.value.width = 1920 * dpr; canvas.value.height = 1080 * dpr
  ctx = canvas.value.getContext('2d')
  draw()
})
onBeforeUnmount(() => { cancelAnimationFrame(raf); ctx = null })
</script>

<template>
  <canvas ref="canvas" class="base-canvas" aria-hidden="true" />
</template>

<style scoped>
.base-canvas { position: absolute; inset: 0; width: 100%; height: 100%; }
</style>
