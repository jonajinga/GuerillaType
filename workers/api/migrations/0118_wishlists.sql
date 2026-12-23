-- The wishlist (src/social/wishlist.ts): the things a person would like,
-- in their own order.
--
-- wishlists: one row for each thing, with its place in the order and
-- whether to tell its person when one is listed in Trades. That notice is
-- sent once; `tell` is then 0 until they ask again.
--
-- wishlist_off: a row for each person who turned off showing the list on
-- their public page. It shows to begin with, as every feature does.
--
-- inbox_prefs.wishes: the switch for those notices, on to begin with.
--
-- Additive: the running Worker reads none of it. Run it before the Worker
-- that does. Every row goes with its account.

CREATE TABLE IF NOT EXISTS wishlists (
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  item    TEXT NOT NULL,
  pos     INTEGER NOT NULL,
  tell    INTEGER NOT NULL DEFAULT 1,
  at      TEXT NOT NULL,
  PRIMARY KEY (user_id, item)
) WITHOUT ROWID;
CREATE INDEX IF NOT EXISTS idx_wishlists_item ON wishlists(item, tell, at);
CREATE TABLE IF NOT EXISTS wishlist_off (
  user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  at      TEXT NOT NULL
) WITHOUT ROWID;
ALTER TABLE inbox_prefs ADD COLUMN wishes INTEGER NOT NULL DEFAULT 1;
