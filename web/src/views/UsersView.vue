<script setup lang="ts">
import { reactive, ref } from 'vue'
import type { TableColumn } from '@nuxt/ui'
import { useToast } from '@nuxt/ui/composables'
import { addUser, deleteUser, getUsers } from '../api/user'
import type { UserRecord } from '../api/user'
import { errorMessage, formatTime } from '../presentation'
import { useCollection } from '../useCollection'
import ConfirmDialog from '../components/ConfirmDialog.vue'
import EmptyState from '../components/EmptyState.vue'
import LoadError from '../components/LoadError.vue'
import PageHeading from '../components/PageHeading.vue'

const toast = useToast()
const { items: users, loading, error, refresh } = useCollection(getUsers)
const form = reactive({ username: '', name: '', password: '' })
const formOpen = ref(false)
const formError = ref('')
const deleteOpen = ref(false)
const deleteError = ref('')
const selectedUser = ref('')
const saving = ref(false)

const columns: TableColumn<UserRecord>[] = [
  { accessorKey: 'username', header: '账户' },
  { accessorKey: 'name', header: '昵称' },
  { accessorKey: 'createtime', header: '创建时间' },
  { id: 'actions', header: '操作' }
]

function openForm() {
  Object.assign(form, { username: '', name: '', password: '' })
  formError.value = ''
  formOpen.value = true
}

function openDelete(user: UserRecord) {
  selectedUser.value = user.username
  deleteError.value = ''
  deleteOpen.value = true
}

async function saveUser() {
  if (saving.value) return
  saving.value = true
  formError.value = ''
  try {
    await addUser(form.username.trim(), form.name, form.password)
    form.password = ''
    formOpen.value = false
    toast.add({ title: '用户已添加', color: 'success' })
    await refresh(true)
  } catch (failure) {
    formError.value = errorMessage(failure)
  } finally {
    saving.value = false
  }
}

async function removeUser() {
  if (saving.value) return
  saving.value = true
  deleteError.value = ''
  try {
    await deleteUser(selectedUser.value)
    deleteOpen.value = false
    toast.add({ title: '用户已删除', color: 'success' })
    await refresh(true)
  } catch (failure) {
    deleteError.value = errorMessage(failure)
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <PageHeading title="用户管理" description="管理能够登录 Skynet Admin 的账户。">
    <template #actions>
      <UButton color="neutral" variant="outline" icon="i-lucide-refresh-cw" :loading="loading" :disabled="saving" @click="refresh()">刷新</UButton>
      <UButton icon="i-lucide-user-plus" :disabled="saving" @click="openForm">添加用户</UButton>
    </template>
  </PageHeading>
  <LoadError v-if="error" class="mb-4" :message="error" @retry="refresh()" />
  <UCard :ui="{ body: 'p-0 sm:p-0' }">
    <template #header>
      <div class="flex items-center gap-2">
        <h2 class="font-semibold text-highlighted">用户列表</h2>
        <UBadge v-if="!error && !loading" color="neutral" variant="subtle">{{ users.length }}</UBadge>
      </div>
    </template>
    <UTable :data="users" :columns="columns" :loading="loading" class="max-w-full" aria-label="用户列表" :ui="{ td: 'whitespace-nowrap' }">
      <template #username-cell="{ row }">
        <div class="flex items-center gap-3">
          <UAvatar :src="row.original.avatar" :alt="row.original.name || row.original.username" size="sm" />
          <span class="font-medium text-highlighted">{{ row.original.username }}</span>
        </div>
      </template>
      <template #name-cell="{ row }">{{ row.original.name || '—' }}</template>
      <template #createtime-cell="{ row }">{{ formatTime(row.original.createtime) }}</template>
      <template #actions-cell="{ row }">
        <UButton color="error" variant="ghost" size="sm" :disabled="saving" @click="openDelete(row.original)">删除</UButton>
      </template>
      <template #empty><EmptyState v-if="!loading && !error" title="暂无用户" icon="i-lucide-users" /></template>
    </UTable>
  </UCard>

  <UModal v-model:open="formOpen" title="添加用户" :dismissible="!saving" :close="!saving">
    <template #body>
      <UForm :state="form" class="space-y-4" @submit="saveUser">
        <UAlert v-if="formError" :title="formError" color="error" variant="subtle" icon="i-lucide-circle-alert" />
        <UFormField label="账户名" name="username" required>
          <UInput v-model="form.username" autocomplete="off" required class="w-full" />
        </UFormField>
        <UFormField label="昵称" name="name">
          <UInput v-model="form.name" autocomplete="off" class="w-full" />
        </UFormField>
        <UFormField label="初始密码" name="password" required>
          <UInput v-model="form.password" type="password" autocomplete="new-password" required class="w-full" />
        </UFormField>
        <div class="flex justify-end gap-2 pt-2">
          <UButton type="button" color="neutral" variant="outline" :disabled="saving" @click="formOpen = false">取消</UButton>
          <UButton type="submit" :loading="saving" :disabled="!form.username.trim() || !form.password">保存</UButton>
        </div>
      </UForm>
    </template>
  </UModal>
  <ConfirmDialog
    v-model:open="deleteOpen" title="删除用户"
    :description="`确定删除用户 ${selectedUser} 吗？`"
    :pending="saving" :error="deleteError" @confirm="removeUser"
  />
</template>
