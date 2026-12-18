CREATE TABLE users (
  id         INTEGER PRIMARY KEY,
  login      TEXT NOT NULL UNIQUE,
  created_at INTEGER NOT NULL
) STRICT;

CREATE TABLE sessions (
  token_hash TEXT PRIMARY KEY,
  user_id    INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  created_at INTEGER NOT NULL,
  expires_at INTEGER NOT NULL CHECK (expires_at > created_at)
) STRICT, WITHOUT ROWID;
CREATE INDEX sessions_by_user ON sessions(user_id);

CREATE TABLE topics (
  id TEXT PRIMARY KEY
) STRICT;

INSERT INTO topics (id) VALUES
  ('tech'), ('science'), ('economy'), ('politics'),
  ('sport'), ('cinema'), ('games'), ('society');

CREATE TABLE profiles (
  user_id     INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  name        TEXT CHECK (length(name) BETWEEN 1 AND 60),
  birth_date  TEXT NOT NULL CHECK (birth_date IS date(birth_date)),
  use_age     INTEGER NOT NULL DEFAULT 1 CHECK (use_age IN (0, 1))
) STRICT;

CREATE TABLE user_interests (
  user_id  INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  topic_id TEXT NOT NULL REFERENCES topics(id) ON DELETE RESTRICT,
  PRIMARY KEY (user_id, topic_id)
) STRICT, WITHOUT ROWID;

CREATE TABLE habits (
  id          TEXT PRIMARY KEY,
  user_id     INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title       TEXT NOT NULL CHECK (length(trim(title)) BETWEEN 1 AND 80),
  color       TEXT NOT NULL,
  created_on  TEXT NOT NULL CHECK (created_on IS date(created_on)),
  archived_on TEXT CHECK (archived_on IS NULL OR archived_on IS date(archived_on))
) STRICT;
CREATE INDEX habits_by_user ON habits(user_id);

CREATE TABLE habit_marks (
  habit_id TEXT NOT NULL REFERENCES habits(id) ON DELETE CASCADE,
  day      TEXT NOT NULL CHECK (day IS date(day)),
  PRIMARY KEY (habit_id, day)
) STRICT, WITHOUT ROWID;

CREATE TABLE tarot_draws (
  user_id  INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  day      TEXT NOT NULL CHECK (day IS date(day)),
  card_id  INTEGER NOT NULL CHECK (card_id BETWEEN 0 AND 21),
  reversed INTEGER NOT NULL CHECK (reversed IN (0, 1)),
  PRIMARY KEY (user_id, day)
) STRICT, WITHOUT ROWID;

CREATE TABLE dice_rolls (
  id        INTEGER PRIMARY KEY,
  user_id   INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  day       TEXT NOT NULL CHECK (day IS date(day)),
  value     INTEGER NOT NULL CHECK (value BETWEEN 1 AND 6),
  rolled_at INTEGER NOT NULL
) STRICT;
CREATE INDEX dice_rolls_by_day ON dice_rolls(user_id, day, id);

CREATE TABLE news_feedback (
  user_id    INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  article_id TEXT NOT NULL,
  source_id  TEXT NOT NULL,
  title      TEXT NOT NULL,
  verdict    TEXT NOT NULL CHECK (verdict IN ('up', 'down', 'none')),
  opened     INTEGER NOT NULL CHECK (opened IN (0, 1)),
  updated_at INTEGER NOT NULL,
  PRIMARY KEY (user_id, article_id),
  CHECK (verdict <> 'none' OR opened = 1)
) STRICT, WITHOUT ROWID;

CREATE TABLE news_feedback_topics (
  user_id    INTEGER NOT NULL,
  article_id TEXT NOT NULL,
  topic_id   TEXT NOT NULL REFERENCES topics(id) ON DELETE RESTRICT,
  PRIMARY KEY (user_id, article_id, topic_id),
  FOREIGN KEY (user_id, article_id)
    REFERENCES news_feedback(user_id, article_id) ON DELETE CASCADE
) STRICT, WITHOUT ROWID;

CREATE TABLE feed_cache (
  source_id  TEXT PRIMARY KEY,
  fetched_at INTEGER NOT NULL,
  items_json TEXT NOT NULL CHECK (json_valid(items_json))
) STRICT;
