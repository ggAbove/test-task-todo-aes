<script setup lang="ts">
import type { Status, Task } from '../types'
import { ref } from 'vue'
import { getStatusText, statusList } from '../composables/useStatus'
import TagInput from './TagInput.vue'

const emit = defineEmits<{
  (e: 'addTask', task: Task): void
}>()

const form = ref({
  title: '',
  status: 'todo' as Status,
  tags: [] as string[],
})

function handleSubmit(): void {
  if (!form.value.title.trim())
    return

  const newTask: Task = {
    id: crypto.randomUUID(),
    title: form.value.title.trim(),
    status: form.value.status,
    tags: form.value.tags,
    subtasks: [],
    createdAt: new Date(),
    updatedAt: new Date(),
  }

  emit('addTask', newTask)

  form.value = { title: '', status: 'todo', tags: [] }
}
</script>

<template>
  <form class="pt-2 pb-4" @submit.prevent="handleSubmit">
    <div class="space-y-3">
      <input
        v-model="form.title"
        type="text"
        placeholder="Название задачи"
        class="w-full px-3 py-2 border border-gray-200 rounded-lg bg-white text-sm sm:text-base"
        required
      >
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <select v-model="form.status" class="w-full px-3 py-2 border border-gray-200 rounded-lg bg-white text-sm sm:text-base">
          <option v-for="status in statusList" :key="status" :value="status">
            {{ getStatusText(status) }}
          </option>
        </select>
        <TagInput
          v-model="form.tags"
          placeholder="Добавить теги..."
          :max-tags="5"
        />
      </div>
    </div>
    <button type="submit" class="mt-4 w-full sm:w-auto px-4 py-2 bg-indigo-600 text-white rounded-lg font-medium transition-all duration-150 hover:brightness-95 text-sm sm:text-base">
      Добавить
    </button>
  </form>
</template>
