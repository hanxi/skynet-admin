<script setup lang="ts">
defineProps<{ title: string, icon: string, description?: string }>()
</script>

<template>
  <div class="grid justify-items-center gap-2 px-5 py-12 text-center">
    <span class="mb-1 grid size-10 place-items-center rounded-xl bg-muted text-muted">
      <UIcon :name="icon" class="size-5" />
    </span>
    <p class="font-medium text-highlighted">{{ title }}</p>
    <p v-if="description" class="text-sm text-muted">{{ description }}</p>
    <slot />
  </div>
</template>
