import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
    proxy: {
      '/api': {
        target: 'http://localhost:5001',
        changeOrigin: true,
        secure: false,
      },
      '/uploads': {
        target: 'http://localhost:5001',
        changeOrigin: true,
        secure: false,
      },
      '/carousel': {
        target: 'http://localhost:5001',
        changeOrigin: true,
        secure: false,
      },
      '/favicon.png': {
        target: 'http://localhost:5001',
        changeOrigin: true,
        secure: false,
      },
      '/logo': {
        target: 'http://localhost:5001',
        changeOrigin: true,
        secure: false,
      },
      '/online-service-btn.png': {
        target: 'http://localhost:5001',
        changeOrigin: true,
        secure: false,
      },
    },
  },
  build: {
    outDir: 'dist',
    assetsDir: 'assets',
  },
})
