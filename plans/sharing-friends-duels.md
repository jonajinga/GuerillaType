# The roadmap's posts, a share card worth sending, finding friends, and open duels (releases 91 to 99)

Written November 21, 2026, from a survey of main and the five open posts on the roadmap. The owner answered every question the same day; the answers are folded into each release and listed at the end. Nothing here is built yet.

## Why

The owner asked for three things:

1. Build the roadmap's open posts to the best standard in the field.
2. Make sharing show the person's whole result: the stats card, the handle, the picture, and the rest. Today a link preview shows a speed and an accuracy band and nothing else.
3. Give people ways to find friends, and a duel they can post on social media for anyone to take.

## What the survey found

- **Share.** A link preview gets one of about 1,212 cards drawn at build time (`_site/og/result/<wpm>-<band>.png`): a speed, an accuracy band, no handle, mode, length, excerpt or picture. The full card already exists in `lib/og/card.js` (raw speed, accuracy, consistency, length, mode chips, an excerpt, and "typed by" with the picture), and `src/assets/js/share/local-card.js` draws it in the browser, but only for runs of a person's own texts. A card drawn on the server for each share is written (`lib/og/dynamic-card.js`) but off, since the free Workers plan allows 10 ms of CPU a request. The share sheet (`share/share.js`) shows no picture of the card, offers one size, and has one light palette.
- **Friends.** A friend is added only by typing a handle exactly, or by Add friend where a handle already shows (`social/add-friend.js`). There is no invite link, friend code or QR code. Classes and families already join by a code with an expiry (`workers/api/src/social/classes.ts`, `families.ts`).
- **Duels.** Duels between friends are built (`workers/api/src/social/duels.ts`, `pages/duel-run.js`): a seed the Worker picks, 24 hours, keystroke replay, a handicap. Anyone can race a shared run's ghost without an account (`share/ghost.js`), but nobody learns the result, and no duel opens from a public link.
- **Roadmap.** `resetText` (`lb/boards.js:190`) counts by the minute. Follows are rows in `board_follows`, counted only on the desk. Pins already have a `"board"` kind (`engine/pins.js`); push and the inbox are live (`push/send.ts`, `social/inbox.ts`). `dayTotals()` (`engine/daily-goal.js:55`) returns today's minutes. Of 452 speeches, 309 carry a full date; quotes carry only a year.

Every release below keeps the project's rules: its What's new entry and `CHANGELOG.md` entry in the same commit, the privacy page naming anything new that leaves the browser, calm ceilings raised only by what the release measures, a pinned sentence changed with its gate, both builds tested, and `release-check` before main.

## Order

| # | Release | Size | Account | Worker or migration |
|---|---|---|---|---|
| 0 | The roadmap rewritten, one feature to a post | XS | | Board rows |
| 91 | Time typed today on the results card | S | No | No |
| 92 | Vote and follow counts on every row | S | Counts only | Worker |
| 93 | Reset countdowns with seconds | S to M | No | Hub gains `resetsAt` |
| 94 | The share card, for every run: a preview, three sizes, two themes | L | No | No |
| 95 | Starred leaderboards and reset notices | M | Notices only | 0051 |
| 96 | Finding friends: invite link, QR code, friend code, people you have met, people your friends know | M | Yes | 0052 |
| 97 | Open duels anyone can take from a link | L | To be counted | 0053 |
| 98 | Richer link previews from the build | S to M | No | No |
| 99 | On this day | M | No | No |

The small posts go first, so the roadmap's Building posts go live within days. The share card comes before friends and duels, since both share a card.

## 0. The roadmap rewritten

Each post covers one feature, with a short title and a summary of one or two sentences in the owner's words. The posts are rows in `board_posts`; every change of status adds a `board_updates` line so that Live lately and the dated lines stay true. A post in a sender's words (`from_sender` 1) that is rewritten becomes the owner's words (`from_sender` 0) and keeps its message link. Post 3 splits in two (the star, and the notice). Post 6 moves to Planned. A new Planned post goes up for each feature of releases 94 to 98.

## 91. Time typed today (post 5)

- Under the run's time on the results card, smaller: "18 min today", counted on this device, the run just finished included; under a minute, "Under a minute today".
- `renderResults` (`pages/practice-boot.js`, near `timeText`) adds a sub-line to the `time` measure from `dayTotals(profile).minutes`, which already uses the local day. `util/results-layout.js` `metricHtml` takes an optional `sub`, at 12 px or more. Games' time stays out.
- It agrees with Stats' figure for today and shows only when Time is on the card.
- Gate: `check-results-card` checks the sub-line against the profile after two runs, and its absence when Time is hidden.

## 92. Vote and follow counts on every row (post 4)

- Each row on the board and the roadmap shows "24 votes, 31 following"; the post's page shows the same.
- **Answer Q1:** for board posts the counts show from 1, since a vote on an idea says nothing about a person. The floor of 10 stays for every count about people elsewhere.
- **Answer Q2:** both counts show. Voting also follows, so following is never less than votes.
- `publicPost` (`workers/api/src/board/routes.ts`) adds `followers`; `cleanPublicPost` (`board/fields.js`) passes it; `roadmap.js` gains `countsText`; `board/view.js` puts the counts in the row's sub-line, keeping the status as its value.
- Gates: `check-roadmap` and `check-board` change in the same commit; a Worker test covers `followers`.

## 93. Reset countdowns with seconds (post 2)

- The leaderboards page opens with one line for each reset group: "Daily boards reset in 4 h 12 min 09 s, at 7:00 PM your time." Each board's page shows the same live count.
- A new `resetTextSeconds` in `lb/boards.js`; the minute `resetText` stays for leagues, most improved and the time-skill boards, whose gates pin it. One shared ticker, `lb/tick.js`, paused while the tab is hidden and corrected by the server's clock. `/lb/hub` adds `resetsAt`. At zero, the board loads its new period without a reload.
- **Answer Q3:** the seconds tick with reduced motion on as well, since a changing number is not movement. The live seconds are `aria-hidden`; a screen reader hears "Resets at 7:00 PM your time", which changes only at the reset.
- plans/leaderboards.md, line 81 ("each minute, not each second"), changes by the owner's answer on post 2. The leaderboard gates gain a pattern with seconds for these two places.

## 94. The share card, for every run

The person sees exactly what others will see, and it is worth seeing.

- **The card** (`lib/og/card.js`, one renderer for the build, the browser and any later server). **Answer Q4:** the speed, large, in the person's unit; raw speed, accuracy, consistency and time; a small speed line over the run, drawn from the keystroke log the browser holds; the mode chips; the handle and picture, unless Share without my name is on; a personal best mark; an excerpt for public texts and the person's own; "guerillatype.com" and "Type the same test." No streak and no mascot by default.
- **Three sizes:** Wide (1200 by 630) for previews, X, LinkedIn and Discord; Square (1080 by 1080) for feeds; Story (1080 by 1920) for stories. **Answer Q5:** the Story card carries a QR code to the run, since a story's links cannot be pressed; the other sizes do not. The QR encoder is written fresh (Q9).
- **Answer Q7:** the card follows the person's theme, light or dark. Ink and paper follow it; the bandana keeps its color (release 38).
- **Drawn in the browser for every run.** `share/local-card.js` becomes the path for all runs, with the same `card.js`, `theme.js` and `render.js`. Native share, Save the image and a new Copy the image all carry the full card.
- **The sheet** (`share/share.js`, within the quiet standard): the card at the top, exactly as it will be sent; Size and Share without my name under it; Share as the one primary action; under More ways to share, Copy the image, Save the image, Copy link, Make a video, and the destinations, which gain Discord, Instagram and TikTok, as text labels. The same sheet serves every Share on the site.
- Gates: `check-share-local-png` for three sizes and two themes, byte for byte against Node; `check-share-sheet` for the new count of destinations; `check-share-flow` for the preview, Copy the image and Size; a card test that the handle never shows with Share without my name or with accounts off; `check-pictures`; `calm`.

## 95. Starred leaderboards and reset notices (post 3)

- A star on each board (the `"board"` pin kind, up to 12). The leaderboards page opens with Your boards: each with its countdown, your place this period, and whether you have run it.
- Signed in, one inbox notice and an optional push for each reset hour: "Your 3 boards have reset." A new inbox kind, `boards`, off until turned on.
- Migration 0051, `lb_stars(user_id, board, at)`; the hourly sweep (`workers/api/src/sweep.ts`) gathers notices by person through `putNotice` and `pushStored`, as `board/votes.ts` does. Quiet hours hold.
- Stars work on the device without an account; only the notices need one.
- Gates: `starred-boards`, new, both builds; `check-push`, `check-inbox` and `check-pinned`; a Worker test.

## 96. Finding friends

There is still no search, no directory, no contact import and no email, and a stranger still cannot send anything. Every way in is one the person chooses.

1. **An invite link,** `/f/<code>`. **Answer Q8:** it lasts 7 days or 10 friends, and is cancelled in one press. The opener sees the inviter's handle and picture and one button, Add friend; signed out, they sign in and return. Both become friends at once, since both chose. The code follows the classes' pattern.
2. **A QR code** of the link, drawn on the device by an encoder written fresh for the site (**Answer Q9**).
3. **A friend code,** such as `FRD-4827-KQ`, for reading aloud; the same invitation.
4. **People you have met:** a list kept on the device of handles from your duels, races, brackets, groups and raced ghosts in the last 30 days, each with Add friend. It shows only handles you have already seen.
5. **People your friends know** (**Answer Q10**): off for everyone by default. A person appears only when that person and the viewer have both turned it on. It shows the handle and the number of friends in common, never which friends. Its own switch on Friends and its own sentence on the privacy page.
6. **Share my invite,** through the sheet from 94, with a card that says "Race me on GuerillaType."

Migration 0052, `friend_invites(code, user_id, created_at, ends_at, uses, max_uses)`, and the switch for people your friends know. Gate: `friend-invites`, new, covering making, opening, adding, expiry, use-up, cancelling, a blocked handle answering like an unknown code, the opt-in on both sides, and the privacy sentences.

## 97. Open duels

- From the results card's More or from Compete, a person makes Duel me. The Worker picks a fresh seeded text (R7 A), and the maker types it first.
- The link, `/d/<code>`, goes out through the sheet from 94 with a duel card: "BrassKestrel482: 87 wpm on 25 words. Can you beat it?"
- Anyone who opens it types the same text against the maker's ghost (`share/ghost.js`). Signed out, the result stays on their device.
- **Answer Q11:** signed in, the run is replayed by the Worker (`replay.ts`) and counted, and the maker sees the challenger's handle. Before the run the challenger reads "Signed in, your handle will be shown to BrassKestrel482," and may choose to play without being counted. One notice to the maker when the duel closes.
- **Answer Q12:** an open duel lasts 7 days. Afterward either side can press Add friend, an ordinary friend request with its 30-day limit. Rematch and best of three between friends.
- No free text travels: a challenger sends only a fixed-shape result to a duel its maker opened.
- Migration 0053, `open_duels` and `open_duel_runs`; the keystroke log in the existing R2 bucket; `functions/d/[code].js` writes the preview tags, as `functions/r/` does, with a build card ("Beat 87 wpm").
- **Answer Q13:** live duels, both typing at once, are a later plan.
- Gate: `open-duels`, new, covering making, opening signed out, the ghost, counting signed in, a forged log refused, expiry, the notice to be shown by handle, the choice not to be counted, and the privacy page.
- **Part two, as built (November 21, 2026, `task/duels2`):** the maker's run as a second cursor (migration 0058 keeps the maker's keystroke log, `open_duel_logs`; a duel from before keeps a steady pace at the maker's speed); Rematch between friends, one press on a result or in the inbox, a new duel of the same kind on a fresh seed; Best of three between friends (`duel_series`, `duel_rounds`; first to two round wins, a tie to nobody, three rounds at most, the rules in `social/best-of.js`). The preview tags of `/d/` and `/f/` now come from the account service's public facts for the code, for link previews only, cached five minutes (`lib/og/link-meta.js`). Gate: `open-duels` (new), with `short-links` L and `friend-invites` E for the previews.

## 98. Richer link previews from the build

**Answer Q6:** not the paid plan now. As built (November 21, 2026): the build cards could not gain the mode and length, since cards for eight modes would add about 9,600 files to a build of 18,936, past the 20,000 files Cloudflare Pages takes in one deploy. The preview's words already named the test, its length, the language and the layout; they now name the sharer too, when the run names them. The full card still travels as the attached image from 94. A card drawn on the server for each share waits until sharing grows; uploading a browser-drawn picture is rejected, since it would break the rule against uploads.

## 99. On this day (post 6)

- Today gains On this day: a speech given on today's date ("On November 19, 1863: the Gettysburg Address") with Type it, then authors born or who died today, each with a poem or passage. With no exact match, the nearest date this week.
- **Answer Q14:** authors' birth and death dates are added, reviewed by hand into a data file, to fill the days with no speech.
- The build makes `/data/on-this-day/<MM-DD>.json`; the day is the visitor's local date. Coverage of the 366 days is written to `notes/`. Every text is already in the library; the word filter does not apply.
- Gates: `check-today` takes the new row; a new check that every date is real, every item opens a real text, and coverage never falls.

## How each release is checked

1. `OG_SKIP=1 npm run build` and `GT_ACCOUNTS=1 OG_SKIP=1 npm run build`; serve `_site` and run the release's gate with `BASE_URL`.
2. `npx vitest run` in `workers/api` for a release that touches the Worker.
3. `npm run release-check -- --changed` while working, the full `npm run release-check` before main.
4. A look by hand at phone and computer width: the three card sizes in both themes, the countdown passing zero, a duel opened signed out.
5. `npm run changelog`, `voice`, `public-clean` and `calm`.

## The owner's answers (November 21, 2026)

| Q | Question | Answer |
|---|---|---|
| 1 | Floor for board counts | Show from 1 |
| 2 | Votes and follows on a row | Both |
| 3 | Seconds with reduced motion | Keep ticking |
| 4 | What the card shows | Full stats, handle and picture, personal best; no streak or mascot |
| 5 | QR code on the card | Story size only |
| 6 | Paid plan for previews | Not now |
| 7 | Card colors | Follow the person's theme |
| 8 | Invite link | 7 days, 10 friends |
| 9 | QR encoder | Written fresh |
| 10 | People your friends know | Yes, opt-in on both sides |
| 11 | Who counts in an open duel | Signed in, shown to the maker by handle |
| 12 | Open duel length | 7 days |
| 13 | Live duels | Not now |
| 14 | On this day sources | Speeches and authors' dates |
| 15 | Post 6 | Rewrite the whole roadmap, one feature to a post |
| 16 | Order | 91 to 99 as listed |
