-- A gift exchange among friends, called Secret Santa in December
-- (src/social/exchanges.ts).
--
-- exchanges: who started it, the most to spend, when it opens, and its
-- state: open (people are answering), drawn, done, or off. `busy` holds
-- it for the one request changing it.
--
-- exchange_people: one row for each person asked. `joined` is 0 until
-- they join; `aside` is the coins set aside from their purse; `gives_to`
-- is the person drawn for them, known to them alone until it opens; then
-- the present they chose, a thing of theirs (with when and how it came,
-- to give it back as it was) or one from the Shop, and its note. `done`
-- marks a row whose present has been given or whose things went back, so
-- neither happens twice.
--
-- gifts.exchange: the exchange a gift was part of.
--
-- Additive: the running Worker reads none of it. Run it before the Worker
-- that does. A person's row goes with their account; the service first
-- closes the circle around them.

CREATE TABLE IF NOT EXISTS exchanges (
  id        TEXT PRIMARY KEY,
  by_id     TEXT REFERENCES users(id) ON DELETE SET NULL,
  most      INTEGER NOT NULL CHECK (most > 0),
  opens_at  TEXT NOT NULL,
  state     TEXT NOT NULL DEFAULT 'open' CHECK (state IN ('open', 'drawn', 'done', 'off')),
  busy      TEXT,
  busy_at   TEXT,
  at        TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_exchanges_state ON exchanges(state, opens_at);
CREATE TABLE IF NOT EXISTS exchange_people (
  exchange_id TEXT NOT NULL REFERENCES exchanges(id) ON DELETE CASCADE,
  user_id     TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  joined      INTEGER NOT NULL DEFAULT 0,
  aside       INTEGER NOT NULL DEFAULT 0 CHECK (aside >= 0),
  gives_to    TEXT,
  item        TEXT,
  source      TEXT CHECK (source IN ('mine', 'shop')),
  got_at      TEXT,
  how         TEXT,
  note        INTEGER,
  done        TEXT,
  at          TEXT NOT NULL,
  PRIMARY KEY (exchange_id, user_id)
) WITHOUT ROWID;
CREATE INDEX IF NOT EXISTS idx_exchange_people_user ON exchange_people(user_id);
ALTER TABLE gifts ADD COLUMN exchange TEXT;
