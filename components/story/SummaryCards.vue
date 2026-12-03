<script setup>
// Slide 10 foreground: the foodshed lens, then C3S climate data, over the whole foodshed; last, the Zimbabwe exercise.
import { useSlideContext } from '@slidev/client'
import Lens from './Lens.vue'
import ZimbabweView from './ZimbabweView.vue'
const { $clicks: step } = useSlideContext()
</script>

<template>
  <div class="summary-cards">
    <Transition name="story-fade">
      <div v-if="step >= 1 && step < 3" class="story-shade lenses">
        <div class="lens-item story-pop">
          <Lens type="foodshed" :size="170" />
          <div class="story-label">Foodshed lens</div>
        </div>
        <template v-if="step >= 2">
          <div class="plus story-pop">+</div>
          <div class="lens-item story-pop" style="animation-delay: .15s">
            <Lens type="data" :size="170" />
            <div class="story-label">C3S climate data</div>
          </div>
        </template>
      </div>
    </Transition>
    <Transition name="story-fade">
      <ZimbabweView v-if="step >= 3" />
    </Transition>
  </div>
</template>

<style scoped>
.summary-cards { position: absolute; inset: 0; pointer-events: none; }
.lenses { position: absolute; left: 0; top: 100px; display: flex; align-items: flex-start; gap: 30px; padding: 60px 90px; }
.lens-item { display: flex; flex-direction: column; align-items: center; gap: 12px; }
.plus { font: 900 64px Arial, sans-serif; color: #d48a00; margin-top: 50px; }
</style>
