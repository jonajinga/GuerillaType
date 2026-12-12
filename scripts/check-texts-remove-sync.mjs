#!/usr/bin/env node
/* Remove and put back, and the account (plans/your-texts.md, release 6).
   Run: npm run texts-remove-sync. No browser, no network, no Worker.

   Removing a text does what deleting it does for an account (noteGone):
   the account lets go of its words, and the account's other devices
   delete theirs. Putting it back must make the account take it again as
   it takes a new text, and the earlier note that it was deleted must not
   delete it here on the next sync. This runs the real engine/custom-text.js
   and sync/keep.js (its cycle, the account's copies of each device, and
   the words of a text) against an in-memory imitation of the account
   service's routes (workers/api/src/sync/keep.ts), with two "browsers"
   that each have their own localStorage.

   There is no IndexedDB in node, so each text keeps its words inline in
   its record (the fallback shape), which keep.js sends as it sends any
   text; a text another device puts in the account is fetched into a
   database in a browser, so what is checked of the other device here is
   what the cycle writes down before the fetch (a record to pull, and the
   note of the delete gone).

     A. Signed out: Remove, then Put back, restores the record exactly
        as it was, at its place on the list; Remove twice does nothing;
        a refused write changes nothing; the sample is dismissed while
        removed and not after.
     B. Signed in: a text in the account, removed and put back before any
        sync: the account never loses its words, the text is on the list,
        no record of a delete is sent, and nothing is deleted here.
     C. Removed, synced, put back, synced: the words stay in the account,
        the record says when it was removed, the other device moves the
        text to its Removed texts and brings it back, and a third device's
        old copy that still says "deleted" does not delete the text here.
     D. Another device that heard of the removal sees the text come back
        on its list.
     E. Delete for good, from the removed list, takes the words out of the
        account and leaves the usual note of a delete.
     F. A text in a folder (release 7): its folder travels with its record
        (release 11), it keeps its folder after a fold, and remove, put
        back and a deleted folder behave.

   Usage: node scripts/check-texts-remove-sync.mjs */
import { registerHooks } from "node:module";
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

/* ---------------- browser globals ---------------- */
class MemStorage {
  constructor() { this.m = new Map(); this.refuse = false; }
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

/* ---------------- the account service's routes, in memory ---------------- */
const { pack, unpack } = await import("../src/assets/js/sync/bytes.js");
const server = { copies: new Map(), texts: new Map(), n: 0, calls: [] };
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
    if (method === "PUT") { server.texts.set(parts[2], new Uint8Array(init.body)); return json({ ok: true }); }
    if (method === "DELETE") { server.texts.delete(parts[2]); return json({ ok: true }); }
    if (method === "GET") { const b = server.texts.get(parts[2]); return b ? new Response(b.slice()) : json({ error: "not_found" }, 404); }
  }
  return json({ error: "not_found" }, 404);
};

const ct = await import("../src/assets/js/engine/custom-text.js");
const keep = await import("../src/assets/js/sync/keep.js");
const marks = await import("../src/assets/js/sync/keep-marks.js");
const { KEY_CUSTOM, KEY_CUSTOM_REMOVED, KEY_CUSTOM_SAMPLE } = await import("../src/assets/js/storage.js");

/* ---------------- browsers ---------------- */
const ACCT = "acct-1";
const browser = (name, deviceId) => ({ name, deviceId, ls: new MemStorage() });
const use = (b) => { globalThis.localStorage = b.ls; };
const signIn = (b) => { use(b); b.ls.setItem("tt:session.v1", JSON.stringify({ user: { id: ACCT } })); };
const lget = (b, k) => { const v = b.ls.getItem(k); return v === null ? null : JSON.parse(v); };

/* The manifest the service would give this device: the devices with a
   copy and the words it holds. */
async function manifest() {
  const texts = [];
  for (const [id, bytes] of server.texts) texts.push({ id, chars: keep.textChars(JSON.parse(await unpack(bytes))) });
  return { keep: { texts, devices: [...server.copies].map(([deviceId, c]) => ({ deviceId, updatedAt: c.updatedAt })), replays: [] } };
}
async function cycle(b) {
  use(b);
  const out = await keep.keepCycle({ account: ACCT, deviceId: b.deviceId, manifest: await manifest(), profiles: () => [], isMine: () => true, failedIds: new Set(), still: () => true });
  return out;
}
const copyOf = async (deviceId) => JSON.parse(await unpack(server.copies.get(deviceId).bytes));

/* A text with its words inline, as a browser with no database keeps one. */
let seq = 0;
const makeText = (id, title, extra = {}) => ({ id, title, createdAt: `2026-12-0${(++seq % 9) + 1}T10:00:00.000Z`, bytes: 40, segCount: 2, segments: ["First part of it.", "Second part of it."], lastSeg: 0, meta: null, words: 8, ...extra });
const listOf = (b) => { use(b); return ct.listSaved(); };
const ids = (b) => listOf(b).map((x) => x.id);
const removedIds = (b) => { use(b); return ct.listRemoved().map((x) => x.id); };

/* ══ A: signed out ═════════════════════════════════════════════════ */
console.log("\n## A. Signed out: Remove and Put back");
{
  const b = browser("solo", "dev-solo");
  use(b);
  const t1 = makeText("c_aaaaaaaa", "First", { forLesson: true, typedAt: "2026-12-10T09:00:00.000Z" });
  const t2 = makeText("c_bbbbbbbb", "Second", { play: { mode: "repeat", limit: { kind: "words", n: 20 }, filter: "" } });
  const t3 = makeText("c_cccccccc", "Third");
  b.ls.setItem(KEY_CUSTOM, JSON.stringify([t1, t2, t3]));
  const before = JSON.stringify(listOf(b));
  const rec = ct.removeSaved(t2.id, Date.parse("2026-12-12T10:00:00.000Z"));
  chk(!!rec && rec.removedAt === "2026-12-12T10:00:00.000Z" && rec.removedFrom === 1, "Remove returns the record with when and its place on the list");
  eq(ids(b), [t1.id, t3.id], "the text leaves the list at once");
  eq(removedIds(b), [t2.id], "and is on the removed list");
  chk(ct.getSaved(t2.id) === null, "getSaved no longer finds it, so the lessons, Where you left off and Export all leave it out");
  chk(ct.removeSaved(t2.id) === null, "removing it again does nothing");
  const back = ct.restoreSaved(t2.id);
  chk(!!back && JSON.stringify(listOf(b)) === before, "Put back restores the list exactly as it was, in the same place");
  chk(b.ls.getItem(KEY_CUSTOM_REMOVED) === null, "the removed list is gone when it is empty");
  chk(ct.restoreSaved(t2.id) === null, "putting back a text that is not removed does nothing");

  // The first, to check the place at the ends.
  ct.removeSaved(t1.id);
  ct.removeSaved(t3.id);
  eq(removedIds(b), [t3.id, t1.id], "the newest removal is first");
  ct.restoreSaved(t3.id);
  ct.restoreSaved(t1.id);
  eq(ids(b), [t1.id, t2.id, t3.id], "two put back go to the places they had, whatever the order");

  // A refused write changes nothing.
  const list0 = b.ls.getItem(KEY_CUSTOM);
  b.ls.refuse = (k) => k === KEY_CUSTOM_REMOVED;
  chk(ct.removeSaved(t2.id) === false, "Remove says false when the browser refuses the removed list");
  b.ls.refuse = null;
  chk(b.ls.getItem(KEY_CUSTOM) === list0 && b.ls.getItem(KEY_CUSTOM_REMOVED) === null, "and the list and the removed list are as they were");
  b.ls.refuse = (k) => k === KEY_CUSTOM;
  chk(ct.removeSaved(t2.id) === false, "Remove says false when the browser refuses the list");
  b.ls.refuse = null;
  chk(b.ls.getItem(KEY_CUSTOM) === list0 && b.ls.getItem(KEY_CUSTOM_REMOVED) === null, "and the removed list is put back as it was");
  ct.removeSaved(t2.id);
  ct.removeSaved(t1.id);
  const rem0 = b.ls.getItem(KEY_CUSTOM_REMOVED), list1 = b.ls.getItem(KEY_CUSTOM);
  b.ls.refuse = (k) => k === KEY_CUSTOM;
  chk(ct.restoreSaved(t2.id) === false, "Put back says false when the browser refuses the list");
  b.ls.refuse = (k) => k === KEY_CUSTOM_REMOVED;
  chk(ct.restoreSaved(t2.id) === false, "Put back says false when the browser refuses the removed list");
  b.ls.refuse = null;
  chk(b.ls.getItem(KEY_CUSTOM) === list1 && b.ls.getItem(KEY_CUSTOM_REMOVED) === rem0, "and nothing is half done: the text is still removed, once");
  ct.restoreSaved(t1.id);
  ct.restoreSaved(t2.id);

  // Room counts the removed texts.
  ct.removeSaved(t3.id);
  eq(ct.removedChars(), 40, "a removed text still counts toward the total");
  chk(/Removed texts still take room/.test(ct.removedRoomNote()), "and the room message says so");
  ct.restoreSaved(t3.id);
  eq(ct.removedRoomNote(), "", "with none removed, the room message adds nothing");

  // The sample.
  const s = makeText("c_sample01", "Sample", { sample: true, sampleVersion: "3" });
  b.ls.setItem(KEY_CUSTOM, JSON.stringify([s]));
  ct.removeSaved(s.id);
  eq(lget(b, KEY_CUSTOM_SAMPLE), "dismissed", "removing the sample marks it dismissed at once");
  ct.restoreSaved(s.id);
  chk(lget(b, KEY_CUSTOM_SAMPLE) === null && ct.getSaved(s.id) && ct.getSaved(s.id).sample === true, "putting the sample back clears that, so it is not deleted again on the next visit");
}

/* ══ B: signed in, removed and put back before any sync ════════════ */
console.log("\n## B. Signed in: removed and put back before a sync");
const A = browser("laptop", "dev-aaaa");
signIn(A);
const T = makeText("c_account1", "In the account");
const T2 = makeText("c_account2", "Stays put");
{
  use(A);
  A.ls.setItem(KEY_CUSTOM, JSON.stringify([T, T2]));
  await cycle(A);
  chk(server.texts.has(T.id) && server.texts.has(T2.id), "both texts are in the account after a sync");
  eq(Object.keys(lget(A, "tt:sync-keep").texts).sort(), [T.id, T2.id], "and this device knows they are");

  ct.removeSaved(T.id);
  const kept = lget(A, "tt:sync-keep");
  chk(!kept.gone["t:" + T.id] && kept.own["t:" + T.id] === ACCT && !!kept.texts[T.id], "Remove leaves the text in the account: no note of a delete, still its own");
  const removedRec = ct.listRemoved().find((x) => x.id === T.id);
  chk(!!removedRec && removedRec.at >= removedRec.removedAt, "its record is as new as the removal");
  const back = ct.restoreSaved(T.id);
  chk(!!back && back.at > removedRec.at, "Put back gives the record a time after the removal");
  chk(ids(A).includes(T.id), "the text is on the list");
  await cycle(A);
  chk(server.texts.has(T.id), "after the next sync the account has its words");
  const k2 = lget(A, "tt:sync-keep");
  chk(!k2.gone["t:" + T.id] && k2.own["t:" + T.id] === ACCT && !!k2.texts[T.id], "there is no note, and the account has it as its own");
  chk(ids(A).includes(T.id) && ids(A).includes(T2.id), "nothing was deleted here");
  const view = await copyOf(A.deviceId);
  const rec = view.texts.find((x) => x.id === T.id);
  chk(!!rec && !rec.deleted && rec.at === back.at, "this device's copy lists the text, not as deleted, with the later time");
}

/* ══ C: removed, synced, put back, synced ══════════════════════════ */
console.log("\n## C. Removed, synced, put back, synced");
const B = browser("phone", "dev-bbbb");
const C = browser("old", "dev-cccc");
{
  use(A);
  const T3 = makeText("c_account3", "Goes and comes back");
  A.ls.setItem(KEY_CUSTOM, JSON.stringify([T3, ...ct.listSaved()]));
  await cycle(A);
  chk(server.texts.has(T3.id), "the third text is in the account");

  // The phone has it too, as if it had fetched it: its own, and its words known to the account.
  signIn(B);
  use(B);
  B.ls.setItem(KEY_CUSTOM, JSON.stringify([T3]));
  const kb = { v: 1, own: { ["t:" + T3.id]: ACCT }, gone: {}, texts: { [T3.id]: { a: ACCT, bytes: T3.bytes } }, away: {}, seen: {}, sent: {}, pull: {}, dirty: 0 };
  B.ls.setItem("tt:sync-keep", JSON.stringify(kb));
  await cycle(B);
  chk(ids(B).includes(T3.id), "the phone still has it after its first look");

  // A removes it and syncs.
  use(A);
  ct.removeSaved(T3.id);
  await cycle(A);
  chk(server.texts.has(T3.id), "removing and syncing leaves the words in the account");
  const sent = await copyOf(A.deviceId);
  chk(sent.texts.some((x) => x.id === T3.id && !x.deleted && !!x.removedAt), "and this device's copy carries the record, marked removed");

  // The phone hears of it and moves its copy to Removed texts.
  await cycle(B);
  chk(!ids(B).includes(T3.id) && removedIds(B).includes(T3.id), "the phone moves its copy to Removed texts");
  chk(!lget(B, "tt:sync-keep").gone["t:" + T3.id], "and keeps no note that it was deleted");
  await cycle(B);

  // A third device that heard of a delete long ago, and has not looked since.
  server.copies.set(C.deviceId, { bytes: await pack(JSON.stringify({ v: 1, lists: [], links: [], progress: [], texts: [{ id: T3.id, at: "2026-12-01T00:00:00.000Z", deleted: true }] })), updatedAt: `t${++server.n}` });

  // A puts it back and syncs: twice, so that every copy on the server is read again.
  use(A);
  const back = ct.restoreSaved(T3.id);
  await cycle(A);
  chk(server.texts.has(T3.id), "putting back and syncing leaves the words in the account");
  chk(ids(A).includes(T3.id), "and the text is on the list");
  const k = lget(A, "tt:sync-keep");
  chk(k.own["t:" + T3.id] === ACCT && !k.gone["t:" + T3.id], "as the account's own, with no note of a delete");
  await cycle(A);
  chk(ids(A).includes(T3.id) && server.texts.has(T3.id), "a second sync, reading the other devices' copies too, deletes nothing here");
  const mine = await copyOf(A.deviceId);
  const r = mine.texts.find((x) => x.id === T3.id);
  chk(!!r && !r.deleted && r.at === back.at, "this device's copy lists it with the time it was put back");
  // Read every other copy again, from nothing seen.
  const s = lget(A, "tt:sync-keep"); s.seen = {}; A.ls.setItem("tt:sync-keep", JSON.stringify(s));
  await cycle(A);
  chk(ids(A).includes(T3.id) && server.texts.has(T3.id), "the phone's copy and the old device's copy, which still say it was deleted, do not delete it");

  // D. The phone sees it come back.
  console.log("\n## D. Another device that heard of the removal");
  await cycle(B);
  const kbb = lget(B, "tt:sync-keep");
  chk(ids(B).includes(T3.id) && !removedIds(B).includes(T3.id), "the phone has the text on its list again");
  chk(!kbb.gone["t:" + T3.id], "with no note of a delete");
  chk(server.texts.has(T3.id), "and the account still has the words");
}

/* ══ E: delete for good ════════════════════════════════════════════ */
console.log("\n## E. Delete for good, from the removed list");
{
  use(A);
  ct.removeSaved(T2.id);
  const callsBefore = server.calls.length;
  chk(ct.deleteSaved(T2.id) === true, "Delete for good works on a removed text");
  eq(removedIds(A), [], "it leaves the removed list");
  chk(!ids(A).includes(T2.id), "and is not on the list");
  const k = lget(A, "tt:sync-keep");
  chk(!k.own["t:" + T2.id] && !(k.texts && k.texts[T2.id]) && !!k.gone["t:" + T2.id], "the account does not own it, and there is the note of a delete");
  await cycle(A);
  chk(!server.texts.has(T2.id), "its words are not in the account");
  chk(server.calls.length >= callsBefore, "the sync ran");
  // Thirty days.
  const t4 = makeText("c_old00001", "Old");
  const t5 = makeText("c_new00001", "Recent");
  A.ls.setItem(KEY_CUSTOM, JSON.stringify([t4, t5]));
  const day = 24 * 3600 * 1000, now = Date.parse("2027-01-20T12:00:00.000Z");
  ct.removeSaved(t4.id, now - 31 * day);
  ct.removeSaved(t5.id, now - 29 * day);
  eq(ct.purgeRemoved(now), 1, "purge deletes one text, removed 31 days ago");
  eq(removedIds(A), [t5.id], "and keeps the one removed 29 days ago");
}

/* ══ F: a text with a folder (release 7) ═══════════════════════════ */
console.log("\n## F. A text with a folder syncs as before, and keeps its folder here");
{
  const folders = await import("../src/assets/js/engine/text-folders.js");
  use(A);
  const TF = makeText("c_folder01", "In a folder");
  A.ls.setItem(KEY_CUSTOM, JSON.stringify([TF, ...ct.listSaved()]));
  folders.addFolder("Poems");
  const set = folders.setFolder(TF.id, "Poems");
  chk(set && set.folder === "Poems" && "at" in set, "a text is put in a folder, and its record's time is set, so the account takes the change");
  chk(lget(A, "tt:custom-folders").join() === "Poems", "the folders are a list of names, on this device");
  await cycle(A);
  chk(server.texts.has(TF.id), "the text syncs as before: its words are in the account");
  const sent = (await copyOf(A.deviceId)).texts.find((x) => x.id === TF.id);
  chk(!!sent && sent.folder === "Poems", "the account's copy lists the text with its folder");
  chk(!JSON.stringify([...server.texts.keys()]).includes("Poems") && !server.calls.some((c) => c.includes("Poems")), "and no address names the folder");
  eq(lget(A, KEY_CUSTOM).find((x) => x.id === TF.id).folder, "Poems", "the text still has its folder after the sync");
  // Another device changes the title later: this device folds that record in.
  const later = { ...sent, title: "Renamed elsewhere", at: "2027-02-01T00:00:00.000Z" };
  server.copies.set("dev-dddd", { bytes: await pack(JSON.stringify({ v: 1, lists: [], links: [], progress: [], texts: [later] })), updatedAt: `t${++server.n}` });
  const s0 = lget(A, "tt:sync-keep"); s0.seen = {}; A.ls.setItem("tt:sync-keep", JSON.stringify(s0));
  await cycle(A);
  const folded = lget(A, KEY_CUSTOM).find((x) => x.id === TF.id);
  chk(folded.title === "Renamed elsewhere" && folded.at === "2027-02-01T00:00:00.000Z", "a change from another device is folded in");
  eq(folded.folder, "Poems", "and the text keeps its folder locally after the fold");
  // Remove and put back keep it, and the account takes it as before.
  ct.removeSaved(TF.id);
  eq(lget(A, KEY_CUSTOM_REMOVED).find((x) => x.id === TF.id).folder, "Poems", "a removed text keeps its folder");
  const back = ct.restoreSaved(TF.id);
  chk(!!back && back.folder === "Poems", "put back, it is in its folder");
  folders.deleteFolder("Poems");
  eq(lget(A, KEY_CUSTOM).find((x) => x.id === TF.id).folder, undefined, "deleting the folder takes the text out of it and keeps the text");
  chk(ids(A).includes(TF.id), "the text is still on the list");
  folders.addFolder("Verse"); folders.setFolder(TF.id, "Verse");
  ct.removeSaved(TF.id);
  folders.deleteFolder("Verse");
  const again = ct.restoreSaved(TF.id);
  chk(!!again && !("folder" in again), "a text put back after its folder was deleted returns to none");
  // A refused write changes nothing.
  folders.addFolder("A"); folders.addFolder("B"); folders.setFolder(TF.id, "A");
  const keep0 = [A.ls.getItem(KEY_CUSTOM), A.ls.getItem("tt:custom-folders")];
  A.ls.refuse = (k) => k === "tt:custom-folders";
  chk(folders.renameFolder("A", "C") === false && folders.deleteFolder("A") === false && folders.addFolder("D") === false, "a folder write the browser refuses says false");
  A.ls.refuse = null;
  chk(A.ls.getItem(KEY_CUSTOM) === keep0[0] && A.ls.getItem("tt:custom-folders") === keep0[1], "and nothing is half done: the texts and the folders are as they were");
  chk(folders.renameFolder("A", "b") === "exists", "a name another folder has (ignoring case) is refused");
  eq(folders.renameFolder("A", "  Shelf  one "), "Shelf one", "a rename trims and collapses spaces");
  eq(lget(A, KEY_CUSTOM).find((x) => x.id === TF.id).folder, "Shelf one", "and the texts in it follow");
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
