#!/usr/bin/env node
/* A ranked run's results card (the owner, December 22, 2026). Its place is
   its verdict, under the speed:

     A. "1st this week. Verified on the 15-second board." stands right under
        the speed, and the rating's line under the figures. Nothing on the
        card moves when the answer comes, on a phone or a wide screen.
     B. The order of the Tab key is the order on the screen. See the board is
        after Next run and Share.
     C. The card does not also say how much of the board the run beat. On
        another card that line leaves your own entry out, and the counts
        kept from before a post are asked for again.
     D. The line that comes late has room only where it will fit.
     E. The Daily has one Share, with the picture of the day in its sheet, and
        its picture says only what is true of a mistake put right.
     F. Type today's duel is a button beside See the board, and is there with
        the card.
     G. The run just above (plans/competing.md, release 2): the line under
        the figures names it, "1.20 wpm from SwiftHeron.". When the answer
        came before the card, Race stands after See the board, and A presses
        it, which asks for that run's recording; a refusal is said on the
        card and the button can be pressed again. When the answer comes
        late the line gains the sentence, no button arrives, and nothing
        moves. Nothing is cut at 320 px.

   The account service is a stand-in, answered here; nothing leaves the
   machine. Usage: BASE_URL=http://127.0.0.1:PORT npm run results-ranked */
import { chromium } from "./lib/gate-browser.mjs";
import { rankedText, dailySeed, useRankedWords } from "../src/assets/js/engine/ranked.js";

const B = process.env.BASE_URL || "";
let pass = 0, fail = 0;
const chk = (ok, label, detail = "") => {
  if (ok) pass++; else fail++;
  console.log(`  ${ok ? "PASS" : "FAIL"}  ${label}${!ok && detail !== "" ? "\n        " + String(detail).slice(0, 500) : ""}`);
};

console.log("\n## The words and the counts");
const P = await import("../src/assets/js/lb/percentile.js");
{
  const two = { total: 2, bands: [[60, 1], [90, 1]] };
  chk(P.percentBelow(two, 90.4, 90.4) === 100, "C. the faster of two is faster than everyone else there", String(P.percentBelow(two, 90.4, 90.4)));
  chk(P.percentBelow({ total: 1, bands: [[90, 1]] }, 95, 90.4) === null, "C. alone on the board, there is nobody to be faster than");
  chk(P.percentBelow(two, 75) === 50, "C. someone not on the board is counted against all of it");
  const pic = await import("../src/assets/js/share/daily-picture.js");
  const t = "the cat", fixed = pic.wordBlocks(t, t.split(""), []);
  chk(fixed.every(Boolean) && !/clean|missed/.test(pic.LEGEND) && /left right/.test(pic.LEGEND), "E. a mistake put right leaves its word filled, and the picture's line says so", pic.LEGEND);
}
if (!B) { console.log(`\n${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0); }

const home = await (await fetch(`${B}/practice/`)).text();
const API = ((/<meta[^>]*gt-api[^>]*>/.exec(home) || [""])[0].match(/https?:\/\/[^\s"'>]+/) || [""])[0];
if (!API) {
  console.log("\n(accounts off: there are no ranked runs in this build)");
  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
}

const browser = await chromium.launch();
const cors = { "access-control-allow-origin": new URL(B).origin, "access-control-allow-credentials": "true", "access-control-allow-headers": "Content-Type", "access-control-allow-methods": "GET,POST,PUT,DELETE" };
const WEEK = (await import("../src/assets/js/engine/ranked.js")).periodOf("week", Date.now());
const today = new Date().toISOString().slice(0, 10);

/* `answer` is what the service says of a run; it is held back `wait` ms, so
   the card can be read before and after. */
async function open(path, { width = 390, wait = 1200, first = true, duel = false, above = "", spread = [[60, 1], [250, 1]] } = {}) {
  const ctx = await browser.newContext({ viewport: { width, height: 844 }, isMobile: width < 500, hasTouch: width < 500, serviceWorkers: "block", reducedMotion: "reduce" });
  const p = await ctx.newPage();
  p.errs = []; p.spreads = 0; p.proofs = [];
  p.on("pageerror", (e) => p.errs.push(String(e).slice(0, 200)));
  const me = { id: "u-1", handle: "QuietOtter" };
  await p.route(`${API}/**`, async (r) => {
    const req = r.request(), u = new URL(req.url());
    const json = (body, status = 200) => r.fulfill({ status, contentType: "application/json", headers: cors, body: JSON.stringify(body) }).catch(() => {});
    if (req.method() === "OPTIONS") return r.fulfill({ status: 204, headers: cors });
    if (u.pathname === "/auth/me") return json({ user: me, expiresAt: new Date(Date.now() + 864e5).toISOString() });
    if (u.pathname === "/lb/ticket") {
      const board = JSON.parse(req.postData() || "{}").board, now = Date.now();
      return json({ ticket: `t-${now}.sig`, seed: board === "daily" ? dailySeed(today) : 4242, board, period: "all", posting: true, issuedAt: new Date(now).toISOString(), expiresAt: new Date(now + 6e5).toISOString() });
    }
    if (u.pathname === "/lb/submit") {
      const b = JSON.parse(req.postData() || "{}"), c = b.claimed || {};
      const mine = { wpm: c.wpm, raw: c.raw, acc: c.acc }, best = first ? mine : { ...mine, wpm: 163.2 };
      await new Promise((ok) => setTimeout(ok, wait));
      /* `above`: somebody stands just ahead on this week's board. */
      const w = (window, period) => ({ window, period, rank: above && window === "week" ? 2 : 1, best, improved: first, ...(above && window === "week" ? { above: { handle: above, wpm: Number(best.wpm) + 1.2 } } : {}) });
      return json({ accepted: true, rank: 1, best, improved: first, computed: { ...mine, ms: 21345 }, board: b.board, period: "all", windows: b.board === "daily" ? [w("day", today)] : [w("all", "all"), w("week", WEEK)],
        ...(b.board === "words-10" ? {} : { rating: { runPlace: first ? 1 : 2, added: first ? 80 : 47, improved: true, points: 880 } }) });
    }
    if (/\/spread$/.test(u.pathname)) { p.spreads++; return json({ total: spread.length, bands: spread }); }
    if (/^\/lb\/[^/]+\/proof\//.test(u.pathname)) { p.proofs.push(u.pathname + u.search); return json({ error: "not_found", message: "That run is no longer on the board." }, 404); }
    if (u.pathname === "/duels/daily") return json(duel ? { typed: false, ready: true } : { none: true });
    return json({ error: "not_found", message: "No such endpoint." }, 404);
  });
  await p.goto(`${B}/privacy/`, { waitUntil: "load" });
  await p.evaluate((s) => localStorage.setItem("tt:session.v1", s), JSON.stringify({ user: me, expiresAt: new Date(Date.now() + 864e5).toISOString(), lastVerifiedAt: new Date().toISOString() }));
  await p.goto(B + path, { waitUntil: "load" });
  return p;
}
const type = async (p, { wrongAt = [] } = {}) => {
  await p.waitForFunction(() => window.__tt && window.__tt.host.dataset.state === "ready" && !window.__tt.finished && !/^Loading/.test(document.getElementById("tt-hint").textContent), null, { timeout: 20000 });
  await p.click("#tt-stage").catch(() => {});
  const t = await p.evaluate(() => (Array.isArray(window.__tt.target) ? window.__tt.target.join(" ") : window.__tt.target));
  let n = 11, i = 0;
  for (const c of t) {
    if (await p.evaluate(() => window.__tt.finished)) break;
    n = (n * 1103515245 + 12345) % 2147483648;
    if (wrongAt.includes(i)) { await p.keyboard.type(c === "x" ? "q" : "x"); await p.waitForTimeout(80); await p.keyboard.press("Backspace"); await p.waitForTimeout(80); }
    await p.keyboard.type(c);
    await p.waitForTimeout(50 + (n % 60));
    i++;
  }
  await p.waitForSelector("#tt-results:not([hidden])", { timeout: 25000 });
};
/* Where everything on the card stands. */
const places = (p) => p.evaluate(() => {
  const at = (s) => { const e = document.querySelector(s); if (!e || !e.checkVisibility()) return null; const r = e.getBoundingClientRect(); return Math.round(r.top + scrollY); };
  const t = (s) => { const e = document.querySelector(s); return e ? e.textContent.replace(/\s+/g, " ").trim() : ""; };
  const v = document.getElementById("tt-ranked-verdict");
  return {
    state: v ? v.dataset.state : "", verdict: t("#tt-ranked-verdict"), note: t("#tt-ranked-rating"), setup: t("#tt-setup-line"),
    title: at("#tt-results .results__title"), verdictAt: at("#tt-ranked-verdict"), noteAt: at("#tt-ranked-rating"),
    fixed: { title: at("#tt-results .results__title"), side: at("#tt-results .results__side"), earned: at("#tt-results [data-earned-slot]"), details: at("#tt-results .results__details") },
    side: at("#tt-results .results__side"), usual: !!document.getElementById("tt-verdict"), beat: !!document.getElementById("tt-percentile"),
    eyebrow: !!document.querySelector("#tt-results .ranked-result__eyebrow"), wide: document.documentElement.scrollWidth > innerWidth,
  };
});
const posted = (p) => p.waitForFunction(() => (document.getElementById("tt-ranked-verdict") || { dataset: {} }).dataset.state === "posted", null, { timeout: 15000 }).catch(() => {});

const runs = [
  ...[390, 1440].map((width) => ({ width, first: true })),
  { width: 390, first: false },
];
const ranked = runs.map(async ({ width, first }) => {
  /* Held well past the second a card waits for it. */
  const p = await open("/practice/?ranked=words-50", { width, first, wait: 4000 });
  await type(p);
  await p.waitForTimeout(350);
  const a = await places(p);
  await posted(p);
  await p.waitForTimeout(400);
  const b = await places(p), at = `at ${width} px`;
  chk(a.state === "posting" && a.verdict === "Posting to the 50-word board…", `A. ${at}, while it is sent the verdict says so`, JSON.stringify(a));
  chk(b.verdict === (first ? "1st this week. Verified on the 50-word board." : "Your best this week is still faster: 163.20 wpm, 1st. Verified on the 50-word board."), `A. ${at}, then its place, or the best that stands, and Verified`, b.verdict);
  chk(b.title < b.verdictAt && b.verdictAt < b.side && b.side < b.noteAt && !b.eyebrow && !b.usual, `A. ${at}, the speed is first, the place under it, the rating under the figures`, JSON.stringify(b));
  chk(b.note === (first ? "+80 to your rating, your best run. Your time: 0:21.345." : "+47 to your rating, your 2nd best run. Your time: 0:21.345."), `A. ${at}, the rating and the exact time are one line`, b.note);
  chk(b.setup === "Ranked · 50 words", `A. ${at}, the line over the speed says the run is ranked`, b.setup);
  /* A run that earned a rating leaves the note Compete's page reads, so its card is there at the next visit (pages/compete-stand.js). */
  const stand = await p.evaluate(() => localStorage.getItem("gt:stand"));
  chk(stand === JSON.stringify({ id: "u-1", kind: "plain" }), `A. ${at}, a rated run leaves the note that Compete's page keeps room by`, stand);
  chk(JSON.stringify(a.fixed) === JSON.stringify(b.fixed) && !b.wide, `A. ${at}, nothing moves when the answer comes (${first ? "a new best" : "a slower run"})`, JSON.stringify([a.fixed, b.fixed]));
  chk(!b.beat && p.spreads === 0, `C. ${at}, the card says its place, and not how much of the board it beat`, `${b.beat} ${p.spreads}`);
  if (first) {
    await p.waitForSelector("#tt-results:not([data-guard])", { timeout: 9000 }).catch(() => {});
    const order = await p.evaluate(() => [...document.querySelectorAll("#tt-results .results__actions > *")].filter((e) => e.checkVisibility() && e.tabIndex >= 0).map((e) => { const r = e.getBoundingClientRect(); return { t: (e.querySelector(".results__btn-label") || e).textContent.trim(), k: Math.round(r.top) * 10000 + Math.round(r.left) }; }));
    chk(order.map((x) => x.t).join() === "Next run,Share,See the board" && order.every((x, i) => !i || order[i - 1].k < x.k), `B. ${at}, Tab goes Next run, Share, See the board, as the eye does`, JSON.stringify(order));
  }
  chk(!p.errs.length, `no error on the page ${at}`, p.errs.join(" | "));
  await p.context().close();
});

const counts = (async () => {
  /* The counts after a post, on another card in the same tab: a ranked run of
     ten words, then a plain one. */
  const p = await open("/practice/?mode=words&words=10", { width: 1440, wait: 50, spread: [[2, 1], [350, 1]] });
  await p.evaluate((b) => { localStorage.removeItem("gt:qualifying-tickets"); sessionStorage.setItem("tt:lb-spread", b); }, JSON.stringify({ "words-10|all": { at: Date.now(), s: { total: 0, bands: [] } }, "time-60|all": { at: Date.now(), s: { total: 0, bands: [] } } }));
  await p.goto(`${B}/practice/?ranked=words-10`, { waitUntil: "load" });
  await type(p); await posted(p); await p.waitForTimeout(200);
  const v = await places(p);
  chk(v.verdict === "1st this week. Posted to the 10-word board.", "A. a board that is not rated says Posted, and not Verified", v.verdict);
  const kept = await p.evaluate(() => Object.keys(JSON.parse(sessionStorage.getItem("tt:lb-spread") || "{}")));
  chk(kept.join() === "time-60|all", "C. a post drops the counts kept for that board, and no other", kept.join());
  await p.context().close();
})();
/* G. The run just above. */
const aboveRuns = [[390, 50], [320, 50], [1440, 50], [390, 4000]].map(async ([width, wait]) => {
  const p = await open("/practice/?ranked=words-50", { width, wait, above: "SwiftHeron" });
  await type(p);
  await p.waitForTimeout(350);
  const a = await places(p);
  await posted(p);
  await p.waitForTimeout(400);
  const b = await places(p), late = wait > 1000, at = `at ${width} px${late ? ", the answer late" : ""}`;
  chk(b.verdict === "2nd this week. Verified on the 50-word board.", `G. ${at}, the place is the board's`, b.verdict);
  chk(b.note === "+80 to your rating, your best run. Your time: 0:21.345. 1.20 wpm from SwiftHeron.", `G. ${at}, the line names the run just above`, b.note);
  await p.waitForSelector("#tt-results:not([data-guard])", { timeout: 9000 }).catch(() => {});
  const acts = await p.evaluate(() => [...document.querySelectorAll("#tt-results .results__actions > *")].filter((e) => e.checkVisibility() && e.tabIndex >= 0).map((e) => { const r = e.getBoundingClientRect(), l = e.querySelector(".results__btn-label") || e; return { t: l.textContent.trim(), k: Math.round(r.top) * 10000 + Math.round(r.left), cut: l.scrollWidth > l.clientWidth + 1 || r.right > innerWidth + 1, h: Math.round(r.height) }; }));
  if (late) {
    chk(acts.map((x) => x.t).join() === "Next run,Share,See the board", `G. ${at}, no button arrives after the card`, acts.map((x) => x.t).join());
    chk(JSON.stringify(a.fixed) === JSON.stringify(b.fixed) && !b.wide, `G. ${at}, nothing moves`, JSON.stringify([a.fixed, b.fixed]));
  } else {
    chk(acts.map((x) => x.t).join() === "Next run,Share,See the board,Race SwiftHeron" && acts.every((x, i) => !i || acts[i - 1].k < x.k), `G. ${at}, Race stands after See the board, in the order of the Tab key`, JSON.stringify(acts));
    chk(acts.every((x) => !x.cut && x.h >= 44) && !b.wide, `G. ${at}, no button is cut or under 44 px, and the page is not wider than the screen`, JSON.stringify(acts));
    if (width === 1440) {
      await p.keyboard.press("a");
      await p.waitForFunction(() => /no longer on the board/.test((document.getElementById("tt-ranked-rating") || {}).textContent || ""), null, { timeout: 8000 }).catch(() => {});
      const after = await p.evaluate(() => ({ note: document.getElementById("tt-ranked-rating").textContent.replace(/\s+/g, " ").trim(), off: document.getElementById("tt-ranked-race").disabled }));
      chk(p.proofs.length === 1 && p.proofs[0] === `/lb/words-50/proof/SwiftHeron?period=${encodeURIComponent(WEEK)}`, "G. A asks for the recording of that run, on the board and week the card shows", p.proofs.join());
      chk(/no longer on the board/.test(after.note) && !after.off, "G. a refusal is said on the card, and Race can be pressed again", JSON.stringify(after));
    }
  }
  chk(!p.errs.length, `no error on the page ${at} (the run above)`, p.errs.join(" | "));
  await p.context().close();
});
await Promise.all([...ranked, counts, ...aboveRuns]);
const room = (async () => {
  /* The room for a late line. */
  const read = async (width, spread) => {
    const p = await open("/practice/?mode=words&words=25", { width, spread });
    /* A ticket would make it a ranked run's card: this one is signed out. */
    await p.evaluate(() => localStorage.removeItem("tt:session.v1"));
    await p.evaluate((s) => sessionStorage.setItem("tt:lb-spread", s), JSON.stringify({ "words-25|all": { at: Date.now(), s: { total: spread.length, bands: spread } } }));
    /* A best already set, so no other late line is due. */
    await p.goto(`${B}/practice/?mode=words&words=25`, { waitUntil: "load" });
    await type(p); await p.waitForTimeout(900);
    if (spread.length) await p.waitForSelector("#tt-percentile:not(:empty)", { state: "attached", timeout: 8000 }).catch(() => {});
    const d = await p.evaluate(() => { const s = document.querySelector("#tt-results [data-late]"), l = document.getElementById("tt-percentile"); return { room: !!s, filled: !!(s && s.textContent.trim()), line: l ? l.textContent.trim() : "", best: !!document.querySelector("#tt-results .results__pr") }; });
    await p.context().close();
    return d;
  };
  const [none, some] = await Promise.all([read(1440, []), read(1440, [[2, 1], [350, 1]])]);
  chk(none.best || !none.room, "D. a board known to be empty keeps no empty line", JSON.stringify(none));
  chk(some.filled && some.line === "Faster than 50% of the people on the 25-word board.", "D. a board with people on it fills its line", JSON.stringify(some));
})();
await Promise.all([room, ...[390, 1440].map(async (width) => {
  const p = await open("/practice/?ranked=daily", { width, duel: true, wait: 600 });
  await type(p, { wrongAt: [3, 11, 20] });
  await p.waitForTimeout(250);
  const early = await p.evaluate(() => ({ duel: !!document.getElementById("tt-ranked-duel"), top: Math.round(document.querySelector("#tt-results .results__title").getBoundingClientRect().top + scrollY) }));
  await posted(p);
  await p.waitForSelector("#tt-results:not([data-guard])", { timeout: 9000 }).catch(() => {});
  await p.waitForTimeout(500);
  const c = await p.evaluate(() => ({ names: [...document.querySelectorAll("#tt-results .results__actions > *")].filter((e) => e.checkVisibility()).map((e) => (e.querySelector(".results__btn-label") || e).textContent.trim()), verdict: document.getElementById("tt-ranked-verdict").textContent.trim(), duelIn: !!document.querySelector(".results__actions > #tt-ranked-duel"), top: Math.round(document.querySelector("#tt-results .results__title").getBoundingClientRect().top + scrollY) }));
  const at = `at ${width} px`;
  chk(c.names.join() === "Next run,Share,See the board,Type today's duel", `E, F. ${at}, the Daily has one Share, and Type today's duel after See the board`, c.names.join());
  chk(early.duel && c.duelIn && early.top === c.top, `F. ${at}, the duel's button is there with the card, and moves nothing`, JSON.stringify([early, c.top]));
  chk(/^1st today\. Verified on the daily board\.$/.test(c.verdict), `A. ${at}, the Daily's place`, c.verdict);
  await p.click("#tt-share");
  await p.waitForSelector("dialog[open] #tt-daily-share", { state: "attached", timeout: 9000 }).catch(() => {});
  const item = await p.evaluate(() => { const b = document.getElementById("tt-daily-share"); if (!b) return null; const d = b.closest("details"); if (d) d.open = true; Object.defineProperty(navigator, "canShare", { value: undefined, configurable: true }); return b.textContent.trim(); });
  chk(item === "Share the day's picture", `E. ${at}, its Share offers the day's picture`, String(item));
  if (item) {
    await p.click("dialog[open] [data-share-more]").catch(() => {});
    await p.waitForTimeout(400);
    await p.click("#tt-daily-share");
    await p.waitForSelector("#daily-share[open]", { timeout: 12000 }).catch(() => {});
    await p.waitForTimeout(500);
    const s = await p.evaluate(() => {
      const d = document.getElementById("daily-share"); if (!d || !d.open) return null;
      const box = d.querySelector(".dialog__body").getBoundingClientRect(), img = d.querySelector("img");
      const rows = [...d.querySelectorAll(".glist__row")].map((r) => { const i = r.querySelector("svg").getBoundingClientRect(), g = document.createRange(); g.selectNodeContents(r.querySelector(".glist__label")); const t = [...g.getClientRects()].pop(), b = r.getBoundingClientRect(); return { level: Math.abs((i.top + i.bottom) / 2 - (t.top + t.bottom) / 2) < 8, inside: b.left >= box.left - 1 && b.right <= box.right + 1, h: Math.round(b.height), top: Math.round(b.top), bottom: Math.round(b.bottom) }; });
      const about = d.querySelector("#daily-share-about").getBoundingClientRect();
      return { sheets: document.querySelectorAll("dialog[open]").length, alt: img && img.alt, rows, clear: about.bottom <= rows[0].top + 1 };
    });
    chk(!!s && s.sheets === 1 && s.clear && s.rows.length === 3 && s.rows.every((r, i) => r.level && r.inside && r.h >= 44 && (!i || r.top >= s.rows[i - 1].bottom - 1)), `E. ${at}, the picture's sheet: one sheet, each icon level with its words, no text over another`, JSON.stringify(s));
    chk(!!s && /words left right\.$/.test(s.alt || ""), `E. ${at}, its words say what the blocks say`, s && s.alt);
  }
  chk(!p.errs.length, `no error on the Daily's card ${at}`, p.errs.join(" | "));
  await p.context().close();
})]);

await browser.close();
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
