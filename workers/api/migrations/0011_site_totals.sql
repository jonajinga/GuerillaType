-- Site totals (release 19; src/totals/routes.ts): the day's counters of
-- what everyone typed, one row per UTC day and counter. No row holds
-- anything about one person or one run. The Worker also makes this table
-- on first use, so it is IF NOT EXISTS.
CREATE TABLE IF NOT EXISTS site_totals (
  day TEXT NOT NULL,
  k   TEXT NOT NULL,
  n   INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (day, k)
) WITHOUT ROWID;
