-- Starred leaderboards (release 95, board posts 3 and 7;
-- plans/sharing-friends-duels.md, release 95).
--
-- A star is a pin of a board (src/assets/js/engine/pins.js, kind
-- "board"), kept in the profile. The account service keeps a copy of a
-- signed-in person's starred boards only so the hourly sweep can tell
-- them, in one notice, that their boards have reset: the browser sends
-- the list (PUT /lb/stars) while the inbox switch for it is on, and
-- clears it when the switch goes off. The switch starts off.
--
-- No one else ever reads a star. Delete account takes them with it.

CREATE TABLE lb_stars (
  user_id  TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  board    TEXT NOT NULL,
  at       TEXT NOT NULL,
  PRIMARY KEY (user_id, board)
) WITHOUT ROWID;

ALTER TABLE inbox_prefs ADD COLUMN boards INTEGER NOT NULL DEFAULT 0;
