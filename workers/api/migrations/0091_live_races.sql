-- Live races (plans/duels-and-live-races.md, B14; src/live/).
--
-- What a race's room cannot keep. A RaceRoom clears its own storage 10
-- minutes after a race ends, so the results that must last are written
-- here, and deleted by the sweep 30 days after the race began, as a duel's
-- are. Nothing reads these tables yet: the record (D6) and the replay (B4a)
-- arrive in later releases. LIVE_ON is "0", so no room is made and no row
-- is written until the owner switches live races on.
--
-- live_races: one row for each race a room runs. A room is named by a
--   duel's code and "Race again" keeps it, so the code repeats and `id` is
--   the code, a dot and the round (RAID.1, RAID.2). kind is duel or group;
--   board and seed name the text. maker_id is the account that made the
--   room; the race goes with that account.
-- live_race_runs: one row for each counted run, the numbers the service's
--   replay gave and nothing sent by the browser, with the keystroke log
--   itself (what a replay plays, B4a). user_id is the account, null for a
--   signed-out guest, whose row carries guest_id and the codename made for
--   the visit and is tied to no account. place is filled when the race
--   ends. Both tables are made if they are not there yet.
CREATE TABLE IF NOT EXISTS live_races (
  id         TEXT PRIMARY KEY,
  code       TEXT NOT NULL,
  round      INTEGER NOT NULL,
  kind       TEXT NOT NULL,
  board      TEXT NOT NULL,
  seed       INTEGER NOT NULL,
  maker_id   TEXT REFERENCES users(id) ON DELETE CASCADE,
  started_at TEXT NOT NULL,
  ended_at   TEXT
) WITHOUT ROWID;
CREATE INDEX IF NOT EXISTS idx_live_races_started ON live_races(started_at);
CREATE INDEX IF NOT EXISTS idx_live_races_code ON live_races(code);
CREATE TABLE IF NOT EXISTS live_race_runs (
  race_id  TEXT NOT NULL REFERENCES live_races(id) ON DELETE CASCADE,
  user_id  TEXT REFERENCES users(id) ON DELETE CASCADE,
  guest_id TEXT,
  handle   TEXT NOT NULL,
  place    INTEGER,
  wpm      REAL NOT NULL,
  acc      REAL NOT NULL,
  ms       INTEGER NOT NULL,
  log      TEXT NOT NULL,
  PRIMARY KEY (race_id, handle)
) WITHOUT ROWID;
CREATE INDEX IF NOT EXISTS idx_live_race_runs_user ON live_race_runs(user_id);
