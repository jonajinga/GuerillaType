# Source map

One line for each folder. For how the parts fit together, read `architecture.md` first. A folder holds many files, so use `ls` and a search rather than expecting a list here.

## The top of the repository

- `src/`: the site. Pages, data, layouts, scripts, styles and pictures.
- `workers/api/`: the account service, a Cloudflare Worker in TypeScript, with its migrations (`migrations/`), seeds (`seeds/`) and tests (`test/`).
- `functions/`: Cloudflare Pages functions for a few addresses (`src/_routes.json` lists them).
- `lib/`: plain modules the build, the gates, the functions and the Worker share, such as the word-list registry, the link-preview cards (`lib/og/`), and the Wikipedia relay (`lib/wikipedia/`).
- `scripts/`: the gates (`check-*.mjs`), the scripts that bring in texts and build word lists, and the build's own steps. `scripts/lib/` holds what they share.
- `art/`: the mascot, avatars, keyboards, ranks and other drawings, with their standard (`art/STANDARD.md`). Not served as it stands.
- `design/brand/`: prototypes of the mascot and the avatars.
- `plans/`: the plans for larger efforts (`plans/README.md`).
- `notes/`: the working record (`notes/README.md`).
- `docs/`: these pages, for people new to the code.
- `eleventy.config.js`: the build.
- `TODO.md`, `IDEAS.md`, `CHANGELOG.md`: decided work, ideas, and release notes. `src/changelog/` holds the public What's new entries.
- `README.md`, `CONTRIBUTING.md`, `CODE_OF_CONDUCT.md`, `GOVERNANCE.md`, `SECURITY.md`, `LICENSE`, `LICENSES.md`, `THIRD-PARTY-NOTICES.md`, `CLAUDE.md`: the project's front matter, its rules, and credit for what it uses from others.

## Under `src/`

- `src/*.njk`, `src/*.md`: one file for each page or family of pages (`library.njk`, `settings.njk`, `stats.njk`). A name that ends `-data.njk` writes a JSON file for the browser.
- `src/_data/`: data Eleventy hands to every template. `site.js` holds the site's address and switches. Others list modes, lessons, drills, themes, word lists, layouts and the texts' metadata.
- `src/_includes/layouts/`: the page layouts. `partials/` holds the parts of pages. Settings, the typing test's shell and the guide are each a file made of parts, in `partials/settings/`, `partials/practice/` and `partials/guide/`.
- `src/data/`: the reading data and word lists as JSON: `books/`, `words/`, `songs/`, `speeches/`, `eb1911/`, `dictionary/`, `quotes.json`, `poetry.json` and more. See `data.md`.
- `src/content/`: the plain-text sources the importers read: `books/`, `speeches/`, `songs/`, `stories/` and the rest.
- `src/practice/`: the pages of the games and races.
- `src/changelog/`: the What's new entries, one file for each release.
- `src/assets/css/`: styles. `global.css` pulls in `partials/` (tokens, base, layout, components, and one file for each page).
- `src/assets/js/`: the browser code, below.
- `src/assets/img/`, `fonts/`, `sounds/`, `audio/`, `guide/`: pictures, fonts, key sounds, background sound and the guide's screenshots, copied as they are.
- `src/assets/vendor/`: third-party libraries the browser needs, each with its license.
- `src/sw.njk`: the service worker. `src/_redirects`, `_headers`, `_routes.json`: Cloudflare's files for redirects, headers and function routes.

## Under `src/assets/js/`

- `engine/`: the typing engine and everything about a run: input, scoring, the recorder, ranks, achievements, texts and settings logic. See `engine.md`.
- `pages/`: the script of each page (`practice-boot.js` runs the typing test).
- `storage.js`, `profiles.js`: the browser's local storage and the profile model.
- `sync/`, `auth/`, `net/`: account sync, sign-in, and the calls to the account service.
- `share/`: the keystroke log's bytes (`codec.js`), replays, run links and share cards.
- `viz/`, `stats/`: the live keyboard and the Stats page's charts.
- `sequences/`, `puzzles/`, `games/`: the endless runs, the puzzle modes, and the games.
- `reader/`, `highlights/`, `wikipedia/`, `eb1911/`, `songs/`, `rhymes/`, `shorts/`: reading, highlights, and each text kind's loader.
- `quarters/`, `pets/`, `keyboards/`, `shop-art/`, `panels/`: Your quarters, the pets, the keyboard builder, the Supply Depot's drawings and the panels that host them.
- `social/`, `lb/`, `live/`, `votes/`, `board/`, `messages/`, `help/`, `desk/`: friends and duels, boards, live races, the Assembly's voting, messages, the guide's help panel and the owner's desk.
- `util/`: small shared helpers. `a11y/`, `fx/`, `tour/`: speech, effects and the tour.
- `workers/`: browser Web Workers.
