<script setup lang="ts">
import { reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import BrandMark from '../components/BrandMark.vue'
import { sessionMessage, signIn } from '../session'
import { loginDestination } from '../router'
import { errorMessage } from '../presentation'

const route = useRoute()
const router = useRouter()
const credentials = reactive({ username: '', password: '' })
const showPassword = ref(false)
const pending = ref(false)
const error = ref('')

async function submit() {
  if (pending.value) return
  pending.value = true
  error.value = ''
  sessionMessage.value = ''
  try {
    await signIn(credentials.username.trim(), credentials.password)
    await router.replace(loginDestination(route.query.redirect))
  } catch (failure) {
    error.value = errorMessage(failure)
  } finally {
    pending.value = false
  }
}
</script>

<template>
  <main class="grid min-h-screen lg:grid-cols-[minmax(0,1fr)_minmax(0,0.85fr)]">
    <div class="flex flex-col bg-white px-6 py-7 sm:px-10 lg:px-14">
      <div class="flex items-center gap-3">
        <BrandMark />
        <span class="font-semibold tracking-tight text-highlighted">Skynet Admin</span>
      </div>

      <div class="mx-auto flex w-full max-w-[360px] flex-1 flex-col justify-center py-12">
        <h1 class="text-3xl font-semibold tracking-tight text-highlighted">登录控制台</h1>
        <p class="mt-2 text-sm text-muted">使用管理账户访问 Skynet 集群。</p>

        <UAlert v-if="error || sessionMessage" class="mt-6" color="error" variant="subtle" icon="i-lucide-circle-alert" :title="error || sessionMessage" />
        <UForm :state="credentials" class="mt-7 space-y-5" @submit="submit">
          <UFormField label="用户名" name="username" required>
            <UInput v-model="credentials.username" placeholder="输入用户名" autocomplete="username" required size="lg" class="w-full" />
          </UFormField>
          <UFormField label="密码" name="password" required>
            <UInput v-model="credentials.password" placeholder="输入密码" :type="showPassword ? 'text' : 'password'" autocomplete="current-password" required size="lg" class="w-full">
              <template #trailing>
                <UButton
                  color="neutral" variant="ghost" size="xs" type="button"
                  :icon="showPassword ? 'i-lucide-eye-off' : 'i-lucide-eye'"
                  :aria-label="showPassword ? '隐藏密码' : '显示密码'"
                  @click="showPassword = !showPassword"
                />
              </template>
            </UInput>
          </UFormField>
          <UButton type="submit" size="lg" block :loading="pending" :disabled="!credentials.username.trim() || !credentials.password">登录</UButton>
        </UForm>
      </div>
    </div>

    <div
      class="relative isolate hidden items-center justify-center overflow-hidden bg-[#edf4ff] lg:flex"
      style="background-image: radial-gradient(#b6cef2 1px, transparent 1px); background-size: 22px 22px"
      aria-hidden="true"
    >
      <div class="absolute inset-0 bg-radial-[ellipse_at_center] from-transparent to-[#edf4ff]" />
      <div class="relative grid size-[320px] place-items-center rounded-full border border-blue-200/80 bg-blue-100/40 xl:size-[380px]">
        <div class="absolute inset-[16%] rounded-full border border-blue-200 bg-blue-50/80" />
        <div class="absolute inset-[32%] rounded-full border border-blue-200 bg-white/70" />
        <span class="z-10 grid size-18 place-items-center rounded-[22px] bg-blue-600 text-white shadow-xl shadow-blue-600/25">
          <UIcon name="i-lucide-network" class="size-9" />
        </span>
        <span class="absolute left-[15%] top-[20%] grid size-11 place-items-center rounded-xl border border-blue-200 bg-white text-blue-600 shadow-sm"><UIcon name="i-lucide-server" class="size-5" /></span>
        <span class="absolute right-[7%] top-[31%] grid size-11 place-items-center rounded-xl border border-blue-200 bg-white text-blue-600 shadow-sm"><UIcon name="i-lucide-activity" class="size-5" /></span>
        <span class="absolute bottom-[12%] left-[38%] grid size-11 place-items-center rounded-xl border border-blue-200 bg-white text-blue-600 shadow-sm"><UIcon name="i-lucide-server" class="size-5" /></span>
      </div>
    </div>
  </main>
</template>
