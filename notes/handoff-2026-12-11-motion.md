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
