# Today's picks

The owner, December 11, 2026: "have an agent make the todays picks world class/best in class." This plan audits `/today/` as it stands, sets out a design, and orders the work into releases. Nothing on the site was changed to write it.

The board, with today's page beside the design at 390 and 1440 px in both themes, is a private page: see "The board" at the end.

## 1. What the page is today

`/today/` (src/today.njk, src/assets/js/today.js, src/_data/dailyPicks.js) is a grouped list of eight rows, reached from the Library's first card. Four rows are the day's picks (a book's paragraph, a passage, a fact, a speech), dealt by the date in UTC from a shuffled order that repeats each year. One row is On this day. Two rows open a whole text. The last is the daily text, 50 words built in the browser.

I built both versions (accounts off, and `GT_ACCOUNTS=1`) on December 12, 2026, and photographed the page at 390 and 1440 px, light and dark. The findings below are from those pages and from the data.

### Faults

1. **The whole speech sits under the wrong speech.** The rows run Speech, On this day, The whole speech. On December 12 the row above The whole speech was Canning's "On Granting Aid to Portugal", and the row opened Roosevelt's fireside chat. A reader takes it for the speech just above it.
2. **The typing time breaks in the middle of a word.** At 390 px, "9 min" is set on three lines ("9", "mi", "n"), and "2 min" and "4 min" on two. At 1440 px "9 min" still takes two lines. The value has no room of its own beside a second line that wraps.
3. **Two different days on one page.** The picks change by the date in UTC; On this day reads the reader's own date. In the evening in the Americas the picks belong to tomorrow and On this day to today.
4. **The page does not say what day it is.** The title is "Today" and nothing gives the date, so a reader cannot tell when the set changed or will change.
5. **The fact names only its topic.** "Fact, The human body" tells a reader nothing they could want to type. The fact also opens in the reader (`/read/`), where every other pick opens ready to type.
6. **Three quotes of the day.** Today's passage is one quote, Practice's Today's quote (`quote=daily`) is another, and both differ from the daily text. A person who shares "today's quote" may mean either.
7. **In the build with accounts, Today's duel is missing.** The duels plan (plans/duels-and-live-races.md, D7) lists "the Today page's row" among its files, and the row is on Duels only. The hardest word row stays hidden until the account service answers, so I could not see it here.

### What it lacks

8. **Four kinds of eighteen.** The Library holds books (1,566), stories (665), speeches (452), plays (24), poems (271), quotes (8,026), idioms (715), parables (287), proverbs (1,660), riddles (101), songs (1,054), rhymes (964), tongue twisters (43), facts (388), recipes (810), myths (148), letters (60), and self-talk (245). The page draws on four. No verse ever appears.
9. **No reason for a pick.** Nothing says why this book or this speech. On this day is the one row with a reason, and it stands apart from the set.
10. **No mark of what was typed.** A person who typed the passage this morning sees the same page tonight. There is no count of the day's set, and nothing leads from one pick to the next.
11. **Seven of eight rows read the same.** The two "whole" rows and the daily text have the weight of a pick, so the list does not show what the day's set is.
12. **The same picks every year.** The deal runs by day of the year, so December 12 brings the same four in 2027. Only 366 of 1,566 books can ever be picked.
13. **Nothing to share or compare.** A day has no address of its own, and the picks have no picture or link to send, though the daily run has both (release 56).
14. **No press that starts the day.** Each row starts its own pick. There is no single button, and no "next" after a pick is typed.

### What is good and stays

- Each pick is short enough for one sitting (400 words at most), counted from the source and proved by `check-today`.
- The rows hold their room from the first paint, so nothing moves when the picks arrive, and with scripts off each row opens its kind's list.
- The page is quiet: its calm ceiling is 66 words at 390 px (68 with accounts), and a ceiling only goes down.
- The literature is shown as written. The word filter never touches it, and this plan keeps that.

## 2. The design

One page for the day: a set of six, the same for everyone, each with its reason, marked as it is typed.

### The set

Six picks, shortest first, so the day warms up. Five come from the Library, and each slot turns through its kinds by the day, so the set is varied across a week. The sixth is the daily text.

| Slot | Kinds, in turn | Cap |
|---|---|---|
| Short | proverb, idiom, riddle, tongue twister, fact, self-talk | 60 words |
| Passage | quote | 400 words |
| Verse | poem, song, rhyme | 400 words |
| Prose | a book's paragraph, a story's paragraph, a myth, a parable, a letter | 400 words |
| Speech | a speech, whole or one paragraph | 400 words |
| Daily text | the day's 50 common words | fixed |

- **The date comes first.** Where a speech was given on the date, it is the day's speech: the data has one for 145 days of 366. Where an author was born or died on the date (35 authors today), a text of theirs takes its slot. Otherwise the slot is dealt.
- **Dealt across years, not within one.** The deal counts days from a fixed first day, so nothing comes twice until its kind has been all used, and all 1,566 books can have their day.
- **Today's passage and Practice's Today's quote become the same quote.** One quote for the day, wherever it is named.
- **The fact joins the Short slot and opens ready to type,** as every pick does.
- **Plays and recipes stay out** for now: a scene and a recipe rarely fit the cap as whole texts. They can join when a rule for a fair excerpt is written.

The count of kinds on the page and in the guide is computed from this table in the data, never written by hand.

### A reason for each pick

Each pick has one short line, chosen by the first rule that holds. Every line is made from the data, so it is true by construction.

1. The date: "Given on this day in 1826", "Born on this day in 1775", "Died this week in 1892".
2. A round year: "First printed 100 years ago" (the work's year against this one, for 50, 100, 150, 200, and so on).
3. The work's own facts: "A novel of 1863", "A poem of 1900", "From a speech of 2021", "Printed in 1880".

A reason is at most 28 characters, so it sits on one line at 390 px, and `check-today` measures it. Seasons are never a reason, since the reader may be in either hemisphere. A themed day (the sea, ghosts, travel), with picks drawn by their tags, is a later release: the tags must be checked by hand before a line may claim a theme.

### The page

- **The title line:** "Today", and under it the date ("Saturday, December 12") with the count of the set at the right, written 2/6.
- **One primary button,** "Start the next pick". It opens the first pick not yet typed. When all six are typed it becomes "Share today".
- **Six rows,** each the same shape: the kind's Lucide icon; the kind on one line; the pick (title and author, set by the Standard Ebooks rule, wrapping where it must); the reason on one line; and at the right the typing time on one line ("4 min"), which never breaks. The length in words, and the sentence about the reader's speed, are in the tooltip and read to a screen reader, as now.
- **A typed row** shows the speed of the run in place of the time ("61 wpm", in the person's unit) and a check in place of the chevron. It can be typed again. The next pick carries a rule at its left edge.
- **The whole book and the whole speech leave the list.** They are offered where they are wanted: on the results card of that pick ("The whole book").
- **At 1440 px,** a second column holds what the row cannot: the opening lines of the next pick in the reading face, the button, Share today, and the week. At 390 px the button sits above the list and the week below it.
- **The week:** seven rings, one for each day, each filled by the share of that day's set typed. A ring opens its day. There is no streak and no number to lose: the daily goal and the duel of the day set that rule ("a day missed costs nothing"), and this page keeps it.
- **With accounts, one more group, "With everyone":** Today's duel with its state (To type, Won, Lost, Nobody yet), the daily board with the person's place written 41/212, and the hardest word today. The build without accounts has no such group and no sentence about it.

The words on the page stay under the calm ceiling: six kind labels, the date, the button, and the group title. The picks and their reasons are rows of a catalog, marked as content.

### Marks, and where they are kept

A pick is marked when its run is finished and saved. The marks for a day (which picks, and each run's speed) are kept in the profile on the device, as runs are, and follow the profile to other devices where an account keeps it the same. They travel only as the rest of the profile does, so the privacy page needs no new sentence in either build. Marks for the last 35 days are kept, enough for the week and a month's view later.

### The day

The set changes at the reader's own midnight, and On this day agrees with it. Everyone still sees the same six on the same date. The daily text and its board keep the board's day, which is UTC, and the row's tooltip says when it changes. This is decision 1.

### Sharing and comparing

- **A day has an address:** `/today/?day=2026-12-12`. It opens that day's set for anyone, and a past day can still be typed.
- **Share today** makes a picture in the browser, as the daily run's does (share/daily-picture.js): the date, six marks, and the speeds, with the link. Nothing about it is sent to the site.
- **Duels:** the Passage is a quote, and duels on quotes are the next duel release (D9). When it ships, the pick's results card gains Duel with no further work here. Today's duel moves onto this page.
- **Friends who typed today** ("3 friends typed today's picks") needs the account service to hold a day's marks for people who allow it. It is a later release and decision 5.

### Where it shows elsewhere

- **The Library's section page** (task/section-pages, release 436): the first row, "Today's picks", keeps its sun icon and gains the count as its value, 2/6, written by the browser as Compete's values are. Its tooltip is made from the set's table ("The day's six picks: something short, a passage, verse, prose, a speech, and the daily text").
- **The Library menu's first card** shows the same count.
- **The results card of a pick** offers "Next pick", and after the last, "Share today".
- **The home page** gains nothing by default. The picks left it on November 14, 2026 (plans/quiet.md, section 7). Decision 3 offers one quiet row.

## 3. Releases, in order

Each release changes `check-today` in the same commit as the sentences and shapes it pins, and adds its CHANGELOG and What's new entries. Gates run in both builds where they read both.

| | Release | What a visitor sees | Gates |
|---|---|---|---|
| T1 | Mend the page | The time never breaks; the whole-text rows sit under their own picks; the date under the title; the fact shows its first words | today, calm (`--only=today`), no-cut, screen-reader, voice, changelog |
| T2 | The set of six | Six slots that turn through the kinds, the date first, a reason on each row, one quote for the day, the deal across years; the guide's section rewritten | today, calm, no-cut, anchors, guide, voice, word-filter, public-clean, theme-grid, menu-subtext, changelog |
| T3 | Marks and the button | The check and speed on a typed row, 2/6, Start the next pick, Next pick on the results card, the count on the Library's card and section row | today, results-card, typing-perf, sync-merge, sync-engine, menu-coverage, calm, screen-reader, changelog |
| T4 | Days and sharing | The week's rings, a day's address, Share today and its picture, the opening lines at 1440 px | today, daily-result, share-copy, share-sheet, calm, no-cut, theme-grid, changelog |
| T5 | With everyone | In the build with accounts: Today's duel, the daily board's place, and the hardest word, in one group | daily-duel, leaderboards, today, calm, screen-reader, changelog |
| T6 | Later, if chosen | Themed days; friends who typed today; a row on the home page | as each needs, with the privacy page's gate for friends |

T1 is small and can ship alone. T2 changes the data's shape (`/data/daily/<MM>.json` gains slots, reasons, and opening lines), so it should follow the section pages' merge to avoid two branches editing the Library's first row. T3 touches the typing page and the profile, so it needs `typing-perf` and the sync gates. None of these reaches every page, so none needs the whole release run.

## 4. Decisions for the owner

1. **When the day changes.** At the reader's own midnight, or at midnight UTC for everyone? **Recommend the reader's own midnight.** A daily habit follows the reader's day; at UTC the set changes in mid-afternoon on the Pacific coast and the marks with it. The daily text keeps the board's UTC day and says so in its tooltip.
2. **Six picks, turning through the kinds.** Or keep four fixed kinds? **Recommend six.** It brings verse and the short forms in, takes about 20 minutes at 40 wpm, and the table can grow.
3. **The home page.** Nothing, or one quiet row under the test ("Today's picks, 2/6")? **Recommend nothing on the home page,** and the count on the Library's card and section row. The owner moved the picks off the home page for quiet, and the count in the menu is seen on every page.
4. **The week's rings.** Show the last seven days, with no streak? **Recommend yes.** It is the reason to come back that costs nothing when a day is missed, and it gives past days a door.
5. **Friends who typed today.** Build it, with a switch that starts on and the privacy page saying how to turn it off? **Recommend later, after T5,** since it is the only part that sends anything new to the account service.
6. **Picks I would not feature.** Dealing is not filtering: a short list of ids kept out of the day's deal (a harsh passage, a text unsuited to a front page) changes no text. **Recommend allowing the list,** empty to begin with, in the data and checked by `check-today`.
7. **Today's passage and Today's quote as one quote.** **Recommend yes.** One name should mean one thing.
8. **The name.** The page is "Today" and the menu says "Today's picks". **Recommend keeping both:** the menu names what it leads to, and the page's title is the day.

## 5. What is built

The owner approved the plan as recommended on December 12, 2026, all eight decisions. T1 to T5 were built that day, one branch each, each on the one before: `task/today-t1` to `task/today-t5`. T6's themed days were built the next day on `task/today-t6`; the rest of T6 is held. CHANGELOG.md has an entry for each, with its files.

| | State | Where the build departs from this plan, and why |
|---|---|---|
| T1 | Built | The day's fact was dealt from the facts whose first sentence fits the row, until T2. |
| T2 | Built | "A novel of 1863" is "Fiction of 1863", since the shelf holds novellas. "First printed 100 years ago" is "100 years old this year", only for a book, a story, a letter or a speech. "This week" is not a reason: a pick that held its slot for a week would come seven days running. A text with no title is named by its own words and dealt only where that line is 60 characters or fewer. The first day of the deal is November 1, 2026. |
| T3 | Built | The marks are one map in the profile, a pick of a day to the speed of its fastest run, folded in sync as the other bests are. A run is taken for a pick only at the address the day's set gives it. |
| T4 | Built | The rings carry no letters, so they add no words; they are one group for the Tab key. Share today shows once a pick is typed, and is the primary button once all six are. The opening lines are whole sentences or whole lines, 240 characters at most. |
| T5 | Built | The board's place is written as Compete's rows write it, 41st/212. The duel's state is read by a peek, so opening Today chooses no opponent; the account service's peek gained how a typed duel ended and whether there is nobody to race. |
| T6 | Built, themed days only | The owner, December 13, 2026: themed days now; friends who typed today waits; no row on the home page. No theme can truly fill all six picks: no author has a text for every slot, only four years do and there the year is often a printing's, tags are on some kinds only, and the daily text is 50 common words. So a themed day is an author's day: where the date brings a pick by an author, every other slot that author can fill is theirs, and it is a theme at three slots or more. A season is never a theme. |

Open with the owner: one entry in the never-featured list (a counting rhyme whose last line holds a slur), proposed in a commit of its own on `task/today-t4`; and the calm raises, each proposed with its measured numbers in plans/quiet.md.

Not settled on the machine that built them: `results-card` did not finish inside 25 minutes (no check failed), and `typing-perf` misses by a little on the untouched main branch too, one run of two.

## The board

The board is a private artifact: https://claude.ai/artifact/K2xZdqKkwBg4aYgF52uf9u. It shows the page of December 12, 2026 beside the design at 390 and 1440 px, light and dark, and one pair for the build with accounts. The design on the board is a drawing with the site's tokens and Lucide icons, using that day's real picks; the sandbox blocks the site's fonts, so both sides show a fallback face. Measured on the drawing at 390 px: every kind, reason, time, and button sits on one line, and only titles wrap.
