-- Numbered 0031 (16 November 2026): 0030 is release 54's, built on
-- another branch at the same time.
--
-- A rival (release 60; plans/social.md, section 6, and plans/boards.md,
-- "Release 60, a rival").
--
-- Additive only, so the Worker that is running keeps working between
-- this migration and the deploy of the Worker that reads it.
--
-- Nothing here is words a person wrote: accounts, dates, counts and
-- speeds the server measured itself. Every row goes when its account is
-- deleted. Nothing is kept for someone who has not turned Find me a
-- rival on, and turning it off deletes their rows.

-- Who has turned on Find me a rival, under You -> Rival. Off until its
-- owner turns it on; turning it off deletes the row.
--   day      the last day this person's device says it typed, in its
--            own date; kept only while they have a rival
--   prev_id  the rival they had last, so the two are not paired again
--            straight away
--   ended    1 when the rival ended the pairing (or turned the switch
--            off), until the next weekly pairing: the page says only
--            that it ended
CREATE TABLE rival_optins (
  user_id  TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  at       TEXT NOT NULL,
  day      TEXT,
  prev_id  TEXT REFERENCES users(id) ON DELETE SET NULL,
  ended    INTEGER NOT NULL DEFAULT 0
);

-- A pairing: two people who both turned it on, near each other's speed.
-- One rival each, kept by the Worker (social/rival.ts). It lasts until
-- either ends it or turns the switch off, or until the weekly pairing
-- finds their speeds no longer near.
CREATE TABLE rival_pairs (
  a_id  TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  b_id  TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  at    TEXT NOT NULL,
  PRIMARY KEY (a_id, b_id)
);
CREATE INDEX idx_rival_pairs_b ON rival_pairs(b_id);

-- Each week's ranked runs of a person who has the switch on: how many
-- the server replayed and accepted (POST /lb/submit), and the sum of
-- their speeds, so a week's speed is sum / n. Written only while the
-- switch is on. week is the Monday of the UTC week, YYYY-MM-DD. The
-- sweep deletes a week five weeks after it began.
CREATE TABLE rival_speeds (
  user_id  TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  week     TEXT NOT NULL,
  n        INTEGER NOT NULL,
  sum      REAL NOT NULL,
  PRIMARY KEY (user_id, week)
);
CREATE INDEX idx_rival_speeds_week ON rival_speeds(week);

-- The weeks whose pairing has run, so it runs once a week: the first
-- hourly sweep of each UTC week, early on Monday. The sweep deletes a
-- row after eight weeks.
CREATE TABLE rival_weeks (
  week  TEXT PRIMARY KEY,
  at    TEXT NOT NULL
);
