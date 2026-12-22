-- Votes, following and merging (release 48; plans/board.md, release 48,
-- and plans/boards.md, "Release 48").
--
-- Additive only, so the Worker that is running keeps working between
-- this migration and the deploy of the Worker that reads it.
--
-- A vote and a follow are each one row per account and post, so an
-- account counts once however often it presses. Both are kept with the
-- account and go with it (ON DELETE CASCADE); the public answer holds
-- only the counts, and none under 10.

CREATE TABLE board_votes (
  post_id  INTEGER NOT NULL REFERENCES board_posts(id) ON DELETE CASCADE,
  user_id  TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  at       TEXT NOT NULL,
  PRIMARY KEY (post_id, user_id)
);
CREATE INDEX idx_board_votes_user ON board_votes(user_id);

-- Following a post: an inbox notice when its status changes or the owner
-- adds an update. A vote adds a follow; Follow takes it off again.
CREATE TABLE board_follows (
  post_id  INTEGER NOT NULL REFERENCES board_posts(id) ON DELETE CASCADE,
  user_id  TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  at       TEXT NOT NULL,
  PRIMARY KEY (post_id, user_id)
);
CREATE INDEX idx_board_follows_user ON board_follows(user_id);

-- A message on the desk that asks for what a post is about (48.4 A).
-- The public count of asks is worked out from these rows, apart from
-- votes, and a signed-in sender of one hears of the post's changes. A
-- message asks for one post at most; it goes when the message goes.
CREATE TABLE board_asks (
  message_id  TEXT PRIMARY KEY REFERENCES messages(id) ON DELETE CASCADE,
  post_id     INTEGER NOT NULL REFERENCES board_posts(id) ON DELETE CASCADE,
  at          TEXT NOT NULL
);
CREATE INDEX idx_board_asks_post ON board_asks(post_id);

-- A post merged into another (48.5 A, final): the old number leads to
-- the new post. A post's number is never used again (AUTOINCREMENT), so
-- the old number keeps no row of its own in board_posts.
CREATE TABLE board_merges (
  from_n  INTEGER PRIMARY KEY,
  into_n  INTEGER NOT NULL REFERENCES board_posts(id) ON DELETE CASCADE,
  at      TEXT NOT NULL
);
CREATE INDEX idx_board_merges_into ON board_merges(into_n);

-- The inbox's switch, Posts you follow (48.6 A): on.
ALTER TABLE inbox_prefs ADD COLUMN posts INTEGER NOT NULL DEFAULT 1;
