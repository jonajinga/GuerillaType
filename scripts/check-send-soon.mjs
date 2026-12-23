#!/usr/bin/env node
/* check-send-soon: when a summary goes (social/send-soon.js), with the
   clock moved by hand: soon after a first run, then at most once in five
   minutes; at once when the work set is done; when the page is closed or
   put aside, and not when it leads to another page of the site; again on
   the next page when it did not go; and for the profile it was typed in.

   And the class's and family's senders (social/place-send.js).

   Usage: node scripts/check-send-soon.mjs   (needs no build) */
import { readFileSync } from "node:fs";

let pass = 0, fail = 0;
const chk = (ok, n, x = "") => { ok ? pass++ : fail++; console.log(`  ${ok ? "PASS" : "FAIL"}  ${n}${ok || !x ? "" : "  -- " + x}`); };

/* A page, as far as the module knows one. */
let clock = Date.UTC(2026, 11, 22, 9), timers = new Map(), id = 0;
const store = new Map(), on = { win: {}, doc: {}, nav: {} };
const say = (where, type, e = {}) => (on[where][type] || []).forEach((f) => f(e));
const add = (where) => (type, f) => (on[where][type] ||= []).push(f);
Date.now = () => clock;
globalThis.setTimeout = (f, ms) => { timers.set(++id, { f, at: clock + (ms || 0) }); return id; };
globalThis.clearTimeout = (n) => { timers.delete(n); };
const rest = async () => { for (let i = 0; i < 20; i++) await null; };
async function wait(ms) {
  const end = clock + ms;
  for (;;) {
    const next = [...timers].filter(([, t]) => t.at <= end).sort((a, b) => a[1].at - b[1].at)[0];
    if (!next) break;
    timers.delete(next[0]); clock = Math.max(clock, next[1].at); next[1].f(); await rest();
  }
  clock = end; await rest();
}
globalThis.localStorage = { getItem: (k) => (store.has(k) ? store.get(k) : null), setItem: (k, v) => store.set(k, String(v)), removeItem: (k) => store.delete(k), key: (i) => [...store.keys()][i] ?? null, get length() { return store.size; } };
globalThis.self = globalThis;
globalThis.location = { origin: "https://site.test", href: "https://site.test/practice/", search: "", hash: "" };
globalThis.navigation = { addEventListener: add("nav") };
globalThis.addEventListener = add("win");
globalThis.document = { visibilityState: "visible", addEventListener: add("doc"), documentElement: { dataset: {}, hasAttribute: () => false } };
globalThis.window = globalThis;
const { KEY_ACTIVE } = await import("../src/assets/js/storage.js");
store.set("tt:profiles", JSON.stringify([{ id: "a", name: "A" }, { id: "b", name: "B" }]));
const open = (id) => store.set(KEY_ACTIVE, JSON.stringify(id));

/* Each page load is the module afresh, with the same storage. */
let n = 0;
async function page(works = () => true) {
  timers = new Map(); on.win = {}; on.doc = {}; on.nav = {};
  const m = await import(`../src/assets/js/social/send-soon.js?page=${++n}`);
  const sent = [];
  m.sender({ name: "class", load: async () => {}, send: async (keep) => { if (!works()) throw new Error("no"); sent.push({ at: clock, keep }); } });
  await rest();
  return { m, sent };
}
open("a");

const start = clock;
let p = await page();
for (let i = 0; i < 40; i++) { p.m.soon("class"); await wait(60_000); }
chk(p.sent.length > 0 && p.sent[0].at - start === 4000, "the first run's summary goes four seconds after it", JSON.stringify(p.sent[0]));
chk(p.sent.length <= 9, "forty runs in forty minutes send at most nine times", String(p.sent.length));
chk(p.sent.every((s, i) => !i || s.at - p.sent[i - 1].at >= p.m.GAP_MS), "never twice in five minutes");

p.m.soon("class", { now: true }); await wait(1);
chk(p.sent.length && p.sent.at(-1).at === clock - 1, "work that is done goes at once");

let had = p.sent.length;
p.m.soon("class"); await wait(1000); say("win", "pagehide"); await rest();
chk(p.sent.length === had + 1 && p.sent.at(-1).keep, "a page closed a second after a run sends what is owed, to outlive the page");
say("win", "pagehide"); await rest();
chk(p.sent.length === had + 1, "and with nothing owed sends nothing");

p.m.soon("class"); say("nav", "navigate", { destination: { url: "https://site.test/lessons/" } });
document.visibilityState = "hidden"; say("doc", "visibilitychange"); say("win", "pagehide"); await rest();
document.visibilityState = "visible";
chk(p.sent.length === had + 1, "a page left for another of the site's sends nothing");
p = await page(); await wait(6 * 60_000);
chk(p.sent.length === 1, "and that page sends it", String(p.sent.length));

p.m.soon("class"); document.visibilityState = "hidden"; say("doc", "visibilitychange"); await rest();
chk(p.sent.length === 1 || clock - p.sent[0].at > p.m.ASIDE_MS, "a page put aside again within a minute waits");
document.visibilityState = "visible"; await wait(6 * 60_000);

let up = false;
p = await page(() => up); p.m.soon("class"); await wait(10_000);
chk(p.sent.length === 0, "with no connection nothing goes");
up = true; p = await page(() => up); await wait(6 * 60_000);
chk(p.sent.length === 1, "and it goes on the next visit", String(p.sent.length));

p.m.soon("class"); open("b"); p = await page(); await wait(6 * 60_000);
chk(p.sent.length === 0, "another profile does not send what this one owes", store.get("tt:owed"));
open("a"); p = await page(); await wait(6 * 60_000);
chk(p.sent.length === 1, "and it goes when this one is open again", String(p.sent.length));

/* A page that sends as it opens, then a first run; and a profile changed
   while a send is on its way. */
store.delete("tt:owed");
p = await page();
p.m.wentNow("class");
p.m.soon("class");
await wait(4000);
chk(p.sent.length === 1, "a page that sent as it opened does not hold back the first run", JSON.stringify(p.sent));
store.delete("tt:owed");
p = await page(() => { open("b"); return true; });
p.m.soon("class");
await wait(4000);
{
  const left = JSON.parse(store.get("tt:owed"));
  chk(left["class|a"].owed === 0 && left["class|a"].sent > 0 && !left["class|b"], "what went is settled for the profile it was of", JSON.stringify(left));
}
open("a");

const { waitFor, GAP_MS } = p.m;
chk(waitFor(clock + 9e9, clock) === GAP_MS && waitFor(0, clock) === 4000, "a clock set back waits one gap at most");
/* A pupil who leaves at once (plans/classes.md, C1): social/place-send.js,
   which main.js mounts for a kept place, with a stand-in for the place
   (social/class-place.js, whose own requests need a build). */
{
  store.clear(); clock += 3_600_000;
  const work = { id: "w".repeat(16), at: "2026-01-01T00:00:00Z", work: { kind: "training" } };
  const me = { id: "a", name: "A", sessions: [] };
  store.set("tt:profiles", JSON.stringify([me])); open("a");
  timers = new Map(); on.win = {}; on.doc = {}; on.nav = {};
  const sent = [];
  let refuse = 0;
  const stand = {
    load: async () => {}, keptPlace: () => ({ work }),
    sendSummary: async (keep) => { sent.push(keep); if (refuse) throw Object.assign(new Error("no"), { status: refuse }); },
  };
  const { mountPlaceSends } = await import("../src/assets/js/social/place-send.js");
  mountPlaceSends(["class"], { class: async () => stand });
  await rest();
  const run = async () => { say("win", "gt:run-recorded"); await rest(); };
  const leave = async () => { say("win", "pagehide"); await rest(); };
  await run(); await leave();
  chk(sent.length === 1 && sent[0] === true, "a run's summary goes as the page is left, before its four seconds", JSON.stringify(sent));
  /* The work is done: at once, gap or no gap. */
  me.sessions = [{ at: "2026-12-22T09:00:00Z", mode: "letters" }];
  store.set("tt:profiles", JSON.stringify([me]));
  await run(); await wait(1);
  chk(sent.length === 2 && sent[1] === false, "the work just done is said at once", JSON.stringify(sent));
  await run(); await wait(1);
  chk(sent.length === 2, "and the next run waits its turn again", JSON.stringify(sent));
  refuse = 429; await leave(); await leave();
  const busy = sent.length;
  refuse = 422; await leave(); await leave();
  chk(busy === 4 && sent.length === 5, "a refusal is not owed again, but too many at once is", JSON.stringify([busy, sent.length]));
  const place = (n) => readFileSync(new URL(`../src/assets/js/social/${n}-place.js`, import.meta.url), "utf8");
  chk(["class", "family"].every((n) => /export async function sendSummary\(keepalive = false\)/.test(place(n)) && /buildSummary[\s\S]*keepalive\)/.test(place(n))), "and each place hands keepalive to its request");
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exitCode = fail ? 1 : 0;
