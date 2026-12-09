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

    <ClientOnly>
      <ScrollToTop />
    </ClientOnly>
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
</script>
