/* Whether the games have their sounds yet: one constant, held at false
   until the owner has heard them (December 22, 2026). To let them out,
   change it to true and move notes/held/release-tba-games-sounds.md back
   to src/changelog/. Nothing else changes.

   While it is false nothing plays, whatever a profile holds; the switch is
   on no start screen or pause menu; Settings, the command line and the
   guide do not name them; and the menu's Sound switch does not count them.
   A game goes on calling api.sound, which stays quiet.

   Read by the pages' scripts, by the build (src/_data/site.js, as
   site.gameSounds) and by the gates, so the three always agree. */
export const GAME_SOUNDS = false;
