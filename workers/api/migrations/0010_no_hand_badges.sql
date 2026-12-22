-- No badge is granted by hand (the owner's decision of 8 November 2026).
--
-- user_badges (0006) held the badges an operator granted by hand. The
-- one such badge was never granted to anyone (accounts were off until
-- after this migration), and the Worker no longer reads the table:
-- Early adopter, the only badge left, is worked out from the account's
-- age (src/profile/routes.ts, badgesFor). Dropping the table loses
-- nothing, and IF EXISTS makes this a no-op wherever it is already gone.
DROP TABLE IF EXISTS user_badges;
