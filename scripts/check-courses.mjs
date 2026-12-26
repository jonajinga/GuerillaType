#!/usr/bin/env node
/* Subjects (plans/stories-and-courses.md, C1; art/subjects/).

     A. The words: every sentence, term, and question names sources that are
        in the unit's list, each with a title, a publisher, an address, and
        the day it was read, on a public body's own site; a second reader
        has signed; a plain keyboard types it; no sentence runs long.
     B. The drawing is held to what a story's is, by picture-story's rules
        for its states and its words.
     C. The check: each answer is marked right by its own keys, no question
        is answered by nothing or by its own words, and a check comes back
        in two days, in seven, and then for a missed word alone.
     D. The page: a unit typed to its end, its terms, its check with a wrong
        answer, a slip of spelling and a first letter; what is kept, what
        is not, and that the names and Describe are put away in the check.
     E. The check comes back, on the page of subjects and on the unit; the
        switch stops it; Save results off keeps nothing.
     G. A sentence to be mended stands over its line, is said to a screen
        reader before it, and is never typed; and a whole sentence that the
        unit does not know is not called wrong.
     F. On a phone with its keyboard up nothing is cut off, and a screen
        reader is told each part, each question and each answer.
     I. The page of subjects asks for a unit's picture once its subject is
        reached for or opened, and nothing moves as it comes.
     H. A tune: every word has its note, the last word has the last one, and
        each string is in tune, by the one table of pitches; typed, each word
        sounds its own note once, a wrong key sounds nothing, and with the
        sounds off nothing of it is even loaded. A round is heard again from
        the last page in even time, and can be stopped.

   A to C are node only; the rest needs a served build. It cannot read the
   sources: that a sentence is true is the second reader's signature.
   Run: BASE_URL=http://127.0.0.1:8765 npm run courses */
import { COVERS } from "../art/stories/covers.mjs";
import { isFresh, stuckMoves } from "../lib/drawings.js";
import { gzipSync } from "node:zlib";
import { SUBJECTS } from "../art/subjects/index.mjs";
import { beatsOf, countWords, linesOf, stateAt } from "../src/assets/js/story/shape.js";
import { momentOf } from "../src/assets/js/story/last-run.js";
import { heard, labelOf, lineAt, mendsOf, named } from "../src/assets/js/story/mend.js";
import { afterAnswers, afterCheck, dueUnits, mark, questionsFor, tidy, SHORT, TERM_DAYS, UNIT_DAYS } from "../src/assets/js/story/check.js";
import { PITCH, isPitch, render, strikes, tuneOf } from "../src/assets/js/story/tune.js";
import { isBlocked } from "../src/assets/js/engine/wordfilter.js";

const B = process.env.BASE_URL || "", DAY = 864e5, J = JSON.stringify;
/* Whose pages may stand behind a sentence: public bodies, free to use. */
const PUBLIC = /^https:\/\/([\w-]+\.)*(gov|nih\.gov|nasa\.gov|nps\.gov|who\.int|europa\.eu|gov\.uk)\//;
/* One more, for Writing well alone (approved in the owner's place, December 24, 2026): its rules are those of
   one book, which is in the public domain, and no public body has its text. Nothing from a later edition.
   For what that book says little of, a federal manual of 1928 and a later printing of it that agrees, in the
   text of the scans that their office had made. How computers work has one old book as well, out of copyright,
   for the rule that true is 1 and false is 0: no public body's page was found that says so. And it has the
   standards of the Internet, pages of the body that keeps the web's, and a short history of the web, each
   by its own address. Music has a book of 1914 on how music is written down, and a French songbook of the
   nineteenth century, for its tune, and a dictionary of music of the 1880s on the round. No point about how sound behaves stands on the first alone (plans/music.md). */
const RFC = "https://www.rfc-editor.org/rfc/rfc";
const BOOKS = { music: ["https://www.gutenberg.org/ebooks/19499", "https://www.gutenberg.org/ebooks/42711", "https://en.wikisource.org/wiki/A_Dictionary_of_Music_and_Musicians/Round"], computers: ["https://www.gutenberg.org/ebooks/15114", `${RFC}1983`, `${RFC}791`, `${RFC}9293`, `${RFC}1034`, `${RFC}9110`, `${RFC}3986`, `${RFC}8446`, "https://www.w3.org/help/", "https://www.w3.org/MarkUp/Guide/", "https://www.w3.org/TR/webarch/", "https://home.cern/science/computing/the-birth-of-the-web/short-history-web/"], writing: ["https://en.wikisource.org/wiki/The_Elements_of_Style", "https://archive.org/details/123457_1928", "https://archive.org/details/123457_1973"] };
const MOST_WORDS = 16, MOST_KB = 25;
/* A word spoken of as a word stands in quotation marks, so that "They" comes right after a sentence is no
   mistake to the eye. In the subject about writing, a few shapes show one that is bare: a small word that opens
   a sentence and is followed as a name would be, and a small word after "say", "word", or their like. */
const SMALL = "they|they'll|because|it's|its|hers|theirs|yours|we|but|and|or|if|when|who|that|not|said|don't|men|women|womens|children|childrens|after|[a-z]+'s";
const BARE = [new RegExp(`(?:^|[.!?] )(?:${SMALL}) (?:is (?:already )?(?:a word|short)|means|says it|comes|goes|ends|joins|shows|and [a-z]+ are run)\\b`, "i"),
  /\bafter said that\b/i,
  new RegExp(`\\b(?:says?|(?:the|no) word|short for|such as|as in|the s of|between|begin with) (?:${SMALL}|it is)(?=[ ,.;?])(?! (?:is|was|are|were|the|a) )`, "i")];
const bareWord = (t) => { const x = t.replace(/"[^"]*"/g, "\"\""); return BARE.some((r) => r.test(x)); };
let pass = 0, fail = 0;
const chk = (ok, label, detail = "") => { console.log(`  ${ok ? "PASS" : "FAIL"}  ${label}${!ok && detail ? `\n        ${detail}` : ""}`); if (ok) pass++; else fail++; };

const UNITS = SUBJECTS.flatMap((s) => s.units.map((u, i) => ({ s, u, n: i + 1 })));
chk(new Set(UNITS.map((x) => x.u.id)).size === UNITS.length && UNITS.length > 0, "each unit has an id of its own");
const HEALTH = "If you are worried about your health, talk to a doctor or an adult you trust.";
chk(SUBJECTS.filter((s) => s.id === "body").every((s) => s.close === HEALTH), "a subject about the body ends each unit with whom to ask");
for (const { s, u } of UNITS) {
  const { story, scene } = u, lines = linesOf(story);
  console.log(`\n## ${s.title}: ${story.title}\nA. the words`);
  const uses = [...lines.map((l, i) => [l, u.lines[i]]), ...u.terms.map((t) => [t.term, t.from]), ...u.check.map((q) => [q.ask, q.from])];
  const bare = uses.filter(([, from]) => !from || !from.length || from.some((id) => !u.sources[id]));
  chk(!bare.length && u.lines.length === lines.length, "every sentence, term, and question names a source in the list", bare.map((x) => x[0]).join(" | "));
  const poor = Object.entries(u.sources).filter(([, x]) => !x.title || !x.publisher || !(PUBLIC.test(x.url) || (BOOKS[s.id] || []).includes(x.url)) || !/^\d{4}-\d\d-\d\d$/.test(x.read));
  chk(!poor.length, "each source has a title, a publisher, a public body's address, and its day", poor.map((x) => x[0]).join());
  const idle = Object.keys(u.sources).filter((id) => !uses.some(([, from]) => (from || []).includes(id)));
  chk(!idle.length, "and stands behind something", idle.join());
  chk(/^\d{4}-\d\d-\d\d$/.test(u.read.day) && /not written/.test(u.read.by) && Object.values(u.sources).every((x) => x.read <= u.read.day), "a second reader has signed, no earlier than the sources were read", J(u.read));
  const all = [...lines, ...u.terms.flatMap((t) => [t.term, t.means]), ...u.check.flatMap((q) => [q.ask, q.answer, q.why, q.seen || ""])].join(" ");
  chk(/^[\x20-\x7e]+$/.test(all), "a plain keyboard types all of it", (all.match(/[^\x20-\x7e]/g) || []).join(""));
  const long = lines.filter((l) => l.split(" ").length > MOST_WORDS);
  chk(!long.length, `no sentence is longer than ${MOST_WORDS} words`, long.join(" | "));
  const said = beatsOf(story).flatMap((b) => [b.say, b.look]).filter(Boolean).join(" ");
  const bad = `${all} ${said}`.split(/[^A-Za-z']+/).filter((w) => w && isBlocked(w));
  chk(!bad.length, "the word filter lets every word by", bad.join());

  if (s.id === "writing") {
    const told = [...lines, story.start.look, ...beatsOf(story).flatMap((b) => [b.say, b.look]), ...u.terms.map((t) => t.means), ...u.check.flatMap((q) => [q.ask, q.why])].filter(Boolean), names = told.filter(bareWord);
    chk(!names.length, "a word spoken of as a word stands in quotation marks", names.join(" | "));
  }

  console.log("B. the drawing");
  const unknown = beatsOf(story).flatMap((b) => Object.entries(b.set).filter(([k, v]) => !(k in story.start.set) || (String(v) !== String(story.start.set[k]) && !scene.css.includes(`[data-${k}="${v}"]`))).map((x) => x.join("=")));
  chk(!unknown.length, "its style sheet knows every state", unknown.join());
  chk(!stuckMoves(scene.css).length, "each movement it writes is one a browser shows", stuckMoves(scene.css).join(" | "));
  const beats = beatsOf(story); let w = 0;
  chk(lines.every((l) => { const from = w; w += l.split(" ").length; return beats.some((b) => b.say && b.after > from && b.after <= w); }) && beats.at(-1).look, "every sentence has a caption, and the last picture is told whole");
  chk(!/infinite/.test(scene.css) && scene.css.includes('[data-names="off"]') && scene.css.includes('[data-box="narrow"') && /class="(?:[^"]* )?[a-z]+-names"/.test(scene.svg), "nothing runs by itself, and the names can be taken away");
  const kb = gzipSync(J({ story, scene, unit: { ...u, story: 0, scene: 0 } }), { level: 9 }).length / 1024;
  chk(kb <= MOST_KB, `it weighs ${kb.toFixed(1)} KB compressed, at most ${MOST_KB}`);
  chk(isFresh(u.id, COVERS.find((c) => c.key === u.id)), "its small picture is of this drawing: npm run drawings");
  chk((u.scene.svg.match(/<svg\b/g) || []).length === 1, "it is one svg, with none inside it");

  console.log("C. the check");
  const wrong = u.check.filter((q) => !mark(q.answer, q).right || mark("", q).right || mark("I do not know", q).right || mark(q.ask.replace(/.*"(.+)".*/, "$1"), q).right || mark(q.seen || "", q).right);
  chk(!wrong.length, "each answer is right by its own keys, and the question's own words are not", wrong.map((q) => q.ask).join(" | "));
  const mends = mendsOf(story).map((m, i) => [m, lines[i]]).filter(([m]) => m);
  chk(mends.every(([m, l]) => m.fault && m.text.includes(m.fault) && m.text !== l && /^[\x20-\x7e]+$/.test(m.text)), "a sentence to be mended differs from the one typed, and its fault is in it", J(mends));
  const asks = u.check.filter((q) => q.mend);
  const badMend = asks.filter((q) => { const no = mark(q.seen, q), odd = mark(`${q.answer} Truly`, q); return !q.mend.includes(q.answer) || !q.mend.every((m) => mark(m, q).right && mark(m[0].toLowerCase() + m.slice(1).replace(/\.$/, ""), q).right) || no.right || no.unknown || odd.right || !odd.unknown || mark("the moon", q).unknown; });
  chk(!badMend.length, "a sentence at fault is never right, each answer listed is, and one that is not known is not called wrong", badMend.map((q) => q.seen).join(" | "));
  chk(u.check.every((q) => !q.part || (q.seen || "").length > 20), "a numbered part is told in words as well");
  if (story.tune) {
    const { notes, words, round } = story.tune, all = tuneOf(story), counted = all.filter((x) => x && x.at !== undefined);
    const lost = Object.keys(words).filter((w) => { const [l, i] = w.split("."); return !lines[l - 1] || (i !== "*" && !lines[l - 1].split(" ")[i - 1]); });
    chk(all.length === countWords(story) && !lost.length && notes.every(([n, d]) => isPitch(n) && d > 0) && Object.values(words).every((x) => x.split("+").every(isPitch) || ["loud", "soft", "long", "short", "knock", "drum", "rest"].includes(x)), "H. every word has its note, or its reason for having none", lost.join());
    /* A letter that stands alone is the name of a tone, but for an A that begins a sentence. */
    let at = 0;
    const mute = lines.flatMap((l) => l.split(" ").map((w, i) => [w.replace(/\W/g, ""), i, all[at++]])).filter(([w, i, x]) => /^[A-G]$/.test(w) && (i || w !== "A" ? !(x && x.how === "bare" && x.note[0] === w) : x && x.how === "bare"));
    chk(!mute.length, "H. a letter that names a tone sounds it", mute.map(([w]) => w).join());
    /* A round goes by beats, and its first voice ends the tune with the last word. */
    const beats = all.filter((x) => x && x.how === "round"), long = notes.reduce((n, x) => n + x[1], 0);
    chk(counted.length % notes.length === 0 && (round ? beats.length % long === 0 && beats.length === linesOf(story).slice(round.line - 1).join(" ").split(" ").length && beats.at(-1) === all.at(-1) : counted.at(-1) === all.at(-1)), "H. the last word sounds the last note of the tune", `${counted.length} notes of a tune of ${notes.length}`);
    /* The pitch of a string as it is heard: how long the wave takes to come round twenty times. */
    const off = [...new Set(all.filter(Boolean).flatMap((x) => strikes(x).map((y) => y.id)).filter((id) => isPitch(id.split(" ").at(-1))))].map((id) => {
      const n = id.split(" ").at(-1), x = render(id), at = (k) => { let sum = 0; for (let i = 8820; i < 26460; i++) sum += x[i] * x[i + k]; return sum; }, turn = (44100 * 20) / PITCH(n);
      let best = 0, k = 0;
      for (let j = Math.floor(turn * 0.97); j <= turn * 1.03; j++) { const a = at(j); if (a > best) { best = a; k = j; } }
      const [a, b, c] = [at(k - 1), best, at(k + 1)];
      return [id, 1200 * Math.log2(turn / (k + (a - c) / (2 * (a - 2 * b + c))))];
    });
    chk(off.every(([, cents]) => Math.abs(cents) < 3), "H. each string is in tune", off.map(([n, c]) => `${n} ${c.toFixed(1)}`).join());
  }
  /* A note on a staff: its height is its letter's, half a space for each, from the E of the bottom line; and what the
     words sound is on the staff they are typed under. */
  const drawn = [...scene.svg.matchAll(/data-tone="(\S+) (\S+) (\S+) (\S+)"/g)].map((m) => [m[1], ...m.slice(2).map(Number)]);
  if (drawn.length) {
    const step = (n) => "CDEFGAB".indexOf(n[0]) + 7 * n.at(-1) - 30, red = [...scene.css.matchAll(/\[data-at="([A-G]\d)"\] \.\w+-red\{opacity:1;transform:translate\([\d.]+px,([\d.]+)px\)/g)].map((m) => [m[1], Number(m[2]), drawn[0][2], drawn[0][3]]);
    const alone = [...new Set(tuneOf(story).filter((x) => x && x.how === "bare").map((x) => x.note))], up = [...new Set(red.map((x) => x[0]))].sort((a, b) => step(a) - step(b));
    const off = [...drawn, ...red].filter(([n, y, base, h]) => Math.abs(y - (base - step(n) * h)) > 0.11);
    chk(!off.length, "H. every note stands where its letter does", off.join(" | "));
    chk(alone.every((n) => (up.length ? up : drawn.map((x) => x[0])).includes(n)) && up.every((n, i) => !i || PITCH(n) > PITCH(up[i - 1])), "H. a letter that sounds is shown on the staff, and a higher note is a higher pitch", J([alone, up]));
  }
  chk(u.check.every((q) => !lines.some((l) => tidy(l) === tidy(q.ask)) && q.why && q.term), "no question repeats a sentence, and each says why");
}
{
  console.log("\n## The rules of an answer, and of coming back");
  const plain = ["They comes right after trains.", "Because says it all.", "It says it is.", "With no apostrophe, its shows an owner. It's means it is.", "Children is already a word for many.", "Such words as this, such as its or hers."];
  chk(plain.every(bareWord) && !["\"They\" comes right after a sentence about trains.", "A child says it well.", "The goat wags its tail.", "After it's done, they come home.", "If they come, we go."].some(bareWord), "a bare word spoken of is seen, and the same word at work is not", plain.filter((x) => !bareWord(x)).join(" | "));
  const Q = { keys: [[["nucleus"], ["no", "lack"]]], not: ["wall"] };
  chk(mark("Bacteria LACK a nucleus.", Q).right && mark("no nucleus", Q).right && !mark("nucleus", Q).right && !mark("no nucleus, a wall", Q).right, "key words decide, in any wording");
  chk(mark("no nucleous", Q).spelled === "nucleus" && !mark("no nukleuss", Q).right, "a slip is right and shown, and two in a short word are not");
  const M = { seen: "It rained, we went in.", mend: ["It rained; we went in.", "It rained. We went in."] };
  chk(mark("it rained; we went in", M).right && mark("It rained. We went in", M).right && !mark("It rained. we went in.", M).right && !mark("It rained, we went in.", M).right && !mark("It rained we went in", M).right, "in a whole sentence the marks and the capitals inside it count, and its first letter and last period do not");
  chk(mark("It rained, so we went in.", M).unknown && !mark("It rained, we went in", M).unknown && !mark("fish", M).unknown, "an answer made of its words may be right, and the fault itself is not");
  chk(mark(";", { keys: [[["semicolon"]]], alone: ";" }).right && !mark("a; b", { keys: [[["semicolon"]]], alone: ";" }).right, "a mark alone is an answer only by itself");
  const A = { seen: "One dogs bowl was empty.", mend: ["One dog's bowl was empty."] }, G = { seen: "The three girl's tent was dry.", mend: ["The three girls' tent was dry."] };
  chk(mark("One dog\u2019s bowl was empty", A).right && !mark("One dogs bowl was empty.", A).right && !mark("One dogs' bowl was empty.", A).right && !mark("The three girl's tent was dry.", G).right && mark("The three girls' tent was dry.", G).right && !mark("The womens choir sang.", { seen: "x", mend: ["The women's choir sang."] }).right, "an apostrophe is a mark, and leaving it out or moving it is no slip of spelling");
  chk(named("It rained, we ran.") === "It rained comma we ran period" && named("the seals' hats, a seal's hat") === "the seals apostrophe hats comma a seal apostrophe s hat" && named("He said, \"Go.\"") === "He said comma open quote Go period close quote", "the marks of a sentence at fault are said by name");
  let u = null, now = Date.parse("2026-12-23T12:00:00Z");
  u = afterCheck(u, { right: 5, of: 6, now });
  const first = (Date.parse(u.due) - now) / DAY; now = Date.parse(u.due); u = afterCheck(u, { right: 4, of: 4, now });
  const second = (Date.parse(u.due) - now) / DAY; now = Date.parse(u.due); u = afterCheck(u, { right: 4, of: 4, now });
  chk(first === UNIT_DAYS[0] && second === UNIT_DAYS[1] && u.due === null, "a check comes back twice", J([first, second, u]));
  let t = afterAnswers({}, "x", [{ term: "a", right: false }, { term: "b", right: true }], now), days = [];
  chk(J(Object.keys(t)) === '["x:a"]', "a word missed is remembered, and a word known is not");
  chk(!dueUnits({ x: u }, t, now).length && J(dueUnits({ x: u }, t, now + TERM_DAYS[0] * DAY)) === '["x"]', "then it brings the unit back by itself on its day");
  chk(questionsFor([{ term: "b" }, { term: "c" }, { term: "a" }, { term: "d" }, { term: "e" }], { again: true, terms: t, unit: "x" }).map((q) => q.term).join("") === "abcd".slice(0, SHORT), "missed words are asked first, and few of them");
  while (t["x:a"]) { days.push((Date.parse(t["x:a"].due) - now) / DAY); t = afterAnswers(t, "x", [{ term: "a", right: true }], now); }
  chk(J(days) === J(TERM_DAYS), "each right answer puts it further off, and the last lets it go", J(days));
}

if (!B) console.log("\n(BASE_URL not set: the browser half was skipped)");
else {
  const { chromium } = await import("./lib/gate-browser.mjs");
  const { readUntil } = await import("./lib/settled.mjs");
  const browser = await chromium.launch();
  const { s, u, n } = UNITS[0], TEXT = linesOf(u.story).join(" "), URL_ = `${B}/courses/unit/?c=${s.id}&u=${n}`;
  const open = async (ctx = {}, prefs = null) => {
    const c = await browser.newContext({ viewport: { width: 1280, height: 860 }, serviceWorkers: "block", ...ctx }), p = await c.newPage(), errors = [], sent = [];
    p.on("pageerror", (e) => errors.push(e.message));
    p.on("console", (m) => { if (m.type() === "error" && !(/ERR_CONNECTION_REFUSED/.test(m.text()) && /\/totals\/run$/.test(m.location().url || ""))) errors.push(m.text()); });
    p.on("request", (r) => { if (r.method() === "POST") sent.push(r.postData() || ""); });
    if (prefs) { await p.goto(`${B}/courses/`, { waitUntil: "load" }); await edit(p, { preferences: prefs }); }
    await p.goto(URL_, { waitUntil: "load" });
    await p.waitForSelector("#story[data-ready]");
    return { p, errors, sent, close: () => c.close() };
  };
  const edit = (p, more) => p.evaluate(async (m) => { const { updateActive } = await import("/assets/js/profiles.js"); updateActive((x) => { for (const [k, v] of Object.entries(m)) x[k] = { ...(x[k] || {}), ...v }; return x; }); }, more);
  const kept = (p) => p.evaluate(() => { const x = JSON.parse(localStorage.getItem("tt:profiles"))[0]; return { u: x.courseUnits || {}, t: x.courseTerms || {}, runs: (x.sessions || []).length }; });
  const read = (p) => p.evaluate(() => {
    const shown = (e) => !!e && e.getClientRects().length > 0, $ = (id) => document.getElementById(id), svg = document.querySelector("#story-picture svg"), names = svg.querySelector('[class$="-names"]');
    return { state: $("story").dataset.state, place: $("story-place").textContent, ask: $("unit-ask").textContent, told: $("unit-told").textContent, focus: document.activeElement.id, picture: shown($("story-picture")), names: getComputedStyle(names).opacity, describe: shown($("story-describe")), end: $("story-end-line").textContent, figs: [...document.querySelectorAll("#story-figs .story-fig")].map((e) => `${e.querySelector("dt").textContent}: ${e.querySelector("dd").textContent}`), look: [...document.querySelectorAll("#story-cards strong")].map((e) => e.textContent), known: [...document.querySelectorAll("#unit-known-list strong")].map((e) => e.textContent), wide: document.documentElement.scrollWidth <= innerWidth };
  });
  const toTerms = async (p) => { await p.click("#story-go"); await p.keyboard.type(TEXT, { delay: 4 }); return readUntil(() => read(p), (r) => r.state === "study" && r.ask); };
  const answer = async (p, t) => { await p.keyboard.type(t, { delay: 4 }); await p.keyboard.press("Enter"); const r = await read(p); await p.keyboard.press("Enter"); return r; };

  /* A few at a time: with a page or two for every unit, all of them at once keep a slow machine from opening any. */
  const inTurn = async (jobs, most = 6) => { const out = [], left = [...jobs.entries()]; await Promise.all(Array.from({ length: most }, async () => { for (let j = left.shift(); j; j = left.shift()) out[j[0]] = await j[1](); })); return out; };
  const parts = await inTurn([
    (async () => {
      const out = [], { p, errors, sent, close } = await open();
      const t = await toTerms(p);
      out.push([t.ask === u.terms[0].term && t.focus === "unit-answer" && t.picture, "D. the last sentence leads to the terms, with the keys in the field", J(t)]);
      for (const [i, x] of u.terms.entries()) { await readUntil(() => read(p), (r) => r.ask === x.term); await p.keyboard.type(x.term.toLowerCase(), { delay: 4 }); if (i === u.terms.length - 1) await readUntil(() => read(p), (r) => /^Question/.test(r.place)); }
      const q = await read(p);
      out.push([q.ask === u.check[0].ask && q.place === `Question 1 of ${u.check.length}` && q.focus === "unit-answer", "D. each term typed once leads to the next, and the last to the check", J(q)]);
      out.push([!q.picture && !q.describe, "D. in the check the drawing is gone, and Describe the picture with it", J(q)]);
      await p.keyboard.press("Enter");
      out.push([/Nothing typed yet/.test((await read(p)).told), "D. an empty answer is not marked"]);
      await p.click("#unit-hint");
      out.push([new RegExp(`First letter: ${u.check[0].answer[0]}`, "i").test((await read(p)).told) && (await read(p)).focus === "unit-answer", "D. First letter gives it, and the keys stay in the field"]);
      const marks = [];
      for (const [i, x] of u.check.entries()) {
        if (x.part) { const r = await readUntil(() => read(p), (v) => v.picture && v.names === "0"); out.push([r.picture && r.names === "0", `D. part ${x.part} is asked for on the drawing, without its name`, J(r)]); }
        const long = x.answer.split(" ").find((w) => w.length >= 7) || x.answer;
        marks.push(await answer(p, i === 0 ? "the moon" : i === 2 ? x.answer.replace(long, long.slice(0, 3) + long.slice(4)) : x.answer));
      }
      out.push([/^Not this time\./.test(marks[0].told) && marks[0].told.includes(u.check[0].why) && marks.slice(1).every((m) => /^Right\./.test(m.told)), "D. a wrong answer is told why, and the others are right", J(marks.map((m) => m.told))]);
      out.push([/It is spelled/.test(marks[2].told) && marks.every((m) => m.focus === "unit-next"), "D. a slip is right and its spelling shown; Next has the focus"]);
      const end = await read(p), k = await kept(p);
      out.push([end.state === "end" && end.focus === "story-end-title" && end.figs[0] === `Right: ${u.check.length - 1} of ${u.check.length}` && /^The check comes back on /.test(end.end) && end.names === "1", "D. the end says the count and the day it comes back", J(end)]);
      out.push([end.figs.length === 3 && /^Speed: /.test(end.figs[1]) && /^Accuracy: /.test(end.figs[2]) && J(end.look) === J([u.check[0].term]) && J(end.known) === J([...new Set(u.check.map((c) => c.term))].filter((t) => t !== u.check[0].term)), "D. with the speed and the accuracy of the sentences, what to look at again, and what is known", J(end)]);
      await p.click(".story-card");
      const there = await readUntil(() => p.locator("#story-moment").textContent(), (v) => v);
      out.push([there === stateAt(u.story, momentOf(u.story, u.check[0].term)).look, "D. a term pressed takes the picture back to the sentence that drew it", there]);
      out.push([J(Object.keys(k.t)) === J([`${u.id}:${u.check[0].term}`]) && k.u[u.id].right === u.check.length - 1 && k.runs === 1, "D. the count, the day, and the word missed are kept, and the sentences are one run", J(k)]);
      out.push([!J(k).includes("the moon") && !sent.some((x) => /moon|courseTerms/.test(x)), "D. what was typed is kept nowhere and sent nowhere"]);
      const says = await p.evaluate(() => { const e = document.getElementById("unit-close"); return e.hidden ? "" : e.textContent; });
      out.push([says === (s.close || ""), "D. the line that its subject ends with is there, and none where there is none", says]);
      const src = await p.evaluate(() => ({ line: document.getElementById("unit-read").textContent, n: document.querySelectorAll("#unit-sources li").length, a: document.querySelectorAll("#unit-sources a").length }));
      out.push([src.n === Object.keys(u.sources).length && src.a === Object.values(u.sources).filter((x) => !x.credit).length && src.line === `Checked against ${src.n} sources on ${new Date(`${u.read.day}T12:00:00`).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}`, "D. the sources stand at the end, with the day", J(src)]);

      await p.goto(`${B}/courses/`, { waitUntil: "load" });
      const row = () => p.locator(`[data-unit="${u.id}"] [data-unit-state]`).textContent();
      const badge = () => p.locator(`[data-unit="${u.id}"] [data-unit-state]`).getAttribute("data-unit-state");
      out.push([await row() === "Done" && await badge() === "done", "E. the unit's card has a check, whatever the count"]);
      out.push([await p.locator("#checks-back").isVisible(), "E. and with a unit done there is the switch that keeps checks from coming back"]);
      out.push([J(await p.evaluate(() => [...document.querySelectorAll("[data-subject-done]")].map((e) => e.getClientRects().length > 0))) === J(SUBJECTS.map((x) => x.id === s.id)), "E. a subject shows its count once a unit in it is done, and not before"]);
      const shelf = await p.evaluate(() => ({ done: [...document.querySelectorAll("[data-subject-done]")].map((e) => `${e.textContent} ${e.getAttribute("aria-label")}`), next: [...document.querySelectorAll('[data-unit-state="next"]')].map((e) => e.closest("[data-unit]").dataset.unit), one: [...document.querySelectorAll(".unit-card__title,.unit-card__mark")].every((e) => e.scrollWidth <= e.clientWidth + 1), open: document.querySelector("[data-subject]").open, tall: Math.max(...[...document.querySelectorAll(".subject__card")].map((e) => Math.round(e.getBoundingClientRect().height))), cards: [...document.querySelectorAll(".unit-card")].map((e) => [e.dataset.unit, [...e.querySelectorAll(".unit-card__pic img")].filter((i) => getComputedStyle(i).display !== "none").map((i) => new URL(i.src).pathname.split("/").at(-1)).join(), e.querySelectorAll("text").length]), groups: [...document.querySelectorAll(".subject__group")].map((e) => [e.textContent, e.nextElementSibling.children.length]), h1: document.querySelector("h1").textContent.trim() }));
      out.push([shelf.done[0] === `1/${SUBJECTS[0].units.length} 1 of ${SUBJECTS[0].units.length} units done` && J(shelf.next) === J(SUBJECTS.map((x) => x.units.find((y) => y.id !== u.id).id)) && shelf.one && shelf.tall <= 200, "E. the subject is one low card, and counts the units done, of those on the page, and the next one is marked", J(shelf.done)]);
      out.push([J(shelf.cards) === J(UNITS.map((x) => [x.u.id, `${x.u.id}-light.webp`, 0])) && J(shelf.groups) === J(SUBJECTS.flatMap((x) => x.groups.filter((g) => g.units.length > 1 || x.groups.length > 1).map((g) => [g.title, g.units.length]))) && shelf.h1 === "Subjects", "E. each unit stands by its own picture, which has no words, in groups named where they hold two or more", J(shelf)]);
      await edit(p, { courseUnits: { [u.id]: { ...k.u[u.id], due: "2026-01-01T00:00:00.000Z" } } });
      await p.reload({ waitUntil: "load" });
      out.push([await row() === "Check due", "E. and on its day, that the check is due"]);
      const card = p.locator("[data-subject] > summary").first(), isOpen = () => p.evaluate(() => document.querySelector("[data-subject]").open);
      out.push([shelf.open === (SUBJECTS.length === 1) && await isOpen() && await p.locator("[data-subject-due]").first().isVisible(), "E. a subject alone stands open, and so does one with a check due, which its card says"]);
      await card.focus();
      await p.keyboard.press("Enter");
      out.push([await readUntil(isOpen, (v) => !v) === false, "E. Enter folds it"]);
      await p.reload({ waitUntil: "load" });
      out.push([await readUntil(isOpen, (v) => !v) === false && await card.isVisible(), "E. and it is folded when the page is opened again"]);
      await card.click();
      await p.click("#checks-back");
      out.push([await row() !== "Check due" && await p.getAttribute("#checks-back", "aria-checked") === "false", "E. the switch stops it"]);
      await p.click("#checks-back");
      await p.goto(URL_, { waitUntil: "load" });
      await p.waitForSelector("#story[data-ready]");
      await p.click("#unit-again");
      const back = await read(p);
      out.push([back.place === `Question 1 of ${SHORT}` && back.ask === u.check[0].ask && back.focus === "unit-answer", "E. the unit opens on it, four questions, the word missed first", J(back)]);
      out.push([!errors.length, "no error on the way", errors.join(" | ")]);
      await close();
      return out;
    }),
    (async () => {
      const out = [], { p, close } = await open({ viewport: { width: 390, height: 480 }, hasTouch: true, isMobile: true, colorScheme: "dark" }, { saveResults: false });
      const cut = [], whole = async (id, what) => { const r = await p.evaluate((q) => { const e = document.getElementById(q); e.scrollIntoView({ block: "center" }); const b = e.getBoundingClientRect(); return { b: [b.left, b.right, b.top, b.bottom], ok: b.left >= 0 && b.right <= innerWidth && b.top >= 0 && b.bottom <= innerHeight && document.documentElement.scrollWidth <= innerWidth }; }, id); if (!r.ok) cut.push(`${what} ${J(r.b)}`); };
      await toTerms(p);
      for (const id of ["unit-ask", "unit-means", "unit-answer"]) await whole(id, `term ${id}`);
      await p.click("#unit-mark");
      for (const x of u.check) { for (const id of ["unit-ask", "unit-answer"]) await whole(id, x.ask); await p.focus("#unit-answer"); await p.keyboard.type(x.answer); await p.keyboard.press("Enter"); await whole("unit-told", `why: ${x.ask}`); await p.keyboard.press("Enter"); }
      out.push([!cut.length, "F. on a phone with its keyboard up each question, its field, and its answer can be read whole", cut.join(" | ")]);
      const k = await kept(p), end = await read(p);
      out.push([!Object.keys(k.u).length && !Object.keys(k.t).length && !/comes back/.test(end.end), "E. with Save results off nothing is kept, and nothing is promised", J([k, end.end])]);
      out.push([k.runs === 0, "E. and the sentences are no run", J(k)]);
      const roles = await p.evaluate(() => ({ told: document.getElementById("unit-told").getAttribute("role"), by: document.getElementById("unit-answer").getAttribute("aria-labelledby"), more: document.getElementById("unit-answer").getAttribute("aria-describedby") }));
      out.push([roles.told === "status" && roles.by === "unit-ask" && roles.more === "unit-means", "F. the field is named by its question, and the answer is spoken", J(roles)]);
      await p.goto(`${B}/courses/`, { waitUntil: "load" });
      await p.waitForSelector('[data-unit-state="next"]', { state: "attached" });
      out.push([!await p.locator("#checks-back").isVisible(), "E. before a unit is done there is no switch, since there is no check to come back"]);
      await close();
      return out;
    }),
    ...UNITS.slice(1).map(({ s: s2, u: u2, n: n2 }) => (async () => {
      /* Every other unit, typed and answered to its end on a small phone. */
      const c = await browser.newContext({ viewport: { width: 360, height: 640 }, serviceWorkers: "block" }), p = await c.newPage(), errors = [];
      p.on("pageerror", (e) => errors.push(e.message));
      await p.goto(`${B}/courses/unit/?c=${s2.id}&u=${n2}`, { waitUntil: "load" });
      await p.waitForSelector("#story[data-ready]");
      await p.click("#story-go");
      await p.keyboard.type(linesOf(u2.story).join(" "), { delay: 4 });
      await readUntil(() => read(p), (r) => r.state === "study" && r.ask);
      await p.click("#unit-mark");
      const parts = [], told = [];
      for (const q of u2.check) {
        if (q.part) { const r = await readUntil(() => read(p), (v) => v.picture && v.names === "0"); parts.push(r.picture && r.names === "0" && await p.evaluate((k) => { const f = document.getElementById("story-picture").getBoundingClientRect(); return [...document.querySelectorAll('#story-picture [class$="-tags"] text')].some((t) => { let e = t; while (e.id !== "story-picture") { if (getComputedStyle(e).opacity === "0") return false; e = e.parentElement; } const b = t.getBoundingClientRect(); return t.textContent === String(k) && b.left >= f.left && b.right <= f.right && b.top >= f.top && b.bottom <= f.bottom; }); }, q.part)); }
        told.push((await answer(p, q.answer)).told);
      }
      const end = await readUntil(() => read(p), (r) => r.state === "end");
      await c.close();
      return [
        [parts.every(Boolean), `D. ${u2.story.title}: each part asked for is numbered in view, without its name`, J(parts)],
        [told.every((t) => /^Right\./.test(t)) && end.figs[0] === `Right: ${u2.check.length} of ${u2.check.length}` && !end.look.length && end.wide && !errors.length, `D. ${u2.story.title}: it is typed and answered to its end on a small phone`, `${J(end)} ${errors.join()}`],
      ];
    })),
    ...UNITS.filter((x) => mendsOf(x.u.story).some(Boolean)).map(({ s: s3, u: u3, n: n3 }) => (async () => {
      /* A sentence to be mended: seen, said, and never typed. */
      const c = await browser.newContext({ viewport: { width: 390, height: 664 }, serviceWorkers: "block" }), p = await c.newPage(), out = [], name = u3.story.title;
      await p.goto(`${B}/courses/unit/?c=${s3.id}&u=${n3}`, { waitUntil: "load" });
      await p.waitForSelector("#story[data-ready]");
      await p.click("#story-go");
      const lines = linesOf(u3.story), all = mendsOf(u3.story), tall = [];
      const look = () => p.evaluate(() => { const on = [...document.querySelectorAll("#story-mend .is-now")], b = on[0] && on[0].getBoundingClientRect(), t = document.querySelector("#story-text").getBoundingClientRect(), pic = document.getElementById("story-picture").getBoundingClientRect(); return { n: on.length, text: on.map((e) => e.textContent).join(), fault: on.map((e) => e.querySelector("u").textContent).join(), whole: !b || (b.left >= 0 && b.right <= innerWidth && b.bottom <= t.top + 1 && b.top >= pic.bottom - 1 && b.bottom <= innerHeight), said: document.querySelector(".tt-sr-live").textContent, by: document.getElementById("story-mend-heard").textContent, tied: document.getElementById("story-input").getAttribute("aria-describedby").includes("story-mend-heard"), pic: Math.round(pic.height), typed: document.getElementById("story-text").textContent }; });
      let seen = true, told = true, detail = [];
      for (const [i, l] of lines.entries()) {
        const m = all[i], r = await readUntil(look, (v) => (m ? v.text === `${labelOf(m)} ${m.text}` : !v.n));
        tall.push(r.pic);
        if (m ? !(r.text === `${labelOf(m)} ${m.text}` && r.fault === m.fault && r.whole && !r.typed.includes(m.text)) : r.n) { seen = false; detail.push(J(r)); }
        const twice = m && i > 0 && all[i - 1] && all[i - 1].text === m.text;      // two lines of one page: said once, and not again
        if (twice ? !(r.by === heard(m) && r.said.split(heard(m)).length === 2) : m ? !(r.by === heard(m) && r.tied && r.said.includes(heard(m)) && !r.said.slice(r.said.lastIndexOf(heard(m)) + heard(m).length).trim().includes(" ")) : r.by) { told = false; detail.push(J([r.by, r.said.slice(-200)])); }
        if (m && m.talk && !twice) {
          /* Two speeches: Enter does nothing inside a line, and makes the break at its end. */
          await p.keyboard.type(l.slice(0, 9), { delay: 4 }); await p.keyboard.press("Enter"); await p.keyboard.type(l.slice(9), { delay: 4 }); await p.keyboard.press("Enter");
          const two = await readUntil(() => p.evaluate(() => { const [a, b] = [...document.querySelectorAll("#story-text .is-talk")].map((e) => e.getBoundingClientRect()); return { gap: b.top - a.bottom, left: a.left - b.left, on: document.getElementById("story-place").textContent, fault: document.querySelector("#story-mend .is-now u").getClientRects().length }; }), (v) => v.on.startsWith(`${i + 2} `));
          out.push([two.on.startsWith(`${i + 2} `) && two.gap > 8 && two.gap < 60 && Math.abs(two.left) < 1 && two.fault === 1, `G. ${name}: two speeches stand as two paragraphs, and Enter makes the break and nothing else`, J(two)]);
          continue;
        }
        await p.keyboard.type(i < lines.length - 1 ? `${l} ` : l, { delay: 4 });
      }
      out.push([seen, `G. ${name}: each sentence to be mended stands whole over its line on a phone, its fault underlined, and is not the text typed`, detail.join(" ")]);
      out.push([told, `G. ${name}: a screen reader hears it once, its marks by name, before the line`, detail.join(" ")]);
      out.push([new Set(tall).size === 1, `G. ${name}: the picture keeps its size as the lines change`, J(tall)]);
      await readUntil(() => read(p), (r) => r.state === "study" && r.ask);
      await p.click("#unit-mark");
      const asks = u3.check, told2 = [];
      for (const q of asks) {
        const field = await p.evaluate(() => ({ hint: !document.getElementById("unit-hint").hidden, means: document.getElementById("unit-means").textContent }));
        if (q.mend) out.push([!field.hint && field.means.includes(named(q.seen)), `G. ${name}: a sentence to mend has no first letter to ask for, and is said with its marks`, J(field)]);
        told2.push([q, (await answer(p, q.mend ? q.answer.replace(/ (\S+)$/, " truly $1") : q.answer)).told]);
      }
      const of = asks.filter((q) => !q.mend).length, end = await readUntil(() => read(p), (r) => r.state === "end");
      out.push([told2.every(([q, t]) => (q.mend ? t.startsWith("One right answer:") && t.includes(q.answer) && t.includes(q.why) && t.includes("You typed: ") && t.includes(" truly ") : /^Right\./.test(t))) && end.figs[0] === `Right: ${of} of ${of}` && !end.look.length, `G. ${name}: a sentence that is not known is shown a right one, is not called wrong, and is not counted`, J([told2.map((x) => x[1]), end.figs])]);
      await c.close();
      return out;
    })),
    ...UNITS.filter((x) => x.u.story.tune).flatMap(({ s: s4, u: u4, n: n4 }) => [true, false].map((on) => async () => {
      /* A tune, listened to where it leaves the page: which string starts, and when. */
      const c = await browser.newContext({ serviceWorkers: "block" }), p = await c.newPage(), name = u4.story.title, asked = [];
      p.on("request", (r) => { if (/story\/tune\.js/.test(r.url())) asked.push(r.url()); });
      if (!on) { await p.goto(`${B}/courses/`, { waitUntil: "load" }); await edit(p, { preferences: { storySounds: false } }); }
      await p.addInitScript(() => {
        window.__heard = []; window.__key = 0;
        addEventListener("keydown", () => { window.__key = performance.now(); }, true);
        const start = AudioBufferSourceNode.prototype.start;
        AudioBufferSourceNode.prototype.start = function (...a) { window.__heard.push({ print: this.buffer.getChannelData(0).slice(300, 340).join(), wait: performance.now() - window.__key }); return start.apply(this, a); };
      });
      await p.goto(`${B}/courses/unit/?c=${s4.id}&u=${n4}`, { waitUntil: "load" });
      await p.waitForSelector("#story[data-ready]");
      const all = tuneOf(u4.story), text = linesOf(u4.story).join(" "), want = all.filter(Boolean).flatMap((x) => strikes(x).map((y) => y.id));
      if (on) await readUntil(() => p.evaluate(() => performance.getEntriesByType("resource").some((r) => /story\/tune\.js/.test(r.name))), Boolean);
      await p.click("#story-go");
      await p.waitForTimeout(600);
      const first = text.indexOf(" ");
      await p.keyboard.type(text.slice(0, first - 1), { delay: 8 });
      await p.keyboard.type("#", { delay: 8 });
      const early = await p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r(window.__heard.length)))));
      await p.keyboard.type(text.slice(first - 1, first + 1), { delay: 8 });
      for (let i = 0; i < 2; i++) await p.keyboard.press("Backspace");
      /* The first dozen words with a rest after each, so that the wait is the last letter's own; then all the rest. */
      const some = text.slice(first - 1).split(" "), slow = some.slice(0, 12);
      for (const w of slow) { await p.keyboard.type(w, { delay: 8 }); await p.waitForTimeout(70); await p.keyboard.type(" "); }
      const heardSlow = await p.evaluate(() => window.__heard.length);
      await p.keyboard.type(some.slice(12).join(" "), { delay: 8 });
      await readUntil(() => read(p), (r) => r.state === "study" && r.ask);
      const loads = asked.length;
      const got = await p.evaluate(async (ids) => {
        const m = await import("/assets/js/story/tune.js"), of = new Map(ids.map((id) => [m.render(id).slice(300, 340).join(), id]));
        return window.__heard.map((h) => [of.get(h.print) || "?", h.wait]);
      }, [...new Set(want)]);
      await c.close();
      if (!on) return [[!got.length && !loads, `H. ${name}: with the sounds off nothing sounds, and nothing of the tune is loaded`, J([got.length, asked])]];
      const waits = got.slice(1, heardSlow).map((g) => g[1]).sort((a, b) => a - b), half = waits[Math.floor(waits.length / 2)];
      return [
        [J(got.map((g) => g[0])) === J(want), `H. ${name}: typed, each word sounds its own note once, and each as it should`, J([got.map((g) => g[0]).join(" "), want.join(" ")])],
        [early === 0, `H. ${name}: a wrong key sounds nothing`, String(early)],
        [half < 40, `H. ${name}: a note comes with the word's last key, in the frame after it`, `half of them within ${half && half.toFixed(1)} ms`],
      ];
    })),
    ...UNITS.filter((x) => x.u.story.tune && x.u.story.tune.round).map(({ s: s5, u: u5, n: n5 }) => async () => {
      /* The round once more, in even time, from the last page (story/hear-round.js). */
      const c = await browser.newContext({ serviceWorkers: "block" }), p = await c.newPage(), name = u5.story.title;
      await p.goto(`${B}/courses/`, { waitUntil: "load" });
      await edit(p, { courseUnits: { [u5.id]: { typed: "2026-12-01T00:00:00.000Z" } } });
      await p.addInitScript(() => {
        window.__heard = [];
        const start = AudioBufferSourceNode.prototype.start;
        AudioBufferSourceNode.prototype.start = function (at) { window.__heard.push([this.buffer.getChannelData(0).slice(300, 340).join(), at]); return start.call(this, at); };
      });
      await p.goto(`${B}/courses/unit/?c=${s5.id}&u=${n5}`, { waitUntil: "load" });
      await p.waitForSelector("#story[data-ready]");
      await p.click("#unit-again");
      for (let r = await read(p); r.state === "study"; r = await read(p)) await answer(p, u5.check.find((x) => x.ask === r.ask).answer);
      const button = p.locator("#unit-hear"), beat = () => p.evaluate(() => Number(document.querySelector("#story-picture svg").dataset.beat));
      const there = await readUntil(() => button.isVisible(), Boolean), all = tuneOf(u5.story).filter((x) => x && x.how === "round"), last5 = await beat();
      await button.click();
      const says = await button.textContent(), begun = await readUntil(beat, (v) => v === 1);
      await readUntil(() => button.textContent(), (v) => v !== "Stop", { timeout: (all.length + 12) * 500 });
      const after = [await button.textContent(), await beat()], want = all.flatMap((x) => strikes(x).map((y) => [y.id, (x.beat + y.late) * 0.5]));
      const got = await p.evaluate(async (ids) => {
        const m = await import("/assets/js/story/tune.js"), of = new Map(ids.map((id) => [m.render(id).slice(300, 340).join(), id]));
        return window.__heard.map(([print, at]) => [of.get(print) || "?", at - window.__heard[0][1]]);
      }, [...new Set(want.map((x) => x[0]))]);
      await button.click();
      await readUntil(beat, (v) => v === 2);
      await button.click();
      const stopped = [await button.textContent(), await readUntil(beat, (v) => v === last5), await p.evaluate(() => window.__heard.length)];
      await p.waitForTimeout(900);
      const quiet = await p.evaluate(() => window.__heard.length);
      await p.click("#story-sound");
      const off = await button.isVisible();
      await c.close();
      return [
        [there && says === "Stop" && begun === 1 && J(after) === J(["Hear the round", last5]), `H. ${name}: the round is heard again from the last page, and the picture follows and comes back`, J([there, says, begun, after, last5])],
        [got.length === want.length && got.every(([id, at], i) => id === want[i][0] && Math.abs(at - want[i][1]) < 0.002), `H. ${name}: each voice in even time, half a second to a beat`, J(got.filter(([id, at], i) => !want[i] || id !== want[i][0] || Math.abs(at - want[i][1]) >= 0.002).slice(0, 4))],
        [stopped[0] === "Hear the round" && stopped[1] === last5 && quiet === stopped[2] && !off, `H. ${name}: it can be stopped, and with the sounds off it is not offered`, J([stopped, quiet, off])],
      ];
    }),
    (async () => {
      const out = [];
      for (const theme of ["light", "dark"]) {
        const c = await browser.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block", colorScheme: theme }), p = await c.newPage(), asked = [];
        await p.goto(`${B}/courses/`, { waitUntil: "load" });
        await p.evaluate((t) => localStorage.setItem("tt:theme", t), theme);
        p.on("request", (r) => { if (/img\/drawings\//.test(r.url())) asked.push(new URL(r.url()).pathname.split("/").at(-1)); });
        const page = await p.goto(`${B}/courses/`, { waitUntil: "load" }), kb = (await page.body()).length / 1024;
        await p.waitForTimeout(700);
        const covers = SUBJECTS.map((x) => `${x.units[0].id}-${theme}.webp`), first = [...asked], one = SUBJECTS[1];
        out.push([kb < 150 && first.length > 0 && first.every((f) => covers.includes(f)), `I. ${theme}: the page is light, and asks for no picture of a folded unit, and for none of the other theme`, `${kb.toFixed(0)} KB, ${first.filter((f) => !covers.includes(f)).join()}`]);
        await p.evaluate(() => { window.__moved = 0; new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__moved += e.value; }).observe({ type: "layout-shift", buffered: true }); });
        await p.locator(`[data-subject="${one.id}"] > summary`).click();
        const drawn = await readUntil(() => p.evaluate((id) => [...document.querySelectorAll(`[data-subject="${id}"] .unit-card img`)].filter((e) => getComputedStyle(e).display !== "none" && e.complete && e.naturalWidth).length, one.id), (n) => n === one.units.length);
        out.push([drawn === one.units.length && asked.every((f) => f.endsWith(`-${theme}.webp`)) && await p.evaluate(() => window.__moved) < 0.01, `I. ${theme}: a subject opened shows every unit's picture, and nothing moves`, `${drawn} of ${one.units.length}`]);
        await c.close();
      }
      {
        /* A unit's name stands on its page before a script of it has come, and the script writes the same. */
        const c = await browser.newContext({ serviceWorkers: "block" }), p = await c.newPage(), at = `${B}/courses/unit/?c=${SUBJECTS[1].id}&u=2`;
        const read2 = () => p.evaluate(() => [document.getElementById("story-title").textContent, document.getElementById("story-by").textContent.trim()]);
        await p.route(/pages\/story-boot\.js/, (r) => r.abort());
        await p.goto(at, { waitUntil: "load" });
        const early = await read2();
        await p.unroute(/pages\/story-boot\.js/);
        await p.goto(at, { waitUntil: "load" });
        await p.waitForSelector("#story[data-ready]");
        const late = await read2();
        out.push([early[0] === SUBJECTS[1].units[1].story.title && J(early) === J(late), "I. a unit's name comes with its page, as the script writes it", J([early, late])]);
        await c.close();
      }
      return out;
    }),
    (async () => {
      const c = await browser.newContext({ serviceWorkers: "block" }), p = await c.newPage();
      await p.goto(`${B}/courses/unit/?c=biology&u=99`, { waitUntil: "load" });
      const said = await readUntil(() => p.evaluate(() => { const e = document.getElementById("story-missing"); return e.hidden ? "" : e.textContent; }), (t) => t);
      await p.goto(`${B}/menu/learn/`, { waitUntil: "load" });
      const link = await p.locator('main a[href="/courses/"]').count();
      await c.close();
      return [[/no unit at this address/.test(said), "D. an address with no unit says so", said], [link > 0, "D. Learn leads to Subjects"]];
    }),
    ...SUBJECTS.filter((x) => x.close).map((x) => (async () => {
      const c = await browser.newContext({ serviceWorkers: "block" }), p = await c.newPage(), said = [];
      for (const n of x.units.map((_, i) => i + 1)) {
        await p.goto(`${B}/courses/unit/?c=${x.id}&u=${n}`, { waitUntil: "load" });
        await p.waitForSelector("#story[data-ready]");
        said.push(await p.evaluate(() => { const e = document.getElementById("unit-close"); return e.hidden ? "" : e.textContent; }));
      }
      await c.close();
      return [[said.every((y) => y === x.close), `D. every unit of ${x.title} ends with its subject's line`, J(said)]];
    })),
  ]);
  console.log("\n## The page");
  for (const row of parts.flat()) chk(...row);
  await browser.close();
}
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
