import { readFileSync } from 'node:fs'
import type { Topic } from '@/common/constants'

interface LabeledNews {
  /** По `tuning` подобраны веса, `holdout` размечен заранее и в подборе не участвовал. */
  set: 'tuning' | 'holdout'
  sourceId: string
  title: string
  description: string
  rubrics: string[]
  /** Любая из этих тем верна. */
  expected: Topic[]
}

/** Настоящие записи лент за 18 декабря 2026 года, темы проставил Claude по заголовкам. */
export const readLabeled = (): LabeledNews[] =>
  JSON.parse(readFileSync(new URL('./labeled.json', import.meta.url), 'utf8')) as LabeledNews[]
