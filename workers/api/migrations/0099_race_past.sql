-- Race this, a race of a past race (release 546; plans/races-more.md,
-- change 6; src/live/past.ts).
--
-- race_past: one row for each race of a past race. code is the new
-- room's code (a race_now room with one seat); race_id is the past race's
-- round (live_races.id); user_id is the person who raced it; ghosts holds
-- the day that race ended, how many of its racers were left out, and each
-- racer raced (their id and speed), so the day's notice can say who beat
-- whom; told is 1 once that notice has gone. Swept after 30 days. Also
-- made on first use by the Worker.
CREATE TABLE IF NOT EXISTS race_past (
  code     TEXT PRIMARY KEY,
  race_id  TEXT NOT NULL,
  user_id  TEXT NOT NULL,
  made_at  TEXT NOT NULL,
  ghosts   TEXT NOT NULL,
  told     INTEGER NOT NULL DEFAULT 0
) WITHOUT ROWID;
CREATE INDEX IF NOT EXISTS idx_race_past_told ON race_past(told, made_at);
