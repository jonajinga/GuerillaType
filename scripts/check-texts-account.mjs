#!/usr/bin/env node
/* Accounts keep the whole text (plans/your-texts.md, release 11).
   Run: npm run texts-account. No browser, no network, no Worker.

   Release 11 makes an account keep the whole of a text: the caps are 2,000,000
   characters a text and 20,000,000 in all, the place, the numbers, the
   folder and a removal go with the text. This runs the real
   engine/custom-text.js, engine/text-folders.js, engine/text-stats.js,
   sync/keep.js (its cycle, the account's copies of each device, and the
   words of a text) and sync/merge.js (the profile) against an in-memory
   imitation of the account service's routes (workers/api/src/sync/keep.ts)
   and an in-memory IndexedDB (scripts/lib/fake-idb.mjs), with two or three
   "browsers" that each have their own localStorage and databases.
   scripts/check-sync-e2e.mjs holds the same things against a real Worker.

     A. The caps. The page uses the smaller of its own and the service's,
        and the old 100,000 and 1,000,000 where the service states none; a
        text past them is marked On this device only, and syncs by itself
        once it fits; a text the service refuses is not sent again every
        cycle; one that left under the old cap comes back; the numbers a
        visitor reads come from the constants, never typed a second time.
     B. The place. Typed on one device, it is where Continue starts on the
        other, whichever arrives first, the words or the profile; a text
        not moved to the new database yet is moved before it is sent, so
        its place is in the profile.
     C. The numbers. A text's runs, speed and chapters reach the other
        device through the profile; nothing is counted twice, folding the
        same copy again changes nothing, and the order does not matter; a
        text deleted for good takes them from every device; hard words
        stay where they are.
     D. The folder. A text's folder travels with its record, the list of
        folders (empty ones, renames and deletes) is folded, and the order
        Your texts is shown in is not.
     E. Removal. A removed text stays in the account, marked, for its 30
        days; the other device moves it to Removed texts; Put back
        anywhere restores it everywhere; Delete for good takes the words
        out and leaves the usual record of a delete; a device that does not
        know the mark loses nothing; a text removed before this release is
        left as it was.

   Usage: node scripts/check-texts-account.mjs */
import { registerHooks } from "node:module";
import { readFileSync } from "node:fs";
registerHooks({
  resolve(spec, ctx, next) {
    if (ctx.parentURL && /^\.\.?\//.test(spec)) {
      const url = new URL(spec, ctx.parentURL).href;
      if (url.includes("/src/assets/js/og/")) return { url: url.replace("/src/assets/js/og/", "/lib/og/"), shortCircuit: true };
    }
    return next(spec, ctx);
  },
});

let pass = 0, fail = 0;
const chk = (ok, n, x = "") => { console.log(`  ${ok ? "PASS" : "FAIL"}  ${n}${x ? "  " + x : ""}`); ok ? pass++ : fail++; };
const eq = (a, b, n) => chk(JSON.stringify(a) === JSON.stringify(b), n, JSON.stringify(a) === JSON.stringify(b) ? "" : `got ${JSON.stringify(a)}, wanted ${JSON.stringify(b)}`);
const src = (p) => readFileSync(new URL("../" + p, import.meta.url), "utf8");

class MemStorage {
  constructor() { this.m = new Map(); }
  get length() { return this.m.size; }
  key(i) { return [...this.m.keys()][i] ?? null; }
  getItem(k) { return this.m.has(k) ? this.m.get(k) : null; }
  setItem(k, v) { if (this.refuse && this.refuse(k)) throw new Error("QuotaExceededError"); this.m.set(k, String(v)); }
  removeItem(k) { this.m.delete(k); }
  clear() { this.m.clear(); }
}
globalThis.window = new EventTarget();
globalThis.document = {
  visibilityState: "visible", addEventListener() {}, removeEventListener() {},
  querySelector: (sel) => (String(sel).includes("gt-api") ? { getAttribute: () => "http://api.test" } : null),
  documentElement: { setAttribute() {}, removeAttribute() {} },
};
globalThis.localStorage = new MemStorage();
const { installFakeIdb } = await import("./lib/fake-idb.mjs");
const idb = installFakeIdb();

/* ---------------- the account service's routes, in memory ---------------- */
const { pack, unpack } = await import("../src/assets/js/sync/bytes.js");
const server = {
  copies: new Map(), texts: new Map(), n: 0, calls: [],
  /* What the manifest says of the caps: null is a service from before
     release 11, which says nothing. */
  caps: { text: 2000000, account: 20000000 },
  /* A reason to refuse the next words: (id, chars) => an error code, or "". */
  refuse: null,
};
const json = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { "Content-Type": "application/json" } });
globalThis.fetch = async (url, init = {}) => {
  const method = (init.method || "GET").toUpperCase();
  const u = new URL(url);
  const parts = u.pathname.split("/").filter(Boolean).map(decodeURIComponent);
  server.calls.push(`${method} ${u.pathname}`);
  if (method === "PUT" && parts[1] === "account") {
    server.copies.set(u.searchParams.get("device"), { bytes: new Uint8Array(init.body), updatedAt: `t${++server.n}` });
    return json({ ok: true });
  }
  if (method === "GET" && parts[1] === "account") {
    const c = server.copies.get(parts[2]);
    return c ? new Response(c.bytes.slice()) : json({ error: "not_found" }, 404);
  }
  if (parts[1] === "texts") {
    if (method === "PUT") {
      const bytes = new Uint8Array(init.body);
      const chars = keep.textChars(JSON.parse(await unpack(bytes)));
      const why = server.refuse ? server.refuse(parts[2], chars) : "";
      if (why) return json({ error: why, message: "Refused." }, 413);
      server.texts.set(parts[2], bytes);
      return json({ ok: true });
    }
    if (method === "DELETE") { server.texts.delete(parts[2]); return json({ ok: true }); }
    if (method === "GET") { const b = server.texts.get(parts[2]); return b ? new Response(b.slice()) : json({ error: "not_found" }, 404); }
  }
  return json({ error: "not_found" }, 404);
};

const ct = await import("../src/assets/js/engine/custom-text.js");
const folders = await import("../src/assets/js/engine/text-folders.js");
const stats = await import("../src/assets/js/engine/text-stats.js");
const keep = await import("../src/assets/js/sync/keep.js");
const marks = await import("../src/assets/js/sync/keep-marks.js");
const merge = await import("../src/assets/js/sync/merge.js");
const { updateActive, getActive } = await import("../src/assets/js/profiles.js");
const { customBookSlug, bookStructureSig } = await import("../src/assets/js/engine/book-structure.js");
const { bookPlace } = await import("../src/assets/js/engine/resume-spot.js");
const { putSegments } = await import("../src/assets/js/engine/custom-store.js");
const { KEY_CUSTOM, KEY_CUSTOM_REMOVED, KEY_CUSTOM_FOLDERS, KEY_CUSTOM_ORDER } = await import("../src/assets/js/storage.js");
const { readKeep } = marks;

const ACCT = "acct-1";
const browser = (name) => ({ name, deviceId: "dev-" + name, ls: new MemStorage() });
const use = (b) => { globalThis.localStorage = b.ls; idb.use(b.name); };
const signIn = (b, acct = ACCT) => { use(b); b.ls.setItem("tt:session.v1", JSON.stringify({ user: { id: acct } })); };
async function manifest() {
  const texts = [];
  for (const [id, bytes] of server.texts) texts.push({ id, chars: keep.textChars(JSON.parse(await unpack(bytes))) });
  return { keep: { ...(server.caps ? { caps: server.caps } : {}), texts, devices: [...server.copies].map(([deviceId, c]) => ({ deviceId, updatedAt: c.updatedAt })), replays: [] } };
}
async function cycle(b, acct = ACCT) {
  use(b);
  return keep.keepCycle({ account: acct, deviceId: b.deviceId, manifest: await manifest(), profiles: () => [], isMine: () => true, failedIds: new Set(), still: () => true });
}
async function settle(b, n = 4) { for (let i = 0; i < n; i++) await cycle(b); }
const textPuts = () => server.calls.filter((c) => c.startsWith("PUT /sync/texts/")).length;
const textDels = () => server.calls.filter((c) => c.startsWith("DELETE /sync/texts/")).length;
const copyOf = async (b) => JSON.parse(await unpack(server.copies.get(b.deviceId).bytes));
const onList = (b, id) => { use(b); return ct.getSaved(id); };
const removedIn = (b, id) => { use(b); return ct.listRemoved().find((x) => x.id === id) || null; };
const keepOf = (b) => { use(b); return readKeep(); };
const flat = (chapters) => chapters.flatMap((c) => c.paragraphs.map((p) => p.text));
const words = (n) => ("Lorem ipsum dolor sit amet, consectetur adipiscing elit.\n\n").repeat(Math.ceil(n / 58));
/* The profile of one browser, as the engine would send it, folded into another's. */
function foldProfile(to, ...froms) {
  const blobs = froms.map((from) => { use(from); return merge.toBlob(JSON.parse(JSON.stringify(getActive())), from.deviceId); });
  use(to);
  updateActive((p) => merge.mergeRemote(p, blobs, { deviceId: to.deviceId, now: Date.now() }));
}
const tick = () => new Promise((r) => setTimeout(r, 4));
const profileOf = (b) => { use(b); return JSON.parse(JSON.stringify(getActive())); };

const T0 = Date.now() + 3600000;
const T = (h) => new Date(T0 + h * 3600000).toISOString();
const A = browser("laptop"), B = browser("phone");
signIn(A); signIn(B);

/* ══ A: the caps ═══════════════════════════════════════════════════ */
console.log("\n## A. The caps");
{
  eq([marks.TEXT_MAX_CHARS, marks.ACCOUNT_TEXT_CHARS], [2000000, 20000000], "A. the page holds 2,000,000 characters a text and 20,000,000 in all");
  eq([marks.LEGACY_TEXT_CHARS, marks.LEGACY_ACCOUNT_CHARS], [100000, 1000000], "A. and knows the old numbers");
  const ts = src("workers/api/src/sync/keep.ts");
  chk(/export const TEXT_MAX_CHARS = 2_000_000;/.test(ts) && /export const ACCOUNT_TEXT_CHARS = 20_000_000;/.test(ts), "A. the service holds the same two caps");
  chk(/MAX_TEXT_BYTES = 4 \* 1024 \* 1024/.test(ts) && /MAX_TEXT_INFLATED = 12 \* 1024 \* 1024/.test(ts), "A. and bounds the bytes: 4 MB sent, 12 MB read");
  chk(/caps: \{ text: TEXT_MAX_CHARS, account: ACCOUNT_TEXT_CHARS \}/.test(src("workers/api/src/sync/routes.ts")), "A. and states them in its manifest");
  chk(/MAX_ACCOUNT_BYTES = 32 \* 1024 \* 1024/.test(src("workers/api/src/sync/routes.ts")), "A. the account's bytes are as they were (32 MB)");
  eq(marks.keepCaps({}), { text: 100000, account: 1000000 }, "A. a service that states no caps gets the old ones");
  eq(marks.keepCaps(undefined), { text: 100000, account: 1000000 }, "A. and so does no manifest at all");
  eq(marks.keepCaps({ caps: { text: 2000000, account: 20000000 } }), { text: 2000000, account: 20000000 }, "A. a service with the same caps gets them");
  eq(marks.keepCaps({ caps: { text: 50000, account: 400000 } }), { text: 50000, account: 400000 }, "A. a service with smaller caps gets its own: the smaller of the two");
  eq(marks.keepCaps({ caps: { text: 9000000, account: 90000000 } }), { text: 2000000, account: 20000000 }, "A. and a service with larger caps gets this page's");
  eq(marks.keepCaps({ caps: { text: "x", account: -4 } }), { text: 100000, account: 1000000 }, "A. a damaged statement is no statement");
  // The numbers a visitor reads come from the constants.
  const data = (await import("../src/_data/textCaps.js")).default;
  eq(data, { text: "2,000,000", account: "20,000,000" }, "A. the data the pages read is the constants, with commas");
  for (const f of ["src/privacy.md", "src/_includes/partials/guide/your-texts.md", "src/_includes/partials/guide/accounts-leaderboards-and-public-profiles.md"]) {
    chk(!/(2,000,000|20,000,000|100,000 characters|1,000,000 in all)/.test(src(f).replace(/1,000,000 characters can be edited/g, "")), `A. ${f} types no cap a second time`);
  }

  // A text over the old cap, with a service that states no caps: it stays on the device.
  use(A);
  const big = await ct.saveText({ title: "Long", raw: words(150000) });
  const small = await ct.saveText({ title: "Short", raw: "A short text.\n\nTwo paragraphs." });
  server.caps = null;
  await settle(A);
  chk(server.texts.has(small.id) && !server.texts.has(big.id), "A. an older service: the short text syncs, the long one does not");
  eq(keepOf(A).away[ACCT][big.id], "cap", "A. and the long one is marked On this device only");
  chk((use(A), marks.deviceOnlyTexts().has(big.id)), "A. which Your texts shows");
  eq(marks.capsFor(ACCT), { text: 100000, account: 1000000 }, "A. the page says the numbers in force");
  // The service is deployed: nobody does anything.
  server.caps = { text: 2000000, account: 20000000 };
  await settle(A);
  chk(server.texts.has(big.id), "A. once the service states the new caps, the long text syncs by itself");
  chk(!keepOf(A).away[ACCT][big.id], "A. and is no longer marked");
  eq(marks.capsFor(ACCT), { text: 2000000, account: 20000000 }, "A. the page now says 2,000,000 and 20,000,000");
  // The smaller of the two.
  server.caps = { text: 50000, account: 20000000 };
  const mid = await ct.saveText({ title: "Middle", raw: words(60000) });
  await settle(A);
  chk(!server.texts.has(mid.id) && keepOf(A).away[ACCT][mid.id] === "cap", "A. a service with a smaller cap holds the page to it");
  eq(marks.capsFor(ACCT).text, 50000, "A. and the page says that number");
  server.caps = { text: 2000000, account: 20000000 };
  await settle(A);
  chk(server.texts.has(mid.id), "A. and the text goes when the cap is raised");

  // A text the service itself refuses is not sent again every cycle.
  use(A);
  const odd = await ct.saveText({ title: "Odd", raw: "A text the service will not take.\n\nFor its own reasons." });
  server.refuse = (id) => (id === odd.id ? "texts_full" : "");
  server.calls.length = 0;
  await settle(A, 4);
  eq(textPuts(), 1, "A. a text the service refuses is asked once, not every cycle");
  eq(keepOf(A).away[ACCT][odd.id], "full", "A. and is marked On this device only");
  chk(!server.texts.has(odd.id), "A. and is not in the account");
  server.refuse = null;
  server.calls.length = 0;
  await settle(A, 2);
  eq(textPuts(), 0, "A. it is not asked again within the day, though the service would take it now");
  // Changed, it is asked again.
  ct.renameSaved(odd.id, "Odd, renamed");
  const ed = await import("../src/assets/js/engine/text-edit.js");
  const st = (await ct.getChapters(odd.id)).map((c) => ({ title: c.title, paragraphs: c.paragraphs.map((p, i) => ({ id: `p${i}`, text: p.text })) }));
  st[0].paragraphs[0].text = "A text the service will not take, now edited.";
  await ed.saveEdit(odd.id, { title: "Odd, renamed", structure: st, now: T(1) });
  await settle(A, 2);
  chk(server.texts.has(odd.id), "A. an edit makes it ask again, and it goes");
  // After a day it is asked again though nothing changed.
  const odd2 = await ct.saveText({ title: "Odd two", raw: "A second text the service refuses.\n\nUntil later." });
  server.refuse = (id) => (id === odd2.id ? "text_too_long" : "");
  await settle(A, 2);
  eq(keepOf(A).away[ACCT][odd2.id], "cap", "A. a refusal for length is marked as the length");
  server.refuse = null;
  const k = readKeep(); k.refused[ACCT][odd2.id].at = Date.now() - 25 * 3600 * 1000; A.ls.setItem("tt:sync-keep", JSON.stringify(k));
  await settle(A, 2);
  chk(server.texts.has(odd2.id), "A. a day later it is asked again");

  // A text that left under the old cap comes back by itself.
  use(A);
  const left = await ct.saveText({ title: "Grew", raw: words(150000) });
  const kk = readKeep();
  kk.own["t:" + left.id] = ACCT;
  kk.gone["t:" + left.id] = { a: ACCT, at: "2026-12-01T00:00:00.000Z", left: true };
  kk.away[ACCT] = { ...(kk.away[ACCT] || {}), [left.id]: "left" };
  A.ls.setItem("tt:sync-keep", JSON.stringify(kk));
  await settle(A, 3);
  chk(server.texts.has(left.id), "A. a text that left the account for being past the old cap goes back");
  const k2 = readKeep();
  chk(!k2.gone["t:" + left.id] && !k2.away[ACCT][left.id] && !!k2.texts[left.id], "A. with no note of it left, and the account's own again");
  const rec = (await copyOf(A)).texts.find((x) => x.id === left.id);
  chk(!!rec && !rec.left && rec.at > "2026-12-01T00:00:00.000Z", "A. and its record is later than the note, so every device takes it");
  // A text that left for another reason stays: a short one.
  const stays = await ct.saveText({ title: "Left elsewhere", raw: "A short text.\n\nTaken out elsewhere." });
  const k3 = readKeep();
  k3.own["t:" + stays.id] = ACCT;
  k3.gone["t:" + stays.id] = { a: ACCT, at: "2026-12-01T00:00:00.000Z", left: true };
  k3.away[ACCT] = { ...k3.away[ACCT], [stays.id]: "left" };
  A.ls.setItem("tt:sync-keep", JSON.stringify(k3));
  await settle(A, 2);
  chk(!server.texts.has(stays.id) && readKeep().away[ACCT][stays.id] === "left", "A. a short text that left stays out: it did not leave for the cap");
  void small;
}

/* ══ B: the place ══════════════════════════════════════════════════ */
console.log("\n## B. The place goes with the text");
const PARAS = Array.from({ length: 24 }, (_, i) => `Paragraph number ${i + 1} of the long text, with words to type in it.`);
{
  const C = browser("tablet"), D = browser("desktop");
  signIn(C); signIn(D);
  use(C);
  const made = await ct.saveText({ title: "Place", raw: PARAS.join("\n\n") });
  const id = made.id, slug = customBookSlug(id);
  const chapC = await ct.getChapters(id);
  // Typed on C: ten paragraphs, and the place after the tenth.
  updateActive((p) => {
    const typed = {};
    for (let i = 0; i < 10; i++) typed[`0:p${i}`] = { wpm: 40, acc: 96, at: `2026-12-12T10:${String(10 + i)}:00.000Z` };
    p.bookProgress = { ...(p.bookProgress || {}), [slug]: { typed, lastChapter: 0, lastPage: 1, lastParagraphId: "p9", sig: bookStructureSig(chapC) } };
    return p;
  });
  const placeC = bookPlace(getActive(), slug, bookStructureSig(chapC));
  eq([placeC.kind, placeC.para], ["after", 9], "B. typed on the first device: the place is after paragraph 10");
  await settle(C);
  chk(server.texts.has(id), "B. its words are in the account");

  // The place arrives first: the profile is folded before the words are fetched.
  foldProfile(D, C);
  chk(!onList(D, id), "B. the second device has the place and not the text yet");
  await settle(D);
  chk(!!onList(D, id), "B. then the words come");
  use(D);
  const chapD = await ct.getChapters(id);
  eq(bookStructureSig(chapD), bookStructureSig(chapC), "B. the same chapters, so the same structure");
  const placeD = bookPlace(getActive(), slug, bookStructureSig(chapD));
  eq([placeD && placeD.kind, placeD && placeD.para], ["after", 9], "B. the place first, the words after: Continue starts where it stopped");
  chk(!("lastSeg" in onList(D, id)) || onList(D, id).lastSeg === undefined, "B. and a pulled text carries no segment place that says the start");

  // The words arrive first: a third device.
  const E = browser("phone-2");
  signIn(E);
  await settle(E);
  chk(!!onList(E, id), "B. a third device has the words");
  use(E);
  eq(bookPlace(getActive(), slug, bookStructureSig(await ct.getChapters(id))), null, "B. and no place yet");
  foldProfile(E, C);
  use(E);
  const placeE = bookPlace(getActive(), slug, bookStructureSig(await ct.getChapters(id)));
  eq([placeE && placeE.kind, placeE && placeE.para], ["after", 9], "B. the words first, the place after: the same place");
  // Folding again, and in the other order, changes nothing.
  foldProfile(E, C);
  use(E);
  eq(bookPlace(getActive(), slug, bookStructureSig(await ct.getChapters(id))), placeE, "B. folded again, the place is the same");
  // A cycle after the place arrived does not take it back.
  await settle(E, 2);
  use(E);
  eq(bookPlace(getActive(), slug, bookStructureSig(await ct.getChapters(id))), placeE, "B. a later sync cycle leaves it");

  // A text not moved to the new database: its place is on its record. It is moved before it is sent.
  use(C);
  const oldId = "c_oldtext1";
  const segs = Array.from({ length: 10 }, (_, i) => `Old segment number ${i + 1}, a sentence to type in the old way. `.repeat(8).trim());
  await putSegments(oldId, segs);
  const list = JSON.parse(C.ls.getItem(KEY_CUSTOM));
  list.unshift({ id: oldId, title: "Old shape", createdAt: "2026-06-01T10:00:00.000Z", bytes: segs.join(" ").length, segCount: 10, lastSeg: 6, typedBy: "segment", meta: null });
  C.ls.setItem(KEY_CUSTOM, JSON.stringify(list));
  chk(!JSON.parse(C.ls.getItem(KEY_CUSTOM)).find((x) => x.id === oldId).v, "B. an old text has not moved");
  eq(getActive().bookProgress && getActive().bookProgress[customBookSlug(oldId)], undefined, "B. and its place is on its record only");
  await settle(C, 3);
  eq(JSON.parse(C.ls.getItem(KEY_CUSTOM)).find((x) => x.id === oldId).v, 2, "B. sending it moves it first");
  chk(!!(getActive().bookProgress || {})[customBookSlug(oldId)], "B. so its place is in the profile, where the other devices read it");
  foldProfile(D, C);
  await settle(D, 4);
  use(D);
  const chapOld = await ct.getChapters(oldId);
  const placeOld = bookPlace(getActive(), customBookSlug(oldId), bookStructureSig(chapOld));
  chk(!!placeOld && placeOld.para >= 1, "B. and the other device continues part of the way in, not at the start", JSON.stringify(placeOld));
}

/* ══ C: the numbers ════════════════════════════════════════════════ */
console.log("\n## C. The numbers go with the text");
{
  const F = browser("stats-a"), G = browser("stats-b");
  signIn(F); signIn(G);
  use(F);
  const made = await ct.saveText({ title: "Counted", raw: PARAS.slice(0, 6).join("\n\n") });
  const id = made.id, slug = customBookSlug(id);
  await settle(F); await settle(G);
  const run = (b, n, wpm, ch) => {
    use(b);
    updateActive((p) => {
      stats.ensureTextStats(p);
      for (let i = 0; i < n; i++) {
        const entry = { id: `s_${b.name}_${i}_${Math.random()}`, at: `2026-12-12T11:0${i}:00.000Z`, wpm, acc: 95, chars: 300, correctChars: 290, errors: 10, ms: 60000 };
        stats.addTextRun(p, entry, { bookSlug: slug, bookCh: ch });
        p.sessions = [entry, ...(p.sessions || [])];
      }
      return p;
    });
  };
  run(F, 3, 40, 0);
  run(G, 2, 60, 1);
  foldProfile(F, G); foldProfile(G, F);
  foldProfile(F, G); foldProfile(G, F);
  const tF = stats.textTotals(profileOf(F), id), tG = stats.textTotals(profileOf(G), id);
  eq([tF.runs, tG.runs], [5, 5], "C. five runs on each device, three from one and two from the other");
  eq([tF.chapters.map((c) => [c.ch, c.runs]), tG.chapters.map((c) => [c.ch, c.runs])], [[[0, 3], [1, 2]], [[0, 3], [1, 2]]], "C. and by chapter");
  eq(Math.round(tF.wpm * 10) / 10, 48, "C. the average speed is of all five");
  eq(tF.best, 60, "C. and the best is the best");
  // Folding the same copy again changes nothing.
  const before = JSON.stringify(stats.textTotals(profileOf(F), id));
  foldProfile(F, G); foldProfile(F, G);
  eq(JSON.stringify(stats.textTotals(profileOf(F), id)), before, "C. folding the same copy again counts nothing twice");
  // More runs after, on one, and the other takes only those.
  run(G, 1, 50, 1);
  foldProfile(F, G);
  eq(stats.textTotals(profileOf(F), id).runs, 6, "C. a run typed later is counted once");
  foldProfile(G, F);
  eq(stats.textTotals(profileOf(G), id).runs, 6, "C. and the same on the device that typed it");
  // The order of folding: a third device folds the two in either order and agrees.
  const H1 = browser("stats-c1"), H2 = browser("stats-c2");
  signIn(H1); signIn(H2);
  for (const h of [H1, H2]) { use(h); updateActive((p) => { stats.ensureTextStats(p); return p; }); }
  foldProfile(H1, F, G);
  foldProfile(H2, G, F);
  eq(JSON.stringify(stats.textTotals(profileOf(H1), id)), JSON.stringify(stats.textTotals(profileOf(H2), id)), "C. two devices that fold the others in a different order agree");
  eq(stats.textTotals(profileOf(H1), id).runs, 6, "C. and have all six");
  eq(JSON.stringify(merge.comparable(profileOf(F)).textStats), JSON.stringify(merge.comparable(profileOf(G)).textStats), "C. the two that typed have the same totals once they have seen each other");

  // The runs typed before: counted once, not on each device.
  const J = browser("past-a"), K = browser("past-b");
  signIn(J); signIn(K);
  use(J);
  const old = [];
  for (let i = 0; i < 4; i++) old.push({ id: `s_old_${i}`, at: `2026-11-0${i + 1}T10:00:00.000Z`, wpm: 30 + i, acc: 94, chars: 200, correctChars: 190, errors: 5, ms: 40000, link: { bookSlug: slug, bookCh: 0 } });
  for (const b of [J, K]) { use(b); updateActive((p) => { p.sessions = old.map((x) => ({ ...x })); return p; }); }
  for (const b of [J, K]) { use(b); updateActive((p) => { stats.ensureTextStats(p); return p; }); }
  foldProfile(J, K); foldProfile(K, J); foldProfile(J, K);
  eq([stats.textTotals(profileOf(J), id).runs, stats.textTotals(profileOf(K), id).runs], [4, 4], "C. four runs kept before are four on each device, not eight");
  // A device from before this release (its totals are in textStats, and it has textStatsAt) keeps them as a past.
  const L = browser("legacy");
  signIn(L);
  use(L);
  updateActive((p) => { p.sessions = old.map((x) => ({ ...x, tx: 1 })); p.textStats = { [id]: { n: 6, ms: 360000, ch: 1800, er: 60, ws: 2400, as: 5700, b: 400, d0: 20261101, d1: 20261212 } }; p.textStatsAt = "2026-12-12T00:00:00.000Z"; delete p.textPast; return p; });
  updateActive((p) => { stats.ensureTextStats(p); return p; });
  const lp = profileOf(L);
  eq([lp.textPast[id].n, Object.keys(lp.textStats).length], [6, 0], "C. a profile from before keeps what it counted as its past, with its live totals starting again");
  eq(stats.textTotals(lp, id).runs, 6, "C. and shows the same number of runs");

  // Deleted for good: the numbers go from every device.
  use(F);
  ct.deleteSaved(id);
  chk(!stats.textTotals(profileOf(F), id), "C. deleted for good, the text has no numbers on this device");
  await settle(F, 2);
  await settle(G, 3);
  chk(!onList(G, id), "C. the other device deleted the text");
  chk(!stats.textTotals(profileOf(G), id), "C. and its numbers went with it");
  chk(!(profileOf(G).textStats || {})[id] && !(profileOf(G).textPast || {})[id], "C. from the live totals and the past");
  // Hard words stay.
  const toBlob = merge.toBlob(profileOf(G), "x");
  chk(!JSON.stringify(toBlob).includes("textMissed"), "C. hard words are in no copy that leaves the device");
  const p2 = profileOf(G); p2.textMissed = { c_other: { hello: { n: 3, last: 1 } } };
  chk(!JSON.stringify(merge.comparable(p2)).includes("hello") && !JSON.stringify(merge.toBlob(p2, "x")).includes("hello"), "C. and comparable() leaves them out");
}

/* ══ D: the folder ═════════════════════════════════════════════════ */
console.log("\n## D. The folder goes with the text");
{
  const M = browser("folder-a"), N = browser("folder-b");
  signIn(M); signIn(N);
  use(M);
  const t1 = await ct.saveText({ title: "In a folder", raw: "A poem.\n\nOf two paragraphs." });
  const t2 = await ct.saveText({ title: "Loose", raw: "Not filed.\n\nAnywhere." });
  await settle(M); await settle(N);
  use(M);
  folders.addFolder("Poems");
  folders.addFolder("Empty one");
  const set = folders.setFolder(t1.id, "Poems");
  chk(!!set && set.folder === "Poems" && !!set.at, "D. putting a text in a folder sets its record's time, so the later record wins");
  await settle(M, 2);
  const view = await copyOf(M);
  eq(view.folders.map((f) => f.name).sort(), ["Empty one", "Poems"], "D. the account's copy lists the folders, the empty one too");
  eq(view.texts.find((x) => x.id === t1.id).folder, "Poems", "D. and the text's record carries its folder");
  chk(!("folder" in view.texts.find((x) => x.id === t2.id)), "D. a text in none carries none");
  await settle(N, 3);
  use(N);
  eq(folders.listFolders().sort(), ["Empty one", "Poems"], "D. the other device has both folders");
  eq(ct.getSaved(t1.id).folder, "Poems", "D. and the text is in its folder");
  // Order does not travel.
  use(M); M.ls.setItem(KEY_CUSTOM_ORDER, JSON.stringify("title"));
  await settle(M, 2); await settle(N, 2);
  eq(N.ls.getItem(KEY_CUSTOM_ORDER), null, "D. the order Your texts is shown in stays on its device");
  chk(!JSON.stringify(await copyOf(M)).includes("custom-order"), "D. and is in no copy");
  // A rename travels, with the texts in the folder.
  use(M);
  eq(folders.renameFolder("Poems", "Verse"), "Verse", "D. a folder is renamed");
  await settle(M, 2); await settle(N, 3);
  use(N);
  eq(folders.listFolders().sort(), ["Empty one", "Verse"], "D. the rename arrives: the old name is gone and the new one is there");
  eq(ct.getSaved(t1.id).folder, "Verse", "D. and the text follows it");
  // A delete travels: the texts stay, in none.
  use(N);
  folders.deleteFolder("Verse");
  await settle(N, 2); await settle(M, 3);
  use(M);
  eq(folders.listFolders(), ["Empty one"], "D. a folder deleted on the other device is deleted here");
  chk(!!ct.getSaved(t1.id) && !ct.getSaved(t1.id).folder, "D. its text stays, in no folder");
  // Both made a folder of the same name while apart: one folder.
  use(M); folders.addFolder("Same");
  use(N); folders.addFolder("same");
  await settle(M, 2); await settle(N, 2); await settle(M, 2);
  eq([keepOf(M), keepOf(N)].map((k) => Object.keys(k.fat).filter((x) => x === "same").length), [1, 1], "D. a name made on both devices is one folder");
  use(M); eq(folders.listFolders().filter((f) => f.toLowerCase() === "same").length, 1, "D. on each device");
  use(N); eq(folders.listFolders().filter((f) => f.toLowerCase() === "same").length, 1, "D. and the other");
  // A folder deleted, and a text put in a new one of the same name later: the later wins.
  use(M);
  folders.deleteFolder("Same");
  await settle(M, 2); await settle(N, 3);
  use(N);
  chk(!folders.listFolders().some((f) => f.toLowerCase() === "same"), "D. a deleted folder stays deleted after more syncs");
  // A text filed on one device in a folder the other has never heard of makes it there.
  use(M);
  folders.addFolder("Late");
  folders.setFolder(t2.id, "Late");
  await settle(M, 2); await settle(N, 3);
  use(N);
  chk(folders.listFolders().includes("Late") && ct.getSaved(t2.id).folder === "Late", "D. a text and its new folder arrive together");
  // Signed out: no note.
  const S = browser("signed-out-folders");
  use(S);
  folders.addFolder("Mine"); folders.deleteFolder("Mine");
  eq(S.ls.getItem("tt:sync-keep"), null, "D. signed out, a folder leaves no note for the account");
}

/* ══ E: removal ════════════════════════════════════════════════════ */
console.log("\n## E. Removed texts sync");
{
  const P = browser("rm-a"), Q = browser("rm-b");
  signIn(P); signIn(Q);
  use(P);
  const t = await ct.saveText({ title: "To remove", raw: "Words to be removed.\n\nAnd put back, and removed again." });
  const keepT = await ct.saveText({ title: "Stays", raw: "Always on the list.\n\nNever removed." });
  const id = t.id;
  await settle(P); await settle(Q);
  chk(!!onList(Q, id), "E. both devices have the text");
  // Remove on P.
  use(P);
  const rec = ct.removeSaved(id, Date.now());
  chk(!!rec && !!removedIn(P, id) && !onList(P, id), "E. removed on the first device");
  const kp = readKeep();
  chk(!kp.gone["t:" + id] && kp.own["t:" + id] === ACCT && !!kp.texts[id], "E. the account keeps it: no note of a delete, still its own, its words still counted");
  server.calls.length = 0;
  await settle(P, 2);
  chk(server.texts.has(id) && textDels() === 0, "E. the words stay in the account");
  const sent = (await copyOf(P)).texts.find((x) => x.id === id);
  chk(!!sent && !sent.deleted && sent.removedAt === rec.removedAt, "E. its record says when it was removed");
  chk(sent.at >= rec.removedAt, "E. and is as new as the removal");
  // The other device moves it to Removed texts.
  await settle(Q, 3);
  chk(!onList(Q, id) && !!removedIn(Q, id), "E. the other device moves it to its Removed texts");
  eq(removedIn(Q, id).removedAt, rec.removedAt, "E. with the same time, so its 30 days end together");
  chk(!!(use(Q), await ct.getChapters(id)).length, "E. and still has its words, so it can be put back there");
  chk(ct.removedChars() > 0, "E. a removed text still takes room");
  // Put back on Q: P has it back on its list.
  use(Q);
  const back = ct.restoreSaved(id);
  chk(!!back && !!onList(Q, id) && !removedIn(Q, id), "E. put back on the second device");
  chk(back.at > rec.removedAt, "E. its record is later than the removal");
  await settle(Q, 2); await settle(P, 3);
  chk(!!onList(P, id) && !removedIn(P, id), "E. the first device has it on its list again");
  chk(server.texts.has(id) && textDels() === 0, "E. nothing was deleted in the account");
  // Removed twice and put back from the same device that removed it.
  use(P);
  await tick(); ct.removeSaved(id);
  await settle(P, 2); await settle(Q, 3);
  chk(!!removedIn(Q, id), "E. removed again, the other device follows");
  use(P);
  ct.restoreSaved(id);
  await settle(P, 2); await settle(Q, 3);
  chk(!!onList(Q, id) && !removedIn(Q, id), "E. and follows the put back");
  // Delete for good on Q, from the removed list.
  use(Q);
  await tick(); ct.removeSaved(id);
  await settle(Q, 2); await settle(P, 3);
  chk(!!removedIn(P, id), "E. removed on the second device, the first follows");
  use(P);
  server.calls.length = 0;
  chk(ct.deleteSaved(id) === true, "E. Delete for good, on the first device");
  await settle(P, 2);
  chk(!server.texts.has(id) && textDels() >= 1, "E. takes the words out of the account");
  const kp2 = readKeep();
  chk(!!kp2.gone["t:" + id] && !kp2.gone["t:" + id].left, "E. and leaves the usual record of a delete");
  eq((await copyOf(P)).texts.find((x) => x.id === id).deleted, true, "E. which this device's copy carries");
  await settle(Q, 3);
  chk(!onList(Q, id) && !removedIn(Q, id), "E. the second device has it neither on its list nor removed");
  chk(onList(P, keepT.id) && onList(Q, keepT.id), "E. a text not removed is on both lists throughout");
  // The thirty days.
  use(P);
  const t30 = await ct.saveText({ title: "Old removal", raw: "Removed a month ago.\n\nSo it goes." });
  await settle(P); await settle(Q);
  const day = 24 * 3600 * 1000, now = Date.now();
  use(P);
  ct.removeSaved(t30.id);
  await settle(P, 2); await settle(Q, 3);
  chk(!!removedIn(Q, t30.id), "E. the other device has it removed");
  // Thirty-one days go by: the removal is that old on the second device.
  use(Q);
  { const r = JSON.parse(Q.ls.getItem(KEY_CUSTOM_REMOVED)); for (const x of r) if (x.id === t30.id) x.removedAt = new Date(now - 31 * day).toISOString(); Q.ls.setItem(KEY_CUSTOM_REMOVED, JSON.stringify(r)); }
  eq(ct.purgeRemoved(now), 1, "E. at the end of the 30 days the second device deletes it for good");
  await settle(Q, 2); await settle(P, 3);
  chk(!server.texts.has(t30.id) && !removedIn(P, t30.id) && !onList(P, t30.id), "E. the words leave the account, and the first device has none of it");
  // A removed text counts toward the account while it is kept.
  use(P);
  const t3 = await ct.saveText({ title: "Counted while removed", raw: words(3000) });
  await settle(P, 2);
  const chars = keep.textChars(JSON.parse(await unpack(server.texts.get(t3.id))));
  ct.removeSaved(t3.id);
  await settle(P, 2);
  chk(server.texts.has(t3.id), "E. a removed text is still in the account");
  const m = await manifest();
  chk(m.keep.texts.some((x) => x.id === t3.id && x.chars === chars), "E. and in the manifest's count of characters");
  ct.deleteSaved(t3.id);
  await settle(P, 2);
  chk(!server.texts.has(t3.id), "E. until it is deleted for good");

  // A device that does not know the mark loses nothing.
  console.log("\n## E2. A device on an older page, and a text removed before");
  const R = browser("older-page");
  signIn(R);
  use(P);
  const t4 = await ct.saveText({ title: "Old page keeps", raw: "An older page keeps this.\n\nOn its list." });
  await settle(P); await settle(Q);
  await settle(R);
  chk(!!onList(R, t4.id), "E2. the device has the text");
  use(P);
  await tick(); const r4 = ct.removeSaved(t4.id);
  await settle(P, 2);
  // An older page reads the record as it did before: the fields it does not know are dropped, and it sends the same record back.
  const dropMarks = (r) => { const { removedAt, folder, ...rest } = r; return rest; };
  const copyP = await copyOf(P);
  const recP = copyP.texts.find((x) => x.id === t4.id);
  chk(!!recP.removedAt, "E2. the record on the account carries the mark");
  const echo = { v: 1, lists: [], links: [], progress: [], texts: [dropMarks(recP)] };
  server.copies.set(R.deviceId, { bytes: await pack(JSON.stringify(echo)), updatedAt: `t${++server.n}` });
  await settle(P, 3);
  chk(!!removedIn(P, t4.id) && !onList(P, t4.id), "E2. an older page's echo of the record, without the mark, does not put it back");
  await settle(Q, 3);
  chk(!!removedIn(Q, t4.id), "E2. nor on the other new device");
  // The older page keeps what it has: it never deletes, and does not hear of a removal.
  use(R);
  chk(!!ct.getSaved(t4.id), "E2. the older device still has the text on its list: it loses nothing");
  // An edit on the older page, later, is a change like any other and wins.
  const later = { ...dropMarks(recP), title: "Edited on the old page", at: new Date(Date.now() + 90000).toISOString() };
  server.copies.set(R.deviceId, { bytes: await pack(JSON.stringify({ v: 1, lists: [], links: [], progress: [], texts: [later] })), updatedAt: `t${++server.n}` });
  await settle(P, 3);
  chk(!!onList(P, t4.id) && onList(P, t4.id).title === "Edited on the old page", "E2. a later change from an older page is taken, and the text is on the list again");
  void r4;

  // A text removed before this release: its note is honored, and it is not sent.
  const U = browser("before");
  signIn(U);
  use(U);
  const t5 = await ct.saveText({ title: "Removed before", raw: "Removed under the old rule.\n\nIts words left the account then." });
  const k5 = { v: 1, own: {}, gone: { ["t:" + t5.id]: { a: ACCT, at: "2026-12-10T10:00:00.000Z" } }, texts: {}, away: {}, seen: {}, sent: {}, pull: {}, dirty: 0 };
  U.ls.setItem("tt:sync-keep", JSON.stringify(k5));
  const listU = JSON.parse(U.ls.getItem(KEY_CUSTOM));
  const item = listU.find((x) => x.id === t5.id);
  U.ls.setItem(KEY_CUSTOM, JSON.stringify(listU.filter((x) => x.id !== t5.id)));
  U.ls.setItem(KEY_CUSTOM_REMOVED, JSON.stringify([{ ...item, removedAt: "2026-12-10T10:00:00.000Z", removedFrom: 0 }]));
  server.calls.length = 0;
  await settle(U, 3);
  chk(!server.texts.has(t5.id), "E2. a text removed before is not put in the account by this release");
  chk(!!removedIn(U, t5.id), "E2. and is still removed on its device");
  use(U);
  const put = ct.restoreSaved(t5.id);
  chk(!!put && put.at > "2026-12-10T10:00:00.000Z", "E2. put back, it takes a time after the old note, as it did");
  await settle(U, 3);
  chk(server.texts.has(t5.id), "E2. and the account takes it as it takes a new text");
}

console.log(`\ntexts-account: ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
