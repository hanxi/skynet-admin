<script setup lang="ts">
const open = defineModel<boolean>('open', { required: true })
defineProps<{ title: string, description: string, pending: boolean, error: string }>()
defineEmits<{ confirm: [] }>()
</script>

<template>
  <UModal v-model:open="open" :title="title" :description="description" :dismissible="!pending" :close="!pending">
    <template v-if="error" #body>
      <UAlert :title="error" color="error" variant="subtle" icon="i-lucide-circle-alert" />
    </template>
    <template #footer>
      <div class="flex w-full justify-end gap-2">
        <UButton color="neutral" variant="outline" :disabled="pending" @click="open = false">取消</UButton>
        <UButton color="error" :loading="pending" @click="$emit('confirm')">删除</UButton>
      </div>
    </template>
  </UModal>
</template>
