# How to write a batch of long facts

For the next writer. The rules are in plans/rating-and-competition.md, "Long facts", and `npm run long-facts-check` holds most of them. This page has what the check cannot see: the order of the work, and what the readings of the first eight batches taught (December 22, 2026).

## The order

1. Choose a subject far from the last few, and read what the site already has on it: the short facts in scripts/lib/facts.json and the long facts in scripts/lib/long-facts/.
2. Find pages that a Wikipedia article cites, and read them before you write a word. A fact is written from the page and not from memory.
3. Write about 54 facts, so that the weak ones can go. Four sentences and 100 words are the most a fact may have.
4. Fetch the pages (`node scripts/import-long-facts.mjs --fetch`) and run the check.
5. Read each fact beside its article (`npm run long-facts -- --compare=<batch>`). Do this before the sample is drawn.
6. Write the sample of 20, commit the batch unsigned, and send it to the reader. The writer does not sign.

## What the readings taught

**One system of units to a fact.** A plants fact gave a depth in meters and a thickness in yards. Each was right, and the two together were hard to picture. Use the units of the page, and only one kind.

**"First", "only", and "most" are claims.** Look for each in the article as well as in the page. Hannah Slater may have been the first American woman to hold a patent, and the article names two others. Say who believes it, or leave the word out.

**"Because" is a claim too.** So are "so" and "that is why". The page may set two things side by side and not say that one caused the other. The camp newspaper called the Straight Grain is a pleasant thing to know, and the reason for its name was my guess.

**A count needs its own meaning.** An inventions fact said that six states allowed slavery in 1790. The page said "slave states", which is a term of its own, and slavery was still lawful in several other states. Before you use a count of states, deaths, or people, ask what was counted, and say that and no more. "Many were killed" is a count as well.

**Who invented a thing is often disputed.** The page may credit one person and the article another. Say that it is disputed, or tell only what each person is known to have done. The cotton gin was the case: the fact told as settled who gave Eli Whitney his ideas.

**Where the page and the article differ, leave the figure out.** A length, a weight, a date, or a count is seldom the point of the fact. The Statue of Liberty turned green, and nobody misses the number of years. A figure that is only rounded is not a difference.

**An article that says nothing is not agreement.** Some articles cite a page for one line and are silent on the rest. Then the page must carry the whole claim plainly, and what it gives as a story is left out. Tell the reader which facts these are.

**The page's own hedges stay.** "Claims", "is said to", "is believed to be", and "most likely" are part of the fact. So is an open question: geologists do not agree on where the silica in Alibates flint came from.

**Small words add things.** "Badly", "soft", "soon", and "by tapping" were in the first drafts of inventions-1, and in none of its pages. Read the fact once more only for the words that the page does not have.

## Signing

One fault in the sample is mended and the batch may be signed. With more than one, the batch is held back. The writer reads all of it again and sends a list of the old words and the new, and the reader reads the mended batch on a later day. The importer builds nothing until that reading is in the note, on its own date and with no more than one fault. The note keeps every fault that was found. The signer is named, and the note never says that the owner read a batch when they did not.
