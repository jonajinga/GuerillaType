-- Everything on by default (the owner, 23 November 2026: "turn on all
-- notifications and all features as default and then let people turn
-- them off as they wish"; src/social/defaults.ts; notes/defaults.md).
--
-- Nothing stored is rewritten. A switch a person never touched reads
-- as the new default, on; a switch they set keeps what they set.
--
-- opt_outs: a row means the person turned that switch off. It replaces
-- the tables where a row meant on, for the switches that now start on:
--   public_page  the public page (public_profiles holds the page itself)
--   rating       Show my rating (rating_public, where a row meant on, is
--                no longer read)
--   known        People your friends know (friends_known, likewise)
--   leagues      the weekly leagues (league_members still holds a
--                member's league; a member is now made on first need)
--
-- prefs_written: a row means the person's row in inbox_prefs (what =
-- 'inbox') or feed_prefs ('feed') was written since every switch
-- started on, so each value in it is theirs. In a row written before
-- (no mark here), a switch that held its old default of off is read as
-- untouched, and so as on; one that differs from its old default was
-- set by the person and is kept.
--
-- Both are additive, and the Worker also makes them on first use, so a
-- Worker deployed before this runs answers as it should. 0062 is the
-- rival's (task/rival-always).

CREATE TABLE IF NOT EXISTS opt_outs (
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  what    TEXT NOT NULL,
  at      TEXT NOT NULL,
  PRIMARY KEY (user_id, what)
) WITHOUT ROWID;

CREATE TABLE IF NOT EXISTS prefs_written (
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  what    TEXT NOT NULL,
  at      TEXT NOT NULL,
  PRIMARY KEY (user_id, what)
) WITHOUT ROWID;
