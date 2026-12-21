-- Reported runs on the owner's desk (P3 of the rating plan; plans/rating-
-- and-competition.md; workers/api/src/lb/reported.ts).
--
-- Additive only, so the Worker that is running keeps using lb_flags
-- between this migration and the deploy of the Worker that reads it.
--
-- run_kind and run_id are for runs off the boards, a race or a duel run
-- (a later step). Every report so far is about a board entry, so the
-- kind is 'board' and the id is empty.
--
-- cleared_at is when the owner's Clear kept the run: its reports leave
-- the desk's list but stay for their 180 days (lb/reports.ts), and a new
-- report on the run sets it back to NULL, which brings the run back.
ALTER TABLE lb_flags ADD COLUMN run_kind TEXT NOT NULL DEFAULT 'board';
ALTER TABLE lb_flags ADD COLUMN run_id TEXT;
ALTER TABLE lb_flags ADD COLUMN cleared_at TEXT;
