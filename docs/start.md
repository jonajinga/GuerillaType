# Your first change

This page takes you from nothing to a pull request. It assumes you know Git and a terminal, and nothing about this project.

## What you need

- **Node.js 22** and npm. `.nvmrc` names the version, so `nvm use` picks it.
- **Git**, and about 5 GB of disk for the checkout, the modules and one build.
- No account anywhere, no key and no secret. A build needs no network.

## The loop

1. **Fork and clone** the repository, then install:

   ```sh
   npm ci
   ```

2. **Run the small build** with live reload:

   ```sh
   GT_SMALL=1 npm run dev
   ```

   Open the address it prints. `GT_SMALL=1` builds every page of the site with a sample of the reading data: a dozen books, a sample of the 1911 encyclopedia and of the dictionary, and all of everything else. A link to a book or an article outside the sample leads to the not-found page. Leave the switch off when your change is about the library itself.

3. **Change the file.** The page reloads. The README's "Where things are" says which folder holds what.

4. **Check it:**

   ```sh
   npm test
   ```

   That runs the gates a first change most often needs, in Node alone: `licenses`, `lockfile`, `rules`, `accounts-api`, `public-clean`, `voice`, `changelog` and `anchors`. They read the built site in `_site` too, so build first (`GT_SMALL=1 npm run build`). If your change is to a page's behavior or layout, also run the gates for the files you changed, which open the site in a browser:

   ```sh
   npx playwright install chromium     # once
   npm run release-check -- --changed
   ```

   That one is slower: it builds the whole site twice, once with accounts off and once on.

5. **Say what a visitor would notice.** If a visitor would notice your change, write one or two lines for What's new in the pull request form, each starting `New:`, `Better:` or `Fixed:`. Do not add a file or a release number; the maintainer does that at merge.

6. **Open the pull request.** Fill in its form. The checks run by themselves.

## A lighter clone

The whole checkout is about 2 GB, most of it books and the 1911 encyclopedia. The small build reads only a dozen books and every tenth file of the encyclopedia, so you can leave the rest out with Git's partial clone and sparse checkout. This checkout is about 680 MB, and `GT_SMALL=1` builds and `npm test` pass in it:

```sh
git clone --filter=blob:none --no-checkout https://github.com/<you>/GuerillaType.git
cd GuerillaType
git sparse-checkout set --no-cone '/*' '!/src/data/books/*' '!/src/data/eb1911/a/*' '/src/data/eb1911/a/*0.json' \
  '/src/data/books/pride-and-prejudice.json' '/src/data/books/frankenstein.json' '/src/data/books/dracula.json' \
  '/src/data/books/a-christmas-carol.json' '/src/data/books/treasure-island.json' '/src/data/books/the-time-machine.json' \
  '/src/data/books/peter-pan.json' '/src/data/books/heart-of-darkness.json' '/src/data/books/hamlet.json' \
  '/src/data/books/romeo-and-juliet.json' '/src/data/books/the-call-of-cthulhu.json' '/src/data/books/a-modest-proposal.json' \
  '/src/data/books/alice-in-wonderland.json'
git checkout main
```

The books are the twelve `lib/small.js` names and the site's book this season (`src/assets/js/engine/site-book-season.js`), which changes every few months: if the build says that book is not in the library, add its file the same way. Git fetches a file's history only when a command needs it. In this checkout only the small build works; for a full build, `git sparse-checkout disable` brings every file back. `--filter=blob:limit=1m` alone saves only the history, since the checkout still downloads every current file.

## Seeing a build

`npm run serve` serves `_site` at http://127.0.0.1:8765/, the same on every system. `PORT=9000 npm run serve` moves it.

A local server shows the static site only. The Pages functions in `functions/` (short links, link previews and the Wikipedia articles) do not run there, so those addresses answer "not found". Cloudflare's local runtime can run them (`npx wrangler pages dev _site`) with no Cloudflare account; this project's own steps do not use it.

## Accounts on your machine

Accounts are optional, and most changes do not need them. To run them locally, follow "Local development" in `workers/api/README.md`: copy `.dev.vars.example` to `.dev.vars`, apply the migrations to a local database, start the service on port 8791, and build the site with `GT_ACCOUNTS=1 GT_API_ORIGIN=http://localhost:8791`. A sign-in link is shown on the page instead of mailed. The service's tests run with `cd workers/api && npm ci && npm test`.

## Names you might trip on

- `npm run audit` is this project's own check of page layouts at many widths, not npm's audit of packages. For that, use `npm audit`.
- A gate is a script in `scripts/check-*.mjs`. Each has an npm script of the same name: `scripts/check-voice.mjs` is `npm run voice`.
- `CLAUDE.md` is the standing brief for the maintainer's coding sessions. The rules in it apply to everyone; `CONTRIBUTING.md` gives them in short form.

## When a gate fails

Read its last lines: each failure says what was found and where. A gate is never weakened to make a change pass. If one seems wrong, say so in the pull request, and the maintainer decides.
