# Handoff: Today's picks, T1 to T5 (December 12, 2026)

The plan is plans/todays-picks.md, approved by the owner as recommended that day. Its section 5 says what is built and where the build departs from the plan.

## State

- Five branches, each on the one before and each merged with main as it stood: `task/today-t1` (mend the page), `task/today-t2` (the set of six), `task/today-t3` (marks and the button), `task/today-t4` (days and sharing), `task/today-t5` (With everyone). None is on main. The coordinating session reviews and ships them.
- The What's new entries are placeholders, release-460.md to release-464.md with orders 488 to 492; the coordinator renumbers them. Until then `changelog` fails one check, the gap after the newest real release.
- T6 is held: themed days, friends who typed today, a row on the home page.

## Waiting on a decision

- **Never featured.** The deal gave December 12, 2026 a counting rhyme of 1884 whose last line holds a racial slur. The list was approved empty at first, so its one entry is a commit of its own on `task/today-t4` (and so on T5), to keep or to drop.
- **Calm raises.** Each is written with `CALM_RAISE` and recorded in plans/quiet.md with its measured numbers and its cause. T2 lowered Today below its old ceilings; T3, T4 and T5 raised it for the button and the count, the week, and With everyone.

## For whoever ships

- **T5 changes the account service** (`workers/api/src/social/daily-duel.ts`): the peek's answer gains `won`, `tie` and `none`. It is additive on both sides, needs no migration, and ships with the push to main as the service always does. Its own tests pass (22).
- `results-card` should be run on a faster machine for T3 and after: here it passed 514 checks and did not finish in 25 minutes.
- `typing-perf` is noise on the cloud container: the untouched main branch fails the same rows (a quote with the on-screen keyboard, one keydown of about 4 to 6 ms against a limit of 4) on one run of two.
- The day's data is now `/data/daily/<YYYY>-<MM>.json`, built from November 2026 to a year and two months past the day of the build. A site left unbuilt for longer than that would show the rows without their picks.

## Learned

- In the accounts copy, `release-check --no-build` keeps the old `scripts/`: copy them in before a rerun, as notes/working-method.md says.
- A gate that types runs (`results-card`) stalls when other gates run beside it here. Run it alone.
