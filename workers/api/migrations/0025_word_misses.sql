-- Words everyone misses (release 53; src/totals/routes.ts): how many
-- finished runs each UTC day named a word of the site's list of a
-- language as the word they mistyped most. A row holds a day, a
-- language, a word of the site's own list and a count, and nothing about
-- one person or one run. Kept 15 days (sweep.ts). The Worker also makes
-- this table on first use, so it is IF NOT EXISTS. (0023 is release 46's,
-- 0024 release 51's.)
CREATE TABLE IF NOT EXISTS word_misses (
  day  TEXT NOT NULL,
  lang TEXT NOT NULL,
  word TEXT NOT NULL,
  n    INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (lang, day, word)
) WITHOUT ROWID;
