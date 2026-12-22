-- The rating rebuilt (release 578; plans/rating-and-competition.md, P1).
--
-- Additive only, so the Worker that is running keeps working between
-- this migration and the deploy of the Worker that reads it. The old
-- tables, rating_texts and rating_public, are left for a later migration
-- to drop, once no running Worker writes them.
--
-- A rated run's points are its net speed x the text's difficulty x a
-- length factor (engine/rating.js); the rating sums the best 250 runs,
-- each place weighing 3% less than the one before, never less than a
-- hundredth.

-- One row per season, person and text: their best run on that text that
-- season. text_key is engine/rating.js textKey of a fixed text (a quote,
-- a passage, the Weekly), so one text counts once whichever board it
-- was typed on, or "r" and the ticket's nonce for a test whose words are
-- drawn fresh on each run, where each run is its own text. prior is the
-- text's own difficulty (engine/rating.js priorOf, over the characters
-- the run reached), d the difficulty its points were worked out with,
-- chars the characters it typed that stood, for the length factor.
CREATE TABLE rating_runs (
  season   TEXT NOT NULL,
  user_id  TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  text_key TEXT NOT NULL,
  kind     TEXT NOT NULL,
  board    TEXT NOT NULL,
  layout   TEXT NOT NULL DEFAULT '',
  wpm      REAL NOT NULL,
  acc      REAL NOT NULL DEFAULT 0,
  chars    INTEGER NOT NULL,
  prior    REAL NOT NULL,
  d        REAL NOT NULL,
  points   REAL NOT NULL,
  at       TEXT NOT NULL,
  PRIMARY KEY (season, user_id, text_key)
);
CREATE INDEX idx_rating_runs_user ON rating_runs(user_id, season, points DESC);
CREATE INDEX idx_rating_runs_text ON rating_runs(season, text_key);
CREATE INDEX idx_rating_runs_board ON rating_runs(season, board);

-- The difficulty of each text, and of each board whose words are drawn
-- fresh ("b:" and the board id, where prior is 1 and d is the board's
-- factor, by which each run's own prior is multiplied). n is how many
-- runs taught it, observed what they said; the weekly recompute writes
-- them (release 580). Until then d is the prior.
CREATE TABLE text_difficulty (
  key      TEXT PRIMARY KEY,
  prior    REAL NOT NULL,
  n        INTEGER NOT NULL DEFAULT 0,
  observed REAL,
  d        REAL NOT NULL,
  updated  TEXT NOT NULL
);

-- A season's place, kept when the season closes (release 580); while a
-- season runs, the place is counted when it is asked for. place_of is
-- how many people had a rating that season ("12th of 19").
ALTER TABLE ratings ADD COLUMN place INTEGER;
ALTER TABLE ratings ADD COLUMN place_of INTEGER;

-- Jobs the hourly sweep runs once, such as filling this season's rating
-- from the runs already on the boards.
CREATE TABLE rating_jobs (
  job TEXT PRIMARY KEY,
  at  TEXT NOT NULL
);
