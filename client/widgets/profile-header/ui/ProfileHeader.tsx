import { useQuery } from '@tanstack/react-query'
import { EditProfileButton } from '@/client/features/edit-profile'
import { useSelectedDay } from '@/client/features/select-day'
import { ProfileSummary } from '@/client/entities/profile'
import { userStateQuery } from '@/client/shared/api'
import { ErrorMessage, Skeleton } from '@/client/shared/ui'
import styles from './ProfileHeader.module.scss'

export function ProfileHeader() {
  const { today } = useSelectedDay()
  const state = useQuery(userStateQuery)

  if (state.isError) {
    return <ErrorMessage message={state.error.message} onRetry={() => void state.refetch()} />
  }
  if (!state.data) return <Skeleton label="Загружаем профиль" height={128} />

  const { profile } = state.data
  return (
    <header className={styles.header}>
      {profile ? (
        <ProfileSummary
          profile={profile}
          today={today}
          action={<EditProfileButton profile={profile} />}
        />
      ) : (
        <p>Профиль пока не заполнен.</p>
      )}
    </header>
  )
}
