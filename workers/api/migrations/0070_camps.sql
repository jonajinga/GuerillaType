-- Camps (plans/guerrilla-theme.md, item 7, "Camps"; plans/boards.md,
-- "Camps"; src/social/groups.ts; src/assets/js/social/camps.js).
--
-- Friend groups are called camps on the site from this release. Their
-- tables keep their names (friend_groups, group_members, week_time);
-- nothing in them is changed.
--
-- Additive: two new tables, nothing else touched. 0066 to 0069 are other
-- branches'. The Worker also makes both on first use, so a Worker
-- deployed before this runs answers as it should.
--
-- camp_colors: a camp's banner color, one of the free bandana colors
--   (camps.js, CAMP_COLORS), chosen by the camp's maker. A camp with no
--   row has the color the site picks from its id. Goes with its camp.
-- camp_week: the runs and the best run (in wpm) of a member's week, as
--   their browser counts them, beside week_time's time typed for the
--   same week. Kept as long as week_time (two weeks after the week
--   began), only while the member is in a camp, and never for a member
--   who turned off "Count me in camp totals" (opt_outs, what =
--   'camp_totals', migration 0063's table). Goes with its account.

CREATE TABLE IF NOT EXISTS camp_colors (
  group_id TEXT PRIMARY KEY REFERENCES friend_groups(id) ON DELETE CASCADE,
  color    TEXT NOT NULL,
  at       TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS camp_week (
  user_id  TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  week     TEXT NOT NULL,     -- the week's Monday, YYYY-MM-DD, as week_time
  runs     INTEGER NOT NULL,
  best_wpm REAL,
  at       TEXT NOT NULL,
  PRIMARY KEY (user_id, week)
) WITHOUT ROWID;

CREATE INDEX IF NOT EXISTS idx_camp_week_week ON camp_week(week);
