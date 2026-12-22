# Races and their results

Written December 22, 2026, from a survey of main at release 611, at the owner's request of the same day: a plan for live races and their results page, with design boards before any code. The boards are a private page; the coordinating session holds the link. **The owner approved them on December 22, 2026: "Build as drawn."** Section 9 records each answer. One of them, on ties, changed the plan, and section 2 is written to match it.

The plan was attacked by one member of the team before it was sent, and the faults found are mended in it; section 10 lists what changed and why.

This plan extends three others and repeats none of them: plans/duels-and-live-races.md (the rooms, the fair start, the replay), plans/races-more.md (the Race page, Race now, recordings) and plans/race-and-replay-polish.md (what a mistake cost, the moving keyboard, letter colors; all on main since December 21). Release labels here (RR0 to RR9) are working names; each takes the next free number when it is built.

## The rules this plan keeps

- Races exist only in the build with accounts. The build without them has no Race page and no sentence about any of this; every sentence here sits inside `{% if site.accounts.enabled %}`.
- A result is always the service's replayed figure. Nothing a browser claims is shown as a result.
- No free text passes between people. No missions for races. No limit on rematches.
- Quiet design: every new control has a 44 px target, text is never cut off, nothing is told by color alone, both themes read, and a page's calm ceilings only rise by the owner's word.
- Data already kept is used first. Each phase says what it adds in storage, requests and script.

## 1. What exists today

Checked against the code on December 22, 2026.

| Part | What is there | Where |
|---|---|---|
| The race | Your own text and cursor. Other racers are cursors in the text with a 16 px picture riding on each. On a phone a group race shows only the cursor just ahead and the one just behind. | `pages/live-run.js`, `engine/pace-caret.js` |
| The place list while racing | Built, but hidden from sight during the race; a screen reader hears "You are 2nd of 5." when your place changes, at most every 10 seconds. So a sighted racer sees no standing and no speed but their own. | `live-run.js` (the list takes `visually-hidden` when the race starts) |
| The finish | A verdict ("You finished 2nd of 4."), then a row for each racer: place, picture, codename, rating, speed, accuracy. No time. Your run folds into one row, "25 words, 18 seconds". Then Race again, Replay, Share, Say. | `live-run.js` (`rowsFromResult`, `finishList`, `renderFinish`), `social/place-list.js` |
| The replay | Every cursor replayed from its kept keystroke log on one clock, with a place list that reorders, Play, a bar, "0:09 / 0:17", and a speed button. It seeks by time. | `live/replay-view.js`, `live/replay-plan.js` |
| One run's detail | A speed chart by the second with a mark at each wrong key, a readout under the pointer, arrow keys, a spoken summary. The replay of one run tints each letter by its speed, moves a keyboard with it, and lists what each mistake cost. | `stats/run-detail.js`, `share/replay.js`, `engine/metrics.js` (`mistakeCosts`) |
| The logs | The service keeps every counted racer's keystroke log, guests included, for good. One request returns all of a race's logs to anyone who could have watched it. A 50-word run is about 1 KB. | `GET /live/replay/<code>`, `live_race_runs.log` |
| Race now | Signed in only. Four seats, a 10 second wait, empty seats filled with recordings of posted leaderboard runs near your speed. | `workers/api/src/live/now.ts` |
| A guest | Can join a race from its link or code, under a codename made for the visit; the run is replayed and kept like any other. Cannot press Race now. Signed out, the Race page shows its title, Have a code?, and Sign in. | `live/routes.ts` (`POST /live/guest`), `pages/race-page.js` |
| Telling racers apart | By picture and codename. The default themes are black and white; the only color is the cursor's line in the watch view and the replay, a hue by seat. A new account's picture is a letter in a disc, so four new racers look alike. | `practice.css` (`.live-watch__cursor`) |
| Time | A key gap is kept in whole milliseconds. The service keeps a run's time as a whole number of milliseconds (`ms`). The finish list shows no time; the results card shows "38s"; the replay clock shows whole seconds. | `engine/typing-engine.js` (`_klog`), `social/replay.ts`, `practice-boot.js` |

### Faults found on the way

Each is small and is mended in RR0, before anything new. RR0 also mended a tenth: the guide's article on live duels said a race's results are kept for 30 days, and they are kept. The first five were found in the code; the last four were seen in a race run locally with accounts on December 22.

1. **Before a replay plays, every racer wears place 1.** At time zero every racer has typed nothing, so every row has the same standing and takes the first place and its medal (`standings` in `live/replay-plan.js`). The watch view has the same pattern before the first key.
2. **A tie and its verdict can disagree.** The list calls the top two tied when their speeds are within half a wpm, and shows both as 1; the verdict reads the service's own place and can say "You finished 2nd of 2." beside it. The service's list has no ties at all, the tie looks only at the top two, and Race now's list (with recordings) has no tie rule.
3. **The privacy page says the service keeps each Race now's text and recordings "for a day".** They are kept for good, by the owner's decision of December 16 that races are kept (`sweepRaceNow` is empty on purpose). Only the sentence is wrong.
4. **A guest's daily limit is counted by the whole address**, so one IPv6 network can make many addresses. The rest of the service counts by network (`clientKey`).
5. **Stale words in the code.** Comments in `live/routes.ts`, `live/limits.ts` and `live/now.ts` still say 30 days and "10, 25 or 50", and three daily settings limit nothing since the owner's decision of December 16 that races have no daily limit. The comments are corrected and the settings marked as unused.
6. **One run, two speeds, on our own finish.** In a local race the finish list read 58.54 wpm and the spoken "Test finished" line 58.56; in a duel, 84.67 and 84.74. The list is the service's figure and the spoken line the browser's. This is the fault release 612c mends at its root; RR0 makes the spoken line wait for the service's figure in a race.
7. **The replay's speeds end in ".00"** (64.00 beside a result of 63.49), because a whole number is printed to two places. A speed while a replay runs should be a whole number, and the result its own figure.
8. **On a phone the replay's floating controls cover the racers' rows** beneath the text.
9. **The second person in a duel gets a 404** from the open duel's address when they join (a console error; the duel still runs). Confirmed: a duel its maker has not typed is its maker's alone, so the page asked the service for something it always refused. The room's own facts now say whose duel it is.

## 2. Time to the thousandth

The owner asked for times such as 0:06.802. This section says what such a figure is worth, then where to show it.

### How true a thousandth is

| Step | What happens | What it is good to |
|---|---|---|
| The keyboard | A wired keyboard reports its keys 125 to 1,000 times a second, and holds a key for a few thousandths first to be sure of it. A wireless one, and a phone's screen, report less often. | 1 to 8 thousandths at best, 10 to 20 on many |
| The browser's clock | The site reads `performance.now()` when the key reaches it. Browsers round that clock on purpose: to a tenth of a thousandth in some, to a whole thousandth in others, and to a tenth of a second in a browser set to resist fingerprinting. A busy page delivers a key up to one frame late. | 1 thousandth at best, 16 in a bad frame, 100 in the strictest privacy mode |
| The log | Each gap between keys is rounded to a whole millisecond, each by itself (`_klog`), so a run's time added up from its gaps can differ from its end less its start by several thousandths. That is why one run can show two speeds today. Another session is mending this as release 612c, which is not on main yet and, since it changes the engine, takes the whole release run of its own. | whole thousandths, as logged |
| The service | Replays the log and keeps the sum of its gaps as whole milliseconds. In a live race the room also checks the claimed time against what it saw pass, within two seconds. | It vouches that the time is the log's own, and that the log passed the bot checks. It cannot vouch for the thousandth itself. |

So a time such as 0:22.214 is **the log's time**: what the racer's browser recorded, exactly kept and exactly replayed. Every time this plan shows is that one figure, the service's sum, so a run has one time whatever release 612c's state; 612c makes the results card agree with it. The figure is true of the fingers to about a hundredth of a second, not a thousandth. The site shows the thousandth, because it is what was recorded and racers want it, and the owner chose that it also decides a race (Ties, below). The guide says what the figure is worth in one paragraph, "How time is measured".

### One format

- **Exact time:** minutes, seconds and thousandths, `0:06.802` and `1:02.145`, in Inter with tabular figures so a column lines up. One helper, `util/exact-time.js`, writes it everywhere.
- **Round time**, as today: `38s`, `1:02`.
- **A gap or a cost inside a sentence:** seconds with a unit, `0.318 s`, as the mistake costs already read.
- **Read aloud:** "18.214 seconds", "1 minute 2.145 seconds", in the row's label and the chart's table. A screen reader never hears "zero colon eighteen".

### Where each is shown

| Place | Today | Planned |
|---|---|---|
| A race's finish list and results page | no time | exact time, a column |
| A duel's result | no time | exact time beside each speed |
| A ranked run's result, and its row on a board | no time on the row | exact time on the result; on a board only in the row's detail, since a board is ordered by speed |
| The gap to the racer ahead | none | `0.318 s behind CedarHeron219` |
| The race replay's clock | whole seconds | tenths while it plays (`0:09.4`), the exact time when it rests and at its end |
| Results card of an ordinary run | `38s` | stays `38s`; the exact time is one line in More about this run |
| Stats, history, link previews, share cards, notices, the line between races | round | stay round |

The rounder figure stays wherever a person reads a time to know roughly how long, and the exact one shows wherever two people are being compared.

### Ties

Until this plan a tie was "speeds within half a wpm", for the top two only, worked out in the browser. On 25 words at 80 wpm that is more than a tenth of a second, a gap anyone can see on the clock; with thousandths on the page, two rows marked 1 beside 0:18.702 and 0:18.790 would look wrong.

**The rule (the owner, December 22, 2026: "Only the exact same time").** Racers are ordered by the service's own time, in whole milliseconds. Two racers share a place only when that time is the same, and then the next place is skipped: times of 18.700, 18.700 and 18.701 are 1st, 1st and 3rd. The list says a tie in words ("Tied for 1st"), and nobody takes the trophy. There is no window: 0:18.700 beats 0:18.701. The first draft proposed one of 0.020 s, and the owner chose the bare time. The guide says plainly what a thousandth is worth, and that the site goes by the time it recorded.

Every live race and duel ends only when every letter is right (the owner, December 16, 2026), so every racer the service replayed for a race typed the same characters, and among them order by speed is order by time.

**Recordings** were not typed under the race's rule (a leaderboard run may end with a wrong word), so a recording is placed by its speed, as today, ties with another run only at the same speed to two decimals, and no gap in time is ever stated against one; the gap is given in wpm.

**Where the rule lives.** One pure function, `engine/places.js`, called by the room, which sends each racer's place, ties included; the browser stops working out ties for itself, so a list and its verdict cannot disagree.

**Duels.** A recorded duel's result is rederived today from the two speeds and a fixed threshold each time a record is read or mended (`duel-record.ts`), so changing the rule would silently change old results. So: from the release on, each new duel result stores its outcome (won, lost or tied) when it is judged, under the new rule; results judged before keep the rule they were judged by. Best of three and handicap duels are scored in points and keep their own rules; this plan does not touch them.

## 3. Telling racers apart

Each racer in a race gets a **mark**: a small shape in a color, given by seat for that race. The mark is on the racer's cursor, their lobby row, their row in every list, their lane, and their line in the chart, and its shape is named in the row's label ("square"). So a racer is never told by color alone, and four new accounts with the same picture are four different marks.

- **You** are always the theme's own ink, a filled circle, the heaviest line. Nobody has to hunt for themselves.
- **Four shapes that read at 13 px:** circle, square, triangle, diamond. Seats two to four take the filled square, triangle and diamond; seats five to eight take the same four shapes hollow. Race now, the common case, is four seats, so it uses only the four filled shapes. Pentagons, hexagons and stars were tried and cannot be told apart at this size.
- **Shape decides; color helps.** Each seat's color is a fixed hue mixed toward the theme's ink, so it darkens on a light page and lightens on a dark one. A gate checks every built-in theme for 3 to 1 against the page. A theme a person builds for themselves cannot be checked ahead of time; there the mix keeps the mark at least as strong as muted text, and the shape still tells the racers apart.
- **A mark is a drawing, not an icon.** It is drawn in code, as the chart's cross and the keyboard's keys are, so the rule that icons are Lucide stands; it is listed as a decision for the owner all the same.
- The colors live in the race's own stylesheet, not in the site's tokens, so the change reaches no other page.
- A recording keeps the word Recording and its `history` icon beside its mark. A guest carries the word Guest.
- The medal colors stay on the place numbers of the first three. A mark sits beside the name, a medal on the number, and neither repeats the other.
- A mark is the seat's, not the person's. Letting each person keep a color was weighed and set aside: two people in one race could hold the same one.

## 4. The race itself

### The track (starting plan D)

Above the text sits a track that shows where everyone is. It has two forms.

- **Lanes:** a row for each racer, the mark and picture sliding from left to a flag at the right, the codename at the left, and the racer's speed so far at the right. Up to four lanes.
- **The strip:** one line, 28 px tall, with every racer's mark on it. It holds two racers or eight in the same height.

**Recommended default:** lanes when the race has four racers or fewer and the screen is at least 640 px wide; the strip otherwise, which means every phone and every large group race. A setting, **Race track**, of **Lanes**, **Strip** and **Off**, starts on Lanes. (As built it is under While you type, Around the text, one level down with the ticker, so the page's first level grows by nothing, and is a menu, as every setting of several choices is.) The strip was measured on a 390 by 844 phone with 300 px taken by the phone's keyboard: the race bar, the strip, six lines of text and the speed line fit above it (board 4).

Why not lanes everywhere: eight lanes are 224 px above the text, and a phone with its keyboard up has about 500 px for everything. Why not cursors alone, as today: a racer far ahead or behind is off the line you are reading, and the place list is hidden, so a sighted racer cannot tell whether they are winning. Why lanes at all: a first-time racer reads four lanes at a glance, and Race now is four seats.

The other racers' cursors stay in the text in every choice, as today. The track is hidden from screen readers; the place list, already built, stays their source, and what is announced does not change. Marks move by transform alone, once a frame at most; under reduced motion they step. A lane's speed changes twice a second at most, is a whole number, and is the racer's speed so far from the positions the room relays, which is the figure the list will show once every letter is right.

**The track never calls a finish early.** Positions arrive about twice a second and are smoothed between, so a mark could seem to cross the line a moment before or after it truly did. A rival's mark therefore stops just short of the flag until the room says that racer has finished and gives their time; then the mark takes the flag and the lane shows the time. Order at the flag is the order of the times.

A racer's position on the track is drawn on your own run clock, as their cursor is (plans/duels-and-live-races.md, B5): where they were this many seconds into their run. So the track and the result agree: the racer whose mark reaches the flag first on your screen is the racer with the shorter time. The clock starting at each racer's first key is kept; a slow start still costs nothing. The guide's article on races says both in two sentences.

### The wait, the countdown, the finish, racing again

- **The wait.** The Race now lobby keeps its 10 seconds. Each seat row gains its mark, so the racer learns "I am the circle; CedarHeron219 is the square" before the text appears. A guest racing recordings has no lobby (section 7).
- **The countdown.** The track is drawn during it with every mark at the start. Five seconds as now; three for a race against recordings alone, where nobody is waited for.
- **Your finish.** When you type the last letter your mark reaches the flag and your exact time appears on your lane or under the strip, "0:18.214", with your place so far. The others keep moving. Nothing flashes.
- **The result.** When everyone is done the page becomes the results page of section 5, in place. For a moment each figure is the browser's own; the service's replaces it, and after 612c the two agree.
- **Again.** Race again keeps focus and Enter presses it. Nothing here limits rematches.

## 5. The results page

One page for a race that just ended, a past race, and a duel. It is the finish state of `/practice/?live=<code>`, and a past race's link opens on it. In order:

1. **The verdict**, one line, and under it the gap: "You finished 2nd of 4." "0.318 s behind CedarHeron219." Against a recording the gap is in wpm.
2. **The list.** Place, picture, mark, codename, speed, accuracy, time. From 768 px also Start. At 390 px a row is two lines: place, name and speed, then accuracy and time beneath. A codename wraps. A tie reads "Tied for 1st" on each row. A racer who did not finish is listed last with "Did not finish" and how far the room saw them get ("19 of 25 words"). The rows are not controls.
3. **The buttons:** Race again, Replay, Share and More. On a phone Share sits in More, so the row is three.
4. **Where the race was won**, one line with a button (section 6).
5. **The race chart**, open (section 6).
6. **Rows that open in place**, closed to begin with, each with one figure as its preview:
   - **Your run:** speed, raw speed, accuracy, time, start, and the longest stretch without a mistake. From 768 px this is not a row: it sits open beside the chart.
   - **Mistakes:** "3 mistakes cost you 2.1 wpm", then each with its time to notice, time to fix and cost, worst first. Built already for one run; here it is given your log. Pressing a mistake opens the replay at it.
   - **Keyboard:** your keys tinted by speed.

**Replay has one home.** The Replay button opens the race replay in place, under the line about where the race was won. There is no Replay row as well, and nothing on the page opens inside something else that is closed.

**The first screen, counted.** At 390 by 844 with four racers the first screen holds the verdict, the list, three buttons, and the start of the line about where the race was won: four controls of the page's own. The chart and its two-way control begin on the second screen. With eight racers the list fills the first screen and the buttons follow it, which is the price of showing every racer without cutting a name. The race's result is a new measured state for the calm gate; its first ceilings are set by a measured run and shown to the owner as numbers before RR5 ships.

**Start** is the time from Go to the racer's first key **as the room saw it**. The racer's browser sends its first position on the frame after its first key, the room stamps its arrival against the Go it called, and that is the figure, kept as `start_ms`. (As built: the position the browser already sent does this, so there is no new message for an older room to refuse. The figure reaches the page with the kept race, a moment after the result, since a page left open from before would refuse a result with a new key in it.) It is the service's own, like every result, and it includes the trip over the network, so it is shown to a tenth of a second and no finer. It decides nothing, since a racer's clock starts at their own first key. A recording has no start.

## 6. The race chart, and where the race was won

### The chart (starting plan A)

One line for each racer across the words of the text.

- **Across:** the words, numbered, with every fifth word's number on the axis.
- **Up:** speed so far at each word. The line's last point is the racer's result, the same figure as in the list, so one run never shows two speeds.
- **A cross** on a racer's line at each word where they made a mistake.
- **At each line's end** on a wide screen, the racer's mark and codename; on a phone, the mark alone, since the list above is the legend.
- **A second view, Gap**, by a segmented control of **Speed** and **Gap**: each racer's time behind the leader at each word. Where two lines cross, the lead changed hands. This is the chart that shows how a race was won.
- **Under the pointer:** a rule at the nearest word and a readout above the chart, never a floating box that can be cut off: "Word 14 of 25, before", then each racer's speed and gap there, in place order. Pointing at a line brings it forward and thins the rest.
- **A recording** has its seconds behind at a word like any other racer, as the boards draw it. The rule of section 2 is about results: no verdict and no sentence states a time against a recording.
- **By touch:** a press sets the rule; a drag along the chart moves it; a press on a line's end mark brings that line forward. The page still scrolls up and down.
- **By keyboard:** the chart is one stop. Left and right move a word, Home and End jump, up and down choose the racer brought forward, and the readout is spoken: "Word 14, before. You, 82 wpm, leading. CedarHeron219, square, 77 wpm, 0.8 seconds behind."
- **As a table:** "Show as a table", an icon beside the i: a row for each word, a column for each racer.
- **With eight racers:** your line, the winner's, and the racers just ahead of and behind you are drawn in full; the rest are thin and grey until pointed at.
- **With the replay:** while the replay plays, the rule follows it; pressing a word in the chart moves the replay there.
- **Who has no line:** a racer who did not finish (the service keeps no log of such a run), a racer whose switch Let others replay my races is off, and a recording whose kept proof is gone. The chart says so in words: how many are not shown, under itself, and that a racer who did not finish has no line, behind its i, since the list above already says who (the owner's note of December 22, 2026 on text in cards).
- No zoom and no legend of switches. A race is 100 words at most, the readout carries the detail, and the list is the legend.

It is drawn by hand as SVG, as the run chart is, with no charting library: `viz/race-chart.js`, about 20 KB (the run chart, which draws one line, is 23 KB), loaded only at a finish or a replay and never with the typing page's own script. The figures come from a pure module, `engine/race-story.js`, about 6 KB, which turns the logs into each racer's time at each word, speed so far, mistakes, gaps and lead changes, and which a node gate can test without a browser.

**Data and cost.** The logs are already kept and already served by one request, the one Replay makes today. The results page makes that request once when the result arrives, and the chart, the replay, the mistakes and the line below all read it. That is one request for each racer who sees a result, and no new storage. The request reads about three D1 rows for each racer and, for a Race now, each recording's proof from R2. The room writes a race's places just after it sends the result, so the page asks a moment later and once more if the race is not there yet. A racer whose switch Let others replay my races is off has no line for others, and the chart says "One racer is not shown."

**Where the same chart goes:** a past race (the same page); a duel, with two lines, since a duel's result already carries both logs; a camp's race has none: checked in RR8, it keeps each run's speed and accuracy and not its keystrokes (`workers/api/migrations/0022_group_races.sql`), and keeping them would be a new promise to make on the privacy page; and later a run against your own best.

### Where the race was won (starting plan E)

One line, worked out by `race-story.js` from the logs:

- "CedarHeron219 took the lead at word 19, harbor, and held it."
- or "You led from the first word."
- and, for you, when a mistake of yours cost more than the gap ahead: "Your mistake on harbor cost 0.912 s. You finished 0.318 s behind."

As built the sentences are shorter, for the owner's note of December 22, 2026 on text in cards: "CedarHeron219 led from word 19, harbor." "You led from the first word." "Your mistake on harbor cost 0.912 s." Where somebody did not finish they may have led, so the line begins "Of those who finished,". It is left out for a tie, a race with a recording, and a race with a racer who has no line.

The line states what happened and leaves the conclusion to the reader. Its button, **Play from there**, opens the replay two seconds before that word. When the lead never changed and the finish was within half a second, the button reads **Watch the finish** and plays the last five seconds at half speed. When neither is so, the line stands alone. No time is compared against a recording.

Other ideas were weighed and dropped: times at each quarter of the text (the Gap view says it better), a fastest and slowest word for each racer (noise), and a record against each opponent on this page (it belongs to Duels, which has it).

## 7. Race now for guests (starting plan C)

Signed out, the Race page gains **Race now** as its one primary button, with one line: "No account needed. You race recordings of real runs near your speed." Sign in stays in the header, and a last line says what an account adds.

### How it works

- A guest's race is against three recordings. It needs no room: the browser asks once for a text and three logs, plays them as the other racers, and sends its own log once to be replayed. The result is the service's figure, as always. There is no wait; the countdown is three seconds.
- **Nothing is kept, so the answer is signed.** The first answer carries a signed note of the text and the recordings chosen, good for ten minutes. The browser sends it back with the run, and the service replays the run against that text and places it among those recordings. No row is written for the race.
- **The speed** to match is the guest's own recent speed from the stats in their browser. With none, the first race seats one recording near 35 wpm, one near 50 and one near 65, and the next race uses the speed just typed.
- **The name.** A guest is "You" to themselves and is shown to nobody else in this release.
- **Unrated.** No rating, no coins, no record, no board. The run is saved in the browser's own stats like any run.
- **The end.** One line under the result: "This race is not kept. Sign in and your races are kept, rated and counted." with Sign in. Race again is still the primary button. Replay and the chart work from what the browser already holds.

### Whose runs a visitor may race

Today the privacy page promises: "Nobody blocked by you, or who blocked you, is seated with you or races your recordings." A visitor has no account, so a block cannot be held against one. Two honest courses, and the plan recommends the first:

1. **A new switch, Let visitors race my recordings**, in Settings under Privacy, on to begin with, as every feature is. Off, that person's runs are never served to a visitor. A visitor never sees a codename whose owner has Show my codename on others' result cards off ("A racer"). The privacy page's sentence gains: "A visitor who is not signed in cannot be told from any other, so a block cannot hold against one. To keep your runs out of visitors' races, turn off Let visitors race my recordings."
2. Or recordings for visitors carry no codename at all ("A racer", for every seat), with no switch.

### What the privacy page must change

Four sentences are true today and would not be:

- "Signed out, there is no signup, no email collection, and nothing stored about you anywhere." A day's count by network is kept for the limit. The sentence gains that exception.
- "Signed out, nothing leaves your device unless you press Share, ..." gains "or race on the Race page".
- The block sentence above.
- The Race now paragraph gains: "Signed out, Race now sends your keystrokes once so the service can work out your result, and keeps none of it. It counts your races for a day by your network, to hold a daily limit."

### Limits and cost

| | |
|---|---|
| For one network | 60 guest races a day, on the service's ordinary limiter by network. A classroom behind one address shares it, which is why it is not lower; signing in lifts it. |
| For the whole site | A count of guest races a day, a setting changed without a release, 5,000 to begin with. Past it, a visitor is asked to pass the same challenge the contact form uses before each race. Race now is never closed to visitors, so one script cannot shut the door on everyone. |
| Requests for one guest race | 2 to the Worker, none to a Durable Object |
| Reads for one guest race | about 200 D1 rows to choose the text and recordings, and 3 proofs from R2; the choice for a speed band is held for five minutes, so most races read only the proofs, and those from the cache |
| Writes | 1 D1 row for the count |
| At 5,000 guest races a day | 10,000 Worker requests of the 100,000 the service may make in a day; no Durable Object use |
| Script | none on first load. The race code today is built around a room and a socket (`pages/live-run.js`); a race with no room is a second, smaller driver beside it, about 6 KB, sharing the track, the list and the chart. |

Recordings are posted leaderboard runs. Checked at the start of RR7: a signed-out visitor can already replay such a run from its board, so a race shows them nothing new; option 1's switch still lets a person keep out of these races. As built the race page is the same one, with a stand-in for the room (`live/solo-race.js`) rather than a second driver, so there is one race page to keep right.

### Guests among people, later

Seating a guest in a waiting Race now room with signed-in people is a separate, later release (RR9), decided by itself. It uses a room, so it costs what any race costs; a guest would then wear a codename made for the visit, followed by the word Guest, and the run would be kept with the race as a guest's run from a link is today.

## 8. The phases

Small releases, in order. Sizes: S is a day, M two to three, L about a week. Every release runs `voice`, `changelog` and `public-clean`; the gates named are the ones it needs besides.

**Where it stands (December 22, 2026):** RR0 to RR8 are built, each on its own branch, and each takes its release number as it joins main. RR9 waits for the owner's decision, two weeks after RR7 goes live (decision 12). Where a release was built otherwise than written here, the section says "as built".

| Release | What ships | Size | Files | Data and cost | Gates |
|---|---|---|---|---|---|
| RR0 | The faults of section 1: no places in a replay or a watch until someone leads; one speed spoken and shown; whole speeds while a replay runs; the replay's controls clear of the rows on a phone; the duel's 404; the list takes its places and its tie from one place, as the rule stands today; the privacy sentence; the guest limit by network; stale comments | S | `live/replay-plan.js`, `live/watch-view.js`, `pages/live-run.js`, `workers/api/src/live/limits.ts`, `routes.ts`, `now.ts`, `src/privacy.md` | none | `live`, Worker `live.test.ts`, `privacy` |
| RR1 | Exact time: the helper, the time in race and duel results, the exact line in More about this run, the replay clock in tenths, the spoken form, the guide's paragraph | S to M | `util/exact-time.js` (new, 1 KB), `social/place-list.js`, `pages/live-run.js`, `pages/duel-run.js`, `live/replay-plan.js`, `util/results-card-view.js`, guide parts | none; `ms` is kept already. Does not wait for 612c: every time shown is the service's | `live`, `open-duels`, `daily-duel`, `screen-reader`, `no-cut`, `calm` (race-live, the results card) |
| RR2 | Places and ties from the room; a duel's outcome stored when judged; "Tied for 1st" | M | `engine/places.js` (new, 1 KB), `workers/api/src/live/room.ts`, `social/duel-record.ts`, `open-duels.ts`, `daily-duel.ts`, `pages/live-run.js`, a migration adding `outcome` to `duel_results` and to the daily duel's rows | one small column a duel; old rows keep their rule | Worker tests for the same time, a thousandth apart, three tied, a recording, and an old duel read back unchanged; `live`, `open-duels`, `daily-duel` |
| RR3 | Racer marks in the lobby, on cursors, in every list, in the watch view and the replay | M | `util/racer-mark.js` (new, 2 KB), the race's stylesheet part (not the site's tokens), `pages/live-run.js`, `live/watch-view.js`, `social/place-list.js` | none | `live`, a new check of every mark's contrast on every built-in theme, `screen-reader`, `no-cut`, `typing-perf` |
| RR4 | The race story and the chart at a finish and on a past race, with its table, keys and touch | L | `engine/race-story.js` (new, 6 KB), `viz/race-chart.js` (new, 20 KB), `pages/live-run.js`, `live/replay-view.js`, a stylesheet part | one more request for each racer at a finish; no storage | new `race-chart` gate (node half for the figures, browser half for pointer, keys, touch and table), `screen-reader`, `calm`, `no-cut` |
| RR5a | The results page's list and layout: time, gap, did not finish with how far, Replay in place, Your run, Mistakes, Keyboard | M | `pages/live-run.js`, `social/place-list.js`, `live/race-results.js`, `live/race-more.js`, `live/replay-view.js` | none: how far a racer got is read from the positions the page already drew, since a page left open from before a deploy refuses a result with a key it does not know, and would then show no result at all | `live`, `calm` (a new state, the race's result, with its numbers shown to the owner), `screen-reader`, `no-cut`, `keyboard-nav` |
| RR5b | Start, and where the race was won with Play from there | M | `room.ts` (the stamp, from the first position), `routes.ts`, a migration for `live_race_runs.start_ms`, `live/replay-view.js` (start at a word), `pages/live-run.js` | 4 bytes a run; no new message | `live`, Worker tests for the stamp, `race-chart` (the line's sentences) |
| RR6 | The track: the strip and lanes, and the Race track setting | M | `live/track.js` (new, 4 KB), `pages/live-run.js`, `practice.css`, `util/settings-meta.js`, `settings-copy.js`, the guide | none | `typing-perf` with seven racers at four times slowdown, `live`, `race-first-frame`, `anchors`, `calm` (settings, race), `screen-reader` |
| RR7 | Race now for guests against recordings, the signed-out Race page, the new switch, the privacy page | L | `workers/api/src/live/now.ts` and `routes.ts` (a guest path that takes no user, the signed note, the run check), `limits.ts`, `pages/race-page.js`, `src/race.njk`, `live/solo-race.js` (new, 6 KB), `settings-copy.js`, `src/privacy.md`, the guide's `racing-signed-out.md` and `race-now.md` | section 7's table | `live` (a signed-out browser races three recordings to a result), Worker tests for both limits, the switch, the signed note and for nothing kept, `privacy`, `calm` (race-live, signed out), `screen-reader`, both builds |
| RR8 | The chart on a duel's result, and on a camp's race if its logs are kept | S | `social/duel-replay.js`, `pages/duel-run.js`, the camp race page | none | `open-duels`, `daily-duel`, `group-race`, `race-chart` |
| RR9 | Guests seated with people in Race now, if the owner wants it | S to M | `live/now.ts`, `live/room.ts`, `pages/live-run.js` | as any race | `live`, Worker tests |

RR7 touches other files than RR3 to RR6 and can be built beside them. RR6 changes the typing page during a race, so `typing-perf` runs alone before it ships. No release here changes the engine, the layout or the build, so none needs the whole release run; release 612c does, and is another session's.

**Script weight, all told:** about 40 KB of new modules before compression, none of it on first load and none on the plain typing test; a race's finish loads the chart and the story, and a race loads the track.

## 9. The owner's decisions

**Decided December 22, 2026.** The owner approved the boards ("Build as drawn"), and with them every recommendation below but the third, which they changed. Each is listed with the reason it was recommended.

1. **The time's format.** Decided: `0:06.802`, rather than `00:06.802` or `6.802 s`, in races, duels and ranked results. It is the replay clock's form already (0:09), it lines up in a column, and it is two characters shorter on a phone.
2. **Where thousandths show.** Races, duels, ranked results and the replay at rest; round figures everywhere else (the table in section 2). **Decided: yes.** Exact where two people are compared, round where one person reads how long.
3. **Ties.** Decided, and not as recommended: "Only the exact same time." The plan had recommended that times within 0.020 s share a place, since a keyboard measures no finer. Instead racers are ordered by the service's own time in whole milliseconds and share a place only when it is the same. Recordings are placed by speed; new duel results store their outcome and old ones keep the rule they were judged by.
4. **Start.** Shown from 768 px, to a tenth, as the room saw it, deciding nothing. **Decided: yes.** Racers like it, and a tenth is what the room can vouch for. The other course is to leave Start out.
5. **The clock still starts at each racer's first key.** **Decided: kept.** It is what makes a race fair across slow connections, and the track is drawn on the same clock, so what a racer sees is what the result says.
6. **Marks.** Four shapes, filled then hollow, with a color that helps, by seat; drawn in code and not counted as icons. **Decided: yes.** Shape decides, so every theme reads, and two racers cannot share a mark.
7. **The track's default.** Lanes for four or fewer on a screen of 640 px or more, the strip otherwise, with a setting of Lanes, Strip and Off. **Decided: yes,** for the reasons in section 4.
8. **The chart's second view, Gap.** **Decided: yes.** It is the one picture that shows where a race turned, and it costs one control.
9. **No zoom and no switches on the chart.** **Decided: none.** A race is 100 words at most, and pointing at a line does the work of both.
10. **Guests race recordings,** with nothing kept, 60 a day for a network, and a challenge rather than a closed door past 5,000 a day for the site. **Decided: yes.** It needs no room, so it costs least and risks least.
11. **Whose runs a visitor may race.** A new switch, Let visitors race my recordings, on to begin with, and the block sentence amended; or every recording nameless for visitors. **Decided: the switch.** A named rival is most of the pleasure, and the switch keeps the promise honest.
12. **Guests among people (RR9).** Still open, by the approved recommendation: decide after RR7 has run for two weeks, on what the counts show.
13. **The order.** RR0 to RR9 as written, with RR7 built beside RR3 to RR6. **Decided: yes.** True things first, then time, then the page the owner asked for, with the door for guests opening as soon as it is ready.

## 10. What the attack changed

One member of the team was set to find what was wrong with the first draft. What it found, and what was done:

| Finding | What changed |
|---|---|
| Release 612c is not on main, and old logs keep their rounding | Every time shown is the service's sum of the log; the plan no longer waits for 612c or calls a time exact beyond "the log's time" |
| With recordings seated, order by speed and order by time can disagree | Recordings are placed by speed and never given a gap in time |
| The tie rule chained, and duels rederive old results from a threshold | Ties were measured from the first racer of a place, until the owner chose the exact same time, which cannot chain; duel outcomes are stored from the release on |
| A start time carried in the log would break the replay, and was a browser's claim | Start is the room's own stamp, to a tenth, on a message of its own |
| The first screen held some thirteen controls, and Replay had two homes | Rows are not controls, Share sits in More on a phone, Replay opens in one place, and the chart begins on the second screen |
| A racer who did not finish has no log | No line is drawn for them, and the chart says so |
| Eight Lucide shapes cannot be told apart at 16 px, and no fixed colors reach every theme | Four shapes, filled then hollow, drawn in code; color mixed toward the theme's ink and treated as help |
| The track could show a finish the result denies | A mark waits short of the flag until the room gives the time |
| Guest races broke four privacy sentences and the promise about blocks | The sentences are listed, and a switch is proposed |
| The site-wide limit let one script close Race now to every visitor | Past the limit a challenge is asked; the door stays open |
