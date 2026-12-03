import { createRouter, createWebHashHistory } from 'vue-router'
import type { LocationQueryValue, RouteLocationNormalized } from 'vue-router'
import { onSessionExpired } from './api/client'
import { clearSession, restoreSession, sessionMessage } from './session'

export const router = createRouter({
  history: createWebHashHistory(),
  routes: [
    { path: '/login', name: 'login', component: () => import('./views/LoginView.vue'), meta: { title: '登录' } },
    {
      path: '/',
      component: () => import('./components/AdminLayout.vue'),
      children: [
        { path: '', redirect: '/dashboard' },
        { path: 'dashboard', name: 'dashboard', component: () => import('./views/DashboardView.vue'), meta: { title: '集群概览' } },
        { path: 'cluster', redirect: '/cluster/index' },
        { path: 'cluster/index', name: 'nodes', component: () => import('./views/NodesView.vue'), meta: { title: '节点管理' } },
        { path: 'cluster/status', name: 'status', component: () => import('./views/ServicesView.vue'), meta: { title: '节点状态' } },
        { path: 'user', redirect: '/user/index' },
        { path: 'user/index', name: 'users', component: () => import('./views/UsersView.vue'), meta: { title: '用户管理' } },
        { path: 'user/profile', name: 'profile', component: () => import('./views/ProfileView.vue'), meta: { title: '个人中心' } }
      ]
    },
    { path: '/404', name: 'not-found', component: () => import('./views/NotFoundView.vue'), meta: { title: '页面未找到' } },
    { path: '/:pathMatch(.*)*', redirect: '/404' }
  ],
  scrollBehavior: () => ({ top: 0 })
})

export function loginLocation(to: RouteLocationNormalized) {
  return { name: 'login', query: { redirect: to.fullPath } }
}

export function loginDestination(redirect: LocationQueryValue | LocationQueryValue[] | undefined) {
  if (typeof redirect === 'string' && redirect.startsWith('/') && !redirect.startsWith('//')) {
    const target = router.resolve(redirect)
    if (['dashboard', 'nodes', 'status', 'users', 'profile', 'not-found'].some(name => name === target.name)) {
      return target.fullPath
    }
  }
  return '/dashboard'
}

let verifying = 0

onSessionExpired(() => {
  clearSession()
  sessionMessage.value = '会话已过期，请重新登录'
  const current = router.currentRoute.value
  if (current.name && current.name !== 'login' && !verifying) void router.replace(loginLocation(current))
})

router.beforeEach(async to => {
  verifying++
  try {
    const authenticated = await restoreSession()
    if (to.name === 'login') return authenticated ? loginDestination(to.query.redirect) : true
    return authenticated || loginLocation(to)
  } catch (error) {
    sessionMessage.value = error instanceof Error ? error.message : '无法验证会话'
    return to.name === 'login' || loginLocation(to)
  } finally {
    verifying--
  }
})

router.afterEach((to, _from, failure) => {
  if (!failure) document.title = [to.meta.title, 'Skynet Admin'].filter(Boolean).join(' · ')
})
