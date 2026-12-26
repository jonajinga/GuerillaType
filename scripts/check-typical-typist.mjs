#!/usr/bin/env node
/* check-typical-typist: release 51, the typical typist (plans/social.md,
   section 6; plans/boards.md, "Release 51"; engine/site-totals.js, the
   Worker's src/totals, pages/practice-boot.js). The account service's
   side (the counts kept, the answer from one run) is also tested in
   workers/api/test/totals.test.ts.

   Node:
     A. The record names a site text (a quote, poem, parable, or idiom of
        the site's own) only for a finished run, by a key of its kind and
        id; a person's own texts have no key, and nothing else is added.
     B. The service takes the key only on a finished run's record, and
        adds the run's speed band to that text's counts.
     C. The middle speed comes from the first run on, one run and two
        included (the owner, 22 November 2026), and is the middle of the
        counts: a ghost runs at the stored median.
     D. The page asks once a text for each visit (the speed is fixed for
        the test, 51.3), without credentials or referrer, takes a speed
        from one run, and none from a failed answer or one with no run.
     E. The rules in the code: the profile's own pace targets give no
        speed for this choice; the page names a text only when the text
        is the site's own in its own mode; the choice is in Settings only
        in a build with accounts.
   Browser (BASE_URL; the service is answered by the gate itself, in
   whichever build was made, read from the page's gt-api tag):
     F. Accounts off: Pace cursor has no The typical typist, and a
        profile that chose it on another device gets no ghost and sends
        no request.
     G. Accounts on: Settings offers it; on an idiom with runs a ghost
        races at the service's speed, asked once without a cookie, and
        keeps it on a restart; with no run yet, with no
        answer, or on a timed test, there is none and nothing breaks; a
        finished run's record names the idiom and nothing more.

   Usage: node scripts/check-typical-typist.mjs
          BASE_URL=http://127.0.0.1:8765 node scripts/check-typical-typist.mjs */

import { readFileSync } from "node:fs";
import { makeRecord, recordRows, siteTextKey, isTextKey, textSpeed, typicalOf, typicalSpeed } from "../src/assets/js/engine/site-totals.js";
import { paceTargetWpm } from "../src/assets/js/engine/pace-caret.js";
import { controls } from "../src/assets/js/util/settings-copy.js";
import { storeDefault } from "./lib/stored-profile.mjs";

const B = (process.env.BASE_URL || "").replace(/\/$/, "");
let pass = 0, fail = 0;
const chk = (ok, n, x = "") => {
  console.log(`  ${ok ? "PASS" : "FAIL"}  ${n}${ok || !x ? "" : "  -- " + String(x).slice(0, 400)}`);
  ok ? pass++ : fail++;
};

const RUN = { outcome: "done", mode: "quote", lang: "en-1k", layout: "qwerty", chars: 312, keys: 330, seconds: 61.4, wpm: 61.2, acc: 97.4 };
const KEY = "q:q-abbott-but-the-very-fact-that-a-line-is-visible";

console.log("\n## A. The record names a site text, and only that");
{
  chk(siteTextKey("quote", "q-abbott-but-the-very-fact-that-a-line-is-visible") === KEY, "a quote's key is q: and its id");
  chk(siteTextKey("poem", "po-whitman-myself") === "po:po-whitman-myself" && siteTextKey("parable", "p-aesop-tortoise") === "pa:p-aesop-tortoise" && siteTextKey("idiom", "id-bucket") === "id:id-bucket", "poems, parables and idioms each have their own prefix");
  for (const kind of ["custom", "text", "book", "wiki", "song", "lesson", "corpus"]) chk(siteTextKey(kind, "c_123") === null, `a ${kind} has no key: never a person's own texts or another kind`);
  chk(siteTextKey("quote", "Bad Id!") === null && siteTextKey("quote", null) === null && siteTextKey("quote", "x".repeat(81)) === null, "an id the site's data never has gives no key");
  const rec = makeRecord({ ...RUN, text: KEY });
  chk(rec.t === KEY && JSON.stringify(Object.keys(rec).sort()) === JSON.stringify(["a", "c", "k", "l", "m", "o", "s", "t", "w", "x"]), "a finished run's record gains the key and nothing else", JSON.stringify(rec));
  chk(!("t" in makeRecord({ ...RUN, outcome: "early", text: KEY })), "a run ended early names no text");
  chk(JSON.stringify(makeRecord({ outcome: "restart", text: KEY })) === '{"o":"restart"}', "a restart names no text");
  chk(!("t" in makeRecord({ ...RUN, text: "custom:c_1" })) && !("t" in makeRecord({ ...RUN, text: "the words I typed" })), "anything but a site text's key is left out");
  chk(!("t" in makeRecord(RUN)), "a run with no text sends the nine fields as before");
}

console.log("\n## B. What the service takes");
{
  const rec = makeRecord({ ...RUN, text: KEY });
  chk(Array.isArray(recordRows(rec)) && recordRows(rec).length === 10 && JSON.stringify(recordRows(rec)) === JSON.stringify(recordRows(makeRecord(RUN))), "the record with a text is taken, and the day's counters are the same nine and time typed (release 311)", JSON.stringify(recordRows(rec)));
  chk(JSON.stringify(textSpeed(rec)) === JSON.stringify([KEY, 60]), "it adds its speed band to the text's counts", JSON.stringify(textSpeed(rec)));
  chk(textSpeed(makeRecord(RUN)) === null, "a record with no text adds to no text");
  chk(recordRows({ ...rec, o: "early" }) === null, "a text on a run ended early is refused");
  chk(recordRows({ ...rec, t: "custom:c_1" }) === null && recordRows({ ...rec, t: 5 }) === null, "a key that names no site text is refused");
  chk(recordRows({ ...rec, t: KEY, z: 1 }) === null, "a field beyond the text is refused");
  chk(isTextKey(KEY) && !isTextKey("q:") && !isTextKey("Q:abc"), "a key is a kind and an id, in lower case");
}

console.log("\n## C. The middle speed, from the first run");
{
  const nine = typicalOf([[50, 4], [60, 5]]);
  chk(nine.runs === 9 && nine.wpm === 61, "9 runs give their middle speed and their count", JSON.stringify(nine));
  const lone = typicalOf([[70, 1]]);
  chk(lone.runs === 1 && lone.wpm === 75, "one run gives its band's middle, 75", JSON.stringify(lone));
  const pair = typicalOf([[50, 1], [70, 1]]);
  chk(pair.runs === 2 && pair.wpm === 60, "two runs, at 50 to 59 and 70 to 79, give 60", JSON.stringify(pair));
  chk(typicalOf([]).runs === null && typicalOf([]).wpm === null, "no run, no speed");
  const ten = typicalOf([[50, 5], [70, 5]]);
  chk(ten.runs === 10 && ten.wpm === 60, "10 runs, 5 at 50 to 59 and 5 at 70 to 79, give 60", JSON.stringify(ten));
  const one = typicalOf([[40, 12]]);
  chk(one.wpm === 45, "12 runs in one band give the band's middle, 45", JSON.stringify(one));
  const skew = typicalOf([[30, 2], [40, 3], [50, 10], [90, 5]]);
  chk(skew.runs === 20 && skew.wpm === 55, "20 runs: the middle falls halfway into the 50s, 55", JSON.stringify(skew));
  const top = typicalOf([[150, 11]]);
  chk(top.wpm === 150, "the top band (150 and over) gives 150", JSON.stringify(top));
  const junk = typicalOf([[55, 40], [-10, 40], ["x", 40], [60, -3], [60, 3]]);
  chk(junk.runs === 3 && junk.wpm === 65, "a count that is not a band, or not a count, is left out: only the 3 runs at 60 to 69 count", JSON.stringify(junk));
  /* Every count from 1 to 9 runs in one band: the band's middle. */
  const off = [];
  for (let n = 1; n < 10; n++) if (typicalOf([[60, n]]).wpm !== 65 || typicalOf([[60, n]]).runs !== n) off.push(n);
  chk(!off.length, "from 1 to 9 runs, always a speed, with its count", off.join(" "));
}

console.log("\n## D. The page asks once, and takes a speed from one run");
{
  const fake = (answers, o = {}) => {
    const sent = [];
    return {
      sent,
      document: { querySelector: () => (o.noApi ? null : { getAttribute: () => "https://api.example" }) },
      fetch: (url, init) => {
        sent.push({ url, init });
        const a = answers.shift();
        if (a === "fail") return Promise.reject(new Error("offline"));
        return Promise.resolve({ ok: a !== 500, json: () => Promise.resolve(a) });
      },
    };
  };
  const w = fake([{ text: "id:id-a", runs: 42, wpm: 57.4 }]);
  const a = await typicalSpeed("id:id-a", { win: w });
  const again = await typicalSpeed("id:id-a", { win: w });
  chk(a === 57.4 && again === 57.4 && w.sent.length === 1, "one question a text for the visit, and the speed is kept, unrounded (release 257)", `${a} ${again} ${w.sent.length}`);
  chk(w.sent[0].url === "https://api.example/totals/text/id%3Aid-a" && w.sent[0].init.credentials === "omit" && w.sent[0].init.referrerPolicy === "no-referrer", "asked by the text's key, without credentials or referrer", JSON.stringify(w.sent[0]));
  const few = fake([{ text: "id:id-b", runs: 1, wpm: 40 }]);
  chk(await typicalSpeed("id:id-b", { win: few }) === 40, "an answer from one run gives its speed");
  const zero = fake([{ text: "id:id-e", runs: 0, wpm: 40 }]);
  chk(await typicalSpeed("id:id-e", { win: zero }) === null, "an answer from no run gives none");
  const none = fake([{ text: "id:id-c", runs: null, wpm: null }]);
  chk(await typicalSpeed("id:id-c", { win: none }) === null, "an answer with no speed gives none");
  const down = fake(["fail"]);
  chk(await typicalSpeed("id:id-d", { win: down }) === null, "no answer gives no speed, and no error");
  const broken = fake([500]);
  chk(await typicalSpeed("id:id-e", { win: broken }) === null, "an error from the service gives no speed");
  const off = fake([], { noApi: true });
  chk(await typicalSpeed("id:id-f", { win: off }) === null && off.sent.length === 0, "a build without accounts asks nothing");
  const bad = fake([]);
  chk(await typicalSpeed("custom:c_1", { win: bad }) === null && bad.sent.length === 0, "no question for a text that is not the site's");
}

console.log("\n## E. The rules in the code");
{
  const profile = { sessions: [{ wpm: 80, mode: "quote" }], testBests: {} };
  chk(paceTargetWpm(profile, { paceCaret: "typical" }, "quote") === 0, "the profile's own targets give no speed for The typical typist, so no 40 wpm ghost");
  const boot = readFileSync(new URL("../src/assets/js/pages/practice-boot.js", import.meta.url), "utf8");
  chk(/function siteText\(\) \{\s*const cm = state\._customMeta;\s*return cm && cm\.kind === state\.mode \? siteTextKey\(cm\.kind, cm\.sourceId\) : null;/.test(boot), "the page names a text only when it is the site's own, typed in its own mode");
  chk(/const whole = !stopped && !result\.mods && !\(\(Number\(state\._resumeFrom\) \|\| 0\) > 0\);/.test(boot) && /text: whole \? siteText\(\) : null/.test(boot), "only a run from the text's start to its end, with no modifiers, names it");
  chk(/pacePrefs\.paceCaret === "typical"/.test(boot) && /typicalSpeed\(typicalKey\)/.test(boot), "the ghost's speed comes from the service");
  const choice = (controls["pref-paceCaret"].choices || []).find((o) => o.value === "typical");
  chk(choice && choice.label === "The typical typist" && choice.accountsOnly === true, "Pace cursor's choice is The typical typist, in a build with accounts only");
}

if (B) {
  const { chromium } = await import("./lib/gate-browser.mjs");
  const browser = await chromium.launch();
  const errors = [];
  const IDIOM = "id-bucket";
  const IKEY = `id:${IDIOM}`;
  async function page(answer) {
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, serviceWorkers: "block" });
    const asked = [], sent = [];
    const state = { answer };
    await ctx.route(/\/totals\/text\//, async (route) => {
      const r = route.request();
      asked.push({ url: r.url(), cookie: (await r.allHeaders()).cookie || "" });
      if (state.answer === "fail") return route.abort();
      await route.fulfill({ status: 200, contentType: "application/json", headers: { "Access-Control-Allow-Origin": "*" }, body: JSON.stringify(state.answer) });
    });
    await ctx.route(/\/totals\/run$/, async (route) => {
      sent.push(route.request().postData());
      await route.fulfill({ status: 200, contentType: "application/json", headers: { "Access-Control-Allow-Origin": "*" }, body: '{"ok":true}' });
    });
    const p = await ctx.newPage();
    p.on("pageerror", (e) => errors.push(String(e).slice(0, 160)));
    await p.goto(`${B}/privacy/`, { waitUntil: "load" });
    await storeDefault(p);
    await p.evaluate(async () => {
      const m = await import("/assets/js/profiles.js");
      m.updateActive((prof) => { prof.preferences = { ...(prof.preferences || {}), paceCaret: "typical" }; return prof; });
    });
    return { ctx, p, asked, sent, state };
  }
  const ghost = (p) => p.evaluate(() => (window.__ttPaceCaret ? { wpm: window.__ttPaceCaret.wpm, typical: window.__ttPaceCaret.typical || null } : null));
  async function open(p, url) {
    await p.goto(`${B}${url}`, { waitUntil: "load" });
    await p.waitForFunction(() => window.__tt && window.__tt.target, null, { timeout: 10000 });
    await p.waitForTimeout(700);
  }

  const probe = await browser.newPage();
  await probe.goto(`${B}/settings/`, { waitUntil: "load" });
  const accounts = await probe.evaluate(() => !!document.querySelector('meta[name="gt-api"]'));
  const choices = await probe.evaluate(() => [...(document.getElementById("pref-paceCaret") || { options: [] }).options].map((o) => `${o.value}=${o.textContent.trim()}`));
  await probe.close();
  console.log(`\n  (a build with accounts ${accounts ? "on" : "off"})`);

  if (!accounts) {
    console.log("\n## F. Accounts off");
    chk(choices.length >= 7 && !choices.some((c) => c.startsWith("typical=")), "Pace cursor has no The typical typist", choices.join(" | "));
    const { ctx, p, asked } = await page({ text: IKEY, runs: 40, wpm: 57 });
    await open(p, `/practice/?mode=idiom&iid=${IDIOM}`);
    chk(await ghost(p) === null && asked.length === 0, "a profile that chose it elsewhere gets no ghost and asks nothing", JSON.stringify([await ghost(p), asked.length]));
    await ctx.close();
  } else {
    console.log("\n## G. Accounts on");
    chk(choices.includes("typical=The typical typist"), "Pace cursor offers The typical typist", choices.join(" | "));
    {
      const { ctx, p, asked, sent, state } = await page({ text: IKEY, runs: 42, wpm: 57 });
      await open(p, `/practice/?mode=idiom&iid=${IDIOM}`);
      await p.waitForFunction(() => !!window.__ttPaceCaret, null, { timeout: 6000 }).catch(() => {});
      const g = await ghost(p);
      chk(g && g.wpm === 57 && g.typical === IKEY, "on an idiom with 42 runs, a ghost races at the service's 57 wpm", JSON.stringify(g));
      chk(asked.length === 1 && decodeURIComponent(asked[0].url).endsWith(`/totals/text/${IKEY}`) && !asked[0].cookie, "asked once, by the idiom's key, with no cookie", JSON.stringify(asked));
      /* 51.3: the speed the page had stays, though the service now says
         otherwise, through a restart. */
      state.answer = { text: IKEY, runs: 43, wpm: 80 };
      const t = await p.evaluate(() => window.__tt.target);
      await p.click("#tt-text", { position: { x: 12, y: 12 } }).catch(() => {});
      await p.keyboard.type(String(t).slice(0, 4), { delay: 90 });
      await p.keyboard.press("Tab");
      await p.keyboard.press("Enter");
      await p.waitForTimeout(900);
      const after = await ghost(p);
      chk(after && after.wpm === 57 && asked.length === 1, "a restart keeps 57 wpm and asks nothing more", JSON.stringify([after, asked.length]));
      /* A finished run's record names the idiom. */
      sent.length = 0;
      const full = await p.evaluate(() => window.__tt.target);
      await p.click("#tt-text", { position: { x: 12, y: 12 } }).catch(() => {});
      await p.keyboard.type(String(full), { delay: 80 });
      await p.waitForFunction(() => { const r = document.getElementById("tt-results"); return r && !r.hidden; }, null, { timeout: 15000 }).catch(() => {});
      await p.waitForTimeout(700);
      const rec = sent.map((s) => { try { return JSON.parse(s); } catch { return {}; } }).find((r) => r.o === "done") || {};
      chk(rec.t === IKEY, "the finished run's record names the idiom", JSON.stringify(sent));
      chk(!JSON.stringify(rec).includes(String(full).split(" ")[1] || "@@"), "and none of its words");
      await ctx.close();
    }
    for (const [name, answer] of [["no run yet", { text: IKEY, runs: null, wpm: null }], ["no answer", "fail"]]) {
      const { ctx, p } = await page(answer);
      await open(p, `/practice/?mode=idiom&iid=${IDIOM}`);
      await p.waitForTimeout(600);
      const t = await p.evaluate(() => window.__tt.target);
      await p.click("#tt-text", { position: { x: 12, y: 12 } }).catch(() => {});
      await p.keyboard.type(String(t).slice(0, 6), { delay: 90 });
      const typed = await p.evaluate(() => document.getElementById("tt-stage").dataset.state);
      chk(await ghost(p) === null && typed === "running", `${name}: no ghost, and the test runs as ever`, JSON.stringify([await ghost(p), typed]));
      await ctx.close();
    }
    {
      const { ctx, p, asked } = await page({ text: IKEY, runs: 40, wpm: 57 });
      await open(p, "/practice/?mode=time&duration=30");
      chk(await ghost(p) === null && asked.length === 0, "a timed test, which is no one text, has no ghost and asks nothing", JSON.stringify([await ghost(p), asked.length]));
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
