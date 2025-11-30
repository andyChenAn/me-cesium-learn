import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

// https://vite.dev/config/
export default defineConfig({
  plugins: [vue()],
  server : {
    host : '0.0.0.0',
    proxy : {
      '/aa/': {
        target : 'http://10.44.52.201:28087/',
        rewrite: path => path.replace(/^\/aa/, '')
      },
  }
  }
})
