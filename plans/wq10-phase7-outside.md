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
- No name of a person or a business, and nothing about another product.
- Words that public-clean flags (one for a line of colour) are written as "band" or "line".
- No color emoji.
- Commit on `task/wq10-outside` with the trailer below, and do not push:
  ```
  Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
  Claude-Session: https://claude.ai/code/session_019d7yQymjyGaWybormS3JcL
  ```

## Done (phase 7b)

- Field steps with a new drawing: 3 (the Bungalow, `scene/outside.mjs`) and 5 (headquarters, `scene-hq/outside-hq.mjs`); since December 8, 2026, also 1, 2 and 4 (see "Steps 1, 2 and 4" below). A style and every other kind keep today's outside.
- `outside-sub.mjs` (the submarine's hull) is not Field and is not copied.
- The chunk is `iso/art/outside/`, loaded by `iso/outside.js` only when the outside shows one of these steps. The build shakes out what the outside does not draw. Size limits, in two groups: the nature kit at most 16 KB gzipped (13.5 now) and the rest at most 40 KB (34.5 now), where one 40 KB limit for everything did not fit.
- The living sky layer is not drawn on the new outside (it has its own day and night).
- Elements: 1,278 at step 5, under the 1,600 limit.
- The things of the Door, Roof and Yard places. All fifteen are drawn on the new outside now, at both steps (`art/quarters/iso/outside-things.mjs`, approved by the owner on December 7, 2026; `scene/outside.mjs` and `scene-hq/outside-hq.mjs` take `things`, and with none draw what they drew before, byte for byte): `door-plank`, `door-arch`, `door-beads`, `door-bell`, `roof-vane`, `roof-gorilla`, `roof-solar`, `roof-dish`, `roof-birdhouse`, `yard-firering`, `yard-mailbox`, `yard-bike`, `yard-barrel`, `yard-swing`, `yard-sign`. `yard-garden` is the garden bed the art always draws. No Door, Roof or Yard thing falls back to today's outside any more; a chosen style still does, and so would an id the art has not drawn (none now). Each placed thing keeps its place's spot (Door, Roof, Yard), which opens its sheet. Nothing in them moves, as nothing in the new outside does.
  - **Their own chunk.** `iso/art/outside/outside-things.js` (`ISO_OUTSIDE_THINGS` in `scripts/quarters-art.mjs`), 5.3 KB gzipped, limit 6,220 bytes (measured and 15 percent). The outsides import `outsideThings` from it in the art; the site copy takes it from `iso/outside-site.js`, which adds nothing until the page has fetched the chunk and handed it in, so the base chunk (34.8 KB, limit 40) never pulls the things in. The page asks for it once, only when the new outside is drawn with one of the fifteen placed; the outside is drawn at once without them and again, once, when they arrive. A failed load leaves the outside drawn without them, with no error.
  - **Thinning.** With any of them placed, spring's petals and autumn's fallen leaves are thinned to one in three (`paintOutside` in both outsides): on the fruit tree 90 petals to 30 (120 elements fewer, each petal is two), on the grass 24 to 8, and 166 fallen leaves to 56 (110 fewer). One in three, not one in two: from the counts first given for the fullest Bungalow with nothing placed (1,626 in spring, 1,605 in autumn), one in two would leave 1,607 and 1,605 with the heaviest three things. This build counts 1,570 and 1,549 in the page with nothing placed (1,579 and 1,558 with a Country flag worn), so one in two would fit today with about 40 to spare; one in three keeps room either way. The fullest of every combination of one door, one roof and one yard thing, measured by `check-quarters-house.mjs` section A5 (the page's own `draw`): the Bungalow 1,520 in spring, 1,470 in summer, 1,525 in autumn and 1,320 in winter; headquarters at most 1,223. In the page, with a Country flag worn as well, the Bungalow is 1,526 in spring and 1,531 in autumn. With nothing placed the counts are as before.
  - **Moved yard things.** At the Bungalow the tire swing stood north of the path, behind the flag's cloth. It stands at x -1.5, y 6.1 now, on the lawn west of the birch and in front of the big tree, where nothing covers it at the default view in any season. The quarters-items gate then found three more covered (more than 12 percent) and they moved too, in the art's `ANCHORS` (`YARD_BUNGALOW`, `YARD_HQ`): the signpost at the Bungalow (behind the pine and the flag) to the swing's cell; the rain barrel at the Bungalow (behind the bush at the north-east corner) to the south wall at x 2.0, its pipe to the south eave; at headquarters the swing (behind the flag's cloth) and the signpost (behind the pine) to the west lawn by the stump, x -6.6, y 7.9, clear of the way in, the path and the bell. The art branch should take these.
- **The spots apart.** At 390 px a spot's 44 px is about 4.4 floor squares of the drawing, and the doorway, the path, the flag and the garden bed lie closer than that: the Country flag's spot covered the Door's, and the way in's, the Door's and the Yard's met. Now the way in stays on the door's leaf, the Door place's spot stands on the path at its gate end and the Country flag's just past its cloth's tip (both 4.6 squares east of the way in and 4.6 apart), and the Yard's 4.6 squares west of the way in, beside the garden bed (`spotsOf` in `iso/outside.js`). Section M checks that no two spots' hit areas overlap at 390 and 1280 px at both steps, and presses the Door, Roof and Yard spots with a real pointer.
- The way in's name sits at the left of its dot, level with it, and the Country flag's name above its flag, so no dot is over any name (checked in section M).
- Time from the chunk loaded to the outside painted at 4 times slower, on a quiet machine: 237 to 288 ms at 390 px and 328 to 331 ms at 1280 px, of which drawing the markup is 183 to 274 ms, and setting it and painting 55 to 140 ms. Hidden layers are 24 to 28 elements of about 1,080, so leaving them out gains nothing.

## Done (steps 1, 2 and 4: the Tent, the Hut and the Lodge, December 8, 2026)

The owner decided on December 7, 2026 that the Tent, the Hut and the Lodge get the new drawing next. Now all five Field steps have it (`NEW_STEPS = [1, 2, 3, 4, 5]` in `iso/outside.js` and in the page).

- **One file, told the step.** `art/quarters/iso/scene/outside.mjs` takes `step` (`tent`, `hut`, `bungalow` the default, `lodge`). The house for each step is `buildRoom(step, { mode: "outside" })`. The layout of each plot is a table (`PLANS`), and the code reads it. The Bungalow's entries are the ones it always had: its output is byte for byte what it was, proved by rendering before and after for every season (5), seven sets of placed things (none, and six combinations), light and dark, day, dusk and night (210 drawings, one hash each, all equal).
- **The Tent**: a camp in a clearing. The canvas tent from the room, a patch of trodden earth, a kettle on a tripod over coals that glow from dusk, a log seat on two sides, a lantern on a post, a flag on a pole at the clearing's edge, two door poles and a lintel round the flap; the canvas glows from within from dusk. No fence, hedge, path, garden bed or chimney. There is no fire ring: the Yard place has one a person can place.
- **The Hut**: a small yard inside a low rail fence on the east and south, one lantern by the door, a fourth pine, no hedge. No chimney: a stove pipe comes with the Bungalow, as on today's flat outside, where the chimney begins at step 3.
- **The Lodge**: the plot runs further south for the workshop wing (the ground is 1.4 squares deeper). A split-rail fence, the hedge moved south, a stone path, a woodpile against the workshop's east wall with a chopping block, a stone chimney with smoke, the windows of the workshop lit at night. Its fallen leaves and petals are always thinned to one in three, so the empty Lodge in spring is 1,529 elements and in autumn 1,534 (the fullest with things placed, 1,491 in the art).
- **The things.** `ANCHORS` in `outside-things.mjs` has `hut`, `lodge` and `tent`, so all fifteen can be placed at each. The Hut and the Lodge use the Bungalow's main room, door and roof; the Lodge's swing, signpost and barrel stand on its south lawn. The Tent's roof things stand on its canvas ridge and slope (the solar panel and the dish west of the small window flap), its yard things on the open lawn south and east of the camp. The Tent's door things hang between the two door poles and under the lintel pole: the plank door and the arched door stand there, the bead curtain hangs from the lintel, and the bell hangs on the canvas beside the south pole.
- **The spots.** `spotsOf` in `iso/outside.js` takes the way in from the flap at the Tent and the Hut's roof place from the bunk room's wing; the Tent's flag pole stands where the Country flag's spot already is, and its Yard spot is on the lawn south of the tent.
- **Size.** The Field chunk is 37.1 KB gzipped (it was 34.8), under its 40 KB limit; the nature kit 13.5 KB, the things 5.5 KB.
- **The board**: `art/quarters/iso/outsides-field-steps-board.{mjs,html,png}` draws the five steps in summer by day, autumn at dusk, winter at night and summer on the dark page, empty and with a door, a roof and a yard thing placed, and each of the fifteen things at the Tent, the Hut and the Lodge. Headquarters is drawn from the site's copy, which stands in for the figures module the art folder does not hold.
- **The gates** (`check-quarters` section M, `check-quarters-house` A5, `check-quarters-items`, `check-quarters-perf`) cover steps 1 to 5. Other kinds' outsides keep today's drawing and load nothing under `/quarters/iso/`.

## Done (the Treehouse village and the Houseboat, December 8, 2026)

The owner's order of December 7, 2026: after Field, each kind's outside moves to the new isometric drawing, kind by kind, in the order the boards were drawn. This release is the first two, the Treehouse village (`tree`) and the Houseboat (`boat`), at all five steps (design batch D17, approved on December 5). Every other kind keeps today's outside, and a person who chose a style for a step keeps today's outside at that step, as with Field.

- **The art.** `art/quarters/iso/outside-tree.mjs` and `outside-boat.mjs` (from `art/quarters-d21`, adjusted to this kit), over a shared `outside-17-lib.mjs` (the build context, the lathe, panels, windows and doors, lamps, and `renderQ`, which swaps the drawn things in and adds the night light). `outsides-17-board.mjs` draws every step (the board's PNG and HTML are made on demand and kept out of the repository) and `outside-17-check.mjs` checks every step, view, time, season and thing: well formed, steady, no depth-order loop, under the element budget.
- **Night.** Windows and lanterns are lit warm, with a soft pool under each lamp (the `pool` ellipses; none by day). The water and the sky read at night in both themes. Dusk gets the same lamps at three quarters.
- **Places.** Door, Roof, Yard, the way in and the Country flag are spots from the drawing's own geometry (`placesOf` in each module, handed on as `geo.spots`), and the scaffolding for the next step is drawn beside the plot. Chosen so that at 390 px no two 44 px hit areas meet (the art is small in the 8:5 stage, so each place was searched for, not guessed; the least separation is 45 px at a 350 px stage):
  - Treehouse village: the way in is a rope ladder's foot, and the second hut's door at Two trees. The Door place is the gate at the head of the ladder at the Platform, the hut's door after that, and the lookout's door at the Treetop village. The Roof place is the post at the Platform and the hut's ridge after that. The Yard is the ground south of the huts. The Country flag flies from the deck's pole (north-east corner until the cabin is built, then the south-east corner) and from the lookout's roof at the Treetop village.
  - Houseboat: the way in is the shelter's flap, then the doors. The Door place is the bow, where the boat is made fast. The Roof place is the ridge or the flat roof. The Yard is the pier along the south side.
- **Seasons.** The trees' leaves change (spring blossom and moss, summer green, autumn pumpkin and red, winter pine with snow on the ground, thatch and ferns). The Houseboat has the one look all year: water, hull and cabins do not change.
- **The fifteen things.** `ISO_ANCHORS` in `outside-things.mjs` has an entry for each of the ten steps, so each of the fifteen stands uncovered at view 0:
  - At the Platform the door things hang in a gate (two posts and a lintel at the ladder's head) and the roof things stand on a post, both drawn only when one is placed. After that the door things use the hut's door (at the Treetop village, the lookout's door), cut as a doorway while a thing is placed, and the roof things stand on the hut's ridge and slope.
  - On the Houseboat the door things hang at the shelter's flap or the cabin's door, the roof things on the canvas ridge, the shanty's roof or the cabin's ridge (a flat roof at the Riverboat), and the yard things stand on a short pier along the south side of the hull, drawn only when a yard thing is placed (the Yard place's things need somewhere to stand on the water).
  - The yard things stand at one place at every step of a kind, so the Yard's spot sits on them.
  - The Country flag cloth flies where the kind's pole stands.
- **Chunks.** The Treehouse village's module is 4,435 bytes gzipped (limit 5,101), the Houseboat's 5,067 (limit 5,828), the shared part 5,561 (limit 6,400); each kind's own chunk loads only when that kind's outside shows, over the shared one, and a failed load of any leaves today's outside. The things' chunk grew from 5,409 to 7,846 bytes (limit 9,023, at most 12 KB).
- **Gates.** `check-quarters` section M2 (each kind at five steps and both widths: named, spots, 44 px, no two hit areas meeting, no dot over a name, the budget of 1,600 elements, night in both themes, four seasons, the fifteen things, the fullest, a chosen style, failed loads) and its living-sky and today's-outside tests, which moved from the Treehouse village to the Mountain cabin; `check-quarters-items` (every thing at every step of every kind, uncovered, now waits for the tree's and the boat's things); `check-quarters-perf` (the fifth step of each kind, empty and fullest, at night, slowed four times).

### The Treehouse village and the Houseboat: how it ended (December 8, 2026)

- **Drawn.** Both kinds at all five steps, in the four views, by day, dusk and night (lit windows and lamps with a soft pool of light), and the trees in four seasons. The art is `art/quarters/iso/outside-tree.mjs`, `outside-boat.mjs` and `outside-17-lib.mjs`; the board is made on demand by `outsides-17-board.mjs` (its HTML and PNG stay out of the repository). `outside-17-check.mjs` passes for every step, view, time, season and thing.
- **Chunks (gzipped, limit in brackets).** The Treehouse village 4,601 bytes (5,101), the Houseboat 5,069 (5,828), the shared part 5,561 (6,400), Field's outside 37.1 KB (40), the nature kit 13.5 KB (16), the things 7.8 KB (8.8 KB, 9,023 bytes). Each kind's chunk loads only when that kind's outside shows.
- **Elements, worst case in the page** (step 5, spring, night, a door, a roof and a yard thing placed): the Treehouse village 1,023 empty 789; the Houseboat 534 (empty 287). The art alone, worst of every step, season and time: 989 and 366. The limit is 1,600. From the chunk loaded to painted, slowed four times: about 150 to 190 ms at both widths, under the 500 ms limit.
- **The Platform's roof place.** The post for the roof things stood at the deck's front, behind the rails, and covered them. It now stands at the deck's back (x 4.2, y 5.8), and the things stand on its top, at the post's own height.
- **The Houseboat's swing and sign** are kept on the pier's boards at every step.
- **A build fault found on the way.** The step that drops unused code from the outsides took an apostrophe in a comment for the start of a string, lost a helper, and the things' chunk failed to load on the built site (the page then silently drew no things). Comments are now left out before it reads names.
- **Decisions.** The roof post's place was chosen by drawing all five roof things at it; the yard thing clamp keeps each on the pier rather than moving the yard's spot; no calm ceiling was raised.

### The Mountain cabin and the Desert outpost (December 8, 2026)

The owner's order of December 7, 2026: the next two kinds, `mountain` and `desert`, at all five steps, as the Treehouse village and the Houseboat were done.

- **The art.** `art/quarters/iso/outside-mountain.mjs` and `outside-desert.mjs` (from `art/quarters-d21`, put on this kit), over the same `outside-17-lib.mjs` and a small second shared part, `outside-18-lib.mjs`, which both of them use (the lathe, panels, lit windows and doors, the palm, the pole and pennant). `outsides-18-check.mjs` measures every step and view, by day and night, with the fullest and each of the fifteen things; `outsides-18-board.mjs` makes the board on demand and it is not committed.
- **Night.** Windows and lanterns are lit warm, with a soft pool under each lamp and under the fire ring; none by day. Added to the drawing: lanterns at the lean-to, the hut and the cabin, a lamp at the tent, the house and the gate, lit slits in the fort's towers.
- **Places.** Door, Roof, Yard, the way in and the Country flag are spots from the drawing's own geometry. At 390 px the art is small, so several stand where they clear each other and not at the thing itself: the Door spot of the Desert outpost's later steps is on open sand beside the house, and the Country flag stands on a pole of its own in the sand (the pennants on the roofs and the gatehouse are drawn but are not the spot). No two 44 px hit areas meet at any step.
- **Seasons.** Neither drawing has seasons: the snow stays on the Mountain cabin and the sand on the outpost all year, so the page draws the default look in every season.
- **The fifteen things.** `ISO_ANCHORS` has an entry for each of the ten steps. Door things hang in a gate at the lean-to, at the hut's, the cabin's and the house's doorways and at the tent's flap; roof things stand on the flat roofs or the hut's ridge; the yard things stand on the open ground in front.
- **Chunks (gzipped, limit in brackets).** The Mountain cabin 5,577 bytes (6,420), the Desert outpost 4,896 (5,630), their shared part 3,230 (3,715), the things 8.2 KB (9,700 bytes). Each limit is the measured size plus 15 percent.
- **A fault found on the way.** The page kept one drawing per kind and so showed the first step's art at every step; it now keeps each step's own.
- **Gates.** `check-quarters` (section M2 and the chunk checks) and `check-quarters-items` and `check-quarters-perf` take the two kinds. The living-sky checks and the "another kind keeps today's outside" checks moved to the Lighthouse, which keeps today's drawing.
