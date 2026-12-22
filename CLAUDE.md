# GuerillaType

This file is the standing brief for the maintainer's coding sessions, which load it at the start of every session. People should start with `CONTRIBUTING.md`; the rules below are given with their reasons in `docs/rules.md`, and `npm run rules` keeps the two lists the same.

A free typing tutor at guerillatype.com. It is an Eleventy 3 static site: pages and data in `src/`, plain ES modules in `src/assets/js/`, output in `_site/`. Cloudflare Pages builds and deploys `main` on every push. Optional accounts live in `workers/api/` (a Cloudflare Worker) and `functions/` (Pages functions), and have been on since the owner switched them on, November 9, 2026 (TODO.md, section 5a); the site is built with `GT_ACCOUNTS=1`.

## Where the work stands

- `TODO.md`: decided work, in priority order, with the owner's own items marked.
- `plans/`: the six launch plans (accessibility, achievements, lessons, design system, icons, copy). Each plan says which phases are done and lists the decisions still open.
- `CHANGELOG.md`: release notes, newest first, kept off the site. Add an entry for every change a visitor would notice.
- What's new (`/changelog/`, release 42): every release adds its public What's new entry, `src/changelog/release-<number>.md`, in the same commit as the change. A date, the next `order`, a title, labels from `src/_data/changeLabels.js`, and short lines that each start `New:`, `Better:` or `Fixed:`, in the site's voice, with nothing behind the scenes (no step by hand, secret, service setting, deploy, gate or ceiling). A line only the build with accounts shows sits inside `{% if site.accounts.enabled -%}`; an entry about accounts alone says `accounts: true`. A lettered release goes in `LETTERED` in `scripts/check-changelog.mjs`. `npm run changelog` checks them.
- `plans/quiet.md`: the quiet redesign, which comes before release 29: the owner's decisions of 13 November 2026, the standard every page must meet, and the phases. `npm run calm` measures every page against it and keeps a ceiling for each page in `scripts/lib/calm/ceilings/`; a ceiling only goes down (`CALM_WRITE=1` lowers them).
- Settings, the typing test's shell and the guide are each a parent file and its parts (`src/_includes/partials/settings/`, `partials/practice/shell/`, `partials/guide/`). A gate that reads one as text reads it through `scripts/lib/page-source.mjs`. `npm run anchors` fails if an id on Settings or a heading id in the guide is lost without an alias.
- `notes/`: records kept out of the build, such as the word-filter removals and the screen reader hand tests.

## How a session works

Read `notes/working-method.md` at the start of every session, then the newest `notes/handoff-*.md`. In short (owner, November 28, 2026):

- The session's own model plans, reviews every diff, and decides; agents on smaller models write code from exact briefs and run gates, returning only results. Small jobs are done directly.
- Only the gates a change needs run.
- In a cloud container, `npm ci` at the root and in `workers/api`, and set `GT_CHROMIUM_PATH=/opt/pw-browsers/chromium` for gate runs.
- Work ahead in a git worktree while a gate run reads the main tree.
- A private progress page with screenshots shows the owner the work, and the handoff is kept current as the work moves.
- Pose questions and recommendations as the work goes, on any part of the project, each with a reason and the choice recommended (owner, November 28, 2026).

## Commands

- `npm run build` builds everything. `OG_SKIP=1 npm run build` skips the 38 link-preview cards (release 218: one for each kind and each mode, where there were 3,600), which saves a little time and keeps any already in `_site/og`.
- `npm run dev` runs the Eleventy dev server.
- Gates are `scripts/check-*.mjs`, each with an npm script of the same name (`npm run course`, `npm run screen-reader`, `npm run voice`). Most need a built site served locally: `python3 -m http.server 8765 -d _site`, then `BASE_URL=http://127.0.0.1:8765 npm run <gate>`. Several are node-only and skip their browser half without `BASE_URL`.
- `npm run release-check` is the release run: both builds (accounts off with every link-preview card, and accounts on), every gate side by side, a failed gate run once more alone (reported as flaky if it then passes), then `typing-perf` alone and `upgrade` last. On 7 November 2026 it took 30 minutes with other agents loading the machine, where the old release script took two hours (`notes/gate-timings.md`); logs in `.cache/release-check/logs/`, and it keeps about 1.5 GB in `.cache/`. Cards come from a cache in `.cache/og-cards`, so only changed cards are drawn. `npm run release-check -- --changed` runs only the gates for files that differ from origin/main plus a core set, for iteration; `--only=a,b` runs named gates; `--list` shows the choice. See the top of `scripts/release-check.mjs`.
- Before every push to main, run only the gates the change needs (the owner, 22 November 2026: "only run those checks that are necessary"): `npm run release-check -- --only=a,b` with the gates that read the changed files, both builds where the gate runs in both. The whole release run (it ends with `upgrade`: one browser uses the live site and then this build, with nothing cleared, and must keep working) is for a change that reaches every page, such as the layout, the build or the engine.
- Gates open Chromium through `scripts/lib/gate-browser.mjs`, which answers Umami and fonts.bunny.net with an empty reply, so their rate limits never fail a console check (the HTTP cache and service worker are untouched). `look` needs the real fonts from fonts.bunny.net: it fails in a sandbox and passes on a normal machine, and `release-check` skips it, saying why, when Chromium cannot reach that host. D3, Tippy, fflate and PDF.js are served from the site itself (`src/assets/vendor/`, rebuilt by `node scripts/vendor-libs.mjs`), so their checks run offline.
- A gate that serves `_site` itself takes its port from `PORT`; `release-check` gives each one a free port from 8800 to 8819 (`--ports=A-B` to move them).

## Rules that never bend

These are the owner's standing decisions.

- Free, with one gift link to Ko-fi (owner, December 10, 2026). Giving buys, unlocks and marks nothing, and every feature stays there for everyone. One campaign a year, from Giving Tuesday to December 31, the same for everyone (plans/support.md). Until then the rule was "Free, with no payments of any kind."
- Accounts are optional and lock nothing. Handles are generated, never typed. The founder's handle in chat is the one handle that is typed. It is set from the desk, kept in the account service, never in the repository or the built site, and is never the owner's personal name (plans/live-help.md, L2).
- Every feature and notification starts on, including what shows a person to others; each can be turned off, and the privacy page says how (owner, 23 November 2026). Until then the rule was "Nothing is public by default." One exception (owner, December 10, 2026): the yearly campaign banner has no off switch, and shows only from Giving Tuesday to December 31 (plans/support.md).
- Never copy code from other typing sites or from any GPL or AGPL source; learn from ideas, write every line fresh.
- What's new never names Apple: the design's working name stays in the plans (owner, 23 November 2026).
- The roadmap and the changelog are public pages. Internal stats, the owner's desk and the owner's notes stay off the public site (owner, 15 November 2026).
- Every sentence on the site must be true in both builds, with accounts on (`GT_ACCOUNTS=1`) and off.
- A sentence that a gate pins changes in the same commit as the gate.
- Icons are Lucide only. No color emoji anywhere. A drawing that shows something, such as a stretch (release 40) or the mascot, is a picture, not an icon, and is allowed (owner, 14 November 2026). For giving, Lucide's heart beside the words, never an icon alone, and no Ko-fi logo (owner, December 10, 2026).
- Avatars and quarters items may take any color a person chooses, so they can be customized (owner, December 1, 2026, plans/next-2026-12-07.md). This replaces the rule of November 14 that an avatar's ink and paper follow the viewer's theme. Every color offered must still read in both themes (art/STANDARD.md, section 1). The mascot keeps the old rule: ink and paper follow the theme, and only the bandana and the orangutan's warm orange hair (#B0521F) keep their color (owner, November 14 and 24, 2026).
- The beret (release 135) keeps its red and gold. Since the owner's answer of 24 November 2026 (notes/decisions-2026-11-24.md, C2) it is no longer the owner's alone: it joins the Supply Depot as a Unique item at 400 coins, sold and traded like any other, and the olive, navy, and sand berets are sold and traded normally. The beret guard goes with the new items (release 193).
- The repository is public. It names no other typing site, no person and no business, and does not talk about money; `npm run public-clean` checks every file and the built site against `scripts/lib/public-clean-terms.json`. Exceptions: the privacy page names the model provider that answers Ask the guide (owner, December 9, 2026), and the browsers' speech services that the guide's microphone button uses (owner, December 10, 2026). Another exception (owner, December 10, 2026): Ko-fi's name and the gift wording are allowed only in the files that draw the support places, listed under `support` in that terms file (plans/support.md, "Files"); public-clean allows them in those files alone, never site-wide. A third (owner, December 13, 2026): the names of other typing sites are allowed only in the files that draw the comparison and the About page's small table, listed under `compare` in that terms file (plans/compare.md); a paid plan may be named there with what it adds, never its price, and every cell about another site holds only what was seen on that site, with the day it was checked. The comparison pages are in the sitemap (owner, December 16, 2026), so the built lists of every address (`sitemap.xml` and `indexnow/pages.json`) may hold a site's name, but only inside a `/compare/<slug>/` address; public-clean names those two files itself.
- Partner keyboards (owner, 28 November 2026): keyboard makers may partner with the site. Every keyboard, a partner's included, is bought or earned with GuerillaCoin only, never with money, and is open to everyone. A partner's keyboard is one data definition (art/keyboards/schema.json) kept in the account service and added by the owner from the desk; the partner's name appears on that keyboard's own card and plate, served by the account service when the page loads. Partner names and definitions are never written into the repository or the built site, so the rule above still holds there, and the terms of any partnership never appear on the site. Examples in the repository use a made-up maker.
- Keyboards are owned, not worn in the body: the body always holds the G board (owner, 28 November 2026: "only the G board looks good inside the gorilla"). A keyboard a person owns sits on the desk in their quarters, skins the live keyboard under the typing text and the key map in Stats, and shows on their profile, in any layout the site offers (QWERTY, Dvorak, Colemak and the rest), showing the layout they type on by default (owner, 28 November 2026).
- Text is never cut off (owner, November 29, 2026: "text should never get cut off"). No ellipsis or clipping on words a person reads: a name, a codename, a title, a caption or a label wraps onto another line instead. The only exception is text the person typed into a field, which scrolls inside it.
- The contact form and live chat, while the founder is online, are the only ways to reach the owner. No email address on the site, ever, and nothing that invites people to email (owner, December 8 and 9, 2026).
- Open to contributors (owner, December 20, 2026): "Everything free to the public domain. Including the name and what not." Everything the project made, the code, the site's words, the name GuerillaType, the mascot and every picture drawn for the site, is CC0 (`LICENSE`, `src/license.md`, `THIRD-PARTY-NOTICES.md`). GitHub issues and pull requests are open (`CONTRIBUTING.md`, `CODE_OF_CONDUCT.md`, `.github/`); only the maintainer merges, since `main` goes live. What contributors read, and the repository at large, speaks only to GuerillaType's own features and capabilities, and never alludes to another typing site, directly or indirectly (owner, December 20, 2026). The comparison pages and About's one line stand as the owner decided them until the owner says otherwise.
- The word filter (`src/assets/js/engine/wordfilter.js`) applies to word lists, lessons, drills and games. It never touches public-domain books, quotes, idioms, poems or parables, or a person's own texts.

## How the site is written

The full guide is `plans/copy.md`; `npm run voice` enforces it on the finished areas and `npm run voice -- --report` lists what is left. In short:

- Plain words in the manner of Strunk and White: short sentences, active voice, no hype, no jargon. Pages speak as the owner ("I"); buttons, labels and messages have no speaker.
- American spelling. No em or en dashes in the site's own words; literature (books, stories, poems, quotes, parables, idioms) keeps its real dashes and curly quotes, and the plain key types them (`plans/copy.md`, Typography).
- Straight quotes in `<kbd>`, code and anything the reader types. The serial comma, "and" rather than "+" or "&", dates as "November 7, 2026", titles of works in italics or quotation marks by the Standard Ebooks rule.
- One word for one thing: test or run (never session), cursor (never caret), your texts (never custom text), personal best, stats (never dashboard or insights), and delete only when something is gone for good. Write the person's unit after a number, wpm by default, and "speed" otherwise.
- A count shown to visitors is computed from the data or left out.
- Errors say what happened and what to do next.

## Git

- Work on a `task/<name>` branch, run the gates the change needs, and push that branch. Only the coordinating session merges to main, with the owner's word, since main goes live within a few minutes of a push.
- Commit messages explain why, not only what.
