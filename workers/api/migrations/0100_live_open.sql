-- Open races (release 549; plans/races-more.md, change 5;
-- src/live/open-rooms.ts).
--
-- live_open: one row for each live race listed under Open races on the
-- Race page. code is the race's code, maker_id its maker, made_at when it
-- was listed. The row goes when the maker turns Open race off in the
-- lobby, or Make my races open off in Settings, and a day after it was
-- made in the sweep. Whether the race still has a free seat is asked of
-- its room. Also made on first use by the Worker.
CREATE TABLE IF NOT EXISTS live_open (
  code     TEXT PRIMARY KEY,
  maker_id TEXT NOT NULL,
  made_at  TEXT NOT NULL
) WITHOUT ROWID;
CREATE INDEX IF NOT EXISTS idx_live_open_made ON live_open(made_at);
