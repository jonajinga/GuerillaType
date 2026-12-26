# Fifty of the live long facts, read at their sources

The owner said yes on December 26, 2026. This note is written before the draw.

**What is drawn from.** The 762 long facts that were live before release 1051: every signed batch but pages-2 to pages-7.

**How.** Each batch gives a share by its size: 50 times its facts over 762, rounded down, and the places left over go to the largest remainders, ties by the batch's name. Within a batch the facts are sorted by id, and drawn by Python's `random.Random(seed + ":" + batch).sample`. The seed is `fifty-live-2026-12-26`. The program is `scripts/facts/fifty.py`. The draw is made once and not made again.

## What the reading found

Read on December 26, 2026 by a fresh helper that wrote and signed none of them, each fact whole against the page it names and beside its encyclopedia article. All fifty pages opened, so none was judged on another source. The session that ran the reading then looked at the page's words for each fault. No fact was false in its main point.

| Verdict | Facts |
|---|---|
| True | 39 |
| True but loosely said | 9 |
| False in a detail | 2 |
| False | 0 |

**False in a detail**

- lf-space-0047 had the Gaia telescope "burning about a dozen grams of cold gas a day". The page: "it uses about a dozen grams of cold gas per day". Cold gas is not burned. Now "using".
- lf-space-0009 had a cluster bend "the light of thousands of galaxies far behind it". The page has thousands of galaxies in the picture, "with many more galaxies in front of and behind the cluster". Now the thousands are the picture's.

**True but loosely said**

- lf-animals-0035: an estimate of 8,000 otters told as a count, and "must have" where the page says "likely".
- lf-arts-0043: "famous" speeches. The page does not call them so.
- lf-arts-0044: "stone against stone". The page says only that the surface was pecked or chipped.
- lf-flight-0020: Glenn's words told as fact, where the page has them as Katherine Johnson remembered them.
- lf-fossils-0028: a fossil that "turned out to" be a whip spider. The encyclopedia says that later work found it too poor to tell.
- lf-history-0031: "he said" that it would not be fair. The page says that he viewed it so.
- lf-history-0047: "soon". The page gives no time.
- lf-inventions-0013: "very" smooth yarn, and a proof that nobody can give, where the page says beyond a doubt.
- lf-plants-0038: "deep" mud. The page says "dense".

## What the faults share

One kind: a small word that says more than the page. They also share a place. The nine sets rated on the boards (space-1, earth-1, flight-1, animals-1, history-1, oceans-1, plants-1, inventions-1, and arts-1) gave 28 of the fifty and 10 of the 11 faults, both false details among them. The other nine sets gave 22, and one fault, which was loose. Those nine were the first written. Their notes say that each fact was compared with its source and its article, but by the session that wrote it, and that a sample was read by another, for the most part for sense. A second reader who takes every fact to its source came in with the proof of December 23.

A search of all 762 for the words at fault can point and not prove. "Burn" stands in 21 facts, and none but lf-space-0047 says it of a gas that does not burn. "Said" or "told" of a person stands in six, all in the nine sets, "soon" in nine, five of them there, and "nobody" in six, all there. Whether each is right is on its page.

## The mends

The eleven are mended on the Facts page, in the reader, and on the practice page. Ten stand in rated sets, whose boards replay stored runs against frozen words. Those ten keep their old words for the board alone, as `boardText` in the set's file, until it is decided whether a board's words may change.
