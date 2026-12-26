#!/usr/bin/env node
/* check-speaks: each profile chooses whether it speaks for the account
   (src/assets/js/social/speaks.js).

   A. The rules: who speaks, with one profile, with several nobody has
      said anything of, with a choice made, with two devices that each
      settled; and what is settled.
   B. Every writing route of the account service is the profile's
      (net/profile-routes.js) or the account's (ACCOUNT below), and never
      both, so a new route has to say which it is.
   C. The pages, the words and, without accounts, none of it.
   Browser (BASE_URL, a build with accounts; the service is answered by
   the gate itself, and every request is read):
   D. Two people, one account: the first profile's doings go out, the
      second's do not, either way round; what the second page shows.
   E. The choice not settled: what a run earned is kept, and goes once it
      is, or does not.
   F. The notice, the switches, a new profile's question, one profile.

   Usage: node scripts/check-speaks.mjs
          BASE_URL=http://localhost:8885 node scripts/check-speaks.mjs */
import { existsSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { extractRoutes } from "./lib/accounts-routes.mjs";
import { profileRoute, PROFILE_ROUTES } from "../src/assets/js/net/profile-routes.js";
import { settled, stateOf } from "../src/assets/js/social/speaks.js";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const SITE = join(ROOT, "_site");
const B = (process.env.BASE_URL || "").replace(/\/$/, "");
const J = JSON.stringify;
let pass = 0, fail = 0;
const chk = (ok, n, x = "") => { console.log(`  ${ok ? "PASS" : "FAIL"}  ${n}${!ok && x ? "  " + x : ""}`); ok ? pass++ : fail++; };
const read = (p) => readFileSync(join(ROOT, p), "utf8");

console.log("## A. Who speaks");
{
  const U = "u-1";
  const P = (id, speaks, more = {}) => ({ id, name: id, nameAt: "x", lifetime: { sessions: more.runs ?? 5 }, preferences: speaks ? { speaks } : {}, preferencesAt: more.at ? { speaks: more.at } : {}, ...(more.sync ? { sync: more.sync } : {}) });
  const all = (list, page = null, uid = U) => list.map((p) => stateOf(p, list, uid, page)).join();
  chk(all([P("a")]) === "yes", "one profile speaks, with nothing said");
  chk(all([P("a"), P("b")]) === "waiting,waiting", "two that have said nothing both wait");
  chk(all([P("a"), P("b")], "b") === "waiting,yes", "but for the one the public page is published from");
  chk(all([P("a", "yes"), P("b")]) === "yes,no" && all([P("a"), P("b", "no")]) === "yes,no" && all([P("a", "no"), P("b", "no")]) === "no,no" && all([P("a", "yes"), P("b", "yes")]) === "yes,yes", "a choice holds, for one, none, or both");
  chk(all([P("a", "auto-yes", { at: "2026-12-22T02:00:00.000Z" }), P("b", "auto-yes", { at: "2026-12-22T01:00:00.000Z" })]) === "no,yes", "two devices settled apart: the earlier stands on both");
  chk(all([P("a"), P("b", "", { sync: { mode: "account", account: "u-2" } })]) === "yes,no", "a profile in another person's account never speaks for this one, and counts for nothing here");
  chk(all([P("a"), { id: "d", name: "Default", lifetime: { sessions: 0 }, preferences: {} }]).startsWith("yes"), "a Default nobody has used makes no second person");
  chk(all([P("a"), P("b")], null, null) === "yes,yes", "signed out there is nothing to hold back");
  const s = (list, o) => J(settled(list, U, o));
  chk(s([P("a")]) === "null" && s([P("a", "yes"), P("b", "no")]) === "null", "nothing to settle with one profile, or with all said");
  chk(s([P("a", "", { runs: 900 }), P("b"), P("c")], { page: "b", opened: "c" }) === J({ a: "auto-no", b: "auto-yes", c: "auto-no" }), "the public page's profile, however few its runs");
  chk(s([P("a", "", { runs: 900 }), P("b")], { opened: "b" }) === J({ a: "auto-no", b: "auto-yes" }), "with no page, the one open at the first sign-in");
  chk(s([P("a", "", { runs: 9 }), P("b", "", { runs: 10 })], { page: "gone" }) === J({ a: "auto-no", b: "auto-yes" }), "or else the one with the most runs");
  const here = { sync: { mode: "local" } };
  chk(s([P("a"), P("b", "", { ...here, runs: 900 })], { opened: "b" }) === J({ a: "auto-yes", b: "auto-no" }), "a pupil's or member's profile, kept on this device only, is not chosen for being open or for its runs");
  chk(s([P("a", "", here), P("b", "", here)], { opened: "b" }) === J({ a: "auto-no", b: "auto-yes" }), "unless every profile here is kept so");
  chk(s([P("a", "yes"), P("b")], { page: "b" }) === J({ b: "auto-no" }), "a profile that arrives later waits, when another speaks already");
}

/* The account's own business, whichever profile is open: signing in,
   settings, people, messages, the keeping of profiles, and what is sent
   without the account. */
const ACCOUNT = [
  /^\w+ \/auth\//, /^\w+ \/sync\//, /^\w+ \/(blocks|friends|messages|board|votes|push|help|coach|support|progress|classes|pupils|families|family-members|join|totals|suggest)(\/|$)/,
  /^PUT \/(honors|rating)\/public$/, /^PUT \/(leagues|rival)$/, /^PUT \/lb\/(posting|stars)$/, /^DELETE \/lb\/me$/, /^POST \/lb\/report$/,
  /^(PUT|DELETE) \/me\/public$/, /^(PUT|DELETE) \/teams\/me$/, /^DELETE \/rival\/pair$/, /^(POST \/partner|DELETE \/partner\/:handle)$/,
  /^DELETE \/feed\/:id$/, /^PUT \/feed\/prefs$/, /^POST \/inbox\/(seen|phrase|:id\/reply)$/, /^PUT \/inbox\/prefs$/, /^DELETE \/inbox\/:id$/,
  /^PUT \/duels\/(daily\/sharing|listing|recording|rematches|standing\/switch|open\/:code\/listed)$/, /^POST \/duels\/:id\/decline$/,
  /^PUT \/live\/([a-z]+-switch|watch|race\/:id\/(open|board))$/, /^POST \/live\/(guest|guest-make|guest-race|guest-race\/run|record)$/, /^POST \/play\/(guest|room\/:code\/proof)$/,
  /^POST \/groups$/, /^DELETE \/groups\/:id(\/(boss|reading|members\/:handle))?$/, /^POST \/groups\/:id\/(invite|join|name|reading)$/, /^PUT \/groups\/(counting|:id\/(color|league))$/,
  /^POST \/(brackets|relays)\/:id\/leave$/, /^(POST \/together|POST \/together\/:id\/join|DELETE \/together\/:id)$/, /^POST \/exchanges\/:id\/leave$/, /^POST \/wishlist\/shown$/,
];
console.log("\n## B. Every writing route is the profile's or the account's");
{
  /* The rooms' own router lists its routes at its top (play/routes.ts). */
  const rooms = [...read("workers/api/src/play/routes.ts").matchAll(/^\s+(POST|PUT|DELETE)\s+(\/play\/\S+)/gm)].map(([, method, path]) => ({ method, path: path.replace(/<\w+>/g, ":code") }));
  const routes = [...extractRoutes(), ...rooms].filter((r) => r.method !== "GET" && !r.path.startsWith("/desk"));
  const said = routes.map((r) => ({ key: `${r.method} ${r.path}`, profile: profileRoute(r.method, r.path.replace(/:\w+/g, "x1")), account: ACCOUNT.some((re) => re.test(`${r.method} ${r.path}`)) }));
  const none = said.filter((x) => !x.profile && !x.account).map((x) => x.key), both = said.filter((x) => x.profile && x.account).map((x) => x.key);
  chk(routes.length > 150 && !none.length, `all ${routes.length} say which they are`, `in neither list: ${none.join(", ")}`);
  chk(!both.length, "and none is in both", both.join(", "));
  const idle = PROFILE_ROUTES.filter(([m, re]) => !routes.some((r) => r.method === m && re.test(r.path.replace(/:\w+/g, "x1"))));
  chk(!idle.length, "every line of the profile's list is a route there is", idle.map(([m, re]) => `${m} ${re}`).join(", "));
  chk(!profileRoute("GET", "/me/picture") && profileRoute("POST", "/service/run?x=1") === "count", "reading is never held, and a query changes nothing");
  chk(/async function request\(path, init, headers\) \{\n  const asked = mayGo\(path, init\);\n  if \(asked\) await asked;\n/.test(read("src/assets/js/net/api.js")), "and the one door asks before each request");
}

const html = (p) => { const f = join(SITE, p); return existsSync(f) ? readFileSync(f, "utf8") : ""; };
const API = ((html("index.html").match(/<meta\b[^>]*\bname=["']?gt-api["']?[^>]*>/i) || [""])[0].match(/\bcontent=["']?([^"'\s>]+)/i) || [])[1] || null;
console.log("\n## C. The words");
if (!existsSync(join(SITE, "index.html"))) console.log("  (no _site: skipped)");
else {
  const guide = html("guide/profiles/index.html"), priv = html("privacy/index.html");
  if (API) {
    chk(/id=["']?speaks\b/.test(html("you/account/index.html")) && /Profiles that speak for your account/.test(html("you/account/index.html")), "the switches are on You, Account");
    chk(/Several people on one computer/.test(guide) && /This does not lock the account/.test(guide), "the guide says what it is for, and what it does not do");
    chk(/A browser that is signed in is open to anyone who uses it/.test(priv) && /Turning a profile off deletes nothing already published/.test(priv), "and so does the privacy page");
  } else {
    chk(!/speaks? for (your|the) account/i.test(guide + priv + html("settings/profile-and-data/index.html")), "without accounts, none of it is said");
  }
}

if (!B || !API) console.log(`\n(${B ? "a build without accounts" : "BASE_URL not set"}: the browser checks are skipped)`);
else {
  const { chromium } = await import("./lib/gate-browser.mjs");
  const browser = await chromium.launch();
  const errors = [];
  const cors = { "access-control-allow-origin": new URL(B).origin, "access-control-allow-credentials": "true", "access-control-allow-headers": "Content-Type", "access-control-allow-methods": "GET,POST,PUT,DELETE" };
  const ME = { id: "u-1", handle: "QuietOtter123" };
  /* `page`: the public page's profile the service names, null for no page,
     or "down" when it does not answer. */
  async function open({ profiles, active, page = null, url = "/you/items/", hint = true, width = 390 }) {
    const ctx = await browser.newContext({ viewport: { width, height: 844 }, serviceWorkers: "block" });
    const p = await ctx.newPage(), asked = [], S = { page };
    p.on("pageerror", (e) => errors.push(String(e).slice(0, 200)));
    await ctx.route(`${API}/**`, async (r) => {
      const q = r.request(), m = q.method(), u = new URL(q.url());
      const say = (body, status = 200) => r.fulfill({ status, contentType: "application/json", headers: cors, body: J(body) });
      if (m === "OPTIONS") return r.fulfill({ status: 204, headers: cors });
      let body = null; try { body = q.postDataJSON(); } catch { body = null; }
      asked.push({ m, path: u.pathname, q: u.search, body });
      if (u.pathname === "/auth/me") return say({ user: ME, expiresAt: new Date(Date.now() + 864e5).toISOString() });
      if (u.pathname === "/sync") return say({ profiles: [], rev: "1", deleted: [] });
      if (u.pathname.startsWith("/sync")) return say({ ok: true });
      if (u.pathname === "/me/public") return S.page === "down" ? say({ error: "x" }, 503) : say(m === "GET" ? { public: !!S.page, off: !S.page, profileId: S.page, handle: ME.handle } : { public: true, handle: ME.handle });
      if (u.pathname === "/me/rank") return say({ rankNo: 9, held: {} });
      if (u.pathname === "/inbox/count") return say({ unseen: 0, groups: 0 });
      if (/^\/(me|feed|service)/.test(u.pathname)) return say({ ok: true });
      return say({ error: "not_found", message: "No such endpoint." }, 404);
    });
    await p.goto(`${B}/privacy/`, { waitUntil: "load" });
    await p.evaluate(async ([profiles, active, me, pub]) => {
      const m = await import("/assets/js/profiles.js");
      const made = profiles.map((x) => { const q = m.newProfile(x.name); q.id = x.id; q.nameAt = "2026-01-01T00:00:00.000Z"; q.lifetime.sessions = x.runs || 5; q.sync = { mode: "account", account: me.id, base: {}, seen: {} }; q.preferences = { ...q.preferences, picture: x.pic || "m:head:grin:teal", ...(x.speaks ? { speaks: x.speaks } : {}) }; return q; });
      m.saveProfiles(made); m.setActiveId(active);
      if (pub) localStorage.setItem("tt:public-profile", JSON.stringify({ account: me.id, on: true, profileId: pub, sent: null }));
      localStorage.setItem("tt:session.v1", JSON.stringify({ user: me, expiresAt: new Date(Date.now() + 864e5).toISOString(), lastVerifiedAt: new Date().toISOString() }));
    }, [profiles, active, ME, hint && page && page !== "down" ? page : null]);
    asked.length = 0;
    await p.goto(`${B}${url}`, { waitUntil: "load" });
    return { ctx, p, asked, S };
  }
  /* What a run ends with, as the typing page says it. */
  const run = (p) => p.evaluate(async () => {
    window.dispatchEvent(new CustomEvent("gt:run-recorded", { detail: { id: "x", mode: "words", best: 44, earned: ["first-session"] } }));
    (await import("/assets/js/service-report.js")).reportService({ activeMs: 60000, acc: 98, keys: 250 });
  });
  const mine = (asked) => [...new Set(asked.filter((a) => profileRoute(a.m, a.path)).map((a) => `${a.m} ${a.path}`))].sort();
  const TWO = [{ id: "p-one", name: "Mornings", runs: 9, pic: "m:head:grin:teal" }, { id: "p-two", name: "Evenings", runs: 900, pic: "m:head:grin:red" }];
  const choice = (p) => p.evaluate(async () => Object.fromEntries((await import("/assets/js/profiles.js")).getProfiles().map((x) => [x.id, (x.preferences || {}).speaks || ""])));

  console.log("\n## D. Two people, one account");
  {
    const said = [{ ...TWO[0], speaks: "yes" }, { ...TWO[1], speaks: "no" }];
    const a = await open({ profiles: said, active: "p-one", page: "p-one" });
    await a.p.waitForTimeout(1500); await run(a.p); await a.p.waitForTimeout(3500);
    const went = mine(a.asked);
    chk(["POST /feed", "POST /service/run", "PUT /me/picture", "PUT /me/rank"].every((x) => went.includes(x)), "the profile that speaks: its picture, rank, points and runs go out", J(went));
    await a.ctx.close();
    const b = await open({ profiles: said, active: "p-two", page: "p-one" });
    await b.p.waitForTimeout(1500); await run(b.p); await b.p.waitForTimeout(3500);
    chk(mine(b.asked).length === 0 && b.asked.some((x) => x.path.startsWith("/sync")), "the one that does not: none of them is asked for, and it still syncs", J(mine(b.asked)));
    const here0 = (x) => x.asked.filter((y) => y.path === "/inbox/count").map((y) => y.q);
    chk(here0(b).length > 0 && here0(b).every((q) => q === "?here=0") && here0(a).length > 0 && here0(a).every((q) => !q), "the inbox is counted for both, and only the one that speaks says the account is here", J([here0(a), here0(b)]));
    const here = await b.p.evaluate(async () => {
      const [m, w, h, purse, posting] = await Promise.all(["profiles", "social/worn", "share/share-handle", "social/purse-kept", "lb/posting"].map((x) => import(`/assets/js/${x}.js`)));
      return { rank: ((m.getActive().skill || {}).kept || {}).n || 0, mine: w.myCodename(), share: h.shareHandle(), purse: purse.uid(), posting: posting.postingOn("u-1"), line: posting.offHtml() };
    });
    chk(J([here.rank, here.mine, here.share, here.purse, here.posting]) === J([0, "", null, null, false]), "it takes no rank from the account, a shared run names nobody, and the coins are its own", J(here));
    chk(/^Not posted: Evenings does not speak for your account\. <a href="\/you\/account\/#speaks"/.test(here.line), "a results card says it in the one line where a post would be", here.line);
    for (const url of ["/ranked/", "/race/"]) {
      await b.p.goto(`${B}${url}`, { waitUntil: "load" });
      await b.p.waitForSelector("#speaks-line", { timeout: 8000 }).catch(() => {});
      const l = await b.p.evaluate(() => { const x = document.getElementById("speaks-line"); return x && { t: x.querySelector("p").textContent, b: [...x.querySelectorAll("a,button")].map((y) => y.textContent), wide: document.documentElement.scrollWidth > innerWidth }; });
      chk(l && l.t === "Evenings does not speak for your account. Nothing you do here counts for it." && J(l.b) === J(["Change to Mornings", "Choose who speaks"]) && !l.wide, `${url} says so and offers to change`, J(l));
    }
    b.asked.length = 0;
    await b.p.goto(`${B}/practice/?ranked=words-50`, { waitUntil: "load" });
    await b.p.waitForSelector("#tt-ranked-title", { timeout: 8000 }).catch(() => {});
    chk((await b.p.textContent("#tt-ranked-title").catch(() => "")) === "Evenings does not speak for your account" && !mine(b.asked).length, "a ranked run is not begun: the page says why, and no ticket is asked for", J(mine(b.asked)));
    await Promise.all([b.p.waitForNavigation({ timeout: 10000 }).catch(() => {}), b.p.click("[data-open-speaker]")]);
    chk(await b.p.evaluate(async () => (await import("/assets/js/profiles.js")).getActiveId()) === "p-one", "Change to Mornings opens that profile");
    await b.ctx.close();
  }

  console.log("\n## E. Before it is settled");
  {
    for (const [who, goes] of [["p-one", true], ["p-two", false]]) {
      const x = await open({ profiles: TWO, active: who, page: "down" });
      await x.p.waitForTimeout(1000); await run(x.p); await x.p.waitForTimeout(6000);
      const kept = await x.p.evaluate(() => JSON.parse(localStorage.getItem("tt:held-for-account") || "[]").map((h) => h.path).sort());
      chk(!mine(x.asked).length && J(kept) === J(["/feed", "/feed", "/service/run"]) && J(await choice(x.p)) === J({ "p-one": "", "p-two": "" }), `${who}, the service silent: nothing goes, nothing is chosen, and the run's points and news are kept`, J([mine(x.asked), kept]));
      x.S.page = "p-one"; x.asked.length = 0;
      await x.p.reload({ waitUntil: "load" });
      await x.p.waitForFunction(() => !localStorage.getItem("tt:held-for-account"), null, { timeout: 15000 }).catch(() => {});
      await x.p.waitForTimeout(1500);
      const now = mine(x.asked);
      chk(J(await choice(x.p)) === J({ "p-one": "auto-yes", "p-two": "auto-no" }), `${who}: once it answers, the public page's profile speaks, though the other has more runs`, J(await choice(x.p)));
      chk(await x.p.evaluate(() => localStorage.getItem("tt:held-for-account")) === null && (goes ? x.asked.filter((a) => ["/feed", "/service/run"].includes(a.path)).length === 3 : !now.length), goes ? "and what was kept goes, once" : "and what was kept by the other does not", J(now));
      await x.ctx.close();
    }
    const h = await open({ profiles: TWO, active: "p-one", page: "p-one" });
    await h.p.evaluate(() => 0);
    h.S.page = "down";
    await run(h.p); await h.p.waitForTimeout(3000);
    chk(mine(h.asked).includes("POST /service/run"), "the page's own profile, known to this browser, never waits", J(mine(h.asked)));
    await h.ctx.close();
  }

  console.log("\n## F. The notice, the switches, a new profile, one profile");
  for (const width of [390, 1440]) {
    const x = await open({ profiles: TWO, active: "p-two", page: "p-one", width, hint: false });
    await x.p.waitForSelector("#speaks-notice[open]", { timeout: 12000 }).catch(() => {});
    const n = await x.p.evaluate(() => { const d = document.getElementById("speaks-notice"); return d && { h: d.querySelector("h2").textContent, rows: [...d.querySelectorAll("li")].map((l) => [l.textContent, l.querySelector("input").checked]), inside: d.scrollWidth <= d.clientWidth, low: [...d.querySelectorAll("li label, button")].filter((y) => y.getBoundingClientRect().height < 44).length }; });
    chk(n && n.h === "Mornings speaks for your account" && J(n.rows) === J([["Evenings", false]]) && n.inside && !n.low, `${width} px: the notice names who speaks, with a switch for the other`, J(n));
    await x.p.click("#speaks-notice li label");
    chk(J(await choice(x.p)) === J({ "p-one": "auto-yes", "p-two": "yes" }), "turned on there, both speak", J(await choice(x.p)));
    await x.p.click("#speaks-notice .btn--primary");
    await x.p.goto(`${B}/you/account/`, { waitUntil: "load" });
    await x.p.waitForSelector("#speaks:not([hidden])", { timeout: 10000 }).catch(() => {});
    await x.p.waitForTimeout(5000);
    const acc = await x.p.evaluate(() => ({ rows: [...document.querySelectorAll("#speaks-profiles li")].map((l) => [l.textContent, l.querySelector("input").checked]), again: !!document.getElementById("speaks-notice") }));
    chk(J(acc) === J({ rows: [["Mornings", true], ["Evenings", true]], again: false }), "it shows once, and the switches are on You, Account", J(acc));
    await x.p.focus('#speaks-profiles li[data-id="p-two"] input');
    await x.p.keyboard.press("Space");
    await x.p.waitForTimeout(400);
    chk((await choice(x.p))["p-two"] === "no" && await x.p.evaluate(() => !!document.activeElement.closest('#speaks-profiles li[data-id="p-two"]')), "a switch works from the keyboard, and keeps the focus");
    await x.ctx.close();
  }
  {
    const x = await open({ profiles: TWO, active: "p-two", page: "p-one", url: "/you/account/", hint: false });
    await x.p.waitForFunction(() => /^auto-/.test((JSON.parse(localStorage.getItem("tt:profiles") || "[]")[0].preferences || {}).speaks || ""), null, { timeout: 12000 }).catch(() => {});
    await x.p.waitForTimeout(1500);
    chk(J(await choice(x.p)) === J({ "p-one": "auto-yes", "p-two": "auto-no" }) && await x.p.isVisible("#speaks") && !(await x.p.$("#speaks-notice")), "no notice opens over You, Account, where the switches are", J(await choice(x.p)));
    await x.ctx.close();
  }
  for (const [press, want] of [["[data-ok]", "yes"], ["[data-cancel]", "no"]]) {
    const x = await open({ profiles: [TWO[0]], active: "p-one", page: "p-one", url: "/settings/profile-and-data/" });
    /* The button may be pressed before the page's script has it. */
    for (let i = 0; i < 6 && !(await x.p.$("#prompt-modal[open]")); i++) { await x.p.click("#profile-add"); await x.p.waitForTimeout(700); }
    await x.p.fill("#prompt-modal [data-input]", "Evenings");
    await x.p.click("#prompt-modal [data-ok]");
    await x.p.waitForSelector("#confirm-modal[open]", { timeout: 5000 }).catch(() => {});
    const q = await x.p.textContent("#confirm-modal h2").catch(() => "");
    await Promise.all([x.p.waitForNavigation({ timeout: 10000 }).catch(() => {}), x.p.click(`#confirm-modal ${press}`)]);
    const c = Object.values(await choice(x.p));
    chk(q === "Is Evenings for you or for someone else?" && J(c) === J(["yes", want]), `a new profile, ${want === "yes" ? "for me" : "for someone else"}: ${want === "yes" ? "it speaks" : "it does not"}, and the first goes on speaking`, J([q, c]));
    await x.ctx.close();
  }
  {
    const x = await open({ profiles: [TWO[0]], active: "p-one", page: "p-one", url: "/privacy/" });
    await Promise.all([x.p.waitForURL("**/classes/join/", { timeout: 15000 }).catch(() => {}), x.p.evaluate(() => { import("/assets/js/social/not-you.js").then((m) => m.notYou({ say() {} })); })]);
    const c = Object.values(await choice(x.p));
    chk(J(c) === J(["yes", "no"]), "a pupil's new profile in a class does not speak, and the first goes on speaking", J(c));
    await x.ctx.close();
  }
  {
    const x = await open({ profiles: [TWO[0]], active: "p-one", page: "p-one", url: "/you/account/" });
    await x.p.waitForTimeout(5000);
    chk(!(await x.p.isVisible("#speaks")) && !(await x.p.$("#speaks-notice")) && J(await choice(x.p)) === J({ "p-one": "" }) && mine(x.asked).includes("PUT /me/picture"), "one profile: no switch, no notice, nothing written, and all of it goes out as before", J([await choice(x.p), mine(x.asked)]));
    await x.ctx.close();
  }
  chk(errors.length === 0, "no page error", errors.join(" | "));
  await browser.close();
}
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
