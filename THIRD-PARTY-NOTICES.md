# Third-party notices

GuerillaType is proprietary (see `src/license.md`). The components below are
used under their own licences. None of them is copyleft in a way that reaches
the rest of this code: the MPL-2.0 files are shipped unmodified, file by file,
with their licence text alongside, and the LGPL dependency is build-time only.

## Shipped to browsers

| Component | Licence | Where |
|---|---|---|
| satori 0.33.4 | MPL-2.0 | `src/assets/vendor/satori/` (unmodified); notice in `src/assets/vendor/licenses/` |
| harfbuzzjs (`hb.wasm`) and 15 other packages in that bundle | MIT / ISC / Apache-2.0 | same bundle and notice file |
| d3 v7 | ISC | esm.sh at runtime, stats page only |
| tippy.js v6 | MIT | esm.sh at runtime |
| fflate 0.8.2 | MIT | esm.sh at runtime, custom-text import |
| pdfjs-dist 4.5.136 | Apache-2.0 | esm.sh at runtime, PDF import |
| instant.page | MIT | CDN |
| EB Garamond, Inter, JetBrains Mono, Iosevka, and the typing fonts via Bunny Fonts | OFL-1.1 | `src/assets/fonts/licenses/` |
| Umami tracking script | MIT (hosted service) | cloud.umami.is |

## Build-time only (never distributed)

| Component | Licence |
|---|---|
| @11ty/eleventy, eleventy-img, eleventy-plugin-rss, eleventy-plugin-tinyhtml | MIT |
| lightningcss | MPL-2.0 |
| @resvg/resvg-wasm | MPL-2.0 |
| sharp / libvips (via eleventy-img) | Apache-2.0 / LGPL-3.0 |
| esbuild, playwright, rimraf, luxon, yoga-wasm-web | MIT |
| wrangler, vitest, @cloudflare/vitest-pool-workers, @cloudflare/workers-types, typescript (`workers/api`) | MIT / Apache-2.0 |

## Content

- Books: Project Gutenberg plain text, US public domain. Gutenberg boilerplate is stripped before shipping (`scripts/ingest-books.mjs`).
- Quotes, idioms, parables, poems: public domain, or marked as paraphrase where wording can't be verified. `scripts/remove-non-pd-poems.mjs` enforces the poem cutoff.
- Word lists: the `en-*` frequency lists are derived from public n-gram counts; the code lists are original token lists.
- The Scrabble list carries a trademark note on its page.

## Rules for adding more

- Never copy data or code from GPL or AGPL projects. MonkeyType is GPL-3.0: its language, theme, layout and funbox files are off limits.
- Record the source and licence of every new word list, keyboard layout, theme palette, sound pack, or font here when it lands.
- Keep MPL-2.0 files unmodified and file-by-file, with their notices.
