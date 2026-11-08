# GuerillaType

GuerillaType is a free typing tutor: timed and word tests, 500 lessons, drills and challenges, typing games, and whole public-domain books, poems, parables and quotes to type. It runs at [guerillatype.com](https://guerillatype.com). Everything works in the browser without an account, and what you type stays on your device.

The site is static. [Eleventy 3](https://www.11ty.dev/) builds the pages from `src/`, the typing engine and every page script are plain ES modules in `src/assets/js/`, and the output goes to `_site/`. Cloudflare Pages builds and deploys `main` on every push. Optional accounts (sync between devices, leaderboards, public profiles) live in `workers/api/` (a Cloudflare Worker) and `functions/` (Pages functions). They stay switched off on the live site until they launch, and nothing on the site depends on them.

## Run it

You need Node.js 22 and npm.

```sh
npm install
npm run dev          # the Eleventy dev server, with live reload
```

## Build it

```sh
npm run build                  # everything, link-preview images included
OG_SKIP=1 npm run build        # skips the 3,600 link-preview images: much faster
GT_ACCOUNTS=1 npm run build    # the build with accounts switched on
```

Every sentence on the site has to be true in both builds, with accounts on and off.

## Test it

The tests are gates: `scripts/check-*.mjs`, each with an npm script of the same name (`scripts/check-course.mjs` is `npm run course`). Some run in Node alone. Most open the built site in Playwright's Chromium, so install it once:

```sh
npx playwright install chromium
```

Then build, serve the build, and point a gate at it:

```sh
OG_SKIP=1 npm run build
python3 -m http.server 8765 -d _site
BASE_URL=http://127.0.0.1:8765 npm run course
```

Several gates run their Node half and skip the browser half when `BASE_URL` is not set.

A few you will meet often:

- `npm run voice`: the site's words follow the writing guide (`plans/copy.md`).
- `npm run public-clean`: the repository names no person, no business and no other typing site, and does not talk about money. The terms are in `scripts/lib/public-clean-terms.json`.
- `npm run upgrade`: a browser that used the live site keeps working on this build. Run it before anything goes to `main`.
- `npm run release-check`: every gate, both builds, as fast as the machine allows (`npm run release-check -- --help`). `--changed` runs only the gates for the files you changed.

A few gates need the open internet (the optional typing fonts from fonts.bunny.net, the analytics script). They fail in a sandbox with no network and pass on a normal machine.

The account service has its own tests: `cd workers/api && npm install && npm test`. See `workers/api/README.md`.

## Where things are

- `src/`: pages, templates and data. `src/_data/` holds the site's own lessons, drills and settings; `src/data/` holds the third-party texts and word lists.
- `src/assets/js/`: the typing engine (`engine/`), the page scripts (`pages/`) and the rest of the browser code.
- `scripts/`: the gates, and the scripts that build word lists, books and images.
- `workers/api/` and `functions/`: the optional account service.
- `plans/`, `notes/`, `TODO.md`, `IDEAS.md`, `PARITY.md`, `CHANGELOG.md`: the project's plans, research notes, decided work and release notes.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md). Everyone taking part follows the [code of conduct](CODE_OF_CONDUCT.md). To report a security problem, see [SECURITY.md](SECURITY.md).

## License

GuerillaType's own code, and the words the site wrote itself, are dedicated to the public domain under [CC0 1.0 Universal](https://creativecommons.org/publicdomain/zero/1.0/) (see `LICENSE`). You may copy, change and use them for any purpose, without asking.

The dedication covers only what the project made. The word lists, books, recordings, pictures, fonts and libraries that came from others keep their own licenses, listed in [THIRD-PARTY-NOTICES.md](THIRD-PARTY-NOTICES.md) and on the site's [license page](https://guerillatype.com/license/). The code of conduct is the Contributor Covenant, under CC BY 4.0.
