-- Numbered 0041 (16 November 2026): 0032 to 0040 are taken by releases
-- 61 to 68 and 55, built on other branches at the same time.
--
-- A shared boss (release 69; plans/social.md, section 6, and
-- plans/boards.md, "Release 69, a shared boss").
--
-- Additive only, so the Worker that is running keeps working between
-- this migration and the deploy of the Worker that reads it.
--
-- Nothing here is words a person wrote: a group, one of Boss Battle's
-- five bosses by the site's own id, weeks, and counts the server
-- measured itself by replaying runs. Every row goes when its group is
-- closed (or its maker deletes their account), and a member's damage
-- goes when they leave the group, are removed, block or are blocked by
-- its maker, or delete their account.

-- The group's boss, started by the person who made the group. It comes
-- each UTC week, Monday to Sunday, at full health, from `from_week`
-- (the Monday it first comes, YYYY-MM-DD) until the maker stops it.
--   boss  the boss's id in the site's list (social/shared-boss.js)
CREATE TABLE group_bosses (
  group_id   TEXT PRIMARY KEY REFERENCES friend_groups(id) ON DELETE CASCADE,
  boss       TEXT NOT NULL,
  from_week  TEXT NOT NULL,
  at         TEXT NOT NULL
);

-- Each member's damage to the group's boss in one week: one point for
-- each character typed correctly in a run the server replayed (a ranked
-- run, a duel or a group race), at most 500 a run. The group's total is
-- the sum over its members now; a member sees only their own row. The
-- sweep deletes a week's rows once the week is over.
CREATE TABLE group_boss_parts (
  group_id  TEXT NOT NULL REFERENCES friend_groups(id) ON DELETE CASCADE,
  week      TEXT NOT NULL,
  user_id   TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  damage    INTEGER NOT NULL,
  PRIMARY KEY (group_id, week, user_id)
);
CREATE INDEX idx_group_boss_parts_user ON group_boss_parts(user_id);
CREATE INDEX idx_group_boss_parts_week ON group_boss_parts(week);

-- The mark a win leaves on the group (69.5 A): the week and the boss
-- that fell. Kept while the group exists. A week the boss stood leaves
-- nothing.
CREATE TABLE group_boss_wins (
  group_id  TEXT NOT NULL REFERENCES friend_groups(id) ON DELETE CASCADE,
  week      TEXT NOT NULL,
  boss      TEXT NOT NULL,
  at        TEXT NOT NULL,
  PRIMARY KEY (group_id, week)
);
