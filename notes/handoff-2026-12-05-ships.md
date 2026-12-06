# Handoff, December 5, 2026: the shipping session

Where the work stands on the evening of December 5, 2026. It sits beside the Quarters session's `notes/handoff-2026-12-05.md`; read both. Kept out of the build. How sessions work: `notes/working-method.md`.

The owner is away until the morning of December 6 and accepted all recommendations in advance ("I will accept all of your recommendations going forward"). Choices made in their place are listed under "Decided while the owner was away".

## Live

Releases 278 to 287 are live (88f549331). The Quarters session shipped release 288, walls and floors, at the same time; this session's queue takes 289 to 298 (orders 317 to 326), and the Quarters session was asked to number from 299 (order 327).

## Ready to ship, in this order

1. **Releases 289 to 292** on `task/train-288`: names that fit their plates (289), Silver Blaze's race card (290), a personal best, plainly (291), plainer book pages (292). All their gates passed in both builds; the gates the merge of 288 touches are being run again.
2. **Release 293**, pictures for the myths, on `task/myth-pictures`. It has 136 pictures; "Sir Gawain's Marriage" goes without one.
3. **Releases 294 to 296**, the rest of the tidying wave, on `task/tidy-rest`.
4. **Release 297**, the gates that already failed on main, on `task/faults-296`.

## Unshipped work saved to branches

These were found uncommitted in old worktrees on December 5 and pushed so they are not lost. Each needs its checks before it ships.

- `task/boards-redesign`: the leaderboards and ranked runs redesigned (the owner's December 1 order).
- `task/service`: the Service board with its coin milestones.
- `task/tidy-283`: the Samuel Butlers told apart on the authors pages.
- `task/default-join`: joining a Default profile on sign-in. Its node gates pass; its browser gates are still to run (see the old handoff, line 290).

## Failing on main before the trains, to fix in one faults release

- mental-math: the card is too wide at 390 px.
- author-notes: no notes for Italo Svevo and Henry Wade.
- storage-migrations: the Standard card layout.
- support-copy: a quote id containing "supporters" trips the payment-word check.
- Gates that still pin whole-number speeds where the site shows two decimals: test-config, letters, periodic, families with accounts, custom-lesson-progress, dictionary-page and desk. Desk also flags pageMeta.json naming the desk.
- share-flow, menu-subtext (19 links where 18 are expected), course (lesson titles), share-local-png (the sample has no app-minted id), quarters (times out), dialogue (a random passage sometimes lacks quotation marks), quarters-items with accounts (the light and dark drawing check).
- combinations at 320 px: small loading shifts of the live keyboard.

## Decided while the owner was away

- **The phone header during a run** (train, commit 88f549331): the way back gives its name's room up again, so Pause never covers it; the mode label goes unseen at the first key where there is a way back.
- **Release 282's title** is "Whole words at every width", because "Nothing cut off" was already release 209's.
- **A loading shift at 1024 px** seen three times in the full train run did not occur in 120 runs alone, together or in its group. It is treated as a timing hiccup under load.
- **Book pages (292):** the edition's link sits in the source's i box, to stay within the details dialog's calm ceiling; popular passages read "Counted N times", since the service counts highlights and finished typing together; the book reader's size budget rose from 220 KB to 224 KB for the details table; the i boxes open over the details dialog and the picture viewer, as the owner asked.
- **Myth pictures:** the Gawain picture is held back because its source names no artist, date or origin. Classical nudes stay, by the owner's answer of December 5.

## Next, after the ships

- The four saved branches.
- The Quarters session raised the Depot's calm ceiling for walls and floors (0fa6b4bfa), against the rule that ceilings only go down. Raise it with the owner.
- The Depot cursor and the cursor style setting (TODO.md, "Three fixes from a personal best").
- Shelves phase 1, ranks phase 2, the compound's design board (plans/quarters.md).

## Boards for the owner

- The myth picture board, all 137, the newest 37 first, with loose fits marked (a private artifact; its link stays out of the repository).
- The progress page (a private artifact).
