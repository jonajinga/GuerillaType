-- The endless runs' boards (plans/boards.md, "Endless runs";
-- src/lb/sequences.ts).
--
-- Additive only, so the Worker that is running keeps working between
-- this migration and the deploy of the Worker that reads it. The Worker
-- also makes these tables on first use, so each is IF NOT EXISTS.
--
-- seq_tickets: one row per run a ticket was issued for, until it is
-- spent (POST /lb/sequences/submit deletes it, so a ticket counts once)
-- or the hourly sweep finds it expired (a day).
CREATE TABLE IF NOT EXISTS seq_tickets (
  nonce     TEXT PRIMARY KEY,
  user_id   TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  board     TEXT NOT NULL,
  issued_at TEXT NOT NULL
) WITHOUT ROWID;
CREATE INDEX IF NOT EXISTS idx_seq_tickets_issued ON seq_tickets(issued_at);
CREATE INDEX IF NOT EXISTS idx_seq_tickets_user ON seq_tickets(user_id);

-- seq_entries: a person's best run on a board in one period: the ISO
-- week ("2026-W48"), all time ("all"), or for Pi Day its UTC day
-- ("2027-03-14"), which is kept afterward as a past board. score is the
-- items the Worker's replay reached (digits after the point, numbers,
-- names); ms the run's time from the first key to the last right one,
-- which breaks a tie; chars the right keys and errors the wrong ones.
-- A row goes with Remove my entries (DELETE /lb/me) or the account (the
-- cascade). Nothing else of the run is kept: not its keys.
CREATE TABLE IF NOT EXISTS seq_entries (
  board   TEXT NOT NULL,
  period  TEXT NOT NULL,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  score   INTEGER NOT NULL,
  ms      INTEGER NOT NULL,
  chars   INTEGER NOT NULL,
  errors  INTEGER NOT NULL,
  at      TEXT NOT NULL,
  PRIMARY KEY (board, period, user_id)
) WITHOUT ROWID;
CREATE INDEX IF NOT EXISTS idx_seq_entries_rank ON seq_entries(board, period, score DESC, ms, at);
CREATE INDEX IF NOT EXISTS idx_seq_entries_user ON seq_entries(user_id);

-- seq_near_end: the farthest a run has come in a constant's digits,
-- once it is within a tenth of the digits the site ships, so the owner
-- knows to ship more (scripts/build-digits.mjs, DIGITS). One row a
-- constant, with no account in it.
CREATE TABLE IF NOT EXISTS seq_near_end (
  constant TEXT PRIMARY KEY,
  reached  INTEGER NOT NULL,
  shipped  INTEGER NOT NULL,
  at       TEXT NOT NULL
) WITHOUT ROWID;
