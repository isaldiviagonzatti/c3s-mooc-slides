<script setup>
// Slide 9 foreground: one time axis (past | this season | future) with ERA5 as one line,
// SEAS5 as a fan of ensemble members, and CMIP6 as four diverging scenario lines. No numbers.
import { useSlideContext } from '@slidev/client'
import { random } from '../atlas/scenario.js'

const { $clicks: step } = useSlideContext()
const AX = { x0: 40, x1: 1060, y: 560 }
const SPLIT = [520, 720] // past | this season | future
const NAME_Y = 30 // the three dataset names share one line, above everything drawn
const rand = random(17)
const noise = () => rand() * 2 - 1
const toD = pts => 'M' + pts.map(p => p[0].toFixed(1) + ',' + p[1].toFixed(1)).join('L')

// ERA5: one line through the past.
const era = []
let y = 400
for (let x = AX.x0 + 20; x <= SPLIT[0]; x += 12) { y += noise() * 16 + (400 - y) * 0.18; era.push([x, y]) }
const start = era[era.length - 1]

// SEAS5: many members from today, spreading through the season.
const members = Array.from({ length: 28 }, () => {
  const pts = [start]
  let v = start[1]
  for (let x = SPLIT[0] + 10; x <= SPLIT[1] - 10; x += 10) { v += noise() * 11; pts.push([x, v]) }
  return toD(pts)
})

// CMIP6: four scenarios diverging over the decades.
const scenarios = [[-25, '#ffe08a'], [-105, '#f6b14b'], [-190, '#e8743b'], [-275, '#c8402a']].map(([rise, color]) => {
  const pts = []
  for (let x = SPLIT[1]; x <= AX.x1 - 20; x += 12) {
    const t = (x - SPLIT[1]) / (AX.x1 - 20 - SPLIT[1])
    pts.push([x, start[1] + rise * t * t * (1.2 - 0.2 * t) + noise() * 7 * t])
  }
  return { d: toD(pts), color }
})
const zones = [
  { label: 'Past', x: (AX.x0 + SPLIT[0]) / 2 },
  { label: 'This season', x: (SPLIT[0] + SPLIT[1]) / 2 },
  { label: 'Future', x: (SPLIT[1] + AX.x1) / 2 },
]
</script>

<template>
  <svg class="time-horizons" viewBox="0 0 1100 700">
    <defs>
      <marker id="th-head" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="6" markerHeight="6" orient="auto">
        <path d="M0,0L10,5L0,10Z" fill="#fff" />
      </marker>
    </defs>
    <!-- The axis and its three horizons -->
    <line :x1="AX.x0" :x2="AX.x1" :y1="AX.y" :y2="AX.y" stroke="#fff" stroke-width="5" stroke-linecap="round" marker-end="url(#th-head)" />
    <line v-for="x in SPLIT" :key="x" :x1="x" :x2="x" y1="120" :y2="AX.y" stroke="#fff" stroke-opacity="0.45" stroke-width="3" stroke-dasharray="8 8" />
    <text v-for="z in zones" :key="z.label" :x="z.x" :y="AX.y + 52" text-anchor="middle" class="zone">{{ z.label }}</text>

    <!-- ERA5 -->
    <g v-if="step >= 1">
      <path :d="toD(era)" class="draw" fill="none" stroke="#fff" stroke-width="6" stroke-linejoin="round" stroke-linecap="round" pathLength="1" />
      <text :x="zones[0].x" :y="NAME_Y" text-anchor="middle" class="name" fill="#fff">ERA5<tspan :x="zones[0].x" dy="40" class="sub">reanalysis</tspan></text>
    </g>
    <!-- SEAS5 -->
    <g v-if="step >= 2">
      <path v-for="(d, i) in members" :key="i" :d="d" class="draw fan" fill="none" stroke="#8fd3ff" stroke-width="2.5" stroke-opacity="0.6" pathLength="1"
        :style="{ animationDelay: (i * 0.02) + 's' }" />
      <circle :cx="start[0]" :cy="start[1]" r="9" fill="#fff" />
      <text :x="zones[1].x" :y="NAME_Y" text-anchor="middle" class="name" fill="#8fd3ff">SEAS5<tspan :x="zones[1].x" dy="40" class="sub">forecast</tspan></text>
    </g>
    <!-- CMIP6 -->
    <g v-if="step >= 3">
      <path v-for="(s, i) in scenarios" :key="i" :d="s.d" class="draw" fill="none" :stroke="s.color" stroke-width="6" stroke-linecap="round" pathLength="1"
        :style="{ animationDelay: (i * 0.12) + 's' }" />
      <text :x="zones[2].x" :y="NAME_Y" text-anchor="middle" class="name" fill="#f6b14b">CMIP6<tspan :x="zones[2].x" dy="40" class="sub">projections</tspan></text>
    </g>
  </svg>
</template>

<style scoped>
.time-horizons { position: absolute; left: 60px; top: 190px; width: 1100px; height: 700px; overflow: visible; pointer-events: none; }
.sub { font-size: 28px; font-weight: 800; }
.zone { fill: #fff; font: 800 32px Arial, sans-serif; }
.name { font: 900 34px Arial, sans-serif; paint-order: stroke; stroke: rgba(3, 20, 50, .6); stroke-width: 6px; }
.draw { stroke-dasharray: 1; animation: draw 1600ms ease both; }
.fan { animation-duration: 1200ms; }
@keyframes draw { from { stroke-dashoffset: 1; } to { stroke-dashoffset: 0; } }
</style>
