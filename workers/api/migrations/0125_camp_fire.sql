-- A camp's fire (plans/camps.md, "A week: the fire"; src/social/
-- camp-fire.ts; src/assets/js/social/camp-fire.js).
--
-- One row for a camp that has typed in a week: how many of its weeks were
-- lit, the camp's minutes in its last four weeks with a fire (w1 the
-- newest), from which the next week's goal is worked out, and the last
-- week that was closed. It holds the camp's totals only and names nobody.
-- The sweep writes it once a week, a day after the week ended. The row
-- goes with its camp.
--
-- Additive, and safe to run twice. The Worker also makes it on first use,
-- so a Worker deployed before this runs answers as it should.
CREATE TABLE IF NOT EXISTS camp_fire (
  group_id  TEXT PRIMARY KEY REFERENCES friend_groups(id) ON DELETE CASCADE,
  weeks_lit INTEGER NOT NULL DEFAULT 0,
  w1        INTEGER,
  w2        INTEGER,
  w3        INTEGER,
  w4        INTEGER,
  closed    TEXT NOT NULL        -- a week's Monday, YYYY-MM-DD, as week_time
) WITHOUT ROWID;
