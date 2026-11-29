-- Your quarters in the Trading Post's ledger (plans/quarters.md, Q2b;
-- src/social/trading-post.ts; engine/quarters.js).
--
-- Additive: one new table, nothing else touched. 0072 is the Depot
-- redesign's and 0073 another branch's. Until this runs, the Trading
-- Post works as before, and a quarters purchase through it answers that
-- it is not ready.
--
-- Once an account's coins are the service's (trade_purses), what its
-- quarters cost is spent here too, so the service sells the steps, the
-- things, the kinds and the styles of your quarters as it sells gear.
-- Quarters are never traded, so they are not holdings: a row here is
-- only what was bought, at the quarters tables' price.
--
-- trade_quarters: one row for each quarters purchase of an account,
--   keyed as the browser keeps it ("q:step-2", "q:shelf-brass",
--   "q:kind-tree", "q:style-treehut"), with what it cost, when, and how:
--   import (counted by the one import) or buy (bought through the
--   service). An account buys each once. A row goes with its account.
CREATE TABLE IF NOT EXISTS trade_quarters (
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  key     TEXT NOT NULL,
  price   INTEGER NOT NULL CHECK (price > 0),
  at      TEXT NOT NULL,
  how     TEXT NOT NULL CHECK (how IN ('import', 'buy')),
  PRIMARY KEY (user_id, key)
) WITHOUT ROWID;
