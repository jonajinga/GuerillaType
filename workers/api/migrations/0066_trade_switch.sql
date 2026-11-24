-- A switch for Trading Post dispatches (src/social/inbox.ts, Prefs).
--
-- Additive: one column, on to begin with, as every switch is since
-- 23 November 2026. Turned off, an offer, a counter or a finished
-- trade still happens on the Trading Post; only its dispatch to the
-- Field Post, and so its notification, is not made.

ALTER TABLE inbox_prefs ADD COLUMN trades INTEGER NOT NULL DEFAULT 1;
