-- Service, the effort board (release 311; src/lb/service.ts;
-- src/assets/js/engine/service.js).
--
-- Additive: two new tables, nothing else touched. The Worker also makes
-- them on first use, so a Worker deployed before this runs answers as it
-- should.
--
-- service_points: one row for each account and period: a UTC week
--   ("2026-W49", Monday 00:00 UTC to the next), a season ("2026-Q4",
--   the season of each week's Monday) or "all". Each holds the service
--   points, the active time typed in ms, and the runs counted, with when
--   it last changed. The sweep keeps this week and last week, this
--   season and the one before (for its honors), and all time. It goes
--   with the account (the cascade) and with Remove my entries.
-- service_clock: for each account, when the last post it counted ended
--   (ms), so a post whose time began before it is refused: one person
--   types one run at a time.
CREATE TABLE IF NOT EXISTS service_points (
  period TEXT NOT NULL,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  pts INTEGER NOT NULL,
  ms INTEGER NOT NULL,
  runs INTEGER NOT NULL,
  at TEXT NOT NULL,
  PRIMARY KEY (period, user_id)
) WITHOUT ROWID;
CREATE INDEX IF NOT EXISTS idx_service_points_user ON service_points(user_id);
CREATE TABLE IF NOT EXISTS service_clock (
  user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  until INTEGER NOT NULL
) WITHOUT ROWID;
