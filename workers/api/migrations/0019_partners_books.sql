-- Numbered 0019 (15 November 2026): 0017 and 0018 went to release 37's rating and release 36's place record, which ship first.
-- Study partners and books typed together (release 39; plans/boards.md,
-- "Release 39", F9 and F10).
--
-- Additive only, so the Worker that is running keeps working between
-- this migration and the deploy of the Worker that reads it. A table of
-- its own after 0016, so a database that already has 0016 needs nothing
-- redone.
--
-- Nothing here holds words a person wrote: a day is a date, a book is
-- its id in the site's library, a chapter is a number. Every row goes
-- when either account is deleted, and a block deletes every row between
-- the two (src/social/routes.ts).

-- A study partner (F9): two friends, one partner each. The first asks;
-- the row waits with joined = 0 until the second says yes. Each
-- partner's own device reports the last day it typed, as its own date.
CREATE TABLE study_partners (
  a_id    TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,   -- who asked
  b_id    TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,   -- who was asked
  joined  INTEGER NOT NULL DEFAULT 0,
  a_day   TEXT,     -- YYYY-MM-DD, the last day a typed
  b_day   TEXT,
  at      TEXT NOT NULL,
  PRIMARY KEY (a_id, b_id)
);
CREATE INDEX idx_partners_b ON study_partners(b_id);

-- A book typed together (F10): two friends and one of the site's books.
-- Each one's device reports the chapter it has reached.
CREATE TABLE book_pairs (
  id      TEXT PRIMARY KEY,
  book    TEXT NOT NULL,    -- the book's id in the site's library
  a_id    TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,   -- who asked
  b_id    TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  joined  INTEGER NOT NULL DEFAULT 0,
  a_ch    INTEGER,
  b_ch    INTEGER,
  at      TEXT NOT NULL
);
CREATE INDEX idx_book_pairs_a ON book_pairs(a_id);
CREATE INDEX idx_book_pairs_b ON book_pairs(b_id);
