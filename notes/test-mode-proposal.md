# A typing test of our own

A research note and proposal, written on 1 November 2026, from the owner's remark that the site uses time mode as its "test" when it needs a test of its own with detailed options. It compares what a test is on MonkeyType and TypeGG with what GuerillaType has, and proposes how GuerillaType should define and build its own.

**Scope.** The test itself: what it is, how it is set up before the first key, what it measures, what counts, how a result is shown, and how records and boards are kept. Settings one by one are in [monkeytype-settings-parity.md](monkeytype-settings-parity.md) (written the same day by another agent) and are not repeated here. The stats page's bugs are in [stats-audit.md](stats-audit.md); this note cites them where they touch the test.

**How it was checked.**

- MonkeyType, on 1 November 2026, footer version v26.43.0: the live test page, the about page and the leaderboards page in a headless Chromium, signed out. I clicked every mode, opened the custom length, custom text and share dialogs, and finished one 10-word test to see the result screen. For the rules behind validity, personal bests and leaderboards I read the public repository (monkeytypegame/monkeytype, branch master, through raw.githubusercontent.com) only to learn what each rule does. MonkeyType is GPL-3.0: nothing below is its code, data or wording. Every description is mine, and no source is pasted here.
- TypeGG, on 1 November 2026 (the site says Beta): the home page, the solo page, the quote browser, the leaderboards page, the GG+ page and the news post of 14 October 2026 in a headless Chromium, signed out; its wiki (Ranked, Daily Quote, Rules, Metrics); and its public API description (api.typegg.io/v1/openapi.yaml). I typed one solo quote as a guest but did not finish it cleanly, so TypeGG's result screen is described from its news post and API, and marked so.
- GuerillaType: the code in this worktree (branch `task/video-speed` at e2ef8bb), and one run in the built site (`_site`, built at 15:51 the same day) served locally, to confirm finding 1 below. Anything I found by reading and did not run says "by reading".

---

## In short

**The three biggest gaps.**

1. **A personal best is not tied to a setup.** `bestKey()` in `src/assets/js/engine/session-recorder.js` (line 460) keys a best by mode and length only (`time:60`, `words:25`). The word list, punctuation, numbers and the forgiving settings are not part of it, and punctuation and numbers are not even stored with the run. A 60-second test on Spanish 1k with "forgive errors" on sets the same best as one on English 10k with punctuation. The results card says the best is "on this word list", which is not true.
2. **Runs that are not tests set test bests.** A test ended early with Esc sets the best for its full length (confirmed: a 60-second test ended after 6.6 seconds was saved as "time · 60s", called a new personal best, and earned 33 achievements). So do a repeated text, Practice my mistakes, a challenge, a "Type this test" run from a shared link, and a paused run.
3. **The setup is neither visible nor portable.** Before a test you cannot see the rules that judge it (difficulty, stop on error, the forgiving assists live in Settings). The address carries the mode and length but not the word list or the extras (`addressFor()`, `src/assets/js/pages/practice-boot.js` line 3397). MonkeyType's test bar shares a link with all of them.

**The proposal in five lines.**

1. A test is a timed, word or quote run with a setup fixed before the first key: kind and length, word list, punctuation, numbers, and rules. Everything else (zen, adaptive, lessons, drills, challenges, books, your texts, games) is practice.
2. The setup is shown in the mode bar, with one new "Rules" button, and carried whole in the address.
3. A test counts when it reaches its own end and lasts at least 15 seconds or 10 words, and it was not paused, idle at the end, a repeat, taken from a link, or over 250 wpm.
4. A counted test can set a personal best for exactly its setup, kept in a new `testBests` map; settings that make a test easier split the best, settings that make it harder do not.
5. It all works without an account. With accounts, each board is one named setup, and the card of a counted test on that setup offers a ranked run.

**The first two build steps.** (1) Stop non-tests from setting bests: an early end, a repeat, a practice run, a challenge, a pause or a shared link never sets one, and the card says why. (2) Record the setup with every run and show it in words on the card and in History.

---

## 1. What each site means by a test

### MonkeyType (checked 1 November 2026, v26.43.0)

**What a test is.** One run of one of five modes, chosen in a bar above the text. A new visitor gets 30 seconds, timed, on the 200 most common English words (the about page says so, and the bar showed 30 highlighted).

| Mode | Lengths | Notes |
|---|---|---|
| time | 15, 30, 60, 120 seconds, or a custom length | The custom dialog takes hours and minutes, and 0 for a test with no end, which you stop by bailing out. |
| words | 10, 25, 50, 100, or a custom count | 0 means no end. |
| quote | all, short, medium, long, and a longest group | Groups by characters: up to 100, 101 to 300, 301 to 600, over 600. A search button finds a quote. The public English file holds 6,488 quotes. Punctuation and numbers are greyed out. |
| zen | none | No text; you type freely and end it yourself. |
| custom | your text | Built simple, repeated, shuffled or random; limited by words, time or sections; words split on spaces or on a pipe; a file can be opened; a word filter and a character generator; tools to clean text; saved texts, and long texts that remember progress. |

**Before a test.** The bar holds punctuation and numbers (two switches), the mode, and the lengths for that mode. A share button opens "share test settings": a link that carries the mode, the length, punctuation, numbers, the language, the difficulty and the modifiers, which I saw in the dialog. Everything else that shapes a test is in Settings: difficulty (normal, expert, master), stop on error, confidence, minimum speed, accuracy and burst, lazy mode, and 48 "funbox" modifiers (the public list on this date; 25 of them still allow a personal best). The settings note covers each.

**What a result shows** (seen after a 10-word test, signed out):

- wpm and accuracy, large. Hovering gives two decimals.
- A chart of speed so far, raw speed per second, word bursts and error marks, with a line for the personal best and one for a tag's best, and a scale switch.
- The test type (here "words 10" and "english").
- Raw speed, characters as correct, incorrect, extra and missed, consistency (hovering adds a second figure based on key timing), and time (hovering adds the seconds and share spent away from the keyboard), plus the time typed in this sitting.
- Six buttons: next test, repeat test, practice words, the typed words one by one, watch the replay, and copy a picture of the result.
- Signed out, the screen asks you to sign in to save the result. Nothing is kept for a guest that I could see. A new visitor also gets one ad under the result.

**What counts** (from the public repository, front end and server). A result is not saved when:

- it is too short: a timed test set under 15 seconds, a word test under 10 words, a custom text limited to under 10 words or sections or under 15 seconds, zen under 15 seconds, or any test ended early, or with no end, under 15 seconds. A quote is never too short;
- no key was pressed in each of its last five seconds (away from the keyboard), unless it was ended early;
- it repeats the words of the test before (Repeat), except a quote;
- speed or raw speed is over 350 wpm (420 for a 10-word test), accuracy is under 75% (under 50% for someone who has left the leaderboards), or the timer and the clock disagree;
- it failed a difficulty or minimum rule.

The server checks key timing on fast runs with a module that is not public. There is no pause in a test that I could find; the only pause in the test code is the replay's.

**Personal bests.** Kept per mode and length (time, words, zen and custom), and inside that, separately for each language, with or without punctuation, with or without numbers, each difficulty, and lazy mode on or off. A quote run sets no personal best. A run ended early sets none. Neither does a run with a modifier that may not set one, or a run with stop on letter and accuracy under 100%. Tags can hold bests of their own.

**Leaderboards** (the live page, and the repository's rules):

- All-time, English only: 15 and 60 seconds. Columns: name, wpm, accuracy, raw, consistency, date. The board refreshes on a timer.
- Daily: 15 and 60 seconds in seven languages (English, Spanish, German, Portuguese, Indonesian, Italian, French), reset at midnight UTC, with yesterday's board on a button.
- Weekly XP.
- Who is on them: an account that is not banned, has not opted out, and has typed more than two hours (the public default; the live value is not confirmed). A run counts when it is valid, not ended early, uses an allowed modifier, and did not trigger stop on letter. The all-time board takes each account's fastest 60-second or 15-second best per language, leaving out lazy mode.

### TypeGG (checked 1 November 2026, Beta)

**What a test is.** One quote, typed to its end. There is no time or word mode. Each quote carries a difficulty rating (the browser's filter runs from 0 to 16 and up; the quotes I saw were 4.15 to 7.49), a complexity rating from 0 to 10, its length in characters, its source (book, film, song, game and others), tags, how often it was played and by how many people, likes, its submitter, and a status: ranked, unranked or pending. Quotes may hold tabs and line breaks, shown as marks in the text; I typed a line break with Enter.

**Ranked quotes.** A quote is ranked when it meets six rules on the wiki: at least half English; from a published work; printable ASCII only; exactly as the source; not repetitive, redundant with another ranked quote, or a cut sentence; and no political advocacy. A quote that fails stays unranked. Only ranked quotes earn performance points and appear in Quickplay.

**Ways to play.** Solo (one quote at a time); Quickplay (live races on ranked quotes, with your average over the last 10, 25 or 50 races, and a sitting that resets after 30 minutes away); private lobbies (which may use any text); Duels (a one-on-one game of offering and banning quotes); and the Daily Quote (a new one at midnight UTC; each week the seven difficulty bands, 1 to 2 up to 7 to 8, are shuffled across the days; at most 2,000 characters; a board for each day, and a streak). "Universes" split ranked play and points by language.

**Before a test.** Choose the quote: the next "recommended" one, or the Quickplay pool (for subscribers), back and forward through them, or any quote from the browser, which filters by played, unplayed, liked, ranked, unranked, pending, difficulty, length (50 to 10,000 characters), year, source type, tags and language, and saves filter presets. Before typing you can scroll to preview a long quote. There is no length, word list or extras choice: the quote is the setup.

**The result** (from the news post of 14 October 2026 and the API, not seen whole). Speed, raw speed (the API says "without accuracy penalties"), accuracy, duration, the points earned (and points before penalties, for subscribers), average time to react to a typo and to fix it, and how the run ended (finished, quit, did not finish). The replay page animates a key-speed heatmap, shows for each typo how much speed it cost and how long it took to fix, says whether a new best on a quote lands in your top 250, filters your history on a quote, and saves the result as an image.

**Records and ranking.** One best per person per quote, on that quote's board (filtered by country, layout and friends, and by solo or Quickplay). A profile adds total points, best single score, "nWPM", accuracy, level and experience, races, quotes typed, first places, podiums, top tens and daily streaks. The leaderboards page has 13 boards: total points, nWPM, top play, fastest race, Quickplay average (best 25 races in a row, after at least 50), wins, current and best daily streak, level, races, play time, characters typed, and countries; each can be filtered by country, layout family, language and game mode.

**How points are worked out is not public.** The wiki page on metrics is marked "TBD", and the API names the fields without formulas. The API does say a quote's predicted speed is "the difficulty rating behind pp and nWPM". Not confirmed: the weighting of total points, and what nWPM means exactly.

**Money.** Ads, and GG+ at $4.99 a month or $49.99 a year: no ads, cosmetics, per-quote boards among friends and country, more browser filters, raw point values, a points calculator and "nWPM requirements". As a guest I could type solo; the Daily Quote asks for a login. Whether a guest's runs are kept is not confirmed.

---

## 2. What GuerillaType has now

### The home page and the practice page

- `/` and `/practice/` render one partial, `src/_includes/partials/practice/typing-shell.njk`, and boot one script, `src/assets/js/pages/practice-boot.js` (plans/app.md, 4b). The first test is 30 seconds, timed, on English 1k (decision 14). After a choice, `tt:first-test` in localStorage remembers it, written only once there is something to keep.
- The mode bar (typing-shell.njk lines 117 to 186): the mode (time, words, quote, zen, adaptive); the lengths (15, 30, 60, 120 seconds and a custom 5 to 3,600; 10, 25, 50, 100 words and a custom 1 to 1,000; short, medium, long, any quotes); punctuation and numbers, for time and words only; and the word list, a select of 69 lists in groups, for time, words, zen and adaptive. Then Restart and More (pause, end test, auto-advance, tape, search, typing settings, how it works, feedback).
- On a phone the bar folds into one button ("Time · 30 s") that opens a sheet titled "Test settings" (typing-shell.njk line 384) holding the same groups.
- The address: a choice in the bar rewrites it with `mode` and `duration`, `words` or `quote` (`addressFor()`, practice-boot.js line 3397). The word list and the extras are left out on purpose ("belonged to the test that came before"). A `?lang=` in an address is read for that visit, but the bar drops it on the next choice; punctuation and numbers come only from the profile.
- A lesson, drill, book, text of your own, challenge or ranked run hides the mode bar and shows only Restart and More.

### What "time mode" does

- Its text is 80 words drawn from the list, shuffled, with punctuation and numbers added when they are on (`decorated(uniformText(list, 80))`, practice-boot.js line 1199, and `decorate()` in `engine/wordpicker.js`). As the cursor nears the end it streams more, so an hour never runs out (line 1302).
- The clock starts on the first key and the run ends on the first frame after the bell (`typing-engine.js`, `beginRunning`). Pause in More stops the clock, a key resumes it, and the paused time is left out (lines 788 to 816). Esc or End test ends it early.
- Speed is correct keystrokes over five, per minute; raw is every keystroke; accuracy is correct over all keystrokes; consistency is 100 minus the coefficient of variation of the word speeds (`engine/metrics.js` lines 7 to 27). A run over 250 wpm is flagged suspect (typing-engine.js line 955).

It is the de facto test because it is the first test (decision 14) and the guide sends newcomers to it to measure their speed ("Take a 30-second test"; under Time, "Use this mode to measure your current speed"). Nothing about it is a test in the sense of a fixed, recorded setup.

### What a result records

`recordSession()` (session-recorder.js from line 121) stores, for every run: the mode, the length setting, speed, raw, accuracy, consistency, keystrokes, correct keystrokes, errors, the word list id, the keyboard layout, whether it is suspect, the elapsed time, a length tag for words and quotes (`w:50`, `q:long`), the four character counts, and a share record (ids, the seven settings that change what a key means as a bitmask, and a hash of the text). Up to 1,000 runs are kept (`SESSIONS_CAP`).

Not stored: punctuation, numbers, difficulty, confidence, the minimums, whether the run was paused, ended early or repeated, or whether its text came from a link. A pause and an early end are only in the keystroke log, which stays in IndexedDB on this device.

### What counts today

- A failed run (difficulty or a minimum) is shown and dropped.
- A run ended early is dropped below 20 keystrokes or 5 seconds (`MIN_COUNTED_KEYS`, `MIN_COUNTED_MS`, typing-engine.js lines 25 and 26). Above that it is saved like any other.
- A run over 250 wpm is saved, flagged, and counts toward nothing: no best, no XP, no streak day (session-recorder.js; owner's decision of 15 October).
- A run that reaches its own end always counts, however short. There is no idle rule.

### Personal bests today

- `profile.modeBests`, keyed by `bestKey()` (session-recorder.js line 460): `time:<seconds>`, `words:<words in the text>`, `quote:<short|medium|long|epic>`, and `<mode>:total` for every other mode (zen, adaptive, lesson, drill, custom, book, idiom, poem, parable). The `challenge` branch never runs, because a challenge run is recorded under the challenge's own mode (stats-audit.md, line 158).
- `lifetime.bestWpm`: the fastest run of any kind, the "New personal best" badge. A lesson drill or a short custom test can hold it.
- The stats panel lists the keys sorted as text, so "Time · 120s" comes before "Time · 15s" (`pages/stats-boot.js` line 377), and shows speed, accuracy and date.
- History marks its own best per mode, length and list (`stats/history.js`, `markBests`), so the table and the panel can disagree.
- Achievements read `modeBests` keys (`engine/achievements.js` lines 213 to 224: 30, 60 and 300 seconds, 25 and 100 words, every timed length).
- With accounts, the public profile publishes up to 16 `time:N` and `words:N` bests (`engine/public-summary.js` lines 34 to 36; the Worker accepts the same shape, `workers/api/src/profile/routes.ts`).

### Ranked runs and leaderboards (accounts only)

Four boards (`engine/ranked.js` lines 28 to 33): 15 seconds, 60 seconds, 50 words, and a daily 50 words that everyone types the same on a UTC day. A ranked run starts from Leaderboards ("Play ranked") or `/practice/?ranked=<board>`. The server picks a seed when you press Start, from a frozen copy of English 1k; the run uses the default settings whatever yours are; it cannot pause; a run ended early cannot be submitted; nothing is sent until you press Submit. The server replays the keystroke log and refuses a run under 75% accuracy, over 250 wpm, with machine-like key timing, with claims that differ from its replay, or older than its ten-minute ticket; the account must be a day old (`engine/verify.js`, `lb/boards.js`, `workers/api/src/lb/routes.ts`). One entry per account per board and period, with a public replay as proof. The leaderboards page is built only with accounts.

### Where GuerillaType already matches or leads

- The same five kinds of run as MonkeyType's bar (time, words, quote, zen, and your texts on their own page), with the same preset lengths and custom values up to an hour, plus adaptive practice.
- A results card with the same core (speed, accuracy, time, a chart of net and raw speed with error marks, raw, consistency, character counts), plus the speed of each word, the keys that slowed you down, a replay inside the card, Practice my mistakes or slow words, and one-press sharing with a replay link, a short link and a video.
- "Type this test" on a shared link, with the sharer's run as a ghost cursor. Neither other site lets a friend type your exact words against your run from a link.
- Everything works without an account and is kept on the device. MonkeyType keeps nothing for a guest.
- Every ranked run's keystrokes are replayed by the server before it reaches a board, and each entry has a public replay. MonkeyType's timing checks are private; TypeGG's are not documented.
- The strictness settings match MonkeyType's (stop on error, difficulty, three minimums, confidence, lazy mode, strict space), and presets A to H are tied to a test.
- 69 word lists, 20 of them code; a screen reader can follow a test (accessibility phase 2).

### Where it falls short

Numbered so the gap list and the build plan can point at them.

1. **An early end sets the full-length best.** Confirmed in the built site: `/practice/?mode=time&duration=60`, 82 characters in 6.6 seconds, then Esc. The card said "time · 60s", "New personal best" and "33 new achievements", and `modeBests["time:60"]` became 150.1 wpm. The engine reports the setting as `duration` for a stopped run too (typing-engine.js line 962) and `bestKey()` uses it. The same holds for a word test, keyed by the words in its text. By reading, a 300-second test ended after 5 seconds earns "Five-minute PR" the same way.
2. **A best ignores the setup.** As above: no list, no extras, no assists in the key, and the card's tooltip claims the list (practice-boot.js line 2769: "at this length, on this word list"). The public profile would publish these numbers as they are.
3. **Repeats, practice and links set bests.** Repeat types the same words again (`window.ttRepeat`, line 3162) and can set a best. Practice my mistakes records a word test of 12 to 40 of your own missed words (`startWordPractice`, line 3152) and sets `words:<n>` bests. "Type this test" on /r/ records the viewer's run under the link's mode and length (`share/ghost.js` line 379), so a link can carry any text. 32 of the 38 challenges are timed or word runs and set those bests on their own sources (pangrams, numbers).
4. **A paused run sets a best.** Pause leaves its time out, so a 60-second test can be two 30-second sprints.
5. **No length floor for a best.** A finished 5-second or 1-word custom test makes a best of its own (`time:5`, `words:1`).
6. **A word test longer than its list is cut short.** `uniformText()` shuffles and slices, so 1,000 words on English 1k (824 words) gives 824, the live counter says 1,000 left, and the best is filed as `words:824` (by reading).
7. **The setup is invisible.** The card's line reads "time · 60s · en-1k" (a code id, and no extras or rules; line 2781). The rules that judge the run are in Settings, not by the test.
8. **The address and links lose the setup.** No word list or extras in the address (gap 3 in the summary).
9. **Quotes are thin and have no per-quote best.** 441 quotes: 284 short, 154 medium and 3 long by the site's own buckets (`src/data/quotes.json`, counted 1 November), and the copyright audit proposes removing 204. MonkeyType has 6,488 in English; TypeGG rates each quote. `corpusProgress` keeps the latest finish of a quote, not its best. The best key's quote buckets add "epic" from 500 characters while the rest of the site has three buckets (stats-audit.md, B13).
10. **The bests panel is thin.** Text order, no raw or consistency, no link to the run, no line for the best on the card's chart.
11. **No idle measure.** Nothing says how much of a run had no keys.
12. **Boards are few and separate.** Four boards, English 1k only, and an ordinary test can never become a ranked one (by design: the text must come from the server). Nothing on an ordinary test's card says a board exists for it.

---

## 3. The gap list

"Add?" means: yes; no by design, with the reason; or later.

| Feature | MonkeyType | TypeGG | GuerillaType now | Add? |
|---|---|---|---|---|
| Timed test, presets and custom | 15 to 120, custom, endless | no | 15 to 120, custom 5 to 3,600 | Have. Add a 15-second floor for a best. |
| Word test, presets and custom | 10 to 100, custom, endless | no | 10 to 100, custom 1 to 1,000 | Have. Floor of 10 for a best; fix lists shorter than the count (6). |
| Quote test by length | 4 groups and all | the only test | short, medium, long, any | Have. One bucket rule (9). |
| A chosen quote, search | search | browser with many filters | by id, favorites, collections, today's | Later: search in the sheet. |
| Quote difficulty rating | no | yes | no | Later, computed from the text, never voted. |
| Ranked and unranked quotes | no | yes | no | No by design: every quote on the site should be fit to count; the copyright audit decides which stay. |
| Endless timed or word test | yes (0) | no | zen | No: zen is the endless run. |
| Punctuation and numbers | yes | in the text | yes, not stored with the run | Yes: store them and key bests by them (2). |
| Word list or language | many | per language | 69 lists | Have. Key bests by list (2). |
| Setup in a shareable link | yes, whole | quote link | mode and length only | Yes: list and extras too (8). Never the rules. |
| Rules visible before a test | Settings | n/a | Settings | Yes: a Rules button by the test (7). |
| Presets | yes | browser presets | A to H, tied to a test | Have. Later: save the current setup from the Rules dialog. |
| Modifiers ("funbox") | 48 | no | none | Later, as practice only, never a best. |
| Too-short rule | 15 s, 10 words | n/a | 20 keys and 5 s for an early end only | Yes: floors for a best (5). |
| Early end | saved, no best (under 15 s, not saved) | recorded as "quit"; rules not documented | saved, sets the full-length best | Yes: saved, no best (1). |
| Away from keyboard | not saved | in lobbies, a player who is away is moved to the spectators | nothing | Yes: idle seconds shown; no best if the last 5 seconds had no key (11). |
| Repeat of the same words | not saved (quotes exempt) | repeats are normal (per quote) | saved, can set a best | Yes: saved, marked, no best; quotes keep a per-quote best (3). |
| Pause | none found | not seen | yes, can set a best | Yes: keep Pause, but a paused test sets no best (4). |
| Speed ceiling | 350 (420 for 10 words) | not documented | 250, flagged | Have (250 is stricter). |
| Accuracy floor | 75% | not documented | none locally; 75% for boards | No for local tests: a slow, careful run is still yours. Keep 75% for boards. |
| Personal best per setup | mode, length, language, extras, difficulty, lazy | per quote | mode and length only | Yes (2). |
| Per-quote best | no | yes | no | Yes (9). |
| Tag bests | yes | no | tags, no bests | Later. |
| Best line on the chart | yes | n/a | no | Yes (10). |
| Two decimals on hover | yes | yes, on boards | no | Later: in the tooltips. |
| Key consistency | yes | not seen | no | Later. |
| Idle time on the card | yes | not seen | no | Yes (11). |
| Typed words one by one | yes | replay | word strip, replay | Have. |
| Cost of each typo | not seen | yes | slow keys, word speeds | Later: from the keystroke log, in Details. |
| Error reaction and recovery time | not seen | yes | no | Later: from the keystroke log. |
| Replay of the run | yes | yes | yes, in the card and by link | Have, and leads (ghost). |
| Result as an image | screenshot | image | share card, video | Have. |
| Save without an account | no | not confirmed | yes, everything | Have, and leads. |
| Leaderboards | 15 and 60 s, all-time English, daily in 7 languages | 13 boards, per quote | 4 boards, English 1k, accounts only | Later: more boards as named setups (12). |
| Daily test everyone shares | daily boards | Daily Quote, streaks | today's quote; daily ranked board (accounts) | Later: a daily word test with no server. |
| Performance points or rating | no | yes, formula not public | no | No for now: it needs every run on a server, which only an account could do, and nothing is public by default. |
| Real-time races, lobbies, duels | no | yes | no | Later (PARITY.md; Workers Paid). |
| Country and layout boards | no | yes | no | No by design for country (it is stored nowhere). Later for layout. |
| Weekly XP board | yes | no | no | Later (IDEAS.md). |
| Minimum account standing for boards | 2 hours typed | not documented | account a day old | Have, in our own form. |
| Ads, paid tier, paid insights | ads (a new visitor sees one); paid tier not checked | ads; GG+ | none | No by design: donations only, no perks. |

---

## 4. A proposal: the GuerillaType test

### 4.1 What a test is

**A test measures your speed on a setup you choose before the first key, and keeps a personal best for exactly that setup.** Three kinds: timed, words, and quote. The home page is a test (decision 13), and so is any `/practice/?mode=time|words|quote` address.

Everything else is practice: zen, adaptive, lessons, drills, challenges, book pages, poems, idioms, parables, your texts, Practice my mistakes and slow words, ranked runs (which have their own board), "Type this test" on /r/, and games. Practice runs are saved, feed stats, XP, streaks and the adaptive model as now, and keep the bests that mean something for them (a lesson's, a challenge's, a drill's). They never set a test best.

How it differs from today: the mode bar does not change shape; what changes is what a run from it means. A test has a recorded setup, rules you can see, and a best that compares like with like.

### 4.2 The setup, and its defaults

| Part | Choices | Default | Where |
|---|---|---|---|
| Kind and length | timed: 15, 30, 60, 120 seconds, custom 5 to 3,600; words: 10, 25, 50, 100, custom 1 to 1,000; quote: short, medium, long, any, today's, one by id | 30 seconds, timed | Mode bar, as now |
| Word list | the 69 lists | English 1k | Mode bar, as now |
| Punctuation | off, on | off | Mode bar, as now |
| Numbers | off, on | off | Mode bar, as now |
| Correction | type past mistakes; fix each word; fix each letter (stop on error) | type past mistakes | New Rules dialog (same profile field as Settings) |
| Backspace | allowed; within the word; none (confidence) | allowed | Rules dialog |
| Difficulty | normal; expert; master | normal | Rules dialog |
| Minimums | speed, accuracy, burst | off | Rules dialog |
| Assists | forgive errors, space skips words, ignore capitalization, skip punctuation, lazy mode | all off | Rules dialog |
| Strict space | off, on | off | Rules dialog |
| Display | tape or lines, live speed and accuracy, blind mode, the on-screen keyboard, the pace cursor | as now | More and Settings, as now; never part of the setup |

The defaults are today's first test, so a newcomer sees nothing new. The Rules dialog writes the same profile fields Settings does (`testConfig()` in `profiles.js`), so the two cannot disagree.

**The rules name.** The Rules button reads "standard" when every assist is off and difficulty is normal; "assisted" when any of the five assists is on; and "expert" or "master" for those difficulties. When an assist and a difficulty are both on, it reads "assisted", because that is the one that splits a best. One word, so the bar stays one line.

### 4.3 What counts

A test **counts** (may set a personal best) when every row holds. A test that does not count is still saved and still feeds stats, unless the last column says otherwise, and the card says in one line why it set no best.

| Rule | Why | When it fails | Today |
|---|---|---|---|
| It reached its own end: the bell, the last word, the last letter of the quote | A 6-second sprint is not a 60-second test | Saved if 20 keys and 5 seconds, as now; no best | Sets the full best (finding 1) |
| At least 15 seconds or 10 words (quotes any length) | MonkeyType's floor; it matches the smallest presets | Saved; no best | Any length |
| Not paused | Pause leaves time out, so the speed is of two shorter runs | Saved; no best | Can set a best |
| A key in its last 5 seconds (timed tests) | A run left to the clock is not a measure | Saved; no best; its idle seconds are shown | Nothing |
| Not a Repeat of the words just typed | A rehearsed text is not a fresh test | Saved, marked repeated; no length best (a quote's own best still counts) | Can set a best |
| Its text was drawn by the site | A link can carry any text | Saved as practice ("Type this test"); no best | Can set a best |
| At most 250 wpm | Owner's rule of 15 October | Saved, flagged, counts toward nothing, as now | Same |
| Not failed (difficulty, minimums) | As now | Shown, not saved, as now | Same |

One repair goes with these rules: a word test always gets every word it asks for. Once the list runs out, the draw starts again with a fresh shuffle, so a 1,000-word test on the 824 words of English 1k is 1,000 words (finding 6).

What a test that does not count says, in place of today's "Saved to this profile" line (so the card's first screen does not grow):

- "Ended early, so this run sets no best. Finish a test to set one."
- "Shorter than 15 seconds, so this run sets no best." (or "Fewer than 10 words")
- "Paused, so this run sets no best."
- "No key in the last 5 seconds, so this run sets no best."
- "The same words again, so this run sets no best."

### 4.4 Personal bests, kept per setup

**The key.** One string per setup: kind and length, word list, extras, rules, layout. For example `time:60|en-1k|-|std|qwerty`, `words:25|en-5k|pn|assist|colemak`. A quote test has two: its length bucket (`quote:short|std|qwerty`) and the quote itself (`qid:<id>|std|qwerty`).

**What splits a best and what does not.** A setting that can make a test easier splits it; one that can only make it harder does not.

- Split: the kind and length, the word list, punctuation, numbers, any of the five assists (as one "assisted" mark), and the keyboard layout (open question 8).
- Not split, but recorded and shown: stop on error, confidence, strict space, difficulty and the minimums (each can only slow or fail a run), and every display choice.

**The record.** `profile.testBests[key] = { wpm, acc, raw, cons, at, id }`. The `id` is the run, so the panel can open its replay where the device still has it. Kept by the same rule as now: a faster counted run replaces it; a tie stays with the earlier run (`sync/merge.js`, `maxByField`).

**The run.** Each saved run gains a small setup field (the extras, the assists mark, the difficulty; the list and layout are already stored) and, when it did not count, a reason code (`early`, `short`, `paused`, `idle`, `repeat`, `link`, `practice`, `ranked`). A few bytes, because sync uploads every run.

**The lifetime best.** "Best speed" becomes the fastest counted test of any setup, so a lesson drill or an early-ended sprint can no longer hold it. The card has one badge, "New personal best", which means this setup. Today's second badge, "New best for this test", goes.

**The stats panel.** Bests grouped by kind and ordered by length (15 before 120), each named in words ("60 seconds · English 1k · punctuation · assisted"), with speed, accuracy, raw, consistency, date and a link to the run. Older bests stay in their own list (see 4.8). History's "best" badge uses the same key, so the two lists agree.

### 4.5 The result screen

Built on today's card (plans/app.md 6a, decisions 20 to 23). The first screen keeps its parts and its fit at 360 by 640.

- **The setup in words** in place of "time · 60s · en-1k": "60 seconds · English 1k · punctuation and numbers · standard". The rules word appears only when it is not standard, to keep the line short.
- **The best, said once.** Either "New personal best" beside the speed, or a quiet "Best: 92 wpm" for this setup. A thin line on the chart at the best's speed for a counted test.
- **Why it set no best**, in the line under the heading (4.3), with what to do next.
- **In Details**, new rows: idle time ("7 s with no keys"), the rules in full when they are not standard, and, later, each typo's cost and the time taken to fix it, from the keystroke log (`engine/metrics.js` `analyseRun` already walks it).
- **Practice runs** (a challenge, a lesson, Practice my mistakes) keep their own lines and buttons as now, with no test best line.

### 4.6 Where it lives in the interface

- **The mode bar** keeps decision 16's five modes in the same order. Zen and adaptive sit after a thin divider in the same group, and their tooltips say they are practice and set no test best (open question 1). After the word list, one quiet button names the rules ("standard") and opens a **Test rules** dialog with the switches of 4.2. The bar stays one line at 1,024 px and up; below that it is in the sheet.
- **The phone sheet** gains a Rules row that opens the same switches as large rows. The summary button can stay "Time · 30 s"; the extras show in the sheet.
- **More** gains "Test rules" (the same dialog) beside "Typing settings".
- **Settings** keeps every switch; Test behavior and Typing assists say they are also in the test's Rules.
- **The address** carries what the text is: `/?mode=time&duration=60&lang=en-5k&punctuation=1&numbers=1`. An address opens that test for the visit and stores nothing until you make a choice, as `?lang=` already does. The rules never travel in a link: a link must not switch on someone's assists. Every address that works today keeps working: no new parameter means the visitor's own list and extras, as now.
- **The first paint** (the inline script in typing-shell.njk) reads the new parameters the way it reads `duration`, and draws early only when the list is English 1k and the extras are off, as now.
- **Presets A to H** stay. Later, "Save as a preset" in the Rules dialog.

### 4.7 Without accounts, and with them

**Accounts off (the default build).** Everything above works on the device: the setup, the rules, what counts, bests per setup, the card, the address. Nothing is sent anywhere. No sentence mentions boards: the leaderboard lines are inside `site.accounts.enabled`, as the guide's are today.

**Accounts on.**

- **Boards are named setups.** Today's four boards are `time:15`, `time:60` and `words:50` on the frozen English 1k with standard rules, plus the daily. The leaderboards page names them that way ("60 seconds · English 1k · standard"). Later boards are more setups (30 and 120 seconds, 25 and 100 words, punctuation, English 5k, other languages; TODO.md section 5 budgets Workers Paid before boards go beyond English).
- **A counted test on a board's setup** gets one line in Details: "This setup has a leaderboard. Ranked runs start from Leaderboards." with a link that opens the ranked panel. An ordinary test still cannot be submitted, because a ranked text must come from the server before the run.
- **Ranked runs** keep every rule they have (ticket, default settings, no pause, explicit Submit, server replay). Locally they are saved as practice with the reason `ranked`, so the local best and the board stay separate records.
- **The public profile** (opt-in, as now) publishes only counted, standard-rule bests, named with their list (`time:60:en-1k`). The Worker's accepted shape changes with it (`workers/api/src/profile/routes.ts`, `engine/public-summary.js`). Accounts have not launched, so no stored server data needs converting.
- **Sync** carries `testBests` by the same per-key maximum as `modeBests`.

### 4.8 Migration

- **Old bests stay, read only.** `modeBests` is kept and still synced, so a device still on the old build loses nothing. The stats panel shows it as "Older bests", with one sentence: "Set before tests recorded their word list and extras." New counted tests fill `testBests` from the first run after release. Old bests are not converted, because their list, extras and assists were never stored (open question 9).
- **Profiles.** Schema 7: `migrateV6ToV7()` in `storage.js` adds `testBests: {}`, and `newProfile()` declares it, because the sync fold cannot reason about a field that may be missing (the rule in `profiles.js`). `check-upgrade` must pass with a profile written by the live site.
- **Achievements.** Nothing earned is taken away (achievements phase 1). The personal-best achievements read `testBests` (a counted 30-second test on any list, and so on) as well as `modeBests`, so a best set either way still counts.
- **Runs.** New fields on new runs only. Old runs show a dash for setup in History, as runs from before character counts do.
- **Links.** Every `/?mode=...` address, `?mode=tape`, a preset, a share link and a short link keeps working. "Type this test" still works; its run is saved as practice and no longer sets a best.
- **Copy.** The guide's Practice modes and Test behavior sections, the card's tooltips and the settings hints change in the same commits as the gates that pin them (CLAUDE.md).

---

## 5. Build plan

Each step ships on its own, behind no switch, and leaves the site true in both builds. Gates are `scripts/check-*.mjs`.

**Step 1. Stop non-tests from setting bests.** No new interface; the card's line changes.
- An early end, a repeat, a pause, Practice my mistakes or slow words, a challenge and a "Type this test" run never set a `modeBests` entry or the lifetime best; each is saved with a reason code. The card replaces "Saved to this profile" with the reason when there is one. The false "on this word list" tooltip goes.
- Files: `engine/typing-engine.js` (report `paused` and `stopped` in the result), `pages/practice-boot.js` (`handleFinish`, `ttRepeat`, `startWordPractice`, the card's lines), `engine/session-recorder.js` (`bestKey()` returns nothing for a reason; the lifetime best likewise), `share/ghost.js` (mark the run `link`), `CHANGELOG.md`.
- Gates: `check-test-config` gains a section P (each of the six sets no best; a full run does; the early end is still saved at 20 keys and 5 seconds); `check-results-card` (the reason line fits the first screen at 360x640); `check-achievements` (a stopped 300-second test no longer earns Five-minute PR); `check-share-replay` (a "Type this test" run sets no best); `check-voice`.

**Step 2. Record the setup with every run, and show it.**
- Each run stores the extras, the assists mark and the difficulty. The card's setup line in words; History gains extras in its length filter and a setup column.
- Files: `pages/practice-boot.js` (`linkRecordFor`, `renderResults` line 2781), `engine/session-recorder.js`, `stats/history.js`, `share/ghost.js`.
- Gates: `check-results-card` (the line, at three sizes), `check-stats-history` (filter and column), `check-sync-merge` (the fields pass through a fold), `check-voice`.

**Step 3. Personal bests per setup.**
- `testBests` with the key of 4.4 and the rules of 4.3 (the 15-second and 10-word floors, the idle check from the keystroke log), the lifetime best from counted tests, the stats panel by kind and length with older bests below, History's badge on the same key, word tests that repeat words once the list runs out.
- Files: `engine/session-recorder.js`, `engine/wordpicker.js` (`uniformText`), `engine/metrics.js` (idle seconds), `profiles.js` (`newProfile`), `storage.js` (`migrateV6ToV7`), `sync/merge.js` and `sync/reconcile.js`, `engine/achievements.js`, `pages/stats-boot.js`, `src/stats.njk`, `stats/history.js`, `src/guide.md`.
- Gates: `check-storage-migrations` (6 to 7), `check-sync-merge` (per-key maximum), `check-sync-reconcile`, `check-achievements` (personal-best achievements earned through `testBests`, and none taken away), `check-stats-history`, `check-metrics` (idle seconds), `check-test-config` (a word test longer than its list still has every word), `check-upgrade`.

**Step 4. The setup in the address, and the Rules button.**
- `addressFor()` writes `lang`, `punctuation` and `numbers`; the early script reads them; the Rules button and dialog in the bar, the sheet and More.
- Files: `partials/practice/typing-shell.njk` (markup and the early script), `pages/practice-boot.js` (`addressFor`, `applyChoice`, the sheet, More), `test-bar.css`, `src/settings.njk` (the hints), `src/guide.md`, `CHANGELOG.md`.
- Gates: `check-mode-bar` (an address round-trips with list and extras; the Rules dialog is one click away; the bar fits 1,024 px and the sheet 320 px; arrows and Escape in the dialog), `check-practice-shift` (the new button moves nothing), `check-screen-reader` (the dialog is named and its switches read), `check-test-config` (a switch in the dialog changes the run as the same switch in Settings does), `check-lighthouse`.

**Step 5. The best on the card.**
- "Best: N wpm" or "New personal best" for this setup, the best's line on the chart, idle time and the rules in Details.
- Files: `pages/practice-boot.js` (`renderResults`), `stats/run-detail.js` (the line), `src/guide.md`.
- Gates: `check-results-card` (first screen still fits), `check-share-replay` (the /r/ chart, which has no best, is unchanged), `check-voice`.

**Step 6. Quote tests.**
- A best per quote, one bucket rule everywhere (fixes stats-audit B13), quote search in the sheet. Content work runs beside it: the copyright audit first, then more public-domain quotes, long ones above all (3 today).
- Files: `engine/session-recorder.js`, `engine/quotes.js`, `pages/stats-boot.js`, `pages/practice-boot.js`, `typing-shell.njk`, `src/data/quotes.json`.
- Gates: `check-quotes`, `check-stats-history`, `check-word-filter` (quotes stay outside the filter, as CLAUDE.md says).

**Step 7. With accounts: boards as setups.**
- Board names by setup, the "This setup has a leaderboard" line, ranked runs saved locally as practice, the public profile's bests by setup.
- Files: `lb/boards.js`, `engine/ranked.js`, `src/leaderboards.njk`, `pages/ranked-run.js`, `engine/public-summary.js`, `workers/api/src/profile/routes.ts`.
- Gates: `check-leaderboards`, `check-verify`, `check-public-profile`, each with `GT_ACCOUNTS=1`, and `check-menu-subtext` and `check-menu-coverage` in both builds.

**Later.** A computed difficulty for each quote and list (from letter and pair frequencies and length; written fresh, never voted); typo cost and reaction time in Details; tag bests; a daily word test seeded by the date, with no server; modifiers as practice; the placement test of plans/lessons.md as a two-minute test with a fixed setup.

---

## 6. Open questions for the owner

1. **Zen and adaptive in the bar.** Keep them in the bar (decision 16), after a divider, as practice that never sets a test best; or move them out of the bar? *Recommended: keep them, after a divider.*
2. **The floor for a best.** 15 seconds and 10 words, as MonkeyType; or no floor? *Recommended: 15 and 10. Shorter custom tests stay possible; they set no best.*
3. **A test ended early.** Saved without a best; or not saved at all, as MonkeyType does under 15 seconds? *Recommended: saved without a best, as today's 20-key rule already saves it.*
4. **Pause in a test.** Keep Pause and drop the best of a paused test; or take Pause out of tests? *Recommended: keep it; a paused test sets no best.*
5. **Idle at the end.** No best when a timed test's last 5 seconds had no key, with idle time on the card? *Recommended: yes.*
6. **Repeat.** Saved and marked, with no length best (a quote's own best still counts); or not saved, as MonkeyType? *Recommended: saved and marked.*
7. **What splits a best.** Only the settings that make a test easier (the five assists as one "assisted" mark), as proposed; or also difficulty, as MonkeyType does? *Recommended: only the easier ones.*
8. **Layout in the setup.** Keep a separate best for each keyboard layout? *Recommended: yes. The course teaches layouts, and a QWERTY best is out of reach on a new layout.*
9. **Old bests.** Keep them visible as "Older bests" and start fresh; or try to convert them from the kept runs? *Recommended: keep and start fresh. Their list, extras and assists were never stored, so a conversion would guess.*
10. **The address.** Carry the word list and extras, never the rules? *Recommended: yes.*
11. **"Type this test" runs.** No best, because the text came from a link; or a best when every word is found in the named list? *Recommended: no best for now. A check of the words can come later.*
12. **The badge.** One badge, "New personal best", for this setup, with the lifetime best taken from counted tests only? *Recommended: yes.*
13. **Performance points or a rating, as TypeGG.** *Recommended: not now. It needs every run kept on a server, which only accounts could do, and nothing is public by default. A computed text difficulty (shown, never scored) is the useful part and can come first.*
14. **The Rules button's word.** "standard", "assisted", "expert", "master"? *Recommended: yes, these four, and "Test rules" as the dialog's title. They fit plans/copy.md (plain words, one word for one thing).*

---

## Sources

Checked 1 November 2026.

- MonkeyType, live: [the test page](https://monkeytype.com/), [about](https://monkeytype.com/about), [leaderboards](https://monkeytype.com/leaderboards).
- MonkeyType, public repository (read to learn behavior only, nothing copied): `backend/src/utils/validation.ts` (too short), `frontend/src/ts/test/test-logic.ts` (what makes a result invalid), `backend/src/api/controllers/result.ts` and `backend/src/utils/pb.ts` (saving, personal bests, board eligibility), `backend/src/dal/user.ts` (no personal best for a quote), `backend/src/constants/base-configuration.ts` (two hours typed), `packages/funbox/src/list.ts` (48 modifiers), `frontend/static/quotes/english.json` (6,488 quotes and the four groups; counted, not copied), `frontend/src/ts/utils/misc.ts` (how a quote's length key is named).
- TypeGG, live: [home](https://typegg.io/), [solo](https://typegg.io/solo), [quote browser](https://typegg.io/quotes), [leaderboards](https://typegg.io/leaderboard), [GG+](https://typegg.io/plus), [news](https://typegg.io/news), [The (Pretty) Major UI Update, 14 October 2026](https://typegg.io/news/major-ui-update).
- TypeGG wiki: [Ranked](https://wiki.typegg.io/Ranked), [Daily Quote](https://wiki.typegg.io/Daily_Quote), [Rules](https://wiki.typegg.io/Rules), [Metrics (TBD)](https://wiki.typegg.io/Metrics:_nWPM,_Accuracy,_XP,_Performance_Points_(pp)_TBD).
- TypeGG public API: [documentation](https://api.typegg.io/v1/docs) and its description file, `https://api.typegg.io/v1/openapi.yaml`.
- GuerillaType: the files named in each section, `plans/app.md`, `plans/minimal-ui.md`, `PARITY.md`, `TODO.md`, `IDEAS.md`, `src/guide.md`, and the two notes of the same day, [monkeytype-settings-parity.md](monkeytype-settings-parity.md) and [stats-audit.md](stats-audit.md).
