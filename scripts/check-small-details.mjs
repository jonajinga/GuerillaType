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

  /* Number 1: a place on a board of people. */
  async places() {
    if (!ACCOUNTS) return;
    const NAMES = ["BraveFinch", "CalmHeron", "SwiftWren", ME, "KeenLynx"];
    const people = NAMES.map((handle, i) => ({ rank: i + 1, handle, rankNo: 3, points: 2400 - i * 41, gain: 50 - i * 5 }));
    for (const [url, path, list] of [["/rating/", "/rating", "#rating-entries"], ["/most-improved/", "/lb/improved", "#mi-entries"]]) for (const width of [390, 1440]) for (const scheme of ["light", "dark"]) {
      const { p, done } = await open(url, { width, scheme, answers: { [path]: { season: "2026-Q4", current: true, previous: null, board: "time-60", total: 5, entries: people }, "/rating/me": { points: 2277, runs: 50, full: 250, placeText: "4th of 5", kinds: [], best: [], public: true } } });
      if (!(await seen(p, `${list} li`))) { chk(false, `${url} ${width} px, ${scheme}: the list is drawn`); await done(); continue; }
      const r = await p.$$eval(`${list} li`, (els) => els.map((li) => { const n = li.querySelector(".place__n"), w = li.querySelector(".place__who"); return { text: li.querySelector(".glist__label").textContent.replace(/\s+/g, " ").trim(), drawn: getComputedStyle(n, "::before").content, medal: n.classList.contains("lb__medal"), hidden: n.getAttribute("aria-hidden"), left: Math.round(w.getBoundingClientRect().left), me: getComputedStyle(li.firstElementChild).boxShadow !== "none" }; }));
      chk(r.every((x, i) => x.text.startsWith(["1st ", "2nd ", "3rd ", "4th ", "5th "][i]) && x.drawn === `"${i + 1}"` && x.hidden === "true"), `${url} ${width} px, ${scheme}: each place is a number to see and "1st" to hear`, r);
      chk(new Set(r.map((x) => x.left)).size === 1, `${url} ${width} px, ${scheme}: the names start on one line`, r.map((x) => x.left));
      chk(r.map((x) => x.medal).join() === "true,true,true,false,false" && r.map((x) => x.me).join() === "false,false,false,true,false", `${url} ${width} px, ${scheme}: medals for the first three, and your own row marked`, r);
      await done();
    }
  },

  /* Number 3: words that do something and stand alone are the button. */
  async buttons() {
    for (const [url, sel, heavy] of [["/riddles/", ".riddle-show"], ["/library/pinocchio/", "#book-chapters-all"], ["/authors/?a=charles-dickens", ".author-works__more"], ["/about/", ".about-place__go > a"], ["/ranks/", ".ranks-you__none a"], ["/you/service/", ".svc-table > summary", true]]) {
      for (const width of [390, 1440]) {
        const { p, done } = await open(url, { width, heavy: !!heavy });
        if (url === "/ranks/") await p.evaluate(() => { const n = document.querySelector("[data-ranks-none]"); for (let e = n; e; e = e.parentElement) e.hidden = false; });
        await p.evaluate((q) => { for (let e = document.querySelector(q)?.closest("details"); e; e = e.parentElement.closest("details")) if (!e.querySelector(`:scope > summary:is(${q})`)) e.open = true; }, sel);
        const there = await seen(p, sel);
        const s = there ? await p.$$eval(sel, (els) => els.filter((e) => e.getClientRects().length).slice(0, 8).map((e) => { const c = getComputedStyle(e); return { btn: e.classList.contains("btn"), line: c.textDecorationLine, bg: c.backgroundColor }; })) : [];
        const l = await lines(p, `${sel}`);
        chk(there && s.length && s.every((x) => x.btn && x.line === "none" && !/, 0\)$/.test(x.bg)) && l.every((n) => n === 1), `${url} ${width} px: ${sel} is a button on one line`, { s: s[0], l: l.slice(0, 4) });
        await done();
      }
    }
  },

  /* Numbers 6 and 14: the release's number, on What's new and the
     roadmap, as the footer names it. */
  async releases() {
    for (const width of [390, 1440]) for (const scheme of ["light", "dark"]) {
      const { p, done } = await open("/changelog/", { width, scheme });
      await seen(p, ".changelog__entry .changelog__no");
      const look = (sel) => p.evaluate((q) => { const e = document.querySelector(q); if (!e) return null; const w = e.querySelector("span"), c = getComputedStyle(w), r = e.getBoundingClientRect(), n = e.querySelector("b"); return { word: w.textContent, bg: c.backgroundColor, ink: c.color, caps: c.textTransform, size: getComputedStyle(n).fontSize, h: Math.round(r.height), shown: w.getBoundingClientRect().width > 20, n: n.textContent, right: Math.round(r.right) }; }, sel);
      const foot = await look(".site-footer__release"), lead = await look(".changelog__entry--lead .changelog__no"), next = await look(".changelog__entry:not(.changelog__entry--lead):not([hidden]) .changelog__no");
      const same = (a, b) => a && b && ["word", "bg", "ink", "caps", "size", "h", "shown"].every((k) => a[k] === b[k]);
      chk(same(foot, lead), `What's new, ${width} px, ${scheme}: the newest entry wears the footer's plate`, { foot, lead });
      chk(next && !next.shown && /^\d+[a-z]?$/.test(next.n), `What's new, ${width} px, ${scheme}: an older one a plain number`, next);
      chk((await lines(p, ".changelog__entry--lead .changelog__no b"))[0] === 1 && !(await p.evaluate(() => document.documentElement.scrollWidth > innerWidth)), `What's new, ${width} px, ${scheme}: nothing runs wide`);
      const old = await p.$$eval(".changelog__entry[data-release]", (els) => els[4].id);
      await p.goto("about:blank");
      await p.goto(`${B}/changelog/#${old}`, { waitUntil: "load" });
      await p.waitForTimeout(400);
      chk(same(foot, await look(`#${old} .changelog__no`)), `What's new, ${width} px, ${scheme}: an entry its address leads to wears the plate`);
      await done();
    }
    for (const width of [390, 1440]) {
      const post = (n, status, changelog) => ({ n, board: "ideas", title: `Stand-in post ${n}`, summary: "A summary.", status, labels: ["languages"], response: null, responseAt: null, changelog, at: iso(48), updated: iso(48), updates: [{ at: iso(48), status, body: null }] });
      const { p, done } = await open("/roadmap/", { width, answers: { "/board": { posts: [post(1, "planned", null), post(2, "live", "release-47"), post(3, "live", "release-612c")] } } });
      await p.waitForFunction(() => document.querySelector("[data-roadmap]")?.dataset.roadmapLoaded, null, { timeout: 12000 }).catch(() => {});
      const r = await p.$$eval(".roadmap-row__entry", (els) => els.map((e) => ({ t: e.textContent.trim(), said: e.getAttribute("aria-label"), href: e.getAttribute("href"), btn: e.classList.contains("btn") })));
      chk(r.length > 0 && r.every((x) => x.btn && (x.t === "What's new" || x.href === `/changelog/#release-${x.t.replace("Release ", "")}`) && x.said.startsWith(`${x.t}: `) && x.said.length > x.t.length + 4), `The roadmap, ${width} px: each release is a button that says its number, and its entry's title to a screen reader`, r.slice(0, 3));
      chk((await lines(p, ".roadmap-row__entry")).every((n) => n === 1), `The roadmap, ${width} px: each on one line`);
      await done();
    }
  },

  /* Number 15: the last chapter says The end where Next stood. */
  async end() {
    for (const width of [390, 1440]) {
      const { p, done } = await open("/read/?book=pinocchio&ch=35", { width });
      await seen(p, ".reader__pager");
      const at = () => p.evaluate(() => { const v = (s) => { const e = document.querySelector(s); return !!e && e.getClientRects().length > 0; }; return { next: v(".reader__next"), fin: v(".reader__fin"), text: document.querySelector(".reader__fin")?.textContent, of: document.querySelector(".reader__count")?.textContent }; });
      await p.waitForFunction(() => /36 of 36/.test(document.querySelector(".reader__count")?.textContent || ""), null, { timeout: 12000 }).catch(() => {});
      const a = await at();
      chk(a.fin && !a.next && a.text === "The end", `The reader, ${width} px: the last chapter ends with The end, and no button that cannot be pressed`, a);
      await p.click(".reader__prev");
      await p.waitForFunction(() => /35 of 36/.test(document.querySelector(".reader__count")?.textContent || ""), null, { timeout: 12000 }).catch(() => {});
      const b = await at();
      chk(b.next && !b.fin, `The reader, ${width} px: the chapter before it has Next`, b);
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
