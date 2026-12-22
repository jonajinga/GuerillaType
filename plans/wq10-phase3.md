# WQ10 phase 3: the house for a person (the brief)

Written December 7, 2026 from a reading of `art/quarters/iso/scene-hq/` (branch `art/quarters-wave`) and today's room. The decisions at the end were taken under the owner's standing word of December 6, 2026.

## What shapes it

- scene-hq draws through `scene/lib.mjs`, `props`, `figures`, `inside` and `stand-ins`, which the site does not copy. The house therefore draws with the site kit's own `render()` (`iso/art/kit.js`).
- Inner walls are always cut to a sill. Standing walls by view: 0 keeps N and W, 1 S and W, 2 S and E, 3 N and E. Three rooms have no standing wall in one view: the main room at Field headquarters in view 1, and the study in view 2 at the Lodge and Field headquarters.
- The Tent opens desk, floor, light, pet and flooring; the rest open at the Hut, the keyboard at the Bungalow (`PLACE_FROM`).
- The shell costs about 230 elements at the Hut and 714 at Field headquarters; a thing 20 to 130.

## Files

**`src/assets/js/quarters/iso/house.js`**, pure, no DOM:

    buildHouse({ kind, step, places, state, view, time, mode, S = 32, focus = null, art = null, pet = null, keyboard = null, pre = "h" }, mods = {})
    -> { svg, body, defs, viewBox, rooms: [{ id, name, frame }], hits, things: [{ place, id, room, bb, anchor }], elements, bytes }

`hits` is one entry for each place open at the step, in reading order (room, then screen y, then x): `{ place, room, thing, x, y, w, h, pts }` in viewBox units; an empty place gives its anchor's box. `mods.keyboards` and `mods.pets` are loaded by the caller; until then their places have only their hit areas. It also exports `ANCHORS`, `roomsOf(step)` (the Tent is one room, 0..4 by 0..4), `ELEMENT_BUDGET = 1600` and `STATE_CSS` (`t-day`, `t-dusk`, `t-night`; light pools hidden by day).

**`src/assets/js/quarters/iso/camera.js`**: `project`, `unproject` (hq-lib's `proj` and `unproj`, origin by step), `turn(view, ±1)`, `houseFrame(step, view, S)` (a viewBox from the room corners, the same empty or full), `roomFrames(step, view, S, aspect)`, `standingAt`, `exposed`, `cutDown` (`CUT_Z = 0.46`), `screenBox`, `tweenFrame` (650 ms, at once with reduced motion).

## Where each place stands (starting suggestions)

World units, x east, y south. A thing on a wall has a pair of anchors `[room, side, a0, z]` on opposite walls and hangs on the one that stands in the view. A place may list further anchors (as built in `ANCHORS`): the thing takes the first anchor, newest step first and then in the order listed, whose wall stands in this view and has a free span that no standing wall in front hides by more than 3 percent. Every catalog thing is drawn in at least three of the four views at every step; the test lists any that are not.

| Place | Tent | Hut | Bungalow | Lodge | Field HQ |
|---|---|---|---|---|---|
| desk | on the crate, (1.4, 1.4) | main, `HERO.desk` at (1.3, 0.1), its own lamp, keyboard and thing off; the thing at `DESK_SPOTS.thing` | same | same | same |
| keyboard | none | none | `DESK_SPOTS.keyboard` | same | same |
| light | wall kind under the ridge (2, 2), z 2.2; desk kind on the desk | wall kind main N/S, a0 1.7, z 2.35; desk kind at `DESK_SPOTS.book` | same | same | same, then the hall (W, E, S, N), the workshop (W, E) and the study when the main room has no free span |
| shelf | none | main N/S, a0 0.2 | same | same | trophy hall W/E/S/N, then main N/S, then the study (N, W, S, E) |
| wall | none | main N/S, a0 3.35 | same (the study as a second room from the Lodge) | same | workshop E/W, then main N/S, then the study, then the hall |
| art | none | bunk N/S, a0 -1.05 | same | same | same |
| window | none | bunk room's windows | same | same | same |
| library | the Tent's low bookcase | bunk, a bookcase against W | study, the bookcase at (-7.3, 0), its thing at (-5.0, 0.4) | same | same |
| floor | (0.6, 2.9) | main (0.6, 3.0) | same | same | same |
| pet | (2.6, 2.9) | main (4.1, 3.2) | same | same | same |
| wallpaper, flooring | the Tent's floor | every room of the step | same | same | same |

From practice:
- The desk lamp is `SWITCH_THINGS["desk-lamp"]` at `DESK_SPOTS.lamp`, on when you typed today.
- The shelf thing's `set` holds the first three trophies, and the rest stand on a plank beside it (`cupSolid`, `medalSolid`, `plaqueSolid`).
- The books are `THINGS.bookcase` with as many shelves as `state.books` needs.
- Your picture, the calendar, the mission card, the bests and the Art frame are today's 2D drawings laid on the wall plane with `finishes.planeMatrix`.
- The window's panes take a gradient from `skyAt()`.
- From step 3 a rug lies in your band color.

## Catalog to drawing

| Catalog ids | Iso drawing |
|---|---|
| shelf-bamboo, -crate, -brass, -glass | `HERO.shelfBamboo`, `.shelfCrate`, `.shelfBrass`, `.shelfGlass` |
| lib-crate | `HERO.library` |
| lib-bookends, -ladder, -globe | `GAP_THINGS` |
| desk-mug, -typewriter, -hourglass, -pencils, -phone, -compass, -bonsai, -quill | `DESK_THINGS` |
| desk-fan, desk-radio, win-curtains | `SWITCH_THINGS` |
| wall-clock to wall-map | `WALL_THINGS` |
| win-shutters, -box, -chime, -feeder | `WINDOW_THINGS` |
| floor-* | `FLOOR_THINGS` |
| floor-stove | `SWITCH_THINGS`, through `resolve()` |
| light-* | `GAP_THINGS` |
| pet-dog, -cat, -parrot, -bowl | `HERO.petDog`, `.petCat`, `.petParrot`, `.petBowl` |
| the eight wallpapers and six floorings | `finishes` |

Not yet in the site copy:
- the pets `animal-*` and their homes `home-*` (art branch `iso/pets/`, about 26 KB gzipped, loaded lazily);
- the keyboards on the desk (see below);
- the Art place's frames (today's 2D frames on the wall plane);
- the Country flag, which stands outside.

## Reused and written fresh

- **Ported with their imports changed:**
  - house.mjs: `splitWalls`, `cutDown`, `exposed`, `cutBack`, `standingAt`, `hang`, `putC`, `footR`, `renameCls`, the floor finish for each room, and the swap of panes and holes.
  - hq-lib: `mergeParts`, `pathBox`, `countEls`, `FACE_R`, `roomAt`, `nearestRoom`.
  - paint-hq: the time classes of `STATE_CSS`, `FOCUS_CSS`, `dimFilters`.
  - build.mjs: `roomFrames`.
- **Written fresh:** placement from `places`, `ANCHORS`, the trophies, books and 2D-on-wall layers, the hit areas, each kind's finish (a stub until phase 2), and the Tent, keyboard and pet.
- **Left out for later waves:** figures, sprites, poses, the dog, walking, plans and uses, door leaves (WQ18), the outside, the yard, the Deck, the Cellar, stand-ins, and sound.

## The keyboard on the desk

`desk-keyboards.mjs` up to `deskSolids` imports only the kit, hero and `../../tokens.mjs`. On the art branch it is split into `desk-keyboards.mjs` (the core) and `desk-keyboards-scene.mjs`, with no drawing changed. The site copies the core, about 10 KB gzipped, loaded lazily. `keyboards/draw.js` gains `deskDef(id, extras, worn)`, and house.js draws `deskKit(def, { level: level(S) })` on the desk.

## The node test

The test is `scripts/check-quarters-house.mjs`, run from `check-quarters` as section A3. Elements are counted by `countEls`.

1. Every kind, step and view draws both empty and at its worst case, each at no more than 1,600 elements. The worst case is the heaviest thing in each place, eight trophies, thirty books, the lamp on, night, and the pet, keyboard and art.
2. Every catalog thing, at every step from its `PLACE_FROM` and in every view, is drawn in its suggested room, standing on its surface, inside the room.
3. A thing on a wall hangs on a standing wall, and a floor thing backed by a cut wall is cut down to `CUT_Z`.
4. No thing is covered by more than 3 percent by a wall in front of it.
5. There is one hit area for each open place, inside the viewBox, in reading order, with no two centers closer than 8 units.
6. Colors are only `var()` values. Lights are on only at dusk and night, and the light pools are hidden by day.
7. The viewBox is the same for the empty and the full house.
8. The core copy is at most 120 KB gzipped; the keyboard and pet chunks are measured on their own.

## Decisions (standing word, December 7, 2026)

1. **A room with no standing wall in a view.** At Field headquarters the shelf and the wall thing move out of the main room, as in the table. The page opens framed on one room, where the camera raises that room's far inner walls. In the whole-house view a thing that has no standing wall in that one view is not drawn, but Describe the room still names it.
2. **Pets.** `iso/pets/` is copied as a lazy chunk, loaded as the pets are today. The floor spot is the pet's spot; a pet on the desk takes the desk thing's spot; a high or low pet takes a ledge on the Art wall.
3. **Budget.** Measure first. If the house is over budget, run `mergeParts` after the render, then leave out the fixed furniture of rooms not in focus.
4. **Kinds' insides.** Until phase 2, a stub maps all thirteen kinds to the room's own materials, and the test still goes through every kind.
5. **The desk lamp.** It is on when you typed today, as now. Its pool of light shows only at dusk and night (answer 12).
6. **Wallpaper and flooring** cover every room of the step. With none chosen, the kind's own finish shows.
7. **More than three trophies** stand on a plank beside the shelf.
8. **Seasonal things** wait for phase 7.
9. **Doorways** stay 1.0 wide until the gorilla walks (WQ19).
