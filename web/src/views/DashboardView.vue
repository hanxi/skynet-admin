<script setup lang="ts">
import { computed } from 'vue'
import { getNodes } from '../api/cluster'
import { profile } from '../session'
import { useCollection } from '../useCollection'
import EmptyState from '../components/EmptyState.vue'
import LoadError from '../components/LoadError.vue'
import PageHeading from '../components/PageHeading.vue'
import StatusBadge from '../components/StatusBadge.vue'

const { items: nodes, loading, error, refresh } = useCollection(getNodes)

const counts = computed(() => {
  const connected = nodes.value.filter(node => node.st === 'CONNECTED').length
  const disconnected = nodes.value.filter(node => node.st === 'UNCONNECT').length
  return [
    { label: '节点总数', value: nodes.value.length, icon: 'i-lucide-server', tone: 'bg-blue-50 text-blue-600' },
    { label: '已连接', value: connected, icon: 'i-lucide-circle-check', tone: 'bg-emerald-50 text-emerald-700' },
    { label: '未连接', value: disconnected, icon: 'i-lucide-plug-zap', tone: 'bg-amber-50 text-amber-700' },
    { label: '状态未知', value: nodes.value.length - connected - disconnected, icon: 'i-lucide-circle-help', tone: 'bg-slate-100 text-slate-600' }
  ]
})

const links = [
  { label: '节点管理', description: '添加、编辑和删除集群节点', icon: 'i-lucide-server', route: 'nodes' },
  { label: '节点状态', description: '查看服务、内存和消息队列', icon: 'i-lucide-activity', route: 'status' },
  { label: '用户管理', description: '查看和管理控制台账户', icon: 'i-lucide-users', route: 'users' }
]
</script>

<template>
  <PageHeading title="集群概览" :description="profile?.name || profile?.username ? '你好，' + (profile?.name || profile?.username) : undefined">
    <template #actions>
      <UButton icon="i-lucide-refresh-cw" color="neutral" variant="outline" :loading="loading" @click="refresh()">刷新</UButton>
      <UButton icon="i-lucide-plus" :to="{ name: 'nodes', query: { action: 'add' } }">添加节点</UButton>
    </template>
  </PageHeading>

  <LoadError v-if="error" :message="error" @retry="refresh()" />
  <div v-else class="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4" :aria-busy="loading">
    <UCard v-for="count in counts" :key="count.label" :ui="{ body: 'p-4 sm:p-5' }">
      <div class="flex items-start justify-between gap-2">
        <div>
          <p class="text-sm text-muted">{{ count.label }}</p>
          <USkeleton v-if="loading" class="mt-2 h-8 w-12" />
          <p v-else class="mt-2 text-[30px] leading-none font-semibold tracking-tight text-highlighted tabular-nums">{{ count.value }}</p>
        </div>
        <span class="grid size-8 shrink-0 place-items-center rounded-lg sm:size-10" :class="count.tone">
          <UIcon :name="count.icon" class="size-4 sm:size-[19px]" />
        </span>
      </div>
    </UCard>
  </div>

  <div class="mt-5 grid gap-5 xl:grid-cols-[minmax(0,1.8fr)_minmax(0,1fr)]">
    <UCard :ui="{ body: 'p-0 sm:p-0' }">
      <template #header>
        <div class="flex items-center justify-between gap-3">
          <h2 class="font-semibold text-highlighted">集群节点</h2>
          <UButton color="primary" variant="ghost" size="sm" trailing-icon="i-lucide-arrow-right" :to="{ name: 'nodes' }">全部节点</UButton>
        </div>
      </template>

      <div v-if="loading" class="space-y-4 p-5"><USkeleton v-for="index in 3" :key="index" class="h-7 w-full" /></div>
      <div v-else-if="error" class="px-5 py-8 text-sm text-muted">节点列表暂不可用。</div>
      <EmptyState v-else-if="!nodes.length" title="暂无节点" icon="i-lucide-server" />
      <ul v-else class="divide-y divide-default">
        <li v-for="node in nodes.slice(0, 5)" :key="node.name">
          <RouterLink :to="{ name: 'status', query: { nodename: node.name } }" class="group flex items-center gap-3 px-5 py-3.5 hover:bg-muted">
            <span class="grid size-9 shrink-0 place-items-center rounded-lg bg-slate-100 text-slate-600"><UIcon name="i-lucide-server" class="size-4" /></span>
            <span class="min-w-0 flex-1">
              <span class="block truncate text-sm font-medium text-highlighted">{{ node.name }}</span>
              <span class="block truncate font-mono text-xs text-muted">{{ node.addr }}</span>
            </span>
            <StatusBadge :status="node.st" />
            <UIcon name="i-lucide-chevron-right" class="size-4 shrink-0 text-muted group-hover:text-primary" />
          </RouterLink>
        </li>
      </ul>
    </UCard>

    <UCard :ui="{ body: 'p-2 sm:p-2' }">
      <template #header>
        <h2 class="font-semibold text-highlighted">常用入口</h2>
      </template>
      <RouterLink v-for="link in links" :key="link.route" :to="{ name: link.route }" class="group flex items-center gap-3 rounded-lg px-3 py-3 hover:bg-muted">
        <span class="grid size-9 shrink-0 place-items-center rounded-lg bg-blue-50 text-blue-600"><UIcon :name="link.icon" class="size-4" /></span>
        <span class="min-w-0 flex-1">
          <span class="block text-sm font-medium text-highlighted">{{ link.label }}</span>
          <span class="mt-0.5 block text-xs text-muted">{{ link.description }}</span>
        </span>
        <UIcon name="i-lucide-chevron-right" class="size-4 text-muted group-hover:text-primary" />
      </RouterLink>
    </UCard>
  </div>
</template>
