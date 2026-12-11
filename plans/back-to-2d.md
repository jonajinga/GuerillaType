# Back to 2D: the quarters and the four places as plain pages

Written December 11, 2026, from the code, the git history, CHANGELOG.md and the What's new entries on main at release 424. Nothing here is built. It waits on the owner's answers to the decisions in section 9.

The owner, December 11, 2026: "I'm afraid I went too far with the 3D work. I want to revert back to a simple 2D quarters, supply depot, cache, trading post, and missions board (missions board can simply be the website page like it is without the 3D version.)"

This plan replaces `plans/world.md` and `plans/world-town.md` once the owner approves it. Those two stay in the repository as the record of what was built.

## 1. What the 3D work is

The quarters went through three stages. The names are used in the rest of this plan.

| Stage | Releases | What a person saw |
|---|---|---|
| **Flat** | 197 to 334 (November 29 to December 7) | A flat picture of the room and of the outside, eight by five. Each place in the room (Desk, Wall, Window and the rest) is a button on the picture that opens its choices. One thing stands in each place. |
| **Drawn house** | 335 to 350 (December 7 to 9) | The inside drawn at an angle, room by room, with four views to turn through. Still places and buttons, still one thing in each place. Five kinds (Field, the Treehouse village, the Houseboat, the Mountain cabin, the Desert outpost) got a new outside in the same angled drawing (releases 335, 338, 345, 347, 348). The other eight kinds and the twelve styles kept their flat outside. |
| **World** | 351 to 423 (December 9 to 11) | A canvas. A gorilla walks the room; things are picked up and set down anywhere (Arrange). Then the page filled the whole window, and a town grew around it. |

On December 10 the owner called the flat picture "2d" and the angled drawing "3d" ("the quarters goes from 2d then 3d it shouldn't show the 2d at all"). So "simple 2D quarters" most likely means the Flat stage. The Drawn house is the other reading. Decision 1 asks.

### The World stage, release by release

| Release | What it brought |
|---|---|
| 351 | The room on a canvas, walking, Arrange, the Cache sheet, the saved layout, the world bake in the build |
| 365 | Room rules, and turning things with the mouse |
| 374 | The quarters page fills the whole window: no header, tab bar or footer |
| 377, 394 | The gorilla drawn in the room's view, and with the logo's face |
| 378 | The green: GuerillaTown outdoors, doors, the Places menu |
| 384 | The Supply Depot's hall, with stands, a counter and a showroom |
| 387 | Guerilla Central, with the mission board and the map room |
| 396, 399 | A quieter room on a phone; held things follow the finger |
| 398 | The Cache's storeroom and the Trading Post's hall |
| 406 | Visits: walking another person's quarters (accounts only) |
| 408 | Your house on the green at full size |
| 422 | The room made faster on a wide screen |
| 423 | The four old pages under /you/ removed, and their addresses redirected into the town |

### Where it lives in the code

- `src/assets/js/world/`: the scene, the walker, the layout engine, the grid, the painter and five places. About 4,600 lines.
- `src/assets/js/pages/town-page.js`, `visit-page.js`, and most of `quarters-page.js` (1,321 lines).
- `src/town.njk`, `town-depot.njk`, `town-central.njk`, `town-cache.njk`, `town-trading-post.njk`, `town-visit.njk`, `partials/town/`, `layouts/world.njk`, `pages/world.css`.
- `panels/depot-stock.js`, `engine/depot-stands.js`, `engine/layout-public.js`.
- `scripts/world-bake.mjs` and its helpers. It runs in every build and writes `_site/assets/world/baked/`: 211 files, about 10 MB (the catalog, 115 things, 65 shells, 5 places and 25 houses).
- Gates: `world`, `world-quick`, `quarters-arrange`, `quarters-quick`, `room-rules`, and the world halves of `quarters`, `quarters-items`, `quarters-perf`, `pets`, `public-profile`, `screen-reader`, `sync-e2e`, `panels`, `info-sheets`, `depot`, `missions`, `trading-post` and `calm`.

## 2. The 2D versions, and whether each comes back as it was

| Page | Last worked in 2D | Comes back from history? |
|---|---|---|
| Supply Depot, `/you/depot/` | Release 422, live until December 11 | Yes, whole. |
| Your cache, `/you/cache/` | Release 422 | Yes, whole. |
| Trading Post, `/you/trading-post/` (accounts only) | Release 422 | Yes, whole. |
| Missions, `/you/missions/` | Release 422 | Yes, whole. |
| Quarters, Drawn house | Release 350 | Largely. Every drawing module is still in the tree. The page's script, its template and the profile's room changed by about 560 lines since. |
| Quarters, Flat | Release 334 | Largely. The flat drawings are still in the tree (the Depot's cards and the outsides use them). Release 335 removed about 250 lines that put the flat room on the page; they come back from history. |

**The four pages were tried.** Release 423 reached main as one merge (`cf05cd737`). Reverting that merge on today's main applies cleanly to the other 93 files of the merge. Only CHANGELOG.md and the What's new entry conflict, and both are kept as they are, since they are history. The reverted tree was built with accounts on and photographed for the board.

### What changed since, that a restored page must meet

- **Items.** Nothing was added to any catalog between release 422 and today, so the four pages return with every item. The quarters catalog is the same at releases 334, 350 and today: 89 things, 13 kinds, 12 styles and 6 frames. Keyboards (303 to 326), pets (308), walls and floors (288) and the art frames (253) all came before 334. So neither quarters stage lacks a thing a person can own.
- **The account service.** No table and no route was made for the town. The service's only part in the 3D work is that a public summary may carry `quarters.layout`, cleaned by a module it shares with the site. That stays accepted (section 4).
- **The card rules of December 9** (clean cards, no fact twice, counts as "4/15", names on one line and never cut). The four pages were live under those rules until this morning and their gates held them. The restored quarters page was last live before them, so it is measured against them in its release.
- **The phone report of December 10** ("entirely too much text and menu items", icons for the bar, no step shown, help in the guide and the information button). It was said of the 3D room, but it holds for a 2D page too. The 2D quarters page returns with its title row, the picture, and little else.
- **Text never cut off, Lucide only, every feature on, true in both builds.** All four pages met these at release 422. The Trading Post exists only with accounts, and its menu row and What's new line stay inside the accounts condition.
- **Calm ceilings.** See decision 6. The 2D quarters page cannot fit under the ceilings set for the full-window page.

## 3. The standard to return to, page by page

Every page below is an ordinary page of the site: the header, the tab bar on a phone, the footer, the way back to You. None fills the window, and none has a canvas, a gorilla or a door.

| Page | Address | What a person sees |
|---|---|---|
| **Your quarters** | `/you/quarters/`, and `#inside` for the room | A picture of the quarters from outside. The door is a button that goes inside. Inside, a picture of the room; each place is a button named for what stands there ("Desk: nothing yet") that opens its choices. Kind and Style under the outside. The next step as scaffolding, with what it needs. List view for the same choices as rows. |
| **Supply Depot** | `/you/depot/` | Shelves of gear, quarters things and keyboards, with search, the Grade filter, See all, the flags sheet and the try-on picture. Earned things not yet yours show under See all with how to earn them. |
| **Your cache** | `/you/cache/` | What you own in three parts (You, Keyboards, Quarters). A row opens the one sheet: wear, place, put away, sell back. |
| **Trading Post** | `/you/trading-post/`, accounts only | Listings, offers, List an item. Signed out, one Sign in row. |
| **Missions** | `/you/missions/` | Today's mission, the week, the month and the year, the campaign's seven marks. Back under Progress in the You menu, where release 407 put it. |
| **A person's page** | `/u/` (accounts only) | Their quarters as a picture, with Go inside and Step outside. No Visit button. |

### The town's addresses

| Address | Becomes |
|---|---|
| `/town/depot/` | `/you/depot/` |
| `/town/cache/` | `/you/cache/` |
| `/town/central/` | `/you/missions/` |
| `/town/trading-post/` | `/you/trading-post/` with accounts; `/you/depot/` without |
| `/town/` | `/you/quarters/` (decision 2) |
| `/town/visit/?u=<handle>` | That person's page |

Fragments the town taught (`#board`, `#counter`, `#gear` and the rest) are read by the pages where one has a matching part and ignored otherwise. The old fragments (`#item-<id>`, `#depot-sec-<shelf>`, `#q-<key>`, `#list-`, `#offer-`) come back with the pages.

## 4. What happens to people's things

Nothing anyone owns is touched by any release here.

| Thing | Where it is kept | What happens |
|---|---|---|
| Gear, flags, cursors, nameplates, effects | `depot.bought`, worn in `preferences.outfit` | Unchanged. |
| Keyboards and their parts | `depot.bought`; the desk keyboard in `quarters.places.keyboard` | Unchanged. The desk keyboard was always chosen, never placed by hand. |
| Quarters things, kinds, styles, frames, steps | `depot.bought` as `q:<id>` | Unchanged. |
| Pets and their looks | `quarters.pets`, `quarters.places.pet` | Unchanged. |
| Wallpaper, flooring, art, the country flag, door, roof and yard things | `quarters.places` | Unchanged. The 3D room read these from `places` all along. |
| GuerillaCoin, trades, listings | The ledger; the account service | Unchanged. |
| **Where things stand in the 3D room** | `preferences.quarters.layout` (since release 351), and in a public summary | **Kept, and no longer read.** See below. |
| Where you stood on the green | This browser only | Dropped. It was never in the profile. |

### How a 3D arrangement becomes a 2D room

A 2D room shows one thing in each place. The 3D room let a person stand any number of owned things on the floor and walls, up to 128. So:

1. `quarters.places` is the room again. It was never removed: the item sheets' Place and Put away, and every chosen place, kept writing it through the 3D releases.
2. On the first opening of the 2D quarters, once, in the browser: for each inside place that `places` leaves empty, if the saved layout holds a thing of that place, the first one in the layout takes the place. A thing a person put away in 3D (it is in `places` and not in the layout) leaves its place. This makes the 2D room match what the person last saw as nearly as one thing a place allows. It is a pure function with a node test, and it stamps `places` so sync carries it.
3. Everything else that stood in the 3D room is "Not placed" in Your cache: still owned, still sold back or traded as before.
4. The layout itself is left in the profile, untouched and unread. It costs a few hundred bytes. If free placement ever returns, the arrangement is there. Decision 4 asks whether to keep it.
5. The account service keeps accepting `layout` in a summary, so a tab still open on the old site syncs without error. The site stops sending it. A later release can drop the field from the service; nothing needs a migration.

What a person loses, plainly: free placement, more than one thing in a place, and walking. A person who owns six floor things shows one of them at a time.

## 5. The releases

Three releases, each safe to stop after. Numbers are set at ship; 425 is the next free one today. Each release adds its What's new entry and CHANGELOG entry in the same commit.

### Release one: the four pages return

The biggest relief soonest. It needs no decision but number 3, and it is a tested revert.

**What.** Revert the merge of release 423 on main. The four pages, their page scripts, the Depot's panel, the pages' information sheets, the guide's sentences and eight pictures, the menus' rows, and every link that asked for missions all return as they were at release 422. The four redirects under `/you/` leave `src/_redirects`. Add four redirects the other way (`/town/depot/` and the rest, section 3) as 302s to the page with a marker in the query (`/you/depot/?p=1`), which the page removes from the address bar. The marker matters: a browser that visited `/you/depot/` today may have saved the 301 to `/town/depot/`, and a plain redirect back would loop for it. The halls stay reachable only by walking in from the green until release three.

**Files.** The 93 files of the merge, restored: `src/you-depot.njk`, `you-cache.njk`, `you-missions.njk`, `you-trading-post.njk` and its data file; `pages/depot-page.js`, `cache-page.js`, `missions-page.js`, `trading-post-page.js`, `depot-quarters.js`, `depot-keyboards.js`; `panels/depot.js` and the panels' older forms; `_data/navigation.js`, `pageMeta.json`, `pageModules.js`, `tradingRules.js`, `depotArt.js`; `main.js`, `nav-current.js`, `you-boot.js`, `search.js`, `inbox-page.js`, `keyboard-page.js`, `practice-boot.js`, `item-sheet.js`, `results-missions.js`, `engine/books.js`; the guide's `missions.md`, `supply-depot.md`, `settings.md`, the eight pictures and `shots.lock.json`; the calm ceilings `you-depot`, `you-cache`, `you-missions`, `you-missions-seeded`, `you-trading-post` and the three opened sheets, back at their last values; `src/_redirects`. Not restored: the two stray `.orig` files.

**Gates, both builds unless noted.** `depot`, `depot-fit`, `missions`, `trading-post` (accounts), `panels`, `info-sheets`, `menu-coverage`, `gear-room`, `workbench`, `books`, `flags`, `account-card`, `signin-button`, `wide-alignment`, `quarters`, `quarters-items`, `screen-reader`, `world-quick`, `calm` for the pages touched, `guide-media`, `anchors`, `search`, `no-cut`, `voice`, `changelog`, `public-clean`. Most of these were changed by the merge and revert with it; a failure means main moved since, and is fixed in place.

**What's new.** Title: "The Supply Depot, Missions and Your cache are pages again".

- Better: I moved the Supply Depot, Your cache and Missions into a town you had to walk through, and it got in the way. They are plain pages again, at the addresses they had before.
- Better: Missions is back under Progress in your menu.
- Fixed: The Supply Depot shows again what is earned and not yet yours, and how to earn it.
- Fixed: Each of these pages has its information button again.
- (Accounts only) Better: The Trading Post is a page again too.

**Time.** Half a day with its gates.

### Release two: the quarters, 2D

Waits on decisions 1, 4, 5 and 6. Written here for the Flat stage, which I recommend; the Drawn house differs only in which commit the page comes from (`af4e7ef65`, release 350, in place of `536f29f69`, release 334).

**What.** `/you/quarters/` is an ordinary page again (`layouts/page.njk`), outside first, the door a button, the room a picture with a button on each place. The page's script takes its inside and outside from the 2D stage and keeps what was added since that is not walking: the pets' looks, the desk keyboard, the art place, and the days the quarters keep (release 299). The one-time step of section 4 runs. A person's page (`/u/`) shows the picture (`publicRoom`, which is still in the tree as the fallback), and its Visit button goes. `/town/visit/` redirects to the person's page. The room's door no longer leads to the green.

**Files.** `src/you-quarters.njk`, `pages/quarters-page.js`, `quarters/spots.js`, `quarters/public-room.js`, `pages/u-boot.js`, `src/u.njk`, `keyboards/draw.js` (the desk's markup), `pages/quarters.css`, `social/my-quarters.js` (the one-time step; `saveLayout` goes), `engine/quarters.js` (the pure mapping), `engine/quarters-public.js` (the summary stops sending the layout), `src/town-visit.njk` and `pages/visit-page.js` removed, `src/_redirects`, the guide's quarters sentences in `supply-depot.md` and `profiles.md`, the calm ceilings `you-quarters` and `you-quarters-inside` and the two opened sheets, `open-quarters-help` and `open-quarters-more`.

**Gates, both builds.** `quarters`, `quarters-items`, `scripts/check-quarters-house.mjs`, `quarters-perf` (its 2D form from the same commit: the outside and the room each painted within 500 ms), `pets`, `keyboards`, `public-profile` (accounts), `sync-e2e`, `sync-merge`, `screen-reader`, `calm`, `no-cut`, `theme-grid`, `menu-coverage`, `anchors`, `voice`, `changelog`, `public-clean`, and the account service's tests (the summary with and without a layout). The gates' quarters sections come from the same commit as the page and are then brought up to today's rules. `quarters-arrange` and `room-rules` stop running.

**What's new.** Title: "Your quarters, a picture again".

- Better: Your quarters are a picture of your room again. Each place in it is a button: press one and choose what stands there.
- Better: The page has the site's header and menus again, like every other page.
- Better: Everything you own is still yours. One thing shows in each place, and the rest wait in Your cache.
- Better: Walking, and arranging things by hand, are gone.
- (Accounts only) Better: A person's page shows their quarters as a picture. Visit is gone.

**Time.** Two to three days with its gates, either stage.

### Release three: the town closes

**What.** The town's pages, the world's code and the bake leave the site. `/town/` redirects to `/you/quarters/`. The build no longer runs `world-bake.mjs`, and `_site` loses 211 files and about 10 MB. The search index and the command index lose the town's rows. `world.md` and `world-town.md` gain a line at the top saying this plan replaced them.

**Files removed.** `src/town.njk`, `town-depot.njk`, `town-central.njk`, `town-cache.njk`, `town-trading-post.njk`, `partials/town/`, `layouts/world.njk`, `pages/world.css`, the `worldPage` branches of `base.njk`; `src/assets/js/world/`; `pages/town-page.js`; `panels/depot-stock.js`, `engine/depot-stands.js`; `scripts/world-bake.mjs`, `scripts/lib/world-*.mjs`, `scripts/fixtures/world/`, the bake step in `eleventy.config.js`; the gates `world`, `world-quick`, `quarters-arrange`, `quarters-quick` and `room-rules` with their npm scripts and their rows in `release-check.mjs`; every `town*.json` calm ceiling and the town's rows in `calm/pages.mjs`; `art/quarters/world/`. **Kept:** `engine/layout-public.js` and its use in the account service (section 4, point 5), and `panels/host.js` with the panels, which the pages use.

**Gates.** This one reaches the layout and the build, so it takes the whole release run on the owner's machine (`npm run release-check`), ending with `upgrade`. Before that, in the container: `panels`, `depot`, `missions`, `trading-post`, `quarters`, `calm`, `search`, `anchors`, `menu-coverage`, `public-clean`, `voice`, `changelog`, both builds.

**What's new.** Title: "GuerillaTown closes".

- Better: GuerillaTown is closed. Its addresses now open the Supply Depot, Your cache, Missions and your quarters as pages.

**Time.** One to one and a half days, and the release run.

### After the three (not needed to return to 2D)

- A pass over the 2D quarters page against the card rules of December 9, with a board first.
- The account service stops accepting `layout`, one release after the site stops sending it.
- If the Flat stage is chosen: whether the five angled outsides stay as art for some later use (decision 1).

## 6. What is removed, and what is kept

**Removed from main (release three), kept in git.** All the code and files listed under release three. I recommend deleting it from main and tagging the last commit that has it (`archive/world-2026-12-11`). Code left in the tree and switched off still has to pass `public-clean`, `voice` and every lint, still slows the build with the bake, and still reads as live to the next session that opens the folder. Git keeps every line, and the tag makes it one command to look at again.

**Kept dormant.**

- `preferences.quarters.layout` in each profile, unread (section 4).
- The drawings in `art/`: the gorilla's body, the angled house and outsides, the town's fixtures. They are sources, not shipped, and they cost the site nothing.
- `plans/world.md` and `plans/world-town.md`, as the record.
- The What's new entries for releases 351 to 423. They are history and stay as written.

**Kept working.** `panels/host.js` and the panels, which the four pages mount. The Drawn house's modules (`quarters/iso/`), if decision 1 goes that way; if it goes Flat, `iso/house.js`, `grid.js` and `camera.js` leave with release three and `iso/keyboards.js`, `pets.js` and the outsides are judged file by file.

## 7. What depends on the 3D world

| What | State | Handled in |
|---|---|---|
| Menus: You, Gear ("Your quarters and the places of GuerillaTown"), Practice's first step, Missions' place | Point into the town | One |
| Links that ask for missions: the results card, the inbox, the Pay book, the item sheet, Games | `/town/central/#board` | One |
| The guide: `missions.md`, `supply-depot.md`, `settings.md`; eight pictures removed in 423 | Describe halls and stands | One |
| The guide's picture locks (`shots.lock.json`) | No town pictures are locked; the old pages' eight come back | One |
| Search and the command index | List the town's places | One, three |
| What's new 378, 384, 387, 394, 396, 398, 408, 423 and the walking entries | Name the town | Stay as history |
| Calm ceilings: 11 `town*.json`, and `you-quarters*` set for the full-window page | See decision 6 | Two, three |
| Gates that exist only for the world: `world`, `world-quick`, `quarters-arrange`, `quarters-quick`, `room-rules` | Stop running | Two, three |
| Gates with a world half: `quarters`, `quarters-items`, `quarters-perf`, `pets`, `public-profile`, `screen-reader`, `sync-e2e`, `panels`, `info-sheets`, `depot`, `missions`, `trading-post`, `menu-coverage`, `gear-room`, `workbench`, `books`, `flags`, `account-card` | Read the pages again | One, two |
| `quarters-quick`'s hold on the site's file count (under 19,000 of the host's 20,000) | Leaves with the gate; the count check moves into `menu-coverage`, which already reads the redirects | Three |
| The account service | Nothing stored for the town. `layout` in a summary stays accepted | Two |
| Achievements, missions, coins | None is tied to the town, walking or Arrange (checked in `engine/achievements.js` and `engine/missions.js`) | Nothing to do |
| The build | The bake adds 211 files and about 10 MB to `_site`, about 1.5 seconds when the art changed and 0.1 when it did not | Three |
| The profile's Visit button and `/town/visit/` | Accounts only | Two |
| TODO.md's quarters section | Speaks of the angled outsides | Two |

## 8. Work in progress elsewhere

The Quarters session reports nothing in flight, and that everything it shipped is on main. These branches exist on the remote. None needs to merge for this plan; the art branches matter only if decision 1 picks the Drawn house.

- **Merged, can be left or deleted:** `task/world-green`, `world-depot`, `world-central`, `world-cache-post`, `world-visits`, `world-lot`, `world-redirects`, `cache-ship`, `quarters-smooth`, `quarters-speed`, `gorilla-iso`, `quarters-quiet`, `quarters-every-place`, `quiet-depot-missions`, `wq5-cache-quarters`, `wave-quarters-plan`.
- **Unmerged work that should stop:** `task/field-outsides` (one untested commit toward Field's outsides, since overtaken by release 345).
- **Unmerged art:** `art/quarters-iso`, `art/quarters-d21` (the eight remaining kinds' angled outsides, approved December 5), `art/quarters-wave`, `art/outside-things`, `art/centerpiece`, `art/quarters-audit`, `art/quarters-keyboards`, `art/quarters-pets`, `art/quarters-things`, `art/quarters-yard`, `art/quarters-1`, `art/gorilla-face`. Flat pictures on these (keyboards, pets, things) are usable either way. The angled outsides are usable only with the Drawn house.

## 9. Decisions for the owner

Each has my recommendation first.

1. **Which 2D quarters?**
   - **Flat (release 334), recommended.** It is what you called "2d" on December 10, and it is one drawing style for all 13 kinds and 12 styles, inside and out.
   - Drawn house (release 350): the angled drawing with places and four views, no walking. Five kinds have the new outside and eight are flat, so the two styles still meet.
2. **Does `/town/` stay?**
   - **It goes, and redirects to your quarters, recommended.** The You menu's Gear group already lists the same five places, so a page that lists them again adds a stop and no use.
   - It stays as a plain page of five links, under the name GuerillaTown.
3. **Where do the four pages live?**
   - **At their old addresses under `/you/`, recommended.** Every older What's new entry, guide link and bookmark already points there.
   - At the town's addresses, as plain pages. This avoids the saved-redirect risk (section 10) but keeps "town" in the address of a page that is not one.
4. **What becomes of a room a person arranged in 3D?**
   - **Mapped once to places, and the arrangement kept unread in the profile, recommended.** The person's room looks as close to theirs as 2D allows, and nothing they did is thrown away.
   - Mapped once, and the arrangement deleted at the next save.
   - Not mapped: the room shows `places` as they stand, which may put back a thing the person had put away.
5. **Does the walking gorilla stay anywhere?**
   - **No, recommended.** It exists to walk, and with nowhere to walk it is a picture that explains nothing. Its drawings stay in `art/`.
   - Yes, standing still in the quarters picture, as the person's own figure.
6. **The quarters page's calm ceilings.** The full-window page set them at 4 words and 7 controls on the first screen. The 2D page at release 350 measured 58 to 87 words and 15 controls. Ceilings only go down.
   - **Allow this one reset, to the 2D page's first measurement after a quieting pass, recommended.** The page is a different page, and the old figures cannot be met by a picture with a button on each place.
   - Hold the ceilings: the picture shows no buttons until one "Choose" control is pressed. Fewer controls at rest, one more press for every change.
7. **Is the 3D code deleted from main or kept switched off?**
   - **Deleted, with a tag on the last commit that has it, recommended.** Switched-off code still costs every build and every gate, and git keeps it all.
   - Kept in the tree behind a flag.
8. **The eight angled outsides still to merge, and further angled drawing.**
   - **Stopped, recommended, if decision 1 is Flat.** They cannot show in a flat quarters.
   - Continued as art only, for a later use.
9. **The Supply Depot and Your cache: one page or two?**
   - **Two, as they were, recommended.** Buying and owning are different errands, and every link, fragment and gate already knows both pages.
   - One page with two parts.

## 10. Risks

- **Saved redirects.** Release 423 answered `/you/depot/` and the other three with a 301 for part of a day. A browser may keep a 301 for a long time, so a person who opened one of those addresses today may be sent to the town's address even after the page is back. Release one answers the town's addresses with a redirect that carries a marker, so that person still lands on the page and never loops. Before shipping, read the live response's headers to learn how long the 301 may be kept; I could not reach the live site from this container. The service worker is not a second cause: it does not store redirects.
- **A person who liked the 3D room** loses free placement and the things shown beyond one a place. The What's new entry says so plainly, and nothing owned is lost.
- **The one-time mapping** runs in the browser on each device. Two devices could map at different moments; `places` is stamped, so the later wins whole, and both started from the same layout.
- **Calm.** The 2D quarters page cannot pass today's ceilings (decision 6). Without an answer, release two cannot ship.
- **Gates restored from history** may have drifted from today's helpers. Release one's revert includes the gates as they were this morning, so the drift there is one day. Release two's are four to six days old and need more care.
- **Open tabs on the old site** keep sending a layout in the summary. The service keeps accepting it, so nothing errors.
- **The guide's pictures.** The eight restored pictures were taken before release 424. `guide-media` will say whether any is stale; a stale one is retaken, not unlocked.
- **Build memory in the container.** Three builds side by side were killed for memory here; build one at a time.
