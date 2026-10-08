-- Leaderboards (M5).
--
-- One row per (board, period, person): their best verified run. A run gets
-- here only through POST /lb/submit, which replays its keystroke log
-- against the text the server's own ticket seeded (src/lb/routes.ts), so
-- every number in this table is one the server measured, not one a
-- browser reported. Row count is bounded by people times boards, plus one
-- row per person per day they submit to the daily board.
--
-- period: "all" for the all-time boards, "YYYY-MM-DD" (UTC) for daily.
-- seed:   the text seed from the ticket, so the proof can be replayed
--         against the same text (engine/ranked.js rankedText).
-- proof_key: the R2 key of the stored keystroke log,
--         u/<user_id>/lb/<board>/<period>/<nonce>.bin, under the account's
--         prefix so account deletion and its hourly backstop sweep it.

CREATE TABLE lb_entries (
  board       TEXT NOT NULL,
  period      TEXT NOT NULL,
  user_id     TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  wpm         REAL NOT NULL,
  raw         REAL NOT NULL,
  acc         REAL NOT NULL,
  consistency REAL NOT NULL,
  ms          INTEGER NOT NULL,
  at          TEXT NOT NULL,
  proof_key   TEXT,
  seed        INTEGER NOT NULL,
  PRIMARY KEY (board, period, user_id)
);
-- The board read: top 100 by speed, earlier run first on a tie.
CREATE INDEX idx_lb_entries_rank ON lb_entries(board, period, wpm DESC, at);
-- One person's entries: their profile's verified bests, DELETE /lb/me.
CREATE INDEX idx_lb_entries_user ON lb_entries(user_id);

-- Outstanding tickets. A row is written when a ticket is issued and
-- deleted when it is spent, so a ticket can be spent once. Tickets live
-- ten minutes; rows that were never spent are swept hourly (src/sweep.ts).
CREATE TABLE lb_tickets (
  nonce     TEXT PRIMARY KEY,
  user_id   TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  board     TEXT NOT NULL,
  issued_at TEXT NOT NULL
);
CREATE INDEX idx_lb_tickets_issued ON lb_tickets(issued_at);

-- Reports of a board entry, for the owner to look at. One per reporter
-- per entry (a second report updates the first). Not public, and not
-- acted on automatically.
CREATE TABLE lb_flags (
  board       TEXT NOT NULL,
  period      TEXT NOT NULL,
  user_id     TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  reporter_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  reason      TEXT NOT NULL,
  at          TEXT NOT NULL,
  PRIMARY KEY (board, period, user_id, reporter_id)
);
-- The per-reporter daily cap counts recent rows for one reporter.
CREATE INDEX idx_lb_flags_reporter ON lb_flags(reporter_id, at);
CREATE INDEX idx_lb_flags_user ON lb_flags(user_id);
