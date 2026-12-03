<script setup>
import { useSlideContext } from '@slidev/client'

const { $clicks: step } = useSlideContext()
const plants = Array.from({ length: 68 }, (_, i) => {
  const row = Math.floor(i / 17)
  const column = i % 17
  return {
    x: column * 114 - 95 + (i * 19 % 89),
    y: 440 + row * 104 + (i * 29 % 72),
    size: .45 + row * .26 + (i * 7 % 13) / 45,
    weak: (i * 17 % 11) < 8,
  }
})
const kernels = Array.from({ length: 76 }, (_, i) => ({
  x: (i * 47 % 144) - 72,
  y: (i * 31 % 39) - 19,
  angle: i * 81 % 180,
}))
</script>

<template>
  <section>
    <h1 class="scene-heading">{{ step < 2 ? 'The growing season' : 'At a distant market' }}</h1>
    <svg class="scene-art" viewBox="0 0 1600 900" role="img" aria-labelledby="opening-art-title">
      <title id="opening-art-title">{{ ['The short rainy season compared with a typical season', 'Dry maize plants after the short rainy season', 'A market stall selling maize, with rising prices'][step] }}</title>
      <defs>
        <linearGradient id="warm-sky" x2="0" y2="1"><stop stop-color="#b8e4ed"/><stop offset="1" stop-color="#fff3cd"/></linearGradient>
        <linearGradient id="maize-soil" x2="0" y2="1"><stop :stop-color="step === 1 ? '#d5a25e' : '#c7bf77'"/><stop offset="1" stop-color="#a6724b"/></linearGradient>
        <linearGradient id="market-wall" x2="0" y2="1"><stop stop-color="#f8e9be"/><stop offset="1" stop-color="#e4ba89"/></linearGradient>
        <linearGradient id="sack-fabric" x2="1" y2="1"><stop stop-color="#f1d7a1"/><stop offset="1" stop-color="#b88951"/></linearGradient>
        <pattern id="soil-specks" width="57" height="39" patternUnits="userSpaceOnUse"><path d="M7 25l12-3m20-12 8-2M32 36l7 1" stroke="#67472f" stroke-opacity=".23" stroke-width="1.5"/></pattern>
        <g id="maize-stalk">
          <path d="M0 0Q-6-52 2-106" fill="none" stroke="currentColor" stroke-width="4"/>
          <path d="M-1-21Q-17-48-47-51Q-20-45-5-14M-4-48Q17-80 51-79Q20-70 2-40M0-73Q-18-94-35-96Q-16-86-3-67" fill="currentColor"/>
          <path d="M2-103l-12-17m12 16 4-24m-4 23 14-14" stroke="currentColor" stroke-width="2.4" fill="none"/>
        </g>
      </defs>
      <g :class="['scene-layer', { 'scene-hidden': step >= 2 }]">
        <path d="M0 0h1600v900H0Z" fill="url(#warm-sky)"/>
        <circle cx="1300" cy="214" r="106" fill="#fff5c3"/>
        <path d="M0 399Q239 278 438 362T811 334Q1095 284 1274 356T1600 331V488H0Z" fill="#91ab8c"/>
        <path d="M0 427Q315 317 582 410T1018 387Q1390 322 1600 393V501H0Z" fill="#a8b886"/>
        <path d="M0 441Q481 385 816 432T1600 418V900H0Z" fill="url(#maize-soil)"/>
        <path d="M0 446h1600v454H0Z" fill="url(#soil-specks)"/>
        <g fill="none" stroke="#805842" stroke-opacity=".38">
          <path v-for="i in 28" :key="i" :d="'M'+(540+i*21)+' 433 Q'+(555+(i-3)*34)+' 570 '+(800+(i-14)*137)+' 925'" stroke-width="6"/>
        </g>
        <use v-for="(plant,i) in plants" :key="i" href="#maize-stalk"
          :transform="'translate('+plant.x+','+plant.y+') scale('+plant.size+')'"
          :style="{ color: step === 1 && plant.weak ? (i%2 ? '#ad743b' : '#dbae61') : (i%3 ? '#597547' : '#79894b') }"/>
        <g v-if="step === 0" transform="translate(91 183)">
          <rect x="-18" y="-20" width="604" height="172" rx="8" fill="#f3f5dc" fill-opacity=".92"/>
          <text y="20" class="season-label">Typical rains</text>
          <text y="93" class="season-label">This season</text>
          <path d="M195 18H553m-358 73h358" stroke="#9eaaa0" stroke-width="2"/>
          <path d="M221 18H520" stroke="#7eaebb" stroke-width="17" stroke-linecap="round"/>
          <path d="M311 91H443" stroke="#357789" stroke-width="17" stroke-linecap="round"/>
          <path d="M221 38v35m299-35v35" stroke="#73969b" stroke-dasharray="3 4"/>
        </g>
        <g :class="['scene-layer', { 'scene-hidden': step !== 1 }]" transform="translate(250 752)">
          <path d="M0 167Q-20 1 36-233M13 44Q-107-55-162-72Q-54-78 20 25M15-28Q100-142 156-130Q83-94 15-3" fill="none" stroke="#bd8c51" stroke-width="13" stroke-linecap="round"/>
          <path d="M29-33Q3-67 16-125Q29-154 46-116Q64-61 29-33Z" fill="#aa713a" stroke="#80522f" stroke-width="3"/>
          <path d="M30-57q-43-25-47-65q35 22 47 65m1 4q34-30 41-56q-1 48-41 56" fill="#d2a464"/>
          <path d="M30-72q-8-20-1-42m9 35q2-16-3-28" fill="none" stroke="#edba61" stroke-width="5" stroke-dasharray="4 5"/>
        </g>
      </g>
      <g :class="['scene-layer', { 'scene-hidden': step < 2 }]">
        <path d="M0 0h1600v900H0Z" fill="url(#market-wall)"/>
        <path d="M0 480H1600V900H0Z" fill="#d7a979"/>
        <path d="M0 506H1600M0 532H1600" stroke="#ae845f" stroke-width="3" opacity=".45"/>
        <g opacity=".40" fill="#af8362">
          <path d="M908 471V281h180v190m23 0V212h263v259m24 0V266h203v205"/>
          <path d="M1170 328h67v143h-67m89-143h66v143h-66" fill="#8c735e"/>
        </g>
        <path d="M0 640Q368 567 814 624V900H0Z" fill="#87563e"/>
        <path d="M0 648Q368 575 814 633" fill="none" stroke="#b37c55" stroke-width="22"/>
        <g v-for="(sack,i) in [[218,632,1.08],[479,656,1.13],[738,683,.88]]" :key="i" :transform="'translate('+sack[0]+','+sack[1]+') scale('+sack[2]+')'">
          <path d="M-90-4Q-118 50-102 124Q-73 157 78 145Q122 113 92-4Z" fill="url(#sack-fabric)" stroke="#967044" stroke-width="3"/>
          <path d="M-83 32q-13 62 3 85m167-82q11 50-9 85" fill="none" stroke="#b68e59" stroke-width="3"/>
          <ellipse rx="94" ry="30" fill="#8a603e" stroke="#ebcc91" stroke-width="6"/>
          <ellipse cy="-4" rx="80" ry="23" fill="#e0ab45"/>
          <ellipse v-for="(k,j) in kernels" :key="j" :cx="k.x" :cy="k.y-3" rx="4" ry="2.5" :fill="j%3 ? '#f5cb6b' : '#b98337'" :transform="'rotate('+k.angle+','+k.x+','+(k.y-3)+')'"/>
        </g>
        <g transform="translate(278 201)">
          <path d="M74 247v170" stroke="#805f40" stroke-width="7"/>
          <path d="M0 39h312v158H0Z" fill="#fff1cd" stroke="#bd9b64" stroke-width="3"/>
          <text x="30" y="95" class="season-label price-label">Maize price</text>
          <path d="M213 150l31-31 16 11 25-32m-23 0h23v23" stroke="#a64834" stroke-width="8" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
        </g>
      </g>
    </svg>
  </section>
</template>

<style scoped>
.scene-layer { transition: opacity 450ms ease; }
.scene-hidden { opacity: 0; }
.season-label { fill: #244b4d; font: bold 26px Arial, sans-serif; }
.price-label { font-size: 32px; }
@media (prefers-reduced-motion: reduce) { .scene-layer { transition: none; } }
</style>
