<template>
  <span
    :class="['ai-avatar', { 'ai-avatar--thinking': state === 'thinking', 'ai-avatar--float': float }]"
    :style="{ '--size': `${size}px` }"
    aria-hidden="true"
  >
    <span class="ai-avatar__body">
      <span class="ai-avatar__glow"></span>
      <span class="ai-avatar__ring"></span>
      <span class="ai-avatar__photo">
        <img
          src="/assistant-320.webp"
          srcset="/assistant-128.webp 128w, /assistant-320.webp 320w, /assistant-480.webp 480w"
          :sizes="`${size}px`"
          alt=""
          width="320"
          height="320"
          decoding="async"
          draggable="false"
        />
      </span>
    </span>
    <span v-if="badge" class="ai-avatar__badge">
      <svg viewBox="0 0 24 24"><path :d="SPARKLE" /></svg>
    </span>
  </span>
</template>

<script setup lang="ts">
/**
 * The AI assistant's avatar: the owner's photo in an accent ring, with a small sparkle "AI" badge.
 * Flat (2D) and calm: it fades in, lifts a little on hover, and its ring spins while the assistant
 * is thinking. Every animation is off with prefers-reduced-motion.
 * Decorative (aria-hidden); the surrounding button or heading carries the accessible name.
 */
withDefaults(defineProps<{
  size?: number
  state?: 'idle' | 'thinking'
  /** Show the sparkle "AI" badge. */
  badge?: boolean
  /** Gentle up-and-down bob. */
  float?: boolean
}>(), { size: 44, state: 'idle', badge: true, float: false })

const SPARKLE = 'M12 2c.6 5.4 4.6 9.4 10 10-5.4.6-9.4 4.6-10 10-.6-5.4-4.6-9.4-10-10 5.4-.6 9.4-4.6 10-10Z'
</script>

<style scoped>
.ai-avatar {
  --ring: max(1.5px, calc(var(--size) * 0.05));
  position: relative;
  display: inline-block;
  flex-shrink: 0;
  width: var(--size);
  height: var(--size);
}

.ai-avatar__body {
  position: absolute;
  inset: 0;
  transition: scale 0.3s cubic-bezier(0.22, 1, 0.36, 1);
}

/* Soft accent haze behind the avatar; brighter on hover, pulsing while thinking. */
.ai-avatar__glow {
  position: absolute;
  inset: -12%;
  border-radius: 50%;
  background: radial-gradient(circle, rgb(var(--accent-rgb) / 0.45), transparent 68%);
  opacity: 0.6;
  pointer-events: none;
  transition: opacity 0.3s ease;
}

/* Accent ring. While thinking it turns into a spinning arc (see the motion rules below). */
.ai-avatar__ring {
  position: absolute;
  inset: 0;
  border-radius: 50%;
  background: linear-gradient(135deg, rgb(var(--accent-rgb)), rgb(var(--accent-strong-rgb)));
  box-shadow: 0 calc(var(--size) * 0.06) calc(var(--size) * 0.18) calc(var(--size) * -0.06) rgb(var(--accent-rgb) / 0.55);
}

.ai-avatar--thinking .ai-avatar__ring {
  background: conic-gradient(rgb(var(--accent-rgb) / 0.15) 0 40%, rgb(var(--accent-rgb)) 85%, rgb(var(--accent-strong-rgb)));
}

.ai-avatar__photo {
  position: absolute;
  inset: var(--ring);
  overflow: hidden;
  border-radius: 50%;
  background: rgb(var(--surface-rgb));
  box-shadow: 0 0 0 calc(var(--size) * 0.02) rgb(var(--bg-rgb));
}

.ai-avatar__photo img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  pointer-events: none;
  user-select: none;
}

/* Sparkle "AI" badge in the bottom-right corner. */
.ai-avatar__badge {
  position: absolute;
  right: -6%;
  bottom: -6%;
  display: grid;
  place-items: center;
  width: 36%;
  height: 36%;
  border-radius: 50%;
  background: rgb(var(--accent-rgb));
  color: #fff;
  box-shadow: 0 0 0 calc(var(--size) * 0.035) rgb(var(--bg-rgb));
}

.dark .ai-avatar__badge { color: rgb(9 9 11); }

.ai-avatar__badge svg {
  width: 64%;
  height: 64%;
  fill: currentColor;
}

/* Hover (the avatar itself, or the button around it): lift a little and glow brighter. */
.group:hover .ai-avatar__body,
.group:focus-visible .ai-avatar__body,
.ai-avatar:hover .ai-avatar__body { scale: 1.06; }
.group:hover .ai-avatar__glow,
.group:focus-visible .ai-avatar__glow,
.ai-avatar:hover .ai-avatar__glow { opacity: 1; }

/* ---- Motion (2D only, and never with reduced motion) ---- */
@media (prefers-reduced-motion: no-preference) {
  .ai-avatar__body { animation: ai-enter 0.5s cubic-bezier(0.22, 1, 0.36, 1) backwards; }
  .ai-avatar__badge { animation: ai-badge-in 0.45s cubic-bezier(0.34, 1.56, 0.64, 1) 0.3s backwards; }
  .ai-avatar__badge svg { animation: ai-twinkle 4s ease-in-out infinite; }
  .ai-avatar--float { animation: ai-float 4.5s ease-in-out infinite; }
  .ai-avatar--thinking .ai-avatar__ring { animation: ai-spin 1s linear infinite; }
  .ai-avatar--thinking .ai-avatar__glow { animation: ai-pulse 1.2s ease-in-out infinite; }
}

@keyframes ai-enter { from { opacity: 0; transform: scale(0.85); } }
@keyframes ai-badge-in { from { scale: 0; } }
@keyframes ai-float { 50% { transform: translateY(calc(var(--size) * -0.06)); } }
@keyframes ai-spin { to { transform: rotate(360deg); } }
@keyframes ai-pulse { 50% { opacity: 1; } }
@keyframes ai-twinkle {
  0%, 75%, 100% { transform: scale(1) rotate(0deg); }
  85% { transform: scale(1.2) rotate(20deg); }
  93% { transform: scale(0.92) rotate(-8deg); }
}
</style>
