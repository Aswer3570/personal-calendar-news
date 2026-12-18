import type { NewsItem, TopicReason, TopicSignal } from '@/common/schemas'
import { TOPIC_NAMES } from '@/client/entities/profile'

const MAX_SIGNALS = 4
const KIND_NAMES: Record<TopicSignal['kind'], string> = {
  rubric: 'рубрика',
  word: 'слово',
  source: 'издание',
}
const CONFIDENCE_NAMES: Record<TopicReason['confidence'], string> = {
  high: 'высокая',
  medium: 'средняя',
  low: 'низкая',
}

/** Почему новость попала в свою тему. */
export function describeTopics({ topics, topicReason }: NewsItem): string {
  if (topics.length === 0) {
    return 'Тема не определена: в заголовке, описании и рубрике мало признаков.'
  }
  const names = topics.map((topic) => TOPIC_NAMES[topic].toLowerCase()).join(', ')
  const signals = topicReason.signals.map(({ kind, text }) => `${KIND_NAMES[kind]} «${text}»`)
  const reasons = [...new Set(signals)].slice(0, MAX_SIGNALS).join(', ')
  const confidence = CONFIDENCE_NAMES[topicReason.confidence]
  return `${topics.length > 1 ? 'Темы' : 'Тема'}: ${names}. Признаки: ${reasons}. Уверенность ${confidence}.`
}
