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
   - **No shifting on the other pages.** Remove layout shift as far as it can go on every page and every state (loading, the results card, fonts arriving), measured, not assumed. The navigation's part is done (plans/navigation.md, section 12, with the breadcrumb decision): the header, the menus, the bottom bar and its Library sheet, search and the link back on item pages shift nothing, loading or opening. The practice modes are done (`task/practice-refine`, 1 November): one title line and a caption under the text, the way back in the test bar, tape as a display option, and less than 0.01 of layout shift in every variant and state of "/" and "/practice/" (`check-practice-shift`; plans/app.md, section 5, "The practice page's variants"); every variant scores 95 or more at Lighthouse's phone settings. The library's pages are done (`task/library-minimal`, 1 November): the lists, the item pages and the book page shift 0.0001 or less loading at 390 and 1440 px, fonts included, with the controls drawn in the HTML and no paragraph sized in ch (a ch changes when the fonts arrive). What is left is in the other pages: the inbox list, the reviews page's empty state, and text rewrapping when the fonts arrive elsewhere (any `p` still capped by the default 68ch in typography.css).
3. **The share video's speed** (decided on 1 November: the owner chose the second option). The typing plays at the speed it was typed for up to 20 seconds, and a longer run is sped up just enough to fit in 20: a 30-second test at 1.5 times, a 60-second one at 3 times, a 120-second one at 6 times, and a sped-up video prints its speed ("3× speed") beside the progress line (the owner asked for the label too). Before, every run was squeezed into six seconds. The video takes as long to make as it lasts, so the longest now takes about 23 seconds and is about 7 MB. `videoTiming` in src/assets/js/share/run-video.js; `check-share-flow` C pins it.
4. **Copy follow-ups left for the owner** (from the copy pass): keep "Kipling: If—" with its dash (recommended); the terms page's "a gift to the site's maintainer" could become "a gift to me" (legal wording, owner's call). Done on 1 November: "Your texts" on the practice page, challenge and drill names in sentence case, and the stats, sync, leaderboard and account scripts read by `check-voice` (section J).

Done on 17 October: `/roadmap/` redirects (checked live again on 31 October); the thirteen merged branches are deleted from GitHub; `feat/accounts-and-latency` is kept on purpose (tip f2faee2).

For the owner, by hand: delete these branches on GitHub (the Branches page, or `git push origin --delete <name>`). Main holds every commit of each, so nothing is lost: `backup/main-2026-10-17`, `task/release-1017`, `task/sync-revision`, `task/polish-rest`, and the branches of the 31 October and 1 November releases: `task/redesign`, `task/next`, `task/sharing`, `task/home-mode-bar`, `task/release-sharing`, `task/followups`, `task/release-home` and `task/speed-variants`. The cloud session's git connection refuses deletions (403), as it did on 17 October.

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

**Not started (owner chose all, plans/parity.md section 12):** speed units everywhere; command line inside Search; input extras (opposite-hand Shift, delete on error, British spelling, highlight next one to three words); look extras (timer color and faintness, decimals on the card, graphs from zero, tape cursor position) and your own picture from a file (browser only, with brightness, saturation, opacity).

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
9. The medium extras: opposite-hand Shift, delete on error, British spelling, keyboard drawings.
10. Languages: Latin and Cyrillic first, then every freely licensed left-to-right language, then right-to-left. First phase done on `task/languages` (1 November): 21 more, in Latin, Cyrillic and Greek script, for 42 with English. Still to do for left-to-right: a word filter someone can vouch for in Kabyle, Tatar, Kazakh, Kurdish and Turkmen; a typing font for Armenian and Georgian; and a typing surface that keeps a letter and its marks together, which Hindi, Marathi, Bengali and the other Indic scripts need. `src/_data/languages.js` lists what was left out and why.
11. Navigation and the test's menu (plans/parity.md, section 11): shared sticky contents for Stats and Settings, a Learn sheet with Games moved to Learn, Pause and End test in the phone header during a run, the help window replaced by the guide and a shortcuts list on '?', and Quick settings in the test's menu. Items 3, 4 and 5 done on `task/practice-menu` (1 November): Pause and End test take the mode button's place in a phone's header during a run; More links to the guide where How it works was, and ? opens a short list of the shortcuts; Quick settings has the owner's eight items, each a submenu writing the field Settings writes through the same code (util/pref-write.js, util/theme-choose.js), pinned by `check-quick-menu`. Items 1 and 2 done on `task/nav-contents` (1 November): the contents component (`check-contents`) and the Learn sheet (plans/navigation.md, section 13). All five items are done.

## 2. Donation links (owner)

Fill in `src/_data/support.js`, or the support page says the ways to give are being set up: a Stripe Payment Link (with one optional custom field, "Name for the supporters wall"), the Ko-fi page, the GitHub Sponsors profile. Then push.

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

These need accounts, money or decisions only the owner can provide. In this order.

- [ ] Cloudflare: `wrangler login`; create the D1 database `guerillatype` and the R2 bucket `guerillatype-sync`; add DNS for `api.guerillatype.com` and uncomment the route in `workers/api/wrangler.jsonc`; `wrangler secret put STATE_SECRET`.
- [ ] Google Cloud OAuth client and GitHub OAuth app, with callbacks `https://api.guerillatype.com/auth/callback/<provider>`; put their ids and secrets with `wrangler secret put`.
- [ ] Resend: verify the `guerillatype.com` sending domain (SPF and DKIM records in Cloudflare DNS), create a key, `wrangler secret put RESEND_API_KEY`.
- [ ] Choose the Early adopter badge cutoff (`EARLY_ADOPTER_BEFORE` in `wrangler.jsonc`, now 2027-01-01).
- [ ] `wrangler deploy` the account service. It carries migrations 0005 to 0009, the `SYNC_LIMIT` and `SOCIAL_LIMIT` rate-limit bindings and the hourly cron (`17 * * * *`). Never set `DEV_LINKS` in production.
- [ ] Switch accounts on in Cloudflare Pages: `GT_ACCOUNTS=1`, `GT_API_ORIGIN=https://api.guerillatype.com`, `GT_ACCOUNTS_SINCE=<the day>`.
- [ ] Budget Workers Paid ($5 a month) as the first donation-funded cost before leaderboards grow beyond English.

## 6. Deferred on 31 October (for later)

The owner put these aside on 31 October for the app work (plans/app.md). Each was found and checked that day; none is started.

- **Quote copyright audit: the list is ready for the owner** (1 November 2026). [notes/quote-copyright-audit.md](notes/quote-copyright-audit.md) judges all 441 quotes by US law (published in 1930 or earlier, a US government work, or an old translation): 204 to remove, 40 to check and 197 to keep, each with its source and reason. It also finds lines worded from modern translations (Tolstoy, Nietzsche, Marcus Aurelius, Lao Tzu, Seneca) and a few misattributions, such as "There is always something left to love", which is Lorraine Hansberry's and not García Márquez's. Nothing is removed until the owner approves; the quotes are on the live site, so this ranks first when the list is picked up.
- **The four faults listed here on 31 October are fixed:** the restart prompt floats over the line above the text and no longer pushes the text down (1 November, `task/practice-refine`); D3 is served from the site and a failed load says so on the page (1 November); the PDF hyphen (31 October); the dashes in the stats tables (1 November). The flush from a closing tab is fixed too (1 November; `check-sync-engine` I, `check-sync-e2e` C2).

The sync review findings that used to be listed here are all done or decided; the end-to-end check ran against a local Worker with accounts on, on 17 and 31 October, and passed (57 of 57).

## 7. Polish and housekeeping

The list of 8 October was worked through on 15 October; what is left needs you.

- [ ] Decide whether the page for your texts should keep storing its sample text on a first visit (added 2026-10-31). Since 31 October a visit stores nothing until the first save (a run, a setting, a bookmark); this is the one exception left. `/custom/` seeds the sample into `tt:custom-texts` so a newcomer can try the feature, and keeps it until they delete it. Showing it without storing it until they open it would make the rule hold everywhere.
- [ ] Public profiles have no preview image of their own; they share the generic card. A card per profile could only be drawn on request, which is the CPU cost the pre-rendered cards were chosen to avoid. Decide whether it is worth it once Workers Paid is funded. (Verified rows now have their Watch link.)

## Tooling notes

- Before every push, run `npm run upgrade` (`check-upgrade`): one browser uses the live site, then this build, with nothing cleared, and must keep working. Added 2026-10-08, after a push left returning browsers with no working links or modes.
- Cloudflare's Browser Cache TTL must stay on "Respect existing headers" (set 2026-10-08); its 4-hour default overrode the 5 minutes `src/_headers` gives scripts and data.
- Eleventy does not delete stale output: delete `_site` before building without accounts after a build with them.
- `check-menu-subtext` and `check-menu-coverage` must run with the same `GT_ACCOUNTS` as the build they check.
- The pages taken off the site and their two gates are kept in `notes/` (outside the build), with the community-stats data and its Umami fetch script since 2026-10-15 (the weekly workflow that refreshed them was removed: it had failed every week since 25 September, and the pages it fed are gone). The release notes are in `CHANGELOG.md`.
- Some gates need the network and fail in a sandbox without it, while passing on a normal machine: `check-look`'s late-font check (Martian Mono comes from fonts.bunny.net), `check-custom-card`'s EPUB import (its unzip library comes from esm.sh), the console-error check in gates such as `check-punctuation-storm` (web fonts and Umami), and the D3 checks in `check-bigram-chord` and `check-stats-share` (D3 comes from esm.sh). `check-upgrade` reads the live site; offline, `UPGRADE_FROM` can point at an old build served with production's headers.
- The cloud container's Chromium can be newer than the build the project's Playwright expects, and then every browser gate stops at launch. Link the expected name to the installed one (on 31 October: `ln -s chromium-1243 /opt/pw-browsers/chromium-1217`, and the same for `chromium_headless_shell`). Added 2026-10-31.
- Each account gate expects its local Worker on its own port, which is built into the site: 8791 for `sync-e2e` and `account-card`, 8795 for `public-profile`, 8796 for `leaderboards`, 8798 for `social`. Build with `GT_ACCOUNTS=1 GT_API_ORIGIN=http://localhost:<port>` for each, and serve the site as `BASE_URL=http://localhost:8765`, not `127.0.0.1`: the Worker's session cookie is SameSite=Lax, and to the browser `127.0.0.1` and `localhost` are different sites, so every sign-in check fails. Added 2026-10-31.
