-- Friends with the owner (22 November 2026; src/social/owner-friend.ts).
--
-- The owner: "yes all accounts should be added as my friend." The hourly
-- sweep makes every account made before that day the owner's friend,
-- once, and records here that it ran for the account in OWNER_ACCOUNT,
-- with the time and how many accounts became friends, so it never runs
-- again. The Worker also makes this table on first use, as with
-- friend_asks (0050); this migration only makes it ahead of time.
CREATE TABLE IF NOT EXISTS owner_friend_done (
  owner_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  at       TEXT NOT NULL,
  n        INTEGER NOT NULL
);
