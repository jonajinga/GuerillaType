-- The board (release 47; plans/board.md, release 47, and plans/boards.md,
-- "Release 47").
--
-- Additive only, so the Worker that is running keeps working between
-- this migration and the deploy of the Worker that reads it.
--
-- A post is the owner's, published from the desk: a title and a summary
-- in his words, or in the sender's when the sender ticked "You may
-- publish this on the board", with its board, status, labels, his
-- response and his dated updates. It holds nothing about who sent the
-- message behind it: `message_id` links the two for the owner and for
-- the sender's own thread, and the public answer never carries it.
--
-- The number is the post's address, /board/<number>/ (47.5 A), so it is
-- never used again (AUTOINCREMENT): an old link never opens another post.
--
-- What deletes a post: the owner, on the desk; marking its message as
-- about security or privacy; and, for a post in the sender's words
-- (`from_sender`), the sender deleting the message or the account. A
-- post in the owner's words outlives its message, unlinked.

CREATE TABLE board_posts (
  id           INTEGER PRIMARY KEY AUTOINCREMENT,                      -- /board/<id>/
  board        TEXT NOT NULL,                                          -- ideas | problems | type
  title        TEXT NOT NULL,
  summary      TEXT NOT NULL,
  status       TEXT NOT NULL,                                          -- review | planned | building | live | not_planned
  labels       TEXT NOT NULL DEFAULT '[]',                             -- JSON: ids of src/_data/changeLabels.js
  response     TEXT,                                                   -- the owner's response, at the top
  response_at  TEXT,
  changelog    TEXT,                                                   -- a Live post's What's new entry
  from_sender  INTEGER NOT NULL DEFAULT 0,                             -- the summary is the sender's words
  message_id   TEXT UNIQUE REFERENCES messages(id) ON DELETE SET NULL,
  user_id      TEXT REFERENCES users(id) ON DELETE CASCADE,            -- set only with from_sender, so Delete account takes the words
  created_at   TEXT NOT NULL,
  updated_at   TEXT NOT NULL
);
CREATE INDEX idx_board_posts_created ON board_posts(created_at);

-- The dated lines under a post: the owner's updates, and each change of
-- status, which the post and the sender's thread both show.
CREATE TABLE board_updates (
  id       TEXT PRIMARY KEY,
  post_id  INTEGER NOT NULL REFERENCES board_posts(id) ON DELETE CASCADE,
  status   TEXT,                                                       -- the status it was set to, or null
  body     TEXT,                                                       -- the owner's words, or null
  at       TEXT NOT NULL
);
CREATE INDEX idx_board_updates_post ON board_updates(post_id, at);

-- A message the owner marked on the desk as about security or privacy
-- (47.4 A). The sender's own box is in its fields; either one means it
-- can never be published.
ALTER TABLE messages ADD COLUMN security INTEGER NOT NULL DEFAULT 0;
