-- A late addition to the purse (src/social/trading-post.ts, add).
--
-- trade_additions: each profile that joined an account after its purse
-- had started and whose own count was then added, once: the profile's
-- id, when, and how many coins and items it brought. The row keeps it to
-- once.
--
-- Additive: the running Worker reads nothing of it. The Worker also
-- makes it on first use. Every row goes with its account.

CREATE TABLE IF NOT EXISTS trade_additions (
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  profile TEXT NOT NULL,
  coins   INTEGER NOT NULL CHECK (coins >= 0),
  items   INTEGER NOT NULL CHECK (items >= 0),
  at      TEXT NOT NULL,
  PRIMARY KEY (user_id, profile)
) WITHOUT ROWID;
