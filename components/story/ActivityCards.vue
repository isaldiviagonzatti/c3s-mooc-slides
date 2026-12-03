<script setup>
// Slides 4–7 foreground. The map shows the hazards (click 1) and, for some steps, the foodshed question.
// Here: the activity strip, the question graphic where it needs one (click 2) and the C3S variables (click 3).
import { useSlideContext } from '@slidev/client'
import ChainStrip from './ChainStrip.vue'
import DataChips from './DataChips.vue'
import Gauge from './Gauge.vue'
import Icon from './Icon.vue'

defineProps({ activity: { type: String, required: true }, vars: { type: Array, required: true } })
const { $clicks: step } = useSlideContext()
const diverse = ['ear-of-corn', 'leafy-green', 'beans', 'tomato', 'glass-of-milk']
</script>

<template>
  <div class="activity-cards">
    <ChainStrip :active="activity" />

    <!-- Producing: how much of the city's food grows nearby (the rings on the map) -->
    <Transition name="story-fade">
      <div v-if="activity === 'producing' && step >= 2" class="story-shade question gauge-q">
        <Gauge :share="0.58" :size="300" />
      </div>
    </Transition>

    <!-- Consuming: from the farms to many kinds of food (nutrients, not only calories) -->
    <Transition name="story-fade">
      <div v-if="activity === 'consuming' && step >= 2" class="story-shade question plates">
        <div class="farm story-pop"><Icon name="farm-field" :size="200" /></div>
        <div class="to story-pop" style="animation-delay: .2s">→</div>
        <div class="plate story-pop" style="animation-delay: .35s">
          <span v-for="(f, i) in diverse" :key="f" class="food" :style="{ transform: `rotate(${i * 72}deg) translate(0,-50px) rotate(${-i * 72}deg)` }">
            <Icon :name="f" :size="54" />
          </span>
        </div>
      </div>
    </Transition>

    <Transition name="story-fade">
      <DataChips v-if="step >= 3" :vars="vars" />
    </Transition>
  </div>
</template>

<style scoped>
.activity-cards { position: absolute; inset: 0; pointer-events: none; }
.question { position: absolute; padding: 60px; }
.gauge-q { left: -10px; top: 400px; }
.plates { left: -10px; top: 190px; display: flex; align-items: center; gap: 22px; padding: 70px 80px; }
.plate { position: relative; width: 190px; height: 190px; border-radius: 50%; background: #fffdf5; border: 6px solid #f0b429; box-shadow: 0 8px 22px rgba(0, 0, 0, .28), inset 0 0 0 14px #f3ecd6; }
.food { position: absolute; left: 50%; top: 50%; width: 0; height: 0; display: grid; place-items: center; }
.food > :deep(svg) { position: absolute; left: 0; top: 0; transform: translate(-50%, -50%); }
.farm { filter: drop-shadow(0 8px 14px rgba(70, 50, 10, .3)); }
.to { font: 900 56px Arial, sans-serif; color: #d48a00; }
</style>
