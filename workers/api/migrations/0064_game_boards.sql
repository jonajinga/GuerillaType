-- The game boards (plans/boards.md, "Game boards"; src/lb/games.ts).
--
-- Additive only, so the Worker that is running keeps working between
-- this migration and the deploy of the Worker that reads it. The Worker
-- also makes these tables on first use, so each is IF NOT EXISTS.
--
-- game_tickets: one row per round a ticket was issued for, until it is
-- spent (POST /lb/games/submit deletes it, so a ticket counts once) or
-- the hourly sweep finds it expired (three hours).
CREATE TABLE IF NOT EXISTS game_tickets (
  nonce     TEXT PRIMARY KEY,
  user_id   TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  board     TEXT NOT NULL,
  issued_at TEXT NOT NULL
) WITHOUT ROWID;
CREATE INDEX IF NOT EXISTS idx_game_tickets_issued ON game_tickets(issued_at);
CREATE INDEX IF NOT EXISTS idx_game_tickets_user ON game_tickets(user_id);

-- game_entries: a person's best round on a game's board in one period:
-- the ISO week ("2026-W48"), the UTC day ("2026-11-24", Ciphers' Daily)
-- or all time ("all"). The score is the one the Worker worked out or
-- bounded; ms is the round's own time, which breaks a tie; acc the
-- share of right keys. A row goes with Remove my entries (DELETE
-- /lb/me) or the account (the cascade). Nothing else of the round is
-- kept: not its keys, not its texts.
CREATE TABLE IF NOT EXISTS game_entries (
  board   TEXT NOT NULL,
  period  TEXT NOT NULL,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  score   INTEGER NOT NULL,
  ms      INTEGER NOT NULL,
  acc     REAL NOT NULL,
  at      TEXT NOT NULL,
  PRIMARY KEY (board, period, user_id)
) WITHOUT ROWID;
CREATE INDEX IF NOT EXISTS idx_game_entries_rank ON game_entries(board, period, score DESC, ms, at);
CREATE INDEX IF NOT EXISTS idx_game_entries_user ON game_entries(user_id);

-- game_daily: the day an account was given Ciphers' Daily dispatch, so
-- each account has one round of it a day, as each has one start of the
-- weekly hour. Kept three days, then swept.
CREATE TABLE IF NOT EXISTS game_daily (
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  day     TEXT NOT NULL,
  at      TEXT NOT NULL,
  PRIMARY KEY (user_id, day)
) WITHOUT ROWID;
