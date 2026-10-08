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

## Colour themes

Palettes adopted for the theme presets in `src/_data/themes.js` (M7a). Only the colour values were taken; the CSS, the token derivation and the contrast repair are this site's own. Every licence was read from the upstream repository on the date shown, not assumed. Rows without a source in `themes.js` are GuerillaType originals. MonkeyType's themes were not consulted (GPL-3.0).

| Palette | Source | Licence | Retrieved | Licence seen at |
|---|---|---|---|---|
| Catppuccin colour palette | https://github.com/catppuccin/catppuccin | MIT | 2026-10-06 | https://raw.githubusercontent.com/catppuccin/catppuccin/main/LICENSE |
| Dracula colour palette | https://github.com/dracula/dracula-theme | MIT | 2026-10-06 | https://raw.githubusercontent.com/dracula/dracula-theme/master/LICENSE |
| Nord colour palette | https://github.com/nordtheme/nord | MIT | 2026-10-06 | https://raw.githubusercontent.com/nordtheme/nord/develop/license (also https://api.github.com/repos/nordtheme/nord/license) |
| Gruvbox colour palette | https://github.com/morhetz/gruvbox | MIT/X11 (stated in README; repo has no LICENSE file) | 2026-10-06 | https://github.com/morhetz/gruvbox |
| Solarized colour palette | https://github.com/altercation/solarized | MIT | 2026-10-06 | https://raw.githubusercontent.com/altercation/solarized/master/LICENSE |
| Tokyo Night colour palette | https://github.com/folke/tokyonight.nvim | Apache-2.0 | 2026-10-06 | https://raw.githubusercontent.com/folke/tokyonight.nvim/main/LICENSE |
| Rose Pine colour palette | https://github.com/rose-pine/rose-pine-theme | MIT | 2026-10-06 | https://raw.githubusercontent.com/rose-pine/rose-pine-theme/main/LICENSE |
| One colour palette | https://github.com/atom/one-dark-syntax | MIT | 2026-10-06 | https://raw.githubusercontent.com/atom/one-dark-syntax/master/LICENSE.md |
| One colour palette | https://github.com/atom/one-light-syntax | MIT | 2026-10-06 | https://raw.githubusercontent.com/atom/one-light-syntax/master/LICENSE.md |
| GitHub colour palette | https://github.com/primer/github-vscode-theme | MIT | 2026-10-06 | https://raw.githubusercontent.com/primer/github-vscode-theme/main/LICENSE |
| Everforest colour palette | https://github.com/sainnhe/everforest | MIT | 2026-10-06 | https://raw.githubusercontent.com/sainnhe/everforest/master/LICENSE |
| Kanagawa colour palette | https://github.com/rebelot/kanagawa.nvim | MIT | 2026-10-06 | https://raw.githubusercontent.com/rebelot/kanagawa.nvim/master/LICENSE |
| Ayu colour palette | https://github.com/ayu-theme/ayu-colors | MIT | 2026-10-06 | https://raw.githubusercontent.com/ayu-theme/ayu-colors/master/license |
| Material colour palette | https://github.com/kaicataldo/material.vim | MIT | 2026-10-06 | https://raw.githubusercontent.com/kaicataldo/material.vim/main/LICENSE |
| Nightfox colour palette | https://github.com/EdenEast/nightfox.nvim | MIT | 2026-10-06 | https://raw.githubusercontent.com/EdenEast/nightfox.nvim/main/LICENSE |
| Oxocarbon colour palette | https://github.com/nyoom-engineering/oxocarbon.nvim | MIT | 2026-10-06 | https://raw.githubusercontent.com/nyoom-engineering/oxocarbon.nvim/main/LICENSE |
| Monokai colour palette | https://github.com/tanvirtin/monokai.nvim | MIT | 2026-10-06 | https://raw.githubusercontent.com/tanvirtin/monokai.nvim/master/LICENSE |
| Night Owl colour palette | https://github.com/sdras/night-owl-vscode-theme | MIT | 2026-10-06 | https://raw.githubusercontent.com/sdras/night-owl-vscode-theme/main/LICENSE.md |
| Poimandres colour palette | https://github.com/drcmda/poimandres-theme | MIT | 2026-10-06 | https://raw.githubusercontent.com/drcmda/poimandres-theme/main/LICENSE |
| Vesper colour palette | https://github.com/raunofreiberg/vesper | MIT | 2026-10-06 | https://raw.githubusercontent.com/raunofreiberg/vesper/main/LICENSE.md |
| Zenburn colour palette | https://github.com/tinted-theming/schemes | MIT | 2026-10-06 | https://raw.githubusercontent.com/tinted-theming/schemes/spec-0.11/LICENSE |
| Melange colour palette | https://github.com/savq/melange-nvim | MIT | 2026-10-06 | https://raw.githubusercontent.com/savq/melange-nvim/master/LICENSE |
| Flexoki colour palette | https://github.com/kepano/flexoki | MIT | 2026-10-06 | https://raw.githubusercontent.com/kepano/flexoki/main/LICENSE |
| Moonlight colour palette | https://github.com/atomiks/moonlight-vscode-theme | MIT | 2026-10-06 | https://raw.githubusercontent.com/atomiks/moonlight-vscode-theme/master/LICENSE |
| SynthWave colour palette | https://github.com/robb0wen/synthwave-vscode | MIT | 2026-10-06 | https://raw.githubusercontent.com/robb0wen/synthwave-vscode/master/LICENSE |
| Cobalt2 colour palette | https://github.com/wesbos/cobalt2-vscode | MIT | 2026-10-06 | https://raw.githubusercontent.com/wesbos/cobalt2-vscode/master/LICENSE |
| Horizon colour palette | https://github.com/jolaleye/horizon-theme-vscode | MIT | 2026-10-06 | https://raw.githubusercontent.com/jolaleye/horizon-theme-vscode/master/LICENSE |
| Andromeda colour palette | https://github.com/EliverLara/Andromeda | MIT | 2026-10-06 | https://raw.githubusercontent.com/EliverLara/Andromeda/master/LICENSE.md |
| Iceberg colour palette | https://github.com/cocopon/iceberg.vim | MIT | 2026-10-06 | https://raw.githubusercontent.com/cocopon/iceberg.vim/master/LICENSE.txt |

Every row was re-checked on 2026-10-08: each licence file was fetched and compared with the GitHub licence API, and none is copyleft or non-commercial. The MIT licence asks for its copyright notice to travel with the work, and the palettes ship inside `global.css`, so each project's copyright line, the MIT text and the full Apache-2.0 text (Tokyo Night; that project has no NOTICE file) are in `src/assets/vendor/licenses/colour-themes-LICENSES.txt`, published at `/assets/vendor/licenses/colour-themes-LICENSES.txt`, and the built `global.css` opens with a `/*!` comment pointing there (see `notice` in `src/_data/themes.js`). Gruvbox is the weakest row: its repository has no LICENSE file and no copyright line, only "MIT/X11" in the README and `"license": "MIT"` in package.json, so it is credited to its author, Pavel Pertsev (morhetz). The Zenburn values are the base16 scheme by elnawe in tinted-theming/schemes.

Typing fonts (Settings -> Typing font) are served by Bunny Fonts (https://fonts.bunny.net) under their own licences, recorded per family in `src/assets/js/engine/typing-fonts.js`: SIL Open Font License 1.1 for all but Ubuntu Mono and Ubuntu Sans Mono (Ubuntu Font Licence 1.0). Verified against the google/fonts repository METADATA.pb files on 2026-10-07. Iosevka remains self-hosted (see `src/assets/fonts/README.md`). Keystroke sounds are synthesised in `src/assets/js/engine/sounds.js`; there are no audio files.

## Keyboard layouts

The layout registry (`src/assets/js/engine/layout-registry.js`) records which character each physical key produces on 31 layouts. Key positions are facts; they were written out by hand from public descriptions (the layout authors' own pages, Wikipedia, the XKB documentation). No layout data file from another project was copied, and nothing was taken from MonkeyType.

## Rules for adding more

- Never copy data or code from GPL or AGPL projects. MonkeyType is GPL-3.0: its language, theme, layout and funbox files are off limits.
- Record the source and licence of every new word list, keyboard layout, theme palette, sound pack, or font here when it lands.
- Keep MPL-2.0 files unmodified and file-by-file, with their notices.
