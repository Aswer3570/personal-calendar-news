import type { ReactNode } from 'react'
import type { Profile } from '@/common/schemas'
import type { Day } from '@/common/types'
import { calculateAge } from '@/common/utils'
import { plural } from '@/client/shared/lib'
import { TOPIC_NAMES } from '../lib/topic-names'
import { getZodiacSign } from '../lib/zodiac'
import styles from './ProfileSummary.module.scss'

interface ProfileSummaryProps {
  profile: Profile
  today: Day
  /** Стоит справа от имени. */
  action?: ReactNode
}

export function ProfileSummary({ profile, today, action }: ProfileSummaryProps) {
  const age = calculateAge(profile.birthDate, today)
  const name = profile.name ?? 'Мой кабинет'
  return (
    <div className={styles.summary}>
      <div className={styles.person}>
        <span className={styles.avatar} aria-hidden="true">
          {[...name][0]?.toUpperCase()}
        </span>
        <div className={styles.text}>
          <h2 className={styles.name}>{name}</h2>
          <p className={styles.hint}>
            {age} {plural(age, 'год', 'года', 'лет')}, {getZodiacSign(profile.birthDate)}
          </p>
        </div>
        {action}
      </div>
      {profile.interests.length > 0 ? (
        <ul className={styles.topics} aria-label="Интересы">
          {profile.interests.map((topic) => (
            <li key={topic}>{TOPIC_NAMES[topic]}</li>
          ))}
        </ul>
      ) : (
        <p className={styles.hint}>Интересы не выбраны</p>
      )}
    </div>
  )
}
