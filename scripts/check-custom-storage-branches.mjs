#!/usr/bin/env node
/* The branches check-custom-large-import.mjs does not reach: the
   no-IndexedDB fallback, migrating pre-IndexedDB saved texts, the
   corpus save path, the pinned-lesson card, and the settings wipe. The box that takes a text
   is /texts/add/ and the list is /texts/ (release 482).

   Usage: node scripts/check-custom-storage-branches.mjs  (needs _site served on 8765) */
import { chromium } from "./lib/gate-browser.mjs";
import { confirmOk } from "./lib/confirm-ok.mjs";
import { openTexts, openText, openAdd, addText, pressItem } from "./lib/texts-pages.mjs";
const B = process.env.BASE_URL || "http://localhost:8765";
let pass = 0, fail = 0;
const chk = (ok, n, x = "") => { console.log(`  ${ok ? "PASS" : "FAIL"}  ${n}${x ? "  " + x : ""}`); ok ? pass++ : fail++; };
/* Service workers are BLOCKED in every context below. pwa.js calls
   location.reload() on controllerchange, and when that reload lands
   mid-test the page is rebuilt underneath whatever was being driven --
   panels detach, elements go stale, and a healthy build gets accused at
   random. These gates are about custom-text behaviour, not the service
   worker, so the honest thing is to take it out of the picture. */
const b = await chromium.launch();

/* Bodies in the text database (since release 486: "tt-texts", store
   "docs"), or -1 when the store does not exist. -1 is what a build that
   never uses IndexedDB looks like, so this is what separates "fell back
   after trying" from "never tried". */
const bodyCount = (page) => page.evaluate(() => new Promise((res) => {
  let req;
  try { req = indexedDB.open("tt-texts"); } catch { res(-1); return; }
  req.onerror = req.onblocked = () => res(-1);
  req.onsuccess = () => {
    try {
      const g = req.result.transaction("docs", "readonly").objectStore("docs").getAllKeys();
      g.onsuccess = () => res(g.result.length);
      g.onerror = () => res(-1);
    } catch { res(-1); }
  };
}));

// ── 1. IndexedDB refused: must fall back and SAY it trimmed ──────
{
  const ctx = await b.newContext({ viewport: { width: 1366, height: 900 }, serviceWorkers: "block" });
  await ctx.addInitScript(() => {
    Object.defineProperty(window, "indexedDB", { get() { return undefined; }, configurable: true });
  });
  const p = await ctx.newPage();
  p.on("pageerror", (e) => console.log("  PAGEERROR(fallback):", String(e).slice(0, 160)));
  await p.goto(B + "/texts/", { waitUntil: "domcontentloaded" });
  await p.waitForSelector(".saved-item, .stats-empty", { timeout: 30000 }).catch(() => {});
  await p.evaluate(() => localStorage.clear());
  await openAdd(p, B);

  const big = Array.from({ length: 8000 }, (_, i) =>
    `Fallback sentence ${i} with enough words to be prose rather than filler.`).join(" ");
  await p.setInputFiles("#uploader-file", { name: "fb.txt", mimeType: "text/plain", buffer: Buffer.from(big, "utf8") });
  await p.waitForFunction(() => document.querySelector("#paste-text")?.value.length > 0, null, { timeout: 30000 });
  await p.click("#paste-save");
  await p.waitForSelector("#import-done:not([hidden])", { timeout: 60000 });
  const t = await p.textContent("#toast");
  chk(/\bonly [\d,.]+ of its [\d,.]+ characters\b/i.test(t || ""), "no-IndexedDB browser is TOLD the text was trimmed", JSON.stringify((t || "").slice(0, 90)));
  // Trimming and saying so is what the OLD build did too. What is new is
  // naming the reason, so assert that -- otherwise this whole section
  // passes with the fix reverted and proves nothing.
  chk(/does not give the site a database/i.test(t || ""),
    "...and told WHY, not just that it happened", JSON.stringify((t || "").slice(0, 110)));
  const it = await p.evaluate(() => JSON.parse(localStorage.getItem("tt:custom-texts") || "[]")[0]);
  chk(!!it && Array.isArray(it.segments) && it.segments.length > 0 && !it.v, "fallback keeps segments inline in localStorage, in the old shape (no v)",
    it ? `${(it.segments || []).length} segments` : "(none)");
  chk(!!it && it.bytes <= 512 * 1024, "fallback respects the old ceiling", it ? `${it.bytes} chars` : "");

  // ...and it must still be typeable.
  await p.goto(`${B}/practice/?mode=custom&custom=${it.id}&seg=3`, { waitUntil: "domcontentloaded" });
  await p.waitForSelector(".tt-char", { timeout: 30000 });
  const target = (await p.$$eval(".tt-char", (els) => els.slice(0, 30).map((e) => e.textContent).join("")))
    .replace(/\s+/g, " ");
  chk(/Fallback sentence/.test(target), "fallback text still types", JSON.stringify(target.slice(0, 40)));
  // New-shape index record, and the picker exists at all — neither is
  // true of the old build.
  chk(typeof it.segCount === "number" && it.segCount === it.segments.length,
    "fallback record still carries segCount", `segCount=${it.segCount}`);
  await openText(p, B, it.id);
  await p.waitForSelector("#tp-rows a.tp-row", { timeout: 30000 }).catch(() => {});
  const fbRows = await p.$$eval("#tp-rows a.tp-row", (e) => e.length).catch(() => 0);
  chk(fbRows > 0, "a fallback text still lists its pages in the contents", `${fbRows} rows`);
  await ctx.close();
}

// ── 1b. IndexedDB present but the write is refused (out of room) ──
{
  const ctx = await b.newContext({ viewport: { width: 1366, height: 900 }, serviceWorkers: "block" });
  await ctx.addInitScript(() => {
    // Exactly what a full disk looks like from here.
    const orig = IDBObjectStore.prototype.put;
    IDBObjectStore.prototype.put = function (...a) {
      if (this.name === "docs" || this.name === "segments") throw new DOMException("Quota exceeded", "QuotaExceededError");
      return orig.apply(this, a);
    };
  });
  const p = await ctx.newPage();
  /* The page's import worker writes the bodies (engine/import-session.js),
     and a full disk refuses it too. An init script does not reach a
     worker, so the same refusal is put into each one as it starts. */
  p.on("worker", (w) => {
    w.evaluate(() => {
      const orig = IDBObjectStore.prototype.put;
      IDBObjectStore.prototype.put = function (...a) {
        if (this.name === "docs" || this.name === "segments") throw new DOMException("Quota exceeded", "QuotaExceededError");
        return orig.apply(this, a);
      };
    }).catch(() => {});
  });
  p.on("pageerror", (e) => console.log("  PAGEERROR(quota):", String(e).slice(0, 160)));
  await p.goto(B + "/texts/", { waitUntil: "domcontentloaded" });
  await p.waitForSelector(".saved-item, .stats-empty", { timeout: 30000 }).catch(() => {});
  await p.evaluate(async () => {
    localStorage.clear();
    localStorage.setItem("tt:custom-sample", JSON.stringify("dismissed"));
    for (const n of ["tt-custom", "tt-texts"]) await new Promise((r) => { const q = indexedDB.deleteDatabase(n); q.onsuccess = q.onerror = q.onblocked = () => r(); });
  });
  await openAdd(p, B);

  const big = Array.from({ length: 8000 }, (_, i) =>
    `Refused sentence ${i} with enough words to be prose rather than filler.`).join(" ");
  await p.setInputFiles("#uploader-file", { name: "refused.txt", mimeType: "text/plain", buffer: Buffer.from(big, "utf8") });
  await p.waitForFunction(() => document.querySelector("#paste-text")?.value.length > 0, null, { timeout: 30000 });
  await p.click("#paste-save");
  await p.waitForSelector("#import-done:not([hidden])", { timeout: 60000 });
  const t = await p.textContent("#toast");
  chk(/\bonly [\d,.]+ of its [\d,.]+ characters\b/i.test(t || ""), "a refused database is reported, not swallowed", JSON.stringify((t || "").slice(0, 70)));
  const it = await p.evaluate(() => JSON.parse(localStorage.getItem("tt:custom-texts") || "[]")[0]);
  chk(!!it && Array.isArray(it.segments) && it.segments.length > 0,
    "refused write falls back to inline storage", it ? `${(it.segments || []).length} segments` : "(none)");
  chk(!!it && it.bytes <= 512 * 1024, "refused write respects the old ceiling", it ? `${it.bytes} chars` : "");
  // The store must EXIST and be EMPTY: the code opened the database,
  // was turned down, and fell back. A build that never touches
  // IndexedDB has no store at all and scores -1 here.
  const refusedBodies = await bodyCount(p);
  chk(refusedBodies === 0, "the database was opened and then refused, not skipped",
    refusedBodies === -1 ? "no docs store — IndexedDB was never used" : `${refusedBodies} bodies`);
  chk(/refused to store it/i.test(t || ""), "the refusal is named as a refusal, not a missing database",
    JSON.stringify((t || "").slice(0, 110)));
  await p.goto(`${B}/practice/?mode=custom&custom=${it.id}&seg=2`, { waitUntil: "domcontentloaded" });
  await p.waitForSelector(".tt-char", { timeout: 30000 });
  const target = (await p.$$eval(".tt-char", (els) => els.slice(0, 30).map((e) => e.textContent).join("")))
    .replace(/\s+/g, " ");
  chk(/Refused sentence/.test(target), "the fallback copy still types", JSON.stringify(target.slice(0, 40)));
  await ctx.close();
}

// ── 2b. Body stored, then the index write fails: no orphan left ──
{
  const ctx = await b.newContext({ viewport: { width: 1366, height: 900 }, serviceWorkers: "block" });
  const p = await ctx.newPage();
  p.on("pageerror", (e) => console.log("  PAGEERROR(orphan):", String(e).slice(0, 160)));
  await p.goto(B + "/texts/", { waitUntil: "domcontentloaded" });
  await p.waitForSelector(".saved-item, .stats-empty", { timeout: 30000 }).catch(() => {});
  await p.evaluate(async () => {
    localStorage.clear();
    localStorage.setItem("tt:custom-sample", JSON.stringify("dismissed"));
    for (const n of ["tt-custom", "tt-texts"]) await new Promise((r) => { const q = indexedDB.deleteDatabase(n); q.onsuccess = q.onerror = q.onblocked = () => r(); });
  });
  // localStorage full: the body reaches IndexedDB, the index record
  // cannot be written. Without the rollback the body is orphaned --
  // storage consumed forever by a text no page can list.
  await p.addInitScript(() => {
    const orig = Storage.prototype.setItem;
    Storage.prototype.setItem = function (k, v) {
      if (k === "tt:custom-texts") throw new DOMException("Quota exceeded", "QuotaExceededError");
      return orig.call(this, k, v);
    };
  });
  await openAdd(p, B);
  await p.fill("#paste-title", "Orphan");
  await p.fill("#paste-text", Array.from({ length: 60 }, (_, i) => `Orphan sentence ${i} here.`).join(" "));
  await p.click("#paste-save");
  await p.waitForFunction(() => /out of storage/i.test(document.getElementById("toast").textContent || ""), null, { timeout: 30000 }).catch(() => {});
  const t2 = await p.textContent("#toast");
  chk(/out of storage/i.test(t2 || ""), "a failed index write is reported, not swallowed", JSON.stringify((t2 || "").slice(0, 70)));
  const orphans = await bodyCount(p);
  chk(orphans === 0, "the stored body is rolled back, leaving no orphan",
    orphans === -1 ? "no docs store" : `${orphans} bodies left`);
  await ctx.close();
}

// ── 3. Corpus "Save" (saveText became async) ─────────────────────
{
  const p = await b.newPage({ viewport: { width: 1366, height: 900 }, serviceWorkers: "block" });
  p.on("pageerror", (e) => console.log("  PAGEERROR(corpus):", String(e).slice(0, 160)));
  /* Save to my texts is on a parable's own page since 1 November 2026
     (the list's rows carry Type alone); it calls the same saveText. */
  await p.goto(B + "/parables/", { waitUntil: "domcontentloaded" });
  const first = await p.evaluate(async () => {
    const r = await fetch("/data/parables.json");
    return ((await r.json())[0] || {}).id;
  }).catch(() => null);
  await p.goto(B + `/parables/${first}/`, { waitUntil: "domcontentloaded" });
  await p.evaluate(() => localStorage.clear());
  await p.reload({ waitUntil: "domcontentloaded" });
  await p.waitForSelector("#corpus-save", { state: "attached", timeout: 30000 }).catch(() => {});
  const saveBtn = await p.$("#corpus-save");
  chk(!!saveBtn, "a parable's page: a save control exists");
  if (saveBtn) {
    // Save to my texts is in the page's More menu.
    await p.click("#corpus-more");
    await saveBtn.click();
    await p.waitForFunction(() => JSON.parse(localStorage.getItem("tt:custom-texts") || "[]").length > 0, null, { timeout: 30000 }).catch(() => {});
    const n = await p.evaluate(() => JSON.parse(localStorage.getItem("tt:custom-texts") || "[]").length);
    chk(n >= 1, "corpus: saving to my texts still works", `${n} saved`);
  }
  await p.close();
}

// ── 4. Pinned lesson card shows a part count (segCount split) ──
{
  const p = await b.newPage({ viewport: { width: 1366, height: 900 }, serviceWorkers: "block" });
  p.on("pageerror", (e) => console.log("  PAGEERROR(lessons):", String(e).slice(0, 160)));
  await p.goto(B + "/texts/", { waitUntil: "domcontentloaded" });
  await p.waitForSelector(".saved-item, .stats-empty", { timeout: 30000 }).catch(() => {});
  await p.evaluate(async () => {
    localStorage.clear();
    localStorage.setItem("tt:custom-sample", JSON.stringify("dismissed"));
    for (const n of ["tt-custom", "tt-texts"]) await new Promise((r) => { const q = indexedDB.deleteDatabase(n); q.onsuccess = q.onerror = q.onblocked = () => r(); });
  });
  const pinnedId = await addText(p, B, { title: "Pinned thing", text: Array.from({ length: 40 }, (_, i) => `Pinned sentence ${i} here.`).join(" ") });
  await openText(p, B, pinnedId);
  await p.waitForSelector("#tp-lesson", { state: "attached", timeout: 30000 });
  await pressItem(p, pinnedId, "pin");
  await p.waitForTimeout(300);
  await p.goto(B + "/lessons/", { waitUntil: "domcontentloaded" });
  await p.waitForTimeout(700);
  const card = await p.textContent("#user-lessons-grid").catch(() => "");
  chk(/\d+ parts?/.test(card || "") && !/undefined|NaN|segment/.test(card || ""),
    "pinned lesson card shows a real part count", JSON.stringify((card || "").replace(/\s+/g, " ").trim().slice(0, 60)));
  await p.close();
}

// ── 4b. Pre-IndexedDB saved texts migrate, and hand the quota back ──
{
  const p = await b.newPage({ viewport: { width: 1366, height: 900 }, serviceWorkers: "block" });
  p.on("pageerror", (e) => console.log("  PAGEERROR(migrate):", String(e).slice(0, 160)));
  await p.goto(B + "/texts/", { waitUntil: "domcontentloaded" });
  await p.waitForSelector(".saved-item, .stats-empty", { timeout: 30000 }).catch(() => {});
  await p.evaluate(async () => {
    localStorage.clear();
    localStorage.setItem("tt:custom-sample", JSON.stringify("dismissed"));
    for (const n of ["tt-custom", "tt-texts"]) await new Promise((r) => { const q = indexedDB.deleteDatabase(n); q.onsuccess = q.onerror = q.onblocked = () => r(); });
  });
  // Seed a record in the OLD shape: bodies inline in localStorage.
  await p.evaluate(() => {
    const segments = Array.from({ length: 900 }, (_, i) => `Legacy segment ${i}. ` + "x".repeat(400));
    localStorage.setItem("tt:custom-texts", JSON.stringify([{
      id: "c_legacy", title: "Old import", createdAt: new Date().toISOString(),
      bytes: segments.join(" ").length, lastSeg: 5, segments, meta: null,
    }]));
  });
  const before = await p.evaluate(() => localStorage.getItem("tt:custom-texts").length);
  await p.goto(B + "/texts/", { waitUntil: "domcontentloaded" });
  await p.waitForSelector(".saved-item, .stats-empty", { timeout: 30000 }).catch(() => {});
  await p.waitForSelector(".saved-item", { timeout: 30000 });
  await p.waitForFunction(() => {
    const it = JSON.parse(localStorage.getItem("tt:custom-texts") || "[]")[0];
    return it && !it.segments;
  }, null, { timeout: 30000 }).catch(() => {});
  const after = await p.evaluate(() => localStorage.getItem("tt:custom-texts").length);
  chk(after < before / 100, "legacy inline text moves out of localStorage", `${before} chars -> ${after}`);
  /* The row no longer names its segments (release 482); the count is on
     the record, and the percent typed (5 of 900) is drawn from it. */
  const migrated = await p.evaluate(() => JSON.parse(localStorage.getItem("tt:custom-texts") || "[]")[0]);
  chk(migrated && migrated.v === 2 && migrated.segCount > 800 && !migrated.segments && migrated.moved && migrated.moved.lastSeg === 5, "migrated text is a text of the new kind, counts its parts, and keeps the old place on its record", JSON.stringify(migrated && [migrated.v, migrated.segCount, migrated.moved]));
  const fact = ((await p.textContent("#text-c_legacy .saved-item__fact").catch(() => "")) || "").replace(/\s+/g, " ").trim();
  chk(/^1% typed$/.test(fact), "…and its row reads the fifth of nine hundred segments, carried to the reader's place, as just begun, 1%", JSON.stringify(fact));
  /* Release 480: the card gives the text's words, counted once from
     the body and kept on the record, where it gave "KB". 900 segments
     of "Legacy segment N." and one run of x's are 3 words and 1. */
  await p.waitForFunction(() => /words/.test((document.querySelector(".saved-item__size") || {}).textContent || ""), null, { timeout: 30000 }).catch(() => {});
  const size = ((await p.textContent(".saved-item__size").catch(() => "")) || "").trim();
  chk(size === "3,600 words", "a text saved before words were counted has them counted on its card", JSON.stringify(size));
  chk(!/\bKB\b/.test((await p.textContent(".saved-item")) || ""), "…and no card says KB");
  const kept = await p.evaluate(() => JSON.parse(localStorage.getItem("tt:custom-texts") || "[]")[0].words);
  chk(kept === 3600, "…and the count is kept on the record, so it is worked out once", String(kept));
  // And it must still be typeable, at a late part, by the old address.
  await p.goto(B + "/practice/?mode=custom&custom=c_legacy&seg=700", { waitUntil: "domcontentloaded" });
  await p.waitForSelector(".tt-char", { timeout: 30000 });
  const t = (await p.$$eval(".tt-char", (els) => els.map((e) => e.textContent).join(""))).replace(/\s+/g, " ");
  chk(/[?&]p=p700\b/.test(p.url()) && t.length > 100 && /Legacy segment|xxxx/.test(t), "migrated text types at a late part", JSON.stringify([p.url().split("?")[1], t.slice(0, 30)]));
  await p.close();
}

// ── 5. Settings wipe clears the IndexedDB bodies too ─────────────
{
  const p = await b.newPage({ viewport: { width: 1366, height: 900 }, serviceWorkers: "block" });
  p.on("pageerror", (e) => console.log("  PAGEERROR(settings):", String(e).slice(0, 160)));
  await p.goto(B + "/texts/", { waitUntil: "domcontentloaded" });
  await p.waitForSelector(".saved-item, .stats-empty", { timeout: 30000 }).catch(() => {});
  await p.evaluate(async () => {
    localStorage.clear();
    localStorage.setItem("tt:custom-sample", JSON.stringify("dismissed"));
    for (const n of ["tt-custom", "tt-texts"]) await new Promise((r) => { const q = indexedDB.deleteDatabase(n); q.onsuccess = q.onerror = q.onblocked = () => r(); });
  });
  await addText(p, B, { title: "Wipe me", text: Array.from({ length: 60 }, (_, i) => `Wipe sentence ${i} here.`).join(" ") });
  /* A removed text is wiped too, and its words (release 488). */
  const wiped2 = await addText(p, B, { title: "Wipe me too", text: Array.from({ length: 60 }, (_, i) => `Removed wipe sentence ${i} here.`).join(" ") });
  await p.evaluate(async (id) => { const ct = await import("/assets/js/engine/custom-text.js"); ct.removeSaved(id); }, wiped2);
  chk(await p.evaluate(() => (JSON.parse(localStorage.getItem("tt:custom-removed") || "[]")).length === 1), "a removed text is on the removed list before the wipe");
  const before = await p.evaluate(() => new Promise((res) => {
    const q = indexedDB.open("tt-texts");
    q.onerror = q.onblocked = () => res(-1);
    q.onsuccess = () => {
      try {
        const g = q.result.transaction("docs", "readonly").objectStore("docs").getAllKeys();
        g.onsuccess = () => res(g.result.length); g.onerror = () => res(-1);
      } catch { res(-1); }
    };
  }));
  // Not an exact count: /texts/ also seeds a sample text into an empty
  // list, so the store legitimately holds more than the one just saved.
  chk(before >= 2, "a body is in IndexedDB before the wipe, for the listed text and the removed one", `${before}`);
  await p.goto(B + "/settings/", { waitUntil: "domcontentloaded" });
  /* Settings wires its controls in three short tasks after the module
     loads; the changed count is filled in last, once every control is
     live (as check-settings-page waits for it). */
  await p.waitForFunction(() => !!document.querySelector("#settings-shell[data-mounted]"), null, { timeout: 15000 }).catch(() => {});
  await p.click("#reset-all");
  // confirmModal() builds a <dialog> with [data-ok]. The old selector
  // list guessed at three class names, two of which exist nowhere, and
  // swallowed a failed click — so a wipe that never got confirmed would
  // have looked like a wipe that did not work.
  await p.waitForSelector("dialog[open] [data-ok]", { timeout: 15000 });
  await confirmOk(p, "dialog[open] [data-ok]");
  await p.waitForTimeout(2500);
  const after = await p.evaluate(() => new Promise((res) => {
    const q = indexedDB.open("tt-texts");
    q.onerror = q.onblocked = () => res(-1);
    q.onsuccess = () => {
      try {
        const g = q.result.transaction("docs", "readonly").objectStore("docs").getAllKeys();
        g.onsuccess = () => res(g.result.length); g.onerror = () => res(-1);
      } catch { res(-1); }
    };
  }));
  chk(after === 0, "wipe removed the IndexedDB body too, a removed text's included", `${after} left`);
  chk(await p.evaluate(() => localStorage.getItem("tt:custom-removed") === null && localStorage.getItem("tt:custom-texts") === null), "…and the list of removed texts, with the list");
  await p.close();
}

// ══ Release 480: safe keeping ═══════════════════════════════════
const fresh = async (init) => {
  const ctx = await b.newContext({ viewport: { width: 1366, height: 900 }, serviceWorkers: "block" });
  if (init) await ctx.addInitScript(init);
  const p = await ctx.newPage();
  p.on("pageerror", (e) => console.log("  PAGEERROR(480):", String(e).slice(0, 160)));
  await p.goto(B + "/texts/", { waitUntil: "domcontentloaded" });
  await p.waitForSelector(".saved-item, .stats-empty", { timeout: 30000 }).catch(() => {});
  await p.evaluate(async () => {
    localStorage.clear();
    localStorage.setItem("tt:custom-sample", JSON.stringify("dismissed"));
    for (const n of ["tt-custom", "tt-texts"]) await new Promise((r) => { const q = indexedDB.deleteDatabase(n); q.onsuccess = q.onerror = q.onblocked = () => r(); });
  });
  /* Left on /texts/add/, where the box is; a section that reads the
     list goes to /texts/ itself. */
  await openAdd(p, B);
  return { ctx, p };
};
const savePaste = async (p, title, text) => { await addText(p, B, { title, text }); };
const records = (p) => p.evaluate(() => JSON.parse(localStorage.getItem("tt:custom-texts") || "[]"));
/* Every body there is: the old database's under the text's id, the text
   database's under "2:" and the id (the way the sweep names them). */
const bodyIds = (p) => p.evaluate(async () => {
  const keys = (name, store) => new Promise((res) => {
    const q = indexedDB.open(name);
    q.onerror = q.onblocked = () => res([]);
    q.onsuccess = () => {
      try {
        const g = q.result.transaction(store, "readonly").objectStore(store).getAllKeys();
        g.onsuccess = () => { q.result.close(); res(g.result.map(String)); };
        g.onerror = () => res([]);
      } catch { res([]); }
    };
  });
  const [old, now] = await Promise.all([keys("tt-custom", "segments"), keys("tt-texts", "docs")]);
  return [...old, ...now.map((x) => "2:" + x)].sort();
});
const putDoc = (p, id) => p.evaluate(async (id) => {
  const db = await import("/assets/js/engine/texts-db.js");
  await db.putDoc(id, [{ title: "Full text", paragraphs: [{ id: "p0", text: "A body with no text to own it." }] }]);
  return true;
}, id);
const putBody = (p, id) => p.evaluate((id) => new Promise((res, rej) => {
  const q = indexedDB.open("tt-custom", 1);
  q.onupgradeneeded = () => { if (!q.result.objectStoreNames.contains("segments")) q.result.createObjectStore("segments", { keyPath: "id" }); };
  q.onerror = () => rej(q.error);
  q.onsuccess = () => {
    const t = q.result.transaction("segments", "readwrite");
    t.objectStore("segments").put({ id, segments: ["A body with no text to own it."] });
    t.oncomplete = () => { q.result.close(); res(true); };
    t.onerror = () => rej(t.error);
  };
}), id);
const PROSE = (word) => Array.from({ length: 40 }, (_, i) => `${word} sentence ${i} has enough plain words in it to be prose.`).join(" ");

// ── 6. Ids: twelve characters, and never one already in use ──────
{
  const { ctx, p } = await fresh();
  await savePaste(p, "First", PROSE("First"));
  await savePaste(p, "Second", PROSE("Second"));
  await openTexts(p, B);
  const recs = await records(p);
  chk(recs.length === 2 && recs.every((r) => /^c_[a-z0-9]{12}$/.test(r.id)) && recs[0].id !== recs[1].id,
    "a saved text's id is c_ and twelve letters or digits", JSON.stringify(recs.map((r) => r.id)));
  chk(recs.every((r) => typeof r.words === "number" && r.words > 100), "a new text's record keeps its word count", JSON.stringify(recs.map((r) => r.words)));
  const size = ((await p.textContent(".saved-item__size")) || "").trim();
  chk(/^[\d,]+ words$/.test(size) && size === `${recs[0].words.toLocaleString("en-US")} words`, "…and its card gives it in words", JSON.stringify(size));
  const clash = await p.evaluate(async () => {
    const m = await import("/assets/js/engine/custom-text.js");
    const draws = ["aaaaaaaaaaaa", "aaaaaaaaaaaa", "bbbbbbbbbbbb"];
    let n = 0;
    const id = m.newTextId(new Set(["c_aaaaaaaaaaaa"]), () => draws[n++]);
    const many = new Set(Array.from({ length: 2000 }, () => m.newTextId(new Set())));
    return { id, n, many: many.size };
  });
  chk(clash.id === "c_bbbbbbbbbbbb" && clash.n === 3, "an id already in use is drawn again, never handed out", JSON.stringify(clash));
  chk(clash.many === 2000, "2,000 ids from the browser's random source are all different", String(clash.many));
  await ctx.close();
}

// ── 7. Every write is checked: a refused change says so ──────────
{
  const { ctx, p } = await fresh();
  await savePaste(p, "Kept title", PROSE("Checked"));
  await openTexts(p, B);
  const before = await records(p);
  const tid = before[0].id;
  const bodiesBefore = await bodyIds(p);
  /* More is on the text's own page (release 487): open it first, since a
     new page would lose the patch below. */
  await openText(p, B, tid);
  // From here the browser refuses every write to the list of texts.
  await p.evaluate(() => {
    const real = Storage.prototype.setItem;
    Storage.prototype.setItem = function (k, v) {
      if (k === "tt:custom-texts") throw new DOMException("full", "QuotaExceededError");
      return real.call(this, k, v);
    };
  });
  const toastText = async () => ((await p.textContent("#toast")) || "").replace(/\s+/g, " ").trim();

  await pressItem(p, tid, "rename");
  await p.fill('[data-action="rename-field"]', "A new title");
  await p.click('[data-action="rename-save"]');
  let t = await toastText();
  chk(/^The new title was not kept\. This browser would not save it/.test(t) && /Delete a text you no longer need, then try again\.$/.test(t),
    "a rename the browser refuses says what happened and what to do", JSON.stringify(t.slice(0, 120)));
  chk(!/Renamed to/.test(t) && ((await p.textContent("#tp-title")) || "").trim() === "Kept title", "…and the page keeps the title that is stored");

  await p.keyboard.press("Escape");
  await pressItem(p, tid, "pin");
  t = await toastText();
  chk(/^The change to the lessons page was not kept\./.test(t), "Save as lesson, refused, says so", JSON.stringify(t.slice(0, 90)));
  chk((await p.getAttribute("#tp-lesson", "aria-checked")) === "false", "…and the switch stays off");

  await pressItem(p, tid, "play");
  await p.click('[data-play="start"]');
  await p.waitForTimeout(400);
  const playErr = ((await p.textContent('[data-play="error"]')) || "").trim();
  chk(/^The word test's setup was not kept\./.test(playErr) && /\/texts\/text\/$/.test(new URL(p.url()).pathname),
    "a word test whose setup was refused says so and does not start", JSON.stringify(playErr.slice(0, 80)));

  await pressItem(p, tid, "remove");
  await p.waitForTimeout(400);
  t = await toastText();
  chk(/^The text is still on your list\. The removal was not kept\./.test(t), "a removal the browser refuses says the text is still there", JSON.stringify(t.slice(0, 90)));
  chk((await p.evaluate(() => localStorage.getItem("tt:custom-removed"))) === null, "…and the removed list is as it was: nothing is half done");
  const after = await records(p);
  const bodiesAfter = await bodyIds(p);
  chk(after.length === 1 && after[0].title === before[0].title && !after[0].forLesson && !after[0].play, "the stored record is as it was", JSON.stringify(after[0] && after[0].title));
  chk(JSON.stringify(bodiesAfter) === JSON.stringify(bodiesBefore) && bodiesAfter.length === 1, "…and the body (both copies, if there were two) was not deleted under a text still on the list", JSON.stringify(bodiesAfter));
  chk((await p.locator("#tp-body:not([hidden])").count()) === 1 && /\/texts\/text\/$/.test(new URL(p.url()).pathname), "…and its page is still there");

  // The place, on the practice page.
  await p.evaluate(() => { Storage.prototype.setItem = Object.getPrototypeOf(localStorage).setItem; });
  await ctx.close();
}
{
  const { ctx, p } = await fresh();
  await savePaste(p, "Long enough", Array.from({ length: 60 }, (_, i) => `Place sentence ${i} is here so the text has more than one part.`).join(" "));
  const id = (await records(p))[0].id;
  await p.goto(B + `/practice/?mode=custom&custom=${id}&seg=0`, { waitUntil: "domcontentloaded" });
  await p.waitForSelector(".tt-char", { timeout: 30000 });
  const said = await p.evaluate(async () => {
    const m = await import("/assets/js/engine/custom-text.js");
    const real = Storage.prototype.setItem;
    Storage.prototype.setItem = function (k, v) {
      if (k === "tt:custom-texts") throw new DOMException("full", "QuotaExceededError");
      return real.call(this, k, v);
    };
    const id = JSON.parse(localStorage.getItem("tt:custom-texts"))[0].id;
    const refused = m.noteTyped(id, "chapter");
    Storage.prototype.setItem = real;
    const ok = m.noteTyped(id, "chapter");
    return { refused, ok, typedAt: JSON.parse(localStorage.getItem("tt:custom-texts"))[0].typedAt, msg: m.notKept("Your place in this text") };
  });
  chk(said.refused === false && said.ok === true && !isNaN(Date.parse(said.typedAt)), "keeping that a run was typed answers whether the browser took it", JSON.stringify(said));
  chk(/^Your place in this text was not kept\. /.test(said.msg), "…and the practice page has a sentence for when it did not");
  await ctx.close();
}

// ── 8. Ownerless bodies: deleted, but only on the second look ────
{
  const { ctx, p } = await fresh();
  await savePaste(p, "Owned", PROSE("Owned"));
  const owned = (await records(p))[0].id;
  await putBody(p, "c_ownerless001");
  await openTexts(p, B);
  await p.waitForFunction(() => !!localStorage.getItem("tt:custom-ownerless"), null, { timeout: 15000 }).catch(() => {});
  let ids = await bodyIds(p);
  let note = await p.evaluate(() => JSON.parse(localStorage.getItem("tt:custom-ownerless") || "null"));
  chk(ids.includes("c_ownerless001") && ids.includes("2:" + owned), "a body no text owns is NOT deleted the first time it is seen", JSON.stringify(ids));
  chk(!!note && typeof note.c_ownerless001 === "number" && !(owned in note) && !(("2:" + owned) in note), "…its first sighting is written down, and an owned body is not on the note", JSON.stringify(note));

  // Seen an hour ago: still too soon. A save in another tab may be between its two writes.
  await p.evaluate(() => localStorage.setItem("tt:custom-ownerless", JSON.stringify({ c_ownerless001: Date.now() - 3600 * 1000 })));
  await p.reload({ waitUntil: "domcontentloaded" });
  await p.waitForSelector(".saved-item", { timeout: 30000 });
  await p.waitForTimeout(800);
  ids = await bodyIds(p);
  chk(ids.includes("c_ownerless001"), "an hour later it is still kept", JSON.stringify(ids));

  // A body noted two days ago that has since got its text is left alone.
  await putBody(p, "c_claimed00001");
  await p.evaluate(() => {
    const two = Date.now() - 2 * 24 * 3600 * 1000;
    localStorage.setItem("tt:custom-ownerless", JSON.stringify({ c_ownerless001: two, c_claimed00001: two }));
    const list = JSON.parse(localStorage.getItem("tt:custom-texts"));
    list.push({ id: "c_claimed00001", title: "Claimed", createdAt: new Date().toISOString(), bytes: 30, segCount: 1, lastSeg: 0, meta: null, words: 7 });
    localStorage.setItem("tt:custom-texts", JSON.stringify(list));
  });
  await p.reload({ waitUntil: "domcontentloaded" });
  await p.waitForSelector(".saved-item", { timeout: 30000 });
  await p.waitForFunction(() => new Promise((res) => {
    const q = indexedDB.open("tt-custom");
    q.onsuccess = () => { const g = q.result.transaction("segments").objectStore("segments").getAllKeys(); g.onsuccess = () => { q.result.close(); res(!g.result.includes("c_ownerless001")); }; };
    q.onerror = () => res(false);
  }), null, { timeout: 15000 }).catch(() => {});
  ids = await bodyIds(p);
  note = await p.evaluate(() => JSON.parse(localStorage.getItem("tt:custom-ownerless") || "null"));
  chk(!ids.includes("c_ownerless001"), "a day or more after the first sighting, the ownerless body is deleted", JSON.stringify(ids));
  chk(ids.includes("2:" + owned) && ids.includes("c_claimed00001"), "…and every body a text owns is kept, one that was once on the note included", JSON.stringify(ids));
  chk(!!note && !("c_ownerless001" in note) && !("c_claimed00001" in note), "…and the note is cleared of both", JSON.stringify(note));

  // The text database's bodies are swept the same way, on the same two looks.
  await putDoc(p, "c_ownerless002");
  await p.evaluate(() => localStorage.removeItem("tt:custom-ownerless"));
  await p.reload({ waitUntil: "domcontentloaded" });
  await p.waitForSelector(".saved-item", { timeout: 30000 });
  await p.waitForFunction(() => !!localStorage.getItem("tt:custom-ownerless"), null, { timeout: 15000 }).catch(() => {});
  ids = await bodyIds(p);
  chk(ids.includes("2:c_ownerless002"), "a body in the text database no text owns is NOT deleted the first time either", JSON.stringify(ids));
  await p.evaluate(() => localStorage.setItem("tt:custom-ownerless", JSON.stringify({ "2:c_ownerless002": Date.now() - 2 * 24 * 3600 * 1000 })));
  await p.reload({ waitUntil: "domcontentloaded" });
  await p.waitForSelector(".saved-item", { timeout: 30000 });
  await p.waitForFunction(async () => { const db = await import("/assets/js/engine/texts-db.js"); return !(await db.listDocIds()).includes("c_ownerless002"); }, null, { timeout: 15000 }).catch(() => {});
  ids = await bodyIds(p);
  chk(!ids.includes("2:c_ownerless002") && ids.includes("2:" + owned), "…and is deleted on the second look, with the owned body kept", JSON.stringify(ids));
  await ctx.close();
}

// ── 9. A file too large is refused before any of it is read ──────
{
  const { ctx, p } = await fresh();
  const out = await p.evaluate(async () => {
    const m = await import("/assets/js/engine/import-formats.js");
    let read = 0;
    const fake = (name, type, size) => {
      const f = new File(["a few words"], name, { type });
      Object.defineProperty(f, "size", { value: size });
      f.arrayBuffer = () => { read++; return Promise.resolve(new ArrayBuffer(0)); };
      return f;
    };
    const drop = (f) => {
      const zone = document.querySelector("#uploader") || document.querySelector(".uploader");
      const dt = { files: [f], types: ["Files"], items: [] };
      const ev = new Event("drop", { bubbles: true, cancelable: true });
      Object.defineProperty(ev, "dataTransfer", { value: dt });
      zone.dispatchEvent(ev);
    };
    drop(fake("war.txt", "text/plain", 61_200_000));
    await new Promise((r) => setTimeout(r, 300));
    const text = document.querySelector("#import-status-text").textContent.trim();
    drop(fake("scan.pdf", "application/pdf", 310_000_000));
    await new Promise((r) => setTimeout(r, 300));
    const pdf = document.querySelector("#import-status-text").textContent.trim();
    return {
      text, pdf, read,
      box: document.querySelector("#paste-text").value,
      fits: [m.fileTooLarge("a.txt", "text/plain", 48_000_000), m.fileTooLarge("a.pdf", "application/pdf", 100_000_000), m.fileTooLarge("a.epub", "", 60_000_000)],
      over: [!!m.fileTooLarge("a.md", "", 48_000_001), !!m.fileTooLarge("a.docx", "", 100_000_001), !!m.fileTooLarge("notes", "text/plain", 50_000_000)],
    };
  });
  chk(out.text === "This file is 61.2 MB, and a text file over 48 MB holds more than one text can keep. Split it into smaller files, or paste the part you want.",
    "a text file past 48 MB is refused with its size and the limit", JSON.stringify(out.text));
  chk(out.pdf === "This file is 310 MB, and the largest file this page can read is 100 MB. Save the part you want as a smaller file, or paste the text instead.",
    "a PDF past 100 MB is refused with its size and the limit", JSON.stringify(out.pdf));
  chk(out.read === 0 && out.box === "", "…and neither was read: not one byte", `read=${out.read}`);
  chk(out.fits.every((x) => x === "") && out.over.every(Boolean), "a file at the limit is read, and one byte past it is not", JSON.stringify([out.fits, out.over]));
  await ctx.close();
}

// ── 10. The browser is asked to keep the storage, after a save ───
{
  const { ctx, p } = await fresh(() => {
    window.__persist = 0;
    try {
      Object.defineProperty(navigator, "storage", { configurable: true, value: {
        persisted: () => Promise.resolve(false),
        persist: () => { window.__persist++; return Promise.resolve(true); },
        estimate: () => Promise.resolve({ usage: 0, quota: 1e9 }),
      } });
    } catch {}
  });
  chk((await p.evaluate(() => window.__persist)) === 0, "opening the page asks the browser for nothing");
  await savePaste(p, "Keep me", PROSE("Keep"));
  await p.waitForFunction(() => window.__persist > 0, null, { timeout: 10000 }).catch(() => {});
  chk((await p.evaluate(() => window.__persist)) === 1, "after a save, the browser is asked once to keep the site's storage", String(await p.evaluate(() => window.__persist)));
  await ctx.close();
}

// ── 11. When a text was last typed (release 482) ─────────────────
{
  const { ctx, p } = await fresh();
  await savePaste(p, "Typed lately", Array.from({ length: 60 }, (_, i) => `Typed sentence ${i} is here so the text has more than one part.`).join(" "));
  const id = (await records(p))[0].id;
  const out = await p.evaluate(async (tid) => {
    const m = await import("/assets/js/engine/custom-text.js");
    const rec = () => JSON.parse(localStorage.getItem("tt:custom-texts"))[0];
    const before = rec();
    const seg = rec();
    const ok = m.noteTyped(tid, "chapter");
    const chap = rec();
    const real = Storage.prototype.setItem;
    Storage.prototype.setItem = function (k, v) {
      if (k === "tt:custom-texts") throw new DOMException("full", "QuotaExceededError");
      return real.call(this, k, v);
    };
    const refused = m.noteTyped(tid, "chapter");
    Storage.prototype.setItem = real;
    return { before, seg, ok, chap, refused, again: rec(), missing: m.noteTyped("c_nothere0001", "chapter") };
  }, id);
  chk(!("typedAt" in out.before) && !("typedBy" in out.before), "a text just added has not been typed: no time, no way");
  chk(out.ok === true && out.chap.typedBy === "chapter" && !isNaN(Date.parse(out.chap.typedAt)), "recording a run writes the time and the way", JSON.stringify([out.chap.typedBy, out.chap.typedAt]));
  chk(!("lastSeg" in out.chap) && out.chap.v === 2, "…on a text of the new kind, which has no old place to keep", JSON.stringify([out.chap.lastSeg, out.chap.v]));
  chk(out.before.at === out.chap.at, "…and it does not touch `at`, which the account merges on", JSON.stringify([out.before.at, out.chap.at]));
  chk(out.refused === false && out.again.typedBy === "chapter", "a refused write answers false and changes nothing", JSON.stringify([out.refused, out.again.typedBy]));
  chk(out.missing === true, "a text that is gone is not an error", String(out.missing));
  await ctx.close();
}

await b.close();
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
