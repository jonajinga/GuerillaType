-- The purse's first import and its earnings are checked (release 612b;
-- src/social/trading-post.ts, engine/trading-post.js importHolds).
--
-- trade_import_holds: for a new account, each item its first count
-- brought that waits before it can be sold back or traded, and the day
-- it can go, set by the account's age as its coins are. The row goes on
-- that day, when the purse is next read. An account whose first count
-- came before this release has no row, and nothing it holds waits.
--
-- Additive: the running Worker reads nothing of it. The Worker also
-- makes it on first use. Every row goes with its account.

CREATE TABLE IF NOT EXISTS trade_import_holds (
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  item    TEXT NOT NULL,
  due     TEXT NOT NULL,
  PRIMARY KEY (user_id, item)
) WITHOUT ROWID;
