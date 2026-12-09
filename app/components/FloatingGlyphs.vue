<template>
  <!-- Faint outline tech glyphs around the hero's edges, clear of its content.
       Each bobs and tilts on its own slow cycle; on scroll they rise with parallax (bigger = nearer = faster),
       drift outward and turn slightly, and the field fades as the hero scrolls away.
       Shown from xl, where the side margins are wide enough; still under reduced motion. -->
  <div ref="field" class="floating-glyphs pointer-events-none absolute inset-0 hidden overflow-hidden xl:block" aria-hidden="true">
    <div
      v-for="(glyph, index) in glyphs"
      :key="glyph.label"
      class="glyph-layer absolute"
      :data-depth="glyph.depth"
      :style="{
        left: glyph.left,
        top: glyph.top,
        opacity: glyph.opacity,
        '--glyph-duration': `${10 + (index * 7) % 6}s`,
        '--glyph-delay': `${-index * 1.3}s`,
        '--glyph-tilt': `${index % 2 ? -3 : 3}deg`,
        '--glyph-scale': (0.78 + glyph.depth * 0.9).toFixed(2),
      }"
    >
      <div class="glyph-drift glyph-frame px-2.5 py-2 text-center text-on-surface-variant">
        <Icon :name="glyph.icon" class="mx-auto mb-1 block h-6 w-6" />
        <span class="block font-mono text-[9px] uppercase tracking-widest">{{ glyph.label }}</span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
const field = ref<HTMLElement | null>(null)
// left/top are percentages of the hero. depth 0.15–0.5: how fast it rises per scrolled px (and how big it is).
const glyphs = [
  { label: 'tsx', icon: 'mdi:language-typescript', left: '1.6%', top: '24%', depth: 0.35, opacity: 0.5 },
  { label: 'cpu', icon: 'mdi:memory', left: '2.4%', top: '48%', depth: 0.18, opacity: 0.45 },
  { label: 'pkg', icon: 'mdi:package-variant-closed', left: '1.4%', top: '72%', depth: 0.28, opacity: 0.45 },
  { label: 'db', icon: 'mdi:database-outline', left: '94%', top: '22%', depth: 0.42, opacity: 0.5 },
  { label: 'json', icon: 'mdi:code-json', left: '93.4%', top: '47%', depth: 0.5, opacity: 0.42 },
  { label: 'srv', icon: 'mdi:server-outline', left: '94.4%', top: '71%', depth: 0.46, opacity: 0.45 },
  { label: 'git', icon: 'mdi:source-branch', left: '33%', top: '8.5%', depth: 0.32, opacity: 0.42 },
  { label: 'net', icon: 'mdi:lan', left: '63%', top: '9.5%', depth: 0.2, opacity: 0.36 },
  { label: 'tty', icon: 'mdi:console-line', left: '44%', top: '88%', depth: 0.25, opacity: 0.4 },
  { label: 'stack', icon: 'mdi:layers-outline', left: '74%', top: '87%', depth: 0.38, opacity: 0.36 },
]

let frame = 0
let observer: IntersectionObserver | null = null
let inView = false
let reducedMotion = false
let motionQuery: MediaQueryList | null = null

/** One pass per frame: write the scroll offset and each glyph's transform (no Vue re-render). */
const updateParallax = () => {
  frame = 0
  if (!field.value || !inView || reducedMotion) return
  const hero = field.value.parentElement
  if (!hero) return
  const rect = hero.getBoundingClientRect()
  const scroll = Math.min(Math.max(-rect.top, 0), rect.height + 80) // capped just past the hero
  field.value.style.setProperty('--sy', `${scroll}px`)
  field.value.style.opacity = String(Math.max(0, 1 - scroll / (rect.height * 0.85)))
  const mid = field.value.clientWidth / 2
  field.value.querySelectorAll<HTMLElement>('.glyph-layer').forEach((el) => {
    const depth = Number(el.dataset.depth || 0.25)
    const rise = scroll * depth
    const outward = Math.min(scroll / 10, 40) * depth * (el.offsetLeft < mid ? -1 : 1)
    const turn = depth * Math.min(scroll / 18, 12) * (el.offsetLeft < mid ? -1 : 1)
    el.style.transform = `translate3d(${outward.toFixed(1)}px, ${(-rise).toFixed(1)}px, 0) rotate(${turn.toFixed(2)}deg)`
  })
}
const onScroll = () => { if (!frame) frame = requestAnimationFrame(updateParallax) }
const onMotion = (event: MediaQueryListEvent) => {
  reducedMotion = event.matches
  if (!reducedMotion) return onScroll()
  field.value?.style.removeProperty('opacity')
  field.value?.querySelectorAll<HTMLElement>('.glyph-layer').forEach(el => el.style.removeProperty('transform'))
}

onMounted(() => {
  motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
  reducedMotion = motionQuery.matches
  motionQuery.addEventListener('change', onMotion)
  if (field.value) {
    observer = new IntersectionObserver(([entry]) => { inView = Boolean(entry?.isIntersecting); if (inView) onScroll() })
    observer.observe(field.value)
  }
  window.addEventListener('scroll', onScroll, { passive: true })
})

onBeforeUnmount(() => {
  if (frame) cancelAnimationFrame(frame)
  observer?.disconnect()
  motionQuery?.removeEventListener('change', onMotion)
  window.removeEventListener('scroll', onScroll)
})
</script>

<style scoped>
.glyph-layer { will-change: transform; }

/* Small frame with ticks on its four corners. */
.glyph-frame {
  --tick: rgb(var(--muted-rgb) / 0.55);
  scale: var(--glyph-scale, 1);
  border: 1px solid rgb(var(--muted-rgb) / 0.14);
  background:
    linear-gradient(var(--tick), var(--tick)) top left / 7px 1px,
    linear-gradient(var(--tick), var(--tick)) top left / 1px 7px,
    linear-gradient(var(--tick), var(--tick)) top right / 7px 1px,
    linear-gradient(var(--tick), var(--tick)) top right / 1px 7px,
    linear-gradient(var(--tick), var(--tick)) bottom left / 7px 1px,
    linear-gradient(var(--tick), var(--tick)) bottom left / 1px 7px,
    linear-gradient(var(--tick), var(--tick)) bottom right / 7px 1px,
    linear-gradient(var(--tick), var(--tick)) bottom right / 1px 7px;
  background-repeat: no-repeat;
}

/* Each glyph bobs 10px and tilts a few degrees on its own 10–15s cycle. */
.glyph-drift {
  animation: glyph-drift var(--glyph-duration, 12s) ease-in-out var(--glyph-delay, 0s) infinite;
}
@keyframes glyph-drift {
  0%, 100% { transform: translate3d(0, 0, 0) rotate(0deg); }
  50% { transform: translate3d(0, -10px, 0) rotate(var(--glyph-tilt, 3deg)); }
}

@media (prefers-reduced-motion: reduce) {
  .glyph-drift { animation: none; }
}
</style>
