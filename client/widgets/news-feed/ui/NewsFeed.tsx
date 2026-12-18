import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { useSelectedDay } from '@/client/features/select-day'
import { newsQuery, userStateQuery } from '@/client/shared/api'
import { Button, ErrorMessage, Icon, Skeleton, Tile } from '@/client/shared/ui'
import styles from './NewsFeed.module.scss'
import { NewsList } from './NewsList'
import { SourcesNotice } from './SourcesNotice'

const NO_FEEDBACK: never[] = []

export function NewsFeed() {
  const { today } = useSelectedDay()
  const news = useQuery(newsQuery)
  const state = useQuery(userStateQuery)
  const [isSelectionOpen, setIsSelectionOpen] = useState(false)
  const retry = () => void news.refetch()
  // Без профиля порядок был бы другим, и новости переставились бы на глазах.
  const isLoading = !news.data || state.isPending

  return (
    <Tile
      title="Новости"
      note="По вашим интересам и отметкам. От выбранного дня не зависят."
      action={
        <Button variant="secondary" onClick={() => setIsSelectionOpen(true)} disabled={isLoading}>
          <Icon name="sliders" size={18} />
          Как собрана подборка
        </Button>
      }
    >
      {news.error && (
        <ErrorMessage message={news.error.message} onRetry={news.isFetching ? undefined : retry} />
      )}
      {!isLoading && (
        <>
          <SourcesNotice sources={news.data.sources} isRetrying={news.isFetching} onRetry={retry} />
          <NewsList
            news={news.data}
            loadedAt={news.dataUpdatedAt}
            profile={state.data?.profile ?? null}
            feedback={state.data?.feedback ?? NO_FEEDBACK}
            today={today}
            isSelectionOpen={isSelectionOpen}
            onSelectionClose={() => setIsSelectionOpen(false)}
          />
        </>
      )}
      {isLoading && !news.error && (
        <div className={styles.skeletons}>
          <Skeleton label="Загружаем новости" height={240} />
          <Skeleton label="Загружаем новости" height={78} />
          <Skeleton label="Загружаем новости" height={78} />
          <Skeleton label="Загружаем новости" height={78} />
        </div>
      )}
    </Tile>
  )
}
