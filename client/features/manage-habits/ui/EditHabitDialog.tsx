import type { Habit } from '@/common/schemas'
import { toLocalDay } from '@/common/utils'
import { Button, Dialog } from '@/client/shared/ui'
import { useChangeHabit } from '../api/use-manage-habits'
import { DeleteHabit } from './DeleteHabit'
import styles from './EditHabitDialog.module.scss'
import { HabitForm } from './HabitForm'

interface EditHabitDialogProps {
  habit: Habit
  isOpen: boolean
  onClose: () => void
}

export function EditHabitDialog({ habit, isOpen, onClose }: EditHabitDialogProps) {
  const change = useChangeHabit(habit.id)
  const close = () => {
    change.reset()
    onClose()
  }
  return (
    <Dialog isOpen={isOpen} title="Привычка" onClose={close}>
      <HabitForm
        initial={habit}
        submitLabel="Сохранить"
        isPending={change.isPending}
        error={change.error?.message ?? null}
        onSubmit={(fields) => change.mutate(fields, { onSuccess: close })}
      />
      <div className={styles.more}>
        <p>Привычка в архиве исчезает с сегодняшнего дня, её история остаётся.</p>
        <Button
          variant="secondary"
          disabled={change.isPending}
          onClick={() =>
            change.mutate({ archivedOn: toLocalDay(new Date()) }, { onSuccess: close })
          }
        >
          Убрать в архив
        </Button>
        <DeleteHabit id={habit.id} onDeleted={close} />
      </div>
    </Dialog>
  )
}
