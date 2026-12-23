-- The lock on an adult's place on a shared computer (plans/families.md,
-- "The lock"; src/auth/place.ts).
--
-- One row for each sign-in that has six numbers set, or that has been put
-- away. It holds only what the account needs to come back: when it was put
-- away, how many wrong tries were made, the hash of a secret made from the
-- six numbers and a salt that never leaves the browser, and, when the
-- person opens it from another device, the moment they did. `browser` is
-- "Chrome on Windows", so that they can tell which computer it is. It says
-- nothing of anyone else, and not who the place was put away for.
--
-- `id` is the hash of the sign-in's token, as in sessions. While a place is
-- put away it has no row in sessions, so nothing on the service answers for
-- it. The row goes with the account, when the person ends it from another
-- device, or a year after the place was put away.
--
-- Additive, and safe to run twice. The Worker also makes it on first use,
-- so a Worker deployed before this runs answers as it should.
CREATE TABLE IF NOT EXISTS places (
  id          TEXT PRIMARY KEY,
  user_id     TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  browser     TEXT NOT NULL,
  put_away_at TEXT,
  tries       INTEGER NOT NULL DEFAULT 0,
  lock_hash   TEXT,
  let_in_at   TEXT
) WITHOUT ROWID;
CREATE INDEX IF NOT EXISTS idx_places_user ON places(user_id);
