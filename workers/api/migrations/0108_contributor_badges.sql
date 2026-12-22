-- Badges the owner gives by hand (plans/open-source.md, question 7).
--
-- The one badge given this way is "contributor": it marks help with
-- building the site, the code or the texts, and is never a gift of
-- money. The owner gives it from the desk to an account's generated
-- handle, and takes it back the same way. Early adopter is not here: it
-- is worked out from the account's age.
--
-- Additive: one new table, nothing else touched. The row goes with its
-- account.

CREATE TABLE given_badges (
  user_id  TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  badge    TEXT NOT NULL,
  given_at TEXT NOT NULL,
  given_by TEXT NOT NULL,
  PRIMARY KEY (user_id, badge)
);
