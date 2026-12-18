import type { FeedbackRequest } from '@/common/schemas'
import { deleteAllFeedback, deleteFeedback, upsertFeedback } from '@/server/repositories/feedback'

export function saveFeedback(userId: number, articleId: string, feedback: FeedbackRequest): void {
  upsertFeedback(userId, { articleId, ...feedback }, Date.now())
}

export function removeFeedback(userId: number, articleId: string): void {
  deleteFeedback(userId, articleId)
}

export function resetFeedback(userId: number): void {
  deleteAllFeedback(userId)
}
