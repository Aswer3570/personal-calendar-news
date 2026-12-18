import type { NewsFeedback, NewsSource, Profile } from '@/common/schemas'
import type { Day } from '@/common/types'
import {
  ResetFeedback,
  SelectionSummary,
  type RankedNews,
} from '@/client/features/personalize-news'
import { Button, Dialog } from '@/client/shared/ui'
import styles from './SelectionDialog.module.scss'

interface SelectionDialogProps {
  isOpen: boolean
  profile: Profile | null
  feedback: NewsFeedback[]
  ranked: RankedNews[]
  sources: NewsSource[]
  today: Day
  onRestore: (article: NewsFeedback) => void
  onClose: () => void
}

export function SelectionDialog({
  isOpen,
  onRestore,
  onClose,
  ...selection
}: SelectionDialogProps) {
  const hidden = selection.feedback.filter(({ verdict }) => verdict === 'down')
  return (
    <Dialog isOpen={isOpen} title="Как собрана подборка" onClose={onClose}>
      <div className={styles.content}>
        <SelectionSummary {...selection} />
        {hidden.length > 0 && (
          <section>
            <h3 className={styles.title}>Скрытые новости</h3>
            <ul className={styles.hidden}>
              {hidden.map((article) => (
                <li key={article.articleId}>
                  <span>{article.title}</span>
                  <Button
                    variant="quiet"
                    aria-label={`Вернуть: ${article.title}`}
                    onClick={() => onRestore(article)}
                  >
                    Вернуть
                  </Button>
                </li>
              ))}
            </ul>
          </section>
        )}
        {selection.feedback.length > 0 && <ResetFeedback />}
        <div>
          <Button onClick={onClose}>Закрыть</Button>
        </div>
      </div>
    </Dialog>
  )
}
