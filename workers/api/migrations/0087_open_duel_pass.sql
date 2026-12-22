-- Open duels, Pass it on (plans/duels-and-live-races.md, D4;
-- src/social/open-duels.ts).
--
-- A challenger who beats a duel, and whose run was counted, may make that
-- run their own open duel on the same text, with no second run. For that
-- the service keeps the run's keystroke log, as it keeps the maker's, and
-- the new duel remembers the one it came from.
--
-- open_duel_run_logs: a counted challenger's keystroke log, for the duel
--   it was typed on. Keys and their timings for the duel's own text and
--   nothing else. Kept for as long as the duel is (30 days after it
--   closes), and deleted with the duel or the account. A run that was not
--   counted is not kept, and so cannot be passed on. Runs counted before
--   this have no log and cannot be passed on.
-- open_duels.parent: the code of the duel a duel was passed on from, or
--   null. It is a plain code, not a reference, so the new duel outlives
--   the one it came from; the page says "From BrassKestrel482's duel"
--   while the old one is there, and the maker's page counts how far
--   theirs went ("Passed on 3").
-- idx_open_duels_parent: one person passes a duel on once, so pressing
--   twice answers the duel already made.
CREATE TABLE IF NOT EXISTS open_duel_run_logs (
  code     TEXT NOT NULL REFERENCES open_duels(code) ON DELETE CASCADE,
  user_id  TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  log      TEXT NOT NULL,
  PRIMARY KEY (code, user_id)
) WITHOUT ROWID;
ALTER TABLE open_duels ADD COLUMN parent TEXT;
CREATE UNIQUE INDEX IF NOT EXISTS idx_open_duels_parent ON open_duels(maker_id, parent) WHERE parent IS NOT NULL;
