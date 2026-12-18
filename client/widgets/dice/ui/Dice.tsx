import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { DICE_HISTORY_LENGTH } from '@/common/constants'
import type { DiceRoll } from '@/common/schemas'
import type { Day } from '@/common/types'
import { useRollDice } from '@/client/features/roll-dice'
import { useSelectedDay } from '@/client/features/select-day'
import { DieFace } from '@/client/entities/die'
import { userStateQuery } from '@/client/shared/api'
import { formatDayMonth } from '@/client/shared/lib'
import { Button, ErrorMessage, Skeleton, SmoothContent, Tile } from '@/client/shared/ui'
import styles from './Dice.module.scss'
import { DiceDialog } from './DiceDialog'

function DayRolls({ day, rolls }: { day: Day; rolls: DiceRoll[] }) {
  const request = useRollDice()
  const [isOpen, setIsOpen] = useState(false)
  const last = rolls.at(-1)
  const roll = () => request.mutate({ day })
  const open = () => {
    setIsOpen(true)
    roll()
  }
  return (
    <>
      <div className={styles.table}>
        {last ? (
          <DieFace value={last.value} size={88} />
        ) : (
          <p>Бросков на {formatDayMonth(day)} ещё не было.</p>
        )}
        <Button disabled={request.isPending} onClick={open}>
          Бросить кубик
        </Button>
      </div>
      {rolls.length > 1 && (
        <ol className={styles.history} aria-label="Последние броски, сначала новые">
          {rolls.toReversed().map(({ id, value }) => (
            <li key={id}>
              <DieFace value={value} size={24} />
            </li>
          ))}
        </ol>
      )}
      <DiceDialog
        isOpen={isOpen}
        roll={request.data}
        isPending={request.isPending}
        error={request.error?.message ?? null}
        onRoll={roll}
        onClose={() => setIsOpen(false)}
      />
    </>
  )
}

export function Dice() {
  const { day } = useSelectedDay()
  const state = useQuery(userStateQuery)
  return (
    <Tile title="Кубик" note="Для развлечения">
      <SmoothContent contentKey={state.data ? day : state.status}>
        {state.data ? (
          <DayRolls
            day={day}
            rolls={state.data.dice.filter((roll) => roll.day === day).slice(-DICE_HISTORY_LENGTH)}
          />
        ) : state.isError ? (
          <ErrorMessage message={state.error.message} onRetry={() => void state.refetch()} />
        ) : (
          <Skeleton label="Загружаем броски" height={194} />
        )}
      </SmoothContent>
      <p className={styles.rule}>
        Бросать можно сколько угодно. Видны последние {DICE_HISTORY_LENGTH} бросков дня.
      </p>
    </Tile>
  )
}
