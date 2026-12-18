import { startsWord } from './starts-word'

const SENSITIVE_RUBRICS = ['происшествия', 'силовые структуры']
const SENSITIVE_WORDS = startsWord(
  'убийств|убийц|убил|убит|погиб|изнасил|насил|теракт|террорист|расстрел|застрел|труп|взорв|' +
    'взрыв|обстрел|стрельб|ранен|наркот|самоуб|суицид|пытк|зарез|похищен|атак\\S* всу',
)

export function isSensitive(rubrics: string[], text: string): boolean {
  return (
    rubrics.some((rubric) => SENSITIVE_RUBRICS.includes(rubric.toLowerCase())) ||
    SENSITIVE_WORDS.test(text)
  )
}
