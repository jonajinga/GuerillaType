# The design boards for releases 30 to 40

Written 14 November 2026. Each release marked "board first" in TODO.md section 00 began with a design board of choices for the owner. The owner accepted every recommended choice on all eight boards on 14 November 2026, and answered the questions the boards left open the same day. This file records both, so that a release is built from it without the boards. The boards are the owner's private artifacts; their links are here for the owner.

Each answer is the board's question id and the letter chosen, with what it means.

## Release 30, Stats (https://claude.ai/artifact/UnD886LZcVeNx3jckckQnz)

- **S1, A.** The four new reports join the grouped list as ten rows in three groups; on a computer they sit in the sidebar.
- **S2, A.** Each new row's preview is a finding, such as "Fastest at 9 pm".
- **S3, A.** Errors opens on a ranked list of the six kinds of error, each with a bar. No run kept the wrong key pressed before release 30, so the kinds are counted from release 30 onward, and the page says so.
- **S4, A.** Habits shows speed by hour, then by day.
- **S5, A.** Speed through a sitting is a sentence and a chart.
- **S6, A.** By kind of typing: one segmented control (Mode, Text, Language, Layout) above one list.
- **S7, A.** Library counts texts typed to the end only.
- **S8, A.** Library opens on its figures, then what you finished.
- **S9, A.** Each report opens on 30 days; Library on all time.
- **Owner, 14 November** (after the build):
  1. Errors keeps letter pairs only; no words are stored with a run.
  2. Library counts both paragraphs and pages. A page counts as typed when every paragraph on it is typed, read from the paragraph marks the profile already keeps (a book's pages are fixed, engine/book-structure.js), with no new stored field; a story or a speech of one page is one page when whole. Pages shows beside Paragraphs.
  3. "Other" stays as the name for a wrong key that fits none of the six kinds.

## Release 31, Leaderboards (https://claude.ai/artifact/KU8wp43hgHv3v79msU1z1q)

- **L1, A.** The test tabs stay on the page; the windows and the other filters go in one Filters sheet.
- **L2, A.** A board opens on this week.
- **L3, A.** Weeks run from Monday; seasons are calendar quarters. Release 37's seasons use this.
- **L4, A.** Every test has a board in every language.
- **L5, A.** A run's layout comes from the keyboard layout setting and shows on the entry. The server cannot check it.
- **L6, A.** Pressing your pinned row opens "near me".
- **L7, A.** A closed window is reached by arrows beside the window's name.
- **L8, A.** "Faster than N%" is one line under the results card's figures.
- **L9, A.** That line shows for any run with a ranked test's setup, for everyone.
- **L10, A.** On a ranked run's card, Submit is the first of the three buttons and becomes See the board once accepted.
- Swiping between windows is left out: it fights the phone's own back gesture.
- **More ranked runs (owner, 14 November).**
  1. Ranked runs and boards for: Time, 15, 30 and 60 seconds, 2, 5 and 10 minutes; Words, 10, 25, 50, 100, 200 and 500 words; Texts, quotes by length (short, medium, long; a server-chosen quote each run), the Daily (as before), a new Weekly challenge (one text a week, the same for everyone, weeks from Monday UTC, beside the Daily) and the Text of the year (as before); Other, a 60-second run with punctuation and numbers, and a 60-second run in a code word list. Each has a board in each language where that makes sense, and in each window (L2, L3). As built: quotes, the Weekly challenge and the text of the year are English; each code word list has its own run; everything else has a board in each of the 41 languages with a 1,000-word list (see the answers below).
  2. Time and word runs draw fresh words from the language's list on every run, picked by the server. Daily, Weekly, Text of the year and quote runs are the same text for everyone (a quote run's quote is chosen by the server for each run).
  3. A run under 95% accuracy is not accepted; speed counts only correct characters (net speed), as the site computes it. The guide's closed "How ranking works" says so, and so does the refusal a run shows.
  4. The Ranked runs page is a grouped list, Time, Words, Texts and Other, one row per run with your best and your place. On the leaderboards page the test is chosen in the Filters sheet with the window and the language, and the page names the chosen test, so the tab row gives way (this changes L1: the test tabs go into Filters).
- **The owner's answers on the built release (14 November).**
  1. The Ranked runs page's ceilings are raised to what the grouped list measures, in both builds (`CALM_RAISE`, "Owner, 14 November 2026: twenty ranked runs in a grouped list"), and nothing else.
  2. Code: each code word list the site shows has its own 60-second ranked run and board, listed under Other ("Code: Python"). The single JavaScript run of the first build is replaced by these.
  3. The Weekly challenge is a passage of about 100 to 150 words from a public-domain book in the library, the same for everyone that week (weeks from Monday, UTC), chosen by the account service from a frozen list of whole paragraphs on plain keys (`engine/ranked-passages.js`). English only, since the library is English. The word filter never touches it.
  4. No Board link on the Ranked runs rows, as built.
  5. "Faster than N%" compares with the all-time board, as built (the integrator's decision).
- **Play on every board, on your own layout (owner, 14 November).** A filled Play button on the line with the board's name ("60-second test, Polish") starts a ranked run of the board shown, its test and its language, by the Ranked runs page's address (`/practice/?ranked=<board>`), always on the person's own keyboard layout setting: no address can type a run onto another layout's board. When the board shown is filtered to a layout other than the person's own, the label says which layout the run will use ("Play on QWERTY (US)"), and the run goes on that layout's board. Signed out it reads "Sign in to play" and opens sign-in. It shows only once the account service has answered for the board on screen, so while the site falls back to the older service, which has only its five boards, no board offers a run it cannot start. On a phone Play, Filters and the guide's button sit together under the board's name (owner: keep as built). Accounts-on build only, like the page. The leaderboards page's first-screen ceiling may rise by this one control.

## Release 32 (owner, 14 November)

Release 32, Training's letters for every language and layout and the stages after them, had no board; it followed the standard directly ([adaptive training](adaptive-training.md), phases 3 and 4). The owner's answers on the built release:

1. The stages (capitals, punctuation, numbers, symbols) start on, as built (`STAGE_DEFAULT` in engine/letters.js). This settles the adaptive training plan's open decision 4.
2. In the punctuation and symbols stages the focus key is on every other word (the first, the third and so on, so a run is drawn the same way each time), not on every word; capitals and numbers keep it on every word. `check-letters` J holds it to at least half the words.
3. The Course on a layout its lessons cannot be typed on (one in another script: Arabic, Hebrew, Cyrillic, Greek): the lessons page's Course and a Course lesson opened there say, in one sentence, that its lessons are for Latin keyboards, and offer Training as their one button (`courseTypes` and `COURSE_LATIN` in engine/letters.js; `check-course` L).
4. Kept as built: the stage order, progress kept for each language and layout, and Unlock every letter opening only the letters.

## Release 33, Endurance analysis (https://claude.ai/artifact/MBW2ufTrzHDiq2ngxQYm2U)

- **E1, B.** The analysis shows on the results card and has a page of its own with Back, which also opens from History.
- **E2, A.** The Endurance section shows fatigue first, as one figure.
- **E3, A.** Fatigue is worded "Speed fell 6%, from 74 to 68 wpm".
- **E4, A.** Keys that tired first: the five keys that slowed most.
- **E5, A.** At 390 px, long runs are drawn as bars that widen from 1 to 60 minutes each.
- **E6, A.** The analysis is kept with the run, so History can reopen it.
- **E7, C.** The speed-duration curve is an Endurance report of its own in Stats.
- **E8, A.** The curve's lengths are the plan's six, 1 to 60 minutes.
- **E9, A.** Any counted run feeds the curve.
- **Further answers (owner, 14 November):** the tired keys compare the first and last minutes, half the run at most and 10 minutes at most, as built; fatigue leaves out a last part minute for a run under 10 minutes; the Endurance report sits in release 30's "Speed and progress" group, after Progress; a long run's page stays at /long-run/.
- **The ceilings after release 30 (owner, 14 November, evening):** the Endurance report's own ceilings (stats-endurance, a page new in release 33) are written fresh from the build merged with release 30, whose Stats menu column sits beside each report on a computer; and the Errors, Habits, By kind of typing and Library reports rise at 1440 by exactly what the Endurance row adds to that column, in both builds, and nothing else.

## Release 34 (owner, 14 November)

- **Raises.** /menu/library/ and the header's Library panel are raised by exactly what the Shelves row adds, in both builds, and nothing else. check-menu-coverage holds Library at 16 links, its top group of two rows (Today and Shelves), and the panels' total at 41, or 48 with accounts on.
- **The shelves.** The nine of the report are kept: Mysteries, Horror, Adventure, Comedy and satire, Travel, The sea; Under 15 minutes, 15 to 30 minutes; The ancient world.
- **Science fiction.** A tenth shelf in Themes: every book tagged Science Fiction, and the stories of a collection with that theme alone, H. G. Wells's included (all 49). Its count is computed.
- **header-panels.** The gate expects Your collections in You's panel, before Settings.

## Release 35, Social (https://claude.ai/artifact/V74BKMdoBjM4nZXYwvjaUw)

- **R1, A.** The inbox is the first row on You, with its count.
- **R2, B.** A waiting notice shows as a dot on the You tab and the header's You button.
- **R3, A.** Only a run that names its sharer (a run from the profile their public page shows, the rule of 14 November) can bring a race notice.
- **R4, B.** A race notice names a friend by handle; anyone else shows as "Someone". Strangers still send nothing a person can read as their words.
- **R5, A.** At the end of a race the racer sees a "Tell [handle]" button each time; nothing is sent without it.
- **R6, A.** Friends react to race and duel results in the inbox.
- **R7, A.** A duel's text is a fresh text the site picks, typed once each.
- **R8, A.** A duel starts from Duel in the sheet behind a friend's three dots on Friends.
- **R9, B.** "Beat my run": Send to a friend from the results card's More, landing in the friend's inbox.
- **R10, A.** The switches are on the Inbox page, with race notices on and the rest off.
- **The owner's exception (14 November):** race notices start on, with a switch to turn them off, because a notice reaches only its recipient and publishes nothing. Every other social feature starts off, as the social plan says.
- Phrases use "Nice run." and "Thank you.", never an exclamation mark.
- **The Inbox row (owner, 14 November, evening):** with accounts on, the caps and ceilings rise by exactly what the Inbox row at the top of You adds, and nothing else: check-menu-coverage's panel total from 48 to 49, and the calm ceilings of /menu/you/ and the header's You panel. Nothing changes with accounts off.
- **The privacy page (owner, 14 November, evening):** with accounts on, /privacy/'s `screens` ceiling rises by exactly what the new section "The inbox" and its line under How long add (to 20.2 at 390 and 12.7 at 1440, as measured on the branch), and nothing else.

## Release 36 (owner, 14 November, evening)

Release 36, profile ranks and the speed-duration curve, had no board; it follows the standard directly (TODO.md, item 36). The owner's answers on the first build (branch `task/sweep-r36`):

1. A public page shows the curve as up to six short rows, one for each length from 1 to 60 minutes, not as a drawn chart.
2. A public page shows the best five leaderboard places, best first.
3. Rank over time comes later, in a small release of its own: a daily record of places for the profiles that show them, kept for a year, with its own migration.
4. **Owner, 15 November 2026:** the guide's accounts-on ceiling at 390 rises from 107.3 to 107.5 screens, for the sentence on what a public page shows, and nothing else.
5. **Owner, 15 November 2026, on rank over time (branch `task/sweep-r36b`):** each row of Best place over time names the board briefly after the place, by the name the places list uses ("Week of November 9, 2026: 3rd of 41, 60-second test"); at most six rows, by week while the record is six weeks old or less and by month after that; Remove my entries deletes the record with the entries; and the guide gets no line for it.

## Release 37, Leaderboards at scale (https://claude.ai/artifact/1vcTT3UfoPy7L4xsUGKv9b)

- **Q1, A.** A quote's board opens from the quote's More in the reader and from its results card.
- **Q2, A.** Any quote run can be submitted afterwards; nothing is sent until Submit.
- **Q3, B.** On a quote run's card, Submit takes third place only when the run would make the top ten; otherwise it is in More.
- **Q4, A.** Race sits beside Watch in an entry's sheet.
- **Q5, A.** A raced run cannot be submitted; a race is practice.
- **Q6, A.** The rating counts quotes and passages only.
- **Q7, A.** The rating is a Rating row under Compete with its own page.
- **Q8, A.** Tiers are Bronze, Silver, Gold, Platinum and Diamond.
- **Q9, A.** A tier is reached by fixed points, the same every season.
- **Q10, A.** Nobody sees your rating and tier until a switch on Your public page is turned on.
- **Owner, 15 November 2026, on slice (c):** tiers at world-class lines: Bronze with the first rated run, then Silver 70, Gold 90, Platinum 110 and Diamond 130, the same lines as the speed challenges' tiers. A season is a calendar quarter. A full rating needs ten texts; a missing one counts as zero.
- **Owner, 15 November 2026:** the privacy page's accounts-on ceiling at 390 rises from 20.2 to 20.4 screens, for release 37's sentences on a quote's board, and nothing else.
- **Deleting an account (owner, 14 November):** removes everything at once, closed seasons' entries included.
- **Quote boards (owner, 14 November, evening, on the first build):** quotes with curly quotes or dashes, and book passages, get boards later, in a small release of their own; a quote's board returns up to 100 entries, as every other board does; Play on a quote's board opens the quote for anyone, signed out too, since only Submit needs an account.

## Release 38, Avatars and the mascot (https://claude.ai/artifact/Sj6jQrVLaMM59xRV7QV4U1)

- **A1, A.** The logo is redrawn cleanly on a grid, with head, bandana and face as separate layers, traced fresh from the logo image on the site (the owner has no original files). The owner approves the redraw before any avatar is made.
- **A2, B.** Ten faces at first: the six approved faces plus sleepy, skeptical, proud and tired, for the mascot.
- **A3, A.** The mark's own bandana plus eight colors.
- **A4, A.** The color rule: ink and paper follow the viewer's theme; only the bandana keeps its color. (CLAUDE.md, How the site is written.)
- **A5, A.** A "Your picture" row at the top of You, in both builds; the picker is two levels from You.
- **A6, A.** The picture page: a large preview with Cut, Face and Bandana as choices on one page, nothing to save.
- **A7, A.** Someone with no picture keeps the letter disc.
- **A8, A.** The mascot appears only where a page would be empty and on a new personal best; achievements keep their brass medals. It is still, shows once per page, never while typing, and a setting keeps the results card plain.
- **A9, A.** The top three on a leaderboard stay plain rows, now with pictures.
- **A10, A.** The picture follows the public profile switch; with the profile off, others see the letter disc and a plain handle.
- **Also in release 38 (owner, 14 November):** a shared run's card shows the sharer's picture when it names them; a book cover or background picture may be chosen as your picture; season tiers from release 37 color the bandana.
- **Owner, 15 November 2026:** /menu/you/'s calm ceilings rise by exactly the Your picture row, in both builds and at both sizes: 3 words of interface and 1 control on the first screen, and nothing else.
- **Owner, 14 November:** the redraw approved (`src/assets/img/mark/mark.svg`); a colored bandana keeps its paper band line; the one redraw is used at every size (the owner declined a simpler cut for small sizes).
- **Owner, 14 November:** the ten faces and the nine bandanas approved as drawn on the review page (https://claude.ai/artifact/LWh3zJ7pe68FZXf9jmuHJR); they are `FACES` and `BANDANAS` in `lib/og/picture.js`.

## Release 39, Social: the feed and groups (https://claude.ai/artifact/W3xUTmgj6xhEomUPgA6g5Q)

- **F1, A.** Friends opens on the friends feed, with the three lists one level down.
- **F2, A.** One switch to share, then the kinds beneath it.
- **F3, B.** The feed keeps an event 14 days.
- **F4, A.** A phrase is sent from the sheet behind a friend's three dots, above Mute, Block and Report.
- **F5, A.** All fifteen phrases, in the site's voice.
- **F6, A.** The profile showcase is already built (release 23); nothing new.
- **F7, A.** Groups live under Compete.
- **F8, A.** Group members see each other's handles and time typed this week.
- **F9, A.** Your study partner shows as a line at the top of You.
- **F10, A.** Typing a book together is a Books together row on You, with a line on the book's page.
- **Limits (owner, 14 November):** a notice is kept 30 days; one person may send at most 20 race notices, reactions or phrases a day.
- **Groups first (owner, 14 November):** release 39's groups are small friend groups; school features get their own board later and build on them.

## Release 40, Endurance training and breaks (https://claude.ai/artifact/At3zTiCDNH76sj7WGAMZnm)

- **P1, A.** Endurance training lives on the Endurance page, above the lengths.
- **P2, A.** The stamina plan is steps, with no calendar.
- **P3, A.** An interval or tempo run shows the pace with the existing pace cursor and the line under the text.
- **P4, A.** Break reminders are off for everyone until turned on.
- **P5, A.** The Breaks settings sit inside While you type.
- **P6, A.** A reminder that falls due waits for the run's end, as a row on the results card.
- **P7, B.** The stretch screen has words with simple drawings. A drawing of a stretch is a picture, not an icon (CLAUDE.md).
- **P8, A.** The training charts are a Training report in Stats.
- **P9, A.** The next-unlock estimate is given in lessons.
- **On the first build (owner, 14 November, evening):** break reminders offer Off, every 10 minutes of typing and every 25, as built; the count toward the next break stays in each browser, while the setting itself syncs; a due reminder keeps the results card on screen when Auto-advance is on.
- **Owner, 15 November 2026:** the stamina plan has seven steps, 5, 10, 15, 20, 30, 45 and 60 minutes, as built; P1's "Step 3 of 8" was a slip in the drawing.

## Release 41, plays (owner, 15 November 2026)

- A play is typed as built: one paragraph per speech, the speaker's name in capitals first ("HAMLET. ..."), verse keeps its lines, and stage directions are typed in square brackets. Cast lists and introductions are left out.
- One Collections row at the end of Library's Short texts opens /collections/ (the board for release 41). The menu caps rise by exactly that row: Library's page and panel 16 to 17 links, all panels 41 to 42 (49 to 50 with accounts on). The owner's rule of 15 November 2026: a release's own approved content may raise a ceiling or cap by exactly what it measures, each raise recorded here and listed for the owner.

## Calm raises of 15 November 2026, under the owner's rule

The owner's rule (15 November 2026): a release's own approved content may raise a calm ceiling or a menu cap by exactly what it measures; each raise is recorded here and listed for the owner. Measured on one build of releases 36 (part 2), 37 (part 2), 38, 39, 40 (part 2) and 41 together, so a page that two releases lengthen is raised once, by both.

- /privacy/ (release 38's picture in a link; 36's place record; 37's rating; 39's feed, groups, partners and books together), accounts on: screens 20.4 to 22.9 at 390 and 12.7 to 14.3 at 1440.
- /guide/ (every release's help): screens 104.4 to 104.7 at 390 and 82.1 to 82.5 at 1440 without accounts; 107.5 to 108.7 and 84.5 to 85.6 with them.
- /menu/you/ (38's Your picture row): words +3 and first-screen controls +1 at both sizes, in both builds (raised once already for release 38, above).
- /menu/compete/ (37's Rating and 39's Groups rows), accounts on: words 19 to 21 and controls 11 to 13 at 390; 18 to 20 and 10 to 12 at 1440.
- /menu/library/ (41's Collections row): words +1 at both sizes, in both builds; the header's Library panel at 1440: words 33 to 34 and controls 16 to 17, in both builds.
- The header's You panel at 1440 (39's Books together row), accounts on: words 23 to 25 and controls 14 to 15.
- Menu caps (check-menu-coverage): Library 16 to 17 links; all panels 41 to 42 without accounts and 49 to 52 with them (Rating, Groups, Books together and Collections); You's panel 10 to 11 with accounts on (Books together).
- New pages, ceilings from their first measure: /you/picture/, /rating/, /groups/, /you/friends/people/, /you/books/, /stats/#training-report, /collections/, /plays/ and a play's page.

Release 41a (help in place), measured against main on the same machine, so the raise is only what 41a adds:

- /guide/ (the new opening paragraphs each information sheet shows), accounts on: screens 108.7 to 110.2 at 390 and 85.6 to 86.8 at 1440. Without accounts it was raised in the release's own commit.
- A word list's About (now the shared information sheet, with More in the guide), in both builds: words 45 to 50 and first-screen controls 4 to 5 at both sizes; screens 0.3 to 0.5 at 390.
- An information sheet open (/games/), a new state: ceilings from its first measure, in both builds.

## Other answers of 14 November

- Release 29: only the text runs right to left; the interface stays left to right. Levels stay with the Latin, Cyrillic and Greek alphabets for now. Hebrew מין leaves he-1k. /challenges/ and /wordlists/ may grow by the four languages' rows.
- Poems and parables lose the read and type time line under the title, and the poem and parable lists show each row's typing time instead, as the lists of books, stories and speeches do (owner, 14 November, after a correction: the lists did not show it before).

## Accounts keep more, and fewer words about privacy (owner, 15 November 2026)

The owner: the site already keeps far less than most, so the rules may loosen where that gives people more, and an account may keep what a browser would otherwise lose. People want to use the features, not read about privacy.

Decided:

- The boards for releases 42 to 74: every recommendation is taken.
- Each profile joins the account on sign-in, with a switch to keep one on the device only.
- Feedback goes to the account: a signed-in person sees what they sent and any answer in the inbox; only the owner reads the messages, on the owner's desk. Signed out, the contact form works as now.
- The keys that delete a person's short links sync, so a link can be deleted from any device.
- No short link for a run of a person's own text: its words would be kept on the server for a year.
- One plain fact per screen, under twelve words, and only where a person must act or could lose something ("Kept on this device only."). The rest lives on the privacy page and in the guide.
- The privacy page is cut down, as a change of its own.
- Every information button opens a bottom sheet on the page: a short description, and a link to its section of the guide for more. Nobody has to leave the page to read help.
- The You button, in the tab bar and the header, shows your picture, or the first letter of your handle when you have none. Your picture also shows in the other places it belongs, not only on the Your picture row.
- Shares and the run page: the owner asked whether a shared run should show the handle and picture, and for more to do on a run someone opens (a duel, the ghost, a phrase). Decided below.

Decided after the agents' advice (owner, 15 November: "I'll take all of your recommendations"). Built as releases 41a to 41c (TODO.md), before release 42, with one design board for the three.

- Word lists sync. A list of words carries no copyright worth the name, and it is a few kilobytes.
- Highlights and notes sync, on a person's own texts too. They are the person's own words and small.
- A person's own texts sync up to a cap: 100,000 characters a text (some 40 pages) and 1,000,000 an account, kept by the server as well as the browser. Pasted passages and chapters follow the person; a text past the cap, such as a whole imported book, stays on its device, marked so, with Export for a backup. Private to the account, never shared through the server, deleted with the account; a notice about one, sent through the contact form, is answered by removing it. The owner's concerns were copyright and paying for space: the cap bounds both.
- The background picture a person uploads stays on its device, reversing the first advice: it is the largest thing an account would hold, and a stored picture is the one upload whose worst case is unlawful to hold at all.
- Keystroke replays sync for personal bests only, not the 50 newest, so an account holds a few hundred kilobytes of replays at most.
- Profiles stay as they are. They let several people share one browser (a family computer, a classroom) and are the only way to while accounts are off. They open no way to cheat: every board keeps one entry per account, from runs the server replays, so a profile cannot add an entry or change a score; the numbers a browser reports are labeled as unchecked, and Import could fake them with or without profiles. With accounts, an account is one person.
- The You button shows your picture, or your handle's first letter, or the plain icon. The You page has a head in both builds.
- Shares name you by default when you are signed in, handle and picture, with Share without my name on the share sheet; signed out, a share carries your picture if you chose one. The link preview stays the card drawn at build: one per person would need the paid plan.
- Friends see your picture always, not only while your public page is on (a change to A10).
- On a run someone opens: everyone can race it, watch it and follow; a duel and a phrase are for mutual friends only, as now, since children use the site.
- Feedback kept in the account is release 46, Messages kept on the site, which already designs it.
- Order: 41a Help in place, 41b Your picture and your name, 41c Accounts keep more, then release 42.

## Releases 41a to 41c (https://claude.ai/artifact/YRXxtfc9wAJqzbvbncw3RR)

Answered 15 November 2026: every recommendation ("Yeah get it all done").

- **41a.1, A.** The sheet's words are the opening paragraph of the guide section the button points to, written into the page at build. Where an opening is not a good summary, the guide's opening is rewritten.
- **41a.2, A.** More in the guide opens the guide at that section in the same tab; Back returns to the page.
- **41a.3, A.** The privacy page: the at-a-glance list, then each section folded under its heading; every fact and every link into the page stays.
- **41a.4, A.** One plain fact, under twelve words, only where a person must act or could lose something.
- **Calm after 41a part 2 (accounts off, measured on the branch).** The privacy page, folded under its headings, goes from 10.8 to 2.5 screens at 390 and 7.2 to 2 at 1440, and its folded headings bring first-screen controls from 8 to 9 at 390 and 14 to 16 at 1440; a shared run's page loses about half its words of interface, and its first screen holds up to 14 controls where it held 10, the footer's links having moved up. Raised, and lowered, by exactly what 41a part 2 measures. With accounts on: the privacy page goes from 25 to 3.3 screens at 390 and 15.5 to 2.6 at 1440, its first screen at 1440 from 20 to 21 controls; a run's page loses about half its words of interface.
- **41b.1, A.** The tab bar says You under your picture.
- **41b.2, A.** Share without my name is a switch on the share sheet, remembered.
- **41b.3, A.** On a friend's run, Duel on this text and Send a phrase are in the run page's More.
- **41b.4, A.** Without an account, the You page's head shows your picture, level and streak.
- **41c.1, A.** Keep on this device only is one switch per profile, on Account.
- **41c.2, A.** A text past the cap is marked On this device only, and nothing more.
- **41c.3, A.** A text that grows past the cap stops syncing, is marked so, and its copy in the account is deleted.
- Your own texts and word lists belong to the account as a whole, as they belong to the browser today, so every profile in the account sees them (the agents' choice, following the browser).

## Groups, and an inbox fix (owner, 15 November 2026)

- The owner invited his second account to a group and saw nothing in its inbox: an invitation, an ask to be study partners and an ask to type a book together waited on their own pages, and nothing told the friend asked. Each now leaves a notice in the inbox, with Open, shown only while the ask stands (the fix "Invitations and asks reach the inbox").
- Groups get things to do (the owner chose both of the agents' options): a group race (release 41e), and buttons on each group for what already works between friends, Duel, Type a book together and Invite (release 41d). The shared boss, release 69, comes after the group race.
- Group play should be easy to reach: the group race gets its own row in Compete's menu and panel, shown to anyone in a group (41e). Changing your picture should be easy to find: the picture in the You page's head opens the picture page, and Account gains a Your picture row (41b).


## Release 41b, as built (15 November 2026)

The owner's decisions above, built on `task/41b-picture-name`, with three requests of the owner's that came while it was built:

- **The picture is the way to change it.** The disc in the You page's head is a link to /you/picture/, named "Change your picture" for a screen reader, and Account has a Your picture row beside the handle. The Your picture row on You stays.
- **A run that names its typist says so.** The heading of /r/ reads "<handle> typed this", and the race's comparison names them (who was faster, on how many words, their cursor). "Someone typed this" is left for a run that names nobody. With accounts off, where /r/ shows no handle, the heading names nobody.
- **A run that stopped part-way offers only what it typed.** A run of a book page, or any text that is not a stream of words, shows, compares and offers Type this test only up to the word where its keystrokes end, cut as the replay already cut it. A words or timed test keeps its text, whose length is the test's. The link preview is unchanged.

How it was built, where the owner did not decide:

- The account's picture is the open profile's, sent when it changes, when another profile is opened, after a sync and after sign-in (`PUT /me/picture`, migration 0020). A friend sees it always; anyone else sees the public profile's picture, while that page is on, as release 38 had it (leaderboards included).
- Duel on this text is offered only for a run of a quote with a board of its own: the one kind of text a duel can type again exactly. The account service checks it.
- With Share without my name on, a run carries your picture alone, as a run shared signed out does. A picture with no handle beside it is not part of the link's canonical query, so a short link leaves it out (lib/og is unchanged, as the brief asked).
- The handle on /r/ links to /u/<handle> once the account service says the page is public; the question goes without a cookie, as the public page's own does.

## Calm raises for release 41c

Under the owner's rule of 15 November 2026: the privacy page and the guide say exactly what an account now keeps (word lists, your texts and their highlights, best replays, link keys, Profiles in your account). Measured against main (with 41b) on the same machine, accounts on: /privacy/ screens 23.8 to 24.8 at 390 and 14.7 to 15.4 at 1440; /guide/ screens 111 to 111.3 at 390. Accounts off needed no raise.

## Calm raises for release 41b

Under the owner's rule of 15 November 2026: this release's own approved content (the privacy page and the guide on what a shared run carries and where your picture shows), raised by exactly what it measures.

- Accounts off: /guide/ screens 104.7 to 105 at 390 and 82.5 to 82.7 at 1440 (measured before 41a); after 41a was merged, 106.2 to 106.5 at 390 and 83.7 to 83.9 at 1440, the same share on top of 41a's; /privacy/ screens 6.9 to 7.2 at 1440.
- Accounts on, measured against main on the same machine: /guide/ screens 110.2 to 111 at 390 and 86.8 to 87.5 at 1440; /privacy/ screens 22.9 to 23.8 at 390 and 14.3 to 14.7 at 1440 (41b adds 0.9 and 0.4; on that machine main itself measures 0.3 and 0.2 over the old ceilings, which this raise does not cover).

## Release 41d, the owner's look-round (15 November 2026)

Small fixes the owner asked for while using the live site, each decided. Built on task/41d-look-round.

1. **Leaderboards: Your entries goes into More.** The Your entries group, with Remove my entries and its sentence, is no longer on the page. Remove my entries is the one row of More, the three dots (Lucide ellipsis) right after the information button beside the board's name, in the site's dialog (a bottom sheet on a phone); signed in only, in the danger color, with the same confirmation, which opens once More has closed. The privacy page, the terms and the guide say it is under More (check-share-copy and check-leaderboards change with them).
2. **Shelves show covers.** A shelf's row for a book or a story shows its cover beside the title, from the same sheets as the Library's and the stories' lists. On a shelf that holds a cover, a row without one keeps the space empty, as the Library's rows do, so the titles stay in line; a shelf with no cover at all (The sea) is the plain list it was. The cover sits outside the row's main part, so the search, the sorts and Random read the same words.
3. **Learn: Start lessons, then Next lesson, and Training.** The lesson row (the Learn page's filled button, and the first row of the header's Learn panel) reads Start lessons until a lesson is passed, then Next lesson; the label sits alone on a full-width button or in a panel column at least 12rem wide, so it moves nothing. Training (/lessons/?view=training) is a row of the Lessons group, and on the Learn page a row after Lessons (navigation.js, pageRow). The menu cap rises by exactly that row: all panels 42 to 43 without accounts and 52 to 53 with them (check-menu-coverage G); Learn's panel holds 13, under its cap of 14.
4. **Dropdowns.** Every native select, written by a page or built by a script, shows its chosen value in full (field-sizing; a row lets it drop under its name, so on a phone it may take the row's width), ends in the site's chevron (Lucide chevron-down in the muted ink, where the browser lets a select's button be styled, appearance: base-select on the button only, so the list it opens is still the browser's own), is at least 44 px tall, and keeps the site's focus ring. The white list on a dark theme came from selects drawn with no fill of their own, which made the browser fall back to white; the options now carry the theme's paper and ink. Every dark theme already declares color-scheme: dark (src/_data/themes.js writes it into each theme's CSS), so scrollbars and form controls already followed it.
5. **"Power to the typists"** sits under the site's name from 768 px, never on a phone: the muted ink at 12 px (--fs-100), the floor, and the name and the line together are as tall as the mark, so the header keeps its height. It is hidden from screen readers, since the link's name is its aria-label.
6. **Groups: buttons for what already works.** In each group with a member who is your friend, Duel and Type a book together, beside Invite a friend for the group's maker. Each opens the group's friends in a sheet; Duel starts the duel People starts, and Type a book together then opens the list of every book of the library that Books together opens (the books you have typed in first; the owner, 15 November 2026) and sends the ask Books together sends. No new server route; the friends are read with GET /friends.
7. **Signed in from the first frame** (accounts on; the owner's request of 15 November 2026, later the same day). The You pages (Account, Inbox, Friends, People, Books together, Your public page, Passkeys and Groups) show their signed-in part from the first paint whenever this browser holds an unexpired session (html[data-signed-in], set before the first paint, now only for a session with a person in it that has not run out), and Sign in only once the account service says the session is gone. Account writes in the handle and the ways of signing in from the session cache before account.js has looked. The inbox opens with the notices it last showed, kept in this browser for the account signed in and deleted on sign-out, not pressable until the answer replaces them in one step; the privacy page says so.

### Calm raises for release 41d

Under the owner's rule of 15 November 2026, accounts off, each page raised to what it measures and no further:

- "Power to the typists" under the site name from 768 px adds its words to the header of every page at 1440: words of interface rise on the 80 pages it took over their ceilings (by 4 at most, by less where a page had room).
- A book page's typing view (/practice/?book=...), which keeps its footer: words 38 to 42 at 1440, for the same line.
- A shelf's covers: /shelves/mysteries/ screens 21.6 to 22.3 at 390.
- Training on Learn: /menu/learn/ words 19 to 20 and first-screen controls 12 to 13 at 390.
- A typing page shows its footer only after a run (the owner's scroll fix), so its pages measure lower; nothing was raised for it.
- Accounts on, the same, measured against main on the same machine: words at 1440 on the 92 pages the line took over; /menu/learn/ (Training) words 20 to 21 at 390 and first-screen controls 13 to 14 at 390 and 12 to 13 at 1440; a shelf's covers, screens 21.6 to 22.3 at 390 and 16 to 16.7 at 1440; /guide/ 87.5 to 87.7 at 1440 (41d's sentences on the leaderboards and the phone); /privacy/ 24.8 to 24.9 at 390 (41d's sentence on the leaderboards). Nothing was lowered.
- "N people online" stays in the footer (owner, 15 November 2026), so on the home page it shows once a run is over, with the footer.

## Release 44, Collections of every kind (https://claude.ai/artifact/Dzdzb9JNpQs1TGvGVRap4q)

Answered 15 November 2026: every recommendation of the board for releases 42 to 45. For 44, the board's two screens: a collection holds any library item in one list, typed in order; a shared link carries the entries and a generated name, and opening it shows Save and the list.

- **Q5, A.** Save keeps a copy that is yours to change, not one that follows the sharer's list, which would need a server. No account, in either build.
- Built without asking, from the board and the rules:
  - A collection is { id, name, createdAt, items: [{ kind, id }] }: schema 9, which moves every quote collection over unchanged (each quote of `ids` becomes { kind: "quote", id } in its place; its id, name and date stay). The kinds are those with Add to favorites, so that Add to collection can sit wherever Add to favorites is: a quote, a poem, an idiom and a parable. The board's sketch showed a book; a book has no Add to favorites, so it is not one of the kinds yet.
  - Add to collection: a button beside Add to favorites on a quote's results card, and a row under Favorite in the More of a poem's, an idiom's or a parable's page and of the reader. It opens one sheet of your collections, a row each with a check, and New collection with a name and Make in the same sheet, since a sheet never opens another.
  - The board's Play in order is written Type in order (plans/copy.md: a text is typed). Each results card then offers Next in the collection, and after the last, Back to the collection.
  - The link is /collections/shared/ (under Library, as the board drew it) with the entries in the query, not after the #, so every way to share carries them; the name is two words from the handles' lists, chosen by the collection's id, never the name you gave it. Up to 100 entries. The page loads no analytics and is not indexed. A text the site no longer has is left out, and the page says how many.

### Calm raises for release 44

To be measured on the first build and recorded here, under the owner's rule: /collections/shared/ and the Add to collection sheet (open-collect-sheet) are new, with ceilings from their first measure; a poem's More (open-item-more) gains its one row; /guide/ its line on collections and /privacy/ its line on a shared collection, in both builds, may rise by exactly what they measure.


## Release 43, Pinned (https://claude.ai/artifact/Dzdzb9JNpQs1TGvGVRap4q)

Answered 15 November 2026: every recommendation of the board for releases 42 to 45. For 43:

- **As drawn.** One row at the top of the mode sheet on a phone, the same row at the top of the mode bar's Options on a tablet or a computer; the full list under You, then Pinned, with Move up and Move down for the keyboard, and dragging too.
- **Q3, A.** Recent, the last five things started, is on for everyone, after the pins, marked with a dashed edge; Show recent and Clear recent are on the Pinned page.
- **Q4.** Pin is in the test bar's More menu, so the test screen gains nothing.
- Built without asking: Unpin beside Move up and Move down on the Pinned page; Pin on a game's start screen, on a leaderboard (accounts on) and in a list's Filters, the places outside the typing page where something starts; a pinned list never keeps its search, which is words a person typed; a preset's pin opens its test after putting back the preset's settings, as Apply and open did, so the board's line "Your saved settings stay as they are" is not used; a text kept for the lessons says Saved as lesson, so pin means one thing.

### Calm raises for release 43

To be measured on the first build and recorded here, under the owner's rule: /you/pinned/ and How pins work are new (ceilings from their first measure); Pin, one more control on the start screen of each game page (/practice/game/, /practice/race/, /practice/boss/, /practice/storm/), one more row in the test's More menu, one more row on /menu/you/ and in the header's You panel, one more control in a leaderboard's head (accounts on), and the guide's and the privacy page's new sentences may raise those by exactly what they measure. Settings' Presets group is one line now, so /settings/ should measure lower.

## Release 45, Shared test links (https://claude.ai/artifact/Dzdzb9JNpQs1TGvGVRap4q)

Answered 15 November 2026: every recommendation of the board for releases 42 to 45 (read from the board and recorded here while building 45). For 45:

- **As drawn.** Share this test sits under Share this run, its value "The setup only", with the line "A test of your own text or word list cannot be shared this way."; opening a test link sets the test up for one run and offers Pin.
- **Q6, A.** On opening, one line above the text that says what was shared and that your settings stay as they are, with Pin (the drawing: "A shared test: Time 30s, English, punctuation. Your own settings stay as they are."), rather than the test alone.
- Built without asking: Share this test is a row of the results card's More menu, right under Share (Share keeps its name, since a run is shared in one press there and gates pin it); it opens the site's share sheet, named Share this test, with one note, "The link holds the test's setup and nothing about you or this run." The line reads "A shared test. Your own settings stay as they are.": the setup is not repeated in it, since the test bar right above (the summary button on a phone) names the mode, the length and the word list, and the line must be in the first paint, before the page knows a word list's name. It stays with the results card so Pin is there after the run, and goes at the next test or at the first choice in the bar, when the address loses shared=1. The refusal is said when Share this test is pressed for a test of your own text or word list (the board's sentence, with what to do instead: "To share the run, use Share."), not shown beforehand; a link that names someone's own words anyway opens the visitor's usual test, and the line says why. Only a timed, word or quote test can be shared: zen, adaptive practice, Training and a quote from your favorites follow the person who types them. A link carries the setup the test bar writes and never the rules (the owner's decision of 1 November 2026: a link must not switch on somebody's assists), so each typist plays under their own test rules.

### Calm raises for release 45

To be measured on the first build and recorded here, under the owner's rule: a test link opened (/practice/?...&shared=1, its line and Pin) and Share this test's sheet are new (ceilings from their first measure); Share this test, one more row in the results card's More menu (results-more), and the guide's new paragraph in Sharing a run (/guide/) may raise those by exactly what they measure. Nothing else on the typing page changes for a visitor who has not opened a link.

## Release 42, What's new (https://claude.ai/artifact/Dzdzb9JNpQs1TGvGVRap4q)

Answered 15 November 2026: every recommendation of the board for releases 42 to 45. For 42:

- **Q1, A.** One Filter button, which opens a sheet of the labels and New, Better and Fixed, rather than a row of chips: one control, quieter. Built as the list pages' shared bar and sheet (partials/list-controls.njk), so the page also has the search and a sort, Newest first or Oldest first.
- **Q2, A.** No "New" mark on the footer's link.
- The labels are one list, src/_data/changeLabels.js, for the board (release 47) to share: Typing test, Lessons and training, Library, Your texts, Languages and layouts, Stats, Games, Compete, Friends, You and your profile, Settings, Look and sound, Accessibility, Sharing, and Help and contact. A label no entry of a build uses is not offered in that build (Compete and Friends, with accounts off).
- Built without asking: the entries for the visible fixes and the quiet redesign between the numbered releases have entries of their own, with no release number; an entry about accounts alone is left out of the build without them, and a line about accounts inside another entry likewise. Older entries speak in the past tense where a later release changed what they describe.

### Calm raises for release 42

To be measured on the first build and recorded here, under the owner's rule: /changelog/ and its Filters sheet are new (ceilings from their first measure); the footer's seventh link (every page's footer, and the phone menu's More), the guide's new line under Where to go next, and the site map's two new lines may raise those pages by exactly what they measure.

## Release 41e, a group race (15 November 2026)

The owner's answers of 15 November 2026, in chat, on the plan for the group race (TODO.md, section 00, 41e). Built on task/41e-group-race.

1. **The text.** 25 common words, as a duel: the account service picks a seed for engine/ranked.js on the duel's board (DUEL_BOARD), the same text for every member.
2. **Who sees which speed.** The others' speeds stay hidden from a member until they have typed it; everyone's show once the day is over. Before that a member sees only who has typed it, and the order of the rows says nothing either.
3. **One notice.** Each member gets one notice in the inbox, which updates itself: open until when, then your place so far, then ended. No second notice when the race ends.
4. **Where it starts.** The group's maker starts a race from the Group race page (/groups/race/, under Compete beside Groups) and from Start a race on each of their groups on Groups, beside Duel, Type a book together and Invite a friend (41d). On Groups it opens the race at once, as Duel does there.

Taken without asking, as defaults:

- A member who joins while a race is open may type it.
- The result shows speed only, with no accuracy.

How it was built, where the owner did not decide:

- One race open at a time in a group, and a race needs two members; starting one is one of the day's 20 sends. Only a run typed to the end counts, replayed by the account service as a duel's is (social/replay.ts, which the duel now shares). A race and its runs are deleted 30 days after it began, as a duel; closing the group deletes its races, and leaving it (or being removed or blocked out of it) deletes your runs in it.
- The Group race row is shown only to someone signed in who is in a group, from the first frame: html[data-in-group] is set before the first paint from what this browser last heard for that account (gt:in-group, written from GET /inbox/count, Groups and Group race, and forgotten on sign-out). The panels hold 54 links with accounts on (check-menu-coverage G), and a new visitor's show 53.
- The notice names whoever started the race even when the two are not friends, since the people in a group already see each other's handles.

### Calm raises for release 41e

Under the owner's rule, accounts on, measured against main (41d) on the same machine: /guide/ screens 111.3 to 111.4 at 390, and /privacy/ 24.9 to 25 at 390 and 15.4 to 15.5 at 1440, for 41e's sentence on a group race in each; /groups/race/, a new page, gets its ceilings from its first measure. With it, a correction to 41d's raises: the privacy page's words of interface at 1440, accounts on, rise 56 to 60 for "Power to the typists", which 41d's raise left out.

## Release 46, Messages kept on the site (https://claude.ai/artifact/4643o4uAaSAKhv3noQJfQr)

The tier 7 board (releases 46 to 50). The owner took every recommendation on 15 November 2026. Decided before the questions: the owner hears of each new message at once; a closed thread is kept 180 days, and a signed-out thread 180 days without a visit; a spam challenge from the start, beside the hidden field, the daily limits and the rate rule. From the plan and the site's rules: the email field goes; signed out, the browser keeps a private key and offers a private link; Messages is a row on You, after Inbox; deleting a thread asks you to type delete, as every delete does.

- 46.1 A: after Send, the contact page says Sent, gives the reference, and offers Open the message and Copy private link, at the one moment the link matters.
- 46.2 A: a thread holds six messages, the first and five more between the two; then it asks for a new message.
- 46.3 A: the reference is M- and four random digits, such as M-4821, so it tells nobody how many messages arrive.
- 46.4 A: the sender sees Sent, Answered and Closed; the desk says Open, Answered and Closed.
- 46.5 A: the desk is at /desk/, never linked, not in the sitemap, marked noindex; the service refuses everyone but the owner, so the address need not be secret.
- 46.6 A: the name field goes too; a review and a note keep The name to show.
- 46.7 A: the spam challenge is Cloudflare's invisible check (Turnstile), which most people never see, named on the privacy page.
- 46.8 A: the owner's alert mail holds the kind, the reference and a link to the desk, never the words.
- 46.9 A: five messages a day for each account and each browser.
- 46.10 A: the reviews page and the thanks wall read what the owner publishes when they open, and the build keeps a copy; a build that cannot reach the service carries on.

How it was built, where the board did not decide (16 November 2026, `task/46-messages`):

- The message keeps the form's own fields, by the names the form sends (src/assets/js/messages/fields.js), and the topic is the form's nine choices, so the desk filters by them.
- The owner is told of each answer in a thread too, the same way, since it is a new message to read. Alerts have their own allowance of 10 a day (`ALERT_DAILY_LIMIT`), apart from the 90 sign-in mails, so a flood of messages cannot stop sign-in; past it the messages are kept and only the alerts stop.
- An answer from the sender is one of the day's five. A closed thread takes no answer from either side.
- Deleting a thread, by the sender or on the desk, takes down what was published from it. A thread the sweep deletes after 180 days leaves its published review or note in place.
- A browser is counted for the five a day under the SHA-256 of a random number it keeps (`gt:browser`), for two days. Nothing about the browser is kept with a message.
- A reply puts one notice in a signed-in sender's inbox, which the next reply replaces; it needs no switch.
- Signed out, the desk offers the account service's own sign-in (Google and GitHub), since the live site may be built without accounts; signed in with another account, it gives that account's number, which is what `OWNER_ACCOUNT` holds.
- Until the owner confirms the new route, a message the service cannot take (it cannot be reached, is not deployed, or has no Turnstile secret yet) goes to the old form service, without a reference.

### Calm and menu raises for release 46

Under the owner's rule, by exactly what the release's own content measures. The menu caps (check-menu-coverage G), raised in the release's commit by the Messages row: all panels 43 to 44 without accounts and 54 to 55 with them; You's panel 11 to 12 with accounts on. New pages and a sheet, with ceilings from their first measure: /you/messages/, /desk/, and How messages are kept (open-messages-help). Pages whose ceilings the release raises, to be measured against main in each build and written here: /contact/ (the Sent state's words come only after Send; the form loses the name and email fields), /privacy/ (the Messages section), /guide/ (the contact paragraph), /menu/you/ (the Messages row), the header's You panel at 1440, /you/inbox/ with accounts on (the Replies line in its help), /reviews/ and /thanks-wall/.

## Release 47, The board (https://claude.ai/artifact/4643o4uAaSAKhv3noQJfQr)

The tier 7 board's questions for 47, read from the board on 16 November 2026 while building; the owner took every recommendation on 15 November 2026. Decided before the questions: the board lives under You, as Ideas and problems, linked from the contact page, the guide and the roadmap. From the plan: three boards, Ideas, Problems, and Things to type; labels shared with What's new; the owner's response at the top, then dated updates; no post shows its sender; Not planned always gives a reason; a Live post links to its What's new entry; a new box on the form, unticked: You may publish this on the board.

- 47.1 A: one line, search and Filters, with board, label, status and sort inside, as on every list page since the sweep.
- 47.2 A: New and Status in 47; Top comes with votes in 48, so no choice sorts by nothing.
- 47.3 A: the plan's Under review, Planned, Building, Live and Not planned.
- 47.4 A: a box on Report a problem, This is about security or privacy, and the owner can mark one on the desk too.
- 47.5 A: /board/ and /board/<number>/, so a post's link survives a new title.

How it was built, where the board did not decide (16 November 2026, `task/47-board`):

- The form's box is on the five topics that can become a post (a problem, an idea, test feedback, something to type, a game; 50.3 A), and reads "You may publish this on the board as I wrote it. A post never shows who sent it." The security box reads "This is about security or privacy. It is never published."; while it is ticked the board's box goes. The line under Send became "Your words are published only if you tick a box that says so.", since a post in the owner's words may come from any message.
- A post's number is never used again, so an old link never opens another post. A post in the sender's words goes when the sender deletes the message or the account; one in the owner's words stays, unlinked. The sweep leaves posts in place, as it does published reviews.
- The owner's mark cannot be taken off, and it takes down anything published from the message, on the board or the reviews page and thanks wall.
- Live needs its What's new entry, chosen from a list on the desk; Not planned needs a response, which is its reason. At most four labels. The post's page heads the summary "Summary", not the board's "The request", since a post of the owner's own answers no request.
- Status changes are dated lines among the updates, so the post and the sender's thread show every change ("Published as Word lists for Welsh: Planned.", then "Changes on the board").
- A post newer than the build has no page of its own until the next build: Pages answers its address with the nearest 404.html, /board/404.html, which reads the number from the address and asks the account service. Its status is 404 until the next build.
- When the latest cannot be loaded, /board/ says "This is the list as of <date>. The latest could not be loaded." (49.3 A's words), or "The board could not be loaded. Try again later." when the build has no copy.

### Calm and menu raises for release 47

Under the owner's rule, by exactly what the release's own content measures. The menu caps (check-menu-coverage G), raised in the release's commit by the Ideas and problems row: all panels 45 to 46 without accounts and 56 to 57 with them; You's panel 13 to 14 with accounts on (9 without, which it already allowed). New page and sheets, with ceilings from their first measure: /board/, the board's Filters (open-board-filters) and How the board works (open-board-help). Pages whose ceilings the release may raise, to be measured against main in each build and written here: /menu/you/ and the header's You panel (the row), /contact/ (the two boxes and the board's link), /privacy/ (the board's paragraph), /guide/ (the board's line), /you/messages/ (Published as, only in a thread), /desk/ (only for the owner), and 47's entry on What's new.

## Release 48, Votes, following and merging (https://claude.ai/artifact/4643o4uAaSAKhv3noQJfQr)

The tier 7 board's questions for 48, read from the board on 16 November 2026 while building; the owner took every recommendation on 15 November 2026. From the plan: one vote per account per post, from an account at least a day old; a vote can be taken back; counts only, never voters. A vote follows the post. The sender always hears. A merge combines votes and followers, each account once, and the old address leads to the new post. Signed out, Vote opens Sign in; with accounts off there is no Vote.

- 48.1 A: two buttons under the title, Vote (the primary) and Follow.
- 48.2 A: no figure until 10 votes.
- 48.3 A: the asks through the contact form keep the same rule, shown from 10.
- 48.4 A: the owner adds each message to its post on the desk; the count is worked out from them, and those senders hear of changes too.
- 48.5 A: a merge is final, after one plain confirm.
- 48.6 A: the inbox's new switch, Posts you follow, starts on.
- 48.7 A: votes close on a post that is Live or Not planned, and the count stays.

How it was built, where the board did not decide (16 November 2026, `task/48-votes`):

- Vote and Follow, and Most votes, are only in the build with accounts. The count line ("12 votes. Also asked for through the contact form by 10 people.", or "Asked for ..." alone when votes are under 10) is in both builds, since the asks need no account. A post under 10 votes has no count to sort by, so Most votes puts the posts with a count first and keeps the rest newest first.
- Signed out, the buttons give way to one link, Sign in to vote, to /you/account/. Pressing Vote again takes the vote back and leaves the follow as it is; Follow turns following off or on for that post alone. Votes closed hide Vote and keep Follow.
- A notice is one a post, which the newest change replaces: "Word lists for Welsh is now Building.", "... has an update.", or after a merge "Welsh language support is now part of Word lists for Welsh.", under Ideas and problems, with Open. It goes to followers whose switch is on, and always to the signed-in senders of the post's message and of its asks, each account once, never to the owner. An edit that keeps the status sends nothing.
- An ask is added on the desk's post page by the message's reference (M-4821), and can be removed there. A message asks for one post at most, is not also a post of its own, and goes when the message goes, so the count falls when a message is deleted or swept.
- A merge moves votes, followers and asks to the other post, each account once, makes the old post's message an ask of it so its sender keeps hearing, tells the old post's hearers, and deletes the old post. Its number answers `{ merged: <n> }`, and its page (or /board/404.html after the next build) leads there; a later merge carries earlier numbers along.
- With an older Worker, GET /board/<n>/me answers 404, so a post's page shows neither button; the inbox's switch shows only when the service sends it; the desk shows no counts, asks or Merge.

### Calm raises for release 48

Under the owner's rule, by exactly what the release's own content measures. No new page or sheet. Pages and sheets whose ceilings the release may raise, to be measured against main in each build and written here: How the board works (open-board-help, the Votes paragraph, accounts on), the board's Filters (open-board-filters, Most votes, accounts on), How the inbox works and /you/inbox/ (Posts you follow, accounts on), /privacy/ (the board's paragraph, both builds), /desk/ (only for the owner), and 48's entry on What's new.

## Release 49, A public roadmap (https://claude.ai/artifact/4643o4uAaSAKhv3noQJfQr)

The tier 7 board's questions for 49, read from the board on 16 November 2026 while building; the owner took every recommendation on 15 November 2026. From the plan: three groups, Planned, Building, and Live lately (the last 60 days), from board posts only; TODO.md stays private. Each item shows its title, labels, votes and any estimate, and opens its post. Live items link to What's new, which links back. The page asks the service when it opens; the build keeps the last copy and never fails for want of it. The /roadmap redirects go.

- 49.1 A: three short lists, one under another, which sit side by side on a tablet or computer: the same rows on every size, and no control.
- 49.2 A: the link sits on What's new, the board and the guide, not in the footer, so no page's word ceiling rises for it.
- 49.3 A: when the service cannot be reached, one quiet line: This is the list as of November 15, 2026. The latest could not be loaded.

How it was built, where the board did not decide (16 November 2026, `task/49-roadmap`):

- The roadmap reads the board's copy (`src/_data/boardPosts.js`) and asks GET /board, with no cookie, as the board does; `src/assets/js/board/roadmap.js` groups both alike. No Worker change.
- Planned and Building put the posts with a count of votes first (a count shows from 10), then the newest. Live lately is the newest live first, by the post's latest Live line, and its row says the day; a Live post with an entry in this build also links to it, "What's new: <title>", a 44 px link under its row.
- An empty group says so: Nothing is planned yet. Nothing is being built now. Nothing went live in the last 60 days. With no copy and no service, the page says "The roadmap could not be loaded. Try again later." Under the groups, one row, Every idea and problem, opens the board, as drawn.
- The links are a sentence on What's new's and the board's ledes (The roadmap shows what comes next.) and a line in the guide's Contact and suggestions; the privacy page names the roadmap beside the board's pages for the request without a cookie. No footer or menu cap changes.
- No rough estimate yet: 50 adds it.

### Calm raises for release 49

Under the owner's rule, by exactly what the release's own content measures. New page, with ceilings from its first measure: /roadmap/ (no sheet). Pages whose ceilings the release may raise, to be measured against main in each build and written here: /changelog/ (the lede's sentence and 49's entry), /board/ (the lede's sentence), /guide/ (the Roadmap line) and /privacy/ (the roadmap's name in the board's paragraph).

## Release 50, Similar posts while writing, and your priorities (https://claude.ai/artifact/4643o4uAaSAKhv3noQJfQr)

The tier 7 board's questions for 50, read from the board on 16 November 2026 while building; the owner took every recommendation on 15 November 2026. From the plan: up to five published posts show while someone writes; the owner's sort by votes, asks, age and size (small, medium, large); private notes stay on the desk; an estimate shows on the board and the roadmap only when the owner sets one. As drawn: opening a post from the form keeps the draft.

- 50.1 A: each similar post is a row that opens the post, and one Vote button, since a vote follows the post.
- 50.2 A: the matching happens in the browser, against the published posts, as the guide's answers are matched today, so nothing typed leaves before Send.
- 50.3 A: also Suggest a game and Give feedback on a test, which become ideas and problems.
- 50.4 A: the estimate's words are This month, or By the end of December (the quarter's last month), worked out each time the page opens.
- 50.5 A: when an estimate's time passes, it stops showing, and the desk marks the post for a new one.

How it was built, where the board did not decide (16 November 2026, `task/50-similar`):

- The contact page carries the build's copy of the published posts, cut to number, title, the first 300 characters of the summary and status (`similarIndex`, src/assets/js/board/fields.js), as JSON no post's words can break out of. The match counts the words of three letters or more shared with the title (twice) and the summary, a plural's last s aside, and shows the best five that score at least 2, under "These posts may already ask for it:". It looks at each topic's main field: what happened, the idea, the feedback, the game's name and how it plays, and the title or text of something to type. A post newer than the build is not matched until the next build.
- Vote shows only in the build with accounts, signed in, on a post whose votes are open; it uses release 48's route, so it follows the post, and pressing it again takes the vote back. Signed out, the row still opens the post, where Sign in to vote is.
- Opening a post from the box keeps the draft in sessionStorage for that tab, and the form takes it back once on return. It never leaves the browser, so the privacy page does not change.
- The estimate is stored as the month a post is expected by. The desk offers None, This month and By the end of this quarter; the public answer carries it only while its month is to come and the post is not Live or Not planned, and the post's page and the roadmap put it in words when they open ("Expected this month." or "Expected by the end of December."). The build draws none, so a copy never shows a stale one.
- The size and the notes live in their own table, which only the desk's routes read. The desk's Board sorts by newest, votes, asks, age (oldest first) and size (smallest first), each row saying its votes, asks, days and size, and "estimate passed" when it has.

### Calm raises for release 50

Under the owner's rule, by exactly what the release's own content measures. No new page or sheet. Pages whose ceilings the release may raise, to be measured against main in each build and written here: /contact/ (only while a box shows, which the calm gate does not open), /desk/ (only for the owner), and 50's entry on What's new.

## Calm raises for release 42 (16 November 2026)

Under the owner's rule: What's new joins the footer (owner, 15 November 2026), and its two words count among the words of interface on every page whose footer calm reads: the pages it took over their ceilings are raised to what they measure, in each build, and nothing else. /changelog/ and its Filters sheet get their ceilings from their first measure.

## Release 51, the typical typist (https://claude.ai/artifact/LVtmLJjQBWiPnoKDqzE6mR)

The tier 8 board (releases 51 to 56), answered 15 November 2026: every recommendation. Recorded here on 16 November 2026 from the board. Decided on the board: on a site text that 10 or more runs have typed, a ghost races at the middle speed of everyone who typed it; site texts only, never your own texts; no account. The ghost is the pace cursor at that speed. Nothing is sent when Count my visits is off, or Do Not Track or Global Privacy Control is on.

- **51.1, A.** One more choice in Pace cursor, beside Off and My personal best, so there is one cursor and one setting (not a separate switch that runs two cursors at once).
- **51.2, A.** On a text with fewer than 10 runs the choice stays in the list, so the list never moves, with one line that says why (not left out of the list).
- **51.3, A.** The ghost keeps the speed the page loaded with for the whole test (not the newest middle speed mid-race).
- **51.4, A.** When the test ends, the results card adds nothing.

How it was built, where the board did not decide:

- Pace cursor is a list in Settings, under While you type, which knows no text; so The typical typist is always in the list (51.2's "the list never moves"), and the line that says why is in the guide, behind the group's information button, as every setting's explanation is since the quiet redesign. On a text with fewer than 10 runs no ghost runs and the practice page shows nothing new.
- A build without accounts talks to no service, so the choice is only in the build with accounts (settings-copy.js, `accountsOnly` on a choice). A profile that chose it and opens a build without accounts gets no ghost.
- Site texts: the site's quotes, poems, parables and idioms, typed in their own mode, by a key of their kind and id (`q:`, `po:`, `pa:`, `id:`). A run counts toward a text only when it was typed from the text's start to its end with no modifiers; a run ended early, resumed partway, or flagged as too fast counts for nothing.
- The middle speed comes from the record's existing speed band (10 wpm wide), counted per text for all time in a table of its own (text_speeds, migration 0024 and made on first use); inside the middle band the runs are taken as spread evenly, so the speed is a whole wpm. The page asks once per text for each visit, without a cookie, so Repeat and Next race the same speed (51.3).

## Release 52, you are not alone (https://claude.ai/artifact/LVtmLJjQBWiPnoKDqzE6mR)

The same board, the same answers (15 November 2026). Decided on the board: after a personal best only, the results card adds one line, from a count of personal bests per UTC day. No line under 10. The record carries only the flag. No account.

- **52.1, A.** The wording: "[N] others set a personal best today." Short, with no "you".
- **52.2, A.** The number printed is the day's total less one, under the word "others", since your own flag is in the count once sent.
- **52.3, A.** The line shows only when the number printed is 10 or more, so no figure under 10 is ever shown.
- **52.4, A.** "Today" is the service's UTC day, as the plan has it.

How it was built, where the board did not decide:

- A personal best is what the card already calls one (New personal best). The record's flag is `p: 1` on a finished run, nothing else; the service adds it to the day's counter "pb" of site_totals. The record is now sent once the recorder has decided the best, a moment later in the same function than before.
- The card asks the service for the day's count only after a personal best, fresh and without a cookie, and takes one off only when this run's flag was sent (Count my visits on, no Do Not Track or Global Privacy Control); with the flag not sent, all of the count are others. The service gives no count under 10. The line is the card's plain meta line, like "Faster than N%", with no icon. Without an answer, or in a build without accounts, the card shows nothing new.

### Calm raises for releases 51 and 52

No new page, sheet or control: The typical typist is one more choice in an existing list (calm reads only a list's chosen value), the practice page shows nothing new, and the card's line shows only after a personal best with the service answering, which calm never meets. The guide's and the privacy page's new sentences (accounts on) may raise /guide/ and /privacy/ by exactly what they measure, to be measured on the first build and recorded here.

## Release 53, words everyone misses (https://claude.ai/artifact/LVtmLJjQBWiPnoKDqzE6mR)

The same board, the same answers (15 November 2026: every recommendation), recorded here on 16 November 2026 from the board. Decided on the board: each Monday the Worker builds a drill from the words people miss most, from the site's own word lists only, per language, through the word filter. A word counts only after 10 or more runs missed it. The Today line shows the hardest word of the day. No account.

- **53.1, A.** The drill is one row in Learn's list of drills (/drills/), so no new tab and no new page type (not only from the Today line).
- **53.2, A.** The Today line is plain text, with nothing new to press (not a row that opens the drill).
- **53.3, A.** The language is that of your current word list (not asked each time).
- **53.4, A.** A drill is 20 words; a language with fewer than 20 words past the line of 10 has no drill and no Today word, never padded with other words (not 10 or 40).
- **53.5, A.** Early in the day, when no word has reached 10 misses, the Today line keeps yesterday's hardest word until one does (not hidden).

How it was built, where the board did not decide:

- The record: the plan says the end-of-run record already reports a run's most-missed word; it did not (only the analytics did, to Umami), so the anonymous record of the site totals gains one optional field, `v`, on a finished timed or word test of one of the site's frequency lists ("en-1k", "de-10k"), with no modifiers and not resumed: the one word of the run's text with the most wrong keys (fixed or not), as the list writes it, and only a word of the list the run drew from. A drill, a quote, a book, Wikipedia, your own lists and the missed-words list name nothing.
- The service counts a word per UTC day and language (word_misses, migration 0025 and made on first use) only when it is in that language's list of the 1,000 commonest words as the ranked boards keep it (engine/ranked-words, the lists the Worker already holds), and the word filter in that language lets it through. So "the site's own lists" are, at the service, the 1k list of each of the 41 languages with one; a word of a longer list that is not in the 1k list is sent and not counted. Days are kept 15 days.
- "Each Monday the Worker builds a drill": the answer is worked out when asked, from the week before this one (Monday to Sunday, UTC), and cached five minutes, so this week's drill is the same all week without a scheduled job.
- The drill is the row "Words everyone misses" on /drills/, kind Words, in the build with accounts only (a build without accounts asks no service). It is hidden, and out of the list and its count, until the service answers with 20 words for the language of the person's word list; then its line names the language. Start opens /practice/?mode=words&words=20&drill=everyone-missed, which types the 20 words twice over in two orders, through the word filter once more. Opened by its address with no answer, the drill says the words did not load and types common words of the list instead.
- The Today line is a plain row at the end of the list on /today/ (Today left the home page for its own page on 14 November), so its coming moves nothing above it. Its label says which day the word is of: "Hardest word today", or "Hardest word yesterday" in the hours 53.5 keeps yesterday's.

### Calm raises for release 53

No new page, sheet or control that calm meets: the drill's row and the Today row show only when the account service answers, which calm never meets, and in a build without accounts they are not in the page. The guide's and the privacy page's new sentences (accounts on) may raise /guide/ and /privacy/ by exactly what they measure, to be measured on the first build and recorded here.

## Release 54, most improved (https://claude.ai/artifact/LVtmLJjQBWiPnoKDqzE6mR)

The same board, the same answers (15 November 2026: every recommendation), recorded here on 16 November 2026 from the board. Decided on the board: a weekly board that ranks gain over your own speed: the best replayed speed this week against your average of the four weeks before. Replayed ranked runs only. It needs an account. Players without enough runs are left off, and the guide says how the gain is measured.

- **54.1, A.** 5 runs in each period, so one lucky run cannot decide it (not 3 or 10). This settles the plan's open decision.
- **54.2, A.** The gain is ranked and shown in percent, "+12%", which is fair across speeds, so a beginner can win (not "+N wpm").
- **54.3, A.** The board is a row in the Compete list beside Ranked runs (not a chip on the ranked board).
- **54.4, A.** A player who is not listed yet is told what is missing, with the counts for both periods (not shown only the board).
- **54.5, A.** The top 20 and your own row (not everyone).

How it was built, where the board did not decide:

- Which runs: a gain compares one board's runs, since a 15-second run and a 10-minute one, or English and Polish, are not the same speed; so the page has a board for each ranked run in each language, chosen in a Filters sheet of the test and the language, as the leaderboards' (release 31). Only the windowed tests count: timed, word, quote, punctuation and code runs, whose text is new on every run. The Daily, the Weekly challenge and the text of the year are left out, since typing the same text all day, week or year again would measure memory, and so is a quote's own board. The page opens on the 60-second test, in the language the leaderboards remember.
- The runs: the boards keep only a person's best in each window, and an average needs every run, so the service now keeps each run it accepts on a windowed test (lb_runs, migration 0030, also made on first use): the board, the ISO week its ticket was issued in, its own replayed speed and the time, best or not, while its week is this week or one of the four before. Remove my entries deletes them, the account's deletion cascades, and the hourly sweep deletes older ones. Nothing is back-filled: the first gains show once people have 5 runs in the four weeks before and 5 in the week.
- "Only people on the boards": a run is kept only after its typist pressed Submit, and a person is listed only while they hold an entry on that board for all time. The list shows handles, places and gains, never a speed; the people you blocked are hidden for you, and places stay the board's, as on the leaderboards.
- The gain is a whole percent; a gain under 1% (a best no higher than the average, or barely) is not listed. Ties go to the faster best, then the handle. Your own row: Place (when listed), Gain ("None yet" when under 1%), Best this week and Average of the four weeks before, in your speed unit; short of runs, the line "You are not on this board yet. You need 5 ranked runs this week and 5 in the four weeks before." with "Runs this week" and "Runs in the four weeks before", each as "N of 5", and Start a ranked run of the board on screen. Signed out, the board shows with one line: "Your own gain needs an account."
- A week is the boards' week, from Monday 00:00 UTC; the board shows only this week, with "Resets in" by the service's clock, as the leaderboards do. Closed weeks are not shown: a past week's board would need its own four weeks before, a run kept nine weeks instead of five.
- An account service from before release 54 answers 404 for the board: the page says "Most improved is not ready yet. Try again later." and shows nothing else, Filters included. The build without accounts has no page, no row and no word of it.

### Calm raises for release 54

New: /most-improved/ and its Filters sheet (open-improved-filters), with ceilings from their first measure. Raised by exactly what the release adds, to be measured on the first build and recorded here: /menu/compete/ and the header's Compete panel at 1440 by the Most improved row (accounts on; menu cap 57 to 58 in menu-coverage), /guide/ by its Most improved section, /privacy/ by its paragraph and sentence, and 54's entry on What's new.

## Release 55, weekly leagues (https://claude.ai/artifact/LVtmLJjQBWiPnoKDqzE6mR)

The same tier 8 board, the same answers (15 November 2026: every recommendation; no comment on the board says otherwise), read again and recorded here on 16 November 2026 while building. Three drawings: joining, the league page as three groups (A), and as one list with two lines (B).

- **Decided on the board.** Each Monday the hourly job places you on a board of about 30 typists near your speed, from the last week's ranked players. Scores come from replayed ranked runs. Leagues use the seasons' tiers as their levels. Generated handles only. Off until you join, and off again in one step. Strangers can send nothing.
- **55.1, A.** The top 5 move up and the bottom 5 move down, about one in six each way. Nobody moves up from the top league or down from the lowest (not 3 and 3, or 10 and 10).
- **55.2, A.** The board is three plain groups, Moves up, Stays and Moves down, a list each, which reads aloud better (not one list with a line before the moves up and after the moves down).
- **55.3, A.** A move is told in one line at the top of the league page (not also a notice in the inbox).
- **55.4, A.** A week with no ranked run: you are not listed and you keep your league (not moved down).
- **55.5, A.** A group of fewer than 10 joins the nearest group by speed, so no board has fewer than 10 handles (not an empty board that week).

### Release 55, as built (16 November 2026, `task/55-leagues`)

Where the board left it open, built without asking:

- **One page.** Weekly leagues is a row under Compete, after Most improved and before Rating, opening /leagues/, built only with accounts. Before you join, the page says what the leagues are, with the drawing's note on what others see, and Join weekly leagues (signed out: "Weekly leagues need an account."). The drawing's Off row beside the button is left out, since the button says the same. A member sees "<Tier> league", "This week" and "Resets in", the move line, the three groups and Leave weekly leagues, one press with no question, as "off again in one step" asks. Leaving deletes the member's league, move and places; joining again starts in Bronze.
- **The levels.** The rating's five tiers by name (engine/rating.js, TIERS), as leagues. Everyone starts in Bronze, not in their rating's tier: a tier on a board others see would show a rating its owner may have kept private (release 37's switch).
- **The score.** A week's score is the best ranked run of the week as the Worker replayed it, read from the runs Most improved keeps (lb_runs, release 54): the windowed tests (timed, word, quote, punctuation and code runs), in any test and language. The Daily, the Weekly challenge and the text of the year are left out for the same reason as on Most improved. Nothing new is recorded from POST /lb/submit, and Remove my entries, which deletes those runs, takes the week's score with it.
- **"From the last week's ranked players".** Early each Monday (the first hourly sweep of a Monday, UTC), the Worker places every member with a ranked run in the week before, by the average speed of that week's runs. A member with no run that week has no board for the week and keeps their league; the page says "You have no board this week." with Start a ranked run. A Worker first deployed later in a week places nobody until the next Monday, so "each Monday" stays true.
- **Cutting the boards.** Each league's placed members, sorted by speed, are cut into round(n / 30) boards (at least one), as even as they can be. Then, while any board has fewer than 10 and another is left, the smallest joins the board whose middle speed is nearest, whichever league that is (55.5 A); each member keeps their own league, so a board can hold two leagues, and the moves go by each member's own. With fewer than 10 members placed in all, there is no board that week.
- **Moving on a smaller list.** Only members with a run in the week are listed and can move (55.4 A). With 25 or more listed, 5 up and 5 down as decided; with fewer, one in six each way, rounded up (12 listed: 2 and 2), and nobody alone on a board moves. Ties go to the earlier best, then the handle.
- **What a row shows.** Place, handle ("You" for your own, marked), and the best speed of the week in the reader's unit: the drawing's "[N] wpm". Never the speed a member was placed by, nor anyone's league. The people you blocked are hidden for you, and places stay the board's. A row has nothing to press, and no route sends anything to a member: a board is only read.
- **The move line (55.3 A).** "Last week you moved up from Bronze." or "...moved down from Gold.", for the week after the move.
- **An older account service.** GET /leagues answers 404: the page says "Weekly leagues are not ready yet. Try again later." and shows nothing else. The build without accounts has no page, row or word of it.

### Calm for release 55

New: /leagues/ (accounts on), with ceilings from its first measure; calm meets it signed out, with the intro and "Weekly leagues need an account." when the service answers, or the line that the leagues could not be reached. No sheet. Raised by exactly what the release adds, to be measured on the first build and recorded here: /menu/compete/ and the header's Compete panel at 1440 by the Weekly leagues row (accounts on; menu cap 58 to 59 in menu-coverage, which release 60's Rival row also raises by one), /guide/ by its Weekly leagues section, /privacy/ by its paragraph and sentence, and 55's entry on What's new.

## Release 56, a daily result to share (https://claude.ai/artifact/LVtmLJjQBWiPnoKDqzE6mR)

The same board, the same answers (15 November 2026: every recommendation), recorded here on 16 November 2026 from the board. Decided on the board: a short daily test, the same for everyone; the result is a picture of speed, accuracy and one block for each word, drawn, not typed. No handle, no words, no color emoji. It reuses the share image code. Share copies the picture and a link to today's test. No account.

- **56.1, A.** One daily thing: the existing daily ranked run, the Daily, with a new picture (not a separate daily test beside it). This settles the plan's open decision.
- **56.2, A.** One Share button that uses the device's own share with the picture and the link, and where the device has none, a sheet (not always the sheet).
- **56.3, A.** A block is missed when the word was wrong as you moved on (not any error while typing it, even one fixed).
- **56.4, A.** Square, which fits any post (not wide, the link preview's shape).
- **56.5, A.** The date is on the picture, "November 15, 2026" (not left off).

How it was built, where the board did not decide:

- 56.1 and "No account" pull two ways: the picture needs no account and nothing of it is sent, but the Daily it is drawn for is a ranked run, which needs an account and a ticket from the service. So the picture is on the card of a finished Daily, in any of its languages, and shows only in the build with accounts, signed in. The plan's "daily text from the daily picks" gave way to the Daily's own text with 56.1.
- The picture is drawn in the browser on a canvas (share/daily-picture.js), in the share cards' colors and their Inter (lib/og/theme.js and the faces in assets/fonts/og, as share/local-card.js uses them), rather than through the card's satori tree: it is shapes and eight lines of text, and the canvas needs nothing more to load. It holds the title "GuerillaType daily run", the Daily's UTC day (with its language when it is not English), "Speed" and the speed in the person's unit, "Accuracy" and the accuracy (never 100% unless it was), one block a word (up to 10 a row), "Filled: a clean word. Hollow: a missed word.", and guerillatype.com. The board's drawing had the same parts.
- The day is the one whose text was typed, found from the ticket's seed, so a Daily begun before midnight UTC and ended after it keeps its day.
- Missed (56.3): a letter of the word still wrong when the run ended, or skipped; a mistake put right leaves it clean.
- The card shows the picture under the ranked block, at most 20rem across, with words for a screen reader ("Your daily run, November 15, 2026: 61 wpm, 97% accuracy, 47 of 50 words clean."), and adds Share to the card's buttons, named "Share the daily picture" for a screen reader since the card's More has a Share of its own for the run. The link is today's Daily in its language, /practice/?ranked=daily or daily-<lang>, with nothing else.
- The sheet (56.2's fallback) is the site's dialog with a short line, "The picture shows your speed, your accuracy and the blocks. It has no name and none of the words.", and three rows: Copy picture and link, Save picture, Copy link only, each saying what happened.

### Calm for release 56

No new page. The picture, Share and the sheet are on the card of a finished Daily, which needs an account and a ticket from the service, and calm types signed out without the service, so it cannot reach them and no calm state is added (a state calm cannot reach would fail it). The gate daily-result opens the same picture, Share and sheet on a stand-in card in a browser instead. The guide's and the privacy page's new sentences (accounts on) may raise /guide/ and /privacy/ by exactly what they measure, to be measured on the first build and recorded here.

## Calm raises for release 43 (16 November 2026)

Under the owner's rule, raised to what 43's own content measures and nothing else: the Pinned row under You (the You page and the header's You panel, one row), Pin on the four game pages (one control each in the first screen; the board put Pin in the test's More, and the games have no More, so their Pin sits in the game's bar), the guide's paragraph on pins, and 43's entry on What's new. /you/pinned/ and its help sheet get their ceilings from their first measure.

## Releases 57 and 58 (https://claude.ai/artifact/P1TkkwQqTA7wdqy6Q6pEMU)

The board for tier 9, releases 57 to 62 (TODO.md, section 00). Answered 15 November 2026: every recommendation. For 57 and 58, as the board drew and asked them:

### 57, Suggest to a friend

- **Decided on the board.** Suggest sits in two places only: a row on an item's own page ("Suggest to a friend") and a friend's sheet ("Suggest something"). A book, quote, poem, collection, theme or test from the site can be sent, only to a mutual friend, and only when that friend has turned on "Suggestions from friends", off to begin with, on the Inbox page. Mute and Block apply. A notice holds an item and nothing else. The sheet shows how many suggestions are left today.
- **57.1, A.** One daily cap in all, 5, counted on the server.
- **57.2, A.** A friend whose switch is off is listed but greyed, "Not taking suggestions".
- **57.3, A.** A notice stays 30 days, then goes.
- **57.4, A.** "Suggest something" in a friend's sheet opens the Library with a bar, "Choosing for <handle>", and a press on a book sends it.
- **57.5, A.** After sending, the sheet closes and the page says "Sent to <handle>."

### 58, Handicap duels

- **Decided on the board.** A handicap switch on the new-duel page, off by default, and a plain duel is unchanged. Both players must accept. The server records each player's average from their last 30 counted runs when the duel is made. The winner beats their own average by the larger share, and the result says so in one line, with each player's share.
- **58.1, B.** The result is the line alone, with a Details row for the speeds.
- **58.2, A.** The other player sees your average only if you accept.
- **58.3, A.** If the invitee declines, the duel ends.
- **58.4, A.** A player whose average the server could not replay: the duel still runs, and the result says "<handle>'s average is from runs I could not replay".
- **58.5.** Shares within 0.5 points are a draw, and the line says "Both of you beat your averages by about the same share."

### Release 57, as built (16 November 2026, `task/57-58`)

Where the board left it open, built without asking:

- **The item's own page, one place each.** A book: its details, beside Share. A poem: its More. A quote, which has no page of its own: its More in the reader. A collection: read as one of the library's shelves, since a person's own quote collection carries a name they typed; in the shelf's Filters, beside Pin this list. A theme: Settings, under Look, "Suggest this theme to a friend", for the theme in use. A test: the test's More, beside Pin, for a timed or a words test of one of the site's 1,000-word lists. Every row shows only signed in.
- **Mute.** The site has no Mute yet; Block applies, as for every notice, and the site's words name Block only.
- **Dismiss.** A suggestion has Open and the inbox's Delete, as every notice has, rather than a Dismiss button of its own; a theme has Use it, which puts the theme on, since a theme has no page.
- **What a notice holds.** The item's kind and the site's own id, or a test's mode, length and list, rebuilt by the account service (social/suggest-item.js). The service checks an id's shape and a test's list; the Inbox page names an item by the site's own title, and shows "something this site no longer has", with no Open, for an id it cannot find, so no words of the sender's ever show.
- **The cap.** Five a day, each also one of the day's 20 sends. The same item to the same friend again replaces the notice still in their inbox.
- **An older account service.** The sheet says suggestions are not ready; the Inbox page shows the switch only once the service answers with it.
- **Calm.** The sheet and the Library's bar show only signed in, and the calm gate measures signed out, so no state of the gate reaches them. With accounts on, the privacy page, the guide, the Inbox page's help and 57's entry on What's new may rise by exactly what their new sentences measure.

### Release 58, as built (16 November 2026, `task/57-58`)

Where the board left it open, built without asking:

- **The new-duel page.** The site had none: Duel in a friend's sheet started a duel at once. It now opens a small sheet, once the friend's sheet has closed, with the friend, the Handicap switch (off) and Send duel; the switch's sentence is the board's. Duel on a group and Duel on this text stay plain duels, so the switch has one home.
- **"Counted runs".** The server keeps no list of a person's runs, so its average is of the last 30 runs it replayed itself: leaderboard entries (one run kept on several boards' windows counts once), duel runs and group race runs, and only when there are at least 5. Without them, the browser's own average of its last 30 runs (the one Settings' Recent average reads) is used and marked as not replayed, which the result says (58.4). A handicap duel with neither is refused, and the page says to type a few tests first.
- **When an average is seen (58.2).** Each sees their own; the other's shows only once both have typed it, which needs the handicap accepted. The invitation shows the invitee their own average before they answer.
- **Declined (58.3).** The duel ends at once; the ask leaves the inbox, and the one who asked gets a notice, "<handle> declined your handicap duel.", and nothing more.
- **The words.** The line is "You beat your average by 12%, and SteadyHeron208 beat theirs by 7%. You won.", with "were 3% under" for a share below the average. A draw where either share is below zero says "Both of you ended about the same share from your averages.", since the board's draw line says both beat theirs.
- **Details (58.1, B).** A folded Details under the line on the duel's page holds each speed and its average. The inbox's result is the line alone.
- **An older account service.** The sheet asks GET /duels/average before it shows the switch; without an answer, it offers a plain duel only.
- **Calm.** The new-duel sheet and the invitation show only signed in, out of the calm gate's reach. With accounts on, the privacy page, the guide, the Inbox page's help and 58's entry on What's new may rise by exactly what their new sentences measure.

## Release 59, a crowd of ghosts (https://claude.ai/artifact/P1TkkwQqTA7wdqy6Q6pEMU)

The same tier 9 board, the same answers (15 November 2026: every recommendation), recorded here on 16 November 2026 from the board. Decided on the board: ghosts appear only on the daily ranked text, drawn from runs already sent to its board, whose replays are public. No handle, no count and no name is shown. They are faint, thin cursors, and the text and your own cursor keep their look. One Settings switch hides them. With no earlier runs today, there is nothing to show and no line about it.

- **59.1, A.** Four ghosts (not eight, and not a number chosen in Settings).
- **59.2, A.** The runs nearest in speed to yours, within about 15%, the same ones for the whole run (not a spread from slow to fast).
- **59.3, A.** The switch is in Settings, beside the pace cursor, and nowhere else (not also in the test's Options): "Ghosts on the daily text".
- **59.4, A.** The line under the text is kept: "Faint cursors are earlier runs from today. They have no names." It goes after a person's first run with ghosts.
- **59.5.** With reduced motion, ghosts step a word at a time instead of gliding (decided).

How it was built, where the board did not decide:

- **No account.** TODO.md, tier 9, says all but 59 need an account, and the ranked Daily needs one (and a build with accounts). So the daily text is also an ordinary run: /practice/?mode=words&words=50&lang=en-1k&daily=1 (daily=<board> for a language's daily board) types the very words the day's daily board has, built in the browser from the UTC date by engine/ranked.js, in both builds. It is a row, Daily text, on the Today page, in both builds; and the ranked Daily's "Ordinary test", shown signed out or in a build without accounts, opens the same day's words in its language. It is typed with the person's own settings and sets no personal best: one fixed text typed all day is a rehearsed run. A choice in the test bar leaves it, with the address. The crowd comes on the ranked Daily and on this ordinary run alike, and racing it needs no account (the plan's "No account to watch").
- **Where the runs come from.** Only from the board, as decided (a first build that also raced the typist's own runs from this browser was taken back on 16 November 2026, to keep to the answer): in the build with accounts, today's daily board is read without a cookie through the route the leaderboards already have (GET /lb/<board>?period=<day>), of each entry only its speed and its replay's address are kept, the handle is dropped as the answer is read, and only the chosen replays, at most four, are fetched (GET /lb/<board>/proof/...). Only runs that reached the end of the text race. With no answer from the service there is no crowd and no line, and the test runs as ever; a build without accounts has no crowd, no switch and no line, and asks nothing. check-social and check-sync-e2e allow the two cookie-less reads. No Worker change and no migration.
- **"Near your speed".** The average of your last ten word tests, as Recent average reads it; with none yet, the middle of the runs stands in.
- **The ghosts.** Each run is played once through the real engine, headless (share/replay.js), for when its typist first reached each place; a 1 px cursor, fainter than the pace cursor, then stands at the furthest place reached at the run's own time, held by Pause like the pace cursor. Hidden from screen readers, with no text. They show beside any pace cursor; The typical typist (release 51) is not one of them, since the line says the cursors are earlier runs from today, and a middle speed is not one.
- **The switch and the line.** Both are in the build with accounts only, since a build without it has no board for the ghosts to come from (settings-copy.js, `accountsOnly`). The line sits under the text (#tt-crowd-note), when the ghosts first move; once this browser has finished a run with them (a mark in localStorage, tt:crowd-seen), it does not show again. It hides behind the results card, as the font notice does.
- **Privacy.** With accounts on, the privacy page and the guide's privacy line name the read of today's daily board; nothing about the person or the run is sent, and the choice of runs is made in the browser. The build without accounts asks nothing.

### Calm for release 59

No new page and no sheet, so no calm state is added: the ghosts and the line show only on the daily text, which the calm gate does not open. /today/ gains one row and the guide a sentence on the daily text, in both builds; Settings gains one switch under While you type, the guide a paragraph on it and a sentence on the ghosts, and the privacy page a sentence, accounts on; and 59's entry on What's new, in both builds. Under the owner's rule, /today/, /guide/ and /changelog/ (both builds), and /settings/ (and Settings over the page) and /privacy/ (accounts on) may rise by exactly what these measure, to be measured on the first build and recorded here.

## Release 60, a rival (https://claude.ai/artifact/P1TkkwQqTA7wdqy6Q6pEMU)

The same board, read again on 16 November 2026 while building; answered 15 November 2026 with every recommendation, as above. Four drawings: the opt-in, the rival line on Compete (A) and on Type's Today line (B), and the rival opened.

- **Decided on the board.** Both of you turn it on, in Rival under You (off to begin with, off again in one step). The Worker pairs two typists in the same speed band. Each sees the other's generated handle, a weekly speed and whether they practiced today. Nothing can be sent between rivals: no messages, reactions or duels. Either of you ends the pairing at once, with no word to the other beyond that it ended.
- **60.1, A.** The rival line sits on Compete, as one row in its own group, "Your rival"; Type stays as quiet as it is.
- **60.2, A.** A pairing lasts until either of you ends it, with a new rival found if your speed leaves the band.
- **60.3, A.** No shortcut to friendship on the rival page: the contest stays anonymous.
- **60.4.** The rival page shows, as drawn, practiced today, their speed this week, the change since last week, and your own speed. Nothing more.
- **60.5.** With no rival to give, the row says "No rival yet. I look again on Monday." (decided).

### Release 60, as built (16 November 2026, `task/60-rival`)

Where the board left it open, built without asking:

- **One page.** Rival under You is /you/rival/: the rival, when there is one, with End pairing ("It ends now for both of you.", as drawn), then the switch, Find me a rival, with the drawing's sentence. Compete's row opens the same page. With accounts on, You's panel holds 15 links and the panels 58, by exactly this row.
- **Compete's row.** Drawn by the browser after the list, signed in and only with a rival: the rival's handle and "Practiced today" or "Not yet today". It is not a menu link, so Compete's panel is unchanged and the row never shows to someone without a rival.
- **The band.** Within a tenth of the faster speed, or 5 wpm, whichever is wider (social/rival.js), so a slow and a fast typist each have a fair band. Two speeds that part beyond it end the pairing at the next weekly pairing.
- **The speed.** "Ranked runs for speed": the average of the ranked runs the Worker replayed and accepted in the last four weeks, counted from POST /lb/submit only while the switch is on, and at least three of them. The leaderboards keep only each window's best, which would make "speed this week" a best. Their speed this week and the change since last week come from the same counts; a week with no ranked run reads "No ranked runs yet", and a change without both weeks "Not known yet".
- **Practiced today.** As for a study partner: the other's device sends the day it typed, in its own date, only while it has a rival, and the page compares it with this device's date.
- **Once a week.** The first hourly sweep of each UTC week, early on Monday, claims the week and pairs; nothing pairs in between, so a new switch waits for Monday, as 60.5 says.
- **Anonymous.** Nobody is paired with someone either of them follows or blocked, or with the rival they just had. The page shows no picture and no link. Two rivals who come to follow each other are friends, and stay rivals.
- **Ending.** End pairing and the switch turned off both end it at once for both; the other's page says "The pairing ended. I look again on Monday." until the next weekly pairing. Block deletes it, and neither is told.
- **Too few runs.** With the switch on and fewer than three ranked runs, the line is "No rival yet. Type a few ranked runs, so I know your speed, and I look again on Monday."
- **An older account service.** GET /rival answers 404: the page says "Rivals are not ready yet. Try again later." and shows no switch, and Compete shows no row.
- **Calm.** The page's signed-in part and Compete's row show only signed in, out of the calm gate's reach; /you/rival/ gets its ceilings from its first measure. With accounts on, the privacy page, the guide, You's panel (one row) and 60's entry on What's new may rise by exactly what their new content measures.

## Release 61, people like you (https://claude.ai/artifact/P1TkkwQqTA7wdqy6Q6pEMU)

The tier 9 board, read again on 16 November 2026 while building; answered 15 November 2026 with every recommendation, as above. Four drawings: the row in Stats (A), the page (A), the chart inline in Stats (B), and a group under 10.

- **Decided on the board.** First finish release 19's totals worked out from synced profiles. The Worker groups account holders by their speed in their first week and keeps each group's middle speed at each later week. A group under 10 is left out, and nothing in the chart points to a person.
- **61.1, A.** A row in Stats that opens its own page: Stats stays short, and the chart has room (not the chart inline under the speed row).
- **61.2, A.** A group is 10 wpm wide, for example 30 to 39, so groups reach 10 people sooner (not 5 wpm).
- **61.3, A.** Your own line is dashed, on by default, and shown to you alone (not off until you turn on Show my line).
- **61.4, A.** Someone without an account can open the page and pick Started at by hand (not asked to make an account first).
- **61.5.** A group under 10: the page says so in plain words, as drawn, and offers no other chart (decided). The chart's own text is 12 px or more, and the two lines differ by weight and dash, not by color alone.

### Release 61, as built (16 November 2026, `task/61-people-like-you`)

Where the board left it open, built without asking:

- **Release 19's totals.** Its unfinished part was "totals worked out from synced profiles (achievements held, books finished, hardest pairs)". The account service never reads a synced profile (the copies are merged in the browser, and the merge rule lives in one place), so a signed-in browser works a profile's facts out and sends them after a sync, and the service keeps them only for a profile its account syncs (PUT /totals/profile/:id). The facts are the speed of each of the profile's first five weeks, the achievements it holds, the library books read to their end and its five hardest letter pairs: no name, no date, nothing typed (engine/profile-totals.js, shared with the Worker). Challenge counts, release 19's other unfinished part, are not from synced profiles and stay for later.
- **Books finished** are books read to their end, the read mark (engine/reading.js), as the friends feed counts a book finished: what a profile records without the library's paragraph counts. The totals page says "Books read to the end most".
- **Hardest pairs** are a profile's five letter pairs with the highest recent error rate, of 20 presses or more (the adaptive model's record); a pair counts once for each person who has it among their five.
- **Count my visits.** The facts follow the anonymous end-of-run record: nothing is sent with Count my visits off, Do Not Track or Global Privacy Control, and such a browser deletes what it sent at its next sync. A profile's facts also go when it leaves the account, and with the account.
- **A day behind.** The service works its answer out once a UTC day, at the first hourly sweep, and gives the same to everyone all day (GET /totals/profiles), as the stats plan asks for anything that could show a pattern. A person is an account: two profiles of one account in a group are one person toward the 10. A week fewer than 10 of a group reached is not drawn either.
- **The first five weeks.** "Their first month" is five weeks counted from the first run, as drawn; a week is the average speed of its runs, as Stats' average speed counts them, and a week not over yet is not sent. When a profile no longer keeps the runs of its first weeks (it keeps its latest thousand, and fewer on a full device), nothing is sent for them rather than a guess.
- **The page.** A report in Stats, People like you, last under Speed and progress, as the other reports open one level down; only in the build with accounts, since its groups come from the account service. Its row shows your own starting band. It asks the service only once the report is opened, without a cookie. Started at lists every band from 0 to 9 wpm to 150 wpm and faster, so the list never moves, and opens on your own; a band without a group gets 61.5's words. Show my line is remembered in this browser only. Bands and speeds are in the person's unit.
- **The site totals page** ends with three lists, each hidden until it has a row: the achievements held most, the books read to the end most and the hardest letter pairs, the first ten of each, from 10 people or more.
- **An older account service.** GET /totals/profiles answers 404: the report says "People like you is not ready yet. Try again later.", and the site totals page shows none of the three lists.
- **Calm.** The report's lines and two rows are measured signed out without the service: /stats/#people-like-you (accounts on) gets its ceilings from its first measure. With accounts on, /stats/ gains one row, and the guide, the privacy page and 61's entry on What's new may rise by exactly what their new content measures. The totals page's lists show only with the service answering, which calm never meets.

## Release 62, shared achievements (https://claude.ai/artifact/P1TkkwQqTA7wdqy6Q6pEMU)

The tier 9 board, read again on 16 November 2026 while building; answered 15 November 2026 with every recommendation, as above. Four drawings: Together in Achievements, one achievement opened, A on the duel's result, and B in the inbox for the one who was away.

- **Decided on the board.** The achievements are earned by two friends from real events only, at the same moment, once each. They live in Achievements under You, in a group "Together with" each friend. Nothing is taken away once earned. It needs an account, duels (release 35) and typing a book together (release 39).
- **62.1, A.** A line on the duel's result for the one who is there, and an inbox notice for the one who is not, so each friend hears once, where they are (not the inbox notice only).
- **62.2, A.** Four: First duel; Ten duels finished with the same friend; A chapter side by side; A book side by side (not only the plan's two, and no streak, which would need a rule for a missed day).
- **62.3, A.** Duels are counted with one friend at a time: ten duels means ten with them (not ten with anyone, shared with the last friend).
- **62.4, A.** When a friendship ends, the achievement stays on both lists, with the handle; if that account is deleted it reads "A former friend" (not hidden until you are friends again).
- **62.5.** Finished duels of every kind count, handicap and plain (recommended).

### Release 62, as built (16 November 2026, `task/62-shared-achievements`)

Where the board left it open, built without asking:

- **Where they live.** "Achievements under You" is the Achievements report in Stats, which You's Achievements row opens. It gains a section, Together, after All achievements: a group for each friend, "Together with <handle>", which opens as the other groups do. Only in the build with accounts, and shown only signed in, once the account service answers with a friend. The drawing of one achievement opened ("Earned with", "Earned by") is folded into its row: the name, what it asks, and "Earned" with the date.
- **Which friends.** A group for each friend you earned one with or finished a duel with; none for a friend with neither. While you are friends it holds all four, each with "Earned November 15, 2026", "4 of 10" (Ten duels finished, on its way) or "Not yet"; for a former friend, only what you earned, since no more can be.
- **A catalog of its own.** The four live in social/shared-achievements.js, shared by the Worker and the site, not in engine/achievements.js: a profile judges its own catalog itself, and these are judged by the account service from what both friends did. They are not in the profile's count or on a public profile.
- **Real events.** A duel counts when the run that makes it typed by both has been replayed by the Worker, once (duels.counted, so two runs arriving together cannot count it twice). A book cannot be replayed, so a chapter or a book rests on each device's typed marks, as a book together's chapter always has: each sends the time it last finished a whole chapter (every paragraph typed) and the time it finished the whole book, and a time from before the two joined does not count, so a chapter typed alone is not side by side. The two need not have typed the same chapter.
- **62.1 for a book.** Nobody is at a result when a book's progress arrives (it is sent after a run, in the background), so both get the inbox notice.
- **The notice.** A new kind, shared, with Open to the Together section, and no switch: it comes only from what the two did. It shows while you are friends, as a duel's notice does; the achievement stays in Stats either way.
- **A block** (the board spoke of a friendship ending): the achievement stays with both, without the other's handle ("a former friend"), and the count of duels between the two goes. The inbox help's Blocking sentence now says "deletes everything between you in the inbox", and the privacy page's How long says that deleting either account deletes every notice and duel between the two, since an achievement earned together outlives both.
- **A deleted account.** The other keeps it as a former friend's, with nothing of the deleted account kept: its id becomes NULL, and a random tie, shared by the two rows of a pair, keeps two former friends apart.
- **Nothing back-filled.** Duels finished and chapters typed before the deploy do not count. The duels still in the table could have been counted; the plainest rule is from the deploy on.
- **An older account service.** GET /shared-achievements answers 404 and the section stays hidden; a duel's result says nothing more. An older site sends the chapter alone, and the Worker keeps what it had.
- **Calm.** The section and the line on a duel's result show only signed in, out of the calm gate's reach. With accounts on, the guide, the privacy page, the inbox help and 62's entry on What's new may rise by exactly what their new sentences measure.

## Release 63, a weekly typing hour (https://claude.ai/artifact/VB9EqSsZDUjEsjMyhWmXbz)

The tier 10 board (releases 63 to 70; TODO.md, tier 10), answered 15 November 2026: every recommendation. Recorded here on 16 November 2026 from the board's note q63; the board has no comment of the owner's. Decided on the board: each week everyone types the same text within one hour, and the results appear when the hour closes. The text is fixed by the server. Anyone can type it; an account is needed to rank. A run counts only inside the hour, and the board publishes only after it closes. Compete shows the countdown, and the board after the hour. During the hour the card holds one button, "Type the hour's text".

- **63.1, A.** Every Sunday at 16:00 UTC, shown in each person's own time: one time to remember (not three times in turn). This settles the plan's open decision.
- **63.2, A.** One counted run in the hour, because everyone types the same text and a second try would be rehearsed (not the best of three).
- **63.3, A.** A timed 60 seconds on the hour's text, so it compares with Ranked 60s (not one passage typed to its end).
- **63.4, A.** The top ten and your own place. The number who typed is shown only at 10 or more, so a small first hour shows only your result (not the whole board).

As built (16 November 2026, on `task/63-typing-hour`), where the board did not decide:

- **Where it lives.** A row, Weekly hour, under Compete after Most improved, opens /weekly-hour/ (accounts on only, like every Compete page: the build without accounts has no page, row or word of it). The row's value counts down, "Opens in 2 d 4 h" or "Open now", from the clock alone, for everyone, and asks the service nothing. The drawing put the countdown in a card on Compete itself; Compete's page stays a list of rows (plans/quiet.md, N3), and the card is the first thing on the hour's page. The owner may want the card on Compete instead.
- **The card.** Before the hour: "Next hour", the time left ("2 d 4 h 12 min") and "Opens Sunday, November 22, at 5:00 PM, your time." During it: "Open now", the time left, "Closes at 6:00 PM, your time. Start your run by 5:58 PM.", and one button, Type the hour's text. Signed in, it starts the one ranked run (/practice/?ranked=hour); signed out, or once that run has started, it opens the same text unranked (/practice/?mode=time&duration=60&hour=1), under the person's own settings, with no personal best. One line on the card says anyone can type it and only a run from an account is ranked. The page asks again when the hour opens or closes, by the service's clock.
- **The text, fixed by the server.** 60 seconds of the ranked English words, as Ranked 60s (engine/ranked.js, board "hour", which is in no list of boards), shuffled by a seed that is an HMAC of the ISO week under the service's secret, so nobody can work it out or practice it before the hour opens. GET /lb/hour gives the seed to anyone only while the hour is open; every ticket of the hour carries the same seed.
- **One run, inside the hour.** A person's first ticket of the hour is their one start, whether or not they submit it: it writes their row (hour_runs, migration 0035, also made on first use), and a second ticket is refused ("You have already started this hour's ranked run..."). A ticket is given from the open until two minutes before the close, so a minute's run and its Submit fit; a run is accepted only before the close, and one sent after is refused before its ticket is spent. The account must be a day old, as for every ranked run. Submit stays an explicit act.
- **Nothing published before the close.** The hour's runs are kept apart from lb_entries, so no leaderboard, place, spread, proof, report, Most improved or rating reaches them, and the card of a submitted run says "Your run is in", with the server's speed and no place. GET /lb/hour shows the latest hour that has closed, until the next one closes: the top ten by speed (ties to the earlier run), with the people you blocked hidden and places kept, and how many typed it, both only at 10 or more; your own speed, accuracy and place, to you alone, the place only when the list is shown. Under 10: "Fewer than 10 people typed it, so there is no list." No keystroke log is kept, so the board has no Watch.
- **Keeping.** A row is kept through its week and the four after it, then the hourly sweep deletes it. Remove my entries deletes your rows, but the row of an hour that has not closed keeps its start, its numbers cleared, so removing is not a second try; deleting the account deletes everything. The guide's Weekly hour section and the privacy page's paragraph say so (accounts on).
- **An older service** answers 404: "The weekly hour is not ready yet. Try again later.", and nothing else shows.

### Calm for release 63

New: /weekly-hour/ (accounts on), with its ceiling from its first measure; calm meets it with the service unreachable, so it measures the title, the information button and one line. Raised by exactly what the release adds, to be measured on the first build and recorded here: /menu/compete/ and the header's Compete panel at 1440 by the Weekly hour row and its value (accounts on; menu cap 58 to 59 in menu-coverage), /guide/ by its Weekly hour section, /privacy/ by its paragraph and two sentences, and 63's entry on What's new (accounts on).

## Release 64, a site-wide book (https://claude.ai/artifact/VB9EqSsZDUjEsjMyhWmXbz)

The tier 10 board (releases 63 to 70; TODO.md, tier 10), answered 15 November 2026: every recommendation. Recorded here on 16 November 2026 from the board's note q64 and its two drawings, the site's book and the card after a run of it; the board has no comment of the owner's. Decided on the board: the owner picks a book each season. Every run on that book adds its characters to one shared total, through the anonymous end-of-run record. The page shows the progress and the chapter now open. No account; totals only, no names; only runs of that book count. The total is computed from the records.

- **64.1, A.** The first book is *Alice's Adventures in Wonderland* (public domain, twelve chapters), so one season is one book (not a longer classic over two seasons).
- **64.2, A.** The next chapter opens when the site has typed the open chapter's characters once over: the crowd sets the pace and there is no calendar (not one chapter a week). A quiet season moves slowly, and that is accepted.
- **64.3, A.** What counts is the characters typed correctly in the open chapter (not every character, errors too).
- **64.4, A.** The page shows the percent and "[N] of [M] characters" (not the percent alone).

### Release 64, as built (16 November 2026, `task/64-site-book`)

Where the board did not decide:

- **The setting.** The book is one setting, `src/assets/js/engine/site-book-season.js`: the season (a calendar quarter, as the rating's), the book's slug, and each chapter's characters as the book's page counts them. `npm run site-book-season -- <slug> <season>` writes it from the library's own file, refusing a book that is missing or held back; `npm run site-book` fails if the sizes and the book part. The first is season 2026-Q4, *Alice's Adventures in Wonderland*, 140,694 characters. The counts are kept by season and book, so a new choice starts from nothing; a season that ends with no new choice keeps its book, and the page never names the season. The site and the account service must be deployed together when the book changes; between the two, the page says "The book is changing. Try again in a few minutes."
- **Where it lives.** A row, This season's book, in Library's top group after Today and Shelves, opens /site-book/, with accounts on only, like /totals/: the progress comes from the account service, and the build without accounts has no page, row or word of it. The drawing put the page under Compete (its back link and tab); Compete's panel is full, so it sits in Library, by the books, and its back link and tab are Library's. The owner may want it under Compete instead. With accounts on, Library's top group holds 3 rows, its panel 18 and the panels 60 (`check-menu-coverage`), by exactly this row.
- **The page, as drawn.** The book's title in italics; one line, "This season, everyone types one book together, by Lewis Carroll. Only totals are counted, never names."; a bar and "37% of the book. 53,412 of 140,694 characters."; Now open, the chapter with its title and "41% typed"; one button, Type chapter 3 (the chapter's first page); and Chapters, each Done, Open or Not yet open, with a link to the book in the library. The drawing's rows were links; here they are plain rows, so the button is the one way in, and the open chapter's row is not a second link to the same place. Until the answer comes, the first chapter shows open and the line says "Loading the progress."
- **No small numbers.** As on the site totals, no figure until ten runs have counted this season: the line reads "Too few runs yet to show the progress." and the open chapter shows no percent. The open chapter itself is always shown.
- **What a run sends.** A run of the season's book, finished or ended early, adds one field to the site totals' record: the book and the chapter ("alice-in-wonderland:2"). A run of any other book names no book. Nothing is sent when Count my visits is off or the browser asks not to be tracked, as for every record.
- **What counts.** The service adds the record's correct characters to its chapter's count only when that chapter is open (engine/site-book.js, `bookCount`), and at most the chapter's length, so one run cannot carry the book. A run of a chapter that closed while it was typed adds nothing; the card says which chapter counts now. The progress is computed from the counts alone, each chapter taken up to its length (`progressOf`).
- **After a run (the second drawing).** The card keeps its three buttons and More; under the figures one line, from the service's answer: "Your run added 1,204 characters to the site's book. It is 41% typed.", "the site's book" a link to the page; or "Only chapter 3 counts toward the site's book now."; or, after the last chapter, "The site has typed the whole of this season's book." The drawing's Keep typing and Back to the book buttons are left out: the card's own Next page continues the chapter. Its footnote, that only correct characters count and no name goes with them, is in the guide.
- **The guide and the privacy page.** The guide (accounts on) has The site's book, behind the page's information button; the privacy page's Site totals says a run of the book names the book and chapter, and what the service keeps.
- **An older account service** answers 404: "The site's book is not ready yet. Try again later."

### Calm for release 64

New: /site-book/ (accounts on), with its ceiling from its first measure; calm meets it with the service unreachable, so it measures the title, the line, the bar, Now open with its button, and the twelve chapters. Raised by exactly what the release adds, to be measured on the first build and recorded here: /menu/library/ and the header's Library panel at 1440 by the This season's book row (accounts on), /guide/ by its section, /privacy/ by its two sentences, and 64's entry on What's new (accounts on).

## Release 65, teams by bandana color (https://claude.ai/artifact/VB9EqSsZDUjEsjMyhWmXbz)

The tier 10 board, note q65 and its two drawings (65 A, choose a color; 65 B, the site picks, then the totals), read on 16 November 2026 while building; answered with every recommendation (TODO.md), and the board has no comment from the owner on 65.

- **Decided on the board.** Each person joins one team, a bandana color from release 38. The weekly totals come from replayed ranked runs and counted runs. Totals only; no member list. A person may change team once a season. Needs an account; without one, the page says so and the rest of Compete works.
- **65.1, A.** Both on one screen: pick a color, or press Choose for me, with one primary button (as drawn in 65 A; not assign-only, 65 B).
- **65.2, A.** Four teams a season, Red, Gold, Green and Blue, so each team is big enough to hide its members (not all eight colors).
- **65.3, A.** A team's score is its typing that week divided by the people who typed, so a bigger team has no edge (not the plain total).
- **65.4, A.** Every team shows its color and its name, so color is never the only sign (not color only).

### Release 65, as built (16 November 2026, `task/65-teams`)

Where the board left it open, built without asking:

- **Where it lives.** One page, /teams/, under Compete (its back link and its place in the drawings), built only with accounts and kept out of the sitemap, as Groups is. Compete's panel holds 8 rows once 55 lands, its cap, so Teams has no menu row and no cap moved. Signed in, Compete's page draws one group after the list, Your team, with one row to /teams/: "<Color> team" and its place this week ("1st this week", or "Too few typed yet"), or "Choose a team" for someone on none (`social/team-row.js`, as Your rival is drawn), before a rival's group. Signed out, nothing is drawn, so Compete's page and every calm state are unchanged; the guide's paragraph links the page. The owner may prefer a menu row; that would raise Compete's cap by one.
- **"Counted runs".** As release 58 read them: runs the server replayed itself. A ranked run accepted by POST /lb/submit, a duel's run and a group race's run, each from the Worker's own replay and never from a number the browser sends; a refused run counts nothing. The anonymous end-of-run record of the site totals is not used: it is anonymous, and its numbers are the browser's.
- **"Typing".** The characters typed correctly in those runs, from the replay (`correctChars`), as the site-wide book (64.3 A) counts. A run over 20,000 characters is not one a person typed, and counts nothing.
- **The score.** A team's characters that week divided by its members who typed that week, shown only once 3 have typed, so a score never stands for one person; until then the row says "Too few typed yet". Equal scores share a place. The value reads "4,210 characters each". A run counts for the team its typist is on when it is accepted, so a week's typing before a change stays with the old team.
- **What is shown.** Every team's score and place, highest first, which team is yours ("Your team" under its name), and one line naming last week's leaders ("Last week, Gold won."). GET /teams answers no member list, no count of members and no count of typists, and needs a session, as the page does.
- **The emblem (65.4 A).** The mark's head in the team's bandana (lib/og/picture.js), with ink and paper in the theme's colors (owner, 14 November 2026), beside the team's name, in place of the drawings' plain triangles.
- **Choose for me (65.1 A).** At random among the teams with the fewest members, so picking and Choose for me together keep the teams even. Your team then says "Chosen by the site", as 65 B's card.
- **Once a season.** The rating's seasons, calendar quarters. Joining for the first time is free; any later move is the season's one change. Change team shows "Open this season" or "From January 1, 2027"; while open it shows the same list with "Move to <Color>" and Cancel.
- **Leaving.** Leave the team, beside Change team, as every social feature turns off in one step. It deletes your week's typing at once, so it leaves the team's score; the account service keeps that you left until the season ends, so leaving and joining again counts as the change and cannot be used to hop teams.
- **The week.** The boards' week, from Monday 00:00 UTC. A week's typing is kept through the week after it, for last week's line, and the hourly sweep deletes it then.
- **An older account service.** GET /teams answers 404: the page says "Teams are not ready yet. Try again later." and shows nothing else, and Compete shows no row.
- **Calm.** /teams/ signed out is the title and the Sign in row; it gets its ceilings from its first measure. The signed-in page and Compete's row show only signed in, out of the calm gate's reach. With accounts on, the privacy page, the guide and 65's entry on What's new may rise by exactly what their new sentences measure, to be measured on the first build and recorded here.

## Release 66, group reading schedules (https://claude.ai/artifact/VB9EqSsZDUjEsjMyhWmXbz)

The tier 10 board, note q66 and its two drawings (a group's weekly chapter, and the maker sets a schedule), read again on 16 November 2026 while building; answered 15 November 2026 with every recommendation (TODO.md), and the board holds no comment that says otherwise.

- **Decided on the board.** A group picks a book and the site sets one chapter a week. Each member's progress shows beside the others', and the group earns a mark when everyone finishes. It is an option on typing a book together (release 39). Members see only one another's progress; no messages. Groups live under Compete.
- **66.1, A.** Every group's chapter opens on Monday 00:00 UTC, the same week as the boss and the league (69, 67).
- **66.2, A.** Earlier chapters stay open, and the bar simply shows where each member is.
- **66.3, A.** "Everyone finishes" means everyone who is a member at the end; a member who leaves does not hold the group back.
- **66.4, A.** A bar and "Chapter [N] of [M]" for each member, as drawn.

### Release 66, as built (16 November 2026, `task/66-reading-schedules`)

Where the board left it open, built without asking:

- **One page.** Reading together is /groups/reading/, accounts on only, with one group of rows for each group you are in. The board draws a group's own page under a link back to Groups; the site has no page for one group, so this page is an item of Groups, with the breadcrumb as its one link back, and each group on Groups has a Reading together row to its part of it (/groups/reading/#reading-<id>). No menu row is added, so Compete's panel is unchanged.
- **A group's rows.** The book's title; Type chapter N for the week's chapter, which opens the book at that chapter on the practice page; each member's handle with "Chapter N of M", "Finished" or "Not started" and a bar, you first and then by handle, so the order says nothing about who is ahead; then the line "Week 2: chapter 2. The next chapter opens Monday, November 23." and "Only members see this. When everyone finishes, the group earns a mark." Before the first Monday the line is "Chapter 1 opens Monday, November 23.", and once every chapter is open, "Every chapter is open."
- **The maker's sheet, as drawn.** Read a book together, while no book is open: Book (every book of the library, the ones this profile typed in first, as for Type a book together), First chapter opens (Now, or next Monday), Pace (One chapter a week), Last chapter opens (from the book's own chapters) and Start reading, with "A member who leaves does not hold the group back." The board's chevrons on Book and First chapter opens are these two choices.
- **Stop reading.** The maker may stop the open book, which deletes it and everyone's place in it; the group's marks stay. Not drawn; without it a book chosen by mistake would stand until the group closed.
- **Two members, one book.** A book needs two members, as a race does ("Reading together needs two people. Invite a friend first."), and a group reads one at a time.
- **Progress.** "Chapter N" is the furthest chapter the member's own browser has typed in (the same count as Books together), and "Finished" is the last paragraph of the last chapter typed. The browser sends it after a run of the book and when the page opens; the account service keeps the furthest place, so another device or profile never moves it back.
- **The mark.** When every member the group has at that moment has typed the book to its end, the group keeps the book and the date as its mark, shown under it as the book's title and "Finished November 30, 2026", latest first; everyone's place in it is deleted, and the maker may start another. A member who joins while the group is reading must finish too; one who leaves takes their place with them.
- **Nothing sent.** Starting, typing and finishing send no notice and no message, and cost none of the day's sends.
- **An older account service.** GET /groups/readings answers 404: the page says "Reading together is not ready yet. Try again later." and shows nothing else.
- **Calm.** The page's signed-in part shows only signed in, out of the calm gate's reach; /groups/reading/ gets its ceilings from its first measure (accounts on). With accounts on, the guide's Groups paragraph, the privacy page's Groups paragraph and How long, and 66's entry on What's new may rise by exactly what their new content measures. The Groups help sheet gains one row.

## Release 67, group against group (https://claude.ai/artifact/VB9EqSsZDUjEsjMyhWmXbz)

The tier 10 board, note q67 and its two drawings (67, the group league; 67, the maker turns the league on), read on 16 November 2026 while building; answered with every recommendation (TODO.md), and the board has no comment from the owner on 67.

- **Decided on the board.** Groups compete on weekly totals in their own league, using the engine of release 55 with groups in place of people. A group's score is its members' combined replayed runs, divided by its size. Only groups that opted in are placed. The maker turns it on. Group names are generated.
- **67.1, A.** The smallest group that may enter has five members, so a score never shows one person (not three). The group's size is never shown.
- **67.2, A.** The divisor is all members, as specified, so a group cannot raise its score by dropping the quiet ones (not only the members who typed that week).
- **67.3, A.** One league for every group (not leagues by size band, which waits until there are enough groups).
- **67.4, A.** The maker may draw a new generated name until the group enters a league (not the first name final).

### Release 67, as built (16 November 2026, `task/67-group-vs-group`)

Where the board left it open, built without asking:

- **Where it lives.** One page, /group-league/, under Compete (its back link, as the first drawing's), built only with accounts and kept out of the sitemap, as Groups is. It sits at the top level, not under /groups/, so the menu gate does not take it for an item of Groups. Compete's panel is full, so there is no menu row and no cap moved. Each group on Groups has one more row, Group league, "On" or "Off", to the page (the second drawing's back link is the group), and the guide's paragraph links it. The owner may prefer a menu row; that would raise Compete's cap by one.
- **One page for both drawings.** This week (the first drawing): every placed group, highest score first, as "1. Calm Elk" and "4,210 characters each", with "Your group" under your own and nothing to press, then the drawing's note: "A group's score is the characters its members typed correctly in ranked runs this week, divided by its size. Only groups whose maker turned this on are placed. No member is named." Then, for each group you made (the second drawing), a group titled with its name: Enter the group league, and Get a new name until it first enters, with the drawing's notes in one footnote. The drawing's separate "Group name" row is left out, since the group's title already says it.
- **"Combined replayed runs".** As release 65 reads "typing": the characters typed correctly, from the Worker's own replay (`correctChars`), in each ranked run POST /lb/submit accepts, the runs release 55's leagues score by. Duels and group races are left out: a group race is between the group's own members, and only ranked runs are typed under the same rules by every group. A run over 20,000 characters counts nothing. The anonymous end-of-run record of the site totals is not used.
- **The score.** The week's characters of every member, divided by every joined member (67.2 A), as a whole number, so the score never gives the size away. Equal scores share a place. A member's typing is kept only while they are in a group in the league, from the moment it is on, and counts for each such group they are in, while they are in it; someone who leaves takes theirs out of the group's score at once.
- **Placed.** The league is live through the week, from Monday 00:00 UTC, and starts again each Monday. With one league (67.3 A) there are no tiers and no moves up or down, so nothing waits for a Monday placing: a group the maker turns on is placed at once, while it has 5 members. A group that falls under 5 stays on, is not placed, and its maker's footnote says why. The page lists the top 50, then any of your own groups placed below them.
- **Entering.** Turning it on is refused below 5 members ("A group needs at least 5 members to enter. Invite more friends first."). Turning it off takes the group out at once and deletes the week's typing of every member in no other group in the league; the hourly sweep deletes a week's typing once the week ends, and anyone's who is in no group in the league.
- **The name (67.4 A).** Get a new name draws another two-word name the site makes, as for a new group. From the group's first entry the name is final, even if its maker turns the league off later, so a group cannot change its name between weeks. Two groups may draw the same name; the league shows both, and "Your group" tells yours apart.
- **What is shown.** GET /groups/league answers each placed group's name, score and place, and "yours" on your own; for the groups you made, their id, name, whether each is on, whether its name is final, whether it has enough members, and its place. No member, no handle, no size, and no other group's id. It needs a session, as the page does.
- **An older account service.** GET /groups/league answers 404: the page says "The group league is not ready yet. Try again later." and shows nothing else, and Groups, which then gets no `league` field, shows no row.
- **Calm.** /group-league/ signed out is the title and the Sign in row; it gets its ceilings from its first measure. The page's signed-in part and Groups' new row show only signed in, out of the calm gate's reach. With accounts on, the privacy page, the guide and 67's entry on What's new may rise by exactly what their new sentences measure, to be measured on the first build and recorded here.

## Release 68, brackets and relays (https://claude.ai/artifact/VB9EqSsZDUjEsjMyhWmXbz)

The tier 10 board, note q68 and its two drawings (68, a bracket; 68, a relay), read on 16 November 2026 while building; answered with every recommendation (TODO.md), and the board has no comment from the owner on 68.

- **Decided on the board.** Inside a group, the maker sets up an elimination bracket of duels (release 35), or a relay in which each member types one part of a server-picked text and the times add up. Members only. Each person can leave at any time. The bracket advances only on finished duels, and relay times are the sum of replayed parts.
- **68.1, A.** Seeding is random, so no one's stats are used (not by speed).
- **68.2, A.** A round lasts three days. The one who has typed goes through; if neither has, the site picks one at random, so the bracket always ends (not a time the maker sets).
- **68.3, A.** The relay's order is random, set when the maker starts it (not parts the members pick).
- **68.4, A.** The handicap of release 58 is off in a bracket, and the maker may turn it on (not always on).
- **68.5, A.** When a member leaves a relay, the next member takes the part (the relay does not end).

### Release 68, as built (16 November 2026, `task/68-brackets`)

Where the board left it open, built without asking:

- **Where they live.** Two pages, /bracket/?g=<group> and /relay/?g=<group>, one group's each, as drawn, built only with accounts and kept out of the sitemap, as Groups is. Their way back reads "Groups" and takes the group's name once it is known, as the drawings' back link does, and leads to Groups, where the group is. They sit at the top level, not under /groups/, so the menu gate does not take them for items of Groups. Compete's panel is full, so there is no menu row and no cap moved. Each group on Groups has two more rows, Bracket and Relay, each with where it stands for you ("None yet", "Your turn", "Under way" or "Ended"); the guide's paragraph links both pages, which without a group in the address list your groups.
- **The bracket page.** As drawn: the round and when it ends ("Round 1 of 2. Ends Thursday, November 19, at 3:40 PM."), then each round's duels as rows, "You against SteadyHeron208" and "Your turn", "SteadyHeron208 won", "Waiting", and a row "Final", "To be decided" for each round not open yet; Type your duel while yours is open; Leave the bracket, with the drawing's footnote. Rounds are groups of rows with their names, where the drawing has one list, so a bracket of three rounds reads plainly. For the group's maker when none is under way, a Handicap switch, off, and Start a bracket.
- **The relay page.** As drawn: the drawing's line, a row for each part ("Part 1, SteadyHeron208", its time; "Part 2, you", "Your turn"; "Waiting"), Type part 2, the total so far as a row rather than a large figure, and the drawing's footnote; Leave the relay; for the maker when none is under way, Start a relay. No check icons beside typed parts: a typed part shows its time.
- **A bracket's duels.** Every joined member is drawn in when it starts. The bracket is the smallest power of two that holds everyone (2 players, one round; 3 or 4, two; 5 to 8, three), with byes in the first round and never two in one duel. Each duel is the duel's text (25 common words, a fresh seed for each), typed once by each and replayed by the Worker. The duels live in their own table, not the inbox's duels, so two members need not be friends or have Duels turned on, as the people in a group already see each other.
- **Who goes through.** The faster; at the same speed, the more accurate; then a random pick. With the handicap, the larger share over one's own average (social/handicap.js), a draw within half a point going to the more accurate, then a random pick; each player's average is recorded when they type, from the server's replayed runs when it holds five, else the browser's own figure. A handicap bracket needs an average, as a handicap duel does.
- **Rounds.** The next round opens as soon as every duel of this one is decided, and lasts three days from then. A duel is decided when both have typed it, when one side is a bye or has left (the bracket, or the group), or when the round's time is up (68.2 A). The bracket is settled whenever anyone looks or types, and a decision is written once.
- **Relays.** The site picks 100 common words (words-100) and splits them as evenly as words allow into one part for each joined member, in the order it draws (68.3 A). The parts go in order, one at a time; the member whose turn it is has 24 hours. Each part is replayed against its own slice of the text, and its time is the replay's; the relay's time is the sum of the parts typed, never a figure the browser sends. The board said nothing of a member who does not type: one whose day runs out is treated as one who leaves (68.5 A), so a relay cannot stall, and with nobody left to take a part, it ends unfinished.
- **Leaving.** Leave the bracket puts the opponent through at once; Leave the relay hands the part, and any later part of theirs, to the next member still in. Leaving the group, being removed, or a block that takes someone out of a group does the same, deletes their speeds in its brackets, and leaves a part they typed in a relay with its time and no name.
- **What each sees.** The people in the group see the bracket, who played whom and who went through, and the relay's parts and times. Only the two in a duel see its speeds, once both have typed it. Someone either of you has blocked shows as "Another member", and someone who has left the group as "A member who left".
- **The inbox.** Every member has one notice for each bracket and relay, kinds bracket and relay, which comes back unread when a duel or a part is theirs to type, with Type it; otherwise Open. The maker has one too, read when they start it, since a bracket or a relay runs for days and their turn comes as well. Starting either costs one of the day's 20 sends, as a group race does. One bracket and one relay at a time in a group.
- **How long.** A bracket or a relay, with its rows, is deleted 30 days after it began, as a group race is, and when its group is closed.
- **An older account service.** It answers 404: the pages say "Brackets are not ready yet. Try again later." and "Relays are not ready yet. Try again later." and show nothing else, and Groups, which then gets no `bracket` or `relay` field, shows no rows.
- **Calm.** /bracket/ and /relay/ signed out are the title and the Sign in row; they get their ceilings from their first measure. The pages' signed-in parts and Groups' new rows show only signed in, out of the calm gate's reach. With accounts on, the privacy page, the guide, Groups (its help gains a row) and 68's entry on What's new may rise by exactly what their new sentences measure, to be measured on the first build and recorded here.

## Release 71, votes with fixed answers (https://claude.ai/artifact/4T8R3mLczRwFYt3okDrNXn)

The tier 11 board ("GuerillaType boards: releases 71 to 74", note q71), read on 16 November 2026 while building; answered 15 November 2026 with every recommendation (TODO.md, tier 11), and no comment on the board. Five drawings: the vote at the top of the board (A) and a Votes row in Compete (B), the vote before voting, the results after voting, and fewer than 10 votes.

- **Decided on the board.** Small votes. I write each question and its fixed answers in a data file. One vote for each account, counted in the Worker, from an account at least a day old. Results show after you vote, or when the vote closes. No result under 10 votes. No one's vote is shown to anyone. With accounts off, the section is not on the page.
- **71.1, A.** At the top of the board, one vote at a time; no row in Compete and no list of votes.
- **71.2, A.** The Worker keeps a mark that an account has voted and, apart from it, a count for each answer, with nothing joining the two. The privacy page says so.
- **71.3, A.** A check beside your own answer, kept on this device only; a cleared browser loses the check but not the vote.
- **71.4, A.** A closed vote's result stays in the same place for everyone until the next vote opens, then it goes.

### Release 71, as built (16 November 2026, `task/71-votes`)

Where the board left it open, built without asking:

- **The data file.** src/assets/js/votes/list.js, shared with the Worker as the board's fields are: an id, the question (at most 120 characters), two to six answers (each an id and at most 40 characters) and the days it opens and closes, in UTC. A vote is open from the start of its first day to the end of its last. `npm run fixed-votes` refuses a list with an id twice, an answer twice, a day that is not a day, or two votes open at once. The Worker reads the file when it is deployed, so a new question needs the deploy as well as the push.
- **The first vote** is the board's drawing, "Which keyboard layout do you use?" (QWERTY, Dvorak, Colemak, Another layout), from Monday November 23 to Sunday November 29, 2026. The owner may change the question, the answers or the days before it opens.
- **Where.** The board (Ideas and problems, under You, since release 47; the drawing's Board under Compete is that page) gets one group, Vote, above the list, with one row: the question, and Open or Closed. The row opens /board/vote/, a page of its own reached only from that row, with no menu row: the drawings' second and third screens, with their way back to the board. Both are built only with accounts, and the row stays hidden until the account service answers with a vote, so before the first vote opens, or with an older service, the board is as it was.
- **The vote's page.** The question as its title; under it "Choose one. You see the results after you vote. Open until November 29, 2026."; the answers as rows with a radio, and Vote. Signed out, Sign in to vote in Vote's place; an account under a day old, "Voting opens 24 hours after an account is created." Vote with no answer chosen says "Choose one of the answers, then press Vote."
- **The result.** Each answer's share in whole percents that add up to 100, with a bar under it that draws the same number, and "Your vote is counted. 34 votes so far." Under 10 votes there is no result and no count, only "Results show when at least 10 people have voted." (not the drawing's "Come back after [date]", since a closed vote under 10 never gets one). Closed: "Voting closed on November 29, 2026. 34 votes." with the result, or "Fewer than 10 people voted, so there is no result."
- **The check** is shown with any result this device's choice belongs to, signed in or not, closed or open, since the service cannot say which answer was yours.
- **Final.** A vote cannot be changed or taken back: with nothing joining a mark to a count, there is no count to take it from. For the same reason a deleted account's answer stays in its count.
- **No row order either.** The two tables keep no time and are WITHOUT ROWID, so the order the marks were written in cannot be matched against the counts. The hourly sweep deletes the marks of every vote but the open one; once a vote closes, everyone sees its result and nothing needs them.
- **Help.** The page's information button opens How a vote works (one at a time, voting, results, nobody's vote), with More in the guide to the guide's part on contact and suggestions; How the board works is unchanged.
- **An older account service.** GET /votes answers 404: the board shows no row, and the vote's page says "Votes are not ready yet. Try again later."
- **Calm.** /board/vote/ and How a vote works (accounts on) get their ceilings from their first measure; the page measures signed out without the service, so it shows its title and the line that the vote could not be loaded. /board/ gains its group only when the service answers, which calm never meets. With accounts on, the privacy page and 71's entry on What's new may rise by exactly what their new content measures.

## Release 72, a quiet ticker (https://claude.ai/artifact/4T8R3mLczRwFYt3okDrNXn)

The tier 11 board (releases 71 to 74), read on 16 November 2026 while building; answered 15 November 2026 with every recommendation (TODO.md, tier 11), and no comment on the board. Three drawings: the line on the site totals page (A), on the home page (B), and the only three sentences.

- **Decided on the board.** One line of anonymous events of three kinds (a book finished, a personal best, a lesson stage passed), shown a few minutes late. No handle, no place, no time closer than a few minutes, nothing about a person's texts. Needs the site totals; no account. Reduced motion: the line changes without moving. Nothing is sent when Count my visits is off. With nothing to say, or on a quiet day, the line is not there.
- **72.1, A.** On the site totals page, under the title; not the home page, which stays the quietest page on the site.
- **72.2, A.** "Someone finished *Moby-Dick* a few minutes ago.", since the line is late and "just" would not be true. The other two: "Someone set a personal best a few minutes ago." and "Someone passed a lesson stage a few minutes ago."
- **72.3, A.** Neither a timer nor a switch: the line is set when the page opens.
- **72.4, A.** A book is named, for site books only.
- **72.5, A.** An event shows only on a day when the site has at least 10 finished runs, the totals' own rule, so a lone visitor is never the one named.

### Release 72, as built (16 November 2026, `task/72-ticker`)

Where the board left it open, built without asking:

- **A book finished** is the read mark (engine/reading.js, gt:book-finished), the same "book finished" as the friends feed and release 61's lists: a library book read to its end. main.js sends its slug alone, in the build with accounts, signed in or not. The page names a book only from the site's own list (/data/library-list.json), so a person's own text, which has no slug, is never sent, and a slug the list does not know is passed over.
- **A personal best** comes from the end-of-run record, which already says so (release 52): the Worker writes the event from it, and nothing more is sent.
- **A lesson stage passed** is the run that passes the last lesson of a stage still to pass (engine/ticker.js, stageJustPassed, from the course's own stages; every id in a stage's ranges is a lesson). Which stage is not sent. A lesson of one's own text is in no stage.
- **Sending** follows the site totals' record: POST /totals/event without credentials or referrer, the same origin check and rate limit, and nothing with Count my visits off, Do Not Track or Global Privacy Control.
- **What the Worker keeps.** One row a minute and kind (migration 0044, `ticker`: the minute, the kind and a book's slug), so a second event of a kind in the same minute takes the first one's place; no person, run, device or address. A row is deleted 16 minutes after its minute, with the next event and by the hourly sweep.
- **"A few minutes ago".** GET /totals/ticker gives the events more than five and at most 15 minutes old, newest first, five at most, with no time, and none on a UTC day of fewer than 10 finished runs (72.5). Cached for a minute.
- **The line.** One `<p>` under the title's status line and above the period, in a thin frame as drawn; hidden until it has something to say. The page asks for it beside the totals and shows it with the numbers, so the page changes once; a line that comes more than a second and a half after the numbers is left out rather than move the page. No animation or transition, for anyone.
- **The words.** The public pages never call it a ticker, since Settings already has a "Ticker of your last keys": the guide and the privacy page call it the line under the title, and What's new calls the entry "A few minutes ago".
- **An older account service.** GET /totals/ticker answers 404 and the page shows no line.
- **Calm.** The line is hidden in the markup and shows only with the service answering, which calm never meets, so /totals/ measures as before. With accounts on, the guide (a paragraph in Site totals, and Count my visits), the privacy page (a paragraph in Site totals) and 72's entry on What's new may rise by exactly what their new content measures.

## Release 73, a private progress link (https://claude.ai/artifact/4T8R3mLczRwFYt3okDrNXn)

The tier 11 board ("GuerillaType boards: releases 71 to 74", note q73), read on 16 November 2026 while building; answered 15 November 2026 with every recommendation (TODO.md, tier 11), and no comment on the board. Six drawings: Make a link with one length (A) and with a choice of length (B), the link made, Withdraw asked once, the link's page as a teacher sees it, and a link that has ended.

- **Decided on the board.** Off until made. Make a link uploads a snapshot of your stats under a random code: no text, no keystrokes, nothing from your own texts. The link's page is read only. Withdraw deletes it at once. You can update it by hand. It is never listed or searched, and it expires.
- **73.1, A.** 30 days, one fixed length; no choice of 7, 30 or 90. Update starts the days again.
- **73.2, A.** No account. The key that withdraws the link stays in this browser, as with short links, so Withdraw works only from this browser; if it is cleared, the link still ends on its date.
- **73.3, A.** No name at all: the page says "A typist's progress", never a handle.
- **73.4, A.** The five weakest keys with speed and accuracy, speed and accuracy now, and days practiced. No run-by-run list, no times of day, no modes, no chart of speed over time.
- **73.5, A.** Withdraw asks once, because it cannot be undone; the question opens from the page, not from another sheet.
- **73.6, A.** One link at a time, which you may give to several people; no list of links.

### Release 73, as built (16 November 2026, `task/73-progress-link`)

Where the board left it open, built without asking:

- **Where it lives.** Share my progress is a row in Stats' list of reports, beside Print stats, the other way to show your stats to someone, and opens /you/progress-link/. No menu row: the board draws none, and You's panel stays as it is. The page's way back is to Stats (the drawing's says You, which the page is reached through). Only in the build with accounts, since the account service keeps the link; using it needs no account (73.2 A).
- **The snapshot** (social/progress-link.js, shared with the Worker as rival.js is, and built by stats/progress-snapshot.js): `{ v, wpm, acc, days, keys }`. Speed and accuracy now are the average of the last 30 runs that count (a run flagged as faster than a person types is left out, as on Stats); days practiced are the days with a run or a game, as Stats counts them; the weakest keys are the five with the lowest accuracy among those pressed 20 times or more, the slower first on a tie, the space bar left out, each with its accuracy in whole percent and its speed (Stats' own numbers, stats/key-numbers.js). The service refuses anything more, field by field, rather than dropping it: a field it does not know, a key of two characters, a sixth key or a number out of range.
- **The service** (workers/api/src/progress/routes.ts, migration 0045): GET /progress (how long a link lasts, so an older service is told apart), POST /progress, GET, PUT and DELETE /progress/:code. Anonymous: no cookie or session is read, and the client address is only the rate limiter's key. It keeps the code (12 characters from 31 that cannot be mistaken for one another), the SHA-256 of the key, the snapshot, the UTC day it was taken and the moment it ends; nothing else. GET is never cached, so Withdraw is felt at once; a link past its end answers "gone" at once and the hourly sweep deletes it.
- **One at a time** (73.6 A) is one link for each profile in this browser, kept in localStorage under `tt:progress-links` with its key, written only when a link is made, updated or withdrawn. The page offers Make a link only when the open profile has none; a link that has ended is forgotten when the page next opens, with "Your last link has ended. You can make a new one." Delete everything in Settings says the link stays until it ends and this browser can no longer withdraw it, as it says of short links.
- **The link's page**, /p/<code>: a Pages Function (functions/p/[[code]].js) serves the static shell for any code, never cached, noindex, no referrer; the page reads the code from its address and asks the service without a cookie. No analytics, so the code never reaches the counting service. Speeds are in the reader's own unit when their browser has chosen one, and wpm otherwise. "Taken on" gives the day the numbers were taken. Withdrawn, past its end, or never made, it says "This link has ended", as drawn.
- **Withdraw** asks with the site's confirmation, "Withdraw this link?", Withdraw and Keep the link, as drawn, with no word to type: the board chose to ask once, and nothing of the person's own is deleted, only what the link showed.
- **Help.** The page's information button opens How a progress link works (what it shows, making it, how long, Withdraw, one at a time), with More in the guide to the guide's Share my progress, under Stats.
- **Privacy.** The privacy page has a part, A progress link (what it sends, what is kept, how long), and its list of what stays on this device names the key; "nothing leaves your device unless..." and "the only ways anything about your typing leaves this device" name making a progress link, on the privacy page and in the guide. All with accounts only.
- **An older account service.** GET /progress answers 404: the page says "Progress links are not ready yet. Try again later." and offers nothing to press.
- **Calm.** /you/progress-link/ and /p/ (accounts on) get their ceilings from their first measure: the first measured without the service, the second with no code, so it says the link has ended. With accounts on, /stats/ gains one row in its list of reports, which every report shows at 1440, and the guide, the privacy page and 73's entry on What's new may rise by exactly what their new content measures.

## Calm raises for release 44 (16 November 2026)

Under the owner's rule, to what 44's own content measures: Add to collection in an item's More (a poem's More: 7 to 10 words, 9 to 10 first-screen controls, 0.2 to 0.4 screens), and 44's entry on What's new. The shared collection page and the Add to collection sheet get their ceilings from their first measure.

## Calm raises for release 45 (16 November 2026)

Under the owner's rule, to what 45's own content measures: Share this test in the results card's More (5 to 8 words, 3 to 4 first-screen controls), the guide's paragraph on shared tests, and 45's entry on What's new. A shared test's page and its share sheet get their ceilings from their first measure.

## Calm raises for release 46 (16 November 2026)

Under the owner's rule, to what 46's own content measures: Messages under You (the You page and panel: one row), the privacy page's section on messages, the contact page's Sent, and 46's entry on What's new. /you/messages/, the desk and the Messages help get their ceilings from their first measure.

## Calm raises for releases 51 and 52 (16 November 2026)

Under the owner's rule, accounts on: the guide's paragraphs on the typical typist and on personal bests counted across the site, and the two entries on What's new, raised to what they measure. Nothing else moved.

## Calm raises for releases 53 and 56 (16 November 2026)

Under the owner's rule, accounts on: the guide's paragraphs on words everyone misses and the Daily's picture, and the two entries on What's new, raised to what they measure. Nothing else moved.

## Calm raises for releases 57 and 58 (16 November 2026)

Under the owner's rule, accounts on: the guide's paragraphs on suggestions and handicap duels, and the two entries on What's new, raised to what they measure. Nothing else moved.

## Calm raises for release 47 (16 November 2026)

Under the owner's rule, to what 47's own content measures: Ideas and problems under You (the You page and panel, one row), the guide's paragraph on the board, and 47's entry on What's new. /board/ and its Filters and help sheets get their ceilings from their first measure.

## Calm raises for release 48 (16 November 2026)

Under the owner's rule: How the board works gains its Votes part (48's board answers), accounts on, raised to what it measures; and 48's entry on What's new, in both builds.

## Calm raises for release 49 (16 November 2026)

Under the owner's rule, to what 49's own content measures: the line "The roadmap shows what comes next." with its link, in the lede of the board and of What's new (one link each), and 49's entry on What's new. /roadmap/ gets its ceilings from its first measure.

## Calm raises for release 54 (16 November 2026)

Under the owner's rule, to what 54's own content measures, accounts on: the Most improved row on Compete's page (23 to 25 words and 13 to 14 first-screen controls at 390; 26 to 28 and 12 to 13 at 1440), the guide's Most improved section (114.5 to 114.8 screens at 390, 90.1 to 90.3 at 1440), and 54's entry on What's new (36.7 to 37.2 and 25.4 to 25.7). The privacy page's paragraph stayed under its ceiling. /most-improved/ and its Filters sheet get their ceilings from their first measure.

## Calm raises for release 59 (16 November 2026)

Under the owner's rule, to what 59's own content measures, in both builds: the Daily text row on /today/ (2 words and 1 first-screen control at each width), the guide's lines on the daily text and its ghosts (0.2 to 0.4 screens), and 59's entry on What's new (0.2 to 0.5 screens). Settings and the privacy page stayed under their ceilings.

## Calm raises for release 60 (16 November 2026)

Under the owner's rule, to what 60's own content measures, accounts on: the Rival row in the header's You panel at 1440 (30 to 31 words, 18 to 19 first-screen controls), the guide's lines on a rival (115.2 to 115.5 screens at 390, 90.6 to 90.8 at 1440), and 60's entry on What's new (37.7 to 38.2 and 26.1 to 26.4). /you/rival/ gets its ceilings from its first measure. The privacy page stayed under its ceiling.

## Calm raises for release 61 (16 November 2026)

Under the owner's rule, to what 61's own content measures, accounts on: People like you in the list of Stats' reports, which every report shows at 1440 (3 words more on each: errors, habits, by kind, library, endurance and training; the library report 1.6 to 1.8 screens), the guide's lines on People like you and the site totals (115.5 to 116 screens at 390, 90.8 to 91.2 at 1440), and 61's entry on What's new (38.2 to 38.9 and 26.4 to 26.9). /stats/#people-like-you gets its ceilings from its first measure. The privacy page and /totals/ stayed under their ceilings.

## Calm raises for release 62 (16 November 2026)

Under the owner's rule, to what 62's own content measures, accounts on: the guide's paragraph on achievements earned together (116 to 116.4 screens at 390, 91.2 to 91.5 at 1440) and 62's entry on What's new (38.9 to 39.4 and 26.9 to 27.2). The Together section, the duel line and the inbox's notice show only signed in, out of the calm gate's reach; the privacy page stayed under its ceiling.

## Calm raises for release 55 (16 November 2026)

Under the owner's rule, to what 55's own content measures, accounts on: the Weekly leagues row on Compete's page (25 to 27 words and 14 to 15 first-screen controls at 390; 28 to 30 and 13 to 14 at 1440) and 55's entry on What's new (39.4 to 40 screens at 390, 27.2 to 27.6 at 1440). /leagues/ gets its ceilings from its first measure. The guide and the privacy page stayed under their ceilings. Compete's panel now holds 8 rows, its most.

### Release 63 at its merge (16 November 2026): no menu row

Compete's panel holds 8 rows, its most under the quiet standard, once Weekly leagues (55) is in it, so Weekly hour has no row in the menu. Signed in, Compete's page draws one group of its own after the list, "This week's hour", with one row to /weekly-hour/ and its countdown from the clock alone (lb/hour-row.js), as Your rival is drawn (60). The guide's Weekly hour section links the page for everyone. The owner may prefer another order of Compete's rows; that belongs with "leaderboards easy to browse" in TODO.md.

## Calm raises for release 63 (16 November 2026)

Under the owner's rule, to what 63's own content measures, accounts on: the guide's Weekly hour section (116.4 to 116.7 screens at 390, 91.5 to 91.8 at 1440) and 63's entry on What's new (40 to 40.4 and 27.6 to 27.9). /weekly-hour/ gets its ceilings from its first measure. Compete's page is unchanged signed out, since the hour's group is drawn only signed in; the privacy page stayed under its ceiling.

## Calm raises for release 64 (16 November 2026)

Under the owner's rule, to what 64's own content measures, accounts on: the This season's book row under Library, on Library's page (50 to 53 words, 20 to 21 first-screen controls and 1.7 to 1.9 screens at 390; 53 to 56 words at 1440) and in the header's Library panel at 1440 (34 to 37 words, 17 to 18 controls, 0.3 to 0.5 screens), the guide's section on the site's book (116.7 to 117.4 screens at 390, 91.8 to 92.3 at 1440), and 64's entry on What's new (40.4 to 40.9 and 27.9 to 28.2). /site-book/ gets its ceilings from its first measure. The privacy page stayed under its ceiling.

## Calm raises for release 65 (16 November 2026)

Under the owner's rule, to what 65's own content measures, accounts on: the guide's paragraph on teams (117.4 to 117.7 screens at 390, 92.3 to 92.6 at 1440) and 65's entry on What's new (40.9 to 41.4 and 28.2 to 28.6). /teams/ gets its ceilings from its first measure. Compete's Your team group shows only signed in; the privacy page stayed under its ceiling.

## Calm raises for release 66 (16 November 2026)

Under the owner's rule, to what 66's own content measures, accounts on: the guide's paragraph on reading together (117.7 to 117.9 screens at 390; 1440 stayed under) and 66's entry on What's new (41.4 to 41.9 and 28.6 to 28.9). /groups/reading/ gets its ceilings from its first measure. Groups' own page is unchanged signed out, since each group's Reading together row shows only signed in; the privacy page stayed under its ceiling. Accounts off: no raise.

## Calm raises for release 67 (16 November 2026)

Under the owner's rule, to what 67's own content measures, accounts on: the guide's paragraph on the group league (117.9 to 118.3 screens at 390, 92.6 to 93 at 1440) and 67's entry on What's new (41.9 to 42.5 and 28.9 to 29.3). /group-league/ gets its ceilings from its first measure. Each group's Group league row shows only signed in; the privacy page stayed under its ceiling. Accounts off: no raise.

## Calm raises for release 68 (16 November 2026)

Under the owner's rule, to what 68's own content measures, accounts on: the guide's paragraph on brackets and relays (118.3 to 118.9 screens at 390, 93 to 93.5 at 1440) and 68's entry on What's new (42.5 to 43.4 and 29.3 to 29.8). /bracket/ and /relay/ get their ceilings from their first measure. Each group's Bracket and Relay rows show only signed in; the privacy page stayed under its ceiling. Accounts off: no raise.

## Calm raises for release 69 (16 November 2026)

Under the owner's rule, to what 69's own content measures, accounts on: the guide's paragraph on a shared boss (118.9 to 119.4 screens at 390, 93.5 to 93.8 at 1440) and 69's entry on What's new (43.4 to 43.9 and 29.8 to 30.2). /group-boss/ gets its ceilings from its first measure. Each group's Boss row shows only signed in; the privacy page stayed under its ceiling. Accounts off: no raise.

### Release 69 at its merge (16 November 2026): the boss at /group-boss/, and a loop in the Worker's imports

- **The address.** Built at /groups/boss/, the page was an item of Groups, and every item page has one link back, the breadcrumb named as the menu names it (menu-coverage, I). The board draws the group's name as the way back instead, so the page moved to /group-boss/, beside /group-league/ and /bracket/, which keep their drawn back link the same way. Nothing else changed.
- **A loop.** 69 has social/duels.ts import social/shared-boss.ts, which imports social/groups.ts, which imports 68's social/bracket.ts, which imports duels.ts: so the bracket's board, read from DUEL_BOARD while the module loaded, was still unset, and every bracket match was refused. bracket.ts now reads the board when a match is made.

## Calm raises for release 71 (16 November 2026)

Under the owner's rule, to what 71's own content measures, accounts on: 71's entry on What's new (43.9 to 44.6 screens at 390, 30.2 to 30.6 at 1440). /board/vote/ and its information sheet, How a vote works, get their ceilings from their first measure. The board's vote row shows only while a vote is open, out of the calm gate's reach; the guide and the privacy page stayed under their ceilings. Accounts off: no raise.

### Release 71 at its merge (16 November 2026): the vote's way back

/board/vote/ is an item of Ideas and problems, and every item page has one link back, the breadcrumb named as the menu names it (menu-coverage, I). The page drew the same link, Ideas and problems, by hand with the breadcrumb hidden; it now shows the layout's breadcrumb, which reads and goes the same, and gains the BreadcrumbList the rule asks for. The gate fixed-votes reads an answer's own name apart from the hidden words ", your answer" that follow the check.

## Calm raises for release 72 (16 November 2026)

Under the owner's rule, to what 72's own content measures, accounts on: the guide's sentences on the ticker (119.4 to 119.8 screens at 390, 93.8 to 94.1 at 1440) and 72's entry on What's new (44.6 to 45.2 and 30.6 to 31). The ticker's line on /totals/ shows only once the service answers with an event, out of the calm gate's reach, and /totals/ stayed under its ceiling; so did the privacy page. Accounts off: no raise. At the merge, the gate ticker accepts the site's reduced-motion rule, which sets every transition to 0.01 ms rather than 0.

## Calm raises for release 73 (16 November 2026)

Under the owner's rule, to what 73's own content measures, accounts on: Share my progress at the end of Stats' list of reports, which every report shows at 1440 (3 words more on each: errors, habits, by kind, library, endurance, training and People like you; errors and habits 1.3 to 1.5 screens), the privacy page's part on a progress link (3.5 to 3.8 screens at 390; at 1440, 63 to 66 words, 22 to 23 first-screen controls, its entry in the page's contents, and 2.8 to 3 screens), and 73's entry on What's new (45.2 to 45.7 and 31 to 31.3). /you/progress-link/ and /p/ get their ceilings from their first measure. Accounts off: no raise.

### Release 73 at its merge (16 November 2026): one sentence moved

As built, the privacy page's first list item read "unless you press Share, make a progress link, look up ...". At 390 px those words moved its site totals link to the bottom edge of the first screen, under the phone's bottom bar, which calm counts as a small control (a link in a line of text with another target within 24 px), and the privacy page is marked final. The promise is unchanged, now in its own sentence at the end of that item: "Making a progress link sends a few of your stats, with or without an account." A second fix was not made: calm could leave fixed bars out when it judges a link in a line of text, since the page scrolls under them; that is a change to the gate, for the owner (TODO.md, section 000). `typed-confirm` now lists Withdraw this link? as the owner's one exception (73.5 A), and finds its folder on Windows too.

## Release 77, the desk designed again (https://claude.ai/artifact/Fv8wGub1XK9jcCmd8YgVJR)

Answered 16 November 2026 by the owner: every recommendation, D.1 A to D.7 A. The drawings are the design.

- **D.1, A.** On a computer, three columns: places (Messages, Board, Write a post), the list, the open item. On a phone, one screen at a time.
- **D.2, A.** A post's page in titled sections with one Save in a bar at the foot, which says how many changes are unsaved.
- **D.3, A.** A field's hint on its own line under the field, tied to it; a broken rule turns the hint into the error in place.
- **D.4, A.** Votes, Asks, Age and Estimate as four figures at the top of a post (under 10 shown as "under 10"), and History, newest first, in its own section at the end.
- **D.5, A.** Take it down in the ⋯ sheet, last, in red, asking for a typed word; Open on the board becomes a link under the title.
- **D.6, A.** The board's sort as a row of chips; each row puts the figure it is sorted by first, with its status; a post past its estimate is marked Late.
- **D.7, A.** The site's own 16 px and 44 px rows, with the quiet checks applying to the desk; Write a post shows the board's card for the post as it is typed.
- **The owner's notes.** Chips never wrap to a second line. An archive: a message can be archived, which takes it out of the lists to an Archived filter without deleting it (the sender sees nothing change). A row to the desk in the You menu, shown only to the owner's account. The owner's account is told of a new message on the site too, not only by email.
- **The owner's addition (16 November 2026).** The archive is for board posts too: on the desk a post can be archived from its ⋯ sheet, which takes it out of the desk's board list into an Archived filter there, and Unarchive puts it back.

### Release 77, as built (16 November 2026, `task/77-desk`)

Where the board left it open, built without asking:

- **The shape.** Three columns from 64rem (1024 px): the places (Messages with its count of new threads, Board with its count of posts, Write a post), the list, and the open item, each list on its own scroll; the desk alone uses a page up to 1440 px wide. Narrower, one screen at a time: the list, then the item with a way back. On a phone the places are a row at the top of a list, not a second bar at the foot as drawn, since the site's own tab bar holds the foot.
- **Chips.** Every row of chips is the site's segmented control (.seg) on one line, scrolling sideways inside itself where it does not fit; the page never does. Messages: Open (the default), Answered, Closed and Archived, each with its count, and Kind in a sheet beside them. The drawing's Security chip is not built: the mark shows in a thread, and Archived took its place. The old filter "Open and answered" is gone from the desk (the service still answers it).
- **Rows.** A message's row: a dot, filled and the title bold while the thread is new to the owner, the title, the kind, the reference and a signed-in sender's handle, and its age ("2 h", "5 d"). A post's row leads with the figure sorted by (Newest: the day it was published; Votes and Asks: the count, or "under 10"; Age: "3 w"; Size), then the title, its board, the reference or "Your own", the other count, and at the end Late in red past its estimate, and its status.
- **New to the owner.** A thread is new until the owner opens it on the desk, and again when the sender answers; the owner's own reply leaves it read. Threads kept before the release start as read. The Messages place, the Desk row and the inbox count only threads not archived.
- **A post's page.** The four figures follow the board's floor: a count under 10 is "under 10", as D.4's note says, even though the service sends the owner the exact count. Estimate is the month ("December 2026"), ", late" when passed, or "None". History is the dated updates and the day it was published (with the message it came from), newest first. Linked messages are added by reference and removed in place, and go out with Save like everything else; Merge moved to the ⋯ sheet, with its own small sheet and the same plain confirm. One Save sends the post, then the priorities, then the linked messages, then the update; what is sent counts as saved at once, so after a failure the bar counts only what is left. Leaving a post with changes not saved asks first. Write a post and Publish to board use the same page with Publish in the bar and the card in place of the figures and history.
- **Hints and errors.** Title, summary and the link field have no standing hint, only an error when one is needed. The errors: "Write a title.", "Write a summary.", "Not planned needs a reason. Write one here.", "Live needs its entry in What's new. Choose one.", "At most four. Untick one first." and a reference's own error.
- **Take it down.** "Take down "<title>"? It leaves the board and the roadmap at once, with its N votes, and its updates go with it. The message it came from stays. This cannot be undone.", with Keep it and Take it down, after typing delete. A published review's or note's own button now says "Take it off the page", so Take it down means one thing on the desk.
- **The archive, messages.** On the thread (a button beside Publish) and in its ⋯ sheet, which also holds Close, Mark as about security or privacy, and Delete last in red. An archived thread leaves every list but Archived, whatever its status; Unarchive puts it back. Nothing changes for the sender, nothing is deleted, and the keeping rules are unchanged, so the privacy page is unchanged. A sender's answer in an archived thread brings it back to the lists, so it is not missed.
- **The archive, posts (the owner's addition).** The desk's own view only: the public board, a post's page and the roadmap show an archived post as before, and nobody is told; Take it down is still the way to remove one. It is kept in a table of its own, board_archive, which no public answer reads, and goes with the post.
- **The owner told on the site.** A notice of a new kind, "desk", in the owner's inbox: "A new message, M-4821." or "An answer in M-4821.", with Open to the thread on the desk. One a thread, which the newest replaces, seen once the thread is opened on the desk, and gone with the thread. It holds the reference and the topic, never the words, as the mail does, and needs no switch.
- **The Desk row.** Not in the menu's data or templates, since release 76 is laying the menu out again: `src/assets/js/desk-row.js` copies the Messages row (the <li> linking /you/messages/) right after itself, as Desk with "3 new", in You's panel and on the You section page. It is drawn only when GET /inbox/count, which the dot on You already asks for, carries `desk`, which the service sends for the owner's account alone; GET /desk/count says the same and answers 404 to anyone else. No page but /desk/ holds a word of the desk in its HTML (check-desk C). At 76's merge the row can stay a copy, or become a row in the menu's data shown only to the owner.
- **Migration 0048.** `messages.archived_at`, `messages.owner_read_at` and the table `board_archive`; additive only.
- **What's new.** No entry: the desk is the owner's own tool. check-changelog lists 77 in NO_ENTRY; CHANGELOG.md records it.

## Release 78, notifications on people's devices (https://claude.ai/artifact/WB7ny3A2rkzQyZHX79LQxp)

Asked by the owner on 16 November 2026: the site should send notifications to people's phones and computers (web push), so they come back to their inbox. Answered the same day: every recommendation, P.1 A to P.6 A. The drawings are the design.

- **Always.** Accounts only; off until a person turns it on, on each device; the browser asks only after a press of ours. The account service keeps each device's push address and keys, deleted when turned off, on signing out of that device, or with the account. The payload is encrypted for the device. A key pair for sending, set by the owner with `wrangler secret put`. No outside service.
- **P.1, A.** A switch for each kind, grouped in five rows: Duels and races, Replies to my messages, Asks from friends (on by default once push is on); Reactions and runs, Board news (off by default).
- **P.2, A.** Offered at the top of the inbox once something has arrived there ("Get these on this device?", Turn on, Not now; Not now hides it for 30 days), and always in Settings. Never on the typing pages.
- **P.3, A.** Who and what, never what was typed: "BraveFinch sent you a duel." Pressing it opens that notice.
- **P.4, A.** At most one every 15 minutes, more gathered into one ("3 new in your inbox"); quiet hours 10 PM to 8 AM in the person's own time, on by default and changeable; what arrives then waits in the inbox, with no notification later.
- **P.5, A.** On an iPhone or iPad in Safari, two short steps to add the site to the Home Screen, in place of Turn on.
- **P.6, A.** The owner's account gets a push for each new message on the desk, a kind of its own, on by default for the owner alone, riding on release 77's inbox notice.

## Calm raises for release 76 (16 November 2026)

Under the owner's rule (16 November 2026, M.1 A: every page a row), to what 76's own content measures, in both builds: each section page now lists every row under its group's name, so Learn's page grows the most (words 22 to 47 at 390 with accounts off, 23 to 48 with them; first-screen controls 13 to 17 and 14 to 18; 1.4 to 1.7 screens), and Practice, Library, Compete and You by their new rows and group titles; the header's Library and You panels at 1440 by their new rows (You 22 to 29 words off, 31 to 41 on); the guide's lines on where things are (84.8 to 85 screens at 1440 off, 94.1 to 94.3 on); and 76's entry on What's new. Every figure is in scripts/lib/calm/ceilings, raised with this note. The gate bottom-bar now waits for the typing engine before reading it after a second page load (a race on this machine, not a loosening). `search` fails one check here on main's own behavior ("/" during a first run), as the handoff of 16 November lists; 76 changed only search's words.

## Calm raises for release 74 (16 November 2026)

Under the owner's rule, to what 74's own content measures, accounts on: the guide's sentence on Count passages (119.8 to 120.1 screens at 390) and 74's entry on What's new (46.7 to 47.3 and 31.9 to 32.3). The privacy page, with its one added sentence at the end of the first item (74.1 A), stayed under its ceilings and has no small control; so did Settings and the book page. Accounts off: no raise.

## Calm raises for release 75 (16 November 2026)

Under the owner's rule, to what 75's own content measures, accounts on: the Classes row in Compete's Together group (Compete's page 38 to 39 words and 17 to 18 first-screen controls at 390; 41 to 42 and 16 to 17 at 1440), the guide's paragraph on classes (120.1 to 120.7 screens at 390, 94.3 to 94.8 at 1440), the privacy page's part on classes and the age question (3.8 to 4.1 and 3 to 3.3), and 75's entry on What's new (47.3 to 48 and 32.3 to 32.8). /classes/, /classes/class/ and /classes/join/ get their ceilings from their first measure. Accounts off: no raise.

### Release 75 at its merge (16 November 2026)

Classes sits in Compete's Together group after Teams, as release 76 left room for (S.7 A), so Groups' own Classes row, a stopgap until the menu had one, went. A class and Join a class are items of Classes: their way back is the layout's breadcrumb (menu-coverage, I), with a new title macro for item pages (`you.itemTitle`, src/_includes/partials/you/macros.njk). The privacy page's first item is main's line with 75's words, "or being in a class".

## Calm raises for release 70 (16 November 2026)

Under the owner's rule, to what 70's own content measures, accounts on: the Families row in Compete's Together group (Compete's page 39 to 40 words and 18 to 19 first-screen controls at 390; 42 to 43 and 17 to 18 at 1440), the guide's paragraph on families (120.7 to 121.1 and 94.8 to 95.1 screens), the privacy page's part on families (4.1 to 4.3 screens at 390, and its entry in the page's contents, 23 to 24 first-screen controls at 1440), and 70's entry on What's new (48 to 48.6 and 32.8 to 33.2). /families/, /families/family/ and /families/join/ get their ceilings from their first measure. Accounts off: no raise. At the merge, as for classes: Families sits after Classes in Compete's Together group, Groups' own Families row went, and a family and Join a family go back by the breadcrumb.

## Calm for release 77 (16 November 2026)

No raise in either build: every page the calm gate measures, the desk's own signed-out page included, stayed under its ceiling. The desk's signed-in views show only to the owner, out of the calm gate's reach; the gate desk checks them at 390 and 1440 px against a stand-in service.

### Release 78, as built (16 November 2026, `task/78-push`)

Where the board left it open, built without asking:

- **The groups (P.1).** Every inbox kind of today is in one of the five (`src/assets/js/social/push-rules.js`, KIND_GROUP, shared by the Worker, Settings, the inbox and `check-push`): Duels and races are race notices, duels, a duel's result, a declined handicap duel, group races, brackets and relays; Replies to my messages is the owner's reply to a message; Asks from friends are group invitations and asks to be study partners or to type a book together; Reactions and runs are reactions, phrases, runs sent to you, suggestions and achievements earned together; Board news is a post you follow changing. A kind in no group never notifies. The owner's own group, `owner`, has no kind yet (release 77 adds it: see below).
- **Settings.** Account has a Notifications row (signed in only), which opens a sub-page: On this device, then Tell me about with the five switches (and New messages on the desk for the owner's account alone), then Quiet hours, From and Until, every whole hour of the day. The board drew no quiet hours row; this is where P.4's "changeable" lives. The switches belong to the device, kept by the account service with it, not to a profile, so they have no default in Settings' table and no changed mark. The row shows On or Off.
- **The offer (P.2).** One row at the top of the inbox, as drawn, shown once the inbox has a notice, while this device is off, the service is ready, and the browser has not blocked notifications. Not now is kept in this browser (`gt:push-offer-later`). A refusal from the browser is said in place of the row ("This browser blocks notifications from this site. Allow them in the browser's settings to turn these on."); closing the browser's question leaves the offer as it was.
- **The words (P.3).** Each kind's line is written in `push-rules.js` (lineFor), from the sender's handle (or Someone, where the inbox would not name them), a group's name the site made, a message's reference, or a post's status, and nothing else: "BraveFinch123 sent you a duel.", "Someone raced your run.", "I replied to your message M-4821.", "A post you follow is now Planned.", "Your part of the relay in Calm Elk is open." The drawing's second line ("Words, 30 seconds.") and a group race's closing time are left out: the service does not know the device's speed unit or clock format, and a shorter line says who and what. The title is GuerillaType. Pressing one opens `/you/inbox/#notice-<id>`, which marks that notice and moves focus to it.
- **How often (P.4).** A device keeps two numbers: when it was last told and how many notices are held. A notice arriving 15 minutes or more after the last notification is sent at once, gathering any held ("3 new in your inbox."); one arriving sooner is held. The hourly sweep sends what has been held 15 minutes or more, so a held notice waits an hour at most; opening the inbox clears what is held. In quiet hours nothing is sent and the held count is cleared, so the hours never end in a notification about them; a push service is also told to keep a notification at most until the device's quiet hours begin (four hours at most). Quiet hours follow the device's time zone (IANA, with summer time), or its offset where the browser gives none.
- **Who carries it.** Only the push services of the browsers that have one are posted to (Google's, Mozilla's, Apple's, Microsoft's hosts), so the service never posts to an address a browser could be made to send. An account keeps at most 10 devices; the oldest goes first.
- **A device is a sign-in.** A device's row belongs to the session that turned it on (foreign keys to the session and the account, and explicit deletes besides), so signing out of it, Sign out everywhere, the session's end (30 days) and the account's deletion each delete it, and Settings on that device then shows Off. Signing in again on that device and turning it on makes a new row. Signing out also makes the browser forget its push address.
- **Not ready.** With any of VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY and VAPID_SUBJECT unset, GET and PUT /push/subscription answer 503 push_not_ready, nothing is sent, and the site offers nothing; an account service from before release 78 (404) reads the same. The public key reaches the site from GET /push/subscription (signed in only), not from the build, so a new key pair needs no rebuild.
- **The service worker.** `push` and `notificationclick` handlers, in the build with accounts only; the caching rules are unchanged.
- **Migration 0049** (0046 to 0048 are left for the releases built beside this one), also made on first use.

**P.6 at the merge with release 77.** The owner's group is ready and empty. When 77's inbox notice kind for a new message on the desk is merged, add its kind to KIND_GROUP in `src/assets/js/social/push-rules.js`, one line, for example `desk_message: "owner",` (with 77's own kind name), and check that the kind is also in KINDS in `workers/api/src/social/inbox.ts`. Its line is "New message M-4822: Problem." from the notice's data `{ ref, topic }` (ownerLine), and pressing it opens `/desk/#<the notice's ref>`, the message's id (ownerUrl); if 77 writes its data or ref otherwise, adjust those two functions. Until the line is there, `check-push` fails "every inbox kind is in a group", naming the kind, so it cannot be left out.

**The owner's steps by hand.**

1. Make the key pair, once, from the repository's root: `node scripts/push-keys.mjs`. It prints VAPID_PUBLIC_KEY and VAPID_PRIVATE_KEY and writes nothing to disk.
2. In `workers/api`, set the three secrets, pasting each value when asked:
   - `npx wrangler secret put VAPID_PUBLIC_KEY`
   - `npx wrangler secret put VAPID_PRIVATE_KEY`
   - `npx wrangler secret put VAPID_SUBJECT` (the value: `https://guerillatype.com/`, never an email address)
3. Apply migration 0049 with the others (`npm run db:migrate:remote` in `workers/api`), or let the first request make the table.
4. Keep the private key nowhere else. A new pair later stops every device's notifications until each turns them on again.

## Calm raises for release 78 (16 November 2026)

Under the owner's rule, to what 78's own content measures, accounts on: the guide's Notifications section (121.1 to 122 screens at 390, 95.1 to 95.8 at 1440) and 78's entry on What's new (48.6 to 49.5 and 33.2 to 33.7). Settings, the inbox and the privacy page stayed under their ceilings. Accounts off: no raise. The gate offline fails the same five checks on this machine on main itself (every page load after its server stops times out), so it is not 78's; it should be run on another machine. At the merge, the desk's notice (77) was joined to push: it is written outside putNotice, so noticeOwner calls the hook itself, and a sender's answer reads "An answer in M-...".

## Calm raises for the small fixes of 16 November 2026

The owner asked on 16 November 2026 for better formatting on Weekly leagues and on the desk, and said search was extremely slow. Accounts on: /leagues/ shows one more control in its first screen (8 to 9 at 1440, 9 to 10 at 390), its information button, now beside the title as on the other list pages, where before it showed only once the league had loaded; and the entry "Small fixes" on What's new (33.7 to 34 and 49.5 to 49.8 screens). Accounts off: What's new by the same entry's search line (26.8 to 27.1 and 18.6 to 18.8 screens). The desk is out of the calm gate's reach signed in; the gate desk holds its chips to one line across the list, every label whole, with no ellipsis. Search: entries made once per load, a growing query scores only the last one's matches, one search a frame, and the search page draws a group's first 50 with Show all (the gate search pins it).

## Settings opens faster (16 November 2026)

The owner said Settings loaded slowly. Measured at a phone's CPU (4x) on the live site, Settings was ready at 3.4 s against 2.4 s for the privacy page: 70 KB compressed and 8,600 elements against 30 KB and 820. More than half of its 541 KB were the theme picker's 188 cards (139 KB) and the ~400 hidden picture credits (155 KB), both one level down. The cards are now drawn by settings-themes.js from one row of data each (#theme-grid-data), and only the chosen picture's credit is drawn, by settings-boot.js, from the lists the build reads; the page is 304 KB (55 KB compressed). On a 100 ms network its scripts now start at 1.3 s, not 1.8 s. What remains is the chain of modules every page loads one level at a time; preloading it would help every page, and is a change of its own. The /search/ page's styles left global.css for a bundle of their own (pages/search.css), since global.css had reached its 42 KB budget (now 41.7 KB). Calm: What's new rose by the entry's two lines (accounts off 27.1 to 27.3 and 18.8 to 19 screens; on, 49.8 to 50.1 and 34 to 34.2).

## Release 81, the leaderboards hub (16 November 2026)

Asked by the owner on 16 November 2026: "Leaderboards goes straight to 15s test leaderboard and then requires users to filter to see other leaderboards. We need that to be a main hub for leaderboards that shows all available leaderboards so folks can use that feature easily. Make it world class and best in class." The owner asked for it built and live, so there was no board; each decision below was made the way the recent boards answered the same kind of question (release 31's L1 to L10, release 76's M.1 to M.6, the quiet standard). It settles TODO's "Leaderboards easy to browse" for moving between the boards' tests and languages; layouts, windows and quote boards stay in a board's Filters.

- **H.1 One page, two views.** /leaderboards/ with no board in the address is the hub; /leaderboards/?board=<id> is a board, exactly as before, so every old link, share and pin still opens its board. One line of inline script sets `data-view` on the page before anything is drawn, so neither view flashes into the other. An address with `?period=` but no board, which no page wrote, now opens the hub.
- **H.2 Five groups, grouped lists.** Today, this week, and this year (Daily 50 words, Weekly challenge, Text of the year: the texts everyone types the same, first, since they change soonest); Timed (15 seconds to 10 minutes, then 60 seconds with punctuation and numbers); Words (10 to 500); Quotes (short, medium, long); Code (one per code word list, named by its language: "Python"). `HUB_GROUPS` in lb/boards.js; every test in exactly one group. The rows are the site's grouped list (M.1's form), not a card grid: the same visual language as Compete, Ranked runs and Weekly leagues, and 39 rows read faster as a list. The five-rows-a-group rule of M.1 is for menus, not for this page's catalog of boards.
- **H.3 A row.** Its name; under it this period's leader as a place on its medal's color, the handle and the speed in the reader's unit to one decimal, as on a board; at the right how many people are on it ("12 people", the board's own word) and, signed in and on it, "You: 3rd"; a chevron. The whole row is one link to its board (N3). Nothing ends in an ellipsis and nothing wraps into chips: names and handles wrap as words.
- **H.4 No Play on the hub.** A second control on 39 rows would double the page's controls (calm's first-screen count) and split each row's target. Play stays on the board, one press away, by the same address; an empty board's line invites the run ("No runs yet this week. Be the first.").
- **H.5 The period.** Each row is the period its board opens on (this week for a test and the weekly challenge, today for a daily board, this year for the text of the year: `openPeriod`, as Ranked runs counts places), said once in the footnote under Language. Windows stay in a board's Filters (L1, L2).
- **H.6 Language.** One Language row at the top, English first in the list as Filters has it. It changes only the boards that have languages; with another language the footnote adds which stay English. The choice is remembered on this device in tt:lb-lang, the key Filters and Ranked runs already share, so all three agree. Before any choice it is the language of the person's word list setting when that language has boards, else English.
- **H.7 One request.** GET /lb/hub?lang= answers every board of the language in one SQL statement (window functions: each board and period's rows numbered by speed then time, as a place is counted, and counted). Signed out it is sent without credentials, public and cached for a minute like a board; signed in it carries the session for your place and your blocks, private. Limited per person or address as the board is. A leader is a place, a generated handle and a speed; no free text. The people you blocked are passed over for the leader, who keeps the board's rank, and the count still counts them, as a board's total does.
- **H.8 Without the service's answer.** Every row is in the markup with placeholders the height of its figures, so the answer moves nothing (the gate measures it). An older service answers 404: every board by name, no figures, and nothing says anything is wrong. Unreachable: the names, and "The boards could not be reached. Check the connection and try again."
- **H.9 Back.** The hub goes back to Compete; a board's first link is "All leaderboards", back to the hub. Filters on a board is unchanged.
- **H.10 Words.** The page's description, a paragraph in the guide's How ranking works, the privacy page's "Looking at the boards" (what the first page asks for; `check-share-copy` changes with it), What's new (release 81, order 95, accounts only, since the page is built only with accounts) and CHANGELOG.md. `check-changelog` waits for 79 and 80.
- **Layout.** One column on a phone. From 900 px the groups flow in two columns, each kept whole, with Language over the first.
- **Gate.** `check-leaderboards-hub` (node always; browser with accounts against a stand-in service), in release-check's BOTH_BUILDS; `check-leaderboards` B opens the hub, then a board from it, against the real Worker. Worker tests in workers/api/test/lb-hub.test.ts. Calm: no ceilings written; the merge raises /leaderboards/ by what the hub measures (its rows, names and the Language control replace the board's first screen with the account service unreachable). Measured on the branch, accounts on, 390 and 1440: no small control and no tiny text (the page stays final); words 120 and 123 (ceilings 29 and 32), first-screen controls 19 and 32 (9 and 8), screens 3.4 and 1.9 (1.4 and 1.3). With the service unreachable the rows show their names only, so the words are the 39 board names, the five group titles, Language and its footnote, and the one line saying the boards could not be reached.

## Calm raises for release 81 (16 November 2026)

Under the owner's word of 16 November 2026 ("a main hub for leaderboards that shows all available leaderboards"), to what the hub itself measures, accounts on: /leaderboards/ now lists all 39 boards in five groups, each a row with its leader, its count and your place (words 29 to 120 at 390 and 32 to 123 at 1440; first-screen controls 9 to 19 and 8 to 32; 1.4 to 3.4 and 1.3 to 1.9 screens). The page stays final: no small control, no tiny text. 81's entry on What's new: 50.1 to 50.6 and 34.2 to 34.6 screens. Accounts off: no page, no raise.

## Release 82, Dialogue mode (16 November 2026)

The owner asked on 16 November 2026: "develop a 'Dialogue' mode which only shows dialogue entries from our library books and short stories", and wants it live. No board: the open questions were decided in the building, as below (`task/82-dialogue`).

- **Where the passages come from.** The short stories, and the books on the site whose genre is fiction, adventure, mystery, science fiction, fantasy, gothic, children's, short stories or fables (scripts/lib/book-facts.mjs with src/_data/bookMeta.js). Not speeches, plays, poetry or songs, which are not read at all, and not essays, philosophy, lives, travel, science or other nonfiction, whose quotation marks are mostly quotations, not talk. A book held back (bookDrafts.js) gives none.
- **What dialogue is.** Double curly quotation marks only. A paragraph speaks when it opens with a quotation mark or its quoted words are at least half of it; a long speech printed over several paragraphs (an opening mark on each, a closing one on the last) counts. A passage is an exchange, a run of speaking paragraphs with no narration between, taken from its first paragraph: whole when it fits a length, or as much of its start as fits, ending where a speech ends. It never starts in the middle of a sentence or of a speech begun before it, and never ends on a line broken off with a dash or "...". A single speech needs its "said X" (words outside the marks) and is not a thought ("she thought"). At least 12 words. Books that print their talk in single quotes or straight quotes give nothing: telling a closing single quote from an apostrophe is guesswork.
- **Clean.** A paragraph with a chapter heading, a footnote mark, markup ([ ] { } < > | _ * # and the like), a straight double quote, a line of verse, a paragraph mostly in capitals, a character no key types (util/typeset.js, typedOk), or a word of more than 20 characters (words joined by dashes count as one: the typing surface never breaks a word, and a 320 px phone's line holds 21) is left out, and so is any passage it would be in. The words are the edition's own, untouched, with their punctuation, curly quotes and dashes; `check-dialogue` holds each passage to its work's paragraphs letter for letter.
- **The word filter does not apply** (CLAUDE.md: it never touches books). Passages are chosen, never changed, so a passage may hold what its novel prints, dialect and the period's slurs among it, as the book's own page does. If the owner wants a passage kept out, the place is a list of ids to leave out in scripts/lib/dialogue.mjs; there is none yet.
- **Lengths.** By characters, the speeches joined by a space as they are typed: short under 250, medium under 500, long up to 900, none under 80; and any. Longer than a quote's (short under 80, medium under 200), because an exchange is longer than a line. The bar names them Short, Medium, Long and Any, as quote mode names its own.
- **An even spread.** Each work gives at most 3 short, 2 medium and 1 long passages, picked evenly through it (the longest first), one to an exchange, so a long novel does not crowd out a story. The same words in two works (a story that is also in a collection) are kept once, the story's first. At the build of 16 November 2026: 9,103 passages from 1,630 works (496 stories and 1,134 books): 4,557 short, 3,051 medium, 1,495 long.
- **The data.** Written at build time in the pass that writes every book's parts (writeBookParts hands each story and book to scripts/lib/dialogue.mjs, so no file is read twice; about half a minute of work) to /data/dialogue/0.json to 63.json, a passage in the file its id hashes to (engine/dialogue.js, as the quotes' 64 files are). About 5 MB in all, 59 to 92 KB a file, about 28 KB compressed; a test fetches one file, picked at random, and the next passages come from the same file. Each passage carries its id (slug.chapter.paragraph), kind (book or story), slug, title, author, chapter index and title, the reader's page that holds it, its first paragraph's index, and its paragraphs. 64 files is the file count it costs under Cloudflare Pages' limit.
- **A test, as a quote is.** Dialogue sits beside Quote in the mode bar, before the thin line, and keeps a personal best for each length, by the length of the passage typed (`dialogue:medium|-|-|rule|layout`; a run records `len: "g:medium"`), with the same rules as a quote: typed to its end, no pause, any length; Repeat sets none. The stats page lists the bests under Dialogue, and history shows "medium dialogue". It is a library text: a plain letter types its accented form, and the plain keys type the curly quotes and dashes.
- **Settings that apply.** Tape, the test rules and the view modifiers work as on a quote, and Memory too; the modifiers that change words do not ("A dialogue passage keeps its own words."). Punctuation, numbers and the word list do not apply, as for a quote.
- **One passage a test.** Each speaker's turn is a line of its own, crossed with one typed space, as a book's page is. Restart, Next passage on the card and auto-advance bring another of the same length; ?did= opens one passage by its id (the gates use it), and Next from it brings any of that length. No Previous, no Search, no Read and no "Share this test" in this release: quote mode's trail and search are its own, and a shared test needs the share link's rules to learn a new mode. A shared run carries its words in the link, as any text the card does not name does.
- **The credit.** While typing, the caption under the text names the author and the work, as for a quote. After the run, the card's Details has a Source row: "From *Title*, by Author, Chapter. Read it in the book" (or "in the story"); the title opens the work's page and Read it in the book opens the reader at the passage's chapter and page (#ch=&page=). A chapter title is named when it is 70 characters or fewer. The first screen of the card gets no new line: the owner's rule of 7 November 2026 keeps credits out of the way, and the card's quiet standard holds.
- **The first paint.** As for a quote: the page's head asks for one dialogue file at random (early-data.njk), the early script draws a passage of the remembered length with its caption before the modules arrive (typing-shell.njk), and the page types that very passage, so nothing moves while it loads (`check-practice-shift` has a dialogue variant). The length is remembered in tt:first-test as `dl`.
- **The way in.** A row, Dialogue, in Practice's Type a test, after Today's quote (4 of its 5 rows), opening /practice/?mode=dialogue; the menu's total grows by that row in both builds. The phone sheet's modes are four to a row: the four tests, then zen, adaptive and letters. With the new mode in the bar, a quote test's Options shows its icon alone at every width (its name kept for a screen reader; a quote names no word list, so the button held only the word), and between 1,024 and 1,200 px the choices sit a little closer, so a quote test with its five lengths, its three actions and Read stays on one line from 1,024 px to 1,440 px. The command line knows "dialogue" and each length; Pin and Recent keep a dialogue test as a test.
- **Words.** The guide's Practice modes has a Dialogue part; What's new has release 82's entry.

## Calm raises for release 82 (16 November 2026)

Under the owner's word of 16 November 2026 (a Dialogue mode), to what 82's own content measures, in both builds: Dialogue's button among the modes (one more first-screen control at 1440 on the test pages, /, /practice/, letters, a right-to-left list and a test's link; one more word and control in the test's setup on a phone), its row in Practice's Type a test (one more word on /menu/practice/), the guide's part on Dialogue (107.8 to 108.6 and 85 to 85.6 screens off, 122 to 122.8 and 95.8 to 96.4 on) and 82's entry on What's new (27.3 to 28 and 19 to 19.4 off, 50.6 to 51.3 and 34.6 to 35.1 on). Every figure is in scripts/lib/calm/ceilings, raised with this note. Dialogue passages keep their books' own words, as the word filter's rule for literature has it (CLAUDE.md): some keep period dialect or slurs as printed; an id list in scripts/lib/dialogue.mjs can hold any back.

## Small fixes of 17 November 2026

Search: after the first letter a phone took seconds before it let a second one in (owner, 17 November 2026). The texts are now read by a worker (src/assets/js/search-data-worker.js), which hands back only the fields search reads; their entries are made a few milliseconds at a time; ASCII text skips the slow fold; and the dialog sorts and makes only the rows it shows. At a phone's speed (CPU 6x) one pause of about a quarter of a second remains while the texts arrive, from handing them to the page; doing the whole search in the worker would remove it, and is a change of its own. Also: an empty list with nothing chosen says only its own line (util/list-controls.js); the You head starts hidden when it was empty last time and this browser has no picture or handle (tt:you-head); check-long-text types each character by its plain key. Calm: What's new rose by the entry (28 to 28.3 and 19.4 to 19.6 off; 51.3 to 51.6 and 35.1 to 35.3 on).

Search, again (owner, 17 November 2026: "Search still takes too long on second key press"; `task/search-worker`). The texts' index and their scoring now live in a module worker, src/assets/js/search-worker.js, in place of search-data-worker.js: it fetches the files, makes the entries and answers each query ({ id, q, top } for the dialog, { id, q, per } for the search page, { id, q, kind, from } for Show all) with plain rows and a count. The pure parts (low, fieldScore, quoteRows, textEntries, the index with its narrowing) are one module, search-core.js, which the worker and search.js both import; where a module worker cannot run, search.js uses it on the page as before. The page keeps the pages and the commands and draws them at once on each key; the texts join when the worker answers, if the field still holds that query; the counts said and shown count everything. Measuring showed two more causes on the page's thread, both fixed: the command line read and parsed the whole profile once for each of ~2,000 choices on every key (menusOn inside the loop), and again for every command it described; it now reads it once a search (profiles.js readingOnce), describes only what can be shown, skips NFD for ASCII, and makes its index in slices. And the search page laid out 650 rows at each key: a group out of sight now waits (content-visibility). check-search waits for the row it expects where the worker answers. Measured with Playwright at CPU 6x, 390 px, "/" then "t", then "h" 300 ms later (/search/: the field, "t", "h"); long tasks are the page's thread's, from the first key on. Dialog, empty profile: second key shown after 117 to 146 ms with long tasks of 53 to 215 ms before; 40 to 45 ms after, and the only long task is the first key's own (53 to 60 ms, the list's first layout). Dialog with a 0.7 MB profile (5,000 runs): 21 seconds for the second key, two tasks of 10 to 11 seconds, before; 44 to 58 ms after, the first key's own task (56 to 61 ms) and once a 51 ms one. Search page: 392 to 407 ms for the second key with tasks of 356 to 458 ms before; 11 to 69 ms after, with no long task.

## Plays as a row of Short texts (17 November 2026)

The owner, 17 November 2026: plays were hidden in the Collections page all alone; list them in Short texts. Library's Short texts now holds Plays (/plays/) in place of Collections, the Collections page is gone, and /collections/ answers with /plays/ (src/_redirects; /collections/shared/, a shared list of quotes and the rest, is untouched). The site map and the guide link Plays. A play's page is now an item of a menu row, so it has the breadcrumb back to Plays: one more first-screen control at 390 (16 to 17 off, 17 to 18 on), raised with this note. check-plays now holds the redirect and the site map; its check that each play's JSON is what import-plays.mjs makes fails on this machine on files this change does not touch, as check-facts's does.

## Release 84, ninety minutes before any leaderboard (17 November 2026)

The owner decided on 15 November 2026 (TODO.md, "Ninety minutes before any leaderboard") that a person's runs are placed on a leaderboard, any board, only after they have typed for 90 minutes in all, counted over all time typed in the account's synced profiles, in any mode, with every placed run still checked by replay; and gave the word to build it on 17 November. No board: the open questions were decided in the building, as below (`task/84-ninety-minutes`).

- **What counts.** Every day's time typed in runs (`daily[day].timeMs`, which every run the recorder saves adds to, in any mode, apart from a run flagged at over 285 wpm) and in games (`daily[day].gameMs`), in every profile in the account, as Stats and the daily goal count minutes. A profile kept on one device only does not count, since the owner's rule is the account's synced profiles. A day counts for 24 hours at most, so one copy cannot claim a year in a day.
- **Where the service reads it, and its limits.** The service never takes a number for it. Each device's copy of a profile, which the account already keeps for sync, carries that device's own part of each day (`own.daily`, sync/merge.js ownOf); the profile's daily totals are the sum of those parts. So the Worker reads the copies it holds (`profile_blobs` and R2), sums each copy's own days (engine/ninety.js, typedMsOfCopy, shared with the site), and stops at 90 minutes. Chosen over the alternatives: a figure sent with the ticket or the run would be made up on the spot; the profile facts of release 61 are switched off by Count my visits, Do Not Track and Global Privacy Control, so some people would never reach 90; the lifetime total (`lifetime.totalMs`) leaves out games; and the server's own record of replayed runs holds ranked runs only, not "any mode". Limits, written in lb/ninety.ts: a copy is still written by the person's browser, so a script could forge one, which is no worse than before (the 24 hours of an account's age hold, and every run placed is replayed); typing counts once it has synced (a device sends its copy about 20 seconds after a change, or when the page is left), and the ranked run's next ticket syncs first so it counts the run just typed; a copy over 16 MB inflated, or not one the site writes, counts nothing.
- **What is kept.** Nothing of the count. Once an account reaches 90 minutes, one mark, `lb_ready (user_id)` (migration 0051, also made on first use), and the copies are never read for this again: 90 minutes typed stay typed, even if a profile leaves the account later. The mark goes with the account. Remove my entries leaves it, since it is not an entry. The service reads the copies only while an account is under 90 minutes, when they are small.
- **A ranked run typed before the 90 minutes is not placed, now or later** (the plainer rule, recommended and built). Keeping it to place later would mean storing runs and their keystroke logs for people on no board, placing them into windows that may have closed by then (a daily board of last week, a week already in Most improved and the leagues), and a place that appears without a press of Submit, which the boards never do. Not placed means what the card says is what happens. The run still counts toward the 90 minutes, as any typing does.
- **Where the rule stands.** A ticket for any board is still given under 90 minutes, so the ranked run can be typed, and its answer carries `wait: { leftMs, minutes }`. The weekly hour's ticket is refused (403 `not_ninety`) before its one start a week is written, so nobody spends the week's start on a run that cannot count. Every submission, a quote's own board included, is refused (403 `not_ninety`, with `leftMs` and `minutes`) before its ticket is spent, so the rating, Most improved, the leagues, a rival, teams, the group league and a shared boss, which are all fed from an accepted submission, follow the same rule. Entries already on a board stay; accounts are not live yet, so there are none.
- **The words.** One line everywhere a person meets it, from engine/ninety.js: "12 minutes more of any typing, and your runs go on the boards." ("1 minute" for one, minutes rounded up). "Runs" rather than "ranked runs", because a quote's own board takes any run of the quote. The ranked run's card: "Not submitted: this run counts toward your 90 minutes, not on a board." and the line with this run counted, or "That makes 90 minutes, so your next ranked run can go on the boards."; no Submit, and See the board first. A quote's card: the line in place of Submit. A board: "You are not on this board yet." and the line, in your own row's place (GET /lb/ready, asked once). The Ranked runs page: the line under the list (from GET /lb/mine). The weekly hour: the line on the ranked panel, with Weekly hour and the unranked text. An older service says nothing and is taken as there.
- **Words elsewhere.** The guide's Ranked runs names the rule, and How ranking works has a paragraph on it; the public page's "because the server never reads your synced data" became "because the server does not check them", since the server now reads one thing from the copies. The privacy page has a paragraph, The 90 minutes before the boards, under the leaderboards. What's new has release 84's entry.
- **Calm.** No ceiling was raised; the gate `calm` was not run for this release.

## Calm raises for release 84 (17 November 2026)

Under the owner's rule, to what 84's own content measures, accounts on: 84's entry on What's new (51.6 to 52.2 and 35.3 to 35.6 screens). The guide, the privacy page and /ranked/ stayed under their ceilings. Accounts off: no raise.

## Release 83, Add friend in plain sight (17 November 2026)

TODO's "Add friend, in plain sight" (the owner, 15 November 2026): a public profile has a clear Add friend button, a friend request, and so does every other place a handle shows where it makes sense; one press sends the request, and the button then says it was sent. On 17 November the owner asked for it built and live, so there was no board; each decision below was made in the building (`task/83-add-friend`).

- **AF.1 What a request is.** A friend has been a follow returned since M9 (social/routes.ts), and a follow is one-way and told nobody. So a request is a follow not returned yet, and Add friend builds on that rather than a second kind of tie: it follows, and adds what was missing, a notice in the inbox of the person asked. Accept is the same press from the other side (a follow returned). The People page's lists, the friends filter, the feed and everything else that reads "friend" work unchanged. A follow made before release 83 (or by the plain route, which stays for older pages) is a request without a notice: it shows under Friend requests on Friends and under Followers on People.
- **AF.2 Routes.** POST /friends/:handle/ask (Add friend, or Accept: answers `friends` or `asked`), POST /friends/:handle/decline, and GET /friends/state?h=A,B (where you stand with each of up to 100 handles: none, asked, asks_you, friends; your own handle, unknown ones and anyone blocked either way are left out, so a page shows nothing for them). All three are above /friends/:handle, need a session and a trusted origin, and go through the social limiter.
- **AF.3 A notice of its own kind.** `friend_ask`, which names who asks, since asking is their own choice to be known to you (a stranger's race notice still says Someone), with their picture by release 41b's rule. It holds nothing else. It shows while their follow stands and is not returned (STANDING), so accepting, withdrawing (Unfollow on People) or a block takes it away with no second write. It needs no switch, as asks from friends need none: one person reaches your inbox with a request at most once in 30 days, and a block stops them. It notifies devices in the asks group, renamed "Asks and friend requests" (it was "Asks from friends", no longer true), with "BraveFinch asks to be your friend."
- **AF.4 Decline.** Ends the request: their follow of you goes, and the notice. They are not told: their button keeps saying Request sent until 30 days have passed, so a decline looks like a request not answered yet. Nothing undoes a friendship from here; that stays Unfollow on People.
- **AF.5 Limits.** Each request is one of the day's 20 sends (release 39's Limits, inbox.ts spendSend), spent only when a notice would go. A new table, friend_asks (migration 0050, also made on first use), keeps one row a pair: who asked whom, when, and whether it was declined. A request reaches an inbox at most once in 30 days however often it is withdrawn and sent again (the follow still goes, quietly), and a declined one stays declined for those 30 days. The hourly sweep deletes a row 30 days after it was made; becoming friends and a block delete it at once; the account's deletion takes it by the foreign keys. At most 100 friends and requests together, the old limit of 100 follows.
- **AF.6 The button's four words.** Add friend (nothing between you; filled, the primary look where the place had one); Request sent (you asked, or they declined in the last 30 days); Accept request (they asked you; a press makes you friends); Friends. Request sent and Friends are quiet (not filled) and aria-disabled: they keep focus and their place, say what they are to a screen reader, and do nothing when pressed. A press says what happened in the place's status line ("Request sent. BraveFinch finds it in their inbox.", "You and BraveFinch are friends."). One module, social/add-friend.js, in place of social/follow.js.
- **AF.7 Never shown** on your own handle, for anyone either of you has blocked (the service leaves them out), or signed out where there is no room to explain. Signed out it says "Sign in to add friends", a link to Sign in, on a public profile (as Follow was, P3) and in a leaderboard row's sheet (on a line of its own under Watch and Race, since it does not fit beside them at 390 px); on a run's row on /r/ there is nothing signed out, as the row is narrow and the run is the point of the page.
- **AF.8 The places.** A public profile, in Follow's place. A leaderboard row's sheet, in Follow's place, asked for when the sheet opens, once a handle. A run on /r/ that names its typist (a shared run, or one opened by Watch), in Follow's place; a friend there still sees "Your friend" under the handle, as since 41b, which says Friends in so many words. Each member of each of your groups but you, beside their time this week, all asked in one read after GET /groups (Friends shows for friends there too: the owner's rule, so the list is plain about who is who). A duel's result, and a bracket duel's, after the run is sent: the one you dueled, with the button (a plain duel is always between friends, so it says Friends; a bracket's may be with anyone in the group). The friends feed holds only friends' events, so the button would say Friends on every row: instead Friends opens with **Friend requests**, the people who asked you, with Accept and Decline, shown only while there are some. People's Add by handle sends a request ("Add friend"). The inbox's notice has Accept and Decline.
- **AF.9 Not on the leaderboards hub.** Each hub row is one link to its board (H.3, N3); a second control in it would split the target. A leader's row on the board, one press away, has the button in its sheet.
- **AF.10 Words.** The privacy page (Reports, blocks and friends; the inbox's list, its switches paragraph and the day's 20; How long), the guide (Friends, A friend's run, a row's sheet, the notifications switch), the inbox's and Friends' help, What's new (release 83, order 98, accounts only: every place is built only with accounts) and CHANGELOG.md. `check-share-copy` changes with the privacy page; `check-push` with the group's name; `check-social` with People's message; `check-leaderboards`, `check-public-profile` and `check-you-picture` with the button's words.
- **Gate.** `check-add-friend` (node always; browser with accounts against a stand-in service: a profile signed out, signed in, a friend's, someone blocked, your own; a row's sheet signed in and out at 390 and 1440 px; the inbox's Decline; Friend requests' Accept; a group's members), in release-check's BOTH_BUILDS. Worker tests in workers/api/test/friend-asks.test.ts. `check-changelog` waits for 80 and 84, built beside this one. No calm ceilings were written on the branch.
- **Owner, by hand.** Migration 0050 with the others (`npx wrangler d1 migrations apply` in workers/api, remote), and the Worker deployed with the site (the table is also made on first use). The routes are new: until the Worker is deployed, the buttons show Add friend for everyone and a press answers that the handle cannot be added.

## Calm raises for release 83 (17 November 2026)

Under the owner's rule, to what 83's own content measures, accounts on: the guide's words on friend requests (122.8 to 123 screens at 390) and 83's entry on What's new (52.2 to 52.9 and 35.6 to 36.1). The privacy page, profiles and the leaderboard stayed under their ceilings. Accounts off: no raise.

## Release 80, a quieter test header

The owner's request of 16 November 2026 (TODO.md, "A quieter test header"): on a phone the mode label was cut off ("Time · 1…"), Restart showed before anything was typed, the ⋯ menu could go, and on a computer the header should fade during a run as on a phone, leaving a few controls. The board is https://claude.ai/artifact/9yoPF61CHsL7HDuCbURjh3, with drawings of the phone and the computer before and during a run.

**The owner's answers of 17 November 2026: every recommendation, H.1 A, H.2 A, H.3 A, H.4 A, H.5 A, H.6 A.**

- **H.1 A, the phone before a run.** The header holds the mark, the mode label in full ("Time · 15 s", "Dialogue · medium"), sound and the Menu. Restart is not shown until typing begins; then the label fades (200 ms) and Restart, Pause and End test take the room it leaves. Never an ellipsis.
- **H.2 A, the ⋯ menu goes.** What sets up a test (Modifiers, Test rules, Tape, Auto-advance, Pin) is in the sheet the label opens, and on a computer in Options, where the bar's Options already opened. Pause and End test are the run's own controls (H.3). Search, Settings, the guide and feedback are in the main menu. Suggest to a friend is on the results card, beside Share.
- **H.3 A, a computer during a run.** At the first key the site's header and the mode bar fade out over 200 ms (at once with reduced motion), with no layout shift; one quiet line stays above the text with the live timer or word count, Restart, Pause and sound, in the muted grey.
- **H.4 A, bringing it back.** A mouse move, Esc, Tab into it, or the run's end, as the mode bar came back before.
- **H.5 A, sound in reach.** In the phone's header, and in the run's line on a computer.
- **H.6 A, the narrowest phones.** Under 360 px, if the full label does not fit, the mode's name goes and the length stays ("120 s", "50 words"; "Quote", "Zen" and "Dialogue" keep their names). Never an ellipsis.

**As built (`task/80-quiet-header`), and the decisions made in the building:**

- **Sound is one button with two jobs.** The site had no sound button beside the test, only the background sound's, shown while a background sound is chosen. The new button is the Sound switch the menu and You's panel have (every sound on or off, `soundMuted`, nav.js's `[data-sound-switch]`), and while a background sound is chosen (html[data-bg-sound]) the background sound's own button (play and pause) stands in its place instead. Both draw a speaker, so two side by side would be two speakers; one place keeps one. Turned on with nothing chosen, it chooses the first key sound, as the menu's switch does.
- **The run's line is the line above the text.** On a computer the timer already had a line of its own between the bar and the text; Restart, Pause, End test and sound join it at its right, from 768 px, while a run goes (paused included). Their room is kept before and after the run, unseen, so the readouts never rewrap at the first key; each is a 44 px target reaching 2 px past the line's 40 px, so the line keeps its height. The board's line names Restart, Pause and sound; End test is in it too, because H.2 sends End test to the run's own controls and a mouse user has no other.
- **While the bar is back during a run, it holds none of them.** A mouse move brings the header and the bar back; in the bar the mode controls, Restart and sound stay out of sight (their room kept), so the only Restart, Pause, End test and sound are the run's line's, and nothing appears twice or vanishes under the pointer. The text's own actions (Previous and Next quote, Skip sentence, Skip paragraph) and Read stay in the bar. The bar's own Pause and End test (the owner's request of 8 November 2026) are now a phone's alone.
- **What brings them back.** Opacity alone fades the header and the bar together (`body[data-running]` on a page with the test bar, 768 px and up), so nothing moves. They come back on a mouse move (nav.js's header[data-awake]), on focus inside either, and when the run ends; Esc ends a run, so it brings them back too. Tab from the text goes first to the run's line (Tab, then Tab, as before); the header is reached after it. Pausing does not bring them back: H.4 does not list it.
- **On a phone, Restart, Pause and End test stand left of sound,** in that order: Pause, End test, Restart, then sound and the Menu. They stand beside the actions group without taking room in it, as Pause and End test did, so sound and the Menu never move; the label keeps its room, faded, so the row keeps its width. Under 360 px a book's Read still steps aside during a run.
- **The short label (H.6).** Both scripts that write the label (the early one under the bar and practice-boot.js) keep the whole label and the short one (data-full, data-short); `window.ttFitSummary` shows the whole one, and under 360 px, if it overflows, the short one; it runs on each write, on resize and when the fonts arrive. Short labels: "120 s" (or "10 min", "1 h"), "50 words", "Quote", "Dialogue"; zen, adaptive and letters are one word already. The label clips rather than ending in an ellipsis.
- **A test with no modes to choose has Options too.** A lesson, a drill, a book, a text of your own, a challenge or a ranked run had no Options, and More held its rules and modifiers. Now the bar holds Options alone for them (on a computer, beside Restart; below 1,024 px the sliders alone, which open the sheet with the same lists), without punctuation, numbers or the word list. A ranked run or a duel shows no Rules or Modifiers row, as before.
- **Where the rest of More went.** Settings, in You's menu and the phone's Menu; Search, in the header (the phone's Menu); the guide and Contact, at the foot of every page and in the phone's Menu. Send feedback stays in the card's Details. Suggest to a friend is a row of the card's More after Share (and Send to a friend), for a timed or a words test of the site's own lists, signed in, in a build with accounts, as it was in the test's More. Auto-advance, Tape and Pin are switches in a third group of Options, after the rules and the modifiers.
- **Mid-run setup.** On a computer Options is hidden with the mode controls during a run, as the modes were; More used to reach Auto-advance and Tape mid-run. A run ends or restarts first.
- **Keyboard shortcuts.** None opened More or its rows. The `?` list's line for Esc with Quick restart on Esc said "End test, in More"; it now says to press End test while you type. Settings' Auto-advance line names Options; the empty Pinned page names Options; a toast that named "On-screen keyboard in More" names Settings, Keyboard.
- **Gates.** `check-quiet-header` (new, in both builds) holds H.1 to H.6 at 320, 390 and 1440 px, with no layout shift as the header fades and comes back. `check-mode-bar` (J, L, O, Q), `check-quick-menu`, `check-auto-advance`, `check-background-sound`, `check-bottom-bar` (F), `check-overlay-panels`, `check-pinned`, `check-long-text`, `check-search`, `check-settings-effects`, `check-suggest-handicap`, `check-alignment`, `check-leaderboards`, `check-read-mode`, `check-custom-chapters` and `check-item-pages` follow the change. calm's state "the test's More menu" (open-more) is gone with its ceilings file; Options and the phone's setup sheet hold three more rows, which their ceilings may need raised under the owner's word.

## Calm raises for release 80 (17 November 2026)

Under the owner's answers of 17 November 2026 (H.1 A to H.6 A), to what 80's own changes measure, in both builds: the sound button in the bar beside Restart (one more first-screen control at 1440 on a lesson, a book and a ranked run), the More menu's setup items (Auto-advance, Tape, Pin) in Options at 1440 (10 to 13 words, 5 to 8 controls) and in the test's setup sheet on a phone (25 to 28 words, 18 to 21 controls, 0.7 to 0.9 screens), the guide's words on the bar, and 80's entry on What's new. Every figure is in scripts/lib/calm/ceilings, raised with this note. overlay-panels with accounts on fails one check on main as here: the guide's ids #notifications (78) and #people-like-you (61) are also ids on pages it can open over; a fix of its own.

## Release 87, a qualifying run is offered to its board

The owner asked on 17 November 2026: "if a user on the main page selects a mode and has the correct settings for a ranked run they should be offered to submit their run on the results page when done. That way users don't necessarily have to go to the exact ranked run they want to do; the system just knows their run qualified and offers it to them." No board: the questions were decided in the building, as below (`task/87-qualifying-runs`).

- **Why a ticket first.** A board's run is checked by the account service replaying the keys against the text it chose itself, from a ticket's seed (workers/api/src/lb/routes.ts, ticket and submit). A test whose words the browser chose cannot be checked fairly, so a test cannot be found to qualify only when it ends. The page gets a ticket for the board before the test is drawn and types that board's text (engine/ranked.js rankedText) in place of its own; the run is then a real ranked run, typed on the main page with nothing looking different. No change to the Worker: the ticket, the submission and the replay are the ranked run's own.
- **What qualifies** (src/assets/js/lb/qualifying.js, qualifyingBoard; pure, held against every board by the gate). A test from the mode bar (`plainTest`, and not a daily or hourly text, word practice, a Repeat, dictation, endurance or the layout cycle), in Time or Words (not tape), of a board's exact length; the word list `<lang>-1k` of English or a language with ranked words, or a code list's 60 seconds; punctuation and numbers both on for a 60-second board (in every language, as the boards are) and neither otherwise; no test modifier at all, of view or of words; British spelling off (it changes the words drawn); a layout from the site's list (`isRankedLayout`); and every setting in lb/boards.js `RANKED_ENGINE` (the seven of `RANKED_PREFS`, stop on error, difficulty, the three minimums, confidence, opposite Shift, delete on error) at its ranked value, read from `runConfig()`, the settings the run is really typed under. A setting the page leaves unsaid is the engine's default, which is the ranked one. 553 boards can match (12 lengths and punctuation and numbers in English and 40 languages, and 20 code lists); the quote boards, the Daily, the Weekly challenge, the text of the year, a quote's own board and the weekly hour never do. Quote tests are left out: the main page draws from all the site's quotes, with their caption, and a quote board picks from its frozen list, so the run would look different.
- **Nothing looks different, and the person's settings are not changed.** Unlike a ranked run, which imposes the defaults, a qualifying run is one whose own settings already are the defaults; nothing is forced. The bar, Pause, the caption and the rest stay as they are. The card is a ranked run's (pages/ranked-run.js, `createRankedRun({ quiet: true })` and `adopt(ticket, text)`): "Ranked run · <board>", the line and Submit as a ranked run's card has them, and once sent the verdict and See the board. In quiet mode no ranked panel is made and the next button keeps "Next test", since the next test is ranked only if it qualifies too.
- **Offered only when it would be taken.** The card is added only when the browser's own replay (lb/boards.js preflight) says the service would take the run. A qualifying run ended with Esc, paused, under 95% accuracy, or otherwise refused is an ordinary run on its card, and nothing is said, since the person never asked for a ranked run. The card also needs the run's setup still to match at the end (Settings changed mid-run, a modifier added) and the run's text to be the ticket's.
- **Never hold up the first key.** `take()` answers at once from what is in hand. With no ticket for the board in hand, the page draws its own words, the run is ordinary, and nothing is said. The page's first text is always its own: the early script in typing-shell.njk draws it before any module loads, and keys typed into it are kept, so it can never be a ticket's. A ticket is asked for at that moment (`prepare`), so the next test (Restart, Next test, a choice in the bar) is the first that can qualify.
- **A ticket is not spent on every page view.** One is asked for only when a test with a board's setup is about to be shown and none for that board is in hand (signed in, a build with accounts; the module is not even loaded otherwise, nor on a ranked run's own page). It is kept in this browser (`gt:qualifying-tickets`, by the account's handle; another account's are dropped) and reused across page views until its text is drawn or it has less than half its life left, and never with less than the run's length and a minute; drawn, it is used, as Restart takes a new ticket on a ranked run, and the next is asked for so the following test has one. Asks are at least 10 seconds apart (a later one waits, and only the latest board wanted is asked); a refusal waits 30 seconds, an account under a day old an hour. The ask is quiet (a 401 there does not sign anyone out). That is at most six asks a minute, inside the 60 a minute an account has for the leaderboards (SOCIAL_LIMIT), and in practice one per qualifying test, as on the ranked runs. Tickets never spent are deleted by the hourly sweep once expired (workers/api/src/sweep.ts, lb_tickets), as before.
- **Settings changes mid-way re-check.** Every new text asks again (`take(qualifySetup())` in buildText, after the page's first text and before any other draw), and the card checks the setup once more at the end. A change in Settings that starts a new test draws an ordinary one if no ticket for the new board is in hand, and asks for one.
- **A run on a ticket does not auto-advance**, so its card, and Submit, can be read. It is otherwise an ordinary test here: it is saved, counts toward stats, and can set a personal best, since it is a plain test of the person's own setup. A text that opens with "/" (rare, on a code list) is not used: the page would move that word (engine/first-key.js) and it would no longer be the board's text.
- **Release 84, ninety minutes.** The ticket's whole answer is kept and handed to the ranked card, so once 84 lands a ticket with `wait` gives the card 84's line and no Submit, as on a ranked run. A held ticket's `wait` is as of when it was asked, so the minutes the card says are left may not count typing done since; 84's sync before the next ticket is the ranked run's own and is not repeated here.
- **Words.** The guide's Ranked runs has a paragraph: a test with a board's exact settings is offered for that board when signed in, what the settings are, that it counts here as an ordinary test, and that the page's first test and one that starts before the text arrives are ordinary. What's new has release 87's entry (accounts only).
- **Gate.** `npm run qualifying-runs` (scripts/check-qualifying-runs.mjs), in release-check's BOTH_BUILDS. Calm: no ceiling was raised; the gate `calm` was not run for this release, and the guide's paragraph and What's new's entry add words to both pages with accounts on.

## Calm raises for release 87 (17 November 2026)

Under the owner's rule, to what 87's own content measures, accounts on: 87's entry on What's new (53.9 to 54.4 and 36.8 to 37.1 screens). The guide stayed under its ceiling. Accounts off: no raise.

## Release 88, Time typed and skill boards

The owner decided on 17 November 2026, from TODO's "XP leaderboards" item and Claude's thoughts of 15 November there: (1) a Time typed board, effort and not called XP (XP means skill since 8 November 2026), by Today, This week, This month and This year, reset at 00:00 UTC as the other boards, counting only runs the account service checked itself (replayed and accepted, as ranked runs, duels and group races are), at a fair accuracy, only for accounts past the 90 minutes of release 84, with no daily cap, and a run that is not plausible counting nothing; (2) one standing board of current skill XP, per layout and language, placed by the Worker from data it can trust. No board: the rest was decided in the building, as below (`task/88-time-and-skill-boards`).

- **Where they live.** A sixth group of the hub, "Time and skill", after Code, with two rows, Time typed and Skill (lb/boards.js `HUB_GROUPS`). Each row is the hub's: its leader (a place, a handle and the board's own figure: "4 h 12 min" or "9,800 XP"), how many are on it and, signed in, your place. Time typed is in every language, so it does not follow the hub's Language; Skill does ("skill", "skill-pl"). The hub's footnote now ends "and Skill as it stands", and with another language "...are in English, and Time typed counts every language." GET /lb/hub answers the two after the speed boards, from lb/time-skill.ts's own two statements (hub.ts keeps its one). Each opens /leaderboards/?board=time-typed or ?board=skill (skill-<lang>), the same page and view, painted by pages/leaderboards-time-skill.js: the head with its name, a summary ("This week · 12 people", "All layouts · 12 people"), Resets in for Time typed, Filters, Play and the pinned row.
- **Filters.** Time typed: Window alone (Today, This week, This month, This year; it opens on this week, as a test's board does, L2). Skill: Language and Layout ("All layouts" ranks each typist's best track). Test and Who are hidden: the hub is one press away, and a friends filter waits for the owner. Only the window running now is shown; nothing goes back, since a past window is deleted by the sweep (as Most improved shows only this week).
- **What "time typed" counts.** The replayed length of each run, from its first key to its last, as the Worker's replay measures it (verify.js `ms`; a timed test's length), in: a ranked run with a ticket accepted by POST /lb/submit (the weekly hour's included), a duel's run and a group race's run, the "counted runs" of teams (release 65). Not counted: a quote's own board (it takes a run without a ticket, which could be sent again, as the shared boss decided), brackets and relays (teams do not count them either), and anything the browser claims, the anonymous site totals included. A run counts in the day, week, month and year in which the Worker accepts it.
- **A fair accuracy, and plausible.** 95%, the boards' own floor (verify.js `minAcc`), for every kind: a duel or a group race under it counts nothing here. Not plausible, and so counting nothing: a run longer than its test can be (a timed test's length and a second; a word test's ticket) or under a second, any run the replay refuses (bot timing, over 285 wpm, unfinished), and a run that overlaps one already counted. The overlap: the Worker keeps when the last counted run ended (`lb_time_clock`); a run whose start (the time it arrived less its length, with 2 seconds' slack) is before that counts nothing, decided in the same statement that moves the mark, so two runs sent at once cannot both count. So the time counted can never be more than the time that passed, which is the plausibility bound in place of a cap. No daily cap.
- **Who is on them.** The same people as on every board: an account with a generated handle that has typed its 90 minutes (the `lb_ready` mark) and holds an entry on a board, which it has only by pressing Submit. Time is kept only while both hold, so a duel typed before your first entry never shows; Remove my entries deletes every row of both boards with the entries, and the account's deletion cascades. There is no new opt-in: none exists for the speed boards beyond Submit, and the public profile switch governs only the picture (A10), as on the boards. The people you blocked are hidden for you, and places stay the board's.
- **What Skill trusts, and its limits.** Skill XP is computed in the browser from the profile (engine/skill.js). The synced copies the account holds are written by that browser, so a script could write one that claims any XP; release 84 accepted that for the 90 minutes, a low bar, but a ranking would reward the forgery directly. So the Worker builds Skill only from what it measured itself: the ranked runs it replayed and accepted, on timed and word tests of a language's ranked words (not punctuation and numbers, code, quotes, or the Daily, the Weekly challenge and the text of the year, whose text is typed again and again), 30 seconds or longer (skill.js `PACE_MIN_SECONDS`), each on the keyboard layout sent with it (the one chosen in Settings, as a board's entry shows; a run sent with none feeds nothing). Each run's effective speed is read as skill.js reads one, every mistake charged LAMBDA = 4 keystrokes: raw speed / (1 + 4 x the share missed). A track (a language and a layout) keeps its last 20 runs; its speed is the mean of the newest runs up to 3,000 keystrokes (skill.js `PACE_CAP`), each weighted by its keystrokes, with a run more than 2 spreads of 12% from the mean damped by 2/|z| (skill.js `HUBER_K`, `RUN_SIGMA`). XP is weighed as skill.js weighs it: 100 x the speed, 10 x the average key's speed, 10 x the average word's speed (each at most 150 wpm) and 5 x consistency (each run's replayed consistency, weighted as the speed). A track is listed from 3 runs and 800 keystrokes (skill.js `PROVISIONAL_KEYS`). The limits, said on the board and in the guide: a replay gives one speed for a whole run, not one per key or word, so the key and word parts are taken as the run's own speed, and the reference text is the ranked words as typed, not skill.js's weighted 1k text; so the board's XP is close to the XP on Stats, not the same number. Typing that is not a ranked run (lessons, books, your texts) does not move it. The layout is the typist's word, which the server cannot check, as on every board. Each row shows the level (1 + floor(speed / 5), without skill.js's hold), the speed in the reader's unit and the layout.
- **Standing.** Skill has no windows and no sweep: skill.js does not fade with time away, so neither does the board; a slowdown shows as new runs replace old ones. Time typed's windows are deleted by the hourly sweep once they end, and the mark of the last run once it is a day old.
- **A row.** Place (the first three on a medal's color), the disc, the handle and the figure; under the handle on a phone, beside it on a computer, the runs ("40 runs") or "Level 17, 80.0 wpm", and on a computer the layout. A row has nothing to press, as on Most improved: there is no single run to watch or report. Your own row is pinned at the bottom with the gap to the next place ("12 min 5 s to 5th"); not on the board, one line says why: under the 90 minutes, release 84's line; with no entry, "Your time counts from your first run on a board."; else what counts this window; on Skill, what is missing and "You have 1 of 3." Play: Time typed opens Ranked runs; Skill starts the language's 60-second run. More (Remove my entries) is on the speed boards only.
- **The note.** Under each board, how its figure is measured: Time typed's runs, first key to last, 95%, no overlap; Skill's "worked out by the server from each person's last ranked runs ... so it can differ from the XP on your Stats."
- **An older service.** GET /lb/time-typed and /lb/skill answer 404 there (taken for a board): the board says "Time typed is not ready yet. Try again later." and shows nothing else; the hub's two rows show their names only.
- **Storage.** `lb_time` (period, user, ms, runs, at), `lb_time_clock` (user, until), `lb_skill_runs` (user, lang, layout, effective wpm, consistency, keystrokes, at) and `lb_skill` (lang, layout, user, xp, wpm, runs, at); migration 0052, additive, also made on first use. Ties: more time, or more XP, then whoever got there first.
- **Words.** The guide has a section, Time typed and skill, and the hub's paragraph names six groups; the privacy page has a paragraph, Time typed and skill, and a sentence in How long; What's new has release 88 (order 102, accounts only); CHANGELOG.md.
- **Gate.** `npm run time-skill-boards` (scripts/check-time-skill-boards.mjs; node always, the browser against a stand-in service with BASE_URL), in release-check's BOTH_BUILDS; `check-leaderboards-hub` follows the sixth group. Worker tests in workers/api/test/time-skill.test.ts. Calm: no ceiling was raised; the gate `calm` was not run for this release.

## Calm raises for release 88 (17 November 2026)

Under the owner's word of 17 November 2026 (a Time typed board and one standing skill board), to what 88's own content measures, accounts on: the hub's sixth group, Time and skill, with its two rows (120 to 130 words at 390, 123 to 133 at 1440) and 88's entry on What's new (54.4 to 55 and 37.1 to 37.5). The guide and the privacy page stayed under their ceilings. Accounts off: no raise.

## Release 89, reports kept and caches cleared

The two open questions of TODO section 4, "Make accounts safe to switch on", answered by the owner on 17 November 2026: on how long reports about a person's entries are kept, "do what is best"; on whether Remove my entries should purge the edge cache, "yes clear cache". Built on `task/89-reports-and-cache`.

- **What a report is for.** A report (`lb_flags`, POST /lb/report) is one of three fixed reasons, with who reported which entry (board, period, account) and when; only the owner reads it, and nothing acts on it by itself. It serves two things: judging whether an entry was cheated, and noticing the same account doing it again. Before this release a report stayed until either account was deleted, which could be for ever.
- **The rule.** A report is deleted within an hour of whichever comes first: 180 days after it was made, or 30 days after the entry it is about was removed with Remove my entries. Deleting the reported account deletes its reports at once; deleting the reporter's account deletes the reports it made. Reporting the same entry again (it must stand) makes the report anew: a new time, and no removal.
- **Why 180 days.** Long enough for the owner to look and for a pattern across boards and weeks to show; a report older than half a year says little about an entry that has stood unchallenged since, and the proof, which anyone can replay, is the real evidence.
- **Why 30 days after removal, not at once.** If removing an entry removed its reports, a cheat could remove the entry the moment it is reported and submit again with a clean record. A month keeps the report through that, and a cheat who comes back within it is seen as the same one; after it, a report on something no longer on any board serves nothing. The 30 days never stretch the 180.
- **Why a deleted reporter's reports go, rather than lose the reporter.** The privacy page already promised it ("deleting either account deletes them"), and the person deleting an account expects what it made to go. A report whose reporter is unknown cannot be weighed: the owner can no longer see whether it was one of many from the same account. Keeping one without its reporter would also need `reporter_id` to become nullable, a rebuild of the table rather than an additive migration.
- **How.** `src/lb/reports.ts`: `markReportsGone` (DELETE /lb/me sets `entry_gone_at` on every report about the person's entries that has none, so a second removal does not move the time on), `writeReport` (POST /lb/report; a repeat clears `entry_gone_at`), `sweepReports` (the hourly sweep, in bounded batches). Migration `0053_report_retention.sql` adds `lb_flags.entry_gone_at` and indexes on it and on `at`; additive. Until it is applied the Worker works without the column, and each report is kept to its 180 days. Account deletion needed no change: both foreign keys cascade.
- **What the edge cache held: nothing.** The brief assumed Remove my entries left copies in Cloudflare's cache. It did not: no code in the Worker uses the Cache API, and an answer a Worker makes itself is stored in Cloudflare's cache only when the Worker puts it there (Cloudflare's "How the cache works": the Cache API is how a Worker's own responses are cached, and it is local to one data center). The Pages Functions do not cache API answers either. So deleting keys in `caches.default` would delete nothing, and a purge by URL through the zone's API would purge nothing; neither was built, and no `CF_PURGE_TOKEN` or `CF_ZONE_ID` is needed. The minute a proof stayed fetchable came from its `Cache-Control: public, max-age=60`, which let any browser and any shared cache between (a company's or a school's proxy) keep it, beyond any reach of the Worker.
- **What clears it.** A proof (GET /lb/:board/proof/:handle) is now `Cache-Control: no-store`: kept by no browser and no proxy, so once its entry is removed, by Remove my entries or the account's deletion, the next request for it, from anyone, is a 404. Proofs are opened one at a time with Watch or Race, and none was ever cached at the edge, so the Worker serves no more requests than before, bar a repeat in the same browser within a minute. The answers that list entries (a board, the hub, the weekly hour, Most improved, the rating, Time typed and Skill) are now `private, max-age=60` signed out (`boardHeaders`, social/common.ts): the browser that asked keeps them for its minute, so moving between boards stays cheap on the database, and no shared cache keeps them, so no one else is served a copy. A browser that opened a board in the minute before a removal can still show the entry there until that minute is out; nothing can reach into a visitor's browser, and it shows only what that browser was already shown. Signed in, every one of them is `private, no-store`, as before. The spread of speeds stays `public, max-age=60`: it holds counts and no one. The public profile at /u/ keeps its own minute, which its own sentence on the privacy page already states.
- **Words.** The privacy page: two sentences in Leaderboards ("No cache keeps a replay, so from then on nobody can watch yours. Cloudflare keeps no copy of a board; a browser that opened one keeps it for a minute, so it can show your entry there until that minute is out."), the report sentence in Reports, blocks and friends, and a sentence in How long. What's new, release 89 (order 103, accounts only), and CHANGELOG.md.
- **Gates and tests.** `check-share-copy` pins the four new sentences. Worker tests in `workers/api/test/reports.test.ts`: the sweep at both edges of the 30 days and of the 180, in bounded batches, the marking on removal, a repeat report, both accounts' deletion, the Worker before migration 0053, and the cache headers with a proof's 404 after removal; the header expectations in lb, lb-hub, improved and time-skill tests follow. Calm: not run for this release; no ceiling was raised.
- **Owner, by hand.** In `workers/api`, `npx wrangler d1 migrations apply guerillatype --remote` (migration 0053, additive). Nothing else: no secret, no token, no dashboard setting.

## Calm raises for release 89 (17 November 2026)

Under the owner's rule, to what 89's own content measures, accounts on: 89's entry on What's new (55 to 55.5 and 37.5 to 37.8 screens). The privacy page stayed under its ceiling. Accounts off: no raise. At the merge, check-leaderboards-hub and check-time-skill-boards hold the boards' new headers (boardHeaders: kept a minute only by the browser that asked).

## Release 90, Webster's words and Dictionary mode

The owner decided on 17 November 2026, from Claude's proposal: Webster's Revised Unabridged Dictionary (1913), the public-domain plain text on Project Gutenberg (not GCIDE, which is GPL), as new English word-list tiers and a Dictionary mode beside Quote and Dialogue, with care for 1913's offensive and outdated entries. No board: the rest was decided in the building, as below (`task/90-dictionary`).

- **The source.** Project Gutenberg ebook 29765, whose catalog title is "Webster's Unabridged Dictionary" (by Various, released 22 August 2009, "Public domain in the USA."): the 1913 Revised Unabridged in one plain-text file (it says "[1913 Webster]" of itself). www.gutenberg.org was down for upkeep on 17 November 2026, so the file was read from Project Gutenberg's own mirror, https://gutenberg.pglaf.org/2/9/7/6/29765/29765-0.txt (28,936,640 bytes, sha256 4d9c7a6f3b27add378aea8db3afc4d9190c2f4a6bd4341755b514155ab91873a), into its own new directory under .cache, read as text only. It is kept byte for byte as `src/content/dictionary/webster-1913.txt`, where the library keeps its other Gutenberg texts (`.gitattributes` keeps its CRLF line ends, so the hash holds on every machine); `node scripts/import-webster.mjs --fetch` gets it again and refuses a file with another hash. This file has no license text, only Project Gutenberg's start and end lines, which the import strips as the other Gutenberg imports do (scripts/lib/webster.mjs, `body`).
- **The import.** `scripts/import-webster.mjs` turns the saved source into Dictionary mode's 64 files (`src/data/dictionary/`), the eleven word lists (`src/data/words/`) and a report (`notes/data/webster-report.json`: counts, what was held back and why, and the check of the English lists); a second run writes the same files, and `--check` fails when a file is not what the source gives. The reading of the text is `scripts/lib/webster.mjs`: a headword line in capitals after a blank line; the pronounced form, the part of speech and the etymology (its bracket closed, or left open where the transcription dropped Greek); numbered senses, field labels in parentheses, "Defn:"; quotations on lines of their own; "Note:", "Syn." and " -- " run-on forms are not senses. A sense's definition is its first sentence (abbreviations such as "esp." and single capitals do not end one), its bracketed labels kept apart as tags. 113,298 entries read, 75,875 headwords.
- **The modern check.** A word is modern when the library's 1,552 Standard Ebooks editions print it in lower case in at least 3 of them (Standard Ebooks brings spelling up to date), it is not printed with a capital in more than 8 times as many (a name: "russia", "christianity"), and VarCon (`src/data/spelling/en-gb.json`, already here) does not list it as a British spelling; a headword the dictionary only sends elsewhere ("Colour ... See Color") or knows only as obsolete is no word to list. "connexion" (1 edition) and "shew" (14, but a cross-reference) stay out; "to-day" has a hyphen, which no list word has. English 50k is not used for this check: it is wordfreq's (CC BY-SA 4.0), and no list is made from a ShareAlike list (lib/word-sources.js); English 50k only marks which words are common, for Uncommon words, which leaves them all out. A Dictionary mode headword needs 10 editions, so a test's word is one a reader may have met.
- **The tiers.** Uncommon words (`en-uncommon`, 9,640): headwords not in English 50k. Long words (`en-long`, 7,603): 10 to 14 letters (7,875 of 10 or more until a word test on it at 320 px scrolled sideways on a longer word, `task/90b-every-word`). Field words: one list for each field label the dictionary sets on a headword's first sense on 100 words or more, chosen by count among the words that pass the checks, named plainly: Zoology words (676), Botany words (524), Sailing words (228, "Naut."), Medical words (203), Anatomy words (163), Chemistry words (161), Music words (153), Law words (129) and Architecture words (118); the next, Military (86) and Mineralogy (68), fall under the line. Every word lower case a to z, in the dictionary's order (A to Z); each list passes the word filter, every word of HOLD_TERMS, a list of word beginnings held out (LIST_STEMS: "nigg", "whore", "onan" and the like, chosen so no innocent word begins with one: "whore", not "whor", which would take "whorl") and three words left out by hand ("foreskin", "whites", "gaol"). They sit in the English group of /wordlists/ and both pickers, each with its page, registered with `source` WEBSTER_1913 (lib/word-sources.js: Public domain, the Public Domain Mark as its deed, the ebook as its home), credited on its page, in the results card's Details (a credit line for "webster"), on /wordlists/, /license/ and in THIRD-PARTY-NOTICES.md.
- **The check of the English lists.** Each of English 1k to 50k and advanced against the dictionary's headwords, the forms its headers give ("[imp. & p. p. Exalted ...]", "pl. ...") and plain inflections of them: not in the dictionary, 6 of en-1k ("someone", "anymore", "online", "video", "girlfriend", "pizza"), 89 of en-5k, 341 of en-10k, 1,365 of en-20k, 7,541 of en-50k (1,370 and 7,559 before the filter's additions, below) and 9 of en-advanced ("ambivalent", "hubris", "unscathed" ...). Nearly all are words the language gained after 1913, so en-1k to en-10k and advanced are unchanged; the report lists every one. Obvious junk was taken out of English 20k (17) and 50k (82): Roman numerals ("xii" to "lxii"), abbreviations ("avg", "hwy", "govt", "dept", "misc", "ibid", "assn" ...), the fragment "situ" and commands ("grep", "regex", "pwned", "warez"); they are in the builder's English stoplist (scripts/build-lang-lists.mjs), so a rebuild leaves them out too, and the gate pins it. Not taken out, for the owner: words the word filter's rule covers that it does not list, in English 20k ("mick", "clit", "lube", "dong", "pedophilia") and 50k (those, and "wog", "poof", "poofs", "hajji", "limey", "coolie", "coolies", "gringo", "dongs", "foreplay", "perv", "pervs", "hottie", "wussy", "gimpy"): adding them to the filter would take them out of both lists.
- **The filter's additions** (the owner's yes, 17 November 2026, `task/90b-every-word`). All twenty went into the word filter's English list, in its own form (one word at a time, whole words only), with the two plurals English 50k also held, "gringos" and "hotties": 22 words. "lubes" and "lubed" were left out, since "lubed" is a keyboard word (the sound of a lubed switch) and neither was named. `scripts/filter-words.mjs --write` took them out of the data, where the filter is applied (the builder, build-lang-lists.mjs, filters too, so a rebuild leaves them out): English 20k lost 5 and was refilled from the ranking (still 19,983); English 50k lost 22 (49,896, counted in `src/_data/wordFilterRemoved.json`). No other list or entry held one. `notes/word-filter-removed.md` records them; `check-word-filter` pins the 22.
- **English, every word** (`en-every`, the owner's ask of 17 November 2026). One list of every word: the union of the Webster headwords that pass the lists' checks (the modern check, the word filter, HOLD_TERMS, LIST_STEMS, a to z, a headword with a part of speech and a living sense that is not a cross-reference, so no name, abbreviation, compound or untypeable word) of at most 14 letters (30,184); every word of English 1k, 5k, 10k, 20k, 50k and advanced (28,732 of them not such a headword, of at most 14 letters as well: the 475 longer, all from English 50k, are left out, since such a word ran a 320 px phone's line off the screen in check-combinations' new "every word" case); and the plain inflections of all of them, plurals and -s, -ed, -ing, -er and -est, kept only when the form itself passes the same checks, in lower case in at least 3 Standard Ebooks editions (9,102). The forms are spelled every way English spells them (a final e dropped, y to i, a doubled consonant) and the editions decide; a word the dictionary has gets -ed and -ing only as a verb and -est only as an adjective or adverb, so 1913's "thou scornest" is no superlative. 68,018 words, in alphabetical order, not ranked; a test draws from it at random as from any list. The owner asked for about 100,000: the rules give 68,018, since only about 78,000 words of a to z are in lower case in 3 editions at all. Named "English, every word", its summary "About 68,000 words, mostly rare, from Webster's dictionary of 1913 and the site's English lists. In alphabetical order, not by how common they are." (the count read from the file). In the English group after advanced, in both pickers, /wordlists/, search and the guide's Word list. **Its licence:** 24,713 of its words come only from English 20k and 50k, which are wordfreq's under CC BY-SA 4.0, so the list is CC BY-SA 4.0 and its file is { licence, ..., words } as theirs are, crediting Webster's, wordfreq and Tatoeba (`EVERY_WORD` in lib/word-sources.js, a source of its own kind, "every"); it is the one list made from a ShareAlike list, as the owner asked, and the rule that no other is stands. Its page, the card's Details (data-credit-kind "every"), /wordlists/, /license/ and THIRD-PARTY-NOTICES.md say so. **Its size:** 0.76 MB, about 188 KB compressed, one file, as English 50k (0.55 MB) is; no split. Written by `scripts/import-webster.mjs` (EVERY_FROM, inflections), which reads the English lists, so after `filter-words.mjs --write` the import is run again; `--check` and `check-dictionary` (its file, its rules, its summary, the forms, and in the browser a word test on it, its page's credits and the picker) hold it.
- **What an entry is.** One headword, its part of speech and its first definition in living use, typed as one line: "lucid (adj.): Shining; bright; resplendent." The parts of speech as a test names them: n., adj. (the dictionary's "a."), v. (v. t. and v. i.), adv., prep., conj., interj., pron.; a past tense or participle ("p. p.", "imp.") is a form of another entry and is left out. "First definition in living use": a sense marked Obs., Archaic, Obsolescent, Prov., Scot., Local, Dial., Slang, Cant, Low or Vulgar is passed over for the next. The pronunciation marks and the bracketed etymology are not typed; nor are the sense's examples of use ("; as, the lucid orbs of heaven"), so a definition ends where they begin; the transcription's "--" is the printed dash, typed with the hyphen key. Left out: a headword of more than one word, or not modern; a sense that only sends the reader elsewhere ("See ...", "Same as ...", "Alt. of ..."), an abbreviation; a definition under 12 characters, not ending a sentence, with a bracket, brace, straight quote or pronunciation mark, unbalanced parentheses, a break where Greek was dropped, "Ant:" or "Syn.", or a character no key types (a plain letter types its accented form, as in a book: "zoölogy"); a line over 260 characters; and a word over 14 characters (the surface never breaks a word, and at check-combinations' widest text settings a 320 px phone's line scrolled sideways on 15 and 16). The transcription's own typos ("smeering", "Destitue") are kept, as the library keeps an edition's words.
- **Care.** Held back: every entry with a word the word filter blocks in its headword or definition (214); every entry holding a word of HOLD_TERMS in the import (168): the names 1913 gave other faiths and peoples ("Mohammedan", "Hindoo", "heathen", "papist", "half-breed", "mulatto"), its words for women it despised and for the sale of sex, its words for people with an intellectual disability ("idiot", "imbecile", "moron"), and "niggard", no slur but read as one; and a hand-made skip list of 85 ids (`scripts/lib/webster-skip.json`, each with its reason): "savage-2" (a person in his native state of rudeness), "diggers" (a degraded tribe), "papoose", "pariah", "gypsy", "cripple", "dwarf", "dumb", "gentile", "pagan", "civilize", "uncivilized" (the inhabitants of Central Africa, as an example), "disperse" (an example that singles out Jews), "holocaust", "miscegenation", "virgin", a people's or a country's name in lower case ("pole", "turkey", "creeks", "crows"), and two where a quotation ran into the definition. Read: every kept entry holding one of some two hundred sensitive words (about 1,250, in two sweeps), and 270 random entries in four rounds; the cleaning grew with them (abbreviations that do not end a sentence, a hyphen at a line's end joining a compound, a quotation run on without its capital, the examples of use), until the last round read well and held nothing offensive. Kept: definitions of the words themselves, said plainly (insane, madness, slavery, cannibal, barbarous), and entries that name a people or a faith without contempt (kosher, rabbi, synagogue, wigwam). Counted at the import: 30,780 entries kept.
- **The data.** In 64 files, `src/data/dictionary/0.json` to `63.json`, an entry in the file its id hashes to (engine/dictionary.js, the hash Dialogue's files use), copied to `/data/dictionary/` by the build as the rest of src/data is; 3.8 MB in all, 52 to 64 KB a file, about 20 KB compressed. An entry is { id, w, p, d, f }: the id is the headword, with "-2", "-3" for later entries of the same spelling in the source's order ("bear-2"), which a rerun keeps. The same lengths for everyone: short under 60 characters (9,488), medium under 110 (12,997), long up to 260 (8,295).
- **A test, as a quote is.** Dictionary sits after Dialogue in the mode bar, before the thin line, with Today, Short, Medium, Long and Any ("Dictionary entry", its group's name); the phone sheet's modes, four to a row, now fill two rows: the first four tests, then Dictionary and the three kinds of practice. A best per length, by the length of the entry typed (`dictionary:medium|-|-|rule|layout`, a run records `len: "e:medium"`), with a quote's rules; Stats lists the bests under Dictionary and history says "medium definition". A library text: plain keys type accented letters and dashes. The modifiers that change words do not apply ("A dictionary entry keeps its own words."); the view's do, Memory too. Restart, Next word and auto-advance bring another of the same length; after today's word or one opened by its id (`?wid=`), Next word brings one of any length (or the same length). The command line knows "dictionary", "today's word" and each length; Pin and Recent keep it as a test.
- **Today's word.** The same for everyone on the same UTC day, as Today's quote is chosen: the day mixed by the same 32-bit hash with a salt of its own (so the word is no guide to the quote), its low bits picking the file and the rest the entry in it (`?mode=dictionary&dictionary=today`). In the bar as Today, not in the menu: Type a test holds five rows, its most (M.2).
- **Missed words.** The simplest honest form: a word typed under 95% accuracy, or left unfinished, is missed and comes back the next day; typed at 95% or better when it does, it comes back after 3 more days, then after 7, and then it is learned and leaves the schedule; missed again on a review, it starts over at 1 day. It comes back in a dictionary test of its own length or of any length, the longest overdue first, captioned "A word you missed"; a test of another length does not bring it. Kept on the device (`localStorage`, `tt:dictionary-review`: { id: { step, due, len } }), not in the profile and not synced, as the owner asked; the guide says so. The card's Details says when the word comes back ("Typed under 95% accuracy, this word comes back tomorrow on this device ..."). A word typed well that was never missed is not scheduled.
- **The credit.** While typing, the caption: "from *Webster's Revised Unabridged Dictionary* (1913)", with "Today's word" or "A word you missed" before it. After the run, the card's Details, Source row: "From *Webster's Revised Unabridged Dictionary* (1913), in the public domain, from the text of Project Gutenberg." (linked to the ebook). The site uses no Project Gutenberg trademark; it names it as the source of the transcription, as for the songs.
- **The first paint.** As for Dialogue: the page's head asks for one dictionary file (early-data.njk: the entry's own, today's, a due missed word's, or one at random, kept in `window.__ttDictPick`), and the early script draws the entry with its caption before the modules arrive (typing-shell.njk), which the page then types, so nothing moves while it loads (`check-practice-shift` has a dictionary variant and today's word). The choice is remembered in tt:first-test as `xl`. Between 1,024 and 1,440 px every test's choices sit a little closer, and a dictionary test's Options shows its icon alone, as a quote test's, so the bar with five tests stays on one line.
- **The way in.** A row, Dictionary, in Practice's Type a test, after Dialogue (5 of its 5 rows), opening /practice/?mode=dictionary; the menu's total grows by that row in both builds.
- **Words.** The guide's Practice modes has a Dictionary part and names the mode in its lists; Settings' Word list names the new lists; /license/ has a Webster's dictionary paragraph; /wordlists/ a line under Sources; What's new has release 90 (order 104); CHANGELOG.md. Release 89, built beside this one, landed on main first; its entry came in with main, so `check-changelog` waits for none.
- **Gate.** `npm run dictionary` (scripts/check-dictionary.mjs: the node half on the source and the data, every entry's shape, the lengths, no pronunciation mark, no blocked, held or skip-listed entry, the tiers' rules and the junk's removal, today's word, the schedule; the browser half with BASE_URL: the mode runs and credits, Next word, today's word, a missed word comes back, the new word lists load in a test, the menu row, /license/ and a list's page), in release-check's BOTH_BUILDS. `check-mode-bar`, `check-practice-shift`, `check-combinations` (a long entry and a word test on Long words), `check-menu-coverage` (the menu's total, by one row in both builds), `check-modifiers` and `check-word-lists` (a public-domain source's deed and home) follow it.


## Calm raises for release 111 (21 November 2026)

Under the request of 21 November 2026 for release 111 (more music, seven modifiers), to what 113's own content measures, accounts off: /guide/ by the seven modifiers' lines and the longer sentence of pairs that cannot be on together, 110.4 to 111.2 screens at 390 and 86.9 to 87.7 at 1440; /license/ by the seven new pieces of music in its Background sound list, 42.3 to 42.9 and 30.5 to 30.9; /changelog/ by 113's entry, 34.5 to 35.1 and 23.8 to 24.2. The accounts-on ceilings of the same three pages were not measured here; the merge raises them by the same content.

## Calm raises for releases 120 to 124 and the fireworks (22 November 2026)

By the same rule: /menu/learn/lessons/ by Take the tour's row (release 120 moved it there from You's Account group at the merge: 3 words and 1 control); /guide/ by the tour's button, the three games and the achievements' sentence; /changelog/ by entries 120 to 124 and the fireworks.

## Calm raises for releases 112 to 119 and two fixes (22 November 2026)

By the same rule (ceilings rise only by what a release measures): the guide and What's new by the new modes' section and the new entries (114 to 119, the cursor fix, the results card's room); /menu/practice/ and its Other ways to type by the More modes row (3 words, 1 control); /modes/ by Play's tab in the build without accounts (release 119 gives that build five tabs); /games/ and /poetry/ by a word each, the More modes line in the panel. Release 119 measured every menu page again from the new design.

## Calm raises for releases 106 to 111 and the audit's small fixes (21 November 2026)

By the rule of plans/sharing-friends-duels.md (ceilings rise only by what a release measures), each ceiling below rose to what the release's own content measured, and no more (124 files in scripts/lib/calm/ceilings):
- With accounts, nearly every page gains one control in the first screen, and some one or two words: the labeled Sign in in the header (106), which the owner chose that night in place of N7's rule ("Don't keep N7", 21 November 2026). /you/account/ gains the three lines of what an account adds (59 to 80 words at 390, 62 to 83 at 1440).
- /poetry/ grows with all of Shakespeare's sonnets (107): 10.9 to 17.4 screens at 390, 9.9 to 16 at 1440.
- /games/ gains Star Shooter's card and How to play (110): 92 to 114 words at 390, 95 to 117 at 1440, 1.8 to 2.1 screens at 390; with accounts 93 to 117 and 96 to 120.
- /guide/, /license/ and /changelog/ grow by their new paragraphs and entries (105 to 111 and the small fixes). At 1440 with accounts the group, class and family pages gain the same Sign in.
- The results card, with accounts and signed out, shows the card of what an account adds after a good run (106), cut to a title and one sentence: 38 to 59 words at 390 (39 to 60 at 1440), 6 to 8 controls in the first screen.
The menus redesign (release 112) measures every page again from the new design.

## Calm raises for releases 100 to 104 (21 November 2026)

/changelog/ by entries 100 to 104 and the dictation fix: 32.8 to 34.5 screens at 390 and 22.6 to 23.8 at 1440 without accounts, 60.9 to 62.6 at 390 and 41.4 to 42.6 at 1440 with them. /dictation/ at 1440 with accounts read 79 words against 78 for the browser's voice line; release 105 gives calm a fixed sentence there instead of raising it.

## Calm raises for releases 92 to 99 (21 November 2026)

Under the owner's word of 21 November 2026 (plans/sharing-friends-duels.md), to what the releases' own content measures: /today/ by the On this day row (99: one word and one control, both builds); /leaderboards/ with accounts by the two reset lines (93: 130 to 165 words at 390, 133 to 168 at 1440, 3.4 to 3.7 screens at 390); /guide/ by the Share paragraph (94) and the Notifications paragraph (95); /changelog/ by entries 92 to 99 and the strip fix; How the board works by its counts sentence (92: 189 to 194 words). /dictation/ is left as before: its words include the browser's voice. Every figure is in scripts/lib/calm/ceilings.

## Calm raises for release 91 (21 November 2026)

Under the owner's word of 21 November 2026 (plans/sharing-friends-duels.md, release 91), to what 91's own content measures, in both builds: the results card after ten words by the four words of its new line under the time ("Under a minute today"), 34 to 38 at 390 and 35 to 39 at 1440; and What's new by 91's entry, 30.5 to 30.8 and 21 to 21.3 screens with accounts off, 56.6 to 57 and 38.5 to 38.7 with accounts on. /dictation/ at 1440 with accounts on measured 79 words against 78 in this sandbox; 91 does not touch the page, whose words include the name of the voice that will read, which varies by browser, so its ceiling is left as it is.

## Calm raises for release 90 (17 November 2026)

Under the owner's word of 17 November 2026 (Webster's word lists, Dictionary mode, English every word), to what 90's own content measures, in both builds: /wordlists/ by its new lists (Uncommon words, Long words, nine field lists and English, every word: about 129 to 163 words at 390), /challenges/ by the challenges those lists bring, Dictionary among the modes (one more first-screen control at 1440 on the test pages and one more word and control in the phone's setup sheet), its word on Practice's section page, the guide's and the license page's words for the dictionary and the lists, and 90's entry on What's new. Every figure is in scripts/lib/calm/ceilings, raised with this note.

## The owner's answers of 16 November 2026

- **Release 74, popular passages:** change the privacy promise, by one added sentence (74.1 A), with every other recommendation of the tier 11 board (74.2 A to 74.6 A). It is built after 73.
- **Release 73, Withdraw:** asks once in a sheet, with no typed word (73.5 A, as built on `task/73-progress-link`). The owner made this the one exception to the rule that anything deleted for good asks for a typed word: a progress link is only a copy of your stats, and your own stats are untouched. `typed-confirm` should list it as allowed.
- **The menu:** the owner wants the whole menu laid out again so every option is visible (TODO.md, "The whole menu, laid out again"). A design board comes first.
- **School features and family groups:** the board is drawn, https://claude.ai/artifact/RszFVMs6yMchyzP9ysvGio (16 November 2026), with seven questions on classes, children and accounts (S.1 to S.7) and two on family groups (70.6 and 70.7), each with a recommendation. Release 70 is built from its answers.

## School features (https://claude.ai/artifact/RszFVMs6yMchyzP9ysvGio)

Answered 16 November 2026 by the owner: every recommendation, S.1 A to S.7 A, and 70.6 A and 70.7 A. Release 75, classes, is built from them, and then release 70, family groups, on the same rules.

- **S.1, A.** An account is for people 13 or older. Sign-in asks once, "Are you 13 or older?", and keeps only the answer, never a birth date. Younger children use the site without an account, and join a class or a family with its code. A lawyer reads this before launch.
- **S.2, A.** Any account makes a class after ticking "I am a teacher, or another adult in charge of these pupils".
- **S.3, A.** A pupil joins with the class code and no account; the browser gets a generated name only the teacher sees, and sends the class only the summary in S.4.
- **S.4, A.** For each pupil, the teacher sees lessons passed, speed and accuracy now, minutes typed this week and the five weakest keys; no run, and nothing typed.
- **S.5, A, and the owner's addition.** One piece of work at a time, shown at the top of a pupil's Practice until it is done. It may be a lesson stage, a test setup, **Training** (Learn's Training, the letters mode, release 24) or the **adaptive** mode (the adaptive drills and course, plans/adaptive-training.md). A family's maker can set the same kinds of work (owner, 16 November 2026).
- **S.6, A.** A class is kept until the teacher closes it, or 12 months after anyone last visited it. A pupil can leave at any time, and their summary goes at once.
- **S.7, A.** Classes sit beside Groups, in the menu the owner wants laid out again so every option is visible.
- **70.6, A.** Family groups follow the same rules: the maker ticks "I am an adult in this household"; a member 13 or older joins with their account, a younger child by the code with no account; every member is told the maker sees their summary; anyone can leave at any time.
- **70.7, A.** Family groups are built after classes, on the same rules.
- **The drawings.** The owner approved the school features board as drawn (16 November 2026): the seven screens are the design for 75 and 70, with set work also offering Training and the adaptive mode.

## Release 74, popular passages (https://claude.ai/artifact/4T8R3mLczRwFYt3okDrNXn)

The tier 11 board ("GuerillaType boards: releases 71 to 74", note q74), read on 16 November 2026 while building; answered the same day with every recommendation ("The owner's answers of 16 November 2026", above), and no comment on the board. Four drawings: a book's page with its popular passages, the switch in Settings under Privacy, the promise changed (A) and kept (B).

- **Decided on the board.** A book's page shows the passages most people highlighted or typed, as counts only. The browser sends an anonymous count for a passage of a site book and nothing else. No passage shows under 10. Its own switch, and nothing sent when Count my visits is off.
- **74.1, A.** The privacy promise gains one sentence.
- **74.2, A.** The switch is off until turned on, and needs Count my visits on as well.
- **74.3, A.** A passage you highlight or finish typing counts, once for each passage on each device (not highlights only).
- **74.4, A.** Only the book's own passage number from the site's data is sent, never words you selected.
- **74.5, A.** With accounts off, neither the section nor the switch is there.
- **74.6, A.** The top three show, each opening a test of that passage.

### Release 74, as built (16 November 2026, `task/74-popular-passages`)

Where the board left it open, built without asking:

- **A passage** is one paragraph of a site book: the book's slug, the chapter's index and the paragraph's index in it, the numbers of the site's data (every paragraph's id is `p<index>`, the key reading progress uses). A count is `{ b, c, p: [indexes] }`, up to 40 paragraphs of one chapter at once (a page of a play holds about thirty speeches), and nothing else (engine/popular-passages.js, shared with the Worker as ticker.js is). A **site book** is any text typed as a book with a slug of its own: the library's books, stories, speeches and plays. A person's texts, Wikipedia articles, songs, rhymes, tongue twisters, self-talk and facts carry a prefix the slug's pattern refuses, so they are never sent.
- **What counts** (74.3 A). A highlight counts the paragraph it starts in, in the reader or on the practice page (highlights/controller.js announces `gt:highlight-made` with the text, chapter and paragraph; main.js sends). A paragraph counts when a run types it to the end, the same paragraphs practice-boot.js marks typed, never from a run flagged as faster than a person types. Each passage once per device: the device keeps which it sent under `tt:passages-counted` (at most 5,000, the oldest forgotten first), written before the count goes; Delete everything clears it with every `tt:` key.
- **The switch** (74.2 A): Count passages, the second row of Settings' Privacy group, under Count my visits, with accounts only. A device's own answer, as Count my visits is (`tt:count-passages`, "1" on), not a profile's preference, since the count is once per device. It is not greyed out while Count my visits is off; its words in the guide and Search say it then sends nothing. The command line can turn it on and off.
- **Where the three show** (74.6 A). The drawing puts them on the book's page under its title; since the quiet redesign that page opens on the text, and everything else about a book is in its details (the sheet the cover or information button opens). So Popular passages is a group in the details, above Share and Reset progress, on every page that uses the book reader (books, stories, speeches, plays). It is asked for the first time the details open, never with the page, and stays hidden until the service answers with a passage counted 10 times or more that the book still has. Each row: the passage's first words (about 48 characters, cut at a word), "14 times", and a link to the practice page on that passage alone (`/practice/?book=<slug>&ch=<c>&p=p<n>`). Its footnote: "Each counts the devices that highlighted it or typed it to the end, never who. A passage shows from 10."
- **"14 times", not "14 people".** The drawing says "[N] people"; a count is of devices, and one person with two devices counts twice, so the row says times. The owner may want the drawing's word.
- **What the Worker keeps** (migration 0046, `popular_passages`, also made on first use): the book, the chapter, the paragraph and a count; no person, run, device, time or address, so nothing joins anyone to a passage. POST /totals/passages is checked like the site totals' record (origin, TOTALS_LIMIT by address, a 512-byte cap, no cookie read); GET /totals/passages/:book gives the three highest counts of 10 or more, the earlier passage first on a tie, cached five minutes. Nothing ages out, so the sweep is unchanged. A book split again later keeps its old counts under the old numbers; a passage the book no longer has is passed over by the page.
- **The promise's one sentence** (74.1 A), at the end of the first item of Privacy at a glance with accounts on, after the progress link's: "Count passages, off until you turn it on in Settings, sends an anonymous count for a passage of a book on this site that you highlight or type to the end." The privacy page's Site totals has a paragraph, Popular passages, on what is sent and kept, and its list of what stays on this device names the switch and the passages sent. The guide's Privacy settings has one sentence on Count passages, with accounts only. The guide's own privacy summary is unchanged.
- **No menu row**, and no page of its own.
- **An older account service** answers 404 to GET and the details show nothing; a count sent to it is lost, and that passage is not sent again from this device.
- **Calm.** The section is hidden in the markup and shows only once the details open with the service answering, out of the calm gate's reach, so the book pages measure as before. With accounts on, the privacy page (its first item's sentence, the Site totals paragraph and one list item), the guide (one sentence in Privacy settings), Settings (one row in Privacy) and 74's entry on What's new may rise by exactly what their new content measures. Ceilings are left for the merge. Accounts off: nothing changes.

### Release 75, as built (16 November 2026, `task/75-classes`)

Where the board left it open, built without asking:

- **Three pages, from Groups.** /classes/ (Join a class for everyone; signed in, your classes and Make a class), /classes/class/?id=<id> (one class, as its teacher sees it) and /classes/join/ (a pupil, with no account). All are built only with accounts, since the service is the account service. There is no menu row: release 76 lays out the menu and adds Classes to Compete's Together group. Until then Groups has a Classes row, shown signed out too, so a pupil can find Join a class, and the guide links both pages. Classes' back link is Compete, where it will sit; the other two go back to Classes.
- **The age question (S.1).** Signed out, Account shows the board's first screen before any way to sign in: "Before you make an account: are you 13 or older?", Yes, I am 13 or older, and No. The answer is kept only in this browser (`tt:age13`), not on the account, so a browser is asked once and the service keeps nothing new; a line before the first paint shows the ways at once for a browser that said yes. No shows the board's note with Join a class, and offers no button to answer again: only clearing the site's data asks again. That choice, and the wording, are for the lawyer to read (TODO.md, 75).
- **Making a class (S.2).** The board's sheet: what you will see of each pupil, the box, and Make the class, which stays off until the box is ticked; the service refuses a class without it. The site names the class with two words, as it names groups; Another name is on the class's page, at any time, not in the sheet. The code is three letters and four digits, such as QTR-4827, without I, L, O, 0 or 1, typed in any case and with or without the dash. It lasts as long as the class. An account has up to 10 classes, and a class up to 40 pupils.
- **Joining (S.3).** Two steps: Find the class names it, then Join <its name>. The site picks the pupil's name when they join, so the page shows it after Join, not before as drawn, with "Tell your teacher this name is you." "Only the teacher sees" is read as no other pupil: the pupil sees their own name, as the drawing shows. The key is kept in this browser for the open profile, one class for each profile; a new visitor's place is kept under "default" until their profile is first saved.
- **The summary (S.4).** Speed and accuracy and the five weakest keys are worked out as a progress link's are (the last 30 runs; a key after 20 presses), lessons passed as Learn counts them, and minutes this week from the daily record, Monday to today on the pupil's device. The browser sends it when Practice or Join a class opens and four seconds after the last of a run of runs; the service keeps only the last one, and shows a week's minutes as none once that UTC week is over. A pupil's row shows "12 lessons, 25 min this week" and "31 wpm, 94%"; pressing it opens the weakest keys and Take out of the class.
- **Work (S.5).** One piece at a time: a stage of the course (any of the 28), a timed test of 15, 30, 60 or 120 seconds or a test of 10, 25, 50 or 100 words, Training (letter practice) or adaptive practice. A stage is done when every lesson in it is passed; the rest when the pupil has typed one since the work was set. The card is "From your class", the class's name, "<the work>. Your teacher set it." and Start it, at the top of Practice and the home page as they open with nothing in the address, so it does not sit over the lesson or test it started. Start it opens the stage's first lesson not yet passed, the test, Training or adaptive practice. The teacher's row says "Done by N of M"; new work starts the count again.
- **Keeping (S.6).** A visit is the teacher opening the class or a pupil's browser sending. Close the class, Take out and Leave the class each ask for a typed word (close, remove, leave), since each deletes numbers for good. A pupil whose class was closed, or who was taken out, is told so and the place is forgotten. Clearing a browser's data leaves its place in the class until the teacher takes it out; Delete everything says so.
- **The limiter.** A class's pupils often share one address, so a pupil's writes are limited by the pupil, a known code by its class, and only a code that matches nothing by the address that tried it.
- **Privacy.** The privacy page has a part, Classes. Its two sentences on what leaves the device now name being in a class, and the guide's sentence names joining one (`check-share-copy` and `check-progress-link` pinned with them).
- **Migration 0047**; the Worker also makes both tables on first use.

### Release 70, as built (16 November 2026, `task/70-family-groups`)

Built on `task/75-classes`, on a class's rules and its code. The board's family screens (join a family, the notice; the family, as its maker sees it) and its note q70: 70.2 A (the maker sees minutes typed this week, speed, accuracy and whether the goal is met), 70.3 A (the notice above Join and at the top of the family's page), 70.4 A (the code works once and ends in seven days), 70.5 A (one goal for the family, in minutes), and Join reached from Groups with no new menu row. Where it was left open, built without asking:

- **Three pages, as Classes.** /families/ (Join a family for everyone; signed in, the families you made, Make a family, and the families your account is in), /families/family/?id=<id> (the maker's view) and /families/join/ (a member, with or without an account). A Families row on Groups, beside Classes and shown signed out too; release 76 adds Families to Compete's Together group.
- **Making one.** The class's sheet, with what you will see of each member (minutes typed this week, speed and accuracy now, whether they met the goal) and the box "I am an adult in this household." The site names the family. An account makes up to 3 families, and a family holds up to 12 members besides its maker.
- **The code.** The class's form, three letters and four digits (the board's FAM-2193 has a 1, which a code never holds, so the page's example is FAM-2493). A family starts with one; it works once (used up as someone joins) and ends in seven days; New code makes another and ends the old one. The maker's view says when it ends, or that it was used or ended.
- **Joining.** Signed in on Join a family, a person joins with their account, which is for people 13 or older (S.1 A); signed out, with no account, as a pupil joins a class, and the browser keeps a key. The maker cannot join their own family. Everyone gets a name the site picks, as pupils do, not their handle; the board's drawing shows such names. An account's family is listed on Families, and its row opens the member's view on any device signed in to that account.
- **The goal (70.5).** 15, 30, 45, 60, 90 or 120 minutes a week each, 60 at first; Change the goal. A member's row says "75 min, goal met" or "10 min, 50 to go", with speed and accuracy. A member's own view says "25 of 60 min" or "Goal met: 75 min", from this browser.
- **You, on the maker's view.** The drawing shows the maker as a row, "You". It is worked out in the maker's own browser from the open profile and sent nowhere, so the maker keeps no summary on the service.
- **What a member's browser sends.** The class's summary with fewer parts, FAMILY_FIELDS: minutes this week, speed and accuracy, and whether the work is done; no lessons and no weakest keys, since 70.2 names neither. It goes when Practice or Join a family opens and four seconds after a run, as a pupil's does: with the key, or with the session for an account member, only while that account is signed in here.
- **Work.** The same kinds as a class, on the same sheet, with the same card on Practice, "From your family" and "<the work>. It was set for your family.", under a class's card when a profile has both.
- **Reused, not copied.** The family's code, work, summary, place store, sheet and card are the class's own modules, widened where they had to be (the sheet became a partial and a script; the card and the place store take either). On the Worker, social/families.ts takes its codes, keys, names, work and summaries from social/classes.ts. The gate `families` holds this.
- **Keeping and leaving.** As a class: kept until the maker closes it or deletes their account, or a year after anyone last visited it; a member leaves at any time, and the maker can take one out (both ask for a typed word, as closing does); deleting a member's account takes them out.
- **Privacy.** The privacy page has a part, Families, and its sentences on what leaves the device, and the guide's, now name a family too.
- **Migration 0042**, held for 70; the Worker also makes both tables on first use.

## Release 76, the menu laid out again (https://claude.ai/artifact/68Ga7y3QmbYoBrapTLsNvp)

Asked by the owner on 16 November 2026: the whole menu laid out again so every option is visible. Answered the same day: every recommendation, M.1 A to M.6 A and N.1 A to N.4 A. The drawings are the design.

- **M.1, A.** Every section's menu is in titled groups of at most five rows, the way Learn already is, and every page has a row.
- **M.2, A.** A section holds at most five groups of five rows. This replaces the quiet standard's 8 rows a panel (plans/quiet.md and check-menu-coverage change with it).
- **M.3, A.** Weekly hour, Your rival and Teams become real rows in the build with accounts, their values filled in when signed in; the lines Compete's page draws (lb/hour-row.js, social/rival-row.js, social/team-row.js) go.
- **M.4, A.** What a group does (its race, reading, league, bracket, relay and boss) stays on each group's own rows inside Groups; Group race's menu row goes there too.
- **M.5, A.** Five tabs on the phone, as now.
- **M.6, A.** On a computer, a section's panel shows its groups side by side as columns, all in view.
- **Compete:** Boards (Leaderboards, Ranked runs, Rating, Most improved, Weekly leagues), This week (Weekly hour, Your rival), Together (Groups, Teams, Classes, Families).
- **You:** Messages (Inbox, Messages, Ideas and problems), Your progress (Stats, Personal bests, Achievements, Highlights and notes, Share my progress), People (Friends, Books together, Your public page), Yours (Pinned, Your collections, Your picture), Account (Account, Settings). Rival moves to Compete.
- **N.1, A.** Site totals leaves Compete (the owner's ask) for Library's first group, The whole site: Today, Shelves, This season's book, Site totals.
- **N.2, A.** Training has one home: Learn's Training group, with Letter practice and Adaptive practice; Practice keeps Type a test (Start typing, Today's quote, Your texts) and Other ways to type (Endurance, Dictation). Learn: Lessons, Training, Drills, Challenges, Games.
- **N.3, A.** The footer is one line of five links at today's size: Guide, What's new, Contact, Privacy and Site map. Terms and License move to the Site map and to a line at the foot of the privacy page. This changes the owner's decision of 8 November 2026 on the footer's seven links; the gates that pin them (check-menu-coverage, check-bottom-bar, check-menu-subtext) change in the same commit. The people online line stays, under the links on a phone and at the right on a computer.
- **N.4, A.** Library's groups as drawn: The whole site, Long texts, Short texts, Poems and songs, Words and facts.

### Release 76, as built (16 November 2026, `task/76-menu`)

Where the board left it open, built without asking:

- **One rule, one data file.** `src/_data/navigation.js` holds every section as titled groups; `check-menu-coverage` G holds at most five groups of at most five rows, the board's group names and rows, and the total by exactly the new rows: 64 links with accounts on (Weekly hour, Teams, Share my progress and Your picture in, Group race out) and 47 without (Your picture). `pageBreak`, `pageRow` and the "groups" kind of section page went: every section page now lists all its rows under the group names, as its panel does, so Learn's page lists Letter practice, the drills, Sprint and the games too (quiet N2's five-link Learn page gives way to M.1).
- **The filled buttons stay.** Start typing and Start lessons (Next lesson) stay filled buttons above the list on Practice's and Learn's pages (N1), where the drawings show them as rows; in the header's panels they are rows, as before.
- **Values (M.3) on Compete's page only.** `lb/compete-values.js` writes them: the weekly hour's countdown from the clock alone, for everyone, as before; signed in, Your rival's "Practiced today" or "Not yet today" (GET /rival; nothing without a rival), and Teams' "Gold, 1st this week", "Gold, too few typed yet" or "Choose a team" (GET /teams). The header's panels show no values, so no page but Compete's asks the account service for them. The drawn values for Rating, Weekly leagues and Groups are not built (not asked); they can come later the same way.
- **Your rival.** The row shows whether your rival practiced today, not their handle (the drawing's value); the Rival page is titled Your rival, keeps /you/rival/, and goes back to Compete. The privacy page's sentence "on their Rival page and on Compete" is unchanged: the handle still shows on the Rival page, so it still bounds what is shown. `social/rival-row.js` became `social/rival-day.js`, which only sends the day this browser typed; Compete's page still tells it about the rival, as before.
- **Classes and Families** have no row: a comment in Compete's Together group says where 75 and 70 add theirs, after Teams.
- **Group race (M.4)** is a row on each group on Groups, "Group race", to that group's part of /groups/race/, beside Reading together; Start a race stays the maker's button. /groups/race/ is now an item of Groups: its back link to Compete became the breadcrumb to Groups, with its BreadcrumbList (`check-menu-coverage` I). `only: "group"` and `social/in-group.js` stay, unused by any row.
- **You.** Your picture's row, which sat alone at the top of the You page, is the Yours group's row, in both builds, still drawn with its disc and name. Signed out, Inbox and Account hide, and so does People as a whole, under the one Sign in row; Share my progress shows signed out, since it needs no sign-in (73.2 A). The rows are marked `signedIn` in the data, in place of the old rule that hid groups by address.
- **Sections marked current.** /totals/ marks Library and goes back to Library; /weekly-hour/ and /teams/ mark Compete; letter and adaptive practice mark Learn. Pages under /you/ still mark none, as before.
- **The panels (M.6).** From 1024 px one column a group, each 11 to 16 rem wide, every row in view; from 768 to 1023 px, a section of four or five groups sits three to a row, so it fits a tablet. A note too long for its column (Stats' line, who is signed in) goes under its link.
- **The footer (N.3).** The five links stay centered, at today's size, where the drawing put them at the left; the people-online line, on the home page only, sits under them on a phone and at the right of their line from 768 px, keeping its room so it moves nothing. The phone menu's More holds the same five. The privacy page ends with "The terms say how the site may be used, and the license says what you may copy from it." Search still finds Terms and License by their old words (`search.js`).
- **The guide** says where things are now: Compete → Your rival, Compete → Teams, Compete → Weekly hour, each group's Group race row, the site totals under Library, letter practice in Learn's Training, Share my progress under You, and how the tabs and panels lay out groups; two older lines that still named a Settings button in the header now name You's menu. The privacy page's rival and teams sentences name Compete.
- **Calm.** No ceilings written; the merge raises them.

## Release 69, a shared boss (https://claude.ai/artifact/VB9EqSsZDUjEsjMyhWmXbz)

The tier 10 board, read again on 16 November 2026 while building; answered 15 November 2026 with every recommendation (TODO.md, tier 10), and no comment on the board says otherwise. Two drawings: the shared boss (left) and the maker starting a boss (right).

- **Decided on the board.** Boss Battle played by a whole group across a week. Every counted run a member types does damage to one shared boss. The group wins if it falls by Sunday. The maker starts it. Members see the group's total, not a ranking. The boss resets weekly.
- **69.1, A.** The boss's health is set by the group's size, a number per member, so a small group can win (not easy, medium or hard chosen by the maker).
- **69.2, A.** One point of damage for each correct character in a counted run, with a cap on each run so one long run cannot carry the week (not damage by speed).
- **69.3, A.** Each member sees only their own damage beside the group's total (not the group's total alone).
- **69.4, A.** The maker picks the boss from the Boss Battle list (the site does not pick one each week).
- **69.5, A.** A win leaves a mark on the group page; a loss costs nothing, and a new week starts fresh (leftover health does not carry over).

### Release 69, as built (16 November 2026, `task/69-shared-boss`)

Where the board left it open, built without asking:

- **One page, from Groups.** A group's boss is /group-boss/?group=<id>, as drawn: the group's name to go back, the boss's picture and name, the health left as a bar and as "Health left: 2,200 of 6,000. The group has done 3,800 damage this week.", "Falls by Sunday, or it stays. 3 days left.", Type to hurt the boss, and Your part this week. Compete's panel is at its cap, so there is no menu row: each group on Groups has a Boss row to it, with the boss's name, "Beaten this week", "From Monday", or for the maker of a group with none, "Start one". Menu caps are unchanged.
- **The picture.** The boss's own Lucide icon from Boss Battle (games/boss.js), drawn large, so the shared boss is the game's boss. The board's drawing of a creature is not used; the owner may want a drawing of each boss instead (a picture, which the rules allow).
- **The numbers.** 2,000 health for each member (69.1) and at most 500 damage a run (69.2), in social/shared-boss.js, which the Worker and the site share. A 60-second ranked run at 40 wpm does about 200; a member who types ten such runs a week does their share. The health follows the members the group has now, and the total is the sum of the current members' parts, so a member who leaves takes both with them.
- **Counted runs.** The server keeps no list of a person's runs, so a counted run is one this Worker replayed and accepted itself, as for a handicap duel (release 58): a ranked run sent with a ticket (POST /lb/submit), a duel's run and a group race's run. Its damage is the correct characters of the Worker's own replay. A run sent to a quote's own board needs no ticket, so the same run could be sent again; it does no damage. A run typed before a person joined, or before the boss's first Monday, does none either.
- **The week.** Monday to Sunday (UTC), as the groups' weeks. A boss started on any day but Monday first comes on the next Monday, as the start drawing shows, so it always has a whole week; then it comes back every Monday at full health until the maker stops it (69.5 A: a new week starts fresh). Stop the boss ends it at once and deletes the week's damage; the marks stay.
- **The mark (69.5).** A week the boss fell is kept with the group and counted as Bosses beaten, a row on the group on Groups and on the boss's page, once there is one. A week it stood leaves nothing.
- **Members and no ranking (69.3).** The view names no member. A member sees the group's total and their own part; a member who has typed nothing sees 0. Starting a boss sends nobody a notice and costs no send; a boss needs two members, as a race does, and one at a time.
- **Deletions.** A member's part goes when they leave or are removed, on a block between them and the group's maker, and with their account; the hourly sweep deletes a week's parts once the week is over; closing the group deletes the boss, its parts and its marks.
- **An older account service.** GET /groups/:id/boss answers 404: the page says "Shared bosses are not ready yet. Try again later." and shows nothing else, and Groups shows no Boss row, since the older GET /groups sends no `boss`.
- **Migration 0041** (0032 to 0040 are releases 61 to 68 and 55, on their own branches).
- **Calm.** The page's signed-in part and Groups' rows show only signed in, out of the calm gate's reach; /group-boss/ gets its ceilings from its first measure. With accounts on, the privacy page (a paragraph and a sentence in How long), the guide (a paragraph) and 69's entry on What's new may rise by exactly what their new content measures.

## More modes (task/modes1, releases 115 to 119)

New typing modes on a page of their own, /modes/ (pages/puzzle-run.js, puzzles/kinds.js), one release each: Proverbs (115), Riddles (116), Numbers and dates (117), Morse code (118) and Fill in the blank (119).

- **Calm, release 114.** /modes/ gets its ceilings from its first measure. /guide/ is raised by exactly what its More modes section and the Proverbs paragraph measure, accounts off: words of interface 114 to 116 at 1440, screens tall 111.2 to 112.3 at 390 and 87.7 to 88.6 at 1440. /changelog/ was already over its ceiling before this branch (entries 108 and 110 came after release 113 set it), so it is left for the merge.
- **Calm, release 115.** /modes/ is raised by the Riddles group (words of interface 41 to 56 at 390 and 44 to 59 at 1440, one more first-screen control at each width); /guide/ by the Riddles paragraph (screens tall 112.3 to 112.9 at 390 and 88.6 to 89.1 at 1440). Accounts off.
- **Calm, release 116.** /modes/ is raised by the Numbers and dates group (words of interface 56 to 80 at 390 and 59 to 83 at 1440, four more first-screen controls at each width); /guide/ by the house rule (screens tall 112.9 to 113.7 at 390 and 89.1 to 89.7 at 1440). Accounts off.
- **Calm, release 117.** /modes/ is raised by the Morse form (words of interface 80 to 104 at 390 and 83 to 107 at 1440, first-screen controls 14 to 15 at 390 and 13 to 16 at 1440, screens tall 1.4 to 1.6 at 390); /guide/ by the Morse paragraph (screens tall 113.7 to 114.3 at 390 and 89.7 to 90.1 at 1440). Accounts off.
- **Calm, release 118.** /modes/ is raised by the Fill in the blank group (words of interface 104 to 121 at 390 and 107 to 124 at 1440, screens tall 1.6 to 1.8 at 390 and 1.3 to 1.5 at 1440); /guide/ by its paragraph (screens tall 114.3 to 114.8 at 390 and 90.1 to 90.5 at 1440). Accounts off. The site map's new rows (More modes and each mode, release 114 on) measure under its ceiling. A calm run in this sandbox also measured /, /practice/ and /sitemap/ below their ceilings; those were not lowered here, since nothing on this branch changed them.
- **Calm, release 124 (many more achievements).** /guide/ is raised by exactly what its new sentences on achievements measure (0.16 screens at 390 and 0.12 at 1440, rounded up to a tenth): accounts off, screens tall 114.8 to 115.0 at 390 and 90.5 to 90.7 at 1440; accounts on, 129.7 to 129.9 at 390. The guide was already a little over before this branch (114.9 at 390 off, 129.7 at 390 on, and one more word of interface at 1440 off, 117 against 116), so with accounts off it still measures 115.1 at 390 and 117 words; that excess, and /changelog/ (over its ceiling before this branch: release 119 and the fixes came after it was set; 124's entry measures 0.73 screens at 390 and 0.51 at 1440 off, 0.83 and 0.58 on), are left for the merge. /stats/ measures within its ceilings in both builds: the achievements are drawn for a profile with runs, which the calm gate's new visitor has not.
- **Calm with accounts on.** /modes/ gets its ceilings from its first measure with accounts on (release 118's page). /guide/ with accounts on measured 125.1 to 129.6 screens at 390 and 98.2 to 101.8 at 1440, more than the section adds without accounts, so part of it is older drift: left for the merge. check-menu-coverage with accounts on fails F, G and H on the Sign in button (release 106), which this branch does not touch.

## Three games (task/games2, releases 121 to 123)

Word Stack (121), Word Snake (122) and Typing Golf (123), each a game in the shared shell with its own page, gate and release (notes/games-review.md).

- **Calm, release 121.** /practice/word-stack/ gets its ceilings from its first measure. /games/ is raised by exactly what Word Stack's card measures, accounts off: words of interface 114 to 138 at 390 and 117 to 141 at 1440, screens tall 2.1 to 2.3 at 390, first-screen controls 24 to 27 at 1440. /guide/ by its How to play: screens tall 114.8 to 115.1 at 390 and 90.5 to 90.7 at 1440, words of interface 116 to 117 at 1440 (its heading in the contents). /menu/play/ measures under its ceiling. /changelog/ is left for the merge, as before.
- **Calm, release 122.** /practice/word-snake/ gets its ceilings from its first measure. /games/ is raised by exactly what Word Snake's card measures, accounts off: words of interface 138 to 162 at 390 and 141 to 165 at 1440, screens tall 2.3 to 2.5 at 390 and 1.3 to 1.6 at 1440. /guide/ and /menu/play/ measure under their ceilings.
- **Calm, release 123.** /practice/typing-golf/ gets its ceilings from its first measure. /games/ is raised by exactly what Typing Golf's card measures, accounts off: words of interface 162 to 187 at 390 and 165 to 190 at 1440, screens tall 2.5 to 2.8 at 390. /guide/ by Word Snake's and Typing Golf's How to play and the golf lines in How the games count (Word Snake's alone measured within the tolerance): screens tall 115.1 to 115.3 at 390 and 90.7 to 91 at 1440.
- **Calm, release 125 (every menu link two presses away).** The owner's decision of 22 November 2026 (plans/menus.md) puts every link of a section back on its page, so the five section pages hold more controls, and each is raised by exactly what it measures (CALM_RAISE). First-screen controls, accounts off: /menu/practice/ 16 to 21 at 390 and 15 to 20 at 1440, /menu/learn/ 18 to 25 and 17 to 24, /menu/library/ 18 to 30 and 17 to 29, /menu/you/ 18 to 23 and 17 to 22; accounts on: /menu/practice/ 17 to 22 and 16 to 21, /menu/learn/ 19 to 26 and 18 to 25, /menu/library/ 19 to 33 and 18 to 32, /menu/play/ 19 to 33 and 18 to 32, /menu/you/ 20 to 26 and 20 to 25. /menu/play/ without accounts gains its group's title, Games: words of interface 27 to 28 at 390 and 30 to 31 at 1440. Every other words ceiling of the five came down (the groups' lines are no longer on the pages), and /menu/you/ is one screen tall in both builds, down from 1.4 and 1.3. The 21 group pages' ceilings went with the pages. /changelog/ was over its ceiling before this branch (above) and its new entry adds a little more: left for the merge.
- **Calm, release 125 again (rows, Play and Compete, You in the menu, a Settings button, column panels).** The owner's decisions of 22 November 2026 (plans/menus.md, the third answer and the later decisions), raised by exactly what they measure (CALM_RAISE), both builds. Every page gains the header's Settings button: one more control in the first screen at 390 (where Settings sits left of Menu) and, with accounts, two more at 1440 (Settings, and Compete among the sections), and two to three more words of interface (Settings, Compete); without accounts the bar has four tabs, and those ceilings came down to 4. The menu pages may scroll now (plans/quiet.md, standard 11 as restated): screens tall, accounts off, /menu/learn/ 1 to 1.5 at 390 and 1.3 at 1440, /menu/library/ 1.8 and 1.5, /menu/you/ 1.3; accounts on, /menu/practice/ 1.2 at 390, /menu/learn/ 1.8 and 1.5, /menu/library/ 1.9 and 1.6, /menu/you/ 1.5 and 1.3. Their first-screen controls came down (rows hold fewer to a screen than chips did), and Play's words rose by its games (accounts off 28 to 33 at 390 and 31 to 37 at 1440). /menu/compete/ has its first ceilings with accounts (42 words, 18 controls and 1.2 screens at 390; 46, 24 and 1 at 1440). The phone menu holds You's rows: words 14 to 35 (off) and 43 (on), first-screen controls 10 to 12 and 13, screens 1 to 1.5 and 1.7. Settings opened over the page is one press deep at 1440 (depth 2 to 1). The header's panels as columns: Library's panel words 52 to 38 and You's 51 to 40 with accounts, fewer since the groups' lines left them. /sitemap/ with accounts holds Compete's page: screens 2 to 2.3 at 390. /changelog/ with accounts, already over before this branch, rises with release 125's longer entry and the header (screens 72.9 to 74 at 390, 49.9 to 50.5 at 1440).
- **Calm with accounts on (releases 121 to 123 together, one accounts-on build).** The three game pages get their ceilings from their first measure. /games/ is raised by exactly the three new cards: words of interface 117 to 189 at 390 and 120 to 192 at 1440, screens tall 2.1 to 2.8 at 390 and 1.3 to 1.6 at 1440, first-screen controls 26 to 28 at 1440. /guide/ by the three How to play sections and the golf lines: screens tall 129.7 to 130.2 at 390 and 101.9 to 102.3 at 1440. Play's Games group holds six links with accounts on now (the first game, the four newest, All games), one more than before: /menu/play/ words of interface 64 to 65 and 67 to 68 (its line), /menu/play/games/ words 28 to 30 and 31 to 33, first-screen controls 20 to 21 and 19 to 20.

## Skyline Guard, and two games retired (task/games3, release 127)

The owner, 22 November 2026: "The snake game sucks as does the word Tetris game. Build a defenders style game too." Asked which kind: "Base defense from above: words fall toward cities at the bottom of the screen; typing a word fires a missile that destroys it before it lands."

- **Retired.** Word Snake and Word Stack (releases 122 and 121) are gone: their pages, scripts, styles, gates, calm ceilings, guide sections and cards. /practice/word-snake/ and /practice/word-stack/, with and without the slash, and the older /practice/snake and /practice/tetris that led to them, go to /games/ with a 301. Bests saved under `snake-*` and `stack-*` stay in profiles as they are.
- **Their achievements.** Every id ever shipped stays in the catalog (check-achievements I). The ten of the two games are marked `retired` (engine/achievements.js): never earned anew, not counted in the guide's total, and shown on Stats only to a profile that holds one, in its game's group, with only the ones it holds. Every group offered still holds two or more.
- **Skyline Guard.** `/practice/skyline-guard/`, games/skyline.js and skyline-rules.js in the shared shell; its design is in notes/games-review.md. Six achievements in a group of its own, under "2026-11-22, release 127" in scripts/lib/achievement-ids.json. Play's Games group (the first game and the four newest) reads Catch the Word, Punctuation Storm, Star Shooter, Typing Golf and Skyline Guard in both builds, the same count of links as before. The desk's Planner loses the two spotlights and gains release 125's and 127's, and its poll of the newest games reads them from games.js.
- **Calm, release 127.** Nothing is raised. /practice/skyline-guard/ gets its ceilings from its first measure, in both builds. /games/ came down by the two cards it lost, less the one it gained, accounts off: words of interface 187 to 161 at 390 and 190 to 164 at 1440, screens tall 2.8 to 2.5 at 390. /guide/ came down a little: screens tall 115.9 to 115.7 at 390 and 91.4 to 91.3 at 1440.
- **Gates.** check-skyline-guard (both builds, in release-check's BOTH_BUILDS), games, achievements, word-filter, menu-coverage, signin-button.

## The tour (task/tour, release 120)

Asked for on 21 November 2026: a guided tour of the site, offered from the guide and from You. No line on the home page: decision 14 of plans/minimal-ui.md is the owner's "no newcomer line under the test", and plans/app.md keeps it ("Decision 14 stands"), so the home page offers nothing and the tour starts only when asked for.

- **Where it starts.** A Take the tour button in the guide's Quick start, after its three ways to begin (placed before them, it moved the Casual line's "home page" link to the phone's tab bar, where calm counts it as crowded), and a Take the tour row in You's Account group, after Settings, in both builds (`/?tour`, so it works from the menus, the panel and search alike).
- **Calm, release 120.** Raised by exactly what the two measure. Accounts off: /menu/you/ words of interface 36 to 39 at 390 and 39 to 42 at 1440, first-screen controls 17 to 18 and 16 to 17; the header's You panel at 1440 words 29 to 32 and controls 14 to 15; /guide/ first-screen controls 29 to 30 at 1440, screens tall 114.8 to 115 at 390 and 90.5 to 90.7 at 1440. Accounts on: /menu/you/ words 45 to 48 and 48 to 51; the You panel words 41 to 44 and controls 20 to 21; /guide/ words 122 to 124 and controls 31 to 32 at 1440, and screens tall by the same 0.2 as without accounts (126.2 to 126.4 and 99.2 to 99.4). The guide with accounts on measures 129.9 and 102 screens, the older drift noted above: still left for the merge. /changelog/ was over its ceiling before this branch (37.2 screens at 390, measured 39.1), also left for the merge.
- **Calm, release 126 (the desk's Planner).** /desk/ measures within its ceilings in both builds, so none is raised: a visitor who is not the owner sees the gate, and the Planner place, like Stats, is drawn only from the service's answer.
- **Calm, the test's sheet on one phone screen (22 November 2026).** The sheet covers the screen under 768 px; `open-test-setup` and `open-test-rules` measure within their ceilings, so none is raised.


## Settings in short pages (task/settings-pages, release 128)

plans/menus.md, answer 3, and its "As built (release 128)".

- **Calm, release 128, accounts off.** The nine group pages (/settings/profile-and-data/ to /settings/accessibility/) get their ceilings from their first measure, marked final as the one page was, except Profile and data's and Sound's, whose small buttons (a row's own button, Play a sample) showed only once their group was chosen on the one page, which calm never measured: those two are not final yet. The theme picker is measured on /settings/look/, one level down (depth 2 to 1). settings-group, the one page's Look group, is gone with the one page. /settings/ is the list now, a menu page held to one screen: its words of interface rise by its lines (45 to 73 at 390, and 125 down to 76 at 1440, where the group no longer shows beside it), its first-screen controls 19 to 23 at 390 (the ten rows, the search and its key) and down from 31 to 22 at 1440, and screens tall fall from 1.4 to 1 and 1.9 to 1. Settings opened over the page shows the same list: words of interface 32 to 60 at 390 (and 109 down to 60 at 1440), first-screen controls 12 down to 11. /menu/learn/lessons/, /guide/ and /changelog/ were over their ceilings before this branch (the guide's Settings section here is shorter than before), left for the merge.
- **Calm, release 128, accounts on.** The ten group pages get their ceilings from their first measure (Account's among them, final). /settings/ rises by its lines as without accounts: words of interface 48 to 83 at 390 and 128 down to 86 at 1440, first-screen controls 21 to 25 at 390 and 33 down to 24 at 1440, screens tall 1.4 to 1 and 1.9 to 1: ten rows and the search fit one phone screen. Settings opened over the page: words of interface 33 to 68 at 390 and 110 down to 68 at 1440, first-screen controls 13 down to 12.
- **Calm, releases 125 and 128 together (22 November 2026).** Release 128's group pages took their first measures on a branch without release 125's header. Merged, each group page carries the header's Settings button and, with accounts on and signed out, Sign in by name, so they rise by exactly those and no more. Accounts off: first-screen controls up by one at 1440 on the seven group pages that failed (the Settings button; its name is a label, not words of interface). Accounts on: words of interface up by 2 at 390 and 3 at 1440, and first-screen controls by 1 at 390 (2 on /settings/, where the list also keeps its search key in the first screen) and 2 at 1440 (Sign in, two words; the Settings button), on each group page and /settings/. /changelog/ grows with the entries of releases 125 to 128: screens tall 44 to 46.2 at 390 and 30.5 to 31.9 at 1440 without accounts, and 74 to 76.2 and 50.5 to 51.9 with them.
- **Calm, release 129 (site totals by period), accounts on.** /totals/ first-screen controls 16 to 20 at 390 and at 1440: the fifth period button (All time joins Day, Week, Month and Year), the From and To dates, and Show, which the owner's "a range of dates" asks for. Screens tall at 390, 2.7 to 2.9. /changelog/ screens tall 76.2 to 76.7 at 390 and 51.9 to 52.3 at 1440, by the entry.
- **Calm, the guide off the footer (22 November 2026).** /changelog/ screens tall by the day's small-fixes entry: 46.2 to 46.5 at 390 and 31.9 to 32.1 at 1440 without accounts, 76.7 to 76.9 at 390 with them. The footer itself is one link shorter, within every page's ceiling.
- **Calm, the clean-up and Skyline Guard's burst (22 November 2026).** /changelog/ screens tall by the clean-up's Small fixes entry and the Skyline Guard line: 46.5 to 46.9 at 390 and 32.1 to 32.5 at 1440 without accounts; 76.9 to 77.4 and 52.3 to 52.8 with them (the 1440 rise with accounts includes the day's earlier small-fixes entry, which that run had not measured).

## Settings shows its values again (task/settings-values, 22 November 2026)

The owner's decisions of November 22, 2026, looking at the list on a phone: no line under a group's name; the values on the group rows and Show only changed back, as the one page had them; the same divider between every row. CHANGELOG.md has what changed.

- **Calm, /settings/, both builds.** Measured on this branch and set to exactly what it measures. Words of interface fall with the lines: 73 to 44 at 390 and 125 to 48 at 1440 without accounts, 85 to 52 and 131 to 56 with them (the values, a word or two each, and "Show only changed" are in these). Controls in the first screen rise by one at 390, the Show only changed switch, which this change adds: 23 to 24 without accounts, 27 to 28 with them; at 1440 they fall, 32 to 24 and 35 to 28. Screens tall fall to 1 at both sizes in both builds: the switch sits beside the title, and the room under the list and above the footer is smaller, so the ten rows of the accounts build fit one phone screen with it (they measured 1.1 with the switch in a row of its own under the list).
- **Calm, Settings opened over the page, both builds.** The same list: words of interface 60 to 32 at 390 and 109 to 32 at 1440 without accounts, 68 to 35 and 110 to 35 with them; first-screen controls stay at 12 and 13 at 390 and fall at 1440, 25 to 12 and 26 to 13; screens tall at 1440 fall from 1.6 to 1. Nothing rises.
- **The group pages** are unchanged by this: the Show only changed row on them shows only while it is on, and calm measures a new visitor's page. Their ceilings are left as they were.
- **Calm, release 130 and the authors' dates (22 November 2026).** /changelog/ screens tall by release 130's entry and the authors' line: 46.9 to 47.6 at 390 and 32.5 to 32.9 at 1440 without accounts, 77.4 to 77.9 at 390 with them (measured before the authors' line; the rest with accounts is measured at the next merge). /today/ words of interface 72 to 73 at 390 and 76 to 77 at 1440 without accounts: On this day's author row says "Born" or "Died" where the empty day said nothing.

## Navigation the Apple way (task/nav-apple, 22 November 2026)

The owner, 22 November 2026: "I definitely want what I see in the design board, navigation the Apple way. ASAP!" The board is four drawings (the computer's Practice and Library panels, the phone's Play and Library pages from the bar), kept out of the repository. Its notes to the owner are not site copy; its "new defense game" is Skyline Guard; its "Search" and "You" words stay the header's icons (the owner's earlier decision). Later the same day: "Compete should be its own navbar and bottom bar button too with the most commonly used/likely used ranked runs and what not", and "Apple only requires hover to open header navlinks so let's adopt that as well instead of click to open, and drop the underlines and arrows for those nav header links."

- **The large places** (`big` in src/_data/navigation.js, with each section's `lead` title and one `under` link). Practice, "Type a test": Start typing, Today's quote, Your texts, Dialogue, Dictionary, with More modes under them (the board's "Every mode"). Library, "Explore the Library": Books (the board's "All books"), Short stories, Poetry, Quotes, Speeches, Today, with Shelves under them ("Shelves by theme"). Play, "Games": Catch the Word, Star Shooter, Typing Race, Boss Battle, Skyline Guard, with All games under them; its other games are "More games". Learn, "Learn to type" (not on the board; the most used): Start lessons (Next lesson), All lessons, Letter practice, Adaptive practice, All drills, All challenges, with Take the tour under them. Compete, "Compete with others" (accounts only; by likely use): Ranked runs, Leaderboards, Weekly leagues, Open duel. No label was shortened, and no link or group was added or lost: the board's regrouped and extra links (Pinned tests, Authors and the like) are not built.
- **Every link a 44 px target.** The board spaces small links at about 25 px (computer) and 32 px (phone). Calm holds the menu pages and the Library panel as final, and a final page has no small control, so every link here is 44 px tall: the lists breathe a little more than the board's.
- **One phone screen.** At 390 by 844 each bar page fits between the header and the bar: the page's title is for screen readers there, the footer is left out where the bar shows (its links are the phone menu's More rows), and the groups sit in two columns whose sides the data balances (`col`). At 320 by 568 they are one column and the page scrolls.
- **Calm, accounts off** (CALM_RAISE, exactly what this measures). Every link of a bar page is in the first screen now, and the lead titles are words of interface: /menu/learn/ first-screen controls 18 to 20 at 390 and 20 to 24 at 1440, words 44 to 45 at 1440; /menu/library/ first-screen controls 20 to 25 at 390 and 21 to 29 at 1440, words 52 to 53 at 1440; the header's Library panel words 35 to 37 ("Explore the Library", less "Browse") and screens tall 0.3 to 0.5 (a panel as wide as the window, every link a 44 px target). Lowered: every bar page is one screen at 390 and 1440 (Learn 1.5 and 1.3, Library 1.8 and 1.5, to 1), and the words at 390 fell with the hidden title and footer (Practice 32 to 24, Learn 40 to 34, Library 48 to 42, Play 33 to 25); /menu/you/ words 36 to 35 and 40 to 39.
- **Calm, accounts on** (CALM_RAISE, exactly what this measures, for the same reasons): /menu/learn/ first-screen controls 20 to 26 at 390 and 22 to 31 at 1440, words 54 to 55 at 1440; /menu/library/ first-screen controls 22 to 28 at 390 and 23 to 33 at 1440, words 60 to 62 at 1440; /menu/compete/ words 46 to 47 at 1440 (its lead title, less the Duels title); the Library panel words 38 to 41 and screens tall 0.3 to 0.5. Lowered: every bar page is one screen (Practice 1.2, Learn 1.8 and 1.5, Library 1.9 and 1.6, Compete 1.2, to 1), words at 390 (Practice 37 to 27, Learn 50 to 42, Library 56 to 49, Play 38 to 28, Compete 42 to 34), and first-screen controls on Practice, Play and Compete.
- **Hover and the plain names.** With a mouse a section's panel opens when the pointer rests on its name (120 ms), switches at once to the next name, and closes 250 ms after the pointer leaves the name and the panel; click, tap and the keys work as before, and You opens on a click only. The names lose their arrows, fill and underline; the current one is semibold. Calm measures the panel by a press, as before, and nothing it measures changed with this.
- **Calm, release 131 merged with 130 and the authors' dates (22 November 2026).** /changelog/ screens tall by release 131's entry: 47.6 to 48.4 at 390 and 32.9 to 33.4 at 1440 without accounts; 77.9 to 79 and 52.8 to 53.8 with them. /today/ with accounts, words of interface 77 to 78 at 390 and 81 to 82 at 1440: the author row's "Born" or "Died", as without accounts.

## Quieter book pages (task/books-simple, the owner's look of 22 November 2026)

The owner's twelve items on A Christmas Carol, on an iPhone: the Continue bug, a book's page on three lines with Continue and Read as equals, the typing view's controls under the text, the reader's one row, sound only in the header, the book's description and a note on each author, and the same quiet pattern on the other item pages.

- **Calm, both builds (accounts off, then on).** Raised by exactly what the change adds, with `CALM_RAISE` naming the owner's requests:
  - `/library/pinocchio/`: first-screen controls 15 to 17 at 390 and 17 to 18 at 1440 off, 17 to 19 and 19 to 20 on: the two information buttons, beside the title (the book's description) and beside the author (the note on the author); at 1440 one of them was already counted, as the title's line was. Screens tall at 390, 3.7 to 3.9 in both builds: the cover, the title and the author on three lines.
  - `/stories/a-case-of-identity/`: first-screen controls at 390, 15 to 16 off and 17 to 18 on (the author's information button; a story has no description); screens tall at 1440, 2.4 to 2.6 in both builds, since the author's name on its own line is now a 44 px control (calm counted it under 44 px at first).
  - `/idioms/id-acid-test/` and `/parables/p-aesop-ant/`: first-screen controls 13 to 14 off and 15 to 16 on, at both widths: Read left More to stand beside Type this, as wide as it.
  - `/changelog/`: screens tall 46.2 to 47.8 at 390 and 31.9 to 33 at 1440 off, 76.7 to 78.2 and 52.3 to 53.2 on, by this release's entry.
- **Lowered** (31 in each build), among them: the reader pages (`/read/?book=`, `?poem=`, `?quote=`) by four words of interface and one first-screen control at both widths, Type this book having moved into More; the practice page of a book at 390, screens tall 5.2 to 1.4 (release 129's four-line window, first measured here); a poem's More menu by one row (Read left it).

## The Apple way, phase 1: a book and an author (task/apple-1, 22 November 2026)

plans/apple-sitewide.md, phase 1, from the board's drawings of a book on a computer, a book on a phone and an author on a computer. Built as drawn, in the site's own tokens and fonts, with these decisions made in the building:

- **The description** is prose in the head, whole when it is 900 characters or less; a longer one shows its first paragraph and More opens release 132's dialog with all of it. A small line under it credits the Standard Ebooks edition.
- **The progress line** is always there (empty, "Not typed yet.", for a new visitor), so the head keeps its height when the script fills it. It says "You stopped on page N of chapter M." when a place is kept, else the share typed.
- **The chapters**: eight rows in the HTML, the window moved to the chapter being read, Show all for the rest (a book of 929 chapters would carry about 60 KB of rows, past check-book-reader's 200 KB). The board draws a hairline under each row; a book's page keeps the owner's rule of 1 November 2026, no rules (check-content-style, L5), so the rows have none. An author's page keeps the hairlines its lists already had.
- **The note on an author** left the book page's dialog: it is prose on the author's page, or at the foot of the book's page for an author with no page of their own (230 of the 688).
- **The life line** on an author's page ("1812 to 1870. English.") is read out of the author's note (`lib/author-lives.js`), so it adds no fact the note does not hold.
- **The way back** ("Books", "Authors") stands at the column's left edge as plain words, without the chevron, on these pages only; the breadcrumb elsewhere is unchanged until a later phase.
- **Quotes** on an author's page: the first five, each a test, then "All N quotes" to the quotes list chosen by them; the other counted kinds a link each under their own heading.

- **Calm, accounts off.** Raised by exactly what was measured (`CALM_RAISE`, the owner's decision of 22 November 2026, phase 1), all on the pages the change draws:
  - `/library/pinocchio/`: words of interface 105 to 124 at 390 and 109 to 128 at 1440 (the credit line under the description, the progress line's words, the year beside the author, the chapters' heading and Show all 36 chapters); screens tall 3.9 to 5.7 at 390 and 2.7 to 4.1 at 1440 (the cover large, the description as prose and eight rows of chapters above the page). First-screen controls fell, 17 to 12 and 18 to 14.
  - `/stories/a-case-of-identity/`: words 95 to 99 and 99 to 103 (the progress line, the parts' heading); screens 3.3 to 3.7 and 2.6 to 2.8 (the card in the cover's place, the parts listed).
  - `/speeches/gettysburg-address/`: words 121 to 128 and 125 to 132; screens 2.8 to 3.2 and 2 to 2.4 (the same).
  - `/plays/hamlet-act-3-scene-1/`: words 29 to 32 and 33 to 36; screens 2.8 to 3.2 and 2.2 to 2.7 (the same).
  - `/guide/`: screens 115.9 to 116.4 at 390 and 91.4 to 91.8 at 1440 (the Library section's lines on the new book page and author page).
  - `/changelog/`: screens 48.4 to 52.2 at 390 and 33.4 to 35.8 at 1440, by this phase's entry.
  - `/authors/?a=charles-dickens` is a new page for calm (`author`), its ceilings its first measure. The description, the note, the chapters, the books and the titles count as content (`CONTENT` in scripts/lib/calm/pages.mjs).
- **Calm, accounts on.** The same pages, by the same causes: `/library/pinocchio/` words 110 to 129 and 114 to 133, screens 3.9 to 5.7 and 2.7 to 4.1; `/stories/a-case-of-identity/` words 100 to 104 and 104 to 108, screens 3.3 to 3.7 and 2.6 to 2.8; `/speeches/gettysburg-address/` words 126 to 133 and 130 to 137, screens 2.8 to 3.2 and 2 to 2.4; `/plays/hamlet-act-3-scene-1/` words 34 to 37 and 38 to 41, screens 2.8 to 3.2 and 2.2 to 2.7; `/guide/` screens 130.8 to 131.6 and 102.7 to 103.4; `/changelog/` screens 79 to 82.8 and 53.8 to 56.2; `author` new.
- **Lowered**: 452 values across the site in the two builds (202 without accounts, 250 with them), most by a word of interface.
