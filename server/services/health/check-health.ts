import { pingDatabase } from '@/server/repositories/health'

export function checkHealth(): void {
  pingDatabase()
}
