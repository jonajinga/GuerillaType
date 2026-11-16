-- Weekly leagues (release 55; src/lb/leagues.ts, engine/leagues.js).
--
-- Numbered 0034: 0031 to 0033 are taken by releases 60 to 62 on their
-- own branches. Additive only, so the Worker that is running keeps
-- working between this migration and the deploy of the Worker that
-- reads it. The Worker also makes these tables on first use, so each is
-- IF NOT EXISTS. The scores come from lb_runs (migration 0030), which
-- this adds nothing to.
--
-- league_members: one row for each person who joined, while they are in
-- the leagues. level is the league, 0 for Bronze to 4 for Diamond (the
-- rating's tiers). moved_week and moved_from are the last move between
-- leagues, shown in the week it took effect (55.3 A). Leave weekly
-- leagues deletes the row, and the account's deletion cascades.
CREATE TABLE IF NOT EXISTS league_members (
  user_id    TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  level      INTEGER NOT NULL DEFAULT 0,
  joined_at  TEXT NOT NULL,
  moved_week TEXT,
  moved_from INTEGER
);

-- league_places: which board each member was placed on for a week, and
-- their league then. Written once a week by the hourly sweep's placing;
-- kept for this week and the last, since Monday's moves read last
-- week's boards, then deleted (sweep.ts).
CREATE TABLE IF NOT EXISTS league_places (
  week    TEXT NOT NULL,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  level   INTEGER NOT NULL,
  grp     INTEGER NOT NULL,
  PRIMARY KEY (week, user_id)
);
CREATE INDEX IF NOT EXISTS idx_league_places_grp ON league_places(week, grp);
CREATE INDEX IF NOT EXISTS idx_league_places_user ON league_places(user_id);

-- league_weeks: the weeks whose placing has run, so it runs once a week
-- whatever the hour. Holds nothing about anyone; kept eight weeks.
CREATE TABLE IF NOT EXISTS league_weeks (
  week TEXT PRIMARY KEY,
  at   TEXT NOT NULL
);
