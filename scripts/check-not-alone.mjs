#!/usr/bin/env node
/* check-not-alone: release 52, you are not alone (plans/social.md,
   section 6; plans/boards.md, "Release 52"; engine/site-totals.js, the
   Worker's src/totals, pages/practice-boot.js). The account service's
   side (the day's count, at its true size) is also tested in
   workers/api/test/totals.test.ts.

   Node:
     A. The record carries only the flag: p is 1 on a finished run that
        set a personal best, and nothing about the best goes with it.
     B. The service takes the flag only as 1, on a finished run, and adds
        it to the day's count of personal bests.
     C. The true count (the owner, 22 November 2026): the service gives
        the day's count at any size, and the line prints the count less
        the person's own flag, from 1 other up; with no one else, none.
     D. The card asks fresh, without credentials or referrer, takes a
        count of 1 or 2 as it is, and nothing from a failed answer or
        none.
     E. The rules in the code: the flag is the card's own New personal
        best; the card asks only after one.
   Browser (BASE_URL; the service is answered by the gate itself, in
   whichever build was made, read from the page's gt-api tag):
     F. Accounts off: a personal best sends nothing and the card has no
        line.
     G. Accounts on: a personal best sends p: 1 and the card says "41
        others set a personal best today." for a count of 42; a Repeat,
        which sets no best, asks nothing and shows nothing; a count of
        2 that holds the person's own says 1 other, and a count of 1
        that is only theirs says nothing; with Count my
        visits off, the flag is not sent and nothing is taken off; with
        no answer the card is as before.

   Usage: node scripts/check-not-alone.mjs
          BASE_URL=http://127.0.0.1:8765 node scripts/check-not-alone.mjs */

import { readFileSync } from "node:fs";
import { makeRecord, recordRows, pbCount, othersLine, pbToday } from "../src/assets/js/engine/site-totals.js";

const B = (process.env.BASE_URL || "").replace(/\/$/, "");
let pass = 0, fail = 0;
const chk = (ok, n, x = "") => {
  console.log(`  ${ok ? "PASS" : "FAIL"}  ${n}${ok || !x ? "" : "  -- " + String(x).slice(0, 400)}`);
  ok ? pass++ : fail++;
};
const LINE = /^([\d,]+) others set a personal best today\.$/;

const RUN = { outcome: "done", mode: "words", lang: "en-1k", layout: "qwerty", chars: 312, keys: 330, seconds: 61.4, wpm: 61.2, acc: 97.4 };

console.log("\n## A. The record carries only the flag");
{
  const rec = makeRecord({ ...RUN, pb: true });
  chk(rec.p === 1 && JSON.stringify(Object.keys(rec).sort()) === JSON.stringify(["a", "c", "k", "l", "m", "o", "p", "s", "w", "x"]), "a personal best adds p: 1 and nothing else", JSON.stringify(rec));
  chk(!("p" in makeRecord(RUN)) && !("p" in makeRecord({ ...RUN, pb: false })), "a run that set no best has no flag");
  chk(!("p" in makeRecord({ ...RUN, pb: "yes" })) && !("p" in makeRecord({ ...RUN, pb: 1 })), "only true sets it");
  const odd = makeRecord({ ...RUN, pb: { wpm: 199, prev: 150 } });
  chk(!("p" in odd) && !JSON.stringify(odd).includes("199"), "nothing about the best can ride with it", JSON.stringify(odd));
  chk(!("p" in makeRecord({ ...RUN, outcome: "early", pb: true })) && JSON.stringify(makeRecord({ outcome: "restart", pb: true })) === '{"o":"restart"}', "a run ended early, or a restart, has no flag");
}

console.log("\n## B. What the service takes");
{
  const rec = makeRecord({ ...RUN, pb: true });
  const rows = recordRows(rec);
  chk(Array.isArray(rows) && rows.length === 11 && JSON.stringify(rows[9]) === '["pb",1]' && rows[10][0] === "typed", "the flag adds one to the day's count of personal bests (and time typed, release 311, follows it)", JSON.stringify(rows));
  chk(recordRows(makeRecord(RUN)).every(([k]) => k !== "pb"), "a run with no flag adds nothing to it");
  chk(recordRows({ ...rec, p: 2 }) === null && recordRows({ ...rec, p: true }) === null && recordRows({ ...rec, p: "1" }) === null, "a flag that is not 1 is refused");
  chk(recordRows({ ...rec, o: "early" }) === null, "a flag on a run ended early is refused");
}

console.log("\n## C. The true count");
{
  chk([0, 1, 2, 9, 10, 523].every((n) => pbCount(n) === n), "the service gives every whole count, 0, 1 and 2 included");
  chk(pbCount("12") === null && pbCount(12.5) === null && pbCount(null) === null, "only a whole count");
  chk(othersLine(42, true) === "41 others set a personal best today.", "42 with your own: \"41 others set a personal best today.\" (52.1, 52.2)", othersLine(42, true));
  chk(othersLine(42, false) === "42 others set a personal best today.", "42 without your own (not sent): all 42 are others", othersLine(42, false));
  chk(othersLine(1, true) === null && othersLine(2, true) === "1 other typist set a personal best today." && othersLine(3, true) === "2 others set a personal best today." && othersLine(10, true) === "9 others set a personal best today.", "only your own prints nothing; 2 with your own prints 1 other; 3 prints 2; 10 prints 9");
  chk(othersLine(1, false) === "1 other typist set a personal best today." && othersLine(0, false) === null, "1 without your own: 1 other; none: no line");
  chk(othersLine(1234, true) === "1,233 others set a personal best today.", "a large count has its comma");
  chk(othersLine(null, false) === null && othersLine(undefined, true) === null && othersLine("x", true) === null, "no count, no line");
  /* Every count from 0 to 60, with and without your own: the line, when
     there is one, says the true number of others. */
  const wrong = [];
  for (let n = 0; n <= 60; n++) for (const own of [true, false]) {
    const l = othersLine(n, own);
    const others = n - (own ? 1 : 0);
    const m = l && (LINE.exec(l) || /^(1) other typist set a personal best today\.$/.exec(l));
    if (others < 1 ? l !== null : !m || Number(m[1].replace(/,/g, "")) !== others) wrong.push(`${n}/${own}`);
  }
  chk(!wrong.length, "from 0 to 60, every line says the true number of others", wrong.join(" "));
}

console.log("\n## D. The card asks fresh, and takes the true count");
{
  const fake = (answer, o = {}) => {
    const sent = [];
    return {
      sent,
      document: { querySelector: () => (o.noApi ? null : { getAttribute: () => "https://api.example" }) },
      fetch: (url, init) => {
        sent.push({ url, init });
        if (answer === "fail") return Promise.reject(new Error("offline"));
        return Promise.resolve({ ok: answer !== 500, json: () => Promise.resolve(answer) });
      },
    };
  };
  const w = fake({ day: "2026-11-16", pb: 42 });
  chk(await pbToday({ win: w }) === 42, "a count of 42 is taken");
  chk(w.sent[0].url === "https://api.example/totals/pb" && w.sent[0].init.cache === "no-store" && w.sent[0].init.credentials === "omit" && w.sent[0].init.referrerPolicy === "no-referrer", "asked fresh, without credentials or referrer", JSON.stringify(w.sent[0].init));
  chk(await pbToday({ win: fake({ day: "x", pb: 1 }) }) === 1 && await pbToday({ win: fake({ day: "x", pb: 2 }) }) === 2, "a count of 1, and of 2, is taken as it is");
  chk(await pbToday({ win: fake({ day: "x", pb: null }) }) === null, "no count, nothing");
  chk(await pbToday({ win: fake("fail") }) === null && await pbToday({ win: fake(500) }) === null, "no answer, or an error, gives nothing and no error");
  const off = fake({ pb: 42 }, { noApi: true });
  chk(await pbToday({ win: off }) === null && off.sent.length === 0, "a build without accounts asks nothing");
}

console.log("\n## E. The rules in the code");
{
  const boot = readFileSync(new URL("../src/assets/js/pages/practice-boot.js", import.meta.url), "utf8");
  chk(/const pb = !stopped && !!result\._meta\.newBest;/.test(boot) && /text: whole \? siteText\(\) : null, pb, book: siteBookRun\(\) \},/.test(boot), "the flag is the card's own New personal best, and the record is sent after the recorder decides it");
  chk(/result\._pbCounted = sent && pb;/.test(boot), "the card knows whether this run's flag was sent");
  chk(/function paintNotAlone\(r\) \{\s*if \(!document\.querySelector\('meta\[name="gt-api"\]'\) \|\| !r \|\| r\.failed \|\| r\._notSaved \|\| !\(r\._meta && r\._meta\.newBest\)\) return;/.test(boot), "the card asks only after a personal best, and only with accounts");
  chk(/othersLine\(total, !!r\._pbCounted\)/.test(boot) && /paintNotAlone\(r\);/.test(boot), "the line is othersLine's, on every card");
}

if (B) {
  const { chromium } = await import("./lib/gate-browser.mjs");
  const browser = await chromium.launch();
  const errors = [];
  async function page(answer, init = null) {
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, serviceWorkers: "block" });
    if (init) await ctx.addInitScript(init);
    const asked = [], sent = [];
    const state = { answer };
    await ctx.route(/\/totals\/pb$/, async (route) => {
      asked.push({ cookie: (await route.request().allHeaders()).cookie || "" });
      if (state.answer === "fail") return route.abort();
      await route.fulfill({ status: 200, contentType: "application/json", headers: { "Access-Control-Allow-Origin": "*" }, body: JSON.stringify(state.answer) });
    });
    await ctx.route(/\/totals\/run$/, async (route) => {
      sent.push(route.request().postData());
      await route.fulfill({ status: 200, contentType: "application/json", headers: { "Access-Control-Allow-Origin": "*" }, body: '{"ok":true}' });
    });
    const p = await ctx.newPage();
    p.on("pageerror", (e) => errors.push(String(e).slice(0, 160)));
    return { ctx, p, asked, sent, state };
  }
  /* A first test of ten words: a personal best, as the first test of a
     setup always is. */
  async function typeTest(p, url = "/practice/?mode=words&words=10") {
    if (url) {
      await p.goto(`${B}${url}`, { waitUntil: "load" });
      await p.waitForFunction(() => window.__tt && window.__tt.target, null, { timeout: 10000 });
    }
    const t = await p.evaluate(() => window.__tt.target);
    await p.click("#tt-text", { position: { x: 12, y: 12 } }).catch(() => {});
    await p.keyboard.type(Array.isArray(t) ? t.join(" ") : String(t), { delay: 90 });
    await p.waitForSelector("#tt-results:not([hidden]):not([data-guard])", { timeout: 15000 }).catch(() => {});
    await p.waitForTimeout(900);
  }
  const card = (p) => p.evaluate(() => ({
    best: !!document.querySelector("#tt-results .results__pr"),
    line: (document.getElementById("tt-not-alone") || {}).textContent || null,
  }));
  const records = (sent) => sent.map((s) => { try { return JSON.parse(s); } catch { return {}; } }).filter((r) => r.o === "done");

  const probe = await browser.newPage();
  await probe.goto(`${B}/practice/`, { waitUntil: "load" });
  const accounts = await probe.evaluate(() => !!document.querySelector('meta[name="gt-api"]'));
  await probe.close();
  console.log(`\n  (a build with accounts ${accounts ? "on" : "off"})`);

  if (!accounts) {
    console.log("\n## F. Accounts off");
    const { ctx, p, asked, sent } = await page({ day: "x", pb: 42 });
    await typeTest(p);
    const c = await card(p);
    chk(c.best && c.line === null && asked.length === 0 && sent.length === 0, "a personal best sends nothing, asks nothing, and the card has no line", JSON.stringify([c, asked.length, sent.length]));
    await ctx.close();
  } else {
    console.log("\n## G. Accounts on");
    {
      const { ctx, p, asked, sent } = await page({ day: "x", pb: 42 });
      await typeTest(p);
      const c = await card(p);
      const rec = records(sent)[0] || {};
      chk(c.best && rec.p === 1, "a personal best's record carries p: 1", JSON.stringify(rec));
      chk(c.line === "41 others set a personal best today.", "the card says \"41 others set a personal best today.\" for a count of 42", c.line);
      chk(asked.length === 1 && !asked[0].cookie, "asked once, with no cookie", JSON.stringify(asked));
      /* Repeat: the same words again sets no best (engine/test-rules.js). */
      await p.click("#tt-repeat");
      await p.waitForFunction(() => document.getElementById("tt-stage").dataset.state === "ready" && window.__tt && !window.__tt.finished, null, { timeout: 8000 }).catch(() => {});
      await typeTest(p, null);
      const again = await card(p);
      const rec2 = records(sent)[1] || {};
      chk(!again.best && again.line === null && asked.length === 1 && rec2.o === "done" && !("p" in rec2), "a Repeat sets no best: no flag, no question, no line", JSON.stringify([again, asked.length, rec2]));
      await ctx.close();
    }
    {
      const { ctx, p, asked } = await page({ day: "x", pb: 2 });
      await typeTest(p);
      const c = await card(p);
      chk(c.best && asked.length === 1 && c.line === "1 other typist set a personal best today.", "a count of 2 that holds your own says 1 other", JSON.stringify(c));
      await ctx.close();
    }
    {
      const { ctx, p, asked } = await page({ day: "x", pb: 1 });
      await typeTest(p);
      const c = await card(p);
      chk(c.best && asked.length === 1 && c.line === null, "a count of 1 that is only your own: no line", JSON.stringify(c));
      await ctx.close();
    }
    {
      const { ctx, p, sent } = await page({ day: "x", pb: 2 }, () => { try { localStorage.setItem("tt:count-visits", "0"); } catch {} });
      await typeTest(p);
      const c = await card(p);
      chk(sent.length === 0 && c.line === "2 others set a personal best today.", "Count my visits off: no flag is sent, so both are others", JSON.stringify([sent.length, c.line]));
      await ctx.close();
    }
    for (const [name, answer] of [["no count", { day: "x", pb: null }], ["no answer", "fail"]]) {
      const { ctx, p } = await page(answer);
      await typeTest(p);
      const c = await card(p);
      chk(c.best && c.line === null, `${name}: the card is as before`, JSON.stringify(c));
      await ctx.close();
    }
  }
  chk(!errors.length, "no page errors", errors.join(" | "));
  await browser.close();
} else {
  console.log("\n(BASE_URL not set: the browser checks F and G are skipped)");
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
