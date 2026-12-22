/* The course teaches a key before it asks for it (release 247).

   Walks every lesson in teaching order (engine/course.js) and keeps the
   set of keys taught so far. A lesson may bring in new keys only when it
   says so:
     - a key-set lesson (`keys`) brings in its keys;
     - a set text (`source: "literal"`) brings in exactly the keys in its
       `teaches` field, and each of those must be new;
     - a lesson drawn from a word list (pair lessons, the speed builders,
       the punctuation and number mixes, adaptive review) brings in no
       key: every character its list can give must already be taught.
   A character is judged by the key that types it (engine/plain-keys.js,
   keyFor, with lesson mode's plain letters), so a curly quote is the '
   key and an em dash the hyphen. Spaces, tabs and line breaks are not
   keys here.

   It also holds three rules of the course's data:
     - no lesson of the course holds code (CODE, below; the owner's
       decision of November 30, 2026: the code lessons left the course);
     - every id in a stage's ranges is a lesson, and every lesson is in a
       stage, so the ranges are the course;
     - a retired id (RETIRED_LESSONS) is never a lesson again.

   Node only. Run: npm run lesson-keys */
import { readFileSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const lessons = (await import(resolve(ROOT, "src/_data/lessons.js"))).default;
const course = await import(resolve(ROOT, "src/assets/js/engine/course.js"));
const { keyFor } = await import(resolve(ROOT, "src/assets/js/engine/plain-keys.js"));
const { pairWords } = await import(resolve(ROOT, "src/assets/js/engine/lesson-text.js"));

let failed = 0;
const chk = (ok, label, detail = "") => {
  console.log(`${ok ? "PASS" : "FAIL"} ${label}${!ok && detail ? `\n     ${detail}` : ""}`);
  if (!ok) failed++;
};
const list = (id) => {
  const j = JSON.parse(readFileSync(resolve(ROOT, `src/data/words/${id}.json`), "utf8"));
  return Array.isArray(j) ? j : j.words;
};
const en1k = list("en-1k");
const WS = /\s/;
const keysOf = (text) => {
  const out = new Set();
  for (const c of String(text)) if (!WS.test(c)) out.add(keyFor(c, true));
  return out;
};
/* What a lesson drawn from a list can put on the screen. */
function drawn(l) {
  if (l.pairs) return keysOf(pairWords(l.pairs, en1k).join(" "));
  /* As engine/lesson-text.js draws it: no bracket entries. */
  if (l.source === "punctuation") return keysOf(list("punctuation").filter((w) => !/[()[\]{}]/.test(w)).join(" "));
  if (l.source === "numbers") return keysOf(list("numbers").join(" "));
  return keysOf(en1k.join(" "));
}
/* A key a person could not type on the keyboard the course is for: no
   ASCII key, and no plain key for it. */
const keyless = (k) => k.charCodeAt(0) > 126;

console.log("\nA. every key is taught before a lesson asks for it");
const byId = new Map(lessons.map((l) => [l.id, l]));
const order = course.courseOrder(lessons.map((l) => l.id));
const taught = new Set();
const early = [], stale = [], noKey = [];
for (const id of order) {
  const l = byId.get(id);
  const n = course.courseNumber(id, order);
  if (l.keys) { for (const k of l.keys) taught.add(k); continue; }
  if (l.source !== "literal") {
    const miss = [...drawn(l)].filter((k) => !taught.has(k));
    if (miss.length) early.push(`Lesson ${n} (id ${id}, "${l.title}", from a list): ${miss.join(" ")}`);
    continue;
  }
  const uses = keysOf(l.text);
  const declared = new Set(Array.from(String(l.teaches || "")).filter((c) => !WS.test(c)));
  for (const k of uses) if (keyless(k)) noKey.push(`Lesson ${n} (id ${id}, "${l.title}"): ${k}`);
  for (const k of declared) if (taught.has(k)) stale.push(`Lesson ${n} (id ${id}, "${l.title}") says it teaches ${k}, taught before it`);
  const miss = [...uses].filter((k) => !taught.has(k) && !declared.has(k));
  if (miss.length) early.push(`Lesson ${n} (id ${id}, "${l.title}"): ${miss.join(" ")}`);
  for (const k of uses) taught.add(k);
  for (const k of declared) taught.add(k);
}
chk(early.length === 0, "no lesson uses a key before the course teaches it", early.join("\n     "));
chk(stale.length === 0, "every `teaches` names a key that is new at that lesson", stale.join("\n     "));
chk(noKey.length === 0, "every character in a lesson has a key", noKey.join("\n     "));

console.log("\nB. no lesson of the course holds code");
/* A short list of signs that ordinary prose, verse, sums and notes never
   need, and code, markup and shell always do. Each is one regular
   expression; a lesson that matches any of them is code. A semicolon at
   a line's end is not on the list: poems end lines with it. */
export const CODE = [
  [/[{}]/, "a brace"],
  [/=>|===|!==|==|!=|&&|\|\||::|->|<<|>>|\?\?|\?\./, "an operator of code"],
  [/`/, "a backtick"],
  [/<\/?[a-z][a-z0-9-]*(\s[^>]*)?>/i, "a markup tag"],
  [/&[a-z]+;/i, "a markup entity"],
  [/\b[A-Za-z_]\w*\.[A-Za-z_]\w*\(/, "a method call"],
  [/^\s*(?:\$ |#!|import |from \S+ import|def |class |function |const |let |var |SELECT |INSERT |CREATE |kubectl |aws |git |docker |npm |curl |grep |sed |awk |cd )/m, "a line of code or shell"],
  [/^[A-Z_]{2,}=\S/m, "a line of settings"],
];
const coded = [];
for (const id of order) {
  const l = byId.get(id);
  if (l.source !== "literal") continue;
  const hits = CODE.filter(([re]) => re.test(l.text)).map(([, name]) => name);
  if (hits.length) coded.push(`id ${id}, "${l.title}": ${hits.join(", ")}`);
}
chk(coded.length === 0, "no lesson matches a sign of code", coded.join("\n     "));
chk(!lessons.some((l) => (l.tags || []).includes("code")), "no lesson carries the code tag");

console.log("\nC. the stage ranges are the course, and a retired id stays retired");
const inRanges = course.STAGES.flatMap((s) => course.stageIds(s));
const missing = inRanges.filter((id) => !byId.has(id));
chk(missing.length === 0, "every id in a stage's ranges is a lesson", missing.join(", "));
chk(new Set(inRanges).size === inRanges.length && inRanges.length === lessons.length, "every lesson is in exactly one stage", `${inRanges.length} ids in ranges, ${lessons.length} lessons`);
const reused = lessons.filter((l) => course.isRetiredLesson(l.id)).map((l) => l.id);
chk(reused.length === 0, "no retired id is a lesson", reused.join(", "));
chk(course.STAGES.every((s) => course.stageIds(s).length > 0), "no stage is empty");

if (failed) { console.log(`\n${failed} failed.`); process.exit(1); }
console.log("\nAll passed.");
