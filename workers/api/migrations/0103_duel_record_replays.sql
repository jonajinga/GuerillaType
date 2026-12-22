-- Replays from the duel record (release 583; src/social/duel-record.ts).
--
-- duel_results gains the duel each result came from, so a row of Your
-- record can open that duel and its replay:
--   src  'friend' (a duel between friends, duels.id), 'open' (an open
--        duel, open_duels.code) or 'live' (a live duel, its room's code).
--   ref  that id or code.
-- A result kept before this release has neither, and stays a plain row.
--
-- duel_run_logs: the keystroke log of each run of a duel between friends,
--   the one the service replayed and counted, so the two runs can be
--   played back together. Open duels and live races kept theirs already
--   (open_duel_logs, open_duel_run_logs, live_race_runs). Only the two in
--   the duel may fetch them, and not when either turned off Let others
--   replay my races. They go with the duel or with either account.
ALTER TABLE duel_results ADD COLUMN src TEXT;
ALTER TABLE duel_results ADD COLUMN ref TEXT;
CREATE TABLE IF NOT EXISTS duel_run_logs (
  duel_id TEXT NOT NULL REFERENCES duels(id) ON DELETE CASCADE,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  log     TEXT NOT NULL,
  PRIMARY KEY (duel_id, user_id)
) WITHOUT ROWID;
