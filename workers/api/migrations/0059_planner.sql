-- The desk's Planner (release 126): a draft post for each day of a
-- year, for the owner to edit, copy and mark as posted. 0057 was never
-- used. The drafts themselves are bundled into the Worker
-- (src/planner/drafts.json, written by scripts/build-planner.mjs), so
-- this table holds only what the owner changes: an edited title or body,
-- and when a day was marked posted. A day with no row is the draft as
-- written. Only the account in OWNER_ACCOUNT reads or writes it, through
-- the desk's routes (src/planner/routes.ts), which answer 404 to anyone
-- else. It names no account and holds nothing about visitors.
--
-- The Worker also makes it on first use (src/planner/routes.ts), so
-- either order of deploy and migration works.

CREATE TABLE IF NOT EXISTS planner_days (
  day         TEXT PRIMARY KEY,
  title       TEXT,
  body        TEXT,
  posted_at   TEXT,
  updated_at  TEXT NOT NULL
) WITHOUT ROWID;
