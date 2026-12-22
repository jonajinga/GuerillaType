#!/usr/bin/env node
/* Nothing moves when the fonts arrive (8 November 2026). The release
   checks found the typing test moving by up to 0.08 on a first visit
   (check-alignment's book page at 1220 to 1920 px, check-combinations'
   quote at 320 px): the page draws in size-matched fallbacks and the
   fonts swap in after the first frame (base.njk). Each line of the
   monospace typing text is as wide in either font. A book page or a
   quote is typed in the same typing font (the owner's answer 9 of 14
   November 2026). Settings may ask for it in the book face, EB Garamond,
   a proportional font that no fallback breaks where it does; that face
   never swaps: it has EB Garamond from its first frame on a return
   visit (a page the site's service worker controls), and the fallback
   for the whole of a first visit (tokens.css, --font-book).

     A. A first visit, with every font file 1.5 s late: the practice page
        in book, quote and words modes, on a phone (the CPU four times
        slower) and at computer widths, loads with layout shifts adding
        up to less than 0.005, measured until the fonts are in. The page
        asks for no book face for the text (the optional one stays
        unrequested), so nothing loads early to slow the first paint.
     B. The next visit, once the service worker is running and the fonts
        are cached: again less than 0.005, and a book or a quote is
        drawn in the typing font, as a word test is.
     C. A book page with EB Garamond chosen for typing, on a phone and at
        a computer width: on a visit without the service worker, with
        the fonts late, under 0.005 and drawn in the size-matched
        fallback the whole time; once the service worker runs, under
        0.005 and drawn in EB Garamond ("EB Garamond GT Text") from the
        start.

   Usage: BASE_URL=http://127.0.0.1:PORT node scripts/check-font-shift.mjs
          (npm run font-shift; needs _site served, an OG_SKIP=1 build is fine) */
import { chromium } from "./lib/gate-browser.mjs";

const B = process.env.BASE_URL || "http://localhost:8765";
const LATE = 1500;
let pass = 0, fail = 0;
function chk(ok, label, detail = "") {
  if (ok) pass++; else fail++;
  console.log(`  ${ok ? "PASS" : "FAIL"}  ${label}${detail !== "" ? "  " + String(detail).slice(0, 400) : ""}`);
}

const PHONE_UA = "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1";
const SIZES = [
  { name: "320 px phone", w: 320, h: 640, phone: true },
  { name: "390 px phone", w: 390, h: 844, phone: true },
  { name: "768 px tablet", w: 768, h: 1024, phone: true },
  { name: "1220 px", w: 1220, h: 900 },
  { name: "1440 px", w: 1440, h: 900 },
  { name: "1920 px", w: 1920, h: 1080 },
];
const MODES = [
  ["book", "/practice/?book=princess-of-mars&ch=0&page=0", true],
  ["quote", "/practice/?mode=quote&quote=daily", true],
  ["words", "/practice/?mode=words&words=25", false],
];

/* Every layout shift, with what moved. */
const OBSERVE = () => {
  window.__ls = [];
  try {
    new PerformanceObserver((list) => {
      for (const e of list.getEntries()) {
        if (e.hadRecentInput) continue;
        window.__ls.push({
          v: e.value, t: Math.round(e.startTime),
          src: (e.sources || []).map((s) => {
            const n = s.node;
            const name = !n ? "?" : n.nodeType === 1 ? (n.id ? "#" + n.id : n.tagName.toLowerCase() + "." + String(n.className || "").split(" ")[0]) : "#text";
            return `${name} ${Math.round(s.previousRect.x)},${Math.round(s.previousRect.y)}->${Math.round(s.currentRect.x)},${Math.round(s.currentRect.y)}`;
          }).slice(0, 3).join(", "),
        });
      }
    }).observe({ type: "layout-shift", buffered: true });
  } catch {}
};
const sum = (a) => a.reduce((n, e) => n + e.v, 0);
const top = (a) => a.slice().sort((x, y) => y.v - x.v).slice(0, 2).map((e) => `${e.v.toFixed(4)} @${e.t}ms ${e.src}`).join(" | ");

/* Hold every request for the site's own font files for LATE ms, through
   the DevTools protocol: a Playwright route would turn off the HTTP
   cache for the whole context, and B needs it. */
async function holdFonts(ctx, p) {
  const cdp = await ctx.newCDPSession(p);
  cdp.on("Fetch.requestPaused", (e) => {
    setTimeout(() => cdp.send("Fetch.continueRequest", { requestId: e.requestId }).catch(() => {}), LATE);
  });
  await cdp.send("Fetch.enable", { patterns: [{ urlPattern: "*/assets/fonts/*" }] });
  return cdp;
}

/* Loaded, the page's own engine on its text, and every font the page
   asked for in: then a second more for anything they move. */
async function settle(p) {
  await p.waitForFunction(() => window.__tt && window.__tt.target && document.querySelector("#tt-text .tt-char"), null, { timeout: 30000 });
  await p.waitForFunction(() => document.fonts.status === "loaded" && [...document.fonts].some((f) => f.family.replace(/["']/g, "") === "Inter GT" && f.status === "loaded"), null, { timeout: 30000 }).catch(() => {});
  await p.waitForTimeout(1000);
}

const read = (p) => p.evaluate(() => {
  const ch = document.querySelector("#tt-text.tt-text--reader .tt-char");
  /* The face the text is drawn in: the first family of its stack. */
  const face = (fam) => [...document.fonts].filter((f) => f.family.replace(/["']/g, "") === fam).map((f) => f.status);
  return {
    ls: window.__ls || [],
    reader: !!ch,
    boxFont: ch ? getComputedStyle(ch).fontFamily.split(",")[0].replace(/["']/g, "").trim() : "",
    textFace: face("EB Garamond GT Text"),
    interIn: face("Inter GT").includes("loaded"),
  };
});

const browser = await chromium.launch();
for (const size of SIZES) {
  console.log(`\n${size.name}${size.phone ? ", the CPU four times slower" : ""}`);
  for (const [name, url, reader] of MODES) {
    const ctx = await browser.newContext(size.phone
      ? { viewport: { width: size.w, height: size.h }, isMobile: true, hasTouch: true, deviceScaleFactor: 2, userAgent: PHONE_UA }
      : { viewport: { width: size.w, height: size.h } });
    await ctx.addInitScript(OBSERVE);
    const errs = [];

    /* A. A first visit, the fonts late. */
    const p = await ctx.newPage();
    p.on("pageerror", (e) => errs.push(String(e).slice(0, 160)));
    const hold = await holdFonts(ctx, p);
    const cpu = size.phone ? await ctx.newCDPSession(p) : null;
    if (cpu) await cpu.send("Emulation.setCPUThrottlingRate", { rate: 4 });
    await p.goto(B + url, { waitUntil: "load", timeout: 60000 });
    await settle(p);
    const a = await read(p);
    chk(a.interIn && sum(a.ls) < 0.005, `A. ${name}, a first visit with the fonts ${LATE / 1000} s late: layout shift under 0.005`,
      `${sum(a.ls).toFixed(4)}${a.interIn ? "" : " (Inter never arrived)"} ${top(a.ls)}`);
    if (reader) chk(a.reader && a.textFace.length > 0 && a.textFace.every((s) => s === "unloaded"),
      `A. ${name}: the text asks for no book face on a first visit`, JSON.stringify({ stack: a.boxFont, textFace: a.textFace }));
    await hold.send("Fetch.disable").catch(() => {});
    /* A return visit: the service worker is running, as it is after any
       visit that lasted a few seconds. */
    await p.evaluate(() => navigator.serviceWorker && navigator.serviceWorker.ready).catch(() => {});
    if (cpu) await cpu.send("Emulation.setCPUThrottlingRate", { rate: 1 });
    await p.close();

    /* B. The next visit, the fonts cached. */
    const p2 = await ctx.newPage();
    p2.on("pageerror", (e) => errs.push(String(e).slice(0, 160)));
    await p2.goto(B + url, { waitUntil: "load", timeout: 60000 });
    await settle(p2);
    const b = await read(p2);
    chk(sum(b.ls) < 0.005, `B. ${name}, the next visit: layout shift under 0.005`, `${sum(b.ls).toFixed(4)} ${top(b.ls)}`);
    if (reader) chk(/^JetBrains Mono/.test(b.boxFont) && !b.textFace.includes("loaded"),
      `B. ${name}: the text is in the typing font, as a test's`, JSON.stringify({ stack: b.boxFont, textFace: b.textFace }));
    chk(errs.length === 0, `${name}: no page errors`, errs.join(" | "));
    await ctx.close();
  }
}
/* C. EB Garamond chosen for typing (Settings > Font for books and long
   texts). The choice is made on another page first, so the visit that
   is measured in C1 has the service worker blocked: the page is not one
   it controls, as on a first visit. */
const BOOK = "/practice/?book=princess-of-mars&ch=0&page=0";
async function chooseBookFace(p) {
  await p.goto(B + "/privacy/", { waitUntil: "load", timeout: 60000 });
  await p.evaluate(async () => {
    const m = await import("/assets/js/profiles.js");
    m.updateActive((prof) => { prof.preferences = prof.preferences || {}; prof.preferences.readingFont = "site"; return prof; });
    /* As Settings does: put it on the page, which keeps the copy the
       next page's first paint reads (look.js, tt:look). */
    const w = await import("/assets/js/util/pref-write.js");
    w.applyPreference("readingFont");
  });
}
for (const size of SIZES.filter((x) => x.w === 390 || x.w === 1440)) {
  console.log(`\nC. EB Garamond chosen, ${size.name}`);
  const opts = size.phone
    ? { viewport: { width: size.w, height: size.h }, isMobile: true, hasTouch: true, deviceScaleFactor: 2, userAgent: PHONE_UA }
    : { viewport: { width: size.w, height: size.h } };
  const errs = [];
  /* C1. No service worker: the fallback, the fonts late. */
  const c1 = await browser.newContext({ ...opts, serviceWorkers: "block" });
  await c1.addInitScript(OBSERVE);
  const p0 = await c1.newPage();
  await chooseBookFace(p0);
  await p0.close();
  const p1 = await c1.newPage();
  p1.on("pageerror", (e) => errs.push(String(e).slice(0, 160)));
  const hold = await holdFonts(c1, p1);
  await p1.goto(B + BOOK, { waitUntil: "load", timeout: 60000 });
  await settle(p1);
  const a = await read(p1);
  chk(sum(a.ls) < 0.005, `C1. a book page in EB Garamond, a visit without the service worker, the fonts late: layout shift under 0.005`, `${sum(a.ls).toFixed(4)} ${top(a.ls)}`);
  chk(a.boxFont === "EB Garamond FB Georgia" && a.textFace.every((x) => x === "unloaded"),
    "C1. drawn in the size-matched fallback, the book face never asked for", JSON.stringify({ stack: a.boxFont, textFace: a.textFace }));
  await hold.send("Fetch.disable").catch(() => {});
  await c1.close();
  /* C2. The service worker running and the fonts cached. */
  const c2 = await browser.newContext(opts);
  await c2.addInitScript(OBSERVE);
  const q0 = await c2.newPage();
  await chooseBookFace(q0);
  await q0.evaluate(() => navigator.serviceWorker && navigator.serviceWorker.ready).catch(() => {});
  /* One visit to the page fetches the face, as any visit would. */
  await q0.goto(B + BOOK, { waitUntil: "load", timeout: 60000 });
  await settle(q0);
  await q0.close();
  const q1 = await c2.newPage();
  q1.on("pageerror", (e) => errs.push(String(e).slice(0, 160)));
  await q1.goto(B + BOOK, { waitUntil: "load", timeout: 60000 });
  await settle(q1);
  const b = await read(q1);
  chk(sum(b.ls) < 0.005, "C2. the next visit: layout shift under 0.005", `${sum(b.ls).toFixed(4)} ${top(b.ls)}`);
  chk(b.boxFont === "EB Garamond GT Text" && b.textFace.includes("loaded"), "C2. drawn in EB Garamond from the start", JSON.stringify({ stack: b.boxFont, textFace: b.textFace }));
  chk(errs.length === 0, "C. no page errors", errs.join(" | "));
  await c2.close();
}

await browser.close();
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
