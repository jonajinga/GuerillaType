# Quarters: the plan to ship it

Your quarters are a place of your own that grows in five steps, furnished with things bought with GuerillaCoin. The design is quarters boards 1 and 2 (notes/wip/quarters-board and quarters-more-board, decisions 1 to 79) and the drawings of art/quarters (board-2, two passes), all approved by the owner on November 28, 2026 (notes/decisions-2026-11-24.md, D1, D2 and E5, and the answers to the board's twelve recommendations). This plan cuts that design into releases, smallest first. Each release stands alone and is true in both builds.

## The rules every phase keeps

- Free for everyone, earned with practice: coins are never sold, and nothing in quarters changes how the site works (decision 1).
- Accounts are optional and lock nothing. Quarters work without an account, kept in the profile in this browser as coins and gear are (engine/depot.js). With accounts they sync as the Depot does: purchases in the depot record as a union, places as a preference with its time.
- Every feature starts on and can be turned off; the privacy page says how, once anything shows a person to others (Show my quarters, decision 11).
- The drawings come into the site as code the browser runs (scripts/quarters-art.mjs writes assets/js/quarters/art from art/quarters), not as files per drawing. A change to a drawing is made in art/quarters and written across by the script; check-quarters fails while the site's copy is stale.
- Coins and practice together build a step; no step is ever lost (decisions 2 and 3).

## Q1. Your quarters (this release)

- **Your quarters page,** /you/quarters/, under You in the Gear group, beside the Supply Depot and Your cache: the field quarters' room large at your step, its step under it, what the next step needs (coins, then each achievement, then Build), the nine places of the room (Trophy shelf, Library shelf, Desk, Keyboard, Wall, Window, Floor, Lighting, Pet's bed), the path of five, and the field quarters from outside.
- **The steps** (decision 2): Tent from the first run; Hut 250 coins and Ten days of practice; Bungalow 1,000, Thirty days of practice and Five hours; Lodge 3,000, A hundred days of practice and Twenty-five hours in all; Field headquarters 8,000, 250 days of practice and One hundred hours. Built steps are kept as `q:step-<n>` in depot.bought, priced from the table.
- **The room** at each step, from the same frame (art second pass): a canvas tent with a crate and a bedroll at step 1, a window, a shelf and your picture from the Hut, a desk, a rug and a low bookcase from the Bungalow, the bookcase from the Lodge. The trophy shelf holds your achievements, as many as the step allows (decision 4); the desk lamp is lit on a day you typed (decision 45); your own picture with its gear hangs on the wall from the Hut up (decision 8), drawn by the site's own picture code.
- **The Supply Depot sells quarters things** beside gear, in a sheet its Quarters row opens, by place: 59 things, Standard 50, Rare 150, Unique 400, all on sale at once (D1). Bought things are kept as `q:<id>` in depot.bought, so the Depot's ledger counts them and sync carries them.
- **Places, not free placement** (decision 6): each place is a row that opens a sheet of what you own for it, with Nothing first.
- **The desk's Keyboard place** (the owner, November 28, 2026): keyboards are bought with GuerillaCoin in the Supply Depot, and one purchase covers wearing it in your picture and placing it on the desk. The place reads the Depot's own items (engine/depot.js, those whose slot is "keyboard"), not quarters things, so the desk keyboards being drawn now (art/keyboards, on art/items-1, each defined by a JSON schema) drop in when the Depot sells them, with their drawing on the desk beside the book. The owner, November 28, 2026: the open book is never covered, so the lamp, the keyboard, the book and the desk's thing each have their own place on the desk, on every kind and every step with a desk (the Bungalow up), set in one shared definition, `DESK` in art/quarters/room.mjs, which the desk keyboards' drawings read too. Until then the place is empty and its sheet says you own no keyboard yet.
- **Motion** of the drawings that already have it (the lamp lights once, hanging things sway, the fire flickers, steam rises), stopped when the device asks for less.
- **Decided for this release** by the standing rules: the field quarters only (the kinds follow in Q2); the desk lamp comes with the desk and is not sold (the owner's answer); quarters things are not tradable, and while the Trading Post keeps an account's coins (accounts only, after opening it) quarters things are not sold, said in one line, until the account service learns them (Q2); the wall picture is the person's own picture, not the mark, since decision 8 says so.

## Q2a. Kinds, styles, and outside places (release 198)

Done: the Kind and Outside style rows and their sheets, the thirteen kinds at their grades with the Airship and the Submarine earned, the twelve styles each for its own step, and Door, Roof and Yard drawn outside and sold in the Depot. The gorilla vane followed in Q2b.

## Q2b. The public view, and the service learning quarters

Done (release 199, placeholder): with accounts, your public page shows the room at 320 px under the figures, with its step and since when, the trophy shelf's first three (with Show my achievements on, your pins first), and the library shelf's Reading now and Finished (with Show my library on). Show my quarters, on Your public page, starts on; the privacy page says it turns the room off. The summary's `quarters` part (engine/quarters-public.js, added by sync/publish.js so the summary every page loads never reads the catalogs) is `{ step, kind, style?, places, since?, day? }`, checked again by the account service (profile/routes.ts, cleanQuarters). The account service keeps quarters purchases in `trade_quarters` (migration 0074, additive): the one import records them, and once the Trading Post keeps an account's coins, POST /trade/quarters sells a step (after the one before it), a thing, a kind or a style at the tables' price, so Build, the kinds, the styles and the Depot's quarters things are bought through it. The gorilla vane came in once the master mark was in the site (release 194): the site's copy of the drawings cuts the site's own mark (scripts/quarters-art.mjs, SITE_CODE). The Depot's Your quarters row sits beside Missions and Your cache, where the Depot redesign (release 196) left a place for it.

- The public view (decisions 10, 11, 19, 26, 56): with accounts, the room at 320 px on your public page under the figures, the first three trophies and Reading now and Finished, with Show my quarters on from the start on Your public page, and a line on the privacy page. The public summary gains a `quarters` part (additive).
- The account service learns quarters purchases: the Trading Post's import counts their price, and with the Trading Post open a quarters thing is bought through the service.

## Q3. Finishes, views, seasons and the rest of motion

- Wallpaper and Flooring (decision 62) and the twelve window views (63).
- Seasonal sets on their dates (64), sold only in season and out each year on those dates, and the free garland with Decorate for the seasons (41).
- The single plays: a page turns once after you typed in your book, a new trophy shines twice the first time you see it (67), and the flag's cloth wave on anime.js. Moving pictures in Settings under Motion (68).

## Q4. The shelves in full

- The trophy shelf by group shape (cups, medals, plaques), rare marks, Choose what stands here and the cabinet (decisions 13 to 20), with pins growing to eight.
- The library shelf: the book on the desk, finished books as spines, short works, Show on the shelf (21 to 27), and the new achievement Cover to cover (15).

## Q5. Celebrations and the camp ground

- Celebrations with fireworks.js for a new step, a rare trophy, a good week, a best and a first place (71 to 76), replacing Fireworks on a new best.
- The camp ground (decisions 28 to 39), with accounts only, as camps are.

## Later: partner keyboards

- Keyboards made with partners, defined by the same JSON schema as the desk keyboards, loaded from the account service at run time rather than written into the site, so their names are never in the public repository. The owner adds them from the desk (notes/, the owner's desk), and they appear in the Supply Depot and on the desk's Keyboard place like any other keyboard. With accounts off they are not there; nothing else changes.

## What is measured

- `npm run quarters` (scripts/check-quarters.mjs): the art copy is current, the engine's rules in node (steps, prices, buying twice buys once, the ledger counts quarters spending, places hold only what is owned), and in a browser in both builds: the page loads with no console errors, buying in the Depot and placing in the room work on the device, reduced motion stops every animation, phone and computer widths, every row on one line at 360 px, and every control named for a screen reader.
- `npm run calm` with first ceilings for /you/quarters/.

## World class (the owner, November 29, 2026)

The owner, with screenshots of /you/quarters/ (the room drawing, then lists of the next step, In the room, The five steps, the Supply Depot row, From outside, and Outside): "this is very underwhelming at this time as the quarters (inside and out) should be a mainstay of what brings people back to practice and use the website. the quarters needs to be front and center and to get inside should be a click on the door/entryway or something. we need this to be world class and best in class ... i really like animation here a lot. night sky should twinkle, shooting stars, move the moon in time, etc." This replaces Q3 to Q5 above; the rules every phase keeps still hold. It comes right after the releases in progress, the Word chain fix and the ranks page, ahead of the dictionary page and the quiet pass.

1. **QW1. The scene is the page.** The page opens on the outside, full width, first; the door, flap or hatch takes you in, the view moving through it; Back steps out. Inside, touching a thing (desk, shelf, window, floor, lighting, pet's bed, and outside the door, roof, yard) opens its choices beside it; the lists leave the main view. Every part of the scene is a real button with a name ("Desk: nothing yet"), and a List view shows the same choices as a plain list, so nothing depends on seeing the picture. The next step shows outside as scaffolding that fills as coins and days add up.
2. **QW2. A living sky.** The time of day follows the viewer's own clock (dawn, day, dusk, night), the room's light with it; the moon crosses the sky through the night in its true phase for the date; stars twinkle, a shooting star now and then, the fire flickers, smoke drifts; indoors the lantern sways a little, a page turns, the pet breathes as it sleeps. Seasons (Q3's) through the year. Drawn in code (SVG, CSS and anime.js), paused when the page is not in view; with reduced motion, a still frame of the right time of day.
3. **QW3. The room shows your practice.** The trophy shelf holds your real achievements and personal bests beside what you bought; the library shelf the books you are typing, a ribbon at your place; a wall calendar marks the days you practiced; today's mission on the desk, ticked as you go; your gorilla at the desk when you have practiced today and resting in the evening when not. Nothing is ever taken away for a missed day; the room waits.
4. **QW4. Front and center.** The You page opens on your quarters; "Your quarters" near the top of the picture menu; when a run brings a step, an item or a trophy, one quiet line on the results card with a link to see it in place.
5. **QW5. The art.** The Field quarters first at full detail (depth, the lantern's and the fire's light, all five steps inside and out), then each of the other eleven kinds, one release each.

The next wave of quarters work (wallpaper and flooring, the isometric view, free placement, the apes, visits) is planned in plans/wave-quarters.md.

## The Art place (release 253)

The owner, November 30, 2026: an art section inside quarters, the site's background pictures in a frame bought in the Supply Depot, changing on its own. A tenth place of the room from the Hut, under your picture (art/quarters/frames.mjs ART_SPOT, found by rendering every thing at every step and kind); the site's 231 museum pictures from their thumbnails; six frames, the plain wood one free; Change the art: Never, Each visit, Every hour, Every day (the default); the piece up chosen from the time and the list, faded in over 600 ms, at once with reduced motion. Kept as preferences.quarters.places.art, settled whole; on a public page with accounts, inside.

## Every place at every step (release 261)

The owner accepted on December 1, 2026: release 240 left the Country flag out of the Airship and the Submarine, and some kinds without a door or a yard at some steps. Now every outside place is drawn at every step of every kind and in every style (art/quarters/kinds.mjs): the flag on a short staff where there is no ground (`COUNTRY_FLAG` entries `[x, foot, height, brace]`: the balloon's basket, the gondola's stern, the bell's side, the conning tower's after deck), a way in drawn for each kind that had none, and a yard where there is no ground (`mooredFloat`, `trackPlatform`, `skyDeck`, `seaLedge`). The sheets no longer say a place is missing. scripts/check-quarters-items.mjs A holds every place at every scene in node, and C proves each thing drawn, uncovered and covering nothing.

## The compound (approved December 5, 2026)

The owner, December 5, 2026: "I'm envisioning an isometric trading post, supply depot and cache just outside their quarters so they can travel to them and get to these that way ... to take it further camps could connect players quarters." On the proposal: "I accept your recommendations, write it into the plan." It is planned now and built later, so that the isometric layer is made to carry it (next-2026-12-07.md, the owner's answers of December 1).

**What it is.** Outside the door of your quarters, a small isometric yard with a path to three buildings:

- **The Supply Depot:** a quartermaster's hut with a counter.
- **The Trading Post:** a market stall.
- **Your cache:** a locked footlocker under a tree.

Later the yard can take more places, each opening a part of the site that already exists: a mission board, a Field Post mailbox, a firing range that opens the typing test, and a reading hut for the Library.

**The buildings show what is waiting,** so the yard is worth visiting and not a longer way to a menu:

- a flag on the Depot when new stock arrives;
- a lit lantern on the Trading Post when an offer waits;
- a glow on the cache when something is unopened;
- the mailbox flag up when mail has come.

Each sign is computed from data the page already has, and each is said in the building's name for a screen reader ("Supply Depot: new stock").

**Travel is never a chore:**

- One click on a building takes you there. Your avatar walks the path in a second or two once avatars have bodies; a second click, or reduced motion, skips the walk.
- The menu links stay. Every building is a real button with a name, reached by Tab, and the List view shows the same places as a plain list.
- Nothing is locked behind the yard: every page it opens is reached the same way as before.

**The buildings grow** with the step of your quarters, as the room does, and their styles are sold in the Supply Depot for GuerillaCoin, like the door, roof and yard.

**Camps, with accounts only.** The camp ground (Q5, decisions 28 to 39) becomes the camp's own yard:

- The members' quarters sit around a shared fire and a camp headquarters, which holds the camp's goal and a notice board.
- You walk to a neighbor's quarters to visit: a snapshot of the room and its guestbook first, live visits after live races are built (the owner's answer of December 1, 2026, on visits).
- Only members with Show my quarters on appear. Like every feature it starts on and can be turned off, and the privacy page says how.
- With accounts off there is no camp yard, and no sentence on the site says there is.

**Order:**

1. The yard and its three buildings come with the first isometric release, as entrances you click, with no walking. They need no avatar.
2. Walking comes with the avatar rig.
3. The camp yard comes after the room snapshot and guestbook.

A design board, "The compound", comes to the owner before any of it is built, as the isometric board did.

**Measured:** the quarters check grows to hold that every building is a named button and its page opens by click and by keyboard; that the signs match the data; that reduced motion skips every walk; that nothing is cut off at 320, 390, 768, 1280 and 1440 px; and that the camp yard shows only in the build with accounts and only members with Show my quarters on.
