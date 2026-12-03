<script setup>
// A maize field in the Zimbabwean highveld, drawn procedurally in perspective.
// `dry` turns the rainy-season field into a failed harvest; `rainFrom`/`rainTo` (seconds)
// show rain from the cloud while the rainfall chart passes the short rainy season.
// Layers are separate elements so each animation repaints only itself (or runs on the GPU).
import { onMounted, ref } from 'vue'
import { Delaunay } from 'd3-delaunay'
import { random } from '../atlas/scenario.js'

defineProps({
  dry: Boolean,
  playing: Boolean,
  rainFrom: { type: Number, default: 0 },
  rainTo: { type: Number, default: 0 },
})

const VX = 1010, HOR = 468, F = 610
const P = (X, Z) => [VX + X * F / Z, HOR + F / Z]
const pt = p => p.map(n => n.toFixed(1)).join(',')
const rand = random(7)

// --- Maize plant symbols (base at 0,0; about 100 units tall) ---
function leaf(side, y0, len, arch, droop, width) {
  const tx = side * len, ty = -y0 + droop
  const cx = side * len * 0.38, cy = -y0 - arch
  return {
    d: `M0,${-y0}Q${cx},${cy - width} ${tx},${ty}Q${cx + side * width * 0.6},${cy + width * 1.4} 0,${-y0 + width * 1.2}Z`,
    rib: `M0,${-y0 + width * 0.3}Q${cx + side * width * 0.2},${cy + width * 0.2} ${tx},${ty}`,
  }
}
function plant(dry, seed) {
  const r = random(seed)
  const leaves = []
  for (let i = 0; i < 8; i++) {
    const side = i % 2 ? 1 : -1
    const y0 = 10 + i * 10 + r() * 4
    const len = (dry ? 34 : 58) - i * 3.2 + r() * 10
    const arch = dry ? 3 + r() * 5 : 20 + r() * 10 - i * 1.2
    const droop = dry ? 30 + r() * 24 : 8 + r() * 16 + i
    leaves.push({ ...leaf(side, y0, len, arch, droop, dry ? 2.4 : 4.2 + r() * 1.6), shade: (i + seed) % 3 })
  }
  const tassel = Array.from({ length: 6 }, (_, i) => {
    const a = -Math.PI / 2 + (i - 2.5) * 0.28 + (r() - 0.5) * 0.2
    const l = 10 + r() * 6
    return `M0,-96 q${Math.cos(a) * l * 0.5},${Math.sin(a) * l * 0.6} ${Math.cos(a) * l},${Math.sin(a) * l + 6}`
  }).join('')
  return { leaves, tassel: dry ? tassel : '', stalk: dry ? 'M-2.6,0 L-1,-97 L1,-97 L2.6,0Z' : 'M-3,0 L-1.2,-84 L1.2,-84 L3,0Z', cob: dry && seed % 2 }
}
const variants = { g: [plant(false, 1), plant(false, 2), plant(false, 5)], d: [plant(true, 3), plant(true, 4), plant(true, 6)] }
const leafColors = { g: ['#5f9a3c', '#477f2c', '#7db552'], d: ['#c9a15a', '#a87c3c', '#dcc285'] }
const ribColor = { g: '#b9dc8a', d: '#6f4f26' }

// --- Plants on the ground plane ---
const NEAR = 3.1
const far = [], near = []
let row = 0
for (let z = 1.28; z < 17; z *= 1.085, row++) {
  for (let X = -9; X <= 9.01; X += 0.62) {
    if (Math.abs(X) < 0.55) continue // farm track
    const jx = X + (rand() - 0.5) * 0.12, jz = z * (1 + (rand() - 0.5) * 0.05)
    const [x, y] = P(jx, jz)
    const h = 0.6 * (0.82 + rand() * 0.32) * F / jz
    if (x < -h * 0.6 || x > 1920 + h * 0.6) continue
    const p = { x, y, s: h / 100, v: Math.floor(rand() * 3), flip: rand() < 0.5, z: jz, row }
    ;(jz < NEAR ? near : far).push(p)
  }
}
far.sort((a, b) => b.z - a.z)
near.sort((a, b) => b.z - a.z)
// The far crop (about 1,800 plants) is painted once to a canvas per season: as SVG clones it
// made every style change on the slide slow.
const farWet = ref(), farDry = ref()
function paintCrop(el, set, colors, rib, stalkColor, k) {
  const dpr = Math.min(2, window.devicePixelRatio || 1)
  el.width = 1920 * dpr; el.height = 1080 * dpr
  const ctx = el.getContext('2d')
  const shapes = variants[set].map(v => ({
    stalk: new Path2D(v.stalk),
    leaves: v.leaves.map(l => ({ d: new Path2D(l.d), rib: new Path2D(l.rib), fill: colors[l.shade] })),
    cob: v.cob ? new Path2D('M2,-42q9,-6 7,-18q-7,4 -8,17z') : null,
    tassel: v.tassel ? new Path2D(v.tassel) : null,
  }))
  ctx.lineCap = 'round'
  for (const p of far) {
    const sh = shapes[p.v]
    ctx.setTransform(dpr * (p.flip ? -p.s : p.s), 0, 0, dpr * p.s * k, dpr * p.x, dpr * p.y)
    ctx.globalAlpha = 1; ctx.fillStyle = stalkColor; ctx.fill(sh.stalk)
    for (const l of sh.leaves) {
      ctx.globalAlpha = 1; ctx.fillStyle = l.fill; ctx.fill(l.d)
      ctx.globalAlpha = set === 'g' ? 0.55 : 0.4; ctx.strokeStyle = rib; ctx.lineWidth = 0.9; ctx.stroke(l.rib)
    }
    ctx.globalAlpha = 1
    if (sh.cob) { ctx.fillStyle = '#8f6a35'; ctx.fill(sh.cob) }
    if (sh.tassel) { ctx.strokeStyle = '#8c6a3a'; ctx.lineWidth = 1.4; ctx.stroke(sh.tassel) }
  }
}
onMounted(() => {
  paintCrop(farWet.value, 'g', leafColors.g, ribColor.g, '#4c7a2f', 1)
  paintCrop(farDry.value, 'd', leafColors.d, ribColor.d, '#a07a3e', 0.92)
})
// Each near plant gets its own small SVG (viewBox -80..80 x -110..50) so it can sway on the GPU.
// Near plants are grouped by row; each row sways as one GPU layer, staggered so gusts travel through the field.
const nearRows = Object.values(near.reduce((acc, p) => ((acc[p.row] ||= []).push(p), acc), {})).map(plants => {
  const top = Math.min(...plants.map(p => p.y - 110 * p.s)), bottom = Math.max(...plants.map(p => p.y + 50 * p.s))
  const base = plants.reduce((a, p) => a + p.y, 0) / plants.length
  return { plants, top, h: bottom - top, base, row: plants[0].row }
}).sort((a, b) => a.base - b.base)
const plantTransform = (p, k = 1) => `translate(${p.x.toFixed(1)},${p.y.toFixed(1)}) scale(${(p.flip ? -p.s : p.s).toFixed(3)},${(p.s * k).toFixed(3)})`

// Furrows, the field edge and the track
const furrows = []
for (let X = -9.31; X <= 9.4; X += 0.62) if (Math.abs(X) > 0.4) furrows.push(`M${pt(P(X, 0.9))}L${pt(P(X, 25))}`)
const furrowPath = furrows.join('')
const field = `M${pt(P(-9.5, 0.9))}L${pt(P(9.5, 0.9))}L${pt(P(9.5, 25))}L${pt(P(-9.5, 25))}Z`
const track = `M${pt(P(-0.42, 0.9))}L${pt(P(0.42, 0.9))}L${pt(P(0.3, 25))}L${pt(P(-0.3, 25))}Z`

// Cracked soil: a Voronoi pattern laid on the ground and projected
const crackPts = Array.from({ length: 900 }, () => [-6 + rand() * 12, 1 + Math.pow(rand(), 2.2) * 14])
const vor = Delaunay.from(crackPts).voronoi([-6, 1, 6, 12])
const cracks = crackPts.map((_, i) => {
  const cell = vor.cellPolygon(i)
  return cell ? 'M' + cell.map(([X, Z]) => pt(P(X, Z))).join('L') + 'Z' : ''
}).join('')

// Landscape silhouettes
function ridge(y, amp, seed, step = 24) {
  const r = random(seed); let d = `M-20,520L-20,${y}`
  for (let x = -20; x <= 1960; x += step) d += `L${x},${(y - amp * (0.5 + 0.5 * Math.sin(x / 230 + seed) * Math.sin(x / 97 + seed * 2)) - r() * amp * 0.08).toFixed(1)}`
  return d + 'L1960,520Z'
}
const farHills = ridge(450, 60, 3), midHills = ridge(470, 34, 9, 18)
const kopjes = [[260, 455, 1], [1530, 452, 0.8], [690, 462, 0.55]].map(([x, y, s], i) => {
  const r = random(40 + i)
  return { x, y, s, rocks: Array.from({ length: 9 }, () => ({ cx: (r() - 0.5) * 120, cy: -r() * 40, rx: 16 + r() * 26, ry: 12 + r() * 16 })).sort((a, b) => b.cy - a.cy) }
})
const trees = [[90, 476, 1.25], [430, 470, 0.8], [600, 468, 0.6], [1390, 470, 0.7], [1700, 476, 1.1], [1840, 470, 0.9], [1180, 467, 0.45], [820, 466, 0.42]]
const clouds = [[300, 130, 1.1], [760, 90, 0.75], [1480, 170, 1.0], [1800, 110, 0.8]]
const rain = Array.from({ length: 48 }, (_, i) => ({ x: 40 + i * 8 + (i * 37 % 11), y: 20 + (i * 53 % 50), d: -(i * 0.137 % 0.8) }))
</script>

<template>
  <div class="field-scene" :class="{ dry, playing }" :style="{ '--rain-from': rainFrom + 's', '--rain-len': (rainTo - rainFrom) + 's' }" aria-hidden="true">
    <!-- Shared symbols and gradients -->
    <svg width="0" height="0" class="defs">
      <defs>
        <g v-for="(p, i) in variants.g" :id="'maize-g' + i" :key="'g' + i">
          <path :d="p.stalk" fill="#4c7a2f" />
          <g v-for="(l, j) in p.leaves" :key="j"><path :d="l.d" :fill="leafColors.g[l.shade]" /><path :d="l.rib" fill="none" :stroke="ribColor.g" stroke-opacity="0.55" stroke-width="0.9" /></g>
        </g>
        <g v-for="(p, i) in variants.d" :id="'maize-d' + i" :key="'d' + i">
          <path :d="p.stalk" fill="#a07a3e" />
          <g v-for="(l, j) in p.leaves" :key="j"><path :d="l.d" :fill="leafColors.d[l.shade]" /><path :d="l.rib" fill="none" :stroke="ribColor.d" stroke-opacity="0.4" stroke-width="0.8" /></g>
          <path v-if="p.cob" d="M2,-42q9,-6 7,-18q-7,4 -8,17z" fill="#8f6a35" />
          <path :d="p.tassel" fill="none" stroke="#8c6a3a" stroke-width="1.4" stroke-linecap="round" />
        </g>
        <linearGradient id="sky-wet" x2="0" y2="1"><stop stop-color="#5d93c4" /><stop offset="0.55" stop-color="#a9cbe0" /><stop offset="1" stop-color="#e3ecea" /></linearGradient>
        <linearGradient id="sky-dry" x2="0" y2="1"><stop stop-color="#d99d58" /><stop offset="0.6" stop-color="#f1cd92" /><stop offset="1" stop-color="#fbe8c4" /></linearGradient>
        <radialGradient id="sun-disc"><stop stop-color="#fffbe8" /><stop offset="0.18" stop-color="#fff3c4" /><stop offset="0.45" stop-color="#ffd37a" stop-opacity="0.55" /><stop offset="1" stop-color="#ffb347" stop-opacity="0" /></radialGradient>
        <radialGradient id="rock" cx="0.35" cy="0.3"><stop stop-color="#c9c2b4" /><stop offset="1" stop-color="#6f675c" /></radialGradient>
        <linearGradient id="soil-wet" x2="0" y2="1"><stop stop-color="#6d4a32" /><stop offset="1" stop-color="#4a2f1f" /></linearGradient>
        <linearGradient id="soil-dry" x2="0" y2="1"><stop stop-color="#d1a774" /><stop offset="1" stop-color="#a9764b" /></linearGradient>
        <linearGradient id="veld" x2="0" y2="1"><stop stop-color="#7d8f4f" /><stop offset="1" stop-color="#55692f" /></linearGradient>
        <linearGradient id="veld-dry" x2="0" y2="1"><stop stop-color="#c9ad6e" /><stop offset="1" stop-color="#a5844b" /></linearGradient>
        <linearGradient id="haze" x2="0" y2="1"><stop offset="0" stop-color="#dfe9ea" stop-opacity="0" /><stop offset="0.3" stop-color="#dfe9ea" stop-opacity="0.75" /><stop offset="1" stop-color="#dfe9ea" stop-opacity="0" /></linearGradient>
        <linearGradient id="haze-dry" x2="0" y2="1"><stop offset="0" stop-color="#fbe3b8" stop-opacity="0" /><stop offset="0.3" stop-color="#fbe3b8" stop-opacity="0.85" /><stop offset="1" stop-color="#fbe3b8" stop-opacity="0" /></linearGradient>
        <filter id="cloud-soft" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="2.2" /></filter>
        <filter id="heat" filterUnits="userSpaceOnUse" x="0" y="330" width="1920" height="170">
          <feTurbulence type="fractalNoise" baseFrequency="0.012 0.09" numOctaves="2" seed="3" result="n">
            <animate attributeName="baseFrequency" dur="6s" values="0.012 0.09;0.014 0.11;0.012 0.09" repeatCount="indefinite" />
          </feTurbulence>
          <feDisplacementMap in="SourceGraphic" in2="n" scale="9" />
        </filter>
        <g id="landscape-shapes">
          <path :d="farHills" class="far-hills" />
          <g v-for="(k, i) in kopjes" :key="i" :transform="'translate(' + k.x + ',' + k.y + ') scale(' + k.s + ')'">
            <ellipse v-for="(r, j) in k.rocks" :key="j" :cx="r.cx" :cy="r.cy" :rx="r.rx" :ry="r.ry" fill="url(#rock)" stroke="#4f483f" stroke-opacity="0.35" />
          </g>
          <path :d="midHills" class="mid-hills" />
          <g v-for="(t, i) in trees" :key="i" :transform="'translate(' + t[0] + ',' + t[1] + ') scale(' + t[2] + ')'">
            <path d="M-3,0 L-2,-42 L-14,-58 M-2,-42 L10,-62 M-1,-30 L16,-44" stroke="#4a3a28" stroke-width="5" fill="none" stroke-linecap="round" />
            <ellipse cx="-16" cy="-66" rx="34" ry="16" class="crown" /><ellipse cx="14" cy="-72" rx="38" ry="18" class="crown" /><ellipse cx="-2" cy="-80" rx="30" ry="14" class="crown light" />
          </g>
        </g>
      </defs>
    </svg>

    <!-- Rainy season: one static layer -->
    <svg class="layer wet" viewBox="0 0 1920 1080">
      <rect width="1920" height="520" fill="url(#sky-wet)" />
      <circle cx="1330" cy="150" r="150" fill="url(#sun-disc)" opacity="0.45" />
      <use href="#landscape-shapes" class="wet-land" />
      <rect y="466" width="1920" height="620" fill="url(#veld)" />
      <path :d="field" fill="url(#soil-wet)" />
      <path :d="track" fill="#8a6646" opacity="0.75" />
      <path :d="furrowPath" class="furrows" stroke="#2e1d12" />
      <rect y="420" width="1920" height="150" fill="url(#haze)" />
    </svg>
    <canvas ref="farWet" class="layer" />

    <!-- Failed season: sky, shimmering horizon and cracked ground, cross-faded on the GPU -->
    <div class="dry-stack">
      <svg class="layer" viewBox="0 0 1920 1080">
        <rect width="1920" height="520" fill="url(#sky-dry)" />
        <circle cx="1180" cy="170" r="270" fill="url(#sun-disc)" />
      </svg>
      <svg class="layer" viewBox="0 0 1920 1080">
        <g :filter="dry ? 'url(#heat)' : null"><use href="#landscape-shapes" class="dry-land" /></g>
      </svg>
      <svg class="layer" viewBox="0 0 1920 1080">
        <rect y="466" width="1920" height="620" fill="url(#veld-dry)" />
        <path :d="field" fill="url(#soil-dry)" />
        <path :d="track" fill="#e2c194" opacity="0.75" />
        <path :d="furrowPath" class="furrows" stroke="#8a5f38" />
        <path :d="cracks" class="cracks" />
      </svg>
      <canvas ref="farDry" class="layer" />
      <svg class="layer" viewBox="0 0 1920 1080"><rect y="400" width="1920" height="190" fill="url(#haze-dry)" /></svg>
    </div>

    <!-- Clouds drift as one GPU layer -->
    <svg class="layer clouds" viewBox="0 0 1920 1080">
      <g v-for="(c, i) in clouds" :key="i" :transform="'translate(' + c[0] + ',' + c[1] + ') scale(' + c[2] + ')'" filter="url(#cloud-soft)">
        <ellipse cx="0" cy="26" rx="150" ry="30" fill="#9fb3c6" />
        <circle cx="-80" cy="10" r="44" fill="#c4d3e0" /><circle cx="-24" cy="-14" r="64" fill="#e9f0f6" /><circle cx="46" cy="-2" r="52" fill="#dfe8f1" /><circle cx="104" cy="14" r="34" fill="#cdd9e5" />
        <circle cx="-30" cy="-26" r="44" fill="#fff" /><circle cx="30" cy="-18" r="36" fill="#fbfdff" />
      </g>
    </svg>

    <!-- Rain cloud (fades in during the short rainy season) and rain -->
    <div class="rain-group">
      <svg class="layer rain-cloud" viewBox="0 0 1920 1080">
        <g filter="url(#cloud-soft)" transform="translate(1060,250) scale(0.72)">
          <ellipse cx="0" cy="30" rx="290" ry="44" fill="#5f6f83" />
          <circle cx="-170" cy="8" r="62" fill="#7a8a9d" /><circle cx="-80" cy="-24" r="86" fill="#8c9bad" /><circle cx="30" cy="-30" r="96" fill="#97a6b8" /><circle cx="150" cy="-6" r="74" fill="#8595a8" /><circle cx="236" cy="16" r="48" fill="#7a8a9d" />
          <circle cx="-40" cy="-56" r="54" fill="#b6c2d0" /><circle cx="60" cy="-60" r="50" fill="#c3cdd9" />
        </g>
      </svg>
      <svg class="rain-streaks" viewBox="0 0 460 190">
        <line v-for="(r, i) in rain" :key="i" :x1="r.x" :y1="r.y" :x2="r.x - 16" :y2="r.y + 70" :style="{ animationDelay: r.d + 's' }" />
      </svg>
    </div>

    <!-- Near plants: one SVG per row, swaying on the GPU -->
    <svg v-for="r in nearRows" :key="r.row" class="near-row" :viewBox="'0 ' + r.top + ' 1920 ' + r.h"
      :style="{ top: r.top + 'px', height: r.h + 'px', transformOrigin: '50% ' + (r.base - r.top) + 'px', animationDelay: (-r.row * 0.32) + 's' }">
      <g class="near-wet"><use v-for="(p, i) in r.plants" :key="i" :href="'#maize-g' + p.v" :transform="plantTransform(p)" /></g>
      <g class="near-dry"><use v-for="(p, i) in r.plants" :key="i" :href="'#maize-d' + p.v" :transform="plantTransform(p, 0.92)" /></g>
    </svg>
    <div class="vignette" />
  </div>
</template>

<style scoped>
.field-scene { position: absolute; inset: 0; overflow: hidden; }
.defs { position: absolute; }
.layer { position: absolute; inset: 0; width: 100%; height: 100%; }

/* Wet and dry are separate layers; only their opacity changes, which the GPU composites. */
.dry-stack, .clouds, .rain-group { position: absolute; inset: 0; transition: opacity 1800ms ease; will-change: opacity; }
.dry-stack { opacity: 0; }
.dry .dry-stack { opacity: 1; }
.dry .clouds, .dry .rain-group { opacity: 0; }
.near-wet, .near-dry { transition: opacity 1800ms ease; }
.near-dry { opacity: 0; }
.dry .near-dry { opacity: 1; }
.dry .near-wet { opacity: 0; }

.clouds { animation: drift 40s ease-in-out infinite alternate; will-change: transform, opacity; }
@keyframes drift { from { transform: translateX(-30px); } to { transform: translateX(30px); } }

.wet-land { --hill-far: #8ea3b0; --hill-mid: #6f8556; --crown: #3f6a33; --crown-light: #57843f; }
.dry-land { --hill-far: #c7ab84; --hill-mid: #a88e5c; --crown: #6f6233; --crown-light: #8a7a42; }
.far-hills { fill: var(--hill-far); }
.mid-hills { fill: var(--hill-mid); }
.crown { fill: var(--crown); }
.crown.light { fill: var(--crown-light); }
.furrows { stroke-opacity: 0.35; stroke-width: 1.4; fill: none; }
.cracks { fill: none; stroke: #5d3b20; stroke-width: 1.3; stroke-opacity: 0.5; stroke-linejoin: round; }

.near-row { position: absolute; left: 0; width: 1920px; overflow: visible; animation: sway 3.4s ease-in-out infinite alternate; will-change: transform; }
@keyframes sway { from { transform: skewX(1.6deg); } to { transform: skewX(-2deg); } }
.dry .near-row { animation-play-state: paused; }
.vignette { position: absolute; inset: 0; background: linear-gradient(180deg, transparent 60%, rgba(27, 18, 8, .45)); pointer-events: none; }

/* Rain appears only during the short rainy season shown on the chart. */
.rain-cloud { opacity: 0.25; will-change: opacity; }
.playing .rain-cloud { animation: rainwindow var(--rain-len) ease-in-out var(--rain-from) both; }
@keyframes rainwindow { 0% { opacity: .25; } 12% { opacity: 1; } 85% { opacity: 1; } 100% { opacity: .25; } }
.rain-streaks { position: absolute; left: 840px; top: 270px; width: 460px; height: 190px; opacity: 0; will-change: opacity; }
.playing .rain-streaks { animation: rainwindow2 var(--rain-len) linear var(--rain-from) both; }
@keyframes rainwindow2 { 0% { opacity: 0; } 12% { opacity: .85; } 85% { opacity: .85; } 100% { opacity: 0; } }
.playing .rain-streaks line { animation: fall .7s linear infinite; }
.rain-streaks line { stroke: #dbe9f5; stroke-width: 2; stroke-linecap: round; }
@keyframes fall { from { transform: translate(0, -20px); } to { transform: translate(-9px, 40px); } }

@media (prefers-reduced-motion: reduce) {
  .near-row, .clouds, .playing .rain-streaks line { animation: none; }
}
</style>
