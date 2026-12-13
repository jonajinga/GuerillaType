#!/usr/bin/env node
/* Moving a saved text to the new database, and never losing one
   (plans/your-texts.md, release 4; engine/texts-move.js, texts-db.js).

   Every section starts from texts as an older build kept them: a record
   in localStorage, the words in the old database ("tt-custom") or
   inline in the record. The move is then asked for the way the site
   asks for it, by reading the text's words (getChapters, getSegments).

     A. A text with segments and chapters moves: the new copy is the old
        chapters, paragraph for paragraph; the record says v 2 and
        counts parts; the old body is untouched, byte for byte; the old
        record is written down as it was.
     B. The place by segment is carried to the one place a text has:
        the text opens at the paragraph the segment began at, and shows
        the same share done.
     C. A text with a chapter place further on keeps that place.
     D. A text from before chapters were kept (segments only), and one
        kept inline in localStorage, both move.
     E. Nothing is lost when a step is refused: the new database, the
        note of the old record, the record itself. Each time the text
        stays as it was, still on the list and still readable, and
        moves on a later read.
     F. A text deleted while it moves leaves nothing behind.
     G. The old database is still version 1 and still holds every moved
        text, so a page running an older script reads on.
     H. A new text is kept in the new database alone; deleting a text
        deletes both copies.
     I. A list the browser cleared comes back from the database; a list
        that is there and empty stays empty.
     J. Sync reads a moved text's words through engine/texts-io.js.
     K. Two reads at once move a text once.
     L. A removed text (release 488) carries its removal in the database's
        copy of its record, so a cleared list that is brought back sends it
        to the removed list and never to the list; put back, it is a text
        of the list again.

   Usage: BASE_URL=http://127.0.0.1:8765 node scripts/check-texts-move.mjs */
import { chromium } from "./lib/gate-browser.mjs";

const B = process.env.BASE_URL;
if (!B) { console.log("texts-move: needs BASE_URL (a built site, served); skipped"); process.exit(0); }
let pass = 0, fail = 0;
const chk = (ok, n, x = "") => { console.log(`  ${ok ? "PASS" : "FAIL"}  ${n}${x ? "  " + x : ""}`); ok ? pass++ : fail++; };
const b = await chromium.launch();

/* A page on the site with nothing of its own to do with texts, so the
   only code that touches them is what a section calls. */
const QUIET = "/license/";
const open = async () => {
  const ctx = await b.newContext({ viewport: { width: 1200, height: 800 }, serviceWorkers: "block" });
  const p = await ctx.newPage();
  p.on("pageerror", (e) => console.log("  PAGEERROR:", String(e).slice(0, 200)));
  await p.goto(B + QUIET, { waitUntil: "load" });
  await p.evaluate(() => {
    window.T = {
      mod: (name) => import(`/assets/js/engine/${name}.js`),
      list: () => JSON.parse(localStorage.getItem("tt:custom-texts") || "[]"),
      rec: (id) => window.T.list().find((x) => x.id === id) || null,
      idb: (name, store, fn, mode = "readonly", version) => new Promise((res, rej) => {
        const q = version ? indexedDB.open(name, version) : indexedDB.open(name);
        q.onupgradeneeded = () => { if (name === "tt-custom" && !q.result.objectStoreNames.contains("segments")) q.result.createObjectStore("segments", { keyPath: "id" }); };
        q.onerror = () => rej(q.error);
        q.onsuccess = () => {
          const db = q.result;
          if (!db.objectStoreNames.contains(store)) { const v = db.version; db.close(); res({ missing: true, version: v }); return; }
          const t = db.transaction(store, mode);
          const out = fn(t.objectStore(store));
          t.oncomplete = () => { const v = db.version; db.close(); res({ value: out && "result" in out ? out.result : out, version: v }); };
          t.onerror = () => rej(t.error);
        };
      }),
      oldBody: async (id) => (await window.T.idb("tt-custom", "segments", (s) => s.get(id))).value || null,
      newDoc: async (id) => { const r = await window.T.idb("tt-texts", "docs", (s) => s.get(id)); return r.missing ? null : (r.value || null); },
      newRec: async (id) => { const r = await window.T.idb("tt-texts", "texts", (s) => s.get(id)); return r.missing ? null : (r.value || null); },
      /* A text as an older build kept it. */
      seedOld: async (rec, body) => {
        if (body) await window.T.idb("tt-custom", "segments", (s) => s.put({ id: rec.id, ...body }), "readwrite", 1);
        localStorage.setItem("tt:custom-texts", JSON.stringify([rec, ...window.T.list()]));
      },
      profile: async () => (await import("/assets/js/profiles.js")).getActive(),
    };
  });
  return { ctx, p };
};

/* Three chapters; the old segments carry the title and the headings as
   typed text, as they did, and the chapters do not. */
const FIX = `(() => {
  const sent = (w, i) => w + " sentence " + i + " has enough plain words in it to be prose.";
  const chapters = ["One", "Two", "Three"].map((name, c) => ({
    title: "CHAPTER " + name,
    paragraphs: Array.from({ length: 8 }, (_, j) => ({ id: "p" + j, text: [0, 1, 2, 3].map((k) => sent(name, j * 4 + k)).join(" ") })),
  }));
  const segments = [];
  chapters.forEach((c, ci) => c.paragraphs.forEach((p, j) => segments.push((ci === 0 && j === 0 ? "The Test Book " : "") + (j === 0 ? c.title + " " : "") + p.text)));
  return { chapters, segments };
})()`;

// ══ A, B, G ══════════════════════════════════════════════════════
console.log("\n## A. A text moves, and the old copy stays");
{
  const { ctx, p } = await open();
  const r = await p.evaluate(async (FIXsrc) => {
    const { chapters, segments } = eval(FIXsrc);
    const old = { id: "c_oldbook", title: "The Test Book", createdAt: "2026-10-01T10:00:00.000Z", bytes: segments.join(" ").length, segCount: segments.length, chapCount: 3, lastSeg: 10, meta: null, forLesson: true, play: { mode: "repeat", limit: { kind: "words", n: 50 }, filter: "" } };
    await T.seedOld(old, { segments, chapters });
    const bodyBefore = JSON.stringify(await T.oldBody("c_oldbook"));
    const m = await T.mod("custom-text");
    const got = await m.getChapters("c_oldbook");
    const parts = await m.getSegments("c_oldbook");
    const prof = await T.profile();
    const rs = await T.mod("resume-spot");
    const bs = await T.mod("book-structure");
    const slug = bs.customBookSlug("c_oldbook");
    const sig = bs.bookStructureSig(chapters);
    return {
      same: JSON.stringify(got) === JSON.stringify(chapters),
      rec: T.rec("c_oldbook"),
      doc: JSON.stringify((await T.newDoc("c_oldbook") || {}).chapters) === JSON.stringify(chapters),
      newRec: await T.newRec("c_oldbook"),
      bodySame: JSON.stringify(await T.oldBody("c_oldbook")) === bodyBefore,
      frozen: JSON.parse(localStorage.getItem("tt:custom-texts-v1") || "{}")["c_oldbook"],
      parts: parts.length, firstPart: parts[0], part10: parts[10],
      place: rs.bookPlace(prof, slug, sig),
      share: rs.typedShare(prof, slug, chapters.map((c) => c.paragraphs.length), sig),
      marks: Object.values(((prof.bookProgress || {})[slug] || {}).typed || {}),
      oldVersion: (await T.idb("tt-custom", "segments", (s) => s.count())).version,
      seg10: segments[10],
    };
  }, FIX);
  chk(r.same, "the chapters read back are the old chapters, paragraph for paragraph");
  chk(r.doc, "…and that is what the new database holds");
  chk(!!r.rec && r.rec.v === 2 && r.rec.segCount === 24 && r.rec.chapCount === 3 && !("lastSeg" in r.rec) && !("segments" in r.rec), "the record says v 2 and counts 24 parts, one for each paragraph", JSON.stringify(r.rec));
  chk(!!r.rec && r.rec.title === "The Test Book" && r.rec.forLesson === true && !!r.rec.play && r.rec.createdAt === "2026-10-01T10:00:00.000Z", "…and keeps its title, its lesson pin, its word test setup and its date");
  chk(!!r.newRec && r.newRec.v === 2 && r.newRec.title === "The Test Book", "a copy of the record sits beside the words in the new database");
  chk(r.bodySame, "the old body is untouched, byte for byte");
  chk(!!r.frozen && r.frozen.lastSeg === 10 && r.frozen.segCount === 24 && !("v" in r.frozen), "the old record is written down as it was", JSON.stringify(r.frozen));
  chk(r.parts === 24 && !/CHAPTER|The Test Book/.test(r.firstPart), "a part is a paragraph: no title and no heading is typed as text", JSON.stringify(String(r.firstPart).slice(0, 40)));

  console.log("\n## B. The place by segment is carried over");
  chk(!!r.rec && r.rec.moved && r.rec.moved.lastSeg === 10 && r.rec.moved.took === "segment" && r.rec.moved.part === 10 && r.rec.moved.marked === true, "the record keeps the old place and says which one was taken", JSON.stringify(r.rec && r.rec.moved));
  chk(!!r.place && r.place.kind === "after" && r.place.ch === 1 && r.place.para === 1, "the text opens after chapter 2's second paragraph, where segment 11 began", JSON.stringify(r.place));
  chk(r.seg10.includes(r.part10.slice(0, 40)), "…and that paragraph holds the words the old segment began with");
  chk(r.share.done === 10 && r.share.total === 24, "ten of 24 parts show as typed, the share the segment place stood for", JSON.stringify(r.share));
  chk(r.marks.length === 10 && r.marks.every((m) => m.moved === true && !("wpm" in m)), "the marks say they were moved, and claim no speed");

  console.log("\n## G. The old database still serves an older script");
  chk(r.oldVersion === 1, "the old database is still version 1", String(r.oldVersion));
  const old = await p.evaluate(async () => {
    const m = await T.mod("custom-store");
    return { segs: (await m.getSegments("c_oldbook")).length, chs: (await m.getChapters("c_oldbook")).length };
  });
  chk(old.segs === 24 && old.chs === 3, "the old reader still finds the moved text's segments and chapters", JSON.stringify(old));
  await ctx.close();
}

// ══ C ════════════════════════════════════════════════════════════
console.log("\n## C. A chapter place further on is kept");
{
  const { ctx, p } = await open();
  const r = await p.evaluate(async (FIXsrc) => {
    const { chapters, segments } = eval(FIXsrc);
    const bs = await T.mod("book-structure");
    const pr = await import("/assets/js/profiles.js");
    const slug = bs.customBookSlug("c_chap"), sig = bs.bookStructureSig(chapters);
    const typed = {};
    for (let i = 0; i < 8; i++) typed["0:p" + i] = { wpm: 50, acc: 98, at: "2026-11-01T10:00:0" + i + ".000Z" };
    for (let i = 0; i < 6; i++) typed["1:p" + i] = { wpm: 50, acc: 98, at: "2026-11-02T10:00:0" + i + ".000Z" };
    pr.updateActive((x) => { x.bookProgress = { ...(x.bookProgress || {}), [slug]: { typed, lastChapter: 1, lastParagraphId: "p5", sig } }; return x; });
    await T.seedOld({ id: "c_chap", title: "By chapter", createdAt: "2026-10-01T10:00:00.000Z", bytes: 9000, segCount: segments.length, chapCount: 3, lastSeg: 4, meta: null }, { segments, chapters });
    const m = await T.mod("custom-text");
    await m.getChapters("c_chap");
    const rs = await T.mod("resume-spot");
    const prof = pr.getActive();
    return { moved: T.rec("c_chap").moved, place: rs.bookPlace(prof, slug, sig), marks: Object.values(prof.bookProgress[slug].typed).filter((x) => x.moved).length, n: Object.keys(prof.bookProgress[slug].typed).length };
  }, FIX);
  chk(r.moved.took === "chapter" && r.moved.lastSeg === 4, "14 parts typed by chapter beat segment 5: the chapter place is taken, the other written down", JSON.stringify(r.moved));
  chk(r.place.ch === 1 && r.place.para === 5 && r.marks === 0 && r.n === 14, "…and the profile's marks are left exactly as they were", JSON.stringify(r.place));

  const t = await p.evaluate(async (FIXsrc) => {
    const { chapters, segments } = eval(FIXsrc);
    await T.seedOld({ id: "c_said", title: "Said so", createdAt: "2026-10-02T10:00:00.000Z", bytes: 9000, segCount: segments.length, chapCount: 3, lastSeg: 20, typedBy: "chapter", typedAt: "2026-12-01T00:00:00.000Z", meta: null }, { segments, chapters });
    const m = await T.mod("custom-text");
    await m.getChapters("c_said");
    return T.rec("c_said");
  }, FIX);
  chk(t.moved.took === "chapter" && t.typedBy === "chapter" && t.typedAt === "2026-12-01T00:00:00.000Z", "a text that says it was typed by chapter last keeps the chapter place, however far the segments went", JSON.stringify(t.moved));
  await ctx.close();
}

// ══ D ════════════════════════════════════════════════════════════
console.log("\n## D. Older shapes move too");
{
  const { ctx, p } = await open();
  const r = await p.evaluate(async (FIXsrc) => {
    const { chapters, segments } = eval(FIXsrc);
    // Before chapters were kept: segments only, in the old database.
    await T.seedOld({ id: "c_segonly", title: "Segments only", createdAt: "2026-08-01T10:00:00.000Z", bytes: 9000, segCount: segments.length, lastSeg: 0, meta: null }, { segments });
    // Before the database: the words inline in the record.
    await T.seedOld({ id: "c_inline", title: "Inline", createdAt: "2026-07-01T10:00:00.000Z", bytes: 9000, lastSeg: 2, meta: null, segments, chapters }, null);
    const sizeBefore = localStorage.getItem("tt:custom-texts").length;
    const m = await T.mod("custom-text");
    const a = await m.getChapters("c_segonly");
    const b2 = await m.getSegments("c_inline");
    const words = (cs) => cs.flatMap((c) => c.paragraphs.map((x) => x.text)).join(" ").replace(/\s+/g, " ");
    return {
      a: T.rec("c_segonly"), aWords: words(a).length, segWords: segments.join(" ").replace(/\s+/g, " ").length, aDoc: !!(await T.newDoc("c_segonly")),
      b: T.rec("c_inline"), bParts: b2.length, bOld: await T.oldBody("c_inline"), bDoc: !!(await T.newDoc("c_inline")),
      sizeBefore, sizeAfter: localStorage.getItem("tt:custom-texts").length,
      frozenInline: JSON.parse(localStorage.getItem("tt:custom-texts-v1"))["c_inline"],
    };
  }, FIX);
  chk(r.a.v === 2 && r.aDoc && r.a.segCount > 0, "a text with segments and no chapters moves, its chapters built from its words", JSON.stringify({ parts: r.a.segCount, chapters: r.a.chapCount }));
  chk(Math.abs(r.aWords - r.segWords) <= r.segWords * 0.02, "…and it has the same words, to within the headings", `${r.aWords} of ${r.segWords} characters`);
  chk(r.b.v === 2 && r.bDoc && r.bParts === 24 && !("segments" in r.b) && !("chapters" in r.b), "a text kept inline in the record moves, and the record lets go of the words");
  chk(!!r.bOld && r.bOld.segments.length === 24 && r.bOld.chapters.length === 3, "…after its old copy was put in the old database, so the way back does not rest on the record");
  chk(r.sizeAfter < r.sizeBefore / 3 && !!r.frozenInline && !("segments" in r.frozenInline) && r.frozenInline.lastSeg === 2, "…and localStorage is smaller for it, the old record written down without the words", `${r.sizeBefore} -> ${r.sizeAfter}`);
  await ctx.close();
}

// ══ E ════════════════════════════════════════════════════════════
console.log("\n## E. A refused step loses nothing");
for (const how of ["database", "note", "record"]) {
  const { ctx, p } = await open();
  const r = await p.evaluate(async ({ FIXsrc, how }) => {
    const { chapters, segments } = eval(FIXsrc);
    await T.seedOld({ id: "c_refused", title: "Refused", createdAt: "2026-10-01T10:00:00.000Z", bytes: 9000, segCount: segments.length, chapCount: 3, lastSeg: 6, meta: null }, { segments, chapters });
    const recBefore = JSON.stringify(T.rec("c_refused"));
    const bodyBefore = JSON.stringify(await T.oldBody("c_refused"));
    const nativeOpen = IDBFactory.prototype.open;
    const realSet = Storage.prototype.setItem;
    if (how === "database") {
      IDBFactory.prototype.open = function (name) { if (name === "tt-texts") throw new DOMException("refused", "QuotaExceededError"); return nativeOpen.apply(this, arguments); };
    } else {
      const key = how === "note" ? "tt:custom-texts-v1" : "tt:custom-texts";
      Storage.prototype.setItem = function (k, v) { if (k === key) throw new DOMException("full", "QuotaExceededError"); return realSet.call(this, k, v); };
    }
    const m = await T.mod("custom-text");
    const got = await m.getChapters("c_refused");
    const segs = await m.getSegments("c_refused");
    const during = { chapters: JSON.stringify(got) === JSON.stringify(chapters), segs: segs.length, rec: JSON.stringify(T.rec("c_refused")) === recBefore, body: JSON.stringify(await T.oldBody("c_refused")) === bodyBefore };
    // The browser takes writes again.
    IDBFactory.prototype.open = nativeOpen;
    Storage.prototype.setItem = realSet;
    const again = await m.getChapters("c_refused");
    return { during, after: T.rec("c_refused"), again: JSON.stringify(again) === JSON.stringify(chapters), body: JSON.stringify(await T.oldBody("c_refused")) === bodyBefore, doc: !!(await T.newDoc("c_refused")) };
  }, { FIXsrc: FIX, how });
  chk(r.during.chapters && r.during.segs === 24, `${how} refused: the text is still read, from its old copy`, JSON.stringify(r.during));
  chk(r.during.rec && r.during.body, `${how} refused: its record and its old body are exactly as they were`);
  chk(r.after.v === 2 && r.again && r.doc && r.body && r.after.moved.lastSeg === 6, `${how} taken again: the next read moves it, place and all`, JSON.stringify(r.after.moved));
  await ctx.close();
}

// ══ F, H, I, J, K ════════════════════════════════════════════════
console.log("\n## F. Deleted while it moves");
{
  const { ctx, p } = await open();
  const r = await p.evaluate(async (FIXsrc) => {
    const { chapters, segments } = eval(FIXsrc);
    await T.seedOld({ id: "c_going", title: "Going", createdAt: "2026-10-01T10:00:00.000Z", bytes: 9000, segCount: segments.length, chapCount: 3, lastSeg: 0, meta: null }, { segments, chapters });
    const mv = await T.mod("texts-move");
    const m = await T.mod("custom-text");
    const moving = mv.moveText("c_going");
    m.deleteSaved("c_going");
    const how = await moving;
    await new Promise((res) => setTimeout(res, 300));
    return { how, rec: T.rec("c_going"), doc: await T.newDoc("c_going"), old: await T.oldBody("c_going") };
  }, FIX);
  chk(r.rec === null && r.doc === null && r.old === null, "a text deleted while it moves is gone from the list and from both databases", JSON.stringify({ how: r.how, doc: !!r.doc, old: !!r.old }));

  console.log("\n## K. Two reads at once");
  const k = await p.evaluate(async (FIXsrc) => {
    const { chapters, segments } = eval(FIXsrc);
    await T.seedOld({ id: "c_twice", title: "Twice", createdAt: "2026-10-01T10:00:00.000Z", bytes: 9000, segCount: segments.length, chapCount: 3, lastSeg: 9, meta: null }, { segments, chapters });
    const m = await T.mod("custom-text");
    const [a, b2, c] = await Promise.all([m.getChapters("c_twice"), m.getSegments("c_twice"), m.getChapters("c_twice")]);
    const prof = await T.profile();
    const marks = Object.keys(prof.bookProgress["custom:c_twice"].typed).length;
    return { ok: JSON.stringify(a) === JSON.stringify(chapters) && b2.length === 24 && JSON.stringify(c) === JSON.stringify(chapters), marks, rec: T.rec("c_twice") };
  }, FIX);
  chk(k.ok && k.marks === 9 && k.rec.v === 2, "three reads at once give the same text and move it once", `marks=${k.marks}`);

  console.log("\n## H. New texts, and deleting");
  const h = await p.evaluate(async () => {
    const m = await T.mod("custom-text");
    const item = await m.saveText({ title: "Fresh", raw: "CHAPTER I\n\n" + "A fresh sentence of plain words to type. ".repeat(30) + "\n\nCHAPTER II\n\n" + "Another fresh sentence of plain words. ".repeat(30) });
    const rec = T.rec(item.id);
    const doc = await T.newDoc(item.id);
    const old = await T.oldBody(item.id);
    const parts = await m.getSegments(item.id);
    const before = { rec, doc: !!doc, chapters: doc ? doc.chapters.length : 0, old: !!old, parts: parts.length, newRec: !!(await T.newRec(item.id)) };
    const gone = m.deleteSaved(item.id);
    await new Promise((res) => setTimeout(res, 300));
    const twice = m.deleteSaved("c_twice");
    await new Promise((res) => setTimeout(res, 300));
    return { before, gone, after: { rec: T.rec(item.id), doc: await T.newDoc(item.id), newRec: await T.newRec(item.id) }, twice, twiceLeft: { doc: await T.newDoc("c_twice"), old: await T.oldBody("c_twice") } };
  });
  chk(h.before.rec.v === 2 && h.before.doc && h.before.chapters === 2 && !h.before.old && h.before.newRec, "a new text is kept in the new database alone, words and record", JSON.stringify(h.before));
  chk(h.before.rec.segCount === h.before.parts && !("lastSeg" in h.before.rec), "…and its record counts its parts", `${h.before.rec.segCount} parts`);
  chk(h.gone === true && h.after.rec === null && h.after.doc === null && h.after.newRec === null, "deleting it deletes words and record");
  chk(h.twice === true && h.twiceLeft.doc === null && h.twiceLeft.old === null, "deleting a moved text deletes both copies: a deleted text is not kept as a way back");
  await ctx.close();
}

console.log("\n## I. A cleared list comes back from the database");
{
  const { ctx, p } = await open();
  const r = await p.evaluate(async (FIXsrc) => {
    const { chapters, segments } = eval(FIXsrc);
    await T.seedOld({ id: "c_keep1", title: "Kept one", createdAt: "2026-10-01T10:00:00.000Z", bytes: 9000, segCount: segments.length, chapCount: 3, lastSeg: 0, meta: null }, { segments, chapters });
    await T.seedOld({ id: "c_keep2", title: "Kept two", createdAt: "2026-11-01T10:00:00.000Z", bytes: 9000, segCount: segments.length, chapCount: 3, lastSeg: 0, meta: null, forLesson: true }, { segments, chapters });
    const m = await T.mod("custom-text");
    const mv = await T.mod("texts-move");
    await mv.moveAll();
    await new Promise((res) => setTimeout(res, 300));
    const none = await mv.recoverList();
    localStorage.setItem("tt:custom-texts", "[]");
    const empty = await mv.recoverList();
    const stillEmpty = T.list().length;
    localStorage.removeItem("tt:custom-texts");
    const back = await mv.recoverList();
    const list = T.list();
    const words = (await m.getChapters("c_keep2")).length;
    return { none, empty, stillEmpty, back, titles: list.map((x) => x.title), pin: (list.find((x) => x.id === "c_keep2") || {}).forLesson, words };
  }, FIX);
  chk(r.none === 0, "with the list in place, nothing is brought back");
  chk(r.empty === 0 && r.stillEmpty === 0, "a list that is there and empty stays empty: the person deleted their texts");
  chk(r.back === 2 && JSON.stringify(r.titles) === JSON.stringify(["Kept two", "Kept one"]) && r.pin === true && r.words === 3, "a list the browser cleared comes back, newest first, each text with its record and its words", JSON.stringify(r.titles));
  await ctx.close();
}

console.log("\n## J. Sync reads a moved text");
{
  const { ctx, p } = await open();
  const r = await p.evaluate(async (FIXsrc) => {
    const { chapters, segments } = eval(FIXsrc);
    await T.seedOld({ id: "c_sync1", title: "Moved", createdAt: "2026-10-01T10:00:00.000Z", bytes: 9000, segCount: segments.length, chapCount: 3, lastSeg: 0, meta: null }, { segments, chapters });
    await T.seedOld({ id: "c_sync2", title: "Not moved", createdAt: "2026-10-01T10:00:00.000Z", bytes: 9000, segCount: segments.length, chapCount: 3, lastSeg: 0, meta: null }, { segments, chapters });
    const m = await T.mod("custom-text");
    await m.getChapters("c_sync1");
    const io = await T.mod("texts-io");
    const a = await io.getSegments("c_sync1"), ac = await io.getChapters("c_sync1");
    const b2 = await io.getSegments("c_sync2");
    await io.deleteSegments("c_sync1");
    return { a: a.length, aHead: /CHAPTER/.test(a[0]), ac: ac.length, b: b2.length, bHead: /CHAPTER/.test(b2[0]), stillV1: !("v" in T.rec("c_sync2")), gone: [await T.newDoc("c_sync1"), await T.oldBody("c_sync1")] };
  }, FIX);
  chk(r.a === 24 && !r.aHead && r.ac === 3, "a moved text's parts and chapters come from the new database");
  chk(r.b === 24 && r.bHead && r.stillV1, "a text not yet moved is read from the old one, and reading it for sync does not move it");
  chk(r.gone[0] === null && r.gone[1] === null, "sync's delete takes both copies");
  await ctx.close();
}

console.log("\n## L. A removed text goes to the removed list, not the list");
{
  const { ctx, p } = await open();
  const r = await p.evaluate(async (FIXsrc) => {
    const { chapters, segments } = eval(FIXsrc);
    await T.seedOld({ id: "c_stay1", title: "Stays", createdAt: "2026-10-01T10:00:00.000Z", bytes: 9000, segCount: segments.length, chapCount: 3, lastSeg: 0, meta: null }, { segments, chapters });
    await T.seedOld({ id: "c_goes1", title: "Removed", createdAt: "2026-11-01T10:00:00.000Z", bytes: 9000, segCount: segments.length, chapCount: 3, lastSeg: 0, meta: null, forLesson: true }, { segments, chapters });
    const m = await T.mod("custom-text");
    const mv = await T.mod("texts-move");
    await mv.moveAll();
    await new Promise((res) => setTimeout(res, 300));
    m.removeSaved("c_goes1");
    await new Promise((res) => setTimeout(res, 300));
    const copy = await T.newRec("c_goes1");
    localStorage.removeItem("tt:custom-texts");
    localStorage.removeItem("tt:custom-removed");
    const back = await mv.recoverList();
    const first = { list: T.list().map((x) => x.id), removed: JSON.parse(localStorage.getItem("tt:custom-removed") || "[]").map((x) => x.id), at: (JSON.parse(localStorage.getItem("tt:custom-removed") || "[]")[0] || {}).removedAt, listRemoved: m.listRemoved().map((x) => x.id), pin: (JSON.parse(localStorage.getItem("tt:custom-removed") || "[]")[0] || {}).forLesson };
    const sweepSafe = (await m.getChapters("c_goes1")).length;
    m.restoreSaved("c_goes1");
    await new Promise((res) => setTimeout(res, 300));
    const copy2 = await T.newRec("c_goes1");
    localStorage.removeItem("tt:custom-texts");
    localStorage.removeItem("tt:custom-removed");
    const back2 = await mv.recoverList();
    return { copyRemoved: !!(copy && copy.removedAt), back, first, copy2Removed: !!(copy2 && copy2.removedAt), back2, list2: T.list().map((x) => x.id).sort(), removed2: localStorage.getItem("tt:custom-removed"), sweepSafe };
  }, FIX);
  chk(r.copyRemoved, "removing writes the time into the database's copy of the record");
  chk(r.back === 1 && JSON.stringify(r.first.list) === JSON.stringify(["c_stay1"]), "a cleared list comes back with the text that was on it", JSON.stringify(r.first.list));
  chk(JSON.stringify(r.first.removed) === JSON.stringify(["c_goes1"]) && !!r.first.at && r.first.pin === true, "the removed text goes to the removed list, with the time it was removed and its record", JSON.stringify(r.first));
  chk(JSON.stringify(r.first.listRemoved) === JSON.stringify(["c_goes1"]), "and listRemoved() finds it");
  chk(r.sweepSafe === 3, "its words are still there to read once it is put back");
  chk(!r.copy2Removed, "putting it back takes the time out of that copy");
  chk(r.back2 === 2 && JSON.stringify(r.list2) === JSON.stringify(["c_goes1", "c_stay1"]) && r.removed2 === null, "so a cleared list now brings both back onto the list", JSON.stringify(r));
  await ctx.close();
}

await b.close();
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
