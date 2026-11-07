# GuerillaType

A free typing tutor at guerillatype.com. It is an Eleventy 3 static site: pages and data in `src/`, plain ES modules in `src/assets/js/`, output in `_site/`. Cloudflare Pages builds and deploys `main` on every push. Optional accounts live in `workers/api/` (a Cloudflare Worker) and `functions/` (Pages functions), and stay switched off until the owner launches them (TODO.md, section 5).

## Where the work stands

- `TODO.md`: decided work, in priority order, with the owner's own items marked.
- `plans/`: the six launch plans (accessibility, achievements, lessons, design system, icons, copy). Each plan says which phases are done and lists the decisions still open.
- `CHANGELOG.md`: private release notes, newest first. Add an entry for every change a visitor would notice.
- `notes/`: records kept out of the build, such as the word-filter removals and the screen reader hand tests.

## Commands

- `npm run build` builds everything. `OG_SKIP=1 npm run build` skips the 3,600 link-preview images, which is much faster and keeps any already in `_site/og`.
- `npm run dev` runs the Eleventy dev server.
- Gates are `scripts/check-*.mjs`, each with an npm script of the same name (`npm run course`, `npm run screen-reader`, `npm run voice`). Most need a built site served locally: `python3 -m http.server 8765 -d _site`, then `BASE_URL=http://127.0.0.1:8765 npm run <gate>`. Several are node-only and skip their browser half without `BASE_URL`.
- Before every push to main, run `npm run upgrade`: one browser uses the live site and then this build, with nothing cleared, and must keep working.
- A few gates need the open internet (the optional typing fonts from fonts.bunny.net, Umami). They fail in a sandbox and pass on a normal machine: `look` and the console-error checks in games such as `punctuation-storm`. D3, Tippy, fflate and PDF.js are served from the site itself (`src/assets/vendor/`, rebuilt by `node scripts/vendor-libs.mjs`), so their checks run offline.

## Rules that never bend

These are the owner's standing decisions.

- Donations only. No paid tier, and no perks for donors.
- Accounts are optional and lock nothing. Handles are generated, never typed.
- Nothing is public by default.
- Never copy code from MonkeyType or from any GPL or AGPL source. keybr is AGPL: learn from its ideas, write every line fresh.
- Behind-the-scenes pages (changelog, roadmap, internal stats) stay off the public site.
- Every sentence on the site must be true in both builds, with accounts on (`GT_ACCOUNTS=1`) and off.
- A sentence that a gate pins changes in the same commit as the gate.
- Icons are Lucide only. No color emoji anywhere.
- No email address on the site, ever, and nothing that invites people to email. The contact form is the only way to reach the owner.
- The word filter (`src/assets/js/engine/wordfilter.js`) applies to word lists, lessons, drills and games. It never touches public-domain books, quotes, idioms, poems or parables, or a person's own texts.

## How the site is written

The full guide is `plans/copy.md`; `npm run voice` enforces it on the finished areas and `npm run voice -- --report` lists what is left. In short:

- Plain words in the manner of Strunk and White: short sentences, active voice, no hype, no jargon. Pages speak as the owner ("I"); buttons, labels and messages have no speaker.
- American spelling. No em or en dashes in the site's own words; literature (books, stories, poems, quotes, parables, idioms) keeps its real dashes and curly quotes, and the plain key types them (`plans/copy.md`, Typography).
- Curly quotes in copy, made at build time; straight ones in `<kbd>`, code and anything the reader types. The serial comma, "and" rather than "+" or "&", dates as "November 7, 2026", titles of works in italics or quotation marks by the Standard Ebooks rule.
- One word for one thing: test or run (never session), cursor (never caret), your texts (never custom text), personal best, stats (never dashboard or insights), and delete only when something is gone for good. Write "wpm" after a number and "speed" otherwise.
- A count shown to visitors is computed from the data or left out.
- Errors say what happened and what to do next.

## Git

- Work on a `task/<name>` branch, run the gates, then merge to main. Main goes live within a few minutes of a push.
- Commit messages explain why, not only what.
