-- The friends feed and small friend groups (release 39; plans/boards.md,
-- "Release 39", F1 to F10, Limits and Groups first).
--
-- Additive only, so the Worker that is running keeps working between
-- this migration and the deploy of the Worker that reads it. Numbered
-- 0016 because release 38 holds 0015; the two touch different tables.
--
-- Nothing here holds words a person wrote. A feed event's data is JSON
-- the Worker builds from checked numbers and the site's own ids (a
-- book's or an achievement's), a group's name is two words the Worker
-- picks (auth/handle.ts), and a week's time is a number of seconds.
-- Every row goes when its account is deleted. The hourly sweep
-- (src/sweep.ts) deletes a feed event 14 days after it was made (F3)
-- and a week's time two weeks after its week began.

-- What a person shares with their friends (F2): one switch, then the
-- kinds beneath it. No row means nothing is shared.
CREATE TABLE feed_prefs (
  user_id  TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  share    INTEGER NOT NULL DEFAULT 0,
  best     INTEGER NOT NULL DEFAULT 1,   -- a new personal best
  book     INTEGER NOT NULL DEFAULT 1,   -- a book finished
  badge    INTEGER NOT NULL DEFAULT 1,   -- an achievement earned
  at       TEXT NOT NULL
);

CREATE TABLE feed_events (
  id       TEXT PRIMARY KEY,
  user_id  TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  kind     TEXT NOT NULL,     -- best | book | badge
  data     TEXT NOT NULL,     -- JSON, built by the Worker
  at       TEXT NOT NULL
);
CREATE INDEX idx_feed_user ON feed_events(user_id, at);
CREATE INDEX idx_feed_at ON feed_events(at);

-- A small group of friends (F7, F8). The maker invites friends; an
-- invited friend joins or declines. Members see each other's handles
-- and time typed this week, and nothing else.
CREATE TABLE friend_groups (
  id          TEXT PRIMARY KEY,
  name        TEXT NOT NULL,
  owner_id    TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  created_at  TEXT NOT NULL
);
CREATE INDEX idx_groups_owner ON friend_groups(owner_id);

CREATE TABLE group_members (
  group_id  TEXT NOT NULL REFERENCES friend_groups(id) ON DELETE CASCADE,
  user_id   TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  joined    INTEGER NOT NULL DEFAULT 0,   -- 0 while invited, 1 once joined
  at        TEXT NOT NULL,
  PRIMARY KEY (group_id, user_id)
);
CREATE INDEX idx_members_user ON group_members(user_id);

-- Time typed in a UTC week (Monday to Sunday), as the member's own
-- device reports it. Kept only for someone in a group.
CREATE TABLE week_time (
  user_id  TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  week     TEXT NOT NULL,     -- the week's Monday, YYYY-MM-DD
  secs     INTEGER NOT NULL,
  at       TEXT NOT NULL,
  PRIMARY KEY (user_id, week)
);
CREATE INDEX idx_week_time_week ON week_time(week);
