#!/usr/bin/env node
/* The rhymes at /rhymes/ (notes/rhymes.md; the owner's decisions of 8
   November 2026): nursery rhymes, limericks, nonsense verse, counting-out
   and skipping rhymes, and riddles in verse, each typed from a dated
   printing of PD_LAST_YEAR or earlier. What is held is in scripts/lib/
   check-rhyme-set.mjs, shared with check-tongue-twisters.mjs.

   Run: node scripts/check-rhymes.mjs
        BASE_URL=http://127.0.0.1:8765 node scripts/check-rhymes.mjs */
import { run } from "./lib/check-rhyme-set.mjs";

const fail = await run("rhyme", {
  noun: "rhyme", nouns: "rhymes", Mode: "Rhyme", page: "/rhymes/", min: 300,
  kinds: ["nursery", "limerick", "nonsense", "counting", "skipping", "riddle"],
  searchId: "the-owl-and-the-pussy-cat",
  typeRiddle: true,
  filters: (M) => [
    ["?kind=limerick", M.filter((s) => s.kind === "limerick").length, "the kind filter keeps that kind"],
    ["?from=lear-nonsense-books", M.filter((s) => s.src === "lear-nonsense-books").length, "the collection filter keeps that collection"],
    ["?by=traditional&kind=riddle", M.filter((s) => s.writer === "Traditional" && s.kind === "riddle").length, "the writer and kind filters together"],
  ],
});
process.exit(fail ? 1 : 0);
