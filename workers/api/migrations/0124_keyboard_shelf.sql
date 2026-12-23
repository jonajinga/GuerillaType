-- The shelf of keyboards made by people here (src/social/keyboard-shelf.ts;
-- plans/keyboards-free.md, release 9).
--
-- Additive only: until it runs, the shelf is empty and the desk is told that
-- it is not ready.
--
-- One row for each person whose keyboard the desk has put on the shelf. It
-- holds no keyboard: what is shown is read from their public page each time, so
-- a page turned off, a keyboard hidden or the shelf's own switch turned off
-- takes it from the shelf at once. The row goes with the account.
CREATE TABLE keyboard_shelf (
  user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  at      TEXT NOT NULL
);
CREATE INDEX keyboard_shelf_at ON keyboard_shelf (at DESC);
