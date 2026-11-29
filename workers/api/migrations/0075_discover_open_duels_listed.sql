-- Open duels, listed (release 203; src/social/open-duels.ts).
--
-- A duel its maker has typed is listed on /d/ for anyone to take, until
-- it closes. Its maker can take one duel off the list and keep its link;
-- that is a row here. List my open duels and Show me in Discover are
-- opt_outs rows (what = 'open_duels_listed' and 'discover'), which the
-- table made by migration 0063 already holds, so they need nothing new.
--
-- Additive: one new table, nothing else touched. The Worker also makes
-- it on first use, so a Worker deployed before this runs answers as it
-- should.
--
-- open_duel_unlisted: one row for each open duel its maker took off the
--   list: the duel's code and when. It goes with the duel (the cascade),
--   which the hourly sweep deletes 30 days after it closes, and with the
--   maker's account.
CREATE TABLE IF NOT EXISTS open_duel_unlisted (
  code TEXT PRIMARY KEY REFERENCES open_duels(code) ON DELETE CASCADE,
  at TEXT NOT NULL
) WITHOUT ROWID;
