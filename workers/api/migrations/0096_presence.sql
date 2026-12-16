-- Online now (release 539; plans/races-more.md, change 2; src/live/online.ts).
--
-- presence: when each signed-in account was last heard from, written by
-- GET /inbox/count (every signed-in tab asks it at most once every two
-- minutes) at most once a minute. A person is online while their row is
-- under five minutes old. Nothing is written for someone who turned off
-- Show me as online (opt_outs, live_online), and turning it off deletes
-- their row. One row an account, replaced in place; never a history.
-- Also made on first use by the Worker.
CREATE TABLE IF NOT EXISTS presence (
  user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  seen_at TEXT NOT NULL
) WITHOUT ROWID;
CREATE INDEX IF NOT EXISTS idx_presence_seen ON presence(seen_at);
