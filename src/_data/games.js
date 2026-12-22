/* The games: the games page (src/games.njk), each game's page (through
   src/_includes/partials/game-shell.njk), and the site map. One entry
   per game, with its modes; `key` is the mode's place in a profile's
   gameStats.byMode, where its personal best is kept. `aliases` sends an
   old ?mode= of a retired mode to the mode that took its place
   (notes/games-review.md). The game's `rule` is the one line under the
   title of its start screen, at most 14 words: what a key does. Its `why`, each mode's `line` and the
   game's `howto` (HTML) are How to play, in the guide (partials/guide/games.md), which
   the start screen's information button opens. `words` marks a game
   whose words come from the language of the person's word list
   (games/words.js); a mode's `pace: true` gives it the stepper
   (games/pace.js), and `endlessOf` makes it the endless form of another,
   chosen from the list under the tabs instead of a tab of its own (`length` is what a
   link to the timed form adds, `&length=90`); `wins` one whose rounds can be won; `newest` the
   one game that came last. /games/ showed it large until December 10,
   2026 (the owner: no large card for any game); it is a tile like the
   rest now, and the mark is kept for whatever names the newest game. */
export default [
  {
    id: "catch",
    title: "Catch the Word",
    url: "/practice/game/",
    icon: "arrow-down-to-line",
    words: true,
    rule: "Type a falling word before it lands. The first letter picks it.",
    goal: "Type the falling words before they reach the bottom.",
    hook: "Words fall from the top. Type each one before it lands.",
    why: "It trains you to react to a word you did not expect.",
    modes: [
      { id: "classic", key: "catch-classic", label: "Classic", line: "Three lives. A word that lands costs one. It gets faster the longer you last." },
      { id: "sprint", key: "catch-sprint", label: "Sprint", line: "60 seconds and no lives. Catch as many as you can; a word that lands breaks your combo." },
      { id: "defuse", key: "catch-defuse", label: "Defuse", line: "One word at a time, with a bar that runs out. Three lives, and less time with every word." },
    ],
    aliases: { endless: "classic", shooter: "classic", asteroids: "classic", tower: "classic", stroop: "classic", "combo-sprint": "sprint", bomb: "defuse" },
    howto: [
      "The first letter you type picks the word that starts with it. No two words on screen start with the same letter.",
      "A word is caught the moment you type its last letter. There is nothing to press after it.",
      "A wrong key is counted and not typed, and it breaks your combo. Press <kbd>Enter</kbd> to let go of a word and pick another.",
      "Each word scores 10 points a letter, times your combo: 1.5 from 5 words in a row, 2 from 10, 3 from 20.",
      "In Classic and Sprint, every eighth catch brings a bonus word in a box: <code>freeze</code> stops the words for 5 seconds, <code>clear</code> catches every word on screen for half its points. Letting one fall costs nothing.",
      "Words get longer every 20 seconds, and come faster and fall faster the longer you last. Your missed words from tests come up too.",
    ],
  },
  {
    id: "race",
    title: "Typing Race",
    url: "/practice/race/",
    icon: "car",
    words: true,
    wins: true,
    rule: "Type the text to the finish before the ghost does.",
    goal: "Type the text to the finish before the ghost does.",
    hook: "Race a ghost that types at a speed you choose.",
    why: "It trains you to hold a speed for a whole passage.",
    modes: [
      { id: "easy", key: "race-easy", label: "40 wpm", ghost: 40, line: "The ghost types at 40 wpm." },
      { id: "medium", key: "race-medium", label: "60 wpm", ghost: 60, line: "The ghost types at 60 wpm." },
      { id: "hard", key: "race-hard", label: "80 wpm", ghost: 80, line: "The ghost types at 80 wpm." },
      { id: "pro", key: "race-pro", label: "100 wpm", ghost: 100, line: "The ghost types at 100 wpm." },
      { id: "best", key: "race-best", label: "Your best", line: "The ghost types at the speed of your fastest win." },
    ],
    aliases: {},
    howto: [
      "You and the ghost type the same 30 words. The ghost types at exactly its speed, counting five characters as a word, and never makes a mistake.",
      "Your car moves with every right key. A wrong key is counted and not typed: type the right one to go on.",
      "Finish first to win. Your speed in a win is your personal best for that ghost if it is your fastest.",
      "Your best races a ghost at the speed of your fastest win, so there is always one race you have not won yet.",
    ],
  },
  {
    id: "boss",
    title: "Boss Battle",
    url: "/practice/boss/",
    icon: "swords",
    words: true,
    wins: true,
    rule: "Type each boss's word before its bar fills, or lose a heart.",
    goal: "Defeat five bosses in a row before they defeat you.",
    hook: "Five bosses, each tougher than the last. Type their words before they strike.",
    why: "It trains you to stay accurate with a clock running.",
    modes: [
      { id: "normal", key: "boss-normal", label: "Normal", line: "Three hearts. Each boss strikes when its bar fills." },
      { id: "hard", key: "boss-hard", label: "Hard", line: "Three hearts, a shorter bar and longer words." },
    ],
    aliases: {},
    howto: [
      "Each boss shows a word and a bar that fills. Type the word before the bar is full to hit the boss: one point of damage a letter, more with a combo.",
      "When the bar fills, the boss strikes and you lose a heart. Lose all three and the round is over.",
      "A wrong key is counted and not typed, and it breaks your combo.",
      "The five bosses are The Typo, The Slow Key, The Stuck Shift, The Backspace and The Deadline. Each has more health, longer words and a shorter bar than the last.",
      "Your score is 10 points for each point of damage. A win adds 500 for each heart left and a bonus for finishing quickly.",
    ],
  },
  {
    id: "storm",
    title: "Punctuation Storm",
    url: "/practice/storm/",
    icon: "cloud-lightning",
    rule: "Type each falling piece exactly, marks and spaces too.",
    wins: true,
    goal: "Type the falling punctuation exactly before it reaches the gutter.",
    hook: "Fragments full of punctuation fall faster and faster. Type each one exactly.",
    why: "It trains the punctuation keys.",
    modes: [
      { id: "mixed", pace: true, length: "90", key: "storm-mixed-90", label: "Mixed", line: "Every kind of fragment: quotes, brackets, citations, prose and code." },
      { id: "prose", pace: true, length: "90", key: "storm-prose-90", label: "Prose", line: "Quotes, brackets, citations and sentences." },
      { id: "code", pace: true, length: "90", key: "storm-code-90", label: "Code", line: "Braces, operators and paths, as code writes them." },
      { id: "numbers", pace: true, key: "storm-numbers", label: "Numbers", line: "Sums, times, prices, fractions and dates, for the top row." },
      /* The storm as it was, with no end, chosen beside 90 seconds: the
         keys, and so the bests and boards, are the ones it always had. */
      { id: "mixed-endless", endlessOf: "mixed", key: "storm", label: "Mixed, endless", line: "Every kind of fragment, with no pace and no end: the storm goes on until it wins." },
      { id: "prose-endless", endlessOf: "prose", key: "storm-prose", label: "Prose, endless", line: "The endless storm, of quotes, brackets, citations and sentences." },
      { id: "code-endless", endlessOf: "code", key: "storm-code", label: "Code, endless", line: "The endless storm, of braces, operators and paths." },
    ],
    aliases: {},
    howto: [
      "Fragments like <code>(\"wait,\")</code> and <code>x = {a: 1};</code> fall in lanes. Type one exactly and it clears the moment it matches; spaces are part of it.",
      "A key that starts no fragment on screen is counted and not typed. Press <kbd>Enter</kbd> to empty the line.",
      "Each fragment scores 10 points a punctuation mark plus 1 a character, and 10% more for each fragment already in your combo.",
      "A fragment that reaches the gutter costs a shield and your combo. Lose all three and the storm wins; keep one for 90 seconds and you have outlasted it. Endless has no pace and no end.",
      "The first 20 seconds bring one short fragment at a time. After that the storm builds with time alone, around the pace you choose: fragments come more often and fall faster the longer you last.",
      "Curly quotes and dashes from a phone's keyboard type their plain keys, and two hyphens stand for a dash.",
    ],
  },
  {
    id: "stars",
    title: "Star Shooter",
    url: "/practice/star-shooter/",
    icon: "rocket",
    words: true,
    rule: "Type the word on an asteroid to destroy it before it reaches you.",
    goal: "Shoot down the asteroids before they reach your ship.",
    hook: "Words drift in from every side as asteroids. Type one to shoot it down before it hits your ship.",
    why: "It trains you to find a word anywhere on the screen and type it without looking away.",
    modes: [
      { id: "classic", key: "stars-classic", label: "Classic", line: "Three lives. An asteroid that reaches your ship costs one. It gets faster the longer you last." },
      { id: "sprint", key: "stars-sprint", label: "Sprint", line: "60 seconds and no lives. Shoot down as many as you can; one that reaches your ship breaks your combo." },
      { id: "survival", key: "stars-survival", label: "Survival", line: "Three lives, asteroids that speed up faster, and two power-ups to help you last." },
    ],
    aliases: {},
    howto: [
      "The first letter you type picks the asteroid whose word starts with it, and your ship turns to it. No two asteroids on screen start with the same letter.",
      "Each right key fires a shot, and the last letter destroys the asteroid. A wrong key is counted and not typed, and it breaks your combo. Press <kbd>Enter</kbd> to let go of an asteroid and pick another.",
      "A word of seven letters or more is a big asteroid. Destroyed, it usually splits into two smaller ones that each carry part of the word.",
      "Each asteroid scores 10 points a letter, times your combo: 1.5 from 5 in a row, 2 from 10, 3 from 20.",
      "In Survival, every eighth asteroid destroyed brings a power-up with a dashed outline: <code>shield</code> takes the next hit for you, <code>slow</code> moves the asteroids at half speed for 6 seconds. Letting one pass costs nothing.",
      "Words get longer every 20 seconds, and asteroids come more often and move faster the longer you last. Your missed words from tests come up too.",
    ],
  },
  {
    id: "golf",
    title: "Typing Golf",
    url: "/practice/typing-golf/",
    icon: "flag",
    rule: "Every key is a stroke. Par is a clean typing.",
    goal: "Type nine short texts in as few strokes as you can.",
    hook: "Nine holes, each a proverb or a quote. Par is its length, and every Backspace is a stroke over.",
    why: "It trains you to type cleanly, since every mistake has to be taken back.",
    modes: [
      { id: "short", key: "golf-short", label: "Short course", line: "Nine proverbs, from a dictionary of proverbs printed in 1880." },
      { id: "long", key: "golf-long", label: "Long course", line: "Nine quotes from the site's list, each a line or two." },
    ],
    aliases: {},
    howto: [
      "A round is nine holes, and each hole is a short text. Its par is its number of characters, spaces and punctuation included: the keys a clean typing takes.",
      "Every right key is a stroke, and so is every <kbd>Backspace</kbd>. Type a hole without a mistake and you make par.",
      "A wrong key is typed in red and struck through, and nothing more types until <kbd>Backspace</kbd> takes it out. So each mistake is one stroke over par. Taking back a right letter costs a stroke, and typing it again another.",
      "A hole scores 3 points at par, 2 at one over (a bogey), 1 at two over, and none for more. Your score is the points of the round, so 27 is a perfect card.",
      "There is no clock. After the ninth hole a scorecard shows each hole's par, your strokes and the result.",
      "Curly quotes and apostrophes type with their plain keys.",
    ],
  },
  {
    id: "skyline",
    title: "Skyline Guard",
    url: "/practice/skyline-guard/",
    icon: "building-2",
    words: true,
    rule: "Type a falling word before it lands on a city.",
    goal: "Shoot down the falling words before they reach the cities.",
    hook: "Words fall toward six cities. Type one to fire a missile that bursts it in the sky.",
    why: "It trains you to choose the most urgent word on the screen and type it cleanly under pressure.",
    modes: [
      { id: "classic", key: "skyline-classic", label: "Classic", line: "The round lasts until every city is down. Every third wave you clear brings one back." },
      { id: "sprint", key: "skyline-sprint", label: "Sprint", line: "2 minutes. A city that falls comes back after 10 seconds." },
    ],
    aliases: {},
    howto: [
      "The first letter you type picks the falling word that starts with it, and the launcher turns to it. No two words in the sky start with the same letter.",
      "The word's last letter fires a missile from the launcher, and the word bursts. A wrong key is counted and not typed, and it breaks your combo. Press <kbd>Enter</kbd> to let go of a word and pick another.",
      "A word that reaches the ground knocks down the city under it and breaks your combo.",
      "Each word scores 10 points a letter, times your combo: 1.5 from 5 words in a row, 2 from 10, 3 from 20.",
      "The words come in waves. The first wave is 8 words, and each wave brings two more than the last. They fall faster with every wave, and get longer every two waves. Your missed words from tests come up too.",
    ],
  },
  {
    id: "ciphers",
    title: "Ciphers",
    /* The newest game. One game only carries the mark; check-games
       holds that. Ciphers took it from Skyline Guard
       (plans/guerrilla-theme.md, item 9). */
    newest: true,
    url: "/practice/ciphers/",
    icon: "key-round",
    rule: "Type the hidden sentence. A letter you find shows everywhere it stands.",
    goal: "Type the plain letters to decode an intercepted dispatch.",
    hook: "A short sentence arrives in cipher. Type it, and each letter you find shows in every place it stands.",
    why: "It trains you to keep typing while you think, and to see a word from a few of its letters.",
    modes: [
      { id: "classic", key: "ciphers-classic", label: "Classic", line: "Five dispatches, each a little harder than the last. Points for every right key, every letter you decode and your speed." },
      { id: "sprint", key: "ciphers-sprint", label: "Sprint", line: "60 seconds. Decode as many dispatches as you can." },
      { id: "daily", key: "ciphers-daily", label: "Daily", line: "One dispatch a day, the same for everyone, chosen by the date." },
    ],
    aliases: {},
    howto: [
      "A dispatch is a short sentence, a proverb or a line of the game's own, in a cipher: each letter stands for another, and the same cipher letter always stands for the same plain letter. Each cipher letter is shown small, under the place its plain letter goes.",
      "Some letters are given at the start. Type the sentence from the start, its letters and spaces; punctuation is passed over. Type the right letter where one is still hidden and it shows in every place that cipher letter stands.",
      "The key under the sentence lists the pairs found so far. Press <kbd>Enter</kbd> to show the hidden letter at the cursor, for no points, and <kbd>?</kbd> to hear the word at the cursor read aloud.",
      "A wrong key costs 5 points and nothing moves. Each right key scores 10 points, and each letter you decode yourself 25 more. In Classic and Daily a dispatch also scores up to 100 points for speed, 2 fewer for each second it takes.",
      "Daily's dispatch changes at midnight UTC. Only your first round of each day's dispatch on a device counts toward your best; play it again for practice.",
    ],
  },
];
