---
layout: layouts/article.njk
title: "License"
eyebrow: "All rights reserved"
lede: "GuerillaType is free to use. The code behind it is proprietary, not open source."
description: "GuerillaType licence: proprietary code that is free to use, public-domain texts, word lists credited to their sources, and third-party credits."
cta:
  title: "Questions about the licence?"
  body: "Ask through the contact form. For the plain-English rules on using the site, read the terms."
  actions:
    - { label: "Contact", url: "/contact/", primary: true }
    - { label: "Read terms", url: "/terms/" }
---

## Copyright

Copyright (c) 2026 Pikes Peak Web Designs. All rights reserved.

The GuerillaType website, its source code, its design, and the way its features fit together are proprietary. You may use the site, free of charge, under the [terms of use](/terms/). You may not copy, redistribute, modify, reverse-engineer, or host your own copy of the code, in whole or in part, without written permission.

## Releases before 6 October 2026

Earlier versions of GuerillaType were published under the MIT licence. Anyone who received a copy under that licence keeps the rights it granted for that copy. Versions released from 6 October 2026 onward are not covered by it.

## What stays free and open

- **Your data is yours.** It lives in your browser, and Settings → Export JSON hands you your profiles (settings, sessions, stats and progress) as plain JSON whenever you like.
- **The texts are public domain.** Every book, poem, quote, idiom, and parable is sourced from the public domain and credited on its own page. The word lists in other languages are not: they are derived from Tatoeba under CC BY 2.0 FR (see Third-party assets below).
- **The analytics are public.** The aggregate dashboard at [/analytics/](/analytics/) shows exactly what the site measures.

## Third-party assets

- **Fonts** — EB Garamond, Inter, JetBrains Mono and the typing fonts via Bunny Fonts, plus Iosevka, self-hosted. SIL Open Font License 1.1, except Ubuntu Mono and Ubuntu Sans Mono, which are under the Ubuntu Font Licence 1.0. Licence texts for the self-hosted fonts live under `/assets/fonts/licenses/`.
- **Colour themes** — fifty-five of the sixty themes use colour palettes published by Catppuccin, Dracula, Nord, Gruvbox, Solarized, Tokyo Night, Rosé Pine, Atom One, GitHub Primer, Everforest, Kanagawa, Ayu, Material, Nightfox, Oxocarbon, Monokai, Night Owl, Poimandres, Vesper, Zenburn, Melange, Flexoki, Moonlight, SynthWave '84, Cobalt2, Horizon, Andromeda and Iceberg, under the MIT licence (Tokyo Night under Apache-2.0). Only the colour values were taken, some adjusted for contrast. Each project's copyright notice and licence text: [`/assets/vendor/licenses/colour-themes-LICENSES.txt`](/assets/vendor/licenses/colour-themes-LICENSES.txt).
- **satori** (MPL-2.0) and **HarfBuzz** via harfbuzzjs (MIT), vendored unmodified into `/assets/vendor/satori/` so a result typed from your own text can be turned into a picture in your browser, which is the only place that text exists. Loaded only when you press Download PNG. Full licences for those and the fifteen other packages in that bundle: [`/assets/vendor/licenses/satori-bundle-LICENSES.txt`](/assets/vendor/licenses/satori-bundle-LICENSES.txt).
- **D3, tippy.js, fflate and pdf.js** — loaded on demand from esm.sh under their own ISC, MIT and Apache-2.0 licences.
- **Public-domain quote text** — sourced from established public-domain attributions or marked as paraphrase where the original wording can't be verified.
- **Public-domain library texts** — sourced from [Project Gutenberg](https://www.gutenberg.org/) and other public-domain repositories, all out of copyright in the United States.
- **Umami** — the analytics script is loaded from Umami's hosted service under its own terms.
- The Scrabble word list carries its own trademark note on its [list page](/wordlists/scrabble/).
- **Word lists in other languages** — the Spanish, Portuguese, French, German, Italian, Dutch, Polish, Swedish, Danish, Norwegian, Finnish, Czech, Hungarian, Romanian, Turkish, Indonesian, Tagalog, Vietnamese, Russian and Ukrainian word lists are derived from sentences written by the contributors of [Tatoeba](https://tatoeba.org), released under the [Creative Commons Attribution 2.0 France licence (CC BY 2.0 FR)](https://creativecommons.org/licenses/by/2.0/fr/). GuerillaType counted how often each word appears in those sentences, then filtered and ranked the words; no sentence is reproduced, and the lists are a changed work. Each list's page credits its source.
- **Keyboard layouts** — which character each key produces is a fact about a layout. The tables were written out by hand from the layout authors' own descriptions and the national standards; no layout data was copied from another project.
