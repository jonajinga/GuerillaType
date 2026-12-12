#!/usr/bin/env node
/* The bundled sample text: it must be there on a fresh browser, be
   typeable and part-pickable like any import (a kept sample is a text of
   the new kind, its chapters of paragraphs in the text database), and -- the part that
   is easy to get wrong -- STAY deleted once the user deletes it.

   Usage: node scripts/check-custom-sample.mjs  (needs _site served on 8765) */
import { chromium } from "./lib/gate-browser.mjs";
import { confirmOk } from "./lib/confirm-ok.mjs";
import { openMore, pressItem } from "./lib/texts-pages.mjs";

const B = process.env.BASE_URL || "http://localhost:8765";
let pass = 0, fail = 0;
const chk = (ok, n, x = "") => { console.log(`  ${ok ? "PASS" : "FAIL"}  ${n}${x ? "  " + x : ""}`); ok ? pass++ : fail++; };

process.on("unhandledRejection", (err) => {
  console.log(`  FAIL  unhandled rejection — ${err?.message ?? err}`);
  console.log("\nRUN ABORTED — counts below are partial.");
  process.exit(1);
});

/* Service workers are BLOCKED in every context below. pwa.js calls
   location.reload() on controllerchange, and when that reload lands
   mid-test the page is rebuilt underneath whatever was being driven --
   panels detach, elements go stale, and a healthy build gets accused at
   random. These gates are about custom-text behaviour, not the service
   worker, so the honest thing is to take it out of the picture. */
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1366, height: 900 }, serviceWorkers: "block" });
p.on("pageerror", (e) => console.log("  PAGEERROR:", String(e).slice(0, 200)));

/* Waiting on network idle is flaky here — the page boots through a
   chain of module imports and the idle window gets missed under load,
   which fails the run for a reason that has nothing to do with the
   sample. Wait for the list to have actually rendered instead: a card
   or the empty state both mean custom-boot finished. */
const openCustom = async () => {
  await p.goto(B + "/texts/", { waitUntil: "domcontentloaded" });
  await p.waitForSelector(".saved-item, .stats-empty", { timeout: 30000 }).catch(() => {});
};

const wipe = async () => {
  await p.evaluate(async () => {
    localStorage.clear();
    for (const n of ["tt-custom", "tt-texts"]) await new Promise((r) => { const q = indexedDB.deleteDatabase(n); q.onsuccess = q.onerror = q.onblocked = () => r(); });
  });
};
const saved = () => p.evaluate(() => JSON.parse(localStorage.getItem("tt:custom-texts") || "[]"));

// ── A fresh browser gets it ──────────────────────────────────────
await openCustom();
await wipe();
await openCustom();

/* Release 191, the owner's answer F12 of November 24, 2026: a first visit
   shows the sample and stores nothing; Keep stores it. */
await p.waitForSelector('[data-action="sample-keep"]', { timeout: 30000 }).catch(() => {});
chk((await saved()).length === 0, "a first visit stores nothing");
chk(!!(await p.$('[data-action="sample-keep"]')) && !!(await p.$('[data-action="sample-type"]')) && /sample/i.test((await p.textContent(".saved-item__sample").catch(() => "")) || ""), "it shows the sample, with Type and Keep");
await p.reload({ waitUntil: "domcontentloaded" });
await p.waitForSelector('[data-action="sample-keep"]', { timeout: 30000 }).catch(() => {});
chk((await saved()).length === 0, "and a second visit still stores nothing");
await p.click('[data-action="sample-keep"]').catch(() => {});
await p.waitForSelector('.saved-item .saved-item__morebtn', { timeout: 30000 }).catch(() => {});

let list = await saved();
chk(list.length === 1 && list[0].sample === true, "keeping the sample stores it",
  list.length ? `${list.length} text(s), sample=${list[0].sample}` : "(none)");
chk(list.length === 1 && list[0].segCount > 200, "the sample is a whole book, not an excerpt",
  list.length ? `${list[0].segCount} parts` : "");
chk(list.length === 1 && list[0].bytes > 100000, "the whole book is stored",
  list.length ? `${list[0].bytes.toLocaleString()} chars` : "");

const badge = await p.textContent(".saved-item__sample").catch(() => "");
chk(/sample/i.test(badge || ""), "the card is labelled a sample", JSON.stringify((badge || "").trim()));

const emptyMsg = await p.$(".stats-empty");
chk(!emptyMsg, "the 'no saved texts yet' empty state is gone");

// ── It behaves like any other import ─────────────────────────────
const sampleId = list.length ? list[0].id : "none";
const hadSample = list.length === 1 && list[0].sample === true;
chk(!!(await p.$('[data-action="segments"]')), "the sample is part-pickable");
await pressItem(p, sampleId, "segments").catch(() => {});
await p.waitForSelector(".seg-picker__item", { timeout: 30000 }).catch(() => {});
const rows = await p.$$eval(".seg-picker__item", (e) => e.length).catch(() => 0);
chk(rows > 1, "the picker lists its parts", `${rows} rows`);
const pager = (await p.textContent(".seg-picker__page").catch(() => "")) || "";
const pages = parseInt((pager.match(/of\s+([\d,]+)/) || [])[1]?.replace(/,/g, "") || "0", 10);
chk(pages > 1, "a whole book paginates the picker", JSON.stringify(pager.trim()));

// The last chapter is the part an excerpt would not have.
/* Drive the filter until the count line proves the query took effect.

   An earlier version of this comment blamed the debounce and the
   innerHTML swap. That was wrong: the retries could not have helped,
   because the real cause was the service worker reloading the page and
   detaching the whole panel. That is handled at the context level now.
   The loop stays as a cheap guard against the debounce genuinely
   swallowing a keystroke, but it is no longer load-bearing. */
const applyFilter = async (q) => {
  for (let attempt = 0; attempt < 3; attempt++) {
    await p.fill(".seg-picker__filter", q).catch(() => {});
    const took = await p.waitForFunction(
      (needle) => {
        const input = document.querySelector(".seg-picker__filter");
        const count = document.querySelector(".seg-picker__count");
        return !!input && input.value === needle && !!count && /matching/.test(count.textContent);
      },
      q, { timeout: 5000 }).then(() => true).catch(() => false);
    if (took) return true;
  }
  return false;
};
/* A heading is not a part, so the search is for words in the last
   chapter's text ("verdict afterwards", the Queen's sentence in chapter
   XII), and the chapter's name is in the header it opens under. */
const filtered = await applyFilter("verdict afterwards");
chk(filtered, "the picker's search applies", filtered ? "" : "the filter never took effect");
const lastCh = await p.evaluate(() => {
  const a = [...document.querySelectorAll(".seg-picker__item")].find((x) => /verdict afterwards/.test(x.textContent));
  return a ? { seg: Number(a.dataset.seg), href: a.getAttribute("href") } : null;
});
chk(!!lastCh && lastCh.seg > 200 && /ch=11\b/.test(lastCh.href || ""), "search reaches the final chapter",
  lastCh ? `part ${lastCh.seg + 1}, ${lastCh.href}` : "(\"verdict afterwards\" not found)");
if (lastCh) {
  await p.goto(B + lastCh.href, { waitUntil: "domcontentloaded" });
  await p.waitForSelector(".tt-char", { timeout: 30000 }).catch(() => {});
  // Scan the WHOLE rendered part: the words searched for sit somewhere in a paragraph.
  const t = (await p.$$eval(".tt-char", (els) => els.map((e) => e.textContent).join("")).catch(() => "")).replace(/\s+/g, " ");
  const head = ((await p.textContent("#tt-book-header h2").catch(() => "")) || "").trim();
  chk(/verdict afterwards/.test(t) && /Alice’s Evidence/.test(head), "the final chapter types, under its own name",
    `${t.length} chars rendered, chapter ${JSON.stringify(head)}`);
  await openCustom();
  await pressItem(p, sampleId, "segments").catch(() => {});
  await p.waitForSelector(".seg-picker__item", { timeout: 30000 }).catch(() => {});
}

const doc = await p.evaluate((id) => new Promise((res) => {
  let req;
  try { req = indexedDB.open("tt-texts"); } catch { res([]); return; }
  req.onerror = req.onblocked = () => res([]);
  req.onsuccess = () => {
    try {
      const g = req.result.transaction("docs", "readonly").objectStore("docs").get(id);
      g.onsuccess = () => res(g.result ? g.result.chapters : []);
      g.onerror = () => res([]);
    } catch { res([]); }
  };
}), sampleId);
const segs = doc.flatMap((c) => c.paragraphs.map((x) => x.text));

await p.goto(`${B}/practice/?mode=custom&custom=${sampleId}&seg=2`, { waitUntil: "domcontentloaded" });
await p.waitForSelector(".tt-char", { timeout: 30000 }).catch(() => {});
const typed = (await p.$$eval(".tt-char", (els) => els.slice(0, 40).map((e) => e.textContent).join("")).catch(() => "")).replace(/\s+/g, " ");
// Compare against the STORED part. "longer than 20 characters" passed
// on the page's own "Add a custom text on the /texts/ page first."
const want = (segs[2] || "").replace(/\s+/g, " ").slice(0, 40);
chk(!!want && typed.startsWith(want.slice(0, 30)), "the sample actually types, and types part 3 (by the old address)",
  JSON.stringify(typed.slice(0, 44)));

// Site rule (plans/copy.md, Typography): the sample keeps its dashes and
// curly quotes, typed with the plain keys, and spells an ellipsis "...".
const full = segs.join(" ");
const glyph = (full.match(/…/g) || []);
const curly = (full.match(/[‘’“”—]/g) || []);
chk(full.length > 100000 && glyph.length === 0 && curly.length > 1000, "the sample keeps its dashes and curly quotes, and no ellipsis glyph",
  `${full.length.toLocaleString()} chars, ${curly.length} dashes and curly quotes, ${glyph.length} ellipsis glyphs`);
// Licence boilerplate would be shipped as something to type.
const leaked = /PROJECT GUTENBERG|MILLENNIUM FULCRUM|gutenberg\.org/i.exec(full);
chk(full.length > 100000 && !leaked, "no Project Gutenberg boilerplate in the text",
  leaked ? leaked[0] : `${full.length.toLocaleString()} chars checked`);
const chapters = doc.filter((c) => /^CHAPTER [IVX]+\./.test(c.title)).length;
chk(chapters === 12 && !/CHAPTER [IVX]+\./.test(full), "all twelve chapters are present, and no heading is a part to type", `${chapters} chapter titles`);

// ── Deleting it must STICK ───────────────────────────────────────
await openCustom();
await p.waitForSelector('[data-action="delete"]', { state: "attached", timeout: 30000 }).catch(() => {});
await pressItem(p, sampleId, "delete").catch(() => {});
// confirmModal() builds a <dialog> with [data-title] / [data-message].
await p.waitForSelector("dialog[open] [data-message]", { timeout: 15000 }).catch(() => {});
const dTitle = (await p.textContent("dialog[open] [data-title]").catch(() => "")) || "";
const dMsg = (await p.textContent("dialog[open] [data-message]").catch(() => "")) || "";
chk(/sample/i.test(dTitle), "the confirm names it as the sample", JSON.stringify(dTitle.trim()));
chk(/not come back/i.test(dMsg), "the confirm says it will not come back", JSON.stringify(dMsg.trim().slice(0, 70)));
await confirmOk(p, "dialog[open] [data-ok]").catch(() => {});
await p.waitForFunction(() => JSON.parse(localStorage.getItem("tt:custom-texts") || "[]").length === 0, null, { timeout: 30000 }).catch(() => {});
chk(hadSample && (await saved()).length === 0, "deleting the sample removes it",
  hadSample ? "" : "nothing was seeded, so there was nothing to delete");

// The whole point: reload, and it must not grow back.
await openCustom();
await p.waitForTimeout(1200);
list = await saved();
chk(hadSample && list.length === 0, "it does NOT come back on reload",
  hadSample ? `${list.length} text(s)` : "nothing was seeded, so this proves nothing");
const empty = await p.$(".stats-empty");
chk(hadSample && !!empty, "the empty state is shown instead");

// ── It does not elbow in on someone who already has texts ────────
await wipe();
await p.evaluate(() => localStorage.setItem("tt:custom-texts", JSON.stringify([{
  id: "c_mine", title: "My own text", createdAt: new Date().toISOString(),
  bytes: 40, segCount: 1, lastSeg: 0, segments: ["Something I saved myself."], meta: null,
}])));
await openCustom();
await p.waitForTimeout(800);
list = await saved();
chk(list.length === 1 && list[0].id === "c_mine", "no sample is seeded when the user already has texts",
  `${list.length} text(s)`);

// ── An out-of-date sample is replaced, not left to rot ───────────
// This is the bug that shipped: a browser holding the early 7,100-char
// excerpt kept it forever, because the sample only ever seeded into an
// empty list.
await wipe();
await p.evaluate(() => {
  const segments = ["Alice was beginning to get very tired.", "So she considered in her own mind."];
  localStorage.setItem("tt:custom-texts", JSON.stringify([{
    id: "c_oldsample", title: "Old excerpt (sample)", createdAt: new Date().toISOString(),
    bytes: 7117, segCount: 18, lastSeg: 4, sample: true, segments, meta: null,
  }]));
});
await openCustom();
await p.waitForFunction(() => {
  const it = JSON.parse(localStorage.getItem("tt:custom-texts") || "[]")[0];
  return it && it.sample && (it.segCount | 0) > 200;
}, null, { timeout: 30000 }).catch(() => {});
list = await saved();
chk(list.length === 1 && (list[0].segCount | 0) > 200, "a stale sample is replaced with the current one",
  list.length ? `${list[0].segCount} parts` : "(none)");
chk(list.length === 1 && list[0].id !== "c_oldsample" && !!list[0].sampleVersion,
  "the replacement records which version it is", list.length ? String(list[0].sampleVersion) : "");
/* The old sample's place is carried when the new sample has the same
   chapters; the stand-in above has none of its own, so it starts from the
   top, and says nothing of a segment. The carried case is below. */
chk(list.length === 1 && list[0].v === 2 && !("lastSeg" in list[0]), "the replacement is a text of the new kind, with no old place on its record",
  list.length ? JSON.stringify([list[0].v, list[0].lastSeg]) : "");

// A sample's place is carried across an upgrade: the reader's marks move to the new copy when its chapters are the same ones.
await wipe();
// A database being deleted waits for the page that holds it open to let go: a new page first.
await p.goto(B + "/license/", { waitUntil: "domcontentloaded" });
const oldSample = await p.evaluate(async () => {
  const m = await import("/assets/js/engine/custom-text.js");
  const { updateActive } = await import("/assets/js/profiles.js");
  const data = await (await fetch("/data/custom-sample.json")).json();
  const old = await m.saveText({ title: `${data.title || "Sample"} (sample)`, raw: data.text, sample: true, sampleVersion: "old0001", meta: { kind: "sample" } });
  const at = "2026-12-10T09:00:00.000Z";
  updateActive((prof) => {
    prof.bookProgress = { ["custom:" + old.id]: { typed: { "0:p0": { wpm: 40, acc: 99, at }, "0:p1": { wpm: 40, acc: 99, at } }, lastChapter: 0, lastPage: 0, lastParagraphId: "p1" } };
    return prof;
  });
  const recs = JSON.parse(localStorage.getItem("tt:custom-texts"));
  recs[0].typedAt = at;
  localStorage.setItem("tt:custom-texts", JSON.stringify(recs));
  return old.id;
}, null);
await openCustom();
await p.waitForFunction(() => { const it = JSON.parse(localStorage.getItem("tt:custom-texts") || "[]")[0]; return it && it.sampleVersion && it.sampleVersion !== "old0001"; }, null, { timeout: 30000 }).catch(() => {});
// The marks follow the new text a moment after it is on the list.
await p.waitForFunction(() => {
  const it = JSON.parse(localStorage.getItem("tt:custom-texts") || "[]")[0];
  const prof = JSON.parse(localStorage.getItem("tt:profiles") || "[]")[0] || {};
  return !!it && !!((prof.bookProgress || {})["custom:" + it.id]);
}, null, { timeout: 15000 }).catch(() => {});
const carriedTo = await p.evaluate(() => {
  const it = JSON.parse(localStorage.getItem("tt:custom-texts") || "[]")[0];
  const prof = JSON.parse(localStorage.getItem("tt:profiles") || "[]")[0] || {};
  const bp = prof.bookProgress || {};
  return { id: it && it.id, typedAt: it && it.typedAt, keys: it ? Object.keys(((bp["custom:" + it.id] || {}).typed) || {}).sort() : null, all: Object.keys(bp) };
});
chk(carriedTo.id && carriedTo.id !== oldSample && carriedTo.keys && carriedTo.keys.join() === "0:p0,0:p1" && carriedTo.typedAt === "2026-12-10T09:00:00.000Z",
  "the place and the time typed are carried to the new sample, when its chapters are the same", JSON.stringify(carriedTo));
chk(!carriedTo.all.includes("custom:" + oldSample), "…and nothing is left under the old copy's name", JSON.stringify(carriedTo.all));

// Replacing must not count as the user deleting it.
await openCustom();
list = await saved();
chk(list.length === 1 && list[0].sample === true, "replacing does not dismiss the sample", `${list.length} text(s)`);

// ── Replacing a stale sample leaves the user's own texts alone ────
await wipe();
await p.evaluate(() => {
  localStorage.setItem("tt:custom-texts", JSON.stringify([
    { id: "c_oldsample", title: "Old excerpt (sample)", createdAt: new Date().toISOString(),
      bytes: 7117, segCount: 18, lastSeg: 0, sample: true, segments: ["Old sample text here."], meta: null },
    { id: "c_mine2", title: "My own text", createdAt: new Date().toISOString(),
      bytes: 40, segCount: 1, lastSeg: 0, segments: ["Something I saved myself."], meta: null },
  ]));
});
await openCustom();
await p.waitForFunction(() => JSON.parse(localStorage.getItem("tt:custom-texts") || "[]")
  .some((x) => x.sample && (x.segCount | 0) > 200), null, { timeout: 30000 }).catch(() => {});
list = await saved();
chk(list.some((x) => x.id === "c_mine2"), "the user's own text survives a sample replacement",
  list.map((x) => x.title).join(" | "));
chk(list.filter((x) => x.sample).length === 1, "exactly one sample afterwards",
  `${list.filter((x) => x.sample).length} sample(s), ${list.length} total`);

// ── A stale sample the user DELETED stays deleted ────────────────
// The upgrade path must never undo a deletion.
await wipe();
await p.evaluate(() => {
  localStorage.setItem("tt:custom-sample", JSON.stringify("dismissed"));
});
await openCustom();
await p.waitForTimeout(1500);
list = await saved();
chk(list.length === 0, "an upgrade never resurrects a deleted sample", `${list.length} text(s)`);

// ── A sample that survived a lost delete race is cleaned up ──────
// The race itself is timing-dependent, but the state it LEAVES is not,
// and that state is the damaging part: tombstone set and a sample
// present, which the old code returned past on every visit, so the user
// kept a text they had deleted forever.
await wipe();
await p.evaluate(() => {
  localStorage.setItem("tt:custom-sample", JSON.stringify("dismissed"));
  localStorage.setItem("tt:custom-texts", JSON.stringify([{
    id: "c_resurrected", title: "Alice's Adventures in Wonderland (sample)",
    createdAt: new Date().toISOString(), bytes: 143234, segCount: 337, lastSeg: 0,
    sample: true, sampleVersion: "deadbeefcafe", segments: ["Left behind by a lost race."], meta: null,
  }]));
});
await openCustom();
await p.waitForFunction(() => JSON.parse(localStorage.getItem("tt:custom-texts") || "[]").length === 0,
  null, { timeout: 30000 }).catch(() => {});
list = await saved();
chk(list.length === 0, "a sample left behind by a lost delete race is cleaned up",
  list.length ? `${list.length} text(s) still there` : "removed");
const tombStillSet = await p.evaluate(() => localStorage.getItem("tt:custom-sample"));
chk(/dismissed/.test(tombStillSet || ""), "cleaning it up does not un-delete it", String(tombStillSet));

// ── A wiped browser is a fresh browser ───────────────────────────
await wipe();
await openCustom();
await p.waitForSelector('[data-action="sample-keep"]', { timeout: 30000 }).catch(() => {});
chk(!!(await p.$('[data-action="sample-keep"]')) && (await saved()).length === 0, "a full wipe offers the sample again, unsaved");

await b.close();
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
