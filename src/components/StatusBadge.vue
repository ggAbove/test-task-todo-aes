<script setup lang="ts">
import type { Status } from '../types'
import { computed } from 'vue'
import { getStatusMeta } from '../composables/useStatus'

const props = defineProps<{
  status: Status
  dimmed?: boolean
}>()

const meta = computed(() => getStatusMeta(props.status))
</script>

<template>
  <span class="status-badge" :class="[meta.className]" :style="props.dimmed ? 'opacity:.7' : ''">
    {{ meta.text }}
  </span>
</template>
