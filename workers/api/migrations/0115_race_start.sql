-- When each racer began (plans/race-results.md, section 5, RR5b).
--
-- start_ms is the time from Go to the racer's first key as the room saw it:
-- the arrival of their first position (the live room keeps it as first_at)
-- less the Go it called. It decides nothing, and the page shows it to a
-- tenth of a second.
--
-- Additive: one new column, empty at first. A race run before this has no
-- start, and its page shows none.
ALTER TABLE live_race_runs ADD COLUMN start_ms INTEGER;
