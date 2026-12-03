<script setup>
// Slide 2: the foodshed concept, on the shared map. Click points follow the Word script.
import { computed, ref, watch } from 'vue'
import { useSlideContext } from '@slidev/client'
import FoodshedAtlas from './atlas/FoodshedAtlas.vue'

const { $clicks: step } = useSlideContext()
const national = ['west', 'midlands', 'north', 'east']

const scenes = [
  // 0  "Let's start with the foodshed."
  { heading: 'What is a foodshed?', view: 'national', focus: true, cityMode: 'marker' },
  // 1  "A foodshed is the geographical area ... Think of a city,"
  { heading: 'What is a foodshed?', view: 'city', focus: true, cityMode: 'highlight', cityCaption: 'the population to feed', definition: true },
  // 2  "and of all the regions that grow the food its people eat: nearby, elsewhere in the country,"
  { heading: 'What feeds a city?', view: 'national', focus: true, cityMode: 'highlight', suppliers: ['nearby', ...national], flows: national, envelope: 'national', definition: true, labels: ['nearby', 'country', 'foodshed'] },
  // 3  "or even abroad."
  { heading: 'What feeds a city?', view: 'globe', via: 'regional', cityMode: 'marker', suppliers: ['nearby', ...national, 'zambia', 'southafrica'], flows: [...national, 'zambia', 'southafrica'], envelope: 'abroad', overseasArcs: true, labels: ['zambia', 'southafrica', 'americas', 'blacksea'] },
  // 4  "the foodshed shows where climate hazards can disrupt food supply,"
  { heading: 'Where can hazards hit?', view: 'national', focus: true, cityMode: 'marker', suppliers: ['nearby', ...national], flows: national, envelope: 'national', anomaly: 'all', legend: true },
  // 5  "and how far their effects can travel. ... a city that gets most of its maize from just two regions"
  { heading: 'How far do effects travel?', view: 'national', focus: true, cityMode: 'alert', suppliers: ['nearby', ...national], flows: national, envelope: 'national', anomaly: 'dry', legend: true, drought: true, cityRain: true, disrupted: ['west', 'midlands'], labels: ['drought', 'rain'] },
]
const scene = computed(() => scenes[Math.min(step.value, scenes.length - 1)])

// "or even abroad": first the neighbouring countries, then out to the globe.
const phase = ref('final')
let timer
watch(step, (now, before) => {
  clearTimeout(timer)
  if (scenes[now]?.via && before === now - 1) {
    phase.value = 'via'
    timer = setTimeout(() => { phase.value = 'final' }, 3400)
  } else phase.value = 'final'
})
const view = computed(() => scene.value.via && phase.value === 'via' ? scene.value.via : scene.value.view)
const onGlobe = computed(() => view.value === 'globe')

const allLabels = {
  nearby: { lonlat: [31.35, -18.25], text: 'Nearby farms', anchor: 'start', dx: 14, dy: 4, delay: 300 },
  country: { lonlat: [29.05, -18.1], text: 'Elsewhere in the country', anchor: 'end', dx: -10, dy: -2, delay: 1200 },
  foodshed: { lonlat: [31.9, -16.15], text: 'The foodshed', tone: 'gold', anchor: 'start', dx: 30, dy: -30, delay: 3000 },
  zambia: { id: 'zambia', lonlat: [26.75, -14.05], text: 'Imports', anchor: 'end', dx: -10, dy: -2, delay: 900, phase: 'via' },
  southafrica: { id: 'southafrica', lonlat: [25.4, -26.9], text: 'Imports', anchor: 'end', dx: -10, dy: -2, delay: 900, phase: 'via' },
  americas: { lonlat: [-50, -14], text: 'South America', dx: 0, dy: 34, delay: 1500, phase: 'globe' },
  blacksea: { lonlat: [33, 47.5], text: 'Black Sea region', anchor: 'start', dx: 18, dy: -2, delay: 1500, phase: 'globe' },
  drought: { lonlat: [28.75, -18.1], text: 'Drought hits both', sub: 'main supply regions', anchor: 'end', dx: -10, dy: -2, tone: 'hazard', delay: 900 },
  rain: { lonlat: [31.75, -16.75], text: 'Rain in the city', anchor: 'start', dx: 0, dy: -12, delay: 1400 },
}
const labels = computed(() => (scene.value.labels ?? []).map(id => allLabels[id])
  .map(l => ({ ...l, shown: !l.phase || (l.phase === 'globe') === onGlobe.value })))
</script>

<template>
  <section class="foodshed-slide">
    <FoodshedAtlas
      :view="view" :focus="scene.focus" :city-mode="scene.cityMode" :city-caption="scene.cityCaption ?? ''"
      :show-suppliers="scene.suppliers ?? []" :show-flows="scene.flows ?? []" :disrupted="scene.disrupted ?? []"
      :envelope="onGlobe ? null : (scene.envelope ?? null)" :overseas-arcs="!!scene.overseasArcs && onGlobe" :anomaly="scene.anomaly ?? null"
      :drought="!!scene.drought" :city-rain="!!scene.cityRain" :labels="labels" />

    <Transition name="swap" mode="out-in">
      <h1 :key="scene.heading" class="scene-heading">{{ scene.heading }}</h1>
    </Transition>

    <Transition name="card">
      <div v-if="scene.definition" class="glass-card definition">
        <div class="card-kicker">Foodshed</div>
        <p>The geographical area from which food is actually or potentially supplied to a defined population.</p>
      </div>
    </Transition>

    <Transition name="card">
      <div v-if="scene.legend" class="glass-card legend">
        <div class="card-kicker">Rainfall this season, compared with normal</div>
        <div class="legend-bar"><span v-for="c in ['#a8461f', '#d0672b', '#eda35a', 'transparent', '#7cc3e8', '#3d93d6', '#2364b8']" :key="c" :style="{ background: c }" /></div>
        <div class="legend-ends"><span>Drier</span><span>Normal</span><span>Wetter</span></div>
        <div class="legend-note">Illustrative gridded climate data</div>
      </div>
    </Transition>
  </section>
</template>

<style scoped>
.foodshed-slide { position: absolute; inset: 0; }
.definition { left: 5.5%; bottom: 6%; width: 620px; }
.definition p { margin: 6px 0 0; font: 400 30px/1.3 Arial, sans-serif; }
.legend { left: 5.5%; bottom: 6%; width: 560px; }
.legend-bar { display: flex; height: 22px; margin-top: 14px; border-radius: 11px; overflow: hidden; outline: 1px solid rgba(255, 255, 255, .35); }
.legend-bar span { flex: 1; }
.legend-ends { display: flex; justify-content: space-between; margin-top: 8px; font: 700 22px Arial, sans-serif; }
.legend-note { margin-top: 10px; font: italic 18px Arial, sans-serif; opacity: .75; }
</style>
