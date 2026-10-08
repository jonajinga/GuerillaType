# To do

Work that is decided and waiting to be done, in priority order: do 1 first. Ideas that are not decided yet live in [IDEAS.md](IDEAS.md); how GuerillaType compares with other typing sites is in [PARITY.md](PARITY.md).

Gathered 2026-10-08 from the project plan, the design document for profiles and leaderboards, the review findings, and the reports of the agents that built M6 to M9. Ranked the same day. Tick items off by deleting them; add the date when you add one.

**How it is ranked.** What is exposed to the public right now comes first; then what changes what visitors see when main is next pushed; then what must be safe before accounts are switched on; then the account launch itself; then polish.

## 1. Make the GitHub repository private (owner, a few minutes)

The code, the commit history, the plans and these files are public today, which is the biggest view behind the scenes there is. Settings → General → Danger Zone → Change visibility. Then confirm Cloudflare Pages still builds (it keeps its GitHub App grant).

## 2. Take the behind-the-scenes pages off the public site

Added 2026-10-08. Visitors should not see how the project is run: its analytics, its code repository, its costs, its tooling, its plans. Remove these pages (or keep them out of the build), and every link, menu entry, sitemap line, search entry and sentence that points at them, then update the copy gates that require their sentences.

- [ ] `/analytics/` (`src/analytics.md`): the public Umami dashboard. The privacy page and FAQ link to it as proof of what is measured; replace that with a plain description.
- [ ] `/community-stats/` (`src/community-stats.njk`): aggregate analytics data.
- [ ] `/cost/` (`src/cost.md`): running costs. The support page, why-contribute, the footer badge ("~$1 / month") and the supporters copy point at it; the support page's "What a donation pays for" list names providers and prices, so decide whether that goes too.
- [ ] `/tech-stack/` (`src/tech-stack.md`): how the site is built.
- [ ] `/style-guide/` (`src/style-guide.md`): the design system page.
- [ ] `/roadmap/` (`src/roadmap.njk`) and `/changelog/` (`src/changelog.njk`): remove both (owner decision, 2026-10-08). Keep the release notes privately (for example in a CHANGELOG.md at the repository root, outside `src/`). `check-notes` and `check-share-copy` pin sentences on both and must change with them; the accounts-entry logic in `src/_data/changelog.js` goes with the page.
- [ ] Links to GitHub anywhere left in pages, data files and scripts (search `github.com` under `src/`), including the credits that link to upstream projects (keep the credits the licences require, without pointing at this project's own repository).
- [ ] `src/humans.txt`: names the tools and people behind the site.
- [ ] Footer badges ("cloudflare", "~$1 / month", the build date) and the about page's description of the stack and analytics.
- [ ] The search index (`src/assets/js/search.js` PAGES, `src/search-pages.njk`), `src/sitemap-human.njk`, `src/sitemap.njk`, the megamenu and hamburger panel, and the guide and FAQ sentences that send people to these pages.
- [ ] Afterwards: run the full gate suite; several gates (`check-share-copy`, `check-notes`, `check-og-meta`, `check-item-pages`, `check-menu-subtext`) check these pages exist or carry certain sentences, and must be changed with them.

## 3. Make the footer minimal

Added 2026-10-08. The footer (`src/_includes/partials/footer/site-footer.njk`) carries a tagline, three icon pills (RSS, contact, contribute), several columns of links, an Ingersoll quote, five badges (licence, cloudflare, build date, no tracking, cost) and two credit lines. Reduce it to the few links a visitor needs (for example privacy, terms, contact, support) and the copyright line. Do it straight after 2, since several footer links and badges go anyway; then check the mobile layout and run `check-menu-subtext`, `check-share-copy` and `check-nav-scroll`, which read the footer.

## 4. Remove the icons from the megamenu links

Added 2026-10-08. They look tacky. Each megamenu link shows a small icon from the `chip` field of its entry in `src/_data/megamenu.js`, rendered as `<span class="mega__chip">` in `src/_includes/partials/nav/header.njk` and styled by `.mega__chip` in `src/assets/css/partials/nav.css`. Remove the `chip` fields, the `{% if sub.chip %}` span and the styles; check the hamburger panel and the contribute hub cards for the same pattern, and check the menu still aligns once the icon column is gone. Run `check-menu-subtext` and `check-nav-scroll` afterwards.

## 5. Every mode, challenge and page reachable from the megamenu

Added 2026-10-08. Make sure everything a visitor can use is one or two clicks from a megamenu: every practice mode (time, words, quote, adaptive, zen, tape, custom, books, idioms, poems, parables, ranked runs), every lesson stage, drill and challenge, every game, the word lists and layouts, stats and history, the inbox, settings, support and the contribute forms. Long lists (71 drills, 38 challenges, 500 lessons, 16 games) can link to their index pages, with the most-used items shown directly. Write a gate that lists every built page and every practice mode and fails when one is not reachable from the megamenu data in `src/_data/megamenu.js`. Do it after 2, so removed pages are not added back.

## 6. Push main (owner's go-ahead)

Main is 100+ commits ahead of GitHub, and pushing deploys to Cloudflare Pages. Push after 2 to 5, so the next deploy does not publish the behind-the-scenes pages again or the old footer and menu. Accounts stay off in this deploy (no `GT_ACCOUNTS`), so it ships everything except sign-in, sync, profiles, leaderboards and friends.

- [ ] Fill in the donation links in `src/_data/support.js` first, or the support page says the ways to give are being set up: a Stripe Payment Link (with one optional custom field, "Name for the supporters wall"), the Ko-fi page, the GitHub Sponsors profile.

## 7. Make accounts safe to switch on

Everything here must be done before 8.

- [ ] Run the three sync review dimensions that a usage limit cut short: the Account card's UX, the schema 6 migration, and engine concurrency. Fix what they confirm.
- [ ] A bot check (Cloudflare Turnstile) on the email sign-in form, so a program cannot spend the day's sign-in mail budget. Needs a site key and a change to the form and `POST /auth/email`.
- [ ] A per-account revision stamp, so an unchanged sync manifest costs one database read. One account hammering at the rate limit all day could still read more than D1 Free allows.
- [ ] Decide the retention rule for reports about a person's entries (they are kept after the entries are removed).
- [ ] Decide whether Remove my entries should purge the edge cache (a proof stays fetchable for up to a minute).

## 8. Launch accounts (owner)

These need accounts, money or decisions only the owner can provide. In this order.

- [ ] Cloudflare: `wrangler login`; create the D1 database `guerillatype` and the R2 bucket `guerillatype-sync`; add DNS for `api.guerillatype.com` and uncomment the route in `workers/api/wrangler.jsonc`; `wrangler secret put STATE_SECRET`.
- [ ] Google Cloud OAuth client and GitHub OAuth app, with callbacks `https://api.guerillatype.com/auth/callback/<provider>`; put their ids and secrets with `wrangler secret put`.
- [ ] Resend: verify the `guerillatype.com` sending domain (SPF and DKIM records in Cloudflare DNS), create a key, `wrangler secret put RESEND_API_KEY`.
- [ ] Choose the Early adopter badge cutoff (`EARLY_ADOPTER_BEFORE` in `wrangler.jsonc`, now 2027-01-01).
- [ ] `wrangler deploy` the account service. It carries migrations 0005 to 0008, the `SYNC_LIMIT` and `SOCIAL_LIMIT` rate-limit bindings and the hourly cron (`17 * * * *`). Never set `DEV_LINKS` in production.
- [ ] Switch accounts on in Cloudflare Pages: `GT_ACCOUNTS=1`, `GT_API_ORIGIN=https://api.guerillatype.com`, `GT_ACCOUNTS_SINCE=<the day>`.
- [ ] Budget Workers Paid ($5 a month) as the first donation-funded cost before leaderboards grow beyond English.

## 9. Sync: the remaining review findings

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

## 10. Polish and housekeeping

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
- `check-menu-subtext` must run with the same `GT_ACCOUNTS` as the build it checks.
