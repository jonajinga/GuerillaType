-- Finding friends (release 96, board posts 13 to 16;
-- plans/sharing-friends-duels.md, release 96). The Worker also makes
-- these on first use (src/social/invites.ts).
--
-- friend_invites: one live code per account, made by its owner to hand
-- out. It ends after 7 days or 10 friends, when cancelled, or when a new
-- one is made. It keeps the account, the times and how many used it,
-- never who.
--
-- friends_known: the accounts that turned on People your friends know.
-- Off for everyone; a row is deleted when it is turned off, and with the
-- account.

CREATE TABLE friend_invites (
  code        TEXT PRIMARY KEY,
  user_id     TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  created_at  TEXT NOT NULL,
  ends_at     TEXT NOT NULL,
  uses        INTEGER NOT NULL DEFAULT 0,
  max_uses    INTEGER NOT NULL
);
CREATE INDEX idx_friend_invites_user ON friend_invites(user_id);

CREATE TABLE friends_known (
  user_id  TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  at       TEXT NOT NULL
) WITHOUT ROWID;
