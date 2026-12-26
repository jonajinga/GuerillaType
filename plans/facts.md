# Facts by the thousand

The owner asked on December 23, 2026 whether a large collection of facts they have could be used here, or brought to this site's standards. This plan answers with measurements, sets a way of working, and says where the facts go. The first 200 made that way are the proof, on `task/facts-proof`.

The collection holds 56,575 facts in 24 topics, one sentence each: 54,146 from the "Did you know" archive of Wikipedia, 2004 to 2026, and 2,429 made from tables in the public domain (countries, chemical elements, and planets). In what follows, an old fact is one of these.

## 1. Rights

Nobody owns a fact, but the wording of one has an owner. The 54,146 old sentences are under CC BY-SA 4.0. That license lets anyone show them with credit, a link to the license, and a note of any change, and it asks that a changed sentence be given away under the same terms. Everything the site writes is CC0. The two cannot be mixed in one fact.

- **(a) Showing the old sentences as they are** is lawful in the Library, in a set of their own, each credited to its article and marked with its license. They could not be mended without staying under that license, could not join the ranked boards, and would carry into every shared run and replay a condition that nothing else there has. They were also, by the count below, seen to be right in only 55 of 100.
- **(b) Writing each fact afresh from its source** makes it ours to give away.

**Recommended: (b) everywhere, and (a) nowhere.** The reason is truth as much as rights: a fact that has to be checked against its source may as well be written from it.

How close (b) may stand to the old sentence:

1. The writer never sees the old sentence, only its loose words in alphabetical order, which say what the fact is about and not how it was said.
2. The writer works from the opened source. The encyclopedia's article is there to compare, never to copy.
3. No 6 words in a row are shared with the old sentence, and no 8 with the article or the source. Names, titles, and numbers may be the same. A program checks all three.
4. The new fact is two to four sentences in its own order, and tells why the thing is so or what came of it, which the old sentence did not.

This is a working rule and not a lawyer's opinion. The old facts from public-domain tables need no such care, but few of them are worth typing.

## 2. Truth

A program drew 100 old facts at random. For each, a reader compared the claim with the article as it stands today and looked for a source outside Wikipedia. The planning session then read every verdict that was not "true", and 14 of those that were.

| Verdict | Of 100 |
|---|---|
| True today | 55 |
| True once, out of date now | 5 |
| Doubtful | 39 |
| False | 1 |

Of the 39 doubtful, 17 say more than the sources do, or the sources differ; the other 22 could be seen nowhere outside Wikipedia and its copies, which does not make them wrong. With 100 drawn, the share that is true lies between about 45 and 65 in 100.

One limit: the sources were seen through a search tool's results, and only a few were opened, because the machine used may open only a list of sites (see "What stands in the way"); so "true" here means that another source was seen to agree. The cost was about 4,600 tokens and 1.4 searches a fact.

## 3. Fitness

A reader judged 720 old facts, 30 from each topic, on their words alone. The planning session judged 60 of the "good" again and kept 32; it judged 30 of the "narrow" again and would promote 2.

| Of 56,575 | About |
|---|---|
| Good by the first reading | 16,400 (give or take 2,100) |
| Good by the stricter second reading | 10,000 |
| Of interest only to those who know the subject | 19,300 |
| Dull | 10,900 |
| Does not stand alone, or misleads on purpose | 3,200 |
| Will go stale | 2,700 |
| An advertisement | 2,000 |
| Names a private person, or what a living one would mind | 1,000 |
| Not fit for children | 600 |
| Several facts in one | 400 |

The lower rows come from the first reading. The good, by topic, with the first reading's count scaled to the second's:

| Topic | Old facts | Good, about |
|---|---|---|
| Odds and ends | 6,077 | 1,110 |
| Animals | 4,183 | 1,030 |
| Science and inventions | 3,522 | 730 |
| History | 3,886 | 710 |
| Sports | 3,133 | 620 |
| Buildings | 2,769 | 590 |
| Art and fashion | 2,658 | 580 |
| Books and writers | 3,489 | 530 |
| Film and television | 3,410 | 500 |
| Earth and weather | 3,061 | 450 |
| Plants and fungi | 1,734 | 420 |
| Faith and legends | 1,951 | 410 |
| Ships, trains, and planes | 2,352 | 400 |
| Government and law | 1,844 | 350 |
| Towns and places | 1,233 | 300 |
| Music | 3,720 | 280 |
| Games and toys | 1,150 | 200 |
| Words and flags | 641 | 180 |
| People | 1,048 | 170 |
| Space | 671 | 140 |
| Countries | 1,917 | 140 |
| Food and drink | 831 | 110 |
| Dinosaurs and fossils | 852 | 100 |
| The elements | 443 | under 20 |

By the length of the old sentence, the good are: under 80 characters, 11 in 100; 80 to 119, 48; 120 to 159, 27; 160 or more, 14. **Almost none is long enough to type as it stands**: a long fact has at least 200 characters. Each has to grow by telling what makes it worth knowing, which is why the source must be open to the writer.

## 4. The way of working

1. **A program sorts.** It drops what is too short, unfit, selling something, or bound to go stale; fetches the articles from Wikipedia's own API, 50 to a request; finds the passage nearest the claim and the sources cited beside it; opens a source; and keeps the page. It obeys robots.txt, and a site that refuses is not asked again.
2. **The planning session chooses** the leads worth writing from a list of single lines.
3. **A writer writes afresh** from the opened page, and may skip any lead, with a word of the reason. A program checks length, voice, the word filter, that every number is on the page, and that no run of words is shared.
4. **A second reader**, who did not write it, takes every fact apart and looks for each claim on the page. It passes the fact, mends it, or drops it.
5. **A third reader** reads 20 in each 100 after the mending, against the page. With more than one fault in 20, the whole batch is read again. The coordinating session signs, and the writer never does.

No fact comes from memory at any step. What the proof showed:

| Step | Count |
|---|---|
| Articles fetched | about 18,000 |
| Leads sent to a writer | 428, and some 106 more searched for by hand |
| Facts written | 217 |
| Passed by the second reader as written | 129 of 209 |
| Mended by the second reader | 79 (60 for truth, 19 for clarity) |
| Dropped by the second reader | 1 |
| Dropped by the planning session, as dull, disputed, or several facts in one | the rest, down to 200 |
| Third reading, 40 of what was left | no fault of truth, 2 of wording |

- **What the faults were.** Nearly 3 in 10 facts came from the writer with something the page did not say, almost always a small word: "gut" bacterium, "soon", a dropped "suggests", a finding on one species told of its whole family. The second reader is what makes the method safe. Without that reader it would not be fit to ship.
- **Closeness.** The longest run of words any of the 200 shares with its old sentence is five, and in 164 of them it is three or fewer.
- **The third reading was the planning session's own.** That session wrote none of the facts, but it chose the leads and dropped some of the results, so the coordinating session's sample is the true outside test.
- **Cost for 100 facts.** About 900,000 tokens for the writers and 450,000 for the second readers, on a middle model, and under an hour of waiting for pages, most of which needs nobody. That is about 13,500 tokens for each fact that ships. The search for a better source by hand cost 440,000 tokens for 5 facts, and should not be done again in that way.
- **Hundreds a day** is within reach where the sources open. The limit is not the writing but the supply: from the nature and science topics, about one old fact in 70 both had a source that opened and made a good fact.

## 5. Where they go

- **The Library.** The facts join the long facts at `/facts/`, which list by topic. No page for each.
- **Fact of the day.** One a day, the same for everyone, dealt from the signed facts as Today's other picks are (`src/_data/dailyPicks.js`). It draws from the short facts now, and would draw from both.
- **Practice's Facts mode.** A choice of topic, and Next stays inside it.
- **The ranked boards.** A board is a frozen batch of 50 on one topic, as now. Of the proof's eight batches only animals has 50 or more, so a topic's board opens when its batch has grown to that. Until a board is frozen, a fault can be mended freely.
- **A new topic, fossils,** is named in the five files that `check-long-facts` lists.
- **Files.** A fact with its source is about 700 bytes, so 1,000 facts are 0.7 MB and 10,000 are 7 MB. Today `/data/long-facts.json` holds the words of every long fact and loads whole, which suits 650 facts and not 5,000. Since December 26, 2026 the facts are on the data host, one file for each topic, and each topic has one plain page.

Any new look for these pages comes first as a drawing.

## What stands in the way

The machine that made the proof may open about 100 sites. Animals, plants, fossils, space, and medicine rest on papers and agency pages that it can open. History, the arts, and places rest mostly on newspapers, museums, and books. The owner added 17 museum, archive, and heritage sites on December 23, 2026, and the reader tried them the same day:

- **Open:** UNESCO World Heritage, the Victoria and Albert Museum, the Smithsonian American Art Museum, English Heritage, the Australian War Memorial, and Tate (for a few pages).
- **Turn programs away,** by a refusal or by robots.txt, and are not asked again: the British Museum, British History Online (after 25 pages), Historic England, the National Gallery of Art, the National Archives catalog, Chronicling America, and the Army's history site. The Library of Congress's own pages do the same.
- **Did not work from here:** the National Library of Australia (it sends the reader on to an address that is not allowed), the Navy's history site (its certificate could not be checked), the Getty (no text), and the Metropolitan Museum (it asked the reader to slow down).

So history, the arts, and places will come slowly, a few in each hundred leads. The proof has 17 of them.

## Bringing the cost down

The proof cost about 13,300 tokens a fact, not counting the planning session's own. Two trials on December 26, 2026 brought the same count down to about 4,600.

| Way | Facts kept | Tokens a fact, writer and reader |
|---|---|---|
| The proof: one old lead, one page, one fact | 195 | 13,300 |
| Five facts from a page, 20 facts to an agent | 19 | 10,300 |
| The same 20 facts, the smallest model marking claims for the middle one | 19 | 17,900 |
| Five facts from a page, 100 facts to an agent (`notes/facts-pages-1.md`) | 99 | 4,600 |

What the trials settled:

1. **Start from good pages, and take five facts from each.** Nothing is spent on leads that come to nothing.
2. **Give an agent a hundred facts, not ten.** Each agent holds about 75,000 tokens of instructions and lists of tools before its task begins, so the more facts share them, the less each costs.
3. **The smallest model is not to do the first reading.** It cost more and missed every fault that the full reader had found.
4. **The article check stays, for every fact.** A page can be out of date, and only another source shows it. Choose the article for the fact and not for the page.
5. **Every mend is read by somebody who did not write it,** and goes through the check for copied words.
6. **Plan a batch in a new session.** The planning session's own work adds little that is new, but each of its steps reads its whole conversation again, and a long one reads millions of tokens so. They are charged at a lower rate, and are not in the table.
7. **Never search by hand for a source** for a single old fact. It cost 88,000 tokens a fact.

The second reading of every fact is not a place to save.

A site's refusal of AI readers is looked for by name, in its robots.txt and in the terms on its pages, before a page is given to a writer.

## The next batch

Written so that a new session can begin from this section alone. Read `notes/writing-long-facts.md` and `notes/facts-pages-1.md` first, and no more of the history than that. Whether to begin, and how many to make, is the owner's to say.

**Size.** One session makes 200 facts: two hundreds, one after the other, each from 20 pages with a new writer and a new reader. Then it signs off and ends, and the next 200 are another session's. This is a judgment from one hundred, not a measurement: beyond 200 the session's own conversation grows long enough to cost more than the facts.

**The steps for a hundred**

1. **Choose 24 pages, for 20.** Good pages have 5,000 to 13,000 characters of plain telling about one subject. Take at least six fields and several countries. Leave out pages that a fact on the site already names (`/data/fact-sources.json` has every one).
2. **Look at the terms and robots.txt first.** `scripts/facts/dossier.py` opens nothing that robots.txt closes to it or to AI readers by name, and drops a page whose terms forbid AI use. Read the site's terms page yourself for any site not used before. A site that refuses is left alone, and no other road to it is sought. Known to refuse: the British Museum, British History Online, Historic England, the National Gallery of Art, the National Archives catalog, Chronicling America, the Library of Congress's pages, the Victoria and Albert Museum, and OpenStax. Known to open: UNESCO (reading for reference, not training), NASA, the European Space Agency, the U.S. Geological Survey, NOAA, the National Park Service, the National Human Genome Research Institute, the Smithsonian's National Zoo, English Heritage, the National Archives, and the medical library's service for programs.
3. **Trim each page** of menus, other languages, and notices, and put the 20 in one folder, `p00.txt` to `p19.txt`, with a list of what the site already has on each subject.
4. **One writer, a middle model,** takes the brief in `notes/facts-briefs.md` and writes five facts from each page. Tell it to keep any helper program in a folder of its own.
5. **Choose the article by the fact's own subject,** not by the page's. For each fact, name the encyclopedia article on the thing it tells of: a fact on Greenland's ice goes beside "Greenland ice sheet", not "Glacier". Fetch the articles from Wikipedia's API, 50 to a request, and give the reader the four sentences nearest to each fact (`scripts/facts/pages/readers.py`, which now chooses by page and needs this change).
6. **One reader, a middle model that did not write,** reads each page whole and then its facts, each beside its article, by the brief.
7. **The planning session reads every mend and every fact passed,** beside the page's nearest sentences (`scripts/facts/pages/show.py`). If more than 5 in the 100 still fail on truth, stop and say why.
8. **Every change made after that goes back to the reader.** Nobody passes their own words.
9. **Make the batch file and its record** (`scripts/lib/long-facts/README.md`), run `npm run long-facts-check`, and push it unsigned. Another session reads 20 and signs. Then build: `node scripts/import-long-facts.mjs`, and after it `node scripts/import-facts.mjs`.

**What it costs.** For the 99 facts kept of the first hundred:

| Tokens | Writer and reader | Planning session | Together | A fact |
|---|---|---|---|---|
| New: read for the first time, or written | 456,000 | 120,000 | 576,000 | 5,800 |
| Read again: the conversation, at every step | 9.1 million or more | 20 million | 29 million or more | 290,000 or more |

What is read again is charged at a lower rate, so the two rows cannot be added as if they were alike; set each against its own price. The planning session's share was so large because its conversation was already long when the batch began. A new session should read again a small part of that, and the writer and reader can be brought down by taking fewer steps: several pages in one reading, and verdicts in two files, not seven. Neither saving has been measured. Report both rows for every batch.

**The reader does not rewrite.** Decided by the coordinating session on December 26, 2026, and in `notes/facts-helper.md`. Where that brief and the steps above differ, the brief holds. The reason: of the 59 facts that the first readers of pages-2 and pages-3 had rewritten, a fresh second reading would have changed 24, among them five on truth, though each batch's writer had passed them all. A rewrite is new writing, and brings in new faults. So:

1. The reader cuts words, or changes a word or two to the page's own sense, or drops the fact.
2. The writer makes 65 facts from thirteen pages, so that about 45 are left.
3. The checking program objects to six words in a row from the page, names and numbers aside. It had objected only at eight, though the brief said six.
4. The writer explains any term a child would not know, and leaves out counts that can change.
5. A fresh helper reads the reader's small changes once, for truth only, and what it does not pass is dropped. A sample goes for signing after that reading, not before.

**What the 255 cost.** Six batches, pages-2 to pages-7, on December 26, 2026, from fifteen helpers and the planning session.

| Tokens | Helpers | Planning session | Together | A fact |
|---|---|---|---|---|
| New: read for the first time, or written | 2,321,000 | 930,000 | 3,251,000 | 12,700 |
| Read again: the conversation, at every step | 25.9 million | 25.7 million | 51.6 million | 202,000 |

What was read again came to less a fact than in the first hundred, by about a third, since the later work went to fresh helpers in larger tasks. What was new came to more than twice as much a fact. Two second looks and two last readings took about 720,000 of it, and the planning session, whose long conversation was summed up and loaded again on the way, took 930,000. A batch under the new rule from the start needs no second look: a writer, a reader, and a last reader.

**The small word that says more than the page.** On December 26, 2026 the facts live longest were read again at their sources (`notes/fifty-live-facts.md`). In the first 328 of the rated sets none was false in its main point, 15 were false in a detail, and 58 were loosely said, nearly all by one or two words. Whoever writes the next facts keeps three rules: a limit on the page stays in the fact ("often", "up to", "for its class"); a memory, a claim, or an estimate is told as one, and not as an event or a count; and a figure of speech may not say more than the page. Each has its examples in `notes/facts-helper.md`.

**What to watch.** A page's "now" is its writer's, not the reader's. A drawn-out ending that adds color and no fact is a fault.

## The Facts page and the data host

Phase F6, decided by the coordinating session on December 26, 2026, and built the same day. With 1,017 long facts the page had grown to 1.19 MB, about 257 KB compressed, and Next on a long fact fetched a list of every long fact's words.

1. **One file to a topic.** `src/data/long-facts/<topic>.json` holds a topic's long facts in the list's order. A fact's id names its topic, so a page finds the file from the id. The eight files split by a hash, and the list `/data/long-facts.json`, are gone. The largest, animals, is 29 KB compressed.
2. **On the data host.** The folder is one of `DATA_DIRS` in `lib/data-origin.js`, so the live site reads it from there and every other build from itself. **Run `npm run r2-sync` before the deploy.**
3. **The Facts page** holds the short facts and, under Long, a fold for each topic with its count. A fold asks for its facts when it is first open to view. When they do not come, it says so and offers Try again.
4. **A plain page for each topic,** `/facts/<topic>/`, holds that topic's long facts whole, for a person without scripts and for a search engine. Without scripts the folds show, each with the way to its page.
5. **Topics in Facts mode.** Next and Previous stay in the fact's topic, long or short, in the reader and on the practice page, and after the last fact comes the list. A choice of topic on the practice page itself would be a new look, and waits for a drawing.

`check-long-facts` holds the Facts page and each topic's page under 60 KB compressed. When a topic nears 300 long facts, its page and its file are to be split.

### The split of Animals

Planned on December 26, 2026, at the coordinating session's word, to be built before any more facts about animals are added. The page `/facts/animals/` is 56.3 KB compressed in the live build, with 138 facts, and the ceiling is 60. A page with no facts is about 22 KB, so a fact costs about a quarter of a KB, and some 15 more would fill it.

**How they fall,** by a count of words and a look at each opening line, so within a few:

| Group | Facts |
|---|---|
| Insects, spiders, snails, mites, and worms | about 40 |
| The sea and fresh water: whales, seals, fish, crabs | about 25 |
| Birds | about 20 |
| The rest: mammals, reptiles, and frogs | about 50 |

**Recommended: one new page, "Insects and other small animals".** It takes the largest group, and the line is the easiest to draw: an animal with no backbone that does not live in the sea. The two pages would then come to about 46 KB and 32 KB. Birds would take too few to help for long, and the sea has a topic of its own, Oceans, so a reader would not know which of the two to open.

**What does not change.** A fact's id, its topic, and its file: `lf-animals-0070` stays in `animals.json`, since links, stored runs, and the board of animals name it so. The file is 29 KB compressed and may grow to about 60 before it must be split too.

**What does.** A fact in a batch file may name a `shelf`, here `small-animals`. The Facts page shows it as a fold of its own after Animals, with its own count, and `/facts/small-animals/` is its plain page. Both folds read `animals.json`, which is fetched once. Next stays in the shelf. `check-long-facts` holds that every fact is on one shelf and that no page is over the ceiling. The guide's chart of topics is unchanged, as it counts the short facts.

**The work:** a helper marks each of the 138, another checks the marks, and the code is a small change in `shorts/data.js`, `shorts/long-folds.js`, `facts.js`, and the two pages. No picture and no new look.

## Phases

- **F1. The proof:** 200 facts across eight topics, with sources and the readings' records. Done on December 23, 2026.
- **F2. Signing:** done the same day. The coordinating session read every one of the facts for sense and wording, not against their sources, and 195 of the 200 stand. The owner did not read them.
- **F3. The tools:** the sorting, opening, and checking programs, tidied, with a gate of their own. They are in `scripts/facts/` as they were used, and the briefs are in `notes/facts-briefs.md`.
- **F4. The rest of nature and science,** a few hundred facts at a time.
- **F5. History, the arts, and places,** from the sites that open, and from old books in the public domain.
- **F6. The data host, and topics in Facts mode.** Built on December 26, 2026, after the thousandth long fact ("The Facts page and the data host").
