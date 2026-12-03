<script setup lang="ts">
import { statusColor, statusLabel } from '../presentation'

defineProps<{ status?: string }>()
</script>

<template>
  <UBadge
    :color="statusColor(status)" variant="subtle" size="sm" class="whitespace-nowrap"
    :class="{ 'text-emerald-800': status === 'CONNECTED', 'text-amber-800': status === 'UNCONNECT' }"
  >
    <span class="size-1.5 rounded-full bg-current" aria-hidden="true" />
    {{ statusLabel(status) }}
  </UBadge>
</template>
