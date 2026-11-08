# Self-talk

The owner's decisions of 8 November 2026: a Self-talk mode built like Songs, public domain only. Encouraging, steadying lines a person can say to themselves, from writers published in 1930 or earlier, in editions and translations of 1930 or earlier; each line word for word from a dated printing, 8 to 60 words, self-contained, never rewritten into first person or modern wording. No lines that are preachy, that jar, that promise health or wealth, or that demean anyone. No list of what was left out is kept.

## Where things are

- `scripts/lib/self-talk.json`: the sources (writer, work, translator, first year, the printing, the Project Gutenberg ebook the words come from, and the Internet Archive scan of a dated printing each line was checked against where the ebook shows no date of its own) and the lines (source, chapter, theme, words as the ebook has them).
- `src/data/self-talk/<n>.json`: the lines, in 2 files by `shortShard` (`src/assets/js/shorts/data.js`; `lib/og/resolve.js` keeps a copy). `node scripts/import-self-talk.mjs` writes them; `--fetch` keeps the ebooks in `.cache/self-talk/`.
- `src/_data/selfTalk.js`, `src/self-talk.njk`, `src/self-talk-data.njk`: the list at /self-talk/ and /data/self-talk.json (search, and the reader's Previous and Next).
- `scripts/check-self-talk.mjs` (`npm run self-talk`): the gate.

## Dated printings

An ebook whose transcription shows its printing's date is used as it is: Coué (1922), Trine (London, 1903), Marden (1899), Smiles (1897), Emerson (Merrill, 1907). Three ebooks show no date, or a late one: James Allen (ebook 4507), George Long's Marcus Aurelius (15877) and Higginson's Epictetus (45109, a 1948 reprint). Their lines were each checked word for word against a dated scan on the Internet Archive (Crowell 1913; Little, Brown 1889; Little, Brown 1865), allowing only for the scan's OCR errors, and the sources name those printings. A line whose words differ from the scan was left out, however small the difference: the 1948 reprint of Higginson modernized some words ("anyone" for "any one", "toward" for "towards", "what precedes and what follows"), and one line of Allen's ebook reads "accomplished" where the 1913 printing has "accomplish".

## Themes

Each line was tagged by hand with one theme: calm, courage, persistence, focus, kindness or growth.
