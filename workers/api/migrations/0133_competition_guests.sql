-- Guests in a competition, and its end (src/comp/competitions.ts;
-- plans/competing.md, release 6).
--
-- Additive only. Until it runs, a visitor is asked to sign in as before,
-- and nothing else changes.
--
-- competition_guests: one row for each person with no account who types
--   in a competition, as competition_scores has one for each account.
--   mark: a scrambled mark of the visit's token (live/guest-token.ts),
--     never the token's id, never an address.
--   handle: the codename made for the visit; shown, with Guest beside it.
--   points, typed, best, joined_at, reached_at: as competition_scores.
--   The hourly sweep takes a guest's row 30 days after the competition
--   ends.
--
-- A competition a visitor makes has no maker_id; play_codes.guest holds
-- the mark of the visit that made it. The sweep takes such a competition
-- whole, 30 days after it ends.
CREATE TABLE IF NOT EXISTS competition_guests (
  code       TEXT NOT NULL REFERENCES competitions(code) ON DELETE CASCADE,
  mark       TEXT NOT NULL,
  handle     TEXT NOT NULL,
  points     REAL NOT NULL DEFAULT 0,
  typed      INTEGER NOT NULL DEFAULT 0,
  best       TEXT NOT NULL DEFAULT '{}',
  joined_at  TEXT NOT NULL,
  reached_at TEXT NULL,
  PRIMARY KEY (code, mark)
) WITHOUT ROWID;
CREATE INDEX IF NOT EXISTS competition_guests_stand ON competition_guests (code, points DESC, reached_at);
CREATE INDEX IF NOT EXISTS competitions_ends ON competitions (ends_at);
