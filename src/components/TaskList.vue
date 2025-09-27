<script setup lang="ts">
import type { Task } from '../types'
import TaskItem from './TaskItem.vue'

defineProps<{
  tasks: Task[]
  availableTags?: string[]
}>()

const emit = defineEmits<{
  (e: 'deleteTask', taskId: string): void
  (e: 'updateTask', task: Task): void
  (e: 'addSubtask', payload: { parentId: string, task: Task }): void
}>()
</script>

<template>
  <div>
    <div v-if="tasks.length === 0" class="text-center py-12 text-gray-500">
      <div class="text-sm font-medium mb-1">
        Задач пока нет
      </div>
      <div class="text-xs">
        Создайте первую задачу для начала работы
      </div>
    </div>
    <ul v-else class="space-y-2">
      <TaskItem
        v-for="task in tasks"
        :key="task.id"
        :task="task"
        :available-tags="availableTags"
        @delete-task="emit('deleteTask', $event)"
        @update-task="emit('updateTask', $event)"
        @add-subtask="emit('addSubtask', $event)"
      />
    </ul>
  </div>
</template>
