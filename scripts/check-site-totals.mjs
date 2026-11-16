#!/usr/bin/env node
/* check-site-totals: the site totals (engine/site-totals.js, the Worker's
   src/totals, src/totals.njk; release 19).

   Node:
     A. The record carries no id, cookie, address or typed text: only how
        the run ended, its kind, list, layout, counts and rounded bands.
     B. The service takes only records the site sends, within a person's
        speed and a run's length.
     C. No figure from fewer than ten runs is shown; the shares and the
        spread leave today out.
     D. Nothing is sent when Count my visits is off, or under Do Not Track
        or Global Privacy Control, or without the service's address.
   Browser (BASE_URL; the service is answered by the gate itself):
     E. A finished run, an ended one and a restart each send one record,
        without credentials; with Count my visits off, or Global Privacy
        Control on, none. A build without accounts sends none and has no
        /totals/ page.
     F. /totals/ (accounts on) shows the service's numbers, "Too few" in
        place of a hidden one, with no layout shift and no sideways
        scroll at 390 and 1280 px. The page is figures and their names:
        no paragraph of explanation, which is in the guide behind the
        information button. The period's control shows one figure a
        row.

   Usage: node scripts/check-site-totals.mjs
          BASE_URL=http://127.0.0.1:8765 [GT_ACCOUNTS=1] node scripts/check-site-totals.mjs */

import { makeRecord, recordRows, summarize, mayCount, sendRecord, MIN_SHOWN } from "../src/assets/js/engine/site-totals.js";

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

console.log("\n## B. What the service takes");
chk(Array.isArray(recordRows(rec)) && recordRows(rec).length === 9, "a record of the site's is taken: nine counters");
chk(recordRows({ ...rec, t: "typed" }) === null, "an extra field is refused");
chk(recordRows({ ...rec, c: 5000, s: 60 }) === null, "a speed no person types is refused");
chk(recordRows({ ...rec, s: 9000 }) === null, "a run over two hours is refused");
chk(recordRows({ ...rec, w: "65" }) === null && recordRows({ ...rec, a: "93" }) === null, "a band that is not a band is refused");
chk(recordRows({ o: "restart", m: "time" }) === null, "a restart with more in it is refused");
chk(recordRows("text") === null && recordRows(null) === null, "anything else is refused");

console.log("\n## C. No small numbers, shares a day behind");
{
  const today = "2026-11-13", yday = "2026-11-12";
  const rows = [
    { day: yday, k: "run:done", n: 40 }, { day: yday, k: "chars", n: 9000 }, { day: yday, k: "secs", n: 1800 }, { day: yday, k: "keys", n: 9500 },
    { day: yday, k: "mode:time", n: 31 }, { day: yday, k: "mode:quote", n: 9 }, { day: yday, k: "run:restart", n: 4 },
    { day: yday, k: "wpm:60", n: 25 }, { day: yday, k: "wpm:70", n: 15 },
    { day: today, k: "run:done", n: 7 }, { day: today, k: "chars", n: 700 }, { day: today, k: "mode:lesson", n: 7 }, { day: today, k: "wpm:150", n: 7 },
  ];
  const t = summarize(rows, today);
  chk(t.today.done === null && t.today.chars === null, "today's 7 runs show nothing", JSON.stringify(t.today));
  chk(t.all.done === 47 && t.all.chars === 9700, "all time adds every day", JSON.stringify(t.all));
  chk(t.all.restarts === null, "4 restarts are too few to show");
  chk(JSON.stringify(t.modes.map((m) => m.id)) === '["time"]' && Math.abs(t.modes[0].share - 31 / 40) < 1e-9, "a mode of 9 runs is left out; the shares leave today out", JSON.stringify(t.modes));
  chk(!t.wpm.some((x) => x.band === "150"), "today's runs are not in the spread of speed");
  chk(t.perDay.length === 30 && t.perDay[29].day === yday && t.perDay[29].runs === 40 && t.perDay[0].runs === null, "the 30 days before today, a quiet day empty", JSON.stringify(t.perDay.slice(-2)));
  const all = [];
  for (const b of Object.values(t)) if (b && typeof b === "object" && !Array.isArray(b)) for (const v of Object.values(b)) if (typeof v === "number" && v > 0 && v < MIN_SHOWN) all.push(v);
  chk(!all.length, "no count under ten anywhere in the answer", all.join(" "));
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
      chk(r.o === "done" && r.m === "words" && Object.keys(r).filter((k) => k !== "p").length === 9 && (r.p === undefined || r.p === 1) && !sent[0].body.includes(t.split(" ")[0] + " "), "it is the run's record, with none of its words", sent[0] && sent[0].body);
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
      chk(sent.some((s) => s.body === '{"o":"restart"}'), "a restart sends {o: restart} and nothing more", sent.map((s) => s.body).join(" | "));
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

    console.log("\n## F. The totals page");
    const FIXTURE = summarize([
      { day: "2026-11-01", k: "run:done", n: 120 }, { day: "2026-11-01", k: "run:early", n: 12 }, { day: "2026-11-01", k: "chars", n: 41000 },
      { day: "2026-11-01", k: "keys", n: 43000 }, { day: "2026-11-01", k: "secs", n: 8000 }, { day: "2026-11-01", k: "mode:time", n: 100 },
      { day: "2026-11-01", k: "mode:quote", n: 32 }, { day: "2026-11-01", k: "lang:en-1k", n: 132 }, { day: "2026-11-01", k: "layout:qwerty", n: 132 },
      { day: "2026-11-01", k: "wpm:40", n: 60 }, { day: "2026-11-01", k: "wpm:60", n: 72 }, { day: "2026-11-01", k: "acc:97", n: 132 },
    ], "2026-11-13");
    for (const w of [390, 1280]) {
      const { ctx, p } = await page({ viewport: { width: w, height: 900 } }, () => {
        window.__ls = 0;
        try { new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__ls += e.value; }).observe({ type: "layout-shift", buffered: true }); } catch {}
      });
      await ctx.route(/\/totals$/, (route) => route.fulfill({ status: 200, contentType: "application/json", headers: { "Access-Control-Allow-Origin": "*" }, body: JSON.stringify(FIXTURE) }));
      await p.goto(`${B}/totals/`, { waitUntil: "load" });
      await p.waitForFunction(() => /^Counting since/.test(document.querySelector("[data-totals-status]").textContent), null, { timeout: 8000 }).catch(() => {});
      await p.waitForTimeout(600);
      const got = await p.evaluate(() => ({
        allDone: document.querySelector('[data-cell="all:done"]').textContent,
        todayDone: document.querySelector('[data-cell="today:done"]').textContent,
        time: document.querySelector('[data-cell="all:secs"]').textContent,
        modes: [...document.querySelectorAll('[data-shares="modes"] li')].map((r) => r.textContent.trim()),
        langs: [...document.querySelectorAll('[data-shares="langs"] li')].map((r) => r.textContent.trim()),
        seen: [...document.querySelectorAll('[data-cell$=":done"]')].filter((e) => e.getBoundingClientRect().width > 0).map((e) => e.dataset.cell),
        paragraphs: [...document.querySelectorAll("[data-totals] p")].filter((e) => !e.matches("[data-totals-status], [aria-hidden]") && e.textContent.trim()).length,
        info: (document.querySelector("[data-totals] .info-btn") || {}).href || "",
        status: document.querySelector("[data-totals-status]").textContent,
        speed: [...document.querySelectorAll('[data-hist="wpm"] [data-band-text]')].map((e) => e.textContent),
        shift: window.__ls,
        wide: document.documentElement.scrollWidth > innerWidth + 1,
      }));
      chk(got.allDone === "120" && got.time === "2 h 13 min", `${w}px: all time shows the service's numbers`, `${got.allDone} | ${got.time}`);
      chk(got.todayDone === "Too few", `${w}px: a hidden figure says so`, got.todayDone);
      chk(got.seen.join() === "all:done", `${w}px: each row shows one period's figure, all time first`, got.seen.join());
      await p.click('[data-range-pick="today"]');
      const picked = await p.evaluate(() => [...document.querySelectorAll('[data-cell$=":done"]')].filter((e) => e.getBoundingClientRect().width > 0).map((e) => e.dataset.cell).join());
      chk(picked === "today:done", `${w}px: the period's control changes which figure shows`, picked);
      chk(got.paragraphs === 0 && /\/guide\/#site-totals$/.test(got.info), `${w}px: no paragraph of explanation; the information button leads to the guide`, `${got.paragraphs} ${got.info}`);
      chk(got.modes.length === 2 && /^Timed tests/.test(got.modes[0]) && /76%$/.test(got.modes[0]), `${w}px: the kinds of practice by name and share`, got.modes.join(" | "));
      chk(/^English 1k/.test(got.langs[0] || ""), `${w}px: word lists by their names`, got.langs.join(" | "));
      chk(got.speed.length === 16 && got.speed[4] === "40 to 49 wpm: 45%." && got.speed[0] === "0 to 9 wpm: too few to show.", `${w}px: the speed chart has a bar a band, each said in words`, got.speed.slice(3, 7).join(" | "));
      chk(got.status === "Counting since November 1, 2026.", `${w}px: the first day counted`, got.status);
      chk(got.shift < 0.01, `${w}px: no layout shift as the numbers come`, got.shift.toFixed(4));
      chk(!got.wide, `${w}px: no sideways scroll`);
      await ctx.close();
    }
  }
  chk(!errors.length, "no page errors", errors.join(" | "));
  await browser.close();
} else {
  console.log("\n(BASE_URL not set: the browser checks E and F are skipped)");
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
