<script setup>
// Slide 1: a short rainy season, a poor harvest, prices rising in a distant market,
// and the promise of the clip: following climate hazards from field to plate.
import { computed } from 'vue'
import { useSlideContext, useIsSlideActive } from '@slidev/client'
import FoodshedAtlas from './atlas/FoodshedAtlas.vue'
import FieldScene from './scene/FieldScene.vue'
import RainfallChart from './scene/RainfallChart.vue'
import SupplyChain from './scene/SupplyChain.vue'
import { city, openingField } from './atlas/scenario.js'

const { $clicks: step } = useSlideContext()
const active = useIsSlideActive()

const SEASON = 8, START = 0.6
const rainFrom = START + SEASON * 7 / 21, rainTo = START + SEASON * 13 / 21

const headings = ['A growing season', 'A poor harvest', 'Prices rise far away', 'From field to plate']
const heading = computed(() => headings[Math.min(step.value, 3)])
const onMap = computed(() => step.value >= 2)

const markers = computed(() => [{ id: 'field', lonlat: openingField, label: 'The field', color: '#e2702f', anchor: 'end', shown: step.value === 2 }])
const routes = computed(() => [{ from: openingField, to: city.lonlat, text: '~250 km', shown: step.value === 2 }])
const sacks = n => Array.from({ length: 10 }, (_, i) => i < n)

const price = [40, 40, 41, 40, 42, 45, 50, 57, 63, 70, 74, 78]
const pricePath = price.map((p, i) => `${i ? 'L' : 'M'}${i * 46},${150 - (p - 36) * 3.2}`).join('')
</script>

<template>
  <section class="opening">
    <FoodshedAtlas :style="{ visibility: step >= 2 ? 'visible' : 'hidden' }" :view="step >= 3 ? 'national' : step >= 2 ? 'journey' : 'field'" :duration="2600" focus
      :city-mode="step === 2 ? 'highlight' : 'none'" city-caption="" :markers="markers" :routes="routes"
      :anomaly="step === 2 ? 'dryonly' : null" :drought="false" :context="true" />
    <div class="dim" :class="{ on: step >= 3 }" />

    <FieldScene class="field" :class="{ gone: onMap }" :dry="step >= 1" :playing="active && step === 0" :rain-from="rainFrom" :rain-to="rainTo" />

    <Transition name="swap" mode="out-in">
      <h1 :key="heading" class="scene-heading">{{ heading }}</h1>
    </Transition>

    <Transition name="card">
      <RainfallChart v-if="step === 0" :playing="active && step === 0" :seconds="SEASON" :delay="START" />
    </Transition>

    <Transition name="card">
      <div v-if="step === 1" class="glass-card harvest-card">
        <div class="card-kicker">Maize harvest</div>
        <div class="harvest-row"><span class="row-label">Typical season</span>
          <svg v-for="(full, i) in sacks(10)" :key="i" viewBox="-20 -24 40 48" class="sack"><path d="M-7,-13 L-11,-22 L-3,-18 L0,-23 L3,-18 L11,-22 L7,-13 Q19,-4 18,12 Q17,22 0,22 Q-17,22 -18,12 Q-19,-4 -7,-13Z" /><path d="M-8,-13 Q0,-10 8,-13" class="tie" /><path d="M-10,2 Q0,5 10,1" class="seam" /></svg>
        </div>
        <div class="harvest-row"><span class="row-label">This season</span>
          <svg v-for="(full, i) in sacks(4)" :key="i" viewBox="-20 -24 40 48" class="sack" :class="{ empty: !full }" :style="{ animationDelay: (0.6 + i * 0.12) + 's' }"><path d="M-7,-13 L-11,-22 L-3,-18 L0,-23 L3,-18 L11,-22 L7,-13 Q19,-4 18,12 Q17,22 0,22 Q-17,22 -18,12 Q-19,-4 -7,-13Z" /><path d="M-8,-13 Q0,-10 8,-13" class="tie" /><path d="M-10,2 Q0,5 10,1" class="seam" /></svg>
        </div>
      </div>
    </Transition>

    <Transition name="card">
      <div v-if="step === 2" class="glass-card market-card">
        <div class="card-kicker">Maize price at a market in {{ city.name }}</div>
        <svg viewBox="-20 -20 560 210" class="price-chart">
          <line x1="0" x2="520" y1="160" y2="160" stroke="#fff" stroke-opacity=".4" />
          <path :d="pricePath" class="price-line" pathLength="1" />
          <g transform="translate(506,28)" class="price-up"><circle r="22" fill="#e2702f" /><path d="M0,10 V-10 M-8,-2 L0,-10 L8,-2" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round" /></g>
          <text x="0" y="186" class="axis">Harvest</text><text x="520" y="186" text-anchor="end" class="axis">A few weeks later</text>
        </svg>
      </div>
    </Transition>

    <Transition name="card">
      <div v-if="step >= 3" class="chain-wrap">
        <div class="chain-intro">
          <span class="chip">C3S climate data</span><span class="plus">+</span><span class="chip">the foodshed lens</span>
        </div>
        <SupplyChain :active="active && step >= 3" />
      </div>
    </Transition>
  </section>
</template>

<style scoped>
.opening { position: absolute; inset: 0; }
.field { transition: opacity 1400ms ease, transform 2600ms cubic-bezier(.5,0,.3,1); transform-origin: 1010px 620px; }
.field.gone { opacity: 0; transform: scale(0.35); pointer-events: none; }
.dim { position: absolute; inset: 0; background: linear-gradient(90deg, rgba(3, 18, 43, .82) 0%, rgba(3, 18, 43, .72) 62%, rgba(3, 18, 43, .5) 100%); opacity: 0; transition: opacity 1000ms ease; }
.dim.on { opacity: 1; }

.harvest-card { left: 5.5%; top: 19%; width: 760px; }
.harvest-row { display: flex; align-items: center; gap: 6px; margin-top: 16px; }
.row-label { width: 210px; font: 700 24px Arial, sans-serif; }
.sack { width: 46px; height: 56px; }
.sack path { fill: #e8c57a; stroke: #7a5527; stroke-width: 2; }
.sack .tie { fill: none; stroke: #7a5527; stroke-width: 2.5; }
.sack.empty path { fill: none; stroke: #fff; stroke-opacity: .5; stroke-dasharray: 4 3; }
.sack.empty .tie, .sack.empty .seam { stroke: #fff; stroke-opacity: .5; }
.sack .seam { fill: none; stroke: #b48a4a; stroke-width: 1.5; }

.market-card { left: 5.5%; bottom: 7%; width: 600px; }
.price-chart { display: block; width: 100%; margin-top: 10px; overflow: visible; }
.price-line { fill: none; stroke: #ff9a52; stroke-width: 6; stroke-linecap: round; stroke-linejoin: round; stroke-dasharray: 1 1; stroke-dashoffset: 1; animation: draw 2.2s ease 1.6s forwards; }
@keyframes draw { to { stroke-dashoffset: 0; } }
.price-up { opacity: 0; animation: pop 400ms ease 3.6s forwards; }
@keyframes pop { from { opacity: 0; } to { opacity: 1; } }
.axis { fill: #fff; font: 700 20px Arial, sans-serif; opacity: .75; }

.chain-wrap { position: absolute; left: 4%; top: 27%; width: 58%; }
.chain-intro { display: flex; align-items: center; gap: 16px; margin: 0 0 34px 1.5%; }
.chip { padding: 10px 22px; border-radius: 30px; background: rgba(255, 255, 255, .1); border: 2px solid #ffd25e; color: #fff; font: 800 28px Arial, sans-serif; }
.plus { color: #ffd25e; font: 900 40px Arial, sans-serif; }
@media (prefers-reduced-motion: reduce) { .price-line, .price-up { animation: none; stroke-dashoffset: 0; opacity: 1; } }
</style>
