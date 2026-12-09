<template>
  <div ref="ruler" class="side-rulers pointer-events-none absolute inset-0 hidden overflow-hidden md:block" aria-hidden="true">
    <div v-if="edges === 'sides' || edges === 'sides-top'" class="side-ruler absolute bottom-0 left-0 top-0 w-2" />
    <div v-if="edges === 'sides' || edges === 'sides-top'" class="side-ruler absolute bottom-0 right-0 top-0 w-2" />
    <div v-if="edges === 'top' || edges === 'ends' || edges === 'sides-top'" class="top-ruler absolute inset-x-0 top-0 h-2" />
    <div v-if="edges === 'bottom' || edges === 'ends'" class="top-ruler absolute inset-x-0 bottom-0 h-2" />
    <span
      v-for="mark in marks"
      :key="mark.key"
      class="absolute font-mono text-[9px] tracking-wide text-on-surface-variant/35"
      :class="mark.className"
      :style="mark.style"
    >{{ mark.label }}</span>
  </div>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'

const props = withDefaults(defineProps<{ edges?: 'sides' | 'top' | 'bottom' | 'ends' | 'sides-top' }>(), { edges: 'sides' })
const ruler = ref<HTMLElement | null>(null)
const height = ref(0)
const width = ref(0)
let resizeObserver: ResizeObserver | null = null

const marks = computed(() => {
  const out: { key: string; label: string; className: string; style: Record<string, string> }[] = []
  if (props.edges === 'sides' || props.edges === 'sides-top') {
    for (let y = 96; y < height.value; y += 96) {
      out.push({ key: `l${y}`, label: String(y).padStart(4, '0'), className: 'left-3 -translate-y-1/2', style: { top: `${y}px` } })
      out.push({ key: `r${y}`, label: String(y).padStart(4, '0'), className: 'right-3 -translate-y-1/2', style: { top: `${y}px` } })
    }
  }
  if (props.edges === 'top' || props.edges === 'ends' || props.edges === 'sides-top') {
    for (let x = 96; x < width.value; x += 96) out.push({ key: `t${x}`, label: String(x).padStart(4, '0'), className: 'top-3 -translate-x-1/2', style: { left: `${x}px` } })
  }
  if (props.edges === 'bottom' || props.edges === 'ends') {
    for (let x = 96; x < width.value; x += 96) out.push({ key: `b${x}`, label: String(x).padStart(4, '0'), className: 'bottom-3 -translate-x-1/2', style: { left: `${x}px` } })
  }
  return out
})

onMounted(() => {
  const root = ruler.value?.parentElement ?? null
  if (!root) return
  const measure = () => { height.value = root.clientHeight; width.value = root.clientWidth }
  resizeObserver = new ResizeObserver(measure)
  resizeObserver.observe(root)
  measure()
})

onBeforeUnmount(() => resizeObserver?.disconnect())
</script>

<style scoped>
.top-ruler { background: repeating-linear-gradient(to right, transparent 0 23px, hsl(var(--muted-foreground) / 0.28) 23px 24px); }
</style>
