import { useId, useState } from 'react'
import type { NewsFeedback, Profile } from '@/common/schemas'
import type { Day } from '@/common/types'
import { ScoreBreakdown, ScoreReason, type RankedNews } from '@/client/features/personalize-news'
import { RateButtons } from '@/client/features/rate-news'
import { NewsCard } from '@/client/entities/article'
import { TOPIC_NAMES } from '@/client/entities/profile'
import { IconButton } from '@/client/shared/ui'

interface RankedNewsCardProps {
  news: RankedNews
  profile: Profile | null
  verdict: NewsFeedback['verdict']
  today: Day
  isLead: boolean
  onRate: (verdict: NewsFeedback['verdict']) => void
  onOpen: () => void
}

export function RankedNewsCard(props: RankedNewsCardProps) {
  const { news, profile, verdict, today, isLead, onRate, onOpen } = props
  const [isExplained, setIsExplained] = useState(false)
  const explanationId = useId()
  const topicNames = news.item.topics.map((topic) => TOPIC_NAMES[topic])
  const isLiked = verdict === 'up'
  return (
    <NewsCard
      item={news.item}
      topicNames={topicNames.length > 0 ? topicNames : ['Тема не определена']}
      today={today}
      isLead={isLead}
      onOpen={onOpen}
      actions={
        <>
          <RateButtons
            isLiked={isLiked}
            onLike={() => onRate(isLiked ? 'none' : 'up')}
            onDislike={() => onRate('down')}
          />
          <IconButton
            icon="info"
            label="Почему здесь"
            aria-expanded={isExplained}
            aria-controls={explanationId}
            onClick={() => setIsExplained(!isExplained)}
          />
        </>
      }
      detailsId={explanationId}
      details={isExplained && <ScoreBreakdown news={news} profile={profile} />}
    >
      <ScoreReason news={news} />
    </NewsCard>
  )
}
