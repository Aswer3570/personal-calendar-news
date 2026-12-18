import { useQuery } from '@tanstack/react-query'
import { ProfileForm } from '@/client/features/edit-profile'
import { userStateQuery } from '@/client/shared/api'
import { SmoothContent, Tile } from '@/client/shared/ui'
import styles from './Welcome.module.scss'

export function Welcome() {
  const { data } = useQuery(userStateQuery)
  return (
    <SmoothContent>
      {data && !data.profile && (
        <div className={styles.welcome}>
          <Tile
            title="Расскажите о себе"
            note="По дате рождения посчитаем возраст и знак зодиака, по интересам подберём новости."
          >
            <ProfileForm profile={null} />
          </Tile>
        </div>
      )}
    </SmoothContent>
  )
}
