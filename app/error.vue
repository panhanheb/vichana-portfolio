<template>
  <main class="flex min-h-screen flex-col items-center justify-center gap-4 px-6 text-center">
    <span class="eyebrow">Error {{ error?.statusCode || 500 }}</span>
    <h1 class="text-4xl font-semibold tracking-tight text-on-surface sm:text-5xl">
      {{ error?.statusCode === 404 ? 'Page not found' : 'Something went wrong' }}
    </h1>
    <p class="max-w-md leading-relaxed text-on-surface-variant">
      {{ error?.statusCode === 404
        ? "The page you're looking for doesn't exist or has been moved."
        : 'An unexpected error occurred. Please try again.' }}
    </p>
    <button class="btn-primary group mt-2" @click="clearError({ redirect: '/' })">
      Back to home
      <span class="material-symbols-outlined text-[18px] transition-transform group-hover:translate-x-0.5" aria-hidden="true">arrow_forward</span>
    </button>
  </main>
</template>

<script setup lang="ts">
import type { NuxtError } from '#app'

defineProps<{ error: NuxtError }>()
</script>
