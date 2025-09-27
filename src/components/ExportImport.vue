<!-- eslint-disable no-alert -->
<script setup lang="ts">
import { Download, Loader2, Upload } from 'lucide-vue-next'
import { ref } from 'vue'
import Modal from './Modal.vue'

const emit = defineEmits<{
  (e: 'exportData', password: string): void
  (e: 'importData', data: { token: string, password: string }): void
}>()

type ModalAction = 'export' | 'import'

interface ModalState {
  show: boolean
  password: string
  action: ModalAction
  isLoading: boolean
}

const modal = ref<ModalState>({
  show: false,
  password: '',
  action: 'export',
  isLoading: false,
})

const fileInput = ref<HTMLInputElement | null>(null)
const pendingPassword = ref('')

function openModal(type: ModalAction) {
  modal.value.action = type
  modal.value.show = true
}

async function handleAction(): Promise<void> {
  if (!modal.value.password.trim()) {
    alert('Пожалуйста, введите пароль.')
    return
  }

  modal.value.isLoading = true

  try {
    if (modal.value.action === 'export') {
      emit('exportData', modal.value.password)
      closeModal()
    }
    else {
      pendingPassword.value = modal.value.password
      modal.value.isLoading = false
      fileInput.value?.click()
    }
  }
  catch (error) {
    console.error('Error during operation:', error)
    alert('Произошла ошибка при выполнении операции.')
  }
  finally {
    modal.value.isLoading = false
  }
}

async function handleFileImport(event: Event): Promise<void> {
  const file = (event.target as HTMLInputElement).files?.[0]
  if (!file)
    return

  const reader = new FileReader()

  reader.onload = async (e) => {
    try {
      const token = e.target?.result as string
      if (!token || token.trim() === '') {
        throw new Error('Не удалось прочитать файл или файл пуст')
      }

      modal.value.isLoading = true
      emit('importData', { token, password: pendingPassword.value })
      closeModal()
    }
    catch (error) {
      console.error('Error during import:', error)
      const errorMessage = error instanceof Error ? error.message : 'Неизвестная ошибка'
      alert(`Ошибка при импорте данных. Проверьте правильность пароля и целостность файла. ${errorMessage}`)
    }
    finally {
      modal.value.isLoading = false
      pendingPassword.value = ''
    }
  }

  reader.onerror = () => {
    alert('Ошибка при чтении файла')
    modal.value.isLoading = false
  }

  reader.readAsText(file)
}

function closeModal() {
  modal.value = {
    show: false,
    password: '',
    action: 'export',
    isLoading: false,
  }
}
</script>

<template>
  <div class="flex items-center">
    <div class="flex flex-row gap-1 sm:gap-3 items-center">
      <button class="inline-flex items-center justify-center gap-1 sm:gap-2 px-2 sm:px-4 py-2 bg-indigo-600 text-white rounded-lg font-medium transition-all duration-150 hover:brightness-95 min-h-[40px] sm:min-h-[44px] text-xs sm:text-base" title="Экспорт" @click="openModal('export')">
        <Download class="size-3 sm:size-4" />
        <span class="hidden sm:inline">Экспорт</span>
      </button>
      <button class="inline-flex items-center justify-center gap-1 sm:gap-2 px-2 sm:px-4 py-2 bg-transparent text-gray-600 border border-gray-200 rounded-lg font-medium transition-colors duration-150 hover:bg-gray-50 min-h-[40px] sm:min-h-[44px] text-xs sm:text-base" title="Импорт" @click="openModal('import')">
        <Upload class="size-3 sm:size-4" />
        <span class="hidden sm:inline">Импорт</span>
      </button>
      <input ref="fileInput" type="file" class="hidden" accept=".txt, .json" @change="handleFileImport">
    </div>

    <Modal v-model="modal.show" :title="`${modal.action === 'export' ? 'Придумайте' : 'Введите'} пароль для ${modal.action === 'export' ? 'экспорта' : 'импорта'}`">
      <form id="importExportForm" @submit.prevent="handleAction">
        <input
          v-model="modal.password"
          type="password"
          placeholder="Пароль"
          class="w-full px-3 py-2 border border-gray-200 rounded-lg bg-white mb-3"
          required
          autocomplete="current-password"
        >
      </form>
      <template #footer>
        <div class="flex flex-col sm:flex-row justify-end gap-2">
          <button type="button" class="px-4 py-2 bg-transparent text-gray-600 rounded-lg font-medium transition-colors duration-150 hover:bg-gray-100 text-sm sm:text-base" :disabled="modal.isLoading" @click="closeModal">
            Отмена
          </button>
          <button
            type="submit"
            form="importExportForm"
            class="px-4 py-2 bg-indigo-600 text-white rounded-lg font-medium transition-all duration-150 hover:brightness-95 disabled:opacity-50 disabled:cursor-not-allowed text-sm sm:text-base"
            :disabled="modal.isLoading"
          >
            <Loader2 v-if="modal.isLoading" class="size-4 sm:size-5 animate-spin" />
            <span>Подтвердить</span>
          </button>
        </div>
      </template>
    </Modal>
  </div>
</template>
