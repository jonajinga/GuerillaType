# Material for the Myths and Recipes modes (December 5, 2026)

For the owner's review; nothing here is on the site. plans/modes.md, items 5 and 6.

## Myths: `myths-2026-12-05.json`

420 tellings from *Bulfinch's Mythology* (1867), the Standard Ebooks edition already in the library (`src/data/books/bulfinchs-mythology.json`). Each is a run of whole paragraphs from one chapter that tells one myth or episode from beginning to end, with a title and its tradition (Greek and Roman 178, Arthurian 106, Charlemagne 89, Other 29, Norse 14, Eastern 4). `ch`, `from` and `to` name the paragraphs; the words are Bulfinch's, unchanged. Median length 417 words; the longest 3,876.

## Recipes: `recipes-2026-12-05.json`

1,774 recipes from Fannie Merritt Farmer, *The Boston Cooking-School Cook Book*, the printing of 1906 (copyright 1896 to 1906, so in the public domain in the United States), as transcribed by the Online Distributed Proofreading Team for Project Gutenberg (ebook 65061, released April 11, 2021; https://www.gutenberg.org/ebooks/65061). Each recipe is its name, its ingredients one to a line, and its method, with `kind` its chapter (50 kinds) and `first` and `last` its lines in that file. The transcription's marks for italics (underscores), bold (equals signs) and pictures ([Illustration: …]) are taken out; no word is changed. The fractions are the book's own (½, ¼, ¾).
