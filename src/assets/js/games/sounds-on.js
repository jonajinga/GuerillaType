/* Whether the games have their sounds: one constant. The owner heard them
   and turned them on on December 22, 2026.

   Were it false, nothing would play, whatever a profile holds; the switch
   would be on no start screen or pause menu; Settings, the command line
   and the guide would not name them; and the menu's Sound switch would
   not count them. A game would go on calling api.sound, which stays quiet.

   Read by the pages' scripts, by the build (src/_data/site.js, as
   site.gameSounds) and by the gates, so the three always agree. */
export const GAME_SOUNDS = true;
