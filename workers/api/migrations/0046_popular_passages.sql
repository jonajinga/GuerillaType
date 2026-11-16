-- Popular passages (release 74; src/totals/passages.ts,
-- src/assets/js/engine/popular-passages.js): one row per passage of a
-- site book (its slug, the chapter's index and the paragraph's index in
-- that chapter) with how many devices have highlighted it or typed it
-- to the end, and nothing else: no person, run, device, time or
-- address. Nothing ages out. The Worker also makes this table on first
-- use, so it is IF NOT EXISTS. (0042 is held for 70.)
CREATE TABLE IF NOT EXISTS popular_passages (
  book TEXT NOT NULL,
  ch   INTEGER NOT NULL,
  para INTEGER NOT NULL,
  n    INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (book, ch, para)
) WITHOUT ROWID;
