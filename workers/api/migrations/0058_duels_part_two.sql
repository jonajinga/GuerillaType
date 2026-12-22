-- Open duels, part two (plans/sharing-friends-duels.md, release 97 and
-- what it left for later). 0057 is reserved for another branch. The
-- Worker also makes these on first use (src/social/open-duels.ts and
-- src/social/duel-series.ts), so either order of deploy and migration
-- works.
--
-- open_duel_logs: the keystroke log of an open duel's maker, kept so
-- that anyone who takes the duel can race the maker's run as a second
-- cursor. Release 97 kept only the numbers its replay gave, which can
-- draw nothing but a steady pace; the log is what lets the cursor slow
-- and quicken where the maker did. It holds keys and their timings for
-- the duel's own text, nothing else, and goes with the duel (30 days
-- after it closes) and with the maker's account.
--
-- duel_series and duel_rounds: a best of three between two friends.
-- The series keeps the two accounts and when it began; each round is an
-- ordinary duel (the duels table), tied to its series and its number
-- here, so a duel row is unchanged. Who won is worked out from the
-- rounds' replayed speeds each time it is asked, so nothing else is
-- stored. Deleted with either account, with Block, and 30 days after
-- the series began, as a duel is.

CREATE TABLE IF NOT EXISTS open_duel_logs (
  code  TEXT PRIMARY KEY REFERENCES open_duels(code) ON DELETE CASCADE,
  log   TEXT NOT NULL
) WITHOUT ROWID;

CREATE TABLE IF NOT EXISTS duel_series (
  id          TEXT PRIMARY KEY,
  a_id        TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  b_id        TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  created_at  TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_duel_series_created ON duel_series(created_at);

CREATE TABLE IF NOT EXISTS duel_rounds (
  duel_id    TEXT PRIMARY KEY REFERENCES duels(id) ON DELETE CASCADE,
  series_id  TEXT NOT NULL REFERENCES duel_series(id) ON DELETE CASCADE,
  round      INTEGER NOT NULL,
  UNIQUE (series_id, round)
);
