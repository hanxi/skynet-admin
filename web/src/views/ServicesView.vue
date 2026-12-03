<script setup lang="ts">
import { h, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import type { TableColumn } from '@nuxt/ui'
import UButton from '@nuxt/ui/components/Button.vue'
import { getNodeNames, getServices } from '../api/cluster'
import type { ServiceRecord } from '../api/cluster'
import { errorMessage } from '../presentation'
import EmptyState from '../components/EmptyState.vue'
import LoadError from '../components/LoadError.vue'
import PageHeading from '../components/PageHeading.vue'

const route = useRoute()
const router = useRouter()
const names = ref<string[]>([])
const selected = ref<string>()
const namesLoading = ref(true)
const detailLoading = ref(false)
const namesError = ref('')
const detailError = ref('')
const services = ref<ServiceRecord[]>([])
const sorting = ref([{ id: 'addr', desc: false }])
let request: AbortController | undefined

const headers = {
  addr: '服务地址',
  service: '服务',
  mem: '内存',
  cpu: 'CPU',
  message: '消息数',
  mqlen: '队列长度',
  task: '任务数'
}

const columns: TableColumn<ServiceRecord>[] = Object.entries(headers).map(([key, label]) => ({
  accessorKey: key,
  header: ({ column }) => {
    const sorted = column.getIsSorted()
    const icon = sorted === 'asc' ? 'i-lucide-arrow-up' : sorted === 'desc' ? 'i-lucide-arrow-down' : 'i-lucide-arrow-up-down'
    return h(UButton, {
      label,
      icon,
      trailing: true,
      color: 'neutral',
      variant: 'ghost',
      size: 'xs',
      class: '-m-1',
      'aria-label': label + (sorted === 'asc' ? '，升序' : sorted === 'desc' ? '，降序' : '，未排序'),
      onClick: () => column.toggleSorting(sorted === 'asc')
    })
  },
  cell: ({ getValue }) => getValue<string | number | undefined>() ?? '—'
}))

function syncSelection() {
  const requested = route.query.nodename
  const next = typeof requested === 'string' && names.value.includes(requested) ? requested : names.value[0]
  if (selected.value !== next) {
    selected.value = next
    void loadDetails()
  }
}

async function loadNames() {
  namesLoading.value = true
  namesError.value = ''
  try {
    names.value = await getNodeNames()
    syncSelection()
  } catch (failure) {
    namesError.value = errorMessage(failure)
  } finally {
    namesLoading.value = false
  }
}

async function loadDetails() {
  request?.abort()
  const name = selected.value
  services.value = []
  detailError.value = ''
  detailLoading.value = !!name
  if (!name) return

  const current = new AbortController()
  request = current
  try {
    const result = await getServices(name, current.signal)
    if (!current.signal.aborted) services.value = result
  } catch (failure) {
    if (!current.signal.aborted) detailError.value = errorMessage(failure)
  } finally {
    if (!current.signal.aborted) detailLoading.value = false
  }
}

function selectNode(name: string | undefined) {
  if (name) void router.replace({ name: 'status', query: { ...route.query, nodename: name } })
}

onMounted(loadNames)
onBeforeUnmount(() => request?.abort())
watch(() => route.query.nodename, syncSelection)
</script>

<template>
  <PageHeading title="节点状态" description="查看节点内运行的服务及其资源使用情况。" />

  <UCard class="mb-5" :ui="{ body: 'p-4 sm:p-5' }">
    <div class="flex flex-wrap items-end gap-3">
      <UFormField label="集群节点" class="w-full sm:w-64">
        <USelectMenu
          :model-value="selected" :items="names" placeholder="选择节点" aria-label="集群节点" class="w-full"
          :loading="namesLoading" :disabled="namesLoading || !names.length"
          :search-input="{ placeholder: '搜索节点' }" @update:model-value="selectNode"
        />
      </UFormField>
      <UButton color="neutral" variant="outline" icon="i-lucide-refresh-cw" :loading="detailLoading" :disabled="!selected" @click="loadDetails">刷新详情</UButton>
    </div>
  </UCard>
  <LoadError v-if="namesError" :message="namesError" @retry="loadNames" />
  <LoadError v-else-if="detailError" title="无法读取节点详情" :message="detailError" @retry="loadDetails" />
  <UCard v-else :ui="{ body: 'p-0 sm:p-0' }">
    <template #header>
      <div class="flex items-center gap-2">
        <h2 class="font-semibold text-highlighted">服务列表</h2>
        <UBadge v-if="selected && !detailLoading" color="neutral" variant="subtle">{{ services.length }}</UBadge>
      </div>
    </template>
    <UTable
      v-model:sorting="sorting" :data="services" :columns="columns" :loading="namesLoading || detailLoading"
      class="max-w-full" aria-label="服务列表" :ui="{ td: 'whitespace-nowrap tabular-nums' }"
    >
      <template #addr-cell="{ row }"><span class="font-mono text-xs">{{ row.original.addr }}</span></template>
      <template #empty>
        <EmptyState v-if="!namesLoading && !detailLoading" :title="selected ? '暂无服务' : '暂无集群节点'" icon="i-lucide-activity">
          <UButton v-if="!selected" :to="{ name: 'nodes' }" color="primary" variant="ghost" size="sm">前往节点管理</UButton>
        </EmptyState>
      </template>
    </UTable>
  </UCard>
</template>
