import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import type { Habit } from '@/common/schemas'
import {
  AddHabitButton,
  EditHabitDialog,
  HabitArchiveButton,
} from '@/client/features/manage-habits'
import { HabitCheckbox } from '@/client/features/mark-habit'
import { useSelectedDay } from '@/client/features/select-day'
import { HabitHistory, isHabitActive } from '@/client/entities/habit'
import { userStateQuery } from '@/client/shared/api'
import { formatDayMonth } from '@/client/shared/lib'
import { ErrorMessage, IconButton, Skeleton, SmoothContent, Tile } from '@/client/shared/ui'
import styles from './Habits.module.scss'

function HabitList({ habits }: { habits: Habit[] }) {
  const { day, today } = useSelectedDay()
  const visible = habits.filter((habit) => isHabitActive(habit, day))
  const isFuture = day > today
  // Окно живёт вне списка: после архивации и удаления строка исчезает, а окно ещё закрывается.
  const [edited, setEdited] = useState<Habit | null>(null)
  const [isEditing, setIsEditing] = useState(false)
  const edit = (habit: Habit) => {
    setEdited(habit)
    setIsEditing(true)
  }
  return (
    <>
      <SmoothContent>
        {isFuture && visible.length > 0 && (
          <p className={styles.note}>Отметить можно будет, когда этот день наступит.</p>
        )}
        {visible.length === 0 && (
          <p>
            {habits.length === 0
              ? 'Добавьте первую привычку и отмечайте её каждый день.'
              : 'В этот день нет активных привычек.'}
          </p>
        )}
        <ul className={styles.list}>
          {visible.map((habit) => (
            <li key={habit.id} className={styles.habit}>
              <div className={styles.row}>
                <div className={styles.mark}>
                  {/* key сбрасывает ошибку прошлого дня. */}
                  <HabitCheckbox key={day} habit={habit} day={day} disabled={isFuture} />
                </div>
                {habit.archivedOn ? (
                  <span className={styles.note}>В архиве</span>
                ) : (
                  <IconButton
                    icon="edit"
                    label={`Изменить привычку «${habit.title}»`}
                    onClick={() => edit(habit)}
                  />
                )}
              </div>
              {!habit.archivedOn && <HabitHistory habit={habit} today={today} selectedDay={day} />}
            </li>
          ))}
        </ul>
      </SmoothContent>
      <div className={styles.actions}>
        <AddHabitButton />
        <HabitArchiveButton habits={habits} />
      </div>
      {edited && (
        <EditHabitDialog
          key={edited.id}
          habit={edited}
          isOpen={isEditing}
          onClose={() => setIsEditing(false)}
        />
      )}
    </>
  )
}

export function Habits() {
  const { day, today } = useSelectedDay()
  const state = useQuery(userStateQuery)
  return (
    <Tile
      title="Привычки"
      note={day === today ? 'Отметки за сегодня' : `Отметки за ${formatDayMonth(day)}`}
    >
      {state.data ? (
        <HabitList habits={state.data.habits} />
      ) : state.isError ? (
        <ErrorMessage message={state.error.message} onRetry={() => void state.refetch()} />
      ) : (
        <Skeleton label="Загружаем привычки" height={240} />
      )}
    </Tile>
  )
}
