<script setup lang="ts">
import { ChevronDown, ChevronUp, Pencil, Plus, Trash2 } from 'lucide-vue-next'

interface Props {
  hasSubtasks: boolean
  showSubtasks: boolean
  onToggleSubtasks: () => void
  onEdit: () => void
  onDelete: () => void
}

defineProps<Props>()
</script>

<template>
  <div class="flex items-center gap-0.5 sm:gap-1 flex-shrink-0 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity duration-200">
    <!-- * Кнопка переключения подзадач -->
    <button
      v-if="hasSubtasks"
      class="inline-flex items-center justify-center size-6 sm:size-8 rounded-full hover:bg-gray-100 transition-colors duration-200"
      aria-label="Toggle subtasks"
      title="Показать/скрыть подзадачи"
      @click.stop="onToggleSubtasks"
    >
      <ChevronUp v-if="showSubtasks" class="size-3 sm:size-4" />
      <ChevronDown v-else class="size-3 sm:size-4" />
    </button>

    <!-- * Кнопка добавления подзадачи -->
    <button
      v-if="!hasSubtasks"
      class="inline-flex items-center justify-center size-6 sm:size-8 rounded-full hover:bg-gray-100 transition-colors duration-200"
      aria-label="Add subtask"
      title="Добавить подзадачу"
      @click.stop="onToggleSubtasks"
    >
      <Plus class="size-3 sm:size-4" />
    </button>

    <!-- * Кнопка редактирования -->
    <button
      class="inline-flex items-center justify-center size-6 sm:size-8 rounded-full bg-indigo-100 text-indigo-600 hover:bg-indigo-200 transition-colors duration-200"
      aria-label="Edit task"
      title="Редактировать задачу"
      @click.stop="onEdit"
    >
      <Pencil class="size-3 sm:size-4" />
    </button>

    <!-- * Кнопка удаления -->
    <button
      class="inline-flex items-center justify-center size-6 sm:size-8 rounded-full hover:bg-red-100 transition-colors duration-200"
      aria-label="Delete task"
      title="Удалить задачу"
      @click.stop="onDelete"
    >
      <Trash2 class="size-3 sm:size-4" />
    </button>
  </div>
</template>
