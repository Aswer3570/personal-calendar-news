import { useQuery } from '@tanstack/react-query'
import { useSelectedDay } from '@/client/features/select-day'
import { userStateQuery } from '@/client/shared/api'
import { formatDayMonth, formatWeekdayShort } from '@/client/shared/lib'
import { Skeleton, Tile } from '@/client/shared/ui'
import { getWeekShares } from '../lib/overview-stats'
import styles from './WeekChart.module.scss'

export function WeekChart() {
  const { day: selected, today } = useSelectedDay()
  const { data, isPending } = useQuery(userStateQuery)
  const shares = getWeekShares(data?.habits ?? [], selected)
  return (
    <Tile
      title="Неделя"
      note={
        selected === today
          ? 'Выполнено за последние 7 дней'
          : `Выполнено за 7 дней по ${formatDayMonth(selected)}`
      }
    >
      {isPending ? (
        <Skeleton label="Загружаем неделю" height={200} />
      ) : (
        <ol className={styles.chart} aria-label="Выполнено по дням">
          {shares.map(({ day, percent }, index) => (
            // Ключ по месту: при смене дня столбики плавно меняют высоту, а не создаются заново.
            <li key={index} className={day === selected ? styles.selected : undefined}>
              <span className={styles.percent}>{percent === null ? '–' : `${percent}%`}</span>
              <span className={styles.track} aria-hidden="true">
                <span className={styles.bar} style={{ height: `${percent ?? 0}%` }} />
              </span>
              <span className={styles.weekday}>{formatWeekdayShort(day)}</span>
            </li>
          ))}
        </ol>
      )}
    </Tile>
  )
}
