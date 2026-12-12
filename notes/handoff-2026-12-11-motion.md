# Handoff, December 11, 2026: motion

The owner asked on December 11, 2026 whether to bring the Motion library into the site for smooth transitions. This session planned it and built nothing on the site.

## State

- Branch `task/motion-plan`, from `origin/main` at release 407. It holds `plans/motion.md`, the prototypes in `notes/boards/motion/`, and this note. No file under `src/`, `scripts/` or `workers/` is changed.
- The board, a private page: https://claude.ai/artifact/4vacQvMRw9L2bGDoqqbbYN. Recordings of four options on the same screens at 390 and 1440 px in both themes, a live prototype of the tokens, the measurements, a page-change meter, the releases and the open questions.
- Waiting on the coordinating session: approval of the board, the answers to the plan's open questions, and how the meter is served at the top level of a tab for a real-device timing.

## The recommendation

The browser alone: CSS inside a page, the browser's cross-document View Transitions for page changes, no library. The reasons and every figure are in the plan, section 1.

## What a later session should know

- In this container a cross-document view transition at the top level of a tab holds the new page's first frame a constant 300 ms or so, whatever the page. Inside a frame it adds 17 ms. Do not read the container's figure as the site's cost; time it on a real phone before release 3.
- `check-typing-perf` failed three cases on unchanged main here (a quote with the on-screen keyboard on, p99 4.6 to 6.7 ms against 4). Treated as load, not proved.
- `check-cls`'s "the page of You is there" passes against `python3 -m http.server` on a directory listing, since `_site/you/` has no index file.
- The fonts' host and the browser makers' documentation are not reachable from this container, so Firefox's support for page-to-page transitions (reported in version 162) is not confirmed from its maker's notes.
- Nothing is built until the coordinating session says the board is approved. Then the releases in the plan's order, from `origin/main`, each with its What's new entry.

## Later the same day: release 431 is built, and the work stops there

The owner's answers are in plans/motion.md, at the top. The owner then asked, near the week's usage limit, that release 431 be finished and reported and the rest wait.

### Release 431, the Motion switch: `task/motion-switch`, ready for the coordinating session to ship

Numbers 431 and order 459 are placeholders. Not merged to main.

- What it is: Settings, Accessibility, Motion, on from the start. Off, it sets `data-motion="off"` on the root and `gt:motion` on the device, and stills everything the device's own setting stills. `util/motion.js` is the one place scripts ask. No motion is added.
- When a device asks for less motion, the switch shows off and cannot be pressed; why is its tooltip and its description, never a sentence on the page (the owner's rule of December 9).
- Gates, both builds, second run: settings-parity, anchors and screen-reader passed; cls, voice, public-clean, flash and modifiers passed in the first run and their files are unchanged since. `motion` passed 55 of 55 alone in each build. `calm` passes with the approved raise on `/settings/accessibility/` (plans/quiet.md records it).
- Not clean, and why: `changelog` fails only on "408 to 430 missing", the placeholder number. `typing-perf` failed 2 to 3 cases of a quote with the on-screen keyboard on, at a p99 of 4.2 to 5.1 ms against 4, as unchanged main does here (3 cases). `motion` failed one or two checks when run beside other gates (a 150 ms animation over before it was looked at; a 4 second wait) and passed alone: its timing is too tight under load and should be loosened.
- At ship: give the entry its number and order, let the build rewrite `workers/api/seeds/board-past-releases.sql`, and by the standing rule a change to the layout's head wants the whole release run.

### The mistake at the host

With the owner's leave to work in the hosting account, a command meant to make a small project for the meter was run from `workers/api`. The tool turned it into a deploy of the account service under a new name, with the live database, the hourly job and the address api.guerillatype.com, which it took from the real service for 42 seconds (08:20:41 to 08:21:23 UTC). The address was put back and the copy deleted; the real service was never redeployed; the owner confirmed sign-in works. No session is to change anything at the host for this work, and that tool is never run from `workers/api` for anything but that service.

### Not begun

Release 2 (one feel, the spring) and release 3 (the page change, which waits on a reading from a real phone). See plans/motion.md, "Where the work stopped".

## December 12, 2026

- The switch shipped (built as 431; the coordinating session numbers releases at ship).
- Release 2, one feel: `task/motion-feel` at `684ace19`, accepted by the coordinating session, to ship after two releases ahead of it. Gates: motion 66 of 66 in both builds; picture-menu, search and tooltips pass. The picture menu's gate now pins 350 ms to open and 130 ms to close. The search box lost its scale on entry, because the gate caught a one-pixel change in height.
- Release 3, the page change: `task/motion-page` at `627a5a2d`, stacked on release 2, reported ready. The owner decided on December 12 to ship it without a phone reading and test it live. Gates: motion 92 of 92 in both builds with part C run in a browser; swipe 73 of 73.
- Learned in release 3: while a cross-fade plays, the browser sends every touch to the root. A page turned by a swipe therefore has no fade. A tap made during the 180 ms of the fade ends it and is not taken; forwarding that tap is possible and was not built.
- Not measured on a real device: the first-frame cost, 295 ms added in this container. Part C7 of the gate prints it and judges it only when `MOTION_PAGE_ALLOWANCE_MS` is set.
- Failing on main as well on December 12, not from this work: contents (/stats/#lesson-trends-svg), quarters (a timeout at the Depot's buy button), calm (/changelog/ at 1440), and the known typing-perf cases.
- Not begun: release 4 of the plan, and the note in TODO.md about the count-up animation.
