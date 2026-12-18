import { useId, useState, type MouseEvent, type ReactNode } from 'react'
import type { NewsItem } from '@/common/schemas'
import type { Day } from '@/common/types'
import { formatMoment } from '@/client/shared/lib'
import { Icon, SmoothContent } from '@/client/shared/ui'
import styles from './NewsCard.module.scss'

const MIDDLE_BUTTON = 1

interface NewsCardProps {
  item: NewsItem
  topicNames: string[]
  today: Day
  isLead?: boolean
  onOpen?: () => void
  actions?: ReactNode
  /** Раскрывается под карточкой. */
  details?: ReactNode
  detailsId?: string
  children?: ReactNode
}

export function NewsCard(props: NewsCardProps) {
  const {
    item,
    topicNames,
    today,
    isLead = false,
    onOpen,
    actions,
    details,
    detailsId,
    children,
  } = props
  const [isImageBroken, setIsImageBroken] = useState(false)
  const [isImageLoaded, setIsImageLoaded] = useState(false)
  const titleId = useId()
  const detailsBlock = (
    <div id={detailsId} className={styles.details}>
      <SmoothContent contentKey={details ? 'open' : 'closed'}>
        {details && <div className={styles.detailsContent}>{details}</div>}
      </SmoothContent>
    </div>
  )
  const handleMiddleClick = (event: MouseEvent) => {
    if (event.button === MIDDLE_BUTTON) onOpen?.()
  }
  return (
    <article className={`${styles.card} ${isLead ? styles.lead : ''}`} aria-labelledby={titleId}>
      {item.imageUrl && !isImageBroken && (
        // Картинки лежат на сайтах изданий, заранее известного списка адресов нет.
        // eslint-disable-next-line @next/next/no-img-element
        <img
          className={`${styles.image} ${isImageLoaded ? styles.loaded : ''}`}
          src={item.imageUrl}
          alt=""
          loading="lazy"
          referrerPolicy="no-referrer"
          onLoad={() => setIsImageLoaded(true)}
          onError={() => setIsImageBroken(true)}
        />
      )}
      <div className={styles.text}>
        <h3 id={titleId} className={styles.title}>
          <a
            href={item.url}
            target="_blank"
            rel="noopener noreferrer"
            title="Откроется в новом окне"
            onClick={onOpen}
            onAuxClick={handleMiddleClick}
          >
            {item.title}
            {/* Неразрывный пробел не даёт иконке уйти на новую строку одной. */}
            {'\u00a0'}
            <Icon name="external" size={16} />
          </a>
        </h3>
        {isLead && item.summary && <p className={styles.summary}>{item.summary}</p>}
        <p className={styles.meta}>
          <span className={styles.source}>{item.sourceName}</span>
          <time dateTime={item.publishedAt}>{formatMoment(item.publishedAt, today)}</time>
          <span>{topicNames.join(', ')}</span>
        </p>
        {children}
        {isLead && <div className={styles.actions}>{actions}</div>}
        {isLead && detailsBlock}
      </div>
      {!isLead && <div className={styles.actions}>{actions}</div>}
      {!isLead && detailsBlock}
    </article>
  )
}
