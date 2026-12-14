#!/usr/bin/env node
/* Edit, and the account (plans/your-texts.md, release 8).
   Run: npm run text-edit-sync. No browser, no network, no Worker.

   An edit changes the words of a text that an account keeps. The client
   used to decide a text was "the same" from its length in characters
   (sync/keep.js: sent.bytes === bytes), so an edit that kept the length,
   a typo fixed, was never sent, and no other device ever saw it. Now the
   record carries `wordsAt`, the time its words last changed (set by an
   edit, engine/text-edit.js), the account's note of a text keeps the one
   it sent (`w`), and a text whose words were sent at another time is sent
   again. A device that sees another device's later `wordsAt` fetches the
   words, and carries its own place across them (engine/text-carry.js).

   This runs the real engine/custom-text.js, engine/text-edit.js and
   sync/keep.js (its cycle, the account's copies of each device, and the
   words of a text) against an in-memory imitation of the account
   service's routes (workers/api/src/sync/keep.ts) and an in-memory
   IndexedDB (scripts/lib/fake-idb.mjs), with two "browsers" that each
   have their own localStorage and databases. The account service is not
   changed: it is sent the same objects, by the same routes.

     A. An edit that keeps the length is sent, and the account's words
        change; a text not edited is not sent again; a rename sends no
        words.
     B. The other device fetches the new words in its next cycle, its
        record takes the time the words changed, it does not send them
        back, and its own typed marks for the changed paragraph are
        dropped and the others kept.
     C. An edit that changes the length goes the same way, and the other
        device's place is carried across the inserted paragraph.
     D. A text edited on both devices: the later change wins, as a
        rename does.
     E. A text in another account, or on this device only, is not sent.
     F. A write the browser refuses (the words, the place, the list) says
        so and leaves the old text, its place and its record whole.

   Usage: node scripts/check-text-edit-sync.mjs */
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
const ed = await import("../src/assets/js/engine/text-edit.js");
const keep = await import("../src/assets/js/sync/keep.js");
const { readKeep } = await import("../src/assets/js/sync/keep-marks.js");
const { updateActive, getActive } = await import("../src/assets/js/profiles.js");
const { customBookSlug, bookStructureSig } = await import("../src/assets/js/engine/book-structure.js");
const { KEY_CUSTOM } = await import("../src/assets/js/storage.js");

const ACCT = "acct-1";
const browser = (name) => ({ name, deviceId: "dev-" + name, ls: new MemStorage() });
const use = (b) => { globalThis.localStorage = b.ls; idb.use(b.name); };
const signIn = (b, acct = ACCT) => { use(b); b.ls.setItem("tt:session.v1", JSON.stringify({ user: { id: acct } })); };
async function manifest() {
  const texts = [];
  for (const [id, bytes] of server.texts) texts.push({ id, chars: keep.textChars(JSON.parse(await unpack(bytes))) });
  return { keep: { texts, devices: [...server.copies].map(([deviceId, c]) => ({ deviceId, updatedAt: c.updatedAt })), replays: [] } };
}
async function cycle(b) {
  use(b);
  return keep.keepCycle({ account: ACCT, deviceId: b.deviceId, manifest: await manifest(), profiles: () => [], isMine: () => true, failedIds: new Set(), still: () => true });
}
/* A few cycles: a pull needs the copy folded, then the words fetched. */
async function settle(b, n = 3) { for (let i = 0; i < n; i++) await cycle(b); }
const textPuts = () => server.calls.filter((c) => c.startsWith("PUT /sync/texts/")).length;
const wordsOnServer = async (id) => JSON.parse(await unpack(server.texts.get(id)));
const flat = (chapters) => chapters.flatMap((c) => c.paragraphs.map((p) => p.text));
const listed = (b, id) => { use(b); return ct.getSaved(id); };
const chaptersOf = (b, id) => { use(b); return ct.getChapters(id); };
const structureOf = (chapters) => chapters.map((c) => ({ title: c.title, paragraphs: c.paragraphs.map((p, i) => ({ id: `p${i}`, text: p.text })) }));
const typedKeys = (b) => { use(b); return Object.keys((getActive().bookProgress || {})[customBookSlug(ID)] ? getActive().bookProgress[customBookSlug(ID)].typed : {}).sort(); };

const PARAS = [
  "The cat sat on the mat by the door.",
  "A second paragraph, about a bird in a tree.",
  "The cat looked at the bird and the bird looked back.",
  "Then the rain came down on the roof of the shed.",
  "Nobody moved until the rain had stopped for good.",
  "The last paragraph says goodnight to the whole street.",
];
const A = browser("laptop"), B = browser("phone");
let ID = "";

/* The times of the edits, an hour apart and after everything the two
   browsers stamp with the real clock while this runs. With fixed times of
   day this gate passed only until that hour had gone by (the later record
   wins, and the clock's stamps became the later ones). */
const T0 = Date.now() + 3600000;
const T = (h) => new Date(T0 + h * 3600000).toISOString();

console.log("\n## A. An edit that keeps the length is sent");
signIn(A); signIn(B);
{
  use(A);
  const made = await ct.saveText({ title: "The cat", raw: PARAS.join("\n\n") });
  ID = made.id;
  await settle(A);
  chk(server.texts.has(ID), "A. a new text is in the account");
  const before = await wordsOnServer(ID);
  eq(flat(before.chapters), PARAS, "A. with its paragraphs");
  eq(readKeep().texts[ID].w, "", "A. the account's note of it has no time for its words yet (never edited)");
  // The edit: "cat" to "dog" in paragraph 3, the same length.
  const old = await ct.getChapters(ID);
  const next = structureOf(old);
  next[0].paragraphs[2].text = next[0].paragraphs[2].text.replace("cat", "dog");
  const bytesBefore = ct.getSaved(ID).bytes;
  const out = await ed.saveEdit(ID, { title: "The cat", structure: next, now: T(1) });
  chk(out.wordsSame === false, "A. the edit changed the words");
  eq(ct.getSaved(ID).bytes, bytesBefore, "A. and their length is the same as before");
  eq(ct.getSaved(ID).wordsAt, T(1), "A. the record says when the words changed");
  server.calls.length = 0;
  await settle(A);
  eq(textPuts(), 1, "A. the cycle sends the words once, though the length did not change");
  eq(flat((await wordsOnServer(ID)).chapters)[2], "The dog looked at the bird and the bird looked back.", "A. and the account holds the new words");
  eq(readKeep().texts[ID], { a: ACCT, bytes: bytesBefore, w: T(1) }, "A. the note of what was sent has the time of the words");
  server.calls.length = 0;
  await settle(A);
  eq(textPuts(), 0, "A. the same words are not sent again");
  // A rename sends no words.
  ct.renameSaved(ID, "The dog and the cat");
  server.calls.length = 0;
  await settle(A);
  eq(textPuts(), 0, "A. a rename sends no words");
  // A text never edited is sent as before, by its length.
  const other = await ct.saveText({ title: "Other", raw: "Another text, short, to type." });
  server.calls.length = 0;
  await settle(A);
  eq(textPuts(), 1, "A. a new text is sent once");
  server.calls.length = 0;
  await settle(A);
  eq(textPuts(), 0, "A. and not again");
  void other;
}

console.log("\n## B. The other device fetches the new words");
{
  // B joins: it has the text as it was before the edit? It fetches the first copy it sees, so give it that.
  use(B);
  await settle(B);
  const got = listed(B, ID);
  chk(!!got, "B. the other device has the text");
  eq(flat(await chaptersOf(B, ID))[2], "The dog looked at the bird and the bird looked back.", "B. a device that joins late has the edited words");
  eq(got.wordsAt, T(1), "B. and the time the words changed");
}
{
  // Now an edit when B already has the text, the same length again, and B has typed.
  use(B);
  const slug = customBookSlug(ID);
  const chB = await ct.getChapters(ID);
  updateActive((p) => {
    const typed = {};
    for (let i = 0; i < 4; i++) typed[`0:p${i}`] = { wpm: 40, acc: 96, at: `2026-12-12T10:0${i}:00.000Z` };
    p.bookProgress = { ...(p.bookProgress || {}), [slug]: { typed, lastChapter: 0, lastPage: 0, lastParagraphId: "p3", sig: bookStructureSig(chB) } };
    return p;
  });
  eq(typedKeys(B), ["0:p0", "0:p1", "0:p2", "0:p3"], "B. the other device has typed four paragraphs");
  use(A);
  const old = await ct.getChapters(ID);
  const next = structureOf(old);
  next[0].paragraphs[1].text = "A second paragraph, about a fish in a tree.";   // "bird" to "fish": 4 characters either way
  const sameLen = next[0].paragraphs[1].text.length === old[0].paragraphs[1].text.length;
  chk(sameLen, "B. the second edit keeps the length too");
  await ed.saveEdit(ID, { title: ct.getSaved(ID).title, structure: next, now: T(2) });
  server.calls.length = 0;
  await settle(A);
  eq(textPuts(), 1, "B. device A sends the words of the second edit");
  server.calls.length = 0;
  await settle(B, 4);
  eq(textPuts(), 0, "B. the other device does not send them back");
  eq(flat(await chaptersOf(B, ID))[1], "A second paragraph, about a fish in a tree.", "B. it fetched the new words in its next cycle");
  eq(listed(B, ID).wordsAt, T(2), "B. and its record has the time they changed");
  eq(typedKeys(B), ["0:p0", "0:p2", "0:p3"], "B. its typed mark of the changed paragraph is dropped, the others kept");
  use(B);
  eq(getActive().bookProgress[customBookSlug(ID)].sig, bookStructureSig(await ct.getChapters(ID)), "B. and its place is written for the new words, so the reader accepts it");
  await settle(A);
  eq(flat(await chaptersOf(A, ID)), flat(await chaptersOf(B, ID)), "B. both devices hold the same words");
}

console.log("\n## C. An edit that changes the length");
{
  use(A);
  const old = await ct.getChapters(ID);
  const next = structureOf(old);
  next[0].paragraphs.splice(1, 0, { id: "x", text: "A new paragraph, put in after the first one, on the laptop." });
  next[0].paragraphs.forEach((p, i) => { p.id = `p${i}`; });
  await ed.saveEdit(ID, { title: ct.getSaved(ID).title, structure: next, now: T(3) });
  server.calls.length = 0;
  await settle(A);
  eq(textPuts(), 1, "C. the words are sent");
  await settle(B, 4);
  eq(flat(await chaptersOf(B, ID)).length, 7, "C. the other device has the seven paragraphs");
  eq(listed(B, ID).segCount, 7, "C. its record counts them");
  eq(typedKeys(B), ["0:p0", "0:p3", "0:p4"], "C. its marks moved down by one for the paragraph put in before them");
  use(B);
  const place = (await import("../src/assets/js/engine/resume-spot.js")).bookPlace(getActive(), customBookSlug(ID), bookStructureSig(await ct.getChapters(ID)));
  eq([place && place.kind, place && place.para], ["after", 4], "C. and its place is after the last paragraph it typed, now the fifth");
}

console.log("\n## D. Edited on both devices");
{
  use(A);
  const a0 = structureOf(await ct.getChapters(ID));
  a0[0].paragraphs[0].text = "The cat sat on the mat by the window.";
  await ed.saveEdit(ID, { title: ct.getSaved(ID).title, structure: a0, now: T(4) });
  use(B);
  const b0 = structureOf(await ct.getChapters(ID));
  b0[0].paragraphs[0].text = "The cat sat on the mat by the stove.";
  await ed.saveEdit(ID, { title: ct.getSaved(ID).title, structure: b0, now: T(5) });
  await settle(B, 2);
  await settle(A, 3);
  await settle(B, 3);
  eq([flat(await chaptersOf(A, ID))[0], flat(await chaptersOf(B, ID))[0]], ["The cat sat on the mat by the stove.", "The cat sat on the mat by the stove."], "D. the later edit is the one both devices end with");
}

console.log("\n## E. Not sent");
{
  const C = browser("tablet");
  signIn(C, "acct-2");
  use(C);
  const made = await ct.saveText({ title: "Theirs", raw: "A text in another account.\n\nWith two paragraphs." });
  C.ls.setItem("tt:sync-keep", JSON.stringify({ v: 1, own: { ["t:" + made.id]: "acct-9" } }));
  const old = structureOf(await ct.getChapters(made.id));
  old[0].paragraphs[0].text = "A text in another account, edited.";
  await ed.saveEdit(made.id, { title: "Theirs", structure: old });
  server.calls.length = 0;
  await keep.keepCycle({ account: "acct-2", deviceId: C.deviceId, manifest: await manifest(), profiles: () => [], isMine: () => true, failedIds: new Set(), still: () => true });
  eq(textPuts(), 0, "E. an edited text that belongs to another account is not sent");
  const D = browser("signed-out");
  use(D);
  const made2 = await ct.saveText({ title: "Mine", raw: "Only here.\n\nOn this device." });
  const st = structureOf(await ct.getChapters(made2.id));
  st[0].paragraphs[0].text = "Only here, edited.";
  const out = await ed.saveEdit(made2.id, { title: "Mine", structure: st });
  chk(out.wordsSame === false && readKeepEmpty(D), "E. signed out, an edit writes no note for the account");
}
function readKeepEmpty(b) { return b.ls.getItem("tt:sync-keep") === null; }

console.log("\n## F. A refused write");
{
  const F = browser("fail");
  use(F);
  const made = await ct.saveText({ title: "Whole", raw: PARAS.join("\n\n") });
  const id = made.id;
  const slug = customBookSlug(id);
  const old = await ct.getChapters(id);
  updateActive((p) => {
    const typed = {};
    for (let i = 0; i < 3; i++) typed[`0:p${i}`] = { wpm: 40, acc: 96, at: `2026-12-12T10:0${i}:00.000Z` };
    p.bookProgress = { ...(p.bookProgress || {}), [slug]: { typed, lastChapter: 0, lastPage: 0, lastParagraphId: "p2", sig: bookStructureSig(old) } };
    return p;
  });
  const next = structureOf(old);
  next[0].paragraphs[1].text = "A second paragraph, about a fish in a tree, and more.";
  const rec0 = JSON.stringify(ct.getSaved(id));
  const place0 = JSON.stringify(getActive().bookProgress[slug]);
  const whole = async (why) => {
    eq(JSON.stringify(await ct.getChapters(id)), JSON.stringify(old), `F. ${why}: the old words are whole`);
    eq(JSON.stringify(ct.getSaved(id)), rec0, `F. ${why}: the record is as it was`);
    eq(JSON.stringify(getActive().bookProgress[slug]), place0, `F. ${why}: the place is as it was`);
  };
  const says = async (why, re) => {
    let msg = "";
    try { await ed.saveEdit(id, { title: "Whole", structure: next }); } catch (e) { msg = e.message; }
    chk(re.test(msg) && /Nothing was changed\./.test(msg), `F. ${why}: the sentence says what was not kept and that nothing changed`, msg);
  };
  // The database turns the words down.
  let n = 0;
  idb.refuse = (store) => store === "docs" && n++ === 0;
  await says("the database refuses the words", /The new text was not kept\./);
  idb.refuse = null;
  await whole("the database refuses the words");
  // The profile turns the place down.
  F.ls.refuse = (k) => k === "tt:profiles";
  await says("the browser refuses the place", /Your place in the text was not kept\./);
  F.ls.refuse = null;
  await whole("the browser refuses the place");
  // The list turns the record down: the words and the place are put back.
  F.ls.refuse = (k) => k === KEY_CUSTOM;
  await says("the browser refuses the list", /The change to the text was not kept\./);
  F.ls.refuse = null;
  await whole("the browser refuses the list");
  // And it saves once the browser lets it.
  const ok = await ed.saveEdit(id, { title: "Whole", structure: next });
  chk(ok.wordsSame === false && flat(await ct.getChapters(id))[1].endsWith("and more."), "F. and when the browser lets it, the edit is saved");
  // No room: nothing else is deleted.
  const other = await ct.saveText({ title: "Other", raw: "Short words to keep." });
  const list = JSON.parse(F.ls.getItem(KEY_CUSTOM));
  list.find((x) => x.id === other.id).bytes = 59999990;
  F.ls.setItem(KEY_CUSTOM, JSON.stringify(list));
  const grow = structureOf(await ct.getChapters(id));
  grow[0].paragraphs.push({ id: "p9", text: "A long new paragraph, and a long one it is. ".repeat(10) });
  let msg = "";
  try { await ed.saveEdit(id, { title: "Whole", structure: grow }); } catch (e) { msg = e.message; }
  chk(/There is no room in this browser for the text as long as it is now\./.test(msg) && /Nothing was changed\./.test(msg), "F. a text that would not fit is refused in a sentence", msg);
  eq(ct.listSaved().map((x) => x.id).sort(), [id, other.id].sort(), "F. and no other text is deleted");
  // A copy: the room.
  let dmsg = "";
  try { await ed.duplicateText(id); } catch (e) { dmsg = e.message; }
  chk(/There is no room in this browser for a copy\./.test(dmsg), "F. a copy that would not fit is refused in a sentence", dmsg);
  eq(ct.listSaved().length, 2, "F. and nothing was made");
}

console.log("\n## G. The kind of a text travels (release 10)");
{
  const P = browser("kind-a"), Q = browser("kind-b");
  signIn(P, "acct-3"); signIn(Q, "acct-3");
  const cycleAs = async (b) => { use(b); return keep.keepCycle({ account: "acct-3", deviceId: b.deviceId, manifest: await manifest(), profiles: () => [], isMine: () => true, failedIds: new Set(), still: () => true }); };
  const settleAs = async (b, n = 4) => { for (let i = 0; i < n; i++) await cycleAs(b); };
  use(P);
  const made = await ct.saveText({ title: "Sample code", raw: "function add(a, b) {\n  const c = a + b;\n  return c;\n}", kind: "code" });
  const id = made.id;
  eq(ct.getSaved(id).kind, "code", "G. a text saved as code says so on its record");
  eq((await ct.getChapters(id)).map((c) => c.paragraphs.map((x) => x.text)), [["function add(a, b) {\n  const c = a + b;\n  return c;\n}"]], "G. and keeps its lines and their indentation");
  await settleAs(P);
  await settleAs(Q);
  eq((listed(Q, id) || {}).kind, "code", "G. another device has the text as code");
  eq(flat(await chaptersOf(Q, id)), flat(await chaptersOf(P, id)), "G. with the same lines and the same indentation");
  // A change of kind alone reaches the other device.
  use(P);
  const st = structureOf(await ct.getChapters(id));
  await ed.saveEdit(id, { title: "Sample code", structure: st, kind: "verse", now: T(8) });
  eq(ct.getSaved(id).kind, "verse", "G. a change of kind is saved on the record");
  await settleAs(P);
  await settleAs(Q);
  eq((listed(Q, id) || {}).kind, "verse", "G. and the other device has it as verse");
  // Back to prose: the field is dropped, not stored as "prose".
  use(P);
  const st2 = structureOf(await ct.getChapters(id));
  await ed.saveEdit(id, { title: "Sample code", structure: st2, kind: "prose", now: T(9) });
  chk(!("kind" in ct.getSaved(id)), "G. prose is kept as nothing");
  await settleAs(P);
  await settleAs(Q);
  chk(!("kind" in (listed(Q, id) || { kind: 1 })), "G. and the other device has no kind either");
  // The field is one of those the account keeps.
  const src = (await import("node:fs")).readFileSync(new URL("../src/assets/js/sync/keep.js", import.meta.url), "utf8");
  chk(/const TEXT_FIELDS = \[[^\]]*"kind"[^\]]*\]/.test(src), "G. kind is in TEXT_FIELDS");
}

console.log(`\ntext-edit-sync: ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
