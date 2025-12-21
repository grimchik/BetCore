import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { nodePolyfills } from 'vite-plugin-node-polyfills'

export default defineConfig({
  plugins: [
    react(),
    nodePolyfills({
      // Включаем полифиллы для нужных нам объектов
      globals: {
        Buffer: true,
        global: true,
        process: true,
      },
      // Это автоматически разрулит протоколы node:
      protocolImports: true,
    }),
  ],
  // Это поможет Vite правильно обработать зависимости Anchor
  optimizeDeps: {
    esbuildOptions: {
      define: {
        global: 'globalThis',
      },
    },
  },
})