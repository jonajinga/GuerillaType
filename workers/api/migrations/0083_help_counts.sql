-- Ask the guide (plans/live-help.md, L1; workers/api/src/help/).
--
-- A count for the day, and nothing else: no question, no answer, no
-- address. `who` is "u:" and the account id, or "b:" and a SHA-256 of the
-- random number the browser keeps (gt:browser), as the contact form
-- counts its five a day; "all" for the day's total across everyone.
-- `kind` is "guide" for a question answered or tried, and "abuse" for a
-- question the check refused. The sweep deletes a day's rows after two
-- days (src/sweep.ts).
--
-- Additive: one new table. Until this runs, POST /help/ask answers that
-- the guide is not ready, and nothing else changes.

CREATE TABLE help_counts (
  day  TEXT NOT NULL,
  who  TEXT NOT NULL,
  kind TEXT NOT NULL,
  n    INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (day, who, kind)
);
