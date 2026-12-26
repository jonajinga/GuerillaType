-- A golf match by a link (src/play/golf.ts; plans/golf-match.md, sections
-- 4 and 9): nine holes drawn from a seed, the same for two to four people,
-- each of whom plays them once, in their own time.
--
-- Additive only. Until it runs, a match cannot be made, and nothing else
-- changes.
--
-- golf_matches: one row under each code of the kind 'golf' in play_codes,
--   which says who made it and when it ends.
--   seed: the holes, drawn from it as the short course is drawn from a
--     ticket's seed.
--   from_code: the match that this one was made after, by Again. NULL for
--     any other.
-- golf_rounds: one row for each person with a round.
--   who: the account's id, or 'g:' and a scrambled mark of a visit's token
--     (live/guest-token.ts), never the token's id, never an address.
--   user_id: the account; NULL for a guest.
--   handle: a guest's codename, made for the visit; NULL for an account,
--     whose codename may change.
--   strokes: the nine holes' strokes over par, as "0,1,0,3,...". NULL
--     while the round is not finished.
--   over: their sum.
-- No keys and no texts are kept. The hourly sweep takes a match whole, 30
-- days after it ends.
CREATE TABLE IF NOT EXISTS golf_matches (
  code      TEXT PRIMARY KEY REFERENCES play_codes(code) ON DELETE CASCADE,
  seed      INTEGER NOT NULL,
  from_code TEXT NULL
) WITHOUT ROWID;
CREATE TABLE IF NOT EXISTS golf_rounds (
  code     TEXT NOT NULL REFERENCES golf_matches(code) ON DELETE CASCADE,
  who      TEXT NOT NULL,
  user_id  TEXT NULL REFERENCES users(id) ON DELETE CASCADE,
  handle   TEXT NULL,
  begun_at TEXT NOT NULL,
  in_at    TEXT NULL,
  strokes  TEXT NULL,
  over     INTEGER NULL,
  PRIMARY KEY (code, who)
) WITHOUT ROWID;
CREATE INDEX IF NOT EXISTS golf_rounds_user ON golf_rounds (user_id);
