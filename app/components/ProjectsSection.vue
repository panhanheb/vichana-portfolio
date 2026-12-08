<template>
  <section id="projects" class="section section-alt">
    <div class="container-page">
      <SectionHeading
        eyebrow="Selected work"
        title="Projects I've designed and built."
        lead="A selection of client and personal work across frontend, full-stack and design systems."
      />

      <div v-reveal class="mt-10 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div class="flex flex-wrap gap-2" role="group" aria-label="Filter projects by category">
          <button
            v-for="f in filters"
            :key="f.value"
            type="button"
            :class="['filter-btn', active === f.value ? 'filter-btn-active' : 'filter-btn-idle']"
            :aria-pressed="active === f.value"
            @click="active = f.value"
          >
            {{ f.label }}
            <span class="ml-1 font-mono text-[11px] opacity-60">{{ f.count }}</span>
          </button>
        </div>

        <label class="relative block w-full md:w-72">
          <span class="sr-only">Search projects</span>
          <span class="material-symbols-outlined pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[20px] text-on-surface-variant" aria-hidden="true">search</span>
          <input v-model="query" type="search" class="input !pl-10" placeholder="Search projects or tech…" />
        </label>
      </div>

      <TransitionGroup
        tag="ul"
        class="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3"
        move-class="transition-transform duration-300"
        enter-active-class="transition duration-300"
        enter-from-class="opacity-0 scale-[0.98]"
        leave-active-class="hidden"
        aria-live="polite"
      >
        <li
          v-for="(project, i) in filtered"
          :key="project.id"
          v-reveal="Math.min(i, 4) * 70"
          v-tilt
          class="card-hover group relative flex flex-col overflow-hidden rounded-3xl border border-line bg-background p-6 transition-colors sm:p-7"
        >
          <div class="pointer-events-none absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-primary/[0.06] to-transparent" aria-hidden="true"></div>

          <div class="relative flex items-start justify-between gap-4">
            <span class="grid h-16 w-16 place-items-center rounded-2xl bg-white text-lg font-bold tracking-tight text-zinc-900 shadow-md ring-1 ring-black/5 dark:ring-white/10" aria-hidden="true">
              {{ monogram(project.title) }}
            </span>
            <span class="rounded-full border border-line bg-surface px-2.5 py-0.5 text-[11px] font-medium text-on-surface-variant">{{ project.year }}</span>
          </div>

          <p class="relative mt-6 text-xs font-semibold uppercase tracking-wider text-primary">{{ project.category }}</p>
          <h3 class="relative mt-2 text-lg font-semibold text-on-surface">{{ project.title }}</h3>
          <p class="relative mt-2 text-sm leading-relaxed text-on-surface-variant">{{ project.summary }}</p>
          <p class="relative mt-3 text-sm text-on-surface-variant">
            <span class="font-medium text-on-surface">Role:</span> {{ project.role }}
          </p>

          <ul class="relative mb-6 mt-5 flex flex-wrap gap-2" aria-label="Technologies">
            <li v-for="tech in project.stack" :key="tech" class="chip">{{ tech }}</li>
          </ul>

          <div class="relative mt-auto flex gap-5 border-t border-line pt-5">
            <a v-if="project.demo" :href="project.demo" target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-1 text-sm font-medium text-on-surface transition-colors hover:text-primary">
              Live demo
              <span class="material-symbols-outlined text-[16px]" aria-hidden="true">north_east</span>
            </a>
            <a v-if="project.repo" :href="project.repo" target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-1.5 text-sm font-medium text-on-surface-variant transition-colors hover:text-on-surface">
              <Icon name="mdi:github" class="h-4 w-4" /> Source
            </a>
          </div>
        </li>
      </TransitionGroup>

      <p v-if="!filtered.length" class="mt-8 rounded-2xl border border-dashed border-line p-10 text-center text-sm text-on-surface-variant">
        No projects match “{{ query }}”.
        <button type="button" class="ml-1 font-medium text-primary" @click="query = ''; active = 'All'">Clear filters</button>
      </p>
    </div>
  </section>
</template>

<script setup lang="ts">
import { projects } from '#shared/portfolio'

type Filter = 'All' | (typeof projects)[number]['category']

const categories = [...new Set(projects.map(p => p.category))]
const filters = [
  { value: 'All' as Filter, label: 'All', count: projects.length },
  ...categories.map(c => ({ value: c as Filter, label: c, count: projects.filter(p => p.category === c).length })),
]

const active = ref<Filter>('All')
const query = ref('')

const filtered = computed(() => {
  const q = query.value.trim().toLowerCase()
  return projects.filter(p =>
    (active.value === 'All' || p.category === active.value)
    && (!q || [p.title, p.summary, p.role, ...p.stack].some(t => t.toLowerCase().includes(q))),
  )
})

const monogram = (title: string) =>
  title.split(/\s+/).slice(0, 2).map(w => w[0]).join('').toUpperCase()
</script>
