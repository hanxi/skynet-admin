<script setup lang="ts">
defineProps<{ message: string, title?: string }>()
defineEmits<{ retry: [] }>()
</script>

<template>
  <UAlert
    :title="title || '加载失败'" :description="message" color="error" variant="subtle"
    icon="i-lucide-circle-alert"
    :actions="[{ label: '重试', color: 'error', variant: 'outline', onClick: () => $emit('retry') }]"
  />
</template>
