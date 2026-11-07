# Where the word lists' credits go

Written 2026-11-07 on branch `task/quiet-credits`. The owner asked: "Do we have to show the credits on screen? For example the Tatoeba credits show on screen for word lists. I'd rather this show on results cards or somewhere else out of sight because it disrupts focus for the typer/reader."

## What changed

- The practice page no longer draws a credit line under the typing surface (`#tt-list-credit`, shown by `syncListCredit` in `practice-boot.js` from 2026-10-08 to 2026-11-07).
- The results card's Details has a Source row after every run whose words came from a list that needs a credit: the same sentence the line had (authors, source link, licence and deed link, what GuerillaType changed) and "About this list", a link to the list's own page. With Mixed languages there is one line for each list that needs one. The sentences live in `#tt-list-credits` in `src/_includes/partials/practice/typing-shell.njk`; `sourceCreditLines` in `practice-boot.js` draws them.
- Kept as they were: each list's own page (the full statement, with the export file), the notes on `/wordlists/`, `/license/`, `/humans.txt` and `THIRD-PARTY-NOTICES.md`.
- Poems and parables: the caption under the text and the reader's byline name the work (`workName` in `engine/piece-target.js`), not the credit after it. A parable showed "from Aesop's Fables (translated by V. S. Vernon Jones, 1912; public domain)" under the text, and 99 poems showed "from Public domain". These texts are public domain and need no credit; the full source stays on each piece's page and is in the card's Source row, with a link to that page. A quote's author, year and work, and a book's title and author, stay: they say what the text is, not who licensed it.

## The licences, in their own words

Every list that needs a credit uses one of two licences (`src/_data/wordlists.js`, 2026-11-07): CC BY 2.0 FR (45 lists from Tatoeba) and CC BY-SA 4.0 (9 from wordfreq, 4 from FrequencyWords, 1 from Wikipedia). The other 29 lists need none. The legal codes were read on 2026-11-07 at creativecommons.org.

**CC BY-SA 4.0**, Section 3(a)(1) asks for the creator's name, the licence and a link to it, a link to the material where practical, and a note of any changes. Section 3(a)(2): "You may satisfy the conditions in Section 3(a)(1) in any reasonable manner based on the medium, means, and context in which You Share the Licensed Material. For example, it may be reasonable to satisfy the conditions by providing a URI or hyperlink to a resource that includes the required information." CC BY 4.0 has the same words in the same place.

**CC BY 2.0 France** (Paternité 2.0 France; the legal code is in French), article 4(b): the credit must be given "de manière raisonnable au regard au médium ou au moyen utilisé" (in a manner reasonable for the medium or means used), naming the original author, the title where given, and the address the licensor ties to the work. For a derived work it must say how the work was used. Then: "Ces obligations d'attribution de paternité doivent être exécutées de manière raisonnable. Cependant, dans le cas d'une Oeuvre dite Dérivée ou d'une Oeuvre dite Collective, ces informations doivent, au minimum, apparaître à la place et de manière aussi visible que celles à laquelle apparaissent les informations de même nature." (These obligations must be carried out in a reasonable manner. However, for a derived or collective work, the information must at least appear in the same place, and as visibly, as information of the same kind.) Article 4(a) asks that a copy of the licence, or its address, go with every reproduction.

Tatoeba's own FAQ ("How do I give proper attribution?"): "Basically you just need to write somewhere that some/all of your sentences are from Tatoeba, with a link to https://tatoeba.org, and mention that Tatoeba's data is released under CC-BY 2.0 FR."

## Why the new places meet them

- **Reasonable for the medium.** The site is a typing tutor; the words on the surface are there to be typed, and a line of legal text under them competes for the eye. The credit now comes with every run that used the list, on the card that ends the run, a click away in Details, and in full on the list's page, which the picker, the card, `/wordlists/` and `/license/` all link. Both licences name a link to a page that holds the credit as a reasonable way to give it (CC BY-SA 4.0 says so outright; CC BY 2.0 FR asks only for a reasonable manner).
- **Everything the licences ask for is in each place.** The card's line names the authors (the contributors of Tatoeba; Robyn Speer; Hermit Dave and OpenSubtitles.org; Wikipedia), links the source, names the licence and links its deed, and says what GuerillaType changed. The list page adds the export file and the date.
- **CC BY 2.0 FR's "same place" rule for derived works.** It compares the source's credit with credits "of the same kind". The typing surface credits no one for a word list, GuerillaType included, so there is no credit there for Tatoeba's to match. Where the site does describe a list (its page, `/wordlists/`, `/license/`), Tatoeba's credit sits beside that description, as visible as it.
- **A copy or the address of the licence.** Every credit line links the deed, as before.

This is a reading of the licence texts for the owner, not legal advice.

## Gates

- `scripts/check-word-lists.mjs`: the credit sentences are in the page for the card, the card has a Source row, and no line is drawn under the surface.
- `scripts/check-layouts.mjs`: in a browser, for Spanish 1k, English 1k, English 20k and a code list, nothing about a source shows on the practice page while the words are typed, and the card's Details credits Tatoeba or wordfreq with the deed and links the list's page (nothing for the code list).
