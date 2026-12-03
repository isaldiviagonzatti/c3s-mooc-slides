<script setup>
// A small reminder of the four food system activities, with the current one highlighted.
import Icon from './Icon.vue'
defineProps({ active: { type: String, required: true } })
const steps = [
  { id: 'producing', icon: 'ear-of-corn' },
  { id: 'processing', icon: 'barn' },
  { id: 'distributing', icon: 'delivery-truck' },
  { id: 'consuming', icon: 'fork-and-knife-with-plate' },
]
</script>

<template>
  <div class="chain-strip">
    <div class="line" />
    <div v-for="s in steps" :key="s.id" class="story-disc step" :class="{ on: s.id === active }">
      <Icon :name="s.icon" :size="s.id === active ? 56 : 38" />
    </div>
  </div>
</template>

<style scoped>
.chain-strip { position: absolute; left: 70px; top: 112px; display: flex; align-items: center; gap: 30px; }
.line { position: absolute; left: 30px; right: 30px; top: 50%; border-top: 4px dashed #ffd25e; opacity: .7; }
.step { width: 62px; height: 62px; border-width: 4px; opacity: .55; filter: grayscale(.6); }
.step.on { width: 92px; height: 92px; border-width: 5px; opacity: 1; filter: none; }
</style>
