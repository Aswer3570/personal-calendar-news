import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { defineConfig, devices } from '@playwright/test'

const PORT = 3100
const FEEDS_PORT = 3101

export default defineConfig({
  testDir: 'tests/e2e',
  // Демо-аккаунт один на базу, поэтому сценарии идут по очереди.
  workers: 1,
  fullyParallel: false,
  use: { baseURL: `http://localhost:${PORT}`, locale: 'ru-RU', trace: 'retain-on-failure' },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'] } },
    { name: 'phone', use: { ...devices['Pixel 7'] } },
  ],
  webServer: [
    {
      command: 'node tests/e2e/feed-server.ts',
      url: `http://localhost:${FEEDS_PORT}/`,
      env: { PORT: String(FEEDS_PORT) },
    },
    {
      command: `next build && next start -p ${PORT}`,
      url: `http://localhost:${PORT}/api/health`,
      timeout: 180_000,
      env: {
        DEMO_LOGIN: 'true',
        TEST_FEEDS_URL: `http://localhost:${FEEDS_PORT}`,
        DATABASE_PATH: join(tmpdir(), `personal-calendar-e2e-${Date.now()}.db`),
      },
    },
  ],
})
