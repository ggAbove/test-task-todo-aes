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

const { getFilterTagClasses } = useTagColors()
</script>

<template>
  <div class="bg-white border border-gray-200 rounded-xl shadow-sm">
    <div class="p-3 sm:p-6">
      <h3 class="text-lg sm:text-xl font-semibold text-gray-900 mb-3 sm:mb-4">
        Фильтры и поиск
      </h3>
      <div class="space-y-4">
        <div>
          <input
            v-model="localFilters.search"
            type="text"
            placeholder="Поиск по названию..."
            class="w-full px-3 py-2 border border-gray-200 rounded-lg bg-white text-sm sm:text-base"
          >
        </div>

        <div>
          <label class="block text-sm font-medium text-gray-700 mb-2">Статусы</label>
          <div class="flex flex-wrap gap-2">
            <div v-for="status in statusList" :key="status" class="flex items-center">
              <input
                :id="`status-${status}`"
                v-model="localFilters.statuses"
                type="checkbox"
                :value="status"
                class="h-4 w-4 rounded border-gray-300 hidden"
              >
              <label :for="`status-${status}`" class="block text-sm cursor-pointer">
                <StatusBadge :status="status" :dimmed="!isStatusSelected(status)" />
              </label>
            </div>
          </div>
        </div>

        <div>
          <label class="block text-sm font-medium text-gray-700 mb-2">Теги</label>
          <div class="flex flex-wrap gap-2">
            <div v-if="allTags.length === 0" class="text-sm text-gray-500">
              Нет доступных тегов
            </div>
            <div v-for="tag in allTags" :key="tag" class="flex items-center">
              <input
                :id="`tag-${tag}`"
                v-model="localFilters.tags"
                type="checkbox"
                :value="tag"
                class="h-4 w-4 rounded border-gray-300 hidden"
              >
              <label
                :for="`tag-${tag}`"
                :class="`block text-xs sm:text-sm cursor-pointer px-1.5 sm:px-2 py-0.5 sm:py-1 rounded-full transition-colors duration-150 border ${getFilterTagClasses(tag, localFilters.tags.includes(tag))}`"
              >
                {{ tag }}
              </label>
            </div>
          </div>
          <div v-if="localFilters.tags.length > 0" class="mt-2">
            <button
              class="text-xs text-indigo-600 hover:text-indigo-800 transition-colors duration-150"
              @click="localFilters.tags = []"
            >
              Очистить теги
            </button>
          </div>
        </div>

        <!-- * Сброс всех фильтров -->
        <div class="pt-4 border-t border-gray-200">
          <button
            class="w-full px-4 py-2 bg-gray-100 text-gray-700 rounded-lg font-medium transition-colors duration-150 hover:bg-gray-200 text-sm"
            @click="localFilters = { search: '', statuses: ['todo', 'in-progress', 'done'], tags: [] }"
          >
            Сбросить все фильтры
          </button>
        </div>
      </div>
    </div>
  </div>
</template>
