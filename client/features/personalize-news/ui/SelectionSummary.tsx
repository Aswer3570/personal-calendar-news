import type { NewsFeedback, NewsSource, Profile } from '@/common/schemas'
import type { Day } from '@/common/types'
import { calculateAge } from '@/common/utils'
import { TOPIC_NAMES } from '@/client/entities/profile'
import { ADULT_AGE, findAgeGroup } from '../lib/age-groups'
import { formatPoints } from '../lib/format-points'
import { AGE_POINTS, INTEREST_POINTS, type RankedNews } from '../lib/rank-news'
import { calculateWeights } from '../lib/weights'
import styles from './SelectionSummary.module.scss'

interface SelectionSummaryProps {
  profile: Profile | null
  feedback: NewsFeedback[]
  ranked: RankedNews[]
  sources: NewsSource[]
  today: Day
}

type Weight = [name: string, points: number]

const joinTopics = (topics: readonly (keyof typeof TOPIC_NAMES)[]) =>
  topics.map((topic) => TOPIC_NAMES[topic].toLowerCase()).join(', ')

function describeAge(profile: Profile | null, today: Day): string {
  if (!profile) return 'профиль не заполнен'
  if (!profile.useAge) return 'не учитывается, так выбрано в профиле'
  const group = findAgeGroup(calculateAge(profile.birthDate, today))
  if (!group) return 'не учитывается'
  return `${group.name}, темы ${joinTopics(group.topics)} получают ${formatPoints(AGE_POINTS)}`
}

function WeightList({ title, weights }: { title: string; weights: Weight[] }) {
  const visible = weights.filter(([, points]) => points !== 0).sort((a, b) => b[1] - a[1])
  if (visible.length === 0) return null
  return (
    <div>
      <h4 className={styles.subtitle}>{title}</h4>
      <ul className={styles.weights}>
        {visible.map(([name, points]) => (
          <li key={name} className={points > 0 ? styles.up : styles.down}>
            {name} {formatPoints(points)}
          </li>
        ))}
      </ul>
    </div>
  )
}

export function SelectionSummary(props: SelectionSummaryProps) {
  const { profile, feedback, ranked, sources, today } = props
  const weights = calculateWeights(feedback)
  const count = (verdict: NewsFeedback['verdict']) =>
    feedback.filter((item) => item.verdict === verdict).length
  const opened = feedback.filter((item) => item.opened).length
  const moved = ranked.filter(({ shift }) => shift !== 0).length
  const sourceName = (id: string) => sources.find((source) => source.id === id)?.name ?? id
  const isMinor = profile && calculateAge(profile.birthDate, today) < ADULT_AGE

  return (
    <>
      <section className={styles.section}>
        <h3 className={styles.title}>Из профиля</h3>
        <p>
          Интересы:{' '}
          {profile && profile.interests.length > 0
            ? `${joinTopics(profile.interests)}. Такие новости получают ${formatPoints(INTEREST_POINTS)}`
            : 'не выбраны'}
          .
        </p>
        <p>Возраст: {describeAge(profile, today)}.</p>
        {isMinor && <p>Новости о преступлениях и насилии скрыты: вам меньше {ADULT_AGE} лет.</p>}
      </section>
      <section className={styles.section}>
        <h3 className={styles.title}>Из ваших отметок</h3>
        {feedback.length === 0 ? (
          <p>Отметок пока нет. Нажмите «Интересно» или «Не интересно» на любой новости.</p>
        ) : (
          <>
            <p>
              Интересно: {count('up')}, не интересно: {count('down')}, открыто статей: {opened}.
              Место изменили {moved} из {ranked.length} новостей.
            </p>
            <WeightList
              title="Баллы тем"
              weights={[...weights.topics].map(([topic, points]) => [TOPIC_NAMES[topic], points])}
            />
            <WeightList
              title="Баллы источников"
              weights={[...weights.sources].map(([id, points]) => [sourceName(id), points])}
            />
          </>
        )}
      </section>
      <p className={styles.note}>
        Ещё до 20 баллов даёт свежесть. Знак зодиака, привычки, карты и кубик на новости не влияют.
      </p>
    </>
  )
}
