-- Brackets and relays (release 68; plans/boards.md, "Release 68,
-- brackets and relays").
--
-- Additive only, so the Worker that is running keeps working between
-- this migration and the deploy of the Worker that reads it. Numbered
-- 0040 because releases 61 to 67, on branches of their own, hold 0032
-- to 0039; none of them touches these tables.
--
-- Nothing here holds words a person wrote. A bracket is a group, the
-- account that started it, whether the handicap is on, and its rounds;
-- a match is two accounts, a board and a seed for engine/ranked.js (the
-- text the Worker picked, as a duel's), the speed and accuracy the
-- Worker's replay gave each (with the handicap, each one's average), and
-- who went through. A relay is a group,
-- a board and a seed, and for each part, who holds it and the time the
-- Worker's replay gave it. The keystrokes are not kept. Every row goes
-- when its group is closed, and the hourly sweep (src/sweep.ts) deletes
-- a bracket or a relay, with its rows, 30 days after it began, as it
-- does a group race. A member who leaves the group takes their speeds
-- out of its brackets; a part they typed in its relay keeps its time,
-- with no account to it.

CREATE TABLE brackets (
  id             TEXT PRIMARY KEY,
  group_id       TEXT NOT NULL REFERENCES friend_groups(id) ON DELETE CASCADE,
  starter_id     TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  handicap       INTEGER NOT NULL DEFAULT 0,  -- 68.4: off unless the maker turns it on
  rounds         INTEGER NOT NULL,
  round          INTEGER NOT NULL,            -- the round open now, from 1
  round_ends_at  TEXT NOT NULL,
  winner_id      TEXT REFERENCES users(id) ON DELETE SET NULL,
  created_at     TEXT NOT NULL,
  ended_at       TEXT
);
CREATE INDEX idx_brackets_group ON brackets(group_id, created_at);
CREATE INDEX idx_brackets_created ON brackets(created_at);

-- Who was seeded, and who has left (68: each person can leave at any time).
CREATE TABLE bracket_players (
  bracket_id  TEXT NOT NULL REFERENCES brackets(id) ON DELETE CASCADE,
  user_id     TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  left_at     TEXT,
  PRIMARY KEY (bracket_id, user_id)
);
CREATE INDEX idx_bracket_players_user ON bracket_players(user_id);

-- One duel of the bracket. A side with no account is a bye, or someone
-- whose account is gone. `winner` is 'a', 'b' or 'none' once decided,
-- and `how` says why: played, bye, left, time or random (68.2).
CREATE TABLE bracket_matches (
  id              TEXT PRIMARY KEY,
  bracket_id      TEXT NOT NULL REFERENCES brackets(id) ON DELETE CASCADE,
  round           INTEGER NOT NULL,
  slot            INTEGER NOT NULL,
  a_id            TEXT REFERENCES users(id) ON DELETE SET NULL,
  b_id            TEXT REFERENCES users(id) ON DELETE SET NULL,
  board           TEXT NOT NULL,
  seed            INTEGER NOT NULL,
  a_wpm REAL, a_acc REAL, a_at TEXT, a_avg REAL, a_avg_replayed INTEGER,
  b_wpm REAL, b_acc REAL, b_at TEXT, b_avg REAL, b_avg_replayed INTEGER,
  winner          TEXT,
  how             TEXT,
  decided_at      TEXT,
  UNIQUE (bracket_id, round, slot)
);
CREATE INDEX idx_bracket_matches_a ON bracket_matches(a_id);
CREATE INDEX idx_bracket_matches_b ON bracket_matches(b_id);

CREATE TABLE relays (
  id          TEXT PRIMARY KEY,
  group_id    TEXT NOT NULL REFERENCES friend_groups(id) ON DELETE CASCADE,
  starter_id  TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  board       TEXT NOT NULL,
  seed        INTEGER NOT NULL,
  parts       INTEGER NOT NULL,
  turn_at     TEXT NOT NULL,     -- when the part open now was handed on
  created_at  TEXT NOT NULL,
  ended_at    TEXT,
  finished    INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX idx_relays_group ON relays(group_id, created_at);
CREATE INDEX idx_relays_created ON relays(created_at);

-- The order the Worker drew (68.3), and who is out: left, or passed over.
CREATE TABLE relay_members (
  relay_id  TEXT NOT NULL REFERENCES relays(id) ON DELETE CASCADE,
  user_id   TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  pos       INTEGER NOT NULL,
  out_at    TEXT,
  PRIMARY KEY (relay_id, user_id)
);
CREATE INDEX idx_relay_members_user ON relay_members(user_id);

-- Each part: who holds it now (68.5: the next member takes the part of
-- one who leaves), and once typed, its replayed time in milliseconds.
CREATE TABLE relay_parts (
  relay_id  TEXT NOT NULL REFERENCES relays(id) ON DELETE CASCADE,
  idx       INTEGER NOT NULL,
  user_id   TEXT REFERENCES users(id) ON DELETE SET NULL,
  ms        INTEGER,
  at        TEXT,
  PRIMARY KEY (relay_id, idx)
);
CREATE INDEX idx_relay_parts_user ON relay_parts(user_id);
