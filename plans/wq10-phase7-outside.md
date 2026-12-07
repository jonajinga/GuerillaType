# WQ10 phase 7b: Field's outside in the new drawing

Kept out of the build. The phases: `plans/wq10-build.md`, phase 7, which says: "Field's outside is the new drawing, and the other kinds keep today's outside." A second branch, `task/wq10-switch`, makes the new inside the room for everyone; the two merge for the release.

## Start by finding out, then build

1. **Find out what the art covers.** Read these on `origin/art/quarters-wave`:
   - `art/quarters/iso/scene-hq/outside-hq.mjs` (Field headquarters from outside, step 5) and `NOTES.md` beside it;
   - `art/quarters/iso/scene/outside.mjs`, if it exists, and whatever draws the earlier Field steps from outside;
   - the outsides boards (`outsides-*-board.mjs`), to see which kinds and steps each draws.

   Write down in this file which Field steps (1 to 5: Tent to Field headquarters) have a new outside drawing. Field's steps with a drawing get it, and any Field step without one keeps today's outside. Every other kind keeps today's outside.
2. **The imports.** `outside-hq.mjs` imports from `../scene/` and `./`. One of these, `scene/inside.mjs`, imports `scene/figures.mjs`, which imports a folder that is not in this container and not on the site.
   - The site copy must not import `scene/inside.mjs` or `figures.mjs`. `outside-hq.mjs` takes only `MARK_STYLE` from it: give the site copy that value through a small site-side module, or through a swap in `scripts/quarters-art.mjs` (as `SITE_CODE` does for `kit.mjs`).
   - Do the same for any other import that reaches figures or Node.
   - The copy must import nothing the site does not serve. `isoFiles()` already throws on that; extend the same check to these files.
3. **Copy.**
   - Bring the needed modules from the art branch into `art/quarters/iso/` on this branch. Take modules only: no board, PNG, HTML or stills.
   - Add them to `scripts/quarters-art.mjs` as a chunk of their own, `ISO_OUTSIDE_FIELD`, written under `src/assets/js/quarters/iso/art/`, with its own gzip limit. Set the limit at the measured size plus 15 percent, at most 40 KB, and say the number in the commit.
   - The core's 120 KB limit holds as it is.
   - Run `node scripts/quarters-art.mjs` and commit the generated files.
4. **The outside on the page** (`src/assets/js/pages/quarters-page.js` `drawOutside`, about line 471).
   - For a Field step that has a new drawing, the outside is that drawing, made by a new site module, `src/assets/js/quarters/iso/outside.js`. It is loaded only when the outside shows Field at such a step, and it draws without blocking: today's outside shows first if the chunk is not yet loaded, then is replaced.
   - The things today's outside does must still work, on the new drawing:
     - the three places outside (Door, Roof and Yard), each a spot that opens its sheet;
     - the scaffolding for the next step, when there is one;
     - the label in `drawOutside` (keep its words, which are true either way);
     - day and night by the art clock, as the inside does (`artClock()`, `skyAt`);
     - light and dark themes;
     - reduced motion, with nothing moving;
     - no text cut off.
   - Take each spot's position from the drawing's own geometry, as `geo.spots` and `geo.scaffold` do today.
   - Seasons: use the art's default season unless the page already knows one.
5. **The submarine's hull** (`outside-sub.mjs`, fixed on the art branch) is not Field and is not copied now. Say so in the plan file.
6. **Element budget.** Measure the outside's element count at 390 and 1280 px, and keep it at or under 1,600, as the inside is.

## Gates

- `scripts/check-quarters.mjs` gains a section:
  - Field at each step with a new drawing shows it outside, with the three places as working spots and the scaffolding when there is a next step;
  - another kind shows today's outside and loads nothing under `/quarters/iso/` on the outside view;
  - nothing is cut off.
- `scripts/check-quarters-perf.mjs`: add the Field headquarters outside at 390 and 1280 px, measuring its first paint and its elements, with a limit of 500 ms from the chunk loaded to painted.
- `node scripts/quarters-art.mjs --check`.
- Run:
  ```
  GT_CHROMIUM_PATH=/opt/pw-browsers/chromium npm run release-check -- --only=quarters,quarters-perf,calm,screen-reader,no-cut,public-clean --ports=9360-9379 --jobs=3
  ```
  Then `git checkout -q -- workers/api/seeds`. Read the FAIL lines in each log yourself.
- Calm ceilings only go down. If the outside view's measures rise (`you-quarters.json`), report it to me rather than raising them.

## Rules

- No What's new and no CHANGELOG entry.
- Comments in plain words.
- No name of a person, business or other typing site.
- Words that public-clean flags (one for a line of colour) are written as "band" or "line".
- No color emoji.
- Commit on `task/wq10-outside` with the trailer below, and do not push:
  ```
  Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
  Claude-Session: https://claude.ai/code/session_019d7yQymjyGaWybormS3JcL
  ```

## Done (phase 7b)

- Field steps with a new drawing: 3 (the Bungalow, `scene/outside.mjs`) and 5 (headquarters, `scene-hq/outside-hq.mjs`). Steps 1, 2 and 4, a style, and every other kind keep today's outside.
- `outside-sub.mjs` (the submarine's hull) is not Field and is not copied.
- The chunk is `iso/art/outside/`, loaded by `iso/outside.js` only when the outside shows one of these steps. The build shakes out what the outside does not draw. Size limits, in two groups: the nature kit at most 16 KB gzipped (13.5 now) and the rest at most 40 KB (34.5 now), where one 40 KB limit for everything did not fit.
- The living sky layer is not drawn on the new outside (it has its own day and night).
- Elements: 1,278 at step 5, under the 1,600 limit.
- The things of the Door, Roof and Yard places. The art draws them only as objects for its rooms and boards (`things-gap.mjs`, `hero.mjs`, `things-new.mjs`); none of its outsides has an anchor for one (a roof's slope, the yard's grid, the door's leaf). Drawn on the new outside: `yard-garden` (the vegetable patch is the garden bed the art always draws). Fall back to today's outside, where each shows: `door-plank`, `door-arch`, `door-beads`, `door-bell`, `roof-vane`, `roof-gorilla`, `roof-solar`, `roof-dish`, `roof-birdhouse`, `yard-firering`, `yard-mailbox`, `yard-bike`, `yard-barrel`, `yard-swing`, `yard-sign`. A person with any of these placed at the Door, Roof or Yard sees today's outside at that step; one with none sees the new drawing. Open work for the art: outside anchors and drawings for these fifteen.
- The way in's name sits at the left of its dot, level with it, and the Country flag's name above its flag, so no dot is over any name (checked in section M).
- Time from the chunk loaded to the outside painted at 4 times slower, on a quiet machine: 237 to 288 ms at 390 px and 328 to 331 ms at 1280 px, of which drawing the markup is 183 to 274 ms, and setting it and painting 55 to 140 ms. Hidden layers are 24 to 28 elements of about 1,080, so leaving them out gains nothing.
