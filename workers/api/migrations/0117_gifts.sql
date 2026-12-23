-- Gifts between friends (src/social/gifts.ts).
--
-- gifts: one row for each thing given: who gave it and who got it, the
-- thing, what it cost when it was bought to give, what the Shop asks for
-- it, the note (its place in the site's list, or none), whether it was
-- sent secretly and whether the name has been shown since, when it was
-- opened, when it went among the receiver's things, and the coins that
-- came in its place when they had one already. `ok` is the product of
-- every check, made again in the statement that writes the row.
--
-- A gift stays with its receiver when the giver's account goes: from_id
-- is then empty. Every row goes with the receiver's account.
--
-- inbox_prefs.gifts: Let friends give me things, on to begin with.
--
-- Additive: the running Worker reads none of it. Run it before the Worker
-- that does.

CREATE TABLE IF NOT EXISTS gifts (
  id        TEXT PRIMARY KEY,
  from_id   TEXT REFERENCES users(id) ON DELETE SET NULL,
  to_id     TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  item      TEXT NOT NULL,
  price     INTEGER NOT NULL DEFAULT 0,
  worth     INTEGER NOT NULL,
  fresh     INTEGER NOT NULL DEFAULT 0,
  note      INTEGER,
  secret    INTEGER NOT NULL DEFAULT 0,
  named     INTEGER NOT NULL DEFAULT 0,
  guessed   INTEGER NOT NULL DEFAULT 0,
  thanked   INTEGER NOT NULL DEFAULT 0,
  opened_at TEXT,
  held_at   TEXT,
  claim     TEXT,
  paid      INTEGER NOT NULL DEFAULT 0,
  at        TEXT NOT NULL,
  ok        INTEGER NOT NULL CHECK (ok = 1)
);
CREATE INDEX IF NOT EXISTS idx_gifts_from ON gifts(from_id, at);
CREATE INDEX IF NOT EXISTS idx_gifts_to ON gifts(to_id, at);
ALTER TABLE inbox_prefs ADD COLUMN gifts INTEGER NOT NULL DEFAULT 1;
