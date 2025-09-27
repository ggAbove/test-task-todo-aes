<script setup lang="ts">
import type { Filters, Status } from '../types'
import { computed } from 'vue'
import { statusList } from '../composables/useStatus'
import { useTagColors } from '../composables/useTagColors'
import StatusBadge from './StatusBadge.vue'

const props = defineProps<{
  filters: Filters
  allTags: string[]
}>()

const emit = defineEmits<{
  (e: 'update:filters', filters: Filters): void
}>()

const localFilters = computed({
  get: () => props.filters,
  set: value => emit('update:filters', value),
})

const isStatusSelected = (status: Status) => localFilters.value.statuses.includes(status)

// * Используем цветовое кодирование тегов
const { getFilterTagClasses } = useTagColors()
</script>

<template>
  <div class="space-y-6">
    <!-- * Поиск -->
    <div>
      <label class="block text-sm font-medium text-gray-700 mb-2">Поиск</label>
      <input
        v-model="localFilters.search"
        type="text"
        placeholder="Поиск по названию задач..."
        class="w-full px-3 py-2 border border-gray-200 rounded-lg bg-white text-sm"
      >
    </div>

    <!-- * Статусы -->
    <div>
      <label class="block text-sm font-medium text-gray-700 mb-3">Статусы</label>
      <div class="flex flex-wrap gap-2">
        <div v-for="status in statusList" :key="status" class="flex items-center">
          <input
            :id="`modal-status-${status}`"
            v-model="localFilters.statuses"
            type="checkbox"
            :value="status"
            class="h-4 w-4 rounded border-gray-300 hidden"
          >
          <label :for="`modal-status-${status}`" class="block text-sm cursor-pointer">
            <StatusBadge :status="status" :dimmed="!isStatusSelected(status)" />
          </label>
        </div>
      </div>
    </div>

    <!-- * Теги -->
    <div>
      <label class="block text-sm font-medium text-gray-700 mb-3">Теги</label>
      <div class="flex flex-wrap gap-2">
        <div v-if="allTags.length === 0" class="text-sm text-gray-500">
          Нет доступных тегов
        </div>
        <div v-for="tag in allTags" :key="tag" class="flex items-center">
          <input
            :id="`modal-tag-${tag}`"
            v-model="localFilters.tags"
            type="checkbox"
            :value="tag"
            class="h-4 w-4 rounded border-gray-300 hidden"
          >
          <label
            :for="`modal-tag-${tag}`"
            :class="`block text-xs sm:text-sm cursor-pointer px-2 sm:px-3 py-0.5 sm:py-1 rounded-full transition-colors duration-150 border ${getFilterTagClasses(tag, localFilters.tags.includes(tag))}`"
          >
            {{ tag }}
          </label>
        </div>
      </div>
      <div v-if="localFilters.tags.length > 0" class="mt-3">
        <button
          class="text-sm text-indigo-600 hover:text-indigo-800 transition-colors duration-150"
          @click="localFilters.tags = []"
        >
          Очистить все теги
        </button>
      </div>
    </div>

    <!-- * Сброс фильтров -->
    <div class="pt-4 border-t border-gray-200">
      <button
        class="w-full px-4 py-2 bg-gray-100 text-gray-700 rounded-lg font-medium transition-colors duration-150 hover:bg-gray-200 text-sm"
        @click="localFilters = { search: '', statuses: ['todo', 'in-progress', 'done'], tags: [] }"
      >
        Сбросить все фильтры
      </button>
    </div>
  </div>
</template>
