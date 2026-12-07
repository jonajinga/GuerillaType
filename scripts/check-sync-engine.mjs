#!/usr/bin/env node
/* The sync engine, in node, across several browsers and accounts.
   Run: npm run sync-engine. No browser, no network, no Worker.

   check-sync-e2e drives two real browsers against the real Worker, which
   is the truth but slow, and covers the ordinary day. This file covers
   the awkward days a review found, each of which once lost or misfiled
   somebody's practice. It runs the real engine.js, reconcile.js,
   merge.js, profiles.js and session-recorder.js; several "browsers"
   share one process, each with its own localStorage swapped in before
   it acts; and fetch goes to an in-memory imitation of the Worker's sync
   routes (workers/api/src/sync/routes.ts), which answers per cookie.

     A. A backup restored on two devices, which both join the account
        when their owner signs in: the runs are counted once.
     B. Two accounts on one family computer: neither account ever
        receives the other's runs, and the profile stays with its owner.
     C. A tab that missed a sign-out, and then another person signing
        in: it sends nothing, and moves nothing between accounts.
     D. A Default holding only game scores is not thrown away at
        sign-in: it joins the account.
     E. Deleting one account leaves another account's pending uploads.
     F. Signing in on a browser with no room for the account's profiles.
     G. The account's revision: an unchanged manifest is answered
        "unchanged" and planned from the copy held here, while waiting
        runs still upload, queued deletions are still delivered, and a
        failed download is still retried.
     H. Two tabs: one is still uploading when the other is hidden.
     I. A closing tab (1 November 2026): its send is made in the event
        itself, before anything is awaited, because a closing page runs
        no later task. A change a second old goes as the gzip bytes made
        ready after it; a change too recent for that goes as plain JSON.
        Either way the newest run reaches the account.
     J. Keep on this device only (release 41c, 41c.1): a profile switched
        off leaves the account, the other device keeps its copy on that
        device only, and switching it on again puts it back.
     K. A desktop and a phone (the owner's report, November 30, 2026):
        the quarters arranged on the desktop reach the phone and stay
        there when the phone places a thing of its own while the two
        are apart; a place cleared travels; the phone opened a minute
        after its last look still looks; the time typed today counts
        both; a profile too large for a closing tab's request is still
        sent when the tab is hidden; and release 248 sends every
        profile once from each device.
     L. Release 249 (the owner, November 30, 2026: "sync all three"): the
        dictionary's schedule of missed words, a place in a class or a
        family, and the keys of progress links, each kept on one device
        before, are moved in on the first load and reach the other
        device; a word learned, a class left and a link withdrawn travel
        too.

   (The harness grew out of the reviewers' scripts.) */

/* The site serves lib/og/ at /assets/js/og/ (eleventy.config.js,
   passthrough), so a module under src/assets/js/ imports "../og/x.js";
   in node that folder is lib/og/. Since the country flags (November 24,
   2026) profiles.js reaches one through social/name-flags.js. */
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

/* ---------------- browser globals ---------------- */
class MemStorage {
  constructor() { this.m = new Map(); }
  get length() { return this.m.size; }
  key(i) { return [...this.m.keys()][i] ?? null; }
  getItem(k) { return this.m.has(k) ? this.m.get(k) : null; }
  setItem(k, v) { this.m.set(k, String(v)); }
  removeItem(k) { this.m.delete(k); }
  clear() { this.m.clear(); }
}
const win = new EventTarget();
const docListeners = {};
win.matchMedia = () => ({ matches: false });
globalThis.window = win;
globalThis.document = {
  visibilityState: "visible",
  /* Recorded, so section K can hide the page (sync/engine.js,
     flushOnHide). */
  addEventListener(type, fn) { (docListeners[type] ||= []).push(fn); }, removeEventListener() {},
  querySelector: (sel) => (String(sel).includes("gt-api") ? { getAttribute: () => "http://api.test" } : null),
  documentElement: { setAttribute() {}, removeAttribute() {} },
};
globalThis.localStorage = new MemStorage();
// The engine's timers (upload delay, boot delay) are recorded, never run:
// every cycle here is started on purpose.
const realSetTimeout = globalThis.setTimeout;
globalThis.setTimeout = () => 0;
globalThis.clearTimeout = () => {};

/* ---------------- the Worker's sync routes, in memory ---------------- */
/* Each account carries a revision that changes with every write, as the
   Worker's does (migration 0009): GET /sync?rev=<current> answers
   { unchanged: true, rev }. `serverHasNoRev` imitates a Worker from
   before the revision existed; `failBlobs` makes blob downloads fail. */
const accounts = new Map();
const acct = (id) => { if (!accounts.has(id)) accounts.set(id, { blobs: new Map(), tombs: new Map(), kept: new Set(), rev: "" }); return accounts.get(id); };
const bump = (A) => { A.rev = Math.random().toString(16).slice(2, 10) + Date.now().toString(16); };
const requests = [];
let cookie = null;    // whose session cookie the current browser carries
let serverHasNoRev = false;
let failBlobs = false;
let holdNextPut = null;   // { promise, release } while a test holds an upload in flight
const deferred = () => { let release; const promise = new Promise((r) => { release = r; }); return { promise, release }; };
const json = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { "Content-Type": "application/json" } });
globalThis.fetch = async (url, init = {}) => {
  const method = (init.method || "GET").toUpperCase();
  const u = new URL(url);
  const parts = u.pathname.split("/").filter(Boolean).map(decodeURIComponent);
  const req = { who: cookie, method, path: u.pathname, rev: u.searchParams.get("rev"), keepalive: !!init.keepalive };
  requests.push(req);
  if (!cookie) return json({ error: "unauthenticated" }, 401);
  const A = acct(cookie);
  if (method === "GET" && parts.length === 1) {
    if (!serverHasNoRev && req.rev && A.rev && req.rev === A.rev) { req.unchanged = true; return json({ unchanged: true, rev: A.rev }); }
    const profiles = new Map();
    for (const r of A.blobs.values()) {
      if (!profiles.has(r.profileId)) profiles.set(r.profileId, { id: r.profileId, name: r.name, devices: [] });
      profiles.get(r.profileId).devices.push({ deviceId: r.deviceId, updatedAt: r.updatedAt, bytes: r.bytes.length, checksum: "c" + r.updatedAt });
    }
    return json({ profiles: [...profiles.values()], deleted: [...A.tombs].map(([id, deletedAt]) => ({ id, deletedAt, ...(A.kept.has(id) ? { kept: true } : {}) })), ...(serverHasNoRev ? {} : { rev: A.rev }) });
  }
  if (method === "GET" && parts.length === 3) {
    // An unreadable blob fails that one profile for this cycle, not the cycle.
    if (failBlobs) return new Response("{not a blob");
    const r = A.blobs.get(parts[1] + "/" + parts[2]);
    return r ? new Response(r.bytes.slice()) : json({ error: "not_found" }, 404);
  }
  if (method === "PUT" && parts.length === 2) {
    // A slow upload: the test decides when it reaches the server.
    if (holdNextPut) { const h = holdNextPut; holdNextPut = null; req.held = true; await h.promise; }
    const tomb = A.tombs.get(parts[1]);
    if (tomb && u.searchParams.get("resurrect") !== "1") return json({ error: "profile_deleted", deletedAt: tomb }, 409);
    let body = init.body;
    const bytes = body instanceof Uint8Array ? body.slice() : new TextEncoder().encode(String(body));
    A.blobs.set(parts[1] + "/" + u.searchParams.get("device"), { profileId: parts[1], deviceId: u.searchParams.get("device"), name: u.searchParams.get("name") || "", updatedAt: new Date(Date.now() + requests.length).toISOString(), bytes });
    A.tombs.delete(parts[1]);
    A.kept.delete(parts[1]);
    bump(A);
    return json({ ok: true });
  }
  if (method === "DELETE" && parts.length === 2) {
    for (const k of [...A.blobs.keys()]) if (k.startsWith(parts[1] + "/")) A.blobs.delete(k);
    A.tombs.set(parts[1], new Date().toISOString());
    if (u.searchParams.get("kept") === "1") A.kept.add(parts[1]); else A.kept.delete(parts[1]);
    bump(A);
    return json({ ok: true });
  }
  return json({ error: "not_found" }, 404);
};
async function blobOf(accountId, profileId, deviceId) {
  const r = acct(accountId).blobs.get(profileId + "/" + deviceId);
  if (!r) return null;
  const b = r.bytes;
  if (b[0] === 0x1f && b[1] === 0x8b) return JSON.parse(await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream("gzip"))).text());
  return JSON.parse(new TextDecoder().decode(b));
}
/* Every run any device has uploaded for this profile, by session id. */
async function runsIn(accountId, profileId) {
  const ids = new Set(); let own = 0;
  for (const r of acct(accountId).blobs.values()) {
    if (r.profileId !== profileId) continue;
    const b = await blobOf(accountId, profileId, r.deviceId);
    for (const s of b.sessions || []) ids.add(s.id);
    own += (b.own && b.own.lifetime && b.own.lifetime.sessions) || 0;
  }
  return { ids: [...ids], own };
}

/* ---------------- the modules ---------------- */
const profiles = await import("../src/assets/js/profiles.js");
const engine = await import("../src/assets/js/sync/engine.js");
const recorder = await import("../src/assets/js/engine/session-recorder.js");
const session = await import("../src/assets/js/auth/session.js");

/* ---------------- browsers ---------------- */
let current = null;
const browser = (name) => ({ name, ls: new MemStorage(), user: null });
function use(b) {
  if (current !== b) engine.stopSync();
  current = b;
  globalThis.localStorage = b.ls;
  cookie = b.user;
}
async function signIn(b, userId) {
  use(b);
  engine.stopSync();
  b.user = userId; cookie = userId;
  session.writeSession({ id: userId, handle: "H" + userId }, new Date(Date.now() + 86400000).toISOString());
  engine.startSync({ id: userId, handle: "H" + userId });
  await engine.syncNow();
  return engine.getSyncState();
}
function signOut(b) { use(b); engine.stopSync(); session.clearSession(); b.user = null; cookie = null; }
async function sync(b) {
  use(b);
  engine.stopSync();
  engine.startSync({ id: b.user, handle: "H" + b.user });
  await engine.syncNow();
  return engine.getSyncState();
}
const all = (b) => { use(b); return profiles.getProfiles(); };
const getDevice = (b) => b.ls.getItem("tt:device-id");
let seq = 0;
function typeRun(b, wpm = 50, opts = {}) {
  use(b);
  if (b.user && !opts.keepEngine) engine.startSync({ id: b.user, handle: "H" + b.user });
  recorder.recordSession({
    mode: "words", duration: null, wordCount: 10, wpm, raw: wpm + 2, accuracy: 97, consistency: 80,
    chars: 100, correctChars: 97, errors: 3, ms: 24000 + (seq++), lang: "en-1k", layout: "qwerty",
  }, { perKey: { a: { n: 10, errors: 1, sumMs: 1500 } }, perBigram: {}, perTrigram: {}, additive: { perFinger: { L4: { n: 100, errors: 3, sumMs: 9000 } }, perCharDetail: {} } });
}
function playSnake(b, score) {
  use(b);
  profiles.updateActive((p) => {
    p.gameStats = p.gameStats || { rounds: 0, totalCaught: 0 };
    p.gameStats.byMode = p.gameStats.byMode || {};
    const m = p.gameStats.byMode.snake || { highScore: 0, bestStreak: 0, rounds: 0, totalCaught: 0 };
    if (score > m.highScore) m.highScore = score;
    m.rounds += 1; m.totalCaught += 3; m.lastPlayedAt = new Date().toISOString();
    p.gameStats.byMode.snake = m;
    return p;
  });
}

let pass = 0, fail = 0;
const chk = (ok, label, detail = "") => { ok ? pass++ : fail++; console.log(`  ${ok ? "PASS" : "FAIL"}  ${label}${detail !== "" ? "  " + String(detail).slice(0, 220) : ""}`); };

try {
  /* ============================================================ A */
  console.log("\nA. A backup restored on two devices, both joining the account at sign-in");
  {
    const phone = browser("phone"), laptop = browser("laptop");
    for (let i = 0; i < 4; i++) typeRun(phone);
    const X = all(phone)[0].id;
    use(phone);
    const backup = JSON.parse(JSON.stringify({ version: 6, profiles: profiles.getProfiles().map(({ sync, ...rest }) => rest) }));
    all(laptop);
    use(laptop);
    await profiles.importJson({ text: async () => JSON.stringify(backup) });
    await signIn(phone, "A");
    await signIn(laptop, "A");
    use(phone); engine.startSync({ id: "A" }); await engine.decide(X, "account");
    use(laptop); engine.startSync({ id: "A" }); await engine.decide(X, "account");
    await sync(laptop); await sync(phone); await sync(laptop);
    const l = all(laptop).find((p) => p.id === X), p = all(phone).find((q) => q.id === X);
    chk(l && l.lifetime.sessions === 4, "the laptop shows the four runs once", l && l.lifetime.sessions);
    chk(p && p.lifetime.sessions === 4, "so does the phone", p && p.lifetime.sessions);
    const inA = await runsIn("A", X);
    chk(inA.ids.length === 4 && inA.own === 4, "and the account holds four runs, counted once", JSON.stringify(inA));
    chk(!l.sync.joining && !p.sync.joining, "neither copy is left marked as joining");
  }

  /* ============================================================ B */
  console.log("\nB. Two accounts on one family computer");
  {
    const pc = browser("family-pc");
    all(pc);                                  // first visit: an untouched Default
    await signIn(pc, "mum");                  // it becomes mum's first profile
    const X = all(pc)[0].id;
    chk(all(pc)[0].sync && all(pc)[0].sync.account === "mum", "the empty Default became mum's first profile");
    signOut(pc);
    let st = await signIn(pc, "kid");
    chk(!(await runsIn("kid", X)).ids.length && !acct("kid").blobs.size, "the kid's account receives nothing of mum's", JSON.stringify([...acct("kid").blobs.keys()]));
    chk(all(pc).find((p) => p.id === X).sync.account === "mum", "mum's profile stays bound to mum");
    use(pc); engine.startSync({ id: "kid" });
    chk((await engine.decide(X, "account")) === null && all(pc).find((p) => p.id === X).sync.account === "mum", "and the kid cannot switch it into the kid's account");
    signOut(pc);
    await signIn(pc, "mum");
    typeRun(pc); typeRun(pc); typeRun(pc);
    await sync(pc);
    const mumRuns = (await runsIn("mum", X)).ids.length;
    signOut(pc);
    await signIn(pc, "kid");
    chk(mumRuns === 3, "mum's three runs are in mum's account", mumRuns);
    chk((await runsIn("kid", X)).ids.length === 0, "and none of them in the kid's");
    chk(all(pc).find((p) => p.id === X).sync.account === "mum", "the profile is still mum's after the kid signs in again");
  }

  /* ============================================================ C */
  console.log("\nC. A tab that missed a sign-out, then somebody else signing in");
  {
    const pc = browser("shared");
    typeRun(pc);
    await signIn(pc, "dad");
    const X = all(pc)[0].id;
    use(pc); engine.startSync({ id: "dad" }); await engine.decide(X, "account");
    // Another tab signs dad out and mia in. This tab's engine still thinks
    // it is dad's; only localStorage and the cookie have changed.
    use(pc);
    engine.startSync({ id: "dad", handle: "Hdad" });
    session.clearSession();
    session.writeSession({ id: "mia", handle: "Hmia" }, new Date(Date.now() + 86400000).toISOString());
    cookie = "mia"; pc.user = "mia";
    typeRun(pc, 50, { keepEngine: true });     // dad finishes a run in the stale tab
    const before = requests.length;
    globalThis.document.visibilityState = "hidden";
    globalThis.document.dispatchEvent && globalThis.document.dispatchEvent(new Event("visibilitychange"));
    await engine.syncNow();
    globalThis.document.visibilityState = "visible";
    const sent = requests.slice(before);
    chk(sent.length === 0, "the stale tab sends nothing at all, not even a look", JSON.stringify(sent.map((r) => r.who + " " + r.method + " " + r.path)));
    chk(!acct("mia").blobs.size, "and mia's account holds none of dad's profiles");
  }

  /* ============================================================ D */
  console.log("\nD. A Default with only game scores, signing in where the account has a profile");
  {
    const phone = browser("phone-d"), laptop = browser("laptop-d");
    typeRun(phone);
    await signIn(phone, "gamer");
    use(phone); engine.startSync({ id: "gamer" }); await engine.decide(all(phone)[0].id, "account");
    playSnake(laptop, 120);
    const st = await signIn(laptop, "gamer");
    const kept = all(laptop).some((p) => p.gameStats && p.gameStats.byMode && p.gameStats.byMode.snake && p.gameStats.byMode.snake.highScore === 120);
    chk(kept, "the Snake high score is still on the laptop");
    const snake = all(laptop).find((p) => p.gameStats && p.gameStats.byMode && p.gameStats.byMode.snake);
    chk(!!snake && !snake.sync && ![...acct("gamer").blobs.values()].some((b) => b.profileId === snake.id), "it is asked about, not uploaded, and stays as it is", JSON.stringify(snake && snake.sync));
    chk(all(laptop).length === 2, "beside the account's profile, which arrives too", all(laptop).length);
    chk(engine.getSyncState().offers.length === 1 && engine.getSyncState().offers[0].id === snake.id, "the card has one offer for it", JSON.stringify(engine.getSyncState().offers));
    chk(!/could not/i.test(st.message), "and the card's sentence says what happened", st.message);
    await engine.keepBoth(snake.id);
    const after = all(laptop).find((p) => p.id === snake.id);
    chk(!!after && after.sync && after.sync.account === "gamer" && [...acct("gamer").blobs.values()].some((b) => b.profileId === snake.id), "Keep both puts it in the account as a profile of its own", JSON.stringify(after && after.sync));
    chk(engine.getSyncState().offers.length === 0, "and it is not asked about again");
  }

  console.log("\nD2. A Default with a run in it, joined into the account's profile");
  {
    const phone = browser("phone-d2"), laptop = browser("laptop-d2");
    typeRun(phone);
    await signIn(phone, "joiner");
    use(phone); engine.startSync({ id: "joiner" }); await engine.decide(all(phone)[0].id, "account");
    const target = all(phone)[0];
    const phoneRuns = target.lifetime.sessions;
    typeRun(laptop);
    const defId = all(laptop)[0].id;
    await signIn(laptop, "joiner");
    const offer = engine.getSyncState().offers[0];
    chk(!!offer && offer.id === defId && offer.into === target.id && offer.runs >= 1, "the offer names the profile in the account", JSON.stringify(offer));
    const r = await engine.joinOffer(defId, target.id);
    chk(r && r.ok, "Join answers ok", JSON.stringify(r));
    chk(all(laptop).length === 1 && all(laptop)[0].id === target.id, "the Default is gone and the account's profile is the only one");
    chk(profiles.getActiveId() === target.id, "and it is the open profile");
    chk(all(laptop)[0].lifetime.sessions === phoneRuns + 1, "with the runs of both", all(laptop)[0].lifetime.sessions);
    chk(engine.getSyncState().offers.length === 0, "and no question left");
    await sync(phone);
    chk(all(phone)[0].lifetime.sessions === phoneRuns + 1, "the phone shows them once, after its next sync", all(phone)[0].lifetime.sessions);
  }

  /* ============================================================ E */
  console.log("\nE. Deleting one account leaves another account's pending work");
  {
    const pc = browser("shared-e");
    typeRun(pc);
    await signIn(pc, "ann");
    const X = all(pc)[0].id;
    use(pc); engine.startSync({ id: "ann" }); await engine.decide(X, "account");
    typeRun(pc); typeRun(pc);                 // waiting to upload when ann signs out
    signOut(pc);
    await signIn(pc, "bob");
    use(pc); engine.forgetAccount("bob");
    const dirty = JSON.parse(pc.ls.getItem("tt:sync-dirty") || "{}");
    chk(X in dirty, "ann's pending upload is still queued after bob's account goes", JSON.stringify(dirty));
    await signIn(pc, "ann");
    chk((await runsIn("ann", X)).ids.length === 3, "and reaches ann's account at her next sign-in", (await runsIn("ann", X)).ids.length);
  }

  /* ============================================================ F */
  console.log("\nF. Signing in on a browser with no room for the account's profiles");
  {
    const laptop = browser("laptop-f"), tablet = browser("tablet-f");
    for (let i = 0; i < 3; i++) typeRun(laptop);
    await signIn(laptop, "zoe");
    use(laptop); engine.startSync({ id: "zoe" }); await engine.decide(all(laptop)[0].id, "account");
    await sync(laptop);
    const X = all(laptop)[0].id;
    // The tablet: an untouched Default, and a quota just big enough for it.
    // A visit stores nothing until the first save, so store it as a
    // browser from before that change has it.
    use(tablet); profiles.saveProfiles(profiles.getProfiles());
    const defId = all(tablet)[0].id;
    const room = tablet.ls.getItem("tt:profiles").length + 50;
    const realSet = tablet.ls.setItem.bind(tablet.ls);
    tablet.ls.setItem = (k, v) => {
      if (k === "tt:profiles" && String(v).length > room) { const e = new Error("QuotaExceededError"); e.name = "QuotaExceededError"; throw e; }
      return realSet(k, v);
    };
    const st = await signIn(tablet, "zoe");
    chk(st.status === "error" && /no room/i.test(st.message), "the sync says the browser has no room, rather than 'brought to this device'", `${st.status}: ${st.message}`);
    chk(all(tablet).length === 1 && all(tablet)[0].id === defId, "the stored profiles are untouched");
    use(tablet);
    chk(JSON.parse(tablet.ls.getItem("tt:active-profile")) === defId, "and the open profile is still the one that is stored, not the account's", tablet.ls.getItem("tt:active-profile"));
    tablet.ls.setItem = realSet;
    typeRun(tablet);
    chk(all(tablet)[0].lifetime && all(tablet)[0].lifetime.sessions >= 1, "so a run typed afterwards is recorded, not dropped");
    chk(X !== defId, "(the account's profile was a different one)");
  }

  /* ============================================================ G */
  console.log("\nG. The account's revision: an unchanged manifest is not read again, and nothing is skipped because of it");
  {
    const laptop = browser("laptop-g"), phone = browser("phone-g");
    const looks = (from) => requests.slice(from).filter((r) => r.method === "GET" && r.path === "/sync");
    const pulls = (from) => requests.slice(from).filter((r) => r.method === "GET" && r.path.split("/").length === 4);
    for (let i = 0; i < 2; i++) typeRun(laptop);
    await signIn(laptop, "gil");
    const X = all(laptop)[0].id;
    use(laptop); engine.startSync({ id: "gil" }); await engine.decide(X, "account");
    await sync(laptop);                       // after its own upload: one full look
    let at = requests.length;
    await sync(laptop);
    let l = looks(at);
    chk(l.length === 1 && l[0].rev && l[0].unchanged, "a look with nothing new sends the revision and is answered 'unchanged'", JSON.stringify(l));
    chk(engine.getSyncState().status === "ok", "and the cycle still finishes as a sync", engine.getSyncState().status);

    // Work typed since: the manifest is unchanged, the run still goes up.
    typeRun(laptop);
    at = requests.length;
    await sync(laptop);
    l = looks(at);
    const puts = requests.slice(at).filter((r) => r.method === "PUT");
    chk(l.length === 1 && l[0].unchanged, "with a run waiting, the look is still 'unchanged'", JSON.stringify(l));
    chk(puts.length === 1 && (await runsIn("gil", X)).ids.length === 3, "and the waiting run is uploaded all the same", JSON.stringify(puts.map((r) => r.path)));

    // Another device's work: the revision moves, and the laptop sees it.
    await signIn(phone, "gil");
    chk(all(phone).some((p) => p.id === X), "the phone adopts the profile");
    use(phone); profiles.setActiveId(X);
    typeRun(phone); await sync(phone);
    at = requests.length;
    await sync(laptop);
    l = looks(at);
    chk(l.length === 1 && !l[0].unchanged, "after the phone uploads, the laptop's look is a full one", JSON.stringify(l));
    chk(all(laptop).find((p) => p.id === X).lifetime.sessions === 4, "and the phone's run is folded in", all(laptop).find((p) => p.id === X).lifetime.sessions);

    // A download that failed is tried again, though the manifest has not changed.
    use(phone); typeRun(phone); await sync(phone);
    failBlobs = true;
    await sync(laptop);
    failBlobs = false;
    chk(all(laptop).find((p) => p.id === X).lifetime.sessions === 4, "an unreadable download leaves the profile as it was", all(laptop).find((p) => p.id === X).lifetime.sessions);
    at = requests.length;
    await sync(laptop);
    l = looks(at);
    chk(l.length === 1 && l[0].unchanged && pulls(at).length === 1, "the next look is 'unchanged', and the download is tried again", JSON.stringify({ l, pulls: pulls(at).length }));
    chk(all(laptop).find((p) => p.id === X).lifetime.sessions === 5, "and this time it is folded in", all(laptop).find((p) => p.id === X).lifetime.sessions);

    // A deletion made here is delivered while the held revision is current.
    use(laptop); const Y = profiles.addProfile("Drills").id;
    await sync(laptop); await sync(laptop);
    chk(acct("gil").blobs.has(Y + "/" + getDevice(laptop)), "a new profile reaches the account");
    use(laptop); profiles.deleteProfile(Y);
    at = requests.length;
    await sync(laptop);
    const dels = requests.slice(at).filter((r) => r.method === "DELETE");
    chk(dels.length === 1 && acct("gil").tombs.has(Y), "a queued deletion is delivered", JSON.stringify(dels));
    chk(looks(at).length === 1 && !looks(at)[0].unchanged, "and the look after it is a full one, because the deletion moved the revision", JSON.stringify(looks(at)));

    // Another account on the same browser never uses gil's copy.
    signOut(laptop);
    at = requests.length;
    await signIn(laptop, "ivy");
    l = looks(at);
    chk(l.length === 1 && !l[0].rev, "another account's first look sends no revision", JSON.stringify(l));
    signOut(laptop);
    await signIn(laptop, "gil");
    const heldBefore = JSON.parse(laptop.ls.getItem("tt:sync-manifest") || "null");
    use(laptop); engine.forgetAccount("gil");
    chk(heldBefore && heldBefore.account === "gil" && laptop.ls.getItem("tt:sync-manifest") === null, "deleting the account forgets its held manifest", JSON.stringify(heldBefore && heldBefore.account));

    // A Worker from before the revision existed: nothing held, nothing sent.
    const old = browser("old-server-g");
    serverHasNoRev = true;
    typeRun(old);
    await signIn(old, "oli");
    use(old); engine.startSync({ id: "oli" }); await engine.decide(all(old)[0].id, "account");
    at = requests.length;
    await sync(old); await sync(old);
    l = looks(at);
    serverHasNoRev = false;
    chk(l.length === 2 && l.every((r) => !r.rev), "against a server without revisions every look is a plain one", JSON.stringify(l));
    chk(old.ls.getItem("tt:sync-manifest") === null, "and no manifest is held");
  }

  /* ============================================================ H */
  console.log("\nH. Two tabs: one is still uploading when the other is hidden with a newer run");
  {
    const pc = browser("two-tabs-h");
    typeRun(pc);
    await signIn(pc, "hal");
    const X = all(pc)[0].id;
    use(pc); engine.startSync({ id: "hal" }); await engine.decide(X, "account");
    await sync(pc);
    // The other tab: its own copy of the engine, sharing this browser's
    // storage and its Web Locks (node has navigator.locks).
    const docHandlers = [];
    const realAdd = globalThis.document.addEventListener;
    globalThis.document.addEventListener = (t, fn) => docHandlers.push([t, fn]);
    const tabA = await import("../src/assets/js/sync/engine.js?tab=a");
    tabA.startSync({ id: "hal", handle: "Hhal" });
    globalThis.document.addEventListener = realAdd;
    // This tab uploads a run, and the upload is slow to land.
    typeRun(pc, 50, { keepEngine: true });
    const hold = holdNextPut = deferred();
    const at = requests.length;
    const cycleB = engine.syncNow();
    for (let i = 0; i < 500 && !requests.slice(at).some((r) => r.held); i++) await new Promise((r) => realSetTimeout(r, 2));
    // Meanwhile a run finishes in the other tab, and that tab is hidden.
    chk(JSON.parse(pc.ls.getItem("tt:sync-sending") || "{}")[X] > 0, "the uploading tab has noted that it is sending the profile");
    typeRun(pc, 50, { keepEngine: true });
    const sentAt = requests.length;
    globalThis.document.visibilityState = "hidden";
    for (const [t, fn] of docHandlers) if (t === "visibilitychange") fn();
    await new Promise((r) => realSetTimeout(r, 30));
    // A closing tab runs nothing that waits for a later task, so its send
    // must leave from the event itself, not after the other tab's lock.
    chk(requests.slice(sentAt).some((r) => r.method === "PUT" && r.keepalive), "the hidden tab sent its newer copy at once, without waiting for the other tab", JSON.stringify(requests.slice(sentAt)));
    chk(X in JSON.parse(pc.ls.getItem("tt:sync-dirty") || "{}"), "and kept it queued, because the other tab's older copy could still land after it");
    // The first tab's older copy lands last.
    const delays = [];
    globalThis.setTimeout = (fn, ms) => { delays.push(ms); return 0; };
    hold.release();
    await cycleB;
    globalThis.setTimeout = () => 0;
    await new Promise((r) => realSetTimeout(r, 50));
    globalThis.document.visibilityState = "visible";
    tabA.stopSync();
    let dirty = JSON.parse(pc.ls.getItem("tt:sync-dirty") || "{}");
    let inAccount = (await runsIn("hal", X)).ids.length;
    const local = all(pc).find((p) => p.id === X).lifetime.sessions;
    chk(inAccount === local || X in dirty, "the newest run is in the account or still queued to go, never neither", JSON.stringify({ inAccount, local, queued: X in dirty }));
    chk(pc.ls.getItem("tt:sync-sending") === null, "the note is gone once the upload has landed");
    chk(delays.length > 0, "the first tab saw the newer save when its upload landed, and set another cycle going", JSON.stringify(delays));
    // That cycle, which the timer would start:
    await sync(pc);
    dirty = JSON.parse(pc.ls.getItem("tt:sync-dirty") || "{}");
    inAccount = (await runsIn("hal", X)).ids.length;
    chk(inAccount === 3 && local === 3 && !(X in dirty), "and it put the newest run in the account and emptied the queue", JSON.stringify({ inAccount, local, queued: X in dirty }));
  }

  /* ============================================================ I */
  console.log("\nI. A closing tab: the send is made in the event itself");
  {
    const lap = browser("closing-i");
    typeRun(lap);
    await signIn(lap, "ivy");
    const X = all(lap)[0].id;
    use(lap); engine.startSync({ id: "ivy" }); await engine.decide(X, "account");
    await sync(lap);
    engine.stopSync();
    // The tab that will close: its own engine, with its page-hide handler caught.
    const docHandlers = [];
    const realAdd = globalThis.document.addEventListener;
    globalThis.document.addEventListener = (t, fn) => docHandlers.push([t, fn]);
    const tabI = await import("../src/assets/js/sync/engine.js?tab=i");
    tabI.startSync({ id: "ivy", handle: "Hivy" });
    globalThis.document.addEventListener = realAdd;
    const hide = () => { globalThis.document.visibilityState = "hidden"; for (const [t, fn] of docHandlers) if (t === "visibilitychange") fn(); };
    const settle = () => new Promise((r) => realSetTimeout(r, 60));

    // 1. A run, and a second later its bytes are made ready.
    const timers = [];
    globalThis.setTimeout = (fn, ms) => { timers.push([fn, ms]); return timers.length; };
    typeRun(lap, 60, { keepEngine: true });
    globalThis.setTimeout = () => 0;
    const prep = timers.find(([, ms]) => ms === 1000);
    chk(!!prep, "a change sets its bytes to be made ready a second later", JSON.stringify(timers.map(([, ms]) => ms)));
    if (prep) prep[0]();
    /* Packing is gzip through CompressionStream, which nothing outside the
       engine can watch; 60 ms was not always enough on a loaded machine
       (the release check of 7 November 2026), so give it half a second. */
    await new Promise((r) => realSetTimeout(r, 500));
    let at = requests.length;
    hide();
    const inEvent = requests.slice(at);   // read before anything is awaited
    chk(inEvent.some((r) => r.method === "PUT" && r.keepalive), "the send is made inside the event, before anything is awaited", JSON.stringify(inEvent));
    await settle();
    globalThis.document.visibilityState = "visible";
    let blob = acct("ivy").blobs.get(X + "/" + getDevice(lap));
    let local = all(lap).find((p) => p.id === X).lifetime.sessions;
    chk(blob && blob.bytes[0] === 0x1f && blob.bytes[1] === 0x8b, "it sent the gzip bytes made ready earlier");
    chk((await runsIn("ivy", X)).ids.length === local, "and the newest run is in the account", JSON.stringify({ inAccount: (await runsIn("ivy", X)).ids.length, local }));

    // 2. A run too recent to have been packed: plain JSON, still in the event.
    typeRun(lap, 70, { keepEngine: true });   // its timer is recorded, never run
    at = requests.length;
    hide();
    const inEvent2 = requests.slice(at);
    chk(inEvent2.some((r) => r.method === "PUT" && r.keepalive), "a change too recent to pack is still sent inside the event", JSON.stringify(inEvent2));
    await settle();
    globalThis.document.visibilityState = "visible";
    blob = acct("ivy").blobs.get(X + "/" + getDevice(lap));
    local = all(lap).find((p) => p.id === X).lifetime.sessions;
    chk(blob && blob.bytes[0] === 0x7b, "as plain JSON, which every reader accepts");
    chk((await runsIn("ivy", X)).ids.length === local, "and that newest run is in the account too", JSON.stringify({ inAccount: (await runsIn("ivy", X)).ids.length, local }));
    chk(!(X in JSON.parse(lap.ls.getItem("tt:sync-dirty") || "{}")), "and the queue is empty once it lands");
    tabI.stopSync();
  }

  /* ============================================================ J */
  console.log("\nJ. Keep on this device only: the switch on the Account page");
  {
    const lap = browser("lap-j"), ph = browser("phone-j");
    typeRun(lap);
    await signIn(lap, "jo");
    const X = all(lap)[0].id;
    chk(all(lap)[0].sync && all(lap)[0].sync.account === "jo" && [...acct("jo").blobs.values()].some((b) => b.profileId === X), "a profile with work joins the account at sign-in, unasked", JSON.stringify(all(lap)[0].sync));
    await signIn(ph, "jo");
    chk(all(ph).some((p) => p.id === X), "and reaches the phone");
    // Off on the laptop.
    use(lap); engine.startSync({ id: "jo" });
    await engine.decide(X, "local");
    const del = requests.filter((r) => r.who === "jo" && r.method === "DELETE");
    chk(del.length === 1 && acct("jo").kept.has(X), "switching it off takes it out of the account, marked kept, not deleted", JSON.stringify(del.map((r) => r.path)));
    chk(all(lap).find((p) => p.id === X).sync.mode === "local" && all(lap).find((p) => p.id === X).lifetime.sessions === 1, "the laptop keeps its copy, on this device only");
    chk(![...acct("jo").blobs.values()].some((b) => b.profileId === X), "and the account holds no copy of it");
    // The phone hears of it.
    let st = await sync(ph);
    let onPhone = all(ph).find((p) => p.id === X);
    chk(!!onPhone && onPhone.sync.mode === "local" && onPhone.lifetime.sessions === 1, "the phone keeps its copy too, on that device only, with its runs", JSON.stringify(onPhone && onPhone.sync));
    chk(/now on this device only, as chosen on another device/.test(st.message), "and says why", st.message);
    // Typing on the phone does not put it back.
    typeRun(ph);
    await sync(ph);
    chk(![...acct("jo").blobs.values()].some((b) => b.profileId === X), "a run typed on the phone afterwards does not put it back");
    // On again, on the laptop.
    use(lap); engine.startSync({ id: "jo" });
    await engine.decide(X, "account");
    await sync(lap);
    chk([...acct("jo").blobs.values()].some((b) => b.profileId === X && b.deviceId === getDevice(lap)) && !acct("jo").tombs.has(X), "switched on again, it goes back into the account");
    chk(all(lap).find((p) => p.id === X).sync.account === "jo", "and the laptop's copy is in it");
  }

  /* ============================================================ K */
  console.log("\nK. A desktop and a phone: the quarters, the time typed today, and looking on every page");
  {
    const Q = await import("../src/assets/js/engine/quarters.js");
    const { typedTodayText } = await import("../src/assets/js/engine/daily-goal.js");
    const later = () => new Promise((r) => realSetTimeout(r, 5));
    /* As social/my-quarters.js does it: the thing bought (here written
       straight into the depot record, as the Trading Post's fold does),
       then placed through updateActive, which stamps the change. */
    const own = (b, ids) => { use(b); engine.startSync({ id: b.user, handle: "H" + b.user }); profiles.updateActive((p) => { p.depot = { ...(p.depot || {}), bought: { ...((p.depot || {}).bought || {}) } }; for (const id of ids) p.depot.bought["q:" + id] = { at: "2026-11-29T10:00:00.000Z", price: 50 }; return p; }); };
    const place = (b, pl, id) => { use(b); engine.startSync({ id: b.user, handle: "H" + b.user }); const next = Q.setPlace(profiles.getActive(), pl, id, []); if (!next) throw new Error("setPlace refused " + pl + " " + id); profiles.updateActive((q) => { q.preferences = { ...(q.preferences || {}), quarters: next }; return q; }); };
    const placesOn = (b) => Q.placesOf(all(b)[0]);
    const owner = { window: "win-chime", wall: "wall-fern", light: "light-lantern", library: "lib-ladder", desk: "desk-mug", floor: "floor-stove", pet: "pet-parrot", roof: "roof-birdhouse" };
    const desk = browser("desk-k"), phone = browser("phone-k");
    typeRun(desk);
    await signIn(desk, "ko");
    await signIn(phone, "ko");
    own(desk, Object.values(owner));
    own(phone, [...Object.values(owner), "shelf-crate"]);
    await sync(desk); await sync(phone);
    // Apart: the desktop is furnished, and the phone puts a shelf up.
    for (const [pl, id] of Object.entries(owner)) { place(desk, pl, id); await later(); }
    place(phone, "shelf", "shelf-crate");
    await sync(desk); await sync(phone); await sync(desk);
    const want = { ...owner, shelf: "shelf-crate" };
    const same = (got) => JSON.stringify(Object.keys(want).sort().map((k) => [k, got[k]])) === JSON.stringify(Object.keys(want).sort().map((k) => [k, want[k]]));
    chk(same(placesOn(phone)), "the phone shows the eight things placed on the desktop, and its own shelf", JSON.stringify(placesOn(phone)));
    chk(same(placesOn(desk)), "and the desktop keeps them all, with the phone's shelf", JSON.stringify(placesOn(desk)));
    // A place cleared on the phone is cleared on the desktop.
    place(phone, "roof", null);
    await sync(phone); await sync(desk);
    chk(!placesOn(desk).roof && placesOn(desk).desk === "desk-mug", "the birdhouse taken down on the phone comes down on the desktop, and nothing else does", JSON.stringify(placesOn(desk)));
    // A style on one step, and a kind, each on its own.
    const st = Q.STYLES.find((x) => x.step === 2);
    if (st) {
      use(desk); profiles.updateActive((p) => { p.depot.bought["q:" + st.id] = { at: "2026-11-29T10:00:00.000Z", price: 50 }; return p; });
      use(desk); engine.startSync({ id: "ko", handle: "Hko" });
      const nx = Q.setStyle(profiles.getActive(), 2, st.id);
      profiles.updateActive((q) => { q.preferences = { ...(q.preferences || {}), quarters: nx }; return q; });
      place(phone, "yard", null);
      await sync(desk); await sync(phone);
      chk(Q.styleOf(all(phone)[0], 2) && Q.styleOf(all(phone)[0], 2).id === st.id && same({ ...placesOn(phone), roof: "roof-birdhouse" }), "a style chosen on the desktop reaches the phone with every place as it was", JSON.stringify(all(phone)[0].preferences.quarters));
    }

    // The Art place (release 253): hung on the desktop while the phone,
    // apart, clears the yard; both reach both, and the art stays whole.
    {
      use(desk); engine.startSync({ id: "ko", handle: "Hko" });
      const art = { pieces: ["alps", "twilight"], frame: "frame-wood", every: "hour" };
      const nx = Q.setArt(profiles.getActive(), art);
      profiles.updateActive((q) => { q.preferences = { ...(q.preferences || {}), quarters: nx }; return q; });
      await later();
      place(phone, "pet", null);
      await sync(desk); await sync(phone); await sync(desk);
      const artOn = (b) => JSON.stringify(Q.artOf(all(b)[0]));
      chk(artOn(phone) === JSON.stringify(art) && artOn(desk) === JSON.stringify(art) && !placesOn(desk).pet && !placesOn(phone).pet && placesOn(phone).desk === "desk-mug",
        "the art hung on the desktop reaches the phone whole, and the pet's bed cleared on the phone comes down on both", artOn(phone));
      place(phone, "pet", "pet-parrot"); await sync(phone); await sync(desk);
    }

    // The phone opens a page a minute after its last look: it looks again.
    use(phone); await sync(phone);
    typeRun(desk); await sync(desk);
    place(desk, "roof", "roof-birdhouse"); await sync(desk);
    use(phone);
    engine.stopSync();
    const queued = [];
    globalThis.setTimeout = (fn) => { queued.push(fn); return 1; };
    try { engine.startSync({ id: "ko", handle: "Hko" }); } finally { globalThis.setTimeout = () => 0; }
    // Only the page's own timer may start the look: none queued, none made.
    if (queued.length) { for (const fn of queued) fn(); await engine.syncNow(); }
    chk(placesOn(phone).roof === "roof-birdhouse", "a page opened on the phone soon after its last look still brings the desktop's change", JSON.stringify(placesOn(phone)));

    // The time typed today counts both devices.
    typeRun(phone); await sync(phone);
    use(phone);
    const pd = all(phone)[0], dd = all(desk)[0];
    const day = Object.keys(pd.daily).sort().pop();
    const runsMs = (b) => all(b)[0].sessions.reduce((t, x) => t + (Number(x.ms) || 0), 0);
    const deskOwn = runsMs(desk);
    chk(pd.sessions.length === dd.sessions.length + 1 && pd.daily[day].timeMs === deskOwn + Number(pd.sessions[0].ms) && pd.daily[day].timeMs === runsMs(phone), "today's time on the phone is the sum of both devices' runs", `${pd.daily[day].timeMs} vs desktop ${deskOwn} and ${pd.sessions.length} runs`);
    use(phone);
    chk(typedTodayText(pd, day) === typedTodayText({ daily: { [day]: { timeMs: runsMs(phone) } } }, day), "and the card's line says it", typedTodayText(pd, day));

    // A profile too large for a closing tab's request is sent when the tab is hidden.
    for (let i = 0; i < 350; i++) typeRun(desk);
    await sync(desk);
    place(desk, "yard", null);
    place(desk, "roof", null);
    const before = requests.length;
    use(desk);
    engine.startSync({ id: "ko", handle: "Hko" });
    globalThis.document.visibilityState = "hidden";
    try { for (const fn of docListeners.visibilitychange || []) fn(); } finally { globalThis.document.visibilityState = "visible"; }
    await later(); await later();
    const puts = requests.slice(before).filter((r) => r.method === "PUT");
    const server = await blobOf("ko", all(desk)[0].id, getDevice(desk));
    chk(puts.length >= 1 && puts.every((r) => !r.keepalive) && !(server.preferences.quarters.places || {}).roof, "hidden, a large profile is still sent, as an ordinary request", JSON.stringify(puts.map((r) => r.keepalive)));

    // Release 248 sends every profile once from each device.
    const fresh = browser("laptop-k");
    await signIn(fresh, "ko");
    use(fresh); engine.stopSync(); fresh.ls.removeItem("tt:sync-pushed-248");
    engine.startSync({ id: "ko", handle: "Hko" });
    chk(Object.keys(JSON.parse(fresh.ls.getItem("tt:sync-dirty") || "{}")).length === all(fresh).length && !!fresh.ls.getItem("tt:sync-pushed-248"), "the first page of release 248 queues every profile in the account to be sent once");
    use(fresh); engine.stopSync(); fresh.ls.removeItem("tt:sync-dirty");
    engine.startSync({ id: "ko", handle: "Hko" });
    chk(!fresh.ls.getItem("tt:sync-dirty"), "and only once");

    // A place set before the place times keeps its old time when another changes.
    use(fresh);
    const T0 = "2026-11-20T08:00:00.000Z";
    const list = profiles.getProfiles();
    list[0].preferences = { ...list[0].preferences, quarters: { places: { desk: "desk-mug", wall: "wall-fern" } } };
    list[0].preferencesAt = { ...Object.fromEntries(Object.entries(list[0].preferencesAt || {}).filter(([k]) => !k.startsWith("quarters"))), quarters: T0, "quarters.places": T0 };
    profiles.saveProfiles(list);
    profiles.updateActive((q) => { q.preferences = { ...q.preferences, quarters: { places: { desk: "desk-mug" } } }; return q; });
    const ts = profiles.getActive().preferencesAt;
    chk(ts["quarters.places.desk"] === T0 && ts["quarters.places.wall"] > T0 && ts["quarters.places"] > T0, "a change to one place stamps it, and the place left alone keeps the time it had", JSON.stringify(ts));
  }

  /* ============================================================ L */
  console.log("\nL. The dictionary's schedule, a place in a class or a family, and progress links' keys, on every device");
  {
    const dict = await import("../src/assets/js/engine/dictionary.js");
    const DR = await import("../src/assets/js/dictionary-review.js");
    const { placeStore } = await import("../src/assets/js/social/places.js");
    const PK = await import("../src/assets/js/social/progress-keys.js");
    const D = 86400000;
    const desk = browser("desk-l"), phone = browser("phone-l");
    typeRun(desk);
    await signIn(desk, "lo");
    await signIn(phone, "lo");
    const X = all(desk)[0].id;
    chk(all(phone)[0].id === X, "one profile on both");

    // The dictionary: a schedule kept on the desktop before release 249.
    const t0 = Date.now() - 2 * D;
    use(desk);
    desk.ls.setItem(dict.REVIEW_KEY, JSON.stringify({ lucid: { step: 0, due: t0 + D, len: "short" }, crisp: { step: 1, due: t0 + 3 * D, len: "long" } }));
    engine.startSync({ id: "lo", handle: "Hlo" });
    const st = DR.reviewStore();
    chk(Object.keys(dict.readReview(st)).sort().join() === "crisp,lucid" && desk.ls.getItem(DR.MOVED_KEY) === "1", "the desktop's schedule moves into the profile on the first load", JSON.stringify(all(desk)[0].dictionaryReview));
    const r1 = dict.recordReview({ id: "bear", len: "medium" }, 60, true, Date.now(), DR.reviewStore());
    chk(r1.what === "missed", "a word missed on the desktop goes on the schedule");
    await sync(desk); await sync(phone);
    use(phone);
    chk(Object.keys(dict.readReview(DR.reviewStore())).sort().join() === "bear,crisp,lucid" && JSON.parse(phone.ls.getItem(dict.REVIEW_KEY) || "{}").bear, "the phone has all three, and its early script's copy too", phone.ls.getItem(dict.REVIEW_KEY));
    // The phone passes lucid's last review: learned.
    use(phone); engine.startSync({ id: "lo", handle: "Hlo" });
    profiles.updateActive((p) => { p.dictionaryReview.lucid = { step: 2, due: Date.now() - 1000, len: "short", at: p.dictionaryReview.lucid.at }; return p; });
    const r2 = dict.recordReview({ id: "lucid", len: "short" }, 99, true, Date.now(), DR.reviewStore());
    chk(r2.what === "learned", "the phone learns lucid");
    await sync(phone); await sync(desk);
    use(desk);
    chk(!dict.readReview(DR.reviewStore()).lucid && dict.readReview(DR.reviewStore()).bear, "and it leaves the desktop's schedule too", JSON.stringify(all(desk)[0].dictionaryReview));

    // A place in a class kept on the desktop before release 249.
    const place = { pupil: "p".repeat(16), key: "k".repeat(43), name: "Quiet Otters", me: "Amber Heron", work: null };
    use(desk);
    desk.ls.setItem("tt:classes", JSON.stringify({ v: 1, places: { [X]: place } }));
    engine.startSync({ id: "lo", handle: "Hlo" });
    const deskClass = placeStore("tt:classes", "class");
    chk(JSON.stringify(deskClass.keptPlace()) === JSON.stringify(place) && !desk.ls.getItem("tt:classes"), "the desktop's place in a class moves into the profile, and the old key goes");
    const at0 = all(desk)[0].memberships.class.at;
    deskClass.keepPlace({ ...place, work: { id: "w".repeat(16), at: "2026-11-30T08:00:00Z", work: { kind: "training" } } });
    chk(all(desk)[0].memberships.class.at === at0, "the service's latest work changes the place, not when it was joined");
    await sync(desk); await sync(phone);
    use(phone);
    const phoneClass = placeStore("tt:classes", "class");
    chk(phoneClass.keptPlace() && phoneClass.keptPlace().key === place.key, "the phone is in the class too, with the same key");
    // A family joined on the phone, then the class left there.
    use(phone); engine.startSync({ id: "lo", handle: "Hlo" });
    placeStore("tt:families", "family").keepPlace({ family: "f1", account: "lo", name: "Bright Lantern", me: "Calm Finch", goal: 60, work: null });
    phoneClass.keepPlace(null);
    await sync(phone); await sync(desk);
    use(desk);
    chk(placeStore("tt:classes", "class").keptPlace() === null, "leaving the class on the phone leaves it on the desktop");
    chk((placeStore("tt:families", "family").keptPlace() || {}).family === "f1", "and the family joined on the phone is the desktop's too");

    // Progress links' keys (the account's copy is folded by sync/keep.js).
    use(desk);
    // A link made ten days ago: it ends in twenty (links last 30 days).
    const ends = new Date(Date.now() + 20 * D).toISOString().slice(0, 10);
    desk.ls.setItem(PK.STORE_KEY, JSON.stringify({ v: 1, links: { [X]: { code: "a".repeat(12), token: "T".repeat(43), expires: ends }, other: { code: "b".repeat(12), token: "U".repeat(43), expires: ends } } }));
    const deskCopy = { progress: PK.progressView([X]) };
    chk(deskCopy.progress.length === 1 && deskCopy.progress[0].k === "T".repeat(43) && deskCopy.progress[0].at, "a link made before release 249 goes to the account with its key, and only for a profile in it", JSON.stringify(deskCopy.progress));
    use(phone);
    chk(PK.foldProgress([deskCopy], [X]) && PK.readStore().links[X].token === "T".repeat(43), "the phone holds the key, so it can withdraw the link");
    chk(!PK.foldProgress([{ progress: [{ ...deskCopy.progress[0], p: "elsewhere" }] }], [X]), "a key for a profile not in this account is not taken");
    const s = PK.readStore();
    const had = s.links[X];
    delete s.links[X];
    s.gone[X] = { code: had.code, at: new Date(Date.now() + 1000).toISOString(), expires: had.expires };
    PK.writeStore(s);
    const phoneCopy = { progress: PK.progressView([X]) };
    use(desk);
    chk(PK.foldProgress([phoneCopy], [X]) && !PK.readStore().links[X] && PK.readStore().gone[X], "withdrawn on the phone, the desktop forgets the key");
    use(phone);
    chk(!PK.foldProgress([deskCopy], [X]) && !PK.readStore().links[X], "and the desktop's older copy cannot bring it back");
  }

  /* ============================================================ M */
  console.log("\nM. The keyboard's builds on two devices (release K3)");
  {
    const KB = await import("../src/assets/js/keyboards/build.js");
    const pause = () => new Promise((r) => realSetTimeout(r, 8));
    const desk = browser("desk-m"), phone = browser("phone-m");
    typeRun(desk);
    await signIn(desk, "mo");
    await signIn(phone, "mo");
    const X = all(desk)[0].id;
    const put = async (b, mut) => { use(b); engine.startSync({ id: "mo", handle: "Hmo" }); profiles.updateActive((p) => { p.preferences = p.preferences || {}; p.preferences.keyboard = mut(p.preferences.keyboard); return p; }); await pause(); };
    const kb = (b) => (all(b).find((p) => p.id === X).preferences || {}).keyboard;
    const two = { active: "b1", builds: [{ id: "b1", name: "Everyday", parts: [], settings: {} }, { id: "b2", name: "Morning", parts: [], settings: { feel: "clicky" } }] };
    await put(desk, () => two);
    await sync(desk); await sync(phone);
    chk(JSON.stringify(kb(phone)) === JSON.stringify(two), "builds made on the desktop are the phone's too", JSON.stringify(kb(phone)));
    const st = all(phone).find((p) => p.id === X).preferencesAt;
    chk(!!st.keyboard && !!st["keyboard.builds"] && !!st["keyboard.active"], "the change is stamped, as a whole and by its parts", JSON.stringify(Object.keys(st).filter((k) => k.startsWith("keyboard"))));

    // Apart: the desktop edits a build, the phone picks the other to type on. Both stay.
    await put(desk, (k) => KB.withSetting(k, "b1", { form: "alice" }));
    await put(phone, (k) => KB.withActive(k, "b2"));
    await sync(desk); await sync(phone); await sync(desk);
    const d1 = kb(desk), p1 = kb(phone);
    chk(JSON.stringify(d1) === JSON.stringify(p1) && d1.active === "b2" && d1.builds[0].settings.form === "alice", "a build edited on one device and another picked on the other, while apart, both stay", JSON.stringify(d1));

    // Apart: both edit the list. The later change wins, whole, and both devices end the same.
    await put(phone, (k) => KB.withSetting(k, "b2", { depth: "deep" }));
    await put(desk, (k) => KB.withSetting(k, "b2", { depth: "shallow" }));
    await sync(phone); await sync(desk); await sync(phone);
    chk(JSON.stringify(kb(desk)) === JSON.stringify(kb(phone)) && kb(phone).builds[1].settings.depth === "shallow", "two edits of the builds while apart: the later wins, and the devices agree", JSON.stringify(kb(phone).builds[1]));

    // A build deleted on one device while the other picks it: the fold keeps an active build that exists.
    await put(phone, (k) => KB.withoutBuild(k, "b2"));
    await pause();
    await put(desk, (k) => KB.withActive({ ...k, builds: k.builds }, "b2"));
    await sync(phone); await sync(desk); await sync(phone);
    const e1 = kb(desk), e2 = kb(phone);
    chk(JSON.stringify(e1) === JSON.stringify(e2) && e1.builds.some((b) => b.id === e1.active) && e1.builds.length <= 6, "an active build that was deleted elsewhere falls to one that exists, on both devices", JSON.stringify(e1));

    // A copy that holds more than six, or the same build twice, is cleaned by the fold.
    const messy = { active: "b1", builds: Array.from({ length: 9 }, (_, i) => ({ id: i < 2 ? "b1" : "q" + i, name: "Evening", parts: [], settings: { form: "split" } })) };
    await put(desk, () => messy);
    await sync(desk); await sync(phone);
    const c1 = kb(phone);
    chk(c1.builds.length === 6 && new Set(c1.builds.map((b) => b.id)).size === 6 && new Set(c1.builds.map((b) => b.name)).size === 6, "a list of more than six, or with a build twice, comes out as six different builds", JSON.stringify(c1.builds.map((b) => b.id + b.name)));
  }
} catch (e) {
  chk(false, "the run completed", (e && e.stack) || String(e));
}

console.log(`\n${pass} passed, ${fail} failed`);
realSetTimeout(() => process.exit(fail ? 1 : 0), 0);
