import { useState } from 'react'
import type { Habit } from '@/common/schemas'
import { formatDayMonth } from '@/client/shared/lib'
import { Button, Dialog, ErrorMessage } from '@/client/shared/ui'
import { useChangeHabit } from '../api/use-manage-habits'
import { DeleteHabit } from './DeleteHabit'
import styles from './HabitArchiveButton.module.scss'

function ArchivedHabit({ habit }: { habit: Habit }) {
  const change = useChangeHabit(habit.id)
  return (
    <li className={styles.habit}>
      <div className={styles.name}>
        <strong>{habit.title}</strong>
        {habit.archivedOn && <p>В архиве с {formatDayMonth(habit.archivedOn)}</p>}
      </div>
      <Button
        variant="secondary"
        disabled={change.isPending}
        onClick={() => change.mutate({ archivedOn: null })}
      >
        Вернуть
      </Button>
      <DeleteHabit id={habit.id} />
      {change.isError && <ErrorMessage message={change.error.message} />}
    </li>
  )
}

export function HabitArchiveButton({ habits }: { habits: Habit[] }) {
  const [isOpen, setIsOpen] = useState(false)
  const archived = habits.filter(({ archivedOn }) => archivedOn !== null)
  return (
    <>
      {(archived.length > 0 || isOpen) && (
        <Button variant="quiet" onClick={() => setIsOpen(true)}>
          Архив: {archived.length}
        </Button>
      )}
      <Dialog isOpen={isOpen} title="Архив привычек" onClose={() => setIsOpen(false)}>
        {archived.length > 0 ? (
          <ul className={styles.list}>
            {archived.map((habit) => (
              <ArchivedHabit key={habit.id} habit={habit} />
            ))}
          </ul>
        ) : (
          <p>В архиве пусто.</p>
        )}
        <div className={styles.close}>
          <Button onClick={() => setIsOpen(false)}>Закрыть</Button>
        </div>
      </Dialog>
    </>
  )
}
