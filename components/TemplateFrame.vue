<script setup>
import titleBackground from '../template-originals/ppt/media/image6.png'
import titleBranding from '../template-originals/ppt/media/image4.png'
import secondaryBranding from '../template-originals/ppt/media/image5.png'
import contentBackground from '../template-originals/ppt/media/image7.png'
import presenterSilhouette from './presenter-guide.svg'
import closingBackground from '../template-originals/ppt/media/image10.png'

const props = defineProps({
  kind: { type: String, required: true },
  showGuide: Boolean,
})
const isCard = props.kind === 'title' || props.kind === 'closing'
const background = { title: titleBackground, closing: closingBackground }[props.kind] ?? contentBackground
</script>

<template>
  <div class="slidev-layout c3s" :class="'c3s--' + kind">
    <img class="c3s-background" :src="background" alt="">
    <img class="c3s-branding" :src="titleBranding" alt="Programme branding">
    <template v-if="isCard">
      <img class="c3s-secondary-branding" :src="secondaryBranding" alt="Programme logo">
      <span class="c3s-hashtag">#EUSpace</span>
    </template>
    <img v-if="kind === 'weatherman' && showGuide" class="c3s-presenter" :src="presenterSilhouette" alt="Presenter position">
    <div class="c3s-content"><slot /></div>
  </div>
</template>

