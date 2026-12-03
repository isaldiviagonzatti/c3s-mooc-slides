<script setup>
import guide from '../components/presenter-guide.svg'
</script>

<template>
  <div class="slidev-layout weatherman-full">
    <slot />
    <img v-if="$frontmatter.presenterGuide === true" class="c3s-faint-guide" :src="guide" alt="Presenter position">
  </div>
</template>

<style>
.slidev-layout.weatherman-full {
  position: relative;
  padding: 0;
  overflow: hidden;
  color: #fff;
  background: #021430;
  font-family: Arial, sans-serif;
}
.weatherman-full .scene-art { position: absolute; inset: 0; width: 100%; height: 100%; }
.weatherman-full .scene-heading {
  position: absolute;
  z-index: 1;
  top: 7%;
  left: 5.5%;
  max-width: 64%;
  margin: 0;
  color: #fff;
  font: normal 60px/1.05 "Arial Black", Arial, sans-serif;
}
.weatherman-full .c3s-faint-guide {
  position: absolute;
  left: 60%;
  top: 1.9%;
  width: 62.5%;
  height: auto;
  opacity: .48;
  pointer-events: none;
}
</style>
