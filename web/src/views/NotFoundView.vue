<template>
  <main class="grid min-h-screen place-items-center px-4">
    <UCard class="w-full max-w-sm text-center">
      <h1 class="text-xl font-semibold text-highlighted">页面未找到</h1>
      <p class="mt-2 text-sm text-muted">请检查地址，或返回集群概览。</p>
      <UButton class="mt-5" :to="{ name: 'dashboard' }" icon="i-lucide-arrow-left">返回首页</UButton>
    </UCard>
  </main>
</template>
