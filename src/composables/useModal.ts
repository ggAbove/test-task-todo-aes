import { ref } from 'vue'

export function useModal(initialValue = false) {
  const isOpen = ref(initialValue)

  const open = () => {
    isOpen.value = true
  }

  const close = () => {
    isOpen.value = false
  }

  const toggle = () => {
    isOpen.value = !isOpen.value
  }

  return {
    isOpen,
    open,
    close,
    toggle,
  }
}

export function useModalForm<T extends Record<string, any>>(initialData: T) {
  const form = ref<T>({ ...initialData })

  const resetForm = () => {
    form.value = { ...initialData }
  }

  const updateForm = (updates: Partial<T>) => {
    Object.assign(form.value, updates)
  }

  return {
    form,
    resetForm,
    updateForm,
  }
}
