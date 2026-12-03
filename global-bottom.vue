<script setup>
// Persistent background for story slides: the C3S starfield and the illustrated map.
// It stays mounted across slides, so the camera can move smoothly from one slide to the next.
import { computed } from 'vue'
import { useNav } from '@slidev/client'
import StoryMap from './components/story/StoryMap.vue'
import { sceneState } from './components/story/scenes.js'
import background from './template-originals/ppt/media/image7.png'

const { currentSlideRoute, clicks } = useNav()
const story = computed(() => currentSlideRoute.value?.meta?.slide?.frontmatter?.story)
const state = computed(() => (story.value ? sceneState(story.value, clicks.value) : null))
</script>

<template>
  <div v-if="state" class="story-bg">
    <img class="story-stars" :src="background" alt="">
    <StoryMap :state="state" :preload-globe="story === 'foodshed' && clicks >= 3" />
  </div>
</template>

<style>
.story-bg { position: absolute; inset: 0; overflow: hidden; }
.story-stars { position: absolute; inset: 0; width: 100%; height: 100%; }
</style>
