<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import { useToast } from '@nuxt/ui/composables'
import { setPassword } from '../api/user'
import { errorMessage } from '../presentation'
import { profile } from '../session'
import PageHeading from '../components/PageHeading.vue'

const toast = useToast()
const form = reactive({ password: '', confirmation: '' })
const saving = ref(false)
const error = ref('')
const touched = ref(false)
const mismatch = computed(() => touched.value && form.confirmation !== form.password ? '两次输入的密码不一致' : '')
const accountName = computed(() => profile.value?.name || profile.value?.username || '当前账户')

function reset() {
  form.password = ''
  form.confirmation = ''
  error.value = ''
  touched.value = false
}

async function savePassword() {
  if (saving.value) return
  touched.value = true
  if (mismatch.value || !form.password) return
  saving.value = true
  error.value = ''
  try {
    await setPassword(form.password)
    reset()
    toast.add({ title: '密码已修改', color: 'success' })
  } catch (failure) {
    error.value = errorMessage(failure)
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <PageHeading title="个人中心" />
  <UCard class="max-w-xl">
    <template #header>
      <div class="flex items-center gap-3">
        <UAvatar :src="profile?.avatar" :alt="accountName" size="lg" />
        <div>
          <h2 class="font-semibold text-highlighted">{{ accountName }}</h2>
          <p v-if="profile?.username && profile.username !== accountName" class="mt-0.5 text-sm text-muted">{{ profile.username }}</p>
        </div>
      </div>
    </template>
    <h2 class="mb-4 font-semibold text-highlighted">修改密码</h2>
    <UForm :state="form" class="space-y-4" @submit="savePassword">
      <UAlert v-if="error" :title="error" color="error" variant="subtle" icon="i-lucide-circle-alert" />
      <UFormField label="新密码" name="password" required>
        <UInput v-model="form.password" type="password" autocomplete="new-password" required class="w-full" />
      </UFormField>
      <UFormField label="确认新密码" name="confirmation" :error="mismatch || undefined" required>
        <UInput v-model="form.confirmation" type="password" autocomplete="new-password" required class="w-full" @blur="touched = true" />
      </UFormField>
      <div class="flex gap-2 pt-1">
        <UButton type="submit" :loading="saving" :disabled="!form.password || !form.confirmation">保存密码</UButton>
        <UButton type="button" color="neutral" variant="outline" :disabled="saving" @click="reset">重置</UButton>
      </div>
    </UForm>
  </UCard>
</template>
