<template>
  <canvas ref="canvas" class="tech-field pointer-events-none absolute inset-0 h-full w-full" aria-hidden="true"></canvas>
</template>

<script setup lang="ts">
/**
 * Blueprint HUD backdrop for the hero (a canvas behind the content):
 * - a grid with a major line every 4 cells and `+` marks where they cross, at 30% strength;
 * - marks within 150px of the pointer brighten (they don't move or grow);
 * - dashed crosshairs with an `X 0000 · Y 0000` readout follow the pointer;
 * - short signal streaks run along the major lines, and cells on those lines briefly flash;
 * - numbered rulers along the top and both side edges.
 * Colors come from the theme tokens (--muted-rgb, --border-rgb), so it re-tints with the theme.
 * Runs at about 30fps, only while on screen and while the tab is visible; static under reduced motion.
 */
const canvas = ref<HTMLCanvasElement | null>(null)
let observer: IntersectionObserver | null = null
let resizeObserver: ResizeObserver | null = null
let themeObserver: MutationObserver | null = null
let frame = 0
let lastPaint = 0
let visible = false
let reducedMotion = false
let motionQuery: MediaQueryList | null = null
let pointerTarget: HTMLElement | null = null
let width = 0
let height = 0
let dpr = 1
let pointer = { x: -1000, y: -1000, active: false }

const CELL = 24
const MAJOR = CELL * 4
// Cells on the major lines that light up briefly: [x, y, start time].
const FLASH_MS = 900
let flashes: [number, number, number][] = []
let nextFlash = 0

const stop = () => {
  if (frame) cancelAnimationFrame(frame)
  frame = 0
}

const schedule = () => {
  if (!visible || document.hidden || frame) return
  frame = requestAnimationFrame(paint)
}

const resize = () => {
  const el = canvas.value
  if (!el) return
  const rect = el.getBoundingClientRect()
  width = rect.width
  height = rect.height
  dpr = Math.min(window.devicePixelRatio || 1, 2)
  el.width = Math.round(width * dpr)
  el.height = Math.round(height * dpr)
  schedule()
}

/** Add a flash on a random cell that sits on a major grid line. */
const spawnFlash = (now: number) => {
  const cols = Math.floor(width / CELL)
  const rows = Math.floor(height / CELL)
  if (cols < 2 || rows < 2) return
  const onColumn = Math.random() < 0.5
  const majorCols = Math.max(1, Math.floor(width / MAJOR))
  const majorRows = Math.max(1, Math.floor(height / MAJOR))
  const x = onColumn ? (1 + Math.floor(Math.random() * majorCols)) * MAJOR - (Math.random() < 0.5 ? CELL : 0) : Math.floor(Math.random() * cols) * CELL
  const y = onColumn ? Math.floor(Math.random() * rows) * CELL : (1 + Math.floor(Math.random() * majorRows)) * MAJOR - (Math.random() < 0.5 ? CELL : 0)
  flashes.push([x, y, now])
}

const paint = (now: number) => {
  frame = 0
  if (!visible || document.hidden) return
  if (!reducedMotion && now - lastPaint < 32) { schedule(); return }
  lastPaint = now

  const el = canvas.value
  const ctx = el?.getContext('2d')
  if (!el || !ctx) return
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  ctx.clearRect(0, 0, width, height)

  const style = getComputedStyle(el)
  const muted = `rgb(${style.getPropertyValue('--muted-rgb').trim()})`
  const border = `rgb(${style.getPropertyValue('--border-rgb').trim()})`
  const phase = reducedMotion ? 0 : now / 1000

  // Cell flashes (under the lines).
  if (!reducedMotion) {
    if (now > nextFlash) {
      spawnFlash(now)
      nextFlash = now + 260 + Math.random() * 420
    }
    flashes = flashes.filter(([, , t]) => now - t < FLASH_MS)
    ctx.fillStyle = muted
    for (const [x, y, t] of flashes) {
      const k = (now - t) / FLASH_MS
      ctx.globalAlpha = 0.14 * Math.sin(Math.PI * k) // fade in, then out
      ctx.fillRect(x + 1, y + 1, CELL - 1, CELL - 1)
    }
  }

  // Major grid lines.
  ctx.lineWidth = 1
  ctx.strokeStyle = border
  ctx.globalAlpha = 0.3
  for (let x = 0; x <= width; x += MAJOR) {
    ctx.beginPath(); ctx.moveTo(Math.round(x) + 0.5, 0); ctx.lineTo(Math.round(x) + 0.5, height); ctx.stroke()
  }
  for (let y = 0; y <= height; y += MAJOR) {
    ctx.beginPath(); ctx.moveTo(0, Math.round(y) + 0.5); ctx.lineTo(width, Math.round(y) + 0.5); ctx.stroke()
  }

  // `+` marks where major lines cross; brighter near the pointer.
  ctx.fillStyle = muted
  for (let x = 0; x <= width; x += MAJOR) {
    for (let y = 0; y <= height; y += MAJOR) {
      const distance = Math.hypot(pointer.x - x, pointer.y - y)
      const boost = pointer.active && distance < 150 ? 0.45 * (1 - distance / 150) : 0
      ctx.globalAlpha = 0.3 + boost
      ctx.fillRect(x - 2.5, y - 0.5, 5, 1)
      ctx.fillRect(x - 0.5, y - 2.5, 1, 5)
    }
  }

  // Signal streaks running along the major lines.
  if (!reducedMotion) {
    ctx.globalAlpha = 0.35
    ctx.strokeStyle = muted
    ctx.setLineDash([18, 42])
    for (let row = MAJOR; row < height; row += MAJOR) {
      const x = ((phase * 70 + row * 1.7) % (width + 90)) - 45
      ctx.beginPath(); ctx.moveTo(x, row + 0.5); ctx.lineTo(x + 28, row + 0.5); ctx.stroke()
    }
    for (let col = MAJOR; col < width; col += MAJOR * 3) {
      const y = ((phase * 55 + col * 0.9) % (height + 90)) - 45
      ctx.beginPath(); ctx.moveTo(col + 0.5, y); ctx.lineTo(col + 0.5, y + 28); ctx.stroke()
    }
    ctx.setLineDash([])
  }

  // Dashed crosshairs through the pointer.
  if (pointer.active) {
    ctx.globalAlpha = 0.34
    ctx.strokeStyle = muted
    ctx.setLineDash([3, 5])
    ctx.beginPath(); ctx.moveTo(pointer.x, 0); ctx.lineTo(pointer.x, height); ctx.stroke()
    ctx.beginPath(); ctx.moveTo(0, pointer.y); ctx.lineTo(width, pointer.y); ctx.stroke()
    ctx.setLineDash([])
  }

  // Rulers: along the top, and down both side edges.
  ctx.globalAlpha = 0.5
  ctx.fillStyle = muted
  ctx.font = '10px "JetBrains Mono", ui-monospace, monospace'
  ctx.textBaseline = 'top'
  for (let x = 0; x <= width; x += MAJOR) {
    ctx.fillRect(x, 0, 1, 5)
    if (x && x < width) ctx.fillText(String(x).padStart(4, '0'), x + 4, 8)
  }
  ctx.textBaseline = 'middle'
  for (let y = MAJOR; y <= height; y += MAJOR) {
    ctx.fillRect(0, y, 5, 1)
    ctx.fillRect(width - 5, y, 5, 1)
    ctx.save(); ctx.translate(8, y); ctx.rotate(-Math.PI / 2); ctx.textAlign = 'right'; ctx.fillText(String(y).padStart(4, '0'), 0, 0); ctx.restore()
    ctx.save(); ctx.translate(width - 8, y); ctx.rotate(Math.PI / 2); ctx.textAlign = 'left'; ctx.fillText(String(y).padStart(4, '0'), 0, 0); ctx.restore()
  }

  // Pointer readout.
  if (pointer.active) {
    const flip = pointer.x > width - 130
    ctx.globalAlpha = 0.72
    ctx.textBaseline = 'bottom'
    ctx.textAlign = flip ? 'right' : 'left'
    ctx.fillText(`X ${String(Math.round(pointer.x)).padStart(4, '0')} · Y ${String(Math.round(pointer.y)).padStart(4, '0')}`, pointer.x + (flip ? -10 : 10), pointer.y - 8)
    ctx.textAlign = 'left'
  }
  ctx.globalAlpha = 1
  if (!reducedMotion) schedule()
}

const onPointerMove = (event: PointerEvent) => {
  if (event.pointerType === 'touch' || reducedMotion) return
  const rect = canvas.value?.getBoundingClientRect()
  if (!rect) return
  pointer = { x: event.clientX - rect.left, y: event.clientY - rect.top, active: true }
  schedule()
}
const onPointerLeave = () => { pointer.active = false; schedule() }
const onVisibility = () => document.hidden ? stop() : schedule()
const onMotion = (event: MediaQueryListEvent) => { reducedMotion = event.matches; stop(); schedule() }

onMounted(() => {
  const el = canvas.value
  if (!el) return
  motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
  reducedMotion = motionQuery.matches
  motionQuery.addEventListener('change', onMotion)
  observer = new IntersectionObserver(([entry]) => {
    visible = Boolean(entry?.isIntersecting)
    if (visible) schedule(); else stop()
  })
  observer.observe(el)
  resizeObserver = new ResizeObserver(resize)
  resizeObserver.observe(el)
  // Re-tint when the theme changes (matters when static under reduced motion).
  themeObserver = new MutationObserver(() => schedule())
  themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] })
  pointerTarget = el.parentElement
  pointerTarget?.addEventListener('pointermove', onPointerMove)
  pointerTarget?.addEventListener('pointerleave', onPointerLeave)
  document.addEventListener('visibilitychange', onVisibility)
  resize()
})

onBeforeUnmount(() => {
  stop()
  observer?.disconnect()
  resizeObserver?.disconnect()
  themeObserver?.disconnect()
  motionQuery?.removeEventListener('change', onMotion)
  pointerTarget?.removeEventListener('pointermove', onPointerMove)
  pointerTarget?.removeEventListener('pointerleave', onPointerLeave)
  document.removeEventListener('visibilitychange', onVisibility)
})
</script>

<style scoped>
/* Fade the field out toward the bottom of the hero, so it blends into the next section. */
.tech-field {
  -webkit-mask-image: linear-gradient(to bottom, #000 55%, transparent 100%);
  mask-image: linear-gradient(to bottom, #000 55%, transparent 100%);
}
</style>
