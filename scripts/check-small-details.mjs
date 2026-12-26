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
import { AsyncLocalStorage } from "node:async_hooks";
import { heavySeedSource } from "./lib/heavy-profile.mjs";

const B = (process.env.BASE_URL || "").replace(/\/$/, "");
if (!B) { console.log("check-small-details: needs BASE_URL (a built site, served)."); process.exit(1); }
const ACCOUNTS = process.env.GT_ACCOUNTS === "1";
const ONLY = (process.env.ONLY || "").split(",").filter(Boolean);
let failed = 0;
const kept = new AsyncLocalStorage();
const chk = (ok, label, detail = "") => { const say = (t) => (kept.getStore() ? kept.getStore().push(t) : console.log(t)); say(`  ${ok ? "ok  " : "FAIL"} ${label}${!ok && detail !== "" ? `\n       ${typeof detail === "string" ? detail : JSON.stringify(detail)}` : ""}`); if (!ok) failed++; };

const NOW = Date.now(), iso = (h = 0) => new Date(NOW - h * 3600e3).toISOString();
const ME = "QuietOtter";
const browser = await chromium.launch();
const errors = [];

/* A page, with a year of runs when `heavy`, and signed in against
   `answers` (path -> body, or a function of the URL) when given. */
let heavyState = null, heavyMade = null;
async function open(url, { width = 390, heavy = false, answers = null, scheme = "light" } = {}) {
  if (heavy && !heavyState) await (heavyMade ||= (async () => {
    const c = await browser.newContext({ serviceWorkers: "block" }), p = await c.newPage();
    await p.goto(B + "/privacy/", { waitUntil: "load" });
    await p.evaluate(`(${heavySeedSource})({ speed: 0.6 })`);
    heavyState = await c.storageState();
    await c.close();
  })());
  const ctx = await browser.newContext({ viewport: { width, height: width < 700 ? 844 : 900 }, colorScheme: scheme, serviceWorkers: "block", reducedMotion: "reduce", ...(heavy ? { storageState: heavyState } : {}) });
  const p = await ctx.newPage();
  p.on("pageerror", (e) => errors.push(`${url} at ${width}: ${String(e).slice(0, 160)}`));
  /* Now and then the browser gives a new context every key of its storage
     but the large profile: the site found none, as on a first visit, and
     began a blank one. So the check puts back what is missing, on an
     address that runs none of the site's code. */
  if (heavy) {
    await p.goto(B + "/robots.txt", { waitUntil: "load" });
    const kept = heavyState.origins.find((o) => o.origin === new URL(B).origin).localStorage;
    const missing = await p.evaluate((names) => names.filter((n) => localStorage.getItem(n) == null), kept.map((e) => e.name));
    if (missing.length) await p.evaluate((all) => { for (const e of all) localStorage.setItem(e.name, e.value); }, kept.filter((e) => missing.includes(e.name)));
  }
  if (answers) {
    await p.goto(B + "/privacy/", { waitUntil: "load" });
    const cors = { "access-control-allow-origin": new URL(B).origin, "access-control-allow-credentials": "true", "access-control-allow-headers": "Content-Type", "access-control-allow-methods": "GET,POST,PUT,DELETE" };
    const all = { "/auth/me": { user: { id: "u-1", handle: ME }, expiresAt: iso(-24) }, ...answers };
    /* Every other request to another address is answered "not found", so
       that a service another gate has running here cannot sign the page out. */
    await p.route((u) => /^http/.test(u.protocol) && u.origin !== new URL(B).origin, (r) => {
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
      const old = "release-300";
      await p.goto("about:blank");
      await p.goto(`${B}/changelog/#${old}`, { waitUntil: "load" });
      await p.waitForSelector(`#${old}:target`, { timeout: 10000 }).catch(() => {});
      await p.waitForTimeout(200);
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

  /* Number 8: This month says each thing once, in its table. */
  async month() {
    for (const width of [390, 1440]) {
      const { p, done } = await open("/stats/#progress", { width, heavy: true });
      /* Enough runs in each month, whatever the day this gate runs. */
      await p.evaluate(async () => {
        const m = await import("/assets/js/profiles.js"), now = new Date();
        m.updateActive((x) => {
          const mk = (id, at, wpm) => ({ id, at: at.toISOString(), mode: "time", duration: 30, wpm, raw: wpm, acc: 97, cons: 80, chars: 200, correctChars: 196, errors: 4, lang: "english", layout: "qwerty", ms: 30000 });
          x.sessions = [...Array.from({ length: 6 }, (_, i) => mk(`m${i}`, new Date(now.getTime() - i * 60000), 64)), ...Array.from({ length: 6 }, (_, i) => mk(`l${i}`, new Date(now.getFullYear(), now.getMonth() - 1, 15, 12, i), 60))];
          return x;
        });
      });
      await p.reload({ waitUntil: "load" });
      await seen(p, "#now .stats-move");
      const r = await p.evaluate(() => { const v = document.querySelector('[data-now="wpm"]'), mv = v.querySelector(".stats-move > [aria-hidden]"), k = document.getElementById("now-key"); return { said: v.textContent.replace(/\s+/g, " "), dir: v.querySelector(".stats-move").dataset.dir, arrow: !!mv.querySelector("svg"), key: !k.hidden && !!k.querySelector(".fig-cap"), pct: k.textContent, words: !!document.getElementById("now-words"), faces: new Set([...document.querySelectorAll("#now .fig-row__fig, #now .fig-note__fig")].map((e) => getComputedStyle(e).fontFamily)).size }; });
      chk(r.dir === "up" && r.arrow && /4\.00 wpm higher than last month, at 64\.00 wpm$/.test(r.said), `Stats, This month, ${width} px: an arrow and how far, before the figure, and the whole of it in words for a screen reader`, r);
      chk(r.key && /\d%$/.test(r.pct.trim()) && !r.words && r.faces === 1, `Stats, This month, ${width} px: the key missed most is the last row, and no sentence repeats the table`, r);
      chk((await lines(p, '#now .fig-row__fig')).every((n) => n === 1), `Stats, This month, ${width} px: every figure on one line`);
      await done();
    }
  },

  /* Number 9: a shared run's day and mistakes. */
  async shared() {
    for (const width of [320, 390, 1440]) {
      const { p, done } = await open("/r/?v=1&wpm=62&raw=70&acc=96&con=88&dur=30&n=180&err=7&mode=time&lang=en-1k&lay=qwerty&d=2026-09-16", { width });
      await p.waitForFunction(() => document.querySelector('[data-r="day"]')?.textContent, null, { timeout: 10000 }).catch(() => {});
      const r = await p.evaluate(() => { const t = (k) => document.querySelector(`[data-r="${k}"]`).textContent; return { day: t("day"), meta: t("meta"), err: `${t("err")} ${t("err-label")}`, said: document.getElementById("tt-shared-sub").textContent, wide: document.documentElement.scrollWidth > innerWidth }; });
      chk(r.day === "September 16, 2026" && /30 seconds/.test(r.meta) && !/2026-|\b30s\b/.test(r.meta), `A shared run, ${width} px: the day and the length are written as a person writes them`, r);
      chk(r.err === "7 mistakes" && r.said === "180 keystrokes, 7 of them wrong." && !r.wide, `A shared run, ${width} px: the mistakes stand with the other figures, the sentence kept for a screen reader`, r);
      const b = await p.$$eval(".share-landing .results__grid .results__metric", (els) => els.filter((e) => e.getClientRects().length).map((e) => { const x = e.getBoundingClientRect(); return [Math.round(x.top), Math.round(x.left), Math.round(x.right)]; }));
      chk(b.length === 4 && b.every((x, i) => !i || x[0] > b[i - 1][0] || x[1] >= b[i - 1][2]), `A shared run, ${width} px: four figures, none over another`, b);
      await done();
    }
  },

  /* Number 12: one-line buttons over your public page, and the streak
     said once on You. */
  async you() {
    const { p, done } = await open("/menu/you/", { heavy: true });
    await p.waitForTimeout(800);
    chk(!/streak/i.test(await p.evaluate(() => document.querySelector("[data-you-sub]")?.textContent || "")), "You: the line under your name leaves the streak to its tile");
    await done();
    if (!ACCOUNTS) return;
    for (const width of [320, 390, 1440]) {
      const { p, done } = await open("/u/", { width });
      await p.evaluate(() => { for (let e = document.getElementById("u-owner"); e; e = e.parentElement) e.hidden = false; });
      const r = await p.$$eval(".u-owner__acts .btn", (els) => els.map((e) => ({ name: e.textContent.trim(), short: getComputedStyle(e, "::before").content, h: Math.round(e.getBoundingClientRect().height) })));
      chk(r.length === 3 && r.every((x) => x.h <= 46) && r.map((x) => x.name).join() === "Edit your page,Change picture,Your items", `Your public page, ${width} px: three buttons, each on one line, each with its whole name`, r);
      await done();
    }
  },

  /* Numbers 2 and 5: the inbox's field report is a ledger, and a result
     between two is a score. */
  async inbox() {
    if (!ACCOUNTS) return;
    const note = (id, kind, from, data, h) => ({ id, kind, from, fromRankNo: 3, pic: null, at: iso(h), seen: true, data, reply: null, canReply: false });
    const notices = [
      note("n-race-0001", "race", "BraveFinch", { wpm: 61.8, theirs: 58.4 }, 1),
      note("n-duel-0002", "duel_result", "KeenHeron", { mine: { wpm: 64.2, ms: 30000 }, theirs: { wpm: 61.8, ms: 31000 }, outcome: "mine" }, 2),
      note("n-best-0003", "duel_result", "KeenHeron", { mine: { wpm: 60, ms: 1 }, theirs: { wpm: 61, ms: 1 }, outcome: "theirs", series: { round: 2, score: { mine: 1, theirs: 1 }, done: false } }, 3),
      note("n-tie-0004", "duel_result", "KeenHeron", { mine: { wpm: 60, ms: 1 }, theirs: { wpm: 60, ms: 1 }, outcome: "tie" }, 4),
      note("n-hand-0005", "duel_result", "KeenHeron", { mine: { wpm: 60 }, theirs: { wpm: 61 }, handicap: { mine: { share: 12, replayed: true }, theirs: { share: 7, replayed: true } } }, 5),
    ];
    for (const width of [320, 390, 1440]) for (const scheme of width === 390 ? ["light", "dark"] : ["light"]) {
      const { p, done } = await open("/you/inbox/", { width, scheme, heavy: true, answers: { "/inbox": { notices, prefs: {}, unseen: 0 }, "/inbox/count": { unseen: 0, groups: 0 } } });
      await seen(p, ".inbox__score");
      const r = await p.evaluate(() => [...document.querySelectorAll("#inbox-list > li")].filter((li) => !li.querySelector(".inbox__report")).map((li) => { const s = li.querySelector(".inbox__score"); return { id: li.dataset.id, said: li.querySelector(".inbox__line").querySelector(".inbox__subject").textContent, score: s && [...s.querySelectorAll(".inbox__side")].map((x) => `${x.querySelector(".inbox__who").textContent} ${x.querySelector(".inbox__fig").textContent}${"won" in x.dataset ? " won" : ""}`).join(", "), note: s?.querySelector(".inbox__note")?.textContent || "", quiet: s?.getAttribute("aria-hidden"), left: s && Math.round(s.getBoundingClientRect().left - li.querySelector(".inbox__from").getBoundingClientRect().left) }; }));
      const by = (id) => r.find((x) => x.id === id) || {};
      const at = `The inbox, ${width} px, ${scheme}`;
      chk(/^You 58\.40, .*BraveFinch 61\.80 won$/.test(by("n-race-0001").score || "") && /raced your run: 61\.80 wpm to your 58\.40 wpm\./.test(by("n-race-0001").said || ""), `${at}: a race is a score, and its sentence stays for a screen reader`, by("n-race-0001"));
      chk(/^You 64\.20 won, .*KeenHeron 61\.80$/.test(by("n-duel-0002").score || "") && /You won by 2\.40 wpm\.$/.test(by("n-duel-0002").said || ""), `${at}: so is a duel`, by("n-duel-0002"));
      chk(/^Best of three: you 1, .*KeenHeron 1\.$/.test(by("n-best-0003").note || ""), `${at}: a round of a best of three says where it stands`, by("n-best-0003"));
      chk(!/won/.test(by("n-tie-0004").score || "won"), `${at}: a tie has no winner`, by("n-tie-0004"));
      chk(by("n-hand-0005").score === null, `${at}: a handicap duel keeps its sentence, which no two speeds can say`, by("n-hand-0005"));
      chk(r.filter((x) => x.score).every((x) => x.quiet === "true" && x.left === 0), `${at}: the figures start under the name`, r.map((x) => x.left));
      await p.click("#inbox-list li:has(.inbox__report) .inbox__head");
      const l = await p.$$eval("#inbox-list li:has(.inbox__report):has(> [aria-expanded=true]) .inbox__report .glist__row", (els) => els.map((e) => ({ name: e.querySelector(".glist__label").firstChild.textContent, value: e.querySelector(".glist__value")?.textContent })));
      chk(l.length >= 5 && l[0].name === "Time typed" && l[1].value.endsWith(" of 7") && l.some((x) => x.name === "Best run"), `${at}: the field report is a name and a figure to a row`, l);
      chk((await lines(p, "#inbox-list li:has(> [aria-expanded=true]) .inbox__report .glist__value")).every((n) => n === 1) && !(await p.evaluate(() => document.documentElement.scrollWidth > innerWidth)), `${at}: each figure is on one line, and nothing runs wide`);
      await done();
    }
  },

  /* Number 7: your place on the leaderboards, with the gaps and the time
     left as figures. (check-ranked-cards holds number 4.) */
  async standing() {
    if (!ACCOUNTS) return;
    const { periodOf } = await import("../src/assets/js/engine/ranked.js");
    const WEEK = periodOf("week", NOW);
    const row = (rank, handle = `Typist${rank}`) => ({ rank, handle, wpm: 130 - rank * 2, acc: 97, consistency: 80, at: iso(1), layout: "qwerty", rankNo: 3, public: false, pic: null, proof: "p" });
    const board = (rank) => (u) => ({ board: "time-60", period: u.searchParams.get("period") || WEEK, layout: null, entries: Array.from({ length: 30 }, (_, i) => row(i + 1, i + 1 === rank ? ME : undefined)), total: 41, version: 2, now: iso(), resetsAt: iso(-50.5), ...(rank ? { me: row(rank, ME) } : {}) });
    for (const width of [320, 390, 1440]) for (const scheme of width === 390 ? ["light", "dark"] : ["light"]) for (const rank of [13, 4, 1, 0]) {
      const { p, done } = await open("/leaderboards/", { width, scheme, answers: { "/lb/time-60": board(rank), "/lb/mine": { now: iso(), entries: [] } } });
      await seen(p, "#lb-stand-main:not([hidden])");
      await p.waitForTimeout(200);
      const r = await p.evaluate(() => { const v = (e) => { if (!e || !e.getClientRects().length) return false; const b = e.getBoundingClientRect(); return b.width > 2 && b.height > 2; }; return { figs: [...document.querySelectorAll("#lb-stand-figs > div")].map((d) => `${d.querySelector("dt").textContent} ${d.querySelector("dd").textContent}`), gap: document.getElementById("lb-stand-gap").textContent, gapSeen: v(document.getElementById("lb-stand-gap")), reset: v(document.getElementById("lb-reset")), said: document.getElementById("lb-reset-said").textContent, wide: document.documentElement.scrollWidth > innerWidth }; });
      const want = { 13: ["To 12th 2.00 wpm", "To 10th 6.00 wpm", "Time left 2 d 2 h this week"], 4: ["To 3rd 2.00 wpm", "Time left 2 d 2 h this week"], 1: [], 0: [] }[rank];
      const at = `Leaderboards, ${width} px, ${scheme}, ${rank ? `${rank} of 41` : "no place"}`;
      chk(r.figs.join("|") === want.join("|"), `${at}: ${want.length ? "the gaps and the time left are figures" : "no figures"}`, r);
      chk(r.gapSeen === !want.length && r.reset === !want.length && !!r.gap && /^Resets /.test(r.said), `${at}: ${want.length ? "the sentence and the reset stay for a screen reader alone" : "the sentence and the reset are drawn as before"}`, r);
      chk(!r.wide && (await lines(p, "#lb-stand-figs dd > span")).every((n) => n === 1), `${at}: each figure on one line, nothing wide`);
      await done();
    }
  },

  /* Number 10: the site's book, a share and a lock. */
  async book() {
    if (!ACCOUNTS) return;
    const total = 140694;
    for (const width of [320, 390, 1440]) for (const scheme of width === 390 ? ["light", "dark"] : ["light"]) {
      const { p, done } = await open("/site-book/", { width, scheme, answers: { "/totals/book": { season: "2026-Q4", slug: "alice-in-wonderland", open: 2, typed: 23000, total, pct: 16, chapterPct: 40 } } });
      await seen(p, "[data-sb-figs]:not([hidden])");
      const r = await p.evaluate(() => { const rows = [...document.querySelectorAll("[data-sb-ch]")]; return { figs: document.querySelector("[data-sb-figs]").textContent, line: document.querySelector("[data-sb-line]").textContent, said: rows.slice(0, 4).map((x) => x.textContent.replace(/\s+/g, " ").trim()), icons: rows.map((x) => !!x.querySelector("[data-sb-state] svg")), left: new Set(rows.map((x) => Math.round(x.querySelector(".glist__label > :last-child").getBoundingClientRect().left))).size, wide: document.documentElement.scrollWidth > innerWidth }; });
      const at = `The site's book, ${width} px, ${scheme}`;
      chk(r.figs === "16%23,000/140,694 characters" && r.line === "16% of the book. 23,000 of 140,694 characters.", `${at}: the share is large, the sentence kept for a screen reader`, r);
      chk(/^Chapter 1, .*Done$/.test(r.said[0]) && /Open$/.test(r.said[2]) && /Not yet open$/.test(r.said[3]) && r.icons.join() === "true,true,false,true,true,true,true,true,true,true,true,true", `${at}: a check, Open, or a lock, each said in words`, r);
      chk(r.left === 1 && !r.wide, `${at}: the titles start on one line`, r);
      await done();
    }
  },

  /* Number 11: figures in Inter, and By kind of typing in two columns. */
  async figures() {
    for (const width of [390, 1440]) {
      const { p, done } = await open("/stats/#by-kind", { width, heavy: true });
      await seen(p, "#by-kind-list .fig-row__fig");
      const r = await p.evaluate(() => { const f = (e) => getComputedStyle(e).fontFamily, body = f(document.querySelector("#by-kind-title")), figs = [...document.querySelectorAll("#by-kind-list .fig-row__fig")], n = figs.map((e) => parseFloat(e.textContent)); return { row: document.querySelector("#by-kind-list .fig-row").innerText.replace(/\s+/g, " "), right: figs.map((e) => Math.round(e.getBoundingClientRect().right)), down: n.every((x, i) => !i || x <= n[i - 1]), tick: document.querySelectorAll("#by-kind-list .fig-bar u").length === n.length && !document.getElementById("by-kind-usual").hidden, odd: [...document.querySelectorAll(".stats-view .glist__value, .slow-keys__value, .fig-row__fig")].filter((e) => f(e) !== body).length }; });
      chk(/\d+ runs?, \d+% accuracy \d+\.\d\d wpm$/.test(r.row) && new Set(r.right).size === 1 && r.down && r.tick, `Stats, By kind, ${width} px: the fastest first, its runs and accuracy under its name, and a tick at the average`, r);
      chk(r.odd === 0, `Stats, ${width} px: every report's figures are in Inter`, `${r.odd} are not`);
      await done();
    }
  },

  /* Number 13: a lesson's pass mark. */
  async lesson() {
    for (const width of [320, 390, 1440]) for (const id of [1, 9]) {
      const { p, done } = await open(`/practice/?lesson=${id}`, { width });
      await seen(p, ".tt-lesson-pass b");
      const r = await p.evaluate(() => { const c = document.getElementById("tt-caption"), m = c.querySelector(".tt-lesson-pass"), a = c.getBoundingClientRect(), b = m.getBoundingClientRect(); return { said: m.querySelector(".sr-only").textContent, seen: [...m.querySelectorAll("[aria-hidden]")].map((x) => x.textContent).join(" "), right: Math.round(a.right - parseFloat(getComputedStyle(c).paddingRight) - b.right), wide: document.documentElement.scrollWidth > innerWidth }; });
      chk(/^Pass at \d+ wpm and \d+% accuracy\.$/.test(r.said) && /^To pass \d+ wpm \d+%$/.test(r.seen), `Lesson ${id}, ${width} px: two figures to see, and the sentence to hear`, r);
      chk(Math.abs(r.right) <= 1 && !r.wide && (await lines(p, ".tt-lesson-pass b")).every((n) => n === 1), `Lesson ${id}, ${width} px: at the end of the caption, on one line`, r);
      await done();
    }
    /* A lesson that is a passage has no keys beside the mark. */
    for (const width of [320, 390, 1440]) {
      const { p, done } = await open("/practice/?lesson=150", { width });
      await seen(p, ".tt-lesson-pass b");
      const r = await p.evaluate(() => { const c = document.getElementById("tt-caption"), m = c.querySelector(".tt-lesson-pass"); return { alone: c.children.length === 1, left: m.getBoundingClientRect().left - c.getBoundingClientRect().left, wide: document.documentElement.scrollWidth > innerWidth }; });
      chk(r.alone && Math.abs(r.left) <= 1 && !r.wide, `Lesson 150, ${width} px: alone in the caption, the mark starts where the text starts`, r);
      await done();
    }
  },

  /* The screens first seen after the fifteen: a vote's shares, an empty
     inbox, and the pages above with a browser's text at twice its size. */
  async unseen() {
    if (!ACCOUNTS) return;
    const { VOTES } = await import("../src/assets/js/votes/list.js"), R = await import("../src/assets/js/votes/rules.js");
    const v = R.publicVote(VOTES[0]), result = R.resultOf(VOTES[0], { qwerty: 100, dvorak: 13, colemak: 22, other: 8 });
    for (const scheme of ["light", "dark"]) {
      const { p, done } = await open("/board/vote/", { scheme, answers: { "/votes": { vote: v, open: false, result }, "/votes/me": { vote: v.id, voted: true, open: false } } });
      const there = await seen(p, ".board-vote__meter");
      const c = there && await p.evaluate(() => { const lum = (e) => { const x = document.createElement("canvas").getContext("2d", { willReadFrequently: true }); x.fillStyle = getComputedStyle(e).backgroundColor; x.fillRect(0, 0, 1, 1); const [r, g, b] = [...x.getImageData(0, 0, 1, 1).data].map((n) => { n /= 255; return n <= 0.04045 ? n / 12.92 : ((n + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; }; const m = document.querySelector(".board-vote__meter"), a = lum(m), b = lum(m.firstElementChild); return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05); });
      chk(c >= 7, `A vote's result, ${scheme}: the filled part of a bar stands out from the rest`, c);
      await done();
    }
    {
      const { p, done } = await open("/you/inbox/", { answers: { "/inbox": { notices: [], prefs: {}, unseen: 0 }, "/inbox/count": { unseen: 0, groups: 0 } } });
      const there = await seen(p, ".inbox__empty");
      const x = there && await p.evaluate(() => { const r = document.createRange(); r.selectNodeContents(document.querySelector(".inbox__empty")); return Math.round(r.getBoundingClientRect().left - document.querySelector("#inbox-list").getBoundingClientRect().left); });
      chk(x === 16, "An empty inbox: its words start where the lines around them do", x);
      await done();
    }
    {
      const { p, done } = await open("/you/inbox/", { answers: { "/inbox": { notices: [{ id: "n-ask-00001", kind: "friend_ask", from: "BraveFinch", fromRankNo: 3, pic: null, at: iso(2), seen: true, data: {}, reply: null, canReply: false }], prefs: {}, unseen: 0 }, "/inbox/count": { unseen: 0, groups: 0 } } });
      await seen(p, "#inbox-list .inbox__head");
      await p.click("#inbox-list .inbox__head");
      const y = await p.$$eval("#inbox-list .inbox__body > *", (els) => els.filter((e) => e.getClientRects().length && e.getBoundingClientRect().width > 1).map((e) => { const r = e.getBoundingClientRect(); return Math.round((r.top + r.bottom) / 2); }));
      chk(y.length >= 4 && Math.max(...y) - Math.min(...y) <= 6, "A friend request, 390 px: the picture and its buttons are on one line", y);
      await done();
    }
  },
  /* Ideas A, B and C (plans/small-details.md, "The screens seen later"):
     what a round earned as one list, Accept as a friend request's main
     button, and the support page with no contents list. The support pages
     are built only while giving is switched on, so their source is read,
     and the pages too when this build has them. */
  async chosen() {
    for (const [width, scheme] of [[390, "light"], [390, "dark"], [1440, "light"], [1440, "dark"]]) {
      const { p, done } = await open("/practice/game/", { width, scheme });
      const r = await p.evaluate(() => {
        const ul = document.getElementById("gx-end-ach"), icon = '<svg class="icon" width="22" height="22" viewBox="0 0 24 24"></svg>';
        ul.innerHTML = ["First round. Finish a round of any game.", "Word catcher. Catch 50 words in one round of Catch the Word.", "Fifty in a row. Catch 50 words in a row in Catch the Word."].map((t) => `<li>${icon}<span>${t}</span></li>`).join("");
        for (let e = ul; e; e = e.parentElement) { e.hidden = false; if (getComputedStyle(e).display === "none") e.style.display = "block"; }
        const c = (e) => getComputedStyle(e), li = [...ul.children], b = li.map((e) => e.getBoundingClientRect()), u = ul.getBoundingClientRect();
        return { ground: c(ul).backgroundColor !== c(ul.closest("#gx-end")).backgroundColor && !/, 0\)$/.test(c(ul).backgroundColor), tops: li.map((e) => parseFloat(c(e).borderTopWidth)), sides: li.map((e) => parseFloat(c(e).borderLeftWidth) + parseFloat(c(e).borderRightWidth) + parseFloat(c(e).borderBottomWidth)), touch: b.every((x, i) => !i || Math.abs(x.top - b[i - 1].bottom) < 1), inside: b.every((x) => x.left >= u.left && x.right <= u.right + 1), wide: document.documentElement.scrollWidth > innerWidth };
      });
      chk(r.ground && r.tops[0] === 0 && r.tops.slice(1).every((n) => n > 0) && r.sides.every((n) => n === 0) && r.touch && r.inside && !r.wide, `A round's end, ${width} px, ${scheme}: what it earned is one list, a line between its rows`, r);
      await done();
    }
    if (ACCOUNTS) for (const width of [390, 1440]) for (const scheme of ["light", "dark"]) {
      const { p, done } = await open("/you/inbox/", { width, scheme, answers: { "/inbox": { notices: [{ id: "n-ask-00001", kind: "friend_ask", from: "BraveFinch", fromRankNo: 3, pic: null, at: iso(2), seen: true, data: {}, reply: null, canReply: false }], prefs: {}, unseen: 0 }, "/inbox/count": { unseen: 0, groups: 0 } } });
      await seen(p, "#inbox-list .inbox__head");
      await p.click("#inbox-list .inbox__head");
      const r = await p.evaluate(() => { const [a, d] = ["accept", "decline"].map((n) => document.querySelector(`[data-action="${n}"]`)), x = a.getBoundingClientRect(), y = d.getBoundingClientRect(), bg = (e) => getComputedStyle(e).backgroundColor; return { main: a.classList.contains("btn--primary") && !d.classList.contains("btn--primary") && bg(a) !== bg(d), beside: Math.abs(x.top - y.top) < 1 && y.left > x.right, tall: Math.min(x.height, y.height) }; });
      chk(r.main && r.beside && r.tall >= 44, `A friend request, ${width} px, ${scheme}: Accept is the main button, Decline beside it`, r);
      await done();
    }
    const { readFileSync } = await import("node:fs"), src = (f) => readFileSync(new URL(`../src/${f}`, import.meta.url), "utf8");
    chk(/^\s*noToc: true,$/m.test(src("support.njk")) && /<h2 class="gift-other" id="other-ways-to-help">/.test(src("support.njk")), "The support page asks for no contents list, and its heading keeps its address");
    chk(/<a class="btn btn--primary" href="\/">\{\{ T\.back \}\}<\/a>/.test(src("support-thanks.njk")), "The page after a gift: the way back is a button");
    if ((await fetch(`${B}/support/`, { method: "HEAD" })).ok) for (const width of [390, 1440]) for (const scheme of ["light", "dark"]) {
      const { p, done } = await open("/support/", { width, scheme });
      const r = await p.evaluate(() => ({ toc: !!document.querySelector(".article-toc"), first: document.querySelector("main .article-body").firstElementChild.querySelector("h1") !== null, id: !!document.getElementById("other-ways-to-help"), wide: document.documentElement.scrollWidth > innerWidth }));
      await p.goto(`${B}/support/thanks/`, { waitUntil: "load" });
      const b = await box(p, '.gift-page a.btn[href="/"]');
      chk(!r.toc && r.first && r.id && !r.wide && b.height >= 44 && (await lines(p, '.gift-page a.btn[href="/"]'))[0] === 1, `The support pages, ${width} px, ${scheme}: no contents list, and one button back to typing`, { ...r, h: b.height });
      await done();
    }
  },

  /* An address that names an entry of an older day. */
  async named() {
    const { p, done } = await open("/changelog/");
    await seen(p, ".changelog__entry:not([hidden])");
    /* An older day's, past the ninth of its day: neither the page nor the
       day's first draw holds it. */
    const id = "release-880";
    for (const how of ["opened", "followed"]) {
      if (how === "opened") await p.goto("about:blank"); else { await p.goto(`${B}/changelog/`); await seen(p, ".changelog__entry:not([hidden])"); }
      await p.goto(`${B}/changelog/#${id}`, { waitUntil: "load" });
      await p.waitForSelector(`#${id}:target`, { timeout: 10000 }).catch(() => {});
      await p.waitForTimeout(200);
      const top = await p.evaluate((i) => { const e = document.getElementById(i); return e && !e.hidden ? Math.round(e.getBoundingClientRect().top) : null; }, id);
      chk(id && top !== null && top >= 0 && top < 400, `What's new: the address of an entry far down the list, ${how}, shows that entry`, { id, top });
    }
    await done();
  },
  async large() {
    const urls = ["/changelog/", "/riddles/", "/challenges/", "/stats/#by-kind", ...(ACCOUNTS ? ["/leaderboards/", "/site-book/", "/you/inbox/", "/ranked/"] : [])];
    for (const url of urls) {
      const { p, done } = await open(url, { heavy: true, answers: ACCOUNTS ? { "/totals/book": { season: "2026-Q4", slug: "alice-in-wonderland", open: 2, typed: 23000, total: 140694, pct: 16, chapterPct: 40 }, "/inbox": { notices: [], prefs: {}, unseen: 0 }, "/inbox/count": { unseen: 0, groups: 0 } } : null });
      const c = await p.context().newCDPSession(p);
      await c.send("Page.enable");
      await c.send("Page.setFontSizes", { fontSizes: { standard: 32, fixed: 26 } });
      await p.reload({ waitUntil: "load" });
      await p.waitForTimeout(1200);
      const r = await p.evaluate(() => {
        /* The box of the words a person sees, without those for a screen reader. */
        const text = (e) => { const b = { left: Infinity, top: Infinity, right: -Infinity, bottom: -Infinity }, w = document.createTreeWalker(e, NodeFilter.SHOW_TEXT); for (let t; (t = w.nextNode());) { if (!t.data.trim() || t.parentElement.closest(".visually-hidden, .sr-only") || t.parentElement.getBoundingClientRect().width < 3) continue; const g = document.createRange(); g.selectNodeContents(t); const x = g.getBoundingClientRect(); b.left = Math.min(b.left, x.left); b.top = Math.min(b.top, x.top); b.right = Math.max(b.right, x.right); b.bottom = Math.max(b.bottom, x.bottom); } return b; };
        const wide = [...document.querySelectorAll(".page-title__heading, main .btn, main .glist__label, main .glist__value, main .lc-meta > span, .changelog__no, .tab-bar__label")].filter((e) => { if (!e.getClientRects().length || e.getBoundingClientRect().width < 3) return false; for (let a = e; a; a = a.parentElement) if (/auto|scroll/.test(getComputedStyle(a).overflowX)) return false; return text(e).right > innerWidth + 1; }).map((e) => e.textContent.trim().slice(0, 40));
        const h = document.querySelector(".page-title__heading"), t = h && text(h), acts = [...document.querySelectorAll(".page-title__actions > *")].filter((e) => e.getClientRects().length).map((e) => (e.matches(".btn") ? e : e.querySelector("svg") || e).getBoundingClientRect());
        const over = !!t && acts.some((b) => b.left < t.right - 1 && b.right > t.left + 1 && b.top < t.bottom - 6 && b.bottom > t.top + 6);
        return { root: getComputedStyle(document.documentElement).fontSize, wide: wide.slice(0, 5), over };
      });
      chk(r.root === "32px" && !r.wide.length && !r.over, `${url}, 390 px, text at twice its size: nothing runs off the page, and the title keeps clear of its buttons`, r);
      await done();
    }
  },
};

/* Three parts at a time, each one's lines kept together. */
const queue = Object.entries(PARTS).filter(([name]) => !ONLY.length || ONLY.includes(name));
await Promise.all([0, 1, 2].map(async () => {
  for (let next; (next = queue.shift());) {
    const said = [];
    await kept.run(said, async () => { try { await next[1](); } catch (e) { chk(false, `${next[0]} ran to its end`, String(e).slice(0, 300)); } });
    console.log(`\n${next[0]}\n${said.join("\n")}`);
  }
}));
chk(!errors.length, "no page error", errors.join(" | "));
await browser.close();
console.log(failed ? `\n${failed} check(s) failed.` : "\nEvery small detail is set as the plan says.");
process.exit(failed ? 1 : 0);
