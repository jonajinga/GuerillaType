/* Nothing on the site is cut off (the owner, November 29, 2026: "text
   should never get cut off"; CLAUDE.md, Rules that never bend). Words a
   person reads, such as a name, a codename, a title, a caption, a label,
   a list row, a button or a table cell, wrap onto another line instead
   of ending in an ellipsis or a clamp.

   Node only: reads every stylesheet in src/assets/css (comments taken
   out) and fails on any rule that sets text-overflow:ellipsis or a
   line-clamp, unless its selector is in ALLOW below, each with the one
   reason it may. A rule allowed here that no longer exists fails too, so
   the list never keeps a stale entry.

   Run: node scripts/check-no-ellipsis.mjs (npm run no-ellipsis) */

import { readFileSync, readdirSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const CSS = join(ROOT, "src/assets/css");

/* Selector (as written, spaces collapsed) to its reason. */
const ALLOW = new Map([
  /* A field the person chooses in: a native select shows one choice and
     cannot wrap, so a long chapter name ends in an ellipsis inside the
     box; its open list shows every name whole. */
  [".reader__select", "a select box, whose open list shows every chapter name whole"],
  [".book-reader__chapter-select", "a select box, whose open list shows every chapter name whole"],
  /* Being changed in another release at the time of writing; each
     comes off this list with that change. */
  [".tt-caption > *", "the test's caption, made again in its own release (task/captions)"],
  [".pm-card__name,.pm-card__sub", "the picture menu's card, made again in its own release (task/menu-card)"],
  [".pm-btn__label", "the picture menu's card, made again in its own release (task/menu-card)"],
  [".pm-row__label", "the picture menu's card, made again in its own release (task/menu-card)"],
]);

let passes = 0, fails = 0;
const chk = (ok, label, detail = "") => {
  if (ok) { passes++; console.log(`  ok  ${label}`); } else { fails++; console.log(`  FAIL  ${label}${detail ? `\n        ${detail}` : ""}`); }
};

const files = [];
(function walk(d) {
  for (const e of readdirSync(d, { withFileTypes: true })) {
    const p = join(d, e.name);
    if (e.isDirectory()) walk(p); else if (e.name.endsWith(".css")) files.push(p);
  }
})(CSS);

/* Each rule's selector and body: a small reader of the CSS's braces that
   goes into @media and @supports blocks. */
function rules(css) {
  const out = [];
  const src = css.replace(/\/\*[\s\S]*?\*\//g, "");
  let i = 0, start = 0;
  const stack = [];
  for (; i < src.length; i++) {
    const c = src[i];
    if (c === "{") { stack.push(src.slice(start, i).trim()); start = i + 1; }
    else if (c === "}") {
      const sel = stack.pop();
      const body = src.slice(start, i);
      if (sel !== undefined && !sel.startsWith("@")) out.push({ sel: sel.replace(/\s+/g, " "), body });
      start = i + 1;
    } else if (c === ";" && !stack.length) start = i + 1;
  }
  return out;
}

const CUT = /text-overflow\s*:\s*ellipsis|line-clamp\s*:/i;
const found = [], seen = new Set();
for (const f of files) {
  for (const r of rules(readFileSync(f, "utf8"))) {
    if (!CUT.test(r.body)) continue;
    if (ALLOW.has(r.sel)) { seen.add(r.sel); continue; }
    found.push(`${relative(ROOT, f)}: ${r.sel}`);
  }
}
console.log("## Nothing is cut off");
chk(files.length > 20, `read ${files.length} stylesheets`);
chk(!found.length, "no rule ends words a person reads in an ellipsis or a clamp; they wrap", found.join("\n        "));
const stale = [...ALLOW.keys()].filter((s) => !seen.has(s));
chk(!stale.length, `every rule allowed here still exists (${ALLOW.size}, each with its reason)`, stale.join(" | "));
chk([...ALLOW.values()].every((v) => typeof v === "string" && v.length > 10), "every allowed rule says why");

console.log(`\n${fails ? "FAIL" : "PASS"}: ${passes} passed, ${fails} failed`);
process.exit(fails ? 1 : 0);
