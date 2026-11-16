-- Family groups (release 70; plans/social.md, section 6, 70; plans/
-- boards.md, "School features", 70.6 A, and 70.2 A to 70.5 A; src/
-- social/families.ts, and the site's social/families.js). A family
-- follows a class's rules (release 75, migration 0047).
--
-- families: one row a family. Its maker's account, the name the site
-- picked, the code now (it works once and ends in seven days, so it is
-- empty once used or replaced) and when it ends, the goal in minutes a
-- week each, the one piece of work set now (its id, the work and when),
-- when it was made and when anyone last visited it. Deleted when its
-- maker closes it or deletes their account, or by the hourly sweep 365
-- days after its last visit.
--
-- family_members: one row a member. A member 13 or older joins with
-- their account (user_id); a younger child joins with the code and no
-- account, and the row keeps the SHA-256 of a key their browser keeps
-- (key_hash). The name the site picked, which only the maker and the
-- member see, and the last summary the member's browser sent (social/
-- classes.js checkSummary with FAMILY_FIELDS: minutes this week, speed,
-- accuracy and whether the work is done; nothing else), with its UTC
-- week and time. Leaving deletes the row at once.
--
-- The Worker also makes both tables on first use, so they are IF NOT
-- EXISTS. Held for release 70 since 0043 was given out.

CREATE TABLE IF NOT EXISTS families (
  id         TEXT PRIMARY KEY,
  name       TEXT NOT NULL,
  owner_id   TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  code       TEXT UNIQUE,
  code_until TEXT,
  goal       INTEGER NOT NULL,
  work       TEXT,
  work_id    TEXT,
  work_at    TEXT,
  created_at TEXT NOT NULL,
  visited_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS families_owner ON families (owner_id);
CREATE INDEX IF NOT EXISTS families_visited ON families (visited_at);

CREATE TABLE IF NOT EXISTS family_members (
  id        TEXT PRIMARY KEY,
  family_id TEXT NOT NULL REFERENCES families(id) ON DELETE CASCADE,
  user_id   TEXT REFERENCES users(id) ON DELETE CASCADE,
  key_hash  TEXT,
  name      TEXT NOT NULL,
  summary   TEXT,
  week      TEXT,
  at        TEXT,
  joined_at TEXT NOT NULL,
  UNIQUE (family_id, name),
  UNIQUE (family_id, user_id)
);
CREATE INDEX IF NOT EXISTS family_members_family ON family_members (family_id);
CREATE INDEX IF NOT EXISTS family_members_user ON family_members (user_id);
