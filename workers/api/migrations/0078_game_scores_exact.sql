-- Game board scores to two decimal places (release 277; the owner,
-- December 1, 2026: "two decimals"; src/lb/games.ts).
--
-- A race's score is its speed, and the board kept it whole. From here
-- it keeps the speed to two places in `exact`, beside `score`, which
-- keeps it rounded to a whole number as before, so a Worker still
-- running the older code reads the table as it always did. A game's
-- points are whole, and the two columns agree.
--
-- Additive only: nothing is dropped or rewritten. Each entry kept so
-- far has its whole score copied to `exact`, so it reads as that value
-- to two places ("87.00 wpm"). The Worker adds the column itself on
-- first use if this has not run yet.
ALTER TABLE game_entries ADD COLUMN exact REAL;
UPDATE game_entries SET exact = score WHERE exact IS NULL;
