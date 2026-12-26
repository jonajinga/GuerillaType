# Handoff: All Hands, December 26, 2026

Read `plans/crew-game.md`, section 16, first: it says what is live, what is on trial, and what is next. This note is the short of it and the working facts.

## Where things are

- **Live:** All Hands, release 933, with the phone mends 957, 963, 965, and 969. Its gate is `npm run crew`; `PARTS=9,9b,9c,9d` runs the browser's parts by name; `crew-flash` counts flashes and is not in release-check (`KEYS=1` counts the phone with a keyboard up).
- **On trial:** picking a machine, on `task/crew-pick`, behind `?pick=letters` and `?pick=numbers`. Its check is `scripts/check-crew-pick.mjs`, which is not in release-check. The owner has a private page of it. It joins nothing until the owner says yes.
- **Next:** One at a time and the day's run (C2's first two), then C3, then the rest of C2.

## Working facts

- The coordinating session numbers and joins every release. Send it the commit, what a visitor sees, and what failed. Write a release as `release-tba-<name>.md` with a high `order`; it gives the number.
- Push to `task/crew-one` for releases and to `task/crew-pick` for the trial. Never to main, and no pull request.
- A gate run takes ten minutes or more. A background command is stopped at its limit, so run gates in small groups, and timing gates alone.
- The layout on a phone was mended three times before its structure was changed. Reserve no room for words that can grow: give a thing a fixed room and let what grows lie over the stage.
- A check that plays with the words chance deals will miss the worst case. Hold the gate to the worst words by name (9d).

## Not verified

No real phone, no real screen reader, and no listening test by this session. The owner played the game on a phone and reported the faults that 957 and 963 mend. The trial's tiles are not yet tried with a screen reader.
