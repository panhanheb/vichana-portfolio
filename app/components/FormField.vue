<template>
  <div>
    <div class="flex items-baseline justify-between">
      <label :for="id" class="label">{{ label }}</label>
      <span v-if="hint" class="font-mono text-[11px] text-on-surface-variant">{{ hint }}</span>
    </div>
    <textarea
      v-if="multiline"
      :id="id"
      v-model="model"
      :class="['input min-h-[140px] resize-y leading-relaxed', errorClass]"
      rows="5"
      :name="id"
      :placeholder="placeholder"
      :maxlength="maxlength"
      :aria-invalid="!!error"
      :aria-describedby="error ? `${id}-error` : undefined"
      @blur="$emit('blur')"
    ></textarea>
    <input
      v-else
      :id="id"
      v-model="model"
      :class="['input', errorClass]"
      :type="type"
      :name="id"
      :placeholder="placeholder"
      :autocomplete="autocomplete"
      :aria-invalid="!!error"
      :aria-describedby="error ? `${id}-error` : undefined"
      @blur="$emit('blur')"
    />
    <p v-if="error" :id="`${id}-error`" class="mt-1.5 text-xs text-red-600 dark:text-red-400">{{ error }}</p>
  </div>
</template>

<script setup lang="ts">
const props = withDefaults(defineProps<{
  id: string
  label: string
  type?: string
  placeholder?: string
  autocomplete?: string
  multiline?: boolean
  maxlength?: number
  error?: string
  hint?: string
}>(), { type: 'text' })

defineEmits<{ blur: [] }>()
const model = defineModel<string>({ required: true })

const errorClass = computed(() => props.error ? '!border-red-500 focus:!ring-red-500/20' : '')
</script>
