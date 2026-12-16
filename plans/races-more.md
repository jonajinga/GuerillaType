# More live races and duels

Written December 15, 2026, from a survey of main at release 536, at the owner's request of the same day: plan everything that would bring more live races and duels, and draw the board. In the owner's words, the one thing left out: "The only thing I don't want you to do is incorporate it into missions just yet." Nothing here touches missions.

This plan extends plans/duels-and-live-races.md, which records what shipped (releases 476 to 484) and what it left in outline: the live inbox and presence (L6, L7) and open races matched by speed (L8). Both outlines are settled here and absorbed: L6 and L7 into change 2, L8 into change 3. The board for this plan is a private page; the coordinating session holds its link.

Release labels here (R1 to R12) are working names. Each takes the next free number when it is built. Nothing is built until the owner says so.


> **Kept for good (the owner, December 16, 2026; release 555).** Finished races and duels, their results, recordings and keystroke logs are no longer swept after 30 days: they are kept, so any past race can be watched again, and they go only when the account does. Feature windows, such as Rematch within 30 days, are unchanged. Where a decision below says 30 days, read it as the record of what was decided then.

## The rules this plan keeps

- Every race and duel feature exists only in the build with accounts. The build without them has no Race page, no menu row, no switch, no guide article and no sentence about any of it. Every sentence sits inside `{% if site.accounts.enabled %}`, and every page is built only when accounts are on, as `/d/` is.
- The owner relaxed one rule for this work (December 15, 2026): people may be found and challenged by strangers, not only by friends or a link. Every such feature starts on, with a switch in Settings, under Privacy, and a sentence on the privacy page that says how to turn it off.
- No free text passes between people. A challenge, a notice and a phrase are the site's own fixed sentences with codenames and numbers in them.
- A count shown is computed from data and left out when it is zero.
- Text is never cut off: a codename wraps under its picture at 390 px.
- Lucide icons only. Two are new to the site: `sword` (the new achievement family) and `history` (a recording).

## 1. Findings

### 1.1 Where a race can be found today

| Place | What it offers | Who finds it |
|---|---|---|
| The results card's Duel sheet | The Live switch, Anyone with the link, friends, Race several friends | Someone who has just finished a saved test and opens Duel |
| `/d/<code>` with a room open | Join the race | Someone who was sent the link |
| `/d/` (Duels) | New duel, which makes a recorded duel only | Someone who went to Compete, then Duels |
| The menu | No row says race | Nobody |
| The guide | Eight articles on races (`live-duels`, `live-group-races`, `watching-a-race`, `race-replays`, `say-in-a-race`, `racing-signed-out`, `a-race-as-a-video`, `duels`) | Someone already reading the guide; none links to a place that starts a race |

A live race needs two people at the same moment, and the site gives no way to know whether anyone else is there. So a race is made only by someone who already has a friend ready, and that is rare on a site with few users.

### 1.2 What the service already holds that this plan can use

- **Kept keystroke logs.** Open duels keep the maker's log for 7 days and each challenger's; live races keep every counted racer's log (`live_race_runs.log`; for good since release 555, 30 days until then); today's Daily keeps its ranked runs' logs as proofs. Every one of these can play back as a cursor, exactly, through `share/replay.js`. This is what lets one real person race at once: the other seats are real runs, replayed.
- **The room.** `RaceRoom` (release 478) seats two to eight, counts down, passes positions, and takes results from the replay. Watching (482), replays (483) and the race video (484) are built.
- **A request every signed-in page already makes.** `social/notice-dot.js` asks the service for the inbox count at most once every two minutes per tab. Presence can ride on it at no new request.
- **The switches.** Let others watch my races, Let others replay my races, Show my codename on others' result cards, Rematches from people I dueled, Let others duel my daily run, and the rest, in `opt_outs`, read by the service.
- **Push.** The code is live (releases 78 and 454), with the group Duels and races. The service lacks its three VAPID secrets, which the owner holds, so nothing is sent today.

### 1.3 Cloudflare's limits, and what the site uses

Read on December 15, 2026 from Cloudflare's own pages (Durable Objects Pricing and Limits, both updated November 13, 2026) and from the account's own analytics for December 1 to 15.

| Measure | Free plan, a day | The account service used |
|---|---|---|
| Worker requests, all Workers on the account together | 100,000 | 700 to 7,200 a day, about 2,500 on a usual day. The account's other Workers add to the same allowance: on the busiest day, December 9, all together reached about 22,700. |
| Durable Object requests (a socket opened is 1; incoming socket messages count 1 for each 20; outgoing messages and pings are free) | 100,000 | 1 to 73 a day for races and chat |
| Durable Object duration (an object idle and able to hibernate is not counted) | 13,000 GB-s | under 1 GB-s a day for races and chat |
| D1 rows written | 100,000 | not read; small |
| D1 rows read | 5,000,000 | not read; small |
| SQLite stored in Durable Objects | 5 GB in all | small |

Races today cost almost nothing because almost none happen. Every change below is costed against these numbers, and section 4 adds them up. When a day's allowance is spent, Cloudflare refuses until midnight UTC, and the site does what it does whenever a room cannot open: every duel is a recorded one.

## 2. The changes

### Change 1. Findable

**What it does.**

- **A Race page, `/race/`.** Its title is Race, with an `i` button that opens the guide's article. Under the title, two lines: "Type the same text as other people, at the same time, and see each cursor move. Your speed counts from your own first key." Then, in this order:
  - **Race now**, the primary button (change 3; until it ships, the button is **Make a race**, which opens the Duel sheet with Live on).
  - **Make a race**, a plain button: the Duel sheet with Live on, for a race with friends or by link.
  - **Have a code?** One field and **Join**. It takes a code or a whole link, so a guest who was told a code aloud can enter it. A code that is not open says so: "No race is open with that code. Check it and try again."
  - The quiet line of change 13, when there is something to say.
  - **Online now** (change 2), **Open races** (change 5), **The daily race** (change 9) and **Races to watch** (change 6), each left out while empty.
- **Signed out**, the page keeps its title, its two lines, Have a code? and Join, and one line with **Sign in**: "Sign in to race now, see who is here, and make a race." Nothing else shows.
- **The menu.** Compete's group Duels becomes **Head to head**, first among Compete's groups, with two rows: **Race** (`radio` icon, `/race/`) and **Duels** (`swords`, `/d/`). Race is Compete's first large place. See section 3 for the choice of where it lives.
- **New duel on `/d/`** opens a sheet with a segmented control at the top, **Recorded | Live**. Recorded is today's New duel. Live makes a room and opens its lobby with the link, as the results card's Duel sheet does with Live on. When the service cannot open a room, Live is not shown, as on the Duel sheet.
- **The guide.** Each of the eight race articles ends with one line, "Start one on the Race page.", linking `/race/`. A new article, `race-now.md`, explains Race now and recordings; `online-now.md` explains the list and its switch; `challenging-anyone.md` explains challenges and their limits; `the-daily-race.md` explains the daily race. Each is in the accounts build only, as the others are. `npm run anchors` holds the guide's ids.

**Both builds.** Without accounts, `/race/` is not built (`permalink: false`), `functions/race/` answers with the site's 404, the menu has no Race row, and the guide has none of the new articles or the new lines.

**Cost.** None at the service. The page asks `GET /live/status` once, as the Duel sheet does.

**Switches.** None.

**Files.** `src/race.njk`, `pages/race-page.js`, `src/_data/navigation.js` (the group renamed, its row added, Race made a large place), `src/d.njk` and `pages/open-duel-page.js` (the Recorded and Live choice), the eight guide articles and the new ones.

**Gates.** `menu-coverage`, `menu-subtext`, `bottom-bar`, `calm` (a new page, and Compete's page and panel rise by one row), `voice`, `anchors`, `open-duels`, `screen-reader`, `no-cut`, `public-clean`, `changelog`, both builds.

### Change 2. Online now (absorbs L6 and L7)

**What it does.**

- A list of signed-in people who are on the site now: picture, codename, rank, and their speed over their last ten counted runs, written "84 wpm". It shows on the Race page and on Duels, at most eight rows, the most recently seen first, then a row **Everyone online** when there are more.
- Beside each row, **Race** and **Duel**. Race asks that person to race now (a live room for two, the `live_duel` notice, and the ask delivered at once if they are on a page that listens; see below). Duel opens the Duel sheet for that person, as a friend's row does today.
- A person is "online" when the service has heard from one of their tabs in the last five minutes. The service hears from every signed-in tab at most once every two minutes already (the inbox count), so it writes `presence (user_id, seen_at)` once per account per two minutes when it answers, and the list is a query of that table. Nothing new is sent from the browser.
- **The live inbox, in its smallest form.** The Race page and Duels open one socket to a new Durable Object, `RaceHall` (one for the whole site; section 4 says when to split it). The hall tells those pages at once when someone asks them to race, when someone joins Online now, and when a race starts or a public room opens. On every other page the ask arrives as it does today: in the inbox, counted within two minutes, and as a push once the keys are in. This is L6's promise kept where it matters, without a socket on every page.
- A person who is in a race shows "Racing" in place of Race and Duel, and the row offers **Watch** when the race is open to watching.
- Never listed: guests, anyone blocked by either side, anyone who has turned the switch off, the viewer themselves.

**Both builds.** None of it exists without accounts.

**Cost.** Presence adds no Worker request. It writes one D1 row per signed-in account per two minutes of use: 100 people on for half an hour each is 1,500 rows a day, under 2% of the allowance. The hall adds one Worker request and one Durable Object request each time the Race page or Duels is opened, and is free while it waits (it hibernates; outgoing messages are free). 500 such page views a day is 1,000 requests, 1% of each allowance.

**Switch.** **Show me as online**, in Settings under Privacy, on to begin with. Off, the person is never listed and the service never writes their presence row (and deletes the one it holds). It replaces the outline's "Show when I am here".

**Privacy page.** "Signed in, you are listed under Online now on the Race page and on Duels while you use the site, with your codename, picture, rank and recent speed, so others can ask you to race. To stop that, turn off Show me as online in Settings, under Privacy."

**Files.** `workers/api/src/live/hall.ts` (new class, `live-v2`), `live/presence.ts`, the inbox count route (writes presence), a migration for `presence`, `pages/race-page.js`, `pages/open-duel-page.js`, `social/online-now.js`, `settings-copy.js`, the privacy page.

**Gates.** `check-live` (two contexts: one sees the other appear, Race delivers the ask at once, the switch removes the row), Worker tests for the presence write and the blocked pair, `privacy`, `voice`, `calm`, `screen-reader`, both builds.

### Change 3. Race now (L8, brought forward)

**What it does.**

- One press, **Race now**, on the Race page, on Duels, and on the results card's Duel sheet. Signed in only.
- The hall looks for other people pressing Race now near the person's speed. It waits at most **10 seconds**, showing the lobby with its seats filling: "Looking for racers near 84 wpm." When the wait ends, or the room has four people, the countdown begins.
- **Seats.** Four: the person, and three more. Real people take seats first. Each seat still empty is filled by a **recording**: a real counted run on the same text by someone near that speed, played from its kept log. A recording's row shows the `history` icon and the word **Recording** after the codename, in the lobby, in the race, in the place list and in the result, so nobody is misled. A screen reader hears "CedarHeron219, recording, 86 wpm".
- **A real person who joins takes a seat.** Up to the start of the countdown, a second real person pressing Race now in the same band is seated in the place of a recording, and both see "BrassKestrel482 joined." After the start, the race is closed; they may watch, or press Race now again.
- **The text.** The hall chooses the text that has the most kept runs near the person's speed: today's Daily first, then live races of the last 30 days, then open duels of the last 7 days, then quotes with a board of their own. A text the person has typed in the last day is skipped so a race is not a memory test.
- **The band.** The person's speed is their average over their last ten counted runs (the same number Online now shows). A recording or a person is "near" when within 15% of it, at least 6 wpm either way. If fewer than three are found, the band widens to 30% after 5 seconds. If still fewer, the seats left are filled by the nearest runs on that text, whatever their speed, each still marked. With no kept run on any text near enough, the last seat is the person's own best recording on that text, marked "Your best".
- **Results.** A recording's result is the result it had; a real person's is the replay's, as in every race. The place list ranks them together. The finish offers **Race again** (a new Race now with the same real people, if they press it too) and **Race now** (a fresh match).
- **The record.** A new row in Your record, **Race now**, written won of raced against at least one real person, as Daily duels is. A race with recordings only is counted as **Practice races** and shown in the same row's detail. No board of its own (see the decisions).
- **Whose runs become recordings.** Only runs whose owners allow it, by the switch that already covers that kind of run: a live race's log by Let others replay my races, today's Daily by Let others duel my daily run, an open duel's log because the duel is public already. Codenames follow Show my codename on others' result cards ("A racer"). A blocked pair is never seated together, as person or recording.

**Both builds.** None of it exists without accounts.

**Cost.** A Race now with one real person and three recordings: one Worker request to join, one to send the run, one to fetch the three logs, and about 15 Durable Object requests (the socket, the clock questions, ready, positions at 1 for each 20, the hall's call to make the room, the alarms). 200 a day is 3,000 Durable Object requests and 600 Worker requests, 3% and under 1%. D1 reads: the choice of text reads an index of kept runs, about 200 rows a race, 40,000 a day, under 1%. Duration stays tiny because the rooms hibernate between messages.

**Switches.** None new. The ones that exist decide whose runs become recordings.

**Limits.** Race now spends one of the day's races (`LIVE_RACES_DAILY`, 100), and no room of the person's own. A new var, `RACE_NOW_DAILY`, 50 to begin with, moved without a release.

**Privacy page.** "Race now seats you with other people near your speed, and fills an empty seat with a recording: a real counted run on the same text, replayed from its keystrokes and marked as a recording. Your runs are used as recordings only where your switches allow it: Let others replay my races for live races, and Let others duel my daily run for the Daily."

**Files.** `live/hall.ts` (the queue), `live/recordings.ts` (the choice of text and runs), a migration for a small index `race_logs (board, seed, user_id, wpm, source, at)` filled as runs are kept, `RaceRoom` (a seat that is a recording: it sends no positions; the browser plays its log), `live/client.js` and `pages/live-run.js` (draw a recording's cursor from its log on the shared clock, as the replay does), `social/duel-sheet.js`, `pages/race-page.js`.

**Gates.** `check-live` (one context presses Race now and races three recordings; a second presses within the wait and takes a seat; the marks; the result), Worker tests for the band, the widening, the switches, the blocked pair, the daily cap, `typing-perf` with three recorded cursors, `calm`, `screen-reader`, `no-cut`, `voice`, both builds.

### Change 4. Challenge anyone

**What it does.**

- **Race** and **Duel** on any person's public page (`/u/<handle>`), beside Add friend, and on board rows, on Online now, and in Discover, for anyone who is not blocked either way and who allows it.
- **Duel** sends a recorded duel: the Duel sheet with that person chosen, as for a friend today. **Race** asks them to race now: if they are online, the ask reaches them at once (change 2) and in the inbox; if not, the inbox alone, and the room waits 2 minutes, then offers the asker **Type it now** (the recorded duel, as today).
- **Limits, so nobody is flooded.**
  - A person may send **20 challenges a day** to people who are not their friends (`CHALLENGE_DAILY`, a var). Friends are not counted.
  - **One open challenge per pair.** A second press reads "You have asked already." until the first is answered or ends.
  - A live ask ends after 2 minutes; a recorded duel after 24 hours, as today.
  - Mute and block are honored: a blocked pair sees neither button, and a person who muted someone gets none of their challenges, with nothing said to the sender.
  - **A quiet way to decline.** The notice has **Not now**. It sends nothing back: the sender sees "No answer" when the ask ends, the same as if it had been ignored. Three asks left unanswered or declined from the same sender in seven days stop that sender's challenges to that person for 30 days, silently.
- A person's page shows their recent speed beside the buttons, so the challenger knows what to expect.

**Both builds.** None of it exists without accounts. A public page in the build without accounts does not exist either.

**Cost.** Each challenge is one Worker request and one D1 row (the notice), plus a room for a live ask (about 6 Durable Object requests if never joined). Small at any likely number.

**Switch.** **Let anyone challenge me**, in Settings under Privacy, on to begin with. Off, only friends can send a duel or ask to race, and the buttons do not show to others.

**Privacy page.** "Anyone signed in can send you a duel or ask you to race, from your public page, a board or Online now, up to a limit each day. You can answer Not now, which tells the sender nothing. To let only friends challenge you, turn off Let anyone challenge me in Settings, under Privacy."

**Files.** `src/u.njk`, `social/people-row.js`, `lb/` board rows, `social/online-now.js`, `workers/api/src/social/challenges.ts` (the cap, the pair rule, the quiet stop), `duels.ts` and `live/routes.ts` (accept a stranger when the switch allows), `pages/inbox-page.js` (Not now), `settings-copy.js`, the privacy page.

**Gates.** `add-friend` (the row's buttons), `inbox`, `leaderboards`, `check-live`, Worker tests for each limit and for the block, `privacy`, `calm`, `voice`, both builds.

### Change 5. Public race rooms

**What it does.**

- In a lobby, the maker has a switch, **Open race**: on, the race shows under **Open races** on the Race page until it starts. Each row: the maker's picture and codename, the test ("25 words"), the seats taken ("2 of 8"), the speeds of those seated, and **Join**.
- Anyone signed in may join an open race. A guest may join from its link, as today.
- An open race starts when its maker presses Start (a group) or both are ready (a duel), as now. The list orders open races by how near their seated speeds are to the viewer's.
- The default for new races is in Settings.

**Both builds.** None of it exists without accounts.

**Cost.** The hall keeps the list in memory and tells the Race pages that listen. One more message to the hall when a room opens or fills. Negligible.

**Switch.** **Make my races open**, in Settings under Privacy, on to begin with, and the per-race switch Open race in the lobby, which starts as the setting says.

**Privacy page.** "A live race you make is listed under Open races on the Race page, with your codename, picture and speed, until it starts, so anyone signed in can join. Turn it off for one race with Open race in its lobby, or for all with Make my races open in Settings, under Privacy."

**Files.** `RaceRoom` (an `open` message, like `watch`), `live/hall.ts`, `pages/live-run.js` (the lobby switch), `pages/race-page.js`, `settings-copy.js`, the privacy page.

**Gates.** `check-live`, Worker tests, `privacy`, `calm`, both builds.

### Change 6. Race a past race

**What it does.**

- A finished race's replay gains **Race this**. The person types the same text while every racer's cursor plays from their kept log, as ghosts. Their result is placed among the race's: "You would have finished 2nd of 5."
- It counts as an open duel against each racer: each hears of it in one notice a day, gathered as D2's are: "2 people raced your race of December 14. CedarHeron219 beat you." The place list of the original race does not change.
- **Races to watch**, on the Race page: up to ten races of the last seven days that are open to watching, the newest first, each with its test, its racers' pictures, the winner's speed and **Watch**. The replay has Race this.
- **Switches respected.** Let others replay my races off: that person is not a ghost and is left out of the place list, which says "One racer is not shown." Open to watch off (for that race), or Let others watch my races off (for the maker): the race is not listed and cannot be raced by anyone who was not in it. Show my codename off: the row reads "A racer" with no picture.

**Both builds.** None of it exists without accounts.

**Cost.** No Durable Object at all: one Worker request to fetch the logs (already a route, `GET /live/replay/<code>`) and one to send the run. D1 reads of a few rows. Negligible.

**Switches.** None new.

**Privacy page.** "Anyone who could watch a race you were in can race it again later, against your recorded keystrokes, at any time (release 555), and you hear how they did. Let others replay my races, off, keeps your keystrokes out of it."

**Files.** `live/replay-view.js` (Race this), `pages/live-run.js` (a run against ghosts from logs), `workers/api/src/live/past.ts` (`POST /live/past/<code>/run`, the gathered notice), `pages/race-page.js` (Races to watch, from `GET /live/recent`).

**Gates.** `check-live` (Race this plays every allowed ghost and places the run), Worker tests for each switch, `inbox`, `calm`, `voice`, both builds.

### Change 7. Challenge a racer

**What it does.**

- On a race's result and on its replay, each racer's row gains **Duel**, except the person's own row, a blocked person, a guest, and a recording whose owner does not allow challenges.
- Duel opens a sheet of two choices: **Send my run**, a recorded duel on that text with the person's own run from the race as the recording (no second run, as D5 allows for a run the service already holds), and **Ask to race now**, a live ask on a fresh text (change 4).
- The same limits as change 4.

**Both builds.** None of it exists without accounts.

**Cost.** As change 4.

**Switches.** Let anyone challenge me (change 4) decides who may be asked.

**Files.** `social/place-list.js`, `live/replay-view.js`, `social/duel-sheet.js`, `open-duels.ts` (a duel made from a kept live run's log).

**Gates.** `check-live`, `open-duels`, `calm`, `screen-reader`, both builds.

### Change 8. Push notifications

The code is live (releases 78 and 454). It sends nothing until the owner puts the three VAPID secrets into the account service. Each kind below joins `KIND_GROUP` in `social/push-rules.js` with its release, so all of it works the day the keys go in.

| Notice | Fixed words | Group |
|---|---|---|
| Asked to race now (a friend or anyone) | "CedarHeron219 asks you to race now." | Duels and races |
| Sent a duel | "CedarHeron219 sent you a duel." | Duels and races |
| Your open race filled | "Your race is full. It starts when you press Start." | Duels and races |
| Your race was raced again | "2 people raced your race of December 14." | Duels and races |
| A rematch asked | "CedarHeron219 wants a rematch." | Duels and races |
| The daily race in 10 minutes | "The daily race starts in 10 minutes." | **Race reminders**, new |

- Every group starts on, by the rule of November 23, and each is a switch on each device in Settings, as now. A new group, **Race reminders**, holds the daily reminder alone, so it can be turned off without losing challenges.
- The pacing rules already in `push-rules.js` hold: at most one notification per group per device in a short window, and a gathered notice is one notification.

**Both builds.** Push exists only with accounts.

**Cost.** Each push is a subrequest from the Worker, not a request. Negligible.

**Waits on.** The owner's three VAPID secrets. The step is the owner's; the inbox works without them.

### Change 9. The daily race

**What it does.**

- One race each day at **17:00 UTC**, on the day's Daily text (50 words), shown everywhere in the viewer's own time: "The daily race, today at 6:00 pm" and, within the hour, "starts in 12 minutes".
- Its lobby opens 10 minutes before. At 17:00 the race starts with everyone in the lobby, and empty seats up to eight are filled by recordings of today's Daily, as in change 3.
- **Late?** For 30 minutes after, the row reads "The daily race has run. Race it now." and opens Race this (change 6) against everyone who raced at 17:00.
- It shows as one row at the top of the Race page and of Duels, and as one row on Compete's page under Race. The reminder (change 8) is sent 10 minutes before.

**Why 17:00 UTC.** It is noon in New York, 9 am in Los Angeles, 5 pm in London, 6 pm in Berlin and 10:30 pm in Delhi: the one hour that falls in waking time for the Americas, Europe and South Asia at once. It is an hour after the weekly hour (Sunday, 16:00 UTC), so on Sunday the two follow each other and do not compete. With few users, one fixed moment gathers the people who would otherwise come at different times.

**Both builds.** None of it exists without accounts. Without accounts, today's Daily text stays the same text it is.

**Cost.** One alarm a day in the hall, and one race of up to eight: about 60 Durable Object requests and 20 Worker requests a day. The reminder notices are D1 rows, one per person reminded.

**Switch.** The reminder's push group, Race reminders, on each device; and in the inbox, **Remind me of the daily race**, in Settings under Privacy (where the other inbox switches are), on to begin with. See the decisions on who is reminded.

**Files.** `live/hall.ts` (the alarm and the room), `live/daily-race.ts`, `pages/race-page.js`, `pages/open-duel-page.js`, `lb/compete-values.js`, `push-rules.js`, `settings-copy.js`.

**Gates.** `check-live` with the clock set to 16:55 and 17:00 UTC, Worker tests for the alarm and the late window, `today`, `calm`, `voice`, both builds.

### Change 10. Rewards without missions

**Coins.** GuerillaCoin is earned and never bought (engine/depot.js). A finished, counted live race pays:

- **2 coins** for finishing, with at least one other real person or recording in the race;
- **3 more** for first place against at least one real person;
- at most **30 coins a day** from races, so racing is never a way to farm.

The service writes these, as it writes a trade's arrival, from `live_race_runs`, never from the browser. They join the ledger as `race:<day>` with the day's total, one id a day. A recording earns its owner nothing.

**XP and Service.** A race's run is saved like any test, so it earns XP by what it shows of skill (notes/xp-model.md) and Service points by its typing time, and it is counted in Stats, where races show as their own kind (the owner, December 16, 2026).

**An achievement family, Duels and races.** The twelfth family, with the `sword` icon (Challenges keeps `swords`), and so a twelfth ribbon with its devices and its medal, by the rules in `engine/ribbons.js`. Its ladders:

| Ladder | Tiers |
|---|---|
| Races finished | 1, 10, 50, 100, 500 |
| Races won against a person | 1, 10, 50, 100 |
| Duels won | 1, 10, 50, 100 |
| Different people raced | 5, 25, 100 |
| Daily races | 7, 30, 100 |
| Race this (a past race) | 1, 10 |

Each pays 10 coins once, as every achievement does. The Ranked group stays in Games, so nobody's ribbon share changes.

**Both builds.** The family exists only in the build with accounts, as the Ranked group's achievements do (`accounts: true`); the build without accounts keeps eleven families and eleven ribbons, and the guide's counts are computed per build (`achievementFamilies.js`).

**Cost.** One D1 write per counted race for the coins. Negligible.

**Switches.** None. Nothing is bought, nothing is locked, and nothing here is a mission.

**Files.** `engine/achievements.js`, `engine/achievement-family-list.js`, `engine/achievement-ids.js` (regenerated), `honors/ribbon-art.js`, `engine/depot.js`, `workers/api/src/live/coins.ts`.

**Gates.** `achievements`, `ribbons`, `depot`, `check-live`, `calm` (Stats' achievements), `changelog`, both builds.

### Change 11. Rematch in one press, and Race again with the same people

- **A live race.** When one racer presses Race again, every other real racer's finish shows "BrassKestrel482 wants to race again." with **Join**, one press. The countdown starts once two have pressed (a duel) or when the maker presses Start (a group). This is today's rule made visible as one button rather than a ready step.
- **After the room has closed.** On the result page, the replay and the inbox, **Race again with these people** makes a new room and asks every real racer at once (the `live_duel` notice, delivered live where they listen). Recordings are not asked.
- **A recorded duel.** Rematch makes the new duel and starts its text at once for the person who pressed; the other's notice has one button, **Type**, which opens the text. No sheet between.

**Both builds.** Accounts only. **Cost.** As a race. **Switches.** Rematches from people I dueled, as now.

**Files.** `pages/live-run.js`, `live/replay-view.js`, `pages/inbox-page.js`, `duels.ts`. **Gates.** `check-live`, `inbox`, `open-duels`, `calm`.

### Change 12. Sharing

- **Race me.** After a run that is a personal best, or at least 5% over the person's recent average, the results card's Share sheet offers **Race me** first. It makes a standing link, `/d/<code>`, that opens the person's lobby if they are online (change 2) and otherwise the recorded duel against the run just typed (D5). The link preview reads "Race CedarHeron219: 87 wpm on 25 words." with a card from the build.
- **The cards.** One new kind, Race me, drawn at build for each 10 wpm from 20 to 200 wpm (19 cards), beside today's 38. The preview picks the card for the speed. A card drawn per link on the server still waits, as release 98 decided.
- **The race's video.** Today Make a video sits under a race's replay. The finish of a live race gains **Share** beside Race again, opening the share sheet with the result card and Make a video in it, so the video is one press from the finish.

**Both builds.** Accounts only. **Cost.** None at the service; the cards are drawn at build, the video in the browser. **Switches.** Show my codename on others' result cards, as now.

**Files.** `lib/og/card.js` and its card list, `lib/og/link-meta.js`, `share/share.js`, `pages/live-run.js`. **Gates.** `share-sheet`, `share-flow`, `share-local-png`, `short-links`, `pictures`, `calm`.

### Change 13. Showing that races happen

- On the Race page, under the buttons, one quiet line, computed from `live_races` for today (UTC): "14 races today." It is left out when there were none.
- When a race open to watching is under way: "A race is on now." with **Watch**. Left out when none is.
- On Compete's page, the Race row's note shows the same count, as Inbox's note shows its count.
- Nothing is said when the numbers are zero, and nothing is estimated.

**Both builds.** Accounts only. **Cost.** One cached query (5 minutes at the edge), so at most 288 Worker requests a day. **Switches.** None: the counts name nobody. **Gates.** `calm`, `voice`, `check-live`.

## 3. Where races live: the owner's question

> "Do you think we should separate live races/duels and compete?"

**Recommendation: keep them in Compete, and make Head to head its first group, with two rows, Race and Duels.** Race is Compete's first large place.

Three options were weighed (the board draws each at 390 and 1440 px).

| | A. Compete, Head to head first | B. A section of its own, Race | C. In Play |
|---|---|---|---|
| The phone's bar | Unchanged: Practice, Learn, Library, Compete, You | A sixth tab. The calm gate fails outright: `MAX_BAR_TABS` is 5 (plans/quiet.md, standard 9) | Play is no section with accounts: Compete holds the games since December 10, 2026 |
| The header from 768 px | Unchanged | A fifth section button beside four, plus Search and your picture: the row is full at 768 px | As B, or a change of the decision of December 10 |
| The build without accounts | Untouched: no Compete there, and Race is not built | Must vanish entirely, so the two builds' bars differ by two tabs | Play exists without accounts and races do not, so Play would mean different things in the two builds |
| What it means to a visitor | Compete is where you go to be measured against people; a race is the plainest case of that | Clear, but a section with two pages in it, Race and Duels, both small today | Play reads as games against the site, not against people |
| Calm | Compete's page and panel rise by one row: about 2 words and 1 control at 390 px, within the owner's standing authority over raises | A new section page, and every page's bar breaks the outright rule | As B |

So A is the only option that keeps every rule. It costs one row. If races grow to be the site's main use, B can be revisited by replacing a tab, not adding one; the board draws that case too, with Compete renamed and holding races first.

**The name of the row.** **Race**, one word, which the site keeps for people typing at the same time (plans/duels-and-live-races.md, A6). "Race live" says the same thing twice, and "Live races" names a mark, not a place.

## 4. What it all costs, together

At ten times today's use (say 200 Race now, 50 live races between people, 500 Race page views, 100 people online for half an hour, one daily race of eight, all in a day):

| Measure | Added a day | Share of the free allowance |
|---|---|---|
| Worker requests | about 2,500 | 2.5%, on top of the site's 2,500 and the account's other Workers |
| Durable Object requests | about 5,500 | 5.5% |
| Durable Object duration | under 50 GB-s | under 0.5% |
| D1 rows written | about 3,000 | 3% |
| D1 rows read | about 60,000 | 1.2% |

The free plan holds with wide room. Two cautions:

1. **The Worker allowance is the account's, not the site's.** It is shared with every other Worker on the same Cloudflare account. On December 9 all together reached about 22,700 of 100,000. Watch the total, not the site's share.
2. **One hall for the whole site** is right while the site is small: it costs nothing while it waits and makes matching simple. A single object handles about a thousand messages a second; if the Race page ever has more than a few hundred people open at once, split the hall by speed band (the old plan's `RaceQueue`). The plan does not need it now.

## 5. Every new switch

All in Settings, under Privacy, in What shows you to other people, on to begin with, each with its line on the privacy page (section 2), each in the accounts build alone.

| Switch | Change | Off means |
|---|---|---|
| Show me as online | 2 | You are never listed in Online now |
| Let anyone challenge me | 4 | Only friends can send a duel or ask to race |
| Make my races open | 5 | Races you make start with Open race off |
| Remind me of the daily race | 9 | No inbox notice before the daily race (push has its own group) |

And on each device, one new push group, **Race reminders** (change 8).

## 6. The order, as releases

Smallest first, and findability, Online now and Race now first, as asked.

| Release | What ships | Size | Needs |
|---|---|---|---|
| R1 | Change 1, Findable: the Race page, the menu row, Recorded or Live on New duel, Have a code?, the guide's links; and change 13's quiet line | S to M | Nothing |
| R2 | Change 2, Online now: presence on the inbox count, `RaceHall` and its socket on Race and Duels, the list, Race and Duel on each row, the switch | M | R1 |
| R3 | Change 3, Race now: the hall's queue, recordings, the band, a real person taking a seat | L | R2 |
| R4 | Change 11, Rematch in one press and Race again with the same people | S | R3 |
| R5 | Change 4, Challenge anyone: Race and Duel on public pages, board rows and Discover, with the limits and Not now | M | R2 |
| R6 | Change 7, Challenge a racer from a result or a replay | S | R5 |
| R7 | Change 5, Public race rooms | S to M | R2 |
| R8 | Change 6, Race a past race, and Races to watch | M | R1 |
| R9 | Change 9, The daily race | M | R3, R8 |
| R10 | Change 10, coins for races and the Duels and races family and ribbon | M | R3 |
| R11 | Change 12, Race me and the race's video from the finish | M | R2 |
| R12 | Change 8, push: the new kinds join their groups with each release above; this release adds the Race reminders group and checks the whole set | S | The owner's VAPID secrets to send anything |

R1 changes Compete's menu, which every page carries, so it takes the full release run on the owner's machine; R3 changes the typing page (recorded cursors in a live race), so `typing-perf` runs alone before it ships. The rest take their chosen gates.

## 6a. What is built (December 16, 2026)

Built and live on main the same day, each with its gates in both builds:

| Release | Change | What shipped |
|---|---|---|
| 537 | 1 and 13 | The Race page (`/race/`), Compete's Head to head first with Race then Duels, Make a race, Have a code?, the count of races today with Watch; New duel on Duels opens the Duel sheet (one way to make a duel or a race, in place of the board's segmented control) |
| 538 | 13 (the owner's answer) | Races and duels as rows of their own in Stats, By kind, Mode; a saved run records `vs` |
| 539 | 2 and part of 4 | Online now on the Race page and Duels, presence from the inbox count, Race to anyone who allows it, Show me as online and Let anyone challenge me |
| 540 | 3 | Race now: four seats, 10 seconds, recordings from posted leaderboard runs, marked Recording; a browser test in `live` races a recording end to end |
| 541 | 4 | Race on a person's public page; the inbox's Delete is the quiet decline |
| 542 | 9 and 8 | The daily race at 17:00 UTC, its reminder at 16:17, Remind me of the daily race, and the push group Race reminders |
| 543 | 10 (coins) | 2 coins for each live race finished, 10 a day, credited by the Trading Post only up to the service's own count; the win bonus is left out, since a saved run does not know its place |
| 544 | 7 and 11 (first part) | Race beside each other racer at a group or Race now finish |
| 545 | 10 (achievements) | The Duels and races family, with its ribbon and medal: live races finished, a live race at 100%, duels finished |
| 546 | 6 | Race this under a replay (a one-seat Race now room on the race's text, its racers as recordings from their kept logs; "You would have finished 2nd of 5"), Races to watch on the Race page (`GET /live/recent`), and one notice a day at 18:00 UTC to each racer whose race was raced (`past_race`) |
| 547 | 11 (second half) | Race again with these people under the replay of a race you raced: a new room on a new text, every other signed-in racer asked at once (`POST /live/again/<code>`) |
| 548 | 12 (part) | Race me on the results card after a best or a run 5 percent over the recent average (one press, the run as an open duel), and a live race offered on a duel's page while its maker is online (`GET /live/online/<handle>`); the 19 speed cards and Share at a live finish wait |
| 549 | 5 | Open races on the Race page (`GET /live/open`), Open race in the lobby, and Make my races open in Settings; a group race is listed when made, a duel only when its maker opens it |
| 550 | 7 | Send my run beside each friend's row at a group or Race now finish: your run from the race as a recorded duel on the same text (D5) |

Left to build: Race again with these people after the room has closed (change 11); the 19 Race me speed cards and Share at a live finish (change 12); board rows and Discover as doors for change 4. Push sends nothing until the owner adds the three VAPID secrets.

## 7. Decisions for the owner

**The owner answered on December 16, 2026:** "I approve of all recommendations but these should earn xp still and service points and be counted in their stats. Get to work and get it live ASAP." So every recommendation below is the decision, except 13: a race earns XP and Service points as any run does, and races are counted in Stats as a kind of their own. (A race's run is already saved like a test, so it already earns both; what was missing is that Stats cannot tell a race from a plain test. A saved run now records which kind of race or duel it was, and Stats shows races as their own row.)

Each with my recommendation and the reason.

1. **Where races live.** Keep them in Compete, with Head to head first (Race, then Duels), rather than a section of their own or Play? **Recommend Compete.** A sixth tab breaks the calm rule outright, Play is not a section in the build with accounts, and Compete already means "against people".
2. **The row's name.** Race, rather than Race live or Live races? **Recommend Race.** One word for one thing: race is already the site's word for typing at the same time.
3. **Online now from the inbox count.** Count a person online when a tab of theirs asked for the inbox count in the last five minutes, rather than opening a socket on every page as L6 planned? **Recommend yes.** It costs no new request, and on a small site a socket on every page buys little.
4. **Race now's seats and wait.** Four seats, a 10-second wait, a band of 15% (at least 6 wpm) widening to 30% after 5 seconds? **Recommend yes.** Four fills a place list without crowding a phone, and 10 seconds is long enough to catch a second person who presses at nearly the same time and short enough that one person alone is racing at once.
5. **Recordings in Race now.** Fill empty seats with real kept runs, marked Recording, under the switches that already cover each kind of run, with no new switch? **Recommend yes.** It makes a race possible for one person today, it misleads nobody, and a fourth switch about the same logs would confuse.
6. **A board for Race now.** No board of its own; a row in Your record and an achievement ladder instead? **Recommend no board.** A board of races against recordings would be easy to game and thin with few people; the record and the ribbon reward racing without ranking strangers.
7. **Race now's daily limit.** 50 a day, within the 100 races a day that live races allow? **Recommend 50.** It is more than anyone will race, and it caps a script.
8. **Challenges from strangers.** 20 a day to people who are not friends, one open per pair, Not now that tells the sender nothing, and a silent 30-day stop after three unanswered asks in a week? **Recommend yes.** It keeps the door open and makes flooding pointless, without asking anyone to block.
9. **Open races by default.** Make my races open starts on, including a race made for chosen friends? **Recommend yes**, by the rule that every feature starts on, with the lobby's Open race switch in plain view at the top of the lobby, so a maker sees it before anyone else arrives.
10. **The daily race's hour.** 17:00 UTC, shown in each person's own time? **Recommend yes,** for the reasons in change 9.
11. **Who the daily race reminds.** The reminder starts on, by the rule, but is sent only to people who have raced in the last 14 days? **Recommend yes.** A daily notice to everyone who ever signed in is the kind of noise that makes people turn notifications off altogether; the switch is still there for those it reaches.
12. **Coins for racing.** 2 for a finished race, 3 more for a win against a person, at most 30 a day, written by the service? **Recommend yes.** It is less than a day's missions pay, it cannot be farmed, and it is not a mission.
13. **No extra XP for racing.** **Recommend no extra XP,** to keep the decision of November 7 that XP measures skill alone.
14. **A twelfth family and ribbon, Duels and races, with the `sword` icon.** **Recommend yes.** Races deserve their own honor, and leaving the Ranked group where it is changes no one's existing ribbons.
15. **Race me after a good run.** Offer it first in the Share sheet after a personal best or a run 5% over the recent average, with 19 new build cards for its preview? **Recommend yes.** It is the moment a person most wants to be challenged.
16. **Push keys.** Put the three VAPID secrets into the account service when convenient. **Recommend before R2 ships,** since a race asked while the person is away is worth a notification more than any other notice.
