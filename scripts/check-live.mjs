#!/usr/bin/env node
/* Live races (release 502, L1, and release 503, L2; plans/duels-and-live-races.md,
   Part B).

   L1 put the race room in the account service. L2 (release 503) is the
   first release a visitor sees: the live duel between two signed-in
   people, on the typing page at /practice/?live=<code>. This gate holds
   both halves.

   Node, always:
     A. The account service's wiring: LIVE_ON is "0" or "1" in
        wrangler.jsonc ("1" from release 503); the RACE_ROOM binding; the
        migration tag live-v1 for RaceRoom, after chat-v1; the three daily
        counts as vars; the class exported by the Worker; the routes
        answering as an unknown route while LIVE_ON is not "1", with the
        status route (GET /live/status) and the ask route
        (POST /live/race/<code>/ask) among them; the sweep; and D1's
        migration (live_races and
        live_race_runs).
     B. The messages: the shared module's two lists of types are B12's,
        in the plan's order, and the module imports nothing that is
        Worker-only or reads the browser.
     C. The limits: each number B11 gives is the one in
        workers/api/src/live/limits.ts.
     D. Nothing in a first load: no page's first load holds live code. The
        typing page loads pages/live-run.js only for ?live=, the Duel sheet
        and /d/ load the live calls on demand, and no module they import
        statically names a live race's address; the build without accounts
        has no link, sentence or page of a live race.
     E. The Worker tests (workers/api/test/live.test.ts) cover the plan's
        rules and L2's (the status route, the ask route and its refusals,
        the maker leaving, the record on finish); they run with
        `cd workers/api && npx vitest run test/live.test.ts`.
     F. The words, pinned: the lobby's, the finish's and the live region's
        sentences, the inbox's, the privacy page's and the guide's.

   Browser, with accounts (B18, as far as L2 goes): it starts the account
   service with `wrangler dev` (a local D1, local objects, LIVE_ON "1"),
   reads the build's own gt-api address, and drives two signed-in
   browsers: the sheet shows Live; a friend's row makes a room and goes
   to the lobby with the link; the friend is told, and Join from the
   inbox takes the second person to the lobby; both Ready starts the
   countdown, the text is dimmed and the keys are held; both reach the
   start within 150 milliseconds of each other; each sees the other's
   cursor move; both results are the replay's; Race again starts a second
   race on a fresh text; Leave asks once; Type it now leaves for the
   recorded duel and closes the room; /d/<code> offers Join the race while
   a room is open and not after; a room that cannot open offers the
   recorded duel; the live region's sentences; reduced motion; 390 px
   with no sideways scroll and no text cut off; no page errors. It skips,
   saying why, in the build with accounts off (a gt-api tag is what says
   which build it is), and when there is no wrangler or no _site.

   Usage: node scripts/check-live.mjs (npm run live)
          BASE_URL=http://localhost:8940 node scripts/check-live.mjs
          (with accounts on, use localhost, not 127.0.0.1, so cookies stick) */
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
let pass = 0, fail = 0;
const chk = (ok, label, detail = "") => { console.log(`  ${ok ? "PASS" : "FAIL"}  ${label}${!ok && detail ? "  " + String(detail).slice(0, 300) : ""}`); ok ? pass++ : fail++; };
const read = (p) => readFileSync(join(ROOT, p), "utf8");
const exists = (p) => existsSync(join(ROOT, p));
const walk = (dir, out = []) => {
  for (const f of readdirSync(dir)) {
    const p = join(dir, f);
    if (statSync(p).isDirectory()) walk(p, out); else out.push(p);
  }
  return out;
};
const MESSAGES = "src/assets/js/live/messages.js";

console.log("## A. The account service");
{
  const w = read("workers/api/wrangler.jsonc");
  chk(/"LIVE_ON":\s*"[01]"/.test(w), 'LIVE_ON is "0" or "1" in wrangler.jsonc ("1" from release 503): "0" turns every room off at once');
  chk(/"LIVE_ROOMS_DAILY":\s*"30"/.test(w) && /"LIVE_RACES_DAILY":\s*"100"/.test(w) && /"LIVE_GUEST_DAILY":\s*"10"/.test(w), "the three daily counts are vars: 30 rooms, 100 races, 10 rooms for a signed-out browser");
  chk(/\{\s*"name":\s*"RACE_ROOM",\s*"class_name":\s*"RaceRoom"\s*\}/.test(w), "the RACE_ROOM binding names RaceRoom");
  const chat = w.indexOf('"tag": "chat-v1"'), live = w.indexOf('"tag": "live-v1"');
  chk(chat > 0 && live > chat && /"tag":\s*"live-v1",\s*"new_sqlite_classes":\s*\["RaceRoom"\]/.test(w), "the migration live-v1 makes RaceRoom a SQLite class, after chat-v1, and changes no earlier tag");
  const room0 = read("workers/api/src/live/room.ts");
  const idx = read("workers/api/src/index.ts");
  chk(/export \{ RaceRoom \} from "\.\/live\/room\.js"/.test(idx), "the Worker exports RaceRoom");
  chk(/pathname\.startsWith\("\/live\/"\)[\s\S]{0,200}live\.route\(/.test(idx) && /if \(liveResponse\) return liveResponse/.test(idx), "index.ts hands /live/ to the live routes, and their null falls through to the ordinary 404");
  const rt = read("workers/api/src/live/routes.ts");
  chk(/if \(!liveOn\(env\) \|\| !env\.RACE_ROOM \|\|[^\n]*\) return null/.test(rt) && /liveOn = \(env: Env\): boolean => env\.LIVE_ON === "1"/.test(read("workers/api/src/live/limits.ts")), 'a route answers only while LIVE_ON is "1", and as an unknown route otherwise');
  const wanted = ['parts[1] === "race"', 'parts[1] === "guest"', 'parts[1] === "status"', 'parts[3] === "run"', 'parts[3] === "ask"', 'request.headers.get("Upgrade") === "websocket"'];
  chk(wanted.every((x) => rt.includes(x)), "the routes of B13: POST /live/race, GET /live/race/<code> as a socket and as facts, POST .../run and POST /live/guest, and L2's GET /live/status and POST .../ask");
  chk(/function status\(request: Request, env: Env\): Response \{\s*return json\(\{ on: true \}/.test(rt) && /m === "GET" && parts\.length === 2 && parts\[1\] === "status"/.test(rt), "GET /live/status answers { on: true }, and is an unknown route (404) while LIVE_ON is not \"1\"");
  chk(/areFriends\(env, user\.id, target\)/.test(rt) && /blockedEitherWay\(env, user\.id, target\)/.test(rt) && /prefsOf\(env, target\)\)\.duels/.test(rt) && /spendSend\(env, user\.id\)/.test(rt) && /putNotice\(env, target, user\.id, "live_duel", \{\}, code/.test(rt), "the ask route is for a friend only, refuses a blocked pair and Duels off, spends one of the day's sends, and writes one live_duel notice");
  chk(/"open_duel_more", "live_duel", "welcome"/.test(read("workers/api/src/social/inbox.ts")), "live_duel is one of the inbox's kinds");
  chk(/recordResult\(this\.env, \{/.test(room0) && /kind: "duel"/.test(room0), "a finished live duel between two signed-in people goes into the duel record, where the room writes its results");
  chk(/replay/i.test(rt) && /checkedRun\(/.test(rt) && !/checkedRun/.test(read("workers/api/src/live/room.ts").replace(/\/\*[\s\S]*?\*\//g, "")), "the replay runs in the Worker (checkedRun) and never in the room");
  const room = room0;
  chk(!/setInterval|setTimeout/.test(room.replace(/\/\*[\s\S]*?\*\//g, "")) && (room.match(/setAlarm\(/g) || []).length >= 1, "the room starts no timer: only the one alarm B11 and B14 name");
  chk(/acceptWebSocket\(/.test(room) && /webSocketMessage\(/.test(room) && /webSocketClose\(/.test(room), "the room uses the Hibernation API");
  const sweep = read("workers/api/src/sweep.ts");
  chk(/sweepLive\(env\)/.test(sweep), "the hourly sweep clears 30-day-old results");
  const migs = readdirSync(join(ROOT, "workers/api/migrations")).filter((f) => f.endsWith(".sql")).sort();
  const nums = migs.map((f) => f.slice(0, 4));
  const mig = migs.find((f) => /^\d{4}_live_races\.sql$/.test(f));
  const sql = mig ? read(`workers/api/migrations/${mig}`) : "";
  chk(new Set(nums).size === nums.length, "no two migrations share a number");
  chk(!!mig && /CREATE TABLE IF NOT EXISTS live_races/.test(sql) && /CREATE TABLE IF NOT EXISTS live_race_runs/.test(sql) && /log\s+TEXT NOT NULL/.test(sql)
    && /maker_id\s+TEXT REFERENCES users\(id\) ON DELETE CASCADE/.test(sql) && /user_id\s+TEXT REFERENCES users\(id\) ON DELETE CASCADE/.test(sql) && !/\bALTER TABLE\b/i.test(sql), "migration 0092 makes live_races and live_race_runs, deleted with the account, and changes no table", mig);
  chk(exists("workers/api/test/live.test.ts"), "the Worker tests are workers/api/test/live.test.ts");
}

console.log("\n## B. The messages (B12)");
{
  const plan = read("plans/duels-and-live-races.md");
  const b12 = plan.slice(plan.indexOf("### B12."), plan.indexOf("### B13."));
  const split = b12.indexOf("From the room to a browser");
  const types = (s) => [...s.matchAll(/^\| `([a-z]+)` \|/gm)].map((m) => m[1]).filter((t) => t !== "t");
  const fromBrowser = types(b12.slice(0, split)), fromRoom = types(b12.slice(split));
  const mod = await import(pathToFileURL(join(ROOT, MESSAGES)).href);
  chk(fromBrowser.length === 11 && JSON.stringify(mod.CLIENT_TYPES) === JSON.stringify(fromBrowser), "the browser's eleven types are B12's, in its order", `${fromBrowser} vs ${mod.CLIENT_TYPES}`);
  chk(fromRoom.length === 10 && JSON.stringify(mod.SERVER_TYPES) === JSON.stringify(fromRoom), "the room's ten types are B12's, in its order", `${fromRoom} vs ${mod.SERVER_TYPES}`);
  const keysOf = (s) => Object.fromEntries([...s.matchAll(/^\| `([a-z]+)` \|\s*([^|]*?)\s*\|/gm)].filter((m) => m[1] !== "t").map((m) => [m[1], [...m[2].matchAll(/`([a-z]+)`/g)].map((k) => k[1])]));
  const planBrowser = keysOf(b12.slice(0, split));
  const shapes = mod.clientShapes();
  chk(Object.entries(planBrowser).every(([t, ks]) => JSON.stringify([...ks].sort()) === JSON.stringify([...shapes[t]].sort())), "each browser message has the keys B12 lists, and no other", JSON.stringify(shapes));
  const src = read(MESSAGES);
  chk(!/\b(window|document|fetch|localStorage|cloudflare:|DurableObject)\b/.test(src.replace(/\/\*[\s\S]*?\*\//g, "")) && /from "\.\.\/social\/phrases\.js"/.test(src), "the module is plain ES: no Worker import, no browser global; a phrase is a number in social/phrases.js");
  chk(mod.parseClient(JSON.stringify({ t: "say", k: 0 })).ok && !mod.parseClient(JSON.stringify({ t: "say", k: "Nice run." })).ok && !mod.parseClient(JSON.stringify({ t: "say", k: 0, text: "hi" })).ok, "a phrase is a number; text is never accepted");
}

console.log("\n## C. The limits (B11)");
{
  const lim = read("workers/api/src/live/limits.ts");
  const has = (re, label) => chk(re.test(lim), label);
  has(/SEATS_DUEL = 2;/, "2 seats in a duel");
  has(/SEATS_GROUP = 8;/, "8 seats in a group race");
  has(/WATCHERS = 20;/, "20 may watch one race");
  has(/LOBBY_ALONE_MS = 15 \* 60_000;/, "a lobby with one person closes after 15 minutes");
  has(/CLOCK_WPM = 20;/, "a race's clock is the time at 20 wpm");
  has(/CLOCK_EXTRA_MS = 15_000;/, "plus 15 seconds");
  has(/RUN_GRACE_MS = 30_000;/, "a run counts for 30 seconds past the clock (B6)");
  has(/COUNTDOWN_MS = 5_000;/, "five seconds of countdown (B5)");
  has(/MESSAGES_PER_SECOND = 4;/, "4 messages a second from one socket");
  has(/MAX_FRAME_BYTES = 256;/, "a message is at most 256 bytes");
  has(/PHRASE_GAP_MS = 3_000;/, "a phrase every 3 seconds");
  has(/CLEAR_AFTER_MS = 10 \* 60_000;/, "the room's storage is cleared 10 minutes after the race ends");
  has(/KEEP_DAYS = 30;/, "results in D1 for 30 days");
  has(/STRIKES = 3;/, "a socket that misbehaves is closed at the third time (B8)");
  has(/TIME_ALLOWANCE_MS = 2_000;/, "the room's time check allows two seconds (B8)");
  has(/DEFAULT_ROOMS = 30;/, "30 rooms an account may open in a day");
  has(/DEFAULT_RACES = 100;/, "100 races an account may type in a day");
  has(/DEFAULT_GUEST_ROOMS = 10;/, "10 rooms a signed-out browser may join in a day");
}

console.log("\n## D. Nothing in a first load");
{
  const staticImports = (f) => read(f).replace(/\/\*[\s\S]*?\*\//g, "").split("\n").filter((l) => /^\s*import\b.*\bfrom\b|^\s*import\s+["']/.test(l)).join("\n");
  const boot = "src/assets/js/pages/practice-boot.js";
  const LIVE_MODULE = /live-run|live-api|\/live\/(client|messages)/;
  chk(!LIVE_MODULE.test(staticImports(boot)), "practice-boot.js imports no live module statically");
  chk(/import\("\.\/live-run\.js"\)\)\.createLiveRun\(\{ id: liveParam/.test(read(boot)) && /const liveParam = [^\n]*params\.get\("live"\)/.test(read(boot)), "it loads pages/live-run.js on demand, and only when the address has ?live=");
  chk(!LIVE_MODULE.test(staticImports("src/assets/js/social/duel-sheet.js")) && /import\("\.\.\/net\/live-api\.js"\)/.test(read("src/assets/js/social/duel-sheet.js")), "the Duel sheet imports the live calls only when it asks");
  chk(!LIVE_MODULE.test(staticImports("src/assets/js/pages/open-duel-page.js")) && /import\("\.\.\/net\/live-api\.js"\)/.test(read("src/assets/js/pages/open-duel-page.js")), "the /d/ page imports them only when it asks");
  const run = read("src/assets/js/pages/live-run.js");
  chk(/from "\.\.\/live\/client\.js"/.test(run) && !/\bfrom "\.\/duel-run\.js"/.test(run), "live-run.js is the one module that holds the socket's client, and does not import the duel runner");
  const cl = read("src/assets/js/live/client.js").replace(/\/\*[\s\S]*?\*\//g, "");
  chk(/isServerMessage\(m\)/.test(cl) && /return;\s*\n\s*let m;|JSON\.parse\(e\.data\)/.test(cl) && /BACKOFF = Object\.freeze\(\[500, 1000, 2000, 4000, 5000\]\)/.test(cl) && /RECONNECT_FOR_MS = 30_000/.test(cl) && /SYNC_ROUNDS = 3/.test(cl), "the client checks every message against messages.js, reconnects after 0.5, 1, 2 and 4 seconds and then every 5 for 30, and asks for the room's clock three times");
  chk(/requestAnimationFrame\(frame\)/.test(run) && !/addEventListener\("keydown"[^)]*client\.position/.test(run) && /S\.client\.position\(/.test(run), "positions go out from the page's frame loop, never from a key handler (B9)");
  const site = join(ROOT, "_site");
  const built = existsSync(join(site, "settings", "index.html"));
  if (built) {
    const html = walk(site).filter((f) => /\.html$/.test(f) && !/[\\/]og[\\/]/.test(f));
    const on = /name=["']?gt-api/.test(readFileSync(join(site, "settings", "index.html"), "utf8"));
    if (!on) {
      const hits = html.filter((f) => /\/practice\/\?live=|Join the race|asks you to race now|id="duel-live"/.test(readFileSync(f, "utf8"))).map((f) => relative(site, f));
      chk(hits.length === 0, "the build without accounts has no link or sentence of a live race", hits.slice(0, 5).join(", "));
      chk(!existsSync(join(site, "d", "index.html")), "and no /d/ page");
    } else {
      const link = html.filter((f) => /(href|src|action)="[^"]*\/live\//.test(readFileSync(f, "utf8"))).map((f) => relative(site, f));
      chk(link.length === 0, "no built page links to a live race's address", link.slice(0, 5).join(", "));
      const first = html.filter((f) => /<script[^>]*src="[^"]*(live-run|live\/client|live-api)/.test(readFileSync(f, "utf8"))).map((f) => relative(site, f));
      chk(first.length === 0, "and no built page loads live code in its first load", first.slice(0, 5).join(", "));
    }
  } else console.log("  (no _site: the built site is not checked)");
}

console.log("\n## E. The Worker tests");
{
  const t = exists("workers/api/test/live.test.ts") ? read("workers/api/test/live.test.ts") : "";
  chk(t.length > 0, "the Worker tests are workers/api/test/live.test.ts");
  chk(["L2: the status route", "L2: asking a friend to race now", "L2: the duel record", "L2: the maker leaves the lobby"].every((d) => t.includes(`describe("${d}"`)), "and they cover L2: the status route, the ask route and its refusals, the record on finish, the maker leaving");
}

console.log("\n## F. The words");
{
  const run = read("src/assets/js/pages/live-run.js");
  const sheet = read("src/assets/js/social/duel-sheet.js");
  const inbox = read("src/assets/js/pages/inbox-page.js");
  const pushRules = read("src/assets/js/social/push-rules.js");
  const priv = read("src/privacy.md");
  const guide = read("src/_includes/partials/guide/accounts-leaderboards-and-public-profiles.md");
  const has = (text, bits) => bits.every((b) => text.includes(b));
  chk(has(run, ['"Ready"', '"Not ready"', '"Leave"', '"Type it now"', '"Waiting"', '"Race again"', '"Share"', '"Copy link"', '"Stay"', "Leave the race? Your run will not count.", '"Not counted"', '"Did not finish"']), "the lobby's buttons and lines: Ready, Leave, Type it now, Waiting, Share, Copy link, Race again, Leave the race?, Not counted");
  chk(has(run, ["`${m.join.handle} joined.`", "`Both ready. The race starts in ${", 'say("Go.")', "`You are ${ordinal(mine.place)} of ${rows.length}.`", "`You finished ${ordinal(mine.place)} of ${S.result.length}: ${speed(mine.wpm)}.`", "`${t.handle} wants to race again.`"]), "the live region says B10's sentences: joined, both ready, Go, You are 2nd of 2, You finished 2nd of 2: 84 wpm, and wants to race again");
  chk(has(run, ["The live race could not open", "Nothing has gone wrong.", "Live races need an account"]) && /Type it now" : "Open the duel"/.test(run), "a room that cannot open says so in a line and offers the recorded duel, Type it now for its maker and Open the duel for anyone else; signed out is offered Sign in");
  chk(has(sheet, ['<span class="glist__label">Live</span>', "You race at the same time, on a fresh text.", "A recorded duel: you type it, and they type it when they like."]) && /getLiveStatus/.test(read("src/assets/js/net/live-api.js")), "the sheet's Live switch and its two lines");
  chk(/\$\{who\} asks you to race now\./.test(inbox) && /action\("Join", "join"/.test(inbox) && /case "live_duel": return `\$\{by\} asks you to race now\.`/.test(pushRules) && /live_duel: "duels"/.test(pushRules), "the inbox says \"<codename> asks you to race now\" with Join, and a push says the same, in Duels and races");
  chk(has(read("src/d.njk"), ['id="od-join"', "Join the race"]) && /show\("A live race is waiting"/.test(read("src/assets/js/pages/open-duel-page.js")), "/d/<code> has one action, Join the race, while a room is open");
  chk(/\*\*Live duels\.\*\* When you and another signed-in person race a duel at the same time[^\n]*your place in the text is sent about twice a second to the other person, with your codename and your picture\. The letters you type are not sent while you race\. When you finish, your keystroke log is sent once and replayed, as a duel's is\. The room forgets who was in it ten minutes after the race ends\. The results are kept for 30 days\. Live is a switch on the Duel sheet, and it starts on/.test(priv), "the privacy page says what a live race sends, who sees it, that the room forgets in ten minutes, the 30 days, and that Live is a switch that starts on");
  const at = priv.indexOf("**Live duels.**");
  chk(at > priv.indexOf('<h2 id="site-totals">') && at < priv.lastIndexOf("{% endif %}", priv.indexOf("## Cookies")), "and it sits inside the accounts build's condition");
  chk(/\*\*Live duels\.\*\* When the Duel sheet shows Live, it starts on[^\n]*Type it now leaves the lobby and types the duel as a recording\./.test(guide) && /Live is a switch on the sheet, so any duel can be a recorded one\./.test(guide), "the guide says what Live does, and that any duel can be a recorded one");
  const cl = exists("src/changelog/release-503.md") ? read("src/changelog/release-503.md") : "";
  chk(/^release: 503$/m.test(cl) && /^order: 531$/m.test(cl) && /^accounts: true$/m.test(cl) && /^- New: Duel has a Live switch/m.test(cl), "What's new has release 503, about accounts alone");
  chk(/## Release 503: The live duel/.test(read("CHANGELOG.md")), "and CHANGELOG.md has Release 503");
}

console.log("\n## G. The browser half (two signed-in browsers against wrangler dev)");
await browserHalf();

async function browserHalf() {
  const SETTINGS = join(ROOT, "_site", "settings", "index.html");
  if (!existsSync(SETTINGS)) { console.log("  SKIP  no _site/settings/index.html: build first (accounts on) and serve _site"); return; }
  const tag = (readFileSync(SETTINGS, "utf8").match(/<meta\b[^>]*\bname=["']?gt-api["']?[^>]*>/i) || [])[0];
  const m = tag && tag.match(/\bcontent=(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i);
  const API = m && (m[1] ?? m[2] ?? m[3]) ? (m[1] ?? m[2] ?? m[3]).replace(/\/$/, "") : null;
  if (!API) { console.log("  SKIP  this build has no accounts (no gt-api tag), so it has no live races to drive"); return; }
  const BASE = (process.env.BASE_URL || "").replace(/\/$/, "");
  if (!BASE) { console.log("  SKIP  no BASE_URL: serve the accounts build and set it to drive two browsers (use localhost, not 127.0.0.1)"); return; }
  const WRANGLER = join(ROOT, "workers", "api", "node_modules", "wrangler", "bin", "wrangler.js");
  if (!existsSync(WRANGLER)) { console.log("  SKIP  workers/api/node_modules is missing: npm --prefix workers/api ci"); return; }
  let apiUrl;
  try { apiUrl = new URL(API); } catch { chk(false, `the gt-api tag is a URL: ${API}`); return; }
  if (!/^(localhost|127\.0\.0\.1)$/.test(apiUrl.hostname) || apiUrl.protocol !== "http:") { console.log(`  SKIP  this build points at ${API}; this gate drives a LOCAL Worker only`); return; }
  const { spawn, spawnSync } = await import("node:child_process");
  const { mkdtempSync, rmSync } = await import("node:fs");
  const { tmpdir } = await import("node:os");
  const { chromium } = await import("./lib/gate-browser.mjs");

  const stateDir = mkdtempSync(join(tmpdir(), "gt-live-"));
  const wrEnv = { ...process.env, CI: "1", WRANGLER_SEND_METRICS: "false" };
  const wr = (args) => spawnSync(process.execPath, [WRANGLER, ...args], { cwd: join(ROOT, "workers", "api"), encoding: "utf8", maxBuffer: 256 * 1024 * 1024, env: wrEnv });
  const mig = wr(["d1", "migrations", "apply", "guerillatype", "--local", "--persist-to", stateDir]);
  if (mig.status !== 0) { rmSync(stateDir, { recursive: true, force: true }); chk(false, "the local D1 migrations apply", (mig.stdout || "") + (mig.stderr || "")); return; }
  let apiLog = "";
  const api = spawn(process.execPath, [
    WRANGLER, "dev", "--port", apiUrl.port || "80", "--persist-to", stateDir,
    "--local-upstream", apiUrl.host, "--upstream-protocol", "http",
    "--var", `APP_ORIGIN:${BASE}`, "--var", "STATE_SECRET:local-gate-state-secret-0123456789", "--var", "DEV_LINKS:1", "--var", "LIVE_ON:1",
    "--show-interactive-dev-session=false",
  ], { cwd: join(ROOT, "workers", "api"), env: wrEnv });
  api.stdout.on("data", (d) => { apiLog += d; });
  api.stderr.on("data", (d) => { apiLog += d; });
  const stopApi = () => { try { api.kill("SIGTERM"); } catch {} try { rmSync(stateDir, { recursive: true, force: true }); } catch {} };
  process.on("exit", stopApi);
  let up = false;
  for (let i = 0; i < 120 && !up; i++) {
    try { up = (await fetch(`${API}/health`)).ok; } catch {}
    if (!up) await new Promise((r) => setTimeout(r, 500));
  }
  if (!up) { stopApi(); chk(false, "the local Worker came up", apiLog.slice(-800)); return; }

  const browser = await chromium.launch();
  const errors = [];
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  /* The live region's sentences, kept in order on the page itself. */
  const SAID = () => {
    window.__said = [];
    const watch = () => {
      const el = document.getElementById("tt-lr-say");
      if (!el || el.__watched) return !!el;
      el.__watched = true;
      new MutationObserver(() => { const t = el.textContent; if (t) window.__said.push(t); }).observe(el, { childList: true, characterData: true, subtree: true });
      return true;
    };
    new MutationObserver(watch).observe(document, { childList: true, subtree: true });
  };
  const newCtx = async (opts = {}) => {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block", ...opts });
    await ctx.addInitScript(SAID);
    return ctx;
  };
  const watchErrors = (n, p) => {
    p.on("pageerror", (e) => errors.push(`${n}: ${String(e).slice(0, 200)}`));
    p.on("console", (msg) => { if (msg.type() === "error" && !/Failed to load resource|favicon|net::ERR|WebSocket connection to 'ws:\/\/localhost:\d+\/live\/race\/ZZZZ-ZZZ2' failed/.test(msg.text())) errors.push(`${n}: ${msg.text().slice(0, 200)}`); });
  };
  async function signIn(p, email) {
    await p.goto(BASE + "/you/account/", { waitUntil: "load" });
    const asked = await p.evaluate(async ([apiBase, address]) => {
      const r = await fetch(apiBase + "/auth/email", { method: "POST", credentials: "include", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email: address, redirect: "/you/account/" }) });
      return r.json();
    }, [API, email]);
    if (!asked || !asked.devLink) throw new Error("no dev link: " + JSON.stringify(asked));
    await p.goto(asked.devLink, { waitUntil: "load" });
    await Promise.all([p.waitForURL((u) => u.origin === new URL(BASE).origin, { timeout: 20000 }), p.click("button[type=submit]")]);
    await p.waitForFunction(() => !!localStorage.getItem("tt:session.v1"), null, { timeout: 15000 });
    return p.evaluate(async (apiBase) => (await (await fetch(apiBase + "/auth/me", { credentials: "include" })).json()).user, API);
  }
  const apiCall = (p, method, path, body) => p.evaluate(async ([apiBase, mth, pth, b]) => {
    const r = await fetch(apiBase + pth, { method: mth, credentials: "include", headers: b ? { "Content-Type": "application/json" } : {}, body: b ? JSON.stringify(b) : undefined });
    return { status: r.status, body: await r.json().catch(() => null) };
  }, [API, method, path, body]);
  const surface = (p) => p.$$eval("#tt-text .tt-char", (els) => els.map((e) => (e.classList.contains("tt-char--space") ? " " : e.textContent)).join("").trim());
  /* Gaps spread as a hand's do (the Worker refuses a narrow band). */
  async function typeIt(p, lo, hi) {
    const t = await surface(p);
    await p.click(".tt-stage").catch(() => {});
    for (const ch of t) await p.keyboard.type(ch, { delay: lo + Math.floor(Math.random() * (hi - lo)) });
    return t;
  }
  /* Is anything cut off, or running sideways? */
  const fits = (p, root) => p.evaluate((sel) => {
    const out = [];
    const el = document.querySelector(sel);
    if (document.documentElement.scrollWidth > window.innerWidth + 1) out.push("the page scrolls sideways");
    if (!el) return out.concat(["no " + sel]);
    for (const n of [el, ...el.querySelectorAll("*")]) {
      const cs = getComputedStyle(n);
      if (!n.getClientRects().length || !n.textContent.trim() || n.closest(".visually-hidden,.sr-only")) continue;
      if (cs.textOverflow === "ellipsis") out.push("ellipsis on " + (n.id || n.className));
      if (cs.overflowX !== "visible" && n.scrollWidth > n.clientWidth + 1 && n.tagName !== "SVG") out.push("cut off: " + (n.id || n.className));
      const r = n.getBoundingClientRect();
      if (r.right > window.innerWidth + 1 || r.left < -1) out.push("outside the screen: " + (n.id || n.className));
      const fs = parseFloat(cs.fontSize);
      if (fs < 12 && n.children.length === 0) out.push("under 12 px: " + (n.id || n.className));
    }
    return out;
  }, root);

  const ctxA = await newCtx(), ctxB = await newCtx({ reducedMotion: "reduce" });
  const pA = await ctxA.newPage(), pB = await ctxB.newPage();
  watchErrors("A", pA); watchErrors("B", pB);
  const runsA = [], runsB = [];
  for (const [p, list] of [[pA, runsA], [pB, runsB]]) {
    p.on("response", async (r) => { if (/\/live\/race\/[^/]+\/run$/.test(r.url()) && r.request().method() === "POST") { try { list.push(await r.json()); } catch {} } });
  }
  try {
    console.log("  Signed out");
    {
      const ctx = await newCtx();
      const page = await ctx.newPage();
      watchErrors("out", page);
      await page.goto(`${BASE}/practice/?live=ABCD-EFGH`, { waitUntil: "load" });
      await page.waitForSelector("#tt-lr:not([hidden]) #tt-lr-signin", { timeout: 20000 });
      const o = await page.evaluate(() => ({ title: document.querySelector("#tt-lr-title").textContent, rec: document.querySelector("#tt-lr-recorded").getAttribute("href"), sign: document.querySelector("#tt-lr-signin").getAttribute("href") }));
      chk(o.title === "Live races need an account" && o.sign === "/you/account/" && o.rec === "/d/ABCD-EFGH", "signed out, ?live= offers Sign in and the recorded duel", JSON.stringify(o));
      await ctx.close();
    }

    const a = await signIn(pA, "live-a@example.com");
    const b = await signIn(pB, "live-b@example.com");
    chk(!!(a && a.handle && b && b.handle), "two accounts signed in", JSON.stringify([a, b]));
    await apiCall(pA, "POST", `/friends/${b.handle}`);
    await apiCall(pB, "POST", `/friends/${a.handle}`);

    console.log("  A room that cannot open");
    {
      await pB.goto(`${BASE}/practice/?live=ZZZZ-ZZZ2`, { waitUntil: "load" });
      await pB.waitForSelector("#tt-lr:not([hidden]) #tt-lr-recorded", { timeout: 25000 });
      const o = await pB.evaluate(() => ({ title: document.querySelector("#tt-lr-title").textContent, rec: document.querySelector("#tt-lr-recorded").getAttribute("href"), body: document.querySelector("#tt-lr-note-line").textContent }));
      chk(o.title === "The live race could not open" && o.rec === "/d/ZZZZ-ZZZ2" && /Nothing has gone wrong/.test(o.body), "a room that cannot open says so in one line and offers the recorded duel", JSON.stringify(o));
      chk((await fits(pB, "#tt-lr")).length === 0, "and nothing is cut off at 390 px", (await fits(pB, "#tt-lr")).join(", "));
    }

    console.log("  The sheet");
    const status = await apiCall(pA, "GET", "/live/status");
    chk(status.status === 200 && status.body && status.body.on === true, "GET /live/status answers { on: true }", JSON.stringify(status));
    await pA.goto(BASE + "/practice/?mode=words&words=10", { waitUntil: "load" });
    await pA.waitForSelector("#tt-text .tt-char", { timeout: 20000 });
    await typeIt(pA, 70, 250);
    await pA.waitForSelector("#tt-results:not([hidden]):not([data-guard])", { timeout: 20000 });
    await pA.click("#tt-duel");
    await pA.waitForSelector("#duel-sheet[open]", { timeout: 10000 });
    await pA.waitForSelector(`#duel-sheet [data-handle="${b.handle}"]`, { timeout: 10000 });
    await pA.waitForSelector("#duel-live", { timeout: 10000 });
    const sheet = await pA.evaluate(() => ({ on: document.getElementById("duel-live").checked, first: document.querySelector("#duel-sheet .glist__row").textContent.trim(), note: document.getElementById("duel-live-note").textContent, remembered: sessionStorage.getItem("gt-live-on") }));
    chk(sheet.on && sheet.first === "Live" && sheet.remembered === "1" && /same time/.test(sheet.note), "the Duel sheet shows Live on top, on to begin with, and the tab remembers the answer", JSON.stringify(sheet));

    console.log("  Making one: a friend's row");
    await Promise.all([pA.waitForURL(/\/practice\/\?live=/, { timeout: 25000 }), pA.click(`#duel-sheet [data-handle="${b.handle}"]`)]);
    const code = new URL(pA.url()).searchParams.get("live");
    chk(/^[A-Z0-9]{4}-[A-Z0-9]{4}$/.test(code || ""), "a friend's row makes an open duel and a room and lands on /practice/?live=<code>", pA.url());
    await pA.waitForSelector("#tt-lr-ready:not([disabled])", { timeout: 20000 });
    await pA.waitForSelector("#tt-lr-type-now", { timeout: 15000 });
    const lobbyA = await pA.evaluate(() => ({
      title: document.getElementById("tt-lr-title").textContent, seats: [...document.querySelectorAll("#tt-lr-seats > li")].map((x) => x.textContent.replace(/\s+/g, " ").trim()),
      link: document.getElementById("tt-lr-link").textContent, focus: document.activeElement && document.activeElement.id,
      buttons: [...document.querySelectorAll("#tt-lr button, #tt-lr a.btn")].map((x) => x.textContent.trim()), stageHidden: document.getElementById("tt-stage").hidden,
    }));
    chk(lobbyA.title === "10 words" && lobbyA.seats.length === 2 && lobbyA.seats[0].includes(a.handle) && lobbyA.seats[1] === "Waiting", "the lobby stands where the text will be: the test, a row for A, and Waiting", JSON.stringify(lobbyA));
    chk(lobbyA.link.endsWith(`/d/${code}`) && ["Share", "Copy link", "Ready", "Leave", "Type it now"].every((x) => lobbyA.buttons.includes(x)) && !lobbyA.buttons.includes("Say"), "with the link, Share, Copy link, Ready, Leave and (for its maker) Type it now, and no Say yet", JSON.stringify(lobbyA.buttons));
    chk(lobbyA.focus === "tt-lr-ready" && lobbyA.stageHidden, "Ready has focus", lobbyA.focus);
    chk((await fits(pA, "#tt-lr")).length === 0, "the lobby fits at 390 px, with nothing cut off", (await fits(pA, "#tt-lr")).join(", "));

    console.log("  The friend is told, and joins");
    await pB.goto(BASE + "/you/inbox/", { waitUntil: "load" });
    await pB.waitForSelector('#inbox-list [data-kind="live_duel"]', { timeout: 20000 });
    await pB.evaluate(() => document.querySelectorAll('#inbox-list .inbox__head[aria-expanded="false"]').forEach((x) => x.click()));
    const note = await pB.$eval('#inbox-list [data-kind="live_duel"]', (li) => ({ text: li.querySelector(".inbox__line").textContent, join: (li.querySelector('[data-action="join"]') || {}).href }));
    chk(note.text === `${a.handle} asks you to race now.` && (note.join || "").endsWith(`/practice/?live=${code}`), "B's inbox says \"<codename> asks you to race now.\", with Join to the lobby", JSON.stringify(note));
    await Promise.all([pB.waitForURL(/\/practice\/\?live=/, { timeout: 15000 }), pB.click('#inbox-list [data-kind="live_duel"] [data-action="join"]')]);
    await pB.waitForSelector("#tt-lr-ready:not([disabled])", { timeout: 20000 });
    const lobbyB = await pB.evaluate(() => ({ seats: [...document.querySelectorAll("#tt-lr-seats > li")].map((x) => x.textContent.replace(/\s+/g, " ").trim()), type: !!document.getElementById("tt-lr-type-now"), share: !!document.getElementById("tt-lr-share") }));
    chk(lobbyB.seats.length === 2 && lobbyB.seats.every((x) => x !== "Waiting") && !lobbyB.type && !lobbyB.share, "B sees both seats, no Type it now, and no link now that the seats are full", JSON.stringify(lobbyB));
    await pA.waitForFunction((h) => (window.__said || []).includes(`${h} joined.`), b.handle, { timeout: 15000 }).catch(() => {});
    chk((await pA.evaluate(() => window.__said)).includes(`${b.handle} joined.`), "A's live region says \"<codename> joined.\"", JSON.stringify(await pA.evaluate(() => window.__said)));
    chk((await fits(pB, "#tt-lr")).length === 0, "the full lobby fits at 390 px", (await fits(pB, "#tt-lr")).join(", "));

    console.log("  The countdown");
    await pA.click("#tt-lr-ready");
    await pA.waitForFunction(() => document.querySelector("#tt-lr-ready") && document.querySelector("#tt-lr-ready").getAttribute("aria-pressed") === "true");
    await pB.waitForSelector('#tt-lr-seats [data-ready]', { timeout: 10000 });
    chk(true, "A's Ready shows as a check on B's page");
    await pB.click("#tt-lr-ready");
    for (const p of [pA, pB]) await p.waitForSelector("#tt-stage.is-live-hold:not([hidden])", { timeout: 15000 });
    const hold = await Promise.all([pA, pB].map((p) => p.evaluate(() => ({
      start: Number(document.getElementById("tt-stage").dataset.liveStart), now: Date.now(), dim: Number(getComputedStyle(document.getElementById("tt-text")).opacity),
      said: window.__said.slice(-3), pop: getComputedStyle(document.getElementById("tt-lr-count")).animationName,
    }))));
    chk(hold.every((h) => h.start > h.now - 100 && h.start - h.now < 6000), "the countdown is a time in the future on each page's own clock, under five seconds ahead", JSON.stringify(hold));
    chk(hold.every((h) => h.dim < 1), "the text is drawn dimmed", JSON.stringify(hold.map((h) => h.dim)));
    for (const p of [pA, pB]) await p.waitForFunction(() => window.__said.some((x) => /^Both ready/.test(x)), null, { timeout: 5000 }).catch(() => {});
    hold.forEach((h, i) => { h.said = []; });
    for (let i = 0; i < 2; i++) hold[i].said = await [pA, pB][i].evaluate(() => window.__said.slice());
    chk(hold.every((h) => h.said.some((x) => /^Both ready\. The race starts in [45] seconds\.$/.test(x))), "the live region says \"Both ready. The race starts in 5 seconds.\"", JSON.stringify(hold.map((h) => h.said)));
    chk(hold[1].pop === "none", "with reduced motion the countdown does not scale", hold[1].pop);
    await pA.keyboard.type("xyz", { delay: 20 });
    const held = await pA.evaluate(() => ({ cursor: window.__tt.cursor, state: document.getElementById("tt-stage").dataset.state }));
    chk(held.cursor === 0 && held.state !== "running", "keys are held until the countdown ends", JSON.stringify(held));
    chk((await fits(pA, "#tt-stage")).length === 0, "the countdown fits at 390 px", (await fits(pA, "#tt-stage")).join(", "));
    const textsA = await surface(pA), textsB = await surface(pB);
    chk(textsA === textsB && textsA.split(" ").length === 10, "both pages hold the same ten words", textsA);
    for (const p of [pA, pB]) await p.waitForSelector("#tt-stage[data-live-go]", { timeout: 15000 });
    const go = await Promise.all([pA, pB].map((p) => p.$eval("#tt-stage", (e) => Number(e.dataset.liveGo))));
    chk(Math.abs(go[0] - go[1]) <= 150, `both reach the start within 150 ms of each other (${Math.abs(go[0] - go[1])} ms)`, JSON.stringify(go));
    chk((await pA.evaluate(() => window.__said)).includes("Go."), "the live region says \"Go.\"");

    console.log("  The race");
    await pA.keyboard.press("Escape");
    const asked = await pA.evaluate(() => ({ q: !document.getElementById("tt-lr-confirm").hidden, text: document.getElementById("tt-lr-confirm-q").textContent }));
    chk(asked.q && asked.text === "Leave the race? Your run will not count.", "Escape asks once whether to leave", JSON.stringify(asked));
    await pA.click("#tt-lr-leave-no");
    chk(await pA.evaluate(() => document.getElementById("tt-lr-confirm").hidden), "Stay goes back to the text");
    const sample = async (p) => p.evaluate(() => { const c = document.querySelector(".tt-pace-caret"); return c ? { t: c.style.transform, on: c.getAttribute("data-on"), who: !!c.querySelector(".tt-pace-caret__who") } : null; });
    const typingA = typeIt(pA, 60, 220), typingB = typeIt(pB, 150, 400);
    await sleep(2500);
    const s1 = await Promise.all([sample(pA), sample(pB)]);
    await sleep(1200);
    const s2 = await Promise.all([sample(pA), sample(pB)]);
    chk(s1.every((x) => x && x.who) && s1[0].t !== s2[0].t && s1[1].t !== s2[1].t, "each sees the other's cursor move, with the other's picture on it", JSON.stringify([s1, s2]));
    const mid = await pA.evaluate(() => ({ rows: [...document.querySelectorAll("#tt-lr-places .place-list__row")].map((r) => r.getAttribute("aria-label")), you: document.querySelectorAll("#tt-lr-places [data-you]").length, barLeave: !!document.getElementById("tt-lr-leave-race") }));
    chk(mid.rows.length === 2 && mid.you === 1 && mid.barLeave && mid.rows.every((r) => /^\d(st|nd|rd|th), .+, [\d.]+ wpm$/.test(r)), "the place list has two rows, each in words, with Leave beside it", JSON.stringify(mid));
    chk((await fits(pA, "#tt-stage")).length === 0, "the race fits at 390 px with nothing cut off", (await fits(pA, "#tt-stage")).join(", "));
    await Promise.all([typingA, typingB]);

    console.log("  The finish");
    for (const p of [pA, pB]) await p.waitForSelector("#tt-lr-actions", { timeout: 40000 });
    const fin = await Promise.all([pA, pB].map((p) => p.evaluate(() => ({
      list: [...document.querySelectorAll("#tt-lr-list .place-list__row")].map((r) => r.getAttribute("aria-label")),
      you: [...document.querySelectorAll("#tt-lr-list .place-list__row")].findIndex((r) => r.hasAttribute("data-you")),
      yourWpm: (document.querySelector("#tt-lr-list [data-you] .place-list__wpm") || {}).textContent,
      won: document.querySelectorAll("#tt-lr-list [data-won] .place-list__trophy").length,
      verdict: document.getElementById("tt-lr-verdict").textContent, focus: document.activeElement && document.activeElement.id,
    }))));
    chk(fin[0].list.length === 2 && JSON.stringify(fin[0].list) === JSON.stringify(fin[1].list) && fin[0].won === 1, "both pages end on the same list of two, with the trophy on the winner", JSON.stringify(fin));
    chk(/^1st, /.test(fin[0].list[0]) && fin[0].you === 0 && fin[1].you === 1, "the faster typist, A, is first", JSON.stringify(fin.map((f) => f.you)));
    chk(runsA.length === 1 && runsB.length === 1 && Math.abs(parseFloat(fin[0].yourWpm) - runsA[0].wpm) < 0.6 && Math.abs(parseFloat(fin[1].yourWpm) - runsB[0].wpm) < 0.6, "each figure is the replay's, the one the service sent back", JSON.stringify([fin.map((f) => f.yourWpm), runsA, runsB]));
    chk(/^You finished 1st of 2: [\d.]+ wpm\.$/.test(fin[0].verdict) && /^You finished 2nd of 2: [\d.]+ wpm\.$/.test(fin[1].verdict), "the verdict is \"You finished 2nd of 2: 84 wpm.\"", JSON.stringify(fin.map((f) => f.verdict)));
    chk(fin.every((f) => f.focus === "tt-lr-again"), "Race again has focus", JSON.stringify(fin.map((f) => f.focus)));
    chk((await pA.evaluate(() => window.__said)).some((x) => /^You finished 1st of 2: /.test(x)), "the live region says it");
    chk((await fits(pB, "#tt-lr-result")).length === 0, "the finish fits at 390 px, a codename wrapping rather than cut", (await fits(pB, "#tt-lr-result")).join(", "));

    console.log("  Race again");
    const before = [textsA, await pA.evaluate(() => Number(document.getElementById("tt-stage").dataset.liveStart))];
    await pA.click("#tt-lr-again");
    await pB.waitForFunction((n) => /wants to race again/.test(document.getElementById("tt-lr-again-note").textContent), null, { timeout: 10000 });
    chk(true, "B is told \"<codename> wants to race again.\" on the button's own row");
    await pB.click("#tt-lr-again");
    for (const p of [pA, pB]) await p.waitForFunction((was) => { const st = document.getElementById("tt-stage"); return st && !st.hidden && Number(st.dataset.liveStart) > was && !st.dataset.liveGo; }, before[1], { timeout: 20000 });
    const text2 = await surface(pA);
    chk(text2 !== before[0] && text2 === (await surface(pB)), "Race again starts a second countdown on a fresh text, the same on both", `${before[0]} / ${text2}`);
    for (const p of [pA, pB]) await p.waitForSelector("#tt-stage[data-live-go]", { timeout: 15000 });
    await Promise.all([typeIt(pA, 60, 220), typeIt(pB, 150, 400)]);
    for (const p of [pA, pB]) await p.waitForSelector("#tt-lr-actions", { timeout: 40000 });
    chk(runsA.length === 2 && runsB.length === 2, "the second race is replayed too", `${runsA.length} ${runsB.length}`);

    console.log("  The record");
    const rec = await apiCall(pA, "GET", "/duels/record");
    chk(rec.status === 200 && rec.body.rows.some((r) => r.handle === b.handle && r.mine === 2), "two live duels are in A's duel record", JSON.stringify(rec.body));

    console.log("  /d/<code>, and Type it now");
    const made = (await apiCall(pA, "POST", "/duels/open", { board: "words-10" })).body;
    const mkRoom = await apiCall(pA, "POST", "/live/race", { code: made.code, kind: "duel", seats: 2 });
    chk(mkRoom.status === 200, "a room opens for the duel the gate made", JSON.stringify(mkRoom));
    /* A plain static server has no /d/<code> (the site serves one page for them all, and a page
       made up by the test could not reach the local Worker), so the page's own script is run
       again on /d/ with the address set to the code's. */
    const openD = async (code) => {
      await pB.goto(`${BASE}/d/`, { waitUntil: "load" });
      await pB.evaluate(async (c) => {
        history.replaceState(null, "", `/d/${c}`);
        const src = document.querySelector('script[type="module"][src*="open-duel-page"]').src;
        await import(`${src}${src.includes("?") ? "&" : "?"}g=${Date.now()}`);
      }, code);
    };
    await openD(made.code);
    await pB.waitForSelector("#od-join:not([hidden])", { timeout: 20000 });
    const joinInfo = await pB.evaluate(() => { const j = document.getElementById("od-join") || { textContent: "(none)", getAttribute: () => "(none)" }; return { page: location.pathname, text: j.textContent, href: j.getAttribute("href") }; });
    chk(joinInfo.text === "Join the race" && joinInfo.href === `/practice/?live=${made.code}`, "with a room open, /d/<code> offers Join the race", JSON.stringify(joinInfo));
    await pA.goto(`${BASE}/practice/?live=${made.code}`, { waitUntil: "load" });
    await pA.waitForSelector("#tt-lr-type-now", { timeout: 25000 });
    await Promise.all([pA.waitForURL(/\/practice\/\?open=/, { timeout: 15000 }), pA.click("#tt-lr-type-now")]);
    chk(new URL(pA.url()).searchParams.get("open") === made.code, "Type it now leaves the room and goes to the recorded duel, /practice/?open=<code>", pA.url());
    await sleep(500);
    await openD(made.code);
    await pB.waitForSelector("#od-title:not(:empty)", { timeout: 15000 });
    chk(await pB.evaluate(() => document.getElementById("od-join").hidden), "once the maker has gone, /d/<code> offers no Join the race");
    await pB.goto(`${BASE}/practice/?live=${made.code}`, { waitUntil: "load" });
    await pB.waitForSelector("#tt-lr-recorded", { timeout: 25000 });
    chk(await pB.evaluate(() => document.getElementById("tt-lr-recorded").getAttribute("href")) === `/d/${made.code}`, "and the closed room's address offers the recorded duel", await pB.evaluate(() => document.getElementById("tt-lr-title").textContent));
  } catch (e) {
    chk(false, "the two browsers ran to the end", e && e.stack ? e.stack.split("\n").slice(0, 4).join(" | ") : String(e));
  } finally {
    await ctxA.close();
    await ctxB.close();
    await browser.close();
    stopApi();
  }
  chk(!errors.length, "no page errors", errors.join(" | "));
}

console.log(`\n${fail ? "FAILED" : "ok"}: ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
