<script setup>
import licenseBadge from '../template-originals/ppt/media/image11.png'
</script>

<template>
  <TemplateFrame kind="closing">
    <slot />
    <aside class="c3s-credits">
      <img :src="licenseBadge" alt="CC BY 4.0">
      <div class="c3s-copyright">&copy; European Union 2023</div>
      <div>Unless otherwise noted the reuse of this presentation is authorised under <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a> license. For any use or reproduction of elements that are not owned by the EU, permission may need to be sought directly from the respective right holders.</div>
    </aside>
  </TemplateFrame>
</template>

