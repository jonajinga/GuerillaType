# To do

Work that is decided and waiting to be done, in priority order: do 1 first. Ideas that are not decided yet live in [IDEAS.md](IDEAS.md); how GuerillaType compares with other typing sites is in [PARITY.md](PARITY.md). The larger launch work (accessibility, achievements, lessons, design, icons, copy) is planned in [plans/](plans/README.md); each plan feeds this list a phase at a time as its decisions are made.

Gathered 2026-10-08 from the project plan, the design document for profiles and leaderboards, the review findings, and the reports of the agents that built M6 to M9. Ranked the same day. Tick items off by deleting them; add the date when you add one.

**How it is ranked.** What is exposed to the public right now comes first; then what breaks or misleads visitors on the live site; then what must be safe before accounts are switched on; then the account launch itself; then polish.

## 1. Check that the old roadmap page is gone (owner)

Added 2026-10-08; updated 2026-10-15. Pages still builds the private repository: the push of 8 October (bfb7590, with the redirects in `src/_redirects`) built successfully at 15:54 UTC. What remains is one look by hand, because the cloud session cannot reach the live site: open `https://guerillatype.com/roadmap/` and confirm it redirects to the home page. The stale copy Cloudflare kept was due to expire around 22:11 UTC on 14 October, so it should.

Also by hand, since the cloud session's git proxy refuses to delete branches: delete the six old branches on GitHub (Branches page, or `git push origin --delete <name>`). Five are fully merged into main: `task/adaptive-lessons`, `task/custom-large-imports`, `task/numpad-drills`, `task/real-gates`, `task/typing-fonts`. The sixth, `feat/accounts-and-latency`, holds ten commits from August that main has since rebuilt in other files; its tip is f2faee291e42d390d975e7f0c39dacef3d369f15, should it ever be wanted.

## 2. Donation links (owner)

Fill in `src/_data/support.js`, or the support page says the ways to give are being set up: a Stripe Payment Link (with one optional custom field, "Name for the supporters wall"), the Ko-fi page, the GitHub Sponsors profile. Then push.

## 3. Live defects found on 15 October

Added 2026-10-15, from the surveys behind the plans. These hurt people on the live site today, so they come before the account work.

- [ ] The home page traps keyboard users: the sprint takes focus on load and the input swallows Tab, so the only way out is to type the whole sprint or use a mouse (WCAG 2.1.2, Level A). The practice page does the same, except that Escape ends the run. The fix is the new focus model in [accessibility phase 1](plans/accessibility.md#phase-1-stop-locking-people-out), with the closed menu drawer, the unlabelled Settings switches, the hidden file inputs and the other items there.
- [ ] Earned achievements are taken away on later runs, and a run with no typing can unlock a dozen. [Achievements phase 1](plans/achievements.md#phase-1-stop-the-damage); it needs your decision on the minimum a run must contain.
- [ ] Statements on the site that are untrue: the menu's lesson names, the 249 achievements, the 200 KB limit, "no tracking", the link preview's "No accounts", and the others in [copy phase 1](plans/copy.md#phase-1-make-it-true).
- [ ] The color emoji on the games page, the race game's sprites and the contribute page's letter chips give way to Lucide icons, used only where an icon earns its place (owner's decision, 15 October). [Icons plan](plans/icons.md); credit Lucide in THIRD-PARTY-NOTICES.md when it lands.
- [ ] "Next lesson" and auto-advance follow lesson ids, not teaching order, so a learner leaves lesson 9 for what the lessons page calls Lesson 175. [Lessons phase 1](plans/lessons.md#phase-1-fix-the-path-now).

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

- [ ] The other sync save sites (decide, join, forget) ignore a write the browser refused for lack of room.
- [ ] Restoring a backup on the same device never reads that device's own copy on the server before overwriting it.
- [ ] A deletion made offline is dated when it is delivered, not when it was made; deletion decisions compare device clocks with the server's.
- [ ] apply() can change the active profile while a run is in progress on another tab.
- [ ] A restored backup that joins its account keeps only the larger side of each counter when both copies were used after the backup (the joining rule takes the maximum).
- [ ] After Reset book, the old bookmark can come back from another device; a deleted custom text's entry can be restored.
- [ ] Book marks saved before chapter fingerprints existed are merged into fingerprinted progress.
- [ ] Importing a backup into an existing profile drops the file's words from one's own texts.
- [ ] Importing a backup that carries a newer model reset into a syncing profile brings pre-reset per-key counts back.
- [ ] After Clear missed words, a device that has not heard yet keeps a word's whole pre-reset count.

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
- Some gates need the network and fail in a sandbox without it, while passing on a normal machine: `check-look`'s late-font check (Martian Mono comes from fonts.bunny.net), `check-custom-card`'s EPUB import (its unzip library comes from esm.sh), and the console-error check in gates such as `check-punctuation-storm` (web fonts and Umami).
