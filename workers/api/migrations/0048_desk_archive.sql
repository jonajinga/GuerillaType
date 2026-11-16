-- The desk designed again (release 77; plans/boards.md, "Release 77, the
-- desk designed again", the owner's notes).
--
-- Additive only, so the Worker that is running keeps working between
-- this migration and the deploy of the Worker that reads it.
--
-- archived_at: the owner archived the thread on the desk. It leaves the
-- Open, Answered and Closed lists for the Archived filter, and Unarchive
-- puts it back (null again). Nothing changes for the sender, nothing is
-- deleted, and the keeping rules are unchanged: a closed thread still
-- goes 180 days after it closed, and a signed-out sender's 180 days
-- after its last visit (src/sweep.ts). The mark goes with the thread.
ALTER TABLE messages ADD COLUMN archived_at TEXT;

-- owner_read_at: when the owner last opened the thread on the desk. A
-- thread is new to the owner while this is null or older than its last
-- change (updated_at), which is how the desk's count and the Desk row
-- under You count new messages. Only the desk reads it.
ALTER TABLE messages ADD COLUMN owner_read_at TEXT;

-- Every thread already here counts as read, so the count starts at none
-- rather than at every message ever kept.
UPDATE messages SET owner_read_at = updated_at;

-- The owner archived a post on the desk (the owner's addition of 16
-- November 2026). It leaves the desk's board list for its Archived
-- filter, and Unarchive deletes the row. It is the desk's own view only:
-- the public board and the roadmap show an archived post as before (Take
-- it down is still the way to remove one), so it sits in a table of its
-- own, apart from board_posts, as board_private does, and no public
-- answer reads it. It goes with the post.
CREATE TABLE IF NOT EXISTS board_archive (
  post_id  INTEGER PRIMARY KEY REFERENCES board_posts(id) ON DELETE CASCADE,
  at       TEXT NOT NULL
);

-- The numbers missing before 0048 belong to releases built beside this
-- one on their own branches.
