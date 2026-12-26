-- The open track (src/live/open-track.ts; plans/racing.md, section 5): a
-- Race now's text stays open to the next person near that speed for its
-- first seconds, so two people who press a few seconds apart race the
-- same text, each on a clock of their own.
--
-- One row for each Race now a signed-in person starts. Additive only: the
-- Worker that is running never reads it, and the Worker that does is
-- quiet where it is missing.
--
-- code: the race's own code, as race_now has it.
-- track: the code of the first race on this text; a race that began the
--   text has its own code here.
-- board, seed: the text.
-- wpm: the figure its racer was matched by, for the next person's match.
-- user_id: who races it. Never shown by this table: what another person
--   sees of them is what watching their race shows, under the same
--   switches and blocks.
-- began_at: when it was made, in ms. The sweep takes a row out an hour on.
CREATE TABLE IF NOT EXISTS race_open_texts (
  code     TEXT PRIMARY KEY,
  track    TEXT NOT NULL,
  board    TEXT NOT NULL,
  seed     INTEGER NOT NULL,
  wpm      REAL,
  user_id  TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  began_at INTEGER NOT NULL
) WITHOUT ROWID;
CREATE INDEX IF NOT EXISTS race_open_texts_began ON race_open_texts (began_at);
CREATE INDEX IF NOT EXISTS race_open_texts_track ON race_open_texts (track);
