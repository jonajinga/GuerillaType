# Keep the Fire, release one: where the build stands

December 23, 2026. Read `plans/keep-the-fire.md`, sections 31c, 31d and 33 first.

## Decided

- The view is from high up, at a slant (the owner). The art standard is the Fireworks game's, or higher (the owner).
- Short night, Long night and One at a time keep `fire-rules.js` untouched and their five kinds, so a best means what it meant.
- Steps 1 and 2 of section 33 ship together: the new ground and stage, and the player's own gorilla. Then the fires and choices, then Tonight and the watch with their boards. Migration 0127 is held for the boards.
- Build on a branch from `task/train-11`; merge that train again before the gates.

## What exists

- The sketch, on `task/plan-keep-the-fire`: `notes/boards/keep-the-fire-free/scene/` (`night.js` the kept picture and a frame, `creatures.js` nine kinds in three views, `woods.js` parts). It builds with `scene/build.mjs` against the scenery folder of `task/fireworks-shells`.
- `lib/og/figure.js`, a draft no page uses: a figure in what it wears from a side, the front and behind, sitting or throwing.
- A working tree from `task/train-11` on the branch `task/fire-slant`, with nothing written in it yet.

## What the present stage's contract is

`games/fire.js` talks to `games/fire-scene.js` only through `createWood(canvas, { reduced })`, which returns `resize, step(dt, logs, creatures), draw(state, { lightAt, done, mood }), place(c), gnatPlaces(c), scatter(c, late), pop, lost, flare`, and the getters `size, fire, keeper, sparks`. A creature's word is not drawn on the canvas: `fire.js` lays it over as text at `place(c)`. A new stage with the same contract replaces the old one without touching the rules.

`place(c)` is the fire's middle plus `(cos, sin)` of the creature's angle times an ellipse that nearly fills the stage. That is already the slanting ground. So:

- **Keep `place` exactly as it is**, so the plates, the gnats' letters and the checks on words hold.
- **Creatures come straight in from every angle.** The sketch's pool, bank and stones stand in their way. In the game the middle ellipse must be open ground, and the pool, the bank in two wings, the old stones, the tent and the great trees stand in the corners and round the outside of the ellipse. Lay them out in the ellipse's own units, so one layout serves a wide screen and a phone.
- The ring of light changes with the game (`lightAt`), and a creature is lit when its `p` is inside it. Paint the kept picture lit to the whole ellipse and darken outside the ring with a sheet the browser lays, sized by the ring.
- Dawn pales the ground over the last wave: a second sheet.
- The keeper's four moods (calm, worried, dawn, tired) are faces of the picture; pass the face to the figure.

## How a page gets the player's own gorilla

`getActive()` from `profiles.js`; `shownPicture(profile)` from `social/my-picture.js`, parsed by `parsePicture`; `ownWorn(profile)` from `social/worn.js`; `loadDepotItems(worn)` then `outfitSvgLoaded` from `og/outfit-lazy.js`, passed to `figureSvgWith`. `lib/og` is served as `assets/js/og`. A picture that is not a mark, a child's place, or Show what I wear off gives the plain gorilla.

## What the gate pins that must change in the same commit

In `scripts/check-keep-the-fire.mjs` (45 checks): "five stage colors, each 3 to 1 or better" (and `docs/rules.md`); "no sparks and no gorilla" with motion off (the keeper now stands still and does not vanish); add a limit on painting the kept picture. The rules checks are not touched. `wood.keeper` and `wood.sparks` are read by the gate.

## Still owed after steps 1 and 2

A gate for the figure (every Supply Depot item in every view); the three new fires; the start screen's choices; Tonight and the watch; the boards; then the river and the snow; the other twelve creatures.

## December 24, 2026: where it stands now

Shipped on the trains, by the coordinating session:

- **Release 826** (train-13): the clearing in the slanting view, the five present kinds in three views, the player's own gorilla, the figure's gate. Steps 1 and 2, with the mends asked for on review (no bank; a fall over rock; the Elder known at a glance; words above the Elder).
- **Release 846** (train-14): four fires as looks only, chosen by picture keys on the start screen, the chosen one's name beneath. The page's calm ceilings rose by four controls and one word, recorded in `plans/quiet.md`.

Files in the site now: `games/fire-stage.js` (the kept picture and a frame; `FIRES`), `games/fire-figures.js` (moth, beetle, boar, gnats, Elder), `games/fire-figures-more.js` (fox, wolf, hedgehog, toad; nothing imports it yet), `games/scenery/light.js`, `kit.js`, `woods.js`, `lib/og/figure.js` with `scripts/check-figure.mjs`.

The working tree for the build is a git worktree on a branch from the newest train. Each step so far has gone: branch from the train, build, `npm run release-check -- --only=<the gates the change touches>` (it builds both sites; the accounts build is at `.cache/release-check/accounts/_site`), push the branch, send the commit to the coordinating session, which joins it and numbers the release. A What's new entry is written with `release: tba`; the changelog gate fails on that until it is numbered.

## Step 4, built on `task/fire-tonight`: Tonight and the watch

Branch `task/fire-tonight`, from `task/train-14` with the icon session's `task/icon-fire-nights` merged in. Worktree at the session's scratchpad, `t11`.

- **The rules.** `night()` takes an optional `plan` (`games/fire-rules.js`): `{ levels, elders, more, endless, long, rise, every, dim, least }`. Without one it is the short or long night as before. Proof kept in the changelog entry: 360 nights, 704,014 events, none different from the old file; the gate's parts 3 to 5 print the same figures. The comparison script is `same.mjs` in the scratchpad's `play` folder; it needs the old file copied beside the new for its imports.
- **Tonight.** `tonightPlan(day)`: six waves from the UTC date, two of the four kinds in `MORE`, a seed for the night's own draws. The page uses the common English words (`commonWords()` in `games/words.js`) and a seeded picker, so the same keys give the same night.
- **The watch.** `WATCH`: no dawn. A quick typist could go on for an hour, since the widened light holds creatures still and the load is capped; so past the eighth wave the light draws in (`dim`, `least`) and kindle can be taken three times. At 1.6 of the pace it now ends in 20 to 27 minutes.
- **The page.** `games/fire.js`: `plan`, the seeded picker, `nowOf` (the date under Tonight), `skipBoard` and `notCounted` (Tonight counts once a day on a device, key `gt:fire-tonight`). `games/shell.js` gained `keepsMode` (the start screen opens on the way last played, `preferences.gameMode`) and `nowOf`.
- **The boards.** `fire-tonight` (day, one ticket a day) and `fire-watch` (week) in `games/game-boards.js`, held to bounds: 90 a right key and 1,000 an Elder, with `bonusEvery` for the watch (`games/game-check.js`). No migration was needed; 0127 was not used. A round played again from its keys is not built.
- **Gate.** Parts 13 (Node) and 14 (browser) in `scripts/check-keep-the-fire.mjs`. The service's tests: `workers/api/test/game-boards.test.ts`, "Keep the Fire's boards".
- **Not built, by decision put to the coordinator:** a choice of word list. Tonight must have one list; the watch uses the person's own. A chooser for the watch would come after, as practice that keeps no best.
- **Known and not mine:** `check-motion` part A fails on `pages/first-keys.css` in the train.

## After step 4: where it stands (December 24, 2026)

- `task/fire-tonight` was pushed at cd62c658c with `task/train-15` merged, for the coordinating session to number and join. On top of the step-4 commit it has the choice of words for the watch (`wordLists`, `listWords`, `preferences.fireWords`), a best for each list and language (`keyOf` in the shell), and the watch's board for the common English words only (`offBoard`).
- The replay is ruled out for now: see plans/keep-the-fire.md, "Measured, and decided". Do not move the round to fixed steps.
- The figure's pulling pose is on `task/figure-pull` (1647e4660).
- **The river and the snow** are on `task/fire-places` (28ec860c6, on top of `task/fire-tonight`): `PLACES` in `games/fire-stage.js`, chosen by `createWood(canvas, { place })`. Nothing in the game chooses a place yet. The owner plays them first on a private page whose source is `notes/boards/keep-the-fire-places/` (build: `node notes/boards/keep-the-fire-places/build.mjs <the checkout of task/fire-places>`; the built `play.js` is not committed). The page: https://claude.ai/artifact/JDHYDndK32eiwUPwtYg27f
- Still to do when the owner has seen the places: how a place is chosen in the game (a third row of picture keys would raise the page's ceilings again; the plan's road of fires is the other way), the clearing's picture checked to be unchanged by pixel, the gate's part for places, and the flash count for the snowfall.

## The places, brought to a release (December 24, 2026)

- The owner said yes to the river and the snow. The release branch is `task/fire-places-2` (bc6bb3cfb), built from `task/train-16` with my own commits and the start-screen block (`games/folds.js` and its styles) copied word for word from the Typing Race session's branch; the coordinating session joins it after the race and golf, and if the copies differ the race's stands. `task/fire-places` is the older branch and is not the one to join.
- The fire and the place are two pictures on the start screen (`looksChoice` in `games/fire.js`; `preferences.firePlace`); the seven pictures are drawn by `scripts/draw-fire-pictures.mjs`. Tonight is always in the clearing.
- Flashes: counted on the private page (96 cases) and on the game's own page (8 cases): two a second at worst. The page's own counter is in `notes/boards/keep-the-fire-places/src/play.js`.
- A slowed phone, one page alone, at 390 px with the processor slowed four times, wave 6 of a watch: the round's own work is 2.1 to 2.5 ms a frame at the middle and 3.5 (clearing) to 4.6 ms (river, snow) at the 95th percentile; one frame in ten to twenty comes late. The kept picture takes 0.24 s to paint in the snow, 0.33 s in the clearing and 0.64 s at the river, once at the start. Slowed six times, my typist lost the night before anything could be measured.
- The next place is sketched in plans/keep-the-fire.md, section 31h: the ridge. Nothing of it is built.

## The summit, and the kept picture in pieces (December 24, 2026)

- `task/fire-places-2` ends at b4b4a895e: the river's banks as shapes, and the kept picture painted once and in pieces while a round loads (`prepare` in `games/fire-stage.js`; `fire.js` measures its own stage, since the shell measures it before it is the fire's and as wide as the page, which had the picture painted twice).
- **The summit** is `task/fire-summit` at ed2ebaedb, one commit on that. The owner: "yes, make the summit the fourth place". `PLACES.summit`: `summitGround` (cracks), `summitSky` (the drop, the lip, the far ranges), `paintClouds` (two layers, moved by `element.animate`, clipped by a polygon, none with motion reduced), hours (`duskEl`, a second kept picture; `hourIs`), `coat`, and two gusts in `games/fire-sounds.js`. The stage tells of its layers in `layers`, for the scripts that put a frame together.
- Figures: the game's gate 116 of 116. Flashes: one a second at worst on the private page (112 windows), two a second once on the game's own page (18 windows, 390, 768 and 1440 px). Slowed four times at 390 px: its own work 2.2 ms a frame at the middle and 3.7 at the 95th percentile, as the river's; its first picture 0.12 to 0.14 s where the river's is 0.21. The day's-end picture is taken off the page once it has faded: left on, nearly clear, it cost frames.
- The private page plays all four: https://claude.ai/artifact/JDHYDndK32eiwUPwtYg27f. `task/fire-ridge` holds the first sketch and is superseded.
- Not mine, and failing on the train as I last built it: calm on /changelog/ (height for its words), and changelog until the entries are numbered.

## Next: games with several people (set December 25, 2026)

- Releases 919 (the river and the snow) and 920 (the summit) are joined.
- The owner, on the order of games with several people: "yes, set that order and plan the golf match". The order: All Hands, Keep the Fire, Fireworks, Skyline Guard, then a golf match. `plans/games-together.md` is on `task/train-17` with that order at its top.
- This session's part, **not before December 26, 2026, 3:00 UTC**: the base first, T3, T1 and T4, each its own small release on the live main; agree the shape of `replay(seed, seat, keys)` with the crew game's session (session_019d7yR1BG7WPsvduhSQrxUt) before writing it; then F1, one fire side by side. The seven open decisions in section 9 of that plan stand as recommended, by the coordinating session's decision in the owner's place. F2 (Fireworks) and F3 (Guard) go to other sessions on this base, so T1's exports and `together/parts.js` are written for others to use.
- Friends, links and camps first; T2 stays unbuilt; a child's place has none of it. Art and sound at the standard the owner set for the game alone. Each release's branch goes to the coordinating session with its measured figures.
- A message to this session is set for December 26, 03:05 UTC, to begin.

## Owed to other sessions, after step 4

`lib/og/figure.js`: a pulling pose from the side (`pose: "pull"`, a `lean` in degrees, points for hands and feet) and a side body in each character's own fur, for Tug of War. The bout session's own drawing is in `art/bout/tug-stage.js`, `puller()`; take its proportions.

## How to time a stage (noted December 26, 2026)

A correction from the word games' session, sent on by the coordinating session, for any later work on sharpness or speed:

- A key every 110 ms exactly can fall in step with a stage that draws in turns, and then a slower stage reads as a quicker one. Use uneven gaps of 70 to 190 ms, with the same gaps and the same words for the old and the new in each round, and slow the machine before the page loads.
- On a slow device many layers over one another cost more than one sheet. Keep many layers for quick devices, and give a slow one a single sheet at 1.5 in fewer frames. The slow state is counted for flashes as well.

My earlier first-key figures (the summit against the river) used even gaps, so read them as rough.

## Games with several people: the base, and one fire side by side (December 26, 2026)

The work began at 03:05 UTC, as the coordinating session set. All of it is on `task/train-23` or stacked on it. Nothing here was pushed to main, and nothing was deployed.

| Part | Branch | State |
|---|---|---|
| T3, a round's limits by game | `task/together-limits` (b3a99dc39) | taken into train-23 |
| T4, the one end card | `task/together-card` (f08fbf391) | sent, gates clean in both builds |
| T1, the round's proof | `task/together-proof` (73fe04223), on T4 | sent, gates clean in both builds |
| F1, Keep the Fire with friends | `task/fire-together`, on T1 | built, its gates running |

What a later session must know:

- **The proof is `replay(round, seat, log)`**, not `replay(seed, seat, keys)`: with a shared place one seat cannot be played again without what the others took. Boss raid and Tug of War have no proof (the coordinating session's decision, in the owner's place). The crew game's session agreed the shape and builds on it; it also asked for the `did` message, which the room sends to every seat with its own time.
- **The rooms gate was not run by this session.** It starts the account service with `wrangler dev`, and this session was told not to run wrangler. The coordinating session's release run covers it. One line of that gate changed with F1 (the games are a list that opens).
- **The together gate's frame-time check is fragile under load.** It failed twice with other browser gates beside it and passed alone each time. The fire's two rounds in that gate now run after the others and one at a time.
- **F1 as built** is in `games/fire-room-rules.js` (rules, shared by room, browser and tests), `together/fire.js` (the seat), and a `seat` argument to `games/fire.js`. Decisions made here, each sent to the coordinating session to overrule: no cards, gnats or Elder in the first release; no proof for the fire yet, since the room knows no words; two set phrases, not four.
- **Balance** was set with a scripted party in the scratchpad (not yet a gate): two at their own paces see dawn in 85 to 88 nights of 100. A night turns sharply on speed: at 95 hundredths of the pace, 8 to 65. No person has played it.
- **Not verified:** two real browsers in one room of the fire; anything on a real phone; whether four quick people crowd the wood too much (with four, more creatures pass through the light than there are first letters, so two words may begin alike, and a key takes the seat's own first).

F1 is pushed: `task/fire-together` at 9adeaa60a, on T1. Its private page, with pictures, is https://claude.ai/artifact/45KhHMCp6RLzsGk1wSswFE (slug `18e5e976-7bad-41b7-aff4-f03219701d71`, source in `notes/boards/games-together/`). The party's balance is part 16 of `keep-the-fire`.

## After the first review of F1 (December 26, 2026, later the same day)

The coordinating session's messages reached this session an hour or more late, twice; read the queue before reporting anything as final.

- `task/fire-together` is on `task/train-24` (6aedbb37e) at 8d79909f2 or later. T4 and T1 are in the train.
- "Do not run wrangler" meant against the platform. The local test service is allowed, so the rooms gate is this session's to run. It has section J now (a whole night between two browsers), `ROOMS_ONLY=fire` and `ROOMS_ONLY=raid` to run a part alone, and five rounds a day for its service.
- Rules added at the coordinating session's word, in the owner's place: no one side can cost more than half the logs (`mostLost`); a person with nothing begun or done for 20 seconds while a word of theirs is in the light counts as away (`AWAY_MS`); four seats stand, since one key in 227 (later 369) goes astray against a bar of one in 50.
- The loads were solved again with a typist whose keys come at uneven gaps. The even typist had made a night about a tenth too hard. The gate's part 16 uses the uneven typist.
- Mends from the review of the pictures: one measure for the ring (`REACH`), no word twice in the wood nor one that begins another, the list of games marks the chosen one, a begun word shown plainly. Only that a word was begun is known, not its letters; the coordinating session was asked whether to send the letters.
- **Next release, asked for and drawn, not built:** the friends themselves at the fire. `task/fire-friends` holds the stage's part (`keepers`, `look`, a third argument to `scatter`). The drawings are at https://claude.ai/artifact/WxdZ2YPhBcoyBC122SqyfT (source `notes/boards/fire-friends/`). Wait for the coordinating session's word on the drawings before wiring pictures and what friends wear.
- The container's disk filled once during a build. Old worktrees were removed; `tf` (the fire) and `tk` (the friends) remain in the scratchpad.

## The friends at the fire, and the cards between waves (December 26, 2026, afternoon)

- **The friends at the fire are release 1055**, joined to `task/train-24`. Each seat's character sits by the fire. A person's own body is held back by one line, `const BODIES = false;` in `games/fire.js`, until the gorilla-body session draws the side view; `plans/gorilla-body.md` says the side view turns it on for the seats and the player at once. The room's `look` message is that session's, not this one's.
- **The together gate reads the room's net in Node.** That module now reaches the flags file, which lives in `lib/og` and is served at another address. The train loads the look's memory in a page only, so the gate is sound; a resolve hook in the gate remains and does no harm.
- **Eight gates from the train's head** (9497a268c), both builds: all passed but `calm` without accounts, on `/welcome/` (85 words against 83, and 118 against 116). That is the welcome page's, and the coordinating session was told.
- **The cards between waves** are built on `task/fire-cards` (79762e72e, on train-24), with a `release: tba` entry. The coordinating session decided, in the owner's place: the same three cards for every seat, one each, ten seconds, cards below the ring on a wide screen. Board: `notes/boards/fire-cards/`, private page https://claude.ai/artifact/1NyJRuAgPZpF872AbTrKNh (slug `031150ca-7282-43a1-9795-08dfb74bf4ba`).
- **The cards are gentle on purpose.** With the game alone's strengths a party that took them saw dawn every night. They are worth about a twentieth of a person's speed: kindle puts one log back, ember is every 24th word and once for each person. The loads were solved both ways; the figures are in `CHANGELOG.md` on that branch and in `keep-the-fire`, part 16. The solver is `play/solve4.mjs` in this session's scratchpad, with `play/rules-tune3.mjs` (the rules with their strengths read from `globalThis.__fx`); both are lost when the container is.
- **Not done as asked, and said so:** the letters of a card somebody is typing are not shown to the others, since the letters of a begun word are not sent.
- **How pictures of a rest were taken:** `SHOTS=<dir> ROOMS_ONLY=fire` on the rooms gate keeps `14-fire-rest-*.png` from both browsers. A phone with its keyboard up was had by setting the phone's height to 480 in the gate for one run.
- **A built site can take a changed module without a build:** copy it over the built one with the build's `?v=` on its imports. A change to the rules must not be made while the rooms gate runs, since the local service reloads on it.
- **Still to come, in the plan's order:** the gnats and the Elder with sweep and split, focus, and the proof; a picture of four at a real rest; the one-keeper timing on a slowed phone once `task/quiet-frames` is on the train.
