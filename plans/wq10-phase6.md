# WQ10 phase 6: the keyboard and the pets in the house

Kept out of the build. Phases: `plans/wq10-build.md`. The house: `plans/wq10-phase3.md`; the grid and `?iso=1`: `plans/wq10-phase45.md`.

## What it does

Behind `?iso=1`, the house draws the keyboard on the person's desk and the pet in its place, from the approved art (design batches D14 and D15), in all four views and both modes, by day and by night. Until now those two places showed only their hit areas. The art's code is at 118.5 KB of the 120 KB gzip limit, so the keyboards and the pets each load as a chunk of their own, only when the house shows them. The page everyone sees without `?iso=1` stays byte for byte the same.

The four weak-spot fixes from the art branch come with it: the panther (`pets/quad.mjs`), the fireplace (`things-new.mjs`), the stove (`things-switch.mjs`); the submarine's hull is an outside and waits for phase 7.

## Steps

1. **Art onto main.** From `origin/art/quarters-wave`, take into `art/quarters/iso/` on this branch only these modules, never a board, a PNG or an HTML file:
   - `things-new.mjs` and `things-switch.mjs` (the fixes);
   - `desk-keyboards.mjs` (the core; `desk-keyboards-scene.mjs` stays on the art branch);
   - `pets/birds.mjs`, `pets/coats.mjs`, `pets/homes.mjs`, `pets/index.mjs`, `pets/lib.mjs`, `pets/quad.mjs` and `pets/small.mjs` (not `pets-board.mjs` or `pets-check.mjs`).

   `kit.mjs` on both branches is already the same; check with `git diff origin/art/quarters-wave -- art/quarters/iso/kit.mjs`, which must print nothing.
2. **The site copy** (`scripts/quarters-art.mjs`):
   - Add two chunk lists beside `ISO_SOURCES`: `ISO_KEYBOARDS = ["desk-keyboards"]` and `ISO_PETS`, the seven pet files, written to `src/assets/js/quarters/iso/art/pets/`. Use the same rewriting as `isoFiles()`: comments stripped, `./x.mjs` to `./x.js`, `Buffer.byteLength` to `ByteLen`, and an error for any import the site copy lacks.
   - `desk-keyboards.mjs` imports `../../tokens.mjs`. Map it to the site's existing `../../art/art-tokens.js`. The pets import `../kit.mjs` and `../hero.mjs`; map them to `../kit.js` and `../hero.js`.
   - `--check` keeps the 120 KB limit on the core alone, and adds a limit for each chunk: the keyboards at most 16 KB gzip, the pets at most 32 KB. It prints each size. Run `node scripts/quarters-art.mjs` and commit the generated files.
3. **Two adapters**, written fresh. Each is the module the page hands to `buildHouse` as `mods.keyboards` or `mods.pets`; read the hooks at `src/assets/js/quarters/iso/house.js` lines 401 to 406 and around 494.
   - `src/assets/js/quarters/iso/keyboards.js` exports `draw({ x, y, z, view, mode, S, keyboard, ... })`. It turns the person's desk keyboard into a definition, using the same source the 2D desk uses: read how `deskMarkup` in `src/assets/js/keyboards/desk-build.js` resolves an id and the worn build's values, and reuse those functions rather than copying them. It then returns the solid from `buildKeyboard(def, ...)` (or `deskKit`), placed at x, y, z and turned for the view. With no keyboard it returns null. Partner keyboards resolve as they do in 2D, through `desk-partner.js`, with no network call of its own. The colors: `kbVars(def, mode)` must reach the svg. Find where the house collects its `vars` and add the keyboard's there, so the colors work in the light and the dark themes.
   - `src/assets/js/quarters/iso/pets.js` exports `draw({ id, at, room, view, mode, S, pet, ... })` from `pets/index.mjs` and `homes.mjs`. It maps the site's pet ids (`animal-<id>`, homes `home-<id>`; see `src/assets/js/quarters/` and the catalog for the ids) to the art's. The pose comes from what the 2D room already shows (`o.pet`, the "rp" object in quarters-page.js about line 190): sleep at night, otherwise the 2D pose. It returns null for an unknown id.
4. **The page** (`src/assets/js/pages/quarters-page.js`, `drawHouse` and `loadIso`): load `iso/keyboards.js` only when the step opens the keyboard place and the person has a desk keyboard or a build. Load `iso/pets.js` only when a pet is placed. Draw the house at once without them, and when a chunk arrives, clear `iso.cache` and draw again in the current view, keeping the grid's stop and the camera's frame. A chunk that fails to load leaves the hit area as it is today, with no error shown.
5. **Element budget.** The fullest house, every place filled with the largest keyboard (full size, an underglow, a mat, a cable and a rest) and the largest pet with its home, stays at or under 1,600 elements in every view. If it does not, the keyboard drops to a lower level of detail first; `level(S)` in `desk-keyboards.mjs` already has three. Do not raise the budget.

## Gates

- `scripts/check-quarters-house.mjs`:
  - every keyboard form, and each Unique keyboard's still, draws in all four views without throwing;
  - every pet and home id the site sells draws in all four views;
  - the worst case with both stays under 1,600;
  - a keyboard's colors are set on the svg in both modes.
- `scripts/check-quarters.mjs`, section K: with `?iso=1` and a desk keyboard and a pet placed, the page loads exactly one keyboards chunk and one pets chunk. The house shows the keyboard on the desk, with its colors set, and the pet in its place. A person with neither loads neither chunk. The default page requests nothing under `/quarters/iso/`.
- `scripts/check-quarters-perf.mjs`: the worst case gains the keyboard and the pet. Every limit holds as it is.
- `node scripts/quarters-art.mjs --check` passes with the three sizes printed.
- The release run:
  ```
  GT_CHROMIUM_PATH=/opt/pw-browsers/chromium npm run release-check -- --only=quarters,calm,screen-reader,quarters-perf,quarters-items,pets,keyboards,public-clean --ports=9300-9319 --jobs=3
  ```
  Then `git checkout -q -- workers/api/seeds`.
- The default page is unchanged. Build this branch and `origin/main`, then compare `_site/you/quarters/index.html` with the `?v=` stamps normalized.

## Rules

- No What's new and no CHANGELOG entry: nothing shows without `?iso=1`.
- Comments say what and why in plain words.
- No name of a person or a business, and nothing about another product.
- For a painted line on a hull, write "band" or "line": public-clean flags the other word.
- No color emoji.
- Commit on `task/wq10-p6` with the session's trailer. Do not push.
