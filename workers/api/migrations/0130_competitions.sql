-- A competition (src/comp/competitions.ts; plans/competing.md, release
-- 5): a name the site makes, a few texts, a window, and one row of totals
-- for each person in it. Its code is a row of play_codes (0129), kind
-- 'competition', so the address /d/<code> finds it in one lookup.
--
-- Additive only. Until it runs, POST /comp answers that a competition
-- cannot be made just now, and nothing else changes.
--
-- competitions
--   code: the code, as play_codes has it. The row goes with its code.
--   maker_id: the account that made it. When that account is deleted the
--     competition goes with it, standings and all.
--   name: two words from the lists that make a group's name; never typed.
--   texts: a JSON array of quote ids, each a quote with a board of its
--     own (engine/ranked.js, isQuoteBoard), drawn when it was made.
--   created_at, ends_at: its window. A window may be lengthened, never
--     shortened.
--
-- competition_scores: one row a person, written when they join and at
--   each of their runs that stands, so the standings are a read of rows
--   and never a sum over runs.
--   points: the sum of the person's best points on each text.
--   typed: how many of the texts they have typed.
--   best: a JSON object, quote id to the best points on it.
--   reached_at: when `points` last rose; a tie goes to whoever was first.
CREATE TABLE IF NOT EXISTS competitions (
  code       TEXT PRIMARY KEY REFERENCES play_codes(code) ON DELETE CASCADE,
  maker_id   TEXT NULL REFERENCES users(id) ON DELETE CASCADE,
  name       TEXT NOT NULL,
  texts      TEXT NOT NULL,
  created_at TEXT NOT NULL,
  ends_at    TEXT NOT NULL
) WITHOUT ROWID;
CREATE INDEX IF NOT EXISTS competitions_maker ON competitions (maker_id, ends_at);

CREATE TABLE IF NOT EXISTS competition_scores (
  code       TEXT NOT NULL REFERENCES competitions(code) ON DELETE CASCADE,
  user_id    TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  points     REAL NOT NULL DEFAULT 0,
  typed      INTEGER NOT NULL DEFAULT 0,
  best       TEXT NOT NULL DEFAULT '{}',
  joined_at  TEXT NOT NULL,
  reached_at TEXT NULL,
  PRIMARY KEY (code, user_id)
) WITHOUT ROWID;
CREATE INDEX IF NOT EXISTS competition_scores_stand ON competition_scores (code, points DESC, reached_at);
CREATE INDEX IF NOT EXISTS competition_scores_user ON competition_scores (user_id);
