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

## Open

- The second pass, after December 26, 2026, 3:00 UTC (plan, section 11).
- Nobody has tried a sketch on a real phone, with a screen reader, or by hand.
- The cold readers were one small model for each sketch, shown pictures.
