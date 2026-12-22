/* Guide headings that changed their id, and the id each old address now
   leads to (auto-toc.js follows them on /guide/all/; the front page's table, /guide/, sends them to the article).

   On 14 November 2026 these headings of the guide shared their id with
   a group or a control of Settings or a section of Stats, which open
   over the guide, so one page held the same id twice (plans/quiet.md,
   section 6). The guide's side was renamed, since the ids of Settings
   and Stats are the addresses of their controls and sections. scripts/lib/anchors/guide-ids.json, "aliases", holds the
   same list; check-anchors keeps the two together. Where two headings
   had the same id (Privacy and Reading, each a chapter and a group in
   the chapter on settings), the old address leads to the chapter. */
export const GUIDE_ALIASES = {
  /* Ask the guide and Talk with the founder, while they are put away
     (src/_data/site.js, help; December 15, 2026): the contact page's
     article. Back, their own ids are on the page again and win. */
  "ask-the-guide": "ask-a-question",
  "talk-with-the-founder": "contact-and-suggestions",
  /* December 22, 2026: Skyline Guard became Guard, a mode of Catch the
     Word, whose article tells of it. */
  "skyline-guard": "catch-the-word",
  "words": "words-mode",
  "letters": "letters-mode",
  "reading": "the-reader",
  "daily-goal": "daily-goal-in-stats",
  "typing-test": "typing-test-settings",
  "modifiers": "modifiers-settings",
  "while-you-type": "while-you-type-settings",
  "look": "look-settings",
  "text-and-cursor": "text-and-cursor-settings",
  "sound": "sound-settings",
  "keyboard": "keyboard-settings",
  "after-a-run": "after-a-run-settings",
  "accessibility": "accessibility-settings",
  "privacy": "your-privacy",
  "profile-and-data": "profile-and-data-settings",
  "profiles": "your-profiles",
  "accuracy": "accuracy-in-stats",
  "totals": "totals-in-stats",
  "this-year": "this-year-in-stats",
  "speed-trend": "speed-trend-in-stats",
  "lesson-trends": "lesson-trends-in-stats",
  "keyboard-heatmap": "keyboard-heatmap-in-stats",
  "slowest-keys": "slowest-keys-in-stats",
  "character-report": "keyboard-heatmap-in-stats",
  "bigram-chord": "bigram-chord-in-stats",
  "missed-words": "missed-words-in-stats",
  "personal-bests": "personal-bests-in-stats",
  "timeline-of-records": "personal-bests-in-stats",
  "history": "history-in-stats",
  "recent-runs": "history-in-stats",
  "games": "typing-games",
  "assists": "test-assists",
  /* Release 43: presets became pins, and the heading says so. */
  "tags-presets-and-favorites": "tags-pins-and-favorites",
  /* 22 November 2026: the same clash, with accounts on, with Settings'
     Notifications page and Stats' People like you (check-overlay-panels). */
  "notifications": "your-notifications",
  "accounts-leaderboards-and-public-profiles": "accounts",
  "people-like-you": "people-like-you-in-stats",
  /* 22 November 2026: Site totals became Strength in Numbers (the
     owner's rename), and its heading says so. */
  "site-totals": "site-stats",
  /* December 10, 2026: Strength in Numbers became Everyone's totals
     (plain names, release 393), and its heading says so. */
  "strength-in-numbers": "site-stats",
  /* December 12, 2026: Everyone's totals became Site stats (plain
     names), and its heading says so. */
  "everyones-totals": "site-stats",
  /* Release 255: Stats merged parts (Recent runs into History, the
     Records timeline into Personal bests, Keys at a glance and the
     character report into the keyboard), and their guide headings
     went with them. "character-report", "timeline-of-records" and
     "recent-runs" above lead where their parts went. */
  "keys-at-a-glance-and-per-finger-errors": "fingers-in-stats",
  /* Start here (release W3): About this site and New to touch typing
     became Who it is for and Where to start. */
  "new-to-touch-typing": "where-to-start",
  "about": "who-it-is-for",
  /* Typing tests (release W3): Custom and Idioms and poems, two sections of
     Practice modes, lead to the articles that hold their subjects. */
  "custom": "your-texts",
  "idioms-and-poems": "quotes-idioms-parables-and-poems",
  /* Stats (release W7): the old section on games and achievements and the one on ribbons lead to the articles that hold them. */
  "games-and-achievements": "achievements-you-earn",
  /* W7: the Achievements section of the old Stats article is the Achievements article. */
  "achievements": "achievements-you-earn",
  "ribbons": "ribbons-and-medals",
  "idioms-and-poems": "idioms",
  /* The guide as a wiki (release W5): Quotes, idioms, parables, and poems became four articles. */
  "quotes-idioms-parables-and-poems": "quotes",
  /* Measured speed (P4, December 21, 2026): XP and levels became Measured speed and levels; its address, /guide/xp-and-levels/, is unchanged. */
  "xp-and-levels": "measured-speed-and-levels",
};
