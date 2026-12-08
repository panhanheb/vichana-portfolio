<template>
  <section id="home" class="hero relative overflow-hidden pb-20 pt-32 md:pb-28 md:pt-40">
    <div class="hero-backdrop pointer-events-none absolute inset-0 -z-10" aria-hidden="true"></div>

    <div class="container-page grid items-center gap-14 lg:grid-cols-12 lg:gap-10">
      <div class="lg:col-span-7">
        <p v-if="profile.available" class="hero-in inline-flex items-center gap-2 rounded-full border border-line bg-background px-3 py-1 text-sm text-on-surface-variant" style="--d: 0ms">
          <span class="relative flex h-2 w-2">
            <span class="ping-soft absolute inline-flex h-full w-full rounded-full bg-emerald-500"></span>
            <span class="relative inline-flex h-2 w-2 rounded-full bg-emerald-500"></span>
          </span>
          {{ profile.availability }}
        </p>

        <h1 class="hero-in mt-6 text-5xl font-bold tracking-tight text-on-surface sm:text-6xl" style="--d: 60ms">
          {{ profile.name }}
        </h1>
        <p class="hero-in mt-3 text-xl text-on-surface-variant sm:text-2xl" style="--d: 120ms">
          {{ profile.role }}<span class="mx-2 text-on-surface-variant/50" aria-hidden="true">·</span><span class="text-on-surface">{{ profile.roles?.[1] }}</span>
        </p>
        <p class="hero-in mt-6 max-w-xl leading-relaxed text-on-surface-variant md:text-lg" style="--d: 180ms">
          {{ profile.summary }}
        </p>

        <div class="hero-in mt-8 flex flex-wrap items-center gap-3" style="--d: 240ms">
          <a href="#projects" class="btn-primary group">
            View my work
            <span class="material-symbols-outlined text-[18px] transition-transform group-hover:translate-x-0.5" aria-hidden="true">arrow_forward</span>
          </a>
          <a href="#contact" class="btn-secondary">Contact me</a>
          <div class="flex gap-3">
            <a
              v-for="s in socials.slice(0, 2)"
              :key="s.label"
              :href="s.href"
              target="_blank"
              rel="noopener noreferrer"
              class="btn-secondary !px-3"
              :aria-label="s.label"
            >
              <Icon :name="brandIcon(s.icon)" class="h-5 w-5" />
            </a>
          </div>
        </div>

        <dl class="hero-in mt-10 grid max-w-xl grid-cols-3 gap-4 border-t border-line pt-6" style="--d: 300ms">
          <div v-for="f in facts" :key="f.label">
            <dt class="text-xs uppercase tracking-wider text-on-surface-variant">{{ f.label }}</dt>
            <dd class="mt-1 text-sm font-semibold text-on-surface">{{ f.value }}</dd>
          </div>
        </dl>
      </div>

      <div class="hero-in relative mx-auto w-full max-w-sm lg:col-span-5 lg:max-w-none" style="--d: 180ms">
        <div class="glow-pulse absolute inset-6 -z-10 rounded-full bg-primary/20 blur-3xl" aria-hidden="true"></div>
        <div class="float-soft">
          <div class="relative aspect-square overflow-hidden rounded-3xl border border-line bg-surface shadow-2xl shadow-primary/10">
            <img
              v-if="profile.photo"
              :src="profile.photo"
              :srcset="profile.photoSrcset || undefined"
              sizes="(max-width: 1024px) 384px, 460px"
              :alt="profile.name"
              width="1254"
              height="1254"
              fetchpriority="high"
              decoding="async"
              :class="['h-full w-full object-cover transition-opacity duration-700', loaded ? 'opacity-100' : 'opacity-0']"
              @load="loaded = true"
            />
            <span v-else class="grid h-full place-items-center text-7xl font-bold tracking-tight text-on-surface-variant" aria-hidden="true">
              {{ profile.initials }}
            </span>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { profile, socials, stats } from '#shared/portfolio'

const facts = [
  { label: 'Based in', value: profile.location.split(',')[0] },
  { label: 'Experience', value: `${stats[0]?.value} years` },
  { label: 'Projects', value: `${stats[1]?.value} shipped` },
]

/* Fade the portrait in once it has loaded (it is already visible if it loaded before hydration). */
const loaded = ref(false)
onMounted(() => {
  const img = document.querySelector<HTMLImageElement>('#home img')
  if (!img || img.complete) loaded.value = true
})
</script>

<style scoped>
.hero { contain: paint; }
.hero-backdrop {
  background-image:
    radial-gradient(ellipse 60% 55% at 50% -5%, rgb(var(--accent-rgb) / 0.14), transparent 70%),
    linear-gradient(to right, rgb(var(--border-rgb) / 0.55) 1px, transparent 1px),
    linear-gradient(to bottom, rgb(var(--border-rgb) / 0.55) 1px, transparent 1px);
  background-size: 100% 100%, 56px 56px, 56px 56px;
  -webkit-mask-image: radial-gradient(ellipse 75% 65% at 50% 0%, #000 35%, transparent 80%);
  mask-image: radial-gradient(ellipse 75% 65% at 50% 0%, #000 35%, transparent 80%);
}
.hero-in { animation: heroIn 0.7s cubic-bezier(0.22, 1, 0.36, 1) both; animation-delay: var(--d, 0ms); }
@keyframes heroIn { from { opacity: 0; transform: translate3d(0, 12px, 0); } to { opacity: 1; transform: none; } }
@media (prefers-reduced-motion: reduce) { .hero-in { animation: none; } }
</style>
