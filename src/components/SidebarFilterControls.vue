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
  <div class="bg-white border border-gray-200 rounded-xl shadow-sm">
    <div class="p-3">
      <h3 class="text-base font-semibold text-gray-900 mb-3">
        Фильтры
      </h3>

      <div class="space-y-4">
        <!-- * Поиск -->
        <div>
          <input
            v-model="localFilters.search"
            type="text"
            placeholder="Поиск..."
            class="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg bg-white"
          >
        </div>

        <!-- * Статусы -->
        <div>
          <label class="block text-xs font-medium text-gray-700 mb-2">Статусы</label>
          <div class="space-y-1">
            <div v-for="status in statusList" :key="status" class="flex items-center">
              <input
                :id="`sidebar-status-${status}`"
                v-model="localFilters.statuses"
                type="checkbox"
                :value="status"
                class="size-3 rounded border-gray-300 hidden"
              >
              <label :for="`sidebar-status-${status}`" class="block text-xs cursor-pointer">
                <StatusBadge :status="status" :dimmed="!isStatusSelected(status)" />
              </label>
            </div>
          </div>
        </div>

        <!-- * Теги -->
        <div>
          <label class="block text-xs font-medium text-gray-700 mb-2">Теги</label>
          <div class="space-y-1 max-h-32 overflow-y-auto">
            <div v-if="allTags.length === 0" class="text-xs text-gray-500">
              Нет тегов
            </div>
            <div v-for="tag in allTags" :key="tag" class="flex items-center">
              <input
                :id="`sidebar-tag-${tag}`"
                v-model="localFilters.tags"
                type="checkbox"
                :value="tag"
                class="size-3 rounded border-gray-300 hidden"
              >
              <label
                :for="`sidebar-tag-${tag}`"
                :class="`block text-xs cursor-pointer px-1.5 py-0.5 rounded-full transition-colors duration-150 border ${getFilterTagClasses(tag, localFilters.tags.includes(tag))}`"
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
        <div class="pt-3 border-t border-gray-200">
          <button
            class="w-full px-3 py-2 bg-gray-100 text-gray-700 rounded-lg font-medium transition-colors duration-150 hover:bg-gray-200 text-xs"
            @click="localFilters = { search: '', statuses: ['todo', 'in-progress', 'done'], tags: [] }"
          >
            Сбросить все
          </button>
        </div>
      </div>
    </div>
  </div>
</template>
