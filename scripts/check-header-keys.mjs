#!/usr/bin/env node
/* The header's keys (the owner's choice of December 23, 2026: board 1 in
   art/header-keys, "keys when touched"). From 768 px, in the build it is
   given (release-check runs it in both):

     A. At rest the header is quiet: no name and no tool looks like a key,
        but for the section this page is in, which is down.
     B. The pointer brings a button up as a key, and so does the focus,
        with its ring. A press puts it down at once, from the pointer's own
        press and not the click; it stays down 80 ms at the least and then
        comes up. A mouse that slides off lets it up, and may come back.
     C. A menu the pointer opened keeps its key up, one a press opened keeps
        it down, and the section this page is in never comes up.
     D. Nothing round a key moves, the header is 57 px tall in every state,
        no word is cut and no button lies on another, at six widths.
     E. With reduced motion, or Motion off, a key changes and does not move.
     F. On a phone the header has no keys.
     G. A word on a key has 4.5 to 1 in every theme.

   Usage: BASE_URL=http://127.0.0.1:PORT node scripts/check-header-keys.mjs
          (npm run header-keys; needs _site served, an OG_SKIP=1 build is fine) */
import { chromium } from "./lib/gate-browser.mjs";
import themes from "../src/_data/themes.js";

const B = process.env.BASE_URL || "http://localhost:8765";
let pass = 0, fail = 0;
function chk(ok, label, detail = "") {
  if (ok) pass++; else fail++;
  console.log(`  ${ok ? "PASS" : "FAIL"}  ${label}${detail !== "" ? "  " + String(detail).slice(0, 300) : ""}`);
}
const browser = await chromium.launch();
async function open(width, path = "/library/", more = {}) {
  const c = await browser.newContext({ viewport: { width, height: 800 }, serviceWorkers: "block", ...more });
  const p = await c.newPage();
  await p.goto(B + path, { waitUntil: "load" });
  await p.waitForFunction(() => document.querySelector(".section-nav__item[data-section=library] [data-section-button]")?.getAttribute("aria-current") === "true" || innerWidth < 768 || !location.pathname.startsWith("/library"));
  await p.waitForTimeout(600);
  return p;
}
const OTHER = "#section-button-learn", HERE = "#section-button-library", SEARCH = "#header-search", YOU = "#section-button-you";
/* How a button's key stands: how far moved, how much edge, and whether it has a cap. */
const key = (p, q) => p.evaluate((q) => { const e = document.querySelector(q), l = e.querySelector(".section-nav__label"), s = l ? getComputedStyle(l) : getComputedStyle(e, "::before"), v = getComputedStyle(e); return { y: s.translate === "none" ? 0 : Number(s.translate.split(" ")[1]?.replace("px", "") || 0), edge: parseFloat(v.getPropertyValue("--ke")), line: parseFloat(v.getPropertyValue("--ko")), moved: s.translate, down: "down" in e.dataset }; }, q);
const settle = (p) => p.waitForTimeout(220);
const isUp = (k) => k.y === -2 && k.edge === 3 && k.line === 1, isDown = (k) => k.y === 1 && k.edge === 0 && k.line === 1, isPlain = (k) => k.y === 0 && k.edge === 0 && k.line === 0, isHeld = (k) => k.y === 0 && k.edge === 1 && k.line === 1;
const away = async (p) => { await p.mouse.move(700, 780); await p.waitForTimeout(450); };

console.log("A. At rest");
{
  const p = await open(1440);
  for (const q of [OTHER, SEARCH, YOU]) { const k = await key(p, q); chk(isPlain(k), `${q} is quiet`, JSON.stringify(k)); }
  chk(isHeld(await key(p, HERE)), "the section this page is in is down");
  console.log("B. Touched and pressed");
  for (const q of [OTHER, SEARCH, YOU]) { await p.hover(q); await settle(p); const k = await key(p, q); chk(isUp(k), `the pointer brings ${q} up`, JSON.stringify(k)); await away(p); chk(isPlain(await key(p, q)), `${q} is quiet again`); }
  await p.evaluate(() => { window.__log = []; const e = document.querySelector("#section-button-learn"); new MutationObserver(() => window.__log.push(["down" in e.dataset, performance.now()])).observe(e, { attributes: true, attributeFilter: ["data-down"] }); });
  await p.hover(OTHER); await settle(p); await p.mouse.down();
  const k = await p.evaluate(() => { const l = document.querySelector("#section-button-learn .section-nav__label"); return { down: "down" in l.parentNode.dataset, at: getComputedStyle(l).translate, how: getComputedStyle(l).transitionProperty + getComputedStyle(l).transitionDuration }; });
  chk(k.down && k.at === "0px 1px", "a press puts it down at once", JSON.stringify(k));
  await p.mouse.up(); await settle(p);
  const log = await p.evaluate(() => window.__log);
  chk(log.length >= 2 && log[0][0] && !log.at(-1)[0] && log.at(-1)[1] - log[0][1] >= 78, "it stays down 80 ms and comes up", JSON.stringify(log));
  chk(isUp(await key(p, OTHER)), "and is up under the pointer after it");
  await away(p); await p.keyboard.press("Escape"); await p.evaluate(() => document.activeElement.blur());
  const at = await p.locator(SEARCH).boundingBox();
  await p.mouse.move(at.x + 20, at.y + 20); await p.mouse.down(); await p.mouse.move(at.x + 20, at.y + 200, { steps: 4 });
  chk(!(await key(p, SEARCH)).down, "a mouse that slides off lets it up");
  await p.mouse.move(at.x + 20, at.y + 20, { steps: 4 }); await p.mouse.up(); await p.waitForTimeout(500);
  chk(await p.evaluate(() => !!document.querySelector("dialog[open]")), "and may come back and click");
  await p.keyboard.press("Escape"); await p.waitForTimeout(400); await away(p);
  await p.evaluate(() => { document.activeElement.blur(); document.querySelector("#section-button-library").focus(); }); await p.keyboard.press("Tab"); await settle(p);
  const f = await p.evaluate(() => { const e = document.activeElement, s = getComputedStyle(e); return { id: e.id, style: s.outlineStyle, w: s.outlineWidth }; });
  chk(isUp(await key(p, "#" + f.id)) && f.style === "solid" && parseFloat(f.w) >= 2, "the focus brings a key up, with its ring", JSON.stringify(f));
  await p.keyboard.down("Enter"); chk(isDown(await key(p, "#" + f.id)), "Enter puts it down"); await p.keyboard.up("Enter"); await settle(p);
  chk(isHeld(await key(p, "#" + f.id)), "and with its menu open it stays down");
  await p.context().close();
}
console.log("C. Menus");
{
  const p = await open(1440);
  await p.hover(OTHER); await p.waitForTimeout(500);
  chk(await p.evaluate((q) => document.querySelector(q).getAttribute("aria-expanded") === "true", OTHER) && isUp(await key(p, OTHER)), "a menu the pointer opened keeps its key up");
  await p.hover(HERE); await p.waitForTimeout(500);
  chk(isHeld(await key(p, HERE)), "the section this page is in stays down with its menu open");
  await away(p); await p.locator(YOU).click(); await away(p);
  chk(isHeld(await key(p, YOU)), "your picture stays down while its menu is open");
  await p.context().close();
}
console.log("D. Nothing moves");
for (const w of [768, 834, 1024, 1280, 1440, 1920]) {
  const p = await open(w);
  const boxes = () => p.evaluate(() => JSON.stringify([...document.querySelectorAll(".site-header, .site-header__inner > *, .section-nav__item, .section-nav__button, .header-button, main")].map((e) => { const r = e.getBoundingClientRect(); return [r.x, r.y, r.width, r.height].map((n) => Math.round(n * 100) / 100); })));
  const rest = await boxes(), moved = [];
  for (const q of [OTHER, HERE, SEARCH, YOU]) { await p.hover(q); await settle(p); if (await boxes() !== rest) moved.push(q); await p.evaluate((q) => { document.querySelector(q).dataset.down = ""; }, q); if (await boxes() !== rest) moved.push(q + " down"); await p.evaluate((q) => { delete document.querySelector(q).dataset.down; }, q); }
  const o = await p.evaluate(() => { const r = [...document.querySelectorAll(".site-header__inner > *, .section-nav__button, .header-button")].filter((e) => e.getClientRects().length).map((e) => [e, e.getBoundingClientRect()]), over = []; for (const [a, x] of r) for (const [c, y] of r) if (a !== c && !a.contains(c) && !c.contains(a) && x.right - y.left > .5 && y.right - x.left > .5) over.push(a.id || a.className);
    return { h: document.querySelector(".site-header").offsetHeight, over, cut: [...document.querySelectorAll(".section-nav__label, .header-search__label")].filter((e) => e.getClientRects().length && e.scrollWidth > Math.ceil(e.getBoundingClientRect().width) + 1).length, small: r.filter(([e, x]) => e.matches("button") && x.height < 44).length }; });
  chk(!moved.length && o.h === 57 && !o.over.length && !o.cut && !o.small, `${w} px`, JSON.stringify({ moved, ...o }));
  await p.context().close();
}
console.log("E. Motion off");
for (const [what, more] of [["reduced motion", { reducedMotion: "reduce" }], ["Motion off", {}]]) {
  const p = await open(1440, "/library/", more);
  if (what === "Motion off") await p.evaluate(() => { document.documentElement.dataset.motion = "off"; });
  for (const q of [OTHER, SEARCH, YOU]) { await p.hover(q); await settle(p); const k = await key(p, q); chk(k.moved === "none" && k.edge === 3, `${what}: ${q} changes and does not move`, JSON.stringify(k)); await away(p); }
  await p.context().close();
}
console.log("F. A phone");
{
  const p = await open(390);
  const cap = await p.evaluate((q) => getComputedStyle(document.querySelector(q), "::before").content, SEARCH);
  chk(cap === "none" || cap === "normal", "Search is no key there", cap);
  await p.context().close();
}
console.log("G. Every theme");
{
  /* The stylesheet's own mixes, on each theme's colors: --key-cap and --key-word. */
  const { expand, contrast, mix } = themes, p = await open(1440);
  await p.evaluate(() => { const s = document.documentElement.style; s.setProperty("--t-key", "0s"); s.setProperty("--t-fast", "0s"); }); await p.hover(OTHER);
  const low = [];
  for (const t of themes.rows) {
    const tok = expand(t), dark = t.mode === "dark", cap = dark ? mix(tok["bg-0"], tok["fg-0"], .2) : tok["bg-0"], word = dark ? mix("#ffffff", tok["fg-0"], .7) : tok["fg-0"];
    if (contrast(cap, word) < 4.5) low.push(`${t.id} ${contrast(cap, word).toFixed(2)}`);
  }
  chk(!low.length, `a word on a key has 4.5 to 1 in all ${themes.rows.length}`, low.join(", "));
  /* And the page draws what the sum says, in Dark. */
  const got = await p.evaluate((q) => { document.documentElement.dataset.theme = "dark"; const l = document.querySelector(q + " .section-nav__label"), c = document.createElement("canvas").getContext("2d", { willReadFrequently: true }), hex = (x) => { c.fillStyle = x; c.fillRect(0, 0, 1, 1); return [...c.getImageData(0, 0, 1, 1).data].slice(0, 3); }; return [hex(getComputedStyle(l).backgroundColor), hex(getComputedStyle(l).color)]; }, OTHER);
  const d = expand(themes.rows.find((t) => t.id === "dark")), near = (h, a) => [1, 3, 5].every((i, n) => Math.abs(parseInt(h.slice(i, i + 2), 16) - a[n]) <= 2);
  chk(near(mix(d["bg-0"], d["fg-0"], .2), got[0]) && near(mix("#ffffff", d["fg-0"], .7), got[1]), "the page's key in Dark is the one measured", JSON.stringify(got));
  await p.context().close();
}
await browser.close();
console.log(`${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
