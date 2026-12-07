# Field headquarters: a working scene of the whole upgraded house

The owner asked for "a new working scene with larger upgraded quarters so we can examine how that would work."
This folder builds the hq step (`room.mjs` STEPS, id `hq`) as one scene: five rooms furnished, a live page, a view from
outside, and a check. Nothing outside this folder was edited.

## How to run

    node art/quarters/iso/scene-hq/build.mjs      # writes stills/*.svg (4 views x light/dark x day/dusk/night, outside) and scene-hq.html
    node art/quarters/iso/scene-hq/check.mjs      # rebuilds the page and runs the checks in Chromium (/opt/pw-browsers/chromium)

Open `scene-hq.html` in a browser. It is one self-contained file of about 400 KB: the page, its script, and the data (four
drawings of the house, the poses, the outside) gzipped and written as base64, which the script opens with the browser's own
`DecompressionStream` before the first draw (about 60 ms). Before that change the page was 3.1 MB, and 2.5 MB with the
faces merged; the drawings themselves still total 2.2 MB of text once opened. `stills/` also holds the screenshots of the
last change: `one-room-v0-day.png`, `house-v2-night.png`, `walk-front-door-v0.png` and `-v2.png`,
`walk-doorway-main-bunk-v1.png`, `walk-doorway-study-workshop-v2.png`, `workshop-wall-v0.png` and `-v1.png`.

## What is on the page

- Where: Inside or Outside.
- View: four quarter turns. The near walls drop to a low sill and change with the view; the stool and the computer are
  solved again for each view (see Weak). Whatever stands with its back to a cut wall is cut down with it (below).
- Rooms: Main room, Bunk room, Study, Workshop, Trophy hall, and Front door. The gorilla walks on all fours through the
  doorways, on the center line, with a body (radius 0.32 floor squares, the dog 0.2), and does the room's thing: types at
  the desk, sleeps on the bed (lying, `POSES.lie`), reads in the armchair (`POSES.read`), works at the bench, looks at the
  cases, stands in the front doorway looking out. The dog follows about a second behind and lies down near it.
- Lights: one switch per room, worked by the gorilla walking to it and reaching. A second press finishes at once.
- Focus: the page opens on the gorilla's room, the camera framed on it, every other room dimmed (a filter that mixes 70
  percent of the page color in) and plain (no strokes, no shadows). "Show the whole house" zooms out in 650 ms (at once
  with Reduce motion); "Show one room" frames the gorilla's room again, and the camera follows it between rooms.
- Time: Day, Dusk, Night, with a cross-fade. At dusk and night lit rooms glow and unlit rooms are dark.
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
| `layout.mjs` | the few placements the checks move (bed, locker, bookcase, lamps, stove, case), read by `house.mjs` |
| `doors.mjs` | the door leaf: a plank hinged at one jamb, upright, swinging into its room, flush in the frame when shut |
| `doorview.mjs` | how much of each doorway's opening on the screen is covered by what stands in front of it |
| `plan.mjs` | per view: where each room's task and each switch is done, the dog's places, the reach poses |
| `route.mjs` | the walking search for a body: a plan with every wall, frame, open leaf and piece of furniture grown by the walker's radius, on a grid of 1/8, smoothed without cutting a corner, doorways crossed on the center line; pasted into the page and imported by the check, so both run the same code |
| `outside-hq.mjs` | copy of `../scene/outside.mjs` with the hq house, chimney, six windows and the yard moved clear of the wings |
| `live.js`, `build.mjs` | the page's script, and the generator for stills and `scene-hq.html` |
| `check.mjs` | the checks |

## Stand-ins (drawn here because the kit has no such thing)

lantern (dark and lit parts, `on-<room>` / `off-<room>`), switch post (the hall's switch), pegboard hung on the workshop's
west or east wall (frame, cork, hammer, saw, wrench, pliers, mallet, and a shelf of tins), shelf of jars, side table,
globe, pedestal with a cup (uses the kit's cup), flag stand, freestanding display case (glass on every side, two shelves
of cups). The study map and the workshop's finishes are the kit's own.

## Walking, doors, depth

- A walker has a body. Obstacles are plan rectangles (walls and frames from the shell, the open leaves, the furniture);
  the walker's center keeps its radius from each. What the figure sits on (stool, bed, chair) stops counting within 1.0 of
  that end of the walk, and the desk within 0.5 of the typing seat. A doorway is crossed on one straight line, square to
  the wall: the approach point, the door's center and the exit point are collinear.
- A door leaf is hinged at one jamb, stands upright, swings 90 degrees into the room it belongs to (`DOORS[].into`,
  `hinge`), and when shut lies flush in the frame. In a view where its wall is cut, the leaf is cut to 0.3 with it.
- Depth: the page sorts the figures among the things by the kit's own tests on the world boxes, a piece at a time (a run of
  low wall, a jamb, a stool). A doorway's frame (jambs, header, pane) is sorted with the things, so a figure in the doorway
  is behind the near jamb and in front of the far one. Where no place fits (a cycle between a figure and two things), the
  page puts the whole list in order again, nearest the order it has, and the figure with it.

## Element count and time

Inside view, the whole house with both figures: 1,494 / 1,434 / 1,436 / 1,465 SVG elements for views 0 to 3 (was 2,453 for
view 0; the budget is 1,600). In one-room mode (view 0, main room) 1,435 are drawn; the rest are display none. What took them
down: faces of a solid that share a fill are one path (when their boxes on the screen do not meet a part between them, so
the order cannot change); faces too small to show a tone take the base tone; runs of low wall are one group each; every
shadow of a room is one group. First draw: about 60 ms after the page started in headless Chromium, plus 200 ms in node to
build all four views. Page: 471 KB (see How to run).

## Checks (`check.mjs`)

All pass. var() colors only; every thing grounded; walkers' bodies clear (480 walks, 201,830 samples 0.02 apart, all four
views, both figures, each sample measured against obstacles built again from the shell, the furniture and the leaf polygons,
not from the router's own list); doorways crossed on the center line (592 crossings); doors hinged, upright, swinging in,
flush when shut (5 doors, 20 door views); no doorway hidden (20 doorway views, at most 3 percent of an opening covered; the
most today is 1.4); things with their back to a cut wall are cut down (10 cases, 4 views); at most 1,600 elements; page
under 1.5 MB; the sleep hook; the gorilla's ink and rim light; depth order at every sample of every walk (31,137 samples:
a box test finds a pair out of order, and the pair counts only if a picture with and without each shows the two drawings
really overlap inside the piece's own screen box); reduced motion; aria-pressed; a live walk sampled every 8 ms (through
the doorway, never in a wall, no jump); the page opens on one room framed, the zoom out animates, with Reduce motion it is
at once, the front door button ends in the doorway; each room's glow stays inside the house (at night the pixels that
change when the lights go on all lie inside a room's volume, in all four views and both page themes); no console errors.
A standing wall more than 0.8 from the figure is left out of the depth check: another room's tall wall in front of a room
behind it is the kit's own look.

## Resolved in this change

1. Walking through things: bodies, 1/8 grid, no corner cutting, center-line doorways, 200,000 samples checked.
2. Front door: hinged, upright, swings in, flush when shut, in all four views, and every other door the same.
3. Opens on one room, with a framed camera and a zoom out.
4. Budget (above).
5. Stand-ins: the pegboard on the wall with tools that read, a simpler jar shelf, the lantern, side table, globe, pedestals
   and cases kept to three tones and the line ranks.
6. Wall-backed things (two bookcases, the stove, the jar shelf) are cut to 0.46 where their back shows; the radio and the
   pipe go with their host.
7. Doorways: the bed, locker, bookcase, lamps, stove and the case in the hall were moved (`layout.mjs`); a check holds
   every doorway open in every view.
8. `POSES.lie`: the kit now defines it, so the bunk room already uses it; it falls back to the seated sleep if it is removed.
9. Glow: kept; a check proves it stays inside the house.

## Weak

- The chair and stool: the desk's seat is solved for each view, so the stool stands in a slightly different place in each.
- The lying gorilla is sheared along the bed's long side and scaled to 0.8 of the mattress (`fitLie` in live.js); the pose is
  still the body's, so the arm and hand rest on the bed's edge in some views.
- A tall standing wall of one room can cover part of the room behind it in a view; the kit draws such a wall under the
  rooms' things, and so does this page.
- The page needs `DecompressionStream` (Chrome 80, Safari 16.4, Firefox 113).
- Outside has smoke and a flag that raises and lowers (no wave); no weather.
- The reach to the workshop lantern and the hall switch is long in some views.
- The router's grid is 1/8 of a floor square, not 1/4: at 1/4 a 0.75-wide corridor was missed.

## For the kit

- Widen the five doorways to 1.25 squares.
- A lantern with lit and dark parts, a switch post, a pegboard with tools, a shelf of jars, a side table, a globe and a
  freestanding display case as real things in `things-more.mjs`.
- `room.mjs` taking the per-room finishes (`finishScene`) and exposing the room rectangles and doorways as data.
- A `drawThing` option for clear glass in `scene/lib.mjs` (here `hq-lib.mjs` does it), and one that merges faces of a solid
  that share a fill (here `mergeParts` in `hq-lib.mjs`).
- Door leaves as a kit thing (here `doors.mjs`), and a standing wall that can be cut piece by piece.
- `scene/outside.mjs` taking a step id, so the copy here can go.

## Added December 5, 2026: doors, the yard, play

The owner's decisions of December 5 (A to E), all working on the page.

**Doors.** Where a door's wall is cut in a view, no leaf is drawn and none blocks: a clean gap with the threshold and the
jamb stubs cut like the wall. The leaf stays where the wall stands (`doorInfo[id].stands`). `check.mjs` 3c fails if a leaf is
in a cut wall in any view; `physical()` and the router list leaves only for standing walls.

**The yard is a scene of its own** (`outside-hq.mjs`, `yardplan.mjs`, `live.js`): its own router (`nav` rooms and obstacles:
house walls, trunks, fence, garden bed, flagpole, stump, rocks, feeder), the same body radii. The front door opens (three
leaf frames `df0..df2`, the class `dr-N`); the gorilla walks to the door inside, the view switches, it steps out and the
door closes; the dog follows. "Go inside" is the reverse. The porch switch (a plate by the door) is a real switch, the flag
raises and lowers, the garden bed darkens after a pour (`.wetbed`), windows light by room, and a bird visits the feeder.

**Play** (`uses.mjs` maps what is in the drawing to what pressing it does, and to plain words for the live region):
- Press a floor spot, inside or in the yard: it walks to the nearest reachable point if blocked. Press a thing: it uses it
  (desk type, bed lie, armchair sit, bookcase take a book then read, window and cases look, workbench, stove and lamps their
  switch, chalkboard, bowls, dog bed, garden, flagpole, porch switch, feeder).
- The scene is one Tab stop (`#stage`). Arrow keys move the gorilla one square (a shorter step if blocked, then "Something is
  in the way."), Enter uses what it faces, and every move is announced in a polite live region (`#say`).
- Moves menu: wave, cheer, dance (dance1 and dance2 for about 3 s), stretch, sit on the floor; each returns to idle.
- Life of its own (on by default): after 20 s with no press, day: type, read, look out, water; dusk: read, play with the
  dog; night: lie on the bed. Any press takes over at once (`begin()` bumps the token every action checks).
- The dog: pet (it leans in, the tail wags), Throw the ball (and Aim the throw, then press a spot), Call the dog, Send to bed,
  Fill the bowls (the gorilla pours, the dog eats with head down, then looks pleased; no hunger), Tricks (sit, spin, high five;
  "Learned at practice milestones", no counts). Otherwise it follows a little behind, room to room and outdoors.
- Returning: a chalkboard in the main room shows "Best: 72 wpm"; "Pretend a personal best" makes the gorilla chalk a new
  number, step aside and cheer; "Take a photo" saves the view as a PNG (the SVG, with the page's style, drawn on a canvas).
- Reduced motion (the page toggle or the system setting): walks, throws and the door resolve at once; poses still change.

**New files:** `poses-hq.mjs` (wave, cheer, dance, sit on the floor, pet, throw, high five hand, watering can pours; all
poses of the body with hands moved, never an edit to it), `dogs-hq.mjs` (dog frames in the same ink and slit language: wag,
lean, eat, rise for the high five, run with the ball), `uses.mjs`, `yardplan.mjs`. `plan.mjs` also plans the chalkboard
reach and the bookcases' book reach.

**New checks** (11 and 12): yard walks clear of every obstacle (both walkers, 0.02 apart, clearance worked out from the
rectangles); depth order in the yard at every sample; every use spot reachable from every room and the yard (204 trips);
each move and trick plays and returns to idle; the ball lands on ground the dog can stand on and the dog returns it (house
and yard, thrown and aimed); bowls, bed, call, chalkboard number, porch, flag, garden, bird; the door trip both ways;
arrow keys and the live region, one Tab stop; life of its own starts after idle, fits the time of day and stops on a press;
reduced motion; the live drawing under 1,600 elements at its worst pose (house and yard); the photo is a PNG; the controls
are real buttons with aria-pressed or aria-expanded, no cut text, no dash, no emoji.

**Placements that moved to keep every doorway visible and every walk possible:** the chalkboard is a small floor board
(0.72 wide) at (2.5, 2.7); the locker is at the bed's foot; the fruit tree is at (9.3, 9.1) so it does not hide the garden;
the doorstep has an id (`doorstep`) so it is not an obstacle.

## Changed December 5, 2026 (second pass): the yard's scale, the dog, the ball, the bird, the door, the photo, the menu

- **The yard at the house's scale.** The yard is now drawn at S (56), not 30 (`OUTS = S` in `build.mjs`), so the gorilla is the same
  size on screen outside and in. The camera is a window as big as the main room's frame (636 by 487) that follows the gorilla and is
  kept inside the yard: it eases toward the gorilla each frame (at once with Reduce motion). "Show the whole yard" zooms out in
  650 ms to the whole yard padded to the same shape, "Follow the gorilla" returns (`yardCam` in `live.js`; `data-yfocus`). The fruit
  tree moved to (2.2, 8.62), by the hedge in the front lawn: at the larger scale its crown hid the gorilla at the garden, and in
  the middle of the lawn its trunk closed the corridor along the hall's front (the gorilla is 0.64 wide).
- **The watering can** is redrawn larger (2.3 times, was 1.55) as a prop, not the mascot: a blue can with a dark outline, a pale
  rose and band, and three long water streams in two frames, so it reads against the dark body. The garden spot is found so that
  the rose and the water land on the soil (`CAN_REACH` in `yardplan.mjs`). The high five reads at the new scale.
- **The dog's rest spots** (`rest` in `plan.mjs`): on the floor, 0.5 from every wall, 0.9 from every doorway, off the line between a
  room's doors, not under a thing; in the bunk room also 1.4 from the bed, so the bed does not hide it, and it lies down
  (`dogFloorLie`) near the sleeping gorilla. Before, it sat 0.3 from the bed by the study doorway and its head overlapped the cut
  wall. Check 3d2 holds every spot (24, four views).
- **The ball** lives among the things and is sorted by its floor position (its shadow's point) at every frame (`ballAt`). Check 12j3
  tries 526 ball positions (yard and four house views, on the floor and in the air) against the kit's box test: none out of order.
- **The bird** has folded wings when perched and two flight frames (up, down) that alternate while it lands and leaves, drawn at
  the yard's scale. **The door** swings in six frames (0, 18, 36, 54, 72, 90 degrees), 110 ms each.
- **The dog with the ball** shows its ball frame (`standB`, `runAb` to `runDb`) whenever it carries it, standing or running
  (`st.carry`, mapped in `setPose`; cleared when the ball is dropped or the gorilla starts something else).
- **The chalkboard stays a floor board.** A wall spot was tried again (`WALL_CHALK`, `LAYOUT.chalkTry`, check 3d3): of 38 spots on the
  four walls of the main room, 8 pass the doorway test where drawn (worst 1.4 percent; the north wall, beside the window and in
  the picture's place, and one on the east wall), but none is drawn in more than 2 of the 4 views, because a wall that is cut to a
  low sill in a view has nothing to hang a board on. A board that is missing in two views breaks "Pretend a personal best" there,
  so it stays on the floor, which is drawn in all four. (The picture over the desk has the same limit.)
- **Take a photo** uses the viewer's own save when there is one: `claude.use("downloads")` then `.save({ filename, data })` (the
  artifact runtime's documented call), or `window.claude.downloads.save({ name, filename, data })`, each inside try with a wait of
  1.5 s for `use`; otherwise, or on any failure, the plain download. Nothing throws (check 12j2, four cases). The real contract in
  this environment names the field `filename`, not `name`; the page sends both.
- **The Things menu** lists every usable thing in the gorilla's room and in the yard, by name, as real buttons (`refreshThings`;
  rebuilt when the room, view or scene changes). The scene is still one Tab stop with arrow keys and Enter. Check 12j6.

**Weak now:** the pour is three streams, not a spray, and the water does not splash on the soil; the camera eases toward the
gorilla but does not look ahead of a walk; the wall chalkboard exists only as a test stand-in; the ball in flight is a circle with
a seam (no spin); the doorway frames of the door are clipped to the opening, so in the yard a wide leaf in the last frames is
cut at the doorway edge; the dog's lying frame near a lying gorilla does not turn its head to it; the Things menu lists a
trophy case once for the three cases (by name).

## Added December 5, 2026 (third pass): the Deck and the Cellar

Two rooms the owner approved, the Deck (2,000 coins) and the Cellar (2,500 coins). Both are in the same scene, with the same walkers,
switches, Things menu and checks as the five rooms. The kit was not edited; what was wanted of it is under "For the kit" below.

**The Deck** (`deck.mjs`, `ROOMS.deck`, x -3.25 to -0.25, y 4.25 to 9.2). A platform of boards with seams, flush with the house floor, in
the courtyard notch west of the trophy hall. It is reached by the glazed door `hall-deck` in the hall's west wall (the leaf swings into
the hall and stands open at the north jamb) and by two steps down to the lawn at the south edge. Rails on the open sides are cut low on
the near sides in each view (the same `cutDown` the walls use). It holds two blue deck chairs (`deck`, `deckB`: the gorilla sits), a small
table, a telescope (`scopeLook`: the gorilla bends to the eyepiece), two potted plants and a potted pine, and two posts with a string of
six bulbs between them; the post at the east end carries the switch (`deck`, "Deck lights"). No roof. By day a sun patch lies on the
boards; at dusk and night the bulbs light, with a warm pool on the boards and a glow clipped to the deck's volume. It shows in the inside
view and in the yard view (platform, rails, chairs, posts, wire and bulbs, with the same switch class on both). The steps are a ramp:
`ground("in", x, y)` gives the smooth foot height (a ramp through the middle of each tread top) and the stepped height of the box, so
the figure walks down them leaning with the slope (`slope`).

**The Cellar** (`cellar-plan.mjs`, `cellar.mjs`). Not a sixth room of the house drawing. It is a body of its own, in the same plan
coordinates as the workshop (x -7.5 to -3.5, y 3.25 to 7.25) with its floor `CZ = 2.24` below the house floor, drawn once for each view
(`paintCellar`, 400 to 453 elements) and shown in section:
- `Show the cellar` (`data-cel`) and the `Cellar` room button switch the page to it (`setCel`). The camera lowers: the viewBox moves from
  the workshop's frame to the cellar's, shifted down by `(CZ + 0.35) * S`, while a ghost of the house fades (at once with reduced
  motion). Earth and stone walls are cut like the house walls (near walls low, far walls standing), with a low beamed ceiling suggested by
  six beams (a hint, not a ceiling).
- It holds two shelves of jars, a jar ledge (the gorilla takes a jar: `takeJar`), a wine rack, a bench, two barrels, a cask, a keg (the
  gorilla sits on it: task `cellar`), crates, a lantern on a hook on a post (the switch `cellar`, "Cellar lantern"), and a small high
  window in the south wall with a window well in the lawn outside (the lantern shows in it from the yard).
- The way down is a hatch in the workshop floor (`hatch`, a dark opening, a low frame, the first treads) and a stair of seven open treads
  along the east wall (each tread its own thing, so a walker is sorted against the tread under its feet and the ones above it). `goDown`
  walks to the hatch's lip, switches to the cellar scene and walks down; `goUp` walks back and returns to the workshop. The gorilla and the
  dog follow. Any use or room button anywhere goes down or up by itself.
- Darker than the rooms above even by day: a dim layer (`l-dark`, clipped to the cellar's hull) is on in every light, flat with the lantern
  off, lifted round the lantern when it is on. The lantern is on by day (`ON.day = ["cellar"]`) so the first look shows the room.
- Scenes are `"in"`, `"out"` and `"cel"`. The cellar's sort box for a walker is cut at the beams' underside (`CFG.cellar.beamZ`), so the
  walker on the stair is not drawn over the ceiling beams.

**Element counts and size.** House per view: 1,593, 1,528, 1,507, 1,558 (limit 1,600; before the rooms, 1,490); cellar per view: 443, 453,
400, 407; the live house at its worst pose 1,588, the yard 1,482; page 639 KB (limit 1.5 MB). To make room: all shadow paths of a room are
merged into one (`mergeShadows`), the bulbs of the strings into a few paths (`bulbSet`), the deck chair lost its crossbars, the posts their
feet, the glazed door its mullions, and the hatch and deck steps their board seams. The yard view counts 1,482 live (the check's limit is 1,600); the plan's 1,200 for the plot from outside is passed (noted under Weak).

**Checks added** (`check.mjs`, all pass): section 13 (the deck and the cellar). 13a: 32 cellar walks (stair foot to keg, jar, switch and dog
place and back, four views), 1,684 samples, the body clear of every wall and thing, the hatch not more than a third covered, the cellar
at most 500 elements. 13b: the stair and the steps are ramps (monotone, from floor to floor, leaning with the slope, flat elsewhere).
13c: depth order at every sample down the stair and across the cellar floor in four views (204 samples). 13d: the cellar view, the camera
lowers (animated, at once with reduced motion), the Cellar button, the lantern switch and its aria-pressed, taking a jar, sitting on the
keg, going up. 13e: both deck chairs, the telescope, the deck switch, the Things menu (Deck chair, Telescope, the hatch in the workshop),
workshop to deck on foot. 13f: the lantern's glow stays inside the cellar's hull (lantern off against on, 8 pixels outside). 13g: the dim
layer in both lantern states. The older checks now cover the deck as a room: doorways crossed on their center line (6 doors), no doorway
hidden (the glazed door too), bodies clear of the deck's rails, posts and chairs, depth at every sample, the glow of the deck inside its
volume, the budget, and the yard walks (the deck steps are walkable in the yard, the deck's platform is not).

**What changed for the house to fit.** The hall's display cases moved east (`LAYOUT.caseA`, `case-b`) and the bunk shelf and the plant
moved, so the new glazed door is seen in every view (at most 3 percent hidden). The yard's fruit tree moved to (4.9, 9.0) so there is a
walkway south of the deck; the deck's obstacle in the yard stops at its south rail, and the yard's house pieces for sorting give the hall
a wider west edge (`id === "hall"` in `paintOutside`), because the deck sits in the notch of the house and one box per room made a cycle
in the painter's order with a walker in the yard.

**Weak.** The cellar is only a little darker than the rooms by day in the light theme (the lantern lifts it; it reads best at dusk and
night). The camera lowering is a crossfade between two bodies, so for half a second the house and the cellar overlap. The ceiling is hinted
by beams, not drawn. The glazed door has one pane (mullions cost 6 elements). The deck chairs lost their crossbars to fit the budget and
read a little plain. The deck is mostly hidden behind the hall's corner in the front-right view when the room is not the focus. The
cellar's stair is seven boxes with bars, not a real ramp, and the lowest treads are open to the west so a walker can step off.
Walks in the cellar are tight beside the keg and the lantern post (the closest pass is 0.02 of a square). The yard view is over the plan's
1,200 elements (1,482).

**For the kit** (what would make this simpler and cheaper; none of it is needed for the scene to work):
- A `mergeShadows`-style merge for `drawThing` (many thing shadows into one path) in the kit: the scene had to do it by hand per room.
- Thing outlines that combine a group's edges into one path per material, so a chair costs 4 elements, not 8 to 16.
- A `stairs(x, y, dir, n, run, rise)` kit thing with one box per tread and carriage segments, and a matching ground function.
- `box` with a `cutTop` option for walls cut at a height in a view, so `cutDown` is not a copy in the scene.
- A `pieces` list on a thing (several sort boxes for one drawing), used by the live page's `data-bb` for L-shaped and stepped things (the
  house in the yard, the cellar stair).
- A painter's-order helper that reports cycles for a set of boxes (we wrote the check by hand in `check.mjs` 13c and in the debugging).
- A `glazedDoor` variant of `doorLeaf` with an option for the number of panes.
- A kit way to ask "what is the height of the ground here" for a scene with steps (`ground(sc, x, y)` is the page's own).

## Added December 5, 2026 (fourth pass): see through what stands in front of a figure

The owner's decision: whatever is drawn in front of the gorilla or the dog and covers part of it fades to 30 percent so the figure reads
through it (the hall corner over the deck chair, the lantern post in the cellar, an inner wall, a tree).
- **How** (`live.js`, `seeRun`): after a figure moves or changes pose, one pass a frame (`requestAnimationFrame`, none when nothing
  moves) takes the figure's drawn box (its pose's `getBBox`, measured once per pose, moved to where it stands and leaned on a stair) and
  walks the groups after the figure in its scene's `.l-things` (those are the ones in front). A group whose piece boxes (`data-bb`,
  projected and cached for the view) cover 25 percent of the figure's box takes the class `see`; one that no longer does loses it. Floors,
  rugs, standing walls and everything before the figure are never tested. Nothing is added to the drawing: no elements, no rebuild.
- **Look** (`STATE_CSS` in `paint-hq.mjs`): the children of a faded group go to opacity .3, and the group's dark outline path keeps a
  thin line at .45, so a wall still reads as a wall. 200 ms; 0 with Reduce motion or the system setting.
- **Check** (`check.mjs` 14): at every walk sample (every 25th, four views, both walkers), seat and use spot in the house, the yard walks,
  and the cellar's stair and floor, each thing after a figure whose box (worked out apart from the page, from the eight corners of each
  world box) covers more than 25 percent of the figure's box must carry `see`; nothing before a figure and nothing that does not overlap
  may; with the figures away nothing is faded; the speed, the 200 ms and reduced motion, one pass a frame.
- **Follow-up (every weak point of the first pass):**
  1. The seat or thing in use never fades (`st.using`, set in `doTask`, `visit` and before each `reachAt`; also `gafter` and `dogAfter`); check 14 now asserts it.
  2. The yard's house is split into parts by room, axis and side (`houseParts` in `outside-hq.mjs`); only solids with an outward south or east face
     are kept, and each part carries `data-fb`, a fade box apart from its sort box. The door frames swap: one frame lives in the yard's DOM and
     the other six are text in `CFG.doorFrames`, so the live yard count stays under 1,200.
  3. Low-wall runs are one group per segment (`wallChains` returns `segs`, `flushWalls` emits one group each), so a long run fades where it covers.
  4. The faded look in a dark context (cellar, night) is opacity .4 with a pale cream outline at .38, so it reads clean, not murky.
  5. The cellar by day is clearly darker than the rooms above: a deeper dim for `only-day` (`dkd`), dusk and night as they were, the lantern still lifts it.
  6. Budget: faces under 0.8 of a cell (`SMALL` in `hq-lib.mjs`, was 0.5) fold their shade into the base fill, which draws small and far
     detail more simply. The deck chairs got their crossbars back, the glazed deck door its four panes and mullions.
  7. The cellar camera lowers cleanly (ghost slide, then the cellar fades in; at once with reduced motion).
  8. The cellar ceiling is a cut plane at the beams' height: a plank slab along each far wall with joist ends, the stairwell left open.
  9. Every cellar route keeps 0.1 clear (`CELLAR_CLEAR` in `plan.mjs`, grown obstacles; check 13a measures against the true obstacles). To make room
     the bench is 0.9 wide, the keg stands at (-6.4, 4.4) and the lantern at (-5.2, 5.0) (`BENCH_AT`, `KEG_AT`, `LANTERN_AT`).
  10. The Deck, as the one-room focus, fades the hall corner that hides it (0.05 area threshold in `seeRun`).
- **Elements:** house 1,472, 1,436, 1,387, 1,445 (were 1,593, 1,528, 1,507, 1,558 before this pass); cellar 403, 408, 361, 358 (were 443, 453, 400, 407);
  yard 1,070 (was 1,371 for the static body); live worst 1,467 for the house and 1,187 for the yard (were 1,588 and 1,482).
- **Strip fix:** the first follow-up faded things that hid only a strip of a figure (the chalkboard over the typing gorilla's feet, a flag stand's box over the
  dog's corner), which read as a ghosted stool and a ghost column. The trigger is now 25 percent of the figure's box (`SEE_MIN`); check 14 fails a fade that covers
  less than 24.5 percent of every figure (it fails on the typing state with the old 10 percent).
- **Thin things:** a thing's `data-fb` is now the snug boxes of its parts (`fadeBoxes` in `hq-lib.mjs`: a lamp is a base, a pole and a shade), and a fade also needs the
  thing to cover 25 percent of the figure's drawn parts (`inkPts` in `live.js`: sample points inside the pose's smaller parts), not only of its box. The typing state in four
  views is a case in check 14 (the lamp, the chalkboard, the flag stand and the stool stay solid). The cellar move overlaps: the house leaves in .3 s and the cellar
  starts arriving at .19 s, so no frame is empty and neither is ever full while the other shows.
- **By part:** lamps, flag stands, posts, rails, pipes and the telescope (`PART_THINGS` in `hq-lib.mjs`) are drawn as one group per part (class `fp`, own `data-fb`, in the painter's
  order of the part boxes; about 75 more elements in the busiest view: house 1,545 / 1,509 / 1,460 / 1,518, live worst 1,540). A part fades from 10 percent of the figure's
  drawn parts (`SEE_PART`), the rest of the thing stays solid; a whole thing still needs 25 percent. In the view 3 typing state the lamp's shade fades, its pole and base do not
  (check 14 sets the state with `goTo("main")` and asserts this).
- **The doorway step:** the walk is timed, so a step between two samples is the walking speed times the frame's length (about 0.10 at 60 frames a second, 0.118 for a frame
  of 20 ms). Ten solo runs gave 0.100 to 0.118, so a limit of 0.12 failed now and then under load. The limit is 0.2 (one late frame); a jump is far larger.
- **Weak:** a chair the figure passes behind fades with its seat; small faces lose their light and dark sides, so far detail is a little flatter.

## Timing on a slow browser (December 5, 2026; method and every number in `timing-2026-12-05.md`)

CPU throttled 4x and 6x through CDP, 390 by 844 and 1280 by 900, median of three, `timing.mjs`. Before is cb58c7ea9, after is the commit that adds this table. Time in ms; frames over 18 ms in percent.

| measure | 4x 390 before / after | 4x 1280 before / after | 6x 390 before / after | 6x 1280 before / after |
|---|---|---|---|---|
| first draw ms | 325 / 354 | 355 / 342 | 522 / 532 | 481 / 510 |
| switch view ms | 71 / 72 | 88 / 87 | 117 / 117 | 111 / 127 |
| switch room ms | 33 / 27 | 39 / 40 | 55 / 60 | 56 / 48 |
| whole house ms | 26 / 29 | 33 / 32 | 40 / 65 | 39 / 28 |
| go outside ms | 40 / 43 | 40 / 51 | 63 / 75 | 74 / 59 |
| open cellar ms | 56 / 57 | 59 / 48 | 106 / 94 | 89 / 93 |
| long walk: frames over 18 ms | 0.3% / 0.3% | 0.9% / 1.2% | 0.9% / 0.6% | 2.8% / 1.5% |
| long walk, one room: frames over 18 ms | 0.3% / 0.9% | 17.6% / 16.3% | 9.8% / 6.0% | 19.9% / 19.6% |
| walk behind walls: frames over 18 ms | 0.2% / 0.1% | 0.7% / 1.0% | 0.5% / 0.8% | 1.9% / 1.7% |
| night, all lights: frames over 18 ms | 0.1% / 0.4% | 1.5% / 2.3% | 1.6% / 1.1% | 6.0% / 3.3% |
| night, all lights, one room: frames over 18 ms | 1.5% / 1.8% | 9.4% / 9.4% | 9.7% / 8.0% | 14.1% / 14.0% |

Memory after five minutes of Life of its own: heap 5.5 to 5.6 MB (5.1 to 5.2 at 6x, 390), flat; 1,674 DOM nodes, unchanged. Median frame is 16.7 ms everywhere. The slow case is one-room mode at 1280 wide
(16 to 20 percent of frames over 18 ms in a long walk, p95 33 ms, against 1 percent with the whole house shown): the camera move repaints the whole SVG each frame and every other room carries
a dim filter. Fixes tried (a cached fade sample, `feColorMatrix` for the filter) changed nothing beyond noise; the plan should take up dimming the other rooms without a filter per group.

## The cellar ceiling is a thin cut edge (December 5, 2026)

The plank slab is gone: a strip 0.1 high and 0.14 deep (about a wall's cut top) runs along each far wall at the beams' height, with the joist ends under it and the stairwell left open. The tops of
the jar shelves and the shelf on the wall show in full in all four views, by day and at night. Cellar 404 / 409 / 364 / 356 elements; house 1,539 / 1,503 / 1,454 / 1,512. Check 13 does not measure the ceiling.
The doorway step check now judges a step by the time since the position last changed (at most 1.25 times the walking speed plus 0.02) and fails a planted jump of 0.15.

## The art as the main room's centerpiece (design, December 7, 2026)

The owner, December 7, 2026: "I'd like the art frame/piece to be a main centerpiece." A design only: the site is not changed.
Every option below is off by default, so the scene, its stills and its page are as they were (the four views' drawings are
byte for byte the same).

    node art/quarters/iso/centerpiece-board.mjs   # centerpiece-board.html and .png (stills in centerpiece-stills/, kept out of git)
    node art/quarters/iso/centerpiece-check.mjs   # PASS or the failures

| file | what it is |
| --- | --- |
| `../centerpiece.mjs` | the size and place, the six frames at the new size, the picture light, and the art laid on the wall's plane |
| `../centerpiece-scene.mjs` | the house at a step with or without it, and one standalone SVG for a page and a time |
| `house.mjs` | `buildHouse({ step, centerpiece, art })`: an earlier step (its rooms only), and the centerpiece in place of the picture |
| `room-hq.mjs` | `buildRoom(step, { centerpiece })` and `openingsFor`: the back window moves |
| `paint-hq.mjs` | a thing may carry SVG drawn under and over it (`under`, `over`); the hall's and the deck's lights only where the house has them |

**Size.** 2.0 by 1.4 floor squares, with the frame. Today's picture is 1.0 by 0.74 (and the flat Art place 46 by 35 in a
400-wide room): twice as wide and twice as tall, four times the face. A picture light hangs above it: a wall plate, an arm
and a brass shade 0.92 wide, standing 0.22 out, its foot 0.11 over the frame. Seen from above, the shade's front edge falls
on the frame's top rail and never over the art.

**Position.** On the main room's north wall, the wall that stands in view 0, centered over the desk (the room's focus: the
desk stands free in the middle; the stove is in a corner). x 1.05 to 3.05, the desk's middle at 2.05; foot at 1.35, top at
2.75; the light's top at 2.94, under the wall's top at 3.0. The same at every step from the Hut (2) to headquarters (5),
since the main room is the same room at each. The Tent (1) has no wall for it, its sides being sloped canvas: it keeps
today's behavior, with no Art place.

**The four views.** The north wall stands in views 0 and 3. In views 1 and 2 it is the near wall, cut to a sill, and a cut
wall carries nothing (the scene's rule for every wall thing), so the centerpiece is not drawn there. It sorts with the
things like any wall thing, one box from the wall to the shade's front.

**What moved.**

- The back window (north wall, x 1.9 to 3.1) leaves the north wall. From the Hut to the Lodge it moves to the south wall,
  x 3.3 to 4.5, over the dog's bed. At headquarters the south wall is the trophy hall's, so it goes: the main room keeps its
  east window only.
- Its curtains go with it (to the south wall, and away at headquarters). The scene draws no curtains today in any case: the
  test for a standing wall meets the window's own opening (`hang`, spec.window); that is unchanged.
- The radio on the bookcase moves 0.3 west (x 0.62 to 0.32), clear of the frame's foot.
- Today's picture over the bookcase is replaced by the centerpiece. The clock (x 3.45 to 4.35) and the stove and its pipe
  (from x 3.84) are clear of it and stay.

**The frames.** The six of the site's list (Q.FRAMES), each with the flat drawing's widths scaled from 46 wide to 2.0
squares: an outer rail at full depth and an inner step a little lower, so the one light gives a lit top and shaded inner
sides. Bamboo has its nodes and a cord at each corner; dark oak two marks of grain; black lacquer a red line round the
opening and a gloss on the top rail; the museum frame a cream mat; the gilt frame a third, finer step and a gold boss at each
corner. The art fills the opening (1.44 by 0.84 in the museum frame, up to 1.72 by 1.12 in the plain wood one).

**The art.** One of the site's background pictures as an `<image>` laid on the wall's plane by a matrix from the view,
cut to fill the opening (`preserveAspectRatio` slice), so a piece of any shape fits. With several pieces each is a layer, the
last on top, the others hidden; the page shows one at a time and the art takes turns without a fade, as today.

**Light.** By day the shade is plain brass and nothing glows. At dusk and night (`not-day`) its lip is lit, a soft warm wash
falls down the wall and over the art (blurred, screen-blended, drawn on the wall's plane), and the art falls into a little
shade toward its foot.

**Element counts** (the house with the gorilla and the dog):

| | view 0 today | view 0 with it | views 0 to 3 with it, the most of the six frames |
| --- | --- | --- | --- |
| Hut | 652 | 662 | |
| Bungalow | 878 | 888 | |
| Lodge | 1,109 | 1,117 | |
| Field headquarters | 1,539 | 1,540 (wood) | 1,545 / 1,493 / 1,446 / 1,526 (budget 1,600) |

**Open questions, with a recommendation.**

1. Views 1 and 2 show no art, because the north wall is cut there. Recommended: keep the scene's rule (a cut wall carries
   nothing). A copy on another wall would make two pictures of one piece.
2. Headquarters loses the main room's back window. Recommended: accept it; the east window and the lamp light the room, and
   the outside drawing (outside-hq.mjs) should drop that window too when this is wired.

### The owner's answers, December 7, 2026

The owner accepted every recommendation: the art is not drawn in the two views where the north wall is the cut near wall (no second copy on another wall), and headquarters gives up its back window, so its outside drawing (outside-hq.mjs) drops that window too when the centerpiece reaches the site.
