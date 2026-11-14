-- Leaderboards by window and layout (release 31).
--
-- Additive only, so the Worker that is running keeps working between
-- this migration and the deploy of the Worker that reads it.
--
-- Periods: a test's board (time-15, time-60, words-50, and the same in
-- each language, time-15-pl) is now kept for this week ("2026-W46", ISO
-- weeks from Monday, UTC), this month ("2026-11"), this season, a
-- calendar quarter ("2026-Q4"), and all time ("all"). They are rows of
-- the same table with other periods, so no column is needed for them.
-- Windows begin when the Worker that writes them is deployed; nothing is
-- back-filled, because a past week built from all-time bests would leave
-- out every run that was not someone's best.
--
-- layout: the keyboard layout setting the run was typed with, an id from
-- the site's own list (engine/layout-registry.js), never free text. The
-- server cannot check it; it shows on the entry. '' for the runs from
-- before this release. A run is kept twice in each period: once on the
-- board itself (one row per person, their best on any layout, and this
-- column says which), and once on its layout's board, whose rows use the
-- board name "<board>~<layout>" (time-15~dvorak). The two rows of one run
-- point at the same proof.

ALTER TABLE lb_entries ADD COLUMN layout TEXT NOT NULL DEFAULT '';

-- The first period of each window a board has (GET /lb/:board, "first")
-- and the proofs one person's rows share (POST /lb/submit, when an old
-- proof may be deleted) are read through the indexes the table has:
-- (board, period, ...) and (user_id).
