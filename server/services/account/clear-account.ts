import { clearAccountData } from '@/server/repositories/accounts'

export function clearAccount(userId: number): void {
  clearAccountData(userId)
}
