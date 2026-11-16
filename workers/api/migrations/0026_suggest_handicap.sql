-- Numbered 0026 (16 November 2026): 0023 is release 46's, 0024 release
-- 51's and 0025 release 53's.
--
-- Suggest to a friend (release 57; plans/boards.md, "Releases 57 and
-- 58").
--
-- Additive only, so the Worker that is running keeps working between
-- this migration and the deploy of the Worker that reads it.
--
-- A suggestion is a notice (migration 0014) of the kind 'suggest'. Its
-- data is JSON the Worker builds itself from a checked item: a kind and
-- an id of the site's own (a book, a quote, a poem, a shelf or a theme),
-- or a test as a mode, a length and one of the site's 1,000-word lists.
-- Nothing in it is words a person wrote. It goes after 30 days with
-- every other notice (src/sweep.ts), or when either account is deleted.

-- The Inbox page's switch, "Suggestions from friends": off until its
-- owner turns it on.
ALTER TABLE inbox_prefs ADD COLUMN suggestions INTEGER NOT NULL DEFAULT 0;

-- How many suggestions one account sent on a UTC day: at most 5
-- (social/suggest.ts). Each is also one of the day's 20 sends
-- (send_budget). The sweep deletes a day's count after two days.
CREATE TABLE suggest_budget (
  user_id  TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  day      TEXT NOT NULL,
  n        INTEGER NOT NULL,
  PRIMARY KEY (user_id, day)
);
