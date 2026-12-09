<template>
  <div>
    <Transition
      enter-active-class="transition duration-200"
      leave-active-class="transition duration-150"
      enter-from-class="opacity-0 scale-90"
      leave-to-class="opacity-0 scale-90"
    >
      <button
        v-if="!isOpen"
        ref="triggerEl"
        class="fixed bottom-4 right-4 z-40 h-16 w-16 rounded-full transition hover:-translate-y-0.5 active:scale-[0.97] sm:bottom-6 sm:right-6"
        :aria-label="`Ask AI about ${profile.shortName}`"
        :title="`Ask AI about ${profile.shortName}`"
        aria-haspopup="dialog"
        aria-controls="ai-chat-panel"
        :style="{ '--d': introDelay }"
        @click="open"
      >
        <!-- No background and no label: just the cut-out character, rising in on load. -->
        <span class="ask-in absolute inset-0" aria-hidden="true">
          <ChatPortraitAvatar float />
        </span>
      </button>
    </Transition>

    <Transition
      enter-active-class="transition duration-200 origin-bottom-right"
      leave-active-class="transition duration-150 origin-bottom-right"
      enter-from-class="opacity-0 translate-y-3 scale-[0.98]"
      leave-to-class="opacity-0 translate-y-3 scale-[0.98]"
    >
      <section
        v-if="isOpen"
        id="ai-chat-panel"
        class="fixed inset-x-2 bottom-2 z-[60] flex h-[calc(100dvh-16px)] flex-col overflow-hidden rounded-2xl border border-line bg-background shadow-2xl sm:inset-x-auto sm:bottom-6 sm:right-6 sm:h-[min(600px,calc(100vh-48px))] sm:w-[380px]"
        role="dialog"
        aria-modal="false"
        aria-labelledby="ai-chat-title"
        @keydown.esc="close"
      >
        <header class="flex items-center gap-3 border-b border-line px-4 py-3">
          <div class="h-10 w-10 shrink-0" aria-hidden="true"><ChatPortraitAvatar :thinking="pending" /></div>
          <div class="min-w-0 flex-1">
            <h2 id="ai-chat-title" class="text-sm font-semibold text-on-surface">Ask about {{ profile.shortName }}</h2>
            <p class="flex items-center gap-1.5 text-xs text-on-surface-variant">
              <span class="h-1.5 w-1.5 rounded-full bg-emerald-500" aria-hidden="true"></span>
              {{ pending ? 'Thinking…' : 'AI assistant · usually instant' }}
            </p>
          </div>
          <button v-if="messages.length" class="rounded-lg px-2 py-1.5 text-xs text-on-surface-variant transition-colors hover:bg-surface hover:text-on-surface" title="Clear conversation" @click="clear">
            Clear
          </button>
          <button class="grid h-8 w-8 place-items-center rounded-lg text-on-surface-variant transition-colors hover:bg-surface hover:text-on-surface" aria-label="Close assistant" @click="close">
            <span class="material-symbols-outlined text-[18px]" aria-hidden="true">close</span>
          </button>
        </header>

        <div ref="logEl" class="flex flex-1 flex-col gap-2.5 overflow-y-auto overscroll-contain p-4" role="log" aria-live="polite" aria-relevant="additions">
          <div v-if="!messages.length" class="flex flex-col gap-4">
            <div class="flex flex-col items-center gap-4 pt-3 text-center">
              <div class="h-24 w-24" aria-hidden="true"><ChatPortraitAvatar float /></div>
              <div>
                <p class="text-sm font-semibold text-on-surface">Hi! I'm {{ profile.shortName }}'s AI assistant.</p>
                <p class="mt-1 text-sm leading-relaxed text-on-surface-variant">
                  Ask me about {{ profile.shortName }}'s experience, skills and projects.
                </p>
              </div>
            </div>
            <div class="flex flex-col gap-1.5">
              <button
                v-for="q in suggestions"
                :key="q"
                class="group flex items-center justify-between gap-2 rounded-lg border border-line bg-surface px-3 py-2.5 text-left text-sm text-on-surface transition-colors hover:border-primary/40"
                @click="send(q)"
              >
                {{ q }}
                <span class="material-symbols-outlined text-[16px] text-on-surface-variant transition-transform group-hover:translate-x-0.5" aria-hidden="true">arrow_forward</span>
              </button>
            </div>
          </div>

          <div
            v-for="(msg, i) in messages"
            :key="i"
            :class="['flex items-end gap-2', msg.role === 'user' ? 'justify-end' : 'justify-start']"
          >
            <div v-if="msg.role === 'assistant'" class="mb-0.5 h-7 w-7 shrink-0" aria-hidden="true"><ChatPortraitAvatar still /></div>
            <div :class="['flex max-w-[85%] flex-col gap-1', msg.role === 'user' ? 'items-end' : 'items-start']">
              <span class="sr-only">{{ msg.role === 'user' ? 'You said:' : 'Assistant said:' }}</span>
              <div
                :class="[
                  'whitespace-pre-wrap break-words rounded-2xl px-3.5 py-2 text-sm leading-relaxed',
                  msg.role === 'user'
                    ? 'rounded-br-md bg-primary text-white dark:text-zinc-950'
                    : 'rounded-bl-md border bg-surface',
                  msg.error ? 'border-red-500/30 text-red-600 dark:text-red-400' : msg.role === 'user' ? '' : 'border-line text-on-surface',
                ]"
              >{{ msg.text }}</div>
              <button v-if="msg.error && i === messages.length - 1" class="px-1 text-xs font-medium text-primary" @click="retry">Try again</button>
            </div>
          </div>

          <div v-if="pending" class="flex items-end gap-2" aria-label="Assistant is typing">
            <div class="mb-0.5 h-7 w-7 shrink-0" aria-hidden="true"><ChatPortraitAvatar still /></div>
            <div class="flex gap-1 rounded-2xl rounded-bl-md border border-line bg-surface px-3.5 py-3">
              <span v-for="n in 3" :key="n" class="h-1.5 w-1.5 animate-pulse rounded-full bg-on-surface-variant" :style="{ animationDelay: `${(n - 1) * 150}ms` }"></span>
            </div>
          </div>
        </div>

        <form class="mx-3 flex items-end gap-2 rounded-xl border border-line bg-background py-2 pl-3 pr-2 transition focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/20" @submit.prevent="send()">
          <label for="ai-chat-input" class="sr-only">Your question</label>
          <textarea
            id="ai-chat-input"
            ref="inputEl"
            v-model="input"
            rows="1"
            :maxlength="MAX_LEN"
            placeholder="Ask a question…"
            class="max-h-[120px] min-h-[24px] flex-1 resize-none border-0 bg-transparent p-0 py-1 text-sm text-on-surface placeholder:text-on-surface-variant/60 focus:outline-none focus:ring-0"
            @keydown.enter.exact.prevent="send()"
            @input="autosize"
          ></textarea>
          <button type="submit" class="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-primary text-white transition-opacity disabled:cursor-not-allowed disabled:opacity-35 dark:text-zinc-950" :disabled="!input.trim() || pending" aria-label="Send">
            <span class="material-symbols-outlined text-[18px]" aria-hidden="true">arrow_upward</span>
          </button>
        </form>
        <p class="px-4 pb-3 pt-2 text-center text-[11px] text-on-surface-variant">
          AI answers may be inaccurate. For anything important, <a href="#contact" class="underline hover:text-on-surface" @click="close">contact {{ profile.shortName }} directly</a>.
        </p>
      </section>
    </Transition>
  </div>
</template>

<script setup lang="ts">
import { profile } from '#shared/portfolio'

interface Message { role: 'user' | 'assistant'; text: string; error?: boolean }

const MAX_LEN = 500
const MAX_HISTORY = 20
const STORAGE_KEY = 'ai-chat'

const suggestions = [
  'What is the core tech stack?',
  'Tell me about recent projects',
  'Is Vichna available for work?',
  'What certifications are there?',
]

const isOpen = ref(false)
const input = ref('')
const messages = ref<Message[]>([])
const pending = ref(false)
const logEl = ref<HTMLElement | null>(null)
const inputEl = ref<HTMLTextAreaElement | null>(null)
const triggerEl = ref<HTMLButtonElement | null>(null)
// The button's first entrance waits for the hero's own fade-up; after closing the chat it comes back at once.
const introDelay = ref('450ms')

const persist = () => {
  try { sessionStorage.setItem(STORAGE_KEY, JSON.stringify(messages.value.filter(m => !m.error))) } catch { /* ignore */ }
}

onMounted(() => {
  try {
    const saved = sessionStorage.getItem(STORAGE_KEY)
    if (saved) messages.value = JSON.parse(saved)
  } catch { /* ignore */ }
})

const scrollToEnd = () => nextTick(() => {
  if (logEl.value) logEl.value.scrollTop = logEl.value.scrollHeight
})

const autosize = () => {
  const el = inputEl.value
  if (!el) return
  el.style.height = 'auto'
  el.style.height = `${Math.min(el.scrollHeight, 120)}px`
}

const open = () => {
  introDelay.value = '0ms'
  isOpen.value = true
  nextTick(() => { inputEl.value?.focus(); scrollToEnd() })
}

const close = () => {
  isOpen.value = false
  nextTick(() => triggerEl.value?.focus())
}

const clear = () => {
  messages.value = []
  persist()
  inputEl.value?.focus()
}

const request = async (text: string) => {
  pending.value = true
  scrollToEnd()
  const history = messages.value
    .slice(0, -1)
    .filter(m => !m.error)
    .slice(-MAX_HISTORY)
    .map(m => ({ role: m.role === 'user' ? 'user' : 'model', text: m.text }))

  try {
    const data = await $fetch<{ reply: string }>('/api/chat', { method: 'POST', body: { message: text, history } })
    messages.value.push({ role: 'assistant', text: data.reply })
  } catch (err: any) {
    messages.value.push({
      role: 'assistant',
      text: err?.data?.message || 'Sorry, I couldn\'t reach the assistant right now.',
      error: true,
    })
  } finally {
    pending.value = false
    persist()
    scrollToEnd()
  }
}

const send = (preset?: string) => {
  const text = (preset ?? input.value).trim().slice(0, MAX_LEN)
  if (!text || pending.value) return
  messages.value.push({ role: 'user', text })
  input.value = ''
  nextTick(autosize)
  request(text)
}

const retry = () => {
  const last = messages.value[messages.value.length - 1]
  if (!last?.error) return
  messages.value.pop()
  const lastUser = [...messages.value].reverse().find(m => m.role === 'user')
  if (lastUser) request(lastUser.text)
}
</script>

<style scoped>
/* "Ask AI" entrance, in the hero's fade-up style (same curve and duration). */
.ask-in {
  animation: ask-rise 0.7s cubic-bezier(0.22, 1, 0.36, 1) both;
  animation-delay: var(--d, 0ms);
}
@keyframes ask-rise {
  from { opacity: 0; transform: translate3d(0, 14px, 0) scale(0.92); }
  to { opacity: 1; transform: none; }
}
@media (prefers-reduced-motion: reduce) {
  .ask-in { animation: none; }
}
</style>
