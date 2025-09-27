<script setup lang="ts">
import { Plus, X } from 'lucide-vue-next'
import { computed, nextTick, ref } from 'vue'

interface Props {
  modelValue: string[]
  placeholder?: string
  maxTags?: number
}

interface Emits {
  (e: 'update:modelValue', value: string[]): void
}

const props = withDefaults(defineProps<Props>(), {
  placeholder: 'Введите теги...',
  maxTags: 10,
})

const emit = defineEmits<Emits>()

const inputRef = ref<HTMLInputElement | null>(null)
const inputValue = ref('')

const canAddTag = computed(() => {
  const trimmedValue = inputValue.value.trim()
  return trimmedValue
    && !props.modelValue.includes(trimmedValue)
    && props.modelValue.length < props.maxTags
})

function handleKeydown(event: KeyboardEvent) {
  switch (event.key) {
    case 'Enter':
      event.preventDefault()
      if (canAddTag.value) {
        addTag(inputValue.value.trim())
      }
      break

    case 'Backspace':
      if (!inputValue.value && props.modelValue.length > 0) {
        event.preventDefault()
        const lastTag = props.modelValue[props.modelValue.length - 1]
        if (lastTag) {
          removeTag(lastTag)
        }
      }
      break
  }
}

function addTag(tag: string) {
  const trimmedTag = tag.trim()
  if (trimmedTag && !props.modelValue.includes(trimmedTag) && props.modelValue.length < props.maxTags) {
    const newTags = [...props.modelValue, trimmedTag]
    emit('update:modelValue', newTags)
    inputValue.value = ''
  }
}

function removeTag(tagToRemove: string) {
  const newTags = props.modelValue.filter(tag => tag !== tagToRemove)
  emit('update:modelValue', newTags)
}

async function focusInput() {
  await nextTick()
  inputRef.value?.focus()
}
</script>

<template>
  <div class="relative" @click="focusInput">
    <div class="min-h-[40px] sm:min-h-[44px] px-2 sm:px-3 py-1.5 sm:py-2 border border-gray-200 rounded-lg bg-white flex flex-wrap items-center gap-0.5 sm:gap-1 cursor-text">
      <span
        v-for="tag in modelValue"
        :key="tag"
        class="inline-flex items-center gap-0.5 sm:gap-1 px-1.5 sm:px-2 py-0.5 sm:py-1 text-xs rounded-full bg-indigo-100 text-indigo-800"
      >
        {{ tag }}
        <button
          class="inline-flex items-center justify-center size-2.5 sm:size-3 rounded-full hover:bg-indigo-200 transition-colors duration-150"
          :aria-label="`Удалить тег ${tag}`"
          @click.stop="removeTag(tag)"
        >
          <X class="size-1.5 sm:size-2" />
        </button>
      </span>

      <input
        ref="inputRef"
        v-model="inputValue"
        :placeholder="modelValue.length === 0 ? placeholder : ''"
        class="flex-1 min-w-[100px] sm:min-w-[120px] border-none outline-none text-xs sm:text-sm bg-transparent"
        :disabled="modelValue.length >= maxTags"
        @keydown="handleKeydown"
      >

      <span v-if="modelValue.length >= maxTags" class="text-xs text-gray-500">
        Макс. {{ maxTags }}
      </span>
    </div>

    <div
      v-if="canAddTag && inputValue.trim()"
      class="absolute top-full left-0 right-0 z-10 mt-1 bg-white border border-gray-200 rounded-lg shadow-lg"
    >
      <button
        class="w-full text-left px-2 py-1 text-sm text-indigo-600 hover:bg-indigo-50 transition-colors duration-150 flex items-center gap-2"
        @click="addTag(inputValue.trim())"
      >
        <Plus class="size-3" />
        Добавить тег "{{ inputValue.trim() }}"
      </button>
    </div>
  </div>
</template>
