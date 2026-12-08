<template>
  <div class="pointer-events-none fixed inset-x-0 top-0 z-[60] h-[3px]" aria-hidden="true">
    <div class="scroll-progress__bar h-full origin-left" :style="{ transform: `scaleX(${progress})` }"></div>
  </div>
</template>

<script setup lang="ts">
/** Thin bar at the top of the page showing how far the visitor has scrolled. */
const progress = ref(0)
let frame = 0

const update = () => {
  frame = 0
  const max = document.documentElement.scrollHeight - window.innerHeight
  progress.value = max > 0 ? Math.min(window.scrollY / max, 1) : 0
}
const onScroll = () => { if (!frame) frame = requestAnimationFrame(update) }

onMounted(() => {
  update()
  window.addEventListener('scroll', onScroll, { passive: true })
  window.addEventListener('resize', onScroll)
})

onBeforeUnmount(() => {
  cancelAnimationFrame(frame)
  window.removeEventListener('scroll', onScroll)
  window.removeEventListener('resize', onScroll)
})
</script>

<style scoped>
.scroll-progress__bar {
  background: linear-gradient(90deg, rgb(var(--accent-rgb) / 0.6), rgb(var(--accent-rgb)));
}
</style>
