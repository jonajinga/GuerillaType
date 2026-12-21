# Contributing to GuerillaType

Thank you for helping. GuerillaType is a free, all-in-one typing site, and everything it made is in the public domain, so what you add here belongs to everyone.

## Ways to help

- **Report a bug.** Open an issue with the bug form. Say what you did, what you expected, and what happened, with the page's address and your browser.
- **Suggest an idea.** Open an issue with the idea form. Say what you want to do on the site and why; a picture or a sketch helps.
- **Fix or build something.** Look for issues marked `good first issue` or `help wanted`, or pick one of your own. For anything larger than a small fix, open an issue first and say how you mean to do it, so no one's work is wasted.
- **Check a text.** The books, poems, quotes and word lists are typed by thousands of people. A wrong word, a missing line or a broken accent is worth an issue.

## Your first change

1. Fork the repository and make a branch from `main`.
2. Install and run the site:

   ```sh
   npm ci
   npm run dev
   ```

3. Make your change, as small as it can be while still whole.
4. Run the gates your change touches (see [Checks](#checks)).
5. If a visitor would notice the change, add its What's new entry (see [What's new](#whats-new)).
6. Open a pull request and fill in its form.

Every push to `main` goes live within a few minutes, so only the maintainer merges, after reading the change and running the checks.

## The rules every change keeps

These are standing decisions. A pull request that breaks one will be asked to change.

- **Free for everyone.** No feature is ever locked, paid for, or kept back. Accounts are optional and lock nothing.
- **Private by default where it matters.** What a person types stays in their browser unless they sign in. Handles are generated, never typed, and no free text passes between people: only the site's own phrases.
- **Write every line yourself.** Do not paste code from other projects. A library with a permissive license may be added as a dependency, with its notice in `THIRD-PARTY-NOTICES.md`. Never add code under the GPL or AGPL.
- **True in both builds.** Every sentence on the site must be true with accounts on (`GT_ACCOUNTS=1`) and off.
- **Speak to what the site does.** Describe features and what they let a person do. The repository and the site name no person and no business, and do not talk about money.
- **Text is never cut off.** No ellipsis or clipping on words a person reads; a long name or label wraps instead.
- **Icons are Lucide only.** No emoji anywhere.
- **The word filter** (`src/assets/js/engine/wordfilter.js`) applies to word lists, lessons, drills and games, never to public-domain literature or a person's own texts.
- **New texts must be in the public domain** in the United States, credited to a dated printing. The license page and `THIRD-PARTY-NOTICES.md` say how each source is credited.

## How the site is written

The site speaks in plain words, in the manner of Strunk and White: short sentences, active voice, no hype and no jargon. Pages speak as the site's maker ("I"); buttons, labels and messages have no speaker.

- American spelling, the serial comma, "and" rather than "+" or "&", and dates written as "November 7, 2026".
- No em or en dashes in the site's own words. Literature keeps its real dashes and curly quotes.
- One word for one thing: a test or a run (never a session), the cursor (never the caret), your texts, personal best, and stats.
- A count shown to visitors is computed from the data, or left out.
- An error says what happened and what to do next.

The full guide is `plans/copy.md`, and `npm run voice` checks it.

## Where the reading data lives

The books' text, the 1911 encyclopedia, the dictionary and the cover pictures are large, so the live site serves them from a data host of their own, `https://data.guerillatype.com`, rather than with its pages. Every other build, yours and every gate's, writes them into `_site/` and serves them from there, so nothing you run needs the data host. The maintainer uploads them after a change is merged; if yours touches `src/data/books/`, `src/data/eb1911/`, `src/data/dictionary/` or a cover, say so in the pull request.

## Checks

The checks are gates: `scripts/check-*.mjs`, each with an npm script of the same name. Install Playwright's Chromium once with `npx playwright install chromium`. Then:

```sh
npm run release-check -- --changed
```

builds the site both ways and runs the gates for the files you changed, plus a core set. To run one gate by hand, build, serve the build, and point the gate at it:

```sh
OG_SKIP=1 npm run build
python3 -m http.server 8765 -d _site
BASE_URL=http://127.0.0.1:8765 npm run voice
```

A gate that pins a sentence changes in the same commit as the sentence. Never weaken a gate to make it pass; if one seems wrong, say so in the pull request.

The account service has its own tests: `cd workers/api && npm ci && npm test`.

A few gates need the open internet (fonts and analytics) and fail in a sandbox. Say in the pull request if you could not run one.

## What's new

Every change a visitor would notice adds a What's new entry, `src/changelog/release-<number>.md`, in the same pull request. Use the next free number; the maintainer renumbers at merge if two pull requests meet. An entry has a date, an `order`, a title, labels from `src/_data/changeLabels.js`, and short lines that each start `New:`, `Better:` or `Fixed:`, in the site's voice. A line only the build with accounts shows sits inside `{% if site.accounts.enabled -%}`. `npm run changelog` checks the entries.

## Commits

Say why, not only what. A commit message that explains the reason helps the next person more than one that lists the files.

## Your contribution is public domain too

By opening a pull request, you dedicate your contribution to the public domain under [CC0 1.0 Universal](LICENSE), as the rest of the project is, and you confirm that it is yours to dedicate: you made it, or it was already in the public domain or under CC0.

## Questions

Ask in an issue. For anything private, use the [contact form](https://guerillatype.com/contact/). For a security problem, follow [SECURITY.md](SECURITY.md).
