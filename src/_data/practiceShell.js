/* What the typing test needs before any script loads (plans/app.md, 4a
   and section 5): the home page and the practice page are the same
   test, and both should show the text and the cursor in the first paint
   and start typing as soon as possible after it.

   firstWords  English 1k, the default word list, as one string. The
               inline script in partials/practice/typing-shell.njk draws
               the first test's words from it, the same way the practice
               page's own picker does (a shuffle, then the first N), so
               the words are on screen before the modules arrive and
               practice-boot.js then types against those very words.
               The list is the one /data/words/en-1k.json serves, word
               filter and all.

   firstWordsGb  the words of English 1k that British spelling changes,
               as JSON ({"favorite":"favourite"}), from the same map
               the page uses (src/data/spelling/en-gb.json), so a first
               test in British spelling is drawn in it from the start.

   modules     every module the test loads before it can take a key:
               main.js and practice-boot.js and everything they import
               statically, found by reading the import lines. base.njk
               turns them into <link rel="modulepreload">, so the
               browser fetches the whole chain at once instead of one
               level of imports at a time. Dynamic imports are left out
               on purpose: they are loaded only when a test needs them
               (a ranked run, the replay in Details). The versioner
               (scripts/version-js-imports.mjs) stamps every import with
               the build's ?v=, and base.njk adds the same one here, so
               a preloaded module is the very module the import asks
               for. */

import fs from "node:fs";
import path from "node:path";

const JS_ROOT = path.resolve("src/assets/js");
const ENTRIES = ["main.js", "pages/practice-boot.js"];

/* The same three shapes the versioner rewrites, less the dynamic one. */
const STATIC_IMPORT = /\bfrom\s+["'](\.\.?\/[^"'?]+\.js)["']/g;
const SIDE_EFFECT_IMPORT = /^[ \t]*import\s+["'](\.\.?\/[^"'?]+\.js)["']/gm;

function moduleGraph(entries) {
  const seen = new Set();
  const order = [];
  const visit = (rel) => {
    const norm = path.posix.normalize(rel);
    if (seen.has(norm)) return;
    seen.add(norm);
    const file = path.join(JS_ROOT, norm);
    if (!fs.existsSync(file)) return;
    const src = fs.readFileSync(file, "utf8")
      // Comments mention imports in prose; only code counts.
      .replace(/\/\*[\s\S]*?\*\//g, "")
      .replace(/(^|[^:"'`])\/\/.*$/gm, "$1");
    const deps = [];
    for (const re of [STATIC_IMPORT, SIDE_EFFECT_IMPORT]) {
      re.lastIndex = 0;
      let m;
      while ((m = re.exec(src))) deps.push(path.posix.join(path.posix.dirname(norm), m[1]));
    }
    order.push(norm);
    deps.forEach(visit);
  };
  entries.forEach(visit);
  return order.map((rel) => `/assets/js/${rel}`);
}

function firstWords() {
  const list = JSON.parse(fs.readFileSync(path.resolve("src/data/words/en-1k.json"), "utf8"));
  // One space between words: none of them contains a space or a quote
  // that would need escaping inside the inline script's string.
  return list.filter((w) => typeof w === "string" && /^[^\s"'\\<>]+$/.test(w)).join(" ");
}

function firstWordsGb() {
  const list = new Set(firstWords().split(" "));
  const map = JSON.parse(fs.readFileSync(path.resolve("src/data/spelling/en-gb.json"), "utf8")).words || {};
  const out = {};
  for (const w of Object.keys(map)) if (list.has(w) && /^[a-z]+$/.test(map[w])) out[w] = map[w];
  return JSON.stringify(out);
}

export default {
  modules: moduleGraph(ENTRIES),
  firstWords: firstWords(),
  firstWordsGb: firstWordsGb(),
};
