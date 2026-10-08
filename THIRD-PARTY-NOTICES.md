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

Licence review of 2026-10-06, from Tatoeba's own pages:

- Downloads page (https://tatoeba.org/en/downloads): "These files are released under CC BY 2.0 FR." and "A part of our sentences are also available under CC0 1.0." The per-language sentence exports used here are the CC BY files; the CC0 subset is a separate download and is not what the build reads, so the whole derivation is treated as CC BY 2.0 FR.
- Terms of use (https://tatoeba.org/en/terms_of_use): "Tatoeba's technical infrastructure uses the default Creative Commons Attribution 2.0 France license (CC-BY 2.0 FR) for the use of textual sentences." "The BY mention implies a single restriction on the use, reuse, modification and distribution of the sentence: a condition of attribution." "We are not generally opposed to using our content for commercial purposes. However, this choice depends primarily on contributors. Certain phrases, in particular audio, may be contributed with a non-marketing condition" (audio only; no text sentence is used here). "For example, in the case of a CC-BY license, it is your responsibility to quote the author of the sentence."
- Licensing FAQ (https://en.wiki.tatoeba.org/articles/show/faq), "How do I give proper attribution?": "Basically you just need to write somewhere that some/all of your sentences are from Tatoeba, with a link to https://tatoeba.org, and mention that Tatoeba's data is released under CC-BY 2.0 FR."
- The deed (https://creativecommons.org/licenses/by/2.0/fr/) permits reproduction, distribution, adaptation and commercial use on the condition of attribution: credit the authors, name the licence and link it, and say that the work was changed.

Conclusion: a word-frequency list derived from the exports is an adaptation CC BY 2.0 FR allows, in a closed-source, commercial product too; the only obligation is attribution that a visitor of the public site can see, since this repository is private. The site gives it on every language list page (`src/wordlist-detail.njk`: authors, link to tatoeba.org, the export file, a link to the deed, and the statement that the words were counted, filtered and ranked) and above the "Other languages" group on `/wordlists/`, on `/license/` under Third-party assets, in `/humans.txt`, and as one line under the typing surface on `/practice/` whenever the run's words come from one of these lists (`src/_includes/partials/practice/typing-shell.njk`, shown by `syncListCredit` in `practice-boot.js`), because the practice page is where most people use the lists. The deed links are `rel="noopener"`, not `rel="license"`: the licence covers Tatoeba's sentences, not GuerillaType's pages. `scripts/check-word-lists.mjs` checks the licence page and the practice line.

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
| sturdy | author's page https://oxey.dev/sturdy/index.html as archived by the Wayback Machine in 2024 (the live page returned 404 on the day) | verified |
| semimak | author's post https://semilin.github.io/blog/semimak and its image https://semilin.dev/static/semimak.avif | verified |
| numpad | geometry only (`NUMPAD_KEYS` in layouts.js), no registry row | not applicable |

Workman's terms (https://github.com/workman-layout/Workman, LICENSE, read 2026-10-08): the layout is public and free to implement without permission or fees; attribution is requested, with the suggested wording "The Workman Keyboard Layout created by OJ Bucao. https://workmanlayout.org"; the name "Workman" is reserved for the unmodified alphabetic arrangement. The registry's arrangement is the unmodified one, so the name stands. The credit is given in that wording under the layout picker in Settings (`credit` on the registry entry, printed by `src/settings.njk`) and in `/humans.txt`. The terms of the other alternative layouts (Norman, Colemak, Colemak-DH, Engram, Gallium, Sturdy, Semimak) were not re-read for this note; none of them is known to ask for a public credit, and key positions are facts rather than copied files either way.

Not verifiable from the named sources: nothing. The eleventh home-row key and the number row of Sturdy, Semimak and Gallium are not shown by their authors (their diagrams stop at 3x10 letters); those caps keep the US QWERTY characters, a choice of this registry rather than something the authors specify.

## Rules for adding more

- Never copy data or code from GPL or AGPL projects. MonkeyType is GPL-3.0: its language, theme, layout and funbox files are off limits.
- Record the source and licence of every new word list, keyboard layout, theme palette, sound pack, or font here when it lands.
- Keep MPL-2.0 files unmodified and file-by-file, with their notices.
