<script setup>
// Rainfall per 10-day period: a typical season against this season (late start, early end).
// Illustrative values. When `playing`, the season unfolds over `seconds`.
const props = defineProps({ playing: Boolean, seconds: { type: Number, default: 8 }, delay: { type: Number, default: 0.6 } })

const W = 700, H = 190, N = 21
const bw = W / N
const typical = Array.from({ length: N }, (_, i) => i < 3 || i > 17 ? 0.04 : Math.exp(-(((i - 10) / 4.6) ** 2)))
const season = typical.map((v, i) => (i >= 7 && i <= 12 ? v * [0.75, 1.05, 0.95, 1.1, 0.85, 0.6][i - 7] : 0))
const months = ['Oct', 'Nov', 'Dec', 'Jan', 'Feb', 'Mar', 'Apr']
const at = i => props.delay + props.seconds * (i + 0.5) / N
defineExpose({ rainFrom: at(7) - 0.3, rainTo: at(12) + 0.5 })
</script>

<template>
  <div class="glass-card rain-card" :class="{ playing }" :style="{ '--seconds': seconds + 's', '--delay': delay + 's' }">
    <div class="card-kicker">Rainfall through the season</div>
    <svg :viewBox="`-10 -34 ${W + 20} ${H + 74}`" class="rain-chart" aria-label="Rainfall in a typical season compared with this season">
      <line :x1="0" :x2="W" :y1="H" :y2="H" stroke="#fff" stroke-opacity="0.4" />
      <g v-for="(v, i) in typical" :key="'t' + i">
        <rect :x="i * bw + 4" :y="H - v * H" :width="bw - 8" :height="v * H" class="typical" />
      </g>
      <g v-for="(v, i) in season" :key="'s' + i">
        <rect v-if="v" :x="i * bw + 4" :y="H - v * H" :width="bw - 8" :height="v * H" class="season" :style="{ animationDelay: at(i) + 's', transformOrigin: `0 ${H}px` }" />
      </g>
      <line :x1="0" :x2="0" :y1="-8" :y2="H" class="cursor" />
      <text v-for="(m, i) in months" :key="m" :x="(i * 3 + 1.5) * bw" :y="H + 30" text-anchor="middle" class="month">{{ m }}</text>
      <g class="note" :style="{ animationDelay: at(7) + 's' }">
        <path :d="`M${7 * bw + 2},${H - 0.62 * H - 10} v-20`" stroke="#ffd25e" stroke-width="3" />
        <text :x="7 * bw - 6" :y="H - 0.62 * H - 36" text-anchor="end" class="note-text">Rains start late</text>
      </g>
      <g class="note" :style="{ animationDelay: at(13) + 's' }">
        <path :d="`M${13 * bw + 2},${H - 0.6 * H - 10} v-20`" stroke="#ffd25e" stroke-width="3" />
        <text :x="13 * bw + 10" :y="H - 0.6 * H - 36" class="note-text">…and stop early</text>
      </g>
    </svg>
    <div class="rain-legend"><span class="sw typical-sw" />Typical season <span class="sw season-sw" />This season</div>
  </div>
</template>

<style scoped>
.rain-card { left: 5.5%; top: 19%; width: 760px; }
.rain-chart { display: block; width: 100%; margin-top: 8px; overflow: visible; }
.typical { fill: #fff; fill-opacity: 0.16; stroke: #fff; stroke-opacity: 0.5; stroke-width: 1.5; stroke-dasharray: 4 3; }
.season { fill: #57b6ff; }
.playing .season { animation: grow 600ms cubic-bezier(.2,.8,.2,1) both; }
@keyframes grow { from { transform: scaleY(0); } to { transform: scaleY(1); } }
.cursor { stroke: #fff; stroke-width: 3; opacity: 0; }
.playing .cursor { animation: sweep var(--seconds) linear var(--delay) both; }
@keyframes sweep { 0% { opacity: 1; transform: translateX(0); } 97% { opacity: 1; } 100% { opacity: 0; transform: translateX(700px); } }
.month { fill: #fff; font: 700 21px Arial, sans-serif; opacity: .85; }
.note { opacity: 1; }
.playing .note { animation: appear 500ms ease both; }
@keyframes appear { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: none; } }
.note-text { fill: #ffd25e; font: 800 24px Arial, sans-serif; }
.rain-legend { display: flex; align-items: center; gap: 10px; margin-top: 2px; font: 700 21px Arial, sans-serif; }
.sw { display: inline-block; width: 26px; height: 16px; border-radius: 3px; margin-left: 12px; }
.sw:first-child { margin-left: 0; }
.typical-sw { background: rgba(255, 255, 255, .16); outline: 1.5px dashed rgba(255, 255, 255, .6); }
.season-sw { background: #57b6ff; }
@media (prefers-reduced-motion: reduce) { .playing .season, .playing .cursor, .playing .note { animation: none; } }
</style>
