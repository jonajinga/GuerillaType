-- A private progress link (release 73; plans/boards.md, "Release 73, a
-- private progress link"; src/progress/routes.ts).
--
-- One row a link, with no account: the random code in the link, the
-- SHA-256 of the key the making browser keeps (only that key can update
-- or withdraw it), the snapshot (social/progress-link.js, checkSnapshot:
-- speed, accuracy, days practiced and the five weakest keys, nothing
-- else), the UTC day it was taken and the moment it ends. No address,
-- no handle, no name. Withdraw deletes the row; the hourly sweep deletes
-- a row past its end, through the index below.
--
-- 0033 to 0044 belong to releases built beside this one on their own
-- branches (0042 is held for release 70).

CREATE TABLE IF NOT EXISTS progress_links (
  code       TEXT PRIMARY KEY,
  token_hash TEXT NOT NULL,
  snapshot   TEXT NOT NULL,
  taken      TEXT NOT NULL,
  expires_at TEXT NOT NULL
) WITHOUT ROWID;

CREATE INDEX IF NOT EXISTS progress_links_expires ON progress_links (expires_at);
