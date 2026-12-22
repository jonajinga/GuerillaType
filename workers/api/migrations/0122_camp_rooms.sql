-- The room a camp has open, for games played together (plans/games.md,
-- section 7; src/play/camps.ts).
--
-- One row for a camp, replaced when a new room is opened for it: the
-- room's code and when it was made. It says nothing of who is in the room
-- or who made it; the room itself keeps that, and forgets it. Whether the
-- room is still open is asked of the room. The row goes with the camp, and
-- the sweep takes any that is a day old.
CREATE TABLE camp_rooms (
  group_id TEXT PRIMARY KEY REFERENCES friend_groups(id) ON DELETE CASCADE,
  code     TEXT NOT NULL,
  made_at  TEXT NOT NULL
) WITHOUT ROWID;
