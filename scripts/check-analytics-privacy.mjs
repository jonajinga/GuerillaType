/* Analytics privacy: a text of your own is never named to the server.

   The rule this file defends is the one written at the top of
   src/assets/js/analytics.js: only mode names, structural keys, numeric
   metrics and STABLE PUBLIC identifiers may be sent. A custom text has
   none of those. Its slug is "custom:c_9f3a1b", its id is minted on the
   device, its title is whatever the reader called their own document,
   and its body is theirs.

   What must hold:

     A. The bundled Alice sample seeds itself on /texts/ with an
        app-minted id (c_...) and a title -- the fixtures for everything
        below are the real ones the app makes, not ones a gate invented.
     B. Read by chapter (?book=custom:<id>&ch=0&page=0) the run is
        internally "book" mode and state.bookSlug IS the private id.
        session_start must report the KIND ("custom"), which is the
        substitution book_completion has always made.
     C. The old address, ?mode=custom&custom=<id>&seg=0, goes on to the
        reader (release 486), so what it sends is what the reader sends:
        the kind, never the id, on a second URL shape.
     D. A part typed to the end, with deliberate errors, must not
        emit worst_char or worst_word -- those props are a character and
        a word cut straight out of the target, so for an import they are
        a piece of the reader's document. worst_finger / finger_acc must
        STILL fire, which is what proves the suppression is aimed at the
        two text-derived events and is not the block failing to run.
     E. A real library book (?book=alice-in-wonderland) must still carry
        its public slug, and a public wordlist run must still emit
        worst_char and worst_word. Without those two, this file would
        pass just as happily against a build that deleted the props, or
        deleted analytics altogether.
     F. mode / lang / quote / drill arrive in the query string and are
        echoed by session_start. Free text there (?quote=SECRET%20ZEBRA)
        must be reported as "other" rather than forwarded.
     G. The sweep: across every event recorded in B, C and D, no prop
        value contains "custom:", the id in any shape, or the text's
        title. Plus, across every phase including E, no "custom:" and no
        c_-shaped id at all.
     H. A source-level tripwire over every Analytics.*() / emit() call
        site in src/assets/js, so a NEW leak in a file this driver never
        visits still fails the gate.
     I. The umami script tag in the BUILT html carries
        data-exclude-search and data-exclude-hash. Props are only half of
        what leaves the page: the tracker sends the url with every event,
        and without those attributes the query string (?book=custom:<id>)
        and the fragment (a shared result keeps the typed text there) go
        with it.

   E, E2 and D's "still fires" half are the anti-vacuity checks. A gate that
   only asserts absence passes when the feature is deleted.

   Usage:
     OG_SKIP=1 npm run build      # not optional: this reads _site
     npm run analytics-privacy
*/
import { createServer } from "node:http";
import { readFile, readdir, stat } from "node:fs/promises";
import { createHash } from "node:crypto";
import { extname, join, normalize, resolve } from "node:path";
import { chromium } from "./lib/gate-browser.mjs";

/* Port from the task id, not from habit. 8080 is never ours. */
const TASK = "analytics-custom-id";
const PORT = Number(process.env.PORT)
  || 8100 + ([...TASK].reduce((a, c) => a + c.charCodeAt(0), 0) % 600);
const ROOT = resolve("_site");

let pass = 0, fail = 0;
const chk = (ok, name, extra = "") => {
  console.log(`  ${ok ? "PASS" : "FAIL"}  ${name}${extra ? "  " + extra : ""}`);
  ok ? pass++ : fail++;
};
process.on("unhandledRejection", (err) => {
  console.log(`  FAIL  unhandled rejection — ${err && err.message ? err.message : err}`);
  console.log("\nRUN ABORTED — the counts below are partial.");
  process.exit(1);
});

// ---------------------------------------------------------------- server
const TYPES = {
  ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8", ".svg": "image/svg+xml",
  ".png": "image/png", ".jpg": "image/jpeg", ".webp": "image/webp",
  ".woff2": "font/woff2", ".txt": "text/plain; charset=utf-8",
  ".ico": "image/x-icon", ".xml": "application/xml; charset=utf-8",
};
try {
  await stat(join(ROOT, "practice", "index.html"));
} catch {
  console.log("  FAIL  _site is not built — run `OG_SKIP=1 npm run build` first");
  process.exit(1);
}
const server = createServer(async (req, res) => {
  try {
    const p = decodeURIComponent(new URL(req.url, "http://x").pathname);
    let file = join(ROOT, normalize(p).replace(/^(\.\.[/\\])+/, ""));
    try {
      if ((await stat(file)).isDirectory()) file = join(file, "index.html");
    } catch {
      if (!extname(file)) file += ".html";
    }
    const body = await readFile(file);
    res.writeHead(200, { "content-type": TYPES[extname(file)] || "application/octet-stream" });
    res.end(body);
  } catch {
    res.writeHead(404, { "content-type": "text/plain" });
    res.end("not found");
  }
});
await new Promise((ok, no) => {
  server.on("error", no);
  server.listen(PORT, "127.0.0.1", ok);
}).catch((e) => {
  console.log(`  FAIL  could not bind 127.0.0.1:${PORT} — ${e.code || e.message}`);
  console.log("\nRUN ABORTED — refusing to share a port with something else.");
  process.exit(1);
});
const B = `http://127.0.0.1:${PORT}`;

/* Prove what is answering before believing anything it says. A verifier
   in this project once tested another session's build for a full run
   because a port that was already taken still returned a perfectly good
   page. Two probes: the page is this project's, and the JS file this
   whole gate is about is byte-for-byte the one in _site here. */
const probe = await fetch(B + "/practice/").then((r) => r.text()).catch(() => "");
const isThisProject = /<title>[^<]*GuerillaType<\/title>/.test(probe)
  && /id=["']?tt-stage["'\s>]/.test(probe);
chk(isThisProject, `server on ${PORT} is this project's /practice/`);
const md5 = (b) => createHash("md5").update(b).digest("hex");
const servedJs = await fetch(B + "/assets/js/pages/practice-boot.js")
  .then((r) => r.arrayBuffer()).then((b) => md5(Buffer.from(b))).catch(() => "");
const localJs = await readFile(join(ROOT, "assets/js/pages/practice-boot.js"))
  .then(md5).catch(() => "");
const sameBuild = !!servedJs && servedJs === localJs;
chk(sameBuild, "and it is serving THIS worktree's practice-boot.js", `${servedJs.slice(0, 8)} vs ${localJs.slice(0, 8)}`);
if (!isThisProject || !sameBuild) {
  console.log("\nRUN ABORTED — refusing to test something that is not this build.");
  server.close();
  process.exit(1);
}

// ---------------------------------------------------------------- browser
const browser = await chromium.launch();
const context = await browser.newContext({
  viewport: { width: 1366, height: 900 },
  serviceWorkers: "block",
  hasTouch: false,
});
/* Stand in for umami before any module runs, so analytics.js finds it
   and track() takes its real path. Every call is recorded with its
   props. addInitScript runs per document, so the array starts empty on
   every navigation -- which is what makes one page load one phase. */
await context.addInitScript(() => {
  window.__ttEvents = [];
  window.umami = { track: (name, props) => { window.__ttEvents.push({ name, props: props || {} }); } };
});
const page = await context.newPage();
page.on("pageerror", (e) => console.log("  PAGEERROR:", String(e).slice(0, 200)));

async function bail(msg) {
  chk(false, msg);
  console.log("\nRUN ABORTED — the counts below are partial.");
  await browser.close().catch(() => {});
  server.close();
  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(1);
}
const waitOr = async (fn, msg, timeout = 15000) => {
  try { await fn(timeout); return true; }
  catch { await bail(msg); return false; }
};

const events = () => page.evaluate(() => window.__ttEvents.slice());
const namesOf = (evs) => evs.map((e) => e.name);
const find = (evs, name) => evs.filter((e) => e.name === name);
const surfaceText = () => page.$$eval(".tt-char", (els) =>
  els.map((e) => (e.classList.contains("tt-char--space") ? " " : e.textContent)).join(""));

/* Open a practice URL and wait for real characters on the surface. */
async function openPractice(qs, label) {
  await page.goto(`${B}/practice/?${qs}`, { waitUntil: "networkidle" });
  await waitOr((t) => page.waitForSelector(".tt-char", { timeout: t }), `${label} rendered its text`);
  await page.click(".tt-stage").catch(() => {});
  return surfaceText();
}

/* Two wrong keys, inside words, at 70 ms/key. Wrong keys matter: the
   worst_char / worst_word block only runs when the finished result
   carries errored cursors, so a clean run would "pass" the absence
   checks in D without ever reaching the code they are about. 70 ms/key
   matters too — the engine flags anything over 285 wpm as suspect. */
function wrongKeyPlan(target) {
  const spots = [];
  const re = /[A-Za-z]{4,}/g;
  let m;
  while ((m = re.exec(target)) && spots.length < 2) spots.push(m.index + 1);
  return spots;
}
async function typeWithTwoErrors(target, delay = 70) {
  const spots = wrongKeyPlan(target);
  let i = 0;
  for (const ch of target) {
    if (spots.includes(i)) await page.keyboard.type(ch.toLowerCase() === "q" ? "z" : "q", { delay });
    else await page.keyboard.type(ch, { delay });
    i++;
  }
  return spots.length;
}

// ================================================================ A
console.log("\nA. the bundled sample, seeded by the app itself");
/* The id has to be one the app minted, not one the gate wrote into
   localStorage: the whole question is what the app does with its own
   private identifiers. */
await page.goto(B + "/texts/", { waitUntil: "domcontentloaded" });
await page.evaluate(async () => {
  localStorage.clear();
  for (const name of ["tt-custom", "tt-texts"]) await new Promise((r) => {
    const q = indexedDB.deleteDatabase(name);
    q.onsuccess = q.onerror = q.onblocked = () => r();
  });
});
await page.goto(B + "/texts/", { waitUntil: "domcontentloaded" });
await waitOr((t) => page.waitForSelector(".saved-item", { timeout: Math.max(t, 20000) }),
  "A. the sample seeded itself into an empty list");
/* Since release 191 a first visit stores nothing: the sample is offered,
   and saved, with its id minted by the app, when the person keeps it. */
if (await page.locator('[data-action="sample-keep"]').count()) {
  await page.locator('[data-action="sample-keep"]').click();
  await page.waitForFunction(() => JSON.parse(localStorage.getItem("tt:custom-texts") || "[]").some((x) => x && x.sample), null, { timeout: 20000 }).catch(() => {});
}
const sample = await page.evaluate(() => {
  const list = JSON.parse(localStorage.getItem("tt:custom-texts") || "[]");
  const it = list.find((x) => x && x.sample) || list[0] || null;
  return it ? { id: it.id, title: it.title, segCount: it.segCount || 0, chapCount: it.chapCount || 0 } : null;
});
chk(!!sample && /^c_[a-z0-9]{4,}/i.test(sample.id || ""), "A. it has an app-minted id", JSON.stringify(sample && sample.id));
chk(!!sample && !!sample.title, "A. and a title of its own", JSON.stringify(sample && sample.title));
chk(!!sample && sample.chapCount > 1 && sample.segCount > 1,
  "A. and has chapters and parts to read",
  `chapters=${sample && sample.chapCount} parts=${sample && sample.segCount}`);
if (!sample || !sample.id || !sample.title) await bail("A. no sample to test with");
const SLUG = `custom:${sample.id}`;

/* Everything that must never reach analytics, in every shape it could
   arrive in. The percent-encoded form is here because the first version
   of the share gate's leak check passed against a live leak: the id was
   in the payload as "custom%3Ac_tdwho2" and a raw substring search for
   "custom:" did not see it. */
const TITLE_WORDS = String(sample.title).toLowerCase().split(/[^a-z0-9]+/i).filter((w) => w.length >= 4);
chk(TITLE_WORDS.length >= 2, "A. its title has words distinctive enough to search for", TITLE_WORDS.join(","));

// ---------------------------------------------------------------- phases
const phases = {};
async function snapshot(key) {
  const evs = await events();
  phases[key] = evs;
  return evs;
}

// ================================================================ B
console.log("\nB. the same text read by chapter: ?book=custom:<id>&ch=0&page=0");
let chapText = await openPractice(`book=${encodeURIComponent(SLUG)}&ch=0&page=0`, "B. chapter 1 page 1");
/* The surface can show a short placeholder before the page's text
   arrives; under load the check below read that. Wait for the page. */
if (chapText.length <= 200) {
  await page.waitForFunction(() => document.querySelectorAll(".tt-char").length > 200, null, { timeout: 15000 }).catch(() => {});
  chapText = await surfaceText();
}
chk(chapText.length > 200, "B. a real page of the reader's own text is on the surface", `${chapText.length} chars`);
/* Forty characters with two wrong keys in them, not four correct ones.
   The first version of this phase typed "Alic" into a page that opens
   "Alice was beginning to get very tired…" -- four correct keys, no
   errored cursors, so the whole weakest-spot block was skipped and the
   worst_word absence below was an absence of nothing. A verifier proved
   it: isOwnText() mutated to drop its chapter half still passed 49/0
   while a real chapter run leaked worst_word {"word":"alice"}. */
/* At 140 ms a key the forty take 5.6 seconds: a run ended early is saved,
   and reported, only with 20 keystrokes and 5 seconds of typing
   (typing-engine.js MIN_COUNTED_KEYS, MIN_COUNTED_MS). */
const chapErrs = await typeWithTwoErrors(chapText.slice(0, 40), 140);
chk(chapErrs === 2, "B. two wrong keys were typed inside words", `${chapErrs} spots`);
await page.keyboard.press("Escape");
await waitOr((t) => page.waitForSelector("#tt-results:not([hidden]):not([data-guard])", { timeout: t }),
  "B. Esc ended the run and the card is up");
const bEv = await snapshot("chapter");
const bStart = find(bEv, "session_start")[0];
chk(!!bStart, "B. session_start was recorded", namesOf(bEv).join(","));
chk(!!find(bEv, "session_finish").length, "B. and an end-of-run event was recorded");
chk(!!bStart && bStart.props.bookSlug === "custom",
  'B. session_start reports the KIND ("custom"), not the private slug',
  bStart ? JSON.stringify(bStart.props.bookSlug) : "");
/* The chapter half of isOwnText(), made load-bearing. finger_acc and
   worst_finger come out of the same block as the two suppressed events,
   so their presence is what proves the block ran at all. */
chk(!!find(bEv, "finger_acc").length, "B. the weakest-spot block ran (finger_acc fired)");
chk(!!find(bEv, "worst_finger").length, "B. and worst_finger fired — a finger name is layout, not text");
chk(!find(bEv, "worst_word").length, "B. no worst_word: a chapter of your own text is still your text",
  JSON.stringify(find(bEv, "worst_word").map((e) => e.props)));
chk(!find(bEv, "worst_char").length, "B. no worst_char, for the same reason",
  JSON.stringify(find(bEv, "worst_char").map((e) => e.props)));
const bCompletion = find(bEv, "book_completion")[0];
chk(!!bCompletion && bCompletion.props.book === "custom",
  "B. book_completion still reports the kind too",
  bCompletion ? JSON.stringify(bCompletion.props.book) : "no book_completion");

// ================================================================ C
console.log("\nC. the same text by its old address: ?mode=custom&custom=<id>&seg=0");
const segText = await openPractice(`mode=custom&custom=${encodeURIComponent(sample.id)}&seg=0`, "C. part 0");
chk(segText.length > 40, "C. part 0 is on the surface", `${segText.length} chars`);
/* A run that counts when Esc ends it: 24 keys over about 5.5 seconds. */
await page.keyboard.type(segText.slice(0, 24), { delay: 240 });
await page.keyboard.press("Escape");
await waitOr((t) => page.waitForSelector("#tt-results:not([hidden]):not([data-guard])", { timeout: t }),
  "C. Esc ended the run and the card is up");
const cEv = await snapshot("segment");
chk(/book=custom/.test(page.url()), "C. the old address went on to the reader", page.url().split("?")[1] || "");
const cStart = find(cEv, "session_start")[0];
chk(!!cStart, "C. session_start was recorded", namesOf(cEv).join(","));
chk(!!find(cEv, "session_finish").length, "C. and an end-of-run event was recorded");
chk(!!cStart && cStart.props.bookSlug === "custom" && !JSON.stringify(cStart.props).includes(sample.id),
  "C. it names the kind of book, and never the text's id", cStart ? JSON.stringify(cStart.props.bookSlug) : "");
chk(!!cStart && cStart.props.mode === "book",
  "C. and says the mode was book, as the reader does", cStart ? JSON.stringify(cStart.props.mode) : "");

// ================================================================ D
console.log("\nD. a short part typed to the end, with two deliberate errors");
/* Which segment: the shortest one long enough to be a real run. At
   70 ms/key a 500-character segment is 35 seconds of gate, and the
   point of this phase is what fires at the end, not endurance. */
const segLens = await page.evaluate(async (id) => {
  const m = await import("/assets/js/engine/custom-text.js");
  const segs = await m.getSegments(id);
  return segs.map((s) => String(s).length);
}, sample.id);
let pick = -1;
segLens.forEach((len, i) => {
  if (len < 80 || len > 460) return;
  if (pick === -1 || len < segLens[pick]) pick = i;
});
chk(pick >= 0, "D. there is a segment short enough to finish at 70 ms/key",
  pick >= 0 ? `seg ${pick}, ${segLens[pick]} chars of ${segLens.length}` : `lengths ${segLens.slice(0, 5).join(",")}…`);
if (pick < 0) await bail("D. no finishable segment");
const dText = await openPractice(`mode=custom&custom=${encodeURIComponent(sample.id)}&seg=${pick}`, `D. segment ${pick}`);
const errs = await typeWithTwoErrors(dText);
chk(errs === 2, "D. two wrong keys were typed inside words", `${errs} spots`);
await waitOr((t) => page.waitForSelector("#tt-results:not([hidden]):not([data-guard])", { timeout: Math.max(t, 20000) }),
  "D. the segment was typed to the end and the card is up");
await page.waitForTimeout(250);
const dEv = await snapshot("finished");
chk(!!find(dEv, "session_start").length, "D. session_start was recorded", namesOf(dEv).join(","));
const dFinish = find(dEv, "session_finish")[0];
chk(!!dFinish, "D. and session_finish — a clean finish, not a stop");
chk(!!dFinish && dFinish.props.stopped === false, "D. the run really did finish",
  dFinish ? `stopped=${dFinish.props.stopped}` : "");
/* The anti-vacuity half. These two fire from inside the same block the
   suppressed ones live in, and only when the run produced errored
   cursors — so their presence proves the block ran and had something to
   report, and the absence below is a decision rather than dead code. */
chk(!!find(dEv, "finger_acc").length, "D. the weakest-spot block ran (finger_acc fired)");
chk(!!find(dEv, "worst_finger").length, "D. and worst_finger fired — a finger name is layout, not text");
chk(!find(dEv, "worst_word").length, "D. no worst_word: that word is cut out of the reader's document",
  JSON.stringify(find(dEv, "worst_word").map((e) => e.props)));
chk(!find(dEv, "worst_char").length, "D. no worst_char, for the same reason",
  JSON.stringify(find(dEv, "worst_char").map((e) => e.props)));

// ================================================================ E
console.log("\nE. a real library book still says which book it was");
/* Without this, every check above would pass against a build that sent
   no analytics at all, or dropped bookSlug for everything. */
const libText = await openPractice("book=alice-in-wonderland&ch=0&page=0", "E. a library chapter");
chk(libText.length > 200, "E. a library page is on the surface", `${libText.length} chars`);
await page.keyboard.type("Alic", { delay: 70 });
await page.waitForTimeout(150);
const eEv = await snapshot("library");
const eStart = find(eEv, "session_start")[0];
chk(!!eStart, "E. session_start was recorded", namesOf(eEv).join(","));
chk(!!eStart && eStart.props.bookSlug === "alice-in-wonderland",
  "E. and it carries the PUBLIC slug — the substitution is not blanket",
  eStart ? JSON.stringify(eStart.props.bookSlug) : "");

// ================================================================ E2
console.log("\nE2. public text still reports its weakest spots");
/* The other half of the anti-vacuity argument. "No worst_word for a
   custom text" is also satisfied by deleting worst_word, so a run over
   text that belongs to nobody has to prove the events still exist and
   still carry what they are for. A ten-word wordlist run is the
   cheapest public text there is. */
const wordsText = await openPractice("mode=words&words=10", "E2. a ten-word run");
chk(wordsText.length > 20, "E2. a wordlist run is on the surface", `${wordsText.length} chars`);
const wErrs = await typeWithTwoErrors(wordsText);
chk(wErrs === 2, "E2. two wrong keys were typed inside words", `${wErrs} spots`);
await waitOr((t) => page.waitForSelector("#tt-results:not([hidden]):not([data-guard])", { timeout: t }),
  "E2. the run finished and the card is up");
await page.waitForTimeout(250);
const wEv = await snapshot("words");
const wChar = find(wEv, "worst_char")[0];
const wWord = find(wEv, "worst_word")[0];
chk(!!wChar, "E2. worst_char still fires for public text — the event was not deleted",
  wChar ? JSON.stringify(wChar.props) : namesOf(wEv).join(","));
chk(!!wWord, "E2. worst_word still fires for public text — the event was not deleted",
  wWord ? JSON.stringify(wWord.props) : namesOf(wEv).join(","));
chk(!!wWord && typeof wWord.props.word === "string" && wWord.props.word.length >= 2,
  "E2. and it still carries the word it is for", wWord ? JSON.stringify(wWord.props.word) : "");

// ================================================================ F
console.log("\nF. free text in the query string is not ours to forward");
/* mode, lang, quote and drill all arrive in the URL and all four are
   echoed by session_start -- ?quote=SECRET%20ZEBRA reached Umami
   verbatim. They are slugs when they are real, so the page shape-tests
   them on the way in and substitutes "other". The tag is sent along too
   because ?tag= is the same kind of param, even though no event carries
   it today. */
const SENTINEL = "SECRET ZEBRA";
await openPractice(`mode=quote&quote=${encodeURIComponent(SENTINEL)}&tag=${encodeURIComponent(SENTINEL)}`,
  "F. a quote run with free text in the query");
await page.keyboard.type("Alic", { delay: 70 });
await page.keyboard.press("Escape");
await waitOr((t) => page.waitForSelector("#tt-results:not([hidden]):not([data-guard])", { timeout: t }),
  "F. the run ended and the card is up");
const fEv = await snapshot("param");
const fStart = find(fEv, "session_start")[0];
chk(!!fStart, "F. session_start was recorded — the run really started", namesOf(fEv).join(","));
/* Non-vacuous: the param WAS read (the default is "medium", so "other"
   can only come from the validator seeing this value and refusing it). */
chk(!!fStart && fStart.props.quote === "other",
  'F. the quote param is reported as "other", not echoed', fStart ? JSON.stringify(fStart.props.quote) : "");
chk(!!fStart && fStart.props.mode === "quote", "F. and the mode it really was still gets through",
  fStart ? JSON.stringify(fStart.props.mode) : "");

// ================================================================ G
console.log("\nG. the sweep over every prop of every recorded event");
const OWN = ["chapter", "segment", "finished"];
const allEvents = Object.entries(phases).flatMap(([k, evs]) => evs.map((e) => ({ phase: k, ...e })));
const propStrings = (evs) => evs.flatMap((e) =>
  Object.entries(e.props).map(([k, v]) => ({ where: `${e.phase}/${e.name}.${k}`, str: String(v) })));
/* Search the decoded form as well as the raw one. */
const withDecoded = (s) => {
  let out = s;
  try { out += " " + decodeURIComponent(s.replace(/%(?![0-9a-f]{2})/gi, "%25")); } catch {}
  return out;
};
chk(allEvents.length >= 12, "G. there are events to sweep at all", `${allEvents.length} events across ${Object.keys(phases).length} phases`);

const everyProp = propStrings(allEvents);
const ownProps = propStrings(allEvents.filter((e) => OWN.includes(e.phase)));
chk(ownProps.length >= 8, "G. and the three private runs produced props of their own", `${ownProps.length} props`);

const hitAll = (needle, list) => list.find((p) => withDecoded(p.str).toLowerCase().includes(needle.toLowerCase()));
let h;
h = hitAll("custom:", everyProp);
chk(!h, 'G. no prop value anywhere contains "custom:"', h ? `${h.where}=${h.str}` : "");
h = hitAll(sample.id, everyProp);
chk(!h, "G. no prop value anywhere contains the text's id", h ? `${h.where}=${h.str}` : "");
h = everyProp.find((p) => /c_[a-z0-9]{4,}/i.test(withDecoded(p.str)));
chk(!h, "G. and none carries a c_-shaped id in any other form", h ? `${h.where}=${h.str}` : "");
h = hitAll(sample.title, everyProp);
chk(!h, "G. no prop value anywhere contains the text's title", h ? `${h.where}=${h.str}` : "");
/* Word-level, and only over the private runs: "alice-in-wonderland" is
   a legitimate public slug in phase E and contains two of these words. */
let wordHit = null;
for (const w of TITLE_WORDS) {
  const p = ownProps.find((x) => withDecoded(x.str).toLowerCase().includes(w));
  if (p) { wordHit = `${p.where}=${p.str} (${w})`; break; }
}
chk(!wordHit, "G. and no word of the title appears in a private run's props", wordHit || TITLE_WORDS.join(","));
for (const word of [SENTINEL, "SECRET", "ZEBRA"]) {
  h = hitAll(word, everyProp);
  chk(!h, `G. no prop value anywhere contains "${word}" from the query string`, h ? `${h.where}=${h.str}` : "");
}
/* Nothing off the page either: the first sentence of what was typed. */
const typedSample = dText.slice(0, 24).toLowerCase();
h = ownProps.find((p) => typedSample && withDecoded(p.str).toLowerCase().includes(typedSample));
chk(!h, "G. and nothing that was typed", h ? `${h.where}=${h.str}` : "");
for (const k of OWN) {
  chk(namesOf(phases[k]).includes("session_start") && namesOf(phases[k]).includes("session_finish"),
    `G. ${k}: session_start and an end-of-run event were both recorded`,
    `${phases[k].length} events`);
  /* Name level, not just value level: with the guard removed, a stopped
     run over "CHAPTER I. Down the Rabbit-Hole" reports worst_word
     "chapter", which is a word of the reader's document but not a word
     of its title — the value sweep above would let it through. */
  const leaked = namesOf(phases[k]).filter((n) => n === "worst_word" || n === "worst_char");
  chk(leaked.length === 0, `G. ${k}: no event carries a character or a word out of the text`,
    leaked.join(","));
}

// ================================================================ H
console.log("\nH. the source tripwire: no call site hands a private field to analytics");
/* The driver above only visits practice-boot.js. This section reads
   every Analytics.*() and emit() call in src/assets/js and fails on a
   property whose VALUE expression names something private, unless that
   same expression also asks isCustomBook() first. A new leak in a file
   no gate drives is still a leak. */
const BANNED = [
  [/state\.bookSlug/, "state.bookSlug"],
  [/state\.customId/, "state.customId"],
  [/_customTitle/, "_customTitle"],
  [/customBookId\s*\(/, "customBookId()"],
  [/\.title\b/, ".title"],
  [/\bCUSTOM_BOOK_PREFIX\b/, "CUSTOM_BOOK_PREFIX"],
  /* Short links (1 November 2026): a share's urls, the short link and
     its code, and the deletion token are never analytics props. The
     short link holds a whole run, and its code opens it. */
  [/\b(fullUrl|runUrl|shortUrl)\b/, "a share url"],
  [/\.short\b|\bshortLink\b|\bshortCode\b|\.code\b/, "a short link or its code"],
  [/\btoken\b/, "a deletion token"],
];
async function jsFiles(dir) {
  const out = [];
  for (const e of await readdir(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) out.push(...await jsFiles(p));
    else if (e.name.endsWith(".js")) out.push(p);
  }
  return out;
}
/* The argument list of a call, read by balancing parentheses so a
   nested call or an object literal does not truncate it. */
function callArgs(src, openIdx) {
  let depth = 0;
  for (let i = openIdx; i < src.length; i++) {
    const c = src[i];
    if (c === "(") depth++;
    else if (c === ")") { depth--; if (!depth) return src.slice(openIdx + 1, i); }
  }
  return "";
}
/* Split an object literal's top level into "key: value" pieces.
   Comments come out first: a prose paragraph inside a props object
   splits on its own commas and turns a readable failure message into
   three words of a sentence. Stripping them also means a comment
   mentioning isCustomBook cannot excuse a call that does not call it. */
function topLevelProps(argsRaw) {
  const args = argsRaw.replace(/\/\*[\s\S]*?\*\//g, " ").replace(/\/\/[^\n]*/g, " ");
  const start = args.indexOf("{");
  if (start === -1) return [];
  let depth = 0, end = -1;
  for (let i = start; i < args.length; i++) {
    if ("{[(".includes(args[i])) depth++;
    else if ("}])".includes(args[i])) { depth--; if (!depth) { end = i; break; } }
  }
  if (end === -1) return [];
  const body = args.slice(start + 1, end);
  const parts = [];
  let depth2 = 0, cur = "";
  for (const c of body) {
    if ("{[(".includes(c)) depth2++;
    if ("}])".includes(c)) depth2--;
    if (c === "," && depth2 === 0) { parts.push(cur); cur = ""; continue; }
    cur += c;
  }
  parts.push(cur);
  return parts.map((s) => s.trim()).filter(Boolean);
}
const files = (await jsFiles(resolve("src/assets/js"))).filter((f) => !f.endsWith("/analytics.js"));
let sites = 0, offenders = [];
for (const f of files) {
  const src = await readFile(f, "utf8");
  const re = /(?:Analytics\.[A-Za-z]+|(?<![A-Za-z.])emit)\s*\(/g;
  let m;
  while ((m = re.exec(src))) {
    const args = callArgs(src, m.index + m[0].length - 1);
    if (!args) continue;
    sites++;
    for (const prop of topLevelProps(args)) {
      const colon = prop.indexOf(":");
      const value = colon === -1 ? prop : prop.slice(colon + 1);
      if (/isCustomBook|isCustomBookSlug|isOwnText/.test(value)) continue;
      for (const [rx, label] of BANNED) {
        if (rx.test(value)) {
          const line = src.slice(0, m.index).split("\n").length;
          offenders.push(`${f.replace(resolve(".") + "/", "")}:${line} ${prop.trim().slice(0, 60)} (${label})`);
        }
      }
    }
  }
}
chk(sites >= 60, "H. the scan actually found the call sites", `${sites} Analytics/emit calls in ${files.length} files`);
chk(offenders.length === 0, "H. none of them passes a private field unguarded",
  offenders.slice(0, 3).join(" | "));

// ================================================================ I
console.log("\nI. the tracker is told to drop the query string and the fragment");
/* The props are only half of what leaves the page. Umami's own script
   sends `url` with every pageview AND every event, and it strips the
   query only when data-exclude-search="true" and the fragment only when
   data-exclude-hash="true" (its code: N && (e.search = ""), O && (e.hash
   = "")). Without those two attributes every event fired during a
   chapter run carried url=/practice/?book=custom%3Ac_xxxx, whatever we
   were careful to keep out of the props -- so this is read out of the
   BUILT html, on the pages where a private id or a private fragment can
   appear. */
const TRACKER_PAGES = ["/practice/", "/texts/", "/texts/add/", "/texts/text/", "/library/"];
/* The build minifies: tinyHTML drops attribute quotes, so what is in
   _site is data-exclude-search=true, not ="true". Match either, or
   this check fails against a correct build -- which it did, first run. */
const hasAttr = (tag, attr) => new RegExp('\\b' + attr + '=["\']?true["\']?', 'i').test(tag);
for (const p of TRACKER_PAGES) {
  const html = await fetch(B + p).then((r) => r.text()).catch(() => "");
  const tag = (html.match(/<script[^>]*umami[^>]*>/i) || [])[0] || "";
  chk(!!tag, `I. ${p} loads the tracker at all`, tag ? "" : "no umami script tag");
  chk(hasAttr(tag, "data-exclude-search"), `I. ${p} — the tracker drops the query string`,
    tag ? tag.replace(/data-website-id="[^"]*"/, 'data-website-id="…"') : "");
  chk(hasAttr(tag, "data-exclude-hash"), `I. ${p} — and the fragment`,
    tag ? tag.replace(/data-website-id="[^"]*"/, 'data-website-id="…"') : "");
}

/* J. A text's own page (release 487, /texts/text/#<id>). The id rides
   after the #, which the tracker drops (I), and the document's title
   stays "Your text", since the tracker sends the title. Opened here with
   the sample, whose id and title are the app's own: no request the page
   makes, and no event it records, carries the id or a word of the title,
   and the title of the document is the generic one. */
{
  const seen = [];
  const onReq = (r) => { seen.push(`${r.method()} ${r.url()} ${r.postData() || ""}`); };
  page.on("request", onReq);
  await page.goto(`${B}/texts/text/#${encodeURIComponent(sample.id)}`, { waitUntil: "networkidle" });
  await page.waitForSelector("#tp-body:not([hidden])", { timeout: 20000 }).catch(() => {});
  const shown = await page.evaluate(() => ({ title: document.title, h1: document.querySelector("#tp-title") && document.querySelector("#tp-title").textContent, hasRows: document.querySelectorAll("#tp-rows a").length }));
  chk(shown.hasRows > 0 && shown.h1 === sample.title, "J. the text's page opened on the sample, with its title and its contents", JSON.stringify({ h1: shown.h1, rows: shown.hasRows }));
  chk(!TITLE_WORDS.some((w) => shown.title.toLowerCase().includes(w)) && !shown.title.includes(sample.id), "J. the document's title is generic, since the tracker sends it", shown.title);
  /* Press Continue's neighbours too: a chapter in Contents is only a link. */
  const evs = await page.evaluate(() => window.__ttEvents.slice());
  page.off("request", onReq);
  const blob = (JSON.stringify(evs) + "\n" + seen.join("\n")).toLowerCase();
  const leak = [sample.id.toLowerCase(), encodeURIComponent(sample.id).toLowerCase(), "custom:", "custom%3a", ...TITLE_WORDS.filter((w) => w !== "sample")].filter((t) => blob.includes(t));
  chk(leak.length === 0, "J. no request and no event names the text, its id or a word of its title", leak.join(","));
}

/* K. Remove, Undo and Removed texts (release 488). The page that removes
   a text tells Your texts which in this tab's session storage, never in
   the address, and Removed texts is /texts/#removed. Driven with the
   sample, whose id and title are the app's own: no request, no event and
   no address of these pages carries the id or a word of the title. */
{
  const seen = [];
  const addrs = [];
  const evAll = [];
  const grab = async () => { evAll.push(...(await page.evaluate(() => window.__ttEvents.slice()))); };
  const onReq = (r) => { seen.push(`${r.method()} ${r.url()} ${r.postData() || ""}`); };
  page.on("request", onReq);
  await page.goto(`${B}/texts/text/#${encodeURIComponent(sample.id)}`, { waitUntil: "networkidle" });
  await page.waitForSelector("#tp-body:not([hidden])", { timeout: 20000 }).catch(() => {});
  await grab();
  await page.click("#tp-more");
  await page.click('#tp-menu [data-action="remove"]');
  await page.waitForSelector("#removed-note .removed-note", { timeout: 20000 }).catch(() => {});
  addrs.push(page.url());
  await grab();
  chk(!!(await page.$("#removed-note .removed-note")), "K. removing the sample from its page lands on Your texts with the message");
  await page.click("#removed-undo").catch(() => {});
  await page.waitForSelector(`#text-${sample.id}`, { timeout: 8000 }).catch(() => {});
  await page.evaluate(async (id) => { const ct = await import("/assets/js/engine/custom-text.js"); ct.removeSaved(id); }, sample.id);
  await page.goto(`${B}/texts/#removed`, { waitUntil: "networkidle" });
  await page.reload({ waitUntil: "networkidle" });
  await page.waitForSelector("#removed-list .removed-row", { timeout: 20000 }).catch(() => {});
  addrs.push(page.url());
  chk(!!(await page.$("#removed-list .removed-row")), "K. Removed texts lists it");
  await page.click('#removed-list [data-action="put-back"]').catch(() => {});
  await grab();
  page.off("request", onReq);
  const blob = (JSON.stringify(evAll) + "\n" + seen.join("\n") + "\n" + addrs.join("\n")).toLowerCase();
  const leak = [sample.id.toLowerCase(), encodeURIComponent(sample.id).toLowerCase(), "custom:", "custom%3a", ...TITLE_WORDS.filter((w) => w !== "sample")].filter((t) => blob.includes(t));
  chk(leak.length === 0, "K. no request, no event and no address names the text, its id or a word of its title", leak.join(","));
  chk(addrs.every((a) => new URL(a).pathname === "/texts/" && new URL(a).search === ""), "K. the addresses of Your texts after Remove and of Removed texts carry nothing of the text", addrs.join(" "));
}

/* L. Search and folders on Your texts (release 7). What is typed in the
   search field and the names of folders are a person's own words: no
   request, no event, no address, no title and no stored key but the
   list of folders (which is the folders' own place) holds them. Four
   texts, a folder and a search, the folder chosen and renamed. */
{
  const seen = [];
  const evAll = [];
  const onReq = (r) => { seen.push(`${r.method()} ${r.url()} ${r.postData() || ""}`); };
  page.on("request", onReq);
  await page.goto(`${B}/texts/`, { waitUntil: "networkidle" });
  await page.evaluate(async () => {
    const db = await import("/assets/js/engine/texts-db.js");
    const list = JSON.parse(localStorage.getItem("tt:custom-texts") || "[]");
    for (const [i, title] of ["Pear notes", "Plum notes", "Fig notes", "Date notes"].entries()) {
      const id = "c_orgx" + i + "abcd";
      const chapters = [{ title: "One", paragraphs: [{ id: "p0", text: "A few plain words about fruit." }, { id: "p1", text: "Some more words." }] }];
      const rec = { id, title, createdAt: new Date().toISOString(), bytes: 60, words: 11, segCount: 2, chapCount: 1, meta: null, v: 2 };
      await db.putText(id, chapters, rec);
      list.push(rec);
    }
    localStorage.setItem("tt:custom-texts", JSON.stringify(list));
    const f = await import("/assets/js/engine/text-folders.js");
    f.addFolder("Zephyrine shelf");
    f.setFolder("c_orgx0abcd", "Zephyrine shelf");
  });
  await page.reload({ waitUntil: "networkidle" });
  await page.waitForSelector("#texts-find:not([hidden])", { timeout: 20000 }).catch(() => {});
  await page.fill("#texts-search", "quillzorb marzipan");
  await page.waitForFunction(() => /No text has those words/.test(document.querySelector("#texts-found").textContent), null, { timeout: 30000 }).catch(() => {});
  chk(await page.evaluate(() => /No text has those words/.test(document.querySelector("#texts-found").textContent)), "L. a search ran in the page");
  await page.fill("#texts-search", "fruit");
  await page.waitForFunction(() => /texts?$/.test(document.querySelector("#texts-found").textContent), null, { timeout: 30000 }).catch(() => {});
  await page.fill("#texts-search", "");
  await page.click(".texts-pop--folder .texts-pop__btn");
  await page.click('.texts-pop--folder [role="menuitemradio"]:has-text("Zephyrine")');
  await page.click(".texts-pop--folder .texts-pop__btn");
  await page.click('.texts-pop--folder [data-action="rename-folder"]');
  await page.fill("#folder-rename-field", "Quixotic shelf");
  await page.press("#folder-rename-field", "Enter");
  await page.fill("#texts-search", "quillzorb marzipan");
  await page.waitForTimeout(500);
  evAll.push(...(await page.evaluate(() => window.__ttEvents.slice())));
  const stored = await page.evaluate(() => {
    const out = [];
    for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k === "tt:custom-folders" || k === "tt:custom-texts") continue; out.push(k + "=" + localStorage.getItem(k)); }
    for (let i = 0; i < sessionStorage.length; i++) { const k = sessionStorage.key(i); if (k === "tt:texts-folder") continue; out.push(k + "=" + sessionStorage.getItem(k)); }
    return out.join("\n");
  });
  page.off("request", onReq);
  const addr = page.url() + " " + (await page.title());
  const blob = (JSON.stringify(evAll) + "\n" + seen.join("\n") + "\n" + addr).toLowerCase();
  const leak = ["quillzorb", "marzipan", "zephyrine", "quixotic"].filter((t) => blob.includes(t));
  chk(leak.length === 0, "L. no request, no event, no address and no title holds what was searched for or a folder's name", leak.join(","));
  chk(!/quillzorb|marzipan/i.test(stored), "L. and no stored key holds the query (the folders' own list and the tab's chosen folder aside)");
  chk(new URL(page.url()).search === "" && new URL(page.url()).hash === "", "L. the address of Your texts carries nothing of either");
}

/* M. Edit and Duplicate (release 8). The words and the title of a text
   being edited are a person's own: the box is /texts/add/ with the id
   after the # (which no server sees), the document's title is the page's,
   and no request, no event, no address and no stored key but the list
   holds a word or the title. The edit is saved, then the text is copied. */
{
  const seen = [];
  const evAll = [];
  const onReq = (r) => { seen.push(`${r.method()} ${r.url()} ${r.postData() || ""}`); };
  page.on("request", onReq);
  await page.goto(`${B}/texts/`, { waitUntil: "networkidle" });
  await page.evaluate(async () => {
    const db = await import("/assets/js/engine/texts-db.js");
    const list = JSON.parse(localStorage.getItem("tt:custom-texts") || "[]");
    const id = "c_editx0abcd";
    const chapters = [{ title: "Gryphonwort Gate", paragraphs: [{ id: "p0", text: "Mumblecrust and the zanzibarish harp." }, { id: "p1", text: "Some more words about the harp." }] }];
    const rec = { id, title: "Quibblesnort Almanac", createdAt: new Date().toISOString(), bytes: 70, words: 12, segCount: 2, chapCount: 1, meta: null, v: 2 };
    await db.putText(id, chapters, rec);
    list.unshift(rec);
    localStorage.setItem("tt:custom-texts", JSON.stringify(list));
    window.__ttEvents.length = 0;
  });
  await page.goto(`${B}/texts/add/#edit-c_editx0abcd`, { waitUntil: "networkidle" });
  await page.waitForFunction(() => document.querySelector("#paste-text")?.value.length > 0, null, { timeout: 30000 });
  await page.fill("#paste-text", (await page.inputValue("#paste-text")).replace("harp.", "harp, strung."));
  await page.waitForSelector("#import-preview:not([hidden])", { timeout: 20000 });
  const editAddr = page.url() + " " + (await page.title());
  await page.click("#paste-save");
  await page.waitForURL("**/texts/text/#c_editx0abcd", { timeout: 30000 });
  await page.waitForSelector("#tp-body:not([hidden])", { timeout: 20000 });
  await page.click("#tp-more");
  await page.click('#tp-menu [data-action="duplicate"]');
  await page.waitForFunction(() => location.hash.slice(1) !== "c_editx0abcd", null, { timeout: 20000 });
  await page.waitForSelector("#tp-body:not([hidden])", { timeout: 20000 });
  evAll.push(...(await page.evaluate(() => window.__ttEvents.slice())));
  const stored = await page.evaluate(() => {
    const out = [];
    for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k === "tt:custom-texts") continue; out.push(k + "=" + localStorage.getItem(k)); }
    for (let i = 0; i < sessionStorage.length; i++) { const k = sessionStorage.key(i); out.push(k + "=" + sessionStorage.getItem(k)); }
    return out.join("\n");
  });
  page.off("request", onReq);
  const addr = editAddr + " " + page.url() + " " + (await page.title());
  const wire = (JSON.stringify(evAll) + "\n" + seen.join("\n")).toLowerCase();
  const blob = wire + "\n" + addr.toLowerCase().replace(/#[^ ]*/g, "");
  const leak = ["gryphonwort", "mumblecrust", "zanzibarish", "quibblesnort", "strung"].filter((t) => blob.includes(t));
  chk(leak.length === 0, "M. no request, no event, no address and no title holds the title or a word of a text that was edited and copied", leak.join(","));
  chk(!wire.includes("c_editx0abcd"), "M. and no request or event carries its id (it is only after the # in an address)");
  chk(!/gryphonwort|mumblecrust|zanzibarish|quibblesnort|strung/i.test(stored), "M. and no stored key but the list of texts holds its words or its title (the sentence kept for the next page is only Made a copy.)");
  chk(new URL(editAddr.split(" ")[0]).pathname === "/texts/add/" && new URL(editAddr.split(" ")[0]).search === "", "M. the address of the edit is /texts/add/ and the id after the #, nothing in the query");
}

/* /r/ is the exception, and it is an exception in the safe direction.
   This section used to demand a tracker on it too. That page's address
   carries what somebody typed and the record of how they typed it, and
   it now loads no third-party script at all -- not umami, not
   Cloudflare, not tippy (which is served from this site anyway). So the question
   for /r/ is not "does it carry the two attributes" but "is there
   anything here that could read the fragment". Written either/or, so
   that a future decision to give the share page analytics after all
   still has to bring both attributes with it. scripts/check-share-page.mjs
   asserts the stronger, current position. */
{
  const html = await fetch(B + "/r/").then((r) => r.text()).catch(() => "");
  const tag = (html.match(/<script[^>]*umami[^>]*>/i) || [])[0] || "";
  chk(/<title>/i.test(html), "I. /r/ is in this build at all", html ? "" : "no /r/ page");
  chk(!tag || hasAttr(tag, "data-exclude-search"),
    "I. /r/ — no tracker, or one that drops the query string", tag || "no umami script tag");
  chk(!tag || hasAttr(tag, "data-exclude-hash"),
    "I. /r/ — no tracker, or one that drops the fragment", tag || "no umami script tag");
}

await browser.close();
server.close();
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
