# GuerillaTown: phases 3 to 6 and the full-screen world

Written December 9, 2026, as an independent read of `plans/world.md` and the code on `task/world-plan`. The owner approved it on December 9, 2026, with the recommendations below ("You can execute the fable plan with your recommendations"). It replaces the phases 3 to 6 of `plans/world.md`; that plan's decisions stand.

## The owner's decisions (December 9, 2026)

- The plan is approved as written, with its recommendations on every open question in section 12.
- Rules loosened, from section 11: items 1 (Look around is allowed), 3 (700 ms first paint at 2560 by 1440 only), 4 (the world's stage has no fixed shape), 5 (the caption may use fragments, such as "Stove. Rare. 150 coins."), and 6 (calm also measures world pages at 844 by 390 and 1920 by 1080).
- Declined: item 2. Calm ceilings still only go down, and the results card gains no row. The browser's Back returns to the world.
- The four fixes of section 1, and items 5 and 8 of "soon after", shipped with release A (release 351). Items 6 and 7 go with 3a.

## 1. Phases 1 and 2, judged

### Where they are sound

- **The grid contract** (`world/grid.js`). Rooms, squares, doors, wall spans and occupancy are plain data with no DOM. A shop floor or a street fits the same contract.
- **The bake** (`scripts/world-bake.mjs`). Geometry is computed in the build, colors stay as tokens, and the output is cached under a hash of the art. A new theme or time of day repaints and computes nothing.
- **The layout engine** (`world/layout.js`). It is pure, it repairs any layout it reads, it keeps the way open, and it handles a new step.
- **The saved format.** `preferences.quarters.layout` holds room ids and small whole numbers. Entries are relative to a room, so a new step keeps them. Phases 3 to 6 need no change to it.
- **Sync.** One stamped part, where the last arrangement wins whole, is the right size for this data.
- **The public layout.** One cleaner serves the browser and the account service, so neither keeps anything else.
- **Words and motion.** `role="application"` sits on the room alone, a polite live region speaks, and reduced motion steps by squares.
- **Speed.** The numbers hold with room to spare at today's stage size.

### What should change before shipping

| # | Finding | Fix | Urgency |
|---|---|---|---|
| 1 | The canvas does not refit. `room-page.js` reads its box once. `quarters-page.js` asks for a redraw on resize, but the room's key has no size in it, so nothing reopens. Measured after 1440 to 390: a 678 by 670 picture shown at 358 by 670. | A `ResizeObserver` on the host in `room-page.js` that reopens the scene when the box changes by more than 24 px. Drop `max-width:100%` on the canvas. | Before shipping. Half a day. |
| 2 | Touch cannot finish Arrange. Set down, put back and turn are keys only (`Enter`, `Escape`, `R`). A drag sets down on release, with no chance to turn. A thing from the Cache is never dragged, so on a phone it cannot be set down. Read from the code, not tested on a phone. | While a thing is carried, show three buttons of 44 px: Turn, Set down, Put back. Add a touch case to `quarters-arrange`. | Before shipping. One day. |
| 3 | `MAX_THINGS` is 80 in `engine/layout-public.js`. The catalog has 70 placeable things and 16 of the room's own at step 5. | Raise it to 128. The account service deploys with the release anyway. | Before shipping. An hour. |
| 4 | Where `OffscreenCanvas` is missing, `mountRoom` rejects and the stage stays blank. | Fall back to a plain canvas element, or say "Your browser cannot draw the room. Update it to walk here." | Before shipping. Two hours. |

### What should change soon after

| # | Finding | Fix |
|---|---|---|
| 5 | WASD is read by letter (`e.key`). The site teaches Dvorak and Colemak, where those letters are scattered. | Read WASD by `e.code`. Arrows stay. |
| 6 | Four views drawn ahead may hold 160 MB of pixels (`quarters-perf`). A phone at three device pixels a CSS pixel may not have it. | Cap the layers at two device pixels a CSS pixel. Draw ahead only while the total stays under 64 MB on a narrow screen. |
| 7 | A layout with a newer `v` reads as no layout. The next set-down then saves a default over it. | `readLayout` reports `newer`, and the room does not save over it. This must ship one release before any version 2. |
| 8 | `room-page.js` leaves a `visibilitychange` listener on the document after `destroy()`. | Remove it. |

### What will not carry phases 3 to 6 as built

None of this blocks shipping. All of it is inside the scene and changes no saved data.

- **The scene is tied to the quarters' step.** `scene.js` calls `project(step, …)`, `houseFrame(step, …)` and `originOf(step)` from `quarters/iso/camera.js`, and reads `catalog.grids[step]`. A shop has no step. The scene must take a place descriptor instead.
- **Three layers the size of the whole house.** `backL`, `frontL` and the shell bitmap each cover the full frame. A town cannot be held that way, and a full-screen room at two device pixels a CSS pixel costs about 100 MB a view.
- **Tap-to-walk** is a breadth-first search capped at 4,000 points with string keys. A street needs a search over squares in typed arrays.
- **One scene per view.** A turn opens a new scene. That is fine for a house and is not needed elsewhere (section 2).

## 2. The shape of the world

### Scenes joined by doors

I recommend scenes, not one continuous map. The reasons:

1. A person's quarters differ by kind and step (13 kinds, 5 steps), so no single baked map can hold them.
2. A scene has a known size, so first paint and memory stay bounded.
3. A screen reader gets a clear place name at each door.
4. A visit to someone's quarters is one more scene behind one more door.
5. A new building adds a scene and touches no other.

The scenes:

| Scene | Address | Holds |
|---|---|---|
| Your quarters | `/town/quarters/` | Today's room, with Arrange |
| The green | `/town/` | Outdoors: paths, the lots and doors of each place, the Trading Post's stall |
| Supply Depot | `/town/depot/` | A hall of stands and a showroom floor |
| Guerilla Central | `/town/central/` | Briefing room, wall of ranks, map room |
| The Cache | `/town/cache/` | A storeroom of crates |
| Trading Post | `/town/trading-post/` | Opens on the green, facing the stall |
| A visit | `/town/visit/?u=<handle>` | Another person's quarters, read only (accounts on) |

The green is small: about 28 by 20 units, with five lots. The town grows by adding a scene past the green's edge, never by enlarging the green.

**The Places menu.** One button lists the places, at most six rows. Choosing one puts the gorilla at that place's door, inside. Every place is then one press away, for every person. Typing a letter in the open menu moves to the matching row.

**Your house on the green.** The five kinds with the new drawing (field, tree, boat, mountain, desert) show their own outside as a building on your lot. The other eight show a fenced lot with a gate and a sign naming the kind, until phase 6 draws them. This is true in both cases and waits on no art.

### One view outside the quarters

Turning lets a person see behind their own things. A shop and a street need no turn. With one view, each new place needs a quarter of the baking, a quarter of the file size and a quarter of the checks. The arrow keys also mean one thing everywhere outside the quarters.

### Camera and zoom

- **A room that fits** is shown whole, as today.
- **A place larger than the screen** is followed. The scale is chosen once from the viewport: about 14 units across on a computer and 8 on a phone.
- **Zoom has two steps,** near and far, on a button and on the plus and minus keys. A pinch snaps between them. Each step repaints the pictures once, behind the held copy the room already uses for a reframe. There is no continuous zoom: every scale is a full repaint of the pictures.
- **Reduced motion** jumps the camera when the gorilla nears an edge, as today.

### Drawing speed

Phase 3a opens with a half-day spike, as phase 1 did. It compares today's two layers with drawing every frame directly: the ground, then each visible picture from the shared sheet, culled to the screen. Direct drawing needs no layer memory, makes the camera free, and puts moving things in the same pass. I expect it to win for the town and to tie for a room, but that is an expectation, not a measurement.

Whichever wins:

- The ground of a large place is a few large shapes filled with patterns each frame, not one large picture.
- Only pictures on the screen are drawn.
- Layers, if kept, are the size of the viewport plus a margin, never the size of the place.
- The backing store is capped at two device pixels a CSS pixel.

Limits, on the gate's slowed browser: first paint at most 500 ms at 390 by 844 and 1440 by 900, no frame over 50 ms in 3 seconds of walking, and at most 96 MB of pixels a scene.

### Baked files against the 20,000 limit

The site has about 16,150 files and the bake has 181. `quarters-quick` holds the site under 19,000.

- **A place is one file**: `places/<id>.txt`. It holds the shell, the grid, the spots and every fixed fixture. Fixtures are never fetched alone, so they need no files of their own.
- **Outsides as buildings**: one file for each kind's step, 65 in all, made as the art exists (25 now).
- **Shared props** (trees, lamps, fences, signs): about 15 files.

The bake ends near 270 files. Raise `BAKED_MAX` to 300 in the same commit. Add a size ceiling: a place file is at most 200 KB compressed. When each old page becomes a redirect, its files leave the count.

## 3. Shops, and a large stock

The Depot sells 463 things for the picture and the keyboard, 258 of them flags. It also sells 106 quarters things, and kinds, styles and frames. No floor holds that.

**Stands.** The hall has one stand for each group the site already names: Head, Face, Neck, Back, Flags, Looks, Frames, Bandanas, Backgrounds, Nameplates, Cursors, Effects, Keyboards, Furniture, Walls and floors, Outside, Pets, Art frames, Kinds. Each is a drawn fixture showing a few goods. Beside one, the caption gives its name and its count, computed from the data.

**The stock sheet.** Enter or a tap opens the site's one sheet: a search field, the Grade filter, and a grid of picture cards. A card opens the item's view in the same sheet, with Back, so no sheet opens a sheet. Buy is there, as today. The sheet is ordinary HTML, so a keyboard and a screen reader use it as they use any sheet on the site. This is the same path for everyone, not a second page.

**The counter.** One spot searches every group at once.

**The showroom.** Part of the floor holds real baked furniture, about 24 things, chosen by the day and the season from the data. Walk up to a stove, hear its name, grade and price, and press Enter to see it and buy it. What is bought goes to the Cache, and the caption says so.

**Touch.** A tap on a stand walks there and opens it on arrival. A tap on the floor only walks.

**Panels.** `depot-page.js`, `depot-quarters.js`, `depot-keyboards.js`, `cache-page.js`, `trading-post-page.js` and `missions-page.js` each become a panel: `mount(el, opts)` in `src/assets/js/panels/`. A panel mounts in today's page or in a world sheet. The world reuses tested code, and the old page keeps working until its place has shipped.

## 4. A day in GuerillaTown, and the way back to typing

The site exists for practice, so each place has one action that leads to it.

| Place | Action | Leads to |
|---|---|---|
| The desk | Enter: "Start typing" | The typing test |
| The bookcase | Enter | The book being read |
| The trophy shelf | Enter | The three nearest achievements |
| The mission board, Central | Enter | Today's mission; each task links to where it is done |
| The map room, Central | Enter | Challenges, and the week's operation |

A person arrives at the desk in their quarters. The room already shows the day: the lamp is lit if they typed, and the mission card is current. They press Enter to type, or walk to the board. Typing earns GuerillaCoin, the Depot spends it, and Arrange places what was bought. The browser's Back returns to the world where they stood. That position is kept in this browser only, never in the profile.

**What changes by the day, with no penalty:** the sky and season, the showroom's selection, the art on the wall, the pets asleep at night, and the board. At Central a pennant flies for each day of the week's campaign done, read from the profile.

**What the world never does:** it takes nothing away for a missed day, it keeps no feature behind a walk, and it makes no claim to collect. Coins arrive as they do now.

No other people walk the green. The site is static, and live presence would need a service and moderation. Other people appear as quarters to visit.

## 5. Full screen

### Recommendation: a full-viewport layout

| Approach | For | Against |
|---|---|---|
| A larger stage in today's page | Least work | Header, bar and footer still take the screen; the complaint stands |
| The Fullscreen API | True full screen on a computer | Not offered for a page on some phones; the browser takes Escape to leave, which Arrange needs; it must start from a press, so a link cannot open it |
| **A full-viewport layout** | Works on every device and from any link; Escape stays ours; no prompt | The site's header is gone, so the world needs its own way out |

I recommend the third, with the Fullscreen API as one optional row in the More menu where the browser offers it.

### The layout

`src/_includes/layouts/world.njk`: the skip link, the stage, the controls, the caption, the sheets. No header, tab bar, breadcrumbs or footer. The stage is fixed to the viewport at `100dvh`, with `100vh` as the fallback.

**Controls, six in the first screen** (today's page has 14 to 16):

- Leave, at the top left: an icon and the word. It returns to the page the person came from, or to `/menu/you/`.
- GuerillaCoin, a count from the data.
- Places.
- More: Arrange, Turn left, Turn right, Zoom, Look around, Help, and Full screen where offered.
- While carrying, on any device: Turn, Set down, Put back.
- On touch, one action button for the thing beside the gorilla.

**The caption.** One line at the foot shows what the live region says. It wraps and is never cut.

**Escape,** in order: close a sheet, put back a carried thing, then move the focus to Leave. It never leaves the page by itself, so a stray press costs nothing.

**Page text.** "How quarters work" and each place's help open from Help. The next step's scaffolding stays a spot outside that opens its sheet.

**List view.** The quarters' List view goes when Look around ships and `screen-reader` passes on the world alone, since the stage is then the whole page.

### Resize, rotation and safe areas

- A `ResizeObserver` on the stage, settled for 150 ms, calls `scene.resize(box)`. A small change moves the window; a large one repaints behind the held copy.
- The viewport meta already has `viewport-fit=cover`. The canvas runs to the edges. The controls and caption are padded by `env(safe-area-inset-*)`.
- The stage sets `touch-action:none` and `overscroll-behavior:none`, so a drag never pulls the page.
- Browser zoom still works: at 200 percent the controls wrap and no text is cut.

### Focus and screen readers

- Tab order: skip link, Leave, the stage, the other controls.
- The stage alone has `role="application"`. The controls are real buttons outside it.
- A door changes the page's title and the address (`history.pushState`), keeps the focus on the stage, and announces the place and what it holds.
- **Look around** (L, or the More menu) lists what is in the place: each thing's name and where it is. Choosing one walks the gorilla to it. It is a menu inside the world, not a page. If the owner reads it as a plain list, see "Rules I would loosen", item 1.

### The calm standard

Each world page gets a ceiling of its own, set from its first measurement: no sideways scroll, no small target, no tiny text, one screen tall, about 25 words, 6 controls. Each is lower than the page it replaces. The old pages' ceilings leave with the pages.

### How the gates change

| Gate | Change |
|---|---|
| `calm` | The `/town/` pages join `scripts/lib/calm/pages.mjs`; the More menu, Places and the stock sheet are measured as things opened over a page |
| `world` | The canvas fills the viewport to a pixel at 390 by 844, 844 by 390, 1440 by 900, 1920 by 1080 and 2560 by 1440; again after a resize and a rotation; a press at a thing's middle still finds it afterward |
| `quarters-perf` | Reads the same marks on `/town/quarters/`; adds the memory limit at three device pixels a CSS pixel |
| `quarters-arrange` | Runs on `/town/quarters/`; adds touch: take out, turn, set down, put back |
| `screen-reader` | The stage's label, the caption's words, Escape's three steps, Places, Look around, a door's announcement |
| `quarters-quick` | Becomes `world-quick --place=<id>` (section 6) |
| `voice`, `public-clean`, `anchors` | The new words; the redirects |

## 6. The cost of a new place, and its check

A place is one module, `src/assets/js/world/places/<id>.js`: its rooms, openings, fixtures (drawn with the kit), ground, and spots. A spot has a name, a square to stand on, and an action. No scene code is written for a place.

| Place | Drawing | Notes |
|---|---|---|
| The green | 2 days | Reuses `art/outside/nature.js`; paths, fences, lamps, signposts |
| Building outsides: Depot, Central, Cache | 2 days | One view each |
| Supply Depot | 1.5 to 2 days | About 12 fixtures; shelf, rack, table and crate repeat |
| Guerilla Central | 2 days | Three rooms; the board, the wall, the map table |
| The Cache | Half a day | Crates and shelves from the Depot |
| The stall | Half a day | Open and shuttered |

`npm run world-quick -- --place=<id>`, node only, in seconds:

- every square lies on the drawing's floor;
- every door connects, and one leads out;
- every spot has a name, a free square beside it, and a way from the door;
- names are unique within the place, for Look around;
- every group of stock has a stand, so nothing sold is out of reach;
- no fixture is drawn off its footprint;
- the path count and the file's compressed size fit their ceilings.

`WORLD_SHOTS` keeps a picture of each place in both themes, by day and by night, for the owner's private progress page.

## 7. Visits

With accounts on, a profile's quarters part already carries the layout, and a visitor may walk.

- A profile keeps its small room and gains a Visit link to `/town/visit/?u=<handle>`.
- On the green, a signpost lists the people you follow who show their quarters. It is built only with accounts.
- A visit is read only. The caption names things. The door leads back to your green.
- Nothing new is sent or stored. The limit of 128 things applies.

## 8. The old pages

- Each place is a real page at `/town/<place>/`, so a link opens it directly and its title is right.
- When a place ships, its old page stays one release as it is. Then its address redirects in `src/_redirects`: `/you/depot/` to `/town/depot/`, and so on for the cache, missions, quarters and the Trading Post. A fragment such as `#quarters` carries across and chooses the stand.
- In the build without accounts, `/town/trading-post/` exists and shows the shuttered stall. Its sign says trading needs an account and this site has none. In the other build the sign is not written.
- The menus keep their rows for the Supply Depot, Missions, the cache and quarters. Each now lands inside its place.
- `anchors` and `links` check every old address.

## 9. Order of releases

| Release | What | Code | Gates |
|---|---|---|---|
| A | Phases 1 and 2, with the four fixes of section 1 | 2 days | `world`, `quarters-quick`, `quarters-arrange` with touch, `quarters-perf`, `public-profile`, `sync-e2e`, service tests |
| 3a | The full-viewport stage on the quarters alone: `world.njk`, the controls, resize, the drawing spike, the place descriptor, Look around | 5 to 6 days | `world` at five sizes, `calm`, `screen-reader`, `quarters-perf`, full release run (a new layout) |
| 3b | The green, the doors, Places, the one-view bake, `world-quick` | 5 to 6 days | `world-quick` for each place, `world`, `calm`, `voice` |
| 4 | Panels, and the Supply Depot | 5 to 6 days | `depot` gates on the panel in both homes, `world-quick --place=depot`, `calm`, `screen-reader` |
| 5a | Guerilla Central with Missions | 3 to 4 days | `missions` gates on the panel, `world-quick` |
| 5b | The Cache and the Trading Post | 3 to 4 days | `trading` gates in both builds, the closed sign |
| 5c | Visits | 2 days | `public-profile`, service tests |
| 6 | The eight outsides as they are drawn; yards; the redirects | 2 to 3 days | `quarters-house`, `anchors`, `links` |

Code: 27 to 33 days. Drawing: about 9 days besides, plus the eight outsides, which are the owner's to order.

## 10. Risks

- **Speed on a large screen.** A full screen at 2560 by 1440 paints four times the pixels of today's stage. The spike and the pixel cap answer this; if they do not, see "Rules I would loosen", item 3.
- **Phone memory.** Pixel budgets are enforced by a gate, but a real phone must be tried before 3a ships.
- **The panels.** Six pages are refactored. Each keeps its own gates through the move, and each old page stays one release.
- **Screen readers.** `role="application"` behaves differently across readers. The hand tests in `notes/` must be run again on the full-viewport page.
- **Art supply.** The green and three buildings need about 9 days of drawing before 3b and 4 can ship.
- **Redirect count.** `src/_redirects` has 1,066 lines. Five more are safe; the limit should be checked in `links`.

## 11. Rules I would loosen

Proposals, decided by the owner on December 9, 2026: 1, 3, 4, 5 and 6 accepted; 2 declined.

| # | The rule as it stands | The change | Gain for the user | Lost or risked |
|---|---|---|---|---|
| 1 | No separate plain list pages for screen readers | Confirm that Look around, a menu inside the world, is allowed. If it is not, allow it | Without it a blind person must walk every square to learn what a place holds | It is a list, and it must be kept true to each place; `world-quick` checks that |
| 2 | Calm ceilings only go down | Let the results card's More menu gain one row, "Back to GuerillaTown", shown only when the run began at the desk | A clear way home after a run, where today only the browser's Back serves | One ceiling rises by one, and the precedent |
| 3 | First paint at most 500 ms at every size | Hold 500 ms at 390 by 844 and 1440 by 900; allow 700 ms at 2560 by 1440 | A sharp picture on a large screen, where the other choice is a softer one | A slower first paint for the largest screens |
| 4 | The stage has a fixed shape (8 by 5, and 3 by 4 on a phone) | The world's stage has no fixed shape | The whole screen, as the owner asked. Phase 3a depends on this | A spot's place in percent no longer holds; the world has no such spots |
| 5 | The voice asks for sentences | Let the caption use fragments: "Stove. Rare. 150 coins." | A screen reader user hears these hundreds of times; short is kind | `voice` needs a rule for the caption |
| 6 | Calm is measured at 390 by 844 and 1440 by 900 | Add 844 by 390 and 1920 by 1080 for world pages | A full-screen page is judged at the sizes where it differs most | About a minute more in each build's run |

I would keep Lucide icons only: goods and buildings are pictures, which the rule already allows. I would keep "text is never cut off" and "every sentence true in both builds" as they are.

## 12. Open questions for the owner

1. **Full screen: a layout or the browser's API?** I recommend the full-viewport layout, with the API as an optional row. It works on every device, and Escape stays free for Arrange.
2. **Does full screen ship before the town?** I recommend yes, as 3a. Every place is then built and gated once.
3. **One view outside the quarters?** I recommend yes. It quarters the drawing and checking of each place, and a shop needs no turn.
4. **Is Look around allowed?** I recommend yes. It is the difference between a world a blind person can use and one they can only enter.
5. **Does the quarters' List view go?** I recommend yes, once Look around ships and `screen-reader` passes without it.
6. **The eight kinds with no new outside.** I recommend a fenced lot with a sign until each is drawn, so the town does not wait on art.
7. **More than one of a thing.** I recommend not in these phases. It changes the coin ledger, trading and sync. The layout can take an instance number later without a new version, if the rule in section 1, item 7, ships first.
8. **The friends' signpost in the build without accounts.** I recommend it is not built there. The Trading Post stands closed by the owner's decision; a second closed thing adds a dead end and no use.
9. **Does the gorilla wear your gear as it walks?** I recommend not yet. Each item would need drawing for each facing.
10. **Where a person arrives.** I recommend at the desk in their quarters, or where they last stood in this browser.
11. **Other people on the green.** I recommend none. It would need a live service and moderation.
12. **How long an old page stays before it redirects.** I recommend one release after its place ships.

## Decided while building 360

Each follows the plan's reasoning; the owner may overrule any of them.

1. **Your lot shows your outside as a plot, fitted.** The outsides are whole plots, 8 to 27 units across (the Treehouse village's at step 5 is the widest), so none fits a lot of 12.5 by 7 at the green's own scale. The lot draws the quarters' own outside (`quarters/iso/outside.js`), found by its pixels and fitted to the lot at most 0.6 of the green's scale. It is your house on your lot, a little smaller than the buildings around it. Answered the same day: phase 6 bakes each house alone at full scale for the green, as section 2 proposes, and the lot grows to fit.
2. **Your lot is not walked into.** The whole lot is blocked, and its door is its gate on the path. Walking onto a scaled plot would put the gorilla out of scale with it.
3. **Step outside goes back to the green only when the person came in from the green.** Kept as it is for now (answered the same day). Opened from the You menu or a link, Step outside still shows the house from outside, where the kind, the style, the outside's places and the next step are. Every quarters gate keeps its meaning. The room's own door says "Enter goes out to the green" and goes there from any arrival.
4. **No door stays on one page yet.** Every building's door opens its existing page, so `history.pushState` has nothing to do in 3b; the mechanism waits for the first inside (release 4). The green announces itself and the door beside the gorilla on arrival, which is the door's announcement for now.
5. **Places lives on the green's bar only.** Adding it to the quarters' bar would raise that page's calm ceiling, which may only go down. The quarters reach the green by its door.
6. **No zoom yet.** The scale is chosen once from the window: 44 pixels a unit under 700 px, 56 to 1,600 px, and 64 above. Near and far (section 2) come with the Depot, where reading a stand needs them.
7. **A place draws at most 1.25 device pixels a CSS pixel, and paints its fixtures by region.** Measured on December 9, 2026, on the gate's slowed browser: the green painted whole at the screen's own ratio held over 50 MB and cost 14 to 24 ms of work a frame, since this software canvas rasterizes large bitmaps inside each draw. With sheets of at most 2 million pixels, the fixtures painted for the backdrop's region alone (the gorilla's surroundings first, then the rest in one batch once idle), a backdrop a tenth of a viewport wider, and the ratio capped, it costs about 1 ms a frame, paints first in 160 to 500 ms, and holds 18 to 39 MB. The quarters keep their own ratio and one sheet.
8. **Night and the seasons outdoors are colors, not drawings.** The green takes the outsides' own tokens for the hour (`outside/scene/lib.js` tokens), and a season gives the leaf and moss tokens other colors (marigold and pumpkin in autumn, snow in winter, with snow on the grass), as the outsides turn their leaves. Only the lit lamps and windows, and the lamps' pools on the ground, are baked a second time.
9. **The stall's words are in the page, per build.** The shuttered stall's sentence lives in `src/town.njk` inside the build without accounts, so no sentence of it is written where it would be false. What's new names only what is true in both builds, and the open stall inside the accounts condition.

### Critical Files for Implementation

- /home/user/gt-world/src/assets/js/world/scene.js
- /home/user/gt-world/src/assets/js/world/room-page.js
- /home/user/gt-world/scripts/world-bake.mjs
- /home/user/gt-world/src/assets/js/quarters/iso/camera.js
- /home/user/gt-world/src/assets/js/pages/depot-page.js
## Decided while building the Depot

Each follows the plan's reasoning; the owner may overrule any of them.

1. **The panels were already made.** `panels/depot.js`, `depot-quarters.js`, `depot-keyboards.js`, `cache.js`, `trading-post.js` and `missions.js` mount anywhere (`panels/host.js`) since an earlier session, and /you/depot/ is unchanged. The world's sheet is a new panel, `panels/depot-stock.js`, built on the same engine and the same item views, because the plan's stock sheet (search, the Grade filter, picture cards for one stand) is not the Depot page's layout of shelves.
2. **The stock lives in the one sheet.** The site's item sheet (`#item-sheet`) shows a stand's cards; a card fills the same sheet with the item's own view (gear, a quarters thing or a keyboard, by the code every place uses), and Back in the sheet's head returns to the cards with the focus on the card pressed. Only the town's pages carry the stock and Back (`itemSheetStock`), so every other page's sheet is as it was.
3. **The green and the hall are one page.** `/town/` and `/town/depot/` are the same page opened in a different place (`partials/town/page.njk`). The Depot's door, and Supply Depot in Places, enter the hall with `history.pushState`, change the title, the visible names, the help row and the stage's label, and keep the focus on the stage; `popstate` brings the green back at the Depot's door. The hall's own door goes Back when the green is the page before, and otherwise to /town/ by a new entry.
4. **The hall always opens at its door.** Where a person stood is kept for the green alone; the hall is small enough that its door, beside the counter, is the right place to begin.
5. **Stands are named as the plan names them,** in the plural where the Depot's shelves are singular (Flags, Frames, Bandanas, Backgrounds, Nameplates, Cursors), and Kinds and styles as the Depot's shelf. The list is one module, `engine/depot-stands.js`, which the place, the panel and world-quick share; world-quick fails when a group sold has no stand.
6. **A stand's count is what it has on sale today,** owned or not, computed from the data when the person walks up: "Head. 15 on sale. Enter opens it." The cards show what is on sale and what you own, as the Depot's shelves do; what is earned and not yours is left to /you/depot/'s See all.
7. **The counter shows nothing until you type,** then at most 60 cards, with "60 of N shown. Type more to narrow it." Nearly 700 cards at once would draw slowly and read as noise.
8. **The showroom's 24 things** are chosen from every floor thing sold that fits a mat of 2.5 by 2 units (37 today, rugs and the hammock among them): the season's own first (the stove in winter, the hammock in summer), the rest in an order seeded by the date and the season, so a day shows the same choice on every device. Walking up says "Wood stove. Rare. 150 coins. Enter opens it."; Enter opens its view alone, with no Back, since no stand stands behind it. What is bought waits in your cache, and the caption says so.
9. **Look around lists everything,** the door, the counter, 19 stands and 24 things (45 rows), in a menu that scrolls; Places keeps its six rows, and in the hall its Supply Depot row goes to the hall's door.
10. **No zoom yet.** At the green's scales (44, 56 and 64 pixels a unit) every stand's sign reads on a phone and on a computer (screenshots of December 10, 2026), so near and far wait for a place that needs them.
11. **The hall is indoors:** it takes the theme's own colors, not the outdoor hour's, and its lanterns light from dusk as the green's do.
12. **Stands are drawn plainly:** a shelf or a table with a few small goods in the group's colors (hats, pots, cloths, flags, frames, boards, little houses), not the items' own pictures, which the sheet shows. The showroom holds the real baked things.

## Decided while building Central

Each follows the plan's reasoning; the owner may overrule any of them.

1. **One room, not three.** The plan's table names a briefing room, a wall of ranks and a map room. Central is one headquarters of 24 by 16 units: the briefing room with the mission board, and the map room set off by a low wall with an opening. The wall of ranks waits for a phase that has something to show on it; a fixture with nothing to do would be a dead end.
2. **Only the board and the map room have spots.** The benches, the flag, the cabinets, the radio desk, the duty desk, the globe and the map drawers are plain fixtures, as the Depot's crates and barrels are. Look around lists three rows: the door, the board and the map room.
3. **The sheets are the Missions panel.** The board opens the site's one sheet on `panels/missions.js` as /you/missions/ shows it in each build. The map room opens the same panel showing only its campaign section, which holds the week's operation (from December 14, 2026) and the seven marks. Challenges have no panel, so the map room's sheet links to /challenges/ instead of building one.
4. **Pennants are only for days done.** Seven hooks hang on the rail every day; a pennant hangs from a hook only when that day's mission is done. A missed day shows an empty hook, nothing taken down, and the rail is the week's, so it starts empty each Monday as the campaign does.
5. **Central always opens at its door,** as the hall does, and is indoors: it takes the theme's colors, not the outdoor hour's.
6. **The board's sentence names the tasks in full** ("Today: Finish five runs and finish a run at your usual speed or faster."), since the short names on the Missions page ("Usual speed, 1 run") do not read as a sentence.
7. **Pennants and the board's words are read when Central is entered.** A run in another tab while Central is open updates the sheet (the panel repaints on every save) but not the rail until the place is entered again.


## Decided while building the Cache and the Trading Post

Each follows the plan's reasoning; the owner may overrule any of them.

1. **Three fixtures in the Cache, one for each part.** The Cache panel opens at a part (You, Keyboards or Quarters, its switch) and at nothing finer, so the parts are the groups a fixture stands for: a gear rack and a keyboard shelf on the north wall, and the quarters shelves on the west wall. The You part is named Gear on its rack, as the Cache counts it ("Gear 2 of 4"); "You" alone does not name a thing on a wall.
2. **A part's count is what the Cache lists in it,** computed from the profile when the Cache is entered: gear owned that is not a keyboard, keyboards owned, and quarters things, kinds, styles and frames owned. "Gear. 3 owned. Enter opens it.", or "Nothing yet" for none.
3. **The sheet is the whole Cache, opened at the part.** Its title is "Your cache" and the panel's switch stays, so a person can move to another part without leaving the sheet. A row opens the thing in the same sheet, to wear, place or sell back, with Back to the Cache and the focus on the row.
4. **Six things of yours stand on the storeroom floor.** It was cheap: the Depot's showroom already stands baked things on mats. The mats hold quarters things you own and have not placed that stand on the floor and fit a mat, the first six by name; each is a spot, and Enter opens its view alone, with Place and Sell back, through the Depot's stock code. Smaller things on the shelves are drawn plainly, as the Depot's stands are; the sheet shows their own pictures.
5. **The Trading Post is a small market hall with one spot, the counter.** A counter under an awning, shelves of goods, tables, crates and a flag. Look around lists two rows, the door and the counter; another spot would open the same sheet and add a dead end.
6. **Without accounts there is no hall.** `/town/trading-post/` opens the green at the shuttered stall and reads its sign (section 8); once drawn, the page's title is the green's, since that is what it shows. The hall's help row in More, its help sheet and What's new's line about it are written only in the build with accounts. The place's baked file is in both builds: it holds names, not sentences.
7. **A panel's thing shows in the same sheet, with Back.** The Cache's rows and the Trading Post's listings and offers fill the one sheet with the thing's view, as the Depot's cards do. The Trading Post's own "List an item" sheet and its confirmation still open over it, as on its page: a trade's second confirmation must stand apart from what it confirms.
8. **Signed in or out, as on the Trading Post's page.** In the town the panel's signed-in part is shown from the account in this browser, without loading the account page's code; signed out, the one Sign in row shows.
9. **Both places always open at their door, and are indoors,** taking the theme's colors, as the hall and Central do.
10. **/you/cache/ and /you/trading-post/ are unchanged,** and their gates pass on them. They redirect one release after this one ships (section 8), when the owner says so.

## Quarters on a phone (release 396)

The owner's report on a phone, December 10, 2026, with screenshots of the Trapper's hut: "There is entirely too much text and menu items here, I don't need it to provide detailed instructions to the user, that's for the guide and i modal. i modal goes in the ... menu. No need to show the controls or on screen descriptions of what the guerilla is doing. Reduce buttons to buttons only no text. No need to show the step it is on. Also the quarters goes from 2d then 3d it shouldn't show the 2d at all. Overall the controls for picking up and putting down seem a bit janky."

### Decided

1. **Nothing written over the stage.** The room's help line, the step, the coins and the caption are gone from view. The keys stay the room's description for a screen reader (`#qworld-help`, visually hidden), the step is said to a screen reader alone, and what the gorilla is beside or doing is said in the live regions as before. The coins are the Supply Depot's.
2. **The controls are in How quarters work, in More, and in the guide.** The separate help button is gone. The window gained Arranging, and Keys, which names walking too, and its other rows were cut: 300 words where it was 315, and no taller. It is two presses now, More and then its row, as the owner asked; calm's one raised figure is that window's depth, from 1 to 2, within the standard's two levels.
3. **Icons alone.** Leave (chevron-left, the site's way back; log-out read as signing out), Step outside (door-open), More, Turn, Set down and Put back, and on the town's pages Leave, Places and More: 44 px, each with an aria-label and a tooltip of the same name. The town's touch action button keeps its words, since they name what it opens ("Open Head").
4. **The town shows no name.** The green, the Depot's hall and Central each look like nowhere else, and the page's heading and title name the place for a screen reader, so the name over the stage was the same words a second time.
5. **No flat picture first.** The outside drew today's flat drawing first and swapped in the new drawing once its code arrived, on a first visit and each time you stepped out. A step the new drawing has now shows a placeholder of the drawing's size in the sky's colors, with no spots, until the drawing is ready. The eight kinds and the styles that have no new outside yet still show their flat outside, which is their only drawing; the room inside was never flat.
6. **Arrange still turns picking up on.** A tap on a thing with Arrange off says its name and walks the gorilla there, as before; with Arrange on, a tap holds it. Asked of the owner below.

### Rough edges found, and fixed

Found by driving the room with Playwright on the build of December 10, 2026: a touch screen at 390 by 844 (taps, and finger drags sent as touch events) and a mouse at 1440 by 900 (clicks, drags, sweeps across the room and off it, the wheel), sampling on every animation frame whether the thing held was drawn and whether the page scrolled.

1. **A held thing could not be dragged by a finger.** With a thing held, laying a finger on the room set it down at once where the finger landed. Now a press while holding starts a move: the thing follows the finger, and it is set down where the finger lifts.
2. **A thing jumped when it was picked up.** A tap or a click on a thing moved it at once to the gorilla's side, 110 px for the stove and 90 px for the mug on a phone, as if carried by the gorilla. Now a thing picked up by a press stays where it stood, drawn in the same place, until the pointer moves it; E still lifts the thing beside the gorilla into its hands.
3. **A tap off the floor set the thing down.** A tap on a wall or the sky, while holding, set the thing down where it last was. Now it does nothing.
4. **A drag let go where a thing does not fit sent it back.** It was put back across the room, where it came from. Now it stays held where it was let go, its squares red, and the room says why; a tap where it fits, or Set down there, places it, and Put back returns it.
5. **Every pointer move laid the room out again,** dozens of times a second, though the thing moves a square at a time. Now only when the square under the pointer changes. A cancelled touch (the browser taking the gesture), not seen in the runs, now keeps the thing held rather than leaving a drag open.
6. **The words over the room covered a third of a phone's screen** while holding (the help line, the three worded buttons and the caption, in the owner's screenshots). Gone, as above.
7. **A thing vanishing while held,** reported earlier, was not reproduced: over about 200 frames for each of the stove, the mug, the shelf and the cat, held and swept across the room, the walls and off the canvas, and a stove dragged by a finger, it was drawn on every frame, and the page never scrolled. `check-quarters-arrange`, Quiet, now checks every frame of a held move by touch and by mouse.

### Left, and the owner's answers (December 10, 2026: "I'll take your recommendations")

- **The thing held moves a square at a time,** half a unit, not continuously under the finger. Recommended next, and **the owner agreed**: the held thing glides under the finger, with the ghost snapped below it. Done in release 399, below.
- **Should a tap pick a thing up without Arrange?** Recommended: no. A tap on a thing walks the gorilla to it, which is how a phone walks; one switch in More keeps a stray tap from lifting the stove. **The owner agreed:** Arrange stays the switch. `check-quarters-arrange`, Smooth, holds it.

## Smooth motion and the outside's band (release 399)

Decided December 10, 2026, under the owner's authority:

1. **A thing held follows the finger or the mouse continuously.** Its picture is copied once onto a canvas of its own over the room and moved by a transform, so a move costs no drawing; the squares where it would land snap below it, green or red, on a second canvas painted only when they change; the room is not drawn again until the thing lands, and the float goes in the frame the room draws it in place. Keyboard carrying stays square by square. Measured in the slowed browser: no frame over 17 ms, no draws of the room, 0.4 to 0.6 ms for each painting of the squares, and the thing within 1 px of the pointer.
2. **A tap picks nothing up unless Arrange is on.** Confirmed by touch and mouse, and held by the gate.
3. **No band behind the outside.** The new outsides draw no sky of their own; the page painted their sky beside, above and below the drawing but not behind it, so the stage's ground showed through its box. The view now paints the same sky behind the drawing.

While doing it, two older costs came out: the gorilla's rest redrew the whole room every frame while it held anything, and a flame's flicker redrew it during a drag.

## Decided while redirecting the old pages (release 431)

Each follows section 8; the owner may overrule any of them.

1. **A fragment names a spot.** Besides the old pages' own fragments, a place reads a spot's id: `/town/central/#board` and `#map`, `/town/cache/#gear`, `#keyboards` and `#quarters`, `/town/depot/#<stand>` and `#counter`, and `/town/trading-post/#counter`. The gorilla stands at the spot and the spot opens, as Enter would. A fragment that names nothing opens the place at its door.
2. **The menus land at the door; a link that asks for missions opens the board.** The menus' rows go to the places, as section 8 says. The results card's See all missions, its mission notes, the inbox, the Pay book's mission rows, the item sheet's Missions button and the Games page's row ask for the missions themselves, so they open `/town/central/#board`. A plain redirect from `/you/missions/` lands at the door, since an old address carries no fragment to say otherwise.
3. **An item's card opens with its stand behind it.** `#item-<id>` and `#item-q-<key>` open the item's view, and Back shows its stand's cards with the focus on its card. The old parts `#you` and `#quarters` stand the gorilla beside Head or Furniture without opening a sheet, since a part is many stands; `#keyboards` is one stand, and opens.
4. **The panels' markup lives in the town page.** Each place's page holds the Missions, Cache and (with accounts) Trading Post markup in an inert template (`partials/town/panels.njk`), which `panels/host.js` copies into the sheet. No page under /you/ is fetched any more, and no fragment file stands at an address of its own.
5. **The Depot page's own panel went with it.** `panels/depot.js` (its shelves, See all, the sheet of country flags, the two columns and the try-on picture) had no place to mount, so it was removed, with the shelf code in `depot-quarters.js` and `depot-keyboards.js` that only it used. The hall's stands, its counter and its sheets do that work.
6. **The inbox's finished trade opens the counter.** Its Open had no offer to land on and went to the old page; it now goes to `#counter`.

Left for the owner:

- **Earned things not yet yours** (the Airship, the gold keycaps, the 100-day keyboard and the like) showed under See all on the Depot's page, with how to earn them. The hall shows what is on sale or owned, so nothing shows them now. Recommended: a line on each stand's sheet listing what is earned there and how, read from the same data.
- **The panels' help.** How missions work, How GuerillaCoin works, How outfitting works and How the Trading Post works were the old pages' information sheets; in the town the panel's title block is hidden, so they cannot be opened, and the guide holds the same facts. Recommended: fold their few rows that are not walking into each place's own help (How Guerilla Central works, and so on).

## Later, after the week resets

- The friends' signpost on the green.
- Moving /you/quarters/ to /town/quarters/, with its redirect.
- The quarters room's speed at 1280, if the quarters-speed release does not fully fix it.
- Rows for the eight outsides as they are drawn.
- New pictures in the guide of the Supply Depot's hall and the mission board. The pictures of the old pages came out with them (release 431).

## Decided while building the lot (release 408)

The owner's answer to decision 360, item 1: "phase 6 bakes each house alone at full scale for the green, as section 2 proposes, and the lot grows to fit." Each choice below follows the plan's reasoning; the owner may overrule any of them.

1. **Every kind's step with the new outside is baked: 25 houses.** Field, the Treehouse village, the Houseboat, the Mountain cabin and the Desert outpost, steps 1 to 5, one file each (`houses/<kind>-<step>.txt`), by day and lit, in the green's one view at its scale. The bake goes from 186 to 211 files, under its ceiling of 300, and the site stays far under 20,000. The largest file is 23.6 KB compressed (the Mountain cabin's Lookout); world-quick holds each under 36 KB. Nothing had to be left out for room.
2. **What "alone" leaves out.** The plot and what is laid on it (its slab, paths, lawns and the dirt yard), and the scenery the outside frames the house with: the Mountain cabin's ridge and rocks, Field's trees, bushes, fences, hedges and flagpole (its cloth is painted apart from the drawing, so the pole stood bare), and the Treehouse village's ferns at the plot's corners. What belongs to the house stays: the trees that hold the treehouses, the Mountain cabin's pines and woodpile, the Desert outpost's palms and walls, Field's camp beside the Tent.
3. **The Houseboat keeps water.** A boat on grass reads as wrong, so it floats in a pond of its own water cut to the hull, a margin of 0.8 around it. This is the one house with ground of its own.
4. **The green grows from 20 to 25 units deep.** The widest house is the Treetop village, 24.5 units, and the deepest is Field headquarters, 9.4. Section 2 said the green never grows; the owner's answer that the lot grows to fit could not be met inside 28 by 20 without shrinking the house again. Your lot now lies in a band along the south, 25.2 by 11 units, beside a new lane down the east side. The avenue stops at the stall's lane, which runs on to the new one; the lamps, trees, bushes, flowers and the south and east fences moved to suit. The buildings, their doors and the street did not move.
5. **The lot grows to fit, and is blocked alone.** A house stands against the lane and the band's north edge; its lot is the house and a margin of 0.3 (`world/lot.js`). The baked grid blocks no lot; the page blocks the one it shows, so a Tent's lot is small and the rest of the band is grass to walk on.
6. **The lot stays unwalkable, its gate the door** (decision 360, item 2, kept). At full scale the doors are up ladders, on decks, on porches and on boats, which the gorilla cannot climb; a walk into the lot would end at a wall. The gate is on the lane beside the house's own way in, and arriving there names the house: "Your quarters, the Two trees. Enter goes in."
7. **Yards.** Field's garden bed is part of its house, since the outside always draws it. The thing a person sets at the Yard is a baked thing already (all six are in the catalog), so it stands on the lot in front of the house at the yard's own place along it, and the lot reaches to hold it. It stands in front, not at the art's own yard place, because that place lies inside the house's box, and the green draws the house as one picture: a thing inside it could not be sorted between its parts. The Door, Roof and Country flag things are not shown on the green: the outside draws them into the house itself, for each person, and a bake for each mix of 15 things and the flags would not fit.
8. **Night and seasons follow decision 360, item 8.** Each house is drawn once in summer; the green's tokens turn its leaves and grass by the season. From dusk its porch lights, lamps and lit windows glow, drawn as the outsides draw them (a second picture in the same file). A snowy roof, which the outside draws in winter, is not drawn: seasons are colors here.
9. **A kind with no new outside, or a step with a style chosen,** shows the fenced lot with its sign (section 12, question 6), moved into the band with its gate on the lane.
10. **Speed holds by drawing less, not by drawing smaller.** A house at full scale first cost a frame 22 to 35 ms at 1440 by 900 on the gate's slowed browser. This software canvas paints a frame at once, inside it, when the frame draws from more than about 32 MB of bitmaps or draws anything faintly. So a house is cut into tiles of 320 points, painted together after the first paint and kept; a place's sheets are a quarter of a million pixels; long fences are built in runs; the gorilla seen through a thing is drawn from a faint copy made once; and in a place it counts as covered only where a picture's pixels cover it. The Treetop village at 1440 by 900 now paints first in 257 ms (main: 270 ms with the fitted picture), with a frame's work 0.8 ms at the median and 1.8 ms at the 95th percentile; every kind's fifth step meets the marks at 390 by 844 and 1440 by 900. A house costs about 9 MB more of pixels held than the fitted picture did (44.5 MB against 35.8, of a limit of 96).

## Decided while building visits

Each follows the plan's reasoning (section 7); the owner may overrule any of them.

1. **A visit is its own page,** `/town/visit/?u=<handle>`, written only in the build with accounts, since a build without accounts has no public profiles. It is not one of the town's places in `partials/town/page.njk`: those are drawn from baked places, and a visit is a person's room, drawn by the same code as the profile's small room (`publicWorld`, on `mountRoom` with `readOnly`).
2. **Its bar is the quarters' bar, not the green's:** Leave, back to the profile; a door icon, Out to your green, that goes to `/town/`; and More, with Look around and Full screen. Places is left out: a visit is in somebody else's room, and the door already leads to your own town.
3. **Enter in the doorway leads to your green too.** A read-only room used to ignore Enter; it now calls the page's way out when one is given. The profile gives none, so its small room is unchanged.
4. **No help window.** The keys are the room's description for a screen reader ("Arrow keys or WASD walk. Escape leaves the room."), and walking by touch is a press, as everywhere in the town.
5. **One sentence and a way back,** chosen by what went wrong: quarters hidden ("<handle> does not show their quarters.", back to the profile), a codename the service does not know, an address with none, or a service out of reach. Each is said in the live region as well.
6. **The profile and a visit draw the same things.** The profile's code for the Art place's piece, the desk keyboard and the pet moved to `publicParts` in `quarters/public-room.js`, so a visit shows them exactly when the profile does. The gorilla walking is the plain one, as on the profile: the summary carries no gear.
7. **Calm measures the page with no codename,** since the gates have no account service to draw a room from. Its ceiling is that first measurement.
8. **The friends' signpost on the green waits.** It is not small: the green would need the list of people you follow who show their quarters, which is a new request to the account service from every green, a new spot on a baked place, and a menu of its own. It belongs with the next release of the town.
