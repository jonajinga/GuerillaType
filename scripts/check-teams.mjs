#!/usr/bin/env node
/* check-teams: release 65, Teams by bandana color (plans/social.md,
   section 6, 65; plans/boards.md, "Release 65, teams by bandana
   color"; social/teams.js, pages/teams-page.js, lb/compete-values.js,
   the Worker's src/social/teams.ts). The account service's own rules
   (joining, the change once a season, counting, the sweep) are tested
   in workers/api/test/teams.test.ts.

   The gate of the plan: totals are computed from the allowed runs, and
   no member list is shown.

   Node, always:
     A. The rules: four teams, Red, Gold, Green and Blue (65.2 A), each a
        bandana of release 38 by its own id and name; a score is the
        characters over the members who typed (65.3 A), only once 3
        typed; equal scores share a place; Choose for me picks among the
        teams with the fewest members (65.1 A). The words: a score, too
        few, last week's leaders, the change, the place on Compete.
     B. The account service: a team counts only runs the Worker replayed
        and accepted (a ranked run after every refusal, a duel's run and
        a group race's run, each by the replay's own characters), and
        only for someone on a team; GET /teams answers each team's id,
        score and place and your own team, and no member list, no count
        of members and no count of typists; the routes, the sweep and
        migration 0037.
     C. The site's source: a menu row, Teams, in Compete's Together
        group (release 76, M.3), the
        page built only with accounts, every team shown by its emblem and
        its name (65.4 A), the row's value written signed in only, and the
        guide's and the privacy page's sentences, as pinned here (a
        sentence a gate pins changes with the gate). 65's entry on What's
        new is about accounts, order 80.
   The build (when _site is there), in whichever mode it was made:
     D. Accounts off: no page, and no word of teams in the guide, on the
        privacy page or on What's new. Accounts on: the page, its four
        teams by emblem and name, the guide's paragraph and its link, and
        the privacy paragraph.
   Browser (BASE_URL, accounts on; the service is answered by the gate
   itself, with page.route):
     E. Signed out: the Sign in row, and nothing asked of the service,
        here or on Compete. Signed in on no team: Choose a team, four
        colors by name, Join <Color> once one is chosen, and Choose for
        me sends "any". On a team: Your team, This week highest first
        with Too few typed yet, Your team marked, last week's line, and
        no handle anywhere; Change team, Cancel, and a used change said
        plainly. Compete's Teams row: "<Color>, <place> this week", or
        Choose a team. A service from before release 65: not ready,
        nothing else, and no value on Compete's row.

   Usage: node scripts/check-teams.mjs
          BASE_URL=http://localhost:8765 node scripts/check-teams.mjs */

import { existsSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { BANDANAS } from "../lib/og/picture.js";
import {
  MIN_TYPISTS, TEAMS, TEAM_IDS, changeText, lastWeekText, leadersOf, pickForMe, rankTeams, scoreOf, scoreText, seasonDateText, standingText,
} from "../src/assets/js/social/teams.js";
import { GUIDE_ALL_FILE } from "./lib/guide/addresses.mjs";
import { duelRecording, recordsAfterRefusal } from "./lib/duel-recording.mjs";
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

/* The sentences the guide and the privacy page hold. */
const GUIDE = [
  "You → Together → Teams.",
  "Pick one of four bandana colors, Red, Gold, Green or Blue, or press Choose for me, and the site picks one of the teams with the fewest members.",
  "Each week a team's score is the characters its members typed correctly in runs the site replayed (ranked runs, duels and camp races), divided by the number who typed, so a bigger team has no edge; it shows once 3 have typed.",
  "Nobody sees who is on a team, or how many are.",
  "You can change team once a season, and leaving and joining again counts as that change.",
];
const PRIVACY = [
  "You → Together → Teams is where you can join one of four teams, Red, Gold, Green or Blue, by picking one or letting the site pick; nothing is kept until you do.",
  "The account service then keeps your team, whether the site chose it, when you joined, and the season you last changed team.",
  "While you are on a team, it keeps for each week the characters you typed correctly in runs it replayed (ranked runs, duels and camp races) and how many runs, nothing else about them.",
  "Everyone signed in sees each team's score, its characters that week divided by the number of its members who typed, once 3 have typed; nobody sees who is on a team, how many are, or anyone's own typing.",
  "Leaving the team deletes your weekly typing at once, and the account service keeps that you left until the season ends, so that joining again counts as your change.",
  "A team stays yours until you leave it or delete your account. A week's typing for your team is deleted within an hour of the end of the week after it, or at once when you leave, and the record that you left goes within an hour of the end of that season.",
];
/* Release 296: one line under the table; the rule, with its own number, is in the page's i box. */
const PAGE_NOTE = "Characters typed correctly, per member who typed.";
const GUIDE_RULE = "it shows once 3 have typed.";

console.log("\n## A. The rules");
{
  chk(JSON.stringify(TEAM_IDS) === '["red","gold","green","blue"]', "four teams: Red, Gold, Green and Blue (65.2 A)", TEAM_IDS.join(" "));
  const band = (id) => BANDANAS.find((b) => b.id === id);
  chk(TEAMS.every((t) => band(t.id) && band(t.id).color && band(t.id).name === t.name), "each a bandana of release 38, by its id and its name");
  chk(MIN_TYPISTS === 3 && scoreOf(1800, 3) === 600 && scoreOf(1800, 2) === null, "a score is the characters over the members who typed, only once 3 typed (65.3 A)");
  const t = rankTeams([
    { team: "red", chars: 900, typists: 3 }, { team: "blue", chars: 1200, typists: 3 }, { team: "gold", chars: 900, typists: 3 }, { team: "green", chars: 9000, typists: 2 },
  ]);
  chk(t.map((x) => `${x.id} ${x.score} ${x.place}`).join(", ") === "blue 400 1, red 300 2, gold 300 2, green null null", "highest first; equal scores share a place; too few typed has no score", JSON.stringify(t));
  chk(t.every((x) => JSON.stringify(Object.keys(x)) === '["id","score","place"]'), "a team's row is its id, score and place, nothing more");
  chk(JSON.stringify(leadersOf(t)) === '["blue"]', "last week's leaders are those in first place");
  chk(pickForMe({ red: 4, gold: 4, green: 3, blue: 4 }, () => 0.9) === "green" && pickForMe({ red: 1, gold: 2, green: 2, blue: 1 }, () => 0.99) === "blue", "Choose for me picks among the teams with the fewest members (65.1 A)");
  chk(scoreText(4210) === "4,210 characters each" && scoreText(null) === "Too few typed yet", "a score reads 4,210 characters each, or Too few typed yet");
  chk(lastWeekText(["gold"]) === "Last week, Gold won." && lastWeekText(["red", "blue"]) === "Last week, Red and Blue tied for first." && lastWeekText([]) === "", "last week's line");
  chk(seasonDateText("2027-01-01T00:00:00.000Z") === "January 1, 2027", "a season's first day, the same everywhere", seasonDateText("2027-01-01T00:00:00.000Z"));
  chk(changeText({ changeOpen: true }, "2027-01-01T00:00:00.000Z") === "Open this season" && changeText({ changeOpen: false }, "2027-01-01T00:00:00.000Z") === "From January 1, 2027", "Change team: open this season, or from the next season's first day");
  chk(standingText(t, "blue") === "1st this week" && standingText(t, "gold") === "2nd this week" && standingText(t, "green") === "Too few typed yet", "Learn's Teams row: the place this week");
}

console.log("\n## B. The account service");
{
  const routes = read("workers/api/src/lb/routes.ts");
  const teams = read("workers/api/src/social/teams.ts");
  const duels = read("workers/api/src/social/duels.ts");
  const races = read("workers/api/src/social/group-races.ts");
  const sub = routes.slice(routes.indexOf("export async function submit"), routes.indexOf("async function rankOf"));
const applyFn = routes.slice(routes.indexOf("export async function applyRun"), routes.indexOf("async function rankOf"));
  const subOnly = sub.slice(0, sub.indexOf("export interface AcceptedRun"));
  const afterRefusals = (s) => { const at = s.indexOf("await applyRun(env, user.id, run,"); return at > s.indexOf('return refuse("too_quick"') && at > s.indexOf('return refuse("copied"') && at > s.indexOf('return refuse("mismatch"') && /if \(v\.flags\.length\) return refuse/.test(s) && /correct: v\.correctChars/.test(s); };
  chk(afterRefusals(subOnly) && applyFn.includes("await recordTeamRun(env, userId, r.correct, now)"),
    "a ranked run counts only after every refusal, by the replay's own characters");
  chk(!/recordTeamRun\([^)]*claimed/.test(routes + duels + races), "never by a number the browser claims");
  /* Since release 419 a duel's run, sent or just typed, is recorded in
     one place, recordRun, from the replay (scripts/lib/duel-recording.mjs). */
  const dRec = duelRecording(duels);
  chk(recordsAfterRefusal(dRec, "await recordTeamRun(env, userId, correctChars);"), "a duel's run counts by the Worker's replay", dRec.problems.join("; "));
  const rRun = races.slice(races.indexOf("export async function run"));
  chk(/const \{ wpm, acc, (?:ms, )?correctChars(?:, entries)? \} = checkedRun\(/.test(rRun) && rRun.indexOf("await recordTeamRun(env, user.id, correctChars)") > rRun.indexOf("checkedRun("), "a group race's run counts by the Worker's replay");
  chk(/correctChars: v\.correctChars/.test(read("workers/api/src/social/replay.ts")), "the replay gives its characters typed correctly");
  chk(/FROM team_members WHERE user_id = \?1 AND team IS NOT NULL/.test(teams), "a run counts only for someone on a team, under that team");
  chk(/SELECT team, SUM\(chars\) AS chars, COUNT\(DISTINCT user_id\) AS typists\s+FROM team_typing WHERE week = \? AND chars > 0 GROUP BY team/.test(teams) && /return rankTeams\(/.test(teams),
    "the week's totals come from the counted rows, and go out only through rankTeams");
  const view = teams.slice(teams.indexOf("async function view"), teams.indexOf("/* GET /teams"));
  const keys = [...view.matchAll(/^\s{4}(\w+)[,:]/gm)].map((m) => m[1]);
  chk(JSON.stringify(keys) === '["season","week","resetsAt","nextSeason","min","teams","last","mine","version"]', "GET /teams answers the season, the week, the teams' scores, last week's leaders and your own team", keys.join(" "));
  chk(!/typists|user_id|handle|members|COUNT\(\*\)/.test(view), "and no member list, no count of members and no count of typists");
  chk(/export async function get[\s\S]*?requireUser/.test(teams), "only signed in");
  const idx = read("workers/api/src/index.ts");
  chk(/pathname === "\/teams"\) return teams\.get/.test(idx) && /m === "PUT" && pathname === "\/teams\/me"\) return teams\.put/.test(idx) && /m === "DELETE" && pathname === "\/teams\/me"\) return teams\.leave/.test(idx), "GET /teams, PUT and DELETE /teams/me are routed");
  chk(/await sweepTeams\(env, runsAt\)/.test(read("workers/api/src/sweep.ts")), "the hourly sweep deletes old weeks");
  const mig = existsSync(join(ROOT, "workers/api/migrations/0037_teams.sql")) ? read("workers/api/migrations/0037_teams.sql") : "";
  chk(/CREATE TABLE team_members/.test(mig) && /CREATE TABLE team_typing/.test(mig) && (mig.match(/ON DELETE CASCADE/g) || []).length === 2, "migration 0037 makes both tables, each gone with its account");
}

console.log("\n## C. The site's source");
{
  const nav = read("src/_data/navigation.js");
  const together = nav.slice(nav.indexOf('label: "Together"'), nav.indexOf('id: "yours"'));
  chk(/\{ label: "Teams", href: "\/teams\/"/.test(together), "a menu row, Teams, in You's Together group (release 76, M.3; Play's from release 119, Learn's from release 125, You's since 22 November 2026)");
  chk(/permalink: on \? "\/teams\/" : false/.test(read("src/teams.11tydata.js")), "the page is built only with accounts");
  const page = read("src/teams.njk");
  chk(/data-you-page="teams"/.test(page) && /you\.signedOut\(/.test(page), "signed out, the page says it needs an account");
  chk(/\{%- for t in teamList %\}\s*<label class="glist__row"><span class="team-mark">\{\{ t\.pick \| safe \}\}<\/span><span class="glist__label">\{\{ t\.name \}\}<\/span><input type="radio" name="team"/.test(page),
    "every team to choose from shows its emblem and its name (65.4 A)");
  chk(/<button type="button" class="btn btn--primary" id="teams-join">Join a team<\/button>/.test(page) && /id="teams-any">Choose for me</.test(page) && (page.match(/btn--primary/g) || []).length === 1, "one primary button, Join, and Choose for me (65.1 A)");
  chk(squash(page).includes(PAGE_NOTE) && squash(read("src/_includes/partials/guide/teams.md")).includes(GUIDE_RULE) && MIN_TYPISTS === 3, "the page says in one line what a score is, and the guide has the rule with its own number");
  chk(!/handle|member list|data-members/i.test(page.replace(/\{#[\s\S]*?#\}/g, "").replace(/\{#-[\s\S]*?-#\}/g, "")), "the page has no place for a member list or a handle");
  const values = read("src/assets/js/lb/compete-values.js");
  /* You's Teams row has no value since the owner's request of December
     20, 2026 (no row on You has one); your team and its place are on
     the Teams page (below). */
  chk(!/"\/teams\/"|kind: "team"|teamRowText|teams-api/.test(values) && !/teamRowText/.test(read("src/assets/js/social/teams.js")) && /\{%- if section\.id == "compete" %\}\s*<script type="module" src="\/assets\/js\/lb\/compete-values\.js/.test(read("src/menu.njk")),
    "no value is written for the Teams row: lb/compete-values.js asks nothing about teams, and You's page does not load it");
  chk(!existsSync(join(ROOT, "src/assets/js/social/team-row.js")) && !/team-row\.js/.test(read("src/menu.njk")), "and the menu pages draw no group of their own for it");
  chk(standingText([{ id: "red", place: null }], "red") === "Too few typed yet" && standingText([{ id: "gold", place: 1 }], "gold") === "1st this week", "a team's place this week: 1st this week, or Too few typed yet");
  const guide = squash(competePart("teams").replace(/\[Teams\]\(\/teams\/\)/g, "Teams"));
  const missingG = GUIDE.filter((s) => !guide.includes(s));
  chk(!missingG.length, "the guide says how teams work", missingG.join(" | "));
  const priv = squash(read("src/privacy.md"));
  const missingP = PRIVACY.filter((s) => !priv.includes(s));
  chk(!missingP.length, "the privacy page says what is kept, who sees it, and for how long", missingP.join(" | "));
  const on = priv.indexOf('<h2 id="site-totals">'), end = priv.indexOf("{% endif %}## Cookies");
  const where = priv.indexOf("**Teams.**");
  chk(on > 0 && where > on && where < end, "and only in the build with accounts");
  const entry = read("src/changelog/release-65.md");
  chk(/^accounts: true$/m.test(entry) && /^order: 80$/m.test(entry), "65's entry on What's new is about accounts, order 80");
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
  /* Inline tags (a link, emphasis) go without a space, so "opens
     <a>Teams</a>." reads "opens Teams.". */
  const text = (html) => squash(html.replace(/<\/?(a|em|strong|code|i|b)\b[^>]*>/g, "").replace(/<[^>]+>/g, " ")
    .replace(/&#39;|&#x27;|&apos;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, "&").replace(/[‘’]/g, "'"));
  const guide = text(site(GUIDE_ALL_FILE));
  const priv = text(site("privacy/index.html"));
  const changes = existsSync(join(SITE, "changelog", "index.html")) ? text(site("changelog/index.html")) : "";
  const page = join(SITE, "teams", "index.html");
  if (!API) {
    chk(!existsSync(page), "no Teams page");
    chk(!/\/teams\//.test(site(GUIDE_ALL_FILE)) && !/href="?\/teams\//.test(site("index.html")), "no link to it");
    chk(!/Teams by bandana color|Choose for me|\*\*Teams\.\*\*/.test(guide + priv + changes) && !/\bTeams\. /.test(guide + priv), "the guide, the privacy page and What's new say nothing of teams");
  } else {
    chk(existsSync(page), "the page is built");
    const html = existsSync(page) ? site("teams/index.html") : "";
    const labels = [...html.matchAll(/<label class="?glist__row"?><span class="?team-mark"?><svg[\s\S]*?<\/svg><\/span><span class="?glist__label"?>(\w+)<\/span>/g)].map((m) => m[1]);
    chk(labels.join(" ") === "Red Gold Green Blue", "four teams to choose from, each by its emblem and its name", labels.join(" "));
    chk(!/<svg[^>]*role="?img/.test(html.slice(html.indexOf("teams-choose"))) && /aria-hidden="?true"?/.test(html), "an emblem is a picture beside its name, hidden from a screen reader");
    const ids = [...html.matchAll(/\sid="?([\w-]+)"?/g)].map((m) => m[1]);
    chk(ids.length === new Set(ids).size, "no id twice in the page", ids.filter((x, i) => ids.indexOf(x) !== i).slice(0, 5).join(" "));
    chk(GUIDE.every((s) => guide.includes(s)) && /href="?\/teams\/"?/.test(site(GUIDE_ALL_FILE)), "the guide's paragraph is there, with its link");
    chk(PRIVACY.every((s) => priv.includes(s)), "and the privacy paragraph");
    chk(/Teams by bandana color/.test(changes), "65's entry is on What's new");
  }
}

/* ================================================================ browser */
if (B && built && API) {
  console.log("\n## E. In a browser, against a stand-in service");
  const { chromium } = await import("./lib/gate-browser.mjs");
  const browser = await chromium.launch();
  const errors = [];
  const cors = { "access-control-allow-origin": new URL(B).origin, "access-control-allow-credentials": "true", "access-control-allow-headers": "Content-Type", "access-control-allow-methods": "GET,POST,PUT,DELETE" };
  const NEXT = "2027-01-01T00:00:00.000Z";
  const VIEW = (mine, extra = {}) => ({
    season: "2026-Q4", week: "2026-W47", resetsAt: new Date(Date.now() + 3 * 864e5).toISOString(), nextSeason: NEXT, min: 3,
    teams: [{ id: "gold", score: 5100, place: 1 }, { id: "blue", score: 4210, place: 2 }, { id: "red", score: null, place: null }, { id: "green", score: null, place: null }],
    last: ["gold"], mine: { team: null, picked: false, changeOpen: true, ...mine }, version: 1, ...extra,
  });
  const session = () => JSON.stringify({ user: { id: "u-1", handle: "QuietOtter" }, expiresAt: new Date(Date.now() + 864e5).toISOString(), lastVerifiedAt: new Date().toISOString() });

  /* `answer(method, body)` -> { status, body } for /teams and /teams/me. */
  async function open(answer, { signedIn = false, url = "/teams/" } = {}) {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block" });
    const p = await ctx.newPage();
    p.on("pageerror", (e) => errors.push(String(e).slice(0, 200)));
    const asked = [];
    await p.route(`${API}/**`, async (r) => {
      const req = r.request();
      if (req.method() === "OPTIONS") return r.fulfill({ status: 204, headers: cors });
      const u = new URL(req.url());
      if (u.pathname === "/auth/me") {
        return signedIn
          ? r.fulfill({ status: 200, contentType: "application/json", headers: cors, body: JSON.stringify({ user: { id: "u-1", handle: "QuietOtter" }, expiresAt: new Date(Date.now() + 864e5).toISOString() }) })
          : r.fulfill({ status: 401, contentType: "application/json", headers: cors, body: '{"error":"unauthenticated"}' });
      }
      if (u.pathname === "/teams" || u.pathname === "/teams/me") {
        const body = req.postData() ? JSON.parse(req.postData()) : null;
        asked.push(`${req.method()} ${u.pathname}${body ? " " + JSON.stringify(body) : ""}`);
        const out = answer(req.method(), body);
        return r.fulfill({ status: out.status || 200, contentType: "application/json", headers: cors, body: JSON.stringify(out.body) });
      }
      return r.fulfill({ status: 404, contentType: "application/json", headers: cors, body: '{"error":"not_found","message":"No such endpoint."}' });
    });
    if (signedIn) {
      await p.goto(`${B}/privacy/`, { waitUntil: "load" });
      await p.evaluate((s) => localStorage.setItem("tt:session.v1", s), session());
    }
    await p.goto(`${B}${url}`, { waitUntil: "load" });
    await p.waitForTimeout(600);
    /* On a busy machine the answer can come later than that: the page says
       when it is in. */
    if (signedIn) await p.waitForFunction(() => { const r = document.querySelector("[aria-busy]"); return !r || r.getAttribute("aria-busy") === "false"; }, null, { timeout: 8000 }).catch(() => {});
    return { ctx, p, asked };
  }
  const vis = (p, sel) => p.isVisible(sel).catch(() => false);
  const txt = async (p, sel) => ((await p.textContent(sel).catch(() => "")) || "").replace(/\s+/g, " ").trim();
  /* The Teams row on You's page (release 76, M.3; on You's page since 22
     November 2026): since the owner's request of December 20, 2026 it is
     its icon, its name and the chevron, with no value slot at all. "" is
     a row with no value; anything else is what it holds. */
  const teamValue = (p) => p.evaluate(() => { const a = document.querySelector('main a.glist__row[href="/teams/"]'); if (!a) return "no row"; const v = a.querySelectorAll(".glist__value, [data-compete-value]"); return v.length ? `${v.length} value slots: ${[...v].map((e) => e.textContent.trim()).join(" | ")}` : a.textContent.replace(/\s+/g, " ").trim() === "Teams" ? "" : a.textContent.trim(); }).catch(() => "error");
  /* A row's label without its hidden "Your team" line, which shows only
     on your own team's row. */
  const week = (p) => p.$$eval("#teams-table li", (ls) => ls.map((l) => [...l.querySelectorAll(".glist__label, [data-score]")].map((s) => {
    const c = s.cloneNode(true);
    c.querySelectorAll("[hidden]").forEach((h) => h.remove());
    return c.textContent.trim();
  }).join(" = ")));

  {
    const { ctx, p, asked } = await open(() => ({ body: VIEW({}) }));
    chk(await vis(p, "#account-signed-out") && !(await vis(p, "#account-signed-in")), "signed out: the Sign in row, and nothing of teams");
    await p.goto(`${B}/menu/you/`, { waitUntil: "load" });
    await p.waitForTimeout(500);
    chk(!asked.length && (await teamValue(p)) === "", "and nothing asked of the service, here or on You's page, whose Teams row shows no value", asked.join(" | "));
    await ctx.close();
  }
  {
    let state = VIEW({});
    const { ctx, p, asked } = await open((m, body) => {
      if (m === "PUT") state = VIEW({ team: body.team === "any" ? "blue" : body.team, picked: body.team === "any" });
      return { body: state };
    }, { signedIn: true });
    chk(await vis(p, "#teams-choose") && (await txt(p, "#teams-choose-h")) === "Choose a team", "signed in on no team: Choose a team");
    const names = await p.$$eval("#teams-choose .glist__label", (ls) => ls.map((l) => l.textContent.trim()));
    chk(names.join(" ") === "Red Gold Green Blue" && (await p.$$("#teams-choose .team-mark svg")).length === 4, "the four colors, each by its emblem and its name", names.join(" "));
    chk((await txt(p, "#teams-join")) === "Join a team" && await vis(p, "#teams-any") && !(await vis(p, "#teams-mine")) && !(await vis(p, "#teams-manage")), "Join and Choose for me, and no team of your own yet");
    chk(JSON.stringify(await week(p)) === '["Gold = 5,100 characters each","Blue = 4,210 characters each","Red = Too few typed yet","Green = Too few typed yet"]', "This week: every team, highest first", JSON.stringify(await week(p)));
    chk((await txt(p, "#teams-last")) === "Last week, Gold won.", "and last week's leaders");
    await p.click('#teams-choose label:has(input[value="green"])');
    chk((await txt(p, "#teams-join")) === "Join Green", "choosing Green: Join Green");
    await p.click("#teams-any");
    await p.waitForTimeout(400);
    chk(asked.includes('PUT /teams/me {"team":"any"}'), "Choose for me asks the site to pick", asked.join(" | "));
    chk((await txt(p, "#teams-status")) === "The site chose Blue for you." && (await txt(p, "#teams-mine-name")) === "Blue team" && await vis(p, "#teams-mine-picked"), "the site's pick is said, and Your team says the site chose it");
    const yours = await p.$$eval("#teams-table li", (ls) => ls.filter((l) => !l.querySelector("[data-yours]").hidden).map((l) => l.dataset.team));
    chk(JSON.stringify(yours) === '["blue"]', "your team is marked in This week", JSON.stringify(yours));
    chk(!/QuietOtter|u-1/.test(await p.textContent("#account-signed-in")), "no handle on the page: no member list");
    chk((await txt(p, "#teams-change-value")) === "Open this season" && !(await vis(p, "#teams-choose")), "Change team is open this season, and the list waits behind it");
    await p.click("#teams-change");
    chk(await vis(p, "#teams-choose") && await vis(p, "#teams-cancel") && !(await vis(p, "#teams-any")) && await p.isDisabled('input[value="blue"]'), "Change team: the list, with Cancel, your own team not offered");
    await p.click('#teams-choose label:has(input[value="red"])');
    chk((await txt(p, "#teams-join")) === "Move to Red", "Move to Red");
    await p.click("#teams-cancel");
    chk(!(await vis(p, "#teams-choose")) && await vis(p, "#teams-mine"), "Cancel goes back");
    await ctx.close();
  }
  {
    const { ctx, p } = await open(() => ({ body: VIEW({ team: "gold", changeOpen: false }) }), { signedIn: true });
    chk((await txt(p, "#teams-change-value")) === "From January 1, 2027", "a change used this season: from the next season's first day");
    await p.click("#teams-change");
    chk(!(await vis(p, "#teams-choose")) && (await txt(p, "#teams-status")) === "You have changed team this season. You can change again from January 1, 2027.", "and Change team says so plainly");
    /* Your team and its place this week, on the Teams page: Gold, 1st. */
    const first = await p.$eval("#teams-table li", (l) => [l.dataset.team, !l.querySelector("[data-yours]").hidden]).catch(() => null);
    chk((await txt(p, "#teams-mine-name")) === "Gold team" && JSON.stringify(first) === '["gold",true]', "the Teams page names your team, Gold, first in This week and marked as yours", JSON.stringify([await txt(p, "#teams-mine-name"), first]));
    await p.goto(`${B}/menu/you/`, { waitUntil: "load" });
    await p.waitForLoadState("networkidle").catch(() => {});
    await p.waitForTimeout(500);
    const row = await teamValue(p);
    chk(row === "" && (await p.$eval('main a.glist__row[href="/teams/"]', (a) => [a.closest(".glist__group").querySelector(".glist__title").textContent.trim(), a.querySelector(".glist__label").textContent.trim()].join(" / "))) === "Together / Teams",
      "You: the Teams row under Together, its name alone, with no value beside it", row);
    await ctx.close();
  }
  {
    const { ctx, p, asked } = await open(() => ({ body: VIEW({}) }), { signedIn: true, url: "/menu/you/" });
    await p.waitForLoadState("networkidle").catch(() => {});
    await p.waitForTimeout(500);
    chk((await teamValue(p)) === "" && !asked.some((x) => /\/teams/.test(x)), "on no team, You's Teams row is its name alone, and You's page asks nothing about teams", JSON.stringify([await teamValue(p), asked]));
    await ctx.close();
  }
  {
    const old = () => ({ status: 404, body: { error: "not_found", message: "No such endpoint." } });
    const { ctx, p } = await open(old, { signedIn: true });
    chk((await txt(p, "#teams-status")) === "This is not ready yet. Try again later.", "a service from before release 65: not ready, said plainly");
    chk(!(await vis(p, "#teams-choose")) && !(await vis(p, "#teams-week")) && !(await vis(p, "#teams-actions")), "and nothing else shows");
    await p.goto(`${B}/menu/you/`, { waitUntil: "load" });
    await p.waitForTimeout(800);
    chk((await teamValue(p)) === "", "and You's Teams row shows no value");
    await ctx.close();
  }
  chk(!errors.length, "no page errors", errors.join(" | "));
  await browser.close();
} else if (B && built && !API) {
  console.log("\n(accounts off: nothing to open in a browser; D holds that there is no page)");
} else if (built) {
  console.log("\n(BASE_URL not set: the browser checks E are skipped)");
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
