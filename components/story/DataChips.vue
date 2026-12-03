<script setup>
// The C3S variables that help at one step: the data lens, then one chip per variable.
import Icon from './Icon.vue'
import Lens from './Lens.vue'
const props = defineProps({ vars: { type: Array, required: true } })
const VARS = {
  precipitation: { icon: 'cloud-with-rain', label: 'Precipitation' },
  heavyPrecipitation: { icon: 'cloud-with-rain', label: 'Heavy precipitation' },
  temperature: { icon: 'thermometer', label: 'Temperature', upright: true },
  radiation: { icon: 'sun', label: 'Solar radiation' },
  humidity: { icon: 'droplet', label: 'Humidity' },
  wind: { icon: 'wind', label: 'Wind' },
  strongWind: { icon: 'wind', label: 'Strong winds' },
}
const chips = props.vars.map(v => VARS[v])
</script>

<template>
  <div class="data-chips story-shade">
    <Lens type="data" :size="118" class="story-pop" />
    <div class="arrow story-pop" style="animation-delay: .15s">→</div>
    <div v-for="(c, i) in chips" :key="c.label" class="chip story-pop" :style="{ animationDelay: (0.25 + i * 0.12) + 's' }">
      <div class="story-disc disc"><span :class="{ upright: c.upright }"><Icon :name="c.icon" :size="58" /></span></div>
      <div class="story-label">{{ c.label }}</div>
    </div>
  </div>
</template>

<style scoped>
.data-chips { position: absolute; left: 0; bottom: 0; display: flex; align-items: flex-start; gap: 26px; padding: 50px 90px 34px 70px; }
.arrow { font: 900 56px Arial, sans-serif; color: #d48a00; margin-top: 26px; }
.chip { display: flex; flex-direction: column; align-items: center; gap: 10px; width: 150px; }
.disc { width: 96px; height: 96px; }
.upright { display: block; line-height: 0; transform: rotate(45deg); }
.chip .story-label { font-size: 23px; }
</style>
