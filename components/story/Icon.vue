<script setup>
// One Fluent Emoji Flat icon (MIT licence), inline.
import { icons } from './icons.js'
defineProps({ name: { type: String, required: true }, size: { type: [Number, String], default: 48 } })
</script>

<template>
  <svg class="story-icon" :width="size" :height="size" viewBox="0 0 32 32" aria-hidden="true" v-html="icons[name]" />
</template>
