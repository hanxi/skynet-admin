<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import type { TableColumn } from '@nuxt/ui'
import { useToast } from '@nuxt/ui/composables'
import { addNode, deleteNode, getNodes, reloadNodes, updateNode } from '../api/cluster'
import type { NodeRecord } from '../api/cluster'
import { errorMessage, formatTime } from '../presentation'
import { useCollection } from '../useCollection'
import ConfirmDialog from '../components/ConfirmDialog.vue'
import EmptyState from '../components/EmptyState.vue'
import LoadError from '../components/LoadError.vue'
import PageHeading from '../components/PageHeading.vue'
import StatusBadge from '../components/StatusBadge.vue'

const route = useRoute()
const router = useRouter()
const toast = useToast()
const { items: nodes, loading, error, refresh } = useCollection(getNodes)
const form = reactive({ name: '', addr: '' })
const editing = ref(false)
const formOpen = ref(false)
const formError = ref('')
const deleteOpen = ref(false)
const deleteError = ref('')
const selectedNode = ref('')
const saving = ref(false)
const reloading = ref(false)
const reloadError = ref('')
const query = ref('')

const filtered = computed(() => {
  const term = query.value.trim().toLowerCase()
  return nodes.value.filter(node => [node.name, node.addr].some(value => value?.toLowerCase().includes(term)))
})

const columns: TableColumn<NodeRecord>[] = [
  { accessorKey: 'name', header: '节点名称' },
  { accessorKey: 'addr', header: '节点地址' },
  { accessorKey: 'st', header: '连接状态' },
  { accessorKey: 'createtime', header: '创建时间' },
  { accessorKey: 'updatetime', header: '更新时间' },
  { accessorKey: 'sttime', header: '状态更新时间' },
  { id: 'actions', header: '操作' }
]

function openForm(node?: NodeRecord) {
  editing.value = !!node
  form.name = node?.name ?? ''
  form.addr = node?.addr ?? ''
  formError.value = ''
  formOpen.value = true
}

watch(() => route.query.action, action => {
  if (action !== 'add') return
  openForm()
  void router.replace({ name: 'nodes' })
}, { immediate: true })

function openDelete(node: NodeRecord) {
  selectedNode.value = node.name
  deleteError.value = ''
  deleteOpen.value = true
}

async function reloadCluster(afterMutation = false) {
  if (reloading.value) return
  reloading.value = true
  reloadError.value = ''
  try {
    await reloadNodes()
    if (!afterMutation) toast.add({ title: '集群已重载', color: 'success' })
  } catch (failure) {
    reloadError.value = errorMessage(failure)
  } finally {
    await refresh(true)
    reloading.value = false
  }
}

async function saveNode() {
  if (saving.value || reloading.value) return
  saving.value = true
  formError.value = ''
  try {
    if (editing.value) await updateNode(form.name, form.addr.trim())
    else await addNode(form.name.trim(), form.addr.trim())
    toast.add({ title: editing.value ? '节点已更新' : '节点已添加', color: 'success' })
    formOpen.value = false
    await reloadCluster(true)
  } catch (failure) {
    formError.value = errorMessage(failure)
  } finally {
    saving.value = false
  }
}

async function removeNode() {
  if (saving.value || reloading.value) return
  saving.value = true
  deleteError.value = ''
  try {
    await deleteNode(selectedNode.value)
    toast.add({ title: '节点已删除', color: 'success' })
    deleteOpen.value = false
    await reloadCluster(true)
  } catch (failure) {
    deleteError.value = errorMessage(failure)
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <PageHeading title="节点管理" description="配置 Skynet 集群节点，查看连接状态。">
    <template #actions>
      <UButton color="neutral" variant="outline" icon="i-lucide-refresh-cw" :loading="loading && !reloading" :disabled="saving || reloading" @click="refresh()">刷新</UButton>
      <UButton icon="i-lucide-plus" :disabled="saving || reloading" @click="openForm()">添加节点</UButton>
    </template>
  </PageHeading>

  <UAlert
    v-if="reloadError" class="mb-4" color="warning" variant="subtle" icon="i-lucide-triangle-alert"
    title="节点变更已保存，集群重载失败" :description="reloadError"
    :actions="[{ label: '重试重载', color: 'warning', variant: 'outline', onClick: () => reloadCluster() }]"
  />
  <LoadError v-if="error" class="mb-4" :message="error" @retry="refresh()" />
  <UCard :ui="{ body: 'p-0 sm:p-0' }">
    <template #header>
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div class="flex items-center gap-2">
          <h2 class="font-semibold text-highlighted">节点列表</h2>
          <UBadge v-if="!error && !loading" color="neutral" variant="subtle">{{ nodes.length }}</UBadge>
        </div>
        <UInput v-model="query" icon="i-lucide-search" placeholder="搜索名称或地址" aria-label="搜索名称或地址" class="w-full sm:w-56" />
      </div>
    </template>

    <UTable :data="filtered" :columns="columns" :loading="loading" class="max-w-full" aria-label="节点列表" :ui="{ td: 'whitespace-nowrap' }">
      <template #name-cell="{ row }">
        <RouterLink :to="{ name: 'status', query: { nodename: row.original.name } }" class="font-medium text-highlighted hover:text-primary hover:underline">{{ row.original.name }}</RouterLink>
      </template>
      <template #addr-cell="{ row }"><span class="font-mono text-xs">{{ row.original.addr || '—' }}</span></template>
      <template #st-cell="{ row }"><StatusBadge :status="row.original.st" /></template>
      <template #createtime-cell="{ row }">{{ formatTime(row.original.createtime) }}</template>
      <template #updatetime-cell="{ row }">{{ formatTime(row.original.updatetime) }}</template>
      <template #sttime-cell="{ row }">{{ formatTime(row.original.sttime) }}</template>
      <template #actions-cell="{ row }">
        <div class="flex items-center">
          <UButton :to="{ name: 'status', query: { nodename: row.original.name } }" color="primary" variant="ghost" size="sm">详情</UButton>
          <UButton color="neutral" variant="ghost" size="sm" :disabled="saving || reloading" @click="openForm(row.original)">编辑</UButton>
          <UButton color="error" variant="ghost" size="sm" :disabled="saving || reloading" @click="openDelete(row.original)">删除</UButton>
        </div>
      </template>
      <template #empty>
        <EmptyState v-if="!loading && !error" :title="query.trim() ? '没有匹配的节点' : '暂无节点'" icon="i-lucide-server" />
      </template>
    </UTable>
  </UCard>

  <UModal v-model:open="formOpen" :title="editing ? '编辑节点' : '添加节点'" :dismissible="!saving" :close="!saving">
    <template #body>
      <UForm :state="form" class="space-y-4" @submit="saveNode">
        <UAlert v-if="formError" :title="formError" color="error" variant="subtle" icon="i-lucide-circle-alert" />
        <UFormField label="节点名称" name="name" required>
          <UInput v-model="form.name" :readonly="editing" required class="w-full" />
        </UFormField>
        <UFormField label="节点地址" name="addr" required>
          <UInput v-model="form.addr" placeholder="例如 192.168.1.10:7000" required class="w-full font-mono" />
        </UFormField>
        <div class="flex justify-end gap-2 pt-2">
          <UButton type="button" color="neutral" variant="outline" :disabled="saving" @click="formOpen = false">取消</UButton>
          <UButton type="submit" :loading="saving" :disabled="!form.name.trim() || !form.addr.trim()">保存</UButton>
        </div>
      </UForm>
    </template>
  </UModal>
  <ConfirmDialog
    v-model:open="deleteOpen" title="删除节点"
    :description="`确定删除节点 ${selectedNode} 吗？`"
    :pending="saving" :error="deleteError" @confirm="removeNode"
  />
</template>
