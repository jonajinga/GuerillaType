# Handoff: the sky games' new stages (December 24, 2026)

Branch `task/art-sky`, from `task/train-13`. The brief is `plans/games-art.md`. Step 2, the playable trial, is done; step 3, the owner's play, is next. Nothing is in the site.

## What is here

- `art/trials/sky/`: both games on new stages, with the live rules files, their sounds, and a page that plays today's games beside them. `node art/trials/sky/build.mjs` writes it to `.cache/sky-trial/index.html`.
- `guard-stage.js` and `stars-stage.js` know no rule. Each game file has the shape of the live one (`create(api, mode)`), so building in is a move and not a rewrite.
- The scenery's `parts.js` is read from `task/fireworks-shells` while it is not on this branch. `kit.js` and `light.js` are used as they are; no shared file was changed.

## Learned

- Recoil at 16 keys a second is a flicker. Each shot throws the ship less the sooner it follows the last.
- A backdrop that leans must follow slowly, or bright rings flash behind the ship.
- Without a graphics chip the paint is the cost, not the script. Kept pictures are laid point for point, and light is laid only where it lands.
- Measure speed in a late wave with a long streak. The first wave alone passed when the game did not.

## Not done

What the player wears, the screen reader's check, Star Shooter's other places, a listen to the sounds by a person, a real phone, and the gates (nothing is in the site to check). Several players in Guard: the stage takes any list of words, but it draws one launcher.
