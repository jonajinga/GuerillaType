-- Season honors (release 270; src/lb/honors.ts; plans/coins.md, C2).
--
-- At a season's close (a calendar quarter in UTC, YYYY-Qn), the hourly
-- sweep records the top three of each ranked board, once. A place earns
-- a badge and a title, never coins, kept for good and shown on the
-- person's public page unless they turn Show my season honors off (an
-- opt_outs row, what = 'honors', which the table made by migration 0063
-- already holds).
--
-- Additive: two new tables, nothing else touched. The Worker also makes
-- them on first use, so a Worker deployed before this runs answers as it
-- should.
--
-- season_honors: one row for each place: the season, the board (a
--   board's id, never a layout's board), the place (1, 2 or 3, in the
--   board's own order: faster first, the earlier run first on a tie),
--   the account, and the run's speed and time as the board kept them. It
--   goes with the account (the cascade).
-- season_closes: one row for each season recorded, with when and how
--   many places, so a season is recorded once.
CREATE TABLE IF NOT EXISTS season_honors (
  season TEXT NOT NULL,
  board TEXT NOT NULL,
  place INTEGER NOT NULL,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  wpm REAL NOT NULL,
  at TEXT NOT NULL,
  PRIMARY KEY (season, board, place)
) WITHOUT ROWID;
CREATE INDEX IF NOT EXISTS idx_season_honors_user ON season_honors(user_id, season);
CREATE TABLE IF NOT EXISTS season_closes (
  season TEXT PRIMARY KEY,
  at TEXT NOT NULL,
  places INTEGER NOT NULL
) WITHOUT ROWID;
