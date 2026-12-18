import { getDatabase } from '@/server/database'

export function pingDatabase(): void {
  getDatabase().prepare('SELECT 1 FROM users LIMIT 1').get()
}
