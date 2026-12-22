-- The weekly typing hour (release 63; src/lb/hour.ts, engine/hour.js).
--
-- Numbered 0035: 0031 to 0034 are taken by releases 60, 61, 62 and 55.
-- Additive only, so the Worker that is running keeps working between
-- this migration and the deploy of the Worker that reads it. The Worker
-- also makes this table on first use, so it is IF NOT EXISTS.
--
-- One row per person per week's hour. POST /lb/ticket writes it when the
-- person starts their one ranked run of the hour (63.2 A: one counted
-- run), so a second ticket is refused; POST /lb/submit fills in the
-- Worker's own replayed numbers, only before the hour closes. The runs
-- are kept here, not in lb_entries, so no leaderboard, place, spread,
-- proof or report reaches them before the close; GET /lb/hour publishes
-- the board of the latest hour that has closed. No keystroke log is kept.
--
-- week: the ISO week of the hour, "2026-W47". A row is kept while its
-- week is this week or one of the four before it (sweep.ts). Remove my
-- entries (DELETE /lb/me) deletes it, except that a row of an hour not
-- yet closed keeps its start with its numbers cleared, so removing is not
-- a second try; deleting the account deletes it (the cascade).
CREATE TABLE IF NOT EXISTS hour_runs (
  week        TEXT NOT NULL,
  user_id     TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  started_at  TEXT NOT NULL,
  wpm         REAL,
  raw         REAL,
  acc         REAL,
  consistency REAL,
  ms          INTEGER,
  at          TEXT,
  PRIMARY KEY (week, user_id)
);
CREATE INDEX IF NOT EXISTS idx_hour_runs_board ON hour_runs(week, wpm);
CREATE INDEX IF NOT EXISTS idx_hour_runs_user ON hour_runs(user_id);
