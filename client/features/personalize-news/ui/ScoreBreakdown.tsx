import type { Profile } from '@/common/schemas'
import { TOPIC_NAMES } from '@/client/entities/profile'
import { describeTopics } from '../lib/describe-topics'
import { formatPoints } from '../lib/format-points'
import type { RankedNews } from '../lib/rank-news'
import styles from './ScoreBreakdown.module.scss'

interface ScoreBreakdownProps {
  news: RankedNews
  profile: Profile | null
}

export function ScoreBreakdown({ news, profile }: ScoreBreakdownProps) {
  const { item, topic, parts, score, shift, isPromoted } = news
  const topicName = topic && TOPIC_NAMES[topic].toLowerCase()
  const noInterest = topicName
    ? 'Тема не из ваших интересов'
    : 'Тема неизвестна, интересы не учтены'
  const rows = [
    [parts.interest > 0 ? `Интерес из профиля: ${topicName}` : noInterest, parts.interest],
    [
      topicName ? `Ваши отметки по теме «${topicName}»` : 'Ваши отметки по теме',
      parts.topicFeedback,
    ],
    [`Ваши отметки по источнику ${item.sourceName}`, parts.sourceFeedback],
    ['Свежесть', parts.freshness],
    [profile?.useAge ? 'Возраст из профиля' : 'Возраст не учитывается', parts.age],
  ] as const
  return (
    <div className={styles.box}>
      <p>{describeTopics(item)}</p>
      <dl className={styles.rows}>
        {rows.map(([label, points]) => (
          <div key={label} className={styles.row}>
            <dt>{label}</dt>
            <dd>{formatPoints(points)}</dd>
          </div>
        ))}
        <div className={`${styles.row} ${styles.total}`}>
          <dt>Итого</dt>
          <dd>{score}</dd>
        </div>
      </dl>
      {shift !== 0 && (
        <p>Без ваших отметок стояла бы {shift > 0 ? 'ниже' : 'выше'}: сравнили оба порядка.</p>
      )}
      {isPromoted && (
        <p>Поставлена выше для разнообразия: подряд не больше двух новостей из одного источника.</p>
      )}
    </div>
  )
}
