#!/usr/bin/env node
/* The boards' pictures (plans/new-games.md). Serve notes/ on 8773, then:
     GT_CHROMIUM_PATH=... node notes/boards/new-games/shoot.mjs [name,name]
   A trial is played by a script at 60 wpm and photographed in play; a still
   screen is photographed as it stands. Each gives four pictures in shots/:
   <name>-key.jpg (the stage alone, wide, light), <name>-1440-dark.jpg,
   <name>-390-light.jpg, <name>-390-dark.jpg. Shots are not committed. */
import { mkdirSync } from "node:fs";
import { chromium } from "../../../scripts/lib/gate-browser.mjs";
const B = "http://127.0.0.1:8773", OUT = new URL("./shots/", import.meta.url).pathname; mkdirSync(OUT, { recursive: true });
/* name: [page of the trial or null for a still, seconds of play before the picture] */
export const ALL = { eyes: ["eyes", 26], byheart: ["byheart", 30], fields: ["fields", 30], faircopy: ["faircopy", 16], oars: ["oars", 21], rally: ["rally", 18], pairs: [null], shadow: [null], whichway: [null], week: [null], copyhouse: [null], night: [null], bench: [null] };
const only = (process.argv[2] || "").split(",").filter(Boolean);
const b = await chromium.launch();
const VIEWS = [["key", 1440, 900, "light"], ["1440-dark", 1440, 900, "dark"], ["390-light", 390, 844, "light"], ["390-dark", 390, 844, "dark"]];
async function one(name, [page, secs], [tag, w, h, theme]) {
  const ctx = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2, colorScheme: theme, hasTouch: w < 500 });
  const p = await ctx.newPage(); p.on("pageerror", (e) => console.log(name, tag, "ERR", String(e).slice(0, 160)));
  if (page) {
    await p.goto(`${B}/trials/new-games/${page}.html?pace=60&sound=off`, { waitUntil: "load" }); await p.waitForTimeout(500); await p.click("#go");
    const t0 = Date.now(); let seed = name.length * 97 + w; const rnd = () => ((seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff);
    while (Date.now() - t0 < secs * 1000) { const c = await p.evaluate(() => (window.__demo.state === "play" ? window.__demo.next()[0] || "" : "")); if (c) await p.keyboard.type(c); await p.waitForTimeout(190 * (0.75 + rnd() * 0.5)); }
  } else { await p.goto(`${B}/boards/new-games/still.html?g=${name}`, { waitUntil: "load" }); await p.waitForTimeout(900); }
  await p.evaluate(() => { const s = document.getElementById("snd"); if (s) s.textContent = "Sound on"; });
  if (tag === "key") await (await p.$(".stagebox")).screenshot({ path: `${OUT}${name}-key.jpg`, type: "jpeg", quality: 78 });
  else { const foot = await p.evaluate(() => document.getElementById("game").lastElementChild.previousElementSibling.getBoundingClientRect().bottom); await p.screenshot({ path: `${OUT}${name}-${tag}.jpg`, type: "jpeg", quality: 76, clip: { x: 0, y: 0, width: w, height: w > 500 ? Math.min(900, Math.max(700, foot + 16)) : 844 } }); }
  await ctx.close();
}
const todo = []; for (const [name, v] of Object.entries(ALL)) if (!only.length || only.includes(name)) for (const view of VIEWS) todo.push([name, v, view]);
const next = async () => { for (let x; (x = todo.shift()); ) await one(...x).catch((e) => console.log(x[0], x[2][0], String(e).slice(0, 200))); };
await Promise.all([next(), next(), next(), next()]);
await b.close(); console.log("shots:", OUT);
