# The Coach

Written December 11, 2026, at the owner's request of that day: a Coach "that helps coach all types of users and can smartly use their stats information and the modes they use etc. to help users improve their typing", which may use a model "as we do with the ask the guide feature we have". The owner approved the design board the same day, with one change; the decisions are in section 10. The releases in section 9 are built in order.

The site already holds most of what a coach needs. It measures a great deal and says little: the advice is scattered over the results card, Stats, Missions and the lessons, and no place puts it together, chooses what matters most this week, and checks afterward whether it helped. The Coach is that place. It adds one page, one section on the results card and, with accounts, one conversation. It adds no new measuring in its first release.

## The rules this plan keeps

- Free, with nothing held back. No account is needed for any part of the device coach, and none for the conversation either (section 5).
- Every part starts on and can be turned off, and the privacy page says how.
- Every sentence is true in both builds. The conversation exists only in the build with accounts, as Ask the guide does, since only that build has a service to call.
- A count shown is computed from the data or left out. The Coach goes further: every claim it makes carries the figures it was computed from (section 7).
- The site's voice (plans/copy.md): plain statements, "you", no speaker in the interface, no dashes, no exclamation marks, the person's own unit after a speed.
- The quiet standard (plans/quiet.md, section 3) and the card rules of December 9: 44 px targets, no text under 12 px, no chips, no status sentence, labels on one line where they fit and wrapped where they do not, never cut.
- Lucide icons only. The Coach's icon is `clipboard-list`.
- No guilt about a slow day or a missed week, as the adaptive training plan already rules.

## 1. What a person's data holds today

Everything below is in the code on main at `0ad8e37b`. All of it lives in one stored value in the browser, `tt:profiles` (`src/assets/js/storage.js`, the shape in `profiles.js`, `newProfile`), and with an account the same profile is kept on every device (`sync/merge.js`, `toBlob`).

### For each run

`recordSession` in `engine/session-recorder.js` writes one record for each finished run, newest first, at most 1,000 (`SESSIONS_CAP`, `engine/limits.js`). A failed run is not saved.

| Field | What it is | What it tells a coach |
|---|---|---|
| `at`, `ms`, `am` | when, how long, and the active time | how often, how long, what time of day |
| `mode`, `len`, `duration`, `lang`, `link` | the kind of typing, its length, the word list, and the ids of a lesson, drill, book or challenge | which modes a person uses, and the gap between them |
| `wpm`, `raw` | speed, and speed before mistakes are taken off | the trend, a plateau, and what mistakes cost: `raw` less `wpm` |
| `acc`, `errors`, `cs` | accuracy and the counts of right, wrong, extra and missed characters | accuracy and its trend |
| `cons` | steadiness: 100 less the spread of the speeds of the run's words | rhythm |
| `ek`, `ex` | the mistakes by kind (the next key, missed, extra, swapped, doubled, case, other), with up to eight examples as single characters | what kind of mistake to work on |
| `eh` | keys and wrong keys in each half of the run | whether mistakes rise late in a test |
| `sp`, `en` | in endurance runs, speed and accuracy for each minute, the keys that tired, the breaks | fatigue over a long run |
| `layout`, `tch`, `scr` | the keyboard layout, whether a touch screen was used, the script | another layout, a phone |
| `pb`, `noBest`, `rule`, `mods` | a personal best, and why a run set none | bests, and runs that should not be compared |

The words of a run are not in its record: the record holds ids and a hash of the text.

### For each key, pair and finger

| Stored | Window | Holds |
|---|---|---|
| `perKey`, `perBigram`, `perTrigram` | about the last 200 presses of a key, 100 of a pair, 60 of a triple (`engine/adaptive.js`) | presses, mistakes, time |
| `perCharDetail` | all time | presses, mistakes, time, six hesitation bands with edges at 100, 150, 225, 350 and 500 ms, and when the key was last seen and last missed |
| `perFinger` | all time | presses, mistakes and time for each finger of the chosen layout |
| `typedInstead`, `typedInsteadDay` | fading, by half every 30 days (`engine/confusions.js`) | which key was pressed in place of which |
| `missedWords`, `slowWords` | 500 and 300 words, fading by half every 14 days | words missed or typed slowly |

### Over time

- `daily`: for each day, runs, time, characters, and the day's speed and accuracy sums.
- `hourly`: the same for each hour of each day, in local time.
- `lifetime.streakDays`, the daily goal in the preferences.
- `lessonResults` (1,000), `sessionsByLesson`, `lessonBests`, and letter practice's progress for each language and layout (`profile.letters`).
- Personal bests for each setup of a test (`session-recorder.js`, 441 to 468).

### Where it lives

On this device always. With an account, the whole profile above goes to the account service and comes back on the person's other devices. The keyboard layout chosen in Settings stays on the device, but every run records the layout it was typed on. Keystroke logs are a separate store on the device (`engine/replay-store.js`, the newest 50 runs and the personal bests); with an account only the logs of personal bests and of ranked runs reach the service.

### What it can and cannot tell a coach

| Question | Answer from today's data |
|---|---|
| Speed and accuracy trends | Yes: the last 30 counted runs against the 30 before, and the weekly line Stats already fits (`stats/measured-view.js`). |
| A plateau | Yes: a flat weekly line over four weeks or more with enough runs. |
| Weak keys and pairs | Yes, and already ranked one way everywhere (`engine/weak-keys.js`, `adaptive.js`, `stats/slow-pairs.js`). |
| Keys mixed up | Yes (`engine/confusions.js`). |
| Kinds of mistake | Yes, for each run (`ek`). |
| Hesitation | Yes, for each key (the bands), and as steadiness for each run (`cons`). |
| Rhythm inside a run | Only as `cons`. The speed of each word and each second is worked out at the end of a run and then dropped; it can be rebuilt only for the 50 runs with a keystroke log. |
| Fatigue across a test | In two halves for every run (`eh`, mistakes only), and minute by minute for endurance runs. Not speed by quarter for an ordinary test: see open question 9. |
| Posture of practice | Yes: which modes, how long, how often, at what hour. |
| The gap between modes | Yes: every run carries its mode, length, list and layout. |
| A phone | Yes: `tch`, set from the device's pointer and screen. |
| Another layout | Yes: `layout` on each run, and letter practice's progress for each layout. |

## 2. What already coaches, and what the Coach does with it

Found in the source, not remembered. The Coach reuses each of these and replaces none.

| What | Where | The Coach's use |
|---|---|---|
| Weak keys, one ranking | `engine/weak-keys.js`; Stats, "Work on next"; the results card, "Keys that slowed you down" | The same ranking, never a second one. |
| Drills made from the person | `/practice/?drill=you-keys`, `you-pairs`, `you-missed` (`engine/catalog.js`) | One-press practice. |
| Keys mixed up | `/practice/?practice=confusions&pairs=…` | One-press practice. |
| Slow and missed words | `/practice/?practice=slow`, `?mode=words&words=25&lang=missed` | One-press practice. |
| Adaptive practice, letter practice | `?mode=adaptive`, `?mode=letters` | One-press practice. |
| The course, its pass rule, review | `engine/course.js`: 95% and a speed for each stage; `reviewDue()` | The learner's plan is the next lesson and the reviews due. |
| Lesson advice on the card | `lessonAdvice`, `practice-boot.js` | Kept. The Coach's line does not show on a lesson's card. |
| The speed trend's sentence | `trendLine`, `stats/measured-view.js` | The Coach reads the same fitted line, so the two never disagree. |
| Endurance reading | `engine/endurance-analysis.js`, `endurance-training.js` | The fatigue finding and the stamina steps. |
| Missions and the daily goal | `engine/missions.js`, `engine/daily-goal.js` | Left alone. The plan counts the same runs; it gives no coins and no points. |
| Breaks and stretches | `engine/breaks.js`, `pages/break-screen.js` | Left alone. |
| The weekly field report | `engine/field-report.js` (accounts) | Release C4 adds the week's result to it in one line. |
| The progress link's snapshot | `stats/progress-snapshot.js` | The Coach's summary is built the same way and tested against it. |

Two things on the site say they adapt and stop short of coaching: the trend sentence always recommends "Practice weak keys", whatever the cause, and Stats' "Work on next" names keys and nothing else. Both stay; the Coach is where the cause is worked out.

## 3. Who it coaches

The Coach reads the kind of typist from the data, and a person may overrule it with one choice on the page, "Working on": Let the coach choose (the default), Learning the keys, Speed, Accuracy, or Steadiness. The choice is a pop-up button, since it has more than three values.

A person can be several of these at once. A kind decides which findings may show and what the plan is made of. The thresholds below are proposals; the sample histories of section 7 fix them before the first release.

| Kind | Told from the data by | What the Coach does |
|---|---|---|
| **New here** | Fewer than 10 counted runs. | Makes no claim yet. Says what it will show and after how many more runs, and offers one start: the first lesson, or one 60-second test. |
| **Learning the keys** | A lesson passed or letter practice begun, the course not finished, and usual speed under 30 wpm. | The plan is the next lesson and the reviews due, at 95% before speed. No speed findings. Weak keys only among the keys already taught. |
| **Steady improver** | Usual speed 30 to 69 wpm, and a run in 6 or more of the last 28 days. | The full set of findings. The plan mixes one drill from the person's weak spots with tests of the right length. |
| **Fast, chasing accuracy or steadiness** | Usual speed 70 wpm or more. | Stops naming single weak keys unless one stands far out. Looks at what mistakes cost (`raw` less `wpm`), steadiness, pairs and triples, mistakes late in a test, and the gap between plain words and real text. |
| **Returning** | No run for 21 days or more, and 10 runs or more before the gap. | One week of easy plans. Says what the speed was before the gap and makes no claim of loss until five new runs are in. |
| **On another layout** | The last 10 runs are on a layout that holds under a fifth of the person's runs, or letter practice is in progress on it. | Treats that layout as its own history: its own usual speed, its own weak keys, its own plan (lessons and letter practice first). Shows the old layout's speed once, as where the person is headed, never as a loss. |
| **On a phone** | Half or more of the last 20 runs have `tch`. | Leaves out everything about fingers and rows. Keeps accuracy, mix-ups of neighboring keys, steadiness, and the length and number of runs. Compares phone runs with phone runs only. |
| **Short bursts** | The median run is under 30 seconds, or days with typing hold under 5 minutes each. | Fits the plan to the habit: a sitting of 3 to 5 minutes. Says once that a longer test now and then shows what a short one hides, and offers a 60-second test. |

Runs on a touch screen and runs on a keyboard are never averaged together, and neither are layouts: a finding is computed inside one layout and one kind of input.

## 4. The coach on the device

It runs in the browser from rules over the person's own profile. It makes no request to any service, works offline, works with no account, and is the same in both builds.

### The parts

- `src/assets/js/engine/coach/summary.js`: `summarize(profile, now)` reads the profile and returns one small object of numbers and ids (the list in section 5). Pure, with no page, so a gate can run it in node. Everything else reads the summary, never the profile.
- `engine/coach/kinds.js`: the kinds of section 3.
- `engine/coach/findings.js`: one rule for each finding. A rule returns nothing, or a finding: its id, the sentence's figures, the evidence (the numbers and how many runs or presses stand behind them), a strength, the practice it leads to, and the measure that will show whether the practice helped.
- `engine/coach/plan.js`: the week's plan from the top findings and the kind.
- `engine/coach/words.js`: every sentence, as a template that takes figures. No sentence is assembled anywhere else, so `npm run voice` and the Coach's gate read them all in one file.
- `pages/coach-boot.js` and `src/coach.njk`: the page.

### Findings

Each is shown only with enough behind it: at least 10 counted runs for a finding about runs, the presses `engine/weak-keys.js` already asks for a finding about keys, and a difference larger than the run-to-run spread. A finding that fails its floor is not shown in a weaker form; it is left out.

| Id | The rule, in short | Example sentence | One press |
|---|---|---|---|
| `mistakes-cost` | Over the last 30 runs, `raw` less `wpm` is 5 wpm or more, or accuracy is under 95%. | "Mistakes cost you 7 wpm. You type at 61 and score 54." | A 60-second test with the aim "96% or better". |
| `weak-keys` | `weakestKeys()` returns keys. | "b, y and p are your slowest keys: 88% on b, against 95% overall." | `?drill=you-keys` |
| `weak-pairs` | `weakBigrams()` with enough presses. | "The pairs th and ou take you longest." | `?drill=you-pairs` |
| `mix-ups` | A pair in `confusions.js` at its drill floor. | "You press r for t, and e for i." | `?practice=confusions&pairs=rt,ei` |
| `kind-of-mistake` | One kind holds 40% or more of the mistakes in `ek` over 30 runs. | "Four in ten of your mistakes are swapped letters. Your hands are ahead of your eyes." | A test at an easy pace, or the pairs drill for swaps. |
| `late-mistakes` | From `eh`, the second half's rate of mistakes is 1.5 times the first's or more, over 20 runs. | "You make more mistakes in the second half of a test: 1 key in 14, against 1 in 22." | A shorter test, then a step up. |
| `hesitation` | A key's share of presses over 500 ms is twice the person's own. | "You stop before b and before the numbers." | Letter practice or the key's drill. |
| `unsteady` | Mean `cons` under 60 over 30 runs. | "Your speed swings from word to word. Steadier typing is faster typing." | `?practice=slow`, then a test at an even pace. |
| `plateau` | The weekly line is flat for 4 weeks or more, with 20 runs or more in them. | "Your speed has held at 54 for six weeks." | By cause: accuracy first if `mistakes-cost` holds; else short sprints and one longer test. |
| `rising`, `slipping` | The same line, up or down. | "Up 3 wpm in a month." | None: it is said and left. |
| `short-runs` | Eight in ten runs are under 30 seconds. | "Most of your runs are 15 seconds. A 60-second test shows what a short one hides." | `?mode=time&duration=60` |
| `few-days` | Typing on fewer than 4 of the last 14 days. | "You typed on 3 of the last 14 days. A few minutes on most days does more than one long sitting." | The day's plan. |
| `mode-gap` | Speed in quotes, books or your texts is 15% or more under speed in plain words, with 10 runs in each. | "You type plain words at 68 and quotes at 52. The gap is capitals and punctuation." | `?mode=words&punctuation=1`, then a quote. |
| `fatigue` | In endurance runs, the last quarter is 8% or more slower than the first. | "Over 10 minutes your speed falls from 58 to 51." | The next stamina step. |
| `review-due` | `reviewDue()` lists lessons. | "Two lessons are waiting for a second try." | `?review=<id>` |
| `next-lesson` | The course is in progress. | "Next: lesson 38, the b and n keys." | `?lesson=<id>` |
| `welcome-back` | The returning kind. | "Your last run was 34 days ago. Before that you typed at 57." | One 60-second test. |
| `new-layout` | The other-layout kind. | "On Colemak you type at 23. On QWERTY you typed at 71." | Letter practice on that layout. |

The page shows the three strongest. The rest, when there are more, open under one row, "More findings", so nothing is removed and the first screen stays short. Pressing a finding opens it in place: the figures behind it in a small table, and its one button.

A finding never guesses at a cause the data cannot show. "Your hands are ahead of your eyes" is the reading of swapped letters and is worded as the usual cause; the Coach does not say why a person was slow on a given day.

### The week's plan

- A week runs Monday to Sunday in local time. The plan is made on the first visit of the week and then held, so it does not shift under the person; "Make a new plan" remakes it.
- It is short: a number of sittings for the week (from the person's own habit, 3 to 6) and at most three steps in a sitting, each a link that starts the practice. A sitting is sized to the person: 5 minutes for short bursts, 10 to 15 otherwise.
- One filled button, "Start today's practice", starts the first step not yet done today. The steps are rows beneath it.
- Progress is read from the runs themselves: a step is done when a run that matches it is in the history. Nothing is ticked by hand.
- A plan gives no coins, no points and no streak. It is advice.
- Stored in the profile as `coach`: the choice of "Working on", the week's plan with each step's measure and its value at the start, and a log of the last 12 weeks' results. It is kept on every device with an account, as the rest of the profile is.

### One-press practice

Every button is a link to the practice page that today's code already parses (`practice-boot.js`, 982 to 1097): a drill by id, a test by mode and length, a lesson, a review, the mix-ups drill, slow words, the next stamina step. The first release needs no new kind of test. An aim for a run ("96% or better") rides on the link as `coach=<step id>`, which the practice page shows as one line above the text and reads again for the results card.

### Coaching on the results card

The owner, December 11, 2026: "I want 'Coaching' as its own section in the results card and make sure it is nicely formatted not a wall of text." So the card gains a section, Coaching, among the sections of More about this run (`RESULT_SECTIONS`, `util/results-card-view.js`), first in the list. It starts closed each time and is not remembered (December 12, 2026, below). It replaces the single line first drawn.

- Two or three items, never more. Each is a short name, one figure, and one press: "Mistakes", "4 wpm lost", "Test at 96%".
- The sentence behind a figure is its tooltip ("You typed at 78 wpm and scored 74."), which a screen reader hears as the figure's description. The section holds no sentence of its own.
- A count is written as "1/7", as the card's rules of December 9 ask. No fact that the card already shows is said again: accuracy and speed stand above, so Coaching gives what they cost, not the numbers themselves.
- Every label sits on one line at 390 px and is never cut; a name too long for its line wraps.
- An item is a finding from that run, or the run's place in today's plan ("This week's plan", "2/3 today", "Open Coach"). With no finding from the run and no plan step, the section is not drawn.
- It does not show on a failed or short run, or on a lesson's card, where the lesson's own advice stands.
- The section can be hidden like any other in Settings, After a run, Results card, and the switch "Coaching on the results card" (Settings, After a run) turns it off.

## 5. The conversation

With accounts built in, the page ends with one field, "Ask the coach". A person asks in plain words ("why am I stuck at 54", "what should I do before a typing test on Friday", "is 15 minutes a day enough"). The answer explains the person's own findings, in up to five short sentences, and ends with one to three practice buttons.

### How it works

- A new route on the account service, `POST /coach/ask`, beside the guide's and sharing its parts (`workers/api/src/help/`: the origin check, the count table, the misuse check, the index reader). Not under `/help/`, so the guide's gates and limits are untouched.
- The request: `{ q, history, summary, browser }`. `q` is at most 500 characters. `history` is the last four turns, kept in the tab as the guide's are. `summary` is the object below. `browser` is the random number the guide and the contact form already use.
- The service checks the summary against the fixed list: a field not on the list is dropped, a value of the wrong kind is dropped, and a summary over 2 KB is refused. It then sends the model the instructions, the summary, up to three passages of the guide found for the question (so the Coach can say how a mode works), the earlier turns and the question.
- The model is the one the guide uses, `claude-haiku-5-5` (`GUIDE_MODEL`), called the same way: structured output, low effort, 1,024 output tokens at most, 20 seconds.
- The reply is `{ answer, practice, used }`. `practice` is a list of ids from a fixed list of practice kinds (`drill-keys`, `drill-pairs`, `mix-ups`, `slow-words`, `test-60`, `test-accuracy`, `next-lesson`, `review`, `letters`, `stamina`, `punctuation`, `quote`). The page turns each id into the same link the device coach would make, from the person's own data. The model writes no link and no address, as the guide's model writes none.
- The model may not state a figure that is not in the summary. Its instructions say so, and the page checks: every number in an answer must be a number in the summary sent (or a count of days, minutes or runs the person's question gave). An answer that fails the check is not shown; the device coach's own words for the same findings are shown in its place.
- Nothing is kept by the service: no question, no answer, no summary. Only the day's count, as for the guide.

### Exactly what is sent

The summary is built on the device by `engine/coach/summary.js`. Every value is a number, a single character, a pair of characters, or an id from a fixed list.

| Field | Holds |
|---|---|
| `kind`, `aim` | the kinds of section 3, and the person's choice of "Working on" |
| `unit`, `layout`, `touch` | the speed unit, the layout's id, the share of recent runs on a touch screen |
| `runs`, `days`, `minutes`, `since` | counts: runs in all, in 7 and 28 days; days with typing in 14 and 28; minutes in 7 and 28 days; days since the last run |
| `speed`, `acc`, `steady` | now and before (the last 30 runs and the 30 before), the best, and `raw` |
| `trend` | up, flat or down, over how many weeks, and the change a week |
| `length` | the median run in seconds, and the share under 30 seconds |
| `modes` | up to six kinds of typing, each with its runs, speed and accuracy |
| `keys`, `pairs`, `mixups` | up to five keys and five pairs with accuracy and time, and up to three mix-ups |
| `mistakes` | the share of each kind, and the second half's rate against the first |
| `pauses` | up to three keys the person stops before |
| `lessons`, `letters` | lessons passed, the stage, reviews due; letters open in letter practice |
| `long` | the longest run in minutes, and the fall in speed across it |
| `other` | another layout's id and usual speed, for a person changing layouts |
| `findings`, `plan` | the ids of the findings shown, the plan's step ids, and sittings done |

Never sent: the text of any run, any word (missed and slow words are counted, not listed), a keystroke log, the name of a book or of one of your texts, a date or a time of day, a handle, a codename, an email address, or the profile's name.

The page shows this before it is first sent, in the same plain rows, under "What is sent", and the same rows stay one press away afterward. Nothing leaves the device until Ask is pressed.

### Limits

Like the guide's, in the same table (`help_counts`, a new kind, `coach`), with its own numbers so that neither can starve the other:

| Limit | Proposed | The guide's, for comparison |
|---|---|---|
| A day, signed in | 20 | 40 |
| A day, signed out | 8 | 15 |
| A day, everyone together (`COACH_DAILY_TOTAL`) | 1,000 | 2,000 |
| A minute, one address | the guide's own limiter, shared: 6 | 6 |
| Question length | 500 characters | 500 |
| Turns sent | 4 | 4 |
| Misuse | the guide's check and its three strikes, shared | |

Past a person's limit: "You can ask the coach 20 questions a day. Your findings and your plan are still here." Past the day's total, or with the model unreachable, or switched off at the service (`COACH_ON="0"`): the field gives way to one line, "The coach cannot answer questions right now. Your findings and your plan do not need it." The page loses nothing else.

The size of one answer, from these limits: about 2,300 tokens in (instructions 450, summary 700, passages 600, earlier turns 300 to 1,200, the question up to 125) and about 400 out. The worst case is 3,300 in and 1,024 out. What that comes to at the provider's prices is on the design board and in the report to the owner, not here, since the repository does not talk about money.

### Does it start on, and does it need an account

Recommended: it starts on, and it needs no account.

- **On.** The owner's rule is that every feature starts on. Here "on" means the field is there. It does not mean anything is sent: the summary leaves the device only when the person presses Ask, and the first press shows what will be sent, with "Ask with my summary" and "Not now". This meets the rule and still asks before the first sending, as the live help plan's fourth stage chose to (plans/live-help.md, L4).
- **No account.** The guide needs none, and the rule is that accounts lock nothing. A person with no account is counted by the same random number the guide uses, with the lower limit.
- **Off.** Settings, Profile and data, Privacy: "Ask the coach". Off, the field and every word about it leave the page, and the route is never called. The device coach is unaffected.

### What the privacy page must say

A new part beside Ask the guide's, in the build with accounts only:

- that the Coach's findings and plan are worked out in the browser and sent nowhere;
- that asking the coach sends the question, the last few turns in that tab and a summary of the stats to the account service, which passes them, with passages from the site's own pages, to Anthropic, the model provider that answers Ask the guide;
- the summary's contents, by the rows above, and the list of what is never sent;
- that the site keeps and logs none of it, and counts each day's questions as it does the guide's, deleting the count after two days;
- that the conversation stays in the tab and goes when the tab closes;
- how to turn it off: Settings, Profile and data, Privacy, "Ask the coach";
- and, in "Your data, your call", the two switches by name.

In both builds the privacy page gains one sentence: the Coach reads the stats kept in this browser and sends nothing.

### How this fits Ask the guide

The live help plan's fourth stage, "Questions about your stats", is this conversation under another name: a summary worked out on the device, shown before it is sent. Recommended: build it once, here, and let the guide hand over. A question to the guide about the person's own numbers gets one line, "The coach answers that from your stats", and a link to the Coach's field with the question carried over. The guide then never receives stats at all, which keeps its privacy text as short as it is. This is open question 4.

## 6. Where it lives

- **The page, `/coach/`.** Title "Coach", with the information button that holds the page's one explanation. Then "Working on" (the pop-up button), the findings (three rows and "More findings"), the week (the filled button and up to three rows), last week's result in one line when there is one, and, with accounts, "Ask the coach". No tiles, no chart: Stats has those, and each finding links to its report there.
- **The menus.** One row, Coach, in Learn's Training group, first, with the `clipboard-list` icon (`src/_data/navigation.js`). Training holds three links today and a group may hold six. Reason: Learn is where a person goes to get better, and the Coach's buttons lead to Learn's own pages. It is two presses from the bar. You's Progress group is full, and the Coach is advice, not a record. The search index takes the row from the same data (plans/search.md).
- **Stats.** The summary's "Work on next" row opens the Coach in place of the list of slowest keys, which stays one press further in its report. No control is added. The trend's sentence stays as it is.
- **The results card.** The Coaching section of section 4.
- **Settings.** After a run: "Coaching on the results card" (a switch, on). Profile and data, Privacy, with accounts: "Ask the coach" (a switch, on). Each has one home.
- **Not added:** no button in the header, no tab in the bar, no badge, no notice, no card on the home page, no row in your picture's menu.

### The guide

The guide is at its ceiling, and the guide's wiki (plans/guide-wiki.md) will ask for an article for every page a menu leads to. Before the wiki ships, the Coach's help is its information window and one closed section in the guide under "Getting better". When the wiki's coverage gate arrives, that section becomes the article "The coach" with `covers: page:/coach/`. The guide's index takes the article like any other, so Ask the guide can say what the Coach is.

### What calm will measure

`/coach/` is a new kind of page and takes its first ceilings, in three states the gate must seed: new here, with a history, and with a history and accounts. The aim for the page with a history at 390 px: under 110 words of interface, 12 controls or fewer in the first screen, 1.6 screens tall.

Raises to ask for, each to be measured when built and reported with its numbers before any ceiling moves:

| Page | Why | Expected |
|---|---|---|
| `/menu/learn/`, Learn's panel | the Coach row | one word and one control |
| Settings, After a run | the switch | two words and one control |
| Settings, Profile and data, with accounts | the switch | three words and one control |
| The results card's Details | none expected: the gate's ten-word run by a new visitor has no finding, so no section is drawn | 0 |
| Stats | none: the row changes its address only | 0 |
| The guide | the closed section, offset by a cut of the same length | 0 |

## 7. How it stays honest

1. **Every claim is computed.** A finding is a rule's output and carries its evidence. The sentence is a template filled with those figures; there is no free text on the device.
2. **Floors.** No finding from too few runs or presses, and none from a difference inside the person's ordinary spread. Rates are shrunk toward the person's own average, as `engine/weak-keys.js` already does.
3. **Like with like.** One layout, one kind of input, and runs that count (not flagged, not failed).
4. **Sample histories.** `scripts/lib/coach/histories/` holds made-up profiles, one or more for each kind and each finding, and for each a file of what the Coach must say and must not say: the new visitor with 3 runs (no claims), the learner at lesson 37, the improver whose mistakes cost 7 wpm, the fast typist at 96 wpm with a flat line, the person back after 34 days, the person 12 days into another layout, the phone typist, the person who types 15 seconds at a time, and near misses for each floor (nine runs, a difference one run wide). The histories are generated from a seed by a small script, so they hold no real person's typing.
5. **The gate, `npm run coach`** (`scripts/check-coach.mjs`). In node: every history gives exactly its expected kind, findings and plan; every figure in every sentence equals the figure recomputed from the profile by Stats' own functions (`stats/key-numbers.js`, the progress snapshot, the measured trend), so the Coach and Stats cannot disagree; every sentence passes the voice rules; every practice link is one the practice page parses. In the browser, in both builds: the page for three seeded profiles at 390 and 1440 px, the one-press links start the right test, the Coaching section shows and hides by its rules, each label on one line at 390 px, the switches, nothing cut, every target 44 px, and no request leaves the page in the build without accounts.
6. **No raw text reaches the model.** The gate seeds a profile whose missed words, slow words, your texts, book titles, profile name and keystroke logs all hold marked words that appear nowhere else, asks a question, and reads the request the page sends: none of the marked words is in it, every string in the summary is one character, two characters or an id on the fixed list, and it is under 2 KB. A test in `workers/api/test/coach.test.ts` does the same at the service: a field not on the list never reaches the model's message, nothing about the question is stored or logged, and the limits hold.
7. **The model's answers are checked.** The page rejects an answer that states a number the summary did not hold. A fixed set of questions with recorded summaries (`scripts/lib/coach/questions.json`) is run against the real model before a release that changes the instructions, by hand, and the answers are read for truth and voice; the result is noted in the handoff.
8. **Advice is checked against what follows.** Each step of a plan names its measure and stores the measure's value at the start: accuracy on the drilled keys, accuracy over the week's tests, usual speed, the late half's rate of mistakes. At the week's end the Coach computes the same measure from the week's runs and says one of three things: followed and better ("b went from 88% to 93%"), followed and no better, or not followed (said without blame: "Last week's plan is still good"). After two followed weeks with no gain on a measure, the rule gives its second prescription and says so: "Two weeks of drills did not move b and y. This week they come inside real words." The log of the last 12 weeks stays in the profile. The sample histories include later runs, so the gate tests each of these turns.
9. **No advice on health.** The Coach does not speak of pain, injury or posture beyond linking the guide's own page. A question about either gets the guide's words and nothing more, as the guide's instructions already forbid such advice.

Whether to learn across people which advice helps (a count for each rule: followed, and better or not, with no person attached) is open question 8.

## 8. What each release changes outside its own files

- `src/_data/navigation.js`: the Coach row (C1). `check-menu-coverage`, `check-menu-subtext`, `check-bottom-bar` and calm's section F read it.
- `src/assets/js/profiles.js`: `coach` in a new profile, and its preferences. `sync/merge.js`: `coach` merges whole by the newer week (C2).
- `practice-boot.js` and `util/results-card-view.js`: the `coach=` link and the Coaching section (C1), its plan item (C2). `typing-perf` runs for both.
- `src/stats.njk`: the row's address (C2).
- Settings: `after-a-run.njk`, `privacy.njk`, `util/settings-meta.js`, `util/settings-copy.js`, `pages/settings-boot.js` (C2, C3). `settings-parity`, `settings-copy`, `settings-page` and `anchors` read them.
- `src/privacy.md` (C1 one sentence, C3 the part). `privacy-switches` reads it.
- `workers/api/src/coach/` and `index.ts` (C3). No migration: `help_counts` takes a new kind.
- `scripts/lib/calm/pages.mjs` and the ceilings (C1 to C3).

## 9. The releases

Each is built from origin/main on its own branch, with its What's new entry (numbers given at ship), its CHANGELOG lines, and its gates in both builds.

1. **C1. The Coach reads your stats.** The engine (summary, kinds, findings, words), the page with findings and one-press practice, the Coaching section on the results card with its switch, the Coach row in Learn, the information window, the guide's closed section, the sample histories and `npm run coach`. Both builds. Gates: `coach`, `calm`, `voice`, `public-clean`, `menu-coverage`, `menu-subtext`, `screen-reader`, `no-cut`, `targets`, `anchors`, `typing-perf` (the link's line), `changelog`.
2. **C2. A plan for the week.** "Working on", the plan, progress read from runs, last week's result and the second prescription, the Coaching section's plan item, Stats' row, and the switch in After a run. Both builds. Gates: `coach`, `calm`, `voice`, `settings-parity`, `settings-copy`, `settings-page`, `privacy-switches`, `sync-e2e` (the plan on a second device), `typing-perf`, `stats-numbers`, `changelog`.
3. **C3. Ask the coach.** The route, the limits, the field and the conversation, "What is sent", the switch, the privacy part, the guide's hand-over. The build with accounts only; the entry is `accounts: true`, and the build without accounts is checked to hold no word of it. Gates: `coach` (the marked-words half), the service's tests, `guide`, `help-button`, `calm`, `voice`, `privacy-switches`, `public-clean`, `no-email`, `screen-reader`, `changelog`.
4. **C4. The week in your field report, and tests by quarter.** One line of the week's result in the weekly field report (accounts), and, if open question 9 is answered yes, the speed of each quarter of a run saved with it, so `late-mistakes` and a new `fades` finding can speak of speed as well as mistakes.

C1 is useful alone. C2 and C3 do not depend on each other and may ship in either order.

## Where the work stands (December 12, 2026)

- **C1 is live** as release 430: the engine (`src/assets/js/engine/coach/`), the page at `/coach/`, the Coach row in Learn's Training group, the Coaching section of the results card with its switch (Settings, After a run, "Coaching on the results card"), the privacy lines, and `npm run coach`.
- **C2 is built** on `task/coach-c2`, from main at `73281148`, and not merged: the plan's rules (`engine/coach/plan.js`), the profile's `coach` part (`{ aim, plan, log }`) and its merge between devices, "Working on", This week with its one button, its steps and its sittings, Make a new plan, Last week, the Coach's line under the text of a run begun from a step, the plan's item in the Coaching section, and Work on next in Stats, which now opens the Coach. Its What's new entry is numbered 432 for now.
- **Gates for C2, in both builds:** coach 731 of 731, voice, public-clean, changelog, anchors, stats-numbers, results-card, no-cut, targets, screen-reader and sync-merge all pass. typing-perf was run without accounts only and fails 3 "keyboard on" cases, as main does in this container. sync-e2e was not run.
- **Calm for C2, measured and not written:** the Coach with a plan is a new seeded page, `coach-plan`, and has no ceiling yet. At 390 and 1440 it measures 128 and 152 words, 18 and 19 controls in the first screen, and 2.1 and 1.6 screens without accounts; 132 and 161 words, 19 and 20 controls, and 2.1 and 1.7 screens with. The cause is the plan itself: a title, a button, up to three steps, the sittings row, Make a new plan, and "Working on".
- **Known limits of C2,** from what a run stores: a run from the slow-words drill, the mix-ups drill or a lesson review is saved as words practice with nothing to say which it was, so any of the three ticks a step that asks for one of them; a test step ticks without checking the accuracy it aims at; the plan's aim id for steady typing is `steadiness`.
- **C3 is built** on `task/coach-c3`, on top of C2, and not merged: the service (`workers/api/src/coach/`, `POST /coach/ask`, the limits of 20 and 8 a day and 1,000 in all) and the page (the field at the foot of `/coach/`, the conversation kept in the tab, "What is sent" before the first question, the number check, the practice buttons built by the page, the switch in Settings, Privacy, the privacy page's part, and the guide's hand-over). Its What's new entry is numbered 433 for now.
- **Gates for C3, in both builds:** coach 806 of 806 without accounts and 901 of 901 with, voice, public-clean, no-email, changelog, anchors, settings-copy, settings-page, settings-parity, guide, screen-reader, no-cut and targets pass; the service's 1,188 tests pass. settings-pages fails on Accessibility alone, from another release.
- **Calm for C3, measured and not written:** with accounts, Settings, Profile and data is 101 and 168 words at 390 and 1440 against ceilings of 98 and 165, from the new switch; the privacy page at 1440 is 129 against 126, from the Coach's line under "turn it off"; the Coach with a plan is 152 and 181 words. Without accounts nothing moved.
- **How C3 departs from section 5:** the plan's part of the summary sends step ids, not labels; the number check also lets through the fixed figures the Coach itself uses (7, 14 and 28 days, the last 30 runs, 30 and 60 seconds, the accuracy aimed at); the guide tells a question about a person's own stats by its words, a first-person word and a stats word together.
- **Known limits of C1,** still true: weak keys and pairs are not kept apart by layout or by touch and keyboard; a learner's weak keys are those with 20 presses, not "the keys taught so far"; fatigue is read from endurance runs only.
- **Next:** C4.

## 10. Decisions (December 11, 2026)

The owner's, on the board:

1. **Coaching is a section of its own on the results card**, well set out and not a wall of text (section 4).
2. **Ask the coach starts on for everyone and needs no account.** The first press shows what is sent.
3. **The speed of each quarter of a run is saved** with the run, in C4.

Settled for the owner by the coordinating session, each as recommended:

4. The row sits in Learn's Training group.
5. The name is Coach; the field is "Ask the coach".
6. The limits are 20 questions a day signed in, 8 signed out, and 1,000 answers a day in all.
7. The model is the guide's, through the same setting, with answers of up to five sentences.
8. The live help plan's fourth stage, "Questions about your stats", is folded into the Coach. The guide hands such questions over and never receives stats.
9. No learning across people which advice helps, for now.
10. Plans are kept apart from missions and coins.
11. The Coach never shows on a public page or a progress link.

Still open: nothing. The reasons for each choice follow, as they were put to the owner.

## 11. The questions as they were put


Each with the choice recommended and the reason.

1. **Where the row sits: Learn's Training group, or You's Progress.** Recommended: Learn. It is advice that leads to practice, and Training has room; Progress is full and holds records.
2. **Does the conversation start on.** Recommended: yes, with the first press showing what is sent. It keeps the owner's rule and sends nothing unasked.
3. **Does the conversation need an account.** Recommended: no, as the guide needs none, with the lower daily limit for a person who is signed out.
4. **Fold the live help plan's fourth stage into the Coach.** Recommended: yes. One place answers questions about a person's stats, one summary is sent, and the guide's privacy text stays as it is.
5. **The limits: 20 and 8 a day, 1,000 in all.** Recommended as written: half the guide's, since a question to the Coach is about twice the size of one to the guide, so the two cost the service about the same at their ceilings.
6. **The model.** Recommended: the guide's, through the same setting, so one change moves both. Answers of up to five sentences, as the wiki plan sets for the guide.
7. **The line on the results card starts on.** Recommended: yes, by the owner's rule, held to one line and to runs where it has a figure from that run.
8. **Learning across people which advice helps.** Recommended: not now. It would send a new kind of record from every device, which needs its own privacy text and its own switch; the device's own check (section 7, item 8) answers the question for each person from the first release that has plans. Look again after C2 has run for a month.
9. **Save the speed of each quarter of a run.** Recommended: yes, in C4. Four small numbers a run, kept with the run and synced with it; it is the one thing the data cannot say today (section 1), and it makes the fatigue finding true for ordinary tests. It changes the run record, so it is the owner's to decide.
10. **The plan and missions.** Recommended: keep them apart. A plan's step that is also a mission's task counts for the mission, as any run does; the Coach gives nothing of its own. A coach that paid coins would be followed for the coins.
11. **The Coach on a public page or a progress link.** Recommended: never. Findings name a person's weak spots, and the progress link already shows the weakest keys by the person's own choice.
12. **The name.** Recommended: "Coach" for the page and the row, "the coach" in sentences, "Ask the coach" for the field, matching "Ask the guide".

## December 12, 2026: answers that read like a coach (release 450)

The owner: "I want the coaching section of the results card to be closed by default. Also the responses to coach questions aren't coming out clearly and in plain conversational language, and they aren't formatted neatly/cleanly for easy reading. The i modal for the coach explaining it also needs to be plain conversational language and formatted better." And, on the What is sent sheet: "dont have users see this full text when they first use coach, just put it in an i modal."

- **The fragments.** `paragraphs()` matched sentences with `/[^.!?]+[.!?]+(?:\s|$)|[^.!?]+$/g`. A point followed by a digit does not end a sentence there, so nothing matched from the start of "Your accuracy is 93.4% now." and the page showed "4% now.". The page now cuts nothing: a line break starts a paragraph, and no character is dropped (`answerLines`).
- **The shape.** The model returns `{ opening, steps: [{ text, practice, challenge }], used }`, with 0 to 3 steps. The page draws the opening as a paragraph and the steps as a numbered list, each with at most one button; a challenge button is built by the page from the site's own list. The service shows the model 40 challenges, one ladder of each kind first, and of each ladder the tier at or just above the person's speed, so nobody at 40 wpm is offered a 90 wpm challenge. The reply keeps `answer` and `practice` for a page from before, and a reply of the old shape still draws. Earlier answers go back as history in full, so the coach does not repeat itself; the summary gains `last`, the newest run.
- **The Coaching section** of the results card starts closed each time and is not remembered. This overrules release 430.
- **No window before the first question.** This overrules decision 2 of section 10, "the first press shows what is sent". The first Ask sends at once. A line under the field, "Asking sends your question and a summary of your stats.", and the site's information button beside it show exactly what goes. The agreement the window kept (`askCoachAgreed`) is no longer read or written.
