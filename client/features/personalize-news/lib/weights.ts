import type { Topic } from '@/common/constants'
import type { NewsFeedback } from '@/common/schemas'

const TOPIC_POINTS = { up: 5, down: -5, none: 0 }
const OPENED_POINTS = 1
const TOPIC_LIMIT = 25
const SOURCE_POINTS = { up: 2, down: -2, none: 0 }
const SOURCE_LIMIT = 10

export interface FeedbackWeights {
  topics: ReadonlyMap<Topic, number>
  sources: ReadonlyMap<string, number>
}

const clamp = (value: number, limit: number) => Math.max(-limit, Math.min(limit, value))

function clampAll<Key>(points: Map<Key, number>, limit: number): Map<Key, number> {
  return new Map([...points].map(([key, value]) => [key, clamp(value, limit)]))
}

export function calculateWeights(feedback: NewsFeedback[]): FeedbackWeights {
  const topics = new Map<Topic, number>()
  const sources = new Map<string, number>()
  for (const { sourceId, topics: marked, verdict, opened } of feedback) {
    const topicPoints = TOPIC_POINTS[verdict] + (opened ? OPENED_POINTS : 0)
    for (const topic of marked) topics.set(topic, (topics.get(topic) ?? 0) + topicPoints)
    sources.set(sourceId, (sources.get(sourceId) ?? 0) + SOURCE_POINTS[verdict])
  }
  return { topics: clampAll(topics, TOPIC_LIMIT), sources: clampAll(sources, SOURCE_LIMIT) }
}
