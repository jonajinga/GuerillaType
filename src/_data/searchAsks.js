/* The questions and phrases a newcomer types, and the page that answers
   each one. A page is found by one of its phrases as by its own name:
   "learn to type" opens Lessons first (assets/js/search-core.js, asks).
   Written into /data/search-pages.json by src/search-pages.njk, by the
   page's address, and never shown. Every address is one of that file's
   pages; scripts/check-search.mjs holds that, and the phrases that
   matter most. Plain lower case, no question mark. */
export default {
  "/lessons/": [
    "lessons", "lesson", "learn to type", "learn typing", "learn how to type", "learn touch typing", "learn to touch type",
    "how to type", "how do i type", "how to touch type", "how do i learn to type", "how to type faster", "teach me to type",
    "typing lessons", "typing lesson", "typing course", "typing tutor", "typing for beginners", "touch typing", "beginner", "beginners",
  ],
  "/games/": ["games", "game", "typing games", "typing game", "play typing games", "games for typing", "play a game", "play"],
  "/guide/free/": ["free", "is it free", "is this free", "is it really free", "is guerillatype free", "is the site free", "do i have to pay"],
  "/guide/words-the-site-uses/": ["what is wpm", "what does wpm mean", "wpm meaning", "words per minute", "what is raw", "what is raw speed"],
  "/guide/who-it-is-for/": ["what is this", "what is this site", "what is guerillatype", "who is this for"],
  "/practice/": ["typing test", "typing speed test", "speed test", "test my speed", "how fast do i type", "how fast can i type"],
  "/guide/where-to-start/": ["where to start", "where do i start", "how do i start", "getting started"],
  "/stats/": ["stats", "my stats", "my speed", "my progress"],
  "/settings/": ["settings", "options", "preferences"],
};
