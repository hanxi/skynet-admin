<script setup lang="ts">
defineProps<{ title: string, description?: string }>()
</script>

<template>
  <div class="mb-6 flex flex-wrap items-end justify-between gap-x-5 gap-y-4">
    <div>
      <h1 class="text-2xl font-semibold tracking-tight text-highlighted sm:text-[28px]">{{ title }}</h1>
      <p v-if="description" class="mt-1.5 text-sm text-muted">{{ description }}</p>
    </div>
    <div v-if="$slots.actions" class="flex flex-wrap items-center gap-2">
      <slot name="actions" />
    </div>
  </div>
</template>
