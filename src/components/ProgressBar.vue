<script setup lang="ts">
import { computed } from 'vue'

interface Props {
  current: number
  total: number
  showPercentage?: boolean
  showFraction?: boolean
  size?: 'sm' | 'md' | 'lg'
}

const props = withDefaults(defineProps<Props>(), {
  showPercentage: false,
  showFraction: true,
  size: 'md',
})

const percentage = computed(() => {
  if (props.total === 0)
    return 0
  return Math.round((props.current / props.total) * 100)
})

const sizeClasses = {
  sm: 'w-12 h-0.5',
  md: 'w-15 h-1',
  lg: 'w-20 h-1.5',
}
</script>

<template>
  <div class="flex items-center gap-1 text-xs text-gray-500">
    <div class="bg-gray-200 rounded-sm overflow-hidden" :class="[sizeClasses[size]]">
      <div
        class="h-full bg-green-600 transition-all duration-300"
        :style="{ width: `${percentage}%` }"
      />
    </div>
    <span v-if="showFraction">{{ current }}/{{ total }}</span>
    <span v-if="showPercentage">{{ percentage }}%</span>
  </div>
</template>
