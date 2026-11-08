#!/usr/bin/env node
/* The tongue twisters at /tongue-twisters/ (notes/rhymes.md; the owner's
   decisions of 8 November 2026): public-domain twisters only, each typed
   from a dated printing of 1930 or earlier, none written for the site.
   The Tongue twisters drill stays beside them, and each links to the
   other. What is held is in scripts/lib/check-rhyme-set.mjs, shared with
   check-rhymes.mjs.

   Run: node scripts/check-tongue-twisters.mjs
        BASE_URL=http://127.0.0.1:8765 node scripts/check-tongue-twisters.mjs */
import fs from "node:fs";
import path from "node:path";
import { run } from "./lib/check-rhyme-set.mjs";
import { soundsOf } from "../lib/rhyme-list.js";

const fail = await run("twister", {
  noun: "tongue twister", nouns: "tongue twisters", Mode: "Tongue twister", page: "/tongue-twisters/", min: 20,
  searchId: "billy-button",
  typeId: "swan",
  filters: (M, recs) => {
    const text = (r) => r.chapters.flatMap((c) => c.paragraphs.map((p) => p.text)).join("\n");
    const p = recs.filter((r) => soundsOf(text(r)).includes("p")).length;
    return [["?sound=p", p, "the sound filter keeps the twisters that drill that sound"]];
  },
  check({ chk, SITE }) {
    const drills = fs.readFileSync(path.join(SITE, "drills", "index.html"), "utf8");
    chk(/href="?\/tongue-twisters\/"?/.test(drills), "the Drills page links the tongue twisters");
    const list = fs.readFileSync(path.join(SITE, "tongue-twisters", "index.html"), "utf8");
    chk(list.includes("drill=speciality-twisters"), "the tongue twisters link the Tongue twisters drill");
    const rhymes = fs.readFileSync(path.join(SITE, "rhymes", "index.html"), "utf8");
    chk(/href="?\/tongue-twisters\/"?/.test(rhymes), "the Rhymes page links the tongue twisters");
    const drillData = fs.readFileSync("src/_data/drills.js", "utf8");
    chk(/id: "speciality-twisters", name: "Tongue twisters"/.test(drillData), "the Tongue twisters drill is still there, as it was");
  },
});
process.exit(fail ? 1 : 0);
