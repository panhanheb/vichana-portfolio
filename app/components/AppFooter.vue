<template>
  <footer class="border-t border-line bg-surface">
    <div class="container-page grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-[1.6fr_1fr_1fr_1.3fr]">
      <div class="sm:col-span-2 lg:col-span-1">
        <a href="#home" class="inline-flex items-center gap-2.5">
          <span class="grid h-8 w-8 place-items-center rounded-lg bg-primary text-xs font-bold text-white dark:text-zinc-950" aria-hidden="true">{{ profile.initials }}</span>
          <span class="font-semibold tracking-tight text-on-surface">{{ profile.name }}</span>
        </a>
        <p class="mt-4 max-w-xs text-sm leading-relaxed text-on-surface-variant">
          {{ profile.role }} building fast, accessible products for the web.
        </p>
        <ul class="-ml-2 mt-4 flex gap-1" aria-label="Social profiles">
          <li v-for="s in socials" :key="s.label">
            <a
              :href="s.href"
              target="_blank"
              rel="noopener noreferrer"
              class="grid h-9 w-9 place-items-center rounded-lg text-on-surface-variant transition-colors hover:bg-background hover:text-on-surface"
              :aria-label="s.label"
            >
              <Icon :name="brandIcon(s.icon)" class="h-[18px] w-[18px]" />
            </a>
          </li>
        </ul>
      </div>

      <nav aria-label="Footer">
        <h4 class="text-sm font-semibold text-on-surface">Quick links</h4>
        <ul class="mt-4 space-y-2.5">
          <li v-for="link in navLinks" :key="link.id">
            <a :href="`#${link.id}`" class="text-sm text-on-surface-variant transition-colors hover:text-primary">{{ link.label }}</a>
          </li>
        </ul>
      </nav>

      <div>
        <h4 class="text-sm font-semibold text-on-surface">Services</h4>
        <ul class="mt-4 space-y-2.5">
          <li v-for="s in services" :key="s" class="text-sm text-on-surface-variant">{{ s }}</li>
        </ul>
      </div>

      <div>
        <h4 class="text-sm font-semibold text-on-surface">Contact</h4>
        <ul class="mt-4 space-y-3 text-sm text-on-surface-variant">
          <li>
            <a :href="`mailto:${profile.email}`" class="flex items-center gap-2.5 transition-colors hover:text-on-surface">
              <Icon name="mdi:email-outline" class="h-[18px] w-[18px] shrink-0 text-primary" />
              <span class="break-all">{{ profile.email }}</span>
            </a>
          </li>
          <li class="flex items-center gap-2.5">
            <Icon name="mdi:map-marker-outline" class="h-[18px] w-[18px] shrink-0 text-primary" />
            {{ profile.location }}
          </li>
          <li class="flex items-center gap-2.5">
            <Icon name="mdi:clock-outline" class="h-[18px] w-[18px] shrink-0 text-primary" />
            {{ profile.timezone }}
          </li>
        </ul>
      </div>
    </div>

    <div class="border-t border-line">
      <div class="container-page flex flex-wrap justify-between gap-3 py-6 text-xs text-on-surface-variant">
        <p>© {{ year }} {{ profile.name }}. All rights reserved.</p>
        <p>Built with Nuxt &amp; Tailwind CSS.</p>
      </div>
    </div>
  </footer>
</template>

<script setup lang="ts">
import { navLinks, profile, services, socials } from '#shared/portfolio'

const year = new Date().getFullYear()
</script>
