import type { NewsSource } from '@/common/schemas'
import { formatTime } from '@/client/shared/lib'
import { Button } from '@/client/shared/ui'
import styles from './SourcesNotice.module.scss'

interface SourcesNoticeProps {
  sources: NewsSource[]
  isRetrying: boolean
  onRetry: () => void
}

export function SourcesNotice({ sources, isRetrying, onRetry }: SourcesNoticeProps) {
  const failed = sources.filter(({ status }) => status === 'error')
  const stale = sources.filter(({ status }) => status === 'stale')
  if (failed.length === 0 && stale.length === 0) return null
  return (
    <div className={styles.notice} role="status">
      <div className={styles.text}>
        {failed.length > 0 && <p>Не отвечают: {failed.map(({ name }) => name).join(', ')}.</p>}
        {stale.length > 0 && (
          <p>
            Показана сохранённая копия:{' '}
            {stale
              .map(({ name, fetchedAt }) =>
                fetchedAt ? `${name} от ${formatTime(fetchedAt)}` : name,
              )
              .join(', ')}
            .
          </p>
        )}
      </div>
      <Button variant="quiet" disabled={isRetrying} onClick={onRetry}>
        {isRetrying ? 'Проверяем…' : 'Повторить'}
      </Button>
    </div>
  )
}
