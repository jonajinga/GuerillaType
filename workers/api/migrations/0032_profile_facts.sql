-- Numbered 0032 (16 November 2026): 0030 is release 54's and 0031 is
-- release 60's, built on other branches at the same time.
--
-- Totals worked out from synced profiles (release 19's unfinished part)
-- and People like you (release 61; plans/social.md, section 6, and
-- plans/boards.md, "Release 61, people like you"). See
-- src/totals/people.ts and src/assets/js/engine/profile-totals.js.
--
-- Additive only, so the Worker that is running keeps working between
-- this migration and the deploy of the Worker that reads it. The Worker
-- also makes both tables on first use, so they are IF NOT EXISTS.
--
-- Nothing here is words a person wrote, and nothing is a date of theirs:
-- for each profile in an account, its speed in each of its first five
-- weeks, the ids of the achievements it holds, the slugs of the library
-- books read to their end, and its five hardest letter pairs, as its
-- browser sent them. A row goes when its profile leaves the account
-- (DELETE /sync/:profileId), when its browser is told not to count
-- (DELETE /totals/profile/:profileId), and when the account is deleted.
CREATE TABLE IF NOT EXISTS profile_facts (
  user_id    TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  profile_id TEXT NOT NULL,
  facts      TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  PRIMARY KEY (user_id, profile_id)
) WITHOUT ROWID;

-- The answer everyone is given (GET /totals/profiles), worked out once a
-- UTC day by the hourly sweep from every row above, figures from fewer
-- than ten people already left out. Only the newest day is kept. It
-- names no account, profile or handle.
CREATE TABLE IF NOT EXISTS profile_totals (
  day  TEXT PRIMARY KEY,
  body TEXT NOT NULL
) WITHOUT ROWID;
