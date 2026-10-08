-- Retention and bounds.
--
-- Everything here exists so that rows which have stopped serving any
-- purpose can be found and removed cheaply, and so that what one account
-- or one day can cost is counted rather than assumed.

-- Sign-in links are swept by age. Without this index every sweep read the
-- whole table, and the sweep ran on every request for a link, so reads
-- grew with the square of the number of requests in a day.
CREATE INDEX idx_magic_links_expires ON magic_links(expires_at);

-- Sessions that have expired are deleted by the hourly sweep (src/sweep.ts)
-- and whenever their owner signs in again. Signed-out sessions are deleted
-- on the spot and never reach this index.
CREATE INDEX idx_sessions_expires ON sessions(expires_at);

-- Signing out now deletes the session row instead of marking it revoked,
-- and a used sign-in link is deleted as soon as it expires. Rows the old
-- code kept (revoked sessions, used links) can never be used again, so
-- they go now.
DELETE FROM sessions WHERE revoked_at IS NOT NULL;
DELETE FROM magic_links WHERE used_at IS NOT NULL;

-- Old tombstones are pruned by age by the hourly sweep.
CREATE INDEX idx_tombstones_deleted ON profile_tombstones(deleted_at);

-- How many sign-in mails went out on a given UTC day. A global budget kept
-- below the mail provider's own daily quota: once it is spent, asking for a
-- link answers 503 until midnight instead of exhausting the quota and
-- failing every real person for the rest of the day. One row per day, no
-- addresses, nothing personal. Rows older than a week are swept.
CREATE TABLE mail_budget (
  day  TEXT PRIMARY KEY,   -- YYYY-MM-DD, UTC
  sent INTEGER NOT NULL
);

-- Accounts deleted recently. Not personal: the id is a random UUID that no
-- longer points at anything, and nothing else is kept. It exists because an
-- upload that was already past authentication when the account was deleted
-- can land its bytes in R2 after the account's objects were swept. The
-- upload checks for itself and cleans up after itself, and the hourly sweep
-- lists each of these prefixes again every hour for a day as a backstop,
-- then forgets the id.
CREATE TABLE deleted_users (
  id         TEXT PRIMARY KEY,
  deleted_at TEXT NOT NULL
);
