#!/usr/bin/env node
/* check-camps: camps (plans/guerrilla-theme.md, item 7, "Camps";
   plans/boards.md, "Camps"; social/camps.js, lib/og/picture.js
   bannerSvg, pages/groups-page.js, the Worker's src/social/groups.ts
   and migration 0070). The service's own rules (a color only from the
   bandanas and only by the maker, the week's totals over the members
   who count, the switch that deletes and keeps nothing, the sweep) are
   tested in workers/api/test/camps.test.ts.

   Node, always:
     A. The rules: a camp's colors are the free bandana colors, in the
        picture page's order, and the site's pick is one of them and
        stays put; the banner is the mark's bandana in that color, with
        ink and paper the theme's; a member's week runs Monday to Sunday
        (time typed and runs from the daily record, the best counted
        run), as the account service's week does; totals add up and
        name nobody; This week's rows.
     B. The account service: migration 0070 is additive (two new
        tables, nothing dropped, renamed or altered), each row gone
        with its camp or account; the tables made on first use too; the
        color checked against the bandanas and set by the maker only;
        the totals over the members who count, the members in codename
        order, never by time; Count me in camp totals an opt-out, on
        unless turned off, which deletes the week's numbers; the routes
        and the sweep.
     C. The site's source: the pages at /camps/, /camps/race/,
        /camps/reading/, /camp-league/ and /camp-boss/, built only with
        accounts, and every old address sent to its new one in
        src/_redirects; the menu row; the banner, This week and the
        members on Camps; the switch at its foot; the guide's and the
        privacy page's words, only with accounts; What's new's entry;
        and no word "group" a visitor reads for this feature.
   The build (when _site is there), in whichever mode it was made:
     D. Accounts off: no camp page and no word of camps in the guide or
        the privacy page. Accounts on: the pages, the redirects, and
        the words.
   Browser (BASE_URL, accounts on; the service is answered by the gate
   itself, with page.route):
     E. Camps signed in: each camp's banner in its color first, then its
        name, This week (time typed, runs, best run, nobody named), the
        members by codename; Banner for the maker, with the eight
        colors, which sends the choice; Count me in camp totals, on,
        which sends its change; a service from before camps: no This
        week and no switch; no "group" anywhere on the page; light and
        dark.

   Usage: node scripts/check-camps.mjs
          BASE_URL=http://127.0.0.1:8765 node scripts/check-camps.mjs */

import { existsSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import * as C from "../src/assets/js/social/camps.js";
import { BANDANAS, MARK_BANDANA, bannerSvg } from "../lib/og/picture.js";
import { DEFAULT_PICTURE_BANDS } from "../src/assets/js/util/default-picture.js";
import { GUIDE_ALL_FILE } from "./lib/guide/addresses.mjs";
import { competePart } from "./lib/guide-compete.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const SITE = join(ROOT, "_site");
const B = (process.env.BASE_URL || "").replace(/\/$/, "");
let pass = 0, fail = 0;
const chk = (ok, n, x = "") => {
  console.log(`  ${ok ? "PASS" : "FAIL"}  ${n}${ok || !x ? "" : "  -- " + String(x).slice(0, 400)}`);
  ok ? pass++ : fail++;
};
const read = (p) => readFileSync(join(ROOT, p), "utf8").replace(/\r\n/g, "\n");
const squash = (s) => s.replace(/\s+/g, " ");
const DASH = /[–—]/;
const GROUP = /\bgroups?\b/i;

/* The pages that moved, and where to. */
const MOVED = [["/groups/", "/camps/"], ["/groups/race/", "/camps/race/"], ["/groups/reading/", "/camps/reading/"], ["/group-league/", "/camp-league/"], ["/group-boss/", "/camp-boss/"]];
const TEMPLATES = { "src/groups.njk": "/camps/", "src/groups-race.njk": "/camps/race/", "src/groups-reading.njk": "/camps/reading/", "src/group-league.njk": "/camp-league/", "src/groups-boss.njk": "/camp-boss/" };

/* A template's words a visitor reads: its title and description, and
   the rest with comments, tags and attributes taken out. */
function templateWords(src) {
  const front = (src.match(/^---[\s\S]*?\n---/) || [""])[0];
  const said = [...front.matchAll(/(?:title|description):\s*"([^"]*)"/g)].map((m) => m[1]);
  const body = src.slice(front.length).replace(/\{#[\s\S]*?#\}/g, " ").replace(/<[^>]*>/g, " ").replace(/\{%[\s\S]*?%\}/g, " ");
  /* Inside {{ }}: only its quoted words, not paths, ids or names. */
  const calls = [...body.matchAll(/\{\{([\s\S]*?)\}\}/g)].flatMap((m) => [...m[1].matchAll(/"([^"]*)"/g)].map((q) => q[1])).filter((q) => / /.test(q) || /^[A-Z]/.test(q));
  const text = body.replace(/\{\{[\s\S]*?\}\}/g, " ");
  return [...said, ...calls, text].join(" ");
}
/* A script's words a visitor reads: its quoted strings with a space or
   a capital, outside comments, with ${...} taken out. */
function scriptWords(src) {
  const code = src.replace(/\/\*[\s\S]*?\*\//g, " ").replace(/^\s*\/\/.*$/gm, " ");
  const out = [];
  for (const m of code.matchAll(/"([^"\n]*)"|`([^`]*)`/g)) {
    const s = (m[1] ?? m[2] ?? "").replace(/\$\{[^}]*\}/g, " ");
    if (/^[./#[<]/.test(s) || /glist|data-|class=|^[a-z0-9_:.-]*$/.test(s)) continue;
    if (/[A-Za-z]{2,} [A-Za-z]{2,}/.test(s) || /^[A-Z][a-z]/.test(s)) out.push(s);
  }
  return out;
}

console.log("\n## A. The rules");
{
  const free = BANDANAS.filter((b) => b.color && !b.tier);
  chk(JSON.stringify(C.CAMP_COLOR_IDS) === JSON.stringify(free.map((b) => b.id)) && JSON.stringify(C.CAMP_COLORS.map((c) => c.name)) === JSON.stringify(free.map((b) => b.name)),
    "a camp's colors are the free bandana colors, by their names, in the picture page's order", C.CAMP_COLOR_IDS.join());
  chk(JSON.stringify(C.CAMP_COLOR_IDS) === JSON.stringify(DEFAULT_PICTURE_BANDS), "the same list the default pictures draw from");
  chk(!C.isCampColor("own") && !C.isCampColor("#ff0000") && !C.isCampColor(null) && C.isCampColor("teal"), "the mark's own bandana, a hex color or nothing is no camp's color");
  const ids = ["a1b2c3d4e5f6", "zzzzzzzzzzzz", "000000000000", "Qx9-Lm2_p0aa", ""];
  chk(ids.every((id) => C.isCampColor(C.defaultCampColor(id)) && C.defaultCampColor(id) === C.defaultCampColor(id)), "the site's pick is a bandana color, and the same each time for the same camp");
  const spread = new Set(Array.from({ length: 200 }, (_, i) => C.defaultCampColor(`camp${i}x${i * 7}`)));
  chk(spread.size === C.CAMP_COLOR_IDS.length, "and every color is picked for some camp", [...spread].join());
  chk(C.campColor("abc", "pink") === "pink" && C.campColor("abc", "own") === C.defaultCampColor("abc") && C.campColor("abc", undefined) === C.defaultCampColor("abc"), "a chosen color wins; anything else is the site's pick");
  const svg = bannerSvg({ band: "teal", label: "Calm Elk's banner, teal" });
  const teal = BANDANAS.find((b) => b.id === "teal").color;
  const fills = [...svg.matchAll(/fill="([^"]+)"/g)].map((m) => m[1]);
  chk(svg.includes(`data-banner="teal"`) && fills.includes(teal) && fills.filter((f) => /^#/.test(f)).every((f) => f === teal),
    "the banner is the bandana in the camp's color, and no other fixed color", fills.join());
  chk(/stroke="var\(--pic-ink, #111\)"/.test(svg) && fills.includes("var(--pic-paper, #fff)"), "its edge is the theme's ink and its fold the theme's paper (CLAUDE.md)");
  chk(MARK_BANDANA.every(([id]) => svg.includes(`data-part="${id}"`)) && /role="img" aria-label="Calm Elk's banner, teal"/.test(svg) && /aria-hidden="true"/.test(bannerSvg({ band: "red" })),
    "it is the mark's whole bandana, named for a screen reader when it has words, hidden when not");
  chk(bannerSvg({ band: "own" }).includes(`data-banner="red"`) && bannerSvg({ band: "nonsense" }).includes(`data-banner="red"`), "a band with no color draws the first color");

  /* The week: Monday to Sunday, on the device's calendar, as the daily
     goal and the field report count it. */
  const P = {
    daily: {
      "2026-11-22": { timeMs: 3600e3, sessions: 9 },   // Sunday before
      "2026-11-23": { timeMs: 600e3, sessions: 3 },    // Monday
      "2026-11-29": { timeMs: 300e3, sessions: 2 },    // Sunday
      "2026-11-30": { timeMs: 900e3, sessions: 4 },    // next Monday
    },
    sessions: [
      { at: new Date(2026, 10, 22, 20).toISOString(), wpm: 120, chars: 300 },
      { at: new Date(2026, 10, 23, 9).toISOString(), wpm: 61.37, chars: 300 },
      { at: new Date(2026, 10, 29, 9).toISOString(), wpm: 70.04, chars: 300 },
      { at: new Date(2026, 10, 29, 10).toISOString(), wpm: 150, chars: 300, suspect: true },
      { at: new Date(2026, 10, 29, 11).toISOString(), wpm: 140, chars: 0 },
      { at: new Date(2026, 10, 30, 9).toISOString(), wpm: 55, chars: 300 },
    ],
  };
  const sun = C.memberWeek(P, new Date(2026, 10, 29, 23, 30));
  chk(sun.secs === 900 && sun.runs === 5 && sun.best === 70, "Sunday night counts Monday to Sunday: time typed, runs and the best counted run", JSON.stringify(sun));
  const mon = C.memberWeek(P, new Date(2026, 10, 30, 12));
  chk(mon.secs === 900 && mon.runs === 4 && mon.best === 55, "Monday starts a new week", JSON.stringify(mon));
  const none = C.memberWeek({}, new Date(2026, 10, 25));
  chk(none.secs === 0 && none.runs === 0 && none.best === null, "a week with nothing typed is nothing");
  chk(C.memberWeek({ daily: { "2026-11-24": { timeMs: 9e9, sessions: 9e9 } } }, new Date(2026, 10, 24)).secs === C.WEEK_SECS, "no more than a week's seconds");
  chk(sun.week === "2026-11-23" && mon.week === "2026-11-30", "the week says which Monday it was counted from", `${sun.week} ${mon.week}`);
  const svc = read("workers/api/src/social/groups.ts");
  chk(/const back = \(d\.getUTCDay\(\) \+ 6\) % 7;/.test(svc) && /const back = \(now\.getDay\(\) \+ 6\) % 7;/.test(read("src/assets/js/social/camps.js")),
    "the account service's week is the same Monday-to-Sunday rule (weekOf), as time typed always used");

  const t = C.campTotals([{ secs: 900, runs: 4, best: 61.3 }, { secs: 1800, runs: 7, best: 84.5 }, { secs: 0, runs: 0, best: null }, null]);
  chk(JSON.stringify(t) === '{"secs":2700,"runs":11,"best":84.5}', "totals: time and runs add up, the best run is the fastest", JSON.stringify(t));
  chk(JSON.stringify(Object.keys(t)) === '["secs","runs","best"]', "and nobody is named in them");
  chk(JSON.stringify(C.totalsRows(t)) === '[["Time typed","45 min"],["Runs","11"],["Best run","84.50 wpm"]]', "This week: Time typed, Runs, Best run", JSON.stringify(C.totalsRows(t)));
  chk(JSON.stringify(C.totalsRows({ secs: 0, runs: 0, best: null })) === '[["Time typed","None yet"]]' && C.totalsRows(null).length === 0, "a count is shown only once there is one to count; no totals, no rows");
  chk(C.timeText(3700) === "1 hr 1 min" && C.timeText(30) === "Under a minute" && C.timeText(0) === "None yet", "time as each member's is written");
}

console.log("\n## B. The account service");
{
  const file = "workers/api/migrations/0070_camps.sql";
  const mig = existsSync(join(ROOT, file)) ? read(file) : "";
  const sql = mig.replace(/--.*$/gm, "");
  chk(/CREATE TABLE IF NOT EXISTS camp_colors \(/.test(sql) && /CREATE TABLE IF NOT EXISTS camp_week \(/.test(sql), "migration 0070 makes two new tables");
  chk(!/\b(DROP|ALTER|RENAME)\b/i.test(sql) && !/^\s*(DELETE|UPDATE|INSERT|REPLACE)\b/im.test(sql) && (sql.match(/CREATE TABLE/g) || []).length === 2 && !/CREATE TABLE IF NOT EXISTS (friend_groups|group_members|week_time|opt_outs)\b/.test(sql),
    "and is additive: nothing dropped, renamed, altered or rewritten, no table of before touched");
  chk(/REFERENCES friend_groups\(id\) ON DELETE CASCADE/.test(sql) && /REFERENCES users\(id\) ON DELETE CASCADE/.test(sql), "a color goes with its camp, a week with its account");
  const migs = existsSync(join(ROOT, "workers/api/migrations")) ? (await import("node:fs")).readdirSync(join(ROOT, "workers/api/migrations")).filter((f) => /^0070_/.test(f)) : [];
  chk(migs.length === 1, "one migration numbered 0070", migs.join());
  const svc = read("workers/api/src/social/groups.ts");
  chk(/CREATE TABLE IF NOT EXISTS camp_colors/.test(svc) && /CREATE TABLE IF NOT EXISTS camp_week/.test(svc) && /export async function ensureCamps/.test(svc), "the tables are made on first use as well, so a service ahead of its migration answers");
  const put = svc.slice(svc.indexOf("export async function putColor"), svc.indexOf("export async function putCounting"));
  chk(/if \(!isCampColor\(body\.color\)\) throw new HttpError\(400, "bad_color"/.test(put) && /if \(g\.owner_id !== user\.id\) throw notOwner\(\)/.test(put), "a color only from the bandanas, chosen only by the camp's maker");
  const list = svc.slice(svc.indexOf("export async function list"), svc.indexOf("export async function create"));
  chk(/ORDER BY u\.handle`/.test(list) && !/ORDER BY secs DESC/.test(list), "the members come in codename order, never ranked by time");
  chk(/campTotals\(counted\.map/.test(list) && /p\.joined && p\.counts/.test(list) && /notOptedOut\("m\.user_id", "camp_totals"\)/.test(list) && /color: campColor\(g\.id, g\.color\), totals/.test(list),
    "each camp goes out with its color and its totals over the members who count");
  chk(/secs: p\.counts && p\.id === user\.id \? p\.secs : null/.test(list) && /counting/.test(list), "nobody is sent another member's minutes, and the viewer is told where they stand");
  chk(/fire: fireFor\(g, counted\)/.test(list) && !/blocks b WHERE[\s\S]*AND NOT EXISTS/.test(list), "the fire is counted over everyone in the camp, whoever looks");
  const fsql = read("workers/api/migrations/0125_camp_fire.sql").replace(/--.*$/gm, "");
  chk(/CREATE TABLE IF NOT EXISTS camp_fire \(/.test(fsql) && !/\b(DROP|ALTER|INSERT|UPDATE)\b/i.test(fsql.replace("ON DELETE CASCADE", "")) && !/user_id|handle/.test(fsql) && /REFERENCES friend_groups\(id\) ON DELETE CASCADE/.test(fsql), "migration 0125 makes one table of the camp's totals, names nobody, and goes with its camp");
  chk(/DELETE FROM camp_fire WHERE group_id = \?/.test(svc) && /closeFires\(env, weekOf\)/.test(svc), "closing a camp deletes its fire, and the sweep closes each week");
  const counting = svc.slice(svc.indexOf("export async function putCounting"), svc.indexOf("/* A member's runs"));
  chk(/setOptOut\(env, user\.id, "camp_totals", !body\.on\)/.test(counting) && /DELETE FROM week_time WHERE user_id = \?/.test(counting) && /DELETE FROM camp_week WHERE user_id = \?/.test(counting),
    "Count me in camp totals is an opt-out, on unless turned off; off deletes the week's numbers");
  const time = svc.slice(svc.indexOf("export async function putTime"), svc.indexOf("export async function putColor"));
  chk(/if \(await optedOut\(env, user\.id, "camp_totals"\)\) return json\(\{ ok: true, kept: false \}/.test(time) && /Math\.min\(runs, MAX_WEEK_RUNS\)/.test(time), "and keeps nothing while off; runs and speeds are capped");
  chk(/"camp_totals"/.test(read("workers/api/src/social/defaults.ts")), "the switch is one of the opt-outs everything-on keeps");
  const idx = read("workers/api/src/index.ts");
  chk(idx.includes('pathname === "/groups/counting") return groups.putCounting') && idx.includes('match(pathname, "/groups/:id/color")') && idx.indexOf('"/groups/:id/color"') < idx.indexOf('match(pathname, "/groups/:id")'), "PUT /groups/counting and PUT /groups/:id/color are routed");
  chk(/await sweepCampWeeks\(env\);/.test(read("workers/api/src/sweep.ts")) && /DELETE FROM camp_week WHERE week < \?/.test(svc), "the sweep deletes a week's runs when it deletes its time");
  chk(/DELETE FROM camp_colors WHERE group_id = \?/.test(svc), "closing a camp deletes its color");
  chk(existsSync(join(ROOT, "workers/api/test/camps.test.ts")), "the service's tests are there");
  const msgs = [...svc.matchAll(/new HttpError\(\d+, "\w+", [`"]([^`"]+)[`"]/g)].map((m) => m[1]);
  const games = ["group-games.ts", "group-races.ts", "group-readings.ts", "group-league.ts", "bracket.ts", "relay.ts", "shared-boss.ts"].flatMap((f) => [...read(`workers/api/src/social/${f}`).matchAll(/new HttpError\(\d+, "\w+", [`"]([^`"]+)[`"]/g)].map((m) => m[1]));
  const said = [...msgs, ...games].filter((m) => GROUP.test(m));
  chk(!said.length, "no answer of the service says group", said.join(" | "));
}

console.log("\n## The fire");
{
  const F = await import("../src/assets/js/social/camp-fire.js"), S = await import("../src/assets/js/social/camp-scene.js");
  chk(F.fireMins([600, 9000]) === 50 && F.fireMins([]) === 0 && F.fireMins([-5, "x", 60]) === 1, "forty minutes at most count from anyone");
  chk(F.fireGoal([], 0) === 20 && F.fireGoal([], 3) === 60 && F.fireGoal([50, 50], 5) === 55 && F.fireGoal([500], 3) === 60 && F.fireGoal([1], 9) === 20, "the goal is a tenth over the usual week, 20 at least, and 20 for each who types at most");
  const bad = [];
  for (let goal = 20; goal <= 240; goal++) { let was = 0; for (let m = 0; m <= goal; m++) { const f = F.fireOf(m, goal); if (f.logs < was || f.parts.some((x) => !(x >= 0 && x <= 1)) || (m >= 20) !== (f.logs > 0)) bad.push([goal, m]); was = f.logs; } if (was !== 3) bad.push([goal, "goal"]); }
  chk(!bad.length, "twenty minutes light the first log and the goal the third, whatever the goal", JSON.stringify(bad.slice(0, 4)));
  chk(F.GROWN.every((g, i) => !i || g.at > F.GROWN[i - 1].at) && F.grownBy(13).length === 4 && F.nextGrown(52) === null, "the camp only grows");
  const worst = [];
  for (const logs of [0, 1, 2, 3]) for (const lit of [0, 14, 60]) for (const people of [1, 2, 8]) { const v = S.campScene({ logs, lit, people, years: 3 }); if (/NaN|undefined/.test(v) || (v.match(/clip-path="url/g) || []).length !== Math.min(people, S.SEATS.wide) + Math.min(people, S.SEATS.tall)) worst.push([logs, lit, people]); }
  chk(!worst.length, "the picture draws at every strength, age, and size of camp", JSON.stringify(worst.slice(0, 4)));
  chk(!/\bmins?\b.*handle|handle.*\bmins?\b/.test(read("src/assets/js/social/camp-fire.js").replace(/\/\*[\s\S]*?\*\//g, "")), "and its words give nobody's minutes");
}

console.log("\n## C. The site's source");
{
  for (const [tpl, url] of Object.entries(TEMPLATES)) {
    const src = read(tpl);
    chk(src.includes(`data.site.accounts.enabled ? "${url}" : false`), `${tpl} is built at ${url}, only with accounts`);
  }
  const redirects = read("src/_redirects").split("\n").map((l) => l.trim().split(/\s+/));
  for (const [from, to] of MOVED) {
    const bare = from.replace(/\/$/, "");
    chk([from, bare].every((f) => redirects.some((r) => r[0] === f && r[1] === to && r[2] === "301")), `${from} still reaches ${to}`);
  }
  const nav = read("src/_data/navigation.js");
  chk(/\{ label: "Camps", href: "\/camps\/", searchOnly: true/.test(nav) && /\{ label: "Together", href: "\/together\/", panel: "People"/.test(nav) && !/label: "Groups"/.test(nav), "the menu's row is Together, and search still finds Camps, at /camps/");
  const page = read("src/assets/js/pages/groups-page.js");
  chk(/const out = \[art, h, line, said, now\];/.test(page) && /sec\.append\(\.\.\.top, totals, week, ul\)/.test(page) && /campWords\(\{ name: g\.name/.test(page), "each camp opens with its picture, said in words, then its name and the one thing to do");
  chk(/totalsRows\(g\.totals, /.test(page) && /th\.textContent = "This week";/.test(page) && /wh\.textContent = "Members";/.test(page) && /\.sort\(byName\)/.test(page) && !/most first/.test(page),
    "This week holds the camp's totals; Members are by codename, nobody ranked");
  chk(/for \(const c of CAMP_COLORS\)/.test(page) && /m\.setCampColor\(target\.id, c\.id\)/.test(page) && /button\("Banner", \(\) => openColor\(g\)\)/.test(page), "Banner, for the maker, offers the bandana colors and sends the choice");
  chk(/m\.putWeekTime\(memberWeek\(getActive\(\)\)\)/.test(page) && /m\.setCounting\(want\)/.test(page), "this browser sends its week, and the switch its change");
  /* A keeper's deleted account leaves the camp to the others, and says so. */
  const del = read("workers/api/src/auth/routes.ts");
  chk(del.indexOf("...passOnStatements(env, user.id)") > 0 && del.indexOf("...passOnStatements(env, user.id)") < del.indexOf("DELETE FROM users WHERE id = ?"),
    "deleting an account passes its camps on, in the same batch and before the account goes");
  chk(["src/assets/js/pages/account-panel.js", "src/_includes/partials/guide/signing-out-and-deleting-an-account.md"].every((f) => read(f).includes("A camp you made passes to another member.")),
    "the delete dialog and the guide say what becomes of a camp");
  const put = read("workers/api/src/social/groups.ts");
  chk(/"bad_week"/.test(put) && /secs = excluded\.secs, at = excluded\.at\s+WHERE excluded\.secs > secs/.test(put) && /runs = MAX\(runs, excluded\.runs\)/.test(put),
    "the service files a week under the browser's Monday, and never makes one smaller");
  /* The week goes after a run on any page, not only from Camps. */
  const send = read("src/assets/js/social/week-send.js");
  chk(/inGroupFor\(s\.user\.id\)/.test(send) && /name: "camp"/.test(send) && /api\.putWeekTime\(memberWeek\(getActive\(\)\), keepalive\)/.test(send) && /"gt:run-recorded", \(\) => soon\("camp"\)/.test(send) && /"speaks_not"\) throw e/.test(send),
    "a member's run owes the camps their week, and a profile that does not speak owes nothing");
  chk(/import\("\.\/social\/week-send\.js"\)\.then\(\(m\) => m\.bootWeekSend\(\)\)/.test(read("src/assets/js/main.js")) && /wentNow\("camp"\)/.test(page),
    "every signed-in page loads it, and Camps' own send counts");
  chk(read("src/privacy.md").includes("`tt:owed`"), "the privacy page names what this browser keeps of it");
  chk(/class(Name)? = "glist__footnote grp__status"/.test(page) && /h, line, said, now/.test(page) && /scrollIntoView\(\{ block: "nearest"/.test(page) && /say\(m\.raceErrorText\(e\), g\.id\)/.test(page),
    "a message about one camp shows inside it, under its name, and in view");
  const tpl = read("src/groups.njk");
  chk(/id="camps-counting"/.test(tpl) && /Count me in camp totals/.test(tpl) && /id="camps-counting-on" checked/.test(tpl) && /id="camps-color"/.test(tpl), "Camps has the Banner sheet and Count me in camp totals, on");
  /* No "group" a visitor reads, for this feature. */
  const tplWords = Object.keys(TEMPLATES).concat(["src/bracket.njk", "src/relay.njk"]).map((f) => [f, templateWords(read(f))]).filter(([, w]) => GROUP.test(w));
  chk(!tplWords.length, "no page of camps says group", tplWords.map(([f, w]) => `${f}: ${(w.match(/.{0,40}\bgroups?\b.{0,40}/i) || [""])[0]}`).join(" | "));
  const scripts = ["pages/groups-page.js", "pages/group-race-page.js", "pages/group-reading-page.js", "pages/group-league-page.js", "pages/boss-page.js", "pages/bracket-page.js", "pages/relay-page.js",
    "net/groups-api.js", "social/group-league.js", "social/shared-boss.js", "social/push-rules.js", "pages/inbox-page.js", "pages/duel-run.js", "pages/find-friends.js", "pages/leaderboards-time-skill.js"];
  const scriptSaid = scripts.flatMap((f) => scriptWords(read(`src/assets/js/${f}`)).filter((s) => GROUP.test(s)).map((s) => `${f}: ${s.slice(0, 80)}`));
  chk(!scriptSaid.length, "no script of camps, the Field Post or a notification says group", scriptSaid.join(" | "));
  const guideParas = ["camps", "camp-league", "camp-races-brackets-and-relays", "a-shared-boss"].map(competePart);
  chk(guideParas.length === 4 && guideParas.every((l) => !GROUP.test(l)), "the guide's four camp articles say camp", guideParas.map((l) => l.slice(0, 30)).join(" | "));
  const camps = squash(guideParas[0] || "");
  chk(/Each has a banner, its bandana in the camp's color/.test(camps) && /This week: the camp's runs and best run since Monday/.test(camps) && /Any 20 minutes since Monday, from everyone together, light the first log/.test(camps) && /with no one named or ranked/.test(camps) && /Count me in camp totals, at the foot of Camps, is on until you turn it off/.test(camps),
    "the guide says the banner, This week, and the switch");
  const priv = read("src/privacy.md");
  const para = (priv.match(/\*\*Camps\.\*\*[^\n]+/) || [""])[0];
  chk(para && priv.indexOf(para) > priv.indexOf('id="if-you-sign-in"') && priv.indexOf(para) < priv.indexOf("{% endif %}## Cookies"), "the privacy page's paragraph on camps, only with accounts");
  chk(/banner's color/.test(para) && /time typed, its runs, and the speed of its best run, added up with nobody named/.test(para) && /Count me in camp totals/.test(para) && /deletes your week's numbers at once/.test(para) && !GROUP.test(para),
    "and it says what is kept, who sees it, and how to turn it off");
  chk(/Count me in camp totals is at the foot of the Camps page/.test(priv), "Turn off what others see names the switch");
  const priParas = priv.split("\n").filter((l) => /^\*\*(The camp league|Brackets and relays|A shared boss)\.\*\*/.test(l));
  chk(priParas.length === 3 && priParas.every((l) => !GROUP.test(l)), "the privacy page's other camp paragraphs say camp");
  const entryFile = "src/changelog/release-camps.md";
  const entry = existsSync(join(ROOT, entryFile)) ? read(entryFile) : (await import("node:fs")).readdirSync(join(ROOT, "src/changelog")).map((f) => read(`src/changelog/${f}`)).find((s) => /^title: "?Camps/m.test(s)) || "";
  chk(/^accounts: true$/m.test(entry) && /^date: 2026-11-24$/m.test(entry) && !/Apple/.test(entry) && !DASH.test(entry) && !/service|gate|deploy|migration|table/i.test(entry) && /^- New: /m.test(entry),
    "What's new's entry: about accounts, in the site's voice, naming no one", entry.slice(0, 200));
  chk(!GROUP.test(entry.split("\n").filter((l) => /^- /.test(l) || /^title:/.test(l)).join(" ")), "and it says camp, never group", entry.slice(0, 200));
}

/* ================================================================ build */
const built = existsSync(join(SITE, "index.html"));
const apiOf = (html) => {
  const tag = (html.match(/<meta\b[^>]*\bname=["']?gt-api["']?[^>]*>/i) || [])[0];
  if (!tag) return null;
  const m = tag.match(/\bcontent=(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i);
  const v = m && (m[1] ?? m[2] ?? m[3]);
  return v ? v.replace(/\/$/, "") : null;
};
let API = null;
if (!built) {
  console.log("\n(no _site: the build checks D and the browser checks E are skipped)");
} else {
  const site = (p) => readFileSync(join(SITE, p), "utf8");
  API = apiOf(site("index.html"));
  console.log(`\n## D. The build, with accounts ${API ? "on" : "off"}`);
  const text = (html) => squash(html.replace(/<script[\s\S]*?<\/script>/g, " ").replace(/<[^>]+>/g, " ").replace(/&#39;|&#x27;/g, "'"));
  const guide = text(site(GUIDE_ALL_FILE)), priv = text(site("privacy/index.html"));
  const built301 = existsSync(join(SITE, "_redirects")) ? site("_redirects") : "";
  chk(MOVED.every(([from, to]) => built301.includes(`${from} ${to} 301`)), "the built _redirects sends every old address to its new one");
  if (!API) {
    chk(MOVED.every(([, to]) => !existsSync(join(SITE, to, "index.html"))), "no camp page is built");
    chk(!/Count me in camp totals|camp race|camp league|\bCamps\b/.test(guide + priv), "and the guide and the privacy page say nothing of camps");
  } else {
    chk(MOVED.every(([, to]) => existsSync(join(SITE, to, "index.html"))), "every camp page is built at its new address");
    chk(MOVED.every(([from]) => !existsSync(join(SITE, from, "index.html"))), "and nothing at an old one, which the redirects answer");
    const html = site("camps/index.html");
    const ids = [...html.matchAll(/\sid="?([\w-]+)"?/g)].map((m) => m[1]);
    chk(ids.length === new Set(ids).size, "no id twice on Camps", ids.filter((x, i) => ids.indexOf(x) !== i).slice(0, 5).join(" "));
    chk(/<title>Camps\b/.test(html) && /Count me in camp totals/.test(html), "Camps is titled Camps and has the switch");
    chk(/Count me in camp totals/.test(guide) && /Count me in camp totals/.test(priv), "the guide and the privacy page say how to turn it off");
    const words = MOVED.map(([, to]) => text(site(`${to.slice(1)}index.html`).replace(/<header class="site-header"[\s\S]*?<\/header>|<footer[\s\S]*?<\/footer>|<nav[\s\S]*?<\/nav>/g, " "))).join(" ");
    chk(!GROUP.test(words), "no camp page says group", (words.match(/.{0,40}\bgroups?\b.{0,40}/i) || [""])[0]);
  }
}

/* The other buttons that delete for others, or cannot be taken back. */
console.log("\n## What deletes asks first");
for (const [file, call, typed] of [
  ["groups-page", "act((m) => m.leaveGroup(", true], ["groups-page", "act((m) => m.removeMember(", true], ["boss-page", "m.stopBoss(", true], ["group-reading-page", "m.stopReading(", true],
  ["group-league-page", "m.setLeague(", true], ["bracket-page", "m.leaveBracket(", false], ["relay-page", "m.leaveRelay(", false],
  ["classes-page", "m.closeClass(", true], ["classes-page", "m.removePupil(", true], ["class-join-page", "m.leaveClass(", true],
  ["families-page", "m.closeFamily(", true], ["families-page", "m.removeMember(", true], ["family-join-page", "m.leaveKeyed(", true],
]) {
  const src = read(`src/assets/js/pages/${file}.js`);
  const at = [];
  for (let i = src.indexOf(call); i >= 0; i = src.indexOf(call, i + 1)) at.push(src.slice(Math.max(0, i - 1100), i));
  const bare = at.filter((b) => { const c = b.lastIndexOf("confirmModal({"); return c < 0 || (typed && !/typed: "/.test(b.slice(c))); });
  chk(at.length > 0 && !bare.length, `${file}: ${call.replace(/^act\(\(m\) => /, "")}...) comes after the site's own question${typed ? ", with a typed word" : ""}`, `${at.length} found, ${bare.length} without`);
}

/* ================================================================ browser */
if (B && built && API) {
  console.log("\n## E. In a browser, against a stand-in service");
  const { chromium } = await import("./lib/gate-browser.mjs");
  const browser = await chromium.launch();
  const errors = [];
  const cors = { "access-control-allow-origin": new URL(B).origin, "access-control-allow-credentials": "true", "access-control-allow-headers": "Content-Type", "access-control-allow-methods": "GET,POST,PUT,DELETE" };
  const OLD = { status: 404, body: { error: "not_found", message: "No such endpoint." } };
  const session = () => JSON.stringify({ user: { id: "u-1", handle: "QuietOtter" }, expiresAt: new Date(Date.now() + 864e5).toISOString(), lastVerifiedAt: new Date().toISOString() });
  const CAMPS = (o = {}) => ({
    week: "2026-11-23", invites: [], counting: true,
    groups: [
      { id: "g-1", name: "Calm Elk", mine: true, color: "teal", totals: { secs: 9000, runs: 41, best: 88.4 }, fire: { mins: 68, goal: 100, lit: 14, founded: "2026-01-10" }, league: true, bracket: "none", relay: "none",
        members: [{ handle: "QuietOtter", pic: null, secs: 3600, me: true }, { handle: "BraveFinch", pic: null, secs: null, me: false }, { handle: "KeenLynx", pic: null, secs: null, me: false }], invited: [] },
      { id: "g-2", name: "Amber Fox", mine: false, color: "orange", totals: { secs: 0, runs: 0, best: null }, fire: { mins: 0, goal: 40, lit: 0, founded: "2026-12-01" },
        members: [{ handle: "QuietOtter", pic: null, secs: 0, me: true }, { handle: "MossyHeron", pic: null, secs: null, me: false }] },
    ],
    ...o,
  });
  const strip = (g) => { const { color, totals, fire, ...rest } = g; return rest; };

  async function open(answer, { theme = "light", width = 390 } = {}) {
    const ctx = await browser.newContext({ viewport: { width, height: 900 }, serviceWorkers: "block" });
    await ctx.addInitScript((t) => { try { localStorage.setItem("tt:theme", t); } catch {} }, theme);
    const p = await ctx.newPage();
    p.on("pageerror", (e) => errors.push(String(e).slice(0, 200)));
    const asked = [];
    await p.route(`${API}/**`, async (r) => {
      const req = r.request();
      if (req.method() === "OPTIONS") return r.fulfill({ status: 204, headers: cors });
      const u = new URL(req.url());
      const send = (out) => r.fulfill({ status: out.status || 200, contentType: "application/json", headers: cors, body: JSON.stringify(out.body) });
      if (u.pathname === "/auth/me") return send({ body: { user: { id: "u-1", handle: "QuietOtter" }, expiresAt: new Date(Date.now() + 864e5).toISOString() } });
      if (u.pathname === "/friends/state") return send({ body: { states: {} } });
      if (u.pathname === "/friends") return send({ body: { following: [], followers: [] } });
      if (/^\/groups(\/|$)/.test(u.pathname)) {
        const body = req.postData() ? JSON.parse(req.postData()) : null;
        asked.push(`${req.method()} ${u.pathname}${req.method() === "DELETE" ? u.search : ""}${body ? " " + JSON.stringify(body) : ""}`);
        const out = answer(req.method(), u.pathname, body);
        if (out) return send(out);
      }
      return send(OLD);
    });
    await p.goto(`${B}/privacy/`, { waitUntil: "load" });
    await p.evaluate((s) => localStorage.setItem("tt:session.v1", s), session());
    await p.goto(`${B}/camps/`, { waitUntil: "load" });
    await p.waitForFunction(() => document.getElementById("groups-list") && document.getElementById("groups-list").getAttribute("aria-busy") === "false", null, { timeout: 10000 }).catch(() => {});
    await p.waitForTimeout(300);
    return { ctx, p, asked };
  }
  const look = (p) => p.evaluate(() => [...document.querySelectorAll("#groups-list > section")].map((s) => ({
    first: s.firstElementChild && s.firstElementChild.className,
    banner: (s.querySelector(".camp-scene") || { dataset: {} }).dataset.camp || null,
    label: (s.querySelector(".camp-scene") || { getAttribute: () => null }).getAttribute("aria-label"),
    logs: (s.querySelector(".camp-scene") || { dataset: {} }).dataset.logs,
    heads: [...s.querySelectorAll(".camp-scene__heads")].filter((e) => getComputedStyle(e).display !== "none").map((e) => e.querySelectorAll(".disc").length),
    now: [...(s.querySelector(".camp-now") || { children: [] }).children].map((e) => e.textContent),
    said: (s.querySelector(".camp-logs p") || {}).textContent,
    band: (() => { const b = [...s.querySelectorAll('.camp-scene__art path')].find((e) => e.getAttribute("fill") === "var(--camp)"); return b ? getComputedStyle(b).fill : null; })(),
    name: (s.querySelector(".grp__name") || {}).textContent,
    week: [...s.querySelectorAll(".grp__totals:not([hidden]) .glist__row")].map((r) => [...r.querySelectorAll(".glist__label, .glist__value")].map((x) => x.textContent.trim()).join(" = ")),
    /* The codename, then its time: the time is a second line under it
       (a .glist__sub inside the label), or "Invited" as a value. */
    members: [...s.querySelectorAll(".grp__week .glist__row")].map((r) => {
      const l = r.querySelector(".glist__label");
      const name = l ? [...l.childNodes].filter((n) => !(n.classList && n.classList.contains("glist__sub"))).map((n) => n.textContent).join("") : "";
      const time = (l && l.querySelector(".glist__sub") || r.querySelector(".glist__value") || {}).textContent || "";
      return [name, time].join(" = ").trim();
    }),
    /* Nothing in a member's row is clipped, cut short or broken inside a
       word: every part fits its own box, and a codename takes one line. */
    clipped: [...s.querySelectorAll(".grp__week .glist__row *")].filter((e) => e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).overflow !== "visible" || getComputedStyle(e).textOverflow === "ellipsis" && e.scrollWidth > e.clientWidth + 1).map((e) => e.className).slice(0, 4),
    broken: [...s.querySelectorAll(".grp__week .person .glist__label")].filter((l) => { const t = [...l.childNodes].find((n) => n.nodeType === 3 && n.textContent.trim()); if (!t) return true; const rg = document.createRange(); rg.selectNodeContents(t); return rg.getClientRects().length > 1; }).map((l) => l.textContent),
    banner_row: (() => { const b = s.querySelector('[data-group-action="banner"]'); return b ? b.textContent.trim() : null; })(),
  })));

  for (const theme of ["light", "dark"]) {
    const answer = (m, path, body) => (path === "/groups" ? { body: CAMPS() } : path === "/groups/time" ? { body: { ok: true, kept: true } } : null);
    const { ctx, p, asked } = await open(answer, { theme });
    const s = await look(p);
    chk(s.length === 2 && s[0].first === "camp-scene" && s[0].banner === "teal" && s[1].banner === "orange" && s[0].label === "Calm Elk. The fire burns on two logs of three. A tent, a kettle, log benches, a lantern, a watchtower, and a teal flag. By the fire: BraveFinch, KeenLynx, and you.",
      `${theme}: each camp opens with its picture, in its color, said in words for a screen reader`, JSON.stringify(s.map((x) => [x.first, x.banner, x.label])));
    chk(s[0].band === "rgb(31, 133, 133)", `${theme}: the band keeps the teal bandana's color`, s[0].band);
    chk(s[0].logs === "2" && s[1].logs === "0" && JSON.stringify([s[0].heads, s[1].heads]) === "[[3],[2]]", `${theme}: the fire burns as the week was typed, with everyone by it`, JSON.stringify(s.map((x) => [x.logs, x.heads])));
    if (theme === "light") {
      chk(JSON.stringify(s[0].week) === JSON.stringify(["Runs = 41", "Best run = 88.40 wpm"]), "This week: runs and best run, nobody named", JSON.stringify(s[0].week));
      chk(!s[1].week.length && s[0].said === "68 of 100 minutes this week. A second tent at 20 weeks lit." && s[1].said === "0 of 40 minutes this week. A kettle at 2 weeks lit.", "the camp's minutes, its goal, and what it grows next", JSON.stringify(s.map((x) => x.said)));
      chk(JSON.stringify(s.map((x) => [x.now[0], x.now[2]])) === JSON.stringify([["Sit by the fire", "Start typing"], ["Light the fire", "Start typing"]]), "one thing to do", JSON.stringify(s.map((x) => x.now)));
      chk(JSON.stringify(s[0].members) === JSON.stringify(["BraveFinch =", "KeenLynx =", "QuietOtter (you) ="]), "Members by codename, and nobody's minutes", JSON.stringify(s[0].members));
      chk(s.every((x) => !x.clipped.length && !x.broken.length), "no member's codename or time is cut short or broken", JSON.stringify(s.map((x) => [x.clipped, x.broken])));
      chk(s[0].banner_row === "BannerTeal" && s[1].banner_row === null, "Banner, with its color, for the camp's maker only", JSON.stringify([s[0].banner_row, s[1].banner_row]));
      chk(await p.isVisible("#camps-counting") && await p.isChecked("#camps-counting-on"), "Count me in camp totals shows, on");
      const sent = asked.find((a) => a.startsWith("PUT /groups/time"));
      chk(!!sent && /"secs":\d+/.test(sent) && /"runs":\d+/.test(sent) && /"best":/.test(sent), "this browser sends its week: time, runs and best run", sent);
      const words = await p.evaluate(() => document.querySelector("main").innerText);
      chk(!GROUP.test(words), "no word group on the page", (words.match(/.{0,40}\bgroups?\b.{0,40}/i) || [""])[0]);
      chk(/\bCamps\b/.test(words) && !/most first/i.test(words), "it says Camps, and ranks nobody");
    }
    await ctx.close();
  }
  {
    let color = "teal", on = true;
    const answer = (m, path, body) => {
      if (m === "PUT" && path === "/groups/g-1/color") { color = body.color; return { body: { ok: true, color } }; }
      if (m === "PUT" && path === "/groups/counting") { on = body.on; return { body: { ok: true, on } }; }
      if (path === "/groups") { const c = CAMPS({ counting: on }); c.groups[0].color = color; return { body: c }; }
      if (path === "/groups/time") return { body: { ok: true, kept: on } };
      return null;
    };
    const { ctx, p, asked } = await open(answer);
    await p.click('[data-group-action="banner"]');
    await p.waitForSelector("#camps-color[open]", { timeout: 5000 }).catch(() => {});
    const rows = await p.$$eval("#camps-colors [data-camp-color]", (bs) => bs.map((b) => [b.dataset.campColor, b.querySelector(".glist__label").textContent, b.getAttribute("aria-pressed"), !!b.querySelector("svg[data-banner]")]));
    chk(JSON.stringify(rows.map((r) => r[0])) === JSON.stringify(C.CAMP_COLOR_IDS) && rows.every((r) => r[3]) && rows.filter((r) => r[2] === "true").map((r) => r[0]).join() === "teal",
      "Banner lists the eight bandana colors, each with its banner, the camp's own marked", JSON.stringify(rows));
    await p.click('#camps-colors [data-camp-color="purple"]');
    await p.waitForTimeout(600);
    await p.waitForFunction(() => /purple now/.test(document.querySelector('[data-camp="g-1"] .grp__status')?.textContent || ""), null, { timeout: 8000 }).catch(() => {});
    chk(asked.includes('PUT /groups/g-1/color {"color":"purple"}') && (await look(p))[0].banner === "purple", "choosing one sends it, and the banner turns purple", asked.join(" | "));
    const said = await p.$eval('[data-camp="g-1"] .grp__status', (e) => { const r = e.getBoundingClientRect(); return { text: e.textContent, role: e.getAttribute("role"), seen: r.height > 0 && r.top >= 0 && r.bottom <= innerHeight }; });
    chk(/banner is purple now\./.test(said.text) && said.role === "status" && said.seen, "and says so inside that camp, in view", JSON.stringify(said));
    await p.click("label:has(#camps-counting-on)");
    await p.waitForTimeout(600);
    for (let i = 0; i < 80 && !asked.includes('PUT /groups/counting {"on":false}'); i++) await p.waitForTimeout(100);
    chk(asked.includes('PUT /groups/counting {"on":false}') && !(await p.isChecked("#camps-counting-on")), "turning off Count me in camp totals sends it", asked.join(" | "));
    chk(/left out of your camps' totals/.test(await p.textContent("#groups-status")), "and says what it does", await p.textContent("#groups-status"));
    const dims = await p.evaluate(() => ({ sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth }));
    chk(dims.sw <= dims.cw, "no sideways scroll at 390 px", JSON.stringify(dims));
    await ctx.close();
  }
  /* What deletes for others, or for good, asks first. */
  {
    const answer = (m, path) => (path === "/groups" ? { body: CAMPS() } : m === "DELETE" ? { body: { ok: true, ...(path === "/groups/g-1" ? { to: "KeenLynx" } : {}) } } : path === "/groups/time" ? { body: { ok: true, kept: true } } : null);
    const { ctx, p, asked } = await open(answer);
    const dels = () => asked.filter((a) => a.startsWith("DELETE"));
    chk(await p.locator("#groups-list button.glist__row", { hasText: /^Close the camp$/ }).count() === 0, "a camp with others in it has no Close the camp, for anyone");
    for (const [name, word, id, says] of [
      ["Leave", "leave", "g-1?pass=1", [/^Leave Calm Elk\?/, /The camp stays, and passes to someone else in it/, /deleted for good/, /You keep your own runs/]],
      ["Leave", "leave", "g-2", [/^Leave Amber Fox\?/, /deleted for good/, /You keep your own runs/, /a new invitation/]],
    ]) {
      const before = dels().length;
      const press = () => p.locator(`[data-camp="${id.slice(0, 3)}"] button.glist__row`, { hasText: new RegExp(`^${name}$`) }).click();
      await press();
      await p.waitForSelector("#confirm-modal[open]", { timeout: 5000 }).catch(() => {});
      const text = await p.evaluate(() => { const d = document.querySelector("#confirm-modal[open]"); return d ? `${d.querySelector("[data-title]").textContent} ${d.querySelector("[data-message]").textContent}` : ""; });
      chk(says.every((r) => r.test(text)), `${name} asks first, saying what goes for good and for whom`, text);
      if (text) await p.click("#confirm-modal [data-cancel]");
      await p.waitForTimeout(200);
      chk(!!text && dels().length === before, `${name}: Cancel deletes nothing`, dels().join(" | "));
      await press();
      await p.fill("#confirm-modal [data-typed-input]", word);
      await p.click("#confirm-modal [data-ok]");
      await p.waitForTimeout(500);
      for (let i = 0; i < 80 && !(dels().length > before); i++) await p.waitForTimeout(100);
      chk(dels().slice(before).join() === `DELETE /groups/${id}`, `${name}: after the typed word, it goes`, dels().join(" | "));
      if (id.includes("pass")) chk(/You left Calm Elk\. KeenLynx keeps it now\./.test(await p.textContent("main")), "and the page says who keeps the camp now");
    }
    await ctx.close();
  }
  /* A camp of one is closed, and says so. */
  {
    const one = CAMPS();
    one.groups = [{ ...one.groups[0], members: one.groups[0].members.filter((x) => x.me) }];
    const { ctx, p, asked } = await open((m, path) => (path === "/groups" ? { body: one } : m === "DELETE" ? { body: { ok: true } } : path === "/groups/time" ? { body: { ok: true, kept: true } } : null));
    await p.locator("#groups-list button.glist__row", { hasText: /^Close the camp$/ }).click();
    await p.waitForSelector("#confirm-modal[open]", { timeout: 5000 }).catch(() => {});
    const text = await p.textContent("#confirm-modal [data-message]");
    chk(/You are the only person in it/.test(text) && /deleted for good/.test(text) && /You keep your own runs/.test(text), "a camp of one: Close the camp says what goes for good", text);
    await p.fill("#confirm-modal [data-typed-input]", "close");
    await p.click("#confirm-modal [data-ok]");
    await p.waitForTimeout(500);
    for (let i = 0; i < 80 && !asked.some((a) => a.startsWith("DELETE")); i++) await p.waitForTimeout(100);
    chk(asked.filter((a) => a.startsWith("DELETE")).join() === "DELETE /groups/g-1", "and closes it", asked.join(" | "));
    await ctx.close();
  }
  /* The maker removes someone, asked first; an invitation is just taken back. */
  {
    const camps = CAMPS();
    camps.groups[0].invited = ["SwiftOtter"];
    const answer = (m, path) => (path === "/groups" ? { body: camps } : m === "DELETE" ? { body: { ok: true } } : path === "/groups/time" ? { body: { ok: true, kept: true } } : null);
    const { ctx, p, asked } = await open(answer);
    const dels = () => asked.filter((a) => a.startsWith("DELETE"));
    chk((await p.locator('[data-group-action="remove"]').count()) === 1, "Remove someone is in the camp you made, and in no other");
    const pick = async (name) => { await p.click('[data-group-action="remove"]'); await p.locator("#groups-pick[open] button.glist__row", { hasText: name }).click(); };
    await p.click('[data-group-action="remove"]');
    const names = await p.locator("#groups-pick[open] button.glist__row").allInnerTexts();
    chk(names.length === 3 && !names.some((n) => /QuietOtter/.test(n)) && /SwiftOtter, invited/.test(names[2]), "it lists the others, then who is invited", names.join(" | "));
    await p.click("#groups-pick [data-closes]");
    await pick("KeenLynx");
    await p.waitForSelector("#confirm-modal[open]", { timeout: 5000 });
    chk(!dels().length && /^Remove KeenLynx from Calm Elk\?$/.test((await p.textContent("#confirm-modal [data-title]")).trim()), "a member is asked about first");
    await p.fill("#confirm-modal [data-typed-input]", "remove");
    await p.click("#confirm-modal [data-ok]");
    await p.waitForTimeout(500);
    await pick("SwiftOtter");
    await p.waitForTimeout(500);
    chk(dels().join() === "DELETE /groups/g-1/members/KeenLynx,DELETE /groups/g-1/members/SwiftOtter", "then each goes by the service's own route", dels().join(" | "));
    await ctx.close();
  }
  {
    const answer = (m, path) => (path === "/groups" ? { body: { week: "2026-11-23", invites: [], groups: CAMPS().groups.map(strip) } } : path === "/groups/time" ? { body: { ok: true, kept: true } } : null);
    const { ctx, p } = await open(answer);
    const s = await look(p);
    chk(s.length === 2 && s.every((x) => x.week.length === 0) && C.CAMP_COLOR_IDS.includes(s[0].banner) && s[0].banner === C.defaultCampColor("g-1"),
      "a service from before camps: the site's pick of banner, and no This week", JSON.stringify(s.map((x) => [x.banner, x.week])));
    chk(!(await p.isVisible("#camps-counting")), "and no switch, since the service cannot say where it stands");
    await ctx.close();
  }
  await browser.close();
  chk(!errors.length, "no page errors", errors.join(" | "));
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
