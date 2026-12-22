-- Shared achievements (release 62; src/social/shared.ts, and the catalog
-- in src/assets/js/social/shared-achievements.js; plans/boards.md,
-- "Release 62, shared achievements").
--
-- Numbered 0033: 0031 is release 60's and 0032 release 61's. Additive
-- only, so the Worker that is running keeps working between this
-- migration and the deploy of the Worker that reads it.
--
-- Nothing here is words a person wrote: an achievement's id from the
-- site's own list, two accounts, times, and a count of duels. Nothing is
-- back-filled: duels finished and chapters typed before the deploy do
-- not count.

-- One row for each of the two friends who earned an achievement
-- together, written for both in one batch, so both earn it at the same
-- moment, and once (the unique key). A row is never deleted while its
-- owner's account stands: not when the two stop being friends, and not
-- by a block (62.4 A, nothing is taken away). When the friend deletes
-- their account, friend_id becomes NULL and the row reads "a former
-- friend". `tie` is a random id the two rows of one pair share, so two
-- former friends' achievements stay apart; it says nothing about either.
-- The second key keeps one pair from earning one achievement twice
-- under two ties.
CREATE TABLE shared_achievements (
  user_id    TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  friend_id  TEXT REFERENCES users(id) ON DELETE SET NULL,
  tie        TEXT NOT NULL,
  ach        TEXT NOT NULL,
  at         TEXT NOT NULL,
  UNIQUE (user_id, tie, ach),
  UNIQUE (user_id, friend_id, ach)
);
CREATE INDEX idx_shared_ach_friend ON shared_achievements(friend_id);

-- How many duels two people finished together, both typing it, every
-- kind (62.3 A, 62.5). lo_id is the smaller of the two ids. Kept while
-- both accounts stand; a block deletes it (social/routes.ts), and what
-- it already earned stays.
CREATE TABLE shared_counts (
  lo_id  TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  hi_id  TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  duels  INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (lo_id, hi_id)
);
CREATE INDEX idx_shared_counts_hi ON shared_counts(hi_id);

-- A duel counted once: set by the run that finished it, so two runs
-- arriving together cannot count it twice.
ALTER TABLE duels ADD COLUMN counted INTEGER NOT NULL DEFAULT 0;

-- A book typed together (migration 0019): for each of the two, the time
-- their device says they last finished a whole chapter of the book, and
-- the time they finished the whole book, as ISO times, or NULL. Sent
-- with the chapter (PUT /together/progress); they go with the row.
ALTER TABLE book_pairs ADD COLUMN a_whole_at TEXT;
ALTER TABLE book_pairs ADD COLUMN b_whole_at TEXT;
ALTER TABLE book_pairs ADD COLUMN a_done_at TEXT;
ALTER TABLE book_pairs ADD COLUMN b_done_at TEXT;
