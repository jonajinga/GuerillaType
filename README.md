# GuerillaType

GuerillaType is a free, all-in-one typing site for people who want to learn, compete, play, or simply enjoy typing. It runs at [guerillatype.com](https://guerillatype.com).

- **Practice:** timed and word tests, quotes, and whole public-domain books, stories, poems, speeches, songs and parables to type.
- **Learn:** structured lessons, drills, challenges, and adaptive practice that works on your weakest keys, on many keyboard layouts.
- **Compete:** ranked boards, a season rating, weekly leagues, duels, and live races with replays.
- **Play:** typing games, short modes such as Morse code and riddles, and a shop of keyboards and looks paid for with coins earned by typing.
- **Make it yours:** themes, fonts, sounds and a great many settings.

Everything works in the browser without an account, and what you type stays on your device. An account is optional and locks nothing: it adds sync between devices, the boards, a public page, and racing with others.

Everything the project made is in the public domain: the code, the words, the name GuerillaType, the gorilla and every picture drawn for the site. Anyone may help build it. See [Contributing](#contributing).

## How it is built

The site is static. [Eleventy 3](https://www.11ty.dev/) builds the pages from `src/`, the typing engine and every page script are plain ES modules in `src/assets/js/`, and the output goes to `_site/`. Cloudflare Pages builds and deploys `main` on every push. The optional accounts live in `workers/api/` (a Cloudflare Worker with a D1 database) and `functions/` (Pages functions). The live site is built with accounts on (`GT_ACCOUNTS=1`), and every page also works with them off.

## Run it

You need Node.js 22 and npm (`.nvmrc` names the version). Your first change, start to finish: [docs/start.md](docs/start.md).

```sh
npm ci
npm run dev          # the Eleventy dev server, with live reload
GT_SMALL=1 npm run dev   # the same, with a sample of the books: much faster
```

## Build it

```sh
npm run build                  # everything, link-preview images included
OG_SKIP=1 npm run build        # skips the link-preview images: faster
GT_ACCOUNTS=1 npm run build    # the build with accounts switched on
```

Every sentence on the site has to be true in both builds, with accounts on and off.

The books' text, the 1911 encyclopedia, the dictionary and the cover pictures are large, so the live site serves them from a data host of their own, `https://data.guerillatype.com`, rather than with its pages. Every other build, yours and every gate's, writes them into `_site/` and serves them from there, so nothing you run needs the data host. The maintainer uploads them after a change is merged; if a change touches `src/data/books/`, `src/data/eb1911/`, `src/data/dictionary/` or a cover, say so in the pull request.

## Test it

The tests are gates: `scripts/check-*.mjs`, each with an npm script of the same name (`scripts/check-course.mjs` is `npm run course`). Some run in Node alone. Most open the built site in Playwright's Chromium, so install it once:

```sh
npx playwright install chromium
```

Then build, serve the build, and point a gate at it:

```sh
OG_SKIP=1 npm run build
npm run serve                  # at http://127.0.0.1:8765, in a second terminal
BASE_URL=http://127.0.0.1:8765 npm run course
```

Several gates run their Node half and skip the browser half when `BASE_URL` is not set. `npm run release-check -- --changed` builds both versions and runs only the gates that read the files you changed; `npm run release-check -- --help` lists the rest.

A few you will meet often:

- `npm run voice`: the site's words follow the writing guide (`plans/copy.md`).
- `npm run public-clean`: the repository names no person and no business, and does not talk about money. The terms are in `scripts/lib/public-clean-terms.json`, the names among them as hashes; a hit prints the file, the line and the words found.
- `npm run changelog`: every release has its What's new entry.
- `npm run upgrade`: a browser that used the live site keeps working on this build.

A few gates need the open internet (the optional typing fonts, the analytics script). They fail in a sandbox with no network and pass on a normal machine.

The account service has its own tests: `cd workers/api && npm ci && npm test`. See [workers/api/README.md](workers/api/README.md).

## Where things are

- `src/`: pages, templates and data. `src/_data/` holds the site's own lessons, drills and settings; `src/data/` and `src/content/` hold the public-domain texts and the word lists.
- `src/assets/js/`: the typing engine (`engine/`), the page scripts (`pages/`) and the rest of the browser code.
- `src/assets/css/`: the styles.
- `scripts/`: the gates, and the scripts that build word lists, books and images.
- `workers/api/` and `functions/`: the optional account service.
- `art/`: the mascot, the avatars, the keyboards and the other drawings, with their standard (`art/STANDARD.md`).
- `docs/`: how the project fits together, for newcomers: [start](docs/start.md), [architecture](docs/architecture.md), [source map](docs/source-map.md), [gates](docs/gates.md) and [rules](docs/rules.md).
- `plans/`, `notes/`, `TODO.md`, `IDEAS.md`, `CHANGELOG.md`: plans, research notes, decided work, ideas and release notes.

## Contributing

Issues and pull requests are welcome. Start with [CONTRIBUTING.md](CONTRIBUTING.md), and keep to the [code of conduct](CODE_OF_CONDUCT.md). To report a security problem, see [SECURITY.md](SECURITY.md).

The site is built by AI coding sessions under the maintainer's direction, and the history shows it. You may use such tools too; you answer for every line you send. How decisions are made is in [GOVERNANCE.md](GOVERNANCE.md).

## License

Everything GuerillaType made is dedicated to the public domain under [CC0 1.0 Universal](https://creativecommons.org/publicdomain/zero/1.0/) (see [LICENSE](LICENSE)): the code, the site's own words, the name GuerillaType, the gorilla mascot, the avatars, the keyboards and every other picture drawn for the site. You may copy, change and use any of it for any purpose, without asking and without giving credit.

The word lists, recordings, fonts and libraries that came from others keep their own licenses, listed in [THIRD-PARTY-NOTICES.md](THIRD-PARTY-NOTICES.md) and on the site's [license page](https://guerillatype.com/license/). [LICENSES.md](LICENSES.md) says which folders hold them, and what the dedication means for the name and for patents. The books, poems and other texts to type are in the public domain already.
