-- The inbox (release 35): race notices, reactions, runs sent to a
-- friend ("beat my run") and duels.
--
-- Additive only, so the Worker that is running keeps working between
-- this migration and the deploy of the Worker that reads it.
--
-- Nothing here holds words a person wrote. A notice's data is JSON the
-- Worker builds itself from checked numbers, a phrase's place in the
-- site's own list (src/assets/js/social/phrases.js), and, for a run sent
-- to a friend, the run's link, which lib/og/short-run.js has passed as
-- a run of a public text (the rule short links use). Every row names
-- the account it is for and the account it came from, and goes when
-- either account is deleted. The hourly sweep (src/sweep.ts) deletes a
-- notice and a duel 30 days after they were made, and a day's send
-- count after two days.

CREATE TABLE notices (
  id       TEXT PRIMARY KEY,
  user_id  TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,  -- whose inbox
  from_id  TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,  -- who caused it
  kind     TEXT NOT NULL,     -- race | reaction | run | duel | duel_result
  data     TEXT NOT NULL,     -- JSON, built by the Worker
  ref      TEXT,              -- a duel's id, for duel and duel_result
  reply    INTEGER,           -- the phrase this inbox's owner sent back, if any
  at       TEXT NOT NULL,
  seen     INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX idx_notices_user ON notices(user_id, at);
CREATE INDEX idx_notices_from ON notices(from_id);
CREATE INDEX idx_notices_at ON notices(at);

-- The Inbox page's switches. No row means the defaults: race notices
-- on, everything else off (plans/boards.md, R10 and the owner's
-- exception of 14 November 2026).
CREATE TABLE inbox_prefs (
  user_id    TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  race       INTEGER NOT NULL DEFAULT 1,
  reactions  INTEGER NOT NULL DEFAULT 0,
  runs       INTEGER NOT NULL DEFAULT 0,
  duels      INTEGER NOT NULL DEFAULT 0,
  at         TEXT NOT NULL
);

-- A duel: two friends type the same text, which the Worker picks (a
-- seed for engine/ranked.js), once each. Each run is replayed by the
-- Worker before its numbers are kept.
CREATE TABLE duels (
  id          TEXT PRIMARY KEY,
  a_id        TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,  -- who started it
  b_id        TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  board       TEXT NOT NULL,
  seed        INTEGER NOT NULL,
  created_at  TEXT NOT NULL,
  ends_at     TEXT NOT NULL,
  a_wpm REAL, a_acc REAL, a_at TEXT,
  b_wpm REAL, b_acc REAL, b_at TEXT
);
CREATE INDEX idx_duels_a ON duels(a_id);
CREATE INDEX idx_duels_b ON duels(b_id);
CREATE INDEX idx_duels_created ON duels(created_at);

-- How many notices one account has sent on a UTC day: at most 20
-- (plans/boards.md, release 39, Limits).
CREATE TABLE send_budget (
  user_id  TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  day      TEXT NOT NULL,
  n        INTEGER NOT NULL,
  PRIMARY KEY (user_id, day)
);
