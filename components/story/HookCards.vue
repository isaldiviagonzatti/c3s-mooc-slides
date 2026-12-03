<script setup>
// Slide 1 foreground: the late, short rains; the poor harvest; the market price; the two lenses.
// Each scene's final frame makes sense without its animation.
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import { useIsSlideActive, useSlideContext } from '@slidev/client'
import Icon from './Icon.vue'
import { icons } from './icons.js'

const { $clicks: step } = useSlideContext()
const active = useIsSlideActive()

// A progress value 0..1 that plays once when its click is shown, and rests at 1 otherwise.
function useProgress(atStep, ms, delay = 500) {
  const t = ref(1)
  let raf = 0, timer = 0
  const run = () => {
    cancelAnimationFrame(raf); clearTimeout(timer)
    if (!(active.value && step.value === atStep)) { t.value = 1; return }
    t.value = 0
    timer = setTimeout(() => {
      const t0 = performance.now()
      const tick = now => { t.value = Math.min(1, (now - t0) / ms); if (t.value < 1) raf = requestAnimationFrame(tick) }
      raf = requestAnimationFrame(tick)
    }, delay)
  }
  watch([active, step], run, { immediate: true })
  onBeforeUnmount(() => { cancelAnimationFrame(raf); clearTimeout(timer) })
  return t
}

// --- The season: a farmer waits while the crop grows; the rain comes late and leaves early ----
// Along the ground, the dashed band is when the crop needs water (from planting on);
// the blue band fills only while it actually rains.
const STAGES = ['seedling', 'herb', 'tulip', 'sheaf-of-rice', 'basket'] // planting, growing, flowering, grain, harvest
const X0 = 200, X1 = 670 // the season, left to right
const stageX = i => 230 + i * 100
const NEED = [0.02, 0.76] // the crop needs water from planting until the grain is filled
const RAIN = [0.45, 0.66] // this season's rain: late, and short
const rainT = useProgress(0, 8000, 800)
const xAt = t => X0 + t * (X1 - X0)
const raining = computed(() => rainT.value < 1 && rainT.value >= RAIN[0] && rainT.value <= RAIN[1])
const rainEnd = computed(() => Math.min(RAIN[1], rainT.value))
const cloudX = computed(() => xAt(rainT.value))
const cloudOn = computed(() => rainT.value > 0.3 && rainT.value < 0.78) // arrives late, leaves early
const sunOn = computed(() => rainT.value < 0.3 || rainT.value >= 0.78)
const grown = i => rainT.value >= (stageX(i) - X0 - 20) / (X1 - X0)

// --- Harvest: a pile of maize with its top missing -----------------------------------------
const ROWS = [5, 4, 3, 2, 1] // bottom to top
const FULL_ROWS = 2
const pile = ROWS.flatMap((n, row) => Array.from({ length: n }, (_, i) => ({
  x: (i - (n - 1) / 2) * 76, y: -row * 60, full: row < FULL_ROWS, delay: row * 0.12 + i * 0.04,
})))

// --- Market price: a line rising, with a maize cob riding up it -------------------------
const priceT = useProgress(2, 2600, 600)
const pricePath = ref()
const pricePathD = 'M70,200 C150,198 220,196 280,190 C340,180 380,128 420,98 C455,72 490,56 525,48'
const rider = computed(() => {
  const el = pricePath.value
  if (!el) return { x: 525, y: 48 }
  const L = el.getTotalLength(), p = el.getPointAtLength(L * priceT.value)
  return { x: p.x, y: p.y }
})
const dash = computed(() => 700 * (1 - priceT.value))
</script>

<template>
  <div class="hook-cards">
    <Transition name="card">
      <div v-if="step === 0" class="scene rain-scene">
        <svg viewBox="0 0 690 320" class="scene-art">
          <defs>
            <symbol id="hc-cloud-rain" viewBox="0 0 32 32" v-html="icons['cloud-with-rain']" />
            <symbol id="hc-cloud" viewBox="0 0 32 32" v-html="icons.cloud" />
            <symbol id="hc-sun" viewBox="0 0 32 32" v-html="icons.sun" />
            <symbol id="hc-farmer" viewBox="0 0 32 32" v-html="icons['woman-farmer-medium-dark']" />
            <symbol v-for="icon in STAGES" :id="'hc-' + icon" :key="icon" viewBox="0 0 32 32" v-html="icons[icon]" />
          </defs>
          <!-- The farmer, waiting -->
          <use href="#hc-farmer" x="0" y="150" width="170" height="170" />
          <!-- The crop through the season -->
          <line :x1="X0" :x2="X1" y1="276" y2="276" stroke="#8a6e3a" stroke-width="4" stroke-linecap="round" />
          <rect :x="xAt(NEED[0])" y="288" :width="xAt(NEED[1]) - xAt(NEED[0])" height="18" rx="9" fill="#7fc8ff" fill-opacity="0.18"
            stroke="#2f8fe0" stroke-width="3" stroke-dasharray="8 6" />
          <rect v-if="rainEnd > RAIN[0]" :x="xAt(RAIN[0])" y="288" :width="xAt(rainEnd) - xAt(RAIN[0])" height="18" rx="9" fill="#2f8fe0" />
          <use v-for="(icon, i) in STAGES" :key="icon" :href="'#hc-' + icon" :x="stageX(i) - 40" y="196" width="80" height="80"
            class="stage" :class="{ on: grown(i) }" />
          <!-- The sky: sun before and after, a cloud that comes late and leaves early -->
          <use href="#hc-sun" x="390" y="-6" width="96" height="96" class="sky" :class="{ on: sunOn }" />
          <g :transform="`translate(${cloudX},10)`" class="sky" :class="{ on: cloudOn }">
            <g v-if="raining" class="drops">
              <line v-for="k in 6" :key="k" :x1="-30 + k * 9" y1="80" :x2="-34 + k * 9" y2="104" :style="{ animationDelay: (k * 0.09) + 's' }" />
            </g>
            <use :href="raining ? '#hc-cloud-rain' : '#hc-cloud'" x="-48" y="-8" width="96" height="96" />
          </g>
        </svg>
      </div>
    </Transition>

    <Transition name="card">
      <div v-if="step === 1" class="scene harvest-scene">
        <div class="pile">
          <span v-for="(c, i) in pile" :key="i" class="cob" :class="{ ghost: !c.full }"
            :style="{ left: c.x + 'px', top: c.y + 'px', animationDelay: c.delay + 's' }">
            <Icon name="ear-of-corn" :size="90" />
          </span>
        </div>
      </div>
    </Transition>

    <Transition name="card">
      <div v-if="step === 2" class="scene price-scene">
        <svg viewBox="0 0 580 260" class="scene-art">
          <symbol id="hc-corn" viewBox="0 0 32 32" v-html="icons['ear-of-corn']" />
          <symbol id="hc-money" viewBox="0 0 32 32" v-html="icons['money-bag']" />
          <use href="#hc-money" x="4" y="8" width="52" height="52" />
          <path d="M66,40 V222 H548" fill="none" stroke="#0b2246" stroke-opacity="0.75" stroke-width="4" stroke-linecap="round" />
          <path ref="pricePath" :d="pricePathD" fill="none" stroke="#e08a00" stroke-width="8" stroke-linecap="round"
            stroke-dasharray="700" :stroke-dashoffset="dash" />
          <use href="#hc-corn" :x="rider.x - 30" :y="rider.y - 52" width="60" height="60" />
        </svg>
      </div>
    </Transition>

    <Transition name="card">
      <div v-if="step >= 3" class="lens-panel">
        <div class="lenses">
          <div class="lens">
            <div class="disc big">
              <span class="badge sun"><Icon name="sun" :size="74" /></span>
              <span class="badge cloud"><Icon name="cloud-with-rain" :size="84" /></span>
              <span class="badge thermo"><Icon name="thermometer" :size="78" /></span>
            </div>
            <div class="lens-label">C3S climate data</div>
          </div>
          <div class="plus">+</div>
          <div class="lens">
            <div class="disc big lens-disc">
              <Icon name="globe-showing-europe-africa" :size="104" />
              <span class="glass"><Icon name="magnifying-glass-tilted-left" :size="70" /></span>
            </div>
            <div class="lens-label">Foodshed lens</div>
          </div>
        </div>
        <div class="chain">
          <div class="chain-line"><span class="runner" /></div>
          <div v-for="(n, i) in ['ear-of-corn', 'barn', 'delivery-truck', 'fork-and-knife-with-plate']" :key="n" class="disc small"
            :style="{ animationDelay: (0.5 + i * 0.18) + 's' }">
            <Icon :name="n" :size="66" />
          </div>
        </div>
      </div>
    </Transition>
  </div>
</template>

<style scoped>
.hook-cards { position: absolute; inset: 0; pointer-events: none; }
/* Scenes sit directly on the map; a soft shadow lifts the icons off the land. */
.scene { position: absolute; left: 0; top: 90px; width: 940px; padding: 60px; background: radial-gradient(closest-side, rgba(240, 233, 205, .92), rgba(240, 233, 205, .8) 65%, rgba(240, 233, 205, 0)); }
.scene-art { display: block; width: 100%; height: auto; overflow: visible; filter: drop-shadow(0 5px 9px rgba(70, 50, 10, .35)); }

.sky { opacity: 0; transition: opacity 700ms ease; }
.sky.on { opacity: 1; }
.drops line { stroke: #8fd3ff; stroke-width: 4; stroke-linecap: round; animation: fall 0.55s linear infinite; }
@keyframes fall { from { transform: translateY(-8px); opacity: 0; } 30% { opacity: 1; } to { transform: translateY(40px); opacity: 0; } }

.harvest-scene { height: 500px; }
.pile { position: absolute; left: 470px; top: 380px; }
.cob { position: absolute; margin: -45px 0 0 -45px; filter: drop-shadow(0 5px 7px rgba(70, 50, 10, .35)); animation: pop 500ms cubic-bezier(.3, 1.6, .5, 1) both; }
.cob.ghost { filter: brightness(0); opacity: 0.13; }
@keyframes pop { from { transform: scale(0.2); opacity: 0; } }

.lens-panel { position: absolute; left: 80px; top: 170px; width: 1080px; display: flex; flex-direction: column; align-items: center; gap: 64px; }
.lenses { display: flex; align-items: center; gap: 56px; }
.lens { display: flex; flex-direction: column; align-items: center; gap: 18px; }
.disc { display: grid; place-items: center; border-radius: 50%; background: #fffdf5; box-shadow: 0 10px 30px rgba(0, 0, 0, .35); }
.disc.big { position: relative; width: 190px; height: 190px; border: 6px solid #f0b429; }
.badge { position: absolute; }
.badge.sun { left: 18px; top: 16px; }
.badge.cloud { right: 10px; top: 40px; }
.badge.thermo { left: 30px; bottom: 12px; transform: rotate(45deg); } /* upright */
.stage { opacity: 0; transform-origin: 0 0; transition: opacity 500ms ease; }
.stage.on { opacity: 1; }
.lens-disc .glass { position: absolute; right: 8px; bottom: 6px; }
.lens-label { font: 900 34px/1.1 "Arial Black", Arial, sans-serif; color: #fff; text-shadow: 0 2px 10px rgba(0, 0, 0, .5); }
.plus { font: 900 64px "Arial Black", Arial, sans-serif; color: #ffd25e; margin-bottom: 56px; }
.chain { position: relative; display: flex; gap: 92px; align-items: center; }
.chain-line { position: absolute; left: 60px; right: 60px; top: 50%; height: 0; border-top: 5px dashed #ffd25e; }
.runner { position: absolute; top: -12px; left: 0; width: 18px; height: 18px; border-radius: 50%; background: #ffd25e; box-shadow: 0 0 14px #ffd25e; animation: run 4s ease-in-out infinite; }
@keyframes run { from { left: 0; } to { left: calc(100% - 18px); } }
.disc.small { position: relative; width: 124px; height: 124px; border: 5px solid #f0b429; animation: pop 600ms cubic-bezier(.3, 1.6, .5, 1) both; }

.card-enter-active, .card-leave-active { transition: opacity 500ms ease, transform 600ms cubic-bezier(.3, 1.2, .5, 1); }
.card-enter-from, .card-leave-to { opacity: 0; transform: translateY(18px); }
@media (prefers-reduced-motion: reduce) {
  .drops line, .runner { animation: none; }
}
</style>
