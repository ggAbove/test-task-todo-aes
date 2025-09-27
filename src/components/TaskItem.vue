<script setup lang="ts">
import type { Task } from '../types'
import { X } from 'lucide-vue-next'
import { computed, ref, toRef } from 'vue'
import { useTagColors } from '../composables/useTagColors'
import { useTaskEdit } from '../composables/useTaskEdit'
import AddTaskForm from './AddTaskForm.vue'
import ProgressBar from './ProgressBar.vue'
import StatusBadge from './StatusBadge.vue'
import TagInput from './TagInput.vue'
import TaskActions from './TaskActions.vue'
import TaskList from './TaskList.vue'

const props = defineProps<{
  task: Task
  availableTags?: string[]
}>()

const emit = defineEmits<{
  (e: 'deleteTask', taskId: string): void
  (e: 'updateTask', task: Task): void
  (e: 'addSubtask', payload: { parentId: string, task: Task }): void
}>()

const showSubtasks = ref(false)
const showAddSubtaskForm = ref(false)

const {
  isEditing,
  titleInput,
  editForm,
  startEditing,
  saveEdit,
  cancelEdit,
  cycleStatus,
} = useTaskEdit(toRef(props, 'task'), (updatedTask) => {
  emit('updateTask', updatedTask)
})

const subtasksVisible = computed(() => {
  return showSubtasks.value
})

const completedSubtasks = computed(() =>
  props.task.subtasks.filter(subtask => subtask.status === 'done').length,
)

function formatDate(date: Date) {
  return new Intl.DateTimeFormat('ru-RU', {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date)
}

function toggleSubtasks() {
  showSubtasks.value = !showSubtasks.value
  if (props.task.subtasks.length === 0) {
    showAddSubtaskForm.value = showSubtasks.value
  }
  else {
    showAddSubtaskForm.value = false
  }
}

function handleAddSubtask(subtask: Task) {
  emit('addSubtask', { parentId: props.task.id, task: subtask })
  showAddSubtaskForm.value = false
}

function removeTag(tagToRemove: string) {
  const updatedTask = {
    ...props.task,
    tags: props.task.tags.filter(tag => tag !== tagToRemove),
    updatedAt: new Date(),
  }
  emit('updateTask', updatedTask)
}

const { getTagClassesWithHover } = useTagColors()
</script>

<template>
  <li class="bg-white border border-gray-200 rounded-lg p-3 relative transition-colors duration-200 hover:bg-gray-50 group">
    <div v-if="isEditing" class="space-y-3">
      <input
        ref="titleInput"
        v-model="editForm.title"
        type="text"
        class="w-full px-3 py-2 border border-gray-200 rounded-lg bg-white text-sm sm:text-base"
        placeholder="Название задачи"
        @keyup.enter="saveEdit"
        @keyup.esc="cancelEdit"
      >
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <select v-model="editForm.status" class="w-full px-3 py-2 border border-gray-200 rounded-lg bg-white text-sm sm:text-base">
          <option value="todo">
            К выполнению
          </option>
          <option value="in-progress">
            В процессе
          </option>
          <option value="done">
            Готово
          </option>
        </select>
        <TagInput
          v-model="editForm.tags"
          placeholder="Добавить теги..."
          :max-tags="5"
        />
      </div>
      <div class="flex flex-col sm:flex-row gap-2">
        <button class="flex-1 px-4 py-2 bg-indigo-600 text-white rounded-lg font-medium transition-all duration-150 hover:brightness-95 text-sm sm:text-base" @click.stop="saveEdit">
          Сохранить
        </button>
        <button class="flex-1 px-4 py-2 bg-transparent text-gray-600 rounded-lg font-medium transition-colors duration-150 hover:bg-gray-100 text-sm sm:text-base" @click.stop="cancelEdit">
          Отмена
        </button>
      </div>
    </div>

    <div v-else>
      <div class="flex items-start gap-3 mb-2">
        <div class="flex-1 min-w-0">
          <h3 class="font-semibold text-sm sm:text-base leading-5 sm:leading-6 text-gray-900 mb-2 break-words cursor-pointer transition-colors duration-200 hover:text-indigo-600 relative" title="Кликните для редактирования" @click.stop="startEditing">
            {{ task.title }}
          </h3>

          <div class="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3 mb-2">
            <span class="cursor-pointer" @click.stop="cycleStatus">
              <StatusBadge :status="task.status" />
            </span>

            <ProgressBar
              v-if="task.subtasks.length > 0"
              :current="completedSubtasks"
              :total="task.subtasks.length"
              size="sm"
            />

            <div v-if="task.updatedAt.getTime() !== task.createdAt.getTime()" class="text-xs text-gray-500">
              Обновлено:
              {{ formatDate(task.updatedAt) }}
            </div>
          </div>

          <div v-if="task.tags.length > 0" class="mt-2">
            <span
              v-for="tag in task.tags"
              :key="tag"
              :class="`inline-flex items-center gap-0.5 sm:gap-1 px-1.5 sm:px-2 py-0.5 text-xs rounded-full mr-1.5 sm:mr-2 mb-1 cursor-pointer transition-colors duration-150 border ${getTagClassesWithHover(tag)}`"
              :title="`Удалить тег ${tag}`"
              @click.stop="removeTag(tag)"
            >
              {{ tag }}
              <X class="size-1.5 sm:size-2 opacity-60 hover:opacity-100" />
            </span>
          </div>
        </div>

        <TaskActions
          :has-subtasks="task.subtasks.length > 0"
          :show-subtasks="showSubtasks"
          :on-toggle-subtasks="toggleSubtasks"
          :on-edit="startEditing"
          :on-delete="() => emit('deleteTask', task.id)"
        />
      </div>
    </div>

    <div v-if="subtasksVisible" class="mt-4 pl-4 sm:pl-6 border-l-2 border-gray-200 relative">
      <div v-if="task.subtasks.length > 0" class="mb-3">
        <TaskList
          :tasks="task.subtasks"
          @delete-task="$emit('deleteTask', $event)"
          @update-task="$emit('updateTask', $event)"
          @add-subtask="$emit('addSubtask', $event)"
        />
        <button
          class="mt-2 text-sm text-indigo-600 hover:text-indigo-800 transition-colors duration-150"
          @click="showAddSubtaskForm = !showAddSubtaskForm"
        >
          {{ showAddSubtaskForm ? 'Отмена' : '+ Добавить подзадачу' }}
        </button>
      </div>

      <div v-if="showAddSubtaskForm">
        <AddTaskForm @add-task="handleAddSubtask" />
      </div>
    </div>
  </li>
</template>
