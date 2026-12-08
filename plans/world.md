# The world around the quarters

Started December 8, 2026. The world is **GuerillaTown**, and its headquarters building is **Guerilla Central** (owner, December 8, 2026). The owner approved the whole plan the same day.

## What the owner asked for

On December 8, 2026 the owner asked for:

- a faster way to grow the quarters, so each new kind or building is mostly drawing;
- the Supply Depot, the Cache, and the Trading Post moved off their static pages and into places in one world that surrounds a person's quarters;
- Missions as a place inside a headquarters building that can grow;
- free placement in place of the dots: a person puts things, within reason, where they like, and walks about freely, as in the cozy life games where you arrange your own house and shop on foot.

The owner's answers the same day:

- Saved rooms need not carry over. Where things sit may start fresh. (What a person owns is not touched; only where it sits.)
- The limit on things in a room should be raised or made a non-issue.
- The Trading Post stands in the world in both builds. Without accounts it is closed, and a sign says why.
- No separate plain list pages for each place.
- Free walking now, not press-to-walk.
- Order: whatever is best.

## The foundation: a grid

Every room, yard, deck, shop floor, and street is a grid of squares. Each drawing says which squares are floor, which wall edges take things, and which are blocked. A thing has a footprint of squares and a facing. It stands wherever its squares are free; a rug lies under other things, and a picture hangs anywhere along a wall.

One data contract serves the quarters, the world, and every building in it. A new kind or building is a drawing plus its grid; no code is written for it. `npm run quarters-quick` checks one kind or building in seconds: the grid matches the drawing, every door connects, nothing is drawn off the floor, and the shape count fits.

## The limit on things

The 1,600-shape ceiling exists because the browser redraws every shape of an SVG when anything in it changes. It is removed as a limit on things by drawing differently:

1. Each thing is drawn once, at the current zoom, into a small picture, and the pictures are laid on a canvas. A canvas costs the same to show whether it holds twenty things or two hundred.
2. The floor, walls, and things that are not moving are drawn once to a still layer. Only the gorilla and the thing being carried are redrawn each frame.
3. Only what is on the screen is drawn.
4. A thing used twice is drawn once and reused.

With these, the count of things is limited only by the floor: a thing needs free squares. `quarters-perf` keeps its time ceilings (500 ms to draw, no slow frames while walking) and measures a full room in place of a shape count.

## Moving about

The gorilla walks freely: arrow keys or WASD on a keyboard, a press-and-hold or tap-to-walk on a touch screen. It walks on floor squares, goes around what blocks it, and enters a building through its door. Walking is a world of its own, so the typing keys there move the gorilla and nothing else; Escape leaves. Anyone who asks for reduced motion moves square by square with no gliding.

A place's name shows, and is announced, when the gorilla stands at its door or beside a thing. Enter or a tap opens it.

## Placing things

In your own quarters, press E (or the Arrange button) beside a thing to pick it up. Walk to carry it, R turns it, Enter sets it down where its squares are free. A thing from the Cache is taken out the same way. The squares where it would land show green or red before it is set down.

## The places

- **Your quarters** stand in the middle.
- **The Supply Depot** is a shop you walk into. Its stock stands on shelves and tables; walk up to a thing to see its name and price, and buy it with GuerillaCoin.
- **The Cache** is a storeroom beside your quarters, holding everything you own that is not placed.
- **The Trading Post** is a market stall. Signed in, it trades. Signed out, it says to sign in. In the build without accounts it is closed, and its sign says trading needs an account, which this site does not offer.
- **Guerilla Central**, the headquarters, holds the mission board in a briefing room, a wall of ranks and insignia, and room for more, such as a map room for challenges.

The old pages for these places stay at their addresses and lead into the world, so links keep working.

## Phases

| Phase | What | Rough time |
|---|---|---|
| 1 | The grid contract, the canvas renderer, and `quarters-quick`, proved on one room (done, December 8, 2026) | 3 to 4 days |
| 2 | Walking and free placement in the quarters, with saving, sync, profile, and visits | 3 to 4 days |
| 3 | GuerillaTown outside the quarters: streets, paths, and the doors of each place | 2 to 3 days |
| 4 | The Supply Depot as a shop | 2 to 3 days |
| 5 | Guerilla Central, the Cache, and the Trading Post | 3 to 4 days |
| 6 | The remaining kinds' outsides on the grid | 1 to 2 days |

Releases ship along the way. The canvas comes first because every later phase rests on it and it decides the limit.

## Phase 1 in detail

The decisions, so the agents' briefs follow from them:

- **Squares.** The grid square is half a world unit (a room of 4 by 4 units is 8 by 8 squares). A thing's footprint is its drawn width and depth rounded up to squares. A wall thing takes a span of half-unit steps along a wall edge and a height band.
- **Layout data.** A room's layout is a list of `{ id, at: [i, j], r }` for floor things and `{ id, wall: side, k, z }` for wall things (k half-unit steps along the wall), with the room's id and the kind and step it was laid in. The old `places` map is not read; a room with no layout starts from a default layout drawn from today's anchors.
- **Drawing.** The build draws each thing by its existing art (its `draw()` and the kit's shading walk), alone, once for each view and facing, and keeps the result as a packed list of paths with the colors left as the art's tokens (`scripts/world-bake.mjs`). The page resolves the tokens from its own custom properties, so a new theme or time of day paints the same lists again in new colors and computes no geometry.
- **Layers.** The shell (floor, walls, windows) is one picture per view and zoom; the low sills and any wall that stands in front of a floor square are drawn as pictures of their own. The things are laid over it in the kit's topological `order()`, which the spike found exact and quick (1 to 3 ms for 150 things); a sort by the far corner of the footprint drew long things wrongly against small ones beside them. Walls nearer the viewer than the gorilla are cut down as the camera does today.
- **Painting.** The packed lists are painted straight to canvas with Path2D (`src/assets/js/world/paint.js`), all pictures on one shared sheet turned into one bitmap. The wallpaper and flooring are canvas patterns made from their tiles, which the build keeps as paths too, so nothing falls back to SVG.
- **Geometry in the build.** The spike showed that most of the first draw is the art's own geometry (each thing's `draw()` and the shading walk), which no renderer avoids. So the build computes each thing's drawing list once, per view and facing, and the page paints from it.
- **The walker's room first.** The shell and the room the gorilla stands in are drawn first; the rest follows while the page is idle.
- **Pressing.** A press is turned into a floor square with the camera's `unproject`, then checked against each thing's picture by its alpha, front to back, so a press on a tall thing finds it.
- **Speed.** The spike must show a room of 8 by 8 squares holding 60 things drawn in under 500 ms on the gate's slowed browser, and walking at 60 frames a second with no slow frames, before phase 2 starts.
- **Words.** The canvas has a label naming the room. A polite live region says what the gorilla stands beside, and the keyboard reaches everything.

### The owner's decisions on the spike (December 8, 2026)

1. **One file per thing per view, not a bundle per person.** The site is static on Cloudflare over HTTP/2, so many small files cost little, and a bundle made for each person would need the server. A page lists the person's own things and the shell with `<link rel="preload">`, so they are asked for at once.
2. **The ring is not baked as geometry now.** The outline ring is stroked when a picture is painted. The lazy draw covers 150 things, so baking the ring as geometry is kept as a later option, for a room that holds many more.
3. **The streaks are baked as a rank of their own.** A wall's or a floor's light streaks are kept below the zoom that shows them, sized for it, and the painter shows them only when S is 40 or more.

### What phase 1 built

- `scripts/world-bake.mjs` runs in every build after the pages are written (`eleventy.config.js`), and writes `_site/assets/world/baked/`: `catalog.json` (each thing's size, footprint in half-unit squares, whether it stands on the floor, a wall, a window, or the desk, each step's grid, which shell each kind's step uses, and the theme's own values light and dark), one file for each thing (all four views and facings in it, a line of JSON for each view, so a turn fetches nothing and the page parses only the view it shows), and one for the shell of each kind's step (all four views). That is 181 files: Cloudflare Pages takes at most 20,000 files in a deployment, and the site is near 16,000, so the bake is packed and `quarters-quick` holds the built site under 19,000. The bake is kept in `.cache/world-bake/` under a hash of the art's sources, so a build with no change to the art copies it. It is never committed.
- `src/assets/js/world/`: `grid.js` (rooms, squares, doors, wall spans, footprints, occupancy, and the reasons a thing cannot go somewhere), `paint.js` (the packed lists painted, with the streak rank), `scene.js` (the shell, the front walls, the things in the kit's order, the walker's room first, a press by each picture's own pixels, and a new theme or time of day painted again), and `walker.js` (free walking over floor squares and through doors with the arrow keys or WASD, and a square at a time with reduced motion).
- `npm run quarters-quick` (node only, under a second): every square lies on the drawing's floor, the doors join every room and sit in the drawing's walls, the catalog's grid is the art's, no thing's picture reaches past its footprint's box by more than a quarter unit and a tenth of its height (its cast shadow), the path counts stay under their ceilings, the bake is at most 200 files, and the built site has fewer than 19,000.
- `npm run world`: the grid and the walking tested in node (48 checks), and a test page that is not part of the site, which the gate serves itself while it runs (`scripts/fixtures/world/page.js`). It runs alone in the release run, since it slows the CPU.

### The numbers (December 8, 2026, this container, the CPU slowed four times)

| Measure | 1280 px | 390 px | Limit |
|---|---|---|---|
| First full draw of 60 things, Field headquarters | 420 ms | 270 ms | 500 ms |
| Lazy first paint, the walker's room (14 of 60 things) | 218 ms | 146 ms | 500 ms |
| Every thing painted, lazily | 441 ms | 305 ms | |
| Worst frame in 3 s of walking | 16.8 ms | 16.8 ms | 50 ms |
| Night painted again, every picture | 274 ms | 187 ms | |

A press at a thing's middle finds that thing for 41 of the 60 (the rest stand behind another thing at that point). The bake is 181 files and 8.3 MB (1.5 MB compressed): 115 things and 65 shells (13 kinds, 5 steps), each with its four views, and the catalog. Compressed, a thing's file is about 5.5 KB (at most 28 KB), a shell's about 15 KB (at most 21 KB; a kind's five steps together would be about 80 KB, so each step is a file), the catalog 8 KB. Baking takes about 1.5 seconds, and a build with no change to the art spends about 0.1 seconds copying it.

### Left for later

- The ring as geometry (decision 2), if a room ever holds far more than 150 things.
- Wallpaper and flooring a person chooses: the bake has each kind's own. Each choice is a tile set, so it can be baked as a shell of its own or painted as a pattern over the plain shell.
- Wall things are baked away from a wall, so they have no shadow on it yet.
- The art draws the walls between rooms as low sills with no doorway in them; the grid has the doors, and the drawing should show them before phase 2.
- The walker is a stand-in, a body and a head, until the gorilla is drawn for the world (phase 2).

## Open questions

None yet.
