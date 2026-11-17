-- How long a report on a leaderboard entry is kept (release 89; plans/
-- boards.md, "Release 89, reports kept and caches cleared";
-- src/lb/reports.ts).
--
-- Additive only, so the Worker that is running keeps working between
-- this migration and the deploy of the Worker that reads it; the new
-- Worker also works before it, keeping each report until 180 days after
-- it was made.
--
-- lb_flags.entry_gone_at: when the entry the report is about was
-- removed (Remove my entries, DELETE /lb/me), or NULL while it stands.
-- The hourly sweep deletes a report 30 days after this, and any report
-- 180 days after it was made (`at`). Reporting the entry again, which
-- needs it to stand, sets it back to NULL. Deleting either account still
-- deletes the report at once (the two foreign keys cascade).
ALTER TABLE lb_flags ADD COLUMN entry_gone_at TEXT;
CREATE INDEX IF NOT EXISTS idx_lb_flags_gone ON lb_flags(entry_gone_at);
CREATE INDEX IF NOT EXISTS idx_lb_flags_at ON lb_flags(at);
