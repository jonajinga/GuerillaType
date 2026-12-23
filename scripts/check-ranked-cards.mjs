#!/usr/bin/env node
/* check-ranked-cards: the Ranked runs page's cards and Another run's
   choice (src/ranked.njk, pages/ranked-boot.js; release 235, the owner's
   notes of November 30, 2026: "poor text overflow/alignment here", and
   "we should show them their information for those runs here in those
   cards so they know where they stand"; release 508, the owner's design
   of December 1, 2026, "Boards, Redesigned": a grid of cards, three to a
   row on a computer and one under another on a phone, each with the
   run's name, when its board resets, what it is, your best, your place,
   what the next place takes, and two buttons, the run and its board; the
   one shared run that needs you today has a heavier border and says so).

   Node, always:
     A. The source: seven cards written by one macro, in order, each with
        its name, reset, what, best, place, next line and two buttons; the
        intro and the foot line; no rule of a card keeps its text to one
        line or cuts it; the card buttons are at least 48 px; a ranked
        run's board is kept with the run (engine/session-recorder.js
        `rb`), only for a run started from ?ranked=; the code that writes
        the goal, the needs-you mark and the request for the places around
        yours.
   The build (when _site is there):
     B. Accounts off: no page and no link to it. Accounts on: the page,
        with its seven cards.
   Browser (BASE_URL, accounts on; the service is answered by the gate):
     C. Seeded runs on this device: not run, run today with places, run
        this week, and the year's best, each card's best, place, next line
        and goal; the run that needs you today; the place only when the
        service gives it for this period; signed in it asks for /lb/mine
        and then, one after another, only for the boards where the place
        is this period's and below first (no rating request); signed out,
        the best shows in the person's own unit, the button leads to Sign
        in, and nothing is asked.
     D. At 320, 390, 768 and 1440 px, light and dark: no text clipped
        (no element's text wider than its box, none outside its card, no
        ellipsis), no sideways scroll; seven cards with every visible part
        inside them; both buttons at least 44 px tall with each label on
        one line; the best and the place inside the card; each row of
        Another run's choice has its label and its value centered on one
        line; three cards to a row at 1440 and one at 390.
   RANKED_SHOTS=<dir> saves the page at 390 and 1440 px, at scale 2.

   Usage: node scripts/check-ranked-cards.mjs
          BASE_URL=http://localhost:8765 node scripts/check-ranked-cards.mjs */

import { existsSync, mkdirSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { periodOf, periodStart, periodEnd } from "../src/assets/js/engine/ranked.js";
import { speedText } from "../src/assets/js/util/speed-unit.js";
import { gapLine } from "../src/assets/js/lb/standing.js";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const SITE = join(ROOT, "_site");
const B = (process.env.BASE_URL || "").replace(/\/$/, "");
let pass = 0, fail = 0;
const chk = (ok, n, x = "") => {
  console.log(`  ${ok ? "PASS" : "FAIL"}  ${n}${ok || !x ? "" : "  -- " + String(x).slice(0, 500)}`);
  ok ? pass++ : fail++;
};
const read = (p) => readFileSync(join(ROOT, p), "utf8").replace(/\r\n/g, "\n");

console.log("\n## A. The source");
{
  const njk = read("src/ranked.njk");
  const macro = (njk.match(/\{%-? macro card\([^)]*\) ?-?%\}[\s\S]*?\{%-? endmacro/) || [""])[0];
  const calls = [...njk.matchAll(/\{\{ card\("([a-z0-9-]+)"|\{% call card\("([a-z0-9-]+)"/g)].map((m) => m[1] || m[2]);
  chk(calls.join() === "daily,weekly,time-60,time-15,words-50,year,choice" && /\{% call card\("choice"/.test(njk) && /<ul class="rk-runs" id="ranked-cards">/.test(njk), "seven cards in a list, in order: the Daily, the Weekly challenge, 60 seconds, 15 seconds, 50 words, the Text of the year and Another run", calls.join());
  chk(/<li class="rk-run ranked__run" id="ranked-\{\{ id \}\}" data-ranked-row="\{\{ id \}\}">/.test(macro) && !/rk-group|rk-standing|rk-row|data-ranked-(group|line|goal|when)\b|\/rating\//.test(njk), "each card is one list item, written the same way by one macro, with no group, no standing line and no row", macro.slice(0, 200));
  const parts = ["name", "reset", "best", "place", "gap", "next", "go", "board"];
  chk(parts.every((x) => (macro.match(new RegExp(`data-ranked-${x}\\b`, "g")) || []).length === 1) && (njk.match(/data-ranked-go\b/g) || []).length === 1 && (njk.match(/data-ranked-board\b/g) || []).length === 1, "the macro writes every card's name, reset, three figures, sentence, go button and board button", parts.map((x) => `${x}:${(macro.match(new RegExp(`data-ranked-${x}\\b`, "g")) || []).length}`).join(" "));
  chk(/<h2 class="rk-run__title" id="ranked-\{\{ id \}\}-name" data-ranked-name>/.test(macro) && /<a class="btn\{% if id == "daily" %\} btn--primary\{% endif %\} rk-run__go" data-ranked-go href="[^"]*" aria-describedby="ranked-\{\{ id \}\}-name">/.test(macro) && /<a class="btn rk-run__board" data-ranked-board href="\/leaderboards\/\?board=\{\{ href \}\}" aria-describedby="ranked-\{\{ id \}\}-name">See the board<\/a>/.test(macro), "the name is a heading, and both buttons say which card they belong to");
  chk(/<a class="info-btn" href="\/guide\/ranked-runs\/" aria-label="How ranked runs work" aria-haspopup="dialog" data-opens="ranked-about">\{% inlineSvg "info" %\}<\/a>/.test(njk), "the rules are behind the information button");
  chk(/infoSheet "ranked-about"[\s\S]*The server picks the text and replays every keystroke, so every place is true\.[\s\S]*endinfoSheet/.test(njk) && !/rk-intro|data-ranked-what/.test(njk) && /<p class="rk-foot">A run under 95% accuracy, or one ended early, is not posted\./.test(njk), "the information window says what a ranked run is, and what each card's run is; the line under the cards says what keeps a run off a board");
  const css = read("src/assets/css/partials/pages/leaderboards.css");
  const rules = css.split("\n").filter((l) => /^(@media[^{]*\{)?\.rk-(run|runs)/.test(l));
  chk(rules.length >= 10 && !rules.some((l) => /white-space:nowrap|text-overflow|overflow:(hidden|clip)|-webkit-line-clamp/.test(l)), "no rule of a card keeps its text to one line or cuts it", rules.filter((l) => /nowrap|text-overflow|overflow:(hidden|clip)|line-clamp/.test(l)).join(" | "));
  chk(/\.rk-run__acts \.btn\{min-height:48px/.test(css), "a card's buttons are at least 48 px tall");
  /* Nothing moves when the script and the service answer (check-first-second, E). */
  chk(/:is\(\.rk-run__figs,\.lb-stand__figs\)\{display:grid;grid-template-columns:repeat\(auto-fill,minmax\(min\(100%, max\([\d.]+rem, calc\(\(100% - 2 \* var\(--space-3\)\) \/ 3\)\)\),1fr\)\)/.test(css) && /<script>\(function\(\)\{try\{var n=Date\.now\(\).*data-ranked-reset.*<\/script>/.test(njk), "a card has its three columns from the first paint, and each reset is written before the first paint");
  const boot = read("src/assets/js/pages/ranked-boot.js");
  chk(/s\.rb !== board/.test(boot) && /periodOf\(win, at\) !== period/.test(boot), "the result is your best saved run on the card's board in its period");
  chk(/mine\.got\[b\]\.period === period/.test(boot), "the place is the service's, only for this period");
  chk(/const goalText = me \? goalLabel\(me\) : ran \? "Try again" : "Get ranked";/.test(boot) && /go\.hidden = out;/.test(boot), "the goal: Try for the place above, Try again in first place or once run, Get ranked; signed out a card has no such button");
  chk(/const need = out \? null : needsYou\(done\);/.test(boot) && /Needs you today\./.test(boot) && /classList\.toggle\("is-needed", on\)/.test(boot), "one card is marked as the run that needs you today");
  chk(/lb\.getBoard\(want\.b, \{ period: want\.period, near: true \}\)/.test(boot) && /Number\(svc\.rank\) > 1/.test(boot) && /svc\.period !== period/.test(boot) && /gapLine\(\{ me, rows, unit: UNIT, total: me\.total \}\)/.test(boot) && !/getRating|\/rating\/me/.test(boot), "the places around yours are asked for one board at a time, only where the service gives a place this period below first, and no rating is asked for");
  const rec = read("src/assets/js/engine/session-recorder.js");
  chk(/if \(result\.context === "ranked" && !result\.stopped && !result\.suspect && typeof result\.rankedBoard === "string" && \/\^\[a-z0-9-\]\{1,80\}\$\/\.test\(result\.rankedBoard\)\) entry\.rb = result\.rankedBoard;/.test(rec), "a ranked run typed to its end keeps its board with the run");
  const pb = read("src/assets/js/pages/practice-boot.js");
  chk(/result\.rankedBoard = params\.get\("ranked"\) && ranked && typeof ranked\.board === "string" \? ranked\.board : null;/.test(pb), "only a run started from ?ranked= names a board, not a duel or a race");
  const pop = read("src/assets/css/partials/pages/popup.css");
  chk(/^\.pop\{[^}]*;margin:0;/m.test(pop), "the pop-up button sets its own margin, so the form label's margin does not lift it off the row's middle");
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
  console.log("\n(no _site: the build checks B and the browser checks C and D are skipped)");
} else {
  const site = (p) => readFileSync(join(SITE, p), "utf8");
  API = apiOf(site("index.html"));
  console.log(`\n## B. The build, with accounts ${API ? "on" : "off"}`);
  const file = join(SITE, "ranked", "index.html");
  if (!API) {
    chk(!existsSync(file), "no Ranked runs page");
    const menu = existsSync(join(SITE, "menu", "index.html")) ? site("menu/index.html") : "";
    chk(!/href=["']?\/ranked\/["'\s>]/.test(menu + site("index.html")), "and no link to it from the home page or the menu");
  } else {
    const html = existsSync(file) ? site("ranked/index.html") : "";
    const n = (re) => (html.match(re) || []).length;
    chk(n(/data-ranked-row=/g) === 7 && n(/data-ranked-go\b/g) === 7 && n(/data-ranked-board\b/g) === 7, "the page has its seven cards, each with its goal button and its board button", [n(/data-ranked-row=/g), n(/data-ranked-go\b/g), n(/data-ranked-board\b/g)].join());
  }
}

/* ================================================================ browser */
if (B && built && API) {
  const { chromium } = await import("./lib/gate-browser.mjs");
  const browser = await chromium.launch();
  const errors = [];
  const cors = { "access-control-allow-origin": new URL(B).origin, "access-control-allow-credentials": "true", "access-control-allow-headers": "Content-Type", "access-control-allow-methods": "GET,POST,PUT,DELETE" };
  const now = Date.now();
  const MIN = 60000, DAY = 86400000;
  const today = periodOf("day", now), week = periodOf("week", now), year = periodOf("year", now);
  /* Runs that fall inside each period, however near its start now is. */
  const inDay = new Date(Math.max(periodStart(today), now - 2 * MIN)).toISOString();
  const inWeek = new Date(Math.max(periodStart(week) + MIN, now - 3 * MIN)).toISOString();
  const inYear = new Date(Math.max(periodStart(year) + MIN, now - 40 * DAY)).toISOString();
  const before = (p) => new Date(periodStart(p) - 5 * MIN).toISOString();
  const run = (rb, at, wpm, acc, extra = {}) => ({ id: "s_" + Math.random().toString(36).slice(2, 8), at, mode: "words", wpm, raw: wpm + 2, acc, cons: 80, chars: 250, correctChars: 245, errors: 3, rb, noBest: "ranked", ...extra });
  const SEEDS = {
    none: [],
    done: [
      run("daily", inDay, 84.3, 97.2),
      run("daily", inDay, 79.6, 99.1),
      run("daily", before(today), 120, 99),          // yesterday's: not today's
      run("weekly", inWeek, 71.8, 95.4),
      run("weekly", before(week), 130, 99),          // last week's
      run("year", inYear, 92.1, 98.6),
      run("year", before(year), 140, 99),            // last year's
      run("words-50", inDay, 150, 99),               // another board
      { ...run(null, inDay, 160, 99), rb: undefined }, // an ordinary run
    ],
  };
  const MINE = {
    none: [],
    done: [
      { board: "daily", period: today, wpm: 84.3, rank: 12, total: 340 },
      { board: "weekly", period: periodOf("week", now - 8 * DAY), wpm: 130, rank: 2, total: 90 }, // last week's: no place now
      { board: "year", period: year, wpm: 92.1, rank: 3, total: 1500 },
    ],
  };
  /* A board: the top 30, each place 1 wpm slower than the one above. A
     near request adds the rows around the caller's place. */
  const wpmAt = (rank) => 100 - rank;
  const topRows = Array.from({ length: 30 }, (_, i) => ({ rank: i + 1, handle: `T${i + 1}`, wpm: wpmAt(i + 1) }));
  const nearRows = (e) => [...topRows.slice(0, 10), ...[e.rank - 1, e.rank, e.rank + 1].filter((r) => r > 10).map((r) => ({ rank: r, handle: r === e.rank ? "QuietOtter" : `T${r}`, wpm: r === e.rank ? e.wpm : wpmAt(r) }))];
  /* What each card's next line says with those rows, worked out by the
     page's own sentence maker. */
  const gapOf = (board) => { const e = MINE.done.find((x) => x.board === board); return gapLine({ me: { rank: e.rank, wpm: e.wpm, total: e.total }, rows: nearRows(e), unit: "wpm", total: e.total }); };
  const nearAsk = (board, period) => `/lb/${board}?${new URLSearchParams({ period, near: "1" })}`;
  async function open({ width = 390, scheme = "light", signedIn = false, seed = "none", unit = null } = {}) {
    const ctx = await browser.newContext({ viewport: { width, height: width < 768 ? 844 : 900 }, serviceWorkers: "block", colorScheme: scheme, deviceScaleFactor: process.env.RANKED_SHOTS ? 2 : 1 });
    const p = await ctx.newPage();
    p.on("pageerror", (e) => errors.push(String(e).slice(0, 200)));
    const asked = [];
    await p.route(`${API}/**`, async (r) => {
      const req = r.request();
      if (req.method() === "OPTIONS") return r.fulfill({ status: 204, headers: cors });
      const u = new URL(req.url());
      const j = (o, st = 200) => r.fulfill({ status: st, contentType: "application/json", headers: cors, body: JSON.stringify(o) });
      if (u.pathname === "/auth/me") return signedIn ? j({ user: { id: "u-1", handle: "QuietOtter" }, expiresAt: new Date(Date.now() + 864e5).toISOString() }) : j({ error: "unauthenticated" }, 401);
      /* Only the boards and the rating: the header asks for its own things on every page. */
      if (/^\/(lb|rating)\//.test(u.pathname)) asked.push(u.pathname + u.search);
      if (u.pathname === "/lb/mine") return j({ now: new Date(now).toISOString(), entries: MINE[seed] });
      if (u.pathname.startsWith("/lb/")) {
        const board = decodeURIComponent(u.pathname.slice(4));
        const mineHere = MINE[seed].find((e) => e.board === board && e.period === u.searchParams.get("period"));
        const entries = u.searchParams.get("near") === "1" && mineHere ? nearRows(mineHere) : topRows;
        return j({ board, period: u.searchParams.get("period") || today, entries, total: 340, version: 2, now: new Date(now).toISOString() });
      }
      return j({ error: "not_found" }, 404);
    });
    await p.goto(`${B}/privacy/`, { waitUntil: "load" });
    await p.evaluate(({ signedIn, sessions, unit, scheme }) => {
      const ps = [{ id: "p_gate", name: "Default", createdAt: "2020-01-01T00:00:00.000Z", lifetime: {}, preferences: unit ? { speedUnit: unit } : {}, sessions }];
      localStorage.setItem("tt:profiles", JSON.stringify(ps));
      localStorage.setItem("tt:active-profile", JSON.stringify("p_gate"));
      localStorage.setItem("tt:theme", scheme);
      if (signedIn) localStorage.setItem("tt:session.v1", JSON.stringify({ user: { id: "u-1", handle: "QuietOtter" }, expiresAt: new Date(Date.now() + 864e5).toISOString(), lastVerifiedAt: new Date().toISOString() }));
    }, { signedIn, sessions: SEEDS[seed], unit, scheme });
    await p.goto(`${B}/ranked/`, { waitUntil: "load" });
    await p.waitForFunction(() => document.querySelector("[data-ranked-reset]:not([hidden])"), null, { timeout: 10000 }).catch(() => {});
    if (signedIn && seed !== "none") {
      await p.waitForFunction(() => /of 340/.test((document.querySelector("#ranked-daily [data-ranked-place]") || {}).textContent || ""), null, { timeout: 10000 }).catch(() => {});
      await p.waitForFunction(() => ["daily", "year"].every((k) => /from/.test((document.querySelector(`#ranked-${k} [data-ranked-next]`) || {}).textContent || "")), null, { timeout: 10000 }).catch(() => {});
    }
    await p.waitForTimeout(400);
    return { ctx, p, asked };
  }
  const cardsOf = (p) => p.evaluate(() => Object.fromEntries([...document.querySelectorAll("[data-ranked-row]")].map((a) => {
    const t = (s) => { const n = a.querySelector(s); return n && !n.hidden ? n.textContent.trim() : null; };
    const go = a.querySelector("a[data-ranked-go]");
    const bd = a.querySelector("a[data-ranked-board]");
    return [a.dataset.rankedRow, { name: t("[data-ranked-name]"), nameId: a.querySelector("[data-ranked-name]").id, reset: t("[data-ranked-reset]"), gap: (() => { const g = a.querySelector("[data-ranked-gap]"); return g.hidden ? null : `${g.querySelector("dt").textContent} = ${g.querySelector("dd").textContent}`; })(), best: t("[data-ranked-best]"), place: t("[data-ranked-place]"), next: t("[data-ranked-next]"), needed: a.classList.contains("is-needed"), black: go.checkVisibility() && go.classList.contains("btn--primary"), goShown: go.checkVisibility(), figs: !a.querySelector(".rk-run__figs").hidden,
      goText: go.textContent.trim(), href: go.getAttribute("href"), goDesc: go.getAttribute("aria-describedby"), boardText: bd.textContent.trim(), boardHref: bd.getAttribute("href"), boardDesc: bd.getAttribute("aria-describedby") }];
  })));

  console.log("\n## C. Your result on each card");
  {
    const { ctx, p, asked } = await open({ signedIn: true, seed: "none" });
    const c = await cardsOf(p);
    const ids = ["daily", "weekly", "time-60", "time-15", "words-50", "year"];
    chk(Object.keys(c).join() === "daily,weekly,time-60,time-15,words-50,year,choice", "seven cards, in order", Object.keys(c).join());
    chk(ids.every((k) => c[k].goText === "Get ranked" && c[k].href === `/practice/?ranked=${k}` && c[k].best === "None yet" && c[k].place === "Not ranked"), "not run in this period: None yet, Not ranked, Get ranked, and the button begins the run", JSON.stringify(c));
    chk(ids.every((k) => c[k].boardText === "See the board" && c[k].boardHref === `/leaderboards/?board=${k}` && c[k].goDesc === c[k].nameId && c[k].boardDesc === c[k].nameId), "each card's board button opens its board, and both buttons point at the card's name", JSON.stringify(ids.map((k) => [k, c[k].boardHref, c[k].goDesc, c[k].nameId])));
    chk(c.daily.next === "Needs you today. Not typed today. One run puts you on the board." && c.daily.needed && ids.filter((k) => c[k].needed).length === 1, "the Daily, not yet run today, is marked in words as the run that needs you", JSON.stringify(ids.map((k) => [k, c[k].next, c[k].needed])));
    chk(Object.entries(c).filter(([, x]) => x.black).map(([k]) => k).join() === "daily", "and its button is the page's one black button", JSON.stringify(Object.entries(c).map(([k, x]) => [k, x.black])));
    chk(c.weekly.next === "Not typed this week. One run puts you on the board." && c.year.next === "Not typed this year. One run puts you on the board." && ["time-60", "time-15", "words-50", "choice"].every((k) => c[k].next === "One run puts you on the board."), "every other card's next line says one run puts you on the board", JSON.stringify(Object.values(c).map((x) => x.next)));
    chk(c["time-60"].name === "60 seconds" && c["words-50"].name === "50 words" && c.daily.name === "Daily 50 words" && c.year.name === "Text of the year" && c.weekly.name === "Weekly challenge", "each card names its run", JSON.stringify(ids.map((k) => c[k].name)));
    chk(Object.values(c).every((x) => x.gap === null), "and no card shows a gap before there is a place", JSON.stringify(Object.values(c).map((x) => x.gap)));
    chk(c.choice && c.choice.goText === "Get ranked" && /\/practice\/\?ranked=time-120$/.test(c.choice.href) && c.choice.boardHref === "/leaderboards/?board=time-120" && c.choice.name === "2 minutes", "Another run opens on 2 minutes, with the same card", JSON.stringify(c.choice));
    chk(Object.values(c).every((x) => x.reset === null || /^Resets in (\d+ h \d+ min|\d+ min|\d+ d( \d+ h)?|\d+ h)$/.test(x.reset)) && /^Resets in /.test(c.daily.reset || "") && /^Resets in /.test(c.weekly.reset || "") && /^Resets in /.test(c.year.reset || ""), "each card says how long its board has left", JSON.stringify([c.daily.reset, c.weekly.reset, c.year.reset]));
    chk(asked.join() === "/lb/mine" && !asked.some((x) => /rating/.test(x)), "it asks for your places only: no board, no rating", asked.join(", "));
    await ctx.close();
  }
  {
    const { ctx, p, asked } = await open({ signedIn: true, seed: "done" });
    const c2 = await cardsOf(p);
    chk(c2.daily.best === speedText(84.3, "wpm") && c2.daily.place === "12th of 340" && c2.daily.goText === "Try for 11th" && c2.daily.href === "/practice/?ranked=daily", "run today: your best, your place, and Try for 11th", JSON.stringify(c2.daily));
    chk(c2.daily.next === gapOf("daily") && /from 11th/.test(c2.daily.next) && /from the top ten/.test(c2.daily.next), "the Daily says what the next place and the top ten take, from the rows around it", JSON.stringify([c2.daily.next, gapOf("daily")]));
    chk(/^To 11th = \d+\.\d\d wpm$/.test(c2.daily.gap || "") && c2.daily.next.startsWith(c2.daily.gap.split(" = ")[1]) && /^To 2nd = /.test(c2.year.gap || "") && c2.weekly.gap === null, "the third figure is that gap, and only where there is a place", JSON.stringify([c2.daily.gap, c2.year.gap, c2.weekly.gap]));
    chk(c2.weekly.best === speedText(71.8, "wpm") && c2.weekly.place === "Not ranked" && c2.weekly.goText === "Try again" && c2.weekly.next === null, "run this week: the week's best; last week's place is not shown", JSON.stringify(c2.weekly));
    chk(c2.year.best === speedText(92.1, "wpm") && c2.year.place === "3rd of 1,500" && c2.year.goText === "Try for 2nd" && c2.year.next === gapOf("year") && /from 2nd/.test(c2.year.next), "the text of the year: this year's place, never last year's, and what 2nd takes", JSON.stringify(c2.year));
    chk(c2["words-50"].best === speedText(150, "wpm") && c2["words-50"].place === "Not ranked" && c2["time-60"].best === "None yet", "another board's run shows on its own card only", JSON.stringify([c2["words-50"].best, c2["time-60"].best]));
    chk(["daily", "weekly", "year"].every((k) => !c2[k].needed && !/Needs you/.test(c2[k].next || "")), "with the Daily, the Weekly challenge and the Text of the year run, none is marked", JSON.stringify(["daily", "weekly", "year"].map((k) => c2[k].next)));
    const want = ["/lb/mine", nearAsk("daily", today), nearAsk("year", year)];
    chk(asked.join() === want.join(), "it asks for the places around yours only on the boards with a place this period below first, one after another, in card order (not last week's, no rating)", `${asked.join(", ")}  expected  ${want.join(", ")}`);
    await ctx.close();
  }
  {
    const { ctx, p, asked } = await open({ signedIn: false, seed: "done", unit: "cps" });
    const c = await cardsOf(p);
    chk(c.daily.best === speedText(84.3, "cps") && /cps/.test(c.daily.best) && c.daily.place === "Not ranked" && c.daily.next === null && !c.daily.needed, "signed out: this device's result in the person's own unit, no place, no next line, nothing marked", JSON.stringify(c.daily));
    chk(Object.values(c).every((x) => !x.goShown) && c.daily.boardText === "See the board" && c.daily.boardHref === "/leaderboards/?board=daily", "and no card has a button for the run, while the board button still opens the board", JSON.stringify(Object.values(c).map((x) => [x.goShown, x.boardHref])));
    chk(c.daily.figs && !c["time-60"].figs, "a card with no run on this device shows no figures", JSON.stringify(Object.values(c).map((x) => x.figs)));
    const join = await p.evaluate(() => { const d = document.getElementById("ranked-signed-out"), a = d.querySelector("a"); return { shown: !d.hidden, text: a.textContent.trim(), href: a.getAttribute("href"), black: [...document.querySelectorAll("main .btn--primary")].filter((b) => b.checkVisibility()).length }; });
    chk(join.shown && join.text === "Sign in to get ranked" && join.href === "/you/account/" && join.black === 1, "and one line says a ranked run needs an account, over the page's one black button, Sign in", JSON.stringify(join));
    chk(asked.length === 0, "and nothing is asked of the service", asked.join(", "));
    await ctx.close();
  }

  console.log("\n## D. Nothing cut, the cards whole, the choice centered");
  const measure = (p) => p.evaluate(() => {
    const root = document.querySelector(".ranked");
    const bad = [];
    const box = (el) => el.closest(".glist__row, .rk-run, .page-title") || root;
    for (const el of root.querySelectorAll("*")) {
      if (el.closest("[hidden]") || el.tagName === "SELECT" || el.tagName === "OPTION" || el.closest("svg")) continue;
      const own = [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim());
      if (!own) continue;
      const cs = getComputedStyle(el);
      if (cs.display === "none" || cs.visibility === "hidden" || el.closest(".visually-hidden")) continue;
      const r = el.getBoundingClientRect();
      if (!r.width) continue;
      const name = `${el.tagName.toLowerCase()}.${[...el.classList].join(".")}"${el.textContent.trim().slice(0, 40)}"`;
      if (cs.textOverflow === "ellipsis" || /line-clamp/.test(cs.cssText) || Number(cs.webkitLineClamp) > 0) bad.push(`${name}: ellipsis`);
      if (cs.display !== "inline" && el.scrollWidth > el.clientWidth + 1) bad.push(`${name}: ${el.scrollWidth} > ${el.clientWidth}`);
      const range = document.createRange();
      range.selectNodeContents(el);
      const tr = range.getBoundingClientRect();
      const b = box(el) === el ? root.getBoundingClientRect() : box(el).getBoundingClientRect();
      if (tr.width && (tr.left < b.left - 1 || tr.right > b.right + 1 || (!el.closest(".page-title") && (tr.top < b.top - 1 || tr.bottom > b.bottom + 1)))) bad.push(`${name}: text ${Math.round(tr.left)}..${Math.round(tr.right)} outside ${Math.round(b.left)}..${Math.round(b.right)}`);
    }
    const within = (n, r) => { const q = n.getBoundingClientRect(); return q.top >= r.top - 0.5 && q.bottom <= r.bottom + 0.5 && q.left >= r.left - 0.5 && q.right <= r.right + 0.5; };
    const oneLine = (n) => {
      const range = document.createRange();
      range.selectNodeContents(n);
      const cs = getComputedStyle(n);
      const lh = parseFloat(cs.lineHeight) || parseFloat(cs.fontSize) * 1.3;
      return range.getBoundingClientRect().height < lh * 1.5;
    };
    const cards = [...document.querySelectorAll(".rk-run")].map((a) => {
      const r = a.getBoundingClientRect();
      const parts = [...a.querySelectorAll("[data-ranked-name], [data-ranked-reset]:not([hidden]), [data-ranked-best], [data-ranked-place], [data-ranked-gap]:not([hidden]), [data-ranked-go], [data-ranked-board], .rk-run__figs")];
      const btns = [...a.querySelectorAll(".rk-run__acts .btn")];
      return {
        id: a.dataset.rankedRow, top: Math.round(r.top + scrollY), left: Math.round(r.left),
        inside: parts.every((n) => within(n, r)),
        figs: ["[data-ranked-best]", "[data-ranked-place]"].every((s) => within(a.querySelector(s), r)),
        btns: btns.length === 2 ? btns.map((b) => ({ h: Math.round(b.getBoundingClientRect().height), one: oneLine(b), inside: within(b, r) })) : null,
      };
    });
    const rows = [...document.querySelectorAll(".rk-choice .glist__row")].filter((r) => !r.hidden).map((r) => {
      const l = r.querySelector(".glist__label").getBoundingClientRect();
      const v = r.querySelector(".pop__text, .switch");
      const vr = v.getBoundingClientRect();
      return { label: r.querySelector(".glist__label").textContent, off: Math.round(((l.top + l.bottom) / 2 - (vr.top + vr.bottom) / 2) * 10) / 10 };
    });
    return { bad, cards, rows, sideways: document.documentElement.scrollWidth > innerWidth + 1 };
  });
  const shots = process.env.RANKED_SHOTS;
  if (shots) mkdirSync(shots, { recursive: true });
  for (const width of [320, 390, 768, 1440]) {
    for (const scheme of ["light", "dark"]) {
      for (const seed of ["none", "done"]) {
        const { ctx, p } = await open({ width, scheme, signedIn: true, seed });
        const m = await measure(p);
        const tag = `${width} px, ${scheme}, ${seed === "done" ? "after runs" : "no runs"}`;
        chk(!m.bad.length && !m.sideways, `${tag}: no text cut or outside its box, no sideways scroll`, m.bad.join(" | "));
        chk(m.cards.length === 7 && m.cards.every((c) => c.inside), `${tag}: seven cards, each with every visible part inside it`, JSON.stringify(m.cards));
        chk(m.cards.every((c) => c.btns && c.btns.every((b) => b.h >= 44 && b.inside && b.one)), `${tag}: both buttons of every card at least 44 px tall, inside it, each label on one line`, JSON.stringify(m.cards.map((c) => [c.id, c.btns])));
        chk(m.cards.every((c) => c.figs), `${tag}: your best and your place inside every card`, JSON.stringify(m.cards.map((c) => [c.id, c.figs])));
        chk(m.rows.length >= 2 && m.rows.every((r) => Math.abs(r.off) <= 1.5), `${tag}: each row of the choice has its label and its value on one center line`, JSON.stringify(m.rows));
        if (width === 1440) {
          const t = m.cards.map((c) => c.top);
          chk(t.length === 7 && t[0] === t[1] && t[1] === t[2] && t[3] === t[4] && t[4] === t[5] && t[3] > t[0], `${tag}: the first six cards sit three to a row, in two rows`, t.join());
        }
        if (width === 390) {
          const t = m.cards.map((c) => c.top);
          chk(t.length === 7 && t.every((v, i) => i === 0 || v > t[i - 1]) && m.cards.every((c) => c.left === m.cards[0].left), `${tag}: the cards sit one under another`, t.join());
        }
        if (shots && (width === 390 || width === 1440) && seed === "done") await p.screenshot({ path: join(shots, `ranked-${width}-${scheme}.png`), fullPage: true });
        await ctx.close();
      }
    }
  }
  chk(!errors.length, "no script errors", errors.join(" | "));
  await browser.close();
} else if (B && built && !API) {
  console.log("\n(accounts off: the page is not built, so the browser checks C and D are for the build with accounts)");
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
