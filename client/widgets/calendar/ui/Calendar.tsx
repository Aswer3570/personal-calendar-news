import { useQuery } from '@tanstack/react-query'
import { useRef, useState, type KeyboardEvent } from 'react'
import { flushSync } from 'react-dom'
import type { Day } from '@/common/types'
import { shiftDay } from '@/common/utils'
import { useSelectedDay } from '@/client/features/select-day'
import { userStateQuery } from '@/client/shared/api'
import { formatMonth } from '@/client/shared/lib'
import { Button, IconButton, Tile } from '@/client/shared/ui'
import { getPeriodDays, shiftPeriod } from '../lib/period'
import styles from './Calendar.module.scss'
import { DayButton } from './DayButton'

const WEEKDAYS = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс']
const ARROW_SHIFT: Record<string, number> = {
  ArrowLeft: -1,
  ArrowRight: 1,
  ArrowUp: -7,
  ArrowDown: 7,
}

interface CalendarProps {
  /** На телефоне по умолчанию видна только неделя. */
  isCompact: boolean
}

export function Calendar({ isCompact }: CalendarProps) {
  const { today, day: selected, select } = useSelectedDay()
  const { data } = useQuery(userStateQuery)
  const habits = data?.habits ?? []
  const [isExpanded, setIsExpanded] = useState(false)
  // Листание действует, пока не выбран другой день: тогда календарь сам показывает его.
  const [browsed, setBrowsed] = useState<{ anchor: Day; selected: Day } | null>(null)
  const daysRef = useRef<HTMLDivElement>(null)

  const anchor = browsed?.selected === selected ? browsed.anchor : selected
  const kind = isCompact && !isExpanded ? 'week' : 'month'
  const days = getPeriodDays(anchor, kind)
  const isSelectedVisible = days.includes(selected)

  const browse = (direction: -1 | 1) =>
    setBrowsed({ anchor: shiftPeriod(anchor, kind, direction), selected })

  const goTo = (day: Day) => {
    flushSync(() => {
      select(day)
      setBrowsed(null)
    })
    daysRef.current?.querySelector<HTMLElement>(`[data-day="${day}"]`)?.focus()
  }

  const moveByKey = (event: KeyboardEvent) => {
    const shift = ARROW_SHIFT[event.key]
    const focused = (event.target as HTMLElement).closest<HTMLElement>('[data-day]')?.dataset.day
    if (!shift || !focused) return
    event.preventDefault()
    goTo(shiftDay(focused, shift))
  }

  return (
    <Tile title="Календарь" kind="flat">
      <div className={styles.toolbar}>
        <p className={styles.month} aria-live="polite">
          {formatMonth(anchor)} {anchor.slice(0, 4)}
        </p>
        <IconButton
          icon="back"
          label={kind === 'week' ? 'Прошлая неделя' : 'Прошлый месяц'}
          onClick={() => browse(-1)}
        />
        <IconButton
          icon="forward"
          label={kind === 'week' ? 'Следующая неделя' : 'Следующий месяц'}
          onClick={() => browse(1)}
        />
      </div>

      <div className={styles.week} aria-hidden="true">
        {WEEKDAYS.map((name) => (
          <span key={name}>{name}</span>
        ))}
      </div>
      <div
        ref={daysRef}
        className={styles.days}
        role="group"
        aria-label="Выбор дня"
        onKeyDown={moveByKey}
      >
        {days.map((day, index) => (
          <DayButton
            key={day}
            day={day}
            habits={habits}
            isToday={day === today}
            isSelected={day === selected}
            isOutside={kind === 'month' && day.slice(0, 7) !== anchor.slice(0, 7)}
            isTabStop={isSelectedVisible ? day === selected : index === 0}
            onSelect={() => select(day)}
          />
        ))}
      </div>

      <div className={styles.footer}>
        {(selected !== today || !isSelectedVisible) && (
          <Button variant="secondary" onClick={() => goTo(today)}>
            Сегодня
          </Button>
        )}
        {isCompact && (
          <Button
            variant="quiet"
            aria-expanded={isExpanded}
            onClick={() => setIsExpanded(!isExpanded)}
          >
            {isExpanded ? 'Свернуть до недели' : 'Показать месяц'}
          </Button>
        )}
      </div>
    </Tile>
  )
}
