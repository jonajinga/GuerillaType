# WQ10 phases 4 and 5: one grid, and the page behind ?iso=1 (the brief)

Written December 7, 2026. The decisions at the end were taken under the owner's standing word.

## Phase 4: `src/assets/js/quarters/iso/grid.js`

**Pattern.** A roving-tabindex group of buttons, as in the Stats month calendar (`stats/viz-month.js`) and `stats/viz-contribution.js` `wireDayKeys`.
- Not `role=grid`: the room has no rows or columns to announce.
- Not `application`: it would turn off browse mode.

**Exports.**
- `mountGrid(host, house, { labelOf, opensOf, mode, framed, onRoom })` returns `{ svg, at, focusPlace, frame, destroy }`.
- `describeHouse(house, { lead, roomName })`.
- `gridMarkup` (for the node test).
- `GRID_CSS`.

**Markup.** The `<svg>` carries:
- `class="hs t-<time> m-<mode> hgrid quarters-house__svg"`, `role="group"`, `aria-label="Inside the <step name>"`, `aria-describedby="quarters-describe"`, `data-quarters-grid` and `data-calm-grid`.

Inside it, in this order:
1. A `<style>` holding the house's CSS and `GRID_CSS`.
2. The drawing, `aria-hidden`.
3. `<g class="hgrid__hits">`, with one `<path class="hgrid__hit">` for each of `house.hits`, in their order. Each path has:
   - `role="button"`, and `tabindex` 0 on the current one and -1 on the rest;
   - `aria-label`, exactly today's spot label (`<place name>: <value>`);
   - `aria-haspopup="dialog"`, `data-place`, `data-opens` and `data-room`;
   - a `.hgrid__dot` at its center.

**`GRID_CSS`.**
- A hit is transparent and takes the pointer.
- `:focus-visible` gives a stroke of `var(--focus)`, 3 px wide, with a non-scaling stroke.
- `.qscene.is-bare .hgrid__dot` is hidden, so Hide spots works. The focused hit's dot still shows.

**Keys.**

| Key | Moves to |
|---|---|
| Right, Left | Next or previous in reading order; stays put at the ends. |
| Down, Up | The nearest hit below or above in the same room, by the lowest `dy + 2*abs(dx)`; else next or previous. |
| Home, End | The first or last place in the room. |
| Ctrl+Home, Ctrl+End | The first or last place in the house. |
| PageDown, PageUp | The first place of the next or previous room. |

- Enter and Space dispatch a bubbling click, so the page's own click handler opens the place's sheet exactly as a spot does.
- Escape bubbles, as today.
- A click on a hit also moves the stop.
- The stop is remembered by `data-place` across redraws.

**Rooms.** One menu button in the scene bar, "Room: <name>", built with `util/menu-button.js`. It lists Whole house and then each room.
- Choosing a room tweens the camera with `tweenFrame` and moves the stop to that room's first hit.
- Moving the stop into another room by key reframes the camera, when it is framed on a room.
- The frames come from `roomFrames(step, view, 32, 1.6)`.
- The page opens framed on the desk's room.

**Describe the room.**
- A button with `aria-expanded` shows `<p id="quarters-describe" class="qscene__describe" hidden>`.
- The text opens with today's `roomLabel` sentence.
- It then has one sentence for each room, from `house.hits` grouped by room, through `labelOf`.
- At dusk and night with the lamp on, it adds "The desk lamp is lit."
- It comes from the places, so a thing not drawn in this view is still named.

**The calm gate counts a grid once.** The change is in `scripts/lib/calm/measure.mjs`, `measureInPage`.
- A container marked `[data-calm-grid]` counts once when all of these hold:
  - its role is `group` or `grid`;
  - it has a name;
  - it has at least two members;
  - exactly one member is in the Tab order.
- A marked container that fails these rules counts every member, and is listed in `badGrids`. `check-calm.mjs` `judge()` fails any task with a bad grid.
- `scripts/lib/calm/fixture.mjs` gains one good grid (counted once) and one bad one (counted twice, one bad grid), and its EXPECT values are recounted.
- No page outside the new view changes. `npm run calm` in both builds shows no ceiling over and no new "under its ceiling" note.

## Phase 5: the page behind `?iso=1`

**`pages/quarters-page.js`.**
- `ISO` is read from the address.
  - `loadIso()` imports `iso/house.js`, `iso/grid.js` and `iso/camera.js` dynamically, only when `ISO` is set.
  - With `ISO`, `drawRoom` returns `drawHouse(...)`, which calls `buildHouse` with `Math.max(1, step)`, the clock, the mode (the luminance test of `sky.js`) and the room's practice state.
  - `drawHouse` keeps the last drawing and draws again only when its inputs change. It mounts the grid in `[data-quarters-art]` and empties `[data-quarters-spots]`.
- `opener()` accepts a visible SVG element, so focus comes back after a sheet closes.
- The click handler records `.hgrid__hit` as the opener, as it does `.qspot`.
- With `ISO`, the scene bar gains `[data-quarters-turn-box]`. It holds:
  - Turn left and Turn right, with the Lucide icons `rotate-ccw` and `rotate-cw`, added to `util/icons.js`;
  - the Room menu;
  - Describe the room.

  A turn draws the house again in the next view. It keeps the focused place and the framed room, and leaves focus on the turn button. The box shows only inside.
- These stay untouched: `drawOutside`, `setList`, `setSpots`, `beside`, `paintSheet`, `goIn` and `goOut`, `livingSky`, and the list view.

**The default page does not change.**
- `src/you-quarters.njk` and `quarters.css` are not edited, and no iso node is made without `ISO`. A built page compared with `cmp` before and after is the same.
- Every selector the gates use keeps working: `.qspot[data-place]`, `.qspot__tag`, `[data-quarters-in]`, `[data-quarters-out]`, `[data-quarters-room]`, `[data-quarters-outside]`, `.quarters-room__svg`, `[data-quarters-spots-toggle]`, `[data-quarters-listview]`, `[data-quarters-list]`, `[data-quarters-places]`, `[data-quarters-step]`, `[data-quarters-scene]`, `[data-quarters-art]`, `#quarters-sheet.is-pop`, `[data-art-frame]`, `[data-quarters-pet-open]`, `[data-quarters-first-open]` and `[data-quarters-toast]`.

**`quarters/public-room.js`.**
- `publicHouse(q, opts)` draws the house in view 0, framed whole, as `<svg class="quarters-room__svg" role="img" aria-label=...>`, with no grid and no buttons.
- The label is factored into `roomWords()`, so `publicRoom` stays the same.
- `pages/u-boot.js` uses it with `?iso=1`.

**A new gate, `scripts/check-quarters-perf.mjs`** (`npm run quarters-perf`).
- It runs in the browser and skips without `BASE_URL`, with the CPU slowed four times.
- It measures the worst-case Field headquarters with every place filled and eight trophies, at night, at 390 and 1280 px: one cold load, then five turns and two reframes.
- With `ISO` only, the page sets these performance marks: `q-house:start`, `q-house:built` and `q-house:painted`, then `q-turn:start` and `q-turn:painted`.

| Measure | Limit |
|---|---|
| Build to painted | 500 ms |
| House painted after navigation start | 2,500 ms |
| A turn, click to painted | median 200 ms, worst 300 ms |
| A reframe | at most 10 percent of frames over 33 ms |
| SVG elements | 1,600 |

Each limit is the lower of the figure above and one and a half times the first measured value. It is recorded in `notes/gate-timings.md`.

## Assertions

- **`check-quarters`, node:**
  - `describeHouse` names every open place at every step.
  - `gridMarkup` has one stop and N-1 others, in the order of the hits.
  - Every label matches its spot label.
  - `quarters-page.js` reaches `iso/` only through `import(`.
- **`check-quarters`, browser, a new section K** on `/you/quarters/?iso=1#inside` at 390 and 1280 px, light and dark:
  - the grid is there, with no spots and one Tab stop;
  - Tab order runs grid, then the turn buttons;
  - the keys work as above;
  - Enter on the desk opens the sheet, and Escape gives focus back to the desk's hit;
  - the focus ring is at least 2 px;
  - each hit is at least 24 by 24 px when framed;
  - a turn changes the viewBox and keeps the place;
  - the Room menu reframes the camera;
  - Describe opens, with today's sentence first;
  - List view and Hide spots work;
  - nothing moves under reduced motion;
  - the default page requests nothing under `/quarters/iso/`.
- **`check-screen-reader`, a new section Q:**
  - the group is named "Inside the ..." and has a description;
  - the Desk button has `aria-haspopup=dialog`;
  - every hit is a named button, and the drawing is hidden from readers;
  - Describe has `aria-expanded`;
  - the turn buttons are named.
- **`check-public-profile`:** with `?iso=1`, the room is an `img` with the same label, and has nothing focusable.
- **`check-calm`:**
  - the fixture's two grids;
  - a non-final task `you-quarters-iso` in both builds, whose first screen holds at most 15 controls.

## Decisions (standing word)

1. The grid follows the house. At the Tent it holds only the open places, and List view still lists every place.
2. Wallpaper and flooring are places in the grid.
3. The room opens framed on one room. A hit is at least 24 by 24 px (WCAG 2.5.8); no 44 px rule applies to a grid's members.
4. Dimming the rooms not in focus comes in phase 7, once house.js marks its rooms. Phase 5 frames only.
5. The keyboard and the pet are places without drawings until their pieces are copied.
6. `drawHouse` draws again only when its inputs change, since the sky and a resize ask it to paint often.
7. The view a person turns to is not remembered until the release.
8. Visitors to a public page get no turn buttons.
