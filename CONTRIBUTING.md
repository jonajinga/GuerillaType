# Contributing to GuerillaType

Thank you for helping. This page says how to propose a change, the rules every change keeps, and how to check your work before you send it.

## Proposing a change

- **A bug or a typo on the site.** Open an issue with the bug report form: what you did, what you expected, what happened, and the page's address. If you would rather not use GitHub, the site's [contact page](https://guerillatype.com/contact/) works too.
- **A new feature, or a change to how something works.** Open an issue first and describe the use: who it is for and what they cannot do today. Look in `TODO.md` and `IDEAS.md` before you start; the idea may already be planned, decided against, or waiting on something.
- **A security problem.** Do not open an issue. Follow [SECURITY.md](SECURITY.md).

To send code or text:

1. Fork the repository and make a branch for the change, named for it (for example `task/numpad-drills`).
2. Make the change. Keep it to one subject.
3. Run the gates that cover what you changed (below), and add a line to `CHANGELOG.md` if a visitor would notice the change.
4. Open a pull request. The template asks what changed, why, and which gates you ran.

Commit messages explain why a change was made, not only what it does.

## Rules that never bend

These decisions are settled. A change that breaks one will not be merged, however good it is otherwise.

- **Free, with no payments of any kind.** Every feature is there for everyone.
- **Accounts are optional and lock nothing.** Everything works without one. A person's name on the site is a generated handle, never one they type.
- **Nothing is public by default.** A person makes something public only by choosing to.
- **No copied code.** Never copy code or data from another typing site, or from any GPL or AGPL source. Learn from ideas, and write every line fresh.
- **No names.** The repository does not name other typing sites, people or businesses, and does not talk about money. `npm run public-clean` checks this.
- **Behind-the-scenes pages stay off the site.** The changelog, plans and internal notes live in this repository, not on public pages.
- **Every sentence on the site is true in both builds,** with accounts on (`GT_ACCOUNTS=1`) and off.
- **A sentence that a gate pins changes in the same commit as the gate.**
- **Icons are Lucide only.** No color emoji anywhere.
- **No email address on the site,** and nothing that invites people to email. The contact page is the way to reach the site.
- **The word filter** (`src/assets/js/engine/wordfilter.js`) applies to word lists, lessons, drills and games. It never touches public-domain books, quotes, idioms, poems or parables, or a person's own texts.
- **Third-party material keeps its license.** A new word list, book, sound, picture, font or library needs a source and a license that allows it here (public domain, CC0, CC BY, CC BY-SA for word data, or a permissive code license; never NonCommercial, NoDerivatives or GPL-family). Record it in `THIRD-PARTY-NOTICES.md` and on the license page in the same change.

## How the site is written

The full guide is `plans/copy.md`, and `npm run voice` enforces it. In short:

- Plain words: short sentences, active voice, no hype, no jargon. Pages speak as "I"; buttons, labels and messages have no speaker.
- American spelling. No em or en dashes.
- One word for one thing: test or run (never session), cursor (never caret), your texts (never custom text), personal best, stats (never dashboard or insights), and delete only when something is gone for good. Write "wpm" after a number and "speed" otherwise.
- A count shown to visitors is computed from the data or left out.
- Errors say what happened and what to do next.

## Checking your work

The gates are `scripts/check-*.mjs`, each with an npm script of the same name. The README says how to build the site, serve it and run them. Before you open a pull request:

- Run the gates whose names match what you changed. `npm run release-check -- --changed --list` lists them, and `npm run release-check -- --changed` runs them.
- Run `npm run voice` if you changed any words on the site.
- Run `npm run upgrade` if you changed anything the browser stores (profiles, settings, saved runs).
- Run `npm run public-clean`.
- Make sure the site builds: `OG_SKIP=1 npm run build`.

A few gates need the open internet and fail without it; say so in the pull request if that is why one failed.

## Your contribution is dedicated to the public domain

GuerillaType's own code and words are dedicated to the public domain under [CC0 1.0 Universal](https://creativecommons.org/publicdomain/zero/1.0/). By sending a contribution, you dedicate it to the public domain under the same terms, and you confirm that it is your own work, or that you have the right to dedicate it. Material from others that carries its own license is the exception: name its source and license in the pull request, and record them in `THIRD-PARTY-NOTICES.md`.

## Conduct

Everyone taking part follows the [code of conduct](CODE_OF_CONDUCT.md).
