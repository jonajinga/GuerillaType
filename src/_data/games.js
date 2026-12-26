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
   chosen from the list under the tabs instead of a tab of its own (`length` is the
   timed form's seconds, which a link to it adds, `&length=90`); `wins` one whose rounds can be won; `newest` the
   one game that came last. /games/ showed it large until December 10,
   2026 (the owner: no large card for any game); it is a tile like the
   rest now, and the mark is kept for whatever names the newest game. */
import { withPlaceIcons } from "../../lib/icon-family.js";
import site from "./site.js";
/* The record needs the account service, so the build without accounts has
   no such mode and says nothing of it. */
const ACCOUNTS = site.accounts.enabled;

/* Each link takes the icon of its own address (lib/icon-family.js). */
export default withPlaceIcons([
  {
    id: "catch",
    music: true,
    title: "Catch the Word",
    url: "/practice/game/",
    icon: "arrow-down-to-line",
    words: true,
    rule: "Type a word before its fruit lands.",
    goal: "Type a word before its fruit lands.",
    hook: "Words fall from the top. Type each one before it lands.",
    why: "It trains you to react to a word you did not expect.",
    wins: true,
    folds: ["modes"],
    modes: [
      { id: "classic", pace: true, length: "90", key: "catch-classic-90", label: "Classic", line: "Three lives, and 90 seconds to last at the pace you choose." },
      { id: "sprint", key: "catch-sprint", label: "Sprint", line: "60 seconds and no lives. Catch a word and the next one comes; a word that lands breaks your combo." },
      { id: "defuse", pace: true, length: "90", key: "catch-defuse-90", label: "Defuse", line: "One word at a time, with a bar that runs out. Three lives, and less time with every word." },
      /* Classic and Defuse as they were, with no pace and no end, on the
         keys they always had. */
      { id: "classic-endless", endlessOf: "classic", key: "catch-classic", label: "Classic, endless", line: "Three lives, no pace and no end. It gets faster the longer you last." },
      { id: "defuse-endless", endlessOf: "defuse", key: "catch-defuse", label: "Defuse, endless", line: "Three lives, no pace and no end. Each word has less time than the last." },
    ],
    aliases: { endless: "classic-endless", shooter: "classic", asteroids: "classic", tower: "classic", stroop: "classic", "combo-sprint": "sprint", bomb: "defuse" },
    howto: [
      "The first letter you type picks the word that starts with it. No two words on screen start with the same letter.",
      "A word is caught the moment you type its last letter. There is nothing to press after it.",
      "A wrong key is counted and not typed, and it breaks your combo. Press <kbd>Enter</kbd> to let go of a word and pick another.",
      "Each word scores 10 points a letter, times your combo: 1.5 from 5 words in a row, 2 from 10, 3 from 20. A harder pace pays more.",
      "In Classic and Sprint, every eighth catch brings a bonus word in a box: <code>freeze</code> stops the words for 5 seconds, <code>clear</code> catches every word on screen for half its points. Letting one fall costs nothing.",
      "Keep a life for 90 seconds and you have won. Classic brings one word at a time for the first 20 seconds, then builds around the pace you choose.",
      "Endless, in Length, has no pace and no end. Your missed words from tests come up in every mode.",
    ],
  },
  {
    id: "race",
    music: true,
    title: "Typing Race",
    url: "/practice/race/",
    icon: "car",
    words: true,
    wins: true,
    rule: "Type to the finish before the other car does.",
    goal: "Type to the finish before the other car does.",
    hook: "Drive a road at the speed you type, against a car that never slows.",
    /* The pictures on the start screen (games/picks.js), drawn from the road
       itself by scripts/draw-game-picks.mjs. */
    folds: ["modes", "picks"],
    picks: { name: "Place", list: [{ id: "coast", label: "Coast" }, { id: "pass", label: "Pass" }, { id: "desert", label: "Desert" }, { id: "city", label: "City" }, { id: "snow", label: "Snow" }] },
    why: "It trains you to hold a speed for a whole passage.",
    modes: [
      { id: "easy", key: "race-easy", label: "40 wpm", ghost: 40, line: "The toad types at 40 wpm." },
      { id: "medium", key: "race-medium", label: "60 wpm", ghost: 60, line: "The boar types at 60 wpm." },
      { id: "hard", key: "race-hard", label: "80 wpm", ghost: 80, line: "The wolf types at 80 wpm." },
      { id: "pro", key: "race-pro", label: "100 wpm", ghost: 100, line: "The fox types at 100 wpm." },
      { id: "best", key: "race-best", label: "Your best", line: "You race yourself at the speed of your fastest win." },
      { id: "ahead", key: "race-ahead", label: "Eyes Ahead", line: "A night road from behind the wheel, with only the words ahead lit. A pacer drives at four fifths of your usual speed." },
      /* `accounts`: a mode only the build with accounts has, so the
         achievements that ask for every mode leave it out. */
      ...(ACCOUNTS ? [{ id: "record", key: "race-record", accounts: true, label: "The record", line: "The other car is the fastest run posted on a ranked text, played back key for key." }] : []),
    ],
    aliases: {},
    howto: [
      "You and the other driver type the same 30 words. A toad drives at 40 wpm, a boar at 60, a wolf at 80, and a fox at 100. Each types at exactly its speed, counting five characters as a word, and never makes a mistake.",
      "You type and correct as in a test. Your car moves with every right key, and back by a word left wrong.",
      "Finish ahead to win. Your speed in a win is your personal best for that speed if it is your fastest.",
      "Your best races you, in a silver car, at the speed of your fastest win, so there is always one race you have not won yet.",
      "Eyes Ahead is a passage of about 50 words on a night road, seen from behind the wheel. Four words are lit, from the one you type. Type five words in a row with no wrong key and the light begins one word farther on, up to three, so the word you type is dark: read it before you reach it. A word with a wrong key is lit again, and two of them in five words bring the light back a word. The pacer drives at four fifths of your usual speed, the middle of your last 20 runs, or at 20 wpm before you have three.",
      ...(ACCOUNTS ? ["The record is a quote someone has typed for the leaderboards. The other car is the fastest posted run on it, mistakes and all, named with its speed. It is practice: your race is not posted."] : []),
    ],
  },
  {
    id: "boss",
    music: true,
    title: "Boss Battle",
    url: "/practice/boss/",
    icon: "swords",
    words: true,
    wins: true,
    rule: "Type to hit. Guard or counter.",
    /* Drawn from the game's own stage by scripts/draw-game-picks.mjs. */
    folds: ["modes"],
    goal: "Defeat five bosses in a row before they defeat you.",
    hook: "Five bosses, each with a rule of its own. Type to hit them, and guard when they strike.",
    why: "It trains you to stay accurate with a clock running, to keep an even rhythm, and to judge how long a word will take.",
    modes: [
      { id: "battle", key: "boss-battle", label: "Battle", pace: true, line: "Three hearts. Each boss strikes on its own clock." },
      { id: "calm", key: "boss-calm", label: "One at a time", line: "No clock and no hearts. Every word waits for you, and nothing can be lost." },
    ],
    aliases: { normal: "battle", hard: "battle" },
    howto: [
      "Type the word to hit the boss. A longer word hits harder, and each word typed without a mistake adds a tenth to the next, up to double.",
      "The bar above the word shows when the boss will strike. Near its end the boss winds up, and a guard word appears beside yours. Choose with your next key.",
      "Finish your own word before the line under it is gone and you counter: the strike is stopped, and the word hits three times as hard. Too many letters left? Type the guard word before the bar is full, and the boss is stunned for a moment. Do neither and you lose a heart.",
      "The Typo heals at every wrong key. The Slow Key strikes if you pause. The Stuck Shift asks for capitals. The Backspace eats your last two letters if a word takes too long. The Deadline is a few sentences under one long bar, and always comes last.",
      "After your first win the first four come in a different order each round.",
      "One at a time has the same bosses with no clock. A wind-up waits for you: finish your word without a mistake to counter, or type the guard word.",
    ],
  },
  {
    id: "storm",
    music: true,
    title: "Punctuation Storm",
    url: "/practice/storm/",
    icon: "cloud-lightning",
    rule: "Type each falling piece exactly, marks and spaces too.",
    wins: true,
    goal: "Type each falling piece exactly, marks and spaces too.",
    hook: "Fragments full of punctuation fall faster and faster. Type each one exactly.",
    why: "It trains the punctuation keys.",
    folds: ["modes"],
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
      "A fragment that reaches the sea puts out one of your three lamps and ends your combo. Lose all three and the storm wins; keep one for 90 seconds and you have outlasted it. Endless has no pace and no end.",
      "The first 20 seconds bring one short fragment at a time. After that the storm builds with time alone, around the pace you choose: fragments come more often and fall faster the longer you last.",
      "Curly quotes and dashes from a phone's keyboard type their plain keys, and two hyphens stand for a dash.",
    ],
  },
  {
    id: "stars",
    music: true,
    title: "Star Shooter",
    url: "/practice/star-shooter/",
    icon: "rocket",
    words: true,
    rule: "Type a word before it hits your ship.",
    goal: "Type a word before it hits your ship.",
    hook: "Words drift in from every side as asteroids. Type one to shoot it down before it hits your ship.",
    folds: ["modes", "picks"],
    picks: { name: "Ship", list: [{ id: "dart", label: "Dart" }, { id: "beetle", label: "Beetle" }, { id: "skiff", label: "Skiff" }] },
    why: "It trains you to find a word anywhere on the screen and type it without looking away.",
    modes: [
      { id: "classic", key: "stars-classic", label: "Classic", line: "Three lives. An asteroid that reaches your ship costs one. It gets faster the longer you last." },
      { id: "sprint", key: "stars-sprint", label: "Sprint", line: "60 seconds and no lives. As soon as one is gone the next comes; one that reaches your ship breaks your combo." },
    ],
    aliases: {},
    howto: [
      "The first letter you type picks the asteroid whose word starts with it, and your ship turns to it. No two asteroids on screen start with the same letter.",
      "Each right key fires a shot, and the last letter destroys the asteroid. A wrong key is counted and not typed, and it breaks your combo. Press <kbd>Enter</kbd> to let go of an asteroid and pick another.",
      "A word of seven letters or more is a big asteroid. Destroyed, it usually splits into two smaller ones that each carry part of the word.",
      "Each asteroid scores 10 points a letter, times your combo: 1.5 from 5 in a row, 2 from 10, 3 from 20.",
      "Words get longer every 20 seconds, and asteroids move faster the longer you last. In Classic they also come more often. Your missed words from tests come up too.",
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
    why: "It trains you to type cleanly, since every mistake costs a stroke.",
    modes: [
      { id: "short", key: "golf-short", label: "Short", line: "Nine proverbs, from a dictionary of proverbs printed in 1880." },
      { id: "long", key: "golf-long", label: "Long", line: "Nine quotes from the site's list, each a line or two." },
      { id: "daily", key: "golf-daily", label: "Daily", line: "Nine proverbs a day, the same for everyone, chosen by the date." },
    ],
    aliases: {},
    howto: [
      "A round is nine holes, and each hole is a short text. Its par is its number of characters, spaces and punctuation included: the keys a clean typing takes.",
      "Every right key is a stroke, and so is every <kbd>Backspace</kbd>. Type a hole without a mistake and you make par.",
      "The line you type is the line the ball flies. A ring shows where it will come down: in the cup at par, and farther from it with each stroke over.",
      "A wrong key is typed in red and struck through, and the right key goes on. Each mistake is one stroke over par. Taking back a right letter costs a stroke, and typing it again another.",
      "A hole scores 3 points at par, 2 at one over (a bogey), 1 at two over, and none for more. Your score is the points of the round, so 27 is a perfect card.",
      "There is no clock. After the ninth hole a scorecard shows each hole's par, your strokes and the result.",
      "The daily course changes at midnight UTC. Only the first round you finish on a device each day counts toward your best; play it again for practice.",
      "Curly quotes and apostrophes type with their plain keys.",
    ],
  },
  {
    id: "skyline",
    music: true,
    title: "Skyline Guard",
    url: "/practice/guard/",
    icon: "skyline",
    words: true,
    /* A mode of Catch the Word for a day, December 22 and 23, 2026, and its
       own game again since: the owner likes it better so. The address is
       new, since browsers may keep the redirect the old one had. */
    rule: "Type a word before it lands.",
    goal: "Type a word before it lands.",
    hook: "Words fall toward six towers. Type one to shoot it down.",
    /* The pictures on the start screen (games/picks.js), drawn from the stage
       itself by scripts/draw-game-picks.mjs. */
    folds: ["modes", "picks"],
    picks: { name: "Hour", list: [{ id: "dusk", label: "Dusk" }, { id: "snow", label: "Snow" }, { id: "rain", label: "Rain" }, { id: "dawn", label: "Dawn" }] },
    why: "It trains you to choose the most urgent word on the screen and type it cleanly under pressure.",
    modes: [
      { id: "classic", key: "skyline-classic", label: "Classic", line: "The round lasts until every tower is down. Every third wave you clear brings one back." },
      { id: "sprint", key: "skyline-sprint", label: "Sprint", line: "2 minutes. A tower that falls comes back after 10 seconds." },
    ],
    aliases: {},
    howto: [
      "The first letter you type picks the falling word that starts with it, and the launcher turns to it. No two words in the sky start with the same letter.",
      "The word's last letter fires the launcher, and the word breaks. A wrong key is counted and not typed, and it breaks your combo. Press <kbd>Enter</kbd> to let go of a word and pick another.",
      "A word that reaches a tower brings it down and breaks your combo.",
      "Each word scores 10 points a letter, times your combo: 1.5 from 5 words in a row, 2 from 10, 3 from 20.",
      "The words come in waves. The first wave is 8 words, and each wave brings two more than the last. They fall faster with every wave, and get longer every two waves. Your missed words from tests come up too.",
    ],
  },
  {
    id: "ciphers",
    title: "Ciphers",
    url: "/practice/ciphers/",
    icon: "key-round",
    rule: "Type the hidden sentence. A letter you find shows everywhere it stands.",
    goal: "Type the hidden sentence. A letter you find shows everywhere it stands.",
    hook: "A short sentence arrives in cipher. Type it, and each letter you find shows in every place it stands.",
    why: "It trains you to keep typing while you think, and to see a word from a few of its letters.",
    folds: ["modes"],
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
  {
    id: "fireworks",
    title: "Fireworks",
    url: "/practice/fireworks/",
    icon: "sparkles",
    wins: true,
    music: true,
    rule: "Clean words launch rockets. Set them off before the fuse ends.",
    goal: "Type the line. Each word with no wrong key launches a rocket.",
    hook: "Every clean word is a rocket. Hold them in the sky, and choose when to set them off.",
    why: "It trains you to carry your speed across the gap between words, and to type each word cleanly.",
    modes: [
      /* `was`: the modes this one took the place of, whose bests are its
         own (games/kept.js). */
      { id: "show", key: "fireworks-show", was: ["fireworks-square", "fireworks-harbor", "fireworks-fair"], label: "Show", icon: "fireworks", pace: true, line: "Three acts and a finale, in the place you choose." },
      /* `times`: a mode with two bests, how long a round lasted and its
         score (games/shell.js). */
      { id: "endless", key: "fireworks-endless", label: "Endless", icon: "endless", pace: true, times: true, line: "The place you choose and then the others, a little faster each time, until the crowd has gone home or you stop." },
    ],
    /* Where a show is given: a choice apart from the mode (the owner,
       December 23, 2026: "many many more backgrounds"). */
    places: [
      { group: "Towns", list: [
        { id: "square", label: "Town square" },
        { id: "rooftops", label: "City rooftops" },
        { id: "castle", label: "Castle" },
      ] },
      { group: "Water", list: [
        { id: "harbor", label: "Harbor" },
        { id: "lanterns", label: "River of lanterns" },
        { id: "bend", label: "River bend" },
        { id: "reef", label: "Under the reef" },
        { id: "storm", label: "Lighthouse in a storm" },
        { id: "volcano", label: "Volcano island" },
      ] },
      { group: "Hills and mountains", list: [
        { id: "fair", label: "Hill fair" },
        { id: "village", label: "Snow village" },
        { id: "arches", label: "Desert arches" },
        { id: "polar", label: "Northern lights" },
        { id: "terraces", label: "Rice terraces" },
        { id: "jungle", label: "Jungle temple" },
      ] },
      { group: "Other worlds", list: [
        { id: "moon", label: "The Moon" },
        { id: "mars", label: "Mars" },
        { id: "jupiter", label: "Over Jupiter" },
        { id: "rings", label: "Saturn's rings" },
        { id: "neptune", label: "Neptune" },
        { id: "comet", label: "On a comet" },
        { id: "nebula", label: "Star cloud" },
      ] },
    ],
    aliases: { square: "show", harbor: "show", fair: "show" },
    howto: [
      "A show is three acts of plain sentences and a finale, about 90 seconds. It cannot be lost.",
      "A word typed with no wrong key launches a rocket on its last letter. Press the space between words yourself.",
      "You correct as in a test. A word with a wrong key stays a dud.",
      "A rocket that bursts while the last one still hangs joins it, and together they are a volley. The fuse under the sky shows the time left to join.",
      "A volley's points are held, not scored. Press <kbd>Enter</kbd> or <b>Set off</b> to bank them, times a multiplier that grows with each rocket, up to 3 at ten rockets. If the fuse runs out, or a word has a wrong key in it, you keep only a quarter of them.",
      "Six clean words in a row light six fuses, and each fuse makes the next bursts worth more. A sentence's period fires a salute.",
      "The finale is ten seconds in which every right key is a rocket. Then the last fireworks go up by themselves, made from the words you typed.",
      "Choose a place under Place. Each has sentences of its own. Your best is for a show, whatever its place.",
      "The pace sets how fast the fuse burns, and a harder pace pays more for each rocket that joins in time. Finish a show at your pace or faster and the next one is offered.",
      "Endless goes on for as long as you keep a crowd. Clean words bring people, and slow typing and duds send them home. It begins in the place you chose, and the place changes each minute, after a rest, and the pace rises a little. Your longest show and your highest score are both kept, and a show you stop counts.",
      "Twelve shells are there to earn, each a burst of its own shape. An earned shell joins your later shows and is yours for good. Endless flies the ones you have, and earns none.",
    ],
  },
  {
    id: "fire",
    music: true,
    title: "Keep the Fire",
    /* The fires to choose from on the start screen, each with the colors its
       small picture is drawn in. A fire is a look and changes no rule
       (games/fire-stage.js FIRES; plans/keep-the-fire.md, section 33). */
    fires: [
      { id: "wood", label: "Wood", colors: ["#c9321c", "#ffa826", "#fff6d6"] },
      { id: "copper", label: "Copper", colors: ["#0f6b4a", "#4fd07a", "#f1ffe0"] },
      { id: "driftwood", label: "Driftwood", colors: ["#1c4a9a", "#58b8f0", "#f0fbff"] },
      { id: "charcoal", label: "Charcoal", colors: ["#a8482a", "#f4dcc0", "#ffffff"] },
    ],
    url: "/practice/keep-the-fire/",
    icon: "flame",
    words: true,
    wins: true,
    rule: "Type a creature's word before it reaches the fire. Last until dawn.",
    goal: "Scatter the creatures before they reach the fire, and last until dawn.",
    hook: "Creatures come out of a dark wood from every side. Type a word to scatter one, and keep the fire until dawn.",
    why: "It trains you to choose the most urgent word, and to go on choosing for minutes at a time.",
    modes: [
      { id: "short", key: "fire-short", label: "Short night", icon: "fire-short", pace: true, line: "Five waves, about four minutes. The Elder comes in the last." },
      { id: "long", key: "fire-long", label: "Long night", icon: "fire-long", pace: true, line: "Eight waves, about six and a half minutes. The Elder comes twice." },
      { id: "calm", key: "fire-calm", label: "One at a time", icon: "fire-calm", line: "No clock. One creature comes, and waits for you. Nothing is lost." },
      /* Tonight is drawn from the date (fire-rules.js, tonightPlan), and the
         watch has no dawn (WATCH). Both bring four more creatures. */
      { id: "tonight", key: "fire-tonight", label: "Tonight", icon: "fire-tonight", pace: true, line: "One night for each date, the same for everyone. Six waves, about five minutes." },
      { id: "watch", key: "fire-watch", label: "The watch", icon: "fire-watch", pace: true, line: "No dawn. Each wave is harder than the last, until the fire is out." },
    ],
    /* The places a fire can be kept (games/fire-stage.js PLACES). A place is
       a look, as a fire is. Tonight is always in the clearing, so that it is
       one night for everyone. */
    firePlaces: [{ id: "clearing", label: "Clearing" }, { id: "river", label: "River" }, { id: "snow", label: "Snow" }, { id: "summit", label: "Summit" }],
    /* The words a watch may be kept on (games/fire.js): the first is the
       person's own common words, and each other is one of the site's lists
       (src/data/words/<id>.json), which keeps a best of its own. */
    wordLists: [
      { id: "", label: "Common words" },
      { id: "en-5k", label: "5,000 words" },
      { id: "en-10k", label: "10,000 words" },
      { id: "en-mammals", label: "Mammals" },
      { id: "en-birds", label: "Birds" },
    ],
    /* The start screen opens on the way last played (games/shell.js). */
    keepsMode: true,
    aliases: {},
    howto: [
      "The fire has five logs. A creature that reaches it takes one, a boar takes two and the Elder three. With no logs left the fire is out.",
      "The first letter you type picks the creature whose word starts with it, and the last letter scatters it. A wrong key is counted and not typed, and it breaks your combo. Press <kbd>Enter</kbd> to let go of a word and pick another.",
      "Moths are quick and carry short words, beetles are steady, and boars are slow. Gnats come in a bunch, each with one letter: type a letter and every gnat that carries it is gone.",
      "Inside the ring of light a creature slows down. The word <code>flare</code>, in the corner, scatters everything in the light. You have one to start with.",
      "Between waves three cards are offered. Type a card's word to take it: more light, more logs, a second spark, and others.",
      "The Elder ends the last wave. It carries three words, and each one you finish pushes it back.",
      "Each creature scores 10 points a letter, times your combo: 1.5 from 5 words in a row, 2 from 10, 3 from 20. The Elder is worth 500 more, and a harder pace pays more.",
      "Choose where the fire is kept: the clearing, an island in the river, the snow, or the summit. A place is a look, as a fire is, and changes no rule. Tonight is always in the clearing.",
      "On the summit a night begins at day's end and darkens, cloud drifts below the rock, the wind is heard now and then, and what comes to the fire wears a paler coat.",
      "Tonight is one night for each date, the same for everyone, with the common English words. Two more creatures come in it, drawn from the date: a fox is quick, a toad is slow with a short word, a hedgehog is slow with a long one, and a wolf takes two logs.",
      "The watch can be kept on another list of words, chosen on its start screen: longer lists of common words, or the names of mammals or birds. Each list keeps its own best.",
      "The watch has no dawn, and all four of those creatures. Each wave is harder than the last and the Elder comes in every fourth. Past the eighth wave the light draws in, and there is wood for three kindlings. It ends when the fire is out.",
      ...(ACCOUNTS ? ["Signed in, Tonight and The watch each have a board. Tonight's is for the day, and only your first night of the date, played to its end, goes on it. The watch's is for the week."] : []),
      "A night never gets harder or easier because of how you are doing. The pace and the wave set it, and you choose the pace before it starts.",
    ],
  },
  {
    id: "starbystar",
    title: "Star by Star",
    url: "/practice/star-by-star/",
    icon: "star",
    rule: "Type a line, and a firework leaves a star where it belongs.",
    goal: "Type a line, and a firework leaves a star where it belongs.",
    hook: "Each line of a story sends up a firework that leaves a star. Type them all, and the constellation shows itself.",
    why: "It trains you to type whole sentences steadily, because a clean line leaves a clear star.",
    modes: [
      { id: "figure", key: "starbystar-figure", label: "One constellation", icon: "one-figure", line: "One story, a line for each star, with no clock. Nothing is lost." },
      { id: "daily", key: "starbystar-daily", label: "Daily", icon: "day-figure", line: "One constellation a day, the same for everyone. It changes at midnight UTC." },
      /* `counts`: its score is a number, where the game's own is a speed. */
      { id: "north", key: "starbystar-north", counts: true, label: "North sky", icon: "north-night", line: "Five minutes from nightfall to dawn, with the constellations that are up tonight, seen from the north." },
      { id: "south", key: "starbystar-south", counts: true, label: "South sky", icon: "south-night", line: "The same night, seen from the south." },
    ],
    aliases: {},
    howto: [
      "A story has a line for each star of its constellation. The last key of a line bursts the firework and leaves the star.",
      "You type and correct as in a test. A line with no wrong key leaves a clear star, and one with a wrong key leaves it in haze.",
      "When the last star is up, the lines join and the figure shows itself. Press <kbd>Enter</kbd> to go on.",
      "The score is your speed from the first key to the last star.",
      "Daily is one constellation for everyone, and changes at midnight UTC.",
      "In a night, one constellation follows another as they set. Its score is the stars you place before dawn.",
      "Under the start screen is a chart of the whole sky, where every constellation you have found stands out with its picture.",
    ],
  },
  {
    id: "worldbyworld",
    title: "World by World",
    url: "/practice/world-by-world/",
    icon: "worldbyworld",
    changeLabel: "Choose a world",
    rule: "Type a line, and a part of the world comes out of the dark.",
    goal: "Type a line, and a part of the world comes out of the dark.",
    hook: "Each line of a story brings a part of a world out of the dark: its clouds, its rings, a moon, or a craft on its way past.",
    why: "It trains you to type whole sentences steadily, because a clean line leaves a clear picture.",
    modes: [
      { id: "world", key: "worldbyworld-world", label: "One world", line: "One story of ten lines, with no clock. Nothing is lost." },
    ],
    aliases: {},
    howto: [
      "Each line of the story brings one thing: the ball itself, its clouds, a ring, a moon, or a craft. It comes as you type, and the last key of the line finishes it.",
      "You type and correct as in a test. A line with a wrong key leaves its part in haze.",
      "When the last line is typed, look for as long as you like, and press <kbd>Enter</kbd> to go on.",
      "The score is your speed from the first key to the last.",
      "Under the start screen are the worlds. One you have typed to the end shows its picture there. Press any of them to type it.",
    ],
  },
  {
    id: "offtheearth",
    title: "Off the Earth",
    url: "/practice/off-the-earth/",
    icon: "offtheearth",
    changeLabel: "Start screen",
    rule: "Type the story.",
    goal: "Type the story.",
    hook: "The story of people in space, a line for each event: the dog in her window, the first walk outside, the Earth coming up past the Moon.",
    why: "It trains you to type whole sentences steadily, because the score is your speed over the whole story.",
    modes: [
      { id: "chapter", key: "offtheearth-chapter", label: "One chapter", line: "The first ones, 1957 to 1969. Seventeen lines, with no clock. Nothing is lost." },
    ],
    aliases: {},
    howto: [
      "Each line brings a scene, with its date above it and the years below.",
      "You type and correct as in a test. A line with a wrong key leaves its scene in haze.",
      "One line is for those who died. While you type it no key makes a sound and a wrong key does nothing, and it is not in the score.",
      "The score is your speed from the first key to the last.",
    ],
  },
  {
    id: "crew",
    title: "All Hands",
    url: "/practice/all-hands/",
    icon: "allhands",
    rule: "Type your order to call it. Type a control to work it.",
    goal: "Keep the airship above the treetops and bring the mail in.",
    hook: "A patched airship carries the mail. Type your orders to call them, and work your own controls by name.",
    why: "It trains you to type cleanly while you read, since a wrong key takes the whole word from your crew.",
    music: true,
    wins: true,
    modes: [
      { id: "mail", pace: true, key: "crew-mail", label: "Mail run", line: "Five legs with three crew the game plays. Bring the mail in at the pace you choose." },
    ],
    aliases: {},
    howto: [
      "Your order is a sentence that begins with S, O, P, or T. Type it to call it: the crew reads each letter as you type it.",
      "To work a control on your panel, type its name, a space, and then a setting. No control's name begins with S, O, P, or T, so your first key picks. <kbd>Enter</kbd> lets go.",
      "A wrong key does not move on, and the wind takes that word: the others see three dots. A call with no lost word rings the control it is for.",
      "Most calls on the line are for your panel. Read them, and set each control as it is wanted.",
      "When all hands is called, drop what you hold and type the word.",
      "The ship falls only when an order runs out or someone misses all hands. Make all five legs and the mail is in.",
    ],
  },
  {
    id: "comingtolight",
    title: "Coming to Light",
    /* The newest game. One game only carries the mark; check-games
       holds that. */
    newest: true,
    url: "/practice/coming-to-light/",
    icon: "comingtolight",
    rule: "Type a line about a picture, and the part it speaks of appears.",
    goal: "Type a line about a picture, and the part it speaks of appears.",
    hook: "Type the true story of a picture, and it comes up out of blank paper, line by line.",
    why: "It trains you to type whole sentences steadily, because a clean line leaves its part sharp.",
    /* The three ways a picture takes shape, each with its drawing: a hill
       and a sun, half there. A look, chosen on the start screen and kept with
       the profile (preferences.lightWay); the first is the one it starts on. */
    ways: [
      { id: "both", label: "Both together", d: '<rect class="gx-way__sheet" x="1" y="1" width="46" height="28" rx="2"/><g opacity=".3"><circle cx="35" cy="8.5" r="4"/><path d="M27 14l3-3 17 13v5H27Z"/></g><path d="M1 24 13 13l8 7 6-6v15H1Z"/>' },
      { id: "darkroom", label: "The darkroom", d: '<rect class="gx-way__sheet" x="1" y="1" width="46" height="28" rx="2"/><g opacity=".28"><circle cx="35" cy="8.5" r="4"/></g><path opacity=".55" d="M1 24 13 13l8 7 8-9 18 13v5H1Z"/><path d="M1 27l12-9 8 6 8-6 18 8v3H1Z"/>' },
      { id: "parts", label: "Part by part", d: '<rect class="gx-way__sheet" x="1" y="1" width="46" height="28" rx="2"/><path d="M1 24 13 13l8 7 6-6v15H1Z"/>' },
    ],
    modes: [
      { id: "picture", key: "comingtolight-picture", label: "One picture", line: "One story, a line for each part of the picture, with no clock. Nothing is lost." },
      { id: "daily", key: "comingtolight-daily", label: "Daily", line: "One picture a day, the same for everyone. It changes at midnight UTC." },
    ],
    aliases: {},
    howto: [
      "Each story is true, and has a line for each part of its picture. As you type a line, its part comes up.",
      "You type and correct as in a test. A line with no wrong key leaves its part sharp, and one with a wrong key leaves it soft.",
      "After the last line the whole picture stands clear, for as long as you like. Press <kbd>Enter</kbd> to go on.",
      "The picture can take shape in three ways: both together, the darkroom, and part by part. The choice changes no rule.",
      "Turn on Keep mistakes blurred, and the parts with a wrong key stay soft at the end, until you type their words again.",
      "The score is your speed from the first key to the last.",
      "Daily is one picture for everyone, and changes at midnight UTC.",
    ],
  },
]);
