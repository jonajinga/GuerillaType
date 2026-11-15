-- The rating, seasons and tiers (release 37; plans/boards.md, Q6 to Q10).
--
-- Numbered 0017: 0015 belongs to release 38 and 0016 to release 39.
-- Additive only, so the Worker that is running keeps working between
-- this migration and the deploy of the Worker that reads it.
--
-- Only runs this Worker replayed and accepted on a rated board (quotes
-- and passages, engine/rating.js) reach these tables, through
-- POST /lb/submit. Nothing is back-filled: a season's rating begins with
-- the first rated run after the deploy.

-- One row per season, person and text: their best points on that text
-- that season. text_key is engine/rating.js textKey of the text, so one
-- quote counts once whichever board it was typed on. board is the board
-- the best run was typed on.
CREATE TABLE rating_texts (
  season   TEXT NOT NULL,
  user_id  TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  text_key TEXT NOT NULL,
  board    TEXT NOT NULL,
  points   REAL NOT NULL,
  at       TEXT NOT NULL,
  PRIMARY KEY (season, user_id, text_key)
);
CREATE INDEX idx_rating_texts_user ON rating_texts(user_id);

-- One row per season and person: the rating worked out from their
-- rating_texts rows, kept so the season's board is one indexed read.
CREATE TABLE ratings (
  season  TEXT NOT NULL,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  points  REAL NOT NULL,
  texts   INTEGER NOT NULL,
  at      TEXT NOT NULL,
  PRIMARY KEY (season, user_id)
);
CREATE INDEX idx_ratings_rank ON ratings(season, points DESC, at);
CREATE INDEX idx_ratings_user ON ratings(user_id);

-- The switch on Your public page (Q10). A row means it is on; no row
-- means off, which is the default. Nobody else sees a person's rating
-- or tier while it is off.
CREATE TABLE rating_public (
  user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  at      TEXT NOT NULL
);
