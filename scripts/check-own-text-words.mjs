/* The words of a person's own texts never reach a sync blob, by any road.
   Run: npm run own-text-words. node:test, no browser, no network.

   session-recorder.js marks a word missed in a text of one's own (c:1),
   and sync/merge.js toBlob leaves marked words out of the upload. The
   merge laws in check-sync-merge.mjs test the second half with a mark set
   by hand. This file tests the first half: the real recordSession, fed
   the link record practice-boot builds for each way a person can be
   typing their own text, and then the real toBlob.

   It exists because the first version decided "own text" by looking for
   a custom-text id, which the chapter reader (?book=custom:<id>) and a
   bare ?mode=custom do not carry. A review found those words in the
   blob, and a "missed words" drill then took the mark off words drawn
   from this very list. */
import { test } from "node:test";
import assert from "node:assert/strict";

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

const { recordSession } = await import("../src/assets/js/engine/session-recorder.js");
const { toBlob } = await import("../src/assets/js/sync/merge.js");
const { getActive, getProfiles } = await import("../src/assets/js/profiles.js");
/* share/result-link.js isOwnText, which practice-boot passes as link.own.
   That module imports a file the build generates, so the two lines are
   restated here; check-analytics-privacy covers the module itself. */
const { isCustomBookSlug } = await import("../src/assets/js/engine/book-structure.js");
const isOwnText = (s) => isCustomBookSlug(s.bookSlug) || s.mode === "custom";

const PRIVATE = "the quarterly layoffs memorandum names okonkwo";
const PUBLIC = "a quick brown fox jumps over the lazy dog";

function run(target, wrongWords, link) {
  const erroredCursors = [];
  for (const w of wrongWords) { const i = target.indexOf(w); if (i >= 0) erroredCursors.push(i + 1); }
  recordSession({
    mode: link.mode, duration: null, wpm: 50, raw: 52, accuracy: 95, consistency: 80, ms: 20000,
    chars: target.length, correctChars: target.length - 3, errors: 3, lang: link.language || "en-1k", layout: "qwerty",
    target, erroredCursors, endCursor: target.length, targetLen: target.length,
  }, null, link);
}
/* The link fields practice-boot's linkRecordFor() builds, from a URL. */
function linkFor(url) {
  const q = new URL(url, "https://x").searchParams;
  const state = { mode: q.get("mode") || "time", language: q.get("lang") || "en-1k", customId: q.get("custom") || null, bookSlug: q.get("book") || null };
  if (state.bookSlug) state.mode = "book";
  return { mode: state.mode, language: state.language, bookSlug: state.bookSlug, customId: state.customId, own: isOwnText(state) };
}
const uploaded = () => Object.keys(toBlob(getActive(), "device-aaaaaaaa", "2026-10-08T00:00:00.000Z").missedWords);

getProfiles();

test("every road into one's own text keeps its words off the blob", () => {
  for (const [url, words] of [
    ["/practice/?mode=custom&custom=c_ab12cd&seg=0", ["layoffs"]],
    ["/practice/?book=custom%3Ac_ab12cd&ch=0&page=0", ["quarterly"]],
    ["/practice/?mode=custom", ["names"]],
  ]) {
    run(PRIVATE, words, linkFor(url));
    for (const w of words) assert.equal(uploaded().includes(w), false, `${url}: "${w}" must not be uploaded`);
    for (const w of words) assert.equal(getActive().missedWords[w].c, 1, `${url}: "${w}" is marked`);
  }
});

test("the recorder decides by itself when a caller passes no 'own'", () => {
  const link = linkFor("/practice/?book=custom%3Ac_zz99&ch=1&page=0");
  delete link.own;
  run(PRIVATE, ["okonkwo"], link);
  assert.equal(uploaded().includes("okonkwo"), false);
});

test("a missed-words drill does not take the mark off a private word", () => {
  run(PRIVATE, ["memorandum"], linkFor("/practice/?mode=custom&custom=c_ab12cd"));
  assert.equal(getActive().missedWords.memorandum.c, 1);
  run("memorandum quarterly", ["memorandum"], linkFor("/practice/?mode=words&words=25&lang=missed"));
  assert.equal(getActive().missedWords.memorandum.c, 1, "still marked");
  assert.equal(getActive().missedWords.memorandum.n, 2, "and counted");
  assert.equal(uploaded().includes("memorandum"), false);
});

test("a public text's misses are uploaded, and a public miss of a private word makes it public", () => {
  run(PUBLIC, ["quick"], linkFor("/practice/?mode=time&lang=en-1k"));
  assert.equal(uploaded().includes("quick"), true);
  run(PUBLIC + " names", ["names"], linkFor("/practice/?mode=time&lang=en-1k"));
  assert.equal(getActive().missedWords.names.c, undefined);
  assert.equal(uploaded().includes("names"), true);
});
