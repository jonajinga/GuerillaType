-- The site's book (release 64; src/totals/routes.ts,
-- src/assets/js/engine/site-book.js): for each season's book, each
-- chapter's count of characters typed correctly in runs of it while it
-- was the open chapter, and how many runs added to it. A row holds a
-- season key ("2026-Q4:alice-in-wonderland"), a chapter's index and two
-- counts, and nothing about one person or one run. The page's progress
-- is computed from these rows alone. The Worker also makes this table
-- on first use, so it is IF NOT EXISTS. (0032 to 0035 are releases 61,
-- 62, 55 and 63.)
CREATE TABLE IF NOT EXISTS site_book (
  season TEXT NOT NULL,
  ch     INTEGER NOT NULL,
  n      INTEGER NOT NULL DEFAULT 0,
  runs   INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (season, ch)
) WITHOUT ROWID;
