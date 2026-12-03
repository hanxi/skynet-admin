import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import ui from '@nuxt/ui/vite'

const backend = 'http://127.0.0.1:2788'

export default defineConfig({
  plugins: [
    vue(),
    ui({
      colorMode: false,
      icon: { clientBundle: { scan: true } },
      ui: { colors: { primary: 'blue', neutral: 'slate' } }
    })
  ],
  build: { assetsDir: 'static' },
  server: {
    proxy: {
      '/user': backend,
      '/cluster': backend
    }
  }
})
