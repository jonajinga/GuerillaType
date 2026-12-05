# Field headquarters: a working scene of the whole upgraded house

The owner asked for "a new working scene with larger upgraded quarters so we can examine how that would work."
This folder builds the hq step (`room.mjs` STEPS, id `hq`) as one scene: five rooms furnished, a live page, a view from
outside, and a check. Nothing outside this folder was edited.

## How to run

    node art/quarters/iso/scene-hq/build.mjs      # writes stills/*.svg (4 views x light/dark x day/dusk/night, outside) and scene-hq.html
    node art/quarters/iso/scene-hq/check.mjs      # rebuilds the page and runs the checks in Chromium (/opt/pw-browsers/chromium)

Open `scene-hq.html` in a browser. It is one self-contained file (about 3 MB: four drawings of the house).

## What is on the page

- Where: Inside or Outside.
- View: four quarter turns. The near walls drop to a low sill and change with the view; the stool and the computer are
  solved again for each view (see Weak).
- Rooms: Main room, Bunk room, Study, Workshop, Trophy hall. The gorilla walks on all fours through the doorways (a grid
  search around furniture, `route.mjs`) and does the room's thing: types at the desk, sleeps on the bed (seated pose),
  reads in the armchair (`POSES.read`), works at the bench (hand to the bench top), looks at the cases. The dog follows
  about a second behind and lies down near it (in its bed when the gorilla is at the desk).
- Lights: one switch per room, worked by the gorilla walking to it and reaching (as `scene/switches.mjs`). A second
  press finishes at once.
- Focus: "Show one room" dims every room but the gorilla's; "Show the whole house" restores them.
- Time: Day, Dusk, Night, with a cross-fade. At dusk and night lit rooms glow and unlit rooms are dark; the windows of
  a lit room are lit from outside too.
- Page: Mute, Reduce motion (everything immediate), Dark page. Sound starts only after a press.

## Files

| file | what it is |
| --- | --- |
| `room-hq.mjs` | copy of `../room.mjs` with its imports fixed and the five doorways widened (see For the kit) |
| `hq-lib.mjs` | rooms and their finishes, doorways, projection, a thing drawer where glass is clear |
| `stand-ins.mjs` | the things the kit lacks (below) |
| `house.mjs` | builds one view: shell, finishes per room, every thing placed, the seat solved, targets, lights, obstacles |
| `paint-hq.mjs` | paints a built view as one SVG body with the state classes; returns the element count |
| `figures-hq.mjs`, `sprites.mjs` | poses at the room's scale, anchored on the floor; the moving gorilla and dog |
| `plan.mjs` | per view: where each room's task and each switch is done, the dog's places, the reach poses |
| `route.mjs` | the walking search; pasted into the page and imported by the check, so both run the same code |
| `outside-hq.mjs` | copy of `../scene/outside.mjs` with the hq house, chimney, six windows and the yard moved clear of the wings |
| `live.js`, `build.mjs` | the page's script, and the generator for stills and `scene-hq.html` |
| `check.mjs` | the checks |

## Stand-ins (drawn here because the kit has no such thing)

lantern (dark and lit parts, `on-<room>` / `off-<room>`), switch post (the hall's switch), pegboard rack with tools,
shelf of jars, side table, globe, pedestal with a cup (uses the kit's cup), flag stand, freestanding display case
(glass on every side, two shelves of cups). The study map and the workshop's finishes are the kit's own.

## Element count and time

Inside view: 2,453 SVG elements in the page (view 0; the others are 2,387 to 2,404 plus the same sprites), which is about
850 over the 1,600 budget. First draw: 60 ms after the page started in headless Chromium, plus about 150 ms in node
to build all four views. Where they go (view 0): things 1,805, walls 270, finishes and defs 134, rugs 88, shadows 53.
The kit draws each solid as an outline path plus a path for each face (a stool is 121 elements, the jar shelf 122, the
display cases 66 each). What would bring it under 1,600: merge the faces of a solid that share a fill into one path
(about 40 percent of "things"), and draw rooms out of focus at low detail (outline and one fill per solid, no inner
lines), which the focus option already marks with `.rm.on`. Neither is done here.

## Checks (`check.mjs`)

var() colors only; every thing grounded (floor things have a floor shadow, things on surfaces a top shadow, the two
figures carry theirs); the gorilla's ink dark in both themes and all times, with the rim light at dusk and night; a
walk between every pair of rooms, in all four views, crossing no wall and no furniture (80 walks, plus the switches and
the dog's places); depth order with the moving gorilla at every room's place and in every doorway; reduced motion
makes walks immediate; aria-pressed in step; a live walk through a doorway and a second press; no console errors.
All pass.

## Weak

- The body has no lying pose, so the gorilla sleeps in the seated pose on the mattress.
- The chair and stool: the desk's seat is solved for each view, so the stool stands in a slightly different place in each.
- Wall furniture seen from behind (the study bookcases and the workshop's shelves on a near wall) reads as a dark slab.
- The doorway from the main room to the bunk room is partly hidden by the locker in view 1 and 2.
- Element count is over budget (above). The page is 3 MB.
- Outside has a still flag and smoke (the copy keeps the scene's drawing, not its animation); no weather.
- The reach to the workshop lantern and the hall switch is long in some views.

## For the kit

- Widen the five doorways to 1.25 squares (the gorilla at 1.4 squares tall does not read through 1.0).
- A lying pose for the body (sleeping on the bed).
- A lantern with lit and dark parts, a switch post, a pegboard with tools, a shelf of jars, a side table, a globe and a
  freestanding display case as real things in `things-more.mjs`.
- `room.mjs` taking the per-room finishes (`finishScene`) and exposing the room rectangles and doorways as data.
- A `drawThing` option for clear glass in `scene/lib.mjs` (here `hq-lib.mjs` does it).
- `scene/outside.mjs` taking a step id, so the copy here can go.
