#!/usr/bin/env node
/* check-announcements: the announcement line (release 108).

     N. Node only. src/_data/newsLines.js: every id is unique and
        never reused; each line has a start and an end day, start before
        end; no two lines of one build overlap (a line for accounts
        counts in that build only); the words follow the site's voice
        (no em or en dash, no exclamation mark, no count); an href is a
        path of this site with a label.
     A. In a browser, against a build: the page carries the lines of the
        next 45 days; on a day inside one, the line shows above the
        header with its link, its Close is 44 px, Close puts it away and
        it stays away after a reload; on a day with no line, nothing
        shows; a gate's browser that does not ask sees none; every line
        the build carries links to a page that is in the build.

   Usage: node scripts/check-announcements.mjs
          BASE_URL=http://127.0.0.1:8765 node scripts/check-announcements.mjs */
import LIST from "../src/_data/newsLines.js";
import site from "../src/_data/site.js";
import { chromium } from "./lib/gate-browser.mjs";

let pass = 0, fail = 0;
const chk = (ok, label, detail = "") => { ok ? pass++ : fail++; console.log(`  ${ok ? "PASS" : "FAIL"}  ${label}${detail !== "" ? "  " + String(detail).slice(0, 300) : ""}`); };
const ON = !!site.accounts.enabled;

console.log("\nN. the schedule");
{
  const ids = LIST.map((a) => a.id);
  chk(new Set(ids).size === ids.length, "every id is unique", ids.filter((x, i) => ids.indexOf(x) !== i).join(", "));
  const day = /^\d{4}-\d{2}-\d{2}$/;
  const bad = LIST.filter((a) => !day.test(a.start) || !day.test(a.end) || a.start > a.end || Number.isNaN(Date.parse(a.start)) || Number.isNaN(Date.parse(a.end)));
  chk(!bad.length, "each line has a start and an end day, in order", bad.map((a) => a.id).join(", "));
  for (const build of [false, true]) {
    const mine = LIST.filter((a) => build || !a.accounts).sort((a, b) => (a.start < b.start ? -1 : 1));
    const clash = [];
    for (let i = 1; i < mine.length; i++) if (mine[i].start <= mine[i - 1].end) clash.push(`${mine[i - 1].id} / ${mine[i].id}`);
    chk(!clash.length, `no two lines overlap in the build ${build ? "with" : "without"} accounts`, clash.join("; "));
  }
  const voice = LIST.filter((a) => /[–—!]/.test(a.text) || /\b\d{2,}\b/.test(a.text) || a.text.length > 140);
  chk(!voice.length, "the words have no dash, no exclamation mark, no count, and fit one line (140 characters)", voice.map((a) => a.id).join(", "));
  const links = LIST.filter((a) => a.href && (!/^\/[^/]/.test(a.href) || !a.label));
  chk(!links.length, "a link is a path of this site, with a label", links.map((a) => a.id).join(", "));
  chk(LIST.length >= 40, "a year's schedule is written", String(LIST.length));
}

const B = (process.env.BASE_URL || "").replace(/\/$/, "");
if (!B) { console.log(`\n${pass} passed, ${fail} failed   (browser part needs BASE_URL)`); process.exit(fail ? 1 : 0); }

console.log(`\nA. in a browser (accounts ${ON ? "ON" : "OFF"})`);
const html = await (await fetch(B + "/privacy/")).text();
const carried = JSON.parse((html.match(/<script type="?application\/json"? id="?announce-data"?>([\s\S]*?)<\/script>/) || [, "[]"])[1]);
chk(carried.length > 0, "the page carries the coming lines", String(carried.length));
chk(carried.every((a) => ON || !LIST.find((x) => x.id === a.id).accounts), "and none for accounts in the build without them");

const browser = await chromium.launch();
{
  /* Through the browser's own requests: Node's fetch against the plain
     test server failed on a closed socket. */
  const rq = await browser.newContext();
  const missing = [];
  for (const a of carried) if (a.href) {
    const path = a.href.split(/[?#]/)[0];
    const r = await rq.request.get(B + path, { maxRedirects: 0 }).catch(() => null);
    if (!r || r.status() >= 400) missing.push(`${a.id} ${path} ${r ? r.status() : "no answer"}`);
  }
  chk(!missing.length, "every line it carries links to a page of the build", missing.join("; "));
  await rq.close();
}
if (carried.length) {
  const first = carried[0];
  for (const [w, h] of [[390, 844], [1280, 800]]) {
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, serviceWorkers: "block" });
    await ctx.addInitScript((d) => { window.__ttAnnounce = true; window.__ttAnnounceDay = d; }, first.start);
    const p = await ctx.newPage();
    const errs = [];
    p.on("pageerror", (e) => errs.push(String(e)));
    await p.goto(B + "/privacy/", { waitUntil: "load" });
    const look = () => p.evaluate(() => {
      const b = document.getElementById("announce");
      if (!b || b.hidden) return null;
      const r = b.getBoundingClientRect(), hd = document.querySelector(".site-header").getBoundingClientRect();
      const c = b.querySelector("[data-announce-close]").getBoundingClientRect();
      const a = b.querySelector("[data-announce-link]");
      return { text: b.querySelector("[data-announce-text]").textContent, href: a.hidden ? "" : a.getAttribute("href"), above: r.bottom <= hd.top + 1, close: [Math.round(c.width), Math.round(c.height)], sideways: document.documentElement.scrollWidth > innerWidth };
    });
    chk((await look()) === null, `${w} px: nobody sees it before a first finished run`);
    const count = (n) => p.evaluate((n) => { const all = JSON.parse(localStorage.getItem("tt:profiles") || "[]"); const one = all[0] || { id: "p1", name: "Guest", sessions: [] }; one.lifetime = { ...(one.lifetime || {}), sessions: n }; localStorage.setItem("tt:profiles", JSON.stringify([one])); localStorage.setItem("tt:active-profile", JSON.stringify(one.id)); }, n);
    await count(0); await p.reload({ waitUntil: "load" });
    chk((await look()) === null, `${w} px: nor with a profile that has none`);
    await count(1); await p.reload({ waitUntil: "load" });
    const a = await look();
    chk(!!a && a.text === first.text && a.href === (first.href || "") && a.above && a.close[0] >= 44 && a.close[1] >= 44 && !a.sideways,
      `${w} px: on its first day the line shows above the header, with its link and a 44 px Close`, JSON.stringify(a));
    await p.click("[data-announce-close]");
    chk((await look()) === null, `${w} px: Close puts it away`);
    await p.reload({ waitUntil: "load" });
    chk((await look()) === null, `${w} px: and it stays away after a reload`);
    chk(errs.length === 0, `${w} px: no page errors`, errs.join(" | "));
    await ctx.close();
  }
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 }, serviceWorkers: "block" });
  await ctx.addInitScript(() => { window.__ttAnnounce = true; window.__ttAnnounceDay = "1999-01-01"; });
  let p = await ctx.newPage();
  await p.goto(B + "/privacy/", { waitUntil: "load" });
  chk(await p.evaluate(() => document.getElementById("announce").hidden), "on a day with no line, nothing shows");
  await ctx.close();
  const plain = await browser.newContext({ viewport: { width: 1280, height: 800 }, serviceWorkers: "block" });
  p = await plain.newPage();
  await p.goto(B + "/privacy/", { waitUntil: "load" });
  chk(await p.evaluate(() => document.getElementById("announce").hidden), "a gate's browser that does not ask sees none, so other gates measure the same page every day");
  await plain.close();
}
await browser.close();
console.log(`\n${pass} passed, ${fail} failed${ON ? "" : "   (accounts OFF build)"}`);
process.exit(fail ? 1 : 0);
