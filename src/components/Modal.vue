<script setup lang="ts">
import { onBeforeUnmount, onMounted, watch } from 'vue'

const props = defineProps<{
  modelValue: boolean
  title?: string
  closeOnBackdrop?: boolean
}>()

const emit = defineEmits<{
  (e: 'update:modelValue', value: boolean): void
}>()

const close = () => emit('update:modelValue', false)

function onKeydown(e: KeyboardEvent) {
  if (e.key === 'Escape')
    close()
}

// * Блокируем скролл body когда модалка открыта
function blockBodyScroll() {
  document.body.style.overflow = 'hidden'
}

function unblockBodyScroll() {
  document.body.style.overflow = ''
}

// * Отслеживаем изменения modelValue для блокировки скролла
watch(() => props.modelValue, (isOpen) => {
  if (isOpen) {
    blockBodyScroll()
  }
  else {
    unblockBodyScroll()
  }
})

onMounted(() => {
  window.addEventListener('keydown', onKeydown)
})

onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKeydown)
  unblockBodyScroll()
})
</script>

<template>
  <Teleport to="body">
    <div
      v-if="modelValue"
      class="fixed inset-0 bg-black/50 flex items-center justify-center z-[1000] backdrop-blur-sm animate-modal-backdrop-fade-in"
      @click="closeOnBackdrop !== false ? close() : undefined"
    >
      <div class="w-full max-w-md bg-white rounded-xl border border-gray-200 shadow-2xl animate-modal-slide-in max-h-[90vh] overflow-y-auto mx-3 sm:mx-0" @click.stop>
        <div class="p-4 sm:p-5">
          <div v-if="title || $slots.header" class="flex items-center justify-between gap-2 mb-3 sm:mb-4 pb-3 border-b border-gray-200">
            <h3 v-if="title" class="text-lg sm:text-xl font-semibold text-gray-900">
              {{ title }}
            </h3>
            <slot v-else name="header" />
            <button class="inline-flex items-center justify-center size-8 rounded-full text-gray-500 hover:text-gray-900 transition-colors duration-200" aria-label="Close" @click="close">
              <svg class="size-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
          <div class="mb-3 sm:mb-4">
            <slot />
          </div>
          <div v-if="$slots.footer" class="pt-3 border-t border-gray-200 flex flex-col sm:flex-row justify-end gap-2">
            <slot name="footer" />
          </div>
        </div>
      </div>
    </div>
  </Teleport>
</template>
