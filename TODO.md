# To do

Work that is decided and waiting to be done, in priority order: do 1 first. Ideas that are not decided yet live in [IDEAS.md](IDEAS.md); how GuerillaType compares with other typing sites is in [PARITY.md](PARITY.md). The larger launch work (accessibility, achievements, lessons, design, icons, copy) is planned in [plans/](plans/README.md); each plan feeds this list a phase at a time as its decisions are made.

Gathered 2026-10-08 from the project plan, the design document for profiles and leaderboards, the review findings, and the reports of the agents that built M6 to M9. Ranked the same day. Tick items off by deleting them; add the date when you add one.

**How it is ranked.** What is exposed to the public right now comes first; then what breaks or misleads visitors on the live site; then what must be safe before accounts are switched on; then the account launch itself; then polish.

## 1. Picking up (added 2026-10-17; updated 2026-10-31)

On main since 31 October: everything the session of 17 October left unpushed or unmerged. First the copy work (check-voice gates the whole site) and the minimal UI plan, released after the service worker fix (the first page after a deploy no longer reads the old build's lessons and challenges). Then `task/sync-revision` (a revision per account, and the three sync review dimensions finished) and `task/polish-rest` (the Colemak and Sturdy terms, and a visit stores nothing until the first save). Every gate passed with accounts on and off, and `npm run upgrade` against the live site, except `check-import-extraction` (see section 3).

1. **The app work** (the owner's request of 31 October: the site should be and feel like an app on desktop and phone). [plans/app.md](plans/app.md) holds the plan and the owner's decisions 1 to 48. All of it is live as of 1 November: the full-mark icons; the flat black-and-white look; the blog folded into the guide; one contact page; the new navigation (four menus, the phone's bottom bar and menu, a one-line footer); the home page as the typing test with the new mode bar and its phone sheet; the results card on one screen; sharing (one press, Type this test with a ghost, the preview card, a video); pages that open on their titles; Roderick Hudson's real text; haptics and the keyboard off by default; outside code served from the site; robots.txt; book chapters on demand; fonts that hold still; minified scripts. Lighthouse at phone settings: 95 to 100 on every page type, the practice page's variants included since `task/practice-refine` (1 November). Left:
   - **The stylesheet split** (step 8) is done (1 November): look.css is folded into the partials it restyled, and each kind of page links global.css and one page bundle (`PAGE_BUNDLES` in eleventy.config.js). The home page's stylesheets went from 53 KB to 40 KB compressed. `scripts/pixel-diff.mjs` compared 46 kinds of page at two sizes in two themes against main (184 of 184 identical), and `check-css-split` pins the rules.
   For the owner, by hand, now that the redesign is released: in the Cloudflare dashboard, Caching, then Configuration, press Purge Everything. On the day of the release Cloudflare still served the removed blog pages (/blog/ and its posts) from an earlier deployment, with a week's cache on them; the build has none, and an address with a query string already answers 404. Without a purge they lapse within a week.
   Also in the Cloudflare dashboard: turn off the managed robots.txt (Security, then Bots, or AI Crawl Control, depending on the plan's labels). While it is on, Cloudflare serves its own file in place of the site's, and Lighthouse marks its Content-Signal lines invalid, which costs every page its search score. The site's file turns away the same AI-training crawlers in standard rules.
2. **The owner's next round (1 November 2026)**, in the order given:
   - **A shorter link when a result is shared.** The owner chose the short code (1 November). Built on `task/short-links`: when you share a run of a public text (a word list, a quote, a lesson, a book page, a drill, a challenge), Share asks the site to keep the run in Cloudflare KV for a year under a random ten-character code, and copies guerillatype.com/s/<code> in place of the long link. A run of your own text never gets one and keeps the long link. The record holds the run as its long link carries it and the hash of a deletion token, nothing else: no account, no address. The browser that made a link keeps the token and offers Delete this link in the share sheet and beside the run on the stats page. The pieces: `functions/s/index.js` (POST /s/, make), `functions/s/[code].js` (GET /s/<code>: a browser is redirected to the /r/ replay, a link preview gets the long link's own title and card; DELETE), `lib/og/short-run.js` (which runs may be kept, read by both the browser and the Function), `lib/og/s-meta.js`, `src/assets/js/share/short-link.js`, the expired page `src/s.njk`, and the gate `npm run short-links`. **It does nothing until the store is bound**: before it sends a run, the browser asks the site whether it keeps short links (HEAD /s/, a request with nothing in it), and until the store is bound the answer is no, so no run is sent and every share gets the long link, as before. Every sentence on the site says "may". For the owner, by hand, to switch it on:
     1. In the Cloudflare dashboard, Storage & Databases, then Workers KV (called KV in some accounts): Create a namespace named `guerillatype-short-runs`.
     2. Workers & Pages, then the GuerillaType Pages project, then Settings, then Bindings: Add, KV namespace. Variable name `SHORT_RUNS` (exactly that), namespace `guerillatype-short-runs`, for Production. Leave Preview without it, so preview builds keep long links, or bind a second namespace there.
     3. Deployments: Retry the latest production deployment, or push. A binding reaches only deployments made after it.
     4. Check on the live site: finish a 15-second test and press Share. The copied link starts `https://guerillatype.com/s/`. Open it in a private window: the replay plays and Type this test works. Back in the first window, Delete this link; within a minute the link opens "This link has expired or never existed".
     5. Recommended: Security, then WAF, then Rate limiting rules (the Free plan has one): when URI Path equals `/s/` and Request Method equals `POST`, 5 requests per 10 seconds per IP, then Block for 10 seconds. It stops one address from spending the day's writes; the site itself never sees or keeps an address.
     Limits of KV on the Free plan: 1,000 writes a day (one per new short link), 1,000 deletes, 100,000 reads (one per opening) and 1 GB stored. A run is at most 10 KB and usually 1 to 3 KB. When the writes run out (they reset at 00:00 UTC), or KV fails for any reason, Share copies the long link and says nothing. A full year at 1,000 links a day and 3 KB each would be about 1.1 GB; real use will be far below that, and a full store also just means long links. To switch it off, remove the binding and redeploy: short links then open the expired page.
   - **No shifting on the other pages.** Remove layout shift as far as it can go on every page and every state (loading, the results card, fonts arriving), measured, not assumed. The navigation's part is done (plans/navigation.md, section 12, with the breadcrumb decision): the header, the menus, the bottom bar and its Library sheet, search and the link back on item pages shift nothing, loading or opening. The practice modes are done (`task/practice-refine`, 1 November): one title line and a caption under the text, the way back in the test bar, tape as a display option, and less than 0.01 of layout shift in every variant and state of "/" and "/practice/" (`check-practice-shift`; plans/app.md, section 5, "The practice page's variants"); every variant scores 95 or more at Lighthouse's phone settings. The library's pages are done (`task/library-minimal`, 1 November): the lists, the item pages and the book page shift 0.0001 or less loading at 390 and 1440 px, fonts included, with the controls drawn in the HTML and no paragraph sized in ch (a ch changes when the fonts arrive). What is left is in the other pages: the reviews page's empty state, and text rewrapping when the fonts arrive elsewhere (any `p` still capped by the default 68ch in typography.css).
3. **The share video's speed** (decided on 1 November: the owner chose the second option). The typing plays at the speed it was typed for up to 20 seconds, and a longer run is sped up just enough to fit in 20: a 30-second test at 1.5 times, a 60-second one at 3 times, a 120-second one at 6 times, and a sped-up video prints its speed ("3× speed") beside the progress line (the owner asked for the label too). Before, every run was squeezed into six seconds. The video takes as long to make as it lasts, so the longest now takes about 23 seconds and is about 7 MB. `videoTiming` in src/assets/js/share/run-video.js; `check-share-flow` C pins it.
4. **Copy follow-ups left for the owner** (from the copy pass): keep "Kipling: If—" with its dash (recommended); the terms page's "a gift to the site's maintainer" could become "a gift to me" (legal wording, owner's call). Done on 1 November: "Your texts" on the practice page, challenge and drill names in sentence case, and the stats, sync, leaderboard and account scripts read by `check-voice` (section J).

Done on 17 October: `/roadmap/` redirects (checked live again on 31 October); the thirteen merged branches are deleted from GitHub; `feat/accounts-and-latency` is kept on purpose (tip f2faee2).

For the owner, by hand: delete these branches on GitHub (the Branches page, or `git push origin --delete <name>`). Main holds every commit of each, so nothing is lost: `backup/main-2026-10-17`, `task/release-1017`, `task/sync-revision`, `task/polish-rest`, and the branches of the 31 October and 1 November releases: `task/redesign`, `task/next`, `task/sharing`, `task/home-mode-bar`, `task/release-sharing`, `task/followups`, `task/release-home` and `task/speed-variants`. The cloud session's git connection refuses deletions (403), as it did on 17 October.

## 000. For the owner, by hand (the night of 15 to 16 November 2026; read this first)

Released overnight, in this order, each with its gates passed in both builds and `upgrade`: race-compare, 41a, 41b, 41c, 41d, 41e, 41a part 2, 42, 43, 44, 45, 46, 51 and 52, 53 and 56, 57 and 58, 47, 48, 49 and 50, the sticky bars over a background picture, 54, 59, 60 and 61. Everything that needs the account service falls back quietly until the Worker is deployed. The steps below are yours; nothing else waits on you.

1. **Sign wrangler in** on this machine: `npx wrangler login` in `workers/api` (it opens the browser). Then, in `workers/api`:
   - `npx wrangler d1 migrations apply guerillatype --remote`, which applies every migration not yet applied: 0020 (pictures, 41b), 0021 (accounts keep more, 41c), 0022 (group races, 41e), 0023 (messages, 46), 0024 (text speeds, 51), 0025 (word misses, 53), 0026 (suggestions and handicap duels, 57 and 58), 0027 (the board, 47), 0028 (votes and following, 48), 0029 (the board's private sort and estimates, 50), 0030 (Most improved, 54), 0031 (rivals, 60), 0032 (profile facts, 61).
   - `npx wrangler deploy`. This also brings the inbox's asks (task/inbox-asks), the group race, messages and the desk, the typical typist, personal bests counted across the site, words everyone misses, suggestions and handicap duels, the board, votes and following on it, Most improved, rivals, and the totals from synced profiles.
2. **Release 46, messages:** see item 46 in section 00 for every step: a Turnstile widget and `TURNSTILE_SITE_KEY` in the Pages build; `wrangler secret put` for `TURNSTILE_SECRET` and `OWNER_ALERT_TO` (and `RESEND_API_KEY` if missing); after the deploy, open /desk/, signed in, and set `OWNER_ACCOUNT` to the number it shows; a rate-limiting rule on /messages; then send yourself a test message and confirm it reaches the desk before the old form service is retired. Until then the contact form sends through the old service, as before.
3. **Cloudflare Pages:** turn on Build cache in the project's build settings, with the framework preset Eleventy, so a release draws only the link-preview cards it changed (see the note below in section 00). Set preview branches to None if not done.
4. **To look at on the live site** (the night's fixes you asked for): the practice page no longer scrolls the words away, and its footer waits for the end of a run; Books together offers any book from a list, its line is centered, and typing counts; shared runs no longer explain their link.
5. **Local main on this machine** was moved to GitHub's main on 15 November; the old local history (17 October) is on GitHub as `backup/main-2026-10-17`.

Gates on Windows: this machine runs the gates with a few local stand-ins (a Node server for `python3 -m http.server`, and a loader hook for modules imported by Windows path), since `release-check` assumes Linux. About 40 gates fail on Windows on main itself (line endings, `\` paths, "Chrome on Linux"); each release was judged against main on the same machine.

Still to build, in TODO order: 55, 62, 63 to 70, 71 to 73 (74 waits for your decision on the privacy promise); and from the night's TODO notes: the You head's jump, Add friend in plain sight, ninety minutes before any leaderboard, leaderboards easy to browse, the XP boards, the curly apostrophe in check-long-text, and an empty Ideas and problems board saying two things.

## 00. Release order (sorted 12 November 2026; read this first)

**Pick up here (15 November 2026, 14:10):** notes/handoff-2026-11-15.md, "Fifth round", lists the five branches waiting to merge (task/race-compare and releases 41a to 41d), what their gates showed, and the order to merge them.

**Pick up here (15 November 2026, night):** read [notes/handoff-2026-11-15.md](notes/handoff-2026-11-15.md) first (release 35 live; releases 36, 37, 38 and 40 and a fix for account-card saved as branches), then [notes/handoff-2026-11-14-evening.md](notes/handoff-2026-11-14-evening.md) and [notes/handoff-2026-11-14.md](notes/handoff-2026-11-14.md).

**The quiet redesign (13 and 14 November 2026) came before release 29 and is live.** It is recorded in `plans/quiet.md`, section 6, with the owner's decision on the calm ceilings, the choices made without asking, and the follow-up work (the guide and Settings id clash, the final ceilings, the sweep and the screen reader hand tests). Phase 8, the quiet sweep, and release 29 shipped on 14 November 2026 (plans/quiet.md, section 8).

The owner wants the site to change quickly, with each feature live as soon as it is ready, and wants to spend as few tokens as possible. So the work is sorted from the smallest and easiest release to the largest and hardest, and the smallest are bundled so one build and one round of gates covers several. Each release is pushed to main on its own, confirmed live, and reported to the owner in a few lines with what to try.

**Builds on Cloudflare (13 November 2026).** Every push to any branch starts a Pages build, and they run one at a time, so work-in-progress pushes to a session branch delay the production build and spend the plan's monthly builds. Until the owner sets preview branches to None (Pages project, Settings, Builds, Branch control), push the session branch as seldom as possible and never push it again at the same commit as main. Release 28's push to main produced no production deployment; this note's commit starts one.

**Owner, by hand: turn on Pages' Build cache (added 2026-11-15).** In the Pages project's build settings, switch Build cache on, and check that the framework preset is Eleventy, since Pages chooses which folders to keep by framework. A Cloudflare build then keeps .cache/og-cards and .cache/html-min (scripts/gen-og-images.mjs, eleventy.config.js), and a release draws only the link-preview cards it changed instead of all 3,600. The cache is dropped after seven days unused, and the next build draws everything once.

**To keep token use low:** one agent at a time (two at most), Sonnet for routine work, only the gates near the change (the full release check once per tier, not per release), tiny copy changes done directly without an agent, and no long reports. The owner should set Cloudflare's preview branches to None, so each release is built at once.

Sizes are rough: **XS** an hour or two, **S** half a day, **M** a day or two, **L** several days, **XL** a week or more, split into its own releases.

### Tier 1: quick wins (XS to S, mostly done or a few lines)
1. **Bundle 1 (XS):** typed text stays on screen when resuming (`task/resume-typed`); the reply address for sign-in mail; contributions through the contact forms, not GitHub. **Built 12 November; live once pushed.** Owner, by hand: `wrangler secret put REPLY_TO` in `workers/api`; turn off Issues, Discussions, Wiki and Projects on GitHub.
2. **Bundle 2 (S), built 12 November (words typed is not in it yet):** best accuracy removed, with average accuracy, clean runs, errors per 1,000 keys and accuracy at speed in its place; per-person totals in Stats: characters typed, time typed, runs started, runs finished and restarts ([stats plan](plans/stats-and-profiles.md), section 1).
3. **Bundle 3 (S), built 12 November, with: Continue typing in the paragraph view; no mention of open source; the guide's sticky contents; Read as an icon; Stats text moved to the guide; the music gate's section S needs a real Chrome to run:** the letters mode (`task/letter-unlock`, one gate to fix); music that plays on across pages (`task/music-continuity`, changelog and gates left).
4. **Bundle 4 (S), built 12 November:** the sign-in icon in the header; Account and Profile at the top of Settings; Leaderboards and Ranked runs in the navigation bar.
5. **Bundle 5 (S), built 12 November:** typed confirmation before anything is deleted for good; handles link to public profiles; sharing a profile; a Compete tab in the phone's bottom bar. Owner, by hand: redeploy the Worker (`wrangler deploy` in `workers/api`) so followers carry the public flag; until then their handles stay plain text.
6. **Bundle 6 (S), built 12 November:** people online (Umami's count, hidden under 5). Owner, by hand: set the `UMAMI_API_KEY` secret on the Pages project; until then the line stays hidden.

### Tier 2: finish the paused branches (S to M; written, needs building and gates)
7. Fonts and text layout (`task/fonts-layout`). **Built 12 November.**
8. Reading and typing times, the daily goal shown, the cover viewer (`task/library-extras`, first half). **Built 12 November.** Similar books and Recommended for you are written but hidden by `src/_data/held.js` until release 14.
9. Quote search in the test, Repeat quotes, your own word lists typed at random (`task/texts-extras`, first half). **Built 12 November.** The 983 passages wait in `src/data/held/passages.json` for release 15.
10. Source and author links, the Authors page (`task/source-links`). **Built 12 November.**
11. The Privacy switch and the remaining settings (`task/settings-parity`, first half). **Built 12 November.** The thirty modifiers and teasing remarks wait behind `HELD_MODIFIERS` and `src/_data/held.js` for release 16; Letter in Delete on error is unchanged, with Letter and the one before as a new choice.
12. Spoken words (`task/speech-hands`, first half). **Built 12 November.** The hand guide waits behind `src/_data/held.js` for release 17.
13. Slovenian, Albanian, Bosnian and the new layouts (`task/languages-layouts`, first half). **Built 12 November.** Arabic, Hebrew, Persian and Urdu and their four layouts wait for release 29: the lists are `hidden` in `src/_data/languages.js`, the layouts in `HELD_LAYOUTS`, the guide behind `held.rtl`.
14. Similar books and Recommended for you (`task/library-extras`, second half). **Built 13 November.**
15. Book passages as very long quotes (`task/texts-extras`, second half). **Built 13 November.**
16. The 30 new modifiers and teasing remarks (`task/settings-parity`, second half). Note: the held modifier "Spoken words" (speak) shares its name with release 12's Accessibility setting; rename it or fold it into that setting first. **Built 13 November:** renamed **Hear each word**.
17. The animated hand guide (`task/speech-hands`, second half). **Built 13 November.**

### Tier 3: new features of middle size (M)
18. Monthly and yearly challenges, and the text of the year ([challenges plan](plans/challenges-drills.md)). **Built 13 November.** The year's ladders are words, hours and days; books finished waits for a finish date in the profile. The text of the year's board comes with release 22 (owner, 13 November).
19. Site totals, public: runs, characters, words, time typed, runs started and restarts, books finished and the rest, from accounts and from the anonymous end-of-run record, nothing under 10 shown ([stats plan](plans/stats-and-profiles.md), section 4). **Built 13 November:** every visitor's anonymous end-of-run record, counted by the Worker (`/totals`). Totals worked out from synced profiles (achievements held, books read to the end, hardest pairs) built 16 November 2026 with release 61, on `task/61-people-like-you`, not yet live. Not yet: challenge counts.
20. Stats: the numbers that matter now, progress over time, the timeline of records; the plain-words summary, off by default. **Built 13 November.** Levels are not yet in the timeline: the profile keeps no date for a level.
21. The header's sound panel and theme panel (0b). **Built 13 November**, with a speaker button of its own (owner's choice); Quick settings keeps its short lists for typing and phones.
22. Leaderboards: the new design with the reset countdown for each language ([leaderboards plan](plans/leaderboards.md), sections 10 and 11). **Built 13 November**, with the text of the year's board. Resets at 00:00 UTC (owner's decision 5). Not yet: movement since yesterday (needs a daily snapshot of ranks), Share your place, avatars and tier colors on the podium (release 38), swiping between windows (release 31 brings the windows).
23. Profiles: sections the owner chooses, records with Watch, the library, achievements. **Built 13 November**, with favorites (book, layout, language, modifiers) from the owner's ideas of 13 November. Not yet: a favorite quote or poem, how many people hold each achievement, ranks over time.
24. Training on the Learn page: the choice of Course or Training, the keyboard map, the summary after each lesson ([adaptive training](plans/adaptive-training.md)). **Built 13 November**: target 35 wpm and 95%, lessons of about 45 seconds, Course first (owner's answers of 13 November).
25. Endurance mode: lengths, splits, saving and resuming ([endurance plan](plans/endurance.md)). **Built 13 November**: 5 minutes to 24 hours and until you stop; breaks of any length, a saved run kept seven days, and no pause rule on records (owner, 13 November: "a healthy ability to pause ... sleep and food and hygiene breaks"). Not yet: word goals, a book or quotes as the source, the quiet view, drawing long texts around the cursor and its hour-long speed gate.
26. Dictation ([content plan](plans/content-modes.md)). **Built 13 November** (`/dictation/`, `pages/dictation-run.js`, `npm run dictation`): quotes and word lists, a sentence or a few words at a time, Say it again and Show the word, punctuation and capitals passed over unless asked for. Not yet: books, poems and your texts (a voice cannot say a line break), and a Stats view of dictation runs (each is kept with `dict`).
27. Daily picks, and first and last lines of the books. **Built 13 November** (`/first-lines/`, `/last-lines/`, `scripts/lib/book-lines.mjs`; Today on the home page, `src/_data/dailyPicks.js`, `assets/js/today.js`; `npm run book-lines`). A line is typed as its paragraph in the book, not as an item of its own. Not yet: a line typed alone, marks for lines typed, and picks that differ from year to year.
28. Passkeys. **Built 13 November** (`workers/api/src/auth/passkey.ts`, `assets/js/auth/passkey.js`, the Account card; section J of `npm run account-card`, and `workers/api/test/passkey.test.ts`). The owner's decisions of 13 November: a passkey is added by someone signed in and never replaces the email link; no recovery codes; any browser that supports passkeys; up to 10, named from the browser.

### Quiet sweep (phase 8 of `plans/quiet.md`), before release 29
The owner's answers of 14 November 2026 (`plans/quiet.md`, section 7): every page and mode the redesign did not reach is brought to the standard in eight streams built side by side (books, the reader, item pages, lists, Compete, games and modes, one typing look, small pages). Each goes live when its own gates pass in both builds. Releases resume at 29 afterwards; releases marked "board first" below start with a design board for the owner. All eight boards were answered on 14 November 2026 (plans/boards.md).

### Tier 4: larger work (L)
29. Arabic, Hebrew, Persian and Urdu, right to left (`task/languages-layouts`, second half). **Quiet:** ships right after the sweep; the mirrored test bar stays one line at 390 px, nothing scrolls sideways, Arabic text is 12 px or more, calm passes in both builds.
30. Stats: kinds of error, habits, typing by mode, text kind, language and layout, the library. **Quiet: board first.** **Board answered 14 November 2026: every recommended choice, and the open questions, in [plans/boards.md](plans/boards.md).** Each new report is one row with a one-figure preview in the grouped list (T1), keeps its own range (T5) and sits in the sidebar on a computer (T6); no hide control on each section; chart labels 12 px or more.
31. Leaderboards: weekly, monthly and seasonal windows; a board for each language and layout; near me and "faster than N%" on the results card. **Quiet: board first.** **Board answered 14 November 2026: every recommended choice, and the open questions, in [plans/boards.md](plans/boards.md).** The windows and filters live in one Filters sheet, not four segmented rows; How ranking works stays in the guide; the percentile line keeps the results card to three buttons and More.
32. Training: letter order for every language and layout, real words mixed in; then capitals, punctuation, numbers and symbols. **Quiet: standard only.** The stages are one grouped list with labels only; Training's settings have one home.
33. Endurance: fatigue, keys that tire first, the speed-duration curve and records. **Quiet: board first.** **Live 14 November 2026 (evening).** **Board answered 14 November 2026: every recommended choice, and the open questions, in [plans/boards.md](plans/boards.md).** The results view opens no sheet inside the card's More; nothing is added to the test screen during a run; nothing scrolls sideways at 390 px.
34. Themed shelves. **Quiet: standard only.** One Shelves row on Library's page, opening the shelves.
35. Reactions, "beat my run" links and duels ([social plan](plans/social.md), phase 2). **Quiet: board first.** **Board answered 14 November 2026: every recommended choice, and the open questions, in [plans/boards.md](plans/boards.md).** The inbox lives under You, never as a sixth tab; the new switches have one home; no sheet opens from another sheet; every picker target is 44 px.
36. Profiles: ranks and the speed-duration curve, matched against the competitive quote site's. **Quiet: standard only.** The profile stays centered and short (P1 to P4); the two new switches join the edit page's grouped list.

### Tier 5: the largest (XL, each split into its own releases when reached)
37. Leaderboards: a board for every quote, racing the board, the rating, seasons and tiers. **Quiet: board first.** **Board answered 14 November 2026: every recommended choice, and the open questions, in [plans/boards.md](plans/boards.md).** No board on catalog rows; the results card keeps three buttons and More; the rating's working is in the guide.
38. Avatars from the mark, with expressions and bandana colors, after the clean vector redraw of the logo; then the mascot across the site, after the owner's decision on the color rule. **Quiet: board first.** **Board answered 14 November 2026: every recommended choice, and the open questions, in [plans/boards.md](plans/boards.md).** The picker is no deeper than two levels; whether the top three keep plain rows (P5) or gain a podium is settled on its board.
39. Preset phrases, the friends feed, the profile showcase; groups, study buddies, typing a book together. **Quiet: board first.** **Board answered 14 November 2026: every recommended choice, and the open questions, in [plans/boards.md](plans/boards.md).** Where the feed, groups and typing a book together live under You or Compete, with no new tab; phrases picked from one sheet.
40. Endurance training plans and breaks; training progress charts and estimates. **Quiet: board first.** **Board answered 14 November 2026: every recommended choice, and the open questions, in [plans/boards.md](plans/boards.md).** Break reminders are one settings group with labels only and the help in the guide; stretch screens appear between runs, not over the test.
41. New collections, one per release: plays, letters and diaries, founding documents, myths and fairy tales, recipes, science writing. **Quiet: standard only.** One Collections row on Library's page; each collection's list uses the shared list bar.


**Releases 41a to 41c (the owner's decisions of 15 November 2026, before release 42).** Recorded in [plans/boards.md](plans/boards.md), "Accounts keep more, and fewer words about privacy". One design board covers the three (15 November 2026): https://claude.ai/artifact/YRXxtfc9wAJqzbvbncw3RR, eleven questions; answered 15 November 2026: every recommendation, in plans/boards.md. Each release is built on its own `task/<name>` branch and goes to main only after its gates pass in both builds.

41a. **Help in place** (M): every information button opens a sheet on the page (a bottom sheet on a phone, the site's dialog on a computer) with a short description and More in the guide; the description is the opening paragraph of the guide section the button points to, written in at build, so the guide stays the one source; without JavaScript the button still goes to the guide. The privacy sentences on the site's screens come down to one plain fact, under twelve words, where a person must act or could lose something; the rest stays on the privacy page and in the guide. Then, as its own change, the privacy page is cut down. Every gate that pins a sentence changes with it; calm ceilings go down. No account. **Part 2 built on `task/41a-part2` (15 November 2026), not yet live:** the screens' privacy sentences cut to one plain fact where a person must act or could lose something (the list is in CHANGELOG.md), with check-share-page, check-short-links, check-share-local-png, check-stats-share, check-account-card and check-share-copy changed in the same commit; then the privacy page folded, each section under its heading. Still to do before it merges: both builds and their gates, and the calm ceilings lowered with `CALM_WRITE=1` (/privacy/, /r/, the share sheet, Settings, the You pages' sheets).
41b. **Your picture and your name** (M): the You button, in the tab bar and the header, shows your picture, or your handle's first letter when signed in without one, or the plain icon, drawn before the first paint. The You page has a head in both builds (picture, level, streak, and the handle when signed in). Friends see your picture always (A10 changes); pictures in the feed, the inbox, groups, books together and duels. A shared run names you by default when you are signed in, handle and picture, with Share without my name on the share sheet; signed out, it carries your picture if you chose one; the picture of a result made in your browser shows them too; the link preview stays the card drawn at build. The run page: everyone can race it, watch it and follow; a duel and a phrase for mutual friends only.
41c. **Accounts keep more** (M): word lists sync; highlights and notes on your own texts sync; your own texts sync up to 100,000 characters a text and 1,000,000 an account, kept by the server too, and a text past the cap stays on its device, marked so, with Export for a backup; replays of personal bests sync; each profile joins the account on sign-in, with Keep on this device only; the keys that delete your short links sync. The background picture you upload stays on its device. No short link for a run of your own text. Feedback kept in the account is release 46. Needs the Worker deploy.

41d. **The owner's look-round** (S): asked for on 15 November 2026 while using the live site. Remove my entries moves into a More button on the leaderboards page; a shelf's rows show covers as the Library's do; Learn's lesson row reads Start lessons until a lesson is passed, then Next lesson, and Learn gains Training; dropdowns show their whole value and open dark on a dark theme; "Power to the typists" sits in small text under the site name on wide screens; each group shows Duel, Type a book together and, for its maker, Invite. Recorded in plans/boards.md. Also, as the owner asked on 15 November 2026: the typing page never scrolls the words out of view (below).
41e. **A group race** (M): the group's maker starts a race on a text the site picks; each member types it once within a day; the group sees everyone's speed, checked by replay as a duel is; a notice in each member's inbox. Group play is easy to reach (the owner, 15 November 2026): Compete's menu and panel gain a Group race row, shown to anyone in a group, beside Groups. After 41b and the fix that brings asks to the inbox, since all three change the inbox. Then release 69, a shared boss, as the owner asked (15 November 2026). **Built 15 November 2026 on `task/41e-group-race`, not yet live** (the owner's four answers and two defaults in plans/boards.md, "Release 41e, a group race"; gates: `group-race`, new, and `menu-coverage`, `signin-button`, `share-copy`, `inbox`, `account-card`, `calm` in the build with accounts). Owner, by hand, once it is merged: in `workers/api`, `npx wrangler d1 migrations apply guerillatype --remote` (migration 0022, group races), then `npx wrangler deploy`. Until the deploy, the Group race page and Start a race on Groups say "This is not ready yet. Try again later."

**Books together: three fixes the owner found on the live site (added 2026-11-15). All three are part of 41d (owner, 15 November 2026), which already moves the picker into social/together.js.** Done in 41d on `task/41d-books` (15 November 2026), pinned by `check-inbox` (section G): (1) Start a book together, and Type a book together in a group, choose from a dropdown of every book of the library, the latest 12 typed in first under "Books you have typed in", then the rest by title; (2) the line takes the book page's column (`.book-together`, now in pages/library.css); (3) the cause was that `chapterOf` read the reader's place (`profile.reading`, reading only, never written by typing), not the typed marks (`profile.bookProgress`), so a run of the book sent nothing; it now reads the typed marks, a run with no mark in this browser asks the account service first, a pair that holds no chapter yet gets it again, and both pages draw the chapter after it is sent. No Worker change.
1. **Choosing the book.** Start a book together lists only the books this profile has already typed in (`recentBooks` in `src/assets/js/pages/together-page.js`), and with none it says to type in a book first. A person should not have to type in a book first: they pick any book of the library from a dropdown (or the library's own search), with the books they have typed in at the top.
2. **The line on a book's page.** "Typing this together with ..." (`#book-together`, `src/_includes/partials/book-reader.njk`) sits to the left of the page's centered column, under the cover, while the title and the chapter heading are centered. It should sit in the same centered column as they do.
3. **Progress that does not show.** The owner had typed two paragraphs of The House at Pooh Corner, and the line still said "you have not started", and the friend's page did not show that the owner had started either. Look first at `mountBookLine` in `src/assets/js/social/together.js`: it calls `sendProgress()` without waiting and then writes the line from the counts it fetched before, and `chapterOf` reads the profile's book record, which a run stopped partway through a chapter may not have written yet. Check that a stopped run of a book typed together sends its chapter, and that both pages show it.

**The typing page must not scroll the words out of view (owner, 2026-11-15).** On a computer the owner scrolled the practice page down until only the key hints ("Tab Enter restart, Esc end the test") and the footer showed, with the words under the header. On any device, the page itself should not scroll during typing: the header, the words and the hints fit the window in one column; a long text scrolls inside its own box, following the cursor as it does now; the footer moves where it does not make the page taller (under More, or only after a run); on a phone the box shrinks to the visible height when the keyboard opens (`dvh`, `visualViewport`), so the line being typed stays above it. Part of 41d (owner, 15 November 2026): the calm ceilings of the practice page and `check-scroll-jolt` change with it.

**The You head should not jump (found while gating 41b, 2026-11-15).** On /menu/you/ the head (41b) is drawn, an empty disc, before pages/you-head.js arrives after the load event; for someone with no picture, level or streak it is then hidden, and the rows under it move up. Decide it before the first paint, as partials/nav/you-early.njk already does for the You button (for example a mark on html when the open profile has none of the three). Later, on its own (not chosen for 41d).

**Sticky bars over a background picture (owner, 2026-11-15).** With a background picture on, the reader's "Back to the article" bar is a hard black box narrower than the page, with the Read button's own darker square inside it, and the same happens to the sticky contents throughout the site. They should sit on the page as the header does: full width or none, one surface, no box within a box. **Done 16 November 2026:** over a picture, the reader's bar and the contents bar below 1024 px are one surface the width of the window (components/backdrop.css). The Read button's darker square is its pressed state while reading, and stays.

**Two sentences off a run's page (owner, 2026-11-15).** A shared run's page says "Their numbers and their handle are in the link. Nothing else about them is." and "The numbers and the public id travel in the address. The text they typed and the replay, if any, sit after the # in the address. This site and its analytics never receive them; they travel only where you choose to send the link." Neither is needed there. Both go in 41a part 2, under the owner's rule of one plain fact only where a person must act or could lose something; the privacy page keeps the facts. **Done in 41a part 2 on `task/41a-part2` (15 November 2026):** both are gone, the line under the heading keeps only the keystroke count, and a run that came by a short link no longer says where it is kept; `check-share-page` (C, H) and `check-short-links` (F) hold that the page says none of it.

**Add friend, in plain sight (owner, 2026-11-15).** A public profile has a clear Add friend button (a friend request), and so does every other place a person's handle appears where it makes sense: a leaderboard row, the feed, a group's members, a duel, a shared run. One press sends the request; the button then says it was sent. Not yet sorted into the release order.

**Leaderboards easy to browse (owner, 2026-11-15).** Moving between the many boards (each test, language, layout, window, quote and the rest) is not easy enough, and the boards will draw people to the site: they need a better way to look through them. Board first: a design board for the owner, starting from release 31's Filters sheet (plans/boards.md), before anything is built.

**XP leaderboards (owner, 2026-11-15; the owner wants Claude's thoughts before deciding).** Two boards: one of skill XP, and one of XP with no limit (earned by practice), each by day, week, month and year.
Claude's thoughts, 15 November 2026:
- Since 8 November XP measures skill (`src/assets/js/engine/skill.js`, notes/xp-model.md): about 100 x effective wpm, plus keys, words and consistency, and it goes down as well as up. A skill XP board is close to a speed board, so it overlaps with ranked runs and the Rating (release 37). It is a state, not a total, so day, week, month and year read oddly for it: one board of skill XP now, per layout and language, and "most gained this week" (release 54, Most improved) covers the time windows.
- XP with no limit counts effort, which is what draws people back, and the windows fit it well. It should not be called XP, since XP now means skill and one word should mean one thing: "Practice" or "Time typed" (minutes, or words typed) reads plainly. Day, week, month and year, reset at 00:00 UTC like the other boards.
- An effort board is the easiest to fake: a script can type all day. Count only runs the account service has checked (replays, as duels are), at a fair accuracy, and with the 90-minute rule below; no daily cap, as the owner asked, but a run that is not plausible counts for nothing.
- Recommendation: build the practice board first (day, week, month, year), and fold skill XP into the existing boards as one more board, both after "Leaderboards easy to browse" above, so they land in the new way of moving between boards.

**Ninety minutes before any leaderboard (owner, 2026-11-15).** A person's runs are placed on a leaderboard, any board, only after they have typed for 90 minutes in all. Decided (owner, 15 November 2026): the 90 minutes are all time typed in the account's synced profiles, in any mode; the runs placed on a board are still checked by replay as now. Still to settle when it is built: what the leaderboard and results card say to someone not there yet (for example how many minutes are left). Not yet sorted into the release order.

**Releases 42 to 74 (the owner's order of 15 November 2026).** Specified in [plans/board.md](plans/board.md) (42 and 46 to 50) and [plans/social.md](plans/social.md), section 6 (51 to 74); releases 43 to 45 below. Each is built on its own `task/<name>` branch, in its own chat, and goes to main only after its gates pass in both builds. Each that adds a page, a sheet or a section starts with a design board for the owner. Each adds a public changelog entry (from 42 on) and a `CHANGELOG.md` entry, and a gate that proves its rules, added to `release-check`. Calm: a release may raise a ceiling by exactly what its own approved content measures, each raise recorded in plans/boards.md (owner, 15 November 2026).

### Tier 6: small things every visitor uses
Design board for releases 42 to 45 (15 November 2026): https://claude.ai/artifact/Dzdzb9JNpQs1TGvGVRap4q, six questions; answered 15 November 2026: every recommendation, in plans/boards.md.
42. **What's new**, the public changelog at `/changelog/` (S): one Markdown file per release in `src/changelog/`, entries from release 1 on, filters by label and by New, Better and Fixed, an RSS feed, links in the footer and the guide. The `/changelog` redirects go in this release. No account. [plans/board.md](plans/board.md), release 42. **Built 15 November 2026 on `task/42-whats-new`, not yet live:** 55 entries (1 to 42, 41a to 41d, and the visible fixes and quiet changes between), 43 of them with accounts off; `npm run changelog` in both builds. Left for the release run: the calm ceilings of /changelog/ and its Filters sheet from their first measure, and any raise the footer's seventh link and the guide's and site map's new lines measure, recorded in plans/boards.md. Releases 41e and 41a part 2 add their own entries when they merge (41a part 2 as `release-41a-part-2.md` with `part: 2`; 41e in `LETTERED` in the gate).
43. **Pinned** (M): anything a person can start can be pinned (a test as set up, ranked runs, boards, lessons, drills, challenges, games with their mode, dictation, endurance, a book at its place, collections and library lists); one row at the top of the mode sheet (phone) and the mode bar's Options (tablet and computer), the full list under You, then Pinned; the last five started as Recent, after the pins; at most 12 pins; the eight lettered presets become pins and the Presets group in Settings becomes one line. Pins sync; Recent and pins of a person's own texts stay on the device. No account, no server. New gate `check-pinned`. **Built 15 November 2026 on `task/43-pinned`, not yet live:** Pin in the test's More menu, on a game's start screen, on a leaderboard (accounts on) and in a list's Filters; the row at the top of Options and of the phone's sheet; You, then Pinned (a new You row in both builds, menu caps 44 and 54, You 12 with accounts on); presets shown as pins with no storage change, and Settings' Presets group one line; pins in the sync blob, last writer per pin, your own texts' pins and Recent kept on the device; `npm run pinned` in both builds (node half 41 checks; its browser half needs a build). Left for the release run: the calm ceilings of /you/pinned/ and How pins work from their first measure, and the raises the new controls measure (the four game pages, More, the You page and panel, the leaderboard), recorded in plans/boards.md; order 58 for its What's new entry, after 41e's and 41a part 2's.
44. **Collections of every kind, and sharing them** (S): a collection holds any library item (`{ kind, id }`, a schema raise that moves quote collections over unchanged); Add to collection wherever Add to favorites is; a shared link carries the entries and a generated name, with Save on opening. No account. **Built 15 November 2026 on `task/44-collections`, not yet live:** schema 9 (a collection holds { kind, id }: a quote, a poem, an idiom or a parable; quote collections moved over unchanged); Add to collection on a quote's results card and in the More of a poem's, an idiom's or a parable's page and of the reader; Type in order; Share and /collections/shared/ with Save. Gates: `npm run collections-share` (new), `storage-migrations` and `sync-merge` extended. Left for the release run: the calm ceilings of /collections/shared/ and the Add to collection sheet from their first measure, and the raises listed in plans/boards.md.
45. **Shared test links** (S): Share this test, beside sharing a run, opens the same setup for one run and leaves the visitor's settings alone; offers Pin; refused for a person's own text or word list. No account. **Built 15 November 2026 on `task/45-shared-tests` (on `task/43-pinned`), not yet live:** Share this test under Share in the results card's More menu, for a timed, word or quote test (its length, word list, punctuation, numbers and modifiers; never the rules, never anything typed); opening a link stores nothing and shows one line above the text from the first paint, with Pin, gone at the next test or the first choice in the bar; a test of your own text or word list is refused with a plain message, and a link that names one opens the visitor's usual test and says why; `npm run shared-test` (node half 28 checks; its browser half needs a build). Left for the release run: calm ceilings for the test link opened and Share this test's sheet from their first measure, and the raises the card's new row and the guide's new paragraph measure, recorded in plans/boards.md; order 60 for its What's new entry.

### Tier 7: messages, the board and the roadmap
Design board (15 November 2026): https://claude.ai/artifact/4643o4uAaSAKhv3noQJfQr, with numbered questions; answered 15 November 2026: every recommendation, in plans/boards.md.
46. **Messages kept on the site** (L): the contact form sends to the account service; a message stays with its sender (under You, then Messages; signed out, by a private key and link); the owner's desk, known by the `OWNER_ACCOUNT` secret; replies, threads with a cap, publishing reviews and thanks from the desk; the email field leaves the form. The owner is told of each new message at once, by mail to the `OWNER_ALERT_TO` secret; a spam challenge from the start (owner, 15 November 2026). Closed threads kept 180 days; a signed-out thread 180 days without visits. The old form service stays as the fallback until the owner confirms the new route works. Migration. [plans/board.md](plans/board.md), release 46. **Built 16 November 2026 on `task/46-messages`, not yet live** (the board's ten answers in plans/boards.md, "Release 46"; gates: `messages`, new, in both builds, and `contact`, `share-copy`, `menu-coverage`, `account-card`, `inbox`, `calm`; Worker tests in `workers/api/test/messages.test.ts`). The desk is at /desk/; the spam challenge is Cloudflare Turnstile (46.7). Owner, by hand, in this order:
    1. In Cloudflare, make a Turnstile widget for guerillatype.com (invisible, "interaction-only"). Put its site key in the Pages build environment as `TURNSTILE_SITE_KEY` and redeploy, so the form carries the challenge before the service asks for it.
    2. In `workers/api`: `npx wrangler d1 migrations apply guerillatype --remote` (migration 0023, messages).
    3. `npx wrangler secret put TURNSTILE_SECRET` (the widget's secret key), `npx wrangler secret put OWNER_ALERT_TO` (where the alert of each new message goes; it stays a secret, never in the repository), and `RESEND_API_KEY` if it is not set yet, which sends the alerts.
    4. `npx wrangler deploy`. It carries the `MESSAGE_LIMIT` rate-limit binding and `ALERT_DAILY_LIMIT` (10 alerts a day, beside the 90 sign-in mails, under Resend's 100).
    5. Open https://guerillatype.com/desk/ and sign in with Google or GitHub. The desk says this account cannot open it and gives its number: `npx wrangler secret put OWNER_ACCOUNT` with that number, and reload the desk.
    6. In the Cloudflare dashboard, add a rate-limiting rule on `api.guerillatype.com/messages` (POST), as for the short links.
    7. Send a test message from the contact page signed out, and one signed in. Check that each reaches the desk, that the alert arrives, that a reply shows beside the message under You, then Messages, and that publishing a review shows it on /reviews/.
    8. Only then: tell the next session to retire the old form service (its endpoint and access key in `src/_data/web3forms.js`, the form's hidden fields, the fallback in `pages/contact-boot.js`, and `WEB3FORMS_KEY` in the Pages environment). Until then a message the service cannot take still goes to the old form service, without a reference.
47. **The board** (L): Ideas, Problems and Things to type, published by the owner from the desk, with status, labels, the owner's response and updates; never shows a sender; security problems never published. "Ideas and problems" under You, linked from the contact page, the guide and the roadmap (owner, 15 November 2026). Needs 42 and 46. **Built 16 November 2026 on `task/47-board`, not yet live** (the board's five answers in plans/boards.md, "Release 47": search and Filters, New and Status as the sorts, the plan's five statuses, a security box on Report a problem and a mark on the desk, /board/ and /board/<n>/). Ideas and problems at /board/, a row under You after Messages in both builds, linked from the contact page and the guide; the roadmap's link waits for release 49. The desk publishes from a message (in the sender's words only when they ticked the form's new box), writes posts of its own, edits status, labels, response, What's new entry and dated updates, and takes posts down; the sender's thread shows "Published as". The build keeps a copy (`src/_data/boardPosts.js`) and the pages ask for the latest; a post newer than the build is served by /board/404.html. Gates: `board`, new, in both builds, and `messages`, `contact`, `menu-coverage`, `account-card`, `css-split`, `calm`; Worker tests in `workers/api/test/board.test.ts`. Left for the release run: the calm ceilings of /board/, its Filters and How the board works from their first measure, and the raises the release's content measures (the You page and panel, /contact/, /privacy/, /guide/, /you/messages/, /desk/), recorded in plans/boards.md. Owner, by hand, in this order, after item 46's steps:
    1. In `workers/api`: `npx wrangler d1 migrations apply guerillatype --remote` (migration 0027, the board: two new tables and one column on messages, additive, so the running Worker keeps working).
    2. `npx wrangler deploy`. Until then the board says it could not be loaded, the desk offers no Publish to board, and the contact form's two new boxes are not kept.
    3. Open https://guerillatype.com/desk/, open a message, press Publish to board, and check that /board/ and the post's page show it without the sender, and that the sender's thread says "Published as". The next build carries a copy of the posts.
48. **Votes, following and merging** (M): one vote per account a day old, counts only; following sends inbox notices; contact-form asks counted apart; merging combines votes once per account. Needs 46, 47 and the inbox. **Built 16 November 2026 on `task/48-votes`, not yet live** (the board's seven answers in plans/boards.md, "Release 48": Vote and Follow under the title, no figure under 10 for votes or asks, asks are messages added on the desk, a merge is final after one confirm, Posts you follow starts on, votes close on Live and Not planned). With accounts: Vote (an account a day old, once, taken back by pressing again), Follow, Sign in to vote when signed out, Most votes on /board/, and Posts you follow in the inbox. In both builds: the count line on a post, from 10. The desk's post page shows the exact votes, followers and asks, adds a message as an ask by its reference, and merges. Gates: `votes`, new, in both builds (release-check's LANE_BOTH), and `board` (its sort check now expects Most votes with accounts), `inbox`, `changelog`, `calm`; Worker tests in `workers/api/test/board-votes.test.ts`. Left for the release run: the calm raises listed in plans/boards.md, "Calm raises for release 48". Owner, by hand, in this order, after item 47's steps:
    1. In `workers/api`: `npx wrangler d1 migrations apply guerillatype --remote` (migration 0028: four new tables and the inbox's `posts` column, additive, so the running Worker keeps working). Apply it before the deploy: the new Worker reads the column.
    2. `npx wrangler deploy`. Until then a post's page shows no Vote or Follow, the inbox shows no Posts you follow, and the desk shows no counts, asks or Merge.
    3. With an account more than a day old, vote on a post and check that the desk counts it once, that a status change on the desk puts one notice in that account's inbox, and that /board/ shows no count until 10.
49. **A public roadmap** (M): Planned, Building and Live lately, from board posts only; the build keeps the last copy, and a build that cannot reach the service carries on with it. The `/roadmap` redirects go in this release. Needs 42, 47 and 48. **Built 16 November 2026 on `task/49-roadmap`, not yet live** (the board's three answers in plans/boards.md, "Release 49": three short lists with no control, linked from What's new, the board and the guide but not the footer, and one quiet line when the latest cannot be loaded). /roadmap/ draws the board's copy (`src/_data/boardPosts.js`) and asks GET /board for the latest, as the board does; the /roadmap redirects are gone. No Worker change and nothing by hand: it fills once item 47's and 48's steps are done. Gates: `roadmap`, new, in both builds, and `changelog`, `menu-coverage`, `calm`, `voice`, `anchors`. Left for the release run: the ceilings of /roadmap/ from its first measure, and the raises the new sentences measure (/changelog/, /board/, /guide/, /privacy/), recorded in plans/boards.md.
50. **Similar posts while writing, and the owner's priorities** (M): up to five published posts while someone writes on the contact form; the owner's private sort and notes; optional rough estimates. Needs 47 and 48. **Built 16 November 2026 on `task/50-similar`, not yet live** (the board's five answers in plans/boards.md, "Release 50": one Vote per row, matching in the browser, five topics, "Expected this month." or "Expected by the end of December.", and a passed estimate that stops showing and is marked on the desk). The contact form shows up to five posts from the build's copy of the board (`src/_data/boardPosts.js`, cut by `similarIndex` in `board/fields.js`) under the main field of a problem, an idea, test feedback, something to type or a game, matched in the browser with no request while someone types; each opens its post and the draft comes back in that tab; Vote (accounts on, signed in, votes open) uses release 48's route. The desk's Board sorts by newest, votes, asks, age and size and marks a passed estimate; a post's page on the desk sets the estimate, the size and private notes (PUT /desk/board/<n>/plan). The size and notes live in `board_private` and never reach a public answer; the estimate shows on a post's page and the roadmap, put in words when the page opens. Gates: `similar-posts`, new, in both builds, and `board`, `votes`, `roadmap`, `contact`, `messages`, `changelog`, `calm`, `voice`; Worker tests in `workers/api/test/board-priorities.test.ts` (406 pass). No new sheet. Left for the release run: the raises the release's content measures, if any (/contact/ only while a box shows, /desk/ only for the owner, the roadmap's and a post's estimate line only when one is set, and 50's entry on What's new), recorded in plans/boards.md. Owner, by hand, after item 48's steps:
    1. In `workers/api`: `npx wrangler d1 migrations apply guerillatype --remote` (migration 0029: the `estimate` column on board_posts and the `board_private` table, additive, so the running Worker keeps working). Apply it before the deploy: the new Worker reads the column.
    2. Deploy the Worker (`npx wrangler deploy`), then rebuild the site so the contact page carries the latest copy of the board.

### Tier 8: competing and comparing
Design board (15 November 2026): https://claude.ai/artifact/LVtmLJjQBWiPnoKDqzE6mR, with numbered questions; answered 15 November 2026: every recommendation, in plans/boards.md.
51. **The typical typist** (S): race a ghost at the median speed of everyone who typed a site text, from 10 runs. No account. [plans/social.md](plans/social.md), section 6. **Built 16 November 2026 on `task/51-52`, not yet live** (the board's answers and how it was built in plans/boards.md, "Release 51"; gates: `typical-typist`, new, in both builds, and `site-totals`, `settings-copy`, `share-copy`, `changelog`, `calm`). Owner, by hand, once it is merged: in `workers/api`, `npx wrangler d1 migrations apply guerillatype --remote` (migration 0024, text_speeds; the Worker also makes the table on first use), then `npx wrangler deploy`. Until the deploy, The typical typist races nothing and the page shows nothing new.
52. **You are not alone** (S): one line after a personal best, "N others set a personal best today", never under 10. No account. **Built 16 November 2026 on `task/51-52`, not yet live** (the board's answers and how it was built in plans/boards.md, "Release 52"; gates: `not-alone`, new, in both builds, and `site-totals`, `share-copy`, `changelog`, `calm`). Owner, by hand, once it is merged: the same Worker deploy as 51 (`npx wrangler deploy` in `workers/api`; no migration of its own). Until the deploy, the card shows nothing new.
53. **Words everyone misses** (M): a weekly drill of the most-missed words of the site's own lists, and a hardest word of the day. No account. **Built 16 November 2026 on `task/53-56`, not yet live** (the board's answers and how it was built in plans/boards.md, "Release 53"; gates: `missed-words`, new, in both builds, and `site-totals`, `not-alone`, `typical-typist`, `share-copy`, `changelog`, `calm`). Owner, by hand, once it is merged: in `workers/api`, `npx wrangler d1 migrations apply guerillatype --remote` (migration 0025, word_misses; the Worker also makes the table on first use), then `npx wrangler deploy`. Until the deploy, Drills and Today show nothing new; after it, the drill and the word of a language show once 20 of its words have each been missed in 10 runs or more in a week, so the first drill comes on the Monday after that.
54. **Most improved** (M): a weekly board of gains over your own past speed, from replayed runs. Account. **Live 16 November 2026** (the board's five answers and how it was built in plans/boards.md, "Release 54": 5 runs in each period, the gain in percent, a row under Compete beside Ranked runs, what is missing and the runs in each period for someone not on it yet, and the top 20). /most-improved/ (accounts on only) shows, for the test and language chosen in its Filters, the top 20 this week by gain: each person's best accepted ranked run this week against the average of their runs in the four weeks before, on the same board; signed in, Your gain, seen by you alone. Every accepted run of a windowed test is now kept for the week it began in and the four after it (`lb_runs`, migration 0030; the Worker also makes the table on first use); the Daily, the Weekly challenge, the text of the year and a quote's own board do not count. Remove my entries deletes the runs; the hourly sweep deletes old ones. Nothing is back-filled, so the first gains show once people have 5 runs in the four weeks before and 5 in the week. Gates: `most-improved`, new, in both builds (node half 32 checks; build and browser halves need a build), and `menu-coverage` (accounts-on cap 57 to 58), `changelog`, `calm`, `voice`, `anchors`, `share-copy`, `leaderboards`; Worker tests in `workers/api/test/improved.test.ts` (428 pass in all). Its ceilings and raises are recorded in plans/boards.md, "Calm raises for release 54". Owner, by hand, once it is merged:
    1. In `workers/api`: `npx wrangler d1 migrations apply guerillatype --remote` (migration 0030: the `lb_runs` table, additive, so the running Worker keeps working).
    2. `npx wrangler deploy`. Until then the page says "Most improved is not ready yet. Try again later." and shows nothing else.
    3. After the deploy, with an account more than a day old, submit a ranked 15-second run and check that /most-improved/?board=time-15 counts it under Your gain (1 of 5 this week).
55. **Weekly leagues** (L): boards of about 30 near your speed, moving up and down, with the seasons' tiers as levels. Account; needs release 37's tiers.
56. **A daily result to share** (M): a picture of the day's run, blocks for clean and missed words, no text and no handle. No account. **Built 16 November 2026 on `task/53-56`, not yet live** (the board's answers and how it was built in plans/boards.md, "Release 56"; gates: `daily-result`, new, in both builds, and `share-copy`, `changelog`, `calm`). The picture needs no account and sends nothing, but it is on the card of the Daily, which the owner chose as the one daily thing (56.1) and which needs an account, so it shows only in the build with accounts, signed in. Owner, by hand, once it is merged: nothing for the service (no Worker change); try a Daily on a phone and on a computer, and press Share on each, since the device's own share and the clipboard cannot be checked by a gate.

### Tier 9: friends and rivals
Design board (15 November 2026): https://claude.ai/artifact/P1TkkwQqTA7wdqy6Q6pEMU, with numbered questions; answered 15 November 2026: every recommendation, in plans/boards.md.
57. **Suggest to a friend** (S). **Live 16 November 2026** (the board's answers in plans/boards.md, "Releases 57 and 58"; gates: `suggest-handicap`, new, accounts on only, and `share-copy`, `inbox`, `changelog`, `calm` in both builds). Owner, by hand, once it is merged: in `workers/api`, `npx wrangler d1 migrations apply guerillatype --remote` (migration 0026, suggestions and handicap duels), then `npx wrangler deploy`. Until the deploy, the Suggest sheet says "Suggestions are not ready yet. Try again later." and the Inbox page shows no switch for them. 58. **Handicap duels** (S). **Live 16 November 2026** (gates: `suggest-handicap`, and `inbox`, whose Duel now opens the new-duel sheet, `share-copy`, `changelog`, `calm`). The same owner steps as 57: migration 0026, then the deploy. Until the deploy, the new-duel sheet shows no Handicap switch and sends a plain duel. 59. **A crowd of ghosts** (M). **Live 16 November 2026** (the board's answers and how it was built in plans/boards.md, "Release 59"; gates: `ghost-crowd`, new, in both builds, and `share-copy`, `settings-copy`, `anchors`, `today`, `changelog`, `calm` in both builds). No step by hand: no Worker change and no migration; the board's runs are read without a cookie through the routes the leaderboards already have. The daily text is on the Today page in both builds; the crowd, its switch and its line are in the build with accounts only, come only from today's board, and need no account to race. 60. **A rival** (M). **Live 16 November 2026** (the board's answers in plans/boards.md, "Release 60, a rival"; gates: `rival`, new, both builds, whose accounts-on half starts the Worker; with it `account-card` and `menu-coverage` for the Rival row under You, and `changelog`, `voice`, `share-copy` and `calm` in both builds; Worker tests `workers/api/test/rival.test.ts`). Owner, by hand, once it is merged: in `workers/api`, `npx wrangler d1 migrations apply guerillatype --remote` (migration 0031, rivals, additive; 0030 is 54's), then `npx wrangler deploy`. Until the deploy, the Rival page says "Rivals are not ready yet. Try again later." and shows no switch, and Compete shows no rival row. The first pairing runs in the first hourly sweep after the deploy, and then early each Monday (UTC). Calm, accounts on: /you/rival/ needs its first ceilings (`CALM_WRITE=1`), and You's panel, the privacy page, the guide and 60's entry on What's new rise by exactly what their new content measures. 61. **People like you** (M; first finishes release 19's totals from synced profiles). **Live 16 November 2026** (the board's answers in plans/boards.md, "Release 61, people like you"; gates: `people-like-you`, new, both builds, whose browser half stands in for the service; with it `stats-reports` and `stats-numbers` for the new row with accounts, and `changelog`, `voice`, `anchors` and `calm` in both builds; Worker tests `workers/api/test/people.test.ts`). Owner, by hand, once it is merged: in `workers/api`, `npx wrangler d1 migrations apply guerillatype --remote` (migration 0032, profile facts and the day's answer, additive; 0030 is 54's, 0031 is 60's), then `npx wrangler deploy`. Until the deploy, People like you says "People like you is not ready yet. Try again later." and the site totals page shows none of its three new lists. The first answer is worked out at the first hourly sweep after the deploy, and each day after; until 10 people have sent facts, every group says it has fewer than 10. Calm, accounts on: /stats/#people-like-you needs its first ceilings (`CALM_WRITE=1`), and /stats/ (one row), the guide, the privacy page and 61's entry on What's new rise by exactly what their new content measures. Release 19's challenge counts are still to do. 62. **Shared achievements** (M). All but 59 need an account. [plans/social.md](plans/social.md), section 6.

### Tier 10: events, teams and groups
Design board (15 November 2026): https://claude.ai/artifact/VB9EqSsZDUjEsjMyhWmXbz, with numbered questions; answered 15 November 2026: every recommendation, in plans/boards.md.
63. **A weekly typing hour** (L). 64. **A site-wide book** (L; no account). 65. **Teams by bandana color** (L). 66. **Group reading schedules** (M). 67. **Group against group** (M). 68. **Brackets and relays** (L). 69. **A shared boss** (L). 70. **Family groups** (L; waits for the school features board). [plans/social.md](plans/social.md), section 6.

### Tier 11: last, or after a decision
Design board (15 November 2026): https://claude.ai/artifact/4T8R3mLczRwFYt3okDrNXn, with numbered questions; answered 15 November 2026: every recommendation, in plans/boards.md.
71. **Votes with fixed answers** (M). **Built 16 November 2026 on `task/71-votes`, not yet live** (the board's answers and how it was built in plans/boards.md, "Release 71, votes with fixed answers"; gates: `fixed-votes`, new, in both builds, whose browser half stands in for the service, and `changelog`, `voice`, `public-clean` and `calm` in both builds; Worker tests `workers/api/test/fixed-votes.test.ts`). Owner, by hand, once it is merged: in `workers/api`, `npx wrangler d1 migrations apply guerillatype --remote` (migration 0043, the marks and the counts, additive), then `npx wrangler deploy`. Until the deploy, the board shows no vote and /board/vote/ says "Votes are not ready yet. Try again later." The first vote, "Which keyboard layout do you use?", opens November 23 and closes November 29, 2026 (src/assets/js/votes/list.js); change it there before it opens if you want another, and each new vote needs the deploy as well as the push. Calm, accounts on: /board/vote/ and How a vote works need their first ceilings (`CALM_WRITE=1`), and the privacy page and 71's entry on What's new rise by exactly what their new content measures. 72. **A quiet ticker** (M). 73. **A private progress link** (M). 74. **Popular passages** (L): not built until the owner decides on the change to the privacy promise. [plans/social.md](plans/social.md), section 6.

The order can change at any time; the owner says which release comes next.

## 0c. Owner's ideas for later (13 November 2026)

- **Race notices.** When someone races one of your shared runs, you hear of it in an inbox on the site, with a switch to turn it off. People would find friends to follow this way, and race each other on their own time. Fits the social plan's phase 2 (release 35: "beat my run" links and duels).
- **Profiles you can shape.** Choose what a profile shows: your keyboard and layout, your language, a favorite book, quote, poem or other text from the site, favorite modifiers, settings, and more. Fits release 23 and the profiles plan.
- **More badges, and better-looking ones.** Many more achievements, so progress feels good, drawn as badges in the manner of GitHub's achievement badges, in the colors of the person's chosen theme.

## 0a. Paused work (9 November 2026; resume here)

Ten branches were paused part-way when the owner ran out of usage. Each is pushed to GitHub, none is on main, and each branch's last commit message is a handoff: what is done, which gates ran, and the next steps (`git log -1 origin/task/<name>`). Most were never built, because ten builds at once filled the disk: run three or four at a time. Accounts are now on, so run each branch's gates on an accounts-on build too (`npm run release-check` builds both) and `npm run upgrade` for any branch that stores new data.

- [ ] `task/resume-typed`: the text typed before a resumed place stays on screen, dulled. Works in a browser; rerun typing-perf (failed once at 0.54 against 0.50; if it fails again, revert the two tape hunks in renderer.js) and read-mode, then release. Do this first.
- [x] `task/fonts-layout` (release 7): 71 more typing fonts (99 in all), a font file from the device, and text layout settings (justify, indent, line height, paragraph and letter spacing).
- [ ] `task/languages-layouts`: 7 more languages (Slovenian, Albanian, Bosnian, and right to left Arabic, Hebrew, Persian, Urdu), 38 more layouts, a separate layout for the drawn keyboard, Alice and steno shapes. Right-to-left typing has not been seen in a browser yet. Chinese, Japanese, Korean, Indic and Thai are not started.
- [ ] `task/speech-hands`: spoken words through the browser's own voices, and an animated hand guide.
- [x] `task/library-extras` (releases 8 and 14): reading and typing times, similar books, stories and speeches, Recommended for you, the daily goal shown, and a viewer for covers and pictures.
- [ ] `task/music-continuity`: background sound plays on from the same second on the next page, with a short fade.
- [x] `task/texts-extras` (releases 9 and 15): 983 passages from the books as very long quotes, quote search inside the test, Repeat quotes, and your own word lists typed at random.
- [ ] `task/settings-parity`: all 48 modifiers but two, every remaining setting, a Privacy switch for visit counting, and teasing remarks (off by default; the owner's exception to the voice rule). No ads, ever.
- [x] `task/letter-unlock`: the letters mode (start with six letters, add one when all are fast, the slowest in every word).
- [x] `task/source-links` (release 10): an Authors page (478 authors) and links from source lines and author names to their pages.

Owner answers of 12 November: Delete on error's Letter stays as it is, and erasing the letter before as well becomes a choice of its own; bépo ships with a credit on the license page and in THIRD-PARTY-NOTICES. Still open: whether shared links for the letters mode should carry the mode.

## 0b. Header sound and theme buttons (added 2026-11-09, not started)

- [x] (Release 21.) The sound button in the header opens a small panel instead of only switching sound on and off: key sounds (on or off, the sound set, volume), the error sound, and background sound (the track, play and pause, volume), with a link to the full Sound settings. It must work from the keyboard and with a screen reader, close with Esc or a click outside, and fit a phone. Build it after `task/music-continuity` lands, since both touch background sound.
- [x] (Release 21.) The theme button in the header opens a small panel instead of only switching light and dark: light, dark or follow my system; the theme for each side with favorites, recent themes and a search; random theme after a run; and a link to the full Look settings. Same keyboard, screen reader and phone rules. Check that it and the Quick settings menu do not duplicate each other in a confusing way.

## 0. Where work stopped (2 November 2026; read this first)

The session stopped on a usage limit (it resets 7 November, 03:00 UTC).
Every branch below is pushed to origin. Nothing from 2 November is live
yet: main is still 3b913d0.

**Ready to release: `task/wave4`** (results card guard, complete
parables, fail rules on tests only, faster Settings). Next: run the
full release (rel script: accounts off with all gates, accounts on at
8791/8795/8796/8798, full build with images, then check-upgrade),
then push to main. Gates that click the results card now wait for
`#tt-results:not([hidden]):not([data-guard])`. check-test-config O and
check-mode-bar O race the Settings page's setup (fix: wait for
`#settings-changed-count` to have text, as check-settings-page does).

**Unfinished, each ends in a WIP commit (not gated); resume on its branch:**
- `task/books-ready`: readiness notes and the draft status were in progress. Its server was stopped by another agent around 08:26; rerun gates. The Aesop book has 19 missed chapter headings (a correct parser is `scripts/lib/aesop-editions.mjs` on wave4).
- `task/settings-qa`: check of every setting; was committing "live numbers refresh". Then finish check-settings-effects and the table of every setting.
- `task/read-mode`: reader view, Read toggle, read marks; was fixing the gate's load check.
- `task/more-look-sound`: many more pictures and sounds, random background after each run; was adding the Quick settings check to the random-picture gate block.
- `task/cursor-options`: cursor shapes, color, blink, thickness and height, parity note; then word effects (keep, fade, hide, dots, burn, explode); was rebuilding with word effects.
- `task/onscreen-keyboard`: keyboard shown on phones, every layout drawn, shapes and labels, opt-in typing keyboard; was on gate sections C and D.
- `task/wordlist-sources`: report done (notes/wordlist-sources.md). Executing the owner's rule with ShareAlike now allowed for word data: fixes to 21 lists first, then rebuild the English lists and the 17 weak lists from the best proven source, hide only those that still fail; misspellings stays, credited to Wikipedia (CC BY-SA 4.0). Was adding a shared source-record module.
- `task/test-modifiers`: modifier layer (eight originals, layout cycling, mixed languages); was adding the Eleventy data file for the dialog and Settings.

**Done on `task/input-extras` (7 November):** the input extras: opposite-hand Shift (a "strict" rule level), delete on error (letter or word), British spelling for English word tests (from VarCon, extras "b"), and Highlight with the next one to three words; pinned by `check-input-extras`.

**Not started (owner chose all, plans/parity.md section 12):** speed units everywhere; command line inside Search; look extras (timer color and faintness, decimals on the card, graphs from zero, tape cursor position) and your own picture from a file (browser only, with brightness, saturation, opacity).

**Owner decisions of 2 November** are in plans/parity.md section 12: The Blackamoor stays held back; ShareAlike allowed for word data, credited; challenges now keep only their own rules (an opt-in group for them is easy to add if wanted).

**Incident to remember:** the word-list agent once sent the owner's email in a User-Agent header to Wikipedia. Never put personal details in requests; agents keep pid files inside their own worktree, never in the shared scratchpad.

## 1a. Parity and the test mode (decided 1 November 2026)

The owner's decisions are in [plans/parity.md](plans/parity.md), with the research in `notes/`. In order of work:

1. Stats: the audit fixes (an agent, `task/stats-fixes`), then the summary at the top, one run list, the daily goal ring and Practice these keys.
2. The test mode: no best from a run that is not a test (early end, pause, idle, repeat, shared link, practice), the setup recorded with every run, bests per setup, rule level and layout, old bests removed with an announcement.
3. The small settings: readouts and basics, pace cursor, how the text looks, themes and keyboard. The theme half (favorites, a random theme after each run, Follow my system) is done with item 7; the keyboard half is not.
4. Speed units everywhere.
5. The command line inside Search.
6. Test modifiers, the first eight.
7. Themes to about 190, with a grid, favorites and random. Done on `task/themes` (1 November): 130 new themes of the site's own (190 in all), the grid in Settings, stars, a random theme after each run and Follow my system, pinned by `check-themes` and `check-theme-grid`. Every theme but Light and Dark is now a small file of its own, loaded only while it is in use, so global.css is 30 KB compressed again (it was 49 KB with all 190, 37 KB with 60).
8. Sounds (built-in and recorded) and background images.
9. The medium extras: opposite-hand Shift, delete on error, British spelling, keyboard drawings. The first three done on `task/input-extras` (7 November), with Highlight's next words; the keyboard drawings on `task/onscreen-keyboard`.
10. Languages: Latin and Cyrillic first, then every freely licensed left-to-right language, then right-to-left. First phase done on `task/languages` (1 November): 21 more, in Latin, Cyrillic and Greek script, for 42 with English. Still to do for left-to-right: a word filter someone can vouch for in Kabyle, Tatar, Kazakh, Kurdish and Turkmen; a typing font for Armenian and Georgian; and a typing surface that keeps a letter and its marks together, which Hindi, Marathi, Bengali and the other Indic scripts need. `src/_data/languages.js` lists what was left out and why.
11. Navigation and the test's menu (plans/parity.md, section 11): shared sticky contents for Stats and Settings, a Learn sheet with Games moved to Learn, Pause and End test in the phone header during a run, the help window replaced by the guide and a shortcuts list on '?', and Quick settings in the test's menu. Items 3, 4 and 5 done on `task/practice-menu` (1 November): Pause and End test take the mode button's place in a phone's header during a run; More links to the guide where How it works was, and ? opens a short list of the shortcuts; Quick settings has the owner's eight items, each a submenu writing the field Settings writes through the same code (util/pref-write.js, util/theme-choose.js), pinned by `check-quick-menu`. Items 1 and 2 done on `task/nav-contents` (1 November): the contents component (`check-contents`) and the Learn sheet (plans/navigation.md, section 13). All five items are done.

## 1b. Books held back until their text is clean (added 2026-11-02)

The owner asked on 2 November for every book in the library to be checked and for any book that is not ready to be held back. [notes/books-readiness.md](notes/books-readiness.md) has the criteria, what was found and a row for every book; `notes/scripts/audit-books.mjs` measures a book against its source. 73 books are on the site; 198 are drafts, listed with a line each in `src/_data/bookDrafts.js`, and `npm run book-drafts` checks that a draft is nowhere on the site. Take a book off that list when it is fixed.

1. **Fix the ingest first** (`scripts/ingest-books.mjs`, `scripts/polish-books.mjs`), then ingest the drafts again; most of them share these faults:
   - the line after a heading such as "I." or "CHAPTER I." is taken as the chapter's title even when it is the chapter's first line (38 books);
   - text before the first chapter head it recognizes is dropped, and a contents page can sweep that head away (lost first chapters, Frankenstein's letters);
   - untitled chapters are numbered by position, so front matter in chapter 1's place shifts every "Chapter N";
   - entries titled Preface, Prolog or Introduction are dropped even when they are part of the story;
   - verse is joined into prose, plays are not split by act, and one-word headings ("The Lamp") are not seen.
   The pipeline after a fresh ingest is in the header of `scripts/check-book-chapters.mjs`; then run `node scripts/clean-book-markup.mjs`.
2. **The books, and what each needs:**
   - Adventures of Huckleberry Finn (`huckleberry-finn`): Re-split at the real chapter heads.
   - The Adventures of Pinocchio (`pinocchio`): Re-split so each "Chapter N" holds chapter N.
   - The Aeneid (`aeneid`): Re-ingest keeping each line of verse.
   - Aesop's Fables (`aesops-fables`): Re-split with parseVernonJones in scripts/lib/aesop-editions.mjs (written for the parables, branch task/parables-complete, cb58f33), which reads every fable of this edition whole, then check the morals.
   - The Age of Innocence (`age-of-innocence`): Re-ingest, keeping each chapter's first line in its text and taking the title from the heading.
   - The Ambassadors (`ambassadors`): Re-ingest, keeping first lines in the text; drop the preparer's note.
   - Anna Karenina (`anna-karenina`): Re-ingest from Part One, Chapter 1, one entry per chapter.
   - Anne of Avonlea (`anne-of-avonlea`): Drop the contents list; give chapter 1 its own entry and title.
   - Arms and the Man (`arms-and-the-man`): Split by act with the act titles; remove the markers.
   - Around the World in Eighty Days (`around-the-world-eighty-days`): Re-ingest so the book starts at chapter 1.
   - The Art of War (`art-of-war`): Separate Sun Tzu's text from the commentary and notes.
   - At the Earth's Core (`at-earths-core`): Re-ingest so the book starts at the Prolog.
   - At the Mountains of Madness (`mountains-of-madness`): Re-ingest from the start; keep first lines.
   - The Awakening, and Selected Short Stories (`the-awakening`): Re-ingest, keeping each chapter's first line in its text and taking the title from the heading.
   - Barnaby Rudge (`barnaby-rudge`): Re-split so each "Chapter N" holds chapter N.
   - Beowulf (`beowulf`): Drop the notes and glossary; keep verse lines.
   - Beyond Good and Evil (`beyond-good-and-evil`): Drop the notes and bylines; re-split chapter 9.
   - Billy Budd, Sailor (`billy-budd`): Replace the source with Billy Budd and ingest it again.
   - Bleak House (`bleak-house`): Merge the stray entry back and renumber.
   - The Brothers Karamazov (`brothers-karamazov`): Drop the footnote markers and the Footnotes entry; fix the titles.
   - Caesar and Cleopatra (`caesar-cleopatra`): Split by act; remove the markers.
   - Candide (`candide`): Drop the notes and markers.
   - The Canterbury Tales (`canterbury-tales`): Drop the editor's notes; keep verse lines.
   - Common Sense (`common-sense`): Drop the title page entries; one entry per section.
   - The Communist Manifesto (`communist-manifesto`): Restore section IV's title and first line.
   - A Connecticut Yankee in King Arthur's Court (`connecticut-yankee`): Re-split at the real chapter heads only.
   - The Coral Island (`the-coral-island`): Re-ingest from a clean text.
   - The Count of Monte Cristo (`count-of-monte-cristo`): Drop the notes and markers and the title page.
   - The Country of the Blind, and Other Stories (`country-of-blind-wells`): One entry per story with its title.
   - The Country of the Pointed Firs (`country-pointed-firs`): Split by chapter.
   - Crime and Punishment (`crime-and-punishment`): One entry per chapter.
   - Dead Souls (`dead-souls`): Drop the notes; start at chapter 1.
   - Demons (`demons`): Re-ingest, keeping each chapter's first line in its text and taking the title from the heading.
   - The Descent of Man (`descent-of-man`): Re-split at the real chapter heads.
   - A Doll's House (`dolls-house`): Split by act, and keep verse lines.
   - Don Quixote (`don-quixote`): Re-ingest from a clean text; drop the image names.
   - Dracula (`dracula`): Drop the publisher's matter; re-split.
   - Dubliners (`dubliners`): One entry per story.
   - Emma (`emma`): Re-ingest from Volume I, Chapter 1.
   - Erewhon (`erewhon`): Re-split with the prefaces named; drop the title page.
   - Essays by Ralph Waldo Emerson (`self-reliance`): Keep Emerson's essays, one per entry, without the notes.
   - Ethan Frome (`ethan-frome`): Re-ingest from the prologue; keep first lines.
   - Eugénie Grandet (`eugenie-grandet`): Re-ingest, keeping each chapter's first line in its text and taking the title from the heading.
   - Evelina (`evelina`): One entry per letter, or per volume with the letters marked.
   - Fathers and Sons (`fathers-and-sons`): Drop the copyright line and introduction; renumber.
   - Faust (`faust`): Re-ingest by scene, keep verse lines, drop the tags.
   - The Federalist Papers (`federalist-papers`): One entry per paper.
   - The Financier (`financier-dreiser`): Merge the letterheads back and renumber.
   - Five Weeks in a Balloon (`five-weeks-balloon`): Re-split; join each summary to its chapter.
   - Following the Equator (`following-the-equator`): Re-split at the real chapter heads.
   - The Food of the Gods (`food-of-the-gods`): Re-split by book and chapter.
   - Frankenstein (`frankenstein`): Re-ingest from Letter 1.
   - From the Earth to the Moon (`earth-to-moon`): Drop the transcriber's note and the translator's notes.
   - Gitanjali (`gitanjali`): One entry per poem, keeping lines.
   - The Golden Bowl (`golden-bowl`): Replace the source with The Golden Bowl and ingest it again.
   - The Good Soldier (`the-good-soldier`): Re-ingest, keeping each chapter's first line in its text and taking the title from the heading.
   - Great Expectations (`great-expectations`): Merge the stray entry back; drop the tags.
   - Gulliver's Travels Into Several Remote Nations of the World (`gullivers-travels`): One entry per chapter.
   - Hamlet (`hamlet`): Split by act, and keep verse lines.
   - Hans Brinker, or The Silver Skates (`hans-brinker`): Split by chapter.
   - Heart of Darkness (`heart-of-darkness`): Re-ingest from part I.
   - Heartbreak House (`heartbreak-house`): Split the preface and each act.
   - Hedda Gabler (`hedda-gabler`): Split by act; join each speaker's name to the speech.
   - His Last Bow (`sherlock-his-last-bow`): One entry per story.
   - The Histories (`herodotus-histories`): Add volume 2 and drop the preparer's note.
   - The History of Tom Jones, a Foundling (`tom-jones`): Drop the markers; one entry per chapter.
   - The House of Mirth (`house-of-mirth`): Re-ingest from Book One, chapter 1.
   - The Idiot (`the-idiot`): Re-ingest from Part I, chapter 1; keep first lines.
   - The Iliad (`the-iliad`): Drop the notes and tags; keep lines.
   - The Importance of Being Earnest: a Trivial Comedy for Serious People (`earnest`): Split by act.
   - The Innocence of Father Brown (`innocence-father-brown`): One entry per story.
   - The Innocents Abroad (`innocents-abroad`): Re-split at the real chapter heads.
   - The Iron Heel (`the-iron-heel`): Decide how the notes are typed (in place, or skipped) and re-ingest.
   - The Island of Doctor Moreau (`doctor-moreau`): One entry per chapter.
   - Ivanhoe (`ivanhoe`): Re-split; drop the notes and tags.
   - John Barleycorn (`john-barleycorn`): Replace the source with John Barleycorn and ingest it again.
   - A Journey to the Centre of the Earth (`journey-center-earth`): Drop the tags and notes; re-split.
   - Julius Caesar (`julius-caesar`): Split by act, and keep verse lines.
   - The Jungle (`the-jungle`): Re-split at the real chapter heads.
   - The Jungle Book (`the-jungle-book`): One entry per story.
   - Just So Stories (`just-so-stories`): Drop the contents list; give the first story its entry.
   - Kidnapped (`kidnapped`): Drop the front matter and markers.
   - King Lear (`king-lear`): Split by act, and keep verse lines.
   - The Last of the Mohicans (`last-of-the-mohicans`): Drop the markers and tags.
   - Les Misérables (`les-miserables`): Re-split; drop the tags.
   - The Life and Opinions of Tristram Shandy, Gentleman (`tristram-shandy`): Drop the markers; re-split.
   - Life on the Mississippi (`life-on-mississippi`): Re-split at the real chapter heads.
   - Little Dorrit (`little-dorrit`): Drop the contents list; fix the two titles.
   - Little Lord Fauntleroy (`little-lord-fauntleroy`): Re-ingest, keeping each chapter's first line in its text and taking the title from the heading.
   - A Little Princess (`little-princess`): Split by chapter; drop the contents list.
   - Little Women (`little-women`): Re-split; drop the advertisements.
   - Lord Jim (`lord-jim`): Re-split so each "Chapter N" holds chapter N.
   - The Lost World (`the-lost-world`): Re-split so each "Chapter N" holds chapter N.
   - Macbeth (`macbeth`): Replace with the modern-spelling text; split by act.
   - Madame Bovary (`madame-bovary`): One entry per chapter; drop the markers.
   - The Magnificent Ambersons (`magnificent-ambersons`): Replace the source with The Magnificent Ambersons and ingest it again.
   - Man and Superman: a Comedy and a Philosophy (`man-and-superman`): Split by part and act.
   - The Man in the Iron Mask (`man-iron-mask`): Drop the markers and notes.
   - Martin Chuzzlewit (`martin-chuzzlewit`): Re-split with the real chapter titles.
   - The Marvelous Land of Oz (`land-of-oz`): Split by chapter; drop the tags.
   - Meditations (`meditations`): Start at Book I; drop the notes.
   - The Memoirs of Sherlock Holmes (`memoirs-sherlock-holmes`): One entry per story.
   - The Merchant of Venice (`merchant-of-venice`): Split by act, and keep verse lines.
   - Metamorphoses (`metamorphoses`): Drop the notes.
   - Metamorphosis (`metamorphosis`): Re-ingest, keeping each chapter's first line in its text and taking the title from the heading.
   - Middlemarch (`middlemarch`): Re-split so each "Chapter N" holds chapter N.
   - A Midsummer Night's Dream (`midsummer-nights-dream`): Split by act, and keep verse lines.
   - The Mill on the Floss (`mill-on-the-floss`): Re-ingest the whole text, one entry per chapter.
   - Moby Dick (`moby-dick`): Re-ingest from Etymology; keep Cetology whole.
   - Moll Flanders (`moll-flanders`): Separate the preface and title the novel.
   - The Moonstone (`the-moonstone`): Re-split at the real chapter heads.
   - Mrs. Warren's Profession (`mrs-warrens-profession`): Split by act.
   - My Ántonia (`my-antonia`): Re-ingest, keeping each chapter's first line in its text and taking the title from the heading.
   - The Mysterious Affair at Styles (`mysterious-affair-styles`): Re-ingest from chapter 1.
   - The Mysterious Island (`mysterious-island`): One entry per chapter.
   - The Mysterious Stranger and Other Stories (`mysterious-stranger`): One entry per story.
   - Narrative of the Life of Frederick Douglass, an American Slave (`frederick-douglass`): Re-split; title the front matter.
   - Nicholas Nickleby (`nicholas-nickleby`): Re-split so each "Chapter N" holds chapter N.
   - The Nicomachean Ethics of Aristotle (`nicomachean-ethics`): Start at Book I; drop the notes; re-split.
   - Notes From the Underground (`notes-from-underground`): Re-ingest, keeping each chapter's first line in its text and taking the title from the heading.
   - Notre-Dame De Paris (`hunchback-notre-dame`): Drop the notes and markers.
   - O Pioneers! (`o-pioneers`): Re-ingest, keeping each chapter's first line in its text and taking the title from the heading.
   - The Odyssey (`the-odyssey`): Drop the notes; start at Book I.
   - The Oedipus Trilogy (`oedipus-rex`): One entry per play or scene; drop the footnotes; keep lines.
   - Of Human Bondage (`of-human-bondage`): Re-ingest, keeping each chapter's first line in its text and taking the title from the heading.
   - Oliver Twist (`oliver-twist`): Re-ingest from chapter 1.
   - On Liberty (`on-liberty-mill`): Start at chapter 1; drop the introduction's notes.
   - On the Origin of Species by Means of Natural Selection (`origin-of-species`): Drop the front matter; one entry per chapter.
   - The Oresteia (`oresteia`): Add The Libation Bearers and The Eumenides, or retitle as Agamemnon.
   - Othello (`othello`): Split by act, and keep verse lines.
   - The Overcoat and Other Stories (`the-overcoat`): Replace the source with The Overcoat and Other Stories and ingest it again.
   - Paradise Lost (`paradise-lost`): Re-ingest keeping each line of verse.
   - Penguin Island (`penguin-island`): Replace the source with Penguin Island and ingest it again.
   - Penrod (`penrod`): Replace the source with Penrod and ingest it again.
   - Personal Recollections of Joan of Arc (`joan-of-arc-twain`): Add volume 2 and split by chapter.
   - Peter Pan (`peter-pan`): Re-ingest from chapter 1.
   - The Phantom of the Opera (`phantom-of-opera`): Drop the notes and tags.
   - The Pickwick Papers (`pickwick-papers`): Drop the contents; re-split.
   - Plutarch's Lives (`plutarchs-lives`): Drop the notes.
   - The Poetics of Aristotle (`poetics`): Re-ingest; drop the note.
   - The Portrait of a Lady (`portrait-of-a-lady`): Re-split so each "Chapter N" holds chapter N.
   - The Prince (`the-prince`): Drop the notes; start at the dedication or chapter 1.
   - The Prince and the Pauper (`prince-and-pauper`): Drop the markers; keep Twain's notes apart; re-split.
   - The Prophet (`the-prophet`): One entry per sermon; drop the list and tags.
   - Pudd'nhead Wilson (`puddnhead-wilson`): Re-split at the real chapter heads.
   - Pygmalion (`pygmalion`): Split by act.
   - The Railway Children (`railway-children`): Re-split at the real chapter heads.
   - The Red and the Black (`red-and-black`): Drop the notes; re-split.
   - The Republic (`the-republic`): Start at Book I; keep first lines.
   - The Return of Sherlock Holmes (`return-of-sherlock-holmes`): One entry per story.
   - The Riddle of the Sands (`riddle-of-sands`): Re-ingest from the preface.
   - Romeo and Juliet (`romeo-and-juliet`): Replace with the modern-spelling text; split by act.
   - Roughing It (`roughing-it`): Re-ingest from a clean text.
   - The Seagull (`seagull-chekhov`): Split by act.
   - The Secret Adversary (`secret-adversary`): Re-ingest from the prologue.
   - Seventeen (`seventeen`): Replace the source with Seventeen and ingest it again.
   - Six Records of a Floating Life (`six-records`): Replace the source with Six Records of a Floating Life and ingest it again.
   - The Souls of Black Folk (`souls-of-black-folk`): Re-ingest from the Forethought, one entry per chapter.
   - Spoon River Anthology (`spoon-river-anthology`): One entry per poem, keeping lines.
   - The Star Rover (`star-rover`): Merge the stray entry back and renumber.
   - The Strange Case of Dr. Jekyll and Mr. Hyde (`jekyll-and-hyde`): Re-ingest from Story of the Door.
   - Tales from Shakespeare (`tales-from-shakespeare`): One entry per tale.
   - Tales of Mystery and Imagination (`short-stories-poe`): Retitle as The Works of Edgar Allan Poe, Volume 1, without the essays, or replace.
   - Taras Bulba (`taras-bulba`): Re-split at the real chapter heads.
   - Tartuffe (`tartuffe`): Split by act; keep lines; drop the notes.
   - Tarzan of the Apes (`tarzan-of-the-apes`): Merge the stray entries back; restore the titles.
   - The Tempest (`the-tempest`): Replace with the modern-spelling text; split by act.
   - Tess of the d'Urbervilles (`tess-dubervilles`): Re-ingest, keeping each chapter's first line in its text and taking the title from the heading.
   - Thérèse Raquin (`therese-raquin`): Re-split so each "Chapter N" holds chapter N.
   - Three Men in a Boat (`three-men-in-boat`): Re-split so each "Chapter N" holds chapter N.
   - Thus Spoke Zarathustra (`thus-spoke-zarathustra`): Start at Zarathustra's Prologue; title each discourse.
   - Tom Sawyer Abroad (`tom-sawyer-abroad`): Re-ingest from chapter 1.
   - Tono-Bungay (`tono-bungay`): Re-ingest, keeping each chapter's first line in its text and taking the title from the heading.
   - The Tragical History of Doctor Faustus (`doctor-faustus-marlowe`): Drop the apparatus; split by scene.
   - Treasure Island (`treasure-island`): Re-split chapter 17; renumber.
   - The Turn of the Screw (`turn-of-screw`): Keep one copy; this slug can redirect to the other.
   - The Turn of the Screw (`turn-of-the-screw`): Re-ingest from the prologue; keep first lines.
   - Twelfth Night (`twelfth-night`): Split by act.
   - Twenty Years After (`twenty-years-after`): Re-split; renumber.
   - Typee (`typee`): One entry per chapter.
   - Typhoon (`typhoon`): Re-ingest, keeping each chapter's first line in its text and taking the title from the heading.
   - Ulysses (`ulysses`): Re-ingest from the first episode; break the soliloquy for typing.
   - Uncle Vanya (`uncle-vanya`): Split by act.
   - Vanity Fair (`vanity-fair`): Re-split so each "Chapter N" holds chapter N.
   - The Vicar of Wakefield (`oliver-goldsmith-vicar`): Re-split so each "Chapter N" holds chapter N.
   - The Vicomte de Bragelonne (`vicomte-bragelonne`): Re-split; keep first lines.
   - Walden, and on the Duty of Civil Disobedience (`walden`): One entry per chapter; drop Civil Disobedience (it is its own book here).
   - War and Peace (`war-and-peace`): Re-ingest from Book One, chapter 1, one entry per chapter.
   - The War of the Worlds (`war-of-the-worlds`): Re-ingest from chapter 1.
   - The Warlord of Mars (`warlord-mars`): One entry per chapter.
   - Washington Square (`washington-square`): Re-ingest, keeping each chapter's first line in its text and taking the title from the heading.
   - The Way of All Flesh (`way-of-all-flesh`): Re-split so each "Chapter N" holds chapter N.
   - What Maisie Knew (`what-maisie-knew`): Re-ingest; keep first lines.
   - Where Angels Fear to Tread (`where-angels-fear`): Replace the source with Where Angels Fear to Tread and ingest it again.
   - White Fang (`white-fang`): Re-ingest from Part I, chapter 1.
   - The Wind in the Willows (`wind-in-the-willows`): Re-ingest from chapter 1.
   - The Wings of the Dove (`wings-of-dove`): Re-ingest, keeping each chapter's first line in its text and taking the title from the heading.
   - The Woman in White (`woman-in-white`): Re-ingest from the Preamble.


## 2. Withdrawn

The owner decided on 8 November 2026 that the site takes no money of any kind. The page about it and its data are gone (`task/open-free`), and nothing is left to do here.

## 3. After the merges of 16 and 17 October

Added 2026-10-15; updated 2026-10-31. On main now: Lucide icons in place of color emoji; accessibility phases 1 and 2 (no keyboard traps, named switches, and a typing test a screen reader can follow); achievements phase 1 (nothing earned is taken away); copy phases 1 to 5 (every sentence true, and every page, post and catalog in one voice, gated by `check-voice`); lessons phase 1 (one course, one pass rule); the word filter; and offline use working again.

For the owner, by hand (the session of 31 October reached the live site and the open internet, so `npm run upgrade` and the gates that need the network now run in the cloud):

- Try the screen reader hand tests in `notes/screen-reader-hand-tests.md` with NVDA, JAWS, VoiceOver and TalkBack, or ask someone who uses one daily. The gate proves what the page holds; only a person can say how it sounds.

Found on the way, for later:

- For [lessons phase 2](plans/lessons.md#phase-2-the-content-audit): the punctuation stage opens with the numbers row (lesson 10) and holds capital letters (lesson 15); lesson 9, "Top-row right", drills the whole right hand; the first single-key drill is "f f f f f f ff fff".
- The quotes include modern authors whose words are not public domain: see the audit in section 6.

## 4. Make accounts safe to switch on

Everything here must be done before 5.

- [ ] A bot check (Cloudflare Turnstile) on the email sign-in form, so a program cannot spend the day's sign-in mail budget. Needs a site key and a change to the form and `POST /auth/email`.
- [ ] Decide the retention rule for reports about a person's entries (they are kept after the entries are removed).
- [ ] Decide whether Remove my entries should purge the edge cache (a proof stays fetchable for up to a minute).

## 5. Launch accounts (owner)

These need accounts, money or decisions only the owner can provide. In this order. The full checklist, with every command, secret name and setting, is `notes/accounts-launch.md`.

- [ ] Cloudflare: `wrangler login`; create the D1 database `guerillatype` and the R2 bucket `guerillatype-sync`; the route in `workers/api/wrangler.jsonc` makes `api.guerillatype.com` a Custom Domain, so deploying creates its DNS record; `wrangler secret put STATE_SECRET`.
- [ ] Google Cloud OAuth client and GitHub OAuth app, with callbacks `https://api.guerillatype.com/auth/callback/<provider>`; put their ids and secrets with `wrangler secret put`.
- [ ] Resend: verify the `guerillatype.com` sending domain (SPF and DKIM records in Cloudflare DNS), create a key, `wrangler secret put RESEND_API_KEY`.
- [ ] Choose the Early adopter badge cutoff (`EARLY_ADOPTER_BEFORE` in `wrangler.jsonc`, now 2027-01-01).
- [ ] `wrangler deploy` the account service. It carries migrations 0005 to 0009, the `SYNC_LIMIT` and `SOCIAL_LIMIT` rate-limit bindings and the hourly cron (`17 * * * *`). Never set `DEV_LINKS` in production.
- [ ] Switch accounts on in Cloudflare Pages: `GT_ACCOUNTS=1`, `GT_API_ORIGIN=https://api.guerillatype.com`, `GT_ACCOUNTS_SINCE=<the day>`.
- [ ] Workers Paid ($5 a month) only if the free plan's daily limits are reached, for example once leaderboards grow beyond English.

## 5a. After the accounts launch (added 2026-11-09)

The owner switched accounts on on 9 November 2026. The Pages build needs a redeploy (or the next push) for `GT_ACCOUNTS=1` to show on the site.

- [ ] Sign-in mail (Resend): the From address is a no-reply address on guerillatype.com, and replies should not reach an inbox the site shows. If a no-reply Reply-To does not work with Resend, use the owner's personal address, set only as a Worker secret (for example `REPLY_TO`), never written in the repository or on the site.
- [ ] Make signing in easy to find: a sign-in icon (Lucide `log-in`) at the top right of the header while signed out, with accounts on; signed in, it becomes the account button.
- [ ] Leaderboards and Ranked runs as their own items in the navigation bar, within the menu-coverage caps (recount them).
- [ ] Move the Account section and the Profile and data section to the top of Settings, and update its contents list.
- [x] Passkeys as a sign-in method (WebAuthn; release 28): add a passkey on the Account card and sign in with it, next to Google, GitHub and the emailed link. Needs Worker endpoints, a D1 table for credentials, challenge handling, and the same session and sync rules as the other methods.
- [x] A handle links to that person's public profile wherever it appears (leaderboards, friends, replays, the Account card, shared results), but only while they have Show a public profile turned on. A handle whose profile is off stays plain text, and no address hints that a hidden profile exists.
- [x] The public profile is easy to share: a Share button that uses the phone's or computer's own share sheet where the browser offers it, plus Copy link, and direct links for email, text message, WhatsApp, Telegram, Facebook, X, Bluesky, Reddit, LinkedIn and similar. Share links carry only the profile's address, never personal data, and load no third-party script (plain links only). Shown only to the owner of a profile that is public.
- [x] Typed confirmation before anything is deleted for good: Delete account, deleting a profile, clearing results or history, removing leaderboard entries, and any other "delete" that cannot be undone. The person types a set word or their handle (for the account) into a box, and the Delete button stays disabled until it matches exactly. Say plainly what will be deleted, and where (this device, or everywhere through sync). Works from the keyboard and with a screen reader; the box is labeled and the reason the button is disabled is announced. A gate checks that every such action requires it.
- [ ] A profile picture chosen from the site's own pictures: any book cover, any background picture (paintings, prints, space), or an avatar made from the site's own mark. Only the picture's id is stored, never an uploaded file, so nothing needs moderating. It shows on the public profile, leaderboards and friends only when the profile is public; otherwise only on the person's own Account card. Thumbnails reuse the existing sheets, so this adds few files.
  - **Avatars from the mark** (owner's choice, 9 November 2026; the owner likes every color pair and both cuts). Two cuts of the gorilla mark: the whole mark (the gorilla carrying the keyboard G) and the head alone. The ink and paper of the mark are recolored with a pair of colors, inside a circle. At 40 px the head reads clearly and the whole mark does not, so the head is used where avatars are small (leaderboards, friends, the header button) and either cut on the profile page.
  - **Where the prototype cut them** (from `src/assets/img/Guerilla Type Favicon.png`, worked at 4x): the head at x 676, y 116, 246 px square, wide enough to show the bandana's knot, with the keyboard under the chin filled with ink so the shoulder is solid; the whole mark at x 446, y 118, 520 px square.
  - **Expressions** (owner approved): original, determined (a straight mouth), surprised (a round open mouth), wink, calm (eye closed, small smile) and grin (teeth showing). The old mouth is erased over the whole muzzle, lower lip and the start of the smile under the cheek included, and the inner edge of the right jaw line, where the old smile and lower lip ran into it, is redrawn along one smooth curve fitted to the original edge measured above and below the mouth (paper inside the curve, ink outside), so nothing of the old mouth shows and the cheek keeps its natural line. Check each expression at a large size (500 px or more) as well as small. At 40 px surprised, grin and determined read clearly; wink and calm change only the eye and read best on the profile page, so make their eye bolder if they should read small.
  - **Bandana color** (owner approved): a third color for the bandana, which is the knot and tails at the back of the head plus the pale band across the forehead, joined by a thin strip of the same color. Tried in red, orange, gold, green, teal, blue, purple and pink, on both cuts and on dark and light pairs; all read. Bandana colors could also mark the season tiers in [the leaderboards plan](plans/leaderboards.md).
  - **More expressions** (owner wants more, 9 November 2026). Candidates, each drawn the same way (mouth and eye shapes over the cleaned face): laughing (eyes squeezed shut, open grin), sleepy (heavy lids, small yawn), focused (brow down, mouth set to one side), skeptical (one brow raised), proud (chin up, closed smile), shocked (eyes wide, mouth open), whistling (small round mouth, eyes to the side), tongue out, worried, and tired after a long run. Let the owner pick from a sheet before any is added.
  - Trace the mark once into one small SVG, with the bandana as its own shape and each expression as a small set of mouth and eye shapes, so every avatar is drawn in three colors, sharp at any size, with no image file per avatar. The stored id names the cut, expression and colors (for example "head, grin, navy, gold").
  - One avatar per theme: every theme's background and text colors give a pair, so there are as many as there are themes (190 today), times six expressions, times the bandana colors.
  - Contrast: each pair must keep the mark legible (at least 3:1 between ink and paper), and the bandana must stand apart from the ink it sits on; pairs that fail are left out.
- [ ] Public profiles as good as or better than the competitive quote site's (the owner's bar). First study its public profiles signed out, several of them, and list every part: ratings, records, graphs, history, top runs, badges, activity, setup and the rest. Then match or beat each one with what GuerillaType already records (bests per setup, the 365-day activity, levels and XP, achievements, per-key and per-finger stats, books and texts finished, replays), within the house rules: the profile stays off until the person turns it on, they choose which sections show, nothing is held back for paying, and no third-party scripts. Describe the other site in our own words only; copy nothing. Do this together with handle links, sharing and profile pictures above.
- [ ] **A master logo, good enough to print.** The mark exists only as a 1408 by 768 picture with a paper texture. `design/brand/gorilla-mark.svg` (9 November 2026) is a vector tracing of it that scales to any size, but the keys and corners keep the original's small irregularities. Before the mark goes on anything printed: redraw it cleanly in vector (even keys, true corners, smooth curves, the bandana as its own shape, the face built so expressions can be swapped), set the wordmark in a font whose license allows logo use, and make the file set: SVG and PDF, one color, two colors and reversed, the head alone, clear space and smallest size, and exact colors for screen and print. Also confirm where the original art came from (its source picture had a small watermark in one corner) and that the owner holds the rights to use it on goods and to register it as a trademark.
- [ ] **Merch: owner's decision open** (raised 9 November 2026). Offering goods conflicts with the standing rules as written (see CLAUDE.md). The owner chooses between offering them at cost, offering them through a print-on-demand service, or leaving them out; the wording of the rules in CLAUDE.md follows the choice. Nothing is built until the owner decides.
- [ ] **People online** (owner approved, 9 November 2026). A quiet line on the home page under the test, and perhaps in the footer: "12 people online", later "12 people online, 5 typing now". The number is always real (CLAUDE.md: a count shown is computed from the data or left out), and below 5 the line is hidden rather than shown small (the owner can change the threshold).
  - [x] **First: Umami's count of visitors on the site now** (release 6: `functions/api/online.js`, `lib/online/count.js`, `npm run online`; the threshold is `site.online.min`). A small Pages function asks the Umami API about once a minute, caches the answer at the edge, and keeps the API key as a secret on the server. No new tracking and nothing new stored. It undercounts people who block analytics and anyone who turned off "Count my visits" (on `task/settings-parity`), which is right.
  - **Later, if wanted: our own presence count.** Each open page sends an anonymous signal about once a minute (no id, no cookie, no address); a Durable Object counts the signals of the last two minutes. This allows "typing now" and counts for a book, a mode or a group (see plans/social.md). Check Cloudflare's current free-plan limits for Durable Objects first. Nobody who turned off "Count my visits" sends a signal. A gate checks the count falls when tabs close or computers sleep.
- [ ] **Leaderboards: reset countdown per language and a new design** (owner, 12 November 2026). Planned in [plans/leaderboards.md](plans/leaderboards.md), sections 10 and 11, as part of its phase 1.
- [ ] **Contributions come through the contact forms, not GitHub** (owner's decision, 12 November 2026). The owner works with people through the site's contact forms and does not want contributions, issues or pull requests on GitHub. Replaces the decision of 8 November that invited help through the repository.
  - Site: the lede on `/contact/` and the guide's "Anyone may help" line (src/guide.md, near line 55) point people to the contact forms instead of the source on GitHub; `/why-contribute/` and its site map entry say the same or are folded into the contact page. The words "public domain" can stay: anyone may still copy the code.
  - Repository: `CONTRIBUTING.md` says in two lines that contributions come through the contact form at guerillatype.com/contact/ and that pull requests and issues are not taken; remove `.github/ISSUE_TEMPLATE/` and `.github/pull_request_template.md`; `SECURITY.md` points to the contact form's private report; `CODE_OF_CONDUCT.md` goes, since there is no community space on GitHub. README says the same in one line.
  - Owner, in GitHub's settings: turn off Issues, Discussions, Wiki and Projects; if GitHub's settings offer a way to limit or turn off pull requests from people outside the repository, use it. Private vulnerability reporting is no longer needed.
  - Gates: `check-voice` and `public-clean` on the changed pages; a link check that no page on the site invites GitHub contributions.
- [ ] **Adaptive training, beside the scripted course** (owner, 12 November 2026). Planned in [plans/adaptive-training.md](plans/adaptive-training.md); its first phase is the letters mode on `task/letter-unlock`. Release order: releases 3, 24, 32 and 40 in section 00.
- [ ] **Stats, profiles and site totals, best in class with nothing to moderate; best accuracy removed** (owner, 12 November 2026). Planned in [plans/stats-and-profiles.md](plans/stats-and-profiles.md). Release order: releases 2, 19, 20, 23, 30 and 36 in section 00.
- [ ] **Monthly and yearly challenges, and a text of the year** (owner, 12 November 2026). Planned in [plans/challenges-drills.md](plans/challenges-drills.md), "Monthly and yearly challenges". Release 18.
- [ ] Rerun the account gates against the live service: sync-e2e, public-profile, social, leaderboards.

## 6. Deferred on 31 October (for later)

The owner put these aside on 31 October for the app work (plans/app.md). Each was found and checked that day; none is started.

- **Quote copyright audit: the list is ready for the owner** (1 November 2026). [notes/quote-copyright-audit.md](notes/quote-copyright-audit.md) judges all 441 quotes by US law (published in 1930 or earlier, a US government work, or an old translation): 204 to remove, 40 to check and 197 to keep, each with its source and reason. It also finds lines worded from modern translations (Tolstoy, Nietzsche, Marcus Aurelius, Lao Tzu, Seneca) and a few misattributions, such as "There is always something left to love", which is Lorraine Hansberry's and not García Márquez's. Nothing is removed until the owner approves; the quotes are on the live site, so this ranks first when the list is picked up.
- **The four faults listed here on 31 October are fixed:** the restart prompt floats over the line above the text and no longer pushes the text down (1 November, `task/practice-refine`); D3 is served from the site and a failed load says so on the page (1 November); the PDF hyphen (31 October); the dashes in the stats tables (1 November). The flush from a closing tab is fixed too (1 November; `check-sync-engine` I, `check-sync-e2e` C2).

The sync review findings that used to be listed here are all done or decided; the end-to-end check ran against a local Worker with accounts on, on 17 and 31 October, and passed (57 of 57).

## 7. Polish and housekeeping

The list of 8 October was worked through on 15 October; what is left needs you.

- [ ] Decide whether the page for your texts should keep storing its sample text on a first visit (added 2026-10-31). Since 31 October a visit stores nothing until the first save (a run, a setting, a bookmark); this is the one exception left. `/custom/` seeds the sample into `tt:custom-texts` so a newcomer can try the feature, and keeps it until they delete it. Showing it without storing it until they open it would make the rule hold everywhere.
- [ ] Public profiles have no preview image of their own; they share the generic card. A card per profile could only be drawn on request, which is the CPU cost the pre-rendered cards were chosen to avoid. Decide whether it is worth it once Workers Paid is funded. (Verified rows now have their Watch link.)

- [ ] check-long-text F fails whenever the third short quote it draws holds a curly apostrophe (added 2026-11-15): typing "And now let’s go hand in hand, not one before another." key by key leaves the cursor one short of the end (53 of 54) on main as on 41d, so the results card never comes. Find whether the engine or the gate's typing loses the character.
- [ ] An empty Ideas and problems board says two things at once (added 2026-11-16): with no posts, /board/ shows "Nothing is on the board yet." and also "No posts match these filters." with Clear filters, though no filter is set. Show only the first when the board is empty and no filter is set.

## Tooling notes

- Before every push, run `npm run upgrade` (`check-upgrade`): one browser uses the live site, then this build, with nothing cleared, and must keep working. Added 2026-10-08, after a push left returning browsers with no working links or modes.
- Cloudflare's Browser Cache TTL must stay on "Respect existing headers" (set 2026-10-08); its 4-hour default overrode the 5 minutes `src/_headers` gives scripts and data.
- Eleventy does not delete stale output: delete `_site` before building without accounts after a build with them.
- `check-menu-subtext` and `check-menu-coverage` must run with the same `GT_ACCOUNTS` as the build they check.
- The pages taken off the site and their two gates are kept in `notes/` (outside the build), with the community-stats data and its Umami fetch script since 2026-10-15 (the weekly workflow that refreshed them was removed: it had failed every week since 25 September, and the pages it fed are gone). The release notes are in `CHANGELOG.md`.
- Some gates need the network and fail in a sandbox without it, while passing on a normal machine: `check-look`'s late-font check (Martian Mono comes from fonts.bunny.net), `check-custom-card`'s EPUB import (its unzip library comes from esm.sh), the console-error check in gates such as `check-punctuation-storm` (web fonts and Umami), and the D3 checks in `check-bigram-chord` and `check-stats-share` (D3 comes from esm.sh). `check-upgrade` reads the live site; offline, `UPGRADE_FROM` can point at an old build served with production's headers.
- The cloud container's Chromium can be newer than the build the project's Playwright expects, and then every browser gate stops at launch. Link the expected name to the installed one (on 31 October: `ln -s chromium-1243 /opt/pw-browsers/chromium-1217`, and the same for `chromium_headless_shell`). Added 2026-10-31.
- Each account gate expects its local Worker on its own port, which is built into the site: 8791 for `sync-e2e` and `account-card`, 8795 for `public-profile`, 8796 for `leaderboards`, 8798 for `social`. Build with `GT_ACCOUNTS=1 GT_API_ORIGIN=http://localhost:<port>` for each, and serve the site as `BASE_URL=http://localhost:8765`, not `127.0.0.1`: the Worker's session cookie is SameSite=Lax, and to the browser `127.0.0.1` and `localhost` are different sites, so every sign-in check fails. Added 2026-10-31.
