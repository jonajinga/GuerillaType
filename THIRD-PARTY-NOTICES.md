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

## Word lists

The non-English frequency lists in `src/data/words/` are derived from the Tatoeba sentence corpus (https://tatoeba.org). Its download page states: "These files are released under CC BY 2.0 FR." (https://tatoeba.org/en/downloads, read 2026-10-06; licence text at https://creativecommons.org/licenses/by/2.0/fr/).

Attribution: sentences by the contributors of Tatoeba, https://tatoeba.org, CC BY 2.0 FR. The lists are a derived work: `scripts/build-lang-lists.mjs` tokenises the sentences, then counts and filters the words. No sentence is reproduced. The same facts per language are in `src/_data/languages.js`.

| Language | Lists | Source (Tatoeba weekly export of 2026-10-03) | Licence | Retrieved |
|---|---|---|---|---|
| Spanish | `es-1k`, `es-5k` | https://downloads.tatoeba.org/exports/per_language/spa/spa_sentences.tsv.bz2 | CC BY 2.0 FR | 2026-10-06 |
| Portuguese | `pt-1k`, `pt-5k` | https://downloads.tatoeba.org/exports/per_language/por/por_sentences.tsv.bz2 | CC BY 2.0 FR | 2026-10-06 |
| French | `fr-1k`, `fr-5k` | https://downloads.tatoeba.org/exports/per_language/fra/fra_sentences.tsv.bz2 | CC BY 2.0 FR | 2026-10-06 |
| German | `de-1k`, `de-5k` | https://downloads.tatoeba.org/exports/per_language/deu/deu_sentences.tsv.bz2 | CC BY 2.0 FR | 2026-10-06 |
| Italian | `it-1k`, `it-5k` | https://downloads.tatoeba.org/exports/per_language/ita/ita_sentences.tsv.bz2 | CC BY 2.0 FR | 2026-10-06 |
| Dutch | `nl-1k`, `nl-5k` | https://downloads.tatoeba.org/exports/per_language/nld/nld_sentences.tsv.bz2 | CC BY 2.0 FR | 2026-10-06 |
| Polish | `pl-1k`, `pl-5k` | https://downloads.tatoeba.org/exports/per_language/pol/pol_sentences.tsv.bz2 | CC BY 2.0 FR | 2026-10-06 |
| Swedish | `sv-1k` | https://downloads.tatoeba.org/exports/per_language/swe/swe_sentences.tsv.bz2 | CC BY 2.0 FR | 2026-10-06 |
| Danish | `da-1k` | https://downloads.tatoeba.org/exports/per_language/dan/dan_sentences.tsv.bz2 | CC BY 2.0 FR | 2026-10-06 |
| Norwegian Bokmal | `no-1k` | https://downloads.tatoeba.org/exports/per_language/nob/nob_sentences.tsv.bz2 | CC BY 2.0 FR | 2026-10-06 |
| Finnish | `fi-1k`, `fi-5k` | https://downloads.tatoeba.org/exports/per_language/fin/fin_sentences.tsv.bz2 | CC BY 2.0 FR | 2026-10-06 |
| Czech | `cs-1k`, `cs-5k` | https://downloads.tatoeba.org/exports/per_language/ces/ces_sentences.tsv.bz2 | CC BY 2.0 FR | 2026-10-06 |
| Hungarian | `hu-1k`, `hu-5k` | https://downloads.tatoeba.org/exports/per_language/hun/hun_sentences.tsv.bz2 | CC BY 2.0 FR | 2026-10-06 |
| Romanian | `ro-1k` | https://downloads.tatoeba.org/exports/per_language/ron/ron_sentences.tsv.bz2 | CC BY 2.0 FR | 2026-10-06 |
| Turkish | `tr-1k`, `tr-5k` | https://downloads.tatoeba.org/exports/per_language/tur/tur_sentences.tsv.bz2 | CC BY 2.0 FR | 2026-10-06 |
| Indonesian | `id-1k` | https://downloads.tatoeba.org/exports/per_language/ind/ind_sentences.tsv.bz2 | CC BY 2.0 FR | 2026-10-06 |
| Tagalog | `tl-1k`, `tl-5k` | https://downloads.tatoeba.org/exports/per_language/tgl/tgl_sentences.tsv.bz2 | CC BY 2.0 FR | 2026-10-06 |
| Vietnamese | `vi-1k` | https://downloads.tatoeba.org/exports/per_language/vie/vie_sentences.tsv.bz2 | CC BY 2.0 FR | 2026-10-06 |
| Russian | `ru-1k`, `ru-5k` | https://downloads.tatoeba.org/exports/per_language/rus/rus_sentences.tsv.bz2 | CC BY 2.0 FR | 2026-10-06 |
| Ukrainian | `uk-1k`, `uk-5k` | https://downloads.tatoeba.org/exports/per_language/ukr/ukr_sentences.tsv.bz2 | CC BY 2.0 FR | 2026-10-06 |

## Keyboard layouts

The layout registry (`src/assets/js/engine/layout-registry.js`) records which character each physical key produces on 31 layouts. Key positions are facts; they were written out by hand from public descriptions (the layout authors' own pages, Wikipedia, the XKB documentation). No layout data file from another project was copied, and nothing was taken from MonkeyType.

## Rules for adding more

- Never copy data or code from GPL or AGPL projects. MonkeyType is GPL-3.0: its language, theme, layout and funbox files are off limits.
- Record the source and licence of every new word list, keyboard layout, theme palette, sound pack, or font here when it lands.
- Keep MPL-2.0 files unmodified and file-by-file, with their notices.
