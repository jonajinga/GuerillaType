-- Selling back (release 196; the owner's answers B17 to B23,
-- notes/decisions-2026-11-24.md; src/social/trading-post.ts, sell).
--
-- Additive: one new table, nothing else touched. Until this runs,
-- POST /trade/sell answers that the Trading Post is not ready, and
-- nothing else changes.
--
-- trade_sales: each item sold back to the Depot, once the Trading Post
--   keeps an account's coins. It records the holding the sale ended
--   (item, got_at, how) and the coins given for it: half of the Depot's
--   price of its grade, rounded down, which is less than that copy cost
--   or was worth, so selling back and buying again never makes coins.
--   The sale, the coins and the holding's removal are one D1 batch, and
--   the coins and the removal happen only if the sale's row was written,
--   which it is only while the item is held, past its cooldown, and not
--   listed or offered.

CREATE TABLE trade_sales (
  id      TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  item    TEXT NOT NULL,
  got_at  TEXT NOT NULL,
  how     TEXT NOT NULL,
  coins   INTEGER NOT NULL CHECK (coins >= 0),
  at      TEXT NOT NULL
);
CREATE INDEX idx_trade_sales_user ON trade_sales(user_id, at);
