# Handoff: the sky games' new stages (December 24, 2026)

Branch `task/art-sky`, with `task/train-16` merged in as far as release 890. The brief is `plans/games-art.md`. The owner approved both games on December 24, 2026, as they stood on the trial page. Skyline Guard and Star Shooter are both built into the site on this branch. They join the train after the race, the golf, and the bouts, and before the word games; when the bouts are on the train, merge it once more. Fireworks and its scenery are the train's own, whole.

## What is here

- **Guard:** `games/skyline.js` joins the parts, `skyline-stage.js` draws, and `skyline-place.js` paints the city at its four hours. The rules file is as it was; "cities" are "towers" wherever a reader sees them, and saved bests keep their key.
- **Star Shooter:** `games/stars.js`, `stars-stage.js`, `stars-place.js`, with three ships. The rules file is as it was.
- **Shared by both:** `sky-sound.js` (the sounds), `picks.js` and the `g.picks` row in `game-shell.njk` (the pictures on a start screen), `own-figure.js` (the player's own gorilla), and in `scenery/` the new `flight.js`, `look.js`, and `end.js`. No scenery file that was there before is changed.
- **The gate:** `npm run sky-stage` measures flashing, speed, the words, and the asteroids. It needs no build and takes about six minutes. `scripts/draw-game-picks.mjs` draws the start pictures again.
- **The trial:** `art/trials/sky/` still builds its page, with the games as they were beside the new ones. The site's versions have moved on from it.

## Learned

- A spring stepped a long way at once flies apart. After a stall the ship spun wildly, and a longer step froze the page. Springs now go in short steps, and a drawn step is never more than a quarter of a second.
- Measure flashing at every speed, width, and in more than one round (`SWEEP=1 ONLY=A npm run sky-stage`). One speed at two widths said two flashes in a second; the sweep found three, at 30 and 60 wpm on a wide screen. The cause was movement and not light: the ship swinging round, with the plates and stones passing. It turns more gently now, and what flies is a little smaller.
- The gate's bundle must be strict, as the site's modules are. A name left undeclared passed there and stopped the game in the site.
- Fast typing is what flashes: bolts, recoil, and flames all soften the sooner one shot follows the last.
- Without a graphics chip the paint is the cost, not the script. Kept pictures are laid point for point, and light is laid only where it lands.
- Measure speed in a late wave with a long streak.
- The hiss and the echo are reckoned while the round loads, since doing it at the first key held that key up.

## Open

- The start screens fold as Typing Race's does. `games/folds.js` and `game-shell.njk` are `task/art-course`'s own, as they stood at 62edc8cc, where `folds` is a list. One line in `game.css` is this branch's: a game with exactly two modes shows them in two columns on a phone.
- The two What's new files are `release-tba-*`; whoever merges gives them their numbers.
- Nobody has listened to the sounds, played on a real phone, or gone through either game by hand with a screen reader.
- Several players in Guard: the stage takes any list of words, but it draws one launcher.
