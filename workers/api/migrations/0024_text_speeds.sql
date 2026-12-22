-- The typical typist (release 51; src/totals/routes.ts): how many
-- finished runs of each of the site's own texts fell in each speed band,
-- for all time. A row holds a text's key, a band and a count, and
-- nothing about one person or one run. The Worker also makes this table
-- on first use, so it is IF NOT EXISTS. (0023 is release 46's.)
CREATE TABLE IF NOT EXISTS text_speeds (
  text TEXT NOT NULL,
  band INTEGER NOT NULL,
  n    INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (text, band)
) WITHOUT ROWID;
