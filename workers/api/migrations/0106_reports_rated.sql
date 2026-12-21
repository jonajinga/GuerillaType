-- Reported runs on the owner's desk (P3 of the rating plan; plans/rating-
-- and-competition.md; workers/api/src/lb/reported.ts).
--
-- Additive only, so the Worker that is running keeps using lb_flags
-- between this migration and the deploy of the Worker that reads it.
--
-- run_kind and run_id are for runs off the boards, a race or a duel run.
-- Every report about a board entry has the kind 'board' and no id. A
-- report about a race run is kind 'race' and one about a duel is kind
-- 'duel', with the race's or duel's id in run_id; the primary key is
-- unchanged, so those rows put the kind in `board` and the id in
-- `period`, which keeps one report for each reporter and run.
--
-- cleared_at is when the owner's Clear kept the run: its reports leave
-- the desk's list but stay for their 180 days (lb/reports.ts), and a new
-- report on the run sets it back to NULL, which brings the run back.
ALTER TABLE lb_flags ADD COLUMN run_kind TEXT NOT NULL DEFAULT 'board';
ALTER TABLE lb_flags ADD COLUMN run_id TEXT;
ALTER TABLE lb_flags ADD COLUMN cleared_at TEXT;

-- removed_at is when the owner's Remove took a reported race run or duel
-- off the replay, the results, the record and Race now's recordings. The
-- run's row stays, so the report and the desk's answer still have
-- something to point at; every read that shows these runs leaves out a
-- row where it is set (live/routes.ts, past.ts, now.ts; social/duels.ts,
-- duel-record.ts). A reported race run is a row of live_race_runs. A
-- reported duel is a friends' duel (duels), and removing either run
-- removes the duel's result, so its row in duel_results (the record) is
-- marked too.
ALTER TABLE live_race_runs ADD COLUMN removed_at TEXT;
ALTER TABLE duels ADD COLUMN removed_at TEXT;
ALTER TABLE duel_results ADD COLUMN removed_at TEXT;
