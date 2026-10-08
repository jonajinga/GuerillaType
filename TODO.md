# To do

Work that is decided and waiting to be done, in priority order: do 1 first. Ideas that are not decided yet live in [IDEAS.md](IDEAS.md); how GuerillaType compares with other typing sites is in [PARITY.md](PARITY.md).

Gathered 2026-10-08 from the project plan, the design document for profiles and leaderboards, the review findings, and the reports of the agents that built M6 to M9. Ranked the same day. Tick items off by deleting them; add the date when you add one.

**How it is ranked.** What is exposed to the public right now comes first; then what breaks or misleads visitors on the live site; then what must be safe before accounts are switched on; then the account launch itself; then polish.

## 1. Make the GitHub repository private (owner, a few minutes)

The code, the commit history, the plans and these files are public today, which is the biggest view behind the scenes there is. Settings → General → Danger Zone → Change visibility. Then confirm Cloudflare Pages still builds (it keeps its GitHub App grant).

## 2. Stop a deploy from breaking returning visitors' browsers

Added 2026-10-08. After that day's push, the owner's browser showed no working links and no working modes; a fresh browser had everything working, and no test (fresh browser, a returning visitor's saved data, old cached scripts, phone) could reproduce it. So something a browser keeps between visits outlives a deploy. Suspects, in order:

- [ ] Scripts are kept for 4 hours (`max-age=14400`), not the 5 minutes `src/_headers` sets for `/assets/js/*`: a Cloudflare setting overrides it (Caching → Configuration → Browser Cache TTL; set it to "Respect existing headers").
- [ ] `main.js` imports seven modules without the build's `?v=` stamp (`megamenu.js`, `shortcuts.js`, `prefetch.js`, `info-modal.js`, `search.js`, `pwa.js`, `debug-overlay.js`), so old and new copies can mix. Stamp every import, side-effect imports included.
- [ ] The service worker caches whatever a navigation returns, including the 503s Cloudflare's link prefetching (Speed Brain) answers with. Cache only good responses.
- [ ] Before each push, test an upgrade: a browser that used the live site, then the new build, with nothing cleared.

## 3. Purge the old roadmap page from Cloudflare's cache (owner, a minute)

Added 2026-10-08. `https://guerillatype.com/roadmap/` still answers with the old page from Cloudflare's edge cache, which keeps HTML for a week; the deploy itself has no such page. Caching → Configuration → Custom Purge → that URL.

## 4. Donation links (owner)

Fill in `src/_data/support.js`, or the support page says the ways to give are being set up: a Stripe Payment Link (with one optional custom field, "Name for the supporters wall"), the Ko-fi page, the GitHub Sponsors profile. Then push.

## 5. Make accounts safe to switch on

Everything here must be done before 6.

- [ ] Run the three sync review dimensions that a usage limit cut short: the Account card's UX, the schema 6 migration, and engine concurrency. Fix what they confirm.
- [ ] A bot check (Cloudflare Turnstile) on the email sign-in form, so a program cannot spend the day's sign-in mail budget. Needs a site key and a change to the form and `POST /auth/email`.
- [ ] A per-account revision stamp, so an unchanged sync manifest costs one database read. One account hammering at the rate limit all day could still read more than D1 Free allows.
- [ ] Decide the retention rule for reports about a person's entries (they are kept after the entries are removed).
- [ ] Decide whether Remove my entries should purge the edge cache (a proof stays fetchable for up to a minute).

## 6. Launch accounts (owner)

These need accounts, money or decisions only the owner can provide. In this order.

- [ ] Cloudflare: `wrangler login`; create the D1 database `guerillatype` and the R2 bucket `guerillatype-sync`; add DNS for `api.guerillatype.com` and uncomment the route in `workers/api/wrangler.jsonc`; `wrangler secret put STATE_SECRET`.
- [ ] Google Cloud OAuth client and GitHub OAuth app, with callbacks `https://api.guerillatype.com/auth/callback/<provider>`; put their ids and secrets with `wrangler secret put`.
- [ ] Resend: verify the `guerillatype.com` sending domain (SPF and DKIM records in Cloudflare DNS), create a key, `wrangler secret put RESEND_API_KEY`.
- [ ] Choose the Early adopter badge cutoff (`EARLY_ADOPTER_BEFORE` in `wrangler.jsonc`, now 2027-01-01).
- [ ] `wrangler deploy` the account service. It carries migrations 0005 to 0008, the `SYNC_LIMIT` and `SOCIAL_LIMIT` rate-limit bindings and the hourly cron (`17 * * * *`). Never set `DEV_LINKS` in production.
- [ ] Switch accounts on in Cloudflare Pages: `GT_ACCOUNTS=1`, `GT_API_ORIGIN=https://api.guerillatype.com`, `GT_ACCOUNTS_SINCE=<the day>`.
- [ ] Budget Workers Paid ($5 a month) as the first donation-funded cost before leaderboards grow beyond English.

## 7. Sync: the remaining review findings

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

## 8. Polish and housekeeping

Ordered by what a visitor would notice first.

- [ ] The home page creates a Default profile for a visitor who only loaded it.
- [ ] On phones, some wrapped lines start one space in (renderer).
- [ ] Native fragment jumps land under the sticky header: add a global `:target { scroll-margin-top }`.
- [ ] Tabbing out of the theme picker does not close it (Escape and a click outside do).
- [ ] With a custom built theme active, the header picker's preview shows no change.
- [ ] Public profiles: no per-profile preview image; verified rows have no proof link yet.
- [ ] History cannot say a quote's length bucket or an old words run's word count (the session never kept them).
- [ ] `fontSize` and `maxLineWidth` sync between devices; reconsider whether they describe the person or the screen.
- [ ] History filter presets and quote collection names are text a person types, and they sync. They are private, but check them against the no-free-text rule.
- [ ] Credit terms of the Norman, Colemak, Colemak-DH, Engram, Gallium, Sturdy and Semimak authors were not re-read (Workman's were, and are honoured).
- [ ] Gruvbox's palette licence rests on its README and package.json; there is no LICENSE file upstream.
- [ ] The four gates that fail on main, all from before this work: `check-custom-card` and `check-punctuation-storm` (one colour assertion each since the monochrome restyle), `check-ocr-cleanup` and `check-running-heads` (their fixtures are CRLF on Windows and the readers split on LF).
- [ ] `check-share-local-png` fails now and then under machine load and passes on its own.

## Tooling notes

- Eleventy does not delete stale output: delete `_site` before building without accounts after a build with them.
- `check-menu-subtext` and `check-menu-coverage` must run with the same `GT_ACCOUNTS` as the build they check.
- The pages taken off the site and their two gates are kept in `notes/` (outside the build); the release notes are in `CHANGELOG.md`.
