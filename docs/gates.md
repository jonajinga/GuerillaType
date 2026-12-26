# Gates

A gate is a script that checks one thing about the project and exits with a code. Gates are how a change proves it broke nothing. There are over three hundred, in `scripts/check-*.mjs`. Most have an npm script named for them: `check-voice.mjs` is `npm run voice`. A few have a different npm name, so look in `package.json` if `npm run <name>` is not found.

## Two kinds

- **Node-only.** They read files in the repository, and sometimes the built site in `_site/`. They need no browser. `npm test` runs eight of them: `licenses`, `lockfile`, `rules`, `accounts-api`, `public-clean`, `voice`, `changelog` and `anchors` (`scripts/test.mjs`). Build first (`GT_SMALL=1 npm run build`) so they read the built pages too.
- **Browser.** They open the site in Chromium through Playwright, by way of `scripts/lib/gate-browser.mjs`, and check what a visitor sees. They need a built site being served and a Chromium. Install one with `npx playwright install chromium`.

Some gates are both: their file checks run always, and their browser half runs only when `BASE_URL` is set.

## Running one

```sh
OG_SKIP=1 npm run build
npm run serve                                 # http://127.0.0.1:8765
BASE_URL=http://127.0.0.1:8765 npm run voice
```

- `BASE_URL` is the address of the served build. A gate that serves `_site` itself takes its port from `PORT`.
- `GT_CHROMIUM_PATH` names a Chromium to use when Playwright's own does not fit the machine (`scripts/lib/gate-browser.mjs` reads it).
- The browser answers the analytics script and the optional fonts with an empty reply, so a busy remote host cannot fail a console check. A few gates need the real internet (`look` loads the optional typing fonts) and say so when they cannot run.
- A gate for a page that exists only with accounts needs a build made with `GT_ACCOUNTS=1`, and often starts the Worker locally.

## `release-check` chooses

`scripts/release-check.mjs` builds the site twice, once with accounts off and once on (the second in a copy of the tree under `.cache/`), serves both, and runs gates side by side. It logs each gate to `.cache/release-check/logs/`. Read the comment at the top of the file for the full account.

- `npm run release-check -- --list` prints the gates a run would take, and why.
- `--only=a,b` runs the named gates.
- `--changed` runs the gates for the files that differ from `origin/main`, plus a core set (`CORE` in the file). It is the right run for a pull request, and the Changed check runs it on every pull request (`.github/workflows/checks.yml`). The Nightly run (`.github/workflows/nightly.yml`) runs the whole release run on main once a night. `--changed=HEAD~3` compares against another ref.
- With neither, it is the release run: every gate. That is for changes that reach every page, such as a layout or the engine.
- A gate that fails is run once more, alone. If it then passes, it is reported as flaky. A gate that fails twice fails the run. `typing-perf`, `quarters-perf`, `games-frames`, `games-sharp`, `game-music`, `game-music-keys`, `race-road`, `golf-links`, `sky-stage`, and `crew` run alone because they time keystrokes and frames. Inside `typing-perf`, a case over its limit is run twice more and judged by the middle of the three, all printed; a line at the end counts such cases, and more than five fail the gate (`scripts/lib/second-look.mjs`).
- `games-sharp` holds every game to the sharpness of the screen, on a phone at three pixels to the point and on a computer at two: as a round begins, in a slow spell, and after it. A stage marks each canvas with `data-sharp` (the top of the file says how), `src/assets/js/games/scenery/sharp.js` keeps the rule, and `scripts/lib/games-sharp.json` lists the games still to come, a list that only shrinks. It runs alone.
- `sky-stage` reads the machine's own pace before and after each place it times (`scripts/lib/yardstick.mjs`), since a container's processor may run at two speeds: a fixed piece of drawing and a fixed piece of script, which belong to no page. Good figures pass at any pace. Poor ones fail when the machine is at the pace the limits were set on, and are **NOT JUDGED** when it is more than 1.3 times below it both before and after. That is never a pass: the gate ends with 75, `release-check` runs it once more, and what still cannot be judged is listed at the end as owed. `GT_SLOW=2` slows both, to prove it. `npm run yardstick` holds the rules, and any gate that times things can use the same file.
- `punctuation-storm`, `ciphers`, `games` (its frames part), and `boss` judge their timings the same way. The first three share one measure of how soon a key is seen (`lateness` in `scripts/lib/stage-flash.mjs`): the gaps between keys are uneven, and the processor is slowed before the page loads, as a slow phone is.
- `game-typing` makes the same slip in every game, with real keys: Backspace after a wrong key takes out that key and no right letter, and the right key goes on. A new game in `scripts/check-games.mjs` fails it until it is added there. A capital is typed as a capital, on a keyboard and, at 393 px, on the site's own keyboard with its Shift.
- `crew-flash` counts All Hands at its fullest for flashes, the whole screen, every frame, by the counter the fireworks use (`scripts/lib/flash.mjs`): 32 cases of width, typing speed, and theme, in the build with accounts off. It takes a long while.
- `game-music` holds the games' music by numbers (`src/assets/js/games/score/`): peaks, its loudness under each game's own keys, no clicks, silence before the first key and after the end, what it gives way to, and each game played to its win and its loss. `game-music-keys` is its timing part. `together-music` plays the games of the Play together page, with accounts on only.
- `chart` holds the chart of a run (`src/assets/js/viz/chart.js`), its Show list, and its table: every figure drawn against one worked out again, every key, nothing cut at 320 px, and no charting library asked for.
- `figure` holds the shared figure that games draw a person with (`lib/og/figure.js`): every character, view, pose, turn and crop gives a drawing, a box and its named points; every item a picture can wear is in every view; a flag keeps its hand; and no worn piece reaches outside the figure's box. It needs no served build.
- `body` holds a person's own body (`lib/og/body.js`, `body-record.js`, `body-figure.js`): its value reads and writes back the same; every build for every character gives a drawing, a box, and its named points; every thing a picture can wear is in the drawing; no worn piece reaches outside the box, in a browser; the mark is untouched; and each body is pinned in `scripts/lib/body-pins.json`, so none changes unless a commit says so.
- `body-worn` holds what is worn on a person's own body (`lib/og/body-figure.js`): each thing worn on the head, the face, the neck, the back, or as a flag stands 3 to 1 from the fur beside it along its edge, on the theme's ink, on the orangutan's hair, and on each coat, in both themes. It draws in a browser and needs no served build.
- `art-pins` pins every drawing of a person (`plans/avatar-engine.md`, phase 0): each head at the sizes the site draws, each thing worn alone on each of the six heads, looks of several things together, each rank's patch, a flag on its pole, the mascot's faces, and a banner. `scripts/lib/art-pins.json` holds a short hash of each, and a drawing changes only when a commit says so: `ART_PINS_WRITE=1 npm run art-pins` writes the list. Node alone.
- `person-look` holds a person's look as one value (`lib/og/look.js`), the one order of layers (`lib/og/layers.js`), and the one call that draws a look: the value reads and writes back the same and anything else reads as nothing; a body passes through whole; a drawing lays its layers down in the list's order; and on the picture, the body, and the figure the one call draws byte for byte what each drawing module draws by itself. Node alone.
- `definitions` holds the one format for what is drawn of a person (`lib/og/definition.js`): every head and every worn thing reads into a sound definition, from the catalog and from an item's own file alike; a definition spoiled in any one field is faulted; the colors a definition names are exactly the colors its drawing paints with; and a head's parts stand in its picture path for path. Node alone.
- `picture-address` holds a person's picture at an address of its own (`lib/og/u-picture.js`, `functions/u/`): the SVG is the site's own drawing to the byte, with what the public profile's answer says is worn; nobody is shown whom the public profile does not show; the tag follows the drawing; every worn thing's own file reads back as its record, in the source and as served; the Function runs here with stand-ins; and the account service carries nothing for it, with the Function's part under 40 KiB. Node alone.
- `head-pictures` holds each head as a picture file for a link's preview (`lib/og/head-picture.js`): a name for each of the 630, its id and a tag of its own drawing; a card of 1200 by 630 with no words that draws to a PNG; a public profile's preview naming the person's head only where the build says the heads are on the data host (`HEAD_PICTURES_ON` in `lib/data-origin.js`, and a data host named), and the site's card otherwise; no such file in the repository or the built site; and each head once more in each coat of a person's own character, 3,600 cards under names that carry the coat, drawn by the one call, and named in a preview only where the build says they are there (`HEAD_COATS_ON`). `npm run head-pictures-draw` draws them into the picture library's folder, and `r2-sync` sends them. Node alone.
- `palette` holds the rules of color as data (`lib/og/palette.js`): the least a color must stand from the ink beside it in both themes, the least it must stand from a coat's fur, and how near it may come to another color offered or to one kept for one use. The bandana's free palette keeps its rule; a color that breaks a rule is faulted with a sentence that says why; and the pairs of bandana and coat that run together today are a known list. Node alone.
- `dye` holds a color on a part (`lib/og/dye.js`): the list of colors is the free bandanas, the solid bandanas sold, and the colors of the shelf, each with what gives it; the parts that take color are the ones whose drawing names its cloth; a color moves the cloth's tones and nothing else; the one call draws the bandana, a hat's cloth, and a scarf in their colors, and a reader that does not know the entry draws the part's own; a list keeps one color for each part, only where the part is there and the color is free or held; and the picture at its address reads a color without asking for a file. Node alone.
- `badges` holds a badge for every achievement (`honors/badge-art.js`; `engine/achievement-families.js`, `badgeOf`): each achievement has a family, a grade from one to five by its place on its ladder, and a drawing; each family's emblem is its own icon and stands 3 to 1 or better on the brass; a badge is never drawn under 32 px and carries nothing a theme could change; in a browser, no two grades of one family and no two families at one grade draw alike at 48 or 32 px; and the pages draw it once on a ladder's card, in the check's place on a single's row, on the results card, and on a public profile. Node, and a browser for the comparison.
- `first-load` holds how much the typing page asks for before a person can type (`plans/front-page-speed.md`): a ceiling on its scripts, in files and KB (`scripts/lib/first-load.json`), which only goes down. On a slowed line and a slowed device it also types from the first words on, through the engine's start, and every key must count. It serves `_site` itself, over HTTP/2, and runs alone.
- `games-tiles` holds the games page's pictures and loops: each file's size, form, and name; no loop flashing more than twice in a second, read from the files; one loop at a time, asked for only as it is about to play; and none with motion off or the data saver on. `npm run games-tiles -- --files` reads the files alone and needs no build.
- `run-note` holds the note a person writes on a run (`src/assets/js/run-note-ui.js`): its states and its keys, its place in Stats, the export and the merge, and that no link, request, or summary carries a word of it.
- `play` holds Play (`plans/competing.md`, release 1): the first link of Compete's page and panel, where one press takes a person signed in and signed out, the kind it remembers, and the `P` key, which acts from a page with no test and from a results card and nowhere a key is typing. It needs no account service. The build without accounts holds none of it.
- `competition` holds a competition in one press (`plans/competing.md`, release 5) in a browser against the local service, with made-up people: Make a competition on Compete's page lands on its page with the link copied; the name, the texts and the time left; the maker's row with no place and "Not typed"; one black button, Start, then Next text on the run's card; a second person joining by the code typed into Have a code?; both in the standings; Leave; and a visitor's view. Accounts only.
- `live` and `live-2` are one gate in two halves, which run beside each other: `live` holds the source checks and the races of two, a guest, Say, watching, the replay and the video, and a group race; `live-2` holds what is raced against recordings (Make a race, the road, the open track, R, Race now signed out). Each signs its own two friends in on a local service of its own; `live-2` serves the built site itself on a free port with the service's address put to another (`scripts/lib/second-site.mjs`), so the two never want one port. `LIVE_PART=all npm run live` runs the whole as one.
- `welcome` holds the welcome (`/welcome/`, `plans/home-page.md`), built where nothing links to it: the page with scripts off, the first key, its budget on a slowed phone beside `/` and `/about/` in the same run, a key to the second frame after it, the result, its words, and its boxes; and the live village (`assets/js/pages/welcome-scene.js`): when it is up, a key while the rocket is in the air, no flashing, motion off, the pause button, no worker, and dusk on a dark page; and the three rooms (`assets/js/pages/welcome-rooms.js`): each opened, typed to its end, and left with nothing moving and no key lost, the book against the library's data, the keyboard at 390 px, the focus, and motion off; and the other three, Play a game, Race a friend (Type a story without accounts), and For a child: the same, with a rocket for each word and no more than two flashes in a second, both cars where they truly are, the story's picture against `story/shape.js` for each word, and nothing of theirs asked for before a door is pressed. `node scripts/make-welcome-stills.mjs` draws the four still pictures again.
- A long gate is kept in parts that run side by side: the results card in six (`scripts/lib/results-card/parts.mjs`) and the games in four, besides `games-frames` (`scripts/check-games.mjs`). The top of each file says which gate takes which part, and every one of them fails if a part is taken by none or by two. A new game is a new part: name it in one of the four.

`gatesFor(files)` picks gates for `--changed`: a changed `scripts/check-x.mjs` picks `x`; a whole-site input (`eleventy.config.js`, the layouts, `site.js`) picks every gate; `package.json` picks the gates whose commands changed. Any other file goes to `scripts/lib/pick-gates.mjs`, which picks each gate that names the file by its folder and name (`engine/metrics.js`), opens the page it builds, or imports it. So a gate says what it covers by naming the modules it reads by their path, and the pages it opens. If yours is about a file or a page that many gates use, such as `profiles.js` or the typing test, name it in the comment at the top: past a number, only that counts. `npm run gate-picker` holds the rules.
`--shard=2/3` runs the second of three shares of the gates chosen. The Changed check runs each share on its own machine.

## Lighthouse over HTTP/2

`check-lighthouse` has served the site over HTTP/2 since December 24, 2026, because the live host does. Over HTTP/1.1, as before, a browser asks for six files at a time, and the typing page has more than three hundred, so the check read a page as slower than a visitor's browser finds it. The change is one of measure and not a gain in speed. The bar stays at 95.

The same build with accounts off, on a phone, performance only. Each figure is the better of two runs where the first was under 95. The two rounds of each protocol were run by turns on one machine:

| Page | HTTP/2 | HTTP/1.1 |
|---|---|---|
| `/` | 80, 68 | 76, 68 |
| `/practice/` | 76, 74 | 76, 77 |
| `/practice/typing-golf/` | 99, 88 | 94, 97 |
| `/library/` | 81, 73 | 78, 76 |
| `/quotes/` | 91, 93 | 86, 85 |
| `/stats/` | 81, 75 | 77, 79 |
| `/about/` | 94, 89 | 87, 93 |

One build moves up to 12 points from round to round, which is more than the protocols differ by on any page but Quotes. On a computer every page read 95 to 100 under both. Best practices read 96 throughout, since that machine could not reach the analytics host and the browser logged it.

`LH_HTTP1=1 npm run lighthouse` measures the old way.

## Writing a gate

1. Make `scripts/check-<name>.mjs` and add `"<name>": "node scripts/check-<name>.mjs"` to `package.json`.
2. Start with a comment that says what the gate holds and why.
   Wait for the thing itself, never for a time: `readUntil`, `settled` and `engineReady` in `scripts/lib/settled.mjs`.
3. Print one line for each check, `PASS  <what is true>` or `FAIL  <what is wrong>`, with a short detail under a failure. See the `chk` helper at the top of `scripts/check-changelog.mjs` and `scripts/check-licenses.mjs`.
4. End with `N passed, M failed`, and exit 1 if any failed, else 0.
5. Make the failure say what to do next. Skip the browser half when `BASE_URL` is unset, and say so.
6. A gate that pins a sentence changes in the same commit as the sentence.

## When a gate fails

Read its last lines: they say what failed. Then decide:

- If your change broke it, fix your change.
- If it fails on a clean `main` too, say so in the pull request. A failure that disappears when the gate runs alone is load, not the site.
- Never weaken a gate to make it pass. If you think a gate is wrong, leave it as it is and say why in the pull request. The maintainer decides.
- If you could not run a gate (for example, one that needs the open internet), say that in the pull request. Do not call it passed.
