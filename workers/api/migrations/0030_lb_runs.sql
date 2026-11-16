-- Most improved (release 54; src/lb/improved.ts, engine/improved.js).
--
-- Numbered 0030: 0029 is release 50's. Additive only, so the Worker
-- that is running keeps working between this migration and the deploy
-- of the Worker that reads it. The Worker also makes this table on first
-- use, so it is IF NOT EXISTS.
--
-- One row per ranked run this Worker replayed and accepted on a board
-- of a windowed test (timed, word, quote, punctuation and code runs),
-- written by POST /lb/submit with the Worker's own speed. lb_entries
-- keeps only a person's best in each window; the gain needs every run,
-- since it is a best this week against the average of the four weeks
-- before. Nothing is back-filled: the first boards come once people
-- have typed runs in both periods after the deploy.
--
-- week: the ISO week of the run's start, "2026-W47", as the boards'
-- weeks. A row is kept while its week is this week or one of the four
-- before it (sweep.ts), and goes at once with Remove my entries
-- (DELETE /lb/me) or the account (the cascade).
CREATE TABLE IF NOT EXISTS lb_runs (
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  board   TEXT NOT NULL,
  week    TEXT NOT NULL,
  wpm     REAL NOT NULL,
  at      TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_lb_runs_board_week ON lb_runs(board, week, user_id);
CREATE INDEX IF NOT EXISTS idx_lb_runs_user ON lb_runs(user_id);
CREATE INDEX IF NOT EXISTS idx_lb_runs_week ON lb_runs(week);
