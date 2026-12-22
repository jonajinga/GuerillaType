-- Open duels, the maker hears at once (plans/duels-and-live-races.md, D2;
-- src/social/open-duels.ts).
--
-- A maker used to hear of an open duel once, when it closed, up to seven
-- days on. Now the first counted take is told at once, and the later ones
-- are gathered into at most one notice a day.
--
-- open_duels.told_takers: how many takers the maker has been told about,
--   0 until the first counted take, set to 1 with its notice, then to the
--   count each time the daily gather runs.
-- open_duels.told_at: when the maker was last told of takers, so a gather
--   comes at most once a day for each duel.
--
-- The Rematches from people I dueled switch is an opt_outs row
-- (what = 'duel_rematch_any', a row only when turned off), which the table
-- made by migration 0063 already holds, so it needs nothing new.
--
-- A duel open when this runs has been told of nobody; its takers so far
-- are counted as told, so the first gather speaks only of new ones.
ALTER TABLE open_duels ADD COLUMN told_takers INTEGER NOT NULL DEFAULT 0;
ALTER TABLE open_duels ADD COLUMN told_at TEXT;
UPDATE open_duels SET told_takers = (SELECT COUNT(*) FROM open_duel_runs r WHERE r.code = open_duels.code);
