<template>
  <span
    ref="root"
    :class="[
      'ai-avatar',
      `ai-avatar--${mode}`,
      rich ? 'ai-avatar--rich' : 'ai-avatar--lite',
      { 'ai-avatar--live': live, 'ai-avatar--thinking': state === 'thinking', 'ai-avatar--float': float },
    ]"
    :style="{ '--size': `${size}px` }"
    aria-hidden="true"
  >
    <span class="ai-avatar__enter">
      <span class="ai-avatar__scaler">
        <span class="ai-avatar__tilt">
          <span class="ai-avatar__glow"></span>

          <!-- Saturn-style orbit: its electrons pass in front of the face and disappear behind it. -->
          <span v-if="rich" class="ai-avatar__orbit">
            <span class="ai-avatar__orbit-spin">
              <span class="ai-avatar__orbit-trail"></span>
              <span class="ai-avatar__electron"></span>
              <span class="ai-avatar__electron ai-avatar__electron--b"></span>
            </span>
          </span>

          <!-- The coin: spinning rim (flange), solid edge, photo face (front) and AI face (back). -->
          <span class="ai-avatar__coin">
            <span class="ai-avatar__ring"></span>
            <span
              v-for="z in edgeDepths"
              :key="z"
              class="ai-avatar__edge"
              :style="{ transform: `translateZ(calc(var(--depth) * ${z}))` }"
            ></span>
            <span v-if="rich" class="ai-avatar__face ai-avatar__face--back">
              <svg viewBox="0 0 24 24"><path :d="SPARKLE" /><path :d="SPARKLE_SMALL" /></svg>
            </span>
            <span class="ai-avatar__face ai-avatar__face--front">
              <img
                src="/assistant-avatar-320.webp"
                srcset="/assistant-avatar-128.webp 128w, /assistant-avatar-320.webp 320w"
                :sizes="`${Math.round(size * 1.2)}px`"
                alt=""
                width="320"
                height="320"
                decoding="async"
                draggable="false"
              />
              <span class="ai-avatar__shine"></span>
              <span v-if="rich" class="ai-avatar__sheen"></span>
            </span>
          </span>

          <!-- "8D": a comet tracing a figure-eight that weaves in front of the face and behind it. -->
          <span v-if="rich" class="ai-avatar__eight">
            <span v-for="i in COMET" :key="i" class="ai-avatar__eight-x" :style="{ '--lag': i - 1 }">
              <span class="ai-avatar__eight-y">
                <span class="ai-avatar__eight-z"><span class="ai-avatar__spark"></span></span>
              </span>
            </span>
          </span>

          <span v-if="badge" class="ai-avatar__badge">
            <svg viewBox="0 0 24 24"><path :d="SPARKLE" /></svg>
          </span>
        </span>
      </span>
    </span>
  </span>
</template>

<script setup lang="ts">
/**
 * The AI assistant's "8D" logo: a real 3D coin (photo on the front, AI sparkle on the back, solid edge)
 * inside a tilted orbit ring, with a comet flying a figure-eight through the space in front of and behind it.
 * The whole object turns to face the mouse cursor, lit by a highlight that follows the cursor.
 *
 * - Mouse/pen: follows the cursor (rAF runs only while the cursor moves).
 * - Touch: a gentle automatic sway instead.
 * - prefers-reduced-motion: completely still (no entrance, flips, orbits or tilt).
 * - Small sizes (< 36px, e.g. chat message avatars) render a "lite" coin without orbit, comet or flip.
 * Decorative (aria-hidden); the surrounding button or heading carries the accessible name.
 */
const props = withDefaults(defineProps<{
  size?: number
  /** Tilt toward the cursor (or sway on touch devices). */
  follow?: boolean
  state?: 'idle' | 'thinking'
  /** Show the sparkle "AI" badge. */
  badge?: boolean
  /** Gentle up-and-down bob. */
  float?: boolean
}>(), { size: 44, follow: true, state: 'idle', badge: true, float: false })

const SPARKLE = 'M12 2c.6 5.4 4.6 9.4 10 10-5.4.6-9.4 4.6-10 10-.6-5.4-4.6-9.4-10-10 5.4-.6 9.4-4.6 10-10Z'
const SPARKLE_SMALL = 'M19 1.5c.25 1.9 1.6 3.25 3.5 3.5-1.9.25-3.25 1.6-3.5 3.5-.25-1.9-1.6-3.25-3.5-3.5 1.9-.25 3.25-1.6 3.5-3.5Z'
const COMET = 3 // head + 2 trailing sparks
const REACH = 420 // px from the avatar's centre at which the tilt reaches its maximum

const rich = computed(() => props.size >= 36)
/** z positions (in units of the coin's thickness) of the layers that form its solid edge. */
const edgeDepths = computed(() => {
  const n = rich.value ? 8 : props.follow ? 2 : 0
  return Array.from({ length: n }, (_, k) => (-0.5 + (k + 1) / (n + 1)).toFixed(3))
})

const root = ref<HTMLElement | null>(null)
const live = ref(false) // ambient animations allowed (false until mounted, and always false with reduced motion)
const mode = ref<'static' | 'follow' | 'auto'>('static')

let tx = 0, ty = 0 // target, -1…1
let cx = 0, cy = 0 // current (eased)
let frame = 0

const clamp = (v: number) => Math.max(-1, Math.min(1, v))

const step = () => {
  cx += (tx - cx) * 0.14
  cy += (ty - cy) * 0.14
  root.value?.style.setProperty('--nx', cx.toFixed(3))
  root.value?.style.setProperty('--ny', cy.toFixed(3))
  frame = Math.abs(tx - cx) + Math.abs(ty - cy) > 0.002 ? requestAnimationFrame(step) : 0
}
const kick = () => { if (!frame) frame = requestAnimationFrame(step) }

const onMove = (e: PointerEvent) => {
  if (e.pointerType === 'touch' || !root.value) return
  const r = root.value.getBoundingClientRect()
  tx = clamp((e.clientX - (r.left + r.width / 2)) / REACH)
  ty = clamp((e.clientY - (r.top + r.height / 2)) / REACH)
  kick()
}
const onLeave = () => { tx = 0; ty = 0; kick() }

onMounted(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
  live.value = true
  if (!props.follow) return
  if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
    mode.value = 'follow'
    window.addEventListener('pointermove', onMove, { passive: true })
    document.documentElement.addEventListener('pointerleave', onLeave)
  } else {
    mode.value = 'auto'
  }
})

onBeforeUnmount(() => {
  cancelAnimationFrame(frame)
  window.removeEventListener('pointermove', onMove)
  document.documentElement.removeEventListener('pointerleave', onLeave)
})
</script>

<style scoped>
/*
 * 3D chain (each level owns one transform so animations never fight):
 *   .ai-avatar (perspective, float bob) → __enter (spin-in) → __scaler (hover pop / touch sway)
 *   → __tilt (faces the cursor) → glow · orbit · coin (periodic flip) · comet · badge
 * Elements in the chain keep transform-style: preserve-3d, so they must never get
 * overflow, opacity < 1, filter, mask or mix-blend-mode (any of these flattens the 3D).
 */
.ai-avatar {
  --nx: 0;
  --ny: 0;
  --depth: calc(var(--size) * 0.22);
  --sine: cubic-bezier(0.37, 0, 0.63, 1);
  position: relative;
  display: inline-block;
  flex-shrink: 0;
  width: var(--size);
  height: var(--size);
  perspective: calc(var(--size) * 5);
}

.ai-avatar--lite { --depth: calc(var(--size) * 0.14); }

.ai-avatar__enter,
.ai-avatar__scaler,
.ai-avatar__tilt,
.ai-avatar__coin {
  position: absolute;
  inset: 0;
  transform-style: preserve-3d;
}

.ai-avatar__scaler { transition: transform 0.4s cubic-bezier(0.22, 1, 0.36, 1); }

/* Faces the cursor and leans slightly toward it: --nx/--ny are -1…1 (set from JS). */
.ai-avatar__tilt {
  transform:
    translate3d(calc(var(--nx) * var(--size) * 0.05), calc(var(--ny) * var(--size) * 0.05), 0)
    rotateX(calc(var(--ny) * -26deg))
    rotateY(calc(var(--nx) * 26deg));
}

/* ---- Glow: soft accent haze far behind, drifting away from the cursor ---- */
.ai-avatar__glow {
  position: absolute;
  inset: -22%;
  border-radius: 50%;
  background: radial-gradient(circle, rgb(var(--accent-rgb) / 0.55), transparent 65%);
  filter: blur(calc(var(--size) * 0.1));
  opacity: 0.7;
  transform: translateZ(calc(var(--depth) * -2)) translate(calc(var(--nx) * -14%), calc(var(--ny) * -14%));
  transition: opacity 0.3s ease;
}

/* ---- Orbit ring (tilted plane; the lower arc passes in front of the coin, the upper arc behind it) ---- */
/*
 * The ring is drawn as a soft band, not a hairline border: seen this edge-on, the compositor squashes
 * its texture ~3x without mipmaps, and a 1–2px line breaks up into dots.
 */
.ai-avatar__orbit {
  --ox: 70deg;
  --oz: -18deg;
  --a0: 90deg; /* resting angle: electrons beside the coin, not over the face */
  --band: max(2.5px, calc(var(--size) * 0.045));
  --ring-alpha: 0.6;
  position: absolute;
  inset: -11%;
  transform-style: preserve-3d;
  transform: rotateZ(var(--oz)) rotateX(var(--ox));
}

.dark .ai-avatar__orbit { --ring-alpha: 0.5; }

.ai-avatar__orbit::before {
  content: '';
  position: absolute;
  inset: 0;
  border-radius: 50%;
  background: radial-gradient(
    farthest-side,
    transparent calc(100% - var(--band)),
    rgb(var(--accent-rgb) / var(--ring-alpha)) calc(100% - var(--band) / 2),
    transparent 100%
  );
}

.ai-avatar__orbit-spin {
  position: absolute;
  inset: 0;
  transform-style: preserve-3d;
  transform: rotateZ(var(--a0));
}

/* Comet tails behind both electrons (bright at the electron, fading backwards). */
.ai-avatar__orbit-trail {
  position: absolute;
  inset: 0;
  border-radius: 50%;
  background: conic-gradient(
    transparent 0deg 70deg,
    rgb(var(--accent-rgb)) 180deg,
    transparent 180deg 250deg,
    rgb(var(--accent-rgb)) 360deg
  );
  -webkit-mask: radial-gradient(farthest-side, transparent calc(100% - var(--band)), #000 calc(100% - var(--band) / 2), transparent 100%);
  mask: radial-gradient(farthest-side, transparent calc(100% - var(--band)), #000 calc(100% - var(--band) / 2), transparent 100%);
}

/* Electrons counter-rotate so they always face the viewer as round dots. */
.ai-avatar__electron {
  --e: max(4px, calc(var(--size) * 0.11));
  position: absolute;
  left: 50%;
  top: 0;
  width: var(--e);
  height: var(--e);
  margin: calc(var(--e) / -2) 0 0 calc(var(--e) / -2);
  border-radius: 50%;
  background: radial-gradient(circle at 40% 35%, #fff 0 25%, rgb(var(--accent-rgb)) 70%);
  box-shadow: 0 0 calc(var(--e) * 0.9) calc(var(--e) * 0.15) rgb(var(--accent-rgb) / 0.85);
  transform: rotateZ(calc(var(--a0) * -1)) rotateX(calc(var(--ox) * -1)) rotateZ(calc(var(--oz) * -1));
}

.ai-avatar__electron--b {
  --e: max(3px, calc(var(--size) * 0.08));
  top: 100%;
}

/* ---- Coin ---- */
/* Spinning accent rim, sitting mid-thickness so it frames both faces. */
.ai-avatar__ring {
  position: absolute;
  inset: 0;
  overflow: hidden;
  border-radius: 50%;
  box-shadow: 0 calc(var(--size) * 0.1) calc(var(--size) * 0.24) calc(var(--size) * -0.08) rgb(var(--accent-rgb) / 0.6);
}

.ai-avatar__ring::before {
  content: '';
  position: absolute;
  inset: -30%;
  background: conic-gradient(
    rgb(var(--accent-rgb)),
    rgb(var(--accent-rgb) / 0.2),
    rgb(var(--accent-strong-rgb)),
    rgb(var(--accent-rgb) / 0.2),
    rgb(var(--accent-rgb))
  );
}

/* Stacked layers form the coin's solid edge, visible when it tilts or flips. */
.ai-avatar__edge {
  position: absolute;
  inset: 7%;
  border-radius: 50%;
  background: rgb(var(--accent-rgb));
  box-shadow: inset 0 0 0 999px rgb(0 0 0 / 0.45);
}

.ai-avatar__face {
  position: absolute;
  inset: 7%;
  overflow: hidden;
  border-radius: 50%;
  -webkit-backface-visibility: hidden;
  backface-visibility: hidden;
}

.ai-avatar__face--front {
  background: rgb(var(--surface-rgb));
  box-shadow: 0 0 0 calc(var(--size) * 0.02) rgb(255 255 255 / 0.4);
  transform: translateZ(calc(var(--depth) * 0.5));
}

.ai-avatar__face--back {
  display: grid;
  place-items: center;
  color: #fff;
  background:
    radial-gradient(circle at 30% 25%, rgb(255 255 255 / 0.35), transparent 55%),
    linear-gradient(135deg, rgb(var(--accent-rgb)), rgb(var(--accent-strong-rgb)));
  transform: translateZ(calc(var(--depth) * -0.5)) rotateY(180deg);
}

.ai-avatar__face--back svg {
  width: 52%;
  height: 52%;
  fill: currentColor;
}

.dark .ai-avatar__face--back { color: rgb(9 9 11); }

/* Slight inner parallax: the photo shifts against the tilt, like looking through a lens. */
.ai-avatar__face--front img {
  position: absolute;
  inset: -8%;
  width: 116%;
  height: 116%;
  max-width: none;
  object-fit: cover;
  transform: translate(calc(var(--nx) * -4%), calc(var(--ny) * -4%));
  pointer-events: none;
  user-select: none;
}

/* Glossy dome: highlight follows the cursor like a light source, darker lower edge for roundness. */
.ai-avatar__shine {
  position: absolute;
  inset: 0;
  border-radius: 50%;
  pointer-events: none;
  background:
    radial-gradient(circle at calc(35% + var(--nx) * 25%) calc(28% + var(--ny) * 25%), rgb(255 255 255 / 0.55), rgb(255 255 255 / 0.1) 32%, transparent 58%),
    linear-gradient(to bottom, rgb(255 255 255 / 0.18), transparent 45%);
  box-shadow:
    inset 0 calc(var(--size) * -0.08) calc(var(--size) * 0.16) rgb(0 0 0 / 0.28),
    inset 0 calc(var(--size) * 0.03) calc(var(--size) * 0.06) rgb(255 255 255 / 0.25);
  mix-blend-mode: soft-light;
}

/* Holographic light band that sweeps across the photo now and then. */
.ai-avatar__sheen {
  position: absolute;
  inset: -10% -60%;
  pointer-events: none;
  background: linear-gradient(100deg, transparent 40%, rgb(255 255 255 / 0.55) 49%, rgb(var(--accent-rgb) / 0.35) 53%, transparent 62%);
  mix-blend-mode: overlay;
  transform: translateX(-70%);
}

/* ---- "8D" comet: x = cos t, y = sin 2t, z = sin t → a figure-eight that wraps around the coin ---- */
.ai-avatar__eight {
  --T: 6.4s;
  position: absolute;
  left: 50%;
  top: 50%;
  transform-style: preserve-3d;
}

.ai-avatar__eight-x,
.ai-avatar__eight-y,
.ai-avatar__eight-z {
  position: absolute;
  left: 0;
  top: 0;
  transform-style: preserve-3d;
}

/* Each spark trails the one before it by 3% of the loop. */
.ai-avatar__eight-x { --d: calc(var(--T) * (var(--lag) * 0.03 - 1)); }

.ai-avatar__spark {
  --s: calc(var(--size) * (0.11 - var(--lag) * 0.025));
  position: absolute;
  width: var(--s);
  height: var(--s);
  margin: calc(var(--s) / -2) 0 0 calc(var(--s) / -2);
  border-radius: 50%;
  background: radial-gradient(circle, #fff 0 28%, rgb(var(--accent-rgb)) 72%);
  box-shadow: 0 0 calc(var(--s) * 1.1) calc(var(--s) * 0.15) rgb(var(--accent-rgb) / 0.9);
  opacity: calc(1 - var(--lag) * 0.32);
}

/* Without motion the comet would sit inside the coin; hide it. */
.ai-avatar:not(.ai-avatar--live) .ai-avatar__eight { display: none; }

/* ---- Sparkle "AI" badge floating in front of everything ---- */
.ai-avatar__badge {
  position: absolute;
  right: -6%;
  bottom: -6%;
  display: grid;
  place-items: center;
  width: 38%;
  height: 38%;
  border-radius: 50%;
  background: rgb(var(--accent-rgb));
  color: #fff;
  box-shadow:
    0 0 0 calc(var(--size) * 0.035) rgb(var(--bg-rgb)),
    0 calc(var(--size) * 0.06) calc(var(--size) * 0.14) calc(var(--size) * -0.02) rgb(var(--accent-rgb) / 0.6);
  transform: translateZ(calc(var(--depth) * 1.1));
}

.dark .ai-avatar__badge { color: rgb(9 9 11); }

.ai-avatar__badge svg {
  width: 64%;
  height: 64%;
  fill: currentColor;
}

/* ---- Motion (only once mounted, and never with reduced motion) ---- */
.ai-avatar--live .ai-avatar__enter { animation: ai-enter 0.9s cubic-bezier(0.22, 1, 0.36, 1) both; }
.ai-avatar--live.ai-avatar--float { animation: ai-float 4.5s ease-in-out infinite; }
.ai-avatar--auto .ai-avatar__scaler { animation: ai-sway 7s ease-in-out infinite; }
.ai-avatar--live .ai-avatar__ring::before { animation: ai-spin 6s linear infinite; }
.ai-avatar--live .ai-avatar__badge svg { animation: ai-twinkle 3.2s ease-in-out infinite; }

/* Rich only: periodic flip (first one ~2.7s after mount), orbit, sheen, comet. */
.ai-avatar--live.ai-avatar--rich .ai-avatar__coin { animation: ai-flip 8s linear -4s infinite; }
/* The -1.75s delay (a quarter turn) starts the orbit from the same resting angle as the still pose. */
.ai-avatar--live .ai-avatar__orbit-spin { animation: ai-orbit 7s linear -1.75s infinite; }
.ai-avatar--live .ai-avatar__electron { animation: ai-orbit-counter 7s linear -1.75s infinite; }
.ai-avatar--live .ai-avatar__sheen { animation: ai-sheen 5.2s ease-in-out 1.4s infinite; }
.ai-avatar--live .ai-avatar__eight-x { animation: ai-8x calc(var(--T) / 2) var(--sine) var(--d) infinite alternate; }
.ai-avatar--live .ai-avatar__eight-y { animation: ai-8y calc(var(--T) / 4) var(--sine) calc(var(--d) - var(--T) * 0.375) infinite alternate; }
.ai-avatar--live .ai-avatar__eight-z { animation: ai-8z calc(var(--T) / 2) var(--sine) calc(var(--d) - var(--T) * 0.75) infinite alternate; }

/* Lite avatars (chat messages) stay calm unless the assistant is thinking. */
.ai-avatar--live.ai-avatar--lite:not(.ai-avatar--thinking) .ai-avatar__ring::before { animation: none; }

/* Thinking: everything speeds up and the glow pulses. */
.ai-avatar--live.ai-avatar--thinking .ai-avatar__ring::before { animation-duration: 1.1s; }
.ai-avatar--live.ai-avatar--thinking .ai-avatar__glow { animation: ai-pulse 1.2s ease-in-out infinite; }
.ai-avatar--live.ai-avatar--thinking .ai-avatar__orbit-spin,
.ai-avatar--live.ai-avatar--thinking .ai-avatar__electron { animation-duration: 2.2s; }
.ai-avatar--live.ai-avatar--thinking .ai-avatar__sheen { animation-duration: 1.6s; animation-delay: 0s; }
.ai-avatar--thinking .ai-avatar__eight { --T: 3.6s; }

/* Hover (the avatar itself, or the button around it): pop forward, glow brighter, flip once. */
.group:hover .ai-avatar__scaler,
.group:focus-visible .ai-avatar__scaler,
.ai-avatar--rich:hover .ai-avatar__scaler { transform: scale(1.08) translateZ(calc(var(--depth) * 0.5)); }
.group:hover .ai-avatar__glow,
.group:focus-visible .ai-avatar__glow,
.ai-avatar--rich:hover .ai-avatar__glow { opacity: 1; }
.group:hover .ai-avatar--live.ai-avatar--rich .ai-avatar__coin,
.ai-avatar--live.ai-avatar--rich:hover .ai-avatar__coin { animation: ai-flip-once 1.1s cubic-bezier(0.65, 0, 0.35, 1) both; }

@keyframes ai-enter {
  from { transform: scale(0.35) rotateY(-200deg); }
  to { transform: none; }
}
@keyframes ai-float { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(calc(var(--size) * -0.06)); } }
@keyframes ai-sway {
  0%, 100% { transform: rotateX(8deg) rotateY(-14deg); }
  50% { transform: rotateX(-6deg) rotateY(14deg); }
}
@keyframes ai-spin { to { transform: rotate(360deg); } }
@keyframes ai-flip {
  0%, 84% { transform: rotateY(0deg); animation-timing-function: cubic-bezier(0.65, 0, 0.35, 1); }
  100% { transform: rotateY(360deg); }
}
@keyframes ai-flip-once {
  from { transform: rotateY(0deg); }
  to { transform: rotateY(360deg); }
}
@keyframes ai-orbit {
  from { transform: rotateZ(0deg); }
  to { transform: rotateZ(360deg); }
}
@keyframes ai-orbit-counter {
  from { transform: rotateZ(0deg) rotateX(calc(var(--ox) * -1)) rotateZ(calc(var(--oz) * -1)); }
  to { transform: rotateZ(-360deg) rotateX(calc(var(--ox) * -1)) rotateZ(calc(var(--oz) * -1)); }
}
@keyframes ai-sheen {
  0% { transform: translateX(-70%); }
  35%, 100% { transform: translateX(70%); }
}
@keyframes ai-8x { from { transform: translateX(calc(var(--size) * 0.58)); } to { transform: translateX(calc(var(--size) * -0.58)); } }
@keyframes ai-8y { from { transform: translateY(calc(var(--size) * 0.2)); } to { transform: translateY(calc(var(--size) * -0.2)); } }
@keyframes ai-8z { from { transform: translateZ(calc(var(--size) * 0.55)); } to { transform: translateZ(calc(var(--size) * -0.55)); } }
@keyframes ai-pulse { 0%, 100% { opacity: 0.45; } 50% { opacity: 1; } }
@keyframes ai-twinkle {
  0%, 70%, 100% { transform: scale(1) rotate(0deg); }
  80% { transform: scale(1.25) rotate(20deg); }
  90% { transform: scale(0.9) rotate(-10deg); }
}
</style>
