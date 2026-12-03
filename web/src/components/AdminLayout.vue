<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import type { DropdownMenuItem, NavigationMenuItem } from '@nuxt/ui'
import { useToast } from '@nuxt/ui/composables'
import BrandMark from './BrandMark.vue'
import { profile, signOut } from '../session'
import { loginLocation } from '../router'
import { errorMessage } from '../presentation'

const route = useRoute()
const router = useRouter()
const toast = useToast()
const sidebarCollapsed = ref(false)
const mobileOpen = ref(false)
const signingOut = ref(false)
const displayName = computed(() => profile.value?.name || profile.value?.username || '账户')

const navigation: NavigationMenuItem[] = [
  { label: '集群概览', icon: 'i-lucide-layout-dashboard', to: { name: 'dashboard' } },
  { label: '节点管理', icon: 'i-lucide-server', to: { name: 'nodes' } },
  { label: '节点状态', icon: 'i-lucide-activity', to: { name: 'status' } },
  { label: '用户管理', icon: 'i-lucide-users', to: { name: 'users' } }
]

const resources: NavigationMenuItem[] = [
  { label: 'Skynet Admin', to: 'https://github.com/hanxi/skynet-admin', target: '_blank', icon: 'i-lucide-github' },
  { label: 'Skynet', to: 'https://github.com/cloudwu/skynet', target: '_blank', icon: 'i-lucide-arrow-up-right' },
  { label: 'wlua', to: 'https://github.com/hanxi/wlua', target: '_blank', icon: 'i-lucide-arrow-up-right' },
  { label: 'wlua-demo', to: 'https://github.com/hanxi/wlua-demo', target: '_blank', icon: 'i-lucide-arrow-up-right' }
]

const accountItems: DropdownMenuItem[][] = [
  [{ label: '个人中心', icon: 'i-lucide-user-round', to: { name: 'profile' } }],
  [{ label: '退出登录', icon: 'i-lucide-log-out', onSelect: () => void handleLogout() }]
]

async function handleLogout() {
  if (signingOut.value) return
  signingOut.value = true
  try {
    const destination = loginLocation(route)
    await signOut()
    await router.replace(destination)
  } catch (error) {
    toast.add({ title: '退出失败', description: errorMessage(error), color: 'error' })
  } finally {
    signingOut.value = false
  }
}
</script>

<template>
  <div class="isolate min-h-screen md:flex">
    <aside
      class="sticky top-0 hidden h-screen shrink-0 flex-col border-r border-default bg-white md:flex"
      :class="sidebarCollapsed ? 'w-[72px]' : 'w-[228px]'"
      aria-label="侧边栏"
    >
      <RouterLink :to="{ name: 'dashboard' }" class="flex h-[68px] shrink-0 items-center gap-3 border-b border-default px-[17px]" aria-label="Skynet Admin 首页">
        <BrandMark />
        <span v-if="!sidebarCollapsed" class="font-semibold tracking-tight text-highlighted">Skynet Admin</span>
      </RouterLink>

      <div class="flex min-h-0 flex-1 flex-col overflow-y-auto px-3 py-6">
        <p v-if="!sidebarCollapsed" class="mb-2 px-2 text-xs font-medium text-muted">工作台</p>
        <UNavigationMenu :items="navigation" orientation="vertical" :collapsed="sidebarCollapsed" :tooltip="sidebarCollapsed" aria-label="主导航" />
        <div class="mt-auto pt-8">
          <p v-if="!sidebarCollapsed" class="mb-2 px-2 text-xs font-medium text-muted">项目资源</p>
          <UNavigationMenu :items="resources" orientation="vertical" :collapsed="sidebarCollapsed" :tooltip="sidebarCollapsed" aria-label="项目资源" />
        </div>
      </div>
    </aside>

    <div class="min-w-0 flex-1">
      <header class="sticky top-0 z-20 flex h-[68px] items-center justify-between gap-3 border-b border-default bg-white px-4 sm:px-6 lg:px-8">
        <div class="flex min-w-0 items-center gap-3">
          <UButton
            class="hidden md:inline-flex" color="neutral" variant="ghost"
            :icon="sidebarCollapsed ? 'i-lucide-panel-left-open' : 'i-lucide-panel-left-close'"
            :aria-label="sidebarCollapsed ? '展开侧栏' : '收起侧栏'"
            :aria-expanded="!sidebarCollapsed" @click="sidebarCollapsed = !sidebarCollapsed"
          />
          <UDrawer v-model:open="mobileOpen" direction="left" title="Skynet Admin" :handle="false">
            <UButton class="md:hidden" color="neutral" variant="ghost" icon="i-lucide-menu" aria-label="打开导航" />
            <template #body>
              <div class="w-[min(74vw,260px)] space-y-6">
                <UNavigationMenu :items="navigation" orientation="vertical" aria-label="主导航" @click="mobileOpen = false" />
                <UNavigationMenu :items="resources" orientation="vertical" aria-label="项目资源" />
              </div>
            </template>
          </UDrawer>
          <UBreadcrumb
            :items="[{ label: '工作台', to: { name: 'dashboard' } }, { label: String(route.meta.title) }]"
            class="min-w-0 text-sm"
          />
        </div>

        <UDropdownMenu :items="accountItems" :content="{ align: 'end' }">
          <UButton color="neutral" variant="ghost" aria-label="账户菜单" :loading="signingOut" class="shrink-0 gap-2">
            <UAvatar :src="profile?.avatar" :alt="displayName" size="xs" />
            <span class="hidden max-w-32 truncate sm:inline">{{ displayName }}</span>
            <UIcon name="i-lucide-chevron-down" class="size-4 text-muted" />
          </UButton>
        </UDropdownMenu>
      </header>

      <main class="mx-auto w-full max-w-[1440px] px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        <RouterView />
      </main>
    </div>
  </div>
</template>
