import { TOPICS, type Topic } from '@/common/constants'
import type { NewsFeedback } from '@/common/schemas'
import { getDatabase } from '@/server/database'

interface FeedbackRow {
  article_id: string
  source_id: string
  title: string
  verdict: NewsFeedback['verdict']
  opened: number
}

export function findFeedback(userId: number): NewsFeedback[] {
  const db = getDatabase()
  const topics = new Map<string, Set<Topic>>()
  const topicRows = db
    .prepare<[number], { article_id: string; topic_id: Topic }>(
      'SELECT article_id, topic_id FROM news_feedback_topics WHERE user_id = ?',
    )
    .all(userId)
  for (const { article_id, topic_id } of topicRows) {
    topics.set(article_id, (topics.get(article_id) ?? new Set()).add(topic_id))
  }
  return db
    .prepare<[number], FeedbackRow>(
      `SELECT article_id, source_id, title, verdict, opened FROM news_feedback
       WHERE user_id = ? ORDER BY updated_at DESC, article_id`,
    )
    .all(userId)
    .map((row) => ({
      articleId: row.article_id,
      sourceId: row.source_id,
      title: row.title,
      topics: TOPICS.filter((topic) => topics.get(row.article_id)?.has(topic)),
      verdict: row.verdict,
      opened: row.opened === 1,
    }))
}

export function upsertFeedback(userId: number, feedback: NewsFeedback, updatedAt: number): void {
  const db = getDatabase()
  const { articleId, sourceId, title, topics, verdict, opened } = feedback
  db.transaction(() => {
    db.prepare(
      `INSERT INTO news_feedback
         (user_id, article_id, source_id, title, verdict, opened, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?)
       ON CONFLICT (user_id, article_id) DO UPDATE SET
         source_id = excluded.source_id, title = excluded.title, verdict = excluded.verdict,
         opened = excluded.opened, updated_at = excluded.updated_at`,
    ).run(userId, articleId, sourceId, title, verdict, opened ? 1 : 0, updatedAt)

    db.prepare('DELETE FROM news_feedback_topics WHERE user_id = ? AND article_id = ?').run(
      userId,
      articleId,
    )
    const insert = db.prepare(
      'INSERT INTO news_feedback_topics (user_id, article_id, topic_id) VALUES (?, ?, ?)',
    )
    for (const topic of topics) insert.run(userId, articleId, topic)
  })()
}

export function deleteFeedback(userId: number, articleId: string): void {
  getDatabase()
    .prepare('DELETE FROM news_feedback WHERE user_id = ? AND article_id = ?')
    .run(userId, articleId)
}

export function deleteAllFeedback(userId: number): void {
  getDatabase().prepare('DELETE FROM news_feedback WHERE user_id = ?').run(userId)
}
