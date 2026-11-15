-- Rank over time (release 36, the later part): a daily record of the
-- leaderboard places of the public profiles that show them.
--
-- Additive only, so the Worker that is running keeps working between
-- this migration and the deploy of the Worker that reads it.
--
-- One row a day for each profile and board: the place the person held
-- on that board's current period (this week's, today's for a daily
-- board, this year's for the text of the year), counted the way
-- placesFor in src/lb/routes.ts counts it. Only a profile whose owner
-- turned on "Show my leaderboard places" gets rows, and nothing is
-- recorded before the switch goes on.
--
-- The hourly sweep (src/sweep.ts) writes the day's rows in the last
-- hours of the UTC day and deletes a row a year after its day. Turning
-- the switch off, withdrawing the public profile, or deleting one's
-- leaderboard entries deletes the person's rows at once
-- (src/profile/routes.ts, src/lb/routes.ts), and deleting the account
-- deletes them through the cascade.

CREATE TABLE place_days (
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  board   TEXT NOT NULL,
  day     TEXT NOT NULL,     -- the UTC date, YYYY-MM-DD
  rank    INTEGER NOT NULL,  -- 1 is first
  total   INTEGER NOT NULL,  -- entries on the board's period that day
  PRIMARY KEY (user_id, board, day)
);
CREATE INDEX idx_place_days_day ON place_days(day);
