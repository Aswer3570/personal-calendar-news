import { useState } from 'react'
import { toLocalDay } from '@/common/utils'
import { Button, Dialog, Icon } from '@/client/shared/ui'
import { useCreateHabit } from '../api/use-manage-habits'
import { HabitForm } from './HabitForm'

export function AddHabitButton() {
  const [isOpen, setIsOpen] = useState(false)
  const create = useCreateHabit()
  const close = () => {
    create.reset()
    setIsOpen(false)
  }
  return (
    <>
      <Button onClick={() => setIsOpen(true)}>
        <Icon name="plus" size={18} />
        Добавить привычку
      </Button>
      <Dialog isOpen={isOpen} title="Новая привычка" onClose={close}>
        <HabitForm
          submitLabel="Добавить"
          isPending={create.isPending}
          error={create.error?.message ?? null}
          onSubmit={(fields) =>
            create.mutate({ ...fields, createdOn: toLocalDay(new Date()) }, { onSuccess: close })
          }
        />
      </Dialog>
    </>
  )
}
