# Handoff: the sky games' new stages (December 24, 2026)

Branch `task/art-sky`, level with `task/train-16` at release 931. The brief is `plans/games-art.md`. The owner approved both games on December 24, 2026, as they stood on the trial page. Skyline Guard and Star Shooter are both built into the site on this branch. Both joined `task/train-16` as releases 925 and 926. Fireworks and its scenery are the train's own, whole.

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
- The first key must have little to do. The hiss and the echo are reckoned while the round loads, and `lay()` in `sky-sound.js` practices one key, in a context no speaker plays, while the round counts down. Its handler went from about 15 ms to 6 on a slowed phone.

- A container's processor may run at two speeds, so a limit in milliseconds can judge the machine and not the art. `scripts/lib/yardstick.mjs` reads the machine beside each timing: poor figures on a slow machine are NOT JUDGED, and `release-check` lists them as owed. The machine must be slow on both sides of a timing. With one side enough, a single stumble excused a true loss.
- A kept picture laid between two points costs sixteen times what it costs on whole ones, without a graphics chip.

- Star Shooter is as sharp as the screen (December 26, 2026): layers on a quick device, one opaque sheet on a slow one, at 2 and then at 1.5. `window.__ttSlowShow = 4` holds the slow state, for counting flashes. Skyline Guard's sharpness is the word games' session's.
- Light added on a layer of its own also makes the layer more solid, and hides what lies behind it. Lay a glow over, a little stronger.
- Star by Star is as sharp as the screen (December 26, 2026), on canvases of their own size. Look for what is dear by taking one part away at a time, on a slowed machine: here it was the hill alone, then an empty sky wiped in every frame. A key's time counts only from the key to a frame that was drawn; a skipped frame looks quick and shows nothing.
- World by World is as sharp as the screen (December 26, 2026), with the long way out and the walks on the Moon. The pictures of the ground have 1,200 pixels, too few for a wide screen; larger ones are the constellation session's to paint. `scenery/pane.js` is the small canvas both games are made of. On a slow device the making of a world's pictures cost more than the drawing of its sky: look at when work is done, and not only at how much.

## Open

- The start screen's shared part is the race's and the bouts'. One line in `game.css` is this branch's: a game with exactly two modes shows them in two columns on a phone.
- Nobody has listened to the sounds, played on a real phone, or gone through either game by hand with a screen reader.
- Several players in Guard: the stage takes any list of words, but it draws one launcher.
