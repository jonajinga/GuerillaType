# Stats, profiles and site totals: a plan

Written 12 November 2026, at the owner's request: the Stats page, public profiles and a new page of totals for the whole site, all best in class, and none of it needing moderation. Nothing here is built yet. Decided work moves into [TODO.md](../TODO.md) a phase at a time.

## Where they stand

- **Stats** (`src/stats.njk`): Level and XP; Progress (daily activity, speed trend over the last runs, lesson trends); Keys and fingers (heatmap, slowest keys, keys at a glance, per-finger errors); Letters and words (character report, letter-pair chord, missed words); Runs and bests (personal bests, history with CSV, recent runs); Games; Achievements. Already the deepest of the sites we compared.
- **Public profiles** (accounts, off until turned on): level, XP, streak, timed and word-count bests, achievement count, a year of daily activity. TODO 5a adds handle links, sharing, profile pictures and the bar set by the competitive quote site.
- **No page of totals for the whole site.**

## The rules this plan keeps

- Nothing needs moderating: every number and picture comes from the site's own data or choices it provides. No free text, no uploads, generated handles.
- Every part of a profile starts on, and its owner turns off any section they do not want to show (owner, 23 November 2026; it was "nothing is public by default").
- The site's totals never show a person, a handle or anything that could point to one.
- A count shown is computed from the data or left out. The words of `plans/copy.md`: "stats", never "dashboard" or "insights".

## 1. Accuracy that means something

**Best accuracy goes**, on Stats, on profiles and in Games: once a person has one perfect run it stays at 100% for good and says nothing. In its place:

- **Average accuracy** over the last 30 counted runs, with its trend.
- **Clean runs:** the share of runs with no uncorrected error.
- **Errors per 1,000 keys,** over the last 30 runs and over all time.
- **Accuracy at speed:** accuracy on the runs at or above the person's own median speed, which shows whether speed costs them accuracy.
- Bests by setup stay what they are (fastest counted run); accuracy appears beside each best as that run's accuracy, not as a best of its own.

**Totals for each person** (owner, 12 November 2026), on Stats and, if the person chooses, on their profile: characters typed, words typed, time typed, runs started, runs finished, and restarts (runs begun again before the end). The same five, summed, are on the site totals page. The site's own word is "run", never "session" (plans/copy.md), so the count of sittings the owner asked for is shown as runs started and runs finished.

## 2. The Stats page

**At the top, in plain words**
- The numbers that matter now, each with its change from the month before: speed (average of the last 30 runs), accuracy (as above), time typed, words typed, days practiced this month.
- Two or three short sentences that say what changed and what to work on, from the person's own data: "Your speed rose 4 wpm this month. Most errors are on the right ring finger." (The coach idea, in its simplest form.)

**Progress**
- Speed and accuracy over time, by day, week or month, with each personal best marked on the line.
- A timeline of records: every new best, achievement and level, in order.
- The speed-duration curve from the [endurance plan](endurance.md).
- This month against last month, this year against last year.

**Errors**
- What kind of errors: swapped letters, doubled letters, a neighboring key, wrong case, a missed key, an extra key.
- Which words and letter pairs cause them, and whether they are getting rarer.
- Errors early in a run against late in a run.

**Keys and fingers** (already strong): add each key's trend, each finger's share of the work and its speed, and the hands' balance.

**Habits**
- When the person types (hour of day, day of week) and at which hours they are fastest.
- How long their runs are, and how speed changes over a session of several runs.
- Streaks and the daily goal, never in a scolding voice.

**By kind of typing**
- Speed and accuracy by mode and text kind: word lists, quotes, books, code, lessons, training, games.
- The library: books, stories and poems finished, pages typed, time spent, the longest book finished.
- By language and layout, for people who use more than one.

**Quality**
- Every chart readable by screen reader as a table, with a one-line summary first; every chart works on a phone; no chart relies on color alone; every section can be hidden; the page loads its top section first and the rest as the person scrolls; print and export (CSV and JSON) stay.

## 3. Public profiles

Everything on a profile comes from the person's own data and choices on the site, so nothing needs moderation. The owner of the profile chooses which sections show; each is off until chosen.

- **The header:** avatar (from the mark: cut, expression, bandana), handle, level, season tier, member since, a share button.
- **Records:** bests by setup, each verified by the server's replay where it was submitted, with a Watch button; the speed-duration curve.
- **Progress:** speed over the year, the year of daily activity, the longest streak.
- **The library:** books and stories finished, with their covers; a favorite book chosen from the library.
- **Achievements:** pinned achievements first, then the rest by family, with how many people have each (from the site's totals, section 4).
- **Ranks:** current places on the boards they entered, and their rank over time.
- **Matched to the competitive quote site's profiles, then beyond:** first study its public profiles signed out and list every part (TODO 5a), then match each from data GuerillaType already has.
- **Never shown on a profile:** anything typed (texts, notes, highlights, missed words), the time of day a person types, their keys and fingers, any free text.

## 4. Site totals: what everyone has done together

A public page of totals for the whole site, as rich as it can be without touching anyone's privacy.

**What it shows**
- Runs started and finished, restarts, characters, words, keystrokes and time typed: today, this week, this year, all time; a chart of runs per day.
- Books, stories and poems finished; the most-typed books, quotes, speeches and songs this month.
- Modes, languages and layouts in use, as shares.
- How speed and accuracy are spread across all runs, as charts with no names.
- The hardest letter pairs and the most-missed words across everyone, from accounts that sync.
- Achievements: how many people hold each one (also shown on profiles).
- Challenges: how many cleared today's daily, this week's weekly and this year's yearly challenge.
- Leaderboards: how many runs were submitted and verified, never who.

**Where the numbers come from, and how privacy is kept**
- **From people without accounts:** at the end of a run the browser may send a short anonymous record with no id, no cookie and no address: the mode, language and layout, the length, the speed and accuracy rounded into bands, and the date. Nothing typed. Anyone who turned off "Count my visits" sends nothing, and the browser's Do Not Track and Global Privacy Control are honored. The record is added to counters at once and never kept on its own.
- **From accounts that sync:** totals worked out on the server from synced profiles, as counts only.
- **No small numbers:** any figure from fewer than 10 people or runs is not shown, so no one can be picked out.
- **Rounded, and a day behind** for anything that could identify a pattern; live counters only for plain totals.
- The privacy page and the guide say exactly what is counted.

**The rule about internal stats.** CLAUDE.md keeps "internal stats" off the public site: server costs, errors, sign-up numbers and the like. This page is different: totals of what visitors did, built for them to see. Whether it is public or for the owner only is decision 1.

## Phases

1. **Accuracy:** remove best accuracy; add average accuracy, clean runs, errors per 1,000 keys and accuracy at speed (section 1). A small release.
2. **Stats, top and progress:** the numbers that matter now, the plain-words summary, progress over time, the timeline of records, month against month (section 2).
3. **Stats, errors, habits and kinds:** the kinds of error, habits, typing by mode, text kind, language and layout, the library (section 2).
4. **Profiles, phase 1:** sections the owner chooses, the header with the avatar, records with Watch, the library, achievements (section 3).
5. **Site totals, phase 1:** totals from accounts that sync, plain counters, no small numbers (section 4).
6. **Site totals, phase 2:** the anonymous end-of-run record for people without accounts, with its privacy page entry and gate.
7. **Profiles, phase 2:** ranks and the speed-duration curve; matched against the competitive quote site's profiles.

## Gates

- `check-stats` grows: no best-accuracy figure anywhere; each new figure checked against hand-worked runs; every chart has its table and summary; no layout shift; works at 320 px.
- `check-public-profile` grows: every section off until chosen; nothing typed, no keys or times of day ever shown.
- A new `check-site-totals`: the anonymous record carries no id, cookie, address or typed text; nothing is sent when "Count my visits" is off or Do Not Track or Global Privacy Control is on; no figure under 10 is shown.
- `check-voice` and `check-screen-reader` on all three pages.

## Decisions (owner, 12 November 2026)

1. Site totals are a **public** page.
2. Figures from fewer than **10** people or runs are hidden.
3. People without accounts **do send** the anonymous end-of-run record (not when "Count my visits" is off, or Do Not Track or Global Privacy Control is on).
4. The plain-words summary at the top of Stats starts **off**.

## Quiet standard (added 14 November 2026)

Every page this plan adds meets the standard in [quiet.md](quiet.md), section 3: 44 px targets, no text under 12 px, labels only with the help in the guide behind an information button, at most two levels, one primary action, and the calm gate passed with no ceiling raised unless the owner says so. Release 30 starts with a design board; release 36 follows the standard directly. Each new Stats report is one row with a one-figure preview in the summary's grouped list (T1), keeps its own range (T5) and sits in the sidebar on a computer (T6). There is no hide control on each section. Chart labels are 12 px or more. The public profile stays centered and short (P1 to P4).
