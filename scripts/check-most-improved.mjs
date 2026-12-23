#!/usr/bin/env node
/* check-most-improved: release 54, Most improved (plans/social.md,
   section 6, 54; plans/boards.md, "Release 54"; engine/improved.js,
   lb/improved.js, pages/most-improved-boot.js, the Worker's
   src/lb/improved.ts). The account service's side (the runs kept, the
   board worked out, the sweep) is tested in
   workers/api/test/improved.test.ts.

   Node, always:
     A. The rules: 5 runs in each period (54.1 A), the four weeks before,
        the gain in percent (54.2 A), the top 20 (54.5 A); a gain under
        1% is not listed; the largest gain first, so a beginner can win.
        Only the windowed tests count, never the Daily, the Weekly
        challenge, the text of the year or a quote's own board.
     B. The words: a gain reads "+12%"; until there are enough runs the
        page says what is missing and shows the runs in each period
        (54.4 A); an older service is "not ready", said plainly.
     C. The account service keeps a run only from an accepted
        submission, with its own speed; the board lists only people with
        an entry on that board, and shows handles, places and gains, not
        speeds; Remove my entries and the hourly sweep delete the runs.
     D. The site: the row is under Compete beside Ranked runs (54.3 A),
        the page is built only with accounts, and the guide and the
        privacy page say how the gain is measured and what is kept.
   The build (when _site is there), in whichever mode it was made:
     E. Accounts off: no page, no row, and no word of it in the guide or
        on the privacy page. Accounts on: the page, its Filters without
        the Daily, the Weekly challenge and the text of the year, the
        row, the guide's section and the privacy paragraph.
   Browser (BASE_URL; the service is answered by the gate itself):
     F. Accounts on: the board signed out, empty, from a service that
        does not know it (not ready, and nothing else shows), and signed
        in, with what is missing and with a place; Filters changes the
        board and the address.

   Usage: node scripts/check-most-improved.mjs
          BASE_URL=http://localhost:8765 node scripts/check-most-improved.mjs */

import { existsSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import {
  MIN_RUNS, TOP, WEEKS_BEFORE, gainOf, gainPercent, isImprovedBoard, isListed, rankImproved, weeksBefore,
} from "../src/assets/js/engine/improved.js";
import { gainText, mineView, failText } from "../src/assets/js/lb/improved.js";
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

/* The sentences the guide and the privacy page hold. */
const GUIDE = [
  "ranks the week's gains over each typist's own past speed, so a beginner can win.",
  "The Daily, the Weekly challenge and the text of the year do not count, since their text stays the same, and neither does a quote's own board.",
  "Your gain is your best run this week against the average of all your runs in the four weeks before, on the same board, in percent: a best of 66 wpm against an average of 60 wpm is a gain of 10%.",
  "You need 5 runs this week and 5 in the four weeks before.",
  "The board lists the 20 largest gains of the week by codename, and shows the gains, not anyone's speed, beyond the rank each codename carries. A gain under 1% is not listed.",
];
const PRIVACY = [
  "For each such run the server keeps the board, the week it was typed in, its own measure of the speed, its points toward the rating when its board is rated, and the time, through that week and the four after it, and then deletes it.",
  "The board shows the codename and gain of the 20 largest gains, only for people with an entry on that board, and never anyone's speed, beyond the rank each codename carries.",
  "Remove my entries deletes these runs with your entries, and deleting your account deletes them too.",
  "A run kept for Most improved is deleted within an hour of the end of the fourth week after the week it was typed in, or sooner with Remove my entries.",
];

console.log("\n## A. The rules");
{
  chk(MIN_RUNS === 5 && WEEKS_BEFORE === 4 && TOP === 20, "5 runs in each period, four weeks before, the top 20 (54.1 A, 54.5 A)", `${MIN_RUNS} ${WEEKS_BEFORE} ${TOP}`);
  chk(JSON.stringify(weeksBefore("2026-W47")) === '["2026-W46","2026-W45","2026-W44","2026-W43"]', "the four weeks before, by the boards' weeks", JSON.stringify(weeksBefore("2026-W47")));
  const counts = ["time-15", "time-60", "time-600", "words-10", "words-500", "quote-short", "quote-long", "time-60-pn", "code-js", "time-60-pl"];
  const never = ["daily", "daily-pl", "weekly", "year", "q-anthony-failure", "nope"];
  chk(counts.every(isImprovedBoard) && !never.some(isImprovedBoard), "the windowed tests count; never the Daily, the Weekly challenge, the text of the year or a quote's own board");
  chk(Math.abs(gainOf(66, 60) - 10) < 1e-9 && gainPercent(gainOf(66, 60)) === 10 && gainOf(66, 0) === null, "the gain is the best over the average, in percent (54.2 A)");
  const row = { runsWeek: 5, runsBefore: 5, best: 66, average: 60 };
  chk(isListed(row) && !isListed({ ...row, runsWeek: 4 }) && !isListed({ ...row, runsBefore: 4 }), "4 runs in either period leave a person off; 5 and 5 do not");
  chk(!isListed({ ...row, best: 60.2 }) && !isListed({ ...row, best: 50 }), "a gain under 1% is not listed");
  const ranked = rankImproved([
    { id: "a", handle: "Quick", runsWeek: 9, runsBefore: 9, best: 132, average: 120 },
    { id: "b", handle: "Starting", runsWeek: 5, runsBefore: 5, best: 30, average: 20 },
  ]);
  chk(ranked.map((r) => `${r.rank} ${r.handle}`).join(", ") === "1 Starting, 2 Quick", "the largest gain first: 20 to 30 wpm beats 120 to 132 wpm", JSON.stringify(ranked));
}

console.log("\n## B. The words");
{
  const speed = (w) => `${w} wpm`;
  chk(gainText(12) === "+12%", "a gain reads +12%");
  const few = mineView({ runsWeek: 2, runsBefore: 7, best: 60, average: 50, gain: null, listed: false, rank: null }, 5, speed);
  chk(few.note === "You are not on this board yet. You need 5 ranked runs this week and 5 in the four weeks before.", "what is missing, said (54.4 A)", few.note);
  chk(JSON.stringify(few.rows) === '[["Runs this week",{"short":"2/5","words":"2 of 5"}],["Runs in the four weeks before",{"short":"5/5","words":"5 of 5"}]]', "and the runs in each period", JSON.stringify(few.rows));
  const on = mineView({ runsWeek: 5, runsBefore: 5, best: 55, average: 50, gain: 10, listed: true, rank: 2 }, 5, speed);
  chk(on.note === "" && JSON.stringify(on.rows) === '[["Place","2nd"],["Gain","+10%"],["Best this week","55 wpm"],["Average of the four weeks before","50 wpm"]]', "on the board: place, gain, best and average", JSON.stringify(on));
  const flat = mineView({ runsWeek: 5, runsBefore: 5, best: 49, average: 50, gain: -2, listed: false, rank: null }, 5, speed);
  chk(/^Your best this week is not yet 1% over your average/.test(flat.note) && flat.rows[0][0] === "Gain" && flat.rows[0][1] === "None yet", "no gain: no place, and the gain is None yet", JSON.stringify(flat));
  chk(failText({ status: 404 }) === "Most improved is not ready yet. Try again later.", "a service that does not know the board: not ready, said plainly");
  chk(/could not be reached/.test(failText({ offline: true })) && /could not be loaded/.test(failText({ status: 500 })), "no answer, or an error, says what happened");
}

console.log("\n## C. The account service");
{
  const routes = read("workers/api/src/lb/routes.ts");
  const imp = read("workers/api/src/lb/improved.ts");
  const sub = routes.slice(routes.indexOf("export async function submit"), routes.indexOf("async function rankOf"));
const applyFn = routes.slice(routes.indexOf("export async function applyRun"), routes.indexOf("async function rankOf"));
  const subOnly = sub.slice(0, sub.indexOf("export interface AcceptedRun"));
  const afterRefusals = (s) => { const at = s.indexOf("await applyRun(env, user.id, run,"); return at > s.indexOf('return refuse("too_quick"') && at > s.indexOf('return refuse("copied"') && at > s.indexOf('return refuse("mismatch"') && /if \(v\.flags\.length\) return refuse/.test(s) && /correct: v\.correctChars/.test(s); };
  chk(afterRefusals(subOnly) && applyFn.includes("await recordRun(env, userId, board, computed.wpm, r.startMs, now, rating ? rating.runPoints : null)"),
    "a run is kept only after every refusal, with the Worker's own speed and, on a rated board, its points");
  chk(/export async function recordRun[\s\S]*?if \(!isImprovedBoard\(board\)/.test(imp), "and only for a board that counts");
  chk(/EXISTS \(SELECT 1 FROM lb_entries e WHERE e\.board = r\.board AND e\.period = 'all' AND e\.user_id = r\.user_id\)/.test(imp), "the board reads only people who hold an entry on it");
  chk(/\.map\(\(r\) => \(\{ rank: r\.rank, handle: r\.handle, gain: gainPercent\(r\.gain\) \}\)\)/.test(imp), "a row on the board is a place, a handle and a gain, never a speed");
  chk(/ranked\.slice\(0, TOP\)\.filter\(\(r\) => !hide\.has\(r\.id\)\)/.test(imp), "the top 20, without the people you blocked");
  chk(/await deleteRuns\(env, user\.id\)/.test(routes.slice(routes.indexOf("export async function deleteMine"))), "Remove my entries deletes the runs");
  chk(/sweepRuns\(env, runsAt, BATCH\)/.test(read("workers/api/src/sweep.ts")), "the hourly sweep deletes old runs");
  chk(/pathname === "\/lb\/improved"\) return improved\.board/.test(read("workers/api/src/index.ts")), "GET /lb/improved is routed above /lb/:board");
  chk(existsSync(join(ROOT, "workers/api/migrations/0030_lb_runs.sql")) && /CREATE TABLE IF NOT EXISTS lb_runs/.test(read("workers/api/migrations/0030_lb_runs.sql")), "migration 0030 makes lb_runs, and the Worker makes it on first use");
}

console.log("\n## D. The site's source");
{
  const nav = read("src/_data/navigation.js");
  /* Compete, its own section since release 125, after Practice and
     before the Library in the owner's order (release 188), from the
     ACCOUNTS spread that holds it. */
  const compete = nav.slice(nav.lastIndexOf("...(ACCOUNTS", nav.indexOf('id: "compete"')), nav.indexOf('id: "library"'));
  /* Release 76 (M.1) puts Rating between them, in Compete's Boards group. */
  chk(/id: "leaderboards"[\s\S]*?label: "Ranked runs"[\s\S]{0,400}?label: "Rating"[\s\S]{0,300}?label: "Most improved", href: "\/most-improved\/"/.test(compete), "Most improved is a row under Compete, in Leaderboards after Ranked runs and Rating (54.3 A; release 76, M.1)");
  chk(/\.\.\.\(ACCOUNTS \? \[[\s\S]*?id: "leaderboards"/.test(compete), "Compete's Leaderboards, with its rows, only with accounts");
  chk(/permalink: on \? "\/most-improved\/" : false/.test(read("src/most-improved.11tydata.js")), "the page is built only with accounts");
  const page = read("src/most-improved.njk");
  chk(/href="\/guide\/most-improved\/" aria-label="How the gain is measured"/.test(page), "the information button opens the guide's Most improved");
  chk(/"Nobody is on this week's board yet\."|>Nobody is on this week's board yet\.</.test(page), "an empty board says so");
  const guideSrc = competePart("most-improved");
  const guide = squash(guideSrc);
  const missingG = GUIDE.filter((s) => !guide.includes(s));
  chk(!missingG.length && guideSrc.includes('<h2 id="most-improved">Most improved</h2>'), "the guide says how the gain is measured", missingG.join(" | "));
  const priv = squash(read("src/privacy.md"));
  const missingP = PRIVACY.filter((s) => !priv.includes(s));
  chk(!missingP.length, "the privacy page says what is kept, who sees it, and for how long", missingP.join(" | "));
  const on = priv.indexOf('<h2 id="site-totals">'), end = priv.indexOf("{% endif %}## Cookies");
  const at = priv.indexOf("**Most improved.**");
  chk(on > 0 && at > on && at < end, "and only in the build with accounts");
  const entry = read("src/changelog/release-54.md");
  chk(/^accounts: true$/m.test(entry) && /^order: 72$/m.test(entry), "54's entry on What's new is about accounts, order 72");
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
  console.log("\n(no _site: the build checks E and the browser checks F are skipped)");
} else {
  const site = (p) => readFileSync(join(SITE, p), "utf8");
  API = apiOf(site("index.html"));
  console.log(`\n## E. The build, with accounts ${API ? "on" : "off"}`);
  const text = (html) => squash(html.replace(/<[^>]+>/g, " ")
    .replace(/&#39;|&#x27;|&apos;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, "&").replace(/[‘’]/g, "'"));
  const guide = text(site(GUIDE_ALL_FILE));
  const priv = text(site("privacy/index.html"));
  const page = join(SITE, "most-improved", "index.html");
  if (!API) {
    chk(!existsSync(page), "no Most improved page");
    chk(!/\/most-improved\//.test(site("index.html")) && !/\/most-improved\//.test(site("privacy/index.html")), "no row or link to it");
    chk(!/Most improved/.test(guide) && !/Most improved/.test(priv), "the guide and the privacy page say nothing of it");
  } else {
    chk(existsSync(page), "the page is built");
    const html = existsSync(page) ? site("most-improved/index.html") : "";
    const sel = (/<select[^>]*id="?mi-test"?[\s\S]*?<\/select>/.exec(html) || [""])[0];
    const opts = [...sel.matchAll(/value="?([a-z0-9-]+)"?/g)].map((m) => m[1]);
    chk(opts.length > 10 && opts.every(isImprovedBoard) && !opts.some((o) => ["daily", "weekly", "year"].includes(o)), "Filters lists only the runs that count", opts.join(" "));
    const compete = existsSync(join(SITE, "menu", "compete", "all", "index.html")) ? (site("menu/compete/all/index.html").match(/<main\b[\s\S]*?<\/main>/) || [""])[0] : "";
    chk(/href="?\/ranked\/"?[\s\S]*?href="?\/most-improved\/"?/.test(compete), "Compete's page has Most improved after Ranked runs, under Leaderboards");
    chk(GUIDE.every((s) => guide.includes(s)), "the guide's section is there");
    chk(PRIVACY.every((s) => priv.includes(s)), "and the privacy paragraph");
  }
}

/* ================================================================ browser */
if (B && built && API) {
  console.log("\n## F. In a browser, against a stand-in service");
  const { chromium } = await import("./lib/gate-browser.mjs");
  const browser = await chromium.launch();
  const errors = [];
  const cors = { "access-control-allow-origin": new URL(B).origin, "access-control-allow-credentials": "true", "access-control-allow-headers": "Content-Type", "access-control-allow-methods": "GET,POST,PUT,DELETE" };
  const now = new Date();
  const resetsAt = new Date(now.getTime() + 3 * 86400000).toISOString();
  const BOARD = (extra = {}) => ({ board: "time-60", week: "2026-W47", now: now.toISOString(), resetsAt, need: 5, weeksBefore: 4, top: 20, entries: [], version: 1, ...extra });
  const session = () => JSON.stringify({ user: { id: "u-1", handle: "QuietOtter" }, expiresAt: new Date(Date.now() + 864e5).toISOString(), lastVerifiedAt: new Date().toISOString() });

  async function open(answer, { signedIn = false, url = "/most-improved/" } = {}) {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block" });
    const p = await ctx.newPage();
    p.on("pageerror", (e) => errors.push(String(e).slice(0, 200)));
    const asked = [];
    await p.route(`${API}/**`, async (r) => {
      if (r.request().method() === "OPTIONS") return r.fulfill({ status: 204, headers: cors });
      const u = new URL(r.request().url());
      if (u.pathname === "/auth/me") {
        return signedIn
          ? r.fulfill({ status: 200, contentType: "application/json", headers: cors, body: JSON.stringify({ user: { id: "u-1", handle: "QuietOtter" }, expiresAt: new Date(Date.now() + 864e5).toISOString() }) })
          : r.fulfill({ status: 401, contentType: "application/json", headers: cors, body: '{"error":"unauthenticated"}' });
      }
      if (u.pathname === "/lb/improved") {
        asked.push(u.searchParams.get("board"));
        const out = typeof answer === "function" ? answer(u) : answer;
        return r.fulfill({ status: out.status || 200, contentType: "application/json", headers: cors, body: JSON.stringify(out.body) });
      }
      return r.fulfill({ status: 404, contentType: "application/json", headers: cors, body: '{"error":"not_found"}' });
    });
    if (signedIn) {
      await p.goto(`${B}/privacy/`, { waitUntil: "load" });
      await p.evaluate((s) => localStorage.setItem("tt:session.v1", s), session());
    }
    await p.goto(`${B}${url}`, { waitUntil: "load" });
    await p.waitForFunction(() => { const s = document.getElementById("mi-status"); return s && (s.hidden || !/^Loading/.test(s.textContent)); }, null, { timeout: 10000 }).catch(() => {});
    return { ctx, p, asked };
  }
  const vis = (p, sel) => p.isVisible(sel).catch(() => false);
  const rows = (p, sel) => p.$$eval(`${sel} .glist__row`, (rs) => rs.map((r) => [...r.children].map((s) => {
    /* A count is two spans: the short one drawn, the words for a screen reader. */
    const shown = s.querySelector(':scope > [aria-hidden="true"]'), said = s.querySelector(":scope > .visually-hidden");
    return shown && said && !s.matches(".place") ? `${shown.textContent.trim()} (${said.textContent.trim()})` : s.textContent.trim();
  }).join(" = ")));

  {
    const { ctx, p, asked } = await open({ body: BOARD({ entries: [{ rank: 1, handle: "BraveFinch", gain: 50 }, { rank: 2, handle: "CalmHeron", gain: 10 }] }) });
    chk(JSON.stringify(await rows(p, "#mi-entries")) === '["1st BraveFinch = +50%","2nd CalmHeron = +10%"]', "signed out: the board, by place, handle and gain", JSON.stringify(await rows(p, "#mi-entries")));
    chk(asked[0] === "time-60" && (await p.textContent("#mi-heading")) === "60-second test", "it opens on the 60-second test", JSON.stringify(asked));
    chk(await vis(p, "#mi-signed-out") && !(await vis(p, "#mi-mine")), "and says your own gain needs an account, with no Your gain");
    chk(/^Resets in (3 d 0 h|2 d 23 h)$/.test((await p.textContent("#mi-reset")) || ""), "the week's reset, by the service's clock", await p.textContent("#mi-reset"));
    /* Filters: the test and the language; the address follows. */
    await p.click("#mi-filters-open");
    const options = await p.$$eval("#mi-test option", (os) => os.map((o) => o.value));
    chk(!options.some((o) => ["daily", "weekly", "year"].includes(o)), "Filters has no Daily, Weekly challenge or text of the year", options.join(" "));
    await p.selectOption("#mi-test", "words-50");
    await p.selectOption("#mi-lang", "de");
    await p.waitForTimeout(400);
    chk(asked.at(-1) === "words-50-de" && /[?&]board=words-50-de$/.test(p.url()), "choosing the 50-word test in German shows its board, and the address says so", `${asked.join(" ")} ${p.url()}`);
    await ctx.close();
  }
  {
    const { ctx, p } = await open({ body: BOARD() });
    chk(await vis(p, "#mi-empty") && (await p.textContent("#mi-empty")).trim().replace(/’/g, "'") === "Nobody is on this week's board yet.", "an empty board says so");
    await ctx.close();
  }
  {
    const { ctx, p } = await open({ status: 404, body: { error: "no_board", message: "No such board." } });
    chk((await p.textContent("#mi-status")).trim() === "Most improved is not ready yet. Try again later.", "a service from before release 54: not ready, said plainly");
    chk(!(await vis(p, "#mi-board")) && !(await vis(p, "#mi-mine")) && !(await vis(p, "#mi-filters-open")), "and nothing else shows");
    await ctx.close();
  }
  {
    const { ctx, p } = await open({ body: BOARD({ me: { runsWeek: 2, runsBefore: 7, best: 60, average: 50, gain: null, listed: false, rank: null } }) }, { signedIn: true });
    chk(await vis(p, "#mi-mine") && /^You are not on this board yet\./.test((await p.textContent("#mi-missing")).trim()), "signed in, without enough runs: what is missing (54.4 A)");
    chk(JSON.stringify(await rows(p, "#mi-mine-rows")) === '["Runs this week = 2/5 (2 of 5)","Runs in the four weeks before = 5/5 (5 of 5)"]', "and the runs in each period", JSON.stringify(await rows(p, "#mi-mine-rows")));
    chk((await p.getAttribute("#mi-play", "href")) === "/practice/?ranked=time-60" && !(await vis(p, "#mi-signed-out")), "Start a ranked run starts this board's run");
    await ctx.close();
  }
  {
    const { ctx, p } = await open({ body: BOARD({ entries: [{ rank: 1, handle: "BraveFinch", gain: 50 }, { rank: 2, handle: "QuietOtter", gain: 10 }], me: { runsWeek: 6, runsBefore: 9, best: 55, average: 50, gain: 10, listed: true, rank: 2 } }) }, { signedIn: true });
    const mine = await rows(p, "#mi-mine-rows");
    chk(mine[0] === "Place = 2nd" && mine[1] === "Gain = +10%" && /^Best this week = 55/.test(mine[2] || "") && /^Average of the four weeks before = 50/.test(mine[3] || "") && !(await vis(p, "#mi-missing")), "signed in, on the board: place, gain, best and average", JSON.stringify(mine));
    await ctx.close();
  }
  chk(!errors.length, "no page errors", errors.join(" | "));
  await browser.close();
} else if (B && built && !API) {
  console.log("\n(accounts off: nothing to open in a browser; E holds that there is no page)");
} else if (built) {
  console.log("\n(BASE_URL not set: the browser checks F are skipped)");
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
