-- The duel record (plans/duels-and-live-races.md, D6; src/social/duel-record.ts).
--
-- A duel is deleted 30 days after it closes, so it left no count, and a
-- rival was a person you could not remember beating. This keeps a count
-- for each pair of people who dueled, and the last ten results.
--
-- duel_record: one row for a pair, the two ids ordered (a_id < b_id) so a
--   pair has one row. Three counts and the time of the last result. No
--   run, no text and no keystrokes.
-- duel_results: the speeds and the date of the last ten duels between the
--   pair, kept for the detail a person opens from their record. Older
--   ones are deleted as a new one is added.
--
-- Only the two see their record. Both are deleted with either account,
-- and at once for a person who turns off Keep my duel record (an opt_outs
-- row, `duel_record`, which starts on: no row means kept). They outlive
-- the duels themselves, which the sweep deletes after 30 days.
CREATE TABLE IF NOT EXISTS duel_record (
  a_id    TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  b_id    TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  a_wins  INTEGER NOT NULL DEFAULT 0,
  b_wins  INTEGER NOT NULL DEFAULT 0,
  ties    INTEGER NOT NULL DEFAULT 0,
  last_at TEXT NOT NULL,
  PRIMARY KEY (a_id, b_id)
) WITHOUT ROWID;
CREATE INDEX IF NOT EXISTS idx_duel_record_b ON duel_record(b_id);
CREATE TABLE IF NOT EXISTS duel_results (
  id    INTEGER PRIMARY KEY AUTOINCREMENT,
  a_id  TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  b_id  TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  a_wpm REAL NOT NULL,
  b_wpm REAL NOT NULL,
  kind  TEXT NOT NULL,
  at    TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_duel_results_pair ON duel_results(a_id, b_id, id);
