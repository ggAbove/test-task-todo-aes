import type { Ref } from 'vue'
import type { Status, Task } from '../types'
import { nextTick, ref } from 'vue'

export function useTaskEdit(
  task: Ref<Task>,
  onSave: (updatedTask: Task) => void,
) {
  const isEditing = ref(false)
  const titleInput = ref<HTMLInputElement | null>(null)

  // * Форма редактирования
  const editForm = ref({
    title: task.value.title,
    status: task.value.status,
    tags: [...task.value.tags],
  })

  // * Статусы в порядке циклического переключения
  const statusOrder: Status[] = ['todo', 'in-progress', 'done']

  const startEditing = async () => {
    isEditing.value = true
    // * Используем актуальные данные из task
    editForm.value = {
      title: task.value.title,
      status: task.value.status,
      tags: [...task.value.tags],
    }

    // * Автофокус на поле ввода
    await nextTick()
    if (titleInput.value) {
      titleInput.value.focus()
      titleInput.value.select()
    }
  }

  const saveEdit = () => {
    const title = editForm.value.title.trim()
    const tags = editForm.value.tags.filter(Boolean)

    if (title && (title !== task.value.title || editForm.value.status !== task.value.status
      || JSON.stringify(tags) !== JSON.stringify(task.value.tags))) {
      onSave({
        ...task.value,
        title,
        status: editForm.value.status,
        tags,
        updatedAt: new Date(),
      })
    }
    isEditing.value = false
  }

  const cancelEdit = () => {
    isEditing.value = false
  }

  const cycleStatus = () => {
    const currentIndex = statusOrder.indexOf(task.value.status)
    const nextStatus: Status = statusOrder[(currentIndex + 1) % statusOrder.length] || 'todo'
    onSave({
      ...task.value,
      status: nextStatus,
      updatedAt: new Date(),
    })
  }

  return {
    isEditing,
    titleInput,
    editForm,
    startEditing,
    saveEdit,
    cancelEdit,
    cycleStatus,
  }
}
