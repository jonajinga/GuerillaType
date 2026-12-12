#!/usr/bin/env node
/* check-guide-questions: any question has a passage to answer from
   (plans/guide-wiki.md, 4.3). Node only, with accounts: the guide's index
   for Ask the guide is built only in the build with accounts.

   scripts/lib/guide/questions.json is a list of { q, article }: a question
   as a person would ask it, and the article (its slug) that should answer.
   The gate runs rank() and FLOOR from src/assets/js/help/terms.js, which the
   account service runs too, against the built index
   (_site/data/guide/index.json), with no model and no network. For each
   question:
     - one of the best five passages, the ones the model would be given, is
       from the article's address;
     - the best score is at or over FLOOR, under which the service says it
       found nothing.
   And, of the list as a whole:
     - every article that has `asks` in the map has two questions or more;
     - no question is word for word one of its article's `asks` (an ask only
       feeds the index; the question must be found without being it);
     - every question's article is in this build.
   Each failure prints the question, the article it wanted and the five
   addresses it got.

   Usage: GT_ACCOUNTS=1 node scripts/check-guide-questions.mjs   after a build
          SITE=<folder> to read another build */
import { readFileSync, existsSync } from "node:fs";
import { join, resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { rank, FLOOR, fold } from "../src/assets/js/help/terms.js";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const SITE = resolve(process.env.SITE || join(ROOT, "_site"));
const ACCOUNTS = process.env.GT_ACCOUNTS === "1";

if (!ACCOUNTS) {
  console.log("check-guide-questions: the guide's index for Ask the guide is built only with accounts (GT_ACCOUNTS=1); nothing to check in this build.");
  process.exit(0);
}

let pass = 0, fail = 0;
const chk = (ok, name, detail = "") => {
  console.log(`  ${ok ? "PASS" : "FAIL"}  ${name}${ok || !detail ? "" : "\n" + detail}`);
  ok ? pass++ : fail++;
};
const plain = (s) => fold(s).replace(/[^a-z0-9]+/g, " ").trim();

const indexFile = join(SITE, "data", "guide", "index.json");
if (!existsSync(indexFile)) {
  chk(false, "the built index is read", `no ${indexFile}: build the site with GT_ACCOUNTS=1 first`);
  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(1);
}
/* Ranking reads the terms and the addresses only, so the index is read
   as it is, without the files of texts beside it. */
const index = JSON.parse(readFileSync(indexFile, "utf8"));
const questions = JSON.parse(readFileSync(join(ROOT, "scripts", "lib", "guide", "questions.json"), "utf8"));
const guideWiki = (await import(join(ROOT, "src", "_data", "guideWiki.js"))).default;
const bySlug = new Map(guideWiki.articles.map((a) => [a.slug, a]));

console.log("\nA. the list");
chk(Array.isArray(questions) && questions.length > 0 && questions.every((x) => x && typeof x.q === "string" && x.q.trim() && typeof x.article === "string"), `questions.json is a list of { q, article } (${questions.length} questions)`);
const unknown = questions.filter((x) => !bySlug.has(x.article));
chk(unknown.length === 0, "every question's article is in this build", unknown.map((x) => `"${x.q}" wants "${x.article}"`).join("\n"));
const same = questions.filter((x) => bySlug.has(x.article) && bySlug.get(x.article).asks.some((a) => plain(a) === plain(x.q)));
chk(same.length === 0, "no question is word for word one of its article's asks", same.map((x) => `"${x.q}" (${x.article})`).join("\n"));
const count = new Map();
for (const x of questions) count.set(x.article, (count.get(x.article) || 0) + 1);
const thin = guideWiki.articles.filter((a) => a.asks.length && (count.get(a.slug) || 0) < 2).map((a) => `${a.slug}: ${count.get(a.slug) || 0} question${count.get(a.slug) === 1 ? "" : "s"}`);
chk(thin.length === 0, "every article that has asks has at least two questions", thin.join("\n"));

console.log("\nB. each question is answered from its article");
const urlOf = (i) => index.passages[i].url;
const wrong = [], low = [];
for (const x of questions) {
  if (!bySlug.has(x.article)) continue;
  const got = rank(index, x.q, 5);
  const urls = got.map((g) => urlOf(g.i));
  const address = `/guide/${x.article}/`;
  const show = `  "${x.q}"\n    wanted ${address}\n    got    ${urls.length ? urls.join("\n           ") : "nothing"}`;
  if (!urls.some((u) => u.split("#")[0] === address)) wrong.push(show);
  else if (!got.length || got[0].score < FLOOR) low.push(`${show}\n    best score ${got.length ? got[0].score.toFixed(2) : 0}, under ${FLOOR}`);
}
chk(wrong.length === 0, `each question has a passage of its article among the best five (${questions.length - wrong.length} of ${questions.length})`, wrong.join("\n"));
chk(low.length === 0, `each question's best score is at least ${FLOOR}`, low.join("\n"));

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
