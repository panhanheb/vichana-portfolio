<template>
  <header
    :class="[
      'fixed inset-x-0 top-0 z-50 h-16 border-b transition-colors duration-200',
      scrolled || menuOpen ? 'border-line bg-background/85 backdrop-blur-md' : 'border-transparent',
    ]"
  >
    <div class="nav-enter container-page flex h-full items-center gap-8">
      <a href="#home" class="flex items-center gap-2.5" :aria-label="`${profile.name} — home`" @click="menuOpen = false">
        <!-- Logo mark: the cut-out avatar, turning to look at the cursor like the chat one. -->
        <span class="h-10 w-10 shrink-0" aria-hidden="true">
          <ChatPortraitAvatar />
        </span>
        <span class="text-[15px] font-semibold tracking-tight text-on-surface">{{ profile.name }}</span>
      </a>

      <!-- Section links show from lg (1024px): common laptop widths such as 1366px at 125% scaling (≈1093px) keep them in the bar. -->
      <nav class="ml-auto hidden items-center gap-1 lg:flex" aria-label="Primary">
        <a
          v-for="link in navLinks"
          :key="link.id"
          :href="`#${link.id}`"
          :class="[
            'group relative rounded-lg px-3 py-2 text-sm font-medium transition-colors',
            active === link.id ? 'bg-primary/10 text-primary' : 'text-on-surface-variant hover:bg-surface hover:text-on-surface',
          ]"
          :aria-current="active === link.id ? 'true' : undefined"
        >
          {{ link.label }}
          <!-- 2px indicator on the bottom edge: accent on the active link; a neutral one grows in on hover. -->
          <span
            :class="[
              'pointer-events-none absolute inset-x-3 bottom-0 h-0.5 origin-center rounded-full transition-transform duration-300 ease-out',
              active === link.id ? 'scale-x-100 bg-primary' : 'scale-x-0 bg-on-surface-variant/40 group-hover:scale-x-100',
            ]"
            aria-hidden="true"
          ></span>
        </a>
      </nav>

      <div class="ml-auto flex items-center gap-2 lg:ml-0">
        <button
          class="grid h-9 w-9 place-items-center rounded-lg border border-line text-on-surface-variant transition-colors hover:bg-surface hover:text-on-surface"
          :aria-label="theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'"
          @click="toggle"
        >
          <ClientOnly>
            <span class="material-symbols-outlined text-[20px]" aria-hidden="true">{{ theme === 'dark' ? 'light_mode' : 'dark_mode' }}</span>
            <template #fallback><span class="material-symbols-outlined text-[20px]" aria-hidden="true">dark_mode</span></template>
          </ClientOnly>
        </button>
        <a v-if="profile.cv" :href="profile.cv" download class="btn-primary group hidden !py-2 sm:inline-flex">
          Download CV
          <span class="material-symbols-outlined text-[18px] transition-transform group-hover:translate-y-0.5" aria-hidden="true">download</span>
        </a>
        <a v-else href="#contact" class="btn-primary group hidden !py-2 sm:inline-flex">
          Hire me
          <span class="material-symbols-outlined text-[18px] transition-transform group-hover:translate-x-0.5" aria-hidden="true">arrow_forward</span>
        </a>
        <button
          class="grid h-9 w-9 place-items-center rounded-lg border border-line text-on-surface-variant transition-colors hover:bg-surface hover:text-on-surface lg:hidden"
          :aria-expanded="menuOpen"
          aria-controls="mobile-menu"
          :aria-label="menuOpen ? 'Close menu' : 'Open menu'"
          @click="menuOpen = !menuOpen"
        >
          <span class="material-symbols-outlined text-[20px]" aria-hidden="true">{{ menuOpen ? 'close' : 'menu' }}</span>
        </button>
      </div>
    </div>

    <Transition
      enter-active-class="transition duration-150"
      leave-active-class="transition duration-150"
      enter-from-class="opacity-0 -translate-y-1"
      leave-to-class="opacity-0 -translate-y-1"
    >
      <nav
        v-if="menuOpen"
        id="mobile-menu"
        class="max-h-[calc(100dvh-4rem)] overflow-y-auto overscroll-contain border-b border-line bg-background shadow-lg lg:hidden"
        aria-label="Mobile"
      >
        <div class="container-page flex flex-col py-2">
          <a
            v-for="(link, i) in navLinks"
            :key="link.id"
            :href="`#${link.id}`"
            :class="[
              'flex items-center justify-between py-3.5 text-base font-medium',
              i < navLinks.length - 1 && 'border-b border-line',
              active === link.id ? 'text-primary' : 'text-on-surface-variant',
            ]"
            :aria-current="active === link.id ? 'true' : undefined"
            @click="menuOpen = false"
          >
            {{ link.label }}
            <span class="material-symbols-outlined text-[18px]" aria-hidden="true">arrow_forward</span>
          </a>
          <a v-if="profile.cv" :href="profile.cv" download class="btn-primary my-3 w-full sm:hidden" @click="menuOpen = false">Download CV</a>
          <a v-else href="#contact" class="btn-primary my-3 w-full sm:hidden" @click="menuOpen = false">Hire me</a>
        </div>
      </nav>
    </Transition>
  </header>
</template>

<script setup lang="ts">
import { navLinks, profile } from '#shared/portfolio'

const { theme, init, toggle } = useTheme()
const active = useActiveSection(navLinks.map(l => l.id))
const scrolled = ref(false)
const menuOpen = ref(false)

const onScroll = () => { scrolled.value = window.scrollY > 8 }
const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') menuOpen.value = false }
// Keep in sync with the `lg` classes above (Tailwind lg = 1024px).
const onResize = () => { if (window.innerWidth >= 1024) menuOpen.value = false }

onMounted(() => {
  init()
  onScroll()
  window.addEventListener('scroll', onScroll, { passive: true })
  window.addEventListener('keydown', onKey)
  window.addEventListener('resize', onResize)
})

onBeforeUnmount(() => {
  window.removeEventListener('scroll', onScroll)
  window.removeEventListener('keydown', onKey)
  window.removeEventListener('resize', onResize)
})
</script>

<style scoped>
/* First load: the bar slides in 160px from the left and fades in (0.8s, 0.15s delay). */
.nav-enter { animation: nav-enter 0.8s cubic-bezier(0.22, 1, 0.36, 1) 0.15s both; }
@keyframes nav-enter {
  from { opacity: 0; transform: translate3d(-160px, 0, 0); }
  to { opacity: 1; transform: none; }
}
@media (prefers-reduced-motion: reduce) { .nav-enter { animation: none; } }
</style>
