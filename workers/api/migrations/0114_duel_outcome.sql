-- Who won a duel, stored when it is judged (plans/race-results.md, section
-- 2, RR2; the owner, December 22, 2026: "Only the exact same time").
--
-- Until now a result was worked out again from the two speeds each time it
-- was read, with a fixed threshold, so a new rule for ties would have
-- changed old results. Each duel judged from now on keeps its outcome.
--   duels, duel_results  'a', 'b' or 'tie', from the row's own a and b
--   open_duel_runs       'maker', 'taker' or 'tie'
--   daily_duels          'won', 'lost' or 'tied', the person's own
--
-- Additive: new columns, all empty at first. An empty one means the duel
-- was judged before this and keeps the rule it was judged by.
ALTER TABLE duels ADD COLUMN outcome TEXT;
ALTER TABLE duel_results ADD COLUMN outcome TEXT;
ALTER TABLE open_duel_runs ADD COLUMN outcome TEXT;
ALTER TABLE daily_duels ADD COLUMN outcome TEXT;
