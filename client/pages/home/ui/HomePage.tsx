'use client'

import { useQuery } from '@tanstack/react-query'
import { useRouter } from 'next/navigation'
import { useEffect } from 'react'
import { Calendar } from '@/client/widgets/calendar'
import { Dice } from '@/client/widgets/dice'
import { Habits } from '@/client/widgets/habits'
import { Horoscope } from '@/client/widgets/horoscope'
import { NewsFeed } from '@/client/widgets/news-feed'
import { Overview, WeekChart } from '@/client/widgets/overview'
import { AccountActions, ProfileHeader, Welcome } from '@/client/widgets/profile-header'
import { Tarot } from '@/client/widgets/tarot'
import { SelectedDayProvider } from '@/client/features/select-day'
import { ApiError, userStateQuery } from '@/client/shared/api'
import { useMediaQuery, useToday } from '@/client/shared/lib'
import { Skeleton } from '@/client/shared/ui'
import styles from './HomePage.module.scss'

export function HomePage() {
  const router = useRouter()
  const today = useToday()
  const isPhone = useMediaQuery('(width < 640px)')
  const { error } = useQuery(userStateQuery)
  const isLoggedOut = error instanceof ApiError && error.code === 'unauthorized'

  useEffect(() => {
    if (isLoggedOut) router.replace('/login')
  }, [isLoggedOut, router])

  if (isLoggedOut) return null
  if (!today) {
    return (
      <main className={styles.loading}>
        <Skeleton label="Загружаем страницу" height={480} />
      </main>
    )
  }
  return (
    <SelectedDayProvider today={today}>
      <main className={styles.page}>
        <div className={styles.sidebar}>
          <ProfileHeader />
          <Calendar isCompact={isPhone} />
          <AccountActions onLogout={() => router.replace('/login')} />
        </div>
        <div className={styles.day}>
          <Overview />
          <div>
            <Welcome />
            <div className={styles.habits}>
              <Habits />
              <WeekChart />
            </div>
          </div>
        </div>
        <div className={styles.fun}>
          <Horoscope />
          <Tarot />
          <Dice />
        </div>
        <div className={styles.news}>
          <NewsFeed />
        </div>
      </main>
    </SelectedDayProvider>
  )
}
