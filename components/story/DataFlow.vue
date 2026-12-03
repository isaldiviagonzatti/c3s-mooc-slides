<script setup>
// Slide 8 foreground: climate data → crop model → crop yields; + people, economy, trade → foodshed indicators.
import { useSlideContext } from '@slidev/client'
import Icon from './Icon.vue'
import Lens from './Lens.vue'
import Gauge from './Gauge.vue'

const { $clicks: step } = useSlideContext()
const Y = 380 // centre line of the main row
const extra = [
  { icon: 'busts-in-silhouette', label: 'Demographic', x: 450 },
  { icon: 'money-bag', label: 'Socioeconomic', x: 670 },
  { icon: 'ship', label: 'Trade', x: 870 },
]
</script>

<template>
  <div class="data-flow">
    <svg class="arrows" viewBox="0 0 1920 1080">
      <defs>
        <marker id="df-head" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5" markerHeight="5" orient="auto">
          <path d="M0,0L10,5L0,10Z" fill="#ffd25e" />
        </marker>
      </defs>
      <path v-if="step >= 1" class="arrow" :d="`M265,${Y} H350`" />
      <path v-if="step >= 1" class="arrow" :d="`M545,${Y} H625`" style="animation-delay: .5s" />
      <path v-if="step >= 3" class="arrow" :d="`M815,${Y} H930`" />
      <path v-if="step >= 3" class="arrow" :d="`M930,745 C960,640 880,520 878,${Y + 22}`" style="animation-delay: .2s" />
    </svg>

    <div class="node" :style="{ left: '170px', top: Y + 'px' }">
      <Lens type="data" :size="170" class="story-pop" />
      <div class="story-label on-dark">C3S climate data</div>
    </div>

    <template v-if="step >= 1">
      <div class="node" :style="{ left: '450px', top: Y + 'px' }">
        <div class="story-disc big story-pop" style="animation-delay: .2s">
          <Icon name="laptop" :size="100" />
          <span class="badge"><Icon name="seedling" :size="56" /></span>
        </div>
        <div class="story-label on-dark">Crop model</div>
      </div>
      <div class="node" :style="{ left: '720px', top: Y + 'px' }">
        <div class="story-disc big story-pop" style="animation-delay: .7s"><Icon name="ear-of-corn" :size="110" /></div>
        <div class="story-label on-dark">Crop yields</div>
      </div>
    </template>

    <template v-if="step >= 2">
      <div class="plus story-pop" :style="{ left: '300px', top: '790px' }">+</div>
      <div v-for="(e, i) in extra" :key="e.label" class="node small" :style="{ left: e.x + 'px', top: '790px' }">
        <div class="story-disc mid story-pop" :style="{ animationDelay: (0.15 + i * 0.15) + 's' }"><Icon :name="e.icon" :size="64" /></div>
        <div class="story-label on-dark">{{ e.label }}</div>
      </div>
    </template>

    <template v-if="step >= 3">
      <div class="node" :style="{ left: '1050px', top: Y + 'px' }">
        <div class="story-pop" style="animation-delay: .3s"><Gauge :share="0.58" :size="200" /></div>
        <div class="story-label on-dark">Foodshed<br>indicators</div>
      </div>
    </template>
  </div>
</template>

<style scoped>
.data-flow { position: absolute; inset: 0; pointer-events: none; }
.arrows { position: absolute; inset: 0; width: 100%; height: 100%; }
.arrow { fill: none; stroke: #ffd25e; stroke-width: 7; stroke-linecap: round; marker-end: url(#df-head); stroke-dasharray: 400; animation: draw 700ms ease both; }
@keyframes draw { from { stroke-dashoffset: 400; } to { stroke-dashoffset: 0; } }
.node { position: absolute; display: flex; flex-direction: column; align-items: center; gap: 14px; transform: translate(-50%, -85px); }
.node.small { transform: translate(-50%, -50px); }
.big { width: 170px; height: 170px; border-width: 6px; }
.mid { width: 104px; height: 104px; }
.badge { position: absolute; right: 10px; bottom: 6px; }
.plus { position: absolute; transform: translate(-50%, -50%); font: 900 64px Arial, sans-serif; color: #ffd25e; }
.small .story-label { font-size: 24px; }
.story-label { text-align: center; line-height: 1.15; }
</style>
