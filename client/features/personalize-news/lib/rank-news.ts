import type { Topic } from '@/common/constants'
import type { NewsFeedback, NewsItem, Profile } from '@/common/schemas'
import type { Day } from '@/common/types'
import { calculateAge } from '@/common/utils'
import { ADULT_AGE, findAgeGroup, type AgeGroup } from './age-groups'
import { calculateWeights, type FeedbackWeights } from './weights'

export const INTEREST_POINTS = 40
export const AGE_POINTS = 5
const FRESHNESS_POINTS = 20
const FRESHNESS_HALF_LIFE_MS = 12 * 3_600_000
const MAX_IN_ROW = 2

export interface ScoreParts {
  interest: number
  topicFeedback: number
  sourceFeedback: number
  freshness: number
  age: number
}

export interface RankedNews {
  item: NewsItem
  /** Тема, по которой начислены баллы. null, если её не удалось определить. */
  topic: Topic | null
  parts: ScoreParts
  /** Всегда равна сумме слагаемых. */
  score: number
  /** На сколько мест новость подняли (+) или опустили (−) отметки. */
  shift: number
  /** Поставлена раньше по правилу «не больше двух подряд из одного источника». */
  isPromoted: boolean
}

export interface RankingContext {
  profile: Profile | null
  feedback: NewsFeedback[]
  today: Day
  now: number
}

type ScoredNews = Omit<RankedNews, 'shift'>

function calculateFreshness(publishedAt: string, now: number): number {
  const ageMs = Math.max(0, now - Date.parse(publishedAt))
  return Math.round(FRESHNESS_POINTS * 0.5 ** (ageMs / FRESHNESS_HALF_LIFE_MS))
}

function scoreItem(
  item: NewsItem,
  interests: readonly Topic[],
  weights: FeedbackWeights,
  ageGroup: AgeGroup | undefined,
  now: number,
): ScoredNews {
  const [best] = item.topics
    .map((topic) => ({
      topic,
      interest: interests.includes(topic) ? INTEREST_POINTS : 0,
      topicFeedback: weights.topics.get(topic) ?? 0,
    }))
    .sort((a, b) => b.interest + b.topicFeedback - (a.interest + a.topicFeedback))
  const { topic, interest, topicFeedback } = best ?? {
    topic: null,
    interest: 0,
    topicFeedback: 0,
  }
  const parts: ScoreParts = {
    interest,
    topicFeedback,
    sourceFeedback: weights.sources.get(item.sourceId) ?? 0,
    freshness: calculateFreshness(item.publishedAt, now),
    age: ageGroup && item.topics.some((name) => ageGroup.topics.includes(name)) ? AGE_POINTS : 0,
  }
  const score = Object.values(parts).reduce((sum, points) => sum + points, 0)
  return { item, topic, parts, score, isPromoted: false }
}

function mixSources(sorted: ScoredNews[]): ScoredNews[] {
  const rest = [...sorted]
  const result: ScoredNews[] = []
  while (rest.length > 0) {
    const row = result.slice(-MAX_IN_ROW).map(({ item }) => item.sourceId)
    const blocked = row.length === MAX_IN_ROW && new Set(row).size === 1 ? row[0] : null
    // Остался один источник: чередовать больше не с чем.
    const index = Math.max(
      0,
      rest.findIndex(({ item }) => item.sourceId !== blocked),
    )
    const [next] = rest.splice(index, 1)
    if (next) result.push(index > 0 ? { ...next, isPromoted: true } : next)
  }
  return result
}

function sortNews(items: NewsItem[], context: RankingContext): ScoredNews[] {
  const { profile, feedback, today, now } = context
  const weights = calculateWeights(feedback)
  const ageGroup = profile?.useAge
    ? findAgeGroup(calculateAge(profile.birthDate, today))
    : undefined
  const scored = items.map((item) =>
    scoreItem(item, profile?.interests ?? [], weights, ageGroup, now),
  )
  return mixSources(
    scored.sort(
      (a, b) => b.score - a.score || b.item.publishedAt.localeCompare(a.item.publishedAt),
    ),
  )
}

export function rankNews(items: NewsItem[], context: RankingContext): RankedNews[] {
  const { profile, feedback, today } = context
  const hidden = new Set(
    feedback.filter(({ verdict }) => verdict === 'down').map(({ articleId }) => articleId),
  )
  const isMinor = profile !== null && calculateAge(profile.birthDate, today) < ADULT_AGE
  const visible = items.filter((item) => !hidden.has(item.id) && !(isMinor && item.isSensitive))

  const placesBefore = new Map(
    sortNews(visible, { ...context, feedback: [] }).map(({ item }, index) => [item.id, index]),
  )
  return sortNews(visible, context).map((news, index) => ({
    ...news,
    shift: (placesBefore.get(news.item.id) ?? index) - index,
  }))
}
