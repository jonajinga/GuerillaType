#!/usr/bin/env node
/* check-site-totals: the site totals (engine/site-totals.js, the Worker's
   src/totals, src/totals.njk; release 19).

   Node:
     A. The record carries no id, cookie, address or typed text: only how
        the run ended, its kind, list, layout, counts and rounded bands.
     B. The service takes only records the site sends, within a person's
        speed and a run's length.
     C. Every figure is the true count, however small (the owner,
        22 November 2026): a day of one run and of two shows them; the
        shares and the spread leave today out.
     D. Nothing is sent when Count my visits is off, or under Do Not Track
        or Global Privacy Control, or without the service's address.
   Browser (BASE_URL; the service is answered by the gate itself):
     E. A finished run, an ended one and a restart each send one record,
        without credentials; with Count my visits off, or Global Privacy
        Control on, none. A build without accounts sends none and has no
        /totals/ page.
     F. /totals/ (accounts on) shows the service's numbers, a count of
        one as 1, with no layout shift and no sideways
        scroll at 390 and 1280 px. The page is figures and their names:
        no paragraph of explanation, which is in the guide behind the
        information button.
     G. By period (Site totals by period): node checks of the span each
        of Day, Week, Month, Year and All time names, two dates, the
        runs chart's bars, and the true count in every span; in the
        browser (accounts on), each period's button and the From and To
        pair ask the service for that span and every chart follows it,
        by keyboard, with 44 px targets and the state said to a screen
        reader. The service is stood in for by summarizeSpan over the
        gate's own rows, as the Worker answers.

   Usage: node scripts/check-site-totals.mjs
          BASE_URL=http://127.0.0.1:8765 [GT_ACCOUNTS=1] node scripts/check-site-totals.mjs */

import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { makeRecord, recordRows, summarize, summarizeSpan, askedSpan, periodSpan, stepOf, barsOf, PERIODS, mayCount, sendRecord } from "../src/assets/js/engine/site-totals.js";

const B = process.env.BASE_URL || "";
const ACCOUNTS = process.env.GT_ACCOUNTS === "1";
let pass = 0, fail = 0;
const chk = (ok, n, x = "") => {
  console.log(`  ${ok ? "PASS" : "FAIL"}  ${n}${ok || !x ? "" : "  -- " + x}`);
  ok ? pass++ : fail++;
};

console.log("\n## A. The record");
const RUN = { outcome: "done", mode: "quote", lang: "en-1k", layout: "qwerty", chars: 312, keys: 330, seconds: 61.4, wpm: 61.2, acc: 97.4, text: "secret words", id: "s_123", handle: "Someone123" };
const rec = makeRecord(RUN);
chk(JSON.stringify(Object.keys(rec).sort()) === JSON.stringify(["a", "c", "k", "l", "m", "o", "s", "w", "x"]), "the record has only its nine fields", JSON.stringify(rec));
chk(!JSON.stringify(rec).includes("secret") && !JSON.stringify(rec).includes("s_123") && !JSON.stringify(rec).includes("Someone"), "no text, run id or handle reaches it");
chk(rec.w === "60" && rec.a === "97" && rec.s === 61, "speed and accuracy go as bands, seconds whole", JSON.stringify(rec));
chk(JSON.stringify(makeRecord({ outcome: "restart", mode: "time" })) === '{"o":"restart"}', "a restart says only that");
chk(makeRecord({ outcome: "failed" }) === null, "a run that failed sends nothing");
chk(makeRecord({ ...RUN, lang: "My <script> list" }).l === "other", "a name that is not an id goes as \"other\"");

/* The names the service counts a record under (workers/api/src/totals/site-names.ts), written from the site's data. */
{
  const r = spawnSync(process.execPath, [fileURLToPath(new URL("./build-site-names.mjs", import.meta.url)), "--check"], { encoding: "utf8" });
  chk(r.status === 0, "the service's list of the site's names is current", (r.stderr || r.stdout).trim());
}

console.log("\n## B. What the service takes");
chk(Array.isArray(recordRows(rec)) && recordRows(rec).length === 10 && JSON.stringify(recordRows(rec).at(-1)) === '["typed",61]', "a record of the site's is taken: nine counters, and time typed (release 311: its seconds, from a page that sends no active time)", JSON.stringify(recordRows(rec)));
{
  /* Release 311, one measure of time typing: a run's active seconds. */
  const act = makeRecord({ ...RUN, active: 52.4 });
  chk(act.ta === 52 && JSON.stringify(recordRows(act).at(-1)) === '["typed",52]', "a run's active seconds go to the typed counter (release 311)", JSON.stringify(act));
  chk(recordRows({ ...act, ta: act.s + 5 }) === null, "active seconds over the run's own are refused (release 311)");
}
chk(recordRows({ ...rec, t: "typed" }) === null, "an extra field is refused");
chk(recordRows({ ...rec, c: 5000, s: 60 }) === null, "a speed no person types is refused");
chk(recordRows({ ...rec, s: 9000 }) === null, "a run over two hours is refused");
chk(recordRows({ ...rec, w: "65" }) === null && recordRows({ ...rec, a: "93" }) === null, "a band that is not a band is refused");
chk(recordRows({ o: "restart", m: "time" }) === null, "a restart with more in it is refused");
chk(recordRows("text") === null && recordRows(null) === null, "anything else is refused");

console.log("\n## C. True counts, shares a day behind");
{
  const today = "2026-11-13", yday = "2026-11-12";
  const rows = [
    { day: yday, k: "run:done", n: 40 }, { day: yday, k: "chars", n: 9000 }, { day: yday, k: "secs", n: 1800 }, { day: yday, k: "keys", n: 9500 },
    { day: yday, k: "mode:time", n: 31 }, { day: yday, k: "mode:quote", n: 9 }, { day: yday, k: "run:restart", n: 4 },
    { day: yday, k: "wpm:60", n: 25 }, { day: yday, k: "wpm:70", n: 15 },
    { day: today, k: "run:done", n: 7 }, { day: today, k: "chars", n: 700 }, { day: today, k: "mode:lesson", n: 7 }, { day: today, k: "wpm:150", n: 7 },
  ];
  const t = summarize(rows, today);
  chk(t.today.done === 7 && t.today.chars === 700 && t.today.early === 0, "today's 7 runs show as 7", JSON.stringify(t.today));
  chk(t.all.done === 47 && t.all.chars === 9700, "all time adds every day", JSON.stringify(t.all));
  chk(t.all.restarts === 4, "4 restarts show as 4");
  chk(JSON.stringify(t.modes.map((m) => m.id)) === '["time","quote"]' && Math.abs(t.modes[0].share - 31 / 40) < 1e-9 && Math.abs(t.modes[1].share - 9 / 40) < 1e-9, "a mode of 9 runs has its share; the shares leave today out", JSON.stringify(t.modes));
  chk(!t.wpm.some((x) => x.band === "150"), "today's runs are not in the spread of speed");
  chk(t.perDay.length === 30 && t.perDay[29].day === yday && t.perDay[29].runs === 40 && t.perDay[0].runs === 0, "the 30 days before today, a quiet day 0", JSON.stringify(t.perDay.slice(-2)));
  /* A day of one run, and a day of two, show their true figures. */
  const one = summarize([{ day: yday, k: "run:done", n: 1 }, { day: yday, k: "chars", n: 210 }, { day: yday, k: "mode:quote", n: 1 }, { day: yday, k: "wpm:40", n: 1 }], today);
  chk(one.all.done === 1 && one.all.chars === 210 && one.perDay[29].runs === 1 && JSON.stringify(one.modes) === '[{"id":"quote","share":1}]' && JSON.stringify(one.wpm) === '[{"band":"40","share":1}]', "one run: 1 run, its characters, its mode and its band", JSON.stringify(one.all));
  const two = summarize([{ day: yday, k: "run:done", n: 1 }, { day: yday, k: "run:early", n: 1 }, { day: yday, k: "mode:time", n: 1 }, { day: yday, k: "mode:words", n: 1 }], today);
  chk(two.all.done === 1 && two.all.early === 1 && two.perDay[29].runs === 2 && two.modes.length === 2 && two.modes.every((m) => m.share === 0.5), "two runs: each shows, half and half", JSON.stringify(two));
  chk(JSON.stringify(summarize([], today).modes) === "[]" && summarize([], today).all.done === 0, "nothing counted: 0, and no shares");
}

console.log("\n## G. By period (node)");
/* The gate's rows: today 5 runs; 3 days ago 20; 20 days ago 30; 200
   days ago 40; 500 days ago 50; each a timed test at 60 wpm, with 100
   characters a run. Used again by the browser half. */
const TODAY = "2026-11-22";
const agoDay = (n) => new Date(Date.parse(`${TODAY}T00:00:00Z`) - n * 86400000).toISOString().slice(0, 10);
const SPAN_ROWS = [];
for (const [d, n] of [[0, 5], [3, 20], [20, 30], [200, 40], [500, 50]]) {
  SPAN_ROWS.push({ day: agoDay(d), k: "run:done", n }, { day: agoDay(d), k: "chars", n: n * 100 }, { day: agoDay(d), k: "secs", n: n * 60 },
    { day: agoDay(d), k: "keys", n: n * 110 }, { day: agoDay(d), k: "mode:time", n }, { day: agoDay(d), k: "lang:en-1k", n },
    { day: agoDay(d), k: "layout:qwerty", n }, { day: agoDay(d), k: "wpm:60", n }, { day: agoDay(d), k: "acc:97", n });
}
const SINCE = agoDay(500);
/* The stand-in service: the Worker's own rule (routes.ts, readSpan). */
function answerFor(query) {
  const span = askedSpan(new URLSearchParams(query), TODAY, SINCE);
  return span ? summarizeSpan(SPAN_ROWS, span, TODAY, SINCE) : null;
}
{
  chk(JSON.stringify(PERIODS) === '["day","week","month","year","all"]', "five periods: day, week, month, year and all time");
  const spans = Object.fromEntries(PERIODS.map((p) => [p, periodSpan(p, TODAY, SINCE)]));
  chk(spans.day.from === TODAY && spans.week.from === agoDay(6) && spans.month.from === agoDay(29) && spans.year.from === agoDay(364) && spans.all.from === SINCE && PERIODS.every((p) => spans[p].to === TODAY),
    "each period is the days that end today; all time starts on the first day counted", JSON.stringify(spans));
  const want = { day: 5, week: 25, month: 55, year: 95, all: 145 };
  for (const p of PERIODS) {
    const t = answerFor(`period=${p}`);
    chk(t.figures.done === want[p] && t.period === p, `${p}: runs finished ${want[p]}`, JSON.stringify(t.figures));
  }
  const day = answerFor("period=day");
  chk(day.sharesTo === null && !day.modes.length && !day.wpm.length, "day: the shares and the spread leave today out, so today alone has none");
  const week = answerFor("period=week");
  chk(week.sharesTo === agoDay(1) && week.modes.length === 1 && week.modes[0].id === "time", "week: the shares count the week's days before today", JSON.stringify(week.modes));
  chk(stepOf(TODAY, TODAY) === "day" && stepOf(agoDay(30), TODAY) === "day" && stepOf(agoDay(31), TODAY) === "week" && stepOf(agoDay(365), TODAY) === "week" && stepOf(agoDay(366), TODAY) === "month",
    "a bar a day to 31 days, a week to 366 days, a month beyond");
  chk(week.runs.length === 7 && answerFor("period=year").runs.length === 53 && answerFor("period=all").runs.length === 17, "the runs chart: 7 days, 53 weeks, 17 months",
    [week.runs.length, answerFor("period=year").runs.length, answerFor("period=all").runs.length].join(" "));
  const bars = barsOf("2026-01-30", "2026-03-02", "month");
  chk(JSON.stringify(bars) === '[{"from":"2026-01-30","to":"2026-01-31"},{"from":"2026-02-01","to":"2026-02-28"},{"from":"2026-03-01","to":"2026-03-02"}]', "a month's bar is a calendar month, cut to the span", JSON.stringify(bars));
  const span = answerFor(`from=${agoDay(25)}&to=${agoDay(3)}`);
  chk(span && span.period === null && span.from === agoDay(25) && span.to === agoDay(3) && span.figures.done === 50 && span.sharesTo === agoDay(3), "two dates: both ends count, and a span before today has its shares", JSON.stringify(span && span.figures));
  const wide = answerFor("from=1990-01-01&to=2999-12-31");
  chk(wide && wide.from === SINCE && wide.to === TODAY && wide.figures.done === 145, "a span is cut to the first day counted and to today");
  chk(["period=decade", `from=${agoDay(1)}&to=${agoDay(3)}`, "from=2026-02-30&to=2026-03-01", `from=${agoDay(3)}`, ""].every((q) => answerFor(q) === null), "a period that is not one, dates the wrong way round, a day no calendar has, or one date alone: refused");
  const few = answerFor(`from=${agoDay(3)}&to=${agoDay(3)}`);
  const today5 = answerFor(`from=${TODAY}&to=${TODAY}`);
  chk(few.figures.done === 20 && today5.figures.done === 5 && today5.figures.chars === 500 && today5.runs[0].runs === 5, "a day of 20 runs shows them; today's 5 show as 5");
  const lone = summarizeSpan([{ day: agoDay(9), k: "run:done", n: 1 }, { day: agoDay(9), k: "secs", n: 30 }], { from: agoDay(9), to: agoDay(9) }, TODAY, SINCE);
  chk(lone.figures.done === 1 && lone.figures.secs === 30 && lone.runs[0].runs === 1, "a span of one run shows 1 run and its 30 seconds", JSON.stringify(lone.figures));
}

console.log("\n## D. When nothing is sent");
{
  const fake = (o = {}) => {
    const sent = [];
    const store = { "tt:count-visits": o.off ? "0" : null };
    return {
      sent,
      localStorage: { getItem: (k) => store[k] ?? null },
      navigator: { doNotTrack: o.dnt ? "1" : null, globalPrivacyControl: !!o.gpc },
      document: { querySelector: () => (o.noApi ? null : { getAttribute: () => "https://api.example" }) },
      fetch: (url, init) => { sent.push({ url, init }); return Promise.resolve(); },
    };
  };
  const w = fake();
  chk(mayCount(w) && sendRecord(RUN, { win: w }) && w.sent.length === 1, "by default one record is sent");
  chk(w.sent[0].url === "https://api.example/totals/run" && w.sent[0].init.credentials === "omit" && w.sent[0].init.referrerPolicy === "no-referrer", "to the service, without credentials or referrer", JSON.stringify(w.sent[0].init));
  for (const [name, o] of [["Count my visits off", { off: true }], ["Do Not Track", { dnt: true }], ["Global Privacy Control", { gpc: true }], ["no service address", { noApi: true }]]) {
    const x = fake(o);
    sendRecord(RUN, { win: x });
    chk(x.sent.length === 0, `${name}: nothing is sent`);
  }
}

if (B) {
  const { chromium } = await import("./lib/gate-browser.mjs");
  const browser = await chromium.launch();
  const errors = [];
  const API = "https://api.guerillatype.com";
  async function page(ctxOpts = {}, init = null) {
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, serviceWorkers: "block", ...ctxOpts });
    if (init) await ctx.addInitScript(init);
    const sent = [];
    await ctx.route(/\/totals\/run$/, async (route) => {
      const r = route.request();
      sent.push({ body: r.postData(), cookie: (await r.allHeaders()).cookie || "" });
      await route.fulfill({ status: 200, contentType: "application/json", headers: { "Access-Control-Allow-Origin": "*" }, body: '{"ok":true}' });
    });
    const p = await ctx.newPage();
    p.on("pageerror", (e) => errors.push(String(e).slice(0, 160)));
    return { ctx, p, sent };
  }
  async function typeRun(p, n = 30) {
    await p.goto(`${B}/practice/?mode=words&words=10`, { waitUntil: "load" });
    await p.waitForFunction(() => window.__tt && window.__tt.target, null, { timeout: 10000 });
    const t = await p.evaluate(() => window.__tt.target);
    await p.click("#tt-text", { position: { x: 12, y: 12 } }).catch(() => {});
    await p.keyboard.type(t.slice(0, n), { delay: 90 });
    return t;
  }

  console.log("\n## E. Records from the practice page");
  {
    const { ctx, p, sent } = await page();
    const t = await typeRun(p, 1000);
    await p.waitForFunction(() => { const r = document.getElementById("tt-results"); return r && !r.hidden; }, null, { timeout: 15000 }).catch(() => {});
    await p.waitForTimeout(600);
    if (ACCOUNTS) {
      chk(sent.length === 1, "accounts on: a finished run sends one record", String(sent.length));
      const r = sent[0] ? JSON.parse(sent[0].body) : {};
      /* A first test of its setup is a personal best, so the record may
         carry release 52's flag, p: 1 (check-not-alone.mjs). */
      chk(r.o === "done" && r.m === "words" && Object.keys(r).filter((k) => k !== "p" && k !== "ta").length === 9 && (r.p === undefined || r.p === 1) && Number.isInteger(r.ta) && r.ta >= 1 && r.ta <= r.s + 1 && !sent[0].body.includes(t.split(" ")[0] + " "), "it is the run's record, with none of its words, and its active seconds (release 311)", sent[0] && sent[0].body);
      chk(sent[0] && !sent[0].cookie, "no cookie goes with it");
      /* A restart in the middle of a run. */
      await p.goto(`${B}/practice/?mode=time&duration=30`, { waitUntil: "load" });
      await p.waitForFunction(() => window.__tt && window.__tt.target, null, { timeout: 10000 });
      const t2 = await p.evaluate(() => window.__tt.target);
      await p.click("#tt-text", { position: { x: 12, y: 12 } }).catch(() => {});
      await p.keyboard.type(t2.slice(0, 8), { delay: 90 });
      /* Tab then Enter: the bar hides its buttons while a run goes on. */
      await p.keyboard.press("Tab");
      await p.keyboard.press("Enter");
      await p.waitForTimeout(800);
      chk(sent.some((s) => /^\{"o":"restart"(,"ta":[1-9]\d*)?\}$/.test(s.body)), "a restart sends {o: restart} and its active seconds (release 311), nothing more", sent.map((s) => s.body).join(" | "));
    } else {
      chk(sent.length === 0, "accounts off: no record is sent", String(sent.length));
      const r = await p.request.get(`${B}/totals/`).catch(() => null);
      chk(r && r.status() === 404, "accounts off: there is no /totals/ page", r && String(r.status()));
    }
    await ctx.close();
  }
  if (ACCOUNTS) {
    for (const [name, init] of [["Count my visits off", () => { try { localStorage.setItem("tt:count-visits", "0"); } catch {} }], ["Global Privacy Control", () => { Object.defineProperty(navigator, "globalPrivacyControl", { get: () => true }); }]]) {
      const { ctx, p, sent } = await page({}, init);
      await typeRun(p, 1000);
      await p.waitForTimeout(1200);
      chk(sent.length === 0, `${name}: a finished run sends nothing`, String(sent.length));
      await ctx.close();
    }

    console.log("\n## F and G. The totals page, by period");
    for (const w of [390, 1280]) {
      const { ctx, p } = await page({ viewport: { width: w, height: 900 } }, () => {
        window.__ls = 0;
        try { new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__ls += e.value; }).observe({ type: "layout-shift", buffered: true }); } catch {}
      });
      const asked = [];
      await ctx.route(/\/totals(\?[^/]*)?$/, (route) => {
        const q = new URL(route.request().url()).search.slice(1);
        asked.push(q);
        const t = answerFor(q);
        return route.fulfill({ status: t ? 200 : 400, contentType: "application/json", headers: { "Access-Control-Allow-Origin": "*" }, body: JSON.stringify(t || { error: "bad_span" }) });
      });
      await p.goto(`${B}/totals/`, { waitUntil: "load" });
      await p.waitForFunction(() => /^Counting since/.test(document.querySelector("[data-totals-status]").textContent), null, { timeout: 8000 }).catch(() => {});
      await p.waitForTimeout(600);
      const read = () => p.evaluate(() => ({
        done: document.querySelector('[data-cell="done"]').textContent,
        time: document.querySelector('[data-cell="secs"]').textContent,
        pressed: [...document.querySelectorAll("[data-period-pick]")].filter((b) => b.getAttribute("aria-pressed") === "true").map((b) => b.dataset.periodPick).join(),
        from: document.querySelector("[data-span-from]").value,
        to: document.querySelector("[data-span-to]").value,
        title: document.querySelector("[data-days-title]").textContent,
        bars: document.querySelectorAll("[data-days] .totals__day").length,
        barText: [...document.querySelectorAll("[data-days] [data-day-text]")].map((e) => e.textContent),
        modes: [...document.querySelectorAll('[data-shares="modes"] li')].map((r) => r.textContent.trim()),
        langs: [...document.querySelectorAll('[data-shares="langs"] li')].map((r) => r.textContent.trim()),
        speed: [...document.querySelectorAll('[data-hist="wpm"] [data-band-text]')].map((e) => e.textContent),
        status: document.querySelector("[data-totals-status]").textContent,
        daysHeight: document.querySelector("[data-days]").getBoundingClientRect().height,
      }));
      const got = await read();
      const extra = await p.evaluate(() => ({
        paragraphs: [...document.querySelectorAll("[data-totals] p")].filter((e) => !e.matches("[data-totals-status], [aria-hidden]") && e.textContent.trim()).length,
        about: [(document.querySelector("[data-totals] .info-btn") || {}).dataset?.opens || "", ((document.querySelector("#page-about .info-sheet__lede") || {}).textContent || "").trim()],
        info: (document.querySelector("[data-totals] .info-btn") || {}).href || "",
        targets: [...document.querySelectorAll("[data-period-pick], [data-span-from], [data-span-to], .totals__show")].map((e) => { const r = e.getBoundingClientRect(); return [e.textContent.trim() || e.name, Math.round(r.width), Math.round(r.height)]; }),
        labels: [...document.querySelectorAll("[data-span-from], [data-span-to]")].map((e) => (e.labels && e.labels[0] ? e.labels[0].textContent : "")).join(),
        group: (document.querySelector(".totals__range") || {}).getAttribute?.("aria-label") || "",
        wide: document.documentElement.scrollWidth > innerWidth + 1,
      }));
      chk(asked[0] === "period=all" && got.pressed === "all", `${w}px: the page opens on All time and asks the service for it`, `${asked[0]} ${got.pressed}`);
      chk(got.done === "145" && got.time === "2 h 25 min", `${w}px: all time shows the service's numbers`, `${got.done} | ${got.time}`);
      chk(got.from === SINCE && got.to === TODAY, `${w}px: From and To show the span`, `${got.from} ${got.to}`);
      chk(got.status === "Counting since July 10, 2025.", `${w}px: the first day counted`, got.status);
      chk(got.title === "Runs by month" && got.bars === 17, `${w}px: all time draws a bar a month`, `${got.title} ${got.bars}`);
      chk(extra.paragraphs === 0 && /\/guide\/everyones-totals\/$/.test(extra.info), `${w}px: no paragraph of explanation, and none under the title; the information button leads to the guide`, `${extra.paragraphs} ${extra.info}`);
      chk(extra.about[0] === "page-about" && extra.about[1] === "What everyone has typed together.", `${w}px: the page's line is the first words of its information window`, JSON.stringify(extra.about));
      chk(/^Timed tests/.test(got.modes[0] || "") && /100%$/.test(got.modes[0] || ""), `${w}px: the kinds of practice by name and share`, got.modes.join(" | "));
      chk(/^English 1k/.test(got.langs[0] || ""), `${w}px: word lists by their names`, got.langs.join(" | "));
      chk(got.speed.length === 16 && got.speed[6] === "60 to 69 wpm: 100%." && got.speed[0] === "0 to 9 wpm: no runs.", `${w}px: the speed chart has a bar a band, each said in words`, got.speed.slice(5, 8).join(" | "));
      chk(extra.group === "Period" && extra.labels === "From,To", `${w}px: the period's buttons are a named group, and each date has its label`, `${extra.group} ${extra.labels}`);
      const small = extra.targets.filter(([, tw, th]) => tw < 44 || th < 44);
      chk(extra.targets.length === 8 && !small.length, `${w}px: five periods, two dates and Show, each a 44 px target`, JSON.stringify(small.length ? small : extra.targets.length));
      chk(!extra.wide, `${w}px: no sideways scroll`);

      /* Each period by keyboard: focus its button, press Enter. */
      const want = {
        day: { done: "5", title: "Runs by day", bars: 1, from: TODAY, status: "November 22, 2026.", modes: "" },
        week: { done: "25", title: "Runs by day", bars: 7, from: agoDay(6), status: "November 16 to November 22, 2026.", modes: "Timed tests" },
        month: { done: "55", title: "Runs by day", bars: 30, from: agoDay(29), status: "October 24 to November 22, 2026.", modes: "Timed tests" },
        year: { done: "95", title: "Runs by week", bars: 53, from: agoDay(364), status: "November 23, 2025 to November 22, 2026.", modes: "Timed tests" },
        all: { done: "145", title: "Runs by month", bars: 17, from: SINCE, status: "Counting since July 10, 2025.", modes: "Timed tests" },
      };
      for (const [period, x] of Object.entries(want)) {
        await p.focus(`[data-period-pick="${period}"]`);
        await p.keyboard.press(period === "month" ? "Space" : "Enter");
        await p.waitForFunction((s) => document.querySelector("[data-totals-status]").textContent === s, x.status, { timeout: 5000 }).catch(() => {});
        const g = await read();
        chk(asked.includes(`period=${period}`) && g.pressed === period && g.done === x.done && g.title === x.title && g.bars === x.bars && g.from === x.from && g.to === TODAY && g.status === x.status && (g.modes[0] || "").startsWith(x.modes),
          `${w}px: ${period}: asked for, pressed, and every chart follows (${x.done} runs, ${x.bars} bars)`, JSON.stringify({ ...g, speed: undefined, barText: g.barText.slice(-1) }));
        chk(Math.abs(g.daysHeight - got.daysHeight) < 1, `${w}px: ${period}: the runs chart keeps its height`, `${g.daysHeight} ${got.daysHeight}`);
        /* A chart with nothing to show is not shown (the owner, November
           28, 2026): today alone has no shares and no spread yet. */
        const shown = await p.evaluate(() => ["modes", "langs", "layouts"].map((k) => document.querySelector(`[data-shares="${k}"]`)).concat(["wpm", "acc"].map((k) => document.querySelector(`[data-hist="${k}"]`))).map((el) => !el.closest(".glist__group").hidden));
        chk(period === "day" ? shown.every((v) => !v) : shown.every(Boolean), `${w}px: ${period}: ${period === "day" ? "the shares and the spread, with nothing to show, are not shown" : "the shares and the spread are shown"}`, JSON.stringify(shown));
      }
      {
        const g = await read();
        chk(g.barText.length === 17 && g.barText.every((t) => / to .*: [0-9,]+ runs?\.$/.test(t)) && g.barText.some((t) => /: 50 runs\.$/.test(t)) && g.barText.some((t) => /: 0 runs\.$/.test(t)), `${w}px: each month's bar is said in words, a quiet month as 0 runs`, g.barText.slice(0, 2).join(" | "));
      }
      /* Two dates by keyboard: type them, press Enter in the form. */
      await p.fill("[data-span-from]", agoDay(25));
      await p.fill("[data-span-to]", agoDay(3));
      await p.focus("[data-span-to]");
      await p.keyboard.press("Enter");
      await p.waitForFunction(() => /^October 28 to November 19, 2026\.$/.test(document.querySelector("[data-totals-status]").textContent), null, { timeout: 5000 }).catch(() => {});
      {
        const g = await read();
        chk(asked.includes(`from=${agoDay(25)}&to=${agoDay(3)}`) && g.pressed === "" && g.done === "50" && g.bars === 23 && g.status === "October 28 to November 19, 2026." && /^Timed tests/.test(g.modes[0] || ""),
          `${w}px: From and To ask for that span; no period is pressed, and every chart follows`, JSON.stringify({ ...g, speed: undefined, barText: undefined }));
      }
      /* Under ten in the chosen span: a day of 5 runs shows them. */
      await p.fill("[data-span-from]", TODAY);
      await p.fill("[data-span-to]", TODAY);
      await p.click(".totals__show");
      await p.waitForFunction(() => document.querySelector("[data-totals-status]").textContent === "November 22, 2026.", null, { timeout: 5000 }).catch(() => {});
      {
        const g = await read();
        const cells = await p.evaluate(() => [...document.querySelectorAll("[data-cell]")].map((e) => e.textContent));
        chk(cells.join("|") === "5|0|0|500|550|5 min" && g.barText.join() === "November 22: 5 runs." && !cells.includes("Too few"), `${w}px: a span of 5 runs shows its true figures and its bar`, cells.join(" | "));
      }
      /* The wrong way round: said, with focus on From, and nothing asked. */
      const before = asked.length;
      await p.fill("[data-span-from]", agoDay(2));
      await p.fill("[data-span-to]", agoDay(4));
      await p.click(".totals__show");
      await p.waitForTimeout(300);
      {
        const e = await p.evaluate(() => ({ status: document.querySelector("[data-totals-status]").textContent, focus: document.activeElement && document.activeElement.name, invalid: document.querySelector("[data-span-from]").getAttribute("aria-invalid") }));
        chk(asked.length === before && e.status === "The From date must come before the To date, or be the same day." && e.focus === "from" && e.invalid === "true", `${w}px: dates the wrong way round say what to do, and ask nothing`, JSON.stringify(e));
      }
      const shift = await p.evaluate(() => window.__ls);
      chk(shift < 0.01, `${w}px: no layout shift as the numbers come`, shift.toFixed(4));
      await ctx.close();
    }
  }
  if (ACCOUNTS) {
    /* H. The three share lists (Kinds of practice, Word lists, Keyboard
       layouts) with the longest names the page has: each row is as tall
       as its name needs (December 9, 2026: rows of a fixed height let a
       name that wrapped run into the row below, and the percent was cut
       off at the edge). No two names may overlap, and no name, bar or
       percent may leave its row, its list or the page, at 390, 925 and
       1440 px, in both themes. */
    console.log("\n## H. The share lists keep every name apart");
    const html = await (await fetch(`${B}/totals/`)).text();
    const names = JSON.parse((html.match(/id="?totals-names"?>(.*?)<\/script>/s) || [])[1] || "{}");
    const longest = (o, n) => Object.entries(o || {}).sort((a, b) => b[1].length - a[1].length).slice(0, n).map(([id]) => id);
    const heavy = (ids) => ids.map((id, i) => ({ id, share: i === ids.length - 1 ? 0.004 : (0.9 - i * 0.12) / 1 }));
    const long = { modes: heavy(["book", "time", "tape", "custom", "adaptive", "poem", "quote"]), langs: heavy(longest(names.lists, 7)), layouts: heavy(longest(names.layouts, 7)) };
    chk(long.langs.length === 7 && long.layouts.length === 7, "H: the build names word lists and layouts for the check", `${long.langs.length} ${long.layouts.length}`);
    for (const w of [390, 925, 1440]) {
      for (const theme of ["light", "dark"]) {
        const { ctx, p } = await page({ viewport: { width: w, height: 900 }, colorScheme: theme });
        await ctx.route(/\/totals(\?[^/]*)?$/, (route) => {
          const t = answerFor(new URL(route.request().url()).search.slice(1));
          return route.fulfill({ status: 200, contentType: "application/json", headers: { "Access-Control-Allow-Origin": "*" }, body: JSON.stringify({ ...t, ...long }) });
        });
        await p.goto(`${B}/totals/`, { waitUntil: "load" });
        await p.waitForFunction(() => /^Counting since/.test(document.querySelector("[data-totals-status]").textContent), null, { timeout: 8000 }).catch(() => {});
        await p.waitForTimeout(400);
        const r = await p.evaluate(() => {
          const box = (e) => { const b = e.getBoundingClientRect(); return { l: b.left, r: b.right, t: b.top, b: b.bottom }; };
          const hit = (a, b) => a.l < b.r - 0.5 && b.l < a.r - 0.5 && a.t < b.b - 0.5 && b.t < a.b - 0.5;
          const bad = [];
          const names = [];
          let rows = 0;
          for (const ul of document.querySelectorAll("[data-shares]")) {
            const list = box(ul);
            for (const li of ul.querySelectorAll(".totals__share")) {
              rows++;
              const row = box(li);
              const parts = [...li.children].map((e) => ({ e, text: e.textContent.trim(), b: box(e), range: (() => { const g = document.createRange(); g.selectNodeContents(e); return box(g); })() }));
              /* Text and bars sit inside their row, the list and the page. */
              for (const x of parts) {
                /* A bar has no text: its own box is what is measured. */
                const mine = x.text ? x.range : x.b;
                const inside = (o) => mine.l >= o.l - 0.5 && mine.r <= o.r + 0.5 && x.b.t >= o.t - 0.5 && x.b.b <= o.b + 0.5;
                if (!inside(row) || !inside(list) || x.b.r > innerWidth + 0.5 || x.b.l < -0.5 || x.e.scrollWidth > x.e.clientWidth + 1) bad.push(`spills: ${x.text || x.e.className}`);
              }
              /* The percent is on its name's line, and the bar is under them both. */
              const [nm, bar, pc] = parts;
              if (hit(nm.b, bar.b) || hit(nm.b, pc.b) || hit(bar.b, pc.b)) bad.push(`parts overlap: ${nm.text}`);
              if (Math.abs(pc.range.t - nm.range.t) > 1) bad.push(`percent off its name's line: ${nm.text}`);
              if (bar.b.t < Math.max(nm.b.b, pc.b.b) - 0.5 || Math.abs(bar.b.l - nm.b.l) > 1) bad.push(`bar not under its name: ${nm.text}`);
              names.push({ text: nm.text, b: row, n: nm.range });
            }
          }
          /* No two names, and no two rows, overlap. */
          for (let i = 0; i < names.length; i++) for (let j = i + 1; j < names.length; j++) {
            if (hit(names[i].n, names[j].n)) bad.push(`names overlap: ${names[i].text} / ${names[j].text}`);
            if (hit(names[i].b, names[j].b)) bad.push(`rows overlap: ${names[i].text} / ${names[j].text}`);
          }
          return { rows, bad, wide: document.documentElement.scrollWidth > innerWidth + 1 };
        });
        chk(r.rows === 21 && !r.bad.length && !r.wide, `${w}px ${theme}: 21 share rows, no name, bar or percent overlaps or leaves its row, and no sideways scroll`, JSON.stringify(r));
        await ctx.close();
      }
    }
  }
  chk(!errors.length, "no page errors", errors.join(" | "));
  await browser.close();
} else {
  console.log("\n(BASE_URL not set: the browser checks E and F are skipped)");
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
