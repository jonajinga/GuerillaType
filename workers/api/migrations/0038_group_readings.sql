-- Numbered 0038 (16 November 2026): 0032 to 0037 are releases 61, 62,
-- 55, 63, 64 and 65, built on other branches at the same time.
--
-- Group reading schedules (release 66; plans/social.md, section 6, and
-- plans/boards.md, "Release 66, group reading schedules").
--
-- Additive only, so the Worker that is running keeps working between
-- this migration and the deploy of the Worker that reads it.
--
-- Nothing here is words a person wrote: a group, a book's id in the
-- site's library, its number of chapters, dates, and for each member the
-- chapter their own device says they have reached and whether they typed
-- the book to its end. Every row goes when its group is closed or its
-- account deleted, and a member's progress goes when they leave the
-- group.

-- A book a group reads together, one chapter a week. The maker starts
-- it; one is open at a time in a group. `starts` is the Monday (UTC)
-- the first chapter opens; a new chapter opens each Monday after it.
-- Once every member has typed the book to its end, `finished_at` is
-- set and the row stays as the group's mark, with its progress deleted.
CREATE TABLE group_readings (
  id           TEXT PRIMARY KEY,
  group_id     TEXT NOT NULL REFERENCES friend_groups(id) ON DELETE CASCADE,
  starter_id   TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  book         TEXT NOT NULL,      -- the book's id in the site's library
  chapters     INTEGER NOT NULL,
  starts       TEXT NOT NULL,      -- YYYY-MM-DD, a Monday
  created_at   TEXT NOT NULL,
  finished_at  TEXT               -- when the group earned its mark
);
CREATE INDEX idx_group_readings_group ON group_readings(group_id, finished_at);

-- Each member's place in an open reading, from their own device: the
-- furthest chapter reached (from 0) and whether the book is typed to
-- its end. Only members of the group see it.
CREATE TABLE group_reading_progress (
  reading_id  TEXT NOT NULL REFERENCES group_readings(id) ON DELETE CASCADE,
  user_id     TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  ch          INTEGER NOT NULL,
  done        INTEGER NOT NULL DEFAULT 0,
  at          TEXT NOT NULL,
  PRIMARY KEY (reading_id, user_id)
);
CREATE INDEX idx_group_reading_progress_user ON group_reading_progress(user_id);
