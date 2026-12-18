import { TOPICS, type Topic } from '@/common/constants'
import type { TopicReason, TopicSignal } from '@/common/schemas'
import type { FeedSource, TopicPoints } from './sources'
import { TOPIC_MARKERS } from './topic-markers'

const STRONG_POINTS = { title: 4, lead: 2, rest: 1, rubrics: 1 }
const WEAK_POINTS = 1
const AGAINST_POINTS = -2
const MIN_POINTS = 2
/** Темы с такой разницей считаем равноправными. */
const CLOSE_GAP = 1
const MAX_TOPICS = 2
const CONFIDENCE = {
  high: { points: 5, gap: 3 },
  medium: { points: 4, gap: 2 },
}

type Place = keyof typeof STRONG_POINTS
type Texts = Record<Place, string>
type Marker = { pattern: RegExp; strength: 'strong' | 'weak' | 'against' }
type Signal = TopicSignal & { points: number }

export interface TopicInput {
  title: string
  description: string
  rubrics: string[]
}

export interface TopicResult extends TopicReason {
  /** Пусто, если признаков не хватило. */
  topics: Topic[]
  /** Балл главной темы. */
  score: number
  /** Все сработавшие правила, в том числе за другие темы. */
  allSignals: Signal[]
}

const PLACES: readonly Place[] = ['title', 'lead', 'rest', 'rubrics']
// В длинном описании слабых слов наберётся на любую тему.
const WEAK_PLACES: readonly Place[] = ['title', 'lead']

function toPattern(marker: string): RegExp {
  const body = marker.replace(/^=/, '').replace(/=$/, '')
  // \b не понимает кириллицу, поэтому границы слова заданы явно.
  const end = /^=|=$/.test(marker) ? '(?![\\p{L}\\p{N}])' : '[\\p{L}\\p{N}-]*'
  return new RegExp(`(?<![\\p{L}\\p{N}])(?:${body})${end}`, 'u')
}

const MARKERS = TOPICS.map((topic) => {
  const { strong, weak, against = [] } = TOPIC_MARKERS[topic]
  const compile = (words: readonly string[], strength: Marker['strength']) =>
    words.map((word): Marker => ({ pattern: toPattern(word), strength }))
  return {
    topic,
    markers: [
      ...compile(strong, 'strong'),
      ...compile(weak, 'weak'),
      ...compile(against, 'against'),
    ],
  }
})

function normalize({ title, description, rubrics }: TopicInput, source: FeedSource): Texts {
  const name = source.name.toLowerCase().replace(/[\\^$.*+?()[\]{}|/]/g, '\\$&')
  // «Чемпионат» в кавычках это издание, а не соревнование.
  const ownName = new RegExp(`[«"]${name}\\p{L}*[»"]`, 'gu')
  const clean = (text: string) => text.toLowerCase().replace(/ё/g, 'е').replace(ownName, ' ')
  const [lead = '', ...rest] = clean(description).split(/(?<=[.!?…])\s+/u)
  // Знакомая рубрика уже дала баллы, второй раз её слова не считаем.
  const unknown = rubrics.filter((rubric) => !source.rubrics?.[rubric.toLowerCase()])
  return { title: clean(title), lead, rest: rest.join(' '), rubrics: clean(unknown.join('; ')) }
}

function findWord({ pattern, strength }: Marker, texts: Texts) {
  const places = strength === 'weak' ? WEAK_PLACES : PLACES
  for (const place of places) {
    const text = pattern.exec(texts[place])?.[0]
    if (!text) continue
    const points = { strong: STRONG_POINTS[place], weak: WEAK_POINTS, against: AGAINST_POINTS }
    return { text, place, points: points[strength] }
  }
  return null
}

function findWords(texts: Texts): Signal[] {
  return MARKERS.flatMap(({ topic, markers }) => {
    const words = markers.flatMap((marker) => findWord(marker, texts) ?? [])
    return words
      .filter(({ place, points }, index) => {
        // Всё, что не заголовок и не первое предложение, даёт теме один признак.
        const isMinor = points > 0 && !WEAK_PLACES.includes(place)
        const isSame = (word: (typeof words)[number]) => word.points > 0 && word.place === place
        return !isMinor || words.findIndex(isSame) === index
      })
      .map(({ text, points }) => ({ topic, kind: 'word', text, points }))
  })
}

const toSignals = (points: TopicPoints, kind: Signal['kind'], text: string): Signal[] =>
  TOPICS.flatMap((topic) => {
    const value = points[topic]
    return value ? [{ topic, kind, text, points: value }] : []
  })

function findRubrics(source: FeedSource, rubrics: string[]): Signal[] {
  const found = rubrics
    .flatMap((name) => toSignals(source.rubrics?.[name.toLowerCase()] ?? {}, 'rubric', name))
    .sort((a, b) => b.points - a.points)
  // Вложенные рубрики повторяют друг друга, на тему считаем самую точную.
  return found.filter(
    ({ topic }, index) => found.findIndex((signal) => signal.topic === topic) === index,
  )
}

function decide(allSignals: Signal[]): TopicResult {
  const ranked = TOPICS.map((topic) => {
    const signals = allSignals.filter((signal) => signal.topic === topic)
    return {
      topic,
      signals,
      score: signals.reduce((sum, { points }) => sum + points, 0),
      hasOwnEvidence: signals.some(({ kind, points }) => kind !== 'source' && points > 0),
    }
  }).sort((a, b) => b.score - a.score || Number(b.hasOwnEvidence) - Number(a.hasOwnEvidence))

  const best = ranked[0]
  if (!best || best.score < MIN_POINTS) {
    return { topics: [], score: best?.score ?? 0, confidence: 'low', signals: [], allSignals }
  }
  const chosen = ranked
    .filter(
      ({ topic, score, hasOwnEvidence }) =>
        topic === best.topic ||
        (score >= MIN_POINTS && best.score - score <= CLOSE_GAP && hasOwnEvidence),
    )
    .slice(0, MAX_TOPICS)
  const gap = best.score - Math.max(0, ranked[chosen.length]?.score ?? 0)
  const reaches = ({ points, gap: minGap }: { points: number; gap: number }) =>
    best.score >= points && gap >= minGap
  return {
    topics: chosen.map(({ topic }) => topic),
    score: best.score,
    confidence: reaches(CONFIDENCE.high) ? 'high' : reaches(CONFIDENCE.medium) ? 'medium' : 'low',
    signals: chosen
      .flatMap(({ signals }) => signals)
      .filter(({ points }) => points > 0)
      .sort((a, b) => b.points - a.points)
      .map(({ topic, kind, text }) => ({ topic, kind, text })),
    allSignals,
  }
}

export function detectTopics(source: FeedSource, input: TopicInput): TopicResult {
  return decide([
    ...findRubrics(source, input.rubrics),
    ...findWords(normalize(input, source)),
    ...toSignals(source.topics ?? {}, 'source', source.name),
  ])
}
