-- Time typed and Skill (release 88; plans/boards.md, "Release 88, Time
-- typed and skill boards"; src/lb/time-skill.ts and
-- src/assets/js/engine/time-skill.js).
--
-- Additive only, so the Worker that is running keeps working between
-- this migration and the deploy of the Worker that reads it. The Worker
-- also makes these tables on first use, so each is IF NOT EXISTS.
--
-- lb_time: a person's time typed in one window, in runs this Worker
-- replayed and accepted (a ranked run, a duel's run, a group race's
-- run). period: a day "2026-11-17", a week "2026-W47", a month "2026-11"
-- or a year "2026", by the boards' UTC clock; one run adds to the four
-- it falls in. at: when it last grew, so a tie goes to the one who got
-- there first. A row is written only while the account has typed its 90
-- minutes (lb_ready) and holds an entry on a board; the hourly sweep
-- deletes the rows of windows that have ended; Remove my entries
-- (DELETE /lb/me) and the account's deletion take them at once.
CREATE TABLE IF NOT EXISTS lb_time (
  period  TEXT NOT NULL,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  ms      INTEGER NOT NULL,
  runs    INTEGER NOT NULL,
  at      TEXT NOT NULL,
  PRIMARY KEY (period, user_id)
) WITHOUT ROWID;
CREATE INDEX IF NOT EXISTS idx_lb_time_user ON lb_time(user_id);

-- lb_time_clock: when the last run counted ended, in ms, so a run that
-- overlaps it counts nothing. The sweep deletes a row a day old.
CREATE TABLE IF NOT EXISTS lb_time_clock (
  user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  until   INTEGER NOT NULL
) WITHOUT ROWID;

-- lb_skill_runs: the last ranked runs of a track (a language and a
-- keyboard layout) that feed Skill: the replay's effective speed, its
-- consistency and its keystrokes, at most 20 a track.
CREATE TABLE IF NOT EXISTS lb_skill_runs (
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  lang    TEXT NOT NULL,
  layout  TEXT NOT NULL,
  wpm     REAL NOT NULL,
  cons    REAL NOT NULL,
  keys    INTEGER NOT NULL,
  at      TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_lb_skill_runs_track ON lb_skill_runs(user_id, lang, layout, at);

-- lb_skill: each track's standing, worked out from its runs whenever one
-- is added; a track with too few runs has no row. Standing: skill does
-- not fade with time away (skill.js), so nothing sweeps it.
CREATE TABLE IF NOT EXISTS lb_skill (
  lang    TEXT NOT NULL,
  layout  TEXT NOT NULL,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  xp      INTEGER NOT NULL,
  wpm     REAL NOT NULL,
  runs    INTEGER NOT NULL,
  at      TEXT NOT NULL,
  PRIMARY KEY (lang, layout, user_id)
) WITHOUT ROWID;
CREATE INDEX IF NOT EXISTS idx_lb_skill_user ON lb_skill(user_id);
