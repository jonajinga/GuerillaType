# Handoff: the home page, first pass (December 24, 2026)

Branch `task/home-page-plan`, from `task/train-16` at 8dfb7e03. The plan is `plans/home-page.md`. Nothing in `src/` is changed, no page is built, and nothing is linked.

## What is here

- **The plan:** the front page as it is, its measures and a budget, the research and its limits, three directions, the figures, what a cold reader made of each, a recommendation, and ten questions for the owner.
- **The boards:** `notes/boards/home-page/`. `index.html` is the board; `a.html`, `b.html`, and `c.html` are the sketches, each with a folder of its own; `kit.js` and `kit.css` are the small typing surface and look they share. The sketches are no part of the built site. `b/` and `c/` hold copies of the site's own scenery and picture-story modules, unchanged but for a comment naming the source.
- **The private page** is published from those files. The coordinating session holds its address.

## Recommended, and waiting on the owner

This session recommended A's first screen, with C's rooms and directory inside it, and B's art at the foot. The owner has since chosen B's first screen (below).

## The owner's word, December 25, 2026

"You can bend any rule needed to get the best home page possible". Recorded in the plan, section 10a, with what it settles (questions 5, 6, and 7, and B's three rules) and what I take it not to touch (the first key, flashing, sound, truth, money, names, copying, a child's place). The direction is still to be chosen.

## The owner's choice, December 25, 2026

Asked by the coordinating session whether to build on B's village with the best of the other two, on A, or on C, the owner said: "As you recommend". So the second pass builds B's village as the first screen, A's pictured doors, C's rooms and directory, and the quiet test for a returning person (plan, section 10b, with the four things the village must prove).

## The open questions, December 25, 2026

The owner: "Go with the recommended answers on the open questions". All ten are now answered (plan, sections 10a to 10c). The one thing that still needs a person is the research: this container cannot open the first pages.

## The second pass, December 25, 2026

The owner: "Start the second pass now". Done that day (plan, section 11).

- **The page:** `notes/boards/home-page/w.html` and `w/`. The village first, the first letter as a raised key, six doors that open rooms in place, the shelf, the directory, the camp, and its states (returning, a child's place, accounts off, motion off, a newcomer line, "For a class"). The village is painted in a worker (`w/scene-worker.js` or its like; see `w/page.js`).
- **Measured on the sketch:** a key to the second frame on the slowed phone with the rocket flying, 12 ms at the median and 31 at the worst; layout shift 0.0004; the text painted before the village's scripts are asked for.
- **Read by:** two more cold readers and one keyboard and screen-reader check by script; their findings are mended on the sketch.
- **Research:** eight allowed hosts; four opened well enough to judge, three refused or were shut, one was blank without a host we may not reach.
- **The releases:** W1 to W8 and the change, plan section 11.6.
- **For the owner:** questions 11 (the campaign's banner below the text on the welcome) and 12 (a line for a newcomer, now seen on a board).
- **Not proven:** the built page's weight, a browser with no worker, the small typing surface against the engine's figures, a real phone, and a real screen reader.

## Learned

- This container's network let one of sixteen researched first pages open. The rest rests on articles. The second pass needs a machine that can reach them.
- `/` draws no footer today (`footer.site-footer` is hidden there and the page does not scroll).
- The page's title and description come from `src/_data/pageMeta.json`, not from `src/index.njk`.
- The local server does not compress, and a slowed phone's first paint reads 4.3 s there against 1.1 s compressed. Measure through a server that compresses.
- `src/assets/img/mark/mark.svg` does not load as an `<img>`: a comment in it holds two hyphens together (`--ink`). It is drawn inline on the site, so nothing shows the fault today. The mend belongs in `scripts/gen-mark.mjs`.
- A sketch builder working from the Fireworks scenery found that the engine cannot light windows one at a time; the sketch lays a lit painting over a dark one.

## Building, December 25, 2026

The owner said to build. The welcome stands at `/welcome/`, linked from nowhere and kept from search; the front page is unchanged. The work is on `task/welcome`, in whole releases W1 to W8 (plan, 11.6), and the plan's section 12 holds each one as built.

- **W1:** the first screen and a line that types at once. Live.
- **W2:** the village wakes as the line is typed. Joined to the release branch.
- **W3:** Learn the keys, Get faster, Read a book. Joined to the release branch.
- **W4:** Play a game, Race a friend (Type a story without accounts), For a child. On `task/welcome`, with the key check mended; told to the coordinating session.
- **W5:** the lower page: a shelf of twelve books, every place by name, For parents and For teachers. On `task/welcome`.
- **W6:** a line of the first screen is kept as a run, judged by the engine's own code, and counted toward time, the day, and Service, and toward no average, rank, mission, or best. On `task/welcome`, with the release branch merged.
- **Next:** W7, then W8 in the plan's order. Each other season's place is shown to the owner before it is built. The banner's place is W8.
- **With the race's branch** (`task/game-line`, which conflicts with the train in two files of its own; wait until it is joined): when it is joined, drop the welcome's four lines in `games/course/road.js` and call `rivalHome()` and `arrive()` from `pages/welcome-race-worker.js`.
- **With the on-screen keyboard's branch:** agree how the welcome's line uses it without loading it before the first tap is answered.
- **Pictures for the owner:** `notes/boards/home-page/index.html`, published privately; W1 to W4 are at its head.

## Learned in the building

- A gate that types a key every 150 ms puts every key at one point of a 60 Hz frame. Pace timed keys unevenly (`timedKeys` in `scripts/check-welcome.mjs`).
- A background command here is stopped at about thirty minutes. The welcome's gate takes about fifteen minutes a build and runs alone, so run one build at a time.
- Joining the release branch or main always conflicts in `CHANGELOG.md`; keep both sides.
- A frame loop on the page's own thread costs a key its time on a slowed phone even when it draws nothing. Paint in a worker.

## Open

- Nobody has tried the built page on a real phone, in Safari or Firefox, or with a real screen reader.
