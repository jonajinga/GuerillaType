#!/usr/bin/env node
/* The header's section panels and the phone menu must fit the window
   and scroll (plans/navigation.md, phases 2 and 3).

   The old panels were a fixed 760px tall with overflow:hidden, anchored
   below a 58px header -- so they needed 818px of viewport before they
   fit. On a 1440x768 laptop 71px of every panel hung below the fold with
   no way to reach it. The new panels are as tall as their links and no
   taller; past the window they scroll, with fade cues that show only
   when there is more. The phone menu scrolls as one sheet, so a
   landscape phone reaches every link (the old drawer's list was 0 to
   45 px tall there).

   Header panels at 1440x768, 1440x600, 1024x600, 768x1024 (touch) and
   844x390 (touch, a landscape phone wide enough for the header). The
   phone menu at 568x320 and 740x360 (touch).

   Usage: BASE_URL=http://127.0.0.1:PORT node scripts/check-nav-scroll.mjs */
import { chromium } from "./lib/gate-browser.mjs";

const B = process.env.BASE_URL || "http://localhost:8765";
let pass = 0, fail = 0;
const chk = (ok, n, x = "") => { console.log(`  ${ok ? "PASS" : "FAIL"}  ${n}${x ? "  " + x : ""}`); ok ? pass++ : fail++; };

process.on("unhandledRejection", (e) => {
  console.log(`  FAIL  unhandled rejection — ${e?.message ?? e}`);
  console.log("\nRUN ABORTED — counts below are partial.");
  process.exit(1);
});

/* Service worker blocked: pwa.js reloads on controllerchange, and a
   reload landing mid-measurement rebuilds the DOM under it. */
const b = await chromium.launch();

const PANEL_SIZES = [
  { width: 1440, height: 768 }, { width: 1440, height: 600 }, { width: 1024, height: 600 },
  { width: 768, height: 1024, touch: true }, { width: 844, height: 390, touch: true },
];
for (const size of PANEL_SIZES) {
  const label = `${size.width}x${size.height}`;
  const ctx = await b.newContext({ viewport: { width: size.width, height: size.height }, hasTouch: !!size.touch, isMobile: !!size.touch, serviceWorkers: "block" });
  const p = await ctx.newPage();
  p.on("pageerror", (e) => console.log("  PAGEERROR:", String(e).slice(0, 140)));
  await p.goto(B + "/about/", { waitUntil: "domcontentloaded" });
  await p.waitForSelector(".section-nav__button", { timeout: 20000 }).catch(() => {});
  const buttons = await p.$$(".section-nav__button");
  chk(buttons.length === 4, `${label}: the four section buttons`, `${buttons.length}`);

  let clipped = 0, outside = 0, unreachable = 0, cueWrong = 0, tooTall = 0, checked = 0;
  for (const t of buttons) {
    await t.click();
    await p.waitForTimeout(160);
    const r = await p.evaluate(() => {
      const panel = document.querySelector(".section-nav__item[data-open='true'] [data-section-panel]");
      if (!panel) return null;
      const box = panel.getBoundingClientRect();
      const links = [...panel.querySelectorAll(".section-panel__link")].filter((a) => !a.closest("[hidden]"));
      const max = panel.scrollHeight - panel.clientHeight;
      const before = { over: panel.dataset.overflowing, top: panel.dataset.atTop, end: panel.dataset.atEnd };
      /* No taller than its links: the panel's own height is its content's
         height, or the window's cap when that is smaller. */
      const cs = getComputedStyle(panel);
      const inner = panel.querySelector(".section-panel__groups").getBoundingClientRect().height;
      const fitsContent = box.height <= inner + parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom) + 2;
      panel.scrollTop = max;
      const last = links[links.length - 1];
      const lb = last ? last.getBoundingClientRect() : null;
      return {
        below: Math.round(box.bottom - window.innerHeight),
        outside: box.left < -1 || box.right > document.documentElement.clientWidth + 1,
        overflows: max > 1,
        fitsContent,
        before,
        lastVisible: lb ? (lb.bottom <= Math.min(window.innerHeight, box.bottom) + 1 && lb.top >= box.top - 1) : true,
      };
    });
    if (!r) continue;
    checked++;
    if (r.below > 0) clipped++;
    if (r.outside) outside++;
    if (!r.lastVisible) unreachable++;
    if (!r.fitsContent) tooTall++;
    // The cue attributes must reflect reality: overflowing panels start
    // at the top and not at the end; non-overflowing ones claim neither.
    if (r.overflows) { if (r.before.over !== "true" || r.before.top !== "true" || r.before.end === "true") cueWrong++; }
    else if (r.before.over === "true") cueWrong++;
    await p.keyboard.press("Escape");
    await p.waitForTimeout(60);
  }
  chk(checked === 4, `${label}: every panel opens on a click`, `${checked}`);
  chk(clipped === 0, `${label}: no panel hangs below the window`, `${clipped} clipped`);
  chk(outside === 0, `${label}: every panel stays inside the window sideways`, `${outside} outside`);
  chk(tooTall === 0, `${label}: no panel is taller than its links`, `${tooTall} too tall`);
  chk(unreachable === 0, `${label}: every link reachable by scrolling`, `${unreachable} unreachable`);
  chk(cueWrong === 0, `${label}: scroll cues match reality`, `${cueWrong} wrong`);
  await ctx.close();
}

for (const size of [{ width: 568, height: 320 }, { width: 740, height: 360 }]) {
  const label = `${size.width}x${size.height}`;
  const ctx = await b.newContext({ viewport: size, hasTouch: true, isMobile: true, serviceWorkers: "block" });
  const p = await ctx.newPage();
  await p.goto(B + "/about/", { waitUntil: "domcontentloaded" });
  const btn = await p.waitForSelector("#header-menu", { state: "visible", timeout: 10000 }).catch(() => null);
  chk(!!btn, `${label}: the header's Menu button shows`);
  if (!btn) { await ctx.close(); continue; }
  await btn.click();
  await p.waitForTimeout(250);
  const r = await p.evaluate(() => {
    const m = document.getElementById("phone-menu");
    const box = m.getBoundingClientRect();
    const scrolls = m.scrollHeight > m.clientHeight;
    m.scrollTop = m.scrollHeight;
    const last = [...m.querySelectorAll(".phone-menu__link, [data-theme-switch]")].pop();
    const lb = last.getBoundingClientRect();
    const top = m.querySelector(".phone-menu__top").getBoundingClientRect();
    return { open: m.open, fills: box.height >= window.innerHeight - 1, scrolls, lastVisible: lb.bottom <= window.innerHeight + 1 && lb.top >= top.bottom - 1, topStays: top.top >= -1 && top.top <= 1 };
  });
  chk(r.open && r.fills, `${label}: the phone menu opens and fills the screen`);
  chk(r.scrolls && r.lastVisible, `${label}: the whole menu scrolls, down to its last row`);
  chk(r.topStays, `${label}: its top row stays put while it scrolls`);
  await ctx.close();
}

await b.close();
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
