-- The daily race (release 542; plans/races-more.md, change 9;
-- src/live/daily-race.ts).
--
-- race_daily: the room of each day's race at 17:00 UTC, by its UTC day,
-- made by the first signed-in person to open the Race page while its lobby
-- is open, so nothing is made on a day nobody comes. Its text and
-- recordings are in race_now, under the same code. Also made on first use.
CREATE TABLE IF NOT EXISTS race_daily (
  day  TEXT PRIMARY KEY,
  code TEXT NOT NULL
) WITHOUT ROWID;
