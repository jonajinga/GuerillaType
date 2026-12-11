#!/usr/bin/env node
/* A private progress link (release 73; plans/social.md, section 6, and
   plans/boards.md, "Release 73, a private progress link"). The plan's
   gate: the snapshot holds only the allowed parts, is deleted on
   Withdraw, and expires. The account service's routes are tested in
   workers/api/test/progress.test.ts; this holds the shared rules, the
   service's source, the Pages Function and the pages.

   Node only, always:
     R. The rules (social/progress-link.js): a snapshot is speed,
        accuracy, days practiced and at most five weakest keys, each one
        character, and nothing else; text, keystrokes, a name, a run
        list or a field inside a key is refused, not dropped. Codes,
        keys, dates and the words for a key.
     B. The snapshot as the browser builds it (stats/progress-snapshot.
        js): the last 30 runs that count, the days practiced, the five
        weakest keys; nothing of a run's text, its mode, its time of day
        or a text of your own, though the profile holds all of them; no
        snapshot at all with no run.
     W. The service (workers/api/src/progress/routes.ts and migration
        0045): it keeps the code, the key's hash, the snapshot, the day
        and the end, and nothing else; it reads no session; GET is never
        cached; Withdraw deletes the row; a link past its end is gone at
        once and swept within the hour; the routes are wired.
     F. The Pages Function (functions/p/[[code]].js): the /p/ shell for
        any code, never cached, noindex, no referrer; the site's 404
        where there is no shell; /p and /p/* routed to it.
     M. The markup: both pages and the Stats row only in the build with
        accounts; the link's page has no analytics and is out of the
        sitemap; nothing is sent until Make a link is pressed. The
        privacy page's sentences are as pinned here (a sentence a gate
        pins changes with the gate).

   In a browser, with BASE_URL (the build served), in whichever mode the
   site was BUILT (read from the gt-api tag):
     O. Accounts off: no Share my progress on Stats, no page for it or
        for a link, and the privacy page says nothing of one.
     S. Accounts on, the service stood in by this script (page.route),
        with the shared rules: opening the page asks only GET /progress;
        Make a link sends a snapshot of exactly the allowed parts, without
        a cookie, and shows the link and its end; the link's page shows
        "A typist's progress", the numbers and the weakest keys, and no
        name, handle or typed text; Update sends a new snapshot with the
        key, and the end moves; Withdraw asks once, deletes it, and the
        link's page then says it has ended; so does a link past its end.
     X. An account service from before release 73 (404): the page says
        progress links are not ready and offers nothing to press.

   Usage: node scripts/check-progress-link.mjs
          BASE_URL=http://127.0.0.1:8765 node scripts/check-progress-link.mjs */
import { existsSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { GUIDE_ALL } from "./lib/guide/addresses.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const B = (process.env.BASE_URL || "").replace(/\/$/, "");
const read = (p) => readFileSync(join(ROOT, p), "utf8").replace(/\r\n/g, "\n");

let pass = 0, fail = 0;
function chk(ok, label, detail = "") {
  if (ok) pass++; else fail++;
  console.log(`  ${ok ? "PASS" : "FAIL"}  ${label}${detail && !ok ? "  " + String(detail).slice(0, 400) : ""}`);
}

/* The privacy page's sentences on a progress link, accounts on. */
const PRIVACY = [
  "Share my progress, in Stats, is off until you make a link.",
  "Make a link sends the account service a few of your stats from the profile you have open: your speed and accuracy over your last 30 runs, the days you practiced, and your five weakest keys, each with its accuracy and speed.",
  "Nothing you typed, none of your own texts, no keystrokes, no name and no codename.",
  "Nothing kept with them says who made the link: no account, no IP address.",
  "A link lasts 30 days.",
  "Update with my latest stats replaces the numbers and starts the 30 days again, and Withdraw deletes them at once.",
  "A link past its end stops opening at once, and its numbers are deleted within the hour.",
  "Signed out, pressing Share, making a progress link and being in a class or a family are the only ways anything about your typing leaves this device",
];

const L = await import(pathToFileURL(join(ROOT, "src/assets/js/social/progress-link.js")).href);
const S = await import(pathToFileURL(join(ROOT, "src/assets/js/stats/progress-snapshot.js")).href);

/* ================================================================ node */
console.log("## R. What a snapshot may hold");
const GOOD = { v: 1, wpm: 52.34, acc: 96.41, days: 41, keys: [{ k: "q", acc: 88.4, wpm: 31.25 }, { k: ";", acc: 90, wpm: null }] };
{
  const s = L.checkSnapshot(GOOD);
  chk(JSON.stringify(s) === JSON.stringify({ v: 1, wpm: 52.3, acc: 96.4, days: 41, keys: [{ k: "q", acc: 88, wpm: 31.3 }, { k: ";", acc: 90, wpm: null }] }), "a snapshot is kept rounded, field for field", JSON.stringify(s));
  const refused = {
    "text": { ...GOOD, text: "the quick brown fox" },
    "keystrokes": { ...GOOD, keystrokes: [[0, "t"]] },
    "a name": { ...GOOD, name: "Sam" },
    "a handle": { ...GOOD, handle: "AmberFox123" },
    "a list of runs": { ...GOOD, runs: [{ wpm: 50, at: "2026-11-16T09:00:00Z" }] },
    "a mode": { ...GOOD, mode: "time" },
    "a field inside a key": { ...GOOD, keys: [{ k: "q", acc: 88, wpm: 30, word: "quiet" }] },
    "a key of two characters": { ...GOOD, keys: [{ k: "qu", acc: 88, wpm: 30 }] },
    "the space bar": { ...GOOD, keys: [{ k: " ", acc: 88, wpm: 30 }] },
    "a sixth key": { ...GOOD, keys: "abcdef".split("").map((k) => ({ k, acc: 80, wpm: 30 })) },
    "a key twice": { ...GOOD, keys: [{ k: "q", acc: 80, wpm: 30 }, { k: "q", acc: 70, wpm: 30 }] },
    "a speed out of range": { ...GOOD, wpm: 4000 },
    "no days": { ...GOOD, days: 0 },
    "another version": { ...GOOD, v: 2 },
  };
  const let_through = Object.entries(refused).filter(([, x]) => L.checkSnapshot(x) !== null).map(([k]) => k);
  chk(let_through.length === 0, "anything more is refused, not dropped: text, keystrokes, a name, a handle, runs, a mode, a long key, a sixth key", let_through.join(", "));
  chk(L.isKeyChar("é") && L.isKeyChar("Ж") && L.isKeyChar("7") && !L.isKeyChar("\n") && !L.isKeyChar("") && !L.isKeyChar("ab"), "a key is one character that shows something");
  chk(L.LIFETIME_DAYS === 30 && L.WEAK_KEYS === 5 && L.RECENT_RUNS === 30, "a link lasts 30 days (73.1 A), with five keys and the last 30 runs (73.4 A)");
  chk(L.CODE_RE.test("abcdefghjkmn") && !L.CODE_RE.test("abcdefghijkl") && !L.CODE_RE.test("abc") && L.TOKEN_RE.test("A".repeat(43)), "codes leave out characters that look alike; keys are 43 characters");
  chk(L.codeFromPath("/p/abcdefghjkmn") === "abcdefghjkmn" && L.codeFromPath("/p/abcdefghjkmn/") === "abcdefghjkmn" && [ "/p/", "/p/short", "/p/a/b", "/u/abcdefghjkmn"].every((p) => L.codeFromPath(p) === null), "the code is read from /p/<code> and nothing else");
  chk(L.dayText("2026-12-16") === "December 16, 2026" && L.dayText("nope") === "", "a day is written as December 16, 2026", L.dayText("2026-12-16"));
  chk(L.keyLine({ k: "q", acc: 88, wpm: 31 }, (w) => `${w} wpm`) === "88% accurate, 31 wpm" && L.keyLine({ k: "q", acc: 88, wpm: null }, String) === "88% accurate", "a key's line: its accuracy, then its speed in the reader's unit");
  chk(L.linkFor("https://guerillatype.com/", "abcdefghjkmn") === "https://guerillatype.com/p/abcdefghjkmn", "the link is /p/<code>");
}

console.log("\n## B. The snapshot the browser builds");
{
  const SECRET = "zebra quokka marmalade";
  const runs = [];
  for (let i = 0; i < 40; i++) {
    runs.push({ id: `r${i}`, at: new Date(Date.UTC(2026, 10, 1, 9) + i * 3600000).toISOString(), mode: "custom", text: SECRET, customId: "c_1", wpm: i < 10 ? 10 : 50, acc: 95, chars: 200, keystrokes: [[0, "z"]] });
  }
  runs.push({ id: "fast", at: "2026-11-15T09:00:00Z", wpm: 300, acc: 100, chars: 200, suspect: true });
  const per = {};
  "etaoinshrdlu".split("").forEach((c, i) => { per[c] = { n: 100, errors: i, sumMs: 100 * (150 + i * 10) }; });
  per[" "] = { n: 500, errors: 90, sumMs: 50000 };
  per.z = { n: 5, errors: 4, sumMs: 2000 };
  const profile = {
    id: "p1", name: "Sam's profile", sessions: runs,
    daily: { "2026-11-01": { sessions: 3 }, "2026-11-02": { games: 1 }, "2026-11-03": { sessions: 0 } },
    perCharDetail: per, customTexts: [{ id: "c_1", title: "My diary", text: SECRET }],
  };
  const s = S.buildSnapshot(profile);
  chk(s && s.wpm === 50 && s.acc === 95, "speed and accuracy are the average of the last 30 runs that count", JSON.stringify(s));
  chk(s && s.days === 2, "days practiced are the days with a run or a game", s && s.days);
  chk(s && s.keys.map((k) => k.k).join("") === "uldrh", "the five weakest keys, the least accurate first; the space bar and a key pressed under 20 times are left out", s && s.keys.map((k) => k.k).join(""));
  chk(s && s.keys[0].acc === 89 && s.keys[0].wpm === Math.round(12000 / 260 * 10) / 10, "each with its accuracy and its speed, from Stats' own numbers", JSON.stringify(s && s.keys[0]));
  const json = JSON.stringify(s);
  chk(!/zebra|quokka|marmalade|diary|Sam|custom|c_1|p1|2026|keystrokes|\bmode\b/.test(json), "nothing of the text typed, a text of your own, the name, the mode or a date is in it", json);
  chk(JSON.stringify(L.checkSnapshot(s)) === json, "and the service would keep it as it is");
  chk(S.buildSnapshot({ sessions: [runs[40]], daily: {} }) === null && S.buildSnapshot({}) === null, "with no run that counts there is nothing to show");
}

console.log("\n## W. The service");
{
  const src = read("workers/api/src/progress/routes.ts");
  const mig = read("workers/api/migrations/0045_progress_links.sql");
  const index = read("workers/api/src/index.ts");
  const sweep = read("workers/api/src/sweep.ts");
  const cols = (/CREATE TABLE IF NOT EXISTS progress_links \(([^;]*?)\) WITHOUT ROWID/.exec(mig) || [])[1] || "";
  const names = cols.split("\n").map((l) => l.trim().split(/\s+/)[0]).filter(Boolean);
  chk(names.join(",") === "code,token_hash,snapshot,taken,expires_at", "migration 0045 keeps the code, the key's hash, the snapshot, the day and the end, and nothing else", names.join(","));
  chk(/INSERT INTO progress_links \(code, token_hash, snapshot, taken, expires_at\)/.test(src) && /JSON\.stringify\(snapshot\)/.test(src) && /const snapshot = snapshotOf\(/.test(src), "a link is written only from a snapshot the shared rules let through");
  chk(/from "\.\.\/\.\.\/\.\.\/\.\.\/src\/assets\/js\/social\/progress-link\.js"/.test(src), "the service takes its rules from the same file as the site");
  const code = src.replace(/\/\*[\s\S]*?\*\//g, "");
  chk(!/requireUser|readSession|session\.js|auth\/session|Cookie/i.test(code), "it reads no session and no cookie");
  chk(/\.bind\(code, await sha256Hex\(token\), JSON\.stringify\(snapshot\), taken, expires\)/.test(code) && !/\.bind\([^)]*\btoken\b,/.test(code), "only the key's hash is kept, never the key");
  chk(/"Cache-Control": "no-store"/.test(src), "a link is never cached, so Withdraw is felt at once");
  chk(/DELETE FROM progress_links WHERE code = \?/.test(src), "Withdraw deletes the row");
  chk(/expires_at <= new Date\(\)\.toISOString\(\)\) return null/.test(src) && /sweepProgressLinks/.test(sweep) && /expires_at <= \?/.test(src), "a link past its end is gone at once, and the hourly sweep deletes it");
  chk(["\"/progress\") return progress.about", "\"/progress\") return progress.make", "progress.read(", "progress.update(", "progress.withdraw("].every((s) => index.includes(s)), "the five routes are wired");
}

console.log("\n## F. The Pages Function");
{
  const fn = await import(pathToFileURL(join(ROOT, "functions/p/[[code]].js")).href);
  const shell = "<!doctype html><title>A typist's progress</title><p>shell</p>";
  const env = (has) => ({ ASSETS: { fetch: async (req) => {
    const p = new URL(req.url).pathname;
    if (p === "/p/" && has) return new Response(shell, { status: 200 });
    if (p === "/404.html") return new Response("<p>site 404</p>", { status: 200 });
    return new Response("", { status: 404 });
  } } });
  const on = await fn.onRequestGet({ request: new Request("https://guerillatype.com/p/abcdefghjkmn"), env: env(true), params: {} });
  const body = await on.text();
  chk(on.status === 200 && body === shell, "a /p/<code> address gets the /p/ shell", on.status);
  const h = on.headers;
  chk(h.get("Cache-Control") === "no-store" && h.get("X-Robots-Tag") === "noindex" && h.get("Referrer-Policy") === "no-referrer" && h.get("X-Frame-Options") === "DENY", "never cached, never indexed, no referrer, never framed", JSON.stringify([...h]));
  const off = await fn.onRequestGet({ request: new Request("https://guerillatype.com/p/abcdefghjkmn"), env: env(false), params: {} });
  chk(off.status === 404 && (await off.text()) === "<p>site 404</p>", "with no shell (accounts off), the site's own 404");
  const src = read("functions/p/[[code]].js").replace(/\/\*[\s\S]*?\*\//g, "");
  chk(!/\bimport\b/.test(src) && !/\bfetch\(/.test(src.replace(/env\.ASSETS\.fetch\(/g, "")), "it imports nothing and asks the service nothing");
  const routes = JSON.parse(read("src/_routes.json")).include || [];
  chk(routes.includes("/p") && routes.includes("/p/*") && !routes.includes("/p/"), "src/_routes.json routes /p and /p/* to it, with no rule under the splat", routes.join(" "));
}

console.log("\n## M. The markup, and nothing sent by default");
{
  const maker = read("src/you-progress-link.njk");
  const view = read("src/p.njk");
  const stats = read("src/stats.njk");
  const privacy = read("src/privacy.md");
  const ACC = /permalink: \(data\) => \(data\.site && data\.site\.accounts && data\.site\.accounts\.enabled \? "([^"]+)" : false\)/;
  chk((ACC.exec(maker) || [])[1] === "/you/progress-link/" && (ACC.exec(view) || [])[1] === "/p/", "both pages are built only with accounts");
  chk(/noThirdPartyScripts: true/.test(view) && /noindex: true/.test(view) && /eleventyExcludeFromCollections: true/.test(view), "the link's page loads no analytics, is noindex and is in no list or sitemap");
  chk(/\{%- if site\.accounts\.enabled %\}\s*<a class="glist__row" id="stats-progress-link" href="\/you\/progress-link\/">[^]*?Share my progress[^]*?\{%- endif %\}/.test(stats), "Stats' row is only in the build with accounts");
  chk(/>Make a link</.test(maker) && /<span class="glist__value">30 days<\/span>/.test(maker) && /They will not see anything you typed, your own texts, or your name\./.test(maker), "the page says what they will see, what they will not, and how long, as drawn");
  const viewMarkup = view.replace(/^---[\s\S]*?\n---\n/, "").replace(/\{#[\s\S]*?#\}/g, "");
  chk(!/[Hh]andle|[Yy]our name|\{\{/.test(viewMarkup) && /A typist&rsquo;s progress/.test(viewMarkup), "the link's page names no one: \"A typist's progress\" (73.3 A)");
  const page = read("src/assets/js/pages/progress-link-page.js");
  const sends = page.match(/\bm\.(makeLink|updateLink)\(/g) || [];
  const clickBlocks = page.split(/addEventListener\("click"/).slice(1).join("\n");
  chk(sends.length === 2 && (clickBlocks.match(/\bm\.(makeLink|updateLink)\(/g) || []).length === 2, "a snapshot is sent only from Make a link and Update, when pressed");
  chk(/confirmModal\(\{\s*title: "Withdraw this link\?"/.test(page) && /cancelLabel: "Keep the link"/.test(page), "Withdraw asks once (73.5 A)");
  const api = read("src/assets/js/net/progress-api.js");
  chk(/const anon = \{ quiet: true, anonymous: true \}/.test(api) && (api.match(/\.\.\.anon|, anon\)/g) || []).length === 5, "every request goes without a cookie");
  const block = (/\{% if site\.accounts\.enabled %\}<h2 id="progress-link">A progress link<\/h2>([^]*?)\{% endif %\}/.exec(privacy) || [])[1] || "";
  const flat = privacy.replace(/\s+/g, " ");
  const missing = PRIVACY.filter((s) => !flat.includes(s));
  chk(block && missing.length === 0, "the privacy page's part on a progress link is as pinned, with accounts only", missing.join(" | "));
  chk(/\{%- if site\.accounts\.enabled %\}\n- The key that can update or withdraw a progress link this browser made/.test(privacy), "and its list of what stays on this device names the key, with accounts only");
}

/* ================================================================ browser */
if (!B) {
  console.log("\n(no BASE_URL: the browser half is skipped)");
  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
}

const STATS = join(ROOT, "_site", "stats", "index.html");
if (!existsSync(STATS)) { console.error("\n_site/stats/index.html is missing. Build first.\n"); process.exit(2); }
const apiOf = (html) => {
  const tag = (html.match(/<meta\b[^>]*\bname=["']?gt-api["']?[^>]*>/i) || [])[0];
  if (!tag) return null;
  const m = tag.match(/\bcontent=(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i);
  const v = m && (m[1] ?? m[2] ?? m[3]);
  return v ? v.replace(/\/$/, "") : null;
};
const API = apiOf(readFileSync(STATS, "utf8"));
const { chromium } = await import("./lib/gate-browser.mjs");
const browser = await chromium.launch();
const errors = [];
const watch = (p) => {
  p.on("pageerror", (e) => errors.push(String(e).slice(0, 200)));
  p.on("console", (m) => { if (m.type() === "error" && !/^Failed to load resource/.test(m.text())) errors.push(m.text().slice(0, 200)); });
};

if (!API) {
  console.log("\n## O. Accounts off: no progress link anywhere");
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block" });
  const p = await ctx.newPage();
  watch(p);
  await p.goto(B + "/stats/", { waitUntil: "load" });
  chk(await p.evaluate(() => !document.getElementById("stats-progress-link") && !/Share my progress/.test(document.getElementById("stats-nav").textContent)), "Stats has no Share my progress");
  chk(!existsSync(join(ROOT, "_site", "you", "progress-link", "index.html")) && !existsSync(join(ROOT, "_site", "p", "index.html")), "neither page is built");
  await p.goto(B + "/privacy/", { waitUntil: "load" });
  chk(await p.evaluate(() => !/progress link/i.test(document.body.textContent)), "the privacy page says nothing of a progress link");
  await p.goto(B + GUIDE_ALL, { waitUntil: "load" });
  chk(await p.evaluate(() => !document.getElementById("progress-link") && !/Share my progress|progress link/i.test(document.body.textContent)), "nor does the guide");
  await ctx.close();
  chk(!errors.length, "no page errors", errors.join(" | "));
  await browser.close();
  console.log(`\n${pass} passed, ${fail} failed   (accounts OFF build)`);
  process.exit(fail ? 1 : 0);
}

/* A stand-in for the account service, with the shared rules. `serve`
   attaches it to a browser context; two contexts (the maker and the
   teacher) share one store. */
function standIn({ old = false } = {}) {
  const links = new Map();
  const asked = [];
  const reply = (route, status, body) => route.fulfill({ status, contentType: "application/json", headers: { "Access-Control-Allow-Origin": "*" }, body: body == null ? "" : JSON.stringify(body) });
  const day = (ms) => new Date(ms).toISOString().slice(0, 10);
  const handle = (route, who) => {
    const r = route.request();
    const url = new URL(r.url());
    const method = r.method();
    if (method === "OPTIONS") return route.fulfill({ status: 204, headers: { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Methods": "GET,POST,PUT,DELETE", "Access-Control-Allow-Headers": "Content-Type" } });
    let body = null;
    try { body = r.postData() ? JSON.parse(r.postData()) : null; } catch { body = "bad"; }
    if (!url.pathname.startsWith("/progress")) return reply(route, 503, null);
    asked.push({ who, method, path: url.pathname, body, cookie: r.headers().cookie || "" });
    if (old) return reply(route, 404, { error: "not_found", message: "No such endpoint." });
    const m = /^\/progress(?:\/([^/]+))?$/.exec(url.pathname);
    if (!m) return reply(route, 404, { error: "not_found", message: "No such endpoint." });
    const code = m[1];
    if (!code && method === "GET") return reply(route, 200, { days: 30 });
    if (!code && method === "POST") {
      const s = L.checkSnapshot(body && body.snapshot);
      if (!s || Object.keys(body).join() !== "snapshot") return reply(route, 422, { error: "bad_snapshot" });
      const c = "abcdefghjkm" + "n23456789".charAt(links.size % 9);
      const token = "T".repeat(42) + String(links.size % 10);
      links.set(c, { token, s, taken: day(Date.now()), end: Date.now() + 30 * 86400000 });
      return reply(route, 201, { code: c, token, taken: day(Date.now()), expires: day(Date.now() + 30 * 86400000) });
    }
    const l = links.get(code);
    if (!l || l.end <= Date.now()) return reply(route, 404, { error: "gone", message: "This link has ended." });
    if (method === "GET") return reply(route, 200, { snapshot: l.s, taken: l.taken, expires: day(l.end) });
    if (!body || body.token !== l.token) return reply(route, 403, { error: "wrong_token" });
    if (method === "PUT") {
      const s = L.checkSnapshot(body.snapshot);
      if (!s) return reply(route, 422, { error: "bad_snapshot" });
      l.s = s; l.end = Date.now() + 30 * 86400000 + 86400000; // a day later than the first, so the page's end visibly moves
      return reply(route, 200, { code, taken: l.taken, expires: day(l.end) });
    }
    if (method === "DELETE") { links.delete(code); return route.fulfill({ status: 204, headers: { "Access-Control-Allow-Origin": "*" } }); }
    return reply(route, 404, { error: "not_found", message: "No such endpoint." });
  };
  const serve = (ctx, who) => ctx.route((u) => u.href.startsWith(API + "/"), (route) => handle(route, who));
  return { links, asked, serve };
}

const SECRET = "zebra quokka marmalade";
async function seed(p) {
  await p.evaluate(async (secret) => {
    const prof = await import("/assets/js/profiles.js");
    const now = Date.now(), runs = [];
    for (let d = 0; d < 12; d++) {
      runs.unshift({ id: `r${d}`, at: new Date(now - d * 86400000).toISOString(), mode: "custom", text: secret, wpm: 48, acc: 96, chars: 200, correctChars: 194, errors: 2, lang: "en-1k", layout: "qwerty", ms: 30000 });
    }
    const daily = {};
    for (let d = 0; d < 12; d++) daily[new Date(now - d * 86400000).toISOString().slice(0, 10)] = { sessions: 1, chars: 200, timeMs: 30000 };
    const per = {};
    "etaoinshr".split("").forEach((c, i) => { per[c] = { n: 80, errors: i, sumMs: 80 * (160 + i * 10) }; });
    prof.updateActive((x) => { x.sessions = runs; x.daily = daily; x.perCharDetail = per; x.name = "Sam the typist"; return x; });
  }, SECRET);
}

console.log("\n## S. Accounts on, the service stood in by this script");
{
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block" });
  const svc = standIn();
  await svc.serve(ctx, "maker");
  const p = await ctx.newPage();
  watch(p);
  await p.goto(B + "/stats/", { waitUntil: "load" });
  await seed(p);
  await p.goto(B + "/stats/", { waitUntil: "load" });
  const row = await p.evaluate(() => { const a = document.getElementById("stats-progress-link"); return a && { href: a.getAttribute("href"), text: a.textContent.trim() }; });
  chk(row && row.href === "/you/progress-link/" && row.text === "Share my progress", "Stats has Share my progress, beside Print stats", JSON.stringify(row));

  await p.goto(B + "/you/progress-link/", { waitUntil: "networkidle" });
  await p.waitForFunction(() => !document.getElementById("progress-make-btn").disabled, null, { timeout: 8000 }).catch(() => {});
  chk(svc.asked.length === 1 && svc.asked[0].method === "GET" && svc.asked[0].path === "/progress", "opening the page asks only whether links are ready: nothing is sent until Make a link", JSON.stringify(svc.asked));
  const before = await p.evaluate(() => ({ store: localStorage.getItem("tt:progress-links"), made: !document.getElementById("progress-made").hidden, back: document.querySelector(".page-title__back").getAttribute("href") }));
  chk(before.store === null && !before.made && before.back === "/stats/", "off until made: no link, and nothing stored", JSON.stringify(before));

  await p.click("#progress-make-btn");
  await p.waitForFunction(() => !document.getElementById("progress-made").hidden, null, { timeout: 8000 }).catch(() => {});
  const post = svc.asked.find((a) => a.method === "POST");
  chk(post && !post.cookie && Object.keys(post.body).join() === "snapshot" && Object.keys(post.body.snapshot).sort().join() === "acc,days,keys,v,wpm", "Make a link sends the snapshot and nothing else, without a cookie", JSON.stringify(post));
  const sent = JSON.stringify(post && post.body);
  chk(post && !/zebra|quokka|marmalade|Sam|custom|en-1k|qwerty/.test(sent), "with no text, no name, no mode and no layout", sent);
  chk(post && post.body.snapshot.wpm === 48 && post.body.snapshot.days === 12 && post.body.snapshot.keys.map((k) => k.k).join("") === "rhsni", "the speed, the days and the weakest keys are this profile's", sent);
  const made = await p.evaluate(() => ({
    url: document.getElementById("progress-url").textContent,
    ends: document.getElementById("progress-ends").textContent,
    status: document.getElementById("progress-status").textContent,
    store: JSON.parse(localStorage.getItem("tt:progress-links") || "null"),
  }));
  const code = (/\/p\/([a-z0-9]{12})$/.exec(made.url) || [])[1];
  chk(code && made.url === `${B}/p/${code}` && /^[A-Z][a-z]+ \d{1,2}, \d{4}$/.test(made.ends), "the page shows the link and the day it ends", JSON.stringify(made));
  const kept = made.store && Object.values(made.store.links || {})[0];
  chk(kept && kept.code === code && /^T{42}\d$/.test(kept.token), "this browser keeps the code and the key", JSON.stringify(made.store));

  /* The link's page, as a teacher opens it, in a browser of its own. */
  const tctx = await browser.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block" });
  await svc.serve(tctx, "teacher");
  await tctx.route(`${B}/p/${code}`, (route) => route.continue({ url: `${B}/p/` }));
  const t = await tctx.newPage();
  watch(t);
  await t.goto(`${B}/p/${code}`, { waitUntil: "networkidle" });
  await t.waitForFunction(() => !document.getElementById("pv-card").hidden || !document.getElementById("pv-ended").hidden, null, { timeout: 8000 }).catch(() => {});
  const seen = await t.evaluate(() => ({
    h1: (document.querySelector("#pv-card h1") || {}).textContent,
    shown: !document.getElementById("pv-card").hidden,
    wpm: document.getElementById("pv-wpm").textContent,
    acc: document.getElementById("pv-acc").textContent,
    days: document.getElementById("pv-days").textContent,
    keys: [...document.querySelectorAll("#pv-keys li")].map((li) => li.textContent.replace(/\s+/g, " ").trim()),
    ends: document.getElementById("pv-ends").textContent,
    text: document.querySelector("main").textContent,
    analytics: !!document.querySelector('script[src*="umami"], script[data-website-id]'),
    robots: (document.querySelector('meta[name="robots"]') || {}).content || "",
    stored: Object.keys(localStorage).filter((k) => k.startsWith("tt:")),
  }));
  chk(seen.shown && seen.h1 === "A typist’s progress", "the link's page says \"A typist's progress\", and no name (73.3 A)", JSON.stringify(seen.h1));
  chk(seen.wpm === "48.00 wpm" && seen.acc === "96.0%" && seen.days === "12", "speed, accuracy and days practiced, as drawn", JSON.stringify(seen));
  chk(seen.keys.length === 5 && /^r\s?\d+% accurate, [\d.]+ wpm$/.test(seen.keys[0]), "the weakest keys, each with its accuracy and speed", JSON.stringify(seen.keys));
  chk(seen.ends === made.ends, "and the day it ends", seen.ends);
  chk(!/zebra|quokka|marmalade|Sam|handle/i.test(seen.text), "nothing typed, no name and no handle anywhere on it");
  chk(!seen.analytics && /noindex/.test(seen.robots) && seen.stored.length === 0, "no analytics, noindex, and nothing written to the reader's browser", JSON.stringify(seen));
  const tAsk = svc.asked.filter((a) => a.who === "teacher");
  chk(tAsk.length === 1 && tAsk[0].method === "GET" && tAsk[0].path === `/progress/${code}` && !tAsk[0].cookie, "it asks for the link once, without a cookie", JSON.stringify(tAsk));

  /* Update with my latest stats. */
  await p.evaluate(async () => {
    const prof = await import("/assets/js/profiles.js");
    prof.updateActive((x) => { x.sessions = x.sessions.map((s) => ({ ...s, wpm: 60 })); return x; });
  });
  await p.click("#progress-update");
  await p.waitForFunction(() => /^Updated/.test(document.getElementById("progress-status").textContent), null, { timeout: 8000 }).catch(() => {});
  const put = svc.asked.find((a) => a.method === "PUT");
  chk(put && put.path === `/progress/${code}` && put.body.token === kept.token && put.body.snapshot.wpm === 60 && Object.keys(put.body).sort().join() === "snapshot,token", "Update sends a new snapshot with the key, and nothing else", JSON.stringify(put));
  const after = await p.evaluate(() => document.getElementById("progress-ends").textContent);
  chk(after && after !== made.ends, "and the days start again", `${made.ends} -> ${after}`);

  /* Withdraw, asked once. */
  await p.click("#progress-withdraw");
  await p.waitForSelector("#confirm-modal[open]", { timeout: 5000 }).catch(() => {});
  const ask = await p.evaluate(() => ({ title: document.querySelector("#confirm-modal [data-title]").textContent, ok: document.querySelector("#confirm-modal [data-ok]").textContent, cancel: document.querySelector("#confirm-modal [data-cancel]").textContent }));
  chk(ask.title === "Withdraw this link?" && ask.ok === "Withdraw" && ask.cancel === "Keep the link", "Withdraw asks once, as drawn (73.5 A)", JSON.stringify(ask));
  await p.click("#confirm-modal [data-cancel]");
  chk(!svc.asked.some((a) => a.method === "DELETE") && svc.links.has(code), "Keep the link keeps it");
  await p.click("#progress-withdraw");
  await p.waitForSelector("#confirm-modal[open]", { timeout: 5000 }).catch(() => {});
  await p.click("#confirm-modal [data-ok]");
  await p.waitForFunction(() => !document.getElementById("progress-make").hidden, null, { timeout: 8000 }).catch(() => {});
  const del = svc.asked.find((a) => a.method === "DELETE");
  chk(del && del.path === `/progress/${code}` && del.body.token === kept.token && !svc.links.has(code), "Withdraw deletes the link at once, with the key", JSON.stringify(del));
  /* Since release 249 a withdrawn link leaves a record that it is gone,
     its code and when, with no key, until it would have ended
     (social/progress-keys.js), so another device of the account does
     not bring the key back. */
  const noKey = () => p.evaluate(() => { const v = JSON.parse(localStorage.getItem("tt:progress-links") || "null"); return !v || (Object.keys(v.links || {}).length === 0 && Object.values(v.gone || {}).every((g) => g && !g.token && !g.k)); });
  chk(await noKey() && await p.evaluate(() => !document.getElementById("progress-make").hidden), "and the page offers Make a link again, with no key kept (only the record that it is gone)");
  await t.reload({ waitUntil: "networkidle" });
  await t.waitForFunction(() => !document.getElementById("pv-ended").hidden, null, { timeout: 8000 }).catch(() => {});
  const gone = await t.evaluate(() => ({ h1: document.getElementById("pv-ended-h").textContent, why: document.getElementById("pv-ended-why").textContent, card: !document.getElementById("pv-card").hidden }));
  chk(gone.h1 === "This link has ended" && gone.why === "The person who made it withdrew it, or it ran out. Ask them for a new one." && !gone.card, "the link's page then says it has ended, as drawn", JSON.stringify(gone));

  /* A link past its end. */
  await p.click("#progress-make-btn");
  await p.waitForFunction(() => !document.getElementById("progress-made").hidden, null, { timeout: 8000 }).catch(() => {});
  const code2 = (/\/p\/([a-z0-9]{12})$/.exec(await p.evaluate(() => document.getElementById("progress-url").textContent)) || [])[1];
  svc.links.get(code2).end = Date.now() - 1000;
  await tctx.route(`${B}/p/${code2}`, (route) => route.continue({ url: `${B}/p/` }));
  await t.goto(`${B}/p/${code2}`, { waitUntil: "networkidle" });
  await t.waitForFunction(() => !document.getElementById("pv-ended").hidden, null, { timeout: 8000 }).catch(() => {});
  chk(await t.evaluate(() => !document.getElementById("pv-ended").hidden && document.getElementById("pv-card").hidden), "a link past its end says it has ended too");
  await p.reload({ waitUntil: "networkidle" });
  await p.waitForFunction(() => !document.getElementById("progress-status").hidden, null, { timeout: 8000 }).catch(() => {});
  chk(await p.evaluate(() => /has ended/.test(document.getElementById("progress-status").textContent) && !document.getElementById("progress-make").hidden) && await noKey(), "and the maker's page forgets its key and offers Make a link");
  chk(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), "no sideways scroll at 390 px");
  await tctx.close();
  await ctx.close();
}

console.log("\n## X. An account service from before release 73");
{
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block" });
  await standIn({ old: true }).serve(ctx, "maker");
  const p = await ctx.newPage();
  watch(p);
  await p.goto(B + "/you/progress-link/", { waitUntil: "networkidle" });
  await p.waitForFunction(() => !document.getElementById("progress-status").hidden, null, { timeout: 8000 }).catch(() => {});
  const st = await p.evaluate(() => ({ say: document.getElementById("progress-status").textContent, make: !document.getElementById("progress-make").hidden, made: !document.getElementById("progress-made").hidden }));
  chk(st.say === "Progress links are not ready yet. Try again later." && !st.make && !st.made, "the page says progress links are not ready, and offers nothing to press", JSON.stringify(st));
  await ctx.close();
}

chk(!errors.length, "no page errors", errors.join(" | "));
await browser.close();
console.log(`\n${pass} passed, ${fail} failed   (accounts ON build)`);
process.exit(fail ? 1 : 0);
