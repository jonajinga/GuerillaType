# The finished scene: notes

The Bungalow's main room and the same house's outside (Field kind), finished. This is the bar later batches are judged against. Nothing in `kit.mjs`, `nature.mjs` or the avatar body was edited. Every fix below is local to `scene/`. The last section lists the fixes the kit should take over, so the two can be merged.

## Running it

```
node art/quarters/iso/scene/scene.mjs         # stills in scene/stills, then scene.html
node art/quarters/iso/scene/scene-board.mjs   # scene-board.html and .png, scene-walk.png, scene-night.png
node art/quarters/iso/scene/scene-check.mjs   # the checks
```

## Files

| File | What it holds |
|---|---|
| `lib.mjs` | Color helpers, the scene's own tokens (`--sx-*`), time of day, the frame helpers, and the renderer (line ranks, contact and cast shadows, wall shadows, light planes) |
| `figures.mjs` | The gorilla, built by wrapping the body's `headSvg` (faces: plain, focused, surprised, sleepy), the desk pose with its legs, the key contact, and the dog (lie, sit, and the four run frames runA, runC, runB, runD) |
| `switches.mjs` | Where each switch is, where the gorilla stands to reach it, and the two reach poses for each (hand halfway, hand on it) |
| `props.mjs` | The stool, rug, floor lamp, radio, picture, wall switch, stove lever and door leaf, each switch in its on and off state |
| `inside.mjs` | The room: shell, finish, every placed thing, the seated gorilla, the dog |
| `paint.mjs` | The room's layers, light pools, sun patch and beam, string lights, and the state CSS |
| `outside.mjs` | The house outside, in four seasons and rain, with porch lights, lit windows, smoke and a flag |
| `doc.mjs` | Writes one standalone SVG for a theme, a time and a set of switches |
| `scene.mjs` | Writes every still, then runs `scene-page.mjs` |
| `scene-page.mjs` and `scene-live.js` | The live page: inline SVG, one shared token style, anime.js inlined with its MIT notice, motion and sound |
| `scene-board.mjs` | The board and the two live frames |
| `scene-check.mjs` | The checks |

## Line weights by rank (S = 64; scale with S)

| Rank | What | Width | Color |
|---|---|---|---|
| 1. Outer line of the room or plot | The room shell and the ground plot against the page | 2.6 px (drawn as a 5.2 px underlay) | `--vb-line`, kept for 3:1 against both pages |
| 2. Silhouette of a thing | Each top-level thing, drawn as an underlay of its own faces | 2.6 px (5.2 px underlay) | `--sx-edge` (#2B2219 light, #0f0c0a dark) |
| 3. Inner edges | Where two faces of one thing meet | 1.1 px at 55% opacity | `--sx-edge` |
| 4. Fine lines | Boards, seams, book spines, text on the screen | 0.7 px | The material's own low tone |

An inner line is therefore never as heavy as an outline. The audit's "grey web" of light inner lines on the dark page is gone, because inner lines use the dark edge color and not the page line.

## Light and time

- Light comes from the upper left. Cast shadows go down and to the right on screen: frame +u, a little +v.
- Every placed thing has two floor shadows: a tight contact shadow (blur 0.022 S, 42%) and a soft cast shadow (blur 0.07 S, 26%). Things on the desk have the same pair on the desk top. Wall things throw their own shape onto the wall, down and right.
- There is soft shading where the walls meet the floor and under the furniture.
- **Day:** a slanted sun patch on the floor from the window's panes, and a faint beam (16% fading to 0).
- **Dusk:** a warm, low patch, and the lamp and string lights on.
- **Night:** every color is mixed toward night blue (56% light, 50% dark).
  - Lights, ink and paper, the fire, the screen and the stars are exempt.
  - The window shows a deep blue sky with stars, a moon and a dark hill.
  - The lamp, fire and screen cast radial pools on the floor and walls, clipped to the room's own silhouette.
  - The gorilla and the dog keep their own ink at every hour (`--sx-mark-ink` #1d1c1a, kept by the night tint like `q-ink`). Only their paper (`--sx-mark-paper` #f4f1ea) is eased a little (22% toward night blue, 7% at dusk). A thin rim light (`RIM_DEFS` in `lib.mjs`) runs along the silhouette: the screen's cool light on the right and top, the lamp's warm light on the left (only while the lamp is on), at dusk and night only.

## Fixes made after looking (rounds 1 to 5)

1. Every still was using the dark tokens. Inline `<style>` blocks clash in one HTML page, so each still is now its own SVG file. The live page uses one shared style scoped by `m-light`/`m-dark` and `t-*`.
2. Inner lines read as a light grey web on the dark page. They now use `--sx-edge` at 55% opacity.
3. The sun beam washed out the gorilla. It was lowered, moved under the things, and turned toward the floor.
4. Glows spilled onto the page. Pools and glows are now clipped to the room's exact silhouette, with one clip path per sub-path, because a single combined path cut holes by its winding and left a checkered pattern by the door.
5. The trophy case crowded the radio. The case moved over the desk and the clock over the radio.
6. The brick dog bed read as a tray, and the dog was too small. The bed is now olive with a cloth cushion, and the dog was scaled up.
7. The dog's paper slits read as holes. They are now open strokes clipped to the body.
8. The gorilla glowed white in the dark night room. It is now dimmed by the time of day.
9. Outside, a pine behind the house was drawn over the roof. Nature items now sort on their trunk box, and their full box is kept for shadows.
10. Outside, the nature kit's shadows are light-page only and fall the wrong way. They are turned off and replaced by the scene's own contact and cast shadows.
11. Outside, the window panes were flat orange by day on the dark page. The panes are now drawn per time: glass reflecting the sky with a sheen by day, and a warm gradient with a sash cross and a curtain edge at dusk and night.
12. The chimney first sat inside the eave. It now stands outside the eave line as an exterior brick stack, with a stove connector through the wall.
13. Snow drifts "banked on a wall" lay in open ground and read as boats. They were replaced with free drifts.
14. Snowfall and rain spilled onto the page. Both are now masked to a soft oval over the scene.
15. Blossom was too sparse to read. Petals now fill the canopy, measured from the tree's own drawn box.
16. The birch stayed green in autumn. In autumn it is replaced by a small autumn broadleaf.
17. The wet sheen was missing, because roof normals are not unit length. The normals are now normalized, and the sheen is a striped pattern over the slopes.
18. In the greet, the dog sat inside the gorilla's outline. It now sits one square away, facing the gorilla.
19. The body changed (446a8f55f). The desk pose now passes `seat: false` and `desk: false` and keeps no prop. The room's stool and keyboard are used instead. The check confirms the key contact sits on the keyboard's middle within 1 px.
20. Round 5 (owner, December 5, 2026). **Ink.** The characters no longer follow the page theme inside a room: fixed `--sx-mark-ink` and `--sx-mark-paper`, the brightness dimming is gone, and the rim light keeps a black gorilla apart from the dark night wall (looked at: it reads on both pages). The faces sheet outside a room keeps the theme. The poses sheet now sits its cells on room wall and floor so the dark ink shows on the dark page.
21. **Scale.** `K_MARK` is 284: the gorilla stands 1.40 squares tall (398 units). Walk paths, sprite boxes and the switch spots all derive from it. The upright poses (stretch, reach) are taller than that by nature (about 1.8 squares).
22. **Seated feet on the floor.** The stool's seat is now 0.26 (a low stool; its foot ring 0.10). The desk pose keeps the body's seated drawing (`seat` true, so the thighs come forward in front of the slab), asks for the ankles at the floor plane (`SEAT_DZ` = 74 units below the seat) and lifts both hands by `DESK_RAISE` (four fifths of the drop from the old 0.62 seat, 82 units) so the fingertips still meet the keys (within 1 px). The thigh runs forward and the shin down, the sole flat, with a contact shadow under each foot. The legs reach with their two bones (the check measures the reach, and each sole against the floor plane, within 2 px). The scale sheet now shows the gorilla seated beside the standing one.
23. **Time fades.** On the live page a change of time lays a still copy of the old look over the new one and fades it out in 600 ms (ids renamed in the copy). Under reduced motion (the toggle or the media query) there is no copy and the change is at once.
24. **The dog's run** has four frames, cycled in the order runA, runC, runB, runD (drawn from numbers, so A and B are unchanged): C gathers with the front paws lifted and the body at its highest, D reaches with the back paws lifted.
25. **The gorilla works the switches.** Lamp, radio, fireplace and lights: the gorilla steps off the stool, walks on all fours round the furniture (a grid search over the things' footprints, pulled straight, so it also works from wherever it is), turns, reaches (hand halfway, then on the switch), and the change lands with its click as the hand touches. It stays a moment, walks back and sits. The arm is forward at chest height with the elbow down, so it never crosses the face (the check covers every reach frame). A second press finishes the pending change at once and the new one starts from where the gorilla stands. With reduced motion the change is at once and the gorilla stays at the desk. The buttons' `aria-pressed` changes when the thing does. While a Moves button holds the gorilla, a switch just changes at once. The lamp's switch is its foot rocker, so that one uses the all-fours pose with the near knuckle on the base. The rim light sits on one unmirrored group per figure, so it stays on the same side when the gorilla faces left. The gorilla's depth order uses the page's own sort by floor position (`resort`).
26. Round 6 (owner, December 5, 2026). **Furniture at the gorilla's scale.** The gorilla is 1.4 squares tall and its short legs reach the floor only from a seat about 0.3 high, so the desk was too high. New heights: desk top 0.60 (was 1.00), workbench top 0.62 (was 0.95), stool seat 0.30 (was 0.26, foot ring 0.12), armchair seat 0.30 (was 0.42; back top 0.70, arm top 0.46). The desk's apron, drawer block, drawer front and pull scale with the height (k = 0.6); the top keeps its 0.12 thickness. Everything on the desk stands on `DESK_SURFACE` and moves down with it. The picture over the desk dropped 0.3 (1.66 to 1.36) so it keeps its place above the screen.
27. **The seat solver.** The hands lift 23 units above the body's typing pose, where the old desk needed 82 (`DESK_RAISE` is now computed: three fifths of the gap between the key tops and the pose's own key height, the torso leans the rest). The workaround is gone. The seated forearm (elbow to wrist) is now 7.9 degrees from level, where it climbed about 39 degrees before. The fingertips meet the keyboard's middle to within 1 px, the soles are on the floor plane, and scene-check has a new check that the forearm is within 12 degrees of level.
28. **Left alone.** The bed (mattress top 0.48), the bookcases, the cabinet, the stove, the lamps, doors and the footlocker and chest (0.52 and 0.62: they read as low storage, not seats) keep their heights. Windows keep their sill at 1.0: the seated gorilla's head rises above the sill beside the desk, so it sees out. The clock stays (it hangs beside the desk, over the bookcase). The floor cushion is as it was.

## The audit's faults, and where the scene stands

| Fault | In the scene |
|---|---|
| Desk and wall things have no shadows | Every thing has a contact shadow, or a stated reason it needs none (pipe, lever, door, seated figures); the check enforces this |
| The floor shadow is light-page only and falls the wrong way | `--sx-shadow` in both themes, falling down and right |
| Inner lines are as heavy as outlines | Ranks as in the table above |
| Dark rooms read as brown mud | Night is a blue shift with warm pools, and walls keep their teal; the gray copy on the board shows the value steps |
| Night windows are flat orange | Inside: sky, stars and moon. Outside: a gradient, a sash and a curtain edge |
| Grey machines lose their edges on the dark page | Thing silhouettes use the dark edge color; the room and plot outline keeps `--vb-line` for the page |
| Glass is opaque | Window panes show the sky and a sheen; the porch lamps show glass by day and a lit core when on |
| The dog bed and cat basket read wrong | The dog's bed is olive with a cushion; no cat basket is used |
| The rugs' squares read as holes | The scene's rug has a woven field and a lozenge, with no cut squares |
| Avatar hip slivers (Wave, Cheer) | Those poses are not used here |
| A wisp on the stretch hand | It does not show at the room's scale (poses sheet); it is fixed in the body at 446a8f55f |
| The off-hand gear peeks out as a nub | The scene uses no gear |

## Local fixes the kit should own

1. **Line ranks.** `kit.mjs render` strokes every face alike. It should draw a silhouette underlay per top-level thing, inner edges at 1.1 px and 55% opacity in an edge color, and fine lines in the material's low tone (`lib.mjs renderer.drawThing`).
2. **An edge token for things.** Add `--vb-edge` (#2B2219 light, #0f0c0a dark), separate from `--vb-line`, which stays for outlines against the page.
3. **Shadows in both themes, falling down and right.** `--vb-shadow` should exist for dark, and every placed solid should get a contact and cast pair from its footprint (`renderer.footShadow`). Desk things should get the pair on the top, and wall things a shifted copy of their shape (`renderer.wallShadow`).
4. **The nature kit's shadows** (`nature.mjs finish`) should use the same pair and direction, or take the scene's shadow function as an option.
5. **Nature sort boxes.** `bb` should be the trunk box, about 0.2 across, with the canopy box kept separately for shadows. With the current `r`, trees behind a house sort in front of its roof.
6. **Roof normals** in `roofWing` are not unit length. Normalize them, or note it, since any test on `n[2]` breaks.
7. **Window panes by time** (room.mjs `WIN`): glass with a sky gradient and a sheen by day, and a lit gradient with the sash at night, in place of the flat `--q-win`.
8. **Clip paths from underlays** must be one `<path>` per sub-path, or winding leaves holes.
9. **Time of day as tokens** (`lib.mjs tokens` and `timeShift`): a night and a dusk shift of every material, with a keep list for lights, ink and paper. The kit's VARS would carry it.
10. **The pet bed's material** (HERO.petDog): brick reads as a tray. Use cloth or olive with a cushion.
11. **The trophy case's back** (HERO.shelfGlass): "night" reads as a navy slab in a room. Use dark wood.
12. **The chimney.** The Bungalow has none, and the inside's stove pipe needs one outside. Add an exterior stack to `houseRoofs` or the outside builder, at the stove's wall.

## What is still weak

- At the desk the forearm is near level now (the seat is 0.30 and the desk 0.60; round 6). The seated knee is high and the far foot is mostly hidden.
- The lamp's reach is the weakest frame: the gorilla hides its own base.
- The outside house is long and plain from view 0. The study and bunk room add length without much to look at.
- The flag, smoke and leaves move simply.

## 6 (continued). For the kit and the body, from round 5

13. **Desk height. Closed (round 6, December 5, 2026).** The furniture is now built to the gorilla's scale. `kit.mjs` exports `DESK_TOP` (0.60), `TABLE_TOP` (0.62), `SEAT_TOP` (0.30) and `DESK_SURFACE` (0.606, where things on the desk stand); the desk, the old `things.mjs` desk, the workbench, the armchair, the desk things and the scene all read them. The body and its seat were not changed.
14. **Seated pose. Closed for the scene (round 6).** `deskPose(dz, raise)` still lives in `figures.mjs`, but both numbers now come from the furniture: `dz` from the stool's seat (`STOOL.seat`, which is `SEAT_TOP`) and `raise` from the key height (`KEY_TOP` in `inside.mjs`). The body does not need a `seatHeight` option for this scene.

## Things outside: the Door, the Roof and the Yard (December 7, 2026)

Fifteen things a person can place outside Field quarters, drawn on the Bungalow (step 3, `scene/outside.mjs`) and on Field headquarters (step 5, `scene-hq/outside-hq.mjs`). The code is `outside-things.mjs`; the board is `outside-things-board.mjs` (writes `outside-things-board.html` and `.png`); the check is `outside-things-check.mjs`. Both outsides take `things` (a list of ids) in `buildOutside`; with none, nothing is added, and the check proves both empty outsides draw byte for byte what `origin/art/quarters-wave` draws, in all five seasons.

- Door: `door-plank`, `door-arch`, `door-beads`, `door-bell`. Roof: `roof-vane`, `roof-gorilla`, `roof-solar`, `roof-dish`, `roof-birdhouse`. Yard: `yard-firering`, `yard-mailbox`, `yard-bike`, `yard-barrel`, `yard-swing`, `yard-sign`. One thing per place; a later one replaces an earlier one.

**Reused.** The three doors are the inside's hero doors (`HERO.doorPlank`, `doorArch`, `doorBeads`), fitted into each outside's doorway through `scene-hq/doors.mjs leafFrame`; at headquarters the door takes the plain leaf's place in the six door frames, so it opens as before. The bell is `HERO.bell`, hung by the door. The arrow vane, dish, birdhouse, fire ring, mailbox, bike, barrel, tire swing and signpost are the gap things (`things-gap.mjs`), set on their new ground. Faces come out of `scene-hq/hq-lib.mjs drawThing`, which merges faces that share a paint.

**Drawn new.** A saddle in iron that sits astride the ridge (under the vanes and the birdhouse) and a wooden wedge that levels the dish on the slope; the solar panel laid on the slope (rails, a steel frame, night-blue cells in a 6 by 3 grid, at the roof's pitch); the gorilla vane: the gap vane's post, cross and gold tail with a plate in the vane's plane that is the master mark's head cut from iron (`../kit.mjs markCut`, the same cut the site's gorilla vane uses; the mascot is not redrawn); the barrel's downpipe from the eave, its elbow and its shoe; snow on every face that looks up, in winter.

**Anchors** (world units; `ANCHORS` in `outside-things.mjs`):

| Place | Bungalow | Headquarters |
| --- | --- | --- |
| Roof ridge | vane x 4.1, gorilla x 3.7, birdhouse x 4.45; ridge y 2.0, top z 4.578 | vane x 4.3, gorilla x 4.3, birdhouse x 4.6; ridge y 1.79 |
| Roof slope (south) | solar x 2.35, y 2.45 (1.3 by 0.95); dish x 4.1, y 2.75 | solar x 1.55, y 2.4; dish x 2.35, y 2.65 (west of the chimney on screen) |
| Door | opening x 5 to 5.25, y 0.7 to 1.7, leaf set 0.09 in; bell x 5.25, y 1.82, z 0.62 | opening y 0.5 to 1.75, in the door frames; bell the same |
| Yard | fire ring 7.35, -0.35; mailbox 9.05, 0.12; bike 7.3, -0.45; swing 7.0, -0.8; sign 7.6, -0.65 (the lawn north of the path); barrel 5.72, 0.18 at the north-east corner, pipe at 5.33, -0.17 | the same lawn; barrel 5.72, 4.55 where the main roof meets the hall's, pipe at 5.5, 4.2 |

The yard things sit on the one part of the front lawn no tree hides at the default view; the swing still loses a corner of its frame behind the flag's cloth. Roof and door things sort with the house (drawn after it); yard things sort by their boxes with the fence and the plants, and give the walkers a solid to go round (the barrel's is the barrel alone, not its pipe).

**The check** (`node outside-things-check.mjs`): every id in four views, summer and winter, light and dark, with no NaN and every color a token; each placed alone on both outsides: inside the frame, the door leaf inside its opening, a yard footprint inside the plot and clear of every other solid, at most 10 percent hidden by the house (worst: 1 percent), no depth cycle; elements at night; the empty outsides unchanged.

**Elements at night.** Bungalow empty 1,369, fullest 1,440 (bell, gorilla vane, bike). Headquarters empty 1,078, fullest 1,147. In spring and autumn the fullest Bungalow is 1,626 and 1,605, over 1,600, but the empty Bungalow is already 1,555 and 1,534 there (the petals and leaves); the things add about 71.

**Size.** Measured with `scripts/quarters-art.mjs`'s own `outsideModule`, `shakeOutside` and gzip at level 9: `outside-things` adds 5,261 bytes gzipped and the two outsides 193 more, so the field chunk (without the nature kit) goes from 34,676 to 40,130 bytes, under the 40,960-byte limit by 830 bytes. If that is too close, the module can load as a chunk of its own only when a thing is placed (the outsides would take the things' drawing as an argument rather than import it).

**Running it here.** `scene/figures.mjs` imports the avatar body by an absolute path to another checkout; where that is absent, run the board and the check with a resolve hook that maps it to a copy of `art/avatars/body.mjs`.
