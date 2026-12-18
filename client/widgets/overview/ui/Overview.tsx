import { useQuery } from '@tanstack/react-query'
import { useSelectedDay } from '@/client/features/select-day'
import { getDayProgress } from '@/client/entities/habit'
import { userStateQuery } from '@/client/shared/api'
import { formatDayMonth, formatWeekdayDayMonth, plural } from '@/client/shared/lib'
import { Skeleton } from '@/client/shared/ui'
import { getBestStreak, getMonthResult } from '../lib/overview-stats'
import styles from './Overview.module.scss'
import { StatCard } from './StatCard'

export function Overview() {
  const { day, today } = useSelectedDay()
  const { data, isPending } = useQuery(userStateQuery)
  const habits = data?.habits ?? []
  const progress = getDayProgress(habits, day)
  const streak = getBestStreak(habits, today)
  const month = getMonthResult(habits, today)

  return (
    <section className={styles.overview} aria-label="Сводка дня">
      <div className={styles.heading}>
        <h1 className={styles.title}>{formatWeekdayDayMonth(day)}</h1>
        {day === today && <span className={styles.today}>Сегодня</span>}
      </div>
      {isPending ? (
        <Skeleton label="Загружаем сводку" height={132} />
      ) : (
        <div className={styles.cards}>
          <StatCard
            label="Выполнено"
            icon="check"
            tone="blue"
            value={
              <>
                {progress.done} <small>из {progress.total}</small>
              </>
            }
            note={day === today ? 'привычек сегодня' : `привычек ${formatDayMonth(day)}`}
          />
          <StatCard
            label="Лучшая серия"
            icon="flame"
            tone="orange"
            value={
              <>
                {streak?.days ?? 0}{' '}
                <small>{plural(streak?.days ?? 0, 'день', 'дня', 'дней')}</small>
              </>
            }
            note={streak?.title ?? 'начните с сегодняшней отметки'}
          />
          <StatCard
            label="За 30 дней"
            icon="chart"
            tone="violet"
            value={month.percent === null ? '—' : `${month.percent}%`}
            note={
              month.total === 0 ? 'отметок пока нет' : `${month.done} из ${month.total} отметок`
            }
          />
        </div>
      )}
    </section>
  )
}
