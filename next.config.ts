import type { NextConfig } from 'next'

const config: NextConfig = {
  output: process.env.BUILD_STANDALONE === 'true' ? 'standalone' : undefined,
  // Рядом с проектом может лежать чужой lock-файл, тогда Next.js неверно определит корень.
  outputFileTracingRoot: process.cwd(),
  turbopack: { root: process.cwd() },
  serverExternalPackages: ['better-sqlite3'],
}

export default config
