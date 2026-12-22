-- Race now (release 540; plans/races-more.md, change 3; src/live/now.ts).
--
-- race_now: one row for each Race now room while it waits and for a day
-- after, so a second person near the same speed can be seated in it, and
-- so its recordings can be served. board and seed name the text; wpm is
-- the speed of the person who made it (for matching only); starts_at is
-- when the room starts by itself, in milliseconds; recs is the list of
-- recordings chosen (each a counted leaderboard run's owner, codename,
-- speed and the key of its kept log). Swept a day after it starts. Also
-- made on first use by the Worker.
CREATE TABLE IF NOT EXISTS race_now (
  code      TEXT PRIMARY KEY,
  board     TEXT NOT NULL,
  seed      INTEGER NOT NULL,
  wpm       REAL,
  made_at   TEXT NOT NULL,
  starts_at INTEGER NOT NULL,
  recs      TEXT NOT NULL
) WITHOUT ROWID;
CREATE INDEX IF NOT EXISTS idx_race_now_starts ON race_now(starts_at);
