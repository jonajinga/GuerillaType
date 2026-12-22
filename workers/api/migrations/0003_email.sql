-- Email sign-in links.
--
-- One row per link that was sent. `id` is sha256(token), exactly as with
-- sessions: the primary key doubles as the lookup index and the raw token
-- is never stored. A row is claimed by setting used_at in a single UPDATE
-- that only matches an unused, unexpired row.
--
-- Row count is bounded by how often people ask for a link, not by how
-- much they type, and rows older than a day are swept when the next link
-- is requested.

CREATE TABLE magic_links (
  id         TEXT PRIMARY KEY,   -- sha256(token). The raw token is NEVER stored.
  email      TEXT NOT NULL,      -- lowercased
  redirect   TEXT NOT NULL,      -- same-origin app path to land on
  created_at TEXT NOT NULL,
  expires_at TEXT NOT NULL,
  used_at    TEXT
);
-- The per-address throttle counts recent rows for one address.
CREATE INDEX idx_magic_links_email_created ON magic_links(email, created_at);
