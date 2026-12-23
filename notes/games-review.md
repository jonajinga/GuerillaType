# Games review

November 8, 2026. The owner asked for every game and mode to be evaluated, because "many are broken and poorly constructed", and for world-class games that work on a phone. This note records what was found on main (85a4527), the decision for each game, and the design of each game kept. It stays out of the build.

## How it was tested

Every game page and every Catch the Word mode was opened in Chromium at 390x844 (a phone, touch, `isMobile`), 768x1024 (a tablet, touch), 1280x800 and 1920x1080, in the light and dark themes. Each was started, played with simulated typing where the page exposes its target, and timed with `requestAnimationFrame` for three seconds under a 4x CPU slowdown (`Emulation.setCPUThrottlingRate`). The numbers below come from that run (`scratchpad/gms-tools/eval.mjs`); screenshots of the worst problems are in `scratchpad/games/before/`. A soft keyboard cannot be raised in a headless browser, so "above the keyboard" was judged against the room a phone keyboard leaves: about 500 px of an 844 px screen in portrait, and about 150 px of 390 in landscape.

The games page listed 17 cards: Catch the Word with eight modes (Classic, Endless, Word Shooter, Asteroids, Bomb Defuse, Tower Defense, Combo Sprint, Stroop Type), Typing Race, Boss Battle, Hangman Speedrun, Word Snake, Punctuation Storm, Story Mode, Word Tetris, Memory Type and Bigram Drill. Each is its own page under /practice/ with its own script, its own markup and its own copy of the start, pause, end and saving code.

## What every game shared

These problems were in all ten pages, so they are listed once.

**Phones.**

- The page scrolls during play. Start sits below the fold on a phone (Catch the Word: the Start button at y = 869 on an 844 px screen), so the visitor scrolls to it, and the page stays scrolled: when play starts the score and the mode buttons are off the top of the screen, and the stage is cut by the header (`practice_game-390x844m-light-playing.png`).
- The stage is an SVG with an 800 px wide viewBox scaled to the phone's width, so everything in it shrinks by more than half. The smallest text on the stage measured 5.3 px in Catch the Word (the instructions), 4.9 px in Typing Race (FINISH and the progress line), 5.3 px in Boss Battle (the HP readout), 6.5 px in Hangman and 8 px in Punctuation Storm, whose falling fragments are the game. At 1280 px the same text is 16 px.
- Nothing reacts to the phone's keyboard. The stage is a fixed 282 px tall box with the input under it, the HUD is above it, and Start, Pause and Reset are below it, so with the keyboard up a phone shows part of the stage and none of the controls. In landscape nothing of the stage is left.
- The site's own typing keyboard (Settings, Keyboard, This device) is never mounted; a comment in game-boot.js says it "covered the falling-word stage on small screens". A visitor who chose it, for Dvorak on a phone for example, gets the phone's keyboard in the games.
- The input is 16 px, so iOS does not zoom on focus. That was right.
- No game pauses when the tab is hidden or the phone is locked. Catch the Word, Storm and Snake keep running behind a lock screen; the round is lost while the phone is in a pocket.

**Typing.**

- A wrong key empties the box in Catch the Word and Typing Race ("Clear the input so they don't have to backspace their way out of a typo"). One slip throws away the whole word, the slip itself is not counted, and nothing measures accuracy. Boss Battle and the drills count a whole wrong word as one miss.
- Space or Enter commits a word in Boss Battle, Snake, Tetris, Memory, Bigrams and Story, but a typed word completes at once in Catch the Word and Storm. The games disagree on the most basic rule.
- Composition (dead keys, an IME, Android's predictive keyboard) is not handled; the games read the box's value, which during composition holds a partial character.
- iOS turns `'` into `’` and `--` into `—`. Storm compares characters exactly, so on an iPhone with smart punctuation on (the default) `"Don't!"` can never be typed.
- Catch the Word can show the same word twice at once (two "without" in one screenshot), and a word can be a prefix of another on screen ("the" and "there"); which one a keystroke catches depends on array order.

**Rules and feedback.**

- Endless and Combo Sprint have no end. Their only way out is Reset, and Reset in game-boot.js does not call `endRound`, so a round of either is never saved and can never set a personal best, although the page promises both.
- Boss Battle cannot be lost. Misses heal the boss and nothing hurts the player, so a round ends only when the visitor presses Reset, which is the only thing that saves it.
- Word Snake is lost before it can be played. The snake starts moving at once, one cell every 220 ms, toward a wall 17 cells away; it crashes in under four seconds unless "right" or "r" plus Space is typed and committed in time. On a phone, where the keyboard first has to rise, it crashed every time.
- Word Tetris asks for a dictionary word spelled by the top letters of three or more adjacent columns of random letters. Such a word rarely exists, so rounds end with the grid full and nothing cleared. Its word list has typos ("dimm", "prob", "septa") and words the site's word filter removes elsewhere.
- Hangman tests spelling and guessing, not typing: one key every few seconds.
- Memory Type and Bigram Drill are not games: one is a recall test, the other the bigram drills the drills page already has, with no adaptation although the old copy said it adapted.
- Story Mode is nine hard-coded book openings typed a word at a time, a smaller copy of the library (1,560 books) without its plain-key rules, its marks or its progress.
- The end overlays draw `--fg-1` text on a near-black box. In the light theme that is dark grey on black, about 1.3:1; the Snake and Catch the Word overlays cannot be read in Light.
- The overlays say "Click Reset, then Start to race again" while a "Race again" button sits under them, and Catch the Word's says "Click Play again" on a phone.
- Typing Race says the ghost types at 60 wpm but moves it at 60 words a minute of any length; the visitor's words average more than five letters, so the medium ghost really types near 70 wpm, and the race is won or lost by word count, not by typing.

**Speed and smoothness.** Frame times were 17 ms at the median under the 4x slowdown in every game, with spikes to 33 to 67 ms. That hides real waste: Race, Boss, Snake and Tetris delete and redraw their whole SVG every frame (`selectAll("*").remove()` sixty times a second), Boss Battle advances its timer by a fixed 16 ms per frame whatever the frame took (on a slow phone its timers run slow), and Catch the Word runs D3 transitions for every explosion. Storm was the one game built to move nodes rather than rebuild them.

**Accessibility.**

- Keyboard: Start, the mode buttons and Pause are reachable, but Escape does nothing in any game, and focus is left on the box after a round ends in some games and dropped to the body in others.
- Screen readers hear almost nothing. Typing Race announces every word change in a live region (noisy); Hangman announces its letters; no game announces a catch, a miss, a life lost, a boss defeated or the end of a round.
- Color: Stroop Type paints words in six fixed colors, chosen as hex values outside the theme, and is unplayable for anyone who cannot tell red from green; Boss Battle's health bar changes color as its only signal.
- Reduced motion: only the power-up ring in Catch the Word honors it. The about page says so ("the games do not follow it yet").
- Controls under 44 px: the mode buttons in Catch the Word are 44 px tall but the speed slider's thumb is not.

**What results feed.** Each game writes `gameStats.byMode[mode]` (personal best, best streak, rounds, a count, last played) in the active profile, which sync merges and the games page reads for its "Your best" lines. Nothing else: no game has an achievement, the stats page shows no game, and games feed no XP. Analytics get game_start, game_over and game_new_best.

## Decisions

| Game | Decision | Why |
|---|---|---|
| Catch the Word, Classic | Rebuild | The genre is right and it teaches word recognition under time pressure; the build was not. |
| Endless, Combo Sprint | Fold into Catch the Word's Sprint | No end, so never saved. Sprint keeps their point (score against a clock, a combo to build) with an end. |
| Bomb Defuse | Fold into Catch the Word's Defuse | A good, distinct idea: one word, a shrinking timer. It becomes a mode with lives. |
| Word Shooter, Asteroids, Tower Defense | Retire | The same game with words moving another way. Asteroids, coming from every side, cannot be read on a phone. |
| Stroop Type | Retire | It tests color naming, not typing, and depends on color alone. |
| Typing Race | Rebuild | Racing a ghost at a chosen speed is the clearest way to feel a speed goal. The ghost now types the same text at the stated speed, by characters. |
| Boss Battle | Rebuild | Needed a way to lose and a way to win. Now a gauntlet of five bosses with hearts. |
| Punctuation Storm | Fix | The best-built game, with real teaching value (punctuation is where typists are slowest). It moves into the shared shell, gets lanes that fit a phone, plain keys for iOS smart punctuation, and three fragment sets. |
| Hangman Speedrun | Retire | A guessing game, not typing practice. |
| Word Snake | Retire | Steering by typing four words does not teach typing, and it is lost before it can be played on a phone. |
| Word Tetris | Retire | Rarely winnable, and a word list with typos and filtered words. |
| Memory Type | Retire | A memory test; little typing. |
| Bigram Drill | Retire, to /drills/ | The drills page has the bigram drills, with the practice page's results. |
| Story Mode | Retire, to /library/ | The library does this properly for 1,560 books. |

Retiring six of ten pages leaves four games that each teach something the others do not: reading and reacting (Catch the Word), sustained speed against a target (Typing Race), accuracy under a timer (Boss Battle) and punctuation (Punctuation Storm). The set has no gap that a fifth game would fill better than polish on these four, so no game is added. Each retired page answers with a permanent redirect (`src/_redirects`), and its old personal bests stay in the profile untouched.

## The shared shell

One shell (`src/assets/js/games/shell.js`, `src/_includes/partials/game-shell.njk`, `pages/game.css`) runs all four games, so they look and behave as one family:

- **Start screen**, in the page: the title, a one-line goal, the modes as one segmented control with each mode's line under it, the personal best for the chosen mode, Start, and How to play.
- **Play**: the arena is fixed to the visible part of the screen. On a computer it sits under the site's header; on a phone, or wherever the visible height is under 600 px, it covers the header, since the room above a phone's keyboard is the whole game. Its height follows the VisualViewport API, so it ends where the phone's keyboard begins, or above the site's typing keyboard when that is on. The page cannot scroll or be pinched while the arena is up. A HUD row (Pause, the game's two or three numbers, the personal best), the stage, and the typing line, in that order, so the line being typed sits right above the keyboard. Safe-area insets are respected in both orientations.
- **Typing**: the practice page's own key capture (`engine/input-capture.js`), so a key is counted once, dead keys and IMEs compose before they count, paste types nothing, and the site's typing keyboard works as on the practice page. Curly quotes and dashes from a phone's smart punctuation type their plain keys. A wrong key is counted, shown, and not typed: the line turns red until the next right key, and nothing has to be deleted. Backspace takes back the last right key; Enter clears the line.
- **Pause**: the Pause button, Escape, leaving the tab, locking the phone, or closing the phone's keyboard pause the round. Resume counts down from three before play goes on.
- **End screen**: the result in words ("You won", "Round over", "New personal best"), the score, accuracy, speed in the visitor's unit, the game's own count, the personal best, any achievement earned, Play again (focused), Change mode, and All games. The site's share sheet is built around a practice run (the text, the chart, the keystroke replay), and a game round has none of those, so games do not offer Share.
- **Recording**: a round with fewer than 10 right keys is not kept, as the practice page keeps no run that short. A kept round updates `gameStats.byMode` as before, plus two numbers for achievements (the round's own count and whether it was won), and is judged for achievements.
- **Sound** follows the site's sound settings (theme, error sound, volume, the buzz on a mistake). **Reduced motion** removes every effect that is only decoration (pops, floats, shakes, the countdown's growth); the falling and racing that are the game still move, smoothly rather than in jumps. Nothing flashes: an error is a state that lasts until the next right key, not a blink. **Screen readers** hear the new target, each catch or miss, each life lost, and the end of the round, through one polite live region.
- **Rendering** is the DOM, not SVG: each falling word is one element moved with `transform`, positions are worked out from sizes cached by a ResizeObserver, and nothing in the frame loop reads layout. The loop is `requestAnimationFrame` with game time that stops during a pause and a clamp on long frames.

## Designs

### Catch the Word

- **Goal**: type the falling words before they reach the bottom.
- **Rules**: the first letter picks the word (no two words on screen share a first letter, so the choice is never ambiguous); the rest must follow it. A word completes the moment its last letter is typed. Enter lets go of a word.
- **Modes**: Classic (three lives; a word that lands costs one), Sprint (60 seconds, no lives; a word that lands breaks the combo), Defuse (one word at a time in the middle, with a bar that runs out; three lives).
- **Difficulty**: by time survived, never by how well you play, so it is predictable. Words get longer every 20 seconds (3 to 5 letters, then up to 7, 9 and 12), the gap between words falls from 2.4 to 0.9 seconds, and a fall takes 9 seconds at first and 4 at the fastest. In Defuse the bar starts at 3 seconds plus 0.45 per letter and shrinks by 4% a word, to 45% of that.
- **Scoring**: 10 points a letter, times the combo (1.5x from 5 words in a row, 2x from 10, 3x from 20). Defuse adds up to half again for time left on the bar.
- **Power-ups** (Classic and Sprint): every eighth catch brings a bonus word, freeze (the stage stops for 5 seconds) or clear (every word on screen is caught for half its points). Letting one fall costs nothing.
- **Words**: the 1,000 most common English words, with the word filter, mixed with the visitor's missed words when there are at least eight.
- **Teaches**: recognizing a word and committing to it fast; accuracy, since a wrong key costs time and the combo.
- **Phone**: 20 px words on a stage that fills the room above the keyboard; fewer words at once on a narrow stage.

### Typing Race

- **Goal**: finish the text before the ghost.
- **Rules**: both start together after the countdown. You move by each right character; the ghost moves at exactly its speed in characters (one wpm is five characters a minute) over the same text.
- **Modes**: ghosts at 40, 60, 80 and 100 wpm, and Your best, a ghost at the speed of your fastest win.
- **Text**: 30 common words, about 160 characters, so a race at 60 wpm takes about half a minute.
- **Scoring**: your speed. A win at a ghost's speed is a personal best for that ghost if it is your fastest.
- **Teaches**: holding a target speed over a whole passage, with accuracy, since a wrong key stops you until you type the right one.
- **Phone**: two thin lanes and the text as one line that scrolls under a fixed cursor.

### Boss Battle

- **Goal**: defeat five bosses in a row.
- **Rules**: the boss shows a word and an attack bar. Type the word before the bar fills to hit the boss for one point per letter, more with a combo; when the bar fills, the boss hits you and you lose a heart. Three hearts. A wrong key breaks the combo.
- **Bosses**: The Typo, The Slow Key, The Stuck Shift, The Backspace and The Deadline, each drawn with a Lucide icon, each with more health and longer words than the last.
- **Modes**: Normal and Hard (a shorter bar and longer words).
- **Scoring**: 10 points per point of damage, plus 500 per heart left and a time bonus for a win.
- **Teaches**: accuracy under a deadline.
- **Phone**: the boss, its health and the word sit in the top half; the word is at least 28 px.

### Punctuation Storm

- **Goal**: clear falling punctuation-heavy fragments before they reach the gutter.
- **Rules**: as before: type a fragment exactly and it clears the moment it matches; a fragment in the gutter costs a shield and the combo; three shields. A key that matches no fragment on screen is counted and not typed.
- **Modes**: Mixed (every fragment), Prose (quotes, brackets, citations and sentences) and Code.
- **Difficulty**: by time survived, as before, but over 90 seconds instead of 21: a fragment every 2 seconds at first and every 0.7 at the fastest, and a fall from 10 seconds down to 5. The first version reached its fastest rate, a fragment every 0.42 seconds, after 21 seconds, which no one could keep up with on a phone, where every bracket is behind the symbols key.
- **Scoring**: unchanged: 10 points a punctuation mark plus 1 a character, plus 10% for each fragment already in the combo.
- **Teaches**: the keys most typists avoid.
- **Phone**: two lanes on a phone, three on a tablet, four on a computer, at 18 px or more.

### Star Shooter (release 110, November 21, 2026)

Added after this review, at the owner's request, as a fifth game with its own address, `/practice/star-shooter/`. The retired Asteroids mode was Catch the Word with words moving another way, and `?mode=asteroids` on Catch the Word still leads to its Classic. The review's objection to it, that words coming from every side cannot be read on a phone, shaped this design.

- **Goal**: shoot down the asteroids before they reach the ship in the middle.
- **Rules**: the first letter picks the asteroid (no two on screen share a first letter), the ship turns to it and fires with each right key, and the last letter destroys it. Enter lets go. A word of 7 letters or more is a big asteroid and splits in two when destroyed: the break falls between syllables near the middle, each piece has 3 letters or more, and a split whose pieces would share a first letter with each other or with another asteroid, or that the word filter refuses, does not happen.
- **Modes**: Classic (three lives), Sprint (60 seconds, no lives; a hit breaks the combo) and Survival (three lives, a pace 1.5 times as fast, and a power-up every eighth asteroid: shield takes the next hit, slow halves the speed for 6 seconds).
- **Difficulty**: by time alone, as in Catch the Word. Words of 3 to 6 letters, then up to 8, 10 and 12 every 20 seconds; an asteroid every 2.6 seconds at first and every second at the fastest; a trip from the edge of 11 seconds at first and 4.5 at the fastest.
- **Scoring**: 10 points a letter times the combo, Catch the Word's tiers; each piece of a split scores again.
- **Phone**: at most three asteroids at once under 480 px, words at 18 px or more, and each word's plate kept wholly on the stage, so a word coming in from a side is read in full. Paths are spread around the ship, each new one as far as possible from the others.
- **Drawing**: one canvas in the theme's ink and paper (read from its CSS, again when the theme changes). anime.js moves only decoration (the turn, the shots, the bursts), and fireworks-js marks a new personal best; with reduced motion none of it is drawn and anime.js is never loaded. Screen readers hear each new word, each hit with the lives left, the power-ups and the end, through the shell.
- **Gate**: `scripts/check-star-shooter.mjs`.

### Word Stack (release 121, November 22, 2026)

Added at the owner's request, a new game under an old name. The retired Word Stack asked for a dictionary word spelled by the tops of random columns, which rarely existed; this one asks only that each falling word be typed, and leaves the choice of when.

- **Goal**: drop the falling words to fill rows, and keep the well from filling.
- **Rules**: one word falls at a time as a block, a letter to a cell, sliding a column at a time and turning at the walls. The first right letter holds it over the columns it is above, and dashed cells show where each letter will land; the last letter drops it, and each letter falls to the bottom of its own column, so there are no holes. A row with a letter in every column clears. A word that lands before it is typed scores nothing, breaks the combo and lands as blank cells, and a row with a blank never clears: letting words fall is never a way to clear rows. Enter lets go of the block.
- **Modes**: Classic (until a letter finds no room in its column) and Sprint (two minutes; a full well empties and breaks the combo).
- **Difficulty**: by time alone. A fall takes 5 seconds plus 0.9 a letter, so a short word lands sooner, and every fall shrinks with time to 45%. The block slides a column every 0.52 seconds at first and every 0.26 at the fastest. Words of 2 to 4 letters, then up to 5, 6 and 7 every 25 seconds.
- **Scoring**: 10 points a letter times the combo (Catch the Word's tiers), and 100 for each row cleared.
- **Phone**: 10 columns and 8 to 14 rows, as many as the stage holds, fixed for a round; letters at 62% of a cell, 21 px on a 390 px phone.
- **Reduced motion**: the block steps a whole row at a time, and no cell animates in.
- **Gate**: `scripts/check-word-stack.mjs`, removed with the game.
- **Retired** in release 127 (November 22, 2026), with Word Snake, at the owner's word: "The snake game sucks as does the word Tetris game." The address goes to /games/; the bests saved under `stack-*` stay in profiles; the achievements stay in the catalog, marked `retired`, shown only to a profile that holds one and never earned anew.

### Word Snake (release 122, November 22, 2026)

Added at the owner's request, a new game under an old name. The review retired the old Word Snake because steering by typing direction words did not teach typing and it was lost before it could be played on a phone; this one is steered by the letters of a word, and waits.

- **Goal**: eat the letters of each word in order.
- **Rules**: the word is shown over the grid and each letter lies in a cell of its own, three steps or more from the head. Typing the word's next letter sends the snake to that letter by the shortest way that crosses none of its body; letters typed ahead are eaten in order, and until a letter is typed the snake goes straight on. The last letter grows it by a cell and brings the next word. Hitting its own body, or a wall in Classic, costs one of three lives and cuts it back to three cells. It waits for the first letter of the round, and after a hit for the next key (or a second, when a letter is already typed), so it is never lost before it is played.
- **Modes**: Classic (walls; a step every 0.38 seconds, 12 ms quicker for each word eaten, to 0.15) and Calm (no walls: the snake comes back on the other side, one speed, a step every 0.42 seconds).
- **Scoring**: 10 points a letter times the combo (Catch the Word's tiers); a hit or a wrong key breaks it.
- **Phone**: about 30 px cells, 13 columns on a 390 px phone, letters at 60% of a cell.
- **Reduced motion**: the snake steps from cell to cell instead of easing.
- **Gate**: `scripts/check-word-snake.mjs`, removed with the game.
- **Retired** in release 127 (November 22, 2026), with Word Stack, as above. The bests saved under `snake-*` stay in profiles.

### Typing Golf (release 123, November 22, 2026)

Added at the owner's request. Golf, played with keys: the fewest strokes wins.

- **Goal**: type nine short texts in as few strokes as you can.
- **Rules**: a hole is a short public-domain text already on the site: a proverb (short course) or a quote (long course). Its par is its number of characters. Every right key is a stroke, and so is every Backspace. Unlike every other game, a wrong key is typed: it stands in the text, struck through, and nothing more types until Backspace takes it out. So each mistake is one stroke over par, and taking back a right letter costs two (the Backspace and the letter again). There is no clock and no shortcut.
- **Scoring**: points a hole, so that a higher score is better, as the shell's personal bests need: 3 at par, 2 one over, 1 two over, none for more. A perfect card is 27. A scorecard ends the round.
- **Teaches**: accuracy, by making every mistake cost something visible.
- **Phone**: the text wraps at 18 px or more; nothing moves but the cursor, so reduced motion changes nothing.
- **Gate**: `scripts/check-typing-golf.mjs`.

### Skyline Guard (release 127, November 22, 2026)

Asked for by the owner the day Word Stack and Word Snake were retired ("Build a defenders style game too"), who chose base defense seen from above: words fall toward cities at the bottom of the screen, and typing a word fires a missile that destroys it before it lands. An original design and name, written fresh.

- **Goal**: shoot down the falling words before they reach the cities.
- **Rules**: six cities stand along the ground, three on each side of a launcher in the middle. Each word falls on a standing city, the one fewest words are falling on, from a point near it across the top, so its fall slants a little. The first letter picks the word that starts with it (no two in the sky share a first key) and the launcher turns to it; the last letter fires a missile, and the word bursts. Enter lets go. A word that reaches the ground knocks down the city under it and breaks the combo.
- **Modes**: Classic (until every city is down; every third wave cleared brings back one that fell) and Sprint (two minutes; a city that falls comes back after 10 seconds).
- **Difficulty**: by the wave alone. Wave 1 sends 8 words, and each wave two more; a fall takes 12 seconds in wave 1 and 0.9 less each wave, to 5; words come every 2.2 seconds, 0.15 less each wave, to 0.7; words of 3 to 5 letters, longer every two waves, to 5 to 9. Two seconds of quiet between waves, with the wave's number.
- **Scoring**: 10 points a letter times the combo (Catch the Word's tiers). The count kept for a best is the words shot down.
- **Phone**: at most three words at once under 480 px (four under 900, five above), words at 18 px or more, each plate kept wholly on the stage.
- **Drawing**: one canvas in the theme's ink and paper. anime.js moves only decoration (the launcher's turn, the missile, the burst, the glow over a city hit); the shell's fireworks mark a new best. With reduced motion none of it is drawn, anime.js is never loaded, and the words are drawn in twelve steps down their fall rather than gliding. Screen readers hear each new word, each city hit with the cities left, each wave, a bonus city and the end.
- **Gate**: `scripts/check-skyline-guard.mjs` (`check-guard.mjs` on December 22 and 23, 2026, while the game was a mode of Catch the Word), run in both builds by release-check.

### Ciphers (November 24, 2026)

The owner's item 9 of plans/guerrilla-theme.md: a sentence arrives scrambled, and typing the decoded letters reveals it. Written fresh.

- **Goal**: type the plain letters to decode an intercepted dispatch.
- **Rules**: a short sentence in a substitution cipher (no letter stands for itself), drawn as cells with the plain letter above and the cipher letter under it. Some pairs are given. Type the sentence's letters and spaces in order; punctuation is passed over. A right key where a letter is hidden decodes it in every place it stands. A key lists the pairs found. A wrong key costs 5 points and moves nothing; Enter shows the hidden letter at the cursor for no points.
- **Modes**: Classic (five dispatches, fewer letters given each time), Sprint (60 seconds), Daily (one dispatch a day from the UTC date, the same for everyone; a replay the same day sets no best).
- **Scoring**: 10 a right key, 25 a letter decoded, minus 5 a wrong key, and up to 100 for speed in Classic and Daily. The count kept for a best is the dispatches decoded.
- **Teaches**: typing on while thinking, and reading a word from a few of its letters.
- **Phone**: letters at 22 px or more, a word never broken across lines; nothing moves, and a revealed letter fades in by opacity alone, or simply appears with reduced motion.
- **Gate**: `scripts/check-ciphers.mjs`, run in both builds by release-check.

## XP

Games do not feed skill XP, and this branch does not change `engine/skill.js`. A skill level measures typing on a word list in a test (`notes/xp-model.md`); a game round is not that. Its pace is set by the game (waiting for a word to fall, a ghost, a bar), its text is not one word list, and a wrong key is refused rather than left in the text, so its speed and accuracy are not comparable with a test's. Feeding them in would move a level for reasons that have nothing to do with the skill it measures.

The owner, November 8, 2026: no XP for games, not even a separate Games line. Games keep their own personal bests, stats and achievements, and stay out of skill XP entirely.
