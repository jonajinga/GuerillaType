#!/usr/bin/env node
/* check-popular-passages: release 74, popular passages (plans/social.md,
   section 6; plans/boards.md, "Release 74, popular passages";
   engine/popular-passages.js, pages/popular-passages.js, the Worker's
   src/totals/passages.ts, partials/book-reader.njk). The account
   service's side is also tested in
   workers/api/test/popular-passages.test.ts.

   Node:
     A. A count carries the book's own numbers and nothing else: a site
        book's slug, a chapter and paragraph indexes, never words, a
        name, a time or one of your own texts (74.4 A).
     B. What anyone sees: the three highest counts (74.6 A), each the
        true one, a count of one and of two included (the owner,
        22 November 2026).
     C. The device: the switch is on unless turned off (the owner, 23
        November 2026: every feature starts on; it was off until turned
        on, 74.2 A), and sends nothing without Count my visits too, or with Do Not Track or Global
        Privacy Control (74.2 A); a passage is sent once per device
        (74.3 A), without credentials or referrer.
     D. Asking: without credentials, and nothing taken from a failed
        answer or from a build without accounts.
     E. The rules in the code: only with accounts (74.5 A), the switch
        in Settings under Privacy, a highlight and a typed paragraph as
        the two ways a passage counts, the Worker's routes and table,
        the privacy promise's one sentence (74.1 A), no menu row.
   Browser (BASE_URL; the service is answered by the gate itself, in
   whichever build was made, read from the page's gt-api tag):
     F. Accounts off: no switch, no section, and nothing sent.
     G. Accounts on: the switch is off at first and turns on; a book's
        details show the three passages from the service, each a test of
        that passage, asked once without a cookie and only when the
        details open; hidden with nothing to show or no answer; a
        highlight sends the book's numbers once, and nothing with the
        switch off, Count my visits off, or for one of your own texts.

   Usage: node scripts/check-popular-passages.mjs
          BASE_URL=http://127.0.0.1:8875 node scripts/check-popular-passages.mjs */

import { readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import {
  TOP, MAX_PER_COUNT, SWITCH_KEY, SENT_KEY, isSiteBook, paraIndex, bookOfText, makeCount, countRow, topAnswer,
  passageLabel, timesText, passageHref, switchOn, mayCountPassages, countPassages, topPassages,
} from "../src/assets/js/engine/popular-passages.js";
import { pageSource } from "./lib/page-source.mjs";

const ROOT = join(fileURLToPath(new URL(".", import.meta.url)), "..");
const read = (p) => readFileSync(join(ROOT, p), "utf8").replace(/\r\n/g, "\n");
const B = (process.env.BASE_URL || "").replace(/\/$/, "");
let pass = 0, fail = 0;
const chk = (ok, n, x = "") => {
  console.log(`  ${ok ? "PASS" : "FAIL"}  ${n}${ok || !x ? "" : "  -- " + String(x).slice(0, 400)}`);
  ok ? pass++ : fail++;
};
const J = JSON.stringify;

console.log("\n## A. A count carries the book's own numbers and nothing else");
{
  chk(J(makeCount("moby-dick", 3, ["p12"])) === '{"b":"moby-dick","c":3,"p":[12]}', "a passage is the book's slug, the chapter and the paragraph's number", J(makeCount("moby-dick", 3, ["p12"])));
  chk(J(makeCount("moby-dick", 0, ["p4", "p1", "p4", 2])) === '{"b":"moby-dick","c":0,"p":[1,2,4]}', "several paragraphs of one chapter go once each, in order");
  chk(paraIndex("p0") === 0 && paraIndex("p2832") === 2832 && paraIndex("x3") === null && paraIndex(-1) === null, "a paragraph's number is its index, from its id p<index>");
  chk(makeCount("custom:c_ab12", 0, [0]) === null && makeCount("wiki:en:123", 0, [0]) === null && makeCount("song:yesterday", 0, [0]) === null && makeCount("My Novel", 0, [0]) === null, "one of your own texts, an article, a song, or anything not a site book's slug, is never counted");
  chk(bookOfText("book:moby-dick") === "moby-dick" && bookOfText("book:custom:c_1") === null && bookOfText("own:c_1") === null && bookOfText("quote:12") === null && bookOfText("book:wiki:en:9") === null, "a highlight counts only on a site book (\"book:<slug>\")");
  chk(makeCount("moby-dick", 0, []) === null && makeCount("moby-dick", -1, [0]) === null && makeCount("moby-dick", 0, Array.from({ length: MAX_PER_COUNT + 1 }, (_, i) => i)) === null, "no empty count, no chapter below 0, no more than 40 paragraphs at once");
  chk(J(countRow({ b: "walden", c: 2, p: [7, 9] })) === '{"book":"walden","ch":2,"paras":[7,9]}', "the service takes a slug, a chapter and paragraph numbers");
  const refused = [
    { b: "walden", c: 2, p: [7], text: "Call me Ishmael." }, { b: "walden", c: 2, p: [7], handle: "quiet-otter" }, { b: "walden", c: 2, p: [7], at: 1 },
    { b: "walden", c: 2, p: [7], device: "abc" }, { b: "walden", c: 2 }, { b: "walden", c: 2, p: 7 }, { b: "walden", c: 2, p: [7, 7] },
    { b: "walden", c: 2, p: [1.5] }, { b: "custom:c_1", c: 0, p: [0] }, { b: "a".repeat(81), c: 0, p: [0] }, [{ b: "walden", c: 0, p: [0] }], "walden", null,
  ].filter((r) => countRow(r) !== null);
  chk(!refused.length, "words, a handle, a time, a device, a repeated or broken number, or a text of one's own is refused", J(refused));
}

console.log("\n## B. What anyone sees");
{
  chk(TOP === 3, "the top three (74.6 A)");
  const rows = [{ ch: 0, para: 0, n: 40 }, { ch: 0, para: 1, n: 9 }, { ch: 3, para: 2, n: 12 }, { ch: 1, para: 5, n: 12 }, { ch: 9, para: 9, n: 10 }, { ch: "x", para: 1, n: 99 }];
  const a = topAnswer(rows);
  chk(J(a) === '{"passages":[{"c":0,"p":0,"n":40},{"c":1,"p":5,"n":12},{"c":3,"p":2,"n":12}]}', "the three highest, the earlier passage first on a tie", J(a));
  chk(J(topAnswer([{ ch: 0, para: 1, n: 1 }])) === '{"passages":[{"c":0,"p":1,"n":1}]}' && J(topAnswer([{ ch: 0, para: 1, n: 2 }, { ch: 2, para: 0, n: 1 }])) === '{"passages":[{"c":0,"p":1,"n":2},{"c":2,"p":0,"n":1}]}', "a passage counted once shows, and so do two counted twice and once");
  chk(J(topAnswer([{ ch: 0, para: 1, n: 0 }])) === '{"passages":[]}' && J(topAnswer(null)) === '{"passages":[]}', "a count of none, or no rows: nothing");
  chk(!/"book"|"at"|"time"|"device"|"who"/.test(J(a)), "the answer carries only the numbers and the count");
  const ish = "Call me Ishmael. Some years ago—never mind how long precisely—having little or no money in my purse";
  chk(passageLabel(ish) === "Call me Ishmael. Some years ago—never mind how" && passageLabel("Short one.") === "Short one." && !/[…]|\.\.\./.test(passageLabel(ish)), "a row is the passage's first words, whole, with no ellipsis", passageLabel(ish));
  chk(passageLabel("One, two, three, four, five, six, seven, eight, nine, ten") === "One, two, three, four, five, six, seven, eight", "and it ends at a word, never on a comma");
  chk(timesText(14) === "Counted 14 times" && timesText(1200) === "Counted 1,200 times" && timesText(2) === "Counted 2 times" && timesText(1) === "Counted once", "and how many times, in words");
  chk(passageHref("moby-dick", 3, 12) === "/practice/?book=moby-dick&ch=3&p=p12", "each opens a test of that passage alone");
}

console.log("\n## C. The device");
{
  const fake = (o = {}) => {
    const sent = [];
    const store = new Map(Object.entries(o.store || {}));
    return {
      sent, store,
      localStorage: { getItem: (k) => (store.has(k) ? store.get(k) : null), setItem: (k, v) => store.set(k, String(v)) },
      navigator: o.gpc ? { globalPrivacyControl: true } : o.dnt ? { doNotTrack: "1" } : {},
      document: { querySelector: () => (o.noApi ? null : { getAttribute: () => "https://api.example" }) },
      fetch: (url, init) => { sent.push({ url, init }); return o.answer === "fail" ? Promise.reject(new Error("offline")) : Promise.resolve({ ok: o.answer !== 500, json: () => Promise.resolve(o.answer) }); },
    };
  };
  const off = fake({ store: { [SWITCH_KEY]: "0" } });
  chk(!switchOn(off) && countPassages("moby-dick", 0, [1], { win: off }) === null && off.sent.length === 0, "turned off: nothing is sent");
  chk(switchOn(fake()) && mayCountPassages(fake()), "nothing stored: on, as it starts (23 November 2026), with Count my visits on, it may count");
  const on = fake({ store: { [SWITCH_KEY]: "1" } });
  chk(switchOn(on) && mayCountPassages(on), "turned on, with Count my visits on, it may count");
  chk(J(countPassages("moby-dick", 0, [1], { win: on })) === '{"b":"moby-dick","c":0,"p":[1]}' && on.sent.length === 1, "a passage is sent");
  const s = on.sent[0] || { init: {} };
  chk(s.url === "https://api.example/totals/passages" && s.init.method === "POST" && s.init.credentials === "omit" && s.init.referrerPolicy === "no-referrer" && s.init.body === '{"b":"moby-dick","c":0,"p":[1]}', "to the service, without credentials or referrer, the numbers alone", J(s));
  chk(countPassages("moby-dick", 0, [1], { win: on }) === null && on.sent.length === 1, "the same passage again, highlighted or typed: not sent twice (74.3 A)");
  chk(J(countPassages("moby-dick", 0, [1, 2], { win: on })) === '{"b":"moby-dick","c":0,"p":[2]}' && on.sent.length === 2, "only the passages this device has not sent");
  chk(J(JSON.parse(on.store.get(SENT_KEY))) === '["moby-dick:0:1","moby-dick:0:2"]', "the device keeps which it sent, under its own key", on.store.get(SENT_KEY));
  const big = fake({ store: { [SWITCH_KEY]: "1" } });
  countPassages("hamlet", 1, Array.from({ length: 45 }, (_, i) => i), { win: big });
  chk(big.sent.length === 2 && JSON.parse(big.sent[0].init.body).p.length === 40 && JSON.parse(big.sent[1].init.body).p.length === 5, "a long page of a play goes in counts of 40 at most", big.sent.map((x) => x.init.body.length).join());
  for (const [name, win] of [
    ["Count my visits off", fake({ store: { [SWITCH_KEY]: "1", "tt:count-visits": "0" } })],
    ["Global Privacy Control", fake({ store: { [SWITCH_KEY]: "1" }, gpc: true })],
    ["Do Not Track", fake({ store: { [SWITCH_KEY]: "1" }, dnt: true })],
    ["no service (accounts off)", fake({ store: { [SWITCH_KEY]: "1" }, noApi: true })],
    ["the switch turned off again", fake({ store: { [SWITCH_KEY]: "0" } })],
  ]) chk(countPassages("moby-dick", 0, [5], { win }) === null && win.sent.length === 0, `${name}: nothing is sent`);
  const own = fake({ store: { [SWITCH_KEY]: "1" } });
  chk(countPassages("custom:c_1", 0, [0], { win: own }) === null && own.sent.length === 0, "one of your own texts: nothing is sent");
}

console.log("\n## D. Asking");
{
  const fake = (answer, noApi) => {
    const sent = [];
    return { sent, document: { querySelector: () => (noApi ? null : { getAttribute: () => "https://api.example" }) }, fetch: (url, init) => { sent.push({ url, init }); return answer === "fail" ? Promise.reject(new Error("x")) : Promise.resolve({ ok: answer !== 500, json: () => Promise.resolve(answer) }); } };
  };
  const g = fake({ passages: [{ c: 0, p: 1, n: 14 }, { c: 0, p: 2, n: 3 }, { c: 0, p: 3, n: 0 }] });
  const got = await topPassages("moby-dick", { win: g });
  chk(J(got) === '[{"c":0,"p":1,"n":14},{"c":0,"p":2,"n":3}]' && g.sent[0].url === "https://api.example/totals/passages/moby-dick" && g.sent[0].init.credentials === "omit" && g.sent[0].init.referrerPolicy === "no-referrer", "asked without credentials, a small count taken as it is, and a count of none left out", J([got, g.sent[0]]));
  chk((await topPassages("moby-dick", { win: fake("fail") })).length === 0 && (await topPassages("moby-dick", { win: fake(500) })).length === 0 && (await topPassages("moby-dick", { win: fake({ x: 1 }) })).length === 0, "no answer, an error or another shape: nothing to show");
  const off = fake({ passages: [{ c: 0, p: 1, n: 14 }] }, true);
  chk((await topPassages("moby-dick", { win: off })).length === 0 && off.sent.length === 0, "a build without accounts asks nothing");
  const custom = fake({ passages: [] });
  chk((await topPassages("custom:c_1", { win: custom })).length === 0 && custom.sent.length === 0, "nothing is asked for one of your own texts");
}

console.log("\n## E. The rules in the code");
{
  const reader = read("src/_includes/partials/book-reader.njk");
  chk(/\{%- if site\.accounts\.enabled %\}[\s\S]{0,700}<section class="glist__group book-details__popular" id="book-popular"[^>]*hidden>[\s\S]*?<\/section>\s*\{%- endif %\}/.test(reader), "the section is in a book's details, hidden, and only in the build with accounts (74.5 A)");
  chk(/\{%- if site\.accounts\.enabled %\}\s*(?:\/\*|\{#-) Popular passages[\s\S]{0,300}mountPopular\(\{ slug, details, loadChapter[\s\S]{0,80}\{%- endif %\}/.test(reader), "the page asks for them only with accounts");
  chk(reader.indexOf('id="book-popular"') > reader.indexOf('id="book-details"') && reader.indexOf('id="book-popular"') < reader.indexOf("book-details__actions"), "inside the details, above Share and Reset progress");
  const pp = read("src/assets/js/pages/popular-passages.js");
  chk(/new MutationObserver/.test(pp) && /attributeFilter: \["open"\]/.test(pp) && (pp.match(/topPassages\(/g) || []).length === 1 && /if \(asked\) return;/.test(pp), "asked once, the first time the details open");
  const privacy = read("src/_includes/partials/settings/privacy.njk");
  chk(/\{%- if site\.accounts\.enabled %\}[\s\S]{0,500}\{\{ row\.toggle\("pref-countPassages", \{ checked: true \}\) \}\}\s*\{%- endif %\}/.test(privacy), "the switch is in Settings under Privacy, with accounts only, and on at first");
  const copy = await import(new URL("../src/assets/js/util/settings-copy.js", import.meta.url));
  const meta = await import(new URL("../src/assets/js/util/settings-meta.js", import.meta.url));
  const c = copy.controls["pref-countPassages"];
  chk(c && c.label === "Count passages" && c.accountsOnly === true && c.group === "privacy-counting" && /Count my visits is off/.test(c.hint || ""), "named Count passages, accounts only, and it says it needs Count my visits", J(c));
  chk(meta.DEFAULTS["pref-countPassages"] === true && /passages/.test(meta.KEYWORDS["pref-countPassages"] || ""), "Settings shows it on for a new device, and Search finds it");
  const parts = ["privacy.njk", "while-you-type.njk", "reading.njk", "account.njk"].filter((f) => { try { return read(`src/_includes/partials/settings/${f}`).includes("pref-countPassages"); } catch { return false; } });
  chk(J(parts) === '["privacy.njk"]', "one home", parts.join());
  const sb = read("src/assets/js/pages/settings-boot.js");
  chk(/getElementById\("pref-countPassages"\)[\s\S]{0,200}localStorage\.getItem\("tt:count-passages"\) !== "0"/.test(sb) && /setItem\("tt:count-passages", cp\.checked \? "1" : "0"\)/.test(sb), "the page reads and writes this device's answer");
  chk(/case "pref-countPassages"/.test(read("src/assets/js/command-line.js")), "the command line knows it too");
  const ctl = read("src/assets/js/highlights/controller.js");
  chk(/dispatchEvent\(new CustomEvent\("gt:highlight-made", \{ detail: \{ text, ch: surface\.meta\.ch, para: surface\.paraAt\(span\.start\) \} \}\)\)/.test(ctl), "a highlight names its text, chapter and paragraph, never its words");
  const main = read("src/assets/js/main.js");
  const gtApi = main.indexOf("if (document.querySelector('meta[name=\"gt-api\"]')) {");
  const hl = main.indexOf('window.addEventListener("gt:highlight-made"');
  chk(gtApi > 0 && hl > gtApi && /m\.bookOfText\(d\.text\)[\s\S]{0,80}m\.countPassages\(slug, d\.ch, \[d\.para\]\)/.test(main), "main.js counts a highlight, in a build with accounts");
  const prac = read("src/assets/js/pages/practice-boot.js");
  chk(/if \(completedIds\.length && !result\.suspect && document\.querySelector\('meta\[name="gt-api"\]'\)\)[\s\S]{0,300}m\.countPassages\(slug, ch, done\)/.test(prac), "a paragraph typed to the end counts, never from a run flagged as too fast");
  const idx = read("workers/api/src/index.ts");
  chk(/pathname === "\/totals\/passages"\) return passages\.count/.test(idx) && /match\(pathname, "\/totals\/passages\/:book"\)/.test(idx), "the Worker's two routes");
  const routes = read("workers/api/src/totals/passages.ts");
  chk(/countRow\(rec\)/.test(routes) && /"Cache-Control": "public, max-age=300"/.test(routes) && /n >= 1 ORDER BY/.test(routes) && /TOTALS_LIMIT/.test(routes) && /assertTrustedOrigin/.test(routes), "the service checks with the same rules, rate-limits, and answers the same to everyone");
  chk(!/session|cookie|account|clientKey\([^)]*\)\s*,/i.test(routes.replace(/no cookie read/, "").replace(/clientKey\(request\.headers\.get\("CF-Connecting-IP"\)\)/, "")), "no session, cookie or account is read");
  const mig = read("workers/api/migrations/0046_popular_passages.sql");
  chk(/CREATE TABLE IF NOT EXISTS popular_passages \(\s*book TEXT NOT NULL,\s*ch\s+INTEGER NOT NULL,\s*para INTEGER NOT NULL,\s*n\s+INTEGER NOT NULL DEFAULT 0,\s*PRIMARY KEY \(book, ch, para\)\s*\) WITHOUT ROWID;/.test(mig), "migration 0046: a book, a chapter, a paragraph and a count, nothing that joins anyone to a passage");
  const priv = read("src/privacy.md");
  const glance = (priv.split("## What stays on your device")[0].match(/- \{% if site\.accounts\.enabled %\}Signed out, nothing leaves[^\n]*/) || [""])[0];
  /* The branch without accounts begins at its own words: the branch with
     them holds choices of its own (the guide, the coach), each with an
     else, so the first else in the line is not the one between the builds. */
  const [on, off = ""] = glance.split(/\{% else %\}(?=Nothing leaves your device)/);
  chk((on.match(/Count passages/g) || []).length === 1 && /Count passages, on unless you turn it off in Settings, sends an anonymous count for a passage of a book on this site that you highlight or type to the end\./.test(on) && off !== "" && !/passage/i.test(off), "the privacy promise gains one sentence, with accounts only (74.1 A)");
  chk(/\*\*Popular passages\.\*\* Count passages, in Settings under Privacy, starts on\. While it is on/.test(priv), "the privacy page says what is sent and kept");
  chk(/\{%- if site\.accounts\.enabled %\}\n\| \*\*\[Count passages\]\([^)]*\)\*\* \| Counts a passage of a book[^\n]*On or off\. Starts on\. \|\{% endif %\}/.test(read("src/_includes/partials/guide/privacy-settings.md")), "the guide has its sentence, with accounts only");
  const nav = read("src/_data/navigation.js");
  chk(!/popular/i.test(nav) && !/Count passages/.test(nav), "no menu row");
  chk(!/passage/i.test(pageSource("src/library.njk")), "the library's list is unchanged");
}

if (B) {
  const { chromium } = await import("./lib/gate-browser.mjs");
  const browser = await chromium.launch();
  const errors = [];
  const CORS = { "Access-Control-Allow-Origin": "*" };
  const BOOK = "moby-dick";
  const data = JSON.parse(read(`src/data/books/${BOOK}.json`));
  const firstWord = (c, p) => String(data.chapters[c].paragraphs[p].text).trim().split(/\s+/)[0].replace(/[^A-Za-z]/g, "");
  async function open(answer, o = {}) {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block" });
    if (o.init) await ctx.addInitScript(o.init);
    const asked = [], sent = [];
    await ctx.route(/\/totals\/passages\/[^/?]+$/, async (route) => {
      asked.push({ url: route.request().url(), cookie: (await route.request().allHeaders()).cookie || "" });
      if (answer === "fail") return route.abort();
      await route.fulfill({ status: 200, contentType: "application/json", headers: CORS, body: J(answer) });
    });
    await ctx.route(/\/totals\/passages$/, async (route) => {
      sent.push({ body: route.request().postData(), cookie: (await route.request().allHeaders()).cookie || "" });
      await route.fulfill({ status: 200, contentType: "application/json", headers: CORS, body: '{"ok":true}' });
    });
    const p = await ctx.newPage();
    p.on("pageerror", (e) => errors.push(String(e).slice(0, 160)));
    return { ctx, p, asked, sent };
  }
  const SW_ON = () => { try { localStorage.setItem("tt:count-passages", "1"); } catch {} };
  const highlight = async (p, detail) => {
    await p.evaluate((d) => window.dispatchEvent(new CustomEvent("gt:highlight-made", { detail: d })), detail);
    await p.waitForTimeout(1000);
  };
  const section = (p) => p.evaluate(() => {
    const s = document.getElementById("book-popular");
    if (!s) return null;
    return { hidden: s.hidden, shown: s.getClientRects().length > 0, info: (() => { const b = s.querySelector(".info-btn"); const sh = b && document.getElementById(b.getAttribute("data-opens")); return b && { name: b.getAttribute("aria-label"), has: !!sh, text: sh ? sh.querySelector(".info-sheet__text").textContent : "" }; })(), footnote: !!s.querySelector(".glist__footnote"), rows: [...s.querySelectorAll(".glist__row")].map((a) => ({ label: a.querySelector(".glist__label").textContent, value: a.querySelector(".glist__value").textContent, href: a.getAttribute("href"), h: a.getBoundingClientRect().height })) };
  });

  const probe = await browser.newPage();
  await probe.goto(`${B}/practice/`, { waitUntil: "load" });
  const accounts = await probe.evaluate(() => !!document.querySelector('meta[name="gt-api"]'));
  await probe.close();
  console.log(`\n  (a build with accounts ${accounts ? "on" : "off"})`);

  if (!accounts) {
    console.log("\n## F. Accounts off");
    const { ctx, p, asked, sent } = await open({ passages: [{ c: 0, p: 1, n: 14 }] }, { init: SW_ON });
    await p.goto(`${B}/library/${BOOK}/`, { waitUntil: "load" });
    await p.click("#book-details-open");
    await p.waitForTimeout(1200);
    chk((await section(p)) === null, "a book's details have no section");
    await p.goto(`${B}/settings/`, { waitUntil: "load" });
    chk(!(await p.$("#pref-countPassages")), "Settings has no switch");
    await p.goto(`${B}/practice/`, { waitUntil: "load" });
    await p.waitForTimeout(500);
    await highlight(p, { text: `book:${BOOK}`, ch: 0, para: 1 });
    chk(sent.length === 0 && asked.length === 0, "a highlight sends nothing, even with the switch's key set, and nothing is asked", J([sent, asked]));
    await ctx.close();
  } else {
    console.log("\n## G. Accounts on");
    {
      const { ctx, p } = await open({ passages: [] });
      /* The switch lives on its group's page since Settings became short pages (release 128). */
      await p.goto(`${B}/settings/profile-and-data/`, { waitUntil: "load" });
      const sw = await p.evaluate(() => { const el = document.getElementById("pref-countPassages"); return el ? { on: el.checked, inPrivacy: !!el.closest("#privacy"), name: (document.getElementById("pref-countPassages-name") || {}).textContent } : null; });
      chk(sw && sw.on === true && sw.inPrivacy && /Count passages/.test(sw.name || ""), "Settings, under Privacy: Count passages, on at first (23 November 2026)", J(sw));
      /* The switch is wired by Settings' script, which loads after the
         page: wait for it, then for the answer to be kept. */
      await p.waitForLoadState("networkidle").catch(() => {});
      await p.evaluate(() => { const el = document.getElementById("pref-countPassages"); el.checked = false; el.dispatchEvent(new Event("change", { bubbles: true })); });
      await p.waitForFunction(() => localStorage.getItem("tt:count-passages") === "0", null, { timeout: 5000 }).catch(() => {});
      chk((await p.evaluate(() => localStorage.getItem("tt:count-passages"))) === "0", "turned off, this device keeps its answer");
      await ctx.close();
    }
    {
      const answer = { passages: [{ c: 0, p: 1, n: 14 }, { c: 0, p: 0, n: 2 }, { c: 1, p: 2, n: 1 }] };
      const { ctx, p, asked } = await open(answer);
      await p.goto(`${B}/library/${BOOK}/`, { waitUntil: "load" });
      await p.waitForTimeout(1500);
      chk(asked.length === 0, "nothing is asked before the details open", J(asked));
      await p.click("#book-details-open");
      await p.waitForFunction(() => { const s = document.getElementById("book-popular"); return s && !s.hidden; }, null, { timeout: 8000 }).catch(() => {});
      const s = await section(p);
      const want = answer.passages.map((x) => [firstWord(x.c, x.p), timesText(x.n), passageHref(BOOK, x.c, x.p)]);
      const got = s ? s.rows.map((r) => [r.label, r.value, r.href]) : [];
      chk(s && s.shown && s.rows.length === 3 && got.every((r, i) => r[0].includes(want[i][0]) && r[1] === want[i][1] && r[2] === want[i][2]), "the details show the three passages, by their first words, with how many times, each a test of that passage (74.6 A)", J([got, want]));
      chk(s && !s.footnote && s.info && /^About popular passages/.test(s.info.name) && s.info.has && /never who/.test(s.info.text) && /from its first count/.test(s.info.text), "how they are counted is in the section's i box, with a name, and no footnote under the rows", J(s && [s.info, s.footnote]));
      chk(s && s.rows.every((r) => !/…|\.\.\./.test(r.label)), "no row ends in an ellipsis", J(s && s.rows.map((r) => r.label)));
      chk(s && s.rows.every((r) => r.h >= 44), "each row is 44 px or more to press", J(s && s.rows.map((r) => r.h)));
      chk(asked.length === 1 && !asked[0].cookie && asked[0].url.endsWith(`/totals/passages/${BOOK}`), "asked once, by the book alone, with no cookie", J(asked));
      await p.click("#book-details .dialog__close");
      await p.click("#book-details-open");
      await p.waitForTimeout(800);
      chk(asked.length === 1, "opened again: not asked again");
      if (s && s.rows[0]) {
        await p.click("#book-popular .glist__row");
        await p.waitForURL(/\/practice\//, { timeout: 8000 }).catch(() => {});
        chk(new URL(p.url()).search === `?book=${BOOK}&ch=0&p=p1`, "a row opens the practice page on that passage alone", p.url());
      }
      await ctx.close();
    }
    for (const [name, answer] of [["nothing counted", { passages: [] }], ["no answer", "fail"], ["a passage the book does not have", { passages: [{ c: 0, p: 999999, n: 30 }, { c: 99999, p: 0, n: 20 }] }]]) {
      const { ctx, p } = await open(answer);
      await p.goto(`${B}/library/${BOOK}/`, { waitUntil: "load" });
      await p.click("#book-details-open");
      await p.waitForTimeout(1500);
      const s = await section(p);
      chk(s && s.hidden && !s.shown, `${name}: no section`, J(s));
      await ctx.close();
    }
    {
      const { ctx, p, sent } = await open({ passages: [] }, { init: SW_ON });
      await p.goto(`${B}/practice/`, { waitUntil: "load" });
      await p.waitForTimeout(500);
      await highlight(p, { text: `book:${BOOK}`, ch: 2, para: 7 });
      chk(sent.length === 1 && sent[0].body === J({ b: BOOK, c: 2, p: [7] }) && !sent[0].cookie, "a highlight on a site book sends its numbers alone, with no cookie", J(sent));
      await highlight(p, { text: `book:${BOOK}`, ch: 2, para: 7 });
      chk(sent.length === 1, "the same passage again: not sent twice (74.3 A)", J(sent));
      await highlight(p, { text: "own:c_ab12", ch: 0, para: 0 });
      await highlight(p, { text: "book:custom:c_ab12", ch: 0, para: 0 });
      await highlight(p, { text: "quote:12", ch: 0, para: 0 });
      chk(sent.length === 1, "one of your own texts, or a quote, sends nothing", J(sent));
      await ctx.close();
    }
    for (const [name, init] of [["the switch off", () => { try { localStorage.setItem("tt:count-passages", "0"); } catch {} }], ["Count my visits off", () => { try { localStorage.setItem("tt:count-passages", "1"); localStorage.setItem("tt:count-visits", "0"); } catch {} }]]) {
      const { ctx, p, sent } = await open({ passages: [] }, init ? { init } : {});
      await p.goto(`${B}/practice/`, { waitUntil: "load" });
      await p.waitForTimeout(500);
      await highlight(p, { text: `book:${BOOK}`, ch: 0, para: 3 });
      chk(sent.length === 0, `${name}: nothing is sent`, J(sent));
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
