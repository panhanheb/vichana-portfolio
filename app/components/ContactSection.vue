<template>
  <section id="contact" class="section section-alt">
    <div class="container-page grid gap-12 lg:grid-cols-12 lg:gap-16">
      <div class="lg:col-span-5">
        <SectionHeading
          eyebrow="Contact"
          title="Let's build something together."
          lead="Have a project, role or idea in mind? Send a message and I'll get back to you within one business day."
        />

        <ul v-reveal class="mt-10 space-y-2">
          <li v-for="c in channels" :key="c.label">
            <component
              :is="c.href ? 'a' : 'div'"
              :href="c.href"
              :target="c.external ? '_blank' : undefined"
              :rel="c.external ? 'noopener noreferrer' : undefined"
              :class="['-ml-3 flex items-center gap-4 rounded-xl p-3', c.href ? 'transition-colors hover:bg-background' : '']"
            >
              <span class="grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-line bg-background text-primary">
                <Icon :name="c.icon" class="h-5 w-5" />
              </span>
              <span class="min-w-0">
                <span class="block text-xs text-on-surface-variant">{{ c.label }}</span>
                <span class="block break-words text-sm font-medium text-on-surface">{{ c.value }}</span>
              </span>
            </component>
          </li>
        </ul>
      </div>

      <div v-reveal="70" class="card p-6 shadow-sm sm:p-8 lg:col-span-7">
        <div v-if="status === 'success'" class="flex flex-col items-center gap-3 py-10 text-center" role="status">
          <span class="grid h-14 w-14 place-items-center rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
            <span class="material-symbols-outlined text-[28px]" aria-hidden="true">check_circle</span>
          </span>
          <h3 class="text-xl font-semibold text-on-surface">Message sent</h3>
          <p class="text-sm text-on-surface-variant">Thanks for reaching out, {{ sentName }}. I'll reply to your email shortly.</p>
          <button type="button" class="btn-secondary mt-3" @click="reset">Send another message</button>
        </div>

        <form v-else class="space-y-5" novalidate @submit.prevent="submit">
          <div class="grid gap-4 sm:grid-cols-2">
            <FormField id="name" v-model="form.name" label="Name" autocomplete="name" placeholder="Jane Doe" :error="errors.name" @blur="validate('name')" />
            <FormField id="email" v-model="form.email" label="Email" type="email" autocomplete="email" placeholder="jane@company.com" :error="errors.email" @blur="validate('email')" />
          </div>
          <FormField id="subject" v-model="form.subject" label="Subject" placeholder="Project inquiry" :error="errors.subject" @blur="validate('subject')" />
          <FormField
            id="message"
            v-model="form.message"
            label="Message"
            multiline
            :maxlength="LIMITS.message"
            placeholder="Tell me about your project, timeline and budget…"
            :error="errors.message"
            :hint="`${form.message.length}/${LIMITS.message}`"
            @blur="validate('message')"
          />

          <!-- Honeypot: hidden from users, catches naive bots -->
          <input v-model="form.company" type="text" name="company" class="absolute -left-[9999px] h-px w-px opacity-0" tabindex="-1" autocomplete="off" aria-hidden="true" />

          <p v-if="status === 'error'" class="flex items-start gap-2 rounded-lg border border-red-500/30 bg-red-500/10 px-3.5 py-3 text-sm text-red-700 dark:text-red-300" role="alert">
            <span class="material-symbols-outlined text-[18px]" aria-hidden="true">error</span>
            <span>{{ serverError }} You can also email <a :href="`mailto:${profile.email}`" class="underline">{{ profile.email }}</a>.</span>
          </p>

          <button type="submit" class="btn-primary group w-full" :disabled="status === 'sending'">
            <span v-if="status === 'sending'" class="h-4 w-4 animate-spin rounded-full border-2 border-current border-r-transparent" aria-hidden="true"></span>
            {{ status === 'sending' ? 'Sending…' : 'Send message' }}
            <span v-if="status !== 'sending'" class="material-symbols-outlined text-[18px] transition-transform group-hover:translate-x-0.5" aria-hidden="true">send</span>
          </button>
        </form>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { profile, socials } from '#shared/portfolio'

type Field = 'name' | 'email' | 'subject' | 'message'

const LIMITS = { name: 100, subject: 150, message: 2000 }
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

const linkedin = socials.find(s => s.icon === 'linkedin')

const channels = [
  { label: 'Email', value: profile.email, icon: 'mdi:email-outline', href: `mailto:${profile.email}`, external: false },
  { label: 'Location', value: `${profile.location} (${profile.timezone})`, icon: 'mdi:map-marker-outline', href: undefined, external: false },
  ...(linkedin
    ? [{ label: 'LinkedIn', value: linkedin.href.replace(/^https?:\/\//, ''), icon: 'mdi:linkedin', href: linkedin.href, external: true }]
    : []),
]

const form = reactive({ name: '', email: '', subject: '', message: '', company: '' })
const errors = reactive<Partial<Record<Field, string>>>({})
const status = ref<'idle' | 'sending' | 'success' | 'error'>('idle')
const serverError = ref('')
const sentName = ref('')

const rules: Record<Field, (v: string) => string | undefined> = {
  name: v => !v ? 'Please enter your name.' : v.length > LIMITS.name ? 'Name is too long.' : undefined,
  email: v => !v ? 'Please enter your email.' : !EMAIL_RE.test(v) ? 'Please enter a valid email address.' : undefined,
  subject: v => !v ? 'Please add a subject.' : v.length > LIMITS.subject ? 'Subject is too long.' : undefined,
  message: v => v.length < 10 ? 'Message should be at least 10 characters.' : v.length > LIMITS.message ? 'Message is too long.' : undefined,
}

const validate = (field: Field) => {
  const msg = rules[field](form[field].trim())
  if (msg) errors[field] = msg
  else delete errors[field]
  return !msg
}

const submit = async () => {
  const fields = Object.keys(rules) as Field[]
  const valid = fields.map(validate).every(Boolean)
  if (!valid) {
    const first = fields.find(f => errors[f])
    if (first) document.getElementById(first)?.focus()
    return
  }

  status.value = 'sending'
  try {
    await $fetch('/api/contact', { method: 'POST', body: { ...form } })
    sentName.value = form.name.trim().split(' ')[0] ?? ''
    status.value = 'success'
    Object.assign(form, { name: '', email: '', subject: '', message: '', company: '' })
  } catch (err: any) {
    serverError.value = err?.data?.message || 'Something went wrong while sending your message.'
    status.value = 'error'
  }
}

const reset = () => { status.value = 'idle' }
</script>
