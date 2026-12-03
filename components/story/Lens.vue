<script setup>
// The two lenses of the clip, as discs: C3S climate data (sun, rain, temperature) and the foodshed lens.
import Icon from './Icon.vue'
const props = defineProps({ type: { type: String, required: true }, size: { type: Number, default: 180 } })
const k = props.size / 190
</script>

<template>
  <div class="story-disc lens" :style="{ width: size + 'px', height: size + 'px', borderWidth: Math.round(6 * k) + 'px' }">
    <template v-if="type === 'data'">
      <span class="part" :style="{ left: 18 * k + 'px', top: 16 * k + 'px' }"><Icon name="sun" :size="74 * k" /></span>
      <span class="part" :style="{ right: 10 * k + 'px', top: 40 * k + 'px' }"><Icon name="cloud-with-rain" :size="84 * k" /></span>
      <span class="part upright" :style="{ left: 30 * k + 'px', bottom: 12 * k + 'px' }"><Icon name="thermometer" :size="78 * k" /></span>
    </template>
    <template v-else>
      <Icon name="globe-showing-europe-africa" :size="104 * k" />
      <span class="part" :style="{ right: 8 * k + 'px', bottom: 6 * k + 'px' }"><Icon name="magnifying-glass-tilted-left" :size="70 * k" /></span>
    </template>
  </div>
</template>

<style scoped>
.part { position: absolute; display: block; line-height: 0; }
.upright { transform: rotate(45deg); }
</style>
