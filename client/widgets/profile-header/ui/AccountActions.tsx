import { useQuery } from '@tanstack/react-query'
import { ClearAccountButton } from '@/client/features/clear-account'
import { LogoutButton } from '@/client/features/logout'
import { userStateQuery } from '@/client/shared/api'
import styles from './AccountActions.module.scss'

export function AccountActions({ onLogout }: { onLogout: () => void }) {
  const { data } = useQuery(userStateQuery)
  if (!data) return null
  return (
    <div className={styles.actions}>
      <ClearAccountButton isAvailable={data.profile !== null} />
      <LogoutButton onSuccess={onLogout} />
    </div>
  )
}
