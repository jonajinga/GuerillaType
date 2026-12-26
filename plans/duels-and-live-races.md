# Duels and live races

Written December 10, 2026, from a survey of main at release 394. The owner approved it the same day (the answers are at the end); building starts with D1. The owner asked for two things, in this order of urgency: make the duels the site has today better, more used and easier to find (Part A), and plan the live races decided in principle on November 24, 2026 (Part B). Part A ships first. The board for this plan is a private page; the coordinating session holds its link.

Release labels here (D1 to D10, L1 to L9) are working names. Each takes the next free number when it is built.


> **Kept for good (the owner, December 16, 2026; release 555).** Finished races and duels, their results, recordings and keystroke logs are no longer swept after 30 days: they are kept, so any past race can be watched again, and they go only when the account does. Feature windows, such as Rematch within 30 days, are unchanged. Where a decision below says 30 days, read it as the record of what was decided then.

## Part A. The duels the site has today

### A1. What exists

Three things on the site are a duel in all but name, and each has its own door.

| What | How it works | Where it starts |
|---|---|---|
| A duel between friends (release 35) | The service picks 25 fresh words. Each of the two types them once, within 24 hours, and both read the result in the inbox. Handicap, best of three and Rematch belong to it. | Friends, on a friend's row |
| An open duel (release 97) | The maker asks for 25 fresh words, types them, and gets a link that works for 7 days. Anyone who opens it types the same words against the maker's run, drawn as a second cursor. | The Open duels page, `/d/` |
| A run sent to a friend | A run just typed goes to a friend's inbox as "a run to beat". The friend types the same text against it. | The results card, under More, as Send to a friend |

Every run that counts is replayed by the account service (`workers/api/src/social/replay.ts`), so nobody's numbers are taken on trust. No words travel, only numbers.

### A2. Where a duel is offered, and the presses each path takes

Counted on a phone, from a finished test, to the moment the other person can be told.

| Path | Presses | Runs typed | Pages crossed |
|---|---|---|---|
| Open duel: Compete, Open duels, Make one, type, Open the duel, Share the link | 5 | 1 more | 3 |
| Friend duel: You, Friends, Duel, Send duel, type | 4 | 1 more | 3 |
| Send to a friend: More, Send to a friend, the friend | 3 | 0 | 0 |
| Duel on a friend's quote run: the shared run's page, More, Duel on this text, type | 3 | 1 | 2 |

Where a duel is not offered at all:

- **The results card.** Every run ends here, and the card never says the word. The plan for release 97 put Duel me under More; it was not built.
- **A person's public page.** It offers Add friend and nothing else.
- **The Library.** Only a quote with a board of its own can be dueled, and only from a friend's shared run.
- **The You page and the home page.** Duels are reached through Friends or the inbox.
- **The menu** has one row, Open duels, under Compete.

### A3. What a person sees, step by step

- **The link preview.** "BrassKestrel482 challenges you: 87.40 wpm", with the build's card for that speed. It is sound. It does not say how long the text is.
- **The challenger's first screen.** A page between the link and the text: a title, a sentence of 28 words, a switch (signed in) or a status line and a Sign in button (signed out), and Type. A visitor from a link must read a page and press once before the first key.
- **The run.** The maker's run is a second cursor. This is the best part of the feature and it is shown to nobody until they have pressed through.
- **The finish.** One sentence: "Sent. You typed 91 wpm; BrassKestrel482 typed 87 wpm. You were faster." Then one button, Open the duel, which leads back to the page just left. A challenger in an open duel has no Rematch, no way to answer, and no duel of their own to make. It is a dead end.
- **The notice to the maker.** One notice, when the duel closes, up to 7 days after the first person took it: "Your open duel has closed: 3 people took it." The maker hears nothing while it matters.
- **Rematch.** Between friends only, on the result and in the inbox. It works well.
- **When nobody has dueled.** The duel's page says "Nobody has taken it yet." The list says "No open duels right now. Make one and it is the first." Seven days later the inbox says "Your open duel has closed. Nobody took it." Nothing suggests sending it again or to someone else.
- **A record.** There is none. A duel between friends is deleted after 30 days and leaves no count of wins. Nothing about duels shows on You, on Stats or on a profile.

### A4. Why duels are used little

1. The door is far from where people are. Nobody finishes a test on the Compete menu.
2. Making one costs a second run and three pages before a link exists.
3. The maker waits up to a week to hear, so the loop never closes while both still care.
4. The person who arrives from a link meets a page of words before the game.
5. The finish leads nowhere, so one duel never becomes two.
6. Three features with three names split what use there is.
7. Without a record there is no reason to come back to the same rival.

### A5. The changes, in ranked order

Each is one release. The ranking is by the use I expect, reasoned as: how many people pass the new door, how likely they are to press, and whether the change makes one duel lead to another. The numbers behind the reasoning are the site's own: one results card for every run typed, against one menu row.

| Rank | Release | What changes | Why it ranks here | Size |
|---|---|---|---|---|
| 1 | D1 | Duel on the results card | The door moves to the one screen every run ends on | M |
| 2 | D2 | The maker hears at once, and anyone who dueled may be answered | Closes the loop while both still care; every take becomes a reason to return | S to M |
| 3 | D3 | The link opens on the text | The person arriving from a link is the newest visitor the site has; one page and one press fewer | M |
| 4 | D4 | A finish that leads on: Rematch and Pass it on | Turns one duel into a chain; the challenger's run becomes the next link with no second run | M |
| 5 | D5 | The run just typed is the duel | Removes the second run from D1, the largest cost left | M to L |
| 6 | D6 | Duels, one page: what waits for you, your duels, your record | A home to return to, and the record that makes a rival | M |
| 7 | D7 | The duel of the day | A duel for the person with no friend on the site yet, on the daily text | M to L |
| 8 | D8 | Duel from a person's page and from any friend's row | A door wherever a handle shows; fewer people pass it than pass the results card | S |
| 9 | D9 | Duels on Library texts | Quotes first, since the service already holds them; then the daily, weekly and year texts | M |
| 10 | D10 | A standing duel on a personal best | A duel that never closes on a profile; it needs D5 and D6 first | M |

D1 to D4 are the first four releases to build, ahead of anything live. D5 and D6 follow. D7 to D10 may be taken in any order after that, or set aside.

Before D1, one small step with no release: the owner's desk gains four counts from tables it already has, so each release can be judged. They are duels made a day, the share of them taken at least once, the hours from made to first taken, and rematches a day. These are totals, never per person, and stay on the desk.

#### D1. Duel on the results card

- The quiet row under Next test and Share gains **Duel**, with the `swords` icon, between Repeat and More. It shows after a run that was saved, in a build with accounts. It never shows after a lesson, a drill, a game or a failed run.
- Duel opens one sheet. On top, the test: "25 words". Then **Anyone with the link**, and under it the person's friends, most recent first, at most five, with All friends as the last row. Signed out, the sheet says what a duel needs and offers Sign in.
- Choosing a row makes the duel and starts its text at once, on the practice page, as Next test would. The text is a fresh one of the same length as the test just typed when a duel can be that length (10, 25, 50 or 100 words), and 25 words otherwise.
- When that run ends, the results card is the place to share it. It shows the link, **Share** and **Copy link** in the card's own block, where "Sent. Your duel is open for 7 days: share its link from the duel's page." stands today. For a friend, it says the friend has been asked. Nobody is sent to another page.
- Send to a friend leaves More, since Duel now does its work (plans/quiet.md, decision 2: duplicates may be merged). The inbox keeps reading old "run to beat" notices.
- From a finished test: Duel, a row, type, Share. Two presses and a run before the share, where there were five presses and three pages.
- Files: `pages/practice-boot.js` (the row, near `tt-practice-missed`), a new `social/duel-sheet.js`, `pages/duel-run.js` (the OPEN and DUEL blocks gain the share step), `workers/api/src/social/open-duels.ts` and `duels.ts` (a `board` in the request, held to the four lengths), `results-card.css`.
- Gates: `open-duels`, `results-card`, `calm` (the card's controls rise by one and its More menu falls by one), `voice`, `screen-reader`, `no-cut`, `typing-perf`, both builds.

#### D2. The maker hears at once, and may answer

- When someone takes an open duel and is counted, the maker gets a notice then: "CedarHeron219 took your duel: 91 wpm to your 87." The first take is told at once. Later takes on the same duel are gathered into at most one notice a day: "4 more people took your duel. CedarHeron219 is fastest."
- The notice carries **Rematch** and **Add friend**. Rematch here is new: it may be pressed by either of two people who have dueled each other in the last 30 days, friends or not. It makes an ordinary duel between the two on a fresh text. Nothing but the fixed notice travels, and a block on either side stops it.
- A new switch in Settings, under Privacy: **Rematches from people I dueled**, on to begin with. Off, only friends can ask.
- Push follows the inbox's own switch, Duels and races, which is on to begin with.
- The closing notice stays as it is, and gains **Make another** when nobody took the duel.
- Files: `open-duels.ts` (`run` calls `putNotice`; a `told_first` column and a daily gather in `sweepOpenDuels`), `duels.ts` (`rematch` accepts a pair who share a counted open duel), `pages/inbox-page.js`, `social/push-rules.js`, `settings-copy.js`, the privacy page.
- Gates: `open-duels`, `inbox`, `push`, a Worker test for the gather and for the block, `voice`, both builds.

#### D3. The link opens on the text

- `/d/<code>` for anyone but its maker is the test itself. Above the text, one line: the maker's picture, codename and speed, and the length of the text. The maker's cursor waits at the first letter. The first key starts the run.
- Signed in, **Count my run** sits on that line's row as a switch with its one sentence under it, as the owner's answer Q11 requires: the choice is still made before the run.
- Signed out, the line under the text reads "Signed out, your run stays on this device." The Sign in button moves to the finish, where a person has a reason to press it.
- The link preview's words gain the length: "BrassKestrel482 challenges you: 87 wpm on 25 words." The card is the build's, as now.
- An ended or unknown code keeps today's page.
- Files: `src/d.njk` and `functions/d/[[code]].js` (the challenger's address answers with the practice shell), `pages/duel-run.js`, `lib/og/link-meta.js`.
- Gates: `open-duels`, `short-links`, `calm` (one page fewer to measure, one typing state more), `typing-perf`, `screen-reader`, both builds.

#### D4. A finish that leads on

- The verdict becomes a list of two rows, the faster first: place, picture, codename, speed and accuracy. The winner's row carries the `trophy` icon. One sentence is gone and nothing is said twice. This is the same list a live race ends on (Part B), so the two finishes look alike.
- Under it, at most three actions:
  - **Rematch**: a new duel between the two (D2's rule). Primary when the person lost.
  - **Pass it on**: the run just typed, already replayed and kept by the service, becomes the person's own open duel on the same text. They get a link with their speed on it and need no second run. Primary when the person won.
  - **Add friend**, as on a friends' duel since release 83.
- **Watch the replay** sits under the list as a quiet link. Both runs are kept as keystroke logs, so the two cursors can be played back together through the same text, with the site's replay player (`share/replay.js`). See B4a.
- Signed out, the actions are **Type it again** (a signed-out run may be typed as often as wanted, since nothing is kept) and **Sign in to be counted**.
- A duel made by Pass it on keeps the code of the duel it came from, so its page can say "From BrassKestrel482's duel" and the maker's page can count how far theirs went: "Passed on 3".
- Files: `open-duels.ts` (keep a counted challenger's log beside the run, as the maker's is kept; `POST /duels/open/:code/pass`; a `parent` column), `pages/duel-run.js`, a shared `social/place-list.js`.
- Gates: `open-duels`, `results-card`, `calm`, `voice`, `screen-reader`, a Worker test that a passed-on duel replays and that a run not counted cannot be passed on.

#### D5. The run just typed is the duel

- After D1 a person still types a second run to make a duel. This release removes it for the common case.
- The service cannot take a text on trust, and no free text may travel. So the browser sends the run's words as numbers: each word's place in the site's own frozen list for that language (`engine/ranked-words.js` and `ranked-words/`), with the keystroke log. The service builds the text from the numbers, replays the log against it, and keeps the result. Only numbers travel, and every word is one the site wrote.
- It applies when the run was a plain words test of 10 to 100 words, every word is in the frozen list, and the settings that change how keys are judged are the ones a ranked run uses (`RANKED_PREFS`). Otherwise Duel does what D1 does.
- In the sheet the test line then reads "This run: 25 words, 87 wpm", and choosing a row sends it. The link is ready on the card with no run between.
- This touches how a run is described to the service, not how a test is drawn, so the typing page's own code does not change. It needs the owner's word because it lets a run typed outside a duel become one.
- Files: a new `engine/word-numbers.js` shared with the Worker, `open-duels.ts` and `duels.ts` (a `words` field in place of a seed; the text is stored as numbers), `social/duel-sheet.js`.
- Gates: `open-duels`, a Worker test for a word outside the list, a wrong count and a forged log, `typing-perf`.

**Shelved, December 11, 2026, and restored the same day.** D5 was built (branch `task/duels-d5`) and then set aside, for two reasons its first gate run and its review brought out. The frozen ranked list holds only 500 of the practice list's 1,000 words, so the numbers had to index a copy of the current list. And when the browser chooses the numbers, a person can compose a text of their own from those thousand words, type it, and send it as a duel, which the rule that no free text travels does not allow; the recommendation in question 6 missed this. The owner restored it the same day: "Your concerns over D5 are overridden, I'm not concerned about users making their own unkind message that way. They can always be reported." It ships as release 419, ported onto the Duels page, with a Report link under the finish of a duel made from a run (the contact form's Report a problem, with the duel's address in Which page?), shown to anyone but its maker.

#### D6. Duels, one page

- `/d/` is titled **Duels** and holds, in this order: **Waiting for you** (duels to type, rematches asked), **Your duels** (open ones, each with its speed, how many took it and Copy link), **Your record**, and **Open duels** (today's list, with its one line of controls).
- **Your record**: one row for each person dueled, most recent first: picture, codename, and the count, written "3 to 1". Press a row for the last ten results against that person. A new table keeps the counts after the 30-day sweep takes the duels; it holds two account numbers and three counts and no run.
- The record between two people shows to those two only. A person's public page shows a viewer their own record against that person, as one row. A switch in Settings, under Privacy: **Keep my duel record**, on to begin with; off, the counts are deleted and no more are kept.
- The menu's row under Compete reads Duels. The You page gains a Duels row whose value is the number waiting, when there is one.
- Files: `src/d.njk`, `pages/open-duel-page.js`, `navigation.js`, a migration for `duel_record`, `duels.ts` and `open-duels.ts` (each result adds to the record), `src/u.njk`.
- Gates: `open-duels`, `menu-coverage`, `calm`, `anchors` if a guide heading moves, the privacy page's gate, both builds.

#### D7. The duel of the day

- The daily text is one text for everyone, the service already replays every ranked run of it, and their logs are kept as proofs. So a duel on it needs no friend and no link.
- On the daily text's results card, and as a row on Duels: **Today's duel**. The service picks one counted run of today's text a little faster than the person's own average, by 3 to 8 percent, from people who have not turned off the new switch **Let others duel my daily run** (on to begin with, in Settings under Privacy). The person types the text against that run as a second cursor, by codename.
- One a day. The result joins the record as a row of its own, "Daily duels", written 12/20: won of typed. No streak is kept, so a day missed costs nothing.
- The owner's own example was a weekly duel on the text of the day. Daily fits the text better, since it changes each day; a weekly one on the weekly passage is the same machinery and can follow.
- Files: a new `social/daily-duel.ts`, `lb/` for the choice of run, `pages/ranked-run.js`, the Today page's row.
- Gates: a new `daily-duel` gate, `leaderboards`, `today`, the privacy page's gate.

#### D8. Duel from a person's page and from any friend's row

- On a friend's public page, **Duel** stands beside Friends. One press makes a plain duel and starts its text. Handicap and Best of three stay on the sheet behind Friends' More.
- On the page of someone who is not a friend, nothing can be sent, as today. If that person has an open duel on the list, the page shows it as one row: "Open duel: 87 wpm on 25 words", with Take.
- The same Duel button goes wherever a friend's row has room for it: the feed and the leaderboards' Friends view.
- Files: `src/u.njk`, `social/people-row.js`, `discover.ts` for the open duel on a profile.

#### D9. Duels on Library texts

- **Quotes first.** Each of the 3,904 quotes with a board of its own can already be a friends' duel, but only from a friend's shared run. The results card after such a quote gains Duel by D1's rule, and since the service holds the quote, the run just typed is the duel with no second run, without waiting for D5.
- **Then the fixed texts:** the daily, the weekly passage and the text of the year, the same way.
- **Release 476 shipped quotes:** a quote with a board of its own has Duel on its results card, and the run just typed is the duel (a friends' duel or an open one), with no migration. The fixed texts are not built: the practice page has an unranked run of the daily text only, none of the weekly passage or the text of the year, and the service would need a rule for which seeds a duel on those boards may take; the owner decides.
- **Poems, parables, speeches and book pages** are not in the service today. They could be dueled if the service fetched the site's public file for a text and checked it against a list of hashes made by the build. That is a release of its own and is not ranked here; ask for it when quotes show whether people want it.

#### D10. A standing duel on a personal best

- One duel for each person and test length that does not close: "Beat BrassKestrel482's best: 112 wpm on 25 words." It shows on the person's public page, and on Duels under Your duels.
- Its recording is the run that set the personal best, when that run can be rebuilt by D5's rule. A new best replaces it.
- It counts takers the way an open duel does, and the page says how many beat it: "Beaten 2/14".
- It starts on, by the owner's rule of November 23, 2026, and is turned off on Edit public page.
- Built as release 477. The switch, Standing duels, sits in Settings under Privacy beside the other duel switches, not on Edit public page.

### A6. Words and rules that hold through Part A

- One word: **duel**. Open duel stays the name for one anyone can take. "Race" is kept for Part B, where people type at the same time.
- Every new switch starts on and has a line on the privacy page.
- Handles are generated. No text a person writes travels. A notice is a fixed sentence with numbers and codenames in it.
- Text is never cut off: a codename in the place list wraps under its picture at 390 px rather than ending in dots.
- Each release adds its What's new entry and its `CHANGELOG.md` entry in the same commit, and changes a pinned sentence with its gate.

### A7. Sharing (the owner, December 10, 2026: plan on great sharing options)

Sharing is how a duel finds its second person, so it is planned as part of each release above and not as a release of its own. Everything goes through the one share sheet the site has (release 94, `share/share.js`): the card on top exactly as it will be sent, Size, Share without my name, Share as the one primary action, and More ways to share. No second sheet is made.

**What can be shared, and when it is offered.**

| Moment | What goes out | Where the button is | With |
|---|---|---|---|
| A duel is made | The invitation: "Beat my 87 wpm on 25 words", the link | The results card's own block (D1) | D1 |
| A duel is finished | The result: both rows of the place list, and the link to take it or watch it | The finish, beside Pass it on (D4) | D4 |
| A live race is waiting | The invitation: "Race me now", the link, and a QR code | The lobby (B3) | L2 |
| A live race is finished | The result: the whole place list, up to eight rows | The finish | L4 |
| A replay | The link, which opens on the replay; later, the race as a video | The replay's own line of controls | D4, L5 |
| A record | "3 to 1 against CedarHeron219" | The record's page (D6) | D6 |

**The cards.** Four new kinds for the one renderer (`lib/og/card.js`): a duel's invitation, a duel's or race's result, a race's invitation, and a record. Each comes in the three sizes the sheet has (Wide, Square, Story), follows the person's theme, and carries "guerillatype.com". The Story size carries a QR code to the link, since a story's link cannot be pressed. A result card is the place list as the site draws it: place, picture, codename, speed and accuracy, with the `trophy` on the winner, and one line under it naming the test. Cards are drawn in the browser, as every card has been since release 94, so nothing is uploaded.

**The lobby's QR code.** In a live lobby the link shows beside a QR code large enough to scan from across a room, so a class or a group in one place can join from their phones. It is the site's own encoder (release 96).

**The link does the right thing for whoever opens it.** One address, `/d/<code>`, at every stage. Before the maker has left, it is the lobby. After, it is the duel to take. Once the opener has typed it, or the race is over, it is the result with Watch the replay. Nobody shares a different link for a different purpose.

**Link previews.** The preview's words come from the duel's public facts (`lib/og/link-meta.js`, cached five minutes), one fixed sentence for each stage:

- Open: "BrassKestrel482 challenges you: 87 wpm on 25 words."
- A live race waiting: "Race BrassKestrel482 now: 25 words."
- Finished: "CedarHeron219 won at 94 wpm. Watch the replay."

The preview's picture is one of the build's cards, as now. Three are added to the 38: Duel, Live race and Replay. A card drawn for each link on the server still waits, as release 98 decided, since the free plan allows too little computing for it.

**Ways out.** In the sheet's order: Share (the device's own share menu, with the card attached where the device allows it), Copy link, Copy the image, Save the image, the QR code, and the destinations the sheet already lists. The words sent with a link are a fixed sentence from the site, such as "Beat my 87 wpm on GuerillaType." The person may change them in their own app; the site carries no words of theirs.

**Inside the site.** A friend chosen on the Duel sheet is told in the inbox, with a push if they allow it. That is sharing too, and it needs no link.

**A race as a video.** The share sheet already makes a video of a run. With L5 it can make one of a race's replay: the text, every cursor and the place list, in the three sizes, drawn in the browser. It is the piece most worth posting and the largest to build, so it follows the replay and is not promised with it.

**Other people's codenames on a card.** A result card names everyone in the race. By the owner's rule of November 23, 2026 that starts on, with a switch in Settings, under Privacy: **Show my codename on others' result cards**. Off, the person's row reads "A racer" and has no picture. Share without my name still hides the sharer's own.

**Signed out.** A signed-out challenger can share the duel's link and a card of their own result drawn on their device. Their run is not kept, so there is no replay of it to share.

**Counting.** The duel's pages load no analytics, since the address is the code. What sharing brings is counted from what the service already knows, on the owner's desk: duels taken for each duel made, and how many were passed on.

**Gates.** `share-sheet`, `share-flow` and `share-local-png` (each new card, three sizes, two themes, byte for byte against Node), `short-links` and `open-duels` for the three previews, `pictures`, `calm` for the sheet, and a card test that a codename never shows for a person who turned the switch off.

## Part B. Live races

### B1. What is already decided (November 24, 2026)

Cloudflare Durable Objects, SQLite-backed, with the Hibernation API. Fixed-shape messages only: position, speed, a phrase from the site's list, a handle. Never free text. Muting and blocking are enforced in the room. Results come only from the replay check. Live parts appear only in the accounts build. A signed-out visitor may join from an invite link, with a handle generated for that visit. Presence starts on and can be turned off, and the privacy page says how. The site falls back to the recorded duel when a room cannot open. A new `check-live` gate runs two browsers against `wrangler dev`.

The order: live duel, live group race and watching, live inbox and presence, open races matched by speed, then camp and class races. The first two are planned in full below, the next two in outline.

The account service already runs two Durable Object classes for Talk with the founder (`workers/api/src/chat/`, `ChatRoom` and `FounderHub`, tag `chat-v1`). Live races follow their pattern: the Worker lets a socket in, the object uses the Hibernation API, and what must last is written to D1.

### B2. One feature, two ways to meet

A live race is not a second feature beside duels. It is the same duel when both people are there.

- The door is the same: Duel on the results card (D1). The sheet gains one switch on top, **Live**, on when the service can open a room.
- The link is the same: `/d/<code>`. If its maker is in the room when a person opens it, the page is the lobby. If the maker has gone, the page is the recorded duel of D3, against the run the maker left.
- The other person is the same shape on the screen: a second cursor in the text. In a recorded duel it plays from a log. In a live race it plays from positions as they arrive. The same code draws both (`engine/pace-caret.js`), fed by a list of times that is complete in one case and still growing in the other.
- The finish is the same place list (D4), with the same Rematch, here named **Race again**.
- The record (D6) counts both.
- A maker who waits in a lobby and tires of it presses **Type it now**. Their run becomes the recording, the room closes, and the link is an ordinary open duel. Nothing is lost.
- When a room cannot open, for any reason, Live is off and the duel is recorded. The person is told nothing has gone wrong, because nothing has.

A small mark tells the two apart wherever it matters: the `radio` icon and the word Live for a race in real time, and no mark for a recording.

### B3. What a person sees: the live duel

**The invite.** Duel, on the results card. Live is on. Anyone with the link, or a friend. The page that opens is the lobby, and the link is already on it with Share and Copy link. A friend who was chosen gets the inbox notice "BrassKestrel482 asks you to race now", with Join, and a push if they allow it. After step 3 (presence), a friend who is on the site sees it at once.

**The lobby.** The title is the test: "25 words". Under it the seats, one row each: picture, codename, and at the row's end a `check` when that person is ready. An empty seat reads "Waiting". Then **Ready**, the primary button, which has focus. A second row holds **Say**, a pop-up button that opens the site's phrases, and **Leave**. The maker also has **Type it now**. When both are ready the countdown starts by itself. A lobby with one person in it closes after 15 minutes; the page then offers Type it now.

**The countdown.** Five seconds. The text appears at once, dimmed, with both cursors on the first letter, so both read the same first words for the same time. A large number counts 3, 2, 1 over the text for the last three seconds. Keys are held until it ends. With reduced motion the numbers change without moving.

**The race.** The person's own text and cursor, as in any test. The other person's cursor moves through the same text with their picture, 16 px, riding on it. Above the text on a computer, and under it on a phone, a place list of two rows: place, picture, codename, and speed so far. Nothing else is on the screen: no phrases, no buttons but Leave in the header. Leaving asks once.

**The finish.** When the person types the last letter their row shows their time, and the other cursor keeps going. When both are done, or the room's clock runs out, the place list becomes the result: place, picture, codename, speed and accuracy, the `trophy` on the winner. For a moment each row shows the browser's own figure, then the service's replayed one replaces it; they agree unless something is wrong. A run the replay refuses is listed last as "Not counted". Then **Race again** (primary; when both press it the same room starts a new countdown on a fresh text), **Say**, and **Add friend** when the two are not friends.

**Race again** keeps the room. It is one press each, and the second person sees "BrassKestrel482 wants to race again" on the button's own row.

### B4. What a person sees: the group race and watching

**The group race.** Two to eight seats. It starts from Duel with more than one friend chosen, from a camp's Races page (today's group race, release 41e, gains Live), or from a link. The lobby lists the seats; the maker presses **Start** once at least two are ready, and anyone not ready by the end of the countdown watches. The race shows every cursor on a computer. On a phone it shows the cursor just ahead of the person and the one just behind, and the place list shows everyone. The place list holds up to eight rows of one line each and never scrolls. The finish lists everyone, did-not-finish last.

**Watching.** Anyone with a race's link who arrives after it has started, and anyone not ready in time, watches. The watcher sees the text, every cursor, and the place list, and has no cursor of their own. The header shows the `eye` icon and the number watching. When the race ends a watcher may take a seat for the next one if a seat is free. The room's maker has a switch in the lobby, **Open to watch**, on to begin with. At most 20 may watch one race.

### B4a. Replays (the owner, December 10, 2026: people must be able to watch a race again)

- Every race and every duel can be watched again for as long as its results are kept, which since December 16, 2026 is for good (release 555). The finish has **Watch the replay**; so do the race's row in a record (D6), its inbox notice, and its link, which opens on the replay once the race is over.
- The replay is the watching view of B4 played from the kept keystroke logs, not from the positions sent during the race. So it is exact: every cursor moves, slows, errs and corrects as it did, on one shared clock that starts with each racer's first key, as the result was judged. The place list reorders as the replay runs and ends on the result.
- Controls, one line under the text: Play or Pause, a bar to move through the race, the time written 0:09 / 0:17, and a pop-up button for speed (0.5x, 1x, 2x). Space plays and pauses; the arrow keys step five seconds. With reduced motion the cursors step. A screen reader hears the place list's changes at most once every 10 seconds, as in a live race, and can read the final list at any time.
- Nothing new is sent to make it: each racer's log already reaches the service once, to be replayed and checked. The service now keeps the log beside the result (`live_race_runs.log`, and the logs open duels already keep) and serves it to the replay.
- Who may watch: whoever could have watched the race live. A race that was not open to watch can be replayed only by the people who were in it. A new switch in Settings, under Privacy: **Let others replay my races**, on to begin with; off, the person's cursor is left out of replays others watch, and their row shows the result alone.
- A guest's log is kept with the race for as long as the race (for good since release 555), under the codename made for that visit and tied to no account. This changes one sentence of B13 and one privacy line; see the open questions.
- A run the replay check refused is not played.
- Sharing: the replay's link is the race's own link. The share sheet's Make a video already draws a run as a video; a race's replay could use it later, and that is not planned here.
- It ships in two parts: the replay of a recorded duel with D4, since both logs are already there, and the replay of a live race with L5.
- Gates: `open-duels` and `check-live` each play a replay to its end and compare the last place list with the result; `calm` measures the replay as a state of the duel's page; `screen-reader`; a Worker test that a private race's logs are refused to an outsider and that the switch leaves a cursor out.

### B5. Fair starts across network delay

Two separate things make the start fair.

1. **The countdown ends at the same moment for everyone.** On joining, and again when the countdown is called, each browser asks the room for its clock three times and keeps the answer that came back fastest. That gives the difference between the browser's clock and the room's, to within a few hundredths of a second. The room sends one message, "start at this time on my clock", five seconds ahead. Each browser counts down to that time on its own clock. A slow message does not make a late start, because the start is a time and not an arrival.
2. **The result does not depend on the start at all.** A person's clock begins with their first key, as in every test on the site, and their speed comes from the service replaying their own keystroke log. A connection that delays the countdown by half a second costs half a second of waiting and nothing of speed. The winner is the faster typist, as in every duel.

Because of the second rule, the other person's cursor is drawn on the viewer's own run clock: where that person was this many seconds into their run. It is the recorded second cursor, fed live. When positions arrive late, the cursor moves on at that person's last speed for up to 1.5 seconds, then waits.

### B6. Dropped connections

- The run is the browser's own. Typing never stops because a socket did.
- The browser reconnects by itself, after 0.5, 1, 2 and 4 seconds and then every 5, for 30 seconds, with the seat it holds. The room sends the whole state on return.
- To the others, that person's cursor waits and their row shows the `wifi-off` icon, named "Reconnecting" for a screen reader. The icon is Lucide's and is not yet among the site's; it is added with L2.
- The finished run is sent over an ordinary request, not the socket. It counts if it reaches the service before the room's clock runs out plus 30 seconds, connected or not.
- If the room cannot be reached before the start, the page becomes the recorded duel.

### B7. Background tabs

- The countdown is worked out from the clock each time it is drawn, never by counting ticks, so a tab that was hidden shows the right number when it returns.
- A person whose tab is hidden at the start begins late and loses nothing of speed, by B5's second rule.
- Positions are sent as the person types, at most twice a second, and not from a timer, so a hidden tab sends nothing and wakes nothing.
- A watcher's hidden tab draws nothing. On return it asks the room for the state once.
- A run with a pause in it is refused by the replay, as today.

### B8. Cheating

- **The result is the replay's.** Positions sent during a race move cursors and decide nothing. A person who sends false positions fools the eye for a minute and is then listed by their real run, or as Not counted.
- **The text is not known early.** The room picks the seed when the countdown is called and sends it with the start, so everyone has had it for the same five seconds.
- **The room saw the race happen.** It notes when each person's first and last positions arrived. A log that claims a shorter time than the room saw pass, beyond two seconds of allowance, is refused. This is a check the recorded duel cannot make.
- **The replay's own checks hold:** the speed ceiling, the bot checks, a paused or short run, a run sent twice.
- **A socket that misbehaves is closed:** more than four messages a second, a message that fails its shape, a position past the end of the text or faster than the speed ceiling allows, three times.
- **One seat for each account.** A second tab takes the seat over and the first becomes a watcher.

### B9. Slow phones

- The live part loads only on a duel's page, and only when Live is on. A plain test loads none of it.
- Sending a position is never done in the key handler. The key handler writes a number; a paced sender reads it.
- Other cursors are moved with a transform on one layer, at most once a frame, and only when a position changed.
- On a phone a group race draws two other cursors, not seven.
- `typing-perf` runs a live race with seven scripted racers at four times CPU slowdown and holds the same per-key ceiling as a plain test.

### B10. Accessibility

- **Screen reader.** One polite live region with fixed sentences: "BrassKestrel482 joined." "Both ready. The race starts in 5 seconds." "Go." During the race, a place is said only when the person's own place changes, and at most once every 10 seconds: "You are 2nd of 5." At the end: "You finished 2nd of 5: 84 wpm." The place list is a real list with each row's text complete: "1st, BrassKestrel482, 91 wpm". Read aloud's level in Settings governs the race lines as it governs the test's.
- **Reduced motion.** Cursors step rather than glide, the countdown does not scale, and the place list reorders without sliding.
- **Keyboard only.** Ready has focus in the lobby and Enter presses it. Say is a pop-up button worked with the arrow keys. Escape asks to leave. During the race nothing but the text takes keys. At the finish Race again has focus.
- **Not by color alone.** Another person's cursor is told by the picture riding on it and by its row in the place list, not by a color. The person's own row is marked "You" in words.
- **Targets and text.** Every control is at least 44 px, and no text is under 12 px. A codename wraps and is never cut.

### B11. Limits

| Limit | Value |
|---|---|
| Seats in a duel | 2 |
| Seats in a group race | 8 |
| Watching one race | 20 |
| A lobby with one person | closes after 15 minutes |
| A race's clock | the time the text takes at 20 wpm, plus 15 seconds |
| Messages from one socket | 4 a second |
| A message | 256 bytes |
| Phrases from one person | 1 every 3 seconds |
| Rooms one account may open in a day | 30 |
| Races one account may type in a day | 100 |
| Rooms a signed-out browser may join in a day | 10 |
| A room's own storage | cleared 10 minutes after the race ends |
| Results in D1 | Kept, as a duel's (release 555; 30 days until then) |

The daily counts are vars in `wrangler.jsonc`, moved without a release, as the guide's and the chat's are.

### B12. Message shapes

Every message is JSON with a `t` and only the keys listed. A message with another key, a wrong type or a number out of range is dropped and counted against the socket. No message has a field a person can write in.

From a browser to the room:

| `t` | Keys | Meaning |
|---|---|---|
| `hello` | `v`, `seat` (a token, or none) | First message; asks for a seat or to watch |
| `sync` | `c` | The browser's clock, to be answered |
| `ready` | `on` | Ready, or not |
| `start` | | A group race's maker begins the round (L4) |
| `p` | `i`, `ms`, `e` | Position: characters typed right, milliseconds on the person's run clock, mistakes |
| `done` | `ms` | The last letter is typed; the log follows by request |
| `say` | `k` | A phrase, by its number in the site's list |
| `mute` | `n`, `on` | Stop this seat's phrases reaching me |
| `again` | | Race again |
| `away` | `on` | The tab is hidden, or back |
| `snap` | | Send me the whole state |
| `leave` | | Give up the seat |
| `watch` | `on` | The maker's Open to watch switch (L5) |
| `sit` | | A watcher asks for a free seat, in the lobby or after the finish (L5) |

From the room to a browser:

| `t` | Keys | Meaning |
|---|---|---|
| `room` | `kind`, `state`, `you`, `seats`, `watching`, `board`, `watch`, and for a group `maker`; and, while a race is under way, `seed` and `at` | The whole state. A seat is `n`, `handle`, `pic`, `rank`, `guest`, `ready`, `here`. `watch` is whether the race is open to watch; `seed` and `at` (the start on the room's clock) are what a late arrival needs to draw a race already under way, with `board`; the text itself is never sent (L5) |
| `sync` | `c`, `s` | The browser's clock back, and the room's |
| `seat` | `n` and what changed | Someone joined, left, is ready, is away |
| `start` | `board`, `seed`, `at` | The text, by board and seed, and the start time on the room's clock |
| `p` | `n`, `i`, `ms`, `e` | A seat's position, passed on as it came |
| `say` | `n`, `k` | A phrase, unless the listener muted that seat |
| `fin` | `n`, `ms` | A seat typed the last letter |
| `result` | `list` of `n`, `place`, `wpm`, `acc`, `ms`, `state` | The replayed results; `state` is counted, not counted or did not finish |
| `again` | `n` | A seat wants to race again |
| `watching` | `count` | How many watch. Sent to the lobby, the finish and the watchers, and to no racer during a race (L5) |
| `err` | `code` | Why a socket is about to close, or why a message was refused. L5 adds `no_watch` (not open to watch; the socket is closed), `no_seat` and `locked` |
| `wait` | `startsAt`, `more` | A Race now's start, put off by Wait longer, on the room's clock, and whether it can be put off again (release 552) |
| `look` | `list` | What the pictures of the people named wear, and their flags: each `handle` and `pic`, with `worn` and `flagCc` where there are any. Sent just before the `room` or the `seat` it is about, so a seat keeps its shape and a page from before it drops this message alone (December 22, 2026) |
| `no` | `handle` | The one asked to this race said Not now: who, and no more. Sent to the lobby alone, never once the race has started, and a page from before it drops this message (Asking, December 26, 2026) |

Speed is not sent. A listener works it out from `i` and `ms`. The room starts no timer and passes each position on as it arrives, so it can sleep between messages. Keep-alive pings are answered by the socket's automatic reply and do not wake the room.

### B13. The Durable Object classes and routes

| Class | One for each | Holds | Release |
|---|---|---|---|
| `RaceRoom` | race, named by the duel's code | Sockets of seats and watchers; the seats, the state and the results in its own SQLite; positions in memory only | L1 |
| `UserHub` | account | That account's sockets on every device; passes inbox notices on as they are written; knows whether the person is here | L6 |
| `RaceQueue` | speed band | People waiting for an open race; makes a `RaceRoom` when enough wait | L8 |

Routes on the account service, all under `/live/`:

| Route | Does |
|---|---|
| `POST /live/race` | Makes a room for a duel's code: `{ code, kind, seats }`. Signed in only. Spends one of the day's rooms. |
| `GET /live/race/<code>` with Upgrade | The socket. The Worker reads the session, or checks a guest's token; refuses a blocked pair; then passes the socket to the room with the person's number, codename, picture and rank in headers the browser cannot set. |
| `GET /live/race/<code>` | The public facts for the page: whether the room is open, how many seats, how many are here. |
| `POST /live/race/<code>/run` | `{ log }`. The Worker replays it (`checkedRun`), then tells the room the result by one call. The room adds its own check of B8 and sends `result`. |
| `POST /live/guest` | A codename and a signed token for a signed-out visit, good for two hours, for one room. |

The replay runs in the Worker, where a duel's already runs, and not in the room, so the room's work on each message stays tiny.

**Muting and blocking in the room.** A block is read from D1 by the Worker when a socket asks to join. A person blocked by the room's maker is told the race is not open. In a group race, two people of whom one blocked the other may both be seated, and the room hides each from the other entirely: no row, no cursor, no phrase. A mute lasts for the room and stops only phrases.

**A signed-out visitor.** From an invite link only. The Worker makes a codename from the site's generator, marks it as a guest's, and signs a token kept in the tab's session storage. A guest takes a seat, races, may send phrases and may race again. A guest's run is replayed so the place list is true and is kept with the race for its replay (B4a): no record, no board, no notice.

### B14. Migrations

`wrangler.jsonc`, one tag for each class as it arrives:

- `{ "tag": "live-v1", "new_sqlite_classes": ["RaceRoom"] }`, with the binding `RACE_ROOM`.
- `live-v2` for `UserHub`, `live-v3` for `RaceQueue`.

D1, each with the next free number:

- `live_races (code, kind, board, seed, maker_id, started_at, ended_at)` and `live_race_runs (code, user_id, place, wpm, acc, ms, log)`, kept with the duels (release 555; swept after 30 days until then).
- Four rows for the switches in the existing `opt_outs` table: `live_presence`, `live_watch`, `live_replay` and `duel_live`. No row means on.
- A day's counts in the table the other daily limits use.

Inside a `RaceRoom`: `seat (n, user_id, handle, pic, rank, guest, token_hash, ready, state, first_at, last_at, wpm, acc, ms)` and `race (k, v)`. An alarm 10 minutes after the end deletes all of it.

Nothing is deployed by hand: the account service deploys and applies its migrations on a push to main.

### B15. Does the free plan hold?

Cloudflare's own pages, read December 10, 2026 (Durable Objects, Pricing and Limits):

| Measure | Free plan, a day |
|---|---|
| Durable Object requests (requests, calls from the Worker, alarms; incoming socket messages count 1 for every 20; outgoing messages and pings are not counted) | 100,000 |
| Durable Object duration (128 MB for each object while it runs; an object that is idle and able to hibernate is not counted) | 13,000 GB-s |
| SQLite rows written in Durable Objects | 100,000 |
| SQLite rows read in Durable Objects | 5,000,000 |
| SQLite stored in Durable Objects | 5 GB in all |

The arithmetic for 200 races a day of five people, each race with a 30 second lobby, a 5 second countdown, a 60 second text and 3 people watching:

**Requests.** One racer sends about 130 messages: hello, 6 clock questions, ready, 120 positions at 2 a second, done, a phrase, again. At 20 to 1 that is 6.5 requests. Add 1 for opening the socket and 1 for the Worker's call with the replayed result: 8.5 for each racer, 42.5 for five. Add 1 to make the room, 2 alarms and about 3 for the watchers: **about 50 requests a race, 10,000 a day, a tenth of the allowance.**

**Duration.** If the room is counted only while it handles a message, as the pricing page's own hibernation example counts: about 670 messages at 2 milliseconds each is 1.3 seconds a race, 0.17 GB-s, **34 GB-s a day**. If instead the room were counted for every second from the first join to the last result, which is the worst the page allows: 130 seconds a race is 16.6 GB-s, **3,330 GB-s a day, a quarter of the allowance.** The truth lies between and holds either way.

**Rows written.** About 26 a race: the room, 5 seats, the start, 5 results, 2 alarms and the deletes at the end. **5,200 a day, a twentieth of the allowance.** Positions are never written.

**The free plan holds** for 200 races a day of five, with room to grow about four times before the worst case for duration is reached, and ten times on requests.

Three cautions:

1. These allowances are shared with Talk with the founder, which uses the same kind of object. Its use is small.
2. The account service's own allowance of 100,000 requests a day is the nearer limit, and it is shared with everything the service does. A race of five costs it about 16 requests: 5 sockets, 5 runs, 1 room and the page's facts. That is 3,200 a day. I could not read the service's present use from here. The owner's Cloudflare dashboard shows it, and it should be read before L2 ships.
3. Step 3, presence and the live inbox, is the step that could outgrow the free plan, because it opens a socket for people who are not racing. It is planned below so that a socket opens only on the pages that show presence. Its arithmetic must be done again with real numbers of signed-in visits before it is built.

When a day's allowance is spent, Cloudflare refuses the objects until midnight UTC. The site then does what it does whenever a room cannot open: every duel is a recorded one.

### B16. Privacy page lines

Each inside the accounts build's condition, and each pinned by the privacy page's gate in the same commit.

- "In a live race, your place in the text is sent about twice a second to the others in the race and to anyone watching, with your codename and picture. The letters you type are not sent while you race. When you finish, your keystroke log is sent once and replayed, as a duel's is."
- "A race's room forgets who was in it ten minutes after the race ends. The results are kept." (Release 555; it said 30 days until then.)
- "Anyone with a race's link can watch it. To stop that for your races, turn off Open to watch in the race's lobby, or Let others watch my races in Settings, under Privacy."
- "Signed out, you can join a live race from a link. The site makes a codename for that visit. Your run is kept under that codename, so the race can be watched again, and is tied to no account."
- "A race can be watched again at any time (release 555) by anyone who could have watched it. The replay plays each racer's keystrokes as they were typed, mistakes included. To keep yours out of replays others watch, turn off Let others replay my races in Settings, under Privacy."
- With L6: "Your friends can see when you are on the site, so they can ask you to race. To stop that, turn off Show when I am here in Settings, under Privacy."

### B17. Both builds

- The build with accounts off has no `/d/` page, loads no live code, and says nothing about live races anywhere. Every sentence about them sits inside `{% if site.accounts.enabled %}`.
- In the accounts build the live code is loaded on demand from a duel's page only.
- A var `LIVE_ON`, "0" or "1", turns every room off at once, as `GUIDE_ON` does for the guide. Off, the Live switch does not show and every duel is recorded.

### B18. Gates

- **`check-live`, new.** It starts `wrangler dev` for the account service with a local D1 and local objects, serves the accounts build pointed at it, and opens two browser contexts, one signed in and one signed out with an invite link. It checks: the lobby lists both; Ready on both starts the countdown; the two pages reach "Go" within 150 milliseconds of each other; each sees the other's cursor move; the place list changes order when the slower one is passed; both results are the replay's; a log with its times shortened is listed as Not counted; a socket cut during the race reconnects and the run still counts; a blocked person cannot join; a muted seat's phrase does not arrive; a third context watches and has no cursor; with the service stopped the page is the recorded duel; the live region's sentences; reduced motion; 390 px with no sideways scroll and no text cut off. It skips, saying why, in the build with accounts off.
- **Worker tests** (`workers/api/test/live-*.test.ts`, with the Durable Object test helpers): every message shape and its refusal, the rate limit, the seat rules, the room's clock, the alarm that clears the room, the B8 time check, hiding a blocked pair from each other, the guest token.
- **Existing gates** that read the changed files: `open-duels`, `calm` (the lobby, the race and the finish are states of the duel's page, each measured), `typing-perf` with seven scripted racers, `screen-reader`, `no-cut`, `theme-grid`, `voice`, `changelog`, `public-clean`, the privacy page's gate, and `release-check` in full before L2, since it adds a state to the typing page.

### B19. The releases, in order

| Release | What ships | Seen by visitors |
|---|---|---|
| L1 | `RaceRoom`, its routes, the message shapes, the limits, the Worker tests, `check-live` with scripted sockets. `LIVE_ON` is "0". | Nothing |
| L2 | The live duel between two signed-in people: Live on the Duel sheet, the lobby, the countdown, the race, the finish, Race again, Type it now, the fall back to a recorded duel. | Yes |
| L3 | Signed-out guests from an invite link; phrases and muting in the lobby and at the finish. | Yes |
| L4 | The live group race, 2 to 8, from the Duel sheet and from a camp's Races. | Yes |
| L5 | Watching: late arrivals, the count, Open to watch (release 482). Replays of live races (B4a, release 483). | Yes |
| L6 | `UserHub`: the live inbox and presence (outline below). | Yes |
| L7 | Race now from a friend who is here (outline below). | Yes |
| L8 | `RaceQueue`: open races matched by speed (outline below). | Yes |
| L9 | Camp relay and class races. Not planned here. | |

L1 is built as release 478 with `LIVE_ON` "0" (December 12, 2026): the room, its routes, the message shapes, the limits, migration 0092 for B14's two D1 tables, the Worker tests and the node half of `check-live`. The two-browser half of B18 comes with L2.

L2 is built as release 479 with `LIVE_ON` "1" (December 12, 2026): the live duel between two signed-in people on the typing page (`/practice/?live=<code>`, `pages/live-run.js`), the Live switch on the Duel sheet (`GET /live/status`), Join the race on `/d/<code>`, the inbox notice `live_duel` (`POST /live/race/<code>/ask`), the duel record on a finished live duel, and the two-browser half of `check-live`. Not in it: guests and Say (L3), groups (L4), watching and replays (L5). A reload in the middle of a race cannot rejoin it, since the room does not send the text again; the page offers the recorded duel.

L3 is built as release 480 (December 12, 2026): a signed-out visitor joins a live duel from its link (`/d/<code>` with a room open, or `/practice/?live=<code>`) as a guest, with a codename the service makes for that visit (`POST /live/guest`, the token kept in the tab for its two hours) and the daily limit for a signed-out browser answered in a plain sentence; Say, a pop-up button of the inbox's own phrases (`social/phrases.js`), and a mute button on each other seat's row, in the lobby and at the finish and never in the race (`live/say.js`, `pages/live-run.js`). A guest may send phrases and race again (Q11). A phrase shows under its seat's row for 6 seconds and is said as "<codename>: <phrase>". The Worker changed only in the limit's sentence, now computed from `LIVE_GUEST_DAILY`. Not in it: groups (L4), watching and replays (L5); a guest's run is kept 30 days with the race but nothing plays it yet.

L4 is built as release 481 (December 12, 2026): the live group race, two to eight seats, from the Duel sheet. With Live on, Race several friends turns the friend rows into a choice of two to seven, and Make the race opens a group room (`POST /live/race { kind: "group", seats: 8 }`) and sends each friend the `live_duel` notice, whose sentence ("<codename> asks you to race now.") fits both. A group never starts by itself: the browser message `start` (added to B12; refusals `not_maker`, `too_few`, `busy`) is the maker's, once at least two seats are ready, the maker counting. A seat not ready, or not here, sits the round out and reads "The race has started. You can join the next one."; after a race, Race again is a seat's Ready for the next round and the maker's Start begins it. The lobby lists every seat; the race draws every other cursor on a computer and, on a phone, only the one just ahead and the one just behind; the place list shows every racer, a row each; the finish lists everyone who raced, did-not-finish last, from the replay. A group race adds nothing to a duel record. Where the plan was silent: when a group's maker leaves or is gone, the lowest-numbered seat still here becomes the maker (`room` carries `maker`, a `seat` message with `maker: true` says who changes; the page says "<codename> can start the next race.") and the room closes only when nobody else is here; the ninth person is a watcher, as a third person is in a duel. Not in it: a camp's Races page (today's group race there is a 24-hour recorded race of a group with its own seed and results, `social/group-races.ts`, and a live room is named by an open duel's code and keeps its results in `live_race_runs`, so a Live choice there needs a second result path and is left for a release of its own); watching and replays (L5).

L5, first half, is built as release 482 (December 12, 2026): watching, without replays, which follow in a release of their own. A person who opens the link after the race has started, who comes when every seat is taken, or whose seat in a group was not ready at Start watches; the room sends a late arrival `seed` and `at` with `room`, and a watcher who comes after the finish gets the `result` list. The watcher's page (`live/watch-view.js`) draws the text, every cursor and the place list, with the `eye` and "N watching" in its header; a racer sees the count in the lobby and at the finish and never in the race (`watching`, B12). The maker's lobby switch Open to watch (`watch`, refusals `not_maker`, `busy`, `locked`) and Let others watch my races in Settings under Privacy (`GET` and `PUT /live/watch`, the `opt_outs` row `live_watch`, no migration) close a race to watching; a watcher already there when it is turned off is told and let go (`no_watch`). A watcher takes a free seat after the finish, or in a lobby, with `sit`, and is told the race is full of watchers by `full`. Where the plan was silent: a signed-out visitor watches with `?w=1` on the socket, with no guest codename and none of the day's guest joins, and Take a seat then asks for the codename; a seat sitting a group round out watches that round; the switch is refused while a race is under way, so nothing on a racer's screen changes. Not in it: replays of live races (B4a), `Let others replay my races`.

L5, second half, is built as release 483 (December 12, 2026): replays of live races. Watch the replay is at the finish of a live race, for racers and for watchers, and the race's link opens on it once the room is gone: `/practice/?live=<code>&replay=1` goes straight to it, and `/d/<code>` and a closed room's page ask `GET /live/replay/<code>?list=1` and, when a replay is kept, offer Watch the replay beside the recorded duel (a finished race's page offers both where both are true; the replay does not take the duel's place). The replay is the watching view driven from outside (`live/replay-view.js`, `live/replay-plan.js`) and plays each racer's kept log through the engine headless (`share/replay.js`), on one shared clock that starts with each racer's first key; the place list ends on the result. Controls, the keys, reduced motion and the 10-second spoken gap are as B4a says. The service route is `GET /live/replay/<code>` (`round`, `list`, `g`); who may fetch: anyone for a race that was open to watch, and only the people who raced for one that was not, which needed a column, `live_races.open_watch` (migration 0094, written when the countdown begins; default 1; safe before the Worker). Let others replay my races is `GET` and `PUT /live/replay-switch` and the `opt_outs` row `live_replay` (no migration): off, a person's log is left out for everyone else and their row shows the result alone, at the end of the replay. Where the plan was silent: the replay is of one round, the latest by default, with a button for each round the viewer may replay; a racer whose run was refused, did not finish, or whose log does not play to the end has no row in the replay (no run row exists for the first two), and a replay lists only counted runs; a person blocked by the room's maker, or who blocked or was blocked by a racer, sees nothing of that racer; a refusal to a closed race is a plain 404, the same as no replay. Left out: the replay of a recorded duel with D4 (B4a's first part): the maker's log is public to a challenger (`GET /duels/open/<code>/ghost`) and a challenger's log is kept (`open_duel_run_logs`) but no route serves a challenger's own log back, and a friends' duel keeps its logs for the duel's own life; the result page needs a new route with its own rules for who may fetch both, and the text rebuilt (a duel's words may be its own `words` column), which is more than a little new code. Nothing promises it. Not built, as B4a says: a video of a race, which is the next release. The race's row in a record (D6) and its inbox notice are not in this release.

A race as a video (A7, question 18) is built as release 484 (December 12, 2026): Make a video, under a race's replay, draws the replay in the browser with the run's own recorder (`recordCanvas` in `share/run-video.js`, now shared, with an abort signal for Cancel). The frames are drawn from the replay's plan (`live/race-frames.js`: the text, a numbered disc and bar for each cursor, the place list reordering, and the result held for under three seconds with the site's name), so the video and the replay cannot disagree. Sizes are the share sheet's Wide, Square and Story (1280 by 720, 720 by 720, 720 by 1280), kept in the same setting; the run's video has only the square, so these are new for videos. A race longer than 20 seconds plays faster with its speed on the frame, as a run's does, and the panel says so first. Names: the video draws the racers the replay was given, so a racer left out of the replay is left out of the video; the sheet's Share without my name is shown beside Make a video and makes the sharer's own row read "A racer". Show my codename on others' result cards is built: `GET` and `PUT /live/names-switch` and the `opt_outs` row `live_names` (no migration, a row only when off), which makes that person's row in a replay another person fetches read "A racer" with no picture or rank, so the replay and the video both follow it (a person always sees their own name). Where the plan was silent: the replay itself follows the codename switch too, since the video draws only what the replay was given; and the switch does not change the race's own place list while it is run. Left out: racers' pictures are not drawn in the video (a picture is a drawing made in the page; the video names a racer by codename and a number), right-to-left texts (the text is drawn left to right), the video of a recorded duel's replay (there is no such replay), a video link or upload (nothing is sent), and a card kind for it (the preview cards of A7 still wait).

### B19a. What a run earns when it does not count

A ranked run waits up to a second for the service's answer before it is saved (pages/ranked-run.js, judge). A live race does not: the finish is where a race is most watched, so the browser's own replay decides, before the save, and nobody waits. Left as they are, by choice: a race's run that the service alone does not count, and duels and quotes that post themselves, which settle what they earn before the service answers. Each would need the wait a ranked run has.

### B20. In outline: the live inbox and presence (L6, L7)

- One `UserHub` for each account. A signed-in page that shows the inbox's count, Friends or Duels opens one socket to it. Other pages do not, which keeps the count of sockets near the number of people who are looking at something live.
- When the service writes a notice (`putNotice`), it also calls the person's hub, which passes it to their open pages. The inbox's count rises without a reload, and a duel taken (D2) or a race asked shows at once.
- Presence: the hub knows whether any socket is open. A friend's row on Friends and on the Duel sheet shows the `radio` icon when that friend is here, and their row leads the sheet. Asking a friend's presence is one call from the Worker to that friend's hub, made only when a list of friends is drawn, at most 20 at a time.
- **Show when I am here**, on to begin with, in Settings under Privacy. Off, the hub answers "not here" to everyone.
- L7 follows from it: Duel, a friend who is here, Live. The friend sees the ask at once with Join, and both are in the lobby within seconds.
- To settle before building: the arithmetic of B15 again with the real count of signed-in page views, since each socket opened is one request to the Worker and one to the hub.

### B21. In outline: open races matched by speed (L8)

- **Race now**, on Duels and on the results card's Duel sheet. The person joins the queue for their speed band; bands are 20 wpm wide and overlap by half.
- A race starts when four are waiting, or after 20 seconds with whoever is there. Empty seats are filled by recorded runs near that speed from the last day's counted runs, each marked as a recording, so nobody waits alone and nobody is misled.
- The same room, countdown, race and finish as L4. Race again puts the person back in the queue with the same people when they also press it.
- A block is honored by the queue: the two are never seated together.
- Signed in only, since an open race has no invite link. Results count toward the record's Daily duels row or a row of their own; that is the owner's to choose then.
- To settle before building: whether open races have a board of their own, and the day's limit.

## The owner's questions, answered

**The owner answered all eighteen on December 10, 2026: yes to every recommendation below, and build it all.** Each recommendation is therefore the decision. In short: D1 to D4 first, then D5 and D6; Duel in the results card's quiet row; Send to a friend folded into Duel; rematch between people who dueled, with a switch that starts on; Pass it on; a run's words as numbers; the record seen by the two only; the duel of the day, daily, with no streak; duel for recorded and race for live; the live clock starts with the first key; guests may send phrases and race again; watching open by default; the free plan, with the dashboard read before the live duel ships; the full release run before D1, D3 and the live duel; replays for 30 days; a guest's log kept with the race; others' codenames on a result card by default; a race as a video after replays.

Each question as it was asked, with the recommendation and its reason.

1. **Order of Part A.** D1 to D4 first, then D5 and D6, as ranked? **Recommend yes.** D1 to D4 each remove one of the four reasons a duel stops today, in the order a person meets them: finding it, hearing back, arriving, and going on.
2. **Where Duel sits on the results card.** In the quiet row beside Repeat, or as a third large button beside Next test and Share? **Recommend the quiet row.** The card's two large buttons are the two things everyone wants, and the calm ceiling for the card rises by one control either way.
3. **Send to a friend.** Fold it into Duel, as D1 says? **Recommend yes.** It is the same act under another name, and the quiet standard asks for duplicates to be merged.
4. **Rematch between people who are not friends (D2).** May either of two people who dueled ask the other again, with a switch that starts on? **Recommend yes.** Both chose the duel, only a fixed notice travels, a block stops it, and without it an open duel ends at its first result.
5. **Pass it on (D4).** May a challenger's counted run become their own duel on the same text? **Recommend yes.** It costs no second run, and it is the only change here that lets one link become many.
6. **The run just typed as the duel (D5).** May a plain run's words travel as their numbers in the site's own list, so the service can rebuild and replay the text? **Recommend yes.** Only numbers travel and every word is the site's, so the rule against free text holds, and it removes the second run.
7. **The duel record (D6).** Shown only to the two people, kept as counts after the duels are swept, with a switch that starts on? **Recommend yes.** A count between two people is what makes a rival, and it holds no run and no text.
8. **Daily or weekly (D7).** The owner's example was weekly. **Recommend daily, on the daily text,** with no streak. The text already changes each day, and a duel that needs no friend is most useful to a new person on the day they arrive.
9. **One word.** Duel for the recorded kind and race for the live kind, with Live as the switch that joins them? **Recommend yes.** It keeps one door and one page, and the word race stays true to people typing at the same time.
10. **When the clock starts in a live race.** With each person's first key, as everywhere on the site, or at "Go" for everyone? **Recommend the first key.** Network delay and a hidden tab then cost nothing, the replay check needs no change, and the faster typist wins. The cost is that reaction time is not part of the race.
11. **Guests.** May a signed-out guest send phrases and press Race again? **Recommend yes.** The phrases are the site's own, and a guest who cannot answer is half a guest.
12. **Watching.** Open to anyone with the link by default, with the maker's switch in the lobby? **Recommend yes,** by the rule that every feature starts on. A duel between two friends has a link only the two were given.
13. **The free plan.** Build L1 to L5 on the free plan, and read the account service's daily request count on the dashboard before L2 ships? **Recommend yes.** The arithmetic holds with room to spare, and the one number I could not see is the one to check.
14. **The full release run.** D1, D3 and L2 each change the typing page or the results card. **Recommend the full run on the owner's machine before each of the three,** and the chosen gates for the rest.
15. **Replays.** Every duel and race can be watched again for 30 days from its kept keystroke logs, by whoever could have watched it live, with a switch, Let others replay my races, that starts on? **Recommend yes.** The logs already reach the service to be checked, so nothing new is sent, and a replay from logs is exact where one from positions would be rough.
16. **A guest's keystrokes in a replay.** Keep a signed-out guest's log with the race for 30 days, under the codename made for that visit? **Recommend yes.** Without it a replay has a racer missing. It is tied to no account, and the privacy line that said a guest is forgotten when the race is over changes to say so.
17. **Others' codenames on a shared result card.** Shown by default, with a switch, Show my codename on others' result cards, that starts on? **Recommend yes.** It follows the rule of November 23, and a result with one name on it is half a result.
18. **A race as a video.** Build it after the replay, drawn in the browser like the run's video? **Recommend yes, as its own release after L5.** It is the most shareable thing a race can make, and nothing is uploaded.
