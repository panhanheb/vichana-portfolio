<template>
  <!-- Back to top: always dark (the `dark` class scopes the dark tokens), with corner brackets.
       Arrow lifts on hover; a mono readout shows how far down the page you are (037 over TOP);
       a 2px accent bar on the left edge fills as you scroll. Fades and rises in after 400px.
       Stacked right above the chat avatar (bottom-right), centred on it. -->
  <Transition
    enter-active-class="transition duration-300 ease-out"
    leave-active-class="transition duration-200 ease-in"
    enter-from-class="opacity-0 translate-y-3"
    leave-to-class="opacity-0 translate-y-3"
  >
    <button
      v-if="visible"
      class="dark scroll-to-top group fixed bottom-[92px] right-6 z-40 grid h-20 w-12 place-items-center border border-line bg-background/90 py-2 text-on-surface shadow-lg backdrop-blur-xl transition-colors hover:bg-surface sm:bottom-[104px] sm:right-8"
      aria-label="Back to top"
      @click="scrollToTop"
    >
      <span class="absolute bottom-0 left-0 top-0 w-0.5 origin-bottom bg-primary" :style="{ transform: `scaleY(${progress})` }" aria-hidden="true"></span>
      <span class="material-symbols-outlined text-[20px] transition-transform duration-200 group-hover:-translate-y-0.5" aria-hidden="true">arrow_upward</span>
      <span class="h-px w-5 bg-line" aria-hidden="true"></span>
      <span class="font-mono text-[9px] leading-tight text-on-surface-variant" aria-hidden="true">
        <span class="block text-on-surface">{{ readout }}</span>TOP
      </span>
    </button>
  </Transition>
</template>

<script setup lang="ts">
const visible = ref(false)
const progress = ref(0)
const readout = ref('000')
let frame = 0

const update = () => {
  frame = 0
  const max = document.documentElement.scrollHeight - window.innerHeight
  progress.value = max > 0 ? Math.min(window.scrollY / max, 1) : 0
  readout.value = String(Math.round(progress.value * 999)).padStart(3, '0')
  visible.value = window.scrollY > 400
}
const onScroll = () => { if (!frame) frame = requestAnimationFrame(update) }
const scrollToTop = () => window.scrollTo({ top: 0, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })

onMounted(() => {
  update()
  window.addEventListener('scroll', onScroll, { passive: true })
  window.addEventListener('resize', onScroll)
})
onBeforeUnmount(() => {
  if (frame) cancelAnimationFrame(frame)
  window.removeEventListener('scroll', onScroll)
  window.removeEventListener('resize', onScroll)
})
</script>

<style scoped>
/* Corner brackets. */
.scroll-to-top {
  --tick: rgb(var(--muted-rgb) / 0.9);
  background-image:
    linear-gradient(var(--tick), var(--tick)), linear-gradient(var(--tick), var(--tick)),
    linear-gradient(var(--tick), var(--tick)), linear-gradient(var(--tick), var(--tick)),
    linear-gradient(var(--tick), var(--tick)), linear-gradient(var(--tick), var(--tick)),
    linear-gradient(var(--tick), var(--tick)), linear-gradient(var(--tick), var(--tick));
  background-position: top left, top left, top right, top right, bottom left, bottom left, bottom right, bottom right;
  background-size: 7px 1px, 1px 7px, 7px 1px, 1px 7px, 7px 1px, 1px 7px, 7px 1px, 1px 7px;
  background-repeat: no-repeat;
}
</style>
