# The engine

This page follows one keystroke, from the key to the result card. The code is plain ES modules in `src/assets/js/engine/`, with the typing test's page script in `src/assets/js/pages/practice-boot.js`. Each module opens with a comment that says what it is for. Read that first.

## From a key to a run

1. **Capture.** `input-capture.js` wraps one hidden `<input>`. It turns keydown and input events into clean calls (`onChar`, `onBackspace`, `onEnter`, `onEscape`). It handles composition (IME), blocks paste, ignores Ctrl and Meta chords, and treats soft keyboards that send no key name.
2. **The engine.** `typing-engine.js` (`TypingEngine`) takes those calls. Its constructor takes the page's elements, the mode, the rules (freedom to type past an error, stop on error, and so on) and callbacks. `start(target)` begins a run on a text. Each character is compared with the target. The engine keeps the cursor, the errors, the timer, and an append-only `keylog` of `[operation, milliseconds since the last key]` pairs. When the run ends (the bell, the last character, Escape), `finish()` calls `onFinish` with the numbers.
3. **The picture.** `renderer.js` draws the text and the cursor. The engine never touches the page's text itself.
4. **The numbers.** `metrics.js` holds the formulas. Speed counts whole words typed right: a word with a mistake left in earns nothing (`wordCredit`). `analyseRun(keylog, target)` reads a keylog back into speed, raw speed, accuracy and consistency, and it is the one walk that the results card, the replay and the server all use.
5. **The recorder.** The page's `handleFinish` in `pages/practice-boot.js` calls `recordSession` in `session-recorder.js`. That merges the run into the active profile: totals, daily buckets, per-key and per-pair figures, bests, missions and achievements. `test-rules.js` decides whether the run counts as a test and may set a personal best, and gives the reason when it may not. `run-counts.js` decides whether it counts at all. What only the end of a run needs is one part, `pages/practice-end.js`, asked for once the engine runs. A run that ends before it has come is kept in `tt:held-runs` (`held-runs.js`) and recorded once, by this page or the next (`held-settle.js`).
6. **The results.** `renderResults` in `practice-boot.js` draws the card from the recorder's answer.
7. **Storage.** The profile is written through `storage.js` and `profiles.js` (`architecture.md`).

The keylog is the record of a run. `src/assets/js/share/codec.js` turns it into bytes for a link or a replay, and it is the file that defines the markers (backspace, pause, end, skip).

## How a mode plugs in

There is no single mode registry. A mode is a name that several places know, so adding one means touching each:

- **Listing.** `src/_data/modeGroups.js` and `modeLists.js` put it on the Modes page. `src/_data/modes.js` holds the older time, words and quote settings.
- **Its text.** `buildText()` in `pages/practice-boot.js` makes the target for the chosen `state.mode`. A mode that is a family of texts usually has a data file and a loader in its own folder (`songs/`, `rhymes/`, `reader/`).
- **Its rules.** `plain-keys.js` (`LIBRARY_MODES`: whether a plain letter types an accented one) and `run-counts.js` (`WHOLE_TEXT_MODES`: a run that finishes the whole text counts at any length). `test-rules.js` says which modes are tests; most are practice.
- **Its page.** Endless runs and puzzles take over the typing area (`pages/endless-mode.js`, `pages/quiz-mode.js`). Their rules live in `sequences/` and `puzzles/`, not in the engine.
- **Its gate.** A mode has a gate that checks it, in `scripts/check-*.mjs` (`gates.md`).

## The verifier shared with the account service

A ranked run is checked by the server with the same code the browser uses. `workers/api` imports these by relative path, so the Worker bundles them:

- `engine/ranked.js`: what each board is, and the text a run types. The server makes the text from a seed in a signed ticket, and the browser makes it the same way. It must stay pure, with no DOM, no fetch, and no clock unless one is passed in.
- `engine/verify.js`: `verifyRun({ target, log, board })` reads the keylog back with `analyseRun`, and returns the numbers with a list of flags (too fast, too regular, not whole, accuracy under the floor). `POST /lb/submit` (`workers/api/src/lb/routes.ts`) uses it on every submission and refuses a run whose claimed numbers differ.
- `share/codec.js` (the keylog bytes), `engine/active-time.js`, `engine/rating.js` (the rating), and about seventy other modules the Worker imports from `src/assets/js/`. Search `workers/api/src` for `src/assets/js` to see them all.

`scripts/check-verify.mjs` drives the real engine over random ranked runs and requires `verifyRun` to agree with it. Change a shared module and run that gate, or an honest run may be refused.
