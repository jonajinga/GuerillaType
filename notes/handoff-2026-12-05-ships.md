# Handoff, December 5 and 6, 2026: the shipping session

Where the work stands on the evening of December 5, 2026. It sits beside the Quarters session's `notes/handoff-2026-12-05.md`; read both. Kept out of the build. How sessions work: `notes/working-method.md`.

The owner is away until the morning of December 6 and accepted all recommendations in advance ("I will accept all of your recommendations going forward"). Choices made in their place are listed under "Decided while the owner was away".

## Live

Releases through 318 are live (c13d57780, December 6, evening). This session's: 311 Service, 315 one cursor choice, 316 a rank you keep (migration 0081 applied 16:22 UTC; six accounts backfilled), 317 Service reaches every race and call (it also pins Workbench in menu-coverage's You rows, from 313). The Quarters session's: 312, 313, 314 (your keyboard's sound) and 318 (keyboard parts); its K6 (lights) takes the next free number after this session's, and each session tells the other before and after a push.

Cloudflare builds now and then stall right after cloning and are stopped at the time limit (about 34 minutes; a good build takes 5 to 9). It happened to 314, 315 and 316. Retrying the deployment through the Pages API (`deployments/<id>/retry`) has worked every time.

## Ready or nearly (numbered at ship time, next is 319)

1. `task/no-chips` (/home/user/gt-nochips): apple rule C. Change board's What, Which and Language are pop-up lists; Service shows a "Service board" row instead of navigating on change; the who-sees lists lose their pills. Merged with main through 317; gating (scratchpad/tnc).
2. `task/replay-match` (/home/user/gt-replay, 515efdd8a): one count for card, replay, chart and character line; the card rounds accuracy down; the replay's clock reads the test's length; a words or quote run typed to its end ends on its last key (typing-engine.js `finish()`, approved by the owner December 6; check-engine-math 2b). Its What's new file is still `release-314.md` and must be renumbered and merged with main.
3. `task/no-reload` (/home/user/gt-noreload, a2aad72c5): the owner's report of December 6, a test on the home page replaced by a new one on the first visit. pwa.js reloaded every page the new service worker took over, though after a deploy that page is already the new build. Now only a page of an older build reloads, and never during a test (it waits for the tab to be hidden). Gate: upgrade B, run with the live build 317 served locally as the old site, since the live site is out of reach from the container.
4. `task/service-shown` (/home/user/gt-svc-shown, agent building): the owner's request of December 6, service points where a person expects them: a line on the results card and at the end of games, races and calls; the You page and, with accounts, the public profile (with a setting to hide it); this week's points by the coins in the picture menu; and `<meta name="generator" content="Eleventy">` in every page's head (also the owner's request).

## For the owner

- Nothing waiting. The engine change to end a run at its last key was approved on December 6 and is in `task/replay-match`.
- The owner reported on December 6 that the home page did not load the keyboard and could not be typed in, just after 314 went live; it came right by itself within minutes and neither session could reproduce it on a fresh or a primed profile. If it returns, the browser console's first error is what is needed.

## Decided while the owner was away

- **The phone header during a run** (train, commit 88f549331): the way back gives its name's room up again, so Pause never covers it; the mode label goes unseen at the first key where there is a way back.
- **Release 282's title** is "Whole words at every width", because "Nothing cut off" was already release 209's.
- **A loading shift at 1024 px** seen three times in the full train run did not occur in 120 runs alone, together or in its group. It is treated as a timing hiccup under load.
- **Book pages (292):** the edition's link sits in the source's i box, to stay within the details dialog's calm ceiling; popular passages read "Counted N times", since the service counts highlights and finished typing together; the book reader's size budget rose from 220 KB to 224 KB for the details table; the i boxes open over the details dialog and the picture viewer, as the owner asked.
- **Myth pictures:** the Gawain picture is held back because its source names no artist, date or origin. Classical nudes stay, by the owner's answer of December 5.

## Next, after the ships

- The four saved branches.
- Sweeps 2, 6 and 7; the page-weight plan; the Bierce chapter table.
- The Quarters session raised the Depot's calm ceiling for walls and floors (0fa6b4bfa), against the rule that ceilings only go down. Raise it with the owner.
- The compound's design board (plans/quarters.md). The shelves stay with the Quarters session (QW3).

## Boards for the owner

- The myth picture board, all 137, the newest 37 first, with loose fits marked (a private artifact; its link stays out of the repository).
- The progress page (a private artifact).
- **The License page** went over its calm ceiling with release 293's myth pictures paragraph. The ceiling stayed (they only go down; the Quarters session had raised it on a branch and dropped that on request); the page was tightened in 297 instead, keeping every credit a license or a gate asks for.
- **The two Samuel Butlers** keep the year in their names wherever they are credited ("Samuel Butler (1612)"), since the year is what tells them apart.
