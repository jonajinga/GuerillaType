#!/usr/bin/env node
/* No text begins with "/" (the owner's request of 8 November 2026: "/
   should never be the first character. So enable / on every mode and
   page."). "/" opens search whenever no run is going, on the typing
   test too (shortcuts.js), so the key that starts a test must never be
   one.

   In node, always:
     A. The texts the site carries: no book or story paragraph, poem,
        quote, idiom, parable, pangram, lesson text or the sample of your
        texts begins with "/" (any paragraph can begin a test: a book
        page, a spot chosen in Read, one paragraph alone).
     B. Words drawn in a random order (engine/first-key.js,
        firstNotSlash): a word list or drill whose words may begin with
        "/" never starts a test with one, keeps every word, and changes
        nothing else; every such list and drill has a word that does
        not begin with one. A drill made when it runs (its places, a
        symbol, a code list's part) is drawn as its run draws it.
     C. A text typed as itself (leadingSlashes): the slashes at its
        start and the spaces after them are what is left out, and a text
        of nothing else loses nothing.

   Against a built site (BASE_URL):
     D. One of your texts that begins with "// " starts at its first
        other character, the slashes left out, and says why; "/" before
        the first key opens search and types nothing. The slashes are no
        skip (the person skipped nothing): typed to its end, the card
        says nothing of a skip, the saved run keeps no count skipped,
        the log holds no skip for the replay, and in the chapter view
        the paragraph it begins is marked typed.
     E. A drill of comments, most of whose entries begin with "/",
        drawn ten times, never begins with one.

   Usage: node scripts/check-first-key.mjs                  (A to C)
          BASE_URL=http://127.0.0.1:PORT node scripts/check-first-key.mjs */
import { readFileSync, readdirSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

let pass = 0, fail = 0;
function chk(ok, label, detail = "") {
  if (ok) pass++; else fail++;
  console.log(`  ${ok ? "PASS" : "FAIL"}  ${label}${detail !== "" ? "  " + String(detail).slice(0, 300) : ""}`);
}
const R = resolve(".");
const json = (p) => JSON.parse(readFileSync(resolve(R, p), "utf8"));
const mod = (p) => import(pathToFileURL(resolve(R, p)).href);
const slashFirst = (s) => typeof s === "string" && /^\s*\//.test(s);

/* ---------------------------------------------------------------- A */
console.log("\nA. the texts the site carries");
{
  const bad = [];
  const each = (where, list, textOf) => { for (const x of list || []) { const t = textOf(x); for (const s of Array.isArray(t) ? t : [t]) if (slashFirst(s)) bad.push(`${where} ${x && (x.id || x.slug) || ""}: ${JSON.stringify(String(s).slice(0, 40))}`); } };
  const lines = (s) => String(s || "").split(/\n/);
  each("quote", json("src/data/quotes.json"), (q) => lines(q.text));
  each("idiom", json("src/data/idioms.json"), (q) => [q.text, q.idiom, q.phrase].filter(Boolean));
  each("parable", json("src/data/parables.json"), (q) => String(q.text || "").split(/\n\s*\n/));
  each("poem", json("src/data/poetry.json"), (q) => lines(q.text));
  each("pangram", json("src/data/pangrams.json"), (q) => (typeof q === "string" ? q : q.text));
  let books = 0, stories = 0;
  for (const dir of ["books", "stories"]) {
    for (const f of readdirSync(resolve(R, "src/data", dir))) {
      if (!f.endsWith(".json")) continue;
      const b = json(`src/data/${dir}/${f}`);
      dir === "books" ? books++ : stories++;
      for (const c of b.chapters || []) each(`${dir}/${f}`, c.paragraphs || [], (p) => (typeof p === "string" ? p : p && p.text));
      if (Array.isArray(b.paragraphs)) each(`${dir}/${f}`, b.paragraphs, (p) => (typeof p === "string" ? p : p && p.text));
    }
  }
  const sample = json("src/data/custom-sample.json");
  each("sample", [sample], (s) => [s.text, ...(s.chapters || []).flatMap((c) => c.paragraphs || [])].filter((x) => typeof x === "string"));
  const lessons = (await mod("src/_data/lessons.js")).default;
  each("lesson", lessons, (l) => (l.text ? lines(l.text)[0] : null));
  chk(books > 1000 && stories > 50, "the books and stories were all read", `${books} books, ${stories} stories`);
  chk(bad.length === 0, "none begins with \"/\"", bad.slice(0, 6).join(" | "));
}

/* ---------------------------------------------------------------- B */
console.log("\nB. words in a random order");
const { firstNotSlash, leadingSlashes } = await mod("src/assets/js/engine/first-key.js");
{
  chk(firstNotSlash("// note x y") === "note // x y", "the first word without a slash changes places with the first", firstNotSlash("// note x y"));
  chk(firstNotSlash("a // b") === "a // b" && firstNotSlash("") === "" && firstNotSlash("// /*") === "// /*", "nothing else changes; a text of slashed words alone stays as it is");
  const sorted = (s) => s.split(" ").sort().join(" ");
  const lists = [];
  for (const f of readdirSync(resolve(R, "src/data/words"))) {
    if (!f.endsWith(".json")) continue;
    const w = json(`src/data/words/${f}`);
    const words = Array.isArray(w) ? w : w.words || [];
    if (words.some(slashFirst)) lists.push([`list ${f}`, words]);
  }
  /* A drill's run is drawn from its words, except a drill made when it
     runs (engine/catalog.js): a drill of places types words of the
     person's language on their layout's keys, and a recipe (a symbol, a
     code list's part, a number) makes its text from its id and a list.
     Its `words` are then the keys it names, not what is typed: the
     slash's own drill lists "/" alone, and types "/word", "word/",
     "a/b" and "12/". So such a drill is drawn as the run draws it. */
  const drills = (await mod("src/_data/drills.js")).default;
  const { isPositional, positionalText, drillRecipe, generatedDrillText } = await mod("src/assets/js/engine/catalog.js");
  const readWords = (id) => { try { const w = json(`src/data/words/${id}.json`); return Array.isArray(w) ? w : w.words || []; } catch { return []; } };
  const en = readWords("en-5k");
  const draws = [];
  for (const [name, words] of lists) {
    draws.push([name, () => { const pick = Array.from({ length: 12 }, () => words[Math.floor(Math.random() * words.length)]); return pick.join(" "); }, words]);
  }
  let made = 0;
  for (const d of drills) {
    const recipe = drillRecipe(d.id);
    if (isPositional(d.id)) { made++; draws.push([`drill ${d.id}`, () => positionalText(d.id, "qwerty", en)]); }
    else if (recipe) {
      made++;
      const words = recipe.list === "lang" ? en : recipe.list ? readWords(recipe.list) : [];
      draws.push([`drill ${d.id}`, () => generatedDrillText(d.id, { layout: "qwerty", words })]);
    } else if ((d.words || []).some(slashFirst)) {
      lists.push([`drill ${d.id}`, d.words]);
      draws.push([`drill ${d.id}`, () => { const pick = Array.from({ length: 12 }, () => d.words[Math.floor(Math.random() * d.words.length)]); return pick.join(" "); }, d.words]);
    }
  }
  const noOther = lists.filter(([, w]) => !w.some((x) => !slashFirst(x))).map(([n]) => n);
  chk(lists.length > 0 && noOther.length === 0, "every list and written drill with words that begin with \"/\" has others", `${lists.length} such${noOther.length ? "; none other in " + noOther.join(", ") : ""}`);
  /* Drawn as a run draws them, 200 times each, with a word that begins
     with "/" put first whenever one is drawn. */
  const wrong = [], allSlash = [];
  let slashed = 0;
  for (const [name, draw] of draws) {
    let hit = false;
    for (let k = 0; k < 200; k++) {
      const words = String(draw() || "").split(" ");
      const i = words.findIndex(slashFirst);
      if (i < 0) continue;
      hit = true;
      [words[0], words[i]] = [words[i], words[0]];
      if (!words.some((w) => w && !slashFirst(w))) { allSlash.push(`${name}: ${words.slice(0, 6).join(" ")}`); break; }
      const text = words.join(" ");
      const out = firstNotSlash(text);
      if (out[0] === "/" || sorted(out) !== sorted(text)) { wrong.push(`${name}: ${out.slice(0, 30)}`); break; }
    }
    if (hit) slashed++;
  }
  chk(made > 100 && slashed > 10 && !allSlash.length, "no run of a list or drill is made of nothing but words that begin with \"/\"", `${slashed} of ${draws.length} drew one (${made} drills made when they run)${allSlash.length ? "; " + allSlash.slice(0, 3).join(" | ") : ""}`);
  chk(wrong.length === 0, "drawn 200 times each with a slashed word first: never begins with \"/\", every word kept", wrong.slice(0, 3).join(" | "));
}

/* ---------------------------------------------------------------- C */
console.log("\nC. a text typed as itself");
{
  const a = (s) => Array.from(s);
  chk(leadingSlashes(a("// hello")) === 3 && leadingSlashes(a("/usr/bin")) === 1 && leadingSlashes(a("hello // x")) === 0, "the slashes and the space after them, and nothing when it does not begin with one");
  chk(leadingSlashes(a("// //  ")) === 0 && leadingSlashes(a("/")) === 0 && leadingSlashes([]) === 0, "a text of nothing but slashes skips nothing (a skip to its end would end the run)");
}

const B = (process.env.BASE_URL || "").replace(/\/$/, "");
if (!B) {
  console.log("\nBASE_URL is not set; D and E are skipped (they need a built site served locally).");
  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
}

const { chromium } = await import("./lib/gate-browser.mjs");
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, serviceWorkers: "block", reducedMotion: "reduce" });
const p = await ctx.newPage();
const errs = [];
p.on("pageerror", (e) => errs.push(String(e).slice(0, 160)));
const ready = () => p.waitForFunction(() => window.__tt && window.__tt.target && window.__tt.target.length > 0
  && document.getElementById("tt-stage").dataset.state === "ready" && document.querySelector("#tt-text .tt-char"), null, { timeout: 30000 });

/* ---------------------------------------------------------------- D */
console.log("\nD. one of your texts that begins with \"/\"");
{
  await p.goto(B + "/custom/", { waitUntil: "load" });
  const id = await p.evaluate(async () => { const ct = await import("/assets/js/engine/custom-text.js"); const r = await ct.saveText({ title: "Comments", raw: "// note the loop below\nfor (let i = 0; i < 3; i++) {}", clean: false }); return r.id; });
  await p.goto(B + `/practice/?mode=custom&custom=${id}`, { waitUntil: "load" });
  await ready();
  await p.waitForTimeout(400);
  const st = await p.evaluate(() => ({ cursor: window.__tt.cursor, start: window.__tt.target.slice(0, 4), skipped: document.querySelectorAll("#tt-text .tt-char--skipped").length, running: document.body.hasAttribute("data-running"), toast: [...document.querySelectorAll(".toast, [role='status']")].map((e) => e.textContent).join(" | ") }));
  chk(st.cursor === 0 && st.start === "note" && st.skipped === 0 && !st.running, "it starts at its first other character, the slashes and the space after them left out, nothing shown skipped", JSON.stringify(st));
  chk(/begins with \/, which opens search before a test, so the test starts after it/.test(st.toast), "and says why", st.toast.slice(0, 200));
  await p.focus("#tt-input");
  await p.keyboard.press("Slash");
  await p.waitForTimeout(250);
  /* Search is open, or (release 200) "/" has opened your picture's menu
     with focus in its search field, as check-search reads it. */
  const s = await p.evaluate(() => ({ open: !!document.getElementById("site-search")?.open || (!!document.getElementById("picture-menu")?.open && document.activeElement?.id === "pm-search"), cursor: window.__tt.cursor, running: document.body.hasAttribute("data-running") }));
  chk(s.open && s.cursor === 0 && !s.running, "\"/\" before the first key opens search and types nothing", JSON.stringify(s));
  await p.keyboard.press("Escape");
  await p.waitForTimeout(150);
  await p.evaluate(async (id) => { const ct = await import("/assets/js/engine/custom-text.js"); ct.deleteSaved(id, { remember: false }); }, id);
}

/* Typed to the end, the opening slashes are no skip anywhere. */
async function typeToEnd() {
  await p.focus("#tt-input");
  const text = await p.evaluate(() => window.__tt.target);
  for (const ch of text) {
    if (ch === "\n") await p.keyboard.press("Enter");
    else await p.keyboard.type(ch, { delay: 25 });
  }
  await p.waitForSelector("#tt-results:not([hidden]):not([data-guard])", { timeout: 15000 });
  await p.waitForTimeout(300);
  return p.evaluate(async () => {
    const { analyseRun } = await import("/assets/js/engine/metrics.js");
    const { MARK_SKIP } = await import("/assets/js/share/codec.js");
    const e = window.__tt;
    const a = (await import("/assets/js/profiles.js")).getActive();
    const run = (a.sessions || [])[0] || {};
    return {
      card: document.getElementById("tt-skipped") ? document.getElementById("tt-skipped").textContent : null,
      cardText: /You skipped/.test(document.getElementById("tt-results").textContent),
      sk: run.sk == null ? null : run.sk,
      logSkips: e.keylog.filter((x) => x[0] === MARK_SKIP).length,
      readSkipped: analyseRun(e.keylog, e.target, {}).chars.skipped || 0,
      summary: e.skippedSummary().chars,
      book: a.bookProgress || {},
    };
  });
}
{
  const id = await p.evaluate(async () => { const ct = await import("/assets/js/engine/custom-text.js"); const r = await ct.saveText({ title: "Comments", raw: "// note the loop below runs twice", clean: false }); return r.id; });
  await p.goto(B + `/practice/?mode=custom&custom=${id}`, { waitUntil: "load" });
  await ready();
  const r = await typeToEnd();
  chk(r.card === null && !r.cardText, "typed to its end: the card says nothing of a skip", JSON.stringify({ card: r.card, cardText: r.cardText }));
  chk(r.sk === null && r.summary === 0, "the saved run keeps no count skipped", JSON.stringify({ sk: r.sk, summary: r.summary }));
  chk(r.logSkips === 0 && r.readSkipped === 0, "the log, which the replay plays, holds no skip", JSON.stringify({ logSkips: r.logSkips, readSkipped: r.readSkipped }));
  await p.evaluate(async (id) => { const ct = await import("/assets/js/engine/custom-text.js"); ct.deleteSaved(id, { remember: false }); }, id);

  /* The chapter view: the paragraph the slashes begin is marked typed,
     at its own place in the text. */
  const id2 = await p.evaluate(async () => { const ct = await import("/assets/js/engine/custom-text.js"); const r = await ct.saveText({ title: "Two paragraphs", raw: "// first part here\n\nthen the second one", clean: false }); return r.id; });
  await p.goto(B + `/practice/?book=${encodeURIComponent("custom:" + id2)}&ch=0&page=0`, { waitUntil: "load" });
  await ready();
  await p.waitForTimeout(300);
  const start = await p.evaluate(() => window.__tt.target.slice(0, 5));
  const r2 = await typeToEnd();
  const marks = Object.keys((r2.book["custom:" + id2] || {}).typed || {}).sort();
  chk(start === "first" && r2.card === null && r2.sk === null && r2.logSkips === 0, "a text in chapters starts after its slashes too, with no skip", JSON.stringify({ start, card: r2.card, sk: r2.sk, logSkips: r2.logSkips }));
  chk(marks.length === 2 && marks[0] === "0:p0", "both paragraphs are marked typed, the first one too", JSON.stringify(marks));
  await p.evaluate(async (id) => { const ct = await import("/assets/js/engine/custom-text.js"); ct.deleteSaved(id, { remember: false }); }, id2);
}

/* ---------------------------------------------------------------- E */
console.log("\nE. a drill of comments");
{
  const firsts = [];
  await p.goto(B + "/practice/?drill=code-comments", { waitUntil: "load" });
  await ready();
  for (let i = 0; i < 10; i++) {
    firsts.push(await p.evaluate(() => window.__tt.target.slice(0, 8)));
    await p.evaluate(() => window.ttRestart && window.ttRestart());
    await p.waitForTimeout(150);
    await ready();
  }
  chk(firsts.every((t) => t[0] !== "/"), "drawn ten times, it never begins with \"/\"", JSON.stringify(firsts));
}

chk(errs.length === 0, "no page errors", errs.slice(0, 3).join(" | "));
await browser.close();
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
