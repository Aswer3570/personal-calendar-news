import { useState } from 'react'
import { Button, ErrorMessage } from '@/client/shared/ui'
import { useDeleteHabit } from '../api/use-manage-habits'
import styles from './DeleteHabit.module.scss'

interface DeleteHabitProps {
  id: string
  onDeleted?: () => void
}

export function DeleteHabit({ id, onDeleted }: DeleteHabitProps) {
  const [isConfirming, setIsConfirming] = useState(false)
  const remove = useDeleteHabit(id)

  if (!isConfirming) {
    return (
      <Button variant="quiet" onClick={() => setIsConfirming(true)}>
        Удалить навсегда
      </Button>
    )
  }
  return (
    <div className={styles.confirm}>
      <p>Вся история этой привычки удалится. Вернуть её нельзя.</p>
      {remove.isError && <ErrorMessage message={remove.error.message} />}
      <div className={styles.actions}>
        <Button
          variant="danger"
          disabled={remove.isPending}
          onClick={() => remove.mutate(undefined, { onSuccess: onDeleted })}
        >
          Удалить с историей
        </Button>
        <Button autoFocus variant="secondary" onClick={() => setIsConfirming(false)}>
          Оставить
        </Button>
      </div>
    </div>
  )
}
