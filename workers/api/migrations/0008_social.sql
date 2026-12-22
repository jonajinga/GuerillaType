-- Social-lite (M9): follows and blocks.
--
-- A follow is one-way; a friend is a mutual follow. Handles are found only
-- by typing one exactly: there is no search and no directory. At most 100
-- follows per account (src/social/routes.ts).
CREATE TABLE follows (
  user_id    TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  follows_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  at         TEXT NOT NULL,
  PRIMARY KEY (user_id, follows_id)
);
CREATE INDEX idx_follows_target ON follows(follows_id);

-- A block hides the blocked person's board entries from the blocker,
-- removes any follow between the two either way, and stops either from
-- following the other again while it stands.
CREATE TABLE blocks (
  user_id    TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  blocked_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  at         TEXT NOT NULL,
  PRIMARY KEY (user_id, blocked_id)
);
CREATE INDEX idx_blocks_target ON blocks(blocked_id);
