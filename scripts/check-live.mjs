#!/usr/bin/env node
/* Live races (release 478, L1, release 479, L2 and release 480, L3;
   plans/duels-and-live-races.md, Part B).

   L1 put the race room in the account service. L2 (release 479) is the
   first release a visitor sees: the live duel between two signed-in
   people, on the typing page at /practice/?live=<code>. This gate holds
   both halves. L3 (release 480) lets a signed-out visitor join from the
   link as a guest, with a codename the service makes for the visit, and
   adds Say (the site's phrases, by number) and a mute button in the lobby
   and at the finish.

   Node, always:
     A. The account service's wiring: LIVE_ON is "0" or "1" in
        wrangler.jsonc ("1" from release 479); the RACE_ROOM binding; the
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
   inbox takes the second person to the lobby; nobody presses Ready, and a
   duel starts by itself when the second racer sits (release 983); the
   countdown dims the text and holds the keys; both reach the
   start within 150 milliseconds of each other; each sees the other's
   cursor move; both results are the replay's; Race again starts a second
   race on a fresh text; Leave asks once; Type it now leaves for the
   recorded duel and closes the room; /d/<code> offers Join the race while
   a room is open and not after; a room that cannot open offers the
   recorded duel; the live region's sentences; reduced motion; 390 px
   with no sideways scroll and no text cut off; no page errors. From
   L3 a signed-out browser joins from the link as a guest under a
   generated codename, shows in both lobbies, races to the end and is
   listed from the replay; a phrase sent by one arrives at the other, in
   the seat's row and in the live region; a muted seat's phrase does not
   arrive; Say is not there during the race; a signed-out browser past
   the day's joins is told so; 390 px. It skips,
   saying why, in the build with accounts off (a gt-api tag is what says
   which build it is), and when there is no wrangler or no _site.

   L4 (release 481) adds the live group race: node checks that Start is
   the maker's message, the sheet's Race several friends, the lobby's, the
   race's and the finish's words, and a browser section with three
   contexts in one group room (a maker on a computer and two signed-in
   friends at 390 px): the sheet makes the room, all three are listed, the
   maker has Start and Hold, Hold stops the room's own start and Start
   then begins the race, the three reach Go within 150 ms of each other,
   a computer draws both other cursors while the slowest phone draws only
   the one just ahead, the place list holds three rows and never scrolls,
   and the finish lists all three from the replay. A second group room
   that nobody holds starts by itself (release 983), with everyone racing.

   A page out of view (release 983): a race of two waits for it, the other
   page reads Away and may Race now, the hidden page's title calls its
   person back; a group starts with those in view; and a page hidden and
   shown during the countdown still races.

   L5, first half (release 482) adds watching: node checks on the room's
   `watch` and `sit` messages and the seed and start it sends a late
   arrival, Open to watch and its refusals, the signed-out watcher's `?w=1`,
   Let others watch my races (GET and PUT /live/watch, the `live_watch`
   opt-out) and its place in Settings, the privacy page's sentence and the
   guide's paragraph; and a browser section: a signed-out third context
   opens the link of a lobby that is full, then of a duel already racing,
   sees the same text, both cursors move and the place list, has no cursor
   of its own (typing does nothing), the count reads "1 watching" in words
   and is not on a racer's race screen, and at 390 px nothing is cut off;
   the maker's switch turned off keeps a new arrival out and lets go one
   already there, with the plain sentence; a seat freed in a lobby is taken
   from the watcher's Take a seat. Replays are a later release and nothing
   here promises them.

   Usage: node scripts/check-live.mjs (npm run live)
          BASE_URL=http://localhost:8940 node scripts/check-live.mjs
          (with accounts on, use localhost, not 127.0.0.1, so cookies stick) */
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { holdServiceCeiling } from "./lib/calm/service-ceiling.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");

/* The guide's race articles, read together (since the guide was split
   into topics on December 13, 2026, W6 and W9, each part of live races
   has an article of its own in src/_includes/partials/guide/). */
function guideText() {
  const dir = join(ROOT, "src/_includes/partials/guide");
  return readdirSync(dir).filter((f) => f.endsWith(".md")).sort().map((f) => readFileSync(join(dir, f), "utf8")).join("\n");
}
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
  chk(/"LIVE_ON":\s*"[01]"/.test(w), 'LIVE_ON is "0" or "1" in wrangler.jsonc ("1" from release 479): "0" turns every room off at once');
  chk(/"LIVE_ROOMS_DAILY":\s*"30"/.test(w) && /"LIVE_RACES_DAILY":\s*"100"/.test(w) && /"LIVE_JOIN_DAILY":\s*"40"/.test(w), "the three daily counts are vars: 30 rooms, 100 races, 40 seats for a signed-out browser");
  chk(/\{\s*"name":\s*"RACE_ROOM",\s*"class_name":\s*"RaceRoom"\s*\}/.test(w), "the RACE_ROOM binding names RaceRoom");
  const chat = w.indexOf('"tag": "chat-v1"'), live = w.indexOf('"tag": "live-v1"');
  chk(chat > 0 && live > chat && /"tag":\s*"live-v1",\s*"new_sqlite_classes":\s*\["RaceRoom"\]/.test(w), "the migration live-v1 makes RaceRoom a SQLite class, after chat-v1, and changes no earlier tag");
  const room0 = read("workers/api/src/live/room.ts");
  const idx = read("workers/api/src/index.ts");
  chk(/export \{ RaceRoom \} from "\.\/live\/room\.js"/.test(idx), "the Worker exports RaceRoom");
  chk(/pathname\.startsWith\("\/live\/"\)[\s\S]{0,200}live\.route\(/.test(idx) && /if \(liveResponse\) return liveResponse/.test(idx), "index.ts hands /live/ to the live routes, and their null falls through to the ordinary 404");
  const rt = read("workers/api/src/live/routes.ts");
  chk(/if \(!liveOn\(env\) \|\| !env\.RACE_ROOM \|\|[^\n]*\) return null/.test(rt) && /liveOn = \(env: Env\): boolean => env\.LIVE_ON === "1"/.test(read("workers/api/src/live/limits.ts")), 'a route answers only while LIVE_ON is "1", and as an unknown route otherwise');
  const wanted = ['parts[1] === "race"', 'parts[1] === "guest"', 'parts[1] === "guest-make"', 'parts[1] === "status"', 'parts[3] === "run"', 'parts[3] === "ask"', 'request.headers.get("Upgrade") === "websocket"'];
  chk(wanted.every((x) => rt.includes(x)), "the routes of B13: POST /live/race, GET /live/race/<code> as a socket and as facts, POST .../run and POST /live/guest, and L2's GET /live/status and POST .../ask");
  chk(/function status\(request: Request, env: Env\): Response \{\s*return json\(\{ on: true \}/.test(rt) && /m === "GET" && parts\.length === 2 && parts\[1\] === "status"/.test(rt), "GET /live/status answers { on: true }, and is an unknown route (404) while LIVE_ON is not \"1\"");
  chk(/areFriends\(env, user\.id, target\)/.test(rt) && /blockedEitherWay\(env, user\.id, target\)/.test(rt) && /prefsOf\(env, target\)\)\.duels/.test(rt) && !/spendSend\(env, user\.id\)/.test(rt) && /putLiveAsk\(env, target, user\.id, code\)/.test(rt) && /putAskInPlace\(env, to, from, "live_duel", \{\}, code/.test(read("workers/api/src/social/inbox.ts")), "the ask route takes a friend, refuses a blocked pair and Duels off, spends none of the day's sends (no limit on duels, December 16, 2026), and writes one live_duel notice, in the place of one still waiting");
  chk(/"open_duel_more", "live_duel", "welcome"/.test(read("workers/api/src/social/inbox.ts")), "live_duel is one of the inbox's kinds");
  chk(/recordResult\(this\.env, \{/.test(room0) && /kind: "duel"/.test(room0), "a finished live duel between two signed-in people goes into the duel record, where the room writes its results");
  chk(/replay/i.test(rt) && /checkedRun\(/.test(rt) && !/checkedRun/.test(read("workers/api/src/live/room.ts").replace(/\/\*[\s\S]*?\*\//g, "")), "the replay runs in the Worker (checkedRun) and never in the room");
  /* The room and what it stands on, which it shares with the games' rooms. */
  const room = room0 + read("workers/api/src/rooms/base.ts");
  chk(!/setInterval|setTimeout/.test(room.replace(/\/\*[\s\S]*?\*\//g, "")) && (room.match(/setAlarm\(/g) || []).length >= 1, "the room starts no timer: only the one alarm B11 and B14 name");
  chk(/acceptWebSocket\(/.test(room) && /webSocketMessage\(/.test(room) && /webSocketClose\(/.test(room) && /class RaceRoom extends RoomBase/.test(room0), "the room uses the Hibernation API, by the base it stands on");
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
  chk(fromBrowser.length === 14 && JSON.stringify(mod.CLIENT_TYPES) === JSON.stringify(fromBrowser), "the browser's fourteen types are B12's (eleven, L4's start, and L5's watch and sit), in its order", `${fromBrowser} vs ${mod.CLIENT_TYPES}`);
  chk(fromRoom.length === 13 && JSON.stringify(mod.SERVER_TYPES) === JSON.stringify(fromRoom), "the room's thirteen types are B12's (ten, L5's watching, release 552's wait, and look), in its order", `${fromRoom} vs ${mod.SERVER_TYPES}`);
  /* The quick start (release 978): a Race now waits for nobody, so its
     page has no Wait longer, draws no seats for the half second before
     the text, and has its recordings in hand before it draws the race.
     The room starts it a moment after its person arrives, with its own
     shorter countdown, and never closes on a person still on the way.
     The daily race starts at its hour for everyone: its room refuses a
     wait and keeps the countdown every other race has. */
  {
    const page = read("src/assets/js/pages/live-run.js"), roomSrc = read("workers/api/src/live/room.ts"), lim = read("workers/api/src/live/limits.ts"), nowSrc = read("workers/api/src/live/now.ts");
    chk(!/Wait longer"|waitLongerNow|-wait`/.test(page) && !/waitLonger/.test(read("src/assets/js/net/live-api.js")) && /S\.rn\.onHour = facts\.onHour === true;/.test(page) && /if \(r\.onHour\) return \{ ok: false, onHour: true \};/.test(roomSrc), "no lobby offers Wait longer, and the daily race's room refuses one");
    chk(/if \(solo \|\| \(!S\.rn\.onHour && rnStartsIn\(\) === 0\)\) \{/.test(page) && /S\.rn\.loading = S\.api\.getRaceNow\(S\.code\)/.test(page) && /await Promise\.race\(\[S\.rn\.loading, new Promise\(\(r\) => setTimeout\(r, 2500\)\)\]\);/.test(page), "a Race now whose start is due draws no seats, and its race waits for its recordings, two and a half seconds at most");
    chk(/export const WAIT_MS = 0;/.test(nowSrc) && /export const NOW_COUNTDOWN_MS = 3_500;/.test(lim) && /export const NOW_ARRIVE_MS = 500;/.test(lim) && /export const NOW_EMPTY_MS = 30_000;/.test(lim) && /export const COUNTDOWN_MS = 5_000;/.test(lim), "Race now waits 0 seconds, starts half a second after its person arrives, counts three and a half, and every other race still counts five");
    chk(/const open = await openRaceFor\(env, user\.id\);\n  if \(open\) return json\(\{ code: open\.code, joined: true, startsAt: now, open: open\.handle \}/.test(nowSrc) && /if \(f && f\.open && f\.seats < f\.cap && f\.here >= 1 && typeof f\.startsAt !== "number"\) return r;/.test(read("workers/api/src/live/open-rooms.ts")) && read("src/assets/js/pages/race-page.js").includes("status.textContent = `You are joining a race ${r.open} made.`;"), "Race now seats a person in an open race with somebody waiting in it before it turns to recordings, and the Race page says whose race it is");
    chk(/if \(this\.dueNow\(r\)\) await this\.ctx\.storage\.setAlarm\(this\.now\(\) \+ NOW_ARRIVE_MS\);/.test(roomSrc) && /if \(!here\.length && !r\.onHour && this\.now\(\) < r\.startsAt \+ NOW_EMPTY_MS - 50\)/.test(roomSrc) && /typeof r\.startsAt === "number" && !r\.onHour && r\.round === 0 \? NOW_COUNTDOWN_MS : COUNTDOWN_MS/.test(roomSrc), "the room starts a due Race now on its first arrival, waits half a minute for a person on the way, and keeps five seconds for the daily race");
  }
  /* A visitor's race speaks as a room does, so its recordings are drawn
     dressed too: `look` comes before the seats (RR7 with release 657). */
  {
    const had = globalThis.sessionStorage, recs = [{ handle: "AmberRaven706", pic: "m:head:grin:teal", worn: ["head-cap"], wpm: 60, acc: 99, ms: 40000, log: "x" }];
    const kept = new Map([["tt:solo-race", JSON.stringify({ note: "n", board: "words-50", seed: 1, recs, at: Date.now() })]]);
    Object.defineProperty(globalThis, "sessionStorage", { configurable: true, value: { getItem: (k) => kept.get(k) ?? null, setItem: (k, v) => kept.set(k, v), removeItem: (k) => kept.delete(k) } });
    const { client } = await (await import(pathToFileURL(join(ROOT, "src/assets/js/live/solo-race.js")).href)).createSolo({});
    const heard = [];
    for (const t of ["look", "room", "start"]) client.on(t, (m) => heard.push([t, m]));
    client.connect();
    await new Promise((r) => setTimeout(r, 30));
    Object.defineProperty(globalThis, "sessionStorage", { configurable: true, value: had });
    chk(heard.map((x) => x[0]).join() === "look,room,start" && JSON.stringify(heard[0][1].list[0].worn) === '["head-cap"]', "a visitor's race says what the recordings' pictures wear before anyone is drawn, as a room does", JSON.stringify(heard.map((x) => x[0])));
  }
  const keysOf = (s) => Object.fromEntries([...s.matchAll(/^\| `([a-z]+)` \|\s*([^|]*?)\s*\|/gm)].filter((m) => m[1] !== "t").map((m) => [m[1], [...m[2].matchAll(/`([a-z]+)`/g)].map((k) => k[1])]));
  const planBrowser = keysOf(b12.slice(0, split));
  const shapes = mod.clientShapes();
  chk(Object.entries(planBrowser).every(([t, ks]) => JSON.stringify([...ks].sort()) === JSON.stringify([...shapes[t]].sort())), "each browser message has the keys B12 lists, and no other", JSON.stringify(shapes));
  const src = read(MESSAGES);
  chk(!/\b(window|document|fetch|localStorage|cloudflare:|DurableObject)\b/.test(src.replace(/\/\*[\s\S]*?\*\//g, "")) && /from "\.\.\/social\/phrases\.js"/.test(src), "the module is plain ES: no Worker import, no browser global; a phrase is a number in social/phrases.js");
  chk(mod.parseClient(JSON.stringify({ t: "start" })).ok && !mod.parseClient(JSON.stringify({ t: "start", n: 1 })).ok && ["not_maker", "too_few", "busy"].every((c) => mod.ERR_CODES.includes(c)), "start is a message with no keys, and its refusals are named: not_maker, too_few, busy");
  chk(mod.parseClient(JSON.stringify({ t: "watch", on: false })).ok && !mod.parseClient(JSON.stringify({ t: "watch" })).ok && !mod.parseClient(JSON.stringify({ t: "watch", on: 0 })).ok && mod.parseClient(JSON.stringify({ t: "sit" })).ok && !mod.parseClient(JSON.stringify({ t: "sit", n: 1 })).ok && ["no_watch", "no_seat", "locked"].every((c) => mod.ERR_CODES.includes(c)), "watch takes one boolean and sit nothing, and the refusals are named: no_watch, no_seat, locked");
  chk(mod.isServerMessage({ t: "watching", count: 3 }) && !mod.isServerMessage({ t: "watching", count: -1 }) && !mod.isServerMessage({ t: "watching", count: 3, who: "x" }) && mod.isServerMessage({ t: "room", kind: "duel", state: "racing", you: null, seats: [], watching: 1, board: "words-25", watch: true, seed: 7, at: 123456 }) && !mod.isServerMessage({ t: "room", kind: "duel", state: "racing", you: null, seats: [], watching: 1, board: "words-25", seed: -1 }), "the room's `watching` carries a count alone, and `room` may carry whether the race is open to watch, and the seed and start of a race under way");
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
  has(/export const AUTO_GROUP_MS = 10_000;/, "a group starts by itself 10 seconds after the latest person sat");
  has(/MESSAGES_PER_SECOND = 4;/, "4 messages a second from one socket");
  has(/MAX_FRAME_BYTES = 256;/, "a message is at most 256 bytes");
  has(/PHRASE_GAP_MS = 3_000;/, "a phrase every 3 seconds");
  has(/CLEAR_AFTER_MS = 10 \* 60_000;/, "the room's storage is cleared 10 minutes after the race ends");
  has(/KEEP_DAYS = 30;/, "results in D1 for 30 days");
  has(/STRIKES = 3;/, "a socket that misbehaves is closed at the third time (B8)");
  has(/TIME_ALLOWANCE_MS = 2_000;/, "the room's time check allows two seconds (B8)");
  has(/DEFAULT_ROOMS = 30;/, "30 rooms an account may open in a day");
  has(/DEFAULT_RACES = 100;/, "100 races an account may type in a day");
  has(/DEFAULT_GUEST_JOINS = 40;/, "40 seats a day in live races for a network with no account, before the check");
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
  chk(t.includes("L3: lets a guest send phrases and mute, under the same gap as anyone"), "and L3: a guest sends phrases and mutes under the room's own gap");
  chk(t.includes('describe("L5: watching"') && ["a late arrival watches and gets what it needs to draw the race", "a watcher cannot send ready, positions or a run", "the count of watchers rises and falls", "lets at most 20 watch", "Open to watch off refuses a new watcher and lets go one already there", "only the maker may switch Open to watch", "Let others watch my races off makes rooms start closed to watching", "takes a free seat after the finish", "a signed-out visitor watches with no token"].every((x) => t.includes(x)), "and L5: a late arrival draws the race, a watcher cannot send, the count rises and falls, the limit of 20, Open to watch off and its refusals, the Settings switch, a seat after the finish, a signed-out watcher");
  chk(t.includes('describe("L4: the live group race"') && ["seats eight, and a ninth person watches", "never starts by itself: Start is the maker's", "leaves a seat that was not ready out of the round", "closes a group room when its maker leaves"].every((x) => t.includes(x)), "and L4: eight seats and a ninth who watches, Start and its refusals, a seat that sits a round out, did-not-finish last, no duel record");
}

console.log("\n## F. The words");
{
  const run = read("src/assets/js/pages/live-run.js");
  const sheet = read("src/assets/js/social/duel-sheet.js");
  const inbox = read("src/assets/js/pages/inbox-page.js");
  const pushRules = read("src/assets/js/social/push-rules.js");
  const priv = read("src/privacy.md");
  const guide = guideText();
  const has = (text, bits) => bits.every((b) => text.includes(b));
  chk(has(run, ['"Hold"', "The race starts when a second racer sits.", "Waiting for the maker to start.", '"Leave"', '"Type it now"', '"Waiting"', '"Race again"', '"Share"', '"Copy link"', '"Stay"', "Leave the race? Your run will not count.", '"Not counted"', '`Did not finish${howFar(r.n)}`']) && !run.includes("-ready`"), "the lobby's buttons and lines, with no Ready button: Hold, the line for a lone racer, Waiting for the maker, Leave, Type it now, Waiting, Share, Copy link, Race again, Leave the race?, Not counted");
  chk(has(run, ["`${waitsOn.handle} is away. The race starts when they are back.`", "<span>Away</span>", "`${handle} is here to race | GuerillaType`", "playBell()", 'Notification.permission === "granted"']) && !run.includes("requestPermission") && /seats\.every\(\(s\) => !s\.away\)/.test(read("workers/api/src/live/room.ts")), "a page out of view: the room starts no race on it, the other page reads Away and why it waits, and the hidden one is called back with its title, the bell, and a notice only where notices were already allowed");
  chk(has(run, ["`${m.join.handle} joined.`", "`The race starts in ${secs} seconds.`", 'say("Go.")', "`You are ${ordinal(mine.place)} of ${rows.length}.`", "`You ${(myRow || mine).tied ? \"tied for\" : \"finished\"} ${ordinal((myRow || mine).place)} of ${rows.length}.`", "`${t.handle} wants to race again.`"]) && !run.includes("Both ready"), "the live region says B10's sentences: joined, the race starts in 5 seconds, Go, You are 2nd of 2, You finished 2nd of 2: 84 wpm, and wants to race again");
  chk(has(run, ["The live race could not open", "You can still take the duel as a recording."]) && /Type it now" : "Open the duel"/.test(run) && !run.includes("Live races need an account"), "a room that cannot open says so in a line and offers the recorded duel, Type it now for its maker and Open the duel for anyone else; a signed-out visitor is no longer sent away to sign in");
  chk(has(run, ["No more live races today", '"Sign in"', '"Take a test"', "S.api.liveErrorText(e)"]) && /You can join \$\{most\} live races a day without signing in\. Try again tomorrow, or sign in\./.test(read("workers/api/src/live/routes.ts")), "a signed-out browser past the day's joins is told what happened and what to do next, with Sign in and Take a test, in the service's own sentence");
  const say = read("src/assets/js/live/say.js");
  const sayCode = say.replace(/\/\*[\s\S]*?\*\//g, "");
  chk(/from "\.\.\/social\/phrases\.js"/.test(say) && /PHRASES\.forEach\(\(text, k\)/.test(sayCode) && /onSay\(k\)/.test(sayCode) && !/<input|<textarea|contenteditable/i.test(sayCode), "Say lists the site's own phrases (social/phrases.js, the inbox's list) and hands the page a number; it has no field to write in");
  chk(/aria-haspopup", "menu"/.test(sayCode) && /aria-expanded", "false"/.test(sayCode) && /menuButton\(btn, menu\)/.test(sayCode) && /SAY_GAP_MS = 3_000/.test(sayCode) && /aria-disabled", "true"/.test(sayCode), "Say is a pop-up button (aria-haspopup and aria-expanded; the arrow keys and Escape are the menu button's), unavailable for the room's 3 seconds after a press");
  chk(has(run, ["S.client.say(k)", "S.client.mute(n, on)", "`${s.handle}: ${PHRASES[m.k]}`", "`Muted ${s.handle}.`", "`Unmuted ${s.handle}.`", "`Mute ${s.handle}`", 'icon(on ? "volume-x" : "volume-2")']) && /\.on\("say", onSayMsg\)/.test(run) && /S\.phase === "countdown" \|\| S\.phase === "racing"\) return;/.test(run), "a phrase goes out by number, comes in beside its seat's row and in the live region as \"<codename>: <phrase>\", and not during the race; each other seat has a mute button");
  chk(has(run, ["S.guest = kept || await joinGuest()", "storedGuest(", "liveSocketUrl(S.code, S.guest && S.guest.token, S.watchOnly)", "S.guest && S.guest.token);", "!S.guest && "]) && /joinLiveAsGuest = \(code, token = ""\) => apiFetch\("\/live\/guest"/.test(read("src/assets/js/net/live-api.js")) && /\?g=\$\{enc\(guestToken\)\}/.test(read("src/assets/js/net/live-api.js")), "a signed-out visitor joins as a guest: the token is asked for once and kept in the tab, rides on the socket and on the run, and no Add friend is offered to a guest");
  const icons = read("src/assets/js/util/icons.js");
  chk(["message-square", "volume-2", "volume-x", "chevron-down"].every((n) => new RegExp(`"${n}": "M`, "i").test(icons)), "the icons are ones already on the site: message-square, volume-2, volume-x and chevron-down");
  chk(has(sheet, ['<span class="glist__label">Live</span>', "On a fresh text."]) && /getLiveStatus/.test(read("src/assets/js/net/live-api.js")), "the sheet's Live switch and its line");
  chk(/\$\{who\} asks you to race now\./.test(inbox) && /action\("Join", "join"/.test(inbox) && /case "live_duel": return `\$\{by\} asks you to race now\.`/.test(pushRules) && /live_duel: "duels"/.test(pushRules), "the inbox says \"<codename> asks you to race now\" with Join, and a push says the same, in Duels and races");
  chk(has(read("src/d.njk"), ['id="od-who"']) && /getCode\(code\)/.test(read("src/assets/js/pages/open-duel-page.js")) && /export const getCode = \(code\) => apiFetch\(`\/codes\/\$\{enc\(code\)\}`/.test(read("src/assets/js/net/live-api.js")) && /CREATE TABLE IF NOT EXISTS play_codes/.test(read("workers/api/migrations/0129_play_codes.sql")) && /export const KINDS: Record<string, KindAnswer> = \{ race: raceAnswer \};/.test(read("workers/api/src/live/codes.ts")), "what a code is: migration 0129's table, one route, GET /codes/<code>, a place for another kind, and the list of seats on /d/<code>");
  chk(has(read("src/d.njk"), ['id="od-join"', "Join the race"]) && /show\("A live race is waiting"/.test(read("src/assets/js/pages/open-duel-page.js")), "/d/<code> has one action, Join the race, while a room is open");
  chk(/\*\*Live duels\.\*\* When you and another signed-in person race a duel at the same time[^\n]*your place in the text is sent about twice a second to the others in the race and to anyone watching, with your codename and your picture\. The letters you type are not sent while you race\. When you finish, your keystroke log is sent once and replayed, as a duel's is\. The room forgets who was in it ten minutes after the race ends\. The results are kept, with how long after Go each racer's first key reached the service\. Live is a switch on the Duel sheet, and it starts on/.test(priv), "the privacy page says what a live race sends, who sees it (the others in the race and anyone watching), that the room forgets in ten minutes, that the results are kept (since December 16, 2026), and that Live is a switch that starts on");
  const at = priv.indexOf("**Live duels.**");
  chk(at > priv.indexOf('<h2 id="site-totals">') && at < priv.lastIndexOf("{% endif %}", priv.indexOf("## Cookies")), "and it sits inside the accounts build's condition");
  chk(/It is the duel sheet's \*\*Live\*\* switch, and it starts on\./.test(guide) && /\*\*Race now\*\*, which leaves the lobby for a race against recordings, and \*\*Type it now\*\*, which types the duel as a recording\./.test(guide) && /Turn \*\*Live\*\* off on the sheet, and any duel is a recorded one\./.test(guide), "the guide says what Live does, and that any duel can be a recorded one");
  chk(/You do not need an account to race\. \*\*Race now\*\* races you against recordings at once/.test(guide) && /it keeps none of them\. It counts your races for a day by your network, up to 60/.test(guide) && /gives you a codename for that visit/.test(guide) && /It is tied to no account\./.test(guide) && /There is no \*\*Add friend\*\* for a codename made for a visit\./.test(guide) && /nothing you type is ever sent/.test(guide) && /Say is not there while you race\./.test(guide), "the guide says how to join signed out and what Say is");
  chk(/Signed out, you join or make a race under a codename made for that visit\. Your run is kept under that codename, so the race can be watched again, and is tied to no account\./.test(priv) && /Say sends one of the site's own phrases by its number and nothing else/.test(priv) && priv.indexOf("Signed out, you join or make a race") < priv.lastIndexOf("{% endif %}", priv.indexOf("## Cookies")), "the privacy page says what a signed-out visit keeps, inside the accounts condition");
  const room4 = read("workers/api/src/live/room.ts").replace(/\/\*[\s\S]*?\*\//g, "");
  const liveApi = read("src/assets/js/net/live-api.js");
  chk(/private async maybeStart\(\) \{[\s\S]{0,200}r\.kind !== "duel"\) return;/.test(room4) && /case "start": return this\.onStart\(/.test(room4) && ["not_maker", "too_few", "busy"].every((c) => room4.includes(`"${c}"`)), "the room's ready rule starts a duel alone, and a group's Start is the maker's message, refused as not_maker, too_few or busy");
  chk(/this\.err\(ws, "not_maker"\)/.test(room4) && /r\.kind === "duel"/.test(room4) && !/r\.kind === "group"[^\n]*maybeAgain/.test(room4), "after a group race each person presses Race again, and the maker's Start begins the next round");
  chk(has(sheet, ["Race several friends", "Make the race", "Choose one friend instead", "MAX_GROUP = 7", "MIN_GROUP = 2", "lv.makeLiveGroup(made.code)", "lv.askLiveRace(made.code, h)"]) && /makeLiveGroup = \(code\) => apiFetch\("\/live\/race", \{ method: "POST", body: JSON\.stringify\(\{ code, kind: "group", seats: 8 \}\) \}\)/.test(liveApi), "the Duel sheet's Race several friends chooses two to seven, makes a group room of eight seats and asks each friend");
  chk(has(run, ['"Start"', "The race has started. You can join the next one.", "`The race starts in ${secs} seconds.`", "Start needs at least two ready seats.", "Waiting for the maker to start.", "This race is full"]) && /S\.client\.start\(\)/.test(run), "a group's lobby has Start for the maker, the Race again view says what Start needs, and the live region says \"The race starts in 5 seconds.\"");
  chk(has(run, ["function showNearest()", "wide.matches", "new PaceCaret(engine, 40", 'car.el.style.display', "function finishList("]) && /others\(\)/.test(run), "a computer draws every other cursor, a phone the one just ahead and the one just behind; the finish lists everyone who raced");
  chk(/private passMaker\(/.test(room4) && /handed = r\.kind === "group" && this\.passMaker\(s\.n, ws\)/.test(room4) && /this\.fanout\(\{ t: "seat", n: next\.n, maker: true \}/.test(room4) && /"maker\?": \(v\) => v === true/.test(read(MESSAGES)) && has(run, ["const isMaker = ", "can start the next race.", '"You can start the next race."']), "when a group's maker goes, the lowest seat still here takes over and everyone is told; the page gives it Start and says so once; with nobody else here the room closes");
  const cl5 = exists("src/changelog/release-481.md") ? read("src/changelog/release-481.md") : "";
  chk(/^release: 481$/m.test(cl5) && /^order: 509$/m.test(cl5) && /^accounts: true$/m.test(cl5) && /^- New: On the Duel sheet, Race several friends/m.test(cl5) && /## Release 481: The live group race/.test(read("CHANGELOG.md")), "What's new has release 481, about accounts alone, and CHANGELOG.md has Release 481");
  chk(/A group race works the same way: up to eight people[^\n]*A group race, or a duel with a person who is signed out, adds nothing to a duel record\./.test(priv) && /## Racing with several friends/.test(guide) && /\*\*Race several friends\*\*/.test(guide) && /The race starts by itself, ten seconds after the latest person sat/.test(guide) && /press \*\*Start\*\* to begin sooner, or \*\*Hold\*\*/.test(guide) && /It adds nothing to your \[duel record\]/.test(guide), "the privacy page and the guide say what a group race is");
  const cl4 = exists("src/changelog/release-480.md") ? read("src/changelog/release-480.md") : "";
  chk(/^release: 480$/m.test(cl4) && /^order: 508$/m.test(cl4) && /^accounts: true$/m.test(cl4) && /^- New: You can join a live duel from its link without signing in/m.test(cl4) && /^- New: Say, /m.test(cl4) && /## Release 480: Guests and Say/.test(read("CHANGELOG.md")), "What's new has release 480, about accounts alone, and CHANGELOG.md has Release 480");
  const cl = exists("src/changelog/release-479.md") ? read("src/changelog/release-479.md") : "";
  chk(/^release: 479$/m.test(cl) && /^order: 507$/m.test(cl) && /^accounts: true$/m.test(cl) && /^- New: Duel has a Live switch/m.test(cl), "What's new has release 479, about accounts alone");
  chk(/## Release 479: The live duel/.test(read("CHANGELOG.md")), "and CHANGELOG.md has Release 479");
}

console.log("\n## F2. Watching (L5, release 482)");
{
  const strip = (t) => t.replace(/\/\*[\s\S]*?\*\//g, "");
  const room = strip(read("workers/api/src/live/room.ts"));
  const rt = strip(read("workers/api/src/live/routes.ts"));
  const run = read("src/assets/js/pages/live-run.js");
  const wv = read("src/assets/js/live/watch-view.js");
  const wvCode = strip(wv);
  const priv = read("src/privacy.md");
  const guide = guideText();
  const has = (text, bits) => bits.every((b) => text.includes(b));
  chk(/seed: r\.seed, at: r\.at/.test(room) && /r\.state === "countdown"/.test(room) && /watch: canWatch\(r\)/.test(room) && !/rankedText\([^)]*\)[^\n]*send\(/.test(room), "the room sends a late arrival the seed and the start (and whether the race is open to watch), and never the text");
  chk(/att\.role === "watch" && r\.state === "finished"[\s\S]{0,120}t: "result"/.test(room), "a watcher who arrives after the finish is sent the results");
  chk(/if \(!canWatch\(r\)\) \{ this\.err\(ws, "no_watch", 4403\); return; \}/.test(room) && /this\.watching\(ws\) >= WATCHERS\) \{ this\.err\(ws, "full", 4409\)/.test(room), "an arrival who cannot be seated is told the race is not open to watch (and closed), or that it has all the watchers it can hold");
  chk(/private async onWatch\([^)]*\) \{[\s\S]{0,400}me\.key !== r\.maker\) \{ this\.err\(ws, "not_maker"\)[\s\S]{0,300}on && r\.lock\) \{ this\.err\(ws, "locked"\)[\s\S]{0,300}x\.att\.role === "watch"\) this\.err\(x\.ws, "no_watch", 4403\)/.test(room), "Open to watch is the maker's alone, cannot be turned on in a room whose maker turned off Let others watch my races, and turned off lets go every watcher, telling each");
  chk(/key\.startsWith\("w:"\)/.test(room) && /who = \{ key: "w:"/.test(rt) && /q\.get\("w"\) === "1"/.test(rt), "a signed-out watcher (?w=1) is given a key that never takes a seat, spends no guest join, and needs no token");
  chk(/watching\(\);?\s*\}/.test(room) || /announceWatching\(/.test(room), "the room tells the others how many watch as watchers come and go");
  chk(/"watching" \}, null|t: "watching", count/.test(room) && /!racers\.has\(a\.n\)/.test(room), "the count goes to the lobby, the finish and the watchers, and to no racer during a race");
  chk(/optedOut\(env, user\.id, "live_watch"\)/.test(rt) && /watch,? ?\}\)|watch \}\)/.test(rt) && /setOptOut\(env, user\.id, "live_watch", !body\.on\)/.test(rt) && /parts\[1\] === "watch" && m === "GET"/.test(rt) && /parts\[1\] === "watch" && m === "PUT"/.test(rt) && /"live_watch"/.test(read("workers/api/src/social/defaults.ts")), "Let others watch my races is an opt_outs row (live_watch), read when the room is made, with GET and PUT /live/watch, and no migration");
  chk(!readdirSync(join(ROOT, "workers/api/migrations")).some((f) => /live_watch/.test(f)) && !/\bALTER TABLE\b/i.test(room), "no migration is made for it");
  const sc = read("src/assets/js/util/settings-copy.js"), sw = read("src/assets/js/pages/privacy-switches.js");
  chk(/"privacy-live-watch": \{\s+label: "Let others watch my races"/.test(sc) && /id: "privacy-live-watch", read: \(m\) => m\.getLiveWatch, write: \(m\) => m\.setLiveWatch, api: "\.\.\/net\/live-api\.js"/.test(sw) && /row\.toggle\("privacy-live-watch", \{ checked: true, attrs: "disabled" \}\)/.test(read("src/_includes/partials/settings/privacy.njk")), "Settings, under Privacy, has Let others watch my races, wired to the service");
  chk(/getLiveWatch = \(\) => apiFetch\("\/live\/watch"/.test(read("src/assets/js/net/live-api.js")) && /setLiveWatch = \(on\) => apiFetch\("\/live\/watch", \{ method: "PUT"/.test(read("src/assets/js/net/live-api.js")), "and the browser's two calls are there");
  const sentence = "Anyone with a race's link can watch it, and while a race open to watching is under way, the Race page offers Watch to anyone who opens it, with a count of the races begun that day, which names nobody. A person who presses Race now within 20 seconds of you may be given your text: they see your race as a watcher does, and each sees the other's result. To stop both for your races, turn off Open to watch in the race's lobby, or Let others watch my races in Settings, under Privacy.";
  const at = priv.indexOf(sentence);
  chk(at > priv.indexOf("**Live duels.**") && at < priv.lastIndexOf("{% endif %}", priv.indexOf("## Cookies")), "the privacy page says how to stop watching, in B16's words, inside the accounts condition");
  chk(/Anyone with a live race's link can watch it\./.test(guide) && /"3 watching"/.test(guide) && /\*\*Take a seat\*\*/.test(guide) && /You do not need an account\./.test(guide) && /\*\*Open to watch\*\* in the lobby/.test(guide) && /Let others watch my races\]\(\/settings\/profile-and-data\/#privacy-live-watch\), in Settings under Privacy/.test(guide), "the guide has an article on watching");
  chk(has(run, ['"Take a seat"', "Open to watch<span class=\"glist__sub\">", "This race is not open to watch", "This race has all the watchers it can hold", "${n} watching", 'icon("eye")', "You are watching.", "The race is over.", "Let others watch my races is off in Settings, under Privacy"]) && /role", "switch"/.test(run) && /aria-checked/.test(run), "a watcher's words: Take a seat, the count in words beside the eye, You are watching, The race is over; the maker's switch is a switch with a name, and the two refusals are in plain sentences");
  chk(/liveSocketUrl\(S\.code, S\.guest && S\.guest\.token, S\.watchOnly\)/.test(run) && /watchOnly \? "\?w=1"/.test(read("src/assets/js/net/live-api.js")), "a signed-out watcher opens the socket with ?w=1 and no codename");
  const racing = run.slice(run.indexOf("function started(engine)"), run.indexOf("function applyState"));
  chk(!/watching|eye/i.test(racing), "nothing about watchers is added to a racer's race screen");
  chk(!/from "\.\.\/engine\//.test(wvCode) && !/\b(fetch|WebSocket|localStorage)\b/.test(wvCode) && /from "\.\.\/social\/place-list\.js"/.test(wvCode) && /position:absolute|live-watch__cursor/.test(wvCode), "the watcher's view is drawn by hand: it loads no typing engine and reads no network");
  chk(!/replay/i.test(read("src/changelog/release-482.md")) && !/replay/i.test(run.slice(run.indexOf("Watching (release 482"), run.indexOf("import { rankedText"))), "no sentence of this release promises replays");
  const icons = read("src/assets/js/util/icons.js");
  chk(["eye", "eye-off"].every((n) => new RegExp(`"${n}": "M`, "i").test(icons)), "the eye icon and eye-off are ones already on the site");
  const css = read("src/assets/css/partials/pages/practice.css");
  chk(/\.live-watch__cursor\{/.test(css) && !/text-overflow:ellipsis/.test(css.slice(css.indexOf(".live-watching{"), css.indexOf(".tt-pace-caret__who{"))), "the watcher's styles are there, and no ellipsis in them");
  const cl6 = exists("src/changelog/release-482.md") ? read("src/changelog/release-482.md") : "";
  chk(/^release: 482$/m.test(cl6) && /^order: 510$/m.test(cl6) && /^accounts: true$/m.test(cl6) && /^- New: Anyone with a live race's link can watch it\./m.test(cl6) && /^- New: Open to watch /m.test(cl6) && /^- New: Let others watch my races/m.test(cl6) && /## Release 482: Watching a live race/.test(read("CHANGELOG.md")), "What's new has release 482, about accounts alone, and CHANGELOG.md has Release 482");
  const plan = read("plans/duels-and-live-races.md");
  chk(/L5, first half, is built as release 482/.test(plan) && /replays, which follow/.test(plan), "the plan says what the first half of L5 built, and that replays follow");
  const od = read("src/assets/js/pages/open-duel-page.js");
  chk(/const watchable = /.test(od) && has(od, ['"Watch the race"', '"A live race is under way"']), "/d/<code> offers Watch the race while a race is under way");
}

console.log("\n## F3. Replays (L5, second half, release 483)");
{
  const strip = (t) => t.replace(/\/\*[\s\S]*?\*\//g, "");
  const room = strip(read("workers/api/src/live/room.ts"));
  const rt = strip(read("workers/api/src/live/routes.ts"));
  const run = read("src/assets/js/pages/live-run.js");
  const rv = read("src/assets/js/live/replay-view.js"), rvCode = strip(rv);
  const rp = read("src/assets/js/live/replay-plan.js"), rpCode = strip(rp);
  const wv = strip(read("src/assets/js/live/watch-view.js"));
  const priv = read("src/privacy.md");
  const guide = guideText();
  const plan = read("plans/duels-and-live-races.md");
  const has = (text, bits) => bits.every((b) => text.includes(b));
  const mig = exists("workers/api/migrations/0094_live_replays.sql") ? read("workers/api/migrations/0094_live_replays.sql") : "";
  chk(/ALTER TABLE live_races ADD COLUMN open_watch INTEGER NOT NULL DEFAULT 1;/.test(mig) && !/DROP|DELETE|UPDATE /.test(strip(mig.replace(/^--.*$/gm, ""))) && /INSERT OR REPLACE INTO live_races \([^)]*open_watch\)/.test(room) && /canWatch\(r\) \? 1 : 0/.test(room), "migration 0094 adds live_races.open_watch with a default (safe before the Worker), and the room writes whether the race was open to watch when its countdown begins");
  chk(/parts\[1\] === "replay" && parts\.length === 3 && m === "GET"/.test(rt) && /ended_at IS NOT NULL/.test(rt) && !/started_at >= \?/.test(rt.slice(rt.indexOf("async function replay("), rt.indexOf("\n}\n", rt.indexOf("async function replay(")))) && /place IS NOT NULL/.test(rt), "GET /live/replay/<code> serves only a finished race, of any age (release 555), and only runs that were placed (a refused run was never kept)");
  chk(/r\.open_watch !== 0 \|\| mineOf\.has\(r\.id\)/.test(rt) && /who\.guest \? "guest_id" : "user_id"/.test(rt) && /blockedEitherWay\(env, who\.user, maker\)/.test(rt), "a race closed to watching is served only to the people who raced it (by session or guest token), and a person the maker blocked has nothing");
  chk(/optedOut\(env, r\.user_id, "live_replay"\)/.test(rt) && /log: shown \? r\.log : null/.test(rt) && /setOptOut\(env, user\.id, "live_replay", !body\.on\)/.test(rt) && /parts\[1\] === "replay-switch" && m === "GET"/.test(rt) && /parts\[1\] === "replay-switch" && m === "PUT"/.test(rt) && /"live_replay"/.test(read("workers/api/src/social/defaults.ts")), "Let others replay my races is an opt_outs row (live_replay) that leaves a person's log out for others and not for themselves, with GET and PUT /live/replay-switch, and no migration for it");
  chk(!readdirSync(join(ROOT, "workers/api/migrations")).some((f) => /live_replay_switch|live_replay\./.test(f)), "no migration is made for the switch");
  chk(!/DELETE FROM live_races WHERE started_at/.test(rt) && /ON DELETE CASCADE/.test(read("workers/api/migrations/0092_live_races.sql").split("live_race_runs")[1] || ""), "no sweep removes a race by age (release 555); its runs and logs go with it, by cascade, when it goes with an account");
  /* The player. */
  chk(has(rv, ['"Move through the race"', "aria-valuetext", '"Play"', '"Pause"', 'back = "Result"', "Back to the "]) && /clockWords\(t, total\)/.test(rvCode) && /\.type = "range"/.test(rvCode) && /SPEEDS = \[\{ value: "0\.5", label: "0\.5x" \}, \{ value: "1", label: "1x" \}, \{ value: "2", label: "2x" \}\]/.test(rvCode) && /popupButton\(\{ name: "Speed"/.test(rvCode), "the controls: Play or Pause, a range with a name and a value in words, the time, and a pop-up button for 0.5x, 1x and 2x");
  chk(/STEP_MS = 5000/.test(rvCode) && /e\.key === " "/.test(rvCode) && /ArrowRight/.test(rvCode) && /ArrowLeft/.test(rvCode) && /tg\.closest\("button, a"\)/.test(rvCode), "Space plays and pauses, the arrow keys step five seconds, and a button keeps its own Space");
  chk(/replayClock\(t, total, playing, end\)/.test(rvCode) && /`\$\{f\(now\)\} \/ \$\{f\(all\)\}`/.test(rpCode) && /`\$\{now\} \$\{now === 1 \? "second" : "seconds"\} of \$\{all\}`/.test(rpCode), "the time is written 0:09 / 0:17 and the bar's value 9 seconds of 17");
  chk(!/\b(fetch|WebSocket|localStorage|XMLHttpRequest)\b/.test(rvCode) && !/\b(fetch|WebSocket|localStorage|XMLHttpRequest)\b/.test(rpCode), "the replay reads no network: the page fetches it and hands it over");
  chk(/import\("\.\.\/share\/replay\.js"\)/.test(rpCode) && /new HeadlessRun\(/.test(rpCode) && /deliverEvent\(run, k\)/.test(rpCode) && !/new TypingEngine/.test(rpCode + rvCode), "each log is played through the site's own replay walker (share/replay.js HeadlessRun), and no second engine is written");
  chk(/createWatchRace\(/.test(rvCode) && /beginDriven\(text\)/.test(rvCode) && /beginDriven\(t\)/.test(wv) && /setCursor\(seat, chars, wrong\)/.test(wv) && /showRows\(rs\)/.test(wv), "the replay is the watching view, driven from outside");
  /* The clock and the list, run in node: the pure half of the plan. */
  {
    const plan2 = await import(pathToFileURL(join(ROOT, "src/assets/js/live/replay-plan.js")).href).catch((e) => ({ error: e }));
    if (plan2.error) chk(false, "replay-plan.js loads in node", String(plan2.error).slice(0, 200));
    else {
      const tl = (times, cursors, wrong) => ({ times, cursors, wrong: wrong || times.map(() => false), end: times[times.length - 1], length: cursors[cursors.length - 1] });
      const A = { n: 1, handle: "A", place: 1, wpm: 90, length: 10, rank: null, pic: null, you: false, tl: tl([0, 100, 200, 300], [1, 4, 8, 10]) };
      const B = { n: 2, handle: "B", place: 2, wpm: 60, length: 10, rank: null, pic: null, you: false, tl: tl([0, 150, 400, 500], [2, 3, 9, 10], [false, true, false, false]) };
      const C = { n: 3, handle: "C", place: 3, wpm: 40, length: 10, rank: null, pic: null, you: false, tl: null };
      const total = plan2.totalOf([A, B, C]);
      chk(total === 500, "the shared clock ends with the last racer's last key", String(total));
      chk(JSON.stringify(plan2.positionAt(B.tl, 160)) === JSON.stringify({ chars: 3, wrong: true, done: false }) && plan2.positionAt(B.tl, 500).done === true && plan2.positionAt(A.tl, 0).chars === 1 && plan2.positionAt(A.tl, -1).chars === 0, "a cursor stands where the last key left it, a mistake is marked, and a finish is told");
      const mid = plan2.standings([A, B, C], 220, total), end = plan2.standings([A, B, C], 500, total);
      chk(mid.map((r) => r.handle).join() === "A,B" && mid[0].place === 1 && end.map((r) => r.handle).join() === "A,B,C" && end.map((r) => r.place).join() === "1,2,3" && end.every((r) => r.final) && end[2].wpm === 40, "the list reorders as it runs, shows the cursors only, and ends on the result with every row, the result-only one included");
      const lead = plan2.standings([{ ...A, tl: tl([0, 400], [5, 10]), place: 2 }, { ...B, tl: tl([0, 100, 450], [5, 7, 10]), place: 1 }], 120, 450);
      chk(lead.map((r) => r.handle).join() === "B,A", "the order mid-run is who stands furthest, not the service's place");
      const level = (n, at) => ({ ...A, n, handle: "L" + n, tl: tl(at, [1, 5, 10]) });
      const zero = plan2.standings([level(1, [0, 300, 900]), level(2, [0, 200, 800])], 0, 900), led = plan2.standings([level(1, [0, 300, 900]), level(2, [0, 200, 800])], 210, 900);
      chk(zero.every((r) => r.place === 0) && led.map((r) => `${r.handle}${r.place}`).join() === "L21,L12", "no racer has a place until someone leads", JSON.stringify([zero.map((r) => r.place), led.map((r) => r.place)]));
      const P2 = await import(pathToFileURL(join(ROOT, "src/assets/js/engine/places.js")).href);
      const of = (list) => P2.placeRows(list.map(([ms, o = {}], k) => ({ k, ms, wpm: ms ? 6e6 / ms / 12 : 0, counted: true, ...o }))).map((r) => `${"abcd"[r.k]}${r.place}${r.tied ? "t" : ""}${r.won ? "w" : ""}`).join();
      chk(of([[18701], [18700], [18700]]) === "b1t,c1t,a3" && of([[18701], [18700], [19000]]) === "b1w,a2,c3" && of([[18700], [18700], [18700], [18701]]) === "a1t,b1t,c1t,d4" && of([[18700], [0, { counted: false }]]) === "a1,b2" && of([[18700], [18700], [0, { counted: false }]]) === "a1t,b1t,c3", "racers are ordered by the service's time and share a place only at the exact same time; the next place is skipped, nobody wins a tie, and a run that did not count comes last");
      chk(of([[18700, { wpm: 80 }], [0, { wpm: 80.004, rec: true }], [0, { wpm: 81, rec: true }]]) === "c1w,a2t,b2t" && P2.judgeTimes({ ms: 5 }, { ms: null }) === null && P2.judgeSpeeds({ wpm: 80.01 }, { wpm: 80 }) === "a", "a recording is placed by its speed and ties at the same speed to two decimals, and a run with no time is judged by no time");
      chk(/return markTies\(list\.map/.test(run) && /return placeRows\(\[\.\.\.real, \.\.\.recs, \.\.\.more\]/.test(run) && !/< 0\.5/.test(run) && /placed\(rows\)\.map/.test(read("workers/api/src/live/room.ts")), "the room places the racers, the page shows the places it is sent, and Race now's recordings and the open track's people join by the same function");
      chk(plan2.replayClock(9499, 17214, true) === "0:09.4 / 0:17.214" && plan2.replayClock(9499, 17214, false) === "0:09.499 / 0:17.214" && plan2.replayClock(17214, 17214, false, 17216) === "0:17.216 / 0:17.216" && plan2.endOf([{ tl: {}, ms: 900 }, { tl: {}, ms: 950 }, { tl: null, ms: 2000 }], 948) === 950, "the replay's clock shows tenths while it plays and the exact time at rest, and ends on the service's time for the slowest racer it plays");
      const X = await import(pathToFileURL(join(ROOT, "src/assets/js/util/exact-time.js")).href);
      chk(X.exactTime(6802) === "0:06.802" && X.exactTime(62145) === "1:02.145" && X.exactTime(0) === "0:00.000" && X.tenthTime(9999) === "0:09.9" && X.spokenTime(18214) === "18.214 seconds" && X.spokenTime(62145) === "1 minute 2.145 seconds" && X.spokenTime(120005) === "2 minutes 0.005 seconds" && X.gapTime(318) === "0.318 s", "an exact time is written 0:06.802, and said as seconds, never as zero colon");
      chk(plan2.clockLine(9400, 17000) === "0:09 / 0:17" && plan2.clockWords(9400, 17000) === "9 seconds of 17" && plan2.clockLine(17000, 17000) === "0:17 / 0:17" && plan2.clockWords(1000, 17000) === "1 second of 17" && plan2.clockLine(75000, 75000) === "1:15 / 1:15", "the time reads 0:09 / 0:17 and the bar's value reads 9 seconds of 17");
    }
  }
  /* The page. */
  chk(has(run, ['"Watch the replay"', "getLiveReplay(S.code", '"This race is over"', "You can still take the duel as a recording.", '"replay") === "1"', "probeReplay(why)", "await replayPage()"]) && /row\.append\(again, replayButton\(\), share, moreButton\(/.test(run) && /if \(state === "finished" && S\.result\) acts\.append\(replayButton\(\)\)/.test(run), "the finish has Watch the replay for a racer and for a watcher, &replay=1 opens on it, and a closed room asks for it beside the recorded duel");
  chk(/replayRounds\(code\)/.test(read("src/assets/js/pages/open-duel-page.js")) && has(read("src/assets/js/pages/open-duel-page.js"), ['"Take the recorded duel"', "&replay=1", '"This race is over"']) && /id="od-replay"/.test(read("src/d.njk")), "/d/<code> offers Watch the replay and, where it can still be taken, the recorded duel, neither in the other's place");
  const sc = read("src/assets/js/util/settings-copy.js"), sw = read("src/assets/js/pages/privacy-switches.js");
  chk(/"privacy-live-replay": \{\s+label: "Let others replay my races"/.test(sc) && /id: "privacy-live-replay", read: \(m\) => m\.getLiveReplaySwitch, write: \(m\) => m\.setLiveReplaySwitch, api: "\.\.\/net\/live-api\.js"/.test(sw) && /row\.toggle\("privacy-live-replay", \{ checked: true, attrs: "disabled" \}\)/.test(read("src/_includes/partials/settings/privacy.njk")), "Settings, under Privacy, has Let others replay my races, wired to the service");
  const api = read("src/assets/js/net/live-api.js");
  chk(/getLiveReplaySwitch = \(\) => apiFetch\("\/live\/replay-switch"/.test(api) && /setLiveReplaySwitch = \(on\) => apiFetch\("\/live\/replay-switch", \{ method: "PUT"/.test(api) && /export function getLiveReplay\(/.test(api) && /export function getLiveReplayRounds\(/.test(api), "and the browser's calls are there");
  /* Words. */
  const sentence = "A race can be watched again at any time by anyone who could have watched it. The replay plays each racer's keystrokes as they were typed, mistakes included. To keep yours out of replays others watch, turn off Let others replay my races in Settings, under Privacy.";
  const at = priv.indexOf(sentence);
  chk(at > priv.indexOf("**Live duels.**") && at < priv.lastIndexOf("{% endif %}", priv.indexOf("## Cookies")), "the privacy page says it in B16's words, inside the accounts condition");
  chk(/Your run is kept under that codename, so the race can be watched again, and is tied to no account\./.test(priv), "and says a guest's run is kept so the race can be watched again");
  chk(/## Watching a race again/.test(guide) && /When a live race has ended, \*\*Replay\*\* plays it back in the result itself, under the list\./.test(guide) && /0\.5x, 1x, or 2x/.test(guide) && /<kbd>Space<\/kbd> plays and pauses/.test(guide) && /Let others replay my races\]\(\/settings\/profile-and-data\/#privacy-live-replay\), in Settings under Privacy/.test(guide), "the guide has an article on watching again");
  const cl7 = exists("src/changelog/release-483.md") ? read("src/changelog/release-483.md") : "";
  chk(/^release: 483$/m.test(cl7) && /^order: 511$/m.test(cl7) && /^accounts: true$/m.test(cl7) && /^- New: Watch the replay/m.test(cl7) && /^- New: Let others replay my races/m.test(cl7) && /## Release 483: Watch the replay/.test(read("CHANGELOG.md")), "What's new has release 483, about accounts alone, and CHANGELOG.md has Release 483");
  const words = [cl7, sentence, priv.slice(priv.indexOf("**Live duels.**"), priv.indexOf("**Today's duel.**")), guide.slice(guide.indexOf("**Watching a race again.**"), guide.indexOf("**Joining signed out.**")), rv.match(/"[^"\n]{12,}"/g)?.join(" ") || ""].join("\n");
  chk(!/[–—]/.test(words) && !/\bcaret\b/i.test(words) && !/[\u{1F300}-\u{1FAFF}]/u.test(words), "none of the new words has an em or en dash, the word caret, or an emoji");
  chk(!/replay of (a|the) (recorded )?duel|duels? can be (watched|replayed)/i.test(cl7 + sentence + words), "no sentence promises the replay of a recorded duel, which is left out");
  chk(/L5, second half, is built as release 483/.test(plan) && /Left out: the replay of a recorded duel/.test(plan) && /replay does not take the duel's place/.test(plan), "the plan says what the second half of L5 built and what it left out");
  const icons = read("src/assets/js/util/icons.js");
  chk(["play", "pause", "x"].every((n) => new RegExp(`"${n}": "M`, "i").test(icons)), "the icons are ones already on the site (play, pause)");
  const css = read("src/assets/css/partials/pages/practice.css");
  const cssBlock = css.slice(css.indexOf(".live-replay{"), css.indexOf(".tt-pace-caret__who{"));
  chk(/\.live-replay__controls\{display:flex;flex-wrap:wrap/.test(cssBlock) && !/text-overflow:ellipsis/.test(cssBlock) && /prefers-reduced-motion:reduce\)\{\s*\.live-watch--driven \.live-watch__cursor\{transition:none\}/.test(cssBlock) && /\[data-wrong="1"\]\{border-left-width:5px;border-left-style:dotted\}/.test(cssBlock), "the replay's controls wrap and nothing is cut, with no ellipsis; reduced motion has no glide; a mistake is told by a heavier dotted line");
  /* Race now without an account (RR7) is a race's address too: no ordinary
     test is drawn first for it, and none takes its keys. */
  chk(/"dailyduel", "live", "race"\]/.test(read("src/_includes/partials/practice/typing-shell.njk")) && /q\.get\("race"\)!=="now"/.test(read("src/_includes/partials/practice/early-data.njk")) && /soloParam = [^\n]*params\.get\("race"\) === "now"/.test(read("src/assets/js/pages/practice-boot.js")), "?race=now is known to the early script and to the first paint, as ?live= is");
  /* The track (RR6). */
  {
    const T = read("src/assets/js/live/track.js"), scp = read("src/assets/js/util/settings-copy.js");
    const fn = new Function(`${T.slice(T.indexOf("export const TRACK_CHOICES"), T.indexOf("const MARK")).replace(/export /g, "")}; return trackForm;`)();
    chk(fn("lanes", 4, true) === "lanes" && fn("lanes", 5, true) === "strip" && fn("lanes", 2, false) === "strip" && fn("strip", 2, true) === "strip" && fn("off", 2, true) === "" && fn(undefined, 2, true) === "lanes" && fn("lanes", 1, true) === "", "the track: lanes for four or fewer on a wide screen, the strip otherwise, and none when it is off");
    chk(/import\("\.\.\/live\/track\.js"\)/.test(run) && !/from "\.\.\/live\/track\.js"/.test(run) && !/style\.(left|width|top)/.test(T) && /translateX/.test(T) && /setAttribute\("aria-hidden", "true"\)/.test(T), "it loads with a race alone, moves by transform alone, and is hidden from a screen reader");
    chk(/tr\.fin !== null && ms >= tr\.fin\) \{ trk\.finish\(t\.n, tr\.fin\)/.test(run) && /room - SHORT/.test(T), "a rival takes the flag only when the room has said they finished, and stands short of it until then");
    chk(/"pref-raceTrack": \{\s+label: "Race track"[^}]*accountsOnly: true/.test(scp) && /raceTrack: "lanes"/.test(read("src/assets/js/profiles.js")), "Race track starts on Lanes, in the build with accounts");
  }
  chk(!/tt-lr-replay[^"']*ellipsis/.test(run) && /\.js-replay-open/.test(run), "the replay's page ids keep the tt-lr prefix");
}

console.log("\n## F4. A race as a video (release 484)");
{
  const strip = (t) => t.replace(/\/\*[\s\S]*?\*\//g, "");
  const rvid = read("src/assets/js/live/race-video.js"), rvidCode = strip(rvid);
  const rfr = read("src/assets/js/live/race-frames.js"), rfrCode = strip(rfr);
  const runv = strip(read("src/assets/js/share/run-video.js"));
  const rview = read("src/assets/js/live/replay-view.js"), rviewCode = strip(rview);
  const sh = strip(read("src/assets/js/share/share.js"));
  const priv = read("src/privacy.md");
  const guide = guideText();
  const plan = read("plans/duels-and-live-races.md");
  const rt = strip(read("workers/api/src/live/routes.ts"));
  /* One recorder, one encoder choice, one timing: the run's video's. */
  chk(/export async function recordCanvas\(/.test(runv) && /await recordCanvas\(\{ canvas, draw, totalMs, support, onProgress \}\)/.test(runv) && /new MediaRecorder\(/.test(runv), "the run's video records through recordCanvas, which is the one recorder");
  chk(/import \{ recordCanvas \} from "\.\.\/share\/run-video\.js"/.test(rvidCode) && /recordCanvas\(\{/.test(rvidCode) && !/MediaRecorder|captureStream/.test(rvidCode + rfrCode), "the race's video calls recordCanvas, and writes no second recorder");
  chk(/videoSupport\(\)/.test(rvidCode) && /signal/.test(rvidCode) && /signal && signal\.aborted/.test(runv) && /name = "AbortError"/.test(runv), "it asks the run's video's support test, and Cancel is an abort signal that stops the recorder");
  chk(/from "\.\.\/share\/video-common\.js"/.test(rfrCode) && /export \{ FPS, INTRO_MS, TYPING_MS_MAX, RESULT_MS, videoTiming \}/.test(runv) && /wrapLines as wrap/.test(runv), "timing and wrapping are shared with the run's video, which re-exports them");
  chk(/from "\.\/replay-plan\.js"/.test(rfrCode) && /positionAt\(r\.tl, t\)/.test(rfrCode) && /standings\(racers, t, total\)/.test(rfrCode) && !/new HeadlessRun|TypingEngine/.test(rfrCode + rvidCode), "every frame is worked out from replay-plan.js, and no second engine is written");
  chk(!/\b(fetch|WebSocket|XMLHttpRequest|localStorage)\b/.test(rfrCode + rvidCode) && !/\bfetch\(/.test(rviewCode), "the video reads no network and keeps nothing");
  chk(/videoWhy\(support\.reason, "race"\)/.test(rviewCode) && /export function videoWhy\(reason, what = "run"\)/.test(sh) && /This browser cannot record video\. The link still works\./.test(sh) && /export function videoFileName\(v, what = "run"\)/.test(sh), "a browser that cannot record gets the run's sentence, for a race");
  chk(/icon\("video"\)/.test(rviewCode) && /icon\("share-2"\)\}<span>Share<\/span>/.test(rviewCode) && /"Cancel"/.test(rviewCode) && /"Video of the race"/.test(rviewCode) && /"Size of the video"/.test(rviewCode) && /aria-label", "Making the video"/.test(rviewCode.replace(/\s+/g, " ").replace('setAttribute("aria-label", "Making the video")', 'aria-label", "Making the video"')), "Share (release 565, where Make a video was) has the share sheet's words and icon, a group with a name, Cancel, and a named progress");
  chk(/role", "status"/.test(rviewCode) && /q > lastQuarter/.test(rviewCode) && /cancel\.focus\(/.test(rviewCode) && /make\.focus\(/.test(rviewCode) && /saveBtn\.focus\(/.test(rviewCode), "progress is said at each quarter and not on each frame, and focus goes to Cancel, back to Make a video, and to Save");
  /* The pure half, run in node. */
  const fr = await import(pathToFileURL(join(ROOT, "src/assets/js/live/race-frames.js")).href).catch((e) => ({ error: e }));
  const rp = await import(pathToFileURL(join(ROOT, "src/assets/js/live/replay-plan.js")).href).catch((e) => ({ error: e }));
  const vc = await import(pathToFileURL(join(ROOT, "src/assets/js/share/video-common.js")).href).catch((e) => ({ error: e }));
  if (fr.error || rp.error || vc.error) chk(false, "race-frames.js loads in node", String(fr.error || rp.error || vc.error).slice(0, 200));
  else {
    const tl = (times, cursors, wrong) => ({ times, cursors, wrong: wrong || times.map(() => false), end: times[times.length - 1], length: cursors[cursors.length - 1] });
    const TEXT = "abcdefghij";
    const mk = () => ({
      A: { n: 1, handle: "CedarHeron11", place: 1, wpm: 90, length: 10, rank: null, pic: null, you: true, tl: tl([0, 100, 200, 300], [1, 4, 8, 10]) },
      B: { n: 2, handle: "BrassKestrel22", place: 2, wpm: 60, length: 10, rank: null, pic: "x", you: false, tl: tl([0, 150, 400, 500], [2, 3, 9, 10], [false, true, false, false]) },
      C: { n: 3, handle: "A racer", place: 3, wpm: 40, length: 10, rank: null, pic: null, you: false, tl: null },
    });
    /* A context that writes down what is painted. */
    const rec = () => {
      const calls = [];
      const c = {
        calls, font: "", fillStyle: "", textAlign: "left", textBaseline: "alphabetic", globalAlpha: 1,
        measureText: (t) => ({ width: String(t).length * (Number(/(\d+)px/.exec(c.font)?.[1]) || 10) * 0.6 }),
        fillRect: (...a) => calls.push({ op: "rect", a, fill: c.fillStyle }),
        fillText: (t, x, y) => calls.push({ op: "text", t: String(t), x, y, font: c.font, align: c.textAlign }),
        beginPath() {}, arc: (...a) => calls.push({ op: "arc", a }), fill() {}, drawImage() {},
      };
      return c;
    };
    const sizes = { wide: [1280, 720], square: [720, 720], story: [720, 1280] };
    chk(JSON.stringify(Object.fromEntries(Object.entries(fr.SIZES).map(([k, v]) => [k, [v.w, v.h]]))) === JSON.stringify(sizes) && fr.SIZE_IDS.join() === "wide,square,story", "the video comes in the share sheet's three sizes: Wide, Square and Story");
    const { A, B, C } = mk();
    const planAll = fr.planOf({ racers: [A, B, C], text: TEXT });
    chk(planAll.total === 500 && planAll.timing.speed === 1 && planAll.timing.typingMs === 500 && planAll.timing.label === null && planAll.timing.totalMs === vc.INTRO_MS + 500 + vc.RESULT_MS, "the video's length is the replay's shared clock, in real time up to 20 seconds, then the result held", JSON.stringify(planAll.timing));
    for (const sizeId of ["wide", "square", "story"]) {
      const geo = fr.geometry({ sizeId, text: TEXT, adv: 18, count: 3 });
      chk(geo.w === sizes[sizeId][0] && geo.h === sizes[sizeId][1] && geo.textBox.x + geo.textBox.w <= geo.w && geo.listBox.x + geo.listBox.w <= geo.w && geo.listBox.y + geo.listBox.h <= geo.h, `${sizeId}: the text and the list sit inside the frame`, JSON.stringify([geo.w, geo.h, geo.textBox, geo.listBox]));
      /* Midway: the replay's own positions, and its own list. */
      let worst = "";
      for (const v of [0, 400, 500, 520, 620, 720, 760, 800, 900, 1000, 1100, 1500]) {
        const f = fr.frameAt(planAll, v);
        const t = f.t;
        const want = [A, B].map((r) => ({ n: r.n, chars: t >= 500 ? 10 : rp.positionAt(r.tl, t).chars, wrong: t < 500 && rp.positionAt(r.tl, t).wrong }));
        if (JSON.stringify(f.cursors) !== JSON.stringify(want) || JSON.stringify(f.rows) !== JSON.stringify(rp.standings(planAll.racers, t, 500))) worst = `v=${v} t=${t}`;
      }
      chk(worst === "", `${sizeId}: every frame's cursors and place list are replay-plan.js's own at that time`, worst);
      const mid = fr.frameAt(planAll, vc.INTRO_MS + 220);
      const c1 = rec();
      fr.drawFrame(c1, geo, mid, planAll, { sans: "S", mono: "M", mark: null });
      const texts = c1.calls.filter((x) => x.op === "text").map((x) => x.t);
      const bar = (chars, fillStyle) => c1.calls.some((x) => x.op === "rect" && x.a[0] === geo.textBox.x + chars * 18 - 1 && x.a[1] === geo.textBox.y + 2 && x.a[2] === (fillStyle === "#B3261E" ? 5 : 3) && x.a[3] === geo.fs + 6 && x.fill === fillStyle);
      chk(mid.t === 220 && mid.rows.map((r) => r.handle).join() === "CedarHeron11,BrassKestrel22" && bar(8, "#111111") && bar(3, "#B3261E"), `${sizeId}: at 0.22 s each cursor's bar stands at its letter (8 and 3), the mistake heavier and red`, JSON.stringify(mid.cursors));
      chk(texts.includes("CedarHeron11") && texts.includes("BrassKestrel22") && !texts.includes("A racer") && texts.includes("GuerillaType") && texts.includes("guerillatype.com") && texts.includes(mid.clock), `${sizeId}: it names the racers on show, leaves the result-only one for the end, and carries the site's name`, texts.join("|"));
      /* The end: held on the result, every row, the result's own order. */
      const endV = vc.INTRO_MS + 500 + vc.RESULT_MS;
      const end = fr.frameAt(planAll, endV), early = fr.frameAt(planAll, vc.INTRO_MS + 500 + 100);
      const c2 = rec();
      fr.drawFrame(c2, geo, end, planAll, { sans: "S", mono: "M", mark: null });
      const t2 = c2.calls.filter((x) => x.op === "text").map((x) => x.t);
      chk(end.phase === "result" && end.over && end.fade === 1 && early.phase === "result" && early.fade < 1 && end.rows.map((r) => [r.place, r.handle]).join("|") === "1,CedarHeron11|2,BrassKestrel22|3,A racer" && end.cursors.every((c) => c.chars === 10 && !c.wrong), `${sizeId}: it ends on the result, held, with every row in the service's order and both cursors at the end`, JSON.stringify(end.rows.map((r) => r.handle)));
      chk(t2.includes("CedarHeron11 won at 90.00 wpm") && t2.includes("A racer") && t2.includes("0:01 / 0:01"), `${sizeId}: the last frame says who won and at what speed, and lists the result-only row`, t2.join("|"));
    }
    /* Names: Share without my name, and nothing cut off. */
    const planU = fr.planOf({ racers: [A, B], text: TEXT, unnamed: true });
    const cU = rec();
    fr.drawFrame(cU, fr.geometry({ sizeId: "square", text: TEXT, adv: 18, count: 2 }), fr.frameAt(planU, 900), planU, { sans: "S", mono: "M", mark: null });
    const tU = cU.calls.filter((x) => x.op === "text").map((x) => x.t);
    chk(planU.racers[0].handle === "A racer" && planU.racers[0].pic === null && planU.racers[1].handle === "BrassKestrel22" && !tU.some((x) => x.includes("CedarHeron11")) && fr.ANON === "A racer", "with Share without my name the sharer's own row reads A racer, and their codename is drawn nowhere");
    const planN = fr.planOf({ racers: [A, B], text: TEXT });
    chk(planN.racers[0].handle === "CedarHeron11", "and without it the sharer's row keeps their name");
    const nl = fr.nameLines(rec(), "CedarHeronCedarHeronCedarHeron1234567890", 120, [28, 24, 16], "600 {s}px S");
    chk(nl.lines.length === 2 && nl.lines.join("") === "CedarHeronCedarHeronCedarHeron1234567890" && !/…|\.\.\./.test(nl.lines.join("")), "a name too wide for its row is broken onto a second line, never cut and never shortened with dots");
    const planL = fr.planOf({ racers: [{ ...A, tl: tl([0, 30000, 60000, 75000], [1, 4, 8, 10]) }, B], text: TEXT });
    const fL = fr.frameAt(planL, vc.INTRO_MS + 1000);
    chk(planL.total === 75000 && planL.timing.label === "3.8× speed" && Math.abs(fL.t - 1000 * planL.timing.speed) < 1e-6 && fL.label === "3.8× speed" && Math.abs(planL.timing.totalMs - (vc.INTRO_MS + 20000 + vc.RESULT_MS)) < 1e-6, "a race longer than 20 seconds plays faster, as a run's video does, with its speed on the frame", JSON.stringify(planL.timing));
    const cL = rec();
    fr.drawFrame(cL, fr.geometry({ sizeId: "wide", text: TEXT, adv: 18, count: 2 }), fL, planL, { sans: "S", mono: "M", mark: null });
    chk(cL.calls.some((x) => x.op === "text" && x.t === "3.8× speed"), "and the frame carries that speed");
  }
  /* The switch, the page and the words. */
  chk(/"live_names"/.test(read("workers/api/src/social/defaults.ts")) && /parts\[1\] === "names-switch" && m === "GET"/.test(rt) && /parts\[1\] === "names-switch" && m === "PUT"/.test(rt) && /setOptOut\(env, user\.id, "live_names", !body\.on\)/.test(rt) && /handle: named \? r\.handle : "A racer"/.test(rt) && /pic: named && r\.user_id/.test(rt) && /rank: named && r\.user_id/.test(rt), "Show my codename on others' result cards is an opt_outs row (live_names): off, the person's row in another's replay reads A racer, with no picture or rank, and they keep their own");
  chk(!readdirSync(join(ROOT, "workers/api/migrations")).some((f) => /live_names|names_switch/.test(f)), "no migration is made for it");
  chk(/"privacy-live-names": \{\s+label: "Show my codename on others' result cards"/.test(read("src/assets/js/util/settings-copy.js")) && /id: "privacy-live-names", read: \(m\) => m\.getLiveNamesSwitch, write: \(m\) => m\.setLiveNamesSwitch/.test(read("src/assets/js/pages/privacy-switches.js")) && /row\.toggle\("privacy-live-names", \{ checked: true, attrs: "disabled" \}\)/.test(read("src/_includes/partials/settings/privacy.njk")) && /getLiveNamesSwitch = \(\) => apiFetch\("\/live\/names-switch"/.test(read("src/assets/js/net/live-api.js")), "Settings, under Privacy, has Show my codename on others' result cards, wired to the service");
  const vsent = "A replay can be drawn as a video, with Make a video, under More on a race's result, or with Share under a duel's replay. The video is drawn on the device of the person who makes it, from the replay, and nothing is sent anywhere to make it.";
  const vat = priv.indexOf(vsent);
  chk(vat > priv.indexOf("**Live duels.**") && vat < priv.lastIndexOf("{% endif %}", priv.indexOf("## Cookies")) && /Show my codename on others' result cards in Settings, under Privacy: your row then reads A racer in their replay and in their video\./.test(priv) && /Share without my name does the same for your own row\./.test(priv), "the privacy page says, inside the accounts condition, that the video is drawn on the device from the replay, whom it names, and how to keep out of it");
  chk(/\*\*Make a video\*\*, under \*\*More\*\* on a race's result, opens \*\*Record the video\*\*\. Under a duel's replay it is behind \*\*Share\*\*\./.test(guide) && /\*\*Wide\*\*, \*\*Square\*\*, or \*\*Story\*\*/.test(guide) && /Nothing is sent to make a video\./.test(guide) && /\*\*Cancel\*\* stops it/.test(guide) && /Show my codename on others' result cards\]\(\/settings\/profile-and-data\/#privacy-live-names\), in Settings under Privacy/.test(guide), "the guide has an article on the video");
  const cl8 = read("src/changelog/release-484.md");
  chk(/^release: 484$/m.test(cl8) && /^order: 512$/m.test(cl8) && /^accounts: true$/m.test(cl8) && /^- New: Make a video/m.test(cl8) && !/[–—]/.test(cl8) && /## Release 484: A race as a video/.test(read("CHANGELOG.md")), "What's new has release 484, about accounts alone, and CHANGELOG.md has Release 484");
  chk(/A race as a video \(A7, question 18\) is built as release 484/.test(plan) && /Left out: racers' pictures/.test(plan), "the plan says what the video built and what it left out");
  const css = read("src/assets/css/partials/pages/practice.css");
  const vcss = css.slice(css.indexOf(".live-replay__video{"), css.indexOf(".live-watch--driven .live-watch__cursor{"));
  chk(vcss.length > 100 && !/text-overflow:ellipsis/.test(vcss) && !/animation|@keyframes/.test(vcss) && /\.live-replay__video-row\{display:flex;flex-wrap:wrap/.test(vcss), "the video panel wraps and nothing is cut, with no ellipsis and no animation of its own");
  chk(/id=\$\{id\}|`\$\{id\}-video/.test(rview) || /`\$\{id\}-video-make`/.test(rview), "the video's ids follow the replay's, under the tt-lr prefix");
}

/* S5 (plans/race-and-replay-polish.md, items 6, 8 and 9): between races, an idle racer, and Follow. */
console.log("\n## F3. Between races, an idle racer, and Follow (S5)");
{
  const strip = (t) => t.replace(/\/\*[\s\S]*?\*\//g, "");
  const lim = read("workers/api/src/live/limits.ts");
  const room = strip(read("workers/api/src/live/room.ts"));
  const run = read("src/assets/js/pages/live-run.js");
  const wv = strip(read("src/assets/js/live/watch-view.js"));
  const css = read("src/assets/css/partials/pages/practice.css");
  const bw = await import(pathToFileURL(join(ROOT, "src/assets/js/live/between-races.js")).href).catch(() => null);
  chk(/export const IDLE_MS = 20_000;/.test(lim) && /IDLE_MS/.test(room) && /this\.err\(ws, "idle"\)/.test(room) && /state = 'did not finish'/.test(room), "an idle racer: 20 seconds in limits.ts beside the others, and the room ends the run as did not finish, with the reason sent");
  const msg = await import(pathToFileURL(join(ROOT, "src/assets/js/live/messages.js")).href);
  chk(msg.ERR_CODES.includes("idle") && msg.isServerMessage({ t: "err", code: "idle" }), "idle is one of the messages' named reasons");
  chk(run.includes('"You were moved to watching after 20 seconds without a key."') && /m\.code === "idle"/.test(run), "the page says in one line: You were moved to watching after 20 seconds without a key.");
  chk(!!bw && bw.betweenLine({ last: [{ n: 10, wpm: 68.2 }, { n: 25, wpm: 67 }, { n: 50, wpm: 66.1 }], today: 7 }, "wpm") === "Your last 10 races: 68.20 wpm. Last 25: 67.00. Last 50: 66.10. Today: 7 races.", "between races: the line names the last 10, 25 and 50 and today's count, the unit once, to the person's places");
  chk(!!bw && bw.betweenLine({ last: [{ n: 4, wpm: 61 }], today: 2 }, "wpm") === "Your last 4 races: 61.00 wpm. Today: 2 races." && bw.betweenLine({ last: [{ n: 1, wpm: 61 }], today: 0 }, "wpm") === "Your last race: 61.00 wpm." && bw.betweenLine({ last: [], today: 0 }, "wpm") === "" && bw.betweenLine({ last: [{ n: 1, wpm: 61 }], today: 1 }, "wpm", { finish: true }) === "Today: 1 race.", "and leaves out what does not exist: no Last 25 or 50 under 25 races, no Today at none, and nothing at all with no race");
  chk(/parts\[1\] === "mine"/.test(read("workers/api/src/live/routes.ts")) && /live_race_runs/.test(read("workers/api/src/live/mine.ts")), "GET /live/mine reads the races the service kept (live_race_runs), signed in only, and no migration is made for it");
  chk(!readdirSync(join(ROOT, "workers/api/migrations")).some((f) => /mine|between|idle/.test(f)), "no migration for between races or the idle rule");
  chk(/betweenOn\(\)/.test(run) && /\$\{P\}-between-finish/.test(run) && /\$\{P\}-between`/.test(run) && /!S\.guest && !S\.watchOnly && !!signedInHandle\(\)/.test(run), "the line stands on the Race now lobby and on the finish, for a signed-in person only");
  chk(/follow = false/.test(wv) && /follow: true/.test(run) && /list\.length <= 3/.test(wv) && /setAttribute\("role", "radiogroup"\)/.test(wv) && /setAttribute\("role", "radio"\)/.test(wv) && /name: "Follow"/.test(wv) && /el\("span", "live-follow__label", "Follow"\)/.test(wv) && /aria-labelledby/.test(wv), "Follow: a radio group of codenames for three racers or fewer, a pop-up button named Follow for more, labeled Follow, on a watched race only");
  chk(/followN = lead \? lead\.n : list\[0\]\.n/.test(wv) && /scrollToFollow/.test(wv) && /live-follow__stats/.test(wv), "Follow starts on the leader, the text scrolls with that racer's cursor, and the line beside it is theirs");
  const fcss = css.slice(css.indexOf(".live-follow{"), css.indexOf(".live-between{"));
  chk(fcss.length > 100 && !/text-overflow:ellipsis/.test(fcss) && /white-space:normal/.test(fcss) && /overflow-wrap:anywhere/.test(fcss), "Follow's codenames wrap and nothing is cut, with no ellipsis");
  chk(/\.live-watch--follow \.live-watch__text\{max-height/.test(css), "the followed text scrolls inside a window, and text that fits does not scroll");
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
  const { mkdtempSync, rmSync, writeFileSync } = await import("node:fs");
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
    /* The highest speed a race's list ever shows on this page. A speed so
       far in a run's first instant is noise, and a finished run whose
       time was taken as nothing read 900,000 wpm (December 25, 2026). */
    window.__topSpeed = 0;
    /* Each row's own figure is read, never the row's whole text: a
       codename ends in digits, which would run into the speed. */
    setInterval(() => { for (const e of document.querySelectorAll("#tt-lr-places .place-list__wpm")) { const m = /[\d,]+(?:\.\d+)?/.exec(e.textContent || ""); const v = m ? Number(m[0].replace(/,/g, "")) : 0; if (v > window.__topSpeed) window.__topSpeed = v; } }, 60);
    /* Whether a page ever asks to be allowed notices: it never may. */
    window.__askedNotices = 0;
    try { if (window.Notification) { const was = window.Notification.requestPermission; window.Notification.requestPermission = function (...a) { window.__askedNotices += 1; return was ? was.apply(this, a) : Promise.resolve("default"); }; } } catch { /* no notices in this browser */ }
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
    /* As a person types: the gaps between keys spread widely about their
       middle and lean long, with a pair of letters now and then quick and
       a reach now and then slow. Gaps drawn evenly from a narrow band,
       as this once drew them, are what a script makes, and the site's
       own check on a run's timing may rightly refuse them, the more
       often the busier the machine. The middle of lo and hi is kept, so
       who is faster than whom is as it was. */
    const mid = (lo + hi) / 2, s = 0.45;
    const bell = () => { let u = 0; while (!u) u = Math.random(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * Math.random()); };
    for (const ch of t) await p.keyboard.type(ch, { delay: Math.max(25, Math.min(4 * mid, Math.round(mid * Math.exp(s * bell() - s * s / 2)))) });
    return t;
  }
  /* The road in a race is on from the start (live/road-track.js). The
     strip and the lanes keep their own checks: for those races it is
     turned off, as a person turns it off in Settings. */
  const roadOff = (p) => p.evaluate(async () => { const at = performance.getEntriesByType("resource").map((e) => e.name).find((n) => /\/assets\/js\/profiles\.js/.test(n)) || "/assets/js/profiles.js"; const m = await import(at); m.updateActive((x) => { x.preferences = { ...(x.preferences || {}), raceRoad: false }; return x; }); });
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
      await page.waitForSelector("#tt-lr:not([hidden]) #tt-lr-recorded", { timeout: 20000 });
      const o = await page.evaluate(() => ({ title: document.querySelector("#tt-lr-title").textContent, rec: document.querySelector("#tt-lr-recorded").getAttribute("href"), sign: !!document.querySelector("#tt-lr-signin") }));
      chk(o.title === "The live race could not open" && !o.sign && o.rec === "/d/ABCD-EFGH", "signed out, a link with no room open is the recorded duel, as before, and is not sent to sign in", JSON.stringify(o));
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
      chk(o.title === "The live race could not open" && o.rec === "/d/ZZZZ-ZZZ2" && /You can still take the duel as a recording\./.test(o.body), "a room that cannot open says so in one line and offers the recorded duel", JSON.stringify(o));
      chk((await fits(pB, "#tt-lr")).length === 0, "and nothing is cut off at 390 px", (await fits(pB, "#tt-lr")).join(", "));
    }

    for (const p of [pA, pB]) await roadOff(p);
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
    chk(sheet.on && sheet.first === "Live" && sheet.remembered === "1" && /fresh text/.test(sheet.note), "the Duel sheet shows Live on top, on to begin with, and the tab remembers the answer", JSON.stringify(sheet));

    console.log("  Making one: a friend's row");
    await Promise.all([pA.waitForURL(/\/practice\/\?live=/, { timeout: 25000 }), pA.click(`#duel-sheet [data-handle="${b.handle}"]`)]);
    const code = new URL(pA.url()).searchParams.get("live");
    chk(/^[A-Z0-9]{4}-[A-Z0-9]{4}$/.test(code || ""), "a friend's row makes an open duel and a room and lands on /practice/?live=<code>", pA.url());
    await pA.waitForSelector("#tt-lr-leave", { timeout: 20000 });
    await pA.waitForSelector("#tt-lr-type-now", { timeout: 15000 });
    const lobbyA = await pA.evaluate(() => ({
      title: document.getElementById("tt-lr-title").textContent, seats: [...document.querySelectorAll("#tt-lr-seats > li")].map((x) => x.textContent.replace(/\s+/g, " ").trim()),
      link: document.getElementById("tt-lr-link").textContent,
      line: (document.getElementById("tt-lr-start-line") || {}).textContent, ready: !!document.getElementById("tt-lr-ready"),
      primaries: [...document.querySelectorAll("main .btn--primary")].filter((x) => x.checkVisibility()).map((x) => x.id),
      quiet: ["tt-lr-race-now", "tt-lr-type-now"].map((id) => !!document.getElementById(id) && document.getElementById(id).classList.contains("btn--quiet")),
      buttons: [...document.querySelectorAll("#tt-lr button, #tt-lr a.btn")].map((x) => x.textContent.trim()), stageHidden: document.getElementById("tt-stage").hidden,
    }));
    chk(lobbyA.title === "10 words" && lobbyA.seats.length === 2 && lobbyA.seats[0].includes(a.handle) && lobbyA.seats[1] === "Waiting", "the lobby stands where the text will be: the test, a row for A, and Waiting", JSON.stringify(lobbyA));
    chk(lobbyA.link.endsWith(`/d/${code}`) && (lobbyA.buttons.includes("Share") !== lobbyA.buttons.includes("Copy link")) && ["Say", "Leave", "Race now", "Type it now"].every((x) => lobbyA.buttons.includes(x)) && !lobbyA.buttons.includes("Ready") && !lobbyA.ready, "with the link, one invite button (Share where the device can share, else Copy link), Say, Leave and (for its maker) Race now and Type it now, and no Ready (the lobby of December 16, 2026)", JSON.stringify(lobbyA.buttons));
    /* The line under the lobby reads as one sentence, with nothing standing
       apart from a button (the fault of December 26, 2026: "Race now , or",
       the comma pushed off by the button's padding). */
    const later = await pA.evaluate(() => { const l = document.querySelector("#tt-lr .live-later"); return l ? { text: l.innerText.replace(/\s+/g, " ").trim(), parts: [...l.childNodes].map((n) => n.textContent) } : null; });
    chk(!!later && later.text === "Rather not wait? Race now or Type it now as a recorded duel." && !later.parts.some((t) => /^\s*[,.;]/.test(t) && t.trim().length > 1), "the lobby's line reads Rather not wait? Race now or Type it now as a recorded duel., with no comma after a button", JSON.stringify(later));
    chk(lobbyA.line === "The race starts when a second racer sits." && lobbyA.stageHidden, "alone in the lobby, one line says the race starts when a second racer sits", JSON.stringify(lobbyA));
    chk(lobbyA.primaries.length === 1 && /^tt-lr-(copy|share-btn)$/.test(lobbyA.primaries[0]) && lobbyA.quiet.every(Boolean), "the invite button is the only filled one, and Race now and Type it now are quiet", JSON.stringify(lobbyA));
    /* LIVE_SHOTS=<dir>: pictures of the lobby at a phone's and a computer's
       width, for the owner's progress page; nothing is checked. */
    const shot = async (p, name) => {
      if (!process.env.LIVE_SHOTS) return;
      const vp = p.viewportSize();
      for (const [w, h, tag] of [[390, 844, "phone"], [1280, 900, "desktop"]]) {
        await p.setViewportSize({ width: w, height: h });
        await p.waitForTimeout(300);
        await p.screenshot({ path: join(process.env.LIVE_SHOTS, `${name}-${tag}.png`), fullPage: true });
      }
      if (vp) await p.setViewportSize(vp);
    };
    await shot(pA, "lobby-duel");
    chk((await fits(pA, "#tt-lr")).length === 0, "the lobby fits at 390 px, with nothing cut off", (await fits(pA, "#tt-lr")).join(", "));

    console.log("  The friend is told, and joins");
    /* The countdown begins as soon as B arrives, so B's lobby stands for a
       moment only: each drawing of it is kept as it is made. */
    await pB.addInitScript(() => {
      window.__lobby = [];
      new MutationObserver(() => {
        const ul = document.getElementById("tt-lr-seats");
        if (!ul) return;
        window.__lobby.push({ seats: [...ul.children].map((x) => x.textContent.replace(/\s+/g, " ").trim()), type: !!document.getElementById("tt-lr-type-now"), share: !!document.getElementById("tt-lr-share"), ready: !!document.getElementById("tt-lr-ready") });
      }).observe(document, { childList: true, subtree: true });
    });
    await pB.goto(BASE + "/you/inbox/", { waitUntil: "load" });
    await pB.waitForSelector('#inbox-list [data-kind="live_duel"]', { timeout: 20000 });
    await pB.evaluate(() => document.querySelectorAll('#inbox-list .inbox__head[aria-expanded="false"]').forEach((x) => x.click()));
    const note = await pB.$eval('#inbox-list [data-kind="live_duel"]', (li) => ({ text: li.querySelector(".inbox__line").textContent, join: (li.querySelector('[data-action="join"]') || {}).href }));
    chk(note.text === `${a.handle} asks you to race now.` && (note.join || "").endsWith(`/practice/?live=${code}`), "B's inbox says \"<codename> asks you to race now.\", with Join to the lobby", JSON.stringify(note));
    await Promise.all([pB.waitForURL(/\/practice\/\?live=/, { timeout: 15000 }), pB.click('#inbox-list [data-kind="live_duel"] [data-action="join"]')]);

    console.log("  The countdown, with nothing pressed");
    for (const p of [pA, pB]) await p.waitForSelector("#tt-stage.is-live-hold:not([hidden])", { timeout: 20000 });
    chk(true, "a duel starts by itself when the second racer sits, with nobody pressing anything");
    const hold = await Promise.all([pA, pB].map((p) => p.evaluate(() => ({
      start: Number(document.getElementById("tt-stage").dataset.liveStart), now: Date.now(), dim: Number(getComputedStyle(document.getElementById("tt-text")).opacity),
      said: window.__said.slice(-3), pop: getComputedStyle(document.getElementById("tt-lr-count")).animationName,
    }))));
    chk(hold.every((h) => h.start > h.now - 100 && h.start - h.now < 6000), "the countdown is a time in the future on each page's own clock, under five seconds ahead", JSON.stringify(hold));
    chk(hold.every((h) => h.dim < 1), "the text is drawn dimmed", JSON.stringify(hold.map((h) => h.dim)));
    for (const p of [pA, pB]) await p.waitForFunction(() => window.__said.some((x) => /^The race starts in/.test(x)), null, { timeout: 5000 }).catch(() => {});
    for (let i = 0; i < 2; i++) hold[i].said = await [pA, pB][i].evaluate(() => window.__said.slice());
    chk(hold.every((h) => h.said.some((x) => /^The race starts in [45] seconds\.$/.test(x))) && hold.every((h) => !h.said.some((x) => /\bready\b/i.test(x))), "the live region says \"The race starts in 5 seconds.\" and nothing about who is ready", JSON.stringify(hold.map((h) => h.said)));
    chk(hold[1].pop === "none", "with reduced motion the countdown does not scale", hold[1].pop);
    await pA.keyboard.type("xyz", { delay: 20 });
    const held = await pA.evaluate(() => ({ cursor: window.__tt.cursor, state: document.getElementById("tt-stage").dataset.state }));
    chk(held.cursor === 0 && held.state !== "running", "keys are held until the countdown ends", JSON.stringify(held));
    chk((await fits(pA, "#tt-stage")).length === 0, "the countdown fits at 390 px", (await fits(pA, "#tt-stage")).join(", "));
    const textsA = await surface(pA), textsB = await surface(pB);
    chk(textsA === textsB && textsA.split(" ").length === 10, "both pages hold the same ten words", textsA);
    const seen = await pB.evaluate(() => window.__lobby.filter((l) => l.seats.length === 2 && l.seats.every((x) => x !== "Waiting")));
    chk(seen.length > 0 && seen.every((l) => !l.type && !l.share && !l.ready), "B saw both seats, no Type it now, no Ready, and no link now that the seats are full", JSON.stringify(await pB.evaluate(() => window.__lobby.slice(-2))));
    await pA.waitForFunction((h) => (window.__said || []).includes(`${h} joined.`), b.handle, { timeout: 2000 }).catch(() => {});
    chk((await pA.evaluate(() => window.__said)).includes(`${b.handle} joined.`), "A's live region says \"<codename> joined.\"", JSON.stringify(await pA.evaluate(() => window.__said)));
    for (const p of [pA, pB]) await p.waitForSelector("#tt-stage[data-live-go]", { timeout: 15000 });
    const go = await Promise.all([pA, pB].map((p) => p.$eval("#tt-stage", (e) => Number(e.dataset.liveGo))));
    chk(Math.abs(go[0] - go[1]) <= 150, `both reach the start within 150 ms of each other (${Math.abs(go[0] - go[1])} ms)`, JSON.stringify(go));
    await pA.waitForFunction(() => window.__said.includes("Go."), null, { timeout: 3000 }).catch(() => {});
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
    chk(mid.rows.length === 2 && mid.you === 1 && mid.barLeave && mid.rows.every((r) => /^\d(st|nd|rd|th), .+, ([\d.]+ wpm|no speed yet)$/.test(r)), "the place list has two rows, each in words, with Leave beside it", JSON.stringify(mid));
    /* The track (RR6; live/track.js). */
    const trackOf = (p) => p.evaluate(() => { const t = document.getElementById("tt-lr-track"); if (!t) return null; const l = t.querySelector(".race-track__line").getBoundingClientRect(); return { strip: t.classList.contains("race-track--strip"), hidden: t.getAttribute("aria-hidden"), h: Math.round(t.getBoundingClientRect().height), marks: [...t.querySelectorAll(".race-track__mark")].map((m) => ({ x: Math.round(m.getBoundingClientRect().left - l.left), in: m.getBoundingClientRect().right <= l.right + 1 })), figure: t.querySelector(".race-track__figure").textContent, above: t.getBoundingClientRect().bottom <= document.getElementById("tt-text").getBoundingClientRect().top + 1 }; });
    const k1 = await trackOf(pA); await sleep(900); const k2 = await trackOf(pA);
    chk(k1 && k1.strip && k1.hidden === "true" && k1.h <= 44 && k1.marks.length === 2 && k1.above && /^\d+ wpm$/.test(k1.figure), "on a phone the track is one strip above the text, with both marks and your speed, and a screen reader is spared it", JSON.stringify(k1));
    chk(k2 && k1.marks.every((m, i) => k2.marks[i].x > m.x && m.in), "and each mark moves toward the flag", JSON.stringify([k1, k2]));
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
    /* Your own mark is the circle on your own page, so a row's label is the
       same on both but for the mark. */
    const unmarked = (l) => l.replace(/, (hollow )?(circle|square|triangle|diamond)(?=,)/, "");
    chk(fin[0].list.length === 2 && fin.every((f) => f.list.every((l) => unmarked(l) !== l) && f.list[f.you].includes(", circle,")) && JSON.stringify(fin[0].list.map(unmarked)) === JSON.stringify(fin[1].list.map(unmarked)) && fin[0].won === 1, "both pages end on the same list of two, with the trophy on the winner", JSON.stringify(fin));
    chk(/^1st, /.test(fin[0].list[0]) && fin[0].you === 0 && fin[1].you === 1, "the faster typist, A, is first", JSON.stringify(fin.map((f) => f.you)));
    chk(runsA.length === 1 && runsB.length === 1 && Math.abs(parseFloat(fin[0].yourWpm) - runsA[0].wpm) < 0.6 && Math.abs(parseFloat(fin[1].yourWpm) - runsB[0].wpm) < 0.6, "each figure is the replay's, the one the service sent back", JSON.stringify([fin.map((f) => f.yourWpm), runsA, runsB]));
    chk(/^You finished 1st of 2\.$/.test(fin[0].verdict) && /^You finished 2nd of 2\.$/.test(fin[1].verdict), "the verdict is \"You finished 2nd of 2.\", the speed in the list under it (release 564)", JSON.stringify(fin.map((f) => f.verdict)));
    const times = await Promise.all([pA, pB].map((p) => p.$$eval("#tt-lr-list .place-list__row", (rs) => rs.map((r) => ({ time: (r.querySelector(".place-list__time") || {}).textContent, label: r.getAttribute("aria-label") })))));
    const asTime = (ms) => `${Math.floor(ms / 60000)}:${String(Math.floor(ms / 1000) % 60).padStart(2, "0")}.${String(ms % 1000).padStart(3, "0")}`;
    chk(JSON.stringify(times[0].map((x) => [x.time, unmarked(x.label)])) === JSON.stringify(times[1].map((x) => [x.time, unmarked(x.label)])) && times[0][0].time === asTime(runsA[0].ms) && times[0][1].time === asTime(runsB[0].ms) && times[0].every((r) => /, [\d.]+%, (\d+ minutes? )?\d+\.\d{3} seconds/.test(r.label)), "each row has the service's own time to the thousandth, the same on both pages, and says it in seconds", JSON.stringify([times[0], runsA[0].ms, runsB[0].ms]));
    chk(fin.every((f) => f.focus === "tt-lr-again"), "Race again has focus", JSON.stringify(fin.map((f) => f.focus)));
    chk((await pA.evaluate(() => window.__said)).some((x) => /^You finished 1st of 2\./.test(x)), "the live region says it");
    chk((await fits(pB, "#tt-lr-result")).length === 0, "the finish fits at 390 px, a codename wrapping rather than cut", (await fits(pB, "#tt-lr-result")).join(", "));

    console.log("  The finish, quieter (release 564)");
    await pA.waitForFunction(() => { const c = document.querySelector('#tt-results [data-measure="speed"] .results__title-num, #tt-results [data-measure="speed"] .results__value'); const w = document.querySelector("#tt-lr-list [data-you] .place-list__wpm"); return c && w && parseFloat(w.textContent) === parseFloat(c.textContent); }, null, { timeout: 10000 }).catch(() => {});
    const q = await pA.evaluate(() => {
      const res = document.getElementById("tt-results"), row = document.getElementById("tt-lr-your-run");
      const rows = [...document.querySelectorAll("#tt-lr-list .place-list__row")];
      const shown = (e) => !!e && e.checkVisibility();
      return {
        folded: res.classList.contains("is-live-folded") && !shown(res.querySelector(".results__head")) && !shown(document.getElementById("tt-share")),
        row: row && row.textContent.replace(/\s+/g, " ").trim(), expanded: row && row.getAttribute("aria-expanded"),
        heights: rows.map((r) => Math.round(r.getBoundingClientRect().height)),
        beside: rows.every((r) => { const d = r.querySelector(".place-list__disc").getBoundingClientRect(), n = [...r.querySelectorAll(".place-list__name")].find((x) => x.checkVisibility()).getBoundingClientRect(), f = r.querySelector(".place-list__wpm").getBoundingClientRect(); return n.left >= d.right - 1 && n.top < d.bottom && f.top < d.bottom && f.bottom > d.top; }), you: (rows[0].querySelector(".place-list__you") || {}).textContent,
        more: !!document.getElementById("tt-lr-more") && !document.querySelector("#tt-lr-list button"),
        primaries: document.querySelectorAll("#tt-lr-result .btn--primary").length,
        buttons: [...document.querySelectorAll("#tt-lr-actions > *")].filter(shown).map((b) => b.textContent.trim() || b.getAttribute("aria-label")),
        /* Where each is laid out: Race again starts typing, so it is a key and stands 2 px up (plans/keys.md), which is no second row. */
        tops: new Set([...document.querySelectorAll("#tt-lr-actions > *")].filter(shown).map((b) => b.offsetTop)).size,
        sizes: [...document.querySelectorAll("#tt-lr-actions > *")].filter(shown).map((b) => { const r = b.getBoundingClientRect(); return Math.round(Math.min(r.width, r.height)); }),
        list: parseFloat((document.querySelector("#tt-lr-list [data-you] .place-list__wpm") || {}).textContent),
      };
    });
    chk(q.folded && q.row === "Your run" && q.expanded === "false", "the run's own card is folded, and Your run is one row, its figures inside it", JSON.stringify(q));
    chk(q.beside && q.heights[0] <= 80 && q.you === "You" && q.more, "each racer is one row of two lines at 390 px, the picture beside the name and the speed on its line, the accuracy and the time under them (a long codename may wrap, never cut); your own row reads You, and the rows are not controls: More holds what concerns a racer", JSON.stringify(q));
    chk(q.primaries === 1 && JSON.stringify(q.buttons) === JSON.stringify(["Race again", "Replay", "More"]) && q.tops === 1 && Math.min(...q.sizes) >= 44, "one row of buttons at 390 px, each 44 px or more: Race again, the only filled one, then Replay and More", JSON.stringify(q));
    await pA.click("#tt-lr-your-run");
    await pA.click("#tt-lr-run-card");
    const open1 = await pA.evaluate(() => ({ expanded: document.getElementById("tt-lr-your-run").getAttribute("aria-expanded"), card: parseFloat((document.querySelector('#tt-results [data-measure="speed"] .results__title-num, #tt-results [data-measure="speed"] .results__value') || {}).textContent), shown: document.querySelector("#tt-results .results__head").checkVisibility() }));
    chk(open1.expanded === "true" && open1.shown && open1.card === q.list, "Your run opens in place, More about this run opens the card, and the card's speed is the list's: one speed for the run", JSON.stringify([open1, q.list]));
    await pA.click("#tt-lr-run-card");
    await pA.click("#tt-lr-your-run");
    await pA.click("#tt-lr-more");
    await pA.waitForSelector("#tt-lr-more-sheet[open]", { timeout: 10000 });
    const msheet = await pA.evaluate(() => [...document.querySelectorAll("#tt-lr-more-sheet :is(.glist__row, .live-say__btn)")].filter((x) => x.checkVisibility()).map((x) => ({ t: x.textContent.replace(/\s+/g, " ").trim(), h: Math.round(x.getBoundingClientRect().height) })));
    chk(msheet.length === 4 && msheet[0].t === "Share" && msheet[1].t === "Make a video" && msheet[2].t === "Say" && msheet[3].t.startsWith(b.handle) && msheet.every((x) => x.h >= 44), "More holds Share, Make a video, Say, and a row for each other racer", JSON.stringify(msheet));
    await pA.click("#tt-lr-more-sheet-racer-0");
    await pA.waitForSelector("#tt-lr-racer[open]", { timeout: 10000 });
    const rsheet = await pA.evaluate(() => ({ title: document.getElementById("tt-lr-racer-title").textContent.replace(/\s+/g, " ").trim(), rows: [...document.querySelectorAll("#tt-lr-racer .glist__row")].map((r) => r.textContent.replace(/\s+/g, " ").trim()) }));
    chk(rsheet.title.endsWith(b.handle) && rsheet.rows.includes("Their page") && rsheet.rows.includes("Show their phrases"), "the other racer's sheet names them and holds their page and Show their phrases", JSON.stringify(rsheet));
    await pA.keyboard.press("Escape");
    await pA.waitForSelector("#tt-lr-chart", { timeout: 20000 });
    /* From the top: opening the run's card had scrolled the page, and the
       measure's first screen is the one a racer lands on. */
    await pA.evaluate(() => scrollTo({ top: 0, behavior: "instant" }));
    await holdServiceCeiling(pA, "live-finish", chk, { url: "/practice/?live=<code>, the finish" });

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

    console.log("  A run that is not counted");
    {
      const was3 = await pA.evaluate(() => Number(document.getElementById("tt-stage").dataset.liveStart));
      const held = () => pA.evaluate(async () => {
        const p = (await import("/assets/js/profiles.js")).getActive(), d = await import("/assets/js/engine/depot.js"), sv = await import("/assets/js/engine/service.js");
        const s = p.sessions[0] || {};
        return { id: s.id, un: s.un, vs: s.vs, wpm: s.wpm, life: p.lifetime.sessions, ach: (p.achievements || []).length, coins: d.ledgerOf(p).earnedTotal, svc: sv.totalsOf(p).all.pts };
      });
      const honest = await held();
      await pA.click("#tt-lr-again");
      await pB.waitForFunction(() => /wants to race again/.test(document.getElementById("tt-lr-again-note").textContent), null, { timeout: 10000 });
      await pB.click("#tt-lr-again");
      for (const p of [pA, pB]) await p.waitForFunction((n) => { const st = document.getElementById("tt-stage"); return st && !st.hidden && Number(st.dataset.liveStart) > n; }, was3, { timeout: 15000 });
      for (const p of [pA, pB]) await p.waitForSelector("#tt-stage[data-live-go]", { timeout: 15000 });
      /* A's keys come as a clock would press them; B's as a hand does. */
      const even = async () => { const t = await surface(pA); await pA.click(".tt-stage").catch(() => {}); await pA.keyboard.type(t, { delay: 100 }); };
      await Promise.all([even(), typeIt(pB, 60, 220)]);
      await pA.waitForFunction(() => /^Not sent/.test((document.getElementById("tt-lr-verdict") || {}).textContent || ""), null, { timeout: 20000 }).catch(() => {});
      await pA.waitForTimeout(600);
      const now = await held(), said = await pA.evaluate(() => (document.getElementById("tt-lr-verdict") || {}).textContent);
      chk(honest.un === undefined && honest.vs === "live" && now.un === 1 && now.vs === "live" && now.id !== honest.id && now.life === honest.life + 1 && now.wpm > 0, "it stays in the history and the totals, marked, and an honest race is not marked", JSON.stringify([honest, now]));
      chk(now.ach === honest.ach && now.coins === honest.coins && now.svc === honest.svc, "it earns no achievements, coins or service points", JSON.stringify([honest, now]));
      chk(said === "Not sent: the timing between keys did not look like a person typing. It earned nothing. The race goes on without you.", "and its card says so", said);
    }

    console.log("  /d/<code>, and Type it now");
    const made = (await apiCall(pA, "POST", "/duels/open", { board: "words-10" })).body;
    const mkRoom = await apiCall(pA, "POST", "/live/race", { code: made.code, kind: "duel", seats: 2 });
    chk(mkRoom.status === 200, "a room opens for the duel the gate made", JSON.stringify(mkRoom));
    /* A plain static server has no /d/<code> (the site serves one page for them all, and a page
       made up by the test could not reach the local Worker), so the page's own script is run
       again on /d/ with the address set to the code's. */
    const openDOn = async (pg, code) => {
      await pg.goto(`${BASE}/d/`, { waitUntil: "load" });
      await pg.evaluate(async (c) => {
        history.replaceState(null, "", `/d/${c}`);
        const src = document.querySelector('script[type="module"][src*="open-duel-page"]').src;
        await import(`${src}${src.includes("?") ? "&" : "?"}g=${Date.now()}`);
      }, code);
    };
    const openD = (code) => openDOn(pB, code);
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

    console.log("  A signed-out guest (L3)");
    /* A duel starts as its second racer sits, so the lobby's Say and
       muting are tried in a group room its maker holds. */
    const made2 = (await apiCall(pB, "POST", "/duels/open", { board: "words-10" })).body;
    chk((await apiCall(pB, "POST", "/live/race", { code: made2.code, kind: "group", seats: 8 })).status === 200, "a room opens for the guest's race");
    /* The maker takes the first seat, then the guest comes from the link. */
    await pB.goto(`${BASE}/practice/?live=${made2.code}`, { waitUntil: "load" });
    await pB.waitForSelector("#tt-lr-leave", { timeout: 25000 });
    const ctxG = await newCtx();
    const pG = await ctxG.newPage();
    watchErrors("G", pG);
    const runsG = [];
    pG.on("response", async (r) => { if (/\/live\/race\/[^/]+\/run$/.test(r.url()) && r.request().method() === "POST") { try { runsG.push(await r.json()); } catch {} } });
    await openDOn(pG, made2.code);
    await pG.waitForSelector("#od-join:not([hidden])", { timeout: 20000 });
    chk(await pG.evaluate(() => document.getElementById("od-join").textContent === "Join the race"), "signed out, /d/<code> with a room open offers Join the race");
    /* Who is in it (release 995): the page behind the link lists each
       seat as the room shows it, to somebody with no account too, with
       one filled button and nothing that names an account's id. */
    await pG.waitForSelector("#od-who:not([hidden]) > li", { timeout: 15000 }).catch(() => {});
    const whoG = await pG.evaluate(() => ({
      rows: [...document.querySelectorAll("#od-who > li")].map((li) => li.dataset.handle), status: document.getElementById("od-status").textContent,
      filled: [...document.querySelectorAll("#od-page .btn--primary, .od-page .btn--primary")].filter((x) => x.checkVisibility()).map((x) => x.id), html: document.getElementById("od-who").innerHTML,
    }));
    chk(whoG.rows.length >= 1 && whoG.rows.every((h) => /^[A-Z][A-Za-z]+\d{3}$/.test(h || "")) && whoG.status === "" && whoG.filled.join() === "od-join" && !/[0-9a-f]{8}-[0-9a-f]{4}-/.test(whoG.html), "the page behind the link lists who is in the race, by codename, above its one filled button, Join the race", JSON.stringify({ rows: whoG.rows, status: whoG.status, filled: whoG.filled }));
    chk((await fits(pG, "#od-who")).length === 0, "and the list fits at 390 px", (await fits(pG, "#od-who")).join(", "));
    /* A race closed to watching names nobody to somebody outside it: the
       page keeps its count, and has no list. Asked of the service as the
       page asks it, with the maker's switch turned by the maker's page. */
    {
      const shut = (await apiCall(pA, "POST", "/duels/open", { board: "words-10" })).body;
      await apiCall(pA, "POST", "/live/race", { code: shut.code, kind: "group", seats: 4 });
      await pA.goto(`${BASE}/practice/?live=${shut.code}`, { waitUntil: "load" });
      await pA.waitForSelector("#tt-lr-open-watch", { timeout: 20000 });
      if ((await pA.getAttribute("#tt-lr-open-watch", "aria-checked")) === "true") await pA.click("#tt-lr-open-watch");
      await pA.waitForFunction(() => document.getElementById("tt-lr-open-watch") && document.getElementById("tt-lr-open-watch").getAttribute("aria-checked") === "false", null, { timeout: 10000 }).catch(() => {});
      const closed = await apiCall(pG, "GET", `/codes/${shut.code}`);
      const facts = await apiCall(pG, "GET", `/live/race/${shut.code}`);
      chk(closed.body && closed.body.kind === "race" && Array.isArray(closed.body.seats) && closed.body.seats.length === 0 && facts.body && facts.body.here === 1, "a race closed to watching gives the page a count and no names", JSON.stringify({ code: closed.body, here: facts.body && facts.body.here }));
      await pA.goto(`${BASE}/practice/`, { waitUntil: "load" });
    }
    await Promise.all([pG.waitForURL(/\/practice\/\?live=/, { timeout: 15000 }), pG.click("#od-join")]);
    await pB.click("#tt-lr-hold", { timeout: 9000 });
    await pG.waitForSelector("#tt-lr-leave", { timeout: 25000 });
    await pG.waitForFunction(() => (document.getElementById("tt-lr-start-line") || {}).textContent === "Waiting for the maker to start.", null, { timeout: 8000 }).catch(() => {});
    chk(await pG.evaluate(() => (document.getElementById("tt-lr-start-line") || {}).textContent) === "Waiting for the maker to start.", "held, the guest reads \"Waiting for the maker to start.\"");
    const guest = await pG.evaluate((c) => JSON.parse(sessionStorage.getItem(`gt-live-guest:${c}`) || "null"), made2.code);
    chk(!!guest && /^[A-Z][a-z]+[A-Z][a-z]+\d{3}$/.test(guest.handle), "the visit has a codename the service made, kept in the tab", JSON.stringify(guest));
    const rows = (p) => p.evaluate(() => [...document.querySelectorAll("#tt-lr-seats > li:not([data-empty])")].map((x) => x.textContent.replace(/\s+/g, " ").trim()));
    await pB.waitForFunction((h) => document.getElementById("tt-lr-seats").textContent.includes(h), guest.handle, { timeout: 15000 });
    const seatsB = await rows(pB), seatsG = await rows(pG);
    chk(seatsB.length === 2 && seatsB.some((x) => x.includes(guest.handle)) && seatsG.length === 2 && seatsG.some((x) => x.includes(guest.handle) && x.includes("(you)")) && seatsG.some((x) => x.includes(b.handle)), "the guest shows in both lobbies under that codename", JSON.stringify([seatsB, seatsG]));
    chk(await pB.evaluate(() => !!document.getElementById("tt-lr-mute-1")) && await pG.evaluate(() => !!document.getElementById("tt-lr-mute-0") && !document.getElementById("tt-lr-mute-1")), "each has a mute button on the other's row and none on its own");
    chk((await fits(pG, "#tt-lr")).length === 0, "the guest's lobby fits at 390 px", (await fits(pG, "#tt-lr")).join(", "));

    console.log("  Say, in the lobby");
    const sayInfo = await pG.evaluate(() => { const b = document.getElementById("tt-lr-phrase"); return { name: b.getAttribute("aria-label"), pop: b.getAttribute("aria-haspopup"), exp: b.getAttribute("aria-expanded"), text: b.textContent.trim() }; });
    chk(sayInfo.pop === "menu" && sayInfo.exp === "false" && sayInfo.text === "Say" && /^Say/.test(sayInfo.name), "Say is a pop-up button with an accessible name", JSON.stringify(sayInfo));
    await pG.click("#tt-lr-phrase");
    const open = await pG.evaluate(() => ({ exp: document.getElementById("tt-lr-phrase").getAttribute("aria-expanded"), items: document.querySelectorAll("#tt-lr-phrase-menu [role=menuitem]").length, focus: document.activeElement && document.activeElement.id }));
    chk(open.exp === "true" && open.items === 15 && open.focus === "tt-lr-phrase-k0", "it opens the site's fifteen phrases, with focus on the first", JSON.stringify(open));
    chk((await fits(pG, "#tt-lr")).length === 0, "the open list fits at 390 px with nothing cut off", (await fits(pG, "#tt-lr")).join(", "));
    await pG.keyboard.press("ArrowDown");
    chk(await pG.evaluate(() => document.activeElement.id) === "tt-lr-phrase-k1", "the arrow keys move between phrases");
    await pG.keyboard.press("Escape");
    const closed = await pG.evaluate(() => ({ exp: document.getElementById("tt-lr-phrase").getAttribute("aria-expanded"), focus: document.activeElement && document.activeElement.id }));
    chk(closed.exp === "false" && closed.focus === "tt-lr-phrase", "Escape closes it and gives the focus back to the button", JSON.stringify(closed));
    /* B says "Good game." (phrase 1). */
    await pB.click("#tt-lr-phrase");
    const pressed = Date.now();
    await pB.click("#tt-lr-phrase-k1");
    chk(await pB.evaluate(() => document.getElementById("tt-lr-phrase").getAttribute("aria-disabled")) === "true", "after a press the button is unavailable");
    await pG.waitForSelector('#tt-lr-seats [data-n="0"] .live-said', { timeout: 10000 });
    /* The sentence is written a moment after the row is drawn. */
    await pG.waitForFunction((t) => window.__said.some((x) => x.endsWith(t)), ": Good game.", { timeout: 5000 }).catch(() => {});
    const gotG = await pG.evaluate(() => ({ row: document.querySelector('#tt-lr-seats [data-n="0"] .live-said').textContent, said: window.__said.slice() }));
    chk(gotG.row === "Good game." && gotG.said.includes(`${b.handle}: Good game.`), "the guest sees it beside the sender's row and hears \"<codename>: Good game.\"", JSON.stringify(gotG));
    await pB.waitForFunction(() => !document.getElementById("tt-lr-phrase").hasAttribute("aria-disabled"), null, { timeout: 8000 });
    const gap = Date.now() - pressed;
    chk(gap >= 2800 && gap < 6000, `and available again after about 3 seconds (${gap} ms)`);
    /* The guest says "That was close." (phrase 2): a guest may send. */
    await pG.click("#tt-lr-phrase");
    await pG.click("#tt-lr-phrase-k2");
    await pB.waitForSelector('#tt-lr-seats [data-n="1"] .live-said', { timeout: 10000 });
    /* The sentence is written a moment after the row is drawn. */
    await pB.waitForFunction((t) => window.__said.some((x) => x.endsWith(t)), ": That was close.", { timeout: 5000 }).catch(() => {});
    const gotB = await pB.evaluate(() => ({ row: document.querySelector('#tt-lr-seats [data-n="1"] .live-said').textContent, said: window.__said.slice() }));
    chk(gotB.row === "That was close." && gotB.said.includes(`${guest.handle}: That was close.`), "a guest's phrase reaches the signed-in person, in the row and the live region", JSON.stringify(gotB));

    console.log("  Muting");
    await pG.click("#tt-lr-mute-0");
    const muted = await pG.evaluate((c) => ({ pressed: document.getElementById("tt-lr-mute-0").getAttribute("aria-pressed"), name: document.getElementById("tt-lr-mute-0").getAttribute("aria-label"), kept: sessionStorage.getItem(`gt-live-mute:${c}`) }), made2.code);
    chk(muted.pressed === "true" && muted.name === `Mute ${b.handle}` && /\[\[0,/.test(muted.kept || ""), "muting a seat shows it pressed and is kept for a reload", JSON.stringify(muted));
    await pB.waitForFunction(() => !document.getElementById("tt-lr-phrase").hasAttribute("aria-disabled"), null, { timeout: 8000 });
    await sleep(400);
    await pB.click("#tt-lr-phrase");
    await pB.click("#tt-lr-phrase-k3");
    await sleep(1800);
    const afterMute = await pG.evaluate(() => ({ shown: [...document.querySelectorAll(".live-said")].map((x) => x.textContent), said: window.__said.slice() }));
    chk(!afterMute.shown.includes("Thank you.") && !afterMute.said.some((x) => /: Thank you\.$/.test(x)), "a muted seat's phrase does not arrive", JSON.stringify(afterMute));
    chk((await fits(pG, "#tt-lr")).length === 0 && (await fits(pB, "#tt-lr")).length === 0, "with phrases showing, both lobbies still fit at 390 px", (await fits(pG, "#tt-lr")).concat(await fits(pB, "#tt-lr")).join(", "));

    console.log("  The race, with no Say");
    await pB.click("#tt-lr-start");
    for (const p of [pB, pG]) await p.waitForSelector("#tt-stage.is-live-hold:not([hidden])", { timeout: 15000 });
    const noSay = await Promise.all([pB, pG].map((p) => p.evaluate(() => { const b = document.getElementById("tt-lr-phrase"); return !b || !b.isConnected || !b.getClientRects().length; })));
    chk(noSay.every(Boolean), "during the countdown and the race there is no Say on either page", JSON.stringify(noSay));
    for (const p of [pB, pG]) await p.waitForSelector("#tt-stage[data-live-go]", { timeout: 15000 });
    await Promise.all([typeIt(pB, 60, 220), typeIt(pG, 150, 400)]);
    for (const p of [pB, pG]) await p.waitForSelector("#tt-lr-actions", { timeout: 40000 });
    const finG = await pG.evaluate(() => ({
      list: [...document.querySelectorAll("#tt-lr-list .place-list__row")].map((r) => r.getAttribute("aria-label")),
      verdict: document.getElementById("tt-lr-verdict").textContent, wpm: (document.querySelector("#tt-lr-list [data-you] .place-list__wpm") || {}).textContent,
      more: !!document.querySelector("#tt-lr-actions #tt-lr-more"),
    }));
    chk(finG.list.length === 2 && finG.list[1].includes(guest.handle) && /^You finished 2nd of 2\.$/.test(finG.verdict), "the guest races to the end and is listed from the replay", JSON.stringify(finG));
    chk(runsG.length === 1 && Math.abs(parseFloat(finG.wpm) - runsG[0].wpm) < 0.6, "the guest's figure is the replay's", JSON.stringify([finG.wpm, runsG]));
    chk(finG.more, "at the finish More stands beside Race again");
    const openMore = async (p) => { await p.click("#tt-lr-more"); await p.waitForSelector("#tt-lr-more-sheet[open]", { timeout: 8000 }); };
    await openMore(pG);
    chk(await pG.evaluate(() => !!document.querySelector("#tt-lr-more-sheet #tt-lr-phrase")), "and Say is there again, in More");
    await pG.keyboard.press("Escape");
    await sleep(1500);
    chk(await pB.evaluate(() => !document.querySelector("[id^=tt-lr-add-friend]")) && await pG.evaluate(() => !document.querySelector("[id^=tt-lr-add-friend]")), "there is no Add friend for a guest, or from one");

    console.log("  Say and muting, at the finish");
    /* Since release 564 the mute is Show their phrases, in that racer's sheet. */
    await openMore(pG);
    await pG.click("#tt-lr-more-sheet-racer-0");
    await pG.waitForSelector("#tt-lr-racer[open] #tt-lr-mute-0", { timeout: 8000 });
    chk(await pG.evaluate(() => document.getElementById("tt-lr-mute-0").checked) === false, "the guest's mute is still on at the finish: Show their phrases is off in the racer's sheet");
    await pG.click("label:has(#tt-lr-mute-0)");
    chk(await pG.evaluate(() => document.getElementById("tt-lr-mute-0").checked) === true, "and is turned off again");
    await pG.keyboard.press("Escape");
    /* The dialog's close event, which returns focus, comes a task later. */
    await pG.waitForFunction(() => !document.getElementById("tt-lr-racer") && document.activeElement && document.activeElement.id === "tt-lr-more", null, { timeout: 2000 }).catch(() => {});
    chk(await pG.evaluate(() => !document.getElementById("tt-lr-racer") && document.activeElement && document.activeElement.id === "tt-lr-more"), "the sheet closes on Escape and focus goes back to More");
    await openMore(pB);
    await pB.waitForFunction(() => !document.getElementById("tt-lr-phrase").hasAttribute("aria-disabled"), null, { timeout: 8000 });
    await pB.setViewportSize({ width: 1440, height: 900 });
    await pB.click("#tt-lr-phrase");
    const lastSay = await pB.evaluate(() => { const l = document.getElementById("tt-lr-phrase-menu").lastElementChild; l.scrollIntoView({ block: "nearest" }); const r = l.getBoundingClientRect(); return { in: r.top >= 0 && r.bottom <= innerHeight, hit: l.contains(document.elementFromPoint(r.left + 20, r.top + r.height / 2)) }; });
    chk(lastSay.in && lastSay.hit, "on a computer every phrase in More can be reached", JSON.stringify(lastSay));
    await pB.setViewportSize({ width: 390, height: 844 });
    await pB.click("#tt-lr-phrase-k0");
    chk(await pB.waitForFunction(() => !document.getElementById("tt-lr-more-sheet"), null, { timeout: 3000 }).then(() => true, () => false), "a phrase chosen closes More");
    await pG.waitForSelector('#tt-lr-list [data-n="0"] .live-said', { timeout: 10000 });
    /* The sentence is written a moment after the row is drawn. */
    await pG.waitForFunction((t) => window.__said.some((x) => x.endsWith(t)), ": Nice run.", { timeout: 5000 }).catch(() => {});
    const fin2 = await pG.evaluate(() => ({ row: document.querySelector('#tt-lr-list [data-n="0"] .live-said').textContent, said: window.__said.slice() }));
    chk(fin2.row === "Nice run." && fin2.said.includes(`${b.handle}: Nice run.`), "at the finish a phrase shows beside the sender's row and is said in the live region", JSON.stringify(fin2));
    chk((await fits(pG, "#tt-lr-result")).length === 0 && (await fits(pB, "#tt-lr-result")).length === 0, "the finish with a phrase and a mute button fits at 390 px", (await fits(pG, "#tt-lr-result")).join(", "));

    console.log("  A duel with a guest");
    {
      const recBefore = JSON.stringify((await apiCall(pB, "GET", "/duels/record")).body);
      const made2d = (await apiCall(pB, "POST", "/duels/open", { board: "words-10" })).body;
      chk((await apiCall(pB, "POST", "/live/race", { code: made2d.code, kind: "duel", seats: 2 })).status === 200, "a room opens for a duel with a guest");
      await pB.goto(`${BASE}/practice/?live=${made2d.code}`, { waitUntil: "load" });
      await pB.waitForSelector("#tt-lr-leave", { timeout: 25000 });
      await pG.goto(`${BASE}/practice/?live=${made2d.code}`, { waitUntil: "load" });
      for (const p of [pB, pG]) await p.waitForSelector("#tt-stage[data-live-go]", { timeout: 25000 });
      chk(true, "a duel with a signed-out guest starts by itself too");
      await Promise.all([typeIt(pB, 60, 220), typeIt(pG, 150, 400)]);
      for (const p of [pB, pG]) await p.waitForSelector("#tt-lr-actions", { timeout: 40000 });
      await sleep(1500);
      chk(await pB.evaluate(() => !document.querySelector("[id^=tt-lr-add-friend]")) && await pG.evaluate(() => !document.querySelector("[id^=tt-lr-add-friend]")), "and offers no Add friend either");
      chk(JSON.stringify((await apiCall(pB, "GET", "/duels/record")).body) === recBefore, "a race with a guest adds nothing to a duel record");
    }

    console.log("  A page out of view: a duel waits for it");
    /* Playwright has no call that hides a page, so the page is told. */
    const setHidden = (p, hidden) => p.evaluate((h) => {
      Object.defineProperty(document, "hidden", { configurable: true, get: () => h });
      Object.defineProperty(document, "visibilityState", { configurable: true, get: () => (h ? "hidden" : "visible") });
      document.dispatchEvent(new Event("visibilitychange"));
    }, hidden);
    const awayRoom = async (maker, guest, guestSeen) => {
      const made = (await apiCall(maker, "POST", "/duels/open", { board: "words-10" })).body;
      chk((await apiCall(maker, "POST", "/live/race", { code: made.code, kind: "duel", seats: 2 })).status === 200, "a room opens for the duel with a hidden page");
      await maker.goto(`${BASE}/practice/?live=${made.code}`, { waitUntil: "load" });
      await maker.waitForSelector("#tt-lr-leave", { timeout: 25000 });
      const titleWas = await maker.title();
      await setHidden(maker, true);
      await guest.goto(`${BASE}/practice/?live=${made.code}`, { waitUntil: "load" });
      await guest.waitForSelector(guestSeen, { timeout: 25000 });
      return titleWas;
    };
    const awayLine = (handle) => `${handle} is away. The race starts when they are back.`;
    {
      const titleWas = await awayRoom(pA, pB, "#tt-lr-race-now");
      const seen = await pB.evaluate(() => {
        const st = [...document.querySelectorAll("#tt-lr-seats .live-seat__state[data-away]")], rn = document.getElementById("tt-lr-race-now");
        return { away: st.map((x) => [x.textContent.trim(), x.closest("li").textContent]), line: (document.getElementById("tt-lr-start-line") || {}).textContent, quiet: !rn.classList.contains("btn--primary"), main: !!rn.closest(".live-main") };
      });
      chk(seen.away.length === 1 && seen.away[0][0] === "Away" && seen.away[0][1].includes(a.handle), "the friend reads Away on the maker's row", JSON.stringify(seen));
      chk(seen.line === awayLine(a.handle) && seen.quiet && seen.main, "with one line saying who is away, and a quiet Race now in the main row", JSON.stringify(seen));
      await pA.waitForFunction((h) => document.title === `${h} is here to race | GuerillaType`, b.handle, { timeout: 5000 }).catch(() => {});
      chk((await pA.title()) === `${b.handle} is here to race | GuerillaType`, "the hidden page's title calls its person back", await pA.title());
      const called = await pA.evaluate(() => ({ bell: window.__ttCalledBack || 0, asked: window.__askedNotices }));
      chk(called.bell === 1 && called.asked === 0, "the bell is asked for once, and the page never asks to be allowed notices", JSON.stringify(called));
      await sleep(7000);
      chk((await Promise.all([pA, pB].map((p) => p.evaluate(() => document.getElementById("tt-stage").hidden)))).every(Boolean), "and no race starts while that page is out of view");
      await setHidden(pA, false);
      chk((await pA.title()) === titleWas, "back in view, the title is the one it had", `${await pA.title()} / ${titleWas}`);
      await pB.waitForSelector("#tt-stage.is-live-hold:not([hidden])", { timeout: 15000 });
      chk(true, "and the race starts by itself");
      /* A phone locked and unlocked during the countdown. */
      await setHidden(pB, true);
      await sleep(800);
      await setHidden(pB, false);
      chk(await pB.evaluate(() => !document.getElementById("tt-stage").dataset.liveGo), "a racer's page is hidden and shown again before Go");
      for (const p of [pA, pB]) await p.waitForSelector("#tt-stage[data-live-go]", { timeout: 15000 });
      const had = runsB.length;
      await Promise.all([typeIt(pA, 60, 220), typeIt(pB, 150, 400)]);
      for (const p of [pA, pB]) await p.waitForSelector("#tt-lr-actions", { timeout: 40000 });
      const end = await pB.evaluate(() => ({ rows: [...document.querySelectorAll("#tt-lr-list .place-list__row")].map((r) => r.getAttribute("aria-label")), verdict: document.getElementById("tt-lr-verdict").textContent }));
      chk(end.rows.length === 2 && !end.rows.some((r) => /did not finish|not counted/i.test(r)) && /^You finished (1st|2nd) of 2\.$/.test(end.verdict) && runsB.length === had + 1, "that racer still races, and their run counts", JSON.stringify(end));
    }
    {
      await awayRoom(pA, pB, "#tt-lr-race-now");
      const pressed = pB.waitForRequest((r) => r.method() === "POST" && /\/live\/now$/.test(r.url()), { timeout: 20000 }).then(() => true, () => false);
      await pB.click("#tt-lr-race-now");
      chk(await pressed, "Race now leaves for the Race page and presses its Race now there", pB.url());
      await setHidden(pA, false);
      await pA.goto(`${BASE}/practice/`, { waitUntil: "load" });
      await awayRoom(pA, pG, "#tt-lr-race-now");
      /* The press is seen leaving the page and is stopped there. The
         service keeps its choice of recordings for visitors for five
         minutes, an empty one too, and no run is kept yet at this point of
         the gate: let through, this press would leave the visitor's own
         Race now, checked further down, with nothing to race. */
      const stopSolo = (route) => (route.request().method() === "POST" && !/\/(guest|run)$/.test(route.request().url()) ? route.abort() : route.continue());
      await pG.route(/\/live\//, stopSolo);
      const solo = pG.waitForRequest((r) => r.method() === "POST" && /\/live\//.test(r.url()) && !/\/(guest|run)$/.test(r.url()), { timeout: 20000 }).then(() => true, () => false);
      await pG.click("#tt-lr-race-now");
      chk(await solo, "and signed out it does the same", pG.url());
      await pG.unroute(/\/live\//, stopSolo);
      await setHidden(pA, false);
      await pA.goto(`${BASE}/practice/`, { waitUntil: "load" });
    }

    console.log("  Watching (L5): a full lobby, and Open to watch");
    const label = (p, id) => p.evaluate((i) => { const e = document.getElementById(i); return e ? e.textContent.replace(/\s+/g, " ").trim() : null; }, id);
    const w1 = (await apiCall(pA, "POST", "/duels/open", { board: "words-10" })).body;
    /* A full lobby that stays: a group of two seats, held by its maker. */
    chk((await apiCall(pA, "POST", "/live/race", { code: w1.code, kind: "group", seats: 2 })).status === 200, "a room opens for the watching section");
    await pA.goto(`${BASE}/practice/?live=${w1.code}`, { waitUntil: "load" });
    await pA.waitForSelector("#tt-lr-open-watch", { timeout: 25000 });
    const sw1 = await pA.evaluate(() => { const e = document.getElementById("tt-lr-open-watch"); return { tag: e.tagName, role: e.getAttribute("role"), on: e.getAttribute("aria-checked"), text: e.textContent.replace(/\s+/g, " ").trim(), icon: !!e.querySelector('.switch__track[aria-hidden="true"]') }; });
    await shot(pA, "lobby-maker");
    chk(sw1.tag === "BUTTON" && sw1.role === "switch" && sw1.on === "true" && /^Open to watch/.test(sw1.text) && sw1.icon, "the maker's lobby has Open to watch, a switch row with a name, on to begin with (a switch row since December 16, 2026)", JSON.stringify(sw1));
    await pB.goto(`${BASE}/practice/?live=${w1.code}`, { waitUntil: "load" });
    await pA.click("#tt-lr-hold", { timeout: 25000 });
    await pB.waitForSelector("#tt-lr-leave", { timeout: 25000 });
    await pA.waitForFunction(() => document.querySelectorAll("#tt-lr-seats > li:not([data-empty])").length === 2, null, { timeout: 15000 });
    chk(await pB.evaluate(() => !document.getElementById("tt-lr-open-watch")), "only the maker has the switch");
    const ctxW = await newCtx();
    const pW = await ctxW.newPage();
    watchErrors("W", pW);
    await pW.goto(`${BASE}/practice/?live=${w1.code}`, { waitUntil: "load" });
    await pW.waitForSelector("#tt-lr-watch-line", { timeout: 25000 });
    const lw = await pW.evaluate(() => ({
      line: document.getElementById("tt-lr-watch-line").textContent, title: document.getElementById("tt-lr-title").textContent,
      seats: document.querySelectorAll("#tt-lr-seats > li:not([data-empty])").length, stage: document.getElementById("tt-stage").hidden,
      take: !!document.getElementById("tt-lr-take-seat"), ready: !!document.getElementById("tt-lr-ready"),
      count: document.getElementById("tt-lr-watching").textContent.replace(/\s+/g, " ").trim(), icon: !!document.querySelector('#tt-lr-watching svg[aria-hidden="true"]'),
    }));
    chk(lw.line === "You are watching. The race has not started." && lw.title === "10 words" && lw.seats === 2 && lw.stage && !lw.take && !lw.ready, "with every seat taken, a signed-out visitor from the link watches the lobby: no seat, no Ready, and no seat to take", JSON.stringify(lw));
    chk(lw.count === "1 watching" && lw.icon, "the header shows the eye and the count in words, \"1 watching\"", lw.count);
    await pA.waitForFunction(() => { const w = document.getElementById("tt-lr-watching"); return !!w && w.textContent.replace(/\s+/g, " ").trim() === "1 watching"; }, null, { timeout: 10000 });
    chk(await pB.evaluate(() => { const w = document.getElementById("tt-lr-watching"); return !!w && w.textContent.replace(/\s+/g, " ").trim() === "1 watching"; }), "a racer sees the count in the lobby too");
    chk((await fits(pW, "#tt-lr")).length === 0 && (await fits(pA, "#tt-lr")).length === 0, "the lobby fits at 390 px for the watcher and the maker, with nothing cut off", (await fits(pW, "#tt-lr")).concat(await fits(pA, "#tt-lr")).join(", "));
    /* Open to watch off: the watcher already there is told, and a new arrival is told the same. */
    await pA.click("#tt-lr-open-watch");
    await pW.waitForSelector("#tt-lr-recorded", { timeout: 15000 });
    const closedW = await pW.evaluate(() => ({ title: document.getElementById("tt-lr-title").textContent, body: document.getElementById("tt-lr-note-line").textContent, rec: document.getElementById("tt-lr-recorded").getAttribute("href") }));
    chk(closedW.title === "This race is not open to watch" && /^You can still take the duel as a recording\.$/.test(closedW.body) && closedW.rec === `/d/${w1.code}`, "turned off, a watcher already there is told in a plain sentence and let go", JSON.stringify(closedW));
    chk((await fits(pW, "#tt-lr")).length === 0, "and the sentence fits at 390 px", (await fits(pW, "#tt-lr")).join(", "));
    chk(await pA.evaluate(() => { const e = document.getElementById("tt-lr-open-watch"); return e.getAttribute("aria-checked") === "false"; }), "the maker's switch is off");
    chk((await apiCall(pA, "GET", `/live/race/${w1.code}`)).body.watch === false, "and the room says it is not open to watch");
    const ctxW2 = await newCtx();
    const pW2 = await ctxW2.newPage();
    watchErrors("W2", pW2);
    await pW2.goto(`${BASE}/practice/?live=${w1.code}`, { waitUntil: "load" });
    await pW2.waitForSelector("#tt-lr-recorded", { timeout: 25000 });
    chk(await pW2.evaluate(() => document.getElementById("tt-lr-title").textContent) === "This race is not open to watch", "a new arrival is told the race is not open to watch, and takes no codename", await pW2.evaluate(() => document.getElementById("tt-lr-title").textContent));
    chk(await pW2.evaluate(() => !sessionStorage.length), "nothing is kept in the tab for it");
    await ctxW2.close();
    await ctxW.close();
    /* On again: a seat that is freed is taken by a watcher. */
    await pA.click("#tt-lr-open-watch");
    await pA.waitForFunction(() => document.getElementById("tt-lr-open-watch").getAttribute("aria-checked") === "true", null, { timeout: 10000 });
    const ctxW3 = await newCtx();
    const pW3 = await ctxW3.newPage();
    watchErrors("W3", pW3);
    await pW3.goto(`${BASE}/practice/?live=${w1.code}`, { waitUntil: "load" });
    await pW3.waitForSelector("#tt-lr-watch-line", { timeout: 25000 });
    chk(await pW3.evaluate(() => !document.getElementById("tt-lr-take-seat")), "no Take a seat while every seat is taken");
    await pB.click("#tt-lr-leave");
    await pW3.waitForSelector("#tt-lr-take-seat", { timeout: 15000 });
    chk(await label(pW3, "tt-lr-take-seat") === "Take a seat", "when a seat is freed the watcher has Take a seat");
    await pW3.click("#tt-lr-take-seat");
    await pW3.waitForFunction(() => !document.getElementById("tt-lr-take-seat") && /\(you\)/.test((document.getElementById("tt-lr-seats") || {}).textContent || ""), null, { timeout: 25000 }).catch(() => {});
    const taken = await pW3.evaluate(() => [...document.querySelectorAll("#tt-lr-seats > li:not([data-empty])")].map((x) => x.textContent.replace(/\s+/g, " ").trim()));
    chk(taken.length === 2 && taken.some((x) => x.includes("(you)")) && await pW3.evaluate(() => !document.getElementById("tt-lr-take-seat")), "and takes it, under a codename made for the visit", JSON.stringify(taken));
    await ctxW3.close();

    console.log("  Watching (L5): a race under way");
    /* A fresh account makes this room: a maker may hold only so many open duels, and A has made them. */
    const ctxK = await newCtx();
    const pK = await ctxK.newPage();
    watchErrors("K", pK);
    await signIn(pK, "live-k@example.com");
    const w2 = (await apiCall(pK, "POST", "/duels/open", { board: "words-10" })).body;
    chk((await apiCall(pK, "POST", "/live/race", { code: w2.code, kind: "duel", seats: 2 })).status === 200, "a room opens for the race to watch", JSON.stringify(w2));
    await pK.goto(`${BASE}/practice/?live=${w2.code}`, { waitUntil: "load" });
    await pK.waitForSelector("#tt-lr-leave", { timeout: 25000 });
    await pB.goto(`${BASE}/practice/?live=${w2.code}`, { waitUntil: "load" });
    for (const p of [pK, pB]) await p.waitForSelector("#tt-stage[data-live-go]", { timeout: 25000 });
    const racingA = typeIt(pK, 130, 330), racingB = typeIt(pB, 200, 450);
    await sleep(2500);
    const ctxV = await newCtx();
    const pV = await ctxV.newPage();
    watchErrors("V", pV);
    await pV.goto(`${BASE}/practice/?live=${w2.code}`, { waitUntil: "load" });
    await pV.waitForSelector("#tt-lr-watch-text .live-watch__ch", { timeout: 30000 });
    await pV.waitForFunction(() => document.querySelectorAll(".live-watch__cursor").length === 2, null, { timeout: 15000 });
    await shot(pV, "watching");
    await shot(pA, "racing");
    const textA = await surface(pK);
    const wv = await pV.evaluate(() => ({
      text: [...document.querySelectorAll("#tt-lr-watch-text .live-watch__ch")].map((x) => x.textContent).join(""),
      pics: document.querySelectorAll(".live-watch__cursor .tt-pace-caret__who").length,
      stage: document.getElementById("tt-stage").hidden, line: document.getElementById("tt-lr-watch-line").textContent,
      count: document.getElementById("tt-lr-watching").textContent.replace(/\s+/g, " ").trim(), leave: !!document.getElementById("tt-lr-leave"),
      buttons: [...document.querySelectorAll("#tt-lr button, #tt-lr a.btn")].map((x) => x.textContent.trim()),
    }));
    chk(wv.text.replace(/\s+/g, " ").trim() === textA, "a visitor who comes after the start sees the very text the racers are typing", JSON.stringify([wv.text, textA]));
    chk(wv.pics === 2 && wv.stage && /^You are watching\./.test(wv.line) && wv.count === "1 watching" && wv.leave && !wv.buttons.includes("Ready") && !wv.buttons.includes("Take a seat"), "with both cursors, each with its picture, the count in words, and no Ready or seat to take", JSON.stringify(wv));
    const curs = () => pV.evaluate(() => [...document.querySelectorAll(".live-watch__cursor")].map((c) => c.style.transform));
    const c1 = await curs();
    await sleep(1500);
    const c2 = await curs();
    chk(c1.length === 2 && c1.every((t, i) => t && t !== c2[i]), "both cursors move through the text", JSON.stringify([c1, c2]));
    const rowsV = await pV.evaluate(() => [...document.querySelectorAll("#tt-lr-watch-places .place-list__row")].map((r) => r.getAttribute("aria-label")));
    chk(rowsV.length === 2 && rowsV.every((r) => /^\d(st|nd|rd|th), .+, [\d.]+ wpm$/.test(r)), "and the place list has a row for each racer, in words", JSON.stringify(rowsV));
    chk((await fits(pV, "#tt-lr-watch-places")).length === 0 && await pV.evaluate(() => { const t = document.getElementById("tt-lr-watch-text"); return t.scrollWidth <= t.clientWidth + 1; }) && (await label(pV, "tt-lr-watching")) === "1 watching", "at 390 px nothing is cut off and the page does not scroll sideways", (await fits(pV, "#tt-lr-watch-places")).join(", "));
    /* No cursor, and keys do nothing. */
    const watchChars = () => pV.evaluate(() => [...document.querySelectorAll("#tt-lr-watch-text .live-watch__ch")].map((x) => x.textContent).join(""));
    const textBefore = await watchChars();
    await pV.keyboard.type("hello world", { delay: 30 });
    const typed = await pV.evaluate(() => ({
      text: [...document.querySelectorAll("#tt-lr-watch-text .live-watch__ch")].map((x) => x.textContent).join(""), field: !!document.querySelector("#tt-lr input, #tt-lr textarea, #tt-lr [contenteditable]"),
      right: document.querySelectorAll(".tt-char--correct, .tt-char--incorrect").length, mine: document.querySelectorAll("#tt-lr .tt-caret, #tt-lr-watch .tt-caret").length, count: document.getElementById("tt-lr-watching").textContent.replace(/\s+/g, " ").trim(),
    }));
    chk(typed.text === textBefore && !typed.field && typed.right === 0 && typed.mine === 0 && typed.count === "1 watching", "a watcher has no cursor of their own and typing does nothing", JSON.stringify(typed));
    /* The racers' screens hold nothing of it. */
    const racer = await pK.evaluate(() => ({ eye: !!document.getElementById("tt-lr-watching") || !!document.querySelector(".live-watching"), buttons: [...document.querySelectorAll("#tt-lr-bar .live-bar__head button")].filter((x) => x.id !== "tt-lr-sound").map((x) => x.textContent.trim()) }));
    chk(!racer.eye && racer.buttons.length === 1 && racer.buttons[0] === "Leave", "during the race a racer's screen has nothing about watchers: beside the road's sound switch, the bar holds Leave alone", JSON.stringify(racer));
    await Promise.all([racingA, racingB]);
    for (const p of [pK, pB]) await p.waitForSelector("#tt-lr-actions", { timeout: 60000 });
    await pV.waitForSelector("#tt-lr-watch-list .place-list__row", { timeout: 20000 });
    const endV = await pV.evaluate(() => ({
      list: [...document.querySelectorAll("#tt-lr-watch-list .place-list__row")].map((r) => r.getAttribute("aria-label")), line: document.getElementById("tt-lr-watch-line").textContent,
      take: !!document.getElementById("tt-lr-take-seat"), count: document.getElementById("tt-lr-watching").textContent.replace(/\s+/g, " ").trim(),
    }));
    const endA = await pK.evaluate(() => [...document.querySelectorAll("#tt-lr-list .place-list__row")].map((r) => r.getAttribute("aria-label")));
    chk(endV.list.length === 2 && JSON.stringify(endV.list) === JSON.stringify(endA) && endV.line === "The race is over." && !endV.take, "when the race ends the watcher sees the same results the racers do, from the replay, and no seat to take while both are held", JSON.stringify([endV, endA]));
    await pK.waitForFunction(() => { const w = document.querySelector(".live-result .live-watching"); return !!w && w.textContent.replace(/\s+/g, " ").trim() === "1 watching"; }, null, { timeout: 10000 });
    chk(true, "and at the finish a racer sees the count in words");
    chk((await fits(pV, "#tt-lr")).length === 0, "the watcher's results fit at 390 px", (await fits(pV, "#tt-lr")).join(", "));
    await ctxV.close();
    await pK.waitForFunction(() => !document.querySelector(".live-result .live-watching"), null, { timeout: 10000 });
    chk(true, "when the watcher goes the count goes with them");

    console.log("  The replay (release 483)");
    {
      const places = (p, sel) => p.evaluate((q) => [...document.querySelectorAll(q + " .place-list__row")].map((r) => ({ name: r.querySelector(".place-list__name").textContent.replace(/\s+/g, " ").trim(), wpm: (r.querySelector(".place-list__wpm") || {}).textContent })), sel);
      const rv = (p, f) => p.evaluate(f);
      const want = await places(pK, "#tt-lr-list");
      chk(want.length === 2, "the race's result has two rows to compare the replay with", JSON.stringify(want));
      chk(await pK.evaluate(() => { const b = document.getElementById("tt-lr-replay-open"); return !!b && (b.getAttribute("aria-label") || b.textContent.trim()) === "Watch the replay" && b.textContent.trim() === "Replay" && b.getAttribute("aria-expanded") === "false" && !!b.closest("#tt-lr-actions") && document.querySelectorAll("#tt-lr-actions .btn--primary").length === 1; }), "the finish has Replay (Watch the replay to a screen reader) beside Race again, the only filled one");
      await shot(pK, "finish");
      /* RR5b: where the race was won, and each racer's start. */
      await pK.waitForSelector("#tt-lr-won", { timeout: 20000 }).catch(() => {});
      await pK.setViewportSize({ width: 1440, height: 900 });
      await pK.waitForFunction(() => [...document.querySelectorAll("#tt-lr-list .place-list__start")].every((x) => x.textContent), null, { timeout: 10000 }).catch(() => {});
      const won = await pK.evaluate(() => ({ line: (document.getElementById("tt-lr-won") || {}).textContent || "", play: (document.getElementById("tt-lr-won-play") || {}).textContent || "", starts: [...document.querySelectorAll("#tt-lr-list .place-list__start")].map((x) => [x.textContent, x.checkVisibility()]), labels: [...document.querySelectorAll("#tt-lr-list .place-list__row")].map((r) => r.getAttribute("aria-label")), head: [...document.querySelectorAll("#tt-lr-list .place-head span")].map((x) => x.textContent).join("|") }));
      await pK.setViewportSize({ width: 390, height: 844 });
      chk(/^(You|[A-Z]\w+\d+) led from (the first word|word \d+, \S+)\.( Your mistake on \S+ cost \d+\.\d{3} s\.)?$/.test(won.line) && ["", "Play from there", "Watch the finish"].includes(won.play), "the result says who led and from which word", JSON.stringify(won));
      chk(won.head === "|Racer|Speed|Accuracy|Time|Start" && won.starts.length === 2 && won.starts.every(([t, v]) => /^\d+\.\d s$/.test(t) && v) && won.labels.every((l) => /, started \d+\.\d seconds after Go$/.test(l)) && !(await pK.evaluate(() => document.querySelector("#tt-lr-list .place-list__start").checkVisibility())), "from 768 px the list has each racer's start to a tenth, said in the row's label, and on a phone it is in Your run", JSON.stringify(won));
      await pK.click("#tt-lr-replay-open");
      await pK.waitForSelector("#tt-lr-replay-play", { timeout: 40000 });
      await pK.waitForFunction(() => document.querySelectorAll("#tt-lr-replay .live-watch__cursor").length === 2 && document.getElementById("tt-lr-replay").dataset.state === "paused", null, { timeout: 30000 });
      const r0 = await rv(pK, () => {
        const root = document.getElementById("tt-lr-replay"), bar = document.getElementById("tt-lr-replay-bar"), play = document.getElementById("tt-lr-replay-play");
        return {
          text: [...document.querySelectorAll("#tt-lr-replay-race-text .live-watch__ch")].map((x) => x.textContent).join(""),
          play: play.textContent.trim(), barName: bar.getAttribute("aria-label"), barType: bar.type, valuetext: bar.getAttribute("aria-valuetext"), time: document.getElementById("tt-lr-replay-time").textContent,
          speed: document.getElementById("tt-lr-replay-speed").getAttribute("aria-label"), pics: document.querySelectorAll("#tt-lr-replay .live-watch__cursor .tt-pace-caret__who").length,
          rounds: !!document.getElementById("tt-lr-replay-round-1"), close: document.getElementById("tt-lr-replay-open").textContent.trim() === "Close replay" && document.getElementById("tt-lr-replay-open").getAttribute("aria-expanded") === "true", rows: document.querySelectorAll("#tt-lr-replay-race-places .place-list__row").length,
          focus: document.activeElement && document.activeElement.id, region: !!document.getElementById("tt-lr-say"),
        };
      });
      chk(r0.text.replace(/\s+/g, " ").trim() === textA, "the replay draws the race's own text", JSON.stringify([r0.text, textA]));
      chk(r0.play === "Play" && r0.barName === "Move through the race" && r0.barType === "range" && /^0 seconds of \d+$/.test(r0.valuetext) && /^0:00\.000 \/ \d+:\d\d\.\d{3}$/.test(r0.time) && r0.speed === "Speed: 1x", "the controls are named: Play, a bar with a value in words, the time as 0:00.000 / 0:17.214, and a speed button", JSON.stringify(r0));
      chk(r0.pics === 2 && !r0.rounds && r0.close && r0.focus === "tt-lr-replay-play", "both cursors carry a picture, a race of one round has no round buttons, the button now reads Close replay, and Play has focus", JSON.stringify(r0));
      /* Race results, RR5a: the replay opens in the finish itself, with no
         heading of its own and no way back to need; the controls stand under
         the text, and the tab bar keeps its place. */
      const r565 = await pK.evaluate(() => {
        const vis = (e) => !!e && e.checkVisibility();
        const heads = [...document.querySelectorAll("#tt-lr h1, #tt-lr h2, #tt-lr h3, #tt-lr-result h2, #tt-lr-result h3")].filter((x) => vis(x) && x.textContent.trim() === "The replay").length;
        const list = document.getElementById("tt-lr-list"), order = [list, document.getElementById("tt-lr-actions"), document.getElementById("tt-lr-replay")];
        const ctl = document.getElementById("tt-lr-replay-controls").getBoundingClientRect();
        const bar = document.getElementById("tab-bar");
        return { heads, inPlace: order.every(vis) && order.every((e, k) => !k || e.getBoundingClientRect().top >= order[k - 1].getBoundingClientRect().bottom - 1), fixed: getComputedStyle(document.getElementById("tt-lr-replay-controls")).position, under: ctl.top >= document.getElementById("tt-lr-replay-race-text").getBoundingClientRect().bottom - 1, bar: !!bar && vis(bar) };
      });
      chk(r565.heads === 0 && r565.inPlace, "the replay opens in the finish: the list, the buttons, then the replay, with no heading of its own", JSON.stringify(r565));
      chk(r565.fixed === "static" && r565.under && r565.bar, "on a phone its controls stand under the text, and the tab bar keeps its place", JSON.stringify(r565));
      const over = await pK.evaluate(async () => {
        const ctl = document.getElementById("tt-lr-replay-controls"), rows = [...document.querySelectorAll("#tt-lr-list .place-list__row")];
        const y0 = scrollY; let hit = 0;
        for (let y = 0; y <= document.documentElement.scrollHeight - innerHeight; y += 40) {
          scrollTo({ top: y, behavior: "instant" }); await new Promise((r) => requestAnimationFrame(r));
          const c = ctl.getBoundingClientRect();
          if (rows.some((r) => { const b = r.getBoundingClientRect(); return b.top < c.bottom - 1 && b.bottom > c.top + 1; })) hit++;
        }
        scrollTo({ top: y0, behavior: "instant" });
        return { rows: rows.length, hit };
      });
      chk(over.rows === 2 && over.hit === 0, "and wherever the page is scrolled they never cover a racer's row", JSON.stringify(over));
      const start = await pK.evaluate(() => [...document.querySelectorAll("#tt-lr-replay-race-places .place-list__row")].map((r) => ({ place: r.querySelector(".place-list__place").textContent, medal: r.querySelector(".place-list__place").hasAttribute("data-medal"), label: r.getAttribute("aria-label") })));
      chk(start.length === 2 && start.every((r) => r.place === "" && !r.medal && !/^\d/.test(r.label)), "before it plays nobody leads, so no row has a place or a medal", JSON.stringify(start));
      await pK.setViewportSize({ width: 1440, height: 900 });
      await pK.waitForTimeout(300);
      /* The owner, December 20, 2026: in the page's column the text was
         squeezed to a word a line beside the list, and the time was cut
         off. The two columns come only where the replay has the room; the
         text always keeps a full line, and the time is never cut. */
      const cols = await pK.evaluate(() => {
        const root = document.getElementById("tt-lr-replay").getBoundingClientRect(), t = document.getElementById("tt-lr-replay-race-text").getBoundingClientRect(), l = document.getElementById("tt-lr-replay-race-places").getBoundingClientRect();
        const time = document.getElementById("tt-lr-replay-time"), tr = time.getBoundingClientRect(), cr = document.getElementById("tt-lr-replay-controls").getBoundingClientRect();
        const side = l.left >= t.right - 1;
        return { side, left: getComputedStyle(document.getElementById("tt-lr-replay-race-text")).textAlign, roomy: root.width >= 736, textW: Math.round(t.width), rootW: Math.round(root.width), timeWhole: time.scrollWidth <= time.clientWidth + 1 && tr.right <= cr.right + 1 && tr.left >= cr.left - 1, fixed: getComputedStyle(document.getElementById("tt-lr-replay-controls")).position };
      });
      await pK.setViewportSize({ width: 390, height: 844 });
      chk(cols.left === "left" && !cols.side && cols.rootW >= 500 && cols.textW >= cols.rootW - 2 && cols.timeWhole && cols.fixed !== "fixed", "on a computer the replay is one column: the text the replay's full width and set from the left, the time whole, and the controls under it", JSON.stringify(cols));
      await pK.evaluate(() => scrollTo({ top: 0, behavior: "instant" }));
      await holdServiceCeiling(pK, "live-replay", chk, { url: "/practice/?live=<code>, the replay on the finish" });
      chk(await pK.evaluate(() => { const l = document.getElementById("tt-lr-list"), r = document.getElementById("tt-lr-replay-race-places").getBoundingClientRect(); return !!l && l.checkVisibility() && r.width <= 1 && r.height <= 1; }), "while the replay is open the result's list stays, and the replay's own standings are for a screen reader alone, so the race shows once");
      chk((await fits(pK, "#tt-lr-replay-controls")).length === 0 && (await fits(pK, "#tt-lr-replay-hint")).length === 0, "at 390 px the controls wrap and nothing is cut off", (await fits(pK, "#tt-lr-replay-controls")).concat(await fits(pK, "#tt-lr-replay-hint")).join(", "));
      /* Play, then Pause: the clock stops. */
      const T = (p) => p.evaluate(() => Number(document.getElementById("tt-lr-replay").dataset.t));
      await pK.click("#tt-lr-replay-play");
      await pK.waitForFunction(() => Number(document.getElementById("tt-lr-replay").dataset.t) > 1200, null, { timeout: 20000 });
      chk(await pK.evaluate(() => document.getElementById("tt-lr-replay-play").textContent.trim() === "Pause" && document.getElementById("tt-lr-replay").dataset.state === "playing"), "Play becomes Pause while it runs");
      await shot(pK, "replay-playing");
      const mid = await rv(pK, () => ({ rows: [...document.querySelectorAll("#tt-lr-replay-race-places .place-list__row")].map((r) => r.getAttribute("aria-label")), time: document.getElementById("tt-lr-replay-time").textContent, bar: document.getElementById("tt-lr-replay-bar").getAttribute("aria-valuetext") }));
      chk(mid.rows.length === 2 && mid.rows.every((r) => /^\d(st|nd|rd|th), .+, ([\d.]+ wpm|no speed yet)$/.test(r)) && /^0:0[1-9]\.\d \/ \d:\d\d\.\d{3}$/.test(mid.time) && /^\d+ seconds? of \d+$/.test(mid.bar), "while it runs the place list has a row for each racer and the time and the bar's words move", JSON.stringify(mid));
      await pK.click("#tt-lr-replay-play");
      const p1 = await T(pK);
      await sleep(800);
      const p2 = await T(pK);
      chk(p1 === p2 && p1 > 1000 && await pK.evaluate(() => document.getElementById("tt-lr-replay-play").textContent.trim() === "Play" && document.getElementById("tt-lr-replay").dataset.state === "paused"), "Pause holds the clock where it was", JSON.stringify([p1, p2]));
      /* The bar. */
      await pK.evaluate(() => { const b = document.getElementById("tt-lr-replay-bar"); b.value = "0"; b.dispatchEvent(new Event("input", { bubbles: true })); });
      chk(await pK.evaluate(() => document.getElementById("tt-lr-replay-time").textContent.startsWith("0:00.000 / ") && /^0 seconds of \d+$/.test(document.getElementById("tt-lr-replay-bar").getAttribute("aria-valuetext"))), "moving the bar to the start reads 0:00.000");
      await pK.evaluate(() => { const b = document.getElementById("tt-lr-replay-bar"); b.value = String(Math.round(Number(b.max) / 2)); b.dispatchEvent(new Event("input", { bubbles: true })); });
      const half = await rv(pK, () => ({ v: Number(document.getElementById("tt-lr-replay-bar").value), max: Number(document.getElementById("tt-lr-replay-bar").max), text: document.getElementById("tt-lr-replay-bar").getAttribute("aria-valuetext"), time: document.getElementById("tt-lr-replay-time").textContent }));
      const secs = Math.floor(half.v / 1000), all = Math.ceil(half.max / 1000);
      chk(half.text === `${secs} ${secs === 1 ? "second" : "seconds"} of ${all}` && half.time === `0:${(half.v / 1000).toFixed(3).padStart(6, "0")} / 0:${(half.max / 1000).toFixed(3).padStart(6, "0")}`, "halfway the bar says it in words and the time says it in figures", JSON.stringify(half));
      /* Space and the arrow keys. */
      await pK.evaluate(() => { const b = document.getElementById("tt-lr-replay-bar"); b.value = "0"; b.dispatchEvent(new Event("input", { bubbles: true })); });
      await pK.focus("#tt-lr-replay-bar");
      await pK.keyboard.press("Space");
      chk(await pK.evaluate(() => document.getElementById("tt-lr-replay").dataset.state === "playing"), "Space plays");
      await pK.keyboard.press("Space");
      chk(await pK.evaluate(() => document.getElementById("tt-lr-replay").dataset.state === "paused"), "and pauses");
      await pK.evaluate(() => { const b = document.getElementById("tt-lr-replay-bar"); b.value = "0"; b.dispatchEvent(new Event("input", { bubbles: true })); });
      await pK.keyboard.press("ArrowRight");
      const k1 = await T(pK);
      await pK.keyboard.press("ArrowRight");
      const k2 = await T(pK);
      await pK.keyboard.press("ArrowLeft");
      const k3 = await T(pK);
      chk(k1 === 5000 && k2 === Math.min(10000, half.max) && k3 === Math.max(0, k2 - 5000), "the right and left arrow keys step five seconds", JSON.stringify([k1, k2, k3]));
      chk(await pK.evaluate(() => document.getElementById("tt-lr-replay-time").textContent.startsWith("0:0")), "and the time follows");
      /* Speed, then play to the end. */
      await pK.click("#tt-lr-replay-speed");
      await pK.click('#tt-lr-replay-controls .pop-menu [data-value="2"]');
      chk(await pK.evaluate(() => document.getElementById("tt-lr-replay").dataset.rate === "2" && document.getElementById("tt-lr-replay-speed").getAttribute("aria-label") === "Speed: 2x"), "the speed button sets 2x");
      await pK.evaluate(() => { const b = document.getElementById("tt-lr-replay-bar"); b.value = "0"; b.dispatchEvent(new Event("input", { bubbles: true })); });
      await pK.evaluate(() => { window.__said = []; });
      await pK.click("#tt-lr-replay-play");
      await sleep(1500);
      const running = await places(pK, "#tt-lr-replay-race-places");
      chk(running.length === 2, "the list is there while the race runs, with a row for each racer", JSON.stringify(running));
      await pK.waitForFunction(() => document.getElementById("tt-lr-replay").dataset.state === "ended", null, { timeout: 90000 });
      await pK.waitForFunction(() => (window.__said || []).some((x) => /^The replay is over\./.test(x)), null, { timeout: 10000 }).catch(() => {});
      const endList = await places(pK, "#tt-lr-replay-race-places");
      chk(JSON.stringify(endList.map((x) => [x.name, x.wpm])) === JSON.stringify(want.map((x) => [x.name, x.wpm])), "played to its end at 2x, the last place list is the result's, in order and in figures", JSON.stringify([endList, want]));
      const endAt = await rv(pK, () => ({
        time: document.getElementById("tt-lr-replay-time").textContent, bar: document.getElementById("tt-lr-replay-bar").getAttribute("aria-valuetext"),
        cursors: [...document.querySelectorAll("#tt-lr-replay .live-watch__cursor")].map((c) => c.style.transform), said: window.__said.slice(),
      }));
      const [tn, td] = endAt.time.split(" / ");
      const endBar = /^(\d+) seconds? of (\d+)$/.exec(endAt.bar);
      chk(tn === td && !!endBar && endBar[1] === endBar[2], "at the end the time and the bar read the whole race", JSON.stringify(endAt));
      chk(endAt.cursors.length === 2 && endAt.cursors.every((c) => c && c === endAt.cursors[0]), "both cursors stand at the end of the text", JSON.stringify(endAt.cursors));
      chk(endAt.said.filter((x) => /is in the lead\.$/.test(x)).length <= 2 && endAt.said.some((x) => /^The replay is over\. .+ finished 1st: [\d.]+ wpm\.$/.test(x)), "the live region said the lead at most once in ten seconds, and says when the replay is over", JSON.stringify(endAt.said));
      /* Play again from the end starts over. */
      await pK.click("#tt-lr-replay-play");
      await pK.waitForFunction(() => Number(document.getElementById("tt-lr-replay").dataset.t) < 4000 && document.getElementById("tt-lr-replay").dataset.state === "playing", null, { timeout: 10000 });
      chk(true, "Play at the end plays it again from the start");
      await pK.click("#tt-lr-replay-play");
      chk((await fits(pK, "#tt-lr-replay-race-places")).length === 0 && (await fits(pK, "#tt-lr-replay-controls")).length === 0, "the finished replay fits at 390 px", (await fits(pK, "#tt-lr-replay-race-places")).join(", "));
      /* Closing it. */
      await pK.click("#tt-lr-replay-open");
      await pK.waitForFunction(() => !document.getElementById("tt-lr-replay"), null, { timeout: 5000 }).catch(() => {});
      chk(await pK.evaluate(() => document.getElementById("tt-lr-list").checkVisibility() && document.getElementById("tt-lr-replay-open").textContent.trim() === "Replay"), "closed, the result stands as it was, and the button reads Replay again");
      chk(await pK.evaluate(() => !document.getElementById("tt-lr-replay") && document.getElementById("tt-lr-replay-open") && !document.getElementById("tt-lr-replay-open").hidden && document.activeElement.id === "tt-lr-replay-open"), "Close replay puts it away and keeps focus on the button");

      /* Reduced motion: B's context asks for it, and the cursors step. */
      await pB.click("#tt-lr-replay-open");
      await pB.waitForFunction(() => document.querySelectorAll("#tt-lr-replay .live-watch__cursor").length === 2 && document.getElementById("tt-lr-replay").dataset.state === "paused", null, { timeout: 30000 });
      const glide = async (p) => p.evaluate(() => getComputedStyle(document.querySelector("#tt-lr-replay .live-watch__cursor")).transitionDuration);
      await pB.evaluate(() => { const b = document.getElementById("tt-lr-replay-bar"); b.value = String(Math.round(Number(b.max) / 2)); b.dispatchEvent(new Event("input", { bubbles: true })); });
      const stepped = await pB.evaluate(() => [...document.querySelectorAll("#tt-lr-replay .live-watch__cursor")].map((c) => { const m = /translate\(([-\d.]+)px, ([-\d.]+)px\)/.exec(c.style.transform); return m ? [Number(m[1]), Number(m[2])] : null; }));
      chk(parseFloat(await glide(pB)) < 0.001 && stepped.every((m) => m && Number.isInteger(m[0]) && Number.isInteger(m[1])), "with reduced motion the cursors do not glide: no transition, and they sit on whole letters", JSON.stringify([await glide(pB), stepped]));
      await pK.click("#tt-lr-replay-open");
      await pK.waitForFunction(() => document.querySelectorAll("#tt-lr-replay .live-watch__cursor").length === 2, null, { timeout: 30000 });
      chk(parseFloat(await glide(pK)) > 0.05, "and without it they glide a little between keys", await glide(pK));
      /* Make a video (release 484): drawn here from the replay, nothing sent. */
      console.log("  A race as a video (release 484)");
      await pK.waitForFunction(() => { const b = document.getElementById("tt-lr-replay-video"); return !!b && b.dataset.video !== "loading"; }, null, { timeout: 20000 });
      /* December 17, 2026: the video's choices stay folded behind one Make a
         video button, beside Race this, until it is pressed. */
      const folded = await pK.evaluate(() => {
        const box = document.getElementById("tt-lr-replay-video"), op = document.getElementById("tt-lr-replay-video-open");
        return { boxHidden: box.hidden, state: box.dataset.video, second: !!op };
      });
      if (folded.state !== "unavailable") {
        chk(folded.boxHidden && !folded.second, "the video's choices are folded, and the replay adds no button of its own for them", JSON.stringify(folded));
        await pK.click("#tt-lr-more");
        await pK.waitForSelector("#tt-lr-more-sheet[open]", { timeout: 10000 });
        await pK.click("#tt-lr-video");
        await pK.waitForFunction(() => !document.getElementById("tt-lr-replay-video").hidden, null, { timeout: 5000 });
      }
      const v0 = await pK.evaluate(() => {
        const box = document.getElementById("tt-lr-replay-video"), mk = document.getElementById("tt-lr-replay-video-make");
        return {
          state: box.dataset.video, hidden: box.hidden, group: box.getAttribute("role") + ":" + box.getAttribute("aria-label"),
          make: mk ? mk.textContent.trim() : "", icon: !!(mk && mk.querySelector("svg.icon--video")), makeHidden: mk ? mk.hidden : null,
          sizes: [...document.querySelectorAll("#tt-lr-replay-video-sizes .seg__opt")].map((b) => b.textContent + ":" + b.getAttribute("aria-pressed")),
          note: document.getElementById("tt-lr-replay-video-note").textContent,
        };
      });
      chk(!v0.hidden && v0.group === "group:Video of the race" && v0.make === "Record the video" && v0.icon, "Make a video, in More, opens the video's choices and Record the video, with the share sheet's icon, in a group with a name", JSON.stringify(v0));
      if (v0.state === "unavailable") {
        chk(/^This browser cannot record video\. The link still works\.$/.test(v0.note) && v0.makeHidden === true, "this browser cannot record, so the page gives the run's sentence for a race, where the button would be", v0.note);
      } else {
        chk(v0.sizes.length === 3 && v0.sizes.map((x) => x.split(":")[0]).join() === "Wide,Square,Story" && v0.sizes.filter((x) => x.endsWith(":true")).length === 1, "it offers Wide, Square and Story, and one is chosen", JSON.stringify(v0.sizes));
        await pK.evaluate(() => { window.__vs = []; const st = document.getElementById("tt-lr-replay-video-status"); window.__vobs = new MutationObserver(() => window.__vs.push(st.textContent)); window.__vobs.observe(st, { childList: true, characterData: true, subtree: true }); });
        /* Cancel works, and focus comes back. */
        await pK.click("#tt-lr-replay-video-make");
        await pK.waitForFunction(() => document.getElementById("tt-lr-replay-video").dataset.video === "making", null, { timeout: 15000 });
        const mkg = await pK.evaluate(() => ({ cancel: !document.getElementById("tt-lr-replay-video-cancel").hidden, prog: !document.getElementById("tt-lr-replay-video-progress").hidden, focus: document.activeElement.id, disabled: document.getElementById("tt-lr-replay-video-make").disabled, status: document.getElementById("tt-lr-replay-video-status").textContent }));
        chk(mkg.cancel && mkg.prog && mkg.disabled && mkg.focus === "tt-lr-replay-video-cancel" && /^Making the video\./.test(mkg.status), "while it is made there is a progress bar and Cancel, and focus is on Cancel", JSON.stringify(mkg));
        await pK.click("#tt-lr-replay-video-cancel");
        await pK.waitForFunction(() => document.getElementById("tt-lr-replay-video").dataset.video === "ready", null, { timeout: 15000 });
        const canc = await pK.evaluate(() => ({ focus: document.activeElement.id, status: document.getElementById("tt-lr-replay-video-status").textContent, clip: document.getElementById("tt-lr-replay-video-clip").hidden, cancel: document.getElementById("tt-lr-replay-video-cancel").hidden }));
        chk(canc.focus === "tt-lr-replay-video-make" && canc.status === "The video was cancelled." && canc.clip && canc.cancel, "Cancel stops it, says so, keeps nothing, and returns focus to Make a video", JSON.stringify(canc));
        /* A real recording, in Story. */
        await pK.click('#tt-lr-replay-video-sizes [data-size="story"]');
        chk(await pK.evaluate(() => document.querySelector('#tt-lr-replay-video-sizes [data-size="story"]').getAttribute("aria-pressed") === "true" && localStorage.getItem("tt:share-size") === "story"), "choosing Story is remembered with the share sheet's choice");
        const sentBefore = await pK.evaluate(() => performance.getEntriesByType("resource").filter((r) => !r.name.startsWith(location.origin) && !/^(blob|data):/.test(r.name)).length);
        await pK.click("#tt-lr-replay-video-make");
        await pK.waitForFunction(() => document.getElementById("tt-lr-replay-video").dataset.video === "made", null, { timeout: 90000 });
        const made = await pK.evaluate(async () => {
          const clip = document.getElementById("tt-lr-replay-video-clip");
          if (clip.readyState < 1) await new Promise((r) => { clip.addEventListener("loadedmetadata", r, { once: true }); setTimeout(r, 8000); });
          return { src: clip.src.slice(0, 5), w: clip.videoWidth, h: clip.videoHeight, hidden: clip.hidden, focus: document.activeElement.id, status: document.getElementById("tt-lr-replay-video-status").textContent, said: window.__vs.slice() };
        });
        chk(made.src === "blob:" && !made.hidden && made.w === 720 && made.h === 1280 && made.focus === "tt-lr-replay-video-save" && made.status === "The video is ready.", "the video is made as a file in this page, in the chosen size, and focus goes to Save the video", JSON.stringify({ ...made, said: undefined }));
        chk(made.said.length <= 8 && made.said.every((x, i, a) => i === 0 || x !== a[i - 1]) && /^Making the video: \d+ percent\.$/.test(made.said.find((x) => /percent/.test(x)) || "Making the video: 0 percent."), "progress is said at the start, at most each quarter, and at the end, and never on every frame", JSON.stringify(made.said));
        const sentAfter = await pK.evaluate(() => performance.getEntriesByType("resource").filter((r) => !r.name.startsWith(location.origin) && !/^(blob|data):/.test(r.name)).length);
        chk(sentAfter === sentBefore, "no request left the site while it was made", `${sentBefore} -> ${sentAfter}`);
        const [dl] = await Promise.all([pK.waitForEvent("download", { timeout: 15000 }).catch(() => null), pK.click("#tt-lr-replay-video-save")]);
        const bytes = dl ? readFileSync(await dl.path()) : null;
        const isMp4 = !!bytes && bytes.toString("latin1", 4, 8) === "ftyp";
        const isWebm = !!bytes && bytes[0] === 0x1a && bytes[1] === 0x45 && bytes[2] === 0xdf && bytes[3] === 0xa3;
        chk(!!dl && /^guerillatype-race\.(mp4|webm)$/.test(dl.suggestedFilename()) && bytes.length > 10000 && (isMp4 || isWebm), "Save the video downloads a real video file of a sensible size", dl ? `${dl.suggestedFilename()}, ${bytes.length} bytes` : "no download");
        chk((await fits(pK, "#tt-lr-replay-video")).length === 0, "the video panel fits at 390 px, with the finished clip in it", (await fits(pK, "#tt-lr-replay-video")).join(", "));
        /* The same words for the sharer's own row: changing the name puts the old video away. */
        chk(await pK.evaluate(() => { const row = document.getElementById("tt-lr-replay-video-unnamed-row"); return !row.hidden && row.textContent.trim() === "Share without my name"; }), "a racer is offered Share without my name beside the video");
        await pK.evaluate(() => document.getElementById("tt-lr-replay-video-unnamed").click());
        chk(await pK.evaluate(() => document.getElementById("tt-lr-replay-video").dataset.video === "ready" && document.getElementById("tt-lr-replay-video-clip").hidden && localStorage.getItem("tt:share-unnamed") !== null), "turning it on puts the old video away, so the next one is made with the new choice");
        await pK.evaluate(() => document.getElementById("tt-lr-replay-video-unnamed").click());
        await pK.evaluate(() => { window.__vobs.disconnect(); });
      }
      await pK.click("#tt-lr-replay-open");
      await pB.click("#tt-lr-replay-open");

      /* The link opens on the replay: signed out, with the room still there. */
      const ctxR = await newCtx();
      const pR = await ctxR.newPage();
      watchErrors("R", pR);
      await pR.goto(`${BASE}/practice/?live=${w2.code}&replay=1`, { waitUntil: "load" });
      await pR.waitForSelector("#tt-lr-chart", { timeout: 40000 });
      await pR.click("#tt-lr-more");
      await pR.waitForSelector("#tt-lr-more-sheet[open]", { timeout: 10000 });
      const lnk = await pR.evaluate(() => ({ title: document.getElementById("tt-lr-title").textContent, duel: (document.getElementById("tt-lr-duel") || { getAttribute: () => "" }).getAttribute("href"), rows: [...document.querySelectorAll("#tt-lr-list .place-list__row")].map((r) => r.getAttribute("aria-label")), buttons: [...document.querySelectorAll("#tt-lr-actions > *")].filter((x) => x.checkVisibility()).map((x) => x.textContent.trim() || x.getAttribute("aria-label")), heads: document.querySelectorAll("#tt-lr h2").length, stage: document.getElementById("tt-stage").hidden, kept: sessionStorage.length }));
      chk(/^\S+ won\.$/.test(lnk.title) && lnk.heads === 1 && lnk.rows.length === 2 && lnk.rows.every((r) => /, [\d.]+ seconds, started \d+\.\d seconds after Go$/.test(r)) && lnk.duel === `/d/${w2.code}` && JSON.stringify(lnk.buttons) === JSON.stringify(["Replay", "More"]) && lnk.stage && lnk.kept === 0, "the race's link with &replay=1 opens on the same results page, who won and each exact time, with the recorded duel in More, for a visitor with no account, who is given no codename", JSON.stringify(lnk));
      await pR.keyboard.press("Escape");
      await pR.click("#tt-lr-replay-open");
      await pR.waitForFunction(() => document.querySelectorAll("#tt-lr-replay .live-watch__cursor").length === 2 && document.getElementById("tt-lr-replay").dataset.state === "paused", null, { timeout: 30000 });
      await pR.keyboard.press("Space");
      await pR.waitForFunction(() => document.getElementById("tt-lr-replay").dataset.state === "playing", null, { timeout: 5000 });
      chk(true, "and Space plays it from anywhere on the page");
      chk((await fits(pR, "#tt-lr")).length === 0, "and it fits at 390 px", (await fits(pR, "#tt-lr")).join(", "));
      await ctxR.close();

      /* A race whose room is gone: the same race, under a code that has a duel and no room. */
      const gone = (await apiCall(pK, "POST", "/duels/open", { board: "words-10" })).body;
      const sql = (q) => wr(["d1", "execute", "guerillatype", "--local", "--persist-to", stateDir, "--command", q]);
      const q1 = sql(`INSERT INTO live_races (id, code, round, kind, board, seed, maker_id, started_at, ended_at, open_watch) SELECT '${gone.code}.1', '${gone.code}', round, kind, board, seed, maker_id, started_at, ended_at, open_watch FROM live_races WHERE id = '${w2.code}.1'`);
      const q2 = sql(`INSERT INTO live_race_runs (race_id, user_id, guest_id, handle, place, wpm, acc, ms, log) SELECT '${gone.code}.1', user_id, guest_id, handle, place, wpm, acc, ms, log FROM live_race_runs WHERE race_id = '${w2.code}.1'`);
      if (q1.status !== 0 || q2.status !== 0) {
        console.log("  SKIP  the race with no room could not be made in the local database: " + ((q1.stderr || "") + (q2.stderr || "")).slice(0, 200));
      } else {
        const ctxD = await newCtx();
        const pD = await ctxD.newPage();
        watchErrors("D", pD);
        await pD.goto(`${BASE}/practice/?live=${gone.code}`, { waitUntil: "load" });
        await pD.waitForSelector("#tt-lr:not([hidden]) #tt-lr-replay-open", { timeout: 40000 });
        const door = await pD.evaluate(() => ({ title: document.getElementById("tt-lr-title").textContent, buttons: [...document.querySelectorAll("#tt-lr .ranked-panel__actions .btn")].map((x) => x.textContent.trim()), rec: document.getElementById("tt-lr-recorded").getAttribute("href") }));
        chk(door.title === "This race is over" && door.buttons.join("|") === "See the race|Open the duel" && door.rec === `/d/${gone.code}`, "a race whose room is gone offers the race and the recorded duel together", JSON.stringify(door));
        await pD.click("#tt-lr-replay-open");
        await pD.waitForSelector("#tt-lr-chart", { timeout: 40000 });
        await pD.click("#tt-lr-replay-open");
        await pD.waitForFunction(() => document.querySelectorAll("#tt-lr-replay .live-watch__cursor").length === 2, null, { timeout: 40000 });
        chk((await fits(pD, "#tt-lr")).length === 0, "which opens the replay, and fits at 390 px", (await fits(pD, "#tt-lr")).join(", "));
        /* The owner, December 20, 2026 (a phone): on the race's own link the
           text was squeezed to a word a line. It takes the page's width. */
        const wide = () => pD.evaluate(() => { const r = document.getElementById("tt-lr-replay").getBoundingClientRect(), t = document.getElementById("tt-lr-replay-race-text").getBoundingClientRect(), m = document.querySelector("main").getBoundingClientRect(); return { rootW: Math.round(r.width), textW: Math.round(t.width), mainW: Math.round(m.width), left: getComputedStyle(document.getElementById("tt-lr-replay-race-text")).textAlign }; });
        const w390 = await wide();
        await pD.setViewportSize({ width: 1440, height: 900 });
        await pD.waitForTimeout(300);
        const w1440 = await wide();
        if (process.env.SHOT_DIR) await pD.screenshot({ path: process.env.SHOT_DIR + "/replay-link-1440.png", fullPage: true });
        await pD.setViewportSize({ width: 390, height: 844 });
        await pD.waitForTimeout(300);
        if (process.env.SHOT_DIR) await pD.screenshot({ path: process.env.SHOT_DIR + "/replay-link-390.png", fullPage: true });
        chk(w390.rootW >= w390.mainW - 72 && w390.textW >= w390.rootW - 2 && w1440.rootW >= 480 && w1440.textW >= w1440.rootW - 2 && w390.left === "left", "on the race's own link the replay's text takes the page's full width, at 390 px and on a computer, set from the left", JSON.stringify({ w390, w1440 }));
        await ctxD.close();
        await openDOn(pB, gone.code);
        await pB.waitForSelector("#od-replay:not([hidden])", { timeout: 20000 });
        const dpage = await pB.evaluate(() => ({ replay: document.getElementById("od-replay").getAttribute("href"), title: document.getElementById("od-title").textContent, type: document.getElementById("od-type").hidden ? "" : document.getElementById("od-type").getAttribute("href") }));
        chk(dpage.replay === `/practice/?live=${gone.code}&replay=1` && (dpage.type === "" || dpage.type === `/practice/?open=${gone.code}`), "/d/<code> offers Watch the replay for a finished race, and the recorded duel where it can still be taken", JSON.stringify(dpage));
        chk((await fits(pB, "#od-card")).length === 0, "and fits at 390 px", (await fits(pB, "#od-card")).join(", "));
      }
      /* The switch in Settings. */
      await pK.goto(BASE + "/settings/", { waitUntil: "load" });
      await pK.waitForFunction(() => { const e = document.getElementById("privacy-live-replay"); return !!e && !e.disabled; }, null, { timeout: 20000 });
      chk(await pK.evaluate(() => document.getElementById("privacy-live-replay").checked) && (await apiCall(pK, "GET", "/live/replay-switch")).body.on === true, "Let others replay my races is on from the start");
      await pK.evaluate(() => document.getElementById("privacy-live-replay").click());
      await pK.waitForFunction(async (api) => (await (await fetch(api + "/live/replay-switch", { credentials: "include" })).json()).on === false, API, { timeout: 15000 });
      chk(true, "turned off in Settings, the service keeps it off");
      await pK.evaluate(() => document.getElementById("privacy-live-replay").click());
      await pK.waitForFunction(async (api) => (await (await fetch(api + "/live/replay-switch", { credentials: "include" })).json()).on === true, API, { timeout: 15000 });
      chk(true, "and on again");
    }
    await ctxK.close();

    console.log("  The day's limit for a signed-out browser");
    const made3 = (await apiCall(pB, "POST", "/duels/open", { board: "words-10" })).body;
    await apiCall(pB, "POST", "/live/race", { code: made3.code, kind: "duel", seats: 2 });
    const ctxL = await newCtx();
    const pL = await ctxL.newPage();
    watchErrors("L", pL);
    await pL.goto(`${BASE}/practice/`, { waitUntil: "load" });
    let limited = null;
    for (let i = 0; i < 45 && !limited; i++) {
      const r = await apiCall(pL, "POST", "/live/guest", { code: made3.code });
      if (r.status === 429) limited = r;
    }
    chk(!!limited && limited.body.error === "daily_limit" && /^You can join \d+ live races a day without signing in\. Try again tomorrow, or sign in\.$/.test(limited.body.message), "past the day's joins the service answers in one plain sentence", JSON.stringify(limited));
    await pL.goto(`${BASE}/practice/?live=${made3.code}`, { waitUntil: "load" });
    await pL.waitForSelector("#tt-lr:not([hidden]) #tt-lr-signin", { timeout: 25000 });
    const lim = await pL.evaluate(() => ({ title: document.getElementById("tt-lr-title").textContent, body: document.getElementById("tt-lr-note-line").textContent, sign: document.getElementById("tt-lr-signin").getAttribute("href"), other: document.getElementById("tt-lr-recorded").textContent }));
    chk(lim.title === "No more live races today" && /Try again tomorrow, or sign in\.$/.test(lim.body) && lim.sign === "/you/account/" && lim.other === "Take a test", "the page says so, and what to do next", JSON.stringify(lim));
    chk((await fits(pL, "#tt-lr")).length === 0, "and fits at 390 px", (await fits(pL, "#tt-lr")).join(", "));
    await ctxL.close();
    await ctxG.close();

    console.log("  A group race (L4): the sheet makes the room");
    const ctxM = await newCtx({ viewport: { width: 1280, height: 800 } });
    const pM = await ctxM.newPage();
    watchErrors("M", pM);
    const runsM = [];
    pM.on("response", async (r) => { if (/\/live\/race\/[^/]+\/run$/.test(r.url()) && r.request().method() === "POST") { try { runsM.push(await r.json()); } catch {} } });
    const mk = await signIn(pM, "live-m@example.com");
    for (const [p, who] of [[pM, a], [pM, b], [pA, mk], [pB, mk]]) await apiCall(p, "POST", `/friends/${who.handle}`);
    await pM.goto(BASE + "/practice/?mode=words&words=10", { waitUntil: "load" });
    await pM.waitForSelector("#tt-text .tt-char", { timeout: 20000 });
    await typeIt(pM, 70, 250);
    await pM.waitForSelector("#tt-results:not([hidden]):not([data-guard])", { timeout: 20000 });
    await pM.click("#tt-duel");
    await pM.waitForSelector("#duel-sheet[open]", { timeout: 10000 });
    await pM.waitForSelector(`#duel-sheet [data-handle="${a.handle}"]`, { timeout: 10000 });
    await pM.waitForSelector("#duel-several", { state: "visible", timeout: 10000 });
    await pM.click("#duel-several");
    const sev0 = await pM.evaluate(() => ({ go: document.getElementById("duel-group-go").disabled, label: document.querySelector("#duel-several .glist__label").textContent, pressed: document.getElementById("duel-several").getAttribute("aria-pressed") }));
    chk(sev0.go && sev0.pressed === "true" && sev0.label === "Choose one friend instead", "Race several friends turns the rows into a choice, and Make the race waits for two", JSON.stringify(sev0));
    await pM.click(`#duel-sheet [data-handle="${a.handle}"]`);
    chk(await pM.evaluate(() => document.getElementById("duel-group-go").disabled), "one friend chosen is not enough");
    await pM.click(`#duel-sheet [data-handle="${b.handle}"]`);
    chk(await pM.evaluate(() => !document.getElementById("duel-group-go").disabled), "two friends chosen make it ready");
    await Promise.all([pM.waitForURL(/\/practice\/\?live=/, { timeout: 25000 }), pM.click("#duel-group-go")]);
    const gcode = new URL(pM.url()).searchParams.get("live");
    chk(/^[A-Z0-9]{4}-[A-Z0-9]{4}$/.test(gcode || ""), "Make the race lands on the lobby of a new room", pM.url());
    const facts = await apiCall(pM, "GET", `/live/race/${gcode}`);
    chk(facts.body && facts.body.kind === "group" && facts.body.cap === 8, "the room is a group room of eight seats", JSON.stringify(facts));
    await pM.waitForSelector("#tt-lr-leave", { timeout: 20000 });
    chk(await pM.evaluate(() => (document.getElementById("tt-lr-start-line") || {}).textContent === "The race starts when a second racer sits." && !document.getElementById("tt-lr-start") && !document.getElementById("tt-lr-hold")), "alone in a group, the maker reads that the race starts when a second racer sits, with no Start and no Hold yet");
    await pA.goto(BASE + "/you/inbox/", { waitUntil: "load" });
    await pA.waitForSelector('#inbox-list [data-kind="live_duel"]', { timeout: 20000 });
    chk((await pA.$eval('#inbox-list [data-kind="live_duel"] .inbox__line', (e) => e.textContent)) === `${mk.handle} asks you to race now.`, "each friend chosen is told, in the same sentence a duel's is", "");

    console.log("  The lobby: three seats, Start and Hold for the maker alone");
    const ctxH = await newCtx();
    const pH = await ctxH.newPage();
    watchErrors("H", pH);
    const runsH = [];
    pH.on("response", async (r) => { if (/\/live\/race\/[^/]+\/run$/.test(r.url()) && r.request().method() === "POST") { try { runsH.push(await r.json()); } catch {} } });
    /* The third is signed in: the day's joins for a signed-out browser on this
       address were spent by the section above. Signed in before anyone sits,
       since the room starts ten seconds after the latest arrival. */
    await signIn(pH, "live-h@example.com");
    await pB.goto(`${BASE}/practice/?live=${gcode}`, { waitUntil: "load" });
    await pB.waitForSelector("#tt-lr-leave", { timeout: 25000 });
    await pH.goto(`${BASE}/practice/?live=${gcode}`, { waitUntil: "load" });
    await pH.waitForSelector("#tt-lr-leave", { timeout: 25000 });
    const trio = [pM, pB, pH];
    for (const p of trio) await p.waitForFunction(() => document.querySelectorAll("#tt-lr-seats > li:not([data-empty])").length === 3 && /starts in \d+ second/.test((document.getElementById("tt-lr-start-line") || {}).textContent || ""), null, { timeout: 8000 }).catch(() => {});
    const readLobbies = () => Promise.all(trio.map((p) => p.evaluate(() => ({
      seats: [...document.querySelectorAll("#tt-lr-seats > li:not([data-empty])")].map((x) => x.textContent.replace(/\s+/g, " ").trim()),
      start: document.getElementById("tt-lr-start") ? { disabled: document.getElementById("tt-lr-start").disabled, primary: document.getElementById("tt-lr-start").classList.contains("btn--primary") } : null,
      hold: !!document.getElementById("tt-lr-hold"), ready: !!document.getElementById("tt-lr-ready"),
      line: (document.getElementById("tt-lr-start-line") || {}).textContent || "",
    }))));
    const lobbies = await readLobbies();
    await pM.click("#tt-lr-hold");
    chk(lobbies.every((l) => l.seats.length === 3 && !l.ready && l.seats.some((x) => x.includes(mk.handle)) && l.seats.some((x) => x.includes(b.handle))), "all three are listed in every lobby, and none has a Ready button", JSON.stringify(lobbies));
    chk(lobbies.every((l) => /^The race starts in \d+ seconds?\.$/.test(l.line)), "every page shows \"The race starts in N seconds.\"", JSON.stringify(lobbies.map((l) => l.line)));
    chk(lobbies[0].start && !lobbies[0].start.disabled && lobbies[0].start.primary && lobbies[0].hold && lobbies.slice(1).every((l) => !l.start && !l.hold), "Start (filled, and enabled with another racer there) and Hold are the maker's only", JSON.stringify(lobbies));
    for (const p of [pB, pH]) await p.waitForFunction(() => (document.getElementById("tt-lr-start-line") || {}).textContent === "Waiting for the maker to start.", null, { timeout: 8000 }).catch(() => {});
    /* Past the ten seconds, a held room has still not started. */
    await sleep(11000);
    const heldL = await readLobbies();
    chk(heldL.every((l) => l.seats.length === 3) && !heldL[0].line && !heldL[0].hold && heldL[0].start && !heldL[0].start.disabled && heldL.slice(1).every((l) => l.line === "Waiting for the maker to start."), "Hold stops the start: the maker keeps Start with no line, and the others read \"Waiting for the maker to start.\"", JSON.stringify(heldL));
    chk((await Promise.all(trio.map((p) => fits(p, "#tt-lr")))).every((f) => f.length === 0), "every lobby fits, with nothing cut off", (await fits(pH, "#tt-lr")).join(", "));
    await pM.click("#tt-lr-start");
    for (const p of trio) await p.waitForSelector("#tt-stage.is-live-hold:not([hidden])", { timeout: 15000 });
    const said0 = await Promise.all(trio.map((p) => p.waitForFunction(() => window.__said.some((x) => /^The race starts in [45] seconds\.$/.test(x)), null, { timeout: 5000 }).then(() => p.evaluate(() => window.__said.slice()), () => [])));
    chk(said0.every((x) => x.some((y) => /^The race starts in [45] seconds\.$/.test(y))) && said0.every((x) => !x.some((y) => /\bready\b/i.test(y))), "Start after Hold begins the race, and the live region says \"The race starts in 5 seconds.\" and nothing about who is ready", JSON.stringify(said0));
    for (const p of trio) await p.waitForSelector("#tt-stage[data-live-go]", { timeout: 15000 });
    const go3 = await Promise.all(trio.map((p) => p.$eval("#tt-stage", (e) => Number(e.dataset.liveGo))));
    chk(Math.max(...go3) - Math.min(...go3) <= 150, `all three reach Go within 150 ms of each other (${Math.max(...go3) - Math.min(...go3)} ms)`, JSON.stringify(go3));
    chk((await pM.evaluate(() => window.__said)).includes("Go."), "the live region says \"Go.\"");

    console.log("  The race: cursors and the place list");
    const gM = typeIt(pM, 60, 160), gB = typeIt(pB, 120, 260), gH = typeIt(pH, 220, 420);
    await sleep(2500);
    const carets = (p) => p.evaluate(() => {
      const all = [...document.querySelectorAll(".tt-pace-caret")];
      const seen = all.filter((c) => getComputedStyle(c).display !== "none" && c.getAttribute("data-on") === "true");
      return { all: all.length, shown: seen.length, who: seen.every((c) => !!c.querySelector(".tt-pace-caret__who")), size: (seen[0] && seen[0].querySelector(".tt-pace-caret__who") || { getBoundingClientRect: () => ({ width: 0 }) }).getBoundingClientRect().width };
    });
    const c3 = await Promise.all(trio.map(carets));
    chk(c3[0].all === 2 && c3[0].shown === 2 && c3[0].who && Math.round(c3[0].size) === 14, "on a computer both other cursors are drawn, each under its racer's 14 px mark", JSON.stringify(c3[0]));
    chk(c3[1].all === 2 && c3[1].shown === 2, "on a phone, the one between the others sees the one just ahead and the one just behind", JSON.stringify(c3[1]));
    chk(c3[2].all === 2 && c3[2].shown === 1 && c3[2].who, "on a phone, the last sees only the cursor just ahead, not the leader's", JSON.stringify(c3[2]));
    const list3 = await Promise.all(trio.map((p) => p.evaluate(() => {
      const ol = document.querySelector("#tt-lr-places .place-list");
      const cs = getComputedStyle(document.getElementById("tt-lr-places"));
      return { rows: [...document.querySelectorAll("#tt-lr-places .place-list__row")].map((r) => r.getAttribute("aria-label")), you: document.querySelectorAll("#tt-lr-places [data-you]").length, scrolls: !document.getElementById("tt-lr-places").classList.contains("visually-hidden") && (/auto|scroll/.test(cs.overflowY) || (ol && ol.scrollHeight > ol.clientHeight + 1)), quiet: document.getElementById("tt-lr-places").classList.contains("visually-hidden") };
    })));
    chk(list3.every((l) => l.rows.length === 3 && l.you === 1 && !l.scrolls && l.rows.every((r) => /^\d(st|nd|rd|th), .+, [\d.]+ wpm$/.test(r))), "the place list holds three rows, each in words, and never scrolls", JSON.stringify(list3));
    chk(list3.every((l) => l.quiet), "while the race runs the racers' rows are not drawn, only kept for a screen reader (owner, December 16, 2026)", JSON.stringify(list3.map((l) => l.quiet)));
    chk((await fits(pB, "#tt-stage")).length === 0 && (await fits(pH, "#tt-stage")).length === 0, "at 390 px the race fits, with the list's rows whole and nothing cut off", (await fits(pH, "#tt-stage")).join(", "));
    await Promise.all([gM, gB, gH]);

    console.log("  The finish: three from the replay");
    for (const p of trio) await p.waitForSelector("#tt-lr-actions", { timeout: 60000 });
    const fin3 = await Promise.all(trio.map((p) => p.evaluate(() => ({
      list: [...document.querySelectorAll("#tt-lr-list .place-list__row")].map((r) => r.getAttribute("aria-label")),
      you: [...document.querySelectorAll("#tt-lr-list .place-list__row")].findIndex((r) => r.hasAttribute("data-you")),
      yourWpm: (document.querySelector("#tt-lr-list [data-you] .place-list__wpm") || {}).textContent,
      won: document.querySelectorAll("#tt-lr-list [data-won] .place-list__trophy").length,
      verdict: document.getElementById("tt-lr-verdict").textContent,
    }))));
    const unmarked3 = (l) => l.replace(/, (hollow )?(circle|square|triangle|diamond)(?=,)/, "");
    chk(fin3.every((f) => f.list.length === 3 && JSON.stringify(f.list.map(unmarked3)) === JSON.stringify(fin3[0].list.map(unmarked3)) && f.won === 1), "all three pages end on the same list of three, with the trophy on the winner", JSON.stringify(fin3));
    chk(fin3.map((f) => f.you).join() === "0,1,2" && /^1st, /.test(fin3[0].list[0]) && /^3rd, /.test(fin3[0].list[2]), "placed by speed: the maker, then the first friend, then the second", JSON.stringify(fin3.map((f) => f.you)));
    const lastRun = (r) => r[r.length - 1];
    chk(runsM.length === 1 && runsH.length === 1 && Math.abs(parseFloat(fin3[0].yourWpm) - lastRun(runsM).wpm) < 0.6 && Math.abs(parseFloat(fin3[2].yourWpm) - lastRun(runsH).wpm) < 0.6, "each figure is the replay's, the one the service sent back", JSON.stringify([fin3.map((f) => f.yourWpm), runsM, runsH]));
    chk(/^You finished 1st of 3\.$/.test(fin3[0].verdict) && /^You finished 3rd of 3\.$/.test(fin3[2].verdict), "the verdict is \"You finished 3rd of 3.\"", JSON.stringify(fin3.map((f) => f.verdict)));
    chk((await Promise.all([pH, pB].map((p) => fits(p, "#tt-lr-result")))).every((f) => f.length === 0), "the finish fits at 390 px, a codename wrapping rather than cut", (await fits(pH, "#tt-lr-result")).join(", "));
    chk(JSON.stringify((await apiCall(pM, "GET", "/duels/record")).body.rows.filter((r) => r.handle === b.handle)) === "[]", "a group race adds nothing to a duel record");

    console.log("  A group nobody holds starts by itself");
    {
      const made4 = (await apiCall(pM, "POST", "/duels/open", { board: "words-10" })).body;
      chk((await apiCall(pM, "POST", "/live/race", { code: made4.code, kind: "group", seats: 8 })).status === 200, "a room opens for a group that starts by itself");
      for (const p of trio) {
        await p.goto(`${BASE}/practice/?live=${made4.code}`, { waitUntil: "load" });
        await p.waitForSelector("#tt-lr-leave", { timeout: 25000 });
      }
      for (const p of trio) await p.waitForSelector("#tt-stage[data-live-go]", { timeout: 30000 });
      const rows4 = await Promise.all(trio.map((p) => p.evaluate(() => document.querySelectorAll("#tt-lr-places .place-list__row").length)));
      chk(rows4.every((n) => n === 3), "with nothing pressed the race starts, and everyone who was in the lobby races", JSON.stringify(rows4));
      await Promise.all([typeIt(pM, 60, 160), typeIt(pB, 100, 200), typeIt(pH, 140, 260)]);
      const done4 = await Promise.all(trio.map((p) => p.waitForSelector("#tt-lr-actions", { timeout: 60000 }).then(() => true, () => false)));
      /* What each page held true at its finish: no speed in the race's
         list was ever past what a person types, and the time its own row
         shows is never less than its keystrokes' own span, first key to
         last. */
      const held4 = await Promise.all(trio.map((p) => p.evaluate(() => {
        const t = window.__tt, span = t && t.lastKeyTs && t.startTs ? Math.round(t.lastKeyTs - t.startTs) : 0;
        const mine = [...document.querySelectorAll("#tt-lr-result .place-list__row")].find((r) => r.querySelector(".place-list__you"));
        const m = mine && /(\d+):(\d\d)\.(\d{3})/.exec((mine.querySelector(".place-list__time") || {}).textContent || "");
        return { top: window.__topSpeed, span, shown: m ? Number(m[1]) * 60000 + Number(m[2]) * 1000 + Number(m[3]) : null, verdict: (document.getElementById("tt-lr-verdict") || {}).textContent || "" };
      })));
      chk(held4.every((h) => h.top <= 400), "no speed a race's list ever showed was past 400 wpm, in the first instant or at the end", JSON.stringify(held4.map((h) => h.top)));
      chk(held4.every((h) => h.shown === null || h.shown >= h.span - 5), "a finished run's time is never less than its keystrokes' own span", JSON.stringify(held4.map((h) => [h.shown, h.span])));
      chk(done4.every(Boolean), "and all three come to the finish", JSON.stringify(held4.map((h) => h.verdict)) + " " + JSON.stringify(await Promise.all(trio.map((p) => p.evaluate(() => ({ lr: document.getElementById("tt-lr").textContent.slice(0, 120), stage: document.getElementById("tt-stage").hidden, state: document.getElementById("tt-stage").dataset.state, cursor: window.__tt && window.__tt.cursor, bar: (document.getElementById("tt-lr-places") || {}).textContent }))))));
      /* After a group race, Race again by one is said to the others, by
         the button that joins them (the fault of December 26, 2026: their
         results said nothing, and they might leave). */
      if (done4.every(Boolean)) {
        await pM.waitForSelector("#tt-lr-again:not([disabled])", { timeout: 20000 });
        await pM.click("#tt-lr-again");
        const told = await Promise.all([pB, pH].map((p) => p.waitForFunction((h) => (document.getElementById("tt-lr-again-note") || {}).textContent === `${h} wants to race again.`, mk.handle, { timeout: 15000 }).then(() => p.evaluate(() => { const b = document.getElementById("tt-lr-again"); return !!b && b.checkVisibility() && !b.disabled && b.textContent.trim().startsWith("Race again"); }), () => false)));
        chk(told.every(Boolean), "when one presses Race again after a group race, the others' results say who, beside the Race again that joins them", JSON.stringify(told));
      }
    }

    console.log("  A group with one page out of view");
    {
      const made5 = (await apiCall(pM, "POST", "/duels/open", { board: "words-10" })).body;
      chk((await apiCall(pM, "POST", "/live/race", { code: made5.code, kind: "group", seats: 8 })).status === 200, "a room opens for a group with a hidden page");
      for (const p of [pM, pH]) {
        await p.goto(`${BASE}/practice/?live=${made5.code}`, { waitUntil: "load" });
        await p.waitForSelector("#tt-lr-leave", { timeout: 25000 });
      }
      await setHidden(pH, true);
      await pB.goto(`${BASE}/practice/?live=${made5.code}`, { waitUntil: "load" });
      for (const p of [pM, pB]) await p.waitForFunction(() => !!document.querySelector("#tt-lr-seats .live-seat__state[data-away]") && /^The race starts in \d+ seconds?\.$/.test((document.getElementById("tt-lr-start-line") || {}).textContent || ""), null, { timeout: 9000 }).catch(() => {});
      const two = await Promise.all([pM, pB].map((p) => p.evaluate(() => ({ line: (document.getElementById("tt-lr-start-line") || {}).textContent, away: document.querySelectorAll("#tt-lr-seats .live-seat__state[data-away]").length }))));
      chk(two.every((x) => /^The race starts in \d+ seconds?\.$/.test(x.line) && x.away === 1), "with one page hidden, the two in view get \"The race starts in N seconds.\" and read Away on the third", JSON.stringify(two));
      for (const p of [pM, pB]) await p.waitForSelector("#tt-stage[data-live-go]", { timeout: 25000 });
      const out = await pH.evaluate(() => ({ go: document.getElementById("tt-stage").dataset.liveGo || "", bar: !!document.getElementById("tt-lr-bar") && !document.getElementById("tt-lr-bar").hidden }));
      const rows5 = await Promise.all([pM, pB].map((p) => p.evaluate(() => document.querySelectorAll("#tt-lr-places .place-list__row").length)));
      chk(rows5.every((n) => n === 2) && !out.go && !out.bar, "they race, and the hidden one sits the race out", JSON.stringify({ rows5, out }));
      await setHidden(pH, false);
      await Promise.all([typeIt(pM, 60, 160), typeIt(pB, 100, 200)]);
      for (const p of [pM, pB]) await p.waitForSelector("#tt-lr-actions", { timeout: 60000 });
      chk(await pM.evaluate(() => document.querySelectorAll("#tt-lr-list .place-list__row").length) === 2, "and the finish lists the two who raced");
    }
    await ctxH.close();
    await ctxM.close();

    /* Race now (release 540; plans/races-more.md, change 3): one person and
       a recording. A counted run kept from a race above becomes a
       leaderboard entry with its log in the local bucket, as a posted run's
       is; a fresh account presses Race now, sees the recording marked in the
       lobby, races it, and is placed among it at the finish. */
    {
      const sqlj = (q) => { const r = wr(["d1", "execute", "guerillatype", "--local", "--persist-to", stateDir, "--json", "--command", q]); try { return JSON.parse(r.stdout)[0].results; } catch { return null; } };
      /* Race now draws only rated texts (release 584, P5): 50 words is the words
         test the rating rates, and the races above are 10 words, so the kept
         run is a typist's run of 50 words, made here, in a racer's name. */
      const base = (sqlj(`SELECT r.user_id FROM live_race_runs r WHERE r.user_id IS NOT NULL ORDER BY r.race_id LIMIT 1`) || [])[0];
      let row = null;
      if (base) {
        const { rankedText } = await import("../src/assets/js/engine/ranked.js");
        const { encodeLog, toBase64Url } = await import("../src/assets/js/share/codec.js");
        const keys = Array.from(rankedText("words-50", 1)).map((c, k) => [c, k ? 120 : 0]);
        const ms = 120 * (keys.length - 1);
        row = { user_id: base.user_id, wpm: keys.length / 5 / (ms / 60000), acc: 100, ms, log: toBase64Url(encodeLog(keys, { quantum: 1 })), board: "words-50", seed: 1 };
      }
      if (!row) console.log("  SKIP  no kept run to make a recording of");
      else {
        const file = join(stateDir, "rec.bin");
        writeFileSync(file, Buffer.from(String(row.log), "base64url"));
        /* Under the bucket's name and its preview name: the local service
           may read either. */
        const puts = ["guerillatype-sync", "guerillatype-sync-preview"].map((b) => wr(["r2", "object", "put", `${b}/rec/${row.user_id}.bin`, "--file", file, "--local", "--persist-to", stateDir]));
        const put = puts.find((x) => x.status === 0) || puts[0];
        const ins = wr(["d1", "execute", "guerillatype", "--local", "--persist-to", stateDir, "--command",
          `INSERT INTO lb_entries (board, period, user_id, wpm, raw, acc, consistency, ms, at, proof_key, seed) VALUES ('${row.board}', 'gate', '${row.user_id}', ${Number(row.wpm)}, ${Number(row.wpm)}, ${Number(row.acc)}, 80, ${Number(row.ms)}, '${new Date().toISOString()}', 'rec/${row.user_id}.bin', ${Number(row.seed)})`]);
        if (put.status !== 0 || ins.status !== 0) console.log("  SKIP  the recording could not be kept in the local service: " + ((put.stderr || "") + (ins.stderr || "")).slice(0, 200));
        else {
          const ctxN = await newCtx();
          const pN = await ctxN.newPage();
          watchErrors("N", pN);
          await signIn(pN, "race-now@example.com");
          await pN.goto(BASE + "/race/", { waitUntil: "load" });
          await pN.waitForSelector("#race-now:not([disabled])", { timeout: 15000 });
          await pN.click("#race-now");
          await pN.waitForURL(/\/practice\/\?live=/, { timeout: 20000 });
          const code = new URL(pN.url()).searchParams.get("live");
          const recs = await apiCall(pN, "GET", `/live/now/${code}`);
          chk(recs.status === 200 && Array.isArray(recs.body.recs) && recs.body.recs.length === 1 && recs.body.board === row.board && recs.body.seed === Number(row.seed), "Race now chose the kept run's text and serves it as the one recording", JSON.stringify({ status: recs.status, board: recs.body && recs.body.board, seed: recs.body && recs.body.seed, recs: recs.body && Array.isArray(recs.body.recs) ? recs.body.recs.length : null, want: [row.board, row.seed] }));
          /* The quick start (release 978): no list of seats comes and goes
             before the text. */
          const sawSeats = await pN.evaluate(() => new Promise((res) => { let saw = false; const t = setInterval(() => { if (document.querySelector("#tt-lr-seats")) saw = true; const st = document.getElementById("tt-stage"); if (st && !st.hidden && document.querySelectorAll("#tt-text .tt-char").length > 0) { clearInterval(t); res(saw); } }, 30); setTimeout(() => { clearInterval(t); res("no text"); }, 40000); }));
          chk(sawSeats === false && !(await pN.$("#tt-lr-wait")), "Race now goes from the press to the text with no list of seats between, and no Wait longer", String(sawSeats));
          await pN.waitForFunction(() => document.querySelectorAll("#tt-text .tt-char").length > 0 && !document.getElementById("tt-stage").hidden, null, { timeout: 40000 });
          await pN.waitForFunction(() => !!document.querySelector("#tt-lr-places .live-rec"), null, { timeout: 20000 });
          chk(true, "it starts by itself, and the place list marks the recording in the race");
          await pN.waitForFunction(() => !document.getElementById("tt-stage").classList.contains("is-live-hold"), null, { timeout: 20000 });
          await typeIt(pN, 60, 140);
          await pN.waitForFunction(() => !!document.querySelector("#tt-lr-result .place-list__row .live-rec") && /^You (passed|finished)/.test((document.getElementById("tt-lr-verdict") || {}).textContent || ""), null, { timeout: 60000 });
          /* The seats the recording leaves are the site's own, each named a
             pacer (plans/good-company.md, GC1); and with one person in the
             race, nobody has a place. */
          const fin = await pN.evaluate(() => ({ rows: [...document.querySelectorAll("#tt-lr-result .place-list__row")].map((li) => li.getAttribute("aria-label")), verdict: document.getElementById("tt-lr-verdict").textContent, again: (document.getElementById("tt-lr-again") || {}).textContent,
            pacers: [...document.querySelectorAll("#tt-lr-result .place-list__row[data-pacer]")].map((li) => ({ name: (li.querySelector(".place-list__name") || {}).textContent, mark: [...li.querySelectorAll(".live-rec--pacer")].map((m) => m.textContent.trim()).join("|"), sign: li.querySelectorAll(".live-rec--pacer svg").length, rec: li.querySelectorAll(".live-rec:not(.live-rec--pacer)").length })),
            places: [...document.querySelectorAll("#tt-lr-result .place-list__row .place-list__place")].map((p) => p.textContent.trim()), medals: document.querySelectorAll("#tt-lr-result .place-list__place[data-medal]").length }));
          chk(fin.rows.length === 4 && fin.rows.filter((r) => /, recording, /.test(r)).length === 1 && fin.rows.filter((r) => /, pacer, /.test(r)).length === 2 && fin.again === "Race now", "the finish lists you, the recording, marked, and two pacers, and offers Race now", JSON.stringify(fin));
          chk(fin.pacers.length === 2 && fin.pacers.every((p) => /^(Lichen|Moss)$/.test(p.name) && p.mark === "Pacer" && p.sign === 1 && p.rec === 0) && new Set(fin.pacers.map((p) => p.name)).size === 2, "each pacer is Lichen or Moss, with its sign and the word Pacer, and never a recording's mark", JSON.stringify(fin.pacers));
          chk(fin.places.length === 4 && fin.places.every((p) => p === "") && fin.medals === 0 && !fin.rows.some((r) => /^(Tied for )?\d+(st|nd|rd|th), /.test(r)) && /^You (passed [A-Z][a-z]+ at [\d.]+ wpm|finished)\.$/.test(fin.verdict) && !/\b(1st|2nd|3rd|4th|won)\b/.test(fin.verdict), "one person raced, so nobody has a place, nothing is said to be won, and the finish says which pacer was passed or that you finished", JSON.stringify([fin.places, fin.verdict]));
          chk((await fits(pN, "#tt-lr-result")).length === 0, "and fits at 390 px", (await fits(pN, "#tt-lr-result")).join(", "));
          /* The replay of a Race now (the owner's report of December 16,
             2026): as wide as the result, no speed past the check's ceiling
             at 0:00, the recording's seat listed and its cursor drawn, and
             no letter under a cursor's picture. */
          await pN.click("#tt-lr-replay-open");
          await pN.waitForFunction(() => { const r = document.getElementById("tt-lr-replay"); return r && r.dataset.state === "paused" && document.querySelectorAll("#tt-lr-replay .live-watch__cursor").length > 0; }, null, { timeout: 30000 });
          await pN.waitForTimeout(400);
          const rp = await pN.evaluate(() => {
            const rep = document.getElementById("tt-lr-replay"), res = document.getElementById("tt-lr-result");
            const box = (e) => e.getBoundingClientRect();
            const speeds = [...rep.querySelectorAll(".place-list__wpm")].map((w) => w.textContent.trim()).map((t) => (t ? Number(t.replace(/[^\d.]/g, "")) : 0));
            const chars = [...rep.querySelectorAll(".live-watch__ch")].filter((c) => c.textContent.trim()).map(box);
            let covered = null;
            for (const p of rep.querySelectorAll(".live-watch__cursor .tt-pace-caret__who")) {
              const a = box(p);
              const hit = chars.find((c) => a.left < c.right - 1 && a.right > c.left + 1 && a.top < c.bottom - 1 && a.bottom > c.top + 1);
              if (hit) { covered = { pic: [a.left, a.top, a.right, a.bottom].map(Math.round), letter: [hit.left, hit.top, hit.right, hit.bottom].map(Math.round), pos: getComputedStyle(p).position }; break; }
            }
            return { w: Math.round(box(rep).width), rw: Math.round(box(res).width), speeds, recs: rep.querySelectorAll(".place-list__row .live-rec").length, cursors: Number(rep.dataset.cursors || 0), racers: Number(rep.dataset.racers || 0), covered };
          });
          chk(Math.abs(rp.w - rp.rw) <= 2 * 16 + 2, "the replay is as wide as the result above it", JSON.stringify(rp));
          chk(rp.speeds.every((v) => v <= 285), "at 0:00 no speed is past the check's ceiling", JSON.stringify(rp.speeds));
          chk(rp.recs >= 1 && rp.cursors >= 2 && rp.racers >= 2, "the recording's seat is in the replay, marked, with its own cursor", JSON.stringify(rp));
          chk(!rp.covered, "no letter sits under a cursor's picture at rest", JSON.stringify(rp));
          const at = () => pN.evaluate(() => [...document.querySelectorAll("#tt-lr-replay .live-watch__cursor")].map((c) => c.style.transform));
          const before = await at();
          await pN.click("#tt-lr-replay-play");
          await pN.waitForTimeout(2500);
          const after = await at();
          chk(before.length >= 2 && before.every((x, k) => x !== after[k]), "every seat's cursor moves as the replay plays, the recording's too", JSON.stringify({ before, after }));
          /* Make a race, in one press (release 990): from the Race page
             to a group race's room with nothing chosen first, the link
             copied in the press where the browser allows it. */
          console.log("  Make a race, in one press");
          await ctxN.grantPermissions(["clipboard-read", "clipboard-write"]).catch(() => {});
          await pN.goto(BASE + "/race/", { waitUntil: "load" });
          await pN.waitForSelector("#race-make:not([hidden]):not([disabled])", { timeout: 15000 });
          await Promise.all([pN.waitForURL(/\/practice\/\?live=/, { timeout: 20000 }), pN.click("#race-make")]);
          await pN.waitForSelector("#tt-lr-start-line", { timeout: 20000 });
          const mk = await pN.evaluate(async () => ({
            code: new URL(location.href).searchParams.get("live"), sheet: !!document.querySelector("#duel-sheet[open]"),
            line: document.getElementById("tt-lr-start-line").textContent, note: (document.getElementById("tt-lr-share-status") || {}).textContent || "",
            link: (document.getElementById("tt-lr-link") || {}).textContent || "", clip: await navigator.clipboard.readText().catch(() => null),
            filled: [...document.querySelectorAll("#tt-lr .btn--primary")].filter((x) => x.checkVisibility()).map((x) => x.id),
          }));
          const facts = await apiCall(pN, "GET", `/live/race/${mk.code}`);
          chk(/^[A-Z0-9]{4}-[A-Z0-9]{4}$/.test(mk.code || "") && !mk.sheet && facts.body.kind === "group" && facts.body.cap === 8 && mk.line === "The race starts when a second racer sits.", "one press on Make a race makes a group race of eight seats and lands in its room, with no sheet between", JSON.stringify({ mk, facts: facts.body }));
          chk(mk.link.endsWith(`/d/${mk.code}`) && mk.filled.length === 1 && /-(copy|share-btn)$/.test(mk.filled[0]) && (mk.clip === null ? true : mk.clip.endsWith(`/d/${mk.code}`) && mk.note === "Link copied."), "its link is in the room, the invite is the one filled button, and where the browser lets a page copy, the link is copied and the room says so", JSON.stringify(mk));
          await pN.waitForTimeout(1500);
          chk(!(await pN.$("#tt-lr-ask")) && !!(await pN.$("#tt-lr-words")), "a maker with no friend has no Ask friends, and has Words", "");
          chk((await fits(pN, "#tt-lr")).length === 0, "and the room fits at 390 px", (await fits(pN, "#tt-lr")).join(", "));
          await ctxN.close();
          /* A race made with no account (plans/racing.md, section 3):
             one press from the Race page to its room, the link copied,
             a row that holds a scrambled mark and no account, the page
             behind the link, a second visitor in one press, a start by
             itself, and a way on that is never the recorded duel. */
          console.log("  Make a race, signed out");
          {
            const pinV = read("workers/api/src/live/guest-make.ts");
            chk(/GUEST_MAKE_FREE = 10\b/.test(pinV) && /networkKey\(KIND/.test(pinV) && /VALUES \(\?, 'race', NULL, \?, \?, \?\)/.test(pinV) && /guestMark\(id\)/.test(pinV) && /parts\[1\] === "guest-make"/.test(read("workers/api/src/live/routes.ts")), "the service: POST /live/guest-make, ten a day by the network's hashed key, and a row with a mark of the visit and no account");
            const ctxV = await newCtx();
            await ctxV.grantPermissions(["clipboard-read", "clipboard-write"]).catch(() => {});
            const pV = await ctxV.newPage();
            watchErrors("V", pV);
            await pV.goto(BASE + "/race/", { waitUntil: "load" });
            await pV.waitForSelector("#race-make:not([hidden]):not([disabled])", { timeout: 15000 });
            const t0 = Date.now();
            await Promise.all([pV.waitForURL(/\/practice\/\?live=/, { timeout: 20000 }), pV.click("#race-make")]);
            await pV.waitForSelector("#tt-lr-start-line", { timeout: 20000 });
            const tookV = Date.now() - t0;
            await pV.waitForTimeout(800);
            const mv = await pV.evaluate(async () => ({
              code: new URL(location.href).searchParams.get("live"), line: document.getElementById("tt-lr-start-line").textContent,
              link: (document.getElementById("tt-lr-link") || {}).textContent || "", clip: await navigator.clipboard.readText().catch(() => null),
              note: (document.getElementById("tt-lr-share-status") || {}).textContent || "",
              words: !!document.getElementById("tt-lr-words"), ask: !!document.getElementById("tt-lr-ask"), typeNow: !!document.getElementById("tt-lr-type-now"),
              filled: [...document.querySelectorAll("#tt-lr .btn--primary")].filter((x) => x.checkVisibility()).map((x) => x.id),
            }));
            const fv = await apiCall(pV, "GET", `/live/race/${mv.code}`);
            chk(/^[A-Z0-9]{4}-[A-Z0-9]{4}$/.test(mv.code || "") && fv.body.kind === "group" && fv.body.cap === 8 && fv.body.noDuel === true && mv.line === "The race starts when a second racer sits.", `one press on Make a race, with no account, makes a group race of eight seats and lands in its room (${tookV} ms)`, JSON.stringify({ mv, facts: fv.body }));
            chk(mv.link.endsWith(`/d/${mv.code}`) && mv.filled.length === 1 && (mv.clip === null ? true : mv.clip.endsWith(`/d/${mv.code}`) && mv.note === "Link copied.") && mv.words && !mv.ask && !mv.typeNow, "its link is in the room and copied, with Words, and with no Ask friends and no recorded duel to type", JSON.stringify(mv));
            const rowV = JSON.parse(wr(["d1", "execute", "guerillatype", "--local", "--persist-to", stateDir, "--json", "--command", `SELECT (SELECT maker_id FROM play_codes WHERE code = '${mv.code}') AS maker, (SELECT guest FROM play_codes WHERE code = '${mv.code}') AS guest, (SELECT COUNT(*) FROM open_duels WHERE code = '${mv.code}') AS duels`]).stdout)[0].results[0];
            const tokV = await pV.evaluate((c) => JSON.parse(sessionStorage.getItem(`gt-live-guest:${c}`) || "null"), mv.code);
            chk(rowV.maker === null && /^[0-9a-f]{32}$/.test(rowV.guest || "") && rowV.duels === 0 && !!tokV && !String(tokV.token).includes(rowV.guest), "the service keeps the code with a scrambled mark of the visit, no account and no open duel, and the token stays in the tab", JSON.stringify(rowV));
            await pV.selectOption("#tt-lr-words", "10");
            await pV.waitForFunction(() => /10 words/.test((document.getElementById("tt-lr") || document.body).innerText), null, { timeout: 10000 }).catch(() => {});
            chk((await apiCall(pV, "GET", `/live/race/${mv.code}`)).body.board === "words-10" || /10 words/.test(await pV.evaluate(() => document.body.innerText)), "the visitor who made it sets its length", "");
            chk((await fits(pV, "#tt-lr")).length === 0, "and the room fits at 390 px", (await fits(pV, "#tt-lr")).join(", "));
            /* The second visitor, from the page behind the link. The day's
               joins without an account were spent above, on purpose, so
               the count is cleared for this one. */
            wr(["d1", "execute", "guerillatype", "--local", "--persist-to", stateDir, "--command", "DELETE FROM help_counts WHERE kind = 'live_guest'"]);
            const ctxW = await newCtx();
            const pW = await ctxW.newPage();
            watchErrors("W", pW);
            await openDOn(pW, mv.code);
            await pW.waitForSelector("#od-who:not([hidden]) li", { timeout: 15000 });
            const whoW = await pW.evaluate(() => ({ rows: [...document.querySelectorAll("#od-who li")].map((x) => x.innerText.replace(/\s+/g, " ").trim()), join: document.getElementById("od-join").checkVisibility() }));
            chk(whoW.rows.length === 1 && whoW.rows[0].includes(tokV.handle) && /Guest/.test(whoW.rows[0]) && whoW.join, "the page behind its link shows the visitor who made it, as a guest, with Join the race", JSON.stringify(whoW));
            await pV.click("#tt-lr-open-watch");
            await pV.waitForTimeout(400);
            await pW.click("#od-join");
            const began = await Promise.all([pV, pW].map((p) => p.waitForFunction(() => { const st = document.getElementById("tt-stage"); return !!st && !st.hidden && document.querySelectorAll("#tt-text .tt-char").length > 0; }, null, { timeout: 40000 }).then(() => true, () => false)));
            chk(began.every(Boolean), "a second visitor joins in one press, and the race starts by itself for both", JSON.stringify(began));
            /* Never a dead end: a visitor's race that has closed to
               somebody offers Race now, not a duel that does not exist.
               The race under way was closed to watching in its lobby, so
               a visitor from outside gets the closed room. */
            const ctxX = await newCtx();
            const pX = await ctxX.newPage();
            watchErrors("X", pX);
            await pX.goto(`${BASE}/practice/?live=${mv.code}`, { waitUntil: "load" });
            const leftX = await pX.waitForSelector("#tt-lr-recorded", { timeout: 20000 }).then(() => pX.evaluate(() => ({ title: document.getElementById("tt-lr-title").textContent, href: document.getElementById("tt-lr-recorded").getAttribute("href"), word: document.getElementById("tt-lr-recorded").textContent, body: (document.getElementById("tt-lr-note-line") || {}).textContent || "" })), () => null);
            chk(!!leftX && leftX.title === "This race is not open to watch" && leftX.href === "/race/#now" && leftX.word === "Race now" && leftX.body === "", "a visitor's race that is closed to somebody offers Race now, and no recorded duel", JSON.stringify(leftX));
            await ctxX.close();
            await ctxW.close();
            await ctxV.close();
          }
          /* The open track (plans/racing.md, section 5; migration 0131):
             two people who press Race now a few seconds apart race the
             same text, each in a room of their own. The later one sees
             the earlier one's own typing on their track, named as a
             person who is here and began earlier; nobody's finish waits
             for anybody's, and each list fills in with the other. */
          /* A person's body in a room (the fault of December 26, 2026: a
             room showed plain heads, and a coat learned elsewhere was
             forgotten on the room's word): the other person's page
             holds the maker's body, as every other page that shows them
             does, and draws their seat with it. */
          console.log("  A person's look in a room");
          {
            const coat = "b2:oak:kkkkk:moss:sand:shaggy:-:proud";
            const duo = [];
            for (const who of ["look-a", "look-b"]) {
              const c = await newCtx();
              const p = await c.newPage();
              watchErrors(who, p);
              const u = await signIn(p, `${who}-${Date.now()}@example.com`);
              duo.push({ c, p, handle: u.handle });
            }
            wr(["d1", "execute", "guerillatype", "--local", "--persist-to", stateDir, "--command", `UPDATE users SET body = '${coat}' WHERE handle = '${duo[0].handle}'`]);
            const mdL = (await apiCall(duo[0].p, "POST", "/duels/open", { board: "words-10" })).body;
            await apiCall(duo[0].p, "POST", "/live/race", { code: mdL.code, kind: "duel", seats: 2 });
            await duo[0].p.goto(`${BASE}/practice/?live=${mdL.code}`, { waitUntil: "load" });
            await duo[0].p.waitForSelector("#tt-lr-leave", { timeout: 25000 });
            await duo[1].p.goto(`${BASE}/practice/?live=${mdL.code}`, { waitUntil: "load" });
            /* The duel starts as the second person sits, so there is no
               lobby to wait for. The page's own copy of the module is
               asked, by the address the page loaded it from. */
            const held = await duo[1].p.waitForFunction(async ([h, b]) => { const at = performance.getEntriesByType("resource").map((e) => e.name).find((n) => /\/social\/worn\.js/.test(n)); return !!at && (await import(at)).bodyBy(h) === b; }, [duo[0].handle, coat], { timeout: 25000 }).then(() => true, () => false);
            chk(held, "the other person's page holds the maker's body from the room itself", duo[0].handle);
            chk(/"body\?"/.test(read("src/assets/js/live/messages.js")) && /X-Live-Body/.test(read("workers/api/src/live/routes.ts")) && /looksByHandle/.test(read("workers/api/src/live/routes.ts")) && /const second = seats\.filter\(\(s\) => s\.body\)/.test(read("workers/api/src/live/room.ts")), "the service reads the body with what is worn, the room sends it in a second message, and the page's check on a look takes it");
            for (const x of duo) await x.c.close();
          }
          /* The road in a race (plans/racing.md, RC3): the painted stage of
             Typing Race above the text, each racer in their own character,
             named in words, with the text never moved by it; the strip in
             its place where it is turned off, where data is saved, and
             where it cannot come. */
          console.log("  The road in a race");
          {
            const rd = read("src/assets/js/games/course/road.js"), rt = read("src/assets/js/live/road-track.js"), lr = read("src/assets/js/pages/live-run.js");
            chk(/others = \[\]/.test(rd) && /const more = others\.map/.test(rd) && /if \(st\.quick\) \{ st\.quick = false; return; \}\s+\/\*[^*]*\*\/\s+for \(const o of more\) if \(!o\.done && o\.car\.ready\)/.test(rd) && !/more/.test((rd.match(/key\(i\) \{[^\n]*/) || [""])[0]), "the road takes other cars, paints each once and never in a frame that answers a key, and a key touches none of them");
            chk(/if \(trk\.tick && \(S\.phase === "racing" \|\| S\.own\)\) trk\.tick\(\);/.test(lr) && /raceRoad !== false && !lean/.test(lr) && /onSlow: giveWay/.test(lr) && /raceRoad: prefs\.raceRoad !== false/.test(read("src/assets/js/profiles.js")) && /SLOW_MS = 42/.test(rt), "the road is stepped from the page's own frame, starts on, and gives way to the strip for a device that saves data or falls behind");
            /* A fresh account for each race: one that has raced has a rating,
               and may find no recording on a text it has not typed, and a
               race alone has no track. The day's sign-in links are counted
               afresh first: this gate asks for more of them than one
               network may have in a day. */
            wr(["d1", "execute", "guerillatype", "--local", "--persist-to", stateDir, "--command", "DELETE FROM mail_networks"]);
            const roadRace = async (opts = {}) => {
              const c = await newCtx({ viewport: { width: opts.wide ? 1440 : 390, height: opts.wide ? 900 : 844 } });
              const p = await c.newPage();
              watchErrors("road " + JSON.stringify(opts), p);
              if (opts.block) await p.route("**/road-track.js*", (r) => r.abort());
              await p.addInitScript(() => { window.__tops = []; window.__ac = 0; window.__osc = 0; for (const k of ["AudioContext", "webkitAudioContext"]) { const A = window[k]; if (A) window[k] = class extends A { constructor(...a) { super(...a); window.__ac++; } }; } const os = OscillatorNode.prototype.start; OscillatorNode.prototype.start = function (...a) { window.__osc++; return os.apply(this, a); }; setInterval(() => { const x = document.querySelector("#tt-text .tt-char"), st = document.getElementById("tt-stage"); if (x && st && !st.hidden && document.body.classList.contains("is-live") && !st.dataset.liveGo) window.__tops.push(Math.round(x.getBoundingClientRect().top)); }, 40); });
              await signIn(p, `road-${Date.now()}-${Math.floor(Math.random() * 1e6)}@example.com`);
              if (opts.off) await roadOff(p);
              await p.goto(BASE + "/race/", { waitUntil: "load" });
              await p.waitForSelector("#race-now:not([disabled])", { timeout: 15000 });
              await p.click("#race-now");
              await p.waitForSelector("#tt-lr-track", { timeout: 40000 });
              await p.waitForTimeout(900);
              const before = await p.evaluate(() => { const t = document.getElementById("tt-lr-track"), vis = (q, from = t) => { const x = from.querySelector(q); return x && x.checkVisibility() ? x.innerText.replace(/\s+/g, " ").trim() : ""; }; return { road: t.classList.contains("race-track--road"), strip: t.classList.contains("race-track--strip"), hidden: t.getAttribute("aria-hidden"), onRoad: !!t.querySelector(".race-track__names"), over: vis("#tt-caption + .race-track__names", document), said: vis("#tt-caption", document), under: vis(".race-track__key"), you: (() => { const m = document.querySelector(".race-track__names li .racer-mark, .race-track__key li .racer-mark"); return m ? m.style.color : ""; })() }; });
              const snd = await p.evaluate(() => { const b = document.getElementById("tt-lr-sound"); return b ? { shown: b.checkVisibility(), name: b.getAttribute("aria-label"), on: b.getAttribute("aria-pressed") } : null; });
              if (opts.quiet) await p.click("#tt-lr-sound");
              await p.waitForSelector("#tt-stage[data-live-go]", { timeout: 40000 });
              await p.click(".tt-stage").catch(() => {});
              await p.keyboard.type((await surface(p)).slice(0, 1));
              await p.waitForTimeout(700);
              snd.made = await p.evaluate(() => window.__ac); snd.first = await p.evaluate(() => window.__osc);
              const mid = await p.evaluate(() => { const t = document.getElementById("tt-lr-track"); return { tops: [...new Set(window.__tops)], over: !!document.querySelector(".race-track__names"), parts: t ? t.querySelectorAll(".race-track__road > *").length : 0, rows: [...document.querySelectorAll("#tt-lr-places .place-list__row")].map((x) => x.getAttribute("aria-label") || ""), sideways: document.documentElement.scrollWidth > innerWidth + 1, strip: !!t && t.classList.contains("race-track--strip") }; });
              const rest = (await surface(p)).slice(1);
              for (const ch of rest) await p.keyboard.type(ch, { delay: 60 + Math.floor(Math.random() * 90) + (Math.random() < 0.12 ? 160 : 0) });
              snd.last = await p.evaluate(() => window.__osc);
              snd.kept = await p.evaluate(async () => (((await import("/assets/js/profiles.js")).getActive() || {}).preferences || {}).gameSounds);
              const ended = await p.waitForSelector("#tt-lr-actions", { timeout: 60000 }).then(() => true, () => false);
              snd.gone = await p.evaluate(() => { const b = document.getElementById("tt-lr-sound"); return !b || !b.checkVisibility(); });
              await c.close();
              return { before, after: mid, ended, snd };
            };
            const ph = await roadRace();
            chk(ph.before.road && ph.before.hidden === "true" && /^You .+/.test(ph.before.over) && !ph.before.onRoad && ph.before.said === "" && ph.before.under === "" && ph.after.parts >= 10 && !ph.after.over && !ph.after.sideways && ph.ended, "on a phone a race is on the road: it is drawn, the racers are named under the text until Go, in the place of the sentence that counts them, and not after, a screen reader is spared it, and the race runs to its finish", JSON.stringify(ph));
            chk(ph.after.tops.length === 1, "and the text holds one place from the moment it shows until Go", JSON.stringify(ph.after.tops));
            chk(ph.after.rows.length >= 2 && ph.after.rows.every((r) => /, .+ wpm$|no speed yet$/.test(r)), "the place list still says who is where, in words", JSON.stringify(ph.after.rows));
            chk(/^(#c63a2c|rgb\(198, 58, 44\))$/i.test(ph.before.you), "You carries the red of your own car", ph.before.you);
            /* The countdown on the road, at four widths, with two racers
               and with eight: the numeral is the road's, in its frame, in
               the open half, clear of the line of progress, cream with a
               dark edge; and the names are never on the road. The field is
               made eight by giving the page more of the recordings it was
               sent. */
            const atCount = async (w, h, others) => {
              const c = await newCtx({ viewport: { width: w, height: h } });
              const p = await c.newPage();
              watchErrors(`countdown ${w} ${others}`, p);
              await signIn(p, `count-${Date.now()}-${Math.floor(Math.random() * 1e6)}@example.com`);
              await p.route(/\/live\/now\/[A-Z0-9-]+$/, async (route) => { const res = await route.fetch(); let j; try { j = await res.json(); } catch { return route.fulfill({ response: res }); } if (Array.isArray(j.recs) && j.recs.length) j.recs = Array.from({ length: others }, (_, i) => ({ ...j.recs[i % j.recs.length], handle: i < j.recs.length ? j.recs[i].handle : `GateRacer${100 + i}` })); await route.fulfill({ response: res, json: j }); });
              await p.goto(BASE + "/race/", { waitUntil: "load" });
              await p.waitForSelector("#race-now:not([disabled])", { timeout: 15000 });
              await p.click("#race-now");
              const got = await p.waitForFunction(() => { const o = document.getElementById("tt-lr-count"); return !!o && o.textContent === "2" && !!document.querySelector(".race-track--road canvas"); }, null, { timeout: 60000, polling: 50 }).then(() => true, () => false);
              await p.waitForTimeout(300);
              const m = got ? await p.evaluate(() => {
                const box = (x) => { if (!x || !x.checkVisibility()) return null; const b = x.getBoundingClientRect(); return [b.left, b.top, b.right, b.bottom]; };
                const o = document.getElementById("tt-lr-count"), rt = document.querySelector(".race-track--road"), rd = rt && rt.querySelector(".race-track__road"), cs = getComputedStyle(o);
                const px = (v) => parseFloat(rt.style.getPropertyValue(v)) || 0;
                return { racers: document.querySelectorAll(".race-track__key li").length, inRoad: o.parentNode === rt, road: box(rd), num: box(o), top: px("--road-top"), foot: px("--road-foot"), size: parseFloat(cs.fontSize), color: cs.color, edge: cs.webkitTextStrokeColor, edgeW: parseFloat(cs.webkitTextStrokeWidth), names: box(document.querySelector(".race-track__names")), onRoad: !!rt.querySelector(".race-track__names"), key: box(rt.querySelector(".race-track__key")), text: box(document.getElementById("tt-text")), sideways: document.documentElement.scrollWidth > innerWidth + 1 };
              }) : null;
              await c.close();
              return m;
            };
            for (const [w, h] of [[320, 640], [390, 844], [820, 1100], [1440, 900]]) for (const others of [1, 7]) {
              const m = await atCount(w, h, others), r = m && m.road, n = m && m.num;
              /* The glyph is about three quarters of its size high, and stands in the middle of its box. */
              const fits = !!m && !!r && !!n && m.inRoad && n[0] >= (r[0] + r[2]) / 2 - 1 && n[2] <= r[2] + 1 && n[1] >= r[1] + m.top - 1 && n[3] <= r[3] - m.foot + 1 && m.size * 0.75 <= n[3] - n[1] && m.top + m.foot > 20;
              const cream = !!m && /^rgb\(244, 234, 214\)$/.test(m.color) && /^rgb\(12, 15, 19\)$/.test(m.edge) && m.edgeW > 1;
              const named = !!m && !m.onRoad && (w < 640 ? !!m.names && !m.key && m.names[1] >= m.text[3] - 1 : !m.names && !!m.key && m.key[1] >= r[3] - 1);
              chk(!!m && m.racers === others + 1 && fits && cream && named && !m.sideways, `at ${w} with ${others + 1} racers the numeral is on the road, in its open half, clear of the line of progress, cream with a dark edge, and the names are ${w < 640 ? "under the text" : "beneath the road"}`, JSON.stringify(m));
            }
            chk(/more\.length \? 80 \* Math\.max\(0, 1 - m \/ 20\) : 0/.test(rd) && /- \(160 \+ o\.i \* 26\) \* Math\.max\(0, 1 - c \/ 20\)/.test(rd) && /road\.step\(stood \? 0 : 1, where\(\)\)/.test(rt), "at the line the first three cars stand apart, each at its place from the first frame, and come to their true places within their first words; a road with one other car is as it was");
            /* Its sounds are Typing Race's own, under the games' switch. */
            chk(ph.snd.shown && ph.snd.name === "Game sounds" && ph.snd.on === "true" && ph.snd.made === 1 && ph.snd.last > ph.snd.first + 20 && ph.snd.gone, "the road sounds from the start, a note for each right key, with the games' switch beside Leave while the road stands", JSON.stringify(ph.snd));
            chk(/tunes\.set\(false\); tunes\.on\("race"\);/.test(rt) && /if \(!sung\) \{ sung = true; tunes\.hold\(false\); tunes\.set\(true\); \}/.test(rt) && !/tunes/.test((rt.match(/keys\(\) \{[^\n]*/) || [""])[0] + (rt.match(/typed\(\) \{[^\n]*/) || [""])[0]), "nothing sounds before your first key, and no key is answered with a sound: the frame makes them");
            const qt = await roadRace({ quiet: true });
            chk(qt.snd.last - qt.snd.first < 3 && qt.snd.kept === false && qt.ended, "the switch turns them off, and the choice is kept as the games' own", JSON.stringify(qt.snd));
            const wd = await roadRace({ wide: true });
            chk(wd.before.road && wd.before.over === "" && /^You .+/.test(wd.before.under) && wd.after.tops.length === 1 && wd.ended, "on a wide screen the racers are named beneath the road, and the text holds its place", JSON.stringify([wd.before, wd.after.tops]));
            const fb = await roadRace({ block: true });
            chk(fb.after.strip && fb.after.tops.length === 1 && fb.ended, "where the road cannot come the strip takes its place, in the same room, and the text does not move", JSON.stringify([fb.after.strip, fb.after.tops]));
            const off = await roadRace({ off: true });
            chk(!off.before.road && off.before.strip && off.ended && off.snd.made === 0 && !off.snd.shown, "with The road in a race turned off, the strip stands as it did, silent, with no switch", JSON.stringify([off.before, off.snd]));
            /* A device that saves data: held by the rule's own line. */
            chk(/const lean = !!\(navigator\.connection && navigator\.connection\.saveData\);\s+let road = trackPrefs\.raceRoad !== false && !lean/.test(lr), "a device that asks to save data is given the strip");
            /* The road's races each took a sign-in link; the sections after this one have the day's count afresh. */
            wr(["d1", "execute", "guerillatype", "--local", "--persist-to", stateDir, "--command", "DELETE FROM mail_networks"]);
          }
          console.log("  The open track");
          {
            const ot = read("workers/api/src/live/open-track.ts"), mg = read("workers/api/migrations/0131_race_open_texts.sql");
            chk(/CREATE TABLE IF NOT EXISTS race_open_texts/.test(mg) && /export const OPEN_MS = 20_000;/.test(ot) && /here\("u:" \+ t\.user_id\)/.test(ot) && /notOptedOut\("t\.user_id", "live_watch"\)/.test(ot) && /parts\[3\] === "track"/.test(read("workers/api/src/live/routes.ts")), "the service: a text is open for 20 seconds, to a person behind one their room says is here, never one who lets nobody watch; and GET /live/now/<code>/track");
            const two = [];
            for (const who of ["ot-a", "ot-b"]) {
              const c = await newCtx();
              const p = await c.newPage();
              watchErrors(who, p);
              const u = await signIn(p, `${who}-${Date.now()}@example.com`);
              two.push({ c, p, handle: u.handle });
            }
            const [first, second] = two;
            const press = async (p) => {
              await p.goto(BASE + "/race/", { waitUntil: "load" });
              await p.waitForSelector("#race-now:not([disabled])", { timeout: 15000 });
              await p.click("#race-now");
              await p.waitForSelector("#tt-stage[data-live-go]", { timeout: 30000 });
            };
            await press(first.p);
            /* The first types slowly, so the second finishes while the first is still typing. */
            const typedFirst = typeIt(first.p, 150, 230);
            await first.p.waitForTimeout(2500);
            await press(second.p);
            const texts = [await surface(first.p), await surface(second.p)];
            chk(texts[0].length > 20 && texts[0] === texts[1] && new URL(first.p.url()).searchParams.get("live") !== new URL(second.p.url()).searchParams.get("live"), "a second press a few seconds later gets the same text, in a race of its own", JSON.stringify(texts.map((t) => t.slice(0, 24))));
            await second.p.waitForTimeout(1500);
            const seenOT = await second.p.evaluate(() => [...document.querySelectorAll("#tt-lr-places .place-list__row")].map((x) => ({ text: x.innerText.replace(/\s+/g, " ").trim(), aria: x.getAttribute("aria-label") || "" })));
            const rowOT = seenOT.find((r) => r.text.includes(first.handle));
            chk(!!rowOT && /Here now, began earlier$/.test(rowOT.text) && /Here now, began earlier/.test(rowOT.aria) && !/[Rr]ecording/.test(rowOT.text + rowOT.aria), "the later racer's list has the earlier one, named, as here now and begun earlier, and never as a recording", JSON.stringify(seenOT));
            chk(seenOT.filter((r) => /Recording$/.test(r.text)).every((r) => /recording/.test(r.aria)) && !(await first.p.evaluate((h) => document.getElementById("tt-lr-places").innerText.includes(h), second.handle)), "a recording is still called a recording, and the earlier racer's list does not show the later one, who has not typed that far", JSON.stringify(seenOT.map((r) => r.text)));
            chk((await fits(second.p, "#tt-lr")).length === 0, "and the race fits at 390 px", (await fits(second.p, "#tt-lr")).join(", "));
            chk(/\bLive\b/.test(await second.p.evaluate(() => document.getElementById("tt-lr-bar").innerText)), "with a person on its text, the later racer's race is called Live", "");
            /* The mark of the earlier racer moves on the later one's page as that person types. */
            const markAt = () => second.p.evaluate((h) => { const r = [...document.querySelectorAll("#tt-lr-places .place-list__row")].find((x) => x.innerText.includes(h)); const m = r && /([\d.]+)\s*wpm/.exec(r.innerText); return m ? Number(m[1]) : -1; }, first.handle);
            await typeIt(second.p, 60, 110);
            const sped = await markAt();
            await second.p.waitForSelector("#tt-lr-actions", { timeout: 60000 });
            await second.p.waitForFunction(() => /so far/.test((document.getElementById("tt-lr-verdict") || {}).textContent || ""), null, { timeout: 15000 }).catch(() => {});
            const early = await second.p.evaluate(() => ({ verdict: document.getElementById("tt-lr-verdict").textContent, rows: [...document.querySelectorAll("#tt-lr-result .place-list__row")].map((x) => x.innerText.replace(/\s+/g, " ").trim()) }));
            chk(sped > 0, "the earlier racer's speed on the later one's list is their own, so far", String(sped));
            chk(/^You are \d+(st|nd|rd|th) of \d+ so far\. 1 more is typing\.$/.test(early.verdict) && early.rows.some((r) => r.includes(first.handle) && /Still typing$/.test(r)), "the later racer finishes first and is told their place so far, with the one still typing named so", JSON.stringify(early));
            await typedFirst;
            await first.p.waitForSelector("#tt-lr-actions", { timeout: 90000 });
            const filled = await second.p.waitForFunction((h) => { const v = (document.getElementById("tt-lr-verdict") || {}).textContent || ""; const r = [...document.querySelectorAll("#tt-lr-result .place-list__row")].find((x) => x.innerText.includes(h)); return /^You (finished|tied for) /.test(v) && r && /wpm/.test(r.innerText); }, first.handle, { timeout: 30000 }).then(() => true, () => false);
            chk(filled, "when the earlier racer ends, the later one's list fills in with their result, and the verdict is final", await second.p.evaluate(() => document.getElementById("tt-lr-verdict").textContent));
            const lastOT = await first.p.waitForFunction((h) => [...document.querySelectorAll("#tt-lr-result .place-list__row")].some((x) => x.innerText.includes(h) && /wpm/.test(x.innerText)), second.handle, { timeout: 20000 }).then(() => true, () => false);
            chk(lastOT, "and the earlier racer's finish lists the later one, with the result the service worked out", await first.p.evaluate(() => document.getElementById("tt-lr-result").innerText.replace(/\s+/g, " ").slice(0, 300)));
            chk((await fits(second.p, "#tt-lr-result")).length === 0 && (await fits(first.p, "#tt-lr-result")).length === 0, "and both finishes fit", "");
            for (const x of two) await x.c.close();
            /* A slow line never costs the start. The socket to the race
               ahead is refused, then left hanging with no answer: each
               time the later race starts all the same, within the time a
               Race now takes with nobody ahead and the second and a half
               the page gives a race ahead to answer, and with no person
               drawn who could not be reached. */
            for (const how of ["refused", "left hanging"]) {
              const pair = [];
              for (const who of ["ot-c", "ot-d"]) {
                const c = await newCtx();
                const p = await c.newPage();
                watchErrors(`${who} ${how}`, p);
                const u = await signIn(p, `${who}-${how === "refused" ? "r" : "h"}-${Date.now()}@example.com`);
                pair.push({ c, p, handle: u.handle });
              }
              await press(pair[0].p);
              const typing = typeIt(pair[0].p, 150, 230).catch(() => {});
              const ahead = new URL(pair[0].p.url()).searchParams.get("live");
              let met = 0;
              await pair[1].p.routeWebSocket(new RegExp(`/live/race/${ahead}`), (ws) => { met++; if (how === "refused") ws.close({ code: 1006 }); /* left hanging: never joined to the service, never answered */ });
              await pair[1].p.goto(BASE + "/race/", { waitUntil: "load" });
              await pair[1].p.waitForSelector("#race-now:not([disabled])", { timeout: 15000 });
              const t0 = Date.now();
              await pair[1].p.click("#race-now");
              const began = await pair[1].p.waitForSelector("#tt-stage[data-live-go]", { timeout: 30000 }).then(() => Date.now() - t0, () => -1);
              const same = (await surface(pair[0].p)) === (await surface(pair[1].p));
              const rowsNow = await pair[1].p.evaluate(() => document.getElementById("tt-lr-places").innerText);
              chk(met >= 1 && same && began > 0 && began < 9000 && !rowsNow.includes(pair[0].handle) && !/Here now/.test(rowsNow), `with the socket to the race ahead ${how}, the later race starts on time (${began} ms) and shows nobody it could not reach`, JSON.stringify({ met, same, began }));
              await typeIt(pair[1].p, 60, 110);
              const ended = await pair[1].p.waitForSelector("#tt-lr-actions", { timeout: 60000 }).then(() => true, () => false);
              chk(ended, `and it runs to its finish, ${how}`, "");
              await pair[1].c.close();
              await pair[0].c.close();
              await typing;
            }
          }
          /* R is Race now (plans/racing.md, RC1): one key from a page with
             no test, under the rule P keeps. */
          console.log("  R is Race now");
          {
            const sc = read("src/assets/js/shortcuts.js");
            chk(/e\.key === "r" \|\| e\.key === "R"\) && !e\.shiftKey && !e\.ctrlKey && !e\.metaKey && !e\.altKey && !e\.repeat\s+&& !editable && tag !== "SELECT" && !singleKeyOff\(\) && !keysTaken\(\)/.test(sc) && /return "\/race\/#now";/.test(sc), "the key is refused in a field, in a list, with a modifier, on a page whose keys are a test's, and with the one-key shortcuts off");
            const ctxR = await newCtx();
            const pR = await ctxR.newPage();
            watchErrors("R", pR);
            await pR.goto(BASE + "/menu/compete/", { waitUntil: "load" });
            await pR.waitForTimeout(800);
            chk(/\| `R` \| Race now:/.test(read("src/_includes/partials/guide/keyboard-shortcuts.md")), "the guide's table of every shortcut holds R");
            await pR.evaluate(() => window.openShortcuts());
            await pR.waitForTimeout(300);
            await pR.keyboard.press("r");
            await pR.waitForTimeout(500);
            chk(new URL(pR.url()).pathname === "/menu/compete/", "R does nothing over a dialog", pR.url());
            await pR.keyboard.press("Escape");
            await pR.waitForTimeout(300);
            await pR.evaluate(() => window.openSearch && window.openSearch());
            await pR.waitForTimeout(600);
            await pR.keyboard.type("r");
            await pR.waitForTimeout(300);
            chk(new URL(pR.url()).pathname === "/menu/compete/", "R types in the search field", pR.url());
            await pR.keyboard.press("Escape");
            await pR.waitForTimeout(300);
            const tR = Date.now();
            await pR.keyboard.press("r");
            const raced = await pR.waitForFunction(() => document.querySelectorAll("#tt-text .tt-char").length > 0 && !!document.getElementById("tt-stage").dataset.liveGo, null, { timeout: 40000 }).then(() => Date.now() - tR, () => -1);
            chk(raced > 0 && /[?&]race=now/.test(pR.url()), `one key from a page with no test to a race that has begun (${raced} ms)`, pR.url());
            /* A game's keys are the game's: on a page with a game's input,
               R does nothing of the site's, at the start screen or at
               any card of the game (keysTaken in shortcuts.js holds
               every key there until a test's results card shows, and a
               game has none). Two games, at their start screens. */
            for (const game of ["/practice/boss/", "/practice/all-hands/"]) {
              const pGm = await ctxR.newPage();
              watchErrors("R " + game, pGm);
              await pGm.goto(BASE + game, { waitUntil: "load" });
              await pGm.waitForSelector("#game-input", { state: "attached", timeout: 15000 }).catch(() => {});
              await pGm.waitForTimeout(800);
              await pGm.keyboard.press("r");
              await pGm.waitForTimeout(800);
              chk(new URL(pGm.url()).pathname === game, `on ${game}, a game's page, R is the game's and goes nowhere`, pGm.url());
              await pGm.close();
            }
            chk(/TYPING_INPUTS = new Set\(\["tt-input", "tt-ghost-input", "game-input"\]\)/.test(sc) && /if \((?:!document\.documentElement\.hasAttribute\("data-typing-page"\) && )?!\[\.\.\.TYPING_INPUTS\]\.some\(\(id\) => document\.getElementById\(id\)\)\) return false;\s+const card = document\.getElementById\("tt-results"\);\s+return !\(card && !card\.hidden\);/.test(sc), "and by the rule itself: a page with a game's input keeps its keys whatever card the game shows");
            /* While a person types, R is a letter. */
            await pR.keyboard.type("r");
            await pR.waitForTimeout(400);
            chk(/[?&]race=now/.test(pR.url()), "in a race, R is a letter and goes nowhere", pR.url());
            await ctxR.close();
          }
          /* Race now without an account (RR7): the Race page's one button,
             a race against the recording with no lobby, a result the
             service worked out, the chart and the replay, and nothing kept. */
          console.log("  Race now, signed out");
          const kept = async () => JSON.parse(wr(["d1", "execute", "guerillatype", "--local", "--persist-to", stateDir, "--json", "--command", "SELECT (SELECT COUNT(*) FROM live_races) AS races, (SELECT COUNT(*) FROM live_race_runs) AS runs, (SELECT COUNT(*) FROM race_now) AS now"]).stdout)[0].results[0];
          const k0 = await kept();
          const ctxG = await newCtx();
          const pG = await ctxG.newPage();
          watchErrors("G", pG);
          await pG.goto(BASE + "/race/", { waitUntil: "load" });
          await roadOff(pG);
          await pG.waitForSelector("#race-actions:not([hidden]) #race-now", { timeout: 15000 });
          const door = await pG.evaluate(() => { const vis = (id) => { const e = document.getElementById(id); return !!e && e.checkVisibility(); }; return { line: document.getElementById("race-now-line").checkVisibility() && document.getElementById("race-now-line").textContent, primaries: [...document.querySelectorAll("#race-root .btn--primary")].filter((b) => b.checkVisibility()).length, make: vis("race-make"), signin: vis("race-signin"), h: Math.round(document.getElementById("race-now").getBoundingClientRect().height) }; });
          chk(door.line === "No account needed." && door.primaries === 1 && door.make && door.signin && door.h >= 44, "signed out, the Race page has Race now, the only filled button, with Make a race beside it, and says that no account is needed", JSON.stringify(door));
          chk((await fits(pG, "#race-root")).length === 0, "and fits at 390 px", (await fits(pG, "#race-root")).join(", "));
          /* A visitor's race goes straight to the text too: its list of
             seats came and went for a fraction of a second (the look at
             release 978). Watched from the page's first script on. */
          await pG.addInitScript(() => { if (!/[?&]race=now/.test(location.search)) return; window.__sawSeats = false; const t = setInterval(() => { if (document.getElementById("tt-lr-seats")) window.__sawSeats = true; const st = document.getElementById("tt-stage"); if (st && !st.hidden && document.querySelectorAll("#tt-text .tt-char").length > 0) clearInterval(t); }, 20); });
          await pG.click("#race-now");
          const went = await pG.waitForURL((u) => /[?&]race=now/.test(String(u)), { timeout: 20000 }).then(() => true, () => false);
          if (went) {
            await pG.waitForFunction(() => { const st = document.getElementById("tt-stage"); return st && !st.hidden && document.querySelectorAll("#tt-text .tt-char").length > 0; }, null, { timeout: 30000 }).catch(() => {});
            chk((await pG.evaluate(() => window.__sawSeats)) === false, "signed out, Race now goes from the press to the text with no list of seats between", String(await pG.evaluate(() => window.__sawSeats)));
          }
          chk(went, "Race now, signed out, goes to the race", went ? "" : `${pG.url()} ${await pG.evaluate(() => (document.getElementById("race-now-status") || {}).textContent)}`);
          await pG.waitForFunction(() => document.querySelectorAll("#tt-text .tt-char").length > 0 && document.getElementById("tt-stage").dataset.liveGo, null, { timeout: 40000 });
          const mid = await pG.evaluate(() => ({ marks: document.querySelectorAll("#tt-lr-track .race-track__mark").length, carets: document.querySelectorAll(".tt-pace-caret").length }));
          chk(mid.marks === 4 && mid.carets === 3, "the race starts by itself, with the recording and two pacers on the track and in the text", JSON.stringify(mid));
          /* Live is said only of a race with a person in it (RC1). */
          const said = await pG.evaluate(() => ({ bar: document.getElementById("tt-lr-bar").innerText.replace(/\s+/g, " ").trim(), page: document.body.innerText, icon: [...document.querySelectorAll("#tt-lr-bar .live-mark svg")].some((x) => x.checkVisibility()) }));
          chk(!/\bLive\b/.test(said.bar) && !said.icon && /\d+ words/.test(said.bar) && /Race: \d+ words, with 3 others\./.test(said.page) && !/Live race:/.test(said.page), "a race against a recording and pacers is not called Live, in its bar or its caption, and the bar has no broadcast mark", JSON.stringify([said.bar, said.icon]));
          await typeIt(pG, 60, 140);
          await pG.waitForFunction(() => /^You (passed|finished)/.test((document.getElementById("tt-lr-verdict") || {}).textContent || ""), null, { timeout: 60000 });
          await pG.waitForSelector("#tt-lr-chart", { timeout: 20000 });
          const g = await pG.evaluate(() => ({ rows: [...document.querySelectorAll("#tt-lr-list .place-list__row")].map((r) => r.getAttribute("aria-label")), verdict: document.getElementById("tt-lr-verdict").textContent, again: document.getElementById("tt-lr-again").textContent, note: document.getElementById("tt-lr-solo-note").textContent, href: document.getElementById("tt-lr-solo-in").getAttribute("href"), lines: document.querySelectorAll("#tt-lr-chart .race-chart__line").length,
            pacers: [...document.querySelectorAll("#tt-lr-list .place-list__row[data-pacer]")].map((li) => ({ name: (li.querySelector(".place-list__name") || {}).textContent, mark: [...li.querySelectorAll(".live-rec--pacer")].map((m) => m.textContent.trim()).join("|"), sign: li.querySelectorAll(".live-rec--pacer svg").length })),
            places: [...document.querySelectorAll("#tt-lr-list .place-list__row .place-list__place")].map((p) => p.textContent.trim()) }));
          chk(g.rows.length === 4 && g.rows.filter((r) => /, recording, /.test(r)).length === 1 && g.rows.filter((r) => /, pacer, /.test(r)).length === 2 && g.again === "Race again" && g.lines === 2, "it ends on the same results page, with the recording and two pacers, Race again, and the chart", JSON.stringify(g));
          chk(g.pacers.length === 2 && g.pacers.every((p) => /^(Lichen|Moss)$/.test(p.name) && p.mark === "Pacer" && p.sign === 1) && g.places.length === 4 && g.places.every((p) => p === "") && !g.rows.some((r) => /^(Tied for )?\d+(st|nd|rd|th), /.test(r)) && /^You (passed [A-Z][a-z]+ at [\d.]+ wpm|finished)\.$/.test(g.verdict), "each pacer is named and marked Pacer, nobody has a place, and the finish says which pacer was passed or that you finished", JSON.stringify([g.pacers, g.places, g.verdict]));
          chk(g.note === "This race is not kept. Sign in and your races are kept, rated, and counted. Sign in" && g.href === "/you/account/", "and one line says it is not kept and what an account adds", JSON.stringify(g));
          const brow = await pG.evaluate(() => ({ text: document.querySelector("#tt-lr-result .ranked-result__eyebrow").innerText.replace(/\s+/g, " ").trim(), name: document.getElementById("tt-lr-result").getAttribute("aria-label") }));
          chk(/^Race, \d+ words$/.test(brow.text) && brow.name === "Race", "nor at its finish, which is headed Race", JSON.stringify(brow));
          chk((await fits(pG, "#tt-lr-result")).length === 0, "and it fits at 390 px", (await fits(pG, "#tt-lr-result")).join(", "));
          await pG.click("#tt-lr-replay-open");
          await pG.waitForFunction(() => { const r = document.getElementById("tt-lr-replay"); return r && r.dataset.state === "paused" && document.querySelectorAll("#tt-lr-replay .live-watch__cursor").length === 2; }, null, { timeout: 20000 });
          chk(true, "the replay plays from what the page holds");
          chk(JSON.stringify(await kept()) === JSON.stringify(k0), "and the service kept no race, no run and no room", JSON.stringify([k0, await kept()]));
          await ctxG.close();
        }
      }
    }

    /* Race this and Races to watch (release 546; plans/races-more.md,
       change 6): a fresh account finds a race above under Races to watch,
       opens its replay, presses Race this, races its racers' recordings,
       and is told where it would have finished. */
    {
      const ctxP = await newCtx();
      const pP = await ctxP.newPage();
      watchErrors("P", pP);
      await signIn(pP, "race-this@example.com");
      await pP.goto(BASE + "/race/", { waitUntil: "load" });
      await pP.waitForSelector("#race-recent:not([hidden]) #race-recent-list li", { timeout: 20000 });
      const list = await pP.evaluate(() => [...document.querySelectorAll("#race-recent-list li")].map((li) => ({ name: li.querySelector(".plist__name").textContent, sub: li.querySelector(".plist__sub").textContent, watch: li.querySelector("a.btn").textContent, href: li.querySelector("a.btn").getAttribute("href"), pics: li.querySelectorAll(".race-recent__pics .disc").length })));
      chk(list.length >= 1 && list.every((r) => r.watch === "Watch" && /^\/practice\/\?live=[A-Z0-9]{4}-[A-Z0-9]{4}&replay=1$/.test(r.href) && r.pics >= 2 && /^\S.*?( · [\d.]+ wpm)?$/.test(r.sub) && !/The winner typed/.test(r.sub) && /, [A-Z][a-z]+ \d{1,2}$/.test(r.name)), "Races to watch lists the races above, each with its test and day, its racers, the winner's speed and Watch", JSON.stringify(list.slice(0, 2)));
      chk((await fits(pP, "#race-recent")).length === 0, "Races to watch fits at 390 px", (await fits(pP, "#race-recent")).join(", "));
      await pP.goto(BASE + list[0].href, { waitUntil: "load" });
      await pP.waitForSelector("#tt-lr-race-this", { timeout: 30000 });
      await pP.click("#tt-lr-more");
      await pP.waitForSelector("#tt-lr-more-sheet[open]", { timeout: 10000 });
      chk(!(await pP.$("#tt-lr-race-with")), "a person who did not race it is not offered Race again with these people");
      await pP.keyboard.press("Escape");
      await pP.click("#tt-lr-race-this");
      await pP.waitForURL((u) => /[?&]live=/.test(String(u)) && !/replay=1/.test(String(u)), { timeout: 20000 });
      await pP.waitForSelector("#tt-lr-seats [data-rec] .live-rec", { timeout: 40000 });
      const lob = await pP.evaluate(() => ({ title: document.getElementById("tt-lr-title").textContent, recs: document.querySelectorAll("#tt-lr-seats [data-rec]").length }));
      chk(/^The race of [A-Z][a-z]+ \d{1,2}$/.test(lob.title) && lob.recs >= 1, "Race this opens a lobby named for the race, with its racers as recordings", JSON.stringify(lob));
      /* The owner, December 20, 2026 (a phone): a recording's seat drew
         "Recording" over "Not ready". A recording never readies: its seat
         says Recording where another seat would say Reconnecting, and
         no seat says Ready or Not ready. */
      const seats = await pP.evaluate(() => [...document.querySelectorAll("#tt-lr-seats [data-rec]")].map((li) => {
        const m = li.querySelector(".live-rec"), w = li.querySelector(".live-seat__who");
        const mr = m.getBoundingClientRect(), wr = w.getBoundingClientRect();
        return { notReady: /Not ready|Ready/.test(li.textContent.replace("Recording", "")), clear: mr.left >= wr.right - 1 || mr.top >= wr.bottom - 1, states: li.querySelectorAll(".live-seat__state").length };
      }));
      chk(seats.length > 0 && seats.every((x) => !x.notReady && x.clear && x.states === 1), "a recording's seat says Recording, its one state, clear of the name", JSON.stringify(seats));
      await pP.waitForFunction(() => document.querySelectorAll("#tt-text .tt-char").length > 0 && !document.getElementById("tt-stage").hidden, null, { timeout: 40000 });
      await pP.waitForFunction(() => !document.getElementById("tt-stage").classList.contains("is-live-hold"), null, { timeout: 20000 });
      await typeIt(pP, 60, 140);
      await pP.waitForFunction(() => /^You would have finished/.test((document.getElementById("tt-lr-verdict") || {}).textContent || ""), null, { timeout: 60000 });
      const fin = await pP.evaluate(() => ({ verdict: document.getElementById("tt-lr-verdict").textContent, again: (document.getElementById("tt-lr-again") || {}).textContent, recs: document.querySelectorAll("#tt-lr-result .place-list__row .live-rec").length }));
      chk(/^You would have finished (1st|2nd|3rd|\d+th) of \d+\.( One racer is not shown\.| \d+ racers are not shown\.)?$/.test(fin.verdict) && fin.again === "Race this again" && fin.recs >= 1, "the finish says where you would have finished, and offers Race this again", JSON.stringify(fin));
      chk((await fits(pP, "#tt-lr-result")).length === 0, "and fits at 390 px", (await fits(pP, "#tt-lr-result")).join(", "));
      if (process.env.SHOT_DIR) await pP.screenshot({ path: process.env.SHOT_DIR + "/race-now-finish-390.png", fullPage: true });
      /* The owner, December 20, 2026 (a phone): a recording's codename broke
         inside the word beside "Recording", the mark ran over the speed, and
         the three quiet buttons stood three times their height. */
      const look = await pP.evaluate(() => {
        const rows = [...document.querySelectorAll("#tt-lr-result .place-list__row")].map((r) => {
          const n = r.querySelector(".place-list__name"), m = r.querySelector(".live-rec"), f = r.querySelector(".place-list__figures");
          const t = n && n.firstChild && n.firstChild.nodeType === 3 ? n.firstChild : null;
          let lines = 1;
          if (t && !/\s/.test(t.textContent.trim())) { const rg = document.createRange(); rg.selectNodeContents(t); lines = new Set([...rg.getClientRects()].map((x) => Math.round(x.top))).size; }
          const over = !!(m && f) && m.getBoundingClientRect().right > f.getBoundingClientRect().left + 1 && m.getBoundingClientRect().bottom > f.getBoundingClientRect().top && m.getBoundingClientRect().top < f.getBoundingClientRect().bottom;
          return { lines, over };
        });
        const quiet = [...document.querySelectorAll("#tt-lr-actions > :not(.live-actions__main)")].filter((b) => b.checkVisibility()).map((b) => Math.round(b.getBoundingClientRect().height));
        return { rows, quiet };
      });
      chk(look.rows.every((r) => r.lines === 1 && !r.over) && look.quiet.length > 0 && look.quiet.every((h) => h <= 64), "at 390 px a recording's codename is whole on its line, the Recording mark clears the speed, and the quiet buttons keep their height", JSON.stringify(look));
      /* The owner, December 23, 2026 (a computer): the winner's flag lay on
         the word Recording, and a picture that wears something, drawn
         larger, pushed its row's name and rating out of line. Every row is
         given a rating and a flag here, and the first a larger picture. */
      for (const w of [1280, 1024, 800, 768, 390]) {
        await pP.setViewportSize({ width: w, height: 900 });
        const line = await pP.evaluate(() => {
          const rows = [...document.querySelectorAll("#tt-lr-result .place-list--finish .place-list__row")];
          rows.forEach((li, k) => {
            const who = li.querySelector(".place-list__who");
            const put = (cls, text) => { if (who.querySelector("." + cls)) return; const n = document.createElement("span"); n.className = cls; if (text) n.textContent = text; else n.innerHTML = '<svg class="icon" viewBox="0 0 24 24"></svg>'; who.append(n); };
            put("place-list__rating", "Rating 2,273");
            put("place-list__trophy", "");
            if (k === 0) who.querySelector(".place-list__disc").style.cssText += ";width:36px;height:36px";
          });
          const PARTS = [".place-list__disc", ".place-list__mark", ".place-list__name:not([hidden])", ".place-list__rating", ".place-list__trophy", ".live-rec", ".place-list__wpm", ".place-list__acc", ".place-list__time"];
          const over = [], left = [];
          for (const li of rows) {
            const b = PARTS.map((q) => [q, li.querySelector(q)]).filter(([, n]) => n && n.checkVisibility()).map(([q, n]) => { let r = n.getBoundingClientRect(); if (/name|rating|acc/.test(q)) { const g = document.createRange(); g.selectNodeContents(n); r = g.getBoundingClientRect(); } return [q, r]; });
            for (let i = 0; i < b.length; i++) for (let j = i + 1; j < b.length; j++) { const x = b[i][1], y = b[j][1]; if (Math.min(x.right, y.right) - Math.max(x.left, y.left) > 1 && Math.min(x.bottom, y.bottom) - Math.max(x.top, y.top) > 5) over.push(b[i][0] + " on " + b[j][0]); }
            left.push(...b.filter(([q]) => /name|rating/.test(q)).map(([, r]) => Math.round(r.left)));
          }
          return { n: rows.length, recs: rows.filter((r) => r.querySelector(".live-rec")).length, over, left };
        });
        chk(line.n > 1 && line.recs > 0 && line.over.length === 0 && Math.max(...line.left) - Math.min(...line.left) <= 2, `at ${w} px nothing in a finish's row lies on anything else, and every name and rating starts on one line`, JSON.stringify(line));
      }
      await ctxP.close();
    }
  } catch (e) {
    chk(false, "the two browsers ran to the end", e && e.stack ? e.stack.split("\n").slice(0, 4).join(" | ") : String(e));
  } finally {
    /* The room has what the sheet had (release 990): its maker asks a
       friend from it, and sets its length, and nothing a person could do
       before is lost. A is B's friend. */
    console.log("  In the room: Ask friends, and Words");
    const aH = (await apiCall(pA, "GET", "/auth/me")).body.user.handle, bH = (await apiCall(pB, "GET", "/auth/me")).body.user.handle;
    await pA.goto(BASE + "/race/", { waitUntil: "load" });
    await pA.waitForSelector("#race-make:not([hidden]):not([disabled])", { timeout: 15000 });
    await Promise.all([pA.waitForURL(/\/practice\/\?live=/, { timeout: 20000 }), pA.click("#race-make")]);
    const roomCode = new URL(pA.url()).searchParams.get("live");
    await pA.waitForSelector("#tt-lr-words", { timeout: 20000 });
    await pA.selectOption("#tt-lr-words", "50");
    await pA.waitForFunction(() => (document.getElementById("tt-lr-title") || {}).textContent === "50 words", null, { timeout: 10000 }).catch(() => {});
    const afterWords = await pA.evaluate(() => ({ title: document.getElementById("tt-lr-title").textContent, sel: document.getElementById("tt-lr-words").value, label: document.querySelector('label[for="tt-lr-words"] .glist__label').textContent }));
    chk(afterWords.title === "50 words" && afterWords.sel === "50" && afterWords.label === "Words", "the maker sets the race's length in the room, under This race, and the room's title follows", JSON.stringify(afterWords));
    await pA.waitForSelector("#tt-lr-ask", { timeout: 15000 });
    await pA.click("#tt-lr-ask");
    await pA.waitForSelector(`#ask-friends[open] [data-handle="${bH}"]`, { timeout: 15000 });
    const sheetA = await pA.evaluate(() => ({ title: document.getElementById("ask-friends-title").textContent, rows: document.querySelectorAll("#ask-friends-list > li").length, typed: !!document.querySelector("#ask-friends input, #ask-friends textarea") }));
    await pA.click(`#ask-friends [data-handle="${bH}"]`);
    await pA.waitForFunction((h) => document.getElementById("ask-friends-status").textContent === `${h} has been asked.`, bH, { timeout: 15000 }).catch(() => {});
    chk(sheetA.title === "Ask friends" && sheetA.rows >= 1 && !sheetA.typed && (await pA.$eval("#ask-friends-status", (e) => e.textContent)) === `${bH} has been asked.`, "Ask friends, under the invite, lists the maker's friends with nothing to type, and a press asks one", JSON.stringify(sheetA));
    await pA.keyboard.press("Escape");
    await pB.goto(BASE + "/you/inbox/", { waitUntil: "load" });
    await pB.waitForSelector('#inbox-list [data-kind="live_duel"]', { timeout: 20000 });
    await pB.evaluate(() => document.querySelectorAll('#inbox-list .inbox__head[aria-expanded="false"]').forEach((x) => x.click()));
    const asked = await pB.$$eval('#inbox-list [data-kind="live_duel"]', (lis) => lis.map((li) => ({ text: li.querySelector(".inbox__line").textContent, join: (li.querySelector('[data-action="join"]') || {}).href || "" })));
    chk(asked.some((n) => n.text === `${aH} asks you to race now.` && n.join.endsWith(`/practice/?live=${roomCode}`)), "the friend gets the notice the sheet sent, with Join to this room", JSON.stringify(asked.slice(0, 3)));
    chk((await fits(pA, "#tt-lr")).length === 0, "and the room, with Ask friends and Words, fits at 390 px", (await fits(pA, "#tt-lr")).join(", "));
    await ctxA.close();
    await ctxB.close();
    await browser.close();
    stopApi();
  }
  chk(!errors.length, "no page errors", errors.join(" | "));
}

console.log(`\n${fail ? "FAILED" : "ok"}: ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
