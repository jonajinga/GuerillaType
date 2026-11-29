#!/usr/bin/env node
/* Open duels, part two (plans/sharing-friends-duels.md, release 97 and
   what it left for later): the maker's run as a second cursor, Rematch
   and Best of three between friends, and the link preview of /d/.

   Node, always:
     A. The rules (src/assets/js/social/best-of.js): first to two round
        wins; a tie goes to nobody; three rounds at most; a round that
        closes before both typed it ends the series; the lines the site
        says about it.
     B. The account service: the routes (ghost, preview, rematch) and
        where they sit; migration 0058 and the tables made on first use
        too, each deleted with the duel or the account; the ghost keeps
        the duel's own rules (typed by its maker, open, nobody blocked);
        a preview answers the handle, the speed and the length, nothing
        else; Block and the sweep delete a best of three; the Worker
        tests are there.
     C. The site's source: a challenger's run draws the maker's log
        through the real engine (share/replay.js reachTimes) as the pace
        cursor, or the maker's speed without a log, and the maker gets
        none; Rematch on a duel's result and in the inbox; Best of three
        on the new-duel sheet, shown only once the service knows it; the
        privacy page and People's help say what each keeps.
     D. The link preview of /d/<code> (scripts/lib/link-previews.mjs).
   The build (when _site is there):
     E. Accounts on: /d/ and the new-duel sheet's switch are built.
        Accounts off: neither, and no page names a best of three.
   A browser (with BASE_URL, against a build with accounts on):
     F. Signed out, /practice/?open=<code> with the account service
        answered by this gate: the second cursor is the maker's run from
        its log, it moves while the run goes, the caption says whose it
        is, and the service is asked for the duel and its ghost only; a
        duel with no log keeps the maker's speed.

   Usage: node scripts/check-open-duels.mjs (npm run open-duels)
          BASE_URL=http://127.0.0.1:8765 npm run open-duels */
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
let pass = 0, fail = 0;
const chk = (ok, label, detail = "") => { console.log(`  ${ok ? "PASS" : "FAIL"}  ${label}${!ok && detail ? "  " + String(detail).slice(0, 300) : ""}`); ok ? pass++ : fail++; };
const read = (p) => readFileSync(join(ROOT, p), "utf8");

console.log("## A. The rules of a best of three");
const BO = await import(join(ROOT, "src/assets/js/social/best-of.js"));
{
  const st = BO.seriesState;
  chk(BO.BEST_OF === 3 && BO.WIN_ROUNDS === 2, "best of three: the first to two round wins");
  chk(st([{ a: 50, b: 40 }, { a: 50, b: 40 }]).winner === "a" && st([{ a: 50, b: 40 }, { a: 50, b: 40 }]).next === false, "two round wins take it, and no third round opens");
  chk(st([{ a: 50, b: 40 }]).next === true && st([{ a: 50, b: 40 }, { a: null, b: 40 }]).next === false, "a done round opens the next; a round under way does not");
  chk(BO.roundWinner(40, 40.001) === "tie" && st([{ a: 40, b: 40 }, { a: 40, b: 40 }, { a: 40, b: 40 }]).winner === "draw", "a tie goes to nobody; three ties are a draw");
  chk(st([{ a: 50, b: 40 }, { a: 40, b: 50 }, { a: 50, b: 40 }]).done && st([{ a: 50, b: 40 }, { a: 40, b: 50 }, { a: 50, b: 40 }]).winner === "a", "three rounds at most");
  chk(st([{ a: 50, b: 40 }, { a: null, b: 40, ended: true }]).winner === "a", "a round that closes before both typed it ends the series, to the one ahead");
  const lines = [
    BO.seriesLine({ score: { mine: 2, theirs: 1 }, done: true, winner: "you" }, "Ada"),
    BO.seriesLine({ score: { mine: 0, theirs: 2 }, done: true, winner: "them" }, "Ada"),
    BO.seriesLine({ score: { mine: 1, theirs: 1 }, done: true, winner: "draw" }, "Ada"),
    BO.seriesLine({ score: { mine: 1, theirs: 0 }, done: false }, "Ada"),
  ];
  chk(lines.join(" | ") === "You won the best of three, 2 to 1. | Ada won the best of three, 2 to 0. | The best of three is a draw, 1 to 1. | Best of three: you 1, Ada 0.",
    "the score as the site says it", lines.join(" | "));
  chk(!/[–—]/.test(lines.join(" ") + BO.roundLine("you") + BO.roundLine("them", "Ada") + BO.roundLine("tie")), "no dash in any of it");
}

console.log("\n## B. The account service");
{
  const idx = read("workers/api/src/index.ts");
  const at = (s) => idx.indexOf(s);
  chk(at('"/duels/open/:code/ghost"') > 0 && at('"/duels/open/:code/preview"') > 0, "the routes: /duels/open/:code/ghost and /duels/open/:code/preview");
  chk(at('"/duels/:id/rematch"') > 0 && at('"/duels/:id/rematch"') < at('"/duels/:id"'), "and /duels/:id/rematch, before /duels/:id");
  const mig = readdirSync(join(ROOT, "workers/api/migrations")).find((f) => /^0058_/.test(f));
  const sql = mig ? read(`workers/api/migrations/${mig}`) : "";
  chk(/CREATE TABLE IF NOT EXISTS open_duel_logs[\s\S]*REFERENCES open_duels\(code\) ON DELETE CASCADE/.test(sql)
    && /CREATE TABLE IF NOT EXISTS duel_series[\s\S]*ON DELETE CASCADE/.test(sql)
    && /CREATE TABLE IF NOT EXISTS duel_rounds[\s\S]*REFERENCES duels\(id\) ON DELETE CASCADE[\s\S]*REFERENCES duel_series\(id\) ON DELETE CASCADE/.test(sql),
    "migration 0058 makes the maker's log, the series and its rounds, each deleted with the duel or the account", mig);
  chk(!/\bALTER TABLE\b/i.test(sql), "and changes no table that is there already");
  const od = read("workers/api/src/social/open-duels.ts");
  const ds = read("workers/api/src/social/duel-series.ts");
  chk(/CREATE TABLE IF NOT EXISTS open_duel_logs/.test(od) && /CREATE TABLE IF NOT EXISTS duel_series/.test(ds) && /CREATE TABLE IF NOT EXISTS duel_rounds/.test(ds), "the Worker makes them on first use too");
  chk(/INSERT INTO open_duel_logs[\s\S]{0,80}body\.log/.test(od) && (od.match(/INSERT INTO open_duel_logs/g) || []).length === 1, "only the maker's own run is kept as a log; a challenger's never is");
  const ghost = od.slice(od.indexOf("export async function ghost"), od.indexOf("export const PREVIEW_CACHE"));
  chk(/!d\.maker_at \|\| d\.ends_at <= nowIso\(\)/.test(ghost) && /blockedEither\(env, viewer, d\.maker_id\)/.test(ghost), "the ghost: only once the maker typed it, while it is open, never to someone blocked");
  const prev = od.slice(od.indexOf("export async function preview"), od.indexOf("/* The hourly sweep"));
  chk(/json\(\{ handle: d\.handle, wpm: d\.maker_wpm, words: 25 \}/.test(prev) && !/authenticate|picturesFor|open_duel_runs/.test(prev), "a preview: the handle, the speed and the length, nothing else, and no session read");
  chk(/PREVIEW_CACHE = "public, max-age=300"/.test(od), "cached for five minutes");
  const duels = read("workers/api/src/social/duels.ts");
  chk(/export async function rematch[\s\S]{0,1600}not_over[\s\S]{0,400}askDuel\(env, user\.id, target/.test(duels), "a rematch: only once the duel is over, then every rule of a new duel (askDuel)");
  chk(/if \(handicap \|\| board !== DUEL_BOARD\) throw new HttpError\(400, "bad_best"/.test(duels), "a best of three is plain duels on fresh texts");
  chk(/afterRound\(env, series\.id\)[\s\S]{0,120}nextRound\(env, series\.id/.test(duels) && /putNotice\(env, a, b, "duel"[\s\S]{0,80}putNotice\(env, b, a, "duel"/.test(duels), "a done round opens the next on a fresh text, and both are told");
  chk(/DELETE FROM duel_series WHERE \(a_id = \? AND b_id = \?\)/.test(read("workers/api/src/social/routes.ts")), "Block deletes every series between the two");
  chk(/sweepSeries\(env, noticeCutoff/.test(read("workers/api/src/sweep.ts")), "the sweep deletes a series 30 days after it began");
  const t = existsSync(join(ROOT, "workers/api/test/duels-part-two.test.ts")) ? read("workers/api/test/duels-part-two.test.ts") : "";
  chk(["the ghost of an open duel", "link previews", "a rematch", "a best of three"].every((s) => t.includes(`describe("${s}"`)), "the Worker tests are there (workers/api/test/duels-part-two.test.ts)");
}

console.log("\n## C. The site's source");
{
  const run = read("src/assets/js/pages/duel-run.js");
  chk(/async function openGhost[\s\S]{0,400}if \(!d \|\| d\.mine/.test(run), "the maker types first, with no second cursor");
  chk(/reachTimes\(\{ entries, text, prefs: \{\}, model: \{ mode: "words", lang: "en-1k" \} \}\)/.test(run) && /placeAt\(reach, ms\)/.test(run), "a challenger's second cursor is the maker's log, played through the real engine");
  chk(/return \{ wpm, from: "pace", charsAt: null \}/.test(run), "without a log, it keeps the maker's speed");
  const boot = read("src/assets/js/pages/practice-boot.js");
  chk(/ranked\.ghost\(\)[\s\S]{0,200}new PaceCaret\(engine, duelGhost\.wpm, [\s\S]{0,120}duelGhost\.charsAt\)/.test(boot), "the practice page draws it with the pace cursor");
  chk(/id = "tt-duel-rematch"/.test(run) && /m\.rematchDuel\(d\.id/.test(run) && /Type round \$\{next\.round\}/.test(run), "a duel's result offers Rematch, or the next round of a best of three");
  const inbox = read("src/assets/js/pages/inbox-page.js");
  chk(/action\("Rematch", "rematch"/.test(inbox) && /m\.rematchDuel\(n\.duel/.test(inbox), "and so does its result in the inbox");
  /* The sheets are a partial of People and Friends since release 203. */
  const people = read("src/you-friends-people.njk") + read("src/_includes/partials/friends/sheets.njk");
  chk(/id="duel-new-best-row" hidden/.test(people) && /id="duel-new-best"/.test(people), "the new-duel sheet has Best of three, hidden to begin with");
  const panel = read("src/assets/js/pages/account-panel.js");
  chk(/duelsPartTwo\(\)\.then\(\(ok\) => \{ if \(ok/.test(panel) && /m\.startBestOfThree\(h\)/.test(panel), "shown only once the service knows it");
  const priv = read("src/privacy.md");
  chk(/your run's keystrokes and their timing/.test(priv) && /race your run as a second cursor/.test(priv), "the privacy page says the maker's keystrokes are kept, and raced");
  chk(/A preview of the link, where you post it, shows your codename and your speed, and nothing else/.test(priv), "and what a preview of the link shows");
  chk(/press Rematch/.test(priv) && /A best of three is up to three such duels/.test(priv) && /Block deletes it with the duels/.test(priv) && /a duel, or a best of three is deleted 30 days/.test(priv),
    "and what a rematch and a best of three keep, and for how long");
  chk(/Best of three plays up to three, and Rematch on a result asks for another/.test(people), "People's help says so");
}

console.log("\n## D. The link preview of /d/<code>");
{
  const { checkPreviews } = await import("./lib/link-previews.mjs");
  await checkPreviews(chk, "d");
}

const SITE = join(ROOT, "_site");
let on = false;
if (existsSync(join(SITE, "index.html"))) {
  on = /<meta[^>]+name="?gt-api"?/.test(readFileSync(join(SITE, "index.html"), "utf8"));
  console.log(`\n## E. The build, with accounts ${on ? "on" : "off"}`);
  const people = join(SITE, "you/friends/people/index.html");
  if (on) {
    chk(existsSync(join(SITE, "d", "index.html")), "/d/ is built");
    chk(existsSync(people) && /id="?duel-new-best"?/.test(readFileSync(people, "utf8")), "People's new-duel sheet has Best of three");
  } else {
    chk(!existsSync(join(SITE, "d", "index.html")) && !existsSync(people), "no /d/ and no People page without accounts");
    const priv = existsSync(join(SITE, "privacy/index.html")) ? readFileSync(join(SITE, "privacy/index.html"), "utf8") : "";
    chk(!!priv && !/best of three|second cursor/i.test(priv), "and the privacy page says nothing of a best of three or a second cursor");
  }
} else {
  console.log("\n(no _site: the build checks E are skipped)");
}

const BASE = process.env.BASE_URL ? process.env.BASE_URL.replace(/\/$/, "") : "";
if (BASE && on) {
  console.log("\n## F. A browser: the maker's run as a second cursor");
  const { chromium } = await import("./lib/gate-browser.mjs");
  const { rankedText } = await import(join(ROOT, "src/assets/js/engine/ranked.js"));
  const { encodeLog, toBase64Url } = await import(join(ROOT, "src/assets/js/share/codec.js"));
  const html = readFileSync(join(SITE, "index.html"), "utf8");
  const tag = (html.match(/<meta\b[^>]*\bname=["']?gt-api["']?[^>]*>/i) || [])[0] || "";
  const m = tag.match(/\bcontent=(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i);
  const API = (m && (m[1] ?? m[2] ?? m[3]) || "").replace(/\/$/, "");
  const CODE = "ABCD-EFGH", SEED = 12345, BOARD = "words-25";
  const text = rankedText(BOARD, SEED);
  /* The maker: a steady 100 ms a key, about 120 wpm. */
  const log = toBase64Url(encodeLog([...text].map((ch, i) => [ch, i ? 100 : 0]), { quantum: 1 }));
  const duel = { id: CODE, code: CODE, board: BOARD, seed: SEED, endsAt: new Date(Date.now() + 864e5).toISOString(), ended: false, mine: false, made: true,
    maker: { handle: "BrassKestrel482", pic: null, wpm: 118.2, acc: 100 }, me: null, open: true };
  const browser = await chromium.launch();
  for (const withLog of [true, false]) {
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, serviceWorkers: "block" });
    const page = await ctx.newPage();
    const asked = [];
    const errors = [];
    page.on("pageerror", (e) => errors.push(String(e)));
    await page.route((u) => API && u.href.startsWith(API), async (route) => {
      const u = new URL(route.request().url());
      asked.push(`${route.request().method()} ${u.pathname}`);
      const send = (status, body) => route.fulfill({ status, contentType: "application/json", headers: { "Access-Control-Allow-Origin": BASE, "Access-Control-Allow-Credentials": "true" }, body: JSON.stringify(body) });
      if (u.pathname === `/duels/open/${CODE}`) return send(200, duel);
      if (u.pathname === `/duels/open/${CODE}/ghost`) return send(200, { log: withLog ? log : null, wpm: 118.2, board: BOARD, seed: SEED });
      return send(401, { error: "unauthenticated", message: "Sign in." });
    });
    await page.goto(`${BASE}/practice/?open=${CODE}&count=0`, { waitUntil: "load" });
    await page.waitForSelector("#tt-text .tt-char", { timeout: 20000 });
    /* The page may draw its usual text first; the duel's replaces it. */
    await page.waitForFunction((t) => [...document.querySelectorAll("#tt-text .tt-char")].map((e) => (e.classList.contains("tt-char--space") ? " " : e.textContent)).join("").trim() === t, text, { timeout: 15000 }).catch(() => {});
    const shown = await page.$$eval("#tt-text .tt-char", (els) => els.map((e) => (e.classList.contains("tt-char--space") ? " " : e.textContent)).join(""));
    chk(shown.trim() === text, `${withLog ? "" : "no log: "}the text is the duel's own`, shown.slice(0, 60));
    await page.click(".tt-stage").catch(() => {});
    for (const ch of text.slice(0, 12)) await page.keyboard.type(ch, { delay: 160 });
    const g = await page.evaluate(() => {
      const p = window.__ttPaceCaret;
      return p ? { duel: p.duel || null, at: p.progressChars(), on: p.el.getAttribute("data-on"), charsAt: typeof p.charsAt === "function" } : null;
    });
    if (withLog) {
      chk(!!g && g.duel === "log" && g.charsAt, "the second cursor is the maker's run, from its log", JSON.stringify(g));
      chk(!!g && g.at >= 12 && g.on === "true", "it moves while the run goes, ahead at the maker's 100 ms a key", JSON.stringify(g));
      const cap = await page.evaluate(() => (document.querySelector(".tt-ranked-caption") || {}).textContent || "");
      chk(/The second cursor is BrassKestrel482's run\./.test(cap), "the caption says whose it is", cap);
    } else {
      chk(!!g && g.duel === "pace" && !g.charsAt && g.at > 0, "a duel with no log keeps the maker's speed", JSON.stringify(g));
    }
    const other = asked.filter((a) => !a.endsWith(`/duels/open/${CODE}`) && !a.endsWith(`/duels/open/${CODE}/ghost`) && !/^OPTIONS /.test(a));
    chk(other.length === 0, `${withLog ? "" : "no log: "}signed out, the service is asked for the duel and its ghost only`, other.join(", "));
    chk(!errors.length, `${withLog ? "" : "no log: "}no page errors`, errors.join(" | "));
    await ctx.close();
  }
  await browser.close();
} else if (BASE) {
  console.log("\n(accounts off: the browser checks F need a build with accounts on)");
} else {
  console.log("\n(no BASE_URL: the browser checks F are skipped)");
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
