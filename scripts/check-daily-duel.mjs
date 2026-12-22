#!/usr/bin/env node
/* The duel of the day (release 418; plans/duels-and-live-races.md, D7).

   Each day the daily text is one text for everyone, and a signed-in
   person may type it once as a duel against one counted run of today's
   daily board, a little faster than they are, shown by codename as a
   second cursor. It needs no friend and no link.

   Node, always:
     A. The account service: migration 0089 (daily_duels and
        daily_duel_totals, each deleted with the account, and no ALTER),
        the routes above /duels/:id, the rules of the choice (the band,
        the counted entries of the English daily board with a kept log,
        not the person, nobody blocked, nobody who turned the switch off),
        a run replayed once a day with no ticket and no entry, the totals
        for the record and their deletion with Keep my duel record, the
        switch, the sweep, and the Worker tests.
     B. The site's source: the kind in pages/duel-run.js and where
        practice-boot.js names it beside ?open=, the row on Duels, the
        record's last row, the line on the daily run's card, the
        switch's row, the privacy page, the guide, the help sheet, the
        What's new entry and the registration of this gate.
   The build (when _site is there):
     C. Accounts on: /d/ is built with Today's duel's row and its help.
        Accounts off: no page names it or its switch.
   A browser (with BASE_URL, against a build with accounts on), the
   account service answered by this gate:
     D. Duels: the Today's duel row in its three states (to type, typed,
        nobody yet) above Waiting for you, the record's last row, "Daily
        duels", written won of typed; signed out, none of it is asked.
     E. The run, /practice/?dailyduel=1: the line above the text (the
        codename, the speed and the length), the one sentence, the second
        cursor from the opponent's log, no Count my run; the finish on a
        list of two rows with Add friend and no Rematch or Pass it on;
        nothing is sent to the boards.
     F. Nobody yet, and already typed: the panel's words and its button.
     Each at 390 and 320 px: nothing cut off or under 12 px, every button
     44 px tall.

   Usage: node scripts/check-daily-duel.mjs (npm run daily-duel)
          BASE_URL=http://127.0.0.1:8765 npm run daily-duel */
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { competePart } from "./lib/guide-compete.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
let pass = 0, fail = 0;
const chk = (ok, label, detail = "") => { console.log(`  ${ok ? "PASS" : "FAIL"}  ${label}${!ok && detail ? "  " + String(detail).slice(0, 300) : ""}`); ok ? pass++ : fail++; };
const read = (p) => readFileSync(join(ROOT, p), "utf8");
const exists = (p) => existsSync(join(ROOT, p));

console.log("## A. The account service");
{
  const idx = read("workers/api/src/index.ts");
  const at = (x) => idx.indexOf(x);
  const mig = readdirSync(join(ROOT, "workers/api/migrations")).find((f) => /^0089_/.test(f));
  const sql = mig ? read(`workers/api/migrations/${mig}`) : "";
  chk(!!mig && /CREATE TABLE IF NOT EXISTS daily_duels[\s\S]*user_id TEXT NOT NULL REFERENCES users\(id\) ON DELETE CASCADE[\s\S]*opp_id\s+TEXT REFERENCES users\(id\) ON DELETE SET NULL[\s\S]*PRIMARY KEY \(user_id, day\)/.test(sql)
    && /CREATE TABLE IF NOT EXISTS daily_duel_totals[\s\S]*user_id TEXT PRIMARY KEY REFERENCES users\(id\) ON DELETE CASCADE/.test(sql) && !/\bALTER TABLE\b/i.test(sql), "migration 0089 makes daily_duels and daily_duel_totals, deleted with the account, and changes no table", mig);
  const nums = readdirSync(join(ROOT, "workers/api/migrations")).map((f) => f.slice(0, 4)).sort();
  chk(new Set(nums).size === nums.length, "and no two migrations share a number");
  const rt = ['"/duels/daily"', '"/duels/daily/ghost"', '"/duels/daily/run"', '"/duels/daily/sharing"'];
  chk(rt.every((r) => at(r) > 0) && rt.every((r) => at(r) < at('match(pathname, "/duels/:id")')), "the routes: /duels/daily, /ghost, /run and /sharing, all above /duels/:id");
  const dd = read("workers/api/src/social/daily-duel.ts");
  chk(/BAND_LOW = 1\.03, BAND_HIGH = 1\.08, BAND_AIM = 1\.05/.test(dd) && /avg \* BAND_LOW && e\.wpm <= avg \* BAND_HIGH/.test(dd) && /e\.wpm > avg/.test(dd), "the band is 1.03 to 1.08 times the average, aimed at 1.05; else the nearest faster; else the nearest");
  chk(/e\.board = \?1 AND e\.period = \?2 AND e\.proof_key IS NOT NULL AND e\.user_id != \?3/.test(dd) && /const BOARD = "daily"/.test(dd) && /periodFor\(BOARD, Date\.now\(\)\)/.test(dd), "an opponent is a counted entry of today on the English daily board with a kept log, never the person");
  chk(/notOptedOut\("e\.user_id", "daily_duel"\)/.test(dd) && /FROM blocks b WHERE \(b\.user_id = \?3 AND b\.blocked_id = e\.user_id\) OR \(b\.user_id = e\.user_id AND b\.blocked_id = \?3\)/.test(dd), "never someone who turned off the switch, nor anyone blocked either way");
  chk(/averageFor\(env, user\.id/.test(dd) && /avg === null/.test(dd) && /Math\.floor\(list\.length \/ 2\)/.test(dd) && /export async function averageFor/.test(read("workers/api/src/social/duels.ts")), "the average is the handicap's own, else the browser's, else the median entry");
  chk(/ON CONFLICT \(user_id, day\) DO NOTHING/.test(dd) && /if \(row && row\.wpm === null\)/.test(dd) && /none: true, day, endsAt/.test(dd), "the opponent is chosen once and kept; with nobody to race, none and no row");
  const run = dd.slice(dd.indexOf("export async function run"), dd.indexOf("/* Rows 30 days old"));
  chk(/checkedRun\(BOARD, dailySeed\(open\.day\), body\.log/.test(run) && /UPDATE daily_duels SET wpm = \?[\s\S]{0,60}WHERE user_id = \? AND day = \? AND wpm IS NULL/.test(run) && /"typed", "You have typed today's duel\."/.test(run), "a run is replayed against the day's text, and typed once a day");
  chk(!/lb_entries|issueTicket|lb_tickets|INSERT INTO lb_/.test(run) && /judgeSpeeds\(\{ wpm \}, \{ wpm: theirs \}\)/.test(run) && /outcome = \?/.test(run) && /TIE = 0\.5/.test(dd) && /row\.outcome \? row\.outcome === "tied"/.test(dd), "it makes no entry and takes no ticket, is judged by speed as a recording is, keeps its outcome, and leaves one judged before that to the old rule");
  const dr = read("workers/api/src/social/duel-record.ts");
  chk(/export async function recordDaily/.test(dr) && /optedOut\(env, userId, "duel_record"\)\) return false/.test(dr) && /DELETE FROM daily_duel_totals WHERE user_id = \?1/.test(dr) && /\.\.\.\(daily \? \{ daily \} : \{\}\)/.test(dr), "the record: totals for the person alone, none while Keep my duel record is off, deleted when it goes off, and answered as daily");
  chk(!/duel_record \(/.test(dd.replace(/\/\*[\s\S]*?\*\//g, "")), "the opponent is never put in duel_record");
  chk(/"daily_duel"/.test(read("workers/api/src/social/defaults.ts")) && /GET and PUT \/duels\/daily\/sharing/.test(dd) && /setOptOut\(env, user\.id, "daily_duel", !body\.on\)/.test(dd), "the switch is an opt_outs row, daily_duel, on until turned off");
  chk(!/sweepDailyDuels\(env/.test(read("workers/api/src/sweep.ts")), "the sweep keeps the rows, as it keeps duels (release 555)");
  const t = exists("workers/api/test/daily-duel.test.ts") ? read("workers/api/test/daily-duel.test.ts") : "";
  chk(["choosing an opponent", "the second cursor", "typing it", "the record", "the sweep"].every((s) => t.includes(`describe("${s}"`)), "the Worker tests are there (daily-duel.test.ts)");
}

console.log("\n## B. The site's source");
{
  const api = read("src/assets/js/net/inbox-api.js");
  chk(/getDailyDuel = \(wpm\) => apiFetch\(`\/duels\/daily/.test(api) && /sendDailyDuelRun = \(log\) => apiFetch\("\/duels\/daily\/run", \{ method: "POST"/.test(api) && /getDailyDuelGhost = \(\) => apiFetch\("\/duels\/daily\/ghost"/.test(api)
    && /peekDailyDuel = \(\) => apiFetch\("\/duels\/daily\?peek=1"/.test(api) && /setDailySharing = \(on\) => apiFetch\("\/duels\/daily\/sharing", \{ method: "PUT"/.test(api), "the site's calls");
  const run = read("src/assets/js/pages/duel-run.js");
  const daily = run.slice(run.indexOf("const DAILY = {"), run.indexOf("function createReplayRun"));
  chk(/prefix: "tt-daily", label: "Today's duel", noId: true/.test(daily) && /m\.getDailyDuel\(browserAverage\(\) \|\| 0\)/.test(daily) && /createDailyDuelRun = \(opts\) => createReplayRun\(DAILY, opts\)/.test(run), "the kind DAILY, sending this browser's average");
  chk(/typed today's text at \$\{speed\(d\.opponent\.wpm\)\}\. Your run is sent when you finish\./.test(daily), "the one sentence under the line");
  chk(/"No one else has typed today's text yet", "When someone else types it as a ranked run, their run becomes your duel\."/.test(daily) && /"You have typed today's duel", `A new one opens \$\{whenText\(Date\.parse\(d\.endsAt\)\)\}\.`/.test(daily) && /DAILY_RUN_URL = "\/practice\/\?ranked=daily"/.test(run) && /href="\$\{DAILY_RUN_URL\}">Type the daily ranked run</.test(daily), "its panels: nobody yet, with the daily ranked run; typed, and when a new one opens");
  chk(!/Rematch|Pass it on|Count my run|openCount|tt-open-count|rematchOpen|passOpen/.test(daily), "no Rematch, no Pass it on and no Count my run");
  chk(/id = "tt-daily-add-friend"/.test(daily) && /state === "friends"/.test(daily) && /raceGhost\(g, d\.opponent && d\.opponent\.wpm, text(?:, d\.board)?\)/.test(daily) && /getDailyDuelGhost\(\)/.test(daily), "Add friend, when not friends, is the one action; the second cursor is the opponent's log");
  const boot = read("src/assets/js/pages/practice-boot.js");
  const withOpen = boot.split("\n").filter((l) => /\bopenParam\b/.test(l) && !/^\s*(\/\*|\*)/.test(l));
  chk(withOpen.length >= 4 && withOpen.every((l) => /dailyDuelParam/.test(l) || /^const openParam|ranked = \(await import\("\.\/duel-run\.js"\)\)\.createOpenDuelRun/.test(l)), "every place practice-boot.js names ?open= names ?dailyduel= beside it", withOpen.map((l) => l.trim().slice(0, 70)).join(" | "));
  chk(/const dailyDuelParam = duelParam \|\| groupRaceParam \|\| bracketParam \|\| relayParam \|\| openParam \? null : params\.get\("dailyduel"\)/.test(boot) && /dailyDuelParam \? "dailyduel"/.test(boot) && /createDailyDuelRun\(\{ id: dailyDuelParam/.test(boot), "the address /practice/?dailyduel=1 drives it, as a ranked kind");
  const page = read("src/assets/js/pages/open-duel-page.js");
  chk(/a\.getDailyDuel\(browserAverage\(\) \|\| 0\)/.test(page) && /if \(signed\) lead\(\)/.test(page) && /name: "Today's duel"/.test(page) && /dailyScore = \(daily\) => `\$\{Number\(daily && daily\.won\) \|\| 0\}\/\$\{Number\(daily && daily\.typed\) \|\| 0\}`/.test(page) && /name\.textContent = "Daily duels"/.test(page) && /Number\(daily\.typed\) > 0\) made\.push\(dailyTotalRow/.test(page), "Duels asks only when signed in; the row, and Daily duels as the record's last row written won of typed");
  const njk = read("src/d.njk");
  chk(njk.indexOf('id="od-daily-box"') > 0 && njk.indexOf('id="od-daily-box"') > njk.indexOf('id="od-waiting-box"') && njk.indexOf('id="od-daily-box"') < njk.indexOf('id="od-mine-box"') && /\["Today's duel", "/.test(njk), "the row follows Waiting for you as the last row of its group (release 566), and the help sheet has a part for it");
  const ranked = read("src/assets/js/pages/ranked-run.js");
  chk(/board === "daily" && !quiet && !stopped && r && !r\.failed && apiTagged\(\) && userId/.test(ranked) && /peekDailyDuel\(\)/.test(ranked) && /if \(!d \|\| d\.typed \|\| d\.none/.test(ranked) && /a\.href = "\/practice\/\?dailyduel=1"/.test(ranked) && /a\.innerHTML = `\$\{icon\("swords"\)\}<span class="results__btn-label">Type today's duel<\/span>`/.test(ranked), "the daily run's card has one quiet button, only signed in and only until it is typed");
  const sc = read("src/assets/js/util/settings-copy.js"), sw = read("src/assets/js/pages/privacy-switches.js");
  chk(/"privacy-daily-duel": \{\s+label: "Let others duel my daily run"/.test(sc) && /id: "privacy-daily-duel", read: \(m\) => m\.getDailySharing, write: \(m\) => m\.setDailySharing/.test(sw) && /row\.toggle\("privacy-daily-duel"/.test(read("src/_includes/partials/settings/privacy.njk")), "Settings, under Privacy, has Let others duel my daily run, wired to the service");
  const priv = read("src/privacy.md");
  const para = (priv.match(/\*\*Today's duel\.\*\*[^\n]*/) || [""])[0];
  chk(/Let others duel my daily run is on, your entry may be picked/.test(para) && /codename, your picture and your speed, and your run as a second cursor, drawn from its keystrokes as they went, mistakes included/.test(para) && /Settings under Privacy/.test(para)
    && !/for 30 days/.test(para) && /how many they typed and how many they won/.test(para) && /adds nothing to Time typed, a team's score or a boss/.test(para) && priv.indexOf("**Today's duel.**") > priv.indexOf("**Your duel record.**"), "the privacy page says who is shown what, how to turn it off, what the typist keeps and for how long");
  chk(/\n### Today's duel\n\nToday's duel is a duel that needs no friend and no link\./.test(competePart("duels")) && !!para, "the guide has a paragraph for it");
  const cl = exists("src/changelog/release-418.md") ? read("src/changelog/release-418.md") : "";
  chk(/^order: 446$/m.test(cl) && /^accounts: true$/m.test(cl) && /- New: Today's duel\./.test(cl) && /- New: Daily duels joins your record/.test(cl) && /- New: Let others duel my daily run/.test(cl), "What's new release 418 is there");
  chk(/## Release 418: The duel of the day/.test(read("CHANGELOG.md")), "and CHANGELOG.md");
  const rc = read("scripts/release-check.mjs"), pk = JSON.parse(read("package.json"));
  chk(/"open-duels", "daily-duel"/.test(rc) && pk.scripts["daily-duel"] === "node scripts/check-daily-duel.mjs", "this gate is in release-check and package.json");
  const mine = [para, cl, daily, (page.match(/Today's duel[^\n]*/g) || []).join("\n"), njk.slice(njk.indexOf('["Today\'s duel"'))].join("\n");
  chk(!/[–—]/.test(mine), "no em or en dash in what is new");
}

const SITE = join(ROOT, "_site");
let on = false;
if (existsSync(join(SITE, "index.html"))) {
  on = /<meta[^>]+name="?gt-api"?/.test(readFileSync(join(SITE, "index.html"), "utf8"));
  console.log(`\n## C. The build, with accounts ${on ? "on" : "off"}`);
  const norm = (t) => t.replace(/&#39;|&#x27;|&rsquo;|’/g, "'");
  if (on) {
    const d = existsSync(join(SITE, "d", "index.html")) ? norm(readFileSync(join(SITE, "d", "index.html"), "utf8")) : "";
    chk(/id="?od-daily-box"?/.test(d) && /Today's duel/.test(d), "/d/ is built with Today's duel's row and its help");
  } else {
    const hits = [];
    const walk = (dir) => {
      for (const f of readdirSync(dir)) {
        const p = join(dir, f);
        if (statSync(p).isDirectory()) { if (!/^(assets|og)$/.test(f)) walk(p); continue; }
        if (/\.html$/.test(f) && /Today's duel|Let others duel my daily run|privacy-daily-duel/.test(norm(readFileSync(p, "utf8")))) hits.push(p.slice(SITE.length));
      }
    };
    walk(SITE);
    chk(!hits.length, "no page names Today's duel or its switch", hits.slice(0, 5).join(", "));
  }
} else {
  console.log("\n(no _site: the build checks C are skipped)");
}

const BASE = process.env.BASE_URL ? process.env.BASE_URL.replace(/\/$/, "") : "";
if (BASE && on) {
  const { chromium } = await import("./lib/gate-browser.mjs");
  const { rankedText, dailySeed, periodFor } = await import(join(ROOT, "src/assets/js/engine/ranked.js"));
  const { encodeLog, toBase64Url } = await import(join(ROOT, "src/assets/js/share/codec.js"));
  const html = readFileSync(join(SITE, "index.html"), "utf8");
  const tag = (html.match(/<meta\b[^>]*\bname=["']?gt-api["']?[^>]*>/i) || [])[0] || "";
  const m = tag.match(/\bcontent=(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i);
  const API = (m && (m[1] ?? m[2] ?? m[3]) || "").replace(/\/$/, "");
  const DAY = periodFor("daily", Date.now()), SEED = dailySeed(DAY);
  const TEXT = rankedText("daily", SEED);
  /* The opponent's run: a steady 100 ms a key, about 120 wpm. */
  const LOG = toBase64Url(encodeLog([...TEXT].map((ch, i) => [ch, i ? 100 : 0]), { quantum: 1 }));
  const ME = "SwiftWren204", THEM = "CedarHeron219";
  const ends = () => new Date(Date.now() + 5 * 36e5).toISOString();
  const CHOSEN = () => ({ day: DAY, board: "daily", seed: SEED, opponent: { handle: THEM, pic: null, wpm: 118.2, acc: 98.4 }, typed: false, endsAt: ends() });
  const TYPED = () => ({ ...CHOSEN(), typed: true, me: { wpm: 71.3, acc: 97.5, won: false, tie: false }, opponent: { handle: THEM, pic: null, wpm: 74.2, acc: 98.4 } });
  const NONE = () => ({ none: true, day: DAY, endsAt: ends() });
  const browser = await chromium.launch();
  const session = (me) => { try { localStorage.setItem("tt:session.v1", JSON.stringify({ user: { id: "u-1", handle: me }, expiresAt: new Date(Date.now() + 864e5).toISOString(), lastVerifiedAt: new Date().toISOString() })); } catch {} };
  const CORS = { "Access-Control-Allow-Origin": BASE, "Access-Control-Allow-Credentials": "true" };
  /* One visit with the service answered here. A signed-in stand-in answers 404, never 401, for a route it does not know: a 401 would sign the page out. */
  async function visit({ path, width = 390, signed = true, daily = CHOSEN(), record = { rows: [] }, withLog = true, mine = null }) {
    const ctx = await browser.newContext({ viewport: { width, height: 844 }, serviceWorkers: "block" });
    const page = await ctx.newPage();
    const out = { page, ctx, asked: [], errors: [], runBody: null };
    page.on("pageerror", (e) => out.errors.push(String(e)));
    await page.route((u) => API && u.href.startsWith(API), async (route) => {
      const req = route.request();
      const u = new URL(req.url());
      out.asked.push(`${req.method()} ${u.pathname}${u.search}`);
      const send = (st, body) => route.fulfill({ status: st, contentType: "application/json", headers: CORS, body: JSON.stringify(body) });
      if (req.method() === "OPTIONS") return route.fulfill({ status: 204, headers: { ...CORS, "Access-Control-Allow-Headers": "content-type", "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE" } });
      if (signed && u.pathname === "/auth/me") return send(200, { user: { id: "u-1", handle: ME }, expiresAt: new Date(Date.now() + 864e5).toISOString() });
      if (req.method() === "GET" && u.pathname === "/duels/open") return send(200, { duels: [], mine: [] });
      if (signed && req.method() === "GET" && u.pathname === "/duels/waiting") return send(200, { duels: [] });
      if (signed && req.method() === "GET" && u.pathname === "/duels/record") return send(200, record);
      if (signed && req.method() === "GET" && u.pathname === "/duels/daily") return daily ? send(200, daily) : send(404, { error: "not_found", message: "Not here." });
      /* Your places on the boards, for the Today page's Daily board row. */
      if (signed && mine && req.method() === "GET" && u.pathname === "/lb/mine") return send(200, mine);
      if (signed && req.method() === "GET" && u.pathname === "/duels/daily/ghost") return send(200, { log: withLog ? LOG : null, wpm: 118.2, board: "daily", seed: SEED });
      if (signed && req.method() === "POST" && u.pathname === "/duels/daily/run") { out.runBody = JSON.parse(req.postData() || "{}"); return send(200, TYPED()); }
      if (signed && req.method() === "GET" && u.pathname === "/friends/state") return send(200, { states: { [THEM]: "none" } });
      return signed ? send(404, { error: "not_found", message: "Not here." }) : send(401, { error: "unauthenticated", message: "Sign in." });
    });
    if (signed) await page.addInitScript(session, ME);
    await page.goto(`${BASE}${path}`, { waitUntil: "load" });
    return out;
  }
  /* Anything cut off, wide, under 12 px or ellipsized inside `root`, and the heights of its buttons. */
  const inspect = (page, rootSel) => page.evaluate((sel) => {
    const root = document.querySelector(sel);
    if (!root) return null;
    const shown = (el) => !!el && !el.hidden && !el.closest("[hidden]") && el.getClientRects().length > 0;
    const all = [...root.querySelectorAll("*")].filter(shown);
    return {
      /* A line kept for a screen reader alone is 1 px wide on purpose. */
      clipped: all.filter((e) => !e.closest(".visually-hidden") && e.scrollWidth > e.clientWidth + 1 && !["inline", "contents"].includes(getComputedStyle(e).display) && getComputedStyle(e).overflowX !== "visible").map((e) => e.className),
      tiny: all.filter((e) => e.children.length === 0 && e.textContent.trim() && parseFloat(getComputedStyle(e).fontSize) < 12).map((e) => e.className),
      ell: all.some((e) => getComputedStyle(e).textOverflow === "ellipsis"),
      wide: document.documentElement.scrollWidth - innerWidth,
      btns: all.filter((e) => e.matches(".btn, .seg__opt")).map((b) => ({ t: (b.textContent || "").trim() || b.getAttribute("aria-label"), h: Math.round(b.getBoundingClientRect().height) })),
    };
  }, rootSel);
  const clean = (c) => !!c && !c.clipped.length && !c.tiny.length && !c.ell && c.wide <= 0;
  const human = async (page, t) => { for (const ch of t) await page.keyboard.type(ch, { delay: 70 + Math.floor(Math.random() * 180) }); };
  const speedRe = (n) => `${n}(\\.\\d+)? wpm`;

  /* ---- T. The Today page's group, With everyone (plans/todays-picks.md, T5) ---- */
  console.log("\n## T. A browser: With everyone, on Today");
  {
    const group = (page) => page.evaluate(() => {
      const box = document.querySelector(".today-everyone");
      if (!box) return null;
      /* A value with a spoken form (util/count.js) shows the one and keeps the other for a screen reader. */
      const val = (id) => { const v = document.querySelector(`#${id} .glist__value`); if (!v || v.hidden) return ""; const seen = v.querySelector("[aria-hidden]"); return seen ? `${seen.textContent} (${v.textContent.replace(seen.textContent, "").trim()})` : v.textContent; };
      const below = (a, b) => a.getBoundingClientRect().top >= b.getBoundingClientRect().bottom - 1;
      return { title: box.querySelector("h2").textContent, rows: [...box.querySelectorAll("a.glist__row")].map((a) => [a.id, a.querySelector(".glist__label").textContent.replace(/\u2019/g, "'"), a.getAttribute("href"), Math.round(a.getBoundingClientRect().height)]),
        duel: val("today-duel"), board: val("today-board"), under: below(box, document.querySelector(".today-page__list")) && below(document.querySelector(".today-page__list"), document.getElementById("today-week")),
        oneLine: [...box.querySelectorAll(".glist__label, .glist__value:not([hidden])")].every((e) => e.getBoundingClientRect().height < parseFloat(getComputedStyle(e).fontSize) * 1.9) };
    });
    /* Until the page is filled and the duel's value is written; signed out it never is, so the wait there runs its few seconds out. */
    const settle = (v) => v.page.waitForFunction(() => document.getElementById("today").hasAttribute("data-ready"), null, { timeout: 15000 })
      .then(() => v.page.waitForFunction(() => { const d = document.querySelector("#today-duel .glist__value"), b = document.querySelector("#today-board .glist__value"); return d && !d.hidden && b && !b.hidden; }, null, { timeout: 4000 })).catch(() => {});
    const MINE = { now: new Date().toISOString(), entries: [{ board: "daily", rank: 41, total: 212 }] };
    const peek = (more) => ({ day: DAY, typed: false, chosen: false, endsAt: ends(), ...more });
    const cases = [
      [peek({}), "To type"], [peek({ chosen: true }), "To type"], [peek({ none: true }), "Nobody yet"],
      [peek({ typed: true, chosen: true, won: true, tie: false }), "Won"], [peek({ typed: true, chosen: true, won: false, tie: false }), "Lost"],
      [peek({ typed: true, chosen: true, won: false, tie: true }), "Tied"], [peek({ typed: true, chosen: true }), "Typed"],
    ];
    for (const [answer, want] of cases) {
      const v = await visit({ path: "/today/", daily: answer, mine: MINE });
      await settle(v);
      const g = await group(v.page);
      if (want === "To type" && !answer.chosen) {
        chk(g && g.title === "With everyone" && JSON.stringify(g.rows.map((r) => r.slice(0, 3))) === JSON.stringify([["today-duel", "Today's duel", "/d/"], ["today-board", "Daily board", "/leaderboards/?board=daily"]]) && g.rows.every((r) => r[3] >= 44), "the group With everyone: Today's duel and the Daily board, each row 44 px or more", JSON.stringify(g));
        chk(g && g.board === "41st/212 (41st of 212)" && g.under && g.oneLine, "the Daily board's row shows your place of all on it, the group stands under the day's picks, which stand under the week, and each label and value is one line at 390 px", JSON.stringify(g));
        chk(v.asked.some((a) => a === "GET /duels/daily?peek=1") && !v.asked.some((a) => /^GET \/duels\/daily(\?wpm|$)/.test(a)), "the duel is only peeked at: opening Today chooses no opponent", v.asked.filter((a) => /duels/.test(a)).join(" | "));
      }
      chk(g && g.duel === want && !v.errors.length, `Today's duel says "${want}"`, JSON.stringify({ answer, got: g && g.duel, errors: v.errors }));
      await v.ctx.close();
    }
    {
      const v = await visit({ path: "/today/", signed: false });
      await settle(v);
      const g = await group(v.page);
      /* The hardest word is everyone's, so it is asked for signed out too (release 53); the duel and the board are a person's, and are not. */
      chk(g && g.rows.length === 2 && g.duel === "" && g.board === "" && !v.asked.some((a) => /\/duels|\/lb\//.test(a)), "signed out: the rows are plain links, with no value, and neither the duel nor the board is asked for", JSON.stringify({ g, asked: v.asked }));
      await v.ctx.close();
    }
  }

  /* ---- D. Duels ---- */
  console.log("\n## D. A browser: Duels, and Today's duel");
  for (const width of [390, 320]) {
    const w = `${width} px: `;
    const wait = (v) => v.page.waitForFunction(() => { const l = document.getElementById("od-list"); return !!l && !l.hasAttribute("aria-busy"); }, null, { timeout: 15000 }).then(() => new Promise((r) => setTimeout(r, 400))).catch(() => {});
    const rowOf = (page) => page.evaluate(() => {
      const box = document.getElementById("od-daily-box");
      const li = document.querySelector("#od-daily > li");
      const order = [...document.querySelectorAll("#od-list-view > div.od-part")].map((e) => e.id);
      const visible = [...document.querySelectorAll("#od-list-view > div.od-part")].filter((e) => !e.hidden).map((e) => e.id);
      return { shown: !!box && !box.hidden, name: li ? (li.querySelector(".plist__name") || {}).textContent : "", sub: li ? (li.querySelector(".plist__sub") || {}).textContent : "",
        visible, btns: li ? [...li.querySelectorAll(".btn")].map((b) => ({ t: b.textContent.trim(), href: b.getAttribute("href"), h: Math.round(b.getBoundingClientRect().height) })) : [], order,
        /* The build sets an apostrophe in prose as a curly one. */
        label: String((document.getElementById("od-daily") || {}).getAttribute("aria-label") || "").replace(/\u2019/g, "'"),
        recordLast: [...document.querySelectorAll("#od-record > li")].map((r) => [(r.querySelector(".plist__name") || {}).textContent, (r.querySelector(".od-speed") || {}).textContent]).pop() || null,
        recordRows: document.querySelectorAll("#od-record > li").length };
    });
    {
      const v = await visit({ path: "/d/", width, daily: CHOSEN(), record: { rows: [{ handle: THEM, pic: null, mine: 3, theirs: 1, ties: 0, lastAt: "2026-12-09T12:00:00.000Z" }], daily: { typed: 20, won: 12 } } });
      await wait(v);
      const r = await rowOf(v.page);
      chk(r.shown && r.name === "Today's duel" && r.label === "Today's duel" && new RegExp(`^${THEM} · ${speedRe(118)}$`).test(r.sub), `${w}Today's duel, to type: the codename and speed`, JSON.stringify(r));
      chk(r.btns.length === 1 && r.btns[0].t === "Type" && r.btns[0].href === "/practice/?dailyduel=1" && r.btns[0].h >= 44, `${w}with a Type button to the duel, 44 px tall`, JSON.stringify(r.btns));
      { const o = r.order.filter((id) => id !== "od-online-host"); chk(o[0] === "od-waiting-box" && o[1] === "od-daily-box", `${w}it comes right after Waiting for you, as the last row of that group (release 566)`, r.order.join(",")); }
      chk(r.recordRows === 2 && r.recordLast && r.recordLast[0] === "Daily duels" && r.recordLast[1] === "12/20", `${w}Your record ends on Daily duels, 12/20`, JSON.stringify(r.recordLast));
      const c = await inspect(v.page, "#od-list-view");
      chk(clean(c) && c.btns.every((b) => b.h >= 44), `${w}nothing is cut off, wide or under 12 px, and every button is 44 px`, JSON.stringify(c));
      chk(v.asked.some((a) => /^GET \/duels\/daily/.test(a)) && !v.errors.length, `${w}it asks for the duel, and the page has no errors`, v.errors.join(" | "));
      await v.ctx.close();
    }
    {
      const v = await visit({ path: "/d/", width, daily: TYPED() });
      await wait(v);
      const r = await rowOf(v.page);
      chk(r.shown && new RegExp(`^You ${speedRe(71)} · ${THEM} ${speedRe(74)}$`).test(r.sub) && !r.btns.length, `${w}typed: the two speeds, and no button`, JSON.stringify(r));
      chk(r.recordRows === 0 && !r.recordLast, `${w}no record row without a count (typed is 0)`, JSON.stringify(r.recordLast));
      const c = await inspect(v.page, "#od-list-view");
      chk(clean(c), `${w}typed: nothing is cut off`, JSON.stringify(c));
      await v.ctx.close();
    }
    {
      const v = await visit({ path: "/d/", width, daily: NONE() });
      await wait(v);
      const r = await rowOf(v.page);
      chk(r.shown && r.sub === "No one else has typed today's text yet" && !r.btns.length, `${w}nobody yet: the row says so, and has no button`, JSON.stringify(r));
      await v.ctx.close();
    }
    {
      const v = await visit({ path: "/d/", width, daily: null });
      await wait(v);
      const r = await rowOf(v.page);
      chk(!r.shown && r.visible.filter((id) => id !== "od-online-host").length === 0, `${w}a service that does not know it: no row, the other parts as they were (Online now, release 545, keeps its own)`, JSON.stringify(r));
      await v.ctx.close();
    }
  }
  {
    const v = await visit({ path: "/d/", signed: false });
    await v.page.waitForFunction(() => { const l = document.getElementById("od-list"); return !!l && !l.hasAttribute("aria-busy"); }, null, { timeout: 15000 }).catch(() => {});
    await new Promise((r) => setTimeout(r, 300));
    chk(!v.asked.some((a) => /\/duels\/daily/.test(a)), "signed out, the service is not asked for the duel of the day", v.asked.join(", "));
    await v.ctx.close();
  }

  /* ---- E. The run ---- */
  console.log("\n## E. A browser: the run");
  for (const width of [390, 320]) {
    const w = `${width} px: `;
    const v = await visit({ path: "/practice/?dailyduel=1", width });
    const { page } = v;
    await page.waitForSelector("#tt-open-who", { timeout: 20000 }).catch(() => {});
    await page.waitForSelector("#tt-text .tt-char", { timeout: 20000 });
    await page.waitForFunction((t) => [...document.querySelectorAll("#tt-text .tt-char")].map((e) => (e.classList.contains("tt-char--space") ? " " : e.textContent)).join("").trim() === t, TEXT, { timeout: 15000 }).catch(() => {});
    const shown = await page.$$eval("#tt-text .tt-char", (els) => els.map((e) => (e.classList.contains("tt-char--space") ? " " : e.textContent)).join(""));
    chk(shown.trim() === TEXT, `${w}the text is today's daily text`, shown.slice(0, 60));
    const top = await page.evaluate(() => {
      const box = document.getElementById("tt-open-who");
      if (!box) return null;
      const line = document.getElementById("tt-open-who-line");
      return { kind: box.dataset.kind, line: line.textContent.replace(/\s+/g, " ").trim(), note: (document.getElementById("tt-daily-note") || {}).textContent || "", sw: !!document.getElementById("tt-open-count") || !!box.querySelector("input"),
        above: !!(box.compareDocumentPosition(document.getElementById("tt-text")) & Node.DOCUMENT_POSITION_FOLLOWING), inStage: !!box.closest("#tt-stage"), name: (box.querySelector(".codename") || {}).textContent || "" };
    });
    chk(!!top && top.kind === "daily" && /* The picture's letter leads the line's text. */ new RegExp(`^[A-Z]?${THEM} · ${speedRe(118)} · 50 words$`).test(top.line) && top.name === THEM && top.above && top.inStage, `${w}the line above the text: the codename, the speed and the length`, JSON.stringify(top));
    chk(!!top && new RegExp(`^${THEM} typed today's text at ${speedRe(118)}\\. Your run is sent when you finish\\.$`).test(top.note) && !top.sw, `${w}the one sentence under it, and no Count my run`, JSON.stringify(top));
    const c0 = await inspect(page, "#tt-open-who");
    chk(clean(c0), `${w}the line is not cut off, wide or under 12 px`, JSON.stringify(c0));
    await page.click(".tt-stage").catch(() => {});
    await human(page, TEXT.slice(0, 12));
    const g = await page.evaluate(() => { const p = window.__ttPaceCaret; return p ? { duel: p.duel || null, at: p.progressChars(), on: p.el.getAttribute("data-on") } : null; });
    chk(!!g && g.duel === "log" && g.at >= 12 && g.on === "true", `${w}the second cursor is the opponent's run, from its log, and it moves`, JSON.stringify(g));
    const cap = await page.evaluate(() => (document.querySelector(".tt-ranked-caption") || {}).textContent || "");
    chk(new RegExp(`The second cursor is ${THEM}'s run\\.`).test(cap), `${w}the caption says whose it is`, cap);
    if (width === 390) {
      await human(page, TEXT.slice(12));
      await page.waitForFunction(() => !!document.querySelector("#tt-daily-verdict[data-sent]"), null, { timeout: 30000 }).catch(() => {});
      await page.waitForSelector("#tt-daily-add-friend", { timeout: 10000 }).catch(() => {});
      const fin = await page.evaluate(() => {
        const box = document.getElementById("tt-daily-result");
        if (!box) return null;
        const rows = [...box.querySelectorAll(".place-list__row")].map((r) => r.getAttribute("aria-label"));
        return { rows, you: !!box.querySelector("[data-you]"), btns: [...box.querySelectorAll(".btn")].map((b) => b.textContent.trim()), eyebrow: (box.querySelector(".ranked-result__eyebrow") || {}).textContent,
          rematch: !!document.getElementById("tt-open-rematch") || !!document.getElementById("tt-duel-rematch") || /Rematch/.test(box.textContent), pass: !!document.getElementById("tt-open-pass") || /Pass it on/.test(box.textContent), count: /Count my run/.test(box.textContent) };
      });
      chk(!!fin && fin.rows.length === 2 && fin.you && fin.eyebrow === "Today's duel", "the finish ends on a list of two rows, with You on yours", JSON.stringify(fin));
      chk(!!fin && fin.btns.join("|") === "Add friend", "its one action is Add friend", JSON.stringify(fin && fin.btns));
      chk(!!fin && !fin.rematch && !fin.pass && !fin.count, "no Rematch, no Pass it on and no Count my run", JSON.stringify(fin));
      chk(!!v.runBody && typeof v.runBody.log === "string" && v.runBody.count === undefined, "the run is sent as its log, to the duel's own route", JSON.stringify(v.runBody && Object.keys(v.runBody)));
      chk(!v.asked.some((a) => /\/lb\/(ticket|submit)/.test(a)), "and nothing is asked of the boards", v.asked.join(", "));
      const c1 = await inspect(page, "#tt-daily-result");
      chk(clean(c1) && c1.btns.every((b) => b.h >= 44), "the finish is not cut off, and its button is 44 px tall", JSON.stringify(c1));
    }
    chk(!v.errors.length, `${w}no page errors`, v.errors.join(" | "));
    await v.ctx.close();
  }

  /* ---- F. Nobody yet, and already typed ---- */
  console.log("\n## F. A browser: nobody yet, and already typed");
  for (const width of [390, 320]) {
    const w = `${width} px: `;
    {
      const v = await visit({ path: "/practice/?dailyduel=1", width, daily: NONE() });
      await v.page.waitForSelector("#tt-daily:not([hidden])", { timeout: 20000 });
      await v.page.waitForFunction(() => !!document.getElementById("tt-daily-title"), null, { timeout: 20000 }).catch(() => {});
      const p = await v.page.evaluate(() => ({ title: (document.getElementById("tt-daily-title") || {}).textContent, note: (document.getElementById("tt-daily-note") || {}).textContent,
        link: (document.getElementById("tt-daily-ranked") || {}).getAttribute && document.getElementById("tt-daily-ranked").getAttribute("href") }));
      chk(p.title === "No one else has typed today's text yet" && p.note === "When someone else types it as a ranked run, their run becomes your duel." && p.link === "/practice/?ranked=daily", `${w}nobody yet: the title, the line and a button to the daily ranked run`, JSON.stringify(p));
      const c = await inspect(v.page, "#tt-daily");
      chk(clean(c) && c.btns.length === 1 && c.btns[0].h >= 44, `${w}and it is not cut off, with its button 44 px tall`, JSON.stringify(c));
      chk(!v.asked.some((a) => /\/ghost/.test(a)), `${w}no cursor is asked for`, v.asked.join(", "));
      await v.ctx.close();
    }
    {
      const v = await visit({ path: "/practice/?dailyduel=1", width, daily: TYPED() });
      await v.page.waitForSelector("#tt-daily:not([hidden])", { timeout: 20000 });
      await v.page.waitForSelector("#tt-daily .place-list__row", { timeout: 10000 }).catch(() => {});
      await v.page.waitForSelector("#tt-daily-add-friend", { timeout: 10000 }).catch(() => {});
      const p = await v.page.evaluate(() => ({ title: (document.getElementById("tt-daily-title") || {}).textContent, note: (document.getElementById("tt-daily-note") || {}).textContent,
        rows: document.querySelectorAll("#tt-daily .place-list__row").length, btns: [...document.querySelectorAll("#tt-daily .btn")].map((b) => b.textContent.trim()) }));
      chk(p.title === "You have typed today's duel" && /^A new one opens at \d{1,2}:\d{2} [AP]M your time\.$/.test(p.note) && p.rows === 2, `${w}typed: the title, the list of the result, and when a new one opens`, JSON.stringify(p));
      const c = await inspect(v.page, "#tt-daily");
      chk(clean(c) && c.btns.every((b) => b.h >= 44), `${w}typed: nothing is cut off, every button 44 px tall`, JSON.stringify(c));
      await v.ctx.close();
    }
  }
  {
    const v = await visit({ path: "/practice/?dailyduel=1", signed: false });
    await v.page.waitForSelector("#tt-daily:not([hidden])", { timeout: 20000 });
    const t = await v.page.evaluate(() => (document.getElementById("tt-daily-title") || {}).textContent);
    chk(t === "Today's duel needs an account" && !v.asked.some((a) => /\/duels\/daily/.test(a)), "signed out, the panel says it needs an account, and nothing is asked", `${t} ${v.asked.join(", ")}`);
    await v.ctx.close();
  }
  await browser.close();
} else if (BASE) {
  console.log("\n(accounts off: the browser checks D to F need a build with accounts on)");
} else {
  console.log("\n(no BASE_URL: the browser checks D to F are skipped)");
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
