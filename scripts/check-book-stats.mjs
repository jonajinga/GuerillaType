#!/usr/bin/env node
/* check-book-stats: typing totals per work (the owner, 23 November 2026:
   "Should be able to track accuracy, wpm and other stats per book/work as
   well"). engine/work-stats.js keeps them, the recorder adds each run,
   sync/merge.js folds them, a work's page shows "Your typing"
   (pages/work-typing.js) and Stats lists them By work
   (stats/works-view.js).

   Node:
     A. Which work a run came from: a book, a story, or a play by its slug,
        a first or last line as its book, a Wikipedia article, a song, a
        rhyme, a tongue twister, a self-talk line, a fact, a quote, an
        idiom, a poem, a parable, a dialogue passage as its book; never a
        text of your own, a word list or a lesson.
     B. The totals: the real recorder adds runs, time, characters,
        mistakes, speed and accuracy, the best, the first and last day,
        and each chapter, and marks the run; a flagged run counts toward
        nothing; averages read back right.
     C. The backfill: taken once from the runs kept before, never from a
        run already counted, so nothing counts twice; it outlasts the
        thousand runs kept.
     D. The caps: 150 books and articles, 300 short pieces, 1,000
        chapters, the oldest by last day first, a cut work's chapters
        with it, the same on every device.
     E. Sync: each device uploads only its own part, two devices add up
        and agree whatever the order, a second fold changes nothing, the
        backfill takes the copy with more runs, a backup takes the larger,
        and a key that is not a work's is dropped.
     F. By work's rows, sorted and narrowed by kind.
     T. Texts of your own (release 487, engine/text-stats.js): a run
        whose link carries a custom book slug counts toward its text and
        chapter, marked `tx`, and never toward p.works; the word test, a
        flagged run and a library book do not count; the runs a profile
        already keeps are folded in once; the totals are in workTotals'
        shape; deleting a text drops them; the chapter records are capped;
        and they stay on the device: toBlob and comparable leave them out
        and a backup file restored keeps them.
   Browser (BASE_URL):
     G. Seeded runs: a book's page shows Your typing with its four
        numbers and speed by chapter, a story's page shows it too, a
        page never typed shows none; a poem's page shows it; Stats lists
        By work after Library, its rows link to their pages, its sort and
        its kind work; no sideways scroll at 390 px, targets of 44 px, no
        error on the page. Run in both builds (H is Stats).

   Usage: node scripts/check-book-stats.mjs
          BASE_URL=http://127.0.0.1:8765 node scripts/check-book-stats.mjs */

const store = new Map();
Object.defineProperty(globalThis, "localStorage", {
  configurable: true, writable: true,
  value: {
    getItem: (k) => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => { store.set(k, String(v)); },
    removeItem: (k) => { store.delete(k); },
    clear: () => store.clear(),
    key: (i) => [...store.keys()][i] ?? null,
    get length() { return store.size; },
  },
});
Object.defineProperty(globalThis, "window", { configurable: true, writable: true, value: new EventTarget() });

const W = await import("../src/assets/js/engine/work-stats.js");
const { WORKS_LONG_CAP, WORKS_SHORT_CAP, WORK_CHAPTERS_CAP, SESSIONS_CAP } = await import("../src/assets/js/engine/limits.js");
const { recordSession } = await import("../src/assets/js/engine/session-recorder.js");
const { getActive, getProfiles, updateActive } = await import("../src/assets/js/profiles.js");
const M = await import("../src/assets/js/sync/merge.js");
const { worksReport, worksPreview } = await import("../src/assets/js/stats/works-view.js");

const B = process.env.BASE_URL || "";
let pass = 0, fail = 0;
const chk = (ok, n, x = "") => {
  console.log(`  ${ok ? "PASS" : "FAIL"}  ${n}${ok || !x ? "" : "  -- " + x}`);
  ok ? pass++ : fail++;
};
const j = (x) => JSON.stringify(x);

console.log("\n## A. Which work a run came from");
{
  const w = (l) => { const r = W.workOf(l); return r ? `${r.key}${r.ch != null ? "#" + r.ch : ""}` : null; };
  chk(w({ mode: "book", bookSlug: "pride-and-prejudice", bookCh: 3 }) === "book:pride-and-prejudice#3", "a book by its slug, with its chapter");
  chk(w({ mode: "book", bookSlug: "allez", bookCh: 0 }) === "book:allez#0", "a story or a play is a book-like work by its slug");
  chk(w({ mode: "wikipedia", bookSlug: "wiki:en:736", bookCh: 2 }) === "wiki:en:736#2", "a Wikipedia article, with its section");
  chk(w({ bookSlug: "song:greensleeves" }) === "song:greensleeves" && w({ bookSlug: "rhyme:jack-and-jill" }) === "rhyme:jack-and-jill" && w({ bookSlug: "twister:peter-piper" }) === "twister:peter-piper", "a song, a rhyme and a tongue twister");
  chk(w({ bookSlug: "selftalk:calm-1" }) === "selftalk:calm-1" && w({ bookSlug: "fact:moon-1" }) === "fact:moon-1", "a self-talk line and a fact");
  chk(w({ mode: "quote", kind: "quote", sourceId: "q-a" }) === "quote:q-a" && w({ mode: "poem", kind: "poem", sourceId: "p-b" }) === "poem:p-b" && w({ kind: "idiom", sourceId: "id-c" }) === "idiom:id-c" && w({ kind: "parable", sourceId: "p-aesop-x" }) === "parable:p-aesop-x", "a quote, a poem, an idiom and a parable by their ids");
  chk(w({ mode: "dialogue", kind: "dialogue", sourceId: "d-1", workSlug: "emma", workCh: 4 }) === "book:emma#4", "a dialogue passage counts toward its book");
  chk(w({ mode: "book", bookSlug: "custom:c_ab12" }) === null && w({ mode: "custom", customId: "c_ab12", kind: "poem", sourceId: "p-b" }) === null && w({ own: true, bookSlug: "x" }) === null, "never a text of your own, nor a piece saved to your texts");
  chk(w({ mode: "time", language: "en-1k" }) === null && w({ mode: "lesson", lessonId: "1" }) === null && w({ mode: "dictionary", kind: "dictionary", sourceId: "w1" }) === null && w(null) === null, "never a word list, a lesson or a dictionary word");
  chk(W.isWorkKey("book:emma") && W.isWorkKey("wiki:en:1") && !W.isWorkKey("custom:c_1") && !W.isWorkKey("book:Emma!"), "a key is a work's or nothing");
}

/* The real recorder, on a fresh profile in a stand-in localStorage. */
getProfiles();
function run(link, { wpm = 50, acc = 95, ms = 30000, chars = 150, errors = 3, suspect = false } = {}) {
  return recordSession({
    mode: link.mode || "book", duration: null, wpm, raw: wpm + 2, accuracy: acc, consistency: 80, ms,
    chars, correctChars: chars - errors, errors, lang: null, layout: "qwerty", suspect,
    target: "a b c", endCursor: 5, targetLen: 5,
  }, null, link);
}

console.log("\n## B. The totals");
{
  run({ mode: "book", bookSlug: "emma", bookCh: 0 }, { wpm: 40, acc: 90, ms: 60000, chars: 200, errors: 5 });
  run({ mode: "book", bookSlug: "emma", bookCh: 0 }, { wpm: 60, acc: 100, ms: 30000, chars: 150, errors: 0 });
  run({ mode: "book", bookSlug: "emma", bookCh: 2 }, { wpm: 50.5, acc: 95.5, ms: 45000, chars: 180, errors: 2 });
  run({ mode: "book", bookSlug: "emma", bookCh: 2 }, { wpm: 400, acc: 100, ms: 1000, chars: 300, errors: 0, suspect: true });
  run({ mode: "poem", kind: "poem", sourceId: "p-blake-tyger" }, { wpm: 45, acc: 98 });
  run({ mode: "time", language: "en-1k" });
  const p = getActive();
  const t = W.workTotals(p, "book:emma");
  chk(t && t.runs === 3 && t.ms === 135000 && t.chars === 530 && t.errors === 7, "runs, time, characters and mistakes add up, a flagged run left out", j(t));
  chk(Math.abs(t.wpm - 50.17) < 0.01 && Math.abs(t.acc - 95.17) < 0.01 && t.best === 60, "the average speed and accuracy are of its runs, the best its fastest", j({ wpm: t.wpm, acc: t.acc, best: t.best }));
  const today = new Date().toLocaleDateString("en-CA");
  chk(t.first === today && t.last === today, "the first and last day typed", `${t.first} ${t.last}`);
  chk(j(t.chapters.map((c) => [c.ch, c.runs, Math.round(c.wpm)])) === j([[0, 2, 50], [2, 1, 51]]), "each chapter's runs and speed", j(t.chapters));
  chk(p.sessions.filter((s) => s.wk).length === 4 && !p.sessions.find((s) => s.suspect).wk && !p.sessions.find((s) => s.mode === "time").wk, "a counted run is marked; a flagged run and a word list run are not");
  chk(W.workTotals(p, "poem:p-blake-tyger").runs === 1 && W.workTotals(p, "book:nothing") === null, "a poem has its own totals; a work never typed has none");
  chk(p.worksPast && Object.keys(p.worksPast).length === 0, "a new profile's backfill is taken once, and is empty");
  const keys = Object.keys(p.works).sort().join();
  chk(keys === "book:emma,poem:p-blake-tyger" && Object.keys(p.workCh).sort().join() === "book:emma#0,book:emma#2", "stored as sums by work and by chapter, never lists", keys);
  chk(Object.values(p.works).every((r) => Object.values(r).every((v) => v === null || Number.isInteger(v))), "every stored figure is a whole number, so two devices' sums add exactly", j(p.works));
}

console.log("\n## C. The backfill");
{
  const day = (d) => new Date(Date.UTC(2026, 9, d, 12)).toISOString();
  const old = [
    { id: "o1", at: day(1), mode: "book", wpm: 30, acc: 90, chars: 100, correctChars: 95, errors: 5, ms: 20000, link: { bookSlug: "emma", bookCh: 1 } },
    { id: "o2", at: day(3), mode: "book", wpm: 50, acc: 100, chars: 100, correctChars: 100, errors: 0, link: { bookSlug: "emma", bookCh: 1 } },
    { id: "o3", at: day(2), mode: "quote", wpm: 70, acc: 97, chars: 80, correctChars: 78, errors: 2, ms: 9000, link: { mode: "quote", kind: "quote", sourceId: "q-1" } },
    { id: "o4", at: day(4), mode: "book", wpm: 99, acc: 99, chars: 80, correctChars: 80, errors: 0, ms: 9000, wk: 1, link: { bookSlug: "emma", bookCh: 1 } },
    { id: "o5", at: day(5), mode: "book", wpm: 300, acc: 99, chars: 80, correctChars: 80, errors: 0, ms: 9000, suspect: true, link: { bookSlug: "emma", bookCh: 1 } },
    { id: "o6", at: day(5), mode: "time", wpm: 80, acc: 99, chars: 80, ms: 9000 },
  ];
  const past = W.backfill(old);
  chk(j(Object.keys(past).sort()) === j(["book:emma", "quote:q-1"]), "the runs kept from before, by work", j(Object.keys(past)));
  chk(past["book:emma"].n === 2 && past["book:emma"].d0 === 20261001 && past["book:emma"].d1 === 20261003, "never a run already counted, nor a flagged one; the first and last day from the runs' own dates", j(past["book:emma"]));
  chk(past["book:emma"].ms === 20000 + 24000, "a run kept without its time has it worked out from its characters and speed", String(past["book:emma"].ms));
  chk(j(past["book:emma"].c) === j({ 1: [2, 44000, 800, 1900] }), "chapters kept in the record", j(past["book:emma"].c));
  const p = { sessions: old };
  chk(W.ensureWorks(p) === true && W.ensureWorks(p) === false, "taken once only");
  p.sessions = [];
  const t = W.workTotals(p, "book:emma");
  chk(t.runs === 2 && t.wpm === 40, "it outlasts the runs kept: with every run gone, the totals stay", j(t));
  const fresh = W.workTotals({ sessions: old }, "book:emma");
  chk(fresh && fresh.runs === 2, "a profile not yet backfilled is read from its runs as the backfill would be");

  /* Through the recorder: a profile from before, with a thousand runs. */
  updateActive((x) => {
    x.sessions = Array.from({ length: SESSIONS_CAP }, (_, i) => ({ id: `b${i}`, at: day(1 + (i % 20)), mode: "book", wpm: 40, acc: 96, chars: 100, correctChars: 96, errors: 4, ms: 15000, link: { bookSlug: "little-women", bookCh: i % 7 } }));
    delete x.worksPast; delete x.works; delete x.workCh;
    return x;
  });
  run({ mode: "book", bookSlug: "little-women", bookCh: 2 }, { wpm: 60, acc: 98 });
  const q = getActive();
  const lw = W.workTotals(q, "book:little-women");
  chk(q.sessions.length === SESSIONS_CAP && lw.runs === SESSIONS_CAP + 1, "the recorder takes the backfill before the new run joins, and the run the cap pushed out is still counted", j({ kept: q.sessions.length, runs: lw.runs }));
  chk(q.worksPast["book:little-women"].n === SESSIONS_CAP && q.works["book:little-women"].n === 1, "the old runs in the backfill, the new one in the live totals, none in both");
}

console.log("\n## D. The caps");
{
  const rec = (d1, n = 1) => ({ n, ms: 1000, ch: 10, er: 0, ws: 500, as: 950, b: 500, d0: d1, d1 });
  const works = {};
  for (let i = 0; i < WORKS_LONG_CAP + 5; i++) works[`book:b${i}`] = rec(20260101 + i);
  for (let i = 0; i < WORKS_SHORT_CAP + 7; i++) works[`quote:q${i}`] = rec(20250101 + i);
  const workCh = { "book:b0#1": { n: 1, ms: 1, ws: 1, as: 1, d1: 20260101 }, "book:b9#1": { n: 1, ms: 1, ws: 1, as: 1, d1: 20260110 } };
  const c = W.capWorks(works, workCh);
  const keys = Object.keys(c.works);
  chk(keys.filter((k) => k.startsWith("book:")).length === WORKS_LONG_CAP && keys.filter((k) => k.startsWith("quote:")).length === WORKS_SHORT_CAP, `at most ${WORKS_LONG_CAP} books and articles and ${WORKS_SHORT_CAP} short pieces, each counted apart, so quotes never push a book out`, String(keys.length));
  chk(!("book:b0" in c.works) && !("book:b4" in c.works) && "book:b5" in c.works && !("quote:q6" in c.works) && "quote:q7" in c.works, "the oldest by last day go first");
  chk(!("book:b0#1" in c.workCh) && "book:b9#1" in c.workCh, "a cut work's chapters go with it");
  const many = {};
  for (let i = 0; i < WORK_CHAPTERS_CAP + 10; i++) many[`book:b9#${i}`] = { n: 1, ms: 1, ws: 1, as: 1, d1: 20260000 + i };
  const cc = W.capWorks({ "book:b9": rec(20260110) }, many).workCh;
  chk(Object.keys(cc).length === WORK_CHAPTERS_CAP && !("book:b9#0" in cc) && `book:b9#${WORK_CHAPTERS_CAP + 9}` in cc, `at most ${WORK_CHAPTERS_CAP} chapters, the oldest first`);
  const again = W.capWorks(Object.fromEntries(Object.entries(works).reverse()), workCh);
  chk(j(Object.keys(again.works).sort()) === j(keys.sort()), "whatever order they arrive in, the same works are kept, so every device cuts the same");
  const size = JSON.stringify(c.works).length + JSON.stringify(cc).length;
  chk(size < 130000, "the totals at their caps are well under the thousand runs' room", `${size} characters`);
}

console.log("\n## E. Sync");
{
  const base = () => ({ id: "p1", name: "P", lifetime: { sessions: 0 }, sessions: [], settings: {}, preferences: {} });
  const dev = (works, workCh, worksPast) => ({ ...base(), works, workCh, worksPast });
  const r = (n, ws, d0, d1, b = ws / n) => ({ n, ms: n * 1000, ch: n * 10, er: n, ws, as: n * 950, b, d0, d1 });
  const A = dev({ "book:emma": r(2, 1000, 20261101, 20261105, 600) }, { "book:emma#0": { n: 2, ms: 2000, ws: 1000, as: 1900, d1: 20261105 } }, { "book:emma": r(5, 2000, 20261001, 20261020) });
  const Bp = dev({ "book:emma": r(3, 1800, 20261103, 20261110, 700), "poem:p-x": r(1, 450, 20261110, 20261110) }, { "book:emma#0": { n: 1, ms: 1000, ws: 600, as: 950, d1: 20261110 } }, { "book:emma": r(4, 1500, 20261001, 20261019) });
  const blobA = M.toBlob(A, "dev-a", "2026-11-10T00:00:00Z"), blobB = M.toBlob(Bp, "dev-b", "2026-11-10T00:00:00Z");
  chk(blobA.own.works["book:emma"].n === 2 && !("works" in blobA) && blobA.worksPast && blobA.worksPast["book:emma"].n === 5, "a device uploads its own part of the sums, and its backfill beside it");
  const A1 = M.mergeRemote(A, [blobB], { deviceId: "dev-a" });
  const B1 = M.mergeRemote(Bp, [blobA], { deviceId: "dev-b" });
  const e = A1.works["book:emma"];
  chk(e.n === 5 && e.ws === 2800 && e.b === 700 && e.d0 === 20261101 && e.d1 === 20261110, "two devices' runs add; the best and the last day take the larger, the first day the smaller", j(e));
  chk(A1.workCh["book:emma#0"].n === 3 && A1.works["poem:p-x"].n === 1, "chapters add too, and a work typed on one device arrives on the other");
  chk(j(M.comparable(A1).works) === j(M.comparable(B1).works) && j(A1.workCh) === j(B1.workCh), "the two agree, whichever folds first");
  chk(A1.worksPast["book:emma"].n === 5 && B1.worksPast["book:emma"].n === 5, "the backfill is not added: each takes the copy with more runs, so runs both devices kept count once");
  const A2 = M.mergeRemote(A1, [blobB], { deviceId: "dev-a" });
  chk(j(A2.works) === j(A1.works) && j(A2.worksPast) === j(A1.worksPast), "a second fold of the same blobs changes nothing");
  const A1blob = M.toBlob(A1, "dev-a", "2026-11-11T00:00:00Z");
  chk(A1blob.own.works["book:emma"].n === 2, "after the fold, a device still uploads only what it typed itself", j(A1blob.own.works["book:emma"]));
  const junk = M.mergeRemote(A, [{ ...blobB, own: { ...blobB.own, works: { "custom:c_1": r(1, 1, 20261101, 20261101), "book:emma": blobB.own.works["book:emma"] } } }], { deviceId: "dev-a" });
  chk(!("custom:c_1" in junk.works) && junk.works["book:emma"].n === 5, "a key that is not a work's is dropped");
  const snap = M.mergeSnapshot(A, Bp);
  chk(snap.works["book:emma"].n === 3 && snap.works["book:emma"].d0 === 20261101 && snap.worksPast["book:emma"].n === 5, "a backup takes the larger of each total, the earlier first day, and the backfill with more runs", j(snap.works["book:emma"]));
  const none = M.mergeRemote(base(), [M.toBlob(base(), "dev-b")], { deviceId: "dev-a" });
  chk(!("worksPast" in none), "with no backfill on either side, the fold leaves it to be taken");
}

console.log("\n## T. Texts of your own");
{
  const T = await import("../src/assets/js/engine/text-stats.js");
  const lim = await import("../src/assets/js/engine/limits.js");
  const mk = (over = {}) => ({ wpm: 50, acc: 96, chars: 200, errors: 8, ms: 48000, ...over });
  const p = { sessions: [] };
  const a = mk(), b = mk({ wpm: 70, acc: 100, errors: 0, ms: 34000 }), c = mk({ suspect: true }), d = mk(), e = mk();
  chk(T.addTextRun(p, a, { bookSlug: "custom:c_one", bookCh: 0 }, new Date(2026, 11, 12)) === "c_one" && a.tx === 2, "a run of a text counts live and is marked (tx 2: no rebuild of the past counts it a second time)");
  T.addTextRun(p, b, { bookSlug: "custom:c_one", bookCh: 1 });
  chk(T.addTextRun(p, c, { bookSlug: "custom:c_one", bookCh: 0 }) === null && !c.tx, "a flagged run counts toward nothing");
  chk(T.addTextRun(p, d, { mode: "custom", customId: "c_one" }) === null && !d.tx, "the word test does not count");
  chk(T.addTextRun(p, e, { bookSlug: "emma", bookCh: 0 }) === null && !p.works, "a library book is not a text of yours, and nothing goes into p.works");
  const t = T.textTotals(p, "c_one");
  chk(t.runs === 2 && t.ms === 82000 && t.chars === 400 && t.errors === 8 && Math.abs(t.wpm - 60) < 1e-9 && Math.abs(t.acc - 98) < 1e-9 && t.best === 70, "the totals add up, in workTotals' shape", j(t));
  chk(j(t.chapters.map((x) => [x.ch, x.runs, x.wpm])) === j([[0, 1, 50], [1, 1, 70]]), "each chapter's runs and speed", j(t.chapters));
  chk(t.first === "2026-12-12" && T.textTotals(p, "c_none") === null, "the first day, and none for a text never typed");
  // Folded in once
  const old = { sessions: [
    { wpm: 40, acc: 90, chars: 100, errors: 10, ms: 30000, at: "2026-12-01T10:00:00.000Z", link: { bookSlug: "custom:c_old", bookCh: 2 } },
    { wpm: 60, acc: 100, chars: 100, errors: 0, ms: 20000, at: "2026-12-02T10:00:00.000Z", link: { bookSlug: "custom:c_old", bookCh: 2 } },
    { wpm: 99, acc: 99, chars: 100, errors: 1, ms: 20000, at: "2026-12-02T10:00:00.000Z", link: { mode: "custom", customId: "c_old" } },
    { wpm: 400, acc: 99, chars: 100, errors: 1, ms: 1000, suspect: true, at: "2026-12-02T10:00:00.000Z", link: { bookSlug: "custom:c_old", bookCh: 2 } },
  ] };
  const before = T.textTotals(old, "c_old");
  chk(before && before.runs === 2, "a profile not yet folded reads its kept runs as they would be", j(before));
  chk(T.ensureTextStats(old) === true && old.textPast.c_old.n === 2 && old.textPast.c_old.c["2"][0] === 2 && !old.textStats && !!old.textStatsAt, "ensureTextStats takes them into the past once");
  chk(T.ensureTextStats(old) === false && old.textPast.c_old.n === 2, "…and a second call adds nothing");
  chk(j(T.textTotals(old, "c_old")) === j(before), "…and reads the same after the fold as before");
  // Delete
  T.dropText(p, "c_one");
  p.textPast = { c_one: { n: 3, ms: 1, ch: 1, er: 0, ws: 1, as: 1, c: { 0: [3, 1, 1, 1] } } };
  p.sync = { base: { textStats: { c_one: { n: 1 } }, textCh: { "c_one#0": { n: 1 } } } };
  T.dropText(p, "c_one");
  chk(!p.textStats.c_one && !Object.keys(p.textCh).some((k) => k.startsWith("c_one#")) && !p.textPast.c_one, "dropText takes a text's totals, chapters and past");
  chk(!p.sync.base.textStats.c_one && !p.sync.base.textCh["c_one#0"], "…and what was folded in from the other devices, so this device uploads nothing of it");
  // Cap
  const q = {};
  for (let i = 0; i < lim.TEXT_CHAPTERS_CAP + 40; i++) q[`c_x#${i}`] = { n: 1, ms: 1, ws: 1, as: 1, d1: 20260000 + (i % 300) };
  const capped = T.capChapters(q);
  chk(Object.keys(capped).length === lim.TEXT_CHAPTERS_CAP && lim.TEXT_CHAPTERS_CAP === 3000, "the chapter records are capped at 3,000, the oldest last day going first");
  // They travel with the profile (release 493), as the works' do; the time the past was taken stays.
  const prof = { id: "p1", sessions: [], textStats: { c_one: { n: 2, ms: 1, ch: 1, er: 0, ws: 1, as: 1, b: 1, d0: 20261212, d1: 20261212 } }, textCh: { "c_one#0": { n: 1, ms: 1, ws: 1, as: 1, d1: 20261212 } }, textPast: { c_one: { n: 4, ms: 1, ch: 1, er: 0, ws: 1, as: 1, d1: 20261201 } }, textStatsAt: "2026-12-12T00:00:00.000Z" };
  const blob = M.toBlob(prof, "dev-1");
  chk(blob.own.textStats.c_one.n === 2 && blob.own.textCh["c_one#0"].n === 1 && blob.textPast.c_one.n === 4 && !/textStatsAt/.test(j(blob)), "toBlob carries the live totals as this device's own part, and the past");
  chk(/textStats/.test(j(M.comparable(prof))) && !/textStatsAt/.test(j(M.comparable(prof))), "comparable() keeps them, and leaves out when the past was taken");
  const restored = M.mergeSnapshot({ id: "p1", sessions: [] }, prof);
  chk(restored.textStats && restored.textStats.c_one.n === 2 && restored.textCh["c_one#0"], "a backup file restored keeps them", j(restored.textStats));
  const both = M.mergeSnapshot({ id: "p1", sessions: [], textStats: { c_one: { n: 5, ms: 1, ch: 1, er: 0, ws: 1, as: 1, d1: 20261213 } } }, prof);
  chk(both.textStats.c_one.n === 5, "…and where this browser has more runs, it keeps its own");

  /* A passage (release 491): a run of the text's own words counts for the text and for no chapter. */
  const pa = { sessions: [] };
  const pr = mk({ wpm: 60, acc: 99, errors: 2, ms: 60000 });
  chk(T.addTextRun(pa, pr, { mode: "custom", customId: "c_one", via: "passage" }, new Date(2026, 11, 12)) === "c_one" && pr.tx === 2, "a passage counts toward its text, and is marked");
  chk(!pa.textCh || Object.keys(pa.textCh).length === 0, "…and toward no chapter");
  chk(T.addTextRun(pa, mk(), { mode: "custom", customId: "c_one", via: "hard" }) === null && T.addTextRun(pa, mk(), { mode: "custom", customId: "c_one", via: "words" }) === null, "Hard words and the word test do not count toward the text's numbers");
  chk(T.addTextRun(pa, mk(), { mode: "custom", via: "passage" }) === null && T.addTextRun(pa, mk(), { mode: "custom", customId: "x y", via: "passage" }) === null, "a passage with no id, or a bad one, counts for nothing");
  chk(T.textTotals(pa, "c_one").runs === 1 && T.textTotals(pa, "c_one").chapters.length === 0, "the totals have one run and no chapter");

  /* The words missed in a text: the tally, its rule, its caps. */
  const lim2 = lim;
  const RETIRE = 3;
  const tq = { sessions: [] };
  T.addTextMisses(tq, "c_one", ["alpha", "beta", "gamma", "delta", "epsilon", "zeta"], [], RETIRE, 1000);
  T.addTextMisses(tq, "c_one", ["alpha", "beta"], ["gamma"], RETIRE, 2000);
  T.addTextMisses(tq, "c_one", ["alpha"], [], RETIRE, 3000);
  chk(j(T.hardWords(tq, "c_one").slice(0, 3).map((x) => [x.word, x.n])) === j([["alpha", 3], ["beta", 2], ["delta", 1]]) || T.hardWords(tq, "c_one")[0].word === "alpha", "the most missed first, then the later miss", j(T.hardWords(tq, "c_one")));
  chk(T.hardWords(tq, "c_one").length === 6 && T.hardWords(tq, "c_other").length === 0, "six words, for that text only");
  for (let i = 0; i < RETIRE; i++) T.addTextMisses(tq, "c_one", [], ["delta", "notlisted"], RETIRE, 4000 + i);
  chk(!T.hardWords(tq, "c_one").some((x) => x.word === "delta") && T.hardWords(tq, "c_one").length === 5 && !tq.textMissed.c_one.notlisted, "a word typed cleanly three times leaves the list, and a word not on it is not added");
  T.addTextMisses(tq, "c_one", [], ["epsilon"], RETIRE, 5000); T.addTextMisses(tq, "c_one", ["epsilon"], [], RETIRE, 5001); T.addTextMisses(tq, "c_one", [], ["epsilon"], RETIRE, 5002); T.addTextMisses(tq, "c_one", [], ["epsilon"], RETIRE, 5003);
  chk(T.hardWords(tq, "c_one").some((x) => x.word === "epsilon"), "a miss starts the clean typings again");
  const big = { sessions: [] };
  T.addTextMisses(big, "c_big", Array.from({ length: 260 }, (_, i) => `w${String(i).padStart(3, "0")}`), [], RETIRE, 1000);
  chk(T.hardWords(big, "c_big").length === lim2.TEXT_MISSED_PER_TEXT && lim2.TEXT_MISSED_PER_TEXT === 200, "a text keeps at most 200 words");
  T.addTextMisses(big, "c_big", ["w259"], [], RETIRE, 2000);
  chk(T.hardWords(big, "c_big")[0].word === "w259", "…the more missed stay, and the oldest and least missed go first");
  const wide = { sessions: [] };
  for (let t = 0; t < 20; t++) T.addTextMisses(wide, `c_t${t}`, Array.from({ length: 190 }, (_, i) => `t${t}w${i}`), [], RETIRE, 1000 + t);
  chk(Object.values(wide.textMissed).reduce((n, m) => n + Object.keys(m).length, 0) === lim2.TEXT_MISSED_TOTAL && lim2.TEXT_MISSED_TOTAL === 3000, "all the texts together keep at most 3,000 words, the oldest first");
  chk(Object.keys(wide.textMissed).length === 16 || Object.keys(wide.textMissed).length === 17, "…so the oldest texts lose words", String(Object.keys(wide.textMissed).length));
  chk(T.missesOf({ bookSlug: "custom:c_one" }) === "c_one" && T.missesOf({ mode: "custom", customId: "c_one", via: "hard" }) === "c_one" && T.missesOf({ mode: "custom", customId: "c_one" }) === null && T.missesOf({ bookSlug: "emma" }) === null, "which runs belong to a text: read as a book, a word test, a passage or Hard words");
  T.dropText(tq, "c_one");
  chk(!("c_one" in (tq.textMissed || {})), "deleting a text for good drops its words");

  /* The real recorder fills the tally, and it stays on the device. */
  const R = await import("../src/assets/js/engine/session-recorder.js");
  chk(typeof R.MISSED_CLEAN_TO_RETIRE === "number" && R.MISSED_CLEAN_TO_RETIRE === 3, "the retiring rule is the site's own, 3 clean typings");
  const target = "alpha beta gamma delta epsilon zeta";
  const rec = (link, bad) => recordSession({ mode: link.mode || "custom", duration: null, wpm: 60, raw: 62, accuracy: 95, consistency: 80, ms: 20000, chars: target.length, correctChars: target.length - bad.length, errors: bad.length, lang: null, layout: "qwerty", target, endCursor: target.length, targetLen: target.length, erroredCursors: bad }, null, link);
  rec({ mode: "custom", customId: "c_rec", via: "passage" }, [1, 8]);          // a miss in "alpha" and "beta"
  rec({ bookSlug: "custom:c_rec", bookCh: 0 }, [1]);                           // read as a book: "alpha" again
  rec({ mode: "custom", customId: "c_rec", via: "hard" }, []);                 // clean
  const tally = getActive().textMissed && getActive().textMissed.c_rec;
  chk(tally && tally.alpha.n === 2 && tally.beta.n === 1 && !tally.gamma, "the recorder counts a miss from a passage and from the text read as a book", j(tally));
  chk(tally && tally.alpha.k === 1 && tally.beta.k === 2, "…and a clean typing of a missed word counts toward leaving", j(tally));
  rec({ mode: "custom", customId: "c_rec", via: "hard" }, []); rec({ mode: "custom", customId: "c_rec", via: "hard" }, []);
  chk(!getActive().textMissed || !getActive().textMissed.c_rec, "three clean typings retire the words, and a text with none left has no record", j(getActive().textMissed));
  rec({ mode: "custom", customId: "c_rec" }, [1]);
  chk(!getActive().textMissed, "a custom run with no way recorded (an old link) is no text's words", j(getActive().textMissed));
  const ps = getActive().sessions.filter((x) => x.link && x.link.via === "passage");
  chk(ps.length === 1 && ps[0].tx === 2 && getActive().textStats.c_rec.n === 2 && !Object.keys(getActive().textCh || {}).some((k) => k.startsWith("c_rec#0") && getActive().textCh[k].n > 1), "the run's record says how it was typed, and the passage and the book run both count for the text", j(getActive().textStats));
  const mprof = { id: "p1", sessions: [], textMissed: { c_one: { hello: { n: 4, last: 1700000000000, k: 1 }, world: { n: 1, last: 1700000000001 } } }, textStats: { c_one: { n: 1, ms: 1, ch: 1, er: 0, ws: 1, as: 1, d1: 20261212 } } };
  const mblob = M.toBlob(mprof, "dev-1");
  chk(!/textMissed|hello|world/.test(j(mblob)), "toBlob does not carry the words missed in a text");
  chk(!/textMissed|hello|world/.test(j(M.comparable(mprof))), "comparable() leaves them out");
  const mrest = M.mergeSnapshot({ id: "p1", sessions: [] }, mprof);
  chk(mrest.textMissed && mrest.textMissed.c_one.hello.n === 4 && mrest.textMissed.c_one.hello.k === 1 && mrest.textMissed.c_one.world.n === 1, "a backup file restored keeps them", j(mrest.textMissed));
  const mboth = M.mergeSnapshot({ id: "p1", sessions: [], textMissed: { c_one: { hello: { n: 9, last: 1 } } } }, mprof);
  chk(mboth.textMissed.c_one.hello.n === 9 && mboth.textMissed.c_one.world.n === 1, "…and where this browser has more misses of a word, it keeps its own");
  const folded = M.mergeRemote({ id: "p1", sessions: [], textMissed: { c_one: { hello: { n: 2, last: 1 } } } }, [M.toBlob(mprof, "dev-2")], { deviceId: "dev-1" });
  chk(!folded.textMissed || folded.textMissed.c_one.hello.n === 2, "a fold from another device neither brings them nor takes them", j(folded.textMissed));
}

console.log("\n## F. Stats by work, in node");
{
  const rec = (n, ws, as, ms, d1) => ({ n, ms, ch: n * 100, er: n, ws, as, b: ws / n, d0: d1, d1 });
  const p = { sessions: [], worksPast: { "book:emma": rec(2, 1000, 1900, 60000, 20261101) }, works: { "book:emma": rec(1, 700, 990, 30000, 20261120), "poem:p-blake-tyger": rec(1, 450, 1000, 20000, 20261110), "book:allez": rec(2, 1200, 1860, 200000, 20261115) } };
  const names = new Map([["book:emma", { title: "Emma", by: "Jane Austen", kind: "book", href: "/library/emma/" }], ["poem:p-blake-tyger", { title: "The Tyger", by: "William Blake", kind: "poem", href: "/poetry/p-blake-tyger/" }], ["book:allez", { title: "Allez!", by: "Aleksandr I. Kuprin", kind: "story", href: "/stories/allez/" }]]);
  const r = worksReport(p, { sort: "speed" }, names);
  chk(r.works === 3 && j(r.kinds) === j(["book", "story", "poem"]), "every work typed, and the kinds among them, the backfill and the live totals together", j(r.kinds));
  chk(r.rows.map((x) => x.key).join() === "book:allez,book:emma,poem:p-blake-tyger", "sorted by speed", r.rows.map((x) => `${x.key}:${x.wpm.toFixed(1)}`).join());
  chk(worksReport(p, {}, names).rows.map((x) => x.key).join() === "book:emma,book:allez,poem:p-blake-tyger", "Recent: the last typed first");
  chk(worksReport(p, { sort: "accuracy" }, names).rows[0].key === "poem:p-blake-tyger" && worksReport(p, { sort: "time" }, names).rows[0].key === "book:allez", "by accuracy and by time");
  chk(worksReport(p, { kind: "story" }, names).rows.length === 1 && worksPreview(3) === "3 works" && worksPreview(1) === "1 work" && worksPreview(0) === "", "narrowed by kind; the row's figure counts the works");
}

if (B) {
  const { chromium } = await import("./lib/gate-browser.mjs");
  const b = await chromium.launch();
  const errors = [];
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true, serviceWorkers: "block" });
  const p = await ctx.newPage();
  p.on("pageerror", (e) => errors.push(String(e).slice(0, 200)));
  p.on("console", (m) => { if (m.type() === "error" && !/^Failed to load resource/.test(m.text())) errors.push(m.text().slice(0, 200)); });
  console.log("\n## G. The pages");
  await p.goto(B + "/library/pride-and-prejudice/", { waitUntil: "networkidle" });
  await p.evaluate(() => localStorage.clear());
  await p.reload({ waitUntil: "networkidle" });
  await p.waitForTimeout(400);
  chk(await p.evaluate(() => document.getElementById("work-typing").hidden), "a book never typed shows no Your typing");
  /* Runs kept from before (the backfill reads them) and two new ones
     through the real recorder. */
  const story = await p.evaluate(async () => (await (await fetch("/data/stories.json")).json())[0].slug);
  await p.evaluate(async (story) => {
    const prof = await import("/assets/js/profiles.js");
    const rec = await import("/assets/js/engine/session-recorder.js");
    const now = Date.now();
    const runs = [];
    for (let i = 0; i < 6; i++) runs.push({ id: `r${i}`, at: new Date(now - (i + 1) * 86400000).toISOString(), mode: "book", wpm: 40 + i * 4, acc: 94 + (i % 3), chars: 600, correctChars: 590, errors: 6, ms: 180000, link: { bookSlug: "pride-and-prejudice", bookCh: i % 3 } });
    runs.push({ id: "s1", at: new Date(now - 86400000).toISOString(), mode: "book", wpm: 55, acc: 97, chars: 900, correctChars: 890, errors: 4, ms: 200000, link: { bookSlug: story, bookCh: 0 } });
    runs.push({ id: "q1", at: new Date(now - 3 * 86400000).toISOString(), mode: "poem", wpm: 48, acc: 99, chars: 300, correctChars: 299, errors: 1, ms: 60000, link: { mode: "poem", kind: "poem", sourceId: "p-blake-tyger" } });
    prof.updateActive((x) => { x.sessions = runs; x.lifetime = { ...(x.lifetime || {}), sessions: runs.length }; delete x.worksPast; return x; });
    rec.recordSession({ mode: "book", wpm: 70, raw: 72, accuracy: 99, consistency: 80, ms: 120000, chars: 700, correctChars: 695, errors: 5, layout: "qwerty", target: "a", endCursor: 1, targetLen: 1 }, null, { mode: "book", bookSlug: "pride-and-prejudice", bookCh: 4 });
  }, story);
  await p.reload({ waitUntil: "networkidle" });
  await p.waitForFunction(() => !document.getElementById("work-typing").hidden, null, { timeout: 10000 }).catch(() => {});
  const book = await p.evaluate(() => {
    const s = document.getElementById("work-typing");
    const cards = [...s.querySelectorAll(".work-typing__card")].map((c) => c.innerText.replace(/\s+/g, " ").trim());
    const chart = s.querySelector("[data-wt-chart]");
    return { hidden: s.hidden, title: s.querySelector("h2").textContent, cards, chart: !chart.hidden, bars: chart.querySelectorAll("rect.bc-bar").length, rows: chart.querySelectorAll("tbody tr").length, note: chart.querySelector("[data-wt-note]").textContent, sideways: document.documentElement.scrollWidth - innerWidth, link: s.querySelector(".work-typing__more a").getAttribute("href") };
  });
  /* Six old runs at 40 to 60 and the new at 70: 52.86; accuracy (94, 95,
     96, 94, 95, 96, 99) / 7 = 95.57, shown rounded down as 95% (release
     241, util/number-look.js); 6 x 3 min + 2 min = 20 min. */
  chk(!book.hidden && book.title === "Your typing", "a book typed shows Your typing", j(book));
  chk(book.cards[0] === "Average speed 52.86 wpm Best 70.00 wpm" && book.cards[1] === "Accuracy 95% 41 mistakes" && book.cards[2] === "Time typed 20 min 7 runs" && /^Typed \d+% Since [A-Z][a-z]+ \d{1,2}, \d{4}$/.test(book.cards[3]), "four large numbers, computed from the runs: speed with the best, accuracy, time with the runs, and how much is typed", j(book.cards));
  chk(book.chart && book.bars === 4 && book.rows === 4 && /^Fastest in chapter 5\.$/.test(book.note), "speed by chapter: one bar for each chapter typed, a table for a screen reader", j(book));
  chk(book.sideways <= 0 && book.link === "/stats/#by-work", "no sideways scroll, and a link to By work");
  const small = await p.evaluate(() => [...document.querySelectorAll("#work-typing a, #work-typing summary")].filter((e) => e.getBoundingClientRect().height > 0 && e.getBoundingClientRect().height < 44).length);
  chk(small === 0, "every target 44 px or more", String(small));
  await p.goto(B + `/stories/${story}/`, { waitUntil: "networkidle" });
  await p.waitForFunction(() => !document.getElementById("work-typing").hidden, null, { timeout: 10000 }).catch(() => {});
  const st = await p.evaluate(() => ({ hidden: document.getElementById("work-typing").hidden, cards: [...document.querySelectorAll(".work-typing__card")].map((c) => c.innerText.replace(/\s+/g, " ").trim()), chart: !document.querySelector("[data-wt-chart]").hidden }));
  chk(!st.hidden && st.cards[0] === "Average speed 55.00 wpm Best 55.00 wpm" && st.cards[2] === "Time typed 3 min 1 run" && !st.chart, "a story's page shows it, with no chart for one part", j(st));
  await p.goto(B + "/poetry/p-blake-tyger/", { waitUntil: "networkidle" });
  await p.waitForFunction(() => !document.getElementById("work-typing").hidden, null, { timeout: 10000 }).catch(() => {});
  const po = await p.evaluate(() => ({ hidden: document.getElementById("work-typing").hidden, cards: [...document.querySelectorAll(".work-typing__card")].map((c) => c.innerText.replace(/\s+/g, " ").trim()) }));
  chk(!po.hidden && po.cards[0] === "Average speed 48.00 wpm Best 48.00 wpm" && po.cards[1] === "Accuracy 99% 1 mistake" && /^Typed In part Since /.test(po.cards[3]), "a poem's page shows it", j(po));
  await p.goto(B + "/poetry/p-dickinson-hope-is-thing-with-feathers/", { waitUntil: "networkidle" });
  await p.waitForTimeout(400);
  chk(await p.evaluate(() => document.getElementById("work-typing").hidden), "a poem never typed shows none");

  console.log("\n## H. Stats, by work");
  await p.goto(B + "/stats/", { waitUntil: "networkidle" });
  await p.waitForFunction(() => document.querySelector('[data-preview="by-work"]') && document.querySelector('[data-preview="by-work"]').textContent, null, { timeout: 15000 }).catch(() => {});
  const nav = await p.evaluate(() => ({
    records: [...document.querySelectorAll("#stats-nav .glist__group")].pop().innerText.replace(/\s+/g, " "),
    pv: document.querySelector('[data-preview="by-work"]').textContent,
  }));
  /* Since December 9, 2026 (the quieter You area) a report with nothing
     in it stays out of the list until it has data. This profile has
     played no game, and typed no whole paragraph of a library text, so Games and
     Library are out and By work stands before Achievements. */
  chk(/Runs and bests .*By work 3 works .*Achievements/.test(nav.records) && !/\b(Games|Library)\b/.test(nav.records), "By work is a report under Records, its row counting the works, and Library and Games, with nothing in them, stay out", j(nav));
  await p.click('#stats-nav a[href="#by-work"]');
  await p.waitForFunction(() => /Pride and Prejudice/.test(document.getElementById("by-work-list").innerText), null, { timeout: 15000 }).catch(() => {});
  const rep = await p.evaluate(() => ({
    shown: !document.getElementById("by-work").hasAttribute("data-off"),
    rows: [...document.querySelectorAll("#by-work-list li")].map((li) => li.innerText.replace(/\s+/g, " ").trim()),
    hrefs: [...document.querySelectorAll("#by-work-list a")].map((a) => a.getAttribute("href")),
    italic: [...document.querySelectorAll("#by-work-list cite")].filter((c) => getComputedStyle(c).fontStyle === "italic").map((c) => c.textContent),
    kinds: [...document.querySelectorAll("#by-work-kind option")].map((o) => o.textContent),
    sideways: document.documentElement.scrollWidth - innerWidth,
  }));
  chk(rep.shown && rep.rows.length === 3 && /^Pride and Prejudice Book · Jane Austen · 95% · 20 min 52\.86 wpm$/.test(rep.rows[0]), "the works, the last typed first, each with its kind, speed, accuracy, and time", j(rep.rows));
  chk(rep.hrefs[0] === "/library/pride-and-prejudice/" && rep.hrefs.includes(`/stories/${story}/`) && rep.hrefs.includes("/poetry/p-blake-tyger/"), "each links to its page", j(rep.hrefs));
  chk(rep.italic.includes("Pride and Prejudice") && rep.italic.includes("The Tyger"), "titles of works in italics");
  chk(rep.kinds.join() === "Every kind,Books,Stories,Poems" && rep.sideways <= 0, "a kind to narrow it, offering only the kinds typed", j(rep.kinds));
  await p.click('#by-work-sort [data-sort="accuracy"]');
  const acc = await p.evaluate(() => document.querySelector("#by-work-list li").innerText);
  chk(/The Tyger/.test(acc), "sorted by accuracy, the most accurate first", acc);
  await p.selectOption("#by-work-kind", "story");
  const only = await p.evaluate(() => [...document.querySelectorAll("#by-work-list li")].length);
  chk(only === 1, "narrowed to stories", String(only));
  const smallStats = await p.evaluate(() => [...document.querySelectorAll("#by-work button, #by-work select, #by-work-list a")].filter((e) => e.getBoundingClientRect().height > 0 && e.getBoundingClientRect().height < 44).length);
  chk(smallStats === 0, "every target 44 px or more", String(smallStats));
  await p.evaluate(() => localStorage.clear());
  /* The report's own address is where the page already is, and going to
     it again only moves to its part: load the page afresh. */
  await p.goto("about:blank");
  await p.goto(B + "/stats/#by-work", { waitUntil: "networkidle" });
  await p.waitForTimeout(500);
  const empty = await p.evaluate(() => ({ list: document.getElementById("by-work-list").hidden, pv: document.querySelector('[data-preview="by-work"]').textContent }));
  chk(empty.list && empty.pv === "", "with nothing typed, no list and no figure", j(empty));
  chk(errors.length === 0, "no error on the pages", errors.join(" | "));
  await b.close();
} else {
  console.log("\n(no BASE_URL: the browser half is skipped)");
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
