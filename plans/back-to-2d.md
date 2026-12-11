# Back to 2D: the quarters and the four places as plain pages

Written December 11, 2026, from the code, the git history, CHANGELOG.md and the What's new entries on main at release 424. Nothing here is built. Six things are settled by the owner (below); the rest waits on the answers to the decisions in section 9.

The owner, December 11, 2026: "I'm afraid I went too far with the 3D work. I want to revert back to a simple 2D quarters, supply depot, cache, trading post, and missions board (missions board can simply be the website page like it is without the 3D version.)"

The board, with pictures of each proposed page at 390 and 1440 wide in both themes, is a private page: https://claude.ai/artifact/Mr88A8y5E2aPiJducoDws9

## Settled by the owner (December 11, 2026)

Relayed by the coordinating session, in the owner's words: "Get rid of the walking gorilla entirely as well as town and remove entirely whatever quarters people had, I don't have many users right now anyway. Remove the 3D code entirely." And: "Two separate pages and I don't want what someone owns to be shown in the supply depot."

1. The walking gorilla is removed everywhere.
2. `/town/` and every town page go. Their addresses redirect to the 2D pages.
3. The quarters people arranged are deleted, not carried over. The 2D quarters starts fresh for everyone. What a person owns is kept.
4. All the 3D code is deleted, with no switch kept.
5. The Supply Depot and Your cache are two separate pages.
6. The Supply Depot shows only what is for sale. What a person owns is not shown there in any form; it lives in Your cache.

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
- `scripts/world-bake.mjs` and its helpers. It runs in every build and writes `_site/assets/world/baked/`: 211 files, 11 MB (the catalog, 115 things, 65 shells, 5 places and 25 houses).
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
- **The account service.** No table and no route was made for the town. The service's only part in the 3D work is that a public summary may carry `quarters.layout`, cleaned by a module it shares with the site. It is cleared and no longer accepted (section 4).
- **The card rules of December 9** (clean cards, no fact twice, counts as "4/15", names on one line and never cut). The four pages were live under those rules until this morning and their gates held them. The restored quarters page was last live before them, so it is measured against them in its release.
- **The phone report of December 10** ("entirely too much text and menu items", icons for the bar, no step shown, help in the guide and the information button). It was said of the 3D room, but it holds for a 2D page too. The 2D quarters page returns with its title row, the picture, and little else.
- **Text never cut off, Lucide only, every feature on, true in both builds.** All four pages met these at release 422. The Trading Post exists only with accounts, and its menu row and What's new line stay inside the accounts condition.
- **Calm ceilings.** See decision 4. The 2D quarters page cannot fit under the ceilings set for the full-window page.

## 3. The standard to return to, page by page

Every page below is an ordinary page of the site: the header, the tab bar on a phone, the footer, the way back to You. None fills the window, and none has a canvas, a gorilla or a door.

| Page | Address | What a person sees |
|---|---|---|
| **Your quarters** | `/you/quarters/`, and `#inside` for the room | A picture of the quarters from outside. The door is a button that goes inside. Inside, a picture of the room; each place is a button named for what stands there ("Desk: nothing yet") that opens its choices. Kind and Style under the outside. The next step as scaffolding, with what it needs. List view for the same choices as rows. |
| **Supply Depot** | `/you/depot/` | Shelves of what is for sale to you: gear, quarters things and keyboards, with search, the Grade filter, See all and the flags sheet. Nothing you own appears: no owned card, no owned mark, no owned count. A thing you buy leaves the shelf and is in Your cache. |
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
| `/town/` | `/you/quarters/` |
| `/town/visit/?u=<handle>` | That person's page |

Fragments the town taught (`#board`, `#counter`, `#gear` and the rest) are read by the pages where one has a matching part and ignored otherwise. The old fragments (`#item-<id>`, `#depot-sec-<shelf>`, `#q-<key>`, `#list-`, `#offer-`) come back with the pages.

## 4. What happens to people's things

What a person owns is kept. Where it stood in their quarters is deleted, as the owner decided.

| Thing | Where it is kept | What happens |
|---|---|---|
| Gear, flags, cursors, nameplates, effects | `depot.bought`, worn in `preferences.outfit` | Kept. |
| Keyboards and their parts, and the build a person types on | `depot.bought`, `preferences.keyboard` | Kept. |
| Quarters things, frames, kinds, styles and the steps built | `depot.bought` as `q:<id>` | Kept. A person who built the Lodge still has the Lodge. |
| Pets, their names and looks | `quarters.pets`, `quarters.firstPet` | Kept. |
| GuerillaCoin, trades, listings | The ledger; the account service | Kept. |
| **Where things stand in the 3D room** | `preferences.quarters.layout`, and `quarters.layout` in a public summary | **Deleted.** |
| **What stands in each place** | `preferences.quarters.places`, and `quarters.places` in a public summary | **Cleared** (decision 2). Every thing goes back to Your cache as "Not placed". |
| Where you stood on the green | This browser only | Deleted with the town's code. It was never in the profile. |

I found nothing owned that cannot survive. Every purchase is a row in `depot.bought`, which none of the 3D work changed.

### How the deletion is done

1. **In the browser, once.** When the 2D quarters release first loads, the site removes `quarters.layout` from the profile and empties `quarters.places`, stamps the change so sync carries it to the person's other devices, and notes that it ran. A device that still holds an older copy loses to the stamp.
2. **In the account service, one migration.** No table was made for the quarters or the town, so nothing is dropped. One migration (the next number, 0091 today) rewrites `public_profiles.summary` for every row: `json_remove` of `$.quarters.layout` and `$.quarters.places` set to an empty object. It deploys and applies with the push, as every migration does; nothing is run by hand.
3. **The service stops accepting a layout.** `cleanQuarters` no longer reads `layout`, and `engine/layout-public.js` leaves with the 3D code. A tab still open on the old site may send one; the cleaner keeps only the fields it knows, so the extra field is dropped without an error.
4. **Synced copies.** A person's synced profile is one compressed file for each device in the service's storage, not rows a migration can reach. Each is rewritten when its device next opens the site (point 1). A device that never returns keeps its old bytes there, unread by anything, until the account is deleted. I do not recommend a sweep that rewrites those files: it would touch every person's stored profile to remove a few hundred bytes nothing reads.

### What the pages must say

- **The privacy page needs no change.** It says a public page shows "what stands in each place", which is true of the 2D quarters, and it never mentioned the arrangement or walking. For two days a public summary carried where each thing stood without the privacy page saying so; that ends with this release.
- **What's new says it plainly** (release three): the quarters start fresh, everything owned is in Your cache, and each thing is placed again with a press.

## 5. The releases

Four releases, each safe to stop after. Numbers are set at ship; 425 is the next free one today. Each release adds its What's new entry and CHANGELOG entry in the same commit.

### Release one: the four pages return

The biggest relief soonest. It needs no decision but numbers 3 and 7, and it is a tested revert.

**What.** Revert the merge of release 423 on main. The four pages, their page scripts, the Depot's panel, the pages' information sheets, the guide's sentences and eight pictures, the menus' rows, and every link that asked for missions all return as they were at release 422. The four redirects under `/you/` leave `src/_redirects`. Add four redirects the other way (`/town/depot/` and the rest, section 3) as 302s to the page with a marker in the query (`/you/depot/?p=1`), which the page removes from the address bar. The marker matters: a browser that visited `/you/depot/` today may have saved the 301 to `/town/depot/`, and a plain redirect back would loop for it. The halls stay reachable only by walking in from the green until release four. The restored Depot still marks what you own, as it did this morning; release two ends that (decision 7).

**Files.** The 93 files of the merge, restored: `src/you-depot.njk`, `you-cache.njk`, `you-missions.njk`, `you-trading-post.njk` and its data file; `pages/depot-page.js`, `cache-page.js`, `missions-page.js`, `trading-post-page.js`, `depot-quarters.js`, `depot-keyboards.js`; `panels/depot.js` and the panels' older forms; `_data/navigation.js`, `pageMeta.json`, `pageModules.js`, `tradingRules.js`, `depotArt.js`; `main.js`, `nav-current.js`, `you-boot.js`, `search.js`, `inbox-page.js`, `keyboard-page.js`, `practice-boot.js`, `item-sheet.js`, `results-missions.js`, `engine/books.js`; the guide's `missions.md`, `supply-depot.md`, `settings.md`, the eight pictures and `shots.lock.json`; the calm ceilings `you-depot`, `you-cache`, `you-missions`, `you-missions-seeded`, `you-trading-post` and the three opened sheets, back at their last values; `src/_redirects`. Not restored: the two stray `.orig` files.

**Gates, both builds unless noted.** `depot`, `depot-fit`, `missions`, `trading-post` (accounts), `panels`, `info-sheets`, `menu-coverage`, `gear-room`, `workbench`, `books`, `flags`, `account-card`, `signin-button`, `wide-alignment`, `quarters`, `quarters-items`, `screen-reader`, `world-quick`, `calm` for the pages touched, `guide-media`, `anchors`, `search`, `no-cut`, `voice`, `changelog`, `public-clean`. Most of these were changed by the merge and revert with it; a failure means main moved since, and is fixed in place.

**What's new.** Title: "The Supply Depot, Missions and Your cache are pages again".

- Better: I moved the Supply Depot, Your cache and Missions into a town you had to walk through, and it got in the way. They are plain pages again, at the addresses they had before.
- Better: Missions is back under Progress in your menu.
- Fixed: Each of these pages has its information button again.
- (Accounts only) Better: The Trading Post is a page again too.

**Time.** Half a day with its gates.

### Release two: the Supply Depot shows only what is for sale

Settled decision 6. Waits on decisions 5 and 6.

**What.** The Depot's shelves, search, See all, the flags sheet and the quarters and keyboards parts list only what the person can still buy. An owned item is left off, which is also how a person tells it is not for sale to them again: it is not there. The owned marks, the "owned" filter and counts, and the Wear, Place and Sell back actions leave the Depot; they are Your cache's. A count on a shelf is the number on sale, computed from the data. A link to an item the person owns (`#item-<id>`) opens that item in Your cache. Buying says where the thing went ("In Your cache") and offers the way there.

**Files.** `panels/depot.js`, `panels/depot-quarters.js`, `panels/depot-keyboards.js`, `pages/depot-page.js`, `social/item-sheet.js`, `src/you-depot.njk`, `pages/depot.css`, the guide's `supply-depot.md`, the Depot's calm ceilings (they can only fall: the page loses controls and words).

**Gates, both builds.** `depot`, `depot-fit`, `gear-room`, `workbench`, `keyboards`, `quarters-items`, `flags`, `panels`, `info-sheets`, `calm`, `no-cut`, `screen-reader`, `guide-media` (the Depot's pictures are retaken), `voice`, `changelog`, `public-clean`. `depot` gains a check that no card, mark or count of an owned thing is in the page for a profile that owns some of every group.

**What's new.** Title: "The Supply Depot sells, and Your cache keeps".

- Better: The Supply Depot shows only what is for sale. A thing you buy leaves the shelf.
- Better: Everything you own is in Your cache, where you wear it, place it or sell it back.

**Time.** One to one and a half days with its gates.

### Release three: the quarters, 2D, starting fresh

Waits on decisions 1, 2 and 4. Written here for the Flat stage, which I recommend; the Drawn house differs only in which commit the page comes from (`af4e7ef65`, release 350, in place of `536f29f69`, release 334).

**What.** `/you/quarters/` is an ordinary page again (`layouts/page.njk`), outside first, the door a button, the room a picture with a button on each place. The page's script takes its inside and outside from the 2D stage and keeps what was added since that is not walking: the pets' looks, the desk keyboard, the art place, and the days the quarters keep (release 299). The deletion of section 4 runs: the browser's one-time step, the migration, and the service's cleaner. A person's page (`/u/`) shows the picture (`publicRoom`, still in the tree as the fallback), and its Visit button goes. `/town/visit/` redirects to the person's page. The room's door no longer leads to the green. No gorilla is drawn anywhere on the page.

**Files.** `src/you-quarters.njk`, `pages/quarters-page.js`, `quarters/spots.js`, `quarters/public-room.js`, `pages/u-boot.js`, `src/u.njk`, `keyboards/draw.js` (the desk's markup), `pages/quarters.css`, `social/my-quarters.js` (the one-time step; `saveLayout` goes), `engine/quarters.js`, `engine/quarters-public.js` (the summary sends no layout), `engine/pref-depth.js` and `sync/merge.js` (the layout is no longer a stamped part), `workers/api/src/profile/routes.ts` and its test, `workers/api/migrations/0091_quarters_fresh.sql`, `src/town-visit.njk` and `pages/visit-page.js` removed, `src/_redirects`, the guide's quarters sentences, TODO.md's quarters section, the calm ceilings `you-quarters` and `you-quarters-inside` and the two opened sheets.

**Gates, both builds.** `quarters`, `quarters-items`, `scripts/check-quarters-house.mjs` (if the Drawn house is chosen), `quarters-perf` (its 2D form from the same commit: the outside and the room each painted within 500 ms), `pets`, `keyboards`, `public-profile` (accounts), `sync-e2e`, `sync-merge`, `screen-reader`, `calm`, `no-cut`, `theme-grid`, `menu-coverage`, `anchors`, `voice`, `changelog`, `public-clean`, and the account service's tests (a summary that sends a layout is stored without it; the migration on a row with and without one). The gates' quarters sections come from the same commit as the page and are then brought up to today's rules. `quarters-arrange` and `room-rules` stop running.

**What's new.** Title: "Your quarters, a picture again".

- Better: Your quarters are a picture of your room again. Each place in it is a button: press one and choose what stands there.
- Better: The page has the site's header and menus again, like every other page.
- Better: Walking, and arranging things by hand, are gone, and the gorilla that walked there with them.
- Better: Your quarters start fresh. Everything you own is in Your cache, and the steps you built, your kinds and styles and your pet are as they were. Press a place to put a thing back.
- (Accounts only) Better: A person's page shows their quarters as a picture. Visit is gone.

**Time.** Two to three days with its gates, either stage.

### Release four: the town closes, and the 3D code goes

**What.** Every town page, all the world's code, the bake and their gates are deleted. `/town/` redirects to `/you/quarters/`. The build no longer runs `world-bake.mjs`, and `_site` loses 211 files and 11 MB. The search index and the command index lose the town's rows. `world.md` and `world-town.md` gain a line at the top saying this plan replaced them. No switch is kept.

**Files removed.** `src/town.njk`, `town-depot.njk`, `town-central.njk`, `town-cache.njk`, `town-trading-post.njk`, `partials/town/`, `layouts/world.njk`, `pages/world.css`, the `worldPage` branches of `base.njk` and the `world` style group in `eleventy.config.js`; `src/assets/js/world/` whole (the gorilla's sprite code with it); `pages/town-page.js`; `panels/depot-stock.js`, `engine/depot-stands.js`, `engine/layout-public.js`; `scripts/world-bake.mjs` with its `houses/` output, `scripts/lib/world-*.mjs`, `scripts/fixtures/world/`, the bake step in `eleventy.config.js`, `.cache/world-bake`; the gates `world`, `world-quick`, `quarters-arrange`, `quarters-quick` and `room-rules` with their npm scripts and their rows in `release-check.mjs`; every `town*.json` calm ceiling and the town's rows in `calm/pages.mjs`; `art/quarters/world/` and the gorilla's walking drawings. If decision 1 is Flat: `quarters/iso/house.js`, `grid.js`, `camera.js`, `outside.js`, `outside-site.js` and the house's art chunks too, with `art/quarters/iso/`. **No library goes:** the 3D work was drawn on the browser's own canvas, so `package.json` and `src/assets/vendor/` hold nothing of it. **Kept:** `panels/host.js` and the panels, which the pages use.

**Gates.** This one reaches the layout and the build, so it takes the whole release run on the owner's machine (`npm run release-check`), ending with `upgrade`. Before that, in the container: `panels`, `depot`, `missions`, `trading-post`, `quarters`, `calm`, `search`, `anchors`, `menu-coverage`, `public-clean`, `voice`, `changelog`, both builds. A last search of the tree for `world/`, `/town/`, `mountRoom` and `worldPage` must find only the plans, CHANGELOG.md and the old What's new entries.

**What's new.** Title: "GuerillaTown closes".

- Better: GuerillaTown is closed. Its addresses now open the Supply Depot, Your cache, Missions and your quarters as pages.

**Time.** One to one and a half days, and the release run.

### After the four (not needed to return to 2D)

- A pass over the 2D quarters page against the card rules of December 9, with a board first.

## 6. What is removed, and what is kept

**Removed outright (release four).** Everything listed under release four, with no flag and no dormant copy in the tree. Git still holds every line; the last commit that has the 3D work is today's main, `59b0dad75`, and a tag there (`archive/world-2026-12-11`) would make it one command to look at again without keeping anything in the build. I recommend the tag: it costs nothing and is not a switch.

**Removed from people's data (release three).** The saved arrangement and what stood in each place (section 4).

**Kept.**

- Everything a person owns.
- `plans/world.md` and `plans/world-town.md`, as the record of what was built and decided.
- The What's new entries for releases 351 to 423. They are history and stay as written.
- `panels/host.js` and the panels, which the four pages mount.
- The flat drawings of every thing, kind and style, which the Depot's cards, Your cache and the quarters all use.

## 7. What depends on the 3D world

| What | State | Handled in |
|---|---|---|
| Menus: You, Gear ("Your quarters and the places of GuerillaTown"), Practice's first step, Missions' place | Point into the town | One |
| Links that ask for missions: the results card, the inbox, the Pay book, the item sheet, Games | `/town/central/#board` | One |
| The guide: `missions.md`, `supply-depot.md`, `settings.md`; eight pictures removed in 423 | Describe halls and stands | One |
| The guide's picture locks (`shots.lock.json`) | No town pictures are locked; the old pages' eight come back | One |
| Search and the command index | List the town's places | One, four |
| What's new 378, 384, 387, 394, 396, 398, 408, 423 and the walking entries | Name the town | Stay as history |
| Calm ceilings: 11 `town*.json`, and `you-quarters*` set for the full-window page | See decision 4 | Three, four |
| Gates that exist only for the world: `world`, `world-quick`, `quarters-arrange`, `quarters-quick`, `room-rules` | Stop running | Three, four |
| Gates with a world half: `quarters`, `quarters-items`, `quarters-perf`, `pets`, `public-profile`, `screen-reader`, `sync-e2e`, `panels`, `info-sheets`, `depot`, `missions`, `trading-post`, `menu-coverage`, `gear-room`, `workbench`, `books`, `flags`, `account-card` | Read the pages again | One, three |
| `quarters-quick`'s hold on the site's file count (under 19,000 of the host's 20,000) | Leaves with the gate; the count check moves into `menu-coverage`, which already reads the redirects | Four |
| The account service | No table for the town. A public summary may carry `quarters.layout`; one migration clears it and the places (section 4) | Three |
| Achievements, missions, coins | None is tied to the town, walking or Arrange (checked in `engine/achievements.js` and `engine/missions.js`) | Nothing to do |
| The build | The bake adds 211 files and 11 MB to `_site`, about 1.5 seconds when the art changed and 0.1 when it did not | Four |
| The profile's Visit button and `/town/visit/` | Accounts only | Three |
| TODO.md's quarters section | Speaks of the angled outsides | Three |

## 8. Work in progress elsewhere

The Quarters session reports nothing in flight, and that everything it shipped is on main. These branches exist on the remote. None needs to merge for this plan; the art branches matter only if decision 1 picks the Drawn house.

- **Merged, can be left or deleted:** `task/world-green`, `world-depot`, `world-central`, `world-cache-post`, `world-visits`, `world-lot`, `world-redirects`, `cache-ship`, `quarters-smooth`, `quarters-speed`, `gorilla-iso`, `quarters-quiet`, `quarters-every-place`, `quiet-depot-missions`, `wq5-cache-quarters`, `wave-quarters-plan`.
- **Unmerged work that should stop:** `task/field-outsides` (one untested commit toward Field's outsides, since overtaken by release 345).
- **Unmerged art:** `art/quarters-iso`, `art/quarters-d21` (the eight remaining kinds' angled outsides, approved December 5), `art/quarters-wave`, `art/outside-things`, `art/centerpiece`, `art/quarters-audit`, `art/quarters-keyboards`, `art/quarters-pets`, `art/quarters-things`, `art/quarters-yard`, `art/quarters-1`, `art/gorilla-face`. Flat pictures on these (keyboards, pets, things) are usable either way. The angled outsides are usable only with the Drawn house.

## 9. Decisions that remain for the owner

Each has my recommendation first.

1. **Which 2D quarters?**
   - **Flat (release 334), recommended.** It is what you called "2d" on December 10, and it is one drawing style for all 13 kinds and 12 styles, inside and out.
   - Drawn house (release 350): the angled drawing with places and four views, no walking. Five kinds have the new outside and eight are flat, so the two styles still meet.
2. **What does "start fresh" clear?**
   - **The arrangement and every place, recommended.** Every room is at its default, every thing is in Your cache, and the steps built, kinds, styles and pets stay, since those were bought or earned and not arranged.
   - The arrangement only. What stood in each place before the 3D work stays there. This is less than "remove entirely whatever quarters people had".
   - Everything, the steps built too, with their coins returned. I do not recommend it: a step is a purchase with achievements behind it.
3. **Where do the four pages live?**
   - **At their old addresses under `/you/`, recommended.** Every older What's new entry, guide link and bookmark already points there.
   - At new addresses outside `/you/`. This avoids the saved-redirect risk (section 10) and breaks every older link.
4. **The quarters page's calm ceilings.** The full-window page set them at 4 words and 7 controls on the first screen. The 2D page at release 350 measured 58 to 87 words and 15 controls. Ceilings only go down.
   - **Allow this one reset, to the 2D page's first measurement after a quieting pass, recommended.** It is a different page, and a picture with a button on each place cannot meet the old figures.
   - Hold the ceilings: the picture shows no buttons until one "Choose" control is pressed. Fewer controls at rest, one more press for every change.
5. **In the Supply Depot, what of a thing that is earned, not sold, and not yet yours?** (The Airship, the gold keycaps and the like.) It is not owned, and it is not for sale.
   - **It stays in the Depot under See all, with how to earn it, recommended.** Your rule is about what a person owns, and this is the only place a person learns such a thing exists.
   - It leaves the Depot, and the guide lists what can be earned.
6. **The Depot's try-on picture.** It showed your picture wearing an item before you buy it, over the gear you already wear.
   - **It shows the item on your plain picture, with none of your gear, recommended.** That keeps the rule to the letter and still shows what the item looks like.
   - It shows the item with what you wear. More useful for judging a match, and it shows owned gear in the Depot.
   - No try-on.
7. **Does release one ship before the Depot is changed?**
   - **Yes, recommended.** The four pages return a day or more sooner, as they were this morning; the Depot shows owned marks until release two.
   - No: releases one and two ship together, so the Depot never shows an owned thing again.
8. **The eight angled outsides still to merge, and further angled drawing.**
   - **Stopped, recommended, if decision 1 is Flat.** They cannot show in a flat quarters. The branches stay on the remote.
   - Continued as art only, for a later use.

## 10. Risks

- **Saved redirects.** Release 423 answered `/you/depot/` and the other three with a 301 for part of a day. A browser may keep a 301 for a long time, so a person who opened one of those addresses today may be sent to the town's address even after the page is back. Release one answers the town's addresses with a redirect that carries a marker, so that person still lands on the page and never loops. Before shipping, read the live response's headers to learn how long the 301 may be kept; I could not reach the live site from this container. The service worker is not a second cause: it does not store redirects.
- **A person who liked their room** finds it empty. The What's new entry says so plainly, nothing owned is lost, and each thing goes back with a press. The owner has weighed this.
- **The one-time clearing** runs in the browser on each device. A device that was offline and placed things in the old room after another device cleared it loses that placing, since the clearing is stamped later. A person who places a thing in the new 2D room on one device, and then opens an old device for the first time, must not have that cleared: the step checks the profile's note that it already ran, and the note syncs.
- **The migration and the site ship in one push.** The service deploys first or second by minutes. Either order is safe: the old site with the new service sends a layout that is dropped; the new site with the old service sends none.
- **The Depot without owned things** changes how a person finds what to wear, and a shelf a person has bought out is empty. An empty shelf says so in one line ("Nothing left to buy here") and is counted from the data.
- **Calm.** The 2D quarters page cannot pass today's ceilings (decision 4). Without an answer, release three cannot ship.
- **Gates restored from history** may have drifted from today's helpers. Release one's revert includes the gates as they were this morning, so the drift there is one day. Release three's are four to six days old and need more care.
- **The guide's pictures.** The eight restored pictures were taken before release 424. `guide-media` will say whether any is stale; a stale one is retaken, not unlocked.
- **Build memory in the container.** Three builds side by side were killed for memory here; build one at a time.
