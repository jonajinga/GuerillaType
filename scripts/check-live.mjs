#!/usr/bin/env node
/* Live races (release 502, L1; plans/duels-and-live-races.md, Part B).

   L1 is the invisible part: the race room in the account service, its
   routes, the message shapes and the limits, with LIVE_ON "0". Nothing a
   visitor can see changes, so this gate is node-only. It holds that the
   room is in the service and switched off, and that nothing else knows.

   Node, always:
     A. The account service's wiring: LIVE_ON is "0" in wrangler.jsonc; the
        RACE_ROOM binding; the migration tag live-v1 for RaceRoom, after
        chat-v1; the three daily counts as vars; the class exported by the
        Worker; the routes answering as an unknown route while LIVE_ON is
        not "1"; the sweep; and D1's migration 0092 (live_races and
        live_race_runs, with a number of its own).
     B. The messages: the shared module's two lists of types are B12's,
        in the plan's order, and the module imports nothing that is
        Worker-only or reads the browser.
     C. The limits: each number B11 gives is the one in
        workers/api/src/live/limits.ts.
     D. Nothing visible: no file under src/ but the shared messages module
        names a live race's address, and the built site, when _site is
        there, has no link to one and no live code.
     E. The Worker tests (workers/api/test/live.test.ts) cover the plan's
        rules; they run with `cd workers/api && npx vitest run test/live.test.ts`.

   The browser half comes with L2 (B18): two browser contexts against
   `wrangler dev`, the lobby, the countdown, the two pages reaching "Go"
   within 150 milliseconds, the cursors, the place list, a cut socket, a
   blocked person, a muted phrase, a watcher, the service stopped, the live
   region's sentences, reduced motion, and 390 px. It skips, saying why,
   in the build with accounts off. The place for it is marked below.

   Usage: node scripts/check-live.mjs (npm run live) */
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
  chk(/"LIVE_ON":\s*"0"/.test(w), 'LIVE_ON is "0" in wrangler.jsonc: every room is off until the owner switches it on');
  chk(/"LIVE_ROOMS_DAILY":\s*"30"/.test(w) && /"LIVE_RACES_DAILY":\s*"100"/.test(w) && /"LIVE_GUEST_DAILY":\s*"10"/.test(w), "the three daily counts are vars: 30 rooms, 100 races, 10 rooms for a signed-out browser");
  chk(/\{\s*"name":\s*"RACE_ROOM",\s*"class_name":\s*"RaceRoom"\s*\}/.test(w), "the RACE_ROOM binding names RaceRoom");
  const chat = w.indexOf('"tag": "chat-v1"'), live = w.indexOf('"tag": "live-v1"');
  chk(chat > 0 && live > chat && /"tag":\s*"live-v1",\s*"new_sqlite_classes":\s*\["RaceRoom"\]/.test(w), "the migration live-v1 makes RaceRoom a SQLite class, after chat-v1, and changes no earlier tag");
  const idx = read("workers/api/src/index.ts");
  chk(/export \{ RaceRoom \} from "\.\/live\/room\.js"/.test(idx), "the Worker exports RaceRoom");
  chk(/pathname\.startsWith\("\/live\/"\)[\s\S]{0,200}live\.route\(/.test(idx) && /if \(liveResponse\) return liveResponse/.test(idx), "index.ts hands /live/ to the live routes, and their null falls through to the ordinary 404");
  const rt = read("workers/api/src/live/routes.ts");
  chk(/if \(!liveOn\(env\) \|\| !env\.RACE_ROOM \|\|[^\n]*\) return null/.test(rt) && /liveOn = \(env: Env\): boolean => env\.LIVE_ON === "1"/.test(read("workers/api/src/live/limits.ts")), 'a route answers only while LIVE_ON is "1", and as an unknown route otherwise');
  const wanted = ['parts[1] === "race"', 'parts[1] === "guest"', 'parts[3] === "run"', 'request.headers.get("Upgrade") === "websocket"'];
  chk(wanted.every((x) => rt.includes(x)), "the routes of B13: POST /live/race, GET /live/race/<code> as a socket and as facts, POST .../run and POST /live/guest");
  chk(/replay/i.test(rt) && /checkedRun\(/.test(rt) && !/checkedRun/.test(read("workers/api/src/live/room.ts").replace(/\/\*[\s\S]*?\*\//g, "")), "the replay runs in the Worker (checkedRun) and never in the room");
  const room = read("workers/api/src/live/room.ts");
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

console.log("\n## D. Nothing visible");
{
  /* L1 shows a visitor nothing: no source file under src/ names a live
     race's address but the shared messages module (which names none). */
  const hits = walk(join(ROOT, "src")).filter((f) => {
    if (relative(ROOT, f) === MESSAGES) return false;
    if (!/\.(m?js|njk|md|html|json|css|webmanifest|txt)$/.test(f)) return false;
    return /\/live\/(race|guest)/.test(readFileSync(f, "utf8"));
  }).map((f) => relative(ROOT, f));
  chk(hits.length === 0, "no file under src/ but the messages module names a live race's address", hits.join(", "));
  const site = join(ROOT, "_site");
  if (existsSync(site)) {
    const pages = walk(site).filter((f) => /\.(html|js|json|xml|txt)$/.test(f) && !/[\\/]og[\\/]/.test(f));
    const link = pages.filter((f) => /(href|src|action)="[^"]*\/live\//.test(readFileSync(f, "utf8")) && !/[\\/]vendor[\\/]/.test(f)).map((f) => relative(site, f));
    chk(link.length === 0, "the built site has no link to a live race", link.slice(0, 5).join(", "));
    const code = pages.filter((f) => /\/live\/(race|guest)|live\/messages\.js/.test(readFileSync(f, "utf8"))).map((f) => relative(site, f));
    chk(code.length === 0, "and no page or script that opens one", code.slice(0, 5).join(", "));
  } else console.log("  (no _site: the built site is not checked)");
}

console.log("\n## E. The browser half");
/* L2 adds it here (B18): start `wrangler dev` for the account service with
   a local D1 and local objects and LIVE_ON "1", serve the accounts build
   pointed at it, and drive two browser contexts. It skips, saying why, in
   the build with accounts off. L1 has no page to drive. */
console.log("  (L2: two browsers against `wrangler dev`; nothing in L1 has a page)");

console.log(`\n${fail ? "FAILED" : "ok"}: ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
