# Every game, to the new standard

The owner, December 23, 2026: "Have agents apply our new art, style, design, animation, sound effects etc. to all of the other games we already have too. Best in class and world class, the sky is the limit".

The art they approved is the scenery of Fireworks ("good to go for the fireworks"), the clearing of Keep the Fire seen from above, and the celebration for a new best. This page says what those have in common, so that every game looks and sounds as if one hand made it.

## The games

| Set | Games | Branch |
| --- | --- | --- |
| Sky | Skyline Guard, Star Shooter | `task/art-sky` |
| Bout | Boss Battle, Boss raid, Tug of War | `task/art-bout` |
| Course | Typing Race, Typing Golf | `task/art-course` |
| Word | Catch the Word, Punctuation Storm, Ciphers | `task/art-word` |

Fireworks, Keep the Fire, Star by Star, and the crew's airship have sessions of their own.

## The standard

1. **A place, not a backdrop.** Near, middle, and far, a time of day, weather, and a source of light that falls on everything. Something small is always alive in it, and none of it asks to be looked at while a person types.
2. **Several places a game**, drawn at random or chosen, and they differ in hour, season, and mood. One is a surprise.
3. **Things with a body.** What a player strikes, chases, or catches has a shape known at a glance at 390 px, a way of moving that is its own, and its own way of being struck and of being beaten.
4. **Every key does something seen and heard.** A right key, a wrong key, a word done, a streak, a near loss, a win, and a new best each have their own answer. They grow with the player's pace and accuracy.
5. **The player is in it** where the game has a player: their own picture in what they wear, through `lib/og/figure.js`.
6. **Sound that belongs to the place**: a low ground, and notes that agree with each other, so that fast typing makes music and not noise. Made in the browser, on at the start, low, with the switch on the start screen. A sound is never the only sign of anything.
7. **A start screen and an ending worth seeing.** The place itself is behind both. The ending shows what happened in the round before it shows figures.

## What holds

- **The rules of play and the bests stand.** The files named `*-rules.js` stay as they are. A better way to play is proposed beside the art, never slipped in with it, and keeps bests of its own.
- **A new way to play may have a stage of its own** where the owner chose it in a trial: what the owner played is what is built (the coordinating session's reading of the owner's go of December 26, 2026, on `plans/new-games.md`). Eyes Ahead is the first: Typing Race's road seen from behind the car at night, in a module of its own, loaded for that way to play alone. Where the site's standard would change the look of what was played, both are shown and the owner is asked.
- **A key is answered at once.** On the phone page with the processor slowed four times, a key reaches the paint in 40 ms at the median and under 100 at the slowest twentieth. `npm run typing-perf` and the game's own frame check pass.
- **As sharp as the screen.** On a phone the still ground, the player's own gorilla, and what is near are painted at the screen's own ratio, up to 3. A thing painted once and moved by the browser costs next to nothing (`src/assets/js/games/word/cutouts.js`); a sheet as large as the stage, drawn again in every frame, costs as much as it has pixels, and holds only what fills the stage or comes in a shower. A device that falls behind gives up movement first and sharpness last, never under 1.5, and gets it back. `src/assets/js/games/scenery/sharp.js` keeps this rule for every stage, and the gate `games-sharp` holds each to it.
- **The words come first.** They are 4.5 to 1 on their plates in every place and both themes, and nothing drawn passes over the word being typed.
- **Nothing flashes** more than twice in a second; `scripts/lib/flash.mjs` is the one counter.
- **It can be played** with no sound, with less motion, by color-blind players, with a screen reader where it can be today, at 320 px, and with a phone's keyboard up.
- **One kit.** `src/assets/js/games/scenery/` and the engine in `src/assets/js/fx/` are shared. Use them before drawing anew; a part that two games need goes there, small and documented. A change to a shared file is told to the coordinating session first.
- **Loaded by the game alone**, and only when it opens. Give each game's weight before and after.
- **The fewer words the better** (CLAUDE.md). Show it, and lower the page's ceiling.
- **Our own work.** Every line of code, drawing, and sound is new and CC0. No other game or site is named anywhere, and none is copied.
- A child's place keeps its limits (`src/_data/childAway.js`).

## The order

1. **Look.** Play each game as it is, at 390 and 1440 px. Write down in a few lines what is weakest.
2. **A playable trial first.** One place for each game of the set, finished to the standard, with its sounds, its creatures or objects, one win, and one loss, on one private page the owner can press. It shows today's game beside it.
3. **The owner plays it.** Nothing is joined to the site before that. A session may build on its own branch meanwhile, so that a yes finds it ready; what the owner changes is changed there.
4. **Then one release a game**, the weakest first, with its gates in both builds.
