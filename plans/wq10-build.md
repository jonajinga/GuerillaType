# WQ10, the new view inside: how it is built

Written December 7, 2026, after the art branches were merged into one, `art/quarters-wave` (iso with the polish, things, d21, keyboards, pets and yard batches). WQ10 itself is described in `plans/wave-quarters.md`; this file is the order of work. Nothing here reaches visitors until the last phase: by the owner's answer 1 of December 5, the new view ships when the inside is whole.

## What the art branch already gives

- `art/quarters/iso/kit.mjs`: the projection, the four views, the boxes, slopes and cylinders lit by three tones, depth order, and `render()` to SVG. Plain modules with no Node imports, so the browser can run them as the site already runs `art/quarters` (copied by `scripts/quarters-art.mjs`).
- `room.mjs`: the shell at five steps (`STEPS`), with walls, sills, windows and doors; `finishes.mjs`: the eight wallpapers and six floorings as patterns.
- `things.mjs`, `hero.mjs`, `desk-things.mjs`, `floor-things.mjs`, `wall-things.mjs`, `things-more.mjs`, `things-new.mjs`, `things-switch.mjs`: all 75 things, 20 new ones and the switch states.
- `scene-hq/`: Field headquarters as a working page: the cutaway by view, the walking route, doors, lights by time of day, one room framed or the whole house, and an element budget of 1,600.
- `pets/`, the keyboards on the desk (D15), the outsides of every kind (D17 to D22) and the yard (D24, D26).

## What it does not give yet

- **Each kind's inside.** The rooms are drawn in one material. The plan asks for each kind's wall material inside (a tent's canvas, a cave's rock, a train car's panels). Phase 2 draws them as finishes on the same shell, one per kind, so no room is redrawn.
- **The person's own room.** The scene places things by hand. The live page places them from the person's places (`engine/quarters.js` `placesOf`), at the spots that stand for today's places.
- **Four weak spots** on the art board: the panther reads as a dog, the fireplace flames are small at phone size, the stove's two states differ too little, and the submarine's hull is faint at phone size. Phase 6 fixes them.

## Phases

Each phase is a commit on a `task/wq10-*` branch that merges to main without changing what visitors see, except the last.

1. **The site copy.** Main takes from the art branch only the modules the site copies and their checks (about 2 MB); the boards, their pictures and the stills (about 190 MB) stay on `art/quarters-wave`, so the site's build never clones them. `scripts/quarters-art.mjs` learns the iso kit: it copies `kit`, `room`, `finishes` and the thing modules into `src/assets/js/quarters/iso/art/`, comments taken out, and checks the size: at most 120 KB compressed for everything the inside needs, with each thing's drawing loaded only when it is placed. `check-quarters` runs `--check`, so the copy is never stale. No page imports it yet.
   Done on `task/wq10-copy`: thirteen modules, 95 KB gzipped. The art branch's `art/quarters/kit.mjs` came too: it only adds the tokens the inside paints with (`--q-cast`, `--q-wall-*`, `--q-pane` and 126 more); every token today's room uses keeps its value, checked declaration by declaration. `desk-keyboards.mjs` imports the scene's figures, so the keyboards on the desk are drawn in phase 3 from the site's own keyboard drawings. `things-check.mjs` stays on the art branch, since it needs that branch's 2D files. One comment in `floor-things.mjs` was reworded for `public-clean`; the art branch takes the same change.
2. **Each kind's inside.** One finish per kind (thirteen, the field quarters' own included) on the walls and floor, drawn on the art branch, with a board and a check, then copied.
3. **The house for a person.** `src/assets/js/quarters/iso/house.js` builds the house for a kind, a step and a set of places: the rooms that step has, joined by doorways; each place's thing at its spot in its room; the window's sky (`quarters/sky.js`); the lights by time of day. `iso/camera.js` turns it in four views and cuts the near walls. A node test draws every kind at every step in every view with every thing placed, under the element budget.
4. **One grid.** `iso/grid.js`: the room is one control with one Tab stop; the arrow keys move between places in reading order; Enter opens the place's sheet, as a spot does today; a list of the rooms moves between them; Describe the room says what stands where. `check-calm` learns to count such a grid once (the owner's word, December 5, 2026). `screen-reader` gains the grid.
5. **The page, behind a switch only gates turn on.** `quarters-page.js` draws the new view when `?iso=1` is in the address, for the gates and the progress page; visitors keep today's room. `public-room.js` the same. New gate `quarters-perf`: the first draw and a turn of the camera, at 390 and 1280 px, on a slowed browser.
6. **The weak spots** fixed on the art branch and copied, with the keyboards on the desk and the pets in their places (`plans/wq10-phase6.md`). Done on `task/wq10-p6`: the panther, the fireplace and the stove come over with their fixes (the submarine's hull is an outside and waits for phase 7). The keyboards (`iso/keyboards.js` with `iso/art/desk-keyboards.js`, 9.8 KB gzipped) and the pets (`iso/pets.js` with `iso/art/pets/`, 23.7 KB) are chunks of their own, fetched only when the house shows one; the core stays at 119.3 KB with the house and camera. Two cuts keep the fullest house under 1,600 elements at room scale: a cable's coil is left plain, and the pet's figure is drawn as one path for each shape, without the second lighting a sub-pixel step would show. Left for the release: the keyboard takes QWERTY here (the art's board has one layout), and a home that lives up on a ledge or on the desk in the 2D room stands on the floor at the pet place.
7. **Release.** The switch goes away, the new view is the room for everyone, Field's outside is the new drawing, and the other kinds keep today's outside. Gates: `quarters`, `quarters-items` (every thing at every step in four views, uncovered), `quarters-perf`, `screen-reader`, `calm` (both builds), `apple`, `public-profile` (accounts on), `no-cut`, `voice`, `changelog`.

## Before the release (found in the screenshots of phases 4 and 5, December 7, 2026; fixed the same day)

- **Framing.** Done. The kit's `render()` takes `roomOf` and wraps each room's parts in `<g class="rm" data-room>`, in the painter's order; house.js cuts the shell's long walls at the wall between two rooms (`splitShell`), so a wall that ran along two rooms no longer pokes out of a frame. `roomFrames` takes the stage's shape (`STAGE_ASPECT`, 8 by 5). The gate measures the framed room's own parts against the stage at 390 and 1280 px, in every view and for every room at Field headquarters (margin at least 4 px). The rooms out of focus fade (`FOCUS_CSS`, opacity .3, toward the page's own paper in any theme; the art scene's fixed-cream color matrix showed as a tint on a gray stage, so `dimFilters` is gone); the whole house fades none. The groups cost frames: a reframe at 1280 px has 6.4 to 8.1 percent of its frames over 33 ms where it had 3.6 to 5.3, so check-quarters-perf's limit for it is now the brief's 10 percent (`notes/gate-timings.md`).
- **Night.** Done. At dusk (half way) and night, house.js sets the dark mode's `--q-wall-*` and `--q-floor-*` on its own svg under a light theme, and the wallpaper and flooring patterns wear the dark values of the palette in a group of their own. A dark theme sets nothing. The pools were already laid at dusk and night only.
- **Calm.** Done. Describe the room is the last row of the Room menu. At 390 px the first screen holds 14 controls without accounts and 15 with them, one under today's room; `check-calm` holds the house to the room's own ceiling with no margin, and `you-quarters-iso.json` came down to the measured values.
- **The bar on a phone.** Done. At 390 px the step's name sits above the controls, then Step outside with Left and Right (named Turn left and Turn right) on one row, and the Room menu with Hide spots on the next. The rules ride with the page's own ISO styles, not `quarters.css`.

## Decisions taken under the standing word

- The art batches D1 to D24 and D26 are taken as approved: the owner accepted all recommendations on December 6, 2026, and approved the pets. The four weak spots above are fixed before release.
- The house is drawn in the browser from the copied kit, as the room is today, not from prebuilt pictures: a person's room is one of thousands of combinations, and prebuilt pictures of each would be far larger.

## The owner's answers, December 7, 2026

1. No flat room in Settings: the house is the inside, and List view stays for a list of the places.
2. Yes: the 15 door, roof and yard things the new outside has no place for (plans/wq10-phase7-outside.md) are drawn, each with its anchor on the outside, as the next art batch, before the other kinds' outsides.
3. The outsides go in the recommended order: Field's steps 1, 2 and 4 first, then kind by kind in the order the boards were drawn.
4. The December 5 boards are approved as they stand (D2, D11 to D14, D16a and D16b, D17 to D19, D21, D22, D24, D26 and the three outsides).
5. Wall art keeps switching without a fade. The owner added: "I'd like the art frame/piece to be a main centerpiece." The art place becomes the room's centerpiece: a larger frame on the main room's chief wall, seen first in the default view. A follow-up after release 335.
6. The cursor at 45 percent of the view (release 334) is right.
7. The desk's Test coins work.
