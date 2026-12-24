# Keep the Fire, release one: where the build stands

December 23, 2026. Read `plans/keep-the-fire.md`, sections 31c, 31d and 33 first.

## Decided

- The view is from high up, at a slant (the owner). The art standard is the Fireworks game's, or higher (the owner).
- Short night, Long night and One at a time keep `fire-rules.js` untouched and their five kinds, so a best means what it meant.
- Steps 1 and 2 of section 33 ship together: the new ground and stage, and the player's own gorilla. Then the fires and choices, then Tonight and the watch with their boards. Migration 0127 is held for the boards.
- Build on a branch from `task/train-11`; merge that train again before the gates.

## What exists

- The sketch, on `task/plan-keep-the-fire`: `notes/boards/keep-the-fire-free/scene/` (`night.js` the kept picture and a frame, `creatures.js` nine kinds in three views, `woods.js` parts). It builds with `scene/build.mjs` against the scenery folder of `task/fireworks-shells`.
- `lib/og/figure.js`, a draft no page uses: a figure in what it wears from a side, the front and behind, sitting or throwing.
- A working tree from `task/train-11` on the branch `task/fire-slant`, with nothing written in it yet.

## What the present stage's contract is

`games/fire.js` talks to `games/fire-scene.js` only through `createWood(canvas, { reduced })`, which returns `resize, step(dt, logs, creatures), draw(state, { lightAt, done, mood }), place(c), gnatPlaces(c), scatter(c, late), pop, lost, flare`, and the getters `size, fire, keeper, sparks`. A creature's word is not drawn on the canvas: `fire.js` lays it over as text at `place(c)`. A new stage with the same contract replaces the old one without touching the rules.

`place(c)` is the fire's middle plus `(cos, sin)` of the creature's angle times an ellipse that nearly fills the stage. That is already the slanting ground. So:

- **Keep `place` exactly as it is**, so the plates, the gnats' letters and the checks on words hold.
- **Creatures come straight in from every angle.** The sketch's pool, bank and stones stand in their way. In the game the middle ellipse must be open ground, and the pool, the bank in two wings, the old stones, the tent and the great trees stand in the corners and round the outside of the ellipse. Lay them out in the ellipse's own units, so one layout serves a wide screen and a phone.
- The ring of light changes with the game (`lightAt`), and a creature is lit when its `p` is inside it. Paint the kept picture lit to the whole ellipse and darken outside the ring with a sheet the browser lays, sized by the ring.
- Dawn pales the ground over the last wave: a second sheet.
- The keeper's four moods (calm, worried, dawn, tired) are faces of the picture; pass the face to the figure.

## How a page gets the player's own gorilla

`getActive()` from `profiles.js`; `shownPicture(profile)` from `social/my-picture.js`, parsed by `parsePicture`; `ownWorn(profile)` from `social/worn.js`; `loadDepotItems(worn)` then `outfitSvgLoaded` from `og/outfit-lazy.js`, passed to `figureSvgWith`. `lib/og` is served as `assets/js/og`. A picture that is not a mark, a child's place, or Show what I wear off gives the plain gorilla.

## What the gate pins that must change in the same commit

In `scripts/check-keep-the-fire.mjs` (45 checks): "five stage colors, each 3 to 1 or better" (and `docs/rules.md`); "no sparks and no gorilla" with motion off (the keeper now stands still and does not vanish); add a limit on painting the kept picture. The rules checks are not touched. `wood.keeper` and `wood.sparks` are read by the gate.

## Still owed after steps 1 and 2

A gate for the figure (every Supply Depot item in every view); the three new fires; the start screen's choices; Tonight and the watch; the boards; then the river and the snow; the other twelve creatures.

## December 24, 2026: where it stands now

Shipped on the trains, by the coordinating session:

- **Release 826** (train-13): the clearing in the slanting view, the five present kinds in three views, the player's own gorilla, the figure's gate. Steps 1 and 2, with the mends asked for on review (no bank; a fall over rock; the Elder known at a glance; words above the Elder).
- **Release 846** (train-14): four fires as looks only, chosen by picture keys on the start screen, the chosen one's name beneath. The page's calm ceilings rose by four controls and one word, recorded in `plans/quiet.md`.

Files in the site now: `games/fire-stage.js` (the kept picture and a frame; `FIRES`), `games/fire-figures.js` (moth, beetle, boar, gnats, Elder), `games/fire-figures-more.js` (fox, wolf, hedgehog, toad; nothing imports it yet), `games/scenery/light.js`, `kit.js`, `woods.js`, `lib/og/figure.js` with `scripts/check-figure.mjs`.

The working tree for the build is a git worktree on a branch from the newest train. Each step so far has gone: branch from the train, build, `npm run release-check -- --only=<the gates the change touches>` (it builds both sites; the accounts build is at `.cache/release-check/accounts/_site`), push the branch, send the commit to the coordinating session, which joins it and numbers the release. A What's new entry is written with `release: tba`; the changelog gate fails on that until it is numbered.

## Step 4, not started: Tonight and the watch

Branch `task/fire-tonight` from `task/train-14` exists with nothing in it.

What I learned reading `games/fire-rules.js`: `night()` is one closed function that takes `long` and reads its waves from `NIGHTS` and its kinds from `KINDS`. There is no way to give it other waves or kinds without editing it. So step 4 does edit that file, and the rule to hold is narrower than "untouched": **with the arguments the three present ways pass, `night()` must behave exactly as before.** The gate's scripted nights (parts 3 to 5 of `check-keep-the-fire.mjs`) are the proof; they must pass unchanged.

The plan I would follow:

1. Give `night()` optional arguments whose defaults are today's behaviour: a plan of waves (levels and Elder waves), extra kinds, and an endless flag (after the last level the waves go on, each a little harder, until the fire is out).
2. The four new kinds enter as plain kinds first (letters and speed only), in a table of their own beside `KINDS`. Their tricks from section 28 of the plan wait.
3. **Tonight:** a Short night's shape with the new kinds, its chances drawn from the date, so everyone meets the same night. Check that the word picker takes the same seeded chance.
4. **The watch:** endless.
5. Two more modes in `src/_data/games.js` (`fire-tonight`, `fire-watch`), saved on the device by the shell like any mode. `fire.js` imports `fire-figures-more.js` only for these two.
6. The choice of word list, for these two only.
7. The gate gains scripted nights for both, to hold that a typist at the pace sees dawn in Tonight about as often as in a Short night.

Known costs to raise with the coordinating session before building the start screen: two more mode tabs add two controls and about three words to a page whose calm ceilings were just raised; `check-games.mjs` and `check-games-more.mjs` name this game's modes and must gain the two.

## Owed to other sessions, after step 4

`lib/og/figure.js`: a pulling pose from the side (`pose: "pull"`, a `lean` in degrees, points for hands and feet) and a side body in each character's own fur, for Tug of War. The bout session's own drawing is in `art/bout/tug-stage.js`, `puller()`; take its proportions.
