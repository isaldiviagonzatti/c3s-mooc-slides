<script setup>
// Slide 10, last click: the hand-off to the Zimbabwe exercise. Just the country's shape (Natural Earth,
// public domain), Harare in the map's skyline style, a few maize farms and the two drought seasons.
import { geoMercator, geoPath } from 'd3-geo'
import { regional } from '../atlas/geo.js'
import { icons } from './icons.js'

const shape = regional.zimbabwe
const projection = geoMercator().fitExtent([[150, 200], [1060, 960]], shape)
const d = geoPath(projection)(shape)
const at = lonlat => projection(lonlat)
const harare = at([31.05, -17.83])
// Maize farms: Mashonaland West, the Midlands, Masvingo.
const farms = [[29.4, -17.1], [29.7, -19.1], [31.2, -20.2]].map(at)
const field = 'M-62,-8 C-58,-40 -18,-52 14,-46 C46,-42 66,-20 62,8 C58,38 22,52 -8,48 C-42,46 -66,26 -62,-8Z'
const blocks = [[-48, -18], [-30, 10], [30, -24], [44, 6], [-20, 30], [18, 28], [-52, 14], [50, -8]]
const skyline = [[-30, 14, 30, '#6c7a8c'], [-15, 16, 52, '#4a5a70'], [2, 14, 40, '#5d6b7e'], [17, 13, 26, '#76838f']]
const sun = at([27.4, -18.6])
</script>

<template>
  <div class="zimbabwe">
    <svg viewBox="0 0 1920 1080" class="layer">
      <defs>
        <symbol id="zw-corn" viewBox="0 0 32 32" v-html="icons['ear-of-corn']" />
        <symbol id="zw-sun" viewBox="0 0 32 32" v-html="icons.sun" />
      </defs>
      <path :d="d" class="country" pathLength="1" />

      <g v-for="(f, i) in farms" :key="i" :transform="`translate(${f[0]},${f[1]})`">
        <g class="pop" :style="{ animationDelay: (0.9 + i * 0.15) + 's' }">
          <path :d="field" fill="#bdd07c" stroke="#7d9a45" stroke-width="3" />
          <path d="M-40,-20 C-10,-10 10,10 40,24 M-10,-44 C0,-10 6,20 4,46" fill="none" stroke="#fff" stroke-opacity="0.7" stroke-width="3" />
          <use href="#zw-corn" x="-30" y="-34" width="60" height="60" />
        </g>
      </g>

      <g :transform="`translate(${harare[0]},${harare[1]})`">
        <g class="pop" style="animation-delay: .7s"><g transform="scale(1.45)">
          <circle r="78" fill="#ffd25e" fill-opacity="0.25" />
          <rect v-for="(b, i) in blocks" :key="i" :x="b[0] - 9" :y="b[1] - 9" width="18" height="18" rx="2" fill="#8d96a0" opacity="0.75" />
          <rect v-for="(s, i) in skyline" :key="'s' + i" :x="s[0]" :y="24 - s[2]" :width="s[1]" :height="s[2]" :fill="s[3]" />
        </g></g>
      </g>

      <g :transform="`translate(${sun[0]},${sun[1]})`">
        <g class="pop" style="animation-delay: 1.4s">
          <use href="#zw-sun" x="-50" y="-50" width="100" height="100" class="spin" />
        </g>
      </g>
    </svg>
    <div class="years pop" :style="{ left: sun[0] + 'px', top: (sun[1] + 70) + 'px', animationDelay: '1.6s' }">2015/16 · 2023/24</div>
    <div class="name pop" style="animation-delay: .4s">Zimbabwe case study</div>
  </div>
</template>

<style scoped>
.zimbabwe, .layer { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; }
.layer { filter: drop-shadow(0 10px 18px rgba(0, 0, 0, .35)); }
.country { fill: #f3ead2; stroke: #d99a1c; stroke-width: 6; stroke-linejoin: round; stroke-dasharray: 1; animation: draw 1200ms ease both, fill-in 900ms ease both; }
@keyframes draw { from { stroke-dashoffset: 1; } to { stroke-dashoffset: 0; } }
@keyframes fill-in { from { fill-opacity: 0; } to { fill-opacity: 1; } }
.pop { animation: pop 600ms cubic-bezier(.3, 1.5, .5, 1) both; }
@keyframes pop { from { opacity: 0; transform: scale(.4); } }
.spin { transform-origin: 0 0; animation: spin 18s linear infinite; }
@keyframes spin { to { transform: rotate(360deg); } }
.years { position: absolute; transform: translateX(-50%); padding: 6px 18px; border-radius: 26px; background: #fff; color: #8a4a10; font: 900 28px Arial, sans-serif; white-space: nowrap; box-shadow: 0 6px 14px rgba(0, 0, 0, .25); }
.name { position: absolute; left: 605px; top: 118px; transform: translateX(-50%); color: #ffd25e; font: 900 50px Arial, sans-serif; white-space: nowrap; text-shadow: 0 3px 14px rgba(0, 10, 30, .8); }
</style>
