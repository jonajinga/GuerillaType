#!/usr/bin/env node
/* Small details (plans/small-details.md): the settings the owner chose on
   December 22, 2026, and the faults found with them, held as a person
   sees them: measured in a real browser at 390 px, and at 1440 px where
   the page is laid out another way.

   The pages that ask the account service are answered by a stand-in
   here, and the pages about a person's own typing are read with the
   year of runs of scripts/lib/heavy-profile.mjs. Every other gate of
   each page still guards what the page says and does; this one guards
   how it is set.

   Usage: BASE_URL=http://127.0.0.1:PORT node scripts/check-small-details.mjs
          (a built site, served; set GT_ACCOUNTS=1 for the build with
          accounts, as it was built. ONLY=a,b runs only those parts.) */
import { chromium } from "./lib/gate-browser.mjs";
import { heavySeedSource } from "./lib/heavy-profile.mjs";

const B = (process.env.BASE_URL || "").replace(/\/$/, "");
if (!B) { console.log("check-small-details: needs BASE_URL (a built site, served)."); process.exit(1); }
const ACCOUNTS = process.env.GT_ACCOUNTS === "1";
const ONLY = (process.env.ONLY || "").split(",").filter(Boolean);
let failed = 0;
const chk = (ok, label, detail = "") => { console.log(`  ${ok ? "ok  " : "FAIL"} ${label}${!ok && detail !== "" ? `\n       ${typeof detail === "string" ? detail : JSON.stringify(detail)}` : ""}`); if (!ok) failed++; };

const NOW = Date.now(), iso = (h = 0) => new Date(NOW - h * 3600e3).toISOString();
const ME = "QuietOtter";
const browser = await chromium.launch();
const errors = [];

/* A page, with a year of runs when `heavy`, and signed in against
   `answers` (path -> body, or a function of the URL) when given. */
let heavyState = null;
async function open(url, { width = 390, heavy = false, answers = null, scheme = "light" } = {}) {
  if (heavy && !heavyState) {
    const c = await browser.newContext({ serviceWorkers: "block" }), p = await c.newPage();
    await p.goto(B + "/privacy/", { waitUntil: "load" });
    await p.evaluate(`(${heavySeedSource})({ speed: 0.6 })`);
    heavyState = await c.storageState();
    await c.close();
  }
  const ctx = await browser.newContext({ viewport: { width, height: width < 700 ? 844 : 900 }, colorScheme: scheme, serviceWorkers: "block", reducedMotion: "reduce", ...(heavy ? { storageState: heavyState } : {}) });
  const p = await ctx.newPage();
  p.on("pageerror", (e) => errors.push(`${url} at ${width}: ${String(e).slice(0, 160)}`));
  if (answers) {
    await p.goto(B + "/privacy/", { waitUntil: "load" });
    const cors = { "access-control-allow-origin": new URL(B).origin, "access-control-allow-credentials": "true", "access-control-allow-headers": "Content-Type", "access-control-allow-methods": "GET,POST,PUT,DELETE" };
    const all = { "/auth/me": { user: { id: "u-1", handle: ME }, expiresAt: iso(-24) }, ...answers };
    await p.route((u) => u.origin !== new URL(B).origin && u.pathname in all, (r) => {
      if (r.request().method() === "OPTIONS") return r.fulfill({ status: 204, headers: cors });
      const u = new URL(r.request().url()), a = all[u.pathname];
      const body = typeof a === "function" ? a(u) : a;
      return r.fulfill({ status: body ? 200 : 404, contentType: "application/json", headers: cors, body: JSON.stringify(body || { error: "not_found" }) });
    });
    await p.evaluate((s) => localStorage.setItem("tt:session.v1", s), JSON.stringify({ user: { id: "u-1", handle: ME }, expiresAt: iso(-24), lastVerifiedAt: iso() }));
  }
  await p.goto(B + url, { waitUntil: "load" });
  return { p, done: () => ctx.close() };
}
/* How many lines the text of an element takes, and its box. Only what is
   drawn counts, and two sizes on one baseline are one line: a new line is
   one whose middle lies below the foot of the line before. */
const lines = (p, sel) => p.$$eval(sel, (els) => els.filter((e) => e.getClientRects().length).map((e) => {
  const walk = document.createTreeWalker(e, NodeFilter.SHOW_TEXT), all = [];
  for (let t; (t = walk.nextNode());) {
    if (!t.data.trim() || t.parentElement.closest(".visually-hidden")) continue;
    const r = document.createRange(); r.selectNodeContents(t);
    all.push(...[...r.getClientRects()].filter((x) => x.width > 1));
  }
  let n = 0, foot = -Infinity;
  for (const x of all.sort((a, b) => a.top - b.top)) { if ((x.top + x.bottom) / 2 > foot) { n++; foot = x.bottom; } else foot = Math.max(foot, x.bottom); }
  return n;
}));
const box = (p, sel) => p.$eval(sel, (e) => { const r = e.getBoundingClientRect(); return { top: r.top, bottom: r.bottom, left: r.left, right: r.right, width: r.width, height: r.height }; });
const seen = (p, sel, ms = 12000) => p.waitForSelector(sel, { timeout: ms }).then(() => true, () => false);

const PARTS = {
  /* The faults found with the evaluation. */
  async mends() {
    {
      const { p, done } = await open("/facts/");
      if (await p.$("#facts-kind")) {
        const a = await box(p, "#facts-kind"), b = await box(p, '[data-lc="facts"]');
        chk(b.top - a.bottom >= 8, "Facts: Short and Long stand clear of the search under them", `${(b.top - a.bottom).toFixed(1)} px`);
      }
      await done();
    }
    {
      const { p, done } = await open("/challenges/", { heavy: true });
      await seen(p, '[data-ladder="days"] [data-ladder-short] .icon');
      const y = await p.$$eval("[data-ladder-short]", (els) => els.filter((e) => e.querySelector(".icon")).map((e) => { const i = e.querySelector(".icon").getBoundingClientRect(), r = document.createRange(); r.selectNodeContents([...e.childNodes].reverse().find((n) => n.nodeType === 3 && n.data.trim()) || e); const t = r.getBoundingClientRect(); return Math.abs((i.top + i.bottom) / 2 - (t.top + t.bottom) / 2); }));
      chk(y.length > 0 && y.every((d) => d <= 3), "Challenges: the check of a finished ladder and its number are on one line", y);
      await done();
    }
    {
      const { p, done } = await open("/stats/#library-stats", { heavy: true });
      await p.evaluate(() => { const d = document.querySelector('[data-lib="time"]') || document.querySelector(".stats-lib__figs .stats-fig:last-child dd"); if (d) d.textContent = "123 h 51 min"; });
      const l = await lines(p, ".stats-lib__figs dd");
      chk(l.length === 4 && l.every((n) => n === 1), "Stats, Library: each figure is on one line, a long time too", l);
      await done();
    }
    if (!ACCOUNTS) return;
    for (const width of [390, 1440]) {
      const { p, done } = await open("/site-book/", { width, answers: { "/totals/book": { season: "2026-Q4", slug: "alice-in-wonderland", open: 2, typed: 23000, total: 140694, pct: 16, chapterPct: 40 } } });
      await p.waitForTimeout(500);
      const b = await p.$$eval(".sbook__go > .btn", (els) => els.map((e) => { const r = e.getBoundingClientRect(); return [Math.round(r.top), Math.round(r.height), Math.round(r.bottom)]; }));
      const t = await box(p, "#sb-chapters");
      chk(b.length === 2 && b[0][0] === b[1][0] && b[0][1] === b[1][1], `The site's book, ${width} px: Type and Read are level and one height`, b);
      chk(t.top - b[1][2] >= 12, `The site's book, ${width} px: Chapters stands clear of them`, `${(t.top - b[1][2]).toFixed(1)} px`);
      await done();
    }
    {
      const { VOTES } = await import("../src/assets/js/votes/list.js"), R = await import("../src/assets/js/votes/rules.js");
      const v = { ...R.publicVote(VOTES[0]), question: "Which keyboard layout do you use for the most of your typing?" };
      const { p, done } = await open("/board/", { answers: { "/board": { posts: [] }, "/votes": { vote: v, open: false, result: null } } });
      const there = await seen(p, "#vote-row:not([hidden])");
      chk(there && (await lines(p, "#vote-row-open"))[0] === 1, "Feedback: Open or Closed beside a vote is one word on one line", there ? await p.textContent("#vote-row-open") : "no vote drawn");
      await done();
    }
    {
      const { p, done } = await open("/you/inbox/", { heavy: true, answers: { "/inbox": { notices: [], prefs: {}, unseen: 0 }, "/inbox/count": { unseen: 0, groups: 0 } } });
      await seen(p, "#inbox-list li:has(.inbox__report) .inbox__head");
      await p.click("#inbox-list li:has(.inbox__report) .inbox__head");
      const a = await p.$$eval("#inbox-list li:has(.inbox__report):first-child .inbox__body > .btn", (els) => els.map((e) => Math.round(e.getBoundingClientRect().top)));
      chk(a.length === 2 && a[0] === a[1], "Inbox: Open and Delete of a field report are side by side", a);
      await done();
    }
  },
};

for (const [name, part] of Object.entries(PARTS)) {
  if (ONLY.length && !ONLY.includes(name)) continue;
  console.log(`\n${name}`);
  await part();
}
chk(!errors.length, "no page error", errors.join(" | "));
await browser.close();
console.log(failed ? `\n${failed} check(s) failed.` : "\nEvery small detail is set as the plan says.");
process.exit(failed ? 1 : 0);
