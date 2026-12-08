<template>
  <section id="education" class="section border-t border-line">
    <div class="container-page">
      <SectionHeading
        eyebrow="Education"
        title="Education & certifications."
        lead="Formal training paired with continuous, hands-on learning."
      />

      <div class="mt-12 grid gap-12 lg:grid-cols-12">
        <div v-reveal class="lg:col-span-5">
          <h3 class="flex items-center gap-2 text-sm font-semibold text-on-surface">
            <span class="material-symbols-outlined text-[20px] text-primary" aria-hidden="true">school</span>
            Education
          </h3>
          <ol class="relative mt-6 space-y-8 border-l border-line pl-6">
            <li v-for="(item, i) in education" :key="item.degree" class="relative">
              <span
                :class="[
                  'absolute -left-[31px] top-1 h-3 w-3 rounded-full border-2',
                  i === 0 ? 'border-primary bg-primary ring-4 ring-primary/15' : 'border-line bg-background',
                ]"
                aria-hidden="true"
              ></span>
              <p class="font-mono text-xs text-on-surface-variant">{{ item.period }}</p>
              <h4 class="mt-1 font-semibold text-on-surface">{{ item.degree }}</h4>
              <p class="mt-0.5 text-sm text-on-surface-variant">
                {{ item.school }}<template v-if="item.note"> · {{ item.note }}</template>
              </p>
            </li>
          </ol>
        </div>

        <div v-reveal="70" class="lg:col-span-7">
          <h3 class="flex items-center gap-2 text-sm font-semibold text-on-surface">
            <span class="material-symbols-outlined text-[20px] text-primary" aria-hidden="true">workspace_premium</span>
            Certifications
          </h3>
          <ul class="mt-6 grid gap-3 sm:grid-cols-2">
            <li v-for="cert in certificates" :key="cert.title" class="card card-hover flex items-start gap-3 p-4">
              <span class="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-line bg-surface text-sm font-semibold text-on-surface-variant" aria-hidden="true">
                {{ cert.issuer.slice(0, 1) }}
              </span>
              <div class="min-w-0 flex-1">
                <h4 class="text-sm font-semibold text-on-surface">{{ cert.title }}</h4>
                <p class="text-xs text-on-surface-variant">{{ cert.issuer }} · {{ cert.year }}</p>
                <p class="mt-1 truncate text-xs text-on-surface-variant/80">{{ cert.skills.join(' · ') }}</p>
              </div>
              <a
                v-if="cert.url"
                :href="cert.url"
                target="_blank"
                rel="noopener noreferrer"
                class="grid h-8 w-8 shrink-0 place-items-center rounded-lg text-on-surface-variant transition-colors hover:bg-surface hover:text-primary"
                :aria-label="`View ${cert.title} certificate`"
              >
                <span class="material-symbols-outlined text-[18px]" aria-hidden="true">open_in_new</span>
              </a>
            </li>
          </ul>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { certificates, education } from '#shared/portfolio'
</script>
