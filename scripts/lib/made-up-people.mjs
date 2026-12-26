/* Made-up people for the gates' own account service: one person with
   friends, a camp, a class, a family and places on the boards, and the
   pages that person can open. For scripts/check-one-button-signed.mjs and
   the sweep in notes/boards/plain-to-seen/signed-in.mjs.

   The service is scripts/lib/local-service.mjs, on this machine, with a
   throwaway database; it refuses a build that points anywhere else. The
   figures agree with one another: a rating is what its runs make of it,
   and the site's counters come from runs as a browser sends them. */
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { spawnSync } from "node:child_process";
import { localService, signIn } from "./local-service.mjs";
import { heavySeedSource } from "./heavy-profile.mjs";
import { periodOf } from "../../src/assets/js/engine/ranked.js";
import { ratingOf } from "../../src/assets/js/engine/rating.js";
import { makeRecord, recordRows } from "../../src/assets/js/engine/site-totals.js";
import { answerOf } from "../../src/assets/js/engine/profile-totals.js";

const GAME = "catch-classic-90", SEQUENCE = "pi";
const q = (v) => (v == null ? "NULL" : typeof v === "number" ? String(v) : `'${String(v).replace(/'/g, "''")}'`);

/* Starts the service for the build in `root`, served at `base`, signs a
   person in, and writes everyone else. Returns the service, the pages as
   [slug, address], and a browser state that is signed in. `more` is a
   function to run in the page after the profile is written. */
export async function madeUpPeople(browser, root, base, { more = "" } = {}) {
  const svc = await localService(root, base);
  try {
    return { svc, ...(await fill(browser, root, base, svc, more)) };
  } catch (e) { svc.stop(); throw e; }
}

/* A profile's page (/u/<handle>/) is served by the site's own function
   (functions/u); a plain server has only /u/, so it is given that. */
export const serveProfiles = (ctx, base) => ctx.route(new RegExp(`^${base.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}/u/[^/]+/$`), (r) => r.continue({ url: `${base}/u/` }));

async function fill(browser, root, base, svc, more) {
  const lines = [], put = (table, row) => lines.push(`INSERT OR REPLACE INTO ${table} (${Object.keys(row).join(", ")}) VALUES (${Object.values(row).map(q).join(", ")});`);
  const ctx = await browser.newContext({ serviceWorkers: "block", viewport: { width: 1280, height: 900 } }), p = await ctx.newPage();
  const me = await signIn(p, base, svc.api, "one@example.com");
  await p.goto(`${base}/privacy/`, { waitUntil: "load" });
  await p.evaluate(`(${heavySeedSource})()`);
  if (more) await p.evaluate(`(${more})()`);
  const call = (method, path, body) => p.evaluate(async ([a, m, u, b]) => { const r = await fetch(a + u, { method: m, credentials: "include", headers: b ? { "Content-Type": "application/json" } : {}, body: b ? JSON.stringify(b) : undefined }); return { status: r.status, body: await r.json().catch(() => null) }; }, [svc.api, method, path, body]);
  const now = Date.now(), DAY = 864e5, iso = (d = 0) => new Date(now - d * DAY).toISOString();
  const monday = (d = 0) => { const t = new Date(now - d * DAY); return new Date(Date.UTC(t.getUTCFullYear(), t.getUTCMonth(), t.getUTCDate() - (t.getUTCDay() + 6) % 7)).toISOString().slice(0, 10); };
  const names = ["SwiftOtter214", "QuietHeron530", "BrassFinch118", "CalmBadger672", "NobleWren309", "SandyLynx845", "BoldMarten427", "PlainRobin561", "KeenVole290", "MossyHare736", "RustyCrane153", "SilverMoth648"];
  const others = names.map((handle, i) => ({ id: `person${String(i).padStart(18, "0")}`, handle, wpm: 104 - i * 5.3 }));
  others.forEach((o, i) => put("users", { id: o.id, email: `made-up-${i}@example.com`, handle: o.handle, created_at: iso(90), updated_at: iso(1), flag: ["us", "gb", "de", "fr", "jp", "br"][i % 6] }));
  lines.push(`UPDATE users SET created_at = ${q(iso(80))}, flag = 'us' WHERE id = ${q(me.id)};`);
  const mine = { id: me.id, handle: me.handle, wpm: 74.6 }, all = [...others, mine];
  /* Friends: five both ways, two who only follow me, one I follow. */
  others.slice(0, 5).forEach((o) => { put("follows", { user_id: me.id, follows_id: o.id, at: iso(20) }); put("follows", { user_id: o.id, follows_id: me.id, at: iso(20) }); });
  others.slice(5, 7).forEach((o) => { put("friend_asks", { from_id: o.id, to_id: me.id, at: iso(1), declined: 0 }); put("follows", { user_id: o.id, follows_id: me.id, at: iso(1) }); });
  [["best", { wpm: 98.4, mode: "time" }], ["badge", { id: "first-hundred" }], ["best", { wpm: 88.1, mode: "words" }], ["book", { id: "persuasion" }], ["best", { wpm: 79.6, mode: "quote" }]].forEach(([kind, data], i) => put("feed_events", { id: `feed${i}00000000`, user_id: others[i].id, kind, data: JSON.stringify(data), at: iso(i * 0.7) }));
  /* Places on the boards, this week, this day, and for all time. */
  for (const board of ["time-60", "time-15", "words-50", "daily", "weekly"]) all.forEach((o, i) => { for (const win of ["day", "week", "month", "season", "year", "all"]) put("lb_entries", { board, period: periodOf(win, now), user_id: o.id, wpm: o.wpm - board.length / 7, raw: o.wpm + 2.2, acc: 98.4 - (i % 5) * 0.6, consistency: 84 - i, ms: 60000, at: iso(0.1 + i / 40), proof_key: null, seed: 12345, layout: "qwerty" }); });
  const season = periodOf("season", now), week = periodOf("week", now);
  all.forEach((o, i) => {
    /* A rating is what its runs make of it (engine/rating.js). */
    const rated = Array.from({ length: 24 }, (_, n) => ({ kind: n % 2 ? "words" : "time", board: n % 2 ? "words-50" : "time-60", points: Math.max(1, Math.round((o.wpm - n / 3) * 0.9)), wpm: o.wpm - n / 3, acc: 97 }));
    rated.forEach((x, n) => put("rating_runs", { season, user_id: o.id, text_key: `made-up-${n}`, kind: x.kind, board: x.board, layout: "qwerty", wpm: x.wpm, acc: x.acc, chars: 300, prior: 1, d: 1, points: x.points, at: iso(1 + n / 4) }));
    const rating = ratingOf(rated);
    put("ratings", { season, user_id: o.id, points: rating.rating, texts: rating.counted, at: iso(1) });
    for (const [k, m] of [[week, 1], ["all", 9]]) put("service_points", { period: k, user_id: o.id, pts: (940 - i * 57) * m, ms: 36e5 * m, runs: 40 * m, at: iso(0.2) });
    put("lb_skill", { lang: "en", layout: "qwerty", user_id: o.id, xp: 5000 - i * 300, wpm: o.wpm, runs: 30, at: iso(1), level: Math.max(1, Math.round(o.wpm / 5)) });
    put("lb_time", { period: week, user_id: o.id, ms: 72e5 - i * 4e5, runs: 60 - i, at: iso(0.2) });
    put("league_members", { user_id: o.id, level: 1, joined_at: iso(30) });
    for (const w of [week, monday()]) put("league_places", { week: w, user_id: o.id, level: 1, grp: 1 });
    /* Six runs this week and six in the weeks before, slower: a gain. */
    for (let n = 0; n < 12; n++) put("lb_runs", { user_id: o.id, board: "time-60", week: n < 6 ? week : periodOf("week", now - 7 * DAY * (1 + (n % 4))), wpm: n < 6 ? o.wpm - n / 4 : o.wpm * (0.95 - (i % 4) * 0.01) - n / 5, at: iso(n < 6 ? n / 20 : 7 * (1 + (n % 4))), points: 900 - i * 50 });
    put("team_members", { user_id: o.id, team: ["red", "gold", "green", "blue"][i % 4], picked: 0, at: iso(20), season, changed: null });
    for (const w of [week, monday()]) put("team_typing", { user_id: o.id, week: w, team: ["red", "gold", "green", "blue"][i % 4], chars: 42000 - i * 2100, runs: 40 });
    for (const w of [week, "all"]) {
      put("game_entries", { board: GAME, period: w, user_id: o.id, score: 900 - i * 41, ms: 60000, acc: 97, at: iso(0.4) });
      put("seq_entries", { board: SEQUENCE, period: w, user_id: o.id, score: 320 - i * 14, ms: 60000, chars: 320 - i * 14, errors: 0, at: iso(0.4) });
    }
    for (const w of [week, periodOf("week", now - 7 * DAY)]) put("hour_runs", { week: w, user_id: o.id, started_at: iso(0.4), wpm: o.wpm, raw: o.wpm, acc: 97, consistency: 80, ms: 60000, at: iso(0.4) });
    for (let d = 0; d < 9; d++) put("place_days", { user_id: o.id, board: "time-60", day: iso(d).slice(0, 10), rank: Math.max(1, i + 1 - (d % 3)), total: 13 });
  });
  /* A camp of six, with a race, a boss, a book, a bracket and a relay. */
  const g = await call("POST", "/groups"), gid = g.body.id;
  const camp = [mine, ...others.slice(0, 5)];
  camp.forEach((o, i) => {
    put("group_members", { group_id: gid, user_id: o.id, joined: 1, at: iso(25) });
    put("week_time", { user_id: o.id, week: monday(), secs: 5400 - i * 700, at: iso(0.3) });
    put("camp_week", { user_id: o.id, week: monday(), runs: 30 - i * 3, best_wpm: o.wpm, at: iso(0.3) });
    for (const w of [monday(), week]) { put("group_league_typing", { user_id: o.id, week: w, chars: 30000 - i * 2500, runs: 30 }); put("group_boss_parts", { group_id: gid, week: w, user_id: o.id, damage: 900 - i * 90 }); }
  });
  put("group_league", { group_id: gid, on_now: 1, first_at: iso(20), at: iso(20) });
  put("camp_fire", { group_id: gid, weeks_lit: 5, w1: 1, w2: 1, w3: 1, w4: 1, closed: monday() });
  put("group_bosses", { group_id: gid, boss: "slow-key", from_week: monday(), at: iso(3) });
  put("group_readings", { id: "reading000000001", group_id: gid, starter_id: me.id, book: "persuasion", chapters: 24, starts: monday(14), created_at: iso(14), finished_at: null });
  camp.forEach((o, i) => put("group_reading_progress", { reading_id: "reading000000001", user_id: o.id, ch: 3 - (i % 3), done: 0, at: iso(1) }));
  put("group_races", { id: "race000000000001", group_id: gid, starter_id: others[0].id, board: "words-50", seed: 777, created_at: iso(0.4), ends_at: iso(-1) });
  camp.slice(1, 5).forEach((o) => put("group_race_runs", { race_id: "race000000000001", user_id: o.id, wpm: o.wpm, acc: 97.1, at: iso(0.3) }));
  /* Two people of my own: a rival, a partner, a pair in a book. */
  put("rival_pairs", { a_id: me.id, b_id: others[5].id, at: iso(2) });
  for (const w of [week, monday()]) for (const [o, v] of [[me, 74.6], [others[5], 79.1]]) put("rival_speeds", { user_id: o.id, week: w, n: 10, sum: v * 10 });
  put("study_partners", { a_id: me.id, b_id: others[1].id, joined: 1, a_day: iso(0).slice(0, 10), b_day: iso(1).slice(0, 10), at: iso(12) });
  put("book_pairs", { id: "pair000000000001", book: "persuasion", a_id: me.id, b_id: others[2].id, joined: 1, a_ch: 5, b_ch: 7, at: iso(9) });
  /* Duels won and lost, and the inbox. */
  for (let i = 0; i < 8; i++) { const [a, b] = [me.id, others[i % 3].id].sort(), flip = a === me.id; put("duel_results", { a_id: a, b_id: b, a_wpm: flip ? 74.6 : 80 - i, b_wpm: flip ? 80 - i : 74.6, kind: "duel", at: iso(i), src: "duel", ref: `ref${i}`, outcome: null }); }
  others.slice(0, 3).forEach((o) => { const [a, b] = [me.id, o.id].sort(); put("duel_record", { a_id: a, b_id: b, a_wins: 3, b_wins: 2, ties: 0, last_at: iso(1) }); });
  [["duel_result", { board: "words-50", mine: { wpm: 74.6, acc: 97 }, theirs: { wpm: 71.2, acc: 96 } }], ["friend_ask", {}], ["race", { board: "words-50", wpm: 92.4, theirs: 74.6 }], ["suggest", { kind: "book", id: "persuasion" }]].forEach(([kind, data], i) => put("notices", { id: `notice${i}00000000`, user_id: me.id, from_id: others[i === 1 ? 5 : i].id, kind, data: JSON.stringify(data), ref: null, reply: null, at: iso(i / 3), seen: 0 }));
  /* A class of nine and a family of four. */
  const work = { work: { kind: "test", mode: "time", n: 60 } };
  const c = await call("POST", "/classes", { adult: true }), f = await call("POST", "/families", { adult: true });
  /* The site's counters, a month of them, from runs as a browser sends
     them; and the first weeks of forty typists (People like you). */
  const sums = new Map();
  for (let d = 0; d < 28; d++) for (let n = 0; n < 40 + (d * 7) % 23; n++) {
    const wpm = 34 + (n * 13 + d * 5) % 70, seconds = 60;
    const rec = makeRecord({ outcome: n % 9 ? "done" : "early", mode: ["time", "words", "quote", "lesson", "book"][n % 5], lang: n % 4 ? "en" : "es", layout: n % 6 ? "qwerty" : "dvorak", chars: wpm * 5, keys: Math.round(wpm * 5.3), seconds, active: seconds, wpm, acc: 90 + (n % 10) });
    for (const [k, v] of recordRows(rec) || []) { const at = `${iso(d).slice(0, 10)}|${k}`; sums.set(at, (sums.get(at) || 0) + v); }
  }
  for (const [at, n] of sums) { const [day, k] = [at.slice(0, 10), at.slice(11)]; put("site_totals", { day, k, n }); }
  const typists = Array.from({ length: 40 }, (_, n) => { const s = 40 + (n * 7) % 60; return { user: `typist${n}`, facts: { weeks: [s, s + 2, s + 3, s + 5, s + 6], ach: ["first-hundred", ...(n % 2 ? ["endurance-5"] : [])], books: n % 3 ? ["persuasion"] : ["alices-adventures-in-wonderland"], pairs: ["th", "qu"].slice(0, 1 + (n % 2)) } }; });
  put("profile_totals", { day: iso(0).slice(0, 10), body: JSON.stringify(answerOf(typists)) });
  const w1 = await call("PUT", `/classes/${c.body.id}/work`, work), w2 = await call("PUT", `/families/${f.body.id}/work`, work);
  const doneOf = (r) => (r.body && (r.body.id || (r.body.work && r.body.work.id))) || null;
  ["Amber Otter", "Brave Finch", "Calm Lynx", "Dusty Wren", "Early Robin", "Fair Badger", "Green Hare", "Happy Vole", "Icy Heron"].forEach((name, i) => put("class_pupils", { id: `pupil${String(i).padStart(11, "0")}`, class_id: c.body.id, key_hash: `x${i}`, name, summary: JSON.stringify({ v: 1, wpm: 52 - i * 3.4, acc: 97 - i * 0.8, mins: 48 - i * 5, done: i < 5 ? doneOf(w1) : null, lessons: 30 - i * 3, keys: [{ k: "q", acc: 82 - i, wpm: 31 }, { k: "z", acc: 85, wpm: 33 }] }), week: monday(), at: iso(0.4), joined_at: iso(20) }));
  ["Bright Pine", "Quiet Fern", "Small Oak"].forEach((name, i) => put("family_members", { id: `member${String(i).padStart(10, "0")}`, family_id: f.body.id, user_id: null, key_hash: `y${i}`, name, summary: JSON.stringify({ v: 1, wpm: 48 - i * 9, acc: 96 - i, mins: 40 - i * 11, done: i ? null : doneOf(w2) }), week: monday(), at: iso(0.4), joined_at: iso(20) }));
  const file = join(svc.state, "people.sql");
  writeFileSync(file, lines.join("\n"));
  const cwd = join(root, "workers", "api");
  const ran = spawnSync(process.execPath, [join(cwd, "node_modules", "wrangler", "bin", "wrangler.js"), "d1", "execute", "guerillatype", "--local", "--persist-to", svc.state, "--file", file], { cwd, env: { ...process.env, CI: "1", WRANGLER_SEND_METRICS: "false" }, encoding: "utf8" });
  if (ran.status) throw new Error("the made-up people were not written: " + (ran.stdout + ran.stderr).slice(-900));
  for (const [m, u, b] of [["POST", `/groups/${gid}/bracket`, { handicap: false }], ["POST", `/groups/${gid}/relay`, {}], ["PUT", "/rival", { on: true }]]) {
    const r = await call(m, u, b);
    if (r.status >= 400) throw new Error(`${u} answered ${r.status}: ${JSON.stringify(r.body)}`);
  }
  const pages = [["you", "/menu/you/"], ["compete", "/menu/compete/"], ["friends", "/you/friends/"], ["friends-people", "/you/friends/people/"], ["friends-discover", "/you/friends/discover/"], ["inbox", "/you/inbox/"], ["messages", "/you/messages/"], ["account", "/you/account/"], ["passkeys", "/you/account/passkeys/"], ["page", "/you/page/"], ["profile", `/u/${me.handle}/`], ["profile-other", `/u/${others[0].handle}/`], ["books", "/you/books/"], ["service-book", "/you/service/"], ["pay-book", "/you/pay/"], ["rival", "/you/rival/"], ["teams", "/teams/"], ["camps", "/camps/"], ["camp-race", "/camps/race/?id=race000000000001"], ["camp-reading", `/camps/reading/?group=${gid}`], ["camp-league", "/camp-league/"], ["camp-boss", `/camp-boss/?group=${gid}`], ["bracket", `/bracket/?g=${gid}`], ["relay", `/relay/?g=${gid}`], ["your-groups", "/together/"], ["classes", "/classes/"], ["class", `/classes/class/?id=${c.body.id}`], ["families", "/families/"], ["family", `/families/family/?id=${f.body.id}`], ["leaderboards", "/leaderboards/"], ["lb-games", "/leaderboards/games/"], ["lb-flags", "/leaderboards/flags/"], ["lb-endless", "/leaderboards/endless/"], ["lb-service", "/leaderboards/service/"], ["most-improved", "/most-improved/"], ["weekly-hour", "/weekly-hour/"], ["ranked", "/ranked/"], ["rating", "/rating/"], ["leagues", "/rating/#week"], ["totals", "/totals/"], ["site-book", "/site-book/"], ["progress-link", "/you/progress-link/"], ["race", "/race/"], ["people-like-you", "/stats/#people-like-you"], ["who", "/who/"], ["vote", "/board/vote/"]];
  const state = await ctx.storageState({ indexedDB: true });
  await ctx.close();
  return { me, others, pages, state };
}
