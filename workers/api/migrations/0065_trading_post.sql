-- The Trading Post (plans/guerrilla-theme.md, "The Trading Post";
-- plans/boards.md, "The Trading Post"; src/social/trading-post.ts).
--
-- Additive: six new tables, nothing else touched. 0064 is another
-- branch's. Until this runs, every /trade route answers that the
-- Trading Post is not ready, and nothing else changes.
--
-- Written only by the account service. The browser never writes a row
-- here; it asks, and the service checks the ask against these tables.
--
-- trade_purses: one row an account, made the first time it opens the
--   Trading Post, from that browser's own count of its GuerillaCoin
--   (engine/depot.js, release 153), once. imported_at, imported_coins
--   and imported_items record that one import, which trusted the
--   browser once; after it, coins change only by a credit, a purchase
--   or a trade, each checked here. coins is never below zero.
-- trade_holdings: what each account owns. got_at is when the item came
--   to this account, which starts its cooldown; how is import, buy or
--   trade; serial is a Unique item's number in its run (none has one
--   yet). An account holds one of each item, so an item can never be
--   copied: a trade moves its row.
-- trade_credits: each mission, campaign and supply drop credited, once
--   (ref is the mission's id, or drop:<day>), with its coins.
-- trade_listings: an item offered, what is wanted for it (an item or
--   coins), and who may see it (everyone, the default, or friends).
--   A listing closes when it is traded, withdrawn, or its item goes.
-- trade_offers: a fixed offer on a listing: what the offerer gives,
--   the trader's one counter, and where it stands.
-- trade_log: each finished trade. Its ok column is the swap's guard:
--   it holds the product of every check (the listing open, each side
--   owning what it gives and not what it gets, the coins there, the
--   offer still standing), made in the same batch as the swap, so if
--   anything changed since the service looked, the CHECK fails and the
--   whole batch, the swap with it, is rolled back.
--
-- Every row goes with its account (the foreign keys cascade).

CREATE TABLE trade_purses (
  user_id        TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  coins          INTEGER NOT NULL CHECK (coins >= 0),
  imported_at    TEXT NOT NULL,
  imported_coins INTEGER NOT NULL,
  imported_items INTEGER NOT NULL,
  updated_at     TEXT NOT NULL
);

CREATE TABLE trade_holdings (
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  item    TEXT NOT NULL,
  serial  INTEGER,
  got_at  TEXT NOT NULL,
  how     TEXT NOT NULL CHECK (how IN ('import', 'buy', 'trade')),
  PRIMARY KEY (user_id, item)
);

CREATE TABLE trade_credits (
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  ref     TEXT NOT NULL,
  coins   INTEGER NOT NULL CHECK (coins > 0),
  at      TEXT NOT NULL,
  how     TEXT NOT NULL CHECK (how IN ('import', 'earned')),
  PRIMARY KEY (user_id, ref)
);

CREATE TABLE trade_listings (
  id          TEXT PRIMARY KEY,
  user_id     TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  item        TEXT NOT NULL,
  want_item   TEXT,
  want_coins  INTEGER CHECK (want_coins IS NULL OR want_coins > 0),
  audience    TEXT NOT NULL DEFAULT 'everyone' CHECK (audience IN ('everyone', 'friends')),
  created_at  TEXT NOT NULL,
  closed_at   TEXT,
  closed_how  TEXT CHECK (closed_how IS NULL OR closed_how IN ('traded', 'withdrawn', 'gone')),
  CHECK ((want_item IS NULL) <> (want_coins IS NULL))
);
-- One open listing of an item per person.
CREATE UNIQUE INDEX idx_trade_listings_open ON trade_listings(user_id, item) WHERE closed_at IS NULL;
CREATE INDEX idx_trade_listings_list ON trade_listings(closed_at, created_at);

CREATE TABLE trade_offers (
  id            TEXT PRIMARY KEY,
  listing_id    TEXT NOT NULL REFERENCES trade_listings(id) ON DELETE CASCADE,
  from_id       TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  give_item     TEXT,
  give_coins    INTEGER CHECK (give_coins IS NULL OR give_coins > 0),
  counter_item  TEXT,
  counter_coins INTEGER CHECK (counter_coins IS NULL OR counter_coins > 0),
  state         TEXT NOT NULL CHECK (state IN ('open', 'countered', 'done', 'declined', 'withdrawn', 'void')),
  created_at    TEXT NOT NULL,
  updated_at    TEXT NOT NULL,
  CHECK ((give_item IS NULL) <> (give_coins IS NULL))
);
CREATE INDEX idx_trade_offers_listing ON trade_offers(listing_id, state);
CREATE INDEX idx_trade_offers_from ON trade_offers(from_id, state);

CREATE TABLE trade_log (
  id          TEXT PRIMARY KEY,
  listing_id  TEXT NOT NULL,
  offer_id    TEXT,
  a_id        TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  a_item      TEXT NOT NULL,
  b_id        TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  b_item      TEXT,
  b_coins     INTEGER,
  at          TEXT NOT NULL,
  ok          INTEGER NOT NULL CHECK (ok = 1)
);
CREATE INDEX idx_trade_log_a ON trade_log(a_id, at);
CREATE INDEX idx_trade_log_b ON trade_log(b_id, at);
