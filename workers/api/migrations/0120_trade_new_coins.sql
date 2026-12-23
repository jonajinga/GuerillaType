-- Coins from newer accounts have a limit over 30 days
-- (src/social/trading-post.ts underSum, engine/trading-post.js NEW_COINS).
--
-- trade_new_coins: for each trade in which an account less than 30 days
-- old paid coins, the account they came to, how many, and when. It does
-- not say who sent them. A row is dropped after 30 days, by the hourly
-- sweep (src/sweep.ts, sweepArrivals).
--
-- Additive: the running Worker reads nothing of it. Run it before the
-- Worker that does. Every row goes with its account.

CREATE TABLE IF NOT EXISTS trade_new_coins (
  id      TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  coins   INTEGER NOT NULL CHECK (coins > 0),
  at      TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_trade_new_coins_user ON trade_new_coins(user_id, at);
CREATE INDEX IF NOT EXISTS idx_trade_new_coins_at ON trade_new_coins(at);
