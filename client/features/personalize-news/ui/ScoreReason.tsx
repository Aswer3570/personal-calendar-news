import { plural } from '@/client/shared/lib'
import { describeReason } from '../lib/describe-reason'
import type { RankedNews } from '../lib/rank-news'
import styles from './ScoreReason.module.scss'

export function ScoreReason({ news }: { news: RankedNews }) {
  const places = Math.abs(news.shift)
  return (
    <p className={styles.reason}>
      {describeReason(news)}
      {places > 0 && (
        <span className={styles.shift}>
          {news.shift > 0 ? '↑ выше' : '↓ ниже'} на {places}{' '}
          {plural(places, 'место', 'места', 'мест')}
        </span>
      )}
    </p>
  )
}
