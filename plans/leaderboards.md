# Leaderboards: a plan to grow them

Written 9 November 2026, at the owner's request, the day accounts were switched on. Nothing here is built yet. Decided work moves into [TODO.md](../TODO.md) a phase at a time.

## Where they stand

With an account at least a day old, a person can play a ranked test: 15 seconds, 60 seconds, 50 words, or the daily 50 words that everyone types the same. The server picks the text, the run uses the default settings, and nothing is sent when a run ends. The person presses Submit, the server replays the keystrokes, and the server's own numbers go on the board with a replay anyone can watch. There are three all-time boards and one daily board, a friends filter, and Report, Block and Remove my entries. The boards are kept in D1 and refreshed by the account service's hourly job.

Every idea below keeps that replay check. A board is only worth having if every entry on it is true.

## The rules this plan keeps

- Free, with every board open to everyone. No board, badge or rank is sold, and none is given by hand.
- Accounts are optional and lock nothing: whatever a visitor without an account can be shown (section 5) needs no sign-in.
- Every feature starts on, including what shows a person to others, and each can be turned off (owner, 23 November 2026). Nothing reaches a board until the person presses Submit; their profile starts on, and turns off in one step.
- Generated handles only, and no free text from one person that another can see. Group names (section 8) are generated too.
- No third-party scripts. Every formula is written fresh and published in the guide.

## 1. More ways to slice the boards

- **Time windows.** Daily, weekly, monthly and seasonal boards beside the all-time board. A closed board is kept as an archive ("October's fastest") and never changes again.
- **Language.** One set of boards for each test language, so a person competes with people typing the same language. The ranked tests already pick a text; they would pick it from the chosen language's list.
- **Test.** 30 and 120 seconds; 10, 25 and 100 words; with punctuation; with numbers. The server already records the setup, so each is a filter on stored runs, not a new kind of run.
- **Layout.** QWERTY, Dvorak, Colemak and the other layouts each get a board. The layout is what the person types on (the emulation setting tells the server), stated on the entry.

Every board shows the filter that made it, and the link to a board carries its filters, so a board can be shared.

## 2. A board for every quote and passage

Each quote (3,904 today) and each book passage used as a quote (983 on `task/texts-extras`) gets its own top ten. The results card of a quote run says where the run would stand, and offers Submit. The quote's own row on /quotes/ and the reader show its board. The texts are all public domain, so the boards can live as long as the site does.

## 3. A rating of our own

- **Difficulty of a text.** Computed at build time from its length, its share of rare letters and letter pairs (from the language's word list), punctuation, capitals and numbers. Published per text, from 1 to 10.
- **Points for a run.** From the run's speed, its accuracy (points fall away fast below 95%) and the text's difficulty.
- **The rating.** The weighted sum of a person's best runs on different texts, the best counting most, so range is rewarded and one lucky test is not.
- The formula is written fresh, published in the guide with a worked example, and the same code runs in the browser (to show "this run is worth N points") and on the server (to rank).

## 4. Racing the board

Every entry has a replay, and the site already races ghosts. From any board a person can race:

- the replay of first place;
- the person one place above them;
- their own best.

It feels like a live race and needs no live server. Live races with other people stay a separate, later decision (they need the paid plan and new moderation).

## 5. Where you stand, without an account

Once a day the account service publishes, as one small static file, how ranked runs are spread across speeds for each test and language: no names, no handles, only counts in speed bands. The results card can then say "faster than 74% of ranked 60-second runs" for anyone, and the comparison happens in the browser. Nothing about the visitor leaves the device.

## 6. More kinds of skill

- **Accuracy:** the highest accuracy at or above a set speed.
- **Consistency:** the steadiest speed through a run.
- **Volume:** words typed this week, from submitted runs only.
- **Most improved:** the largest gain in rating over 30 days.
- **Books:** the fastest time through a chapter; the most of one book typed.
- **Community totals:** shared numbers with no names, such as "readers typed *Moby-Dick* twice over this month".

## 7. Seasons and tiers

Seasons of about three months. A person rises through tiers (bronze, silver, gold, and two above) by rating within the season, and keeps a badge for the highest tier reached on their profile. Every badge is earned by the same rule for everyone.

## 8. Private boards for groups

A person makes a group and gets a join code to pass on. Only members see the group's boards. The group's name is generated, like a handle, so no one writes text others will see. The group's maker can remove members and close the group. This begins to serve classes and clubs without teacher tools.

## 9. Seeing where you stand

- **Near me:** a person's place with the five above and the five below, on every board.
- **Rank over time:** a graph on the profile, for the boards they choose.
- **Friends only:** the existing filter, on every board.

## 10. When the daily board resets, for every language

Added 12 November 2026, at the owner's request.

- **Each language has its own daily board** and its own daily text, so a person typing Polish sees the Polish board and the Polish reset.
- **A countdown on every daily board:** "Resets in 4 h 12 min", with the moment it resets in the person's own time ("at 7:00 pm your time"). The same for the weekly and monthly boards ("Resets Monday at 7:00 pm"). It sits in the board's header, never over the list. It ticked each minute until release 93, when the owner asked for seconds (board post 2, 21 November 2026): each board and the leaderboards page now count down to the second, under reduced motion too, while screen readers hear a still sentence.
- **When a board resets:** by default every language's daily board resets at 00:00 UTC, so one clock serves the whole site and no board is ever shorter than a day. The other choice is midnight in each language's main time zone (decision 5).
- **At the moment of reset** the board turns over without a reload: the closed day moves to "Yesterday", which stays one tap away with its winners and replays, and the new day starts empty with a plain line saying so.
- **Honest across time zones:** the countdown is worked out from the server's reset time, not the visitor's clock, so a wrong clock on the device cannot show a wrong countdown. Daylight saving changes the "your time" line, never the reset itself.
- **Screen readers:** the countdown is read when the person reaches it, not announced every minute.

## 11. A design for the boards that leads the field

Added 12 November 2026. The boards must be the best laid out and the easiest to read of any typing site.

**The page**
- **One header for every board:** the board's name, its countdown, and its filters as plain segmented controls (test, time window, language with a search, layout). The address carries every filter, so any board can be shared or bookmarked, and Back works.
- **The top three** on a small podium with their avatars, bandana tier colors and speeds; everyone from fourth down in a clean list.
- **Each row:** rank, avatar, handle (a link only when that person's profile is public), speed in the person's chosen unit, accuracy, how steady the run was, when it was set, a "verified" mark with its meaning one tap away, and a Watch button for the replay.
- **Your own place:** your row is always visible. When it is off screen it stays pinned at the bottom of the list, with a "Show me" jump. Above it, plainly: your best on this board, how far it is to the next place ("3.2 wpm to 13th"), and your percentile.
- **Movement since yesterday:** a small up or down mark and the number of places, never color alone.
- **"How ranking works"** in a short note under the header: which runs count, how they are checked, when the board resets.

**Phones**
- The list becomes compact rows that keep rank, avatar, handle and speed; accuracy, date and Watch open under a tap.
- The filter bar stays at the top while scrolling; swiping left or right moves between day, week, month and all time.

**Quality that shows**
- Numbers in tabular figures, right-aligned, one decimal where the unit needs it, the same rounding as the results card.
- No layout shift: the list's space is held while it loads, and an hourly update changes numbers in place.
- Fast: the first 50 rows come with the page; more load as the person scrolls or presses Show more.
- Every theme, light and dark, and reduced motion; the podium and the reset never animate for people who asked for less motion.
- Empty and quiet states use the mascot (see [the social plan](social.md)): a calm face on a board nobody has entered yet, a sleepy one just after the reset.
- **Share your place:** a card with your rank, the board, your avatar and the date, like the results card's share.

**Accessible by design**
- A real table, with row and column headers, read in order; a one-line summary first ("You are 14th of 230 on today's English board").
- Every control works from the keyboard, with visible focus; the pinned "you" row is reachable without scrolling.
- Contrast passes on every theme; ranks, tiers and movement never rely on color alone.

## Cost and load

The free Cloudflare plan should carry sections 1, 2, 4, 5 and 9 if every board is computed by the existing hourly job into a small table and the pages read that table through the edge cache. Per-quote boards across many languages, seasons and groups may need Workers Paid ($5 a month). Measure before deciding: the account service's usage page shows reads and writes per day.

## Phases

1. Time windows, language boards with their reset countdowns, the new design for the boards, near me, and the percentile on the results card (sections 1, 5, 9, 10 and 11).
2. Per-quote boards and racing the board (sections 2 and 4).
3. The rating, then seasons and tiers (sections 3 and 7).
4. Groups; accuracy, consistency, volume and book boards; community totals (sections 6 and 8).

## Gates

- `check-leaderboards` grows with each phase: every new board ranks only server-replayed runs; a closed window never changes; filters in a board's link reproduce the board.
- A new `check-rating` holds the browser's and the server's points equal on a fixed set of runs, and holds each text's difficulty to the published number.
- `check-percentiles` checks the daily file holds counts only, no handles, and that the results card reads it without a network call beyond that file.
- A new `check-board-reset`: every daily board resets at its stated time for each language, the countdown matches the server's time whatever the device's clock or time zone says, daylight saving moves only the "your time" line, and a closed day is kept unchanged under "Yesterday".
- A new `check-board-design`: the board page at 320, 390, 768 and 1280 px has no layout shift while loading or updating, the table reads in order to a screen reader with its summary first, every control works from the keyboard, the pinned "you" row appears when your row is off screen, and contrast passes on every theme.
- `check-voice` covers every new sentence; `check-menu-coverage` keeps the navigation within its caps when Leaderboards gets its own item (TODO 5a).

## Decisions open

1. The names and number of tiers, and the season length.
2. Whether the rating counts only quote and passage runs, or the timed tests too.
3. How long a person's runs stay on a closed seasonal board after they delete their account (today, deleting the account removes everything at once; keeping that is the default).
4. Whether group boards come before or after the school features in the lessons plan.
5. ~~When each language's daily board resets~~: decided 13 November 2026, all at 00:00 UTC.

## Quiet standard (added 14 November 2026)

Every page this plan adds meets the standard in [quiet.md](quiet.md), section 3: 44 px targets, no text under 12 px, labels only with the help in the guide behind an information button, at most two levels, one primary action, and the calm gate passed with no ceiling raised unless the owner says so. Release 31 and release 37 start with a design board for the owner. In particular: the windows, languages and layouts sit in one Filters sheet, not four segmented rows; "How ranking works" stays in the guide (section 11's note under the header goes); the results card keeps three buttons and More, so the percentile line, points and Submit fit inside that; no board appears on catalog rows; whether the top three gain a podium with avatars, against the plain rows chosen in P5, is settled on release 38's board. Boards load on open, without a button (quiet.md, section 7).
