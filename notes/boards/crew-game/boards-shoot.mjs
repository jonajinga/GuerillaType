/* Photographs every screen of the trial and measures each for faults.
   Serves the repository root itself on a free port.

     node notes/boards/crew-game/boards-shoot.mjs [name ...]

   Writes shots/board-<screen>-<width>-<theme>.png. GT_CHROMIUM_PATH names
   the browser when Playwright's own is not there. */

import { createServer } from "node:http";
import { readFile, mkdir } from "node:fs/promises";
import { existsSync } from "node:fs";
import { extname, join, normalize, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";

const here = fileURLToPath(new URL(".", import.meta.url));
const root = normalize(join(here, "../../.."));
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".woff2": "font/woff2", ".svg": "image/svg+xml", ".png": "image/png" };

const server = createServer(async (req, res) => {
  if (req.url === "/favicon.ico") { res.writeHead(204); res.end(); return; }
  const path = join(root, normalize(decodeURIComponent(new URL(req.url, "http://x").pathname)));
  try {
    if (!path.startsWith(root + (root.endsWith(sep) ? "" : sep))) throw new Error("outside");
    const body = await readFile(path);
    res.writeHead(200, { "content-type": TYPES[extname(path)] || "application/octet-stream" });
    res.end(body);
  } catch {
    res.writeHead(404);
    res.end();
  }
});
await new Promise((done) => server.listen(0, "127.0.0.1", done));
const base = `http://127.0.0.1:${server.address().port}/notes/boards/crew-game/trial.html`;

const PHONE = { width: 390, height: 844, scale: 2 };
const WIDE = { width: 1440, height: 900, scale: 1 };
const KEYBOARD = { width: 390, height: 480, scale: 2 };
const BOTH = [PHONE, WIDE], THEMES = ["light", "dark"];

/* name, query, the sizes and themes it is taken in */
const BOARDS = [
  ["start", "screen=start"],
  ["lobby", "screen=lobby&mode=four"],
  ["play", "screen=play&seed=11"],
  ["rough", "screen=rough&leg=3&seed=8"],
  ["words", "screen=words&seed=21"],
  ["waiting", "screen=waiting&seed=21"],
  ["hands", "screen=hands&mode=four&seed=11"],
  ["fog", "screen=fog&mode=four&seed=6"],
  ["rest", "screen=rest&seed=11"],
  ["pause", "screen=pause&seed=11"],
  ["drop", "screen=drop&mode=four&seed=11"],
  ["made", "screen=end&seed=11"],
  ["down", "screen=down&seed=11"],
  ["say", "screen=say&mode=four&seed=5", [PHONE]],
  ["keyboard", "screen=play&mode=four&leg=3&seed=5", [KEYBOARD]],
  ["watch", "screen=play&mode=four&watch=1&seed=5", [WIDE]],
  ["marks", "screen=play&crew=marks&seed=11", BOTH, ["dark"]],
  ["still", "screen=fog&motion=off&mode=four&seed=6", BOTH, ["dark"]],
  ["direct", "screen=play&calling=direct&seed=11", BOTH, ["dark"]],
  ...[1, 2, 3, 4, 5].map((n) => [`place-${n}`, `screen=play&leg=${n}&height=70&seed=11`, [WIDE], ["dark"]]),
  ["trouble", "screen=trouble&leg=3&mode=four&seed=5"],
  ["streak", "screen=streak&leg=2&seed=11"],
];

/* What a screen must not do. */
function faults() {
  const out = [];
  const shown = (e) => e.checkVisibility({ checkVisibilityCSS: true }) && !e.closest(".sr");
  const name = (e) => `${e.tagName.toLowerCase()}${e.id ? `#${e.id}` : ""}${e.classList.length ? `.${[...e.classList].join(".")}` : ""}`;
  for (const e of [document.documentElement, ...document.querySelectorAll("#play, .over")]) {
    if ((e === document.documentElement || shown(e)) && e.scrollWidth > e.clientWidth) out.push(`sideways scroll: ${name(e)} ${e.scrollWidth} over ${e.clientWidth}`);
  }
  const play = document.getElementById("play");
  if (!play.hidden && play.scrollHeight > play.clientHeight) {
    const low = document.getElementById("mine-panel").getBoundingClientRect().bottom;
    if (low > play.getBoundingClientRect().bottom) out.push(`panel out of view: ends at ${Math.round(low)} of ${play.clientHeight}`);
  }
  if (!play.hidden && innerWidth >= 900 && document.getElementById("second").hidden && play.scrollHeight > play.clientHeight) out.push(`scroll on a wide screen: ${play.scrollHeight} over ${play.clientHeight}`);
  /* The order slip and the calls leave the crew's windows in view. A window
     is measured on the stage, which the page asks of the game itself. */
  const windows = !play.hidden && window.__crewTrial.layout()?.windows;
  if (windows && document.getElementById("hands").hidden && document.getElementById("rest").hidden && document.getElementById("sheet").hidden) {
    const stage = document.getElementById("stage").getBoundingClientRect();
    for (const [what, pick] of [["the order slip", "#mine-order .order"], ["a waiting call", "#mine-order .wait:not(.empty)"], ["a call", "#mine-line .call:not(.empty)"]]) {
      const over = [...document.querySelectorAll(pick)].filter((e) => shown(e)).some((e) => {
        const r = e.getBoundingClientRect();
        return windows.some((w) => r.left < stage.left + w.x + w.w && r.right > stage.left + w.x && r.top < stage.top + w.y + w.h - 2 && r.bottom > stage.top + w.y + 2);
      });
      if (over) out.push(`covered: ${what} is over the crew's windows`);
    }
  }
  for (const e of document.body.querySelectorAll("*")) {
    if (e.closest("svg, script") || !shown(e)) continue;
    const css = getComputedStyle(e);
    if ([...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()) && parseFloat(css.fontSize) < 12) out.push(`small text: ${name(e)} ${css.fontSize}`);
    /* The 1 px input is there for keyboards and readers, and is no target. */
    if (e.matches("button, input:not(.quiet), select, a, [role=button]")) {
      const r = e.getBoundingClientRect();
      if (r.width < 43.5 || r.height < 43.5) out.push(`small target: ${name(e)} ${Math.round(r.width)} by ${Math.round(r.height)}`);
    }
    if (css.overflowX !== "visible" && e.clientWidth && e.scrollWidth > e.clientWidth && e.id !== "input") out.push(`clipped: ${name(e)} ${e.scrollWidth} over ${e.clientWidth}`);
  }
  return out;
}

await mkdir(join(here, "shots"), { recursive: true });
const given = process.env.GT_CHROMIUM_PATH || (existsSync("/opt/pw-browsers/chromium") ? "/opt/pw-browsers/chromium" : undefined);
const browser = await chromium.launch({ executablePath: given });
const only = process.argv.slice(2);
let count = 0, bad = 0;
for (const [board, query, sizes = BOTH, themes = THEMES] of BOARDS) {
  if (only.length && !only.includes(board)) continue;
  for (const size of sizes) {
    for (const theme of themes) {
      const context = await browser.newContext({ viewport: { width: size.width, height: size.height }, deviceScaleFactor: size.scale });
      const page = await context.newPage();
      const label = `board-${board}-${size.width}-${theme}`;
      page.on("pageerror", (e) => { bad++; console.log(`${label}: error ${e.message}`); });
      page.on("console", (m) => { if (m.type() === "error") { bad++; console.log(`${label}: console ${m.text()}`); } });
      await page.goto(`${base}?${query}&theme=${theme}`);
      await page.waitForSelector("html[data-ready]", { state: "attached", timeout: 60000 });
      if (await page.getAttribute("html", "data-ready") !== "yes") { bad++; console.log(`${label}: the state was not reached`); }
      /* The lobby is ready when its Start wakes. */
      if (board === "lobby") await page.waitForSelector("#lobby-go:not([disabled])");
      await page.evaluate(() => document.fonts.ready);
      /* A slip that has just arrived is left to finish arriving. */
      await page.evaluate(() => Promise.all(document.getAnimations().filter((a) => a.effect.getComputedTiming().iterations !== Infinity).map((a) => a.finished)));
      /* Two frames, so the stage is drawn with its pictures in. */
      await page.waitForFunction(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(() => done(true)))));
      for (const f of await page.evaluate(faults)) { bad++; console.log(`${label}: ${f}`); }
      if (board === "made" && await page.textContent("#end-title") !== "The mail is in") { bad++; console.log(`${label}: the run was not made`); }
      await page.screenshot({ path: join(here, "shots", `${label}.png`) });
      count++;
      await context.close();
    }
  }
}
await browser.close();
server.close();
console.log(`${count} pictures, ${bad} faults.`);
