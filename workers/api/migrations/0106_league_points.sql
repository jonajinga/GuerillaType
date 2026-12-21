-- Weekly leagues score by rated points (P4, plans/rating-and-competition.md).
-- A kept run gains the points its rated board gave it; null for a board
-- that is not rated, and for runs kept before this migration, which do not
-- score. Additive: nothing is rewritten.
ALTER TABLE lb_runs ADD COLUMN points REAL;
