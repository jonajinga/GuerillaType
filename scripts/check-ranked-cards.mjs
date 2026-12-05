#!/usr/bin/env node
/* check-ranked-cards: the Ranked runs page's cards and Another run's
   choice (src/ranked.njk, pages/ranked-boot.js; release 235, the owner's
   notes of November 30, 2026: "poor text overflow/alignment here", and
   "we should show them their information for those runs here in those
   cards so they know where they stand"; release 275, the owner's design
   of December 1, 2026: a card per run, each with what it is, when it
   resets, your best and place, what it takes to climb, one Start named
   for the goal, and See the board, and the run that needs you today
   marked).

   Node, always:
     A. The source: every card has the same lines (the period with Needs
        you today and Done, the name, what it is, the reset, your result,
        your place, what it takes to climb, Start and See the board); none
        is kept to one line or cut; a ranked run's board is kept with the
        run (engine/session-recorder.js `rb`), only for a run started
        from ?ranked=.
   The build (when _site is there):
     B. Accounts off: no page and no link to it. Accounts on: the page.
   Browser (BASE_URL, accounts on; the service is answered by the gate):
     C. Seeded runs on this device: not run, run today, run this week, and
        the year's best, each card's words, what it takes to climb, the
        action named for the goal and its target, See the board, and the
        run that needs you today; the place only when the service gives it
        for this period; signed out, the result still shows and the action
        is Sign in.
     D. At 320, 390, 768 and 1440 px, light and dark: no text clipped
        (no element's text wider than its box, none outside its card or
        row, no ellipsis), no sideways scroll; cards in a row the same
        height with their buttons along the bottom; each row of Another
        run's choice has its label and its value centered on one line.
   RANKED_SHOTS=<dir> saves the page at 390 and 1440 px, at scale 2.

   Usage: node scripts/check-ranked-cards.mjs
          BASE_URL=http://localhost:8765 node scripts/check-ranked-cards.mjs */

import { existsSync, mkdirSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { periodOf, periodStart, periodEnd } from "../src/assets/js/engine/ranked.js";
import { speedText } from "../src/assets/js/util/speed-unit.js";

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
  const card = (njk.match(/<li class="rk-card ranked__run"[\s\S]*?<\/li>/) || [""])[0];
  const order = ["data-ranked-period", "data-ranked-need", "data-ranked-done", "data-ranked-name", "data-ranked-what", "data-ranked-reset", "data-ranked-mine", "data-ranked-place", "data-ranked-climb", "data-ranked-go", "data-ranked-board"];
  const at = order.map((a) => card.indexOf(a));
  chk(at.every((i, k) => i > 0 && (k === 0 || i > at[k - 1])), "one card, written once for every run: the period, Needs you today, Done, the name, what it is, the reset, your result, your place, what it takes to climb, Start and See the board", JSON.stringify(at));
  const runs = [...njk.matchAll(/^\s*\["([a-z0-9-]+)", "/gm)].map((m) => m[1]);
  chk(runs.join() === "daily,weekly,time-60,time-15,words-50,year" && /data-ranked-row="choice"/.test(njk) && (njk.match(/data-ranked-go/g) || []).length === 2, "a card for the Daily, the Weekly challenge, 60 seconds, 15 seconds, 50 words and the Text of the year, then Another run", runs.join());
  chk(/data-ranked-done hidden>\{% inlineSvg "check" %\}Done</.test(card), "Done has a Lucide check and starts hidden");
  const css = read("src/assets/css/partials/pages/leaderboards.css");
  const rules = css.split("\n").filter((l) => /^\.rk-card/.test(l));
  chk(rules.length >= 8 && !rules.some((l) => /white-space:nowrap|text-overflow|overflow:hidden|-webkit-line-clamp/.test(l)), "no rule of a card keeps its text to one line or cuts it", rules.filter((l) => /nowrap|text-overflow|overflow:hidden|line-clamp/.test(l)).join(" | "));
  const boot = read("src/assets/js/pages/ranked-boot.js");
  chk(/s\.rb !== board/.test(boot) && /periodOf\(win, at\) !== period/.test(boot), "the result is your best saved run on the card's board in its period");
  chk(/mine\.got\[b\]\.period === period/.test(boot), "the place is the service's, only for this period");
  chk(/out \? "Sign in" : me \? goalLabel\(me\) : ran \? "Try again" : "Get ranked"/.test(boot), "the action, named for the goal: Try for the place above, Try again in first place or once run, Get ranked, Sign in signed out");
  chk(/const need = needsYou\(done\);/.test(boot) && /n\.hidden = id !== need;/.test(boot), "one card is marked as the run that needs you today");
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
    chk((html.match(/data-ranked-row=/g) || []).length === 7 && (html.match(/data-ranked-place/g) || []).length === 7 && (html.match(/data-ranked-climb/g) || []).length === 7, "the page has its seven cards, each with a place line and a line for what it takes to climb");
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
      asked.push(u.pathname);
      if (u.pathname === "/lb/mine") return j({ now: new Date(now).toISOString(), entries: MINE[seed] });
      /* A board: the top 30, each place 1 wpm slower than the one above. */
      if (u.pathname.startsWith("/lb/")) return j({ board: decodeURIComponent(u.pathname.slice(4)), period: today, entries: Array.from({ length: 30 }, (_, i) => ({ rank: i + 1, handle: `T${i + 1}`, wpm: 100 - (i + 1) })), total: 340, version: 2, now: new Date(now).toISOString() });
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
    if (signedIn && seed !== "none") await p.waitForFunction(() => !document.querySelector("#ranked-daily [data-ranked-place]").hidden, null, { timeout: 10000 }).catch(() => {});
    await p.waitForTimeout(400);
    return { ctx, p, asked };
  }
  const cardsOf = (p) => p.evaluate(() => Object.fromEntries([...document.querySelectorAll("[data-ranked-row]")].map((a) => {
    const t = (s) => { const n = a.querySelector(s); return n && !n.hidden ? n.textContent.trim() : null; };
    return [a.dataset.rankedRow, { period: t("[data-ranked-period]"), need: t("[data-ranked-need]"), done: t("[data-ranked-done]"), check: !!a.querySelector("[data-ranked-done] svg"), name: t("[data-ranked-name]"), what: t("[data-ranked-what]"), mine: t("[data-ranked-mine]"), place: t("[data-ranked-place]"), climb: t("[data-ranked-climb]"), reset: t("[data-ranked-reset]"), go: t("[data-ranked-go]"), href: a.querySelector("[data-ranked-go]").getAttribute("href"), board: a.querySelector("[data-ranked-board]").getAttribute("href") }];
  })));

  console.log("\n## C. Your result on each card");
  {
    const { ctx, p } = await open({ signedIn: true, seed: "none" });
    const c = await cardsOf(p);
    const ids = ["daily", "weekly", "time-60", "time-15", "words-50", "year"];
    chk(ids.every((k) => !c[k].done && !c[k].mine && !c[k].place && c[k].go === "Get ranked" && c[k].href === `/practice/?ranked=${k}` && c[k].board === `/leaderboards/?board=${k}` && c[k].climb === "A run the server accepts gets you a place." && !!c[k].what), "not run in this period: no Done, no result, no place; what it is, what it takes, Get ranked to begin the run, and See the board", JSON.stringify(c));
    chk(c.daily.period === "Today" && c.weekly.period === "This week" && c["time-60"].period === "This week" && c.year.period === year, "the eyebrow is the period: Today, This week, the year", JSON.stringify([c.daily.period, c.weekly.period, c.year.period]));
    chk(c.daily.need === "Needs you today" && ids.filter((k) => c[k].need).length === 1, "the Daily, not yet run today, is marked as the run that needs you", JSON.stringify(ids.map((k) => c[k].need)));
    chk(c["time-60"].name === "60 seconds" && c["words-50"].name === "50 words" && c.daily.name === "Daily 50 words" && /^One passage for everyone, all year: \d{2,3} words\.$/.test(c.year.what || ""), "each card names its run and says what it is; the year's counts its words", JSON.stringify([c["time-60"].name, c.year.what]));
    chk(c.choice && c.choice.go === "Get ranked" && /\/practice\/\?ranked=time-120$/.test(c.choice.href) && c.choice.board === "/leaderboards/?board=time-120" && /2 minutes/.test(c.choice.what || ""), "Another run opens on 2 minutes, with the same lines", JSON.stringify(c.choice));
    chk(/^Resets in (\d+ h \d+ min|\d+ min)$/.test(c.daily.reset || "") && /^Resets in (\d+ d \d+ h|\d+ h \d+ min|\d+ min)$/.test(c.weekly.reset || "") && /^Resets (on [A-Z][a-z]+ \d{1,2}|in .+)$/.test(c.year.reset || ""), "the reset is a line of its own under the name, the year's by its day", JSON.stringify([c.daily.reset, c.weekly.reset, c.year.reset]));
    const endDay = new Date(periodEnd(year)).toLocaleDateString("en-US", { month: "long", day: "numeric" });
    chk(periodEnd(year) - now < 7 * DAY || c.year.reset === `Resets on ${endDay}`, "the year's board resets on the day midnight UTC of January 1 falls on here", c.year.reset);
    await ctx.close();
  }
  {
    const { ctx, p } = await open({ signedIn: true, seed: "done" });
    const c = await cardsOf(p);
    await p.waitForFunction(() => /from 11th/.test((document.querySelector("#ranked-daily [data-ranked-climb]") || {}).textContent || ""), null, { timeout: 8000 }).catch(() => {});
    const c2 = await cardsOf(p);
    chk(c2.daily.done === "Done" && c2.daily.check && c2.daily.mine === `Your best: ${speedText(84.3, "wpm")}, 97% accuracy` && c2.daily.place === "12th of 340" && c2.daily.go === "Try for 11th" && c2.daily.href === "/practice/?ranked=daily", "run today: Done, the best run today, its place, and Try for 11th", JSON.stringify(c2.daily));
    chk(c2.daily.climb === `${speedText(89 - 84.3, "wpm")} from 11th, ${speedText(90 - 84.3, "wpm")} from the top ten.`, "what it takes to climb, with exact speeds", c2.daily.climb);
    chk(c2.weekly.done === "Done" && c2.weekly.mine === `Your best: ${speedText(71.8, "wpm")}, 95% accuracy` && c2.weekly.place === null && c2.weekly.go === "Try again" && /^Resets in/.test(c2.weekly.reset || ""), "run this week: Done and the week's best; last week's place is not shown", JSON.stringify(c2.weekly));
    chk(c2.year.done === "Done" && c2.year.mine === `Your best: ${speedText(92.1, "wpm")}, 98% accuracy` && c2.year.place === "3rd of 1,500" && c2.year.go === "Try for 2nd" && c2.year.climb === `${speedText(98 - 92.1, "wpm")} from 2nd.`, "the text of the year: this year's best, its place and the gap to 2nd, never last year's", JSON.stringify(c2.year));
    chk(["daily", "weekly", "year"].every((k) => !c2[k].need), "with the Daily, the Weekly challenge and the Text of the year run, none is marked", JSON.stringify(["daily", "weekly", "year"].map((k) => c2[k].need)));
    void c;
    await ctx.close();
  }
  {
    const { ctx, p, asked } = await open({ signedIn: false, seed: "done", unit: "cps" });
    const c = await cardsOf(p);
    chk(c.daily.done === "Done" && c.daily.mine === `Your best: ${speedText(84.3, "cps")}, 97% accuracy` && /cps/.test(c.daily.mine) && c.daily.place === null && c.daily.climb === null && c.daily.go === "Sign in" && c.daily.href === "/you/account/", "signed out: this device's result in the person's own unit, no place, nothing to climb, and Sign in", JSON.stringify(c.daily));
    chk(await p.evaluate(() => !document.getElementById("ranked-signed-out").hidden), "and one line says a ranked run needs an account");
    chk(!asked.includes("/lb/mine"), "and nothing is asked of the service", asked.join(", "));
    await ctx.close();
  }

  console.log("\n## D. Nothing cut, the cards even, the choice centered");
  const measure = (p) => p.evaluate(() => {
    const root = document.querySelector(".ranked");
    const bad = [];
    const box = (el) => el.closest(".glist__row, .rk-card, .page-title, .rk-standing > div") || root;
    for (const el of root.querySelectorAll("*")) {
      if (el.closest("[hidden]") || el.tagName === "SELECT" || el.tagName === "OPTION" || el.closest("svg")) continue;
      const own = [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim());
      if (!own) continue;
      const cs = getComputedStyle(el);
      if (cs.display === "none" || cs.visibility === "hidden") continue;
      const r = el.getBoundingClientRect();
      if (!r.width) continue;
      const name = `${el.tagName.toLowerCase()}.${[...el.classList].join(".")}"${el.textContent.trim().slice(0, 40)}"`;
      if (cs.textOverflow === "ellipsis" || /line-clamp/.test(cs.cssText) || Number(cs.webkitLineClamp) > 0) bad.push(`${name}: ellipsis`);
      if (cs.display !== "inline" && el.scrollWidth > el.clientWidth + 1) bad.push(`${name}: ${el.scrollWidth} > ${el.clientWidth}`);
      const range = document.createRange();
      range.selectNodeContents(el);
      const tr = range.getBoundingClientRect();
      const b = box(el) === el ? root.getBoundingClientRect() : box(el).getBoundingClientRect();
      if (tr.width && (tr.left < b.left - 1 || tr.right > b.right + 1)) bad.push(`${name}: text ${Math.round(tr.left)}..${Math.round(tr.right)} outside ${Math.round(b.left)}..${Math.round(b.right)}`);
    }
    const cards = [...document.querySelectorAll(".rk-card")].map((a) => ({ top: Math.round(a.getBoundingClientRect().top), h: Math.round(a.getBoundingClientRect().height), go: Math.round(a.querySelector(".rk-card__acts").getBoundingClientRect().bottom) }));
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
        const inRow = m.cards.filter((c) => c.top === m.cards[0].top);
        chk(inRow.length < 2 || (inRow.every((c) => Math.abs(c.h - inRow[0].h) <= 1) && inRow.every((c) => Math.abs(c.go - inRow[0].go) <= 1)), `${tag}: the cards in a row (${inRow.length}) are one height, with their buttons along the bottom`, JSON.stringify(m.cards));
        chk(m.rows.length >= 2 && m.rows.every((r) => Math.abs(r.off) <= 1.5), `${tag}: each row of the choice has its label and its value on one center line`, JSON.stringify(m.rows));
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
