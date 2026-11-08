# Speeches

The owner's decisions of 8 November 2026: a Speeches mode at `/speeches/`,
with as many speeches as qualify, chosen for typing value: famous, moving or
historically important speeches from every era, country and side of
politics. Speeches whose purpose is to demean a group are not taken. No
content notes anywhere, and no word filter (public-domain texts).

## What may be published

A speech is on the site for one of two reasons, recorded for each in
`scripts/lib/speeches.json` (`rights`, `rightsReason`):

- **pre-1930**: published before 1930, anywhere (`published` is the year).
  A translation is taken only when the translation was published before
  1930 too.
- **us-gov**: given by an official of the United States federal government
  in office, a work of that government (17 U.S.C. 105), with no copyright
  in the United States. `office` names the office: President of the United
  States, Secretary of State, Ambassador to the United Nations, Senator.

Nothing given after 1929 is taken unless it is the second kind. A
campaign speech, or a speech given before or after office, is not the
second kind. `npm run speeches` (`scripts/check-speeches.mjs`) holds the
list to both rules.

## Sources

Fetched a few seconds apart (Wikisource's servers asked for more: about
eight to ten seconds a page, waiting longer when told to), with the
User-Agent "GuerillaType speech importer (https://guerillatype.com/contact/)"
and nothing else.

- **Project Gutenberg** plain text (`https://www.gutenberg.org/cache/epub/<n>/pg<n>.txt`;
  robots.txt allows it): the inaugural addresses (ebook 925, 1789 to 2005,
  and 28001, 57953), the State of the Union addresses (5050, 1790 to 2008;
  50950, Obama), the fireside chats (5767), President Wilson's Addresses
  (17427, 1918), Representative British Orations (55489, 55490, 55491,
  58102), Masterpieces of Negro Eloquence (22240, 1914), Speeches and
  Letters of Abraham Lincoln (14721, 1907) and Patrick Henry (6). Each
  speech is saved as the ebook's own lines, from `line` to `endLine`, in
  `src/content/speeches/<slug>.txt`, and the gate holds the saved lines to
  the ebook when it is in `.cache/speeches/`.
- **Wikisource** pages, read through `/wiki/<title>` (robots.txt allows
  these; it disallows `/w/` and `Special:` pages), each at the revision
  recorded as `oldid`: The World's Famous Orations (1906, edited by
  William Jennings Bryan; volumes 1, 2, 3, 6 and 7 are split into
  speeches there, with a few from 5 and 9; the translators the edition
  names are kept), and single pages for speeches after 1930 and a few
  before. A page that says its source document is not known is not taken.
  What is saved is the page's text blocks, one to a paragraph, without
  Wikisource's own header, notices, picture captions and scan page
  numbers; a paragraph a scan page cut in two is joined again.

The World's Famous Orations is not on Project Gutenberg, despite its
name in the owner's note; it is on Wikisource, split for half its
volumes. Its dates are the edition's, except where the edition is plainly
wrong (Socrates' defense, Luther at Worms, Chrysostom, Kossuth in New
York), and a sermon the edition does not date is given as "Before" the
preacher's death.

State of the Union addresses are taken only where they were spoken: in
person to Congress (Washington and Adams, and from Wilson on). The
written annual messages of 1801 to 1912, and the later ones sent in
writing, are not speeches.

## The rule for what is typed

`scripts/import-speeches.mjs` keeps the speaker's words as the edition
prints them, in its paragraphs, and leaves out the edition's apparatus,
each piece with its reason, so the gate can hold every word of the source
to "typed" or "left out by this rule":

- the heading, byline, date line and any note, headnote or editor's
  introduction before the speech begins;
- footnotes and their marks ("[1]", "[C]"), page marks ("[p.2]"),
  ornaments ("* * *"), editors' section headings in capitals (the Public
  Papers' "THE RIGHT TO VOTE") or those the list names for a transcription
  that set its own, an editor's note after the speech, a transcript's
  clock ("9:06 P.M. EDT") and speaker label ("THE PRESIDENT:");
- stage notes in brackets or parentheses: what the audience did
  ("(Applause.)", "[Laughter]", "[Attendees stand and applaud ...]").

The owner's style guide says nothing of stage notes, so they are left
out: they are not the speaker's words. Every other bracket is the
editor's, printed in the text ("[Hussein]", "[sic]"), and is typed as
printed. A salutation set in capitals is typed in ordinary case. Dashes
and quotation marks are set as literature is set (`util/typeset.js`).
A slip in a source that is no part of the words is put right only where
the list records it with its reason (`source.fixes`).

A speech over 2,500 words is split into parts of about 2,000 words at
paragraph ends ("Part 1", "Part 2"), as a book has chapters; each part is
paged as a book's chapter is.

## How it is built

A speech is stored and typed as a one-chapter (or several-part) book, as
a short story is: `src/data/speeches/<slug>.json`, published only as its
outline and parts at `/data/books/<slug>/` with `kind: "speech"` and its
page as `home`. The page is `/speeches/<slug>/` (`src/speech-detail.njk`,
the book page's partial with a header of its own). Speeches share the
site's own link-preview card, so a speech adds two files: its page and
its outline (a long one, rarely, a part file).

On the practice page a speech is typed in book mode, with the place kept
paragraph by paragraph in `bookProgress` and read marks under "book", as
books and stories are. Its runs are recorded as their own mode,
"speech", as Wikipedia's are: in history and on the stats page, in the
totals, the streak and skill XP. The library's achievements are for
books; speeches have none of their own, as stories and Wikipedia have
none. Highlights are filed under "book:<slug>" and listed under Speeches
on the highlights page (`highlights/sources.js`, `registerBookGroup`).

The Library menu had eight links, the most one group may hold
(`scripts/check-menu-coverage.mjs`); with Speeches it has nine, in the
four groups the gate allows (at most twelve, four to a group): Long
texts, Short texts, Articles and Words. With accounts on the panels hold
32 links, the limit.
