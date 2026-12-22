-- Find a codename on a board (plans/race-and-replay-polish.md, S3).
--
-- GET /lb/find matches the whole codename without regard to case:
-- WHERE lower(handle) = lower(?). users.handle is unique but compared
-- case-sensitively, so the plain index cannot serve that match; this
-- index on the lowered handle does, and the lookup stays one indexed read.
CREATE INDEX IF NOT EXISTS users_handle_lower ON users(lower(handle));
