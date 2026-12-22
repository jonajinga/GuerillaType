-- The duel of the day (plans/duels-and-live-races.md, D7; src/social/daily-duel.ts).
--
-- A duel that needs no friend and no link. Each day a signed-in person may
-- type the daily text once against one counted run of that day's daily
-- board, a little faster than they are. This keeps who was chosen and how
-- the person did.
--
-- daily_duels: one row for a person and a UTC day (the daily board's own
--   period). opp_id is the person whose counted run was chosen, fixed when
--   the person first asks for the day's duel; opp_wpm and opp_acc are that
--   run's numbers as the board has them. wpm, acc and won are null until the
--   person has typed it (a tie within half a point is not a win). The row
--   keeps no keystrokes: the opponent's run is read from the board's own
--   proof while the day lasts. Deleted with either account, and by the
--   sweep 30 days after it was made.
-- daily_duel_totals: for Daily duels on the record, written won of typed.
--   One row for a person, no opponent in it. Kept only while Keep my duel
--   record is on; turning it off deletes the row.
--
-- Being chosen is a switch, Let others duel my daily run (an opt_outs row,
-- `daily_duel`, on until turned off), so it needs no migration. The Worker
-- also makes these tables on first use, so they are IF NOT EXISTS.
CREATE TABLE IF NOT EXISTS daily_duels (
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  day     TEXT NOT NULL,
  opp_id  TEXT REFERENCES users(id) ON DELETE SET NULL,
  opp_wpm REAL NOT NULL,
  opp_acc REAL,
  wpm     REAL,
  acc     REAL,
  won     INTEGER,
  at      TEXT NOT NULL,
  PRIMARY KEY (user_id, day)
) WITHOUT ROWID;
CREATE INDEX IF NOT EXISTS idx_daily_duels_at ON daily_duels(at);
CREATE INDEX IF NOT EXISTS idx_daily_duels_opp ON daily_duels(opp_id);
CREATE TABLE IF NOT EXISTS daily_duel_totals (
  user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  typed   INTEGER NOT NULL DEFAULT 0,
  won     INTEGER NOT NULL DEFAULT 0
) WITHOUT ROWID;
