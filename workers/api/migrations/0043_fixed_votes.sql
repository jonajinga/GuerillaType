-- Votes with fixed answers (release 71; plans/social.md, section 6, and
-- plans/boards.md, "Release 71").
--
-- Additive only, so the Worker that is running keeps working between
-- this migration and the deploy of the Worker that reads it.
--
-- Two tables with nothing joining them (71.2 A): a mark that an account
-- has voted on a vote, which holds no answer, and a count for each
-- answer, which holds no account. Neither keeps a time, and both are
-- WITHOUT ROWID, so their rows sit in the order of their keys and not
-- in the order they were written: the order of the marks cannot be
-- matched against the counts either. So nothing kept says how anyone
-- voted, and a vote cannot be changed or taken back.

-- One row per account and vote: what stops a second vote. Deleted with
-- the account, and by the hourly sweep once the vote has closed.
CREATE TABLE vote_marks (
  vote_id  TEXT NOT NULL,
  user_id  TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  PRIMARY KEY (vote_id, user_id)
) WITHOUT ROWID;

-- The count of each answer. It stays when a voter deletes their account,
-- since nothing says which count was theirs.
CREATE TABLE vote_tallies (
  vote_id  TEXT NOT NULL,
  answer   TEXT NOT NULL,
  n        INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (vote_id, answer)
) WITHOUT ROWID;
