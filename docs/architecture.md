# Architecture

GuerillaType is a static site with an optional account service beside it. Most of the code runs in the visitor's browser. This page says what the parts are and what talks to what. `source-map.md` says where each part lives.

```text
  git push to main
        |
        +--------------------------+--------------------------+
        |                          |
        v                          v
  Cloudflare Pages            Cloudflare Worker
  runs Eleventy               workers/api (D1, R2,
  (src/ -> _site/)            Durable Objects, cron)
        |                          ^
        v                          |
  +-----------+  static files  +---+--------------------+
  |  _site/   |--------------->|  the visitor's browser |
  +-----------+                |  ES modules, no bundler |
  +-----------+  /r /s /u ...  |                        |
  | functions/|<-------------->|  localStorage (tt:*)   |
  +-----------+                |  IndexedDB             |
                               |  service worker cache  |
                               +------------------------+
                                  | cookie, fetch to
                                  | api.guerillatype.com
                                  v
                               account service (optional)
```

## The static site

- `src/` holds the pages (`*.njk` and `*.md`), `src/_data/` the data they read, `src/_includes/` the layouts and partials, and `src/assets/` the scripts, styles, fonts and pictures.
- Eleventy 3 builds `src/` into `_site/`. `eleventy.config.js` sets the folders, the filters, the collections and the passthrough copies. Scripts in `src/assets/js/` are copied as they are, with no bundler.
- Many pages are made from data: one page for each book, quote, word list and so on, from a template and a data file.
- Build switches are environment variables. `GT_ACCOUNTS=1` builds the pages that need the account service. Without it the site has no account markup and loads no account code. `GT_SMALL=1` builds from a sample of the reading data (`lib/small.js`). `OG_SKIP=1` skips the link-preview cards.
- Cloudflare Pages runs Eleventy itself (`npx @11ty/eleventy`) on every push to `main`. It never runs `npm run build`. A step that must run after the build therefore goes in an `eleventy.after` hook in `eleventy.config.js` (`notes/working-method.md`, "How Cloudflare builds the site"). The hooks run, in order: the guide's index (`scripts/guide-index.mjs`), the search index for agents, the Markdown copies and the IndexNow list (`scripts/agent-search-index.mjs`, `markdown-copies.mjs`, `indexnow-pages.mjs`), the link-preview cards (`scripts/gen-og-images.mjs`), the stamp that adds `?v=<build>` to every import in the scripts, and the minifier (`scripts/minify-js.mjs`).

## The browser

- The typing engine, the pages' scripts and all of a person's data live here. `engine.md` follows a keystroke through it.
- `localStorage` holds profiles, settings, stats and bests under keys that start `tt:` (`src/assets/js/storage.js`, `profiles.js`). A person's data is theirs: nothing leaves the device unless they turn on an account.
- IndexedDB holds the larger things: your texts (`tt-texts`, and the older `tt-custom`), replays (`tt-replays`), highlights, Wikipedia articles you opened, and your own font and picture. Search the code for `indexedDB.open` for each one.
- The service worker (`src/sw.njk`, served as `/sw.js`, registered by `src/assets/js/pwa.js`) keeps a shell cache and a runtime cache named for the build. It fetches HTML from the network first and falls back to the cache when offline. It serves scripts, styles and fonts from the cache, since each address carries the build's `?v=`. It leaves cross-origin requests, Wikipedia and the live count alone, and it handles push messages.

## Pages functions

`functions/` holds a few small Cloudflare Pages functions. `src/_routes.json` lists the only paths they run for; every other address is served straight from `_site/`. They do small jobs within about 10 ms of CPU a request:

- `r/` (shared run previews), `s/` (short links, kept in a KV namespace), `u/`, `p/`, `f/` and `d/` (a public profile, a progress link, a friend invite and an open duel: each serves a static shell and fills in its preview);
- `wikipedia-api/` (Wikipedia, asked on a visitor's behalf), `api/online.js` (people online), `.well-known/search.js` (the site's search for agents), and `texts/add/shared` (the share target for your texts);
- `og/` always answers 404; the link-preview cards are built as files.

`scripts/check-share-page.mjs` refuses an import in `functions/` outside a short allowlist, so a function stays small.

## The account service

`workers/api/` is a Cloudflare Worker (TypeScript) at `api.guerillatype.com`. It holds sign-in, sync, public profiles, leaderboards, social features, live races and more, in a D1 database, an R2 bucket for synced profile bytes, and three Durable Objects (chat and live races). A cron trigger runs an hourly sweep. Its limits and switches are variables in `workers/api/wrangler.jsonc`. Routes are in `docs/accounts-api.md` and `workers/api/README.md`.

It shares some browser modules with the site, by relative import, so both sides agree on a rule. `engine.md` names them.

Cloudflare builds and deploys the Worker, and applies its D1 migrations, on every push to `main`, as it does the site. Nothing is deployed by hand (`notes/working-method.md`).

## What talks to what

- The browser asks Pages for files and for the few function paths above.
- With accounts on, the browser calls the account service directly, with a cookie, and syncs profile bytes through it. Without accounts it makes no such calls, apart from messages and the public reads that need no sign-in.
- The service worker sits between the page and the network for same-origin requests.
- `functions/poem/` answers `/poem/<poet>/<title>/`: it takes the poem out of one shared file on the data host and writes it, its title and its canonical address into the page. The answer is kept in the cache for a day.
- `functions/u/` asks the account service for a public profile, with no cookie, and puts the answer in the page's head. The service answers signed-in requests only for the site's own address.
- The site loads its analytics script from a third party. Gates stub it (`scripts/lib/gate-browser.mjs`).
