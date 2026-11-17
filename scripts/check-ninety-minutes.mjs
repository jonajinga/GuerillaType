#!/usr/bin/env node
/* check-ninety-minutes: release 84, ninety minutes before any
   leaderboard (plans/boards.md, "Release 84, ninety minutes before any
   leaderboard"; src/assets/js/engine/ninety.js, the Worker's
   src/lb/ninety.ts). The account service's side (the copies read, the
   mark kept, the ticket, the submission, the weekly hour, a quote's
   board) is tested in workers/api/test/ninety.test.ts.

   Node, always:
     A. The count and the words: a copy's own days, runs and games, at
        most 24 hours a day, from the fields sync/merge.js really sums;
        the one line, and the card's.
     B. The account service: GET /lb/ready above /lb/:board; the rule
        before a ticket is spent, on a quote's board, and before the
        weekly hour's one start; a ticket and GET /lb/mine say how much
        is left; the copies read, the mark the only thing kept, made on
        first use and by migration 0051.
     C. The site's source: the ranked run's card (no Submit, the line,
        a sync before the next ticket), the board's own line, the Ranked
        runs page's line, a quote's card, the refusal in words, and the
        guide, the privacy page, What's new and the record.
   The build (when _site is there), in whichever mode it was made:
     D. Accounts off: not a word of it. Accounts on: the guide, the
        privacy page, the Ranked runs page's line and What's new.
   Browser (BASE_URL, accounts on; the service is answered by the gate):
     E. The Ranked runs page says how much is left, and nothing once
        there; a board's own line says it, and an older service says
        nothing; a ranked run under the 90 minutes is typed, its card
        says it is not placed and how much is left, with no Submit; the
        weekly hour's refusal offers the hour and the unranked text.

   Usage: node scripts/check-ninety-minutes.mjs
          BASE_URL=http://localhost:8765 node scripts/check-ninety-minutes.mjs */

import { existsSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { NINETY_MS, DAY_MS, typedMsOfCopy, minutesLeft, waitText, cardText, NOT_PLACED } from "../src/assets/js/engine/ninety.js";
import { ADDITIVE, ownOf } from "../src/assets/js/sync/merge.js";
import { rankedText } from "../src/assets/js/engine/ranked.js";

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
const MIN = 60000;

const LINE12 = "12 minutes more of any typing, and your runs go on the boards.";
const GUIDE_RULE = "An account has to be a day old before it can play a ranked run, and your runs go on a board only once you have typed for 90 minutes in all";
const GUIDE = "Your runs go on the boards once you have typed for 90 minutes in all, in any mode, in the profiles in your account. The account service counts them from the copies of those profiles it already keeps, so nothing more is sent; a profile kept on one device only does not count, and a run counts once it has synced. Until then, your own line on a board, the Ranked runs page and a ranked run's card say how many minutes are left, and the card offers no Submit. A run typed before the 90 minutes counts toward them, but it does not go on a board, then or later.";
const PRIVACY = "**The 90 minutes before the boards.** Your runs go on a board only once you have typed for 90 minutes in all. To know, the account service reads one thing from the copies of your profiles it already keeps for sync: how long each day's typing took, which it adds up. Nothing more is sent for it. It keeps nothing of the count, and once you reach 90 minutes it keeps only a mark that your account has, so it never reads the copies for this again. The mark goes when you delete your account.";

console.log("\n## A. The count and the words");
{
  chk(NINETY_MS === 90 * MIN && DAY_MS === 24 * 60 * MIN, "90 minutes, and a day of 24 hours");
  chk(ADDITIVE.daily.sum.includes("timeMs") && ADDITIVE.daily.sum.includes("gameMs"), "a day's runs (timeMs) and games (gameMs) are sums across devices in sync/merge.js, so each copy's own part adds up to the profile's");
  const profile = { daily: { "2026-11-01": { sessions: 2, timeMs: 20 * MIN, chars: 900 }, "2026-11-02": { sessions: 1, timeMs: 5 * MIN, chars: 300, games: 1, gameMs: 4 * MIN, gameChars: 200 } }, lifetime: { totalMs: 25 * MIN } };
  chk(typedMsOfCopy({ own: ownOf(profile) }) === 29 * MIN, "a copy as sync writes it (ownOf) counts its runs and games: 29 minutes", typedMsOfCopy({ own: ownOf(profile) }));
  const based = { ...profile, sync: { base: { daily: { "2026-11-01": { sessions: 1, timeMs: 15 * MIN, chars: 500 } }, lifetime: {} } } };
  chk(typedMsOfCopy({ own: ownOf(based) }) === 14 * MIN, "and only this device's own part, never what it folded in from the others", typedMsOfCopy({ own: ownOf(based) }));
  chk(typedMsOfCopy({ own: { daily: { "2026-11-01": { timeMs: 3 * DAY_MS } } } }) === DAY_MS, "a day counts for 24 hours at most");
  chk(typedMsOfCopy({ own: { daily: { "x": { timeMs: MIN }, "2026-11-01": { timeMs: -MIN, gameMs: "5" } } } }) === 0 && typedMsOfCopy("nonsense") === 0 && typedMsOfCopy({ own: { lifetime: { totalMs: NINETY_MS } } }) === 0,
    "a day that is not a date, a figure that is not a number, or a copy the site does not write counts nothing");
  chk(waitText(12 * MIN) === LINE12 && waitText(1) === "1 minute more of any typing, and your runs go on the boards." && minutesLeft(61000) === 2 && minutesLeft(0) === 0, "the one line, in whole minutes rounded up", waitText(12 * MIN));
  chk(NOT_PLACED === "Not submitted: this run counts toward your 90 minutes, not on a board." && cardText(14 * MIN, 2 * MIN) === `${NOT_PLACED} ${LINE12}` && cardText(MIN, 2 * MIN) === `${NOT_PLACED} That makes 90 minutes, so your next ranked run can go on the boards.`,
    "the ranked card: not placed, and how much is left with this run counted", cardText(14 * MIN, 2 * MIN));
}

console.log("\n## B. The account service");
{
  const idx = read("workers/api/src/index.ts");
  const readyAt = idx.indexOf('pathname === "/lb/ready"'), boardAt = idx.indexOf('match(pathname, "/lb/:board")');
  chk(readyAt > 0 && boardAt > readyAt && /m === "GET" && pathname === "\/lb\/ready"\) return ninety\.ready\(request, env, ctx\)/.test(idx), "GET /lb/ready is a fixed path, above /lb/:board");
  const routes = read("workers/api/src/lb/routes.ts");
  const sub = routes.slice(routes.indexOf("export async function submit("), routes.indexOf("/* 1 + how many entries are ahead"));
  const spend = sub.indexOf("DELETE FROM lb_tickets"), quoteAt = sub.indexOf("if (quoteRun) {");
  const readyCalls = [...sub.matchAll(/await assertReady\(env, user\.id\);/g)].map((m) => m.index);
  chk(readyCalls.length === 2 && readyCalls[0] > quoteAt && readyCalls[1] < spend && readyCalls.every((i) => i < sub.indexOf("rankedText(board, t.s)")), "a submission is refused under the 90 minutes before its ticket is spent, and a quote's board too");
  const tk = routes.slice(routes.indexOf("export async function ticket("), routes.indexOf("/* The reason a refused run is given"));
  chk(/if \(isHourBoard\(board\)\) await assertReady\(env, user\.id\);\s*else wait = waitOf\(await readiness\(env, user\.id\)\);/.test(tk) && tk.indexOf("assertReady") < tk.indexOf("startHour") && /return json\(\{ \.\.\.response, \.\.\.wait \}, request, env\);/.test(tk),
    "the weekly hour's ticket is refused before its one start is written; any other board's ticket says how much is left");
  chk(/const wait = waitOf\(await readiness\(env, user\.id\)\);\s*return json\(\{ now: new Date\(nowMs\)\.toISOString\(\), entries, \.\.\.wait \}/.test(routes), "GET /lb/mine says how much is left, for the Ranked runs page");
  const n = read("workers/api/src/lb/ninety.ts");
  chk(/FROM profile_blobs WHERE user_id = \?/.test(n) && /env\.SYNC\.get\(keyFor\(userId, r\.profile_id, r\.device_id\)\)/.test(n) && /typedMsOfCopy\(await readCopy\(/.test(n) && /if \(total >= enough\) break;/.test(n),
    "the count is read from the copies the account already holds, and stops at 90 minutes");
  chk(/MAX_INFLATED = 16 \* 1024 \* 1024/.test(n) && /if \(total > MAX_INFLATED\) \{ await reader\.cancel\(\)/.test(n), "a copy is read only up to 16 MB inflated");
  const writes = [...n.matchAll(/\b(INSERT INTO|UPDATE|DELETE FROM) (\w+)/g)].map((m) => `${m[1]} ${m[2]}`);
  chk(writes.length === 1 && writes[0] === "INSERT INTO lb_ready", "the one thing written is the mark, lb_ready", writes.join(", "));
  chk(/SELECT 1 AS x FROM lb_ready WHERE user_id = \?/.test(n) && n.indexOf("FROM lb_ready WHERE") < n.indexOf("await typedMs(env, userId)"), "once marked, the copies are not read again");
  chk(/new HttpError\(403, "not_ninety", waitText\(r\.leftMs\), \{ leftMs: r\.leftMs, minutes: r\.minutes \}\)/.test(n), "the refusal says how much is left, in the site's own words");
  const mig = existsSync(join(ROOT, "workers/api/migrations/0051_ninety_minutes.sql")) ? read("workers/api/migrations/0051_ninety_minutes.sql") : "";
  const norm = (s) => s.replace(/\s+/g, " ").replace(/;\s*$/, "").trim();
  const made = (n.match(/const CREATE = `([^`]+)`/) || [])[1] || "";
  chk(mig && norm(mig.split("\n").filter((l) => !l.startsWith("--")).join("\n")) === norm(made), "migration 0051 makes the same table the Worker makes on first use", norm(made));
  chk(/user_id TEXT PRIMARY KEY REFERENCES users\(id\) ON DELETE CASCADE/.test(made), "the mark is the account and nothing else, and goes with it");
  chk(/readonly extra\?: Record<string, unknown>/.test(read("workers/api/src/http.ts")) && /\.\.\.\(error\.extra \?\? \{\}\), error: error\.code/.test(read("workers/api/src/http.ts")), "an error can carry how much is left beside its code");
  chk(existsSync(join(ROOT, "workers/api/test/ninety.test.ts")), "the Worker's tests are there");
}

console.log("\n## C. The site's source");
{
  const run = read("src/assets/js/pages/ranked-run.js");
  chk(/const waiting = ticket && ticket\.wait && Number\.isFinite\(ticket\.wait\.leftMs\) \? ticket\.wait : null;/.test(run) && /cardText\(waiting\.leftMs, r && r\.ms\)/.test(run) && /if \(check && check\.ok && !waiting\) \{/.test(run),
    "a ranked run's card under the 90 minutes: not placed, how much is left, and no Submit");
  chk(/const synced = ticket && ticket\.wait \? syncFirst\(\) : null;/.test(run) && /if \(synced\) await synced;/.test(run) && /e\.syncNow\(\)/.test(run), "the next ranked run syncs first, so its ticket counts the one just typed");
  chk(/err\.code === "not_ninety"\)\) \{ paintHourShut\(errorText\(err\)\); return null; \}/.test(run), "the weekly hour's refusal offers the hour and the unranked text, not Try again");
  const boards = read("src/assets/js/lb/boards.js");
  chk(/case "not_ninety": return err\.body && Number\.isFinite\(err\.body\.leftMs\) \? waitText\(err\.body\.leftMs\)/.test(boards), "the refusal in words: the one line");
  const lb = read("src/assets/js/pages/leaderboards-boot.js");
  chk(/const r = await lb\.getReady\(\);/.test(lb) && /`You are not on this board yet\. \$\{waitText\(waiting\.leftMs\)\}`/.test(lb) && (lb.match(/askReady\(\);/g) || []).length === 2, "a board asks once, and your own line says how much is left");
  chk(/export const getReady = \(\) => apiFetch\("\/lb\/ready", \{ quiet: true \}\);/.test(read("src/assets/js/net/lb-api.js")), "through the one door to the account service");
  chk(/<p class="glist__footnote" id="ranked-wait" role="status" hidden><\/p>/.test(read("src/ranked.njk")) && /if \(res\.wait\) set\(waitLine, waitText\(res\.wait\.leftMs\)\);/.test(read("src/assets/js/pages/ranked-boot.js")), "the Ranked runs page has one line for it, from GET /lb/mine");
  const q = read("src/assets/js/lb/quote-board.js");
  chk(/const wait = await waitingFor\(\);/.test(q) && q.indexOf("const wait = await waitingFor();") < q.indexOf('submit.id = "tt-quote-submit"') && /line\.id = "tt-quote-wait";/.test(q), "a quote's card shows the line in place of Submit");
  chk(squash(read("src/_includes/partials/guide/accounts-leaderboards-and-public-profiles.md")).includes(GUIDE) && squash(read("src/_includes/partials/guide/accounts-leaderboards-and-public-profiles.md")).includes(GUIDE_RULE), "the guide's Ranked runs and How ranking works say the rule");
  chk(!/never reads your synced data/.test(read("src/_includes/partials/guide/accounts-leaderboards-and-public-profiles.md")), "and no longer says the server never reads synced data");
  chk(squash(read("src/privacy.md")).includes(PRIVACY), "the privacy page says what is read and kept");
  const entry = read("src/changelog/release-84.md");
  chk(/^release: 84$/m.test(entry) && /^order: 99$/m.test(entry) && /^accounts: true$/m.test(entry) && /^labels: \[compete\]$/m.test(entry), "84's entry on What's new is about accounts, order 99");
  chk(/^## Release 84: Ninety minutes before any leaderboard/m.test(read("CHANGELOG.md")), "CHANGELOG.md has its entry");
  const rec = read("plans/boards.md");
  const at = rec.indexOf("## Release 84, ninety minutes before any leaderboard"), owner = rec.indexOf("## The owner's answers of 16 November 2026");
  chk(at > 0 && owner > at && /not placed, now or later\*\* \(the plainer rule/.test(rec), "the record in plans/boards.md, before the owner's answers of 16 November");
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
  const site = (p) => (existsSync(join(SITE, p)) ? readFileSync(join(SITE, p), "utf8") : "");
  API = apiOf(site("index.html"));
  console.log(`\n## D. The build, with accounts ${API ? "on" : "off"}`);
  const plain = (p) => squash(site(p).replace(/<[^>]+>/g, " ").replace(/&#39;|&#x27;|&rsquo;|’/g, "'"));
  const words = /90 minutes in all|90 minutes before the boards|Ninety minutes before the leaderboards/;
  if (!API) {
    const pages = ["guide/index.html", "privacy/index.html", "changelog/index.html"];
    const found = pages.filter((p) => words.test(plain(p)));
    chk(!found.length, "not a word of it in the guide, the privacy page or What's new", found.join(", "));
    chk(!existsSync(join(SITE, "ranked", "index.html")), "and no Ranked runs page");
  } else {
    chk(plain("guide/index.html").includes("Your runs go on the boards once you have typed for 90 minutes in all"), "the guide says the rule");
    chk(plain("privacy/index.html").includes("The 90 minutes before the boards."), "the privacy page says what is read and kept");
    chk(/id="?ranked-wait"?/.test(site("ranked/index.html")), "the Ranked runs page has its line, hidden until the service says");
    chk(plain("changelog/index.html").includes("Ninety minutes before the leaderboards"), "What's new has release 84");
  }
}

/* ================================================================ browser */
if (B && built && API) {
  console.log("\n## E. In a browser, against a stand-in service");
  const { chromium } = await import("./lib/gate-browser.mjs");
  const browser = await chromium.launch();
  const errors = [];
  const cors = { "access-control-allow-origin": new URL(B).origin, "access-control-allow-credentials": "true", "access-control-allow-headers": "Content-Type", "access-control-allow-methods": "GET,POST,PUT,DELETE" };
  const session = () => JSON.stringify({ user: { id: "u-1", handle: "QuietOtter" }, expiresAt: new Date(Date.now() + 864e5).toISOString(), lastVerifiedAt: new Date().toISOString() });
  const now = Date.now();
  const SEED = 777;
  const BOARD = { board: "time-15", period: "2026-W47", layout: null, entries: [{ rank: 1, handle: "BraveFinch", wpm: 120.4, raw: 125, acc: 98, consistency: 80, ms: 15000, at: new Date(now).toISOString(), layout: "qwerty", public: false, pic: null, proof: null }], total: 1, now: new Date(now).toISOString(), resetsAt: new Date(now + 3 * 864e5).toISOString(), first: "2026-W47", near: false, version: 2, me: null };
  const json = (r, status, body) => r.fulfill({ status, contentType: "application/json", headers: cors, body: JSON.stringify(body) });

  /* answers: { ready, mine, ticket } — each { status, body }, or absent for 404. */
  async function open(path, answers = {}) {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block" });
    const p = await ctx.newPage();
    p.on("pageerror", (e) => errors.push(String(e).slice(0, 200)));
    const asked = [];
    await p.route(`${API}/**`, async (r) => {
      const req = r.request();
      if (req.method() === "OPTIONS") return r.fulfill({ status: 204, headers: cors });
      const u = new URL(req.url());
      asked.push(`${req.method()} ${u.pathname}`);
      if (u.pathname === "/auth/me") return json(r, 200, { user: { id: "u-1", handle: "QuietOtter" }, expiresAt: new Date(Date.now() + 864e5).toISOString() });
      const a = u.pathname === "/lb/ready" ? answers.ready : u.pathname === "/lb/mine" ? answers.mine : u.pathname === "/lb/ticket" ? answers.ticket : u.pathname === "/lb/submit" ? answers.submit : null;
      if (a) return json(r, a.status || 200, a.body);
      if (u.pathname.startsWith("/lb/") && /^\/lb\/[a-z0-9-]+$/.test(u.pathname) && !["/lb/ready", "/lb/mine", "/lb/ticket", "/lb/submit"].includes(u.pathname)) return json(r, 200, { ...BOARD, board: u.pathname.slice(4) });
      return json(r, 404, { error: "not_found", message: "No such endpoint." });
    });
    await p.goto(`${B}/privacy/`, { waitUntil: "load" });
    await p.evaluate((s) => localStorage.setItem("tt:session.v1", s), session());
    await p.goto(B + path, { waitUntil: "load" });
    return { ctx, p, asked };
  }
  const txt = async (p, sel) => ((await p.textContent(sel).catch(() => "")) || "").trim();
  const vis = (p, sel) => p.isVisible(sel).catch(() => false);
  const WAIT = { leftMs: 12 * MIN, minutes: 12 };

  {
    const { ctx, p } = await open("/ranked/", { mine: { body: { now: new Date(now).toISOString(), entries: [], wait: WAIT } } });
    await p.waitForFunction(() => !document.getElementById("ranked-wait").hidden, null, { timeout: 10000 }).catch(() => {});
    chk((await txt(p, "#ranked-wait")) === LINE12 && (await vis(p, "#ranked-wait")), "the Ranked runs page, under the 90 minutes: how much is left", await txt(p, "#ranked-wait"));
    await ctx.close();
  }
  {
    const { ctx, p } = await open("/ranked/", { mine: { body: { now: new Date(now).toISOString(), entries: [] } } });
    await p.waitForFunction(() => [...document.querySelectorAll("[data-ranked-value]")].some((v) => !v.hidden), null, { timeout: 10000 }).catch(() => {});
    chk(!(await vis(p, "#ranked-wait")) && /Not entered/.test(await txt(p, ".ranked")), "and once there, no line, as before");
    await ctx.close();
  }
  {
    const { ctx, p, asked } = await open("/leaderboards/?board=time-15", { ready: { body: { ready: false, ...WAIT } } });
    await p.waitForSelector("#lb-me-wait", { timeout: 10000 }).catch(() => {});
    chk((await txt(p, "#lb-me-wait")) === `You are not on this board yet. ${LINE12}` && asked.filter((x) => x === "GET /lb/ready").length === 1, "a board, under the 90 minutes: your own line says how much is left, from one request", await txt(p, "#lb-me-wait"));
    await ctx.close();
  }
  {
    const { ctx, p } = await open("/leaderboards/?board=time-15", {});
    await p.waitForSelector(".lb__me-none", { timeout: 10000 }).catch(() => {});
    await p.waitForTimeout(400);
    chk((await txt(p, ".lb__me-none")) === "You are not on this board yet." && !(await p.$("#lb-me-wait")), "an older service, which does not know the request, says nothing more", await txt(p, ".lb__me-none"));
    await ctx.close();
  }
  {
    const ticket = { body: { ticket: "t.sig", seed: SEED, board: "words-10", period: "2026-W47", issuedAt: new Date(now).toISOString(), expiresAt: new Date(now + 600000).toISOString(), wait: { leftMs: 14 * MIN, minutes: 14 } } };
    const { ctx, p, asked } = await open("/practice/?ranked=words-10", { ticket });
    await p.waitForFunction(() => window.__tt && window.__tt.host.dataset.state === "ready" && !document.getElementById("tt-stage").hidden, null, { timeout: 15000 }).catch(() => {});
    const text = rankedText("words-10", SEED);
    const onScreen = await p.evaluate(() => (Array.isArray(window.__tt.target) ? window.__tt.target.join(" ") : window.__tt.target));
    chk(onScreen === text, "under the 90 minutes, a ranked run is still given its text, to type", String(onScreen).slice(0, 60));
    let seed = 7;
    const rnd = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
    for (const ch of Array.from(text)) {
      await p.keyboard.type(ch);
      await p.waitForTimeout(80 + Math.floor(rnd() * 110));
    }
    await p.waitForSelector("#tt-ranked-verdict", { timeout: 15000 }).catch(() => {});
    const card = await p.evaluate(() => ({
      verdict: (document.getElementById("tt-ranked-verdict") || {}).textContent || "", reason: (document.getElementById("tt-ranked-verdict") || { dataset: {} }).dataset.reason || "",
      submit: !!document.getElementById("tt-ranked-submit"), board: !!document.getElementById("tt-ranked-board"), ms: window.__tt && window.__tt.lastResult ? window.__tt.lastResult.ms : null,
    }));
    chk(card.reason === "not_ninety" && card.verdict.startsWith(NOT_PLACED) && /^(13|14) minutes more of any typing, and your runs go on the boards\.$/.test(card.verdict.slice(NOT_PLACED.length + 1)),
      "its card: not submitted, it counts toward the 90 minutes, and how much is left once it is counted", card.verdict);
    chk(!card.submit && card.board && !asked.includes("POST /lb/submit"), "no Submit, See the board instead, and nothing sent", JSON.stringify(card));
    await ctx.close();
  }
  {
    const ticket = { status: 403, body: { error: "not_ninety", message: LINE12, leftMs: 12 * MIN, minutes: 12 } };
    const { ctx, p } = await open("/practice/?ranked=hour", { ticket });
    await p.waitForSelector("#tt-ranked-note", { timeout: 10000 }).catch(() => {});
    chk((await txt(p, "#tt-ranked-note")) === LINE12 && (await vis(p, "#tt-ranked-hour")) && !(await p.$("#tt-ranked-start")), "the weekly hour under the 90 minutes: the line, the hour's page and the unranked text, and no Try again", await txt(p, "#tt-ranked-note"));
    await ctx.close();
  }
  chk(!errors.length, "no page errors", errors.join(" | "));
  await browser.close();
} else if (B && built && !API) {
  console.log("\n(accounts off: nothing to open in a browser; D holds that there is nothing to see)");
} else if (built) {
  console.log("\n(BASE_URL not set: the browser checks E are skipped)");
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
