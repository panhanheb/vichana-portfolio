<template>
  <section id="about" class="section section-alt">
    <div class="container-page grid gap-12 lg:grid-cols-12 lg:gap-16">
      <div class="lg:col-span-6">
        <SectionHeading eyebrow="About" title="Engineering-minded, design-literate." />
        <div v-reveal class="mt-6 space-y-4 leading-relaxed text-on-surface-variant md:text-lg">
          <p>
            I'm a frontend developer based in {{ profile.location }}. Over the past few years I've
            partnered with startups, agencies and independent clients to design and ship products
            end-to-end — from the first Figma frame to production deployment.
          </p>
          <p>
            My focus is the layer users actually touch: component architecture, state management,
            responsive layouts and the small interaction details that make software feel trustworthy.
            I write typed, tested, maintainable code and communicate clearly along the way.
          </p>
          <a href="#contact" class="group inline-flex items-center gap-1.5 pt-2 text-sm font-medium text-primary">
            Start a conversation
            <span class="material-symbols-outlined text-[18px] transition-transform group-hover:translate-x-0.5" aria-hidden="true">arrow_forward</span>
          </a>
        </div>

        <dl class="mt-10 grid grid-cols-2 gap-4">
          <div v-for="(stat, i) in allStats" :key="stat.label" v-reveal="i * 70" class="card flex flex-col-reverse justify-end gap-1 p-5">
            <dt class="text-sm text-on-surface-variant">{{ stat.label }}</dt>
            <dd class="text-3xl font-semibold tracking-tight text-on-surface"><CountUp :value="stat.value" /></dd>
          </div>
        </dl>
      </div>

      <ul class="grid content-start gap-5 lg:col-span-6 lg:pt-10">
        <li v-for="(item, i) in principleItems" :key="item.title" v-reveal="i * 70" v-tilt class="card card-hover p-6">
          <span class="material-symbols-outlined text-[24px] text-primary" aria-hidden="true">{{ item.icon }}</span>
          <h3 class="mt-4 text-lg font-semibold text-on-surface">{{ item.title }}</h3>
          <p class="mt-2 text-sm leading-relaxed text-on-surface-variant">{{ item.text }}</p>
        </li>
      </ul>
    </div>
  </section>
</template>

<script setup lang="ts">
import { principles, profile, skillGroups, stats } from '#shared/portfolio'

const icons = ['design_services', 'speed', 'accessibility_new']
const principleItems = principles.map((p, i) => ({ ...p, icon: icons[i % icons.length]! }))

const techCount = new Set(skillGroups.flatMap(g => g.items)).size
const allStats = [...stats, { value: `${techCount}+`, label: 'Technologies used' }]
</script>
