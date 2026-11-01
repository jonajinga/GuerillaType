/* The games, for the games page (src/games.njk) and the site map
   (src/sitemap-human.njk), so the two list the same games. `section`
   is the games page's group: catch, combat or puzzle. */
export default [
  { slug: "catch-classic", title: "Catch the Word", hook: "Words fall from the top. Type each one before it hits the bottom.", url: "/practice/game/", icon: "arrow-down-to-line", bestKey: "classic", section: "catch" },
  { slug: "catch-endless", title: "Endless", hook: "No miss cap. Words spawn forever and accelerate.", url: "/practice/game/?mode=endless", icon: "infinity", bestKey: "endless", section: "catch" },
  { slug: "catch-shooter", title: "Word Shooter", hook: "Words drift sideways. Shoot them down by typing.", url: "/practice/game/?mode=shooter", icon: "crosshair", bestKey: "shooter", section: "catch" },
  { slug: "catch-asteroids", title: "Asteroids", hook: "Words approach from every direction. Type to destroy.", url: "/practice/game/?mode=asteroids", icon: "orbit", bestKey: "asteroids", section: "catch" },
  { slug: "catch-bomb", title: "Bomb Defuse", hook: "One bomb at a time. Defuse before the timer runs out.", url: "/practice/game/?mode=bomb", icon: "bomb", bestKey: "bomb", section: "catch" },
  { slug: "catch-tower", title: "Tower Defense", hook: "Three lanes. Words march your base. Protect 100 HP.", url: "/practice/game/?mode=tower", icon: "castle", bestKey: "tower", section: "catch" },
  { slug: "catch-combo", title: "Combo Sprint", hook: "Fast horizontal stream. Chain length × base score.", url: "/practice/game/?mode=combo-sprint", icon: "zap", bestKey: "combo-sprint", section: "catch" },
  { slug: "catch-stroop", title: "Stroop Type", hook: "Words painted in mismatched colors. Type the literal word.", url: "/practice/game/?mode=stroop", icon: "palette", bestKey: "stroop", section: "catch" },
  { slug: "race", title: "Typing Race", hook: "Race a ghost AI. Pick your difficulty, from 40 to 100 wpm.", url: "/practice/race/", icon: "car", bestKey: "race-medium", section: "combat" },
  { slug: "boss", title: "Boss Battle", hook: "Boss HP bar. Damage per word. Level up after each defeat.", url: "/practice/boss/", icon: "swords", bestKey: "boss", section: "combat" },
  { slug: "hangman", title: "Hangman Speedrun", hook: "15-second puzzles. Type letters to solve.", url: "/practice/hangman/", icon: "puzzle", bestKey: "hangman", section: "combat" },
  { slug: "snake", title: "Word Snake", hook: "Steer by typing direction words. Grow, score, don't crash.", url: "/practice/snake/", icon: "worm", bestKey: "snake", section: "puzzle" },
  { slug: "storm", title: "Punctuation Storm", hook: "Punctuation-heavy fragments rain down, faster every second. Type one exactly to clear it.", url: "/practice/storm/", icon: "cloud-lightning", bestKey: "storm", section: "puzzle" },
  { slug: "story", title: "Story Mode", hook: "Public-domain passages, word by word, with your speed shown as you read.", url: "/practice/story/", icon: "book-open", bestKey: "story", section: "puzzle" },
  { slug: "tetris", title: "Word Tetris", hook: "Letters drop in columns. Type words to clear them.", url: "/practice/tetris/", icon: "blocks", bestKey: "tetris", section: "puzzle" },
  { slug: "memory", title: "Memory Type", hook: "Watch a sequence flash. Reproduce it by typing.", url: "/practice/memory/", icon: "brain", bestKey: "memory", section: "puzzle" },
  { slug: "bigrams", title: "Bigram Drill", hook: "60-second burst on short letter combos. Pure speed warm-up.", url: "/practice/bigrams/", icon: "timer", bestKey: "bigrams", section: "puzzle" }
];
