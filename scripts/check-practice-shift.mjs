#!/usr/bin/env node
/* Nothing moves on the typing test (the owner's request of 1 November
   2026: "remove layout shift to the maximum extent possible", on "/"
   and "/practice/" in every variant and every state), and the fewer
   parts that made it possible.

     A. Loading. Every variant (the plain test, a lesson with drawn keys,
        a lesson that sets its text, a challenge, a drill, today's quote,
        a passage of dialogue (release 82), a dictionary entry (release 90), a book page, a text of your own, words, zen, adaptive, tape), on
        a phone (390x844, the CPU four times slower and a slow
        connection) and a computer (1440x900): the layout shifts the
        browser reports while the page loads add up to less than 0.01.
     B. The states of a run, on a phone and a computer: the first keys,
        the restart prompt (Tab), its going away, pausing and resuming,
        and the results card. None of
        them moves the text, and none adds a layout shift. The restart
        prompt floats over the line above the text, where it shows.
     C. The phone sheet opens and closes without moving the page.
     D. Ready before the modules: with every script module blocked, a
        lesson, a challenge, today's quote and a book page still show
        their title, their caption and (the quote, the book page, a
        lesson's set text) their text, from the data the page asked
        for; and once the modules run, the title and caption are the
        same words.
     E. Fewer parts: a variant has at most one line above its text (the
        title), the way back is in the test bar, and the rest is in one
        caption under the text.
     F. The results card holds still after it shows (the owner, December
        7, 2026), above all when the run sets a personal best with the
        effects on: a first 15-second test, the CPU four times slower, on
        a phone and a computer. With accounts, the board's, the site's
        and the percentile's answers are held back about 1.5 seconds. From
        the moment the card shows until four seconds after the last late
        answer, the layout shifts add up to at most 0.01, and the speed
        does not move by more than a pixel.

   Usage: BASE_URL=http://127.0.0.1:PORT node scripts/check-practice-shift.mjs
          (npm run practice-shift; needs _site served, an OG_SKIP=1 build is fine) */
import { chromium } from "./lib/gate-browser.mjs";

const B = process.env.BASE_URL || "http://localhost:8765";
let pass = 0, fail = 0;
function chk(ok, label, detail = "") {
  if (ok) pass++; else fail++;
  console.log(`  ${ok ? "PASS" : "FAIL"}  ${label}${detail !== "" ? "  " + String(detail).slice(0, 300) : ""}`);
}

const DESK = { viewport: { width: 1440, height: 900 } };
const PHONE = {
  viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2,
  userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1",
};
const VARIANTS = [
  ["home", "/"],
  ["practice", "/practice/"],
  ["lesson 1", "/practice/?lesson=1"],
  ["lesson 150 (set text)", "/practice/?lesson=150"],
  ["challenge", "/practice/?challenge=sprint&mode=time&duration=60"],
  ["drill", "/practice/?drill=home-row"],
  ["today's quote", "/practice/?mode=quote&quote=daily"],
  /* Dialogue (release 82): a passage drawn by the early script, as a
     quote is. */
  ["dialogue", "/practice/?mode=dialogue&dialogue=medium"],
  /* Dictionary (release 90): an entry drawn by the early script. */
  ["dictionary", "/practice/?mode=dictionary&dictionary=medium"],
  ["book page", "/practice/?book=pride-and-prejudice&ch=0&page=0"],
  ["your text", "CUSTOM"],
  ["words", "/practice/?mode=words&words=25"],
  ["zen", "/practice/?mode=zen"],
  ["adaptive", "/practice/?mode=adaptive"],
  ["tape", "/practice/?mode=tape&duration=30"],
];

/* Every layout shift, with what moved. */
const OBSERVE = () => {
  window.__ls = [];
  try {
    new PerformanceObserver((list) => {
      for (const e of list.getEntries()) {
        window.__ls.push({
          v: e.value, t: Math.round(e.startTime), input: e.hadRecentInput,
          src: (e.sources || []).map((s) => {
            const n = s.node;
            const name = !n ? "?" : n.nodeType === 1 ? (n.id ? "#" + n.id : n.tagName.toLowerCase() + "." + String(n.className || "").split(" ")[0]) : "#text";
            return `${name} ${Math.round(s.previousRect.y)}->${Math.round(s.currentRect.y)}`;
          }).slice(0, 3).join(", "),
        });
      }
    }).observe({ type: "layout-shift", buffered: true });
  } catch {}
};
const take = (p) => p.evaluate(() => { const a = window.__ls || []; window.__ls = []; return a; });
const sum = (a) => a.reduce((n, e) => n + e.v, 0);
const top = (a) => a.slice().sort((x, y) => y.v - x.v).slice(0, 2).map((e) => `${e.v.toFixed(4)} ${e.src}`).join(" | ");
const ready = (p) => p.waitForFunction(() => window.__tt && window.__tt.target && document.querySelector("#tt-text .tt-char"), null, { timeout: 30000 });
const textTop = (p) => p.evaluate(() => Math.round(document.getElementById("tt-text").getBoundingClientRect().top + scrollY));

async function customPath(p) {
  await p.goto(B + "/custom/", { waitUntil: "load" });
  await p.waitForFunction(() => { try { return (JSON.parse(localStorage.getItem("tt:custom-texts") || "[]") || []).some((x) => x.sample); } catch { return false; } }, null, { timeout: 20000 }).catch(() => {});
  const id = await p.evaluate(() => { try { return (JSON.parse(localStorage.getItem("tt:custom-texts") || "[]") || []).find((x) => x.sample).id; } catch { return ""; } });
  return `/practice/?mode=custom&custom=${encodeURIComponent(id)}&seg=0`;
}

const browser = await chromium.launch();
/* SHIFT_ONLY=F runs only the results card's state while it is worked on. */
const only = process.env.SHIFT_ONLY || "";

/* ── A, B, C ───────────────────────────────────────────────────── */
for (const [vpName, vp] of only && only !== "ABC" ? [] : [["phone", PHONE], ["computer", DESK]]) {
  console.log(`\nA and B. On a ${vpName}`);
  for (const [name, path0] of VARIANTS) {
    const ctx = await browser.newContext(vp);
    await ctx.addInitScript(OBSERVE);
    const p = await ctx.newPage();
    const errs = [];
    p.on("pageerror", (e) => errs.push(String(e).slice(0, 160)));
    const path = path0 === "CUSTOM" ? await customPath(p) : path0;
    let cdp = null;
    if (vpName === "phone") {
      cdp = await ctx.newCDPSession(p);
      await cdp.send("Network.enable");
      await cdp.send("Network.emulateNetworkConditions", { offline: false, latency: 150, downloadThroughput: 1.6 * 1024 * 1024 / 8, uploadThroughput: 750 * 1024 / 8 });
      await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
    }
    await p.goto(B + path, { waitUntil: "load", timeout: 60000 });
    await ready(p);
    await p.waitForTimeout(vpName === "phone" ? 3500 : 1500);
    const load = await take(p);
    chk(sum(load) < 0.01, `A. ${name}: loading shifts less than 0.01`, `${sum(load).toFixed(4)} ${top(load)}`);
    if (cdp) {
      await cdp.send("Emulation.setCPUThrottlingRate", { rate: 1 });
      await cdp.send("Network.emulateNetworkConditions", { offline: false, latency: 0, downloadThroughput: -1, uploadThroughput: -1 });
    }
    // The states of a run. Only for a few variants, which between them
    // hold every kind of surface (three lines, a long text, tape).
    if (["practice", "lesson 1", "book page", "tape"].includes(name)) {
      if (vpName === "phone") await p.tap("#tt-text").catch(() => {});
      const states = [];
      const state = async (label, fn) => {
        await take(p);
        const t0 = await textTop(p);
        await fn();
        await p.waitForTimeout(600);
        const ls = await take(p);
        const t1 = await textTop(p);
        states.push({ label, shift: sum(ls), free: sum(ls.filter((e) => !e.input)), moved: t1 - t0, top: top(ls) });
      };
      const target = await p.evaluate(() => window.__tt.target);
      await state("the first keys", () => p.keyboard.type(target.slice(0, 5), { delay: 60 }));
      await state("the restart prompt", () => p.keyboard.press("Tab"));
      const prompt = await p.evaluate(() => {
        const el = document.querySelector("#tt-stage .tt-restart-prompt");
        const cs = getComputedStyle(el);
        return { text: el.textContent, shown: cs.display !== "none", position: cs.position };
      });
      chk(prompt.shown && /Press Enter to restart/.test(prompt.text) && prompt.position === "absolute",
        `B. ${name}: the restart prompt shows, floating`, JSON.stringify(prompt));
      await state("the prompt going", () => p.keyboard.type(target[5] || "a"));
      await state("pause", () => p.evaluate(() => { window.__tt._lastTypedAt = 0; window.ttPause(); }));
      await state("resume", () => p.evaluate(() => window.ttPause()));
      /* The on-screen keyboard is a setting now (1 November 2026), read as a
         test starts, so it never appears or goes in the middle of one. */
      /* The card takes the text's place, so the page below it can come
         up (after a long text, the footer comes into view): that follows
         the key that ended the run, and the browser does not count it as
         a shift. Nothing else may move. */
      await state("the results card", async () => {
        await p.keyboard.press("Escape");
        await p.waitForSelector("#tt-results:not([hidden]):not([data-guard])", { timeout: 10000 });
      });
      for (const s of states) {
        const card = s.label === "the results card";
        chk((card || s.moved === 0) && (card ? s.free : s.shift) < 0.001, `B. ${name}: ${s.label} moves nothing`, `moved ${s.moved}px, shift ${s.shift.toFixed(4)} (without a key just before it ${s.free.toFixed(4)}) ${s.top}`);
      }
    }
    if (vpName === "phone" && name === "practice") {
      await p.evaluate(() => window.ttRestart());
      await ready(p);
      await p.waitForTimeout(800);
      await take(p);
      await p.tap("#tt-mode-summary");
      await p.waitForTimeout(400);
      const open = await take(p);
      await p.keyboard.press("Escape");
      await p.waitForTimeout(600);
      const closed = await take(p);
      chk(sum(open) + sum(closed) < 0.001, "C. the phone sheet opens and closes without moving the page", `${sum(open).toFixed(4)} ${sum(closed).toFixed(4)}`);
    }
    chk(errs.length === 0, `${name} on a ${vpName}: no page errors`, errs.join(" | "));
    await ctx.close();
  }
}

/* ── D, E ──────────────────────────────────────────────────────── */
console.log("\nD and E. Before the modules, and the parts of each variant");
const read = (p) => p.evaluate(() => {
  const heads = [...document.querySelectorAll("header.tt-head")];
  const cap = document.getElementById("tt-caption");
  const back = document.getElementById("tt-back-link");
  const bar = document.getElementById("tt-bar");
  return {
    heads: heads.map((h) => h.textContent.replace(/\s+/g, " ").trim()),
    lines: heads.map((h) => Math.round(h.getBoundingClientRect().height / parseFloat(getComputedStyle(h.querySelector("h2")).lineHeight))),
    // What the caption shows: less what only a screen reader hears (a
    // lesson's fingers, added once the layouts module has loaded).
    caption: cap && !cap.hidden ? (() => { const c = cap.cloneNode(true); c.querySelectorAll(".sr-only").forEach((n) => n.remove()); return [...c.children].map((s) => s.textContent.replace(/\s+/g, " ").trim()).join(" / "); })() : "",
    captionUnder: cap && !cap.hidden ? cap.getBoundingClientRect().top >= document.getElementById("tt-text").getBoundingClientRect().bottom - 1 : null,
    back: back && !back.hidden ? back.textContent.trim() : "",
    backInBar: !!(back && bar.contains(back)),
    text: [...document.querySelectorAll("#tt-text .tt-char")].map((e) => (e.classList.contains("tt-char--space") ? " " : e.textContent)).join(""),
  };
});
for (let [name, path, wantText] of only && only !== "DE" ? [] : [
  ["a lesson", "/practice/?lesson=9", false],
  ["a lesson that sets its text", "/practice/?lesson=150", true],
  ["a challenge", "/practice/?challenge=sprint&mode=time&duration=60", false],
  ["today's quote", "/practice/?mode=quote&quote=daily", true],
  /* A passage of dialogue by its id (release 82), the first of the
     first work in its first file, so both visits type the same one. */
  ["a passage of dialogue", "DIALOGUE", true],
  /* Today's word from the dictionary (release 90): the same on both
     visits, as today's quote is. */
  ["today's word", "/practice/?mode=dictionary&dictionary=today", true],
  ["a book page", "/practice/?book=pride-and-prejudice&ch=0&page=0", true],
]) {
  if (path === "DIALOGUE") {
    /* Its first work's first passage (engine/dialogue.js: "c.p.nB", its
       id "<slug>.<c>.<p>"; release 266). */
    const w = await fetch(B + "/data/dialogue/0.json").then((r) => r.json()).then((f) => f.works[0]).catch(() => null);
    const m = w && /^(\d+)\.(\d+)\./.exec(String(w.x));
    path = m ? `/practice/?mode=dialogue&did=${encodeURIComponent(`${w.s}.${m[1]}.${m[2]}`)}` : "/practice/?mode=dialogue";
  }
  for (const [vpName, vp] of [["phone", PHONE], ["computer", DESK]]) {
    const ctx = await browser.newContext(vp);
    const p = await ctx.newPage();
    await p.route("**/assets/js/**", (r) => r.abort());
    await p.goto(B + path, { waitUntil: "load" });
    await p.waitForTimeout(1200);
    const early = await read(p);
    await p.unroute("**/assets/js/**");
    await ctx.close();
    const ctx2 = await browser.newContext(vp);
    const p2 = await ctx2.newPage();
    await p2.goto(B + path, { waitUntil: "load" });
    await ready(p2);
    await p2.waitForTimeout(600);
    const late = await read(p2);
    await ctx2.close();
    const hasTitle = name !== "today's quote" && name !== "a passage of dialogue" && name !== "today's word";
    chk((hasTitle ? early.heads.length === 1 && early.heads[0].length > 1 : early.heads.length === 0) && early.caption.length > 0,
      `D. ${name} on a ${vpName}: with no modules, the title and caption are there`, JSON.stringify({ heads: early.heads, caption: early.caption }));
    if (wantText) chk(early.text.length > 10, `D. ${name} on a ${vpName}: and the text`, early.text.slice(0, 60));
    chk(JSON.stringify(early.heads) === JSON.stringify(late.heads), `D. ${name} on a ${vpName}: the modules draw the same title`, JSON.stringify([early.heads, late.heads]));
    chk(early.caption === late.caption, `D. ${name} on a ${vpName}: and the same caption`, JSON.stringify([early.caption, late.caption]));
    if (wantText && name !== "a lesson") chk(early.text === late.text, `D. ${name} on a ${vpName}: and type the very text drawn first`, `${early.text.length} vs ${late.text.length}`);
    chk(late.heads.length <= 1 && late.lines.every((n) => n === 1), `E. ${name} on a ${vpName}: one line above the text, at most`, JSON.stringify(late.lines));
    // Today's quote, opened from the menu, came from nowhere in particular.
    if (name === "today's quote" || name === "a passage of dialogue" || name === "today's word") chk(late.back === "", `E. ${name} on a ${vpName}: no way back for a test that came from the menu`, late.back);
    else chk(late.backInBar && /^Back to /.test(late.back), `E. ${name} on a ${vpName}: the way back is in the test bar`, late.back);
    chk(late.captionUnder === true, `E. ${name} on a ${vpName}: the rest is one caption under the text`, late.caption);
  }
}

/* ── F ─────────────────────────────────────────────────────────── */
console.log("\nF. The results card, a personal best with effects");
for (const [vpName, vp] of only && only !== "F" ? [] : [["phone", PHONE], ["computer", DESK]]) {
  const ctx = await browser.newContext({ ...vp, serviceWorkers: "block" });
  await ctx.addInitScript(OBSERVE);
  await ctx.addInitScript(() => {
    /* When the card shows, and where the speed stands from then on. */
    window.__shown = 0; window.__tops = [];
    const loop = () => {
      const card = document.getElementById("tt-results");
      if (card && !card.hidden && !card.hasAttribute("data-guard")) {
        if (!window.__shown) window.__shown = performance.now();
        const t = card.querySelector(".results__title");
        if (t) { const y = Math.round((t.getBoundingClientRect().top + scrollY) * 10) / 10; if (!window.__tops.length || window.__tops[window.__tops.length - 1] !== y) { window.__tops.push(y); window.__topAt = (window.__topAt || []).concat(Math.round(performance.now() - window.__shown)); } }
      }
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  });
  const replies = [];
  let answer = 0;
  const p = await ctx.newPage();
  const errs = [];
  p.on("pageerror", (e) => errs.push(String(e).slice(0, 160)));
  await p.goto(B + "/practice/?mode=time&duration=15", { waitUntil: "load", timeout: 60000 });
  const api = await p.evaluate(() => { const m = document.querySelector('meta[name="gt-api"]'); return m ? m.getAttribute("content") : ""; });
  if (api) {
    const origin = new URL(api).origin;
    /* The account service answers every question about a first test
       late, as a slow connection does: the day's count of personal
       bests, the site's totals and the board's spread. */
    await ctx.route((u) => u.origin === origin, async (route) => {
      const url = new URL(route.request().url());
      const cors = { "Access-Control-Allow-Origin": "*" };
      if (route.request().method() === "OPTIONS") return route.fulfill({ status: 204, headers: { ...cors, "Access-Control-Allow-Headers": "*", "Access-Control-Allow-Methods": "*" } });
      await new Promise((r) => setTimeout(r, 1500));
      replies.push(Date.now());
      let body = {};
      if (/\/totals\/pb$/.test(url.pathname)) body = { day: "x", pb: 42 };
      else if (/\/spread$/.test(url.pathname)) body = { total: 400, bands: Array.from({ length: 20 }, (_, i) => [i * 10, 20]) };
      else if (/\/totals\/run$/.test(url.pathname)) body = { ok: true };
      await route.fulfill({ status: 200, contentType: "application/json", headers: cors, body: JSON.stringify(body) });
    });
  }
  await p.reload({ waitUntil: "load", timeout: 60000 });
  await ready(p);
  const cdp = await ctx.newCDPSession(p);
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
  const target = await p.evaluate(() => window.__tt.target);
  const text = Array.isArray(target) ? target.join(" ") : String(target);
  await p.click("#tt-text", { position: { x: 12, y: 12 } }).catch(() => {});
  const end = Date.now() + 17000;
  for (let i = 0; Date.now() < end && i < text.length; i++) {
    if (await p.evaluate(() => { const c = document.getElementById("tt-results"); return !!c && !c.hidden; })) break;
    await p.keyboard.type(text[i], { delay: 70 });
  }
  await p.waitForSelector("#tt-results:not([hidden]):not([data-guard])", { timeout: 30000 });
  /* Until four seconds after the last late answer (at least six seconds). */
  const t0 = Date.now();
  while (Date.now() - t0 < 6000 || (replies.length && Date.now() - Math.max(...replies) < 4000)) await p.waitForTimeout(250);
  const got = await p.evaluate(() => {
    const after = window.__ls.filter((e) => e.t >= window.__shown - 2);
    const tops = window.__tops;
    return {
      shown: Math.round(window.__shown), pb: !!document.querySelector("#tt-results .results__pr"),
      fx: !!document.querySelector("#tt-results .results__fx, .fx-best"),
      late: [...document.querySelectorAll("#tt-percentile, #tt-not-alone")].map((n) => n.textContent.trim()),
      shifts: after, move: tops.length ? Math.max(...tops) - Math.min(...tops) : -1, steps: tops.map((y, i) => `${y}@${(window.__topAt || [])[i]}ms`).join(" "),
    };
  });
  const s = sum(got.shifts);
  chk(got.pb, `F. ${vpName}: the run set a personal best`, JSON.stringify({ pb: got.pb, replies: replies.length }));
  if (api) chk(got.late.length === 2 && got.late.some((t) => /others? .*personal best today/.test(t)) && got.late.some((t) => /^Faster than/.test(t)), `F. ${vpName}: the late lines did arrive`, JSON.stringify(got.late));
  chk(s <= 0.01, `F. ${vpName}: the card shifts at most 0.01 from showing to the last late answer`, `${s.toFixed(4)} ${top(got.shifts)}${api ? ` (${replies.length} late answers)` : " (no accounts)"}`);
  chk(got.move >= 0 && got.move <= 1, `F. ${vpName}: the speed does not move by more than a pixel`, `${got.move}px: ${got.steps}`);
  chk(errs.length === 0, `F. ${vpName}: no page errors`, errs.join(" | "));
  await ctx.close();
}

await browser.close();
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
