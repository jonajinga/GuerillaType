-- Numbered 0037 (16 November 2026): 0032 to 0036 are releases 61, 62,
-- 55, 63 and 64, built on branches of their own at the same time.
--
-- Teams by bandana color (release 65; plans/social.md, section 6, and
-- plans/boards.md, "Release 65, teams by bandana color").
--
-- Additive only, so the Worker that is running keeps working between
-- this migration and the deploy of the Worker that reads it.
--
-- Nothing here is words a person wrote: accounts, team ids, dates and
-- counts the server measured itself. Every row goes when its account is
-- deleted. Nothing is kept for someone who has not joined a team, and
-- leaving deletes their counts.

-- Who is on which team. A person joins by choosing a color, or by
-- Choose for me; a row exists only once they have.
--   team     red, gold, green or blue (social/teams.js); null once they
--            left, until the season they left in ends (the sweep then
--            deletes the row), so leaving and joining again counts as
--            the season's change
--   picked   1 when the site chose the team (Choose for me)
--   at       when they joined, changed or left
--   season   the season of `at`, YYYY-Qn
--   changed  the season they last changed team in, or null: one change
--            a season
CREATE TABLE team_members (
  user_id  TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  team     TEXT,
  picked   INTEGER NOT NULL DEFAULT 0,
  at       TEXT NOT NULL,
  season   TEXT NOT NULL,
  changed  TEXT
);
CREATE INDEX idx_team_members_team ON team_members(team);

-- Each week's typing of a person on a team: the characters typed
-- correctly in runs the server replayed and accepted (a ranked run, a
-- duel's run, a group race's run), and how many runs, under the team
-- they were on when they typed. Written only while they are on a team;
-- leaving deletes their rows. week is the ISO week of the boards,
-- "2026-W47". The sweep deletes a week once it is older than last
-- week.
CREATE TABLE team_typing (
  user_id  TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  week     TEXT NOT NULL,
  team     TEXT NOT NULL,
  chars    INTEGER NOT NULL,
  runs     INTEGER NOT NULL,
  PRIMARY KEY (user_id, week, team)
);
CREATE INDEX idx_team_typing_week ON team_typing(week, team);
