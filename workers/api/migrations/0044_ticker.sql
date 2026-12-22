-- A quiet ticker (release 72; src/totals/routes.ts,
-- src/assets/js/engine/ticker.js): the last few anonymous events, one
-- row a minute and kind (a library book read to its end, a personal
-- best, a lesson stage passed), with a book's slug for a book and
-- nothing else: no person, run, device or address. A row is deleted 16
-- minutes after its minute (with the next event, and by sweep.ts). The
-- Worker also makes this table on first use, so it is IF NOT EXISTS.
-- (0033 to 0041 and 0043 are taken by releases 55 and 62 to 71, and
-- 0042 is held for 70.)
CREATE TABLE IF NOT EXISTS ticker (
  m    INTEGER NOT NULL,
  kind TEXT NOT NULL,
  book TEXT NOT NULL DEFAULT '',
  PRIMARY KEY (m, kind)
) WITHOUT ROWID;
