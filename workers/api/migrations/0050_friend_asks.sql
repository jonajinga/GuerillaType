-- Add friend, in plain sight (release 83; plans/boards.md, "Release 83,
-- Add friend in plain sight"; src/social/friend-asks.ts).
--
-- A friend is a follow returned (0008). A friend request is a follow
-- not returned yet, with a notice in the inbox of the person asked. This
-- table keeps one row for each pair, the last request: who asked whom,
-- when, and whether it was declined, so that one person reaches
-- another's inbox with a request at most once in 30 days, and a declined
-- request stays declined for those 30 days.
--
-- A row goes 30 days after it was made (the hourly sweep), when either
-- blocks the other, when the two become friends, and with either
-- account (the foreign keys below). Nothing here is public.
-- Also made on first use (src/social/friend-asks.ts), as the others are.

CREATE TABLE IF NOT EXISTS friend_asks (
  from_id  TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  to_id    TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  at       TEXT NOT NULL,
  declined INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (from_id, to_id)
) WITHOUT ROWID;

CREATE INDEX IF NOT EXISTS idx_friend_asks_to ON friend_asks(to_id);
CREATE INDEX IF NOT EXISTS idx_friend_asks_at ON friend_asks(at);
