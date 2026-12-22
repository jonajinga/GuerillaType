# Long facts

A long fact is two to four plain sentences in the site's own words, typed on
the practice page and checked against the source its Wikipedia article cites.
The rules are in plans/rating-and-competition.md ("Long facts"); the gate that
holds them is `npm run long-facts-check` (scripts/check-long-facts.mjs).

## The shape

One file a batch, `scripts/lib/long-facts/<batch>.json`, an array of

    {
      "id": "lf-space-0001",
      "topic": "space",
      "band": "medium",
      "text": "...",
      "article": { "title": "...", "revision": "123456789" },
      "source": { "title": "...", "publisher": "...", "url": "https://..." },
      "checked": "2027-01-05",
      "year": 2027
    }

`year` is only for a fact about something that changes. The id starts `lf-`,
holds lower case letters, digits and hyphens, and is never reused, in this
batch or any other, and never changed once the batch is rated.

## The rules

- One subject. Two to four sentences. 40 to 100 words. 200 to 550 characters.
- Bands by length: short 200 to 299, medium 300 to 424, long 425 to 550. The
  `band` field says which.
- Written fresh, in the site's voice (plans/copy.md). No sentence is copied
  from the article or the source, and no run of 8 words is shared with the
  article's text.
- The source named is the one the article cites for the fact, not the article.
- A fact about something that changes carries its year ("In 2024, ..."), and
  the `year` field says it.
- Every number is in the source's page, as written or converted (thousands
  commas, small number words, kilometers and miles, Celsius and Fahrenheit).
- Nothing the word filter blocks, nothing a plain key cannot type, no dash.

## How a batch is made

1. A session with a network writes the batch file, about 200 facts by topic.
2. `node scripts/import-long-facts.mjs --fetch` fetches each fact's article at
   its revision and its source page into `.cache/long-facts/` (never into the
   repository), once, and writes the batch's record,
   `evidence/<batch>.json`: for each fact, the hashes of its text and of the
   two pages, the article's revision, how many of its 8-word runs the article
   holds, and each number with the few words around it in the source. The
   record is committed with the batch. Where the pages are fetched, the gate
   reads them and wants the record to match them exactly; on a machine that
   has not fetched them (a fresh clone), it checks the record alone and says
   so. A fact whose text changes needs the pages and a new record
   (`--evidence` writes it from pages already fetched).
3. `npm run long-facts-check` until it passes.
4. `npm run long-facts -- --sample=<batch>` prints 20 facts, drawn by a seed
   from the batch id, for the read before it is built.
5. The verdict on each, and who gave it, goes in `notes/long-facts/<batch>.md`, ending
   with two lines the build reads:

       Signed off: 2027-01-05
       Faults in the sample of 20: 0

   A batch with more than one fault in its 20 is not built; it is read again
   in full and signed again.
6. `npm run long-facts` builds `src/data/long-facts/<n>.json` from every signed
   batch. The page /facts/ then shows its Short and Long switch.
7. A batch is rated only when its sample is signed off, and then it
   is frozen in `engine/ranked-facts/<batch>.js`, never rewritten.
