#!/usr/bin/env node
/* check-ticker: release 72, a quiet ticker (plans/social.md, section 6;
   plans/boards.md, "Release 72, a quiet ticker"; engine/ticker.js, the
   Worker's src/totals/routes.ts, src/totals.njk, pages/totals-boot.js).
   The account service's side is also tested in
   workers/api/test/ticker.test.ts.

   Node:
     A. Events carry nothing that points to a person: a book's slug or
        nothing, never a handle, a time, a number or one of your texts.
     B. What anyone sees: events 5 to 15 minutes old, newest first, at
        most five, with no time, however few runs the day has had (the
        owner, 22 November 2026, ended 72.5 A's floor of 10).
     C. The only three sentences, "a few minutes ago" and never "just"
        (72.2 A); a book named only from the site's own list (72.4 A).
     D. A stage is passed by the run that passes its last lesson still
        to pass, and by no other.
     E. Sending and asking: without credentials or referrer, nothing
        with Count my visits off or without a service, and nothing taken
        from a failed answer.
     F. The rules in the code: the line is on the site totals page under
        the title (72.1 A), hidden until it has something to say, so the
        calm gate, which has no service, measures the page as before; set
        once with no timer that changes it and no switch (72.3 A); no
        animation or transition, so reduced motion has nothing to stop;
        the Worker's routes, the personal best taken from the record, and
        the migration.
   Browser (BASE_URL; the service is answered by the gate itself, in
   whichever build was made, read from the page's gt-api tag):
     G. Accounts off: no /totals/ page, and a book read to its end sends
        nothing.
     H. Accounts on: the line names a site book in italics, says a
        personal best or a stage, passes over a slug it does not know,
        is hidden with nothing to say or no answer, is asked once
        without a cookie and does not change; with reduced motion it has
        no animation or transition; a book read to its end sends its slug
        alone, and nothing with Count my visits off.

   Usage: node scripts/check-ticker.mjs
          BASE_URL=http://127.0.0.1:8765 node scripts/check-ticker.mjs */

import { readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import {
  KINDS, LATE_MIN, SHOWN_MIN, KEEP_MIN, MAX_GIVEN, makeEvent, eventRow, tickerAnswer, tickerLine, lineText,
  stageJustPassed, sendEvent, tickerEvents,
} from "../src/assets/js/engine/ticker.js";
import { STAGES } from "../src/assets/js/engine/course.js";
import { pageSource } from "./lib/page-source.mjs";

const ROOT = join(fileURLToPath(new URL(".", import.meta.url)), "..");
const read = (p) => readFileSync(join(ROOT, p), "utf8");
const B = (process.env.BASE_URL || "").replace(/\/$/, "");
let pass = 0, fail = 0;
const chk = (ok, n, x = "") => {
  console.log(`  ${ok ? "PASS" : "FAIL"}  ${n}${ok || !x ? "" : "  -- " + String(x).slice(0, 400)}`);
  ok ? pass++ : fail++;
};
const LINES = [
  /^Someone finished .+ a few minutes ago\.$/,
  /^Someone set a personal best a few minutes ago\.$/,
  /^Someone passed a lesson stage a few minutes ago\.$/,
];

console.log("\n## A. Events carry nothing that points to a person");
{
  chk(JSON.stringify(KINDS) === '["book","pb","stage"]', "three kinds: a book finished, a personal best, a lesson stage passed");
  chk(JSON.stringify(makeEvent("book", "moby-dick")) === '{"e":"book","b":"moby-dick"}', "a book is its slug and nothing else", JSON.stringify(makeEvent("book", "moby-dick")));
  chk(JSON.stringify(makeEvent("stage", 7)) === '{"e":"stage"}', "a stage says which stage not");
  chk(makeEvent("pb") === null, "a personal best is not sent this way: the run's record already says it");
  chk(makeEvent("book", "custom:c_ab12") === null && makeEvent("book", "My Novel") === null && makeEvent("book", "") === null && makeEvent("book", null) === null, "one of your own texts, or anything not a site slug, is never sent");
  chk(makeEvent("race", "x") === null, "no other kind");
  chk(JSON.stringify(eventRow({ e: "book", b: "walden" })) === '{"kind":"book","book":"walden"}' && JSON.stringify(eventRow({ e: "stage" })) === '{"kind":"stage","book":""}', "the service takes a book's slug, or a stage, and nothing more");
  const refused = [
    { e: "book", b: "walden", handle: "quiet-otter" }, { e: "book", b: "walden", at: 1 }, { e: "stage", n: 3 }, { e: "stage", place: "Oslo" },
    { e: "pb" }, { e: "book" }, { e: "book", b: "custom:c_1" }, { e: "book", b: "a".repeat(81) }, [{ e: "stage" }], "stage", null,
  ].filter((r) => eventRow(r) !== null);
  chk(!refused.length, "an extra field, a handle, a time, a place, a stage number, a personal best, or a text of one's own is refused", JSON.stringify(refused));
}

console.log("\n## B. What anyone sees");
{
  chk(LATE_MIN === 6 && SHOWN_MIN === 15 && KEEP_MIN === 16 && MAX_GIVEN === 5, "shown from more than five minutes to a quarter of an hour; kept 16 minutes; five at most");
  const now = 1000;
  const rows = [
    { m: now - 1, kind: "pb", book: "" }, { m: now - 5, kind: "stage", book: "" }, { m: now - 6, kind: "book", book: "walden" },
    { m: now - 9, kind: "pb", book: "" }, { m: now - 15, kind: "stage", book: "" }, { m: now - 16, kind: "book", book: "emma" },
    { m: now - 7, kind: "race", book: "" }, { m: now - 8, kind: "book", book: "Not A Slug" },
  ];
  const a = tickerAnswer(rows, now);
  chk(JSON.stringify(a) === '{"events":[{"kind":"book","book":"walden"},{"kind":"pb"},{"kind":"stage"}]}', "only events 6 to 15 minute-steps old, newest first, of the three kinds", JSON.stringify(a));
  chk(!/"m"|"at"|"time"|"day"|"minute"/.test(JSON.stringify(a)), "the answer carries no time");
  chk(JSON.stringify(tickerAnswer([rows[2]], now)) === '{"events":[{"kind":"book","book":"walden"}]}' && JSON.stringify(tickerAnswer(rows.slice(2, 4), now)) === '{"events":[{"kind":"book","book":"walden"},{"kind":"pb"}]}', "one event shows on its own, and two show both, however quiet the day");
  chk(tickerAnswer.length === 2, "the answer reads no count of the day's runs");
  const many = Array.from({ length: 12 }, (_, i) => ({ m: now - 6 - (i % 10), kind: KINDS[i % 3], book: "walden" }));
  chk(tickerAnswer(many, now).events.length === MAX_GIVEN, "at most five");
}

console.log("\n## C. The only three sentences");
{
  const names = new Map([["moby-dick", "Moby-Dick"]]);
  const book = tickerLine([{ kind: "book", book: "moby-dick" }], names);
  chk(lineText(book) === "Someone finished Moby-Dick a few minutes ago." && book.filter((p) => p[1]).map((p) => p[0]).join() === "Moby-Dick", "a book: \"Someone finished Moby-Dick a few minutes ago.\", the title in italics (72.2 A, 72.4 A)", JSON.stringify(book));
  chk(lineText(tickerLine([{ kind: "pb" }], names)) === "Someone set a personal best a few minutes ago.", "a personal best");
  chk(lineText(tickerLine([{ kind: "stage" }], names)) === "Someone passed a lesson stage a few minutes ago.", "a lesson stage");
  chk(lineText(tickerLine([{ kind: "book", book: "my-own-novel" }, { kind: "stage" }], names)) === "Someone passed a lesson stage a few minutes ago.", "a book the site's list does not name is passed over");
  chk(tickerLine([{ kind: "book", book: "my-own-novel" }], names) === null && tickerLine([], names) === null && tickerLine(null, names) === null && tickerLine([{ kind: "race" }], names) === null, "nothing to say: no line");
  const all = [tickerLine([{ kind: "book", book: "moby-dick" }], names), tickerLine([{ kind: "pb" }]), tickerLine([{ kind: "stage" }])].map(lineText);
  chk(all.every((l) => LINES.some((re) => re.test(l)) && !/\bjust\b/i.test(l)), "every line is one of the three, and none says \"just\"", all.join(" | "));
}

console.log("\n## D. A stage passed");
{
  const home = STAGES[0];
  const ids = [];
  for (const [lo, hi] of home.ranges) for (let i = lo; i <= hi; i++) ids.push(i);
  const bests = (list) => Object.fromEntries(list.map((i) => [String(i), { wpm: 30 }]));
  const last = ids[ids.length - 1];
  chk(stageJustPassed(last, bests(ids.slice(0, -1))) === true, `the last lesson of ${home.label} still to pass passes the stage`);
  chk(stageJustPassed(ids[0], bests(ids.slice(1))) === true, "whichever lesson is last to be passed");
  chk(stageJustPassed(last, bests(ids.slice(0, -2))) === false, "a stage with another lesson still to pass is not passed");
  chk(stageJustPassed(last, bests(ids)) === false, "passing a lesson passed before says nothing again");
  chk(stageJustPassed("custom:c_ab", bests(ids)) === false && stageJustPassed(99999, {}) === false && stageJustPassed(null, {}) === false, "a lesson of one's own text, or no lesson, is in no stage");
  const split = STAGES.find((s) => s.ranges.length > 1);
  const sids = [];
  for (const [lo, hi] of split.ranges) for (let i = lo; i <= hi; i++) sids.push(i);
  chk(stageJustPassed(sids[0], bests(sids.slice(1))) === true && stageJustPassed(sids[0], bests(sids.slice(2))) === false, `a stage in more than one range (${split.label}) needs every lesson of each`);
}

console.log("\n## E. Sending and asking");
{
  const fake = (answer, o = {}) => {
    const sent = [];
    const store = new Map(o.count === "0" ? [["tt:count-visits", "0"]] : []);
    return {
      sent,
      localStorage: { getItem: (k) => (store.has(k) ? store.get(k) : null) },
      navigator: o.gpc ? { globalPrivacyControl: true } : {},
      document: { querySelector: () => (o.noApi ? null : { getAttribute: () => "https://api.example" }) },
      fetch: (url, init) => {
        sent.push({ url, init });
        if (answer === "fail") return Promise.reject(new Error("offline"));
        return Promise.resolve({ ok: answer !== 500, json: () => Promise.resolve(answer) });
      },
    };
  };
  const w = fake({ ok: true });
  chk(sendEvent({ e: "book", b: "walden" }, { win: w }) === true && w.sent.length === 1, "a book read to its end is sent");
  const s = w.sent[0] || { init: {} };
  chk(s.url === "https://api.example/totals/event" && s.init.method === "POST" && s.init.credentials === "omit" && s.init.referrerPolicy === "no-referrer" && s.init.body === '{"e":"book","b":"walden"}', "to the service, without credentials or referrer, the slug alone", JSON.stringify(s));
  for (const [name, win] of [["Count my visits off", fake({}, { count: "0" })], ["Global Privacy Control", fake({}, { gpc: true })], ["no service (accounts off)", fake({}, { noApi: true })]]) {
    chk(sendEvent({ e: "stage" }, { win }) === false && win.sent.length === 0, `${name}: nothing is sent`);
  }
  const bad = fake({});
  chk(sendEvent({ e: "book", b: "walden", handle: "x" }, { win: bad }) === false && sendEvent(null, { win: bad }) === false && bad.sent.length === 0, "an event the service would refuse is not sent");
  const g = fake({ events: [{ kind: "pb" }] });
  const ev = await tickerEvents({ win: g });
  chk(JSON.stringify(ev) === '[{"kind":"pb"}]' && g.sent[0].url === "https://api.example/totals/ticker" && g.sent[0].init.credentials === "omit" && g.sent[0].init.referrerPolicy === "no-referrer", "asked without credentials or referrer", JSON.stringify(g.sent[0]));
  chk((await tickerEvents({ win: fake("fail") })).length === 0 && (await tickerEvents({ win: fake(500) })).length === 0 && (await tickerEvents({ win: fake({ nope: 1 }) })).length === 0, "no answer, an error or another shape: nothing to say");
  const off = fake({ events: [{ kind: "pb" }] }, { noApi: true });
  chk((await tickerEvents({ win: off })).length === 0 && off.sent.length === 0, "a build without accounts asks nothing");
}

console.log("\n## F. The rules in the code");
{
  const page = read("src/totals.njk");
  const at = (s) => page.indexOf(s);
  chk(/<p class="totals__ticker" data-ticker hidden><\/p>/.test(page), "the line is in the markup, empty and hidden until it has something to say, so calm measures the page as before");
  /* The page is Strength in Numbers since the Apple way (22 November
     2026); its period is the Apple segmented control (ap-seg). */
  chk(at('class="page-title__heading">') >= 0 && at("data-totals-status") >= 0 && at("totals__range") >= 0 && at('class="page-title__heading">') < at("data-ticker hidden") && at("data-totals-status") < at("data-ticker hidden") && at("data-ticker hidden") < at("totals__range"), "under the title and its status, above the period (72.1 A)");
  const css = read("src/assets/css/partials/pages/totals.css");
  const rule = (css.match(/\.totals__ticker\{[^}]*\}/) || [""])[0];
  chk(/animation:none/.test(rule) && /transition:none/.test(rule) && !/@keyframes[^{]*ticker/i.test(css), "no animation and no transition: the line never moves, with reduced motion or without", rule);
  const boot = read("src/assets/js/pages/totals-boot.js");
  chk((boot.match(/= tickerSoon\(\)/g) || []).length === 1 && (boot.match(/showTicker\(/g) || []).length === 2 && !/setInterval/.test(boot), "asked once and set once, with no timer that changes it (72.3 A)");
  chk(/m\.tickerLine\(events, titles\)/.test(boot) && /bookNames\(\)/.test(boot), "a book is named from the site's own list");
  const settings = pageSource("src/settings.njk");
  chk(!/quiet ticker|totals\/ticker|engine\/ticker|Someone (finished|set|passed)/i.test(settings), "no switch in Settings (72.3 A); the Ticker under While you type is another thing");
  const main = read("src/assets/js/main.js");
  chk(/window\.addEventListener\("gt:book-finished"[\s\S]{0,200}m\.sendEvent\(m\.makeEvent\("book", id\)\)/.test(main), "a book read to its end is sent, in a build with accounts (main.js)");
  const prac = read("src/assets/js/pages/practice-boot.js");
  const stageAt = prac.indexOf('sendEvent(makeEvent("stage"))');
  chk(stageAt > 0 && /if \(passed && !best && state\.lessonId != null && !result\.suspect && !result\._notSaved && stageJustPassed\(state\.lessonId, lessonBestsOf\(\)\)\)/.test(prac) && stageAt < prac.indexOf("setLessonBest(lessonKey"), "a stage is sent from the course's own lessons, judged before the run's best is written");
  const idx = read("workers/api/src/index.ts");
  chk(/pathname === "\/totals\/event"\) return totals\.tickerEvent/.test(idx) && /pathname === "\/totals\/ticker"\) return totals\.ticker/.test(idx), "the Worker's two routes");
  const routes = read("workers/api/src/totals/routes.ts");
  chk(/if \(rows\.some\(\(\[k\]\) => k === "pb"\)\) writes\.push\(\.\.\.tickerWrites\(env, "pb", ""\)\);/.test(routes), "a personal best comes from the run's record, with nothing more sent");
  chk(/keptAnswer\(request, env, "ticker", 60,/.test(routes) && /eventRow\(rec\)/.test(routes) && /tickerAnswer/.test(routes), "the service checks with the same rules, and answers the same to everyone");
  const mig = read("workers/api/migrations/0044_ticker.sql");
  chk(/CREATE TABLE IF NOT EXISTS ticker \(\s*m\s+INTEGER NOT NULL,\s*kind TEXT NOT NULL,\s*book TEXT NOT NULL DEFAULT '',\s*PRIMARY KEY \(m, kind\)\s*\) WITHOUT ROWID;/.test(mig), "migration 0044: a minute, a kind and a book, one row a minute and kind");
}

if (B) {
  const { chromium } = await import("./lib/gate-browser.mjs");
  const browser = await chromium.launch();
  const errors = [];
  const CORS = { "Access-Control-Allow-Origin": "*" };
  const FIXTURE = {
    today: { done: 40, early: null, restarts: null, chars: 9000, keys: 9500, secs: 1800 },
    week: { done: 40, early: null, restarts: null, chars: 9000, keys: 9500, secs: 1800 },
    year: { done: 40, early: null, restarts: null, chars: 9000, keys: 9500, secs: 1800 },
    all: { done: 40, early: null, restarts: null, chars: 9000, keys: 9500, secs: 1800 },
    perDay: [], modes: [], langs: [], layouts: [], wpm: [], acc: [], since: "2026-11-13",
  };
  async function open(answer, o = {}) {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block", reducedMotion: o.reduce ? "reduce" : "no-preference" });
    if (o.init) await ctx.addInitScript(o.init);
    const asked = [], sent = [];
    await ctx.route(/\/totals(\?[^/]*)?$/, (route) => route.fulfill({ status: 200, contentType: "application/json", headers: CORS, body: JSON.stringify(FIXTURE) }));
    await ctx.route(/\/totals\/profiles$/, (route) => route.fulfill({ status: 404, contentType: "application/json", headers: CORS, body: '{"error":"not_found"}' }));
    await ctx.route(/\/totals\/ticker$/, async (route) => {
      asked.push({ cookie: (await route.request().allHeaders()).cookie || "" });
      if (answer === "fail") return route.abort();
      await route.fulfill({ status: 200, contentType: "application/json", headers: CORS, body: JSON.stringify(answer) });
    });
    await ctx.route(/\/totals\/event$/, async (route) => {
      sent.push({ body: route.request().postData(), cookie: (await route.request().allHeaders()).cookie || "" });
      await route.fulfill({ status: 200, contentType: "application/json", headers: CORS, body: '{"ok":true}' });
    });
    const p = await ctx.newPage();
    p.on("pageerror", (e) => errors.push(String(e).slice(0, 160)));
    return { ctx, p, asked, sent };
  }
  const line = (p) => p.evaluate(() => {
    const el = document.querySelector("[data-ticker]");
    if (!el) return null;
    const cs = getComputedStyle(el);
    return { hidden: el.hidden, shown: el.getClientRects().length > 0, text: el.textContent, italic: [...el.querySelectorAll("i")].map((i) => i.textContent), anim: cs.animationName, trans: cs.transitionDuration, numbers: (document.querySelector('[data-cell="done"]') || {}).textContent };
  });

  const probe = await browser.newPage();
  await probe.goto(`${B}/practice/`, { waitUntil: "load" });
  const accounts = await probe.evaluate(() => !!document.querySelector('meta[name="gt-api"]'));
  await probe.close();
  console.log(`\n  (a build with accounts ${accounts ? "on" : "off"})`);

  /* A book read to its end, as engine/reading.js announces it. */
  const finishBook = async (p, slug) => {
    await p.goto(`${B}/practice/`, { waitUntil: "load" });
    await p.waitForTimeout(500);
    await p.evaluate((id) => window.dispatchEvent(new CustomEvent("gt:book-finished", { detail: { id } })), slug);
    await p.waitForTimeout(1200);
  };

  if (!accounts) {
    console.log("\n## G. Accounts off");
    const { ctx, p, asked, sent } = await open({ events: [{ kind: "pb" }] });
    const r = await p.request.get(`${B}/totals/`).catch(() => null);
    chk(r && r.status() === 404, "there is no /totals/ page, so no line", r && String(r.status()));
    await finishBook(p, "moby-dick");
    chk(sent.length === 0 && asked.length === 0, "a book read to its end sends nothing, and nothing is asked", JSON.stringify([sent, asked.length]));
    await ctx.close();
  } else {
    console.log("\n## H. Accounts on");
    let book = ["moby-dick", "Moby-Dick"];
    try {
      const j = await (await fetch(`${B}/data/library-list.json`)).json();
      const b = (j.books || []).find((x) => x[0] === "moby-dick") || (j.books || [])[0];
      if (b) book = [b[0], b[1]];
    } catch {}
    {
      const { ctx, p, asked } = await open({ events: [{ kind: "book", book: book[0] }, { kind: "pb" }] });
      await p.goto(`${B}/totals/`, { waitUntil: "load" });
      await p.waitForFunction(() => { const el = document.querySelector("[data-ticker]"); return el && !el.hidden; }, null, { timeout: 8000 }).catch(() => {});
      const a = await line(p);
      chk(a && a.shown && a.text === `Someone finished ${book[1]} a few minutes ago.` && a.italic.join() === book[1], `the line names a book of the library in italics: "Someone finished ${book[1]} a few minutes ago."`, JSON.stringify(a));
      chk(a && a.numbers && a.numbers.trim() === "40", "the numbers come with it", JSON.stringify(a && a.numbers));
      const order = await p.evaluate(() => {
        const t = document.querySelector("[data-ticker]"), h = document.querySelector(".page-title__heading"), r = document.querySelector(".totals__range");
        return !!(t && h && r && h.getBoundingClientRect().bottom <= t.getBoundingClientRect().top && t.getBoundingClientRect().bottom <= r.getBoundingClientRect().top);
      });
      chk(order, "under the title, above the period (72.1 A)");
      await p.waitForTimeout(3000);
      const b = await line(p);
      chk(asked.length === 1 && !asked[0].cookie && b.text === a.text, "asked once, with no cookie, and the line does not change (72.3 A)", JSON.stringify([asked, b.text]));
      await ctx.close();
    }
    {
      const { ctx, p } = await open({ events: [{ kind: "book", book: "no-such-book-here" }, { kind: "stage" }] }, { reduce: true });
      await p.goto(`${B}/totals/`, { waitUntil: "load" });
      await p.waitForFunction(() => { const el = document.querySelector("[data-ticker]"); return el && !el.hidden; }, null, { timeout: 8000 }).catch(() => {});
      const a = await line(p);
      chk(a && a.text === "Someone passed a lesson stage a few minutes ago.", "a slug the site's list does not name is passed over for the next event", JSON.stringify(a));
      chk(a && a.anim === "none" && a.trans.split(", ").every((t) => parseFloat(t) <= 0.0001), "with reduced motion, the line has no animation and no transition", JSON.stringify(a && [a.anim, a.trans]));
      await ctx.close();
    }
    {
      const { ctx, p } = await open({ events: [{ kind: "pb" }] });
      await p.goto(`${B}/totals/`, { waitUntil: "load" });
      await p.waitForFunction(() => { const el = document.querySelector("[data-ticker]"); return el && !el.hidden; }, null, { timeout: 8000 }).catch(() => {});
      const a = await line(p);
      chk(a && a.text === "Someone set a personal best a few minutes ago." && !a.italic.length, "a personal best", JSON.stringify(a));
      await ctx.close();
    }
    for (const [name, answer] of [["nothing to say", { events: [] }], ["no answer", "fail"]]) {
      const { ctx, p } = await open(answer);
      await p.goto(`${B}/totals/`, { waitUntil: "load" });
      await p.waitForFunction(() => /Counting since/.test((document.querySelector("[data-totals-status]") || {}).textContent || ""), null, { timeout: 8000 }).catch(() => {});
      await p.waitForTimeout(500);
      const a = await line(p);
      chk(a && a.hidden && !a.shown && a.text === "" && a.numbers.trim() === "40", `${name}: no line, and the numbers as before`, JSON.stringify(a));
      await ctx.close();
    }
    {
      const { ctx, p, sent } = await open({ events: [] });
      await finishBook(p, book[0]);
      chk(sent.length === 1 && sent[0].body === JSON.stringify({ e: "book", b: book[0] }) && !sent[0].cookie, "a book read to its end sends its slug alone, with no cookie", JSON.stringify(sent));
      await finishBook(p, "custom:c_ab12");
      chk(sent.length === 1, "one of your own texts sends nothing", JSON.stringify(sent));
      await ctx.close();
    }
    {
      const { ctx, p, sent } = await open({ events: [] }, { init: () => { try { localStorage.setItem("tt:count-visits", "0"); } catch {} } });
      await finishBook(p, book[0]);
      chk(sent.length === 0, "Count my visits off: nothing is sent", JSON.stringify(sent));
      await ctx.close();
    }
  }
  chk(!errors.length, "no page errors", errors.join(" | "));
  await browser.close();
} else {
  console.log("\n(BASE_URL not set: the browser checks G and H are skipped)");
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
