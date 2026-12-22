-- Active days (src/active-days.ts; src/messages/insights.ts, the desk's
-- Stats, "retention").
--
-- The service used to know only when each account was last seen. To
-- answer whether people come back, it now keeps the days each account
-- was active.
--
-- Additive: one new table, nothing else touched. The Worker also makes
-- it on first use, so a Worker deployed before this runs answers as it
-- should.
--
-- active_days: one row for each account and each UTC day (YYYY-MM-DD)
--   on which one of its sessions was used. The account and the day, and
--   nothing else. The hourly sweep deletes a row 400 days after its
--   day, and a row goes with its account.
CREATE TABLE IF NOT EXISTS active_days (
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  day TEXT NOT NULL,
  PRIMARY KEY (user_id, day)
) WITHOUT ROWID;
CREATE INDEX IF NOT EXISTS active_days_day ON active_days (day);
