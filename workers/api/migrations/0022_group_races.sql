-- A group race (release 41e; plans/boards.md, "Release 41e, a group
-- race").
--
-- Additive only, so the Worker that is running keeps working between
-- this migration and the deploy of the Worker that reads it.
--
-- Nothing here holds words a person wrote. A race is a group, the
-- account that started it, a board and a seed for engine/ranked.js (the
-- text the Worker picked, as a duel's), and its times. A run is the
-- speed and accuracy the Worker's replay of its keystrokes gave; the
-- keystrokes are not kept. Every row goes when its group is closed or
-- its account deleted, a member's runs in a group go when they leave
-- it, and the hourly sweep (src/sweep.ts) deletes a race and its runs
-- 30 days after it began, as it does a duel.

CREATE TABLE group_races (
  id          TEXT PRIMARY KEY,
  group_id    TEXT NOT NULL REFERENCES friend_groups(id) ON DELETE CASCADE,
  starter_id  TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  board       TEXT NOT NULL,
  seed        INTEGER NOT NULL,
  created_at  TEXT NOT NULL,
  ends_at     TEXT NOT NULL
);
CREATE INDEX idx_group_races_group ON group_races(group_id, ends_at);
CREATE INDEX idx_group_races_created ON group_races(created_at);

-- One run each, the first typed to the end.
CREATE TABLE group_race_runs (
  race_id  TEXT NOT NULL REFERENCES group_races(id) ON DELETE CASCADE,
  user_id  TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  wpm      REAL NOT NULL,
  acc      REAL NOT NULL,
  at       TEXT NOT NULL,
  PRIMARY KEY (race_id, user_id)
);
CREATE INDEX idx_group_race_runs_user ON group_race_runs(user_id);
