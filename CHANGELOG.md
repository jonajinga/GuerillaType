# Changelog

Private release notes, newest first. Moved here from the public /changelog/ page on 2026-10-08 (owner decision: no behind-the-scenes pages on the site). The accounts entry is listed first; it ships when accounts are switched on.

## v0.19 — Optional accounts, and profiles that follow you between devices (2026-10-07)

- Settings has an Account card. Sign in with Google, GitHub, or a link sent to your email; there is no password. Your name on the site is a generated handle, which you can swap for another generated one. Signing in is optional, and nothing on the site is locked behind it.
- Add a profile to your account and it is kept the same on every device you sign in on: settings, results, personal bests, achievements, lesson and book progress, the adaptive model and your missed words. A new device that has never been used takes the account's profile in place of its empty one, so you do not end up with two.
- Practice already on a device is never uploaded without asking. The Account card asks, once per profile: add it to your account, or keep it on this device only.
- Typing never waits on the network. A run is saved in the browser as it always was and uploaded afterwards, on a quiet moment, or when you leave the page, even if you close the tab straight after the run. Offline, it waits; nothing is lost.
- Two devices typing on the same day add up once. Each device uploads only what it did itself, and the totals are put together in the browser, never on the server, which holds the copies and merges nothing. Settings follow the last change, field by field, so a theme chosen on the laptop and a sound chosen on the phone both keep.
- Deleting a profile that is in your account deletes it everywhere, the next time each device syncs, and it stays deleted. Work typed on a device after the deletion wins, and brings the profile back.
- Three things never leave the device they were made on: keystroke replays, imported texts, and the words you mistype in a text of your own. The keyboard layout and keyboard settings of a device stay with it too.
- Public profiles, if you want one: Settings, then Account, then Show a public profile publishes your level, XP, streak, timed and word-count bests, achievement count, and how many runs you typed on each of the last 365 days, at /u/ and your handle. Numbers only; off until you turn it on, and turning it off deletes the page at once. Bests the server replayed itself are marked verified; the rest are labeled as recorded in your browser. Its one badge is Early adopter, for an account made early; no badge is given by hand.
- Friends: follow someone by typing their handle exactly, under Settings, then Account. A friend is someone you follow who follows you back; the leaderboards' friends filter shows you both. Block and Unblock are there too.
- Leaderboards. With an account at least a day old, play a ranked 15-second, 60-second or 50-word test, or the daily 50 words everyone types the same. The server picks the text and the run uses the default settings. Nothing is sent when a run ends: press Submit to leaderboard, and the server replays your keystrokes and puts its own numbers on the board, with a replay anyone can watch. Report, Block and Remove my entries are on the leaderboards page.
- The account service stores an email address, a generated handle and sessions, and nothing it is offered beyond that: not the name or picture a provider hands over. Delete account, in Settings, removes everything at once. The privacy page has a section on it.
- The Account card works from the keyboard. A question about a profile keeps its focus while sync runs, focus stays with the profile you answered about, and signing out or deleting the account leaves focus on the card. A question about a profile you have since deleted goes away. The card never says "Everything is up to date" while a profile waits for your answer, and if the sync code cannot load it says so, and Sync now reloads the page.

## Release 254: Compete's countdown, on the screen (2026-11-30)

In the two phone columns of the Compete page (and Learn's Teams), a link's value sat beside its name on one line that could not wrap, so the weekly hour's countdown ran off the screen. Below 768 px a link with a value now stacks the value under its name inside the same 44 px row (pages/section-page.css).
## Release 253: Art on your quarters' wall (2026-11-30)

The owner, November 30, 2026: "It'd be great to have an 'art' section inside quarters where people can choose background pictures from the site that is already there and display it in a frame (customizable in the supply depot). Also they should be able to customize it so that it can automatically transition to different art/background pieces."

- **The Art place.** A tenth place of the room (engine/quarters.js PLACES, `art`), drawn from the Hut (art/quarters/room.mjs PLACE_FROM.art = 2). Its frame hangs under your picture at x 125, y 114, 46 by 35 in the room's units, the same at steps 2 to 5 (art/quarters/frames.mjs ART_SPOT); at the Tent its spot is on the left wall and its sheet says it shows from the Hut. The spot was found by rendering every thing of every place, both window states, at steps 2 to 5 and all five window shapes (420 rooms): nothing covers the frame and the frame covers nothing. check-quarters-items measures it in every room it draws.
- **Pictures.** The site's 231 museum backgrounds (engine/backgrounds.js BACKGROUNDS; the Space photographs are left out), drawn in the room from their existing 240 by 150 thumbnails, so no file is added. engine/quarters-art.js reads the list (names, thumbnails, search, the account service's check), kept apart from engine/quarters.js so the summary, the ledger and the prices never load it.
- **Frames.** Six, drawn in art/quarters/frames.mjs and written across by scripts/quarters-art.mjs (frames.js, and FRAMES and FREE_FRAME in the catalog): Plain wood (free, everyone's), Dark oak and Bamboo (Standard, 50), Black lacquer and Museum frame with a mat (Rare, 150), Gilt (Unique, 400). A new material, `lacquer`, in kit.mjs QMAT. The mat is the theme's paper. Bought frames are `q:frame-<id>` in depot.bought, priced by priceOfKey, so the ledger, the Trading Post's import and POST /trade/quarters take them with no change there. The Depot sells them in a Frames for art section after the room's places.
- **The sheet.** #quarters-art, pictures first: one compact row on top, Frame (a button with the frame's swatch and name that opens the frames as release 230's cards in a panel of the sheet, with the Depot's frames a link away; Back or Escape returns, and a locked frame's card goes back to that panel) and a Change the art select (Never, Each visit, Every hour, Every day; Every day by default, as every feature starts on); then the pictures as check-box cards by kind with a search (title, painter, year, kind, accents ignored). On a phone the row and the first pictures fit the first screen. At most 50 pictures; they take turns in the order chosen.
- **Changing on its own.** engine/quarters.js artIndex picks from the time and the list alone: the hour, the local day, or the minute the visit began; Never is the first chosen. On Each visit, the last visit's piece shows first and the visit's fades in (Web Animations, 600 ms) once the room is in view; Every hour and Every day set a timer to the next change. With reduced motion there is no fade. ?qtime and ?qdate set the clock, as for the sky.
- **Data and sync.** preferences.quarters.places.art = { pieces, frame, every }, settled whole as one place value by release 248's stamps (quarters.places.art); setPlace keeps it untouched. check-sync-merge and check-sync-engine test both.
- **Public page.** quarters-public.js sends places.art; the account service's cleanQuarters keeps only known pictures (at most 50, each once), a known frame (else the free one) and a known choice (workers/api/test/profile.test.ts). u-boot.js loads the pictures' list only when the part has art and hangs the piece up at the visit inside; an older service drops the object and the room draws no art. The outside view shows no art, since the painting hangs inside.
- **Words.** The guide's Supply Depot part has an Art paragraph with the frames' prices from src/_data/quartersFrames.js; the i box has an Art line; "Each place but Art holds one thing".
## Release 252: One insignia for each person, and the flagpole on the left (2026-11-30)

The owner's report of November 30, 2026: "We have the rank insignia shown twice in some places. That's duplicative." The leaderboard's entry sheet showed the rank's patch on the picture and the rank's insignia before "Fighter CrimsonCypress834".

- **The rule.** One insignia for a person in one place. Where the rank's name is written beside the picture, its insignia stays inline before the name and the picture's patch is not drawn; where no rank is written (a leaderboard's rows, the Friends page's rows, Stats' title, small discs), the patch stays. The rank is in the accessible name once.
- **At the source.** `fillDisc` takes a sixth argument and `discNode` a fifth, `{ patch: false }` (social/person.js), and `setDiscPatch` changes it on a disc already drawn. `insigniaInLine` now says whether it wrote the tag, so a row's picture drops its patch only where it did. The patch is off on: the entry sheet, the Time typed and Skill rows (they wrote the insignia and drew the patch), You's head (both builds; the patch returns while a nameplate hides the codename's line, since the plate writes the rank without an insignia), a public profile, the picture menu's card (signed in), the results card's name line (its page CSS that hid the patch is gone), a shared run's "shared by" line, the share sheet's who line, People's friends rows and their More sheet, the friends feed and friend requests, camp and group race rows, a Field Post dispatch's picture, and the study partner's row. A Field Post line that draws the sender above it now carries the insignia once, above, not also in the line.
- **The flagpole.** The owner, November 30, 2026: "Make sure when we display the flagpole it's to the left of the user icon pic not the right." The pole now stands at the picture's left (apple.css, `.disc__pole{right:calc(108% + 2px)}`), clear of the rank's patch, which reaches 8% past the left edge; the flag flies from the pole toward the picture, so it shows its front with the hoist at the pole and needs no mirroring. The room it takes moved to the left margin (person.js `placeRoom`, `--room-l`; a leaderboard disc adds it to its 0.75 rem).
- **Words.** The privacy page, the guide and the Ranks page said the patch is on your picture wherever your codename shows; each now says it is there where the rank's name is not written. check-ranks pins the privacy sentence.
- **The rank on a phone's leaderboard row.** Below 400 px the rank's name left the row with `display:none`, so a screen reader heard no rank there (the patch says nothing to one). It now leaves only the eye, with the visually-hidden declarations (pages/leaderboards.css); check-leaderboards-hub holds it hidden from the eye and present.
- **Where the rank sits.** The guide and the Ranks page said your rank shows before your codename on the leaderboards; since release 202 it follows it there, and on the Friends page it is under it. They now say before, beside or after, and that the insignia shows once. The privacy page's sentence says the same, and check-ranks pins it.
- **Gates.** New check-one-insignia counts the insignia seen for one person in each place, at 390 and 1440 px, light and dark, in both builds. check-ranks and check-gear-room expect no patch on a profile's or People's pictures; check-gear-room reads the fifth argument of `fillDisc` itself, not the count of commas. check-flags holds the pole left of the disc, flag included, clear of the patch and inside the room, at every size it shows.

## Release 251: Play a random game, on the screen (2026-11-30)

The Games page pulled the button 1.4 em to the left on phones, a hang meant for a borderless button; with its outline it ran off the screen. The hang is gone (pages/games.css).

## Release 250: Leaderboard buttons that do what they say (2026-11-30)

The owner's report of November 30, 2026, on an iPhone with accounts on: "Just about every button on this page opens the user's run there instead of doing what they say. Also clicking in the open white space also opens the user's run. Also when I open the run it should give exact wpm not rounded." The screenshot also showed the flag drawn over the start of "(you)".

- **The tap target.** A board row's button (pages/leaderboards-boot.js `row()`) stood for the whole row through a stretched `::after` (`position: absolute; inset: 0`), placed by `.lb__table tbody tr{position:relative}`. Safari does not make a table row the containing block of an absolutely positioned descendant, so on an iPhone the layer was placed by the page and covered it: every control and the white space opened the run. Chromium honors it, which is why no gate saw it. The layer is gone: the row itself takes the click (`tr.lb__row`), the press on the button bubbles to it, so the sheet opens once, and the button keeps the keyboard and the screen reader. Its focus ring is now drawn on the button. Only the main board's row had this; the Time typed and Skill rows have nothing to press, and the game and endless boards draw no table rows.
- **Exact speed.** A board entry is stored to the hundredth (workers/api/src/lb/routes.ts, `round2`). The row's sheet now shows all of it with the new `exactValue` (util/speed-unit.js): wpm and cpm to two places, wph to one, and wps and cps to three, converted from the stored value before rounding, as release 241 does. The row keeps one decimal.
- **The flag over "(you)".** The button was an inline block held to `calc(100% - 2.75rem)` of the cell, while a codename with a flag does not wrap (`.codename:has(.name-flag)`), so the name and flag ran out of the button over "(you)". The name, flag, and "(you)" now sit in one wrapping flex line (`.lb__who-line`), and the codename may wrap there. The row's 32 px picture carries release 229's flagpole, so the flag after the codename is hidden from the eye, as before.
- Tests:
  - check-leaderboards-hub F, at 390 and 1440 px, uses the owner's board (one row of their own, 83.84 wpm, a US flag), once with the pole and once without. It checks that no row holds a layer stretched by a positioned pseudo-element; that Play, Filters, Pin, More, each pop-up button, and the switch each land on themselves, and those safe to press do their own job without opening the run; that presses in the white space open nothing; that the row, and its name, open the run once with 83.84 wpm (419.20 cpm in cpm); and that the flag, codename, and "(you)" never meet and nothing is cut.
  - E waits for the reset to clear after All time, a race it lost now and then.
  - check-leaderboards reads the sheet's speed to the hundredth.
  - check-speed-units holds `exactText` in every unit.

## Release 249: More of your things on every device (2026-11-30)

The owner's answer of November 30, 2026 to release 248's three recommendations: "sync all three". Each of these was kept on one device before.

- **The dictionary's schedule of missed words.** It is now the profile's `dictionaryReview`. Each word is `{ step, due, len, at }`; a learned word becomes `{ at, done: true }`. `at` is the time of the word's last review.
  - Sync (merge.js, foldSocial): the later review wins per word, and the union of words is kept. A learned word stays learned on every device. 245's `clampStamps` holds the times like any other.
  - engine/dictionary.js keeps its rules, and the practice page hands it a store backed by the profile (dictionary-review.js `reviewStore`).
  - The early script still reads `tt:dictionary-review`, which is now a copy written whenever the schedule is read or changed.
  - On a device's first load, the schedule it kept before is merged into the open profile word by word (`tt:dictionary-review-moved`). Each word's last review is worked out from its due time and step.
- **A place in a class or a family.** It is now the profile's `memberships.class` and `memberships.family`: `{ place, at }` while joined, `{ at, left: true }` once left.
  - Sync: last writer per kind, so joining and leaving both travel.
  - The service's answers (the names, the work) change the place but not its `at`. A device that only heard the latest work cannot undo a leave made elsewhere.
  - social/places.js moves a browser's old `tt:classes` and `tt:families` places into their profiles on first read, with an old time (`MOVED_AT`) so any later join or leave wins, and then removes the keys.
  - main.js and the work card load when the open profile holds a place, or while an old key is still there.
- **Progress links' keys.** They travel in the account's own copy of its things, as short links' keys do (sync/keep.js, `progress`), for the profiles of the account only (social/progress-keys.js).
  - Per profile the later record wins: a link made, updated or withdrawn. A withdrawal is kept as a record until the link would have ended.
  - A link from before this release gets its make time from its end day.
  - The progress page loads again when a sync changes its link.
  - The progress link service still keeps no account, and the Worker's account copy is opaque, so no Worker code changed. New Worker tests (keep.test.ts) show that a key put in the account by one device lets a second session of the account withdraw the link, that the service's row holds no user, and that another account cannot read the copy.
- Words: the privacy page, the guide (practice modes, stats), and the class, family and progress link pages now say where each is kept, true in both builds.
- Tests:
  - check-sync-merge has four tests: the later review per word and the union, a learned word that stays learned, joining and leaving a class and a family, and older blobs.
  - check-sync-engine L runs through the real modules on two devices: each of the three moves in on first load and reaches the other device, and a learned word, a class left and a withdrawn link all travel.
  - check-classes and check-families read the place from the profile.

## Release 248: Your quarters and your day on every device (2026-11-30)

The owner's report of November 30, 2026, 09:13, on the phone: the results card said "Under a minute today" after several minutes on the desktop, and the quarters, inside and outside, showed a bare hut while the desktop held a wind chime, a hanging plant, a lantern, a library ladder, a tin mug, a stove, a parrot perch and a roof birdhouse.

What was wrong:
- The phone's copy had not caught up. `typedTodayText` reads `profile.daily`, which already adds up every device once a pull lands (merge.js, daily, a sum); its "on this device" comment was out of date. The phone was behind for two reasons. First, a page load or a return to the page looked at the account only when the last look was over five minutes old (engine.js `STALE_MS`). Second, a hidden or closing tab sent a profile only when its body fit in a keepalive request (60 KB), so a large profile's changes waited for that device's next page.
- Quarters places merged as one map. The stamps went one level down (`quarters.places`), so a placement or a clear on one device while the devices were apart replaced the whole arrangement of the other, on every device.
- A map taken whole in `lwwFields` kept only the whole value's stamp and dropped its parts' stamps.
- The Worker is not involved. It stores each blob as opaque bytes (8 MB a blob, 32 MB an account), with no schema and no trimming.

What changed:
- engine.js: every page load looks at the account (1.2 s after load, as before), and coming back to a page looks once the last look is 10 s old (`LOOK_AGAIN_MS`). A look that finds nothing new is one `GET /sync?rev=` answered "unchanged". `flushOnHide` sends a body over 60 KB as an ordinary request: a tab that is only hidden finishes it, a closing tab drops it, and the profile stays queued as before.
- engine.js `pushOnce`: the first page of release 248 on each device queues every profile of the signed-in account for one upload (`tt:sync-pushed-248`, per account). The owner's desktop arrangement reaches the account the next time a page is opened on the desktop. The phone then brings it in on its next page load. Nothing is asked of the owner.
- Quarters settle part by part (engine/pref-depth.js `DEEP_PREFERENCES`; merge.js `mergeDeep`):
  - Each place (`quarters.places.<place>`) and each step's style (`quarters.style.<step>`) goes to its last writer; the kind goes to its own last writer (`quarters.kind`).
  - A cleared place keeps its stamp, so the clear travels.
  - A part with no stamp of its own is as old as its map when it holds something, and has never been set when it holds nothing. So a device from before these stamps can never empty a place another device filled.
  - Ties go to the part that holds something, then to the value that sorts first.
  - The stamps used are written back, so devices that have seen each other agree.
  - Things bought and steps built stay a union (depot record, `mergeDepot`).
- profiles.js `stampChanges` stamps each place and each step for quarters. A place left alone, set before these stamps existed, gets the time its map last changed, taken before this write moves that time on.
- `lwwFields` keeps a map's part stamps when it takes the map whole.
- The results card's "today" line is refreshed when a pull lands (practice-boot.js, `gt:synced`).

Tests:
- check-sync-engine K (a desktop and a phone through the real engine): eight things placed on the desktop and a shelf on the phone, apart, are all kept on both; a place cleared on the phone travels; a style on one step travels with every place intact; a page opened soon after its last look still pulls; today's time is the sum of both devices; a profile over 60 KB is sent when the tab is hidden; release 248 queues every profile once, and only once; the backfill stamp.
- check-sync-merge has six tests for the quarters rules, with 200 random three-device histories for the three laws.
- Every check above fails on main, except the time sum and the "only once" check.
- check-sync-e2e Q holds the same in two real browsers against the Worker: Your quarters lists all six things on both, the phone's typing page brings the laptop's newest run unasked, and the card's line agrees.
## Release 245: Data integrity (2026-11-30)

The client half of the data audit of November 30, 2026 (round 2, F4 to F6, F8 to F11 and F14). The server and fairness findings (F1 to F3, F7, F12 and F13) are release 246.

- F4, a run saved to the wrong profile: the practice page keeps the profile active at the run's first key (`onBegin`) and passes it to recordSession as `profileId`; updateActive takes `opts.id`. The key model is written only into the profile it was built from (`modelOwner`). markRunning holds the run's profile for the whole run, so the mark no longer follows a switch made in another tab, and Settings refuses Switch while a run is going on elsewhere ("A run is going on in another tab. Finish it, then switch profiles."). The ghost run does the same.
- F10, two tabs erasing each other's key timing: engine/model-seen.js snapshots the page's model when it is built (noteModelLoaded), and session-recorder writes back only the perKey, perBigram and perTrigram entries that moved since the last save. adaptive.js is unchanged; a model never registered is written whole, as before.
- F5, a damaged profiles value written over: profiles.js readProfiles copies a value that does not parse (or is not a list) to `tt:profiles-damaged` before anything else, and persistProfiles refuses every save until that copy is made. main.js loads damaged-copy.js on any page while a copy exists: a toast says what happened and Download saves the copy as a text file and frees its space.
- F11: migrate() returns at once when the marker is newer than this build's schema, so an old tab never lowers it.
- F14: import-parsers.js reads the uncompressed sizes from the zip's directory (fflate's filter), never unpacks pictures, fonts or media, and refuses a file whose text would pass 100 MB (`ZIP_TEXT_LIMIT`), saying so.
- F6, lists settled as one value: engine/keyed-lists.js. Collections and the preferences kits, customThemes and historyPresets carry per-item stamps and deletion records in `profile.listStamps`, written by stampChanges; the fold takes each item from the copy that changed it last and keeps a deletion (kept a year, at most 200 a list). While no copy of a list has stamps, the old whole-list rule stands; a copy without stamps removes nothing.
- F8, a restored backup losing runs on joining: the joining fold adds, counter by counter, at least the totals of the runs no other copy holds (from the list of runs, as session-recorder counts them; runs older than a full copy's oldest are left out).
- F9, clock skew: util/clock.js keeps the difference to the account service's Date header (net/api.js reads it on every answer; the Worker now exposes Date to the site), ignored under a minute. profiles.js stamps resets, settings, names, collections and deletions with the corrected time. The fold holds every stamp in a blob to the time the service received it (`serverAt`, from the manifest) and this copy's to now (merge.js clampStamps).
- Gates: check-data-integrity (new, node, sections A to H, each failing on the tree before this release); check-sync-merge's fold now runs at a "now" after the dates its tests stamp. check-changelog: 225 to 244 wait.
## Release 244: Words that match what the site does (2026-11-30)

The fixes from the words audit, as the planner decided them.

- Analytics (F2): the privacy page's Umami list names what every finished run sends (practice-boot.js, finish: session_finish with its whole-number wpm and accuracy, the wpm, accuracy, per-finger and practice-volume brackets, lesson and challenge outcomes, speed milestones, perfect runs and game scores). Every "only way anything about your typing leaves" sentence, in both builds, now names the analytics as the exception and Count my visits as the switch; the at-a-glance line, the guide's Privacy section, the About section, the Count my visits hint and its guide line say the same. "Per-finger accuracy buckets" moved out of "for public texts only": finger_acc fires for every run. analytics.js track() now reads tt:count-visits at every event, so turning Count my visits off in another tab stops a page that already loaded Umami.
- Preview pictures (F1): privacy.md describes the 38 cards of release 218, one per kind and one per mode, with the speed in the link's words (check-share-copy pins the new sentence in place of the old grid's).
- Test behavior (F3, F6): the section names the three rules that start on (End on the last letter, Show a wrong key, Restart paragraph); Skip punctuation lists hyphens, dashes, the minus sign and curly quotes (typing-engine.js SKIP_PUNCT).
- Storage (F5): quick-start and the guide's Privacy say "your browser's storage", since texts, highlights, articles and replays are in IndexedDB.
- Chapter lists (F8): .reader__select and .book-reader__chapter-select lose text-overflow: ellipsis and the 20rem cap; they take the row and wrap where base-select allows (forms.css). Quarters labels (quarters.css .qspot__tag) are left for releases 230 and 240.
- Counts (S1, S2): drills.md counts modeLists.drills.rows and modeLists.drillLanguages (it said seventy-one; the page lists 250); lessons.md reads lessons.length, the stages and course.passAcc/passWpm, as does new-to-touch-typing.md; supply-depot.md reads prices and sell-backs from the new src/_data/depotPrices.js (depot.js PRICES and SELL_SHARE). check-course reads the pass rule from course.js.
- Both builds (B1 to B4): ranked runs are named only in the build with accounts (practice-modes, test-behavior, tags and pins, settings' fireworks); letters' "syncs with your account" likewise; a challenge's best is "on this device" only without accounts; the FAQ's "Can I message other people?" has its own answer with accounts (set phrases, runs, duels and suggestions, no message of one's own).
- Errors (E1 to E3): Import JSON catches a file that is not JSON and says what to choose; the account service's 500 and the clients' fallbacks say the request did not go through and to try again in a minute; "Could not reach the server" and the poems toast say to check the connection.
- What's new: release-244.md, with the beret line (F7) in the accounts block. F4 (lesson 3's keys) waits on the learning-science audit.
## Release 241: The engine's math (2026-11-30)

The fixes of the audit of the engine's statistics, as the planner decided them (November 30, 2026). Stored runs, bests and history are not recomputed; runs before this release counted speed the older way.

- Net speed: speed counts the text as it stands at the end. The engine keeps `correctChars` as the characters credited now (a place gives its credit back when Backspace, Ctrl+Backspace, Delete on error or Restart paragraph takes it), with `correctKeys` for accuracy and `netAuto` for marks Skip punctuation cleared. metrics.js analyseRun keeps the same `netChars` (and the chart's net line follows a backspace down), verify.js reads it, so the account service's speed and its team, league and boss counts are net too, and the number pad's KPH is the right keys that stand. Raw still counts every key, and now the cleared marks too, so raw is never below speed.
- Timed tests end on time: a key at or after the bell is refused and ends the run, finish() caps a timed run's time at its duration, a hidden tab pauses a running test as Pause does (practice-boot, visibilitychange; a ranked run is not paused but still ends on time), and analyseRun and verify drop keys logged after the bell (`deadline`, with 250 ms for the log's rounding).
- Per-word speed: letters and the closing space, the word strip's figure, in the engine, verify's engineWordWpm, the chart, consistency and the burst minimum. A backspace back over a word's space drops its entry and restores its start time, a word timed at 0 ms is left out, the word clocks skip a pause, and each speed carries the place of its space (`perWordAt`) for the slow words.
- Consistency is null with fewer than two finished words (util/stats-math.js), stored as null, and shown as a dash with "Needs two finished words" on the card, in history and in Stats; a share link leaves `con` out, and a consistency goal is not met.
- speedNumber converts a unit other than wpm from the unrounded value and rounds once; wpm keeps the record's tenth so the card and history agree. The card hands over the run's unrounded speed (`_wpmExact`, `_rawExact`). A run saved since this release keeps its net and raw characters (`nc`, `rk`) beside `ms`, and history, the CSV, the sessions list and the trend tips work out every unit other than wpm from them (`runWpm`, `runRaw`); older runs use their tenth.
- The consistency challenges' blurb and the planner's drafts say consistency is measured word by word, not second by second.
- Accuracy is rounded down everywhere it is shown whole (`wholeAccuracy`, util/number-look.js): the live bar, the screen reader's line, history, Stats and the other pages.
- Failure and goal messages compare in the person's unit, round down, and show a decimal where the whole numbers would match (`belowPair`, `speedBelow`); the engine hands over unrounded values, and evaluateGoal takes the unit.
- The slow keys' line is the true average of every keystroke, spaces included, without gaps over 2 seconds, and says so. Dictation's card and guide say the clock starts at the first key. Esc on a paused run resumes the timer first, and so does finish() itself.
- Gates: check-engine-math (new; node half and a browser half), check-metrics, check-results-card H and check-dictation updated.
## Release 240: Your quarters, every thing in its place (2026-11-30)

The owner, November 30, 2026: "run a full test of the quarters system and the items we can place in the quarters to ensure they all animate properly and appear properly", with the library ladder missing, the crate shelf wrong, the mug still, and "the birdhouse covers my flag"; and "add a place for the users chosen flag to go as well".

- A new gate, check-quarters-items (`npm run quarters-items`, in both builds): from the catalog's data it places every thing of every place (75 on sale, in 11 places) at every step of the field quarters, at the first step of every shelter and with every window shape, and outside in all 13 kinds at 5 steps and the 12 styles, in rounds so every place is full; each must draw, sit inside the scene by its place's spot, and not be covered (hit-tested at a grid of points, paint lighter than half seen through), nor cover the trophies, the open book, the lamp, the book stack, your picture, a kind's own flag, the scaffolding or the country flag. Each thing alone: what moves moves (600 ms apart), nothing moves with reduced motion, and it draws in light and dark. The trophies earned, every shelf at every step. The placed note and the popover's placement. It writes a contact sheet, light beside dark (`$QUARTERS_ITEMS_LOGS`, default ../gt-qitems-logs). Things and fixed parts are marked in the drawing (`data-q-item`, `data-q-place`, `data-q-fixed`, `data-q-trophy`).
- The library (art/quarters/room.mjs `library()`, `LIBRARY`): the ladder, the crate bookcase and the bookends drew only from the Lodge (`step >= 4`); now at the Hut (against the wall shelf) and the Bungalow (the low case) too, the crate bookcase standing on the floor at every step (it hung 44 units above it at the Lodge), and the ladder drawn narrower than tall at x 350 so it no longer covers the trophy shelf and the desk. `PLACE_FROM` names the places the Tent does not draw (window, wall, shelf, library; the keyboard until the Bungalow); their sheet says from which step a choice shows.
- The crate shelf (items.mjs `trophyShelf("crate")`): an open crate hung on the wall, 28 units deep inside, so trophies 22 tall stand within it instead of through its top board; medals (kit.mjs `medal`) stand on a small wooden stand.
- Motion: the mug's steam was two hairlines at 0.45 opacity, under a pixel at the desk's scale, so it read as still; it is three wisps in a new `steam` token, rising in turn. The fish bowl's help said the fish swims, and nothing moved: `.swim`. The pets breathe (quarters.css) and the catalog now says so (`motion`). The country flag waves (`.wave`). All stop with reduced motion.
- The tire swing hung from the sky in every yard: it has a frame of its own. The trophies stand evenly with room at the shelf's ends (the first cup overhung it), eight a little smaller; the bamboo shelf's posts are shorter, clear of the desk lamp's shade; the globe stands before the library, clear of the desk.
- The roof (kinds.mjs `sceneBody`, kit.mjs `flagsMove`): a kind's own flag or pennant where the Roof place's thing goes (29 of 77 scenes) moves to the thing's right, its pole run down behind the building. Chosen over a post for the birdhouse because every roof thing (both vanes, the dish, the panel) met the same flags. The Riverboat's flat roof had no height (`house()` returned NaN), so a roof thing stood in the sky. The Sea base's roof thing ran off the top (held to the picture), and the walled castle's yard thing off its right edge (x 236, now 222). Outside, a place the kind does not draw at its step (no door, roof or yard) has no spot, and its sheet says where it shows.
- Lights that stand (oil lamp, candles, firefly jar) stood on the sill over a window box; with the Window place full they stand on the floor, and the light's spot follows (quarters/spots.js `roomSpots(step, places)`).
- The Country flag place (engine/quarters.js `FLAG_PLACE`, OUTSIDE): the country flag worn in your picture (engine/depot.js `countryWorn`), drawn from lib/og/flags.js as the picture draws it, on an ink pole at a spot per kind and step clear of everything (kinds.mjs `COUNTRY_FLAG`, found by rendering each scene; none for the Airship and the Submarine). Free and on once a flag is worn; Nothing is kept as `""`. With no flag worn the sheet points to Your cache or the Supply Depot, and no pole is drawn. The public summary carries it (`places.flag`, `flag-cc-<code>`), and the account service accepts a Depot country flag there (profile/routes.ts `cleanQuarters`).
- The placed note: `#quarters-status` is a visually hidden polite status; the words show as the site's toast (components/toast.css) at the foot of the scene, or the window's foot in List view.
- The popover (pages/quarters-page.js `beside`, `popAt`): held inside the scene (right, left, below, above, else clamped), with `--pop-h` so a tall list scrolls inside it.
## Release 239: A wider Supply Depot (2026-11-30)

The owner, November 30, 2026: "the supply depot page is really tall on desktops, couldnt we lay this out wider so more is viewable by the users?" The Depot was the You pages' 34rem column at every width, with each open shelf a row that scrolled sideways.

- From 1024 px, two columns inside the site's column (--max-width less the gutters, as release 237 aligns every page): your picture, the balance, the worn line, the three rows and the status line on the left, 20rem wide, sticky under the header (`top: --header-h` plus 1rem); the Gear and Quarters shelves on the right. A left column taller than the window is marked `data-unstuck` (pages/depot-page.js, a ResizeObserver) and scrolls with the page.
- From 768 px, the page takes the whole column, the top block stays 34rem and centered below 1024 px, and an open shelf, the Gear's and the Quarters', is a grid (`repeat(auto-fill, minmax(8rem, 1fr))`) in place of the sideways row: five cards a row at 1440 px, each row's cards as tall as the tallest. See all stays where it adds what is not on sale today, or opens the flags; elsewhere every card is already shown, so its row is hidden. Below 768 px nothing changes.
- Wrappers only in the markup (src/you-depot.njk: `.depot-layout`, `.depot-side`, `.depot-main`); the keyboard order is the left column, then the shelves. pages/depot-quarters.js is untouched.
- Gates: check-depot G (at 1440 px two columns, the left sticky and held under the header after a scroll, an open shelf four cards or more a row, equal heights; at 390 px one column, shelves still scroll sideways). Calm ceilings for /you/depot/ go down.
## Release 237: Bars that line up with the page (2026-11-30)

The owner's report of November 30, 2026, from a window about 2000 px wide: "make sure all of our pages have proper alignment of the page name. for example Stats is all the way to the left on desktop", and "the close button should also not be all the way to the right". Measured at 1280, 1440, 1600, 1920, 2000 and 2560 px, at device scale 1 and 1.25, every page's column (.site-main) and the header were already centered on the same edges; two bars that span the window were not, and next to them the page looked pushed to the right.

- Stats and Settings over a page (panels.js, components/panel.css): the bar kept its title and Close inside --gutter of the window's edges. Its contents are now a row (`.gt-panel__bar-in`) as wide as .site-main and centered the same way, so the title starts on the column's left edge and Close ends on its right edge. The bar and the box that scrolls both keep a scrollbar's room on the right (`scrollbar-gutter: stable`; none on a phone), so they center in the same width whether or not the page scrolls. The fill and the hairline still span the window.
- The announcement (navigation.css): from 768 px it takes the header's --frame-pad, its text has no 68ch cap, and the close mark ends on the column's right edge with its 44 px target hanging outside, as the header's picture does. Under 768 px it is as it was.
- Gate: check-wide-alignment (npm run wide-alignment, in both builds in release-check). At 1440, 2000 and 2560 px, on a page of each kind (and with accounts, Compete, Ranked runs, a profile and the Field Post): the column is centered within 2 px, the header's mark and picture are on its edges, the announcement's text and close mark are on its edges, and Stats and Settings over a page have their title and Close on its edges.
## Release 236: The whole dictionary (2026-11-30)

The owner, November 30, 2026: every definition of the Webster's in use on the site, but what the word filter holds back and cross-references; and, the same day, Greek letters and special print marks may be left out too (plans/dictionary.md, "Release 236").

- The import (scripts/import-webster.mjs, buildFull) keeps every headword and sense of the 1913 source: 148,314 senses under 105,402 entries (91,208 headwords), from 113,298 entries read, where Dictionary mode had 30,780. Left out: cross-references 6,198 (isCrossRef, and a bare "imp." or "of Abide." under a past-tense or participle label), untypeable characters 1,514, print marks 558, text the transcription broke 830, the word filter 129 headwords and 615 senses, and the skip list's three broken entries (devil, gulf, intercourse). HOLD_TERMS and the other 82 skip-listed entries no longer hold anything back (the owner, November 30, 2026: "None of those words concern me, add them all except the ones where the definition is broken in the file."); HOLD_TERMS and LIST_STEMS still apply to the word lists. scripts/lib/webster.mjs reads with `{ full: true }` the lettered senses that follow a header with no blank line or share a block, and the part of speech as the source prints it. Old labels ("[Obs.]", "[R.]", "[Written also ...]") stay at a sense's end; etymology notes ("[L., ...]") do not.
- Ids: the 30,780 ids of before stay on the senses they named (notes/data/webster-legacy.json, written once from main at 5ad781fff), so typed marks, favorites and the two dictionary achievements stay true. A new sense is `<entry>-s<n>`; a multi-word headword is a slug ("air-engine").
- Dictionary mode: a sense a test, "bear (v.) 2: ..."; no part of speech when the source gives none. Long has no top any more (lines run to 783 characters). A random draw leaves out the 4,997 lines with a word over 14 letters (dictionaryDrawable), for the 320 px phone; Type still opens them. Today's word draws only from the 30,780 of before (t: 1), which passed the modern check (todaysPick). 256 hash shards (DICTIONARY_SHARDS, early-data.njk's hand copy), 62 to 77 KB each.
- The A to Z page (lib/dictionary-az.js, pages/dictionary-page.js, src/library-dictionary.njk): an entry is its headword and part of speech over its senses, numbered when there are more than one, each a row with its own check, star and Type. Pages of whole entries up to 32 KB (505 files) and one file per letter of each page's first key and count (26, about 1 KB each at most), found by key (keyOf, idKeys); about 787 dictionary files where there were about 704. "Show the next 50" and "Show the 50 before" are Show more and Show earlier entries. X has 137 entries.
- The word lists are untouched, byte for byte: the library's editions have grown since November 17, so the modern check would now give other lists, and the import writes them only with `--lists`. check-quizzes and build-chain-words read only the entries of before (t), so the word chain's words do not change.
- Gates: check-dictionary (B, C, D, P new: shapes, numbering, the draw, labels, the legacy ids), check-dictionary-page (pages by bytes, letter files, X, Show more, ids by sense).
## Release 235: Your result on the ranked cards (2026-11-30)

The owner's two notes of November 30, 2026, on the Ranked runs page (src/ranked.njk, pages/ranked-boot.js): "poor text overflow/alignment here", and "this also doesn't show if a user has actually done the daily words or weekly challenge this week and i have, we should show them their information for those runs here in those cards so they know where they stand".

- Clipping: each card's top line held the period and the countdown side by side with `white-space:nowrap`, in a card a third of a 34rem column, so "Resets in 16 h 51 min" ran past the card's edge. The top line is now the period alone (Daily, Weekly, the year), and the countdown is a muted line of its own under the name that wraps. The year's card says the day its board resets ("Resets on December 31", the local day of midnight UTC on January 1) instead of nothing.
- Every card has the same lines: the period with Done (a Lucide check) beside it once run, the name, your result, your place, the reset, and the action at the foot. The grid stretches the cards in a row to one height, so Start lines up along the bottom.
- Your result: a ranked run typed to its end now keeps its board with the run (`rb` on the session record, engine/session-recorder.js; set only for a run started from `?ranked=`, never a duel or a race). A card shows your fastest saved run on its board in the board's current UTC period, with its accuracy, in your speed unit; your place ("12th of 340") comes from GET /lb/mine, which the page already asked for, and only for that same period. A card with the service's entry but no saved run on this device shows the service's speed alone. Start becomes Try again once run, since a board keeps each person's fastest run of the period (workers/api/src/lb/routes.ts). Runs saved before this release carry no board, so their cards show Done only from the service.
- The choice under the cards: the pop-up button is a `<label>`, so it took the form label's `margin-bottom:.35rem` (components/forms.css), which made its row 5.6 px taller and sat the button and its words 2.8 px above the middle of the row. `.pop` now sets `margin:0` (pages/popup.css), which also brings the leaderboards' pop-up buttons and the dictionary's Show onto the middle of their bars.
- The guide's Ranked runs paragraph says what a card shows once run.
- Gates: a new check-ranked-cards (both builds): the cards' source and the run's board; with accounts, seeded runs (none, today, this week, last week, the year, last year, another board) against a stand-in service, the words, the action and its target, the place only for this period and only signed in; and at 320, 390, 768 and 1440 px, light and dark, no text wider than its box or outside its card or row, no ellipsis, no sideways scroll, cards in a row one height with Start along the bottom, and each row's label and value on one center line.
## Release 234: Quarters, larger, on a public page (2026-11-30)

The owner, November 30, 2026, on the public profile's small room: "let us make quarters larger and show outside with ability to go inside here". Accounts only, since /u/ is built only with accounts.

- The Quarters part of /u/ (src/u.njk) fills the main column at every width, on an 8 by 5 stage, and opens on the outside: the kind at its step, or the step's style, with the Door, Roof and Yard things, drawn by Your quarters' own code (quarters/public-room.js, `publicOutside`, which calls art/kinds.js `sceneBody` and spots.js `outsideSpots` for the door). The sky is the drawing's own daytime one; the living sky is not loaded here. The room is drawn at the column's width, with the full detail ladder from 400 px up (`publicRoom`'s new `w`).
- Go inside, a btn--small beside the caption, swaps to the room and reads Go outside; the focus stays on it. Two-state text, not aria-pressed, since its words change. The door is a place to press over the way in (44 px at least), drawn as nothing and hidden from screen readers, since Go inside does the same. The two views crossfade at the site's slow timing; with less motion asked for they swap at once. The hidden view is out of sight and out of the accessibility tree.
- Look only: no spots, no Hide spots, no sheets and no Build. The caption stays ("Hut, since ..."). With no quarters part, nothing changes.
- Gates: check-public-profile (the column's width at 1280 and 390 px, outside first and named, Enter and Space on the toggle with the focus kept, the door, one control only, and reduced motion). check-changelog waits for 231 to 233 too.

## Release 233: Next word goes on through the dictionary (2026-11-30)

The owner, November 30, 2026: Next word after a word typed from the dictionary page went to a random word; it should go to the next word listed there, while Dictionary mode from the Mode list stays random.

- Next word (practice-boot.js, `nextAction`): a run with `from=dictionary` and a `wid` looks up the entry after it while the run goes on (`dictionaryAfter`), from the A to Z files the page reads (`/data/dictionary/az/<letter>.json`, each letter's ids in order), on into the next letter at a letter's end and past X, which has no file. The link keeps `wid=<next>&from=dictionary`, so the chain and the way back go on. Its description names the word: "Type the next word in the dictionary, lucid."
- The view: Type on the page adds `&view=fav`, `typed` or `todo` when Show is Favorites, Typed or Not yet (pages/dictionary-page.js), and Next word walks that list, read from the profile when the run starts. The Find a word search only moves the page, so it has no view to carry.
- After the last entry (in the view), the card offers Back to the dictionary, at that entry, instead of wrapping around. Until the order loads, or if it does not, Next word draws a word at random as before.
- Moving on by itself (auto-advance) goes to the same next entry; after the last it stops on the card. A restart keeps `wid`, so it retypes the same word, as it did already.
- Without `from=dictionary`, Dictionary mode is unchanged: random, by length.
- The guide's Dictionary paragraph says both.
- Gates: check-dictionary-page K (Next word goes to the next entry and keeps from=dictionary, crosses a letter's end, keeps to Favorites, the last entry leads back, restart retypes the word, and without from it stays random).
## Release 232: Eyes for every face (2026-11-30)

The owner, November 30, 2026, on the picture editor's Face row: "the eyes are great for the original face but need to be redone for the other faces just as well." Release 194 rebuilt the original face's eye (an almond with an iris, a pupil and a catchlight, built for dark, and the second eye L2), but the other nine faces kept the old hand-drawn slivers in lib/og/picture.js's FACE_PARTS, with no iris, and their far eyes were those slivers scaled.

- art/parts/expressions.mjs builds each face's eye from the original eye itself (eye.mjs, EYE and IRIS, with L2's shift): the same almond cut by its lids (the white clipped by a parabola in the eye's own frame, turned -8 degrees as the glasses are), with the iris, pupil and catchlight cut a line of white short of the lid so the lid reads as a lid in two tones, and the pupil never shows on the lid in the dark theme. Determined: lids drawn down toward the nose. Surprised: the almond opened taller and rounder, a smaller iris with white all round. Grin: the lower lid pushed up into a crescent. Sleepy: the lid most of the way down, no catchlight. Skeptical: the near lid flat and half down, the far eye wider. Tired: heavy lids drooping outward and a little bag, no catchlight. Calm, proud and the wink are shut: a paper lash line from corner to corner, bowed down at rest, up in a happy crescent, and a chevron toward the nose for the wink, whose far eye stays the original's.
- The far eye of each face is its near eye mirrored in the lids (both inner corners toward the nose), then made smaller and moved as before (gen-mark's farOf). The eye's corners stay put, so the glasses fit as before (depot-art's eye centers unchanged).
- scripts/gen-mark.mjs writes FACE_EYES (new) and FAR_EYES into lib/og/picture.js from the art; faceParts draws a face's own eye parts in the mark's eye's place. The eye entries leave FACE_PARTS, which keeps only the mouths. characters.js and depot-art.js regenerate unchanged; the female gorillas take the new eyes through eyeAt.
- Gates: check-pictures lets a face change its iris, pupil and catchlight, checks that every open eye keeps its iris and pupil near and far and every shut eye is one line, and runs art/check.mjs's point check on every face's eyes (no point closer than a quarter unit).
## Release 231: A tidier Field Post (2026-11-30)

The owner's two requests of November 30, 2026, on the Field Post (accounts builds only).

- "I dont know why those dots are there": a dispatch's body drew `discNode("", ...)`, an empty gray circle, for every notice with no sender (the site's own, such as Starred boards reset, and Someone's, release 41b) and for every field report. pages/inbox-page.js now draws the disc only when the notice has a sender (`n.from`); the field report has none. Without it the body's words start at the body's 26 px inset, the left edge of the title above, at 390 and 1440 px.
- "What can reach you": "place this in a collapsible modal near the top". The nine switches left the foot of the page for a sheet (`apple.sheet`, `#inbox-switches-sheet`, titled What can reach you), opened by a small button in the title's actions, before the i button (`#inbox-switches-open`, Lucide settings, `aria-haspopup="dialog"`, `data-opens`, util/opens.js). The switches keep their ids, `data-inbox-pref`, storage and behavior; `#inbox-switches` is now the section inside the sheet, and the button hides with it when the service is not ready. The native `<dialog>` moves focus in, Escape closes it, and focus goes back to the button. /you/inbox/#inbox-switches, or a switch's id such as #inbox-duels, opens the sheet at that switch once the Field Post has loaded, so an old address still finds them. The help sheet's What can reach you line says where the button is.
- Anchors and the privacy page: no page linked to these switches by id, and Settings has no row for them. The privacy page ("What can reach you, on your Field Post, turns off each kind of dispatch"; "turn off Trading Post under What can reach you there"), the guide's Field report paragraph and the welcome dispatch name What can reach you on the Field Post, which stays true, so their words are unchanged.
- Gates: check-inbox (setSwitch opens the sheet first; R checks Someone's dispatch has no disc and lines up with the title, and a friend's has one; C checks the button by the title, the sheet's nine switches in order, none at the foot, Enter and Escape with focus in and back, and the anchor), check-suggest-handicap and check-missions open the sheet before pressing a switch. WAITING in check-changelog lists 225 to 230, built beside this one.
## Release 230: Choosing for your quarters, in pictures (2026-11-30)

The owner, November 30, 2026, on the Kind sheet ("this is not world class, it is cramped and distracting and poorly presented") and on an empty Window ("surely we can present better text/button here that leads them to the supply depot?"); then on the next step's note ("i dont think we need text like this here, if anything just put it in an i modal") and the scene's dots ("users should be able to hide/show the dots/buttons here easily").

- Every choice sheet in Your quarters (the Kind, the step's style, and each place: the nine in the room and Door, Roof and Yard) is a grid of picture cards (`.qgrid`, `.qcard`; pages/quarters-page.js, `cardHtml`): 2 across under 600 px, 3 to 1023 px, 4 from 1024 px. Each card is its drawing at the card's width in one aspect (8 by 5 for scenes, square for things), so a row is one height, and under it only the name, which wraps. The "Tent at your step" line and the long Depot link are gone from the cards.
- What you own is a real radio inside the fieldset, styled as the card: a ring and a check when chosen, arrow keys between them. What you do not own is a button with the coin and its price on the picture, or Lucide's award for one an achievement earns, and Lucide's lock. Its accessible name says its grade and price, or its achievement. The grade is not shown on the card: the price already tells Standard, Rare and Unique apart, and the card's own panel names it.
- Pressing one opens its card inside the sheet (`[data-q-detail]`): the drawing large, the name (which takes the focus), the grade and the price with the coin, or "Earned with" and the achievement, a kind's step ("At your step, the Tree hut."), and one primary button: Get it in the Supply Depot, to `/you/depot/#item-q-<key>`, or See achievements, to `/stats/#achievements`. Back, or Escape, returns to the grid and the card pressed; Escape there closes the sheet.
- The Depot opens the section of `#item-q-<key>` and puts the focus on that card (pages/depot-page.js, `openFromHash`).
- A place with nothing owned shows "Nothing here yet.", the Depot's things for it with their prices, and a full-width primary button, "Shop windows in the Supply Depot" (the place's plural; "desk things" and the like where the place's name is not what is sold), to `#depot-sec-q-<place>`. Once one is owned, Nothing is the first card, an empty frame, and the button is a plain one. The Keyboard place, with no keyboard sold yet, says "You own no keyboard yet."
- The next step's note ("Coins and practice together: a missed day never takes a step away.", and "Building spends ... once. No step is ever lost." when ready) is gone from List view and the scaffolding's popover, elements and all. The i box's Never lost entry already says both. The Kind and style sheets' own notes are gone too; the i box's Kinds entry says them.
- Hide spots, a toggle under the scene (aria-pressed, Lucide eye-off and eye, one label), takes away the dots and their tags, the door's too. The spots keep their places to press, their names and the Tab order, and a spot in keyboard focus shows itself. Remembered in this browser (`tt:quarters-spots`), as List view is; spots show at first. The i box and the guide say it in a line.
- Lucide lock, award, eye and eye-off join util/icons.js and src/assets/img/icons/.
- Gates: check-quarters (the Kind grid: cards, columns, names whole, one height a row, radio with ring and check, price badges with the coin and lock, award; the detail panel, its focus, its button target, Escape and Back; the Depot landing on the card; the shelf's Nothing card, sale cards and arrow keys; K, the empty Window and one owned at 390 and 1440 px, and Hide spots: pressed state, kept on reload, a hidden spot still opens, Tab shows it). check-changelog waits for 225 to 229.
## Release 229: A supply drop from the air (2026-11-30)

The owner's requests of November 30, 2026: "there is poor alignment of the crate here and we can do better with the supply crate itself, i envision an aircraft flying by and dropping a better drawn crate and it opening to reveal the guerilla coin. no need to write the supply drop text. animate it nicely"; "couldnt we show the flag as the flagpole here? I'd prefer to show the flag like that wherever the user icon is actually"; and, on You's head, "no need to duplicate the rank text here. let us increase the size of the insignia next to the rank that is next to the username. also no need to show the flag as the flagpole is showing there. improve the way the study partner is shown".

- The supply drop (fx/supply-drop.js): the line "Supply drop: 23. Supply Depot" and its small crate are gone. Under the card's numbers, in the coin line's slot, a stage 88 px tall (72 on a short phone) holds a side-view cargo aircraft, a parachute and a wooden crate with two straps, all pictures in the theme's ink and paper; only the coin (the site's own GuerillaCoin drawing) keeps its brass. With the browser's Web Animations (anime.js is no longer loaded for it): the aircraft crosses in 1.1 s, the crate leaves it at the card's axis and falls under the canopy, lands with a small squash, its lid swings open flat beside it, and the coin rises with "+23", about 2.3 s in all. The page is drawn in the last state and the motion plays over it, so the stage never changes height and reduced motion (or anything failing) shows the open crate and the coin at once. The stage is hidden from a screen reader, takes no pointer or focus, and has no link; one sentence beside it, "Supply drop: 23 coins.", is read with the card. The Supply Depot stays a row of the You menu.
- The coin line (engine/depot.js coinsEarned) now also returns `drop` and `rest`: a drop's coins rise from the crate, and the coin line shows only the rest with its own reason, so "+23 from a drop" never shows.
- The flagpole (social/name-flags.js poleNode and pairPoles, social/person.js): every disc whose person shows a flag carries a thin pole in the theme's ink at its right, rising past its top, with the same flag-icons drawing at its head, scaled with the disc (15 to 30 px wide). The room it takes at the right and the top is given as gear's is (release 220), measured as drawn. Under 28 px (disc--small, the study partner's old line) the pole is hidden, and a large own picture that wears the flag as gear needs none. The flag after the codename beside a disc with its pole is hidden from the eye only (`data-on-pole`), so the country stays in the accessible name. This covers the picture menu, You's head, the results card's name line, a profile, board and time-skill rows, Friends and every list drawn with person.js.
- You's head: the rank row (partials/you/rank.njk, still on Stats) is gone from You. The rank before the codename, insignia and name, is the link to /ranks/ ("Scout, all the ranks"), the insignia 1em; without a codename the rank stands in its place, the level and streak under it. The next rank's threshold is the speed tile's line, "Last 30 days. Courier at 40 wpm.", and nothing at the top rank.
- The study partner (social/partner-line.js) is a grouped-list row under a small "Study partner" label: their picture, rank and codename, "Typed today" or "Not typed yet today", and a chevron, the row linking to /u/ and their codename. An ask and its Yes and No are as they were.
- The guide, the privacy page and Your cache's help say the flag flies on a pole beside the picture where the picture shows.
- Gates: check-depot I (the stage, the sentence, "+N", the crate and coin on the card's axis, the height held, motion with Web Animations), check-missions (a drop's coins are not on the coin line), check-ranks (You's rank link, its 1em insignia, the next rank in the speed tile), check-inbox (the partner's row).
## Release 228: Pinned and recent, and shared setups (2026-11-30)

The owner, November 30, 2026: "I'd like pinned and recent in their own icon submenu instead of inside the options menu here because right now it is difficult to scroll and select the pins themselves. Also some of the pin names get cut off especially on mobile. Finally this change should also add the ability to 'share a mode' by making a link for others to share their exact mode/test settings with others."

- Pinned and recent: one icon button (Lucide pin, `#tt-pins-btn`, named "Pinned and recent") between the mode bar and Restart, and in a phone's header between the mode and the actions. It opens one `<dialog>` (`#tt-pins-menu`, shell/test-bar.njk): from 1,024 px a panel under the button opened with `show()` (Escape, a press outside or focus leaving closes it, as Options' panel does), below that a sheet opened with `showModal()`. The pins, then Recent, each a full-width row whose name wraps (`overflow-wrap:anywhere`, no ellipsis, no sideways scroll), each pin with Unpin (Undo in its toast); then Pin this setup (the `#tt-pin` switch, out of Options) and Share this setup; then All your pins. Up and Down, Home and End move between its rows; Tab goes through them too. With nothing pinned or recent it says how pinning works. It hides, keeping its room, while a run goes. pins-ui.js `mountPracticePins` is new; the row of chips (`#tt-pins`) is gone from Options and from the phone's sheet.
- Share this setup: a link `/practice/?setup=<mode>/<length>/<list>/<extras>/<mods>` (engine/shared-test.js, `setupLinkFor`, `expandSetup`), e.g. `?setup=words/25/en-1k` or `?setup=time/60/en-10k/pn/backward.mirror`. It is the setup release 45's link carried (the same `sharedTestAddress` rules, so a pin and a link agree), with extras and modifiers exact: left out means none. Share this test on the card makes the same link. The head (early-data.njk) puts the release 45 address back in its place, `&mods=none` when the code names none, with `shared=1`, before anything reads the address, so the rest of the test-link machinery is unchanged; an old `shared=1` link still opens.
- The line above the text names the setup from the first paint (an inline script in typing-shell.njk, from the address and the word list's name in the bar), and offers Keep these settings (practice-boot.js `keepAddressTest`: the test the page opens on next, the word list, punctuation, numbers and modifiers, stored as a choice in the bar would) and Pin this setup. A code that cannot be read opens the usual test, `data-test-link="broken"`, and the line says so and what to do.
- A pin's name is kept up to 200 characters (engine/pins.js, `LABEL_MAX`, from 80), ending at a whole word with no ellipsis past that; 80 cut a test's name with its word list and modifiers short with "…". A name stored cut before keeps its ellipsis until it is pinned again.
- Link previews: a setup link is the practice page's address, so a preview shows the practice page's own card and title; nothing per setup.
- The guide (Tags, pins and favorites; Sharing a run) and How pins work on You, then Pinned say where the pins are now and what a shared setup does.
- Gates: check-pinned (the menu, its rows at 320 px with nothing cut, the keyboard, a screen reader's names, the empty menu, no strip in Options), check-shared-test (the setup code round-trips and agrees with the head's reading; a link opened in a fresh context applies its setup with the stored settings untouched until Keep; a bad code is ignored with its line), check-mode-bar (Options without Pin). Calm ceilings for the practice pages: the first screen gains the one button (approved as planner).
## Release 227: One word at a time, and a centered announcement (2026-11-30)

Four of the owner's requests of November 30, 2026.

- The announcement (navigation.css): from 768 px the bar keeps to the page's column, by --frame-pad as the header does, its words centered on the column (Close's 44 px kept free on their left too, and the paragraph's `max-width: var(--content-width)` lifted, which had held the words and Close to the left) and Close at the column's right edge. A phone is as before. The main layout and the header are not changed here: measured at 1920, 2000 and 2560 px, at 100% and 90% zoom, on / and /practice/, they are centered at every one; the wider alignment work is release 237.
- Dictation reads one word at a time (`?by=word`; src/dictation.njk, pages/dictation-run.js `parts`, a cap of one word). The form's Read has a third choice, One word, which a word list takes too. The footnote under the choices ("A word list is always read a few words at a time.") is gone, so the page's words go down; the guide says what A sentence does with a word list. A run read one word at a time is kept as a dictation of words (`dict: "w"`, engine/session-recorder.js), so Words and sentences still counts it. On the dictation page Read's choices drop under its name and wrap where they do not fit (learn.css), so none is cut or scrolls at 320 px.
- New personal best on the results card is the words alone, in capitals by CSS (`text-transform: uppercase`, letter-spacing .06em), so the source and a screen reader keep "New personal best". Your picture, the gorilla and the ribbon beside it are gone, on the card, the shared result page (/r/) and Settings' card preview, and with them Settings' Your picture on a new best (pref-cardMascot, release 38), which had nothing left to turn off: its address leads to Fireworks on a new best (settings-page.js ALIASES), and scripts/lib/settings-pages/before.json drops its two ids. The share images already said PERSONAL BEST in capitals with no picture beside it.
- With accounts, your picture's menu has a Field Post row (Lucide inbox) of its own over the groups, to /you/inbox/, carrying the count of notices waiting (`data-notice-count`, social/notice-dot.js); at zero it shows no count and stays. Everything in You no longer carries the count. The row comes from the data (navigation.js, Field Post's `panel: "post"`, read as `page.panel.post`). The build without accounts has no such row.
- Gates: check-dictation (one word at a time, and the form opens `by=word`), check-picture-menu (the Field Post's row, its count and zero, none on Everything in You, none without accounts), check-menu-coverage, check-menu-subtext, check-bottom-bar and check-inbox (the row's place and count), check-pictures (Settings has no Your picture on a new best), check-results-card (the line in capitals, no picture). Calm: lowered where the change lowers them, /dictation/ (words 96 to 86 at 390 and 120 to 110 at 1440, first-screen controls 16 to 15) and /settings/after-a-run/ (words 142 to 136 and 202 to 196, 1440 screens 3.7 to 3.6). The picture menu, accounts build only, is raised by what the Field Post's row measures, approved by the planner as the brief's +1 control (see the commit).
## Release 226: Quieter More modes (2026-11-30)

The quiet pass (plans/quiet.md; the owner, November 30, 2026: "Yes to the every mode recommendation"). More modes (/modes/) was the one list page still showing a line under each row and a line under its title; the rows' lines move into one i box, as Settings' did in release 222, and the title's line goes.

- src/modes.njk: the title is apple.title with one information button (`#modes-about`, an `{% infoSheet %}`, guide section `more-modes`), in place of the hand-written header and its lede. A row is its icon, the mode's name, its count or your best, and a chevron; the `.glist__sub` line is gone. Names wrap and are never cut.
- The line under the title goes, as the guide's opening says the same. The window holds the guide's opening for More modes (filled from the built guide, as Settings' openings are, so the guide stays their source), then each of the seven groups by name with each mode's name over its line (modeGroups.js `line`), so nothing is lost.
- With the line gone, a row's count has room: at 390 px the Riddles row's 101 no longer broke over two lines.
- At 390 px the title and its button were already shown (the menu pages' hidden title, `.section-page--places`, does not apply here), so the button stays beside the title.
- The guide's More modes paragraph says where the lines are. check-voice O no longer waits on src/modes.njk. check-sequences F and H pin the new shape: no line under a row, the window's groups and lines equal to modeGroups.js. Calm ceilings for /modes/ go down in both builds (at 390 px, words 86 to 68 without accounts and 91 to 71 with them; controls in the first screen 16 to 14 and 18 to 15). check-changelog lists 225, built beside this release, as waiting.
## Release 225: Quieter word lists (2026-11-30)

The quiet pass, item 4 (plans/quiet.md; the owner, November 29, 2026: "Good do all of those as well"). /wordlists/ measured 232 words and 21 phone screens: 108 rows in four open groups, each row with a summary of one to three lines under its name.

- Each group (src/_data/wordlistGroups.js: English, Other languages, Code, Drills and collections; the finer of the data's two groupings, as the Kind filter folds English and Other languages together) is a `<details class="wordlist-group lc-fold">` (src/wordlists.njk): its name (the group's `h2`, kept as its list's label) and its count of lists on the row. Every group is closed as built, so a new visitor sees the four groups on one screen (the planner's decision of November 30, 2026: opening English packed about four more rows into the first screen, over its controls ceiling); a line after the list opens the group of the active profile's `settings.language` when it is not a new profile's (DEFAULTS `set-language`, English 1k; `modeLists.wordlists.defaultList`).
- A search or a filter opens every group: the helper release 224 wrote for the lessons is now shared (util/list-controls.js `foldsFollowFilters`), and the fold's look moved from pages/lessons.css to pages/list-controls.css (`.lc-fold`, `.lc-about`), so the lessons' stages and the word lists' groups are one design.
- Each row's summary leaves the row; it rides on `data-more`, so the search still finds a list by its words, and is a line of the i box (`#wordlists-about`), led by the list's name, under its group's name, after release 211's line ("108 lists of words to practice on..."), which the title's own lede window held alone.
- Sources and credits (the owner, November 30, 2026): the three paragraphs of credits fold under one row, `<details id="wordlist-sources">` in the groups' pattern, labeled Sources and credits. They stay whole on the page, the Tatoeba CC BY 2.0 FR credit and its deed among them, and each list's page still names its source.
- No screen of white under the folds (the owner, November 30, 2026): a list made of folds (`.lc-results--folds`, on /wordlists/ and /lessons/) drops the flat lists' screen-high minimum, so the Sources row and the footer follow the closed groups. The flat lists keep it, where it stops the page jumping as it loads.
- The guide's word-list paragraph says how the page folds.
- Gates: check-word-lists, a new section (the page knows the default list, each group a fold with its name and count, every group closed as built, no line under a row, the i box's line for each list in order, the title's button opens it; with BASE_URL, a new visitor and a profile on the default list see every group closed, a profile on Code: JavaScript sees Code open, Enter opens a group, a search opens every group it finds, clearing restores). Calm, /wordlists/: screens go down from 21 to about 3 and first-screen controls by one to three; the words ceiling stays at main's, as the folded credits take far more words off the page than the groups' counts add.

## Release 224: Quieter lessons (2026-11-30)

The quiet pass, item 3 (plans/quiet.md; the owner, November 29, 2026: "Good do all of those as well"). The lessons page measured 359 words and 26 phone screens, almost all of it Every lesson's 500 rows in 28 open stages. Where you stand and the next lesson were already first (the card and the path of the Apple-way front, approved on November 23, 2026), so this release folds the stages and moves the words.

- Every lesson: each stage is a `<details class="lessons-stage">` (src/lessons.njk), as the Depot's shelves are (release 208): its name (the stage's `h2`, kept as the list's label) and its count of lessons on the row, a chevron, and its lessons inside. The first stage is open as built, true for a new visitor; a line after the list opens the stage of this browser's next lesson instead (`window.__gtNextStage`, set by the front's line) and copies each stage's progress from the path above ("Passed", "3 of 7 passed"), so no number is new.
- A search or a filter opens every stage (pages/lessons-boot.js, `onRender`), so what matches shows; clearing it puts back the stages that were open before. The list draws all its rows at once (`page: 500`), since a row past the first 200 could sit in an opened stage.
- The i box: the title is apple.title with one i button (`#lessons-about`, an `{% infoSheet %}`, guide section `lessons`), outside both views so Training opens it too. It holds the line for beginners that stood under the title ("New to touch typing? Start with the Field Manual.") and a line for each of the 26 stages with a description (engine/course.js STAGES), led by the stage's name. These are the lines that stood under each stage's title in Every lesson (`.lc-group__desc`), word for word.
- The guide's Lessons paragraph says how the stages fold and where the descriptions are.
- Gates: check-course J (no line under the title, one i button, the beginners' line and every stage's line in the window; each stage a fold with its name and count, the first open with no progress, the third open with two stages passed, Tab and Enter open a stage, a search opens every stage it finds, clearing restores), check-mode-pages (the lessons list draws every row, and a row in a closed stage counts as listed). Calm ceilings for /lessons/ go down.

## Release 223: Missions from the whole library (2026-11-30)

Plan M1 of plans/missions.md (the owner, November 29, 2026: "I agree with your missions revamp"; "missions should clearly state the amount of GuerillaCoin to be earned by completing them"). One mission a period at the same reward, so a year still earns about what it did.

- The pools reach the whole library (engine/missions.js POOLS): daily from 12 to 30 missions, weekly from 10 to 25, monthly from 8 to 18, the year's from 3 to 8. New kinds: dictionary entries, proverbs, riddles (answered), parts of Wikipedia articles, dictations (`dict` on a run), numbers and dates, timed or word tests on a code list (`lang` code-...), fables and parables, rhymes, tongue twisters, facts, the number pad, and each of the eight games by name (`game`) and how many different games (`gameKinds`). A game's rounds are counted per game in each day's bucket (`g_<id>`, games/shell.js), summed and sparse in sync (sync/merge.js ADDITIVE), so the month's and the year's missions still count only day totals.
- ERAS: the daily pool from Monday, December 7, 2026 (12 before), the weekly from the same week (10 before; the week of November 30 keeps its 10), the monthly from January 2027 (8; December keeps release 206's pool) and the annual from 2027 (3). Every period before keeps its mission; check-missions pins the past picks.
- Tasks against your own record: `weak` (runs of adaptive practice; any run while there are fewer than five runs before the period), `lastacc` (runs at the middle accuracy of last week's runs, at most 98%; 90% while last week has fewer than five), `pb` (personal bests set in the period, from each testBests record's day). A task with no record shows its fixed task and a note saying why, read from the runs before the period so it never flips during it.
- One swap: each period has a second mission fixed by its date (altOf: for a day, from the week's shuffle after its seven dailies, so never one of them; else another of the same pool). profile.depot.swaps[<id>] = time, set once by withSwap (engine/depot.js) for the current period while its mission is not done or banked; folded as a union, earliest time kept (mergeDepot). Same id, same reward. The ledger counts each period's mission as swapped or not (missionOf takes the index).
- The results card banks what a run completed, so a mission done stays done when a personal best is beaten again later.
- Rewards shown from REWARDS (src/_data/rewards.js): beside each mission and the campaign on Missions, beside the results card's mission line (coin drawing and number), and as a table in the Field Manual's Missions; the Supply Depot part reads the same table.
- Stats, Progress: a mission log (depot.js missionLog, stats/mission-log-view.js): missions done, the longest run of daily missions, campaigns finished, and the last twelve months.
- The Missions page's help and the guide's Missions say how the swap, the rewards and the record tasks work.
## Release 222: Quieter Settings (2026-11-30)

The quiet pass, item 1 (plans/quiet.md; the owner, November 29, 2026: "Good do all of those as well"): Settings keeps each setting's name and control, and the helping words go into one i box for each group of Settings.

- One i button for each group's page, beside its large title (src/settings.njk, `.settings-group-head__info`), in place of the one on every titled group of rows (row.njk, `group`), which mostly opened the same section of the guide. Its window, `#settings-about`, is an `{% infoSheet %}` (release 211's frame): the opening of the page's part of the guide, then, in page order, a line for each group that brings another section of the guide or a note, led by the group's name, or by `lead` where the group goes by its sub-page's name (Letter training) (src/_data/settingsCopy.js, `about`). A group's note follows its guide opening unless the opening already says it. The guide's words are filled in at build time from the built guide (scripts/lib/guide-sheets.mjs, `fillOpenings`, `<span data-guide-opening>`), so the guide stays their one source.
- The group notes leave the rows (row.njk, `endgroup`) unless `beside` keeps them (settings-copy.js): "warning" for Start over ("These cannot be undone."), Difficulty ("A test that fails is not saved."), the background picture's address ("That site sees your IP address on every page.") and quiet hours (accounts: no notification later); "one level down" for the ten notes on sub-pages, where the page's i button steps aside. Moved: Pace cursor, Rules, Assists, Privacy, Highlights and notes, and with accounts What shows you to other people, This device and Tell me about.
- `#privacy-kept` left with its note; its alias leads to `privacy-counting` (scripts/lib/anchors/settings-ids.json).
- Fixed: the results card's defaults (util/settings-meta.js) still said errors in the top row's fourth place and the time hidden, from before release 201 put the time there; a new profile showed `pref-cardHead4` and `pref-cardShow-time` as changed, and Reset put them back to the old layout. They are now Standard's (`time`, shown), and check-settings-page S holds them to `cardLayout({})`.
- Gates: check-settings-page A (one i button a page, beside the title; every moved note in its page's window and not under the rows), check-settings-copy (`beside` says why), check-info-sheets (each filled opening to the letter; F presses the title's button over another page), check-settings-parity G (Privacy's note in the window, read from its own page), check-settings-pages N (scripts/lib/settings-pages/before.json: the note ids that left, and release 221's pref-focusBlur, which the list lacked). The guide's Settings and Typing test paragraphs say where the button is. Calm ceilings for Settings go down.

## Release 221: The words blur until you start (2026-11-29)

The owner, November 29, 2026: "when the user cursor isn't focused on the typing section the text should be blurred out so they can't try to memorize it."

- On a computer, the stage's text (`.tt-stage > .tt-text`) takes `filter: blur(6px)` while `data-focused="false"`, before a run and during one, and not on the results card (`data-state="done"`) or while the text is being read (`data-reading`). The prompt in the line above stays sharp. A filter repaints and never lays out, so nothing moves; it fades in over 0.18 s only with `prefers-reduced-motion: no-preference`, and goes at once when focus is back (typing-surface.css).
- Only once the engine has decided focus: typing-engine.js sets `data-focus-known` after its constructor's focus step, so a page whose text takes the keyboard as it loads never flashes blurred words at the first paint.
- Phones and tablets without a keyboard (`html[data-touch="true"]`) never blur: they wait for a tap on the words.
- New setting `focusBlur` (While you type, Around the text, beside Out-of-focus warning), on by default. Off puts `sharp` in the stage's data-look (util/text-look.js lookTokens), which the first paint already copies from tt:first-test, so the choice holds from the first frame; Settings patches the record on change.
- Covered: every test of the practice shell (time, words, quote, dialogue, dictionary, books, your texts, lessons, zen, and the modes it runs) and a ghost race (share/ghost.js), whose stage uses the same attributes. A replay's stage is always focused and never blurs.
- The guide's While you type list and Troubleshooting's "The practice text is blurry" say so.

## Release 220: Room for what your picture wears (2026-11-29)

The owner, November 29, 2026, with a screenshot: under a picture wearing the rank patch and the dog tags, the name line was covered by the gear hanging below the disc.

- lib/og/gear-reach.js: every frame's and piece of gear's painted box (largest over the six heads, large and small), written by scripts/gear-reach.mjs, which paints each picture in Chromium and takes the box of its pixels (halo and strokes included, cut to the picture's box). `gearRoom(worn, large)` follows outfit-core.js (four pieces, small ones only under 96 px, the wide, ring or circle box) and returns the room on each side as a share of the disc.
- social/person.js: a disc that wears something takes margins (`data-gear-room`, `--room-t/r/b/l` in px) for its gear and the rank's patch (left 8%, bottom 10%), known from the worn list before the drawings load, so nothing moves when they arrive; a ResizeObserver keeps them right when the disc's size changes. You's head and the picture menu put the room on the link of the disc's size, so its round focus ring stays round.
- outfit-core.js wraps each piece in `<g data-gear="<id>">`, for the gate.
- Surfaces: Your picture's preview, You's head, the Cache's preview, the picture menu's card, the results card's who typed it. The Supply Depot's try-on and the item sheet draw the whole wide box inside their own, and somebody else's picture wears nothing (the service sends no worn list), so those needed nothing; the gate holds both.
- New gate: check-gear-room (npm run gear-room), in both builds.
## Release 219: Six new books, and Standard Ebooks' November corrections (2026-11-29)

The month's sync with Standard Ebooks (notes/standard-ebooks.md, "The sync of November 29, 2026").

- `node scripts/sync-standard-ebooks.mjs check` found 1,551 of the 1,552 editions moved on (their November passes: new CSS boilerplate, lists set as `<ol>`, colophon and metadata fixes, and some text corrections) and 6 books in the open new-releases feed that the library lacked. All 1,557 were imported through the word check from sparse GitHub clones, one at a time with a pause, each clone deleted once its book was written. None was refused.
- New books: Sir Nigel (Arthur Conan Doyle), A Fighting Man of Mars and The Cave Girl (Edgar Rice Burroughs), With Edged Tools (Henry Seton Merriman), The Duke of York's Steps (Henry Wade), and Confessions of Zeno (Italo Svevo, Beryl de Zoete's translation), added to scripts/lib/standard-ebooks-map.mjs. Covers by scripts/fetch-covers.mjs; THIRD-PARTY-NOTICES.md regenerated (it also picks up two earlier colophon fixes, A Voyage to Arcturus and Polynesian Mythology).
- Standard Ebooks now sets numbered paragraphs as `<ol>` and lets the style sheet draw the numbers, so the plain import lost them ("1. By Road." became "By Road."). The importer writes each item's number back, from the list's `start` and the item's `value`, in the type the book's `local.css` gives (decimal, roman or letters, including `:nth-of-type` rules), and the word check reads the same number on the source side. The sync's sparse clone now also fetches `src/epub/css/local.css`.
- The text of 58 books changed: corrections (A Damsel in Distress, "if I have"; A Bride of a Summer's Day, a dozen misprints), lists numbered as their edition shows them (The Rights of Man, Gibbon, Plato's introductions), and year fixes in six colophons (Two Years Before the Mast now 1840, and five more). Four books changed shape and lose their typed marks once, by the existing rule: In Search of Lost Time, Dialogues (Plato), Short Plays (Shaw) and The Religion of Nature Delineated.
- Five editions moved to new addresses that name their translators (From the Earth to the Moon, Round the Moon, The Fur Country, The Survivors of the Chancellor, File No. 113): the map follows them and their covers were fetched under the new names; the old five cover records and files are gone, so a background set to one of them shows none until chosen again.
- An alt text cut short inside a quotation now closes the quotation (fetch-covers.mjs altFor; Sir Nigel's cover).
- Files: 35 more in the full build (6 pages, 6 outlines, 11 parts, 6 covers, 6 link-preview cards); the 30 thumbnail sheets are redrawn under new names.

## Release 218: Shared results name their mode (2026-11-29)

The owner, November 29, 2026: free the room under Cloudflare Pages' 20,000 files for more texts and works; "I don't think we need 3k+ preview images." Then, for results: no wpm on the card at all, one card a mode.

- Book text in fewer, larger parts: `PART_BYTES` (scripts/lib/book-parts.mjs) is 1 MB, from 384 KB. A work in one part rides in its outline only up to `INLINE_BYTES`, the old 384 KB, so a book page never fetches a megabyte before it shows; a work between that and 1 MB has its one part as 0.json. The parts are built from src/data/books and src/data/stories at build time; nothing generated is committed. 1,408 of the 2,244 works ride whole in their outline, 673 more are one part file, the longest (In Search of Lost Time) makes 8 parts, and /data/books holds 3,741 files where it held 4,973 before this release. Every reader already took a chapter's part from the outline, so none changed. A long book's chapter waits on a part of about 351 KB gzipped at the median, where it waited on 135 KB.
- Link-preview cards: 38 in place of about 3,600 (scripts/lib/og-cards.mjs lists them, and the generator and the gates count from it). One card for each kind of text, drawn from one well-known item as the quotes card was: books, stories, idioms, parables, poems, lessons and challenges join quotes, songs, self-talk, facts, rhymes and tongue twisters. Every book's page names the books card and every story's the stories card; the lessons, challenges, idioms, parables and poetry pages name theirs too. The covers are not used: they are AVIF, which X, LinkedIn and others do not read, and JPEG copies would cost about 1,650 files.
- A shared result's card is one a mode (og/run/<mode>.png, 24 of them, and og/run.png for a run with none), naming the mode and no number. The per-result title and description from functions/r already carry the exact speed, accuracy, test and word list; the image's alt names the mode. The accuracy bands (lib/og/labels.js, share.js) and lib/og/content-cards.js are gone, unused.
- Old card addresses a preview may hold redirect: og/<kind>/* to its kind's card and og/result/* to og/run.png, 9 splat rules of Cloudflare's 100 (src/_redirects; 998 static rules besides).
- The full build, with releases 211 to 217, is 14,236 files without accounts and 14,278 with them (it was about 19,150); `npm run standard-ebooks` passes its 19,000 again.
- Gates: og-images, og-meta, og-render, share-page, share-sheet, share-local-png, stats-share, item-pages, book-drafts, short-stories, speeches, short-links and the link previews of open duels follow the new cards.

## Release 217: Number pad (2026-11-29)

plans/modes.md, item 1 (the owner, November 29, 2026).

- A new mode of /modes/, `numpad` (src/assets/js/puzzles/numpad.js, a kind in puzzles/kinds.js, run by pages/puzzle-run.js as its siblings are): figures generated fresh from a seed, whole numbers, decimals (mostly amounts with cents) or both, one a line, each ended with Enter. Digits and at most one point, nothing else.
- Lengths as mental math sets them: 1, 3 or 5 minutes in the test bar (`len=t60|t180|t300`), or 25, 50 or 100 figures under Options (`len=n25|n50|n100`); `figures=whole|decimal|mixed`. A timed run draws 1.5 figures a second.
- The engine's new `enterBreaks` option: where a break between lines belongs, Enter types it and a space is a wrong key; input-capture hands Enter to the engine (`enterTypes`) before Quick restart on Enter. Space skips words is off for it. The text keeps the three-line window (kinds `window`) and is laid out as a grid of right-aligned 8ch columns with the visible break after each (practice.css).
- KPH = right keys (correctChars less any cleared by skip punctuation) times 3,600,000 over the run's ms. The results card puts it beside the speed (results-layout.js, `data.beside`), and the Number pad card says the figures entered, those with no wrong key, the best (puzzleBests, the most KPH), and what KPH is.
- On a phone the input asks for the keyboard of figures (inputmode "decimal"), except on iPhone and iPad, whose decimal keyboard has no Return key.
- No achievements of its own (kinds `badges: false`); Every mode on More modes now counts seven modes. Runs count toward missions by time or words, as generated modes do (not in WHOLE_TEXT_MODES). Figures are kept out of missed words.
- Listed in Every mode (Numbers), the mode panel, the Practice menu's Numbers group and search; the guide has a Number pad section (#numpad-mode). New Lucide icon grid-3x3. New gate: check-numpad.
## Release 216: A living sky over your quarters (2026-11-29)

The owner, November 29, 2026: "i really like animation here a lot. night sky should twinkle, shooting stars, move the moon in time, etc." This is QW2 of plans/quarters.md, World class.

- The hour is the viewer's own clock (src/assets/js/quarters/sky.js). Sunrise and sunset come from the date alone, never a location: the day's length at 40 degrees of latitude (30 where the clock keeps no summer time), north or south by which half of the year the clock moves forward, noon at 12:00 standard time (13:00 in summer time). Dawn and dusk are the 45 minutes either side; colors blend across them with a smoothstep.
- The moon's age is counted from the new moon of January 6, 2000, 18:14 UTC, by the mean synodic month (29.530588853 days); its lit part is (1 - cos)/2 of the age, drawn as limb and terminator, mirrored for a waning moon and in the southern half. It stands highest at noon plus age/29.53 of a day, is up for about 6.2 hours either side, and shows at dawn, dusk and night only.
- Outside, the sky is an HTML layer behind the drawing (gradient, sun, moon, 38 stars, shooting stars), so the art's own hills hide a low moon. The art's still sun and stars sit in a new `<g data-sky>` (art/quarters/kinds.mjs), which the page hides; profiles keep the still sky. The art's sky rect is made transparent through --vb-campSky, and the clouds take the hour's color.
- Every --vb- material of both drawings is mixed toward the hour's light (night navy, a warm dawn and dusk) from the theme's own computed colors, less under a dark theme and indoors; lights, flames and the moon and stars keep their own light. Lit windows outside from dusk to dawn; glows grow at night (--qs-glow); the window's sun shaft fades with the daylight (--qs-day).
- The window's view gets the hour's sky, stars and moon through a new `<g data-window-sky>` inside the glass (art/quarters/room.mjs), except views with a sky of their own (night sky, city, the deep, the falls).
- Seasons outside, by month and hemisphere: grass takes the theme's snow in winter, leaves turn toward pumpkin in autumn. No new art.
- Motion: stars twinkle on their own rhythms (2.6 to 7 s), a shooting star at night at most once a minute (the first 9 to 25 s after load), the sun and moon glide to each minute's place, smoke drifts, the open book's page turns every 23 s, sleeping pets breathe (new `breathe` class in art/quarters/items.mjs). Paused (.is-still) while the page is hidden or the scene off screen; with reduced motion a still frame, no transitions, no shooting stars.
- ?qtime=HH:MM and ?qdate=YYYY-MM-DD set the clock this page reads, for check-quarters; nothing else reads them.
- The outside's name says the hour, the moon when it is up, and the season on grass ("..., at night, under a full moon, with snow on the ground.").

## Release 215: proverbs and riddles to browse (2026-11-29)

The owner, November 29, 2026: "Proverbs and riddles should have a library page as a list kind of like idioms."

- /proverbs/ (1,660 proverbs, src/_data/proverbs.js) and /riddles/ (101, src/_data/riddles.js) on the shared list (partials/corpus/list.njk, which takes the kinds "proverb" and "riddle"; pages/corpus-boot.js runs them; the corpus page bundle). Each row's link opens that one by its id, as the modes already could (?mode=proverb&pz=<id>, ?mode=riddle&pz=<id>), with from= for the way back ("Back to proverbs", "Back to riddles", in practice-boot.js and the early script).
- A proverb's line is the word Preston files it under, and his gloss where he gives one; the search reads the subject and the gloss, and Filters has Subject, by its first letter (Preston has 1,229 subjects), and Your marks.
- A riddle keeps its lines; its line names its book, and Filters has Book. Its answer is outside the row's main part, so the search never reads it, and hidden until Show the answer (aria-expanded, aria-controls), then Hide the answer. Without a script the answers show and the buttons do not.
- The explanation and the credits, as the modes give them (each book's title, printing, rights and host), are in each page's i box, with no lede.
- A proverb or riddle typed to its end at 80% accuracy or better is now kept in profile.corpusProgress.proverb and .riddle (pages/puzzle-run.js), so its row has the check and Your marks works.
- The menus: Proverbs and Riddles move from Practice's Words and sayings to the Library, linking to the lists: Proverbs to Short texts, beside the idioms, and Riddles to Poems and songs, beside the rhymes many come from (Short texts holds six, the most a group may). Words and sayings keeps Fill in the blank and Morse code. The modes stay on the mode bar and on Every mode. nav-current.js makes both pages the Library's. On a phone a section page's two columns take the most even split of its groups where the longest-first rule leaves one column taller than it need be, so the Library's page still fits one screen; every other section page keeps its columns. /menu/library/'s calm ceilings rise by what the two rows measure (the coordinator's approval, for the owner's request). check-menu-coverage (J, the Library's groups and count; the rows of Practice), check-menu-subtext (C: 18 panel links, 21 on the page, 14 modes) and check-search (E: 14 modes) follow.
- The guide's Proverbs and Riddles sections name the lists.
- check-proverbs and check-riddles gain G, the lists at 1440 and 390 px (the answer hidden until shown, the search blind to it, the credits, the way back, the check once typed). Calm measures both pages (their first ceilings).

## Release 214: the dictionary, A to Z (2026-11-29)

The owner, November 29, 2026: the Library menu's Dictionary opens the whole dictionary to read (plans/dictionary.md, D1).

- /library/dictionary/ (src/library-dictionary.njk, pages/dictionary-page.js, pages/dictionary.css in its own bundle, page-dictionary.css). The Library menu's Dictionary links to it; Dictionary mode stays on the mode bar.
- The build writes 652 files beside the hash shards, which stay as they are (lib/dictionary-az.js, from eleventy.config.js): /data/dictionary/az/<letter>-<n>.json, 627 pages of 50 entries, no page holding two letters (S 77 pages, Z 1, none for X), and /data/dictionary/az/<letter>.json, each letter's ids in order, which the search and a link to a word read. 3.9 MB in all, read one file at a time. Only the entries Dictionary mode types are listed. src/_data/dictionaryAz.js gives the page the letters, their counts and A's first page, which is in the HTML.
- The next 50 load as the reader nears the end of a letter; at a letter's end Show the next 50 waits, so the footer can be reached, and it loads from the keyboard too, moving the focus to the first new entry. Show the 50 before loads the page above without moving the screen. Each page of 50 is laid out in full once, then skipped while far away (content-visibility), so a long scroll of S stays smooth on a phone.
- The address names the entry at the top of the screen (#lucid, replaced as the page scrolls); a letter or a search adds a history step; Type names its entry first, so Back from the test returns to it. A row's element id is e-<id>, since entry ids such as main and search are page ids too.
- The A to Z index is a sticky column at the left from 768 px, with each letter's count, and a fixed column 24 px wide at the right edge on a phone, between the header and the tab bar; X is dimmed and not a link.
- At the top: entries typed of the whole (corpusProgress.dictionary), favorites, and the best speed in the person's unit. Show is a pop-up button: All, Favorites, Typed, Not yet. Favorites and Typed read the letters' id lists for the pages that hold them.
- Favorites: engine/social.js ITEM_KINDS and ITEM_KEY take "dictionary", so the star keeps "dictionary:<id>" in profile.itemFavorites and it syncs and folds by the poems' and idioms' rules. A device on an older build drops these favorites when it folds, as it does any key it does not know.
- The practice page's way back reads ?from=dictionary: "Back to the dictionary", to the entry typed (practice-boot.js renderBackLink and the early script in typing-shell.njk).
- The guide's Dictionary section says what the page does, and no longer says the mode is in the Practice menu.
- New gate `npm run dictionary-page` (scripts/check-dictionary-page.mjs), in both builds: the files against the hash shards, the index at 1440, 390 and 320 px, paging, the button, the footer, one file at a time, the address and Back, Type opening that entry, favorites, typed marks, find a word, nothing cut off, the long scroll of S, the names a keyboard and a screen reader meet. check-dictionary O and check-bottom-bar follow the menu's new link. Calm measures the page (its first ceilings).

## Release 213: Repairs after the picture menu, and the results card at 320 by 568 (2026-11-29)

A full release run found gates failing on main. Each was looked at for whether the site or the gate was wrong.

- The site: the results card fits a 320 by 568 phone (components/results-card.css). Below 360 px the quiet row (Repeat, the practice button and More) keeps to one line in the smallest type, where More wrapped to a line of its own; on a phone under 600 px tall the chart (88 px) and the space around it give a little more than they do under 700 px. The first run's card, the fullest a new visitor sees, was 631 px and is 561. A run's chart (stats/run-detail.js) is drawn at its own size down to 240 by 80 px, where it was stretched from at least 300 by 96, so its tick text stays 12 px on the narrowest phone. check-results-card measures 320 by 568 too; there, as in its section A, More about this run may sit one scroll under the actions that hold to the foot of the screen.
- The site: Friends and Discover's grid of people is `plist--grid` (was `plist--cards`), as check-apple names its rule for class names; nothing looks different.
- Gates brought up to date with the site as it stands:
  - self-talk and wikipedia: since the quieter menus (release 188) the Library's menu links Everything in the Library (/menu/library/), which links both pages; the gates read that page. wikipedia opens Chromium through scripts/lib/gate-browser.mjs, so GT_CHROMIUM_PATH reaches it.
  - stats-numbers: the line beside Stats (streak, level, best) is on Everything in You (/menu/you/) since your picture's menu (release 200) lists names alone; the gate reads it there.
  - first-key: "/" opens your picture's menu with focus in its search field (release 200), which the gate now accepts, as check-search does. "/" works on every page; nothing was wrong with the site.
  - polish-fixes: focus leaving Learn's panel goes to the section button before it, Play since the owner's order of release 188.
  - caret-custom: a first visit is offered the sample without storing it (release 191, F12); the gate presses Type.
  - layouts: Morse code's own row (release 185) also answers "code"; the hand-written code lists and Code mode must come before every generated list, not in the first ten. In the build with accounts Compete is a section of the navigation's entries again (release 125).
  - custom-chapters: Options was pressed before the practice page had wired it; the gate waits for the test and presses again until the Auto switch shows.
  - leagues, most-improved, typing-hour: Compete is read from its own place in navigation.js (before the Library), and This week is its last group.
  - ticker: the page is Strength in Numbers and its period an `ap-seg`.
  - profile-null: picture-menu.js reads the stored profiles for the Sound value, guarded, inside a try; it joins the census.
  - xp: a profile that never chose shows Your quarters too (release 197).
  - long-text: a book read by chapter goes on from the paragraphs marked typed, so the gate forgets `bookProgress` with the spots between cases.
  - ranks (accounts): a leaderboard's row is the codename, then the rank's name, with the insignia as the patch on the picture (release 202), not a tag before the name.
  - missions: on a Sunday last week's field report starts before the seeded levels, and "You earned your first rank" is the true line; the gate accepts it.
- check-standard-ebooks still fails, and should: the build without accounts is 19,120 files counted with its link-preview cards, 880 under Cloudflare Pages' 20,000. The 19,000 is a real budget, set to fail while there is room to act.
## Release 212: Your quarters, front and center (2026-11-29)

The owner, November 29, 2026, of /you/quarters/: "this is very underwhelming ... the quarters needs to be front and center and to get inside should be a click on the door/entryway ... world class and best in class." This is QW1 of plans/quarters.md, World class.

- The page opens on the outside scene, full width as far as the screen's height allows (both drawings are 8 by 5, so the room and the outside share one stage), with a small title, List view and the information button in the title row, and no list above it.
- The way in (the door, the tent's flap, or the middle of a kind with no door) is a button, "Go inside the Tent". It moves the view through it with a zoom and fade on the site's own timing (--t-slow, --ease), at once with reduced motion, and pushes #inside, so Back, Step outside and Escape all come out again, the focus back on the door.
- Over the room, a button for each of the nine places, at every step; outside, the Door, Roof and Yard, with Kind and Style under the picture (the Supply Depot is a link in each place's choices and a row in List view). Each is named for what stands there ("Desk: nothing yet"), shows its name as a tag on hover and focus, is at least 44 px, and opens its choices beside it on a computer (the place's sheet, positioned as a popover) and as the sheet on a phone. Tab goes through the room top to bottom, then Step outside.
- The spots are placed from src/assets/js/quarters/spots.js in the drawings' own units: inside from room.mjs's SLOTS and DESK and the tent's crate, books, cup and lantern; outside from the kind's own draw(), which returns its door, roof and yard, so a new kind brings its spots. check-quarters measures every spot against the drawing at 320, 390, 768 and 1440 px in light and dark.
- The next step stands outside as scaffolding on the side away from the yard, with planks laid as far as its coins and achievements have come, and its button says so ("Hut: 90 of 250 coins, ten days of practice earned"). It opens the next step's needs and Build.
- List view (tt:quarters-view in this browser, read and written in try/catch) shows the old grouped lists: the next step, the nine places, Outside, the five steps and the Supply Depot.
- The drawings themselves are unchanged (QW5 redraws them); the sky stays still (QW2).

## Release 211: A page for the ranks, and a page's line in its information window (2026-11-29)

The owner's requests of November 29, 2026: "we need a dedicated ranks page so folks know the rank system and what it takes to get there", and, with the Quotes title and its line: "Subtext like this belongs in the i modal, that way these types of pages are kept cleaner."

- /ranks/, in You's Your progress beside Stats and in search: the twelve ranks with their 32 px insignia (lib/og/rank-art.js), each rank's levels and starting speed (engine/rank.js through src/_data/ranks.js), what the level measures and the grace (2 wpm or 3%, the window of 3,000 presses and the 30-second floor, all read from engine/skill.js's PARAMS through src/_data/rankRules.js), and where a rank shows (the accounts build adds the codename, the patch and the menu card). Your own rank, level, speed and the gap to the next rank are worked out in the browser from the open profile (pages/ranks-page.js) in your speed unit; a new visitor sees the list and "Your rank shows here after a few runs of 30 seconds or more. Type a test". Its own sheet, pages/ranks.css.
- Links to /ranks/: "All the ranks" under your rank on Stats and the You page (partials/you/rank.njk, a 44 px target), the rank tag in the picture menu's card (accounts), and the guide's Ranks paragraph in XP and levels.
- The large title (partials/apple.njk, title) no longer prints its lede. The information button opens a small window (the {% infoSheet %} frame, id page-about) titled with the button's label, the lede first and More in the Field Manual under it. The Field Post and Dispatches, whose buttons open sheets of their own, carry the lede at the top of those sheets (you.help's `lede`). Wikipedia (#wikipedia), Today (#todays-picks) and Word lists (#typing-test-settings) gained a button.
- check-voice O: the title macro prints no lede, every apple.title with a lede gives `info`, and no hand-written header puts a lede beside an information button, except the six written before (dictation, modes, totals, board, endurance, a game's start), which wait for the quiet pass.
## Release 210: Word chain knows everyday words (2026-11-29)

The owner, November 29, 2026: Word chain refused "eagle".

- src/data/quiz/chain-words.json grows from 22,620 words to 134,070. scripts/build-chain-words.mjs now reads every headword of Webster's 1913 (src/content/dictionary/webster-1913.txt, the lines all in capitals, several joined by "; "), keeps the headwords Dictionary mode keeps (none of the old words is lost), and adds the words of English 1k, 5k, 10k, 20k and 50k, English, every word, advanced, uncommon, long, and the nine field lists, all through chainWordsFrom and the word filter. No form is made by rule. The file names its sources and is shared under CC BY-SA 4.0, as English, every word is.
- Every letter now starts a word, x included (143 words), so a word ending in x no longer ends the chain. START_LETTERS is unchanged, since a ticket's seed picks from it.
- check-quizzes holds 630 everyday words (animals, foods, family, the body, colors, verbs and past tenses, plurals, numbers, newer words) as counted and 61 non-words and misspellings as refused. internet and wifi are in no source and are not listed.
- A refused word that is not in the list says "Not counted: <word> is not in the word list." with a link, Suggest it, to the Dead Drop's idea in a new tab, with `Add "<word>" to Word chain's words.` filled in. The Dead Drop reads the new ?idea= into the idea box (contact-boot.js; check-contact covers it).
- The results card of a chain credits Webster's, wordfreq and Tatoeba with their licenses, as a word list's card does, and links a new line on /license/ (#word-chain), under English, every word.
- The guide's Word chain section, the page's lines ("Any word in the word list counts.") and quizPages' count line say what the list now holds.
- The account service builds its Set of the chain's words the first time a chain is checked, not at start (src/lb/games.ts). Its bundle grows from 3,972 KiB (1,161 KiB gzipped) to 5,155 KiB (1,483 KiB gzipped). Chains already on the board keep the count they were given; nothing plays them again.

## Release 209: nothing cut off (2026-11-29)

The owner's standing rule of November 29, 2026 (CLAUDE.md): text is never cut off.

- 49 rules in src/assets/css that ended words in an ellipsis or a line clamp now wrap them: list rows and their values (grouped-list's `.glist__value`), the test's title, the back link, the out-of-focus note, the mode picker's names, pins, search results, Wikipedia's extract, shelves' titles and lines, the library's rows and collections, the contents, community stats, the leaderboard's names, Today, people lists, pop-up buttons, open duels, cover titles, Your quarters, the keys column, Next up, a day's runs, Daily challenges, the mode list, the virtual keyboard's name, the desk, and the totals.
- Kept: the two chapter selects (a native select cannot wrap; its open list shows every name whole), and, until their own releases land, the test's caption and the picture menu's card.
- New gate `npm run no-ellipsis` (scripts/check-no-ellipsis.mjs), node only: fails on text-overflow:ellipsis or a line-clamp outside its allowlist, each entry with its reason, and on an allowlisted rule that no longer exists.
- check-quarters G now asks that every label, value, button and caption at 360 px shows all its words, in place of one line each.
- check-desk's rows, bars and tiles: whole words and 44 px, in place of one line cut with an ellipsis (the owner's choice of November 28, replaced by the rule of November 29).

## Release 208: Quarters in the Supply Depot (2026-11-29)

From the owner's phone screenshots of November 29, 2026.

- The Supply Depot sells everything for quarters under a Quarters heading beside Gear: Kinds, Styles, and a section a place (Trophy shelf to Yard), each a shelf of the Gear's own look with its count on sale, cards with the drawing, the name, the price or Owned, and Buy; the earned kinds and the earned style wait under See all with the achievement. A card or its Buy opens the one confirmation, with the drawing larger, the grade and the price. The "Your quarters, 75 things" row and its sheet are gone; a plain Your quarters row links to the page. pages/depot-quarters.js says what the sections hold and draws them as they open; depot-page.js draws every section with one sectionHtml. Prices come only from engine/quarters.js priceOfKey; purchases from social/my-quarters.js or, with the Trading Post holding the coins, buyQuartersHere.
- Your quarters buys nothing but steps now. The Kind and Outside sheets show each kind or style with a small drawing (art/quarters kinds, at the person's step) and its whole name, which wraps; one not owned links to its Depot section (/you/depot/#depot-sec-q-kind), and the place sheets link to theirs. Its own confirmation dialog is gone.
- Every card on a Depot shelf is the tallest card's height, the price and Buy pinned to the bottom.
- Neck gear on the head cut hangs centered under the jaw (lib/og/outfit-core.js neckShift: pendants 60 units left, medals 58, the collar 26, scarves and bandoliers 18); check-depot-fit's neck rule asks for the middle within 16 of x 342.
- A Depot cursor's drawing is measured once per wear and theme (its image drawn on a canvas, the first and last inked rows read; getBBox needed layout the hidden page did not have) and sized so the drawing spans the plain line cursor's height from its top, 1.2em, or 1.05em on a phone (pages/practice.css, --dc-k and --dc-t; the Depot cursor's rules moved there from global.css, whose 44 KB cap the merge with release 205 had reached).

## Arrows on the story shelves (2026-11-29)

- The shelf at the top of Short stories and Plays (partials/kind-front.njk) now has the Back and More arrows on a computer. They were wired only by the Library's own shelves; the code moves to util/shelf-arrows.js, which both use.
## Release 207: The caption under the text is never cut off (2026-11-29)

The owner, November 29, 2026, from a phone screenshot of Dictionary mode at 390 px whose caption read "A word you mi…   from Webster's Revised Unabrid…": "the meta text at the bottom here should never be cut off, perhaps place those on separate lines?" This replaces the answer of 14 November that let caption parts end in an ellipsis.

- `.tt-caption` (typing-surface.css) wraps: parts stay side by side when they fit, a part that does not fit moves to a line of its own, and a part longer than the line wraps within itself (`overflow-wrap:anywhere`). No `nowrap`, no hidden overflow, no ellipsis, in every mode. The `:has()` rule that let some captions wrap folds into the general rule.
- The caption sits under the text, so a caption of two or three lines on a phone never moves the text.
- A line that only just fits could break in the stand-in font and join again when Inter arrives, which counted as a layout shift (0.0134 on Dictionary at 390 px, over the gates' 0.01). On a visit before Inter's latin regular face has loaded, a small script under `#tt-caption` (typing-shell.njk) keeps the caption unseen (`data-wait`, `visibility:hidden`) until it has, three seconds at most. A repeat visit, with the font cached, shows it at once.
## Release 206: Coins for achievements (2026-11-29)

Plans/coins.md, C1 (owner, November 29, 2026).

- Every achievement pays 10 GuerillaCoin, once (`ach:<id>` in the Depot ledger, engine/depot.js), back pay included. The catalog's ids come from the new generated `engine/achievement-ids.js` (scripts/achievement-ids.mjs, checked by `check-depot` and `check-achievements`), so depot.js does not load the 277 KB achievements module. An old alias pays for the id it points to; a made-up id pays nothing.
- Trading Post: the service credits `ach:` ids at 10 with no period check, each once, never the browser's amount; the import plan takes them. trade-sync sends missions the service can still credit, then achievements, inside the 2,000 ids it reads, and reports again (three times at most) while the 400-a-call limit leaves some uncredited.
- Missions: a new task, `ranked` (ranked runs, duels and races, counted from the new sparse `day.ranked`, added when a run of the "ranked" context is saved and summed by sync from today). Two new weekly and two new monthly missions, each ranked task naming an equal (`instead`) shown when accounts are off or nobody is signed in. Both tasks of a pair always count, so ids, rewards and the ledger are the same for everyone; a hidden task met takes its equal's place as Done. Eras keep every past pick the same (weekly from 2026-11-30, monthly from 2026-12; 1,277 periods compared).
- Every task needed (owner, November 29, 2026: "Make both required", and "Same for this week and this month and this year"): a mission is done only when all its tasks are, a task and its equal counting as one. `ALL_FROM` in engine/missions.js starts the rule with today's day, this week (November 23), this month and this year; every period before keeps "any one task". A mission already in `depot.banked` stays done and paid, so no coin is taken back. Missions says "Do all of these", tasks join with "and", and the page's help and the Field Manual say so. Task sizes and rewards unchanged.
- Runs that count (owner, November 29, 2026): toward a mission task (runs, mode, acc, usual, kinds, ranked) or an achievement of runs, a run counts only if it lasted 15 seconds, typed 50 characters, or finished a whole text. The rule is `countsAsRun` in the new engine/run-counts.js, which also holds the personal-best minimum (test-rules.js re-exports it as MIN_BEST_SECONDS and MIN_BEST_WORDS, so the three cannot drift), shared by missions.js (as `countsForMissions`, from the same start dates as every-task) and achievements.js. A run now records `end: 1` when it finished a text of a published-text mode (quote, idiom, poem, dictionary entry and the rest; not timed or word tests, your own texts or generated modes). Counts of runs that a profile only keeps as totals subtract the new sparse `short` (runs too short) on each day and hour, and `lifetime.shortRuns`. These are summed by sync, so every count held before release 206 stands. Mission "runs" counts the runs themselves while a day's runs are all kept. Achievements: `runList` is now the runs that count, so every one that tests or counts single runs gets the rule; `speedRuns` (fairSpeed), the hat trick, `libChars`, the content `run:` checks, and those of time, characters and days are as they were. Run-count tiers read lifetime.sessions less shortRuns; day-runs-25 and -100 and runs-morning, -afternoon, -evening and -night-50 subtract `short`. Nothing earned is taken away.
- Words: the Depot, its Earning help, the Field Manual's GuerillaCoin section, and the "short" messages name achievements. Prices unchanged.

## Release 205: Your menu, full screen on a phone (2026-11-29)

The owner's requests of November 29, 2026.

- Your picture's menu fills the screen below 768 px (100dvh, with a 100vh fallback, and the safe areas at top and bottom): square corners, no gap above it, its contents scrolling under a sticky Close. The drag handle is gone; it closed nothing. From 768 px it hangs from your picture as before.
- Accounts only. The card's picture is a link to Your picture (/you/picture/), named Your picture, 44 px, with a focus ring; a press closes the menu as any of its links does.
- Accounts only. The card's codename wraps instead of being cut with an ellipsis, and breaks inside a long handle only where it must; the coins stay at the right.
- The owner's account uses the same picture as everyone else. The account service no longer sends the beret ("owner") for OWNER_ACCOUNT anywhere (People, the feed, the Field Post, groups, books together, partners, the public page, the leaderboards); the owner's own pages show the picture the owner chose with what it wears from the Supply Depot, and the picture nudge on the results card. The welcome dispatch's P.S. shows the owner's own picture where the new account may see it. ownerPictureId and the owner's line on /you/picture/ are gone; parseServedPicture and ownerSvg still draw an "owner" id cached before this. `owner: true` in /auth/me stays.
- The owner's Desk row in the menu is a Desk section of its own after Gear, titled Desk, with Today (/desk/) and Messages (/desk/#messages, with the count of new messages). It was a copy of the Dispatches row in Yours that read "Desk" beside a second "Dispatches". The section page /menu/you/ keeps its Desk row.

## Release 204: Standard text sizes, more contrast, finer icons (2026-11-29)

The owner approved the design of November 28, 2026 ("go with all Apple's scale and iOS text size followed, contrast as drawn, icons 1.75"), and asked that the default Light and Dark be the high-contrast look.

- Type scale: tokens.css takes Apple's sizes (11 caption 2, 12, 13, 15, 16, 17 body, 20, 22, 28, 34); --fs-50 is new for ticks and counts. On iOS the root takes the system body size, so Text Size scales the site.
- Light and Dark: muted text is nearly the body color, rule-soft and rule show, and quiet buttons have a solid fill.
- Every .icon is drawn at stroke 1.75.
- Decorative arrows are gone from labels; a link to another site gets a small external-link icon.
- Take the tour is a row at the top of the Field Manual, no longer at the foot of Settings. The phone menu it was to sit in beside the Field Manual went with release 200 (your picture's menu), so it has no row there.
- The type scale reaches every page through the --fs tokens, the picture menu, the Supply Depot, Quarters, Friends and Discover among them.
## Release 203: Friends, Discover and open duels (2026-11-29)

- Accounts only. Friends opens on your friends (picture, rank, a line from what they shared, Duel; Send a phrase and More from 900 px), with Friends, Activity and Requests as a segmented control. Following, Followers and Blocked are rows at its foot that open People's lists; People stays as it was.
- New Discover page (/you/friends/discover/): suggestions by reason (friends in common, duels and races, camps, speed this week, a book read together), Add friend sending a request, and a pop-up filter on a computer. Service: GET /friends/discover, with the `discover` opt-out (starts on).
- /d/ lists open duels (GET /duels/open), newest first, with All, Near my speed, Friends and Any test; the maker's own duels show as one line with Copy link. New opt-out `open_duels_listed` and a per-duel switch (migration 0075, `open_duel_unlisted`).
- Privacy page, notes/defaults.md and TODO.md section 5 updated.

## Release 202: Leaderboards and Ranked runs, redesigned (2026-11-29)

The owner approved the designs on November 28, 2026. Leaderboards no longer lists about sixty boards as rows: it opens on a board (This week, 60 seconds, in the word list chosen last), under one line with the reset time and This week or All time, and one line of three pop-up buttons (kind, length or board, word list). The board is the top five, a gap, and your own row; the gap shows the places near you, and Show the top 100 opens the rest. Games and Endless lead to their own pages. Filters, Pin and More sit under the board. Every old address of a board opens it. Ranked runs is a standing line (rating, place this week, best this week), three cards (Daily, Weekly challenge, Text of the year), a Test and Length choice with Punctuation and numbers on 60 seconds, and one button that names the choice.

## Release 201: Who typed it, time, and coins on the results card (2026-11-29)

The owner's approval of November 28, 2026 (the design's results card plate), and: "guerillacoin should always use my guerillacoin logo instead of text".

- Signed in (accounts build), the card's first line is the person: picture, codename, rank with its insignia, and the flag when one is worn (social/run-who.js).
- The three numbers are accuracy, raw speed and time; Mistakes is the first row of More about this run. The time typed today stays in Details.
- A run that raises the coin balance (a mission, a campaign or a drop) shows one line, the coin drawing, "+N" and the reason, animated with anime.js (fx/coin-line.js); still with reduced motion. Both builds.
- A new personal best (your picture and "New personal best", or what the line says for another best) has a line of its own above the test's name, both over the speed, in the page's order; with no best, the name stands alone.
- Every amount of coins shows the drawing named GuerillaCoin: the Depot's purse and prices, the Trading Post, the supply drop line, the results card.
- Letter practice's block is one centered block (title, every letter in rows of equal length, one short line); the Each letter toggle is the Letters row of More about this run.

## Release 200: Your picture opens your menu (2026-11-29)

The owner's design of November 28, 2026, approved that day ("Your picture opens what is yours" and "On a phone" on the menu design page; notes/handoff-2026-11-28.md). The header keeps only your picture; search and the sound icon leave the header and the test bar.

- The header's tools are one button at every width, your picture (#section-button-you, aria-haspopup="dialog", aria-expanded), which opens your picture's menu on every page (partials/nav/picture-menu.njk, assets/js/picture-menu.js): a native modal dialog, hanging from the picture from 768 px and a sheet from the bottom below, in 220 ms (none with reduced motion). Focus stays inside; Escape, a press outside, Close on a phone and any link followed close it, and focus returns to the picture. Up, Down, Home and End move between its rows. Search, the Settings gear, Sign in, the phone's Menu button and the phone menu (partials/nav/phone-menu.njk) are gone; Sign in is the menu's foot row while signed out, and Install the app moved with it.
- From the top, with accounts: a card with your picture, codename after the rank's insignia, your flag where worn, your level and your coins, the coin's drawing (role img, named GuerillaCoin) and the number, never the word (picture-menu-card.js, from this browser: the Trading Post's purse once opened, else the ledger). Then a search field: "/" opens the menu with focus in it (shortcuts.js); the first key typed hands the text to the site search (search.js openSearch now takes { text, opener }), with the picture as its way back. Ctrl K still opens the site search directly. Then Settings and Sound side by side, then Yours (Stats, Personal bests, Achievements, Dispatches), People with accounts (Friends, Camps, Classes, Families) and Gear (Supply Depot, Your cache, Your quarters, Trading Post with accounts), each row a Lucide icon and its name, from src/_data/navigation.js (`panelCols`, `panel`, `at`, `icon` on You's items), and Everything in You, to /menu/you/, which keeps every link. Where the phone's bar is hidden (a phone held sideways) the sections come first, as the phone menu had them.
- The Settings window: Theme as a segmented control (Light, Dark, System: Light and Dark turn Follow my system off and switch sides as toggleTheme does; System turns it on), Keyboard layout, Word list and Typing font as pop-ups (native selects filled from /data/commands.json, the Settings page's own lists), Live speed as a switch, and All settings, which opens Settings over the page. The Sound window: the Sound switch (soundMuted, the old sound icon's), Key sound and its volume, Background sound and its volume, and Play or Pause while one is chosen (bg-sound-ui.js watchBg). Every control saves through the command line's writers (command-line.js changeSetting), which Settings' own fields use, so the two always agree, and the page is told by gt:settings-changed.
- The test bar loses #tt-sound and #tt-bg-btn; the run's own line keeps its pair. The background sound's corner button (bg-sound-ui.js) now serves the typing pages too: there it shows whenever a background sound is chosen, as the bar's button did, and hides from 768 px while a run goes. Everything in You shows the Field Post's count (data-notice-count), since the dot on your picture has no Menu button to sit on now. The tour's search step points at your picture. The windows' control styles come with picture-menu-windows.js, so global.css stays under its 44 KB.
- Light and Dark in the Settings window are a choice beside System, so choosing one turns Follow my system off; Alt+T still switches sides by hand and leaves it on. "/" returns focus, on closing, to what had focus (the test's text, say); a press on your picture returns it to the picture. A press on your picture before the page's script has run opens the menu once it has (layouts/base.njk).
- New Lucide icons: chart-column, users, tent, school, house, store, package, arrow-left-right (lucide-static 1.57.0, as the others).
- Gates: check-picture-menu (new: the header, opening, closing and focus, Tab kept inside, "/" and the hand-off to search, the Settings and Sound windows changing the settings Settings shows, a phone's sheet with every label on one line at 360 and 390 px, the sections held sideways, and no link of You's lost), run in both builds. Following the new header: check-header-panels, check-menu-coverage, check-menu-subtext, check-keyboard-paths, check-search, check-command-line, check-bottom-bar, check-nav-scroll, check-quick-menu, check-quiet-header, check-overlay-panels, check-background-sound, check-signin-button, check-stats-load, check-xp-levels, check-you-picture, check-look, check-themes, check-theme-grid, check-account-card, check-social, check-inbox, check-bigram-chord, check-alignment, check-long-text, check-read-mode, check-settings-effects, check-apple, check-voice and scripts/lib/theme-side.mjs. check-calm measures your picture's menu and its two windows in place of the phone menu and You's panel (a step may now be a key, and may close what it opened), and its ceilings came down on every page measured, since the header holds fewer controls.

## Release 199: Your quarters on your public page (2026-11-29)

Phase Q2b of plans/quarters.md. Accounts only; nothing changes without them.

- Your public page shows your quarters under the figures: the room at 320 px at its step, kind and style, with what stands in each place, your picture on the wall and the lamp lit on a day you typed; its step and since when; the trophy shelf's first three (with Show my achievements on, pins first); and the library shelf's Reading now and Finished (with Show my library on). Drawn by quarters/public-room.js, loaded only when the part is there.
- Show my quarters on Your public page, on from the start, and a line on the privacy page saying it turns the room off. The summary's `quarters` part (engine/quarters-public.js) is ids and two days; the account service checks it (cleanQuarters) and adds `quarters` to the parts.
- The account service learns quarters (migration 0074, `trade_quarters`, additive): the one import keeps what the quarters cost as rows, and POST /trade/quarters sells a step (after the one before it), a thing, a kind or a style at the tables' price once the Trading Post keeps an account's coins. Build, the kinds and styles, and the Depot's quarters things are bought through it then; the "wait for a later release" lines are gone.
- The You menus' calm ceilings take the Your quarters row (Quarters Q1), raised by hand by what the row adds.
- The gorilla weather vane (Unique, 400) is sold on the Roof: the site's copy of the drawings cuts the site's own mark (lib/og/picture.js markSvg, release 194, with its one-eye rule at small sizes) instead of the art's file (scripts/quarters-art.mjs, SITE_CODE).
- Merged with the Depot redesign (release 196): Your quarters is a row of the Depot beside Missions and Your cache, at the place the redesign left for it, opening its sheet of things by place (pages/depot-quarters.js, loaded on the first press), with its own confirmation. The ledger counts quarters beside sales back; the Trading Post's import counts both.

## Release 198: Kinds of quarters (2026-11-29)

Phase Q2a of plans/quarters.md: the kinds, the field quarters' styles and the outside places of quarters board 2.

- Your quarters has an Outside group once the tent is up: Kind, Outside style (field quarters only), Door, Roof and Yard. Kind and Outside style open a sheet of every kind or style with its grade and price; one you own is chosen with a radio, one you don't is bought there with a confirmation, and buying it chooses it.
- Thirteen kinds (decisions 49 to 56): the field quarters free; Treehouse village, Houseboat, Mountain cabin and Desert outpost Rare at 150; Cave by a waterfall, Lighthouse, Train car, Castle keep, Observatory and Jungle ruin Unique at 400; the Airship and the Submarine Revolutionary, never sold, earned with Triple digits (wpm-100) and Year of practice (streak-365). Kept as `q:kind-<id>`; changing kind keeps every step (decision 50), and each step takes its kind's name.
- Twelve styles of the field quarters' steps (decisions 57, 58), each for its own step only, kept as `q:<style id>`; the Lighthouse HQ style is earned with 250 days of practice.
- Door, Roof and Yard (decision 60): 15 things drawn outside, sold in the Depot's Quarters sheet with the room's. The gorilla vane waits until the master mark's code is in the site.
- The choice is preferences.quarters.kind and .style (by step), synced and kept on Reset like the places. The Trading Post's import counts kinds and styles as spent too (priceOfKey).
- While the Trading Post keeps an account's coins, kinds and styles are not sold, as the Depot's quarters things are not, until the service learns quarters (Q2b).
- How quarters work stays under its calm ceiling: the steps' table moved to the guide (Supply Depot section), which gains the kinds, the styles and the outside places.
- A shared result's accuracy is rounded down, as the results card shows it (share/result-link.js, util/number-look.js shownAccuracy): a run at 96.6% put 97 in the link and the picture and 96 on the card, and check-share-page failed on such runs.

## Release 197: Your quarters (2026-11-29)

Phase Q1 of plans/quarters.md: quarters boards 1 and 2 and the art/quarters drawings, approved by the owner on November 28, 2026.

- Your quarters at /you/quarters/, in You → Gear beside the Supply Depot and Your cache, in both builds: the field quarters' room at your step, what the next step needs and Build, the eight places of the room as rows that open a sheet of what you own, the path of five, and the field quarters from outside.
- Steps (decision 2): Tent from the first run, then Hut, Bungalow, Lodge and Field headquarters for 250, 1,000, 3,000 and 8,000 coins and the days and hours achievements. Kept as `q:step-<n>` in depot.bought, priced from the table (engine/quarters.js); the Depot's ledger counts it.
- The Supply Depot sells 59 quarters things in a sheet its Quarters row opens, by place (drawn on first opening, as the flags are, so the Depot loads no quarters drawing until then; its "come later" footnote went, the guide keeps it), Standard 50, Rare 150 and Unique 400, all at once (D1). Kept as `q:<id>` in depot.bought, so sync carries them as a union; places are preferences.quarters, synced with a time and kept on Reset.
- The drawings are art/quarters's own code, written into src/assets/js/quarters/art by scripts/quarters-art.mjs (with the catalog, engine/quarters-catalog.js, and the tokens and motion, pages/quarters-art.css); the browser draws the room. The wall shows the person's own picture (decision 8), drawn by lib/og/outfit.js.
- The desk has a Keyboard place (the owner, November 28, 2026): it reads the Depot's own items whose slot is "keyboard", so one purchase covers wearing a keyboard and placing it on the desk; empty until desk keyboards (art/keyboards) are in the Depot. The desk's places (lamp, keyboard, open book, the desk's thing) are one shared definition, `DESK` in art/quarters/room.mjs, so a keyboard never covers the book.
- Decided for this release: the field quarters only; the desk lamp comes with the desk and is not sold; quarters things are not tradable, and while the Trading Post keeps an account's coins they are not sold, in one line, until the service learns them (Q2).
- The Trading Post's one import (engine/trading-post.js importPlan, which the account service runs) counts the steps and things of your quarters as spent, at the quarters tables' prices as the device's ledger does, so the coins carried over are the ones the device showed; none of them becomes an item. Cases in check-trading-post and workers/api/test/trading-post.test.ts.
- New gate: `npm run quarters` (scripts/check-quarters.mjs). Calm ceilings for /you/quarters/.

## Release 196: Try on gear, and sell it back (2026-11-29)

The Supply Depot made again by the redesign board the owner approved on November 24, 2026 (notes/decisions-2026-11-24.md, B1 to B24).

- The page (src/you-depot.njk, pages/depot-page.js): your character at 176 px (240 px from 768 px) wearing what you wear, the balance and "Gear N of 4 worn. Press an item to try it on."; Missions and Your cache rows (with a marked place for task/quarters' Quarters row); then twelve sections in the board's order (Frames, Bandanas, Hats, Face, Neck, Back, Flags, Looks, Backgrounds, Cursors, Nameplates, Effects), each a details element that starts closed (the coordinator: closed by default) and remembers a choice in localStorage (gt:depot-open) until something new goes on sale in it. Opened: a shelf row (unowned first, owned last), the card a try-on button with a small Buy (B6 as the owner changed it); See all turns the row into the grid with "Not on sale today" under it (seasons and feats); Flags opens on Find a flag and its See all opens the flags sheet. One column at every width: two columns (B3) put more than the first screen's ceiling of 14 controls in view at 1440 px.
- Drawings load per section as it opens (lib/og/outfit-lazy.js loadDepotItems, itemArtLoaded, outfitSvgLoaded; item-views.js itemArtWith shared with outfit.js), so the Depot no longer imports lib/og/depot-art.js.
- The item sheet (partials/you/item-sheet.njk, social/item-sheet.js), shared with Your cache: Trying on (dashed ring, what it replaces, balance after, Buy and Not now, Missions when short), Bought (Wear it, Done), In your Cache (when and for what, Wear or Take off, Sell back for half), Sell it back? in the same sheet, then the result. The old Buy dialog is gone. Your cache gains a More button (Lucide ellipsis) on each tile.
- Selling back (engine/depot.js): depot.buys holds every purchase after an item's first, depot.sold each sale back keyed by the purchase (or trade copy) it ends; the latest event decides what is held; refunds are half the grade's price, rounded down; mergeDepot unions both; tryOn gives the outfit with an item on by the wearing rules (a fifth piece replaces the last in the list). sellable/sellBack; my-outfit.js sellItem/recordSold take the item off the picture and every kit. you-button.js no longer limits the header's outfit to depot.bought (earned and traded items now show there too).
- The account service: POST /trade/sell (workers/api/src/social/trading-post.ts, migration 0072_trade_sales.sql), one batch guarded by the sale's own row (held, past a trade's cooldown, not listed or offered); the import (engine/trading-post.js importPlan) takes each browser sale's loss; trade-sync sends held purchases and sales, and folds a service purchase made after a sale. Tests in workers/api/test/trading-post.test.ts.
- Help: a Selling back line (B24), the accounts-only sentence on listings, offers and cooldowns in The Trading Post line, and, to keep the help within its calm ceilings in both builds, the Prices and Country flags lines shortened, Counted here dropped (the guide says it), and "with your profile" dropped from Your devices. The Depot gains a visible Gear heading over the sections, which also keeps the first screen at 14 controls. Guide and privacy page updated.
- Gates: check-depot C2 (selling back, B23) and G (the new page in a browser), H (More); check-flags opens the Flags section first; calm gains open-depot-try.

## Release 195: New gear for the Supply Depot (2026-11-28)

Phase 2 of the art standard (art/depot/items1, approved November 28, 2026): every new and redrawn item that does not touch the face.

- The art: art/depot/items1 (kit, frames, bands, worn, backgrounds, cursors, plates, effects, holiday), art/parts/gear.mjs, art/vector-best/shade.mjs and art/tokens.mjs (ITEM_MATERIALS, SCENE_HUES) copied from art/items-1; kit.mjs exports QUIET. scripts/lib/depot-phase2.mjs (new) turns each piece into the site's drawing: tokens become styles, ink and paper var(--ink-c) and var(--paper-c), a material light-dark(<light>, <dark>) by the theme's color-scheme, a background's quiet hue color-mix() toward the paper; ids carry the seed.
- scripts/depot-art.mjs adds 79 items (165 in all): frames, bandana fabrics, back, neck and flag gear, backgrounds, cursors, nameplates and personal best effects. Redrawn items keep their ids, names, grades and seasons, and draw the new art. The chosen variants stand under the plain ids: the laurel and signal flare frame A, Aurora B (effect-aurora). Flags take today's flag-flag-* ids, nameplates nameplate-*.
- Sizes: a frame or fabric carries its own drawings at 32 and 16 px and for small pictures (outfit-core.js sizedDrawing). lib/og/depot-art.js keeps one lean drawing per item (719 KB, 82 KB gzipped); each item's file in lib/og/depot-items/ keeps every size (1.2 MB in all, the largest 20.6 KB). A fabric is drawn over the band as `<g data-band-over>`.
- New kinds and where they show: lib/og/item-views.js (new) draws backgrounds and nameplates at the head of the You page (partials/you/header.njk, you-head.js), the cursor in the typing test (practice-boot.js paintDepotCursor, a CSS background on the cursor; the tracer sits behind the letter), and the effect on the results card at a new best (paintBestEffect: one cycle under [data-fx="play"], then the still frame; none under reduced motion). The Depot, Your cache and the Trading Post show every kind through outfit.js itemArtSvg.
- engine/depot.js: four slots (Background, Cursor, Nameplate, Personal best effect), one of each worn. FEATS: frame-flare is earned with a 100-day streak (the streak-100 badge or the longest streak), effect-aurora by reaching Legend rank (skill.peak). Earned items count as owned and are never sold; the Depot lists them under "Earned, never sold".
- Gates: check-depot-fit measures frames, bandanas (with their 32 and 16 px drawings), back, neck and flag pieces on every head; check-depot compares the lazy and catalog pictures with each item's own small drawings. The Depot's "come later" footnote and the guide's sentence on it are gone.

## Release 194: A new look for the gorilla (2026-11-28)

The mark redrawn by the owner's choices of November 28, 2026 (art/STANDARD.md, art/phase0, art/phase0b, art/phase1): L2, the second eye inside the face; today's G board with its keys moved inside the case and the bar of the G smoothed; the ten heads with the face items and hats of phase 1.

- The mark: scripts/gen-mark.mjs (new) writes the MARK_* layers and FAR_EYES of lib/og/picture.js and src/assets/img/mark/mark.svg from the art (art/parts, art/phase0). Pictures of 32 px and up for a head, and 96 px and up for the whole mark, draw the second eye (TWO_EYES_PX); smaller ones keep one eye. The eye's pupil and glint are drawn by shapes, the pupil the darker of ink and paper and the glint the lighter, so the dark theme's eye reads as an eye. The orangutan, chimpanzee and mandrill eyes in art/primates/draw.mjs moved to match.
- The neck (the owner, November 28, 2026: "a chunk of the neck is missing"): the back rises from the shoulder to the skull in one line (art/parts/head.mjs, NAPE; gen-mark now reads BODY), and art/parts/geom.mjs compact() no longer lets rounding add up along an outline, which had left a sliver where the outline closed. art/phase1/nape.mjs checks every size in both themes; check-pictures pins picture.js and mark.svg to gen-mark and the rising back.
- Icons: scripts/gen-favicons.mjs now draws every icon from art/phase0/mark.mjs at the size it is shown (keys on whole pixels at 16 to 32 px): the tab icons, favicon.ico, the touch icon, the app and maskable icons, and the header marks (brand-mark-96, the 32 px drawing at three times). lib/og/mark.js regenerated by scripts/gen-og-mark.mjs.
- Depot: scripts/depot-art.mjs draws the face items and hats from art/phase1/items.mjs for each head (HEAD_OF), a shared drawing once with "=<head>" aliases that lib/og/outfit.js resolves (drawingFor). New items: half-moon reading glasses, quill, key cap earring, jungle hat, green eyeshade, straw hat (Standard); heart glasses (Valentine) and antler headband (Christmas), Standard in season; helmet with leaves, goggles and the olive, navy and sand berets (Rare); the red beret with a gold star (Unique). Every grade but Revolutionary is now sold, all at once with no rotation (the owner's answer C5 and D1; SOLD_GRADES), holiday gear on its dates: the Depot's Prices, its footnote and the guide say so, and the Trading Post's one import keeps any item the Depot sells. After the owner's review the monocles sit on the left eye as the viewer sees it (the second eye) with a hanging chain, and the party hat stands on each head's own crown (art/phase1/items.mjs, heads.mjs TOP), so it is drawn per head; art/phase1/seat.mjs measures every hat's seat and the monocle's eye on all ten art heads. Every id owned before still exists and draws. lib/og/depot-art.js grew from 139 KB to 257 KB.
- The privacy page and the owner's line on Your picture now say the owner's picture is the owner's alone, while the red beret itself is sold.
- Weight: the drawings load only where they are shown. lib/og/outfit.js split into outfit-core.js (the drawing), outfit.js (with every item, for the Depot, the Cache, the Trading Post and the cards) and outfit-lazy.js (only the worn items' own files, lib/og/depot-items/, for the header's picture and a person's picture). check-depot pins that both draw the same.
- The beret guard is gone (notes/decisions-2026-11-24.md, C2): depot.js neverSold, trading-post.js tradable, the worker's comment and test, and the sentence "My beret is never traded." on the Trading Post and in the guide.
- Gates: check-pictures (two eyes by size, FAR_EYES, the pupil and glint in both themes, the keys and the smooth bar), check-depot-fit (every head and every face item and hat, a hat on the head above the eyes, a monocle on the left eye, through gate-browser), check-depot and check-trading-post (berets tradable).

## Release 193: One Mode button on a computer (2026-11-28)

The owner's answer A of November 28, 2026 (the menu design, "Choosing a mode on a computer"): at 1440 px the bar held eight test buttons and was full, so More modes could not be reached from it.

- The bar starts with the Mode button for every test on a computer, as the phone's sheet does: it names the test ("Time") and opens the list of every mode under it, the tests first (Time, Words, Quote, Dialogue, Dictionary, Zen), then More modes' groups (src/_data/modePanel.js). The row of segmented test buttons, with Zen after a thin line, is gone; the mode's own lengths and Options follow the button.
- The list is two columns of one-line rows, 32 px with a mouse and 44 px on a touch screen, with a check on the current mode, and no explaining line at its foot. Down or Up on the button opens it at the current mode; Up and Down move a row, Left and Right go to the nearest row of the other column, Home and End to the ends, Enter or Space chooses and returns focus to the button, and Escape closes it the same way. Choosing the test already on only closes the list.
- The first paint names the test on the button and checks its row before any module loads. Adaptive and letters keep their names and check no row.
- The command line's index of the tests reads the list's first group (data-test, and data-practice on Zen). The guide says how the Mode button works; its settings page now sends Letter practice to Learn.
- Gates updated with it: check-mode-bar (A, C, F, O, T), check-dialogue, check-dictionary, check-command-line, check-practice-followups, check-read-mode, check-quizzes. The calm ceilings of /, /practice/, a test link, letters and capitals go down with the six buttons gone, in both builds.

## Release 192: Letter and adaptive practice live in Learn (2026-11-28)

- Adaptive and Letters are no longer choices in any Mode list of the typing test, on a phone or a computer (the owner, November 28, 2026: they are practice, not test modes). They stay in Learn's Training group as Letter practice and Adaptive practice, and their addresses still run; in them, the Mode button names the mode and opens the list with no row checked. The guide points to Learn.

## Release 191: Small answers from November 24, kept (2026-11-28)

The owner's answers of November 24, 2026 (notes/decisions-2026-11-24.md), the small ones.

- F9: the Early adopter badge goes to accounts made before April 1, 2027 (`EARLY_ADOPTER_BEFORE` in workers/api/wrangler.jsonc; the January 1, 2027 in teams.js is the season's, and stays).
- F10: people online shows at any size (site.online.min is 1; "1 person online" in the singular).
- F11: letters practice is a mode a link carries: Share this test (engine/shared-test.js, early-data.njk) and a run's link (the "Letters" label in lib/og/labels.js, the word-stream sets, typeable modes).
- F12: Your texts shows the sample on a first visit without storing it; Keep or Type stores it (engine/custom-sample.js, pages/custom-boot.js). Privacy says so.
- F15: nothing to change: the terms page no longer has "a gift to the site's maintainer".
- F8: scripts/lib/calm/measure.mjs leaves fixed and sticky bars out of the crowding test; every other measure is unchanged.
- The account service's quizzes test (see the test's own comment) no longer fails on some runs.
- The header's column menus (release 188) had 36 px links and a 17 px foot link; the quiet standard says a finished page has no control under 44 px, so every link is a 44 px row and the menus are 284 px tall. Calm now skips a box that cannot be seen (the phone's Mode page in the test sheet, release 189), and the You and phone menus' ceilings rise for Gear (release 188). check-shared-test sets aside the site's totals as it set aside the spread.

## Release 190: The owner's desk, made again (2026-11-28)

The owner approved the design on November 28, 2026 (.cache/design.html, "Desk Design") and asked for "as many stats as possible ... so I can really see how people are using it and how they stick around". The desk is the owner's private page, never linked and noindex, so this release has no public What's new entry (NO_ENTRY in scripts/check-changelog.mjs).

- The desk opens on Today (#today), one list, Needs you: the messages that are new to the owner, the board posts with votes and no response, and the planner's drafts from Monday up to today that are not marked posted, newest first by how long each has waited, with a segmented control All, Messages and Posts (the planner's drafts count as posts). Each row says its kind and its wait. A message or post opens in the third column with Back to Today (#today/<id>, #today/post=<n>); a planner draft opens the planner at its day. Built from the desk's own calls, plus one new field: GET /desk/board now sends `responded` for each post (board/routes.ts), which is how a post with no response is told. A service without it shows no posts here.
- The places: Write a post is a button at the top of the rail, not a place; then Today, Messages (#messages, its new count), Board, Planner (its drafts due) and Stats, each with its count. On a phone the rail is one line, the Write a post button and a button that names the place and opens the list (no chips).
- Rows, tiles and the bars' names keep one line (an ellipsis if they must be cut).
- Stats takes the full width, with a period switch (7 days, 30 days, 90 days, Year) and sections in the design's order: Accounts, Activity (the 90-day line chart of active accounts each day and each week), Do they come back? (next day, within 7 days, after 30 days, days a week, and the cohort table), First week of a new account, Features used, How people sign in, Switches turned off, Competing, Together, Newest accounts. A section the service sends nothing for is not shown. The figures that have a date follow the period (new accounts and their chart, active accounts, friendships, camps, trades, board votes); the active windows, the retention figures and the cohorts are fixed, and the page says which; the first week and the features look back at most 30 days, since ranked runs are kept for a month, and the page says so.
- GET /desk/insights?days=7|30|90|365 (30 when left out): the new fields `accountsMore`, `activePeriod`, `firstWeek`, `features`, `signIn`, `off`, `together`, and `totals.leagues`, in workers/api/src/messages/insights-use.ts, each figure one grouped query in its own try/catch so one failure leaves only that figure out; owner-only as the route is. The ways in are counts of accounts by the provider's name (a link by mail is sent as `link`): no address, no provider's id. Tests: workers/api/test/insights-use.test.ts.
- Gates: check-desk follows the new places, Today, the period switch and the sections (the one-line rule, now with an ellipsis for rows and tiles, and the reading of insights-use.ts beside insights.ts), and a stand-in answers the new fields.
## Release 189: Choosing a mode on a phone (2026-11-28)

The owner's report of November 28, 2026, on an iPhone: in the Test sheet, pressing a mode in the Mode list did nothing ("choosing does nothing"); and the list opened under the row as two uneven columns, 1,323 px long, pushing the test's own choices away. The owner's approved Mode Picker Design:

- The Mode row (one line: Mode, the mode's name and a chevron) opens a page of its own inside the sheet: the first page slides left in 250 ms (none with reduced motion) and the Mode page slides in, with Test at its top left, Mode as its title, and one column below, grouped as the panel is (src/_data/modePanel.js), each group a rounded list, each row a 44 px button on one line, a check on the current mode, scrolling on its own.
- Each row is a button, not a link, with its handler on the button itself; it chooses the mode by applyChoice (the eight tests), chooseSeq (endless runs) or chooseQuiz (quizzes), closes the sheet and starts the test; a mode this page does not type opens its address once the sheet has closed. The document's pointerdown and the group's focusout never see it.
- Escape on the Mode page goes back; focus moves to Back when it opens and to the Mode row when it closes. The Mode page is labelled Mode and the current row has aria-current.
- On a computer the bar's Mode button and its panel are as they were. check-mode-bar's section E follows the new design and section S tests it at 390 by 844 with touch.

## Release 188: Quieter menus (2026-11-28)

The owner's design of November 28, 2026: the header's menus show less, in the owner's order, and gear moves to You.

- The sections run Practice, Compete (with accounts), Library, Play, Learn in the header, the phone's bar and menu; the footer's directory runs Practice, Play and Compete, Library, Learn, The site.
- Each header menu (src/_data/navigation.js, `panel` and `at` on an item) holds two large places, four or five rows, and a last row: "Everything in <section>", which opens /menu/<section>/ and keeps every link; Play's last row is All games. Check-menu-coverage now counts the panels from the data and checks that every item of every section is on its section's page, in both builds, and that no panel link wraps at 1024 and 1440 px.
- The Supply Depot, The Cache and the Trading Post leave Play for a Gear group in You, after Yours; their addresses are the same. The Cache is Your cache in every word a visitor reads; earlier entries keep the old name.

## Release 187: One way to choose a mode on a phone (2026-11-28)

The owner's phone screenshots of November 28, 2026: in a quiz the Test sheet showed a Mode chooser and, under it, the eight tests again as a second Mode group; an ordinary test's sheet could not reach More modes at all; and the quiz's Ask choice was cut off.

- In the phone's sheet, the Mode row (shell/mode-pick.njk) shows for every test and mode and names it; it opens the panel of every mode, the tests first. The eight-test grid is not shown in the sheet. On a computer the bar is unchanged. A lesson, a book or a drill, which has no mode of the panel, keeps the grid.
- A quiz's choices in the sheet sit two to a row (practice.css), so each label is whole at 360 px.
- Gates: check-mode-bar (the sheet's Mode row, no grid, section R), check-mental-math and check-morse (the row's data-for).

## Release 186: The results card on a small phone (2026-11-28)

The results card did not fit a 360 by 640 phone on its fullest form, a quote's Repeat on the day's first card: More about this run ended 31 px below the screen (check-results-card, K). The fault was older than release 182.

- On a phone 700 px tall or less (results-card.css), the speed is drawn a little smaller (9svh, never under 52 px) and the card's gaps are closer, so the whole card, the Assembly's line under the actions included, fits the first screen. Taller phones and computers are unchanged.
- (For the record: the test bar fault that 182 brought, Options against the restart button at 1440 px, was fixed before 182 to 185 shipped, in commit ceaf62c4; no visitor saw it.)
- Strength in Numbers hides a chart or list with nothing to show (totals-boot.js), so on Day the shares and the spread, which count the days before today, are not shown (the owner, November 28, 2026). check-site-totals holds it, and now reads the guide's Strength in Numbers address and passes over the page's one-line subtitle.
- The account service keeps active_days, one row an account a UTC day, written with the session touch (auth/session.ts), kept 400 days by the sweep and deleted with the account; GET /desk/insights adds the retention figures (migration 0071; the owner, November 28, 2026: "Yes add what it takes to answer the do they come back question"). The privacy page says so.
- Gates: check-sync-engine maps src/assets/js/og/ to lib/og/, as the build serves it, so the profiles code that names a country flag loads in node; check-star-shooter stops reading a round that ended between its state and its snapshot, and waits for an asteroid to time while the slow lasts; check-calm waits for a practice page's test bar to settle before it measures, so a quiz's choices are counted.

## Release 185: Every mode, one list (2026-11-28)

The owner (24 November 2026): "The More modes page is terrible", and of the Practice menu, "we can definitely expand this menu here." The plan and boards A and B on task/more-modes-board (art/more-modes/plan.md, decisions 2 to 4, 14, 16 to 18 and 20) were approved the same day. The owner's answers of the same day to the open questions (notes/decisions-2026-11-24.md): keep /modes/'s calm ceilings, so its groups fold (A2), and give Endless boards a row in Compete (A4).

- /modes/ is one grouped list (src/_data/modeGroups.js, src/modes.njk): seven groups, each row a Lucide icon, the mode's name, one line, and at the right a count from the data (proverbs, riddles, sentences, countries, elements) or, for an endless run, counting or a sprint, your best on this device (pages/modes-list.js, by seqBestKey under Stop on error). Every row opens /practice/?mode=<id>, the plan's addresses (the periodic table is `periodic`, so `elements` stays the quiz); from memory and backward are choices beside the test, not rows. The Morse code and mental math forms left the page, and pages/modes-math.js with them; the choices are in the test bar since release 184.
- Each group folds: a native <details>, closed, its row the group's name, how many modes it holds and a chevron, so the page opens as seven lines and keeps its calm ceilings (the owner's answer A2). A group opens with a press, with its name in the address (/modes/#numbers), or with a row's id; with no script it works the same. Two columns from 1024 px.
- The Practice menu has six groups and 23 links (src/_data/navigation.js): Type a test with Every mode (More modes, renamed) under it, Other ways to type, and new Endless runs, Numbers, Quizzes, and Words and sayings, each link opening its mode in the typing test, each group with its line and each link with search words. /modes/ is Practice's in nav-current.js.
- With accounts, Compete's menu has an Endless boards row again, beside Game boards (the owner's answer A4); release 183's change that left it to the page's breadcrumb is undone for the menu. Compete's Leaderboards group holds seven links, one above the rule's six, and the panels' total is one higher.
- Twenty-four Lucide icons added from lucide-static 1.57.0 (ISC, already credited in THIRD-PARTY-NOTICES.md).
- Gates: check-menu-coverage (Practice's six groups, their rows, the lead's Every mode, PANEL_MAX up by exactly 16 in both builds and by 1 with accounts, Compete's Leaderboards at seven, the new group ids known), check-signin-button (mode addresses and /modes/ are Practice's; Endless boards in Compete), check-menu-subtext (the panel's 23 links, 16 of them modes, label alone), check-search (each mode found by name under Practice), check-keyboard-paths (the panel now ends at Morse code), and the More modes gates that read /modes/ (check-numbers, check-morse, check-mental-math, check-quizzes, check-sequences: one row a mode, no form, the new addresses, the groups folded).
- The guide's More modes section says how the list works, and that the choices are beside the test; its ids are kept.

## Release 184: Mental math and Morse code in the test bar (2026-11-28)

The third of the More modes plan's releases (art/more-modes/plan.md, decisions 6, 14 and 19). The forms on /modes/ stay until release 185 replaces that page with the grouped list.

- Mental math's operations are toggles in the bar (role=checkbox), and its seconds a choice beside them; Options holds the size of the numbers, numbers below zero, and a length in problems that takes the place of the seconds; the phone's sheet holds all of them. puzzles/puzzle-bar.js and src/_data/puzzleBar.js take their values from puzzles/math.js and puzzles/morse.js, so the bar and the address cannot disagree.
- Every choice rewrites the address in place with only what differs from the start (`ops=`, `size=`, `neg=1`, `len=`; `morse=`, `how=`, `speed=`), the names the /modes/ forms send, so old links and every best's key are unchanged. An address with none of mental math's names takes preferences.mentalMath, which the bar now sets as the form did.
- With every operation off, the run is refused: the engine is set aside, the line "Choose at least one operation, then start again." shows in the hint, and focus goes to the first operation.
- The answer's blank in mental math marks only the place being typed (pages/puzzle-run.js, .tt-char--slot), so it no longer shows how many figures the answer has.
- Morse code's what and how are in the bar, its speed under Options. Proverbs, riddles, numbers, Morse code, fill in the blank and mental math lose Back to more modes; the bar's first button names the mode and opens every mode.
- Gates: check-mental-math and check-morse check the choices in the bar, Options and the phone's sheet, the refusal, the kept choices and the rewritten address, and keep their checks of the /modes/ forms; check-mode-bar leaves the modes' own groups out of its radiogroup list.

## Release 183: Quizzes in the typing test (2026-11-28)

The second of the More modes plan's releases (art/more-modes/plan.md, decisions 9 to 15).

- Capitals, Element symbols, Spelling bee and Word chain are typed in the practice page's typing area, at /practice/?mode=capitals, elements, spelling and chain (puzzles/quiz-modes.js), with `ask=`, `words=` and `length=` only where they differ from the start. Bests stay under quizBestKey, and Word chain's ticket, key log and board post (lb/game-post.js) are unchanged.
- pages/quiz-mode.js runs the quiz: the question large above the area (shell/prompt.njk, which now also holds the riddle, Morse code and mental math prompt moved out of typing-shell.njk), each answer judged on Space or Enter against every spelling the quiz accepts, a Space inside a longer answer typed as a space, answers given kept as typed words; Pass, Say it again, Esc and Tab; live right, missed and time (words and time for the chain).
- The bar carries each quiz's choices (test-bar.njk clusters from quizPages); every choice rewrites the address in place. The results card is the test's card, with the missed questions and their answers, or the chain.
- /modes/<quiz>/ (src/modes-quiz.njk) is a small noindex page that forwards to the new address with the choice kept, with a plain link where scripts are off. pages/quiz-page.js, its main.js mount and its CSS are gone.
- Gates: check-quizzes checks the forwarding page, the prompt part, the bar's choices and quiz-mode.js (F) and, in a browser, a Capitals run and Word chain on the practice page and every old address landing on its new one (H). calm measures /practice/?mode=capitals in place of /modes/capitals/; its ceiling is written with CALM_WRITE=1.

## Release 182: Endless runs in the typing test (2026-11-28)

The first of the More modes plan's releases (art/more-modes/plan.md on task/more-modes-board, approved by the owner on 24 November 2026: every mode "as close as possible to the container that is found on the home page").

- Endless runs are typed in the practice page's typing area, at /practice/?mode=<id> (sequences/seq-modes.js): pi, e, phi, sqrt2, count, primes, powers, fibonacci, roman, binary, hex, alphabet, phonetic, rows, pangram, periodic and countries, with `memory=1`, `back=1` and `rule=death` only where they differ from the start (decision 14). The periodic table is mode=periodic, so mode=elements stays the Element symbols quiz. The sequences, their boards and their bests keep their ids, so nothing posted or kept changes.
- pages/endless-mode.js draws the run in at most three lines of the typing font, the cursor's line second, the line above typed and the line below to come (nothing ahead from memory); digits in groups of ten, the gaps drawn as margins, never typed; only those lines in the page, so the 100,000 digits never weigh on it; the next chunk of digits loaded LOAD_AHEAD before the end, as before. The live numbers are how far and the time ("15 of 26" for a sprint). The rules, the replay that counts the card, the best under seqBestKey, the ghost (engine/pace-caret.js, told each character's place in the lines) and the board's post (lb/seq-post.js, Worker unchanged) are the old page's. practice-boot.js loads it only when such a mode is chosen and sets the engine aside meanwhile, so the engine's keystroke path is untouched.
- The bar: a new first button (shell/mode-pick.njk) names the run and opens the panel of every mode (src/_data/modePanel.js: the tests, then More modes' groups), each row one press; the run's one choice (Shown or From memory, Forward or Backward) follows; Options names the rule and holds Ghost of your best. Test rules (shell/test-rules.njk) shows an endless run Stop on error and Sudden death in place of the five levels. Every choice rewrites the address in place. The phone's pill says "Pi · Memory".
- The results card is the test's card: the reach (or a finished sprint's seconds) as the headline, then time, speed and corrections, the best line, the board's line with accounts, and Next test on Enter.
- /endless/ and /endless/?seq=<id> are a small noindex page that forwards to the new address with the rule kept, with a plain link where scripts are off (decision 15); /endless/ alone goes to More modes. pages/endless-run.js is gone. The Pi Day line, the boards' Start, the human sitemap, the privacy page's link and More modes' pi row point at the new addresses.
- Gates: check-sequences checks the addresses (E), the source (F) and, in a browser, the run on the practice page and every old address landing on its new one (H). calm measures /practice/?mode=pi in place of the two /endless/ pages; its ceiling is written with CALM_WRITE=1.

## Release 181: Steadier reading (2026-11-24)

- In the reader's one-paragraph view, the bar (Previous, the progress line, Next and the way back to the whole text) is fixed to the foot of the screen, as wide as the text's column and above a phone's tab bar, so it no longer moves with each paragraph's length (the owner's request). The text keeps room under its last line; the swipe note rises above the bar. check-read-mode checks the bar holds its place across a paragraph change.
- In Read on the practice page, the reader's More rises onto the line of the chapter's name (the owner's request), as it rises into the way back's line on the reader page; the title keeps clear of it, and check-read-mode checks the two share a line and More takes a press.

## Release 180: Face gear on every character (2026-11-24)

The owner found heart glasses on the second Depot board sitting below and beside the chimpanzee's eyes, and asked for every error like it to be found (24 November 2026: "check for errors like this where the glasses aren't even on the eyes").

- A piece on the face moved to another head by one offset (ANCHORS, release 142), which matches the far eye. The orangutans' and the chimpanzee's eyes sit about 17 units apart where the mark's sit 36, so the aviators, the round field glasses and the glowing eyes left their near lens or glow on the fur, 16 to 18 units off the near eye. An item can now carry its own drawing for a head (byWho), already in place, and lib/og/outfit.js uses it there in place of the move; every other head draws as before. art/depot/glasses.mjs draws a pair on a head's own two eyes (lensesOn: each lens on its eye, the near one scaled to it, the far one foreshortened, the far drawn first so the near covers it), and the glowing eyes do the same; scripts/depot-art.mjs writes them for the three heads drawn with their own eyes, after every other item, so no other drawing changed.
- Sideburns hung off the orangutans' faces as a dark patch on the hair and the cheek pads. They now fit the gorillas and the chimpanzee only (`fits`), and outfit.js leaves a face-and-body detail off a head it does not fit, as it does gear.
- scripts/check-depot-fit.mjs (npm run depot-fit, node with Chromium, no built site) places every eyes, ear, mouth, mustache, beard and sideburns item of the catalog on every head it fits, as outfit.js does, and measures it against the head's eyes, ear, mouth and face read from the picture code: lenses within 6 units of their eyes, ear pieces on the ear, mouth pieces at the mouth, a mustache over it, a beard below it, sideburns at least 85% on the head's own ink or paper. Before this release it found the 9 lens placements and the sideburns on the orangutan; now 88 placements of 15 items pass.

## Release 179: Fixes for reading and typing books (2026-11-24)

- The owner typed a book's paragraph alone from the reader, then pressed Type this page, and the page started from the top. A page with no spot of its own now starts at the first paragraph not yet typed when its leading paragraphs carry typed marks (practice-boot.js, typedLeadSpot), and keeps that as the page's spot so the next visit draws from it before the script loads. check-resume-spot section C2 types the first paragraph alone and opens its page.
- The reader's way back did nothing when pressed: the tools' row rises into its line, and the text's box (.reader, position:relative) rose with it and took the press. The way back's row now sits above it, lets presses through, and only its link takes one, so More at the right still opens. check-read-mode now presses both.
- Zen's band on a phone (release 172) was the body's ::before; on an iPhone the scrolled text, the title among it, drew over it. It is now an element of its own (.zen-band, added by reader.js) on its own layer, from 200px above the top of the screen (no gap opens when an iPhone shifts the page as it scrolls) to below the corner buttons. check-read-mode scrolls a poem in Zen at 390 px and finds the band at the top, middle and foot of its height.

## Release 178: Endless runs (2026-11-24)

The owner's endless runs (24 November 2026: pi with no errors left standing and a leaderboard; pi shown and from memory; the other constants, counting, sprints and sudden death; then the phonetic alphabet, Roman numerals, binary and hexadecimal, the keyboard's rows, the pangram, Pi Day and the ghost). Recorded in plans/boards.md, "Endless runs".
- One page, /endless/ (both builds), opened from a new Endless runs group on More modes. 24 runs in three groups (sequences/sequences.js): Numbers that never end (pi, e, the golden ratio, the square root of 2, each shown or from memory), Counting (count up, Roman numerals to 3,999, binary, hexadecimal, the primes shown or from memory, the powers of two, the Fibonacci numbers, the last two in BigInt), and Sprints (the alphabet and backward, the ICAO phonetic alphabet and backward, the keyboard's rows of the person's layout, the pangram, the periodic table's 118 elements, and ISO 3166-1's 249 names in alphabetical order).
- The rules, written once for the page, the Worker and the gate: stop on error as the practice page's "letter" setting has it (a wrong key painted in the cursor's place, the cursor held until the right key or Backspace), Backspace never undoing a right key, capitals, accents and curly quotes folded; End, Escape or the button ends a run, a minute with no key ends it, a sprint ends at its last item; sudden death ends on the first wrong key, keeping what came before. Time runs from the first key to the last right one.
- The digits: 100,000 places of each constant, made by scripts/build-digits.mjs (BigInt: Chudnovsky for pi, cross-checked against Machin; the sum of 1/k! for e; integer square roots for phi and the square root of 2), held to the published first 100 places and pi's six nines at 762, written in chunks of 10,000 to src/data/digits/ (about 100 KB a constant, 400 KB in all), and loaded by the page a chunk at a time, 1,500 places before the end of what is loaded. Shipping more is one line (DIGITS) and a run of the script.
- Bests in profile.sequenceBests (synced, merged by rank: more items, then the faster), with a ghost: when the best had typed each stretch of characters, at most 400 points. Ghost of your best is on unless turned off (preferences.seqGhost), drawn by the practice page's pace cursor (engine/pace-caret.js) fed the best's timeline.
- Boards, accounts builds only: migration 0068 (additive: seq_tickets, seq_entries, seq_near_end), workers/api/src/lb/sequences.ts. A ticket at the start, spent once, a day long; the Worker replays the keys (sequences/seq-check.js) against the same digits (imported from the same chunk files) and records only its own count, refusing a mismatch, an unfinished sprint (but the periodic table and the countries), fewer than 10 right keys, a speed over FLAG_WPM, or a machine's timing. 49 boards: each run and its sudden death, this week and all time, the keyboard's rows on QWERTY only, and Pi Day by UTC, a board a year kept afterward. Runs post themselves; first place sets off the fireworks. A run within a tenth of the digits shipped is recorded in seq_near_end (no account) and logged, so the owner knows to ship more. /leaderboards/endless/ shows each board; the leaderboards hub has an eighth group, Endless runs, with the Pi Day row on Pi Day.
- Pi Day on the home page: one hidden line under the test, shown by a line of script on March 14 of the visitor's own calendar.
- Guide: Endless runs (with the boards' part only with accounts); the hub's paragraph names eight groups.
## Release 177: Quiz modes and Word chain (2026-11-24)

The owner's four modes of 24 November 2026, on /modes/ (plans/boards.md, "Quiz modes"). Each has a page of its own, one template (`src/modes-quiz.njk`, paginated over `src/_data/quizPages.js`): /modes/capitals/, /modes/elements/, /modes/spelling-bee/ and /modes/word-chain/, run by `pages/quiz-page.js`. Not the practice page: an answer is typed into a box and judged whole, so other spellings can count. Like Riddles and Morse code, a prompt is shown and the answer stays hidden, with their assists: capitals, accents, punctuation, a leading "the" and "&" do not count (`puzzles/quizzes.js answerKey`).
- Capitals: `src/data/quiz/capitals.json`, the 193 UN members by ISO 3166-1 short name in common form, alpha-2 ids, one capital each (the seat of government where there are two, the other in `otherCapitals` with a note, and accepted), `countryAlso`/`capitalAlso` accepted. Both directions. Vatican City, Palestine, Taiwan and Kosovo are not in it (see plans/boards.md). Two other branches (task/flags, task/sequences) keep country lists of their own; the three should share one once merged.
- Element symbols: `src/data/quiz/elements.json`, all 118, American names (aluminum, cesium, sulfur), with aluminium, caesium and sulphur accepted. Both directions; a screen reader gets the symbol letter by letter. The site had no element data before (`engine/periodic.js` is the month's and year's challenges).
- Spelling bee: the device's own voice through `a11y/speech.js` (createSpeaker, loadVoices, pickVoice: the Spoken words voice, rate and volume, local voices only), as Dictation uses it. Common: English 1k, 4+ letters; harder: English 10k past rank 3,000, 7+ letters; hardest: English advanced. The word filter runs again, and a hand list of sound-alikes (`SOUNDALIKES`) is left out. Say it again (Shift+Enter). No voice: the page says so and Start is off.
- A quiz run is 10 or 20 questions, or 1 or 2 minutes; Pass (Ctrl+Enter), End (Esc). Results: right, time, accuracy (right of answered), the misses. A best per quiz, choice and length in `profile.puzzleBests` (`capitals:capital-q10:standard`), `{ right, of, ms, acc, at, score }`; `score` orders them and `sync/merge.js` now merges puzzleBests by `puzzleRank` (score, else wpm). Runs are not saved to stats.
- Word chain (`puzzles/chain.js`): the dictionary's headwords (`src/data/quiz/chain-words.json`, 22,620 words, made by `scripts/build-chain-words.mjs` from `src/data/dictionary/`, word filter applied), a first letter from START_LETTERS (each starts 500 words or more), no word twice, a minute with no key or End ends it; a word ending in x ends it too (none starts with x). Best: `chain:standard`, the longest.
- Word chain's board (accounts only): a new board `chain` in `games/game-boards.js` (check "chain", this week and all time, scored in words), on the game boards page and the hub. The page logs keys from the box's value (so any keyboard logs alike), takes a ticket at Start (its seed draws the letter; 3 seconds at most) and posts with `lb/game-post.js`. `game-check.js` replays the keys into words with `replayChain` against the same file, which the Worker imports. No migration: `game_tickets` and `game_entries` of 0064 hold it.
- /modes/ has four new groups; its calm ceilings were raised by hand for them (words and screens), and `modes-quiz` is a new calm page without ceilings yet (`CALM_WRITE=1`).
- Guide: four sections in More modes, Word chain under Game boards; privacy: a run of Word chain posts as a game's round does.
- Gates: `quizzes` (new, both builds). Tests: `workers/api/test/quizzes.test.ts`.
## Release 176: Camps (2026-11-24)

Camps (plans/guerrilla-theme.md, item 7), with accounts only. Recorded in plans/boards.md, "Camps".
- Friend groups are called camps everywhere a visitor reads them: the menu (Together: Camps, teams, classes, and families), page titles, buttons, help sheets, the guide, the privacy page, Field Post dispatches, notifications and the account service's answers. Pages moved to /camps/, /camps/race/, /camps/reading/, /camp-league/ and /camp-boss/; src/_redirects sends each old address there (301). Tables, routes, ids and slugs keep their names.
- A banner for each camp: the mark's bandana alone (lib/og/picture.js, bannerSvg) in the camp's color, ink and paper the theme's. The color is one of the eight free bandana colors (social/camps.js); the site picks one from the camp's id, and the maker chooses another under Banner.
- This week on each camp: time typed, runs and best run, added up over the members who count, nobody named. Each browser sends its week (time, runs, best counted run, Monday to Sunday); the account service keys it by its UTC Monday, as time typed always was. Members are listed by codename, no longer most time first.
- Count me in camp totals, on unless turned off, at the foot of Camps (opt_outs, camp_totals): off deletes the week's numbers and keeps none.
- Migration 0070 (additive): camp_colors and camp_week, also made on first use. GET /groups adds color, totals and counting; PUT /groups/time takes runs and best; new PUT /groups/:id/color and PUT /groups/counting. Tests: workers/api/test/camps.test.ts.
- Gate: camps (both builds). Gates that pinned the old words and addresses changed with them.
## Release 175: Balloon, Firecracker, Gravity, Ice, Sand and Ink stamp (2026-11-24)

The owner's requests of 24 November 2026: letters and words that float away like a balloon or go off like a firecracker, then Gravity, Ice, Sand and Ink stamp; and a choice to play an effect on each letter.
- engine/word-effects.js: six new Finished words effects, by the file's rules (nothing on the key, a copy in .tt-fx from the position cache, transform and opacity only, pools, the error color). Balloon: a soft body (::before) and a thin string (::after), swaying on the string's end as it rises 2.8 lines and fades over 1.3 s. Firecracker: the letters swell and vanish in a flash (.tt-fx__flash), with sparks in three of the theme's tokens (--accent, --warn, --good) that fly out and fall. Gravity: letters drop one after another, 45 ms apart, spinning. Ice: pale letters under a frost of fine lines (::before), then shards (.tt-fx__bit, clip-path) that fall. Sand: the copy gives way from its foot (scaleY from the top) while grains fall, the lowest first. Ink stamp: the copy lands (scale 1.35 to .93 to 1) over the word, with a smudge that fades; the word stays as typed, a mistake too.
- New pools: eight flashes and 32 bits beside the 16 sparks; words stay capped at four.
- Play on (`wordEffectOn`, "word" or "letter", Settings > Text and cursor > How the text looks, the row after Finished words): with Each letter the renderer hands each letter passed to finishLetter, which notes it for the next frame; letters have their own pool, capped at 24 (MAX_LIVE_LETTERS). A right letter ends as .tt-char--done; a wrong one is never finished. Backspace over a finished letter brings it back. Kept by presets and the settings file; Quick settings and the command line apply it at once.
- engine/sounds.js: playCrack and playThump, through the key sounds' theme and volume (silent with them off), at most one every 70 ms.
- Reduced motion: the five that clear fade, by word and by letter; Ink stamp leaves the word as typed rather than fading it, since that is where it ends. Forced colors: letters stay readable as words do.
- Settings preview plays the new effects and Play on. Guide, Settings > Text and cursor, describes them. Gate: check-word-effects covers the six, Play on (H), their pools and caps (D), reduced motion (E) and the key's cost with Firecracker on each letter (F). The anchors list and settings-pages before.json gain pref-wordEffectOn.
- Frame strips in art/word-fx-*.png.
## Release 174: Mental math (2026-11-24)

The owner's request of 24 November 2026: a mental math mode whose operations the person chooses, a problem shown and its answer typed.
- Mental math (`?mode=math&ops=add&ops=sub&size=1|2|3&neg=1&len=t30|t60|t120|n10|n20|n50`, `&pz=<seed>`), the sixth mode on /modes/, started from a plain GET form there (seven operation switches, size, numbers below zero, length). Defaults: addition and subtraction, two digits, no negatives, 60 seconds. `pages/modes-math.js` sets the form from `preferences.mentalMath` (the choices of the last run started from it, stamped and synced like any preference) and keeps a run from starting with no operation.
- `puzzles/math.js`, written fresh: a seeded draw (numbers.js `seeded`) of addition, subtraction, multiplication (d digits by d - 1, at least one, never 1), division (a product divided back, so answers are whole), squares, square roots of perfect squares, and percentages of round numbers (tens up to 100, tens from 100 to 1,000, hundreds from 1,000 to 10,000; whole answers). Without negatives, subtraction puts the larger first; with them, a third of the numbers in the four operations are negative. Shown with ×, ÷, the minus sign, ² and √; said in words for a screen reader ("17 times 6", "negative 3"). The text is the answers, one space between; a timed run draws 200 problems.
- One problem at a time (kinds.js `one`): the prompt shows the problem the cursor is in, labeled "Problem 3 of 10"; the status line says the next as it comes, to a screen reader only (visually hidden), since the prompt already shows it. The answers are hidden as a riddle's are; Show the answer (Ctrl+Enter) shows one. A timed run passes `timeLimitSec` to the engine, as a custom test limited by time does, and the timer bar fills with the time (typing-engine.js: `timed` for a mode on /modes/). The text keeps the three-line window rather than showing whole.
- The card's head, for this mode only (practice-boot.js): the large figure is problems right a minute ("problems a minute", in the speed's place and style), beside it the share of answers right ("answers right", in accuracy's place), and the typing speed and key accuracy as one small line under them (`#tt-math-typing`).
- The card: the choices, the problems right ("answered with no wrong key, and not shown") of those answered, the time, the problems missed with their answers (each said in words to a screen reader). A best for each set of choices and rules (`math:add.sub-2-p-t60:standard`) holds `ppm`, and is set by a run that answered every problem or ran until the clock stopped, with nothing shown. Sync merges mental math's bests by `ppm` (sync/merge.js `mergePuzzleBests`); the other modes' still by speed. No leaderboard.
- Answers do not go to the missed words (session-recorder.js).
- Achievements: Mental math: a first run, 25 runs, and 20 problems right a minute (`puzzle-math-*`, scripts/lib/achievement-ids.json "2026-11-24, mental math"). Every mode on More modes now asks for six; anyone who already holds it keeps it.
- Guide: More modes, Mental math (`#math-mode`); the section's opening says mental math's best is its own. Stats names the mode "Mental math"; search and the menu's keywords find it.
- Gates: `mental-math` (new: every operation's answers worked out again, whole division, sizes, negatives, seed, choices, scoring, the merge; in a browser the form, the choices kept, a run, the hidden next-problem line, the card's head, a wrong key, the clock, a phone's width); `achievements` (puzzle-all asks for six; thresholds for the three new ones).
## Release 173: Country flags (2026-11-24)

The owner, 22 November 2026: "For camp flags could we have country flags made and for sale?" (plans/guerrilla-theme.md, "Country flags"). Recorded in plans/boards.md, "Country flags".
- The list: `src/assets/js/engine/countries.js`, every code in ISO 3166-1 (249), each with its English short name in its common form and whether it takes "the". Nothing added to it and nothing left out, so the site decides nothing about which places count.
- The catalog: `scripts/depot-art.mjs` now writes a flag item for every code into `engine/depot-catalog.js` (id `flag-cc-<code>`, slot flag, group flag, Standard, no season, `country`), built from the list at load rather than written out, so the catalog grows by 0.6 KB, and the list (8.2 KB, 3.4 KB gzipped) loads where the catalog does. Sold every day at 50; `forSale`, `tradable` and the Trading Post's import, buy and swap take them as they take any Standard item.
- The drawings: flag-icons 7.6.0 (MIT), the 4:3 drawing of each listed code, copied by `scripts/vendor-flags.mjs` into `src/assets/vendor/flags-7.6.0/` (whitespace, ids and editor attributes taken out), with its LICENSE; THIRD-PARTY-NOTICES.md lists it. One file a flag (1.55 MB in all, 152 bytes to 175 KB each, the median 689 bytes), immutable for a year in src/_headers. A page loads only the flags it shows.
- On the picture: `lib/og/outfit.js` wears a country flag on the camp flag's pole, the flag's file as an `<image>` in the cloth's place, with the pole, halo, a faint fold and an ink edge drawn as the camp flags are. It shows from 96 px up, like the camp flags.
- The Depot: one row, Country flags (the count from the list), opens a sheet with a search box (accent- and case-blind) and the flags by letter, each row the flag, the name, the price and Buy or Owned; drawn on first opening, images lazy. The Buy dialog says "the flag of France". Country flags are not cards.
- Beside the codename (accounts): migration 0067 adds `users.flag`; PUT /me/flag takes a code or none (`social/codename-flag.ts`), refusing a flag the Trading Post's ledger does not hold once the account has one; withRanks stamps `flagCc` (`fromFlagCc`, `withFlagCc`) beside each codename it names, looked up apart from the ranks so a failure never costs them, and only while the ledger holds the flag. The browser sends the worn flag with the picture (`social/picture-account.js`, `tt:flag-sent`); `net/api.js` hands every answer to `social/name-flags.js`, and `rank-tag.js` puts a 16 by 12 flag after the codename, inline on its baseline, named for a screen reader. Show my flag beside my codename, in the Cache, starts on (`preferences.codenameFlag`).
- Words: the guide's GuerillaCoin section, the Depot's and the Cache's help, and the privacy page say a flag says nothing about where a person lives, and how to turn the flag beside the codename off. Gate: `npm run flags` (`scripts/check-flags.mjs`).
- Migration 0067 applies itself with the Worker's deploy on push; until it has, the site works and no codename shows a flag.
## Release 172: Clear corners in Zen, and a new footer line (2026-11-24)

- The footer's line is the owner's own: "GuerillaType is a free maximalist typing website that offers the tyranny of choice to all Comrades. Power to the typists!"
- Accuracy on the results card rounds down (util/number-look.js, shownAccuracy): the card showed 95% for 94.6% beside "accuracy was under 95%", which the owner read as a contradiction. Speeds still round to nearest.
- A ranked run's eyebrow and the daily run's picture are centered on the card's line; both had a max width and no auto margins.
- The longer footer line adds 11 words of interface to every page; calm's word ceilings rose by exactly that.
- Timer and live numbers strength at 100% now keeps them at full strength while typing. The quiet screen (family H, practice.css) dimmed #tt-live and the timer bar to 50% whenever <body> had no data-live-fade, and 100% set none, so a person who chose 100% got 50%, dimmer than 75%. A new preference, liveFadeChosen (false by default, true once liveFade is written by writePreference or changed through updateActive: Settings, Quick settings, the command line, a preset or a settings file; Reset puts it back), makes applyLiveLook and the first paint set data-live-fade for any chosen strength, 100 included. A person who never chose keeps the quiet half strength while typing, and Settings says so in a footnote under Live numbers.
- The leaderboards hub gives each leader a second line: speed, accuracy (rounded down, to a tenth) and the run's time, each kept whole, so the speed no longer wraps beside the codename. GET /lb/hub adds `acc` and `runMs` to a leader (`ms` stays the Time typed board's figure). The lead holds two lines' room from the first paint, so no row grows.
- Zen reading on a phone keeps a band at the top of the screen as tall as the corner buttons (sound and close), so the text never runs under them.
- The owner bought gear on a phone and the computer showed neither the item nor the new count. Once the Trading Post has started, the account service holds the coins, but each browser showed only its own last copy of the count, refreshed only on opening the Trading Post, and the item came across only by profile sync. The Depot and the Cache now ask the service on opening and on coming back into view, report this browser's new credits, and take the items it sold into the profile.
## Release 171: A switch for the Trading Post (2026-11-24)

- The Field Post's What can reach you has a Trading Post switch, on to begin with. Turned off, the account service makes no dispatch for an offer, a counter or a finished trade to that person, so no notification goes to their devices either; the trade itself is unchanged. Migration 0066 adds the column, on by default. Until now a trade's dispatch had no switch of its own, which broke the rule that every notification can be turned off.

## Release 170: The Trading Post (2026-11-24)

The owner's Trading Post (plans/guerrilla-theme.md, "The Trading Post"), with accounts only. Recorded in plans/boards.md, "The Trading Post".
- Ownership the account service checks: migration 0065 (additive, six tables: trade_purses, trade_holdings, trade_credits, trade_listings, trade_offers, and trade_log, written only by the Worker). An account's holdings start the first time it opens the Trading Post (POST /trade/start), from that browser's count as release 153 makes it (depot.bought, the ledger's mission ids, the drops), taken once; trade_purses records the import (imported_at, imported_coins, imported_items). Even then only Standard items are taken, never the beret, each mission at the table's reward, nothing after tomorrow or before 2025. After it, every credit (POST /trade/earn: once each, at the table's reward, only for a period still running the day before the import), every Depot purchase made signed in (POST /trade/buy) and every trade is checked against these tables.
- Listings: an item you own, past its 24-hour cooldown, for another item or 1 to 10,000 coins; everyone signed in sees it (the default) or friends only; 5 open at once; one listing of an item. A listing shows the item, its grade, what is wanted, and the trader's codename with rank (withRanks stamps rankNo beside `handle`).
- Offers, fixed and without chat: Take it as listed (traded at once: the listing is its trader's confirmation), or offer another item or coins; the trader takes it, counters once, or declines; a counter is taken or declined; an offerer may withdraw. 10 offers waiting at once a person.
- The swap (runSwap) is one D1 batch. Its first statement writes the trade's row with `ok`, the product of every check made again inside the batch (listing open, each side owning what it gives and not what it gets, the cooldown, the coins, the offer still standing), under CHECK (ok = 1); if anything changed, the batch rolls back whole. Items move by their row (an account holds one of each, so nothing is copied), purses are CHECK (coins >= 0), offers counting on either item end, and the listing closes.
- Field Post dispatches of a new kind, `trade` (offer, counter, done), naming the other trader; push group "Asks and friend requests", with words of their own and never the item or the coins.
- The site: /you/trading-post/ (accounts only) in Play's Supply group, on the shared parts: the large title, three tiles (coins, listings of 5, offers to you), quiet rows with the item's drawing, Slot and Grade filters, the shared sheet for a listing, an offer and a new listing, the shared confirmation for every trade, the empty state. Each finished trade comes into the profile as `depot.trades` (engine/depot.js: owned is each item's latest event, the ledger adds the trades' coins, the fold is a union by trade id), so the Cache, the Depot and the picture follow on every device. Signed in and started, the Depot shows the service's coins and buys through it. Without accounts nothing changes: the Depot, the Cache and wearing gear stay in the browser.
- Grades show as the four marks. No item has a Unique number yet (Unique runs are not sold or dropped), so numberText shows "14 of 250" only once one has.
- Guide: a Trading Post section (accounts only); privacy: what the service keeps and what others see; the Depot's help and the guide's "Who sees it" say a listed item is seen.
- Gates: `trading-post` (new; ACCOUNTS_ONLY), `menu-coverage` (+1 with accounts), `signin-button` (Play's links end with the Trading Post). Tests: workers/api/test/trading-post.test.ts.
## Release 169: Game boards (2026-11-24)

One leaderboard for each game and mode (22 boards: every mode of every game but Typing Race's Your best, whose ghost is each person's own), with this week and all time, and Ciphers' Daily today and all time. The fairness design is in plans/boards.md, "Game boards".
- The list: `games/game-boards.js`, shared by the Worker, the shell, the hub, the board page and the games page. A board's id is its mode's key in `src/_data/games.js`.
- Tickets: POST /lb/games/ticket gives a signed, single-use ticket with a seed (three hours, for pauses); with Post my runs to the boards off it gives none and says `posting: false`. Ciphers' Daily: one ticket a day for each account (`game_daily`).
- The shell (`games/shell.js`) keeps a log of the round (each key, Backspace, Enter and a mark as each dispatch or hole begins, with its game time and what the game said of it), and waits up to 3 seconds for the ticket in Ciphers and Typing Golf, which draw the round from `api.rand`. The round posts itself when it ends (`lb/game-post.js`), and `#gx-end-board` under the buttons says where it went, why it was refused, or that posting is off, with the switch's link; first place on the first window sets off `celebrateBest`.
- Checks (`games/game-check.js`): Ciphers replayed from the seed (`ciphers-rules.js replayCiphers`: lines, keys, given letters, marks within a frame of the 1.8 s pause, Sprint's 60 s, speed points from the log's times); Typing Golf's short course drawn from the seed and its strokes replayed (`golf-rules.js replayGolf`), the long course's nine holes sent and held to the course's shape; Typing Race's speed worked out from the right keys and refused unless a win over the ghost; the action games held to a score per right key (Catch 60, Defuse 45, Star Shooter and Skyline Guard 31, Boss Battle 20 plus its 3,300 win bonus and at most 5,820, Storm by its combo rule). Every board: the timing checks of a test's replay (`timingFlags`), at most 285 wpm of right keys, no longer than its ticket has existed or than a timed mode, ten right keys or more.
- The pools Ciphers and Typing Golf's short course draw from are built by `games/pools.js` from `src/data/proverbs.json`, for the page and the Worker alike (`cipherLines.js` and `golfHoles.js` call it; their output is byte for byte what it was).
- Worker: `src/lb/games.ts` (ticket, submit, GET /lb/games/:board?window=, GET /lb/games/hub), Remove my entries deletes the game entries, the sweep deletes expired tickets and old Daily days. Migration 0064 (additive: `game_tickets`, `game_entries`, `game_daily`; the Worker also makes them on first use). Tests: `test/game-boards.test.ts`.
- Pages: `/leaderboards/games/` (accounts only; Compete's Game boards row), the hub's Games group (`pages/leaderboards-games-hub.js`, one request of its own), the games page's places (`pages/games-places.js`). The guide's Game boards, the games section's line, the privacy page's Game boards and How long.
- Gates: `leaderboards-hub` (seven groups, the games' request), `menu-coverage` (Game boards under More boards, the total), `ciphers` (reads the pool's rules in `pools.js`); calm has the new page (`game-boards`) and needs its ceilings written.

## Release 168: The same large title on every page (2026-11-24)

check-apple's STILL list is empty: every page keeps its rules. Recorded in plans/boards.md, "The Apple way, the pages still to move".
- The large title (`ap-title`) on the titles the families drew: Learn's list head (`lc.head`: Lessons, Drills and each language's drills, Challenges), More modes, Your texts, Dictation, Endurance, a long run, Games, each game's first screen (partials/game-shell.njk), the Settings list, and with accounts Leaderboards, Ranked runs, Rating, Weekly leagues, Most improved, Weekly hour and an open duel (/d/). The heading is bold, as on Stats; nothing else moves.
- Settings' group pages: the way back and the group's name are now the page's large title, the h1 (its name for a screen reader still "<group> settings"). The first category's h2, which showed the name before, stays for a screen reader and for links and is hidden to the eye; while a sub-page is open its own title is the large one. The name is the large title's size (as Settings on the list), a step larger than the h2 was.
- Result tags in Settings: the 24 chips are quiet rows, each a 44 px button with a check at the right when the tag is offered (pages/settings-personal.js). The results card's own tags are unchanged.
- Classes renamed (rule B, no class ending in -card): `lesson-card`, `challenge-card` and `drill-card` are `lesson-row`, `challenge-row` and `drill-row` (they were rows already); `game-card` is `game-item` (a script's hook, the tiles unchanged); the one large card of Lessons, Challenges and Endurance, `next-card`, is `next-hero`, and Weekly hour's `hour-card` is `hour-hero`, as Compete's `cp-hero` (one featured thing, not a list of boxes). Nothing moves on screen.
- The reader (/read/) joins the test in check-apple's NO_TITLE: its page is the text, and the reader draws the text's title as the page's h1.
- Gates: `apple` (STILL empty, read in NO_TITLE); `settings-pages` reads the h1's text; `alignment` lines a group's title up by `#settings-group-title`; `social` and `settings-effects` press `.tag-row`; `catalog`, `course`, `custom-lesson-progress`, `lesson-resume`, `offline`, `games`, `skyline-guard`, `star-shooter`, `typing-golf`, `speed-units` and qa follow the renamed classes.

## Release 167: Ciphers (2026-11-24)

The owner's item 9 of plans/guerrilla-theme.md: "Ciphers. A game: a sentence arrives scrambled; typing the decoded letters reveals it." Recorded in plans/boards.md, "Ciphers", and notes/games-review.md. Both builds.
- The game: /practice/ciphers/ (games/ciphers.js, games/ciphers-rules.js) in the shared shell. A short sentence in a substitution cipher (a derangement of a to z, so no letter stands for itself), drawn as cells: the plain letter above, the cipher letter small under it. Some pairs are given; the person types the sentence's letters and spaces (punctuation is passed over), and a right key where a letter is hidden decodes it in every place it stands. A key under the sentence lists the pairs. A wrong key costs 5 points and moves nothing; Enter shows the hidden letter at the cursor for no points; "?" has the screen reader read the word at the cursor. Nothing locks.
- Modes: Classic (five dispatches, shortest first, 60% of the letters given down to 40%), Sprint (60 seconds, the clock stopped between dispatches), Daily (one dispatch, the line, key and given letters all from the UTC date; only the first round of the day on a device counts toward the best: `gt:ciphers-daily` in localStorage, through the shell's `counts`).
- Scoring: 10 a right key, 25 a letter decoded, minus 5 a wrong key (never below zero), and in Classic and Daily up to 100 for speed (2 fewer a second). bestCount and totalCaught are dispatches decoded. The end card lists each dispatch decoded with its time, wrong keys and points.
- The lines (src/_data/cipherLines.js): 120 of Preston's proverbs (src/data/proverbs.json) and 30 lines written for the game, each typeable on any keyboard, with ten letters or more and no word over twelve, all through the word filter at the owner's request.
- Ciphers is the newest game on /games/ (it takes `newest` from Skyline Guard, so "The newest game" stays true), a row of Play's More games, not one of its large places. Achievements: Quick decoder, Fifty dispatches and Every channel, in a group of their own; Every game and Every mode of every game now count it.
- No leaderboard: the games have no boards in the account service. Next, with the boards.
- Gates: `ciphers` (new, both builds), `games` (eight cards, Ciphers' three modes played), `achievements`, `apple` (the page is in family A with the other games), `desk` (the planner's drafts name the games). Calm, not yet measured: /practice/ciphers/ needs its first ceilings (CALM_WRITE=1); /games/ and /guide/ rise by the new card and section.
## Release 166: The modifiers that are on, as a list; the test's sheets and the owner's desk in the shared frame (2026-11-24)

The end of plans/apple-sitewide.md, "Every page": the typing test's last two rules and the owner's desk, which came last. Recorded in plans/boards.md, "The Apple way, the last pages".
- The modifiers that are on (the Modifiers dialog and Settings' Modifiers, partials/mods-picker.njk, pages/mods-picker.js): quiet rows under "On", each the name and Turn off, a 44 px button named "Turn off <name>"; a press turns it off and saves, and the focus goes to the row in its place, the one before, or the search. The chips and their CSS are gone.
- The mode sheet, Test rules, Modifiers and Search quotes carry the shared sheet's classes (sheet and its parts; dialog and its parts) beside their old names, which scripts and gates select. Nothing moves on screen.
- The owner's desk, accounts only and never public: the large title, the places as quiet rows (a sidebar on a computer), the filters as segmented switches, the figures of Stats and of a post as tiles, statuses as plain words, section titles in the grouped list's style. No public line, since the desk is not public.
- Copy: the guide's Modifiers section (Turn off, in place of "press a chip"); What's new, "The modifiers that are on, as a list".
- Gates: `apple` takes home, practice and desk off STILL and no longer accepts the mode-sheet and rules-dialog names alone; `modifiers` P2 reads the rows; `desk` A holds the title, rows, switches and tiles.

## Release 165: Post my runs to the boards (2026-11-24)

The owner, 23 November 2026: every feature starts on, including what shows a person to others, and each can be turned off. Since release 149 ranked and qualifying runs post themselves, and quote runs since "Quote runs post themselves", but there was no switch to stop it, only Remove my entries afterward, and the privacy page's "each part has its own switch" was untrue for the boards. Recorded in plans/boards.md, "Post my runs to the boards". Accounts build only.
- The switch: Post my runs to the boards, on You → Account (`#post-runs`) and in the leaderboards page's More, above Remove my entries (pages/post-runs-switch.js). On by default. The account service keeps a turn-off in `opt_outs` (what = `boards`, migration 0063's table), so there is no migration. GET and PUT /lb/posting { on } (workers/api/src/lb/posting.ts).
- The service: POST /lb/submit refuses every run from an account with it off (200, accepted: false, reason `posting_off`), before the ticket is read, so the ticket stays unspent and nothing is recorded (no entry, rating, Most improved, time typed, Skill, rival, team, group league or boss). POST /lb/ticket still answers a ranked board, with `posting: false`; the weekly hour's ticket is refused (403 `posting_off`) before its one start a week is spent.
- No press with it off: off means off. Remove my entries is unchanged.
- The browser keeps a copy by account (`gt:lb-post`, lb/posting.js; nothing stored is on), set by the switch, by each ticket's answer and by a `posting_off` refusal. A card that finds it off asks GET /lb/posting once a page, so a switch turned on elsewhere is heard.
- A ranked run, off: typed as before; the card's line is "Not posted: posting to the boards is off. Turn it on", linking to the switch, and nothing is sent. The weekly hour shows a panel with Turn on posting instead of starting. A quote run the board would take: the same line under the buttons. A qualifying run: no ticket is asked, so every main-page test is an ordinary one and its card says nothing of a board.
- Copy: the privacy page (the first section's summary and its list of switches, Leaderboards, Turn off what others see), the guide (Ranked runs, How ranking works, the weekly hour, and Quotes), Account's help sheet. What's new: "A switch for posting to the boards".
- Gates: `share-copy` follows the privacy page. Worker tests: test/lb-posting.test.ts.

## Release 164: Quote runs post themselves (2026-11-24)

The owner, 23 November 2026: "Any qualifying run should be automatically posted." Release 149 left a quote's own board (release 37) on Submit, since posting every quote typed would have made practice public by default; release 152 made every feature start on. Recorded in plans/boards.md, "Quote runs post themselves". Accounts build only.
- Signed in, a quote run its board would take (a quote with a board, default settings, not stopped, passing the browser's preflight) posts itself as soon as the card is drawn and the service has answered for the quote's board (lb/quote-board.js). A line under the card's buttons reads "Posting to the quote's board…", then "Posted to the quote's board: 1st of all time.", "Posted to the quote's board. Your best of all time is still faster: 85 wpm, 12th.", or "Not posted: …" with the reason. Offline, too many requests and no answer as for a ranked run. Each run is sent once per page. A run the board would not take is not sent and nothing is said. Submit, its third place on the card and its row in More are gone; See the board stays in More.
- Checked as Submit's run was: the Worker builds the quote's text from the board id, replays the keystrokes, refuses any verifier flag and compares the claimed numbers. No ticket, so still no too_quick, no boss damage and no time typed. The Worker is unchanged.
- First place on a quote's board sets off celebrateBest (fx/best-fireworks.js), under its rules, as release 158 does.
- No per-person switch for posting exists, so none was added.
- Copy: the guide (How ranking works, and a line in Quotes, idioms, parables, and poems), the privacy page (the first section's summary and Leaderboards). What's new: "Quote runs post themselves".
- Gates: `leaderboards` (R) drives a quote run that posts itself once, with no Submit, and reads its line; `share-copy` follows the privacy page.
## Release 163: A quiet screen while you type, and the Field Post as a mail list (2026-11-23)

The Apple way on every page, family H (the board's artboards 41 to 43, H1 to H3, approved by the owner on 23 November 2026, with the answer for while you type: the timer stays faint, at half strength, and everything else fades). Recorded in plans/boards.md, "The Apple way, family H".
- While you type: the quiet header of release 80 extended rather than doubled; its rules moved from components/test-bar.css to pages/practice.css ("While you type"). From the first key until the run ends or is paused, the timer and live numbers are at half strength (a strength chosen in Settings wins; full in forced colors), and the header, the mode bar, the run's own buttons, the text's own buttons, the caption, the shared-test line, the key hints, the announcement and the footer fade. From 768 px they fade out (opacity 0, no clicks), as the header and the bar did; a mouse move, focus in the header or the bar, Pause and the run's end bring them back, and a faded control that takes focus comes back by itself. Under 768 px the header goes faint (0.12, the board's H1) and stays pressable; a press on it brings it back (nav.js). Opacity only, so nothing moves; no transitions with reduced motion.
- The Field Post, with accounts: a plain mail list on the page's paper. Each row is a button: the unread dot, who it is from (rank and codename, with the insignia, or GuerillaType, Someone, Field report), a quiet time at the right (the time today, Yesterday, the weekday, then the date), and the subject under them, whole. Unread rows have the sender in bold. A press opens the dispatch under the row: the picture, the state and day, the welcome's or the report's words, and every action it had. `.inbox__line` keeps the dispatch's whole sentence for screen readers and the gates.
- Motion: sheets rise and toasts slide as before, the count-up stays; Back to top, the reader's page turns and a day on Stats no longer scroll smoothly when reduced motion is asked for (a script's `behavior: "smooth"` ignored the CSS rule).
- Copy: the guide's practice and phone sections; What's new: "A quiet screen while you type".
- Gates: `quiet-header` (H.1 the phone's faint header and half-strength timer; H.3 the run's buttons, key hints and footer fade, the timer at half; H.4 the run's buttons return with the header, and Pause brings everything back), `bottom-bar` (F: the header faint on a phone), `inbox` (M: the mail row, and rows opened before their actions are pressed), and `add-friend`, `group-race`, `missions` and `suggest-handicap` open a row before pressing its action. `apple`: /you/inbox/ is off STILL; the test needs no large title (NO_TITLE), but home and practice stay on the list for the modifiers' chips and two old dialog frames.
## Release 162: The site's own pages, made simpler (2026-11-23)

The Apple way on every page, family G (the board's artboards 36 to 40, G1 to G5, approved by the owner on 23 November 2026; plans/guerrilla-theme.md, item 17, for search). Recorded in plans/boards.md, "The Apple way, family G". Nothing was removed from any page.
- The Assembly (/board/): the large title; the four boards (Everything, Ideas, Problems, To type) as the shared segmented switch under it, which sets the sheet's Board filter, so the two always agree (hidden without a script); one quiet line at the foot, "A post never shows who sent it. Add yours from the Dead Drop." A post: the large title, and its status, board and labels as one quiet line of words in place of boxed tags. The vote: the large title and a way back to the Assembly.
- The Wire (/changelog/): the newest entry first and large, on the one tinted surface; the rest at a reading measure (42rem); New, Better and Fixed as a bold word with a colon, and the labels as a quiet line of words, in place of boxed tags. Search and Filters reach every entry, the first included.
- Search (/search/): a larger field (56 px); quick links under it while it is empty (Start typing, Today, Lessons, The Library, Your stats, Settings) and one line that names what search finds and points to Terrain; the results grouped by kind as before, each group's small title over rows with hairlines, two groups to a row from 900 px.
- A shared run (/r/): no tinted box; who typed it centered; the speed very large and centered; raw, accuracy and consistency in a row (the second copy of the speed among the four numbers is not drawn); the actions as two buttons of the same size.
- Long text (privacy, terms, the license, the Field Manual, Why contribute, Terrain, the note after sending): the large title; prose at a 40rem measure; section headings in the sans, without the rule above each. The contents list stays where it was.
- The reviews and the thanks wall: each note its words and a quiet line under it, with hairlines between notes (`wall-note`, in place of `review-card` and `thanks-card`).
- Not found, an ended short link, Reset the stored site and Offline: the title bold, in an `ap-head`, with one larger button. The 404 numeral stays at its display size.
- Battle Plans, the Dead Drop, Strength in Numbers (its period switch marked `ap-seg`), a shared collection and a progress link: the large title.
- Links: the guide's four links that named a Settings path with an arrow now name the place in words, and Terrain names the drill "A → Z" as "A to Z" in its link.
- Styles: a new page partial, `pages/site-pages.css`, in the walls, article and not-found bundles and a new `site` bundle (privacy, terms, Terrain, Why contribute and /r/, which had none).
- Gates: check-apple's STILL list drops family G but for your public page and the public profile (item 15, which waits for its own board). check-messages reads a published review as `.wall-note`.
## Release 161: You and your groups, made simpler (2026-11-23)

The Apple way on every page, family F (the board's artboards 32 to 35, F1 to F4, approved by the owner on 23 November 2026, with answer 5: You shows two large numbers, speed and streak; accuracy stays on Stats). Recorded in plans/boards.md, "The Apple way, family F". Nothing was removed from any page.
- You's page (/menu/you/, both builds): the head is centered: your picture at 120 px with its rank's patch (and any gear, which shows from 96 px), the codename bold under it, the level and streak line, your rank, then two large-number tiles, Average speed (the counted runs of the last 30 days, as Stats' first tile counts them, worked out in pages/you-head.js so the page does not load the catalog) and Streak. The tiles show once the profile has a run; their room is held before the first paint (`tt:you-head` is now "2" for a head with its numbers). The rows under it are as they were.
- Groups (accounts): each group's name in large type, "5 people. Time typed this week, most first." (counted from the members, who are now sorted most first in the browser too), two equal buttons (Start a race for the group's maker, Group race for everyone else, then Reading together), the members under This week, then the rest as quiet rows. The maker keeps the Group race row. Bracket and Relay gained the chevron their rows lacked.
- Friends (accounts): a friend request is the person on one line, then Decline and Accept as two equal 44 px buttons, the safe one first (answer 6).
- A public profile (/u/, accounts; plans/guerrilla-theme.md, item 15): the picture 120 px, the codename bold, Best speed and Streak as two large tiles, Achievements and XP as quiet rows; a badge is a plain word, not a pill. The header is `ap-head`, and the article's class is `u-whole` (it was `u-card`, which check-apple's B rule reads as a boxed list).
- The Cache (both builds): the slot filter is one quiet row, Show, holding a list (`[data-cache-slot]`), in place of a row of chips; there can be nine choices.
- Large titles (`ap-title`) on a class, a family, joining either, the invite page (/f/), Group race, Reading together and Highlights and notes.
- Gates: `apple` drops family F's pages from STILL, with Your public page and a public profile from G; `add-friend` reads Decline then Accept; `group-race` counts the pair's buttons with the rows; `depot` picks a slot from the list.

## Release 160: Simpler sheets, dialogs and notes (2026-11-23)

The small parts on every page, from the board's artboards B1 to B6, approved on 23 November 2026.

- One frame for every sheet and dialog: the grip on a phone, the title large and bold, Close a round 44 px button beside it (dialog.css, sheet.css, the Sections sheet, the share sheet, the information sheets, the leaderboards' report).
- The information sheet (B1): Close moved from the foot to the head row, beside the title; More in the Field Manual is a plain link.
- Confirmations (B2): in the middle at every width, Cancel first, the action dark (util/modal.js and apple.confirm); no cross of their own.
- Filter sheets (B3): the sort and the filters are quiet rows with the choice at the right; Clear filters and Show are two equal buttons.
- The test's sheet on a phone (B4): it rises from the bottom from 800 px of height, the modes and lengths are segmented switches, the options rows, and Done closes it. Under 800 px of height it still covers the screen, so nothing in it scrolls, a pin included.
- Empty states (B5): the list pages' no-match, Your collections, Pinned, the Cache and Highlights use the empty-state part, one line and one action.
- The toast (B6): a dark bar with Lucide's circle-check or circle-alert. Undo now follows an unpin (anywhere), a removal from a collection (while filling it, or on Your collections), taking a text off the lessons page and Clear recent.
## Release 159: The Library's lists and pieces, made simpler (2026-11-23)

The Apple way on every page, family C (the board's artboards 23 to 25, C1 to C3, approved by the owner on 23 November 2026). Recorded in plans/boards.md, "The Apple way, family C". Nothing is removed from any page.
- Every kind's list (short stories, speeches, plays, poetry, songs, rhymes, tongue twisters, quotes, idioms, parables, facts, self-talk, word lists, first and last lines, a shelf): the shared large title (`apple.title`, `lc-head ap-kind`) with the way back to the Library and a lede whose count is computed; the wide column of the Library's front from 1024 px.
- A front under the search (partials/kind-front.njk, src/_data/kindFronts.js): a shelf of covers for short stories (under 2,500 words), plays (scenes) and parables (under 600 characters, the Aesop pictures kept whole), each with See all to the list filtered; one featured piece with Start typing and Read for speeches, poetry, songs and rhymes; then the list under its own heading. It steps aside while a search or a filter is on (pages/kind-front.js). A shelf's page shows the shelf's covers from the Library's front.
- A poem's, an idiom's and a parable's page: `ap-head`, the kind over the title, the title in the book page's size; Type this is Start typing, beside Read as `ap-pair`; Your typing moved up under the buttons, before Previous and Next.
- A story's, a speech's and a play's page names its kind over the title (Short story, Speech, Scene, Play).
- Today, Shelves and Wikipedia: the large title, the way back and a lede; Today's and Shelves' rows are `ap-rows`. A word list's page: `ap-title`. This season's book (accounts): `ap-title`, Type chapter N and Read as two equal buttons.
- Word lists: the rows' class `wordlist-card` is `wordlist-row` (check-apple, rule B; qa.mjs).
- Gates: check-apple's STILL loses family C but the reader. What's new: "The Library's lists and pieces, the Apple way".
## Release 158: Fireworks for first place (2026-11-23)

- The owner, 23 November 2026: "if a user gets first on the leaderboard fireworks should go off on the results screen". When a ranked or qualifying run's answer places it first on its board (the run improved the person's place and it is 1st), pages/ranked-run.js calls fx/best-fireworks.js's celebrateBest once, under its rules: never with reduced motion, never with Fireworks on a new best turned off, never under automation unless a gate asks.

- The owner's phone: "Another ranked run" ran out of its half of the results card's row. It now reads "Next run" at every width (its name for a screen reader, "Next run, a new ranked run", starts with the words it shows), every main button's label ends in an ellipsis before it would overflow, and the ranked lines over the card (its eyebrow and verdict) are centered on the card's line: the owner's screenshot showed them left of center on a computer (components/results-card.css).
## Releases 151 to 157, merged: what the release run found (2026-11-23)

- Privacy: the first section held the "Signed out, nothing leaves your device" promise twice, once as it stood before release 152 and once after, each missing the other's change. One sentence now, with a ranked run posted as soon as it ends (release 149) and Count passages on unless turned off (release 152).
- Settings on a computer: the sidebar and the group beside it are no wider than the two together (17.5rem, the gap and 42rem), so the pair is centered on the page's axis instead of leaving a strip of empty column on the right.
- The Supply Depot: each coin drawn on the page has its own gradient and clip ids (the purse's, the template's and every card's copy), so no id is on the page twice.
- global.css is back under its 42 KB budget: the live keyboard, hands and ticker (pages/live-aids.css) and the typing keyboard on a phone (pages/virtual-keyboard.css) moved to the bundles of the pages that draw them (practice and the games).
- Gates brought to the releases' decisions: the default picture is sent like a chosen one (xp, public-profile, account-card, leaderboards, social, share-page, short-links, push); a public page and Suggestions from friends start on (social, suggest-handicap); a phone's header has your picture in Settings' place (search); Play's panel has the Supply group (signin-button); Settings on a computer has the sidebar and no way back on a group's page (settings-page, settings-pages, overlay-panels, alignment); Stats prints fourteen views (contents); the footer's directory is taller than a screen of rows (mode-pages); Learn's and the Library's pre-paint readers of tt:profiles are on the list (profile-null). Pins brought to sentences changed before these releases: codename for handle (classes) and the Field Post's dispatch (shared-achievements). Timing fixes where a gate read before the page had drawn (social, bottom-bar, classes, push, popular-passages, suggest-handicap, book-stats, overlay-panels' run typed under the 285 wpm flag).
- Budgets: a book page may be 220 KB (was 200 KB): the releases added about 9 KB to every book page, which took poetry-bierce, with 929 chapters, to 211 KB.

## Release 157: Compete, the Apple way (2026-11-23)

The Apple way on every page, family E (the board's artboards 29 to 31, E1 to E3, approved by the owner on 23 November 2026, with the answer for the large card: your best place this week, its board named under it). Recorded in plans/boards.md, "The Apple way, family E". Compete exists only with accounts, so the build without them is unchanged.
- /leaderboards/: the title bold; signed in, a large card first (`#lb-you`, `.cp-hero`): your picture, your rank and codename, "Your best place this week", the place in very large type, the board and your speed under it, and Open the board; with no place this week, "None yet" and Start a ranked run. Its room is held before the first paint by `html[data-signed-in]`, so no row moves. The reset tiles of release 104 stay, softer. The boards are quiet rows on the page's paper with hairlines, in two columns on a computer as before: the board's three columns were drawn for rows of a name and a speed, and the hub's rows also carry the leader's rank and codename, the count and your place, which in three columns ran to three lines and made the page taller. On a computer, signed in, the card stands at the right of the language and the tiles.
- A board: its name is the large title (the page's h1 stays for screen readers); your own place moved from a sticky row under the list to a card above it, with your picture, the place as an ordinal in large type, the gap to the next place and your speed. Time typed and Skill the same.
- Ranked runs: signed in, a large card for today's text (Daily 50 words), its reset and, signed in, your best on it today; the Daily's row stays. Rating: your rating large, its tier under it, the rest as rows. Weekly leagues: your league large, the week and its reset over it, your place under it. Most improved: your gain large, your place under it, the rows inside the card. Weekly hour: its card in the new style, the clock larger. Your rival: the rival's codename, then the two speeds of the week side by side, large; Practiced today and Change since last week as rows. Open duels: the title bold, Share and Copy equal.
- One shared card, `.cp-hero` in pages/profile.css, which every Compete page's bundle carries.
- Copy: the guide's leaderboards section (your own place first; your best place this week above the boards). What's new: "Compete, the Apple way".
- Gates: `leaderboards` checks your own place is first above the board, as an ordinal; `leaderboards-hub` checks the card signed in (and its absence signed out); `time-skill-boards` reads your own row in its new order (You, then the place).

## Release 156: Learn's pages, the Apple way (2026-11-23)

The board "The Apple Way, Site-Wide", artboards D1 to D3 (Lessons and Drills on a phone, Lessons on a computer), approved by the owner on 23 November 2026 with the answer for lessons: one large Next lesson card, then the first five stages, with "All 28 stages" for the rest. Recorded in plans/boards.md, "The Apple way, family D".
- /lessons/: a large card for the next lesson (the first in course order this browser's profile has not passed, as the menu's Next lesson finds it), with its number, its stage, how many of the stage's lessons are passed, a thin progress line and Start; with nothing passed it says Start here and opens lesson 1, with everything passed it offers Training. The course follows as a path of its stages, each with its lessons or how many are passed, the stage of the next lesson ringed; the first five show and a disclosure, "All N stages", holds the rest. A stage opens `?stage=sN#every-lesson`, the list filtered to it. An inline script under the path reads the profile from storage and writes the card and the path before the page is drawn (the course's ids and names are in the page, about 12 KB), so nothing moves. Under them, "Every lesson": the search, Filters and the 500 rows as before. Drills is a plain link beside the card. From 1024 px the page takes the Library's wider column (--col-book), the card and the path side by side. Course and Training, the line for beginners and the Latin-keyboard sentence are unchanged.
- /challenges/: today's challenge first, as the same large card, the whole of it its link; this week's, the month's and the year's follow as plain rows (glist--plain, no chevrons), then "Every ladder" over the search and the ladders, which used to come first.
- /endurance/: the stamina plan as a large card (its step, its line, its marks, Start), then Intervals, Tempo run and the lengths as before.
- /modes/: each mode a large plain link with its count, on the page's paper; Morse code's form unchanged.
- /drills/ and each language's page: one line under the title; Suggest a drill is a plain link in a line, not a box with an arrow.
- The titles of Learn's pages (lessons, drills, challenges, modes, your texts, dictation, endurance, a long run) are bold, and 46 px on a computer for lessons, drills and challenges.
- The styles are a new page partial, pages/learn.css, in the bundles of lessons, drills, challenges, custom and the tools (More modes takes the "all" bundle). The tour's lessons step points at the card.
- Guide: Lessons, Challenges and Endurance say how the pages open. What's new: "Lessons opens on your next lesson".

## Release 155: Settings on a computer, Games, and the footer, the Apple way (2026-11-23)

The board "The Apple Way, Site-Wide", artboards 6 to 8 and A1 to A3, approved by the owner on 23 November 2026 with the answer that the footer on a phone has its five groups as rows that open in place, the current section's open (plans/apple-sitewide.md, phases 6 to 8; plans/boards.md, "The Apple way, family A").
- Settings on a computer: from 1024 px a group's page has a sidebar of every group with its value (partials/settings/sidebar.njk), the open group marked, and Find a setting above, which sends its words to /settings/?q= (pages/settings-find.js reads them). The build writes #settings-state into each group's page as into /settings/ (eleventy.config.js), and pages/settings-changed.js (mountSideList) paints the values and repaints them on a change. The way back shows on a computer only on a sub-page. Phones and tablets are as they were (release 130).
- Games: the newest game (`newest` in src/_data/games.js, Skyline Guard) large in the filled button's colors, with Play and its best; every other game a tile with its best in any mode ("Your best: 1,234 points", a race's in the speed unit, or "Not played yet"); every mode still a link, with its best. Play a random game moved beside the information button.
- The footer is a directory (navigation.directory): Practice, Learn, Library, Play (Play and Compete with accounts) and The site, which is every link the footer had. Each link but The site's is looked up in the menus by its address, so the build fails on a link the menus lost. Five columns from 768 px; on a phone, rows with a chevron that open in place, the page's section's group open, every group open without scripts. One closing line, "GuerillaType is free. Every part of it, for everyone.", with the people-online count at its right on the home page. The home page still hides the footer while the test shows.
- Copy: the guide (Settings, Games, and the phone's menus and footer). What's new: release-apple-a.
- Gates: `games`, `skyline-guard`, `star-shooter` and `typing-golf` read the modes as `.game-mode` links and the new page; `menu-coverage` holds the directory; `online` places the count by the closing line; `bottom-bar` reads the closing line as the footer's last.

## Release 154: Stats per work (2026-11-23)

The owner, 23 November 2026: "Should be able to track accuracy, wpm and other stats per book/work as well", and every kind of work, not books alone (plans/boards.md, "Stats per book").
- Totals per work (engine/work-stats.js): `p.works` (runs, ms, characters, mistakes, speed and accuracy sums times ten, best, first and last day as 20261123) and `p.workCh` (the same per chapter of a book or an article) are additive families in sync/merge.js (`min` added for the first day), so each device uploads its own part; `p.worksPast` is the backfill, taken once from the runs kept (storage.js on load, the recorder before a run joins, makeRoom before it trims), folded by more runs. A run counted live is marked `wk: 1` so no backfill counts it again. Keys: book:<slug> (books, stories, speeches, plays; first and last lines and dialogue passages count toward their book), wiki:, song:, rhyme:, twister:, selftalk:, fact:, quote:, idiom:, poem:, parable:. Never a text of your own. Caps in limits.js: 150 books and articles, 300 short pieces, 1,000 chapters, oldest last day first.
- A dialogue run now records its book and chapter (`workSlug`, `workCh` in the link record).
- Your typing at the foot of a book's, story's, speech's, play's, poem's, fable's and idiom's page (partials/work/your-typing.njk, pages/work-typing.js): four large numbers and speed by chapter. Stats: By work under Records (stats/works-view.js), names read from the site's files, sorted and narrowed by kind. The bar chart moved to stats/line-chart.js.
- Guide (Stats, Library), privacy (what sync stores), gate check-book-stats (both builds); check-sync-merge, check-stats-reports and check-contents pin the new report and the blob's families.

## Release 153: GuerillaCoin and the Supply Depot (2026-11-23)

Plans/guerrilla-theme.md, items 5 and 6 and "Outfitting, kits and holidays" (the owner, 22 November 2026), with the details decided in the owner's absence (plans/boards.md, "GuerillaCoin and the Supply Depot"). No account service change: everything is worked out in the browser from the profile, which sync already carries.
- GuerillaCoin (`engine/depot.js`, pure): earned, never bought; no coin is ever sold and the site takes no payments. The balance is computed, never stored: the rewards of every mission and campaign done (daily 10, weekly 50, monthly 200, annual 1,000, campaign 100), each once by its id from `engine/missions.js`, counted again from the profile's runs and days, plus supply drops, less the price of every item bought, never below zero. Mission ids seen done are kept in `profile.depot.banked` (a set of ids, rewards always from the table), so the 1,000-run cap never takes coins back. `profile.depot` (bought, banked, drops) folds across devices as a union (`sync/merge.js`, `mergeDepot`). Not tamper-proof by design: a ledger the account service checks comes with the Trading Post.
- Supply drops (`fx/supply-drop.js`): the day's first good run (a personal best, or at least the usual speed at 96% or better, 100 characters or more) brings 5 to 25 coins, a hash of the run itself, so a reload changes nothing. A crate line on the results card, opened with anime.js after the card shows; drawn open at once with reduced motion.
- The Supply Depot (`/you/depot/`, both builds, in Play's new group Supply with the Cache, beside Missions, the owner's wish of 23 November 2026; Your picture has a Gear row to the Cache): the balance, then the Standard gear on sale today by slot, each card drawn on your own character, with its grade mark, price (Standard 50) and Buy with a confirming dialog. Holiday gear only in its season (Thanksgiving week now). Rare, Unique and Revolutionary items are drawn but not sold; the beret never.
- The Cache (`/you/cache/`): what you own, filtered by slot, each a toggle that wears it; at most four pieces of gear plus frame, bandana and patch; face-and-body details never count. Kits: up to six saved outfits (`preferences.outfit`, `preferences.kits`).
- Drawings: `scripts/depot-art.mjs` writes `lib/og/depot-art.js` (72 items from art/depot/draw.mjs, ink and paper as the theme's) and `src/assets/js/engine/depot-catalog.js`; `lib/og/outfit.js` draws a picture wearing them on every character. Your own picture wears its gear in the header, You's head and row, Your picture and the Cache; gear shows from 96 px, the frame, bandana, face paint and face-and-body details at every size. Gear stays local to your profile this release: no picture id carries it.
- Guide: The Supply Depot, after Missions. Gate: `depot` (new, both builds).
## Release 152 (part): the Apple way's shared parts (2026-11-23)

The owner, 23 November 2026: "Get this design work done ASAP." The first step of plans/apple-sitewide.md, "Every page": one set of parts for every page, so each family of pages builds from the same pieces (plans/boards.md, "The Apple way: shared parts"; notes/apple-parts.md).
- The parts: `partials/apple.njk` (the large title, quiet rows, large-number tiles, the segmented switch, two equal buttons, plain links in titled groups, the sheet, a confirmation and the empty state), the shelf of `partials/shelf.njk`, and one stylesheet, `pages/apple.css`, in every page bundle. The rules that were Stats', the Library's and a book page's own moved there, so each has one source.
- Stats, the Library's front, the menu pages, Missions, the You pages' titles and Authors use them. The titles of the Library, You's pages, Missions and Authors are now bold, as Stats' is; nothing else looks different.
- `npm run apple` (scripts/check-apple.mjs, both builds) lists every kind of page against five rules (the large title, no chips, no boxed lists, the one sheet, no arrows in links), and with a browser checks sideways scroll and 44 px targets on the pages that have moved. Its list of pages still to move starts at 69 of 82 without accounts.

## Release 152: Everything on by default (2026-11-23)

The owner, 23 November 2026: "turn on all notifications and all features as default and then let people turn them off as they wish", and, asked about the rule "Nothing is public by default", "Turn those on too". The inventory, each switch's old and new default and where it is kept, is `notes/defaults.md`. Unset means the new default; nothing stored is rewritten.
- The profile: Summary in words starts on. A profile made before holds the old default without having chosen it, so `profiles.js` reads a preference with no stamp in `preferencesAt` as the new default (`ON_BY_DEFAULT`, `withNewDefaults`, in readProfiles). The daily goal and Teasing remarks stay off: each adds a line to the results card, which then no longer fits a phone's first screen (check-results-card). Count passages (accounts build) is on unless `tt:count-passages` is "0".
- The public page starts on: signed in, the browser publishes the open profile by itself (`sync/publish.js`, `startByDefault`, `auto: true`), every part of Show on my page on. Turning it off records an opt-out (`opt_outs`, `public_page`), and the service then refuses any browser's own publish until the switch is pressed, so a device that has not heard cannot bring it back. A browser waits for a service that answers `off` before publishing anything by itself.
- The account service (migration 0063, `opt_outs` and `prefs_written`, additive and made on first use): every Field Post switch, Share with friends, Show my rating, People your friends know, the weekly leagues (a member is made at the Monday placing) and the group league (no row means on; `first_at = ''` marks a group turned off before it could enter) start on. An inbox or feed row written before keeps a switch that differs from its old default and reads one at its old default of off as on. A public page shows a rating only once there is a rated text that season.
- Notifications: every group starts on once a device allows them; the Field Post's offer shows whether or not anything has arrived, and the browser still asks only when Turn on is pressed.
- The privacy page says what is shown from the start and where each switch is, with a new "Turn off what others see" in Your data, your call; the guide, the Field Post, Friends, Your public page, the leagues, the group league, the Rating page and the welcome dispatch say the same. CLAUDE.md's rule and the standing rules in plans/ say the owner's new decision.
- Gates changed with their sentences: public-profile (B and C rewritten: the browser's own publish, off then on), inbox, push (and its pin of the privacy page's "codename", stale since release 141), leagues, group-vs-group, friend-invites, popular-passages, stats-now, xp, you-picture, contact (its words only). Worker tests: inbox, feed-groups, rating, invites, leagues, group-league, profile, suggest, lb-stars, insights, push, welcome.
## Release 151: Your picture, front and center (2026-11-23)

The owner, 23 November 2026: "right now we have nice user icons that are customizable but users don't see them unless they go to the hamburger menu. I'd like it front page and front of mind." plans/boards.md, "Your picture, front and center".
- Header: on a phone (below 768 px) your picture is a link to You's page (`#header-you`, `[data-you-phone]`, named You) before Menu, drawn before the first paint by `partials/nav/you-early.njk` and kept by `social/you-button.js`, as the computer's You button is. The Settings gear gives it the room below 768 px (Settings is on You's page and in the menu), so the row is no wider than before; the inbox's dot is on the picture, and Menu's own dot is not drawn beside it. On a page whose typing test puts its controls in the header (home, practice) the picture gives way to them, as Search does. With accounts on and signed out, under 390 px, the name gives way to Sign in, Search, the picture and Menu. From 768 px the You button's 28 px disc ends on the column's edge, as its 20 px icon did.
- Everyone has a picture: a profile with no `picture` key shows the gorilla's head, the original face, in a free bandana with a color picked from the profile's id (`src/assets/js/util/default-picture.js`). Nothing is written for it; an empty string is None, chosen. Before a browser stores a profile (its Default's id is new on every page) the head wears the mark's own bandana. `myPicture()` returns the default, so the header, You, the picture page, Stats, the results card, a shared run, the public summary and the account (PUT /me/picture) all carry it. `pictureChosen()` says whether a profile ever chose. The early script draws the default from its own copy (`pictureChoices.youDefault`), and `tt:you-picture` keeps a None mark so None never flashes the default.
- Results card: once a device, on the card of a finished run, for a profile that never chose, "Make it yours: pick a character and bandana" under the actions (`#tt-picture-invite`, `tt:picture-invite`), in the Assembly's place when both would show, leaving the Assembly's day unspent. Your picture (32 px, with your rank's patch) takes the gorilla's place beside New personal best; with None chosen, the gorilla. The switch is now named Your picture on a new best (`pref-cardMascot`). The line under the actions (the Assembly's too) is centered on a computer, where it sat left of center.
- Stats: your picture, 40 px, beside Your stats, drawn before the first paint as the header's is, with your rank's patch (`stats/you-picture.js`).
- Copy: the guide's picture paragraph; the privacy page, You's page help and the guide on sharing say a run carries your picture unless you chose No picture.
- You's page: the head still waits for something of your own; the default picture alone does not show it, decided before the first paint.
- Gates: `you-picture` (Y at 1280, 390 and 320 px: the default before and after the profile is stored, None kept, the phone link; F: friends see the default), `pictures` (D: the default's bandanas, ids and the early script's copy; B: the picture page opens on the default), `share-copy` (the privacy sentences), `bottom-bar` and `nav-scroll` (the phone header), `signin-button` (You shows the picture signed out and in), `menu-coverage` (the picture row names Original), `results-card` (N: Make it yours and the Assembly). Calm ceilings raised as measured (plans/boards.md).
## Release 150: Next test, always in reach (2026-11-23)

The owner, 23 November 2026, with a phone screenshot of a long results card: "On mobile devices next test and share should always be visible on the screen without scrolling." Below 768 px the results card's actions (the two main buttons and the quiet row under them) are position:sticky at the foot of the screen, over the tab bar where it shows (56 px and the safe area), on the card's own fill with a hairline above, so the card scrolls under them (components/results-card.css).

## Release 149: Runs post themselves (2026-11-23)

The owner, 23 November 2026: "Remove the time limit required to post runs to the leaderboard. Any qualifying run should be automatically posted." Recorded in plans/boards.md, "Runs post themselves".
- No time limit before any board. The account service no longer asks for 90 minutes typed (release 84) or an account a day old, at the ticket or at submit; an account's first run can be placed. `lb/ninety.ts`, `engine/ninety.js`, `GET /lb/ready`, the ticket's and `GET /lb/mine`'s `wait`, and the `not_ninety` and leaderboard `account_too_new` errors are gone. Time typed counts for anyone with an entry on a board. Migration 0062 drops `lb_ready`, the mark the 90 minutes kept (apply it after the deploy). Votes keep their day-old rule, which is not about boards. The ticket, the replay, the claim checks, too_quick, the rate limits and the flags all stand.
- A ranked run, and a qualifying run (release 87), post themselves when they end, if the browser's preflight finds them ones the service would take (pages/ranked-run.js). The card is drawn first and never waits on the network: its line reads "Posting to the 30-second board…", then "Posted to the 30-second board: 12th this week.", "Posted to the 30-second board. Your best this week is still faster: 85 wpm, 12th.", or why it was not posted and what to do next. Offline, the run waits for the connection to return while the page is open; online and unanswered, the card says it was not posted; too many requests, it is sent again once, a minute later. Each ticket is sent once per page (a map of posts), and the service spends it on the first answer, so a run is never posted twice. Submit is gone from the ranked card; See the board is its first button, and Enter stays on Another ranked run. A quote's own board (release 37) keeps Submit: a quote run is typed anywhere, on no ticket, and is not a qualifying run.
- Copy: the guide (Ranked runs, How ranking works, Rating, Most improved, Time typed and skill, Weekly leagues, Weekly hour), the privacy page, Why contribute, the site map and the leagues' lines. What's new: "Runs post themselves".
- Gates: `ninety-minutes` retired (dropped from release-check and package.json); `qualifying-runs` holds that no time limit remains (E) and drives a qualifying run that posts itself, once, and one that waits offline and posts when the connection returns; `leaderboards`, `time-skill-boards`, `typing-hour`, `leagues` and `share-copy` follow the new words. Worker tests: `ninety.test.ts` removed; `lb.test.ts` and `time-skill.test.ts` hold a new account's first run placed, a spent ticket refused, and no `/lb/ready`.
## Release 148: A rival for everyone (2026-11-23)

The owner, 23 November 2026: "I tried the your rival feature for two weeks and got nobody. I don't want my users to get nothing so it should pair them with someone no matter what", and then "Even if it's just me they pair with as a fallback." Production had one person with the switch on and no pairings ever (plans/boards.md, "A rival for everyone"). Later the same day: "turn on all notifications and all features as default and then let people turn them off as they wish." Accounts build only.
- On unless turned off: every account is in the pool unless it has a row in the new `rival_optouts`; `rival_optins` keeps only a person's state (last rival, ended mark, day typed), made when first needed. Existing accounts are all in from the deploy. Ranked runs count toward the week's speed unless the switch is off. GET /rival pairs at once an account with no rival yet.
- Pairing never waits for Monday: PUT /rival on, or GET /rival with no rival yet, pairs you at once with the best person waiting, and every hourly sweep pairs everyone still waiting (`pairWaiting` in workers/api/src/social/rival.ts). The best is someone in the band, nearest first; then the nearest speed outside it; then people with no speed, together first. Until three ranked runs are counted while the switch is on, the speed comes from the ranked runs the boards already keep (lb_runs, lb_skill_runs, then lb_skill), for pairing only. A block always stops a pairing; a follow or the last rival only when one of the two cannot have the owner stand in, and never the owner (everyone's friend) so; the owner, as an ordinary rival, comes after every other person; the one who just ended it with you not until the week turns.
- The owner stands in: with nobody else to pair, a person's rival is the account in OWNER_ACCOUNT (new table `rival_standins`, migration 0062 with `rival_optouts`, both also made on first use), even with the owner's switch off, for any number of people at once. A person who turns up takes the owner's place at the next sweep or on turning the switch on. Never across a block with the owner, nor after you end the owner's stand-in until you have had another rival. GET /rival adds `rival.standIn` and, for the owner alone, `standingIn` (the count), shown as "You are the stand-in rival for N people." The owner's week speeds come from the owner's counted runs, else Most improved's or Skill's runs of that week. The owner's day typed goes to every stand-in (PUT /rival/day).
- The sparring rival: for the owner, someone the owner cannot stand in for, or a service with no owner, the page and Compete's row show "Sparring rival", worked out in the browser from this device's runs (`sparring` in social/rival.js): your average going into the week, a few percent faster or slower by the week, practiced today about seven days in ten by the date, 40 wpm with no runs at all. No rank, no picture, no End pairing, and a line that says it is not a person.
- The weekly step stays for drift: a pairing whose speeds part ends only when either of the two has someone near waiting. Ending a pairing pairs both again at once with anyone else waiting.
- Copy: the Rival page, its help, the guide, the privacy page (on unless you turn it off, the owner may stand in, the boards' runs used to choose, the sparring rival sent nowhere) and the waiting lines ("I look every hour"). Gates: check-rival (sparring, the owner's stand-in, the new privacy sentences) and workers/api/test/rival.test.ts.

## Release 147: Missions in Play (2026-11-23)

The owner, 23 November 2026: "Shouldn't missions go into play?" Missions leave You's Your progress and lead Play's large places (src/_data/navigation.js; Play's lead is now "Play"); /you/missions/ keeps its address and marks Play as the current section (nav-current.js). check-menu-coverage and check-missions follow.

## Release 146: The Library opens on shelves, the Apple way phase 5 (2026-11-23)

Phase 5 of plans/apple-sitewide.md: a headline, shelves of covers scanned sideways (Continue reading first), each with See all; the other parts as large plain links. Nothing on the Library was removed: the search, Filters, the count, every book's row, the pager of the pages past the first, Browse by author in the sheet and Recommended for you all stay.
- `src/library.njk`: the first page is the wide column (`--col-book`) and holds, under the title and the search, `#library-front`: Continue reading (`#library-reading`, hidden in the HTML), Short books to start with (`#library-rec`, the same ids and classes as before), the themed shelves, the Library's other parts (`.lib-parts`, read from the Library section of `src/_data/navigation.js`, Books left out as the page itself), and an All books heading over the list. A page past the first is the narrow list, as before.
- `src/_includes/partials/shelf.njk`: a shelf (title, See all, a row that scrolls sideways with scroll snap) and a card, the author page's `.author-book` (phase 1). Arrows beside See all only with a fine pointer from 768 px, 44 px, out of the tab order (every card is a link).
- `src/_data/libraryShelves.js`: the shelves on the front are `shelves.js`'s, each a row of up to 12 distinct covers at even steps through the shelf (titles several authors share only to fill); a shelf with fewer than 6 pictures (The sea, Under 15 minutes) stays on /shelves/. Each book's cover file is `/data/library-covers.json` (new), asked for only by Continue reading and a personal Recommended for you.
- `pages/library-shelves.js` (new): Continue reading from the active profile's `bookProgress`, books started and not finished, latest first, up to 12, "N% typed", See all to `/library/?status=started`; the arrows; the front steps aside while a search, a filter or a sort is on. An inline script under the shelf opens its room before the first paint when the profile has typed in a book, and hides the front when the address or the browser holds a list choice, so nothing moves.
- `pages/library-rec.js`: the personal picks are cards with covers. `tour/steps.js`: the library step's words. The guide's Library section says how the front is laid out.
- Gates: `library-shelves` (new, both builds). `covers`: the shelves' covers are files by design; the list's thumbnails still come from one sheet a page.
## Release 145: A calmer home page, one rank for yourself, and the beret over any head (2026-11-23)

The owner, 23 November 2026: "my profile/account has me as two different ranks. Also I'd still like to be able to customize my picture so maybe just make the hat mine. I like the home page but remove the cards we added there. Also reduce the font size of the footer items there so they all fit on one line."

- The home page's three doors (release 137, the Apple way phase 2) are gone: the partial, pages/home-doors.js, their CSS and check-home-doors. The daily goal and Take the tour are back under the text, as before release 137.
- Your own codename always takes this browser's rank (social/rank-tag.js, rankFor, and person.js), the one You shows from the level of the track used most lately. The account service's rank stands on the level a public profile last published (or the Skill board's), which can trail; for the owner it read level 14 from the published summary while You read a newer level.
- The beret is the owner's hat, not the owner's whole picture: the account service sends "owner:" and the head the owner chose ("owner:m:head:grin:teal:chimpanzee") to anyone allowed to see that picture, and "owner" (the beret on the mark's own head) to anyone else, as before. parsePicture still refuses both, so nobody else can choose or send it. The picture page shows the owner every choice, with "The beret is yours alone. It sits on the head you choose below." Needs `npx wrangler deploy` in workers/api; until then the owner's picture is the beret on the mark's head, as before.
- The footer's links on a phone are set in type that shrinks with the screen (clamp(.75rem, 3.5vw, the footer's size)), so the five links keep to one line from 320 px; each stays 44 px tall.

## Release 144: Missions and the field report (2026-11-23)

Plans/guerrilla-theme.md, items 3 and 4 (the owner, 22 November 2026), with the details decided in the owner's absence (plans/boards.md, "Missions and the field report"). No account service change: everything is worked out in the browser from the profile, which sync already carries.
- `engine/missions.js` (pure): a mission for each day, week (Monday to Sunday, local), month and year, each two or three tasks, any one of which completes it ("Type for 15 minutes, or type three quotes at 95% accuracy or better"). The date alone picks it from a pool written for the site (12 dailies, 8 weeklies, 6 monthlies, 3 annuals): a week's seven dailies are the daily pool shuffled by the week, so all seven differ, and the week's, month's and year's missions come in turn from their pools, never the same twice running. Progress is counted from `profile.daily` and `profile.sessions` (flagged runs count for nothing); the month's and the year's tasks read each day's totals only, so the cap of 1,000 runs never takes one away. The only task about speed is "at your usual speed or faster", the median of the last 20 runs before the period, and any run with fewer than five.
- Campaigns: the daily mission done on all seven days of a week. Ids that never change (`daily:2026-11-23`, `weekly:<Monday>`, `monthly:2026-11`, `annual:2026`, `campaign:<Monday>`) so GuerillaCoin (item 5) can reward each once later.
- `/you/missions/` (both builds), under You, Your progress: today's mission large, the campaign's seven marks, then the week's, month's and year's missions as rows, each task linking to where it is done, and the campaigns completed. Calm pages `you-missions` and `open-missions-help`.
- The results card: one line, linking to Missions, when a saved run completes a mission ("Daily mission done: 4 of 7 days this week."), from the missions done before the save and after it (pages/practice-boot.js).
- The field report (`engine/field-report.js`, accounts builds): a briefing for each finished week with typing, dated the Monday after and kept 30 days, drawn in the Field Post among the service's dispatches: time, runs and rounds, days, the best run, the rank's rise or hold and where the next begins, the weakest key (stats/progress-snapshot.js), and the daily missions done. Field reports, under What can reach you, is a profile preference (`preferences.fieldReport`, on unless off), as are `fieldReportsGone` (Delete) and `fieldReportSeen` (new until the Field Post is opened; the notice dot adds them, social/notice-dot.js).
- Guide: Missions, after XP and levels, with the field report inside the accounts build. Gate: `missions` (new, both builds).

## Release 143: Your stats at a glance, the Apple way phase 4 (2026-11-23)

Phase 4 of plans/apple-sitewide.md, after the board's Stats on a phone (390 by 844). Restyled, not rebuilt: every report, row, figure and setting of Stats stays.
- `src/stats.njk`, the summary: the heading reads Your stats, in bold; the switch's four (`data-range` 7, 30, 365, all) read Week, Month, Year and All time, and so do the reports' own switches (the `range` macro); the four figures are soft cards (`.stats-cards`, `.stats-card`), two by two on a phone and in one row from 900 px, each a small label over a large number with its units in smaller type and its second line under it; the one chart has a title, `#summary-chart-title`, which names the points it draws (Speed by day, week or month, from `rangeSummary`'s `unit`). Work on next is under the chart.
- `pages/stats-boot.js`: the numbers' words are wrapped in `.stats-card__unit` (the text reads the same); the four values count up with `fx/count-up.js` on the first paint and at each change of period, loaded on demand (never with reduced motion, nor under automation unless a gate asks).
- `stats-summary.css`: below 1024 px the list of reports is plain bold names two to a row, each figure in small type under it, with no tint, hairlines or chevrons; Print stats and Share my progress follow in small type. From 1024 px the sidebar is unchanged. The Library report keeps its `.stats-figs`.
- The check for a new visitor (no runs: the one line and the one button) runs ahead of Stats' markup instead of after it, so a browser that paints part of the page early never paints the summary first and then takes it away (check-alignment measured the page moving as it loaded). The address's report is still chosen after the markup.
- `tour/steps.js`: the Stats step points at the cards. The guide's Stats section says what Week, Month and Year cover and what the chart draws.
- Gates: stats-reports reads Month where it read 30 days.
## Release 142: Characters (2026-11-23)

Plans/guerrilla-theme.md, "Characters" and "Decisions made in the owner's absence": the gorilla (the mark, still the default), the female gorilla plain and with a tuft, the orangutan with and without cheek pads in its warm orange, and the chimpanzee. The mandrill waits. Every character is free, chosen like a face or a bandana. Account service: `npx wrangler deploy` in `workers/api` (TODO.md); until then the service refuses a picture with a character, keeps the one it had, and the site tries again on the next page.
- The picture id gains an optional fifth field for the character: `m:head:<face>:<bandana>:<character>`. With no fifth field it is the gorilla, so every id made before means exactly what it meant, and the gorilla's ids are still written without one. Only the gorilla has the whole mark; another character is always the head, and `parsePicture` refuses another character's `whole`, the word `gorilla` written out, and any character it does not know (the letter disc shows). Character ids: `female`, `female-tuft`, `orangutan`, `orangutan-pads`, `chimpanzee`.
- The drawings: `scripts/character-art.mjs` writes `lib/og/characters.js` from `art/primates/draw.mjs` and `eyes.mjs` (the orangutans' `-warm` drawings, hair `#B0521F`). `markSvg` takes `who`; every face works on every character (the chimpanzee and the orangutans have their own eyes for the ten faces, the female gorilla takes the mark's eye; the mouth is always the mark's, moved onto the head). On the orangutans' warm hair a colored bandana gets an ink edge, since red, orange, gold and pink melted into the hair at 32 and 48 px.
- `markLabel` names another character first ("Chimpanzee, grin, teal"); the gorilla's words are unchanged ("Grin, teal").
- The picture page has Character first: six 56 px radio tiles, each drawn with the chosen face and bandana; the faces are drawn on the chosen character; the cut hides for any character but the gorilla.
- The same shape in three places: `lib/og/picture.js`, `engine/public-summary.js` and the Worker's `PICTURE_RE` (`social/common.ts`), with its tests. Share cards, the run card, the /r/ page, public profiles, friends and the You button draw the character. `lib/og/characters.js` joins the functions' import allowlist (check-share-page).
- Gates: check-pictures adds C (the drawings held to art/primates/, the ten faces and colors per character, the ids, the label, the Worker's shape, the card) and the Character choice in the browser.

## Release 141: Ranks, and codenames (2026-11-23)

The owner, 22 November 2026 (plans/guerrilla-theme.md, items 1 and 2): twelve guerrilla ranks over the skill levels, following the current level up and down; "Definitely add their ranks to their handles"; and "Rename handles to codenames". The insignia are the drawings approved that day (art/ranks/, brass #A27A0C). Account service: migration 0061, then `npx wrangler deploy` in `workers/api` (TODO.md, "ranks and codenames").
- Ranks (`src/assets/js/engine/rank.js`, pure): Recruit 1 to 4, Lookout 5 to 6, Scout 7 to 8, Courier 9 to 10, Fighter 11 to 12, Marksman 13 to 14, Squad Leader 15 to 16, Platoon Leader 17 to 18, Column Leader 19 to 21, Field Commander 22 to 25, Commander 26 to 31, Legend 32 and up, over skill.js's level (1 + floor(effective wpm / 5)); the rank has no memory of its own, so the level's grace (2 wpm or 3%) is the rank's.
- The drawings: `scripts/rank-art.mjs` writes `lib/og/rank-art.js` (each insignia's paths, ink and paper as `--rank-ink` and `--rank-paper`, brass fixed) and copies the approved SVGs to `src/assets/img/ranks/`. `lib/og/picture.js` composes the patch at the lower left of a picture of 32 px or more (`rank` option), outside the circle's clip; share cards and the run card use it.
- Your own rank, from this browser's level, on You (`partials/you/rank.njk`, under the head) and on Stats (Level and XP), at 48 px with the next rank's threshold ("Courier at 40 wpm", in the person's speed unit), in both builds. The You head writes your rank before your codename and puts the patch on your picture.
- With accounts: the account service adds `rankNo` beside every codename it sends (`handle`, and `fromRankNo` beside a dispatch's `from`, `withRankNo` beside `with`) in one wrapper over every GET and POST answer (`workers/api/src/social/ranks.ts`). The level is the person's measured Skill level on their best track (`lb_skill`, from replayed ranked runs) or else the level their public page publishes; with neither, nothing is added and the codename shows alone. Only the rank's number travels. A Skill track now keeps its level with the level's grace (`lb_skill.level`, migration 0061; the Skill board shows that level). The wrapper never fails an answer.
- Shown before codenames (`social/rank-tag.js`: the 16 px insignia and the name): leaderboards and their sheets, the hub's leaders, Time typed and Skill, Most improved, the rating, leagues, the weekly hour, the friends list and its sheet, Friend requests, the friends feed, the Field Post's dispatches (the sender's rank in the words, with the insignia), duels (the title and the friend's row), open duels, groups and group races, the rival, the study partner's line, people your friends know, invites, the public profile (heading, title and link preview), and a shared run (its link carries `rk` beside `by`, only when named; validate.js, the canonical query, the preview's words, the card's footer and the run card). The patch shows on discs of 32 px and more there.
- Codenames: every visitor-facing "handle" is now "codename" (Account, People, the Field Post's help, the profile, leaderboards' notes, leagues, the weekly hour, ranked runs, open duels, the service's error messages, the guide and the privacy and terms pages); addresses, data fields and internal names stay. Search still finds Account and Friends by "handle".
- The guide's XP and levels lists the ranks from `src/_data/ranks.js`; the privacy page gains "Your rank" (accounts only) and says a shared run carries the rank. Gate `ranks` (new, both builds); Worker tests in `workers/api/test/ranks.test.ts`.

## Release 140: A simpler results card, the Apple way phase 3 (2026-11-23)

Phase 3 of plans/apple-sitewide.md, after the board's results on a computer (the top half of Footer.dc.html) and on a phone (PhoneResults.dc.html). Restyled, not rebuilt: every function of the card stays.
- `util/results-layout.js`: Standard is the board's card. Its top row is the speed, accuracy, raw speed and mistakes (`["speed", "accuracy", "raw", "errors"]`); time is off in Standard and has a row in Details (`#results-time-row`, `data-time-row`), which `arrangeCard` shows only when the layout keeps the time off the card. `headHtml` draws a lead line (`data.leadHtml`: the setup line and the personal best) over the speed, then the speed, then the other measures; `metaHtml` now holds only the lines under the numbers (rank, crowd, site book). Minimal, Everything and every custom layout are read as before.
- `pages/practice-boot.js` (`renderResults`): Share left More for the card itself, the second of two main buttons (`#tt-share`, `data-main`), right after the first action; Details left More too, and its heading reads More about this run, shown under the buttons whether open or closed. The menu keeps Share this test, Send and Suggest to a friend, and Edit this card. Labels: raw speed, mistakes.
- `results-card.css`: a `.results--run` section (the practice card and the Settings preview) centers the card; the speed is set at `clamp(4rem, min(24vw, 13.5svh), 7.5rem)` (a phone `clamp(3.25rem, min(22vw, 11svh), 5.5rem)`); the main two are equal halves of a 440 px row, the others a quiet row of words after a forced break (the row's `::before`, ordered between). /r/ keeps its own look.
- `lb/quote-board.js`: the third place Submit takes is counted without Share. Settings: the top row's Errors reads Mistakes; the editor's first paint shows Standard's new top row.
- Gates: results-card (A, D, E, J, K, L, M), practice-followups (B), screen-reader, shared-test, quiet-header, leaderboards, storage-migrations and the share gates (`pressShare` in `scripts/lib/test-bar.mjs`; `openDetails` presses More about this run). Calm: results-details is one press now.

## Release 139: The Assembly, and the owner's answers to the menu review (2026-11-22)

- The owner approved all six recommendations in `notes/menu-review.md`: Today stays in Browse; Letter practice and Adaptive practice stay in Training; Together (accounts) moves from Learn to You beside People (`nav-current.js` puts /groups/, /group-boss/, /teams/, /classes/ and /families/ in You; `/menu/play/together` redirects to `/menu/you/#together`; the guide and privacy page say You → Together; Teams' value row and `lb/compete-values.js` follow to /menu/you/); Settings ends Yours without accounts, and the Account group is the accounts build's only; Compete's leftover group is "More boards" (`rest`).
- The owner: "Ideas and problems needs a fun revolutionary name and to be positioned so people actually use it." It is the Assembly, at /board/, old name among its keywords: first in `navigation.footer` (so first under More in the phone menu), a row of You's Dispatches with `note: "assembly"` (the short line, `site.assemblyShort`) and `phoneMenu: false` so the phone menu holds it once; one line under the heading, `site.assemblyLine` ("vote on" with accounts, "see" without, since voting needs an account); "Have an idea? Bring it to the Assembly." at the top of The Wire and the Battle Plans; "Idea or problem? The Assembly" under the results card's actions on the first card of the local day (`tt:assembly-day` in localStorage, kept on the run; no storage, no line); and the Field Manual's Contact and suggestions. `check-board` C, `check-results-card` N, `check-menu-coverage`, `check-changelog`, `check-roadmap`, `check-account-card`, `check-teams`, `check-signin-button`, `check-shared-boss`, `check-families`, `check-bottom-bar` and `check-menu-subtext` follow.

## Release 139, first part: the menus reviewed (2026-11-22)

- The owner, 22 November 2026: "Poems and songs should include the Poetry link, Words and facts should include Dictionary. Review the links in each submenu and make sure it is sensical." Poetry leaves the Library's large places for Poems and songs; the Dictionary leaves Practice's large places for the Library's Words and facts (`nav-current.js` now puts `?mode=dictionary` in the Library). The review, group by group in both builds, is `notes/menu-review.md`: Today back in Browse, so Shelves is never alone there; Plays to Long texts and First and last lines to Short texts; Letter practice and Adaptive practice back in Training, which had held only its own name; the challenge row Endurance renamed Stamina, as Practice's Endurance is another page (F, one label one place); Highlights and notes from Your progress to Yours; You's last group titled Settings without accounts. Large places: Practice 4, Learn 4, Library 4. Six questions for the owner are at the end of the note. `check-menu-coverage`, `check-menu-subtext`, `check-header-panels` and `check-dictionary` follow.
## Release 138: Real counts, however small (2026-11-22)

The owner, 22 November 2026, on People like you: "I don't want to adhere to this silly 10 count rule. Just show accurate counts across the website, because using this 10 count rule the website doesn't show anything much right now." Every figure about a group of people, runs or votes that was hidden, nulled or replaced under 10 now shows its true size, in the site and in the account service's answers (`npx wrangler deploy` in `workers/api`; no migration).
- People like you (`engine/profile-totals.js`, `MIN_PEOPLE` gone): every band's group, from one person; a week anyone in it reached; the people count, and the achievement, book and letter-pair counts at any size. The line for an empty band says "No typist had begun at ... when I last counted."; the note "I show a group only when it has 10 people or more" is gone. Totals' lists say "1 person".
- Strength in Numbers (`engine/site-totals.js`, `MIN_SHOWN` gone): every figure, bar and share is the true count, 0 included; a band with no run reads "no runs". The ticker answers on any day (`tickerAnswer` no longer reads the day's runs). The typical typist from one run. Personal bests today at any count; the card says "1 other typist set a personal best today." Words everyone misses from one miss (`MIN_MISSES` 1; the drill still needs 20 words, 53.4). Popular passages from one count ("once"). The site's book from the first run (`MIN_RUNS` gone).
- Votes with fixed answers (`RESULT_FLOOR` 1): a result from one vote; "Nobody voted, so there is no result." The board's asks from 1 (`COUNT_FLOOR` 1), "by 1 person"; the desk shows true counts, no "under 10". A board's spread of speeds at any size (`SPREAD_MIN` gone).
- The weekly hour: the count and your place at any size (`showsCount` became `showsList`, `COUNT_MIN` became `LIST_MIN`, and the answer's `countMin` is `listMin`). The list of the ten fastest by handle still needs 10 typists: those already typed were promised no handle under 10, so it waits for the owner (TODO.md).
- Weekly leagues: fewer than 10 placed in all share one board (before: no board). A small board still joins its nearest (55.5 A).
- Kept: teams' score from 3 typists and the group league's 5 members (the same kind of floor with a smaller number, left for the owner); the shares a day behind; the drill's 20 words; per-person floors such as the fastest hour's 3 runs, Most improved's 5 and rivals' 3.
- The privacy page gains "Figures about groups", and its sentences on site totals, the ticker, popular passages, synced profiles, the weekly hour, the board and votes say what is true now. The guide, Settings' typical typist, the vote's help sheet and the book details' note follow. Gates: `people-like-you`, `site-totals`, `ticker`, `site-book`, `popular-passages`, `missed-words`, `not-alone`, `typical-typist`, `typing-hour`, `fixed-votes`, `votes`, `leagues`, `leaderboards`, `desk`, each with a group of one and of two. Worker tests: totals, people, ticker, site-book, popular-passages, fixed-votes, board-votes, hour, leagues, lb.
## Release 137: Three doors on the home page (2026-11-22)

Phase 2 of plans/apple-sitewide.md (the owner, 22 November 2026: "Yes I want the apple design everywhere on the site"), after the board's Home on a computer and Home on a phone. The typing test stays the hero, untouched; under it, three doors, each one press.
- `src/_includes/partials/practice/shell/home-doors.njk` (a new part of the typing shell, written only on "/"): a `nav` landmark ("Pick up where you left off") of three real links. The build writes what is true for a new visitor: Browse the Library (the count from `books`), Today's quote opening /today/, and the course's first lesson (`navigation.courseOrder[0]`, "Lesson 1 of" the course's length).
- `src/assets/js/pages/home-doors.js`, once the page is idle, fills them from this browser's data, storing nothing: the library text typed in last (the newest typed mark or spot of a plain slug in `bookProgress` and `resume`), its outline, `bookPlace` and `typedShare` (engine/resume-spot.js) for "Chapter 2 of 5, page 2, 5% typed", a thin line, and a link to the page where typing stopped; a text typed to its end is skipped. The quote is the day's passage from `/data/daily/<MM>.json` (as /today/ reads it), by its author and words. The lesson is the first not passed in `/data/course-order.json` (as nav.js finds Next lesson); with every lesson passed the door is hidden and its grid cell stays empty.
- No layout shift: every door is a fixed height with its title clamped to two lines (one for the book on a phone), so filling moves nothing. Hidden with `visibility` while a run goes, `display: none` while the results card or Read shows (practice.css).
- The daily goal and Take the tour moved under the doors on the home page, in one quiet row: the goal on the left, the tour as a small plain link with its 44 px x on the right. The goal's markup is captured once in typing-shell.njk (`goalLine`) and written there on every other page, under the doors on "/".
- The titles the doors name (book, author, lesson) are marked `data-calm-content`, as /today/ marks its picks.
- New gate `check-home-doors` (`npm run home-doors`, both builds in release-check).
## Release 136: A book's page and an author's page, the Apple way (2026-11-22)

Phase 1 of plans/apple-sitewide.md (the owner, 22 November 2026: "Yes I want the apple design everywhere on the site"), from the board's drawings of a book on a computer, a book on a phone and an author on a computer. What's new: `src/changelog/release-apple-1.md` (order 999, renumbered at merge).
- A book's, a story's, a speech's and a play's page (`partials/book-reader.njk`, `pages/library.css`): one column, `--col-book` (64rem, tokens.css), for the head, the together line, the chapters, the page and Similar. On a computer the cover (the details button, now 17.5rem wide, 2 by 3; a text without a cover has a plain card with its title) at the left; at the right the title very large, the author and the year on one line, the Standard Ebooks description as prose (whole up to 900 characters; a longer one shows its first paragraph and More opens the dialog of release 132), a 4 px progress bar (`role=progressbar`) with a line under it ("You stopped on page 2 of chapter 3.", "12% typed.", "Not typed yet.", "Typed to the end."), and Continue and Read, 52 px, one width. The information buttons beside the title and the author are gone. On a phone the head is one column, centered, and the description comes after the buttons (CSS `order`; the DOM keeps the computer's order). The way back ("Books", the breadcrumb) stands at the column's left edge without its chevron on these pages.
- The chapters (`.book-chapters`): a quiet list under the head, eight rows in the HTML; the script moves the window to the chapter being read (the place Continue goes to, or the last paragraph typed) and marks it Reading (`aria-current`); a row opens that chapter in the page below and moves the focus to its title; "Show all N chapters" draws every one (a book of 929 chapters would have carried about 60 KB of rows, past check-book-reader's 200 KB). The line and the list are drawn again on `pageshow` from the back and forward cache, with the stop marker.
- The note on an author (`authorNotes.json`) left the book page's dialog: it is on the author's page, or, for the 230 authors with no page of their own, in a section at the foot of their book's page. The `authorWorks` filter is gone with the dialog.
- An author's page (`src/authors.njk`, `pages/authors-boot.js`, `pages/quotes.css`), fixing each point of TODO.md's "Author pages, best in class": "Authors" above the name as the way back, the name very large on the column's left edge with the guide's information button hidden, the life in one line ("1812 to 1870. English.", `lib/author-lives.js`, read out of the note so the two cannot disagree; 665 of 688 notes give one), the note as prose, the books as covers (cover, title, year, the share typed on this device, re-read on `pageshow`), then Short stories, Poems, Speeches, Quotes (the first five, each a test, then "All N quotes" to the list chosen by them), Self-talk, Songs, Rhymes, Tongue twisters and Fables, each under its own heading. No summary line, no number in a heading, no "In the other lists". The shards (`src/_data/authorIndex.js`) carry the note, the line, each book's cover and paragraph count, and the quote sample (`lib/authors.js`, `quoteSample`).
- Gates: `check-book-page` (new, both builds, in release-check's BOTH_BUILDS), `check-author-notes` (F rewritten for prose; G for the life line), `check-library-extras` (H: the cover large on the page, the same picture in the details). Calm ceilings: see plans/boards.md, "The Apple way, phase 1".
## Release 135: Friends with the owner from the start, and the owner's beret (2026-11-22)

The owner, 22 November 2026: "I'd like everyone to start as friends with me automatically. Include this as part of the onboarding message too." Then, the same day: "yes all accounts should be added as my friend."
- A new account (accounts on): `resolveUser` (`workers/api/src/db.ts`) calls `befriendOwner` (`workers/api/src/social/owner-friend.ts`) beside `putWelcome`, once, as the account is made. It writes the two ordinary follows (the rows Add friend writes), so the friendship ends like any other on People and, since nothing writes it again, stays ended through later sign-ins. Skipped when OWNER_ACCOUNT is unset, names no account, or is the account itself. Nothing is sent to the owner.
- The accounts made before: `befriendEveryone`, from the hourly sweep (`src/sweep.ts`), once per OWNER_ACCOUNT, recorded in `owner_friend_done` (migration 0060; the Worker also makes the table on first use). In one D1 batch it makes friends of every account with no follow either way and no block either way, and accepts any friend request to the owner that still stands; each gets one dispatch of the new kind `owner_friend`, from the owner, written straight to `notices` (so no push), shown only while the two are friends. Accounts with a follow one way only (one side ended it, or the owner's own request stands) and blocks either way are left alone. A failure records nothing, so the next hour tries again.
- The welcome's P.S. (`src/assets/js/social/welcome.js`): "P.S. I am <owner>, and I built this place. You start out as my friend, so you can send me a duel. You can remove me from your friends at any time, the same as anyone, under You → Friends → People." Add as a friend is gone; Send a duel stays, and when the two are not friends it says "A duel is only between friends. Add <owner> as a friend under You → Friends → People, then send a duel."
- People your friends know (`social/invites.ts`, `known`) no longer counts the owner as a friend in common, or everyone who turned it on would be suggested to everyone else who did.
- Privacy page: a paragraph, Friends with the site's owner, and a line in the Field Post's list; the guide's Friends paragraph says the same in short.
- Tests: `workers/api/test/owner-friend.test.ts`, `welcome.test.ts`; `check-inbox` W.
- The owner's picture (the owner, 22 November 2026: "Can you make a one of a kind gorilla icon just for me so people can see that it's me and include it on my profile and in my onboarding message?", design A, "go with the beret"). `lib/og/picture.js`: `OWNER_PICTURE` ("owner"), `OWNER_BERET`, `ownerSvg` (the mark's head, original face, own bandana, a red #B8282E beret with a gold #E2B227 star, frame 336,146 r 100) and `parseServedPicture`; `parsePicture` refuses the id, so no link, profile, summary or picker can carry it, and the Worker's `PICTURE_RE` refuses it in `PUT /me/picture`. `workers/api/src/social/owner-picture.ts` (`pictureOf`) puts it in place of the owner's picture in `picturesFor` (everyone not blocked either way sees it), the feed, a study partner, books together, the leaderboards and Time typed and Skill (even with the owner's page off), and `GET /u/:handle`. `GET /auth/me` adds `owner: true` for that account alone, so its own You button, You head, Your picture row and picture page draw the beret; the picture page shows "This picture is yours alone." and hides the choices. The welcome's P.S. carries `psPic` and the Field Post draws the beret beside it. A run the owner shares still carries the chosen picture in its link and card; its page swaps in the beret when the owner's public page is on.. Tests: `workers/api/test/owner-picture.test.ts`; `check-pictures` O; `check-inbox` W.
## Accuracy never passes 100% (2026-11-22)

- The owner, 22 November 2026: a dictation run showed 103% accuracy. With skip punctuation on, each mark cleared for the typist counted as a correct character with no key pressed, and accuracy is correct over keys pressed. The engine (`autoCorrect`) and the log reader in `engine/metrics.js` (`autoKeys`) now count those marks toward speed only. Runs already saved keep their stored figure. `check-metrics` holds it.

## Game end cards, the tour in Settings, numbers that count up (2026-11-22)

- The owner, 22 November 2026. A game's end card lays its numbers out in full rows (the count picks the columns; a last card that cannot fill its row spans it), centers the score under its title with the unit hung off the number, and counts the numbers up with anime.js (`fx/count-up.js`; never with reduced motion or under automation unless `window.__ttCountUp`; the text holds the final value for a screen reader). The typing test's results card counts up the same way. Take the tour leaves Learn for a row of its own at the foot of /settings/. `check-tour` and `check-menu-coverage` follow.

## Release 134: The Field Post, The Wire, and new names (2026-11-22)

The owner, 22 November 2026: "Every new account should come with a nice 'Welcome to the Revolution' message and call each user Comrade." "Change messages to dispatches too." "Inbox is Field Post, whats new is now The Wire." "Definitely include my handle in the dispatch and invite them to add me as a friend and send me a duel as well (ps message)." Then: Roadmap is Battle Plans, the Guide is the Field Manual, Contact is the Dead Drop, Site map is Terrain, and Site totals is Strength in Numbers. Words only: every address, file name and internal name stays, and each old name stays among its search keywords.
- The welcome dispatch (accounts on): `resolveUser` (`workers/api/src/db.ts`) calls `putWelcome` (`social/welcome.ts`) once, as the account is made. The row's id is `w-<account id>`, written with INSERT OR IGNORE, from the account itself, holding only the handle. `GET /inbox` fills in the words from `src/assets/js/social/welcome.js` with the handle as it is now and the owner's handle from OWNER_ACCOUNT; with OWNER_ACCOUNT unset, naming no account, naming the new account itself, or across a block, there is no P.S. and no links. The P.S.'s buttons are Add friend (a friend request, `POST /friends/:handle/ask`) and Send a duel (`POST /duels`, which needs the two to be friends and the owner's Duels switch on, and says so when they are not friends yet). No migration. Tests: `workers/api/test/welcome.test.ts`; `test/social-helpers.ts` `signIn` drops the welcome unless asked, so the other tests start from an empty Field Post.
- The approved text said "You choose which ones you get in Settings." That was not true: the switches are on the Field Post, under What can reach you; Settings holds only notifications on a device. The owner's plain replacement is in the list: "You can choose which dispatches reach you. Open your Field Post and look under What can reach you." The first paragraph ends "Every part of the site is free." (the owner's correction).
- The owner, 22 November 2026: "Have friend requests auto approved for me and lift the limit." `POST /friends/:handle/ask` to the account in OWNER_ACCOUNT writes both follows at once and answers "friends" (a request already waiting goes through when pressed again); no friend_ask notice and no send is spent. The 100 friends-and-requests limit is skipped for the owner's account wherever it is counted (`friend-asks.ts`, `social/routes.ts` follow, `invites.ts` on both sides); everyone else keeps it, also when asking the owner. So the welcome's Send a duel works right after Add friend, once the owner has Duels on under What can reach you (off by default; TODO.md). Tests: `workers/api/test/owner-friends.test.ts`; `check-inbox` W adds the owner, turns the owner's Duels on in its seed, and checks Add friend makes friends at once and Send a duel then opens the duel.
- The renames: `src/_data/navigation.js` (footer, You's Dispatches group with Field Post and Dispatches), the pages' titles and headings, the guide's parts, the privacy page, the help sheets, notices and aria labels, the push notification's words ("3 new in your Field Post."), the RSS feed's title ("The Wire at GuerillaType"), the information sheets' "More in the Field Manual" (`scripts/lib/guide-sheets.mjs`), the tour, search. The guide's heading Site totals is Strength in Numbers, with the alias `site-totals` in `guide-aliases.js` and `scripts/lib/anchors/guide-ids.json`. The contact form's own words keep "message". Past entries of The Wire keep the names they shipped with. The desk keeps its words.
- A short line under the heading of the Field Post, Dispatches, the Field Manual, the Dead Drop, Terrain and Strength in Numbers; The Wire and Battle Plans keep the line they had. The Dead Drop's line names the owner by handle, from `site.ownerHandle` (`src/_data/site.js`, `GT_OWNER_HANDLE` overrides it), and says "Send a note to me." when it is empty; `check-contact` J holds both.

## Release 133: Achievements that match what you did (2026-11-22)

- The owner, 22 November 2026: a Star Shooter round's card listed 17 new achievements, nearly all about tests. Cause: the catalog of November 22 added 269 achievements, most with no `requires`, so the first run or round after the release celebrated everything the stored history already proved, and nothing kept a round's card to the games. Now `passing()` reads what a profile proves just before a run or round is saved; `evaluate(profile, run, before)` adds those quietly, dated, and the card says so in one line ("You had already earned 12 achievements. See them in Achievements."). A game's round celebrates only the games' achievements and the month's and year's, which count rounds (`games: true`). The practice page reads `before` ahead of its own writes (book paragraphs, corpus pieces, endurance and More modes bests).
- The audit, `notes/achievements-audit.md`: 534 achievements, each against its sentence. Fixed: Five million and Ten million read a total no profile has; Lesson graduate read lessons 20 to 24 (now the course's last stage); Polyglot counted word lists; Back on track looked at the runs before the bad one; Comeback, Library reader, the lessons-passed four, Hat trick, the code, numbers and punctuation badges, Every finger (was All ten fingers; no key uses the left thumb), Drill explorer and the library character badges (fields no record keeps); First take and Untouchable thousand were earned by any long run (`(s.backspaces || 0) === 0`); eight secret ones read a run's text, which is never stored, and are now judged on the run being saved, from the text typed, with nothing more kept. Flagged runs count toward none. Five questions for the owner are in the note.
- The owner's answers of 22 November 2026 (`notes/achievements-audit.md`): 18 pairs with one condition lose one each (`retired: true`, `sameAs`), kept by whoever holds it; a flagged run is left out of the lifetime totals (runs, characters, time, runs finished) and so of Stats' totals, which say so in one line; the month's goal and the year's achievements say "type or play" or "in runs or games"; Quick brown fox asks for a pangram of `src/data/pangrams.json` typed cleanly, Full alphabet is retired as its old twin, and Whole alphabet asks for a to z in a row; Curator counts authors by full name (`engine/quote-authors.js`, from `scripts/build-quote-authors.mjs`). The owner's change: the flag limit is 285 wpm, one constant `FLAG_WPM` in `engine/limits.js`, read by the run flag, `verify.js` (and so the Worker's replay; `workers/api/test/lb.test.ts` covers it, and the Worker needs `npx wrangler deploy`), the boards' refusal, Stats' notes and the guide (`site.flagWpm`). The long time boards' ranked texts stay sized for 250 wpm (TODO.md).
- `check-achievements`: N, every achievement at its threshold and one step short (`scripts/lib/achievement-thresholds.mjs`); O, a round lists only the games' it earned; P, history added quietly, a run's own records celebrated; Q, the run-judged ones; R, in a browser, a Star Shooter round on a long history.

## Release 132: Quieter book pages (2026-11-22)

The owner's look at A Christmas Carol on an iPhone, 22 November 2026 (twelve items). What's new: `src/changelog/release-books-simple.md` (order 999, renumbered at merge).
- The Continue bug. A run left part way down a book page saved its spot (`engine/resume-spot.js`), and Continue did resume there, but on a phone the four-line window (`engine/renderer.js`, `_phoneWindow` branch) put the line before the cursor's at the top by walking back through the run's own characters only. At a resumed spot on the run's first line there was none, so the window stayed at the top of the page: the text already typed, drawn as typed, with the cursor out of sight below. The walk now goes on into the text left behind (`renderer.before`), read once for that line. The book's page (`partials/book-reader.njk`) marked only whole paragraphs, so a spot inside one showed nothing: the page now sets the typed part apart and draws a line at the spot, and reads the place again when the browser shows the page from its back and forward cache.
- The results card's first button in a paged text (a book, story, speech, play, song, rhyme, Wikipedia article, a text of yours in segments) says Continue; a run stopped short goes back to the same page (its spot), and a run typed to the end goes on as Next page did (`practice-boot.js`, `stoppedShort`, `hereBookUrl`).
- Book page: cover, title and author on three lines, centered; Continue and Read in a two-column grid. Read opens `/read/?book=<slug>&zen=1`, which opens the reader in Zen without remembering Zen on the device (`reader.js`, `o.zen`). An information button beside the title opens the Standard Ebooks long description (`src/_data/bookDescriptions.json`, written by `scripts/fetch-se-descriptions.mjs` from each edition's `content.opf` at the imported commit, CC0); one beside the author opens a note (`src/_data/authorNotes.json`, 688 authors) and the author's books here (`authorWorks` filter). `npm run author-notes` holds the notes. Books without a description: `notes/book-descriptions.md`.
- Reader: one row, the way back left (moved into the tools from `read.njk`) and More right; Type this book is a row of More; More focuses its list, not its first row, so the chapter select no longer opens itself on iOS; the paragraph view's Previous and Next sit under the paragraph; the background sound's button goes to the site header's slot (`data-sound-only`).
- Typing view on a phone: Restart paragraph, Skip sentence, Skip paragraph and Options move from the header to `#tt-mode-row`, now under the caption and above the daily goal; the way back in the header wraps rather than ending in an ellipsis. Read and sound stay in the header (Read moved down first, but then it jumped when pressed, since the reader takes the text's place; check-read-mode holds it still).
- Poem, parable and idiom pages: Type this and Read as two equal buttons beside More (Read left More); Read opens Zen.
## Release 131: Navigation the Apple way (2026-11-22)

- The owner, 22 November 2026: "I definitely want what I see in the design board, navigation the Apple way. ASAP!" The board (four files, recorded in `plans/boards.md`, "Navigation the Apple way") draws the computer header's section panel and the phone's section pages as a section's main places in large type under a small gray title, one small link under them, then the other groups in small type, plain text links with no boxes, icons or chevrons.
- Data: `src/_data/navigation.js` marks each main place `big: <its place>` and the one small link `under: true`, and each section names its lead's title (`lead`). Practice's, Library's and Play's large places are the board's (Books is its "All books", Skyline Guard its new defense game); Learn's (Start lessons, All lessons, Letter practice, Adaptive practice, All drills, All challenges, with Take the tour under them) are the most used by the same reasoning; Compete's are by likely use, at the owner's later word of the same day ("Compete should be its own navbar and bottom bar button too with the most commonly used/likely used ranked runs and what not"): Ranked runs, Leaderboards, Weekly leagues and Open duel, with Rating, Most improved, Weekly hour and Your rival small. Compete stays a section button after Play and a tab of the bar with accounts on, and hidden without them. `page.lead` replaces `page.primary`: Start typing and Next lesson are no longer filled buttons. A group the lead empties lends the lead its id, so release 119's group addresses still land (Practice's Type a test, Learn's Lessons, Library's Browse without accounts, Compete's Duels). Play's group shows as More games once its five large games are out (`rest`). No label was shortened.
- Computer: a section's panel spans the window under the header on the panels' fill (`section-panel--wide`, `navigation.css`); large places 24 px, other links 13 px, every link a 44 px target (calm's final pages allow no smaller), groups in columns. You's panel is as it was. `nav.js` no longer shifts a wide panel, and Next lesson's label is set inside its span on the section's page.
- Hover (the owner, the same day: "Apple only requires hover to open header navlinks so let's adopt that as well instead of click to open, and drop the underlines and arrows for those nav header links"): with a mouse (`(hover: hover) and (pointer: fine)`, pointer events of type mouse, from 768 px) resting on a section's name opens its panel after 120 ms, or at once when another section's panel is open, and it closes 250 ms after the pointer leaves the name and the panel (the panel is inside its item, so a diagonal move into it keeps it open). Only a panel the pointer opened (`data-hover`) closes on leaving; a click on it keeps it open; click, tap, Enter, Space, Down, Escape and Tab work as before, and You opens on a click only. The section names lose their chevrons, fill and underline; the current one is semibold in the full ink, each name keeping its semibold width from the first paint (`data-text`), so nothing moves. Forced colors still underline the current one. `check-keyboard-paths` K and `check-header-panels` G hold it.
- Phone: the bar's section pages (`src/menu.njk`, `pages/section-page.css`) show the large places at 26 px, the rest at 14 px in two columns (one under 360 px) on a grid of 11 px rows, each group's column chosen in the data (`col`) so the two end level, with the page's title for screen readers only and the footer left out where the bar shows (its links are the phone menu's More rows), so each page fits 390 by 844 with nothing to scroll in both builds. You's page keeps its rows.
- Gates: `check-menu-coverage` J (the large places first, at least 22 px, one screen at 390 by 844, no wrap at 390 and 320), `check-header-panels` F (new: each panel spans the window, leads with its large places and fits 1280 by 720 and 1440 by 900), `check-menu-subtext` C, E and F, `check-keyboard-paths` (Practice's panel ends at Dictation), `check-nav-scroll` (the lowest link, not the last), `check-signin-button` C, `check-bottom-bar` (Songs, under Poems and songs), and the selectors of `check-rival`, `check-teams`, `check-tour`, `check-typing-hour` and `check-group-race`.

## Release 130: Settings shows its values again (2026-11-22)

The owner's decisions of November 22, 2026, looking at the list on a phone: no line under a group's name; the values and Show only changed back, as the one page had them before release 128; the same divider between every row.
- The list of `/settings/` (and the Settings dialog) is one surface of rows, so every two rows have the same hairline, in both themes; the three blocks and each group's `line` are gone. A group keeps a `description`, for its page's meta tags only (`src/_data/settingsGroups.js`).
- Each group with a `value` (Account, Profile and data, Typing test, While you type, Look, Sound, Keyboard) shows it at the row's right, before the chevron, muted and on one line; one too long for the row is left out, never cut (`pages/settings-changed.js`). The names of the choices are written into `/settings/` at the end of the build from the group pages (`settingsState` in `scripts/lib/settings-pages.mjs`, `#settings-state`).
- Show only changed is a switch beside the title of `/settings/` (in the dialog, at the top right), so ten rows still fit one phone screen with accounts on. On, the list keeps the groups with a changed setting, read as the command line reads each setting (`readSetting`, now exported from `command-line.js`, over `/data/commands.json`); a group's page shows only its changed rows, each with its Reset, and a row at its top to turn it off. It holds for the tab in `sessionStorage` (`tt:settings-changed-only`), written only while it is on. With nothing changed, the list and the page each say so and what to do.
- `check-settings-pages` N and A follow, and F, G and H are new: the values at 320 and 390 px, the even lines in both themes, Show only changed across the pages, and the list agreeing with what each group's page marks.

## A clean release run (2026-11-22)

Gates that failed in every release run, each traced to its cause.
- Site: `look.js` calls `backdrop.js` in the same task once it is loaded, so None takes the picture away at once (a dynamic import resolved a task or more later; on a busy page the old picture stayed about 250 ms, and `check-sounds-backgrounds` read it at 200 ms). The inbox (`pages/inbox-page.js`) stays `aria-busy` until its rows are drawn; it went unbusy before fetching a book's title or a suggestion's name, so the list read as empty (`check-suggest-handicap`).
- Site: on a phone, the typing pages' header and the bottom bar no longer move while the page loads (`check-combinations` caught both under load at 320 and 360). The bar has as many columns as its tabs from the first paint (`data-tabs` on `tab-bar.njk`), where a bar painted before the page had arrived had three columns and then four. The header's row on `/` and `/practice/` is marked `data-test-page`, so the name hides and the 360 px padding applies before the parser reaches the slot, not when the test's bar moves in. `check-combinations` runs three viewports at a time (`COMBO_CONCURRENCY`), since with nine tests two at a time ran past release-check's 15 minutes.
- Site: the guide's Notifications and People like you headings are `#your-notifications` and `#people-like-you-in-stats`, since Settings and Stats, which open over the guide, hold the old ids (`check-overlay-panels` with accounts). The old addresses are aliases.
- Stale gates, each against a later change: `check-teams` (release 88 made the duel and race replay give `ms` too), `check-brackets` (inbox kinds added after `relay`), `check-small-settings` (release 80 put the run's buttons after the corner readout), `check-background-sound` S (a typing page hides the footer's Guide link until a run is over, 15 November 2026; it now leaves by Lessons), `check-suggest-handicap` (a run ended early counts only after 5 seconds; and the duel panel's "Starting…"), `check-look-extras` E (it now waits for the picture's fade to end instead of 700 ms, which a loaded machine overran).
## Authors' dates on this day, live (2026-11-22)

- The owner, 22 November 2026, of the drafted list: "go ahead as written". Every entry in `src/data/author-dates.json` now has `review: false`, so the build carries all 35, with no flag: each of the 33 days with no speech within three days names an author born or died on it, or the nearest within three days, and links a text of theirs. Days with a speech near keep it. `check-author-dates` and `today`.

## Skyline Guard: the shot meets the word (2026-11-22)

- The owner, 22 November 2026: "I finish typing a word and the word immediately disappears and then the shot hits nothing in the air. I'd prefer the timing to be much better and for the word to explode like in fireworks.js." A finished word now waits in `doomed`, still falling and drawn as typed, until the shot reaches it; the shot homes on the word's place each frame (170 ms). The burst is drawn like a firework: 48 sparks in two hues with trails, slowed by drag and pulled by gravity, and the word's letters flung apart and turning, over 1.1 s. Reduced motion is as before: the word goes at once, with nothing drawn. `check-skyline-guard` holds the word in the air until the hit.

## The guide leaves the footer (2026-11-22)

- The owner, 22 November 2026: "Get rid of guide on the footer", and then "I don't want guide in lessons either, it is in the hamburger menu as well. I'm good with it just there." The footer is What's new, Contact, Privacy, Site totals (with accounts) and Site map; the Guide stays in the phone menu's More rows (`menuOnly` in `src/_data/navigation.js`, skipped by `site-footer.njk`). `check-menu-coverage` G and `check-changelog` F follow.

## Release 129: Site totals by period (2026-11-22)

TODO.md, "Site totals by period". Accounts on only, since /totals/ is built only with accounts.
- `/totals/` has a Period group (Day, Week, Month, Year, All time) and a From and To pair with Show. Day is today, Week, Month and Year the 7, 30 and 365 UTC days that end today, All time every day since the first counted. A period fills From and To with its days; Show asks for the two dates and leaves no period pressed. Dates the wrong way round say so in the status line and put focus on From.
- Every chart follows the choice: the six figures (one figure a row now, in place of four hidden columns), the runs chart (a bar a day up to 31 days, a week up to 366, a calendar month beyond; its title says which, and the list keeps its height), the three shares and the two spreads. The shares and spreads still count only the span's days before today; for today alone they say "Today's runs show here tomorrow."
- The Worker: `GET /totals?period=` or `?from=&to=` (`workers/api/src/totals/routes.ts`, `readSpan`) reads only the span's rows of `site_totals`, which already kept one row a UTC day and counter, so no migration. The answer comes from `summarizeSpan` in `engine/site-totals.js`, with the same rule as before: no figure or bar from fewer than 10 runs. `GET /totals` with no question answers as before, and the page draws All time from that older answer, so the page works before the Worker is deployed.
- The three lists from synced profiles stay the latest day's: the privacy page promises those figures are replaced each day, and the facts carry no date. The guide says so.
- Gates: `site-totals` gains G (node: each period's span, two dates, the bars, refusals, no count under 10; browser: each period by keyboard, the date pair, a span of 5 runs, 44 px targets); `ticker` asks with the period's query. Worker test in `workers/api/test/totals.test.ts`.

## Fixes with releases 125 to 128 (2026-11-22)

- A "/" typed in the first keys of a test, while the page was still loading, opened search: base.njk's catcher and shortcuts.js counted a run only by `data-running`, and keys kept by the early script did not count once it let go. `window.__ttEarlyTyped` now stays set until practice-boot.js has typed the kept keys, and shortcuts.js reads it too (`check-search` J).
- On the home and practice pages on a phone, Search and the Settings button showed for a moment before the test's bar moved into the header. The slot says so in the markup (`data-test-slot`), so they are hidden from the first paint (`practice-shift`, `long-text`).

## Release 128: Settings in short pages (2026-11-22)

The owner's answer 3 of 21 November 2026 (plans/menus.md, "A"): "Settings is a short list of its groups. Each group opens its own page. Search at the top finds any setting and opens its page at it."
- `/settings/` is the list of the groups (nine, ten with accounts), a 44 px row each with its name and a line from `src/_data/settingsGroups.js`, under Find a setting. It is a menu page now, held by `check-calm` F to one phone screen at 390 by 844 in both builds (the list's own room under it, and the footer's top margin, are smaller on it to fit ten rows).
- Each group is `/settings/<group>/`, one template (`src/settings.njk`, paginated over `settingsGroups.pages`) that includes the same parts, so every control keeps its id and `pageSource("src/settings.njk")` still reads every part. Its h1 ("Look settings") is for screen readers; the first category's h2 is the visible title. A Settings link at the top goes back.
- Find a setting reads `/data/settings.json`, written at the end of the build from the group pages (`scripts/lib/settings-pages.mjs`): each setting's name, page and landing id, and the words `util/settings-copy.js` and `util/settings-meta.js` keep for it, its choices, and every theme's name for the Theme row. Matches by name come first. `pages/settings-find.js` draws the results; "/" focuses it.
- Old addresses: `/settings/#<id>` is sent on, before the list is drawn, to the page that holds the id, by a map of every id written into `/settings/` at the end of the build (aliases and `-hint` ids too). The dialog (`panels.js`) reads the same map and moves between the list and the group pages in place, replacing its history entry. Only the aliases that lead to a page of the build are in the map, so a build without accounts names none of the Account card's ids. `account-panel.js` sends an old account id on from `/settings/account/`; a failed sign-in's `auth_error` goes straight to `/you/account/`. A group's page has no breadcrumb (`navigation.parentOf`): its Settings link is the way back, and leads out of a sub-page too. The service worker keeps every group's page and `/data/settings.json` for offline use.
- Show only changed went: a changed row keeps its dot and now shows Reset on its page. The list no longer shows values (theme, profile and so on). The preview reads the typo display and blind mode from the profile, since they are on Typing test's page.
- Gates: new `check-settings-pages` (both builds): the groups and their lines, each page against the ids its group held on the one page (`scripts/lib/settings-pages/before.json`, taken from both builds before the change), every id on one page, every kept old address leading to a page that holds it, the list fitting 390 by 844, search by label and by an old name, old addresses in the browser, a change saved across a reload, and the dialog. `check-settings-page`, `check-overlay-panels`, `check-anchors` (reads every Settings page; four new aliases to `start-here`), `check-settings-copy` and the gates that read Settings as text (`settingsPagesHtml`) follow. `lib/gate-browser.mjs` lays every group's pane out on `/settings/` and on any group's page for the gates that open Settings only to set a control, as Settings with scripts off was before. Calm: ceilings for the nine group pages; `/settings/` and Settings over a page raised for the list's lines (plans/boards.md).
## Release 127: Skyline Guard, and Word Snake and Word Stack retired (2026-11-22)

The owner, 22 November 2026: "The snake game sucks as does the word Tetris game. Build a defenders style game too", base defense from above.
- New game, Skyline Guard (`/practice/skyline-guard/`, `games/skyline.js`, `games/skyline-rules.js`): words fall toward six cities along the ground; the first letter picks a word (no two in the sky share a first key), the last fires a missile from the launcher in the middle and the word bursts; a word that lands knocks down the city under it. Classic lasts until every city is down, and every third wave cleared brings one back; Sprint lasts two minutes, and a city that falls comes back after 10 seconds. Waves of 8 words and two more each wave, faster and longer as they go. 10 points a letter times the combo. One canvas in the theme's colors; anime.js for the launcher, missiles and bursts; the shell's fireworks on a new best; with reduced motion nothing decorative is drawn and the words fall in steps. Words from the person's word list through the word filter, with their missed words. Bests under `skyline-classic` and `skyline-sprint`.
- Six achievements in a group of their own, Skyline Guard (`scripts/lib/achievement-ids.json`, "2026-11-22, release 127").
- Word Snake and Word Stack (releases 122 and 121) are retired: pages, scripts, styles, guide sections, games page cards, menu rows, gates and calm ceilings removed. Their addresses (and /practice/snake and /practice/tetris) redirect to /games/ with a 301. Saved bests under `snake-*` and `stack-*` stay in profiles untouched.
- Their ten achievements stay in the catalog marked `retired` (`engine/achievements.js`: `offered`, `shownTo`): kept by a profile that holds one, never earned anew, not counted in the guide's total, and shown on Stats only to a profile that holds one. `GAME_KEYS` lists the games there are; `RETIRED_GAME_KEYS` the two retired.
- Play's Games group now reads Catch the Word, Punctuation Storm, Star Shooter, Typing Golf, Skyline Guard and All games in both builds.
- The desk's Planner drafts (`scripts/build-planner.mjs`): the Word Stack and Word Snake spotlights are replaced by releases 125 and 127, and the newest-games poll reads its four from `games.js`.
- Gate: `check-skyline-guard` (both builds); `games`, `achievements` (I: retired achievements), `word-filter`, `menu-coverage`, `signin-button` updated.
## Four lines at a time on a phone (2026-11-22)

- The owner's request: on a phone, long texts should show the test's window so nobody scrolls. Under 640 px a .tt-text--full or --reader box is four lines tall and slides (engine/renderer.js, _phoneWindow), the line before the cursor's set exactly at the top from the position cache, so a paragraph's spacing never cuts a line. A word test shown whole by choice (.tt-text--all-lines) keeps every line. check-caret-follow holds it.

## Release 126: the desk's Planner (2026-11-22)

The owner's request of 22 November 2026: a social media planner with a post for every day of the year for the community's forum, prefilled, about content but also features and capabilities, following what works there. The owner's own page, so What's new says nothing of it (`NO_ENTRY` in `scripts/check-changelog.mjs`), and the drafts never go into the static site.
- The desk has a fifth place, Planner (`#planner`, `#planner=<day>` for a week from that day): a week of drafts at a time, with Previous, Today and Next. Each day shows its date, its theme, Today and Posted where they apply, an editable title and post, and Save, Copy (the title, a blank line and the post, to the clipboard), Mark posted or Mark not posted, and Put back the draft once edited. A draft that needs accounts says so. Leaving a week with edits not saved asks first.
- The drafts: 365, from December 1, 2026 to November 30, 2027, written by `scripts/build-planner.mjs` (`npm run build-planner`) into `workers/api/src/planner/drafts.json` from the site's own data. Monday a challenge from the challenges page with its target and a link that opens it; Tuesday a tip on one feature (53 Tuesdays); Wednesday a library book with its opening line quoted from the book's data; Thursday a fact worked out from the English 1k and 10k lists and the keyboard layouts (home-row shares for QWERTY, Dvorak, Colemak and Workman, one-hand and one-row words, the commonest letters and pairs), a feature, or one of the site's checked facts; Friday a release from What's new, in order of the entries, none for accounts alone; Saturday a community thread, the first of each month the monthly results thread; Sunday a poll, the first of each month the weekly hour, marked as needing accounts. A few days are colored by a holiday in a plain first line, and a seasonal book or poll (A Christmas Carol on December 23, ghost stories in late October). Every post: one idea, a title that asks or promises, the words, then the link, then a question; no emoji, dash or exclamation mark; links are site paths. The script refuses to write a file that breaks any of that.
- Service: `GET /desk/planner?from=&days=` (7 by default, at most 31), `PUT /desk/planner/:day` and `POST` and `DELETE /desk/planner/:day/posted` (`workers/api/src/planner/routes.ts`), each through `requireOwner`, so 404 to anyone else, and no-store. `planner_days` (migration 0059, and made on first use) keeps only the owner's edited title and body and when a day was marked posted; the draft's own words sent back clear an edit. Nothing about visitors. Tests: `workers/api/test/planner.test.ts`.
- Privacy: nothing changes for visitors; the planner holds no visitor's data.
- The Worker must be deployed (and 0059 applied) for Planner to answer; until then the desk's count tells the owner from anyone else, and Planner says the service needs release 126's version.
- Gate: `desk` J and Q.
## Release 125: every menu link two presses away (2026-11-22)

The owner's decision of 22 November 2026 (plans/menus.md): "I'm not a fan of the new menus. I'd like to go back to the two click guidance." Play stays in the phone's bar, and the header's two-pane panel of release 119 stays on a computer. Chips, then a three-column grid of buttons, were tried the same day; the owner: "The chips are ugly ... Let's just not do chips", and chose full-width rows, one link to a row with a chevron, under each group's title, as Settings looks, with Library and Play allowed to scroll a little on a phone.
- The section pages (`src/menu.njk`, `partials/menu/rows.njk`) list every link of the section again, one to a row of the grouped list (`.glist__rows`, `.glist__row`), under each group's title, with the values at the right as before release 119: Stats' streak, level and best speed, who is signed in beside Account, Your picture's name and disc, the Inbox's and the Desk's counts, and Play's values (a best place, the weekly hour's countdown, the rival's day, the team's place). At 390 px no label wraps and no value is cut short. The filled buttons (Start typing, Start lessons or Next lesson) stay above the groups. The groups' lines stay in the header's panel. The chip CSS is gone.
- Library's first group, "The whole site", is called Browse (the owner: "it doesn't make sense"); its id stays `site`, so `/menu/library/#site` and its old group page's redirect still land.
- Take the tour is a button on the home page under the daily goal, with an x that puts it away for good; Site totals is in the footer with accounts (it left Library's first group).
- Signed out, the first row shown after a hidden one (Messages, after the Inbox; Settings, after Account) has no hairline over it (`components/social.css`).
- The group pages (`src/menu-group.njk`, `/menu/<section>/<group>/`) are gone. `src/_redirects` sends each of the 21 old addresses, with and without the slash, to `/menu/<section>/#<group>` with a 301; each group's region on the section page has the group's id. `navigation.js` no longer works out `groupPages`, `page.rows` or `page.flat`; `nav-current.js` puts only `/menu/<section>/` in a section.
- `plans/quiet.md` standard 11 is now "a menu page lists every link, two presses from the bar; it may scroll", and standard 12 is two presses (a tab, then a link), held by `check-calm` F (`MAX_PRESSES` 2; every menu page measured at 390, its height held by its ceiling) and `check-menu-coverage` H and J (rows as wide as their list, 48 px on a touch screen, a chevron, no label wrapping and no value cut short at 390, and the redirects). The gates that opened a group page open its section's page: inbox, desk, messages, pictures, tour, dialogue, dictionary, group-race, teams, rival, typing-hour, leagues, most-improved, site-book, stats-load, account-card, bottom-bar and signin-button.
- Later the same day the owner decided more (plans/menus.md, "The owner's later decisions"). Play is the games alone, every game of `games.js` and All games, in both builds; Compete is back with accounts only (`/menu/compete/`, trophy): Duels (Open duel), Leaderboards and This week; Together (Groups, Teams, Classes, Families) is Learn's last group. `nav-current.js` and the pages' back links follow; `src/_redirects` drops `/menu/compete/` to `/menu/play/` and sends the old Play group addresses to Compete's or Learn's page.
- "You goes into the menu": the phone's bar is Practice, Learn, Library, Play and, with accounts, Compete, sharing the width; the phone menu holds Search, the Sign in row, You's groups as rows (with the Inbox count, Stats' line and who is signed in), Sound and Dark theme, and More. The inbox's dot is on the Menu button ("Menu, new in your inbox"). `/menu/you/` stays a page; You stays an icon button on a computer.
- A Settings icon button (Lucide `settings`, `headerButton` in the data) sits left of You from 768 px and left of Menu on a phone, reversing N6 for Settings; it leaves You's panel and opens Settings over the page.
- From 768 px the section panels are release 76's columns again (every group side by side, every link in view, Up, Down, Home and End through the links): the two-pane panel of release 119, its group buttons, hover delay and Left and Right keys are gone from `header.njk`, `nav.js` and `navigation.css`.
- Gates: bottom-bar, menu-coverage, menu-subtext, keyboard-paths, nav-scroll, header-panels, signin-button, inbox, stats-load, you-picture, quiet-header, overlay-panels, quick-menu, background-sound, account-card, group-race, rival, teams, typing-hour, leagues, most-improved, classes, families, shared-boss and leaderboards-hub; `check-calm` measures `/menu/compete/` with accounts.

## Release 124: many more achievements (2026-11-22)

The owner's request of 22 November 2026: "Greatly expand the achievements available and make sure no achievement group has only one."
- The catalog (`engine/achievements.js`) grew from 259 to 507 without accounts and 514 with them: 248 new achievements, and 7 more only in the build with accounts. `ALL_ACHIEVEMENTS` holds both builds; an entry marked `accounts: true` is in `ACHIEVEMENTS` only where the page has `<meta name="gt-api">` (`catalogFor`, `accountsBuild`). In Node the catalog is the build without accounts.
- Groups of one: Recovery and Rituals kept their names and gained badges (Recovery: back after 30 and 90 days, a seven-day streak rebuilt; Rituals: days practiced, every weekday, weeks, weekends and months); Growth's one badge (From the pit) joined Recovery. Consistency (Metronome and Tempo lord moved from Special) and Collections and pins (Quote collector moved from Special) are new groups. The games' badges went to a group per game (Catch the Word, Typing Race, Boss Battle, Punctuation Storm, Star Shooter), with Games keeping what spans them. New groups: Course stages, Kinds of typing, More modes, Languages and layouts, Rules and modifiers, Ranked (accounts only). Every group holds four or more.
- By area: games 47 (Games 9, Catch the Word 7, Typing Race 7, Boss Battle 6, Punctuation Storm 7, Star Shooter 7), course stages 27 and lessons at speed 3, kinds of typing 20, More modes 16, languages and layouts 12, accuracy at speed and accuracy kept up 11, mastery (quotes, idioms, poems, parables, dialogue, dictionary) 10, library 8, bests 9, endurance 8, challenges 8, drills 5 (and 1 with accounts), rules and modifiers 8, streaks 7, levels 7, rituals 11, time of day 6, volume 5, time 7, collections and pins 6, consistency 4, recovery 3, speed 2, practice 2, ranked runs 6 (accounts only).
- No new counter: every check reads what a profile already keeps (runs, `daily`, `hourly`, `gameStats.byMode`, `puzzleBests`, `enduranceBests`, `testBests`, `corpusProgress`, `bookProgress`, lesson, drill and challenge bests, collections, pins), so sync needs no new merge rule, and each unlocks from history at the next run or round. Badges about the current run (a mode, an hour, a game) keep a `requires`, so one from history arrives quietly.
- Names: twelve were used twice and the second of each was renamed (ids unchanged), for example Comeback (the one after a bad run) is Back on track and the second Untouchable is Untouchable thousand. No badge rewards sharing or a public profile (plans/achievements.md). Letters opened was left out: Settings can open every letter at once.
- Every id ever shipped is listed in `scripts/lib/achievement-ids.json`, by release; `check-achievements` I to M hold it: two or more in every group in both builds, ids kept, names unique, one sentence each, 57 pairs of crafted profiles for the new checks (one that earns it, one just short), the games, modes and course stages against their data, the guide's count, and Stats at 390 and 1440 px. The guide's Games and achievements says how many a profile can earn and in how many groups, from `src/_data/achievementCatalog.js`; Stats carries the new groups' Lucide icons (scale, pin, flag, blocks, puzzle, keyboard, wand-sparkles, trophy, arrow-down-to-line, car, castle, cloud-lightning, rocket).

## Release 123: Typing Golf (2026-11-22)

- An eighth game in the shared shell, at `/practice/typing-golf/` (`games/golf.js`, `games/golf-rules.js`, `pages/typing-golf-boot.js`). Nine holes, each a short public-domain text: the short course draws from about 90 proverbs of Preston's dictionary (18 to 48 characters), the long course from about 90 quotes (50 to 110), chosen by `src/_data/golfHoles.js` from texts any keyboard can type and carried on the page (`#gx-holes`). Literature, so no word filter.
- Rules: par is a hole's characters. Strokes are right keys and Backspaces. A wrong key is typed (struck through, boxed in red) and holds the cursor; keys typed while it stands are counted wrong and type nothing; Backspace takes it out, one stroke over par. Backspace over a right letter is a stroke, and retyping it another; with a modifier it takes back to the word's start for one stroke. Points a hole: 3 at par, 2 one over, 1 two over, none past (27 a perfect card); the score is the points. No clock.
- The shell gains two optional hooks: `round.backspace(word)`, given every Backspace whatever the line holds, and `summary().card`, a table under the end screen's numbers (`#gx-end-card`), here the scorecard. Keys `golf-short`, `golf-long`; `bestCount` is holes at par; the achievement `game-golf-clean` (Clean card).
- The guide's "How the games count" says golf is the one game where a wrong key must be deleted.
- Menus: Typing Golf takes Punctuation Storm's row in Play's Games, in both builds.
- Gate: `scripts/check-typing-golf.mjs` (`npm run typing-golf`); `check-games` plays both courses at both sizes and ends each from the pause menu.

## Release 122: Word Snake (2026-11-22)

- A seventh game in the shared shell, at `/practice/word-snake/` (`games/snake.js`, `games/snake-rules.js`, `pages/word-snake-boot.js`). The retired Word Snake (notes/games-review.md) was steered by typing direction words and crashed before a phone's keyboard was up; this one is new and shares only the name. `/practice/snake/` now redirects to it.
- Rules: the word's letters lie on a grid, one to a cell, three steps or more from the head. Typing the next letter sends the snake to it by the shortest way that crosses none of its body (a breadth-first search); typing ahead queues the letters in order, and until a letter is typed the snake goes straight on. The last letter eaten grows it by a cell and brings the next word. A hit (its body, or a wall in Classic) costs one of three lives, cuts it to three cells, and stops it until the next key (or a second, when a letter is already typed). It waits for the first key of the round too. Backspace takes back letters not yet eaten; the last letter stays on the line until eaten, so it can.
- Modes: Classic (walls; a step every 380 ms, 12 ms faster a word, to 150) and Calm (no walls, the snake comes back on the other side; a step every 420 ms always). 10 points a letter times the combo. Words of 3 to 4 letters, longer every 5 words, to 7. Keys `snake-classic`, `snake-calm`; the achievement `game-snake-25` (Long snake). Words from `loadWords("snake")`, with missed words and the word filter.
- DOM: a grid of 10 to 24 columns and 8 to 18 rows (about 30 px cells), fixed for a round; each cell of the snake eases to the next in the time of a step, and steps with reduced motion. Calm's edge is dashed.
- Menus: Word Snake takes Boss Battle's row in Play's Games, in both builds (the first game and the four newest).
- Gate: `scripts/check-word-snake.mjs` (`npm run word-snake`); `check-games` plays both modes at both sizes, ending each round from the pause menu, since a snake that waits after a hit never ends a round on its own.

## Release 121: Word Stack (2026-11-22)

- A sixth game in the shared shell, at `/practice/word-stack/` (`games/stack.js`, `games/stack-rules.js`, `pages/word-stack-boot.js`). The retired Word Stack (notes/games-review.md) asked for a word spelled by the tops of random columns and was rarely winnable; this one is new and shares only the name. `/practice/tetris/` now redirects to it.
- Rules: one word falls at a time as a block, a letter to a cell, sliding a column at a time and turning at the walls. The first right letter holds it over its columns (dashed cells show where each letter will land); the last letter drops it, and each letter falls to the bottom of its own column. A row with a letter in every column clears (100 points). A word that lands untyped scores nothing, breaks the combo and lands as blank cells, which keep their row from clearing. A short word falls sooner: a fall takes (5 + 0.9 per letter) seconds, shrinking with time to 45%. Words of 2 to 4 letters, longer every 25 seconds, up to 7.
- Modes: Classic (until a letter finds no room in its column) and Sprint (two minutes; a full well empties and breaks the combo). Keys `stack-classic`, `stack-sprint`; the achievement `game-tetris-10` (Full rows). Words from `loadWords("stack")` (`WORD_NEEDS.tetris`), with missed words and the word filter.
- The well is DOM: 10 columns and 8 to 14 rows, fixed for a round from the stage's size; letters at 62% of a cell (21 px on a 390 px phone). Reduced motion: the block steps a whole row at a time and no cell animates in.
- Menus: a group holds six links at most, so Play's Games now holds the first game and the four newest, and All games (`MENU_GAMES` in `src/_data/navigation.js`); without accounts Typing Race leaves the menu for All games, and the Play page's line says so. `check-menu-coverage` G and `check-signin-button` follow.
- Gate: `scripts/check-word-stack.mjs` (`npm run word-stack`); `check-games` plays it in both modes at both sizes.

## Past releases on the board and the roadmap (2026-11-21)

- The owner's ask of 21 November 2026 (TODO.md, "Past releases on the board"). The board's posts are rows of the account service (board_posts and board_updates, migration 0027), not files of the site, so this is two seed files for the owner to apply by hand, written by `scripts/board-past-releases.mjs` (`npm run board-past-releases`) from the What's new entries: `workers/api/seeds/board-past-releases.sql`, a Live post for each feature a visitor of either build can use (132, one feature to a post, from the entries of releases 1 to 118 and the fix entries; fixes on Problems, the rest on Ideas), each with its entry's labels, its entry's own lines as the summary, the entry's date and a Live status line of that date, and posts 2, 4, 5, 6 and 8 to 11 (releases 91 to 94 and 99) moved to Live with their entries; and `board-past-releases-accounts.sql`, the features of accounts alone (78) and posts 3, 7 and 12 to 17 (releases 95 to 98), for the day accounts launch, since until then the build visitors see has neither the features nor their entries.
- Both can be applied twice (a post is added only when none links the same entry under the same title, and moved only while not Live), and send no notice or push, as the rewrite of release 91 did. Once applied, Live lately on the roadmap lists them, since every one went live in the last 60 days.
- Gate: `check-board`, new section F (node), fails while the seed is stale or a post breaks the board's rules (a title of at most 120 characters with no dash, a summary of at most 2,000, an entry's name, no title twice, every entry with its posts). A new What's new entry therefore needs `npm run board-past-releases` in its commit. No What's new entry: nothing on the site changes until the owner applies the seed.

## Release 120: A tour of the site (2026-11-21)

- A guided tour, offered from the guide's Quick start (Take the tour) and from a Take the tour row in Learn's Lessons group (moved there at merge, so the build without accounts keeps no Account group), in both builds. Each step is a card beside a real control on its own page: the test, the mode bar, a finished run's results, Learn's lessons, the Library, a book (*Alice's Adventures in Wonderland*), Your texts, the games, Stats, Settings and Search, then the guide; with accounts, the account page and the leaderboards before the guide (12 steps, or 14). `src/assets/js/tour/steps.js` holds the steps; `tour/tour.js` draws the card; `tour/tour.css` is loaded only with it.
- The card is a non-modal dialog (role dialog, aria-modal false) with a heading that takes focus at each step; Back, Next (Done on the last step) and Leave are 44 px buttons; Esc leaves. The target gets an outline and the card's text as its description. On a computer the card sits below, beside or above the target, wherever it fits; on a phone it sits at the bottom of the screen above the tab bar, and the page scrolls the target into the space above it. Nothing is animated.
- On the results step the card first points at the text ("Type these ten words"), and moves to the results' figures when the run ends, without taking focus from the results card.
- State is `tt:tour` in localStorage, `{ on, step }`: a reload, or Take the tour after Leave or Esc, picks up at the same step; Done starts the next tour from the beginning. On a page that is not the step's, the card says where the tour stopped and Next goes back to it. `?tour` on any address starts or resumes it; `main.js` imports the tour only then, or while one is going, or when a Take the tour link is pressed.
- No line on the home page: plans/minimal-ui.md, decision 14, is the owner's "no newcomer line under the test", so the home page is not an entry point.
- Gate: `check-tour` (new, both builds; release-check's BOTH_BUILDS), at 390x844 and 1440x900: every step's target exists, the card never overlaps it and stays on screen (above the tab bar on a phone), focus, the 44 px buttons, the guide's sections, Next and Back across pages, a reload, Leave, Esc, Done, and no console error. `check-menu-coverage` takes the new row (G's rows and the panels' total, one more in each build).
## Fix: the test's choices on one phone screen (2026-11-22)

- The owner's request of 22 November 2026: "Right now I have to scroll the mode drop down, just make it full screen so no scrolling required or put some things two to a row as applicable." Under 768 px the sheet the mode button opens now covers the screen (no grip, no rounded top; its title and the 44 px Close at the top) and what it holds fits 390 by 844 and 360 by 640 with nothing to scroll, the row of pins and Recent included. The modes stay four to a row; the seconds or the words and Custom are five equal buttons (Custom was wider); a quote's and a dictionary entry's lengths three to a row, a dialogue's four; Punctuation and Numbers share a row, and Tape and Pin share one under Auto-advance, each a tile with its switch. The word list, the rules and the modifiers stay a grouped list. Under 720 px of height a row is 44 px rather than 48 and the gaps close up; under 390 px of width the modes are 14 px (a bold "Dictionary" needs it at 360); under 360 px the lengths go three to a row and the switches one to a row, and the body scrolls inside itself. From 768 px the sheet rises from the bottom as before. A swipe down closes it only when its body is at the top.
- The sheet's rules moved from components/test-bar.css to pages/practice.css (only the home page and the practice page have it), which takes them out of global.css.
- Gate: `check-mode-bar`, new section R.

## Fix: room for the results card's numbers on a phone (2026-11-22)

- The owner's screenshot: under 640 px the speed, accuracy and time shared one line, and "Under a minute today" pressed against the edge. The speed now has the first line, accuracy and time share the second in equal columns, and the today line may wrap (components/results-card.css).

## Fireworks on every new best (2026-11-22)

- The owner's request: fireworks-js on all personal bests. fx/best-fireworks.js plays one burst of 3.2 s over the page, loads the library only then, and is fixed, pointer-free and hidden from assistive technology. Called from the test's results card for a test's, an endurance length's and a mode's best, and from the game shell for every game (Star Shooter keeps its own, honoring the same switch).
- Never with prefers-reduced-motion, never when Settings, After a run, Fireworks on a new best (bestFireworks, on by default) is off, and not in a gate's browser unless it asks (window.__ttFireworks), so calm and the others measure the same page.
- Gate: check-best-fireworks.

## Release 119: short menus, and Play (2026-11-21)

The owner's answers to plans/menus.md, "A A A A A" (21 November 2026), all but the third (Settings in short pages), which is a later release.
- Short lists (answer 1): `src/_data/navigation.js` gives each group a `line` (written plainly, true in the build it is in; the Games line is worked out from `games.js`) and works out `page.groups`, `page.rows`, `page.flat`, `page.panel` and `groupPages`. A section's page (`src/menu.njk`) lists its groups, one row each with its line (`glist__sub`); each group of two links or more has a page of its own at `/menu/<section>/<group>/` (`src/menu-group.njk`, kept out of sitemap.xml), with the section's name to go back, its filled button where it holds one (Start typing on Type a test, Next lesson on Lessons) and its rows, with the same values and signed-in rules (`partials/menu/rows.njk`). A group of one link in a build is that link's row (You's Account without accounts is the Settings row). A section of one group (Play without accounts) lists the group's links itself. People, signed out, shows one Sign in row.
- Play (answer 2) takes Compete's place in the bar and the header, in both builds (icon `gamepad-2`). With accounts: Games (Catch the Word, Boss Battle, Punctuation Storm, Star Shooter, All games), Duels and races (Typing Race, Open duel at `/d/`), Leaderboards (Leaderboards, Ranked runs, Rating, Most improved, Weekly leagues), This week (Weekly hour, Your rival) and Together (Groups, Teams, Classes, Families). Without accounts: the five games and All games, one list. The games come from `games.js`, so Star Shooter and Punctuation Storm are rows now. The games left Learn, which keeps Lessons, Training, Drills and Challenges. `nav-current.js` says `play` for the games, `/practice/<game>/`, the boards, ranked runs, rating, leagues, most improved, weekly hour, teams, groups, classes, families, `/d/` and `/you/rival/`, and for every group page in its section. `/menu/compete` and `/menu/compete/` redirect to `/menu/play/` (301, `src/_redirects`). The back links of the boards and the together pages say Play. `lb/compete-values.js` writes its values on Play's group pages. Search files the games under Play.
- The calm standard (answer 4): `plans/quiet.md`, standard 11 and 12; `check-calm` F: every `/menu/` page at most 1.0 screens at 390 (no tolerance), and every link of the navigation at most three presses from the bar, worked out from the data; every group page is in `scripts/lib/calm/pages.mjs` with its ceilings. `menu-compete` gave way to `menu-play`.
- On a computer (answer 5): the header's panel is two columns, the groups (buttons with their title and line, `aria-expanded`, `aria-controls`) and the focused group's links beside them; hover (after 90 ms), focus or a press shows a group's links, the first group's when the panel opens; Up and Down move through the groups or a group's links, Right goes in, Left back out, Home and End; Tab goes through a group's links before the next group. Still the disclosure pattern, no ARIA menu. Settings sits after You's groups, with the switches, always in view (`panelTool`).
- Gates: `menu-coverage` (G: at most six groups, each with a line of no number and at most 64 characters, at most six links a group; 71 links with accounts and 51 without; J for the group pages; H: three presses on a phone), `menu-subtext` (F: the groups' lines), `calm` (F), `bottom-bar`, `signin-button`, `keyboard-paths`, `nav-scroll`, `account-card`, `search`, `layouts`, `typing-hour`, `teams`, `rival`, `leagues`, `most-improved`, `group-race`, `leaderboards-hub`, `classes`, `families`, `shared-boss`.
## Fix: the cursor stays on the page on a long text (2026-11-21)

- The owner's report: on a long text the page moved a little to keep the cursor in view, but not enough, and the cursor still went off the page. Three causes, each fixed in engine/renderer.js and held by check-caret-follow (two new cases, and the poem case, which failed on the live build at 905 px in a 700 px window):
  - near the end of the page there was no page left to scroll into: a blank block after the text grows as the scroll needs, for the length of a run, and goes with the results or a restart;
  - the text's place in the page was measured once and kept, so anything above it that grew left every later sum short: it is read again once a line (one rect read per line wrap; typing-perf still reads none per key);
  - a cursor already out of sight (a stanza's gap) eased back over several frames: it is put back at once. After each scroll settles, one look at the real cursor corrects what is left.

## Release 118: Fill in the blank (2026-11-21)

- Fill in the blank (`?mode=blank`, `&pz=<quote id>`): a quote of one sentence (40 to 120 characters, typeable, no filtered word) with one word of five letters or more, lower case and not the first, blanked; the word is picked by a hash of the quote's id, so a quote always blanks the same word. `puzzles/blank.js` chooses them at build time from `src/data/quotes.json` (`src/_data/blanks.js`, served as `/data/blanks.json` by `src/blanks-data.njk`), each row with the quote's author, work and year: 837 of 4,887 quotes today. The blank's letters are slots (`tt-char--blank`) until typed, judged as any letter; key hints are off and Ctrl+Enter shows the word only while the cursor is in it (`puzzle.hiding`). For a screen reader the prompt reads the sentence with "blank" in the word's place and the text is aria-hidden (`puzzle.shieldsText`, the new `srPrompt` kind). The run is under the person's own rules.
- Gate: `check-blank` (`npm run blank`).

## Release 117: Morse code (2026-11-21)

- Morse code (`?mode=morse&morse=words|letters&how=see|hear|both&speed=5|10|15|20`, `&pz=<seed>`), started from a form on /modes/ (a plain GET form, no script). `puzzles/morse.js` holds the International Morse Code's letters and digits and the PARIS timing (a dot 1200/w ms); five words of English 1k (2 to 6 letters, already passed by the word filter) or eight letters from a seed. Shown, each letter's dots and dashes are drawn as CSS shapes, so no typed dash is needed and the code reads the same in every font, each word labeled for a screen reader ("dot dash, dash dot dot"). Played, Web Audio plays a 600 Hz sine with 5 ms ramps; each word plays as the cursor reaches it, Play it again or Shift+Enter repeats it, and where the browser waits for a gesture the first key starts the sound and is not typed (as dictation does). Played only, the prompt shows the words' numbers and no code. Capitals do not count, so the run is assisted; bests by choice (`morse:words-10-see:assisted`).
- Gate: `check-morse` (`npm run morse`), with Web Audio replaced by a stand-in that records each tone's frequency and schedule.

## Release 116: Numbers and dates (2026-11-21)

- Numbers and dates (`?mode=numbers&numbers=counts|years|dates|mixed`, `&pz=<seed>`): five items in figures over their hidden words, the one the cursor is in marked (`aria-current`) and each labeled for a screen reader; the card lists each with its words. Generated in `puzzles/numbers.js`, written fresh: counts to the billions with no "and" and hyphens from twenty-one to ninety-nine, ordinals, years in pairs ("nineteen oh five", "nineteen hundred", "two thousand five", "twenty ten"), dates as "March third, nineteen twelve". Capitals and punctuation count, so the run is under the person's own rules; bests by kind (`numbers:dates:standard`).
- The house rule is in the guide under More modes. Gate: `check-numbers` (`npm run numbers`), which holds the rule to examples in Node and every round of every kind to its places.

## Release 115: Riddles (2026-11-21)

- Riddles (`?mode=riddle`, `&pz=<id>`): the first mode that hides its text. The riddle is the prompt, in a box above the text that the input is described by (`#tt-puzzle`, `aria-describedby`); the answer is the text, drawn as a line under each letter not yet typed (`html[data-puzzle-hide]`), aria-hidden while hidden, with no key hint and Read put away. A wrong key is a mark with no letter, as in a dictation. Ctrl+Enter or Show the word shows the word the cursor is in; the card counts it and the run sets no best. Capitals and punctuation do not count (the engine's two assists), so the run is assisted and its best is kept under `riddle:assisted`.
- Data: `scripts/import-riddles.mjs` writes `src/data/riddles.json` from the 47 riddles among the rhymes (their printings and rights carried over; two whose answers run past four words are left out) and 54 true riddles chosen by hand from Dean Rivers, *Conundrums, Riddles and Puzzles* (Penn, 1903; Project Gutenberg 52598, kept whole in `src/content/riddles/`), each found in the text word for word, with its line. The typed answer is the book's without a first article or full stop, in lower case.
- Guide: Riddles under More modes. Gate: `check-riddles` (`npm run riddles`).

## Release 114: Proverbs, and More modes (2026-11-21)

- A new page, More modes (`/modes/`, `src/modes.njk`): not in the menus, which hold 49 links at most (`check-menu-coverage` G), so it is in the site search (`search.js` PAGES), on the site map (Practice, with each mode) and in the guide. Short runs on the practice page at `/practice/?mode=<id>`, run by `pages/puzzle-run.js` the way `dictation-run.js` runs a dictation (text, start, each key, finish, card). The modes are listed in `puzzles/kinds.js`; their runs are practice (saved, counted toward stats, XP and streak, their own mode in history) and each keeps a best of its own in `profile.puzzleBests` by mode, choice and rule word, merged like `enduranceBests`. A run with a word shown (Ctrl+Enter) sets no best.
- Proverbs (`?mode=proverb`, `&pz=<id>` for one): 1,660 proverbs from Thomas Preston's *A Dictionary of English Proverbs and Proverbial Phrases* (Whittaker, 1880; Project Gutenberg 39281, kept whole in `src/content/proverbs/`), written to `src/data/proverbs.json` by `scripts/import-proverbs.mjs`. Preston gives no meanings, so none is written: the card says the subject word he files a proverb under, and his one bracketed gloss. Left out: verses, the 14 the idioms already hold, those with a filtered word, and those about women, wives, a people or a nation, beating or hanging.
- Guide: a More modes section after Dictation; Tests and practice names the modes. Gate: `check-proverbs` (`npm run proverbs`), with `scripts/lib/puzzle-gate.mjs` shared by the gates of the modes to come. Calm: `modes`.
## Release 113: link previews for /d/ and /f/ links (2026-11-21)

- `functions/d/[[code]].js` and `functions/f/[[code]].js` now share `lib/og/link-meta.js` (`servePage`): a person's browser (Sec-Fetch-Mode navigate and Dest document, `isBrowserNavigation` from `lib/og/s-meta.js`, as the short links decide) gets the shell as before, never cached, and nothing is asked. A link preview gets the shell with its title, description, og and twitter tags and canonical link rewritten (HTMLRewriter) from the account service's public facts for the code: "BrassKestrel482 challenges you: 87 wpm" with the build card for that speed (`resultCardPath`), or "BrassKestrel482 invites you to GuerillaType" with the default card. Cached five minutes (`Cache-Control: public, max-age=300`, the subrequest `cf.cacheTtl` 300, `Vary` on the two Sec-Fetch headers). An unknown, closed or cancelled code, no answer or an answer off-pattern: the shell's own tags, the site's default preview, no-store. The handle is checked against the server's pattern and the speed range-checked again.
- Account service: `GET /duels/open/:code/preview` (`{ handle, wpm, words }`, only a typed and open duel, no session read) and `GET /friends/invite/:code/preview` (`{ handle }`, only a live code), both public and `public, max-age=300`.
- `scripts/check-share-page.mjs` G allows `lib/og/link-meta.js`. Gates: `short-links` L (both links, with the built /d/ shell when present), `friend-invites` B and E, `open-duels` D; the shared cases are `scripts/lib/link-previews.mjs`, with a small stand-in for HTMLRewriter. Worker tests in `duels-part-two.test.ts` ("link previews"). The privacy page says what each preview shows.
- Owner, by hand: `npx wrangler deploy` in `workers/api` (no migration of its own). Until then a preview falls back to the site's default.

## Release 112: open duels, part two (2026-11-21)

- The maker's run as a second cursor (plans/sharing-friends-duels.md, release 97, left for later). Migration 0058 adds `open_duel_logs(code, log)`: the maker's keystroke log, kept when the maker's run is accepted, deleted with the duel (30 days after it closes) and the account. Release 97 kept only the replay's numbers, which can draw no more than a steady pace. `GET /duels/open/:code/ghost` (`{ log, wpm, board, seed }`, the same rules as the duel: typed by its maker, open, nobody blocked; public, so it works signed out). `pages/duel-run.js` (`openGhost`) plays the log through the real engine once with `share/replay.js` `reachTimes` and draws it as the pace cursor with `engine/crowd.js` `placeAt`, as the crowd of ghosts does; `practice-boot.js` puts `ranked.ghost()` in place of the usual pace cursor. A duel from before has no log, and the cursor keeps the maker's speed. The caption says whose cursor it is. The maker gets none.
- Rematch: `POST /duels/:id/rematch { avg? }`, either of the two, once the duel is over (both typed it, or its time ran out; a best of three once decided): a new duel of the same kind (plain, handicap or best of three) on a fresh seed, through the same checks as a new duel (`askDuel`, refactored out of `start`: friends, not blocked, duels on, one open at a time, a send). The other gets the usual `duel` notice, with `rematch: true`. Rematch on the duel's result (`#tt-duel-rematch`) and on a `duel_result` in the inbox.
- Best of three: `POST /duels { to, best: 3 }`, plain duels on `words-25` only (`bad_best` otherwise). Migration 0058 adds `duel_series(id, a_id, b_id, created_at)` and `duel_rounds(duel_id, series_id, round)`, also made on first use (`social/duel-series.ts`); a duel row is unchanged. The rules are `src/assets/js/social/best-of.js` (shared with the Worker): first to two round wins, a tie goes to nobody, three rounds at most, a round that closes untyped ends it. A done round opens the next at once, with a `duel` notice `{ best: 3, round }` to both and none of their sends spent. `GET /duels/:id` and the run's answer carry `series` (rounds, each with the other's speed only once both typed it, the score, the winner); `duel_result` notices carry the score. Block and the sweep delete a series. The new-duel sheet's Best of three switch (`#duel-new-best`) shows once the service knows it (`duelsPartTwo`), and turns the handicap off. The result shows every round (`#tt-duel-series`) and Type round N.
- Privacy page: the maker's keystrokes, raced as a second cursor; Rematch and a best of three, who sees them, Block, and 30 days. People's help.
- Gates: `open-duels` (new: A to F, F a browser against a stand-in service), in `release-check` both builds. Worker tests: `duels-part-two.test.ts` (new, 12). Owner, by hand: migration 0058, then `npx wrangler deploy`.
## Small fixes from the audit (2026-11-21)

- The guide's questions: three answers were no longer true (people's words appear in reviews and on the board; the accounts build has leaderboards; headings are in Inter). Each now says what is true in both builds.
- /endurance/, /long-run/ and /dictation/ had no stylesheet rule and loaded page-all.css (268 KB, every page partial); they now load page-tools.css (practice.css and section-page.css).
- The sitemap lists every page of the paginated lists (addAllPagesToCollections on shelves, language drills, first and last lines, the library's and quotes' further pages); /404.html and /contact-thanks/ say noindex.
- main.js imports the debug overlay only when ?debug=1 or tt:debug asks for it; the theme builder's name field has an aria-label; a stray tracked folder of screenshots, undefined/, is gone.
- Gate: check-site-hygiene (node, after a build).

## Release 111: more music and seven modifiers (2026-11-21)

- Music: seven more CC0 pieces by HoliznaCC0 from Free Music Archive's "Public Domain Lofi" (Into the Mist, Down Time, Still Life, Yet Again, Reminders, Infinite Echoes, Ease into Night), encoded by `scripts/make-bg-audio.mjs` as the others were (-20 LUFS, AAC-LC 96 kbps). The audio folder is now 39.2 MB of its 40 MB budget, so three more lo-fi pieces and Satie's first Gymnopédie (public domain, Musopen on Wikimedia Commons) wait in `scripts/bg-audio-sources.json` as candidates. FreePD, the first source asked for, has closed. The script takes `--only=ID,ID` to encode just the rows named, so the files already on the site stay byte for byte.
- Modifiers: Letters in reverse, Shuffled letters, Missing letters, Every other word hidden and Blurred words ahead (view), Breathing text and Wavy letters (motion). All CSS on `data-mods`; none changes the words, so the real word counts as right. Reverse and shuffle use flexbox `order`, so the renderer measures each letter where it is drawn; with Letters in reverse a bar cursor stands on a letter's right side (`_revWords`, read in `_measure`). Clashes and the reasons are in `engine/modifiers.js` and `notes/modifiers.md`. Gates: `modifiers` D, M, P2 and T; `settings-parity` N; `background-sound` A and C.
## Release 110: Star Shooter (2026-11-21)

- A fifth game at `/practice/star-shooter/` (`games/stars.js`, `games/stars-rules.js`, `pages/star-shooter-boot.js`), in the shared shell: words drift from every edge toward a ship in the middle, drawn on one canvas in the theme's ink and paper. The first letter picks the asteroid (no two share a first key), the ship turns and fires with each right key, the last letter destroys it. A word of 7 letters or more splits in two (`splitWord`: a syllable break near the middle, pieces of 3 or more letters, starting with keys no other asteroid holds, each passed by the word filter); an asteroid that reaches the ship costs a life.
- Modes: Classic (3 lives), Sprint (60 seconds), Survival (3 lives, pace 1.5 times, shield and slow every eighth asteroid). Keys `stars-classic`, `stars-sprint`, `stars-survival`; the achievement `game-stars-40` (Clear skies). Words from `loadWords("stars")` (`WORD_NEEDS.stars`).
- anime.js 4.5.0 (only `animate`, 32 KB) for the ship's turn, shots and bursts, and fireworks-js 2.10.8 for a new personal best, both MIT, vendored by `scripts/vendor-libs.mjs` into `src/assets/vendor/`, with their own `_headers` rules, THIRD-PARTY-NOTICES rows and the license page's line. Reduced motion draws none of it and never loads anime.js. The shell calls a game's optional `celebrate()` on a new personal best.
- Old `?mode=asteroids` on Catch the Word still leads to Catch the Word's Classic (notes/games-review.md); Star Shooter has its own address. On a phone it keeps three asteroids at most, words at 18 px, and every word's plate on the stage.
- Listed on the games page, the site map and the guide (no count of games any more); not in the menus, which hold 49 links at most (`check-menu-coverage` G), so like Punctuation Storm it is under All games. Also in calm (`star-shooter`), `check-games` (five games), `check-word-filter`. Gate: `check-star-shooter` (`npm run star-shooter`).
## Release 109: the desk's stats (2026-11-21)

The owner's own page, so What's new says nothing of it (`NO_ENTRY` in `scripts/check-changelog.mjs`).
- The desk has a fourth place, Stats (`#stats`; asked for as Insights, named by the copy guide's word): the number of accounts; the accounts active in the last 24 hours, 7 days and 30 days; new accounts a day for the last 30 days, as bars; totals (ranked runs this week and the four before, duels and open duels of the last 30 days, groups, friends who used an invite code still held, devices with notifications on, votes on board posts, and each inbox switch that is on); and the 50 newest handles, each with the day it joined and its last sync. Never an email or a provider's id.
- Service: `GET /desk/insights` (`workers/api/src/messages/insights.ts`), through `requireOwner`, so 404 to anyone else, and no-store. Active means a session used (`sessions.last_seen_at`), a sync (`profile_blobs`, `account_blobs`, `account_texts`) or a ranked run (`lb_runs.at`) in the window; deleted sessions can only make it miss an account. A total whose table is missing is left out, never sent as 0. No migration. Tests: `workers/api/test/insights.test.ts`.
- Privacy: If you sign in says what the owner sees on that page.
- The Worker must be deployed for Stats to answer; until then the desk's count tells the owner from anyone else, and Stats says the service needs release 109's version.
- Gate: `desk` I and N.
## Release 108: a line for news (2026-11-21)

- An announcement line above the header, one at a time, from its start day to its end day in the visitor's time, from a schedule kept with the site (src/_data/newsLines.js, 47 lines from November 30, 2026 to November 28, 2027). Close keeps it closed on that device (tt:announce-seen); nothing leaves the browser.
- Kept with the site, not on the account service, because a signed-out browser never asks the service anything. A page carries only the lines of the next 45 days, drawn before the first paint, so nothing moves.
- A gate's browser sees no line unless it asks (window.__ttAnnounce), so every other gate measures the same page every day. Gate: check-announcements (both builds).
## Release 107: More fairy tales, and all of Shakespeare's sonnets (2026-11-21)

- 44 more Grimm tales from Standard Ebooks' Household Tales (Margaret Hunt's translation) and 24 more Andersen tales from the Stickney edition (Project Gutenberg 32571 and 32572), added to `scripts/lib/short-stories.json` and imported by `scripts/import-short-stories.mjs` like the rest: 665 stories in all. Grimm's "The Golden Key" is left out, since George MacDonald's story of that name has the slug.
- `getPg` falls back to Project Gutenberg's mirror, gutenberg.pglaf.org, when www.gutenberg.org turns the request away; `pgExcerpt` still checks the heading lines.
- `openingCase` also lowers a run of up to four capitalized opening words before a lower-case one ("IN A VILLAGE there") and one word before a capital ("THE Flea"); six existing stories change their first word or words (a-friend-of-napoleon, a-house-in-the-country, hunted-down, shoes, the-ghost-in-master-bs-room, the-prince-has-the-mumps).
- Shakespeare's sonnets: the 149 the corpus lacked, from Standard Ebooks' Poetry by William Shakespeare (`text/sonnets.xhtml`), through the new `scripts/import-poems.mjs` and its list `scripts/lib/se-poems.json`; 18, 29, 73, 116 and 130 stay as they were. `npm run poetry` holds each to the edition when it is in `.cache/`.
- Lear's limericks and songs were not added as poems: all of them are already on the site as rhymes (`scripts/lib/rhymes.json`). Muir's My First Summer in the Sierra is already a library book, and Standard Ebooks has no other Muir.
- The guide, the license page and THIRD-PARTY-NOTICES.md now say the Library of Short Stories was the reading list for most of the stories, not all.
- release-102's What's new entry: "labelled" to "labeled", which `npm run voice` flagged.
## Release 106: signing in, made plain (2026-11-21)

- Signed out, the header has a labeled Sign in at every width, carrying the page it was pressed on (the owner replaced N7's rule on 21 November 2026). On a phone's test page it gives way to the test's controls, as Search does.
- The sign-in page opens with what an account adds, in three lines with Lucide icons (refresh-cw and key-round are new).
- Every way of signing in (Google, GitHub, the emailed link, a passkey) ends on the page it began from, through ?from=, which takes only a path of this site; the account service checks it again (safeRedirectPath).
- One card after a good run (10 wpm at 90% or better), signed out, at most once a week, with Create an account and Not now, which puts it away for good. Its two keys stay in the browser (tt:account-invite).
- Gates: check-account-invite (new, both builds); check-signin-button A now asks for the button.

## Releases 100 to 104, and the dictation fix (2026-11-21)

From the owner's iPhone screenshots of 21 November 2026 (plans in the session's plan, releases 100 to 104).
- 100: with a picture, the shared link rides in the share's text (`withLink` in `share/share.js`), since an app that takes a file drops a separate url; the text names the run's setup from the results card (`setup` into `shareText`), never the bare word "test". Gates: `share-flow` B, `short-links` J.
- 101: the build's preview cards are one a speed, 202 in all, `/og/result/<wpm>.png`, drawn by the run card's layout (`card.js` grid variant through `runCard`, an invitation in place of the numbers), no accuracy band; paths in `r-meta.js`, `share.js`, `dynamic-card.js`; alt text names only the speed. Gates: `og-images`, `og-render`, `share-page`, `share-sheet`, `stats-share`, `share-local-png`.
- 102: `chartBlock` in `lib/og/run-card.js`: a speed axis with three ticks in the unit, a seconds axis, raw speed dashed (`rawSeries`, from the run detail), a key; every label the card's own text, since resvg draws no text inside an embedded SVG.
- 103: the renderer's follow measures `visualViewport` (height and offsetTop), and follows again when it resizes, so the phone's own keyboard and its bar never hide the line. Gate: `caret-follow`, a 400 px visual viewport in a 700 px window.
- 104: `clockText` ("4:12:09", "1d 08:07:09"); the hub's two resets are tiles (`.lb-reset`), the Daily first; Your boards and each board's page say "Resets in 4:12:09". Gates: `leaderboards-hub` R and F, `leaderboards`.
- Dictation's first word: `createSpeaker` (`a11y/speech.js`) cancels only when something is speaking, waits 80 ms after a cancel, and wakes the engine with one silent line before the first. Gate: `check-dictation`.

## Release 99: On this day (2026-11-21)

- Board post 6 (plans/sharing-friends-duels.md, release 99). `src/_data/onThisDay.js` reads each speech's full date (309; 298 have a pick to type, `speechPick` now exported from `dailyPicks.js`) into `/data/on-this-day.json`; `today.js` `onThisDayPick` uses the reader's own date, one each year in turn when several share it, else the nearest within three days. Coverage in `notes/on-this-day.md`: 145 days exactly, 333 within three days.
- Not done: authors' birth and death dates (Q14). The site holds none, and a list needs a source and the owner's review; it is in TODO.md.
- Gate: `check-today`, new section O (real dates, real speeches, what to type, coverage never under 145, the pick's rules).

## Release 98: Link previews that name you (2026-11-21)

- Board post 12 (plans/sharing-friends-duels.md, release 98, Q6: no paid plan). `lib/og/r-meta.js`: a run whose link names its sharer (`by`) says so in the title (", by <handle>"), the description ("typed by <handle>") and the image's alt text; the image is still the build's card. Cards per mode and length were dropped: about 9,600 more files would pass the 20,000 Cloudflare Pages takes in one deploy (the build holds 18,936). The plan records it.
- Gate: `check-share-page` E (named and not named).

## Release 97: Open duels (2026-11-21)

- Board post 17 (plans/sharing-friends-duels.md, release 97; the owner's answers Q11, Q12 and Q13). The account service (`social/open-duels.ts`, migration 0056, also made on first use): `POST /duels/open` (at most 3 open, 7 days, a fresh seed on `words-25`), `GET /duels/open/:code` (public; the maker's alone until they type it; the maker sees every counted run by handle, anyone else the maker and their own), `POST /duels/open/:code/run { log, count }` (replayed by `checkedRun`; counted unless `count` is false, once an account). The hourly sweep tells the maker once when it closes (`open_duel`, push group Duels and races) and deletes it 30 days on. Routes before `/duels/:id`.
- The site: `/d/` and `/d/<code>` (`src/d.njk`, `functions/d/[[code]].js`, `_routes.json`, the profile bundle; `pages/open-duel-page.js`): make one; to its maker, Type it first, then the link, its QR code (`lib/og/qr.js`), Share, Copy and Who took it; to anyone else, the maker's speed and Type it, with Count my run (on) saying the maker will see your handle. `/practice/?open=<code>[&count=0]` runs it (`pages/duel-run.js`, the OPEN kind, the one kind that runs signed out: compared in the browser, sent nowhere). People links Make an open duel. The inbox's line and Open. The privacy page, "Open duels".
- Not done from the plan: racing the maker's ghost cursor on the duel's text; the duel compares speeds at the end. Rematch and best of three are left for later.
- Tests: Worker `open-duels.test.ts` (new, 4). Owner, by hand: migration 0056, then the Worker deploy.

## Release 96: Finding friends (2026-11-21)

- Board posts 13 to 16 (plans/sharing-friends-duels.md, release 96; the owner's answers Q8, Q9 and Q10). Still no search, no directory, no contact import and no email; a stranger still cannot send anything.
- The account service (`social/invites.ts`, migration 0055 `friend_invites` and `friends_known`, both also made on first use): `POST`/`GET`/`DELETE /friends/invite`, `GET /friends/invite/:code` (public, limited; a blocked person's code answers as unknown), `POST /friends/invite/:code` (both follows at once, any request either way answered, the limit of 100 kept on both sides), `GET`/`PUT /friends/known`. A code is eight characters with no look-alikes, written XXXX-XXXX (`social/invites.js`); one live code an account; 7 days or 10 friends.
- The site: `/f/<code>` (`src/f.njk`, `functions/f/[[code]].js` copied from /p/, `_routes.json`, the profile bundle), whose page shows the inviter's handle and picture and Add friend, or Sign in, then open the link again (no return after sign-in yet). People (`you-friends-people.njk`, `pages/find-friends.js`): Invite a friend with its QR code drawn by `lib/og/qr.js`, dark on white in every theme; A friend's code; People you have met (`social/met.js`, `tt:met`, 30 days, from duels, groups and raced runs; leaderboards' strangers left out); People your friends know, a switch and up to 10 people with friends in common.
- The privacy page, "Finding friends"; People's help.
- Tests: Worker `invites.test.ts` (new, 8).
- Owner, by hand: migration 0055, then the Worker deploy.

## Release 95: Starred leaderboards (2026-11-21)

- Board posts 3 and 7 (plans/sharing-friends-duels.md, release 95). A star is a pin of kind "board" (engine/pins.js), so it lives in the profile and needs no account; the leaderboards page draws Your boards from it (`pages/leaderboards-hub.js`, `#lb-hub-mine`): each board's reset to the second (`lb/countdown.js`), and signed in, "You: 4th" or "Not run yet today/this week" from the hub's `me`.
- The account service: migration 0054 (`lb_stars`, and `inbox_prefs.boards`, off), both also made on first use (`lb/stars-table.ts`), so a Worker deployed before the migration still answers. `GET`/`PUT /lb/stars` (`lb/stars.ts`): at most 12 real boards, kept only while the switch is on, deleted when it goes off. The hourly sweep's `notifyResets`: at 00:17 UTC, one `lb_reset` notice per person naming the starred boards that reset (the Daily every day, a test's and the weekly boards on Monday, the text of the year on January 1), ref `lb_reset:<day>`, replaced if the sweep runs twice.
- The browser sends the list when the switch is turned on (`pages/inbox-page.js`) and after a board's pin changes (`pins.js`, `lb/stars.js syncStars`, signed in only).
- Inbox: the switch Starred boards reset (off), its help, the notice's words and Open (to /leaderboards/). Push: a sixth group, Starred leaderboards (on, since the notice comes only to someone who asked), in Settings and the guide. Privacy page: the starred boards kept while the switch is on.
- Gates and tests: Worker `lb-stars.test.ts` (new, 6), `inbox.test.ts` and `push.test.ts` (the new switch and group); `check-push` (six groups).
- Owner, by hand: in `workers/api`, `npx wrangler d1 migrations apply guerillatype --remote` (migration 0054), then `npx wrangler deploy`.

## Release 94: A share card that shows your whole run (2026-11-21)

- The owner's complaint that the share image and options were poor, and the answers Q4, Q5, Q7 and Q9 of 21 November 2026 (plans/sharing-friends-duels.md, release 94). Board posts 8 to 11.
- `lib/og/run-card.js`, a new satori tree, drawn in the browser only (`share/local-card.js` `renderRunPng`, through `render.js`'s new `renderTreePng`; `renderSvg`/`renderPng` and `card.js` untouched, so the build's grid cards keep every byte). Wide 1200 by 630, Square 1080 by 1080, Story 1080 by 1920; light (the site's paper and ink) and dark (the Dark theme's), by the page's `color-scheme`. The speed and raw speed in the person's unit, accuracy, consistency, the words or the time, a speed line from the run's own seconds (`detail.series.wpm`, in the unit), the mode, language and layout, a personal best mark, the handle and picture only when the run names you, and the words only for a text of your own or a public text (`src=`).
- `lib/og/qr.js`, a QR encoder written for the site (Q9): byte mode, level M, versions 1 to 10 (213 bytes). Checked against the standard's worked example (format bits, Reed-Solomon of HELLO WORLD 1-M) and read back by an independent decoder at versions 1, 3, 5, 8, 9 and 10, and off the drawn story cards in both themes. The story card's code is dark on white in both themes, and points at the short link when there is one, else the link without its "#" part; a link too long for version 10 draws no code.
- The sheet (`share/share.js`): `setRunCard()` (set by `pages/practice-boot.js` after the run detail, cleared by `wireResultShare`), the card's picture with words for screen readers, the sizes as a segmented radio group (`tt:share-size`), Copy the image (`ClipboardItem`, handed a promise inside the press), and Save the image and the system menu carrying the run card. On a phone, a run of your own now opens the sheet on the card and Share, not the system menu at once, since drawing the card outlasts a press; the system menu follows Share. A refused menu is said in the sheet.
- Not done from the plan: Discord, Instagram and TikTok as destinations. None has a web address that takes a picture; Copy the image and Save the image with the phone's menu cover them.
- The guide's Share paragraph (`partials/guide/test-behavior.md`).
- Gates: `check-share-flow` A (the card, its three sizes, remembered, Save and Copy the image at the size) and B rewritten (the sheet on the card first, then the system menu with the card at each size).

## The faded label's grey strip (2026-11-21)

- The owner's screenshot from an iPhone: while a test runs, a narrow grey strip of the header's label ("Words · 10") stayed at its left edge after it faded. Not seen in Chromium; Safari repainted only the part the run buttons cover as they animate in. The label (`test-bar.css`, in the header) now has `will-change: opacity`, so its fade is composited whole, and no background while a run is on.
- Gate: `check-quiet-header`, H.1: the faded label's layer and background, and the header's own color in the label's left edge, clear of the run buttons, at each width. To be confirmed on an iPhone, since the gates run Chromium.

## Release 93: Reset countdowns to the second (2026-11-21)

- Board post 2 (plans/sharing-friends-duels.md, release 93; the owner's answer Q3: the seconds tick under reduced motion too). `lb/countdown.js`: `leftText()` ("4 h 12 min 09 s", "3 days 4 h 05 min 09 s", "9 s"), `resetSecondsText()`, `whenText()` (the hour, the weekday within a week, else the date, "your time"), `hubLines()` and `tick()`, one timer on the second, stopped while the tab is hidden.
- The hub (`src/leaderboards.njk`, `pages/leaderboards-hub.js`): two lines under the language, "This week's boards reset in ..." and "The Daily resets in ...", their room kept before the script fills them, by the service's clock from the hub's `now` once it answers (else the device's), and the figures loaded again when a reset passes. No Worker change: the resets come from `periodEnd()`, as the boards' own do.
- Each board's page (`pages/leaderboards-boot.js`): "Resets in 4 h 12 min 09 s", ticking each second; the ticking line is `aria-hidden`, and `#lb-reset-said` beside it reads "Resets at 7:00 PM your time.", changed only at the reset. Leagues, Most improved, Time typed and Skill and the Ranked runs page keep the minute (`resetText`).
- plans/leaderboards.md's countdown rule (each minute) now records the change.
- Gates: `check-leaderboards-hub`, new sections R (node) and F (browser: the two lines, ticking, still for screen readers, under reduced motion, 12 px, nothing cut short at 390 px); `check-leaderboards`, the Polish daily board's and the text of the year's lines to the second.

## Release 92: Vote and follow counts on every post (2026-11-21)

- Board post 4 (plans/sharing-friends-duels.md, release 92; the owner's answers Q1 and Q2 of 21 November 2026). A post's votes and follows show from 1 (`POST_COUNT_FLOOR` in `board/fields.js`, `shownPost` in the Worker's `board/votes.ts`); the asks through the contact form stay at 10 (`COUNT_FLOOR`), as does every count about people elsewhere. plans/board.md's rule records the exception.
- The public post gains `followers` (`publicPost` in `board/routes.ts`, `cleanPublicPost`), as does `GET /board/:n/me`, so a post's page repaints both after Vote or Follow. `countsText()` writes "24 votes, 31 following", "1 vote, 1 following" or "3 following"; `countLine()` puts it before the asks.
- On /board/ and /roadmap/ the counts are a second line under the title (`board-row__counts`), in the build's rows and the latest alike; the roadmap's value column, which held "N votes", is gone, so a long count never squeezes a title on a phone. The `roadmapVotes` filter is now `boardCounts`.
- Two sentences changed with their gate (`check-votes`): the board's How the board works ("Each post shows how many voted and how many follow it, never who.") and the privacy page ("The board shows only how many voted and how many follow, never who.").
- Gates: `check-votes` and `check-roadmap`; Worker tests `board-votes.test.ts` (votes and follows from 1, Follow off counted apart) and `board.test.ts` (the public fields). Owner, by hand: `npx wrangler deploy` in `workers/api`; until then the service sends no follow count and votes only from 10, and the pages show what it sends.

## Release 91: Time typed today on the results card (2026-11-21)

- Board post 5, planned with the owner on 21 November 2026 (plans/sharing-friends-duels.md, release 91). Under the time measure, smaller (12 px), "Under a minute today", "18 min today" or "1 h 5 min today": `typedTodayText()` in `engine/daily-goal.js`, from today's local bucket of `profile.daily`, `timeMs` only (the tests' time, as Stats' summary counts it; games' `gameMs` left out, which the daily goal counts). Drawn only for a saved run, which the bucket already holds, and only where the card shows Time.
- `metricHtml` (`util/results-layout.js`) takes an optional `sub`; `.results__today` in `results-card.css` (not `.results__sub`, which is the lines above the numbers), and the side's numbers align at the top when one is drawn, so accuracy and time still read along one line.
- Gate: `check-results-card`, new section M (the three wordings, 12 px, the line of numbers, the card still within 360x640, no line without Time).
- The roadmap rewritten the same day, one feature to a post (plans/sharing-friends-duels.md, step 0), straight in the board's tables: posts 2 to 6 retitled and summarized, post 5 to Building and 6 to Planned with their status lines, post 3 split (7, the notice), and 8 to 17 added, Planned. Written directly, so the two status changes sent no notice or push to post 5's sender or post 6's follower.

## Release 90: Webster's words and Dictionary mode (2026-11-17)

- The owner's decision of 17 November 2026 (every choice in plans/boards.md, "Release 90, Webster's words and Dictionary mode"). Source: Webster's Revised Unabridged Dictionary (1913), Project Gutenberg ebook 29765 (not GCIDE, which is GPL), read from the PGLAF mirror (sha256 4d9c7a6f...b91873a) and kept byte for byte as `src/content/dictionary/webster-1913.txt`; `scripts/import-webster.mjs` (with `scripts/lib/webster.mjs`) writes the mode's 64 files, the word lists and `notes/data/webster-report.json`, repeatably.
- Dictionary, a fifth test in the mode bar after Dialogue and a row in Practice's Type a test: one entry a test, "lucid (adj.): Shining; bright; resplendent.", the first definition in living use, without pronunciation, etymology or examples of use; Today, short (under 60 characters), medium (under 110), long (up to 260) or any. 30,780 of 113,298 entries kept: headwords books still print (10 Standard Ebooks editions), no cross-references, abbreviations or untypeable characters; 214 held back by the word filter, 168 by HOLD_TERMS and 85 by a hand-read skip list (`scripts/lib/webster-skip.json`). 3.8 MB, 52 to 64 KB a file, about 20 KB compressed.
- Today's word by the UTC day; missed words (under 95% accuracy, or unfinished) come back after 1, 3 and 7 days on this device (`tt:dictionary-review`), and the card says when. A best per length (`dictionary:<length>`, `len: "e:<length>"`), in Stats and history; first paint with no shift; the command line, Pin and Recent know the mode.
- Word lists: Uncommon words (9,640, not in English 50k), Long words (7,603, 10 to 14 letters) and nine field lists (Zoology 676 to Architecture 118, every label with 100 words or more), each modern by the library's Standard Ebooks editions and VarCon, through the word filter, HOLD_TERMS and LIST_STEMS, credited as public domain on their pages, the card, /wordlists/, /license/ and THIRD-PARTY-NOTICES.md.
- The check of the English lists against the dictionary (the report lists every word not in it: 6 of en-1k, all words the language gained since) took 17 junk tokens out of English 20k and 82 out of 50k (Roman numerals, abbreviations, "situ", "grep", "regex", "pwned", "warez"), now in the builder's English stoplist. The slurs and sexual words it found that the filter missed went into the word filter by the owner's yes (17 November 2026): 22 words (the 20 found and the plurals "gringos" and "hotties"), which took 5 out of English 20k (refilled from the ranking, still 19,983) and 22 out of 50k (now 49,896); `notes/word-filter-removed.md` lists them.
- English, every word (`en-every`, the owner's ask of 17 November 2026): 68,018 words, mostly rare, in alphabetical order: the 30,184 Webster headwords of at most 14 letters that pass the lists' modern check, every word of English 1k to 50k and advanced of at most 14 letters too (the 475 longer ones, all from 50k, ran a 320 px phone's line off the screen), and 9,102 plurals and -s, -ed, -ing, -er and -est forms of all of them that the Standard Ebooks editions print in lower case in 3 or more books (-ed and -ing only for a word the dictionary calls a verb, -est only for an adjective or adverb), through the word filter. Written by `scripts/import-webster.mjs` (`--check` covers it). It holds wordfreq's words, so it is CC BY-SA 4.0, its licence and credits (Webster's, wordfreq, Tatoeba) in its own file (0.76 MB, about 188 KB compressed, one file as English 50k is), on its page, the card's Details, /wordlists/, /license/ and THIRD-PARTY-NOTICES.md. In the English group of /wordlists/ and both pickers, in search and the guide; `check-dictionary` and `check-word-lists` hold it.
- Gate: `npm run dictionary`, in release-check's BOTH_BUILDS; `check-mode-bar`, `check-practice-shift`, `check-combinations`, `check-menu-coverage`, `check-modifiers` and `check-word-lists` follow it; The guide's Practice modes and Settings, /license/, /wordlists/ and What's new (release 90).

## Release 89: Reports kept and caches cleared (2026-11-17)

- Accounts on only (TODO section 4's two open questions, answered by the owner on 17 November 2026: "do what is best" and "yes clear cache"; every decision in plans/boards.md, "Release 89, reports kept and caches cleared").
- Reports on a leaderboard entry (`lb_flags`): kept 180 days from when the report was made, and 30 days from the entry's removal by Remove my entries, whichever ends first; deleting the reported account or the reporter's deletes them at once, as before (the foreign keys cascade). Reporting the entry again makes the report anew. `src/lb/reports.ts` (`markReportsGone` from DELETE /lb/me, `writeReport` from POST /lb/report, `sweepReports` from the hourly sweep). Migration `0053_report_retention.sql` adds `lb_flags.entry_gone_at` and two indexes; until it is applied the Worker keeps each report to its 180 days.
- Caches: Cloudflare keeps no copy of the Worker's answers (nothing is put in its cache), so there is nothing to delete or purge there, and no token is needed. A proof (GET /lb/:board/proof/:handle) is now `no-store`, so a removed one is a 404 for everyone at once. The answers that list entries (a board, the hub, the weekly hour, Most improved, the rating, Time typed and Skill) are now `private, max-age=60` (`boardHeaders` in `social/common.ts`): the browser that asked keeps its minute, and no shared cache keeps them.
- The privacy page (Leaderboards; Reports, blocks and friends; How long) and What's new (release 89). Gate: `check-share-copy` pins the new sentences. Tests in `workers/api/test/reports.test.ts`.


## Release 88: Time typed and skill boards (2026-11-17)

- Accounts on only (TODO's "XP leaderboards"; the owner's decision of 17 November 2026; every choice in plans/boards.md, "Release 88, Time typed and skill boards"). Two boards in a sixth group of the leaderboards hub, Time and skill, each opening a board view at /leaderboards/?board=time-typed or ?board=skill (skill-<lang>), painted by `pages/leaderboards-time-skill.js`, with its own Filters (the window for Time typed; the language and layout for Skill) and pinned row. The rules are in `engine/time-skill.js`, shared by the page and the Worker.
- Time typed: the replayed length (first key to last) of each ranked run with a ticket (the weekly hour's too), duel's run and group race's run the Worker accepts, at 95% accuracy or better, no longer than its test can be, and not overlapping the last run counted (`lb_time_clock`, moved in the same statement); only for accounts with the 90-minute mark and an entry on a board. Today, this week, this month and this year, UTC. No daily cap.
- Skill: skill XP worked out by the Worker from the last 20 accepted ranked runs per language and layout (timed and word tests of the ranked words, 30 seconds or more, sent with a layout): each run's effective speed as skill.js reads it (raw / (1 + 4 x missed share)), the last 3,000 keystrokes, chars-weighted with skill.js's damping, XP = 100 x speed + 10 x and 10 x the speed (capped 150) for the key and word parts + 5 x consistency. Listed from 3 runs and 800 keystrokes. Standing: not swept.
- Worker: GET /lb/time-typed?period=, GET /lb/skill?lang=&layout=, two rows added to GET /lb/hub (`src/lb/time-skill.ts`); Remove my entries deletes both; the hourly sweep deletes ended windows. Tables `lb_time`, `lb_time_clock`, `lb_skill_runs`, `lb_skill`, migration `0052_time_skill.sql`, also made on first use. Tests in `workers/api/test/time-skill.test.ts`.
- The privacy page (Time typed and skill; How long), the guide (Time typed and skill; the hub's paragraph), the hub's footnote and the page's description, and What's new (release 88). Gate: `npm run time-skill-boards`, in release-check's BOTH_BUILDS; `check-leaderboards-hub` follows the sixth group.

## Release 87: A qualifying run is offered to its board (2026-11-17)

- Accounts on only (the owner's request of 17 November 2026; every decision in plans/boards.md, "Release 87, a qualifying run is offered to its board"). Signed in, a time or word test from the main page's mode bar whose setup is exactly a ranked board's (`lb/qualifying.js`, `qualifyingBoard`: the length, `<lang>-1k` of a ranked language or a code list's 60 seconds, punctuation and numbers together on the 60-second board, no modifier, no British spelling, a known layout, every `RANKED_ENGINE` setting) types that board's text from a ticket's seed, and its card is a ranked run's (`pages/ranked-run.js`, `quiet`), with Submit when the browser's own replay says the service would take it. Anything else, signed out, or no ticket in hand when the text is drawn: an ordinary test, and nothing is said.
- `pages/qualifying-run.js`: a ticket is asked for (`POST /lb/ticket`, quiet) when a test with a board's setup is shown and none is in hand, kept in `gt:qualifying-tickets` for its account until its text is drawn or it has less than half its life (and the run's length and a minute) left, and asked at most once every 10 seconds; a refusal waits 30 seconds, an account under a day old an hour. The page's first text (the early script's) is never one. `take()` never waits. Unspent tickets are swept by the existing hourly sweep. No change to the Worker.
- `practice-boot.js`: four one-line hooks (the module loaded with the gt-api tag only, `buildText` takes the board's text after the first text, the card, and no auto-advance for a run on a ticket).
- The guide's Ranked runs has a paragraph; What's new (release 87). Gate: `npm run qualifying-runs` (node half: the rule against all 553 boards a test from the bar can be, every single change never offered, the 46 others never; browser half against a stand-in service), in `release-check`'s BOTH_BUILDS. `check-changelog` waits for 80, 83 and 84 and takes 85 and 86 (both released unnumbered) as having no entry.
## Release 80: A quieter test header (2026-11-17)

- The owner's answers of 17 November 2026 to the board (https://claude.ai/artifact/9yoPF61CHsL7HDuCbURjh3): every recommendation, H.1 A to H.6 A; every decision made in the building is in plans/boards.md, "Release 80, a quieter test header".
- Phone header (H.1, H.6): the mark, the mode label in full, sound and the Menu. Restart, Pause and End test show only while a run goes, standing in the room the label leaves as it fades (200 ms, at once with reduced motion), beside the actions group so sound and the Menu never move. The label clips, never an ellipsis; under 360 px, when it overflows, it shows its short form ("120 s", "50 words", "Quote", "Dialogue"): `data-full` and `data-short` on `#tt-mode-summary-text`, fitted by `window.ttFitSummary` (typing-shell.njk) on each write, on resize and when fonts load.
- The test's More menu is gone (H.2; `shell/more-menu.njk` deleted). Auto-advance, Tape and Pin are switches in a third group of Options (`data-group="setup"`), so in the phone's sheet too; a test with no modes (a lesson, a drill, a book, your texts, a challenge, a ranked run) now has Options alone in the bar (`#tt-mode-bar[data-mode=""]`), and below 1,024 px the label button is the sliders alone. Suggest to a friend is a row of the results card's More after Share (`#tt-suggest`, accounts on, signed in). Settings, Search, the guide and Contact are in the main menu as they were.
- Computer during a run (H.3, H.4): from 768 px, on a page with the test bar, the site header and the bar fade together by opacity over 200 ms (test-bar.css), back on a mouse move (nav.js's `data-awake`), on focus inside either, and at the run's end. The line above the text (`.tt-live-acts` in typing-shell.njk) holds Restart, Pause, End test and sound in the muted grey while a run goes, its room kept before and after; the bar's own Restart, sound and mode controls stay hidden during the run, and its Pause and End test are a phone's alone. Pause is painted on every `[data-tt-pause]`.
- Sound (H.5): a new `#tt-sound` beside Restart is the menu's Sound switch (`data-sound-switch`, `aria-pressed`); while a background sound is chosen the background sound's button takes its place (`#tt-bg-btn`, and `#tt-live-bg` in the run's line, both wired by bg-sound-ui.js).
- Words: the guide (Practice modes, Mobile, Search, Settings, Test behavior, Modifiers, Pins, Suggestions), Settings' Auto-advance line, the `?` list's line for Esc with Quick restart on Esc, the empty Pinned page and a stale toast; What's new (release 80).
- Gates: `npm run quiet-header` (new, in release-check's BOTH_BUILDS) holds H.1 to H.6 at 320, 390 and 1440 px, with no layout shift as the header fades and returns. `check-mode-bar`, `check-quick-menu`, `check-auto-advance`, `check-background-sound`, `check-bottom-bar`, `check-overlay-panels`, `check-pinned`, `check-long-text`, `check-search`, `check-settings-effects`, `check-suggest-handicap`, `check-alignment`, `check-leaderboards`, `check-read-mode`, `check-custom-chapters` and `check-item-pages` follow the change; calm's open-more state and its ceilings file are gone. `check-changelog` waits for nothing.
## Release 83: Add friend, in plain sight (2026-11-17)

- Add friend, accounts on only (TODO's "Add friend, in plain sight", the owner, 15 November 2026; built without a board on the owner's word of 17 November, every decision in plans/boards.md, "Release 83, Add friend in plain sight"). A request is a follow not yet returned, with a notice: one press follows and puts a `friend_ask` notice in the other's inbox, named, with Accept and Decline. The button says Add friend, Request sent, Accept request or Friends (`social/add-friend.js`, in place of `social/follow.js`); never on your own handle, for anyone blocked either way, or signed out (where there is room it says "Sign in to add friends").
- Where: a public profile and a leaderboard row's sheet (in Follow's place), a run on /r/ that names its typist, each member of your groups, a duel's and a bracket duel's result, Friend requests at the top of Friends (the followers you have not followed back, with Accept and Decline), People's Add by handle, and the inbox. Not on the leaderboards hub, whose rows are each one link.
- Worker: POST /friends/:handle/ask, POST /friends/:handle/decline, GET /friends/state?h= (`src/social/friend-asks.ts`). A request is one of the day's 20 sends; one person reaches another's inbox with a request at most once in 30 days; Decline removes their follow and the notice, and they are not told (their button says Request sent for those 30 days). A block deletes requests both ways; the sweep deletes them after 30 days. New table `friend_asks`, migration `0050_friend_asks.sql`, also made on first use. The notice stands while the request does (inbox.ts STANDING) and notifies devices in the asks group, renamed "Asks and friend requests".
- The privacy page (Reports, blocks and friends; the inbox; How long), the guide, the inbox's and Friends' help, and What's new (release 83).
- Gate: `npm run add-friend` (node half always; browser half with accounts against a stand-in service), in `release-check`'s BOTH_BUILDS. Worker tests: `workers/api/test/friend-asks.test.ts`. `check-leaderboards`, `check-public-profile`, `check-you-picture`, `check-social`, `check-share-copy` and `check-push` follow the new words. Owner, by hand: migration 0050 with the others, and the Worker deployed with the site.
## Release 84: Ninety minutes before any leaderboard (2026-11-17)

- The owner's rule of 15 November 2026 (TODO.md), built on the owner's word of 17 November; every decision in plans/boards.md, "Release 84, ninety minutes before any leaderboard". A person's runs go on a leaderboard, any board, only once they have typed for 90 minutes in all, in any mode, in the profiles in their account; the runs that go on are still replayed as before.
- The source of the 90 minutes: the Worker reads the copies of the profiles the account already syncs (`profile_blobs` and R2), and from each copy that device's own part of every day's time typed, `own.daily[day].timeMs + gameMs`, at most 24 hours a day (`src/assets/js/engine/ninety.js`, `typedMsOfCopy`, shared with the site). Their sum is what Stats shows. Nothing is sent for it, and no figure the browser makes up at the moment of a ranked run is believed. Limits: a copy is still the browser's writing, so a script could forge one (the 24 hours of an account's age and the replay of every placed run still hold); a profile kept on one device only does not count; typing counts once synced.
- Worker (`src/lb/ninety.ts`): the copies are read only while the account is under its 90 minutes, up to 16 MB inflated each, and nothing of them is kept; once reached, one mark, `lb_ready (user_id)` (migration `0051_ninety_minutes.sql`, also made on first use), and the copies are never read for this again, even if a profile leaves later. POST /lb/ticket gives any board's ticket with `wait: { leftMs, minutes }` while some is left, and refuses the weekly hour's (403 `not_ninety`) before its one start a week is spent; POST /lb/submit refuses with 403 `not_ninety` (with `leftMs` and `minutes`) before a ticket is spent, quote boards too; GET /lb/mine carries `wait`; new GET /lb/ready. `HttpError` can carry extra fields in its answer.
- A ranked run typed before the 90 minutes is not placed, now or later (the plainer rule). Its card says "Not submitted: this run counts toward your 90 minutes, not on a board." and how many minutes are left after it, with no Submit; the next run syncs first, so its ticket counts this one. A quote's card shows the same line in place of Submit. The board's own line says "You are not on this board yet." and how much is left; the Ranked runs page has one line under its list. The words: "12 minutes more of any typing, and your runs go on the boards."
- The guide (Ranked runs, How ranking works; the public page's "never reads your synced data" became "does not check them"), the privacy page (The 90 minutes before the boards) and What's new (release 84).
- Gate: `npm run ninety-minutes` (node half always; browser half with accounts against a stand-in service), in `release-check`'s BOTH_BUILDS. Worker tests: `workers/api/test/ninety.test.ts`; the shared test sign-in marks an account as there. `check-leaderboards` marks its day-old accounts as there too. `check-changelog` waits for 80 and 83.

## Release 82: Dialogue mode (2026-11-16)

- Dialogue, a fourth test in the mode bar beside Quote and a row in Practice's Type a test (the owner's request of 16 November 2026; every decision in plans/boards.md, "Release 82, Dialogue mode"): one passage of spoken lines a test, from the short stories and the books of fiction (no speeches, plays, poems, songs or nonfiction), in short (under 250 characters), medium (under 500), long (up to 900) or any. Each speech is a line of its own; the edition's own words, curly quotes and dashes, typed with the plain keys.
- Found at build time (`scripts/lib/dialogue.mjs`, called from `writeBookParts` so every file is read once): exchanges of speaking paragraphs in double curly quotes, from their first paragraph, whole or as much as fits, ending where a speech ends; no headings, footnote marks, markup, untypeable characters or words over 20 characters (a 320 px line holds 21); at most 3 short, 2 medium and 1 long a work, spread evenly; duplicates kept once. 9,103 passages from 1,630 works (496 stories, 1,134 books), written to `/data/dialogue/0.json` to `63.json` by the hash of each id (`src/assets/js/engine/dialogue.js`), about 5 MB in all, 59 to 92 KB a file (about 28 KB compressed); a test fetches one.
- A test with a personal best per length (`dialogue:<length>|-|-|rule|layout`, runs recorded with `len: "g:<length>"`), in Stats under Dialogue and in history; view modifiers, Memory, tape and the rules apply, word modifiers do not. Restart, Next passage and auto-advance bring another of the same length; `?did=` opens one by its id. The caption names author and work; the card's Details, Source row: the work (linked to its page), author, chapter, and Read it in the book, which opens the reader at `#ch=&page=`.
- First paint: `early-data.njk` asks for one dialogue file at random and `typing-shell.njk` draws a passage of the remembered length (`tt:first-test` `dl`) with its caption, so nothing shifts. The phone sheet's modes go four to a row. A quote test's Options shows its icon alone at every width, and below 1,200 px the bar's choices sit closer, so a quote test's bar stays on one line from 1,024 to 1,440 px.
- The command line, Pin and Recent know the mode. The guide's Practice modes and What's new (release 82).
- Gate: `npm run dialogue` (node half on the passages; browser half: the mode runs, credits and links its work, the reader opens there, Next passage, no shift, the menu row), in `release-check`'s BOTH_BUILDS. `check-mode-bar`, `check-practice-shift`, `check-combinations` and `check-menu-coverage` (the menu's total, by one row in both builds) follow it. `check-changelog` waits for 79, 80 and 81.
## Release 81: Every leaderboard on one page (2026-11-16)

- The leaderboards hub, accounts on only (plans/boards.md, "Release 81, the leaderboards hub"; the owner's request of 16 November 2026, built without a board, every decision recorded there). `/leaderboards/` with no board in the address lists every board in five groups (Today, this week, and this year; Timed; Words; Quotes; Code: `HUB_GROUPS` in `lb/boards.js`, drawn from `_data/leaderboardHub.js`), each row its name, this period's leader, how many are on it and, signed in, your place, and a link to `/leaderboards/?board=<id>`. One Language control at the top (tt:lb-lang, shared with Filters and Ranked runs; before any choice, the word list setting's language when it has boards). Placeholders hold the figures' room, so nothing moves when they arrive.
- The board view (any address with `?board=`, unchanged) goes back to the hub: its first link is All leaderboards. One line of inline script picks the view before anything is drawn (`data-view` on `#lb`). `pages/leaderboards-boot.js` paints a board as before and hands the hub to `pages/leaderboards-hub.js`.
- Worker: GET /lb/hub?lang= (`src/lb/hub.ts`), one statement with window functions: each board's count and first unblocked entry in the period it opens on (`openPeriod`), and with a session your own rank. Public and cached for a minute signed out, private signed in, limited as GET /lb/:board is. An older Worker answers 404 and the hub lists the names alone, saying nothing.
- The privacy page's "Looking at the boards" names what the first page asks for; the guide's How ranking works has a paragraph on the hub; What's new (release 81).
- Gate: `npm run leaderboards-hub` (node half always; browser half with accounts against a stand-in service), in `release-check`'s BOTH_BUILDS. Worker tests: `workers/api/test/lb-hub.test.ts`. `check-leaderboards` B opens the hub first, then a board from it. `check-changelog` waits for 79 and 80.

## Release 78: Notifications on your devices (2026-11-16)

- Web push, accounts on only (plans/boards.md, "Release 78, notifications on people's devices"; every recommendation, P.1 A to P.6 A, as drawn). Off until a person turns it on, on each device; the browser's permission is asked only after a press of Turn on or of On this device.
- Settings, Account, Notifications (a sub-page; `partials/settings/account.njk`, `pages/push-settings.js`): On this device; Tell me about, five switches (Duels and races, Replies to my messages, Asks from friends on; Reactions and runs, Board news off), and New messages on the desk for the owner's account alone (P.6); Quiet hours, on, 10 PM to 8 AM, with From and Until. Each device keeps its own, with the account service; nothing is in the profile.
- The inbox's offer (P.2): "Get these on this device?" with Turn on and Not now at the top of the inbox once something has arrived, while this device is off and the service is ready; Not now hides it for 30 days on this device (`gt:push-offer-later`). On an iPhone or iPad outside the Home Screen app, the two steps of P.5 stand in place of Turn on. A notification opens `/you/inbox/#notice-<id>`, which marks that notice; the owner's kind opens the desk's thread.
- Worker (`src/push/`): GET, PUT and DELETE /push/subscription; `push_devices`, migration 0049 and made on first use, one row a device tied to the session that turned it on (foreign keys to the session and the account), deleted on turning off, signing out of the device, Sign out everywhere, the session's end, the account's deletion, and a push service's 404 or 410. Web Push written with WebCrypto, no package: VAPID (RFC 8292, ES256) and aes128gcm (RFC 8291, RFC 8188), tested against RFC 8291's own vector. Every notice is pushed from `putNotice` (and from the board's news and a bracket's or relay's turn, which write notices in bulk), by the kind's group in `social/push-rules.js`, shared with the site: who and what (P.3), at most one every 15 minutes with the rest gathered into the next, nothing in quiet hours and nothing later for them (P.4, a small per-device state; the hourly sweep sends what was held, and opening the inbox clears it). Only the browsers' own push services are posted to. Without VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY and VAPID_SUBJECT, every route answers push_not_ready and the site offers nothing. `scripts/push-keys.mjs` makes the key pair.
- The service worker shows a notification on `push` and opens its address on `notificationclick`, in the build with accounts only; its caching rules are unchanged.
- The privacy page (a paragraph, Notifications on your devices, and a sentence in How long), the guide (Notifications, under Accounts) and What's new (release 78).
- Gate: `npm run push` (node half always; browser half in both builds with a stand-in service), in `release-check`'s BOTH_BUILDS. Worker tests: `workers/api/test/push.test.ts`. `check-changelog` waits for 70 and 74 to 77.
## Release 77: The owner's desk, designed again (2026-11-16)

- The desk (/desk/), the owner's own tool, with no entry on What's new (plans/boards.md, "Release 77, the desk designed again"; D.1 A to D.7 A and the owner's notes). On a computer, three columns: the places (Messages, Board, Write a post), the list and the open item, each list on its own scroll; on a phone, one screen at a time with a way back.
- Messages: status as chips on one line (Open, Answered, Closed, Archived, with counts) and Kind in a sheet; a row is bold with a dot while the thread is new to the owner. A thread offers Publish to board, publishing a review or a note, Archive and the reply; its ⋯ sheet holds Close, Archive, Mark as about security or privacy, and Delete, last and in red.
- A post's page in titled sections (The post, Your response, Priorities, Linked messages, History), with Votes, Asks, Age and Estimate as four figures at its top (under 10 shown as "under 10"), Open on the board as a link under the title, and one Save in a bar at the foot that counts the unsaved changes, with Discard. Each hint is a line under its field, tied by aria-describedby, and becomes the error in place. Take it down is last in the post's ⋯ sheet, in red, and asks for the typed word delete; Archive and Merge are there too.
- The board on the desk: Current and Archived, and the sort as chips (Newest, Votes, Asks, Age, Size); each row leads with the figure sorted by, with its status, and Late past its estimate. Write a post shows the board's card as it is typed. The site's 16 px text and 44 px rows throughout.
- The archive: a message or a post can be archived and unarchived on the desk. Nothing changes for a sender, nothing is deleted, the 180 days are unchanged, and the public board and roadmap show an archived post as before. A sender's answer brings an archived thread back.
- The owner's account is told of each new message and each answer in its inbox (notice kind "desk", with Open to the thread on the desk), and a Desk row with the count of new threads appears under You for the owner's account only, drawn at run time (`src/assets/js/desk-row.js`), so no public page holds a word of the desk.
- Worker: migration `0048_desk_archive.sql` (`messages.archived_at`, `messages.owner_read_at`, table `board_archive`); GET /desk/count; POST and DELETE /desk/messages/:id/archive and /desk/board/:n/archive; `desk` in GET /inbox/count for the owner alone. Tests: `workers/api/test/desk.test.ts`. Gate: `npm run desk` (both builds), and check-messages, check-board and check-similar-posts follow the new markup.
## Release 70: Family groups (2026-11-16)

- Families, with accounts on, built on classes' rules (plans/boards.md, "School features", 70.6 A and 70.7 A, with 70.2 A to 70.5 A and the board's two family screens; the owner's addition that a family's maker sets the same work). /families/: Join a family for everyone; signed in, the families you made, Make a family (what you will see of each member, and the box "I am an adult in this household."), and the families your account is in. /families/family/?id=: the maker's view, with "Everyone here was told...", the code with when it ends, New code and Copy code, the goal and Change the goal (15 to 120 minutes a week each, 60 at first), the work, and This week: You (from this browser, sent nowhere) and each member's minutes, "goal met" or what is left, speed and accuracy. A member's row asks to take them out; Close the family asks for a typed word.
- /families/join/: the notice that the maker sees your minutes, speed, accuracy and goal comes first, before the code and after joining (70.3 A). A code works once and ends in seven days (70.4 A). Signed in, you join with your account (13 or older); otherwise with no account, as a pupil joins a class, and this browser keeps a key (`tt:families`, `social/family-place.js`). The summary is the class's with fewer parts (`FAMILY_FIELDS`: minutes this week, speed, accuracy, and whether the work is done).
- Reused, not copied: the work's kinds, names, done rule and Start it (`social/classes.js`), the Set work sheet (`partials/you/work-sheet.njk` and `pages/work-sheet.js`, which the class page now uses too), the card on Practice (`social/class-work-card.js`, now "From your class" and "From your family"), the place store (`social/places.js`, under both `class-place.js` and `family-place.js`), the summary builder (`stats/class-summary.js`), and on the Worker the codes, keys, names, work and summaries of `social/classes.ts`.
- Groups has a Families row beside Classes, shown signed out too. The privacy page has a part, Families, and its two sentences on what leaves your device, and the guide's, now name a family; the guide has Families.
- Worker: GET and POST /families, POST /families/find and /families/join (with the session when there is one), GET and DELETE /families/:id, POST /families/:id/code, PUT /families/:id/goal, PUT and DELETE /families/:id/work and /families/:id/me, DELETE /families/:id/members/:member, PUT and DELETE /family-members/me (`src/social/families.ts`). Migration 0042 (held for 70; the Worker also makes the tables on first use). A family is deleted a year after its last visit. An older Worker answers 404: "Families are not ready yet. Try again later."
- Gate: `npm run families` (node half always; browser half in both builds, with a stand-in service), which also holds that the work, codes and summary are the class's own. Worker tests: `workers/api/test/families.test.ts`. `check-classes`, `check-share-copy` and `check-progress-link` follow the changed sentences and the shared sheet's ids. `check-changelog` waits for 74 and 76.

## Release 75: Classes (2026-11-16)

- Classes, with accounts on (plans/boards.md, "School features", S.1 A to S.7 A, and the board's drawings; every recommendation, with the owner's addition of Training and adaptive mode as work). /classes/: Join a class for everyone, and signed in, your classes and Make a class, a sheet with what you will see of each pupil and the box "I am a teacher, or another adult in charge of these pupils." (S.2 A); the site names the class and gives it a code such as QTR-4827. /classes/class/?id=: the teacher's view, with the code and Copy code, Another name, the work and "Done by N of M", and each pupil's lessons passed, minutes this week, speed and accuracy; a pupil's row opens their five weakest keys and Take out (S.4 A). Close the class and Take out ask for a typed word.
- A pupil needs no account (S.3 A): /classes/join/ takes the code, names the class, and Join hands this browser a key, kept for the open profile in `tt:classes` (`social/class-place.js`). The service picks the pupil's name, which only the teacher and the pupil see. The browser sends only the summary (`stats/class-summary.js`, checked by `social/classes.js` checkSummary): lessons passed, speed and accuracy over the last 30 runs, minutes this week, the five weakest keys and whether the work is done, when Practice or Join a class opens and a few seconds after a run. Leave the class (a typed word) deletes the place at once (S.6 A).
- Work (S.5 A): one piece at a time, a stage of the course, a timed or word test of the site's lengths, Training (letter practice) or adaptive practice. A card, "From your class", sits at the top of Practice and the home page, with Start it, until this profile has done it: a stage when every lesson in it is passed, the rest by one run since the work was set.
- The age question (S.1 A): signed out, Account asks "Before you make an account: are you 13 or older?" before any way to sign in, once in each browser, and keeps only the answer there (`tt:age13`). No says accounts are for people 13 or older and offers Join a class.
- Groups has a Classes row, shown signed out too; no menu row until release 76 lays out the menu. The privacy page has a part, Classes, and its two sentences on what leaves your device name being in a class; the guide has Classes, and a sentence on the age question; Delete everything says a place in a class stays.
- Worker: GET and POST /classes, POST /classes/find and /classes/join, PUT and DELETE /pupils/me, GET and DELETE /classes/:id, POST /classes/:id/name, PUT and DELETE /classes/:id/work, DELETE /classes/:id/pupils/:pupil (`src/social/classes.ts`). Migration 0047 (the Worker also makes the tables on first use). A class is deleted a year after its last visit by the hourly sweep. An older Worker answers 404: the pages say "Classes are not ready yet. Try again later."
- Gate: `npm run classes` (node half always; browser half in both builds, with a stand-in service). Worker tests: `workers/api/test/classes.test.ts`. `check-account-card`, `check-public-profile` and `check-sync-e2e` answer the age question first; `check-share-copy` and `check-progress-link` pin the changed privacy sentences. `check-changelog` waits for 70, 74 and 76.
## Release 74: Popular passages (2026-11-16)

- A book's details (the sheet its cover or information button opens) show Popular passages, accounts on only (plans/boards.md, "Release 74, popular passages"; the owner said yes to every recommendation of the tier 11 board on 16 November 2026): the three passages most counted (74.6 A), each a row with its first words, "14 times" and a link to a test of that passage alone (`/practice/?book=<slug>&ch=<c>&p=p<n>`). Hidden until the service answers with one counted 10 times or more; asked the first time the details open. Books, stories, speeches and plays, every text typed as a site book.
- Count passages, a switch in Settings under Privacy, accounts on only (74.5 A), off until turned on (74.2 A), kept in `tt:count-passages`. With it on, and Count my visits on, no Do Not Track and no Global Privacy Control, a passage counts once for this device (74.3 A) when a highlight is made on it (the paragraph it starts in, reader or practice page; `gt:highlight-made` from highlights/controller.js) or a run types it to the end (practice-boot.js, not a run flagged as too fast). `engine/popular-passages.js`, shared with the Worker, sends `{ b: slug, c: chapter, p: [paragraph indexes] }` and nothing else (74.4 A), without credentials or referrer; the passages this device sent are kept in `tt:passages-counted` (at most 5,000).
- Worker: POST /totals/passages (origin check, TOTALS_LIMIT, 512-byte cap, up to 40 paragraphs of one chapter) and GET /totals/passages/:book (the three highest counts, none under 10; cached five minutes), in `src/totals/passages.ts`. Migration 0046, `popular_passages (book, ch, para, n)`, also made on first use; nothing joins a person, device or time to a passage, and nothing ages out, so no sweep.
- The privacy promise gains one sentence (74.1 A), at the end of its first item with accounts on; the privacy page's Site totals has a paragraph, Popular passages, and its list of what stays on this device names the switch and the passages sent. The guide's Privacy settings has one sentence on Count passages. No menu row.
- Gate: `npm run popular-passages` (node half always; browser half in both builds, with a stand-in service). Worker tests: `workers/api/test/popular-passages.test.ts`. `check-changelog` waits for 70, 75 and 76.
## Release 76: The whole menu, laid out again (2026-11-16)

- Every section's menu in titled groups of at most five rows, at most five groups, every page a row (plans/boards.md, "Release 76, the menu laid out again"; every recommendation, M.1 A to M.6 A and N.1 A to N.4 A). `src/_data/navigation.js` holds the groups; `pageBreak`, `pageRow` and `page.list` are gone, since every section page now lists its groups under their names, as the panel does. Rows of the account's carry `signedIn`, which `src/menu.njk` turns into `data-signed-in-only`, in place of the old CSS rule that hid groups by address.
- Compete: Boards (Leaderboards, Ranked runs, Rating, Most improved, Weekly leagues), This week (Weekly hour, Your rival), Together (Groups, Teams; a comment marks where Classes, 75, and Families, 70, go). Weekly hour, Your rival and Teams are real rows (M.3): `lb/compete-values.js` writes the hour's countdown from the clock alone, and, signed in, the rival's day (GET /rival, "Practiced today" or "Not yet today") and the team's place (GET /teams, `teamRowText` in `social/teams.js`). `lb/hour-row.js` and `social/team-row.js` are gone; `social/rival-row.js` is `social/rival-day.js`, which keeps only the day this browser typed (PUT /rival/day). The Rival page is titled Your rival and goes back to Compete.
- Group race left Compete's menu for each group's own rows on Groups (M.4): a Group race row to `/groups/race/#race-<id>-h`. /groups/race/ is now an item of Groups, with the breadcrumb and BreadcrumbList back to it. Nothing uses `only: "group"` now; the mark (`social/in-group.js`) stays for a row that will.
- You: Messages (Inbox, Messages, Ideas and problems), Your progress (Stats, Personal bests, Achievements, Highlights and notes, Share my progress), People (Friends, Books together, Your public page), Yours (Pinned, Your collections, Your picture), Account (Account, Settings). Your picture is a menu row now, drawn with its disc and name on the You page (the row of its own at the top of the page went).
- Library: The whole site (Today, Shelves, This season's book, Site totals) and its four groups as before (N.1, N.4); /totals/ goes back to Library and marks it current. Learn: Lessons, Training (Letter practice, Adaptive practice, Training), Drills, Challenges, Games (N.2); Practice: Type a test (Start typing, Today's quote, Your texts) and Other ways to type (Endurance, Dictation). `nav-current.js` puts letter and adaptive practice in Learn, the weekly hour and the teams in Compete.
- From 768 px a panel shows its groups side by side as columns (M.6): one column a group from 1024 px, three to a row below it; a note too long for its column goes under its link.
- The footer is five links on one line: Guide, What's new, Contact, Privacy, Site map (N.3). Terms and License are on the site map and in a line at the foot of the privacy page; search still finds them by their old words. The people-online line is under the links on a phone and at the right of their line from 768 px.
- The guide says where things are now (Compete → Your rival, Compete → Teams, Compete → Weekly hour, each group's Group race row, Site totals under Library, letter practice in Learn's Training, Share my progress under You, the phone's tabs and the header's panels). The privacy page's rival and teams sentences name Compete.
- Gates changed with the design: `check-menu-coverage` (G: groups of at most five, at most five, the board's group names and rows, 64 links with accounts on and 47 without, the five-link footer, Terms and License on the privacy page and the site map; H: every place a tab and a row away; J: every section page lists all its rows under titled groups), `check-signin-button`, `check-header-panels`, `check-online`, `check-group-race`, `check-rival`, `check-teams`, `check-typing-hour`, `check-most-improved`, `check-share-copy`. `check-changelog` now waits for 70, 74 and 75, built after 76. No migration.

## Release 73: A private progress link (2026-11-16)

- Share my progress, a row in Stats' list of reports beside Print stats, with accounts on (plans/boards.md, "Release 73, a private progress link"; every recommendation). /you/progress-link/: off until made; Make a link sends a snapshot of the open profile (`stats/progress-snapshot.js`): speed and accuracy over the last 30 runs that count, days practiced, and the five weakest keys (lowest accuracy of those pressed 20 times or more, the space bar left out), each with its accuracy and speed (73.4 A). No account needed (73.2 A): this browser keeps the code and the key for each profile in `tt:progress-links`, so Update with my latest stats and Withdraw work only from here. One link at a time for each profile (73.6 A). A link lasts 30 days, one fixed length, and Update starts the days again (73.1 A). Withdraw asks once, "Withdraw this link?", with Keep the link (73.5 A).
- The link's page, /p/<code>: "A typist's progress", no name (73.3 A); Now (speed, accuracy, days practiced), Weakest keys, the day it ends and the day it was taken. A Pages Function (`functions/p/[[code]].js`, no imports) serves the static shell for any code with no-store, noindex and no referrer; the page asks the service without a cookie and loads no analytics. Withdrawn, past its end or never made: "This link has ended".
- Worker: GET and POST /progress, GET, PUT and DELETE /progress/:code (`src/progress/routes.ts`), anonymous, rate-limited by address through SOCIAL_LIMIT. `social/progress-link.js`, shared with the site, refuses any snapshot with more than the allowed parts. It keeps the code, the key's SHA-256, the snapshot, the day taken and the end; GET is never cached; the hourly sweep deletes a link past its end. Migration 0045 (0033 to 0044 are other branches'). An older Worker answers 404: the page says "Progress links are not ready yet. Try again later."
- The privacy page has a part, A progress link, and names the key in what stays on this device; the sentences on what leaves your device name making a progress link (privacy page and guide; `check-share-copy` pins changed with them). The guide has Share my progress under Stats. Delete everything says a progress link stays until it ends.
- Gate: `npm run progress-link` (node half always; browser half in both builds, with a stand-in service). Worker tests: `workers/api/test/progress.test.ts`. `check-changelog` now waits for 62 to 72, built on their own branches.

## Release 72: A quiet ticker on the site totals page (2026-11-16)

- One line under the title of /totals/ (accounts on only; plans/boards.md, "Release 72, a quiet ticker"; every recommendation of the tier 11 board): "Someone finished *Moby-Dick* a few minutes ago.", "Someone set a personal best a few minutes ago." or "Someone passed a lesson stage a few minutes ago." (72.2 A), a book named only from the site's own list (72.4 A). Set once when the page opens, with the numbers; no timer, no switch, no animation (72.3 A). Hidden with nothing to say.
- `engine/ticker.js`, shared with the Worker: the events, the answer and the line. A book read to its end (the read mark, gt:book-finished) sends `{ e: "book", b: slug }` from main.js; the run that passes the last lesson of a stage still to pass sends `{ e: "stage" }` from practice-boot.js; a personal best comes from the run's record (`p: 1`) with nothing more sent. Without credentials or referrer, and nothing with Count my visits off, Do Not Track or Global Privacy Control.
- Worker: POST /totals/event (origin check, TOTALS_LIMIT, 256-byte cap) and GET /totals/ticker (events more than 5 and at most 15 minutes old, newest first, five at most, no time, none on a UTC day of fewer than 10 finished runs; cached a minute). Migration 0044 (0033 to 0041 and 0043 belong to other unmerged releases, 0042 is held for 70): `ticker (m, kind, book)`, one row a minute and kind, also made on first use; rows go 16 minutes after their minute, with the next event and by the hourly sweep.
- The guide (Site totals, Count my visits and the privacy summary) and the privacy page say what is sent and kept. Gate: `npm run ticker` (node half always; browser half in both builds with a stand-in service). Worker tests: `workers/api/test/ticker.test.ts`. `share-copy` pins the guide's privacy summary with its new clause.

## Release 71: Votes with fixed answers (2026-11-16)

- A vote at the top of Ideas and problems, one at a time, only with accounts (plans/boards.md, "Release 71"; every recommendation of the tier 11 board). The owner writes each question, its two to six answers and its days in `src/assets/js/votes/list.js`; `votes/rules.js`, shared with the Worker, checks the list (no two votes overlap), picks the vote to show (the last to open; open from the start of `opens` to the end of `closes`, UTC; a closed vote's result stays until the next opens, 71.4 A) and works out the result: whole percents adding up to 100, and nothing under 10 votes, not even the count. The first vote, "Which keyboard layout do you use?", as the board drew it, opens November 23 and closes November 29, 2026.
- The board gets a Vote group with one row, the question and Open or Closed, hidden until the Worker answers with a vote (71.1 A, no menu row). The row opens /board/vote/, built only with accounts: the answers as rows with a radio and Vote; signed out, Sign in to vote; an account under a day old, "Voting opens 24 hours after an account is created."; after voting, each answer's share with a bar, and a check beside your own answer kept in this browser only (`gt:vote-answers`, 71.3 A); under 10 votes, "Results show when at least 10 people have voted."; closed under 10, "Fewer than 10 people voted, so there is no result." An older Worker (404) gets "Votes are not ready yet. Try again later." Its help sheet, How a vote works, has four short entries.
- Worker: GET /votes (public, no cookie, cached a minute; the result only once closed), GET /votes/me (this account's mark, the result once it has voted), POST /votes/:id { answer } (fixed answers only, an account a day old, while open; 409 on a second vote). Migration 0043: `vote_marks` (vote and account, no answer, no time) and `vote_tallies` (vote, answer, count, no account), both WITHOUT ROWID, with nothing joining them (71.2 A); the count is added in the same batch as the mark, only when the mark is new. The hourly sweep deletes the marks of every vote but the open one; the counts stay, and a deleted account's answer stays in them.
- Gate: `npm run fixed-votes` (node half on the rules, the Worker's source, the words and the privacy page; browser half in both builds with a stand-in service). Worker tests: `workers/api/test/fixed-votes.test.ts`. The privacy page says what is kept and for how long.

## Release 69: A shared boss (2026-11-16)

- A group's boss, with accounts on (plans/boards.md, "Release 69, a shared boss"; every recommendation of q69). Each group on Groups gets a Boss row to `/group-boss/?group=<id>`, the board's drawing: the boss's own Lucide icon and name from Boss Battle, the health left as a bar and in words, the days left, Type to hurt the boss (to the ranked runs), and Your part this week (69.3 A). The maker has Start a boss (Boss Battle's five, 69.4 A; 2,000 health per member, 69.1 A; it first comes on the next Monday, or today on a Monday) and Stop the boss. A win leaves a mark, Bosses beaten, on the group and on the boss's page (69.5 A); a week the boss stands leaves nothing, and it comes back at full health every Monday until stopped. Compete's panel is unchanged: no menu row.
- Damage is one point for each correct character in a counted run, at most 500 a run (69.2 A), counted by the Worker's own replay: a ranked run with a ticket (POST /lb/submit), a duel's run and a group race's run. A quote's own board takes runs without a ticket, so the same run could be resent; it does no damage. The health is 2,000 times the members the group has now, and the total is the sum of the current members' parts, so a member who leaves takes both with them.
- Worker: GET, POST and DELETE /groups/:id/boss (`src/social/shared-boss.ts`), `recordBossDamage` from lb submit, duels and group races, `boss` and `bossWins` on GET /groups, deletions on leave, remove, block and close, and the hourly sweep deletes a week's parts once it is over. Migration 0041 (0032 to 0040 are releases 61 to 68 and 55). The rules and words are `src/assets/js/social/shared-boss.js`, shared by the Worker and the site. An older Worker answers 404: the page says "Shared bosses are not ready yet. Try again later." and Groups shows no Boss row.
- Gate: `npm run shared-boss` (node always; with BASE_URL, the page against a stand-in service in either build), in BOTH_BUILDS. Worker tests: `workers/api/test/shared-boss.test.ts`. The guide and the privacy page each gain a paragraph (accounts on), and the privacy page's How long a sentence.
## Release 68: Brackets and relays (2026-11-16)

- Brackets and relays inside a group, at /bracket/?g=<group> and /relay/?g=<group> with accounts on (plans/boards.md, "Release 68, brackets and relays"; every recommendation of the tier 10 board). No menu row: Compete's panel is full. Each group on Groups has a Bracket row and a Relay row ("None yet", "Your turn", "Under way" or "Ended") to its page, whose way back takes the group's name, as drawn; the guide links both.
- A bracket: the group's maker starts it (one send of the day's 20), every joined member is seeded at random (68.1 A), and a bracket is the smallest power of two that holds everyone, with byes in the first round. Each duel is 25 common words (the duel's board), typed once by each and replayed by the Worker. A round lasts three days (68.2 A); the next round opens as soon as every duel of this one is decided. A duel is decided only when both have typed it, when one side is a bye or has left, or when the round's time is up: the one who typed goes through, and if neither did, one picked at random. Plain: the faster goes through, then the more accurate, then a random pick. The handicap of release 58 is off unless the maker turns it on (68.4 A); then the larger share over one's own average wins, a draw within half a point going to the more accurate. Anyone can leave at any time, and their opponent goes through.
- A relay: the maker starts it (one send); the Worker picks 100 common words (words-100) and splits them into one part for each joined member, in an order it draws at random (68.3 A). The parts go in order; the member whose turn it is has 24 hours. One who leaves, or lets the time run out, is out, and the next member in the order takes the part (68.5 A), with any later part of theirs; with nobody left, the relay ends unfinished. Each part is replayed against its own slice of the text, and the relay's time is the sum of the replayed parts, never a figure the browser sends.
- Every member, the maker too, has one inbox notice for each bracket and relay (kinds `bracket` and `relay`), which comes back unread when a duel or a part is theirs to type, with Type it. The maker's starts read.
- Worker: POST and GET /groups/:id/bracket, POST /brackets/:id/leave, GET /bracket-matches/:id, POST /bracket-matches/:id/run, POST and GET /groups/:id/relay, GET /relays/:id, POST /relays/:id/run, POST /relays/:id/leave (`src/social/bracket.ts`, `relay.ts`, `group-games.ts`); GET /groups adds `bracket` and `relay` to each group; the inbox has the two new kinds; `checkedRun` takes a part of the text and returns the replay's time. Leaving a group, being removed or a block takes a member out of its brackets and relays and deletes their bracket speeds; closing a group deletes both; the hourly sweep deletes either 30 days after it began. Migration 0040. An older Worker answers 404: each page says "Brackets are not ready yet. Try again later." or "Relays are not ready yet. Try again later.", and Groups shows no rows.
- The practice page types a bracket's duel at /practice/?bracket=<id> and a relay's part at /practice/?relay=<id> (pages/duel-run.js), as a duel and a group race are typed.
- Gate: `npm run brackets` (node half on the rules and the sources; browser half with a stand-in service, in either build). Worker tests: `workers/api/test/brackets.test.ts`. The privacy page has a paragraph and a sentence on how long; the guide has a paragraph and Groups' help a row.
## Release 67: Group against group (2026-11-16)

- The group league, at /group-league/ with accounts on (plans/boards.md, "Release 67, group against group"; every recommendation). No menu row: Compete's panel is full. Each group on Groups has a Group league row, On or Off, to the page, and the guide links it. One league for every group (67.3 A). A group's maker turns on Enter the group league there; it is off until they do, and a group needs 5 joined members to enter and to be placed (67.1 A). A group that drops under 5 stays on, is not placed, and its maker is told why.
- The score: the characters typed correctly in ranked runs the Worker replayed and accepted that week (the replay's own `correctChars`), by every member of the group, divided by all its members, whether they typed or not (67.2 A), as a whole number. Typing is kept only for someone in a group in the league, and counts for every such group they are in, while they are in it. Equal scores share a place. The page lists the top 50 and any of your own groups below them, as "1. Calm Elk" and "4,210 characters each", with "Your group" under yours. GET /groups/league answers no member, no handle, no size and no group id but your own made groups'.
- The name (67.4 A): until a group first enters, its maker has Get a new name (another generated name); from the first entry on it is final, even if the league is turned off.
- Worker: GET /groups/league, PUT /groups/:id/league, POST /groups/:id/name (`src/social/group-league.ts`); GET /groups adds `league` to each group; POST /lb/submit counts each accepted run for someone in a group in the league; the hourly sweep deletes a week's typing once it ends and the typing of anyone in no group in the league; turning the league off deletes it at once for members in no other. Migration 0039. An older Worker answers 404: the page says "The group league is not ready yet. Try again later." and shows nothing else, and Groups shows no row.
- Gate: `npm run group-vs-group` (node half on the rules and the sources; browser half with a stand-in service, in either build). Worker tests: `workers/api/test/group-league.test.ts`. The privacy page has a part on the group league, a sentence on how long, and its Groups paragraph now says a group in the league is seen (the sentence `check-share-copy` pins changes with it); the guide has a paragraph and Groups' help a row.
## Release 66: Group reading schedules (2026-11-16)

- Reading together, /groups/reading/, accounts on only (plans/boards.md, "Release 66, group reading schedules"; every recommendation). Each group on Groups has a Reading together row to its part of the page, which is an item of Groups with the one link back to it, as the board draws; no menu row is added. One group of rows for each group you are in: the book, Type chapter N for the week's chapter (`/practice/?book=<slug>&ch=<n-1>`), each member's place as "Chapter N of M" with a bar (66.4 A), you first and then by handle, and the line on the week ("Week 2: chapter 2. The next chapter opens Monday, November 23."). The books a group finished together are its marks, latest first.
- The maker's sheet, as drawn: Book (every book of the library, the ones typed in first, as for Type a book together), First chapter opens (Now, or next Monday), Pace (One chapter a week), Last chapter opens (from the book's outline, `/data/books/<slug>/index.json`), and Start reading. Stop reading, the maker's, deletes the open book and its progress. A chapter opens every Monday 00:00 UTC (66.1 A); chapters that opened stay open (66.2 A). The group earns its mark when every member it has then has typed the book to its end (66.3 A): a member who leaves takes their place with them and does not hold the rest back. Needs two members, one book open at a time.
- Progress comes from the member's own browser: the furthest chapter reached (`social/together.js`, chapterOf) and whether the last paragraph of the last chapter is typed (`social/reading.js`, typedToEnd), sent after a run of a book and when the page opens (`social/reading-send.js`, mark `gt:reading`, forgotten at sign-out). The service keeps the furthest place. Nothing sends a notice or a message.
- Worker: GET /groups/readings, POST and DELETE /groups/:id/reading, PUT /groups/reading/progress (`src/social/group-readings.ts`). Leaving, removal and Block delete a member's place; closing a group deletes its readings and marks. Migration 0038 (0032 to 0037 are releases 61, 62, 55, 63, 64 and 65 on other branches). An older Worker answers 404: the page says "Reading together is not ready yet. Try again later." and shows nothing else.
- Gate: `npm run reading-schedules`, in both builds (node half on the dates, the words, the sources and the privacy sentences; browser half with BASE_URL drives the page against a stand-in service). Worker tests: `workers/api/test/group-readings.test.ts`. The privacy page's Groups paragraph and How long, the guide's Groups paragraph and the Groups help sheet say what it keeps and does. /groups/reading/ gets its calm ceilings from its first measure; /guide/, /privacy/ and /changelog/ may rise by what 66's content measures (accounts on).
## Release 65: Teams by bandana color (2026-11-16)

- Teams, with accounts on (plans/boards.md, "Release 65, teams by bandana color"; every recommendation): four teams, Red, Gold, Green and Blue, each a bandana of release 38 (65.2 A). A person picks one, or presses Choose for me, and the site picks at random among the teams with the fewest members (65.1 A). Each team shows its emblem, the mark's head in its bandana with ink and paper in the theme's colors, and its name (65.4 A).
- A week's score is a team's characters typed correctly in runs the Worker replayed and accepted (ranked runs, duels' runs and group races' runs, the counted runs of release 58), divided by its members who typed that week (65.3 A), shown once 3 have typed. The page shows every team's score and place, your own team, and last week's leaders; never a member list, a count of members or of typists. One change a season (the rating's quarters); leaving deletes your week's typing, and joining again is the change.
- The page is /teams/, under Compete, built only with accounts. Compete's panel is full, so it has no menu row: signed in, Compete's page draws one group, Your team, with one row (`social/team-row.js`), and the guide links the page. An older Worker answers 404: the page says "Teams are not ready yet. Try again later." and Compete shows no row.
- Worker: GET /teams, PUT and DELETE /teams/me (`src/social/teams.ts`); POST /lb/submit, a duel's run and a group race's run count the replay's characters for someone on a team; the sweep deletes a week once it is older than last week. Migration 0037 (0032 to 0036 are releases 61, 62, 55, 63 and 64).
- Gate: `npm run teams`, in both builds (the browser half answers for the service itself). Worker tests: `workers/api/test/teams.test.ts`. The privacy page has a part on teams and a sentence on how long; the guide a paragraph.
## Release 64: A site-wide book (2026-11-16)

- This season's book, a row in Library's top group after Today and Shelves, with accounts on (plans/boards.md, "Release 64, a site-wide book"; every recommendation of the tier 10 board): everyone types one book together, a chapter at a time. The book is one setting, `src/assets/js/engine/site-book-season.js` (season, slug, each chapter's characters), written by `npm run site-book-season -- <slug> <season>`; the first is *Alice's Adventures in Wonderland* (64.1 A), season 2026-Q4. Counts are keyed by season and book, so a new choice starts from nothing.
- A run of the season's book, finished or ended early, adds `b` ("slug:chapter") to the anonymous site totals record (`engine/site-totals.js`); no other book is named. The Worker adds the run's correct characters (the record's `c`, 64.3 A), at most the chapter's length, to that chapter's count only when it is the open chapter (`engine/site-book.js`, `bookCount`); the next chapter opens once the open one's count reaches its length (64.2 A). POST /totals/run answers such a record with `{ ok, book: { added, ch, open, pct } }`, and the results card shows "Your run added N characters to the site's book. It is N% typed." or "Only chapter N counts toward the site's book now."
- /site-book/ (accounts on only, like /totals/): the title, one line, a bar with "N% of the book. N of M characters." (64.4 A), Now open with the chapter's percent and Type chapter N, and the twelve chapters as Done, Open or Not yet open; from GET /totals/book (cached a minute), computed from the counts alone, with no figure under ten counted runs. An older service answers 404: "The site's book is not ready yet. Try again later."
- Worker: `site_book` (season, ch, n, runs), migration 0036, also made on first use. Tests: `workers/api/test/site-book.test.ts`. Gate: `npm run site-book` (both builds). The guide has a section, The site's book, and the privacy page two sentences in Site totals. Library's panel holds 18 links with accounts on and the panels 60 (`check-menu-coverage`), by exactly this row.
## Release 63: a weekly typing hour (2026-11-16)

- /weekly-hour/, accounts on only, opened by a Weekly hour row under Compete after Most improved (plans/boards.md, "Release 63"; every recommendation). Every Sunday 16:00 to 17:00 UTC (63.1 A), shown in the reader's own time; the row's value ("Opens in 2 d 4 h", "Open now") comes from the clock alone and asks the service for nothing. The page's card counts down to the hour; during it, it holds one button, Type the hour's text: signed in, the one ranked run of the hour (`/practice/?ranked=hour`); signed out, or once that run is started, the same text unranked (`/practice/?mode=time&duration=60&hour=1`, own settings, no personal best). Below it, the last hour that closed: your own result signed in, and the top ten with how many typed it only at 10 or more (63.4 A); under 10, "Fewer than 10 people typed it, so there is no list."
- The run (63.3 A): 60 seconds on the ranked words, like Ranked 60s, with a seed only the service knows until the hour opens (an HMAC of the ISO week under STATE_SECRET). One counted run (63.2 A): the first ticket of the hour is the person's one start, submitted or not. A ticket only from the open until two minutes before the close; a run accepted only before the close. The results card says "Your run is in", with no place, until the close.
- Worker: board "hour" in engine/ranked.js (not in BOARDS, so on no list); rules in engine/hour.js, shared with the page, the Compete row and the gate. Runs in `hour_runs` (migration 0035, also made on first use), never in lb_entries, so no leaderboard, place, spread, proof, report or Most improved sees them; GET /lb/hour gives the state, the seed only while open, and the latest closed hour's board. Remove my entries deletes the rows, but a row of an hour not yet closed keeps its start with its numbers cleared, so it is not a second try; the account's deletion cascades; the hourly sweep deletes rows older than the four weeks before this one. No keystroke log is kept.
- The guide's new "Weekly hour" section and the privacy page's paragraph and How long sentence (accounts on). Menu cap with accounts on 58 to 59 (menu-coverage); signin-button's Compete list gains Weekly hour. Gate: `npm run typing-hour`, in both builds; Worker tests in `workers/api/test/hour.test.ts`.
## Release 55: weekly leagues (2026-11-16)

- /leagues/, accounts on only, opened by a Weekly leagues row under Compete after Most improved (plans/boards.md, "Release 55, weekly leagues"; every recommendation). Off until you join; Leave weekly leagues, one press, deletes your league, your last move and your places. The leagues are the rating's tiers, Bronze to Diamond, and everyone starts in Bronze.
- Early each Monday (UTC), in the first hourly sweep of the day, the Worker moves the members of last week's boards (the top 5 up and the bottom 5 down, 55.1 A; one in six, rounded up, with fewer than 25 listed; nobody up from Diamond or down from Bronze; a week with no ranked run keeps your league and is not listed, 55.4 A) and places every member with a ranked run the week before on a board of about 30, by league and by the average speed of that week's runs; a board under 10 joins the nearest by middle speed (55.5 A). `engine/leagues.js` holds the rules, shared by the Worker, the page and the gate.
- A week's score is the best of the runs Most improved keeps (`lb_runs`): each one replayed and accepted by POST /lb/submit, on the windowed tests only. The board shows three groups, Moves up, Stays and Moves down (55.2 A), each row a place, a handle (You for your own) and the week's best speed in the reader's unit; nothing else about anyone, and nothing to press on a row. The people you blocked are hidden for you. After a move, one line at the top: "Last week you moved up from Bronze." (55.3 A).
- Worker: GET and PUT /leagues (`src/lb/leagues.ts`); the hourly sweep places once a week (claimed in `league_weeks`, only on a Monday) and deletes a week's places once the week after it ends. Migration 0034 (0031 to 0033 are 60 to 62's), also made on first use. An older Worker answers 404: the page says "Weekly leagues are not ready yet. Try again later." and shows nothing else.
- The guide's new "Weekly leagues" section and the privacy page's paragraph and How long sentence (accounts on). Menu cap with accounts on 58 to 59 (menu-coverage) and Compete's eight links (signin-button), by exactly the row. Gate: `npm run leagues`, in both builds; Worker tests in `workers/api/test/leagues.test.ts`. Calm: /leagues/ gets its ceilings from its first measure; /menu/compete/, the Compete panel, /guide/, /privacy/ and 55's entry on What's new may rise by what the release adds.
## Release 62: Shared achievements (2026-11-16)

- Four achievements two friends earn together, accounts on (plans/boards.md, "Release 62, shared achievements"; every recommendation): First duel and Ten duels finished, from duels both typed, with that same friend (62.3 A), any kind of duel (62.5); A chapter side by side and A book side by side, once each has typed every paragraph of a chapter, or of the whole book, of a book typed together after both joined it (62.2 A). The catalog is `social/shared-achievements.js`, shared by the site and the Worker, and apart from the profile's own catalog and its count.
- Both earn one at the same moment, once: the Worker writes both rows in one batch with one time, and unique keys make a second earning a no-op. A duel counts once (`duels.counted`), judged by the run that makes it typed by both, after the replay. Nothing is taken away (62.4 A): unfollowing keeps the handle, a block hides it and deletes only the count of duels, and a deleted friend's rows stay as "a former friend" (`friend_id` ON DELETE SET NULL, with a random `tie` keeping two former friends apart).
- Where it is told (62.1 A): the duel's result says "You and <handle> earned First duel." to the one who finished it; the other gets an inbox notice of the new kind `shared`, with Open to Stats; for a book, both get one. Stats → Achievements gains a Together section, accounts on and signed in only, with a group for each friend, Together with the handle, holding all four with "Earned <date>", "4 of 10" or "Not yet" while you are friends, and only what was earned for a former friend (`stats/together-view.js`).
- Worker: GET /shared-achievements (`src/social/shared.ts`); POST /duels/:id/run answers with `shared`; PUT /together/progress takes `whole` and `done`, the device's times of the last whole chapter and the whole book (`wholeTimes`, from the typed marks and the book's outline), and an older site's chapter alone still works; Block deletes the pair's count. Migration 0033 (0031 and 0032 are 60's and 61's). Nothing is back-filled.
- The guide's "Achievements together" paragraph, the privacy page's paragraph, a notice kind and a sentence in How long, and the inbox help's row; the inbox help's Blocking now says "in the inbox", and How long's account sentence names notices and duels, since an achievement earned together outlives both. Gate: `npm run shared-achievements` (both builds; the browser half draws against a stand-in service). Worker tests: `workers/api/test/shared-achievements.test.ts`.
## Release 61: People like you, and release 19's totals from synced profiles (2026-11-16)

- Release 19's unfinished part, totals worked out from synced profiles (plans/boards.md, "Release 61, people like you"; every recommendation): after a sync, a signed-in browser works out the open profile's facts (`engine/profile-totals.js`, shared with the Worker) and sends them with PUT /totals/profile/:id, through `social/profile-facts.js`, which account.js loads only while signed in. The facts: the average speed of each of the profile's first five weeks from its first run (a week not over yet, or whose runs are no longer kept, is null), the achievement ids it holds, the library books read to their end (the read mark) and its five hardest letter pairs (20 presses or more, letters only). No name, no date, nothing typed. Sent when changed, at most twice a day a profile; with Count my visits off, Do Not Track or Global Privacy Control, nothing is sent and what was sent is deleted (DELETE /totals/profile/:id). The service keeps them only for a profile its account syncs; leaving the account (DELETE /sync/:id) and deleting the account delete them. Challenge counts, the other unfinished part of 19, are not from synced profiles and are not done.
- The first hourly sweep of each UTC day works out one answer from every profile's facts (`answerOf`): groups of 10 wpm by first week (61.2 A), each with the middle speed of each week; a group of fewer than 10 people, and a week fewer than 10 of a group reached, left out; a person is an account; and the ten achievements held most, books read to the end most and hardest letter pairs, each from 10 people or more. It names no account, profile or handle. GET /totals/profiles gives that answer to anyone, without a cookie, cached five minutes. Migration 0032 (0030 is release 54's, 0031 is 60's): profile_facts and profile_totals, also made on first use.
- People like you, a report in Stats, last under Speed and progress, only with accounts (61.1 A): the group's middle speed as a solid line and your own dashed (61.3 A), drawn in the browser from your profile and never sent, with Show my line (kept in this browser, `tt:people-mine`); Started at lists every band and opens on yours, and anyone can choose one (61.4 A); a band without a group says "I have no chart for your starting speed yet. Fewer than 10 typists began at ..." (61.5). It asks the service only once the report is opened. An older Worker (404) gets "People like you is not ready yet. Try again later."
- The site totals page ends with three lists from the same answer, each hidden until it has a row: Achievements held most, Books read to the end most, Hardest letter pairs.
- Gate: `npm run people-like-you` (node half always; browser half in both builds with a stand-in service). Worker tests: `workers/api/test/people.test.ts`. `check-stats-reports` and `check-stats-numbers` expect the new row with accounts. The privacy page, the guide (Stats, the site totals and Count my visits) say what is sent and shown.

## The privacy page names Cloudflare's Turnstile Privacy Addendum (2026-11-16)

- The Spam paragraph links Cloudflare's Turnstile Privacy Addendum, which invisible Turnstile asks of a site that uses it.

## Release 60: A rival (2026-11-16)

- Rival, a row under You with accounts on (plans/boards.md, "Release 60, a rival"; every recommendation): Find me a rival, off until you turn it on. Once a week, in the first hourly sweep of the UTC week, the Worker pairs people who turned it on and type near each other's speed: within a tenth of the faster speed, or 5 wpm (`social/rival.js`, `inBand`). A speed is the average of the ranked runs the Worker replayed in the last four weeks, counted only while the switch is on, and at least three of them. One rival each; never someone either follows or blocked, or the rival just ended. A pairing lasts until either ends it or turns the switch off (60.2 A), and is replaced when the speeds part.
- The Rival page shows the rival's handle, Practiced today (their device's date, sent with PUT /rival/day only while paired), their speed this week, the change since last week and your own speed this week (60.4), with End pairing; "No rival yet. I look again on Monday." (60.5), "The pairing ended. I look again on Monday." for the other side, and a line asking for a few ranked runs when there are too few. Compete gets one group, Your rival, with one row, only while you have one (60.1 A), drawn by `social/rival-row.js`. No shortcut to friendship (60.3 A). Nothing can be sent between rivals: every send already needs a mutual follow.
- Worker: GET and PUT /rival, DELETE /rival/pair, PUT /rival/day (`src/social/rival.ts`); POST /lb/submit counts each accepted run for someone with the switch on; Block deletes the pairing; the sweep pairs and deletes a week's counts after five weeks. Migration 0031 (0030 is release 54's). An older Worker answers 404: the page says "Rivals are not ready yet. Try again later." and hides the switch, and Compete shows no row.
- Gate: `npm run rival` (accounts on starts the Worker; accounts off checks nothing shows). Worker tests: `workers/api/test/rival.test.ts`. The privacy page has a part on a rival and a sentence on how long; the guide a paragraph. You's panel holds 15 links with accounts on and the panels 58 (`check-menu-coverage`), by exactly the Rival row.

## Release 59: a crowd of ghosts (2026-11-16)

- On the daily text, in the build with accounts, up to four faint cursors race the typist (plans/boards.md, "Release 59"; every recommendation): runs already submitted to today's daily board, the nearest in speed to the typist's recent word-test average and within 15% of it (59.1 A, 59.2 A), with no handle, count or name. A 1 px cursor each, fainter than the pace cursor, hidden from screen readers; with reduced motion they step a word at a time (59.5). `engine/crowd.js` holds the rules; `pages/crowd-run.js` plays each run once through the headless engine (`share/replay.js`) and draws them from the renderer's position cache, loaded only on the daily text.
- Where the runs come from, and nowhere else (the owner's answer): today's daily board, read through the existing leaderboard routes without a cookie, keeping each entry's speed and replay address only, and fetching at most the four chosen replays. No account is needed to race them. With no answer from the service, or in the build without accounts, there is no crowd and no line, and the test runs as ever. No Worker change; check-social and check-sync-e2e allow the two cookie-less reads.
- The daily text without an account: `/practice/?mode=words&words=50&lang=en-1k&daily=1` (or `daily=<board>`) types the day's daily board words as an ordinary run, built in the browser from the UTC date. A Daily text row on /today/ (both builds) and the ranked Daily's Ordinary test lead to it. It sets no personal best (run context "practice") and names itself in the caption.
- Settings, While you type: Ghosts on the daily text (on; 59.3 A), accounts on only. The line "Faint cursors are earlier runs from today. They have no names." (accounts on only) shows under the text until this browser finishes a run with ghosts (59.4 A).
- Privacy page and the guide's privacy line (accounts on) name the read of today's daily board, with `share-copy` in the same commit. Gate: `npm run ghost-crowd`, in both builds (node half on the rules, the sources and the sentences; browser half with BASE_URL types the daily text against a stand-in daily board, with the service down, and in the build without accounts). Calm: no new page or sheet; /settings/, /today/, /guide/, /privacy/ and /changelog/ may rise by what 59's content measures, to be recorded in plans/boards.md.

## Release 54: most improved (2026-11-16)

- /most-improved/, accounts on only, opened by a Most improved row under Compete beside Ranked runs (plans/boards.md, "Release 54"; every recommendation: 54.3 A). For the test and language chosen in its Filters (the windowed tests only: timed, word, quote, punctuation and code runs; never the Daily, the Weekly challenge, the text of the year or a quote's own board), the top 20 this week (54.5 A) by gain in whole percent (54.2 A): each person's best accepted run this week over the average of their runs in the four weeks before, on the same board. 5 runs needed in each period (54.1 A); a gain under 1% is not listed; only people with an all-time entry on that board; handles and gains, never speeds; the people you blocked hidden, places kept.
- Signed in, Your gain, seen by you alone: place, gain, best this week and average before; or, short of runs, "You are not on this board yet. You need 5 ranked runs this week and 5 in the four weeks before." with the runs in each period and Start a ranked run (54.4 A). An account service from before release 54 answers 404: the page says "Most improved is not ready yet. Try again later." and shows nothing else.
- Worker: every run POST /lb/submit accepts on a windowed test is kept in `lb_runs` (migration 0030, also made on first use) with the Worker's own speed, best or not, under the ISO week its ticket was issued in; GET /lb/improved?board= works the board out with `engine/improved.js`, shared with the page and the gate; DELETE /lb/me deletes the runs; the hourly sweep deletes a run once its week is older than the four before this one. Nothing is back-filled.
- The guide's new "Most improved" section (accounts on) says how the gain is measured; the privacy page's new "Most improved" paragraph and a sentence in How long say what is kept, who sees it and for how long. Menu cap with accounts on 57 to 58 (menu-coverage). Gate: `npm run most-improved`, in both builds; Worker tests in `workers/api/test/improved.test.ts`. Calm: /most-improved/ and its Filters get their ceilings from their first measure; /menu/compete/, the Compete panel, /guide/ and /privacy/ may rise by what the release adds.

## Release 50: similar posts while writing, and the owner's priorities (2026-11-16)

- The contact form (plans/boards.md, "Release 50"; every recommendation) shows up to five published posts like what someone writes, under the main field of a problem, an idea, test feedback, something to type or a game (50.3 A), under "These posts may already ask for it:". The page carries the build's copy of the board cut to number, title, summary (300 characters) and status (`similarIndex` in `board/fields.js`), and `pages/contact-boot.js` matches in the browser, so nothing typed leaves before Send (50.2 A). Each row opens its post; opening one keeps the draft in sessionStorage for that tab, restored once on return. With accounts, signed in, a post open to votes has Vote (50.1 A), through release 48's route.
- The owner's priorities, on the desk only: Board sorts by newest, votes, asks, age and size, each row with its counts, days and size, and "estimate passed" (50.5 A); a post sets its estimate (None, This month, By the end of this quarter), its size (small, medium, large) and private notes. Worker: PUT /desk/board/<n>/plan; GET /desk/board carries exact votes, asks, size, estimate and the passed mark; GET /desk/board/<n> a `plan`. Migration 0029 adds `board_posts.estimate` and the `board_private` table (size, notes), which only the desk's routes read.
- The estimate is public only while its month is to come and the post is not Live or Not planned (GET /board and /board/<n> carry `estimate`, "YYYY-MM"); a post's page and the roadmap put it in words when they open, "Expected this month." or "Expected by the end of December." (50.4 A). The build draws none, so no copy shows a stale one.
- Gate: `npm run similar-posts`, in both builds (node half on the match, the estimate and the source; part D on each build's contact page). Worker tests: `workers/api/test/board-priorities.test.ts`; `board.test.ts` now expects `estimate` among a post's public fields. No new page or sheet; nothing new leaves the browser, so the privacy page is unchanged.

## Release 49: a public roadmap (2026-11-16)

- /roadmap/ (plans/boards.md, "Release 49"; every recommendation): Planned, Building and Live lately (the last 60 days), from board posts only. Three short lists, one under another on a phone and side by side from 768 px, with no control (49.1 A). Each row: title, labels (and the day a Live post went live), votes from 10, opening /board/<n>/; a Live post with an entry also links to it on What's new.
- The build's copy is the board's (`src/_data/boardPosts.js`); `pages/roadmap-page.js` asks GET /board with no cookie and draws the groups again; grouping is shared (`src/assets/js/board/roadmap.js`). When the latest cannot be loaded, one line: "This is the list as of <date>. The latest could not be loaded." (49.3 A), or "The roadmap could not be loaded. Try again later." with no copy. No Worker change.
- Linked from What's new's and the board's ledes and the guide's contact section, not the footer (49.2 A), so no footer or menu cap moves. The privacy page names the roadmap beside the board's pages for the cookieless request. The /roadmap pair of redirects is gone from `src/_redirects`; `menu-coverage` no longer lists /roadmap/ as removed.
- Gate: `npm run roadmap`, in both builds (node half on the build's copy and the template; browser half with BASE_URL against a stand-in service). Calm: /roadmap/ gets its ceilings from its first measure; /changelog/, /board/, /guide/ and /privacy/ may rise by the new sentence, to be measured and recorded in plans/boards.md.

## Release 48: votes, following and merging (2026-11-16)

- Vote and Follow on a post's page (plans/boards.md, "Release 48", 48.1 A), in the build with accounts. One vote per account per post, from an account at least a day old, taken back by pressing Vote again; a vote follows the post, and Follow turns following off or on per post. Signed out, Sign in to vote takes their place. Votes close on Live and Not planned, and the count stays (48.7 A). /board/ gains the sort Most votes (47.2 A's Top), with accounts only.
- Counts only, never voters, and none under 10 (48.2 A, 48.3 A): the public answer gives null under 10, and the count line reads "12 votes. Also asked for through the contact form by 10 people." The asks are messages the owner adds to a post on the desk by reference (48.4 A); their count shows in both builds.
- Inbox notices (kind `board`): a status change or an update reaches followers whose new switch, Posts you follow, is on (on by default, 48.6 A), and always the signed-in senders of the post's message and its asks; one notice a post, the newest change.
- Merge on the desk, final after one confirm (48.5 A): votes, followers and asks move, each account once; the old post's message becomes an ask; the old number answers `{ merged }` and its page leads to the new post.
- With an older Worker, nothing breaks: no buttons, no switch, no desk counts.
- Migration 0028 (`board_votes`, `board_follows`, `board_asks`, `board_merges`, `inbox_prefs.posts`). Worker tests: `workers/api/test/board-votes.test.ts`. Gate: `npm run votes`, in both builds (LANE_BOTH); `board`'s sort check expects Most votes with accounts. The privacy page says a vote is kept with the account and only counts show.
- For the owner, by hand: TODO.md, section 00, item 48 (migration 0028, then `wrangler deploy`).

## Release 47: the board (2026-11-16)

- Ideas and problems, at /board/ (plans/boards.md, "Release 47", 47.5 A), a row under You after Messages in both builds, and linked from the contact page and the guide (the roadmap's link comes with release 49). Ideas, Problems and Things to type that the owner published from the desk, newest first, with one line of search and Filters (board, label, status, and the sorts New and By status; Top comes with votes in 48), in the shared list bar. Each post has a page at /board/<n>/: its status, board and labels, the owner's response at the top, its summary, a Live post's link to its What's new entry, and its dated updates. The statuses are Under review, Planned, Building, Live and Not planned; the labels are What's new's.
- The build keeps a copy (`src/_data/boardPosts.js`, as `published.js` does), and the pages ask the account service for the latest when they open (`GET /board`, `GET /board/<n>`, with no cookie). When the latest cannot be loaded, the board says the list is as of the day of the copy, or that it could not be loaded; with an older Worker nothing breaks. A post newer than the build is served by /board/404.html, the page Pages answers with for an address under /board/ that has no page, which reads the number from the address.
- The desk: Publish to board on a message (my words, or the sender's when they ticked the form's new box, "You may publish this on the board as I wrote it"), Board with every post, Write a post for work of the owner's own, and a post's page to edit its board, title, summary, status, labels, response and What's new entry, add a dated update, or take it down. Not planned needs a response (the reason); Live needs its entry. More on a message marks it as about security or privacy, which takes down anything published from it.
- The rules, held by the account service (`workers/api/src/board/routes.ts`): only `OWNER_ACCOUNT` publishes; a post never carries who sent the message (the public answer is built field by field); a message about security or privacy, by the problem form's new box or the owner's mark, is never published; the board, status and labels come from fixed lists (`src/assets/js/board/fields.js`). A post in the sender's words goes when the sender deletes the message or the account; one in the owner's words stays, unlinked. The sender's thread shows "Published as", the status, and every change.
- Migration 0027 (`board_posts`, `board_updates`, and `messages.security`). Worker tests: `workers/api/test/board.test.ts`. Gate: `npm run board`, in both builds (release-check's LANE_BOTH). The privacy page says what a post holds; the menu caps rise by the row (46 and 57 panels, You's 14 with accounts on).
- For the owner, by hand: TODO.md, section 00, item 47 (migration 0027, then `wrangler deploy`).

## Release 58: Handicap duels (2026-11-16)

Built, not yet live; with accounts only. Needs migration 0026 (shared with 57) and the Worker deployed. The board's answers of 15 November 2026 are in plans/boards.md, "Releases 57 and 58".

- Duel, behind a friend's three dots on People, opens a new-duel sheet: the friend, a Handicap switch (off), and Send duel. A plain duel is as it was; Duel on a group and Duel on this text stay plain.
- A handicap duel scores each player against their own average of their last 30 runs: the server's replayed runs (leaderboard entries, duel runs and group race runs) when it holds at least 5, else the browser's own average, marked as not replayed. The averages are recorded when the duel is made, or the invitee's when they accept. The larger share over one's own average wins; within half a point is a draw.
- The invitee's inbox: "<handle> invites you to a handicap duel.", their own average, and Accept handicap and Decline. They cannot type it before accepting. Declining ends the duel, and the one who asked gets a notice that says only that.
- The result is one line: each share, who won, and whose average was not replayed; Details holds the speeds and averages. The inbox's result is the same line.
- With an account service from before release 58, the sheet shows no Handicap switch and Send duel sends a plain duel.
- The privacy page and the guide say what a handicap duel keeps and who sees it.

## Release 57: Suggest to a friend (2026-11-16)

Built, not yet live; with accounts only. Needs migration 0026 and the Worker deployed. The owner took every recommendation of the board for releases 57 to 62 on 15 November 2026 (plans/boards.md, "Releases 57 and 58").

- Suggest to a friend: one of the site's books (a book's details), poems (its More), quotes (its More in the reader), shelves (a shelf's Filters), themes (Settings, Look, the theme in use) or tests (the test's More, for a timed or a words test of a 1,000-word list). Signed in only. A sheet lists your friends; one who has not turned on Suggestions from friends is greyed, Not taking suggestions. Choose a friend, then Send; the sheet closes and the page says Sent to them. Under Send, how many of today's five are left.
- Suggest something, behind a friend's three dots on People, opens the Library choosing for them: a bar says so, and a press on a book sends it. Who it is for is kept in the tab only, never in the address.
- A suggestion is a new inbox notice that holds the item's kind and the site's own id for it, or a test's mode, length and word list, and nothing else. The Inbox page names it by the site's own title and shows nothing it cannot find; Open goes to it, and a theme has Use it.
- Suggestions from friends, a new switch on the Inbox page, off until turned on; shown only once the account service knows it. Five suggestions a day from one account, counted on the server, each also one of the day's 20 sends. Block applies; the notice goes after 30 days.
- With an account service from before release 57, the sheet says suggestions are not ready, and the Inbox page shows no switch for them.
- The privacy page and the guide say what a suggestion keeps and where Suggest is.

## Release 56: A daily result to share (2026-11-16)

- The card of a finished Daily (the daily ranked run, in any language; build with accounts only, since the Daily needs an account and a ticket) shows a square picture of the run, drawn in the browser (share/daily-picture.js, canvas, in the share cards' colors and Inter from lib/og): "GuerillaType daily run", the Daily's UTC day (and its language when not English), the speed in your unit, the accuracy (never 100% unless it was), one block a word, filled when clean and hollow when missed, a line that says so, and guerillatype.com. No handle, no name, none of the words; the blocks are shapes, not characters, so no emoji. A word is missed when a letter of it was still wrong as you moved on, or was skipped (the board's 56.3); square (56.4), dated (56.5). The day is the one whose text was typed, found from the ticket's seed.
- Share, on the card (aria-label "Share the daily picture"), hands the picture and a link to today's Daily (/practice/?ranked=daily or daily-<lang>) to the device's own share; where it has none, a sheet: Copy picture and link, Save picture, Copy link only (56.2). Nothing about the picture is sent to this site. The Daily stays the one daily thing (56.1).
- The guide's Ranked runs and the privacy page's sharing section (accounts on) say so.
- New gate `npm run daily-result` (scripts/check-daily-result.mjs), run in both builds by release-check: the Daily's text is the day's alone; the blocks; the picture's model and drawing hold only the allowed parts (checked on a recording context); refusals; the square and its blocks; the link; and with BASE_URL the picture drawn as a 1080 square with filled and hollow blocks where they belong, Share and its sheet of three on a stand-in card, and no Daily in the build without accounts. check-changelog lets 54 and 55 wait.

## Release 53: Words everyone misses (2026-11-16)

- Drills gains one row, Words everyone misses (build with accounts only): the 20 words of the site's lists that people mistyped most last week (Monday to Sunday, UTC), in the language of your current word list, each missed in 10 runs or more (the board's 53.1, 53.3, 53.4). Start types them, twice over in two orders. The row is hidden, and out of the list and its count, until the account service answers with 20 such words for the language; with fewer, or no answer, it never shows. Opened by its address with no answer, the drill says the words did not load and types common words of your list.
- The Today page gains one plain row at its end, "Hardest word today" (build with accounts only): the word of your list's language missed in the most runs today, from 10, or until one has, yesterday's, then labeled "Hardest word yesterday" (53.2, 53.5). Hidden with no drill for the language, or no answer.
- The anonymous end-of-run record gains one optional field, `v`: on a finished timed or word test of one of the site's frequency lists (`<lang>-<n>k`), with no modifiers and not resumed, the one word of the list the run mistyped most (most wrong keys, fixed or not; engine/missed-words.js runMissedWord), as the list writes it, and only a word of the list the run drew from. The service counts it per UTC day and language in word_misses (migration 0025, also made on first use) only when the word is in that language's frozen 1,000-word list (engine/ranked-words) and the word filter, in that language, lets it through; days are kept 15 days (sweep). GET /totals/words/:lang answers { lang, week, words, hardest, when }, cached five minutes; 404 for a language with no list. The page filters the words again before the drill types them.
- The privacy page's Site totals section and its sharing paragraph, and the guide's privacy line and Site totals section, say so; check-share-copy pins the new guide line in the same commit.
- New gate `npm run missed-words` (scripts/check-missed-words.mjs), run in both builds by release-check: the record names one word only on a finished timed or word test; the run's word; no word outside the site's lists or blocked by the filter is counted (every word of all 41 lists checked); nothing under 10 and no drill under 20 words; the page's question; and with BASE_URL the rows on Drills and Today with and without an answer, the drill's words, and the record of a word test with one mistake. Worker tests: workers/api/test/totals.test.ts.

## Release 52: You are not alone (2026-11-16)

- After a new personal best, the results card adds one line, "41 others set a personal best today." (build with accounts only), from the day's count of personal bests by the account service's UTC date: the count less your own when your run's flag was sent, and only when that is 10 or more, so no figure under 10 is ever shown (the board's 52.1 to 52.4). It is asked only after a personal best, fresh and without a cookie; without an answer the card is as before. The line is the card's plain meta line, like the ranked percentile.
- The anonymous end-of-run record gains one more optional field, `p: 1`, on a finished run that set a personal best (the card's New personal best), and nothing about the best. The service adds it to the day's counter "pb" in site_totals and answers GET /totals/pb with { day, pb }, pb null under 10, not cached. No migration. The page now sends the record a moment later in handleFinish, once the recorder has decided the best.
- The privacy page's Site totals section and the guide's privacy line and Site totals section say so; check-share-copy pins the new guide line in the same commit. check-site-totals allows the flag on its first-run record.
- New gate `npm run not-alone` (scripts/check-not-alone.mjs), run in both builds by release-check: the record carries only the flag, the service takes only 1 on a finished run, no count and no line under 10 (every count from 0 to 60 checked), and with BASE_URL a personal best shows the line for a count of 42, a Repeat asks and shows nothing, a count of 10 that holds your own shows nothing, Count my visits off takes nothing off, and with no answer the card is as before. Worker tests: workers/api/test/totals.test.ts.

## Release 51: The typical typist (2026-11-16)

- Pace cursor, in Settings under While you type, gains The typical typist (build with accounts only): on one of the site's quotes, poems, parables or idioms, the ghost races the middle speed of everyone who typed that text from its start to its end, once 10 runs or more have. On a text with fewer runs, on any other test and on your own texts there is no ghost, and the page shows nothing new. The speed is asked once per text for each visit, without a cookie, so it stays the same for the whole test and through Repeat (the board's 51.3). The results card adds nothing (51.4). The practice page reuses the pace cursor (engine/pace-caret.js) as the ghost.
- The anonymous end-of-run record (release 19) gains one optional field, `t`, the text's key (`q:`, `po:`, `pa:` or `id:` and its id), only for a finished, unmodified run from the text's start, and never for a person's own texts. The account service adds the run's existing speed band to that text's counts (new table text_speeds, all time, made on first use and by migration 0024) and answers GET /totals/text/:key with the middle speed, interpolated inside the middle band, and nothing under 10 runs (cached five minutes). Old records without the field are taken as before.
- A choice can be marked `accountsOnly` in settings-copy.js; the Settings page leaves it out of the build without accounts, and check-settings-copy expects it only there.
- The privacy page's Site totals section says what the record now names and what the page asks for; the guide's privacy line now says "anonymous requests for figures everyone shares", pinned in check-share-copy in the same commit; the guide's Pace cursor and Site totals lines describe the choice (accounts on).
- check-changelog lets releases 47 to 50 wait (WAITING), since 51 and 52 were built first.
- New gate `npm run typical-typist` (scripts/check-typical-typist.mjs), run in both builds by release-check: the key only for a site text, the service's rules, the median from 10 runs or more and never fewer, one question a visit, and with BASE_URL the choice only with accounts, a ghost at the service's speed on an idiom, none under 10 runs, with no answer or on a timed test, and the record naming the idiom. Worker tests: workers/api/test/totals.test.ts.

## Release 46: messages kept on the site (2026-11-16)

- The contact form sends to the account service, in both builds, and the message is kept on the site exactly as sent, with a reference such as M-4821 (M- and four random digits, so it says nothing of how many arrive). No IP address and nothing about the browser is kept with it. After Send the page says Sent, gives the reference, and offers Open the message and, signed out, Copy private link (plans/boards.md, "Release 46", 46.1).
- Messages, a new row on You after Inbox, in both builds, lists them with Sent, Answered or Closed. A thread opens in place: the message under the form's own labels, my replies beside it, and an answer box while it has room; a thread holds six. More holds the private link and Delete, which asks for the word delete. Signed out, this browser keeps a private key for each (`gt:messages`), and the private link (`/you/messages/#m=<id>.<key>`) opens it on any device; signed in, the account keeps them, Add this browser's messages joins the ones sent here signed out, and a reply puts one notice in the inbox, with Open.
- The owner's desk, /desk/: never linked, not in the sitemap, marked noindex. The account service answers its questions only for the account in the `OWNER_ACCOUNT` secret, and 404 to anyone else. It lists the messages newest first, with Filters by status and kind, and a message opens to read, reply, close, delete, and for a review or a note whose sender allowed it, publish. Signed out it offers the service's own sign-in; signed in with another account it gives that account's number.
- The owner is told of each new message, and each answer in a thread, at once, by one mail to the `OWNER_ALERT_TO` secret through the sign-in mail path (`sendMail`, taken out of auth/email.ts): the topic, the reference and the desk's link, never the words. Alerts have their own allowance, `ALERT_DAILY_LIMIT` (10), apart from the 90 sign-in mails.
- Spam: the hidden field, Cloudflare Turnstile (the board's 46.7; the build's `TURNSTILE_SITE_KEY`, the Worker's `TURNSTILE_SECRET`), five messages a day for each account and each browser (a browser counted under a hash of a random number it keeps, for two days), and the `MESSAGE_LIMIT` limiter by client address. Without the secret a deployed Worker refuses new messages with 503, and the form falls back to the old form service, as it does whenever the service cannot be reached, until the owner confirms the new route and the old service is retired.
- The form no longer asks for a name or an email address; a review and a note keep The name to show. The reviews page and the thanks wall show what the owner publishes from the desk: the build's copy (`src/_data/published.js`, which carries on without the service), then the latest when the page opens. `reviews.js` and `thanks_notes.js`, kept by hand and empty, are gone.
- Keeping: a closed thread is deleted 180 days after it closed, and a signed-out sender's thread 180 days after its last visit (src/sweep.ts); the sender deletes one at any time, Delete account deletes every one, and deleting a thread takes down what was published from it. The privacy page has a Messages section, and the guide's Contact and suggestions says where the reply appears.
- Migration 0023 (messages, their posts, published notes, the daily counts, the alert counts). Worker tests: `workers/api/test/messages.test.ts`. Gate: `npm run messages`, in both builds (release-check's LANE_BOTH, which starts the Worker in the accounts lane). `contact` routes the account service away and checks the fallback; the menu caps rise by the Messages row (44 and 55 panels, You's 12 with accounts on).
- For the owner, by hand: TODO.md, section 00, item 46 (the Turnstile site key in the Pages build, migration 0023, the secrets `TURNSTILE_SECRET`, `OWNER_ALERT_TO` and `OWNER_ACCOUNT`, `wrangler deploy`, a rate-limiting rule on /messages, and a test message to the desk before the old form service is retired).

## Release 45: shared test links (2026-11-15)

Built, not yet live, on release 43 (Pinned). The owner's answer on the board for releases 42 to 45 (15 November 2026): Share this test sits under Share, and a test link opens with one line above the text, with Pin (Q6, A).

- Share this test, in the results card's More menu under Share: the share sheet, named Share this test, with a link to the test as it is set up (a timed, word or quote test, with its length, word list, punctuation, numbers and modifiers) and a note that the link holds the setup and nothing about you or the run. No account, and nothing sent to this site.
- Opening a test link sets that test up and stores nothing: the visitor's own test, word list, extras, modifiers and test rules stay as they were. One line above the text says "A shared test. Your own settings stay as they are.", with Pin; it is in the first paint, so the text never moves. It goes at the next test after the link's run, or at the first choice in the bar, and the address loses shared=1.
- Never the rules: a link must not switch on somebody's assists (1 November 2026), so the practice settings a run's link carries for its replay are not in a test's link.
- A test of your own text or word list (or a modifier that mixes one in) cannot be shared: Share this test says so and what to do instead. A link that names one anyway opens the visitor's usual test, and the line says why.
- Zen, adaptive practice, Training, a quote from your favorites or a collection, lessons, drills, books, challenges, ranked runs and duels have no Share this test: each follows the person who types it, or has its own page to share.
- The guide's Sharing a run says what a test link holds. New gate npm run shared-test (scripts/check-shared-test.mjs); check-results-card, check-screen-reader and check-practice-followups follow the card's new row.

## Release 44: collections of every kind (2026-11-15)

- A collection holds poems, idioms and parables as well as quotes. Your quote collections are just as they were: the same name, the same quotes, in the same order.
- Add to collection sits wherever Add to favorites is: beside it on a quote's results card, and under Favorite in the More of a poem's, an idiom's or a parable's page and of the reader. It opens a sheet of your collections, where a press puts the text in one or takes it out, and New collection makes one with the text in it.
- Your collections: Type in order types a collection one text after another, and each results card offers Next in the collection, then Back to the collection. A collection with more than quotes in it says what kind each text is.
- Share, on a collection, gives a link that holds the texts in order and a name of two words the site chose, never the name you gave the list. Opening it shows the list, with Type in order and Save, which keeps a copy in your collections that is yours to change. No account is needed, and the link is never made of one of your own texts.
- The privacy page says what a shared collection's link carries.

## Release 43: Pinned (2026-11-15)

Built, not yet live. The owner's answers on the board for releases 42 to 45 (15 November 2026): Recent on for everyone, after the pins, with a dashed edge; Pin in the test's More menu.

- Pin, in the test's More menu, a check item: it keeps what the page is typing. A test as it is set up (its mode, length, word list, punctuation, numbers and modifiers, by its address), a ranked run, a lesson, a drill, a challenge, dictation, endurance, a poem, an idiom or a parable, a quote collection, a book at its page, and your own texts. A duel is not kept.
- Pin on a game's start screen (the game with its mode), on a leaderboard (with accounts), and Pin this list in a list's Filters (its filters and sort; never its search, which is words you typed).
- One row at the top of the test's Options on a tablet or a computer, and at the top of the test's sheet on a phone: the pins, then Recent, the last five things you started, with a dashed edge. Hidden while there is nothing in it.
- You, then Pinned: a new row under You in both builds, after Achievements. Every pin in its order, each with Move up, Move down and Unpin (44 px each), and dragging with a mouse; how many of the twelve; Show recent and Clear recent; How pins work in its information sheet.
- At most 12 pins; a thirteenth is refused, and the page says why.
- The eight lettered presets are pins now, each named as before and opening its test after putting back the settings it saved. The Presets group in Settings is one line to You, then Pinned. Nothing is moved in storage, so a device on an older build keeps its presets; unpinning one deletes the preset too.
- Pins sync with the profile, one record per pin, the later change winning, so an unpin or a move travels. A pin of your own text stays on its device, and so does Recent (in this browser, per profile).
- Your texts: a text kept for the lessons now says Saved as lesson, with Remove from lessons, so pin means one thing.
- The guide's Tags, presets and favorites is Tags, pins and favorites (the old address leads there); the privacy page says what a pin is and that Recent and your texts' pins stay on the device.

## Release 42: What's new (2026-11-15)

- A public page, What's new, at /changelog/: every change a visitor would notice, newest first, one entry per release, each with its date, a title, short lines marked New, Better or Fixed, and its labels. One Filters button opens the list pages' shared sheet, with a label (Typing test, Lessons and training, Library, Stats and the rest), New, Better or Fixed, and the sort; with scripts off the list is whole. The owner's answers of 15 November 2026: one Filter button, and no "New" mark on the link.
- An RSS feed of the entries at /changelog/feed.xml, linked from the page's head and its feed button, and from the site map.
- What's new sits in the footer right after Guide (and so in the phone menu's More and the search), and in the guide's Where to go next.
- Entries for every release already live, 1 to 41d, and the visible fixes and the quiet redesign between them (55 in all; 43 in the build without accounts, which leaves out the twelve about accounts alone and the account lines of the rest). Written from these notes, leaving out every step done by hand, secret, service setting and the machinery.
- The two /changelog redirects are gone from src/_redirects; the /roadmap pair stays for release 49.
- The labels are one list, src/_data/changeLabels.js, for the board of release 47 to share.
- New gate `npm run changelog` (scripts/check-changelog.mjs), run in both builds by release-check: every release from 1 has an entry, entries keep the voice and public-clean and name nothing behind the scenes, the redirects are gone, the feed is well-formed RSS 2.0 with an item per entry, and with BASE_URL the page lists the entries newest first and its filters narrow the list. check-menu-coverage pins the footer as Guide, What's new, Contact, Privacy, Terms, License and Site map, and no longer counts /changelog/ as a page taken off the site. Calm measures the page and its Filters sheet; their ceilings are written from the first build.
- CLAUDE.md: every release adds its What's new entry in the same commit as the change.

## Release 41a, part 2: fewer words about privacy (2026-11-15)

- The site already keeps far less than most, and people come to type, not to read about privacy. On the site's screens, privacy now comes down to one plain fact, under twelve words, and only where you must act or could lose something. Everything else stays on the privacy page and in the guide.
- A shared run's page no longer says what the link carries or that this site never receives it, and the line under its heading gives only the keystrokes. A run opened from a short link no longer says where it is kept.
- The share sheet says who can open the link, in one line: "Anyone with the link can read what you typed", or "can open it until" a date for a short link. The picture of a run of your own text says it includes your text.
- Shorter: the Stats Share button's tip, Export CSV's tip, Submit on a ranked run and on a quote's card, the leaderboards' Report note, the rating's notes, the contact form's note, the font and background-address notes in Settings, and the Privacy note in Settings.
- Gone: Backup and transfer's note in Settings, the Wikipedia page's line on how articles are fetched, "Private" and "Kept here" in the help of Groups, Books together, Inbox, People, Friends and Passkeys (the inbox keeps "Blocking someone deletes everything between you"), "Only you can see your notes" in a highlight's note, "it is kept in this browser" when Share asks for your Mastodon server, "Kept in this browser" under Your picture without accounts, and how long a public page's places are kept. The privacy page gains the one fact it lacked: the Mastodon server you share to is kept in this browser.
- The privacy page is shorter to read: Privacy at a glance first, then each section closed under its heading, with a line that opens it in place. Every fact is still there, and every link into the page still lands, opening its section; with scripts off, each section still opens with a press. "Umami is the only analytics this site runs" now closes the analytics section, before Site totals.

## Release 41e: a group race (2026-11-15)

Ships with the accounts entry above, and needs the account service's deploy (migration 0022). Until then the site carries on as before.

- The person who made a group can start a race: the site picks 25 common words, and each member types them once, within a day. Start a race is on the Group race page and on each of your groups on Groups.
- Your speed is measured by replaying your keystrokes, as for a duel. Only a run typed to the end counts.
- You see the others' speeds once you have typed it, and everyone's once the day is over. Until then you see who has typed it.
- Each member gets one notice in the inbox. It says how the race stands: open until when, your place so far, or ended. Type it opens the race.
- Compete has a Group race row, beside Groups, in its menu and on its page. It shows only when you are in a group.

## Release 41d: the owner's look-round (2026-11-15)

- Leaderboards: Remove my entries is no longer on the page. It is under More, the three dots beside the information button, signed in only, with the same confirmation.
- A shelf shows each book's and story's cover beside its title, as the Library does.
- Learn: the lesson button reads Start lessons until you pass a lesson, then Next lesson. Training has a row of its own on the Learn page and in the header's Learn panel.
- Every dropdown shows its whole value (a preset's slot read "A..."), ends in the site's chevron, is at least 44 px tall, and opens its list in the theme's colors instead of white on a dark theme.
- On a tablet or a computer, "Power to the typists" sits in small muted text under the site's name.
- Groups: with a member who is your friend, a group offers Duel and Type a book together, beside Invite a friend for its maker.
- Books together: Start a book together, and Type a book together in a group, offer every book of the library in one dropdown, with the books you have typed in at the top. You no longer have to type in a book first.
- Books together: the line on a book's page, "Typing this together with", sits in the same column as the book's title and its chapter, instead of out to the left on a computer.
- Books together: typing any part of a book you type with a friend now counts. The chapter goes to your friend soon after the run, even a run you stop partway once it counts, and the book's page and Books together show it at once. Before, typing alone never counted, so it said "you have not started".
- Signed in, the You pages (Account, Inbox, Friends, People, Books together, Your public page, Passkeys and Groups) show you signed in from the first moment, instead of a Sign in row that gave way a moment later. The inbox opens with the notices it last showed you, and swaps in the new ones when they arrive.

## Release 41c: accounts keep more (2026-11-15)

Ships with the accounts entry above, and needs the account service's deploy (migration 0021). Until then the site carries on as before.

- Each profile joins your account when you sign in. The Account page lists them under Profiles in your account, one switch each; turn one off to keep it on this device only. The question the Account page used to ask about each profile is gone.
- Your word lists sync, for the whole account, so every profile and every device you sign in on has them.
- Your texts sync, up to 100,000 characters a text and 1,000,000 in all. A text past that stays on its device, and Your texts marks it On this device only. A text that grows past 100,000 characters after it synced leaves your account, marked the same way.
- Highlights and notes on your own texts sync with the profile, while the text is in your account.
- The keystroke replay of each personal best syncs, so Stats can show a best's chart on every device. A beaten best's replay leaves your account.
- The key that deletes a short link syncs, so you can delete the link from any device.
- Your background picture, the words you mistype in your own texts, and the replays of other runs still stay on the device.

## Release 41b: Your picture and your name (2026-11-15)

- The You button, in the tab bar on a phone and in the header on a computer, shows your picture. Signed in without one, it shows the first letter of your handle; otherwise the icon it always showed. The tab bar still says You under it. It is drawn with the page, so it never flashes or moves, and it follows a new picture, another profile, and signing in or out.
- The You page opens with your picture, your level and your streak, with or without an account; signed in, your handle too.
- Signed in, a run you share names you: its link carries your handle and your picture, and the page it opens shows them, with Follow. The share sheet shows who it names, with one switch, Share without my name, off until you turn it on and remembered in this browser. Signed out, a shared run carries your picture, if you chose one, and no name. A picture of a run of your own text, made in your browser, shows your handle and picture when the run names you. The link preview on other sites is still the card drawn when the site is built.
- A run that names who typed it says so at the top, "OliveKestrel725 typed this", and the race against it names them too: who was faster, and on how many words. "Someone typed this" is left for a run that names nobody.
- A run of a book page, or any other text, that stopped part-way now shows, compares and offers Type this test only for what was typed, up to the word where the typing stopped, instead of the whole page. The link preview is unchanged.
- The picture at the top of You opens the picture page, and Account has a Your picture row beside the handle.
- On a run someone shared, the handle links to their public page only when that page is there. A friend of the person named sees Your friend, and in More, Send a phrase and, for a run of a quote, Duel on this text, a duel on that very quote.
- Friends see your picture always, not only while your public page is on: on People, in the friends feed, the inbox, groups, books together, duels, and on the study partner's line. Nobody blocked either way sees it; anyone else sees it only while your public page is on, and on a run you share. The account keeps your picture's id, never a file; the privacy page and the guide say so. Needs the account service's migration 0020 and its deploy.

## Release 41a, part 1: help in place (2026-11-15)

- Every information button now opens a sheet on the page you are on, instead of taking you to the guide: a sheet from the bottom on a phone, a box in the middle on a wider screen. It holds the opening paragraph of that part of the guide, More in the guide, and Close.
- More in the guide opens the guide at that part, in the same tab, and Back brings you to the page again. With scripts off, the button still goes to the guide.
- The You pages, a public page and a word list's About use the same sheet, with More in the guide added.
- In the guide, each part an information button opens now starts with a short paragraph that sums it up. Sound, While you type, Look, Reading, Keyboard, After a run, Accessibility, Profile and data, Restart keys, Ranked runs and How a long run is read have a new one; elsewhere a long first paragraph is split.
- Two Settings groups open the right part of the guide: Your own theme opens Look, and Easier to read opens Accessibility. Several reports of Stats pointed at an old address of their part of the guide; they point at the part itself.

## Fix: a race compares every word (2026-11-15)

- After Type this test on a shared run or a leaderboard entry, "Where each of you was faster" counts every word you both finished. It used to stop at your first mistake left uncorrected, so a 50-word race could compare only the first dozen words.

## Fix: invitations and asks reach the inbox (2026-11-15)

- When a friend invites you to a group, asks you to be study partners, or asks you to type a book together, a notice now arrives in your inbox, with the dot on You, and Open takes you to where you answer. Before, the ask waited on its own page and nothing told you it was there. The notice goes once the ask is answered, withdrawn or closed.

## Fix: Your collections on a phone (2026-11-15)

- A collection on Your collections fits a phone's screen. Each card had grown to the width of its longest quote and ran off the side; now a long quote ends in an ellipsis.

## Release 41: plays (2026-11-15)

- You can now type 24 plays, from Hamlet and Macbeth to Wilde, Chekhov, and Synge, each a scene or a whole short play.
- A Collections page lists them, and each play has its own page. A speech is typed with the speaker's name first, verse keeps its lines, and stage directions are typed in square brackets.
- The guide explains how plays are typed.
- The contact form now accepts "A play or a scene".

## Release 39: the friends feed, groups, study partners, and books together (2026-11-15)

All of this shows only with accounts on.

- Friends now opens on what your friends did in the last 14 days: new personal bests, books finished, and achievements earned. The people you follow are one row down, under People.
- Share with friends, on the Friends page, is off until you turn it on. Beneath it you choose what goes: personal bests, books finished, and achievements. Turning one off deletes what it shared.
- Send a phrase, behind a friend's three dots, sends one of the site's short phrases to their inbox.
- Groups, under Compete: a small group of friends, up to eight, who see each other's time typed this week.
- Study partner, behind a friend's three dots: when you both ask, the top of You shows whether your partner typed today.
- Books together, on You: type a book from the library with a friend and see each other's chapter, there and on the book's page.

## Release 40, part 2: endurance training and the Training report (2026-11-15)

- The Endurance page has a Training group above the lengths: a stamina plan of seven steps, from 5 minutes to 60, that shows where you stand and opens your next step, and 20-minute interval and tempo runs.
- In an interval or tempo run, the pace cursor speeds up and slows down with each block, and the line under the text names the block, its time left, and its pace.
- On the Endurance page, the runs of 2 to 24 hours are now under Longer runs.
- Training on the lessons page, and the summary after each lesson, say about how many lessons it is to the next letter, once there are five lessons to go on.
- Stats has a Training report: how many letters are unlocked, your focus letter, and each day's confidence for all your letters or the three weakest. Its row appears after your first Training lesson.

## Release 37, part 2: the rating, seasons and tiers, and release 36, part 2: rank over time (2026-11-15)

All of this shows only with accounts on.

- Rating, under Compete, shows your rating and tier for the season, worked out from your quotes and passages. Your rating is the average of your best speed on each of your ten best texts; a season is a calendar quarter.
- The tiers are Bronze, from your first rated run, then Silver at 70, Gold at 90, Platinum at 110 and Diamond at 130, the same lines as the speed challenges.
- Nobody else sees your rating until you turn on Show my rating on Your public page. Then it shows on the Rating page and on your public page.
- If your public page shows your leaderboard places, it now also shows how your best place moved, with the board named: one row a week, or a month once the record is older than six weeks.
- The record of places starts when you turn on Show my leaderboard places. It is kept for a year and deleted at once when you turn the switch off.

## Release 38: pictures and the mascot (2026-11-15)

- You can choose a picture: the site's gorilla with one of ten faces and nine bandanas, or one of the background pictures or book covers. Your picture is the first row on You. The gorilla's ink and paper follow your theme; only the bandana keeps its color.
- Without a picture, you keep the letter in a circle.
- With accounts on, your picture shows beside your handle on the leaderboards, your public page, your friends' lists and a run you share, and only while your public page is on.
- The gorilla turns up where a page would otherwise be empty, such as a page not found, the offline page and an empty board, and on your first new personal best on a page. It is a still picture and never shows while you type. Settings, under After a run, turns it off on the results card.

## Release 37: a board for every quote, and racing the board (2026-11-15)

All of this shows only with accounts on.

- Every quote has a leaderboard for runs typed with the plain key. See the board is in the quote's More, in the reader and on its results card.
- Any quote run can be submitted, straight away or later. Nothing is sent until you press Submit.
- On a quote run's card, Submit comes third when the run would make the top ten; otherwise it waits in More.
- Race sits beside Watch on a board entry, so you can type against that run as it was typed. A race is practice: a raced run cannot be submitted.
## Release 40: break reminders (2026-11-15)

- Settings, under While you type, has a Breaks group with one choice, Break reminder: Off, every 10 minutes of typing, or every 25. It starts off.
- When a break falls due, the reminder waits for the end of your run and shows as one row on the results card, such as "You have typed for 25 minutes. Time for a short break." It never shows during a run.
- Take a break shows five stretches, for the eyes, neck, shoulders, wrists and hands, each in words beside a line drawing. Done brings the card back.
- Five minutes away from typing, or a break you take, starts the count again. The count stays in each browser; with accounts on, the choice itself syncs.
- With Auto-advance on, a reminder that falls due keeps the results card on screen.
- The guide has a short section on breaks at the end of While you type, with the 20-20-20 rule.

## Fix: drills on Arabic, Hebrew, Persian and Urdu keyboards (2026-11-15)

- A drill of places, such as Home row, on the Arabic, Hebrew, Persian or Urdu layout now makes its words in that layout's language. Before, it took English words and showed letters those keyboards cannot type.

## Release 36: profile ranks and the endurance curve (2026-11-15)

All of this shows only with accounts on.

- Your public page can show your endurance: your best speed held for 1, 5, 10, 20, 30 and 60 minutes, as recorded in your browser. Turn on Show my endurance under You, then Your public page. It is off until you choose it.
- It can also show your leaderboard places: your best five, best first, counted by the server from its own boards. Show my leaderboard places is off until you choose it.
- The privacy page and the guide say what each part shows.

## Release 35: the inbox, duels, and Send to a friend (2026-11-15)

All of this shows only with accounts on.

- You has an Inbox, first in its list. It holds race notices, reactions, runs a friend sent you, and duels. A dot on You, and a count on the Inbox row, say something new has come. Delete removes a notice.
- At the end of a race against someone's run, Tell lets them know you raced it.
- React to a notice with one of a few set phrases, such as Good game. or Thank you.
- Send to a friend, in the results card's More, sends your run to a friend to type.
- Duel a friend from their sheet under Friends: you both type the same 25 words within a day, and the server replays both runs.
- Four switches on the Inbox page choose what reaches you. Race notices are on; duels, runs from friends, and reactions stay off until you turn them on. An account sends at most 20 things a day.
- Notices are deleted after 30 days, and blocking someone deletes what the two of you exchanged. The privacy page has a section on the inbox.

## Release 33: endurance analysis (2026-11-14)

- After a long run, the results card shows how much your speed fell from the start of the run to the end (or rose, if you got a second wind), with a bar for each minute and the five keys that slowed most. The analysis is kept with the run, so History opens it again on a page of its own.
- New in Stats: an Endurance report, under Speed and progress. It draws your best speed held for 1, 5, 10, 20, 30 and 60 minutes, and lists your long runs, each opening its page. It has its own time range.

## Releases 32 and 34, and Play on every board (2026-11-14)

- Training now works on every keyboard layout. If your word list is in a language your layout can't type, Training uses the layout's own language: an Arabic layout trains in Arabic, right to left, and a Russian layout in Russian. The page says when it does this.
- Letters now unlock from the home row outward, and a letter your layout has no key for is left out.
- Once every letter is unlocked, Training goes on through capitals, punctuation, numbers and symbols, one key at a time, each from your own layout; in punctuation and symbols the mark you are learning is on every other word. Switch any stage off in Settings, under Letter training, After the letters.
- On an Arabic, Hebrew, Cyrillic or Greek keyboard layout, the Course says its lessons are for Latin keyboards and offers Training instead.
- The strip of letters under the text wraps, so long alphabets such as Arabic and Urdu fit on a phone.
- New in the Library: Shelves. Books, stories, speeches, songs and poems gathered by theme (mysteries, horror, adventure, science fiction, comedy and satire, travel, the sea), by length and by period. Each shelf is a list with search, filters and Random, and every row opens the text ready to type.
- Every leaderboard has a Play button beside its name. It starts a ranked run of that board's test and language on your own keyboard layout, and names the layout when the board shown is filtered to another one. Signed out, it reads Sign in to play.

## Release 30: Stats (2026-11-14)

- Stats has four new reports, listed with the others in three groups: Errors, Habits, By kind of typing, and Library.
- Errors ranks the kinds of mistake you make (a key beside the right one, a letter left out or added, swapped or doubled letters, a wrong capital), and compares the first half of a run with the second. Each run now keeps its wrong keys, so the kinds are counted from runs typed from now on.
- Habits shows your speed by hour and by day, and how it changes through a sitting.
- By kind of typing shows your runs, speed and accuracy by mode, by text, and by language and layout when you use more than one.
- Library counts the books, stories and poems you typed to the end, the pages and paragraphs you typed, and the time, with the longest book you finished.

## Release 31: leaderboards (2026-11-14)

- Leaderboards keep each board for this week, this month, this season and all time, and a board opens on this week. Arrows beside the window's name go back to the ones that have closed.
- Every ranked test has a board in each language, and each keyboard layout has its own board. An entry shows the layout its typist had chosen.
- The test, the window, the language, the layout and who is shown are chosen in one Filters sheet.
- Press your own row at the bottom of a board to see the five places above yours and the five below.
- Many more ranked runs, in four groups: 15, 30 and 60 seconds, and 2, 5 and 10 minutes; 10, 25, 50, 100, 200 and 500 words; short, medium and long quotes, the Daily, a new Weekly challenge from a book in the library, and the Text of the year; 60 seconds with punctuation and numbers, and 60 seconds of each code list.
- A ranked run needs 95% accuracy or better, and its speed counts only correct characters.
- On a ranked run's card, Submit comes first and becomes See the board once the server has answered.
- After any run with a ranked run's setup, the card says how many people on that board you were faster than. Your speed stays in your browser.

## Fixes (2026-11-14)

- On Training, the keyboard map no longer jumps down while your letters load.
- Poem and parable pages no longer show a time under the title. The poetry and parables lists show how long each one takes to type, at your recent speed, as the lists of books, stories and speeches do.
- On a narrow phone, a book's way back no longer sits under Pause during a run.
- After Share in the results card's More, closing the sheet returns the keyboard to More.
- The guide no longer says the background sound can be chosen in More; it is chosen in Settings, or played with the sound button beside More.

## Release 29: right to left (2026-11-14)

- Arabic, Hebrew, Persian and Urdu are here, with their word lists and the Arabic, Persian, Urdu (phonetic) and Hebrew layouts. Their tests run right to left: the words start at the right and the cursor moves left.
- With Punctuation and Numbers on, these languages get their own marks, and Persian its own digits, so every one has a key on the language's layout.
- The replay of a run and its video play right-to-left text in its own direction.
- On a phone, the letters on the on-screen keyboard are larger.

## The quiet sweep (2026-11-14)

### The reader

- The reader is calmer: at the top there is only Type this and More. More holds the chapters, Highlights and notes, Zen and the rest.
- In the reader, a quote, idiom, poem or parable has Save to my texts and Share in More, as on its own page. A quote's favorite and stars are there too.
- Under a quote, idiom, poem or parable, a quiet line shows whether you typed it and read it. More takes either mark off.
- The reader no longer shows how long a text takes to read and to type. The text's own page still does.
- In the reader, a Wikipedia article's Type the introduction, Continue typing and Read it on Wikipedia are in More.

### Books, stories and speeches

- A book, story or speech now opens on its text: the title and the author on one line with the cover beside them, Continue and Read, and the page where you left off.
- Press the cover to see it larger, along with the rest of the details: the author and year, the translator and edition, its length, how much you have typed, how long it takes to read and type, Share and Reset progress.
- The chapter list and the page arrows are now under the page, beside Type this page.

### Typing a book, a quote or a poem

- When you type a book, a quote or a poem, it now looks like the typing test: no box, the same font and size, still shown in full. The reader keeps its book look.
- Font for books and long texts now offers your typing font (the new default), EB Garamond as in the reader, or your typing font everywhere. If you chose the site's font before, you now type in EB Garamond.

### Today

- The home page is now just the typing test.
- Today's picks have a page of their own, Today, at the top of the Library. Each shows its length and how long it takes to type, at your recent speed once you have a few runs.
- Today's book is one paragraph to type on its own, with a link to the whole book. Today's speech is the whole speech when it is short, and otherwise one paragraph of it, with a link to the whole speech. Every pick takes at most about ten minutes at 40 wpm.

### Compete

- The leaderboards show the board as soon as you open the page, with no button first.
- Compete has one row for ranked runs. It opens a short list of the five runs, with your best and your place on each, and a tap starts the run.
- A ranked run starts at once, without a page of rules first. The rules are in the guide.
- The privacy page says what opening the leaderboards asks for, and that nothing about you is kept.

### Small pages

- The not-found, expired-link, offline and reset pages each say one thing and offer one button.
- A shared run has one button to type the same test; Share and your stats are under More.
- The contact page opens on two choices, Report or suggest and Write to me; each opens its list of topics.
- The search page shows nothing until you type.
- Search, Wikipedia, Why contribute, Highlights, Reviews and the thanks wall have the new page title.

### Sharing

- Links to GuerillaType now share with a new tagline, "Power to the typists.", and the GuerillaType gorilla on the picture.
- A shared run's card ends with "power to the typists".
- The printed stats report's cover carries the tagline under the name.
- Every share picture now shows the GuerillaType gorilla.
- When your public profile is on, a run you share from that profile names you and links to your public page; any other run names nobody, as before.

### Lists

- Every list (quotes, poems, the library, lessons, drills and the rest) now starts with one line: search, Filters and Random. The sort and the filters are under Filters.
- A row on every list opens its text ready to type. On a wide screen, Read beside it opens the reader or the text's own page.
- Your collections of quotes have a page of their own, a row under You.
- First and last lines are now one page, with a switch between them. A line opens its paragraph ready to type.
- The notes under each list, on where the texts come from and how to suggest one, are now in the guide.

### Poems, idioms and parables

- A poem, an idiom or a parable has one Type this button and one More menu, which holds Read, Save to my texts, Share, Favorite and its stars.
- You can now favorite and rate a poem, an idiom or a parable; they sync with your account like your favorite quotes, and their lists show a heart on your favorites.
- Your typed and read marks show quietly between Previous and Next; take them off from More.
- A word list's page is simpler: its source, licence and what it is best for are behind the information button.
- Links into the guide that named a Settings group, such as /guide/#keyboard, still work; the guide gives those headings ids of their own.

### Replays

- A replay now shows only the words you reached. A timed test no longer lays out the whole word list under the few lines you typed, on the results card or on a shared run's page.
- On a shared run's page, the words you typed show once, in the replay.

### Games and modes

- The games open on their modes and Start. Each mode's tab shows your personal best in it, and How to play is in the guide, behind the information button, where it opens with one tap.
- Typing Race shows all five ghosts on a phone, with no sideways scroll.
- The line under the text is one line on a phone; a lesson's keys and a challenge's rules show whole. In letter practice it shows all 26 letters in one row, the focus letter underlined.
- A lesson's pass mark now reads "Pass at 18 wpm and 90% accuracy."
- A ranked run says so under its text, with the board's name, for example "Ranked: 60 seconds".

## A quieter site (2026-11-14)

### The phone's bar and menu

- On a phone, the bottom bar now has a tab for each section: Practice, Learn, Library, Compete (with accounts on) and You. Each tab opens that section's page.
- The phone menu is now at the top right of the header. It holds Search, Sound, Dark theme, Settings, the Guide and the site's other pages, all in one screen.
- New: a Sound switch turns every sound off and back on, and keeps the sounds you chose. It is in the phone menu, in the You menu on a computer, and in Settings, Sound as "Mute all sounds".
- On a phone, signing in is now done from the Sign in row on the You page.

### The header

- The header is quieter: Search and You are its only buttons. Settings, a Sound switch and a Dark theme switch are in the You menu, with links to Sound and to the themes in Settings.
- On a phone, Search and Menu are at the top right of every page.
- Opening a menu while the typing page is still loading no longer closes it.

### Settings

- Settings is now a short list of ten groups. Press a group to open it; on a computer the list stays beside it.
- A setting shows its name and its value. What each one does is in the guide, and the information button beside a group's title opens it there.
- The themes, the background pictures, a theme of your own, and the results card's layout each open from a row that shows your choice.
- A changed setting has a dot before its name. "Show only changed" lists them all, each with Reset.
- Search still finds a setting by what it does and by its choices.
- Every old address into Settings still works.
- Seven settings have plainer names, and Search still finds the old ones: Confidence mode is now Backspace; Lazy mode is now Accents optional; Strict space is now "Space inside a word is a mistake"; Hide UI and Hide the mode bar are now one setting, Test bar; Blind mode is now "Hide mistakes while typing"; Indicate typos is now "Show a wrong key"; Quick end is now "End on the last letter."
- Test rules is one choice of five levels. Customize opens the rules in Settings.
- Modifiers has a search field and six groups that open in place. A modifier's description shows when you press or focus it, and the ones you chose sit above as chips you can remove.
- The guide has a table showing what the mistake settings do and which one wins.

### The typing test

- The bar above the test is one line: the modes, the lengths and one Options button for punctuation, numbers, the word list, the rules and the modifiers. Every button is easier to press.
- The test's More menu holds only what belongs to a run. Quick settings moved into Settings, which opens over the test from More.
- The results card leads with your speed, accuracy and time, then the chart, three buttons and a More menu with Share, Details and Edit.
- Tooltips on the results card are short.

### Lists

- Every list in the library and in Learn is one row per piece, and the whole row opens it, at least 44 px tall.
- The index pages open on their title, with an information button for the longer explanation.
- A challenge's tiers open in place from "N tiers," each one a full-size target.
- Today's and this week's challenges, this month's goal and this year's ladders are now one tidy list above the ladders.
- The site map opens on its sections, and every line is a full-size row.
- On a phone, lists keep more of the width for the words.

### Stats

- Stats now opens on a short summary: your average speed for a range you choose, one chart, accuracy, time typed, streak, and the keys to work on next.
- The rest of Stats sits one level down in six reports: Progress, Keys and fingers, Letters and words, Runs and bests, Games, and Achievements. On a computer they are listed in a sidebar.
- Activity shows a month of days you can tap to see that day's runs. Level and XP is now part of Progress.
- Achievements show the three goals you are nearest first, then each group's badges.
- The keyboard on a phone shows one layer of keys at a time, and slowest keys are a ranked list.
- Every control in Stats is at least 44 px, and no text is under 12 px.
- With no runs yet, Stats is one line and a button to start a test.
- Explanations moved to the guide. Old links into Stats still open the right part.

### You, your account and profiles

- Your account now has pages of its own under You: Account (sign-in methods, passkeys, sync, sign out and delete account), Friends, and Your public page.
- The You page shows who you are when you are signed in: your letter, your handle, your level and your streak. Signed out, it shows a single Sign in row.
- Public profiles are shorter: your figures, your best runs with Watch on each, your year as weekly bars, three pinned achievements, and your favorites.
- You can follow someone from their profile or from a run of theirs you watch. If you are signed out, Follow takes you to Sign in.
- Your email address is no longer shown on the account page.

### Dictation, Endurance, Games, your texts and the guide

- Dictation, Endurance, Games and Your texts open on their controls, as a short list. How each one works is now in the guide, one tap away on the information button.
- Endurance shows your best for each length beside it.
- The guide's contents is easier to use: every row is a full-size target, the list shows the sections and opens the headings of the one you are reading, and links into the guide land before the page has finished loading.
- Long paragraphs in the guide are split into shorter ones.
- The reset page says what it does in plain words.

### Compete

- The leaderboards are quieter: one plain row per typist with accuracy under the name, medal colors on the top three, and your own row pinned at the bottom. Tap a row for the run's details and Watch, Follow, Report and Block. Nothing is hidden on a phone.
- The daily board keeps its countdown, Today, the day before and after, and a date picker.
- The Compete page shows your place on each board, and how long today's daily board has left.
- Site totals show the figures and their names; how they are counted is now in the guide, as is how ranking works.

## Larger things to press, and no tiny text (2026-11-13)

- Every button answers a press over at least 44 px, on a computer as on a phone. The small buttons (Type, Start, Reset and the like) look as they did; the space around them that answers a press grew.
- On Lessons, Drills and Challenges, a press anywhere on a row starts it.
- Switches are one size everywhere: Settings, Test rules, Modifiers and the phone menu. Off is an outline and on is filled, so the two differ by more than a color.
- The choices between views are one control, 44 px tall: Course or Training, the boards of the leaderboards, the year or twelve weeks on Stats, first lines or last lines.
- Test rules, Modifiers, Search quotes, the keyboard shortcuts and the test's setup on a phone share one frame: a title row that stays in view, a 44 px Close, and a body that keeps clear of a phone's rounded corners.
- The mark in the header, the star on a theme, the stars under a quote, the Close of the install note and the choices on the dictation page are 44 px targets. Dictation's six texts stand in two columns, quotes at the left and words at the right.
- No text is set under 12 px. Labels, tags, legends and the figures beside charts that were 9 to 11.5 px are 12 px. Some charts on Stats are drawn small on a phone and their labels with them; that waits for the new Stats.

## Two sentences put right (2026-11-13)

- Stats, under Personal bests: two links had run together, so the line read "Which runs count.which runs set a best." It is one sentence again: "Which runs count and which runs set a best."
- Settings, under Typing test: Training and Letters "start you on six letters and unlock the next." The line said "unlocks."

## Release 28 (2026-11-13): Passkeys

- With accounts on, the Account card has **Passkeys**. Signed in, **Add a passkey** makes one on your device, and after that **Sign in with a passkey** signs you in with your fingerprint, face or screen lock, with no email to wait for and no name to type.
- A passkey is added to an account that already exists; it never makes one. Every account keeps its email address, so the emailed link, Google or GitHub is the way back if a device is lost. There are no recovery codes.
- Offered in any browser that supports passkeys; elsewhere the buttons are not shown. An account holds up to 10, each named from the browser that made it (for example, Chrome on Windows), with the day it was added and the day it was last used. Removing one asks for the typed word.
- The account service keeps a passkey's id, its public key, that name and those two dates, and nothing else; the privacy page says so. It checks each answer itself with the browser's own cryptography: the challenge, the site's address, the signature and the counter.
- Owner, by hand: nothing. The account service deploys with the push, and makes its two new tables on first use (migration 0012 is there for a fresh database).

## Release 27 (2026-11-13): Daily picks, and the first and last lines of the books

- Two new lists, **First lines** and **Last lines**, under Library: the first sentence of each book's first paragraph and the last sentence of its last, taken from the texts when the site is built. Plays, books of verse, prefaces, introductions, appendixes and notes are left out, so not every book has a line.
- Each list has the shared list controls: a search over lines, titles and authors, filters for genre and length, three sorts and Random line. A line leads to its book; Type opens the paragraph the line belongs to, which counts toward the book.
- **Today**, under the test on the home page: a book, a passage, a fact and a speech, the same for everyone, changing at midnight UTC. The block keeps its room from the first paint, so nothing moves when it fills.

## Release 26 (2026-11-13): Dictation

- A new page, **Dictation**, under Practice: a voice on your device reads a quote or a list of words aloud, a part at a time, and you type what you hear. The text stays hidden until the end. A letter shows once it is typed right; a wrong letter shows as a red mark with no letter in it.
- Choose a short, medium or long quote, or 10, 25 or 50 words from the word list in the test bar, read in that list's language. Choose a sentence at a time (a long one is cut every 12 words) or a few words at a time, five at most.
- **Say it again** (Shift Enter) repeats the part. **Show the word** (Ctrl Enter) shows the word you are on, and the card counts it.
- Punctuation and capitals are passed over for you unless you choose to type them, since a voice says neither. With them passed over the run is assisted and keeps bests of its own.
- The card shows the whole text, with each word that had a mistake underlined and each word shown to you in italics, and counts the words typed with no mistake.
- The keyboard's next-key hint, the hand guide and Read stay off while the text is hidden. Only voices that run on the device are used. A browser that cannot speak, or has no voice for the language, says so and shows the text.
- Not yet: dictation of books, poems and your texts, whose line breaks a voice cannot say.

## Release 25 (2026-11-13): Endurance

- A new page, **Endurance**, under Practice: runs of 5, 10, 20, 30 or 45 minutes, 1, 2, 4, 8, 12 or 24 hours, or until you stop, from the word list chosen in the test bar.
- Breaks are welcome, for food, sleep or a wash, as long as you need: Pause, or close the page. Paused time never counts, a saved run waits seven days, and no break keeps a run from setting a record. Every hour of typing, a quiet line says a break is welcome, and the card says how long you typed and how many breaks you took.
- Every minute of typing gives a split, its speed and accuracy, and a quiet line under the text says how the last one went. Paused time never counts, a hidden tab pauses the run, and the screen stays on where the browser allows it.
- The run saves itself every few seconds. After a reload or a closed tab, open the same length within seven days and press Resume: it goes on from the same character with the time it had left, and the card counts the whole run.
- The card shows each minute as a bar and in a table, and says whether your second half was faster than your first. Your endurance best for each length is set by a run typed to its end, breaks and all.

## Release 24 (2026-11-13): Training on the lessons page

- The lessons page offers two ways to learn: **Course**, the lessons, shown first, and **Training**, which builds each lesson from your own letters. The page remembers your choice.
- Training draws your keyboard: the focus letter outlined, each unlocked letter with its confidence as a number and a fill, and the locked letters hatched. A line says how many letters are unlocked, which one is next and what it needs.
- A training lesson lasts about 45 seconds: as many words as your unlocked letters take that long at your own speed. **Lesson length**, in Settings under Training, makes it 30 seconds to two minutes.
- After each lesson the card says which letters gained confidence and how many still stand before the next letter, and **Next lesson** starts the next one at once.

## Release 23 (2026-11-13): profiles you shape

- Under Settings, Account, a public profile now has Show on my page: switch each part on or off. Best runs and the year of activity stay on, as before; the library, achievements and favorites start off.
- **The library:** each book of the library you typed in, with its cover and how far you typed it, or that you typed it to its end.
- **Achievements:** every one you earned, by group, drawn as badges in your theme's colors, with up to three pinned first.
- **Favorites:** a book of the library, a keyboard layout, a language and up to three test modifiers, each chosen from the site's own lists.
- A part you leave off is not sent at all. Best runs the server replayed keep their Watch button.

## Release 22 (2026-11-13): a daily board for each language, and the boards redesigned

- A daily board for each of the 40 other languages with a 1,000-word list, each with its own daily text, beside English. Choose the language under Daily; the page remembers it.
- A board for the text of the year: the year's passage, typed as a ranked run, the board starting empty on January 1.
- Every daily board resets at 00:00 UTC. The board says when, in your own time: "Resets in 15 h 3 min, at 12:00 AM your time."
- The board page opens with one line saying where you stand ("You are 10th of 230 on today's Polish board"), then your best, the distance to the next place and the share of the board you are faster than. The first three stand on a small podium, every entry is marked Verified, and the table shows consistency. While your row is off screen, it stays pinned at the bottom with Show me. A short note says how ranking works, and Yesterday opens the day before.

## Release 21 (2026-11-13): sound and theme panels in the header

- A speaker in the header opens a small Sound panel: the key sound and its volume, the error sound, and the background sound with Play or Pause and its own volume, then a link to all sound settings.
- The sun or moon now opens a Theme panel: Light or Dark, Follow my system, the theme for each side with favorites and recent themes first, a search of every theme, and Random theme after each run.
- On a phone, the menu has Sound and Theme buttons that open the same panels from the bottom of the screen. Esc or a click outside closes a panel.
- Search in the header is an icon at every width. From 768 px there is no separate sign-in button: the You button on the far right shows a check mark when you are signed in.
- Fixes: the hand guide no longer shows above the results card, and the typing text no longer joins letters such as "ff" into one shape.

## Release 20 (2026-11-13): this month, progress over time, and the timeline of records

- Stats opens with **This month**: average speed and accuracy, time typed, words typed and days practiced, each beside last month's.
- **Summary in words**, in Settings under After a run, adds a few plain sentences above them: how this month compares with last month, and the key you miss most often. Off by default.
- **Progress over time**, under Progress: the average speed of each day, week or month as a line, with a ring where a test set a new personal best, and the same as a table.
- **Timeline of records**, under Runs and bests: each new personal best and each achievement, newest first.

## Release 19 (2026-11-13): site totals

- A public page, **Site totals**, under Compete: runs finished, runs ended early, restarts, characters, keystrokes and time typed, for today, the last seven days, this year and all time; the runs of each of the last 30 days; the kinds of practice, word lists and layouts in use; and how speed and accuracy are spread.
- Each run ends by sending the account service a short anonymous record, with no name, account, cookie or anything typed. The service adds it to the day's counters and keeps nothing else. Count my visits off, Do Not Track, or Global Privacy Control sends nothing. No figure from fewer than ten runs is shown, and the shares leave out the current day. The privacy page has a section on it.
- Only in the build with accounts, since the counters live in the account service.

## Release 18 (2026-11-13): the month, the year, and the text of the year

- The challenges page has a goal for the month, the same for everyone: a number of words, hours or days of practice. It says how far you have come and how many days are left.
- Three ladders for the year: words typed (100,000, 500,000 and 1,000,000), hours typed (25, 100 and 250) and days practiced (100, 200 and 300). Everything you type counts once, game rounds included. Stats shows the same under **This year**.
- The **text of the year**: one passage from the books, stories and speeches, the same for everyone all year. Your best run of it in the year is kept and shown.
- Earlier years stay readable at the foot of the challenges page. Twelve new achievements: meeting the month's goal once, six times and twelve times, and each tier of the year.

## Release 17 (2026-11-13): the hand guide

- In the lessons that teach where the keys are, two hands under the text light the finger that types the next key, and that finger moves toward it. A capital lights the other hand's little finger too, for Shift. If your device asks for less motion, the finger is lit where it rests.
- Settings, under Keyboard, and Quick settings, under On-screen keyboard, choose where it shows: the first lessons, every test, or nowhere. It follows your layout and steps aside for a phone's typing keyboard.

## Release 16 (2026-11-13): thirty more modifiers, and teasing remarks

- Thirty more test modifiers, 48 in all, in the wand on the mode bar and in Settings under Typing test. New kinds: text that moves (five, each behind a warning, and none moves when your device asks for less motion), words said aloud (**Hear each word** and **Listen only**, with your device's own voices), and changes to the keys (mirrored keys, no spaces, underscores for spaces). New word sources include all capitals, alternating case, random letters and characters, binary, hex, Morse code, ROT13, poems and Wikipedia articles. **No restart** turns off the restart keys during a run.
- The modifier that speaks each word is named **Hear each word**, so it is not confused with Spoken words under Accessibility, which reads the text in more ways and with a voice you choose.
- **Teasing remarks**, in Settings under After a run: a short joke about the run under the numbers. It teases the run, never you. Off by default.

## Release 15 (2026-11-13): book passages as very long quotes

- A fifth quote length, **very long**: 983 passages of 400 to 2,000 characters from the books, stories and speeches on this site, each chosen to read well on its own. Choose it in the mode bar after quote. Each passage names the work it comes from.
- The quotes list and Search quotes show a passage's opening and its length, and find it by any of its words. **Any** and today's quote stay short, medium or long.

## Release 14 (2026-11-13): similar books, and Recommended for you

- **Similar books** under each book's page: up to six, by the same author, on the same subjects (the Standard Ebooks edition's tags), of the same genre, from the same years or of a like length, each with the reason that counted most. Worked out when the site is built, the same for everyone. Stories and speeches list similar stories and speeches.
- **Recommended for you** at the top of the library: six short, well-known books at first; once you have typed part of a book or read one to its end, books like those, worked out in your browser. Nothing about what you read is sent.

## Release 13 (2026-11-12): Slovenian, Albanian and Bosnian, and 34 more layouts

- Three more languages: Slovenian (1,000 and 5,000 words), Albanian and Bosnian (1,000 words each). Each list is ranked by wordfreq or FrequencyWords (CC BY-SA 4.0) and credited on its page, and the word filter covers all three.
- 34 more keyboard layouts, 65 and a numpad in all, each with its finger map, emulation and drawing: US International, Canadian French and Multilingual, AZERTY for Belgium and AFNOR, Swiss German and Swiss French, Portuguese, Latin American Spanish, Icelandic, Estonian, Lithuanian, Slovak, Croatian, Romanian, Turkish F, Albanian and Esperanto; Belarusian, Bulgarian (BDS and phonetic), Serbian and Macedonian; Greek; UK, Spanish, Swedish (Svorak) and Norwegian Dvorak; Colemak-DH for ISO boards; BÉPO, Neo, Bone, and Carpalx QGMLWY and QGMLWB. Drills that follow your layout follow these too. The license page credits the bépo project and its CC BY-SA license, and the Neo project.
- Settings, On-screen keyboard: **Layout the keyboard draws** shows another layout than the one you type on, and lights each key where that layout has it.
- Three more keyboard shapes: Alice (split, each half turned inward), and steno in staggered rows or in straight columns.
- Arabic, Hebrew, Persian and Urdu, typed right to left, and their layouts are written but held back for their own release.

## Release 12 (2026-11-12): spoken words

- Spoken words, in Settings under Accessibility: your browser reads the text aloud as you type, in a voice on your device. Choose each word as you reach it, each key and the finger that types it ("f, left index") in lessons and drills or in every test, or each sentence before you type it. Pick the voice for your word list's language, how fast it speaks and how loud, and hear a sample. Only voices that run on the device are used, so nothing you type leaves it, and a language with no voice is named rather than read wrongly. It is off until you turn it on.
- With Spoken words on, a screen reader is told only when a test starts and ends, so you hear one voice at a time. Pause, the end of a test, opening Settings or Stats, and leaving the page stop the voice.

## Release 11 (2026-11-12): a Privacy switch, and the remaining settings

- Settings has a **Privacy** section. **Count my visits**, on at first, is the one thing this site counts; turned off, this device does not load Umami at all. The section also says what is kept and what is not. The privacy page and the guide say so.
- Typing test: **Delete on error** has a new choice, **Letter and the one before**, which takes back the letter before the wrong one too; **Letter** is unchanged. Two hard choices also jump back to the word before on a wrong first letter. **Indicate typos** has Both. New under More settings: **Ignore a space before a word**, **Lock words typed right**, **Quick end** (on at first), **Hide extra letters**, and Flex for the minimum burst of long words.
- While you type: live burst can measure the last word; **Flash the timer**; an **out-of-focus warning**; a switch for the line of **key tips**; and a **frame rate** limit, kept on the device.
- The tape can move word by word. The error sounds have a fourth, Drop, and can play with the key sounds off. A background picture can be fitted Cover, Contain or Stretch, and can come from an address on another site, off unless chosen, with a line saying that site then sees your IP address.
- After a run: **Results in the console** hides the card's numbers and writes them to the browser's console.
- The command line in Search can list settings as menus: the sections, then their settings, then the choices.
- Every new setting starts as the site was before it, so nothing changes until you choose.

## Release 10 (2026-11-12): source and author links, and the Authors page

- A new page, [Authors](/authors/), lists everyone with two texts or more here, with a search and a filter for what they wrote. Choose a name to see their books, short stories, poems and speeches, each linked to its page, and links to their quotes, songs, rhymes, fables and self-talk lines in those lists. The library page links it (Browse by author), and so do the site map and the search, which finds authors by name.
- An author's name is a link to their entry wherever it shows: under a book's, a story's, a speech's or a poem's title, in the quotes, poetry, stories, speeches, songs, rhymes and self-talk lists, under a quote or a book on the practice page, in the reader, and on a shared run's page. A translator's name is a link only when they are an author here too. Someone with one text here has nothing else to go to, so their name stays plain.
- Where a quote, a poem, a self-talk line or a rhyme names the work it is from and that work is here, its title is a link to the work's page: on the practice page, in the reader, in the lists, and in the results card's Details, which opens the book at the chapter the quote is in. Each match is made when the site is built, by the work's own address or by its exact title and author, never guessed; a source that matches nothing, or more than one work, stays plain.
- Following a name or a work under the text in the middle of a run pauses the run first, so it waits where you left it.
## Release 9 (2026-11-12): search quotes in the test, Repeat quotes, and your own word lists

- **Search quotes**, the magnifying glass in a quote test (or "search quotes" in Search), finds a quote by its words, its author, its work or its year, with a length filter and Only my favorites. Choose one and it starts at once. Down moves into the list, Enter types the quote, Esc closes.
- **Repeat quotes**, in Settings, Restart, off by default: a restart in the middle of a quote brings the same quote back as a fresh try. Before the first key, or once the quote is finished, a restart still moves on.
- **Your word lists**, under Your texts: your own words or phrases, typed in a time or word test like any word list. Keep each word alone, each line together, or the words between `|` signs, and choose shuffled, random or in order. A list stays in this browser and is never synced; the word filter never reads it. Each list keeps its own personal bests.
- The quote list and the quote search load lighter: the quotes are now in 64 files rather than 32.

## Release 8 (2026-11-12): reading and typing times, a daily goal, and larger covers

- Every text with a length says how long it takes to read and to type: a book's page (and, under the page, that page and its chapter), a story, a speech, a poem, a parable, the reader (songs, rhymes and Wikipedia articles too), the lists of books, stories and speeches, your texts, and the Wikipedia articles you opened. Reading is at 240 words a minute. Typing is at your recent speed, the middle of your last 20 runs, in the unit you chose, and at 40 wpm until you have 3 runs, which the page says. Part typed, a text shows the time left from your place. The lists of stories, speeches, poems, idioms, parables, songs and rhymes gain **Longest first**.
- A **daily goal**, under Settings, After a run: minutes of typing, words typed or runs finished, off until chosen. With one set, a quiet line under the test, on the results card and on Stats says how far today has come. Every kind of typing counts, the games' rounds included. No streak, and nothing said about a day missed.
- A book's or a story's cover and a fable's picture open larger on a click, whole, with the artist and the license; on the item's page `Enter` opens it too, and the X, `Esc`, a click outside or a swipe down closes it.

## Release 7 (2026-11-12): more fonts, your own font file, and text layout

- Settings, Text and cursor, Typing font offers 99 fonts, up from 28: monospace fonts, fonts made to be easy to read (OpenDyslexic, Andika, Atkinson Hyperlegible Next and Inclusive Sans join Atkinson Hyperlegible, Lexend and Intel One Mono), sans serif and serif fonts, among them Inter and EB Garamond, which the site already serves, and a few that look handwritten (Comic Neue, Comic Relief, Shantell Sans, Playpen Sans, Patrick Hand, Balsamiq Sans). Each is under the SIL Open Font License or the Apache License; the license page lists every one.
- The list is grouped under headings, and a box above it narrows it as you type a name or a kind (serif, proportional, Cyrillic). Enter picks the first font found.
- Only the font you pick is downloaded: from Bunny Fonts, or from this site for the thirteen Bunny does not carry (Monaspace in five styles, Maple Mono, iA Writer Mono, mononoki, Iosevka Curly, League Mono, Pitagon Sans Mono, Adwaita Mono, OpenDyslexic). While a monospaced font downloads, the text is drawn in a font on your device scaled to its width, so no line moves when it arrives, and the chosen font, size and layout are put on the page before it first draws.
- Your font file: choose a WOFF2, WOFF, TTF or OTF file and type in it. It is kept in this browser for the profile, never uploaded or synced, and left out of backups and the settings file. Delete everything and deleting the profile delete it too.
- Text layout, for the text you type and the reader: Justify, Paragraph indent (none, small or large), Line height, Paragraph spacing and Letter spacing. Each starts as the page was. The cursor stays on its letter in a justified or indented text, in word tests, books, the tape and the reader; poems, songs, quotes and a fable's moral keep their own shape.
- Settings, Reading: Font for books and long texts sets the reader, and a book, quote or poem on the practice page, in your typing font; Text width in the reader makes its column narrow, wide or wider.
- On the tape, the cursor no longer slides in from the corner while a book loads; it starts on its letter.

## Release 6 (2026-11-12)

- The home page says how many people are on the site, in one quiet line just above the footer's links: "12 people online". The number is Umami's count of visitors seen in the last few minutes, asked by the site's own server about once a minute and never by your browser. Below 5 the line stays hidden, and it shows nothing until the Umami key is set on the server. Its room is kept from the start, so it never moves the page.

## Release 5 (2026-11-12)

- Anything deleted for good asks you to type a word first: delete, clear, remove, reset or forget, matching the button. Delete account asks for your handle. The button does nothing until the box matches exactly, and the line under the box says why; a screen reader reads the same line. This covers deleting a profile, a text, a collection, a preset, a saved theme, a Wikipedia article, your picture, a short link and everything in this browser; clearing marks and missed words; resetting letter progress; forgetting weak keys; and removing your leaderboard entries.
- Deleting a filter preset in the run history now asks first; it used to go at once.
- Reset letter progress showed no explanation; it now says what starts again.
- With a public profile, your handle on the Account card links to it, and so do the handles of the people who follow you, when their profiles are public. A handle whose profile is off stays plain text.
- Share your profile: a button on the Account card and on your own profile page opens the share sheet, with your device's share menu, Copy link and the usual destinations. It is shown only to you, and only while your profile is public. The link carries the profile's address and nothing else.
- The share sheet has a Text message destination.
- With accounts on, the phone's bottom bar has a Compete tab after Library. It opens a sheet of Leaderboards, Ranked run and Daily ranked run.

## Release 4 (2026-11-12)

- With accounts on, a sign-in icon sits at the top right of the header, on a phone too. It goes to the Account card. Once you are signed in the same button shows an account icon and reads "Account", and it does not move.
- Compete is a menu of its own in the bar, with Leaderboards, Ranked run and Daily ranked run. They left the You menu. The phone's bottom bar keeps its five tabs; the phone menu lists Compete.
- Account and Profile and data are the first two sections of Settings, before Start here, and the contents list follows.
- The menu may hold 38 links with accounts on.

## Release 3 (2026-11-12)

- Continue typing on a book's page comes back to where typing stopped, in the view it was left in: a paragraph typed alone reopens as that paragraph, a page as that page, at the same character. It used to open the page of the first paragraph not yet typed.
- The Read button in the practice toolbar is an icon, like its neighbors; its name and tooltip are unchanged.
- The user guide's contents stay in view on every screen. Wide screens keep the side list. Below 1024 px a bar under the header names the section you are reading and opens the list.
- Stats says less. The long explanations of Level and XP, the bigram chord, the heatmap, personal bests and the totals are in the guide, each behind a short link, and the guide's Stats and XP sections are rewritten in shorter sentences.
- The site no longer speaks of its code as open: the guide, contact page, terms, license page and site map say only that the site's own words are in the public domain. The license page still credits every outside work.
- The menu may hold one more link (34, or 37 with accounts), and Letter practice has its link in Practice.
- Background sound goes on from page to page. Change pages and the music or noise you had on starts again within a fraction of a second, from the same second, with a short fade. Where the browser wants a press first, the first key, click or tap anywhere plays it on, and pages with no sound button of their own show a small one in the bottom left corner. A sound left more than 30 minutes ago is only offered, not started.

### Letter practice (2026-11-09)

- A new kind of practice, **letters**, in the mode bar after adaptive. It starts you on six letters and types words made of those letters alone. When every unlocked letter reaches your target speed and accuracy, the next letter unlocks and joins the words. The letter you are least sure of is the focus letter and is in every word. A run is 25 words.
- The letters unlock in the order your language uses them most, read from its 1k word list; the first six are common letters that make many real words together, with a little preference for the home row of your keyboard layout. Every language with a word list has its own order.
- The words are made up from the language's own letter patterns, so they sound like it, and real words join them once enough use only your unlocked letters. Every word goes through the word filter.
- Under the text, each letter shows as unlocked, the focus or locked, with a bar for its confidence: its speed as a share of the target, held back when its accuracy is under the target. A screen reader hears the unlocked letters, the focus letter and how many are left. The results card says when a letter unlocks and lists each letter's speed, accuracy and confidence.
- Settings, Typing test, Letter practice sets the target (35 wpm and 95% accuracy at first, the speed in your own unit), and has Unlock every letter and Reset letter progress. Progress is kept for each language and layout in each profile, and syncs with your account.
- Letter runs are saved like other practice, set no personal best, count toward your stats, streak and XP, and show in Stats as Letters. Auto-advance has a switch for them.

## Release 2 (2026-11-12)

- Best accuracy is gone from Stats and from the Games table: once one run was perfect it said 100% for good. The Accuracy tile now shows your average over the last 30 counted runs, and a new Accuracy section shows average accuracy with its change from the 30 runs before, clean runs (no error left in the text), errors per 1,000 keys over the last 30 runs and over every run kept, and accuracy at speed (runs at or above your own median speed against the rest). A flagged run enters none of them.
- A new Totals section: characters typed, time typed, runs started, runs finished and restarts. A run starts with its first key, finishes when it is not stopped early, and a restart is a run begun again before its end. They add up across devices with the rest of the profile and begin counting from this version.
- The guide describes both.

## Release 1 (2026-11-12)

- Help with the site comes through the contact form, not GitHub. The contact page and the guide say so and no longer link to the source; the repository takes no issues or pull requests, and its code of conduct and templates are gone.
- Sign-in mail can carry a Reply-To. It is sent only when the Worker secret `REPLY_TO` is set, so no address is written in the repository or on the site.

## Fixes after the release (2026-11-09)

- Coming back to a text you left part way keeps what you typed on the page. Continue typing on a book, Type this book in the reader, or a story, poem, parable, speech, song, rhyme, quote, Wikipedia article or text of your own opened at its kept place used to cut away everything before that place; it now shows as typed, with the cursor on the next character. It is only shown: it adds nothing to your speed, accuracy or keystrokes, and Backspace stops at the kept place, as before. Highlights in it show too. Finished words set to Fade or Dots look that way on it; the effects that clear a word leave it faint instead.
- On tape with reduced motion, a book's first page could leave the cursor beside its letter instead of on it. The tape now measures the line from its layout.
- A drill that adapts to the keys you miss runs 40 items, as the plain drill does. A drill of ten words ran only 20 once it had something to adapt to, half as many as before.
- The Second wind challenges' line on the challenges page reads as a sentence: "Clear it at the tier's speed and 96% accuracy."
- The guide says a quote's favorite and stars are under it in the reader, since a quote has no page of its own.
- On a dark theme the header's gorilla is the light one from the first frame. It used to show the dark gorilla while the page loaded and then switch.

## Self-talk and Facts (2026-11-08)

- A new page, [Self-talk](/self-talk/), in the Library menu with the short texts: encouraging, steadying lines to say to yourself, word for word from writers published in 1930 or earlier (Marcus Aurelius in George Long's translation, Epictetus in Thomas Wentworth Higginson's, Ralph Waldo Emerson, James Allen, Samuel Smiles, Ralph Waldo Trine, Orison Swett Marden and Émile Coué). Search them, or keep one writer, one theme (calm, courage, persistence, focus, kindness, growth), one length or your marks.
- A new page, [Facts](/facts/), in the Library menu beside the word lists: short facts in plain words about space, the human body, animals, plants, the earth and the oceans, physics, chemistry and numbers, each checked against a named source: mostly NASA's, with the National Cancer Institute, NOAA, the U.S. Geological Survey, the Smithsonian's National Zoo, NIST and others. Keep one topic, one length or your marks.
- As with songs, neither has a page per item: a line or a fact opens in the reader, with Previous and Next through its list, and Type types it. A fact's source is linked under it in the reader, and every source is listed with the day it was checked. After a run, the results card's Details names a line's book and printing or a fact's source, and Next goes on to the next line or fact.
- Each is its own mode in your stats, Self-talk and Fact, and counts toward your totals, streak and XP. Highlights, notes, read marks and your place work as in any other text; share links name the line or fact and never carry its words. The site search finds both.

## Space pictures behind the page (2026-11-08)

- Settings, Look, Background has a Space group after the museum's pictures: nebulae, galaxies, star clusters, planets and the Earth, from the James Webb and Hubble space telescopes (as released by ESA/Webb and ESA/Hubble under CC BY 4.0) and from NASA's own image library. Each is a wide and a tall picture made for a full window, and only the one you choose is downloaded, from this site; the small pictures in the grid come from a few combined sheets.
- The credit line of the chosen picture shows under the grid, exactly as its source gives it, with links to its page and its license. The license page lists every one, and says that no space agency endorses the site.
- Searching the grid finds a Space picture by its name, by what it shows (NGC 3324, Carina Nebula) or by its telescope. The Light pictures and Dark pictures filters, the dimming, blur, brightness, saturation and opacity work on them as on any picture, and at Strong, Medium and Light dimming the text keeps its contrast over them.
- Random picture after each run has a new choice, A space picture. Any picture still means the museum's pictures, so nothing changes for anyone who chose it before.

## More quotes, on one list (2026-11-08)

- [Quotes](/quotes/) has 3,904 quotes now, from 199: famous lines from Shakespeare, Milton, Pope, Byron, Wordsworth, Tennyson, Burns, Longfellow, Burke, Emerson, Lincoln and more, every one published in 1930 or earlier, or said by a United States official in office. More are coming.
- A quote has no page of its own. Its words open it in the reader, where Add to favorites and your rating sit under it, and Type types it on the practice page, as before. An old link to a quote's page opens that quote in the reader. Your typed marks, read marks, favorites, ratings, collections, personal bests and shared links all keep working.
- Search the list by words, author, work or year. Keep one time, one author, where it was found (a text on this site, a quotation dictionary, or the earlier picks) or a length, or your marks, and sort by author, year, length or what you typed last.
- Each new quote is typed from its own work: as the book, play, poem or speech on this site prints it, or as an early printing on Project Gutenberg has it. About 1,460 were found through John Bartlett's Familiar Quotations (1905), and about 2,240 by reading the site's own texts with Wikiquote's lists of known lines as a guide. After a run, the results card's Details names the work and the place in it, links that place on this site or the printing, names the dictionary page where there is one, and says why the quote may be here. The license page credits the dictionary.
- Today's quote is picked from all of them, and one day's quote is no guide to the next.
- The list opens fast on a phone: the page holds its first 200 quotes and draws the rest once it has loaded, 200 at a time with Show more, and the search, filters and sorts reach every quote. Without JavaScript the list is 200 to a page, with a link to each page. A quote test reads only a small file that holds its quote, not the whole list.

## Swipe to turn the page (2026-11-08)

- On a phone or a tablet, swipe left to go on and right to go back wherever you read: in the reader, one paragraph when you read one alone and a chapter (a page of a Wikipedia article, a part of a song) when you read a whole one; on a book's, story's or speech's own page, its pages; and on the page of a quote, idiom, parable or poem, the one either side. Read on the practice page and Zen swipe the same way.
- The reader has Previous and Next for a quote, idiom, parable, poem or song now, under the text, in the order of its list, or the order the list showed when you last searched, filtered or sorted it. A swipe past the end of the text goes there too.
- The text follows your finger a little, slides out and the next slides in; with reduced motion it simply changes. A short or mostly upward swipe does nothing, one that starts at the very edge of the screen is left to the browser's own back and forward, and selecting words, the highlight bar, a field or anything open over the page never turns it. Scrolling and pinching to zoom work as before.
- The first time you read on a touch screen, a small note says "Swipe to turn the page", once on that device. Settings, Reading has Swipe to turn pages to turn it off.
- Read on the practice page shows none of the typing test's buttons while you read: the mode, Restart, Previous and Next quote, Restart paragraph, the skips, Pause and End, the background sound and More step aside, and come back as they were when you type again. On a phone they no longer sit over the text or under Zen's X.

## Rhymes and tongue twisters (2026-11-08)

- A new page, [Rhymes](/rhymes/), in the Library menu under Poems and songs: 964 nursery rhymes, limericks, nonsense verse, counting-out rhymes and riddles in verse to read and type, every one printed in 1930 or earlier. The Real Mother Goose, Halliwell's Nursery Rhymes of England, Edward Lear's limericks and nonsense songs, the counting-out rhymes Robert Ford and William Wells Newell collected, and The Book of Riddles of 1846.
- A new page, [Tongue twisters](/tongue-twisters/): 43 tongue twisters printed in 1930 or earlier, from Peter Piper's book, Halliwell, an elocution book, a folklore journal and a book of party games; none was written for the site. It has no menu link of its own: the Rhymes page, the Drills page, the site map and the search reach it. The Tongue twisters drill stays as it was, and each links to the other.
- Filter rhymes by kind, collection, writer, length or your marks; filter tongue twisters by the sound they drill, worked out from their words. Sort by title, year, length or what you typed last. Random opens one.
- Each opens in the reader, with highlights, notes, Zen, and Previous and Next in the list's order, and Type types it on the practice page with your place kept to the character. A riddle's answer is never part of what you type: the reader shows it when you ask, and the results show it once you have typed the riddle.
- A run is its own mode, Rhyme or Tongue twister, in your stats. It counts toward your totals, your streak and XP, and sets no personal best. A shared run names the item by its id, with none of its words.
- The license page names every printing they come from.
- The header's panels hold at most 31 links with accounts off now (30 before), to make room for Rhymes.

## Songs (2026-11-08)

- A new page, [Songs](/songs/), in the Library menu and the phone's Library sheet: 1,054 songs to read and type, every one published in 1930 or earlier. Ballads (the Child ballads), folk songs (cowboy songs, Australian bush songs, songs of Devon and Cornwall and of the English countryside), sea songs and shanties, popular songs (Robert Burns, the Elizabethan song-books), Gilbert and Sullivan, and patriotic songs and anthems.
- Search the list by title, writer, year, first line, or any word of a song. Keep one kind, time, country, writer or length, or the songs you typed, started or read, and sort by title, writer, year, length or what you typed last. Random song opens one.
- A song has no page of its own. Its title opens it in the reader, with highlights, notes and Zen as for a book, and Type types it on the practice page, verse by verse, a page at a time, with your place kept to the character. A long ballad is read and typed in parts.
- A song's run is its own mode, Song, in your stats and history. It counts toward your totals, your streak and XP, and sets no personal best. A shared run names the song by its id; the link carries none of its words.
- Each song is typed from a dated printing on Project Gutenberg, word for word. Verse numbers, the word "Chorus" and directions to the singer are left out, and a chorus is typed as often as the printing gives its words. After a run, the results card's Details names the printing and why the song may be here; the license page names every collection.
- The Library menu sets its ten links in four groups now: Long texts (Books, Short stories, Speeches and Wikipedia), Short texts (Quotes, Idioms, and Fables and parables), Poems and songs (Poetry and Songs), and Words (Word lists).
- A page of verse left part way and finished after a reload is marked typed. Its stanzas were not, in a book of poems too.


## Speeches (2026-11-08)

- A new Library section, Speeches, at /speeches/: 452 speeches to type, from Pericles over the Athenian dead to the State of the Union address of 2026. Orations of Greece and Rome, sermons, speeches in parliaments and from the dock, every inaugural address, the State of the Union addresses that were spoken, the fireside chats, and speeches of presidents and other officials in office.
- Every speech was published before 1930, or was given by an official of the United States government in office. Each page says which, who gave the speech, when, where and on what occasion, and links the edition its text is typed from: a Project Gutenberg ebook or a Wikisource transcription.
- Search the list by title, speaker, year, occasion or any word in a speech, and narrow it by age, country, speaker, kind, length and how far you are.
- A speech is typed a page at a time, as a book is, with your place kept and the read mark from the reader. A speech over 2,500 words is in parts. Highlights and notes work on it, and the highlights page lists them under Speeches.
- Speech is its own mode in your history and on the stats page, and counts toward your totals, streak and XP.
- The site search finds speeches. The Library menu now sets its nine links in four groups: long texts, short texts, articles and words.

## The results card is yours to arrange (2026-11-08)

- Settings, After a run, Results card, sets what the card after each run shows. Show or hide each part: speed, accuracy, raw speed, consistency, time, the chart, the XP change, the personal best line, missed words, Details and the actions. Move a part by dragging its handle, or with its up and down arrows, which work from the keyboard and a screen reader.
- The top row takes up to four numbers, the first drawn large, from every measure a run has: speed in your unit, cpm, accuracy, raw speed, consistency, errors, time and XP.
- The chart can draw any of its three marks (the speed line, the raw line and the crosses for mistakes), with the raw line smoothed over one, three or seven seconds, at three heights.
- Three layouts to start from: Minimal, Standard and Everything. Standard is the card as it was, and every profile keeps it until it is changed. Any change makes the layout Custom, and choosing another layout keeps yours for later.
- A preview shows each change at once. Edit, on the card itself, opens the same editor over the card, with the run you just typed in the preview.
- Missed words is a new part: each word you hit a wrong key in, once.
- With the actions hidden, Enter still starts the next test. The picture a shared run makes, and the replay, are the same whatever the layout. The layout is part of the profile, goes into the settings file, and follows you between devices with accounts on. The command line in Search changes it too ("results card minimal").
- With reduced motion turned on in your system, closing Settings or Stats over a page now puts focus back on what opened it. It was left on the page itself.

## More than 2,000 drills, on your own layout and in 17 languages (2026-11-08)

- New drills of places, each following your keyboard layout: every key with the other keys under its finger, building blocks that add one key at a time to the home row, the number row, rows together, each finger's reach, same-finger pairs, Shift with the other hand, and the space bar after every finger.
- New drills of numbers (money, dates, times, phone numbers, two-digit numbers), of each symbol on the keyboard, of each code list's keywords, symbols and brackets, and of your own weakest keys, weakest pairs and missed words.
- Each language with a 5,000-word list has a page of drills: its 60 commonest letter pairs, its 40 commonest groups, and its words by how common they are, 100 at a time and then 500. /drills/ links to each. Every drill's text is made fresh from the word list when you start it.
- The old letter-pair drills open the English pair they were, and what you did in them counts there.
- On a touch screen without a keyboard switched on in Settings, the drills of places are hidden, with one line saying so and a button to show them.
- New achievements for drills done: 10, 50, 100 and 250, and a first drill of places, of pairs and of your own keys.

## Over 500 challenges, in ladders, with a daily and a weekly (2026-11-08)

- The challenges are made from 14 families: speed, distance, accuracy, endurance, consistency, no fixing, stop on error, second wind, each language's word list, each code list, numbers and symbols and capitals, real texts, your own slowest keys, and a few special ones. Each family has ladders of tiers, named by their goal ("Speed, 60 seconds, 70 wpm"); the page counts them from the data.
- /challenges/ lists one row per ladder, with its tiers as small marks you can open one by one. Start opens the next tier you have not cleared, and the row says how many you have cleared.
- A challenge's words are in the language chosen in the test bar, unless it names a list of its own.
- A new goal, consistency: an even speed, second by second.
- Today's challenge and this week's are picked by the date, the same for everyone, with nothing sent anywhere. The page says when you have cleared them and how many days in a row.
- Every old challenge link opens the tier it became, and your bests count there when they meet its goal. The five speed tiers keep their names, Bronze to Diamond, on Speed, 60 seconds. Next challenge moves to the next tier.
- New achievements: a first tier in each family, 100 and 250 challenges, the daily three, seven and 30 days in a row, and four weeklies. Challenge sweep now asks for 25 different challenges; whoever earned it keeps it.

## Challenges and drills do what they say (2026-11-08)

- A challenge turns off Space skips words, Forgive errors, Ignore capitalization and Skip punctuation for its run. A run with test modifiers on, or one flagged as faster than a person types, clears nothing, and the card says why.
- A timed challenge gets more words as you type, as a timed test does, so Gold and Diamond last their full 60 seconds and Hour of power its full hour.
- Mountain climb has its third part: the last 30 words come from words 1,001 to 5,000 of English. 100 numbers types 100 numbers; Code mode and Code marathon type the site's JavaScript list, 40 and 200 tokens; Symbols only types symbols from the site's code lists and no letters.
- Zen is no longer a challenge. It is a mode, and any run cleared it. An old link to it opens Zen.
- A challenge you tried and did not clear stays marked Tried on the list.
- Home row, Top row, Bottom row, the hands and the eight finger drills follow your keyboard layout: on Dvorak, Home row drills a o e u i d h t n s. Their words come from your language, and each key the drill names is typed. The finger drills type only their own finger's keys.
- A drill is done when you type it at 95% accuracy or better over at least 20 keys. The list shows Done with your best, or Tried; drills typed before now count by the same rule.
- A drill that types characters your layout does not have says so when it starts.
- Fixed in the drills: a word listed twice, a word that is not a word, the tongue twisters typed in order, and each drill's keys listing every character it types.

## Lists no longer move when you jump to the end (2026-11-08)

- On the poems, quotes, idioms, lessons, drills, challenges and word lists, dragging the scroll bar to the end of the list moved the rows on screen a moment later, as each was drawn at its real height. Every row shown is now drawn at once, so nothing moves.

## The library has the same search, filters and sort as every list (2026-11-08)

- The library uses the controls of the other lists: a search, filters for the genre, the era, the author, the length and how far you are, and a sort by title, author, year, length or when you last typed a book. What you choose is in the address, so a list can be shared and Back undoes a filter, and the page opens as you left it.
- /library/ now shows every book, 200 at a time, with Show more, and each cover is drawn as its row comes near. On a phone the filters and the sort are in a sheet that Filters opens.
- Without JavaScript the library is still a hundred books to a page, with the pager. A page past the first shows its own hundred and the pager until you search or choose a filter.
- The era filter says "1500 to 1799", which is what it keeps.
## Anyone may help improve the site (2026-11-08)

- The guide's About this site and the contact page say that the code and the site's own words are in the public domain, so anyone may help improve them, with links to the source on GitHub and to its CONTRIBUTING.md.

## Open and free: the public domain, no payments, and a guide that holds it all (2026-11-08)

- The site's own code and words (the guide, the lessons and drills it wrote, and the rest of its copy) are dedicated to the public domain under CC0 1.0, as Standard Ebooks does for its website. Copy, change and use them for anything. The books, word lists, fonts, recordings, pictures and covers keep their own licenses, listed on the license page as before. The license and terms pages say so plainly, and the copyright line is gone from the foot of every page. The license page speaks only of this dedication, with no word of an earlier license.
- No payments of any kind. The support page, its wall of names and every way to pay are gone, and so is the copy that asked. The contact page says the best support is feedback. /support/ and /supporters/ lead to the contact page.
- The about page and the FAQ are sections of the user guide now: About this site (who it is for, why it exists, free and open, accessibility) near the top, and Questions and answers near the end. Answers the guide already gave were folded into its sections instead of repeated: sharing has a section of its own, Sharing a run, and data and privacy, sync, friends, public profiles, the size of your texts and the adaptive model joined theirs. /about/ and /faq/ lead to the two sections.
- The guide now covers every part of the site, with the settings' Reading, Modifiers, and Text and cursor groups named in it, and a section for getting in touch. The site map lists every public page and section: every book, short story, poem, fable, quote, idiom and word list, every part of Stats and Settings, and the guide's sections, read from the guide itself.
- Ask a question, on the contact page, offers the parts of the guide most like your question.
- The inbox is gone: its page, the dot and the count on You and on Menu, the line at the top of the phone menu, and the menu entry. A read mark kept for it in a profile is removed quietly. /inbox/ leads to the home page.
- The footer is one line of text links: Guide, Contact, Privacy, Terms, License and Site map. It wraps to two lines only on the narrowest phones.
- The site no longer names the person who makes it, or any business of theirs, anywhere.

## Steadier levels, games in Stats, and games in your language (2026-11-08)

- A level now holds until your speed falls under its floor by more than 2 wpm or 3% of your speed, whichever is larger (it was 2 wpm). At 120 wpm a steady typist's reading wanders by about 4 wpm from run to run, and the level flipped back and forth; now it stays put. Under about 67 wpm nothing changes.
- Stats has a Games section, after Runs and bests: for each game and mode you have played, your best score, the rounds you kept, your wins (in Typing Race and Boss Battle), your best accuracy and when you last played. Games still add nothing to your level or XP. Accuracy is kept from now on, so rounds played before this say Not recorded. Like every other part of Stats, it says so if it cannot be drawn, with Try again.
- Catch the Word, Typing Race and Boss Battle use the common words of your word list's language: choose Spanish 5k and the words are Spanish. A list that is not a language's (code, numbers) means English, and so does a language with too few words of the lengths a game needs (Vietnamese, in Catch the Word and Boss Battle); the start screen says which language the words are in, and why when it is English. The word filter applies in each language. A plain letter types its accented form in these games (e types é), and the accented key works too. Punctuation Storm keeps its own fragments.

## Resume in your texts goes on where you last typed (2026-11-08)

- Typing one of your texts by chapter, Resume on its card goes on from the very character where you last typed, in whichever chapter that was, even a later one left part way. Before, it went to the page of the last run you finished, and a page left part way after it was reached only by choosing its chapter. Opening a chapter without typing in it does not move it. The card's "reading chapter n, page n" and the chapter list's current chapter say the same place.

## Your place in every text, to the character, and a Wikipedia article's pages (2026-11-08)

- Wikipedia articles keep your place as a library book does, to the character. Type on the Wikipedia page (Continue, once you have typed some of an article) and Continue typing in the reader go on from the very character where you stopped, on any device your profile is on. Before, Type always started again at the introduction.
- Recent articles, the reader and the practice page say how far you are in an article, such as "page 3 of 12, 41% typed". The reader marks the paragraphs you typed with a check, and a page typed to its end in its list of pages.
- In Wikipedia mode an article's sections are called its pages: the list of pages, Previous page and Next page, Whole page, the counts, the keyboard shortcuts' names and the guide. A long page is typed in parts, and the practice page says which ("Page 3 of 12, part 2 of 4"); the results card offers Next part or Next page. Books and stories keep their chapters.
- The reader marks where you stopped typing in any text, with a line under the word, and when you typed after you last read it opens there. Type this book (or poem, parable, quote or idiom) then types from that very character.
- A quote, an idiom and a segment of one of your texts keep the spot where you left them, as a book's page, a poem and a parable already did.
- Wikipedia articles keep every paragraph. Common signs no key types are written out ("20 degrees Celsius", "plus or minus", "approximately", "less than or equal to", "micrometers", "1/2"); any other, such as a Greek letter, shows as written and the cursor passes over it as you type, counted neither right nor wrong. Before, a paragraph with such a sign was left out: about two dozen of Water's. An article kept on your device is cleaned again the next time you open it online, so the reader and the practice page number the same paragraphs; typed marks from its older cleaning are set aside.

## Pause and End test on a computer, a quieter reader, and one press per paragraph (2026-11-08)

- On a computer, while a run goes, the bar above the text shows Pause and End test beside Restart, where the mode choices were, as a phone's header already did. Move the mouse to bring the bar back. Each has a tip with the key that does the same: a key resumes a paused run, Esc ends it, Tab then Enter restarts. The mode choices come back when the run ends, and nothing moves as the run starts.
- Reading one paragraph alone, each press of the left or right arrow (or K and J) moves one paragraph, the first press too, and none is lost while the next chapter loads. Escape goes back to the whole chapter; on the practice page a second Escape goes back to typing.
- One paragraph alone shows only the paragraph, with a thin line above it for how far through the chapter you are, Previous and Next either side of it, and the open book for the whole chapter. The title, author, chapter name, source and counts are left out of that view; a screen reader still hears which paragraph it is.
- The reader has no text size buttons and no Print, and on a phone no More. The text size is one setting, in Settings, Reading. The highlights page has no Print the list, and the reader no longer asks how to print.
- In the highlight bar, the arrow keys move between its buttons again; with a paragraph read alone, they used to move to another paragraph instead.

## Book pages and quotes no longer move as they load (2026-11-08)

- On a book page, a quote, a poem, a parable or an idiom, the text no longer jumps a moment after the page appears. It was drawn first in a stand-in font and drawn again when the site's own font arrived, and a word could move to the next line and take the rest of the paragraph with it.
- The text is now drawn once. On your first visit it stays in the stand-in font, a close match for Inter; once the site has been opened before in this browser, it is in Inter from the start.

## No other typing site is named (2026-11-08)

- The course's Stage 3 says what its lessons are, "Micro-drills, one key at a time, both hands.", without naming another typing site.
- Search no longer answers to another site's word for test modifiers. "modifiers" and "mods" still find them.
- The terms, the guide and why-contribute say the site takes no payments of any kind, without listing the kinds it does not take.

## Wikipedia links work when an article is opened again (2026-11-08)

- Opening a Wikipedia article a second time, from the copy kept on your device, made Read it on Wikipedia and the credit's links lead to a page that does not exist, named by a number. They name the article again, and the articles you opened before are put right as you open them.

## The Wikipedia page loses its note on filtering (2026-11-08)

- The line under the Wikipedia search box, "Wikipedia is written for adults, and nothing here filters it.", is gone, and so is the same sentence in the guide.

## Lesson 141 opens with Garnett's Anna Karenina (2026-11-08)

- Lesson 141, Tolstoy: Anna Karenina, began with a sentence in a translation of 2000, the same wording that took a quote off the site. It now begins as Constance Garnett's translation of 1901 does, the translation the rest of the lesson already follows: "Happy families are all alike; every unhappy family is unhappy in its own way." The lesson is one letter longer, and its personal best stands.

## A fable's moral is always one an edition printed (2026-11-08)

- The 77 morals written for the site are gone. A fable now shows a moral only when a published edition prints one for it, and says which edition when it is not the fable's own.
- 28 of those fables have a printed moral again, found in three more old editions: Sir Roger L'Estrange's fables of 1692, kept in his own spelling and capitals; Henry Thomas Riley's prose Phaedrus; and Croxall's fables with George Fyler Townsend's morals. The other 49 show their story alone, on their page, on the practice page, in the reader, on the results card and on a shared run and its preview.
- For those 77 fables the text you type changed, so a typed mark made on the old text goes quietly. Your place in a fable is kept only when its text is the same.

## Quotes still under copyright are off the site (2026-11-08)

- 242 quotes are gone from the site, because their words are likely still under copyright in the United States: lines from books, speeches and translations published after 1930, and popular rewordings that no early print backs up. 199 quotes remain.
- A link to a quote that is gone still works. Its page opens the quotes list, which says the quote is no longer on the site. A practice link to it says so too and gives you another quote, and a shared run on it shows its numbers with the same plain sentence.
- Today's quote, Previous and Next quote, your collections and your favorites only ever hold quotes that are on the site. Marks you had on a quote that is gone (typed, read, favorite) go quietly. A personal best set on one stays on your stats, marked "No longer on the site".

## A cover for every book, and every cover as a background (2026-11-08)

- Every book from Standard Ebooks now shows its edition's cover: on its page, and as a small picture beside its title in the library, the short stories and a search. The 8 books typed from Project Gutenberg and the stories that come from it still have none, and their space in a list stays empty, so the titles line up.
- A page of the library asks for one picture for all its covers, a sheet of a hundred, instead of a picture for each. Its thumbnails weigh a little less than a picture each would, and arrive at once. A search that finds books on other pages fetches a page's sheet only as its rows come near.
- Any cover on the site can be the picture behind the page: Settings, then Look, then Background has the book covers, the covers of the collections the short stories come from, and the fables' pictures, after the paintings. Each shows its book's title and author beside it; the search finds a cover by its title, its author, or the painting and painter it is adapted from, and Light pictures and Dark pictures sort the covers too. Only the cover you choose is downloaded, and the dimming, blur, brightness, saturation and opacity work on it as on any picture. Its credit shows under the picker, with a link to its edition.
- Random picture after each run can pick a cover: choose A cover, or Any picture or cover. Any picture still means the paintings, prints and papers, which were cut to fit a screen; a cover was made to stand upright on a book, and on a wide screen shows a band across its middle.
- A cover on a book's page is now one sharper file, the same one a background shows. A browser that cannot show AVIF pictures, such as Safari before version 16, shows no cover rather than a broken one.
- A long book's chapter now comes in a larger piece: about 137 KB compressed where it was 91 KB, so the first page of a chapter can take a moment longer on a slow connection, and the next chapters are there sooner. It keeps the site within the number of files its host allows.

## Search, filters and sort on every list (2026-11-08)

- Challenges, drills, lessons, word lists, quotes, poems, idioms, parables and short stories share one set of controls: a search that finds as you type (capitals and accents do not matter), filters that suit each list, a sort, and a count of what is shown. Clear filters, beside the count and in an empty list, puts the whole list back.
- Each list's filters: challenges by kind, difficulty and whether you cleared them; drills by kind, row, hand, finger, keyboard layout and whether you typed them; lessons by stage, kind of text, difficulty and whether you passed them; word lists by language, kind, size and whether you practiced on them; quotes by length and your marks (favorites, typed, read); poems by poet and length; parables by length; stories by author, length and how far you are.
- Sorts: the list's own order, name, easiest first, newest first, your best first and recently played, where each makes sense.
- What you choose is in the address, so a filtered list can be shared and Back undoes a filter, and this browser remembers it for the next visit. Without JavaScript each page is its whole list.
- On a phone the filters and the sort are in a sheet that Filters opens, with a count of the filters chosen on the button.
- The rows of challenges, drills, lessons and word lists are redrawn as calm lists in one column, like the library's: the name, one line, the facts (kind, difficulty, goal, keys, size), your best, and Start. A tap anywhere on a row starts it. Challenges you tried and did not clear say Tried.
- The drills page works out each drill's row, hand and finger on the keyboard layout chosen in Settings, so "Home row" means your home row, and Suits my keyboard layout leaves out drills whose keys are not on it or not where QWERTY puts them. Drills of rows and fingers say that their keys are placed as on QWERTY.
- Long lists show 200 rows at a time, with Show more.
- The word lists' sources are credited under the list, where they stay whatever is chosen.

## Four games, rebuilt to work on a phone (2026-11-08)

- The games page has four games, each rebuilt: Catch the Word (Classic, Sprint and Defuse), Typing Race (a ghost at 40, 60, 80 or 100 wpm, or at your fastest win), Boss Battle (five bosses in a row, Normal or Hard) and Punctuation Storm (Mixed, Prose or Code).
- Six games are gone: Hangman Speedrun, Word Snake, Word Tetris, Memory Type, Bigram Drill and Story Mode, and the Endless, Word Shooter, Asteroids, Tower Defense, Combo Sprint and Stroop modes of Catch the Word. Their pages lead to the games page; Bigram Drill's leads to the drills, which have the bigrams, and Story Mode's to the library. Their personal bests stay in your profile.
- Every game starts, pauses and ends the same way: a start screen with the modes and your personal best, a round that fills the screen, a pause menu, and an end screen with your score, accuracy, speed and personal best.
- On a phone the round fills the screen above the keyboard, and the page no longer scrolls, zooms or hides the words behind the keyboard. The words you type are never smaller than 16 px; on the old stage they shrank to 5 px. The site's own typing keyboard works in the games.
- A wrong key is counted and not typed, so there is nothing to delete, and every game now measures accuracy. Curly quotes and dashes from a phone's keyboard type their plain keys.
- A round pauses when you leave the tab, lock the phone or close its keyboard, and Resume counts down from three. Escape pauses.
- Typing Race's ghost types at exactly its speed, by characters, over the same text you type; before, it moved by words of any length.
- Boss Battle can be won and lost: you have three hearts. Endless and Combo Sprint, which never ended and so were never saved, are replaced by Sprint, 60 seconds long.
- Punctuation Storm builds over 90 seconds instead of 21, uses two lanes on a phone, and can be played with only prose or only code fragments.
- Catch the Word's personal bests start again, since its scoring changed; Typing Race and Punctuation Storm keep theirs.
- Eight achievements for the games, in a new Games group. Games add nothing to your level.
- A screen reader hears each new word, each miss and the end of a round. With reduced motion on, nothing moves but the words and cars that are the game.

## Highlights and notes (2026-11-08)

- Select words in the reader, or on the practice page before a run or after it, and a small bar offers four highlight styles, a note, and Copy with the text's source. Each style is a tint of the theme's own colors with its own line under the words (solid, double, dotted, wavy), so all four read in every theme. On a phone the bar sits at the foot of the screen, clear of the selection.
- A highlight can run across paragraphs within a chapter; selecting over part of one joins the two. Press one to restyle it, note it, copy it or delete it, with Undo.
- Notes are as long as you like and take Markdown: bold, italics, lists, quotes and links. Nothing in a note can load a picture from another site or run a script. One note can go on a whole text too.
- Highlights and notes, in the reader's bar, lists a text's highlights in reading order and goes to each; it exports them as Markdown or plain text. Print asks whether to print the highlights and notes with the text.
- A new page under You, Highlights and notes, lists every one in the profile, grouped by text, with search, filters by kind and style, and export of everything. It sits in that menu after Personal bests.
- The keyboard: H highlights the selection or the paragraph with focus, N adds a note, S selects by word with the arrow keys. Screen readers hear when a highlight is made or deleted, and a paragraph says how many it holds.
- When a text changes, each highlight is found again by its words, with the words around them, and then by its place, so a corrected book or the switch to curly quotes and real dashes moves none. One that cannot be found is kept and listed with Find it again.
- During a run highlights are hidden, unless Settings asks for them as a thin underline.
- Settings has a new Reading section, after Look: the reader's text size, Zen, highlights while typing, and the four styles as they look in your theme.
- On a phone the reader's text size and Print are under More in its bar.
- Kept in this browser, per profile, in the backup file, and deleted with the profile. With accounts on, highlights on library texts go to your own account with the profile; those on your own texts never leave the device. Nobody else can see them.

## Wikipedia (2026-11-08)

- Library has a new page, Wikipedia: search English Wikipedia, open today's featured article, or press Random article for one of Wikipedia's vital articles. The articles you open are listed under Recent articles, each with Delete.
- An article opens in the reader, its sections as chapters, with its lead picture when the picture's license allows it, and Wikipedia's credit under it: the article linked to the very version you read, its contributors linked to its history, the license (CC BY-SA 4.0), and what was left out of it. Zen and one paragraph at a time work as for a book.
- Type this article types it a page at a time, as a book, with your place kept; Type the introduction types just its first part in one run. A run is its own mode, Wikipedia, in your stats: it counts toward your totals, streak and XP, and sets no personal best and earns no library badge.
- What is typed is what Wikipedia wrote, with its dashes and accented names typed with plain keys. References, tables, pictures, lists, pronunciation guides, glosses in other scripts, formulas a keyboard cannot type and the sections of sources and links are left out; a simple formula is written out ("a² + b² = c²").
- The version you start on stays the version you read, kept on this device so it opens offline. When Wikipedia has a newer one, the reader says so and offers it.
- Wikipedia never sees you: your browser asks this site, and this site asks Wikipedia, keeping no record of who asked. Search words and article names never reach the analytics. The privacy and license pages say how.
- Share a run of an article: the link names the article and the page typed, never its words, and the share page shows that page with Wikipedia's credit.

## Background sound (2026-11-08)

- A steady sound to type to, under Settings, then Sound, then Background sound, and in the More menu's Sound list: brown, pink or white noise, rain, a fan or waves made in your browser; recordings of rain, a forest, a cafe and waves on a pebble beach; and ten calm pieces of music (lo-fi by HoliznaCC0, ambient piano by The Cynic Project, Bach's Goldberg Aria and a variation played by Kimiko Ishizaka, two Chopin nocturnes from Musopen), one at a time or all of them shuffled. Every recording is CC0 or in the public domain, and each is credited where it plays and on the license page.
- Nothing plays by itself. Press play in Settings or in the menu, or the new sound button beside More, which shows only while a sound is chosen. It has its own volume, 30% at first, apart from the key sounds'.
- The sounds made in your browser download nothing and work offline. A recording downloads from this site only when you play it, and the browser keeps it for next time; music streams as it plays.
- Leaving a page stops the sound; the next typing page or the reader offers it again with one press, and music goes on from the same track. Turn on Start with my first key and the first key of a test starts it instead. Pausing it keeps it paused in that tab.
- The reader has the button in its bar, and in a corner in Zen reading. The phone's lock screen and media keys can play, pause and skip the music.
- The More menu's Key sound item is now Sound, with the key sound and the background sound in one list, so the menu keeps its eight items. Nothing about the background sound is counted.

## XP and levels on every list, and Stats that always loads (2026-11-08)

- Every word list counts toward your level and XP, in every language, and so do code, books, quotes, lessons and your texts. A run with an accent typed through a dead key (Option and E on a Mac, for é) used to count toward nothing, as if it were typed through an input method; it counts like any other now.
- Your level is measured in the language you type most on the layout, not the one you typed last, so one Spanish run no longer turns an English level into a Spanish one. When the language you type most changes, the results card says so.
- Typing in Cyrillic or Greek letters has a level of its own beside the layout's Latin one, named "QWERTY (US) in Cyrillic" on the results card, in Stats and on a public profile. Russian runs no longer pull an English level down. A run in an alphabet the site has no word list in counts toward your stats, and the card says why it does not count toward a level.
- Keys you rarely type (a brace in a code list, a capital, an accented letter) no longer make a run look slow for every other key, and a track keeps the pairs of letters a level is read from even after a lot of code or books.
- Solid keys and mastered words count the spaces between words, as every speed on the site does. They used to leave them out, so every key and word read slower than your level and the counts hardly grew. A word you missed once in the last two weeks is no longer struck off: the miss already counts in its accuracy.
- Stats names the solid letters, gives the average speed of your letters, says the speed and the level the counts are measured at, and shows mastered words for the lists you have typed lately, not only the 1k list. It says why the counts start lower again after you reach a new level.
- The XP change on the results card is what the run did: the table after it less the table before it, read the same way.
- A missed word with accents or in Cyrillic is kept whole for Practice my mistakes ("café", not "caf").
- An effective speed of 64.96 wpm shows as 64.9, not 65.0 beside "60 to 65 wpm".
- Stats always shows. One file that did not arrive used to leave Stats empty until the page was reloaded, over any page and as a page of its own. Each chart and report now loads on its own, is asked for again when it fails, and a part that still cannot be drawn says so in its own place, with Try again, while the rest of Stats is drawn.

## "/" opens search everywhere, a text's own actions beside it, and quieter reading (2026-11-08)

- "/" opens search on every page whenever no test or game is going: before the first key of a test, while it is paused, and on the results card, as well as everywhere else. During a run it types, since code and some books hold it.
- No text begins with "/" any more. Words in a random order (the Lua word list, the drills of paths and comments) never start with one, and four lessons whose code began with a comment or a pattern now begin with a line of code. One of your texts that begins with "/" starts at its first other character, and says why.
- Restart paragraph, Skip sentence and Skip paragraph are buttons beside Restart in a book, a poem, a parable, an idiom or one of your texts, and Previous quote and Next quote in a quote test. On a phone they sit in a row over the text. They are no longer in More, where they showed in every test.
- More no longer shows items a test has no use for.
- Read no longer marks a place at the very start of a text, where the mark looked like a typing cursor. Further in, the place is underlined, with no line beside it.
- In Zen, the way out is an X in the corner. It shows when Zen begins and whenever you scroll up, and goes while you scroll down, so it stays out of the way of the text. Tab reaches it, and Escape still leaves Zen.

## Adding your texts, without the jank (2026-11-08)

- One box takes a text three ways: paste it, choose a file, or drop a file on it. Before you save, the page shows what you will type, exactly as the practice page will ask for it, by chapter or by segment, with its words, chapters and segments counted.
- New file types: Word (.docx), OpenDocument (.odt), RTF and saved web pages, besides plain text, Markdown, EPUB and PDF. A .docx dropped on the page used to be saved as the bytes of a zip file, a web page lost its tags to the scanner cleanup and kept its script, and an RTF file was saved as RTF.
- What is not a text is turned away with what to do: a picture, an old .doc, a Kindle book, an iWork file, an empty file, a locked or broken PDF. The message stays on the page instead of in a toast that vanished after two seconds.
- Paragraphs come back. A paste from Word or Google Docs keeps its paragraphs (it used to run them all together), text copied out of a PDF viewer has its lines joined and its broken words mended ("sum- mer" is "summer"; "twenty-five" keeps its hyphen), and a page number between its lines goes. A PDF added as a file has real paragraphs in the chapter view, where a paragraph used to be a whole page, and a paragraph that runs over a page is no longer cut in two. The segment view keeps paragraph breaks too.
- Markdown is typed as its words: no #, *, links in brackets or image marks.
- A text file saved by an older Windows program keeps its curly quotes and dashes; they used to come in as boxes.
- An EPUB's contents page and cover are no longer the first thing typed, and its &#8220;quotation marks&#8221; written as codes are read as marks.
- Characters no key types are taken out and listed in the preview with why: emoji (a skin tone, a family and a flag are each one), unreadable characters, an ellipsis glyph (typed as three dots). The list also says what else changed: special spaces, tabs, invisible characters, accents joined to their letters, lines joined, list bullets.
- Chapters can be adjusted before saving: join a chapter to the one before it, rename one, read the whole text as one, or leave out what comes before the first chapter, such as a contents list. Chapters numbered in words ("Chapter One") are found.
- The title comes from the file (an EPUB's, a Word document's, a web page's own) or from the first line of a paste; a paste is no longer saved as "Untitled".
- A 5 MB book no longer freezes the page for seconds: files are read in the background, and the page says how far it has got.
- After Save, the page offers to start typing the text by chapter or by segment, right where you are.
- If a new text would not fit, the page asks before deleting your oldest texts to make room, and names them. It used to delete first and say so afterwards.
- "1 segments" is "1 segment".

## A name box takes the first key (2026-11-08)

- The box that asks for a name (a new or renamed profile, a quote collection, your Mastodon server) has the cursor the moment it opens. An Enter or a letter typed straight away used to go to its Close button, which closed it.

## Every book Standard Ebooks publishes (2026-11-07)

- The library has 1,560 books on the site: every book Standard Ebooks publishes but two, and the 28 of its own they do not have. Novels, short story collections, plays, poetry, philosophy, history, travel and memoirs, from Homer to the 1920s, each in their proofread edition and credited on its page.
- A collection we had one work of, such as Melville's stories or Plato's dialogues, is in the library whole as well.
- Left out: Wittgenstein's Tractatus, which is written in logical notation a keyboard cannot type.
- The ʻ in a transliterated word ("Tenkʻia", "Abu al-ʻAla") is typed with the apostrophe key, like a curly apostrophe.
- A book Standard Ebooks names only by its kind, such as Poetry or Short Fiction, keeps that title, and adds its author wherever the title stands without one: "Back to Poetry, by John Keats" on the practice page and in the reader, the practice page's heading and the browser tab, and the title over the text on a shared run's card. So does a title two authors share, such as The Duel.
- A short book or story now loads with one request instead of two.

## Search keeps every key you type (2026-11-07)

- On a slow computer or phone, Ctrl K, "/" and the Search button did nothing until the page's script had loaded, and the word typed after them was lost. On a page with a typing test, the word could even go into the test. Search now takes them from the moment the page shows, and every key typed before it opens appears in the box, in order.
- Closing search with Escape and pressing "/" straight away could lose the next word on a busy machine: the keys went into the closed search box. Focus now leaves the box the moment it closes.

## Settings and Stats in clearer parts (2026-11-07)

- The list beside Settings and Stats now names every part of the page, not only the categories: each category with its groups or reports under it, so any of them is one choice away. On a phone, Sections opens the same list in its sheet.
- Settings has two more categories. Modifiers, the largest group on the page, is now a category of its own, after Typing test, in three groups: The words, The view and The layout, each with its own choices. Look keeps the theme and the background picture, and a new category, Text and cursor, holds the preview, the typing font, how the text looks and the cursor. The longest category is now about five screens on a phone instead of eight.
- Restart, Pace cursor and Shortcuts have headings of their own, so they can be found in the list.
- Stats is in six parts, in the order you would ask: Level and XP, Progress, Keys and fingers, Letters and words, Runs and bests, and Achievements. Achievements, the longest part, is now last, so Personal bests, History and Recent runs are about 8 to 12 screens down on a phone instead of 38 to 43.
- Every old link still lands where it did: /settings/#modifiers, #look, #cursor, /stats/#mode-bests, #trend and the rest.
- The list is made from the page each time the site is built, so a new setting group or a new report is listed without anyone remembering to add it.

## Settings and You at the top right (2026-11-07)

- On a computer or a tablet (768 px and wider), Settings and You are now two buttons at the top right of the header, after Search and the light and dark switch: a gear for Settings and a person for You. Practice, Learn and Library stay in the row beside the name.
- Settings opens over the page in one click, as Settings links do, and is underlined while it is open and on the settings page. A middle click still opens it in a new tab.
- You opens the same list as before (Stats, Personal bests, Achievements and Inbox, and with accounts on Leaderboards, Daily ranked run and Account), from the corner, and carries the dot for unread announcements. Settings left that list on a computer, since it has its own button; the phone menu still lists it.
- Phones are unchanged: the bottom bar, the phone menu and the phone's header are as they were.
- The guide says where to find Settings, You and the inbox on a computer.

## Every fable has its moral (2026-11-07)

- All 287 fables now end with a moral. 91 already had their own edition's; 119 now take the moral another public-domain edition prints for the same fable (Townsend, The Aesop for Children, Lovell's revised version of 1884, Jacobs, Thomas James), and 77, which no edition gives a moral, have a short lesson written for the site.
- A moral that is not the text's own edition's says whose it is, quietly, as the source does: under the moral on the fable's page, beside the source in the reader and on a shared run, in the results card's Details after you type it, and in brackets after "Moral" on the link-preview card. The typing screen keeps credits out of the way and does not show it. A lesson written for the site says so.
- The moral is typed after the story, as the morals already were.

## Text and controls on one edge (2026-11-07)

- Every page now lines up on one column. On the practice page, the way back, the title, "Click or press a key to start", the readouts, the first letter of the text, the caption and the word list's credit start on the same edge, and the bar's last icon ends on the text's other edge. Beside a book page, a poem, a parable or an idiom, that edge is where the text in the box starts, so the box's border sits just outside it.
- "Click or press a key to start" sits on the text's left edge, where the timer will be, instead of floating in the middle of the line. So does the line about your last run when auto-advance is on.
- A quote picked in the mode bar sits in a box as wide as the bar, so the bar's choices and the box share their edges, and the bar never moves when you change mode.
- The results card is as wide as the text it replaces.
- The header's mark and its last button now sit on the page's edges at every width, as the page's content does.
- The library's lists, contact, search and announcements: the hairline under the page's title is as wide as the list or form under it. Settings, the guide and about start on the page's edge, as Stats does.
- Line width in Settings now sets the same width for the title and the caption as for the text, whatever the typing font.

## Literature set as Standard Ebooks sets it, typed with the plain keys (2026-11-07)

- Books, short stories, poems, quotes, parables and idioms show their real em and en dashes, curly quotation marks and apostrophes, and their accented letters, as their authors wrote them. A book or story from Standard Ebooks takes them from that edition, and the rest from their Project Gutenberg files wherever those had them. The "--" the books were typed with until now is gone.
- Each is typed with the key you already use: a hyphen for a dash, ' and " for curly quotes, and in a library text the plain letter for an accented one (the accented key works too). One key is still one character, so speed and accuracy count as before. Typing "--" for a dash is fine: the second hyphen is set aside.
- Your own texts keep their dashes and curly quotes too, and type them the same way.
- Verse keeps its lines in lessons and quotes, as it always did in poems: The Raven, The Road Not Taken and Song of Myself are typed line by line, each line with its capital.
- A chapter no longer opens with a word in the printer's capitals ("MARLEY was dead" is "Marley was dead"), and the spaced ellipsis ". . ." is "...", the one form typed.
- Poems name the collection or periodical they first appeared in, where 99 said "Public domain". Parables name their edition, translator and year. A book's title is in italics, a poem's or an essay's in quotation marks, on the item pages and under the text on the practice page.
- Idioms list their topics as words and say whether the idiom is American or British English.
- Search finds "don't" in "don’t", "cafe" in "café" and a dash typed as "--".
- Lessons: four texts from after 1930 (Sagan, Churchill, Mandela, Havel) are now Darwin, Wilson's war message, Jefferson's first inaugural and Thoreau's Civil Disobedience. Lesson and drill names say "and" instead of "+" and "&", and the dashes lesson types real dashes.
- A place you had saved in a page of a book that gained a real dash starts that page from its beginning; the marks of typed paragraphs stay.

## Credits out of the way of the words (2026-11-07)

- The line under the text that credited a word list's source (Tatoeba, wordfreq, FrequencyWords or Wikipedia) is gone; it pulled the eye from the words. The credit is now in the results card, under Details, Source, with a link to the list's page. A run in mixed languages credits each list that needs it. Each list's page, the word lists page and the license page still credit the source in full.
- Under a poem or a parable, and in the reader, the line names the work and no longer adds the translation or "public domain" ("from Aesop's Fables"). The full source is on the piece's own page and in the card's Source row.
- notes/credit-placement.md quotes each license and says why this placement meets it.

## XP and levels that measure skill (2026-11-07)

- XP and levels now measure how well you type, not how much. Your level is your effective speed: how fast you would type everyday text in your language, from the last few thousand keys you pressed, with each mistake counted as the time it takes to fix it. Each level is 5 wpm wide (level 13 is 60 to 65 wpm), and you keep a level until you are 2 wpm under it.
- XP is 100 for each wpm of that speed, plus 10 for each wpm of your average key and of your average word in the language's 1k list, plus 5 for each point of consistency. It goes up when you improve and down when you slip. One bad run counts for about a third of a normal one, and time away changes nothing.
- The results card always says how much the run moved your XP, up or down, and why when the reason is clear ("Your left hand's home row was slower than usual in this run."). A new level says so.
- Each keyboard layout has its own level, and so does typing on a touch screen. The menu and a public profile show the one you used most in the last 30 days; Stats lists the others.
- Runs with assists or modifiers, flagged and failed runs, runs under 10 seconds and runs typed through an input method do not count toward a level. Only runs of 30 seconds or more set its speed; shorter runs still teach it which keys are hard.
- Stats has a Level and XP section: the level and its speed, the parts of your XP, when it was last measured, what changed in the last month by hand and row, how much of the 1k list and which keys you have mastered at the speed of your next level (at 95% accuracy), and your other layouts.
- The old XP and levels, a count of practice, are removed from every profile, from a backup you import and from any device still on the old site when it syncs. They are gone from the results card, the menu, Stats and public profiles.
- A public profile, if you turned it on, shows your level with its layout ("Level 13 on QWERTY (US)") and its XP. The server checks the layout against the site's list and drops the old numbers.
- Eight new achievements, for reaching levels 3, 5, 9, 13, 17, 21, 25 and 31 on any layout. They follow the highest level you have reached, so a level that falls costs no achievement.
- notes/xp-model.md has the study, the model and the owner's decisions.

## The reader: Type this book, one paragraph at a time, and zen reading (2026-11-07)

- "Type from here" is gone from beside every paragraph, in the reader and in Read on the practice page (the owner's request of 7 November). The bar at the top has one Type this book button instead (Type this poem, parable, quote or idiom for the others), beside the chapters, the text size and Print. It types from the paragraph being read: the one at the top of the window, or the one read alone, through the same &at= spot the links used.
- Click or tap a paragraph, or press Enter on it, to read it alone. Previous paragraph and Next paragraph above it (and the arrow keys, K and J) go through the chapter and on into the next or the one before; Whole chapter goes back to the chapter at that paragraph. A screen reader hears which paragraph it is and how many there are. One paragraph is in the Tab order, the place, and the up and down arrows move between paragraphs. The address carries the paragraph and the view (&p=, &view=paragraph), so a reload comes back to them, and the place and the read mark work in both views: one paragraph at a time, the text is read when its last paragraph has been on the screen for a second.
- Zen (its button, or Z): only the text, with the site's header, menus, bottom bar and footer gone, and the browser's full screen where it allows it (not on an iPhone, which keeps full screen for video). The theme, the size and the background picture stay. Escape or the small button in the corner, which shows on a pointer move, a tap or a Tab, leaves it, and leaving the browser's full screen leaves it too. It is kept on this device, set in the page's head so a reload draws no header first, and a screen reader is told as it comes and goes.
- The keys are in the list ? opens, under Reading, while a reader is open. J, K and Z follow the switch for one-key shortcuts in Settings; the arrows, Enter and Escape always work.
- Print prints the view on the screen: the chapter, or the one paragraph.

## Covers on the books, stories and parables (2026-11-07)

- A book or short story typed from a Standard Ebooks edition shows that edition's cover picture: small, above its title on its page, and as a thumbnail in the Library and Short stories lists. The stories of one collection share its cover, and the line under the picture names the artist and year, and the collection when it is one.
- About two parables in five show a picture of their fable: Arthur Rackham's drawings for the 1912 translation most of them are typed from, or Milo Winter's for The Aesop for Children (1919).
- The pictures are public domain, served from this site, and credited one by one on /license/. They load only as they come into view, take their place before they arrive so nothing moves, and an item without one shows no picture.

## Restart and skip in a long text, and Previous quote (2026-11-07)

- In a book, a poem, a parable, an idiom or one of your texts, Tab takes the cursor back to the start of the paragraph you are typing and keeps what you typed before it. Tab then Enter still restarts the whole text, and a second Tab still leaves it. Settings, Typing test, has a Restart paragraph row: Tab, the default, or Off, which gives Tab back to Quick restart. Confidence mode, which takes Backspace away, takes this away too, and says so.
- Shift+Enter skips the rest of the sentence, and Ctrl+Enter (Cmd+Enter on a Mac) the rest of the paragraph. A skipped part shows struck through and counts toward nothing: not speed, accuracy or keys. A paragraph with a skipped part is not marked typed, a poem or parable with one is not marked done, and the results card says how much was skipped. Backspace, or Restart paragraph, brings a skipped part back to type.
- The three are in More too, for a phone or a mouse, and in the ? list and the guide.
- A quote test has Previous quote and Next quote beside Restart, and in More on a phone. Previous goes back through the quotes you have had in this tab and Next goes forward again; past the newest, Next picks a new quote of the length you chose. The card's Next quote goes the same way, and Details has Previous quote.
- A run with a skip keeps it in its keystroke log, so its replay, its run detail and its share link read it as it was typed. notes/book-typing-parity.md compares the site with another site for typing books, feature by feature.

## Input extras: opposite-hand Shift, delete on error, British spelling, more words highlighted (2026-11-07)

- Opposite-hand Shift, in Settings under Typing test, Mistakes, and in Test rules: a capital counts only when you hold the Shift on the other hand from its letter, judged by the hand your keyboard layout (or the emulated one) gives the letter. A capital typed with Caps Lock counts as wrong. A test with it is "strict", a rule level with personal bests of its own, unless it is assisted, expert or master. The results card says how many capitals used the wrong Shift. Ranked runs leave it off.
- Delete on error: a wrong key counts as a mistake and then erases itself, the letter or the whole word typed so far, so you type it again. It works with each Stop on error choice, keeps Forgive errors and Space skips words from leaving a mistake behind, and changes no rule level. A shared run's replay shows the erasing.
- British spelling, under the word list: an English list's words in British spelling in timed, word, zen and adaptive tests (colour, organise, centre, travelled), from VarCon by Kevin Atkinson and Benjamin Titze, credited on /license/. A word spelled by its meaning, such as practice or check, stays as it is. It is part of a test's setup, so a test in British spelling keeps its own bests.
- Highlight the current word is now Highlight: off, the current word, or the current word and the next one, two or three, in Settings and Quick settings. The band is drawn by the stylesheet from the current word's mark, so nothing moves and typing costs no more; the first paint has it.

## A command line in Search (2026-11-07)

- Search (Ctrl K, or /) also finds every setting and a few actions. Type a setting's name or a value, and the result says what Enter will do: "dark" offers Theme: Dark, "dvorak" Keyboard layout: Dvorak, "blind" Turn on blind mode, "tape" Turn on tape, "60" a 60-second test and "words 50" a 50-word test. A setting's name alone lists its choices.
- Enter saves the change in the same place Settings saves it, puts it on the page at once, and says so at the foot of the page with Undo. "undo" in Search does the same. On the Settings page the control follows at once.
- On the typing test it also restarts, repeats, and opens Test rules and Modifiers; anywhere it shows the keyboard shortcuts and opens Settings at a setting.
- During a run, opening Search pauses nothing, and a setting changed there waits until the run ends. Turning off the one-key shortcuts turns off "/" for Search too; Ctrl K still opens it.
- Nothing is listed by hand: the settings are read from the Settings page as it is built, with their names, choices and search words, the themes from the theme list and the tests from the mode bar.

## Your own background picture, and the look of the numbers (2026-11-07)

- Your picture: the first card in Settings, Look, Background puts a picture of your own behind every page, from a JPEG, PNG, WebP, GIF or AVIF file of up to 25 MB. Your browser makes it smaller, to at most 2,560 pixels on its long side, and keeps it in its own storage for that profile. It is never uploaded or synced, backups and the settings file leave it out (the file says so), and another device's copy of the profile simply has no picture. Choose another picture replaces it; Delete your picture, deleting the profile and Delete everything delete it. A random picture after each run never picks it.
- The text keeps its contrast over your picture: the colors are fitted to the picture's own lightest and darkest parts, where a picture from the list is assumed to hold anything from black to white.
- Every picture now has Brightness, Saturation and Opacity beside Dimming and Blur.
- The timer and the live numbers above the text can take the theme's accent, the text color or the faint text color, and show at 100%, 75%, 50% or 25%. Both are in Settings, While you type, and in Quick settings under Live readouts, and the page draws them from its first paint. A high contrast mode always shows them in full.
- Show decimals on the results card shows speed, raw speed, accuracy and consistency with the one decimal a run is saved with. Consistency was rounded from the raw measure, and could show one more or less than the stats page; it now follows the same rule as the rest.
- Speed charts start at zero, in Settings, After a run, is on at first. The chart of each word's speed on the results card and the lesson panels on the stats page used to fit their scale to the numbers; they now start at zero like the other speed charts, unless you turn it off, when every speed chart fits its numbers.

## Speed units (2026-11-07)

- Settings has a Speed unit, under While you type: wpm (words per minute, the default), cpm (characters per minute), wps (words per second), cps (characters per second) or wph (words per hour). Quick settings has the same five under Live readouts.
- Every speed you see follows it: the live readout and burst, the recent average, the pace cursor's speed and the two speed minimums (typed in your unit), the results card with its chart, raw speed and each word's speed, stats, history, its histogram and its CSV (whose headers name the unit), personal bests, achievements, lessons' pass mark, challenges' goals, the games, the leaderboards and public profiles, and the screen reader's line at the end of a run.
- A run someone shares with you shows in your own unit; a new visitor sees wpm. The share text, the link's preview picture and the run's video stay in wpm, since they are made for whoever reads them.
- Runs, bests and every speed setting are still kept in wpm, so a new unit changes nothing recorded. The unit syncs with the profile and is in a settings file.
- No page shows wpm first and then changes: the unit is on the page from the first frame.
- Each unit is rounded its own way: whole numbers for wpm, cpm and wph (with commas, "3,600 wph"), one decimal for wps and cps, and the card, history and stats always agree on a run's number.

## The contact form is the way in (2026-11-07)

- The contact page no longer shows an email address, and neither does the message when a form does not send. The form is the one way to write in.

## The library, a hundred books to a page (2026-11-07)

- The library lists its books a hundred to a page, with the pages numbered under the list. Search and the filters still look through every book, and show what they find in place of the page.
- More genres to filter by: science fiction, fantasy, short stories, poetry, nonfiction, lives and memoirs, and travel, beside the ones there were. A Standard Ebooks book takes its genre from that edition, and its year from the edition's note on when it first appeared, so many more books show a year.
- A book's page and the practice page now load a book a few chapters at a time and never the whole file, which makes the first page of a long book quicker to come.
- A link-preview card for a book page shows the page you would type, now that pages are cut by length.

## Short stories (2026-11-07)

- A new collection in the Library: [Short stories](/stories/), 597 public-domain stories by 50 writers, each whole, from Poe, Chekhov and Maupassant to O. Henry, Saki, Kate Chopin and Katherine Mansfield. The list has a search, a filter by author and a filter by length, and marks the stories you have typed.
- A story is typed the way a book is: a page at a time, with Continue typing, Type this page, a click on a paragraph, and your place kept. A story in numbered parts keeps them. At the end of a story the practice page offers the way back to it.
- Every story is typed from one public-domain edition, named and linked on its page: 440 from Standard Ebooks, the rest from Project Gutenberg. The page also says where the story first appeared. All were first published before 1931.
- The stories are typed as their authors wrote them, as the books are.
- Short stories are in the site search, in the Library menu and the Library sheet on a phone, and each has its own link-preview card. The contact page takes suggestions for stories.

## The library in the editions of Standard Ebooks (2026-11-07)

- 246 books now read from the proofread editions of Standard Ebooks, a volunteer project that dedicates its work to the public domain. They are 240 of the library's books and six Greek plays: the three Oedipus plays and the three plays of the Oresteia are a book each. Each book's page says where its text comes from, with its translator, and /license/ credits them.
- Of the 198 books that were held back, 20 still are, books Standard Ebooks does not have. The rest are back: their openings, their chapters and their titles are the books' own again, plays have one entry per scene with a line for each speech, and verse keeps its lines and stanzas, on the book page, in the reader and on the practice page.
- A page is cut by length now, not six paragraphs, so a page of a play or of a poem is about as long as a page of prose.
- An em dash is a real dash in every book, the older ones too, and a hyphen types it.
- The Oresteia's old address leads to Agamemnon. Typed marks saved in a book whose chapters changed are cleared, as they always have been when a book is split again.
- Metamorphosis stays held back: its translation is not in the public domain.

## Settings and Stats open over the page you are on (2026-11-07)

- Choosing Settings or Stats anywhere on the site no longer leaves the page you are on. Each opens over it, filling the screen, from the You menu, the menu and the You tab on a phone, More's Quick settings, a results card, the search and `Alt + S`. Close, Escape or Back closes it, and you are where you were, with focus back on what you pressed.
- A test you were typing is paused, not ended: every key you typed is kept, and the next key you type carries on.
- A change in Settings shows on the page underneath: the theme, the background picture, the typing font and the sounds at once, and on a typing test the cursor, the keyboard and the rules when you close Settings, on a test you have not begun.
- It is the same Settings and the same Stats: the sections list, the search, Show only changed, Reset, links to a setting, profiles, the Account card in a build with accounts, and every chart.
- The addresses /settings/ and /stats/ still open the pages themselves, typed, bookmarked or shared, and so does a reload while one is open, or a middle click or a Ctrl click, which opens it in a new tab.
- At 320 px, the keyboard heatmap's legend on Stats no longer runs off the side.

## Test modifiers (2026-11-07)

- Modifiers change a test's words, its view or its keyboard layout. Press the wand after the rule word in the mode bar, or choose Modifiers in More; Settings has the same switches under Typing test, Modifiers. Eighteen of them: backward words, random capitals, capitals, more punctuation, numbers mixed in, made-up words, growing and shrinking words, a letter held back, mixed languages (two to four word lists), words that fade once typed, the next words hidden, one word at a time, a mirrored or upside-down line, read ahead, memory (the words show for a few seconds, then hide), and layout cycling (two to four layouts, every few words or once a run, through each layout's key map, with the on-screen keyboard following).
- Several can be on at once. A pair that cannot go together (growing and shrinking words, or two that would hide every word) turns the other off, and says so. A modifier that does nothing in a test, such as a words modifier on a quote, says why.
- A run with a modifier is labeled with it on its card and in history ("with backward, mirrored"), sets no personal best, and earns no speed achievement. Its share link carries the modifiers, so Type this test types it under them, and the address carries them as it carries the extras.
- The word filter reads every word a modifier makes, in its word list's language. Nothing flashes or shakes; words that fade go at once with reduced motion. A screen reader hears the modifiers before the run, and its line of words still names the word to type.
- notes/modifiers.md maps each of the 48 modifiers other typing tests offer to what this site does or leaves out, and why.

## Literature set as Standard Ebooks sets it, typed with the plain keys (2026-11-07)

- Books, short stories, poems, quotes, parables and idioms show their real em and en dashes, curly quotation marks and apostrophes, and their accented letters, as their authors wrote them. A book or story from Standard Ebooks takes them from that edition, and the rest from their Project Gutenberg files wherever those had them. The "--" the books were typed with until now is gone.
- Each is typed with the key you already use: a hyphen for a dash, ' and " for curly quotes, and in a library text the plain letter for an accented one (the accented key works too). One key is still one character, so speed and accuracy count as before. Typing "--" for a dash is fine: the second hyphen is set aside.
- Your own texts keep their dashes and curly quotes too, and type them the same way.
- Verse keeps its lines in lessons and quotes, as it always did in poems: The Raven, The Road Not Taken and Song of Myself are typed line by line, each line with its capital.
- A chapter no longer opens with a word in the printer's capitals ("MARLEY was dead" is "Marley was dead"), and the spaced ellipsis ". . ." is "...", the one form typed.
- Poems name the collection or periodical they first appeared in, where 99 said "Public domain". Parables name their edition, translator and year. A book's title is in italics, a poem's or an essay's in quotation marks, on the item pages and under the text on the practice page.
- Idioms list their topics as words and say whether the idiom is American or British English.
- Search finds "don't" in "don’t", "cafe" in "café" and a dash typed as "--".
- Lessons: nine texts still under copyright (Sagan twice, Churchill twice, Mandela, Havel, Hemingway, Mary Oliver, and the 1971 "Chief Seattle" speech) are now Darwin, Emerson, Wilson's war message, Elizabeth I at Tilbury, Jefferson's first inaugural, Thoreau's Civil Disobedience, Crane's "The Open Boat", Whitman's "Song of the Open Road" and Red Jacket's reply to the missionary, each in the same place and for the same purpose. Lesson and drill names say "and" instead of "+" and "&", and the dashes lesson types real dashes.
- Pages that are only read (a book's page, a poem's, a quote's, a parable's, an idiom's) set an ellipsis as "…" and a chapter title with real dashes and curly quotes; the practice page shows a book's title in italics.
- The site's own words have curly quotation marks and apostrophes (keys and code keep straight ones), the serial comma, and buttons and settings named in bold rather than in quotation marks.
- A place you had saved in a page of a book that gained a real dash starts that page from its beginning; the marks of typed paragraphs stay.


## Word lists from proven sources, and a few held back (2026-11-07)

- The English lists are new. English 1k, 5k and 10k are counted from Tatoeba's everyday sentences, like the other languages; English 20k and 50k are ranked by wordfreq. The old ones came from counts of a 2006 web crawl whose license does not allow sharing them, and they held names, abbreviations, web junk and even German words. English 1k now holds 1,000 words, where it held 824, and it has everyday words it lacked, such as "really", "help" and "today". Every English list leaves out names, words English writes with a capital, and British spellings.
- Eleven lists in other languages had too few Tatoeba sentences behind them for their order to mean much. They are now ranked by wordfreq (Norwegian Bokmål 1k, Latvian 1k, Catalan 1k, Icelandic 1k, Malay 1k, Czech 5k, Macedonian 5k) or by FrequencyWords, counted from film and TV subtitles (Estonian 1k, Croatian 1k, Basque 1k, Galician 1k).
- Six lists are held back until a good enough source is found: Norwegian Nynorsk 1k, Azerbaijani 1k, Swahili 1k, Belarusian 1k, Latin 5k and Tagalog 5k. They are gone from the pickers, /wordlists/, search and the sitemaps. Someone whose settings still name one gets English 1k, with a note the first time; their history and personal bests are kept.
- Wrong words are out of other lists: German spellings from before the 1996 reform (daß, muß), Romanian "in" for "în", a Vietnamese typo, and misspellings in the Polish, Ukrainian, Dutch, Lithuanian, Portuguese, Turkish and Italian lists. Those languages were counted again from Tatoeba's export of 31 October.
- Countries now holds every member and observer state of the United Nations, and Taiwan: Côte d'Ivoire and the Democratic Republic of the Congo were missing. Its description counts the list instead of claiming 195. Capitals follow it.
- "fait accompli", which is French, is out of the Latin phrases. Six words no word-game dictionary has are out of the Scrabble trainer, and its description no longer promises 7-letter words.
- The Right hand drill no longer has "joint" and "nimbly", which need the left hand.
- Lists made from ShareAlike sources (wordfreq, FrequencyWords, and Wikipedia for the commonly misspelled words) say so on their pages, under the text on the practice page, on /license/ and in their own data files, and are shared under the same license.
- The word filter also leaves out a few more sexual words that the new English lists turned up.
- Ranked boards are unchanged: they keep their own frozen copy of the old English 1k, so every stored run still replays.

## The on-screen keyboard on phones, every layout, its look, and typing with it (2026-11-02)

- The on-screen keyboard shows on phones and tablets when it is turned on. It used to be hidden on any screen under 640 pixels and on every touch screen, whatever Settings said. It is drawn to the width of the screen, under the text, so it never covers the words; held sideways, it keeps to under half the screen's height. The page does not move when it loads.
- The keyboard is drawn from the same table that Emulate this layout types from, so the two cannot disagree: every layout in Settings, the Dvoraks (left-hand, right-hand and Programmer) and the national and Cyrillic layouts among them, shows the characters its keys type. The Brazilian ABNT2 board now shows its extra key after the slash.
- Three new settings for the on-screen keyboard, in Settings and in On-screen keyboard under More: its shape (staggered rows, split in two halves, straight columns, or split in straight columns), its key labels (lowercase, capitals, blank keys, or labels that follow the Shift key while you hold it), and the keys it draws (letters only, letters and the number row, or the full keyboard with Tab, Caps Lock, Shift, Enter and Backspace). On the full keyboard a capital or a Shift character lights the other hand's Shift as well. The next test opens with the keyboard's room already right.
- A typing keyboard, off until you turn it on (Settings, Keyboard, This device, or On-screen keyboard under More): the site's own keyboard in your chosen layout, across the bottom of the screen, in place of the phone's. Practice Dvorak, Colemak or a language your phone lacks. A key types the moment it is touched (one with accented letters under it, when the finger lifts). It has Shift and Caps Lock, digit and symbol pages, Backspace that repeats when held, Return for a paragraph break, and accented letters under a long press; every character the text needs has a key. The phone's keyboard stays closed while it is up, a connected keyboard still types, and Close brings the phone's keyboard back in one tap. Its taps go through the same path as a real keyboard's, so sounds, haptics, stats and replays treat them the same.
- The old tap-to-type keyboard, QWERTY only, which Settings showed as on while the practice page treated it as off, is gone; the typing keyboard replaces it and starts off.

## Read mode: a reader for the library, Read on the practice page, and read marks (2026-11-02)

- Every book, quote, idiom, parable and poem can be read as well as typed. Read, the open book beside Type this on an item's page and beside Continue typing on a book's page, opens the reader at /read/: the text as plain prose in the reading face and your theme, about 65 characters to a line, with the title and author as headings and a real paragraph for each paragraph (a stanza for each stanza of a poem).
- Type from here, beside each paragraph, opens the practice page typing from that paragraph: the address carries the spot (&at=), the practice page cuts the text there before its first paint, as it does for a resume spot, and keeps it as the text's spot. Restart begins the text from the top.
- A book is read a chapter at a time, from the same parts of the book the practice page loads, with a chapter list at the top and Previous chapter and Next chapter at the end.
- Five text sizes, smaller and larger with the two letter buttons, kept on this device like the typing text's size. Print prints the text alone.
- The reader keeps your place in each text, the paragraph at the top of the window, and in a book its chapter, and opens there next time. A text read to its end is marked read: an open book with a tick, on its page, in the lists (quotes, idioms, parables, poetry and the library) and on a book's page, apart from the typed tick. Reading never counts as typing, sets no best, earns no XP and counts toward no achievement.
- The read marks and places are in the profile (profile.reading), in the backup file, and merged between devices like the other progress: the later place, and a read mark from either device. The eraser beside a read mark takes it off, here and on your other devices. Clear all marks on a list now clears the read marks too, and says so; a book's Reset progress leaves the read mark and the place in the reader, and says so.
- On the practice page, a library text has Read in the bar, a toggle button. Pressed before a run or after one, it shows the text to read in the text's place, from where the cursor is, with that word marked; pressed again (or Escape), typing goes on from that very spot. Type from here in it starts from another paragraph, on another page of a book if need be. Read is unavailable while a run is going, paused or not, so a run's time is only typing; ending the run keeps the place, and Read opens there. The button is drawn with the page, so nothing moves when it appears, and the bar and the title stay put when it is pressed.
- The guide has a Reading section.

## 231 background pictures, a new one after each run if you like, and fifteen more key sounds (2026-11-02)

- Settings, Look, Background has 169 more pictures, 231 in all, from five museums: the National Gallery of Art in Washington, Statens Museum for Kunst in Copenhagen and the Rijksmuseum join the Cleveland Museum of Art and the Met. Every one is a public-domain work the museum releases without restriction, from Monet's Japanese Footbridge and Van Gogh's Green Wheat Fields to Turner's Approach to Venice, Hokusai's Lake Suwa and Danish skies by Købke and Eckersberg.
- The pictures sit under thirteen kinds: land and mountains, fields and meadows, sea and shore, rivers and lakes, clouds and sky, woods, gardens and flowers, snow and winter, night and moonlight, Japanese prints, plants and birds, patterns, papers and textiles (marbled and brocade papers among them), color and light, and cities and towns. The Light and Dark filters and the search work as before, and the grid still loads only the small pictures in view.
- Random picture after each run, beside the picture in Settings and in Quick settings: each time a run is saved, the picture behind the page changes to one picked at random from any picture, the light ones, the dark ones or one kind. The dimming and blur stay as you set them, and only the new picture is downloaded. It starts off.
- Eight more key sounds made in your browser: Bongo, Clave, Marbles, Shaker, Steel pan, Harpsichord, Sonar and Coin, 28 in all.
- Seven more recorded sets: Switches, Buttons, Clicks, Poker chips, Wood knock, Porcelain and Glass, from Kenney's free sound packs and OpenGameArt, all CC0, 11 in all. Each is one small file, downloaded only when you choose it, and every set is about as loud as the rest.
- Settings, Sound has a Play a sample button that plays the sound you chose, for every sound in the list.
- The license page and the notices credit every new picture and sound, and the guide describes the new setting and the button.

## Every setting checked, and the ones that did not do what they said (2026-11-02)

- Update speed and accuracy every (Settings, Live numbers) did nothing: the numbers above the text changed at every frame whatever it said. Word now refreshes them as you finish each word, Line as you reach a new line, and Page only at the end of the run. The time keeps counting either way. Word is the default, so live speed and accuracy, for those who show them, now hold still within a word. Presets save the choice with the other live numbers.
- Stop on error, Letter, now means what it says with Forgive errors or Space skips words on: the cursor waits for the right key, and neither can carry it past a wrong letter. Word already kept them from leaving a mistake behind.
- Allow forward typing past errors, Stop cursor on error and Stop on error are one choice now. Turning the first off sets Stop on error to Letter, and the list, the switch and Test rules beside a test all show it. Before, a profile that had turned it off had its cursor stopped while Stop on error said Off.
- The error sound, the buzz on a mistake and a volume of 0 now reach the games. The games played the thud whatever was chosen, never buzzed in five of them, and played a muted volume at half. A volume of 0 also read back as 50 on the Settings slider.
- The keyboard to type on by tapping (Settings, This device) showed as on for a new profile while it was off. It shows off now. Turned on, it is drawn wherever it is used, a phone held sideways and a tablet included, where the old one hid while the phone's own keyboard could not come up, so nothing could be typed.
- Highlight the current word, chosen in Quick settings, now shows on the test in front of you, not only from the next one.
- A theme chosen in one profile no longer shows in another profile that never chose one. Switching to a profile, adding one or deleting one puts on that profile's own theme, or the site's light or dark.
- Type this test, on a shared result, uses your key sounds and error sound, how the text looks and the refresh of the live numbers, as the practice page does. It already used your cursor, rules and typo display.
- The Settings preview shows a mistake as blind mode does, colored like a right key.
- Hints that said something untrue now say what happens: Forgive errors takes a missed letter (it does not correct swapped letters), the ticker shows your speed so far (not over five seconds), the time warning needs a sound theme other than Off, the typing font is used in replays too, the word list feeds zen as well, and tape keeps its one line with Show all lines on.
- A new gate, `npm run settings-effects`, changes every setting on the Settings page, in Quick settings and in Test rules the way a person does, and checks what it does on the pages it reaches, that it persists, that its Reset works, and that it stays out of a second profile.

## Effects for finished words (2026-11-02)

- Settings, Look, How the text looks has Finished words: what a word does once you type the space after it. Keep, the default, leaves it as typed. Fade dims it, Hide clears it and keeps its place, and Dots turns each letter into a dot. Burn makes it glow like an ember and burn away, Explode bursts it into letters that fly apart, Float away lets it drift up and fade, and Shrink shrinks it to nothing.
- The text never moves: a word that goes keeps its place, so no line reflows, on the tape, with every line shown, or with smooth line scrolling.
- A word with a mistake plays in its error color, and where the others vanish it stays faintly in view, so a slip can still be found. Backspace into a finished word brings it back.
- Typing costs nothing more: the moving effects play on a copy of the word, from places the page has already measured, and animate only movement and fading. At most four words play at once, so typing fast never piles them up.
- A system set to reduce motion gets Fade in place of the four that move. A high contrast mode keeps every word readable but those you chose to hide.
- Quick settings, in the test's More menu, has it under How the text looks, and the preview in Settings plays it. A preset, a settings file, Reset settings and sync all carry it. The replay of a shared run shows words as they were typed.

## More ways to draw the cursor (2026-11-02)

- Cursor style has sixteen choices, in four groups: bars (Line, Hairline, Thick, and new, I-beam and Double bar), shapes around the character (Block, Outline, Box, and new, Half block, Brackets and Soft glow), marks under it (Underline, Dot, and new, Wedge and Spark, a small four-pointed star), and None. There are no pictures or emoji among them.
- Cursor color: the theme's accent, as before, the text color, the error color, or a color of your own. A color of your own is checked against the page: Settings says how easy it is to see on the theme in use, and where it would be hard to see, on the page or over a background picture, the practice page draws the cursor in the nearest color that is easy to see.
- Cursor blink: Normal, Slow, Fast, Fade or Off. The cursor used to keep blinking while you typed; now it holds still while you type and starts to blink again a second after your last key. A system set to reduce motion gets no blinking at all.
- Under More settings: Cursor thickness (1 to 6 pixels, for every shape with a stroke), Cursor height (the text, the full line, or a capital letter), Color the next character (the character under the cursor in the cursor's color, kept easy to read), Show a mistake in the cursor (the error color while the word you are typing holds a mistake), Cursor trail (a faint copy left behind at each move, which fades), and Cursor place on the tape (where the cursor stays on the tape, 10 to 90 percent across the line; it was fixed at 30).
- Pace cursor style: Line, Thick, Block, Outline, Underline or Dot. It keeps its own faint color.
- The practice page draws the cursor as you chose it from the first paint, before its scripts load, and a change in Settings reaches the next practice page at once. Before, a new cursor style changed on screen a moment after the page opened.
- The preview in Settings shows every one of them, blink and trail included.
- In a high contrast mode the cursor stayed invisible; it now keeps its shape in your system's highlight color, a filled shape turns into an outline so the character in it stays readable, and the pace cursor takes the system's gray.
- The replay of a shared run draws your own cursor, as the page around it is in your own theme. Type this test does too. The video of a run keeps its plain bar.
- A preset keeps the cursor's new settings along with its style, and so do a settings file, Reset settings and sync.

## Fewer books in the library, each one whole and clean (2026-11-02)

- The library holds 73 books now, down from 271. The other 198 are held back until their text is fixed: in some a chapter or a whole part is missing, in some the first line of each chapter became its title, some are split in the wrong places or not at all, some carry editors' notes or picture tags to type, and ten held a different book from the one named. Each comes back when it is fixed.
- A book held back is gone from the library, search, the site map and the link previews, and its old address shows the site's page for an address with nothing at it. Your marks in it stay in your profile and show again when it returns, unless it comes back split differently.
- An old link that opens a held-back book on the practice page says there is no book at that address and leads back to the library.
- In the books that stayed, the stray underscores left from italics are gone (33 books), and so are the picture tags and their captions (9 books, among them Pride and Prejudice). In those 9, and in Northanger Abbey and The Sea-Wolf, which lost a modern editor's note and a printer's line from their last page, your typed marks start over, because the paragraphs changed.
- The library files Apology under Philosophy and Up from Slavery under Autobiography, with their years, where it said Fiction.
- The FAQ's comparison for the largest text you can import names the longest book in the library and how many books there are, from the library itself.

## Settings opens faster (2026-11-02)

- Settings answers a tap or a key sooner after it opens, most of all on a phone. The theme cards, more than half of the page's elements, are drawn when you scroll near them instead of while the page opens, and the page sets itself up in a few short steps instead of one long one. Nothing looks or works differently: a search still finds a theme by name, a link to a setting still lands on it, and the page does not move as the cards appear.

## Difficulty and the minimums are for tests, and for the practice you choose (2026-11-02)

- Difficulty (expert, master) and the minimum speed, accuracy and burst now apply to tests only: a timed, word or quote test chosen in the mode bar. A lesson, drill, book page, poem, idiom, parable, text of your own, zen, adaptive practice, Practice my mistakes and Type this test run at normal difficulty with no minimum, so a 60 wpm minimum set for tests no longer fails a beginner's lesson.
- To have them apply to practice as well, check it under Difficulty and minimums in practice, in Test rules and in Settings beside the minimums: Lessons; Drills; Books, poems, idioms, parables and your texts; Zen and adaptive; Practice my mistakes and slow words; or Type this test. Nothing is checked at first. The two places write the same setting, it syncs one switch at a time, and the settings file and Reset settings include it.
- A lesson or other practice that fails under rules you added says so on its card, as a failed test does, and says you chose to have them apply there.
- The assists, stop on error, backspace, strict space, blind mode and how typos show still apply to lessons and the rest of practice as they do to tests, since they are how you like to type. A lesson keeps its own pass mark, 90% accuracy at 18 wpm. A challenge is judged by its own rules and goal, and a ranked run by the board's settings; neither uses your difficulty or minimums any more.
- The rule word in the mode bar follows: on zen or adaptive it says master only when you have added them, from the first paint on. A run of practice is saved with the rules it was typed under.
- The guide and the Settings hints say all of this.

## Every parable whole, from a named edition (2026-11-02)

- Every parable is now the whole fable, word for word as a named public-domain edition prints it. The famous eleven at the top of the list were the worst: The Tortoise and the Hare stopped before the race was run, The Lion and the Mouse before the Mouse's last words, and several had lost their quotation marks or been reworded. Eight now follow George Fyler Townsend's translation (1867), and one each Joseph Jacobs (1894), Thomas James (1848) and The Aesop for Children (1919).
- Eighteen fables of the 1912 Vernon Jones translation had run on inside the fable before them, heading in capitals and all: The Goat and the Vine also told The Two Pots and The Old Hound. Each now has its own page, its own link-preview card and its own place in the list, after the fable it was stuck to. Three fables had shown the next fable's moral as their own; they have their own now.
- Thirteen morals that were typed as the end of the story are set apart, as the book sets them, and two closing sentences that were shown as morals are back in the story.
- A parable's page and its typing page name its edition and the year it came out.
- The Blackamoor, which had run on inside The Lion, the Bear, and the Fox, is not on the site until the owner decides about it (notes/parables-sources.md).
- A parable typed before this change and shared by link plays back against the new text, so an old replay of one of the changed fables can show errors that were not made. A resume spot saved in a parable whose length changed is ignored, as for any text that changes, and the fable starts from the top.

## A calmer results card (2026-11-02)

- The results card fades in and rises a little instead of appearing all at once. With reduced motion it only fades.
- For about a second after it appears, and for as long as you are still typing, nothing on the card can be pressed: keys, Enter and taps on its buttons do nothing, so a word you were finishing cannot start the next test or open Share. The buttons stay dimmed until they are ready, and never longer than two and a half seconds.

## Quick settings in the test's menu, Pause and End test on a phone, and a list of shortcuts (2026-11-01)

- More, the menu beside Restart, has a Quick settings group: Theme, Background picture, Key sound, Typing font and size, Live readouts, On-screen keyboard, How the text looks, and Pace cursor. Each opens a short list in its own place, so the menu stays short: light and dark and your favorite themes, a few pictures and the dimming, a few key sounds with the volume and a sample, a few fonts and five sizes, the readouts and their style, the keyboard and what it lights, the four looks of the text, and the pace cursor with a set speed you can change five at a time. More themes, More pictures, More sounds and More fonts go to Settings, which has every choice.
- A choice in Quick settings is the same setting as in Settings, saved the same way and shown at once; Settings shows it the next time it opens, and a choice made in Settings shows in Quick settings.
- Quick settings is in the menu before and after a run, not during one, so a new font, keyboard or set of readouts never moves the text while you type. A change that draws the test again waits until the menu closes, and keeps the words of a test you had not started.
- With the keyboard: the right arrow, Enter or Space opens a list and moves into it, the arrows move, Enter chooses, and the left arrow or Escape goes back; Escape again closes the menu. On a phone the menu rises from the bottom and scrolls when it is taller than the screen.
- On a phone, while you type, the button that names the test gives way to Pause and End test, beside Restart, and comes back when the run ends. Nothing else in the header moves, and the text stays where it was. Pause turns into Resume. The End test button above the text is gone there, since the header has one; it stays where the bar sits above the text (a tablet, a phone held sideways) and with Hide UI on.
- The How it works window is gone. More links to the guide in its place, and the ? key opens a short list of keyboard shortcuts: the keys of a test and the site's, as they really are, following your Quick restart choice. It never opens while you are typing, in the test or in a box, and not during a run. With the one-key shortcuts turned off in Settings, ? does nothing and Ctrl / still opens the list.
- The guide describes Quick settings, the phone's Pause and End test, and the new list.

## Contents that stay in view on Stats and Settings, and the games under Learn (2026-11-01)

- The stats page now lists its sections the way Settings lists its categories, and both use the same list. On a wide screen it sits on the left and stays in view, with the section you are reading marked as you scroll. Choose one and the page goes there, with the keyboard's focus on its heading. In a short window the list scrolls on its own.
- On a phone or tablet, a slim bar under the header names the section you are in. Sections, in that bar, opens the list from the bottom of the screen; choose a section, or close it with Escape, Close, a tap outside it or a swipe down. On Settings the bar keeps the search, and Show only changed is in the list.
- A section you choose stays marked even when it is too short to reach the top of the window, as the last ones on a page are.
- A link to part of the stats page, such as Personal bests in the You menu, lands clear of the header and stays there while the charts are drawn. On a phone, a search result on the page you are on lands clear of the bar as well.
- The list does not move the page as it loads, nothing stays in view on a short screen or at 400% zoom, and a printed report leaves it out.
- The games are in the Learn menu now, with the lessons, drills and challenges, in the header, the phone menu and search. The Practice menu holds the test, Today's quote, Adaptive practice and Your texts. On a game page and on the games page, Learn is the section marked.
- On a phone, the Learn tab at the bottom of the screen opens a short list, as Library's does: Next lesson, Lessons, Drills, Challenges and Games. Next lesson is the first lesson you have not passed.
- The site map lists the games page and every game, from the same list the games page uses.

## Sixty-two background pictures in a grid, and a None choice for dimming (2026-11-01)

- Settings, Look, Background has 52 more pictures, 62 in all: landscapes and mountains, seas, rivers and skies, woods, gardens and flowers, Japanese prints and screens, botanical plates, William Morris patterns and other textiles, pictures of color and light, and cities and night scenes, light ones and dark ones. They come from the Cleveland Museum of Art and the Metropolitan Museum of Art, every one a public-domain work the museum releases without restriction, from Hokusai's Great Wave and Van Gogh's Irises to Whistler's Nocturne on the Thames.
- The pictures are chosen from a grid of small pictures, None first and then by kind, in place of the long list. Point at one or move to it to see its title and artist; the chosen one has a heavy frame and its name. The arrow keys move between them and Enter or Space chooses. Light pictures and Dark pictures narrow the grid, and so does typing part of a title or an artist's name.
- The small pictures are a few KB each and load only as they come into view; the full picture is still downloaded only once you choose it, and only that one, from this site. The grid keeps its size while they load, so nothing on the page jumps.
- Dimming has a fourth choice, None, which shows the picture at full strength. The words on the page get a thin edge of the page color so they stand out from it, and fields, buttons and boxes with their own fill are left as they are. Over a busy part of a picture, text can be harder to read than with dimming, and the Settings hint says so. Medium is still where dimming starts.

## A test of our own: bests only from real tests, one for each setup (2026-11-01)

- The results card rounds its speed, raw speed and accuracy from the same one-decimal figures the stats page keeps, so a run can no longer show 189 wpm on its card and 190 wpm in History.
- A timed, word or quote test chosen in the mode bar is a test. Everything else is practice: zen, adaptive, lessons, drills, challenges, books, your texts, poems, idioms, parables, Practice my mistakes, and Type this test on a shared run's page. Practice is saved and counts toward stats, XP and streaks as before, and never sets a personal best.
- A test sets a personal best only when it reaches its own end and is at least 15 seconds or 10 words long (a quote may be any length). A test ended early is still saved once it has 20 keystrokes and 5 seconds of typing, but it sets no best and earns no speed achievement. A 60-second test ended after six seconds used to be called a new personal best for 60 seconds.
- Pause stays. A paused test is saved and sets no best, and neither does a timed test whose last 5 seconds had no keystroke. Repeat, which types the same words again, sets no best, and nor does Type this test, whose words came in a link.
- When a test sets no best, the results card says why in the line under its heading, and what would set one: "Ended early, so this run sets no best. Finish a test to set one." An idle test says how long the keyboard was quiet.
- Five-minute mile and the other long-run achievements go by the time a run took, not the length it was set to, so a five-minute test ended after 20 seconds no longer earns one.
- The pace cursor's "best" races the personal best of the setup about to be typed (for a quote, that quote's own best first), and otherwise the fastest run that could set a best. "Best of a tag" leaves out runs that set no best too.
- Every run now keeps its whole setup: besides its word list and keyboard layout, its punctuation and numbers, and its rules, as one of four words: standard, assisted (forgive errors, space skips words, ignore capitalization, skip punctuation or lazy mode on), expert or master.
- The results card says what the run was, in words: "60 seconds · English 1k · punctuation", with the rules when they are not standard. It used to say "time · 60s · en-1k".
- History on the stats page has a Setup column, and its CSV adds punctuation, numbers, rules and why a run set no best. A run from before says its setup was not kept.
- Each setup keeps its own personal best: the length, word list, punctuation and numbers, rules and keyboard layout together. A test on English 5k with punctuation no longer shares a best with one on English 1k, and an assisted test no longer shares one with a standard test.
- Every old personal best was removed, for every profile, and bests start fresh. The old ones were kept by mode and length alone, and runs that were not tests could set them. The best speed and best accuracy on the stats page now come from tests that could set a best. Achievements already earned stay, and so do lesson and challenge bests.
- The results card has one badge, "New personal best", for the run's setup. "New best for this test" is gone, and a shared run's page says "New personal best" too.
- The stats page's Personal bests panel lists the bests by kind (timed tests, word tests, quotes), ordered by length, so 15 seconds comes before 120, each named in words, with raw speed and consistency. History marks a run "best" on the same setup.
- Speed achievements ("Hit 50 wpm in a test") go by the fastest test that could set a best. The accuracy achievements still count any run.
- Each quote keeps a best of its own, for each set of rules and each keyboard layout, beside the best for its length. A Repeat of a quote sets no best for its length but may set the quote's own, since typing the same quote again is how you beat your time on it. The results card says "A new best on this quote" or "Your best on this quote", and the stats page lists these bests under Quotes, By quote, named by the quote's first words and author. Sync keeps the faster run for each quote.
- A word test longer than its list repeats the list in a new order: a 1,000-word test on English 1k has 1,000 words, where it had the list's 824.
- A public profile, for those who turn it on, shows the fastest standard, expert or master best for each timed and word length; an assisted best is left out.
- The address carries the whole test: the word list, and punctuation and numbers on or off, beside the mode and length, so a bookmark or a link opens the same test. The rules never go in it. An address opens its test and stores nothing until you make a choice; an older address without these still opens with your own list and extras.
- The mode bar names the rules after the word list, in one word: standard, assisted, expert or master. Press it, or choose Test rules in More, for a Test rules dialog with the assists, difficulty, what a mistake does, backspace, the minimums and strict space. They are the same switches as in Settings, and a change starts the test again, with the same words if it had not begun. On a phone the sheet has the rules too.
- Zen and adaptive sit after a thin line in the mode bar, and their tooltips say they are practice and set no test best.
- The mode bar's choices sit a little closer, so the whole test, rules included, stays on one line from 1024 px.
- The inbox has an announcement that says what a test is now, when a run sets a best, that each quote keeps a best of its own, and why every old best was removed.
- With the new settings page: the Typing test, Difficulty and Assists sections say that the rules are also in Test rules beside a test, and that expert, master and assisted tests keep bests of their own. Test rules links to Settings > Typing test.

## A settings page that is easy to find your way around (2026-11-01)

- The settings are in eight categories, in the order you meet them: Typing test, While you type, Look, Sound, Keyboard, After a run, Accessibility, and Profile and data, with Account last when accounts are on. Each category and each group opens with one plain sentence. Every setting is still there and works as before.
- Search settings filters the page as you type, by a setting's name, its explanation, its choices and a few other words people use for it, such as "caret" or "dark". The words found are marked; a match among a list's choices says which choice. It says how many settings match, says plainly when none do, and Escape clears it. Press / on the page to search, unless the one-key shortcuts are turned off.
- On a wide screen the categories are listed on the left and stay in view, with the one you are reading marked. On a phone or tablet the search and a Sections button stay under the header.
- Start here, at the top, shows your theme, keyboard layout, word list, typing font, live speed and key sound, and takes you to each.
- A setting changed from its default has a bar down its left edge and a Reset button that puts it back and saves it. Show only changed lists just those, with how many there are.
- The settings few people change are folded under More settings in each group, and the theme builder under Build a theme. A search opens a fold when something in it matches.
- Every setting has its own address, such as /settings/#set-layout: the page opens it, scrolls to it, puts focus on it and marks it for a moment. Old links to Test behavior, Result tags and the Account card still work.
- In Look, a preview shows a few words in your typing font and size, with your cursor, your whitespace mark, how the text looks (the current word, flipped or colorful text, a fade or glow) and a mistake shown your way. After a change to the cursor it types a few letters so you can see the glide; with reduced motion it holds still.
- The theme grid's row names the theme in use; once you choose another, Reset beside its name puts the site's own Light or Dark back.
- Accessibility gathers the screen reader and shortcut settings, with links to the settings that make text easier to read.
- Typing settings, in the More menu above the text, opens Settings at Typing test.
- On a phone, Export JSON and Import JSON fit the screen; Import JSON ran off its edge.

## Every display setting on at once, and still nothing cut off (2026-11-01)

- With many readouts on, the numbers above the text ran off a phone's screen: "words left" was cut at the left edge, the recent average broke onto two lines, and the end button was crowded. Each readout now keeps to one line, and the row wraps onto a second or third line as a whole, so nothing is cut off, squeezed or covered, whatever is turned on, on a phone as narrow as 320 px.
- The recent average reads as one item, "54 wpm · 86%", with "last 10" beside it.
- The corner style keeps to the right end of its line and wraps there. It used to run off the left edge of a phone.
- The Caps Lock warning takes the place of the numbers while it shows, instead of lying over them.
- The text no longer moves as a run starts, or as the page loads, with several readouts on, with Hide UI or Hide the mode bar on, or with the on-screen keyboard under a quote or a book page.
- On a touch screen, the favorite and rating buttons on a quote's results card, and the words in a run's breakdown, are at least 44 px each way.

## Twenty-one more languages (2026-11-01)

- Word lists in twenty-one more languages: Lithuanian, Latvian, Estonian, Slovak, Croatian, Catalan, Galician, Basque, Occitan, Icelandic, Norwegian Nynorsk, Azerbaijani, Malay, Swahili, Esperanto, Latin, Bulgarian, Serbian, Macedonian, Belarusian and Greek. With English, the site now has word lists in 42 languages.
- Each new language has its 1,000 most common words, and Lithuanian, Esperanto, Latin and Macedonian also come as 5,000. Like the others, the words were counted from sentences written by the contributors of Tatoeba (tatoeba.org, CC BY 2.0 FR), and each list's page credits them.
- Serbian is written in Cyrillic. Greek is the first list in the Greek alphabet.
- Crude, sexual and hateful words are kept out of the new lists, as they are out of the others.
- Settings marks the typing fonts that draw Greek. When a list needs letters your typing font lacks, such as Greek, the Azerbaijani ə or the Esperanto ĉ and ŝ, the practice page shows that list in Noto Sans Mono and says why.
- In the word-list menus and on the word lists page, the other languages are in the order of their names.

## Stats that add up: every key's real numbers, a streak that ends, a trend that draws what it says, and a calendar for the keyboard (2026-11-01)

- Once you had pressed a key 200 times, the stats page's heatmap, Slowest keys, the character report and the keystroke count showed a tenth of its real error rate, a press time that grew without end, and error counts sixteen decimal places long. They now show every press you have made, as Keys at a glance already did, in whole numbers. The keys that really slow you down come first again.
- Adaptive practice made the same mistake: a key past 200 presses counted as a tenth as weak as it was, so the letters you type most were drilled least. It now keeps each key's real error rate and speed, and a profile's existing numbers right themselves over the next few hundred presses of each key.
- The Bigram chord says its widths and colors come from your recent typing, about the last 100 times you typed each pair, and its numbers are whole.
- The Streak tile on the stats page, and the line beside Stats in the menu, kept showing a streak you had lost until your next run. Once a whole day goes by with no run, they now show it has ended.
- The stats calendar works from the keyboard. Tab reaches it once, the arrow keys move a day or a week at a time, Home and End go to the first and last day, and Enter or Space opens the day. Each square tells a screen reader its date, runs and characters, and its tooltip says the same.
- The speed trend's heading said it drew your last 30 runs, and it drew 100. It now says 100, as do the site map and the guide. A flagged run (over 250 wpm) is left out of it, as it is from the history chart, so one no longer squashes every real run into a strip at the bottom, and a line beside the heading says how many were left out, and how many runs the chart holds until it holds 100. A run with no speed no longer pushes your newest run off the right edge.
- Recent runs listed every run as a 30-second test, because the timer's setting is kept with every run. A timed test still shows the length you chose; any other run shows how long it took, and By duration sorts on that. The little chart in each row, which always said "no per-word data", is gone.
- Keys at a glance showed a "top speed" for each letter that was only its average times 1.2, a number nobody typed. It is gone, and "last speed", which was the average all along, is called average speed. A tap on a letter opens its numbers on a phone or tablet.
- A flagged run (over 250 wpm) could set your best accuracy. It no longer can, just as it never could set your best speed, and a day's strip of hours leaves it out, as the day's own count always did. A best accuracy a flagged run set before this change stays as it is.
- Personal bests by mode name book, idiom, poem and parable bests as Book, Idiom, Poem and Parable, not "book · total".
- Slowest keys opens slowest first, as its heading says; it opened sorted by error rate. The character report's line no longer tells you to click a column header (it sorts with the buttons above it), and the per-finger chart no longer says its bars are cool and warm colors (the darker a bar, the slower the finger).
- The calendar's Month and Week buttons say what they draw: 12 weeks and 2 weeks.
- The stats page's contents no longer start with "Typing statistics", a heading only the printed report shows.
- A profile backup made in the evening west of UTC is named for that day, not the next.
- The stats page says what it means. Best accuracy and accuracy where it said "acc"; runs where the day strip's tooltips said sessions; samples where Slowest keys said hits; and each mode by its name, such as Your text or Poem, in History, Recent runs and the speed trend's tooltips, which showed the code's own names, such as "custom". The trend's tooltips read as a sentence, without "--" and "@". The missed words button says Clear, as its tooltip does, and a profile with less than a minute of typing says "under a minute in all", not "0 minutes".

## 190 color themes in a grid, with favorites, a random theme and Follow my system (2026-11-01)

- 130 new color themes, all my own, bring the total to 190: 82 light and 108 dark, from quiet papers and warm browns to cool blues and bright neon. Each one keeps its text readable on its panels and insets as well as on the page.
- Settings → Look → Theme shows every theme as a card in a grid, in place of the long list. Each card has a small preview: the theme's background, typed text, the cursor in its accent color, text still to type, and its accent and second color. The theme in use has a heavier frame. Show Light, Dark or Favorites, or type part of a name to find one. The arrow keys move between the cards, and Enter or Space chooses one.
- A star on each card adds the theme to your favorites. Favorites are saved with your profile.
- Random theme after each run, in Settings, changes to a theme picked at random each time a run is saved: any theme, a light one, a dark one, or one of your favorites. It starts off.
- Follow my system, in Settings, switches to your light theme or your dark theme when your device switches between light and dark, while the site is open or the next time you visit. It starts off. The button in the header still switches by hand.
- The stylesheet every page waits for is about a fifth smaller than before, with three times the themes. It now holds only the Light and Dark themes; each other theme is a small file that a page loads only while you use it, before its first frame is drawn, so a page never shows the wrong theme first. The theme you use works offline too.

## Ten more key sounds, four recorded sets, and a picture behind the page (2026-11-01)

- Ten new key sounds made in the browser: Spring, Glass, Chime, Kalimba, Chip, Laser, Tick, Rain, Felt and Rim. They are under Settings, Sound theme, with the first ten, and the box under the picker plays each one as you type.
- Four recorded sets in the same picker: a mechanical keyboard, a slim office keyboard, a typewriter and a laptop. Each key plays one of several real keystrokes, a little faster or slower each time, so a run does not sound like a loop. A set downloads one small file from this site the first time it is chosen. Until the file arrives, or if it cannot, a sound made in the browser plays instead, and Settings says so and what to do. Settings names who made the recording, and the license page credits all four.
- A picture behind the page, under Settings, Look, Background: ten paintings and prints in the public domain from the Cleveland Museum of Art, from Hokusai's South Wind, Clear Sky to Church's Twilight in the Wilderness. It is off unless you choose one, and no picture is downloaded until you do. The picture fits a computer's screen or a phone held upright, and shows behind the page as soon as you pick it.
- Dimming (Strong, Medium or Light) sets how much of the page color covers the picture, and Blur softens it. Faint text, the cursor and error colors turn a little brighter, or darker on a light theme, where they need to, so every word keeps the contrast the plain page must meet (4.5 to 1 for text, 3 to 1 for the cursor and rules) over any part of the picture, in every theme and in a theme you built.
- The picture is left out when you print and in a high contrast mode, and it appears without a fade when your system asks for less motion.
- The sound and the picture are saved with the profile, like the theme. They are not part of presets, which hold how a test behaves.

## The small settings: a Caps Lock warning, readout styles, a recent average, reset, a settings file, more pace choices, how the text looks, and the on-screen keyboard (2026-11-01)

- A line above the text says when Caps Lock is on, before a test or during one, and a screen reader says it once. It is on by default; Settings, While you type, Caps Lock warning turns it off.
- The time, speed and accuracy above the text come in three styles, under Settings, While you type, Readout style: Text, as before; Bar, each number over a short bar that fills; and Corner, small numbers at the right end of the line.
- Recent average, in the same place, shows your average speed, accuracy or both over your latest runs in that mode, up to ten, beside the timer.
- Reset settings, under Start over, puts every setting back to its default after asking. Your runs, personal bests, presets, result tags and saved themes stay, and so do the keyboard layout, Emulate this layout and This device has a physical keyboard.
- Export settings and Import settings, under Profile and data, Backup and transfer, save the settings alone to a small file and load them back, on this device or another.
- The pace cursor can race your last run, your average today, or your best among the runs that carry a result tag you choose, beside your average, your best and a speed you choose.
- Race your last try on Repeat, under Settings, While you type, Pace cursor: press Repeat and a pace cursor moves at the speed of the try you just finished. It starts off.
- Settings shows the pace cursor's speed box only when A speed I choose is picked, and its tag only for a tag; the speed box used to show whatever was picked.
- A new group in Settings, Look, How the text looks, with six choices, all off to start: smooth line scrolling, the current word on a soft band, flipped colors (the text to type bright, the typed text dim), colorful words in the theme's accent, a fade or a glow on each typed letter, and every line of a word test shown at once. None of them moves the text, colorful words stay easy to read in every theme, and a system set to reduce motion gets no sliding, fading or glow.
- The on-screen keyboard can light each key for a moment as you press it, or nothing at all, besides the next key as before (Settings, Keyboard, What the keyboard lights), and Keyboard size draws it from half its width to all of it.

## Books, poems and parables open where you left them (2026-11-01)

- Stop a book page or paragraph, a poem or a parable anywhere, by ending the test, leaving the page or closing it, and when you open it again it starts at that very spot, with a note that says so. Restart begins it from the top. The spot is kept per profile, and with an account it follows you to your other devices.
- A paragraph is marked typed only once you type it to its end, at any accuracy. A paragraph opened on its own was marked typed however little of it you typed. A page's paragraphs, poems and parables already worked this way, and still do.
- Reset progress on a book, and Clear marks on the poems or parables, also clear where you left them.

## Today's runs on the stats calendar, a card for every run of a day, and a clearer Search (2026-11-01)

- The stats page's calendar put each day's runs under the wrong square east of UTC, so today's runs never appeared, and west of UTC an evening run fell out of its day. Each square is now the day where you are.
- Clicking a day opens that day's view again: its hours, one line that sums it up, and its runs. The calendar had been drawing a plain list over it. Each run opens into a card with every number it kept (speed, raw, accuracy, consistency, time, the four character counts, the word list and its tags), the chart of each second and the speed of each word for the runs whose keystrokes this browser still keeps (its last 50), and Share, the same button the recent runs carry.
- In a light theme, the header's Search field has a boundary line, as a field should; the tint alone barely showed on white. Dark themes are unchanged.

## Auto-advance on a phone, and a wrong key shown under its letter (2026-11-01)

- Auto-advance works on phones and tablets. It used to be refused there, with a greyed-out switch and "Auto-advance needs a keyboard". If the phone's keyboard is still up when a run ends, the next run takes your next key; otherwise one tap on the text starts it. The "This device has a physical keyboard" switch in Settings now only decides whether a run takes your keys without that first tap.
- The word list in the test bar lines up with the buttons beside it; it sat 3 px high.
- A wrong key now shows under the letter you missed, which stays in place, rather than taking the letter's place. This is Below in Settings, Indicate typos; Replace is still there for anyone who prefers it, and a profile that chose either keeps its choice.

## A results card that speaks each test's language, and words with tooltips (2026-11-01)

- The results card's first button says what comes next in that kind of test, in place of "Next test" for everything: Next quote, Next idiom, Next poem or Next parable for another piece, Drill again, New words for a lesson, Try again for a challenge. A timed or word test still says Next test, and a book still says Next page or Next paragraph.
- A quote, idiom, poem or parable opened from its own page used to come back the same on Next test, since its address names it; Next quote and the others now bring a different one. Where only the same text can come next (a lesson that sets its own text, a text of yours in one part), the first button is Repeat, and there is no second Repeat beside it.
- Each word in Each word, under Details, shows its numbers in a tooltip, like the keys that slowed you down: its speed, and how many wrong keys it had and whether they were fixed ("59 wpm, 1 wrong key, fixed", or what was typed if it was left wrong). On a phone a tap opens it, with an X to close it. The line that said the same under the words is gone, except on a shared run's page, which draws no tooltips.

## A share video at the speed you typed (2026-11-01)

- The video of a run now plays the typing at the speed it was typed, for a run of up to 20 seconds. A longer run is sped up only as much as it needs to fit in 20 seconds: a 30-second test plays at one and a half times, a 60-second test at three times. A sped-up video says so on the frame, "3× speed", beside the progress line, so nobody takes it for the typist's own pace. Before, every run was squeezed into six seconds, so a 60-second test played at ten times its real speed.
- A video takes as long to make as it lasts, so the longest now takes about 23 seconds to make, and its file is about 7 MB.
- The privacy page describes the video this way.

## A drill from a visitor, an inbox you can find, and tooltips for a touch screen (2026-11-01)

- A new drill, Top right, suggested by a visitor through the contact page: the symbols at the top right of the keyboard, nearly all under the right ring finger and pinky. Its words are the visitor's, as sent.
- A new announcement in the inbox says what has changed since the inbox opened, and names the new drill.
- On a phone, the dot for an unread announcement is on Menu, not You: You opens the stats page, which has no way to the inbox, and the Inbox is in the menu. The menu now starts with a line, "1 new announcement in your inbox", that opens it. Where the bottom bar is not showing, the header's Menu button carries the dot. On a computer the dot stays on You.
- On a touch screen a tap opens a tooltip. It used to need a half-second hold and vanished as the finger lifted, under the finger. Now it opens larger, with an outline and an X, marks the thing it explains, and stays up until the X, a tap anywhere else, Escape or another tooltip closes it. Scrolling leaves it open.
- On a touch screen, buttons, links and form fields show no tooltip, since a tap on them does something else and their label already says what they do, and no tooltip opens while a test is under way. With a mouse or a keyboard, Escape now puts away a tooltip; nothing else changes there.

## A word-list menu like the header's, keys that show why they slowed you, and no Full screen (2026-11-01)

- The word-list menu in the test bar opens as a panel like the header's menus: a tinted panel, small grey group names, rows that fill on hover, and the chosen list in bold. It keeps the keyboard, typing to jump, and a phone's own picker where the browser has no customizable menu.
- Keys that slowed you down now come from the run you just typed, and each shows why: its average time in milliseconds, and how often you missed it. The tooltip compares it with the run's average for all your keys, and a line under them gives that average. Spaces are left out, since a pause before a word is reading, not the key.
- Full screen is gone from More. Your browser's own full screen (F11, or Control, Command and F on a Mac) works on every page.

## A quieter library (2026-11-01)

- The library's lists are lists now, not tables. Books, quotes, poems, idioms, fables and word lists each show one row per piece: its title, which opens its page, one quiet line under it (the author, a meaning, a source), a check if you have typed it, a heart if it is a favorite, and Type. The expanding rows, the column headings, the Open, Save and Reset buttons on every row and the ▸ ▾ ✓ ♥ characters are gone; the icons are Lucide's.
- The search on the poetry, idioms and parables pages works: it reads titles, poets, meanings, sources, morals and tags. It did nothing before.
- The lists of quotes, poems, idioms and parables come with the page instead of a moment after it. A script drew them from a file of every piece, which the browser fetched afresh on every visit (the parables' file is 250 KB); on a phone the list was the page's largest paint, and it arrived two seconds late.
- The library's 22 genre, era and length buttons are three menus: All genres, All eras, Any length. A book's row shows how far you are once you start it, and a check when you finish.
- A quote's page shows the quote once, as its title, in the book face. The idiom's page does the same. Under it: Type this, then Save to my texts and Share as small icon buttons that name themselves on hover or focus; on a quote, the heart and the five stars on a line of their own. The rules between the parts are gone.
- Previous and Next sit at the foot of each piece, and "Typed · 54 wpm" between them when you have typed it, with an eraser that takes the mark off. That eraser takes over from the Reset button the list's rows had; Clear all marks, above each list, still clears them all.
- A book's page is one column: the title, the author and year, how much you have typed, Continue typing, and Share and Reset progress as icon buttons. Then the chapter menu and the pager on one line, held at the top as you read, and the page in the book face, with no box around it. A typed paragraph is grey with a check in the margin.
- A word list's page lists its words in plain columns under a search, without a box round each word. The word lists page is a list in two columns, each with its size and Practice; what a list is best for is on its page.
- Each list ends with one line to suggest a piece, in place of a box with a heading and a button.
- Quote collections keep every feature: Type collection, Add quotes, Rename, Delete, and moving a quote up or down, now with icons. Adding a quote is one way, Add quotes on the collection: the Save to collection button on every row, which did the same through a dialog, is gone.
- Nothing on these pages moves while they load, including when the fonts arrive. A paragraph's width was set in a unit that changes with the font, so the text rewrapped as the fonts came; a Spanish word list moved by 0.05 and now by 0.0001.
- Two sentences that were not true are gone: "Collections live in your browser only" (with an account, they follow you) and, on the parables page, "build a collection" (collections hold quotes).

## Tape for every test, the keyboard in Settings, and a More menu that holds still (2026-11-01)

- Tape, the one line that slides past a still cursor, now works for every test but a ranked run: quotes, lessons, drills, challenges, book pages, poems, idioms, parables and your own texts, as well as timed and word tests, zen and adaptive practice. A text of paragraphs runs on along the line.
- The on-screen keyboard is no longer a button in the test bar. Turn it on in Settings, where it is now called On-screen keyboard.
- While More is open, the page under it no longer scrolls when a thumb or a wheel moves.

## The header stays put, and a phone's test controls move into it (2026-11-01)

- The header no longer fades or scrolls away when you start typing. On a phone the page used to scroll as the header went, so the text jumped as a run began; now nothing moves.
- On a phone, the test's controls sit in the header beside the mark: the button that names the test (or the way back to a lesson, book or list), Restart, the keyboard and More. The row they had of their own is gone, so the text starts right under the header, and they stay in view while you type.
- Search is no longer in a phone's header. It is in the Menu at the bottom of the screen, and on the typing test in More, on a phone and a computer. Ctrl K and / still open it.
- The counter says "1 second left" and "1 second elapsed", not "1 seconds".

## A lighter stylesheet for every page (2026-11-01)

- Each page now waits for less styling before it appears: the shared stylesheet holds only what every page uses, and each kind of page adds one small sheet of its own. The home page's styling went from 53 KB to 40 KB, a book or quote page's to 43 KB. Nothing looks different; every kind of page was compared pixel by pixel, at phone and desktop sizes, light and dark.

## Quieter practice modes that hold still, and tape as a display (2026-11-01)

- A lesson, challenge, book page, poem or text of your own now has one line above its text, its title, and one quiet line under it: the keys and what it takes to pass, a challenge's goal, the book and the page, where a quote or poem is from. The old headers had up to five lines (a label, a number in the course, the title, the keys, the pass rule). A quote, a drill and an idiom have no title at all: the text says what it is.
- The way back (Back to lessons, Back to Pride and Prejudice, Back to your texts) sits at the left of the bar above the text, and goes with the bar while you type. A quote chosen in the mode bar or the menu has none, since it came from nowhere in particular.
- The practice page no longer jumps: not while it loads, not when the first key lands on a phone, not when "Press Enter to restart" shows (it floats over the line above the text and used to push the text down), not when the on-screen keyboard opens, and not when the last run's summary appears in auto-advance.
- A lesson's drill of keys or words keeps the three-line window of a word test; only a lesson with a set text (a poem, a speech, a page of code) shows it whole.
- Tape, one line of words that slides past a still cursor, is now a way of showing a timed test, a word test or zen, not a mode of its own: More, then Tape, or Display in the phone's sheet. It is remembered, and the page opens on it. An old tape link still opens a timed test on tape.
- On a phone, today's quote, a book page and a lesson's set text appear a few seconds sooner: the page draws them from their data before the rest of its scripts load. A book page fetches the part of the book that holds its chapter, a few tens of kilobytes, not the whole book.
- The search shortcut is gone from the key hints under the text; the search box in the header shows it.

## A quieter search, a Library sheet, and one link back (2026-11-01)

- Search is quieter. On a computer the header's Search is one tinted field holding the word and the shortcut, with no key cap drawn round it; on a phone it is an icon. It opens a field and its Close button, nothing else, and results appear under it as you type: a title, and one line that says what it is ("Quote · Robert Frost").
- Each result opens its own page: a book, a poem, an idiom, a fable or a quote opens where you can read it and type it, not the list it sits in. A quote used to start a test at once; its page has Type this.
- Fewer stray results. A long text comes up only when it holds your words as typed, so "frost" finds 35 things instead of 548; a title, an author or a section still comes up with a letter missing.
- "/" opens search on any page without a typing test, as Ctrl K does on every page. The Settings switch that turned off the ? shortcut is now called "Turn off the one-key shortcuts", and turns off both.
- On a phone, search covers the screen, and its list ends above the phone's keyboard.
- The search page is one field and plain rows of results under a heading for each kind, with no outlined cards.
- On a phone, the Library tab opens a sheet with Books, Quotes, Poetry, Idioms, Fables and parables, and Word lists, as the Library menu does on a computer. A tap outside it, a swipe down, Escape, Close or Back closes it, and the tab is marked on every library page.
- The band of "Home | section | page" under the header is gone: the menus and the bottom bar already show where every page sits. A book, a quote, a poem, an idiom, a fable or a word list opens with one quiet link back to its collection, in place of the label above its title and the "All books" or "All quotes" link further down.

## Short links for shared runs (2026-11-01)

- Sharing a run of a public text (a word list, a quote, a lesson, a book page, a drill or a challenge) copies a short link, guerillatype.com/s/ and ten letters and digits, in place of a link of a few kilobytes. The run is kept on the site for a year. The record holds the run as its long link carries it, and nothing about who made it: no account, no address. This works once the store is bound in Cloudflare (TODO.md, section 1); until then every share copies the long link, as before.
- A short link shows the same title and result card in a preview as the long one, and opens the same replay, with Type this test and the ghost. Share this on that page hands on the same short link.
- After a short link is made, the share sheet shows it, says what it is and how long it lasts, and offers Delete this link. The stats page shows the run's short link with Delete link. A deleted, expired or mistyped link opens a page that says so and what to do.
- A run of your own text never gets a short link: its words still travel only in the link, after the #.
- If a short link cannot be made (no store, a day's writes used up, no connection), Share copies the long link and says nothing about it.
- The privacy page, the FAQ, the guide and the about page say all of this, and the Share buttons' tooltips no longer say the text always sits after the #.

## Plain words in the stats, one Early bird, and a contact form that moves with you (2026-11-01)

- On the contact page, choosing what to send puts the cursor in its first field, and on a phone scrolls the fields up under the header. It happens on a click, a tap, Enter or Space; the arrow keys still only move between the choices. Enter on a choice no longer tries to send the form.
- The stats tables say "never", "not timed" or "not kept" where they used to show a dash, which a screen reader read aloud as "dash"; an empty cell stays empty. The history's pager reads "1 to 50 of 300", and its count says runs, not sessions. The charts' empty states and tooltips say tests and runs too, and "By WPM" is now "By speed".
- The quote and library tables lose their dashes as well. Parables show their source (Aesop's Fables) under Source, where they showed a dash under Author.
- Challenge and drill names are in sentence case, like every other name on the site: "Quote chase", "Home row".
- The achievements list each achievement once. It showed 249 tiles for 207 achievements, three of them called Early bird; it now shows 204, each described by the words it is judged by. Nothing earned is taken away, and an old second name brings the one kept with it. The badge for one weekend run is now "Weekend typist", so it is not confused with Weekend warrior.
- If Catch the word, Race or Boss cannot load, the page says so and Start tries again, in place of a box that said "Failed to load D3."

## Lighter scripts, and practice pages that hold still (2026-11-01)

- Every script the site sends is now minified at build time, file by file: about half the size over the wire (from 564 KB to 284 KB compressed for all of them; the practice page's own script from 50 KB to 22 KB).
- A lesson, challenge, book page or quote no longer jumps down when its heading arrives. Its back link and an empty heading are laid out at once, and fill in place.
- A drill, challenge, book page or quote starts fetching its text as the page loads, as a lesson already did.
- "Custom text" and "Back to your custom texts" on the practice page now say "Your texts" and "Back to your texts".

## The home page is the typing test, with a new mode bar (2026-11-01)

- The home page is now the typing test, the same one the practice page shows, with the footer below and nothing else. The first test is 30 seconds, timed; after that, the page opens on the test you chose last.
- The words and the cursor are there the moment the page appears, with no "Loading" and no blur. In a plain test, keys you type before the page has finished loading still count. On a phone, one tap on the text brings up the keyboard; the "Tap here to start typing" bubble is gone.
- A quiet line above the text chooses the test: time, words, quote, zen or adaptive; the length (15, 30, 60 or 120 seconds; 10, 25, 50 or 100 words; a short, medium, long or any quote), or a number of seconds or words of your own; punctuation and numbers; and the word list. Your choice goes into the address, so a test can be bookmarked or shared, and it is remembered for your next visit.
- On a phone the line folds into one button, such as "Time · 30 s", that opens the same choices in a sheet from the bottom of the screen. A choice closes it, and so do a swipe down and Back.
- Beside it: restart, the on-screen keyboard (one press to show or hide it, remembered), and More, which holds pause, end the test, auto-advance, full screen, typing settings, help and feedback. The old row of outlined icon buttons and the live numbers in a bar under the header are gone.
- While you type, the bar steps aside and only the time left, or the words left, show above the text. Moving the mouse brings the bar back. Live speed and accuracy are off by default now; turn them on in Settings if you want them.
- When a test ends, the results card takes the text's place, and Enter starts the next test.
- A timed test no longer runs out of words: 120 seconds, or a length of your own, keeps adding words as you type.
- Keyboard and screen reader: the bar comes before the text in the Tab order, each group is one stop, the arrow keys move within a group, and a screen reader hears each group as a set of choices with the current one marked.

## Small follow-ups to sharing (2026-11-01)

- The share sheet names the places you can share to (X, Facebook, Email and the rest) instead of showing rough copies of their logos. Its other icons are Lucide's, like the rest of the site's.
- A shared run's best is said in sentence case, "New personal best" or "New best for this test", as on the results card.
- Sharing a book, quote or poem no longer shows the note about a run's numbers and typed text, which such a link does not carry.
- The quotes page no longer shows "Active collection: none" when no collection is active.

## Sharing a run (2026-11-01)

- Share is one press. On a computer it copies the run's link and says "Link copied"; on a phone it opens the phone's own share menu, with the link and the result card as a picture where the phone takes one. Either way, More ways to share is one step further: the system menu, Copy link, Save the image, a video of the run, and the ten places to post. The results card's Share, a run's Share on the stats page and Share this on a shared run all work this way. A quote, a poem or a book page still opens the whole sheet at once.
- Type this test, on a shared run: the same words, mode and length, punctuation and numbers included, typed right there. The sharer's run moves through the text as a second, fainter cursor, key by key and mistake by mistake, starting with your first key. At the end, both runs side by side: speed, accuracy, time, and the words each of you typed faster. Your run is saved to your profile as your own, like any other, and Share your run sends your link, not theirs. The page still loads no analytics.
- A short video of the run, made in your browser from the replay in the link: a few seconds of the typing, then the result, black and white with the mark. Save it, or hand it to the phone's share menu as a file. It needs no connection and sends nothing anywhere. A browser that cannot record video is not offered one, and the sheet says why.
- A shared run's link preview says the speed, the accuracy and the kind and length of the test ("a 30-second test", "a 25-word test") in its title. The result card it shows is black and white with the full mark and the name, and asks the reader to open the link to watch the run and type the same test. The accuracy bands read "95 to 97%" instead of using a dash.
- On a phone the share sheet rises from the bottom edge.
- A shared run's page puts its buttons (Type this test, Share this, Your own stats) under the numbers, where they are seen first, and its replay panel is flat like the rest of the new look. An empty line that showed as a coloured bar under the numbers on every shared run is gone.

## Roderick Hudson, a buzz on mistakes, and the last old boxes (2026-11-01)

- Roderick Hudson in the library is Henry James's novel, in its thirteen chapters. The page held Ariosto's Orlando Furioso by mistake, split into 3,295 one-stanza chapters.
- Settings has Buzz on a mistake: a short buzz when you press a wrong key, on a phone that can buzz, with or without sound. It starts off.
- The on-screen keyboard starts off for new profiles, lessons included. A profile that already has it keeps its choice.
- The stats page's tiles and charts, the book reader, the guide's and about page's boxes, the quote and library filters, saved texts and every chip are now tinted surfaces without outlines, like the rest of the new look.
- The guide and FAQ say how completion really works: a quote, idiom, parable or poem needs 80% accuracy to the end, and a book paragraph is marked once your cursor passes its end. The guide lists every game, and names the Start over buttons as Settings does.

## The results card on one screen (2026-10-31)

- The card after a test fits on one screen, on a phone or a desktop: your speed, large, with accuracy and time beside it, the speed chart under them, and four buttons: Next test (or press Enter), Repeat, Practice my mistakes and Share. After a run with no mistakes, Practice slow words takes the place of Practice my mistakes.
- Everything else is under Details: the characters, raw speed and consistency, XP, the speed of each word, the keys that slowed you down, tags for the run, a replay of the run you just typed, and the other actions (Practice weak keys, View stats, Send feedback, Leave a review, and for a book or a text of your own its chapter list or segment picker). Details starts closed, and stays open on later runs if you leave it open.
- New achievements are one line, such as "3 new achievements", that opens to the ones the run earned. The card used to list them all at once, thirty on a first run.
- A new personal best is said once, beside your speed.
- A key or two typed just after a timed test ends no longer scrolls the card off the screen.
- The card is flat and quiet, like the rest of the new look: a grey panel, no borders, sentence case.

## Four places to go, on every screen (2026-10-31)

- The menus are four: Practice, Learn, Library and You. From a tablet up they sit across the top of every page, and each opens a short list when you click it, never when the mouse passes over it. The old menus held 155 links, many of them twice; these hold 27, or 30 with accounts, and none twice.
- On a phone held upright, a bar along the bottom of the screen holds Practice, Learn, Library, You and Menu, within reach of a thumb. It steps aside while you type, while a form field or a dialog is open, and while the phone's keyboard is up. On a phone turned sideways the Menu button is at the top right instead.
- The phone menu is one list that scrolls as a whole, so every link can be reached on a phone turned sideways, where the old one could show none. It starts with Start typing and Today's quote, then a search row, every section's links, the site's own pages, a Dark theme switch, and Install the app wherever the browser offers it.
- Learn starts with Next lesson: the first lesson you have not passed yet, in teaching order, worked out in your browser.
- Search is at the top right on every screen, phones included, with the word Search and its shortcut on a wide screen.
- The header's theme button switches between light and dark and keeps the theme you chose for each side. The sixty themes are in Settings. The settings, full screen and streak buttons have left the header: Settings and your streak are under You, and F11 still gives any page the whole screen.
- Unread announcements show as a dot on You, with the count beside Inbox.
- While you type, the header fades on a computer and comes back when you move the mouse, Tab into it, or finish; on a phone it scrolls away with the text and comes back at the end.
- The footer is one line: Guide, FAQ, About, Support, Contact, Privacy, Terms, License and Site map.
- By keyboard: eight Tab stops before the page, arrow keys inside a menu, and Escape closes it and puts you back on its button. During a test, Escape closes an open menu first and ends the test the second time.

## Pages open on their titles (2026-10-31)

- Every page now opens on its title alone. The paragraphs under the titles of the lessons, drills, challenges, games, word lists, library, quotes, idioms, parables, poetry, your texts, settings, contact, search and other pages are gone, and so are the small labels above the titles and the opening paragraphs of the guide, FAQ, about, privacy, terms and license pages.
- What those paragraphs said is in the guide, which gains sections on the quotes, idioms, parables and poems pages, on search and on announcements, and says what the word lists leave out, where settings are kept, and how challenges are scored. The lessons page keeps one line: "New to touch typing? Start with the guide."
- Pages also hold still while their fonts load: a paragraph near the top of the page for your texts, or the library, no longer rewraps and moves the page down a line when the site's font arrives.
- The stats page is lighter on a phone: tooltips are made when you first point at one, not all at once as the page opens.

## Faster book pages, and code from the site itself (2026-10-31)

- A book page opens with the chapter list and the first chapter's opening pages, and fetches the rest of the book the first time you go past them. The pages were up to 3.4 MB, because each held its whole book; the largest is now under 200 KB. The first page shows before any script runs.
- If a chapter cannot be fetched, the page says so and offers to try again.
- Book pages give the year the book was published. Seventy-two of them showed the date Project Gutenberg released the e-text, such as "September 1, 1994" for Twenty Thousand Leagues Under the Sea; where only that date is known, no year is shown. The title now sits in the middle of the page.
- The charts on the stats page, the tooltips, and EPUB and PDF import use libraries the site now serves itself, so they no longer wait on another server or break when it is down. The link prefetcher that came from instant.page is gone; the site's own did the same job.
- Importing a PDF joins a word broken at the end of a line when the break is a Unicode or soft hyphen, as well as a plain one.
- A robots.txt of the site's own welcomes search engines and turns away crawlers that gather text to train AI models.

## The blog folds into the guide (2026-10-31)

- The blog is gone: its posts, its index and tag pages, and its RSS feed. An old blog address shows the not-found page.
- What the posts taught is in the guide now. A new section for people new to touch typing covers where to start, posture and the keyboard, and accuracy before speed, and the lessons page links straight to it.
- The guide also has new sections on the library and on using the site offline or installing it, and covers what it had left out: the chapter view of your texts and Save as lesson, backups and what an import keeps, the rest of the stats page, the other word lists, typing fonts, visual aids, the theme builder, the full set of challenges, turning off the ? key, and the game form.
- The menu, the menu panel and the site map no longer link the blog, and the menu panel's footer no longer has an RSS link.

## The full mark, and pages that draw sooner (2026-10-31)

- New icons everywhere the site appears outside its pages: the browser tab, the home screen and the installed app now show the whole GuerillaType mark, the gorilla carrying the keyboard, in black on white. The tab icon was red, and the installed app showed only the gorilla's face.
- Pages draw sooner on a phone. The site's fonts now come from the site itself, not from a font service, and text appears at once in a matching system font until they arrive, sized so that lines break in the same places and the page does not jump when they do.
- The offer to install the site as an app waits until you have finished a test, instead of appearing as a page opens.
- The heading on the home page changes its word when you first move the mouse, press a key or touch the screen, not as soon as the page loads.
- On a short page the footer now starts just below the first screen.
- Screen readers: headings follow one another in order on the home page and the index pages; the filters on the library, quotes and stats pages say which choice is on; the logo link has a name on phones.
- Locked achievements on the stats page are readable: they show a dashed border and a faded icon, where the whole card used to be faded.
- The "Open" links in the lists of quotes, idioms, parables and poems are easier to tap.
- Stats with no runs yet shows its first-run line and its link straight away.

## Nothing stored until you start (2026-10-31)

- A first visit stores nothing in your browser. The site keeps a profile for you in memory, and writes it down only when you do something: finish a run, change a setting, save a bookmark. Reading the guide or a blog post leaves no trace. The one exception is the sample text on the page for your texts, which is stored so you can try it out.
- Announcements count as new only once you have saved something here. Before that there is nothing to mark them against.
- A browser that ran out of room in the middle of an upgrade of its stored data picks up where it stopped. Before, it started again from the beginning, which could turn the on-screen keyboard back on, and the quote collections you had before the upgrade could be lost.

## Plain words everywhere (2026-10-31)

- Every page, blog post, catalog and menu is now written in the one plain voice the most-read pages took on 16 October. There are no dashes. A test or a run is never a "session". The names are the practice page, your texts, the library and stats, and the spelling is American.
- Blog posts that had gone out of date now describe the site as it is. The keyboard shortcuts post lists the keys that work (Tab then Enter, Esc, Ctrl+K, ? and the Alt shortcuts) in place of shortcuts that never existed. The backup post says an import merges a profile and does not replace it. The modes post lists the modes the mode bar has today. The posts on themes, word lists and challenges take their counts from the data. Reach drills are stage 6, as they are in the course.
- Lesson titles read "Author: Work", stage names read "Stage 1: Home row", and the lessons page counts its lessons from the data.
- Achievement descriptions say "run". No description calls anything "world-class" any more.
- An empty list says what will appear in it: "No runs yet. Your finished tests will be listed here."
- The quote switch and its messages say "favorites".
- The shortcuts overlay uses the names in the menu: practice page, stats, your texts.
- The site map no longer calls the license MIT.
- After an update, a browser that had the site open shortly before reads the new lessons, challenges and other data at once. Before, it could run the new pages on the old data for up to five minutes.

## A typing test you can hear (2026-10-17)

- A screen reader can now follow a test. The typing box names the word to type and the next one, and moves on as you do. Settings has a new choice, Read the test aloud: each word as you reach it (the default), each word and every mistake, or nothing while you type.
- The start and the end of a test are said: "Started. Timed test, 30 seconds." and "Test finished: 54 words per minute, 97 percent accuracy." A run too short to count says so. The results card's heading takes focus when the card opens.
- Your speed and the on-screen keyboard's finger hints are no longer read out during a run.
- The prompts to start and to restart were drawn by the style sheet, where a screen reader cannot find them. They are now ordinary text on the page.
- The practice page has a heading, and the browser tab names the test: "Timed test, 30 seconds", or "Lesson 1: Home row anchors".
- Words from a list in another language are marked with that language, so a screen reader says them in it.
- A lesson tells you its keys and which finger types each one before you start.

## Plain words (2026-10-16)

- The words people read most are rewritten in one voice, plainly and truly: every page description and the link previews, the home page, the menus, the practice page's buttons and tooltips, the results card, every message, confirmation and error, and the 404, offline and inbox pages.
- One word for one thing: a test or a run, not a session; your texts, not custom text; your stats, not a dashboard or insights; delete when something is gone for good.
- Errors say what happened and what to do next. A damaged EPUB, a scanned PDF, a file that is not a backup, a page that did not load: each now says so, and says how to go on.
- The menu's filter says when nothing matches, and offers the full search. Clearing the filter no longer leaves most of the menu's sections hidden until a reload.
- The mode bar's accuracy challenge opened a challenge that does not exist; it now opens the 50-word, 99% one.
- A weak space bar shows on the results card as "space", not as an empty box.

## Fixes after v0.18 (2026-10-15)

- Choosing a theme from the header now works when a theme you built in Settings is on. Before, the built theme covered every other one, so the preview showed nothing and the choice did nothing at all; the same was true of the preset list in Settings.
- Tabbing out of the theme picker closes it, as Escape and a click outside already did.
- On a phone, a wrapped line no longer starts one space in. The space after each word now stays with that word, so a line can only break after it. Extra letters typed past the end of a word stay with the word too, and after the last letter of a line the cursor waits at the end of that line.
- A link to a part of a page no longer hides the heading under the header.
- A brand-new browser is no longer put through two storage upgrades meant for old data. Its first profile is written before the upgrades run, and it now carries the current schema mark from that moment, so the upgrades find nothing to do.
- History shows the word count of a words test and the length of a quote, for runs from now on.
- Text size and line width stay with the device they were chosen on, like the keyboard layout. A preset that includes them still carries them anywhere.
- In Punctuation Storm, the fragment your typing has locked onto is underlined. In the Light, Dark and Midnight themes its colour was the same as every other fragment's, so you could not see which one it was.
- A public page's verified runs have a Watch button that plays the run the server checked.
- The privacy page now says that three things you name yourself travel privately with an account: the profile's name, saved history filters and quote collections.
- The games and contribute pages use plain line icons in place of colored emoji, and so do the racers in Typing Race.
- On the practice page, Tab now leaves the text: the first press offers a restart, and the second moves on. Escape lets go of the text when no test is running.
- Letters typed while a menu, a dialog or the theme picker is open no longer reach the test behind it, and the closed menu drawer can no longer be reached with Tab.
- Every switch in Settings is named and explained to screen readers, and shows a ring when the keyboard reaches it. One-key shortcuts can be turned off there.
- Changing profile is now a list and a Switch button, so the arrow keys no longer reload the page at the first press. Import and Choose a file are real buttons the keyboard can reach.
- A profile name in an imported backup can no longer run as code on the Settings page.
- The heading on the home page now stops after a few words, and screen readers no longer announce every change.
- A run you end early counts once it has 20 keystrokes and 5 seconds of typing. A shorter one shows its numbers and is not saved.
- An achievement, once earned, is never taken away. Before, a broken streak or a run falling out of the history could remove one. Streak achievements follow your longest streak, and each achievement keeps the date you earned it.
- A run flagged as faster than 250 wpm counts toward nothing: no achievement, no XP and no day of the streak.
- Clearing a lesson or a challenge earns its achievement on that run, not the next one.
- Pages you have opened work offline. Before, five minutes after a visit, a page opened without a connection showed its text with nothing working behind it.
- The stats page lists each achievement once: 207, not 249, of which 42 were the same achievement under a second name.
- Lessons now follow one course, in the order they are taught. Next lesson, auto-advance and the menu all go to the next lesson in that order: after lesson 9 comes the first single-key drill, not the numbers row. Every page uses the same lesson number, the one on the lessons page.
- The practice page names the open lesson: its number, its title, the keys it uses and what it takes to pass.
- One pass rule everywhere, 90% accuracy at 18 wpm, and nothing is locked. The menu no longer speaks of unlocking, and the long-form prose stage no longer promises a stricter rule it never applied.
- The lessons page links the posts on where to start, posture, and accuracy before speed.
- Crude, sexual and hateful words are gone from every word list, in all 21 languages, and from the lessons, drills, games and pages. A lesson that builds practice words from a few letters can no longer spell one by chance. The library, quotes, poems, idioms and parables are typed as written, and so are your own texts.
- Words that were not true are gone from the menus, the games page, the Bigram Drill, the guide, the FAQ, the about, privacy and terms pages, and the link preview: lessons named for rows they do not teach, a daily challenge and idiom that were not daily, the 200 KB limit, eight forms where there are nine, links to a private repository, and "no tracking" where visits are counted.

## v0.18 — Tags, presets, favourites, and an inbox (2026-10-08)

- Tag a finished run from its results card with words like warm-up, tired or new keyboard, from a fixed list of 24, and filter your history by them on the stats page. Settings chooses up to 16 to offer.
- Presets: save your practice and test settings into one of eight slots, named by letter or after the test they are for, and put them all back with one press.
- Favourite a quote and rate it from 1 to 5, on its page or its results card; the quotes page filters to favourites and can type only them.
- An inbox for site announcements, with an unread count on the menu, worked out in your browser with no request.

## v0.17 — XP and levels (2026-10-08)

- Every saved run earns XP: about one point per correct word, scaled by accuracy, up to double on a 100-day streak, plus 50 for your first run of the day. Flagged and failed runs earn nothing.
- Your level and the way to the next one are on the results card, the stats page and the menu. Each level needs a little more than the last. XP counts from this release on.

## v0.16 — Every second of a run, and a history of a thousand (2026-10-08)

- The results card draws the run second by second: net speed so far, the raw pace of each second, and a mark on each second with a wrong key. Read any second by hovering, touching, or with the arrow keys; a screen reader hears the reading.
- Characters are counted as correct, incorrect, extra and missed, and every word of the run is shown tinted by its speed, with what you typed for the ones you got wrong. Shared runs that carry a replay show the same detail.
- History on the stats page: every run kept on the device, now up to 1,000 instead of 500. Sort any column, filter by mode, list, length, dates or personal bests, save up to eight filters, see a speed histogram, and export the rows as CSV, made in your browser.
- When the browser has no room left, older runs are trimmed to make space, and if even that fails the results card says the run was not saved. Before, such a run vanished while the card celebrated it.
- With skip punctuation on, the space typed after a skipped comma or full stop no longer counts as an error, and typing during a pause now resumes the run.
- Shared poems and parables replay against the text that was actually typed.

## v0.15 — Sixty themes, twenty-nine fonts, a pace caret, and sounds (2026-10-08)

- Sixty colour themes, up from eleven: fifty-five published palettes (Catppuccin, Dracula, Nord, Gruvbox, Solarized, Tokyo Night, Rosé Pine and more) and five of the site's own. Every one is checked at build time for readable contrast, and some upstream colours were adjusted to pass. The header's picker can be filtered by typing, groups light and dark themes, and previews with the arrow keys.
- Twenty-nine typing fonts, loaded only when picked; the picker says which have Cyrillic and Vietnamese letters. When a Russian, Ukrainian or Vietnamese list needs letters the chosen font lacks, the surface switches to Noto Sans Mono and says so. You can also name a font installed on your computer, which stays on that device.
- A font size and a line width, each with an Automatic setting that scales with the window.
- Eight caret shapes (line, hairline, thick, block, outline, box, underline, dot) and a glide speed for smooth caret motion, which now really glides. On phones every shape used to draw as a thin bar; each now draws as itself.
- A pace caret: a fainter second caret that moves at your recent average, your best for the mode, or a speed you set. It is never recorded and never changes a result.
- Live readouts: speed, accuracy and a burst figure (the last two seconds), each switchable, and a choice of timer style. They are set before the run starts, so the bar never shifts mid-run.
- Ten synthesised key sounds, three error sounds and an optional warning a few seconds before a timed test ends. No audio files are downloaded, and nothing plays before you have pressed a key.
- The palettes' copyright notices are published with the site, and the licence page lists them.

## v0.14 — Corrected layouts, one engine at a time, and credits where the lists are typed (2026-10-08)

- Every keyboard layout was checked key by key against the xkeyboard-config tables and Microsoft's own layout tables, and six were corrected: Gallium had the column-stagger arrangement instead of the row-stagger one, AZERTY's Shift with the ² key, Czech's ring accent, Turkish Q's circumflex, and the extra 102-key key on Russian and Ukrainian. Colemak-DH is labeled as the ANSI arrangement.
- With emulation on, Backspace or Escape cancels an accent that is waiting for its letter, including Ctrl, Alt or Cmd with Backspace. Before, the accent stayed pending and landed on the next letter.
- Restarting a run (Tab then Enter, or picking another mode) left the old typing engine listening, so two engines received every key and a finished run could save a second, junk session. A replaced engine now stops listening.
- A run on a word list derived from Tatoeba shows a short credit under the typing surface, linking to the list's page. Settings credits the Workman layout's author, as he asks.
- Search finds every word list and keyboard layout, and choosing a result on the page you are already on now closes the search and scrolls to it. The site index lists all 69 word lists.

## v0.13 — Twenty languages, twenty code lists, and keyboard layouts that type (2026-10-07)

- Word lists in twenty more languages: Spanish, Portuguese, French, German, Italian, Dutch, Polish, Swedish, Danish, Norwegian, Finnish, Czech, Hungarian, Romanian, Turkish, Indonesian, Tagalog, Vietnamese, Russian and Ukrainian. Each has its 1,000 most common words and fourteen have 5,000, counted from sentences written by the contributors of Tatoeba (tatoeba.org, CC BY 2.0 FR). Each list's page credits them, and so does the licence page.
- Twelve more code lists: Go, C, Java, C#, Kotlin, Swift, PHP, Ruby, Lua, Dart, YAML and JSON. There are twenty in all.
- Thirty-one keyboard layouts and a numpad, up from five: national QWERTY layouts, Russian and Ukrainian, the Dvorak family, Colemak and Colemak-DH, Workman, Norman, Halmak, Engram, Graphite, Canary, Gallium, Sturdy and Semimak. The heatmap, the on-screen keyboard and the finger report follow the layout you choose.
- Fingers are counted by physical key, not by letter: on Dvorak an o belongs to the left ring finger. Before, every layout but QWERTY reported the wrong finger for most keys.
- Emulate this layout, in Settings: each physical key types the chosen layout's character whatever your system is set to, dead keys included, so you can learn a layout without installing it. AltGr characters, phone keyboards and input methods keep your system layout.
- Ignore capitalization folds case the way each language does, so Turkish keeps its dotted and dotless i apart.
- Russian, Ukrainian and Vietnamese lists are shown in your system's monospace font for now, because not every typing font on offer has their letters.

## v0.12 — A page about money, since withdrawn (2026-10-07)

- The site gained a page about money, with links to pay on other sites and a wall of names, and the cost page, the contribute hub, why-contribute, the footer and the menu led to it. All of it was withdrawn on 8 November 2026: the site takes no money.
- Why-contribute no longer invites a pull request.

## v0.11 — Test behaviour: stricter runs, failed runs, and tests built from your own words (2026-10-06)

- Settings has a Test behaviour card: stop on error (off, word, letter), difficulty (normal, expert, master), a minimum speed, accuracy and per-word burst, confidence mode, lazy mode, strict space, blind mode, how a typo is shown, and a quick restart key. Every default is how the site already behaved, so nothing changes until you change it.
- A run that breaks a rule you set now fails. The results card says why, and that is all that happens: a failed run is not saved, sets no best, clears no lesson or challenge, earns no achievement and cannot be shared.
- Stop on error has two strengths. Letter is the old switch: the caret will not move until you press the right key. Word lets you type past a wrong letter but will not let you leave the word until it is right.
- Expert difficulty fails a run when you leave a word with a mistake still in it; master fails it on the first wrong key. Confidence mode takes backspace away, either past the current word or altogether. Lazy mode lets e stand for an accented e. Blind mode hides right and wrong until the results card.
- Time and words tests have Punctuation and Numbers toggles in the practice bar. They work on any word list, where before punctuation and numbers were separate lists.
- The results card can repeat the same text, or start a short run of the words you missed or the words you typed slowest.
- Quick restart: choose Tab, Esc or Enter as a one-key restart. Tab then Enter still works whatever you choose. With Esc chosen, Esc restarts and no longer ends and saves the run; the Stop button does that.
- Three challenges now run under the rules they always claimed. Stop on Error holds the caret, No Backspace has no backspace, and The Comeback is scored on its second half.
- Any saved custom text can be used as a word test: in order, at random or shuffled; limited by words, by seconds or by sections; with an optional filter on which words are drawn. The filter is stored with the text on your device and never appears in a page address.
- Share links carry seven practice settings instead of five: lazy mode and strict space change how a keystroke is read, so a replay needs them. Links made before this open and replay exactly as they did.

## v0.10 — A wipe that really wipes, and a round of corrections (2026-10-06)

- Bug reports and suggestions go through the contact form and the contribute hub now. The links to the code repository are gone from the footer, the menus and the pages that pointed at it.
- Wipe everything, in Settings, erases everything. It used to remove five named keys and the imported texts, and left behind the theme, every lesson best, quote collections, form drafts and the keystroke replays. It now clears every key the site owns and the replay database.
- The profile card in the menu shows the active profile. It read a storage key that never existed, so it always showed the first profile on the device.
- New profiles get a globally unique id, and every profile declares its personal bests, game scores and missed-word peak up front instead of creating them on first use. Existing profiles are migrated in place and lose nothing.
- The Uppercase Sprint challenge loads. It asked for a word list that was never shipped; the list exists now.
- The feature list, the guide and the home page had fallen behind the site. They said 24 lessons, 7 drills, 11 challenges and about 120 achievements where there are 500, 71, 38 and 249, described custom text as capped at 200 KB and able to save a URL, and listed an epic quote length that cannot be picked. All corrected.
- The privacy page said analytics never receives the accuracy of individual characters. For public texts a finished session does report its most-missed character and word and per-finger accuracy, which is what the community stats page is built from, and the page says so now. Your own texts still send nothing about their content.

## v0.9 — A new look: ink on paper, no colour (2026-10-02)

- The whole site adopted The Great Agnostic's design system (thegreatagnostic.com): monochrome ink on near-neutral paper, no chromatic accent, EB Garamond for reading and Inter for labels, square corners, borders instead of fills, a light theme by default with a mirrored dark theme, and a blue focus ring on every control that takes one.
- Token names were kept and only their values moved, so --accent now equals the ink, --bg-1 equals --bg-0, and every --radius* is 0; The Great Agnostic's own names (--paper, --ink, --focus, --border, --rule-soft) sit on top as aliases.
- Share cards were repainted to the same palette, with EB Garamond's own TTFs rather than the system serif.
- The stats charts (the contribution grid, per-key bars, the calendar heatmap and more) read from one colour-mix ink ramp against the theme tokens now, instead of seven hard-coded sage-and-amber scales, so they follow light, dark and every saved theme.
- The keyboard heatmap uses the same ink ramp: a key reads pale when it is clean and darker the slower or more error-prone it is, relative to the worst key on the board. A key with fewer than two samples stays unfilled, so hovering is still how you read its sample count.
- Kept on purpose: theme presets, the typing-font picker, the monospace typing surface, red for a wrong key, and finger-colour key caps.
- The bigram chord diagram on Stats shows which bigrams chain into which trigrams: click a ribbon in the ring and the trigrams it leads into and out of appear below it. The per-trigram data it needs was not recorded before this, so the engine now keeps a rolling per-trigram sample, and the panel says plainly when a profile has none yet. Restyled to the current design system: Inter labels, square swatches, the focus ring, and a 14 px floor so the smallest labels stay readable.

## v0.8 — Sharing, auto-advance everywhere, custom books by chapter, and a page that stops jolting (2026-09-16)

- Share a result, or share any page. A Share button sits on the results card and on every quote, idiom, parable, poem and book page: the native share sheet where a browser has one, otherwise X, Bluesky, Mastodon, LinkedIn, Reddit, WhatsApp, Telegram, email, copy link, or download the card as a PNG.
- What a share link carries, exactly: in the address, where a server can see it, numbers (wpm, raw wpm, accuracy, consistency, duration, character counts), the mode, the word list, the keyboard layout, whether the run was a personal best, whether a challenge was cleared, the date, a version number for the link format, and a public content id saying which quote, book page, poem, idiom, parable, lesson, challenge or drill was typed. Never the text typed, never a custom text's title, never keystrokes. When the text is one of your own, the words ride after the '#', and so do the keystroke replay when a run has one and the seven practice settings the run used (stop cursor on error, space skips words, forgive errors, ignore capitalization, skip punctuation, and since v0.11 lazy mode and strict space). Browsers never send that part to this site, so it is decoded in the browser of whoever opens the link, and it rides along with the link wherever it is sent. Anyone holding the link can read all of it, so a shared link is public, and /privacy/ now says so in its own section.
- Real link previews, at last. og:image was an SVG, and X, Facebook, LinkedIn, Slack and iMessage all refuse SVG, so every link to the site anywhere previewed as a blank grey box and nothing had ever looked. It is a PNG now, with the full set of Open Graph and Twitter tags on every page, and a gate that fails the build if the card stops being a 1200x630 PNG.
- Preview cards are drawn per item, at build time: one for every quote, idiom, parable, poem, book, lesson, challenge and drill, plus a grid of result cards covering every whole number of wpm up to 200, one card for anything faster, each crossed with an accuracy band. 3,639 files, about 140 MB added to each deploy, none of it in git and none of it drawn per visitor -- rendering on demand would mean paying for CPU on every request.
- Share a run from your stats. Every row in Recent sessions on /stats/ that can be rebuilt into a valid link carries the same Share button as the results card, and opens the same sheet; the list holds the sixty newest sessions. The link is built from what this browser stored when the run ended, so the numbers, the date, the personal-best badge and the public content id are the same ones the results card offered for that run. What you typed and the keystroke replay ride after the '#' only while this browser still has them: a text of your own travels while it is still saved here and stops travelling the moment you delete it, and a generated word stream travels while its replay is among the fifty this browser keeps. A run whose replay has been evicted shares its numbers and its date. A row the site cannot build a valid link for carries no button at all.
- A shared result plays back. The recipient presses Play and the run types itself out as it happened, at 0.5x, 1x, 2x or 4x, painted by the same engine that painted it for the typist rather than a second renderer that would drift from it. When it ends the page says whether the replay's own wpm and accuracy match the numbers in the link, within one wpm and one point of accuracy. The keystrokes travel after the '#', so they never reach this site, and nothing plays until somebody presses Play.
- Quotes, idioms, parables and poems have their own pages now, one per item, each with the text, its attribution, a Type this button and a Share button. They were reachable only through a list before.
- Auto-advance, opt-in per mode, and it always advances. A finished segment, page, lesson, drill, challenge or test flows straight into the next one with no results card and no countdown; a one-line summary of the last run sits above the text until you start typing. A failed lesson or a missed challenge advances too and says which it was -- the card used to interrupt exactly the runs worth retrying immediately. Esc and Stop always end at the card, results flagged as suspect never advance, and touch devices are unchanged. Found on the way: two challenges (alphabet-sprint, numbers-alphabet) declared a text the runner did not implement and silently typed a pangram instead; they type what they declare now.
- The practice toolbar's action buttons are icon-only at every width, so the row stops reflowing between breakpoints.
- No more upward jolt at a paragraph break. The character that separates two paragraphs is hidden, so it measures zero by zero, and the caret took that cached position literally: the page yanked toward the top of the document and snapped back on the next keystroke. A zero-size character now inherits the trailing edge of the character before it. Separately, the page used to sit still for about eight lines and then teleport 250 px to re-centre; it now follows the caret a line at a time with a short ease, respects a manual scroll, and goes instant under prefers-reduced-motion.
- The Auto-scroll setting does something. It has been in Settings for a while and nothing read it; switching it off now stops the page following the caret at all.
- A custom text can be read by chapter as well as by segment. Chapter titles come from the file's own headings (markdown headings, CHAPTER I, roman and numeric heads, all-caps lines), with a table of contents recognised so it does not become five one-line chapters; a text with no headings reads as one chapter. By chapter means six paragraphs to a page in the same reader the bundled library uses -- paging, the page counter, per-paragraph progress and auto-advance are that reader's existing code, with the chapters coming from IndexedDB instead of a file. Texts saved before this work their chapters out the first time you open them.
- The home page's sprint mode was advertised as 15 seconds and actually ran for 30, because the home page passed its duration under a different name than the engine reads. It runs 15 seconds now.
- The results card is reachable from the keyboard after a run ends. Tab used to stay captured by the restart chord even once the run was over; it is released once the card appears. A bare Shift keypress used to pull focus back to the typing input, which made every Shift+Tab start back at the input; Shift is no longer treated as a key that restarts a run. Enter and Space now activate the card's Share and Send feedback buttons.
- Settings gained a switch: 'this device has a physical keyboard'. Turning it on lets a tablet with an attached keyboard use auto-advance, which the touch check used to disable unconditionally.
- Lesson 15, 'Capital letters', declared the key set A-Z but the generator lowercased it for matching and never restored the case in the finished text, so the one lesson about Shift asked for zero capitals in thousands of generated words. The key set decides now: a key set with an uppercase letter capitalises the start of every word in the returned text.
- A null entry in the saved profiles list made getActive() throw, which blanked the whole practice page instead of showing any text. The list is sanitised wherever it is read or written, including an imported JSON file with a null entry, and the repaired array is saved back once rather than re-checked on every read.

## v0.7 — Scanned books come out clean: OCR noise, running heads, and a typeable corpus (2026-09-02)

- Scanner-noise cleanup for imported text. Guillemets and other quote look-alikes become straight quotes (with the French inner space removed along with the guillemet), clipped ellipses are repaired ('?..' becomes '?...'), and stray scanner glyphs (* ^ | \ ~ • ° < > ™) are dropped -- but only when three guards say it is safe. A glyph in a run survives (**bold**, scene breaks), a glyph next to a digit survives (x^2, 5*3, 20°C), and a glyph standing alone between spaces survives (a < b). A caret welded inside a word (all^r) is debris and goes; measured on a real 530-page scan, 110 of 131 welded glyphs were junk and none were legitimate.
- Cleanup runs on import AND on display, so books imported before this existed are repaired the next time you open them -- no re-import needed. The cleaner is idempotent: re-cleaning cleaned text changes nothing, which matters because the practice page re-cleans on every open.
- The /custom/ import preview now shows exactly what cleanup changed -- one row per rule, with counts -- and a 'Clean up OCR noise' checkbox to refuse it. Works for uploads and for pasted text alike, and the choice is stored per text, so display never silently undoes your answer.
- Running heads and page numbers are stripped from scanned PDFs. A scanned book repeats its title and folio at the edge of every page, and the text layer hands them back mid-sentence ('...dont je ne pus m'expli- 10 LE JOURNAL D'UNE FEMME DE CHAMBRE quer la double expression...'). Page numbers are digits-only (roman numerals count only when the book actually paginates in roman -- 'Il', 'did' and 'mix' are words, not folios), and the scanner's ~50 misspellings of a head are fuzzy-clustered so they fall together. On the reference scan this took headed pages from 445 of 530 to 27, with chapter numbers, diary dates, refrains and speaker names all intact.
- Japanese and Chinese texts now split into segments. Those scripts put no space after a full stop, so the sentence-boundary regex never matched and a whole book arrived as one giant segment. CJK boundaries are recognized, over-long sentences are cut at the segment cap, and segments are joined without inventing a space mid-sentence.
- Custom texts get a reader header on the practice page -- title, author when known, and 'Segment N of M' -- mirroring the library book header. Quotes and poems keep their attribution header instead; single-segment texts skip the pointless 'Segment 1 of 1'.
- Project Gutenberg license apparatus purged from the bundled library: 59 books cleaned, ~70,000 characters of boilerplate removed. Root cause was a one-character regex bug -- the start-of-text banner wraps onto two lines and '.' does not cross a newline, so the header stripper silently matched nothing and the full license shipped as chapters 11-20 of At the Mountains of Madness. Six genuine 'Gutenberg' mentions in the authors' own prose (Hugo, Joyce) are allowlisted and untouched.
- Untypeable typography in the library mapped to what a keyboard makes: coordinate primes to quotes (47° 24′ becomes 47° 24'), vulgar fractions spelled out (size 1⅜ becomes size 1 3/8), dimension signs to x. Nine characters stay by design because they are the text -- Poe's Gold-Bug cryptogram symbols, the cross in Monte Cristo's will, Joyce's episcopal ✠, and the big full stop that ends the Ithaca episode of Ulysses.
- A typeability census now gates the corpus: every character that can reach the typing surface is either ASCII, a letter in some script, allowlisted CJK punctuation, or individually pinned with a written justification. The next untypeable character fails the build instead of waiting for a user to notice it mid-sentence.

## v0.6 — Import your own books, adaptive practice, numpad, fonts, three new games (2026-09-01)

- EPUB and PDF import on /custom/. Drop a whole book; it is parsed in the browser (nothing uploaded anywhere), split into ~500-character segments at sentence boundaries, and stored locally. PDF words are rejoined by measuring glyph geometry instead of gluing fragments with spaces, so text no longer arrives as 'beca use' -- and accented words stopped gaining spaces, because a PDF draws the accent by jumping backwards over the letter.
- Custom texts moved from localStorage to IndexedDB. The old shared 5 MB budget capped a text at 512 KB -- a 600-page PDF was silently cut a third of the way in. The ceiling is now ~12 MB of text per book, truncation is reported instead of silent, and a fallback path still works where IndexedDB is refused.
- Imported text is typeable text: non-breaking/thin/figure spaces become real spaces, zero-width characters and soft hyphens are removed, accents are composed to real letters (NFC), and words broken across lines rejoin without gaining a space -- including accented words, which the ASCII-only pattern used to miss.
- A segment picker for long texts: search and jump to any of a book's thousands of segments instead of pressing 'next' 3,900 times. The results screen offers 'Next segment', and progress resumes where you left off.
- A custom text pinned as a lesson is now tracked like one -- its own WPM history, mastery state, and panel in lesson trends, namespaced so an imported novel can never count toward 'finish every lesson'.
- Adaptive drills and an adaptive lesson curriculum: drills add repetitions of the characters you are worst at while still covering every word in the set, and key-set lessons weight their picker toward your slow keys and bigrams.
- Numpad: a full 10-key layout with correct finger mapping, six numpad drills, and numpad support in the live keyboard and the stats heatmap.
- Eleven typing fonts -- Fira Code, IBM Plex Mono, Iosevka, Cascadia Code, Roboto Mono, Source Code Pro, Ubuntu Mono, Space Mono, Inconsolata and Cousine join JetBrains Mono.
- Three new games: Punctuation Storm (punctuation-heavy fragments in four lanes, combos and shields), Word Snake, and Boss Battle -- plus power-ups in Catch the Word (time-freeze, screen-clear).
- Caret fixes for proportional rendering and caret-follow during fast typing, plus a typing-surface performance pass.
- Lesson trends redrawn as small multiples -- one panel per lesson, WPM and accuracy on a shared scale.
- Content quality passes over quotes, idioms and poetry: misattributions dropped, duplicates merged, formatting restored.
- Book reader: chapter navigation improvements and layout fixes; megamenu scrolling fixed on short viewports.
- The test suite got honest: gate scripts now prove a bug existed before asserting it fixed, assert exact strings rather than 'contains', and are checked by reverting the fix to confirm they go red. Several guards that could not fail were rewritten.

## v0.5 — Tape mode, games depth, mobile toolbar, Umami live, red gorilla favicon (2026-05-11)

- Tape (ticker) mode: words scroll horizontally as the caret advances. JS rAF-driven slide (lerp 0.28/frame) — no CSS transition jank, math is char[0]-anchored so getBoundingClientRect mid-animation reads stay correct. 15-second default. Hero now leads with the tape sprint CTA.
- Games: per-mode high scores tracked separately in profile.gameStats.byMode (classic / endless / shooter). Best chip in the in-game HUD reflects current mode and flips on mode-tab switch. /games/ hub paints each card's personal best + best streak.
- Visible combo multiplier in game stage HUD — 1.5x at streak 5, 2x at 10, 3x at 20, 5x at 40. Color escalates accent → orange → red. Multiplier now actually applies to score math (was hardcoded 1.5x before).
- Score-pulse animation: each score increment fires a 360 ms scale + accent-glow on the Score number.
- Game-over overlay: new-best detection adds 'New best!' headline + 'Personal <mode> best' chip. Falling-short rounds show your current best + 'need X more' hint.
- Falling words no longer slide into the input box — miss-check pulled up to stageH - 80 px; shooter band trimmed to stageH - 160 so horizontal drift can't overlap the input either.
- Word Shooter mode added (mode=shooter): words drift across the screen horizontally; type to shoot them down before they leave the frame. Plane-crash explosion animation on catch.
- Endless mode added (mode=endless): no 3-miss cap, faster ramp. Persistent high score.
- Catch on game-input mobile typing now uses the OS soft keyboard (inputmode='text') — old custom virtual keyboard mount was unreliable and covered the stage.
- World-class mobile practice toolbar: stats row + 'current mode' summary chip. Tapping the chip opens a full bottom-sheet mode picker with every mode / variant / source. Old horizontally-scrolling chip strip + scroll-arrow chrome gone.
- Mobile sheet sized to 62 vh max so it lives in the lower portion of the screen — toolbar and typing surface stay visible above it.
- Definitive tap-to-type pause guard: engine.pauseTimer() itself rejects any pause request within 450 ms of the last keystroke. No code path can pause mid-typing regardless of what triggered it.
- Service-worker auto-update: registered with updateViaCache:'none' so new sw.js bypasses the HTTP cache; controllerchange listener auto-reloads the page once the new worker takes over. End of stale-cache 'fix shipped locally but not live' divergence.
- Comprehensive Umami event tracking — sessions, modes, variants, sources, library opens, lessons, challenges, achievements, theme/font/caret changes, exports, perf LCP buckets, external link clicks, PWA installs. ~50 named events.
- Public Umami dashboard embedded at /analytics/ — the same view I look at, no login.
- Red gorilla favicon: brand mark (gorilla + keyboard) re-colored to brand red across 16/32/48/64/180/192/256/512 PNGs. Generated by scripts/gen-red-favicons.mjs.
- Footer: all 9 link sections (7 megamenu + Project + Resources) lay out in a single row at >=1180px. Status badges (License, Source, Hosting, Last update, Privacy, Cost) restored to multi-row; all six are now links.
- Privacy badge says 'no cookies' (truthful — Umami is cookieless but it IS tracking; 'no tracking' overstated).
- Megamenu: dead drill IDs fixed (code-js/py/html → code-js-keywords/py-decorators/html-tags); Word Shooter + Endless now in the Games > Play column; 'Game roadmap' link removed (no such page).
- Achievements panel dedup: catalog had 3 entries sharing id='acc-99' so 'Three-nines — 99%' appeared three times in the celebration card. evaluate() now uses a Set to skip any id already processed.
- Build stability: eleventy.before hook pre-creates every _site/library/<slug>/ directory before pagination writes — fixes Windows/OneDrive ENOENT race when ~290 paginated library pages mkdir in parallel.
- Mobile fixes: ticker strip right-edge cutoff (min-width:0 on flex children), hero 'Or pick a different start' wraps cleanly (flex-wrap + white-space:nowrap on chips), testimonial prompt no longer wraps to 2 lines (shorter copy + non-wrapping link).

## v0.4 — Contribute system, blog, completion tracking, fullscreen, modal swap (2026-05-08)

- /contribute/ hub with eight Web3Forms-backed forms: quote, book, parable, idiom, poem, drill, testimonial, thanks-note
- Smart /thank-you/ confirmation page tailors its message based on ?for=<kind>
- /reviews/ and /thanks-wall/ public pages -- approval-required curation via _data/reviews.js and _data/thanks_notes.js
- Per-corpus 'Suggest a...' CTAs at the bottom of /quotes/, /idioms/, /parables/, /poetry/, /library/, /drills/
- Megamenu and footer gained a Contribute column
- Post-session inline 'Leave a testimonial' prompt after 10+ lifetime sessions, dismissable
- /blog/ launched with Atom RSS at /feed.xml, tag pages, sticky TOC, reading-progress bar, social share, drop cap, prev/next nav
- Three starter posts: contribute system, completion tracking, why no em-dash
- Completion tracking rewritten -- only items typed all-the-way-through (endCursor >= targetLen) at >=80% accuracy mark complete
- Per-item and bulk reset on every corpus page (quotes, idioms, parables, poetry) and book detail page
- corpusProgress slice on every profile mirrors bookProgress: { quote, idiom, parable, poem }
- Native confirm() and prompt() replaced site-wide with styled <dialog> modals -- focus-trapped, theme-aware, cancel auto-focused on destructive actions
- Em-dashes (--) replaced with ASCII double-hyphen across UI, content, lessons, drills, megamenu, and book ingest pipeline
- Paragraph breaks now visible during book typing -- engine renders each paragraph as a block element with one space char joining them
- Engine now exposes endCursor + targetLen + book mode in finish triggers
- Contextual back link above the typing surface -- 'Back to quotes / idioms / parables / poetry / book / lessons / custom'
- Attribution header above quote/parable/poem/idiom typing -- title, author, year, source, meaning
- Tab+Enter restart replaces Alt+R -- two-key combo prevents accidental restart and avoids NVIDIA overlay collision
- Header gained a Fullscreen button (Lucide maximize-2 icon) right of Settings, toggles native Fullscreen API
- Streak chip simplified -- 'X day' instead of 'X day streak'
- Footer fits all 7 columns on one row at >=1180px (container widens to 96vw, max 1480px)
- Home page typing surface restored -- daily quote is now typeable inline, finish jumps to /practice/ for full results
- Weak-keys widget on the results card now session-scoped (filters out chars not in the just-typed target)
- Fixed mode-best card overflow at narrow viewports (220px min, flex-wrap on values, ellipsis on long labels)
- Default preferences flipped -- virtual keyboard ON, finger colors ON (v3 -> v4 migration)
- Quotes page is full-width with 'Type this' + 'Save to collection' actions, Random quote button, no pangrams in quote data

## v0.3 — Site named: GuerillaType (2026-05-07)

- New name: GuerillaType at guerillatype.com
- New brand mark, favicon set, and OG card
- Toolbar groups now have visible legends — Mode, Duration, Word count, Quote length
- Live stats: third metric label changes per mode (seconds left / words typed / complete %)
- Keyboard shortcuts overlay (press ? or Ctrl+/) with g-prefix navigation
- Daily streak chip in the header (when ≥ 1 day)
- Session WPM-over-time mini chart in the results card
- Sticky-TOC click now scrolls to the precise section (header offset accounted for)
- Lesson, drill, and adaptive sessions now save properly (auto-finish at end)
- Heatmap visualizes keys with ≥ 2 samples (was ≥ 5) so first sessions show data

## v0.2 — Editorial pivot, megamenus, and informative pages (2026-05-07)

- New visual identity: warm-paper editorial palette, persimmon accent, Lora serif display
- Megamenu nav with categorized sub-links (Practice, Learn, Compete, Insights)
- Daily quote on the home page — one curated quote per visitor per day
- Lessons now genuinely restrict the typing surface to their declared key set
- Backspace in the engine no longer freezes the keystroke pipeline
- New informative pages: Features, Tech stack, Analytics, Cost — all with sticky TOCs
- About, FAQ, Privacy, Terms rewritten and migrated to article layout

## v0.1 — Initial release (2026-05-07)

- Practice modes: time, words, quote, zen, custom, adaptive
- Adaptive engine with weak-key + bigram targeting
- Custom text upload and saved-text manager
- Stats dashboard: lifetime totals, trend chart, contribution grid, keyboard heatmap, per-key bars
- Eleven challenges shipped, including code mode and mountain climb
- Four keyboard layouts (QWERTY/Dvorak/Colemak/Workman) for heatmap rendering
- Profiles with JSON export/import. localStorage only, no accounts.
