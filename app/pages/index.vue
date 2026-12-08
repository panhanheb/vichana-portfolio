<template>
  <div>
    <HeroSection />
    <AboutSection />
    <SkillsSection />
    <ProjectsSection />
    <CredentialsSection />
    <ContactSection />

    <ClientOnly>
      <AiChat />
    </ClientOnly>

    <Transition
      enter-active-class="transition duration-200"
      leave-active-class="transition duration-200"
      enter-from-class="opacity-0 translate-y-2"
      leave-to-class="opacity-0 translate-y-2"
    >
      <button
        v-if="showBackToTop"
        class="btn-secondary fixed bottom-[88px] right-4 z-40 !px-3 shadow-md sm:bottom-[100px] sm:right-6"
        aria-label="Back to top"
        @click="scrollToTop"
      >
        <span class="material-symbols-outlined text-[20px]" aria-hidden="true">arrow_upward</span>
      </button>
    </Transition>
  </div>
</template>

<script setup lang="ts">
import { profile } from '#shared/portfolio'

const title = `${profile.name} — ${profile.role}`
const description = profile.summary

useSeoMeta({
  title,
  description,
  ogTitle: title,
  ogDescription: description,
  ogType: 'website',
  ogUrl: profile.siteUrl,
  twitterCard: 'summary_large_image',
  twitterTitle: title,
  twitterDescription: description,
})

useHead({
  link: [{ rel: 'canonical', href: profile.siteUrl }],
  script: [
    {
      type: 'application/ld+json',
      innerHTML: JSON.stringify({
        '@context': 'https://schema.org',
        '@type': 'Person',
        name: profile.name,
        jobTitle: profile.role,
        email: `mailto:${profile.email}`,
        address: { '@type': 'PostalAddress', addressLocality: profile.location },
        url: profile.siteUrl,
      }),
    },
  ],
})

const showBackToTop = ref(false)
const onScroll = () => { showBackToTop.value = window.scrollY > 800 }
const scrollToTop = () => window.scrollTo({ top: 0, behavior: 'smooth' })

onMounted(() => window.addEventListener('scroll', onScroll, { passive: true }))
onBeforeUnmount(() => window.removeEventListener('scroll', onScroll))
</script>
