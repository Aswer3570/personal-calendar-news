import { useQuery } from '@tanstack/react-query'
import { useSelectedDay } from '@/client/features/select-day'
import { getAffirmation, getHoroscope } from '@/client/entities/horoscope'
import { getZodiacIndex, getZodiacSign } from '@/client/entities/profile'
import { userStateQuery } from '@/client/shared/api'
import { formatDayMonth } from '@/client/shared/lib'
import { Skeleton, SmoothContent, Tile } from '@/client/shared/ui'
import styles from './Horoscope.module.scss'

export function Horoscope() {
  const { day } = useSelectedDay()
  const { data, isPending } = useQuery(userStateQuery)
  const sign = data?.profile ? getZodiacSign(data.profile.birthDate) : null

  return (
    <Tile title="Установка и гороскоп" note="Для развлечения" kind="sunset">
      <SmoothContent contentKey={`${day} ${sign}`}>
        <div>
          <h3 className={styles.label}>Установка на {formatDayMonth(day)}</h3>
          <p className={styles.affirmation}>{getAffirmation(day)}</p>
        </div>
        {isPending ? (
          <Skeleton label="Загружаем гороскоп" height={96} />
        ) : sign ? (
          <div>
            <h3 className={styles.label}>{sign}</h3>
            <p>{getHoroscope(day, getZodiacIndex(sign))}</p>
          </div>
        ) : (
          <p>Чтобы увидеть гороскоп, укажите в профиле дату рождения.</p>
        )}
      </SmoothContent>
    </Tile>
  )
}
