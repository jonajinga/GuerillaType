#!/usr/bin/env node
/* Adds a term to a group of scripts/lib/public-clean-terms.json, as a hash
   where the group holds hashes. The readable list of those groups is kept
   by the maintainer, outside the repository: add the term there too.

   Usage: node scripts/public-clean-term.mjs "<group>" "<term>"
   The groups "support" and "compare" are the two lists of names let
   through in their own files. */
import { readFileSync, writeFileSync } from "node:fs";
import { TERMS_FILE, hashTerm } from "./lib/public-clean.mjs";

const [group, term] = process.argv.slice(2);
const conf = JSON.parse(readFileSync(TERMS_FILE, "utf8"));
const list = group === "support" || group === "compare" ? conf[group] : conf.groups.find((g) => g.name === group);
if (!list || !term) {
  console.error(`Usage: node scripts/public-clean-term.mjs "<group>" "<term>"\nGroups: ${[...conf.groups.map((g) => g.name), "support", "compare"].join("; ")}`);
  process.exit(2);
}
const to = list.hashed || list.terms;
const line = list.hashed ? hashTerm(term, conf.salt) : term;
if (to.includes(line)) { console.log("That term is there already."); process.exit(0); }
to.push(line);
writeFileSync(TERMS_FILE, JSON.stringify(conf, null, 2) + "\n");
console.log(`Added to "${group}". Run npm run public-clean, and add the term to the readable list.`);
