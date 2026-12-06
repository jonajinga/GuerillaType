# Handoff, December 5, 2026: the shipping session

Where the work stands on the evening of December 5, 2026. It sits beside the Quarters session's `notes/handoff-2026-12-05.md`; read both. Kept out of the build. How sessions work: `notes/working-method.md`.

The owner is away until the morning of December 6 and accepted all recommendations in advance ("I will accept all of your recommendations going forward"). Choices made in their place are listed under "Decided while the owner was away".

## Live

Releases through 313 are live (74d8aeb81, December 6, afternoon). 311 is this session's Service (migration 0080 applied 11:23 UTC); 312 (K2) and 313 (K3, the workbench) are the Quarters session's. Gate-only fixes on main today: profile-null's census (309's writers), share-copy's Privacy pin (310's "each request"), `.gitignore` ignores `_site` as a link (a gate run's link failed one Cloudflare build of 311).

## Ready or nearly (numbered at ship time, next is 314)

1. `task/pb-fixes` (/home/user/gt-pb-fixes): one cursor choice. A Depot cursor is a cursor style in Settings (no new key; `preferences.outfit` holds the worn cursor, `settings.caret` the shape; a shape takes the worn cursor off), and the Settings preview draws it. Merged with main; gating (scratchpad/tpb). Two of the owner's three personal-best fixes were already live in 291.
2. `task/kept-rank` (/home/user/gt-kept-rank): ranks phase 2. Earned over ten qualifying runs, never lost; the pace line; backfill from the highest level ever (device) and the best track level (server, which stores no peak); `PUT /me/rank` folds device and server; migration 0081; the Aurora follows kept Legend. Decided: a device's reported rank is believed, as a published level is.
3. `task/service-ends` (/home/user/gt-svc-ends): shared races begun again or left count once; dispatcher time in Stats; the race card's milestone line; a Service board row on Stats and the layout's way back on the board page (menu-coverage).
4. `task/no-chips` (/home/user/gt-nochips): apple rule C. Change board's What and Which are pop-up lists like Language; Service shows a link row instead of navigating on change; the who-sees lists lose their pills.
5. `task/replay-match` (/home/user/gt-replay): one count for card, replay, chart and character line; the card rounds accuracy down; the replay's clock reads the test's length (the owner's "31 seconds left"); old board links say they rounded up. Waiting on a one-sided speed allowance for words runs (below).

## For the owner

- **Words and quote runs end a moment after their last key.** The engine stops the clock after the last key is handled, so on a busy device the card's time is a few to tens of milliseconds longer than the keystrokes show. Recommended: end such a run at its last key (typing-engine.js `finish()`, `endTs = this._lastKeyAt` when the text was typed to the end). The session's safety check blocked the edit as a change to core counting, so it waits for your word; the replay accepts a card up to 250 ms slower meanwhile.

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
