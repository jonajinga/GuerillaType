-- Messages kept on the site (release 46; plans/board.md, release 46, and
-- plans/boards.md, "Release 46").
--
-- Additive only, so the Worker that is running keeps working between
-- this migration and the deploy of the Worker that reads it.
--
-- A message is what the contact form sent, exactly as sent: its topic,
-- its fields (JSON, the topic's own fields only, src/assets/js/messages/
-- fields.js), a reference such as M-4821, the account it came from if
-- the sender was signed in, its times and its status. No IP address and
-- nothing about the browser is kept. A signed-out sender holds a private
-- key; only its SHA-256 is stored, as with sessions.
--
-- What deletes it: the sender, at any time; Delete account (the account
-- column cascades); the owner, on the desk; and the hourly sweep
-- (src/sweep.ts): a closed thread 180 days after it closed, and a
-- signed-out sender's thread 180 days after its last visit.

CREATE TABLE messages (
  id          TEXT PRIMARY KEY,
  ref         TEXT NOT NULL UNIQUE,                                -- M-4821
  topic       TEXT NOT NULL,                                       -- problem | idea | test | type | game | review | thanks | question | other
  fields      TEXT NOT NULL,                                       -- JSON, as sent
  user_id     TEXT REFERENCES users(id) ON DELETE CASCADE,         -- the sender's account, if signed in
  key_hash    TEXT,                                                -- SHA-256 of a signed-out sender's private key
  status      TEXT NOT NULL DEFAULT 'open',                        -- open | answered | closed
  created_at  TEXT NOT NULL,
  updated_at  TEXT NOT NULL,                                       -- the last entry in the thread
  visited_at  TEXT NOT NULL,                                       -- the sender's last visit
  closed_at   TEXT
);
CREATE INDEX idx_messages_user ON messages(user_id, updated_at);
CREATE INDEX idx_messages_desk ON messages(status, updated_at);
CREATE INDEX idx_messages_closed ON messages(closed_at);
CREATE INDEX idx_messages_visited ON messages(visited_at);

-- The thread after the first message: the sender's answers and the
-- owner's replies. At most five, so a thread holds six (46.2).
CREATE TABLE message_posts (
  id          TEXT PRIMARY KEY,
  message_id  TEXT NOT NULL REFERENCES messages(id) ON DELETE CASCADE,
  by_owner    INTEGER NOT NULL,
  body        TEXT NOT NULL,
  at          TEXT NOT NULL
);
CREATE INDEX idx_message_posts_message ON message_posts(message_id, at);

-- A review or a thank-you note the owner published from the desk: the
-- words and the name the sender allowed, and nothing else. It stays when
-- its thread is swept, and goes when the sender deletes the thread or
-- the account, or the owner takes it down.
CREATE TABLE published_notes (
  id          TEXT PRIMARY KEY,
  topic       TEXT NOT NULL,                                       -- review | thanks
  name        TEXT,
  body        TEXT NOT NULL,
  at          TEXT NOT NULL,
  message_id  TEXT UNIQUE REFERENCES messages(id) ON DELETE SET NULL,
  user_id     TEXT REFERENCES users(id) ON DELETE CASCADE
);
CREATE INDEX idx_published_topic ON published_notes(topic, at);

-- Five messages a UTC day for each account and each browser (46.9). A
-- browser is counted under the SHA-256 of a random number it keeps;
-- each day's counts are deleted after two days.
CREATE TABLE message_budget (
  key  TEXT NOT NULL,
  day  TEXT NOT NULL,
  n    INTEGER NOT NULL,
  PRIMARY KEY (key, day)
);

-- How many alert mails went to the owner on a UTC day, so a flood of
-- messages cannot spend the mail provider's quota. Kept a week.
CREATE TABLE alert_budget (
  day   TEXT PRIMARY KEY,
  sent  INTEGER NOT NULL
);
