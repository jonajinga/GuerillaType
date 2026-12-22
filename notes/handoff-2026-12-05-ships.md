# Handoff, December 5 and 6, 2026: the shipping session

Where the work stands on the evening of December 5, 2026. It sits beside the Quarters session's `notes/handoff-2026-12-05.md`; read both. Kept out of the build. How sessions work: `notes/working-method.md`.

The owner is away until the morning of December 6 and accepted all recommendations in advance ("I will accept all of your recommendations going forward"). Choices made in their place are listed under "Decided while the owner was away".

## Where it stands: December 22, 2026

- **Live:** everything to 609, on main at 3c39c1001 (deploy confirmed; migrations 0105 to 0108 applied). 587a to 609 shipped as one.
- **610, on task/ship-610:** the Test sheet's side margin on a phone, which 600 changed by mistake, and the guide's pictures of Facts and Word lists. It waits only on the Word lists picture, retaken after 606 made the Scrabble trainer shorter.
- **611, on task/build-time (the file limit session):** a faster cold build. The ship above took Cloudflare 24 minutes, since a change to every page misses the HTML cache; the limit is 20.
- **The evaluation and the introduction video** started on December 22, on the owner's word ("Yes begin fable evaluation"), without waiting for January. It reports findings and builds nothing until the owner approves. Its report is private and never goes in the repository.
- **Next:** the one history rewrite, once no session holds unmerged work and before any announcement. Rating part nine from January 1. More long-facts batches, each with a sample of 20 for the owner. Word lists beyond 603.
- **Waiting on the owner:** whether to delete old side branches; whether to load the board's past releases into the live database; the GitHub settings and the organization.
- **Known and small:** a text removed and a reload in the same instant can leave the browser's second copy unmarked (engine/custom-text.js, removeSaved, the write that is not waited for). results-card needs up to 60 minutes; it should be split. typing-perf's slowest one in a hundred runs slightly over 4 ms in containers on every version.

## Queued by the owner for after every tracked release (December 22, 2026)

Once every release now tracked has shipped (586, the images, Quarters, rating P2 to P8, polish S1 to S6, word lists P1 and P2, OS1 to OS8, question 8 and the badge), start one Fable session. The owner gave permission for this one in these words: "run a fable agent who will run teams of agents to conduct a full evaluation of this project". Its work:

1. A full evaluation, run through teams of agents, to make sure every part is world class and best in class: the rules, CLAUDE.md, the checks and gates, the UI and UX, the features, games, modes and settings. It writes findings and recommendations for the owner. It builds nothing without the owner's word.
2. An introduction video for new visitors. It walks through the site's features, and the owner can share it on social media to draw interest. It is drawn from the real site, holds no other site's name, and follows the voice rules.
3. An evaluation of the open-source and public-domain stance: CC0, no trademark claim, the data host, the history rewrite, and the move to an organization.

## Where it stands: December 8, 2026

- **Live:** 343, the results card's chart, Compared with you and Replay in their sections (a6c07f6ce).
- **Live:** 344, the service mark and the XP compass (d77bf87da). The Quarters session was told at once and ships 345 (order 373); this session's next is 346.
- **Live:** 345 (the Quarters session's Field outsides) and 346, earned tallies (9ddeea95b): the gorilla medal (depotArt.honor, held by check-service-mark), four totals that count up in Earned, time typed today on the face, no Time row in This run, no daily tile picture on the card, and two-decimal speeds in new records. The Quarters session has 347 (treehouse and houseboat outsides); this session's next is 348.
- **Live:** 347 and 348 (the Quarters session's outsides: Treehouse village and Houseboat; Mountain cabin and Desert outpost) and 349, the Pay book and the Service book (c3f84a01d): /you/pay/ and /you/service/, gate `books` in both builds, a run link /stats/?run=<id>, Depot gear links that open their shelf, and new stored times for missions, milestones and achievements, trade partners and each run's service points. With the owner's approval of December 8 ("Raise the limits"): calm ceilings for /menu/you/ and the picture menu rose to fit the book rows, and global.css's cap in check-theme-grid went from 44 to 45 KB (it stood at 44.3). The books board is a private artifact (link kept out of the repository). The numbers were swapped to keep order: the Quarters session shipped 348, the books took 349. The Quarters session has 350 next.
- **Next here:** missions on the card (board first), then achievement families and ribbons and medals, then live help, then the declutter.
- **Achievements mark:** the owner wants a custom mark in place of the stock award icon in the earned row. A board of five candidates is being drawn on art/honor-mark (worktree gt-art-honor): a medal with a star, with a G, with the gorilla face (the owner's request), a star medal, and a brass rosette, all from the honors board's medals (origin/art/ranks-board, art/ranks/board). It ships with the earned tallies.
- **For later (the owner, December 8):** take the daily run's tile picture (the white card of filled and hollow squares, `share/daily-picture.js`) off the results card altogether. While there: on the owner's screenshot the tile card read 82.20 wpm and the face 82.16 wpm for the same run; one run must show one speed everywhere (release 321's rule), so find which count the card uses.
- **Also for later, the same release (the owner, December 8):** remove the Time section from the card's This run section, and show "time typed today" on the face in smaller text under the run's own time figure. Check the results-card ceilings and gates that read the Time section.
- **The order of the work, as the owner set it on December 8:**
  1. The earned tallies (plans/earned-tallies.md) with the achievements mark.
  2. The Pay book and the Service book (board first).
  3. Missions on the card (plans/missions-on-card.md, board first).
  4. **Achievement families with ladders** (plans/achievements.md, phase 3), then **ribbons and medals** (plans/ranks-and-honors.md, phase 5), moved ahead of live help by the owner ("yes do that"). The earned row's medal can then open the families and the medals earned.
  5. Live help (plans/live-help.md, L1 to L5).
  6. The declutter with the tooltip rule (task/declutter-site, task/declutter-lib).

## Where it stands: December 8, 2026

The owner's card rules, December 9 (for every design from now on): a clean, less text-heavy design; never repeat a fact within a card or row; no status sentences where a mark says it (screen readers still hear the words); counts as "4/15"; names and labels on one line, shortened to fit at 390 px, never cut; detail in tooltips.

The owner, December 9: "Start the design board, don't wait to do things like that." Begin the next item in the owner's order as soon as one ships; boards and plans need no go-ahead, only the owner's approval before a build. Now: the achievement families board (plans/achievements.md, phase 3), drawn in /home/user/gt-missions on task/achievement-families. The owner asked the same for ribbons and the declutter: the ribbons and medals board is drawn in /home/user/gt-ribbons (task/ribbons-board), and the declutter audit and board (typing and You areas, with the tooltip rule) in /home/user/gt-declutter (task/declutter-board); the older site declutter draft stays on task/declutter-site in /home/user/gt-dc-site.

The owner resumed work on December 8 and asked that only the gates a change needs run, and a failed gate run once more alone, no more (passed to the Quarters session).

- **Live:** 344 the logbook and compass marks and the earned row; 346 the tallies (the gorilla medal as the achievements mark, two-decimal records, the 24 px medal row, coin reasons in a tooltip, the service row as all-time, this week, and the run's gain; the daily tile picture off the card and into the share sheet; no Time row in This run, with time typed today under the run's time); 349 the Pay book and the Service book (/you/pay/, /you/service/, gate `books`, and /stats/?run=<id>), with the owner's raise of the calm ceilings for the book rows and of theme-grid's global.css cap to 45 KB. The Quarters session's 345, 347 and 348 are live too.
- **Live December 9:** release 350 (order 378, af4e7ef65), missions on the results card: its own Missions section after Earned (bars, "+N", "N to go", one finishing link), "Tuesday's campaign day done." on the face, and the Missions page headings aligned. The owner raised the results card Details calm ceiling for it. The Quarters session takes 351 for GuerillaTown; its branch also fixes quarters-house, which fails on main (the outside's load now takes the kind first).
- **After that, in order:** achievement families with ladders (plans/achievements.md, phase 3); ribbons and medals (plans/ranks-and-honors.md, phase 5); live help L1 to L5; the declutter with the tooltip rule.
- **For the Quarters session's next build:** eleventy.after gains a bake step, and quarters-quick fails if _site passes 19,000 files.
- **Housekeeping:** a stash "WIP on task/ranks-grades" sits at stash@{0} in the main tree, intact; leave it.

## Where it stopped: the evening of December 7, 2026

The owner paused all work on the evening of December 7 ("I don't want you to work anymore once your active releases are live"). The Quarters session stopped first; its unfinished Field outsides (Tent, Hut, Lodge) are on task/field-outsides, untested, with notes/handoff-2026-12-08.md on that branch.

- **Live by the end:** 336 grades and new insignia; 337 the rank in line with the codename in the picture menu, and global.css back under theme-grid's 44 KB cap (rules no page used were removed); 339 cursors that fit every font (engine/cursor-fit.js, gate `cursor-fit`); 341 quieter library pages; 342 the results card regrouped (one earned line, six closed sections, the nameplate on the who line, one pole rule for the flag, a worn flag no longer drawn twice, and no shift on a personal best), with three calm ceilings raised by the owner's choice (CHANGELOG, release 342). The Quarters session's 338 and 340 are live too. 342 was pushed as 4311662c8; check its deploy if this note says nothing more.
- **Approved and planned, not built:** the service mark (the field logbook with the coin's gorilla on its cover; drawings on art/service-mark, 3be4c08bd) and the Pay book and the Service book. The whole plan is plans/service-mark-and-books.md, in order: release A (the mark, and the coin over the logbook in the picture menu, the You head and public pages; it brings the results card's word ceiling back down), then release B (the two books, with a design board first).
- **Started and saved, not finished:** the site declutter (task/declutter-site, pushed as work in progress; its last commit message says what is done). The typing and You declutters are not started; their audits are in the old scratchpad and are lost with the container, so rerun the audits from plans/quiet.md when the work resumes.
- **Release 342's gates:** all passed in both builds but tooltips A ("the run left a slow key to tap"), which failed twice in the full run under load and then passed five runs in a row on a quiet machine (main's build passed four of four). Under heavy load every key is slow, so a ten-word run can leave no key slow enough to list; make the check type its slow keys more slowly than the load can blur, or wait for the slow-key row, before trusting it.
- **The site declutter's state** (task/declutter-site, 3b61780ea): applied as described in the owner's answers and site.md, but not rebuilt after the last edits. To finish: rebuild once under the lock, then rerun share-copy, roadmap, changelog, calm, voice, public-clean, no-ellipsis, anchors, screen-reader, no-cut and tour in both builds. Calm may still fail on /privacy/ by one control in the first screen (9 against 8 at 390 without accounts; 26 against 25 at 1440 with accounts). Lower only the changed pages' ceilings with CALM_WRITE=1, and lower the rest after all merges, since the shorter footer line takes about 16 words off every page. The board post page (board/view.js:94) still writes "The Wire: title"; it was not in the audit. No before and after screenshots were taken.
- **Still waiting, in order:** the race page with "Guest", the page-weight plan, ranks and honors phases 5 and 6 (ribbons, medals and patches are never sold, traded or given).
- **Lessons:** an agent's gate run under `flock` blocks every release behind it; take the lock only for the build. The machine's load (10 to 30) makes typing-perf's keyboard-on p99 fail on main too; compare with main under the same load before blaming a change. When a gate is changed to fit new geometry, check every assertion that shares the changed number (scroll-jolt C read the cursor's placed top in place of its drawn one).

## Live

Releases through 333 are live (December 7, about 9:00 UTC). 332 is 333, typing without lag, stops the timer and the progress line restyling about 880 elements every frame (key to paint at 4x throttle fell from 96 to 24 ms), reads the sound profile only when it changes, and shortens the cursor glide (40, 70 and 120 ms). This session's since 311: 315 one cursor choice, 316 a rank you keep (migration 0081), 317 Service reaches every race and call, 319 Change board, plainer, 320 a test is never cut short by an update (pwa.js), 321 one count for a run, its replay and its chart, 323 your service, where you look (and the Eleventy generator tag), 325 your rank, sent once, 329 one name for one action (sweep 2), 330 easier to tap (sweep 6), 331 four small fixes (sweep 7). The Quarters session's: 312 to 314, 318, 322, 324, 326 to 328, and WQ10's gate-only pushes. Each session tells the other before and after a push.

Cloudflare builds now and then stall right after cloning and are stopped at the time limit (about 34 minutes; a good build takes 5 to 9). It happened to 314, 315 and 316. Retrying the deployment through the Pages API (`deployments/<id>/retry`) has worked every time.

## Ready or nearly

- **Release 330, Easier to tap (sweep 6), is live** (da022886a): 44 px hit areas for the encyclopedia's titles, an article's source link, Ranks' empty-line link and Say it again, and a new gate, `targets`. The A to Z index of the dictionary and the encyclopedia is left as it is: 26 letters of 44 px fit neither a phone's height nor a computer's screen. Its design is put to the owner (below).

## For the owner

- **Answered December 7** (relayed by the Quarters session, verbatim): the A to Z letters stay as they are ("i like it, not worried about touch size there anymore"); the page-weight plan goes ahead ("do what is best to make it fast and world class/best in class"); it starts after the three releases in flight. The ranks and honors board (round 5) and plan are approved; ribbons, medals and patches are never sold, traded or given. Legend I to V set at 170, 185, 200, 220 and 250 wpm (too few accounts to set them from data; review at 30 people over 155 wpm).
- **The race page, head to head: approved December 7** with both answers: a private profile shows codename and picture only; a race shared by someone signed out shows them as "Guest" (the owner: "yes, yes (or Guest user)"), a card named Guest with the plain picture, in place of "Someone typed this". Built after the card release (shared files: social/person.js, run-who.js), with `by=<handle>` on the boards' Watch and Race links (lb/boards.js watchUrl, leaderboards-boot.js openProof).
- **Declutter (the owner, December 7: "maximum effort here, don't hold back")**: four read-only audits (scratchpad declutter/*.md, about 6,300 words across about 250 findings) become four releases: library (building, task/declutter-lib), shared pages (task/declutter-site, next), then typing and Settings, then You and competing, after the card and ranks ship. Answers: the footer line becomes "Power to the typists!"; the weekly banner shows real news only; sound stays off for new visitors, written into CLAUDE.md as the one exception to "every feature starts on"; the You menu's group lines go.
- **In flight** (numbers at ship time; the Quarters session takes 335 for the quarters view): the results card regrouping with the no-shift rule (gt-card), grades and new insignia (gt-ranks, task/ranks-grades), cursors that fit every font (gt-cursor, task/cursor-fit).

- **The results card, regrouped** (next release, task/card-regroup, worktree gt-card): the owner accepted the redesign board and its four answers on December 7, and added two things: the who line shows the person as they dress (flag, items worn and nameplate), and the flag stands as close to the picture everywhere as it does on You, one rule with a gate. Its gates are running. Screenshots go to the owner before it ships.
- **The race page, head to head** (a private board): the leaderboard's Watch and Race links do not carry `by=<handle>`, so /r/ says "Someone typed this". The board shows both people side by side. Awaiting approval and two answers: a private profile shows codename and picture only (recommended); a signed-out share keeps "Someone typed this" (recommended). Built after the card.

- **The A to Z index on the dictionary and the encyclopedia** (the 44 px question): recommended, a Letters button beside the search that opens a sheet of 44 px letters, reachable anywhere on the page; or the letters as a block at the top of the page (the dictionary is one long page, so a long way back up); or keep the rail and let a finger slide down it. Waiting on the owner.
- **Release 329's rule for names**: Start typing begins a fresh test; Type is on a row, or on a card that names one thing (a book, the next lesson, today's challenge); Continue only once begun; "Start over" stays for typing a text again from its start, which is not a reset.
- **The results card's Details ceiling was raised by 7 words** (196, and 2.3 screens at 390 px without accounts) by the owner's choice of December 6, so the service line can sit in More about this run. It is the one ceiling raised; the rule that ceilings only go down otherwise stands.
- The owner reported on December 6 that the home page did not load the keyboard and could not be typed in, just after 314 went live; it came right by itself within minutes and neither session could reproduce it. If it returns, the browser console's first error is what is needed.

## Lessons from December 6

- December 7: a run of every gate that reads a changed list found six faults that earlier releases had left on main, four of them this session's (319: the tour's Leaderboards step; 323: check-xp, three game gates' best line, and the Stats `#service` id that clashed with the guide's), and one a Worker test that failed in the first 93 minutes of every week (`service.test.ts`, now on a held clock). Under a load near 23, many gates time out; judge by the retry alone.
- Run every gate that reads a changed list, not only the gates of the files changed: 319 broke check-leaderboards (fixed in 321) and 323 broke check-quarters (fixed by the Quarters session in 324), each because its gate was not in the run.
- Gates that drive the local Worker (public-profile, leaderboards with accounts) must serve the site on `localhost`, not `127.0.0.1`, or the sign-in cookie is not sent and they time out at sign-in.
- The upgrade gate cannot reach the live site from the container; serve the last live build locally with Cloudflare's caching headers (scratchpad `cfserve.py`) as `UPGRADE_FROM`. Its check D fails against any build that already has card layouts; that is the check's premise, not a fault.

## Decided while the owner was away

- **The phone header during a run** (train, commit 88f549331): the way back gives its name's room up again, so Pause never covers it; the mode label goes unseen at the first key where there is a way back.
- **Release 282's title** is "Whole words at every width", because "Nothing cut off" was already release 209's.
- **A loading shift at 1024 px** seen three times in the full train run did not occur in 120 runs alone, together or in its group. It is treated as a timing hiccup under load.
- **Book pages (292):** the edition's link sits in the source's i box, to stay within the details dialog's calm ceiling; popular passages read "Counted N times", since the service counts highlights and finished typing together; the book reader's size budget rose from 220 KB to 224 KB for the details table; the i boxes open over the details dialog and the picture viewer, as the owner asked.
- **Myth pictures:** the Gawain picture is held back because its source names no artist, date or origin. Classical nudes stay, by the owner's answer of December 5.

## Next, after the ships

- The four saved branches.
- The page-weight plan, drafted (scratchpad, to go in as plans/page-weight.md once the owner has read it); the A to Z index once the owner chooses.
- The Quarters session raised the Depot's calm ceiling for walls and floors (0fa6b4bfa), against the rule that ceilings only go down. Raise it with the owner.
- The compound's design board (plans/quarters.md). The shelves stay with the Quarters session (QW3).

## Boards for the owner

- The myth picture board, all 137, the newest 37 first, with loose fits marked (a private artifact; its link stays out of the repository).
- The progress page (a private artifact).
- **The License page** went over its calm ceiling with release 293's myth pictures paragraph. The ceiling stayed (they only go down; the Quarters session had raised it on a branch and dropped that on request); the page was tightened in 297 instead, keeping every credit a license or a gate asks for.
- **The two Samuel Butlers** keep the year in their names wherever they are credited ("Samuel Butler (1612)"), since the year is what tells them apart.

## December 9, afternoon: cloud sessions (owner)

The owner asked for faster shipping by running more cloud sessions, each on its own machine, with this session reviewing their results and shipping. Started:
- session_019d7yQzqnadFdo9yJ5c2NBC: ribbons and devices (branch task/ribbons, on task/achievement-families), release 358 for now.
- session_019d7yQyMA89CZTit7dS4ude: declutter of the Library, Learn and the rest (branch task/declutter-rest), release 359 for now.
Each reports back by send_message; this session reviews, takes screenshots and ships. Release numbers are fixed at ship time. Release 352 pushed (34f3c0cde); 353 next.

## Standing permission on calm raises (owner, December 9, 2026)

The owner: "you have full permission to approve/deny raises like that as you see fit." The coordinating session may approve or deny a calm ceiling raise without asking, where the raise is small, comes from a change the owner asked for (for example a tooltip target, a switch the rules require, a taller but quieter modal, a list moved up by removed text), and the page is quieter on balance. Each approval is named in the commit message with its reason. Ceilings still only go down by default; nothing rises without a named reason.

## Overnight authority (owner, December 9, 2026, evening)

The owner, going to bed: "you have full permissions to make all decisions to keep all work going and to get everything live. do not stop for anything." The coordinating session decides open questions itself, ships each release when its gates pass in both builds, applies Worker migrations and deploys, and records each decision with its reason in the commit message and here. The rules that never bend in CLAUDE.md still hold.

## December 9, evening: decisions made under the owner's overnight authority

- Results card settings page and full card audit: cloud session session_019d7yQwsBrBKMJ9b7avPodX, branch task/results-audit (owner's screenshots: squeezed Layout and Chart smoothing labels, stray bullets, crowded Reset rows, old preview).
- Release 356 (avatar and modals): four more stacked help sheets rose in height (Pay book, Service book, Messages are kept, How the board works). Approved under the standing calm permission: same cause and same design the owner approved for the first four. Applied at ship.
- The info-sheets gate failed on / and /practice/ since release 354: tips (info-btn--tip) are buttons, not guide links. The gate now checks tips as their own kind (button, name, words, no link) on the 356 branch; no check removed.
- Ribbons: the Achievements page ceiling raise is approved; the cloud session's sandbox refused the edit, so it is applied at ship.
- Release 355: a hand-made accounts build pointed at the live account service, which fails board and may fail calm on capitals. Accounts builds for gates come from release-check only.

### Ships, December 9 evening
- 355 live (b80b80570): quieter Library and Learn lists, with the owner-approved list raises.
- 356 live (e310921de): menu picture painted when the page is idle, You rank patch, stacked help sheets; info-sheets checks tips as their own kind.
- 357 (results card fixes: exact-time link, coin over the crate, "+" figures, one underline, "12/15", no Missions icon): gates pass, results-card running, worktree /home/user/gt-cardfix.
- Train in /home/user/gt-train (branch ship/train-358, built on 357): 358 totals labels (its session raised /totals/ at 1440 on from 2.3 to 2.6 screens for wrapping rows; accepted), 359 Settings names and anchors (task/declutter-leftovers), 360 achievement sets (task/achievement-sets; "Every mode of a game" set confirmed), 361 quiz and endless focus under reduced motion (task/capitals-calm; the cause of the flaky capitals calm count).
- Then: ribbons (task/ribbons; asked to name the Special ribbon and to say 7/11 for screen readers), L1 (task/guide-l1, migration 0083, deploy the Worker, the 1440 guide-button raises on /, /practice/ and the typing pages), L2 (task/guide-l2 on L1, migration 0084, Durable Objects CHAT_ROOM and FOUNDER_HUB with tag chat-v1; CLAUDE.md contact and handle rules updated to the owner's plan), the results card audit (session_019d7yQwsBrBKMJ9b7avPodX).
- Hand-made accounts builds point at the live account service and fail board; build for gates with release-check only.

### Menu overhaul (owner, December 9, evening)
- Owner: "Get a fable agent to plan and then execute a world class/best in class overhaul of our menu systems (header/bottom mobile navbar, you menu) ... meet our Apple design standards." Then: "Your agent can feel free to adjust anything about the menus, regardless of any rules I have in the system now."
- Cloud session session_019d7yQxNXSan6EfZ2K3odQw (fable), branch task/menu-overhaul. Phase 1: audit, plans/menu-overhaul.md and a board in notes/boards/menu-overhaul.html, then a report to me; I decide the open questions. Phase 2: build release by release (placeholder 371 on).
- Every earlier menu decision, menu calm ceiling and menu gate assertion is open. Still held: fresh code, a clean public repository, true in both builds, full keyboard and screen-reader use.
- Results audit: /settings/keyboard/ first-screen raise at 390 (13 to 16 off, 14 to 17 on) approved; the page gets shorter.

### December 9, about 20:50 UTC

- Release 362 (Ribbons and devices, order 390) pushed to main at 33417c52c after every gate passed (results-card 498/0 in both builds). Deploy is being watched.
- The guide pair (363 Ask the guide, 364 Talk with the founder) is merged with main in /home/user/gt-train (83b17d21a) and building through release-check with its gates. After the gates: apply migrations 0083 and 0084 to the remote database, deploy the Worker, push main, test the guide live.
- Working in cloud sessions: the Service book cut fix, the results card audit, and the menu overhaul (release 371 triaging three gate failures).

### December 9, about 21:30 UTC

- Release 362 (Ribbons) is live (33417c52c).
- Releases 363 (Ask the guide) and 364 (Talk with the founder) pushed to main at 61e869f8d. Migrations 0083 and 0084 applied to the remote database, and the Worker deployed (version aaf206db) with GUIDE_ON=1 and the daily caps from wrangler.jsonc. Worker tests 1092/1092. Calm: +1 "first" on every page in the accounts build for the guide button (owner approved), Settings Look +1 for its switch, privacy page +7 words at 1440, While you type +3 words. The api host is not reachable from the cloud container, so the guide could not be tried live from here; the owner should ask it one question.
- The service gate's "nothing cut off" failure is on main already; session_019d7yQwriJvKpjfyNRjnCNY is fixing it.
- New board: ribbons on the You page and profile (session_019d7yQx5egiP2cTp9WfyLvr), from the owner's question.
- Menu overhaul (session_019d7yQxNXSan6EfZ2K3odQw): 371 at 146495321 on task/menu-overhaul, sent back for one chevron fix; the owner added the section menus and section pages to it (phase from 374, board first). Release 373's Search button raise is approved (choice A).

### December 9, about 22:50 UTC

- Live: 363 and 364 (guide, founder chat; Worker deployed), 365 (Quarters session's room rules).
- Found live: the help button sent GET /help/presence on every page for every visitor (account-card gate). Fixed by the founder session on task/presence-on-open (presence read only while the panel is open); ships as 368.
- Train in /home/user/gt-train (ship/train-365 branch name, holds 366 to 369): 366 results card audit (with the service gate fix folded in, no entry of its own), 367 menu (was 371), 368 presence fix, 369 ribbons on You (owner's board decided under overnight authority: one link, no year at wear size, profile rack at wear size, Dress in the Ribbons section later). Rebuilding with every gate; results-card now has 35 minutes in release-check.
- Open: theme-grid's global.css cap (45.5 KB against 45 KB) — decide after the rebuild measures it: raise to 46 KB, or move the Settings CSS out of global.css.
- Menu session: 372 (phone sheet) waits on task/menu-overhaul at 280778a1; asked to merge main for stats-load and to prove the calm layer rule both ways.

### December 10, about 00:25 UTC

- Live: 366 to 369 (670483d49): results card audit, menu begins with you, help button asks nothing until pressed, ribbons on You. Then 370 and 371 (41ca25f0a): the menu's phone sheet, Search in the header from 768 px (calm +1 `first` at 1440 on every page, approved; calm's layer rule counts a dialog that takes another's place as one layer, proven both ways). signin-button updated for the menu without search from 768 px.
- global.css limit raised to 46 KB (theme-grid H); session_019d7yQztgTffvv8YubphTJ7 is moving results-card.css into the typing pages' bundles on task/results-css-split and will lower it back.
- Quarters session takes 372 (quarters fill the window); menu session's section pages are 373 and up (decisions: Play merges into Games, a way back on every page, Continue row on the Library, no You sidebar).
- After a container restart, background watchers are lost; re-run waitdeploy.sh.

## December 10, 02:30 UTC

- 372 (section pages, part one) and 373 (three gate fixes) live at c7fac0ae4.
- 374 (Quarters fill the window, order 402): Quarters session cleared to ship; it asks before pushing.
- 375 (order 403): task/menu-overhaul tip beedeb6a6 (menu part two, Library Continue row, library-shelves and page-meta gate fixes), plus task/skyline-totals b85dab28 (skyline-guard gate stand-in for /totals/run; no What's new). Menu session merging main and checking families (may be a fault on main), item-pages on a full build.
- 376 (order 404, number set at ship): medals, miniatures and Dress, built by the ribbons session on task/medals.

## December 10, 04:35 UTC

- 374 live (f216710cf), 375 live (29bc97c83: menus part two, Library Continue row, gate fixes for library-shelves, page-meta, skyline-guard, families, menu-coverage).
- 376 (medals, miniatures, Dress; task/medals 034eb348f) merged as task/train-376 on 375; Worker tests 1093/1093; gates running. Needs `npx wrangler deploy` from workers/api (profile rib type gains m and d), no migration.
- 377 (order 405): the Quarters session's gorilla view, with the quarters gate fix and the world gate taking the middle of three timings. It merges main after 376 is live.
- Recurring calm flake: /stats/#achievements-grid words in either build, passes alone. To be fixed (calm should wait for the grid to settle).

## December 10, 05:45 UTC

- 376 live (3a8f34919: medals, miniatures, Dress; Worker version ebcbb825 deployed first, no migration). 377 live (82e1f0cee: the gorilla's view of the room, quarters gate fix, world gate takes the middle of three timings).
- 378 (order 406, set at ship): the Quarters session's town green, doors and Places, full release run going (it changes eleventy.config.js).
- Ribbons session: task/calm-achievements, so calm waits for the Stats achievements grid to settle (the recurring flake).
- Menu session: task/todo-next. Sort TODO.md's stale Next sections (blur shipped as 221), then build "a picture's gear never covers the words under it", else "a page's lede goes in its i box". Entry 379 for now.

## December 10, 05:45 UTC

- 376 live (3a8f34919: medals, miniatures, Dress; Worker version ebcbb825 deployed first, no migration). 377 live (82e1f0cee: the gorilla's view of the room, quarters gate fix, world gate takes the middle of three timings).
- 378 (order 406, set at ship): the Quarters session's town green, doors and Places, full release run going (it changes eleventy.config.js).
- Ribbons session: task/calm-achievements, so calm waits for the Stats achievements grid to settle (the recurring flake).
- Menu session: task/todo-next. Sort TODO.md's stale Next sections (blur shipped as 221), then build "a picture's gear never covers the words under it", else "a page's lede goes in its i box". Entry 379 for now.

## December 10, 07:00 UTC

- Origins (Brewer's 1898): HELD by the owner until a complete, clean source exists. Gutenberg lacks it; Wikisource has 12 proofread letters only; archive.org is not reachable from the container.
- Menu session: drawing a board for the header and the phone's bottom bar (owner asked for a redraw, December 10), on task/header-bar-board. Release 379 (task/todo-next) waits for 378.
- Ribbons session: task/equal-height, the quiet pass's equal-height gate.

## December 10, 08:35 UTC

- 378 live (c91cba0b7: the town green; also fixed the gorilla-walk screen-reader fault).
- 379 train (task/train-379): four quieter titles, calm achievements fix, equal-height gate, and stale gate fixes for 375 (task/main-gates-1210 33cb92397: ciphers, depot, missions, wide-alignment). Gates running.
- 380: Ask the guide button in the header (task/guide-button-room b330e1df0), accounts only.
- Owner, December 10, to the menu session: header and bar direction "B with A's look" (You as the phone bar's last tab, Search in the header, glass bar). Before building, a contents board for every section menu and your menu ("world class and best in class"); Compete's phone place goes into it.
- Menu session also fixing five gates failing on main (settings-pages, book-stats, stats-history, book-lines, overlay-panels) at 04ea6faba.
- Quarters session: world-town phase 4, the Supply Depot in the world.

### 09:50 UTC, December 10

- Release 380 (task/train-380 at a7037eebc) waits on the ribbons session. It rebuilt the header-gate fix on the train's tip (local 7980b44a5, also fixing a crash in its own bottom-bar edit) and is running bottom-bar, keyboard-paths, quiet-header, picture-menu, header-panels, guide and calm in both builds. It pushes to task/train-380 when they pass; then I rerun 380's gates and the main-gates set and ship.
- The menu session waits for the owner's five answers on its contents board.
- Origins is held for a complete source.

### 10:50 UTC, December 10

- 380 is live (1392489d7): Ask the guide in the header, Today's list and the guide page fixes.
- 381 (the You line as marks; the card's picture opens Everything in You) is merged on 380 as task/train-381 and in its gates.
- 382 is building in a cloud session (session_019d7yQyjhT629KLjn8dQAX1): the cursor clipped at index 0, and the home page that sometimes loads twice. Quarters takes 383.
- The menu session is redrawing its boards on the owner's directions: menus ordered by use, References for Look up, quick choices (Time 15, 30, 60; Words 10, 25, 50), Compete on the phone bar in Play's place with games as its last group (the build without accounts keeps Play), one quiet sign-in invitation, and a redesign of Ranked runs and the leaderboards. Boards come to me before the owner.

### 11:50 UTC, December 10

- Release 381 went to main at 10:41 from outside my sessions (bf948e1c3, the guide's index built on Pages, and the help button kept when the guide cannot answer). It carries this session's trailer; the Quarters session says it is not theirs. Likely a copy of this conversation the owner continued elsewhere; asked the owner.
- 382 is live (fcac5a505): the You line as marks; the menu card's picture opens Everything in You.
- 383 (session_019d7yQyjhT629KLjn8dQAX1): the cursor at index 0, the home page that loads twice, and Ask the guide on the typing page on a phone when it fits beside the test bar (measured, html[data-guide-room]). Quarters' Depot is 384; the menu work starts at 385.
- The menu session's Compete and menus board is reviewed and with the owner: Compete in Play's place (Play kept without accounts), quick choices, References, ranked and leaderboards pages redrawn, seven questions. My notes: confirm seasons exist before offering "This season"; signed-out ranked choices start the test unranked; 44 px quick choices that wrap at 320; retire the eleven start labels with their gates.

### 12:50 UTC, December 10

- 383 is live (c87e5afae): a whole cursor at the first letter (.tt-text clips only top and bottom); a page in view is never reloaded by a new worker (pwa.js waits until hidden); Ask the guide on a phone's typing page when the bar fits (html[data-guide-room]). The upgrade gate could not run: neither this container nor the cloud sessions reach the live site.
- 384, the Supply Depot's hall, pushed by the Quarters session (5a4ad2cb0), deploying.
- Next: the menu work at 385, once the owner answers the Compete board's questions.

### 13:50 UTC, December 10

- 384 is live (5a4ad2cb0, the Supply Depot's hall).
- The owner approved the Compete and menus board ("I accept all recommendations, execute"). The menu session builds 385 (Compete in Play's place, games last, no large Games card), 386 (header and bar, B's arrangement with A's look), 387 (menu contents with quick choices); then Ranked runs, Leaderboards and the other boards.
- Quarters' phase 5a (Guerilla Central and Missions) holds 388 for now.
- 389: the You page's picture and ribbon rack paint last (owner's screenshot); session_019d7yQzMz1LZnc9Mc4Nraaf is drawing them from a kept copy before first paint.
- Open: the 383 cursor fix uses mask-clip:no-clip; Safari's support is unverified, so the owner should look at the first letter's cursor on the iPhone.

## December 10, 16:00 UTC check-in

- 386 (Compete in Play's place) pushed to main, 091581448; deploy watched.
- Renumbered so finished work ships first: 387 Guerilla Central (Quarters 5a), 388 You picture and ribbons on first paint; train on task/train-387, gates running. Menu header and bar becomes 389, menu contents 390.
- Plain names (394) approved by me under the owner's authority: Ideas and problems, Contact, What's new, Roadmap, Guide, Inbox, Messages, Coin history, Service points, Everyone's totals, Effort board; game names keep their names with a plain lede.
- Origins back on hold: Wikisource has only ten proofread pages of Brewer's (about 98 entries). Owner told; awaits a source.
- Support (fundraising) building, off until November 30, 2027; needs the owner's Ko-fi address.

## December 10, 17:00 UTC check-in

- 387 (Guerilla Central) and 388 (You picture first paint) live, c116c8fb2.
- Numbers are given at ship. Train 389 on task/train-389: 389 phone cursor (mask moved to .tt-text__inner; Safari ignores mask-clip:no-clip), 390 Achievements links to /stats/#achievements. Gates running.
- Next: 391 Missions page load and shift plus the daily "Usual speed, 1 run" name (task/missions-load caac146d).
- Building: menu header and bar (placeholder 400), menu contents (401); myths whole; plain names; support (off until Nov 30, 2027); books speed (Pay, Service, Stats); quarters quiet (Quarters 397 placeholder); Cache and Trading Post places (398); gorilla face to match the logo (art/gorilla-face, Fable, 399).
- Approved calm raises for the floating bar: 28 px page height on phones and the You tab's one control and word, by measured amounts.

## December 10, 18:00 UTC check-in

- 389 (phone cursor) and 390 (Achievements links) live, ff82f740d. The quarters gate timed out twice in that run (exit null); a sonnet session (task/gate-fixes) is speeding it up and fixing trading-post, which fails on main since release 385's chat notice kind.
- Train 391 to 394 on task/train-391, gates running: 391 Missions load and the "Usual speed, 1 run" name, 392 whole myths (148 myths, eleven new ones without pictures yet; owner asked "Get all myths on there"), 393 plain names (owner chose Feedback for the Assembly and kept Pay book, Service book and Service), 394 the gorilla's face (owner approved the raised bandana).
- Next after it: books speed (396 placeholder), quarters quiet (397), Cache and Trading Post places (398), menu header and bar (400), menu contents (401), support (no entry).

## December 10, evening

- Live: support (switched off until Giving Tuesday 2027), 395 (books and Stats load quickly), 396 (quieter quarters); 397 (Ask the guide: common questions, read aloud, microphone) pushed at 63d7343bc.
- Gate fixes on the train: check-books allowed only the old #achievements-grid link; What's new pace with accounts at 1440 raised 3.326 to 3.41 (standing permission). release-check runs accounts gates from its own copy in .cache/release-check/accounts: a gate edited after the copy is made needs copying there before a --no-build rerun.
- Numbers: 398 header and bar, 399 menu contents (menu session); 400 Cache and Trading Post, 401 smooth motion (Quarters); 402 Lessons section hides until a lesson (task/gate-fixes); 403 to 405 duels D1 to D4 (task/duels-d1, Fable session).
- Duels plan: plans/duels-and-live-races.md on task/duels-plan (bf24f38b). Owner, December 10: build D1 to D4 first; rematch open to anyone who took a duel, switch starts on; plan the live duel in full after D1 to D4 ship; "duel" recorded, "race" live. The free plan holds for 200 races of five a day by the plan's arithmetic; read the account service's daily requests before the live duel ships.
- Guide API limits answered for the owner: 6 a minute per address, 40 a day signed in, 15 signed out, 2,000 a day in total, 500-character questions, 1,024-token answers, Haiku 5.5. Recommended a monthly spend limit in the Console.
- Sent to task/gate-fixes: overlay-panels (Achievements link lands below the window), small-settings G (slide now a mask position), combinations 320 px dialogue word too wide.

## December 10, late (check-in 23:50 UTC)

- Live: 397 (63d7343bc), 398 Cache and Trading Post and 399 smooth hold (f1e024488; renumbered from the Quarters session's 400 and 401 because they were ready first).
- Renumbered plan: 400 header and bar (task/header-bar 51367f554, being checked here: gear-room, cls, signin-button, you-picture, upgrade), 401 menus' contents (menu session, building), 402 gate-fixes (Lessons hides; Stats empty mode list over report; dialogue long word at 320 px), 403 to 406 duels D1 to D4 (stacked task/duels-d1..d4; results card "first" with accounts 11 to 12 approved), 407 visits and 408 old /you/ pages move into /town/ (Quarters session; 408 waits for 401 before touching navigation.js).
- Depot gate now waits up to 5 s for the dressed You picture (f1e024488); gear-room's "nothing worn covers a line of text" flake is likely the same timing.
- typing-perf keyboard-on p99 reported failing on plain main by the gate-fixes session; asked for the measured value alone at an idle moment.

## December 11: train 401 to 406 pushed (184debe12)

- 401 small fixes in Stats and typing; 402 to 405 duels D1 to D4; 406 visit someone's quarters.
- Migrations 0086 and 0087 applied; Worker deployed (version 5c71f507) before the push.
- Gates: 28 runs passed; five flaky and passed alone (public-profile, open-duels in both builds after the renumber fix, push@accounts, combinations). The combinations 360px corner case passed three of three alone: load noise.
- Next: 407 menus' contents (menu session), 408 old You pages to the town (Quarters), 409 house on the green. Duels session starts D5 after this lands.

## December 11, 04:00 UTC

- 401 to 406 live (184debe12). 407 menus' contents pushed (0ad8e37b7), deploying; calm F now counts menu links at two presses and the rest at three, under Everything.
- 408 (old You pages to the town) waits for 407 live; 409 house on the green ready (task/world-lot de88680f), rerun quarters-perf alone at merge.
- Duels: D5 shelved (browser-chosen word numbers let free text travel; seeded plain tests are the way back, after D10). D6 Duels page takes 410, order 438, migration 0088.

## December 11, 05:00 UTC

- 407 live (0ad8e37b7). 408 (Quarters, old You pages to the town) finishing its menu rows; 409 house on the green ready.
- 410 D6 Duels page ready (task/duels-d6 fbc195a37, migration 0088, Worker deploy first). Owner (December 11): Duels gets a row in You's menu, People group.
- Owner restored D5 (duel from the run just typed; "They can always be reported"): 416, with a Report link. D7 duel of the day 415.
- Numbers held: 411 menu Custom fields (menu session), 412 to 414 search S1 to S3 (search approved by the owner December 11, Recent = results opened, texts after three letters), 417 translate-safe (languages session; owner answered its questions directly).
- New plans: guide wiki (Fable session, board pending), languages (plans/languages.md on task/languages-plan), search (plans/search.md on task/search-plan).

## December 11, 09:05 UTC

- Live: 408 to 412 (744a1aadd), then 413 search panel, 414 search page, 415 guide pictures (W1) (9ffdba980).
- Next in order: duels 416 (Duels page), 417 (today's duel), 418 (duel from your run), 419 (duel from a person's page); migrations 0088 to 0090 and a Worker deploy before that push. Then the Test sheet fix (task/test-sheet 6dfcdd0d4, placeholder 430), no-theme-flash (98aa0317, placeholder 425, whole release check), Quarters world-redirects and quarters-speed, guide W2a, Coach C1, Motion switch (placeholder 431).
- Building: next line always in view on a phone, with the cursor cut at its start (task/next-line-in-view, placeholder 432); loading R1 and R2 from the QA audit (task/load-r1, task/load-r2, placeholders 433 and 434; R2 plan comes to me first); shifts and smaller audit faults (task/shift-fixes, placeholder 435, adds the first-second gate).
- QA audit: notes/audit-2026-12-11.md on task/qa-audit. Owner's own-picture and theme flash covered by no-theme-flash.
- Motion: owner chose browser only, but it must feel like the Motion library (springs as CSS linear()); soft cross-fade; one Motion switch that stills everything. Page change (release 3) waits for a phone reading of the meter, which the owner may upload by hand.
- Incident, 08:20:41 to 08:21:23 UTC: a wrangler pages command run from workers/api deployed a copy of the account service under another name and took api.guerillatype.com for 42 seconds. Repaired and confirmed through the Cloudflare API. Rule: never run wrangler from workers/api for anything but the account service; the motion session makes no Cloudflare changes.

## Waiting for the week to reset (owner, December 11, 09:15 UTC)

The owner is close to the week's usage limit: "don't initiate any new work just note it and prepare it for when my week resets." Work already in hand finishes and ships; nothing new starts. Each session was told to finish its current release, then stop and note where it stopped in its plan.

Held, in the order to start them after the reset:
1. Loading R2, bundling the scripts (plans/bundling.md, written but not built).
2. Guide wiki W2b and later (plans/guide-wiki.md).
3. Coach releases after the one in hand (plans/coach.md).
4. Motion releases 2 and 3 (plans/motion.md); release 3 also needs the meter's phone reading.
5. Further quarters work (the Quarters session's plan).
6. Live races, after the recorded duels (plans/duels-and-races.md).
7. Languages beyond translate-safe (held by the owner earlier, plans/languages.md).
8. Origins (Brewer's), held for a complete source.
9. Training and letter practice (owner, December 11, 10:20, phone screenshot of a drill): "training and letter practice basically are the same thing. We'll need to deconflict those two and present it one way only." Audit both, propose one way to present them with a board, and move the other's addresses so nothing breaks.
10. The options button (sliders icon) in the header on drill pages sits beside "Back to drills"; it should be right-aligned with the other header buttons (search and help).
11. Audit F19 (task/qa-audit): in the Nord theme, quiet text (#989fad) on a raised surface (#3b4252) is 3.78 to 1, under 4.5, on 15 of 18 key pages. Lighten Nord's quiet text, and make the themes gate check quiet text against every surface in every theme.
12. Results card K check at 320x568 with accounts is borderline on main: "Your best on this quote: NNN.NN wpm." just fits 264 px and wraps with some digits. Make the card fit with the line wrapped, or shorten the line.
13. Quarters speed, the rest: 1280 build still over 500 ms under load, 390 reframes 12%.
14. Audit F18: the end of a run stalls about 1.9 s with a full profile: 77 parses of a 730 kB profile. A shared parse needs callers that do not change what they read.
15. Gates failing on main from earlier releases: contents, stats-history, quizzes, ciphers, songs, support, settings-pages, apple, families, background-sound, shared-test, dispatcher, book-reader (page over 200 KB). One cleanup release.
New requests from the owner go in this list.

## December 11, 10:06 UTC

- Live: 416, a page for each part of the guide (936159315, deploying). Guide W2b approved by the owner and in progress (placeholder 421).
- Ship order next: duels 417 to 420 (migrations 0088 to 0090 and the Worker first), Test sheet, quarters-speed, world-redirects, Coach C1 (write its calm ceilings at merge as measured, owner's standing authority), then no-theme-flash with the Motion switch under one whole release check, then next-line-in-view, load R1, shift fixes, W2b.

## December 11, 13:45 UTC

- Live: 417 to 420 duels (migrations 0088 to 0090, Worker 4889d64c), 421 Test sheet (fa671b352).
- In gates: train 422 (quarters-speed 422, world-redirects 423 with the /menu/you/ ceilings written, next-line 424), branch task/train-422.
- Ready, every page, one whole release check together: guide W2b (966c08d91), no-theme-flash (98aa0317), Motion switch (53309714), load R1 (fee9c027), shift fixes (af950f6f, adds first-second), Coach C1 (8f17efb29; write its calm ceilings at merge as measured, owner's authority).

### December 11, 17:30 UTC: two more for the week's reset

16. The help sheet shifts too much (owner, 17:24, three phone screenshots, dark theme). The sheet is tall on Guide (four common questions, the field, the microphone and Ask) and short on Founder (one name and one button), so switching tabs makes its top jump by about half the screen. When the field takes focus, the phone's keyboard pushes the whole sheet to the top of the screen and the page behind disappears. Fix: one height for the sheet whatever the tab (the taller tab's, with Founder's content at the top and the room below kept), and with the keyboard open, keep the sheet's top where it was and let its own list scroll, or let only the field and buttons rise above the keyboard. Measure the sheet's top edge before and after each tab switch and focus at 390x844; a gate should hold it to 0 px of movement on a tab switch.
17. The Supply Depot in the town hall: measure again for a freeze on a slow phone. The fix of the shift-fixes release (F11, part-by-part drawing) was written for the old Depot panel, which release 423 replaced, and was dropped at merge.

### December 11, 20:00 UTC: back to 2D (owner)

The owner, in their words: "I'm afraid I went too far with the 3D work. I want to revert back to a simple 2D quarters, supply depot, cache, trading post, and missions board (missions board can simply be the website page like it is without the 3D version.) have a fable agent make a plan to revert back to that standard and let me know what decisions I need to make."
- A Fable session (session_019d7yQxcFSvXYNvc1gDqauw) writes plans/back-to-2d.md on task/back-to-2d-plan, with a board and the owner's decisions. It builds nothing.
- The Quarters session was asked to start no new 3D, town or world work, push what it has without shipping, and list its open branches.
- Item 13 (quarters speed remainder) and item 5 (more quarters work) on the reset list are on hold behind this plan.
- Owner's decisions, 20:05 UTC, their words: "Get rid of the walking gorilla entirely as well as town and remove entirely whatever quarters people had, I don't have many users right now anyway. Remove the 3D code entirely." Passed to the plan session as settled: no walking gorilla, no /town/ (old addresses redirect), quarters arrangements deleted, all 3D code and the world bake deleted with no switch. Owned items, keyboards and coins are kept.
- Owner, 20:10 UTC, their words: "Two separate pages and I don't want what someone owns to be shown in the supply depot." Settled: the Depot and Your cache are separate pages; the Depot shows only what is for sale, nothing a person owns. Passed to the plan session.

### December 11, 22:00 UTC: one more for the week's reset

18. Results card (owner, 21:57, phone screenshot): "XP belongs in the earned section of the results card and missed words belongs in the word section" (the owner typed "do", read as XP: the yellow "XP 5,454." line sits on the card's face under raw and consistency). Move the XP line into Earned and the Missed words chips into Words, both inside More about this run; the face keeps the figures, the one finding line and the level line. Check that nothing is said twice once moved (the owner's rule of December 9) and that both sections can still be hidden in Settings, After a run.
- Owner, 21:05 UTC: new plain names. Quarters becomes Your room (/you/room/), Your cache becomes Your items (/you/items/), Supply Depot becomes Shop (/you/shop/), Trading Post becomes Trades (/you/trades/); Missions stays. Old /you/ and /town/ addresses redirect. Passed to the back-to-2D session (session_019d7yQxcFSvXYNvc1gDqauw) and the section-pages session (session_019d7yQwVD1RdXrWtDNdNXz5, started 21:00 at the owner's request: complete "Everything in" pages, and on a phone those rows go to the page).

### December 11, 21:10 UTC: for after the reset

19. Your texts, a plan (owner, their words): "have a fable agent create a plan to make the Your texts feature world class and best in class. It may change anything it wants about the current system and ignore rules to get this to be the best system out there." Start a Fable session when the week resets: audit Your texts as it is (adding, importing, organizing, practicing, stats per text, sync with accounts), then write plans/your-texts.md with a board and the owner's decisions, each with a recommendation. Plan only; build after approval. Its freedom covers design and the feature's own conventions; the coordinating session still holds it to what cannot bend without the owner (the public repository's contents, no copying from other typing sites or GPL/AGPL code, a person's own texts kept private and never touched by the word filter, both builds true) and lists any rule it wants to break as a decision for the owner.

20. Shop items plan (owner, December 11): "Have the same fable agent that worked on creating the achievements icon and service book icon evaluate and develop a plan to make all items in the supply depot world class and best in class." The service mark and the achievements medal were drawn by an agent inside the coordinating session (commits 4311662c8, 4c278b5b3), not a separate cloud session, so it cannot be messaged. After the reset, start one Fable session briefed with that agent's work as its starting point: plans/service-mark-and-books.md, art/STANDARD.md, check-service-mark, depotArt.honor. Plan only, with a board and decisions each carrying a recommendation; nothing built before the owner approves. Use the new name Shop, and plan the items as the 2D Shop shows them after back-to-2D.

21. Today's picks plan (owner, December 11): "also have an agent make the todays picks world class/best in class." The page is /today/ (src/_data/dailyPicks.js, src/assets/js/today.js, plans/content-modes.md section 6). After the reset, one Fable session audits it and writes a plan with a board and decisions, each with a recommendation; nothing built before approval. Points for the brief: what a reason to come back each day looks like (a varied daily set across the Library's kinds, a short reason each was picked, one-press start, a mark for what you typed today); picks the same for everyone, so they can be shared and compared; fits the section pages session's Library page and the card and tooltip rules; true in both builds; the word filter does not touch literature.

Owner, December 11: "At 0400 12 Dec Berlin time execute and get live all remaining work." A scheduled task fires into this session at 03:00 UTC on December 12 (04:00 Berlin). From then the usage hold ends: start every item above under "Waiting for the week to reset", the cleanup list, and the held releases, and ship until all is live. Plans with boards still go to the owner before building.

## December 12, 04:00 Berlin: the hold ended, all remaining work started

Live: 425 to 431 (431 deploy 732811483). Sessions now working, each reports ready to the coordinator, which renumbers and ships in order:
- back-to-2D (session_019d7yQxcFSvXYNvc1gDqauw): releases two to five, placeholders 432 to 435; release two also measures the Shop freeze (item 17).
- Section pages (session_019d7yQwVD1RdXrWtDNdNXz5): 436, all six board decisions approved under the owner's authority.
- Guide wiki W3 onward (session_019d7yQwyrBoww8xJFji3K8L): placeholders from 437.
- Coach after C1 (session_019d7yR1CAvmNUcxNa8mw1Bn): from 445.
- Motion 2 and 3 (session_019d7yQzvWbrR54J8AUKcss4): 450, 451.
- Bundling R2 (session_019d7yQweKw7PV9TYHSSn1rt): 452; needs the whole release check at ship.
- Help sheet holds still, and XP into Earned and missed words into Words (items 16, 18; session_019d7yQykT6Ls5NY57nyJrUe): 453.
- Gates failing on main (session_019d7yQzX4hfBUNgRUEdsQap): 454.
- Fable plans with boards, waiting for the owner before building: Your texts (session_019d7yQwY2Aw8YCr4zbbTgri), Shop items (session_019d7yQx2wDpe3bUeZVDhRGN), Today's picks (session_019d7yQwmhC4p2muzsoquXRR).

### December 12, 05:10 UTC
Live: 432 (Shop sells only), guide pictures date fix (bd1cb415c). Deploying: 433 (section pages). Gates running: 434 (main's gates, mc-pick for quick choices and the section pages) and 435 (help sheet, XP and missed words), on task/train-434. Next: Motion 2 (task/motion-feel 684ace19) then Motion 3, then back-to-2D (speed fix, flat room, town deletion, renames), load R2, Sitemap and Site stats names.
Owner decisions today: Today's picks, Shop items and Your texts plans approved as recommended; Your texts shares by file only (no hosted links, for copyright); Motion fade ships without a phone reading ("Just get it live I'll test it then"); Terrain becomes Sitemap, Everyone's totals becomes Site stats.
Build sessions: Today's picks session_019d7yQyFvM8roDwpWsP9mWc, Shop items session_019d7yQzJcbs49bKuoUW7Hsq, Your texts session_019d7yQxpa7acQUuotEfitgt, names session_019d7yQx48ASt89KVceuMoXc. The three plan-only sessions declined relayed approvals; new build sessions carry the owner's decisions in their briefs.

### December 12, 05:50 UTC

- Live races are approved (owner, December 10: yes to all eighteen questions, build it all). The duels session (session_019d7yQyjmuQ65WYDSEWWYbz) resumed: D9, D10, then L1 to L5 and the race video, placeholders from 500.
- Request count before L2: the owner leaves it to the coordinator (December 12: "We're good on request count, you decide that based on what you can find"). Read the account Worker's daily requests in Cloudflare before L2 ships.
- Preview builds were already off (preview_deployment_setting "none"); the queued preview entries never build. Nothing changed.
- 433's first deploy failed at the upload step after a 33-minute build; retried at 05:37.
- Coach C2 (task/coach-c2, 1ff1104f8): write the coach-plan calm ceilings at merge, at the measured values; the session's permission check refuses to.
- Ready and queued: Your texts 1 (b97a7810), plain names (50788333), Coach C2.

### December 12, 08:25 UTC

- Live: 433 (deploy e64ab1b34, on retry after a failed upload), 434 and 435 (ccec01e7d).
- task/train-436 holds 436 Motion feel, 437 Motion page change, 438 Sitemap and Site stats names, 439 Coach plan (coach-plan ceilings written), 440 Today T1, 441 and 442 Your texts 1 and 2. Full release check running (/tmp/train436.log); gate fixes for 433's moved lists committed (songs, letters-myths, wikipedia, dictionary, dialogue).
- Motion faults sent to the Motion session (task/motion-fix from train-436): view-transition "Page already revealed" errors; menu-coverage G 220 ms vs 350 ms. If slow, ship 438 to 442 without 436 and 437.
- Still to merge into later trains: coach-c2 fix 29c44e588 (settings-pages), C3 f3db1be09 (Worker vars COACH_*; calm raises Profile and data +3, privacy 1440 +3, coach-plan words), Today T2 b9d7665b (never-featured rhyme approved), Texts 3 42cda23b, back-to-2D speed fix c8020b5a8, D9 4a3459932, D10 74d7d6436 (migration 0093), L1 c614da9c3 (migration 0092, RACE_ROOM binding, live-v1, LIVE_ON "0"), Shop A to F (after back-to-2D; F's two choices decided as recommended).
- Decisions today: request count left to the coordinator (owner); never-featured rhyme; Shop looks drawn large; flag finder unchanged; preview builds were already off.

## December 12, 10:25 UTC

- The full check for train-436 failed because the disk filled (accounts build "Killed"). Cleared .cache/html-min (26 GB, a rebuildable cache), .cache/support-on and two stale site copies in /tmp/claude-0; the disk is now about 57% used.
- Rebuilt the train without Motion as task/train-436b: 436 Sitemap and Site stats, 437 Coach C2, 438 Today T1, 439 and 440 Your texts 1 and 2. The self-talk gate now reads /menu/library/all/. Full release check running (/tmp/train436b.log).
- Next train: Motion (task/motion-fix-main, 450 and 451; menu-coverage G pinned at 350 ms per plans/motion.md), Today T2 to T5 (tip 8dc9bd71; T5 changes GET /duels/daily?peek=1, deploy the Worker first; run results-card and the browser half of today), Coach C3 and C4, Your texts 3.
- Approved the T5 calm raise on /today/ (accounts build) under the owner's authority of December 9.

## December 12, 14:25 UTC

- LIVE: 436 Sitemap and Site stats, 437 Coach C2, 438 Today T1, 439 and 440 Your texts 1 and 2 (deploy 15b8b975f). Nine gates updated for 433's Everything pages (songs, letters-myths, wikipedia, dictionary, dialogue, self-talk, site-book, board, most-improved).
- The accounts build was killed for want of memory while gates ran beside it. Now: build off, then accounts alone (scratchpad onbuild.sh, NODE_OPTIONS=--max-old-space-size=8192), then release-check --no-build (scratchpad train441.sh).
- Known failures that also fail on main: typing-perf quote with keyboard on (4.1 to 4.3 ms against 4.0 quiet), swipe practice-reader timeout, speed-units cps rounding (13.095 shows 13.10 on Stats and 13.09 on the card). Each needs a fix release.
- task/train-441 (441 and 442 Motion, 443 to 446 Today T2 to T5, 447 Ask the coach, 448 Your texts 3) in its full check. Everything pages now name /texts/. Before its push: deploy the Worker with COACH_ON and the coach limits, and T5's daily-duel peek.
- Ready after it: back-to-2D 3, 4 and 5 (8bcf622ee; migration 0091 first; owner kept homes' names, "store" and "trade" in search, and capitals); Your texts 4 to 7 (ce789233); load R2 (054f9813); guide W3 (when reported); duels D9 and D10; live L1 to L5 (a971790a1; settings-pages counts privacy-live-watch); shop A to F.

### December 12, 17:00 UTC

- Live: 436 to 440 (deploy 15b8b975f).
- Train task/train-441 (441 and 442 Motion, 443 to 446 Today T2 to T5, 447 Ask the coach, 448 Your texts 3, 449 main faults) is in its checks. Fixed on the branch: the coach switch now has its own accounts block in Settings, Privacy (popular-passages pins the Count passages block); the desk's planned posts link /texts/ in place of /custom/; alignment reads .texts-bar on /texts/ and .custom-form on /texts/add/; the desk gate waits for the sheet's closing animation. settings-page, combinations, cursor-fit, quarters and stats-load failed under load and are rerun alone.
- Before the push: deploy the Worker (Coach vars, Today peek, the drafts' new links).
- Your texts release 9 (ways to type, task/texts-9 84568ce3) is ready; its calm raise on the seeded text page was approved under the December 9 authority. Releases 4 to 10 of Your texts ship as one batch with the whole check, sync-e2e and upgrade.

### December 12, 18:05 UTC

- 441 to 449 pushed to main (ae447b529); Worker deployed with the coach (version 3036d2b0). Deploy being watched.
- To do, its own release after duels and live: 23 page scripts load twice on first view (the account event, then bootAccount().then), so GET /inbox, /friends and /blocks go out twice and spend the social limit twice. One fix in account.js; needs the whole release check. Found by the duels session.
- Next train: back-to-2D 3, 4, 5 (apply migration 0091 first, whole check with upgrade).

### December 12, 19:50 UTC

- 441 to 449 live (ae447b529). Train task/train-450 in the whole check: 450 flat quarters, 451 GuerillaTown closes, 452 plain names, 453 Today's duel as a centered button on the daily card (owner's screenshot). Gate fixes for storage schema 10 and the What's new pace (3.483, accounts, 1440). Apply migration 0091 before its push; rebuild and rerun the failed gates and daily-duel first.
- Then, in order: 454 Shop speed (task/shop-speed); duels and live (task/duels-live-ship d7f6b4587; migrations 0092 to 0094; LIVE vars and RACE_ROOM binding; read the Worker's daily request count first); guide W3 (placeholder 460) and the index in parts (461, Worker change, deploy the Worker first); Your texts 4 to 10 (task/texts-10 45c7a1d5); Shop A to F; Coach C4 and C5 (owner, December 12: Coaching closed by default, plain conversational answers with no fragments or repeats, real challenge names, neat layout, a plainer i sheet; task/coach-c5); Load R2; the double account requests fix.

### December 12, evening

- 441 to 449 live (ae447b529).
- Train task/train-450 holds 450 to 459: 450 flat quarters, 451 GuerillaTown closes, 452 plain names, 453 today's duel link, 454 the founder's greeting in chat, 455 to 457 quiet cards after proverbs, riddles and recipes, 458 the challenge and drill verdict badge, 459 goal bars on the challenges page. The whole release check is finishing on the build before 453; then rebuild, rerun the touched and failed gates, apply migration 0091, deploy the Worker, push.
- Shop speed (back-to-2D session) is now 460, waiting for 450 to 459 to be live.
- Coach C5 (task/coach-c5): plainer answers, Coaching closed by default, the "What is sent" sheet becomes an i panel with one line under the box.

### December 12, 20:40 UTC: overnight authority

The owner, going to bed: "make all desicions for me and get al releases live!" I decide everything and ship in order: 450 to 459 (train-450), 460 Shop speed, 461 guide W3, 462 the index in parts, then duels and live, Your texts, Shop A to F, Coach C5, Load R2, polish releases, the double requests fix. Decisions are recorded here as they are made.

### December 12, 21:40 UTC: decisions made overnight

- Polish board (16 changes): item 15, the lesson level label, dropped (fewer chips in lists); "New personal best" stays words with no mark (quiet redesign); the Drills link on /lessons/ gets a chevron (472). Polish 470 (details sheet) is ready; 471 to 474 follow.
- Challenges page: the year goal's check shows only at the last tier (in 459).
- Your texts hard test: all nine faults fixed in 11b; HTML-looking text in your own texts is kept; ligatures become plain letters; editing one chapter at a time is approved as the next release.
- Help sheet: nine common questions answered in place (463), calm raise for Ask the guide's panel (words 34 to 60, first 11 to 16, accounts) approved; a check ties each fixed answer to its article.
- Train 450 whole check: 390 passed, 16 flaky, 10 failed. Rebuilding with 453 to 459; rerunning the failed and touched gates. quarters-items is a real fault from 450 (reduced-motion visit piece changes once); the back-to-2D session is fixing it. scroll-jolt, swipe, stats-history and offline still to be explained.

### December 12, 22:45 UTC
- 450 to 459 pushed to main (7b84533f5), deploying. Migration 0091 applied to D1; Worker deployed (version a5ad7f97) first. Quarters reduced-motion fix (7e31ced55, the room waits for the art frame's picture) merged; quarters-items passed in the rerun.
- scroll-jolt (A: page jumps to the top as the results card appears) and stats-history (word strip tooltip: the chart's "Speed per second" stays) fail on main too (built ae447b529 and checked): not from this train. They passed before 449 and 7ebca9a8d reached main. Sent to a new session, task/main-faults-1212b (placeholder 461).
- Proverbs gate: steps E, F and the list step waited for #tt-puzzle-card, removed by 455; fixed (1e6ec0dc3).
- Next train from main: 460 Shop speed (back-to-2D session renumbers after my word), then W3, index in parts, help questions (Worker first for W3 and parts), renumbered at ship.

### December 12, 23:25 UTC
- 450 to 459 live (7b84533f5). Worker tests 1190/1190.
- task/train-460 holds 461 guide W3, 462 index in parts, 463 help questions, 464 to 467 polish 1 to 4, 468 one tooltip at a time (fixes the stats-history and scroll-jolt faults that also failed on main). Waits on 460 Shop speed (back-to-2D session, gates running). Worker deploy first (help/index-read.ts).
- Polish second pass (1440 px, game and duel cards) on task/polish-5 as 469.
- Your texts 11b ready (task/texts-11b 7c900880). Decided for the owner: o types ø, ß and œ unchanged; the plain letter is accepted in passage and Hard words runs as in chapter reads (in 11c). Texts 4 to 11b ship after 469.

### December 12, 23:45 UTC
- task/train-460 complete: 460 Shop speed, 461 guide W3, 462 index in parts, 463 help questions, 464 to 467 polish 1 to 4, 468 one tooltip at a time, 469 Coach C5. Whole release check running (/tmp/train460.log). Worker deploy first (help/index-read.ts, coach/ask.ts). depot G3 may trip under load: rerun alone.
- Next: polish second pass (task/polish-5, named 474 there; ship as 470); Your texts 4 to 11b (texts-11b 7c900880); Coach 480 (challenge numbers in answers, plan's numbers) and 481 (drill runs marked) approved under the owner's authority; Coach limit (1), weak keys by layout and touch, is left for the owner.

### December 13, 01:45 UTC
- Train 460 (460 to 469) whole check in its retries. Fixed on the train: the guide linked /you/depot/ and named the Supply Depot (now Shop, /you/shop/); /menu/site/ +1 word in both builds at both widths (461 renamed About to Who it is for), approved under the owner's authority. Rebuild and rerun the failed gates after the check ends.
- Ready for the next train, in order: polish second pass (task/polish-5 362da220, ship as 470); Your texts 4 to 11c (task/texts-11c 5a46898d; 12, send by file, under way); Coach 480 (task/coach-c6 f6ad3c0bd, Worker), 481 (task/coach-c7 a11a9c231), 482 = C4 (task/coach-c8, building); guide W4 (54 articles, raises approved; standing approval to raise /guide/all/ and /guide/a-z/ for W5 to W10, report after; the terms table in parts when index.json passes 1 MB or at W10).

### December 13, 02:50 UTC: train 460 to 469

- The whole release check of task/train-460 (460 to 469) ran 420 gate runs: 395 passed, 17 flaky but passed alone, 8 failed. Fixed in source: the anchors (old /you/depot/ links in two guide parts and two guide maps), motion (the verdict badge now uses --t-enter and --ease-spring), and changelog (release fields after renumbering). board needs the rebuilt seeds. guide-media needs the Lessons phone pictures remade (466 added an arrow after Drills); I remake them with guide-shots --stale after the rebuild.
- Approved raise: /everything/site/ words by one in each build and width, because 461 renamed an article to "Who it is for".
- Next trains in order: 470 polish-5, then Your texts 4 to 11c, then Coach 480 to 482 (renumbered; Worker deploy with the site), then guide W4.

### December 13, 03:50 UTC

- Train 460 to 469: the seeds and the four Lessons guide pictures are committed on task/train-460; a rebuild reruns guide-media, board, guide and anchors in both builds. Then the Worker deploy and main.
- Train 470 to 498 is merged and pushed on task/train-470 (worktree /home/user/gt-next): Shop A to F 470 to 475, duels and live races 476 to 484 (478 is the switched-off race room, no entry), polish 485, Your texts 486 to 495, Coach 496 to 498. Migrations 0092 to 0094 and the RACE_ROOM Durable Object come with it. Worker tests pass. Needs both builds and the whole release check; watch depot, pay-book, keyboards, texts-*, custom-*, live, open-duels, screen-reader, sync-merge and shared-test.
- Guide W4 (task/guide-w4, 19540b639) ships next as 499, order 527. Your texts release 12 follows.

### December 13, 06:55 UTC

- 460 to 469 are live (58228f336; Worker f891a588).
- Train 470 to 498 (task/train-470, main tree): the whole check's first pass found real faults, fixed on task/train-470-fix and task/sync-e2e-fix and merged (speed-units, typed-confirm exceptions for Removed texts and folders, global.css under 44 KB by moving the own-text head to pages/own-head.css, text-kinds' marker, translate-safe's anchor, sync-e2e's growing step via saveEdit, live client's emit renamed fire). I stopped the slow retries and am rerunning 32 failed and affected gates after a rebuild (/tmp/train470b.log). Open: live@accounts overflow at 390, quarters-items string lights.
- Ready after it, in order: guide W4, Your texts 12 and 13, guide W5, fold-away answers (being finished), Library speed (session started 06:00).
- Approved: guide-topic ceiling raise for W5 to W10, links only. Guide index stays under 700 KiB: W6 moves its largest part into an on-demand file.

### December 13, 08:55 UTC
- 470 to 498 live (main 036991ab6; account service 760c9b4c with the race room; migrations 0092 to 0094 applied). Quarters session told.
- Train 499 to 505 (task/train-499): whole check running. Fixed guide-questions (accounts): the chapter question now reads "How do I type my own essay one chapter at a time?" (06c17f386). Timeouts under load: cursor-fit, combinations, quarters-items; support@accounts CORS flake as before.
- Next: Texts 14b share target (task/texts-15 60cb5241, with the POST fallback function), then Texts 15 (scanned PDFs), then guide W6.
- Avatar engine plan final (task/avatar-engine-plan); decisions 10 to 12 wait for the owner. Build nothing.
- Owner, December 13: "Save the avatar plan for later." The avatar engine plan (task/avatar-engine-plan, plans/avatar-engine.md) is saved for later: build nothing, and do not ask decisions 10 to 12 until the owner brings it back.
- Owner to the avatar session, December 13: "No illustrator in the plans." Option D (full redraw) is set aside in plans/avatar-engine.md; C stands. The plan stays saved for later.
- Owner to the Coach session, December 13: "Yes" to weak keys and slow pairs kept apart by layout and by touch. Built as Coach C9 (task/coach-c9); ships in the train after 506 with Your texts 14b (task/texts-15) and 15 (task/texts-16).
- Train 499: fixes since the run: tooltips check (25 words, most frequent letter slowed), mode-bar sub-pixel, guide W6 merged as 506 (account service must deploy before the site), list rows drawn on dictionary and mode pages (2612c8d1d). Next: rebuild both, remake guide pictures, rerun the failed list.
- Owner, December 13, on Today's picks T6: "Do what you recommend." Themed days are being built (task/today-t6, placeholder 507). Friends who typed today waits until friends are used more. No home page row, ever.
- Owner, December 13, About page (task/about-board): build as recommended (home link to everyone, /about/ a landing page, pictures on phones). Comparison table: "Name them, break the rule for this work." The rule against naming other typing sites gets one exception, the About page's comparison table, written into CLAUDE.md and scoped in public-clean like the support exception; facts only from each site's own pages, dated, sources kept in plans/. Placeholder 508. Also on that session: the Stats title clipped at 1024 px. Coach empty-line wording (task/coach-empty-words, owner-asked) merges with the next train.
- Today T6: owner wants the week's rings under the heading ("Yeah those"); being added to task/today-t6.

### December 13, 13:10 UTC: stopping point (owner near the week's usage limit)
Owner: "Get done what you can (live and builds) and stop at a good stopping point." Hourly check-ins disabled (trig_012FXC4DwpNfuTAxCaPz6xHX).

To ship train 499 to 506 (task/train-499, tree /home/user/GuerillaType, builds in _site and .cache/release-check/accounts/_site):
1. Read /tmp/train499b.log (release-check --only rerun of the failed list). Known load flakes: cursor-fit, combinations, quarters-items, support@accounts, depot@accounts, guide-media (900 s timeouts), mode-pages J3 timing, board@accounts (stale mirror seed; main tree's seeds are right). Look at teams@accounts and brackets@accounts if they still fail on retry.
2. Release 506 (guide W6) changes the account service (help/index-read.ts, guide.ts): deploy the Worker first from workers/api (no migrations), then push task/train-499 to main, tell the Quarters session, watch the deploy with waitdeploy.sh.
Next train (all built, accepted): Your texts 14b (task/texts-15) and 15 (task/texts-16, upgrade must run), Coach C9 (task/coach-c9), Today T6 with the rings moved (task/today-t6), Coach empty line (task/coach-empty-words). Then About and compare pages (task/about-board, placeholder 508; owner's scope: small table on /about/, /compare/, a page per site, exception written into CLAUDE.md and public-clean), and guide W7 when its session reports.
Saved for later: the avatar plan. Held: Origins, languages beyond translate-safe, Today friends.
- 13:50 UTC: train 499 rerun (55 runs): 43 passed, 9 flaky but passed, 3 failed. NOT shipped.
  - guide-media (both builds): stopped at the 15-minute limit both times (220 pictures under load); run alone with a longer limit to get a verdict.
  - combinations: "1440px dark looks only dictionary: loading shifts 0.0141: #tt-live-keyboard 632->711, #tt-caption 520->599". May be real, from release 504's look.js change (the default font's variables no longer written up front). Check against main before shipping.
  Then deploy the Worker (506 needs it first), push to main, tell the Quarters session.
- Child sessions all stopped at clean points: about (task/about-board da21a8d0, notes/handoff-2026-12-13-about.md), guide W7 (task/guide-w7 aa02dff80, plans/guide-wiki.md 7b).
- Owner, December 13: expected new leaderboard and Ranked run pages from a design board with better layouts. That board is "Boards, Redesigned" (December 1, private artifact); built as task/boards-redesign and boards-redesign-2 (live about December 6), the second quieting them to calm ceilings. First new item next week: compare each leaderboard and Ranked page with the board, list what was dropped, recommend restoring or not, owner decides.

### For later (owner, December 13): custom length fields

- The custom time field in the test's settings should take hours and minutes as well as seconds, such as "1h30m", "90m" or "45s", and say so in one short line under the field.
- Typing 0 in the custom time or word field starts an endless test (zen), ended by the person; say so in the same line. Check that an endless run never posts to a board or counts as a personal best, and that every sentence stays true in both builds.

### For later (owner, December 13): tags, presets and result saving

The owner wants all three. What the site has now, and what is missing:

- Tags: a fixed list of 24 (engine/social.js TAGS), offered on the results card after a run and chosen in Settings, After a run. Missing: tags chosen before a test, shown above the typing text while active, kept until the person turns them off (or the page is reloaded, as the owner's example does), and compared in Stats by tag. The owner decided (December 13): people may write their own tag names, up to 16 characters each. Tags are private to the person (kept on the device and synced with their account), never shown to others, so the word filter and moderation are not needed; check that a long tag wraps rather than being cut off.
- Presets: since release 43 the eight lettered presets are pins (/you/pinned/), which start a mode. Missing: a preset that saves the whole set of settings (look, sound, test options) under a name and applies it in one press, with a plain note that it does not save itself after later changes.
- Result saving: missing. A switch that, when off, keeps new runs from being saved or counted in Stats, personal bests, boards, missions, coins and streaks; shown plainly near the test while off so nobody forgets it. It starts on, by the rule that every feature starts on.

### December 13, evening: 499 to 506 live

- Live: releases 499 to 506 (main 36aa9e8a0; account service e0b1c5f5, no migrations). The combinations failure proved flaky (a random dictionary entry; a full rerun passed 438/0). Fixes added before shipping: guide-questions wording, mode-bar tolerance, tooltips gate, the Library list estimate (quotes.css), the duel button centered, Stats' first-test message over real stats, and today's duel offered only when someone else's run is there to race.
- Next batch, branch task/challenge-next (worktree /home/user/gt-cnext), release 507 placeholder: Next first after a cleared challenge or done drill; list rows keep whole words; the coach's weakest-keys drill types its keys (&keys=); You's header centered with its find field under it on wide screens. Needs at build: practice and results-card checks, coach, adaptive-drills (with GT_CHROMIUM_PATH), calm in both builds, section-page and no-cut.
- Also ready for that batch: texts-15, texts-16, coach-c9, today-t6, coach-empty-words. The boards-live session (Boards, Redesigned with a Today tab on Service) is building.

## December 13, evening: releases 507 to 514 live

Main aa73d580c, deploy succeeded. Worker 6cf1d84a, migration 0095_service_days applied.
- 507 Next first, whole words in lists, You centered, Trades 10 listings with no gear wait (sell-back keeps 24 h), smooth cursor applies at once.
- 508 boards redesign with Daily service (rk-run classes, no layout shift). 509 Today author's days. 510 to 511 Coach. 512 to 513 Your texts.
- 514 XP's mark is the rank insignia; cursor glide 80/120/180 ms and line slide 240 ms on cubic-bezier(.22,1,.36,1).
- Release run: guide-media now gets 25 minutes and waits for tabs. You's menu signed out at 1024 px and up: Sign in and the find field side by side.
- Open, existing on main: quarters-items fails on light-string (dark draws far more than light). Queue a fix.
- Next free release: 515 (order 543).

## December 14: "Do it all" (owner)

- 515 (task/challenge-next 32aca5159): the cursor glide is a linear transform animation (renderer.js _glide), no left/top transition; check-look and check-settings-effects read getAnimations(). Checks running; ships next.
- Started: custom lengths (session_019d7yQxmBxNqEgb7Tns4acy, task/custom-lengths, 516); tags, result saving and presets (session_019d7yQwHzKfMKss18mwPtdh, task/tags-saving 517 and task/presets 518); About and compare resumed (session_019d7yR1H38Ae9VdDhHU4UbE, 519 and 520); guide W7 on (session_019d7yQwyrBoww8xJFji3K8L, 521 on); string lights to the Quarters session (task/string-lights, 525). Numbers are placeholders; renumber at ship.

## December 14, 2026: 515 to 518 live

- 515 (6d247f19b): the cursor glides as a transform animation, started in the next frame and kept on its own layer (will-change). typing-perf passed 43 of 43 on the real build; main itself fails it now and then on a loaded machine.
- 516 to 518 (d57a69d85): custom lengths (h, m and s, no upper limit, 0 for zen), tags and Save results (games honor it; ranked runs, duels and races always count), presets.
- quarters-items still fails now and then in both builds: its picture is sometimes taken before the room redraws. Sent back to the Quarters session for a deterministic wait.
- Zen bests: approved by the owner (December 14, "Yes"), with my defaults: the name "zen bests", 5 minutes for a speed best, typing time only. Building in the custom-lengths session on task/zen-bests, placeholder 522.
- Next: About page (519) and compare pages (520), guide W7 on.

### December 14, evening

- Live: 523 (guide Stats), 524 (missions hold still), 525 (guide W8, Settings), 526 (cursor glide: critically damped slide started in the key's own frame; the owner reported jerking and a second cursor on slow), 527 (six check fixes from session_019d7yQyvJAerJycPHECVcM5). Main at 57de5e6a9.
- Calm raises approved: /guide/all/ at 1440, words 571 to 572 (off) and 605 to 606 (on), for W8.
- Next: W9 as 528, W10 as 529, from the guide session (session_019d7yQwyrBoww8xJFji3K8L); take main's side of why-it-exists.md when merging W9.

## Standing rule (owner, December 15, 2026)

"Don't start fable sessions without my permission." Ask the owner before creating any session on that model; other models need no permission. The races planning session (session_019d7yQwcpedXxXLC9DCZtc9) was started on it before this rule; the owner was asked whether to keep it.

Also December 15: the owner relaxed the rule that strangers cannot find or challenge a person, for races and duels only (Online now, Challenge anyone, Race now with anyone, public race rooms), each on by default with a switch in Settings, Privacy. Add it to CLAUDE.md's standing rules when the plan lands.

## For later: being found by search engines and AI answers (owner, December 16, 2026)

The owner asked what can be done so search engines and AI can crawl the site and people find it more often. Already in place: robots.txt allows every crawler except named AI training crawlers (owner, October 31, plans/app.md 32); sitemap.xml with 4,266 addresses; JSON-LD on every page (WebSite with SearchAction, Organization, SoftwareApplication, WebPage, breadcrumbs, Book); a description and a link-preview card per page; book pages keep the first chapter in the HTML. To do, after the races work:
1. Check Cloudflare's zone settings (Bot Fight Mode, "Block AI bots", AI Crawl Control) do not block search and answer crawlers (Googlebot, Bingbot, OAI-SearchBot, ChatGPT-User, Claude-SearchBot, Claude-User, PerplexityBot). Read only; ask the owner before changing.
2. Ask the owner whether the training-crawler block stays (it keeps the site out of training data, not out of AI search answers).
3. The owner adds the site to Google Search Console and Bing Webmaster Tools (Bing feeds several AI answer engines) and submits the sitemap.
4. IndexNow ping on deploy, so Bing and others learn of changed pages at once.
5. /llms.txt: a short plain map of the site for AI tools.
6. An audit session: titles and descriptions unique and plain, one h1 per page, internal links, page speed (Core Web Vitals), FAQ structured data on guide articles, the About page as the clear answer to "free typing site".
7. Outside links: a few honest posts where typists gather, a listing in free-software and typing-practice directories.

## Races and duels kept forever (owner, December 16, 2026)

Race and duel results, recordings and logs are kept forever (until the person deletes their account), not 30 days. Measured: about 850 bytes per racer for a 45-second race; the account database was 2.5 MB. Folded into release 555 (races session). Rematch and Race again keep their own windows.

## Cloudflare plan (owner, December 17, 2026)

The account is on the free plan: Pages allows 20,000 files per deploy (site is about 16,700) and Functions about 10 ms of CPU per request. Keep builds at or below 18,500 files (the markdown gate checks it) and keep every Pages function far under 10 ms. Markdown copies only for reading pages; /.well-known/search uses a prebuilt sharded index.

## Shipped December 16 and 17, 2026

- Findability (no What's new): robots.txt welcomes every crawler; /llms.txt (7b7a34e54); IndexNow; Link headers on "/" and /.well-known/api-catalog (e96869308); Markdown copies for reading pages and /.well-known/search on a prebuilt sharded index (13b113ce5); post-build steps moved into eleventy.after because Cloudflare Pages runs Eleventy directly (55790722f); check-markdown guards it (6aac1e758).
- 554 replay fix; 555 no limits, races and duels kept forever; 556 account pictures everywhere and flag pole clear of the rank; 557 calmer race lobby; 558 search audit (db50be981; sitemap 4,694 addresses); 559 fix every mistake to finish; 560 cursor glide; 561 whole-word credit; 562 steadier race and quieter replay (aed7aa92, site and Worker deployed).
- Open: races session fixes six calm@accounts ceilings (/menu/compete/all/, /guide/all/, /changelog/), then a phone and desktop survey. Owner's steps: Cloudflare URL Rewrite rule for Accept: text/markdown on the six copied sections; DNSSEC (Cloudflare, then Porkbun DS record); Google Search Console and Bing Webmaster Tools sitemap.

## Shipped December 19, 2026

- 563 (26ea40ab): no flash of the standard test when a race opens; typing stops at a mistake in runs that must be clean (races, duels, ranked, leaderboard tests); no options button on race and replay screens.
- 564 (541f5005): a race's result on one screen, one line a racer, a sheet per racer (social/racer-sheet.js); no Next test on race or duel finishes.
- 565 and 566 (8580d727): a quieter replay (controls take the tab bar's place on phones; Share holds the link and the video) and a shorter Duels page.
- 567 (1e5a973e): every i sheet in plainer words, about 15,900 words down to 13,200. Three calm raises of one control each, approved: vote sheet 390 on, pins sheet 390 both and 1440 on.
- 568 and 569 (164f30ba): inbox and Your boards; Number pad takes Space as the break and fits its columns to the longest figure; a timed race against a past run ends at the text's end.
- 570 (5d2de6d9): Brackets and Relays rows on Camps; guide claims and questions for Online now, Race now and the daily race; /sw-reset/ and /you/friends/people/ exempt from menu-coverage with reasons; the replay's calm count no longer wobbles (race text is content).
- Check fixes on main: texts-account reads accounts.md (47b06c0f); check-coach's quarter test types whole words after 561 (79c41685).

Owner answers, December 19: "do what is best" for both open questions. Number pad keeps figures to the right, as a ledger sets them (no change). The word lists sheet: each list's line moves to its own sheet, as release 571 (copy session, session_019d7yQwVrwr2jusDYPYtRqF).

Disk: the main tree's .cache/html-min had grown to 21 GB and filled the disk; it was deleted with other old build output and is made again as needed.

## Shipped December 20, 2026

- 571 (146d6c193): each word list's line on its own sheet. Coach check fix 79c41685.
- 572 (8e1b66e27): the public-domain year in one place, src/assets/js/engine/public-domain.js, PD_LAST_YEAR = 1930; check-pd-year refuses a year ahead of the date. Contact form now says "before 1931". Your word lists' opening reworded so Ask the guide finds it (main had the miss too). A send_later reminder fires 2027-01-01T08:00Z (trig_01LB7n8uqtHxLDH7niXqY69W) to move the year to 1931.
- 573 (48b03e577): ranked.js boardPlainLetters; verifyRun takes the accent rule from the board, never the caller; quote board replays play as the quote. Site and Worker deployed 09:32 UTC.

## Rating and competition plan (owner decisions, December 20)

- Plans on task/rating-plan (d7c09f06 and later): plans/rating-and-competition.md and plans/race-and-replay-polish.md. Board https://claude.ai/artifact/XLKcthoDx7YwysHhgjUUsC (v6).
- Rating counts the best 250 runs: place n weighs 0.97^(n-1), never less than 0.01; at most 75 a kind, 15 from 15-second tests. 250 runs at 67 make 2,277.
- The twelve earlier decisions approved as recommended (leagues Lowland to Summit, XP retired for measured speed, "12th of 19" until 30 rated then "top 8%", and the rest).
- Replay speed colors: letters by default, a setting for words. Flags board under Leaderboards (flags, never countries), with place by flag on the profile Performance card, and one new privacy sentence.
- Shift and Enter goes back to a skipped text; idle racers move to watching after 20 seconds.
- Next: P1, the rating everywhere. Then Verified and Report, the standing systems, matchmaking, dialogue, songs, long facts, the 1931 works.

## Sessions

- All child sessions archived on December 20 at the owner's word, and the Quarters session too (its two set-aside 3D branches kept on claude/compassionate-gauss-49c9wr, 9295e66d9). No more push notices to Quarters.

## Shipped December 20, 2026 (evening)

- 574 to 577: the race replay, one column at every width (577 removed 574's container query, which collapsed the replay on a race's own link); 575 Copy code on a duel's card; 576 a day's runs on Stats on two lines.
- 578 to 580: the rating, phase P1 (best 250 runs at 0.97 a place, floor 0.01; points = speed x difficulty x length; caps 75 a kind and 15 of 15-second tests; Monday recompute; seasons freeze; This season / Last season). 0102 added rating_runs, text_difficulty, rating_jobs; 0104 dropped rating_texts and rating_public in its own push (629917a41) after the 580 Worker ran. 579's first push failed to build on Cloudflare (info-sheets: the #rating opening led into a list); fixed in c44fe9b8c. Lesson: build every release here before pushing, whatever the session reports.
- 581: everything the project made is CC0, the name, the mascot and every picture included (owner: "Everything free to the public domain. Including the name and what not"). New README, CONTRIBUTING, CODE_OF_CONDUCT, SECURITY, .github issue forms (bug, idea) and PR form; PARITY.md removed. The history holds no keys (scanned all 5,386 commits).
- 582: race screens on a phone: Recording on its own line under a recording's name; in the lobby it replaces Ready/Not ready; the quiet button rows use one column a button (auto-fit with minmax(0,1fr) sized them as slivers, 122 px tall). live-finish's first-screen ceiling raised 13 to 15 at 390 (the footer rose onto the first screen; nothing new).
- task/no-allusions (session_019d7yR1BQ3Wnvq7uFW3xXgx): 143 files reworded so nothing alludes to another typing site; public-clean has a new "described" group. Shipping after gates. After it ships, rename release 522's live board post to its new title, "How GuerillaType compares", so the hand-applied seed does not add a second post.

## For the owner (GitHub settings this session cannot change)

The proxy refuses repository settings writes. In the repository's Settings:
1. General, Features: turn on Issues (the forms are ready). Turn off Wiki.
2. Security, "Private vulnerability reporting": Enable (SECURITY.md points to it).
3. About (the gear on the main page): description "A free, all-in-one typing site to learn, compete, play and enjoy typing. Public domain (CC0).", website https://guerillatype.com, topics typing, typing-practice, typing-test, touch-typing, eleventy, cloudflare-workers, public-domain, cc0.
4. Optional: Branches, a rule on main requiring a pull request, only if the maintainer's own pushes are allowed to bypass it (this session ships by pushing to main).
