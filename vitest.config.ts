import { fileURLToPath } from 'node:url'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

const fromRoot = (path: string) => fileURLToPath(new URL(path, import.meta.url))

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': fromRoot('.'),
      // Вне сборки Next.js пакет намеренно бросает ошибку.
      'server-only': fromRoot('./node_modules/server-only/empty.js'),
    },
  },
  test: {
    include: ['{app,client,server,common,tests/api}/**/*.test.{ts,tsx}'],
    env: { DATABASE_PATH: ':memory:', DEMO_LOGIN: 'true' },
  },
})
