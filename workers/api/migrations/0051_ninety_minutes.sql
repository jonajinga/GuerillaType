-- Ninety minutes before any leaderboard (release 84; plans/boards.md,
-- "Release 84, ninety minutes before any leaderboard"; src/lb/ninety.ts
-- and src/assets/js/engine/ninety.js).
--
-- A person's runs go on a leaderboard only once they have typed for 90
-- minutes in all, in the profiles in their account. The service counts
-- that from the copies of the profiles it already holds, while the
-- account is under 90 minutes, and keeps nothing of the count. Once the
-- account reaches them it keeps this one mark, the account and nothing
-- else, so it never has to count again: the 90 minutes, once typed,
-- stay typed. The row goes with the account (the foreign key).
--
-- Additive only, so the Worker that is running keeps working between
-- this migration and the deploy of the Worker that reads it. The Worker
-- also makes the table on first use (src/lb/ninety.ts), as the others
-- are made. 0050 is left for a release built beside this one.
CREATE TABLE IF NOT EXISTS lb_ready (
  user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE
) WITHOUT ROWID;
