<script setup>
// Story slides: transparent, so the persistent map (global-bottom.vue) shows through.
// Only the programme branding and the slide's own foreground (cards, panels) are drawn here.
import branding from '../template-originals/ppt/media/image4.png'
import guide from '../components/presenter-guide.svg'
</script>

<template>
  <div class="slidev-layout story-layout">
    <img class="story-branding" :src="branding" alt="Programme branding">
    <slot />
    <img v-if="$frontmatter.presenterGuide === true" class="story-guide" :src="guide" alt="Presenter position">
  </div>
</template>

<style>
.slidev-layout.story-layout { position: relative; padding: 0; overflow: hidden; background: transparent; color: #fff; font-family: Arial, sans-serif; }
.story-branding { position: absolute; left: 2.93%; top: 2.84%; width: 53.16%; height: 5.27%; }
/* Shared by the story foregrounds: a pale shade with no edges, white discs with a gold ring, labels. */
.story-shade { background: radial-gradient(closest-side, rgba(240, 233, 205, .94), rgba(240, 233, 205, .82) 65%, rgba(240, 233, 205, 0)); }
.story-disc { display: grid; place-items: center; position: relative; border-radius: 50%; background: #fffdf5; border: 5px solid #f0b429; box-shadow: 0 8px 22px rgba(0, 0, 0, .3); }
.story-label { font: 800 26px/1.15 Arial, sans-serif; color: #0b2246; text-align: center; }
.story-label.on-dark { color: #fff; text-shadow: 0 2px 10px rgba(0, 0, 0, .6); font-size: 30px; }
.story-pop { animation: story-pop 600ms cubic-bezier(.3, 1.6, .5, 1) both; }
@keyframes story-pop { from { transform: scale(.3); opacity: 0; } }
.story-fade-enter-active, .story-fade-leave-active { transition: opacity 500ms ease, transform 600ms cubic-bezier(.3, 1.2, .5, 1); }
.story-fade-enter-from, .story-fade-leave-to { opacity: 0; transform: translateY(18px); }
.story-guide { position: absolute; left: 60%; top: 1.9%; width: 62.5%; height: auto; opacity: .48; pointer-events: none; }
</style>
