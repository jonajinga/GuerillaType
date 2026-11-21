-- Open duels (release 97, board post 17; plans/sharing-friends-duels.md,
-- release 97). The Worker also makes these on first use
-- (src/social/open-duels.ts).
--
-- open_duels: a duel its maker opened to anyone with the link, for 7
-- days: the text's seed, the maker's replayed numbers, and whether the
-- maker has been told it closed. Deleted 30 days after it closed, and
-- with the maker's account.
--
-- open_duel_runs: a signed-in challenger's replayed numbers, kept only
-- when they chose to be counted, which shows the maker their handle.
-- A run signed out is never sent.

CREATE TABLE open_duels (
  code        TEXT PRIMARY KEY,
  maker_id    TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  board       TEXT NOT NULL,
  seed        INTEGER NOT NULL,
  maker_wpm   REAL,
  maker_acc   REAL,
  maker_at    TEXT,
  created_at  TEXT NOT NULL,
  ends_at     TEXT NOT NULL,
  told        INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX idx_open_duels_maker ON open_duels(maker_id);
CREATE INDEX idx_open_duels_ends ON open_duels(ends_at);

CREATE TABLE open_duel_runs (
  code     TEXT NOT NULL REFERENCES open_duels(code) ON DELETE CASCADE,
  user_id  TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  wpm      REAL NOT NULL,
  acc      REAL NOT NULL,
  at       TEXT NOT NULL,
  PRIMARY KEY (code, user_id)
) WITHOUT ROWID;
