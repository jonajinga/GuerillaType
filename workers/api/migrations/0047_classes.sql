-- Classes (release 75; plans/boards.md, "School features", S.2 A to
-- S.6 A; src/social/classes.ts, and the site's social/classes.js).
--
-- classes: one row a class. Its teacher's account, the name the site
-- picked, the code the teacher hands out, the one piece of work set now
-- (its id, the work as social/classes.js checkWork keeps it, and when it
-- was set), when it was made and when anyone last visited it. A class
-- is deleted when its teacher closes it or deletes their account, or
-- by the hourly sweep 365 days after its last visit (S.6 A).
--
-- class_pupils: one row a pupil, with no account (S.3 A): a random id,
-- the SHA-256 of the key the pupil's browser keeps (only that key can
-- send its summary or leave), the name the site picked for it, which
-- only the teacher sees, and the last summary the browser sent
-- (social/classes.js checkSummary: lessons passed, speed, accuracy,
-- minutes this week, the five weakest keys and whether the work is
-- done; nothing else), with the UTC week and the time it came. No
-- address, no handle, no run. Leaving deletes the row at once.
--
-- The Worker also makes both tables on first use, so they are IF NOT
-- EXISTS. 0042 is held for release 70; 0046 is another branch's.

CREATE TABLE IF NOT EXISTS classes (
  id         TEXT PRIMARY KEY,
  name       TEXT NOT NULL,
  owner_id   TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  code       TEXT NOT NULL UNIQUE,
  work       TEXT,
  work_id    TEXT,
  work_at    TEXT,
  created_at TEXT NOT NULL,
  visited_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS classes_owner ON classes (owner_id);
CREATE INDEX IF NOT EXISTS classes_visited ON classes (visited_at);

CREATE TABLE IF NOT EXISTS class_pupils (
  id        TEXT PRIMARY KEY,
  class_id  TEXT NOT NULL REFERENCES classes(id) ON DELETE CASCADE,
  key_hash  TEXT NOT NULL,
  name      TEXT NOT NULL,
  summary   TEXT,
  week      TEXT,
  at        TEXT,
  joined_at TEXT NOT NULL,
  UNIQUE (class_id, name)
);
CREATE INDEX IF NOT EXISTS class_pupils_class ON class_pupils (class_id);
