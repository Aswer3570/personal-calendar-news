import { useQuery } from '@tanstack/react-query'
import { useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import type { TarotDraw } from '@/common/schemas'
import type { Day } from '@/common/types'
import { useDrawTarot } from '@/client/features/draw-tarot'
import { useSelectedDay } from '@/client/features/select-day'
import { CardBack, TarotCard } from '@/client/entities/tarot'
import { userStateQuery } from '@/client/shared/api'
import { formatDayMonth } from '@/client/shared/lib'
import { Button, ErrorMessage, Skeleton, SmoothContent, Tile } from '@/client/shared/ui'
import styles from './Tarot.module.scss'
import { TarotDialog } from './TarotDialog'

function DayCard({ day, draw }: { day: Day; draw: TarotDraw | undefined }) {
  const request = useDrawTarot()
  const [isOpen, setIsOpen] = useState(false)
  const cardRef = useRef<HTMLDivElement>(null)
  const drawCard = () => request.mutate({ day })
  const open = () => {
    setIsOpen(true)
    drawCard()
  }
  const close = () => {
    flushSync(() => setIsOpen(false))
    // Кнопка исчезла вместе с рубашкой, поэтому фокус переходит на карту.
    if (draw) cardRef.current?.focus()
  }
  return (
    <>
      <div ref={cardRef} tabIndex={-1}>
        {draw ? (
          <TarotCard draw={draw} />
        ) : (
          <div className={styles.invitation}>
            <CardBack />
            <div className={styles.text}>
              <p>Карта на {formatDayMonth(day)} ещё не открыта.</p>
              <Button disabled={request.isPending} onClick={open}>
                Вытянуть карту
              </Button>
            </div>
          </div>
        )}
      </div>
      <TarotDialog
        isOpen={isOpen}
        day={day}
        draw={draw}
        error={request.error?.message ?? null}
        onRetry={drawCard}
        onClose={close}
      />
    </>
  )
}

export function Tarot() {
  const { day } = useSelectedDay()
  const state = useQuery(userStateQuery)
  return (
    <Tile title="Карта Таро" note="Для развлечения">
      <SmoothContent contentKey={state.data ? day : state.status}>
        {state.data ? (
          <DayCard day={day} draw={state.data.tarot.find((draw) => draw.day === day)} />
        ) : state.isError ? (
          <ErrorMessage message={state.error.message} onRetry={() => void state.refetch()} />
        ) : (
          <Skeleton label="Загружаем карту" height={194} />
        )}
      </SmoothContent>
      <p className={styles.rule}>
        Одна карта на день. Перетянуть нельзя, иначе это была бы уже не карта дня.
      </p>
    </Tile>
  )
}
