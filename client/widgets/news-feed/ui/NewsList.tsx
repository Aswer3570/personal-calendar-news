import { useEffect, useMemo, useRef, useState } from 'react'
import type { News, NewsFeedback, NewsItem, Profile } from '@/common/schemas'
import type { Day } from '@/common/types'
import { rankNews } from '@/client/features/personalize-news'
import { useRateNews, type RatedArticle } from '@/client/features/rate-news'
import { useSmoothList } from '@/client/shared/lib'
import { Button, ErrorMessage, IconButton } from '@/client/shared/ui'
import styles from './NewsList.module.scss'
import { RankedNewsCard } from './RankedNewsCard'
import { SelectionDialog } from './SelectionDialog'

const PAGE_SIZE = 11

interface NewsListProps {
  news: News
  /** Время загрузки: свежесть не должна переставлять новости, пока их читают. */
  loadedAt: number
  profile: Profile | null
  feedback: NewsFeedback[]
  today: Day
  isSelectionOpen: boolean
  onSelectionClose: () => void
}

interface HiddenArticle {
  article: RatedArticle
  /** Новость, стоявшая следом: на неё уходит фокус, когда сообщение закрыто. */
  nextId: string | undefined
}

const getNewsId = (item: HTMLElement) => item.dataset.news

const toArticle = ({ id, sourceId, title, topics }: NewsItem): RatedArticle => ({
  articleId: id,
  sourceId,
  title,
  topics,
})

export function NewsList(props: NewsListProps) {
  const { news, loadedAt, profile, feedback, today, isSelectionOpen, onSelectionClose } = props
  const [limit, setLimit] = useState(PAGE_SIZE)
  const [lastHidden, setLastHidden] = useState<HiddenArticle | null>(null)
  const listRef = useRef<HTMLUListElement>(null)
  const undoRef = useRef<HTMLButtonElement>(null)
  const restoredId = useRef<string | null>(null)
  const { rate, error } = useRateNews()
  useSmoothList(listRef, getNewsId)
  const ranked = useMemo(
    () => rankNews(news.items, { profile, feedback, today, now: loadedAt }),
    [news.items, profile, feedback, today, loadedAt],
  )
  const verdicts = new Map(feedback.map(({ articleId, verdict }) => [articleId, verdict]))
  const isUndoVisible = lastHidden !== null && verdicts.get(lastHidden.article.articleId) === 'down'

  const focusNews = (id: string | undefined) => {
    const link = listRef.current?.querySelector<HTMLElement>(`[data-news="${id}"] a`)
    link?.focus()
    return Boolean(link)
  }

  // Скрытая карточка уносит фокус с собой, без этого клавиатура начинала бы с верха страницы.
  useEffect(() => {
    if (isUndoVisible) undoRef.current?.focus({ preventScroll: true })
  }, [isUndoVisible, lastHidden])

  useEffect(() => {
    if (restoredId.current && focusNews(restoredId.current)) restoredId.current = null
  }, [ranked])

  const undoHiding = ({ article }: HiddenArticle) => {
    restoredId.current = article.articleId
    rate(article, { verdict: 'none' })
  }
  const dismissUndo = ({ nextId }: HiddenArticle) => {
    setLastHidden(null)
    focusNews(nextId)
  }

  const rateItem = (item: NewsItem, verdict: NewsFeedback['verdict']) => {
    rate(toArticle(item), { verdict })
    if (verdict !== 'down') return
    const index = ranked.findIndex((news) => news.item.id === item.id)
    setLastHidden({ article: toArticle(item), nextId: ranked[index + 1]?.item.id })
  }

  return (
    <>
      {error && <ErrorMessage message={`Отметка не сохранилась. ${error.message}`} />}
      {ranked.length === 0 && (
        <p>
          {news.items.length === 0
            ? 'В лентах пока нет новостей. Загляните позже.'
            : 'Все новости скрыты. Вернуть их можно в «Как собрана подборка».'}
        </p>
      )}
      <ul ref={listRef} className={styles.list}>
        {ranked.slice(0, limit).map((item, index) => (
          <li
            key={item.item.id}
            data-news={item.item.id}
            className={index === 0 ? styles.lead : undefined}
          >
            <RankedNewsCard
              news={item}
              profile={profile}
              verdict={verdicts.get(item.item.id) ?? 'none'}
              today={today}
              isLead={index === 0}
              onRate={(verdict) => rateItem(item.item, verdict)}
              onOpen={() => rate(toArticle(item.item), { opened: true })}
            />
          </li>
        ))}
      </ul>
      {limit < ranked.length && (
        <div>
          <Button variant="secondary" onClick={() => setLimit(limit + PAGE_SIZE - 1)}>
            Показать ещё
          </Button>
        </div>
      )}
      <div className={styles.undo} role="status">
        {isUndoVisible && (
          <div className={styles.bar}>
            <p>Новость скрыта, похожие опустились.</p>
            <div className={styles.undoActions}>
              <Button ref={undoRef} variant="light" onClick={() => undoHiding(lastHidden)}>
                Отменить
              </Button>
              <IconButton
                icon="close"
                label="Закрыть сообщение"
                onClick={() => dismissUndo(lastHidden)}
              />
            </div>
          </div>
        )}
      </div>
      <SelectionDialog
        isOpen={isSelectionOpen}
        profile={profile}
        feedback={feedback}
        ranked={ranked}
        sources={news.sources}
        today={today}
        onRestore={(article) => rate(article, { verdict: 'none' })}
        onClose={onSelectionClose}
      />
    </>
  )
}
