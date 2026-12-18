import { TOPIC_NAMES } from '@/client/entities/profile'
import type { RankedNews } from './rank-news'

const DAY_OLD_FRESHNESS = 5

/** Самая заметная причина одной строкой. */
export function describeReason({ topic, parts, isPromoted }: RankedNews): string {
  const feedback = parts.topicFeedback + parts.sourceFeedback
  if (topic && parts.interest > 0) return `Ваш интерес: ${TOPIC_NAMES[topic].toLowerCase()}`
  if (feedback > 0) return 'Вы отмечали похожее'
  if (isPromoted) return 'Для разнообразия источников'
  if (feedback < 0) return 'Ниже из-за ваших отметок'
  if (parts.age > 0) return 'Тема вашей возрастной группы'
  return parts.freshness >= DAY_OLD_FRESHNESS ? 'Свежая новость' : 'Из общей ленты'
}
