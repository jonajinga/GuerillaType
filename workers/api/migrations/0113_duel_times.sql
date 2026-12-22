-- Exact times on recorded duels (plans/race-results.md, section 2, RR1).
--
-- A duel kept each run's speed and accuracy, and not its time. Each run
-- typed from now on keeps its time as well: a whole number of milliseconds,
-- the sum of the gaps in the log the service replayed, as a live race's run
-- has always kept it (live_race_runs.ms).
--
-- Additive: new columns, all empty at first. A run typed before this has no
-- time, its duel shows none, and nothing about its result changes.
ALTER TABLE duels ADD COLUMN a_ms INTEGER;
ALTER TABLE duels ADD COLUMN b_ms INTEGER;
ALTER TABLE open_duels ADD COLUMN maker_ms INTEGER;
ALTER TABLE open_duel_runs ADD COLUMN ms INTEGER;
ALTER TABLE daily_duels ADD COLUMN opp_ms INTEGER;
ALTER TABLE daily_duels ADD COLUMN ms INTEGER;
