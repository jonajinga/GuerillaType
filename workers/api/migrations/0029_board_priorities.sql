-- The owner's priorities (release 50; plans/board.md, release 50, and
-- plans/boards.md, "Release 50").
--
-- Additive only, so the Worker that is running keeps working between
-- this migration and the deploy of the Worker that reads it.
--
-- A rough estimate is public once the owner sets one: the month a post
-- is expected by, "YYYY-MM" (50.4 A). It stops showing once that month
-- has passed (50.5 A).
ALTER TABLE board_posts ADD COLUMN estimate TEXT;

-- The owner's rough size and private notes for a post, which only the
-- desk reads. They sit in a table of their own, apart from board_posts,
-- so no public answer can carry them by mistake. They go with the post.
CREATE TABLE board_private (
  post_id  INTEGER PRIMARY KEY REFERENCES board_posts(id) ON DELETE CASCADE,
  size     TEXT,                                                       -- small | medium | large, or null
  notes    TEXT,
  at       TEXT NOT NULL
);
