# To do

Work that is decided and waiting to be done, in priority order: do 1 first. Ideas that are not decided yet live in [IDEAS.md](IDEAS.md); how GuerillaType compares with other typing sites is in [PARITY.md](PARITY.md). The larger launch work (accessibility, achievements, lessons, design, icons, copy) is planned in [plans/](plans/README.md); each plan feeds this list a phase at a time as its decisions are made.

Gathered 2026-10-08 from the project plan, the design document for profiles and leaderboards, the review findings, and the reports of the agents that built M6 to M9. Ranked the same day. Tick items off by deleting them; add the date when you add one.

**How it is ranked.** What is exposed to the public right now comes first; then what breaks or misleads visitors on the live site; then what must be safe before accounts are switched on; then the account launch itself; then polish.

## 1. Picking up (added 2026-10-17; updated 2026-10-31)

On main since 31 October: everything the session of 17 October left unpushed or unmerged. First the copy work (check-voice gates the whole site) and the minimal UI plan, released after the service worker fix (the first page after a deploy no longer reads the old build's lessons and challenges). Then `task/sync-revision` (a revision per account, and the three sync review dimensions finished) and `task/polish-rest` (the Colemak and Sturdy terms, and a visit stores nothing until the first save). Every gate passed with accounts on and off, and `npm run upgrade` against the live site, except `check-import-extraction` (see section 3).

1. **The app work** (the owner's request of 31 October: the site should be and feel like an app on desktop and phone). [plans/app.md](plans/app.md) holds the plan and the owner's decisions 1 to 48. All of it is live as of 1 November: the full-mark icons; the flat black-and-white look; the blog folded into the guide; one contact page; the new navigation (four menus, the phone's bottom bar and menu, a one-line footer); the home page as the typing test with the new mode bar and its phone sheet; the results card on one screen; sharing (one press, Type this test with a ghost, the preview card, a video); pages that open on their titles; Roderick Hudson's real text; haptics and the keyboard off by default; outside code served from the site; robots.txt; book chapters on demand; fonts that hold still; minified scripts. Lighthouse at phone settings: 95 to 100 on every page type except the practice page's variants. Left:
   - **A lesson (83), a challenge (86), the daily quote (84) and a book page (about 70) on a phone.** Layout shift is gone; the text arrives at 4 to 6 seconds because practice-boot.js and its 72 modules must load and run first. The fixes are architectural (plans/app.md, section 5): bundle the modules with shared chunks, draw a lesson's or quote's text from data in the page, or give a book page a smaller file than the whole book. The owner may want to choose.
   - **The stylesheet split** (step 8): fold partials/look.css into the components and give each template its own stylesheet. It changes little that a visitor sees, so it waits; the safe way is a pixel comparison of every page, before and after.
   - Tape as a display option (decision 16) is not built; an old `?mode=tape` link still works.
   For the owner, by hand, now that the redesign is released: in the Cloudflare dashboard, Caching, then Configuration, press Purge Everything. On the day of the release Cloudflare still served the removed blog pages (/blog/ and its posts) from an earlier deployment, with a week's cache on them; the build has none, and an address with a query string already answers 404. Without a purge they lapse within a week.
   Also in the Cloudflare dashboard: turn off the managed robots.txt (Security, then Bots, or AI Crawl Control, depending on the plan's labels). While it is on, Cloudflare serves its own file in place of the site's, and Lighthouse marks its Content-Signal lines invalid, which costs every page its search score. The site's file turns away the same AI-training crawlers in standard rules.
2. **The owner's next round (1 November 2026)**, in the order given:
   - **A shorter link when a result is shared.** Today the whole run rides in the link after the "#": the numbers, the text and every keystroke with its timing, so a 60-second test at 80 wpm makes a link of a few kilobytes. Two ways to shorten it: a tighter encoding in the browser (shorter, never short), or a short code that points at the run stored on a server. A stored run needs a store, which only the account service has (switched off until launch), and anyone with the code could open it, against "nothing is public by default", unless the person chooses it. The privacy page would change with it. Needs the owner's choice of way before it is built (plans/app.md, 6b, "Limits").
   - **A minimalist search bar.** The header's search (on a computer a field with "Search" and Ctrl K; on a phone an icon) and the search sheet and page it opens: fewer parts, quieter, and quick to type into.
   - **Fewer parts on the practice modes, a decision on breadcrumbs, and no shifting.** Make the mode bar and each mode's page (lessons, drills, challenges, books, quotes, your texts) quieter still. Decide whether the breadcrumbs earn their place now that the four menus and the bottom bar name every section: keep, redesign or remove, page type by page type. Then remove layout shift as far as it can go on every page and every state (loading, a menu opening, the results card, fonts arriving), measured, not assumed.
   - **The bottom bar's Library tab opens a choice**, not the public-domain books alone: Books, Quotes, Poetry, Idioms, Fables and parables and Word lists, as the Library menu does on a computer.
   - **On the contact page, choosing what to send moves you to its first field**, with the cursor in it and the field in view. On a click, a tap, Enter or Space; not on the arrow keys, which move between the choices and would otherwise throw a keyboard user out of the group on every step. Smooth only when the system allows motion.
3. **Copy follow-ups left for the owner** (from the copy pass): keep "Kipling: If—" with its dash (recommended); "Custom text" becomes "Your texts" on the practice page (fold into the redesign); challenge and drill names to sentence case (in the redesign); the terms page's "a gift to the site's maintainer" could become "a gift to me" (legal wording, owner's call); visible strings inside the stats, sync, leaderboard and account scripts are not gated yet.

Done on 17 October: `/roadmap/` redirects (checked live again on 31 October); the thirteen merged branches are deleted from GitHub; `feat/accounts-and-latency` is kept on purpose (tip f2faee2).

For the owner, by hand: delete these branches on GitHub (the Branches page, or `git push origin --delete <name>`). Main holds every commit of each, so nothing is lost: `backup/main-2026-10-17`, `task/release-1017`, `task/sync-revision`, `task/polish-rest`, and the branches of the 31 October and 1 November releases: `task/redesign`, `task/next`, `task/sharing`, `task/home-mode-bar`, `task/release-sharing`, `task/followups`, `task/release-home` and `task/speed-variants`. The cloud session's git connection refuses deletions (403), as it did on 17 October.

## 2. Donation links (owner)

Fill in `src/_data/support.js`, or the support page says the ways to give are being set up: a Stripe Payment Link (with one optional custom field, "Name for the supporters wall"), the Ko-fi page, the GitHub Sponsors profile. Then push.

## 3. After the merges of 16 and 17 October

Added 2026-10-15; updated 2026-10-31. On main now: Lucide icons in place of color emoji; accessibility phases 1 and 2 (no keyboard traps, named switches, and a typing test a screen reader can follow); achievements phase 1 (nothing earned is taken away); copy phases 1 to 5 (every sentence true, and every page, post and catalog in one voice, gated by `check-voice`); lessons phase 1 (one course, one pass rule); the word filter; and offline use working again.

For the owner, by hand (the session of 31 October reached the live site and the open internet, so `npm run upgrade` and the gates that need the network now run in the cloud):

- Try the screen reader hand tests in `notes/screen-reader-hand-tests.md` with NVDA, JAWS, VoiceOver and TalkBack, or ask someone who uses one daily. The gate proves what the page holds; only a person can say how it sounds.

Found on the way, for later:

- Three achievements are called "Early bird", and two of them share the id `early-bird`. For [achievements phase 2](plans/achievements.md), with the 42 catalog entries that are a second name for one already listed.
- The stats tables show a dash in an empty cell, which a screen reader reads as "dash".
- The restart prompt pushes the text down by its own height while it shows, as the old one did. It could float above the text instead.
- The race game cannot start without esm.sh, where it gets D3, and reports the failure with `alert()`. Recommendation: serve D3 from this site, as the share card's renderer already is.
- For [lessons phase 2](plans/lessons.md#phase-2-the-content-audit): the punctuation stage opens with the numbers row (lesson 10) and holds capital letters (lesson 15); lesson 9, "Top-row right", drills the whole right hand; the first single-key drill is "f f f f f f ff fff".
- The quotes include modern authors (Alice Walker, Toni Morrison) whose words are not public domain; worth a look with the lessons' copyright audit.
- A PDF import keeps a stray hyphen where a typesetter broke a word with U+2010 (‐) and not the ASCII hyphen: "re‐ gard" for "regard". `parsePdf` in `src/assets/js/engine/import-parsers.js` rejoins only `-` at a line end. Chromium 153 hyphenates with U+2010, so `check-import-extraction` fails with a newer browser than the one Playwright pins (147). Added 2026-10-31.

## 4. Make accounts safe to switch on

Everything here must be done before 5.

- [ ] Make the flush on leaving reach the server from a closing tab (added 2026-10-31). It works for a tab that is hidden and stays open, but `upload()` in `src/assets/js/sync/engine.js` compresses the profile before sending, and the compression finishes in a later task, which a closing page never runs: tested in Chromium, 0 of 6 sends left the browser when the tab closed or navigated away, against 6 of 6 for a send made from the event itself. Nothing is lost (the queue goes on the next visit), but a run typed just before closing the tab reaches the other devices late. Likely fix: keep each queued profile's compressed bytes ready as it is saved, so the flush only has to send them; check that `apiRaw` reaches `fetch` without waiting first.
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

- **Quote copyright audit.** The quotes include modern authors (Alice Walker, Toni Morrison) whose words are not public domain. List every quote whose author's work may still be under copyright, with the reason, and remove only what the owner approves. It is on the live site, so it ranks first when this list is picked up.
- **Four faults visitors meet.** The race game cannot start without esm.sh (D3) and reports it with `alert()`: serve D3 from this site, as the share card does. A PDF printed by Chromium 153 keeps a stray U+2010 hyphen inside words (section 3). The stats tables show a dash in an empty cell, which a screen reader reads as "dash". The restart prompt pushes the text down while it shows.
- **The flush from a closing tab** (section 4): the last engineering item before accounts can launch.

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
