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
| d3 7.9.0 | ISC | `src/assets/vendor/d3-7.9.0/`, bundled by `scripts/vendor-libs.mjs`; stats and the race game |
| tippy.js 6.3.7 with @popperjs/core 2 | MIT | `src/assets/vendor/tippy-6.3.7/` (LICENSE and LICENSE-popper); tooltips |
| fflate 0.8.2 | MIT | `src/assets/vendor/fflate-0.8.2/`; EPUB import |
| pdfjs-dist 4.5.136 | Apache-2.0 | `src/assets/vendor/pdfjs-4.5.136/` (unmodified); PDF import |
| EB Garamond, Inter, JetBrains Mono and Iosevka (self-hosted since 2026-10-31), and the other typing fonts via Bunny Fonts | OFL-1.1 | `src/assets/fonts/licenses/` |
| Umami tracking script | MIT (hosted service) | cloud.umami.is |
| Recorded key sounds: four sets cut from OpenGameArt recordings | CC0 1.0 (three), CC BY 3.0 (one) | `src/assets/sounds/`; see "Recorded key sounds" below |
| Background pictures: 62 works from the Cleveland Museum of Art (CC0) and the Metropolitan Museum of Art (Open Access, public domain) | CC0 / public domain | `src/assets/img/backgrounds/`; see "Background pictures" below |
| Lucide icons 1.57.0 (lucide-static; some derived from Feather, MIT) | ISC | `src/assets/img/icons/`, each file with its licence line, and drawn inline by the `inlineSvg` shortcode; the race game's car and ghost are inlined in `race-boot.js`. Full licence text, Feather's included, in `src/assets/vendor/licenses/lucide-LICENSE.txt`. Owner's decision of 2026-10-15: icons are Lucide only. Added 2026-10-15; earlier interface icons drawn by hand after Feather and Lucide were never credited, and the icon plan replaces them with this set. |

## Build-time only (never distributed)

| Component | Licence |
|---|---|
| @11ty/eleventy, eleventy-img, eleventy-plugin-tinyhtml | MIT |
| lightningcss | MPL-2.0 |
| @resvg/resvg-wasm | MPL-2.0 |
| sharp / libvips (via eleventy-img) | Apache-2.0 / LGPL-3.0 |
| esbuild, playwright, rimraf, luxon, yoga-wasm-web | MIT |
| wrangler, vitest, @cloudflare/vitest-pool-workers, @cloudflare/workers-types, typescript (`workers/api`) | MIT / Apache-2.0 |

## Content

- Books: Project Gutenberg plain text, US public domain. Gutenberg boilerplate is stripped before shipping (`scripts/ingest-books.mjs`).
- Quotes, idioms, parables, poems: public domain, or marked as paraphrase where wording can't be verified. `scripts/remove-non-pd-poems.mjs` enforces the poem cutoff.
- Word lists: the frequency lists are derived from Tatoeba (CC BY 2.0 FR), wordfreq and FrequencyWords (CC BY-SA 4.0), recorded under "Word lists" below; the code lists are original token lists. Until 2026-11-02 the English 5k to 50k came from Peter Norvig's `count_1w.txt`, a subset of the Google Web Trillion Word Corpus, whose LDC licence forbids redistribution; they were replaced that day (notes/wordlist-sources.md).
- `en-advanced` (advanced vocabulary) was picked by hand and has been in the repository since its first commit (2026-05-09); there is no record of what it was picked from. The audit of 2026-11-02 found every word in the public-domain ENABLE list and all but three ("deflagrate", "perorate", "puissant", all real words) in the en_US Hunspell dictionary. The countries and capitals follow the United Nations' list of members and observer states (2026-11-02).
- The Scrabble list carries a trademark note on its page.

## Word lists

The non-English frequency lists in `src/data/words/` are derived from the Tatoeba sentence corpus (https://tatoeba.org). Its download page states: "These files are released under CC BY 2.0 FR." (https://tatoeba.org/en/downloads, read 2026-10-06; licence text at https://creativecommons.org/licenses/by/2.0/fr/).

Attribution: sentences by the contributors of Tatoeba, https://tatoeba.org, CC BY 2.0 FR. The lists are a derived work: `scripts/build-lang-lists.mjs` tokenises the sentences, then counts and filters the words. No sentence is reproduced. The same facts per language are in `src/_data/languages.js`.

Licence review of 2026-10-06, from Tatoeba's own pages:

- Downloads page (https://tatoeba.org/en/downloads): "These files are released under CC BY 2.0 FR." and "A part of our sentences are also available under CC0 1.0." The per-language sentence exports used here are the CC BY files; the CC0 subset is a separate download and is not what the build reads, so the whole derivation is treated as CC BY 2.0 FR.
- Terms of use (https://tatoeba.org/en/terms_of_use): "Tatoeba's technical infrastructure uses the default Creative Commons Attribution 2.0 France license (CC-BY 2.0 FR) for the use of textual sentences." "The BY mention implies a single restriction on the use, reuse, modification and distribution of the sentence: a condition of attribution." "We are not generally opposed to using our content for commercial purposes. However, this choice depends primarily on contributors. Certain phrases, in particular audio, may be contributed with a non-marketing condition" (audio only; no text sentence is used here). "For example, in the case of a CC-BY license, it is your responsibility to quote the author of the sentence."
- Licensing FAQ (https://en.wiki.tatoeba.org/articles/show/faq), "How do I give proper attribution?": "Basically you just need to write somewhere that some/all of your sentences are from Tatoeba, with a link to https://tatoeba.org, and mention that Tatoeba's data is released under CC-BY 2.0 FR."
- The deed (https://creativecommons.org/licenses/by/2.0/fr/) permits reproduction, distribution, adaptation and commercial use on the condition of attribution: credit the authors, name the licence and link it, and say that the work was changed.

Conclusion: a word-frequency list derived from the exports is an adaptation CC BY 2.0 FR allows, in a closed-source, commercial product too; the only obligation is attribution that a visitor of the public site can see, since this repository is private. The site gives it on every language list page (`src/wordlist-detail.njk`: authors, link to tatoeba.org, the export file, a link to the deed, and the statement that the words were counted, filtered and ranked) and above the "Other languages" group on `/wordlists/`, on `/license/` under Third-party assets, in `/humans.txt`, and as one line under the typing surface on `/practice/` whenever the run's words come from one of these lists (`src/_includes/partials/practice/typing-shell.njk`, shown by `syncListCredit` in `practice-boot.js`), because the practice page is where most people use the lists. The deed links are `rel="noopener"`, not `rel="license"`: the licence covers Tatoeba's sentences, not GuerillaType's pages. `scripts/check-word-lists.mjs` checks the licence page and the practice line.

| Language | Lists | Source (Tatoeba weekly export of 2026-10-03) | Licence | Retrieved |
|---|---|---|---|---|
| Spanish | `es-1k`, `es-5k` | https://downloads.tatoeba.org/exports/per_language/spa/spa_sentences.tsv.bz2 | CC BY 2.0 FR | 2026-10-06 |
| French | `fr-1k`, `fr-5k` | https://downloads.tatoeba.org/exports/per_language/fra/fra_sentences.tsv.bz2 | CC BY 2.0 FR | 2026-10-06 |
| Swedish | `sv-1k` | https://downloads.tatoeba.org/exports/per_language/swe/swe_sentences.tsv.bz2 | CC BY 2.0 FR | 2026-10-06 |
| Danish | `da-1k` | https://downloads.tatoeba.org/exports/per_language/dan/dan_sentences.tsv.bz2 | CC BY 2.0 FR | 2026-10-06 |
| Norwegian Bokmal | none since 2026-11-02 (the export votes names out of `no-1k`, ranked by wordfreq) | https://downloads.tatoeba.org/exports/per_language/nob/nob_sentences.tsv.bz2 | CC BY 2.0 FR | 2026-10-06 |
| Finnish | `fi-1k`, `fi-5k` | https://downloads.tatoeba.org/exports/per_language/fin/fin_sentences.tsv.bz2 | CC BY 2.0 FR | 2026-10-06 |
| Czech | `cs-1k` (`cs-5k` is ranked by wordfreq since 2026-11-02) | https://downloads.tatoeba.org/exports/per_language/ces/ces_sentences.tsv.bz2 | CC BY 2.0 FR | 2026-10-06 |
| Hungarian | `hu-1k`, `hu-5k` | https://downloads.tatoeba.org/exports/per_language/hun/hun_sentences.tsv.bz2 | CC BY 2.0 FR | 2026-10-06 |
| Indonesian | `id-1k` | https://downloads.tatoeba.org/exports/per_language/ind/ind_sentences.tsv.bz2 | CC BY 2.0 FR | 2026-10-06 |
| Tagalog | `tl-1k`, `tl-5k` | https://downloads.tatoeba.org/exports/per_language/tgl/tgl_sentences.tsv.bz2 | CC BY 2.0 FR | 2026-10-06 |
| Russian | `ru-1k`, `ru-5k` | https://downloads.tatoeba.org/exports/per_language/rus/rus_sentences.tsv.bz2 | CC BY 2.0 FR | 2026-10-06 |

Added on 2026-11-01 (plans/parity.md, section 3), counted from the Tatoeba weekly export of 2026-10-31 by the same build. The download page still read "These files are released under CC BY 2.0 FR." when it was checked that day.

| Language | Lists | Source (Tatoeba weekly export of 2026-10-31) | Licence | Retrieved |
|---|---|---|---|---|
| Latvian | none since 2026-11-02 (the export votes names out of `lv-1k`, ranked by wordfreq) | https://downloads.tatoeba.org/exports/per_language/lvs/lvs_sentences.tsv.bz2 | CC BY 2.0 FR | 2026-11-01 |
| Estonian | none since 2026-11-02 (the export votes names out of `et-1k`, ranked by FrequencyWords) | https://downloads.tatoeba.org/exports/per_language/est/est_sentences.tsv.bz2 | CC BY 2.0 FR | 2026-11-01 |
| Slovak | `sk-1k` | https://downloads.tatoeba.org/exports/per_language/slk/slk_sentences.tsv.bz2 | CC BY 2.0 FR | 2026-11-01 |
| Croatian | none since 2026-11-02 (the export votes names out of `hr-1k`, ranked by FrequencyWords) | https://downloads.tatoeba.org/exports/per_language/hrv/hrv_sentences.tsv.bz2 | CC BY 2.0 FR | 2026-11-01 |
| Catalan | none since 2026-11-02 (the export votes names out of `ca-1k`, ranked by wordfreq) | https://downloads.tatoeba.org/exports/per_language/cat/cat_sentences.tsv.bz2 | CC BY 2.0 FR | 2026-11-01 |
| Galician | none since 2026-11-02 (the export votes names out of `gl-1k`, ranked by FrequencyWords) | https://downloads.tatoeba.org/exports/per_language/glg/glg_sentences.tsv.bz2 | CC BY 2.0 FR | 2026-11-01 |
| Basque | none since 2026-11-02 (the export votes names out of `eu-1k`, ranked by FrequencyWords) | https://downloads.tatoeba.org/exports/per_language/eus/eus_sentences.tsv.bz2 | CC BY 2.0 FR | 2026-11-01 |
| Occitan | `oc-1k` | https://downloads.tatoeba.org/exports/per_language/oci/oci_sentences.tsv.bz2 | CC BY 2.0 FR | 2026-11-01 |
| Icelandic | none since 2026-11-02 (the export votes names out of `is-1k`, ranked by wordfreq) | https://downloads.tatoeba.org/exports/per_language/isl/isl_sentences.tsv.bz2 | CC BY 2.0 FR | 2026-11-01 |
| Norwegian Nynorsk | `nn-1k` | https://downloads.tatoeba.org/exports/per_language/nno/nno_sentences.tsv.bz2 | CC BY 2.0 FR | 2026-11-01 |
| Azerbaijani | `az-1k` | https://downloads.tatoeba.org/exports/per_language/aze/aze_sentences.tsv.bz2 | CC BY 2.0 FR | 2026-11-01 |
| Malay | none since 2026-11-02 (the export votes names out of `ms-1k`, ranked by wordfreq) | https://downloads.tatoeba.org/exports/per_language/zsm/zsm_sentences.tsv.bz2 | CC BY 2.0 FR | 2026-11-01 |
| Swahili | `sw-1k` | https://downloads.tatoeba.org/exports/per_language/swh/swh_sentences.tsv.bz2 | CC BY 2.0 FR | 2026-11-01 |
| Esperanto | `eo-1k`, `eo-5k` | https://downloads.tatoeba.org/exports/per_language/epo/epo_sentences.tsv.bz2 | CC BY 2.0 FR | 2026-11-01 |
| Latin | `la-1k`, `la-5k` | https://downloads.tatoeba.org/exports/per_language/lat/lat_sentences.tsv.bz2 | CC BY 2.0 FR | 2026-11-01 |
| Bulgarian | `bg-1k` | https://downloads.tatoeba.org/exports/per_language/bul/bul_sentences.tsv.bz2 | CC BY 2.0 FR | 2026-11-01 |
| Serbian | `sr-1k` | https://downloads.tatoeba.org/exports/per_language/srp/srp_sentences.tsv.bz2 | CC BY 2.0 FR | 2026-11-01 |
| Macedonian | `mk-1k` (`mk-5k` is ranked by wordfreq since 2026-11-02) | https://downloads.tatoeba.org/exports/per_language/mkd/mkd_sentences.tsv.bz2 | CC BY 2.0 FR | 2026-11-01 |
| Belarusian | `be-1k` | https://downloads.tatoeba.org/exports/per_language/bel/bel_sentences.tsv.bz2 | CC BY 2.0 FR | 2026-11-01 |
| Greek | `el-1k` | https://downloads.tatoeba.org/exports/per_language/ell/ell_sentences.tsv.bz2 | CC BY 2.0 FR | 2026-11-01 |

Rebuilt on 2026-11-02 from the Tatoeba weekly export of 2026-10-31 by the same build, to take out words the word-list audit found wrong: spellings the 1996 German reform replaced, Romanian "in" for "în", a Vietnamese typo, misspellings in Polish, Ukrainian, Dutch, Lithuanian and Turkish, and English halves in Italian (notes/wordlist-sources.md). The download page still read "These files are released under CC BY 2.0 FR." that day.

| Language | Lists | Source (Tatoeba weekly export of 2026-10-31) | Licence | Retrieved |
|---|---|---|---|---|
| Portuguese | `pt-1k`, `pt-5k` | https://downloads.tatoeba.org/exports/per_language/por/por_sentences.tsv.bz2 | CC BY 2.0 FR | 2026-11-02 |
| German | `de-1k`, `de-5k` | https://downloads.tatoeba.org/exports/per_language/deu/deu_sentences.tsv.bz2 | CC BY 2.0 FR | 2026-11-02 |
| Italian | `it-1k`, `it-5k` | https://downloads.tatoeba.org/exports/per_language/ita/ita_sentences.tsv.bz2 | CC BY 2.0 FR | 2026-11-02 |
| Dutch | `nl-1k`, `nl-5k` | https://downloads.tatoeba.org/exports/per_language/nld/nld_sentences.tsv.bz2 | CC BY 2.0 FR | 2026-11-02 |
| Polish | `pl-1k`, `pl-5k` | https://downloads.tatoeba.org/exports/per_language/pol/pol_sentences.tsv.bz2 | CC BY 2.0 FR | 2026-11-02 |
| Romanian | `ro-1k` | https://downloads.tatoeba.org/exports/per_language/ron/ron_sentences.tsv.bz2 | CC BY 2.0 FR | 2026-11-02 |
| Turkish | `tr-1k`, `tr-5k` | https://downloads.tatoeba.org/exports/per_language/tur/tur_sentences.tsv.bz2 | CC BY 2.0 FR | 2026-11-02 |
| Vietnamese | `vi-1k` | https://downloads.tatoeba.org/exports/per_language/vie/vie_sentences.tsv.bz2 | CC BY 2.0 FR | 2026-11-02 |
| Lithuanian | `lt-1k`, `lt-5k` | https://downloads.tatoeba.org/exports/per_language/lit/lit_sentences.tsv.bz2 | CC BY 2.0 FR | 2026-11-02 |
| Ukrainian | `uk-1k`, `uk-5k` | https://downloads.tatoeba.org/exports/per_language/ukr/ukr_sentences.tsv.bz2 | CC BY 2.0 FR | 2026-11-02 |

### English (rebuilt 2026-11-02)

The English lists are made by the same build as the other languages (`scripts/build-lang-lists.mjs`, the ENGLISH entry), and keep only words the en_US Hunspell dictionary accepts in lower case (dictionary-en 4.0.0, from SCOWL, MIT and BSD licences; used as a filter at build time, not shipped).

| Lists | Source | Licence | Retrieved |
|---|---|---|---|
| `en-1k`, `en-5k`, `en-10k` | Tatoeba weekly export of 2026-10-31: https://downloads.tatoeba.org/exports/per_language/eng/eng_sentences.tsv.bz2 | CC BY 2.0 FR | 2026-11-02 |
| `en-20k`, `en-50k` | wordfreq 3.1.1, language "en": https://github.com/rspeer/wordfreq | CC BY-SA 4.0 | 2026-11-02 |

### ShareAlike sources (allowed for word data since 2026-11-02)

The owner allowed CC BY-SA word data, with credit, on 2026-11-02. NonCommercial, NoDerivatives and GPL-family licences stay refused, and the rule is for word data only, never code. A list made from a CC BY-SA source is a changed work under CC BY-SA 4.0 itself: its JSON file in `src/data/words/` (published at `/data/words/<id>.json`) carries the licence, the deed, the source and its authors beside the words (`lib/word-sources.js`, `listFile`), its page and `/license/` credit the source, and no other list or code is made from it. `scripts/check-word-lists.mjs` (section C3) checks the files.

- **wordfreq** 3.1.1 by Robyn Speer (https://github.com/rspeer/wordfreq). Its README, "License": "it includes data files that may be redistributed under a Creative Commons Attribution-ShareAlike 4.0 license". It asks that the SUBTLEX authors (Marc Brysbaert et al.) be credited and that it remain clear SUBTLEX is freely available data, that Google Books Ngram be acknowledged with a link to http://books.google.com/ngrams, and says the OpenSubtitles data "may be used with attribution to OpenSubtitles". The list pages and `/license/` say all of that. Read through Python at build time (`WORDFREQ_PYTHON`).
- **FrequencyWords** by Hermit Dave (https://github.com/hermitdave/FrequencyWords), pinned to commit 525f9b560de45753a5ea01069454e72e9aa541c6. Its README: "MIT License for code. CC-by-sa-4.0 for content." The counts come from the OPUS OpenSubtitles 2018 corpus, from OpenSubtitles.org, which is credited too.
- **Wikipedia**, "Commonly misspelled English words" (https://en.wikipedia.org/wiki/Commonly_misspelled_English_words), CC BY-SA 4.0: most of the words in `misspellings` are in it (108 of 142 when checked on 2026-11-02). The list is credited to Wikipedia's contributors and shared under CC BY-SA 4.0.

| Language | List | Source | Licence | Retrieved |
|---|---|---|---|---|
| Norwegian Bokmål | `no-1k` | wordfreq 3.1.1, language "nb": https://github.com/rspeer/wordfreq | CC BY-SA 4.0 | 2026-11-02 |
| Latvian | `lv-1k` | wordfreq 3.1.1, language "lv" (same URL) | CC BY-SA 4.0 | 2026-11-02 |
| Catalan | `ca-1k` | wordfreq 3.1.1, language "ca" (same URL) | CC BY-SA 4.0 | 2026-11-02 |
| Icelandic | `is-1k` | wordfreq 3.1.1, language "is" (same URL) | CC BY-SA 4.0 | 2026-11-02 |
| Malay | `ms-1k` | wordfreq 3.1.1, language "ms" (same URL) | CC BY-SA 4.0 | 2026-11-02 |
| Czech | `cs-5k` | wordfreq 3.1.1, language "cs" (same URL) | CC BY-SA 4.0 | 2026-11-02 |
| Macedonian | `mk-5k` | wordfreq 3.1.1, language "mk" (same URL) | CC BY-SA 4.0 | 2026-11-02 |
| Estonian | `et-1k` | https://github.com/hermitdave/FrequencyWords/blob/525f9b560de45753a5ea01069454e72e9aa541c6/content/2018/et/et_50k.txt | CC BY-SA 4.0 | 2026-11-02 |
| Croatian | `hr-1k` | https://github.com/hermitdave/FrequencyWords/blob/525f9b560de45753a5ea01069454e72e9aa541c6/content/2018/hr/hr_50k.txt | CC BY-SA 4.0 | 2026-11-02 |
| Basque | `eu-1k` | https://github.com/hermitdave/FrequencyWords/blob/525f9b560de45753a5ea01069454e72e9aa541c6/content/2018/eu/eu_50k.txt | CC BY-SA 4.0 | 2026-11-02 |
| Galician | `gl-1k` | https://github.com/hermitdave/FrequencyWords/blob/525f9b560de45753a5ea01069454e72e9aa541c6/content/2018/gl/gl_50k.txt | CC BY-SA 4.0 | 2026-11-02 |
| English | `misspellings` | https://en.wikipedia.org/wiki/Commonly_misspelled_English_words | CC BY-SA 4.0 | 2026-11-02 |

These languages' Tatoeba exports, listed above, are still read: Tatoeba's capitals vote the names out of the published lists.

### Lists held back (2026-11-02)

`nn-1k`, `az-1k`, `sw-1k`, `be-1k`, `la-5k` and `tl-5k` have no source that passes the bar in notes/wordlist-sources.md: Tatoeba is too small for them, wordfreq and FrequencyWords do not cover Nynorsk, Azerbaijani, Swahili, Belarusian or Latin, and wordfreq's Filipino is too mixed with English. Their files stay in `src/data/words/` (from Tatoeba, as recorded above) but are not published or offered on the site.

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

Every row was re-checked on 2026-10-08: each licence file was fetched and compared with the GitHub licence API, and none is copyleft or non-commercial. The MIT licence asks for its copyright notice to travel with the work. Since 1 November 2026 each palette ships in a file of its own, `/assets/css/themes/<id>.css` (before that, all of them were inside `global.css`), so each project's copyright line, the MIT text and the full Apache-2.0 text (Tokyo Night; that project has no NOTICE file) are in `src/assets/vendor/licenses/colour-themes-LICENSES.txt`, published at `/assets/vendor/licenses/colour-themes-LICENSES.txt`, and every third-party theme's file opens with a `/*!` comment pointing there (see `notice` in `src/_data/themes.js`). Gruvbox is the weakest row: its repository has no LICENSE file and no copyright line, only "MIT/X11" in the README and `"license": "MIT"` in package.json, so it is credited to its author, Pavel Pertsev (morhetz). Re-read on 2026-10-15 and unchanged. The author has declared MIT twice, in the README and in package.json, and the palette is credited, so it stays; if the author ever adds a LICENSE file with different terms, this row is the one to revisit. The Zenburn values are the base16 scheme by elnawe in tinted-theming/schemes.

EB Garamond, Inter and JetBrains Mono have been served from this site since 2026-10-31 (`src/assets/fonts/site/`, copied from Bunny Fonts by `scripts/fetch-site-fonts.mjs`, all subsets, WOFF2), under the SIL Open Font License 1.1, whose texts are in `src/assets/fonts/licenses/`. The other typing fonts (Settings -> Typing font) are served by Bunny Fonts (https://fonts.bunny.net), only once somebody picks one, under their own licences, recorded per family in `src/assets/js/engine/typing-fonts.js`: SIL Open Font License 1.1 for all but Ubuntu Mono and Ubuntu Sans Mono (Ubuntu Font Licence 1.0). Verified against the google/fonts repository METADATA.pb files on 2026-10-07. Iosevka remains self-hosted (see `src/assets/fonts/README.md`). Most keystroke sounds are synthesised in `src/assets/js/engine/sounds.js`, with no audio file; the recorded sets are listed under "Recorded key sounds" below.

## Keyboard layouts

The layout registry (`src/assets/js/engine/layout-registry.js`) records which character each physical key produces on 31 layouts (32 selectable entries with the numpad, which has no registry row). Key positions are facts; they were written out by hand from public descriptions (the layout authors' own pages, Wikipedia, the XKB documentation). No layout data file from another project was copied, and nothing was taken from MonkeyType.

### Verified against

Every entry was compared key by key (base and Shift layers, the ISO extra key, dead keys) on 2026-10-06. "xkb" is the xkeyboard-config 2.45 release (`symbols/` files; MIT/X11-style licence, https://www.x.org/releases/individual/data/xkeyboard-config/xkeyboard-config-2.45.tar.xz). "Microsoft KBDxx" is Microsoft's own Windows layout table, read as KLC source from https://kbdlayout.info/KBDxx/download/klc (the pages Microsoft's "Windows keyboard layouts" reference links to). Reading was for verification only; no file was copied into this repository.

| Layout | Sources | Result |
|---|---|---|
| qwerty | xkb us(basic); Microsoft KBDUS | verified |
| qwerty-uk | xkb gb(basic); Microsoft KBDUK | verified |
| polish | xkb pl(basic); Microsoft KBDPL1 | verified (Windows dead tilde on Shift+` noted, not modelled) |
| azerty | xkb fr(basic); Microsoft KBDFR | fixed: Shift+² is ~ (xkb; Windows has nothing), was ³ |
| qwertz | xkb de(basic); Microsoft KBDGR | verified |
| spanish | xkb es(basic); Microsoft KBDSP | verified |
| italian | xkb it(basic); Microsoft KBDIT | verified |
| abnt2 | xkb br(basic); Microsoft KBDBR | verified (IntlRo included) |
| nordic | xkb se(basic), fi(basic); Microsoft KBDSW, KBDFI | verified (Swedish and Finnish identical in both layers) |
| danish | xkb dk(basic); Microsoft KBDDA | verified |
| norwegian | xkb no(basic); Microsoft KBDNO | verified |
| czech | xkb cz(basic); Microsoft KBDCZ | fixed: ° (Shift+;) added to the dead keys |
| hungarian | xkb hu(basic); Microsoft KBDHU | verified |
| turkish-q | xkb tr(basic); Microsoft KBDTUQ | fixed: ^ (Shift+3) is a dead key on Windows; xkb has it plain |
| russian | xkb ru(basic); Microsoft KBDRU | verified; 102-key extra key (\ and /, Windows) added for emulation |
| ukrainian | xkb ua(basic), ua(winkeys); Microsoft KBDUR1 (Enhanced), KBDUR | verified as a documented mix: xkb key for key, Shift+' = ₴ and the 102-key ґ key from Windows Enhanced |
| dvorak | xkb us(dvorak); Microsoft KBDDV | verified |
| dvorak-l | xkb us(dvorak-l); Microsoft KBDUSL | verified |
| dvorak-r | xkb us(dvorak-r); Microsoft KBDUSR | verified |
| dvorak-prog | xkb us(dvp) | verified |
| colemak | xkb us(colemak) | verified |
| colemak-dh | xkb us(colemak_dh), us(colemak_dh_iso) | verified; renamed "Colemak-DH (ANSI)" because it is the ANSI arrangement |
| workman | xkb us(workman) | verified; terms below |
| norman | xkb us(norman) | verified |
| halmak | author's repository screenshot, https://github.com/MadRabbit/halmak (screenshot.png; MIT) | verified |
| engram | author's README, https://github.com/binarybottle/engram (Engram v2.0 row) | verified |
| graphite | author's README, https://github.com/rdavison/graphite-layout (MIT) | verified, punctuation included |
| canary | author's README, https://github.com/Apsu/Canary (MIT; row-stagger variant) | verified |
| gallium | author's diagram, https://github.com/GalileoBlues/Gallium (Images/Gallium_Rowstag.svg) | fixed: was the column-stagger arrangement (j y o u / p h a e i / k f); now Rowstag (j f o u / y h a e i / k p) |
| sturdy | author's page https://oxey.dev/sturdy/index.html as archived by the Wayback Machine in 2024 (the live page returned 404 on the day); re-checked 2026-10-17 against the live page, now at https://oxey.dev/layouts/sturdy/index.html (source: https://github.com/O-X-E-Y/layouts, `sturdy/index.html`) | verified |
| semimak | author's post https://semilin.github.io/blog/semimak and its image https://semilin.dev/static/semimak.avif | verified |
| numpad | geometry only (`NUMPAD_KEYS` in layouts.js), no registry row | not applicable |

Workman's terms (https://github.com/workman-layout/Workman, LICENSE, read 2026-10-08): the layout is public and free to implement without permission or fees; attribution is requested, with the suggested wording "The Workman Keyboard Layout created by OJ Bucao. https://workmanlayout.org"; the name "Workman" is reserved for the unmodified alphabetic arrangement. The registry's arrangement is the unmodified one, so the name stands. The credit is given in that wording under the layout picker in Settings (`credit` on the registry entry, printed by `src/settings.njk`) and in `/humans.txt`. The terms of the other alternative layouts were read on 2026-10-15, from each author's own repository where one exists. Norman (https://github.com/deekayen/norman, LICENSE) and Colemak-DH (https://github.com/ColemakMods/mod-dh, LICENSE) are dedicated to the public domain under CC0 1.0, which asks for nothing. Engram (https://github.com/binarybottle/engram), Gallium (https://github.com/GalileoBlues/Gallium) and Semimak (https://github.com/semilin/semimak, and the post's source in https://github.com/semilin/semilin.github.io, src/blog/semimak.org) state no licence and ask for no credit anywhere in the repository or the post. Colemak and Sturdy could not be read that day (colemak.com and oxey.dev did not resolve from the machine doing the check) and were read on 2026-10-17:

- Colemak (https://colemak.com/License, page last edited 16 February 2022, read 2026-10-17): "The keyboard layout and the implementations are available under the public domain." They may be used for any purpose and built into proprietary works; "Attribution is strongly encouraged, but not required." The home page says the same ("Free software released under the public domain"); the FAQ says nothing more about licensing or the name. Nothing is required of this site. The credit is encouraged, not asked for in set wording; adding one under the layout picker, as Workman has, is the owner's choice.
- Sturdy (https://oxey.dev/layouts/sturdy/index.html, read 2026-10-17; the old address https://oxey.dev/sturdy/index.html returns 404 and the site's home page holds only the words "Oxey's layouts."): the page describes the layout and gives its analyser figures, and says nothing about a licence, copyright, terms or credit. Its source repository (https://github.com/O-X-E-Y/layouts, which serves oxey.dev, and https://github.com/O-X-E-Y/o-x-e-y.github.io) has no LICENSE file. The author's analyser (https://github.com/O-X-E-Y/oxeylyzer) is Apache-2.0, which covers that software and not the layout. Nothing is asked of this site, and nothing forbids using the arrangement; key positions are facts, and no file of the author's is copied. The registry's letters match the live page key for key (v m l c p x f o u j / s t r d y . n a e i / z k q g w b h ' ; ,).

Neither requires a public credit. Key positions are facts rather than copied files in every case.

Not verifiable from the named sources: nothing. The eleventh home-row key and the number row of Sturdy, Semimak and Gallium are not shown by their authors (their diagrams stop at 3x10 letters); those caps keep the US QWERTY characters, a choice of this registry rather than something the authors specify.

## Recorded key sounds

Four recorded sets in Settings -> Sound theme (the "Recorded" group), added 2026-11-01 (plans/parity.md, section 10). Each set is one MP3 in `src/assets/sounds/`, fetched only when a profile has that set chosen (`loadSoundSet` in `src/assets/js/engine/sounds.js`). All four sources are on OpenGameArt; each licence was read on the work's own page on 2026-11-01, from the licence block the site prints beside the files. freesound.org refused requests from the machine doing the work that day, so nothing was taken from it.

| Set (file) | Source page | Author | Licence | Checked |
|---|---|---|---|---|
| Mechanical keyboard (`mechanical-1.mp3`) | https://opengameart.org/content/mechanical-keyboard-sound ("Mechanical keyboard sound", posted 2016-05-25; "My mechanical code keyboard recorded.") | bluszcz | CC BY 3.0 (https://creativecommons.org/licenses/by/3.0/) | 2026-11-01 |
| Office keyboard (`office-1.mp3`) | https://opengameart.org/content/keyboard-soundpack-1-typing-and-single-keystrokes ("Keyboard Soundpack #1 [Typing and Single Keystrokes]", posted 2021-02-12; keyboard used: Cherry KC 1000; readme: "Free to use however you like.") | unicaegames | CC0 1.0 (https://creativecommons.org/publicdomain/zero/1.0/) | 2026-11-01 |
| Typewriter (`typewriter-1.mp3`) | https://opengameart.org/content/typewriter-sounds ("Typewriter sounds", posted 2025-09-06) | Cassie-OrbitGames | CC0 1.0 | 2026-11-01 |
| Laptop (`laptop-1.mp3`) | https://opengameart.org/content/typing-soundeffect ("typing soundeffect", posted 2026-05-23; "the sound of someone typing on a laptop") | johndekale | CC0 1.0 | 2026-11-01 |

What was changed, for all four: single keystrokes were cut out of the recordings (each starts 2 ms before its first loud sample and is at most 160 ms long, ending 6 ms before the next keystroke, with a 2 ms fade in and a 30 ms fade out), made the same loudness, laid 0.3 s apart in one mono file and encoded as MP3 at 80 kbps. No other sound was added. The cuts, as file and start time in seconds:

- Mechanical keyboard: `keyboard01.ogg` at 0.007, 0.178 and 0.446; `keyboard02.ogg` at 0.036, 0.325 and 0.820.
- Office keyboard: from the pack's `Single Keys` folder, `keypress-001.wav` at 0.033, `-004` at 0.009, `-006` at 0.005, `-007` at 0.001, `-013` at 0.010, `-017` at 0.004, `-019` at 0.024 and `-030` at 0.017.
- Typewriter: `typewriter2.wav` at 0.077, `typewriter3.wav` at 0.121, `typewriter4.wav` at 0.066, `typewriter5.wav` at 0.198 and 0.446, `typewriter6.wav` at 0.039, `typewriter8.wav` at 0.045 and 0.284.
- Laptop: `typing.ogg` at 0.965, 1.501, 2.236, 3.069, 3.400, 3.619, 3.876 and 4.894.

CC0 asks for nothing; the three CC0 sets are credited anyway. CC BY 3.0 asks for the author, the title, a link to the work and to the licence, and a note that the work was changed, given in a way that suits the medium. The site gives all five under the picker in Settings whenever that set is chosen (`pref-soundTheme-credit`, filled by `settings-boot.js` from the `credit` field of the set in `sounds.js`: "Recorded by bluszcz (Mechanical keyboard sound on OpenGameArt), CC BY 3.0. Cut into single keys for this site.") and on `/license/` under Third-party assets. `scripts/check-sounds-backgrounds.mjs` checks that every recorded file is listed here and credited on `/license/`.

## Background pictures

The pictures in Settings -> Look -> Background (plans/parity.md, section 10): ten added on 2026-11-01, and 52 more on the same day at the owner's request for dozens more, 62 in all. Each is a public-domain work from one of two museums that release their images of such works without restriction. Each item's status was read from the museum's own API on 2026-11-01, and an item whose status could not be confirmed there was not used. The site uses no museum's mark or name beyond naming it as the source, and changes the images (below), which both museums allow.

**The Cleveland Museum of Art** (34 pictures). Its open access page (https://www.clevelandart.org/open-access, read 2026-11-01) says: "High-resolution images and data related to the CMA's collection are made available under a Creative Commons Zero (CC0) designation", that they "can be used in any application ... all without fees or restriction", and "Works designated as Creative Commons (CC0) do not require attribution or citation." Its fine print: citing the museum "does not imply endorsement by the CMA, nor does it grant permission to use the CMA's trademarks". For each picture the museum's API (https://openaccess-api.clevelandart.org/api/artworks/<accession>) gave `share_license_status: "CC0"` and no copyright line; for the first ten the artwork's own page was also read and shows the same status and the museum's Public Domain mark. The image is the museum's own print file (https://openaccess-cdn.clevelandart.org/<accession>/<accession>_print.jpg).

**The Metropolitan Museum of Art** (28 pictures). The Met's Collection API documentation (https://metmuseum.github.io/, read 2026-11-01) says the API "gives access to all of The Met's Open Access data and to corresponding high resolution images (JPEG format) that are in the public domain", and describes the field `isPublicDomain`: 'When "true" indicates an artwork in the Public Domain'. The Met's Open Access repository (https://github.com/metmuseum/openaccess, README read 2026-11-01) says artworks covered by the policy carry the Creative Commons Zero (CC0) icon on the Met's site and points to its Open Access page for images; it asks users not to use the Met's trademarks or imply its endorsement. The Met's own Open Access and image pages (https://www.metmuseum.org/policies/image-resources) answered every request from the machine doing the work with HTTP 429 that day, so their wording was not read; the press release of 2017 and the image-resources page, as reported in search results, describe the images of public-domain works as free for any use under CC0. For each picture the API (https://collectionapi.metmuseum.org/public/collection/v1/objects/<objectID>) gave `isPublicDomain: true` and an empty `rightsAndReproduction`, and the image is the record's `primaryImage`, the Open Access original (its address is the `img` of the picture in `src/assets/js/engine/backgrounds.js`).

| Picture (the museum's title) | Kind | Files (`src/assets/img/backgrounds/`) | Artist, date | Museum page | Licence as recorded | Checked |
|---|---|---|---|---|---|---|
| Twilight in the Wilderness | Land and mountains | `twilight-1-*`, `thumbs/twilight-1.webp` | Frederic Edwin Church, 1860 | Cleveland: https://clevelandart.org/art/1965.233 | CC0 (CMA API `share_license_status: "CC0"`) | 2026-11-01 |
| Panoramic View of the Alps, Les Dents du Midi | Land and mountains | `alps-1-*`, `thumbs/alps-1.webp` | Gustave Courbet, 1877 | Cleveland: https://clevelandart.org/art/1964.420 | CC0 (CMA API `share_license_status: "CC0"`) | 2026-11-01 |
| View of Schroon Mountain, Essex County, New York, After a Storm | Land and mountains | `schroon-mountain-1-*`, `thumbs/schroon-mountain-1.webp` | Thomas Cole, 1838 | Cleveland: https://clevelandart.org/art/1917.1335 | CC0 (CMA API `share_license_status: "CC0"`) | 2026-11-01 |
| Canadian Rockies (Lake Louise) | Land and mountains | `lake-louise-1-*`, `thumbs/lake-louise-1.webp` | Albert Bierstadt, about 1889 | The Met: https://www.metmuseum.org/art/collection/search/10149 | Public domain (Met API `isPublicDomain: true`) | 2026-11-01 |
| Mont Sainte-Victoire | Land and mountains | `sainte-victoire-1-*`, `thumbs/sainte-victoire-1.webp` | Paul Cézanne, about 1902 to 1906 | The Met: https://www.metmuseum.org/art/collection/search/435878 | Public domain (Met API `isPublicDomain: true`) | 2026-11-01 |
| An October Day in the White Mountains | Land and mountains | `white-mountains-1-*`, `thumbs/white-mountains-1.webp` | John Frederick Kensett, 1854 | Cleveland: https://clevelandart.org/art/1967.5 | CC0 (CMA API `share_license_status: "CC0"`) | 2026-11-01 |
| Across the Campagna | Land and mountains | `campagna-1-*`, `thumbs/campagna-1.webp` | George Inness, 1872 | The Met: https://www.metmuseum.org/art/collection/search/11225 | Public domain (Met API `isPublicDomain: true`) | 2026-11-01 |
| Wheat Field with Cypresses | Land and mountains | `wheat-cypresses-1-*`, `thumbs/wheat-cypresses-1.webp` | Vincent van Gogh, 1889 | The Met: https://www.metmuseum.org/art/collection/search/436535 | Public domain (Met API `isPublicDomain: true`) | 2026-11-01 |
| The Old Road to the Sea | Land and mountains | `road-to-sea-1-*`, `thumbs/road-to-sea-1.webp` | William Merritt Chase, about 1893 | Cleveland: https://clevelandart.org/art/1938.333 | CC0 (CMA API `share_license_status: "CC0"`) | 2026-11-01 |
| Early Morning After a Storm at Sea | Sea, rivers and sky | `storm-at-sea-1-*`, `thumbs/storm-at-sea-1.webp` | Winslow Homer, 1900 to 1903 | Cleveland: https://clevelandart.org/art/1924.195 | CC0 (CMA API `share_license_status: "CC0"`) | 2026-11-01 |
| Cloud study | Sea, rivers and sky | `cloud-study-1-*`, `thumbs/cloud-study-1.webp` | John Constable, 1830 to 1835 | The Met: https://www.metmuseum.org/art/collection/search/727706 | Public domain (Met API `isPublicDomain: true`) | 2026-11-01 |
| Clouds | Sea, rivers and sky | `cole-clouds-1-*`, `thumbs/cole-clouds-1.webp` | Thomas Cole, about 1838 | The Met: https://www.metmuseum.org/art/collection/search/21693 | Public domain (Met API `isPublicDomain: true`) | 2026-11-01 |
| The Calm Sea | Sea, rivers and sky | `calm-sea-1-*`, `thumbs/calm-sea-1.webp` | Gustave Courbet, 1869 | The Met: https://www.metmuseum.org/art/collection/search/436005 | Public domain (Met API `isPublicDomain: true`) | 2026-11-01 |
| Marine: The Waterspout | Sea, rivers and sky | `waterspout-1-*`, `thumbs/waterspout-1.webp` | Gustave Courbet, 1870 | The Met: https://www.metmuseum.org/art/collection/search/436006 | Public domain (Met API `isPublicDomain: true`) | 2026-11-01 |
| Low Tide at Pourville, near Dieppe, 1882 | Sea, rivers and sky | `pourville-1-*`, `thumbs/pourville-1.webp` | Claude Monet, 1882 | Cleveland: https://clevelandart.org/art/1947.196 | CC0 (CMA API `share_license_status: "CC0"`) | 2026-11-01 |
| The Cliffs at Beg-ar-Fry, Saint-Jean-du-Doigt | Sea, rivers and sky | `beg-ar-fry-1-*`, `thumbs/beg-ar-fry-1.webp` | Maxime Maufra, 1895 | Cleveland: https://clevelandart.org/art/1966.382 | CC0 (CMA API `share_license_status: "CC0"`) | 2026-11-01 |
| Harbor of Boston, with the City in the Distance | Sea, rivers and sky | `boston-harbor-1-*`, `thumbs/boston-harbor-1.webp` | Fitz Henry Lane, about 1846 to 1847 | Cleveland: https://clevelandart.org/art/2004.35 | CC0 (CMA API `share_license_status: "CC0"`) | 2026-11-01 |
| The Large Plane Trees (Road Menders at Saint-Remy) | Woods, gardens and flowers | `plane-trees-1-*`, `thumbs/plane-trees-1.webp` | Vincent van Gogh, 1889 | Cleveland: https://clevelandart.org/art/1947.209 | CC0 (CMA API `share_license_status: "CC0"`) | 2026-11-01 |
| Fontainebleau: Oak Trees at Bas-Bréau | Woods, gardens and flowers | `fontainebleau-oaks-1-*`, `thumbs/fontainebleau-oaks-1.webp` | Camille Corot, 1832 or 1833 | The Met: https://www.metmuseum.org/art/collection/search/435970 | Public domain (Met API `isPublicDomain: true`) | 2026-11-01 |
| Haystacks, Morning, Eragny | Woods, gardens and flowers | `haystacks-1-*`, `thumbs/haystacks-1.webp` | Camille Pissarro, 1899 | The Met: https://www.metmuseum.org/art/collection/search/438738 | Public domain (Met API `isPublicDomain: true`) | 2026-11-01 |
| The Brook in the Woods | Woods, gardens and flowers | `brook-woods-1-*`, `thumbs/brook-woods-1.webp` | Worthington Whittredge, about 1885 to 1886 | The Met: https://www.metmuseum.org/art/collection/search/16875 | Public domain (Met API `isPublicDomain: true`) | 2026-11-01 |
| Low Waterfall in a Wooded Landscape with a Dead Beech Tree | Woods, gardens and flowers | `ruisdael-waterfall-1-*`, `thumbs/ruisdael-waterfall-1.webp` | Jacob van Ruisdael, about 1660 to 1670 | Cleveland: https://clevelandart.org/art/1967.63 | CC0 (CMA API `share_license_status: "CC0"`) | 2026-11-01 |
| The Brook | Woods, gardens and flowers | `cezanne-brook-1-*`, `thumbs/cezanne-brook-1.webp` | Paul Cézanne, about 1895 to 1900 | Cleveland: https://clevelandart.org/art/1958.20 | CC0 (CMA API `share_license_status: "CC0"`) | 2026-11-01 |
| Irises | Woods, gardens and flowers | `irises-1-*`, `thumbs/irises-1.webp` | Vincent van Gogh, 1890 | The Met: https://www.metmuseum.org/art/collection/search/436528 | Public domain (Met API `isPublicDomain: true`) | 2026-11-01 |
| Roses | Woods, gardens and flowers | `roses-1-*`, `thumbs/roses-1.webp` | Vincent van Gogh, 1890 | The Met: https://www.metmuseum.org/art/collection/search/436534 | Public domain (Met API `isPublicDomain: true`) | 2026-11-01 |
| Water Lilies | Woods, gardens and flowers | `de-kay-lilies-1-*`, `thumbs/de-kay-lilies-1.webp` | Helena de Kay, about 1870 to 1877 | The Met: https://www.metmuseum.org/art/collection/search/899646 | Public domain (Met API `isPublicDomain: true`) | 2026-11-01 |
| South Wind, Clear Sky, from Thirty-Six Views of Mount Fuji | Japanese prints and screens | `red-fuji-1-*`, `thumbs/red-fuji-1.webp` | Katsushika Hokusai, early 1830s | Cleveland: https://clevelandart.org/art/1930.189 | CC0 (CMA API `share_license_status: "CC0"`) | 2026-11-01 |
| Under the Wave off Kanagawa (Kanagawa oki nami ura), also known as The Great Wave, from the series Thirty-six Views of Mount Fuji (Fugaku sanjūrokkei) | Japanese prints and screens | `great-wave-1-*`, `thumbs/great-wave-1.webp` | Katsushika Hokusai, about 1830 to 1832 | The Met: https://www.metmuseum.org/art/collection/search/45434 | Public domain (Met API `isPublicDomain: true`) | 2026-11-01 |
| The Kiso Mountains in Snow | Japanese prints and screens | `kiso-snow-1-*`, `thumbs/kiso-snow-1.webp` | Utagawa Hiroshige, 1857 | The Met: https://www.metmuseum.org/art/collection/search/36545 | Public domain (Met API `isPublicDomain: true`) | 2026-11-01 |
| Rough Waves | Japanese prints and screens | `rough-waves-1-*`, `thumbs/rough-waves-1.webp` | Ogata Kōrin, about 1704 to 1709 | The Met: https://www.metmuseum.org/art/collection/search/44918 | Public domain (Met API `isPublicDomain: true`) | 2026-11-01 |
| Irises at Yatsuhashi (Eight Bridges) | Japanese prints and screens | `yatsuhashi-1-*`, `thumbs/yatsuhashi-1.webp` | Ogata Kōrin, after 1709 | The Met: https://www.metmuseum.org/art/collection/search/39664 | Public domain (Met API `isPublicDomain: true`) | 2026-11-01 |
| Ochanomizu in the Rain | Japanese prints and screens | `ochanomizu-rain-1-*`, `thumbs/ochanomizu-rain-1.webp` | Utagawa Kuniyoshi, mid-1800s | The Met: https://www.metmuseum.org/art/collection/search/51084 | Public domain (Met API `isPublicDomain: true`) | 2026-11-01 |
| Eight Views of Kanazawa at Night | Japanese prints and screens | `kanazawa-night-1-*`, `thumbs/kanazawa-night-1.webp` | Utagawa Hiroshige, 1857 | Cleveland: https://clevelandart.org/art/1924.967 | CC0 (CMA API `share_license_status: "CC0"`) | 2026-11-01 |
| Rain Below the Mountain (from the series Thirty-six Views of Mt. Fuji) | Japanese prints and screens | `rain-below-fuji-1-*`, `thumbs/rain-below-fuji-1.webp` | Katsushika Hokusai, early 1830s | Cleveland: https://clevelandart.org/art/1940.1002 | CC0 (CMA API `share_license_status: "CC0"`) | 2026-11-01 |
| The Botanical Magazine or Flower Garden Displayed: Umbel-Flowering Bulb-Bearing Orange-Lily | Plants and birds | `orange-lilies-1-*`, `thumbs/orange-lilies-1.webp` | Thomas Curtis, 1807 | Cleveland: https://clevelandart.org/art/1955.144 | CC0 (CMA API `share_license_status: "CC0"`) | 2026-11-01 |
| Pomona Britannica: No. 17 - Plums | Plants and birds | `plums-1-*`, `thumbs/plums-1.webp` | George Brookshaw, 1806 | Cleveland: https://clevelandart.org/art/1955.310 | CC0 (CMA API `share_license_status: "CC0"`) | 2026-11-01 |
| ‘Empress Josephine’ or Frankfort Rose (Rosa turbinata), from "Les Roses" by Claude-Antoine Thory | Plants and birds | `josephine-rose-1-*`, `thumbs/josephine-rose-1.webp` | Pierre-Joseph Redouté, 1817 to 1824 | The Met: https://www.metmuseum.org/art/collection/search/762055 | Public domain (Met API `isPublicDomain: true`) | 2026-11-01 |
| Star-glory Morning-glory | Plants and birds | `morning-glory-1-*`, `thumbs/morning-glory-1.webp` | Henri-Joseph Redouté, 1827 | Cleveland: https://clevelandart.org/art/1939.292 | CC0 (CMA API `share_license_status: "CC0"`) | 2026-11-01 |
| Spiraea aruncus (Tyrol) | Plants and birds | `atkins-spiraea-1-*`, `thumbs/atkins-spiraea-1.webp` | Anna Atkins, 1851 to 1854 | The Met: https://www.metmuseum.org/art/collection/search/285421 | Public domain (Met API `isPublicDomain: true`) | 2026-11-01 |
| Birds and Flowers | Plants and birds | `birds-flowers-screen-1-*`, `thumbs/birds-flowers-screen-1.webp` | Kano Mitsunobu, late 1500s | Cleveland: https://clevelandart.org/art/1948.128.2 | CC0 (CMA API `share_license_status: "CC0"`) | 2026-11-01 |
| Strawberry Thief | Patterns and textiles | `strawberry-thief-1-*`, `thumbs/strawberry-thief-1.webp` | William Morris, designed 1883, printed about 1936 | Cleveland: https://clevelandart.org/art/1937.696 | CC0 (CMA API `share_license_status: "CC0"`) | 2026-11-01 |
| Willow Bough | Patterns and textiles | `willow-bough-1-*`, `thumbs/willow-bough-1.webp` | William Morris, 1887 | The Met: https://www.metmuseum.org/art/collection/search/384022 | Public domain (Met API `isPublicDomain: true`) | 2026-11-01 |
| Kennet | Patterns and textiles | `kennet-1-*`, `thumbs/kennet-1.webp` | William Morris, designed 1883, printed about 1920 | Cleveland: https://clevelandart.org/art/1937.698 | CC0 (CMA API `share_license_status: "CC0"`) | 2026-11-01 |
| Violet and Columbine | Patterns and textiles | `violet-columbine-1-*`, `thumbs/violet-columbine-1.webp` | William Morris, 1883 | Cleveland: https://clevelandart.org/art/1953.329 | CC0 (CMA API `share_license_status: "CC0"`) | 2026-11-01 |
| Daisy | Patterns and textiles | `daisy-1-*`, `thumbs/daisy-1.webp` | William Morris, 1864 | The Met: https://www.metmuseum.org/art/collection/search/384017 | Public domain (Met API `isPublicDomain: true`) | 2026-11-01 |
| Woodblock Printed Chintz Fragment | Patterns and textiles | `chintz-1-*`, `thumbs/chintz-1.webp` | Bannister Hall, 1833 | Cleveland: https://clevelandart.org/art/1928.209 | CC0 (CMA API `share_license_status: "CC0"`) | 2026-11-01 |
| Brocade with Soaring Phoenixes among Clouds | Patterns and textiles | `phoenix-brocade-1-*`, `thumbs/phoenix-brocade-1.webp` | a weaver of the Jin dynasty, China, 1100s to 1200s | Cleveland: https://clevelandart.org/art/1994.292 | CC0 (CMA API `share_license_status: "CC0"`) | 2026-11-01 |
| Water-pattern textile | Patterns and textiles | `water-pattern-1-*`, `thumbs/water-pattern-1.webp` | Associated Artists, 1883 to 1900 | The Met: https://www.metmuseum.org/art/collection/search/14029 | Public domain (Met API `isPublicDomain: true`) | 2026-11-01 |
| Water Lilies (Agapanthus) | Color and light | `water-lilies-1-*`, `thumbs/water-lilies-1.webp` | Claude Monet, about 1915 to 1926 | Cleveland: https://clevelandart.org/art/1960.81 | CC0 (CMA API `share_license_status: "CC0"`) | 2026-11-01 |
| The Lake of Zug | Color and light | `lake-zug-1-*`, `thumbs/lake-zug-1.webp` | J. M. W. Turner, 1843 | The Met: https://www.metmuseum.org/art/collection/search/337499 | Public domain (Met API `isPublicDomain: true`) | 2026-11-01 |
| Corn Fields | Color and light | `corn-fields-1-*`, `thumbs/corn-fields-1.webp` | Félix Vallotton, 1900 | Cleveland: https://clevelandart.org/art/2020.115 | CC0 (CMA API `share_license_status: "CC0"`) | 2026-11-01 |
| Banks of the Oise at Dawn | Color and light | `oise-dawn-1-*`, `thumbs/oise-dawn-1.webp` | Louis Hayet, 1888 | Cleveland: https://clevelandart.org/art/2019.18 | CC0 (CMA API `share_license_status: "CC0"`) | 2026-11-01 |
| Vase of Flowers | Color and light | `redon-flowers-1-*`, `thumbs/redon-flowers-1.webp` | Odilon Redon, about 1905 | Cleveland: https://clevelandart.org/art/1935.233 | CC0 (CMA API `share_license_status: "CC0"`) | 2026-11-01 |
| Sunrise | Color and light | `inness-sunrise-1-*`, `thumbs/inness-sunrise-1.webp` | George Inness, 1887 | The Met: https://www.metmuseum.org/art/collection/search/11235 | Public domain (Met API `isPublicDomain: true`) | 2026-11-01 |
| The Burning of the Houses of Lords and Commons, 16 October 1834 | Cities and night | `parliament-fire-1-*`, `thumbs/parliament-fire-1.webp` | J. M. W. Turner, 1835 | Cleveland: https://clevelandart.org/art/1942.647 | CC0 (CMA API `share_license_status: "CC0"`) | 2026-11-01 |
| Mount Vesuvius at Midnight | Cities and night | `vesuvius-1-*`, `thumbs/vesuvius-1.webp` | Albert Bierstadt, 1868 | Cleveland: https://clevelandart.org/art/1949.541 | CC0 (CMA API `share_license_status: "CC0"`) | 2026-11-01 |
| The Island of San Michele, Venice | Cities and night | `san-michele-1-*`, `thumbs/san-michele-1.webp` | Francesco Guardi, 1770s | The Met: https://www.metmuseum.org/art/collection/search/438117 | Public domain (Met API `isPublicDomain: true`) | 2026-11-01 |
| View of Florence | Cities and night | `florence-1-*`, `thumbs/florence-1.webp` | Thomas Cole, 1837 | Cleveland: https://clevelandart.org/art/1961.39 | CC0 (CMA API `share_license_status: "CC0"`) | 2026-11-01 |
| The Seine at Bas-Meudon | Cities and night | `bas-meudon-1-*`, `thumbs/bas-meudon-1.webp` | Johan Barthold Jongkind, 1865 | Cleveland: https://clevelandart.org/art/1993.236 | CC0 (CMA API `share_license_status: "CC0"`) | 2026-11-01 |
| Nocturne (Nocturne: The Thames at Battersea) | Cities and night | `battersea-nocturne-1-*`, `thumbs/battersea-nocturne-1.webp` | James McNeill Whistler, 1878 | The Met: https://www.metmuseum.org/art/collection/search/337702 | Public domain (Met API `isPublicDomain: true`) | 2026-11-01 |
| Point Judith, Rhode Island | Cities and night | `point-judith-1-*`, `thumbs/point-judith-1.webp` | Martin Johnson Heade, 1867 to 1868 | Cleveland: https://clevelandart.org/art/1970.161 | CC0 (CMA API `share_license_status: "CC0"`) | 2026-11-01 |
| Sunset on the River Oise | Cities and night | `oise-sunset-1-*`, `thumbs/oise-sunset-1.webp` | Charles-François Daubigny, 1866 | Cleveland: https://clevelandart.org/art/1964.289 | CC0 (CMA API `share_license_status: "CC0"`) | 2026-11-01 |

What was changed: `scripts/fetch-backgrounds.mjs` trims the paper, frame or cloth around each work, crops it to 1920 by 1200 (wide) and 900 by 1600 (tall) around a focus point, blurs it by under a pixel and writes a wide and a tall AVIF, one wide JPEG (half the size; three quarters for the first ten) and a 240 by 150 WebP thumbnail for the picker. The first ten also had a tall JPEG until the 52 were added; it was dropped then, to keep the repository small. The trim, focus and file version of each picture are in `src/assets/js/engine/backgrounds.js`. The site credits every picture under the picker in Settings and on `/license/`, though neither museum asks for it, and `scripts/check-sounds-backgrounds.mjs` checks that every file is listed here.

## Rules for adding more

- Never copy data or code from GPL or AGPL projects. MonkeyType is GPL-3.0: its language, theme, layout and funbox files are off limits.
- Record the source and licence of every new word list, keyboard layout, theme palette, sound pack, or font here when it lands.
- Keep MPL-2.0 files unmodified and file-by-file, with their notices.
