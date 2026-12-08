<template>
  <section id="skills" class="section border-t border-line">
    <div class="container-page">
      <SectionHeading
        eyebrow="Skills"
        title="Tools I use to ship."
        lead="A pragmatic toolkit chosen for maintainability and speed — with depth in the Vue ecosystem."
      />

      <div class="mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        <article v-for="(group, i) in skillGroups" :key="group.name" v-reveal="i * 70" v-tilt class="card card-hover flex flex-col p-6">
          <span class="material-symbols-outlined text-[24px] text-primary" aria-hidden="true">{{ icons[i % icons.length] }}</span>
          <h3 class="mt-4 text-lg font-semibold text-on-surface">{{ group.name }}</h3>
          <p class="mt-2 text-sm leading-relaxed text-on-surface-variant">{{ group.description }}</p>
          <ul class="mt-6 flex flex-wrap gap-2 border-t border-line pt-5" :aria-label="`${group.name} skills`">
            <li v-for="item in group.items" :key="item" class="chip">{{ item }}</li>
          </ul>
        </article>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { skillGroups } from '#shared/portfolio'

const icons = ['web', 'dns', 'design_services']
</script>
