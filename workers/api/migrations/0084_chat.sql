-- Talk with the founder (plans/live-help.md, L2; workers/api/src/chat/).
--
-- founder_state: one row. Whether the founder's desk has its chat panel
-- open, since when, and when it last said so. A read treats `seen`
-- older than three minutes as offline (src/chat/presence.ts).
--
-- founder_profile: one row. The founder's handle in chat, typed at the
-- desk: the one handle that is typed (CLAUDE.md). Kept here, never in
-- the repository or the built site.
--
-- chat_conversations: one visitor with the founder. `user_id` when the
-- visitor was signed in; otherwise `key_hash`, a SHA-256 of the random
-- number the browser keeps (gt:browser), as the contact form keeps.
-- `page` is the page the visitor was on. No address and nothing about
-- the browser is kept. The sweep deletes a conversation, and its
-- messages by the cascade, 30 days after its last message.
--
-- chat_messages: the words, each with who wrote it and when.
--
-- chat_blocks: a visitor the founder blocked, by account or by key.
-- Holds no message, and is kept until the founder lifts it.
--
-- help_counts (0083) gains the kind "chat": a visitor's chat messages
-- for the day. No change to its shape.
--
-- Additive: new tables only. Until this runs, the chat routes answer
-- that the founder is not here, and the guide works as before.

CREATE TABLE founder_state (
  id     INTEGER PRIMARY KEY CHECK (id = 1),
  online INTEGER NOT NULL DEFAULT 0,
  since  TEXT,
  seen   TEXT
);

CREATE TABLE founder_profile (
  id     INTEGER PRIMARY KEY CHECK (id = 1),
  handle TEXT NOT NULL,
  set_at TEXT NOT NULL
);

CREATE TABLE chat_conversations (
  id         TEXT PRIMARY KEY,
  user_id    TEXT REFERENCES users(id) ON DELETE CASCADE,
  key_hash   TEXT,
  started_at TEXT NOT NULL,
  last_at    TEXT NOT NULL,
  ended_at   TEXT,
  ended_by   TEXT,
  page       TEXT,
  founder_read_at TEXT,
  CHECK ((user_id IS NULL) <> (key_hash IS NULL))
);
CREATE INDEX chat_conversations_last ON chat_conversations (last_at);
CREATE INDEX chat_conversations_user ON chat_conversations (user_id);
CREATE INDEX chat_conversations_key ON chat_conversations (key_hash);

CREATE TABLE chat_messages (
  id              TEXT PRIMARY KEY,
  conversation_id TEXT NOT NULL REFERENCES chat_conversations(id) ON DELETE CASCADE,
  by_founder      INTEGER NOT NULL DEFAULT 0,
  body            TEXT NOT NULL,
  at              TEXT NOT NULL
);
CREATE INDEX chat_messages_conversation ON chat_messages (conversation_id, at);

CREATE TABLE chat_blocks (
  id       TEXT PRIMARY KEY,
  user_id  TEXT REFERENCES users(id) ON DELETE CASCADE,
  key_hash TEXT,
  at       TEXT NOT NULL,
  CHECK ((user_id IS NULL) <> (key_hash IS NULL))
);
CREATE INDEX chat_blocks_user ON chat_blocks (user_id);
CREATE INDEX chat_blocks_key ON chat_blocks (key_hash);
