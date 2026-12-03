<script setup>
// Self-sufficiency as a plate: the filled part grows nearby, the dashed part has to come from elsewhere.
import { icons } from './icons.js'
const props = defineProps({ share: { type: Number, default: 0.6 }, size: { type: Number, default: 280 } })
const R = 120, C = 140
const at = (f, r = R) => [C + r * Math.sin(f * 2 * Math.PI), C - r * Math.cos(f * 2 * Math.PI)]
const wedge = (f0, f1) => {
  const [x0, y0] = at(f0), [x1, y1] = at(f1)
  return `M${C},${C} L${x0},${y0} A${R},${R} 0 ${f1 - f0 > 0.5 ? 1 : 0} 1 ${x1},${y1} Z`
}
const mid = f => at(f, R * 0.55)
const uid = Math.random().toString(36).slice(2, 7)
</script>

<template>
  <svg :width="size" :height="size" viewBox="0 0 280 280" class="gauge">
    <defs>
      <symbol :id="'g-corn-' + uid" viewBox="0 0 32 32" v-html="icons['ear-of-corn']" />
      <symbol :id="'g-truck-' + uid" viewBox="0 0 32 32" v-html="icons['delivery-truck']" />
    </defs>
    <circle :cx="C" :cy="C" :r="R + 10" fill="#fffdf5" stroke="#f0b429" stroke-width="7" />
    <path :d="wedge(share, 1)" fill="#fff" stroke="#8a6416" stroke-width="3" stroke-dasharray="8 7" stroke-linejoin="round" />
    <path :d="wedge(0, share)" fill="#bdd07c" stroke="#7d9a45" stroke-width="3" stroke-linejoin="round" class="fill" />
    <use :href="'#g-corn-' + uid" :x="mid(share * 0.32)[0] - 30" :y="mid(share * 0.32)[1] - 30" width="60" height="60" />
    <use :href="'#g-corn-' + uid" :x="mid(share * 0.72)[0] - 30" :y="mid(share * 0.72)[1] - 30" width="60" height="60" />
    <use :href="'#g-truck-' + uid" :x="mid((share + 1) / 2)[0] - 28" :y="mid((share + 1) / 2)[1] - 28" width="56" height="56" opacity="0.45" />
  </svg>
</template>

<style scoped>
.gauge { display: block; overflow: visible; filter: drop-shadow(0 6px 10px rgba(70, 50, 10, .3)); }
.fill { transform-origin: 140px 140px; animation: grow 900ms cubic-bezier(.3, 1.3, .5, 1) both .2s; }
@keyframes grow { from { transform: scale(0); } }
</style>
