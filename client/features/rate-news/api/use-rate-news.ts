import { useMutation, useQueryClient } from '@tanstack/react-query'
import type { NewsFeedback, UserState } from '@/common/schemas'
import { requestVoid, userStateQuery } from '@/client/shared/api'

export type RatedArticle = Omit<NewsFeedback, 'verdict' | 'opened'>
type Rating = Partial<Pick<NewsFeedback, 'verdict' | 'opened'>>

interface Change {
  articleId: string
  next: NewsFeedback | null
  previous: NewsFeedback | null
}

function replaceFeedback(
  state: UserState | undefined,
  articleId: string,
  feedback: NewsFeedback | null,
) {
  if (!state) return state
  const others = state.feedback.filter((item) => item.articleId !== articleId)
  return { ...state, feedback: feedback ? [feedback, ...others] : others }
}

export function useRateNews() {
  const queryClient = useQueryClient()
  const { queryKey } = userStateQuery
  const apply = (articleId: string, feedback: NewsFeedback | null) =>
    queryClient.setQueryData(queryKey, (state) => replaceFeedback(state, articleId, feedback))

  const mutation = useMutation({
    // Отметка и открытие одной статьи не должны обогнать друг друга.
    scope: { id: 'rate-news' },
    mutationFn: ({ articleId, next }: Change) => {
      const path = `/api/feedback/${articleId}`
      if (!next) return requestVoid(path, { method: 'DELETE' })
      const { sourceId, title, topics, verdict, opened } = next
      return requestVoid(path, {
        method: 'PUT',
        body: { sourceId, title, topics, verdict, opened },
      })
    },
    onMutate: async ({ articleId, next }) => {
      await queryClient.cancelQueries({ queryKey })
      apply(articleId, next)
    },
    onError: (_, { articleId, previous }) => {
      apply(articleId, previous)
    },
  })

  const rate = (article: RatedArticle, rating: Rating) => {
    const { articleId, sourceId, title, topics } = article
    const previous =
      queryClient.getQueryData(queryKey)?.feedback.find((item) => item.articleId === articleId) ??
      null
    const verdict = rating.verdict ?? previous?.verdict ?? 'none'
    const opened = rating.opened ?? previous?.opened ?? false
    if (verdict === (previous?.verdict ?? 'none') && opened === (previous?.opened ?? false)) return
    const isEmpty = verdict === 'none' && !opened
    mutation.mutate({
      articleId,
      next: isEmpty ? null : { articleId, sourceId, title, topics, verdict, opened },
      previous,
    })
  }
  return { rate, error: mutation.error }
}
