# To do

Work that is decided and waiting to be done, in priority order: do 1 first. Ideas that are not decided yet live in [IDEAS.md](IDEAS.md); how GuerillaType compares with other typing sites is in [PARITY.md](PARITY.md). The larger launch work (accessibility, achievements, lessons, design, icons, copy) is planned in [plans/](plans/README.md); each plan feeds this list a phase at a time as its decisions are made.

Gathered 2026-10-08 from the project plan, the design document for profiles and leaderboards, the review findings, and the reports of the agents that built M6 to M9. Ranked the same day. Tick items off by deleting them; add the date when you add one.

**How it is ranked.** What is exposed to the public right now comes first; then what breaks or misleads visitors on the live site; then what must be safe before accounts are switched on; then the account launch itself; then polish.

## 1. Check that the old roadmap page is gone (owner)

Added 2026-10-08; updated 2026-10-15. Pages still builds the private repository: the push of 8 October (bfb7590, with the redirects in `src/_redirects`) built successfully at 15:54 UTC. What remains is one look by hand, because the cloud session cannot reach the live site: open `https://guerillatype.com/roadmap/` and confirm it redirects to the home page. The stale copy Cloudflare kept was due to expire around 22:11 UTC on 14 October, so it should.

Also by hand, since the cloud session's git proxy refuses to delete branches: delete the six old branches on GitHub (Branches page, or `git push origin --delete <name>`). Five are fully merged into main: `task/adaptive-lessons`, `task/custom-large-imports`, `task/numpad-drills`, `task/real-gates`, `task/typing-fonts`. The sixth, `feat/accounts-and-latency`, holds ten commits from August that main has since rebuilt in other files; its tip is f2faee291e42d390d975e7f0c39dacef3d369f15, should it ever be wanted.

## 2. Donation links (owner)

Fill in `src/_data/support.js`, or the support page says the ways to give are being set up: a Stripe Payment Link (with one optional custom field, "Name for the supporters wall"), the Ko-fi page, the GitHub Sponsors profile. Then push.

## 3. After the merges of 16 and 17 October

Added 2026-10-15; updated 2026-10-17. On main now: Lucide icons in place of color emoji; accessibility phases 1 and 2 (no keyboard traps, named switches, and a typing test a screen reader can follow); achievements phase 1 (nothing earned is taken away); copy phases 1 and 2 (every sentence true, and the words people read most rewritten); lessons phase 1 (one course, one pass rule); the word filter; and offline use working again.

For the owner, by hand:

- On a machine with a normal connection, run `npm run upgrade` against the live site, and the gates that need the network (see the tooling notes). Every other gate passed in the cloud session.
- Try the screen reader hand tests in `notes/screen-reader-hand-tests.md` with NVDA, JAWS, VoiceOver and TalkBack, or ask someone who uses one daily. The gate proves what the page holds; only a person can say how it sounds.
- Delete the merged branches on GitHub (see section 1 for the older ones): `task/polish-and-plans`, `task/a11y-phase1`, `task/achievements-phase1`, `task/copy-phase1`, `task/lessons-phase1`, `task/word-filter`, `task/copy-phase2`, `task/a11y-phase2`.

Found on the way, for later:

- **Copy phase 3, the rest of the site.** About 210 lines in 77 pages still break the copy rules (`npm run voice -- --report` lists them). Settings is the largest: "Test behaviour", em dashes inside option labels ("None — clean, no marker"), and the live numbers' tooltips ("(correctChars ÷ 5) ÷ minutes").
- Achievement descriptions still say "session", and two achievements are both called "Early bird". For [achievements phase 2](plans/achievements.md), with the 42 catalog entries that are a second name for one already listed.
- The stats tables show a dash in an empty cell, which a screen reader reads as "dash".
- The restart prompt pushes the text down by its own height while it shows, as the old one did. It could float above the text instead.
- The race game cannot start without esm.sh, where it gets D3, and reports the failure with `alert()`. Recommendation: serve D3 from this site, as the share card's renderer already is.
- For [lessons phase 2](plans/lessons.md#phase-2-the-content-audit): the punctuation stage opens with the numbers row (lesson 10) and holds capital letters (lesson 15); lesson 9, "Top-row right", drills the whole right hand; the first single-key drill is "f f f f f f ff fff".
- The quotes include modern authors (Alice Walker, Toni Morrison) whose words are not public domain; worth a look with the lessons' copyright audit.

## 4. Make accounts safe to switch on

Everything here must be done before 5.

- [ ] Run the three sync review dimensions that a usage limit cut short: the Account card's UX, the schema 6 migration, and engine concurrency. Fix what they confirm.
- [ ] A bot check (Cloudflare Turnstile) on the email sign-in form, so a program cannot spend the day's sign-in mail budget. Needs a site key and a change to the form and `POST /auth/email`.
- [ ] A per-account revision stamp, so an unchanged sync manifest costs one database read. One account hammering at the rate limit all day could still read more than D1 Free allows.
- [ ] Decide the retention rule for reports about a person's entries (they are kept after the entries are removed).
- [ ] Decide whether Remove my entries should purge the edge cache (a proof stays fetchable for up to a minute).

## 5. Launch accounts (owner)

These need accounts, money or decisions only the owner can provide. In this order.

- [ ] Cloudflare: `wrangler login`; create the D1 database `guerillatype` and the R2 bucket `guerillatype-sync`; add DNS for `api.guerillatype.com` and uncomment the route in `workers/api/wrangler.jsonc`; `wrangler secret put STATE_SECRET`.
- [ ] Google Cloud OAuth client and GitHub OAuth app, with callbacks `https://api.guerillatype.com/auth/callback/<provider>`; put their ids and secrets with `wrangler secret put`.
- [ ] Resend: verify the `guerillatype.com` sending domain (SPF and DKIM records in Cloudflare DNS), create a key, `wrangler secret put RESEND_API_KEY`.
- [ ] Choose the Early adopter badge cutoff (`EARLY_ADOPTER_BEFORE` in `wrangler.jsonc`, now 2027-01-01).
- [ ] `wrangler deploy` the account service. It carries migrations 0005 to 0008, the `SYNC_LIMIT` and `SOCIAL_LIMIT` rate-limit bindings and the hourly cron (`17 * * * *`). Never set `DEV_LINKS` in production.
- [ ] Switch accounts on in Cloudflare Pages: `GT_ACCOUNTS=1`, `GT_API_ORIGIN=https://api.guerillatype.com`, `GT_ACCOUNTS_SINCE=<the day>`.
- [ ] Budget Workers Paid ($5 a month) as the first donation-funded cost before leaderboards grow beyond English.

## 6. Sync: the remaining review findings

From the adversarial sync review. The critical and high ones are fixed; these are medium or low. Ordered by how likely a person is to hit them.

Done on 17 October, on main: the refused-write check at decide, join and forget; a restore takes the account's copy first; the file's own missed words are kept; a book reset clears the bookmark too; deleting one of your texts always leaves its reset note; a newer model reset clears a syncing profile's per-finger and per-character counts; a mark saved before chapter fingerprints is not folded into fingerprinted progress. Also decided, not a bug: a joining backup keeps the larger side of each counter, because summing would count history both copies share, twice.

Still open, with the decision taken for each:

- [ ] A deletion made offline is dated when it is delivered, not when it was made. Needs a Worker change (the delete endpoint stamps its own time). Recommended: the device sends the time it made the deletion, and the server keeps the earlier of that and its own clock. Not built: it changes the API and needs the Worker tests run first.
- [ ] apply() can change the active profile while a run is in progress on another tab. Needs a run-in-progress signal, with an expiry so a closed tab can't hold it. Not built.
- [ ] After Clear missed words, a device that has not heard yet keeps a word's whole pre-reset count. A word typed again after the clear can carry pre-clear hits, because counts are not stored since the reset. Needs the counts to carry a reset-relative start. Not built.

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
