---
layout: layouts/article.njk
title: "License"
description: "The GuerillaType license: code that is free to use, public-domain texts, word lists credited to their sources, and credits for the work of others."
cta:
  title: "Questions about the license?"
  body: "Ask through the contact form. For the plain-English rules on using the site, read the terms."
  actions:
    - { label: "Contact", url: "/contact/", primary: true }
    - { label: "Read terms", url: "/terms/" }
---

## Copyright

Copyright © 2026 Pikes Peak Web Designs. All rights reserved.

The GuerillaType website, its source code, its design, and the way its features fit together are proprietary. You may use the site, free of charge, under the [terms of use](/terms/). You may not copy, redistribute, modify, reverse-engineer, or host your own copy of the code, in whole or in part, without written permission.

## Releases before October 6, 2026

Earlier versions of GuerillaType were published under the MIT license. Anyone who received a copy under that license keeps the rights it granted for that copy. Versions released from October 6, 2026, onward are not covered by it.

## What stays free and open

- **Your data is yours.** It lives in your browser, and Settings → Export JSON hands you your profiles (settings, runs, stats, and progress) as plain JSON whenever you like.
- **The texts are public domain.** Every book, short story, poem, quote, idiom, and parable is sourced from the public domain and credited on its own page. The word lists are not: most are derived from Tatoeba under CC BY 2.0 FR, and some from wordfreq, FrequencyWords and Wikipedia under CC BY-SA 4.0 (see Third-party assets below).

## Third-party assets

- **Fonts:** EB Garamond, Inter, JetBrains Mono, and Iosevka, served from this site, and the other typing fonts via Bunny Fonts, once you pick one. SIL Open Font License 1.1, except Ubuntu Mono and Ubuntu Sans Mono, which are under the Ubuntu Font Licence 1.0. License texts for the self-hosted fonts live under `/assets/fonts/licenses/`.
- **Color themes:** {{ themes | selectattr("source") | length }} of the {{ themes.length }} themes use color palettes published by Catppuccin, Dracula, Nord, Gruvbox, Solarized, Tokyo Night, Rosé Pine, Atom One, GitHub Primer, Everforest, Kanagawa, Ayu, Material, Nightfox, Oxocarbon, Monokai, Night Owl, Poimandres, Vesper, Zenburn, Melange, Flexoki, Moonlight, SynthWave '84, Cobalt2, Horizon, Andromeda, and Iceberg, under the MIT license (Tokyo Night under Apache-2.0). Only the color values were taken, some adjusted for contrast. The rest are my own. Each project's copyright notice and license text: [`/assets/vendor/licenses/colour-themes-LICENSES.txt`](/assets/vendor/licenses/colour-themes-LICENSES.txt).
- **satori** (MPL-2.0) and **HarfBuzz** via harfbuzzjs (MIT), vendored unmodified into `/assets/vendor/satori/` so a result typed from your own text can be turned into a picture in your browser, which is the only place that text exists. Loaded only when you share or save a picture of such a result. Full licenses for those and the fifteen other packages in that bundle: [`/assets/vendor/licenses/satori-bundle-LICENSES.txt`](/assets/vendor/licenses/satori-bundle-LICENSES.txt).
- **D3, tippy.js with Popper, fflate, and pdf.js:** served from this site and loaded only when a page needs them, under their own ISC, MIT, MIT, MIT, and Apache-2.0 licenses. Each library's license text sits beside it under `/assets/vendor/`.
- **Public-domain quote text:** sourced from established public-domain attributions or marked as paraphrase where the original wording can't be verified.
- **Public-domain library texts:** most books are the editions of [Standard Ebooks](https://standardebooks.org/), who dedicate their work on them to the public domain under the [CC0 1.0 Universal Public Domain Dedication](https://creativecommons.org/publicdomain/zero/1.0/); the rest come from [Project Gutenberg](https://www.gutenberg.org/). All are out of copyright in the United States. Each book's page says which edition it is. Standard Ebooks is free and runs on donations: [standardebooks.org/donate](https://standardebooks.org/donate).
- **Short stories:** {% set seCount = 0 %}{% for s in stories %}{% if s.sourceName == "Standard Ebooks" %}{% set seCount = seCount + 1 %}{% endif %}{% endfor %}{{ seCount }} of the {{ stories.length }} [short stories](/stories/) are typed from [Standard Ebooks](https://standardebooks.org/) editions, whose makers dedicate their own work on them to the public domain under the [CC0 1.0 dedication](https://creativecommons.org/publicdomain/zero/1.0/), and the rest from [Project Gutenberg](https://www.gutenberg.org/) ebooks. Each story was first published before 1931, and its page names and links the edition its text comes from. The [Library of Short Stories](https://www.libraryofshortstories.com/) was the reading list they were chosen from; no text was taken from it.
- **Umami:** the analytics script is loaded from Umami's hosted service under its own terms.
- The Scrabble word list carries its own trademark note on its [list page](/wordlists/scrabble/).
- **Word lists from Tatoeba:** {% for n in wordlistCredits.tatoeba %}{{ n }}{% if loop.revindex == 2 %} and {% elif not loop.last %}, {% endif %}{% endfor %} are derived from sentences written by the contributors of [Tatoeba](https://tatoeba.org), released under the [Creative Commons Attribution 2.0 France license (CC BY 2.0 FR)](https://creativecommons.org/licenses/by/2.0/fr/). GuerillaType counted how often each word appears in those sentences, then filtered and ranked the words; no sentence is reproduced, and the lists are a changed work. Each list's page credits its source.
- **Word lists from wordfreq:** {% for n in wordlistCredits.wordfreq %}{{ n }}{% if loop.revindex == 2 %} and {% elif not loop.last %}, {% endif %}{% endfor %} are ranked by [wordfreq](https://github.com/rspeer/wordfreq) by Robyn Speer, whose data is released under the [Creative Commons Attribution-ShareAlike 4.0 license (CC BY-SA 4.0)](https://creativecommons.org/licenses/by-sa/4.0/). wordfreq draws on Wikipedia, subtitles from OpenSubtitles, and SUBTLEX (SUBTLEX by Marc Brysbaert and colleagues, freely available data), news, books from [Google Books Ngram](https://books.google.com/ngrams), web text, Twitter, and Reddit. GuerillaType filtered the words; these lists are a changed work and are shared under CC BY-SA 4.0, which each list's file also says.
- **Word lists from FrequencyWords:** {% for n in wordlistCredits.frequencywords %}{{ n }}{% if loop.revindex == 2 %} and {% elif not loop.last %}, {% endif %}{% endfor %} are counted by Hermit Dave's [FrequencyWords](https://github.com/hermitdave/FrequencyWords) from subtitles of OpenSubtitles.org (the OpenSubtitles 2018 collection at OPUS), released under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). GuerillaType filtered the words; these lists are a changed work and are shared under CC BY-SA 4.0, which each list's file also says.
- **British spelling:** the British spellings Settings offers for English word tests (`colour`, `organise`, `centre`, `travelled`) come from [VarCon](https://github.com/en-wl/wordlist/tree/master/varcon) by Kevin Atkinson and Benjamin Titze, part of [SCOWL](http://wordlist.aspell.net/), and from Ispell's word lists by Geoff Kuenning. GuerillaType chose the pairs for the words in its English lists. Their notices, as their license asks:

  > Copyright 2000-2019 by Kevin Atkinson
  >
  > Permission to use, copy, modify, distribute and sell this array, the associated software, and its documentation for any purpose is hereby granted without fee, provided that the above copyright notice appears in all copies and that both that copyright notice and this permission notice appear in supporting documentation. Kevin Atkinson makes no representations about the suitability of this array for any purpose. It is provided "as is" without express or implied warranty.
  >
  > Copyright 2016 by Benjamin Titze
  >
  > Permission to use, copy, modify, distribute and sell this array, the associated software, and its documentation for any purpose is hereby granted without fee, provided that the above copyright notice appears in all copies and that both that copyright notice and this permission notice appear in supporting documentation. Benjamin Titze makes no representations about the suitability of this array for any purpose. It is provided "as is" without express or implied warranty.
  >
  > Since the original words lists come from the Ispell distribution:
  >
  > Copyright 1993, Geoff Kuenning, Granada Hills, CA. All rights reserved.
  >
  > Redistribution and use in source and binary forms, with or without modification, are permitted provided that the following conditions are met:
  >
  > 1. Redistributions of source code must retain the above copyright notice, this list of conditions and the following disclaimer.
  > 2. Redistributions in binary form must reproduce the above copyright notice, this list of conditions and the following disclaimer in the documentation and/or other materials provided with the distribution.
  > 3. All modifications to the source code must be clearly marked as such. Binary redistributions based on modified source code must be clearly marked as modified versions in the documentation and/or other materials provided with the distribution.
  > (clause 4 removed with permission from Geoff Kuenning)
  > 5. The name of Geoff Kuenning may not be used to endorse or promote products derived from this software without specific prior written permission.
  >
  > THIS SOFTWARE IS PROVIDED BY GEOFF KUENNING AND CONTRIBUTORS "AS IS" AND ANY EXPRESS OR IMPLIED WARRANTIES, INCLUDING, BUT NOT LIMITED TO, THE IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS FOR A PARTICULAR PURPOSE ARE DISCLAIMED. IN NO EVENT SHALL GEOFF KUENNING OR CONTRIBUTORS BE LIABLE FOR ANY DIRECT, INDIRECT, INCIDENTAL, SPECIAL, EXEMPLARY, OR CONSEQUENTIAL DAMAGES (INCLUDING, BUT NOT LIMITED TO, PROCUREMENT OF SUBSTITUTE GOODS OR SERVICES; LOSS OF USE, DATA, OR PROFITS; OR BUSINESS INTERRUPTION) HOWEVER CAUSED AND ON ANY THEORY OF LIABILITY, WHETHER IN CONTRACT, STRICT LIABILITY, OR TORT (INCLUDING NEGLIGENCE OR OTHERWISE) ARISING IN ANY WAY OUT OF THE USE OF THIS SOFTWARE, EVEN IF ADVISED OF THE POSSIBILITY OF SUCH DAMAGE.

- **Commonly misspelled words:** most of the words are from Wikipedia's article [Commonly misspelled English words](https://en.wikipedia.org/wiki/Commonly_misspelled_English_words), by its contributors, under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). GuerillaType chose the words and added some; the list is shared under CC BY-SA 4.0.
- **Recorded key sounds:** the recorded sets under Settings → Sound theme are single strokes cut from recordings shared on OpenGameArt and Kenney.nl, made the same loudness and joined into one small file per set: {% for s in soundThemes.recorded %}{{ s.name }} from [{{ s.credit.title }}]({{ s.credit.url }}) by {{ s.credit.by }} on {{ s.credit.site }}, {% if s.credit.license == "CC0" %}dedicated to the public domain ([CC0]({{ s.credit.licenseUrl }})){% else %}under [{{ s.credit.license }}]({{ s.credit.licenseUrl }}){% endif %}{% if not loop.last %}; {% endif %}{% endfor %}. Each file is downloaded only when you choose its set.
- **Background pictures:** the {{ backgrounds.length }} pictures under Settings → Look → Background are public-domain works: {% for m in backgrounds.sources %}{% if loop.last %}and {% endif %}{{ m.count }} from the {{ m.name }}, {{ m.release }}{% if not loop.last %}; {% endif %}{% endfor %}. They were cropped and made smaller for the screen, and only the one you pick is downloaded, from this site.{% for m in backgrounds.sources %} From the {{ m.name }}: {% for b in m.items %}[{{ b.title }}]({{ b.page }}) by {{ b.artist }}, {{ b.year }}{% if not loop.last %}; {% endif %}{% endfor %}.{% endfor %}
- **Cover pictures:** the {{ covers.count | num }} covers and pictures on the pages and in the lists of books, short stories and parables are public-domain works, made smaller for the screen and served from this site. Each can also be the picture behind the page, under Settings → Look → Background. {{ covers.standardEbooks.length | num }} are the covers of [Standard Ebooks](https://standardebooks.org/) editions, from each edition's repository: Standard Ebooks dedicates its cover art to the public domain under [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/), and the work each is adapted from is, by their own research, in the public domain in the United States. A book or story shows the cover of the edition it is typed from. {{ covers.rackham.length }} are Arthur Rackham's drawings for the 1912 *Aesop's Fables*, the translation by V. S. Vernon Jones that most of the [parables](/parables/) are typed from, and {{ covers.winter.length }} are Milo Winter's pictures for *The Aesop for Children* (1919), both published before 1931 and scanned by [Project Gutenberg](https://www.gutenberg.org/) ([ebook #11339](https://www.gutenberg.org/ebooks/11339), [ebook #19994](https://www.gutenberg.org/ebooks/19994)); {{ covers.parablesWithPicture }} of the {{ parables.length }} parables have one. Each book's and story's page shows the artist and year of the work its cover is adapted from, and links the edition the cover comes from. By Arthur Rackham: {% for c in covers.rackham %}{{ c.picture.title }}{% if not loop.last %}; {% endif %}{% endfor %}. By Milo Winter: {% for c in covers.winter %}{{ c.picture.title }}{% if not loop.last %}; {% endif %}{% endfor %}.
- **Keyboard layouts:** which character each key produces is a fact about a layout. The tables were written out by hand from the layout authors' own descriptions and the national standards; no layout data was copied from another project.
