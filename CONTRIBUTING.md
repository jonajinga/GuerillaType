# Contributing to GuerillaType

Thank you for helping. GuerillaType is a free, all-in-one typing site, and everything it made is in the public domain, so what you add here belongs to everyone.

## Ways to help

- **Report a bug.** Open an issue with the bug form. Say what you did, what you expected, and what happened, with the page's address and your browser.
- **Suggest an idea.** Open an issue with the idea form. Say what you want to do on the site and why; a picture or a sketch helps.
- **Fix or build something.** Look for issues marked `good first issue` or `help wanted`, or pick one of your own. For anything larger than a small fix, open an issue first and say how you mean to do it, so no one's work is wasted.
- **Check a text.** The books, poems, quotes and word lists are typed by thousands of people. A wrong word, a missing line or a broken accent is worth an issue: use the text form.

Ideas from people who use the site, with no GitHub account, go to the site's own board of ideas. Issues here are for people who work on the site: bugs with steps, and ideas someone is ready to build. When an idea from the board is accepted, it gets an issue here marked `help wanted`. The site's public plan is the one roadmap; the repository does not keep a second.

## Claiming work

The issue is the claim. If you mean to build something, say so on its issue, and the maintainer assigns it to you. An issue assigned for two weeks with no pull request is freed again for someone else; you are welcome to pick it up later.

One pinned issue, "Being rebuilt now", lists the pages and folders the maintainer is in the middle of. Please do not start on one of those, since it is about to change under you.

## Your first change

[docs/start.md](docs/start.md) walks through it in more detail.

1. Fork the repository and make a branch from `main`.
2. Install and run the site:

   ```sh
   npm ci
   GT_SMALL=1 npm run dev
   ```

3. Make your change, as small as it can be while still whole.
4. Run the gates your change touches (see [Checks](#checks)).
5. If a visitor would notice the change, add its What's new entry (see [What's new](#whats-new)).
6. Open a pull request and fill in its form.

Every push to `main` goes live within a few minutes, so only the maintainer merges, after reading the change and running the checks.

A pull request that only changes whitespace or rewords comments is declined, with thanks. Main moves several times a day, so small pull requests are read first and merged quickly; a large one left for a week may no longer apply.

## Paths that are read more slowly

A merge to these reaches people's data or every visitor at once. A change here is welcome, is read more slowly, and is best discussed in an issue first.

- `workers/api/`, above all `workers/api/migrations/` and `workers/api/wrangler.jsonc`: the account service and its database. A merged migration changes the live database within minutes, so a migration ships only from the maintainer's own work.
- `functions/`: the Pages functions.
- `src/_headers`, `src/_redirects` and the service worker.
- `src/_data/site.js` and the analytics.
- `package.json`, both lockfiles and `src/assets/vendor/`: what the site runs and sends to browsers. A change to a lockfile or to `vendor/` is read line by line.
- `.github/`, `scripts/release-check.mjs`, `scripts/lib/public-clean-terms.json` and `scripts/lib/calm/ceilings/`: the checks themselves.
- `LICENSE` and `CLAUDE.md`.

## The rules every change keeps

These are standing decisions. A pull request that breaks one will be asked to change.

- **Free for everyone.** No feature is ever locked, paid for, or kept back. Accounts are optional and lock nothing.
- **Everything starts on, and each part can be turned off.** Every feature and notification starts on, including what shows a person to others, and the privacy page says where each switch is. Without an account, what a person does stays in their browser. Handles are generated, never typed, and no free text passes between people: only the site's own phrases.
- **Write every line yourself.** Do not paste code from other projects. A library with a permissive license may be added as a dependency, with its notice in `THIRD-PARTY-NOTICES.md`. Never add code under the GPL or AGPL.
- **True in both builds.** Every sentence on the site must be true with accounts on (`GT_ACCOUNTS=1`) and off.
- **Speak to what the site does.** Describe features and what they let a person do. The repository and the site name no person and no business, and do not talk about money.
- **Text is never cut off.** No ellipsis or clipping on words a person reads; a long name or label wraps instead.
- **Icons are our own only.** They come from the family in `art/icons/`; `art/icons/STANDARD.md` says how one is drawn and added. No emoji anywhere.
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
npm run serve                  # at http://127.0.0.1:8765, in a second terminal
BASE_URL=http://127.0.0.1:8765 npm run voice
```

A gate that pins a sentence changes in the same commit as the sentence. Never weaken a gate to make it pass; if one seems wrong, say so in the pull request.

The account service has its own tests: `cd workers/api && npm ci && npm test`.

A few gates need the open internet (fonts and analytics) and fail in a sandbox. Say in the pull request if you could not run one.

On a pull request, two checks run by themselves: **Quick** (the small build, `npm test`, a package audit when a lockfile changed, and the account service's tests when it changed) and, once Quick passes, **Changed** (`npm run release-check -- --changed`). They use no secret and deploy nothing. A first pull request's checks wait until the maintainer starts them.

## What's new

Every change a visitor would notice gets a What's new entry. You do not write the file or pick a number, since main moves too fast for a number chosen today to be free when the pull request is read. Instead, fill in the "What's new line" in the pull request form: one or two short lines that each start `New:`, `Better:` or `Fixed:`, in the site's voice, or the words "no visitor would notice".

At merge, the maintainer writes the entry (`src/changelog/release-<number>.md`, with the next number and order, a title and labels from `src/_data/changeLabels.js`), adds the release to `CHANGELOG.md`, and squashes the pull request into one commit whose message says why and names the pull request. You stay the commit's author. `npm run changelog` checks the entries.

## Commits

Say why, not only what. A commit message that explains the reason helps the next person more than one that lists the files.

## Your contribution is public domain too

By opening a pull request, you dedicate your contribution to the public domain under [CC0 1.0 Universal](LICENSE), as the rest of the project is, and you confirm that it is yours to dedicate: you made it, or it was already in the public domain or under CC0.

- **Your employer.** If your employer has a claim on what you write, get its leave before you send the pull request.
- **Someone else's work.** Anything you did not make yourself, such as a font, a word list or a recording, must be named in the pull request with its source and its license, and added to `THIRD-PARTY-NOTICES.md`.
- **Your tools.** You may use any tool to write your change, an AI coding tool included. You answer for every line of it as if you had typed it, and that includes the rule against copying from other projects. Much of this project was written by AI coding sessions under the maintainer's direction, and the history shows it.

No sign-off line is needed on your commits; the box in the pull request form makes the promise once.

## People's data

No one outside the project ever gets a copy of the live database, its logs or anyone's account, for any reason. A bug report never needs one: steps on your own browser or a local build are enough. Never paste an email address, a sign-in link or anything else that would let someone into an account into an issue or a pull request. If one is posted by mistake, the maintainer edits it out.

## How long an answer takes

- A first answer to an issue or a pull request: within seven days.
- A small fix: merged or declined within fourteen days.
- A security report: acknowledged within three days (see [SECURITY.md](SECURITY.md)).

An answer that one of the maintainer's coding sessions drafted says so in a short line at its foot. A declined idea or pull request gets its reason. How decisions are made is in [GOVERNANCE.md](GOVERNANCE.md).

## Questions

Ask in an issue. For anything private, use the [contact form](https://guerillatype.com/contact/). For a security problem, follow [SECURITY.md](SECURITY.md).
