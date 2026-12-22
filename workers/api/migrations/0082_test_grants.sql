-- Coins for testing (plans/test-coins.md; src/social/test-coins.ts).
--
-- An owner's desk tool: coins granted to an account of the owner's own,
-- to try the Supply Depot, the quarters, the keyboards and the Trading
-- Post with two accounts. Never public, never counted by a board, rank,
-- honor, achievement or mission, and never offered to anyone.
--
-- Additive: one new table, nothing else touched. Until this runs, the
-- desk routes answer that the tool is not ready and nothing else changes.
--
-- coins is the total granted to the account. applied is how much of it
-- has reached the Trading Post's purse (trade_purses.coins), so a grant
-- reaches the purse once, a second grant adds only its own coins, and
-- taking a grant away takes back exactly what was put in. An account
-- with no purse yet has applied = 0; the grant arrives when the Trading
-- Post starts. The row goes with its account.

CREATE TABLE test_grants (
  user_id    TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  coins      INTEGER NOT NULL CHECK (coins >= 0),
  applied    INTEGER NOT NULL DEFAULT 0 CHECK (applied >= 0),
  granted_at TEXT NOT NULL,
  granted_by TEXT NOT NULL
);
