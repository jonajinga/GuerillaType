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
