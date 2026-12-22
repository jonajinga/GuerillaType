-- Numbered 0039 (16 November 2026): 0032 to 0038 are taken by releases
-- 61, 62, 55, 63, 64, 65 and 66, each on a branch of its own.
--
-- Group against group (release 67; plans/social.md, section 6, 67, and
-- plans/boards.md, "Release 67, group against group").
--
-- Additive only, so the Worker that is running keeps working between
-- this migration and the deploy of the Worker that reads it.
--
-- Nothing here is words a person wrote: groups, accounts, dates and a
-- count of characters the server measured itself.

-- A group whose maker has turned on the group league, or once did.
-- The row is made the first time the group enters, and from then on its
-- generated name is final (67.4 A); turning the league off only sets
-- on_now to 0. It goes with the group.
--   on_now    1 while the group is in the league
--   first_at  when the group first entered
--   at        when the switch last changed
CREATE TABLE group_league (
  group_id  TEXT PRIMARY KEY REFERENCES friend_groups(id) ON DELETE CASCADE,
  on_now    INTEGER NOT NULL DEFAULT 1,
  first_at  TEXT NOT NULL,
  at        TEXT NOT NULL
);

-- Each week's typing of a person who is in at least one group in the
-- league: the characters typed correctly in the ranked runs the server
-- replayed and accepted (POST /lb/submit), and how many runs. Written
-- only while the person is a member of a group in the league. week is
-- the Monday of the UTC week, YYYY-MM-DD. The hourly sweep deletes a
-- week once it has ended, and the rows of anyone in no group in the
-- league; turning a group's league off deletes them at once for its
-- members in no other.
CREATE TABLE group_league_typing (
  user_id  TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  week     TEXT NOT NULL,
  chars    INTEGER NOT NULL,
  runs     INTEGER NOT NULL,
  PRIMARY KEY (user_id, week)
);
CREATE INDEX idx_group_league_typing_week ON group_league_typing(week);
