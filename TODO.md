# To do

Work that is decided and waiting to be done, in priority order: do 1 first. Ideas that are not decided yet live in [IDEAS.md](IDEAS.md); how GuerillaType compares with other typing sites is in [PARITY.md](PARITY.md). The larger launch work (accessibility, achievements, lessons, design, icons, copy) is planned in [plans/](plans/README.md); each plan feeds this list a phase at a time as its decisions are made.

Gathered 2026-10-08 from the project plan, the design document for profiles and leaderboards, the review findings, and the reports of the agents that built M6 to M9. Ranked the same day. Tick items off by deleting them; add the date when you add one.

**How it is ranked.** What is exposed to the public right now comes first; then what breaks or misleads visitors on the live site; then what must be safe before accounts are switched on; then the account launch itself; then polish.

## 1. Picking up (added 2026-10-17; updated 2026-10-31)

On main since 31 October: the copy work of 17 October (check-voice gates the whole site) and the minimal UI plan. They waited on `backup/main-2026-10-17` because the session of 17 October could not reach the live site to run `npm run upgrade`; the session of 31 October could, and it passed after one fix: the service worker now revalidates data, so the first page after a deploy no longer reads the old build's lessons and challenges. Every other gate passed too, with accounts on and off, except `check-import-extraction` (see section 3). That backup branch now holds nothing main lacks, so it can be deleted on GitHub.

1. **The minimal UI redesign.** All 38 decisions are in [plans/minimal-ui.md](plans/minimal-ui.md). The owner has to approve the prototype before anything is built: https://claude.ai/artifact/KrUfauvj8NUEk3uvYcUsEr (boards: Desktop, Phone, Menus). Then build it on one branch, show it on the local preview, run the gates, and release everything together.
2. **`task/sync-revision`** (on GitHub), not merged. Two finished commits: a per-account revision stamp, so an unchanged manifest costs one D1 read (migration 0009, Worker tests, client); and two sync-review fixes (a flush on leaving waits for another tab's upload; schema 6 resumes where it stopped). The last commit is **WIP**: the Account card review, unfinished. Review, finish, run `npm run api:test` and the sync gates, then merge.
3. **`task/polish-rest`** (on GitHub), not merged. Two finished commits: the Colemak and Sturdy terms read into THIRD-PARTY-NOTICES.md; the account gates run with accounts on. Main already holds all of the second: the public profile sentence (in "runs", not "tests"), the menu-subtext fix, and the `check-sync-e2e` change (taken on 31 October), so keep main's side wherever they conflict. The last commit is **WIP**: "a visit stores nothing until the first save" (section 7), unfinished, with two scratch helpers (`scripts/*.tmp.mjs`) to delete when done.
4. **Copy follow-ups left for the owner** (from the copy pass): keep "Kipling: If—" with its dash (recommended); "Custom text" becomes "Your texts" on the practice page (fold into the redesign); challenge and drill names to sentence case (in the redesign); the terms page's "a gift to the site's maintainer" could become "a gift to me" (legal wording, owner's call); visible strings inside the stats, sync, leaderboard and account scripts are not gated yet.

Done on 17 October: `/roadmap/` redirects (checked live again on 31 October); the thirteen merged branches are deleted from GitHub; `feat/accounts-and-latency` is kept on purpose (tip f2faee2).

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

## 6. Sync: the remaining review findings

From the adversarial sync review. The critical and high ones are fixed; these are medium or low. Ordered by how likely a person is to hit them.

Done on 17 October, on main: the refused-write check at decide, join and forget; a restore takes the account's copy first; the file's own missed words are kept; a book reset clears the bookmark too; deleting one of your texts always leaves its reset note; a newer model reset clears a syncing profile's per-finger and per-character counts; a mark saved before chapter fingerprints is not folded into fingerprinted progress. Also decided, not a bug: a joining backup keeps the larger side of each counter, because summing would count history both copies share, twice.

Also done on 17 October: a deletion made offline is dated when it was made (the device sends its time; the server keeps the earlier of that and its own clock, and refuses a future time); a run in progress keeps its profile (a sync in another tab no longer drops it while it runs); a missed word counts only what it missed since the latest clear.

Decided, not a bug: a joining backup keeps the larger side of each counter, because summing would count history both copies share, twice.

Still to verify: the sync end-to-end check (scripts/check-sync-e2e.mjs) skips on the accounts-off build. It has not run against a local Worker with accounts on.

## 7. Polish and housekeeping

The list of 8 October was worked through on 15 October; what is left needs you.

- [ ] A visit still stores a Default profile, its active id, the schema marker and a device id before the visitor has done anything. Storing nothing until the first save was built on 15 October and taken back, for two reasons. About twenty gates edit a stored profile straight after a page visit, among them the account gates, which cannot run in the cloud sandbox. And the inbox counts an announcement as unread only if it is newer than the profile, so a visitor who only reads would never see one marked unread. Worth doing as a task of its own, with those fixtures and the inbox rule settled together. (The harm the old behaviour did is fixed: the first Default now carries the schema marker, so a brand-new browser no longer goes through the schema 4 and 5 upgrades. `check-storage-migrations` and `check-polish-fixes` hold it.)
- [ ] Public profiles have no preview image of their own; they share the generic card. A card per profile could only be drawn on request, which is the CPU cost the pre-rendered cards were chosen to avoid. Decide whether it is worth it once Workers Paid is funded. (Verified rows now have their Watch link.)
- [ ] Read the terms of Colemak (colemak.com) and Sturdy (oxey.dev) by hand: the cloud session could not reach either site. The other five layouts were read on 15 October; see THIRD-PARTY-NOTICES.md, Keyboard layouts.

## Tooling notes

- Before every push, run `npm run upgrade` (`check-upgrade`): one browser uses the live site, then this build, with nothing cleared, and must keep working. Added 2026-10-08, after a push left returning browsers with no working links or modes.
- Cloudflare's Browser Cache TTL must stay on "Respect existing headers" (set 2026-10-08); its 4-hour default overrode the 5 minutes `src/_headers` gives scripts and data.
- Eleventy does not delete stale output: delete `_site` before building without accounts after a build with them.
- `check-menu-subtext` and `check-menu-coverage` must run with the same `GT_ACCOUNTS` as the build they check.
- The pages taken off the site and their two gates are kept in `notes/` (outside the build), with the community-stats data and its Umami fetch script since 2026-10-15 (the weekly workflow that refreshed them was removed: it had failed every week since 25 September, and the pages it fed are gone). The release notes are in `CHANGELOG.md`.
- Some gates need the network and fail in a sandbox without it, while passing on a normal machine: `check-look`'s late-font check (Martian Mono comes from fonts.bunny.net), `check-custom-card`'s EPUB import (its unzip library comes from esm.sh), the console-error check in gates such as `check-punctuation-storm` (web fonts and Umami), and the D3 checks in `check-bigram-chord` and `check-stats-share` (D3 comes from esm.sh). `check-upgrade` reads the live site; offline, `UPGRADE_FROM` can point at an old build served with production's headers.
- The cloud container's Chromium can be newer than the build the project's Playwright expects, and then every browser gate stops at launch. Link the expected name to the installed one (on 31 October: `ln -s chromium-1243 /opt/pw-browsers/chromium-1217`, and the same for `chromium_headless_shell`). Added 2026-10-31.
- Each account gate expects its local Worker on its own port, which is built into the site: 8791 for `sync-e2e` and `account-card`, 8795 for `public-profile`, 8796 for `leaderboards`, 8798 for `social`. Build with `GT_ACCOUNTS=1 GT_API_ORIGIN=http://localhost:<port>` for each, and serve the site as `BASE_URL=http://localhost:8765`, not `127.0.0.1`: the Worker's session cookie is SameSite=Lax, and to the browser `127.0.0.1` and `localhost` are different sites, so every sign-in check fails. Added 2026-10-31.
