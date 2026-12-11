# The motion board's prototypes (December 11, 2026)

Kept out of the build. These are the files behind plans/motion.md and its board.

- `shared.css`, `a.css`, `b.css`, `c.css`, `c.js`: the three options, each added to the built site and never to `src/`. Option C also needs the library's small build with springs, bundled from its package at version 15.0.2 and exposed as `window.a = [animate, spring, stagger]` in a file named `motion.js` beside these; it is not kept here.
- `lib.mjs`: adds an option to a browser context by appending its stylesheet to `global.css` as it is served.
- `record.mjs`: records the four scenes for each option at 390 and 1440 px in both themes.
- `measure.mjs`: times a page change for each option, at normal speed and with the CPU four times slower. `measure-2026-12-11.txt` holds the run the plan quotes.
- `serve.mjs`: serves `_site` with an option's stylesheet appended, so the site's own gates can run against it (`PORT=8766 CSS=shared.css,b.css node serve.mjs`).
- `meter/`: the page-change meter. Two pairs of small pages change into each other, with and without the browser's transition, and show the median time to the first frame. It must be opened as a page of its own, not in a frame, to time what a visitor would get.

Each needs a built site served on port 8765 and `GT_CHROMIUM_PATH` set as notes/working-method.md says.
