export const TOPICS = [
  'tech',
  'science',
  'economy',
  'politics',
  'sport',
  'cinema',
  'games',
  'society',
] as const
export type Topic = (typeof TOPICS)[number]

export const NEWS_TITLE_MAX_LENGTH = 300

export const NAME_MAX_LENGTH = 60
export const MAX_AGE = 120

export const HABIT_COLORS = ['blue', 'green', 'violet', 'orange', 'red', 'teal'] as const
export type HabitColor = (typeof HABIT_COLORS)[number]
export const HABIT_TITLE_MAX_LENGTH = 80

export const TAROT_CARD_COUNT = 22
export const DICE_SIDES = 6
export const DICE_HISTORY_LENGTH = 10
