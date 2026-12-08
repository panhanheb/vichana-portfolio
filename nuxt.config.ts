// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },

  modules: ['@nuxtjs/tailwindcss', '@nuxt/icon'],

  // main.css holds the @tailwind directives, tokens and component classes.
  tailwindcss: { cssPath: '~/assets/css/main.css' },

  // Serve icons from the locally installed collections (no runtime calls to the Iconify API).
  icon: {
    serverBundle: { collections: ['mdi', 'ic'] },
  },

  runtimeConfig: {
    // Server-only. Set via NUXT_GEMINI_API_KEY (legacy GEMINI_API_KEY is also read in server/api/chat.post.ts).
    geminiApiKey: '',
    geminiModel: 'gemini-flash-latest',
    // Optional: POST contact submissions to a webhook (Slack, Discord, Make, Zapier…).
    contactWebhookUrl: '',
  },

  app: {
    head: {
      htmlAttrs: { lang: 'en' },
      charset: 'utf-8',
      viewport: 'width=device-width, initial-scale=1',
      meta: [
        { name: 'theme-color', content: '#ffffff', media: '(prefers-color-scheme: light)' },
        { name: 'theme-color', content: '#09090b', media: '(prefers-color-scheme: dark)' },
      ],
      link: [
        { rel: 'icon', type: 'image/x-icon', href: '/favicon.ico' },
        { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
        { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: '' },
        {
          // Battambang is split by unicode-range, so the Khmer files only download when Khmer text is on the page.
          rel: 'stylesheet',
          href: 'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Battambang:wght@400;700&family=JetBrains+Mono:wght@400;500&display=swap',
        },
        {
          rel: 'stylesheet',
          href: 'https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@20..48,400,0..1,0&display=block',
        },
      ],
      script: [
        {
          // Apply the saved/system theme before first paint (no light-mode flash).
          innerHTML:
            "try{var t=localStorage.getItem('theme');if(t==='dark'||(!t&&matchMedia('(prefers-color-scheme: dark)').matches))document.documentElement.classList.add('dark')}catch(e){}",
          tagPosition: 'head',
        },
      ],
    },
  },
})
