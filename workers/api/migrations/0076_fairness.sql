-- Fair boards and fair trades (release 246; src/lb/fairness.ts and
-- src/social/trading-post.ts).
--
-- Additive: four new tables, nothing else touched. The Worker also makes
-- each on first use, so a Worker deployed before this runs answers as it
-- should.
--
-- lb_logs: one row for each keystroke log a board, a duel or a camp race
--   accepted: a fingerprint of the log (`hash`, SHA-256 of its keys and
--   gaps) and where it was accepted. A log whose fingerprint is here is
--   refused by every board and counts nothing more, so one typed run
--   counts once. On a board whose text is the same for everyone (the
--   daily, weekly and yearly boards, the weekly hour and a quote's own
--   board) the row also keeps a fingerprint of the keys alone (`ops`)
--   and the gaps between them, so a copy of someone's run, sped up or
--   slowed, is refused too; Remove my entries clears the account and the
--   gaps, and the hourly sweep clears the gaps once the period is over
--   and the row a year on. Deleting the account leaves only the
--   fingerprint, which names nobody.
-- lb_pending: a run faster than the boards show at once, kept until the
--   owner clears it from the desk (its rows are then written as any
--   run's) or removes it. Its keystroke log is in R2 under the account's
--   prefix (proof_key), as an entry's is.
-- trade_arrivals: GuerillaCoin a trade brought, on its way: they reach
--   the purse at `due`, three days after the trade.
-- trade_import_owed: the one import of a new account whose coins have
--   not all arrived: `total` is what the import counted; the purse's
--   imported_coins is what has arrived so far, and the rest arrives as
--   the account ages (engine/trading-post.js, importAllowance). The row
--   goes once all has arrived.
CREATE TABLE IF NOT EXISTS lb_logs (
  hash    TEXT PRIMARY KEY,
  board   TEXT NOT NULL,
  period  TEXT NOT NULL,
  user_id TEXT REFERENCES users(id) ON DELETE SET NULL,
  ops     TEXT,
  gaps    TEXT,
  at      TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_lb_logs_ops ON lb_logs(board, period, ops);
CREATE INDEX IF NOT EXISTS idx_lb_logs_user ON lb_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_lb_logs_at ON lb_logs(at);

CREATE TABLE IF NOT EXISTS lb_pending (
  id          TEXT PRIMARY KEY,
  user_id     TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  board       TEXT NOT NULL,
  layout      TEXT NOT NULL,
  seed        INTEGER NOT NULL,
  start_ms    INTEGER NOT NULL,
  wpm         REAL NOT NULL,
  raw         REAL NOT NULL,
  acc         REAL NOT NULL,
  consistency REAL NOT NULL,
  ms          INTEGER NOT NULL,
  chars       INTEGER NOT NULL,
  correct     INTEGER NOT NULL,
  proof_key   TEXT NOT NULL,
  at          TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_lb_pending_user ON lb_pending(user_id, board);

CREATE TABLE IF NOT EXISTS trade_arrivals (
  id      TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  coins   INTEGER NOT NULL CHECK (coins > 0),
  due     TEXT NOT NULL,
  ref     TEXT NOT NULL,
  at      TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_trade_arrivals_user ON trade_arrivals(user_id, due);

CREATE TABLE IF NOT EXISTS trade_import_owed (
  user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  total   INTEGER NOT NULL CHECK (total >= 0),
  at      TEXT NOT NULL
) WITHOUT ROWID;
