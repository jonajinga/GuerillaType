#!/usr/bin/env node
/* check-group-vs-group: release 67, Group against group (plans/social.md,
   section 6, 67; plans/boards.md, "Release 67, group against group";
   social/group-league.js, pages/group-league-page.js, the Group league
   row in pages/groups-page.js, the Worker's src/social/group-league.ts).
   The account service's own rules (who may turn it on, counting, the
   divisor, the name, the sweep) are tested in
   workers/api/test/group-league.test.ts.

   The gate of the plan: only groups that opted in are placed, and
   scores are fair to group size.

   Node, always:
     A. The rules: a group needs 5 members (67.1 A); a score is the
        characters over every member, whole (67.2 A); equal scores share
        a place; a placed group carries its id, name, score and place,
        nothing of its size. The words: a score, a place, the week, the
        maker's line.
     B. The account service: only groups that are on (every group starts
        on, 23 November 2026; a row with on_now = 0 is its maker's off), with 5 members,
        are read for the league, and every joined member is the divisor;
        a ranked run counts only after every refusal, by the replay's own
        characters, and only for someone in a group in the league; GET
        /groups/league answers no member, handle or size; only the maker
        turns it on or draws a name, and a name drawn only before the
        first entry; nothing is sent to anyone; the routes, the sweep
        and migration 0039.
     C. The site's source: no menu row (Compete's panel is full), the
        page built only with accounts, no place for a member or a size,
        the Groups row drawn only when the service says, and the page's,
        the guide's and the privacy page's sentences, as pinned here (a
        sentence a gate pins changes with the gate). 67's entry on What's
        new is about accounts, order 82.
   The build (when _site is there), in whichever mode it was made:
     D. Accounts off: no page, and no word of the group league in the
        guide, on the privacy page or on What's new. Accounts on: the
        page, the guide's paragraph and its link, and the privacy
        paragraph.
   Browser (BASE_URL, accounts on; the service is answered by the gate
   itself, with page.route):
     E. Signed out: the Sign in row, and nothing asked of the service.
        Signed in: This week, highest first, Your group marked, no
        handle and no size anywhere; a group you made has Enter the
        group league and Get a new name; a group too small is refused
        in plain words; a group that has entered has no Get a new name.
        Groups: a Group league row, On or Off, to the page. A service
        from before release 67: not ready, nothing else, and Groups has
        no row.

   Usage: node scripts/check-group-vs-group.mjs
          BASE_URL=http://localhost:8765 node scripts/check-group-vs-group.mjs */

import { existsSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import {
  MAX_LISTED, MAX_RUN_CHARS, MIN_MEMBERS, madeText, placeText, rankGroups, scoreOf, scoreText, weekText,
} from "../src/assets/js/social/group-league.js";
import { GUIDE_ALL_FILE } from "./lib/guide/addresses.mjs";
import { competePart, competeOnlyWithAccounts } from "./lib/guide-compete.mjs";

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

/* The sentences the page, the guide and the privacy page hold. */
/* Release 296: one line under the table; the rule of the score and of who is placed is in the page's i box. */
const PAGE_NOTE = "Characters typed correctly in ranked runs, per member. No member is named.";
const HELP_RULE = /the characters its members typed correctly in ranked runs, divided by the number of members/;
const HELP_ENTER = /Every camp of 5 or more is in it unless the person who made the camp turns off Enter the camp league/;
const GUIDE = [
  "Each camp on Camps has a Camp league row, which opens the Camp league.",
  "Every camp of 5 or more is in it unless the person who made the camp turns off Enter the camp league there.",
  "Each week a camp's score is the characters its members typed correctly in ranked runs, divided by the number of members, whether they typed or not, so a bigger camp has no edge.",
  "Everyone signed in sees each camp's name, place and score, and nobody sees who is in a camp or how many.",
  "Until a camp first enters, the person who made it can get a new name for it; after that, the name stays.",
];
const PRIVACY = [
  "Nobody else sees the camp at all, except by its name in the camp league, which every camp of 5 or more is in unless the person who made it turns that off (see The camp league).",
  "Every camp of 5 or more is in the camp league unless the person who made it turns it off, on the Camp league page.",
  "While a camp you are in is in the league, the account service keeps, for each week, the characters you typed correctly in the ranked runs it replayed and how many runs, nothing else about them.",
  "Everyone signed in sees each camp in the league by its generated name, with its place and its score, its members' characters that week divided by the number of members; nobody sees who is in a camp, how many are, or anyone's own typing.",
  "Until a camp first enters, the person who made it can get a new generated name for it; after that, the name stays.",
  "Turning the league off deletes the week's typing of every member who is in no other camp in the league.",
  "A week's typing for the camp league is deleted within an hour of the end of that week, or within an hour once you are in no camp in the league.",
];

console.log("\n## A. The rules");
{
  chk(MIN_MEMBERS === 5, "a camp needs 5 members to be placed (67.1 A)");
  chk(scoreOf(5000, 5) === 1000 && scoreOf(8000, 8) === 1000 && scoreOf(5000, 8) === 625 && scoreOf(5000, 4) === null,
    "a score is the characters over every member, and a camp of 4 has none (67.2 A)");
  chk(scoreOf(1001, 6) === 167 && Number.isInteger(scoreOf(1000, 7)), "a score is whole, so it does not give the size away");
  const r = rankGroups([
    { id: "a", name: "Amber Fox", chars: 5000, size: 5 }, { id: "b", name: "Blue Owl", chars: 8000, size: 8 },
    { id: "c", name: "Calm Elk", chars: 9000, size: 6 }, { id: "d", name: "Dark Yak", chars: 90000, size: 4 },
  ]);
  chk(r.map((g) => `${g.id} ${g.score} ${g.place}`).join(", ") === "c 1500 1, a 1000 2, b 1000 2", "highest first; equal scores share a place; a camp under 5 is not placed", JSON.stringify(r));
  chk(r.every((g) => JSON.stringify(Object.keys(g)) === '["id","name","score","place"]'), "a placed camp carries its id, name, score and place, nothing of its size");
  chk(scoreText(4210) === "4,210 characters each" && scoreText(1) === "1 character each" && scoreText(0) === "None yet", "a score reads 4,210 characters each, or None yet");
  chk(["1st", "2nd", "3rd", "4th", "11th", "12th", "13th", "21st", "22nd", "103rd"].join() === [1, 2, 3, 4, 11, 12, 13, 21, 22, 103].map(placeText).join(), "places read 1st, 2nd, 3rd, 11th, 21st");
  chk(weekText("2026-11-16") === "Week of November 16, 2026" && weekText(null) === "This week", "the week reads Week of November 16, 2026", weekText("2026-11-16"));
  chk(madeText({ on: true, enough: true, place: 2 }) === "2nd this week." && madeText({ on: true, enough: false }) === "Not placed this week: a camp needs at least 5 members." && madeText({ on: false }) === "",
    "the maker's line: its place, or why it is not placed");
  chk(MAX_LISTED === 50 && MAX_RUN_CHARS === 20000, "the page lists 50, and a run past 20,000 characters counts nothing");
}

console.log("\n## B. The account service");
{
  const svc = read("workers/api/src/social/group-league.ts");
  const routes = read("workers/api/src/lb/routes.ts");
  const stand = svc.slice(svc.indexOf("async function standings"), svc.indexOf("/* What GET /groups/league answers"));
  chk(/LEFT JOIN group_league l ON l\.group_id = g\.id/.test(stand) && /WHERE COALESCE\(l\.on_now, 1\) = 1/.test(stand) && /HAVING COUNT\(m\.user_id\) >= \?2/.test(stand) && /\.bind\(week, MIN_MEMBERS, MAX_POOL\)/.test(stand),
    "only camps that are on, as every camp starts, with 5 members, are read for the league (the plan's gate)");
  chk(/JOIN group_members m ON m\.group_id = g\.id AND m\.joined = 1/.test(stand) && /LEFT JOIN group_league_typing t/.test(stand) && !/t\.chars > 0|chars > 0/.test(stand) && /return rankGroups\(/.test(stand),
    "every joined member is the divisor, typing or not, and scores go out only through rankGroups (fair to size, 67.2 A)");
  const sub = routes.slice(routes.indexOf("export async function submit"), routes.indexOf("async function rankOf"));
const applyFn = routes.slice(routes.indexOf("export async function applyRun"), routes.indexOf("async function rankOf"));
  const subOnly = sub.slice(0, sub.indexOf("export interface AcceptedRun"));
  const afterRefusals = (s) => { const at = s.indexOf("await applyRun(env, user.id, run,"); return at > s.indexOf('return refuse("too_quick"') && at > s.indexOf('return refuse("copied"') && at > s.indexOf('return refuse("mismatch"') && /if \(v\.flags\.length\) return refuse/.test(s) && /correct: v\.correctChars/.test(s); };
  chk(afterRefusals(subOnly) && applyFn.includes("await recordGroupLeagueRun(env, userId, r.correct, now)"),
    "a ranked run counts only after every refusal, by the replay's own characters");
  chk(!/recordGroupLeagueRun\([^)]*claimed/.test(routes), "never by a number the browser claims");
  chk(/SELECT \?1, \?2, \?3, 1 WHERE EXISTS \(\$\{IN_LEAGUE\}\)/.test(svc) && /m\.joined = 1 AND COALESCE\(l\.on_now, 1\) = 1/.test(svc), "a run counts only for someone in a camp in the league");
  const view = svc.slice(svc.indexOf("async function view"), svc.indexOf("/* GET /groups/league"));
  chk(/\.map\(\(g\) => \(\{ name: g\.name, score: g\.score, place: g\.place, \.\.\.\(mine\.has\(g\.id\) \? \{ yours: true \} : \{\}\) \}\)\)/.test(view),
    "each camp in the league goes out as its name, score and place, and yours");
  chk(/return \{ week, resetsAt, min: MIN_MEMBERS, groups, made, version: 1 \}/.test(view) && !/handle|size: g\.size|members:/.test(view), "and no member, no handle and no size");
  chk(/export async function get[\s\S]*?requireUser/.test(svc), "only signed in");
  chk(/async function ownGroup[\s\S]*?if \(g\.owner_id !== me\) throw notOwner\(\)/.test(svc) && /export async function put[\s\S]*?await ownGroup\(/.test(svc) && /export async function rename[\s\S]*?await ownGroup\(/.test(svc),
    "only the camp's maker turns it on or draws a name");
  chk(/HAVING COUNT\(m\.user_id\) >= \?2/.test(stand) && /throw new HttpError\(409, "named"/.test(svc), "a camp under 5 is not placed, and a name is drawn only before the first entry (67.4 A)");
  chk(!/putNotice|putAsk|INSERT INTO notices|spendSend/.test(svc), "the camp league's routes send nothing to anyone");
  const idx = read("workers/api/src/index.ts");
  chk(/m === "GET" && pathname === "\/groups\/league"\) return groupLeague\.get/.test(idx) && /match\(pathname, "\/groups\/:id\/league"\)/.test(idx) && /match\(pathname, "\/groups\/:id\/name"\)/.test(idx)
    && idx.indexOf('"/groups/league"') < idx.indexOf('match(pathname, "/groups/:id")'), "GET /groups/league, PUT /groups/:id/league and POST /groups/:id/name are routed");
  chk(/await sweepGroupLeague\(env, nowMs\)/.test(read("workers/api/src/sweep.ts")), "the hourly sweep deletes ended weeks");
  chk(/\.\.\.\(inLeague \? \{ league: inLeague\.has\(g\.id\) \} : \{\}\)/.test(read("workers/api/src/social/groups.ts")), "GET /groups says whether each camp is in the league");
  const mig = existsSync(join(ROOT, "workers/api/migrations/0039_group_league.sql")) ? read("workers/api/migrations/0039_group_league.sql") : "";
  chk(/CREATE TABLE group_league \(/.test(mig) && /CREATE TABLE group_league_typing \(/.test(mig) && (mig.match(/ON DELETE CASCADE/g) || []).length === 2,
    "migration 0039 makes both tables, each gone with its camp or account");
}

console.log("\n## C. The site's source");
{
  chk(!/camp-league/.test(read("src/_data/navigation.js")), "no menu row: what a camp does stays on its own rows inside Camps (release 76, M.4), and each camp on Camps links the page");
  const page = read("src/group-league.njk");
  chk(/permalink: \(data\) => \(data\.site && data\.site\.accounts && data\.site\.accounts\.enabled \? "\/camp-league\/" : false\)/.test(page), "the page is built only with accounts");
  chk(/data-you-page="group-league"/.test(page) && /you\.signedOut\(/.test(page), "signed out, the page says it needs an account");
  chk(squash(page).includes(PAGE_NOTE) && [HELP_RULE, HELP_ENTER].every((x) => x.test(squash(read("src/_includes/partials/guide/camp-league.md")))), "the page says in one line what a score is, and the guide says how it is made and who is placed");
  const body = page.replace(/\{#-?[\s\S]*?-?#\}/g, "");
  chk(!/handle|data-members|data-size/i.test(body), "the page has no place for a handle, a member list or a size");
  const script = read("src/assets/js/pages/group-league-page.js");
  chk(/"Enter the camp league"/.test(script) && /"Get a new name"/.test(script) && /if \(!g\.named\)/.test(script), "a camp you made: Enter the camp league, and Get a new name until it first enters");
  chk(!/\.(size|members|handle)\b/.test(script.replace(/\/\*[\s\S]*?\*\//g, "")), "the page's script reads no size, no member and no handle");
  const groups = read("src/assets/js/pages/groups-page.js");
  chk(/if \(typeof g\.league === "boolean"\)/.test(groups) && /a\.href = "\/camp-league\/"/.test(groups) && /!g\.league \? "Off" : members\.length < MIN_MEMBERS \? `Needs \$\{MIN_MEMBERS\} people` : "On"/.test(groups),
    "Camps draws a Camp league row, only when the service says: Off, On, or how many people a small camp needs");
  const api = read("src/assets/js/net/groups-api.js");
  chk(/"This is not ready yet\. Try again later\."/.test(api), "an older service: the league is not ready, said plainly");
  const guide = squash(competePart("camp-league").replace(/\[Camp league\]\(\/camp-league\/\)/g, "Camp league"));
  const missingG = GUIDE.filter((s) => !guide.includes(s));
  chk(!missingG.length, "the guide says how the camp league works", missingG.join(" | "));
  chk(competeOnlyWithAccounts("camp-league"), "and only in the build with accounts");
  const priv = squash(read("src/privacy.md"));
  const missingP = PRIVACY.filter((s) => !priv.includes(s));
  chk(!missingP.length, "the privacy page says what is kept, who sees it, and for how long", missingP.join(" | "));
  const on = priv.indexOf('<h2 id="site-totals">'), end = priv.indexOf("{% endif %}## Cookies");
  const where = priv.indexOf("**The camp league.**");
  chk(on > 0 && where > on && where < end, "and only in the build with accounts");
  const entry = read("src/changelog/release-67.md");
  chk(/^accounts: true$/m.test(entry) && /^order: 82$/m.test(entry), "67's entry on What's new is about accounts, order 82");
  chk(/"group-vs-group"/.test(read("scripts/release-check.mjs").match(/const BOTH_BUILDS = \[[\s\S]*?\];/)[0]), "release-check runs this gate in both builds");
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
  const text = (html) => squash(html.replace(/<[^>]+>/g, " ")
    .replace(/&#39;|&#x27;|&apos;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, "&").replace(/[‘’]/g, "'")).replace(/ ([.,;:])/g, "$1");
  const guide = text(site(GUIDE_ALL_FILE));
  const priv = text(site("privacy/index.html"));
  const changes = existsSync(join(SITE, "changelog", "index.html")) ? text(site("changelog/index.html")) : "";
  const page = join(SITE, "camp-league", "index.html");
  if (!API) {
    chk(!existsSync(page), "no Camp league page");
    chk(!/\/camp-league\//.test(site(GUIDE_ALL_FILE)), "no link to it");
    chk(!/group league|camp league|Group against group/i.test(guide + priv + changes), "the guide, the privacy page and What's new say nothing of the camp league");
  } else {
    chk(existsSync(page), "the page is built");
    const html = existsSync(page) ? site("camp-league/index.html") : "";
    chk(text(html).includes(PAGE_NOTE) && /The camp league places camps against each other each week/.test(text(html)), "with its one line on the score, and the guide's first words in its i box");
    const ids = [...html.matchAll(/\sid="?([\w-]+)"?/g)].map((m) => m[1]);
    chk(ids.length === new Set(ids).size, "no id twice in the page", ids.filter((x, i) => ids.indexOf(x) !== i).slice(0, 5).join(" "));
    chk(GUIDE.every((s) => guide.includes(s)) && /href="?\/camp-league\/"?/.test(site(GUIDE_ALL_FILE)), "the guide's paragraph is there, with its link");
    chk(PRIVACY.every((s) => priv.includes(s)), "and the privacy paragraph", PRIVACY.filter((s) => !priv.includes(s)).join(" | "));
    chk(/Group against group/.test(changes), "67's entry is on What's new");
  }
}

/* ================================================================ browser */
if (B && built && API) {
  console.log("\n## E. In a browser, against a stand-in service");
  const { chromium } = await import("./lib/gate-browser.mjs");
  const browser = await chromium.launch();
  const errors = [];
  const cors = { "access-control-allow-origin": new URL(B).origin, "access-control-allow-credentials": "true", "access-control-allow-headers": "Content-Type", "access-control-allow-methods": "GET,POST,PUT,DELETE" };
  const OLD = { status: 404, body: { error: "not_found", message: "No such endpoint." } };
  const VIEW = (made, extra = {}) => ({
    week: "2026-11-16", resetsAt: "2026-11-23T00:00:00.000Z", min: 5,
    groups: [
      { name: "Calm Elk", score: 5100, place: 1 },
      { name: "Amber Fox", score: 4210, place: 2, yours: true },
      { name: "Blue Owl", score: 4210, place: 2 },
      { name: "Dark Yak", score: 0, place: 4 },
    ],
    made, version: 1, ...extra,
  });
  const MADE = (over = {}) => ({ id: "g-1", name: "Amber Fox", on: false, named: false, enough: true, place: null, ...over });
  const session = () => JSON.stringify({ user: { id: "u-1", handle: "QuietOtter" }, expiresAt: new Date(Date.now() + 864e5).toISOString(), lastVerifiedAt: new Date().toISOString() });

  /* `answer(method, path, body)` -> { status, body } for the league's
     routes and Groups'. */
  async function open(answer, { signedIn = false, url = "/camp-league/" } = {}) {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block" });
    const p = await ctx.newPage();
    p.on("pageerror", (e) => errors.push(String(e).slice(0, 200)));
    const asked = [];
    await p.route(`${API}/**`, async (r) => {
      const req = r.request();
      if (req.method() === "OPTIONS") return r.fulfill({ status: 204, headers: cors });
      const u = new URL(req.url());
      const send = (out) => r.fulfill({ status: out.status || 200, contentType: "application/json", headers: cors, body: JSON.stringify(out.body) });
      if (u.pathname === "/auth/me") {
        return signedIn
          ? send({ body: { user: { id: "u-1", handle: "QuietOtter" }, expiresAt: new Date(Date.now() + 864e5).toISOString() } })
          : send({ status: 401, body: { error: "unauthenticated" } });
      }
      if (/^\/groups(\/|$)/.test(u.pathname) || u.pathname === "/friends") {
        const body = req.postData() ? JSON.parse(req.postData()) : null;
        asked.push(`${req.method()} ${u.pathname}${body ? " " + JSON.stringify(body) : ""}`);
        const out = answer(req.method(), u.pathname, body);
        if (out) return send(out);
      }
      return send(OLD);
    });
    if (signedIn) {
      await p.goto(`${B}/privacy/`, { waitUntil: "load" });
      await p.evaluate((s) => localStorage.setItem("tt:session.v1", s), session());
    }
    await p.goto(`${B}${url}`, { waitUntil: "load" });
    await p.waitForTimeout(700);
    /* The page says when its answer is in. */
    if (signedIn) await p.waitForFunction(() => { const r = document.querySelector("[aria-busy]"); return !r || r.getAttribute("aria-busy") === "false"; }, null, { timeout: 8000 }).catch(() => {});
    return { ctx, p, asked };
  }
  const vis = (p, sel) => p.isVisible(sel).catch(() => false);
  const txt = async (p, sel) => ((await p.textContent(sel).catch(() => "")) || "").replace(/\s+/g, " ").trim();
  const table = (p) => p.$$eval("#league-table li", (ls) => ls.map((l) => [...l.querySelectorAll(".glist__label, .glist__value")].map((s) => s.textContent.trim()).join(" = ")));

  {
    const { ctx, p, asked } = await open(() => ({ body: VIEW([]) }));
    chk(await vis(p, "#account-signed-out") && !(await vis(p, "#account-signed-in")), "signed out: the Sign in row, and nothing of the league");
    chk(!asked.length, "and nothing asked of the service", asked.join(" | "));
    await ctx.close();
  }
  {
    let state = VIEW([MADE()]);
    const { ctx, p, asked } = await open((m, path, body) => {
      if (path === "/groups/league") return { body: state };
      if (m === "PUT" && path === "/groups/g-1/league") {
        state = VIEW([MADE({ on: body.on, named: true, place: body.on ? 2 : null })]);
        return { body: state };
      }
      if (m === "POST" && path === "/groups/g-1/name") { state = VIEW([MADE({ name: "Quiet Heron" })]); return { body: state }; }
      return null;
    }, { signedIn: true });
    chk((await txt(p, "#league-week-h")) === "Week of November 16, 2026", "This week is headed by its week");
    chk(JSON.stringify(await table(p)) === JSON.stringify(["1. Calm Elk = 5,100 characters each", "2. Amber FoxYour camp = 4,210 characters each", "2. Blue Owl = 4,210 characters each", "4. Dark Yak = None yet"]),
      "every camp in the league, highest first, equal scores sharing a place, yours marked", JSON.stringify(await table(p)));
    chk((await p.$$("#league-table [aria-current]")).length === 1 && !(await p.$("#league-table a, #league-table button")), "only your camp is marked, and a row has nothing to press");
    chk(!/QuietOtter|u-1/.test(await txt(p, "#account-signed-in")), "no handle on the page");
    chk((await txt(p, '[data-league-group="g-1"] h2')) === "Amber Fox" && !(await p.isChecked("[data-league-on]")) && await vis(p, "[data-league-name]"),
      "a camp you made, whose maker turned it off before it entered: its name, Enter the camp league off, and Get a new name");
    await p.click("[data-league-name]");
    await p.waitForTimeout(400);
    await p.waitForFunction(() => /^The camp is now /.test(document.getElementById("league-status").textContent), null, { timeout: 8000 }).catch(() => {});
    chk(asked.includes("POST /groups/g-1/name") && (await txt(p, "#league-status")) === "The camp is now Quiet Heron." && (await txt(p, '[data-league-group="g-1"] h2')) === "Quiet Heron",
      "Get a new name asks the service, and the new name shows", asked.join(" | "));
    await p.click('[data-league-group="g-1"] label:has([data-league-on])');
    await p.waitForTimeout(400);
    await p.waitForSelector("[data-league-name]", { state: "hidden", timeout: 8000 }).catch(() => {});
    chk(asked.includes('PUT /groups/g-1/league {"on":true}') && await p.isChecked("[data-league-on]"), "Enter the camp league turns it on", asked.join(" | "));
    chk(!(await vis(p, "[data-league-name]")) && /^2nd this week\. /.test(await txt(p, '[data-league-group="g-1"] .glist__footnote')) && /Its name stays now that it has entered\.$/.test(await txt(p, '[data-league-group="g-1"] .glist__footnote')),
      "once in, its place this week shows, and Get a new name is gone", await txt(p, '[data-league-group="g-1"] .glist__footnote'));
    await ctx.close();
  }
  {
    const { ctx, p } = await open((m, path) => {
      if (path === "/groups/league") return { body: VIEW([MADE({ enough: false })]) };
      if (m === "PUT") return { status: 409, body: { error: "too_small", message: "A camp needs at least 5 members to enter the camp league." } };
      return null;
    }, { signedIn: true });
    await p.click('[data-league-group="g-1"] label:has([data-league-on])');
    await p.waitForTimeout(400);
    await p.waitForFunction(() => document.getElementById("league-status").textContent.trim(), null, { timeout: 8000 }).catch(() => {});
    chk((await txt(p, "#league-status")) === "A camp needs at least 5 members to enter. Invite more friends first." && !(await p.isChecked("[data-league-on]")),
      "a camp too small is refused in plain words, and the switch goes back off");
    await ctx.close();
  }
  {
    const { ctx, p } = await open((m, path) => (path === "/groups/league" ? { body: VIEW([], { groups: [] }) } : null), { signedIn: true });
    chk(JSON.stringify(await table(p)) === '["No camp is in the league yet this week."]' && !(await p.$("[data-league-group]")), "an empty league says so, and someone who made no camp has no switch");
    await ctx.close();
  }
  {
    const GROUPS = (league, size = 5) => ({ groups: [{ id: "g-1", name: "Amber Fox", mine: false, ...(league === undefined ? {} : { league }), members: ["QuietOtter", "BraveFinch", "KeenLynx", "MossyHeron", "CalmElk"].slice(0, size).map((handle, i) => ({ handle, pic: null, secs: 60, me: i === 0 })) }], invites: [], week: "2026-11-16" });
    const answer = (league, size) => (m, path) => {
      if (path === "/groups") return { body: GROUPS(league, size) };
      if (path === "/groups/time") return { body: { ok: true, kept: true } };
      if (path === "/friends") return { body: { following: [], followers: [] } };
      return null;
    };
    for (const [league, value, size] of [[true, "On"], [false, "Off"], [true, "Needs 5 people", 1]]) {
      const { ctx, p } = await open(answer(league, size), { signedIn: true, url: "/camps/" });
      await p.waitForSelector('#groups-list [data-group-action="league"]', { timeout: 5000 }).catch(() => {});
      const row = await p.$eval('#groups-list [data-group-action="league"]', (a) => [a.getAttribute("href"), a.querySelector(".glist__label").textContent, a.querySelector(".glist__value").textContent]).catch(() => null);
      chk(JSON.stringify(row) === JSON.stringify(["/camp-league/", "Camp league", value]), `Camps: a Camp league row, ${value}, to the page`, JSON.stringify(row));
      await ctx.close();
    }
    const { ctx, p } = await open(answer(undefined), { signedIn: true, url: "/camps/" });
    await p.waitForSelector("#groups-list section", { timeout: 5000 }).catch(() => {});
    chk(!!(await p.$("#groups-list section")) && !(await p.$('#groups-list [data-group-action="league"]')), "a service from before release 67: Camps has no league row");
    await ctx.close();
  }
  {
    const { ctx, p } = await open(() => OLD, { signedIn: true });
    chk((await txt(p, "#league-status")) === "This is not ready yet. Try again later.", "a service from before release 67: not ready, said plainly");
    chk(!(await vis(p, "#league-week")) && !(await p.$("[data-league-group]")), "and nothing else shows");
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
