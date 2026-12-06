# Handoff, December 5, 2026: the shipping session

Where the work stands on the evening of December 5, 2026. It sits beside the Quarters session's `notes/handoff-2026-12-05.md`; read both. Kept out of the build. How sessions work: `notes/working-method.md`.

The owner is away until the morning of December 6 and accepted all recommendations in advance ("I will accept all of your recommendations going forward"). Choices made in their place are listed under "Decided while the owner was away".

## Live

Releases through 310 are live (78f44ba5b, December 6, morning). 288 and 299 to 304 and 306 to 308 are the Quarters session's; 289 to 298, 305, 309 and 310 are this session's. 309 is whole quotes on author pages and a book page that holds still while it loads; 310 is the boards redesign (your place first, Change board in a sheet, Ranked runs as a compact list).

## Ready to ship

1. **311, Service** (`task/service-2`, /home/user/gt-service): the effort board, coin milestones, one count of time typed. Migration `0080_service.sql`; the Worker deploys and applies it on push. Merged with 310; the picker opens Service's own page when chosen (294f61ecf), since 310's picker had no place for a kind with no boards of its own. Gates in both builds; leaderboards-hub rerun after the fix.

## In progress (numbered at ship time)

- `task/pb-fixes` (/home/user/gt-pb-fixes, an agent): TODO.md "three fixes from a personal best": the label on its own line, the Depot cursor and the Settings cursor style as one choice, the Depot celebration no longer cut off by fireworks.
- `task/kept-rank` (/home/user/gt-kept-rank, an agent): plans/ranks-and-honors.md phase 2, the kept rank, migration `0081_kept_rank.sql` (the number agreed with the Quarters session).
- `task/replay-match` (/home/user/gt-replay, an agent): the owner's report, relayed by the Quarters session: a board replay showed 99% against the card's 100%, still read "Matches the shared numbers" (a point's tolerance), its chart marked two errors its character line did not count, and 83.76 against 83.77 wpm. One computation for all four, and "Matches" only when exact.
- The Quarters session ships K2 as 312 unless one of these lands first; K2 touches the results card and Settings, Keyboard, as pb-fixes does, so the second to ship merges the first.

## Decided while the owner was away

- **The phone header during a run** (train, commit 88f549331): the way back gives its name's room up again, so Pause never covers it; the mode label goes unseen at the first key where there is a way back.
- **Release 282's title** is "Whole words at every width", because "Nothing cut off" was already release 209's.
- **A loading shift at 1024 px** seen three times in the full train run did not occur in 120 runs alone, together or in its group. It is treated as a timing hiccup under load.
- **Book pages (292):** the edition's link sits in the source's i box, to stay within the details dialog's calm ceiling; popular passages read "Counted N times", since the service counts highlights and finished typing together; the book reader's size budget rose from 220 KB to 224 KB for the details table; the i boxes open over the details dialog and the picture viewer, as the owner asked.
- **Myth pictures:** the Gawain picture is held back because its source names no artist, date or origin. Classical nudes stay, by the owner's answer of December 5.

## Next, after the ships

- The four saved branches.
- Service's follow-ups: a shared race begun again or left reports nothing; the dispatcher's time is not in Stats' daily totals; the shared-race result card lacks the milestone line.
- Sweeps 2, 6 and 7; the page-weight plan; the Bierce chapter table.
- The Quarters session raised the Depot's calm ceiling for walls and floors (0fa6b4bfa), against the rule that ceilings only go down. Raise it with the owner.
- The compound's design board (plans/quarters.md). The shelves stay with the Quarters session (QW3).

## Boards for the owner

- The myth picture board, all 137, the newest 37 first, with loose fits marked (a private artifact; its link stays out of the repository).
- The progress page (a private artifact).
- **The License page** went over its calm ceiling with release 293's myth pictures paragraph. The ceiling stayed (they only go down; the Quarters session had raised it on a branch and dropped that on request); the page was tightened in 297 instead, keeping every credit a license or a gate asks for.
- **The two Samuel Butlers** keep the year in their names wherever they are credited ("Samuel Butler (1612)"), since the year is what tells them apart.
