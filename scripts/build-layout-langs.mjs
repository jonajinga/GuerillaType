#!/usr/bin/env node
/* Training's language for each keyboard layout (release 32;
   engine/letters.js, trainingList): a word list in a script the layout
   does not type gives way to the layout's own language. This works it
   out from the data, not by hand: each layout's script is the script of
   most of the letters on its keys, and its language is the shown
   language in that script whose 1k list it types most of (a tie goes
   to English, then to the language with the fewest letters off the
   layout's base layer, then to the one whose letters best match its
   letter keys). It writes engine/layout-langs.js; check-letters fails
   when the file and the data disagree, so run this again after a
   language or a layout is added.

   Usage: node scripts/build-layout-langs.mjs           (write)
          node scripts/build-layout-langs.mjs --check   (compare only) */
import fs from "node:fs";
import LANGUAGES from "../src/_data/languages.js";
import { REGISTRY } from "../src/assets/js/engine/layout-registry.js";
import { SHOWN_LISTS } from "../lib/wordlist-registry.js";
import * as L from "../src/assets/js/engine/letters.js";

const OUT = "src/assets/js/engine/layout-langs.js";
const load = (id) => { const j = JSON.parse(fs.readFileSync(`src/data/words/${id}.json`, "utf8")); return Array.isArray(j) ? j : j.words; };

export function buildLayoutLangs() {
  const script = { en: "Latn" };
  for (const l of LANGUAGES) script[l.code] = l.script || "Latn";
  const shown = [...new Set(SHOWN_LISTS.map((l) => L.letterLanguage(l.id)).filter(Boolean))].sort();
  const langs = shown.map((code) => ({ code, script: script[code], words: load(L.orderListFor(code)) }));
  const layouts = {};
  for (const e of REGISTRY) {
    const got = L.layoutLanguage(e.id, langs);
    if (got) layouts[e.id] = got;
  }
  const sorted = (o) => Object.fromEntries(Object.keys(o).sort().map((k) => [k, o[k]]));
  return { script: sorted(script), layouts };
}

export function layoutLangsSource({ script, layouts }) {
  const rows = Object.entries(layouts).map(([id, v]) => `  ${JSON.stringify(id)}: { script: ${JSON.stringify(v.script)}, lang: ${JSON.stringify(v.lang)} },`);
  return `/* Written by scripts/build-layout-langs.mjs from the word lists and the
   layouts; do not edit by hand, run it again (check-letters compares).

   LANG_SCRIPT  each language's script, from src/_data/languages.js.
   LAYOUT_LANG  each layout's script and its own language: the shown
                language in that script whose 1k list it types most of.
                Training (engine/letters.js, trainingList) uses it when
                the word list is in a script the layout does not type. */
export const LANG_SCRIPT = ${JSON.stringify(script)};

export const LAYOUT_LANG = {
${rows.join("\n")}
};
`;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const src = layoutLangsSource(buildLayoutLangs());
  if (process.argv.includes("--check")) {
    const same = fs.readFileSync(OUT, "utf8") === src;
    console.log(same ? "layout-langs.js matches the data" : "layout-langs.js is out of date: run node scripts/build-layout-langs.mjs");
    process.exit(same ? 0 : 1);
  }
  fs.writeFileSync(OUT, src);
  console.log(`wrote ${OUT}`);
}
