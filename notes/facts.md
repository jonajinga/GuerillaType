# Facts

The owner's decisions of 8 November 2026: a Facts mode built like Songs, in the site's own words (CC0), each fact checked and cited. One or two plain sentences each (plans/copy.md). Every fact must be true and stay true: no records that change, no counts that change yearly, no officeholders or populations. Each was checked against at least one reliable source, recorded with its title, publisher, address and the day it was checked; US government science agencies first. Sources were fetched politely, a few seconds apart, with a User-Agent naming the site and its contact page. No source's wording is copied: each fact is written fresh, numbers are rounded and said "about", and a fact that could not be confirmed was left out. The word filter applies to the facts as to other site-written text.

CK-12 FlexBooks (suggested by the owner as a checking source) were not used: ck12.org refused every request from this tool, robots.txt included, so its terms on automated access could not be read.

## Where things are

- `scripts/lib/facts.json`: the sources and the facts (topic, words, source).
- `src/data/facts/<n>.json` (4 files by `shortShard`) and `src/data/fact-sources.json` (every source with the facts it backs, linked from the reader): `node scripts/import-facts.mjs` writes them.
- `src/_data/facts.js`, `src/facts.njk`, `src/facts-data.njk`: the list at /facts/ and /data/facts.json.
- `scripts/check-facts.mjs` (`npm run facts`): the gate.
